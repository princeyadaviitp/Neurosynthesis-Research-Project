"""
NeuroSynthesis — Modular Experimental ML Training Pipeline (Python / Scikit-learn / XGBoost)

NOTE: This pipeline is designed for local reproducible training on legally accessible,
verified clinical headache/migraine datasets (for example: https://doi.org/10.24433/CO.2826453.v1).
Never fabricate patient records, training results, or accuracy metrics.
If a dataset contains migraine subtypes only, do NOT present the resulting model as a
general headache diagnostic classifier.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import (
    GridSearchCV,
    StratifiedGroupKFold,
    StratifiedKFold,
    cross_validate,
)
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier

try:
    from xgboost import XGBClassifier
    HAS_XGBOOST = True
except ImportError:
    HAS_XGBOOST = False


def validate_dataset(df: pd.DataFrame, target_col: str, patient_id_col: str | None = None) -> dict[str, Any]:
    """Perform schema, missingness, duplicate, and class-imbalance audit."""
    if target_col not in df.columns:
        raise ValueError(f"Target column '{target_col}' not found in dataset columns: {list(df.columns)}")

    missing_by_col = {col: int(df[col].isna().sum()) for col in df.columns if df[col].isna().sum() > 0}
    duplicate_rows = int(df.duplicated().sum())
    class_counts = df[target_col].value_counts(dropna=False).to_dict()
    unique_patients = int(df[patient_id_col].nunique()) if patient_id_col and patient_id_col in df.columns else None

    return {
        "row_count": int(len(df)),
        "column_count": int(len(df.columns)),
        "unique_patients": unique_patients,
        "duplicate_rows": duplicate_rows,
        "missing_by_column": missing_by_col,
        "class_distribution": {str(k): int(v) for k, v in class_counts.items()},
    }


def build_preprocessor(X: pd.DataFrame) -> ColumnTransformer:
    numeric_cols = X.select_dtypes(include=[np.number]).columns.tolist()
    categorical_cols = [c for c in X.columns if c not in numeric_cols]

    numeric_pipe = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
    ])
    categorical_pipe = Pipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore", sparse_output=False)),
    ])

    return ColumnTransformer([
        ("num", numeric_pipe, numeric_cols),
        ("cat", categorical_pipe, categorical_cols),
    ])


def get_candidate_models(random_state: int = 42) -> dict[str, tuple[Any, dict[str, list[Any]]]]:
    models: dict[str, tuple[Any, dict[str, list[Any]]]] = {
        "logistic_regression": (
            LogisticRegression(max_iter=1000, class_weight="balanced", random_state=random_state),
            {"clf__C": [0.1, 1.0, 10.0]},
        ),
        "decision_tree": (
            DecisionTreeClassifier(class_weight="balanced", random_state=random_state),
            {"clf__max_depth": [3, 5, 8, None]},
        ),
        "random_forest": (
            RandomForestClassifier(n_estimators=200, class_weight="balanced", random_state=random_state),
            {"clf__max_depth": [6, 12, None], "clf__min_samples_leaf": [1, 3]},
        ),
        "svm_rbf": (
            SVC(probability=True, class_weight="balanced", random_state=random_state),
            {"clf__C": [0.5, 1.0, 5.0], "clf__gamma": ["scale", "auto"]},
        ),
    }
    if HAS_XGBOOST:
        models["xgboost"] = (
            XGBClassifier(eval_metric="mlogloss", random_state=random_state),
            {"clf__max_depth": [3, 5], "clf__learning_rate": [0.05, 0.1]},
        )
    return models


def train_and_evaluate(
    csv_path: Path,
    target_col: str,
    patient_id_col: str | None,
    output_dir: Path,
    n_splits: int = 5,
    random_state: int = 42,
) -> dict[str, Any]:
    df = pd.read_csv(csv_path)
    audit = validate_dataset(df, target_col, patient_id_col)

    # Drop exact duplicates to reduce train/test leakage
    df = df.drop_duplicates().reset_index(drop=True)

    # Separate patient identifier from predictive features
    drop_cols = [target_col]
    groups = None
    if patient_id_col and patient_id_col in df.columns:
        groups = df[patient_id_col]
        drop_cols.append(patient_id_col)

    X = df.drop(columns=drop_cols)
    y = df[target_col].astype(str)

    # Use patient-level stratified group splitting whenever patient IDs exist
    cv = (
        StratifiedGroupKFold(n_splits=n_splits)
        if groups is not None
        else StratifiedKFold(n_splits=n_splits, shuffle=True, random_state=random_state)
    )

    output_dir.mkdir(parents=True, exist_ok=True)
    preprocessor = build_preprocessor(X)
    results: dict[str, Any] = {}
    best_name = None
    best_score = -1.0
    best_pipeline = None

    for name, (estimator, param_grid) in get_candidate_models(random_state).items():
        pipe = Pipeline([
            ("prep", preprocessor),
            ("clf", estimator),
        ])
        split_iter = list(cv.split(X, y, groups)) if groups is not None else list(cv.split(X, y))

        search = GridSearchCV(
            pipe,
            param_grid=param_grid,
            cv=split_iter,
            scoring="balanced_accuracy",
            n_jobs=-1,
        )
        search.fit(X, y)

        cv_scores = cross_validate(
            search.best_estimator_,
            X,
            y,
            cv=split_iter,
            scoring=["accuracy", "balanced_accuracy", "precision_macro", "recall_macro", "f1_macro"],
        )

        y_pred = search.best_estimator_.predict(X)
        labels = sorted(y.unique().tolist())

        results[name] = {
            "best_params": search.best_params_,
            "cv_accuracy_mean": float(np.mean(cv_scores["test_accuracy"])),
            "cv_balanced_accuracy_mean": float(np.mean(cv_scores["test_balanced_accuracy"])),
            "cv_precision_macro_mean": float(np.mean(cv_scores["test_precision_macro"])),
            "cv_recall_macro_mean": float(np.mean(cv_scores["test_recall_macro"])),
            "cv_f1_macro_mean": float(np.mean(cv_scores["test_f1_macro"])),
            "cv_balanced_accuracy_std": float(np.std(cv_scores["test_balanced_accuracy"])),
            "labels": labels,
            "in_sample_note": "Confusion matrix below should be computed on strictly held-out folds for publication.",
            "confusion_matrix_cv_reference": confusion_matrix(y, y_pred, labels=labels).tolist(),
        }

        if results[name]["cv_balanced_accuracy_mean"] > best_score:
            best_score = results[name]["cv_balanced_accuracy_mean"]
            best_name = name
            best_pipeline = search.best_estimator_

    if best_pipeline is not None and best_name is not None:
        joblib.dump(best_pipeline, output_dir / "best_model.joblib")

    report = {
        "dataset_audit": audit,
        "split_methodology": "StratifiedGroupKFold (patient-level)" if groups is not None else "StratifiedKFold",
        "n_splits": n_splits,
        "supported_features": X.columns.tolist(),
        "best_model": best_name,
        "models": results,
        "clinical_disclaimer": "Experimental research model only. Not clinically validated or approved for diagnosis.",
    }
    (output_dir / "evaluation_report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train NeuroSynthesis experimental ML models.")
    parser.add_argument("--csv", type=Path, required=True, help="Path to verified clinical CSV dataset.")
    parser.add_argument("--target", type=str, required=True, help="Target class column name.")
    parser.add_argument("--patient-id", type=str, default=None, help="Optional patient identifier column.")
    parser.add_argument("--out", type=Path, default=Path("./artifacts"), help="Output directory for serialized artifacts.")
    args = parser.parse_args()

    summary = train_and_evaluate(args.csv, args.target, args.patient_id, args.out)
    print(json.dumps(summary, indent=2))

"""
NeuroSynthesis — SHAP Explainability Module

Computes global and local SHAP feature attributions for compatible scikit-learn / XGBoost
pipelines trained by ml/train_pipeline.py.

IMPORTANT: SHAP values quantify statistical feature contribution to the model's output.
They do NOT constitute proof of biological or clinical causation.
"""

from __future__ import annotations

from typing import Any
import joblib
import numpy as np
import pandas as pd

try:
    import shap
    HAS_SHAP = True
except ImportError:
    HAS_SHAP = False


def explain_instance(model_path: str, sample_df: pd.DataFrame, background_df: pd.DataFrame) -> dict[str, Any]:
    if not HAS_SHAP:
        raise RuntimeError("SHAP is not installed. Run: pip install -r ml/requirements.txt")

    pipeline = joblib.load(model_path)
    preprocessor = pipeline.named_steps["prep"]
    classifier = pipeline.named_steps["clf"]

    X_bg = preprocessor.transform(background_df)
    X_sample = preprocessor.transform(sample_df)
    feature_names = preprocessor.get_feature_names_out().tolist()

    # Select appropriate explainer based on model family
    model_type = type(classifier).__name__.lower()
    if any(k in model_type for k in ["forest", "tree", "xgb", "gradient"]):
        explainer = shap.TreeExplainer(classifier)
    elif "logistic" in model_type:
        explainer = shap.LinearExplainer(classifier, X_bg)
    else:
        explainer = shap.KernelExplainer(classifier.predict_proba, shap.sample(X_bg, min(50, len(X_bg))))

    shap_values = explainer.shap_values(X_sample)
    predicted_class = str(classifier.predict(X_sample)[0])
    probabilities = classifier.predict_proba(X_sample)[0].tolist()
    classes = [str(c) for c in classifier.classes_]
    class_idx = classes.index(predicted_class)

    if isinstance(shap_values, list):
        contributions = np.asarray(shap_values[class_idx][0])
    elif np.asarray(shap_values).ndim == 3:
        contributions = np.asarray(shap_values[0, :, class_idx])
    else:
        contributions = np.asarray(shap_values[0])

    ranked = sorted(
        [
            {"feature": name, "shap_value": float(val)}
            for name, val in zip(feature_names, contributions)
        ],
        key=lambda item: abs(item["shap_value"]),
        reverse=True,
    )

    return {
        "predicted_class": predicted_class,
        "probabilities": dict(zip(classes, probabilities)),
        "attributions": ranked[:15],
        "disclaimer": "Feature attribution reflects statistical association inside the trained model, not biological causation.",
    }

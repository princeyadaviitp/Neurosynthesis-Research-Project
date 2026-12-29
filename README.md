# NeuroSynthesis

**Understand. Predict. Explain. Discover.**

An integrated explainable AI platform for headache and migraine assessment, neurological knowledge exploration, and scientific research.

> **Responsible AI & Medical Disclaimer:** NeuroSynthesis is an educational and experimental research prototype. It is **not** a clinically validated diagnostic tool, medical device, or substitute for professional healthcare evaluation. It never recommends prescription medications or personalized dosages.

## Environment Adaptation Note

The running web preview inside AI Studio uses a **Node.js + Express + React 19 + Vite + TypeScript** stack (`server.ts` serving `/api/*` proxies to Europe PMC, ClinicalTrials.gov v2, RCSB PDB, and Ensembl REST APIs).

Because Python runtime execution is not part of the Node.js preview server, the complete **Python FastAPI backend and modular ML/SHAP pipeline** are provided under `/backend/` and `/ml/` so student teams can train models locally on verified datasets (such as [doi:10.24433/CO.2826453.v1](https://doi.org/10.24433/CO.2826453.v1)) without fabricating training metrics or clinical records inside the web preview.

## Quick Start (Web App)

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

## Running the Local Python ML Pipeline

```bash
cd ml
pip install -r requirements.txt
python train_pipeline.py --csv path/to/verified_dataset.csv --target Type --out ./artifacts
```

Then start the FastAPI server:

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Key Differentiators

- **Headache-First Curriculum** grounded in ICHD-3 before introducing migraine.
- **Safety-First Red-Flag Gate** halting automated workflows immediately when urgent warning signs appear.
- **Transparent Research Integrity**: zero fabricated patient records, accuracy scores, or fake citations.
- **Migraine-Friendly Accessibility Mode**: ultra-low-glare warm dark palette with motion suppression.
- **Interactive 3D Neuroscience & Molecular Labs**: procedural Three.js brain, trigeminal pathways, synapse, DNA double helix, and CGRP receptor models.
- **Live Public Biomedical APIs**: Europe PMC, ClinicalTrials.gov v2, RCSB PDB, and Ensembl GRCh38.

import { ChangeEvent, FormEvent, useState } from 'react';
import Papa from 'papaparse';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Upload, ExternalLink, Search, Download, Database } from 'lucide-react';
import { DatasetAnalysis, LiteratureItem, TrialItem } from '../types';
import { analyzeParsedRows } from '../utils/datasetAnalyzer';
import { SAMPLE_SYNTHETIC_CSV } from '../data/geneticsData';
import { VERIFIED_CITATIONS } from '../data/brainRegions';

type ResearchTab = 'overview' | 'dataset' | 'models' | 'literature' | 'trials';

export default function ResearchPage() {
  const [tab, setTab] = useState<ResearchTab>('dataset');

  // Dataset Explorer & EDA state
  const [analysis, setAnalysis] = useState<DatasetAnalysis | null>(() => {
    const parsed = Papa.parse<Record<string, unknown>>(SAMPLE_SYNTHETIC_CSV, {
      header: true,
      skipEmptyLines: true,
    });
    return analyzeParsedRows(parsed.data, {
      datasetName: 'NeuroSynthesis Synthetic Demo Cohort',
      category: 'synthetic-demo',
      sourceNote: 'Built-in fictional records for schema & EDA demonstration only (not real patient data)',
      licenseNote: 'Synthetic educational sample',
    });
  });
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Literature Explorer state (Europe PMC live proxy)
  const [litQuery, setLitQuery] = useState('migraine CGRP trigeminovascular');
  const [litCategory, setLitCategory] = useState('all');
  const [litItems, setLitItems] = useState<LiteratureItem[]>([]);
  const [litSource, setLitSource] = useState<string>('idle');
  const [litLoading, setLitLoading] = useState(false);

  // Clinical Trials Explorer state (ClinicalTrials.gov v2 live proxy)
  const [trialQuery, setTrialQuery] = useState('migraine CGRP');
  const [trialStatus, setTrialStatus] = useState('');
  const [trialItems, setTrialItems] = useState<TrialItem[]>([]);
  const [trialSource, setTrialSource] = useState<string>('idle');
  const [trialLoading, setTrialLoading] = useState(false);

  const handleCsvUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    Papa.parse<Record<string, unknown>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0 && results.data.length === 0) {
          setUploadError(`CSV parse error: ${results.errors[0].message}`);
          return;
        }
        const computed = analyzeParsedRows(results.data, {
          datasetName: file.name,
          category: 'clinical',
          sourceNote: 'User-imported local CSV (processed in browser memory; never uploaded permanently)',
          licenseNote: 'Verify dataset license & ethics approval prior to publication',
        });
        setAnalysis(computed);
      },
      error: (err) => {
        setUploadError(`Failed to read CSV file: ${err.message}`);
      },
    });
  };

  const fetchLiterature = async (e?: FormEvent) => {
    e?.preventDefault();
    setLitLoading(true);
    try {
      const res = await fetch(
        `/api/literature?query=${encodeURIComponent(litQuery)}&category=${encodeURIComponent(litCategory)}`
      );
      const data = await res.json();
      setLitSource(data.source || 'offline-fallback');
      setLitItems(Array.isArray(data.items) ? data.items : []);
    } catch {
      setLitSource('offline-fallback');
      setLitItems([]);
    } finally {
      setLitLoading(false);
    }
  };

  const fetchTrials = async (e?: FormEvent) => {
    e?.preventDefault();
    setTrialLoading(true);
    try {
      const res = await fetch(
        `/api/trials?query=${encodeURIComponent(trialQuery)}&status=${encodeURIComponent(trialStatus)}`
      );
      const data = await res.json();
      setTrialSource(data.source || 'offline-fallback');
      setTrialItems(Array.isArray(data.items) ? data.items : []);
    } catch {
      setTrialSource('offline-fallback');
      setTrialItems([]);
    } finally {
      setTrialLoading(false);
    }
  };

  const exportAnalysisJson = () => {
    if (!analysis) return;
    const blob = new Blob([JSON.stringify(analysis, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `neurosynthesis-eda-${analysis.datasetName.replace(/[^\w\-]/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-ns-border pb-5">
        <p className="text-xs font-mono text-ns-accent">Scientific Research Workspace</p>
        <h1 className="mt-1.5 font-display text-3xl font-bold text-ns-ink">
          Dataset EDA, Model Governance &amp; Live Biomedical Discovery
        </h1>
        <p className="mt-1.5 text-sm text-ns-muted max-w-3xl">
          Designed for transparent, reproducible research. Clinical datasets, synthetic demonstration records,
          genetic summary references, and scientific literature are strictly separated.
        </p>
      </div>

      {/* Workspace Tabs */}
      <div role="tablist" aria-label="Research workspace sections" className="flex flex-wrap gap-1.5 border-b border-ns-border pb-3">
        {(
          [
            ['dataset', 'Dataset Explorer & EDA'],
            ['models', 'ML Pipeline & Metrics'],
            ['literature', 'Literature (Europe PMC)'],
            ['trials', 'Clinical Trials'],
            ['overview', 'Data Governance'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => {
              setTab(id);
              if (id === 'literature' && litSource === 'idle') fetchLiterature();
              if (id === 'trials' && trialSource === 'idle') fetchTrials();
            }}
            className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              tab === id ? 'bg-ns-accent-soft text-ns-accent' : 'text-ns-muted hover:text-ns-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB: Dataset Explorer & EDA */}
      {tab === 'dataset' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-ns-border bg-ns-surface p-5">
            <div className="space-y-1">
              <div className="text-xs font-mono text-ns-warning">
                Category: {analysis?.category === 'synthetic-demo' ? 'Synthetic Demonstration CSV' : 'User-Imported CSV'}
              </div>
              <h2 className="font-display text-lg font-semibold text-ns-ink">{analysis?.datasetName}</h2>
              <p className="text-xs text-ns-muted">{analysis?.sourceNote}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <label className="inline-flex items-center gap-1.5 rounded-lg bg-ns-accent-strong px-4 py-2 text-xs font-semibold text-white cursor-pointer hover:opacity-90 whitespace-nowrap">
                <Upload className="h-3.5 w-3.5" />
                Import CSV
                <input type="file" accept=".csv,text/csv" onChange={handleCsvUpload} className="sr-only" />
              </label>
              <button
                type="button"
                onClick={exportAnalysisJson}
                className="inline-flex items-center gap-1.5 rounded-lg border border-ns-border bg-ns-canvas px-3 py-2 text-xs font-medium text-ns-ink hover:border-ns-accent whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                Export audit JSON
              </button>
            </div>
          </div>

          {uploadError && (
            <div role="alert" className="rounded-lg border border-ns-danger bg-ns-danger-soft px-4 py-3 text-xs text-ns-ink">
              {uploadError}
            </div>
          )}

          {analysis && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  ['Records', analysis.rowCount],
                  ['Variables', analysis.columnCount],
                  ['Exact duplicates', analysis.duplicateRows],
                  ['Unique patient IDs', analysis.uniquePatients ?? 'Not detected'],
                ].map(([label, val]) => (
                  <div key={String(label)} className="rounded-xl border border-ns-border bg-ns-surface p-4">
                    <div className="text-xs text-ns-subtle">{label}</div>
                    <div className="mt-1 font-mono text-2xl font-bold text-ns-ink tabular-nums">{val}</div>
                  </div>
                ))}
              </div>

              {/* Limitations callout */}
              {analysis.limitations.length > 0 && (
                <div className="rounded-xl border border-ns-border bg-ns-surface p-4 space-y-1.5">
                  <div className="text-xs font-semibold text-ns-warning">Data Quality &amp; Leakage Checks</div>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-ns-muted">
                    {analysis.limitations.map((lim) => (
                      <li key={lim}>{lim}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Class Distribution + Correlation Matrix */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 rounded-xl border border-ns-border bg-ns-surface p-5">
                  <h3 className="text-sm font-semibold text-ns-ink mb-3">
                    Class Distribution ({analysis.targetColumn})
                  </h3>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analysis.classDistribution} layout="vertical" margin={{ left: 10, right: 16 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                        <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                        <YAxis dataKey="label" type="category" width={145} tick={{ fill: '#cbd5e1', fontSize: 10 }} />
                        <Tooltip contentStyle={{ backgroundColor: '#0e1525', borderColor: '#1e2a42', fontSize: '12px' }} />
                        <Bar dataKey="count" fill="#2dd4bf" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="lg:col-span-7 rounded-xl border border-ns-border bg-ns-surface p-5 overflow-x-auto">
                  <h3 className="text-sm font-semibold text-ns-ink mb-3">
                    Pearson Correlation Matrix (Numeric Columns)
                  </h3>
                  <table className="w-full text-[11px] font-mono tabular-nums border-collapse">
                    <thead>
                      <tr>
                        <th className="p-1.5 text-left text-ns-subtle">Variable</th>
                        {analysis.numericCorrelations.columns.map((col) => {
                          const shortMap: Record<string, string> = {
                            duration_hours: 'dur_h',
                            frequency_per_month: 'freq/mo',
                            pain_intensity: 'pain',
                            photophobia: 'photo',
                            phonophobia: 'phono',
                            vomiting: 'vomit',
                            visual_aura: 'aura',
                          };
                          return (
                            <th key={col} title={col} className="p-1.5 text-center text-ns-subtle whitespace-nowrap">
                              {shortMap[col] ?? col.slice(0, 8)}
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {analysis.numericCorrelations.columns.map((rowCol, rIdx) => (
                        <tr key={rowCol}>
                          <td className="p-1.5 text-ns-ink font-medium">{rowCol}</td>
                          {analysis.numericCorrelations.matrix[rIdx].map((val, cIdx) => {
                            const alpha = Math.min(0.65, Math.abs(val) * 0.6);
                            const bg =
                              val >= 0
                                ? `rgba(34, 211, 238, ${alpha.toFixed(2)})`
                                : `rgba(245, 158, 11, ${alpha.toFixed(2)})`;
                            return (
                              <td
                                key={cIdx}
                                className="p-1.5 text-center border border-ns-border/40 text-ns-ink"
                                style={{ backgroundColor: bg }}
                              >
                                {val.toFixed(2)}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Schema / Missingness Table */}
              <div className="rounded-xl border border-ns-border bg-ns-surface p-5 overflow-x-auto">
                <h3 className="text-sm font-semibold text-ns-ink mb-3">Data Dictionary &amp; Summary Statistics</h3>
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-ns-border text-ns-subtle">
                      <th className="py-2 pr-4">Column</th>
                      <th className="py-2 pr-4">Type</th>
                      <th className="py-2 pr-4">Missing</th>
                      <th className="py-2 pr-4">Unique</th>
                      <th className="py-2 pr-4">Mean / Median</th>
                      <th className="py-2">Range</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ns-border font-mono tabular-nums">
                    {analysis.columns.map((c) => (
                      <tr key={c.name}>
                        <td className="py-2 pr-4 text-ns-ink font-sans font-medium">{c.name}</td>
                        <td className="py-2 pr-4 text-ns-muted">{c.type}</td>
                        <td className={`py-2 pr-4 ${c.missingCount > 0 ? 'text-ns-warning' : 'text-ns-muted'}`}>
                          {c.missingCount} ({c.missingPct}%)
                        </td>
                        <td className="py-2 pr-4 text-ns-muted">{c.uniqueCount}</td>
                        <td className="py-2 pr-4 text-ns-muted">
                          {c.type === 'numeric' ? `${c.mean} / ${c.median}` : '—'}
                        </td>
                        <td className="py-2 text-ns-muted">
                          {c.type === 'numeric' ? `${c.min} – ${c.max}` : c.topValues?.[0]?.value ?? '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB: ML Pipeline & Metrics */}
      {tab === 'models' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-ns-warning/50 bg-amber-500/10 p-5 space-y-2">
            <h2 className="font-display text-lg font-semibold text-ns-ink">
              No Trained Model Artifact Loaded — Zero Fabricated Metrics
            </h2>
            <p className="text-sm text-ns-muted leading-relaxed">
              In compliance with scientific integrity guidelines, NeuroSynthesis displays{' '}
              <strong className="text-ns-ink">no invented accuracy scores, ROC-AUC numbers, or fake confusion matrices</strong>.
              Run the included Python training pipeline locally against a legally accessible dataset such as{' '}
              <a
                href="https://doi.org/10.24433/CO.2826453.v1"
                target="_blank"
                rel="noopener noreferrer"
                className="text-ns-accent underline underline-offset-4"
              >
                doi:10.24433/CO.2826453.v1
              </a>{' '}
              to produce real cross-validated metrics and SHAP artifacts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: 'Logistic Regression', status: 'Ready in /ml/train_pipeline.py', note: 'Balanced class weighting + L2 C grid search; SHAP LinearExplainer compatible.' },
              { name: 'Decision Tree', status: 'Ready in /ml/train_pipeline.py', note: 'Interpretable baseline with max_depth tuning; TreeExplainer compatible.' },
              { name: 'Random Forest', status: 'Ready in /ml/train_pipeline.py', note: 'Ensemble bagging model with balanced weights; TreeExplainer compatible.' },
              { name: 'Support Vector Machine (RBF)', status: 'Ready in /ml/train_pipeline.py', note: 'Probability-calibrated SVM; KernelExplainer compatible.' },
              { name: 'XGBoost', status: 'Optional in /ml/train_pipeline.py', note: 'Gradient boosted trees enabled automatically when xgboost is installed.' },
              { name: 'Leakage Prevention', status: 'StratifiedGroupKFold', note: 'Groups repeated observations by patient_id whenever identifiers exist.' },
            ].map((m) => (
              <div key={m.name} className="rounded-xl border border-ns-border bg-ns-surface p-4 space-y-1.5">
                <div className="text-xs font-mono text-ns-teal">{m.status}</div>
                <h3 className="text-sm font-semibold text-ns-ink">{m.name}</h3>
                <p className="text-xs text-ns-muted">{m.note}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-ns-border bg-ns-surface p-5 space-y-2">
            <div className="text-xs font-semibold text-ns-ink">Reproducible CLI Command</div>
            <pre className="rounded-lg border border-ns-border bg-ns-canvas p-3 text-xs font-mono text-ns-accent overflow-x-auto">
              python ml/train_pipeline.py --csv datasets/verified_migraine.csv --target Type --out ml/artifacts
            </pre>
            <p className="text-xs text-ns-subtle">
              Note: A migraine-subtype dataset must NOT be presented as a general headache diagnostic classifier.
            </p>
          </div>
        </div>
      )}

      {/* TAB: Literature Explorer (Europe PMC) */}
      {tab === 'literature' && (
        <div className="space-y-5">
          <form onSubmit={fetchLiterature} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ns-subtle" />
              <input
                type="text"
                value={litQuery}
                onChange={(e) => setLitQuery(e.target.value)}
                aria-label="Search scientific literature"
                placeholder="Search Europe PMC (e.g., migraine CGRP, CACNA1A)..."
                className="w-full rounded-lg border border-ns-border bg-ns-surface pl-9 pr-3 py-2 text-sm text-ns-ink"
              />
            </div>
            <select
              value={litCategory}
              onChange={(e) => setLitCategory(e.target.value)}
              aria-label="Filter research category"
              className="rounded-lg border border-ns-border bg-ns-surface px-3 py-2 text-sm text-ns-ink"
            >
              <option value="all">All categories</option>
              <option value="neuroscience">Neuroscience</option>
              <option value="biotechnology">Biotechnology</option>
              <option value="genetics">Genetics</option>
              <option value="cgrp">CGRP</option>
              <option value="clinical">Clinical Research</option>
              <option value="ml">Machine Learning</option>
            </select>
            <button
              type="submit"
              disabled={litLoading}
              className="rounded-lg bg-ns-accent-strong px-5 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50 whitespace-nowrap"
            >
              {litLoading ? 'Searching…' : 'Search Europe PMC'}
            </button>
          </form>

          <div className="text-xs font-mono text-ns-subtle">
            Source:{' '}
            {litSource === 'europe-pmc-live'
              ? 'Live Europe PMC REST API'
              : litSource === 'offline-fallback'
                ? 'Offline fallback — showing curated verified landmark DOIs below'
                : 'Click Search to query Europe PMC'}
          </div>

          {litItems.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {litItems.map((item) => (
                <article key={item.id} className="rounded-xl border border-ns-border bg-ns-surface p-5 flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-mono text-ns-subtle">
                      {item.year ?? 'Year n/a'} · {item.journal} · Cited by {item.citedByCount}
                    </div>
                    <h3 className="mt-1.5 text-sm font-semibold text-ns-ink leading-snug">{item.title}</h3>
                    <p className="mt-1 text-xs text-ns-muted">{item.authors}</p>
                    <p className="mt-2 text-xs text-ns-muted line-clamp-3">{item.evidenceNote}</p>
                  </div>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-ns-accent hover:underline"
                  >
                    {item.doi ? `DOI: ${item.doi}` : 'View on PubMed / Europe PMC'}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </article>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {VERIFIED_CITATIONS.map((c) => (
                <article key={c.doi} className="rounded-xl border border-ns-border bg-ns-surface p-5 space-y-2">
                  <div className="text-[11px] font-mono text-ns-teal">
                    {c.category} · {c.journal} ({c.year})
                  </div>
                  <h3 className="text-sm font-semibold text-ns-ink">{c.title}</h3>
                  <p className="text-xs text-ns-muted">{c.authors}</p>
                  <p className="text-xs text-ns-muted">{c.evidenceNote}</p>
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-ns-accent hover:underline"
                  >
                    DOI: {c.doi} <ExternalLink className="h-3 w-3" />
                  </a>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: Clinical Trials Explorer */}
      {tab === 'trials' && (
        <div className="space-y-5">
          <form onSubmit={fetchTrials} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={trialQuery}
              onChange={(e) => setTrialQuery(e.target.value)}
              aria-label="Search ClinicalTrials.gov condition"
              placeholder="Condition or target (e.g., migraine CGRP, PACAP)..."
              className="flex-1 rounded-lg border border-ns-border bg-ns-surface px-3.5 py-2 text-sm text-ns-ink"
            />
            <select
              value={trialStatus}
              onChange={(e) => setTrialStatus(e.target.value)}
              aria-label="Filter trial status"
              className="rounded-lg border border-ns-border bg-ns-surface px-3 py-2 text-sm text-ns-ink"
            >
              <option value="">All statuses</option>
              <option value="RECRUITING">Recruiting</option>
              <option value="ACTIVE_NOT_RECRUITING">Active, not recruiting</option>
              <option value="COMPLETED">Completed</option>
            </select>
            <button
              type="submit"
              disabled={trialLoading}
              className="rounded-lg bg-ns-accent-strong px-5 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50 whitespace-nowrap"
            >
              {trialLoading ? 'Querying…' : 'Search Trials'}
            </button>
          </form>

          <div className="text-xs font-mono text-ns-subtle">
            Source: {trialSource === 'clinicaltrials-gov-v2-live' ? 'Live ClinicalTrials.gov API v2' : trialSource}
          </div>

          {trialItems.length === 0 ? (
            <div className="rounded-xl border border-ns-border bg-ns-surface p-6 text-sm text-ns-muted">
              {trialLoading
                ? 'Loading studies from ClinicalTrials.gov v2…'
                : trialSource === 'offline-fallback'
                  ? 'Live ClinicalTrials.gov API could not be reached from this environment. Visit clinicaltrials.gov directly to inspect registered migraine trials.'
                  : 'Click Search Trials to query live ClinicalTrials.gov v2 study records.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {trialItems.map((t) => (
                <article key={t.nctId} className="rounded-xl border border-ns-border bg-ns-surface p-5 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-mono text-ns-accent">
                      {t.nctId} · {t.status} {t.phases.length ? `· ${t.phases.join(', ')}` : ''}
                    </div>
                    <h3 className="text-sm font-semibold text-ns-ink leading-snug">{t.title}</h3>
                    <p className="text-xs text-ns-muted">
                      Sponsor: {t.sponsor} {t.enrollment ? `· n=${t.enrollment}` : ''}
                    </p>
                    {t.interventions.length > 0 && (
                      <p className="text-xs text-ns-subtle">Interventions: {t.interventions.join(', ')}</p>
                    )}
                  </div>
                  <a
                    href={t.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-ns-accent hover:underline"
                  >
                    Open study on ClinicalTrials.gov <ExternalLink className="h-3 w-3" />
                  </a>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: Data Governance Overview */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            {
              title: '1. Clinical Records',
              desc: 'Kept strictly isolated in user-imported CSV sessions or local Python pipelines. Never combined silently with synthetic records or published summary stats.',
            },
            {
              title: '2. Synthetic Demonstration Data',
              desc: 'Always visibly marked as fictional. Used purely to validate EDA calculations, missing-value detection, and UI interactivity.',
            },
            {
              title: '3. Genetic & Molecular References',
              desc: 'Sourced from NCBI Gene, UniProt, Ensembl GRCh38, and RCSB PDB. Pathway genes and GWAS loci are never interpreted as individual diagnoses.',
            },
            {
              title: '4. Scientific Literature & Trials',
              desc: 'Retrieved live from Europe PMC and ClinicalTrials.gov API v2 with attribution links, rate-limit caching, and zero hallucinated citations.',
            },
          ].map((box) => (
            <div key={box.title} className="rounded-xl border border-ns-border bg-ns-surface p-5 space-y-2">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-ns-ink">
                <Database className="h-4 w-4 text-ns-accent" />
                {box.title}
              </div>
              <p className="text-xs sm:text-sm text-ns-muted leading-relaxed">{box.desc}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

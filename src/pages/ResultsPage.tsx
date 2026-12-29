import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Printer, ArrowLeft, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MEDICAL_DISCLAIMER_FULL } from '../data/medicalContent';

export default function ResultsPage() {
  const { assessmentResult, assessmentForm } = useApp();

  if (!assessmentResult) {
    return (
      <div className="max-w-2xl mx-auto rounded-xl border border-ns-border bg-ns-surface p-8 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-ns-ink">No Assessment Summary Yet</h1>
        <p className="text-sm text-ns-muted">
          Complete the safety screening gate and multi-step questionnaire to inspect an educational
          demonstration summary and illustrative feature-attribution chart.
        </p>
        <Link
          to="/assessment"
          className="inline-flex items-center gap-2 rounded-lg bg-ns-accent-strong px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
        >
          Start Assessment
        </Link>
      </div>
    );
  }

  const chartData = assessmentResult.contributions.map((c) => ({
    name: c.feature.length > 28 ? `${c.feature.slice(0, 26)}…` : c.feature,
    fullName: c.feature,
    weight: Number(c.weight.toFixed(2)),
    explanation: c.explanation,
  }));

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-ns-border pb-5">
        <div>
          <p className="text-xs font-mono text-ns-warning">
            Demonstration Mode Only · Not a Medical Diagnosis
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-ns-ink">
            Educational Assessment Summary
          </h1>
          <p className="mt-1 text-xs text-ns-subtle font-mono">
            {assessmentResult.modelVersion} · Generated {new Date(assessmentResult.timestamp).toLocaleString()}
          </p>
        </div>

        <div className="no-print flex items-center gap-2 shrink-0">
          <Link
            to="/assessment"
            className="inline-flex items-center gap-1.5 rounded-lg border border-ns-border bg-ns-surface px-3.5 py-2 text-xs font-medium text-ns-ink hover:border-ns-accent whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Revise inputs
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-ns-accent-strong px-4 py-2 text-xs font-semibold text-white hover:opacity-90 whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" />
            Export PDF Summary
          </button>
        </div>
      </div>

      {/* Primary Pattern Summary */}
      <div className="print-card grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-xl border border-ns-border bg-ns-surface p-6">
        <div className="lg:col-span-8 space-y-2.5">
          <div className="text-xs font-mono text-ns-accent">Illustrative Educational Overlap</div>
          <h2 className="font-display text-2xl font-bold text-ns-ink">{assessmentResult.patternLabel}</h2>
          <p className="text-sm leading-relaxed text-ns-muted">{assessmentResult.narrativeSummary}</p>
          <div className="mt-4 pt-3 border-t border-ns-border flex items-start gap-2 text-xs text-ns-subtle">
            <Info className="h-4 w-4 text-ns-warning shrink-0 mt-0.5" />
            <span>{assessmentResult.uncertaintyNote}</span>
          </div>
        </div>

        <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-ns-border pt-4 lg:pt-0 lg:pl-6 flex flex-col justify-center">
          <div className="text-xs text-ns-subtle">Rubric Overlap Index (Demo Only)</div>
          <div className="mt-1 font-mono text-4xl font-bold text-ns-ink tabular-nums">
            {assessmentResult.illustrativeScore}
            <span className="text-base text-ns-subtle ml-1">/100</span>
          </div>
          <p className="mt-2 text-xs text-ns-muted">
            NOT a clinical probability or diagnostic certainty score. Represents weighted overlap with ICHD-3
            textbook migraine criteria inside this educational demo.
          </p>
        </div>
      </div>

      {/* SHAP-Style Illustrative Contribution Waterfall/Bar Chart */}
      <section className="print-card rounded-xl border border-ns-border bg-ns-surface p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-ns-ink">
            Explainable AI Illustration: Feature Attribution Breakdown
          </h2>
          <p className="mt-1 text-xs text-ns-muted">
            Positive values (+, cyan) shift the educational rubric toward migraine-like characteristics; negative
            values (−, amber) align more closely with tension-type or shorter-duration patterns.
            <strong className="text-ns-ink font-medium"> Attribution does not prove biological causation.</strong>
          </p>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ top: 8, right: 24, left: 16, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
              <XAxis type="number" domain={[-0.25, 0.25]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis dataKey="name" type="category" width={215} tick={{ fill: '#cbd5e1', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0e1525',
                  borderColor: '#1e2a42',
                  color: '#e8eef7',
                  fontSize: '12px',
                }}
              />
              <ReferenceLine x={0} stroke="#64748b" />
              <Bar dataKey="weight" radius={[0, 4, 4, 0]}>
                {chartData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.weight >= 0 ? '#22d3ee' : '#f59e0b'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-ns-border">
          {assessmentResult.contributions.map((c) => (
            <div key={c.feature} className="rounded-lg border border-ns-border bg-ns-canvas/40 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ns-ink">{c.feature}</span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    c.weight >= 0 ? 'text-ns-accent' : 'text-ns-warning'
                  }`}
                >
                  {c.weight >= 0 ? `+${c.weight.toFixed(2)}` : c.weight.toFixed(2)}
                </span>
              </div>
              <p className="mt-1 text-xs text-ns-muted">{c.explanation}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Symptom Summary + Excluded Variables + Next Steps */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="print-card rounded-xl border border-ns-border bg-ns-surface p-5 space-y-3">
          <h3 className="font-display text-base font-semibold text-ns-ink">Entered Symptom Snapshot</h3>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
            <dt className="text-ns-subtle">Age group</dt>
            <dd className="text-ns-ink font-medium">{assessmentForm.ageGroup}</dd>
            <dt className="text-ns-subtle">Duration</dt>
            <dd className="text-ns-ink font-medium">{assessmentForm.durationCategory}</dd>
            <dt className="text-ns-subtle">Frequency / month</dt>
            <dd className="text-ns-ink font-medium">{assessmentForm.monthlyFrequency}</dd>
            <dt className="text-ns-subtle">Pain intensity</dt>
            <dd className="text-ns-ink font-mono tabular-nums">{assessmentForm.painIntensity}/10</dd>
            <dt className="text-ns-subtle">Location</dt>
            <dd className="text-ns-ink font-medium">{assessmentForm.painLocation}</dd>
            <dt className="text-ns-subtle">Character</dt>
            <dd className="text-ns-ink font-medium">{assessmentForm.painCharacter}</dd>
          </dl>

          <div className="pt-3 border-t border-ns-border">
            <div className="text-xs font-semibold text-ns-ink mb-1.5">Excluded from ML Demo Features</div>
            <ul className="space-y-1 text-xs text-ns-muted list-disc pl-4">
              {assessmentResult.excludedFromMl.map((ex) => (
                <li key={ex}>{ex}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="print-card rounded-xl border border-ns-border bg-ns-surface p-5 space-y-3">
          <h3 className="font-display text-base font-semibold text-ns-ink">Suggested Educational Next Steps</h3>
          <ul className="space-y-2 text-xs sm:text-sm text-ns-muted list-disc pl-4">
            {assessmentResult.nextSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
          <p className="pt-3 border-t border-ns-border text-xs text-ns-subtle">
            {assessmentResult.datasetLimitationNote}
          </p>
        </div>
      </div>

      {/* Print disclaimer */}
      <div className="print-card rounded-xl border border-ns-border bg-ns-surface/50 p-4 text-xs text-ns-muted leading-relaxed">
        <strong className="text-ns-ink">Medical Disclaimer:</strong> {MEDICAL_DISCLAIMER_FULL}
      </div>
    </div>
  );
}

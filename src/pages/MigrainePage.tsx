import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  MIGRAINE_PHASES,
  MIGRAINE_SUBTYPES,
  RESEARCH_EVIDENCE_FACTORS,
} from '../data/medicalContent';

export default function MigrainePage() {
  const [activePhaseId, setActivePhaseId] = useState<'prodrome' | 'aura' | 'headache' | 'postdrome'>('aura');
  const activePhase = MIGRAINE_PHASES.find((p) => p.id === activePhaseId) ?? MIGRAINE_PHASES[0];

  return (
    <div className="space-y-10">
      <div className="border-b border-ns-border pb-6">
        <p className="text-xs font-mono text-ns-violet">ICHD-3 §1 · Neurological Knowledge Module</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ns-ink">
          Migraine Biology, Subtypes &amp; Attack Phases
        </h1>
        <p className="mt-2 text-sm sm:text-base leading-relaxed text-ns-muted max-w-3xl">
          Migraine is a complex, genetically influenced sensory-processing disorder involving the hypothalamus,
          brainstem, cortical networks, and trigeminovascular signaling—distinct from ordinary tension-type
          headaches.
        </p>
      </div>

      {/* Interactive Migraine Phase Timeline */}
      <section aria-labelledby="timeline-heading" className="rounded-xl border border-ns-border bg-ns-surface p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-ns-border">
          <h2 id="timeline-heading" className="font-display text-xl font-semibold text-ns-ink">
            Interactive Migraine Phase Timeline
          </h2>
          <span className="text-xs text-ns-subtle">Select a phase to inspect neurobiology &amp; evidence</span>
        </div>

        <div role="tablist" aria-label="Migraine phases" className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
          {MIGRAINE_PHASES.map((phase) => {
            const selected = phase.id === activePhaseId;
            return (
              <button
                key={phase.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActivePhaseId(phase.id)}
                className={`rounded-lg border p-4 text-left transition-colors ${
                  selected
                    ? 'border-ns-accent bg-ns-accent-soft'
                    : 'border-ns-border bg-ns-canvas/50 hover:border-ns-subtle'
                }`}
              >
                <div className="text-[11px] font-mono text-ns-accent tabular-nums">Phase {phase.order}</div>
                <div className="mt-1 text-sm font-semibold text-ns-ink">{phase.name}</div>
                <div className="mt-1 text-xs text-ns-muted">{phase.timeframe}</div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 border-t border-ns-border pt-6">
          <div className="lg:col-span-7 space-y-3">
            <div className="text-xs font-mono text-ns-teal">{activePhase.prevalence}</div>
            <h3 className="font-display text-lg font-bold text-ns-ink">{activePhase.name}</h3>
            <p className="text-sm leading-relaxed text-ns-muted">{activePhase.mechanism}</p>
            <p className="text-xs text-ns-subtle pt-1">
              <span className="font-semibold text-ns-ink">Scientific basis:</span> {activePhase.evidenceLabel}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="text-xs font-semibold text-ns-ink mb-2">Commonly reported symptoms</div>
            <ul className="space-y-1.5 text-sm text-ns-muted list-disc pl-5">
              {activePhase.symptoms.map((sym) => (
                <li key={sym}>{sym}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Migraine Subtypes */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-ns-ink">Major Clinical Subtypes</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {MIGRAINE_SUBTYPES.map((sub) => (
            <article key={sub.name} className="rounded-xl border border-ns-border bg-ns-surface p-5 flex flex-col">
              <div className="text-xs font-mono text-ns-subtle">
                {sub.ichdCode} · {sub.evidenceStatus}
              </div>
              <h3 className="mt-2 text-base font-semibold text-ns-ink">{sub.name}</h3>
              <p className="mt-2 text-xs leading-relaxed text-ns-muted flex-1">{sub.summary}</p>
              <ul className="mt-4 pt-3 border-t border-ns-border space-y-1.5 text-xs text-ns-muted list-disc pl-4">
                {sub.keyFeatures.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Established vs Variability vs Emerging Research */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-ns-ink">
          Separating Established Science from Emerging Research
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {RESEARCH_EVIDENCE_FACTORS.map((item) => (
            <div key={item.title} className="rounded-xl border border-ns-border bg-ns-surface p-5">
              <div
                className={`text-xs font-mono ${
                  item.category === 'Established Evidence'
                    ? 'text-ns-teal'
                    : item.category === 'Individual Variability'
                      ? 'text-ns-warning'
                      : 'text-ns-violet'
                }`}
              >
                {item.category}
              </div>
              <h3 className="mt-1.5 text-base font-semibold text-ns-ink">{item.title}</h3>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-ns-muted">{item.summary}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-ns-border pt-6">
        <Link
          to="/neuro-lab"
          className="inline-flex items-center gap-1.5 rounded-lg border border-ns-border bg-ns-surface px-4 py-2 text-xs font-semibold text-ns-ink hover:border-ns-accent"
        >
          Explore 3D Brain Pathways
        </Link>
        <Link
          to="/biotech"
          className="inline-flex items-center gap-1.5 rounded-lg bg-ns-accent-strong px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
        >
          Inspect Genetics &amp; CGRP
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

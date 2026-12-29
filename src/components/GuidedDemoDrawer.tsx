import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const DEMO_STEPS = [
  {
    route: '/',
    title: '1. Platform Vision & Headache-First Mission',
    timeHint: '0:00 – 0:25',
    script:
      'NeuroSynthesis unites medical awareness, neuroscience, biotechnology, and explainable AI. Notice the responsible-AI disclaimer and migraine-friendly low-light mode toggle right up front.',
  },
  {
    route: '/awareness',
    title: '2. Headache Awareness Before Migraine',
    timeHint: '0:25 – 0:50',
    script:
      'We educate on ICHD-3 primary and secondary headaches first — never implying ordinary tension headaches necessarily progress into migraine.',
  },
  {
    route: '/assessment',
    title: '3. Safety-First Red-Flag Screening',
    timeHint: '0:50 – 1:20',
    script:
      'Before any experimental model step, users complete a SNNOOP10-inspired screening. Checking any red flag immediately halts prediction and surfaces urgent care guidance.',
  },
  {
    route: '/migraine',
    title: '4. Interactive Migraine Phase Timeline',
    timeHint: '1:20 – 1:45',
    script:
      'Explore subtypes and walk step-by-step through Prodrome, Aura, Headache, and Postdrome — separating established science from emerging research.',
  },
  {
    route: '/neuro-lab',
    title: '5. Interactive 3D Neuroscience Lab',
    timeHint: '1:45 – 2:10',
    script:
      'Orbit a procedural multi-part 3D brain, toggle the trigeminal nerve pathway (CN V) and Cortical Spreading Depolarization wave, and click nodes to inspect pain processing regions.',
  },
  {
    route: '/biotech',
    title: '6. Genetics & Molecular Signaling Targets',
    timeHint: '2:10 – 2:35',
    script:
      'Inspect curated profiles for CACNA1A, ATP1A2, SCN1A, CALCA, CALCRL, RAMP1, and HTR1F alongside live Ensembl/RCSB PDB metadata lookup and conceptual 3D DNA/CGRP models.',
  },
  {
    route: '/research',
    title: '7. Researcher Workspace & Live APIs',
    timeHint: '2:35 – 3:00',
    script:
      'Import real CSV datasets for missingness, duplicate, and correlation analysis; inspect Python ML/SHAP transparency; and query live Europe PMC literature and ClinicalTrials.gov v2 studies.',
  },
];

export default function GuidedDemoDrawer() {
  const navigate = useNavigate();
  const { demoGuideOpen, setDemoGuideOpen, demoStepIndex, setDemoStepIndex } = useApp();

  if (!demoGuideOpen) return null;

  const step = DEMO_STEPS[demoStepIndex] ?? DEMO_STEPS[0];

  const goToStep = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(DEMO_STEPS.length - 1, nextIdx));
    setDemoStepIndex(clamped);
    navigate(DEMO_STEPS[clamped].route);
  };

  return (
    <div
      role="region"
      aria-label="Guided 3-minute demonstration mode"
      className="no-print fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[min(94vw,680px)] rounded-xl border border-ns-accent/50 bg-ns-surface p-4 shadow-2xl"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="text-[11px] font-mono text-ns-accent tabular-nums">
            Guided Demo · Step {demoStepIndex + 1} of {DEMO_STEPS.length} · {step.timeHint}
          </div>
          <h3 className="mt-1 text-sm font-semibold text-ns-ink">{step.title}</h3>
          <p className="mt-1 text-xs leading-relaxed text-ns-muted">{step.script}</p>
        </div>
        <button
          type="button"
          onClick={() => setDemoGuideOpen(false)}
          aria-label="Close guided demo mode"
          className="rounded-md p-1 text-ns-muted hover:text-ns-ink shrink-0"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-ns-border pt-3">
        <div className="flex items-center gap-1">
          {DEMO_STEPS.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => goToStep(idx)}
              aria-label={`Go to demo step ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === demoStepIndex ? 'w-6 bg-ns-accent' : 'w-2 bg-ns-border hover:bg-ns-subtle'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={demoStepIndex === 0}
            onClick={() => goToStep(demoStepIndex - 1)}
            className="inline-flex items-center gap-1 rounded-md border border-ns-border px-2.5 py-1.5 text-xs font-medium text-ns-ink disabled:opacity-40 whitespace-nowrap"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </button>
          <button
            type="button"
            onClick={() => {
              if (demoStepIndex === DEMO_STEPS.length - 1) setDemoGuideOpen(false);
              else goToStep(demoStepIndex + 1);
            }}
            className="inline-flex items-center gap-1 rounded-md bg-ns-accent-strong px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 whitespace-nowrap"
          >
            {demoStepIndex === DEMO_STEPS.length - 1 ? 'Finish' : 'Next step'}
            {demoStepIndex < DEMO_STEPS.length - 1 && <ChevronRight className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}

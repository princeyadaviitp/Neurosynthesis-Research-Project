import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Brain, Dna, FlaskConical, Play, ShieldAlert, EyeOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import NeuroBrainViewport from '../components/three/NeuroBrainViewport';
import { MEDICAL_DISCLAIMER_FULL } from '../data/medicalContent';

const HERO_FALLBACK_IMG = '/src/assets/images/neuro_cortex_hero_1798185462042.jpg';
const TRIGEMINAL_ART = '/src/assets/images/trigeminal_pathway_art_1798185463908.jpg';
const CGRP_ART = '/src/assets/images/cgrp_receptor_art_1798185463547.jpg';

export default function LandingPage() {
  const { themeMode, setThemeMode, setDemoGuideOpen, setDemoStepIndex } = useApp();

  const launchDemo = () => {
    setDemoStepIndex(0);
    setDemoGuideOpen(true);
  };

  return (
    <div className="bg-ns-canvas text-ns-ink">
      {/* Hero Split Section */}
      <section className="mx-auto max-w-7xl px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left Narrative Column */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-mono tracking-wide text-ns-accent">
              Understand · Predict · Explain · Discover
            </p>
            <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-[3.25rem] font-bold leading-[1.1] tracking-tight text-ns-ink">
              Integrated Explainable AI for Headache &amp; Migraine Research
            </h1>
            <p className="mt-5 text-base leading-relaxed text-ns-muted max-w-[60ch]">
              NeuroSynthesis bridges headache-first medical education, safety screening, interactive 3D
              neuroscience, molecular genetics, and transparent experimental ML evaluation—built for both
              learners and biomedical researchers.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/assessment"
                className="inline-flex items-center gap-2 rounded-lg bg-ns-accent-strong px-5 py-3 text-sm font-semibold text-white hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                Start Assessment
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/research"
                className="inline-flex items-center gap-2 rounded-lg border border-ns-border bg-ns-surface px-5 py-3 text-sm font-semibold text-ns-ink hover:border-ns-accent transition-colors whitespace-nowrap shrink-0"
              >
                Explore Research Lab
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ns-muted">
              <button
                type="button"
                onClick={launchDemo}
                className="inline-flex items-center gap-1.5 hover:text-ns-ink transition-colors whitespace-nowrap"
              >
                <Play className="h-3.5 w-3.5 text-ns-accent" />
                Launch 3-min guided demo
              </button>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <button
                type="button"
                onClick={() => setThemeMode(themeMode === 'migraine' ? 'dark' : 'migraine')}
                className="inline-flex items-center gap-1.5 hover:text-ns-ink transition-colors whitespace-nowrap"
              >
                <EyeOff className="h-3.5 w-3.5 text-ns-teal" />
                {themeMode === 'migraine' ? 'Calm mode active' : 'Migraine-friendly low-light mode'}
              </button>
            </div>
          </div>

          {/* Right Interactive 3D Brain Stage */}
          <div className="lg:col-span-6 relative min-h-[380px] lg:min-h-[460px]">
            <div className="h-full w-full">
              <NeuroBrainViewport themeMode={themeMode} compact showDock={false} />
            </div>
            <img
              src={HERO_FALLBACK_IMG}
              alt=""
              aria-hidden="true"
              className="sr-only"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        {/* Full-width 4-column Foundation Strip below Hero Split */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-b border-ns-border divide-y sm:divide-y-0 sm:divide-x divide-ns-border">
          {[
            { label: 'Classification Basis', value: 'ICHD-3', sub: 'Primary & secondary headache education' },
            { label: 'Safety Protocol', value: 'SNNOOP10', sub: 'Red-flag screening halts ML flow' },
            { label: 'Molecular Targets', value: '8 Genes', sub: 'CACNA1A, CALCA, RAMP1, HTR1F & more' },
            { label: 'Research Integrity', value: 'Zero Fakes', sub: 'Live Europe PMC & ClinicalTrials.gov' },
          ].map((item) => (
            <div key={item.label} className="px-5 py-5 sm:first:pl-0">
              <div className="text-xs text-ns-subtle">{item.label}</div>
              <div className="mt-1 font-display text-2xl font-bold text-ns-ink tabular-nums">{item.value}</div>
              <div className="mt-1 text-xs text-ns-muted">{item.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Headache-First Awareness Showcase */}
      <section className="border-t border-ns-border bg-ns-surface/40 py-16">
        <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 overflow-hidden rounded-xl border border-ns-border bg-ns-surface">
            <img
              src={TRIGEMINAL_ART}
              alt="Scientific medical illustration of the brainstem and trigeminal nerve branches innervating cranial vessels"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover aspect-[4/3]"
            />
          </div>
          <div className="lg:col-span-7">
            <p className="text-xs font-mono text-ns-teal">01. Headache-First Education</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ns-ink">
              Headaches Are Diverse—Not Every Headache Becomes Migraine
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-ns-muted">
              Before exploring migraine mechanisms, NeuroSynthesis helps users distinguish primary disorders
              (tension-type headache, cluster headache, migraine) from secondary causes including
              medication-overuse headache and urgent neurological emergencies.
            </p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-ns-border pt-6">
              <div>
                <h3 className="text-sm font-semibold text-ns-ink">Primary Headaches</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ns-muted">
                  Distinct neurological disorders where the headache itself is the primary condition, such as
                  tension-type headache and migraine.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-ns-ink">Secondary &amp; Red-Flag Screening</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ns-muted">
                  Head pain linked to an identifiable underlying cause. Emergency signs always take priority
                  over educational AI exploration.
                </p>
              </div>
            </div>
            <Link
              to="/awareness"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ns-accent hover:underline underline-offset-4"
            >
              Read Headache Awareness Module
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Platform Capabilities Grid */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-mono text-ns-accent">02. Connected Workspaces</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-ns-ink">
            Built for General Learners &amp; Scientific Researchers
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: ShieldAlert,
              title: 'Safety-First Screening',
              desc: 'SNNOOP10-inspired emergency check stops automated assessments immediately whenever acute warning signs are selected.',
              to: '/assessment',
            },
            {
              icon: BookOpen,
              title: 'Migraine Phase Timeline',
              desc: 'Interactive guide across Prodrome, Aura, Headache, and Postdrome separating established evidence from emerging research.',
              to: '/migraine',
            },
            {
              icon: Brain,
              title: '3D Neuroscience Lab',
              desc: 'Orbit a multi-part procedural brain, inspect trigeminal CN V pathways, and toggle a cortical spreading depolarization wave.',
              to: '/neuro-lab',
            },
            {
              icon: Dna,
              title: 'Biotechnology & Genetics',
              desc: 'Curated profiles for CACNA1A, ATP1A2, SCN1A, CALCA, RAMP1, and HTR1F paired with live Ensembl & RCSB PDB queries.',
              to: '/biotech',
            },
            {
              icon: FlaskConical,
              title: 'Research Workspace & EDA',
              desc: 'Import real CSV datasets to inspect missingness, duplicates, class imbalance, and numeric correlation matrices.',
              to: '/research',
            },
            {
              icon: Play,
              title: 'Personal Headache Diary',
              desc: 'Private browser-stored tracking with calendar view, frequency trends, non-causal associations, CSV export, and deletion.',
              to: '/diary',
            },
          ].map((cap) => {
            const Icon = cap.icon;
            return (
              <Link
                key={cap.title}
                to={cap.to}
                className="group rounded-xl border border-ns-border bg-ns-surface p-6 hover:border-ns-accent/60 transition-colors flex flex-col justify-between"
              >
                <div>
                  <Icon className="h-5 w-5 text-ns-accent" />
                  <h3 className="mt-4 text-base font-semibold text-ns-ink">{cap.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ns-muted">{cap.desc}</p>
                </div>
                <div className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-ns-accent">
                  Open module
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Molecular Research Highlight */}
      <section className="border-t border-ns-border bg-ns-surface/40 py-16">
        <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <p className="text-xs font-mono text-ns-violet">03. Biotechnology &amp; Structural Biology</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-ns-ink">
              From Trigeminal Signaling to the CGRP Receptor Complex
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-ns-muted">
              Explore the molecular biology behind modern migraine science, including transmembrane receptor
              heterodimers (CALCRL + RAMP1), ion channels linked to familial hemiplegic migraine, and verified
              cryo-EM structure records (PDB: 6E3Y).
            </p>
            <div className="mt-6 flex flex-wrap gap-6 text-xs font-mono text-ns-muted">
              <span>Europe PMC API</span>
              <span aria-hidden="true">·</span>
              <span>ClinicalTrials.gov v2</span>
              <span aria-hidden="true">·</span>
              <span>RCSB PDB</span>
              <span aria-hidden="true">·</span>
              <span>Ensembl GRCh38</span>
            </div>
            <Link
              to="/biotech"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ns-accent hover:underline underline-offset-4"
            >
              Explore Molecular Lab
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="lg:col-span-6 order-1 lg:order-2 overflow-hidden rounded-xl border border-ns-border bg-ns-surface">
            <img
              src={CGRP_ART}
              alt="Scientific 3D rendering of a lipid bilayer membrane with CGRP receptor complex CLR and RAMP1 binding peptide ligand"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover aspect-[4/3]"
            />
          </div>
        </div>
      </section>

      {/* Responsible AI & Team Section */}
      <section className="mx-auto max-w-7xl px-6 py-16 space-y-12">
        <div className="rounded-xl border border-ns-border bg-ns-surface p-6 lg:p-8">
          <h2 className="font-display text-xl font-bold text-ns-ink">Responsible AI &amp; Scientific Transparency</h2>
          <p className="mt-3 text-sm leading-relaxed text-ns-muted max-w-4xl">{MEDICAL_DISCLAIMER_FULL}</p>
          <p className="mt-3 text-xs text-ns-subtle">
            Technology stack: React 19, TypeScript, Vite, Tailwind CSS, Three.js, Recharts, Express live biomedical
            API proxies, plus standalone Python FastAPI &amp; Scikit-learn/SHAP pipeline included in the repository.
          </p>
        </div>

        <div>
          <h2 className="font-display text-xl font-bold text-ns-ink">Project Team (Hackathon Placeholders)</h2>
          <p className="mt-1 text-sm text-ns-muted">Replace with student team member names, departments, and roles prior to submission.</p>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { role: 'Biotechnology & Domain Lead', name: 'Team Member 01', focus: 'ICHD-3 curation, CGRP pathways & genetics' },
              { role: 'Machine Learning & XAI Lead', name: 'Team Member 02', focus: 'Python pipeline, CV validation & SHAP' },
              { role: 'Full-Stack Engineering Lead', name: 'Team Member 03', focus: 'API architecture, privacy & UI systems' },
              { role: 'Visualization & Research Lead', name: 'Team Member 04', focus: 'Three.js neuro models & literature Explorer' },
            ].map((member) => (
              <div key={member.role} className="border-t border-ns-border pt-4">
                <div className="text-sm font-semibold text-ns-ink">{member.name}</div>
                <div className="mt-0.5 text-xs text-ns-accent">{member.role}</div>
                <div className="mt-2 text-xs text-ns-muted">{member.focus}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

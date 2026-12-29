import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ArrowRight, ShieldCheck, FlaskConical } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RED_FLAG_DEFINITIONS } from '../data/medicalContent';
import { RedFlagState } from '../types';
import {
  DEFAULT_RED_FLAGS,
  evaluateSafetyScreening,
  generateDemoSummary,
  validateAssessmentStep,
} from '../utils/assessmentEngine';

export default function AssessmentPage() {
  const navigate = useNavigate();
  const { assessmentForm, setAssessmentForm, setAssessmentResult } = useApp();
  const [step, setStep] = useState<number>(0); // 0 = Safety Screening Gate, 1..3 = Questionnaire
  const [redFlags, setRedFlags] = useState<RedFlagState>(DEFAULT_RED_FLAGS);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const safetyResult = evaluateSafetyScreening(redFlags);

  const toggleFlag = (id: keyof RedFlagState) => {
    setRedFlags((prev) => ({ ...prev, [id]: !prev[id] }));
    setErrorMsg(null);
  };

  const loadFictionalDemoCase = () => {
    setRedFlags(DEFAULT_RED_FLAGS);
    setAssessmentForm({
      ageGroup: '26–39',
      durationCategory: '4–72 hours',
      monthlyFrequency: '4–7 days',
      painIntensity: 8,
      painLocation: 'One side of the head (unilateral)',
      painCharacter: 'Pulsating / throbbing',
      nausea: true,
      vomiting: false,
      photophobia: true,
      phonophobia: true,
      visualAura: true,
      sensoryDisturbance: false,
      sleepHours: '5–6 hours',
      stressLevel: 'High',
      familyHistory: 'Yes',
      previousDiagnosis: 'None',
    });
    setErrorMsg(null);
    setStep(1);
  };

  const handleNext = () => {
    setErrorMsg(null);
    if (step === 0) {
      if (safetyResult.stopWorkflow) {
        return;
      }
      setStep(1);
      return;
    }

    const validationError = validateAssessmentStep(step, assessmentForm);
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    if (step < 3) {
      setStep(step + 1);
    } else {
      const result = generateDemoSummary(assessmentForm);
      setAssessmentResult(result);
      navigate('/results');
    }
  };

  const stepLabels = ['Safety Screening', 'Timing & Profile', 'Pain Details', 'Associated Symptoms'];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-ns-border pb-5">
        <div>
          <p className="text-xs font-mono text-ns-accent">
            Demonstration Mode · Anonymous · No Clinical Model Loaded
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-ns-ink">
            Intelligent Headache Assessment
          </h1>
          <p className="mt-1.5 text-sm text-ns-muted">
            Emergency warning-sign screening runs first. No personal identifiers are required.
          </p>
        </div>

        <button
          type="button"
          onClick={loadFictionalDemoCase}
          className="inline-flex items-center gap-1.5 rounded-lg border border-ns-border bg-ns-surface px-3 py-2 text-xs font-medium text-ns-ink hover:border-ns-accent self-start whitespace-nowrap shrink-0"
        >
          <FlaskConical className="h-3.5 w-3.5 text-ns-accent" />
          Load fictional demo case
        </button>
      </div>

      {/* Progress stepper */}
      <nav aria-label="Assessment steps" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {stepLabels.map((label, idx) => {
          const active = idx === step;
          const completed = idx < step;
          return (
            <div
              key={label}
              className={`rounded-lg border px-3 py-2.5 text-xs ${
                active
                  ? 'border-ns-accent bg-ns-accent-soft text-ns-ink font-semibold'
                  : completed
                    ? 'border-ns-teal/40 bg-ns-surface text-ns-teal'
                    : 'border-ns-border bg-ns-surface/50 text-ns-subtle'
              }`}
            >
              <span className="font-mono tabular-nums mr-1.5">0{idx + 1}.</span>
              {label}
            </div>
          );
        })}
      </nav>

      {/* Step 0: Safety Screening Gate */}
      {step === 0 && (
        <section className="rounded-xl border border-ns-border bg-ns-surface p-6 space-y-5">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-ns-teal shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-lg font-semibold text-ns-ink">
                Medical Safety Screening (Required First)
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-ns-muted">
                Check any warning sign currently present or associated with this headache episode. If none apply,
                leave unchecked and continue.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {RED_FLAG_DEFINITIONS.map((def) => {
              const checked = Boolean(redFlags[def.id]);
              return (
                <label
                  key={def.id}
                  className={`flex items-start gap-3 rounded-lg border p-3.5 cursor-pointer transition-colors ${
                    checked
                      ? 'border-ns-danger bg-ns-danger-soft'
                      : 'border-ns-border bg-ns-canvas/40 hover:border-ns-subtle'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleFlag(def.id)}
                    className="mt-0.5 h-4 w-4 rounded accent-rose-500 shrink-0"
                  />
                  <span>
                    <span className="block text-xs sm:text-sm font-medium text-ns-ink">{def.label}</span>
                    <span className="block mt-1 text-xs text-ns-muted">{def.detail}</span>
                  </span>
                </label>
              );
            })}
          </div>

          {safetyResult.stopWorkflow && (
            <div
              role="alert"
              data-testid="red-flag-alert"
              className="rounded-xl border border-ns-danger bg-ns-danger-soft p-5 space-y-3"
            >
              <div className="flex items-center gap-2 text-ns-danger font-semibold text-sm">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                {safetyResult.guidanceTitle}
              </div>
              <p className="text-sm leading-relaxed text-ns-ink">{safetyResult.guidanceBody}</p>
              <ul className="text-xs text-ns-muted list-disc pl-5 space-y-1">
                {safetyResult.triggeredLabels.map((lbl) => (
                  <li key={lbl}>{lbl}</li>
                ))}
              </ul>
              <p className="text-xs font-medium text-ns-ink pt-1">
                Workflow halted: experimental prediction scores are disabled whenever red-flag signs are present.
              </p>
            </div>
          )}

          {!safetyResult.stopWorkflow && (
            <p className="text-xs text-ns-subtle leading-relaxed">
              Note: Selecting no red flags does <strong>not</strong> guarantee absence of serious medical
              conditions. Always consult a healthcare professional for persistent, unusual, or worsening symptoms.
            </p>
          )}
        </section>
      )}

      {/* Step 1: Age, Duration, Frequency */}
      {step === 1 && (
        <section className="rounded-xl border border-ns-border bg-ns-surface p-6 space-y-6">
          <h2 className="font-display text-lg font-semibold text-ns-ink">Demographics &amp; Timing</h2>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-ns-ink">Age group</legend>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {['18–25', '26–39', '40–49', '50+'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAssessmentForm({ ...assessmentForm, ageGroup: opt })}
                  className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${
                    assessmentForm.ageGroup === opt
                      ? 'border-ns-accent bg-ns-accent-soft text-ns-accent'
                      : 'border-ns-border text-ns-muted hover:text-ns-ink'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-ns-ink">Typical untreated headache duration</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {['Under 30 minutes', '15–180 minutes', '4–72 hours', 'Longer than 72 hours / variable'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAssessmentForm({ ...assessmentForm, durationCategory: opt })}
                  className={`rounded-lg border px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                    assessmentForm.durationCategory === opt
                      ? 'border-ns-accent bg-ns-accent-soft text-ns-accent'
                      : 'border-ns-border text-ns-muted hover:text-ns-ink'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-ns-ink">Frequency (headache days per month)</legend>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {['1–3 days', '4–7 days', '8–14 days', '15+ days'].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAssessmentForm({ ...assessmentForm, monthlyFrequency: opt })}
                  className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${
                    assessmentForm.monthlyFrequency === opt
                      ? 'border-ns-accent bg-ns-accent-soft text-ns-accent'
                      : 'border-ns-border text-ns-muted hover:text-ns-ink'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </fieldset>
        </section>
      )}

      {/* Step 2: Pain Profile */}
      {step === 2 && (
        <section className="rounded-xl border border-ns-border bg-ns-surface p-6 space-y-6">
          <h2 className="font-display text-lg font-semibold text-ns-ink">Pain Characteristics</h2>

          <div className="space-y-2">
            <label htmlFor="pain-intensity" className="flex items-center justify-between text-sm font-medium text-ns-ink">
              <span>Typical pain intensity</span>
              <span className="font-mono text-ns-accent tabular-nums">{assessmentForm.painIntensity} / 10</span>
            </label>
            <input
              id="pain-intensity"
              type="range"
              min={1}
              max={10}
              value={assessmentForm.painIntensity}
              onChange={(e) => setAssessmentForm({ ...assessmentForm, painIntensity: Number(e.target.value) })}
              className="w-full accent-cyan-500"
            />
            <div className="flex justify-between text-[11px] text-ns-subtle">
              <span>Mild (1–3)</span>
              <span>Moderate (4–6)</span>
              <span>Severe (7–10)</span>
            </div>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-ns-ink">Primary pain location</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                'One side of the head (unilateral)',
                'Both sides (bilateral)',
                'Behind one eye / temple',
                'Whole head / neck base',
              ].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAssessmentForm({ ...assessmentForm, painLocation: opt })}
                  className={`rounded-lg border px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                    assessmentForm.painLocation === opt
                      ? 'border-ns-accent bg-ns-accent-soft text-ns-accent'
                      : 'border-ns-border text-ns-muted hover:text-ns-ink'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-ns-ink">Pain quality</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                'Pulsating / throbbing',
                'Pressing / tightening (band-like)',
                'Sharp / stabbing / boring',
                'Dull aching',
              ].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAssessmentForm({ ...assessmentForm, painCharacter: opt })}
                  className={`rounded-lg border px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                    assessmentForm.painCharacter === opt
                      ? 'border-ns-accent bg-ns-accent-soft text-ns-accent'
                      : 'border-ns-border text-ns-muted hover:text-ns-ink'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </fieldset>
        </section>
      )}

      {/* Step 3: Associated Symptoms & Context */}
      {step === 3 && (
        <section className="rounded-xl border border-ns-border bg-ns-surface p-6 space-y-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-ns-ink">Associated Symptoms &amp; Context</h2>
            <p className="mt-1 text-xs text-ns-muted">
              Note: Sleep hours, stress level, and prior self-reported diagnosis are recorded for educational
              context only and excluded from ML demonstration features to avoid unsupported assumptions.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(
              [
                ['nausea', 'Nausea'],
                ['vomiting', 'Vomiting'],
                ['photophobia', 'Sensitivity to light (photophobia)'],
                ['phonophobia', 'Sensitivity to sound (phonophobia)'],
                ['visualAura', 'Visual disturbances (zig-zags, shimmering, blind spots)'],
                ['sensoryDisturbance', 'Sensory disturbances (reversible tingling/numbness)'],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className={`flex items-center gap-3 rounded-lg border p-3.5 cursor-pointer transition-colors ${
                  assessmentForm[key]
                    ? 'border-ns-accent bg-ns-accent-soft'
                    : 'border-ns-border bg-ns-canvas/40 hover:border-ns-subtle'
                }`}
              >
                <input
                  type="checkbox"
                  checked={assessmentForm[key]}
                  onChange={(e) => setAssessmentForm({ ...assessmentForm, [key]: e.target.checked })}
                  className="h-4 w-4 rounded accent-cyan-500"
                />
                <span className="text-sm text-ns-ink">{label}</span>
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-ns-border">
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-ns-ink">Family history of migraine</span>
              <select
                value={assessmentForm.familyHistory}
                onChange={(e) => setAssessmentForm({ ...assessmentForm, familyHistory: e.target.value })}
                className="w-full rounded-lg border border-ns-border bg-ns-canvas px-3 py-2 text-sm text-ns-ink"
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
                <option value="Unsure">Unsure</option>
              </select>
            </label>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-ns-ink">Typical sleep duration (context only)</span>
              <select
                value={assessmentForm.sleepHours}
                onChange={(e) => setAssessmentForm({ ...assessmentForm, sleepHours: e.target.value })}
                className="w-full rounded-lg border border-ns-border bg-ns-canvas px-3 py-2 text-sm text-ns-ink"
              >
                <option value="Under 5 hours">Under 5 hours</option>
                <option value="5–6 hours">5–6 hours</option>
                <option value="7–8 hours">7–8 hours</option>
                <option value="Over 8 hours">Over 8 hours</option>
              </select>
            </label>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-ns-ink">Perceived stress level (context only)</span>
              <select
                value={assessmentForm.stressLevel}
                onChange={(e) => setAssessmentForm({ ...assessmentForm, stressLevel: e.target.value })}
                className="w-full rounded-lg border border-ns-border bg-ns-canvas px-3 py-2 text-sm text-ns-ink"
              >
                <option value="Low">Low</option>
                <option value="Moderate">Moderate</option>
                <option value="High">High</option>
              </select>
            </label>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-ns-ink">Prior clinical diagnosis (context only)</span>
              <select
                value={assessmentForm.previousDiagnosis}
                onChange={(e) => setAssessmentForm({ ...assessmentForm, previousDiagnosis: e.target.value })}
                className="w-full rounded-lg border border-ns-border bg-ns-canvas px-3 py-2 text-sm text-ns-ink"
              >
                <option value="None">None</option>
                <option value="Tension-type headache">Tension-type headache</option>
                <option value="Migraine">Migraine</option>
                <option value="Cluster headache">Cluster headache</option>
                <option value="Other / Unsure">Other / Unsure</option>
              </select>
            </label>
          </div>
        </section>
      )}

      {errorMsg && (
        <div role="alert" className="rounded-lg border border-ns-warning/60 bg-amber-500/10 px-4 py-3 text-sm text-ns-ink">
          {errorMsg}
        </div>
      )}

      {/* Action footer */}
      <div className="flex items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="inline-flex items-center gap-1.5 rounded-lg border border-ns-border bg-ns-surface px-4 py-2.5 text-sm font-medium text-ns-ink disabled:opacity-40 whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <button
          type="button"
          disabled={step === 0 && safetyResult.stopWorkflow}
          onClick={handleNext}
          className="inline-flex items-center gap-1.5 rounded-lg bg-ns-accent-strong px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
        >
          {step === 3 ? 'Generate Educational Summary' : 'Continue'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

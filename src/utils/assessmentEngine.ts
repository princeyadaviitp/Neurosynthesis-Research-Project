import {
  AssessmentFormState,
  DemoAssessmentResult,
  DiaryEntry,
  DiaryStats,
  FeatureContribution,
  RedFlagState,
  SafetyScreeningResult,
} from '../types';
import { RED_FLAG_DEFINITIONS } from '../data/medicalContent';

export const DEFAULT_RED_FLAGS: RedFlagState = {
  thunderclap: false,
  weaknessOrNumbness: false,
  speechDifficulty: false,
  lossOfConsciousness: false,
  feverNeckStiffness: false,
  headInjuryOnset: false,
  newOnsetOver50: false,
  progressiveWorsening: false,
};

export const DEFAULT_ASSESSMENT_FORM: AssessmentFormState = {
  ageGroup: '',
  durationCategory: '',
  monthlyFrequency: '',
  painIntensity: 5,
  painLocation: '',
  painCharacter: '',
  nausea: false,
  vomiting: false,
  photophobia: false,
  phonophobia: false,
  visualAura: false,
  sensoryDisturbance: false,
  sleepHours: '7–8 hours',
  stressLevel: 'Moderate',
  familyHistory: 'Unsure',
  previousDiagnosis: 'None',
};

export function evaluateSafetyScreening(flags: RedFlagState): SafetyScreeningResult {
  const triggered = RED_FLAG_DEFINITIONS.filter((def) => Boolean(flags[def.id]));
  if (triggered.length > 0) {
    return {
      hasRedFlags: true,
      triggeredIds: triggered.map((t) => t.id),
      triggeredLabels: triggered.map((t) => t.label),
      stopWorkflow: true,
      guidanceTitle: 'Urgent Medical Evaluation Recommended — Assessment Paused',
      guidanceBody:
        'You selected one or more emergency warning signs ("red flags"). Because these features can be associated with serious secondary causes of headache, the automated educational assessment has been halted. Please contact emergency services or visit an urgent care / emergency department promptly. Do not rely on software when warning signs are present.',
    };
  }
  return {
    hasRedFlags: false,
    triggeredIds: [],
    triggeredLabels: [],
    stopWorkflow: false,
    guidanceTitle: 'No listed acute red flags selected',
    guidanceBody:
      'Continuing to the educational symptom exploration step does not confirm safety or rule out serious conditions. Consult a licensed healthcare professional for any new, worsening, or concerning headache.',
  };
}

export function validateAssessmentStep(step: number, form: AssessmentFormState): string | null {
  if (step === 1) {
    if (!form.ageGroup) return 'Please select an age group to continue.';
    if (!form.durationCategory) return 'Please select a typical headache duration.';
    if (!form.monthlyFrequency) return 'Please select how often headaches occur per month.';
  }
  if (step === 2) {
    if (!form.painLocation) return 'Please select the primary pain location.';
    if (!form.painCharacter) return 'Please select how the pain feels.';
    if (form.painIntensity < 1 || form.painIntensity > 10) {
      return 'Pain intensity must be between 1 and 10.';
    }
  }
  return null;
}

/**
 * Generates an educational, rule-based Demonstration Mode summary.
 * Transparently marks that NO trained clinical ML model artifact is loaded.
 * Never fabricates accuracy scores, diagnosis claims, or medication recommendations.
 */
export function generateDemoSummary(form: AssessmentFormState): DemoAssessmentResult {
  const contributions: FeatureContribution[] = [];
  let points = 22; // Neutral educational baseline

  if (form.durationCategory === '4–72 hours') {
    points += 14;
    contributions.push({
      feature: 'Duration: 4–72 hours',
      category: 'Duration & Frequency',
      weight: 0.14,
      direction: 'toward_migraine_pattern',
      explanation: 'Untreated migraine attacks classically fall within the 4 to 72 hour window (ICHD-3 §1).',
    });
  } else if (form.durationCategory === '15–180 minutes') {
    points -= 8;
    contributions.push({
      feature: 'Duration: 15–180 minutes',
      category: 'Duration & Frequency',
      weight: -0.08,
      direction: 'toward_other_primary',
      explanation: 'Shorter severe bouts (15–180 min) overlap more strongly with trigeminal autonomic cephalalgias such as cluster headache.',
    });
  } else {
    contributions.push({
      feature: `Duration: ${form.durationCategory || 'Variable'}`,
      category: 'Duration & Frequency',
      weight: -0.03,
      direction: 'neutral',
      explanation: 'Shorter or variable durations occur across tension-type headache and secondary conditions.',
    });
  }

  if (form.painCharacter === 'Pulsating / throbbing') {
    points += 12;
    contributions.push({
      feature: 'Pulsating / throbbing pain',
      category: 'Symptom Pattern',
      weight: 0.12,
      direction: 'toward_migraine_pattern',
      explanation: 'Throbbing quality is an established ICHD-3 criterion commonly reported in migraine.',
    });
  } else if (form.painCharacter === 'Pressing / tightening (band-like)') {
    points -= 12;
    contributions.push({
      feature: 'Pressing / tightening quality',
      category: 'Symptom Pattern',
      weight: -0.12,
      direction: 'toward_other_primary',
      explanation: 'Non-pulsating, band-like pressure is characteristic of tension-type headache.',
    });
  }

  if (form.painLocation === 'One side of the head (unilateral)') {
    points += 9;
    contributions.push({
      feature: 'Unilateral pain location',
      category: 'Symptom Pattern',
      weight: 0.09,
      direction: 'toward_migraine_pattern',
      explanation: 'One-sided pain frequently appears in migraine and cluster headache, though migraine can also be bilateral.',
    });
  } else if (form.painLocation === 'Both sides (bilateral)') {
    points -= 6;
    contributions.push({
      feature: 'Bilateral pain location',
      category: 'Symptom Pattern',
      weight: -0.06,
      direction: 'toward_other_primary',
      explanation: 'Symmetric bilateral pain is frequently seen in tension-type headache.',
    });
  }

  if (form.nausea || form.vomiting) {
    const w = form.vomiting ? 0.16 : 0.11;
    points += Math.round(w * 100);
    contributions.push({
      feature: form.vomiting ? 'Nausea and vomiting' : 'Nausea',
      category: 'Symptom Pattern',
      weight: w,
      direction: 'toward_migraine_pattern',
      explanation: 'Gastrointestinal autonomic features distinguish migraine patterns from typical tension-type headache.',
    });
  }

  if (form.photophobia && form.phonophobia) {
    points += 14;
    contributions.push({
      feature: 'Both light & sound sensitivity',
      category: 'Aura & Sensory',
      weight: 0.14,
      direction: 'toward_migraine_pattern',
      explanation: 'Combined photophobia and phonophobia aligns with ICHD-3 migraine criteria.',
    });
  } else if (form.photophobia || form.phonophobia) {
    points += 4;
    contributions.push({
      feature: form.photophobia ? 'Light sensitivity only' : 'Sound sensitivity only',
      category: 'Aura & Sensory',
      weight: 0.04,
      direction: 'neutral',
      explanation: 'Isolated sensitivity to either light or sound can appear in tension-type headache as well as migraine.',
    });
  }

  if (form.visualAura || form.sensoryDisturbance) {
    points += 18;
    contributions.push({
      feature: form.visualAura && form.sensoryDisturbance ? 'Visual & sensory aura symptoms' : form.visualAura ? 'Visual disturbances' : 'Sensory disturbances',
      category: 'Aura & Sensory',
      weight: 0.18,
      direction: 'toward_migraine_pattern',
      explanation: 'Reversible gradual visual or sensory disturbances warrant clinical evaluation for migraine with aura or alternative causes.',
    });
  }

  if (form.painIntensity >= 7) {
    points += 7;
    contributions.push({
      feature: `High pain intensity (${form.painIntensity}/10)`,
      category: 'Symptom Pattern',
      weight: 0.07,
      direction: 'toward_migraine_pattern',
      explanation: 'Moderate-to-severe pain intensity increases overlap with migraine and cluster presentations.',
    });
  }

  if (form.familyHistory === 'Yes') {
    points += 5;
    contributions.push({
      feature: 'Family history reported',
      category: 'Associated History',
      weight: 0.05,
      direction: 'toward_migraine_pattern',
      explanation: 'Polygenic susceptibility contributes to migraine clustering in families, though it is not diagnostic.',
    });
  }

  const clampedScore = Math.max(5, Math.min(95, points));
  const hasAuraSignals = form.visualAura || form.sensoryDisturbance;

  let patternLabel = 'Non-Specific Primary Headache Educational Pattern';
  let narrativeSummary =
    'Your entered profile shares overlapping characteristics across common headache types without a dominant single pattern. This demonstration summary is strictly educational.';

  if (form.durationCategory === '15–180 minutes' && form.painLocation === 'One side of the head (unilateral)' && form.painIntensity >= 7) {
    patternLabel = 'Short-Duration Unilateral Pattern (Discuss with Clinician)';
    narrativeSummary =
      'Short, intense unilateral attacks can overlap with trigeminal autonomic cephalalgias such as cluster headache. Only a physician can evaluate this properly.';
  } else if (clampedScore >= 62 && hasAuraSignals) {
    patternLabel = 'Educational Overlap: Migraine With Aura Characteristics';
    narrativeSummary =
      'Several reported features—including reversible visual/sensory symptoms and associated sensory sensitivities—overlap with educational ICHD-3 descriptions of migraine with aura. New visual or sensory changes should be reviewed by a clinician.';
  } else if (clampedScore >= 54) {
    patternLabel = 'Educational Overlap: Migraine Without Aura Characteristics';
    narrativeSummary =
      'The combination of duration, pain quality, and associated nausea or sensory sensitivity shows overlap with ICHD-3 educational descriptions of migraine without aura.';
  } else if (form.painCharacter === 'Pressing / tightening (band-like)' && !form.nausea && !form.vomiting) {
    patternLabel = 'Educational Overlap: Tension-Type Headache Characteristics';
    narrativeSummary =
      'Bilateral or pressing pain without nausea or combined light/sound sensitivity aligns more closely with educational descriptions of tension-type headache. Tension headaches do not necessarily progress to migraine.';
  }

  const sortedContributions = [...contributions].sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight));

  return {
    mode: 'demonstration-only',
    patternLabel,
    narrativeSummary,
    illustrativeScore: clampedScore,
    uncertaintyNote:
      'High epistemic uncertainty: This output uses a transparent ICHD-3-inspired educational rubric in Demonstration Mode because no verified trained clinical model artifact is loaded in this preview container.',
    modelVersion: 'Demo-Heuristic v0.1 (Unvalidated Educational Preview — Real ML Disabled)',
    datasetLimitationNote:
      'External datasets such as doi:10.24433/CO.2826453.v1 focus on migraine subtypes and should NOT be generalized as broad headache diagnostic classifiers. Run /ml/train_pipeline.py locally with a verified dataset for reproducible model evaluation.',
    contributions: sortedContributions,
    excludedFromMl: [
      'Self-reported stress level (excluded from ML demo input to prevent unsupported feature leakage)',
      'Recent sleep hours (tracked in personal diary only, not treated as a predictive ML variable)',
      'Previous self-reported diagnosis (excluded to avoid circular label leakage)',
    ],
    nextSteps: [
      'Share a structured symptom summary (onset, duration, triggers, associated symptoms) with a qualified healthcare clinician.',
      'Consider logging attacks in the Personal Headache Diary to spot personal temporal patterns over time.',
      'Track how frequently acute over-the-counter pain relievers are used to avoid medication-overuse headache risk.',
      'Seek immediate emergency care if any sudden, severe, or new neurological warning signs develop.',
    ],
    timestamp: new Date().toISOString(),
  };
}

export function computeDiaryStats(entries: DiaryEntry[]): DiaryStats {
  if (entries.length === 0) {
    return {
      totalEntries: 0,
      averageIntensity: 0,
      averageDurationHours: 0,
      monthlyCounts: [],
      triggerCoOccurrences: [],
      symptomCounts: [],
    };
  }

  const totalIntensity = entries.reduce((sum, e) => sum + e.painIntensity, 0);
  const totalDuration = entries.reduce((sum, e) => sum + e.durationHours, 0);

  const monthMap = new Map<string, { count: number; intensitySum: number }>();
  const triggerMap = new Map<string, number>();
  const symptomMap = new Map<string, number>();

  for (const entry of entries) {
    const monthKey = entry.date.slice(0, 7);
    const prev = monthMap.get(monthKey) ?? { count: 0, intensitySum: 0 };
    monthMap.set(monthKey, { count: prev.count + 1, intensitySum: prev.intensitySum + entry.painIntensity });

    for (const trig of entry.potentialTriggers) {
      triggerMap.set(trig, (triggerMap.get(trig) ?? 0) + 1);
    }
    for (const sym of entry.symptoms) {
      symptomMap.set(sym, (symptomMap.get(sym) ?? 0) + 1);
    }
  }

  const monthlyCounts = Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({
      month,
      count: data.count,
      avgIntensity: Number((data.intensitySum / data.count).toFixed(1)),
    }));

  const triggerCoOccurrences = Array.from(triggerMap.entries())
    .sort(([, a], [, b]) => b - a)
    .map(([trigger, count]) => ({
      trigger,
      count,
      sharePct: Math.round((count / entries.length) * 100),
    }));

  const symptomCounts = Array.from(symptomMap.entries())
    .sort(([, a], [, b]) => b - a)
    .map(([symptom, count]) => ({ symptom, count }));

  return {
    totalEntries: entries.length,
    averageIntensity: Number((totalIntensity / entries.length).toFixed(1)),
    averageDurationHours: Number((totalDuration / entries.length).toFixed(1)),
    monthlyCounts,
    triggerCoOccurrences,
    symptomCounts,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  // Prevent CSV formula injection in spreadsheet tools
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function exportDiaryToCsv(entries: DiaryEntry[]): string {
  const headers = [
    'date',
    'time',
    'duration_hours',
    'pain_intensity_1_to_10',
    'symptoms',
    'sleep_hours',
    'stress_level_1_to_5',
    'potential_triggers_non_causal',
    'notes',
  ];
  const rows = entries.map((e) =>
    [
      escapeCsvCell(e.date),
      escapeCsvCell(e.time),
      escapeCsvCell(e.durationHours),
      escapeCsvCell(e.painIntensity),
      escapeCsvCell(e.symptoms.join('; ')),
      escapeCsvCell(e.sleepHours),
      escapeCsvCell(e.stressLevel),
      escapeCsvCell(e.potentialTriggers.join('; ')),
      escapeCsvCell(e.notes),
    ].join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}

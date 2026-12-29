export type ThemeMode = 'dark' | 'light' | 'migraine';

export interface RedFlagState {
  thunderclap: boolean;
  weaknessOrNumbness: boolean;
  speechDifficulty: boolean;
  lossOfConsciousness: boolean;
  feverNeckStiffness: boolean;
  headInjuryOnset: boolean;
  newOnsetOver50: boolean;
  progressiveWorsening: boolean;
}

export interface SafetyScreeningResult {
  hasRedFlags: boolean;
  triggeredIds: string[];
  triggeredLabels: string[];
  stopWorkflow: boolean;
  guidanceTitle: string;
  guidanceBody: string;
}

export interface AssessmentFormState {
  ageGroup: string;
  durationCategory: string;
  monthlyFrequency: string;
  painIntensity: number;
  painLocation: string;
  painCharacter: string;
  nausea: boolean;
  vomiting: boolean;
  photophobia: boolean;
  phonophobia: boolean;
  visualAura: boolean;
  sensoryDisturbance: boolean;
  sleepHours: string;
  stressLevel: string;
  familyHistory: string;
  previousDiagnosis: string;
}

export interface FeatureContribution {
  feature: string;
  category: 'Symptom Pattern' | 'Duration & Frequency' | 'Aura & Sensory' | 'Associated History';
  weight: number; // Illustrative signed contribution in Demonstration Mode
  direction: 'toward_migraine_pattern' | 'toward_other_primary' | 'neutral';
  explanation: string;
}

export interface DemoAssessmentResult {
  mode: 'demonstration-only';
  patternLabel: string;
  narrativeSummary: string;
  illustrativeScore: number; // Educational pattern alignment indicator (0-100), NOT clinical probability
  uncertaintyNote: string;
  modelVersion: string;
  datasetLimitationNote: string;
  contributions: FeatureContribution[];
  excludedFromMl: string[];
  nextSteps: string[];
  timestamp: string;
}

export interface DiaryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  durationHours: number;
  painIntensity: number; // 1-10
  symptoms: string[];
  sleepHours: number;
  stressLevel: number; // 1-5
  potentialTriggers: string[];
  notes: string;
}

export interface DiaryStats {
  totalEntries: number;
  averageIntensity: number;
  averageDurationHours: number;
  monthlyCounts: Array<{ month: string; count: number; avgIntensity: number }>;
  triggerCoOccurrences: Array<{ trigger: string; count: number; sharePct: number }>;
  symptomCounts: Array<{ symptom: string; count: number }>;
}

export interface ColumnProfile {
  name: string;
  type: 'numeric' | 'categorical';
  missingCount: number;
  missingPct: number;
  uniqueCount: number;
  mean?: number;
  median?: number;
  min?: number;
  max?: number;
  std?: number;
  topValues?: Array<{ value: string; count: number }>;
}

export interface DatasetAnalysis {
  datasetName: string;
  category: 'clinical' | 'synthetic-demo' | 'genetic-summary' | 'literature';
  sourceNote: string;
  licenseNote: string;
  rowCount: number;
  columnCount: number;
  duplicateRows: number;
  uniquePatients: number | null;
  targetColumn: string | null;
  classDistribution: Array<{ label: string; count: number; pct: number }>;
  columns: ColumnProfile[];
  numericCorrelations: {
    columns: string[];
    matrix: number[][];
  };
  limitations: string[];
  sampleRows: Array<Record<string, string>>;
}

export interface GeneProfile {
  symbol: string;
  fullName: string;
  evidenceTier: 'Established monogenic disorder' | 'GWAS / pathway-supported' | 'Molecular signaling target';
  locus: string;
  pathway: string;
  proteinRole: string;
  migraineRelevance: string;
  ncbiGeneId: string;
  uniprotId: string;
  pdbId?: string;
  pdbTitle?: string;
  citationNote: string;
}

export interface LiteratureItem {
  id: string;
  pmid: string | null;
  title: string;
  authors: string;
  year: number | null;
  journal: string;
  doi: string | null;
  citedByCount: number;
  isOpenAccess: boolean;
  url: string;
  category: string;
  evidenceNote: string;
}

export interface TrialItem {
  nctId: string;
  title: string;
  sponsor: string;
  status: string;
  startDate: string | null;
  completionDate: string | null;
  studyType: string;
  phases: string[];
  enrollment: number | null;
  conditions: string[];
  interventions: string[];
  url: string;
}

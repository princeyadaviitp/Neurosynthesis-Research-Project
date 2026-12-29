export interface RedFlagDefinition {
  id:
    | 'thunderclap'
    | 'weaknessOrNumbness'
    | 'speechDifficulty'
    | 'lossOfConsciousness'
    | 'feverNeckStiffness'
    | 'headInjuryOnset'
    | 'newOnsetOver50'
    | 'progressiveWorsening';
  label: string;
  detail: string;
  clinicalRationale: string;
}

export const RED_FLAG_DEFINITIONS: RedFlagDefinition[] = [
  {
    id: 'thunderclap',
    label: 'Sudden, extremely severe ("thunderclap") headache',
    detail: 'Pain reaching peak intensity within seconds to one minute.',
    clinicalRationale: 'Can indicate acute intracranial vascular events requiring immediate emergency neuroimaging.',
  },
  {
    id: 'weaknessOrNumbness',
    label: 'New neurological weakness, facial droop, or severe numbness',
    detail: 'Sudden difficulty moving a limb, loss of balance, or new unilateral weakness.',
    clinicalRationale: 'Requires urgent evaluation to rule out cerebrovascular or structural neurological causes.',
  },
  {
    id: 'speechDifficulty',
    label: 'Difficulty speaking, slurred speech, or sudden confusion',
    detail: 'New expressive/receptive trouble, disorientation, or abrupt personality change.',
    clinicalRationale: 'Acute focal or global neurological deficits warrant emergency medical assessment.',
  },
  {
    id: 'lossOfConsciousness',
    label: 'Loss of consciousness, seizure, or fainting',
    detail: 'Brief blackout, collapse, or seizure-like activity accompanying head pain.',
    clinicalRationale: 'Signals potential systemic, metabolic, vascular, or epileptogenic emergency conditions.',
  },
  {
    id: 'feverNeckStiffness',
    label: 'Fever accompanied by neck stiffness or rash',
    detail: 'Elevated temperature, pain flexing the chin to the chest, or spreading skin rash.',
    clinicalRationale: 'Classic warning signs for central nervous system infection such as meningitis or encephalitis.',
  },
  {
    id: 'headInjuryOnset',
    label: 'Headache beginning after significant head or neck trauma',
    detail: 'New pain following a fall, collision, sports concussion, or whiplash event.',
    clinicalRationale: 'Secondary injury such as intracranial hemorrhage or vascular dissection must be excluded.',
  },
  {
    id: 'newOnsetOver50',
    label: 'First-ever severe headache at age 50+ or with immunosuppression/pregnancy',
    detail: 'New headache pattern in older adulthood, during pregnancy, or with malignancy/immune compromise.',
    clinicalRationale: 'Higher baseline probability of secondary etiologies under SNNOOP10 clinical screening.',
  },
  {
    id: 'progressiveWorsening',
    label: 'Rapidly worsening pain triggered by coughing, straining, or lying flat',
    detail: 'Persistent escalation over days/weeks or marked postural change.',
    clinicalRationale: 'May reflect elevated or reduced intracranial pressure or space-occupying pathology.',
  },
];

export interface HeadacheTypeCard {
  id: string;
  ichdCode: string;
  name: string;
  classification: 'Primary Headache' | 'Secondary Headache';
  overview: string;
  typicalDuration: string;
  painCharacter: string;
  commonSymptoms: string[];
  potentialCauses: string[];
  whenToSeekCare: string;
  distinctionNote: string;
}

export const HEADACHE_TYPES: HeadacheTypeCard[] = [
  {
    id: 'tension',
    ichdCode: 'ICHD-3 §2',
    name: 'Tension-Type Headache (TTH)',
    classification: 'Primary Headache',
    overview:
      'The most prevalent primary headache globally. It is a distinct disorder—having tension-type headaches does not mean they will progress into migraine.',
    typicalDuration: '30 minutes to 7 days',
    painCharacter: 'Bilateral, pressing or tightening ("band-like"), mild to moderate intensity',
    commonSymptoms: [
      'Steady, non-pulsating ache on both sides of the head',
      'Pericranial muscle tenderness in the neck, temples, or scalp',
      'Not aggravated by routine physical activity (e.g., walking stairs)',
      'Typically absent nausea/vomiting; rarely mild light OR sound sensitivity',
    ],
    potentialCauses: [
      'Peripheral myofascial nociception and altered central pain modulation',
      'Mental stress, prolonged visual or ergonomic strain',
      'Sleep disruption or skipped meals',
    ],
    whenToSeekCare:
      'Consult a clinician if episodes become frequent (>15 days/month), disrupt daily life, or require regular over-the-counter analgesics.',
    distinctionNote:
      'Unlike migraine, TTH rarely features throbbing unilateral pain, nausea, or combined photophobia and phonophobia.',
  },
  {
    id: 'migraine',
    ichdCode: 'ICHD-3 §1',
    name: 'Migraine',
    classification: 'Primary Headache',
    overview:
      'A complex, genetically influenced neurological disorder involving trigeminovascular signaling and heightened sensory processing—not merely a "bad headache".',
    typicalDuration: '4 to 72 hours (untreated)',
    painCharacter: 'Often unilateral, pulsating/throbbing, moderate to severe intensity',
    commonSymptoms: [
      'Moderate-to-severe head pain worsened by routine movement',
      'Sensitivity to light (photophobia) and sound (phonophobia)',
      'Nausea and sometimes vomiting',
      'Reversible aura in roughly one-third of affected individuals',
    ],
    potentialCauses: [
      'Polygenic susceptibility and rare monogenic ion-channel variants',
      'Trigeminovascular activation and CGRP neuropeptide release',
      'Brainstem and hypothalamic modulation of sensory gating',
    ],
    whenToSeekCare:
      'Seek medical evaluation for persistent, disabling, or new neurological symptoms, or if frequency approaches 4+ days per month.',
    distinctionNote:
      'Migraine is a distinct primary neurological condition. Ordinary tension headaches do not necessarily transform into migraine.',
  },
  {
    id: 'cluster',
    ichdCode: 'ICHD-3 §3.1',
    name: 'Cluster Headache',
    classification: 'Primary Headache',
    overview:
      'A trigeminal autonomic cephalalgia characterized by excruciating, strictly unilateral pain occurring in cyclical bouts ("clusters").',
    typicalDuration: '15 to 180 minutes per attack',
    painCharacter: 'Strictly unilateral (orbital, supraorbital, or temporal), severe/boring',
    commonSymptoms: [
      'Intense pain around one eye or temple',
      'Ipsilateral tearing, conjunctival redness, or nasal congestion',
      'Restlessness or agitation during attacks (unlike stillness in migraine)',
      'Circadian periodicity, often waking patients at the same hour',
    ],
    potentialCauses: [
      'Posterior hypothalamic activation linked to circadian timing',
      'Trigeminal-autonomic reflex arc activation',
      'Alcohol or vasodilators can trigger attacks during active cluster bouts',
    ],
    whenToSeekCare:
      'Prompt evaluation by a neurologist is important for accurate diagnosis and targeted clinical management.',
    distinctionNote:
      'Short duration (minutes to 3 hours) with prominent autonomic signs and restlessness distinguishes cluster headache from migraine.',
  },
  {
    id: 'moh',
    ichdCode: 'ICHD-3 §8.2',
    name: 'Medication-Overuse Headache',
    classification: 'Secondary Headache',
    overview:
      'A secondary headache developing in people with a pre-existing primary headache who take acute pain medications too frequently over more than 3 months.',
    typicalDuration: '≥ 15 headache days per month for > 3 months',
    painCharacter: 'Variable; often dull, daily, or resembling worsening baseline headache',
    commonSymptoms: [
      'Gradually increasing headache frequency over months',
      'Diminishing relief from previously effective acute pain relievers',
      'Early-morning headaches as medication wears off',
    ],
    potentialCauses: [
      'Regular use of triptans/opioids/combination analgesics ≥ 10 days/month',
      'Regular use of simple analgesics (acetaminophen/NSAIDs) ≥ 15 days/month',
      'Central sensitization of trigeminal nociceptive pathways',
    ],
    whenToSeekCare:
      'Work closely with a physician before stopping or changing medications—supervised withdrawal and preventive strategies are safer.',
    distinctionNote:
      'Classified as a secondary disorder because frequency is driven by medication exposure rather than solely the underlying headache.',
  },
  {
    id: 'secondary_general',
    ichdCode: 'ICHD-3 §§5–12',
    name: 'Other Secondary Headaches',
    classification: 'Secondary Headache',
    overview:
      'Head pain caused by an identifiable underlying medical condition—such as infection, vascular disorder, trauma, sinus pathology, or intracranial pressure change.',
    typicalDuration: 'Depends on underlying cause',
    painCharacter: 'Variable; new, escalating, or accompanied by systemic/neurological signs',
    commonSymptoms: [
      'Headache linked directly to fever, trauma, neck pain, or vision loss',
      'Abrupt onset differing sharply from any prior headache history',
      'Worsening with postural changes, coughing, or physical exertion',
    ],
    potentialCauses: [
      'Head/neck trauma or cranial vascular disorders',
      'CNS or systemic infections (e.g., meningitis, sinusitis)',
      'Metabolic disturbances, hypertension crises, or structural lesions',
    ],
    whenToSeekCare:
      'Immediate emergency care is required whenever red-flag warning signs accompany head pain.',
    distinctionNote:
      'Clinical safety screening always focuses on identifying secondary headaches first before considering primary disorders.',
  },
];

export interface MigraineSubtype {
  name: string;
  ichdCode: string;
  evidenceStatus: 'Established ICHD-3' | 'Specialized Clinical Entity';
  summary: string;
  keyFeatures: string[];
}

export const MIGRAINE_SUBTYPES: MigraineSubtype[] = [
  {
    name: 'Migraine Without Aura',
    ichdCode: 'ICHD-3 §1.1',
    evidenceStatus: 'Established ICHD-3',
    summary:
      'The most common form of migraine, manifesting as recurrent attacks lasting 4–72 hours without preceding focal aura symptoms.',
    keyFeatures: [
      'At least two: unilateral location, pulsating quality, moderate–severe pain, aggravation by movement',
      'Plus nausea/vomiting OR both photophobia and phonophobia',
    ],
  },
  {
    name: 'Migraine With Aura',
    ichdCode: 'ICHD-3 §1.2',
    evidenceStatus: 'Established ICHD-3',
    summary:
      'Recurrent attacks featuring fully reversible visual, sensory, speech, or brainstem symptoms developing gradually over 5–60 minutes.',
    keyFeatures: [
      'Positive or negative visual phenomena (scintillating scotoma, zig-zag fortification spectra)',
      'Spreading pins-and-needles sensory changes; linked physiologically to cortical spreading depolarization',
    ],
  },
  {
    name: 'Chronic Migraine',
    ichdCode: 'ICHD-3 §1.3',
    evidenceStatus: 'Established ICHD-3',
    summary:
      'Headache occurring on 15 or more days per month for more than 3 months, with migraine features on at least 8 days per month.',
    keyFeatures: [
      'Often involves central pain sensitization and altered trigeminal nociceptive thresholds',
      'Distinguished carefully from medication-overuse headache',
    ],
  },
  {
    name: 'Vestibular Migraine',
    ichdCode: 'ICHD-3 Appendix A1.6.6',
    evidenceStatus: 'Specialized Clinical Entity',
    summary:
      'Recurrent episodes of moderate-to-severe vestibular symptoms (vertigo, motion intolerance, imbalance) associated with migraine features.',
    keyFeatures: [
      'Vestibular episodes lasting 5 minutes to 72 hours',
      'May occur with or without concurrent head pain during every episode',
    ],
  },
  {
    name: 'Hemiplegic Migraine',
    ichdCode: 'ICHD-3 §1.2.3',
    evidenceStatus: 'Specialized Clinical Entity',
    summary:
      'A rare subtype of migraine with aura that includes fully reversible unilateral motor weakness alongside sensory, visual, or speech aura.',
    keyFeatures: [
      'Familial forms (FHM1–3) linked to CACNA1A, ATP1A2, and SCN1A variants',
      'Because weakness mimics stroke, first episodes always require urgent emergency exclusion',
    ],
  },
];

export interface MigrainePhase {
  id: 'prodrome' | 'aura' | 'headache' | 'postdrome';
  order: string;
  name: string;
  timeframe: string;
  prevalence: string;
  mechanism: string;
  symptoms: string[];
  evidenceLabel: string;
}

export const MIGRAINE_PHASES: MigrainePhase[] = [
  {
    id: 'prodrome',
    order: '01',
    name: 'Prodrome (Premonitory)',
    timeframe: 'Hours to 2 days before pain',
    prevalence: 'Reported by ~60–80% in clinic cohorts',
    mechanism:
      'Early hypothalamic activation alters homeostatic rhythms, arousal, appetite, and sensory gating prior to pain onset.',
    symptoms: ['Yawning and fatigue', 'Neck stiffness', 'Food cravings or thirst', 'Mood shifts', 'Mild light or sound sensitivity'],
    evidenceLabel: 'Functional MRI studies (e.g., Schulte & May) implicate hypothalamic-brainstem coupling.',
  },
  {
    id: 'aura',
    order: '02',
    name: 'Aura (Where Applicable)',
    timeframe: '5 to 60 minutes (gradual spread)',
    prevalence: 'Present in ~25–33% of people with migraine',
    mechanism:
      'Widely associated with Cortical Spreading Depolarization (CSD) — a slow wave of neuronal depolarization followed by transient suppression (~2–5 mm/min).',
    symptoms: ['Scintillating zig-zag lines or blind spots', 'Tingling moving along hand/arm/face', 'Transient word-finding difficulty'],
    evidenceLabel: 'Well-supported translational model; direct human electrophysiological capture remains an active research area.',
  },
  {
    id: 'headache',
    order: '03',
    name: 'Headache Phase',
    timeframe: '4 to 72 hours',
    prevalence: 'Core phase (note: rare "silent" aura occurs without pain)',
    mechanism:
      'Activation of trigeminovascular afferents releases vasoactive neuropeptides including CGRP, promoting neurogenic signaling and central sensitization in the trigeminal nucleus caudalis.',
    symptoms: ['Throbbing or pressing pain (often unilateral)', 'Nausea or vomiting', 'Photophobia & phonophobia', 'Worsening with movement'],
    evidenceLabel: 'Established clinical mechanism supported by CGRP-targeted therapeutics.',
  },
  {
    id: 'postdrome',
    order: '04',
    name: 'Postdrome (Resolution)',
    timeframe: 'Hours to 48 hours after pain subsides',
    prevalence: 'Commonly reported in prospective diary studies',
    mechanism:
      'Persistent cortical hypoperfusion and prolonged network recovery as sensory and autonomic processing gradually re-equilibrate.',
    symptoms: ['Cognitive fog or impaired concentration', 'Exhaustion', 'Residual scalp soreness', 'Heightened sensitivity to motion or noise'],
    evidenceLabel: 'Increasingly studied via resting-state fMRI and digital headache diaries.',
  },
];

export const MEDICAL_DISCLAIMER_SHORT =
  'Educational and experimental research platform only — not a clinically validated diagnostic system or medical advice.';

export const MEDICAL_DISCLAIMER_FULL =
  'NeuroSynthesis is designed for education, scientific exploration, and transparent research prototyping. It does not diagnose medical conditions, confirm safety from serious illness, or recommend prescription medications or dosages. Always consult a qualified healthcare professional for diagnosis and treatment, and seek urgent emergency care immediately if red-flag symptoms occur.';

export const RESEARCH_EVIDENCE_FACTORS = [
  {
    category: 'Established Evidence',
    title: 'Trigeminovascular & CGRP Signaling',
    summary:
      'Human provocation studies and randomized clinical trials demonstrate that CGRP plays a key causal role in migraine attack pathophysiology for a large proportion of patients.',
  },
  {
    category: 'Established Evidence',
    title: 'Polygenic & Monogenic Susceptibility',
    summary:
      'Rare mutations in CACNA1A, ATP1A2, and SCN1A cause familial hemiplegic migraine, while GWAS meta-analyses identify over 120 common genomic risk loci with small individual effects.',
  },
  {
    category: 'Individual Variability',
    title: 'Hormonal & Environmental Modulators',
    summary:
      'Estrogen fluctuation, sleep irregularity, stress transitions, dehydration, and barometric shifts show variable associations across individuals. Perceived triggers can also reflect early prodrome symptoms (reverse causality).',
  },
  {
    category: 'Emerging Research',
    title: 'PACAP Signaling & Predictive Biomarkers',
    summary:
      'Pituitary adenylate cyclase-activating polypeptide (PACAP-38), salivary/blood CGRP assays, and machine learning stratification are active areas of investigation not yet validated for routine clinical screening.',
  },
];

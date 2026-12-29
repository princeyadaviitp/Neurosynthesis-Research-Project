export interface BrainRegionInfo {
  id: string;
  name: string;
  colorHex: string;
  position: [number, number, number];
  role: string;
  headacheLink: string;
  evidenceNote: string;
}

export const BRAIN_REGIONS: BrainRegionInfo[] = [
  {
    id: 'frontal',
    name: 'Prefrontal & Frontal Cortex',
    colorHex: '#38bdf8',
    position: [0.0, 0.35, 1.35],
    role: 'Executive control, cognitive evaluation of pain, emotional appraisal, and descending inhibitory modulation.',
    headacheLink: 'Altered fronto-limbic connectivity is often observed in chronic pain and migraine postdrome cognitive fog.',
    evidenceNote: 'Conceptual anatomical region (not a patient-specific scan).',
  },
  {
    id: 'occipital',
    name: 'Occipital Cortex (Visual)',
    colorHex: '#a78bfa',
    position: [0.0, 0.15, -1.42],
    role: 'Primary and secondary processing of visual input and contrast sensitivity.',
    headacheLink: 'Common origin zone for cortical spreading depolarization (CSD), associated with shimmering visual aura.',
    evidenceNote: 'Strongly linked to visual aura phenomena in experimental & fMRI research.',
  },
  {
    id: 'parietal',
    name: 'Somatosensory / Parietal Cortex',
    colorHex: '#2dd4bf',
    position: [0.0, 1.02, -0.15],
    role: 'Maps touch, temperature, pain localization, and sensory integration.',
    headacheLink: 'Contributes to cutaneous allodynia (pain from normally non-painful touch) and spreading paresthesias.',
    evidenceNote: 'Conceptual representation of parietal somatosensory strip.',
  },
  {
    id: 'hypothalamus',
    name: 'Hypothalamus & Limbic Core',
    colorHex: '#f59e0b',
    position: [0.0, -0.12, 0.08],
    role: 'Regulates circadian rhythms, sleep-wake cycles, appetite, stress hormone axes, and homeostasis.',
    headacheLink: 'Activated during migraine prodrome hours before pain and implicated in cyclical cluster headache timing.',
    evidenceNote: 'Deep subcortical region rendered inside translucent cortex.',
  },
  {
    id: 'brainstem',
    name: 'Brainstem & Trigeminal Nucleus',
    colorHex: '#22d3ee',
    position: [0.0, -1.1, -0.45],
    role: 'Houses the trigeminocervical complex (TCC), relays craniofacial nociception, and modulates sensory gating.',
    headacheLink: 'Central hub where dural trigeminal afferents synapse and convey signals upward to thalamus and cortex.',
    evidenceNote: 'Primary relay along the trigeminovascular pain pathway.',
  },
  {
    id: 'trigeminal',
    name: 'Trigeminal Ganglion (CN V)',
    colorHex: '#14b8a6',
    position: [0.85, -0.58, 0.35],
    role: 'Sensory ganglion projecting ophthalmic (V1), maxillary (V2), and mandibular (V3) branches to head and meninges.',
    headacheLink: 'Major source of CGRP release around meningeal vessels during migraine headache phase.',
    evidenceNote: 'Illustrated on the lateral hemisphere for visual clarity.',
  },
];

export const VERIFIED_CITATIONS = [
  {
    title: 'Headache Classification Committee of the International Headache Society (IHS) — ICHD-3',
    authors: 'Olesen J. et al.',
    year: 2018,
    journal: 'Cephalalgia',
    doi: '10.1177/0333102417738202',
    url: 'https://doi.org/10.1177/0333102417738202',
    category: 'Clinical Guidelines',
    evidenceNote: 'Global standard diagnostic criteria for primary and secondary headache disorders.',
  },
  {
    title: 'Cryo-EM structure of the active, Gs-protein complexed, human CGRP receptor',
    authors: 'Liang Y.L. et al.',
    year: 2018,
    journal: 'Nature',
    doi: '10.1038/s41586-018-0535-y',
    url: 'https://doi.org/10.1038/s41586-018-0535-y',
    category: 'Biotechnology / Structural Biology',
    evidenceNote: 'High-resolution molecular blueprint (PDB: 6E3Y) of CLR/RAMP1 bound to CGRP peptide.',
  },
  {
    title: 'The migraine generator revisited: continuous scanning of the migraine cycle over 30 days',
    authors: 'Schulte L.H., May A.',
    year: 2016,
    journal: 'Brain',
    doi: '10.1093/brain/aww097',
    url: 'https://doi.org/10.1093/brain/aww097',
    category: 'Neuroscience',
    evidenceNote: 'Landmark fMRI evidence demonstrating hypothalamic activation prior to migraine pain onset.',
  },
  {
    title: 'Genome-wide analysis of 102,084 migraine cases identifies 123 risk loci and subtype-specific risk alleles',
    authors: 'Hautakangas H. et al.',
    year: 2022,
    journal: 'Nature Genetics',
    doi: '10.1038/s41588-021-00990-0',
    url: 'https://doi.org/10.1038/s41588-021-00990-0',
    category: 'Genetics',
    evidenceNote: 'Large-scale GWAS revealing vascular and neuronal tissue enrichment in polygenic migraine risk.',
  },
  {
    title: 'Red and orange flags for secondary headaches in clinical practice: SNNOOP10 list',
    authors: 'Do T.P. et al.',
    year: 2019,
    journal: 'Neurology',
    doi: '10.1212/WNL.0000000000006697',
    url: 'https://doi.org/10.1212/WNL.0000000000006697',
    category: 'Clinical Guidelines',
    evidenceNote: 'Evidence-based clinical screening framework underlying emergency red-flag warning signs.',
  },
];

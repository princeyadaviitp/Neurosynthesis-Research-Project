import { GeneProfile } from '../types';

export const MIGRAINE_GENES: GeneProfile[] = [
  {
    symbol: 'CACNA1A',
    fullName: 'Calcium Voltage-Gated Channel Subunit Alpha1 A',
    evidenceTier: 'Established monogenic disorder',
    locus: '19p13.13',
    pathway: 'Presynaptic P/Q-type Ca²⁺ channel',
    proteinRole:
      'Forms the pore-forming subunit of neuronal P/Q-type voltage-gated calcium channels regulating neurotransmitter exocytosis at central synapses.',
    migraineRelevance:
      'Gain-of-function mutations cause Familial Hemiplegic Migraine type 1 (FHM1), lowering the threshold for cortical spreading depolarization in experimental models.',
    ncbiGeneId: '773',
    uniprotId: 'O00555',
    citationNote: 'OMIM #141500 · ICHD-3 §1.2.3.1 (FHM1)',
  },
  {
    symbol: 'ATP1A2',
    fullName: 'ATPase Na⁺/K⁺ Transporting Subunit Alpha 2',
    evidenceTier: 'Established monogenic disorder',
    locus: '1q23.2',
    pathway: 'Astrocytic Na⁺/K⁺-ATPase pump',
    proteinRole:
      'Catalytic subunit of the sodium-potassium pump primarily expressed in astrocytes, responsible for maintaining extracellular K⁺ homeostasis and glutamate clearance.',
    migraineRelevance:
      'Loss-of-function mutations cause Familial Hemiplegic Migraine type 2 (FHM2), impairing clearance of synaptic K⁺ and glutamate and increasing cortical excitability.',
    ncbiGeneId: '477',
    uniprotId: 'P50993',
    citationNote: 'OMIM #602481 · ICHD-3 §1.2.3.1 (FHM2)',
  },
  {
    symbol: 'SCN1A',
    fullName: 'Sodium Voltage-Gated Channel Alpha Subunit 1',
    evidenceTier: 'Established monogenic disorder',
    locus: '2q24.3',
    pathway: 'Neuronal Nav1.1 Na⁺ channel',
    proteinRole:
      'Generates and propagates action potentials, particularly within GABAergic inhibitory interneurons controlling cortical network balance.',
    migraineRelevance:
      'Specific mutations are linked to Familial Hemiplegic Migraine type 3 (FHM3) by disturbing sodium channel inactivation and inhibitory tone.',
    ncbiGeneId: '6323',
    uniprotId: 'P35498',
    citationNote: 'OMIM #609634 · ICHD-3 §1.2.3.1 (FHM3)',
  },
  {
    symbol: 'CALCA',
    fullName: 'Calcitonin Related Polypeptide Alpha',
    evidenceTier: 'Molecular signaling target',
    locus: '11p15.2',
    pathway: 'CGRP neuropeptide biosynthesis',
    proteinRole:
      'Encodes alpha-calcitonin gene-related peptide (α-CGRP) via tissue-specific alternative splicing in sensory neurons of the trigeminal ganglion.',
    migraineRelevance:
      'α-CGRP is released during trigeminovascular activation and acts as a potent vasodilator and nociceptive neuromodulator targeted by monoclonal antibodies and gepants.',
    ncbiGeneId: '796',
    uniprotId: 'P06881',
    pdbId: '6E3Y',
    pdbTitle: 'Cryo-EM structure of active human CGRP receptor-Gs complex bound to CGRP',
    citationNote: 'Liang et al., Science 2018 · PDB: 6E3Y',
  },
  {
    symbol: 'CALCB',
    fullName: 'Calcitonin Related Polypeptide Beta',
    evidenceTier: 'Molecular signaling target',
    locus: '11p15.2',
    pathway: 'β-CGRP neuropeptide biosynthesis',
    proteinRole:
      'Encodes β-CGRP, a closely related paralog to α-CGRP expressed prominently in enteric neurons and overlapping sensory ganglia.',
    migraineRelevance:
      'Shares receptor signaling with α-CGRP at CLR/RAMP1 complexes; ongoing research examines isoform-specific gastrointestinal and vascular roles.',
    ncbiGeneId: '797',
    uniprotId: 'P10092',
    citationNote: 'NCBI Gene 797 · CGRP signaling family',
  },
  {
    symbol: 'CALCRL',
    fullName: 'Calcitonin Receptor-Like Receptor (CLR)',
    evidenceTier: 'Molecular signaling target',
    locus: '2q32.1',
    pathway: 'Class B GPCR transmembrane core',
    proteinRole:
      'Seven-transmembrane G-protein-coupled receptor that partners with RAMP1 to form the functional CGRP receptor, or RAMP2/3 to form adrenomedullin receptors.',
    migraineRelevance:
      'Direct pharmacological binding target for CGRP-receptor-blocking therapies that modulate cAMP signaling in meningeal vessels and trigeminal neurons.',
    ncbiGeneId: '10203',
    uniprotId: 'Q16602',
    pdbId: '6E3Y',
    pdbTitle: 'Human CGRP receptor (CLR + RAMP1) complex cryo-EM structure',
    citationNote: 'Liang et al., Science 2018 · PDB: 6E3Y',
  },
  {
    symbol: 'RAMP1',
    fullName: 'Receptor Activity Modifying Protein 1',
    evidenceTier: 'Molecular signaling target',
    locus: '2q37.3',
    pathway: 'CLR accessory subunit & selectivity switch',
    proteinRole:
      'Single-transmembrane accessory protein required to chaperone CLR to the plasma membrane and confer high binding affinity for CGRP over adrenomedullin.',
    migraineRelevance:
      'Together with CLR, defines the ligand-binding pocket exploited by small-molecule gepants and receptor-directed antibodies.',
    ncbiGeneId: '10267',
    uniprotId: 'O60894',
    pdbId: '6E3Y',
    pdbTitle: 'Human CGRP receptor (CLR + RAMP1) complex cryo-EM structure',
    citationNote: 'Liang et al., Science 2018 · PDB: 6E3Y',
  },
  {
    symbol: 'HTR1F',
    fullName: '5-Hydroxytryptamine Receptor 1F',
    evidenceTier: 'GWAS / pathway-supported',
    locus: '3p11.2',
    pathway: 'Gi/o-coupled serotonin receptor',
    proteinRole:
      'Inhibitory serotonin receptor expressed in trigeminal ganglion and brainstem regions; reduces intracellular cAMP without causing prominent arterial vasoconstriction.',
    migraineRelevance:
      'Molecular target of selective 5-HT1F agonists ("ditans"), investigated as non-vasoconstrictive acute migraine therapeutics.',
    ncbiGeneId: '3355',
    uniprotId: 'P30939',
    citationNote: 'NCBI Gene 3355 · Serotonergic pain modulation',
  },
];

export const SAMPLE_SYNTHETIC_CSV = `patient_id,age,duration_hours,frequency_per_month,pain_intensity,nausea,vomiting,photophobia,phonophobia,visual_aura,label_demo
SYN-001,28,12,4,8,1,0,1,1,1,Migraine_with_Aura_Demo
SYN-002,34,6,3,7,1,0,1,1,0,Migraine_without_Aura_Demo
SYN-003,41,4,2,4,0,0,0,0,0,Tension_Pattern_Demo
SYN-004,25,24,6,9,1,1,1,1,1,Migraine_with_Aura_Demo
SYN-005,47,3,5,5,0,0,0,0,0,Tension_Pattern_Demo
SYN-006,31,18,5,8,1,0,1,1,0,Migraine_without_Aura_Demo
SYN-007,22,8,2,7,1,0,1,0,1,Migraine_with_Aura_Demo
SYN-008,52,2,1,4,0,0,0,0,0,Tension_Pattern_Demo
SYN-009,38,14,7,8,1,1,1,1,0,Migraine_without_Aura_Demo
SYN-010,29,1,18,10,0,0,1,0,0,Cluster_Pattern_Demo
SYN-011,45,10,3,6,0,0,1,1,0,Migraine_without_Aura_Demo
SYN-012,33,,4,7,1,0,1,1,1,Migraine_with_Aura_Demo
SYN-013,27,5,1,5,0,0,0,1,0,Tension_Pattern_Demo
SYN-014,36,2,12,9,0,0,1,0,0,Cluster_Pattern_Demo
SYN-015,40,16,5,8,1,0,1,1,0,Migraine_without_Aura_Demo
SYN-016,24,9,3,7,1,0,1,1,1,Migraine_with_Aura_Demo
SYN-017,50,6,2,4,0,0,0,0,0,Tension_Pattern_Demo
SYN-018,31,18,5,8,1,0,1,1,0,Migraine_without_Aura_Demo
`;

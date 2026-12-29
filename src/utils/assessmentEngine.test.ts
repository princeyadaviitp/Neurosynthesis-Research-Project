import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ASSESSMENT_FORM,
  DEFAULT_RED_FLAGS,
  computeDiaryStats,
  evaluateSafetyScreening,
  exportDiaryToCsv,
  generateDemoSummary,
  validateAssessmentStep,
} from './assessmentEngine';
import { analyzeParsedRows } from './datasetAnalyzer';

test('safety screening halts workflow when any red flag is selected', () => {
  const clean = evaluateSafetyScreening(DEFAULT_RED_FLAGS);
  assert.equal(clean.hasRedFlags, false);
  assert.equal(clean.stopWorkflow, false);

  const flagged = evaluateSafetyScreening({
    ...DEFAULT_RED_FLAGS,
    thunderclap: true,
    feverNeckStiffness: true,
  });
  assert.equal(flagged.hasRedFlags, true);
  assert.equal(flagged.stopWorkflow, true);
  assert.equal(flagged.triggeredIds.length, 2);
  assert.match(flagged.guidanceBody, /emergency/i);
});

test('assessment step validation catches missing required fields', () => {
  assert.ok(validateAssessmentStep(1, DEFAULT_ASSESSMENT_FORM));
  const step1Complete = {
    ...DEFAULT_ASSESSMENT_FORM,
    ageGroup: '26–39',
    durationCategory: '4–72 hours',
    monthlyFrequency: '4–7 days',
  };
  assert.equal(validateAssessmentStep(1, step1Complete), null);
  assert.ok(validateAssessmentStep(2, step1Complete));
});

test('demonstration summary is transparently labeled non-diagnostic and excludes unsupported vars', () => {
  const form = {
    ...DEFAULT_ASSESSMENT_FORM,
    ageGroup: '26–39',
    durationCategory: '4–72 hours',
    monthlyFrequency: '4–7 days',
    painIntensity: 8,
    painLocation: 'One side of the head (unilateral)',
    painCharacter: 'Pulsating / throbbing',
    nausea: true,
    photophobia: true,
    phonophobia: true,
    visualAura: true,
  };
  const result = generateDemoSummary(form);
  assert.equal(result.mode, 'demonstration-only');
  assert.match(result.patternLabel, /Migraine With Aura/i);
  assert.ok(result.contributions.length >= 5);
  assert.ok(result.excludedFromMl.length >= 2);
});

test('diary stats compute frequency, averages, and trigger co-occurrence safely', () => {
  const empty = computeDiaryStats([]);
  assert.equal(empty.totalEntries, 0);

  const stats = computeDiaryStats([
    {
      id: '1',
      date: '2026-11-05',
      time: '08:00',
      durationHours: 6,
      painIntensity: 8,
      symptoms: ['Nausea', 'Light sensitivity'],
      sleepHours: 5,
      stressLevel: 4,
      potentialTriggers: ['Poor sleep', 'Skipped meal'],
      notes: 'Note A',
    },
    {
      id: '2',
      date: '2026-11-18',
      time: '14:00',
      durationHours: 4,
      painIntensity: 6,
      symptoms: ['Nausea'],
      sleepHours: 7,
      stressLevel: 2,
      potentialTriggers: ['Poor sleep'],
      notes: 'Note B',
    },
  ]);

  assert.equal(stats.totalEntries, 2);
  assert.equal(stats.averageIntensity, 7);
  assert.equal(stats.averageDurationHours, 5);
  assert.equal(stats.monthlyCounts[0].month, '2026-11');
  assert.equal(stats.triggerCoOccurrences[0].trigger, 'Poor sleep');
  assert.equal(stats.triggerCoOccurrences[0].sharePct, 100);
});

test('CSV export neutralizes spreadsheet formula injection', () => {
  const csv = exportDiaryToCsv([
    {
      id: '1',
      date: '2026-11-05',
      time: '09:00',
      durationHours: 3,
      painIntensity: 5,
      symptoms: ['=cmd|calc'],
      sleepHours: 7,
      stressLevel: 2,
      potentialTriggers: [],
      notes: '+SUM(A1:A2)',
    },
  ]);
  assert.match(csv, /'=cmd\|calc/);
  assert.match(csv, /'\+SUM\(A1:A2\)/);
});

test('dataset analyzer detects duplicates, missingness, class imbalance, and correlations', () => {
  const rows = [
    { patient_id: 'P1', age: '30', pain: '8', label: 'A' },
    { patient_id: 'P2', age: '40', pain: '6', label: 'A' },
    { patient_id: 'P3', age: '', pain: '4', label: 'B' },
    { patient_id: 'P1', age: '30', pain: '8', label: 'A' }, // exact duplicate
  ];
  const analysis = analyzeParsedRows(rows, {
    datasetName: 'Test CSV',
    category: 'synthetic-demo',
    sourceNote: 'Unit test',
    licenseNote: 'Synthetic',
  });

  assert.equal(analysis.rowCount, 4);
  assert.equal(analysis.duplicateRows, 1);
  assert.equal(analysis.uniquePatients, 3);
  const ageCol = analysis.columns.find((c) => c.name === 'age');
  assert.equal(ageCol?.missingCount, 1);
  assert.ok(analysis.limitations.some((l) => /duplicate/i.test(l)));
  assert.ok(analysis.limitations.some((l) => /Missing values/i.test(l)));
  assert.equal(analysis.numericCorrelations.columns.length, 2);
});

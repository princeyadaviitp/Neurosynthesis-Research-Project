import { ColumnProfile, DatasetAnalysis } from '../types';

function isMissing(val: unknown): boolean {
  if (val === null || val === undefined) return true;
  const s = String(val).trim();
  return s === '' || s.toLowerCase() === 'na' || s.toLowerCase() === 'nan' || s.toLowerCase() === 'null';
}

function computeMedian(sorted: number[]): number {
  if (sorted.length === 0) return 0;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function pearson(xs: number[], ys: number[]): number {
  const pairs: Array<[number, number]> = [];
  for (let i = 0; i < xs.length; i++) {
    if (Number.isFinite(xs[i]) && Number.isFinite(ys[i])) {
      pairs.push([xs[i], ys[i]]);
    }
  }
  if (pairs.length < 3) return 0;
  const n = pairs.length;
  const meanX = pairs.reduce((s, [x]) => s + x, 0) / n;
  const meanY = pairs.reduce((s, [, y]) => s + y, 0) / n;
  let num = 0;
  let denX = 0;
  let denY = 0;
  for (const [x, y] of pairs) {
    const dx = x - meanX;
    const dy = y - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  const denom = Math.sqrt(denX * denY);
  if (denom === 0) return 0;
  return Number((num / denom).toFixed(2));
}

export function analyzeParsedRows(
  rows: Array<Record<string, unknown>>,
  meta: {
    datasetName: string;
    category: DatasetAnalysis['category'];
    sourceNote: string;
    licenseNote: string;
    targetColumn?: string | null;
    patientIdColumn?: string | null;
  }
): DatasetAnalysis {
  if (rows.length === 0) {
    return {
      datasetName: meta.datasetName,
      category: meta.category,
      sourceNote: meta.sourceNote,
      licenseNote: meta.licenseNote,
      rowCount: 0,
      columnCount: 0,
      duplicateRows: 0,
      uniquePatients: null,
      targetColumn: meta.targetColumn ?? null,
      classDistribution: [],
      columns: [],
      numericCorrelations: { columns: [], matrix: [] },
      limitations: ['No data rows found in the imported CSV file.'],
      sampleRows: [],
    };
  }

  const columnNames = Object.keys(rows[0]);
  const seenSignatures = new Set<string>();
  let duplicateRows = 0;

  for (const row of rows) {
    const sig = columnNames.map((c) => String(row[c] ?? '').trim()).join('\x1f');
    if (seenSignatures.has(sig)) {
      duplicateRows++;
    } else {
      seenSignatures.add(sig);
    }
  }

  // Detect patient ID column heuristically if not supplied
  const detectedPatientCol =
    meta.patientIdColumn ??
    columnNames.find((c) => /patient_?id|subject_?id|participant_?id/i.test(c)) ??
    null;

  let uniquePatients: number | null = null;
  if (detectedPatientCol && columnNames.includes(detectedPatientCol)) {
    const idSet = new Set<string>();
    for (const row of rows) {
      if (!isMissing(row[detectedPatientCol])) {
        idSet.add(String(row[detectedPatientCol]).trim());
      }
    }
    uniquePatients = idSet.size;
  }

  // Detect likely target column
  const detectedTargetCol =
    meta.targetColumn ??
    columnNames.find((c) => /^(type|label|label_demo|diagnosis|target|class|migraine_type)$/i.test(c)) ??
    columnNames[columnNames.length - 1];

  const classMap = new Map<string, number>();
  for (const row of rows) {
    const val = isMissing(row[detectedTargetCol]) ? '(missing)' : String(row[detectedTargetCol]).trim();
    classMap.set(val, (classMap.get(val) ?? 0) + 1);
  }
  const classDistribution = Array.from(classMap.entries())
    .sort(([, a], [, b]) => b - a)
    .map(([label, count]) => ({
      label,
      count,
      pct: Number(((count / rows.length) * 100).toFixed(1)),
    }));

  const columns: ColumnProfile[] = [];
  const numericVectors: Record<string, number[]> = {};

  for (const colName of columnNames) {
    let missingCount = 0;
    const rawValues: string[] = [];
    const numericValues: number[] = [];
    const valueCounts = new Map<string, number>();

    for (const row of rows) {
      if (isMissing(row[colName])) {
        missingCount++;
      } else {
        const str = String(row[colName]).trim();
        rawValues.push(str);
        valueCounts.set(str, (valueCounts.get(str) ?? 0) + 1);
        const num = Number(str);
        if (Number.isFinite(num) && str !== '') {
          numericValues.push(num);
        }
      }
    }

    const isNumeric = rawValues.length > 0 && numericValues.length / rawValues.length >= 0.85 && colName !== detectedPatientCol;

    if (isNumeric) {
      const sorted = [...numericValues].sort((a, b) => a - b);
      const mean = numericValues.reduce((s, v) => s + v, 0) / numericValues.length;
      const variance = numericValues.reduce((s, v) => s + (v - mean) ** 2, 0) / numericValues.length;
      columns.push({
        name: colName,
        type: 'numeric',
        missingCount,
        missingPct: Number(((missingCount / rows.length) * 100).toFixed(1)),
        uniqueCount: valueCounts.size,
        mean: Number(mean.toFixed(2)),
        median: Number(computeMedian(sorted).toFixed(2)),
        min: sorted[0],
        max: sorted[sorted.length - 1],
        std: Number(Math.sqrt(variance).toFixed(2)),
      });
      numericVectors[colName] = rows.map((row) => (isMissing(row[colName]) ? Number.NaN : Number(row[colName])));
    } else {
      const topValues = Array.from(valueCounts.entries())
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([value, count]) => ({ value, count }));
      columns.push({
        name: colName,
        type: 'categorical',
        missingCount,
        missingPct: Number(((missingCount / rows.length) * 100).toFixed(1)),
        uniqueCount: valueCounts.size,
        topValues,
      });
    }
  }

  const corrCols = Object.keys(numericVectors).slice(0, 8);
  const matrix = corrCols.map((rowCol) =>
    corrCols.map((colCol) => pearson(numericVectors[rowCol], numericVectors[colCol]))
  );

  const limitations: string[] = [];
  if (meta.category === 'synthetic-demo') {
    limitations.push('Synthetic demonstration records — created solely to verify CSV schema validation and EDA charts. Do NOT cite or train clinical models on this file.');
  }
  if (duplicateRows > 0) {
    limitations.push(`${duplicateRows} exact duplicate row(s) detected — remove duplicates before train/test splitting to prevent data leakage.`);
  }
  if (uniquePatients !== null && uniquePatients < rows.length) {
    limitations.push('Repeated measurements per patient detected — use patient-level StratifiedGroupKFold splitting.');
  }
  if (rows.length < 100) {
    limitations.push(`Small sample size (n=${rows.length}) — insufficient for statistically reliable generalization or ML model evaluation.`);
  }
  const missingCols = columns.filter((c) => c.missingCount > 0);
  if (missingCols.length > 0) {
    limitations.push(`Missing values detected in ${missingCols.length} column(s): ${missingCols.map((c) => c.name).join(', ')}.`);
  }
  if (classDistribution.length > 1) {
    const minPct = classDistribution[classDistribution.length - 1].pct;
    if (minPct < 15) {
      limitations.push(`Class imbalance present (minority class represents ${minPct}% of rows) — report balanced accuracy and per-class recall.`);
    }
  }

  const sampleRows = rows.slice(0, 6).map((row) => {
    const out: Record<string, string> = {};
    for (const c of columnNames) {
      out[c] = isMissing(row[c]) ? '—' : String(row[c]).trim();
    }
    return out;
  });

  return {
    datasetName: meta.datasetName,
    category: meta.category,
    sourceNote: meta.sourceNote,
    licenseNote: meta.licenseNote,
    rowCount: rows.length,
    columnCount: columnNames.length,
    duplicateRows,
    uniquePatients,
    targetColumn: detectedTargetCol,
    classDistribution,
    columns,
    numericCorrelations: { columns: corrCols, matrix },
    limitations,
    sampleRows,
  };
}

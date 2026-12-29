import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '5mb' }));

// Basic in-memory cache with TTL to respect public scientific API rate limits
const apiCache = new Map<string, { expires: number; data: unknown }>();
function getCached<T>(key: string): T | null {
  const entry = apiCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expires) {
    apiCache.delete(key);
    return null;
  }
  return entry.data as T;
}
function setCached(key: string, data: unknown, ttlMs = 10 * 60 * 1000) {
  if (apiCache.size > 200) {
    const oldestKey = apiCache.keys().next().value;
    if (oldestKey) apiCache.delete(oldestKey);
  }
  apiCache.set(key, { expires: Date.now() + ttlMs, data });
}

async function fetchWithTimeout(url: string, timeoutMs = 6500): Promise<globalThis.Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'NeuroSynthesis-Research-Prototype/1.0 (educational-project)',
      },
    });
    return res;
  } finally {
    clearTimeout(id);
  }
}

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'NeuroSynthesis API Proxy',
    runtime: 'Node.js / Express',
    mode: 'educational-and-experimental-research',
    modelTrainedArtifactLoaded: false,
    note: 'Live external proxies connect to Europe PMC, ClinicalTrials.gov v2, RCSB PDB, and Ensembl/NCBI public APIs. Python FastAPI + ML pipeline source code is included under /backend and /ml.',
  });
});

// Live Europe PMC scientific literature search proxy
app.get('/api/literature', async (req: Request, res: Response) => {
  const rawQuery = typeof req.query.query === 'string' ? req.query.query.trim() : 'migraine CGRP trigeminovascular';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : 'all';
  const safeQuery = rawQuery.slice(0, 120).replace(/[^\w\s\-()+"]/g, ' ').trim() || 'migraine';

  const categoryTermMap: Record<string, string> = {
    all: '',
    neuroscience: ' AND (trigeminovascular OR "cortical spreading" OR brainstem)',
    biotechnology: ' AND (CGRP OR receptor OR monoclonal OR biomarker)',
    genetics: ' AND (GWAS OR CACNA1A OR ATP1A2 OR SCN1A OR genetics)',
    cgrp: ' AND (CGRP OR CALCA OR RAMP1 OR CALCRL)',
    clinical: ' AND (randomized OR "clinical trial" OR prophylaxis)',
    ml: ' AND ("machine learning" OR explainable OR SHAP OR classification)',
  };

  const fullQuery = `${safeQuery}${categoryTermMap[category] ?? ''}`;
  const cacheKey = `lit:${fullQuery}`;
  const cached = getCached<unknown>(cacheKey);
  if (cached) {
    return res.json(cached);
  }

  try {
    const url = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(fullQuery)}&format=json&pageSize=12&sort=CITED+desc`;
    const upstream = await fetchWithTimeout(url, 7000);
    if (!upstream.ok) {
      throw new Error(`Europe PMC responded ${upstream.status}`);
    }
    const json = (await upstream.json()) as {
      hitCount?: number;
      resultList?: {
        result?: Array<{
          id?: string;
          pmid?: string;
          title?: string;
          authorString?: string;
          pubYear?: string;
          journalTitle?: string;
          doi?: string;
          citedByCount?: number;
          abstractText?: string;
          isOpenAccess?: string;
        }>;
      };
    };

    const items = (json.resultList?.result ?? []).map((item) => ({
      id: item.pmid || item.id || item.doi || String(Math.random()),
      pmid: item.pmid || null,
      title: (item.title || 'Untitled publication').replace(/<\/?[^>]+(>|$)/g, ''),
      authors: item.authorString || 'Authors not listed',
      year: item.pubYear ? Number(item.pubYear) : null,
      journal: item.journalTitle || 'Journal metadata unavailable',
      doi: item.doi || null,
      citedByCount: item.citedByCount ?? 0,
      isOpenAccess: item.isOpenAccess === 'Y',
      url: item.doi
        ? `https://doi.org/${encodeURIComponent(item.doi)}`
        : item.pmid
          ? `https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(item.pmid)}/`
          : `https://europepmc.org/search?query=${encodeURIComponent(safeQuery)}`,
      category: category === 'all' ? 'Neuroscience & Migraine' : category,
      evidenceNote: item.abstractText
        ? item.abstractText.replace(/<\/?[^>]+(>|$)/g, '').slice(0, 260) + (item.abstractText.length > 260 ? '…' : '')
        : 'Abstract not provided by Europe PMC search index; follow DOI/PubMed link for full study details and limitations.',
    }));

    const payload = {
      source: 'europe-pmc-live',
      query: fullQuery,
      totalHits: json.hitCount ?? items.length,
      fetchedAt: new Date().toISOString(),
      items,
    };
    setCached(cacheKey, payload);
    return res.json(payload);
  } catch (err) {
    return res.json({
      source: 'offline-fallback',
      query: fullQuery,
      error: err instanceof Error ? err.message : 'Unable to reach Europe PMC API',
      fetchedAt: new Date().toISOString(),
      items: [],
    });
  }
});

// Live ClinicalTrials.gov v2 API proxy
app.get('/api/trials', async (req: Request, res: Response) => {
  const rawQuery = typeof req.query.query === 'string' ? req.query.query.trim() : 'migraine';
  const status = typeof req.query.status === 'string' ? req.query.status.trim().toUpperCase() : '';
  const safeQuery = rawQuery.slice(0, 100).replace(/[^\w\s\-]/g, ' ').trim() || 'migraine';
  const allowedStatuses = new Set(['RECRUITING', 'COMPLETED', 'ACTIVE_NOT_RECRUITING', 'NOT_YET_RECRUITING']);

  const params = new URLSearchParams({
    'query.cond': safeQuery,
    pageSize: '12',
    countTotal: 'true',
  });
  if (allowedStatuses.has(status)) {
    params.set('filter.overallStatus', status);
  }

  const cacheKey = `trials:${params.toString()}`;
  const cached = getCached<unknown>(cacheKey);
  if (cached) {
    return res.json(cached);
  }

  try {
    const url = `https://clinicaltrials.gov/api/v2/studies?${params.toString()}`;
    const upstream = await fetchWithTimeout(url, 7000);
    if (!upstream.ok) {
      throw new Error(`ClinicalTrials.gov responded ${upstream.status}`);
    }
    const json = (await upstream.json()) as {
      totalCount?: number;
      studies?: Array<{
        protocolSection?: {
          identificationModule?: {
            nctId?: string;
            briefTitle?: string;
            organization?: { fullName?: string };
          };
          statusModule?: {
            overallStatus?: string;
            startDateStruct?: { date?: string };
            primaryCompletionDateStruct?: { date?: string };
          };
          designModule?: {
            studyType?: string;
            phases?: string[];
            enrollmentInfo?: { count?: number };
          };
          conditionsModule?: { conditions?: string[] };
          armsInterventionsModule?: {
            interventions?: Array<{ name?: string; type?: string }>;
          };
        };
      }>;
    };

    const items = (json.studies ?? []).map((s) => {
      const idMod = s.protocolSection?.identificationModule;
      const stMod = s.protocolSection?.statusModule;
      const dsMod = s.protocolSection?.designModule;
      const condMod = s.protocolSection?.conditionsModule;
      const intMod = s.protocolSection?.armsInterventionsModule;
      const nctId = idMod?.nctId || '';
      return {
        nctId,
        title: idMod?.briefTitle || 'Untitled clinical study',
        sponsor: idMod?.organization?.fullName || 'Not reported',
        status: stMod?.overallStatus || 'UNKNOWN',
        startDate: stMod?.startDateStruct?.date || null,
        completionDate: stMod?.primaryCompletionDateStruct?.date || null,
        studyType: dsMod?.studyType || 'Not specified',
        phases: dsMod?.phases ?? [],
        enrollment: dsMod?.enrollmentInfo?.count ?? null,
        conditions: condMod?.conditions ?? [],
        interventions: (intMod?.interventions ?? []).slice(0, 3).map((i) => i.name || '').filter(Boolean),
        url: nctId ? `https://clinicaltrials.gov/study/${encodeURIComponent(nctId)}` : 'https://clinicaltrials.gov/',
      };
    });

    const payload = {
      source: 'clinicaltrials-gov-v2-live',
      totalCount: json.totalCount ?? items.length,
      fetchedAt: new Date().toISOString(),
      items,
    };
    setCached(cacheKey, payload);
    return res.json(payload);
  } catch (err) {
    return res.json({
      source: 'offline-fallback',
      error: err instanceof Error ? err.message : 'Unable to reach ClinicalTrials.gov API v2',
      fetchedAt: new Date().toISOString(),
      items: [],
    });
  }
});

// Live RCSB PDB entry metadata proxy
app.get('/api/pdb/:pdbId', async (req: Request, res: Response) => {
  const pdbId = String(req.params.pdbId || '').trim().toUpperCase();
  if (!/^[A-Z0-9]{4}$/.test(pdbId)) {
    return res.status(400).json({ error: 'Invalid PDB identifier. Expected 4 alphanumeric characters.' });
  }

  const cacheKey = `pdb:${pdbId}`;
  const cached = getCached<unknown>(cacheKey);
  if (cached) {
    return res.json(cached);
  }

  try {
    const upstream = await fetchWithTimeout(`https://data.rcsb.org/rest/v1/core/entry/${pdbId}`, 6500);
    if (!upstream.ok) {
      throw new Error(`RCSB PDB responded ${upstream.status}`);
    }
    const json = (await upstream.json()) as {
      rcsb_id?: string;
      struct?: { title?: string };
      exptl?: Array<{ method?: string }>;
      rcsb_entry_info?: {
        resolution_combined?: number[];
        deposited_atom_count?: number;
        polymer_entity_count?: number;
      };
      rcsb_accession_info?: { deposit_date?: string };
    };
    const payload = {
      source: 'rcsb-pdb-live',
      pdbId: json.rcsb_id || pdbId,
      title: json.struct?.title || 'Title unavailable',
      method: json.exptl?.[0]?.method || 'Unknown method',
      resolutionAngstrom: json.rcsb_entry_info?.resolution_combined?.[0] ?? null,
      atomCount: json.rcsb_entry_info?.deposited_atom_count ?? null,
      polymerEntityCount: json.rcsb_entry_info?.polymer_entity_count ?? null,
      depositDate: json.rcsb_accession_info?.deposit_date?.slice(0, 10) || null,
      url: `https://www.rcsb.org/structure/${pdbId}`,
    };
    setCached(cacheKey, payload, 60 * 60 * 1000);
    return res.json(payload);
  } catch (err) {
    return res.json({
      source: 'offline-fallback',
      pdbId,
      error: err instanceof Error ? err.message : 'Unable to reach RCSB PDB API',
      url: `https://www.rcsb.org/structure/${pdbId}`,
    });
  }
});

// Live Ensembl GRCh38 gene lookup proxy (allowlisted migraine-relevant symbols)
const ALLOWED_GENES = new Set(['CACNA1A', 'ATP1A2', 'SCN1A', 'CALCA', 'CALCB', 'CALCRL', 'RAMP1', 'HTR1F', 'TRPM8', 'LRP1']);

app.get('/api/genetics/:symbol', async (req: Request, res: Response) => {
  const symbol = String(req.params.symbol || '').trim().toUpperCase();
  if (!ALLOWED_GENES.has(symbol)) {
    return res.status(400).json({ error: 'Gene symbol not in curated migraine research list.' });
  }

  const cacheKey = `gene:${symbol}`;
  const cached = getCached<unknown>(cacheKey);
  if (cached) {
    return res.json(cached);
  }

  try {
    const upstream = await fetchWithTimeout(
      `https://rest.ensembl.org/lookup/symbol/homo_sapiens/${encodeURIComponent(symbol)}?content-type=application/json`,
      6500
    );
    if (!upstream.ok) {
      throw new Error(`Ensembl responded ${upstream.status}`);
    }
    const json = (await upstream.json()) as {
      id?: string;
      display_name?: string;
      description?: string;
      seq_region_name?: string;
      start?: number;
      end?: number;
      strand?: number;
      biotype?: string;
      assembly_name?: string;
    };
    const payload = {
      source: 'ensembl-grch38-live',
      ensemblId: json.id || null,
      symbol: json.display_name || symbol,
      description: json.description || null,
      chromosome: json.seq_region_name || null,
      start: json.start ?? null,
      end: json.end ?? null,
      strand: json.strand ?? null,
      biotype: json.biotype || null,
      assembly: json.assembly_name || 'GRCh38',
    };
    setCached(cacheKey, payload, 60 * 60 * 1000);
    return res.json(payload);
  } catch (err) {
    return res.json({
      source: 'offline-fallback',
      symbol,
      error: err instanceof Error ? err.message : 'Unable to reach Ensembl REST API',
    });
  }
});

// Mount Vite in dev, static dist/ in production
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(__dirname, isProd ? '.' : 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const staticDir = fs.existsSync(path.join(__dirname, 'index.html'))
      ? __dirname
      : distPath;
    app.use(express.static(staticDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(staticDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NeuroSynthesis server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start NeuroSynthesis server:', err);
  process.exit(1);
});

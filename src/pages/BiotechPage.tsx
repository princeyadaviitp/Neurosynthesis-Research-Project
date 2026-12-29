import { useEffect, useState } from 'react';
import { ExternalLink, Dna } from 'lucide-react';
import { useApp } from '../context/AppContext';
import MolecularViewport, { MolecularModelMode } from '../components/three/MolecularViewport';
import { MIGRAINE_GENES } from '../data/geneticsData';
import { GeneProfile } from '../types';

interface EnsemblLookup {
  source: string;
  ensemblId?: string | null;
  chromosome?: string | null;
  start?: number | null;
  end?: number | null;
  biotype?: string | null;
  assembly?: string;
  error?: string;
}

interface PdbMeta {
  source: string;
  pdbId: string;
  title?: string;
  method?: string;
  resolutionAngstrom?: number | null;
  atomCount?: number | null;
  depositDate?: string | null;
  url: string;
  error?: string;
}

export default function BiotechPage() {
  const { themeMode } = useApp();
  const [molMode, setMolMode] = useState<MolecularModelMode>('cgrp');
  const [selectedGene, setSelectedGene] = useState<GeneProfile>(MIGRAINE_GENES[3]); // CALCA
  const [liveGene, setLiveGene] = useState<EnsemblLookup | null>(null);
  const [loadingGene, setLoadingGene] = useState(false);
  const [pdbMeta, setPdbMeta] = useState<PdbMeta | null>(null);

  useEffect(() => {
    let active = true;
    setLoadingGene(true);
    setLiveGene(null);
    fetch(`/api/genetics/${encodeURIComponent(selectedGene.symbol)}`)
      .then((r) => r.json())
      .then((data: EnsemblLookup) => {
        if (active) setLiveGene(data);
      })
      .catch(() => {
        if (active) setLiveGene({ source: 'offline-fallback', error: 'Live Ensembl query unavailable' });
      })
      .finally(() => {
        if (active) setLoadingGene(false);
      });
    return () => {
      active = false;
    };
  }, [selectedGene.symbol]);

  useEffect(() => {
    let active = true;
    fetch('/api/pdb/6E3Y')
      .then((r) => r.json())
      .then((data: PdbMeta) => {
        if (active) setPdbMeta(data);
      })
      .catch(() => {
        if (active) setPdbMeta({ source: 'offline-fallback', pdbId: '6E3Y', url: 'https://www.rcsb.org/structure/6E3Y' });
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <div className="border-b border-ns-border pb-5">
        <p className="text-xs font-mono text-ns-violet">Biotechnology, Genomics &amp; Molecular Lab</p>
        <h1 className="mt-1.5 font-display text-3xl font-bold text-ns-ink">
          Genetic Susceptibility &amp; CGRP Molecular Signaling
        </h1>
        <p className="mt-1.5 text-sm text-ns-muted max-w-3xl">
          Educational reference distinguishing rare monogenic disorders, polygenic GWAS/pathway loci, and
          molecular therapeutic targets. Genetic associations are <strong className="text-ns-ink font-medium">not</strong>{' '}
          individual genetic diagnoses.
        </p>
      </div>

      {/* Interactive 3D Molecular Stage + Structural Biology Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-ns-border bg-ns-surface p-1 self-start">
            {(
              [
                ['cgrp', 'CGRP Receptor Complex'],
                ['dna', 'DNA Double Helix'],
                ['synapse', 'Trigeminal Synapse'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setMolMode(mode)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  molMode === mode ? 'bg-ns-accent-soft text-ns-accent' : 'text-ns-muted hover:text-ns-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="h-[380px] lg:h-[420px]">
            <MolecularViewport mode={molMode} themeMode={themeMode} />
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-ns-border bg-ns-surface p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <img
              src="/src/assets/images/cgrp_receptor_art_1798185463547.jpg"
              alt="Molecular illustration of CLR and RAMP1 subunits embedded in a lipid bilayer binding CGRP"
              referrerPolicy="no-referrer"
              className="w-full h-44 object-cover rounded-lg border border-ns-border"
            />
            <div className="text-xs font-mono text-ns-teal">
              Verified Structural Record · RCSB PDB 6E3Y
            </div>
            <h2 className="font-display text-lg font-semibold text-ns-ink">
              Human CGRP Receptor (CALCRL + RAMP1)
            </h2>
            <p className="text-xs leading-relaxed text-ns-muted">
              The 3D viewport on the left renders a simplified conceptual model. For atomic coordinates
              determined experimentally via cryo-electron microscopy, inspect PDB entry <strong>6E3Y</strong>{' '}
              directly on RCSB Protein Data Bank.
            </p>
            {pdbMeta && pdbMeta.source === 'rcsb-pdb-live' && (
              <dl className="grid grid-cols-2 gap-2 text-xs border-t border-ns-border pt-3">
                <dt className="text-ns-subtle">Method</dt>
                <dd className="text-ns-ink font-mono">{pdbMeta.method}</dd>
                <dt className="text-ns-subtle">Resolution</dt>
                <dd className="text-ns-ink font-mono tabular-nums">
                  {pdbMeta.resolutionAngstrom ? `${pdbMeta.resolutionAngstrom} Å` : '—'}
                </dd>
                <dt className="text-ns-subtle">Deposited atoms</dt>
                <dd className="text-ns-ink font-mono tabular-nums">
                  {pdbMeta.atomCount?.toLocaleString() ?? '—'}
                </dd>
                <dt className="text-ns-subtle">Source</dt>
                <dd className="text-ns-teal">Live RCSB PDB API</dd>
              </dl>
            )}
          </div>

          <a
            href="https://www.rcsb.org/structure/6E3Y"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-ns-border bg-ns-canvas px-4 py-2 text-xs font-semibold text-ns-ink hover:border-ns-accent"
          >
            Inspect 6E3Y on RCSB PDB
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Curated Migraine Gene Profiles */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-2">
          <h2 className="font-display text-lg font-semibold text-ns-ink">
            Curated Gene Explorer ({MIGRAINE_GENES.length})
          </h2>
          <div className="divide-y divide-ns-border rounded-xl border border-ns-border bg-ns-surface overflow-hidden">
            {MIGRAINE_GENES.map((g) => {
              const active = g.symbol === selectedGene.symbol;
              return (
                <button
                  key={g.symbol}
                  type="button"
                  onClick={() => setSelectedGene(g)}
                  className={`w-full px-4 py-3 text-left transition-colors flex items-center justify-between gap-3 ${
                    active ? 'bg-ns-accent-soft' : 'hover:bg-ns-surface-elevated/60'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-mono text-sm font-semibold text-ns-ink">{g.symbol}</div>
                    <div className="text-[11px] text-ns-muted truncate">{g.pathway}</div>
                  </div>
                  <div className="text-[11px] font-mono text-ns-subtle shrink-0">{g.locus}</div>
                </button>
              );
            })}
          </div>
        </div>

        <article className="lg:col-span-7 rounded-xl border border-ns-border bg-ns-surface p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ns-border pb-4">
            <div>
              <div className="text-xs font-mono text-ns-accent">{selectedGene.evidenceTier}</div>
              <h3 className="mt-1 font-display text-2xl font-bold text-ns-ink inline-flex items-center gap-2">
                <Dna className="h-5 w-5 text-ns-teal" />
                {selectedGene.symbol}
              </h3>
              <p className="mt-0.5 text-sm text-ns-muted">{selectedGene.fullName}</p>
            </div>
            <span className="font-mono text-xs text-ns-subtle">Locus {selectedGene.locus}</span>
          </div>

          <div className="space-y-3 text-sm leading-relaxed text-ns-muted">
            <p>
              <strong className="text-ns-ink">Protein function:</strong> {selectedGene.proteinRole}
            </p>
            <p>
              <strong className="text-ns-ink">Relevance to migraine research:</strong>{' '}
              {selectedGene.migraineRelevance}
            </p>
          </div>

          {/* Live Ensembl Metadata Box */}
          <div className="rounded-lg border border-ns-border bg-ns-canvas/50 p-4 text-xs space-y-1.5">
            <div className="font-semibold text-ns-ink">Live Ensembl GRCh38 Lookup</div>
            {loadingGene ? (
              <p className="text-ns-subtle">Querying Ensembl REST API…</p>
            ) : liveGene?.source === 'ensembl-grch38-live' ? (
              <p className="text-ns-muted font-mono tabular-nums">
                {liveGene.ensemblId} · Chr {liveGene.chromosome}:{liveGene.start?.toLocaleString()}–
                {liveGene.end?.toLocaleString()} · {liveGene.biotype}
              </p>
            ) : (
              <p className="text-ns-subtle">
                Live Ensembl API unavailable in this environment — curated reference metadata displayed above.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-ns-border text-xs">
            <a
              href={`https://www.ncbi.nlm.nih.gov/gene/${selectedGene.ncbiGeneId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-ns-accent hover:underline"
            >
              NCBI Gene {selectedGene.ncbiGeneId} <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href={`https://www.uniprot.org/uniprotkb/${selectedGene.uniprotId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-ns-accent hover:underline"
            >
              UniProt {selectedGene.uniprotId} <ExternalLink className="h-3 w-3" />
            </a>
            {selectedGene.pdbId && (
              <a
                href={`https://www.rcsb.org/structure/${selectedGene.pdbId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-ns-accent hover:underline"
              >
                RCSB PDB {selectedGene.pdbId} <ExternalLink className="h-3 w-3" />
              </a>
            )}
            <span className="text-ns-subtle ml-auto">{selectedGene.citationNote}</span>
          </div>
        </article>
      </section>
    </div>
  );
}

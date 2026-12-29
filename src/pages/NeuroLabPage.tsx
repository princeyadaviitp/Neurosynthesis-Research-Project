import { useState } from 'react';
import { useApp } from '../context/AppContext';
import NeuroBrainViewport from '../components/three/NeuroBrainViewport';
import { BRAIN_REGIONS, BrainRegionInfo } from '../data/brainRegions';

export default function NeuroLabPage() {
  const { themeMode } = useApp();
  const [selectedRegion, setSelectedRegion] = useState<BrainRegionInfo>(BRAIN_REGIONS[5]);
  const [pathwayTab, setPathwayTab] = useState<'trigeminal' | 'csd' | 'synapse'>('trigeminal');

  return (
    <div className="space-y-6">
      <div className="border-b border-ns-border pb-5">
        <p className="text-xs font-mono text-ns-accent">Interactive 3D Neuroscience Laboratory</p>
        <h1 className="mt-1.5 font-display text-3xl font-bold text-ns-ink">
          Cranial Pathways &amp; Pain Processing Explorer
        </h1>
        <p className="mt-1.5 text-sm text-ns-muted max-w-3xl">
          Inspect a conceptual multi-part 3D human brain model, explore the trigeminovascular pain relay
          (CN V), and toggle cortical spreading depolarization. All 3D assets are procedural educational
          illustrations rather than patient neuroimaging scans.
        </p>
      </div>

      {/* Main 3D Stage + Region Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 h-[460px] lg:h-[520px]">
          <NeuroBrainViewport
            themeMode={themeMode}
            selectedRegionId={selectedRegion.id}
            onSelectRegion={setSelectedRegion}
            showTrigeminal
            showConnectome
            showDock
          />
        </div>

        <aside className="lg:col-span-4 rounded-xl border border-ns-border bg-ns-surface p-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div>
              <div className="text-xs font-mono text-ns-subtle">Select Brain Region</div>
              <div className="mt-2 grid grid-cols-1 gap-1.5">
                {BRAIN_REGIONS.map((reg) => {
                  const active = reg.id === selectedRegion.id;
                  return (
                    <button
                      key={reg.id}
                      type="button"
                      onClick={() => setSelectedRegion(reg)}
                      className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                        active
                          ? 'border-ns-accent bg-ns-accent-soft text-ns-ink'
                          : 'border-ns-border text-ns-muted hover:text-ns-ink'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: reg.colorHex }}
                      />
                      <span className="truncate">{reg.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-ns-border pt-4 space-y-2.5">
              <h2 className="font-display text-base font-bold text-ns-ink">{selectedRegion.name}</h2>
              <p className="text-xs leading-relaxed text-ns-muted">
                <span className="text-ns-ink font-semibold">Primary role:</span> {selectedRegion.role}
              </p>
              <p className="text-xs leading-relaxed text-ns-muted">
                <span className="text-ns-ink font-semibold">Headache &amp; migraine link:</span>{' '}
                {selectedRegion.headacheLink}
              </p>
            </div>
          </div>

          <p className="text-[11px] text-ns-subtle border-t border-ns-border pt-3">
            {selectedRegion.evidenceNote}
          </p>
        </aside>
      </div>

      {/* Educational Mechanism Tabs */}
      <section className="rounded-xl border border-ns-border bg-ns-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2 border-b border-ns-border pb-4">
          {(
            [
              ['trigeminal', 'Trigeminovascular System'],
              ['csd', 'Cortical Spreading Depolarization'],
              ['synapse', 'Sensitization & Synaptic Signaling'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setPathwayTab(id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                pathwayTab === id
                  ? 'bg-ns-accent-soft text-ns-accent'
                  : 'text-ns-muted hover:text-ns-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {pathwayTab === 'trigeminal' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7 space-y-2 text-sm text-ns-muted leading-relaxed">
              <h3 className="font-display text-lg font-semibold text-ns-ink">
                Meningeal Nociception &amp; Trigeminal Relay (CN V)
              </h3>
              <p>
                Sensory fibers arising from the trigeminal ganglion (predominantly ophthalmic branch V1)
                innervate pain-sensitive dural and pial blood vessels. When activated, they release CGRP,
                PACAP, and other neuropeptides peripherally while projecting nociceptive impulses into the
                trigeminocervical complex (TCC) in the brainstem.
              </p>
              <p>
                Second-order neurons relay signals to the thalamus and upward to somatosensory, insular,
                and visual cortical networks—explaining both head pain and sensory hypersensitivity.
              </p>
            </div>
            <div className="md:col-span-5 overflow-hidden rounded-lg border border-ns-border">
              <img
                src="/src/assets/images/trigeminal_pathway_art_1798185463908.jpg"
                alt="Illustration of trigeminal ganglion and V1, V2, V3 nerve pathways"
                referrerPolicy="no-referrer"
                className="w-full h-48 object-cover"
              />
            </div>
          </div>
        )}

        {pathwayTab === 'csd' && (
          <div className="space-y-2 text-sm text-ns-muted leading-relaxed max-w-4xl">
            <h3 className="font-display text-lg font-semibold text-ns-ink">
              Cortical Spreading Depolarization (Aura Substrate)
            </h3>
            <p>
              CSD is a slow, self-propagating wave (~2–5 mm/min) of intense neuronal and glial depolarization
              followed by transient suppression of spontaneous cortical activity. In migraine with aura, it
              commonly originates in the occipital visual cortex—matching the gradual expansion of scintillating
              visual fortification spectra over 5–60 minutes.
            </p>
            <p className="text-xs text-ns-subtle">
              Toggle "CSD wave" inside the 3D dock above to view a conceptual forward-traveling ring across the
              model hemispheres.
            </p>
          </div>
        )}

        {pathwayTab === 'synapse' && (
          <div className="space-y-2 text-sm text-ns-muted leading-relaxed max-w-4xl">
            <h3 className="font-display text-lg font-semibold text-ns-ink">
              Peripheral &amp; Central Pain Sensitization
            </h3>
            <p>
              Sustained trigeminovascular firing increases responsiveness of both peripheral meningeal nerve
              endings (peripheral sensitization, linked to throbbing pain worsened by movement) and brainstem
              or thalamic neurons (central sensitization, associated with cutaneous allodynia where light touch
              or combing hair feels uncomfortable).
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

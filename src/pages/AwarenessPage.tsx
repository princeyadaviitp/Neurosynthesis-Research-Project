import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ChevronUp, ShieldAlert } from 'lucide-react';
import { HEADACHE_TYPES, RED_FLAG_DEFINITIONS } from '../data/medicalContent';

export default function AwarenessPage() {
  const [filter, setFilter] = useState<'all' | 'Primary Headache' | 'Secondary Headache'>('all');
  const [expandedId, setExpandedId] = useState<string>('tension');

  const visibleTypes = HEADACHE_TYPES.filter((t) => filter === 'all' || t.classification === filter);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-ns-border pb-6 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="max-w-3xl">
          <p className="text-xs font-mono text-ns-accent">ICHD-3 Educational Curriculum</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-ns-ink">
            Understanding Headaches First
          </h1>
          <p className="mt-2 text-sm sm:text-base leading-relaxed text-ns-muted">
            Most headaches are distinct primary or secondary disorders—having ordinary tension-type headaches
            does <strong className="text-ns-ink font-semibold">not</strong> mean they necessarily develop into
            migraine. Always screen for secondary causes and warning signs first.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter headache classification"
          className="inline-flex items-center gap-1 rounded-lg border border-ns-border bg-ns-surface p-1 self-start shrink-0"
        >
          {(['all', 'Primary Headache', 'Secondary Headache'] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setFilter(option)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                filter === option
                  ? 'bg-ns-accent-soft text-ns-accent'
                  : 'text-ns-muted hover:text-ns-ink'
              }`}
            >
              {option === 'all' ? 'All types' : option === 'Primary Headache' ? 'Primary' : 'Secondary'}
            </button>
          ))}
        </div>
      </div>

      {/* What is a headache overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-display text-xl font-semibold text-ns-ink">What Is a Headache?</h2>
          <p className="text-sm leading-relaxed text-ns-muted">
            Brain tissue itself lacks pain receptors. Headache arises when pain-sensitive surrounding
            structures—including the meninges, cranial blood vessels, scalp and neck muscles, sinuses, or
            trigeminal/cervical nerves—are stimulated or sensitized.
          </p>
          <p className="text-sm leading-relaxed text-ns-muted">
            The International Classification of Headache Disorders, 3rd edition (ICHD-3) divides headaches into
            <strong className="text-ns-ink font-medium"> primary headaches</strong> (the disorder itself) and
            <strong className="text-ns-ink font-medium"> secondary headaches</strong> (symptoms caused by another
            identifiable medical condition).
          </p>
        </div>
        <div className="lg:col-span-5 overflow-hidden rounded-xl border border-ns-border bg-ns-surface">
          <img
            src="/src/assets/images/trigeminal_pathway_art_1798185463908.jpg"
            alt="Anatomical diagram showing trigeminal nerve innervation of cranial vessels and meninges"
            referrerPolicy="no-referrer"
            className="w-full h-52 object-cover"
          />
        </div>
      </div>

      {/* Interactive comparison expandable cards */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-ns-ink">
          ICHD-3 Headache Comparison ({visibleTypes.length})
        </h2>
        <div className="space-y-3">
          {visibleTypes.map((card) => {
            const expanded = expandedId === card.id;
            return (
              <div
                key={card.id}
                className="rounded-xl border border-ns-border bg-ns-surface overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpandedId(expanded ? '' : card.id)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-ns-surface-elevated/50 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs text-ns-subtle font-mono">
                      {card.ichdCode} · {card.classification}
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-ns-ink">{card.name}</h3>
                    <p className="mt-1 text-xs sm:text-sm text-ns-muted line-clamp-2">{card.overview}</p>
                  </div>
                  <div className="shrink-0 text-ns-muted">
                    {expanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                  </div>
                </button>

                {expanded && (
                  <div className="border-t border-ns-border px-5 py-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 bg-ns-canvas/40">
                    <div>
                      <div className="text-xs font-semibold text-ns-ink">Duration &amp; Pain Profile</div>
                      <p className="mt-1.5 text-xs text-ns-muted">
                        <span className="text-ns-ink font-medium">Typical duration:</span> {card.typicalDuration}
                      </p>
                      <p className="mt-1.5 text-xs text-ns-muted">
                        <span className="text-ns-ink font-medium">Characteristics:</span> {card.painCharacter}
                      </p>
                      <p className="mt-3 text-xs leading-relaxed text-ns-accent">{card.distinctionNote}</p>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-ns-ink">Common Symptoms</div>
                      <ul className="mt-1.5 space-y-1.5 text-xs text-ns-muted list-disc pl-4">
                        {card.commonSymptoms.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-ns-ink">Potential Mechanisms &amp; Care</div>
                      <ul className="mt-1.5 space-y-1.5 text-xs text-ns-muted list-disc pl-4">
                        {card.potentialCauses.map((c) => (
                          <li key={c}>{c}</li>
                        ))}
                      </ul>
                      <p className="mt-3 text-xs text-ns-ink/90 leading-relaxed">
                        <span className="font-semibold">When to seek care:</span> {card.whenToSeekCare}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Warning signs */}
      <section className="rounded-xl border border-ns-danger/40 bg-ns-danger-soft p-6">
        <div className="flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-ns-danger shrink-0 mt-0.5" />
          <div className="flex-1">
            <h2 className="font-display text-lg font-semibold text-ns-ink">
              Emergency Warning Signs (When to Seek Immediate Care)
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-ns-muted">
              Based on the clinical SNNOOP10 screening framework (Do et al., <em>Neurology</em> 2019). Any of
              the following requires urgent medical assessment:
            </p>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
              {RED_FLAG_DEFINITIONS.slice(0, 6).map((rf) => (
                <div key={rf.id} className="rounded-lg border border-ns-border bg-ns-surface p-3">
                  <div className="text-xs font-semibold text-ns-ink">{rf.label}</div>
                  <div className="mt-1 text-xs text-ns-muted">{rf.clinicalRationale}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ns-border pt-6 text-sm">
        <span className="text-xs text-ns-subtle">
          Reference: Headache Classification Committee of the International Headache Society (ICHD-3), Cephalalgia 2018.
        </span>
        <div className="flex items-center gap-3">
          <Link
            to="/migraine"
            className="inline-flex items-center gap-1.5 rounded-lg border border-ns-border bg-ns-surface px-4 py-2 text-xs font-semibold text-ns-ink hover:border-ns-accent"
          >
            Next: Migraine Knowledge
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/assessment"
            className="inline-flex items-center gap-1.5 rounded-lg bg-ns-accent-strong px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            Start Safety Screening
          </Link>
        </div>
      </div>
    </div>
  );
}

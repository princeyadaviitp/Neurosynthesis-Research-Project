import { FormEvent, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Download, Plus, Trash2, CalendarDays } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { computeDiaryStats, exportDiaryToCsv } from '../utils/assessmentEngine';

const SYMPTOM_OPTIONS = [
  'Throbbing pain',
  'Dull pressure',
  'Light sensitivity',
  'Sound sensitivity',
  'Nausea',
  'Visual aura',
  'Neck tension',
];

const TRIGGER_OPTIONS = [
  'Poor sleep',
  'Skipped meal',
  'Dehydration',
  'Bright screen glare',
  'Stress transition',
  'Weather change',
  'Strong odor',
];

export default function DiaryPage() {
  const { diaryEntries, addDiaryEntry, deleteDiaryEntry, clearDiary, loadDemoDiaryEntries } = useApp();

  const [date, setDate] = useState('2026-12-24');
  const [time, setTime] = useState('09:00');
  const [durationHours, setDurationHours] = useState(4);
  const [painIntensity, setPainIntensity] = useState(6);
  const [sleepHours, setSleepHours] = useState(7);
  const [stressLevel, setStressLevel] = useState(3);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [triggers, setTriggers] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const stats = computeDiaryStats(diaryEntries);

  const toggleItem = (list: string[], setter: (v: string[]) => void, item: string) => {
    setter(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!date) return;
    addDiaryEntry({
      date,
      time,
      durationHours: Number(durationHours) || 1,
      painIntensity: Number(painIntensity),
      symptoms,
      sleepHours: Number(sleepHours) || 0,
      stressLevel: Number(stressLevel),
      potentialTriggers: triggers,
      notes: notes.trim(),
    });
    setSymptoms([]);
    setTriggers([]);
    setNotes('');
  };

  const handleExportCsv = () => {
    const csv = exportDiaryToCsv(diaryEntries);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `neurosynthesis-headache-diary-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Build simple calendar heatmap grid for most recent entry month or 2026-12
  const activeMonth = diaryEntries[0]?.date.slice(0, 7) || date.slice(0, 7) || '2026-12';
  const [yearStr, monthStr] = activeMonth.split('-');
  const daysInMonth = new Date(Number(yearStr), Number(monthStr), 0).getDate();
  const entriesByDay = new Map<number, number>();
  for (const e of diaryEntries) {
    if (e.date.startsWith(activeMonth)) {
      const d = Number(e.date.slice(8, 10));
      entriesByDay.set(d, Math.max(entriesByDay.get(d) ?? 0, e.painIntensity));
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 border-b border-ns-border pb-6">
        <div>
          <p className="text-xs font-mono text-ns-teal">Stored Locally in Your Browser · No Account Required</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-ns-ink">Personal Headache Diary</h1>
          <p className="mt-1.5 text-sm text-ns-muted max-w-2xl">
            Log episodes to observe monthly frequency and co-occurring factors. Observed associations do{' '}
            <strong className="text-ns-ink font-medium">not</strong> prove that a factor caused an attack.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {diaryEntries.length === 0 && (
            <button
              type="button"
              onClick={loadDemoDiaryEntries}
              className="rounded-lg border border-ns-border bg-ns-surface px-3 py-2 text-xs font-medium text-ns-ink hover:border-ns-accent whitespace-nowrap"
            >
              Load demo entries
            </button>
          )}
          <button
            type="button"
            disabled={diaryEntries.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-ns-border bg-ns-surface px-3 py-2 text-xs font-medium text-ns-ink hover:border-ns-accent disabled:opacity-40 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          {diaryEntries.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-ns-border bg-ns-surface px-3 py-2 text-xs font-medium text-ns-danger hover:border-ns-danger whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete all
            </button>
          )}
          {confirmClear && (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  clearDiary();
                  setConfirmClear(false);
                }}
                className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white whitespace-nowrap"
              >
                Confirm delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-lg border border-ns-border px-2.5 py-2 text-xs text-ns-muted whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-ns-border bg-ns-surface p-4">
          <div className="text-xs text-ns-subtle">Logged episodes</div>
          <div className="mt-1 font-mono text-2xl font-bold text-ns-ink tabular-nums" data-testid="diary-total-count">
            {stats.totalEntries}
          </div>
        </div>
        <div className="rounded-xl border border-ns-border bg-ns-surface p-4">
          <div className="text-xs text-ns-subtle">Mean intensity (1–10)</div>
          <div className="mt-1 font-mono text-2xl font-bold text-ns-ink tabular-nums">
            {stats.totalEntries ? `${stats.averageIntensity}` : '—'}
          </div>
        </div>
        <div className="rounded-xl border border-ns-border bg-ns-surface p-4">
          <div className="text-xs text-ns-subtle">Mean duration (hours)</div>
          <div className="mt-1 font-mono text-2xl font-bold text-ns-ink tabular-nums">
            {stats.totalEntries ? `${stats.averageDurationHours} h` : '—'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Entry Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-5 rounded-xl border border-ns-border bg-ns-surface p-5 space-y-4">
          <h2 className="font-display text-base font-semibold text-ns-ink">Log Headache Episode</h2>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1 text-xs">
              <span className="text-ns-muted">Date</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full rounded-lg border border-ns-border bg-ns-canvas px-2.5 py-2 text-xs text-ns-ink"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-ns-muted">Start time</span>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full rounded-lg border border-ns-border bg-ns-canvas px-2.5 py-2 text-xs text-ns-ink"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label className="block space-y-1 text-xs">
              <span className="text-ns-muted">Duration (h)</span>
              <input
                type="number"
                min={0.5}
                max={120}
                step={0.5}
                value={durationHours}
                onChange={(e) => setDurationHours(Number(e.target.value))}
                className="w-full rounded-lg border border-ns-border bg-ns-canvas px-2.5 py-2 text-xs text-ns-ink tabular-nums"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-ns-muted">Sleep (h)</span>
              <input
                type="number"
                min={0}
                max={20}
                step={0.5}
                value={sleepHours}
                onChange={(e) => setSleepHours(Number(e.target.value))}
                className="w-full rounded-lg border border-ns-border bg-ns-canvas px-2.5 py-2 text-xs text-ns-ink tabular-nums"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-ns-muted">Stress (1–5)</span>
              <input
                type="number"
                min={1}
                max={5}
                value={stressLevel}
                onChange={(e) => setStressLevel(Number(e.target.value))}
                className="w-full rounded-lg border border-ns-border bg-ns-canvas px-2.5 py-2 text-xs text-ns-ink tabular-nums"
              />
            </label>
          </div>

          <label className="block space-y-1 text-xs">
            <span className="flex justify-between text-ns-muted">
              <span>Pain intensity</span>
              <span className="font-mono text-ns-accent tabular-nums">{painIntensity}/10</span>
            </span>
            <input
              type="range"
              min={1}
              max={10}
              value={painIntensity}
              onChange={(e) => setPainIntensity(Number(e.target.value))}
              className="w-full accent-cyan-500"
            />
          </label>

          <div className="space-y-1.5">
            <span className="text-xs text-ns-muted">Symptoms</span>
            <div className="flex flex-wrap gap-1.5">
              {SYMPTOM_OPTIONS.map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => toggleItem(symptoms, setSymptoms, sym)}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    symptoms.includes(sym)
                      ? 'border-ns-accent bg-ns-accent-soft text-ns-accent'
                      : 'border-ns-border text-ns-muted hover:text-ns-ink'
                  }`}
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs text-ns-muted">Potential co-occurring factors (non-causal)</span>
            <div className="flex flex-wrap gap-1.5">
              {TRIGGER_OPTIONS.map((trig) => (
                <button
                  key={trig}
                  type="button"
                  onClick={() => toggleItem(triggers, setTriggers, trig)}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    triggers.includes(trig)
                      ? 'border-ns-teal bg-teal-500/15 text-ns-teal'
                      : 'border-ns-border text-ns-muted hover:text-ns-ink'
                  }`}
                >
                  {trig}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1 text-xs">
            <span className="text-ns-muted">Personal notes</span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional context (no need to include sensitive personal identifiers)..."
              className="w-full rounded-lg border border-ns-border bg-ns-canvas px-3 py-2 text-xs text-ns-ink"
            />
          </label>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-ns-accent-strong px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Save Entry
          </button>
        </form>

        {/* Calendar, Trends & Log */}
        <div className="lg:col-span-7 space-y-6">
          {/* Calendar visualization */}
          <div className="rounded-xl border border-ns-border bg-ns-surface p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ns-ink inline-flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-ns-accent" />
                Monthly Activity ({activeMonth})
              </h2>
              <span className="text-[11px] text-ns-subtle">Intensity shaded 1–10</span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                const intensity = entriesByDay.get(day);
                return (
                  <div
                    key={day}
                    title={intensity ? `Day ${day}: max intensity ${intensity}/10` : `Day ${day}: no logged entry`}
                    className={`rounded-md border p-2 text-center font-mono text-xs tabular-nums ${
                      intensity
                        ? intensity >= 7
                          ? 'border-ns-danger/60 bg-rose-500/20 text-ns-ink font-semibold'
                          : 'border-ns-accent/50 bg-ns-accent-soft text-ns-ink font-semibold'
                        : 'border-ns-border bg-ns-canvas/30 text-ns-subtle'
                    }`}
                  >
                    {day}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Monthly Trend Chart + Co-occurring Factors */}
          {diaryEntries.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-ns-border bg-ns-surface p-4">
                <h3 className="text-sm font-semibold text-ns-ink mb-3">Monthly Frequency</h3>
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.monthlyCounts}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                      <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0e1525', borderColor: '#1e2a42', fontSize: '12px' }}
                      />
                      <Bar dataKey="count" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-xl border border-ns-border bg-ns-surface p-4 space-y-2.5">
                <h3 className="text-sm font-semibold text-ns-ink">Observed Co-Occurrences</h3>
                <p className="text-[11px] text-ns-subtle">
                  Associations only — early prodrome symptoms can also be mistaken for triggers.
                </p>
                {stats.triggerCoOccurrences.length === 0 ? (
                  <p className="text-xs text-ns-muted">No factors tagged yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {stats.triggerCoOccurrences.slice(0, 5).map((item) => (
                      <li key={item.trigger} className="text-xs">
                        <div className="flex justify-between mb-1">
                          <span className="text-ns-ink">{item.trigger}</span>
                          <span className="font-mono text-ns-muted tabular-nums">
                            {item.count} ({item.sharePct}%)
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-ns-border overflow-hidden">
                          <div className="h-full bg-ns-teal" style={{ width: `${item.sharePct}%` }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* History list */}
          <div className="rounded-xl border border-ns-border bg-ns-surface p-5 space-y-3">
            <h2 className="font-display text-base font-semibold text-ns-ink">Logged Entries</h2>
            {diaryEntries.length === 0 ? (
              <p className="text-sm text-ns-muted py-6 text-center">
                No entries recorded yet. Add an episode on the left or load fictional demo entries to preview
                trends.
              </p>
            ) : (
              <div className="divide-y divide-ns-border">
                {diaryEntries.map((entry) => (
                  <div key={entry.id} className="py-3.5 flex items-start justify-between gap-4">
                    <div className="min-w-0 space-y-1">
                      <div className="text-xs font-mono text-ns-subtle tabular-nums">
                        {entry.date} · {entry.time} · {entry.durationHours}h · Intensity {entry.painIntensity}/10
                      </div>
                      {entry.symptoms.length > 0 && (
                        <div className="text-xs text-ns-ink">{entry.symptoms.join(' · ')}</div>
                      )}
                      {entry.potentialTriggers.length > 0 && (
                        <div className="text-xs text-ns-teal">
                          Co-occurring: {entry.potentialTriggers.join(', ')}
                        </div>
                      )}
                      {entry.notes && <p className="text-xs text-ns-muted">{entry.notes}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteDiaryEntry(entry.id)}
                      aria-label={`Delete diary entry from ${entry.date}`}
                      className="rounded-md p-1.5 text-ns-subtle hover:text-ns-danger shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

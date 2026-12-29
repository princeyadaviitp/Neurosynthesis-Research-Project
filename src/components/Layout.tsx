import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Brain,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Dna,
  FlaskConical,
  Menu,
  Moon,
  Play,
  ShieldCheck,
  Sun,
  X,
  EyeOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MEDICAL_DISCLAIMER_SHORT } from '../data/medicalContent';
import GuidedDemoDrawer from './GuidedDemoDrawer';

const NAV_ITEMS = [
  { to: '/awareness', label: 'Headache Awareness', icon: BookOpen },
  { to: '/migraine', label: 'Migraine Knowledge', icon: Activity },
  { to: '/assessment', label: 'Safety & Assessment', icon: ShieldCheck },
  { to: '/diary', label: 'Personal Diary', icon: CalendarDays },
  { to: '/neuro-lab', label: '3D Neuro Lab', icon: Brain },
  { to: '/biotech', label: 'Biotech & Molecular', icon: Dna },
  { to: '/research', label: 'Research Workspace', icon: FlaskConical },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const isLanding = location.pathname === '/';
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { themeMode, setThemeMode, reducedMotion, setReducedMotion, setDemoGuideOpen, setDemoStepIndex } = useApp();

  const startGuidedDemo = () => {
    setDemoStepIndex(0);
    setDemoGuideOpen(true);
  };

  if (isLanding) {
    return (
      <div className="min-h-screen flex flex-col bg-ns-canvas text-ns-ink">
        {/* Strict 3-zone Top Bar Contract */}
        <header className="no-print sticky top-0 z-40 border-b border-ns-border bg-ns-canvas/95">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6">
            {/* Zone 1: Brand wordmark only */}
            <Link
              to="/"
              className="font-display text-lg font-bold tracking-tight text-ns-ink whitespace-nowrap shrink-0"
            >
              NeuroSynthesis
            </Link>

            {/* Zone 2: 5 concise single-line text links */}
            <nav aria-label="Primary" className="hidden md:flex items-center gap-6 text-sm font-medium text-ns-muted">
              <Link to="/awareness" className="hover:text-ns-ink transition-colors whitespace-nowrap shrink-0">
                Awareness
              </Link>
              <Link to="/migraine" className="hover:text-ns-ink transition-colors whitespace-nowrap shrink-0">
                Migraine
              </Link>
              <Link to="/neuro-lab" className="hover:text-ns-ink transition-colors whitespace-nowrap shrink-0">
                Neuro Lab
              </Link>
              <Link to="/research" className="hover:text-ns-ink transition-colors whitespace-nowrap shrink-0">
                Research
              </Link>
              <Link to="/diary" className="hover:text-ns-ink transition-colors whitespace-nowrap shrink-0">
                Diary
              </Link>
            </nav>

            {/* Zone 3: 1 primary action */}
            <div className="flex items-center gap-2 shrink-0">
              <Link
                to="/assessment"
                className="rounded-lg bg-ns-accent-strong px-4 py-2 text-xs font-semibold text-white hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                Start Assessment
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="no-print border-t border-ns-border bg-ns-surface/50 px-6 py-8">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 md:flex-row md:items-center md:justify-between text-xs text-ns-muted">
            <p className="max-w-2xl leading-relaxed">{MEDICAL_DISCLAIMER_SHORT}</p>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => setThemeMode(themeMode === 'migraine' ? 'dark' : 'migraine')}
                className="hover:text-ns-ink underline underline-offset-4 whitespace-nowrap"
              >
                {themeMode === 'migraine' ? 'Exit migraine-friendly mode' : 'Migraine-friendly mode'}
              </button>
              <button
                type="button"
                onClick={startGuidedDemo}
                className="hover:text-ns-ink underline underline-offset-4 whitespace-nowrap"
              >
                3-min demo guide
              </button>
              <span className="text-ns-subtle">NeuroSynthesis</span>
            </div>
          </div>
        </footer>

        <GuidedDemoDrawer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-ns-canvas text-ns-ink">
      {/* Desktop collapsible sidebar */}
      <aside
        className={`no-print hidden lg:flex flex-col border-r border-ns-border bg-ns-surface shrink-0 transition-[width] duration-200 ${
          sidebarCollapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-ns-border px-4">
          {!sidebarCollapsed && (
            <Link to="/" className="font-display text-base font-bold tracking-tight text-ns-ink whitespace-nowrap">
              NeuroSynthesis
            </Link>
          )}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((v) => !v)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded-md p-1.5 text-ns-muted hover:bg-ns-surface-elevated hover:text-ns-ink transition-colors"
          >
            {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav aria-label="Workspace modules" className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to || (to === '/assessment' && location.pathname === '/results');
            return (
              <Link
                key={to}
                to={to}
                title={label}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-ns-accent-soft text-ns-accent'
                    : 'text-ns-muted hover:bg-ns-surface-elevated hover:text-ns-ink'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{label}</span>}
              </Link>
            );
          })}
        </nav>

        {!sidebarCollapsed && (
          <div className="border-t border-ns-border p-4 space-y-3">
            <div className="text-[11px] font-medium text-ns-subtle">Display comfort</div>
            <div className="grid grid-cols-3 gap-1 rounded-lg border border-ns-border bg-ns-canvas p-1">
              <button
                type="button"
                onClick={() => setThemeMode('light')}
                aria-label="Light mode"
                className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition-colors ${
                  themeMode === 'light' ? 'bg-ns-surface text-ns-ink shadow-xs' : 'text-ns-muted hover:text-ns-ink'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                Light
              </button>
              <button
                type="button"
                onClick={() => setThemeMode('dark')}
                aria-label="Dark mode"
                className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition-colors ${
                  themeMode === 'dark' ? 'bg-ns-surface text-ns-ink' : 'text-ns-muted hover:text-ns-ink'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
                Dark
              </button>
              <button
                type="button"
                onClick={() => setThemeMode('migraine')}
                aria-label="Migraine-friendly low-light mode"
                className={`flex items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition-colors ${
                  themeMode === 'migraine' ? 'bg-ns-surface text-ns-ink' : 'text-ns-muted hover:text-ns-ink'
                }`}
              >
                <EyeOff className="h-3.5 w-3.5" />
                Calm
              </button>
            </div>
            <label className="flex items-center gap-2 text-xs text-ns-muted cursor-pointer">
              <input
                type="checkbox"
                checked={reducedMotion}
                onChange={(e) => setReducedMotion(e.target.checked)}
                className="rounded border-ns-border accent-cyan-500"
              />
              Reduced motion
            </label>
          </div>
        )}
      </aside>

      {/* Mobile slide-over nav */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[82vw] flex-col bg-ns-surface border-r border-ns-border p-4">
            <div className="flex items-center justify-between pb-4 border-b border-ns-border">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="font-display text-base font-bold text-ns-ink"
              >
                NeuroSynthesis
              </Link>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-ns-muted hover:text-ns-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 py-4 space-y-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
                const active = location.pathname === to;
                return (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active ? 'bg-ns-accent-soft text-ns-accent' : 'text-ns-muted hover:text-ns-ink'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {label}
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-ns-border pt-3 flex gap-1">
              {(['light', 'dark', 'migraine'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setThemeMode(m)}
                  className={`flex-1 rounded-md py-2 text-xs font-medium border ${
                    themeMode === m
                      ? 'border-ns-accent text-ns-accent bg-ns-accent-soft'
                      : 'border-ns-border text-ns-muted'
                  }`}
                >
                  {m === 'migraine' ? 'Calm' : m === 'light' ? 'Light' : 'Dark'}
                </button>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-ns-border bg-ns-canvas/95 px-4 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-md p-1.5 text-ns-muted hover:text-ns-ink"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/" className="lg:hidden font-display text-sm font-bold text-ns-ink whitespace-nowrap">
              NeuroSynthesis
            </Link>
            <span className="hidden lg:inline text-xs text-ns-subtle truncate">
              {MEDICAL_DISCLAIMER_SHORT}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setThemeMode(themeMode === 'migraine' ? 'dark' : 'migraine')}
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                themeMode === 'migraine'
                  ? 'border-ns-accent bg-ns-accent-soft text-ns-accent'
                  : 'border-ns-border text-ns-muted hover:text-ns-ink'
              }`}
            >
              <EyeOff className="h-3.5 w-3.5" />
              {themeMode === 'migraine' ? 'Calm mode on' : 'Migraine-friendly'}
            </button>
            <button
              type="button"
              onClick={startGuidedDemo}
              className="inline-flex items-center gap-1.5 rounded-md border border-ns-border bg-ns-surface px-2.5 py-1.5 text-xs font-medium text-ns-ink hover:border-ns-accent transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5 text-ns-accent" />
              Demo guide
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>

      <GuidedDemoDrawer />
    </div>
  );
}

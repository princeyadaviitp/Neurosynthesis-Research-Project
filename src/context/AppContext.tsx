import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  AssessmentFormState,
  DemoAssessmentResult,
  DiaryEntry,
  ThemeMode,
} from '../types';
import { DEFAULT_ASSESSMENT_FORM } from '../utils/assessmentEngine';

interface AppContextValue {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  reducedMotion: boolean;
  setReducedMotion: (val: boolean) => void;
  diaryEntries: DiaryEntry[];
  addDiaryEntry: (entry: Omit<DiaryEntry, 'id'>) => void;
  deleteDiaryEntry: (id: string) => void;
  clearDiary: () => void;
  loadDemoDiaryEntries: () => void;
  assessmentForm: AssessmentFormState;
  setAssessmentForm: (form: AssessmentFormState) => void;
  assessmentResult: DemoAssessmentResult | null;
  setAssessmentResult: (result: DemoAssessmentResult | null) => void;
  demoGuideOpen: boolean;
  setDemoGuideOpen: (open: boolean) => void;
  demoStepIndex: number;
  setDemoStepIndex: (idx: number) => void;
}

const STORAGE_THEME_KEY = 'neurosynthesis_theme_v1';
const STORAGE_MOTION_KEY = 'neurosynthesis_reduced_motion_v1';
const STORAGE_DIARY_KEY = 'neurosynthesis_diary_v1';

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'light' || saved === 'dark' || saved === 'migraine') return saved;
    } catch {
      // ignore storage failure
    }
    return 'dark';
  });

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_MOTION_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_DIARY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage error
    }
    return [];
  });

  const [assessmentForm, setAssessmentForm] = useState<AssessmentFormState>(DEFAULT_ASSESSMENT_FORM);
  const [assessmentResult, setAssessmentResult] = useState<DemoAssessmentResult | null>(null);
  const [demoGuideOpen, setDemoGuideOpen] = useState(false);
  const [demoStepIndex, setDemoStepIndex] = useState(0);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'migraine-mode');
    if (themeMode === 'dark') {
      root.classList.add('dark');
    } else if (themeMode === 'migraine') {
      root.classList.add('dark', 'migraine-mode');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, themeMode);
    } catch {
      // ignore
    }
  }, [themeMode]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', reducedMotion);
    try {
      localStorage.setItem(STORAGE_MOTION_KEY, String(reducedMotion));
    } catch {
      // ignore
    }
  }, [reducedMotion]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DIARY_KEY, JSON.stringify(diaryEntries));
    } catch {
      // ignore
    }
  }, [diaryEntries]);

  const addDiaryEntry = (entry: Omit<DiaryEntry, 'id'>) => {
    const newEntry: DiaryEntry = {
      ...entry,
      id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };
    setDiaryEntries((prev) => [newEntry, ...prev].sort((a, b) => `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`)));
  };

  const deleteDiaryEntry = (id: string) => {
    setDiaryEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const clearDiary = () => {
    setDiaryEntries([]);
  };

  const loadDemoDiaryEntries = () => {
    const fictional: DiaryEntry[] = [
      {
        id: 'demo-1',
        date: '2026-12-03',
        time: '09:30',
        durationHours: 6,
        painIntensity: 7,
        symptoms: ['Light sensitivity', 'Nausea', 'Throbbing pain'],
        sleepHours: 5.5,
        stressLevel: 4,
        potentialTriggers: ['Poor sleep', 'Bright screen glare'],
        notes: 'Fictional demonstration entry showing how temporal patterns appear in the diary.',
      },
      {
        id: 'demo-2',
        date: '2026-12-11',
        time: '15:15',
        durationHours: 3,
        painIntensity: 4,
        symptoms: ['Neck tension', 'Dull pressure'],
        sleepHours: 7,
        stressLevel: 3,
        potentialTriggers: ['Extended screen time', 'Dehydration'],
        notes: 'Fictional demonstration entry representing a milder tension-like episode.',
      },
      {
        id: 'demo-3',
        date: '2026-12-19',
        time: '07:45',
        durationHours: 8,
        painIntensity: 8,
        symptoms: ['Visual aura', 'Light sensitivity', 'Sound sensitivity'],
        sleepHours: 5,
        stressLevel: 5,
        potentialTriggers: ['Poor sleep', 'Skipped meal'],
        notes: 'Fictional demonstration entry illustrating visual aura prodrome logging.',
      },
      {
        id: 'demo-4',
        date: '2026-11-22',
        time: '18:00',
        durationHours: 5,
        painIntensity: 6,
        symptoms: ['Nausea', 'Sound sensitivity'],
        sleepHours: 6.5,
        stressLevel: 3,
        potentialTriggers: ['Weather change'],
        notes: 'Fictional demonstration entry from the prior month for trend comparison.',
      },
    ];
    setDiaryEntries(fictional);
  };

  return (
    <AppContext.Provider
      value={{
        themeMode,
        setThemeMode,
        reducedMotion,
        setReducedMotion,
        diaryEntries,
        addDiaryEntry,
        deleteDiaryEntry,
        clearDiary,
        loadDemoDiaryEntries,
        assessmentForm,
        setAssessmentForm,
        assessmentResult,
        setAssessmentResult,
        demoGuideOpen,
        setDemoGuideOpen,
        demoStepIndex,
        setDemoStepIndex,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

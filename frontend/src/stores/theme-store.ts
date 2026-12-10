import { create } from 'zustand';

export type StudyTheme = 'day' | 'night';

const STORAGE_KEY = 'shufang-theme';

function detectInitialTheme(): StudyTheme {
  if (typeof window === 'undefined') return 'day';
  try {
    const param = new URLSearchParams(window.location.search).get('theme');
    if (param === 'night' || param === 'day') {
      localStorage.setItem(STORAGE_KEY, param);
      return param;
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'night' || saved === 'day') return saved;
  } catch {
    // Ignore storage access errors
  }
  const hour = new Date().getHours();
  return hour < 6 || hour >= 18 ? 'night' : 'day';
}

function applyThemeToDom(theme: StudyTheme) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'night');
}

interface ThemeState {
  theme: StudyTheme;
  setTheme: (theme: StudyTheme) => void;
  toggleTheme: () => void;
}

const initialTheme = detectInitialTheme();
applyThemeToDom(initialTheme);

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: initialTheme,
  setTheme: (theme) => {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
    applyThemeToDom(theme);
    set({ theme });
  },
  toggleTheme: () => {
    const next: StudyTheme = get().theme === 'night' ? 'day' : 'night';
    get().setTheme(next);
  },
}));

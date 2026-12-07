'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { profileRepository } from '@/repositories/container';
import type { AppTheme } from '@/types/domain';

interface ThemeContextValue {
  theme: AppTheme;
  setTheme: (next: AppTheme) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'default',
  setTheme: () => {},
});

export function useAppTheme() {
  return useContext(ThemeContext);
}

function applyThemeToDocument(next: AppTheme) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = next;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', next === 'rose' ? '#0E090D' : '#090B10');
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<AppTheme>('default');

  useEffect(() => {
    const saved = profileRepository.getProfile().themePreference ?? 'default';
    setThemeState(saved);
    applyThemeToDocument(saved);
  }, []);

  const setTheme = useCallback((next: AppTheme) => {
    setThemeState(next);
    applyThemeToDocument(next);
    const current = profileRepository.getProfile();
    profileRepository.saveProfile({
      ...current,
      themePreference: next,
    });
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

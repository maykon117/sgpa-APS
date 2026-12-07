import React, { useCallback, useLayoutEffect, useState } from 'react';
import { ThemeContext, ThemePreference } from '@/hooks/useTheme';
import { useAuth } from '@/hooks/useAuth';

const STORAGE_KEY = 'sgpa-theme';

function storageKey(userId: string) {
  return `${STORAGE_KEY}:${userId}`;
}

function readPreference(userId: string | null): ThemePreference {
  if (!userId) return 'light';
  const saved = window.localStorage.getItem(storageKey(userId));
  return saved === 'dark' || saved === 'system' ? saved : 'light';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const userId = user?.id ?? null;
  const [preference, setPreferenceState] = useState<ThemePreference>('light');
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);

  const setPreference = useCallback((nextPreference: ThemePreference) => {
    if (!userId) throw new Error('É necessário estar autenticado para salvar o tema.');
    window.localStorage.setItem(storageKey(userId), nextPreference);
    setPreferenceState(nextPreference);
  }, [userId]);

  useLayoutEffect(() => {
    if (loading) return;
    setPreferenceState(readPreference(userId));
    setLoadedUserId(userId);
  }, [loading, userId]);

  useLayoutEffect(() => {
    if (loading || loadedUserId !== userId) {
      document.documentElement.dataset.theme = 'light';
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => {
      const theme = preference === 'system'
        ? (mediaQuery.matches ? 'dark' : 'light')
        : preference;
      document.documentElement.dataset.theme = theme;
    };

    applyTheme();
    mediaQuery.addEventListener('change', applyTheme);
    return () => mediaQuery.removeEventListener('change', applyTheme);
  }, [preference, loading, loadedUserId, userId]);

  return (
    <ThemeContext.Provider value={{ preference, setPreference }}>
      {children}
    </ThemeContext.Provider>
  );
}

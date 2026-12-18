'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { CssBaseline, ThemeProvider } from './components/tailwind/ui';
import { createAppTheme } from './theme/theme';
import { AppDataProvider, useAppData } from './context/AppDataContext';
import DashboardLayout from './components/layout/DashboardLayout';
import LiveDataProvider from './context/LiveDataProvider';
import { usesLiveBackend } from './services/waterApi';

const subscribe = () => () => {};

function AppShell({ children }) {
  const { settings, updateSettings, resetDemo, live } = useAppData();
  const mode = settings.themeMode || 'light';
  const theme = useMemo(() => createAppTheme(mode), [mode]);

  const handleToggleTheme = () => {
    updateSettings({ themeMode: mode === 'dark' ? 'light' : 'dark' });
  };

  const handleResetDemo = () => {
    if (window.confirm('Reset all demo data to the original sample dataset? This will replace current records.')) {
      resetDemo();
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <DashboardLayout mode={mode} onToggleTheme={handleToggleTheme} onResetDemo={live ? undefined : handleResetDemo}>{children}</DashboardLayout>
    </ThemeProvider>
  );
}

export default function App({ children }) {
  // Read the existing browser data only after hydration. Never seed it on the server.
  const isBrowser = useSyncExternalStore(subscribe, () => true, () => false);
  if (!isBrowser) return <main aria-busy="true" style={{ padding: 24 }}>Loading Water Management…</main>;
  const Provider = usesLiveBackend ? LiveDataProvider : AppDataProvider;
  return <Provider><AppShell>{children}</AppShell></Provider>;
}

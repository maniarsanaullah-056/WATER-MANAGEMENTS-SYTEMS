'use client';

import { useMemo, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CssBaseline, ThemeProvider } from './components/tailwind/ui';
import { createAppTheme } from './theme/theme';
import { setWorkspaceTheme, useWorkspaceTheme } from './theme/localTheme';
import { AppDataProvider, useAppData } from './context/AppDataContext';
import DashboardLayout from './components/layout/DashboardLayout';
import LiveDataProvider from './context/LiveDataProvider';
import { usesLiveBackend } from './services/waterApi';

const subscribe = () => () => {};

function AppShell({ children }) {
  const { resetDemo, live } = useAppData();
  const mode = useWorkspaceTheme();
  const theme = useMemo(() => createAppTheme(mode), [mode]);

  const handleToggleTheme = () => {
    setWorkspaceTheme(mode === 'dark' ? 'light' : 'dark');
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
  const pathname = usePathname();
  // Read the existing browser data only after hydration. Never seed it on the server.
  const isBrowser = useSyncExternalStore(subscribe, () => true, () => false);
  if (pathname === '/') return children;
  if (!isBrowser) return <main aria-busy="true" style={{ padding: 24 }}>Loading Water Management…</main>;
  if (pathname === '/portal/login') {
    if (!usesLiveBackend) return (
      <main className="water-auth"><section className="mx-auto max-w-lg rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="mb-3 text-2xl font-bold">Admin sign-in unavailable</h1>
        <p>The frontend is not configured to reach the Water Management API.</p>
        <Link className="mt-5 inline-block font-semibold underline" href="/">Back to home</Link>
      </section></main>
    );
    return <LiveDataProvider>{children}</LiveDataProvider>;
  }
  const Provider = usesLiveBackend ? LiveDataProvider : AppDataProvider;
  return <Provider><AppShell>{children}</AppShell></Provider>;
}

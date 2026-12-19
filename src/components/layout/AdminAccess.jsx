'use client';

import { useState } from 'react';
import Link from 'next/link';
import WaterSplash from '../../app/WaterSplash';
import { WaterDropRoundedIcon } from '../tailwind/icons';
import styles from './AdminAccess.module.css';
import DashboardLoader from '../../app/admin/login/DashboardLoader';

const brand = 'Smart Water Management System';

export default function AdminAccess({ screen, setupAvailable, busy, error, authenticate }) {
  const [showPassword, setShowPassword] = useState(false);
  const unavailable = screen === 'unavailable';
  const loading = screen === 'loading';
  const title = unavailable ? 'Connection unavailable' : loading ? 'Opening workspace' : setupAvailable ? 'Create admin' : 'Portal Login';

  return (
    <><div className={styles.shell} inert={busy || undefined}>
      <header className={styles.header}>
        <div className={styles.nav}>
          <Link href="/" className={styles.brand}><span aria-hidden="true"><WaterDropRoundedIcon /></span>{brand}</Link>
          <Link href="/" className={styles.back}><span aria-hidden="true">←</span> Back to home</Link>
        </div>
      </header>
      <main className={styles.layout}>
        <aside className={styles.promo} aria-label="About Smart Water Management System">
          <p className={styles.kicker}>Water delivery operations</p>
          <h2>Smart Water <em>Management System</em></h2>
          <p>One workspace for water delivery businesses. Plan routes, track 12L and 19L can stock, and manage pickups, payments, and profit.</p>
          <div className={styles.art}><WaterSplash /></div>
        </aside>
        <section className={styles.card} aria-labelledby="admin-access-title">
          <p className={styles.kicker}>Private admin workspace</p>
          <h1 id="admin-access-title">{title}</h1>
          {loading ? <p role="status" className={styles.help}>Checking admin session.</p> : unavailable ?
            <><p className={styles.help}>The workspace could not load. Check your connection and retry.</p><button type="button" className={styles.submit} onClick={() => window.location.reload()}>Retry connection</button></> :
            <form className={styles.form} onSubmit={authenticate} aria-busy={busy}>
              <p className={styles.help}>{setupAvailable ? 'Create the one-time administrator account.' : 'Use your admin email and password to continue.'}</p>
              <div className={styles.field}>
                <label htmlFor="admin-email">Email address</label>
                <input id="admin-email" name="email" type="email" autoComplete="username" placeholder="admin@example.com" required />
              </div>
              <div className={styles.field}>
                <label htmlFor="admin-password">Password</label>
                <div className={styles.password}>
                  <input id="admin-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete={setupAvailable ? 'new-password' : 'current-password'} minLength={setupAvailable ? 12 : undefined} required />
                  <button type="button" className={styles.reveal} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-controls="admin-password" onClick={() => setShowPassword(value => !value)}>{showPassword ? 'Hide' : 'Show'}</button>
                </div>
              </div>
              {setupAvailable && <div className={styles.field}><label htmlFor="admin-setup-key">Admin setup key</label><input id="admin-setup-key" name="setupKey" type="password" autoComplete="off" required /></div>}
              {error && <p className={styles.error} role="alert">{error}</p>}
              <button type="submit" className={styles.submit} disabled={busy}>
                {busy && <span className={styles.submitSpinner} aria-hidden="true" />}
                {busy ? (setupAvailable ? 'Creating admin…' : 'Signing in…') : setupAvailable ? 'Create admin' : 'Sign in'}
                {!busy && <span aria-hidden="true">→</span>}
              </button>
            </form>}
          {(loading || unavailable) && error && <p className={styles.error} role="alert">{error}</p>}
        </section>
      </main>
    </div>
    {busy && <DashboardLoader overlay />}</>
  );
}
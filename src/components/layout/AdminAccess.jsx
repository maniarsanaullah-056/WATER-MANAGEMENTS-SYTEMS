import Link from 'next/link';
import { WaterDropRoundedIcon } from '../tailwind/icons';

export default function AdminAccess({ screen, setupAvailable, busy, error, authenticate }) {
  const unavailable = screen === 'unavailable';
  const loading = screen === 'loading';
  return (
    <main className="water-auth">
      <div className="water-auth-frame">
        <aside className="water-auth-promo water-waves">
          <span className="water-logo"><WaterDropRoundedIcon /></span>
          <span className="text-xs font-bold uppercase tracking-[.18em] text-[#a7f6e9]">Pure Water Management</span>
          <h2>Water delivery operations</h2>
          <p className="max-w-[29ch] text-sm leading-relaxed text-[#d3e8ee]">Manage customers, deliveries, can stock and payments from one workspace.</p>
        </aside>
        <section className="water-auth-body" aria-labelledby="admin-access-title">
          <span className="water-page-kicker !text-[#096c67]">Administrator access</span>
          <h1 id="admin-access-title" className="mb-2 text-3xl font-extrabold tracking-tight">{unavailable ? 'Connection unavailable' : loading ? 'Opening workspace' : setupAvailable ? 'Create admin' : 'Sign in'}</h1>
          {loading ? <p role="status">Checking admin session.</p> : unavailable ?
            <button className="water-auth-submit mt-5 px-4" onClick={() => window.location.reload()}>Retry connection</button> :
            <form className="mt-5 grid gap-4" onSubmit={authenticate}>
              <p className="text-sm text-[#4c6577]">{setupAvailable ? 'Create the one-time administrator account.' : 'Use your admin email and password to continue.'}</p>
              <label className="text-sm font-semibold">Email<input className="water-auth-input" name="email" type="email" autoComplete="username" required /></label>
              <label className="text-sm font-semibold">Password<input className="water-auth-input" name="password" type="password" autoComplete={setupAvailable ? 'new-password' : 'current-password'} minLength={setupAvailable ? 12 : undefined} required /></label>
              {setupAvailable && <label className="text-sm font-semibold">Admin setup key<input className="water-auth-input" name="setupKey" type="password" autoComplete="off" required /></label>}
              <button className="water-auth-submit mt-1 px-4" disabled={busy}>{busy ? 'Please wait.' : setupAvailable ? 'Create admin' : 'Sign in'}</button>
            </form>}
          <Link href="/" className="mt-4 inline-flex min-h-11 items-center font-semibold text-[#096c67] hover:underline">Back to home</Link>
          {error && <p className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-900" role="alert">{error}</p>}
        </section>
      </div>
    </main>
  );
}

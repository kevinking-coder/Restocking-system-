import { useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from '../components/Logo';
import { api, isDemoMode } from '../lib/api';
import { DEMO_STAFF } from '../lib/demoStore';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      onLogin(await api.signIn(email.trim(), password));
    } catch (err) {
      setError(err.message === 'Invalid login credentials' ? 'Incorrect email or password.' : err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-16">
      <div className="w-full max-w-md">
        <div className="frame bg-night-900/70 px-6 py-10 sm:px-10">
          <div className="text-center">
            <Logo size={64} className="mx-auto" />
            <p className="eyebrow mt-6">Staff only</p>
            <h1 className="mt-2 text-4xl">Reservations Desk</h1>
          </div>
          <form onSubmit={submit} className="mt-8 space-y-5" data-testid="login-form">
            <div>
              <label htmlFor="email" className="field-label">
                Email
              </label>
              <input
                id="email"
                type="email"
                className="field"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="field-label">
                Password
              </label>
              <input
                id="password"
                type="password"
                className="field"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && (
              <p className="border border-rose-400/40 bg-rose-900/20 p-3 text-sm text-rose-200" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="btn-gold w-full" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
          {isDemoMode && (
            <p className="mt-6 border-t border-gold/15 pt-5 text-center text-xs text-ivory-dim">
              Demo mode — sign in with <span className="text-gold">{DEMO_STAFF.email}</span> /{' '}
              <span className="text-gold">{DEMO_STAFF.password}</span>
            </p>
          )}
        </div>
        <p className="mt-8 text-center text-xs">
          <Link to="/" className="text-ivory-dim hover:text-gold">
            ← Back to the booking page
          </Link>
        </p>
      </div>
    </div>
  );
}

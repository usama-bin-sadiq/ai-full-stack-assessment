'use client';

import { useState } from 'react';
import { api, ApiError } from '@/lib/api';
import type { User } from '@/lib/types';

interface Props {
  onAuth: (user: User) => void;
}

export function AuthScreen({ onAuth }: Props) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const fn = mode === 'login' ? api.login : api.signup;
      const payload = await fn(email.trim(), password);
      onAuth(payload.user);
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const useDemo = async () => {
    setError(null);
    setLoading(true);
    const demoEmail = 'demo@songstudio.test';
    const demoPassword = 'DemoPass123!';
    try {
      // Try login first; if the account doesn't exist yet, create it.
      try {
        const payload = await api.login(demoEmail, demoPassword);
        onAuth(payload.user);
        return;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          const payload = await api.signup(demoEmail, demoPassword);
          onAuth(payload.user);
          return;
        }
        throw err;
      }
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError('Could not open demo account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent-ghost text-accent mb-4">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M9 18V5l10-2v13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="7" cy="18" r="2" stroke="currentColor" strokeWidth="1.6"/>
              <circle cx="17" cy="16" r="2" stroke="currentColor" strokeWidth="1.6"/>
            </svg>
          </div>
          <p className="text-xs tracking-[0.22em] uppercase text-ink-4 mb-2">AI Songwriting Studio</p>
          <h1 className="font-display text-4xl text-ink tracking-tight">Muse</h1>
          <p className="mt-3 text-sm text-ink-3 leading-relaxed">
            Turn an idea into lyrics and a production-ready music prompt.
          </p>
        </div>

        <div className="bg-surface border border-line rounded-xl shadow-card p-6 sm:p-7">
          <div className="flex gap-1 p-1 bg-bg rounded-lg mb-6 border border-line">
            {(['login', 'signup'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => { setMode(m); setError(null); }}
                className={`flex-1 py-2 text-sm rounded-md transition-colors ${
                  mode === m
                    ? 'bg-surface text-ink shadow-sm border border-line'
                    : 'text-ink-3 hover:text-ink'
                }`}
              >
                {m === 'login' ? 'Log in' : 'Create account'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-4">
            <label className="block">
              <span className="block text-sm text-ink-2 mb-1.5">Email</span>
              <input
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </label>

            <label className="block">
              <span className="block text-sm text-ink-2 mb-1.5">Password</span>
              <input
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                minLength={6}
                required
              />
            </label>

            {error && (
              <div className="rounded-md border border-[#ECDDD9] bg-danger-ghost px-3 py-2.5 text-sm text-danger" role="alert">
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary w-full mt-2" disabled={loading}>
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                  {mode === 'login' ? 'Logging in…' : 'Creating account…'}
                </span>
              ) : mode === 'login' ? (
                'Log in'
              ) : (
                'Create account'
              )}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-line">
            <button
              type="button"
              onClick={useDemo}
              disabled={loading}
              className="w-full btn-outline text-sm py-2.5 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? 'Please wait…' : 'Use demo account'}
            </button>
            <p className="mt-3 text-[11px] text-ink-4 leading-relaxed text-center">
              Demo: <span className="text-ink-3">demo@songstudio.test</span> / <span className="text-ink-3">DemoPass123!</span>
            </p>
          </div>

          <p className="mt-4 text-xs text-ink-4 leading-relaxed">
            New accounts start with <span className="text-ink-3 font-medium">50 free credits</span>. Lyrics cost 5 credits, music prompts cost 2.
          </p>
        </div>

        <p className="mt-6 text-center text-2xs text-ink-4">
          Built for the AI-Native Full-Stack Developer assessment.
        </p>
      </div>
    </div>
  );
}

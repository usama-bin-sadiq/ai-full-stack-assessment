'use client';

import { useEffect, useState } from 'react';
import { api, getStoredUser, storeUser } from '@/lib/api';
import type { User } from '@/lib/types';
import { AuthScreen } from './auth-screen';
import { Studio } from './studio';

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored) {
      setReady(true);
      return;
    }
    // Confirm the session is still valid and refresh credits.
    api
      .getBalance()
      .then(({ credits }) => {
        const next = { ...stored, credits };
        setUser(next);
        storeUser(next);
      })
      .catch(() => {
        storeUser(null);
        setUser(null);
      })
      .finally(() => setReady(true));
  }, []);

  const handleAuth = (next: User) => {
    storeUser(next);
    setUser(next);
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // Clear local state regardless; server may have already expired the session.
    } finally {
      storeUser(null);
      setUser(null);
    }
  };

  const handleCredits = (credits: number) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, credits };
      storeUser(next);
      return next;
    });
  };

  if (!ready) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="flex items-center gap-3 text-ink-3 text-sm">
          <span className="inline-block h-4 w-4 rounded-full border-2 border-line-strong border-t-accent animate-spin" />
          Loading studio…
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onAuth={handleAuth} />;
  }

  return <Studio user={user} onLogout={handleLogout} onCredits={handleCredits} />;
}

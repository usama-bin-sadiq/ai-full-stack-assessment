'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { api, ApiError, getStoredUser, storeUser } from '@/lib/api';
import type { GenerationHistoryItem, User } from '@/lib/types';
import { Notice, Spinner } from '@/components/ui';
import { MarkdownView } from '@/components/markdown-view';
import { Sidebar } from '@/components/sidebar';

export default function GenerationDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id;
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [item, setItem] = useState<GenerationHistoryItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored) {
      router.replace('/');
      return;
    }
    api
      .getBalance()
      .then(({ credits }) => {
        const next = { ...stored, credits };
        storeUser(next);
        setUser(next);
        setReady(true);
      })
      .catch(() => {
        storeUser(null);
        router.replace('/');
      });
  }, [router]);

  useEffect(() => {
    if (!ready || !id) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    api
      .getGeneration(id)
      .then((data) => {
        if (!cancelled) setItem(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Could not load generation.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [ready, id]);

  const handleLogout = async () => {
    try { await api.logout(); } catch { /* ignore */ }
    storeUser(null);
    router.replace('/');
  };

  const copy = async () => {
    if (!item?.output) return;
    try {
      await navigator.clipboard.writeText(item.output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  if (!ready || !user) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="flex items-center gap-3 text-ink-3 text-sm">
          <span className="inline-block h-4 w-4 rounded-full border-2 border-line-strong border-t-accent animate-spin" />
          Loading…
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen md:h-screen bg-bg flex flex-col md:flex-row md:overflow-hidden">
      <Sidebar user={user} activeTab="history" onLogout={handleLogout} />

      <main className="flex-1 min-w-0 min-h-0 flex flex-col">
        <header className="px-5 sm:px-6 py-4 border-b border-line bg-surface/70 backdrop-blur-sm sticky top-0 z-10 shrink-0">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-baseline gap-3 min-w-0">
              <Link href="/?tab=history" className="inline-flex items-center gap-2 text-sm text-ink-3 hover:text-ink transition-colors shrink-0">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>Back to history</span>
              </Link>
            </div>
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              {item?.createdAt && <span className="hidden sm:inline text-xs text-ink-4 whitespace-nowrap">{formatDate(item.createdAt)}</span>}
              <div className="md:hidden flex items-center gap-2 rounded-full border border-line bg-bg px-3 py-1.5 shrink-0">
                <span className="text-[11px] text-ink-4 uppercase tracking-wider">Credits</span>
                <span className="text-sm font-semibold text-ink">{user.credits}</span>
              </div>
            </div>
          </div>
        </header>

        <div className="px-5 sm:px-6 py-4 flex-1 min-h-0 flex flex-col">
          {loading ? (
            <div className="bg-surface border border-line rounded-xl shadow-card p-10 flex-1 flex items-center justify-center gap-3 text-sm text-ink-3">
              <Spinner /> Loading generation…
            </div>
          ) : error ? (
            <div className="space-y-4">
              <Notice tone="error">{error}</Notice>
              <Link href="/?tab=history" className="btn-outline inline-flex">Go back to history</Link>
            </div>
          ) : item ? (
            <div className="flex flex-col min-h-0 flex-1 gap-4">
              <div className="shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border shrink-0 ${
                    item.type === 'lyrics' ? 'bg-accent-ghost text-accent border-[#D5E5DF]' : 'bg-[#F5F1EB] text-ink-2 border-line'
                  }`}>
                    {item.type === 'lyrics' ? 'Lyrics' : 'Music prompt'}
                  </span>
                  <h1 className="font-display text-2xl text-ink tracking-tight truncate">
                    {item.type === 'lyrics' ? 'Generated lyrics' : 'Generated music prompt'}
                  </h1>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[minmax(280px,380px)_minmax(0,1fr)] gap-4 flex-1 min-h-0">
                <div className="min-h-0 flex flex-col">
                  <div className="bg-surface border border-line rounded-xl shadow-card p-5 flex-1 min-h-0 overflow-y-auto">
                    <h2 className="text-sm font-medium text-ink mb-4">Inputs</h2>
                    <dl className="space-y-3">
                      {Object.entries(item.inputs || {}).map(([k, v]) => (
                        <div key={k}>
                          <dt className="text-[11px] uppercase tracking-[0.14em] text-ink-4 mb-1">{formatKey(k)}</dt>
                          <dd className="text-sm text-ink-2 whitespace-pre-wrap break-words">{String(v)}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>

                <div className="min-h-0 flex flex-col">
                  <div className="bg-surface border border-line rounded-xl shadow-card flex-1 min-h-0 flex flex-col">
                    <div className="px-5 py-4 border-b border-line flex items-center justify-between gap-3 shrink-0">
                      <div>
                        <h2 className="text-sm font-medium text-ink">Output</h2>
                        <p className="text-xs text-ink-4 mt-0.5">The generated result.</p>
                      </div>
                      <button type="button" onClick={copy} className="btn-outline text-xs py-1.5">
                        {copied ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <div className="p-5 sm:p-6 flex-1 min-h-0 overflow-hidden flex flex-col">
                      <MarkdownView content={item.output} className="flex-1 min-h-0 pr-1" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </main>
    </div>
  );
}

function formatDate(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, { year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  } catch {
    return iso;
  }
}

function formatKey(key: string) {
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase()).trim();
}

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, ApiError } from '@/lib/api';
import type { GenerationHistoryItem, HistoryMeta } from '@/lib/types';
import { Notice, Spinner } from './ui';

interface Props {
  refreshKey: number;
}

type Filter = 'all' | 'lyrics' | 'prompt';

export function HistoryPanel({ refreshKey }: Props) {
  const [items, setItems] = useState<GenerationHistoryItem[]>([]);
  const [meta, setMeta] = useState<HistoryMeta | null>(null);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<Filter>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);


  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    api
      .getHistory({ page, limit: 10, type: filter === 'all' ? undefined : filter })
      .then((res) => {
        if (cancelled) return;
        setItems(res.items || []);
        setMeta(res.meta || null);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : 'Could not load history.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page, filter, refreshKey]);

  // Reset to page 1 when filter changes
  const onFilter = (f: Filter) => {
    setFilter(f);
    setPage(1);
  };

  return (
    <div className="bg-surface border border-line rounded-xl shadow-card overflow-hidden flex flex-col flex-1 min-h-0">
      <div className="px-5 py-3 border-b border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div>
          <h3 className="text-sm font-medium text-ink">Generation history</h3>
          <p className="text-xs text-ink-4 mt-0.5">Everything you’ve generated, newest first.</p>
        </div>
        <div className="flex items-center gap-1 bg-bg border border-line rounded-lg p-1 self-start">
          {(['all', 'lyrics', 'prompt'] as const).map((f) => (
            <button
              key={f}
              onClick={() => onFilter(f)}
              className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
                filter === f ? 'bg-surface border border-line text-ink shadow-sm' : 'text-ink-3 hover:text-ink'
              }`}
            >
              {f === 'all' ? 'All' : f === 'lyrics' ? 'Lyrics' : 'Prompts'}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-5">
          <Notice tone="error">{error}</Notice>
        </div>
      )}

      {loading ? (
        <div className="p-8 flex-1 flex items-center justify-center gap-3 text-sm text-ink-3">
          <Spinner /> Loading history…
        </div>
      ) : items.length === 0 ? (
        <div className="p-8 flex-1 flex items-center justify-center text-center">
          <div>
          <div className="mx-auto mb-3 w-10 h-10 rounded-full bg-bg border border-line flex items-center justify-center text-ink-4">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M3 12a9 9 0 1 0 3-6.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <path d="M3 4v4h4M12 7v5l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <p className="text-sm text-ink-3">No generations yet</p>
          <p className="text-xs text-ink-4 mt-1">
            {filter === 'all'
              ? 'Generate some lyrics or a music prompt to see them here.'
              : `No ${filter} generations found.`}
          </p>
          </div>
        </div>
      ) : (
        <>
        <div className="hidden sm:grid grid-cols-[110px_1fr_180px_32px] gap-4 px-5 py-2.5 border-b border-line bg-bg/50 text-[11px] uppercase tracking-[0.14em] text-ink-4 shrink-0">
          <span>Type</span>
          <span>Title</span>
          <span>Date</span>
          <span></span>
        </div>
        <ul className="divide-y divide-line overflow-y-auto flex-1 min-h-0">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                href={`/history/${item.id}`}
                className="grid grid-cols-1 sm:grid-cols-[110px_1fr_180px_32px] items-center gap-2 sm:gap-4 px-5 py-3 hover:bg-bg/60 transition-colors group"
              >
                <div>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${
                    item.type === 'lyrics'
                      ? 'bg-accent-ghost text-accent border-[#D5E5DF]'
                      : 'bg-[#F5F1EB] text-ink-2 border-line'
                  }`}>
                    {item.type === 'lyrics' ? 'Lyrics' : 'Music prompt'}
                  </span>
                </div>
                <p className="text-sm text-ink truncate group-hover:text-accent transition-colors min-w-0">
                  {summarizeInputs(item)}
                </p>
                <span className="text-xs text-ink-4 whitespace-nowrap">{formatDate(item.createdAt)}</span>
                <span className="hidden sm:flex justify-end text-ink-4 group-hover:text-ink-2 transition-colors">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="m9 6 6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        </>
      )}

      <div className="px-5 py-3 border-t border-line flex items-center justify-between gap-3 shrink-0 bg-surface">
        <p className="text-xs text-ink-4">
          {meta ? `Page ${meta.page} of ${Math.max(1, meta.totalPages)} · ${meta.total} total` : '—'}
        </p>
        <div className="flex items-center gap-2">
          <button
            className="btn-outline text-xs py-1.5"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1 || loading}
          >
            Previous
          </button>
          <button
            className="btn-outline text-xs py-1.5"
            onClick={() => setPage((p) => (meta ? Math.min(meta.totalPages, p + 1) : p + 1))}
            disabled={!meta || page >= meta.totalPages || loading}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

function formatDate(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function formatKey(key: string) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
}

function summarizeInputs(item: GenerationHistoryItem): string {
  const i = item.inputs || {};
  if (item.type === 'lyrics') {
    const topic = i.topic ? String(i.topic) : 'Untitled';
    const bits = [i.genre, i.mood, i.language].filter(Boolean).map(String);
    return bits.length ? `${topic} · ${bits.join(', ')}` : topic;
  }
  const idea = i.idea ? String(i.idea) : 'Untitled';
  const bits = [i.genre, i.mood].filter(Boolean).map(String);
  return bits.length ? `${idea} · ${bits.join(', ')}` : idea;
}

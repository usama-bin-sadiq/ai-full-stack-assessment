'use client';

import { useEffect, useState } from 'react';
import type { User } from '@/lib/types';
import { LyricForm } from './lyric-form';
import { PromptForm } from './prompt-form';
import { HistoryPanel } from './history-panel';

type Tab = 'lyrics' | 'prompt' | 'history';

interface Props {
  user: User;
  onLogout: () => void;
  onCredits: (credits: number) => void;
}

const tabs: { id: Tab; label: string; desc: string; icon: React.ReactNode }[] = [
  {
    id: 'lyrics',
    label: 'Lyric generator',
    desc: 'Write song lyrics from an idea',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7l-5-5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
        <path d="M14 2v5h5M9 13h6M9 17h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    id: 'prompt',
    label: 'Music prompt',
    desc: 'Craft a detailed production prompt',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M9 18V5l10-2v13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="7" cy="18" r="2" stroke="currentColor" strokeWidth="1.5"/>
        <circle cx="17" cy="16" r="2" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    ),
  },
  {
    id: 'history',
    label: 'History',
    desc: 'Your previous generations',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M3 12a9 9 0 1 0 3-6.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M3 4v4h4M12 7v5l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
];

export function Studio({ user, onLogout, onCredits }: Props) {
  const [tab, setTab] = useState<Tab>('lyrics');
  const [historyKey, setHistoryKey] = useState(0);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const t = params.get('tab');
      if (t === 'lyrics' || t === 'prompt' || t === 'history') setTab(t);
    } catch {
      // ignore
    }
  }, []);

  const handleGenerated = (creditsRemaining: number) => {
    onCredits(creditsRemaining);
    setHistoryKey((k) => k + 1);
  };

  return (
    <div className="min-h-screen md:h-screen bg-bg flex flex-col md:flex-row md:overflow-hidden">
      {/* Sidebar */}
      <aside className="bg-sidebar text-white md:w-[260px] md:min-h-screen md:sticky md:top-0 md:flex md:flex-col shrink-0 border-b md:border-b-0 md:border-r border-line-dark">
        <div className="px-5 py-5 flex items-center justify-between md:block">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-white/10 text-[#A8CFC4]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M9 18V5l10-2v13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="7" cy="18" r="2" stroke="currentColor" strokeWidth="1.6"/>
                  <circle cx="17" cy="16" r="2" stroke="currentColor" strokeWidth="1.6"/>
                </svg>
              </span>
              <div>
                <p className="font-display text-lg leading-none tracking-tight">Muse</p>
                <p className="text-[11px] text-white/40 mt-0.5">Songwriting studio</p>
              </div>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="md:hidden text-xs text-white/50 hover:text-white px-2 py-1"
          >
            Log out
          </button>
        </div>

        <nav className="px-3 pb-3 md:pb-0 flex md:flex-col gap-1 overflow-x-auto md:overflow-visible">
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-sidebar-active text-white'
                    : 'text-white/60 hover:text-white hover:bg-sidebar-hover'
                }`}
              >
                <span className={active ? 'text-[#A8CFC4]' : 'text-white/40'}>{t.icon}</span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{t.label}</span>
                  <span className="hidden md:block text-[11px] text-white/35 mt-0.5">{t.desc}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="hidden md:flex mt-auto flex-col gap-4 p-4 border-t border-line-dark">
          <div className="rounded-lg bg-white/[0.04] border border-white/10 p-3.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] uppercase tracking-[0.16em] text-white/40">Credits</span>
              <span className="text-[11px] text-white/40">balance</span>
            </div>
            <div className="flex items-end gap-2">
              <span className="font-display text-3xl leading-none text-white">{user.credits}</span>
              <span className="text-xs text-white/40 mb-1">remaining</span>
            </div>
            <div className="mt-3 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#7FB5A3] rounded-full transition-all"
                style={{ width: `${Math.min(100, (user.credits / 50) * 100)}%` }}
              />
            </div>
            <p className="mt-2.5 text-[11px] text-white/35 leading-relaxed">
              Lyrics cost 5 credits. Music prompts cost 2.
            </p>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-white/70 truncate">{user.email}</p>
              <p className="text-[11px] text-white/35">Signed in</p>
            </div>
            <button
              onClick={onLogout}
              className="text-xs text-white/45 hover:text-white px-2 py-1.5 rounded hover:bg-white/5 transition-colors shrink-0"
            >
              Log out
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0 min-h-0 flex flex-col">
        <header className="px-5 sm:px-6 py-4 border-b border-line bg-surface/70 backdrop-blur-sm sticky top-0 z-10 shrink-0">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-baseline gap-3">
              <p className="text-[11px] uppercase tracking-[0.18em] text-ink-4">
                {tab === 'history' ? 'Your work' : 'Create'}
              </p>
              <h2 className="font-display text-2xl text-ink tracking-tight">
                {tabs.find((t) => t.id === tab)?.label}
              </h2>
            </div>
            <div className="md:hidden flex items-center gap-2 rounded-full border border-line bg-bg px-3 py-1.5">
              <span className="text-[11px] text-ink-4 uppercase tracking-wider">Credits</span>
              <span className="text-sm font-semibold text-ink">{user.credits}</span>
            </div>
          </div>
        </header>

        <div className={`px-5 sm:px-6 ${tab === 'history' ? 'py-4 flex-1 min-h-0 flex flex-col' : 'py-4 sm:py-5'}`}>
          {tab === 'lyrics' && (
            <LyricForm credits={user.credits} onGenerated={handleGenerated} />
          )}
          {tab === 'prompt' && (
            <PromptForm credits={user.credits} onGenerated={handleGenerated} />
          )}
          {tab === 'history' && <HistoryPanel refreshKey={historyKey} />}
        </div>
      </main>
    </div>
  );
}

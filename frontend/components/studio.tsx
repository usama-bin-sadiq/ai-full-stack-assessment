'use client';

import { useEffect, useState } from 'react';
import type { User } from '@/lib/types';
import { LyricForm } from './lyric-form';
import { PromptForm } from './prompt-form';
import { HistoryPanel } from './history-panel';
import { Sidebar, type Tab } from './sidebar';

interface Props {
  user: User;
  onLogout: () => void;
  onCredits: (credits: number) => void;
}

const tabMeta: Record<Tab, { label: string; section: string }> = {
  lyrics: { label: 'Lyric generator', section: 'Create' },
  prompt: { label: 'Music prompt', section: 'Create' },
  history: { label: 'History', section: 'Your work' },
};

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
      <Sidebar user={user} activeTab={tab} onTabChange={setTab} onLogout={onLogout} />

      <main className="flex-1 min-w-0 min-h-0 flex flex-col">
        <header className="px-5 sm:px-6 py-4 border-b border-line bg-surface/70 backdrop-blur-sm sticky top-0 z-10 shrink-0">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-baseline gap-3">
              <p className="text-[11px] uppercase tracking-[0.18em] text-ink-4">{tabMeta[tab].section}</p>
              <h2 className="font-display text-2xl text-ink tracking-tight">{tabMeta[tab].label}</h2>
            </div>
            <div className="md:hidden flex items-center gap-2 rounded-full border border-line bg-bg px-3 py-1.5">
              <span className="text-[11px] text-ink-4 uppercase tracking-wider">Credits</span>
              <span className="text-sm font-semibold text-ink">{user.credits}</span>
            </div>
          </div>
        </header>

        <div className={`px-5 sm:px-6 ${tab === 'history' ? 'py-4 flex-1 min-h-0 flex flex-col' : 'py-4 sm:py-5'}`}>
          {tab === 'lyrics' && <LyricForm credits={user.credits} onGenerated={handleGenerated} />}
          {tab === 'prompt' && <PromptForm credits={user.credits} onGenerated={handleGenerated} />}
          {tab === 'history' && <HistoryPanel refreshKey={historyKey} />}
        </div>
      </main>
    </div>
  );
}

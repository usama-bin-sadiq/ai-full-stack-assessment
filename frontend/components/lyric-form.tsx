'use client';

import { useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { COST_LYRICS, GENRES, MOODS, LANGUAGES } from '@/lib/constants';
import { Notice, Spinner } from './ui';
import { MarkdownView } from './markdown-view';

interface Props {
  credits: number;
  onGenerated: (creditsRemaining: number) => void;
}

export function LyricForm({ credits, onGenerated }: Props) {
  const [topic, setTopic] = useState('');
  const [genre, setGenre] = useState('Pop');
  const [mood, setMood] = useState('Happy');
  const [language, setLanguage] = useState('English');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const canAfford = credits >= COST_LYRICS;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.generateLyrics({ topic: topic.trim(), genre, mood, language });
      setOutput(res.output);
      onGenerated(res.creditsRemaining);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not generate lyrics. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(320px,400px)_minmax(0,1fr)] gap-5 items-start">
      <div className="min-w-0">
        <div className="bg-surface border border-line rounded-xl p-5 sm:p-6 shadow-card">
          <div className="mb-5">
            <p className="text-sm text-ink-2 leading-relaxed">
              Describe what the song is about, then pick a style. Muse will write a draft you can build on.
            </p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <label className="block">
              <span className="block text-sm text-ink-2 mb-1.5">Song topic or idea <span className="text-danger">*</span></span>
              <textarea
                className="input min-h-[120px] resize-y"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. A late-night drive after saying goodbye, city lights blurring past..."
                required
                maxLength={2000}
              />
              <span className="mt-1 block text-[11px] text-ink-4">{topic.length}/2000</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Genre">
                <select className="input" value={genre} onChange={(e) => setGenre(e.target.value)}>
                  {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </Field>
              <Field label="Mood">
                <select className="input" value={mood} onChange={(e) => setMood(e.target.value)}>
                  {MOODS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </Field>
            </div>

            <Field label="Language">
              <select className="input" value={language} onChange={(e) => setLanguage(e.target.value)}>
                {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </Field>

            {!canAfford && (
              <Notice tone="warn">
                You need {COST_LYRICS} credits to generate lyrics. You have {credits} credit{credits === 1 ? '' : 's'} left.
              </Notice>
            )}

            {error && <Notice tone="error">{error}</Notice>}

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-xs text-ink-4">Costs {COST_LYRICS} credits</span>
              <button type="submit" className="btn-primary min-w-[140px]" disabled={loading || !canAfford}>
                {loading ? <span className="inline-flex items-center gap-2"><Spinner light />Generating…</span> : 'Generate lyrics'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="min-w-0">
        <div className="bg-surface border border-line rounded-xl shadow-card min-h-[420px] lg:h-[calc(100vh-150px)] flex flex-col">
          <div className="px-5 py-4 border-b border-line flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-medium text-ink">Lyrics</h3>
              <p className="text-xs text-ink-4 mt-0.5">Your generated draft appears here.</p>
            </div>
            {output && (
              <button type="button" onClick={copy} className="btn-outline text-xs py-1.5">
                {copied ? 'Copied' : 'Copy'}
              </button>
            )}
          </div>
          <div className="p-5 sm:p-6 flex-1 min-h-0 flex flex-col">
            {loading ? (
              <div className="flex-1 min-h-[320px] flex flex-col items-center justify-center text-center gap-3">
                <span className="inline-block h-6 w-6 rounded-full border-2 border-line-strong border-t-accent animate-spin" />
                <div>
                  <p className="text-sm text-ink-2">Writing your lyrics…</p>
                  <p className="text-xs text-ink-4 mt-1">This usually takes a few seconds.</p>
                </div>
              </div>
            ) : output ? (
              <MarkdownView content={output} className="flex-1 min-h-0" />
            ) : (
              <div className="flex-1 min-h-[320px] flex items-center justify-center">
                <div className="text-center max-w-sm">
                  <div className="mx-auto mb-4 w-10 h-10 rounded-full bg-bg border border-line flex items-center justify-center text-ink-4">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <p className="text-sm text-ink-3">No lyrics yet</p>
                  <p className="text-xs text-ink-4 mt-1 leading-relaxed">
                    Fill in the idea on the left and hit generate. Your lyrics will show up here.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm text-ink-2 mb-1.5">{label}</span>
      {children}
    </label>
  );
}

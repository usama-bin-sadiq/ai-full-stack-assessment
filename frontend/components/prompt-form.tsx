'use client';

import { useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { COST_PROMPT, GENRES, MOODS, TEMPOS, VOCAL_STYLES } from '@/lib/constants';
import { Notice, Spinner } from './ui';
import { MarkdownView } from './markdown-view';

interface Props {
  credits: number;
  onGenerated: (creditsRemaining: number) => void;
}

export function PromptForm({ credits, onGenerated }: Props) {
  const [idea, setIdea] = useState('');
  const [genre, setGenre] = useState('Pop');
  const [mood, setMood] = useState('Energetic');
  const [instruments, setInstruments] = useState('');
  const [vocalStyle, setVocalStyle] = useState('Female');
  const [tempo, setTempo] = useState('Mid-tempo (90-110 BPM)');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const canAfford = credits >= COST_PROMPT;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.generatePrompt({
        idea: idea.trim(),
        genre,
        mood,
        instruments: instruments.trim(),
        vocalStyle,
        tempo,
      });
      setOutput(res.output);
      onGenerated(res.creditsRemaining);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not generate prompt. Please try again.');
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
              Describe the track you imagine. Muse will turn it into a detailed prompt you can paste into a music generator.
            </p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <label className="block">
              <span className="block text-sm text-ink-2 mb-1.5">Music idea <span className="text-danger">*</span></span>
              <textarea
                className="input min-h-[110px] resize-y"
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="e.g. A dreamy synth-pop track for a night city montage..."
                required
                maxLength={2000}
              />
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

            <label className="block">
              <span className="block text-sm text-ink-2 mb-1.5">Instruments <span className="text-danger">*</span></span>
              <input
                className="input"
                value={instruments}
                onChange={(e) => setInstruments(e.target.value)}
                placeholder="e.g. piano, warm synth pads, soft drums, bass"
                required
                maxLength={200}
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Vocal style">
                <select className="input" value={vocalStyle} onChange={(e) => setVocalStyle(e.target.value)}>
                  {VOCAL_STYLES.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </Field>
              <Field label="Tempo / energy">
                <select className="input" value={tempo} onChange={(e) => setTempo(e.target.value)}>
                  {TEMPOS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </Field>
            </div>

            {!canAfford && (
              <Notice tone="warn">
                You need {COST_PROMPT} credits to generate a music prompt. You have {credits} credit{credits === 1 ? '' : 's'} left.
              </Notice>
            )}

            {error && <Notice tone="error">{error}</Notice>}

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-xs text-ink-4">Costs {COST_PROMPT} credits</span>
              <button type="submit" className="btn-primary min-w-[160px]" disabled={loading || !canAfford}>
                {loading ? <span className="inline-flex items-center gap-2"><Spinner light />Generating…</span> : 'Generate prompt'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="min-w-0">
        <div className="bg-surface border border-line rounded-xl shadow-card min-h-[420px] lg:h-[calc(100vh-150px)] flex flex-col">
          <div className="px-5 py-4 border-b border-line flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-medium text-ink">Music prompt</h3>
              <p className="text-xs text-ink-4 mt-0.5">A ready-to-use prompt for an AI music generator.</p>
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
                  <p className="text-sm text-ink-2">Crafting your prompt…</p>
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
                      <path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <p className="text-sm text-ink-3">No prompt yet</p>
                  <p className="text-xs text-ink-4 mt-1 leading-relaxed">
                    Describe the track and choose the details. The generated prompt will appear here.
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

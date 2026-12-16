'use client';

import { useEffect } from 'react';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-lg text-center">
        <p className="text-[11px] uppercase tracking-[0.24em] text-ink-4 mb-4">Server error</p>
        <h1 className="font-display text-5xl sm:text-6xl text-ink tracking-tight">Something went wrong</h1>
        <p className="mt-4 text-sm text-ink-3 leading-relaxed max-w-md mx-auto">
          We hit an unexpected error while loading this page. Please try again, or head back to the studio.
        </p>
        {error?.digest && (
          <p className="mt-3 text-[11px] text-ink-4">Error reference: {error.digest}</p>
        )}
        <div className="mt-8 flex items-center justify-center gap-3">
          <button onClick={reset} className="btn-primary inline-flex items-center">
            Try again
          </button>
          <a href="/" className="btn-outline inline-flex items-center">
            Go to studio
          </a>
        </div>
        <div className="mt-10 mx-auto w-24 h-px bg-line" />
        <p className="mt-4 text-xs text-ink-4">If this keeps happening, the server may be temporarily unavailable (502/500).</p>
      </div>
    </div>
  );
}

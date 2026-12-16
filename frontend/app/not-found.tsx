import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-lg text-center">
        <p className="text-[11px] uppercase tracking-[0.24em] text-ink-4 mb-4">Error 404</p>
        <h1 className="font-display text-5xl sm:text-6xl text-ink tracking-tight">Page not found</h1>
        <p className="mt-4 text-sm text-ink-3 leading-relaxed max-w-md mx-auto">
          The page you’re looking for doesn’t exist, was moved, or the link is a little off key.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link href="/" className="btn-primary inline-flex items-center">
            Go to studio
          </Link>
          <Link href="/?tab=history" className="btn-outline inline-flex items-center">
            View history
          </Link>
        </div>
        <div className="mt-10 mx-auto w-24 h-px bg-line" />
        <p className="mt-4 text-xs text-ink-4">Muse — AI Songwriting Studio</p>
      </div>
    </div>
  );
}

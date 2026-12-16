'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'ui-sans-serif, system-ui, -apple-system, sans-serif', background: '#F9F8F6', color: '#111110' }}>
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div style={{ maxWidth: 480, textAlign: 'center' }}>
            <p style={{ fontSize: 11, letterSpacing: '0.24em', textTransform: 'uppercase', color: '#A0A09A', marginBottom: 16 }}>Server error</p>
            <h1 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 48, margin: 0, fontWeight: 400 }}>Something went wrong</h1>
            <p style={{ marginTop: 16, color: '#6E6E69', lineHeight: 1.6, fontSize: 14 }}>
              The app ran into an unexpected error. Please try again.
            </p>
            {error?.digest && <p style={{ marginTop: 12, fontSize: 11, color: '#A0A09A' }}>Reference: {error.digest}</p>}
            <div style={{ marginTop: 28, display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button onClick={reset} style={{ padding: '10px 16px', background: '#2F5D50', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 14 }}>
                Try again
              </button>
              <a href="/" style={{ padding: '10px 16px', border: '1px solid #E8E4DE', color: '#3A3A38', borderRadius: 6, textDecoration: 'none', fontSize: 14 }}>
                Go home
              </a>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}

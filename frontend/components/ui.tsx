import React from 'react';

export function Spinner({ light }: { light?: boolean }) {
  return (
    <span
      className={`inline-block h-4 w-4 rounded-full border-2 animate-spin ${
        light ? 'border-white/40 border-t-white' : 'border-line-strong border-t-accent'
      }`}
      aria-hidden="true"
    />
  );
}

export function Notice({
  tone,
  children,
}: {
  tone: 'error' | 'warn' | 'info';
  children: React.ReactNode;
}) {
  const styles = {
    error: 'border-[#ECDDD9] bg-danger-ghost text-danger',
    warn: 'border-[#EFE1C7] bg-[#FBF6EE] text-[#7A5A1A]',
    info: 'border-line bg-bg text-ink-3',
  }[tone];

  return (
    <div className={`rounded-md border px-3 py-2.5 text-sm leading-relaxed ${styles}`} role="alert">
      {children}
    </div>
  );
}

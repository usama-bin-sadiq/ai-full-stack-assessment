import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Muse — AI Songwriting Studio',
  description: 'Generate lyrics and music prompts with AI.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

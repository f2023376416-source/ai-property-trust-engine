import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Story Animation Studio',
  description: 'Create short animated stories from ideas',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.3)', padding: '1rem 2rem', display: 'flex', gap: '1rem' }}>
          <a href="/">Home</a>
          <a href="/projects">Projects</a>
        </nav>
        {children}
      </body>
    </html>
  );
}

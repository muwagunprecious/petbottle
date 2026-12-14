import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'The Bottle & The Book',
  description: 'A Slum Art Foundation comic campaign building PET-bottle schools across Nigeria.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

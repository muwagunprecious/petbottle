import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Slum Art Foundation · The Bottle & The Book Membership Platform',
  description:
    'Join the Slum Art Foundation creative movement led by Adetunwase Adenle — become a paid member, invite three friends, and unlock exclusive African stories and documentary cinema.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

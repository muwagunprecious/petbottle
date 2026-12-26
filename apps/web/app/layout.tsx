import type { Metadata } from 'next';
import { SlowPageReveal } from '@/components/SlowPageReveal';
import './globals.css';

export const metadata: Metadata = {
  title: 'Slum Art Foundation · The Bottle & The Book',
  description:
    'Join the Slum Art Foundation creative movement led by Adetunwase Adenle — become a member, invite three friends, and unlock African stories and documentaries.',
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
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body className="bg-white text-[#111111] font-sans antialiased">
        <SlowPageReveal />
        {children}
      </body>
    </html>
  );
}

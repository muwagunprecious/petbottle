import QRCode from 'qrcode';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { DonateClient } from './DonateClient';

export const metadata = {
  title: 'Donate — The Bottle & The Book',
  description: 'Support Slum Art Foundation PET-bottle schools across Nigeria with a direct donation.',
};

export default async function DonatePage() {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3001').replace(/\/$/, '');
  const defaultUrl = `${baseUrl}/donate`;
  const initialQrDataUrl = await QRCode.toDataURL(defaultUrl, {
    width: 512,
    margin: 2,
    color: { dark: '#171717', light: '#FFFFFF' },
  });

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <SiteHeader />
      <main className="container py-12 md:py-16">
        <p className="eyebrow text-amber">Slum Art Foundation</p>
        <h1 className="display mt-3 text-5xl md:text-7xl">DONATE TO THE MOVEMENT.</h1>
        <p className="mt-4 max-w-2xl leading-7 text-muted">
          Every contribution helps build sustainable PET-bottle classrooms across all 36 states of Nigeria. Give directly in seconds or share the QR code below.
        </p>
        <DonateClient initialQrDataUrl={initialQrDataUrl} defaultUrl={defaultUrl} />
      </main>
      <SiteFooter />
    </div>
  );
}

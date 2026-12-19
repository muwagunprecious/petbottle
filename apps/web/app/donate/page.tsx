import QRCode from 'qrcode';
import { BrandNav } from '@/components/BrandNav';
import { SiteFooter } from '@/components/landing/SiteFooter';
import { resolveAppUrl } from '@/lib/server-payments';
import { DonateClient } from './DonateClient';

export const metadata = {
  title: 'Donate · Slum Art Foundation',
  description: 'Support Slum Art Foundation PET-bottle schools across Nigeria with a direct donation.',
};

export default async function DonatePage() {
  const defaultUrl = `${resolveAppUrl()}/donate`;
  const initialQrDataUrl = await QRCode.toDataURL(defaultUrl, {
    width: 512,
    margin: 2,
    color: { dark: '#111111', light: '#FFFFFF' },
  });

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <BrandNav primaryHref="/register" primaryLabel="Join movement" />

      {/* Full-width photo-led hero matching homepage UI */}
      <section className="relative min-h-[340px] md:min-h-[400px] overflow-hidden bg-[#111111] text-white">
        <img
          src="/slumart-ui/pet-school-unveiling-1600.jpg"
          alt="Slum Art Foundation PET-bottle classroom unveiling"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/55" />

        <div className="relative container flex min-h-[340px] md:min-h-[400px] flex-col justify-center py-14">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#F5A000]">Slum Art Foundation</p>
            <h1 className="mt-2.5 text-[34px] leading-[42px] sm:text-[42px] sm:leading-[50px] font-bold text-white">
              Donate to build classrooms.
            </h1>
            <p className="mt-4 text-base leading-[28px] text-white/90">
              Every naira helps build sustainable PET-bottle schools for children across Nigeria.
            </p>
          </div>
        </div>
      </section>

      <main className="container py-12 md:py-16">
        <DonateClient initialQrDataUrl={initialQrDataUrl} defaultUrl={defaultUrl} />
      </main>

      <SiteFooter />
    </div>
  );
}

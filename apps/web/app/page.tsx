import { cachedPublic } from '@/lib/fast-cache';
import { BrandNav } from '@/components/BrandNav';
import { LandingHero } from '@/components/landing/LandingHero';
import { LandingSections } from '@/components/landing/LandingClient';
import { SiteFooter } from '@/components/landing/SiteFooter';
import { serviceClient } from '@/lib/server-payments';

export const revalidate = 60;

interface LandingConfig {
  heroHeadline: string;
  heroSubtext: string;
  heroImages: string[];
}

const DEFAULT_LANDING: LandingConfig = {
  heroHeadline: 'Every Child Deserves the Chance to Become Great',
  heroSubtext:
    "Through art, education and innovation, we're building brighter futures for every Nigerian child.",
  heroImages: [
    '/slumart-ui/pet-school-unveiling-1600.jpg',
    '/campaign/WhatsApp%20Image%202026-12-13%20at%208.52.57%20PM.jpeg',
    '/campaign/WhatsApp%20Image%202026-12-13%20at%208.53.38%20PM.jpeg',
  ],
};

export default async function HomePage() {
  const db = serviceClient();

  const siteCfg = await cachedPublic<LandingConfig>('public-site-content', 300, async () => {
    try {
      const { data } = await db
        .from('site_content')
        .select('value')
        .eq('key', 'landing')
        .maybeSingle();
      if (data?.value && typeof data.value === 'object') {
        const val = data.value as Partial<LandingConfig>;
        return {
          heroHeadline: val.heroHeadline || DEFAULT_LANDING.heroHeadline,
          heroSubtext: val.heroSubtext || DEFAULT_LANDING.heroSubtext,
          heroImages:
            Array.isArray(val.heroImages) && val.heroImages.length > 0
              ? val.heroImages
              : DEFAULT_LANDING.heroImages,
        };
      }
    } catch {
      // fallback cleanly
    }
    return DEFAULT_LANDING;
  });

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <BrandNav primaryHref="/donate" primaryLabel="Donate" />
      <LandingHero
        headline={siteCfg.heroHeadline}
        subtext={siteCfg.heroSubtext}
        images={siteCfg.heroImages}
      />
      <LandingSections />
      <SiteFooter />
    </div>
  );
}

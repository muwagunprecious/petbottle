import { cachedPublic } from '@/lib/fast-cache';
import { BrandNav } from '@/components/BrandNav';
import { LandingHero } from '@/components/landing/LandingHero';
import { LandingSections, type PublicContentPreviewItem } from '@/components/landing/LandingClient';
import { SiteFooter } from '@/components/landing/SiteFooter';
import { serviceClient } from '@/lib/server-payments';

export const revalidate = 60;

interface LandingConfig {
  heroHeadline: string;
  heroSubtext: string;
  heroImages: string[];
}

const DEFAULT_LANDING: LandingConfig = {
  heroHeadline: 'More than content.\nA movement you can be part of.',
  heroSubtext:
    'Join a creative movement built around stories, culture, sustainable education, and a community of people making a difference.',
  heroImages: [
    '/slumart-ui/pet-school-unveiling-1600.jpg',
    '/campaign/WhatsApp%20Image%202026-12-13%20at%208.52.57%20PM.jpeg',
    '/campaign/WhatsApp%20Image%202026-12-13%20at%208.53.38%20PM.jpeg',
  ],
};

export default async function HomePage() {
  const db = serviceClient();

  const [siteCfg, previewItems] = await Promise.all([
    cachedPublic<LandingConfig>('public-site-content', 300, async () => {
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
    }),
    cachedPublic<PublicContentPreviewItem[]>('public-content-preview', 60, async () => {
      try {
        const [{ data: cats }, { data: media }] = await Promise.all([
          db.from('content_categories').select('id, name'),
          db
            .from('media_content')
            .select('id, title, slug, description, content_type, thumbnail_url, duration_seconds, category_id')
            .eq('published', true)
            .order('featured', { ascending: false })
            .order('created_at', { ascending: false })
            .limit(6),
        ]);
        const catMap = new Map((cats ?? []).map((c) => [c.id, c.name]));
        return (media ?? []).map((m) => ({
          id: m.id,
          title: m.title,
          slug: m.slug,
          description: m.description,
          content_type: m.content_type,
          thumbnail_url: m.thumbnail_url,
          duration_seconds: m.duration_seconds,
          categoryName: catMap.get(m.category_id || '') || 'Featured',
        }));
      } catch {
        return [];
      }
    }),
  ]);

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <BrandNav primaryHref="/register" primaryLabel="Join movement" />
      <LandingHero
        headline={siteCfg.heroHeadline}
        subtext={siteCfg.heroSubtext}
        images={siteCfg.heroImages}
      />
      <LandingSections contentPreview={previewItems} />
      <SiteFooter />
    </div>
  );
}

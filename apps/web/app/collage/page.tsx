import { BrandNav } from '@/components/BrandNav';
import { CollageGlideSection } from '@/components/landing/CollageGlideSection';
import { SiteFooter } from '@/components/landing/SiteFooter';

export const metadata = {
  title: 'CNN #MyFreedomDay Collage Collection · Slum Art Foundation',
  description:
    'Explore handcrafted recycled-paper mosaic portraits of CNN anchors and reporters created by Slum Art Foundation youth.',
};

export default function CollagePage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111111]">
      <BrandNav primaryHref="/donate" primaryLabel="Donate" />
      <main className="flex-1">
        <CollageGlideSection />
      </main>
      <SiteFooter />
    </div>
  );
}

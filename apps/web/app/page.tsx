import { SlumArtNavbar } from '@/components/slumart/Navbar';
import { PetBottleSchool3D } from '@/components/slumart/PetBottleSchool3D';
import { BrandBanner } from '@/components/slumart/BrandBanner';
import { ComicRecordSection } from '@/components/slumart/ComicRecordSection';
import { ImpactBentoSection } from '@/components/slumart/ImpactBentoSection';
import { VehicleGallerySection } from '@/components/slumart/VehicleGallerySection';
import { GalleryWallSection } from '@/components/slumart/GalleryWallSection';
import { CnnCollageSection } from '@/components/slumart/CnnCollageSection';
import { CrowdFooter } from '@/components/slumart/CrowdFooter';

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[#090B12] text-white antialiased">
      <SlumArtNavbar />
      <main>
        <PetBottleSchool3D />
        <BrandBanner />
        <ComicRecordSection />
        <ImpactBentoSection />
        <VehicleGallerySection />
        <GalleryWallSection />
        <CnnCollageSection />
      </main>
      <CrowdFooter />
    </div>
  );
}

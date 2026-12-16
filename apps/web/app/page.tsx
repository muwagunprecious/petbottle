import { SlumArtNavbar } from '@/components/slumart/Navbar';
import { BrandBanner } from '@/components/slumart/BrandBanner';
import { ComicRecordSection } from '@/components/slumart/ComicRecordSection';
import { MentorshipSupportSection } from '@/components/slumart/MentorshipSupportSection';
import { ImpactBentoSection } from '@/components/slumart/ImpactBentoSection';
import { VehicleGallerySection } from '@/components/slumart/VehicleGallerySection';
import { GalleryWallSection } from '@/components/slumart/GalleryWallSection';
import { CnnCollageSection } from '@/components/slumart/CnnCollageSection';
import { PetBottleSchool3D } from '@/components/slumart/PetBottleSchool3D';
import { CrowdFooter } from '@/components/slumart/CrowdFooter';

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[#090B12] text-white antialiased">
      <SlumArtNavbar />
      <main>
        <BrandBanner />
        <ComicRecordSection />
        <MentorshipSupportSection />
        <ImpactBentoSection />
        <VehicleGallerySection />
        <GalleryWallSection />
        <CnnCollageSection />
        <PetBottleSchool3D />
      </main>
      <CrowdFooter />
    </div>
  );
}

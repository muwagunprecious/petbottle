import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BrandNav } from '@/components/BrandNav';
import { SiteFooter } from '@/components/landing/SiteFooter';

const sections: Record<string, { eyebrow: string; title: string; intro: string; img: string }> = {
  story: {
    eyebrow: 'The Story',
    title: 'From the streets of Lagos, a new story moves.',
    intro: 'Slum Art Foundation builds PET-bottle classrooms and shares African stories across Nigeria.',
    img: '/slumart-ui/pet-school-main.jpg',
  },
  comic: {
    eyebrow: 'The Anthology',
    title: 'A national story in every edition.',
    intro: 'Explore our flagship visual anthology created for members across Nigeria.',
    img: '/slumart-ui/comic-cover.jpg',
  },
  mission: {
    eyebrow: 'PET-Bottle Schools',
    title: 'A classroom built from possibility.',
    intro: 'We turn plastic bottles into safe schools across 36 states in Nigeria.',
    img: '/slumart-ui/pet-school-kids.jpg',
  },
  movement: {
    eyebrow: 'The Moving Campaign',
    title: 'Watch the movement cross Nigeria.',
    intro: 'Our moving PET-bottle vehicle takes art workshops into neighbourhoods.',
    img: '/campaign/WhatsApp%20Image%202026-12-13%20at%208.52.57%20PM.jpeg',
  },
  impact: {
    eyebrow: 'Verified Impact',
    title: 'Follow the work. Verify every milestone.',
    intro: 'Every membership payment and referral slot is verified cleanly on the server.',
    img: '/slumart-ui/pet-school-unveiling.jpg',
  },
  'referral-terms': {
    eyebrow: 'Referral Terms',
    title: 'Three paid friends activate your account.',
    intro: 'Only new friends who sign up through your link and complete the ₦1,000 fee count.',
    img: '/campaign/WhatsApp%20Image%202026-12-13%20at%208.53.39%20PM.jpeg',
  },
  privacy: {
    eyebrow: 'Privacy Policy',
    title: 'Your data protected by design.',
    intro: 'We only keep what is needed to verify your membership and deliver content safely.',
    img: '/slumart-ui/gallery/art-2.jpg',
  },
  terms: {
    eyebrow: 'Terms & Conditions',
    title: 'Simple membership rules.',
    intro: 'Pay ₦1,000 once and invite 3 paying friends to stream videos and join tasks.',
    img: '/slumart-ui/gallery/art-4.jpg',
  },
  'payment-policy': {
    eyebrow: 'Payment Policy',
    title: 'Safe Paystack Naira payments.',
    intro: 'Every ₦1,000 or ₦12,000 fee is confirmed with Paystack before unlocking referrals.',
    img: '/campaign/WhatsApp%20Image%202026-12-13%20at%208.52.58%20PM.jpeg',
  },
  'refund-policy': {
    eyebrow: 'Refund Policy',
    title: 'Fair refund reassessment.',
    intro: 'If a referred friend is refunded, invite one more paying friend to keep streaming active.',
    img: '/slumart-ui/gallery/art-5.jpg',
  },
  'community-guidelines': {
    eyebrow: 'Community Guidelines',
    title: 'Respectful creative space.',
    intro: 'Submit honest creative work and treat every community participant with respect.',
    img: '/slumart-ui/gallery/art-6.jpg',
  },
  contact: {
    eyebrow: 'Contact Us',
    title: 'Reach Slum Art Foundation.',
    intro: 'Email support@slumartfoundation.org or visit us in Lagos, Nigeria (RC 139169).',
    img: '/campaign/WhatsApp%20Image%202026-12-13%20at%208.53.38%20PM.jpeg',
  },
};

export function generateStaticParams() {
  return Object.keys(sections).map((section) => ({ section }));
}

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const data = sections[section];
  if (!data) notFound();

  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <BrandNav primaryHref="/register" primaryLabel="Join movement" />
      <main className="container py-14 md:py-20">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[8px] border border-[#e5e7eb] lg:grid-cols-12">
          <div className="aspect-[16/10] w-full bg-black lg:col-span-6">
            <img src={data.img} alt={data.title} className="h-full w-full object-cover" />
          </div>
          <div className="flex flex-col justify-center p-8 md:p-12 lg:col-span-6">
            <p className="text-sm font-medium text-[#F5A000]">{data.eyebrow}</p>
            <h1 className="mt-2 text-[31px] leading-[37px] font-bold text-[#111111]">
              {data.title}
            </h1>
            <p className="mt-4 text-base leading-[28px] text-[#525252]">{data.intro}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex min-w-[140px] min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-6 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
              >
                Become a member
              </Link>
              <Link
                href="/"
                className="inline-flex min-w-[114px] min-h-[44px] items-center justify-center rounded-[4px] border border-[#111111] px-6 text-sm text-[#111111] transition hover:bg-[#111111] hover:text-white"
              >
                Back home
              </Link>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

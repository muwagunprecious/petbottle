import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BrandNav } from '@/components/BrandNav';
import { SiteFooter } from '@/components/landing/SiteFooter';

const sections: Record<string, { eyebrow: string; title: string; intro: string; details: string[] }> = {
  story: {
    eyebrow: 'The Story',
    title: 'From the streets of Lagos, a new story moves.',
    intro:
      'The Bottle & The Book unites African visual storytelling, environmental action, and a community-powered creative movement led by Adetunwase Adenle.',
    details: [
      'Slum Art Foundation transforms creative talent and recycled PET-bottle infrastructure into lasting classrooms and educational storytelling across Nigeria.',
      'Your membership directly sustains digital filmmaking, graphic anthologies, and community creative programmes.',
    ],
  },
  comic: {
    eyebrow: 'The Anthology',
    title: 'A national story in every edition.',
    intro: 'Explore our flagship visual anthology created for readers and members across Nigeria.',
    details: [
      'Members gain access to behind-the-scenes production logs, films, and interactive creative briefs.',
    ],
  },
  mission: {
    eyebrow: 'PET-Bottle Schools',
    title: 'A classroom built from possibility.',
    intro:
      'Slum Art Foundation develops sustainable PET-bottle classrooms that transform plastic waste into durable learning infrastructure.',
    details: [
      'Operating out of Lagos with an active goal spanning 36 states in Nigeria.',
      'Every qualifying member helps amplify both educational construction and African creative media.',
    ],
  },
  movement: {
    eyebrow: 'The Moving Campaign',
    title: 'Watch the movement cross Nigeria.',
    intro:
      'Our moving PET-bottle vehicle brings live community workshops, murals, and storytelling showcases into neighbourhoods.',
    details: [
      'Active members receive creative task briefs aligned with community events and documentary releases.',
    ],
  },
  impact: {
    eyebrow: 'Verified Impact',
    title: 'Follow the work. Verify every milestone.',
    intro: 'All membership payments, referral verifications, and campaign milestones are persisted in audited PostgreSQL records.',
    details: ['No fabricated numbers or unverified transactions are counted in campaign reports.'],
  },
  'referral-terms': {
    eyebrow: 'Referral Terms',
    title: 'Three qualifying invitations to activate membership.',
    intro:
      'After verifying your initial ₦1,000 membership payment, you receive a unique referral code linked permanently to your account.',
    details: [
      'A referral counts ONLY when the referred individual registers through your link, creates a distinct account, and completes their own Paystack-verified ₦1,000 payment.',
      'Link clicks, unpaid signups, duplicate accounts, self-referrals, circular links, and refunded payments do not count.',
      'Attribution expires after 30 days if the invited user has not completed checkout.',
    ],
  },
  privacy: {
    eyebrow: 'Privacy Policy',
    title: 'Your data protected by design.',
    intro:
      'We collect only the account, payment reference, and creative submission information necessary to operate memberships securely.',
    details: [
      'Private member videos and task submission uploads are stored in private access-controlled buckets served via short-lived signed URLs.',
      'We never expose personal email addresses publicly or store raw card details on our servers.',
    ],
  },
  terms: {
    eyebrow: 'Terms & Conditions',
    title: 'Conditions of membership participation.',
    intro:
      'Participation requires accurate registration information, completion of the qualifying ₦1,000 payment, and three valid paid referrals for dashboard unlocking.',
    details: [
      'Protected films and digital content are licensed strictly for personal member streaming and may not be downloaded or redistributed.',
      'Fraudulent referral creation results in account suspension following administrator audit.',
    ],
  },
  'payment-policy': {
    eyebrow: 'Payment Policy',
    title: 'Server-verified NGN transactions.',
    intro: 'All initial membership payments (₦1,000 or optional ₦12,000 annual backing) are processed via Paystack in Nigerian Naira (NGN).',
    details: [
      'No membership status upgrades on frontend redirects alone — every transaction is confirmed server-side against Paystack APIs and HMAC-SHA512 webhooks.',
    ],
  },
  'refund-policy': {
    eyebrow: 'Refund Policy',
    title: 'Transparent refund and entitlement reassessment.',
    intro:
      'If a qualifying membership payment is refunded or disputed, the associated referral slot and dashboard entitlement are automatically reassessed.',
    details: [
      'Members whose qualifying referral count falls below three due to a referral refund return to referral-in-progress until replaced by another verified referral.',
    ],
  },
  'community-guidelines': {
    eyebrow: 'Community Guidelines',
    title: 'Respectful creative collaboration.',
    intro:
      'Slum Art Foundation fosters an encouraging creative community across all task submissions and campaign initiatives.',
    details: [
      'Submit original work in the Task Centre and do not upload harmful, misleading, or infringing files.',
    ],
  },
  contact: {
    eyebrow: 'Contact Us',
    title: 'Reach Slum Art Foundation.',
    intro: 'Questions about membership verification, referrals, or press partnerships in Nigeria and abroad?',
    details: [
      'Email our campaign team at support@slumartfoundation.org or visit our Lagos studio.',
      'Registered NGO: Slum Art Foundation (RC 139169), Lagos, Nigeria.',
    ],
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
      <main className="container py-16 md:py-24">
        <div className="max-w-3xl rounded-[8px] border border-[#e5e7eb] bg-white p-8 md:p-12">
          <p className="text-sm font-medium text-[#F5A000]">{data.eyebrow}</p>
          <h1 className="mt-3 text-[38px] leading-[46px] font-bold text-[#111111]">
            {data.title}
          </h1>
          <p className="mt-5 text-base leading-[32px] text-[#525252]">{data.intro}</p>

          <ul className="mt-8 space-y-3 border-t border-[#e5e7eb] pt-6 text-sm leading-6 text-[#111111]">
            {data.details.map((line, i) => (
              <li key={i}>• {line}</li>
            ))}
          </ul>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="inline-flex min-w-[140px] min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-6 text-sm font-medium text-[#111111] transition hover:bg-[#E09200]"
            >
              Become a member
            </Link>
            <Link
              href="/"
              className="inline-flex min-w-[114px] min-h-[44px] items-center justify-center rounded-[4px] border border-[#111111] px-6 text-sm font-normal text-[#111111] transition hover:bg-[#111111] hover:text-white"
            >
              Back home
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

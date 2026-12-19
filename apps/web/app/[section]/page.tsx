import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BrandNav } from '@/components/BrandNav';
import { SiteFooter } from '@/components/landing/SiteFooter';

const sections: Record<string, { eyebrow: string; title: string; intro: string; details: string[] }> = {
  story: {
    eyebrow: 'The Story',
    title: 'FROM THE STREETS OF LAGOS, A NEW STORY MOVES.',
    intro:
      'The Bottle & The Book unites African visual storytelling, environmental action, and a community-powered creative movement led by Adetunwase Adenle.',
    details: [
      'Slum Art Foundation transforms creative talent and recycled PET-bottle infrastructure into lasting classrooms and educational storytelling across Nigeria.',
      'Your membership directly sustains digital filmmaking, graphic anthologies, and community creative programmes.',
    ],
  },
  comic: {
    eyebrow: 'The Anthology',
    title: 'A NATIONAL STORY IN EVERY EDITION.',
    intro: 'Explore our flagship visual anthology created for readers and members across Nigeria.',
    details: [
      'Members gain access to behind-the-scenes production logs, films, and interactive creative briefs.',
    ],
  },
  mission: {
    eyebrow: 'PET-Bottle Schools',
    title: 'A CLASSROOM BUILT FROM POSSIBILITY.',
    intro:
      'Slum Art Foundation develops sustainable PET-bottle classrooms that transform plastic waste into durable learning infrastructure.',
    details: [
      'Operating out of Lagos with an active goal spanning 36 states in Nigeria.',
      'Every qualifying member helps amplify both educational construction and African creative media.',
    ],
  },
  movement: {
    eyebrow: 'The Moving Campaign',
    title: 'WATCH THE MOVEMENT CROSS NIGERIA.',
    intro:
      'Our moving PET-bottle vehicle brings live community workshops, murals, and storytelling showcases into neighbourhoods.',
    details: [
      'Active members receive creative task briefs aligned with community events and documentary releases.',
    ],
  },
  impact: {
    eyebrow: 'Verified Impact',
    title: 'FOLLOW THE WORK. VERIFY EVERY MILESTONE.',
    intro: 'All membership payments, referral verifications, and campaign milestones are persisted in audited PostgreSQL records.',
    details: ['No fabricated numbers or unverified transactions are counted in campaign reports.'],
  },
  'referral-terms': {
    eyebrow: 'Referral Terms',
    title: 'THREE QUALIFYING INVITATIONS TO ACTIVATE MEMBERSHIP.',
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
    title: 'YOUR DATA PROTECTED BY DESIGN.',
    intro:
      'We collect only the account, payment reference, and creative submission information necessary to operate memberships securely.',
    details: [
      'Private member videos and task submission uploads are stored in private access-controlled buckets served via short-lived signed URLs.',
      'We never expose personal email addresses publicly or store raw card details on our servers.',
    ],
  },
  terms: {
    eyebrow: 'Terms & Conditions',
    title: 'CONDITIONS OF MEMBERSHIP PARTICIPATION.',
    intro:
      'Participation requires accurate registration information, completion of the qualifying ₦1,000 payment, and three valid paid referrals for dashboard unlocking.',
    details: [
      'Protected films and digital content are licensed strictly for personal member streaming and may not be downloaded or redistributed.',
      'Fraudulent referral creation results in account suspension following administrator audit.',
    ],
  },
  'payment-policy': {
    eyebrow: 'Payment Policy',
    title: 'SERVER-VERIFIED NGN TRANSACTIONS.',
    intro: 'All initial membership payments (₦1,000 or optional ₦12,000 annual backing) are processed via Paystack in Nigerian Naira (NGN).',
    details: [
      'No membership status upgrades on frontend redirects alone — every transaction is confirmed server-side against Paystack APIs and HMAC-SHA512 webhooks.',
    ],
  },
  'refund-policy': {
    eyebrow: 'Refund Policy',
    title: 'TRANSPARENT REFUND & ENTITLEMENT REASSESSMENT.',
    intro:
      'If a qualifying membership payment is refunded or disputed, the associated referral slot and dashboard entitlement are automatically reassessed.',
    details: [
      'Members whose qualifying referral count falls below three due to a referral refund return to referral-in-progress until replaced by another verified referral.',
    ],
  },
  'community-guidelines': {
    eyebrow: 'Community Guidelines',
    title: 'RESPECTFUL CREATIVE COLLABORATION.',
    intro:
      'Slum Art Foundation fosters an encouraging creative community across all task submissions and campaign initiatives.',
    details: [
      'Submit original work in the Task Centre and do not upload harmful, misleading, or infringing files.',
    ],
  },
  contact: {
    eyebrow: 'Contact Us',
    title: 'REACH SLUM ART FOUNDATION.',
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
    <div className="min-h-screen bg-[#092C2F] text-white">
      <BrandNav primaryHref="/register" primaryLabel="Join the Movement" />
      <main className="container py-16 md:py-24">
        <div className="max-w-4xl rounded-3xl border border-white/10 bg-[#103F42] p-8 md:p-14">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#39E3C5]">
            {data.eyebrow}
          </span>
          <h1 className="mt-4 font-display text-3xl sm:text-5xl font-bold leading-tight text-white">
            {data.title}
          </h1>
          <p className="mt-5 text-base sm:text-lg leading-relaxed text-white/85">{data.intro}</p>

          <ul className="mt-8 space-y-3 border-t border-white/10 pt-6 text-sm leading-relaxed text-white/75">
            {data.details.map((line, i) => (
              <li key={i}>• {line}</li>
            ))}
          </ul>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="rounded-xl bg-[#09C9AC] px-6 py-3.5 text-sm font-bold text-[#092C2F] transition hover:bg-[#39E3C5]"
            >
              Become a Member
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-white/25 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-[#39E3C5] hover:text-[#39E3C5]"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

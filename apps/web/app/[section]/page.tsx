import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

const sections: Record<string, { eyebrow: string; title: string; intro: string }> = {
  story: { eyebrow: 'The story', title: 'FROM THE STREETS OF LAGOS, A NEW STORY MOVES.', intro: 'The Bottle & The Book began as a meeting point between African storytelling, environmental action and a community-led Guinness World Records campaign.' },
  comic: { eyebrow: 'The comic', title: 'A NATIONAL STORY IN EVERY ISSUE.', intro: 'Explore the first publication in a 12-month comic-book journey created for readers and supporters across Nigeria.' },
  mission: { eyebrow: 'PET-bottle schools', title: 'A CLASSROOM BUILT FROM POSSIBILITY.', intro: 'Slum Art Foundation develops sustainable PET-bottle school projects that transform collected plastic into enduring community infrastructure.' },
  movement: { eyebrow: 'The moving vehicle', title: 'WATCH THE MOVEMENT CROSS NIGERIA.', intro: 'The moving PET-bottle vehicle carries the campaign into neighbourhoods, public events and creative gatherings across the country.' },
  impact: { eyebrow: 'Verified impact', title: 'FOLLOW THE VALUE. TRACK THE WORK.', intro: 'Impact reports will publish actual verified funds, allocations and the measurable progress of school projects.' },
  privacy: { eyebrow: 'Privacy', title: 'YOUR INFORMATION, HANDLED RESPONSIBLY.', intro: 'We collect only the information needed to operate subscriptions, process payments securely and communicate about campaign activity.' },
  terms: { eyebrow: 'Terms', title: 'CONDITIONS OF PARTICIPATION.', intro: 'By using this platform, you agree to provide accurate account information and to follow the subscription and payment terms presented at checkout.' },
  'subscription-policy': { eyebrow: 'Subscription policy', title: 'A CLEAR 12-MONTH COMMITMENT.', intro: 'Subscriptions run for 12 monthly payments. You may cancel future charges, but completed and pending verified transactions remain part of your financial record.' },
};

export function generateStaticParams() { return Object.keys(sections).map((section) => ({ section })); }

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const data = sections[section];
  if (!data) notFound();
  return (
    <><SiteHeader /><main>
      <section className="container py-20">
        <p className="eyebrow">{data.eyebrow}</p>
        <h1 className="display mt-6 max-w-5xl text-[clamp(58px,9vw,112px)] leading-[.86]">{data.title}</h1>
        <p className="mt-8 max-w-2xl text-xl leading-8 text-muted">{data.intro}</p>
        <div className="mt-10 flex gap-3"><Link href="/subscribe" className="btn btn-primary">Support the movement</Link><Link href="/" className="btn">Back home</Link></div>
      </section>
      <section className="container pb-20"><div className="grid gap-px border border-ink bg-ink md:grid-cols-3">
        {[['01','Community','A campaign shaped by Nigerian people and neighbourhoods.'],['02','Creativity','Art and publishing used as tools for lasting public impact.'],['03','Infrastructure','Plastic collections translated into practical school projects.']].map(([num,title,copy]) => <article key={num} className="min-h-[260px] bg-canvas p-8"><p className="eyebrow text-amber">{num}</p><h2 className="display mt-14 text-4xl">{title}</h2><p className="mt-4 text-sm leading-6 text-muted">{copy}</p></article>)}
      </div></section>
    </main><SiteFooter /></>
  );
}

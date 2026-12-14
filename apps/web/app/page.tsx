import Image from 'next/image';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { JoinMovementModal } from '@/components/JoinMovementModal';

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="container grid min-h-[660px] items-center gap-10 py-16 lg:grid-cols-[1.05fr_.95fr]">
          <div>
            <p className="eyebrow mb-6">Slum Art Foundation · Nigeria</p>
            <h1 className="display max-w-[760px] text-[clamp(64px,9vw,126px)] leading-[.82]">A BOOK.<br />A BOTTLE.<br /><span className="text-amber">A WORLD RECORD.</span></h1>
            <p className="mt-8 max-w-xl text-lg leading-8 text-muted">A Guinness World Records comic-book campaign where recycled PET bottles become classrooms, stories reach families, and creativity moves across Nigeria.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <JoinMovementModal label="Join the Guinness World Record" />
              <Link href="/story" className="btn">Discover the story</Link>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -left-3 top-10 z-10 -rotate-6 border-2 border-ink bg-amber px-4 py-2 text-sm font-black">36 STATES · 1 MOVEMENT</div>
            <Image src="/campaign/WhatsApp Image 2026-12-13 at 8.53.39 PM.jpeg" alt="A founder standing beside the PET-bottle campaign vehicle artwork" width={900} height={1100} priority className="image-mask aspect-[4/5] w-full object-cover" />
          </div>
        </section>

        <div className="marquee bg-amber py-4">
          <div className="marquee-track">
            {Array.from({ length: 2 }).map((_, i) => <div key={i} className="flex shrink-0 items-center gap-7 px-4 text-sm font-black uppercase"><span>Read the story</span><span>●</span><span>Support the movement</span><span>●</span><span>Build PET-bottle schools</span><span>●</span><span>Break the record</span><span>●</span></div>)}
          </div>
        </div>

        <section className="container py-24">
          <div className="grid items-center gap-10 lg:grid-cols-[.95fr_1.05fr]">
            <div className="relative min-h-[520px] overflow-hidden border border-ink bg-ink">
              <Image
                src="/campaign/WhatsApp Image 2026-12-13 at 8.52.58 PM.jpeg"
                alt="PET-bottle campaign vehicle and community artwork"
                fill
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
              <p className="absolute bottom-4 left-4 border border-ink bg-amber px-4 py-3 text-xs font-black uppercase">Waste becomes opportunity</p>
            </div>
            <div>
              <p className="eyebrow">The mission</p>
              <h2 className="display mt-5 max-w-4xl text-[clamp(48px,7vw,88px)] leading-[.9]">TURN WASTE INTO<br /><span className="text-amber">A PLACE TO LEARN.</span></h2>
              <p className="mt-7 max-w-2xl text-xl leading-8 text-muted">The movement brings discarded plastic, African art and community participation into one tangible response: durable, bottle-built schools created for the communities that need them most.</p>
              <Link href="/mission" className="btn btn-primary mt-8">Explore the PET-bottle school mission</Link>
            </div>
          </div>
        </section>

        <section className="bg-ink text-white">
          <div className="container grid gap-12 py-20 lg:grid-cols-2">
            <div className="relative min-h-[500px]">
              <Image src="/campaign/WhatsApp Image 2026-12-13 at 8.53.38 PM.jpeg" alt="The moving PET-bottle campaign vehicle" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover image-mask" />
            </div>
            <div className="flex flex-col justify-center">
              <p className="eyebrow text-amber">The vehicle</p>
              <h2 className="display mt-5 text-[clamp(50px,7vw,84px)] leading-[.88]">THE MOVEMENT<br />MOVES WITH YOU.</h2>
              <p className="mt-7 max-w-lg leading-7 text-white/65">Follow the PET-bottle vehicle as it appears across communities, schools and major public moments throughout Nigeria.</p>
              <Link href="/movement" className="btn btn-primary mt-8 w-fit">View appearances</Link>
            </div>
          </div>
        </section>

        <section className="container py-24">
          <div className="flex items-end justify-between gap-6"><div><p className="eyebrow">The 12-month story</p><h2 className="display mt-4 text-6xl">CHOOSE YOUR ROLE.</h2></div><Link href="/subscribe" className="hidden text-sm font-black underline decoration-amber decoration-4 md:block">See all plans →</Link></div>
          <div className="mt-10 grid gap-px bg-ink border border-ink md:grid-cols-3">
            {[['Reader','₦1,000','One monthly contribution'],['Story Supporter','₦2,500','Deeper support for the story'],['Movement Patron','₦5,000','Champion the national movement']].map(([name, price, copy]) => (
              <article key={name} className="bg-canvas p-8 md:min-h-[300px]">
                <p className="text-xs font-black uppercase tracking-widest">12-month plan</p><h3 className="display mt-8 text-4xl">{name}</h3><p className="mt-4 text-4xl font-black">{price}<span className="text-base text-muted"> / month</span></p><p className="mt-5 text-sm text-muted">{copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="container pb-24">
          <div className="grid auto-rows-[260px] gap-3 md:grid-cols-12">
            <div className="relative overflow-hidden md:col-span-7 md:row-span-2"><Image src="/campaign/WhatsApp Image 2026-12-13 at 8.52.57 PM.jpeg" alt="Slum Art children gathered around the campaign" fill sizes="(max-width:768px) 100vw, 58vw" className="object-cover" /></div>
            <div className="relative overflow-hidden md:col-span-5"><Image src="/campaign/WhatsApp Image 2026-12-13 at 8.52.57 PM (1).jpeg" alt="PET-bottle vehicle and community campaign" fill sizes="(max-width:768px) 100vw, 42vw" className="object-cover" /></div>
            <div className="relative overflow-hidden md:col-span-5"><Image src="/campaign/WhatsApp Image 2026-12-13 at 8.52.57 PM (2).jpeg" alt="African children participating in the Slum Art movement" fill sizes="(max-width:768px) 100vw, 42vw" className="object-cover" /></div>
            <div className="relative overflow-hidden md:col-span-4"><Image src="/campaign/WhatsApp Image 2026-12-13 at 8.52.58 PM.jpeg" alt="The Bottle and the Book campaign vehicle" fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" /></div>
            <div className="relative overflow-hidden md:col-span-4"><Image src="/campaign/WhatsApp Image 2026-12-13 at 8.53.38 PM.jpeg" alt="Moving PET-bottle vehicle campaign artwork" fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" /></div>
            <div className="relative overflow-hidden md:col-span-4"><Image src="/campaign/WhatsApp Image 2026-12-13 at 8.53.39 PM (1).jpeg" alt="Community members supporting the PET-bottle school movement" fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" /></div>
          </div>
        </section>

        <section className="container py-24">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">360° campaign view</p>
              <h2 className="display mt-4 max-w-4xl text-[clamp(48px,7vw,88px)] leading-[.88]">EXPLORE THE<br /><span className="text-amber">MOVING VEHICLE.</span></h2>
            </div>
            <Link href="/point-cloud" className="btn btn-dark">Open full 3D studio</Link>
          </div>
          <div className="grid items-stretch border border-ink bg-ink lg:grid-cols-[.75fr_1.25fr]">
            <div className="relative min-h-[520px] overflow-hidden">
              <Image
                src="/campaign/WhatsApp Image 2026-12-13 at 8.52.58 PM.jpeg"
                alt="The Sustainable Creative Education campaign vehicle"
                fill
                sizes="(max-width: 1024px) 100vw, 38vw"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-ink/85 p-6 text-white backdrop-blur-sm">
                <p className="eyebrow text-amber">Rotatable point cloud</p>
                <p className="mt-2 max-w-md text-sm leading-6 text-white/70">Drag the 3D view to rotate, scroll to zoom, and use the controls to adjust depth, point size and clean framing.</p>
              </div>
            </div>
            <div className="min-h-[520px] overflow-hidden bg-[#F2EEE4]">
              <iframe
                src="/point-cloud?embed=1&auto=vehicle"
                title="Interactive 360 degree point cloud of the campaign vehicle"
                className="h-[520px] w-full border-0"
                loading="lazy"
              />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

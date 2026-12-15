import Image from 'next/image';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { JoinMovementModal } from '@/components/JoinMovementModal';
import { VehiclePointCloud } from '@/components/VehiclePointCloud';

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="relative flex min-h-[680px] items-center overflow-hidden bg-ink text-white lg:min-h-[760px]">
          <Image
            src="/campaign/WhatsApp Image 2026-12-13 at 8.53.39 PM.jpeg"
            alt="Adetunwase Adenle standing beside the PET-bottle campaign vehicle artwork"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_22%]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/65 to-ink/25" />
          <div className="container relative z-10 py-20">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <p className="eyebrow text-amber">Slum Art Foundation · Nigeria</p>
              <span className="border border-ink bg-amber px-3 py-1 text-xs font-black uppercase tracking-wider text-ink">36 STATES · 1 MOVEMENT</span>
            </div>
            <h1 className="display max-w-[780px] text-[clamp(58px,8.5vw,122px)] leading-[.84] text-white">
              A BOOK.<br />A BOTTLE.<br /><span className="text-amber">A WORLD RECORD.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-white/85">
              A Guinness World Records comic-book campaign where recycled PET bottles become classrooms, stories reach families, and creativity moves across Nigeria.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <JoinMovementModal label="Join the Guinness World Record" />
              <Link href="/story" className="btn border-white bg-white/10 text-white backdrop-blur-sm hover:bg-white hover:text-ink">
                Discover the story
              </Link>
            </div>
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
            <p className="max-w-md text-sm leading-6 text-muted">Drag to rotate the 3D point cloud of the PET-bottle campaign vehicle, scroll to zoom, or switch angles below.</p>
          </div>
          <VehiclePointCloud />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

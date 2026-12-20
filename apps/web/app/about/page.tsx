import Link from 'next/link';
import { BrandNav } from '@/components/BrandNav';
import { SiteFooter } from '@/components/landing/SiteFooter';

interface ProgramCard {
  name: string;
  desc: string;
  image: string;
  alt: string;
  imgPos?: string;
}

const OUR_PROJECTS: ProgramCard[] = [
  {
    name: '1. Slum Art',
    desc: 'A visual arts program that empowers children and young people through painting, drawing, sculpture, recycling art, and creative expression — using art for education, environmental awareness, and social change.',
    image: '/slumart-ui/about-pic/16.jpg',
    alt: 'Young girl painting a portrait during a Slum Art outdoor studio session',
  },
  {
    name: '2. Slum Music',
    desc: 'A music development program focused on discovering and nurturing musical talent in underserved communities through singing, songwriting, instruments, production, and joyful performance.',
    image: '/slumart-ui/about-pic/IMG_5060.jpeg',
    alt: 'Smiling Slum Art students gathered together under the PET-bottle school roof',
  },
  {
    name: '3. Slum Film',
    desc: 'A filmmaking program teaching young people visual storytelling, scriptwriting, directing, cinematography, acting, and editing so they can document their communities and amplify their voices.',
    image: '/slumart-ui/about-pic/15.jpg',
    alt: 'Slum Art young boy holding a #MyFreedomDay film campaign sign',
  },
  {
    name: '4. Slum Dance',
    desc: 'A dance and movement program helping young people build creativity, discipline, confidence, teamwork, and performance skills across contemporary and traditional choreography.',
    image: '/slumart-ui/steps/step-3.jpg',
    alt: 'Children running and celebrating movement together across the schoolyard',
  },
  {
    name: '5. Slum Photography',
    desc: 'Teaching young people how to capture and communicate powerful community stories through photography, visual framing, editing, and documentation from their own lens.',
    image: '/slumart-ui/foundation/lagos-freedom-collage.jpg',
    alt: 'Slum Art students standing before their large-scale recycled photography wall',
  },
  {
    name: '6. Slum Skate',
    desc: 'An urban sports program engaging youth in positive recreation, creativity, balance, discipline, teamwork, and physical confidence within safe community spaces.',
    image: '/slumart-ui/about-pic/IMG-20190309-WA0037.jpg',
    alt: 'Youth riding and pushing a handcrafted wooden wheel-board in the community',
  },
  {
    name: '7. Slum Poetry',
    desc: 'A writing and spoken-word platform giving children and young people the confidence and vocabulary to voice their dreams, lived stories, and hope.',
    image: '/slumart-ui/steps/step-2.jpg',
    alt: 'Young student in white hijab seated thoughtfully inside a Slum Art classroom',
  },
  {
    name: '8. Slum Fashion',
    desc: 'Introducing tailoring, styling, textiles, upcycling waste materials, and creative entrepreneurship so youth can turn pattern and craft into dignified livelihoods.',
    image: '/slumart-ui/about-pic/IMG_7452.jpeg',
    alt: 'Fashion mentor measuring a young student inside the Slum Art PET-bottle school',
  },
  {
    name: '9. Slum Animation',
    desc: 'Connecting artistic talent with character design, storyboarding, 2D/3D animation, and AI-powered digital tools for careers in the global animation industry.',
    image: '/slumart-ui/foundation/youth-collage-future.jpg',
    alt: 'Slum Art youth and creative mentors unveiling a bold original character artwork',
  },
  {
    name: '10. Slum Theatre',
    desc: 'Performing arts focused on acting, scriptwriting, stage production, public speaking, and leadership through authentic neighborhood theatre.',
    image: '/slumart-ui/about-pic/IMG_5059.jpeg',
    alt: 'Slum Art students laughing and performing atop the mobile PET-bottle classroom',
  },
  {
    name: '11. Slum Designs',
    desc: 'Graphic design, product design, branding, illustration, and creative problem-solving that turns youth imagination into useful visual and physical creations.',
    image: '/slumart-ui/about-pic/IMG_7455.jpeg',
    alt: 'Mentor pinning and shaping an Ankara garment design inside the PET-bottle classroom',
  },
  {
    name: '12. Slum Evangelism',
    desc: 'Community outreach spreading messages of hope, compassion, character, service, and positive transformation through storytelling, music, and practical care.',
    image: '/slumart-ui/about-pic/IMG_7471.jpeg',
    alt: 'Warm fitting and personal care moment inside the Slum Art PET-bottle school',
  },
  {
    name: '13. Slum Tech',
    desc: 'Coding, artificial intelligence, robotics, digital literacy, software development, and electronics bridging the digital divide for children in underserved communities.',
    image: '/slumart-ui/about-pic/IMG_7476.jpeg',
    alt: 'Inside the Slum Art PET-bottle classroom with students and instructor at a tech table',
  },
];

const SLUM_FACULTY: ProgramCard[] = [
  {
    name: '1. Food Clinic',
    desc: 'A community feeding initiative providing nutritious meals and fresh produce to children and families who struggle to access regular daily meals.',
    image: '/slumart-ui/about-pic/IMG-20190309-WA0035.jpg',
    alt: 'Community food distribution with fresh plantains and children gathered together',
  },
  {
    name: '2. Hair-Port',
    desc: 'Free and subsidized haircuts, braiding, and personal grooming that nurture dignity, self-confidence, and wellness for children and youth.',
    image: '/slumart-ui/steps/step-1.jpg',
    alt: 'Smiling young girl with freshly braided hair at Slum Art community day',
    imgPos: 'object-[50%_40%]',
  },
  {
    name: '3. Jollof Rice Party',
    desc: 'Joyful community gatherings built around shared meals, music, games, art, and warm fellowship for children, families, and volunteers.',
    image: '/slumart-ui/steps/step-4.jpg',
    alt: 'Three smiling young friends gathered with crayons during a community celebration',
    imgPos: 'object-center',
  },
  {
    name: '4. Art-surance',
    desc: 'Connecting original youth artworks created, sponsored, or collected directly to school meals, classrooms, art kits, and student care.',
    image: '/slumart-ui/pet-glide/pet-10.jpg',
    alt: 'Slum Art mentors and artists holding paintings outside the PET-bottle school',
  },
  {
    name: '5. Mentorship',
    desc: 'Pairing young people with caring mentors for steady guidance, encouragement, life decisions, and clear pathways toward school and creative careers.',
    image: '/slumart-ui/foundation/slumart-youth-smile.jpg',
    alt: 'Slum Art mentee wearing a shirt reading This Painting Has a Future So Do I',
  },
  {
    name: '6. Garri Fiesta',
    desc: 'A uniquely Nigerian cultural food festival celebrating community, storytelling, local flavor, games, and shared joy for every family.',
    image: '/slumart-ui/pet-school-kids.jpg',
    alt: 'Children laughing inside the bright Slum Art PET-bottle school classroom',
  },
];

export const metadata = {
  title: 'About Slum Art Foundation · Who We Are, Our Projects & Slum Faculty',
  description:
    'Discover Slum Art Foundation, Adetunwase Adenle, Our Projects, and Slum Faculty initiatives transforming underserved communities across Nigeria.',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <BrandNav primaryHref="/guiness-world-record" primaryLabel="Donate to Join" />

      {/* Editorial Split Hero (Kalypsia-inspired, Yellow / White / Black theme) */}
      <section className="relative overflow-hidden border-b border-[#E5E7EB] bg-white pt-10 pb-14 lg:pt-14 lg:pb-20">
        <div className="container grid items-center gap-10 lg:grid-cols-12">
          {/* Left Copy */}
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FEF3C7] px-3.5 py-1 text-xs font-bold uppercase tracking-[0.04em] text-[#92400E]">
              Slum Art Foundation
            </span>

            <h1 className="mt-4 text-[2.25rem] sm:text-[3rem] lg:text-[3.35rem] leading-[1.06] font-extrabold tracking-[-0.03em] text-[#111111]">
              Where every child can{' '}
              <span className="relative inline-block">
                <span className="relative z-10">dream, create,</span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-1 -z-0 h-3.5 -rotate-1 rounded-sm bg-[#F5A000]/80"
                />
              </span>{' '}
              and rise.
            </h1>

            <p className="mt-5 max-w-xl text-base sm:text-lg leading-[1.7] text-[#334155]">
              Transforming underserved communities through art, education, technology, and love.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/donate"
                className="inline-flex min-h-[48px] min-w-[148px] items-center justify-center rounded-md bg-[#111111] px-6 text-sm font-bold text-white transition hover:bg-[#F5A000] hover:text-[#111111]"
              >
                Donate now
              </Link>
              <a
                href="#our-projects"
                className="inline-flex min-h-[48px] items-center gap-2 px-3 text-sm font-bold text-[#111111] underline decoration-[#F5A000] decoration-2 underline-offset-4 hover:text-[#B45309]"
              >
                Explore Our Projects ↓
              </a>
            </div>
          </div>

          {/* Right Contoured Photo Composition + Stat Callout */}
          <div className="relative lg:col-span-6">
            {/* Subtle yellow brushstroke backdrop accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-6 -top-4 h-44 w-44 rounded-full bg-[#F5A000]/25 blur-2xl"
            />
            <div className="relative overflow-hidden rounded-[2rem] border-4 border-[#111111] bg-[#111111] shadow-[14px_14px_0px_#F5A000]">
              <img
                src="/slumart-ui/about-pic/IMG_5058.jpeg"
                alt="Slum Art children smiling on the mobile PET-bottle classroom"
                className="aspect-[4/3] sm:aspect-[5/4] w-full object-cover object-center"
              />
            </div>

            {/* Compact Editorial Stat Badge */}
            <div className="mt-5 flex items-center justify-end gap-3 sm:absolute sm:-bottom-5 sm:right-6 sm:mt-0 rounded-2xl border-2 border-[#111111] bg-white px-5 py-3 shadow-lg">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F5A000] text-lg font-black text-[#111111]">
                36
              </span>
              <div className="text-left leading-tight">
                <p className="text-xs font-extrabold uppercase tracking-[0.04em] text-[#111111]">
                  Nigerian States
                </p>
                <p className="text-[11px] font-medium text-[#475569]">
                  PET-bottle schools mission
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Impact Pillars Strip (inspired by Kalypsia 4-icon strip) */}
        <div className="container mt-14 lg:mt-18 grid grid-cols-2 gap-6 border-t border-[#E5E7EB] pt-10 md:grid-cols-4">
          <div className="space-y-1.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF3C7] text-sm font-black text-[#111111]">
              13
            </span>
            <h2 className="text-base font-bold text-[#111111]">Creative Projects</h2>
            <p className="text-xs leading-5 text-[#475569]">
              Art, film, tech, music, fashion &amp; skate studios for underserved youth.
            </p>
          </div>
          <div className="space-y-1.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#111111] text-sm font-black text-[#F5A000]">
              06
            </span>
            <h2 className="text-base font-bold text-[#111111]">Slum Faculty</h2>
            <p className="text-xs leading-5 text-[#475569]">
              Food Clinic, Hair-Port, mentorship &amp; dignified neighborhood care.
            </p>
          </div>
          <div className="space-y-1.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF3C7] text-sm font-black text-[#111111]">
              36
            </span>
            <h2 className="text-base font-bold text-[#111111]">Bottle Schools</h2>
            <p className="text-xs leading-5 text-[#475569]">
              Sustainable PET-bottle classrooms rising state by state across Nigeria.
            </p>
          </div>
          <div className="space-y-1.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#111111] text-sm font-black text-[#F5A000]">
              4×
            </span>
            <h2 className="text-base font-bold text-[#111111]">World Records</h2>
            <p className="text-xs leading-5 text-[#475569]">
              Proven creative leadership by Founder Adetunwase Adenle.
            </p>
          </div>
        </div>
      </section>

      {/* Who We Are & What We Do (Strictly ONE Image) */}
      <section className="border-b border-[#E5E7EB] bg-white py-16 md:py-24">
        <div className="container grid items-center gap-12 lg:grid-cols-12">
          {/* Single Image */}
          <div className="lg:col-span-5">
            <div className="relative">
              <div className="overflow-hidden rounded-2xl border-2 border-[#111111] bg-[#111111] shadow-[12px_12px_0px_#F5A000]">
                <img
                  src="/slumart-ui/about-pic/IMG_0556.jpeg"
                  alt="Smiling child inside the Slum Art PET-bottle school"
                  className="aspect-[4/5] w-full object-cover object-top"
                />
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <div>
              <span className="inline-block rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-bold uppercase tracking-[0.04em] text-[#92400E]">
                Who We Are
              </span>
              <h2 className="mt-3 text-[1.9rem] sm:text-[2.4rem] leading-[1.12] font-extrabold tracking-[-0.02em] text-[#111111]">
                What have we built with{' '}
                <span className="relative inline-block">
                  <span className="relative z-10">every gift?</span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0.5 -z-0 h-3 rounded-sm bg-[#F5A000]/80"
                  />
                </span>
              </h2>
              <p className="mt-4 text-base leading-7 text-[#334155]">
                Slum Art Foundation is a nonprofit organization dedicated to transforming underserved
                communities through art, education, technology, creativity, and community
                development. We believe talent exists in every community, regardless of economic
                circumstances, and that every child and young person deserves access to opportunities
                that help them discover their potential.
              </p>
            </div>

            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.05em] text-[#B45309]">
                What We Do
              </p>
              <p className="mt-1.5 text-base leading-7 text-[#334155]">
                We use creativity as a tool for education, empowerment, social change, and community
                development across visual arts, music, film, dance, photography, poetry, fashion,
                animation, theatre, design, technology, skateboarding, and mentorship — alongside
                Food Clinic, Hair-Port, Jollof Rice Party, Art-surance, Mentorship, and Garri Fiesta.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border-2 border-[#E5E7EB] bg-[#F8FAFC] p-5">
                <p className="text-xs font-extrabold uppercase tracking-[0.04em] text-[#B45309]">
                  Our Vision
                </p>
                <p className="mt-2 text-sm leading-6 font-medium text-[#111111]">
                  A world where every child, regardless of where they come from, can discover their
                  talent and create a meaningful future.
                </p>
              </div>
              <div className="rounded-xl border-2 border-[#E5E7EB] bg-[#F8FAFC] p-5">
                <p className="text-xs font-extrabold uppercase tracking-[0.04em] text-[#B45309]">
                  Our Mission
                </p>
                <p className="mt-2 text-sm leading-6 font-medium text-[#111111]">
                  Using art, education, and technology to empower underserved communities — starting
                  in Africa and reaching the world.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/donate"
                className="inline-flex min-h-[46px] items-center justify-center rounded-md bg-[#111111] px-6 text-sm font-bold text-white transition hover:bg-[#F5A000] hover:text-[#111111]"
              >
                Donate now
              </Link>
              <Link
                href="/guiness-world-record"
                className="inline-flex min-h-[46px] items-center justify-center rounded-md border-2 border-[#111111] px-6 text-sm font-bold text-[#111111] transition hover:bg-[#111111] hover:text-white"
              >
                Join the Movement
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Founder Bio */}
      <section className="border-b border-[#E5E7EB] bg-[#111111] py-16 md:py-20 text-white">
        <div className="container grid items-center gap-10 lg:grid-cols-12">
          <div className="overflow-hidden rounded-2xl border-2 border-[#F5A000]/60 lg:col-span-5">
            <img
              src="/campaign/WhatsApp%20Image%202026-12-13%20at%208.53.39%20PM%20(1).jpeg"
              alt="Adetunwase Adenle at Slum Art PET-bottle school"
              className="aspect-[4/4] w-full object-cover object-top"
            />
          </div>
          <div className="space-y-4 lg:col-span-7">
            <p className="text-sm font-bold uppercase tracking-[0.04em] text-[#F5A000]">
              Founder&apos;s Bio
            </p>
            <h2 className="text-[31px] leading-[37px] font-extrabold text-white">
              Adetunwase Adenle
            </h2>
            <p className="text-base leading-7 text-white/90">
              Adetunwase Adenle is a social entrepreneur, artist, innovator, and community development
              advocate passionate about using art, education, technology, and creativity to transform
              underserved communities.
            </p>
            <p className="text-base leading-7 text-white/80">
              He is the Founder of Slum Art Foundation and the visionary behind initiatives such as
              the Slum Art PET Bottle School. A four-time Guinness World Records holder, Adetunwase
              has dedicated his work to creating opportunities for children and young people to build
              brighter futures across Africa and underserved communities worldwide.
            </p>
          </div>
        </div>
      </section>

      {/* OUR PROJECTS (13 Creative & Skills Programs with photos + Donate buttons) */}
      <section id="our-projects" className="border-b border-[#E5E7EB] bg-white py-16 md:py-24">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="inline-block rounded-full bg-[#FEF3C7] px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.04em] text-[#92400E]">
                Our Projects
              </span>
              <h2 className="mt-3 text-[1.95rem] sm:text-[2.5rem] leading-[1.12] font-extrabold tracking-[-0.02em] text-[#111111]">
                Giving every child a{' '}
                <span className="relative inline-block">
                  <span className="relative z-10">voice and a craft.</span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0.5 -z-0 h-3 rounded-sm bg-[#F5A000]/80"
                  />
                </span>
              </h2>
            </div>

            <Link
              href="/donate"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#111111] px-6 text-xs font-bold text-white transition hover:bg-[#F5A000] hover:text-[#111111]"
            >
              Support All Projects →
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {OUR_PROJECTS.map((prog) => (
              <article
                key={prog.name}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white transition duration-200 hover:-translate-y-0.5 hover:border-[#111111] hover:shadow-[0_14px_30px_rgba(17,17,17,0.08)]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#111111]">
                  <img
                    src={prog.image}
                    alt={prog.alt}
                    className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-[#111111]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.04em] text-[#F5A000] backdrop-blur-sm">
                    Our Projects
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                  <div>
                    <h3 className="text-lg font-extrabold text-[#111111]">{prog.name}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#475569]">{prog.desc}</p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#F1F5F9]">
                    <Link
                      href={`/donate?project=${encodeURIComponent(prog.name)}`}
                      className="inline-flex min-h-[42px] w-full items-center justify-center rounded-lg bg-[#F5A000] px-4 text-xs font-extrabold uppercase tracking-[0.03em] text-[#111111] transition hover:bg-[#111111] hover:text-white"
                    >
                      Donate to this project
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SLUM FACULTY (6 Community & Impact Initiatives with photos + Donate buttons) */}
      <section id="slum-faculty" className="border-b border-[#E5E7EB] bg-[#F8FAFC] py-16 md:py-24">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="inline-block rounded-full bg-[#111111] px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.04em] text-[#F5A000]">
                Slum Faculty
              </span>
              <h2 className="mt-3 text-[1.95rem] sm:text-[2.5rem] leading-[1.12] font-extrabold tracking-[-0.02em] text-[#111111]">
                Food, dignity, warmth, and{' '}
                <span className="relative inline-block">
                  <span className="relative z-10">belonging.</span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0.5 -z-0 h-3 rounded-sm bg-[#F5A000]/80"
                  />
                </span>
              </h2>
            </div>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SLUM_FACULTY.map((init) => (
              <article
                key={init.name}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white transition duration-200 hover:-translate-y-0.5 hover:border-[#111111] hover:shadow-[0_14px_30px_rgba(17,17,17,0.08)]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#111111]">
                  <img
                    src={init.image}
                    alt={init.alt}
                    className={`h-full w-full object-cover ${init.imgPos || 'object-top'} transition-transform duration-300 group-hover:scale-105`}
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-[#F5A000] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.04em] text-[#111111]">
                    Slum Faculty
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                  <div>
                    <h3 className="text-lg font-extrabold text-[#111111]">{init.name}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#475569]">{init.desc}</p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#F1F5F9]">
                    <Link
                      href={`/donate?project=${encodeURIComponent(init.name)}`}
                      className="inline-flex min-h-[42px] w-full items-center justify-center rounded-lg bg-[#111111] px-4 text-xs font-extrabold uppercase tracking-[0.03em] text-white transition hover:bg-[#F5A000] hover:text-[#111111]"
                    >
                      Donate to this project
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Action Banner inspired by Kalypsia bottom CTA */}
      <section className="bg-white py-14 md:py-20">
        <div className="container">
          <div className="relative overflow-hidden rounded-3xl border-2 border-[#111111] bg-[#111111] px-6 py-12 sm:px-12 sm:py-16 text-center text-white">
            <img
              src="/slumart-ui/pet-school-unveiling-1600.jpg"
              alt="Slum Art school unveiling with community supporters"
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div className="relative mx-auto max-w-2xl">
              <span className="inline-block rounded-full bg-[#F5A000] px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.04em] text-[#111111]">
                36 PET-Bottle Schools Campaign
              </span>
              <h2 className="mt-4 text-[1.9rem] sm:text-[2.6rem] leading-[1.1] font-extrabold text-white">
                Join our action! Everyone can help.
              </h2>
              <p className="mt-3 text-base leading-7 text-white/85">
                Donate ₦1,000/month and invite 3 caring friends to help build safe PET-bottle classrooms
                for children across all 36 states of Nigeria.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/guiness-world-record"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-md bg-[#F5A000] px-7 text-sm font-extrabold text-[#111111] transition hover:bg-[#E09200]"
                >
                  Donate to Join →
                </Link>
                <Link
                  href="/donate"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-md border-2 border-white bg-transparent px-7 text-sm font-bold text-white transition hover:bg-white hover:text-[#111111]"
                >
                  Direct Gift
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

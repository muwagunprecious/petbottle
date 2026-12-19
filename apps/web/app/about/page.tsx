import Link from 'next/link';
import { BrandNav } from '@/components/BrandNav';
import { SiteFooter } from '@/components/landing/SiteFooter';

const CREATIVE_PROGRAMS = [
  {
    name: '1. Slum Art',
    desc: 'A visual arts program that empowers children and young people through painting, drawing, sculpture, recycling art, and creative expression. It uses art as a tool for education, environmental awareness, community development, and social change.',
  },
  {
    name: '2. Slum Music',
    desc: 'A music development program focused on discovering and nurturing musical talent in underserved communities. Participants explore singing, songwriting, instruments, music production, and performance while using music to tell stories and express their experiences.',
  },
  {
    name: '3. Slum Film',
    desc: 'A filmmaking program that teaches young people storytelling through film. Participants learn scriptwriting, directing, cinematography, acting, editing, and production while creating stories that document their communities and amplify their voices.',
  },
  {
    name: '4. Slum Dance',
    desc: 'A dance and movement program that helps young people develop creativity, discipline, confidence, teamwork, and performance skills across diverse styles and choreography.',
  },
  {
    name: '5. Slum Photography',
    desc: 'A photography program teaching young people how to capture and communicate stories through images using cameras and phones to showcase their communities from their own perspective.',
  },
  {
    name: '6. Slum Skate',
    desc: 'An urban sports program using skateboarding to engage young people in positive recreation, creativity, discipline, teamwork, and physical confidence.',
  },
  {
    name: '7. Slum Poetry',
    desc: 'A writing and spoken-word program giving young people a stage to express their dreams, stories, and voices on social issues.',
  },
  {
    name: '8. Slum Fashion',
    desc: 'A fashion and entrepreneurship program introducing fashion design, styling, textiles, upcycling waste materials, and creative business skills.',
  },
  {
    name: '9. Slum Animation',
    desc: 'A technology-driven creative program teaching animation, storytelling, character design, 2D/3D animation, and AI-powered creative tools.',
  },
  {
    name: '10. Slum Theatre',
    desc: 'A performing-arts program focused on acting, scriptwriting, stage production, and leadership through authentic community theatre.',
  },
  {
    name: '11. Slum Designs',
    desc: 'A creative design program covering graphic design, product design, branding, illustration, and visual problem-solving.',
  },
  {
    name: '12. Slum Evangelism',
    desc: 'A faith and community outreach program spreading messages of hope, compassion, character, service, and positive transformation through creative community gatherings.',
  },
  {
    name: '13. Slum Tech',
    desc: 'A technology and digital-skills program introducing coding, artificial intelligence, robotics, software development, and electronics to bridge the digital divide.',
  },
];

const COMMUNITY_INITIATIVES = [
  {
    name: '1. Food Clinic',
    desc: 'A community feeding initiative providing nutritious meals and food support to children and families who struggle to access regular meals.',
  },
  {
    name: '2. Hair-Port',
    desc: 'A community grooming and personal-care initiative offering free or subsidized haircuts and hairstyling to nurture dignity and confidence.',
  },
  {
    name: '3. Jollof Rice Party',
    desc: 'A community celebration built around food, music, art, games, and social connection bringing children, families, and volunteers together.',
  },
  {
    name: '4. Art-surance',
    desc: 'A creative giving initiative connecting artworks created, sold, or sponsored directly to classrooms, feeding, and youth development.',
  },
  {
    name: '5. Mentorship',
    desc: 'A personal and professional development initiative pairing young people with caring mentors who guide education and life choices.',
  },
  {
    name: '6. Garri Fiesta',
    desc: 'A joyful Nigerian community food and cultural gathering celebrating local culture through storytelling, music, art, and shared meals.',
  },
];

export const metadata = {
  title: 'About Slum Art Foundation · Who We Are & Programs',
  description:
    'Discover Slum Art Foundation, Adetunwase Adenle, our 13 creative youth programs, and 6 community initiatives transforming underserved communities.',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <BrandNav primaryHref="/join-movement" primaryLabel="Donate to Join" />

      {/* Photo Header */}
      <section className="relative min-h-[380px] md:min-h-[460px] overflow-hidden bg-[#111111] text-white">
        <img
          src="/campaign/WhatsApp%20Image%202026-12-13%20at%208.53.38%20PM.jpeg"
          alt="Slum Art Foundation community gathering"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/55" />
        <div className="relative container flex min-h-[380px] md:min-h-[460px] flex-col justify-center py-16">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#F5A000]">Slum Art Foundation</p>
            <h1 className="mt-2.5 text-[34px] leading-[42px] sm:text-[42px] sm:leading-[50px] font-bold text-white">
              Where every child can dream, create, and rise.
            </h1>
            <p className="mt-4 text-base leading-[28px] text-white/90">
              Transforming underserved communities through art, education, technology, and love.
            </p>
          </div>
        </div>
      </section>

      {/* Who We Are & What We Do */}
      <section className="border-b border-[#e5e7eb] py-16 md:py-20">
        <div className="container grid items-center gap-10 lg:grid-cols-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
            <div className="overflow-hidden rounded-[8px] border border-[#e5e7eb]">
              <img
                src="/slumart-ui/programs/community-1.jpg"
                alt="Children in waterfront community in Nigeria"
                className="aspect-[4/5] w-full object-cover object-top"
              />
            </div>
            <div className="overflow-hidden rounded-[8px] border border-[#e5e7eb]">
              <img
                src="/slumart-ui/pet-school-kids.jpg"
                alt="Children inside Slum Art PET-bottle school"
                className="aspect-[4/5] w-full object-cover object-top"
              />
            </div>
          </div>

          <div className="space-y-6 lg:col-span-6">
            <div>
              <p className="text-sm font-medium text-[#F5A000]">Who We Are</p>
              <p className="mt-2 text-base leading-7 text-[#525252]">
                Slum Art Foundation is a nonprofit organization dedicated to transforming underserved
                communities through art, education, technology, creativity, and community
                development. We believe talent exists in every community, regardless of economic
                circumstances, and that every child and young person deserves access to opportunities
                that help them discover their potential.
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-[#F5A000]">What We Do</p>
              <p className="mt-2 text-base leading-7 text-[#525252]">
                We use creativity as a tool for education, empowerment, social change, and community
                development across visual arts, music, film, dance, photography, poetry, fashion,
                animation, theatre, design, technology, skateboarding, and mentorship — alongside
                Food Clinic, Hair-Port, Jollof Rice Party, Art-surance, Mentorship, and Garri Fiesta.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[8px] border border-[#e5e7eb] bg-[#FAFAFA] p-5">
                <p className="text-xs font-bold uppercase text-[#F5A000]">Our Vision</p>
                <p className="mt-2 text-sm leading-6 text-[#111111]">
                  A world where every child, regardless of where they come from, can discover their
                  talent and create a meaningful future.
                </p>
              </div>
              <div className="rounded-[8px] border border-[#e5e7eb] bg-[#FAFAFA] p-5">
                <p className="text-xs font-bold uppercase text-[#F5A000]">Our Mission</p>
                <p className="mt-2 text-sm leading-6 text-[#111111]">
                  Using art, education, and technology to empower underserved communities — starting
                  in Africa and reaching the world.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Founder Bio */}
      <section className="border-b border-[#e5e7eb] bg-[#111111] py-16 md:py-20 text-white">
        <div className="container grid items-center gap-10 lg:grid-cols-12">
          <div className="overflow-hidden rounded-[8px] border border-white/15 lg:col-span-5">
            <img
              src="/campaign/WhatsApp%20Image%202026-12-13%20at%208.53.39%20PM%20(1).jpeg"
              alt="Adetunwase Adenle at Slum Art PET-bottle school"
              className="aspect-[4/4] w-full object-cover object-top"
            />
          </div>
          <div className="space-y-4 lg:col-span-7">
            <p className="text-sm font-medium text-[#F5A000]">Founder&apos;s Bio</p>
            <h2 className="text-[31px] leading-[37px] font-bold text-white">
              Adetunwase Adenle
            </h2>
            <p className="text-base leading-7 text-white/85">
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

      {/* 13 Creative & Skills Programs */}
      <section className="border-b border-[#e5e7eb] py-16 md:py-20">
        <div className="container">
          <p className="text-sm font-medium text-[#F5A000]">13 Creative &amp; Skills Programs</p>
          <h2 className="mt-2 text-[31px] leading-[37px] font-medium text-[#111111]">
            Giving every child a voice and a craft.
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CREATIVE_PROGRAMS.map((prog) => (
              <div
                key={prog.name}
                className="rounded-[8px] border border-[#e5e7eb] bg-white p-5"
              >
                <h3 className="text-base font-bold text-[#111111]">{prog.name}</h3>
                <p className="mt-2 text-sm leading-6 text-[#525252]">{prog.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6 Community & Impact Initiatives */}
      <section className="bg-[#FAFAFA] py-16 md:py-20">
        <div className="container">
          <p className="text-sm font-medium text-[#F5A000]">6 Community &amp; Impact Initiatives</p>
          <h2 className="mt-2 text-[31px] leading-[37px] font-medium text-[#111111]">
            Food, dignity, warmth, and belonging.
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {COMMUNITY_INITIATIVES.map((init) => (
              <div
                key={init.name}
                className="rounded-[8px] border border-[#e5e7eb] bg-white p-5"
              >
                <h3 className="text-base font-bold text-[#111111]">{init.name}</h3>
                <p className="mt-2 text-sm leading-6 text-[#525252]">{init.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-6 rounded-[8px] border border-[#e5e7eb] bg-[#F5A000] p-8 text-[#111111]">
            <div className="max-w-xl">
              <h3 className="text-2xl font-bold">Stand with Slum Art children today.</h3>
              <p className="mt-1 text-sm text-[#111111]/85">
                Donate ₦1,000/month and invite 3 caring friends to help build 36 PET-bottle schools across Nigeria.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/join-movement"
                className="inline-flex min-h-[48px] items-center justify-center rounded-[6px] bg-[#111111] px-6 text-sm font-bold text-white"
              >
                Donate to Join →
              </Link>
              <Link
                href="/donate"
                className="inline-flex min-h-[48px] items-center justify-center rounded-[6px] border border-[#111111] bg-white px-6 text-sm font-medium text-[#111111]"
              >
                Direct Gift
              </Link>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

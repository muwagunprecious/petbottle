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
  title: 'Our Projects · Slum Art Foundation Programs & Initiatives',
  description:
    'Explore Slum Art Foundation’s 13 Creative & Skills Programs and 6 Community & Impact Initiatives transforming underserved communities.',
};

export default function ProjectsPage() {
  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <BrandNav primaryHref="/guiness-world-record" primaryLabel="Donate to Join" />

      {/* Photo Header */}
      <section className="relative min-h-[340px] md:min-h-[420px] overflow-hidden bg-[#111111] text-white">
        <img
          src="/slumart-ui/pet-glide/pet-10.jpg"
          alt="Slum Art mentors, youth, and artists outside the PET-bottle school"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative container flex min-h-[340px] md:min-h-[420px] flex-col justify-center py-16">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#F5A000]">Our Projects</p>
            <h1 className="mt-2.5 text-[34px] leading-[42px] sm:text-[42px] sm:leading-[50px] font-bold text-white">
              Where creativity builds real pathways for youth.
            </h1>
            <p className="mt-4 text-base leading-[28px] text-white/90">
              Explore our 13 creative and technology programs alongside 6 community care initiatives.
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
                href="/guiness-world-record"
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

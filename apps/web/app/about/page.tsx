import { BrandNav } from '@/components/BrandNav';
import { SiteFooter } from '@/components/landing/SiteFooter';

export const metadata = {
  title: 'About Slum Art Foundation · Who We Are & Founder',
  description:
    'Discover Slum Art Foundation, our vision and mission, and Founder Adetunwase Adenle transforming underserved communities.',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <BrandNav primaryHref="/guiness-world-record" primaryLabel="Donate to Join" />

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

      <SiteFooter />
    </div>
  );
}

'use client';

import { useState, type FormEvent } from 'react';
import { BrandNav } from '@/components/BrandNav';

interface StorySlide {
  badge: string;
  heading: string;
  image: string;
  alt: string;
  imgPos?: string;
  paragraphs: Array<{ title?: string; body: string }>;
}

const VOLUNTEER_SLIDES: StorySlide[] = [
  {
    badge: 'Slide 1 of 5 · Welcome',
    heading: 'WELCOME TO THE MOVEMENT',
    image: '/slumart-ui/volunteers/slide-1.jpg',
    alt: 'Slum Art Foundation coordinator speaking with community volunteers',
    imgPos: 'object-[18%_20%]',
    paragraphs: [
      {
        body: 'Welcome to Slum Art Foundation! You are now part of a movement using creativity, technology, and storytelling to create a better future for children. We are working towards a Guinness World Records title for the largest comic book telling Nigerian stories. Through this project, we are also raising funds to build 36 PET bottle schools across Nigeria. This is more than a Guinness World Records attempt. It is an impact-driven project to help more children access education.',
      },
      {
        title: 'WHY DO WE NEED YOU?',
        body: 'We cannot do this alone. This project needs a loud voice, and everyone has a role to play. Your voice can spread the message. Your content can inspire action. Your consistency can help us reach more people. Our mission is simple: Build schools. Empower children. Create a better future.',
      },
    ],
  },
  {
    badge: 'Slide 2 of 5 · Impact',
    heading: 'WHAT WE ARE CURRENTLY DOING',
    image: '/slumart-ui/volunteers/slide-2.jpg',
    alt: 'Smiling Slum Art student holding art materials in front of painted handprints wall',
    paragraphs: [
      {
        body: "For over eight years, the Slum Art Foundation has been transforming underserved communities with creativity and hope. We built Nigeria's first PET bottle school, providing a safe, imaginative space for over 60 children to learn 100% free.",
      },
      {
        body: "We've trained thousands of young people in art and storytelling, turned waste into classrooms, honored global voices through projects like the CNN journalists collage initiative, and are now building Africa's first slum-based AI animation studio. With almost nothing, we've shown that imagination, art, and community spirit can unlock opportunity, dignity, and a future for children who need it most.",
      },
    ],
  },
  {
    badge: 'Slide 3 of 5 · Team',
    heading: 'WHO WE ARE',
    image: '/slumart-ui/volunteers/slide-3.jpg',
    alt: 'Portrait illustration of Slum Art Foundation founder Adetunwase Adenle',
    paragraphs: [
      {
        body: 'We are a team of young, patriotic Nigerians volunteering with the Slum Art Foundation, led by Adetunwase Adenle, a 4x Guinness World Record holder.',
      },
      {
        body: 'United by a shared belief in the power of creativity, we work to inspire and equip young people in underserved communities to unlock opportunities in the digital economy through art, storytelling, and AI-powered animation turning talent, imagination, and local stories into pathways for hope, dignity, and sustainable livelihoods.',
      },
    ],
  },
  {
    badge: 'Slide 4 of 5 · Vision 2026',
    heading: 'WHAT WE WANT TO DO',
    image: '/slumart-ui/volunteers/slide-4.jpg',
    alt: 'Three smiling Slum Art girls forming heart hands together',
    paragraphs: [
      {
        body: "In 2026, we are launching The Nigeria Story, a bold national movement to unite over one million Nigerians in setting a historic Guinness World Records project while documenting Nigeria's history through AI-powered animation and art.",
      },
      {
        body: 'Our mission is to train young people in AI creativity, inspire a new generation of patriotic storytellers, and build a vibrant community of Nigerians committed to positive change. Through this movement, we will also raise funds to support the education of children in underserved communities. Together, we are turning creativity into opportunity, history into inspiration, and collective action into a future every Nigerian can proudly help build.',
      },
    ],
  },
];

const THREE_DAY_PLAN = [
  {
    day: '1',
    title: 'UNDERSTANDING THE MISSION',
    items: [
      'Learn about Slum Art Foundation.',
      'Understand the 36 PET bottle schools project.',
      'Learn how to communicate our mission clearly.',
      'Understand the impact we want to create.',
    ],
  },
  {
    day: '2',
    title: 'CONTENT CREATION',
    items: [
      'Learn basic video editing with CapCut.',
      'Learn how to record clear videos.',
      'Understand simple social media management.',
      'Practise creating engaging content.',
    ],
  },
  {
    day: '3',
    title: 'PRACTICE AND PREPARATION',
    items: [
      'Learn how to use our shared CapCut project files.',
      'Practise recording your voice and video.',
      'Learn how to follow the approved script.',
      'Understand our posting schedule and tagging rules.',
    ],
  },
];

export default function VolunteersPage() {
  // 1..4 = Story slides, 5 = Your First Three Days, 6 = Form (Name -> Next -> Email -> Auto WhatsApp DM)
  const [step, setStep] = useState<number>(1);
  const [formSubStep, setFormSubStep] = useState<'name' | 'email' | 'done'>('name');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [newsletterOptIn, setNewsletterOptIn] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleNameNext(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    setFormSubStep('email');
  }

  async function handleEmailSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/volunteers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fullName.trim(),
          email: email.trim(),
          newsletterOptIn,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(json?.error || 'Could not submit volunteer form.');
      }

      const msg = `Hello Slum Art Foundation! My name is ${fullName.trim()} (${email.trim()}). I just completed the volunteer registration form and would love to join the WhatsApp group.`;
      const wa = `https://wa.me/2347052075263?text=${encodeURIComponent(msg)}`;
      setWhatsappUrl(wa);
      setFormSubStep('done');
      window.location.assign(wa);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const currentStory = step >= 1 && step <= 4 ? VOLUNTEER_SLIDES[step - 1] : null;
  const showSideNext = step <= 5;
  const showSideBack = step > 1 && !(step === 6 && formSubStep === 'done');

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111111]">
      <BrandNav primaryHref="/guiness-world-record" primaryLabel="Donate to Join" />

      {/* Near Full-Screen Frameless Stage Sized Comfortably Inside Viewport */}
      <main className="relative flex-1 w-full flex flex-col items-center justify-center py-4 sm:py-5 px-14 sm:px-20 lg:px-24 bg-white overflow-x-hidden">
        {/* Top Progress Bar for Volunteer Carousel */}
        {!(step === 6 && formSubStep === 'done') && (
          <div className="mb-3 sm:mb-4 w-full max-w-5xl mx-auto rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 sm:px-5 sm:py-2.5 shadow-sm shrink-0">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs font-bold text-[#111111]">
              <span>
                {step <= 4
                  ? VOLUNTEER_SLIDES[step - 1]?.badge
                  : step === 5
                  ? 'Slide 5 of 5 · First 3 Days'
                  : 'Step 6 of 6 · Volunteer Sign-Up'}
              </span>
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-1" aria-label="Volunteer steps">
                  {[1, 2, 3, 4, 5, 6].map((idx) => (
                    <span
                      key={idx}
                      className={`h-2 rounded-full transition-all ${
                        idx === step
                          ? 'w-5 bg-[#F5A000]'
                          : idx < step
                          ? 'w-2 bg-[#111111]'
                          : 'w-2 bg-[#CBD5E1]'
                      }`}
                    />
                  ))}
                </div>
                <span className="rounded-full bg-[#111111] px-2.5 py-0.5 text-[11px] font-extrabold text-[#F5A000]">
                  {Math.round((step / 6) * 100)}%
                </span>
              </div>
            </div>
            <div
              role="progressbar"
              aria-label="Volunteer onboarding progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round((step / 6) * 100)}
              className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]"
            >
              <div
                className="h-full rounded-full bg-[#F5A000] transition-all duration-300 ease-out"
                style={{ width: `${Math.round((step / 6) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Side Back Arrow */}
        {showSideBack && (
          <button
            type="button"
            onClick={() => {
              if (step === 6 && formSubStep === 'email') {
                setError('');
                setFormSubStep('name');
              } else {
                setStep((s) => Math.max(1, s - 1));
              }
            }}
            aria-label="Previous slide"
            className="fixed left-2.5 sm:left-5 top-1/2 -translate-y-1/2 z-40 flex h-11 w-11 sm:h-14 sm:w-14 items-center justify-center rounded-full border-2 border-[#F5A000] bg-[#111111] text-lg sm:text-2xl font-black text-[#F5A000] shadow-xl transition hover:scale-105 hover:bg-[#F5A000] hover:text-[#111111]"
          >
            ←
          </button>
        )}

        {/* Side Next Arrow */}
        {showSideNext && (
          <button
            type="button"
            onClick={() => {
              if (step === 5) {
                setStep(6);
                setFormSubStep('name');
              } else {
                setStep((s) => s + 1);
              }
            }}
            aria-label="Next slide"
            className="fixed right-2.5 sm:right-5 top-1/2 -translate-y-1/2 z-40 flex h-11 w-11 sm:h-14 sm:w-14 items-center justify-center rounded-full border-2 border-[#F5A000] bg-[#111111] text-lg sm:text-2xl font-black text-[#F5A000] shadow-xl transition hover:scale-105 hover:bg-[#F5A000] hover:text-[#111111]"
          >
            →
          </button>
        )}

        {/* SLIDES 1 - 4: Large Viewport-Fitted Frameless Layout (Text Left + Cropped Photo Right) */}
        {currentStory && (
          <div className="mx-auto grid w-full max-w-6xl md:grid-cols-12 md:h-[74vh] md:max-h-[660px] overflow-hidden bg-white">
            <div className="flex flex-col justify-center bg-white pr-4 sm:pr-10 py-6 text-[#111111] md:col-span-6">
              <div className="max-w-xl">
                <h1 className="text-[1.9rem] sm:text-[2.65rem] font-extrabold leading-[1.08] tracking-[-0.02em] text-[#111111]">
                  {currentStory.heading}
                </h1>
                <div className="mt-4 space-y-3.5 text-sm sm:text-base leading-[1.68] text-[#1E293B]">
                  {currentStory.paragraphs.map((p, idx) => (
                    <p key={idx}>
                      {p.title && (
                        <strong className="mr-1.5 font-extrabold text-[#111111]">
                          {p.title}
                        </strong>
                      )}
                      {p.body}
                    </p>
                  ))}
                </div>
              </div>
            </div>

            <div className="min-h-[300px] md:h-full bg-[#111111] md:col-span-6">
              <img
                src={currentStory.image}
                alt={currentStory.alt}
                className={`h-full w-full object-cover ${currentStory.imgPos || 'object-center'}`}
              />
            </div>
          </div>
        )}

        {/* SLIDE 5: YOUR FIRST THREE DAYS */}
        {step === 5 && (
          <div className="mx-auto flex w-full max-w-6xl flex-col justify-center bg-white py-2 text-[#111111] md:min-h-[72vh]">
            <div className="mx-auto w-full max-w-6xl">
              <h1 className="text-[2rem] sm:text-[2.75rem] font-extrabold leading-tight tracking-[-0.02em] text-[#111111]">
                YOUR FIRST THREE DAYS
              </h1>
              <p className="mt-2 text-base font-medium text-[#475569]">
                After onboarding, you will receive three days of training to prepare you for the project.
              </p>

              <div className="mt-8 grid gap-5 md:grid-cols-2">
                {THREE_DAY_PLAN.map((block) => (
                  <div
                    key={block.day}
                    className="overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#111111] text-white"
                  >
                    <div className="flex items-stretch h-full">
                      <div className="flex w-20 shrink-0 flex-col items-center justify-center bg-[#F5A000] px-2 py-5 text-center text-[#111111]">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider">
                          DAY
                        </span>
                        <span className="text-4xl font-black leading-none">{block.day}</span>
                      </div>
                      <div className="p-5">
                        <h2 className="text-sm font-extrabold uppercase tracking-[0.04em] text-[#F5A000]">
                          {block.title}
                        </h2>
                        <ul className="mt-2.5 space-y-1.5 text-sm leading-relaxed text-white/90">
                          {block.items.map((item) => (
                            <li key={item}>* {item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Cropped training photograph alongside Day 3 summary */}
                <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
                  <p className="text-sm sm:text-base font-semibold leading-6 text-[#111111]">
                    By the end of the training, you should be ready to create and share content
                    that supports our mission.
                  </p>
                  <img
                    src="/slumart-ui/volunteers/slide-5.jpg"
                    alt="Volunteer camera and storytelling team preparing field videos"
                    className="mt-4 h-36 w-full rounded-lg object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: Progressive Form (Name -> Next -> Email -> Auto WhatsApp DM Redirect) */}
        {step === 6 && (
          <div className="flex flex-1 items-center justify-center bg-white py-10 min-h-[65vh]">
            <div className="w-full max-w-md">
              {error && (
                <div className="mb-5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                  {error}
                </div>
              )}

              {formSubStep === 'name' && (
                <form key="vol-name-form" onSubmit={handleNameNext} className="space-y-5">
                  <div>
                    <span className="inline-block rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.04em] text-[#92400E]">
                      Step 1 of 2
                    </span>
                    <h1 className="mt-3 text-3xl font-extrabold text-[#111111]">
                      What is your name?
                    </h1>
                    <p className="mt-1.5 text-sm font-medium text-[#475569]">
                      Enter your full name to join Slum Art volunteers.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="vol-name" className="block text-sm font-bold text-[#111111]">
                      Full Name
                    </label>
                    <input
                      id="vol-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Adaeze Okafor"
                      className="mt-2 min-h-[48px] w-full rounded-xl border-2 border-[#CBD5E1] px-4 text-base text-[#111111] outline-none focus:border-[#111111]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex min-h-[50px] w-full items-center justify-center rounded-full bg-[#F5A000] px-6 text-base font-extrabold text-[#111111] transition hover:bg-[#E09200]"
                  >
                    Next →
                  </button>
                </form>
              )}

              {formSubStep === 'email' && (
                <form key="vol-email-form" onSubmit={handleEmailSubmit} className="space-y-5">
                  <div>
                    <span className="inline-block rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.04em] text-[#92400E]">
                      Step 2 of 2
                    </span>
                    <h1 className="mt-3 text-3xl font-extrabold text-[#111111]">
                      Enter your email address
                    </h1>
                    <p className="mt-1.5 text-sm font-medium text-[#475569]">
                      Hello <strong className="text-[#111111]">{fullName}</strong> — submit to connect on WhatsApp right away.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="vol-email" className="block text-sm font-bold text-[#111111]">
                      Email Address
                    </label>
                    <input
                      id="vol-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-2 min-h-[48px] w-full rounded-xl border-2 border-[#CBD5E1] px-4 text-base text-[#111111] outline-none focus:border-[#111111]"
                    />
                  </div>

                  <label className="flex items-start gap-3 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-3.5 text-sm font-medium text-[#111111] cursor-pointer hover:border-[#111111]">
                    <input
                      type="checkbox"
                      checked={newsletterOptIn}
                      onChange={(e) => setNewsletterOptIn(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#F5A000]"
                    />
                    <span>Sign me up for newsletters and campaign updates from Slum Art Foundation</span>
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[50px] w-full items-center justify-center rounded-full bg-[#111111] px-6 text-base font-extrabold text-white transition hover:bg-[#F5A000] hover:text-[#111111] disabled:opacity-60"
                  >
                    {submitting ? 'Submitting & Opening WhatsApp...' : 'Submit & Open WhatsApp →'}
                  </button>
                </form>
              )}

              {formSubStep === 'done' && (
                <div className="py-4 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF3C7] text-2xl font-black text-[#111111]">
                    ✓
                  </div>
                  <h1 className="mt-4 text-2xl font-extrabold text-[#111111]">
                    Thank You, {fullName}!
                  </h1>
                  <p className="mt-3 text-base leading-relaxed font-medium text-[#1E293B]">
                    Redirecting you to our WhatsApp DM (+234 705 207 5263)... We will also get back
                    to you via email ({email}) and add you to the volunteer WhatsApp group.
                  </p>

                  <div className="mt-7">
                    <a
                      href={whatsappUrl || 'https://wa.me/2347052075263'}
                      className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#16A34A] px-6 text-sm font-extrabold text-white transition hover:bg-[#15803D]"
                    >
                      Open WhatsApp DM (+234 705 207 5263) →
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

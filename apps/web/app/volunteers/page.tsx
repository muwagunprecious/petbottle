'use client';

import Link from 'next/link';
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
  // 1..4 = Story slides, 5 = Your First Three Days, 6 = Form (Name -> Next -> Email -> Done)
  const [step, setStep] = useState<number>(1);
  const [formSubStep, setFormSubStep] = useState<'name' | 'email' | 'done'>('name');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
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
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(json?.error || 'Could not submit volunteer form.');
      }
      setFormSubStep('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const currentStory = step >= 1 && step <= 4 ? VOLUNTEER_SLIDES[step - 1] : null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111111]">
      <BrandNav primaryHref="/guiness-world-record" primaryLabel="Donate to Join" />

      <main className="container py-8 md:py-12">
        <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_14px_40px_rgba(17,17,17,0.08)]">
          {/* Top Progress Header Strip */}
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#111111] px-5 py-3 text-white">
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[#F5A000]">
              {step <= 4
                ? VOLUNTEER_SLIDES[step - 1]?.badge
                : step === 5
                ? 'Slide 5 of 5 · 3-Day Onboarding'
                : formSubStep === 'done'
                ? 'Volunteer Application Confirmed'
                : 'Volunteer Sign-Up'}
            </span>
            <div className="flex items-center gap-1.5" aria-label="Volunteer steps">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <span
                  key={idx}
                  className={`h-2 rounded-full transition-all ${
                    idx === step
                      ? 'w-5 bg-[#F5A000]'
                      : idx < step
                      ? 'w-2 bg-[#F5A000]/55'
                      : 'w-2 bg-white/30'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* SLIDES 1 - 4: Text by the Left, Cropped Photo by the Right + Next button */}
          {currentStory && (
            <div>
              <div className="grid md:grid-cols-12">
                <div className="flex flex-col justify-center bg-white p-6 sm:p-8 text-[#111111] md:col-span-7">
                  <h1 className="text-2xl sm:text-[1.85rem] font-extrabold leading-[1.1] tracking-[-0.02em] text-[#111111]">
                    {currentStory.heading}
                  </h1>
                  <div className="mt-4 space-y-3 text-sm leading-[1.6] text-[#1E293B]">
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

                <div className="min-h-[260px] sm:min-h-[360px] bg-[#111111] md:col-span-5">
                  <img
                    src={currentStory.image}
                    alt={currentStory.alt}
                    className={`h-full w-full object-cover ${currentStory.imgPos || 'object-center'}`}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-white px-5 py-4">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.max(1, s - 1))}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#CBD5E1] px-5 text-xs font-semibold text-[#475569] hover:border-[#111111] hover:text-[#111111]"
                  >
                    ← Back
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={() => setStep((s) => s + 1)}
                  className="inline-flex min-w-[140px] min-h-[44px] items-center justify-center rounded-full bg-[#F5A000] px-6 text-sm font-bold text-[#111111] transition hover:bg-[#E09200]"
                >
                  Next →
                </button>
              </div>
            </div>
          )}

          {/* SLIDE 5: YOUR FIRST THREE DAYS */}
          {step === 5 && (
            <div>
              <div className="p-6 sm:p-8 bg-white text-[#111111]">
                <h1 className="text-2xl sm:text-[1.95rem] font-extrabold leading-tight tracking-[-0.02em] text-[#111111]">
                  YOUR FIRST THREE DAYS
                </h1>
                <p className="mt-1.5 text-sm font-medium text-[#475569]">
                  After onboarding, you will receive three days of training to prepare you for the project.
                </p>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  {THREE_DAY_PLAN.map((block) => (
                    <div
                      key={block.day}
                      className="overflow-hidden rounded-xl border border-[#CBD5E1] bg-[#111111] text-white"
                    >
                      <div className="flex items-stretch">
                        <div className="flex w-16 shrink-0 flex-col items-center justify-center bg-[#F5A000] px-2 py-4 text-center text-[#111111]">
                          <span className="text-[10px] font-extrabold uppercase tracking-wider">
                            DAY
                          </span>
                          <span className="text-3xl font-black leading-none">{block.day}</span>
                        </div>
                        <div className="p-4">
                          <h2 className="text-xs font-extrabold uppercase tracking-[0.04em] text-[#F5A000]">
                            {block.title}
                          </h2>
                          <ul className="mt-2 space-y-1 text-xs leading-relaxed text-white/90">
                            {block.items.map((item) => (
                              <li key={item}>* {item}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Cropped training photograph alongside Day 3 summary */}
                  <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                    <p className="text-xs sm:text-sm font-semibold leading-5 text-[#111111]">
                      By the end of the training, you should be ready to create and share content
                      that supports our mission.
                    </p>
                    <img
                      src="/slumart-ui/volunteers/slide-5.jpg"
                      alt="Volunteer camera and storytelling team preparing field videos"
                      className="mt-3 h-28 w-full rounded-lg object-cover object-top"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-white px-5 py-4">
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-[#CBD5E1] px-5 text-xs font-semibold text-[#475569] hover:border-[#111111] hover:text-[#111111]"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep(6);
                    setFormSubStep('name');
                  }}
                  className="inline-flex min-w-[168px] min-h-[46px] items-center justify-center rounded-full bg-[#F5A000] px-6 text-sm font-extrabold text-[#111111] transition hover:bg-[#E09200]"
                >
                  Next →
                </button>
              </div>
            </div>
          )}

          {/* STEP 6: Progressive Form (Name -> Next -> Email -> Thank You WhatsApp Group message) */}
          {step === 6 && (
            <div className="p-7 sm:p-10">
              {error && (
                <div className="mb-5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                  {error}
                </div>
              )}

              {formSubStep === 'name' && (
                <form onSubmit={handleNameNext} className="mx-auto max-w-md space-y-5">
                  <div>
                    <span className="inline-block rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.04em] text-[#92400E]">
                      Step 1 of 2
                    </span>
                    <h1 className="mt-3 text-2xl font-extrabold text-[#111111]">
                      What is your name?
                    </h1>
                    <p className="mt-1 text-sm font-medium text-[#475569]">
                      Enter your full name to register as a Slum Art volunteer.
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

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(5)}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-full border-2 border-[#CBD5E1] px-5 text-sm font-bold text-[#111111] hover:border-[#111111]"
                    >
                      ← Back
                    </button>
                    <button
                      type="submit"
                      className="inline-flex flex-1 min-h-[48px] items-center justify-center rounded-full bg-[#F5A000] px-6 text-sm font-extrabold text-[#111111] transition hover:bg-[#E09200]"
                    >
                      Next →
                    </button>
                  </div>
                </form>
              )}

              {formSubStep === 'email' && (
                <form onSubmit={handleEmailSubmit} className="mx-auto max-w-md space-y-5">
                  <div>
                    <span className="inline-block rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.04em] text-[#92400E]">
                      Step 2 of 2
                    </span>
                    <h1 className="mt-3 text-2xl font-extrabold text-[#111111]">
                      Enter your email address
                    </h1>
                    <p className="mt-1 text-sm font-medium text-[#475569]">
                      Hello <strong className="text-[#111111]">{fullName}</strong> — where can we reach
                      you?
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

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => {
                        setError('');
                        setFormSubStep('name');
                      }}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-full border-2 border-[#CBD5E1] px-5 text-sm font-bold text-[#111111] hover:border-[#111111]"
                    >
                      ← Back
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex flex-1 min-h-[48px] items-center justify-center rounded-full bg-[#111111] px-6 text-sm font-extrabold text-white transition hover:bg-[#F5A000] hover:text-[#111111] disabled:opacity-60"
                    >
                      {submitting ? 'Submitting...' : 'Submit Application'}
                    </button>
                  </div>
                </form>
              )}

              {formSubStep === 'done' && (
                <div className="mx-auto max-w-md py-4 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF3C7] text-2xl font-black text-[#111111]">
                    ✓
                  </div>
                  <h1 className="mt-4 text-2xl font-extrabold text-[#111111]">
                    Thank You, {fullName}!
                  </h1>
                  <p className="mt-3 text-base leading-relaxed font-medium text-[#1E293B]">
                    Thank you for signing up as a volunteer! We will get back to you via email ({email})
                    and you will be added to the WhatsApp group.
                  </p>

                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <Link
                      href="/"
                      className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#F5A000] px-6 text-sm font-extrabold text-[#111111] transition hover:bg-[#E09200]"
                    >
                      Back to Home
                    </Link>
                    <Link
                      href="/about"
                      className="inline-flex min-h-[46px] items-center justify-center rounded-full border-2 border-[#CBD5E1] px-6 text-sm font-bold text-[#111111] hover:border-[#111111]"
                    >
                      Explore About Us
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

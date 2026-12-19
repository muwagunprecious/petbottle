'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { BrandNav } from '@/components/BrandNav';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const nextPath = params.get('next');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setError(json?.error || 'Sign in failed. Please check your credentials.');
        return;
      }
      const target =
        nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//')
          ? nextPath
          : json?.redirectTo || '/dashboard';
      router.push(target);
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#092C2F] text-white">
      <BrandNav primaryHref="/register" primaryLabel="Join the Movement" />
      <main className="container py-12 md:py-20">
        <div className="mx-auto grid max-w-5xl gap-8 overflow-hidden rounded-2xl border border-white/10 bg-[#103F42] lg:grid-cols-12">
          <div className="flex flex-col justify-between bg-[#092C2F] p-8 md:p-10 lg:col-span-5">
            <div>
              <span className="inline-block rounded-full bg-[#09C9AC]/15 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#39E3C5]">
                Member Sign In
              </span>
              <h1 className="mt-4 font-display text-3xl font-bold leading-tight text-white">
                Welcome back to Slum Art Foundation.
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-white/75">
                Log in to check your referral activation progress, access your streaming content
                library, or manage creative campaign tasks.
              </p>
            </div>
            <div className="mt-8 rounded-xl border border-white/10 bg-[#103F42]/60 p-4 text-xs text-white/75">
              <p className="font-mono uppercase tracking-wider text-[#39E3C5]">Activation Reminder</p>
              <p className="mt-1.5 leading-relaxed">
                Dashboard streaming unlocks automatically once your ₦1,000 initial payment and
                three paying referrals are verified.
              </p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="p-8 md:p-10 lg:col-span-7 bg-[#F7F7F2] text-[#171B1B]">
            <h2 className="font-display text-2xl font-bold">Sign in to your account</h2>
            <p className="mt-1 text-sm text-[#5D6B6C]">
              New to the movement?{' '}
              <Link href="/register" className="font-semibold text-[#103F42] underline underline-offset-4">
                Create a membership account
              </Link>
            </p>

            {error && (
              <div className="mt-5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                {error}
              </div>
            )}

            <div className="mt-6 space-y-4">
              <div>
                <label htmlFor="email" className="block text-xs font-mono uppercase tracking-wider text-[#103F42]">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-xl border border-[#103F42]/20 bg-white px-4 py-3 text-sm text-[#171B1B] outline-none focus:border-[#09C9AC] focus:ring-2 focus:ring-[#09C9AC]/25"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-xs font-mono uppercase tracking-wider text-[#103F42]">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 w-full rounded-xl border border-[#103F42]/20 bg-white px-4 py-3 text-sm text-[#171B1B] outline-none focus:border-[#09C9AC] focus:ring-2 focus:ring-[#09C9AC]/25"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-7 w-full rounded-xl bg-[#09C9AC] px-6 py-3.5 text-sm font-bold text-[#092C2F] transition hover:bg-[#39E3C5] disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In & Continue'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#092C2F]" />}>
      <LoginForm />
    </Suspense>
  );
}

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
    <div className="min-h-screen bg-white text-[#111111]">
      <BrandNav primaryHref="/register" primaryLabel="Join movement" />
      <main className="container py-14 md:py-20">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[8px] border border-[#e5e7eb] lg:grid-cols-12">
          <div className="flex flex-col justify-between bg-[#111111] p-8 md:p-10 text-white lg:col-span-5">
            <div>
              <p className="text-sm font-medium text-[#F5A000]">Member sign in</p>
              <h1 className="mt-3 text-[31px] leading-[37px] font-medium text-white">
                Welcome back to Slum Art Foundation.
              </h1>
              <p className="mt-4 text-sm leading-6 text-white/75">
                Log in to check your referral activation progress, access your streaming content
                library, or manage creative campaign tasks.
              </p>
            </div>
            <div className="mt-8 rounded-[8px] border border-white/15 bg-[#171717] p-4 text-xs text-white/75">
              <p className="font-medium text-[#F5A000]">Activation reminder</p>
              <p className="mt-1.5 leading-5">
                Member cinema unlocks automatically once your ₦1,000 initial payment and three
                paying referrals are verified.
              </p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="bg-white p-8 md:p-10 text-[#111111] lg:col-span-7">
            <h2 className="text-[25px] leading-[30px] font-medium">Sign in to your account</h2>
            <p className="mt-1.5 text-sm text-[#525252]">
              New to the movement?{' '}
              <Link href="/register" className="font-medium text-[#111111] underline underline-offset-4">
                Create a membership account
              </Link>
            </p>

            {error && (
              <div className="mt-5 rounded-[8px] border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                {error}
              </div>
            )}

            <div className="mt-6 space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-normal text-[#111111]">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-[6px] border border-[#e5e7eb] bg-white px-4 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-normal text-[#111111]">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 w-full rounded-[6px] border border-[#e5e7eb] bg-white px-4 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-7 inline-flex w-full min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-6 text-sm font-medium text-[#111111] transition hover:bg-[#E09200] disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign in and continue'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <LoginForm />
    </Suspense>
  );
}

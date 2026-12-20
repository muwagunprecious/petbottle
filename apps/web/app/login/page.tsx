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
  const [showPass, setShowPass] = useState(false);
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
        setError(json?.error || 'Incorrect email or password.');
        return;
      }
      const target =
        nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//')
          ? nextPath
          : json?.redirectTo || '/slumfilms';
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
      <main className="container py-12 md:py-16">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[8px] border border-[#e5e7eb] lg:grid-cols-12">
          <div className="flex flex-col justify-between bg-[#111111] text-white lg:col-span-5">
            <div className="aspect-[16/11] w-full bg-black">
              <img
                src="/campaign/WhatsApp%20Image%202026-12-13%20at%208.53.38%20PM.jpeg"
                alt="Slum Art Foundation community"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-7">
              <p className="text-sm font-medium text-[#F5A000]">Welcome back</p>
              <h1 className="mt-2 text-[28px] leading-[34px] font-bold text-white">
                Open your member account.
              </h1>
              <p className="mt-2 text-sm text-white/80">
                Sign in to invite friends or stream movies.
              </p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="bg-white p-8 md:p-10 text-[#111111] lg:col-span-7">
            <h2 className="text-[25px] leading-[30px] font-medium">Sign in</h2>
            <p className="mt-1.5 text-sm text-[#525252]">
              New here?{' '}
              <Link href="/register" className="font-medium text-[#111111] underline underline-offset-4">
                Register in 2 minutes
              </Link>
            </p>

            {error && (
              <div className="mt-5 rounded-[8px] border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                {error}
              </div>
            )}

            <div className="mt-6 space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-[#111111]">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 min-h-[48px] w-full rounded-[6px] border border-[#e5e7eb] bg-white px-4 text-base outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-[#111111]">
                  Password
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="password"
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="min-h-[48px] w-full rounded-[6px] border border-[#e5e7eb] bg-white px-4 text-base outline-none focus:border-[#111111]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="min-h-[48px] shrink-0 rounded-[6px] border border-[#e5e7eb] px-4 text-xs font-medium text-[#111111]"
                  >
                    {showPass ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-7 inline-flex w-full min-h-[52px] items-center justify-center rounded-[6px] bg-[#F5A000] px-6 text-base font-bold text-[#111111] transition hover:bg-[#E09200] disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign in →'}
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

import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';

export default function RegisterPage() {
  return <><SiteHeader /><main className="container grid min-h-[760px] items-center py-12"><div className="mx-auto w-full max-w-2xl border border-ink bg-white p-8 md:p-10">
    <p className="eyebrow">Create subscriber account</p><h1 className="display mt-4 text-6xl">JOIN THE MOVEMENT.</h1>
    <form className="mt-8 grid gap-5 md:grid-cols-2">
      <label className="block text-sm font-bold md:col-span-2">Full name<input name="fullName" required className="mt-2 h-14 w-full border border-ink bg-canvas px-4" /></label>
      <label className="block text-sm font-bold">Email<input type="email" name="email" required className="mt-2 h-14 w-full border border-ink bg-canvas px-4" /></label>
      <label className="block text-sm font-bold">Phone<input name="phone" required placeholder="+234..." className="mt-2 h-14 w-full border border-ink bg-canvas px-4" /></label>
      <label className="block text-sm font-bold">Country<select name="country" required className="mt-2 h-14 w-full border border-ink bg-canvas px-4"><option>Nigeria</option><option>United Kingdom</option><option>United States</option><option>Other</option></select></label>
      <label className="block text-sm font-bold">Password<input type="password" name="password" minLength={10} required className="mt-2 h-14 w-full border border-ink bg-canvas px-4" /></label>
      <label className="flex gap-3 text-sm md:col-span-2"><input type="checkbox" required className="mt-1" /><span>I agree to the 12-month subscription terms and privacy policy.</span></label>
      <button className="btn btn-primary md:col-span-2" type="submit">Create account &amp; continue</button>
    </form><p className="mt-6 text-sm text-muted">Already registered? <Link href="/login" className="font-black text-ink underline decoration-amber">Sign in</Link></p>
  </div></main></>;
}

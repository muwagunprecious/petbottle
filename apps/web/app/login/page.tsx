import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';

export default function LoginPage() {
  return <><SiteHeader /><main className="container grid min-h-[680px] items-center py-12"><div className="mx-auto w-full max-w-lg border border-ink bg-white p-8 md:p-10">
    <p className="eyebrow">Subscriber account</p><h1 className="display mt-4 text-6xl">WELCOME BACK.</h1>
    <form className="mt-8 space-y-5"><label className="block text-sm font-bold">Email<input type="email" name="email" required className="mt-2 h-14 w-full border border-ink bg-canvas px-4 outline-none focus:ring-2 focus:ring-amber" /></label>
      <label className="block text-sm font-bold">Password<input type="password" name="password" required className="mt-2 h-14 w-full border border-ink bg-canvas px-4 outline-none focus:ring-2 focus:ring-amber" /></label>
      <button className="btn btn-primary w-full" type="submit">Sign in</button></form>
    <p className="mt-6 text-sm text-muted">No account? <Link href="/register" className="font-black text-ink underline decoration-amber">Create one</Link></p>
  </div></main></>;
}

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createSupabaseBrowserClient } from '@/lib/supabase';

type Registration = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  country: string;
  monthly_amount_kobo: number;
  delivery_type: 'digital' | 'house';
  delivery_email: string | null;
  house_address: string | null;
  city: string | null;
  state: string | null;
  status: string;
  created_at: string;
};

export default function AdminPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState('');
  const [authenticated, setAuthenticated] = useState(false);

  async function load(token: string) {
    const response = await fetch('/api/registrations?page=1&pageSize=100', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || 'Could not load registrations.');
    setRegistrations(payload.registrations ?? []);
    setAuthenticated(true);
  }

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    void supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) { setLoading(false); return; }
      try { await load(data.session.access_token); } catch (err) { setError(err instanceof Error ? err.message : 'Access denied.'); }
      finally { setLoading(false); }
    });
  }, []);

  async function signIn() {
    setSigningIn(true);
    setError('');
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) throw authError;
      await load(data.session.access_token);
      setAuthenticated(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in.');
    } finally { setSigningIn(false); }
  }

  async function signOut() {
    await createSupabaseBrowserClient().auth.signOut();
    setRegistrations([]);
    setAuthenticated(false);
  }

  function exportCsv() {
    const header = ['Name','Email','Phone','Delivery','Monthly Naira','Address','City','State','Status','Registered'];
    const rows = registrations.map((item) => [
      item.full_name, item.email, item.phone ?? '', item.delivery_type,
      String(item.monthly_amount_kobo / 100),
      item.house_address ?? '', item.city ?? '', item.state ?? '', item.status, item.created_at,
    ]);
    const csv = [header, ...rows].map((row) => row.map((value) => `"${String(value).replaceAll('"','""')}"`).join(',')).join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    link.download = 'guinness-world-record-registrations.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  }

  if (loading) return <main className="grid min-h-screen place-items-center bg-[#eeeae1]"><div className="text-center"><div className="mx-auto h-12 w-12 animate-spin border-2 border-ink/20 border-t-amber" /><p className="mt-4 font-bold">Loading administrator dashboard...</p></div></main>;

  if (!authenticated) {
    return <main className="grid min-h-screen place-items-center bg-[#eeeae1] p-5"><div className="w-full max-w-md border-2 border-ink bg-white p-8"><Link href="/" className="display text-xl">THE BOTTLE &amp; THE BOOK</Link><p className="eyebrow mt-8">Administrator sign in</p><h1 className="display mt-3 text-5xl">CAMPAIGN ADMIN.</h1><div className="mt-7 space-y-4"><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="h-14 w-full border border-ink px-4" /><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="h-14 w-full border border-ink px-4" /><button type="button" onClick={signIn} disabled={signingIn} className="btn btn-primary w-full">{signingIn ? 'Signing in...' : 'Sign in'}</button>{error && <p className="text-sm text-red-600">{error}</p>}</div></div></main>;
  }

  const digital = registrations.filter((item) => item.delivery_type === 'digital').length;
  const physical = registrations.length - digital;
  const monthly = registrations.reduce((sum, item) => sum + item.monthly_amount_kobo, 0) / 100;

  return <main className="min-h-screen bg-[#eeeae1] text-ink"><div className="flex min-h-screen"><aside className="hidden w-64 flex-none border-r border-black/10 bg-ink p-6 text-white md:block"><Link href="/" className="display text-xl">THE BOTTLE &amp;<br /><span className="text-amber">THE BOOK</span></Link><nav className="mt-12 space-y-2 text-sm"><p className="bg-white px-4 py-3 font-black text-ink">Registrations</p><p className="px-4 py-3 text-white/55">Campaign overview</p></nav><button onClick={signOut} className="mt-10 w-full border border-white/20 px-4 py-3 text-sm">Sign out</button></aside><section className="min-w-0 flex-1 p-5 md:p-10"><header className="flex items-center justify-between gap-4"><div><p className="eyebrow">Administrator</p><h1 className="display mt-2 text-5xl">REGISTRATIONS.</h1></div><button onClick={exportCsv} className="btn bg-white text-sm">Export CSV</button></header><div className="mt-9 grid gap-px border border-ink bg-ink sm:grid-cols-2 xl:grid-cols-4"><div className="bg-white p-6"><p className="text-xs font-bold text-muted">Total registrations</p><p className="mt-4 text-4xl font-black">{registrations.length}</p></div><div className="bg-white p-6"><p className="text-xs font-bold text-muted">Monthly commitments</p><p className="mt-4 text-4xl font-black">₦{monthly.toLocaleString('en-NG')}</p></div><div className="bg-white p-6"><p className="text-xs font-bold text-muted">Digital comics</p><p className="mt-4 text-4xl font-black">{digital}</p></div><div className="bg-white p-6"><p className="text-xs font-bold text-muted">Home delivery</p><p className="mt-4 text-4xl font-black">{physical}</p></div></div><section className="mt-8 overflow-x-auto border border-ink bg-white"><table className="w-full min-w-[900px] text-left text-sm"><thead className="border-b border-ink"><tr><th className="p-4">Subscriber</th><th className="p-4">Contribution</th><th className="p-4">Comic delivery</th><th className="p-4">Address</th><th className="p-4">Status</th><th className="p-4">Registered</th></tr></thead><tbody>{registrations.map((item) => <tr key={item.id} className="border-b border-black/10"><td className="p-4"><p className="font-black">{item.full_name}</p><p className="text-xs text-muted">{item.email}</p></td><td className="p-4 font-black">₦{(item.monthly_amount_kobo / 100).toLocaleString('en-NG')}/month</td><td className="p-4"><span className="border border-ink px-2 py-1 text-xs font-bold uppercase">{item.delivery_type}</span></td><td className="p-4 text-xs">{item.delivery_type === 'house' ? `${item.house_address}, ${item.city}, ${item.state}` : item.delivery_email}</td><td className="p-4">{item.status}</td><td className="p-4 text-xs text-muted">{new Date(item.created_at).toLocaleString()}</td></tr>)}</tbody></table>{!registrations.length && <p className="p-10 text-center text-muted">No registrations yet.</p>}</section></section></div></main>;
}

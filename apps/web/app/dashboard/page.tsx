import { SiteHeader } from '@/components/SiteHeader';

export default function DashboardPage() {
  return <><SiteHeader /><main className="container py-12"><div className="mb-10 flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">Subscriber dashboard</p><h1 className="display mt-3 text-6xl">YOUR MOVEMENT.</h1></div><button className="btn">Account settings</button></div>
    <section className="grid gap-px border border-ink bg-ink md:grid-cols-4">{[['Status','Pending'],['Monthly','₦1,000'],['Verified payments','0 / 12'],['Remaining','12 months']].map(([label,value]) => <div key={label} className="bg-white p-6"><p className="text-xs font-bold uppercase text-muted">{label}</p><p className="mt-3 text-2xl font-black">{value}</p></div>)}</section>
    <section className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]"><div className="border border-ink bg-white p-7"><h2 className="display text-4xl">PAYMENT HISTORY</h2><div className="mt-6 border-t border-black/10 py-10 text-center text-sm text-muted">No verified payments yet.</div></div><aside className="border border-ink bg-amber p-7"><p className="eyebrow">Comic eligibility</p><h2 className="display mt-5 text-5xl">12 OF 12.</h2><p className="mt-4 text-sm leading-6">The digital comic becomes available after 12 confirmed successful payments.</p><button className="btn btn-dark mt-6 w-full" disabled>Awaiting eligibility</button></aside></section>
  </main></>;
}

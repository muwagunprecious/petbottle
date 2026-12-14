import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { JoinMovementModal } from '@/components/JoinMovementModal';

const plans = [
	{ name: 'Reader', amount: '₦1,000', total: '₦12,000', featured: false },
	{ name: 'Story Supporter', amount: '₦2,500', total: '₦30,000', featured: true },
	{ name: 'Movement Patron', amount: '₦5,000', total: '₦60,000', featured: false },
];

export default function SubscribePage() {
	return (
		<>
			<SiteHeader />
			<main>
				<section className="container py-16">
					<p className="eyebrow">Monthly subscription · 12 months</p>
					<h1 className="display mt-5 text-[clamp(58px,8vw,96px)] leading-[.86]">
						FUND THE STORY.
						<br />
						<span className="text-amber">BUILD THE FUTURE.</span>
					</h1>
					<div className="mt-12 grid gap-px border border-ink bg-ink md:grid-cols-3">
						{plans.map((plan) => (
							<article
								key={plan.name}
								className={`${
									plan.featured ? 'bg-amber' : 'bg-canvas'
								} p-8`}
							>
								{plan.featured && <p className="eyebrow">Most chosen</p>}
								<h2 className="display mt-10 text-4xl">{plan.name}</h2>
								<p className="mt-6 text-5xl font-black">
									{plan.amount}
									<span className="text-base font-normal text-muted">
										{' '}
										/ month
									</span>
								</p>
								<dl className="mt-8 border-t border-black/20 pt-5 text-sm">
									<div className="flex justify-between py-2">
										<dt>12-month commitment</dt>
										<dd className="font-black">{plan.total}</dd>
									</div>
									<div className="flex justify-between py-2">
										<dt>First payment</dt>
										<dd className="font-black">{plan.amount}</dd>
									</div>
									<div className="flex justify-between py-2">
										<dt>Comic eligibility</dt>
										<dd className="font-black">After 12 payments</dd>
									</div>
								</dl>
								<JoinMovementModal
									label={`Choose ${plan.name}`}
									className="btn btn-dark mt-8 w-full"
								/>
							</article>
						))}
					</div>
					<article className="mt-px border border-ink p-8 md:flex md:items-end md:justify-between">
						<div>
							<p className="eyebrow">Custom</p>
							<h2 className="display mt-3 text-5xl">
								CHOOSE YOUR OWN AMOUNT.
							</h2>
						</div>
						<JoinMovementModal
							label="From ₦1,000 monthly"
							className="btn btn-primary mt-6 md:mt-0"
						/>
					</article>
				</section>
			</main>
			<SiteFooter />
		</>
	);
}

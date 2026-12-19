import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="bg-[#092C2F] text-white border-t border-white/10">
      <div className="container py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#09C9AC] font-display font-bold text-[#092C2F]">
                SA
              </div>
              <div>
                <p className="font-display text-sm font-bold text-white">Slum Art Foundation</p>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#39E3C5]">
                  The Bottle &amp; The Book
                </p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-white/70">
              Led by Adetunwase Adenle — building PET-bottle classrooms and independent African
              creative cinema across 36 states in Nigeria.
            </p>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[#39E3C5]">Campaign</p>
            <ul className="mt-3 space-y-2 text-xs text-white/80">
              <li>
                <Link href="/#story" className="hover:text-[#39E3C5]">
                  About the Campaign
                </Link>
              </li>
              <li>
                <Link href="/#mission" className="hover:text-[#39E3C5]">
                  Slum Art Foundation
                </Link>
              </li>
              <li>
                <Link href="/donate" className="hover:text-[#39E3C5]">
                  Support &amp; Donate
                </Link>
              </li>
              <li>
                <Link href="/point-cloud" className="hover:text-[#39E3C5]">
                  3D PET School Showcase
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[#39E3C5]">Membership</p>
            <ul className="mt-3 space-y-2 text-xs text-white/80">
              <li>
                <Link href="/register" className="hover:text-[#39E3C5]">
                  Join the Movement
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#39E3C5]">
                  Login
                </Link>
              </li>
              <li>
                <Link href="/referral-terms" className="hover:text-[#39E3C5]">
                  Referral Terms
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#39E3C5]">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[#39E3C5]">Policies</p>
            <ul className="mt-3 space-y-2 text-xs text-white/80">
              <li>
                <Link href="/privacy" className="hover:text-[#39E3C5]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#39E3C5]">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link href="/payment-policy" className="hover:text-[#39E3C5]">
                  Payment Policy
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-[#39E3C5]">
                  Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/community-guidelines" className="hover:text-[#39E3C5]">
                  Community Guidelines
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/60">
          <p>© {new Date().getFullYear()} Slum Art Foundation · RC 139169 · Lagos, Nigeria</p>
          <p className="font-mono text-[11px] uppercase text-[#39E3C5]">
            Paid Membership · 3-Referral Activation
          </p>
        </div>
      </div>
    </footer>
  );
}

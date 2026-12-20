import Link from 'next/link';
import { SlumArtLogo } from '@/components/SlumArtLogo';

export function SiteFooter() {
  return (
    <footer className="bg-[#111111] text-white border-t border-white/10">
      <div className="container py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <SlumArtLogo tone="light" compact />
            <p className="mt-4 text-sm leading-6 text-white/70">
              Led by Adetunwase Adenle — building PET-bottle classrooms and African creative cinema
              across 36 states in Nigeria.
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-[#F5A000]">Campaign</p>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              <li>
                <Link href="/#story" className="hover:text-[#F5A000]">
                  About the Campaign
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#F5A000]">
                  About Slum Art
                </Link>
              </li>
              <li>
                <Link href="/donate" className="hover:text-[#F5A000]">
                  Donate
                </Link>
              </li>
              <li>
                <Link href="/point-cloud" className="hover:text-[#F5A000]">
                  3D PET School Showcase
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-medium text-[#F5A000]">Membership</p>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              <li>
                <Link href="/guiness-world-record" className="hover:text-[#F5A000]">
                  Donate to Join
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#F5A000]">
                  Login
                </Link>
              </li>
              <li>
                <Link href="/referral-terms" className="hover:text-[#F5A000]">
                  Referral Terms
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#F5A000]">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-medium text-[#F5A000]">Policies</p>
            <ul className="mt-3 space-y-2 text-sm text-white/80">
              <li>
                <Link href="/privacy" className="hover:text-[#F5A000]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#F5A000]">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link href="/payment-policy" className="hover:text-[#F5A000]">
                  Payment Policy
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-[#F5A000]">
                  Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/community-guidelines" className="hover:text-[#F5A000]">
                  Community Guidelines
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/60">
          <p>© {new Date().getFullYear()} Slum Art Foundation · RC 139169 · Lagos, Nigeria</p>
          <p>Paid Membership · 3-Referral Activation</p>
        </div>
      </div>
    </footer>
  );
}

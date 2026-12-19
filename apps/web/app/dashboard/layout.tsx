import { redirect } from 'next/navigation';
import { requireActiveMember } from '@/lib/auth-membership';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const auth = await requireActiveMember();
  if (!auth.ok) {
    redirect(auth.redirectTo);
  }
  return <>{children}</>;
}

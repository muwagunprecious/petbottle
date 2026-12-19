import { redirect } from 'next/navigation';
import { requireActiveMember } from '@/lib/auth-membership';
import { DashboardClient } from './DashboardClient';

export const dynamic = 'force-dynamic';

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; q?: string }>;
}) {
  const auth = await requireActiveMember();
  if (!auth.ok) redirect(auth.redirectTo);

  const params = await searchParams;
  return (
    <DashboardClient
      profile={{
        id: auth.profile.id,
        fullName: auth.profile.full_name,
        email: auth.profile.email,
        role: auth.profile.role,
      }}
      initialType={params.type || ''}
      initialQuery={params.q || ''}
    />
  );
}

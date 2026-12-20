import { redirect } from 'next/navigation';
import { getAuthenticatedProfile } from '@/lib/auth-membership';
import { AdminClient } from './AdminClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const profile = await getAuthenticatedProfile();
  if (!profile) {
    redirect('/login?next=/admin');
  }
  if (profile.role !== 'admin') {
    redirect('/slumfilms');
  }

  return <AdminClient adminName={profile.full_name} adminEmail={profile.email} />;
}

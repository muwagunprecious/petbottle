import { redirect } from 'next/navigation';
import { requireActiveMember } from '@/lib/auth-membership';
import { TaskCentreClient } from '@/app/dashboard/tasks/TaskCentreClient';

export const dynamic = 'force-dynamic';

export default async function SlumFilmsTasksPage() {
  const auth = await requireActiveMember();
  if (!auth.ok) redirect(auth.redirectTo);

  return (
    <TaskCentreClient
      profile={{
        id: auth.profile.id,
        fullName: auth.profile.full_name,
        email: auth.profile.email,
        role: auth.profile.role,
      }}
    />
  );
}

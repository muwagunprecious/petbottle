import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default function DashboardTasksRedirectPage() {
  redirect('/slumfilms/tasks');
}

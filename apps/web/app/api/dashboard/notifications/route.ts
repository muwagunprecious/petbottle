import { NextResponse } from 'next/server';
import { requireActiveMember } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

export async function GET(request: Request) {
  const auth = await requireActiveMember(request);
  if (!auth.ok) return auth.response;

  const db = serviceClient();
  const [{ data: items }, { count: openTaskCount }] = await Promise.all([
    db
      .from('notifications')
      .select('id, notification_type, title, message, related_entity_id, is_read, created_at')
      .eq('user_id', auth.profile.id)
      .order('created_at', { ascending: false })
      .limit(25),
    db
      .from('task_assignments')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', auth.profile.id)
      .in('assignment_status', ['NEW', 'IN_PROGRESS', 'REVISION_REQUIRED']),
  ]);

  const list = items ?? [];
  const unreadCount = list.filter((n) => !n.is_read).length;
  const unreadTaskNotifications = list.filter(
    (n) => !n.is_read && n.notification_type.startsWith('task')
  ).length;

  return NextResponse.json({
    ok: true,
    unreadCount,
    taskBadgeCount: (openTaskCount ?? 0) + unreadTaskNotifications,
    notifications: list,
  });
}

export async function PATCH(request: Request) {
  const auth = await requireActiveMember(request);
  if (!auth.ok) return auth.response;

  const db = serviceClient();
  await db
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', auth.profile.id)
    .eq('is_read', false);

  return NextResponse.json({ ok: true });
}

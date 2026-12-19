import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminProfile, writeAuditLog } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

const createTaskSchema = z.object({
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().max(3000).default(''),
  instructions: z.string().trim().max(6000).default(''),
  attachmentUrl: z.string().trim().max(1000).nullable().optional(),
  mediaUrl: z.string().trim().max(1000).nullable().optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  deadline: z.string().nullable().optional(),
  targetType: z.enum(['all_active', 'selected', 'public']).default('all_active'),
  selectedUserIds: z.array(z.string().uuid()).default([]),
  maxFileMb: z.number().int().min(1).max(50).default(25),
  allowedFormats: z.array(z.string().trim().max(12)).default(['pdf', 'jpg', 'png', 'mp4', 'docx', 'txt']),
});

export async function GET(request: Request) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const db = serviceClient();
  const [{ data: tasks }, { data: submissions }, { data: profiles }] = await Promise.all([
    db.from('tasks').select('*').order('created_at', { ascending: false }),
    db.from('task_submissions').select('*').order('submitted_at', { ascending: false }).limit(200),
    db.from('profiles').select('id, full_name, email, membership_status'),
  ]);

  const pMap = new Map((profiles ?? []).map((p) => [p.id, p]));
  const tMap = new Map((tasks ?? []).map((t) => [t.id, t]));

  const hydratedSubs = await Promise.all(
    (submissions ?? []).map(async (sub) => {
      const paths = Array.isArray(sub.attachment_paths) ? sub.attachment_paths : [];
      const attachmentsWithUrls = await Promise.all(
        paths.map(async (att: { name?: string; path?: string; size?: number }) => {
          if (!att?.path) return att;
          const { data } = await db.storage.from('task-submissions').createSignedUrl(att.path, 900);
          return { ...att, downloadUrl: data?.signedUrl || null };
        })
      );
      return {
        ...sub,
        attachments: attachmentsWithUrls,
        member: pMap.get(sub.user_id) || null,
        task: tMap.get(sub.task_id) || null,
      };
    })
  );

  return NextResponse.json({
    ok: true,
    tasks: tasks ?? [],
    submissions: hydratedSubs,
  });
}

export async function POST(request: Request) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const parsed = createTaskSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid task input' }, { status: 400 });
  }

  const v = parsed.data;
  const db = serviceClient();

  const { data: task, error } = await db
    .from('tasks')
    .insert({
      title: v.title,
      description: v.description,
      instructions: v.instructions,
      attachment_url: v.attachmentUrl || null,
      media_url: v.mediaUrl || null,
      priority: v.priority,
      deadline: v.deadline || null,
      created_by: auth.profile.id,
      target_type: v.targetType,
      max_file_mb: v.maxFileMb,
      allowed_formats: v.allowedFormats,
      task_status: 'ACTIVE',
    })
    .select('*')
    .single();

  if (error || !task) {
    return NextResponse.json({ error: error?.message || 'Unable to create task' }, { status: 400 });
  }

  let recipientIds: string[] = [];
  if (v.targetType === 'selected' && v.selectedUserIds.length > 0) {
    // Only assign selected active members.
    const { data: activeSelected } = await db
      .from('member_access')
      .select('user_id')
      .eq('access_status', 'ACTIVE')
      .in('user_id', v.selectedUserIds);
    recipientIds = (activeSelected ?? []).map((r) => r.user_id);
  } else if (v.targetType === 'all_active') {
    const { data: activeUsers } = await db
      .from('member_access')
      .select('user_id')
      .eq('access_status', 'ACTIVE');
    recipientIds = (activeUsers ?? []).map((r) => r.user_id);
  }

  if (recipientIds.length > 0) {
    await db.from('task_assignments').upsert(
      recipientIds.map((uid) => ({
        task_id: task.id,
        user_id: uid,
        assignment_status: 'NEW',
      })),
      { onConflict: 'task_id,user_id', ignoreDuplicates: true }
    );

    await db.from('notifications').insert(
      recipientIds.map((uid) => ({
        user_id: uid,
        notification_type: 'task_assigned',
        title: `New task assigned: ${task.title}`,
        message: task.deadline
          ? `Due by ${new Date(task.deadline).toLocaleDateString()}. Open Task Centre to submit.`
          : 'Open the Task Centre to review instructions and submit.',
        related_entity_id: task.id,
      }))
    );
  }

  await writeAuditLog(auth.profile.id, 'admin.task_created', 'tasks', task.id, {
    title: task.title,
    targetType: v.targetType,
    assignedCount: recipientIds.length,
  });

  return NextResponse.json({ ok: true, task, assignedCount: recipientIds.length }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  if (!body?.id) return NextResponse.json({ error: 'Task id required' }, { status: 400 });

  const db = serviceClient();
  const patch: Record<string, unknown> = {};
  if (typeof body.taskStatus === 'string') patch.task_status = body.taskStatus;
  if (typeof body.title === 'string') patch.title = body.title;

  const { data, error } = await db.from('tasks').update(patch).eq('id', body.id).select('*').single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await writeAuditLog(auth.profile.id, 'admin.task_updated', 'tasks', body.id, patch);
  return NextResponse.json({ ok: true, task: data });
}

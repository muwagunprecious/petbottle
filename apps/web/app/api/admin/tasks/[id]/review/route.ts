import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminProfile, writeAuditLog } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

const reviewSchema = z.object({
  submissionId: z.string().uuid(),
  decision: z.enum(['APPROVED', 'REVISION_REQUIRED', 'REJECTED', 'COMPLETED']),
  feedback: z.string().trim().max(2000).default(''),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const { id: taskId } = await context.params;
  const parsed = reviewSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid review input' }, { status: 400 });
  }

  const db = serviceClient();
  const { submissionId, decision, feedback } = parsed.data;

  const { data: sub, error: subErr } = await db
    .from('task_submissions')
    .update({
      submission_status: decision,
      reviewer_feedback: feedback || null,
      reviewed_by: auth.profile.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', submissionId)
    .eq('task_id', taskId)
    .select('id, user_id, task_id')
    .single();

  if (subErr || !sub) {
    return NextResponse.json({ error: subErr?.message || 'Submission not found' }, { status: 404 });
  }

  const assignmentStatus =
    decision === 'REJECTED' ? 'REVISION_REQUIRED' : decision;

  await db
    .from('task_assignments')
    .update({ assignment_status: assignmentStatus })
    .eq('task_id', taskId)
    .eq('user_id', sub.user_id);

  const { data: taskRow } = await db.from('tasks').select('title').eq('id', taskId).maybeSingle();

  await db.from('notifications').insert({
    user_id: sub.user_id,
    notification_type: 'task_reviewed',
    title: `Task update: ${taskRow?.title || 'Assignment'}`,
    message: `Your submission status is now ${decision.replace(/_/g, ' ')}.${
      feedback ? ` Feedback: ${feedback}` : ''
    }`,
    related_entity_id: taskId,
  });

  await writeAuditLog(auth.profile.id, 'admin.task_submission_reviewed', 'task_submissions', submissionId, {
    taskId,
    decision,
  });

  return NextResponse.json({ ok: true });
}

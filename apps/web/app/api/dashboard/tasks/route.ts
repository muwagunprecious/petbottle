import { NextResponse } from 'next/server';
import { requireActiveMember } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

export async function GET(request: Request) {
  const auth = await requireActiveMember(request);
  if (!auth.ok) return auth.response;

  const db = serviceClient();
  const userId = auth.profile.id;

  // Ensure all ACTIVE tasks targeting 'all_active' or 'public' have an assignment row for this member.
  const { data: broadcastTasks } = await db
    .from('tasks')
    .select('id')
    .eq('task_status', 'ACTIVE')
    .in('target_type', ['all_active', 'public']);

  if (broadcastTasks && broadcastTasks.length > 0) {
    await db.from('task_assignments').upsert(
      broadcastTasks.map((t) => ({
        task_id: t.id,
        user_id: userId,
        assignment_status: 'NEW',
      })),
      { onConflict: 'task_id,user_id', ignoreDuplicates: true }
    );
  }

  const [{ data: assignments }, { data: submissions }] = await Promise.all([
    db
      .from('task_assignments')
      .select(
        'id, task_id, assigned_at, assignment_status, tasks(id, title, description, instructions, attachment_url, media_url, allowed_formats, max_file_mb, priority, deadline, target_type, task_status, created_at)'
      )
      .eq('user_id', userId)
      .order('assigned_at', { ascending: false }),
    db
      .from('task_submissions')
      .select('id, task_id, submission_text, submission_link, attachment_paths, submission_status, submitted_at, reviewer_feedback, reviewed_at')
      .eq('user_id', userId)
      .order('submitted_at', { ascending: false }),
  ]);

  const submissionsByTask = new Map<string, typeof submissions>();
  for (const sub of submissions ?? []) {
    const arr = submissionsByTask.get(sub.task_id) || [];
    arr.push(sub);
    submissionsByTask.set(sub.task_id, arr);
  }

  const tasks = (assignments ?? [])
    .filter((a) => {
      const t = Array.isArray(a.tasks) ? a.tasks[0] : a.tasks;
      return t && t.task_status === 'ACTIVE';
    })
    .map((a) => {
      const t = Array.isArray(a.tasks) ? a.tasks[0] : a.tasks;
      const taskSubs = submissionsByTask.get(a.task_id) || [];
      return {
        assignmentId: a.id,
        assignedAt: a.assigned_at,
        assignmentStatus: a.assignment_status,
        task: t,
        submissions: taskSubs,
        latestSubmission: taskSubs[0] || null,
      };
    });

  return NextResponse.json({ ok: true, tasks });
}

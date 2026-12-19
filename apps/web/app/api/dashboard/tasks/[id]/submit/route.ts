import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { RateLimits } from '@bb/core/rate-limit';
import { enforceRateLimit, requireActiveMember, writeAuditLog } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const limited = await enforceRateLimit(request, RateLimits.authedApi);
  if (limited) return limited;

  const auth = await requireActiveMember(request);
  if (!auth.ok) return auth.response;

  const { id: taskId } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(taskId)) {
    return NextResponse.json({ error: 'Invalid task ID' }, { status: 400 });
  }

  const db = serviceClient();
  const { data: task } = await db
    .from('tasks')
    .select('id, title, max_file_mb, allowed_formats, target_type, task_status')
    .eq('id', taskId)
    .eq('task_status', 'ACTIVE')
    .maybeSingle();

  if (!task) {
    return NextResponse.json({ error: 'Task not found or no longer active' }, { status: 404 });
  }

  const { data: assignment } = await db
    .from('task_assignments')
    .select('id')
    .eq('task_id', taskId)
    .eq('user_id', auth.profile.id)
    .maybeSingle();

  if (!assignment) {
    if (task.target_type === 'selected') {
      return NextResponse.json({ error: 'You are not assigned to this task' }, { status: 403 });
    }
    await db
      .from('task_assignments')
      .upsert(
        { task_id: taskId, user_id: auth.profile.id, assignment_status: 'NEW' },
        { onConflict: 'task_id,user_id', ignoreDuplicates: true }
      );
  }

  let submissionText = '';
  let submissionLink: string | null = null;
  const attachmentPaths: Array<{ name: string; path: string; size: number; mimeType: string }> = [];

  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('multipart/form-data')) {
    const form = await request.formData();
    submissionText = String(form.get('submissionText') || '').trim();
    const rawLink = String(form.get('submissionLink') || '').trim();
    submissionLink = rawLink || null;

    const files = form.getAll('files').filter((f): f is File => f instanceof File && f.size > 0);
    const maxBytes = Math.min(50, Math.max(1, task.max_file_mb || 25)) * 1024 * 1024;
    const allowedExts = new Set((task.allowed_formats || ['pdf', 'jpg', 'png', 'mp4', 'docx', 'txt']).map((x: string) => x.toLowerCase()));

    for (const file of files.slice(0, 5)) {
      if (file.size > maxBytes) {
        return NextResponse.json(
          { error: `File "${file.name}" exceeds the ${Math.min(50, task.max_file_mb)} MB limit.` },
          { status: 400 }
        );
      }
      const ext = (file.name.split('.').pop() || '').toLowerCase();
      if (allowedExts.size > 0 && ext && !allowedExts.has(ext)) {
        return NextResponse.json(
          { error: `File format ".${ext}" is not allowed. Accepted: ${[...allowedExts].join(', ')}` },
          { status: 400 }
        );
      }
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
      const storagePath = `${auth.profile.id}/${taskId}/${crypto.randomUUID()}-${safeName}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      const { error: uploadErr } = await db.storage
        .from('task-submissions')
        .upload(storagePath, buffer, {
          contentType: file.type || 'application/octet-stream',
          upsert: false,
        });
      if (uploadErr) {
        return NextResponse.json({ error: `Upload failed: ${uploadErr.message}` }, { status: 500 });
      }
      attachmentPaths.push({
        name: safeName,
        path: storagePath,
        size: file.size,
        mimeType: file.type || 'application/octet-stream',
      });
    }
  } else {
    const json = await request.json().catch(() => null);
    submissionText = String(json?.submissionText || '').trim();
    submissionLink = json?.submissionLink ? String(json.submissionLink).trim() : null;
  }

  if (!submissionText && !submissionLink && attachmentPaths.length === 0) {
    return NextResponse.json(
      { error: 'Please include written work, a link, or at least one file attachment.' },
      { status: 400 }
    );
  }

  if (submissionLink && !/^https?:\/\/.+/i.test(submissionLink)) {
    return NextResponse.json({ error: 'Submission link must begin with http:// or https://' }, { status: 400 });
  }

  const { data: submission, error: subErr } = await db
    .from('task_submissions')
    .insert({
      task_id: taskId,
      user_id: auth.profile.id,
      submission_text: submissionText,
      submission_link: submissionLink,
      attachment_paths: attachmentPaths,
      submission_status: 'SUBMITTED',
      submitted_at: new Date().toISOString(),
    })
    .select('id, submission_status, submitted_at')
    .single();

  if (subErr || !submission) {
    return NextResponse.json({ error: subErr?.message || 'Failed to save submission' }, { status: 500 });
  }

  await db
    .from('task_assignments')
    .update({ assignment_status: 'SUBMITTED' })
    .eq('task_id', taskId)
    .eq('user_id', auth.profile.id);

  // Notify administrators.
  const { data: admins } = await db.from('profiles').select('id').eq('role', 'admin');
  if (admins && admins.length > 0) {
    await db.from('notifications').insert(
      admins.map((a) => ({
        user_id: a.id,
        notification_type: 'task_submitted',
        title: `New task submission: ${task.title}`,
        message: `${auth.profile.full_name} submitted work for review.`,
        related_entity_id: submission.id,
      }))
    );
  }

  await writeAuditLog(auth.profile.id, 'task.submitted', 'task_submissions', submission.id, {
    taskId,
    attachmentCount: attachmentPaths.length,
  });

  return NextResponse.json({ ok: true, submission }, { status: 201 });
}

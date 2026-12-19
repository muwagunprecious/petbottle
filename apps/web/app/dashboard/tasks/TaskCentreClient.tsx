'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { DashboardShell } from '@/components/DashboardShell';

interface TaskSubmission {
  id: string;
  submission_text: string;
  submission_link: string | null;
  attachment_paths: Array<{ name: string; path: string; size: number }>;
  submission_status: string;
  submitted_at: string;
  reviewer_feedback: string | null;
  reviewed_at: string | null;
}

interface TaskItem {
  assignmentId: string;
  assignedAt: string;
  assignmentStatus: string;
  task: {
    id: string;
    title: string;
    description: string;
    instructions: string;
    attachment_url: string | null;
    media_url: string | null;
    allowed_formats: string[];
    max_file_mb: number;
    priority: string;
    deadline: string | null;
  };
  submissions: TaskSubmission[];
  latestSubmission: TaskSubmission | null;
}

const STATUS_BADGES: Record<string, string> = {
  NEW: 'bg-[#09C9AC] text-[#092C2F]',
  IN_PROGRESS: 'bg-[#39E3C5]/20 text-[#39E3C5] border border-[#39E3C5]/40',
  SUBMITTED: 'bg-sky-400/20 text-sky-200 border border-sky-400/40',
  UNDER_REVIEW: 'bg-sky-400/20 text-sky-200 border border-sky-400/40',
  APPROVED: 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/40',
  COMPLETED: 'bg-emerald-500 text-[#092C2F]',
  REVISION_REQUIRED: 'bg-amber-400/20 text-amber-200 border border-amber-400/40',
};

export function TaskCentreClient({
  profile,
}: {
  profile: { id: string; fullName: string; email: string; role: string };
}) {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [submissionText, setSubmissionText] = useState('');
  const [submissionLink, setSubmissionLink] = useState('');
  const [files, setFiles] = useState<FileList | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  async function loadTasks() {
    setLoading(true);
    try {
      const res = await fetch('/api/dashboard/tasks', { cache: 'no-store' });
      const json = await res.json();
      if (json?.ok) {
        const list = (json.tasks || []) as TaskItem[];
        setTasks(list);
        if (list.length > 0 && !selectedTaskId && list[0]) {
          setSelectedTaskId(list[0].task.id);
        }
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  const activeItem = tasks.find((t) => t.task.id === selectedTaskId) || tasks[0] || null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeItem) return;
    setFeedback(null);
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('submissionText', submissionText);
      if (submissionLink.trim()) formData.append('submissionLink', submissionLink.trim());
      if (files) {
        for (const f of Array.from(files)) {
          formData.append('files', f);
        }
      }

      const res = await fetch(`/api/dashboard/tasks/${activeItem.task.id}/submit`, {
        method: 'POST',
        body: formData,
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setFeedback({ type: 'err', msg: json?.error || 'Could not submit task work.' });
        return;
      }

      setFeedback({ type: 'ok', msg: 'Submission received and sent to administrators for review.' });
      setSubmissionText('');
      setSubmissionLink('');
      setFiles(null);
      await loadTasks();
    } catch {
      setFeedback({ type: 'err', msg: 'Network error while uploading submission.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DashboardShell profile={profile}>
      <div className="mx-auto max-w-[1300px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#39E3C5]">
              Member Task Centre
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold text-white">
              Campaign Assignments &amp; Submissions
            </h1>
          </div>
          <Link
            href="/dashboard"
            className="rounded-xl border border-white/20 px-4 py-2 text-xs font-semibold text-white transition hover:border-[#09C9AC] hover:text-[#39E3C5]"
          >
            ← Back to Cinema
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-36 animate-pulse rounded-2xl bg-[#103F42]" />
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#103F42] p-12 text-center">
            <p className="font-mono text-xs uppercase tracking-wider text-[#39E3C5]">All Caught Up</p>
            <h2 className="mt-2 font-display text-2xl font-bold text-white">No active tasks assigned yet</h2>
            <p className="mt-2 text-sm text-white/75">
              When administrators assign creative missions or campaign tasks, they will appear here
              with clear deadlines and instructions.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Task list */}
            <div className="space-y-3 lg:col-span-5">
              {tasks.map((item) => {
                const selected = activeItem?.task.id === item.task.id;
                return (
                  <button
                    key={item.task.id}
                    type="button"
                    onClick={() => {
                      setSelectedTaskId(item.task.id);
                      setFeedback(null);
                    }}
                    className={`w-full rounded-2xl border p-5 text-left transition ${
                      selected
                        ? 'border-[#09C9AC] bg-[#103F42] ring-2 ring-[#09C9AC]/30'
                        : 'border-white/10 bg-[#103F42]/60 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          STATUS_BADGES[item.assignmentStatus] || 'bg-white/15 text-white'
                        }`}
                      >
                        {item.assignmentStatus.replace(/_/g, ' ')}
                      </span>
                      <span className="font-mono text-[10px] uppercase text-white/60">
                        Priority: {item.task.priority}
                      </span>
                    </div>
                    <h2 className="mt-3 font-display text-lg font-bold text-white">{item.task.title}</h2>
                    <p className="mt-1 text-xs text-white/70 line-clamp-2">{item.task.description}</p>
                    {item.task.deadline && (
                      <p className="mt-3 font-mono text-[11px] text-[#39E3C5]">
                        Due {new Date(item.task.deadline).toLocaleDateString()}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active Task Detail + Submission Form */}
            {activeItem && (
              <div className="space-y-6 rounded-2xl border border-white/10 bg-[#103F42] p-6 sm:p-8 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs uppercase text-[#39E3C5]">
                      Task Details
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase ${
                        STATUS_BADGES[activeItem.assignmentStatus] || 'bg-white/15 text-white'
                      }`}
                    >
                      {activeItem.assignmentStatus.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-bold text-white">
                    {activeItem.task.title}
                  </h2>
                  <p className="mt-2 text-sm text-white/80">{activeItem.task.description}</p>

                  {activeItem.task.instructions && (
                    <div className="mt-4 rounded-xl border border-white/10 bg-[#092C2F] p-4 text-sm text-white/85 whitespace-pre-wrap">
                      <p className="mb-1 font-mono text-[11px] uppercase text-[#39E3C5]">
                        Instructions
                      </p>
                      {activeItem.task.instructions}
                    </div>
                  )}

                  {(activeItem.task.attachment_url || activeItem.task.media_url) && (
                    <div className="mt-4 flex flex-wrap gap-3">
                      {activeItem.task.attachment_url && (
                        <a
                          href={activeItem.task.attachment_url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg border border-white/20 bg-[#092C2F] px-3.5 py-2 text-xs font-semibold text-[#39E3C5]"
                        >
                          Download Task Brief ↗
                        </a>
                      )}
                      {activeItem.task.media_url && (
                        <a
                          href={activeItem.task.media_url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg border border-white/20 bg-[#092C2F] px-3.5 py-2 text-xs font-semibold text-[#39E3C5]"
                        >
                          Open Reference Media ↗
                        </a>
                      )}
                    </div>
                  )}
                </div>

                {/* Submission Form */}
                {activeItem.assignmentStatus !== 'COMPLETED' &&
                  activeItem.assignmentStatus !== 'APPROVED' && (
                    <form
                      onSubmit={handleSubmit}
                      className="space-y-4 rounded-2xl bg-[#F7F7F2] p-6 text-[#171B1B]"
                    >
                      <h3 className="font-display text-lg font-bold text-[#092C2F]">
                        {activeItem.assignmentStatus === 'REVISION_REQUIRED'
                          ? 'Submit Revised Work'
                          : 'Submit Your Completed Work'}
                      </h3>

                      {feedback && (
                        <div
                          className={`rounded-xl px-4 py-3 text-xs font-medium ${
                            feedback.type === 'ok'
                              ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                              : 'bg-red-100 text-red-900 border border-red-300'
                          }`}
                        >
                          {feedback.msg}
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor="subText"
                          className="block font-mono text-[11px] uppercase text-[#103F42]"
                        >
                          Written Response / Notes
                        </label>
                        <textarea
                          id="subText"
                          rows={4}
                          value={submissionText}
                          onChange={(e) => setSubmissionText(e.target.value)}
                          placeholder="Describe your work, answers, or notes for the reviewer..."
                          className="mt-1.5 w-full rounded-xl border border-[#103F42]/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#09C9AC]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="subLink"
                          className="block font-mono text-[11px] uppercase text-[#103F42]"
                        >
                          External Link (Optional — Google Drive, Loom, YouTube, etc.)
                        </label>
                        <input
                          id="subLink"
                          type="url"
                          value={submissionLink}
                          onChange={(e) => setSubmissionLink(e.target.value)}
                          placeholder="https://..."
                          className="mt-1.5 w-full rounded-xl border border-[#103F42]/20 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#09C9AC]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="subFiles"
                          className="block font-mono text-[11px] uppercase text-[#103F42]"
                        >
                          Upload Files (Max {Math.min(50, activeItem.task.max_file_mb)} MB · Formats:{' '}
                          {(activeItem.task.allowed_formats || []).join(', ')})
                        </label>
                        <input
                          id="subFiles"
                          type="file"
                          multiple
                          onChange={(e) => setFiles(e.target.files)}
                          className="mt-1.5 block w-full text-xs text-[#171B1B] file:mr-4 file:rounded-lg file:border-0 file:bg-[#103F42] file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#09C9AC] hover:file:text-[#092C2F]"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded-xl bg-[#09C9AC] px-6 py-3.5 text-sm font-bold text-[#092C2F] transition hover:bg-[#39E3C5] disabled:opacity-60"
                      >
                        {submitting ? 'Uploading & Submitting...' : 'Submit Work for Review'}
                      </button>
                    </form>
                  )}

                {/* Submission history + admin feedback */}
                {activeItem.submissions.length > 0 && (
                  <div className="space-y-3 border-t border-white/10 pt-5">
                    <h3 className="font-mono text-xs uppercase tracking-wider text-[#39E3C5]">
                      Submission History
                    </h3>
                    {activeItem.submissions.map((sub) => (
                      <div
                        key={sub.id}
                        className="rounded-xl border border-white/10 bg-[#092C2F] p-4 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-[#39E3C5]">
                            {sub.submission_status.replace(/_/g, ' ')}
                          </span>
                          <span className="text-white/55">
                            {new Date(sub.submitted_at).toLocaleString()}
                          </span>
                        </div>
                        {sub.submission_text && (
                          <p className="mt-2 text-white/85 whitespace-pre-wrap">{sub.submission_text}</p>
                        )}
                        {sub.submission_link && (
                          <a
                            href={sub.submission_link}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 inline-block text-[#39E3C5] underline"
                          >
                            {sub.submission_link}
                          </a>
                        )}
                        {Array.isArray(sub.attachment_paths) && sub.attachment_paths.length > 0 && (
                          <p className="mt-2 text-white/60">
                            Attachments: {sub.attachment_paths.map((a) => a.name).join(', ')}
                          </p>
                        )}
                        {sub.reviewer_feedback && (
                          <div className="mt-3 rounded-lg border border-[#09C9AC]/30 bg-[#103F42] p-3">
                            <p className="font-mono text-[10px] uppercase text-[#39E3C5]">
                              Reviewer Feedback
                            </p>
                            <p className="mt-1 text-white">{sub.reviewer_feedback}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

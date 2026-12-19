'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

type Tab = 'overview' | 'members' | 'referrals' | 'content' | 'tasks' | 'campaign';

interface OverviewStats {
  totalUsers: number;
  paidMembers: number;
  awaitingReferrals: number;
  activeMembers: number;
  referralConversionRate: number;
  totalReferrals: number;
  verifiedReferrals: number;
  totalQualifyingPayments: number;
  totalVerifiedFundsNgn: number;
  totalMedia: number;
  publishedMedia: number;
  activeTasks: number;
  pendingSubmissions: number;
}

interface MemberRow {
  id: string;
  full_name: string;
  email: string;
  role: string;
  membership_status: string;
  referralCode: string | null;
  verifiedInitialPayment: boolean;
  verifiedReferralCount: number;
  totalPaidNgn: number;
  created_at: string;
}

interface ReferralRow {
  id: string;
  code: string | null;
  referral_status: string;
  fraud_flag: boolean;
  fraud_reason: string | null;
  attribution_date: string;
  referrer: { full_name: string; email: string } | null;
  referred: { full_name: string; email: string; membership_status: string } | null;
}

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
}

interface MediaRow {
  id: string;
  title: string;
  slug: string;
  content_type: string;
  published: boolean;
  featured: boolean;
  thumbnail_url: string | null;
  streaming_provider: string;
  duration_seconds: number;
}

interface SubmissionRow {
  id: string;
  task_id: string;
  submission_text: string;
  submission_link: string | null;
  submission_status: string;
  submitted_at: string;
  reviewer_feedback: string | null;
  attachments: Array<{ name?: string; downloadUrl?: string | null }>;
  member: { full_name: string; email: string } | null;
  task: { title: string } | null;
}

interface TaskRow {
  id: string;
  title: string;
  priority: string;
  target_type: string;
  task_status: string;
  deadline: string | null;
}

export function AdminClient({
  adminName,
  adminEmail,
}: {
  adminName: string;
  adminEmail: string;
}) {
  const [tab, setTab] = useState<Tab>('overview');
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [audits, setAudits] = useState<Array<{ id: string; action: string; entity_type: string; created_at: string }>>([]);
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [memberSearch, setMemberSearch] = useState('');
  const [memberStatusFilter, setMemberStatusFilter] = useState('');
  const [referrals, setReferrals] = useState<ReferralRow[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [mediaList, setMediaList] = useState<MediaRow[]>([]);
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [banner, setBanner] = useState<string | null>(null);

  // Content upload form state
  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaDesc, setMediaDesc] = useState('');
  const [mediaType, setMediaType] = useState('movie');
  const [mediaCatId, setMediaCatId] = useState('');
  const [mediaDurationMin, setMediaDurationMin] = useState('15');
  const [mediaTags, setMediaTags] = useState('');
  const [mediaThumbUrl, setMediaThumbUrl] = useState('');
  const [mediaVideoPath, setMediaVideoPath] = useState('');
  const [mediaStreamUrl, setMediaStreamUrl] = useState('');
  const [mediaPublished, setMediaPublished] = useState(true);
  const [mediaFeatured, setMediaFeatured] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [uploadingAsset, setUploadingAsset] = useState(false);

  // Task creation form state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskInstr, setTaskInstr] = useState('');
  const [taskPriority, setTaskPriority] = useState('medium');
  const [taskTarget, setTaskTarget] = useState('all_active');
  const [taskDeadline, setTaskDeadline] = useState('');
  const [reviewFeedbackMap, setReviewFeedbackMap] = useState<Record<string, string>>({});

  // Campaign CMS state
  const [heroHeadline, setHeroHeadline] = useState('More than content.\nA movement you can be part of.');
  const [heroSubtext, setHeroSubtext] = useState(
    'Join a creative movement built around stories, culture, sustainable education, and a community of people making a difference.'
  );
  const [heroImagesText, setHeroImagesText] = useState(
    '/slumart-ui/pet-school-unveiling-1600.jpg\n/campaign/WhatsApp%20Image%202026-12-13%20at%208.52.57%20PM.jpeg\n/campaign/WhatsApp%20Image%202026-12-13%20at%208.53.38%20PM.jpeg'
  );

  async function refreshOverview() {
    const res = await fetch('/api/admin/overview', { cache: 'no-store' });
    const json = await res.json();
    if (json?.ok) {
      setStats(json.stats);
      setAudits(json.recentAudits || []);
    }
  }

  async function refreshMembers() {
    const p = new URLSearchParams();
    if (memberSearch) p.set('q', memberSearch);
    if (memberStatusFilter) p.set('status', memberStatusFilter);
    const res = await fetch(`/api/admin/members?${p.toString()}`, { cache: 'no-store' });
    const json = await res.json();
    if (json?.ok) setMembers(json.members || []);
  }

  async function refreshReferrals() {
    const res = await fetch('/api/admin/referrals', { cache: 'no-store' });
    const json = await res.json();
    if (json?.ok) setReferrals(json.referrals || []);
  }

  async function refreshContent() {
    const res = await fetch('/api/admin/content', { cache: 'no-store' });
    const json = await res.json();
    if (json?.ok) {
      setCategories(json.categories || []);
      setMediaList(json.items || []);
      if (!mediaCatId && json.categories?.[0]?.id) setMediaCatId(json.categories[0].id);
    }
  }

  async function refreshTasks() {
    const res = await fetch('/api/admin/tasks', { cache: 'no-store' });
    const json = await res.json();
    if (json?.ok) {
      setTasks(json.tasks || []);
      setSubmissions(json.submissions || []);
    }
  }

  async function refreshCampaign() {
    const res = await fetch('/api/admin/campaign', { cache: 'no-store' });
    const json = await res.json();
    if (json?.ok && json.content?.landing) {
      const l = json.content.landing;
      if (l.heroHeadline) setHeroHeadline(l.heroHeadline);
      if (l.heroSubtext) setHeroSubtext(l.heroSubtext);
      if (Array.isArray(l.heroImages)) setHeroImagesText(l.heroImages.join('\n'));
    }
  }

  useEffect(() => {
    refreshOverview();
    refreshMembers();
    refreshReferrals();
    refreshContent();
    refreshTasks();
    refreshCampaign();
  }, []);

  useEffect(() => {
    if (tab === 'members') refreshMembers();
  }, [memberSearch, memberStatusFilter]);

  async function handleFileUpload(kind: 'thumbnail' | 'video' | 'campaign', file: File) {
    setUploadingAsset(true);
    setBanner(null);
    try {
      const form = new FormData();
      form.append('kind', kind);
      form.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: form });
      const json = await res.json();
      if (!res.ok) {
        setBanner(`Upload failed: ${json?.error || 'Error'}`);
        return;
      }
      if (kind === 'thumbnail' && json.publicUrl) {
        setMediaThumbUrl(json.publicUrl);
        setBanner('Cover artwork uploaded cleanly.');
      } else if (kind === 'video' && json.storagePath) {
        setMediaVideoPath(json.storagePath);
        setBanner('Private video uploaded to protected member-videos bucket.');
      } else if (kind === 'campaign' && json.publicUrl) {
        setHeroImagesText((prev) => `${prev.trim()}\n${json.publicUrl}`.trim());
        setBanner(`Campaign image uploaded: ${json.publicUrl}`);
      }
    } finally {
      setUploadingAsset(false);
    }
  }

  async function createMedia(e: React.FormEvent) {
    e.preventDefault();
    setBanner(null);
    const res = await fetch('/api/admin/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: mediaTitle,
        description: mediaDesc,
        contentType: mediaType,
        categoryId: mediaCatId || null,
        durationSeconds: Math.max(0, Number(mediaDurationMin) || 0) * 60,
        tags: mediaTags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        thumbnailUrl: mediaThumbUrl || null,
        posterUrl: mediaThumbUrl || null,
        privateVideoStoragePath: mediaVideoPath || null,
        streamingProvider: mediaVideoPath ? 'supabase' : 'external',
        streamingAssetId: mediaStreamUrl || null,
        published: mediaPublished,
        featured: mediaFeatured,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setBanner(`Content save failed: ${json?.error || 'Error'}`);
      return;
    }
    setMediaTitle('');
    setMediaDesc('');
    setMediaThumbUrl('');
    setMediaVideoPath('');
    setMediaStreamUrl('');
    setMediaTags('');
    setBanner(`Release "${json.item.title}" saved.`);
    await Promise.all([refreshContent(), refreshOverview()]);
  }

  async function createCategory() {
    if (!newCategoryName.trim()) return;
    const res = await fetch('/api/admin/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'category', name: newCategoryName.trim() }),
    });
    if (res.ok) {
      setNewCategoryName('');
      await refreshContent();
    }
  }

  async function toggleMedia(id: string, patch: Record<string, unknown>) {
    await fetch(`/api/admin/content/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    await Promise.all([refreshContent(), refreshOverview()]);
  }

  async function deleteMedia(id: string) {
    await fetch(`/api/admin/content/${id}`, { method: 'DELETE' });
    await Promise.all([refreshContent(), refreshOverview()]);
  }

  async function createTask(e: React.FormEvent) {
    e.preventDefault();
    setBanner(null);
    const res = await fetch('/api/admin/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: taskTitle,
        description: taskDesc,
        instructions: taskInstr,
        priority: taskPriority,
        targetType: taskTarget,
        deadline: taskDeadline ? new Date(taskDeadline).toISOString() : null,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setBanner(`Task error: ${json?.error || 'Unable to create task'}`);
      return;
    }
    setTaskTitle('');
    setTaskDesc('');
    setTaskInstr('');
    setTaskDeadline('');
    setBanner(`Task created and assigned to ${json.assignedCount} active member(s).`);
    await Promise.all([refreshTasks(), refreshOverview()]);
  }

  async function reviewSubmission(
    taskId: string,
    submissionId: string,
    decision: 'APPROVED' | 'REVISION_REQUIRED' | 'REJECTED' | 'COMPLETED'
  ) {
    const feedback = reviewFeedbackMap[submissionId] || '';
    const res = await fetch(`/api/admin/tasks/${taskId}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ submissionId, decision, feedback }),
    });
    if (res.ok) {
      setBanner(`Submission marked ${decision.replace(/_/g, ' ')}.`);
      await Promise.all([refreshTasks(), refreshOverview()]);
    }
  }

  async function moderateMember(userId: string, action: 'suspend' | 'reinstate') {
    await fetch('/api/admin/members', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, action, reason: `Admin ${action} via console` }),
    });
    await Promise.all([refreshMembers(), refreshOverview()]);
  }

  async function moderateReferral(referralId: string, action: 'reject' | 'restore' | 'flag_fraud' | 'clear_fraud') {
    const reason = prompt(`Audit reason for "${action}":`, 'Admin review verification');
    if (!reason) return;
    await fetch('/api/admin/referrals', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ referralId, action, reason }),
    });
    await Promise.all([refreshReferrals(), refreshMembers(), refreshOverview()]);
  }

  async function saveCampaignSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/campaign', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        key: 'landing',
        value: {
          heroHeadline,
          heroSubtext,
          heroImages: heroImagesText
            .split(/\r?\n/)
            .map((s) => s.trim())
            .filter(Boolean),
        },
      }),
    });
    if (res.ok) setBanner('Landing page campaign configuration saved cleanly.');
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111]">
      {/* Black + Yellow Admin Header */}
      <header className="border-b border-white/10 bg-[#111111] text-white">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-[6px] bg-[#F5A000] font-bold text-[#111111]">
              SA
            </div>
            <div>
              <p className="text-base font-bold leading-tight">Slum Art Administrator Console</p>
              <p className="text-xs text-[#F5A000]">
                Signed in as {adminName} ({adminEmail})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs font-medium">
            <Link
              href="/dashboard"
              className="rounded-[4px] border border-white/25 px-3.5 py-2 hover:border-[#F5A000] hover:text-[#F5A000]"
            >
              Preview Streaming Dashboard
            </Link>
            <Link
              href="/"
              className="rounded-[6px] bg-[#F5A000] px-3.5 py-2 text-[#111111] hover:bg-[#E09200]"
            >
              View Public Site
            </Link>
          </div>
        </div>

        {/* Navigation tabs */}
        <div className="mx-auto flex max-w-[1400px] gap-1 overflow-x-auto px-5">
          {(
            [
              ['overview', 'Overview'],
              ['members', 'Members'],
              ['referrals', 'Referrals & Fraud'],
              ['content', 'Movies & Content'],
              ['tasks', 'Tasks & Reviews'],
              ['campaign', 'Landing & Media'],
            ] as [Tab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`border-b-2 px-4 py-3 text-xs font-medium transition whitespace-nowrap ${
                tab === id
                  ? 'border-[#F5A000] text-[#F5A000]'
                  : 'border-transparent text-white/70 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-5 py-8">
        {banner && (
          <div className="mb-6 flex items-center justify-between rounded-[8px] border border-[#F5A000] bg-white px-4 py-3 text-sm font-medium text-[#111111]">
            <span>{banner}</span>
            <button type="button" onClick={() => setBanner(null)} className="text-xs underline">
              Dismiss
            </button>
          </div>
        )}

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {[
                ['Registered Users', stats?.totalUsers ?? '—'],
                ['Verified Paid Members', stats?.paidMembers ?? '—'],
                ['Awaiting 3 Referrals', stats?.awaitingReferrals ?? '—'],
                ['Active Unlocked Members', stats?.activeMembers ?? '—'],
                ['Verified Funds (NGN)', stats ? `₦${stats.totalVerifiedFundsNgn.toLocaleString()}` : '—'],
                ['Qualifying Payments', stats?.totalQualifyingPayments ?? '—'],
                ['Referral Conversion', stats ? `${stats.referralConversionRate}%` : '—'],
                ['Published Content', stats ? `${stats.publishedMedia} / ${stats.totalMedia}` : '—'],
                ['Active Tasks', stats?.activeTasks ?? '—'],
                ['Pending Reviews', stats?.pendingSubmissions ?? '—'],
              ].map(([label, val]) => (
                <div key={label} className="rounded-[8px] border border-[#e5e7eb] bg-white p-5">
                  <p className="text-xs text-[#525252]">{label}</p>
                  <p className="mt-2 text-3xl font-bold text-[#111111]">{val}</p>
                </div>
              ))}
            </div>

            <div className="rounded-[8px] border border-[#e5e7eb] bg-white p-6">
              <h2 className="text-lg font-medium text-[#111111]">Recent Audit Trail</h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#e5e7eb] text-[#525252]">
                      <th className="py-2 pr-4 font-medium">Action</th>
                      <th className="py-2 pr-4 font-medium">Entity</th>
                      <th className="py-2 font-medium">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {audits.map((a) => (
                      <tr key={a.id} className="border-b border-[#e5e7eb]/60">
                        <td className="py-2.5 pr-4 font-mono font-medium text-[#111111]">{a.action}</td>
                        <td className="py-2.5 pr-4">{a.entity_type}</td>
                        <td className="py-2.5 text-[#525252]">{new Date(a.created_at).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* MEMBERS */}
        {tab === 'members' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-3">
                <input
                  type="search"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Search name, email, ref code..."
                  className="w-64 rounded-[6px] border border-[#e5e7eb] bg-white px-4 py-2 text-sm outline-none focus:border-[#111111]"
                />
                <select
                  value={memberStatusFilter}
                  onChange={(e) => setMemberStatusFilter(e.target.value)}
                  className="rounded-[6px] border border-[#e5e7eb] bg-white px-3 py-2 text-sm"
                >
                  <option value="">All Statuses</option>
                  <option value="REGISTERED">REGISTERED</option>
                  <option value="PAYMENT_PENDING">PAYMENT_PENDING</option>
                  <option value="PAID_PENDING_REFERRALS">PAID_PENDING_REFERRALS</option>
                  <option value="REFERRALS_IN_PROGRESS">REFERRALS_IN_PROGRESS</option>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="SUSPENDED">SUSPENDED</option>
                </select>
              </div>
              <a
                href="/api/admin/members?format=csv"
                className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#111111] px-4 text-xs font-medium text-white hover:bg-[#F5A000] hover:text-[#111111]"
              >
                Export CSV Report ↓
              </a>
            </div>

            <div className="overflow-x-auto rounded-[8px] border border-[#e5e7eb] bg-white">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e5e7eb] bg-[#FAFAFA] text-[#525252]">
                    <th className="p-3.5 font-medium">Member</th>
                    <th className="p-3.5 font-medium">Status</th>
                    <th className="p-3.5 font-medium">Initial Pay</th>
                    <th className="p-3.5 font-medium">Referrals</th>
                    <th className="p-3.5 font-medium">Code</th>
                    <th className="p-3.5 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((m) => (
                    <tr key={m.id} className="border-b border-[#e5e7eb]">
                      <td className="p-3.5">
                        <p className="font-medium text-[#111111]">{m.full_name}</p>
                        <p className="text-[#525252]">{m.email}</p>
                      </td>
                      <td className="p-3.5 font-mono">{m.membership_status}</td>
                      <td className="p-3.5">
                        {m.verifiedInitialPayment ? `Paid (₦${m.totalPaidNgn.toLocaleString()})` : 'Unpaid'}
                      </td>
                      <td className="p-3.5">{m.verifiedReferralCount} / 3</td>
                      <td className="p-3.5 font-mono">{m.referralCode || '—'}</td>
                      <td className="p-3.5">
                        {m.membership_status === 'SUSPENDED' ? (
                          <button
                            type="button"
                            onClick={() => moderateMember(m.id, 'reinstate')}
                            className="rounded-[4px] bg-[#F5A000] px-3 py-1 font-medium text-[#111111]"
                          >
                            Reinstate
                          </button>
                        ) : (
                          m.role !== 'admin' && (
                            <button
                              type="button"
                              onClick={() => moderateMember(m.id, 'suspend')}
                              className="rounded-[4px] border border-red-300 px-3 py-1 text-red-700 hover:bg-red-50"
                            >
                              Suspend
                            </button>
                          )
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* REFERRALS */}
        {tab === 'referrals' && (
          <div className="overflow-x-auto rounded-[8px] border border-[#e5e7eb] bg-white">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#e5e7eb] bg-[#FAFAFA] text-[#525252]">
                  <th className="p-3.5 font-medium">Referrer</th>
                  <th className="p-3.5 font-medium">Referred Account</th>
                  <th className="p-3.5 font-medium">Code</th>
                  <th className="p-3.5 font-medium">Status</th>
                  <th className="p-3.5 font-medium">Fraud Check</th>
                  <th className="p-3.5 font-medium">Audit Actions</th>
                </tr>
              </thead>
              <tbody>
                {referrals.map((r) => (
                  <tr key={r.id} className="border-b border-[#e5e7eb]">
                    <td className="p-3.5">
                      <p className="font-medium">{r.referrer?.full_name || '—'}</p>
                      <p className="text-[#525252]">{r.referrer?.email}</p>
                    </td>
                    <td className="p-3.5">
                      <p className="font-medium">{r.referred?.full_name || '—'}</p>
                      <p className="text-[#525252]">{r.referred?.email}</p>
                    </td>
                    <td className="p-3.5 font-mono">{r.code}</td>
                    <td className="p-3.5 font-mono font-medium">{r.referral_status}</td>
                    <td className="p-3.5">
                      {r.fraud_flag ? (
                        <span className="rounded-[4px] bg-red-100 px-2 py-0.5 text-red-800">
                          FLAGGED: {r.fraud_reason || 'Suspicious'}
                        </span>
                      ) : (
                        <span className="text-emerald-700 font-medium">Clean</span>
                      )}
                    </td>
                    <td className="p-3.5 space-x-2">
                      {r.referral_status !== 'REJECTED' ? (
                        <button
                          type="button"
                          onClick={() => moderateReferral(r.id, 'reject')}
                          className="rounded-[4px] border border-red-300 px-2.5 py-1 text-red-700"
                        >
                          Reject
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => moderateReferral(r.id, 'restore')}
                          className="rounded-[4px] bg-[#F5A000] px-2.5 py-1 font-medium text-[#111111]"
                        >
                          Restore
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* CONTENT */}
        {tab === 'content' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={createMedia}
              className="space-y-4 rounded-[8px] border border-[#e5e7eb] bg-white p-6 lg:col-span-5"
            >
              <h2 className="text-xl font-medium text-[#111111]">
                Upload &amp; Publish Streaming Content
              </h2>

              <div>
                <label className="block text-xs text-[#111111]">Title</label>
                <input
                  required
                  value={mediaTitle}
                  onChange={(e) => setMediaTitle(e.target.value)}
                  placeholder="E.g. Bottles Across Lagos: Documentary"
                  className="mt-1 w-full rounded-[6px] border border-[#e5e7eb] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-[#111111]">Description / Synopsis</label>
                <textarea
                  rows={3}
                  value={mediaDesc}
                  onChange={(e) => setMediaDesc(e.target.value)}
                  className="mt-1 w-full rounded-[6px] border border-[#e5e7eb] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-[#111111]">Type</label>
                  <select
                    value={mediaType}
                    onChange={(e) => setMediaType(e.target.value)}
                    className="mt-1 w-full rounded-[6px] border border-[#e5e7eb] px-3 py-2.5 text-sm"
                  >
                    <option value="movie">Movie</option>
                    <option value="series">Series</option>
                    <option value="documentary">Documentary</option>
                    <option value="education">Creative Education</option>
                    <option value="behind_the_scenes">Behind the Scenes</option>
                    <option value="exclusive">Exclusive Campaign</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-[#111111]">Category</label>
                  <select
                    value={mediaCatId}
                    onChange={(e) => setMediaCatId(e.target.value)}
                    className="mt-1 w-full rounded-[6px] border border-[#e5e7eb] px-3 py-2.5 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-[#111111]">Duration (Minutes)</label>
                  <input
                    type="number"
                    min={0}
                    value={mediaDurationMin}
                    onChange={(e) => setMediaDurationMin(e.target.value)}
                    className="mt-1 w-full rounded-[6px] border border-[#e5e7eb] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#111111]">Tags (comma separated)</label>
                  <input
                    value={mediaTags}
                    onChange={(e) => setMediaTags(e.target.value)}
                    placeholder="nigeria, art, doc"
                    className="mt-1 w-full rounded-[6px] border border-[#e5e7eb] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="rounded-[6px] border border-[#e5e7eb] bg-[#FAFAFA] p-3.5 space-y-2">
                <label className="block text-xs text-[#111111]">
                  Cover Artwork (Upload or Paste URL)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingAsset}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFileUpload('thumbnail', f);
                  }}
                  className="text-xs"
                />
                <input
                  value={mediaThumbUrl}
                  onChange={(e) => setMediaThumbUrl(e.target.value)}
                  placeholder="https://... or /slumart-ui/..."
                  className="w-full rounded-[4px] border border-[#e5e7eb] bg-white px-3 py-2 text-xs"
                />
              </div>

              <div className="rounded-[6px] border border-[#e5e7eb] bg-[#FAFAFA] p-3.5 space-y-2">
                <label className="block text-xs text-[#111111]">
                  Private Video Upload (≤50MB) OR External Stream URL
                </label>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  disabled={uploadingAsset}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFileUpload('video', f);
                  }}
                  className="text-xs"
                />
                {mediaVideoPath && (
                  <p className="text-[11px] text-emerald-700">Stored privately: {mediaVideoPath}</p>
                )}
                <input
                  value={mediaStreamUrl}
                  onChange={(e) => setMediaStreamUrl(e.target.value)}
                  placeholder="External MP4/HLS playback URL (optional)"
                  className="w-full rounded-[4px] border border-[#e5e7eb] bg-white px-3 py-2 text-xs"
                />
              </div>

              <div className="flex items-center gap-6 text-xs">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={mediaPublished}
                    onChange={(e) => setMediaPublished(e.target.checked)}
                  />
                  Publish immediately
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={mediaFeatured}
                    onChange={(e) => setMediaFeatured(e.target.checked)}
                  />
                  Set as Dashboard Hero
                </label>
              </div>

              <button
                type="submit"
                disabled={uploadingAsset}
                className="inline-flex w-full min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-5 text-sm font-medium text-[#111111] hover:bg-[#E09200] disabled:opacity-60"
              >
                {uploadingAsset ? 'Uploading File...' : 'Save & Publish Release'}
              </button>
            </form>

            <div className="space-y-5 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2 rounded-[8px] border border-[#e5e7eb] bg-white p-4">
                <input
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="New content category name..."
                  className="flex-1 rounded-[6px] border border-[#e5e7eb] px-3.5 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={createCategory}
                  className="rounded-[6px] bg-[#111111] px-4 py-2 text-xs font-medium text-white"
                >
                  + Add Category
                </button>
              </div>

              <div className="space-y-3">
                {mediaList.length === 0 ? (
                  <div className="rounded-[8px] border border-[#e5e7eb] bg-white p-8 text-center text-sm text-[#525252]">
                    No media items uploaded yet. Create your first release using the form on the left.
                  </div>
                ) : (
                  mediaList.map((m) => (
                    <div
                      key={m.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-[8px] border border-[#e5e7eb] bg-white p-4"
                    >
                      <div className="flex items-center gap-3.5">
                        <img
                          src={m.thumbnail_url || '/slumart-ui/pet-school-unveiling-1600.jpg'}
                          alt={m.title}
                          className="h-14 w-24 rounded-[4px] object-cover bg-black"
                        />
                        <div>
                          <p className="text-base font-medium text-[#111111]">{m.title}</p>
                          <p className="text-xs text-[#525252]">
                            {m.content_type} • {m.published ? 'Published' : 'Draft'}{' '}
                            {m.featured ? '• Featured Hero' : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => toggleMedia(m.id, { published: !m.published })}
                          className="rounded-[4px] border border-[#e5e7eb] px-3 py-1.5"
                        >
                          {m.published ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleMedia(m.id, { featured: !m.featured })}
                          className="rounded-[4px] border border-[#e5e7eb] px-3 py-1.5"
                        >
                          {m.featured ? 'Unfeature' : 'Feature'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteMedia(m.id)}
                          className="rounded-[4px] border border-red-300 px-3 py-1.5 text-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TASKS & SUBMISSIONS */}
        {tab === 'tasks' && (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={createTask}
              className="space-y-4 rounded-[8px] border border-[#e5e7eb] bg-white p-6 lg:col-span-5"
            >
              <h2 className="text-xl font-medium text-[#111111]">Create Campaign Task</h2>
              <div>
                <label className="block text-xs text-[#111111]">Title</label>
                <input
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="Community Creative Reflection Essay"
                  className="mt-1 w-full rounded-[6px] border border-[#e5e7eb] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#111111]">Description</label>
                <textarea
                  rows={2}
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  className="mt-1 w-full rounded-[6px] border border-[#e5e7eb] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#111111]">Instructions</label>
                <textarea
                  rows={3}
                  value={taskInstr}
                  onChange={(e) => setTaskInstr(e.target.value)}
                  className="mt-1 w-full rounded-[6px] border border-[#e5e7eb] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs text-[#111111]">Priority</label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value)}
                    className="mt-1 w-full rounded-[6px] border border-[#e5e7eb] px-2.5 py-2 text-xs"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#111111]">Audience</label>
                  <select
                    value={taskTarget}
                    onChange={(e) => setTaskTarget(e.target.value)}
                    className="mt-1 w-full rounded-[6px] border border-[#e5e7eb] px-2.5 py-2 text-xs"
                  >
                    <option value="all_active">All Active Members</option>
                    <option value="public">Public Task</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#111111]">Deadline</label>
                  <input
                    type="date"
                    value={taskDeadline}
                    onChange={(e) => setTaskDeadline(e.target.value)}
                    className="mt-1 w-full rounded-[6px] border border-[#e5e7eb] px-2.5 py-2 text-xs"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex w-full min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-5 text-sm font-medium text-[#111111] hover:bg-[#E09200]"
              >
                Publish &amp; Assign Task
              </button>

              {tasks.length > 0 && (
                <div className="pt-4 border-t border-[#e5e7eb] space-y-2">
                  <p className="text-xs text-[#525252]">Existing Tasks ({tasks.length})</p>
                  {tasks.map((t) => (
                    <div key={t.id} className="flex items-center justify-between rounded-[6px] bg-[#FAFAFA] px-3 py-2 text-xs">
                      <span className="font-medium">{t.title}</span>
                      <span>{t.task_status}</span>
                    </div>
                  ))}
                </div>
              )}
            </form>

            <div className="space-y-4 lg:col-span-7">
              <h2 className="text-xl font-medium text-[#111111]">
                Member Submissions Queue ({submissions.length})
              </h2>
              {submissions.length === 0 ? (
                <div className="rounded-[8px] border border-[#e5e7eb] bg-white p-8 text-center text-sm text-[#525252]">
                  No member task submissions yet.
                </div>
              ) : (
                submissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="rounded-[8px] border border-[#e5e7eb] bg-white p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-base font-medium text-[#111111]">
                          {sub.task?.title || 'Task'}
                        </p>
                        <p className="text-xs text-[#525252]">
                          {sub.member?.full_name} ({sub.member?.email}) •{' '}
                          {new Date(sub.submitted_at).toLocaleString()}
                        </p>
                      </div>
                      <span className="rounded-[4px] bg-[#111111] px-2.5 py-1 text-xs text-white">
                        {sub.submission_status}
                      </span>
                    </div>

                    {sub.submission_text && (
                      <p className="rounded-[6px] bg-[#FAFAFA] p-3 text-sm whitespace-pre-wrap">
                        {sub.submission_text}
                      </p>
                    )}

                    {sub.submission_link && (
                      <a
                        href={sub.submission_link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block text-xs font-medium text-[#111111] underline"
                      >
                        Submission Link: {sub.submission_link} ↗
                      </a>
                    )}

                    {sub.attachments?.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {sub.attachments.map((att, idx) =>
                          att.downloadUrl ? (
                            <a
                              key={idx}
                              href={att.downloadUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-[4px] border border-[#e5e7eb] px-3 py-1 text-xs text-[#111111]"
                            >
                              Download {att.name || `Attachment ${idx + 1}`} ↓
                            </a>
                          ) : null
                        )}
                      </div>
                    )}

                    <div className="flex flex-col gap-2 pt-2 sm:flex-row">
                      <input
                        value={reviewFeedbackMap[sub.id] ?? sub.reviewer_feedback ?? ''}
                        onChange={(e) =>
                          setReviewFeedbackMap((prev) => ({ ...prev, [sub.id]: e.target.value }))
                        }
                        placeholder="Optional reviewer feedback..."
                        className="flex-1 rounded-[6px] border border-[#e5e7eb] px-3 py-2 text-xs"
                      />
                      <div className="flex flex-wrap gap-1.5 text-xs font-medium">
                        <button
                          type="button"
                          onClick={() => reviewSubmission(sub.task_id, sub.id, 'APPROVED')}
                          className="rounded-[4px] bg-[#F5A000] px-3 py-2 text-[#111111]"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => reviewSubmission(sub.task_id, sub.id, 'REVISION_REQUIRED')}
                          className="rounded-[4px] border border-[#e5e7eb] bg-[#FAFAFA] px-3 py-2 text-[#111111]"
                        >
                          Request Revision
                        </button>
                        <button
                          type="button"
                          onClick={() => reviewSubmission(sub.task_id, sub.id, 'COMPLETED')}
                          className="rounded-[4px] bg-[#111111] px-3 py-2 text-white"
                        >
                          Mark Completed
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* CAMPAIGN CMS */}
        {tab === 'campaign' && (
          <form
            onSubmit={saveCampaignSettings}
            className="max-w-3xl space-y-5 rounded-[8px] border border-[#e5e7eb] bg-white p-6"
          >
            <h2 className="text-xl font-medium text-[#111111]">
              Public Landing Page Hero &amp; Campaign Photos
            </h2>

            <div>
              <label className="block text-xs text-[#111111]">Hero Headline</label>
              <textarea
                rows={2}
                value={heroHeadline}
                onChange={(e) => setHeroHeadline(e.target.value)}
                className="mt-1 w-full rounded-[6px] border border-[#e5e7eb] px-3.5 py-2.5 text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs text-[#111111]">Hero Supporting Copy</label>
              <textarea
                rows={3}
                value={heroSubtext}
                onChange={(e) => setHeroSubtext(e.target.value)}
                className="mt-1 w-full rounded-[6px] border border-[#e5e7eb] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-[#111111]">
                Upload New Campaign Photograph (Added to Hero Gallery)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileUpload('campaign', f);
                }}
                className="mt-1 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs text-[#111111]">
                Hero Gallery Image URLs (One per line)
              </label>
              <textarea
                rows={4}
                value={heroImagesText}
                onChange={(e) => setHeroImagesText(e.target.value)}
                className="mt-1 w-full rounded-[6px] border border-[#e5e7eb] px-3.5 py-2.5 font-mono text-xs"
              />
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#F5A000] px-6 text-sm font-medium text-[#111111] hover:bg-[#E09200]"
            >
              Save Landing Configuration
            </button>
          </form>
        )}
      </main>
    </div>
  );
}

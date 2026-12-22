'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { SlumArtLogo } from '@/components/SlumArtLogo';

type Tab = 'overview' | 'members' | 'referrals' | 'artworks' | 'content' | 'tasks' | 'campaign';

interface OverviewStats {
  totalUsers: number;
  paidMembers: number;
  awaitingReferrals: number;
  paidAndCompleted: number;
  activeMembers: number;
  noAccessYet: number;
  referrersCount: number;
  referralConversionRate: number;
  totalReferrals: number;
  verifiedReferrals: number;
  totalQualifyingPayments: number;
  totalVerifiedFundsNgn: number;
  totalMedia: number;
  publishedMedia: number;
  activeTasks: number;
  pendingSubmissions: number;
  artworkOrdersTotal: number;
  artworkOrdersPaid: number;
  artworkRevenueNgn: number;
}

interface ReferredPersonSummary {
  id: string;
  referredUserId: string;
  fullName: string;
  email: string;
  referralStatus: string;
  fraudFlag: boolean;
  verifiedAt: string | null;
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
  totalReferralsCount: number;
  pendingReferralsCount: number;
  referredPeople: ReferredPersonSummary[];
  referredBy: { id: string; fullName: string; email: string } | null;
  manualAccessGranted: boolean;
  grantInfo: { grantedAt: string; grantedBy: string; reason?: string | null } | null;
  hasSlumFilmsAccess: boolean;
  paidAndCompleted: boolean;
  accessSegment: 'suspended' | 'completed' | 'granted' | 'paid_waiting' | 'no_access_unpaid';
  totalPaidNgn: number;
  created_at: string;
}

interface MemberCounts {
  total: number;
  paidAndCompleted: number;
  hasReferrals: number;
  paidWaiting: number;
  noAccessYet: number;
  hasAccess: number;
  suspended: number;
}

interface ArtworkOrderRow {
  id: string;
  artwork_id: string;
  artwork_title: string;
  artwork_image: string;
  price_kobo: number;
  currency: string;
  buyer_name: string;
  buyer_email: string;
  buyer_phone: string;
  house_address: string;
  city: string;
  state: string;
  payment_reference: string | null;
  status: string;
  paid_at: string | null;
  created_at: string;
}

interface ArtworkSummary {
  totalOrders: number;
  paidOrders: number;
  pendingOrders: number;
  shippedOrDelivered: number;
  totalRevenueNgn: number;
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
  private_video_storage_path: string | null;
  streaming_asset_id: string | null;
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
  const [memberCounts, setMemberCounts] = useState<MemberCounts | null>(null);
  const [memberSearch, setMemberSearch] = useState('');
  const [memberStatusFilter, setMemberStatusFilter] = useState('');
  const [memberSegment, setMemberSegment] = useState<string>('all');
  const [expandedMemberIds, setExpandedMemberIds] = useState<Record<string, boolean>>({});
  const [grantEmailInput, setGrantEmailInput] = useState('');
  const [grantReasonInput, setGrantReasonInput] = useState('');
  const [grantingEmail, setGrantingEmail] = useState(false);

  const [referrals, setReferrals] = useState<ReferralRow[]>([]);
  const [referrerMembers, setReferrerMembers] = useState<MemberRow[]>([]);
  const [artworkOrders, setArtworkOrders] = useState<ArtworkOrderRow[]>([]);
  const [artworkSummary, setArtworkSummary] = useState<ArtworkSummary | null>(null);
  const [artworkSearch, setArtworkSearch] = useState('');
  const [artworkStatusFilter, setArtworkStatusFilter] = useState('');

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
  const [heroHeadline, setHeroHeadline] = useState('Every Child Deserves the Chance to Become Great');
  const [heroSubtext, setHeroSubtext] = useState(
    "Through art, education and innovation, we're building brighter futures for every Nigerian child."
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
    if (memberSegment && memberSegment !== 'all') p.set('segment', memberSegment);
    const res = await fetch(`/api/admin/members?${p.toString()}`, { cache: 'no-store' });
    const json = await res.json();
    if (json?.ok) {
      setMembers(json.members || []);
      if (json.counts) setMemberCounts(json.counts);
    }
  }

  async function refreshReferrals() {
    const [refRes, memRes] = await Promise.all([
      fetch('/api/admin/referrals', { cache: 'no-store' }),
      fetch('/api/admin/members?segment=has_referrals', { cache: 'no-store' }),
    ]);
    const refJson = await refRes.json();
    const memJson = await memRes.json();
    if (refJson?.ok) setReferrals(refJson.referrals || []);
    if (memJson?.ok) setReferrerMembers(memJson.members || []);
  }

  async function refreshArtworks() {
    const p = new URLSearchParams();
    if (artworkSearch) p.set('q', artworkSearch);
    if (artworkStatusFilter) p.set('status', artworkStatusFilter);
    const res = await fetch(`/api/admin/artworks?${p.toString()}`, { cache: 'no-store' });
    const json = await res.json();
    if (json?.ok) {
      setArtworkOrders(json.orders || []);
      if (json.summary) setArtworkSummary(json.summary);
    }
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
    refreshArtworks();
    refreshContent();
    refreshTasks();
    refreshCampaign();
  }, []);

  useEffect(() => {
    refreshMembers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memberSearch, memberStatusFilter, memberSegment]);

  useEffect(() => {
    if (tab === 'artworks') refreshArtworks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [artworkSearch, artworkStatusFilter]);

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
    if (!mediaVideoPath.trim() && !mediaStreamUrl.trim()) {
      setBanner('Please upload a video file (≤50MB) or paste a video stream URL before publishing.');
      return;
    }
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

  async function moderateMember(
    userId: string,
    action: 'suspend' | 'reinstate' | 'grant' | 'revoke_grant',
    label?: string
  ) {
    setBanner(null);
    const res = await fetch('/api/admin/members', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, action, reason: `Admin ${action} via console` }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      setBanner(`Member update failed: ${json?.error || 'Error'}`);
      return;
    }
    const actionLabels: Record<typeof action, string> = {
      suspend: 'Suspended SlumFilms access for',
      reinstate: 'Reinstated',
      grant: 'Granted SlumFilms access to',
      revoke_grant: 'Revoked manual SlumFilms grant for',
    };
    setBanner(`${actionLabels[action]} ${label || 'member'}.`);
    await Promise.all([refreshMembers(), refreshOverview()]);
  }

  async function grantAccessByEmail(e: React.FormEvent) {
    e.preventDefault();
    const targetEmail = grantEmailInput.trim();
    if (!targetEmail) return;
    setGrantingEmail(true);
    setBanner(null);
    try {
      const res = await fetch('/api/admin/members', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: targetEmail,
          action: 'grant',
          reason: grantReasonInput.trim() || 'Granted SlumFilms access by admin',
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setBanner(`Grant failed: ${json?.error || 'Could not grant access'}`);
        return;
      }
      setGrantEmailInput('');
      setGrantReasonInput('');
      setBanner(`Granted SlumFilms access to ${targetEmail}.`);
      await Promise.all([refreshMembers(), refreshOverview()]);
    } finally {
      setGrantingEmail(false);
    }
  }

  async function updateArtworkStatus(
    orderId: string,
    status: 'pending' | 'confirmed' | 'shipped' | 'delivered'
  ) {
    setBanner(null);
    const res = await fetch('/api/admin/artworks', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, status }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      setBanner(`Artwork update failed: ${json?.error || 'Error'}`);
      return;
    }
    setBanner(`Artwork order marked as ${status}.`);
    await Promise.all([refreshArtworks(), refreshOverview()]);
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
          <div className="flex items-center gap-4">
            <SlumArtLogo tone="light" compact />
            <div className="border-l border-white/15 pl-4">
              <p className="text-sm font-bold leading-tight">Administrator Console</p>
              <p className="text-xs text-[#F5A000]">
                {adminName} ({adminEmail})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs font-medium">
            <Link
              href="/slumfilms"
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
              ['members', 'Members & Access'],
              ['referrals', 'Referrals & Leaderboard'],
              ['artworks', 'Artwork Purchases'],
              ['content', 'Add Videos & Content'],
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
              {id === 'artworks' && artworkSummary ? ` (${artworkSummary.paidOrders})` : ''}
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
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ['Registered Users', stats?.totalUsers ?? '—'],
                ['Paid & 3/3 Referred Complete', stats?.paidAndCompleted ?? '—'],
                ['People Who Have Referred', stats?.referrersCount ?? '—'],
                ['No SlumFilms Access Yet', stats?.noAccessYet ?? '—'],
                ['Active SlumFilms Access (Incl. Grants)', stats?.activeMembers ?? '—'],
                ['Paid · Waiting Referrals', stats?.awaitingReferrals ?? '—'],
                ['Total Referrals (Verified)', stats ? `${stats.totalReferrals} (${stats.verifiedReferrals} paid)` : '—'],
                ['Membership Funds (NGN)', stats ? `₦${stats.totalVerifiedFundsNgn.toLocaleString()}` : '—'],
                ['Artwork Purchases (Paid / Total)', stats ? `${stats.artworkOrdersPaid} / ${stats.artworkOrdersTotal}` : '—'],
                ['Artwork Revenue (NGN)', stats ? `₦${stats.artworkRevenueNgn.toLocaleString()}` : '—'],
                ['Published Videos', stats ? `${stats.publishedMedia} / ${stats.totalMedia}` : '—'],
                ['Pending Task Reviews', stats?.pendingSubmissions ?? '—'],
              ].map(([label, val]) => (
                <div key={label} className="rounded-[8px] border border-[#e5e7eb] bg-white p-5">
                  <p className="text-xs text-[#525252]">{label}</p>
                  <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#111111]">{val}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setMemberSegment('paid_completed');
                  setTab('members');
                }}
                className="rounded-[6px] bg-[#111111] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#F5A000] hover:text-[#111111]"
              >
                View Paid &amp; 3/3 Referred →
              </button>
              <button
                type="button"
                onClick={() => {
                  setMemberSegment('no_access');
                  setTab('members');
                }}
                className="rounded-[6px] border border-[#e5e7eb] bg-white px-4 py-2.5 text-xs font-semibold text-[#111111] hover:border-[#111111]"
              >
                View People Without Access Yet →
              </button>
              <button
                type="button"
                onClick={() => {
                  setMemberSegment('has_referrals');
                  setTab('members');
                }}
                className="rounded-[6px] border border-[#e5e7eb] bg-white px-4 py-2.5 text-xs font-semibold text-[#111111] hover:border-[#111111]"
              >
                View Referrers &amp; Counts →
              </button>
              <button
                type="button"
                onClick={() => setTab('artworks')}
                className="rounded-[6px] border border-[#e5e7eb] bg-white px-4 py-2.5 text-xs font-semibold text-[#111111] hover:border-[#111111]"
              >
                View Artwork Purchases →
              </button>
              <button
                type="button"
                onClick={() => setTab('content')}
                className="rounded-[6px] bg-[#F5A000] px-4 py-2.5 text-xs font-bold text-[#111111] hover:bg-[#E09200]"
              >
                + Add Video to SlumFilms
              </button>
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

        {/* MEMBERS & ACCESS */}
        {tab === 'members' && (
          <div className="space-y-5">
            {/* Quick Grant SlumFilms Access to Anyone by Email */}
            <form
              onSubmit={grantAccessByEmail}
              className="flex flex-wrap items-end gap-3 rounded-[8px] border border-[#F5A000]/60 bg-[#FFFDF5] p-4"
            >
              <div className="flex-1 min-w-[220px]">
                <label className="block text-xs font-bold text-[#111111]">
                  Grant SlumFilms Access to Anyone (Member Email)
                </label>
                <input
                  type="email"
                  required
                  value={grantEmailInput}
                  onChange={(e) => setGrantEmailInput(e.target.value)}
                  placeholder="member@example.com"
                  className="mt-1 min-h-[40px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 text-sm outline-none focus:border-[#111111]"
                />
              </div>
              <div className="flex-1 min-w-[180px]">
                <label className="block text-xs font-semibold text-[#525252]">Reason (optional)</label>
                <input
                  type="text"
                  value={grantReasonInput}
                  onChange={(e) => setGrantReasonInput(e.target.value)}
                  placeholder="Sponsor / partner / manual approval"
                  className="mt-1 min-h-[40px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 text-sm outline-none focus:border-[#111111]"
                />
              </div>
              <button
                type="submit"
                disabled={grantingEmail}
                className="inline-flex min-h-[40px] items-center justify-center rounded-[6px] bg-[#111111] px-5 text-xs font-bold text-[#F5A000] transition hover:bg-[#F5A000] hover:text-[#111111] disabled:opacity-60"
              >
                {grantingEmail ? 'Granting...' : 'Grant SlumFilms Access →'}
              </button>
            </form>

            {/* Access & Referral Segment Pills */}
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['all', `All Users (${memberCounts?.total ?? members.length})`],
                  ['paid_completed', `Paid & 3/3 Referred (${memberCounts?.paidAndCompleted ?? 0})`],
                  ['has_referrals', `People Who Referred (${memberCounts?.hasReferrals ?? 0})`],
                  ['paid_waiting', `Paid · Waiting Referrals (${memberCounts?.paidWaiting ?? 0})`],
                  ['no_access', `No Access Yet (${memberCounts?.noAccessYet ?? 0})`],
                  ['has_access', `Has SlumFilms Access (${memberCounts?.hasAccess ?? 0})`],
                  ['suspended', `Suspended (${memberCounts?.suspended ?? 0})`],
                ] as [string, string][]
              ).map(([segId, segLabel]) => (
                <button
                  key={segId}
                  type="button"
                  onClick={() => setMemberSegment(segId)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    memberSegment === segId
                      ? 'bg-[#111111] text-[#F5A000]'
                      : 'border border-[#e5e7eb] bg-white text-[#111111] hover:border-[#111111]'
                  }`}
                >
                  {segLabel}
                </button>
              ))}
            </div>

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
                    <th className="p-3.5 font-medium">Payment</th>
                    <th className="p-3.5 font-medium">Referrals Made</th>
                    <th className="p-3.5 font-medium">SlumFilms Access</th>
                    <th className="p-3.5 font-medium">Code</th>
                    <th className="p-3.5 font-medium">Access Controls</th>
                  </tr>
                </thead>
                <tbody>
                  {members.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-sm text-[#525252]">
                        No members match the selected filter.
                      </td>
                    </tr>
                  ) : (
                    members.map((m) => {
                      const isExpanded = Boolean(expandedMemberIds[m.id]);
                      return (
                        <tr key={m.id} className="border-b border-[#e5e7eb] align-top">
                          <td className="p-3.5">
                            <p className="font-semibold text-[#111111]">{m.full_name}</p>
                            <p className="text-[#525252]">{m.email}</p>
                            {m.referredBy && (
                              <p className="mt-1 text-[11px] text-[#64748B]">
                                Referred by: <span className="font-medium text-[#111111]">{m.referredBy.fullName}</span>
                              </p>
                            )}
                          </td>
                          <td className="p-3.5">
                            {m.verifiedInitialPayment ? (
                              <span className="inline-block rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-800">
                                Paid (₦{m.totalPaidNgn.toLocaleString()})
                              </span>
                            ) : (
                              <span className="inline-block rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                                Unpaid
                              </span>
                            )}
                          </td>
                          <td className="p-3.5">
                            <div className="font-semibold text-[#111111]">
                              {m.totalReferralsCount} referred ·{' '}
                              <span className="text-[#B45309]">{m.verifiedReferralCount}/3 paid</span>
                            </div>
                            {m.referredPeople.length > 0 && (
                              <div className="mt-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedMemberIds((prev) => ({
                                      ...prev,
                                      [m.id]: !prev[m.id],
                                    }))
                                  }
                                  className="text-[11px] font-semibold text-[#111111] underline"
                                >
                                  {isExpanded
                                    ? 'Hide referred people ▲'
                                    : `See ${m.referredPeople.length} referred ▼`}
                                </button>
                                {isExpanded && (
                                  <ul className="mt-2 space-y-1 rounded bg-[#F8FAFC] p-2 border border-[#e5e7eb]">
                                    {m.referredPeople.map((rp) => (
                                      <li key={rp.id} className="flex items-center justify-between gap-2 text-[11px]">
                                        <span className="truncate max-w-[170px]" title={rp.email}>
                                          {rp.fullName} ({rp.email})
                                        </span>
                                        <span
                                          className={`shrink-0 rounded px-1.5 py-0.5 font-semibold ${
                                            rp.referralStatus === 'VERIFIED' && !rp.fraudFlag
                                              ? 'bg-emerald-100 text-emerald-800'
                                              : rp.referralStatus === 'REJECTED' || rp.fraudFlag
                                              ? 'bg-red-100 text-red-800'
                                              : 'bg-amber-100 text-amber-800'
                                          }`}
                                        >
                                          {rp.referralStatus === 'VERIFIED' ? 'Paid ✓' : rp.referralStatus}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="p-3.5">
                            {m.role === 'admin' ? (
                              <span className="inline-block rounded-full bg-[#111111] px-2.5 py-0.5 font-semibold text-[#F5A000]">
                                Admin Full Access
                              </span>
                            ) : m.accessSegment === 'suspended' ? (
                              <span className="inline-block rounded-full bg-red-100 px-2.5 py-0.5 font-semibold text-red-800">
                                Suspended (Locked)
                              </span>
                            ) : m.paidAndCompleted ? (
                              <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-800">
                                Unlocked · Paid &amp; 3/3 Paid
                              </span>
                            ) : m.manualAccessGranted ? (
                              <span className="inline-block rounded-full bg-[#FEF3C7] px-2.5 py-0.5 font-semibold text-[#92400E]">
                                Active · Admin Granted
                              </span>
                            ) : m.accessSegment === 'paid_waiting' ? (
                              <span className="inline-block rounded-full bg-amber-50 border border-amber-300 px-2.5 py-0.5 font-semibold text-amber-900">
                                No Access · Waiting ({m.verifiedReferralCount}/3)
                              </span>
                            ) : (
                              <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">
                                No Access Yet (Unpaid)
                              </span>
                            )}
                          </td>
                          <td className="p-3.5 font-mono">{m.referralCode || '—'}</td>
                          <td className="p-3.5">
                            {m.role !== 'admin' && (
                              <div className="flex flex-wrap gap-1.5">
                                {m.hasSlumFilmsAccess ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => moderateMember(m.id, 'suspend', m.email)}
                                      className="rounded-[4px] border border-red-300 px-2.5 py-1 font-semibold text-red-700 hover:bg-red-50"
                                    >
                                      Suspend SlumFilms
                                    </button>
                                    {m.manualAccessGranted && (
                                      <button
                                        type="button"
                                        onClick={() => moderateMember(m.id, 'revoke_grant', m.email)}
                                        className="rounded-[4px] border border-[#CBD5E1] px-2.5 py-1 font-medium text-[#111111] hover:bg-slate-100"
                                      >
                                        Revoke Grant
                                      </button>
                                    )}
                                  </>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => moderateMember(m.id, 'grant', m.email)}
                                      className="rounded-[4px] bg-[#F5A000] px-2.5 py-1 font-bold text-[#111111] hover:bg-[#E09200]"
                                    >
                                      Grant Access
                                    </button>
                                    {m.membership_status === 'SUSPENDED' && (
                                      <button
                                        type="button"
                                        onClick={() => moderateMember(m.id, 'reinstate', m.email)}
                                        className="rounded-[4px] border border-[#111111] px-2.5 py-1 font-semibold text-[#111111] hover:bg-slate-100"
                                      >
                                        Reinstate
                                      </button>
                                    )}
                                  </>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* REFERRALS & LEADERBOARD */}
        {tab === 'referrals' && (
          <div className="space-y-6">
            {/* Referrer Leaderboard Summary */}
            <div className="rounded-[8px] border border-[#e5e7eb] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#111111]">
                    People Who Have Referred ({referrerMembers.length})
                  </h2>
                  <p className="text-xs text-[#525252]">
                    Shows total people referred by each member, how many have paid, and whether 3/3 is complete.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#e5e7eb] bg-[#FAFAFA] text-[#525252]">
                      <th className="p-3 font-medium">Referrer</th>
                      <th className="p-3 font-medium">Code</th>
                      <th className="p-3 font-medium">Total Referred</th>
                      <th className="p-3 font-medium">Paid Referrals</th>
                      <th className="p-3 font-medium">Completion Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {referrerMembers.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-6 text-center text-sm text-[#525252]">
                          No members have referred anyone yet.
                        </td>
                      </tr>
                    ) : (
                      referrerMembers.map((rm) => (
                        <tr key={rm.id} className="border-b border-[#e5e7eb]">
                          <td className="p-3">
                            <p className="font-semibold text-[#111111]">{rm.full_name}</p>
                            <p className="text-[#525252]">{rm.email}</p>
                          </td>
                          <td className="p-3 font-mono">{rm.referralCode || '—'}</td>
                          <td className="p-3 font-bold text-[#111111]">{rm.totalReferralsCount}</td>
                          <td className="p-3 font-bold text-[#B45309]">{rm.verifiedReferralCount} / 3</td>
                          <td className="p-3">
                            {rm.paidAndCompleted ? (
                              <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-800">
                                Paid &amp; 3/3 Complete ✓
                              </span>
                            ) : (
                              <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-900">
                                {rm.verifiedInitialPayment
                                  ? `In Progress (${rm.pendingReferralsCount} waiting payment)`
                                  : 'Referrer Unpaid'}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Individual Referral Ledger */}
            <div className="overflow-x-auto rounded-[8px] border border-[#e5e7eb] bg-white">
              <div className="border-b border-[#e5e7eb] px-5 py-3.5">
                <h3 className="text-sm font-bold text-[#111111]">All Individual Referrals ({referrals.length})</h3>
              </div>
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
          </div>
        )}

        {/* ARTWORK PURCHASES */}
        {tab === 'artworks' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ['Total Artwork Orders', artworkSummary?.totalOrders ?? 0],
                ['Paid Purchases', artworkSummary?.paidOrders ?? 0],
                ['Shipped / Delivered', artworkSummary?.shippedOrDelivered ?? 0],
                [
                  'Artwork Revenue (NGN)',
                  artworkSummary ? `₦${artworkSummary.totalRevenueNgn.toLocaleString()}` : '₦0',
                ],
              ].map(([label, val]) => (
                <div key={label} className="rounded-[8px] border border-[#e5e7eb] bg-white p-5">
                  <p className="text-xs text-[#525252]">{label}</p>
                  <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#111111]">{val}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-3">
                <input
                  type="search"
                  value={artworkSearch}
                  onChange={(e) => setArtworkSearch(e.target.value)}
                  placeholder="Search artwork, buyer email, phone, ref..."
                  className="w-72 rounded-[6px] border border-[#e5e7eb] bg-white px-4 py-2 text-sm outline-none focus:border-[#111111]"
                />
                <select
                  value={artworkStatusFilter}
                  onChange={(e) => setArtworkStatusFilter(e.target.value)}
                  className="rounded-[6px] border border-[#e5e7eb] bg-white px-3 py-2 text-sm"
                >
                  <option value="">All Orders</option>
                  <option value="paid_all">Paid (Confirmed / Shipped / Delivered)</option>
                  <option value="confirmed">Confirmed (Paid)</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="pending">Pending Payment</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
              <button
                type="button"
                onClick={refreshArtworks}
                className="rounded-[6px] border border-[#e5e7eb] bg-white px-4 py-2 text-xs font-semibold text-[#111111] hover:border-[#111111]"
              >
                Refresh Orders ↻
              </button>
            </div>

            <div className="overflow-x-auto rounded-[8px] border border-[#e5e7eb] bg-white">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#e5e7eb] bg-[#FAFAFA] text-[#525252]">
                    <th className="p-3.5 font-medium">Artwork</th>
                    <th className="p-3.5 font-medium">Price</th>
                    <th className="p-3.5 font-medium">Buyer Contact</th>
                    <th className="p-3.5 font-medium">Delivery Address</th>
                    <th className="p-3.5 font-medium">Status &amp; Reference</th>
                    <th className="p-3.5 font-medium">Update Delivery</th>
                  </tr>
                </thead>
                <tbody>
                  {artworkOrders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-sm text-[#525252]">
                        No artwork purchase orders recorded yet.
                      </td>
                    </tr>
                  ) : (
                    artworkOrders.map((o) => {
                      const priceNgn = Math.round((o.price_kobo || 0) / 100);
                      return (
                        <tr key={o.id} className="border-b border-[#e5e7eb] align-top">
                          <td className="p-3.5">
                            <div className="flex items-center gap-3">
                              <img
                                src={o.artwork_image}
                                alt={o.artwork_title}
                                className="h-12 w-10 shrink-0 rounded border border-[#e5e7eb] object-cover object-top bg-black"
                              />
                              <div>
                                <p className="font-bold text-[#111111]">{o.artwork_title}</p>
                                <p className="text-[11px] text-[#525252]">
                                  {new Date(o.created_at).toLocaleString()}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="p-3.5 font-bold text-[#111111]">
                            ₦{priceNgn.toLocaleString()}
                          </td>
                          <td className="p-3.5">
                            <p className="font-semibold text-[#111111]">{o.buyer_name}</p>
                            <p className="text-[#525252]">{o.buyer_email}</p>
                            <p className="text-[#525252]">{o.buyer_phone}</p>
                          </td>
                          <td className="p-3.5 max-w-[240px]">
                            <p className="text-[#111111]">{o.house_address}</p>
                            <p className="text-[11px] text-[#525252]">
                              {o.city}, {o.state}
                            </p>
                          </td>
                          <td className="p-3.5">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                                o.status === 'delivered'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : o.status === 'shipped'
                                  ? 'bg-blue-100 text-blue-800'
                                  : o.status === 'confirmed'
                                  ? 'bg-[#FEF3C7] text-[#92400E]'
                                  : o.status === 'failed'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {o.status}
                            </span>
                            {o.payment_reference && (
                              <p className="mt-1 font-mono text-[10px] text-[#64748B]">
                                {o.payment_reference}
                              </p>
                            )}
                          </td>
                          <td className="p-3.5">
                            <div className="flex flex-wrap gap-1.5">
                              {o.status !== 'shipped' && o.status !== 'delivered' && (
                                <button
                                  type="button"
                                  onClick={() => updateArtworkStatus(o.id, 'shipped')}
                                  className="rounded-[4px] border border-[#111111] px-2.5 py-1 font-semibold text-[#111111] hover:bg-[#111111] hover:text-white"
                                >
                                  Mark Shipped
                                </button>
                              )}
                              {o.status !== 'delivered' && (
                                <button
                                  type="button"
                                  onClick={() => updateArtworkStatus(o.id, 'delivered')}
                                  className="rounded-[4px] bg-[#F5A000] px-2.5 py-1 font-bold text-[#111111] hover:bg-[#E09200]"
                                >
                                  Mark Delivered
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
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
                            {m.private_video_storage_path
                              ? ' • Private Video Bucket'
                              : m.streaming_asset_id
                              ? ' • External Video URL'
                              : ' • No Video Attached'}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs">
                        {m.published && (
                          <Link
                            href={`/slumfilms/content/${m.slug}`}
                            className="rounded-[4px] bg-[#111111] px-3 py-1.5 font-semibold text-[#F5A000]"
                          >
                            Watch ↗
                          </Link>
                        )}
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

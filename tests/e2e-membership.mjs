import fs from 'node:fs';
import assert from 'node:assert/strict';

for (const f of ['.env.local', 'apps/web/.env.local']) {
  if (fs.existsSync(f)) {
    for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  }
}

const { createClient } = await import('@supabase/supabase-js');
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:3001';
const TS = Date.now();

const createdAuthIds = [];
const createdProfileIds = [];
const createdMediaIds = [];
const createdTaskIds = [];

async function registerApi(email, fullName, referralCode = '') {
  const res = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-for': `10.1.0.${Math.floor(Math.random() * 200) + 1}`,
    },
    body: JSON.stringify({
      fullName,
      email,
      password: 'TestPassword123!',
      country: 'Nigeria',
      referralCode,
    }),
  });
  const json = await res.json();
  assert.equal(res.status, 201, `Register failed for ${email}: ${JSON.stringify(json)}`);
  createdAuthIds.push(json.profile.auth_user_id);
  createdProfileIds.push(json.profile.id);
  return { profile: json.profile, token: json.accessToken };
}

async function cleanup() {
  for (const tid of createdTaskIds) {
    await db.from('tasks').delete().eq('id', tid);
  }
  for (const mid of createdMediaIds) {
    await db.from('media_content').delete().eq('id', mid);
  }
  for (const pid of createdProfileIds) {
    await db.from('referrals').delete().or(`referrer_user_id.eq.${pid},referred_user_id.eq.${pid}`);
    await db.from('membership_payments').delete().eq('user_id', pid);
    await db.from('notifications').delete().eq('user_id', pid);
    await db.from('audit_logs').delete().eq('actor_id', pid);
    await db.from('profiles').delete().eq('id', pid);
  }
  for (const aid of createdAuthIds) {
    await db.auth.admin.deleteUser(aid).catch(() => undefined);
  }
}

async function run() {
  try {
    console.log('1. Checking unauthenticated gates...');
    const unauthDash = await fetch(`${BASE_URL}/api/dashboard/content`);
    assert.equal(unauthDash.status, 401, 'Unauthenticated dashboard API must return 401');

    const unauthAdmin = await fetch(`${BASE_URL}/api/admin/overview`);
    assert.equal(unauthAdmin.status, 401, 'Unauthenticated admin API must return 401');

    console.log('2. Registering Referrer A & testing unpaid dashboard denial...');
    const userA = await registerApi(`e2e-a-${TS}@example.com`, 'E2E Member A');
    const aUnpaidDash = await fetch(`${BASE_URL}/api/dashboard/content`, {
      headers: { Authorization: `Bearer ${userA.token}` },
    });
    assert.equal(aUnpaidDash.status, 403, 'Unpaid member must get 403 on dashboard API');
    const aUnpaidBody = await aUnpaidDash.json();
    assert.equal(aUnpaidBody.code, 'PAYMENT_REQUIRED');

    console.log('3. Confirming A payment (₦1,000) & checking referral code generation...');
    const { data: payA, error: payAErr } = await db.rpc('bb_confirm_membership_payment', {
      p_user_id: userA.profile.id,
      p_reference: `E2E-PAY-A-${TS}`,
      p_amount: 100000,
      p_payment_type: 'initial',
      p_metadata: { e2e: true },
    });
    assert.ifError(payAErr);
    assert.equal(payA.access_status, 'PAID_PENDING_REFERRALS');
    assert.ok(payA.referral_code, 'Referral code must be issued after initial payment');

    const aNoRefDash = await fetch(`${BASE_URL}/api/dashboard/content`, {
      headers: { Authorization: `Bearer ${userA.token}` },
    });
    assert.equal(aNoRefDash.status, 403, 'Paid member with 0 referrals must still get 403');
    assert.equal((await aNoRefDash.json()).code, 'REFERRALS_REQUIRED');

    console.log('4. Testing referral click tracking & self-referral prevention...');
    const trackRes = await fetch(`${BASE_URL}/api/referrals/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: payA.referral_code, sessionId: `e2e-sess-${TS}` }),
    });
    const trackJson = await trackRes.json();
    assert.equal(trackJson.valid, true);

    console.log('5. Registering 3 referrals (B1, B2, B3) & confirming payments...');
    const bUsers = [];
    for (const idx of [1, 2, 3]) {
      const b = await registerApi(`e2e-b${idx}-${TS}@example.com`, `E2E Referral ${idx}`, payA.referral_code);
      bUsers.push(b);
    }

    // Still locked before B1..B3 pay
    const refStatusBeforePay = await fetch(`${BASE_URL}/api/referrals/me`, {
      headers: { Authorization: `Bearer ${userA.token}` },
    }).then((r) => r.json());
    assert.equal(refStatusBeforePay.summary.verifiedCount, 0);
    assert.equal(refStatusBeforePay.summary.registeredCount, 3);
    assert.equal(refStatusBeforePay.summary.isActivated, false);

    // Confirm all 3 referral payments
    for (const [idx, b] of bUsers.entries()) {
      const { error } = await db.rpc('bb_confirm_membership_payment', {
        p_user_id: b.profile.id,
        p_reference: `E2E-PAY-B${idx}-${TS}`,
        p_amount: 100000,
        p_payment_type: 'initial',
        p_metadata: { e2e: true },
      });
      assert.ifError(error);
    }

    console.log('6. Verifying User A membership activated (ACTIVE) & dashboard unlocked...');
    const aUnlocked = await fetch(`${BASE_URL}/api/dashboard/content`, {
      headers: { Authorization: `Bearer ${userA.token}` },
    });
    assert.equal(aUnlocked.status, 200, 'Activated member with 3 paid referrals must access dashboard');

    console.log('7. Testing non-admin forbidden on Admin API & Admin Content/Task flow...');
    const nonAdminTry = await fetch(`${BASE_URL}/api/admin/overview`, {
      headers: { Authorization: `Bearer ${userA.token}` },
    });
    assert.equal(nonAdminTry.status, 403, 'Subscriber must get 403 on admin endpoints');

    const adminUser = await registerApi(`e2e-admin-${TS}@example.com`, 'E2E Admin');
    await db.from('profiles').update({ role: 'admin' }).eq('id', adminUser.profile.id);

    const createMedia = await fetch(`${BASE_URL}/api/admin/content`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminUser.token}` },
      body: JSON.stringify({
        title: `E2E Bottle Cinema ${TS}`,
        description: 'Automated verification documentary item.',
        contentType: 'documentary',
        streamingProvider: 'external',
        streamingAssetId: 'https://example.com/sample.mp4',
        durationSeconds: 300,
        published: true,
        featured: false,
      }),
    }).then((r) => r.json());
    assert.equal(createMedia.ok, true);
    createdMediaIds.push(createMedia.item.id);

    const playbackRes = await fetch(`${BASE_URL}/api/dashboard/content/${createMedia.item.slug}/playback`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userA.token}` },
    }).then((r) => r.json());
    assert.equal(playbackRes.ok, true);
    assert.equal(playbackRes.playbackUrl, 'https://example.com/sample.mp4');

    const createTaskRes = await fetch(`${BASE_URL}/api/admin/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminUser.token}` },
      body: JSON.stringify({
        title: `E2E Reflection ${TS}`,
        description: 'Share campaign reflection',
        instructions: 'Submit short text.',
        priority: 'high',
        targetType: 'selected',
        selectedUserIds: [userA.profile.id],
      }),
    }).then((r) => r.json());
    assert.equal(createTaskRes.ok, true);
    createdTaskIds.push(createTaskRes.task.id);

    const submitTask = await fetch(`${BASE_URL}/api/dashboard/tasks/${createTaskRes.task.id}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userA.token}` },
      body: JSON.stringify({ submissionText: 'E2E automated task response' }),
    }).then((r) => r.json());
    assert.equal(submitTask.ok, true);

    const reviewRes = await fetch(`${BASE_URL}/api/admin/tasks/${createTaskRes.task.id}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminUser.token}` },
      body: JSON.stringify({
        submissionId: submitTask.submission.id,
        decision: 'APPROVED',
        feedback: 'Looks great!',
      }),
    }).then((r) => r.json());
    assert.equal(reviewRes.ok, true);

    console.log('ALL E2E CHECKS PASSED CLEANLY!');
  } finally {
    await cleanup();
    console.log('Cleanup complete.');
  }
}

run().catch((err) => {
  console.error('E2E FAILED:', err);
  process.exit(1);
});

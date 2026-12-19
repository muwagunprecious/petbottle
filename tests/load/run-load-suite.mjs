#!/usr/bin/env node
import fs from 'node:fs';
import http from 'node:http';
import { performance } from 'node:perf_hooks';

const agent = new http.Agent({ keepAlive: true, maxSockets: 128 });

function hit(urlStr, options = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const req = http.request(
      {
        hostname: u.hostname,
        port: Number(u.port) || 80,
        path: u.pathname + u.search,
        method: options.method || 'GET',
        headers: options.headers || {},
        agent,
        timeout: 30000,
      },
      (res) => {
        res.on('data', () => undefined);
        res.on('end', () => resolve(res.statusCode || 500));
      }
    );
    req.on('timeout', () => {
      req.destroy(new Error('timeout'));
    });
    req.on('error', reject);
    if (options.body) req.write(options.body);
    req.end();
  });
}

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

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

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return Number(sorted[idx].toFixed(2));
}

async function runWave({ name, concurrency, fn }) {
  const latencies = [];
  let ok = 0;
  let failed = 0;
  const statuses = {};

  const t0 = performance.now();
  await Promise.all(
    Array.from({ length: concurrency }, async (_, i) => {
      const start = performance.now();
      try {
        const status = await fn(i);
        statuses[status] = (statuses[status] || 0) + 1;
        if (status >= 200 && status < 400) ok++;
        else failed++;
      } catch {
        statuses.ERR = (statuses.ERR || 0) + 1;
        failed++;
      } finally {
        latencies.push(performance.now() - start);
      }
    })
  );
  const totalMs = performance.now() - t0;
  latencies.sort((a, b) => a - b);

  return {
    name,
    concurrency,
    ok,
    failed,
    errorRatePct: Number(((failed / concurrency) * 100).toFixed(2)),
    totalWallMs: Number(totalMs.toFixed(1)),
    rps: Number(((concurrency / totalMs) * 1000).toFixed(1)),
    p50Ms: percentile(latencies, 50),
    p95Ms: percentile(latencies, 95),
    p99Ms: percentile(latencies, 99),
    statuses,
  };
}

async function main() {
  const createdAuthIds = [];
  const createdProfileIds = [];
  let testTaskId = null;

  try {
    // Provision an ephemeral active member + an unpaid member + a temporary task for authenticated waves
    const provision = async (tag) => {
      const r = await fetch(`${BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': `10.9.0.${tag}` },
        body: JSON.stringify({
          fullName: `Load Member ${tag}`,
          email: `load-${TS}-${tag}@example.com`,
          password: 'LoadPassword123!',
          country: 'Nigeria',
        }),
      });
      const j = await r.json();
      createdAuthIds.push(j.profile.auth_user_id);
      createdProfileIds.push(j.profile.id);
      return j;
    };

    const activeUser = await provision(1);
    const unpaidUser = await provision(2);

    // Promote activeUser to ACTIVE via verified state for dashboard/task benchmark
    await db
      .from('profiles')
      .update({ membership_status: 'ACTIVE' })
      .eq('id', activeUser.profile.id);
    await db
      .from('member_access')
      .update({
        access_status: 'ACTIVE',
        verified_initial_payment: true,
        verified_referral_count: 3,
        activated_at: new Date().toISOString(),
      })
      .eq('user_id', activeUser.profile.id);

    const { data: task } = await db
      .from('tasks')
      .insert({
        title: `Load Test Task ${TS}`,
        description: 'Concurrent submission benchmark',
        instructions: 'Automated load test',
        target_type: 'all_active',
        task_status: 'ACTIVE',
      })
      .select('id')
      .single();
    testTaskId = task.id;

    const results = [];

    // 1. 2,000 concurrent homepage requests
    results.push(
      await runWave({
        name: '2,000 Concurrent Homepage Visitors (GET /)',
        concurrency: 2000,
        fn: () => hit(`${BASE_URL}/`),
      })
    );
    await pause(1500);

    // 2. 2,000 concurrent campaign page requests
    const campaignRoutes = ['/story', '/mission', '/referral-terms', '/privacy', '/terms'];
    results.push(
      await runWave({
        name: '2,000 Concurrent Campaign Page Browsers (GET /[section])',
        concurrency: 2000,
        fn: (i) => hit(`${BASE_URL}${campaignRoutes[i % campaignRoutes.length]}`),
      })
    );
    await pause(1500);

    // 3. 300 concurrent referral tracking requests
    results.push(
      await runWave({
        name: '300 Simultaneous Referral Visits (POST /api/referrals/track)',
        concurrency: 300,
        fn: (i) =>
          hit(`${BASE_URL}/api/referrals/track`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-forwarded-for': `10.2.${Math.floor(i / 250)}.${(i % 250) + 1}`,
            },
            body: JSON.stringify({ code: 'NOTAREAL', sessionId: `ls-${i}`, source: 'loadtest' }),
          }),
      })
    );
    await pause(1500);

    // 4. 500 simultaneous authenticated dashboard content requests (cached catalog + watch_history)
    results.push(
      await runWave({
        name: '500 Concurrent Dashboard Content Requests (GET /api/dashboard/content)',
        concurrency: 500,
        fn: () =>
          hit(`${BASE_URL}/api/dashboard/content`, {
            headers: { Authorization: `Bearer ${activeUser.accessToken}` },
          }),
      })
    );
    await pause(1500);

    // 5. 200 concurrent payment init requests (safe sandbox mock via header & localhost env)
    results.push(
      await runWave({
        name: '200 Simultaneous Payment Init Requests (Safe Mock /api/membership/checkout)',
        concurrency: 200,
        fn: (i) =>
          hit(`${BASE_URL}/api/membership/checkout`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${unpaidUser.accessToken}`,
              'x-forwarded-for': `10.3.${Math.floor(i / 250)}.${(i % 250) + 1}`,
              'x-load-test-mock': '1',
            },
            body: JSON.stringify({ plan: 'monthly' }),
          }),
      })
    );
    await pause(1500);

    // 6. 200 concurrent task submissions
    results.push(
      await runWave({
        name: '200 Concurrent Task Submissions (POST /api/dashboard/tasks/[id]/submit)',
        concurrency: 200,
        fn: (i) =>
          hit(`${BASE_URL}/api/dashboard/tasks/${testTaskId}/submit`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${activeUser.accessToken}`,
              'x-forwarded-for': `10.4.${Math.floor(i / 250)}.${(i % 250) + 1}`,
            },
            body: JSON.stringify({ submissionText: `Load submission #${i}` }),
          }),
      })
    );

    console.log(JSON.stringify({ baseUrl: BASE_URL, timestamp: new Date().toISOString(), results }, null, 2));
  } finally {
    if (testTaskId) await db.from('tasks').delete().eq('id', testTaskId);
    for (const pid of createdProfileIds) {
      await db.from('membership_payments').delete().eq('user_id', pid);
      await db.from('audit_logs').delete().eq('actor_id', pid);
      await db.from('profiles').delete().eq('id', pid);
    }
    for (const aid of createdAuthIds) {
      await db.auth.admin.deleteUser(aid).catch(() => undefined);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

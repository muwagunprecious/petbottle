# Referral system – setup (Supabase)

## 1. Run the SQL
Supabase Dashboard → **SQL Editor** → paste and run
`database/migrations/0010_referrals.sql` (needs `0009` already applied).
It is safe to re-run.

## 2. Environment variables (`apps/web/.env.local` and your host)
```
NEXT_PUBLIC_SUPABASE_URL=...            (already set)
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...(already set)
NEXT_PUBLIC_APP_URL=https://your-domain (already set)
SUPABASE_SERVICE_ROLE_KEY=...           NEW – Settings → API. SERVER ONLY, never NEXT_PUBLIC_
PAYSTACK_SECRET_KEY=sk_test_...         NEW – use sk_test first
```

## 3. Paystack
Dashboard → Settings → API & Webhooks → Webhook URL:
`https://your-domain/api/webhooks/paystack`

## 4. Flow
1. Visitor opens `https://your-domain/?ref=CODE` (code is remembered in the browser).
2. Join form → `submit_campaign_registration` (stores `referred_by_code`) → `/api/payments/initialize` → Paystack.
3. Paystack redirects to `/referral?registration=<id>`; server verifies with Paystack
   and calls `confirm_registration_payment` → status `confirmed`, unique `referral_code` generated.
4. Payer sees their link + progress. Each referred person who PAYS counts once
   (distinct email, not themselves). At `required_referrals` (default 3):
   `access_granted_at` is set and a row is queued in `access_email_outbox`.

## 5. Change the number of referrals required
```sql
update referral_settings set required_referrals = 5, updated_at = now();
```

## 6. Useful queries
```sql
-- leaderboard
select full_name, referral_code, bb_qualified_referrals(referral_code) as paid_referrals, access_granted_at
from campaign_registrations where status = 'confirmed' order by 3 desc;

-- emails waiting to be sent
select * from access_email_outbox where status = 'pending';
```

## Not done yet
Sending the access email: rows land in `access_email_outbox`; a Supabase Edge Function
(or the Resend worker) must read pending rows and mark them `sent`.

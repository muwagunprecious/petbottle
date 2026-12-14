# Supabase setup

## 1. Apply the database migration

Open Supabase Dashboard → SQL Editor → New query.

Run the contents of:

- `database/migrations/0009_campaign_registrations.sql`

This creates `campaign_registrations`, registration indexes and Supabase Auth → profile synchronization.

## 2. Create an administrator

In Supabase Dashboard:

1. Open Authentication → Users.
2. Create or invite the administrator using their email and password.
3. Run this SQL, replacing the email:

```sql
update public.profiles
set role = 'super_admin'
where lower(email) = lower('ADMIN_EMAIL@example.com');
```

Then sign in at `/admin` with that Supabase email and password.

No default administrator password is created or stored in the application.

## 3. Environment

The following browser values are configured in `apps/web/.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Optional server-only database migration variables:

- `DIRECT_DATABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

Never expose the service-role key in browser code or commit real secrets.

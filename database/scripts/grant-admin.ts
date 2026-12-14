/**
 * Grants an administrative role to an existing registered user.
 * Run by an operator with direct database access — there is intentionally no
 * HTTP endpoint that can create the first administrator.
 *
 *   npm run db:grant-admin -- someone@example.org admin
 *   npm run db:grant-admin -- someone@example.org finance_admin
 *   npm run db:grant-admin -- someone@example.org subscriber   # revoke
 */
import 'dotenv/config';
import pg from 'pg';

const ROLES = ['subscriber', 'admin', 'finance_admin', 'super_admin'];

async function main() {
  const [email, role = 'admin'] = process.argv.slice(2);
  if (!email || !ROLES.includes(role)) {
    console.error(`Usage: npm run db:grant-admin -- <email> <${ROLES.join('|')}>`);
    process.exit(1);
  }
  const client = new pg.Client({ connectionString: process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL });
  await client.connect();
  try {
    await client.query('BEGIN');
    const res = await client.query<{ id: string; role: string }>(
      'SELECT id, role FROM profiles WHERE email = lower($1) FOR UPDATE',
      [email],
    );
    const profile = res.rows[0];
    if (!profile) throw new Error(`No profile found for ${email}. The user must register first.`);
    await client.query('UPDATE profiles SET role = $1 WHERE id = $2', [role, profile.id]);
    await client.query(
      `INSERT INTO audit_logs (actor_id, action, entity_type, entity_id, metadata)
       VALUES (NULL, 'role.granted_via_cli', 'profile', $1, $2::jsonb)`,
      [profile.id, JSON.stringify({ from: profile.role, to: role, operator: process.env.USER || process.env.USERNAME || 'unknown' })],
    );
    await client.query('COMMIT');
    console.log(`✓ ${email}: ${profile.role} → ${role}`);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});

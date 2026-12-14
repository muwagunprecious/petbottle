/**
 * Seeds non-financial reference content.
 *
 *   npm run db:seed                 # site copy defaults (safe in every environment)
 *   npm run db:seed -- --demo       # ALSO inserts clearly-labelled demo campaign
 *                                   # content; refuses to run when NODE_ENV=production
 *
 * This script never creates payments, subscriptions or users. Financial records
 * only ever come from verified payment-provider transactions.
 */
import 'dotenv/config';
import pg from 'pg';

const DEFAULT_HOMEPAGE = {
  heroEyebrow: 'A Slum Art Foundation campaign',
  heroTitle: 'The Bottle & The Book',
  heroSubtitle:
    'A comic book built from the same idea as our moving PET-bottle house: waste becomes a classroom. Subscribe for 12 months, help build PET-bottle schools in all 36 states, and help set a Guinness World Records comic-book attempt.',
  heroImage: '/images/vehicle-front.jpeg',
  announcement: '',
};

async function main() {
  const url = process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL;
  if (!url) throw new Error('DIRECT_DATABASE_URL must be set');
  const demo = process.argv.includes('--demo');
  if (demo && process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to insert demo content when NODE_ENV=production');
  }

  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    await client.query(
      `INSERT INTO site_content (key, value) VALUES ('homepage', $1::jsonb)
       ON CONFLICT (key) DO NOTHING`,
      [JSON.stringify(DEFAULT_HOMEPAGE)],
    );
    console.log('✓ site_content.homepage');

    if (demo) {
      await client.query(`
        INSERT INTO vehicle_appearances (location_name, state, description, appearance_date, image_urls, published)
        SELECT '[DEMO] Lekki Phase 1 street run', 'Lagos',
               'Demo record for local development only.', now() - interval '3 days',
               '["/images/vehicle-street.jpeg"]'::jsonb, true
        WHERE NOT EXISTS (SELECT 1 FROM vehicle_appearances WHERE location_name LIKE '[DEMO]%')`);
      await client.query(`
        INSERT INTO school_projects (project_name, state, community, project_description, project_status, verified_progress, image_urls, published)
        SELECT '[DEMO] PET-bottle classroom', 'Lagos', 'Demo community',
               'Demo record for local development only.', 'fundraising', 0, '[]'::jsonb, true
        WHERE NOT EXISTS (SELECT 1 FROM school_projects WHERE project_name LIKE '[DEMO]%')`);
      await client.query(`
        INSERT INTO campaign_updates (title, slug, excerpt, content, featured_image, published, published_at)
        VALUES ('[DEMO] The bottle house hits the road', 'demo-bottle-house-hits-the-road',
                'Demo update for local development.', 'Demo content for local development only. Replace via the admin dashboard.',
                '/images/vehicle-angle.jpeg', true, now())
        ON CONFLICT (slug) DO NOTHING`);
      console.log('✓ demo campaign content (development only)');
    }
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});

/**
 * Creates the Supabase Storage buckets with server-enforced MIME and size limits.
 *
 *   npm run storage:setup
 *
 *  - comics          PRIVATE  application/pdf                  ≤ 200 MB  (signed URLs only)
 *  - campaign-media  PUBLIC   image/jpeg,png,webp + pdf        ≤ 15 MB   (served via CDN)
 */
import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const BUCKETS = [
  { id: 'comics', public: false, fileSizeLimit: 200 * 1024 * 1024, allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'] },
  { id: 'campaign-media', public: true, fileSizeLimit: 15 * 1024 * 1024, allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'] },
] as const;

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required');
  const supabase = createClient(url, key, { auth: { persistSession: false } });

  for (const b of BUCKETS) {
    const opts = { public: b.public, fileSizeLimit: b.fileSizeLimit, allowedMimeTypes: [...b.allowedMimeTypes] };
    const { error } = await supabase.storage.createBucket(b.id, opts);
    if (error && !/already exists/i.test(error.message)) throw error;
    if (error) {
      const upd = await supabase.storage.updateBucket(b.id, opts);
      if (upd.error) throw upd.error;
    }
    console.log(`✓ bucket ${b.id} (${b.public ? 'public' : 'private'})`);
  }
}

main().catch((err) => {
  console.error(err.message ?? err);
  process.exit(1);
});

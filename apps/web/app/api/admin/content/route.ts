import { NextResponse } from 'next/server';
import { z } from 'zod';
import { invalidatePublicCache } from '@/lib/fast-cache';
import { requireAdminProfile, writeAuditLog } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

const createMediaSchema = z.object({
  title: z.string().trim().min(2).max(200),
  slug: z.string().trim().min(2).max(140).optional(),
  description: z.string().trim().max(4000).default(''),
  categoryId: z.string().uuid().nullable().optional(),
  contentType: z
    .enum(['movie', 'series', 'documentary', 'education', 'behind_the_scenes', 'exclusive'])
    .default('movie'),
  tags: z.array(z.string().trim().max(40)).max(20).default([]),
  thumbnailUrl: z.string().trim().max(1000).nullable().optional(),
  posterUrl: z.string().trim().max(1000).nullable().optional(),
  privateVideoStoragePath: z.string().trim().max(500).nullable().optional(),
  streamingProvider: z.string().trim().max(40).default('supabase'),
  streamingAssetId: z.string().trim().max(1000).nullable().optional(),
  durationSeconds: z.number().int().min(0).max(86400).default(0),
  contentRating: z.string().trim().max(20).default('PG'),
  published: z.boolean().default(false),
  featured: z.boolean().default(false),
  releaseDate: z.string().nullable().optional(),
});

const createCategorySchema = z.object({
  kind: z.literal('category'),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).default(''),
});

function toSlug(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 100) || `release-${Date.now()}`
  );
}

export async function GET(request: Request) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const db = serviceClient();
  const [{ data: categories }, { data: items }] = await Promise.all([
    db.from('content_categories').select('*').order('sort_order'),
    db.from('media_content').select('*').order('created_at', { ascending: false }),
  ]);

  return NextResponse.json({
    ok: true,
    categories: categories ?? [],
    items: items ?? [],
  });
}

export async function POST(request: Request) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const db = serviceClient();

  if (body?.kind === 'category') {
    const parsedCat = createCategorySchema.safeParse(body);
    if (!parsedCat.success) {
      return NextResponse.json({ error: parsedCat.error.issues[0]?.message || 'Invalid category' }, { status: 400 });
    }
    const slug = toSlug(parsedCat.data.name);
    const { data, error } = await db
      .from('content_categories')
      .insert({ name: parsedCat.data.name, slug, description: parsedCat.data.description })
      .select('*')
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    await invalidatePublicCache('dashboard-published-catalog');
    return NextResponse.json({ ok: true, category: data }, { status: 201 });
  }

  const parsed = createMediaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid media input' }, { status: 400 });
  }

  const v = parsed.data;
  const slugBase = toSlug(v.slug || v.title);
  const slug = `${slugBase}-${Date.now().toString(36).slice(-4)}`;

  if (v.featured) {
    await db.from('media_content').update({ featured: false }).eq('featured', true);
  }

  const { data: created, error } = await db
    .from('media_content')
    .insert({
      title: v.title,
      slug,
      description: v.description,
      category_id: v.categoryId || null,
      content_type: v.contentType,
      tags: v.tags,
      thumbnail_url: v.thumbnailUrl || null,
      poster_url: v.posterUrl || v.thumbnailUrl || null,
      private_video_storage_path: v.privateVideoStoragePath || null,
      streaming_provider: v.streamingProvider,
      streaming_asset_id: v.streamingAssetId || null,
      duration_seconds: v.durationSeconds,
      content_rating: v.contentRating,
      published: v.published,
      featured: v.featured,
      release_date: v.releaseDate || new Date().toISOString(),
    })
    .select('*')
    .single();

  if (error || !created) {
    return NextResponse.json({ error: error?.message || 'Unable to save content' }, { status: 400 });
  }

  await Promise.all([
    invalidatePublicCache('dashboard-published-catalog'),
    invalidatePublicCache('public-content-preview'),
    writeAuditLog(auth.profile.id, 'admin.content_created', 'media_content', created.id, {
      title: created.title,
      published: created.published,
    }),
  ]);

  return NextResponse.json({ ok: true, item: created }, { status: 201 });
}

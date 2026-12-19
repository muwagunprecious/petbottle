import { NextResponse } from 'next/server';
import { z } from 'zod';
import { invalidatePublicCache } from '@/lib/fast-cache';
import { requireAdminProfile, writeAuditLog } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

const patchSchema = z.object({
  title: z.string().trim().min(2).max(200).optional(),
  description: z.string().trim().max(4000).optional(),
  published: z.boolean().optional(),
  featured: z.boolean().optional(),
  categoryId: z.string().uuid().nullable().optional(),
  thumbnailUrl: z.string().trim().max(1000).nullable().optional(),
  posterUrl: z.string().trim().max(1000).nullable().optional(),
  privateVideoStoragePath: z.string().trim().max(500).nullable().optional(),
  streamingAssetId: z.string().trim().max(1000).nullable().optional(),
  releaseDate: z.string().nullable().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid update' }, { status: 400 });
  }

  const db = serviceClient();
  const patch: Record<string, unknown> = {};
  const v = parsed.data;
  if (v.title !== undefined) patch.title = v.title;
  if (v.description !== undefined) patch.description = v.description;
  if (v.published !== undefined) patch.published = v.published;
  if (v.featured !== undefined) {
    if (v.featured) {
      await db.from('media_content').update({ featured: false }).eq('featured', true);
    }
    patch.featured = v.featured;
  }
  if (v.categoryId !== undefined) patch.category_id = v.categoryId;
  if (v.thumbnailUrl !== undefined) patch.thumbnail_url = v.thumbnailUrl;
  if (v.posterUrl !== undefined) patch.poster_url = v.posterUrl;
  if (v.privateVideoStoragePath !== undefined) patch.private_video_storage_path = v.privateVideoStoragePath;
  if (v.streamingAssetId !== undefined) patch.streaming_asset_id = v.streamingAssetId;
  if (v.releaseDate !== undefined) patch.release_date = v.releaseDate;

  const { data: updated, error } = await db
    .from('media_content')
    .update(patch)
    .eq('id', id)
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await Promise.all([
    invalidatePublicCache('dashboard-published-catalog'),
    invalidatePublicCache('public-content-preview'),
    writeAuditLog(auth.profile.id, 'admin.content_updated', 'media_content', id, patch),
  ]);

  return NextResponse.json({ ok: true, item: updated });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const db = serviceClient();
  const { error } = await db.from('media_content').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await Promise.all([
    invalidatePublicCache('dashboard-published-catalog'),
    invalidatePublicCache('public-content-preview'),
    writeAuditLog(auth.profile.id, 'admin.content_deleted', 'media_content', id, {}),
  ]);

  return NextResponse.json({ ok: true });
}

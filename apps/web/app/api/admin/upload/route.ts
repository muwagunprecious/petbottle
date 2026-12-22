import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { requireAdminProfile, writeAuditLog } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

export async function POST(request: Request) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const form = await request.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: 'Multipart form data required' }, { status: 400 });
  }

  const kind = String(form.get('kind') || 'campaign');
  const file = form.get('file');
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: 'No file attached' }, { status: 400 });
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 90);
  const bucket = kind === 'video' ? 'member-videos' : 'campaign-media';
  const maxBytes = kind === 'video' ? 50 * 1024 * 1024 : 20 * 1024 * 1024;

  if (file.size > maxBytes) {
    return NextResponse.json(
      { error: `File exceeds bucket limit (${kind === 'video' ? 50 : 20} MB). For larger videos, attach an HLS/streaming URL.` },
      { status: 400 }
    );
  }

  const path = `${kind}/${crypto.randomUUID()}-${safeName}`;
  const db = serviceClient();

  const { data: existingBucket } = await db.storage.getBucket(bucket);
  if (!existingBucket) {
    await db.storage.createBucket(bucket, {
      public: bucket === 'campaign-media',
    });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await db.storage.from(bucket).upload(path, buffer, {
    contentType: file.type || 'application/octet-stream',
    upsert: false,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await writeAuditLog(auth.profile.id, 'admin.file_uploaded', 'storage', null, {
    bucket,
    path,
    size: file.size,
  });

  if (bucket === 'campaign-media') {
    const { data } = db.storage.from(bucket).getPublicUrl(path);
    return NextResponse.json({ ok: true, bucket, path, publicUrl: data.publicUrl });
  }

  return NextResponse.json({ ok: true, bucket, storagePath: path });
}

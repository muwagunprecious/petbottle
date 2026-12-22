import { NextResponse } from 'next/server';
import { requireActiveMember } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

const MAX_PREVIEW_BYTES = 2_500_000;

/**
 * Streams a strictly byte-capped segment for entitled members.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireActiveMember(request);
  if (!auth.ok) return auth.response;

  const { slug } = await context.params;
  const db = serviceClient();

  const { data: item } = await db
    .from('media_content')
    .select('private_video_storage_path, published')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();

  if (!item?.private_video_storage_path) {
    return NextResponse.json({ error: 'Preview unavailable' }, { status: 404 });
  }

  const { data, error } = await db.storage
    .from('member-videos')
    .createSignedUrl(item.private_video_storage_path, 60);

  if (error || !data?.signedUrl) {
    return NextResponse.json({ error: 'Unable to initialize preview' }, { status: 500 });
  }

  const upstream = await fetch(data.signedUrl, {
    headers: {
      Range: `bytes=0-${MAX_PREVIEW_BYTES - 1}`,
    },
    cache: 'no-store',
  });

  if (!upstream.ok && upstream.status !== 206) {
    return NextResponse.json({ error: 'Preview stream unavailable' }, { status: 502 });
  }

  const buf = Buffer.from(await upstream.arrayBuffer()).subarray(0, MAX_PREVIEW_BYTES);
  const contentType = upstream.headers.get('content-type') || 'video/mp4';

  const rangeHeader = request.headers.get('range');
  if (rangeHeader) {
    const match = rangeHeader.match(/bytes=(\d+)-(\d*)/);
    const start = match ? Math.min(Number(match[1]), Math.max(0, buf.length - 1)) : 0;
    const end = match && match[2] ? Math.min(Number(match[2]), buf.length - 1) : buf.length - 1;
    const slice = buf.subarray(start, end + 1);

    return new NextResponse(slice, {
      status: 206,
      headers: {
        'Content-Type': contentType,
        'Content-Range': `bytes ${start}-${end}/${buf.length}`,
        'Content-Length': String(slice.length),
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'no-store',
      },
    });
  }

  return new NextResponse(buf, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Length': String(buf.length),
      'Cache-Control': 'no-store',
    },
  });
}

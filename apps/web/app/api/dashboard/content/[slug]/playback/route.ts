import { NextResponse } from 'next/server';
import { RateLimits } from '@bb/core/rate-limit';
import { enforceRateLimit, requireActiveMember, writeAuditLog } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const limited = await enforceRateLimit(request, RateLimits.authedApi);
  if (limited) return limited;

  const auth = await requireActiveMember(request);
  if (!auth.ok) return auth.response;

  const { slug } = await context.params;
  const db = serviceClient();

  const { data: item } = await db
    .from('media_content')
    .select('id, title, streaming_provider, streaming_asset_id, private_video_storage_path, published')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();

  if (!item) {
    return NextResponse.json({ error: 'Content unavailable' }, { status: 404 });
  }

  let playbackUrl: string | null = null;
  let expiresIn = 300;

  if (item.private_video_storage_path) {
    const { data, error } = await db.storage
      .from('member-videos')
      .createSignedUrl(item.private_video_storage_path, expiresIn);
    if (error || !data?.signedUrl) {
      return NextResponse.json({ error: 'Unable to authorize video stream' }, { status: 500 });
    }
    playbackUrl = data.signedUrl;
  } else if (item.streaming_asset_id) {
    playbackUrl = item.streaming_asset_id;
    expiresIn = 0;
  }

  if (!playbackUrl) {
    return NextResponse.json({ error: 'Video asset is not attached yet by administrator.' }, { status: 404 });
  }

  await writeAuditLog(auth.profile.id, 'media.playback_authorized', 'media_content', item.id, {
    slug,
    provider: item.streaming_provider,
  });

  return NextResponse.json({
    ok: true,
    playbackUrl,
    provider: item.streaming_provider,
    expiresInSeconds: expiresIn,
  });
}

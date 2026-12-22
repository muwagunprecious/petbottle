import { NextResponse } from 'next/server';
import { requireActiveMember, writeAuditLog } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';
import { SLUMFILMS_PUBLIC_SHOWCASE } from '@/lib/slumfilms-showcase';

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const auth = await requireActiveMember(request);
  if (!auth.ok) return auth.response;

  const profile = auth.profile;
  const { slug } = await context.params;

  const showcase = SLUMFILMS_PUBLIC_SHOWCASE.find((s) => s.slug === slug);
  if (showcase) {
    return NextResponse.json({
      ok: true,
      playbackUrl: showcase.videoUrl,
      previewOnly: false,
      previewMaxSeconds: 0,
      isEntitled: true,
    });
  }

  try {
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
    let expiresIn = 0;

    if (item.private_video_storage_path) {
      expiresIn = 300;
      const { data, error } = await db.storage
        .from('member-videos')
        .createSignedUrl(item.private_video_storage_path, expiresIn);
      if (error || !data?.signedUrl) {
        return NextResponse.json({ error: 'Unable to authorize video stream' }, { status: 500 });
      }
      playbackUrl = data.signedUrl;
    } else if (item.streaming_asset_id) {
      playbackUrl = item.streaming_asset_id;
    }

    if (!playbackUrl) {
      return NextResponse.json({ error: 'Video asset is not attached yet.' }, { status: 404 });
    }

    await writeAuditLog(profile.id, 'media.playback_authorized', 'media_content', item.id, {
      slug,
      provider: item.streaming_provider,
    });

    return NextResponse.json({
      ok: true,
      playbackUrl,
      previewOnly: false,
      previewMaxSeconds: 0,
      isEntitled: true,
      expiresInSeconds: expiresIn,
    });
  } catch {
    return NextResponse.json({ error: 'Unable to load preview stream' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminProfile, writeAuditLog } from '@/lib/auth-membership';
import { serviceClient } from '@/lib/server-payments';

export async function GET(request: Request) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const status = (url.searchParams.get('status') || '').trim();
  const q = (url.searchParams.get('q') || '').trim().toLowerCase();

  const db = serviceClient();
  const { data: rows, error } = await db
    .from('artwork_orders')
    .select(
      'id, artwork_id, artwork_title, artwork_image, price_kobo, currency, buyer_name, buyer_email, buyer_phone, house_address, city, state, payment_reference, status, paid_at, created_at, updated_at'
    )
    .order('created_at', { ascending: false })
    .limit(500);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const all = rows ?? [];
  const paidStatuses = new Set(['confirmed', 'shipped', 'delivered']);
  const paidList = all.filter((o) => paidStatuses.has(o.status));

  const summary = {
    totalOrders: all.length,
    paidOrders: paidList.length,
    pendingOrders: all.filter((o) => o.status === 'pending').length,
    shippedOrDelivered: all.filter((o) => o.status === 'shipped' || o.status === 'delivered').length,
    totalRevenueNgn: Math.round(
      paidList.reduce((acc, o) => acc + Number(o.price_kobo || 0), 0) / 100
    ),
  };

  let filtered = all;
  if (status === 'paid_all') {
    filtered = filtered.filter((o) => paidStatuses.has(o.status));
  } else if (status) {
    filtered = filtered.filter((o) => o.status === status);
  }
  if (q) {
    filtered = filtered.filter(
      (o) =>
        o.artwork_title.toLowerCase().includes(q) ||
        o.buyer_name.toLowerCase().includes(q) ||
        o.buyer_email.toLowerCase().includes(q) ||
        (o.buyer_phone || '').toLowerCase().includes(q) ||
        (o.payment_reference || '').toLowerCase().includes(q)
    );
  }

  return NextResponse.json({
    ok: true,
    summary,
    orders: filtered,
  });
}

const patchOrderSchema = z.object({
  orderId: z.string().uuid(),
  status: z.enum(['pending', 'confirmed', 'shipped', 'delivered', 'failed']),
});

export async function PATCH(request: Request) {
  const auth = await requireAdminProfile(request);
  if (!auth.ok) return auth.response;

  const parsed = patchOrderSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid input' }, { status: 400 });
  }

  const db = serviceClient();
  const { orderId, status } = parsed.data;
  const patch: Record<string, unknown> = { status };
  if (status === 'confirmed' || status === 'shipped' || status === 'delivered') {
    patch.paid_at = new Date().toISOString();
  }

  const { data: updated, error } = await db
    .from('artwork_orders')
    .update(patch)
    .eq('id', orderId)
    .select('id, status, artwork_title, buyer_email')
    .single();

  if (error || !updated) {
    return NextResponse.json({ error: error?.message || 'Artwork order not found' }, { status: 404 });
  }

  await writeAuditLog(auth.profile.id, `admin.artwork_order_${status}`, 'artwork_orders', orderId, {
    artworkTitle: updated.artwork_title,
    buyerEmail: updated.buyer_email,
  });

  return NextResponse.json({ ok: true, order: updated });
}

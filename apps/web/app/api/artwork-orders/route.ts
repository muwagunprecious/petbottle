import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { findArtworkById } from '@/components/slumart/artworks';
import { initializeArtworkCheckout, resolveAppUrl, serviceClient } from '@/lib/server-payments';

const orderSchema = z.object({
  artworkId: z.string().trim().min(1).max(60),
  buyerName: z.string().trim().max(120).optional(),
  buyerEmail: z.email('Enter a valid email address.').trim().toLowerCase(),
  buyerPhone: z.string().trim().min(7, 'Enter a valid phone number.').max(24),
  houseAddress: z.string().trim().min(5, 'Enter your delivery address.').max(500),
  city: z.string().trim().max(120).optional(),
  state: z.string().trim().max(60).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const parsed = orderSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid order details.' }, { status: 400 });
    }

    const input = parsed.data;
    // Price is always looked up server-side from the canonical artwork catalog.
    const artwork = findArtworkById(input.artworkId);
    if (!artwork) return NextResponse.json({ error: 'Selected portrait not found.' }, { status: 404 });

    const priceKobo = artwork.priceNaira * 100;
    const derivedNameRaw = input.buyerEmail.split('@')[0]?.replace(/[._-]+/g, ' ').trim() || '';
    const buyerName =
      input.buyerName && input.buyerName.length >= 2
        ? input.buyerName
        : derivedNameRaw.length >= 2
        ? derivedNameRaw
        : 'Slum Art Collector';
    const city = input.city && input.city.length >= 2 ? input.city : 'Nigeria';
    const state = input.state && input.state.length >= 2 ? input.state : 'Lagos';

    const { data: order, error } = await serviceClient()
      .from('artwork_orders')
      .insert({
        artwork_id: artwork.id,
        artwork_title: artwork.title,
        artwork_image: artwork.image,
        price_kobo: priceKobo,
        currency: 'NGN',
        buyer_name: buyerName,
        buyer_email: input.buyerEmail,
        buyer_phone: input.buyerPhone,
        house_address: input.houseAddress,
        city,
        state,
        status: 'pending',
      })
      .select('id')
      .single();

    if (error || !order) {
      return NextResponse.json({ error: 'Could not save portrait order.', details: error?.message }, { status: 500 });
    }

    const appUrl = resolveAppUrl(request);
    const payment = await initializeArtworkCheckout({
      orderId: order.id,
      email: input.buyerEmail,
      fullName: buyerName,
      artworkTitle: artwork.title,
      amountKobo: priceKobo,
      appUrl,
    });

    return NextResponse.json(
      { orderId: order.id, authorizationUrl: payment.authorizationUrl, reference: payment.reference },
      { status: 201 },
    );
  } catch (err) {
    console.error('Artwork order API failure:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Could not start portrait purchase.' },
      { status: 500 },
    );
  }
}

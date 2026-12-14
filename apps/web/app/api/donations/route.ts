import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { initializeDonationCheckout, serviceClient } from '@/lib/server-payments';

const donationSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name.').max(120),
  email: z.email('Enter a valid email address.').trim().toLowerCase(),
  amount: z.coerce.number().int().min(100, 'Minimum donation is ₦100.').max(100_000_000),
});

export async function POST(request: NextRequest) {
  try {
    const parsed = donationSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || 'Invalid donation details.';
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const { fullName, email, amount } = parsed.data;
    const amountKobo = amount * 100;

    const { data: donation, error } = await serviceClient()
      .from('donations')
      .insert({
        full_name: fullName,
        email,
        amount_kobo: amountKobo,
        currency: 'NGN',
        status: 'pending',
      })
      .select('id')
      .single();

    if (error || !donation) {
      return NextResponse.json({ error: 'Could not save donation.', details: error?.message }, { status: 500 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
    const payment = await initializeDonationCheckout({
      donationId: donation.id,
      email,
      fullName,
      amountKobo,
      appUrl,
    });

    return NextResponse.json(
      { donationId: donation.id, authorizationUrl: payment.authorizationUrl, reference: payment.reference },
      { status: 201 },
    );
  } catch (err) {
    console.error('Donation API failure:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Could not start donation.' },
      { status: 500 },
    );
  }
}

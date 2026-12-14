import { NextResponse } from 'next/server';
import { z } from 'zod';
import { initializePaystackCheckout, serviceClient } from '@/lib/server-payments';

const schema = z.object({ registrationId: z.uuid() });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });

  const db = serviceClient();
  const { data: reg, error } = await db
    .from('campaign_registrations')
    .select('id, email, full_name, monthly_amount_kobo, status')
    .eq('id', parsed.data.registrationId)
    .single();
  if (error || !reg) return NextResponse.json({ error: 'Registration not found.' }, { status: 404 });
  if (reg.status === 'confirmed') return NextResponse.json({ error: 'This registration is already paid.' }, { status: 409 });

  try {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
    const result = await initializePaystackCheckout({
      registrationId: reg.id,
      email: reg.email,
      fullName: reg.full_name,
      amountKobo: reg.monthly_amount_kobo,
      appUrl,
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Could not start payment.' }, { status: 502 });
  }
}

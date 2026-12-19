import { NextResponse } from 'next/server';
import { z } from 'zod';
import { initializePaystackCheckout, resolveAppUrl, serviceClient } from '@/lib/server-payments';

const schema = z.object({
  registrationId: z.uuid(),
  billingPlan: z.enum(['monthly', 'yearly']).optional().default('monthly'),
  monthlyAmount: z.coerce.number().int().min(1000).max(5000000).optional(),
});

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

  const effectiveMonthlyKobo = parsed.data.monthlyAmount
    ? parsed.data.monthlyAmount * 100
    : Number(reg.monthly_amount_kobo);

  if (parsed.data.monthlyAmount && effectiveMonthlyKobo !== Number(reg.monthly_amount_kobo)) {
    await db
      .from('campaign_registrations')
      .update({ monthly_amount_kobo: effectiveMonthlyKobo })
      .eq('id', reg.id)
      .eq('status', 'pending');
  }

  const chargeAmountKobo = parsed.data.billingPlan === 'yearly'
    ? effectiveMonthlyKobo * 12
    : effectiveMonthlyKobo;

  try {
    const appUrl = resolveAppUrl(request);
    const result = await initializePaystackCheckout({
      registrationId: reg.id,
      email: reg.email,
      fullName: reg.full_name,
      amountKobo: chargeAmountKobo,
      appUrl,
      billingPlan: parsed.data.billingPlan,
      monthlyAmountKobo: effectiveMonthlyKobo,
    });
    return NextResponse.json({
      ...result,
      billingPlan: parsed.data.billingPlan,
      monthlyAmount: effectiveMonthlyKobo / 100,
      chargeAmount: chargeAmountKobo / 100,
    });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Could not start payment.' }, { status: 502 });
  }
}

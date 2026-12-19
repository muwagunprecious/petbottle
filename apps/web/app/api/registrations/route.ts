import { NextRequest, NextResponse } from 'next/server';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { initializePaystackCheckout, resolveAppUrl } from '@/lib/server-payments';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

let cachedAnonClient: SupabaseClient | null = null;

const registrationSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.email().trim().toLowerCase(),
  phone: z.string().trim().max(20).optional().or(z.literal('')),
  country: z.string().trim().min(2).max(80).default('Nigeria'),
  monthlyAmount: z.coerce.number().int().min(1000).max(5000000),
  billingPlan: z.enum(['monthly', 'yearly']).optional().default('monthly'),
  deliveryType: z.enum(['digital', 'house']),
  deliveryEmail: z.email().trim().toLowerCase().optional(),
  houseAddress: z.string().trim().max(500).optional(),
  city: z.string().trim().max(120).optional(),
  state: z.string().trim().max(40).optional(),
  termsAccepted: z.literal(true),
  referredByCode: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{6,12}$/).optional().or(z.literal('')),
  startPayment: z.boolean().optional().default(true),
}).superRefine((value, ctx) => {
  if (value.deliveryType === 'digital' && !value.deliveryEmail) {
    ctx.addIssue({ code: 'custom', path: ['deliveryEmail'], message: 'Email is required for a digital comic.' });
  }
  if (value.deliveryType === 'house' && (!value.houseAddress || !value.city || !value.state)) {
    ctx.addIssue({ code: 'custom', path: ['houseAddress'], message: 'Address, city and state are required for physical delivery.' });
  }
});

function supabase(accessToken?: string) {
  if (!SUPABASE_URL || !SUPABASE_KEY) throw new Error('Supabase configuration is missing.');
  if (!accessToken) {
    cachedAnonClient ??= createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
    return cachedAnonClient;
  }
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}

export async function POST(request: NextRequest) {
  try {
    const parsed = registrationSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: 'Invalid registration.', details: parsed.error.flatten() }, { status: 400 });

    const value = parsed.data;
    const monthlyAmountKobo = value.monthlyAmount * 100;
    const chargeAmountKobo = value.billingPlan === 'yearly' ? monthlyAmountKobo * 12 : monthlyAmountKobo;
    const { data: registrationId, error } = await supabase().rpc('submit_campaign_registration', {
      payload: {
        full_name: value.fullName,
        email: value.email,
        phone: value.phone || null,
        country: value.country,
        monthly_amount_kobo: monthlyAmountKobo,
        delivery_type: value.deliveryType,
        delivery_email: value.deliveryType === 'digital' ? value.deliveryEmail : null,
        house_address: value.deliveryType === 'house' ? value.houseAddress : null,
        city: value.deliveryType === 'house' ? value.city : null,
        state: value.deliveryType === 'house' ? value.state : null,
        referred_by_code: value.referredByCode || null,
      },
    });

    if (error || !registrationId) {
      return NextResponse.json({ error: 'Could not save registration.', details: error?.message }, { status: 500 });
    }

    if (!value.startPayment) {
      return NextResponse.json({
        registration: { id: registrationId },
        billingPlan: value.billingPlan,
        monthlyAmount: value.monthlyAmount,
        chargeAmount: chargeAmountKobo / 100,
      }, { status: 201 });
    }

    // Initialize Paystack in the same request — eliminates the second browser round-trip and DB SELECT.
    const appUrl = resolveAppUrl(request);
    const payment = await initializePaystackCheckout({
      registrationId: String(registrationId),
      email: value.email,
      fullName: value.fullName,
      amountKobo: chargeAmountKobo,
      appUrl,
      billingPlan: value.billingPlan,
      monthlyAmountKobo,
    });

    return NextResponse.json({
      registration: { id: registrationId },
      authorizationUrl: payment.authorizationUrl,
      reference: payment.reference,
    }, { status: 201 });
  } catch (error) {
    console.error('Registration API failure:', error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Registration service unavailable.',
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });

  const client = supabase(token);
  const { data: auth, error: authError } = await client.auth.getUser(token);
  if (authError || !auth.user) return NextResponse.json({ error: 'Invalid session.' }, { status: 401 });

  const { data: profile, error: profileError } = await client
    .from('profiles')
    .select('role')
    .eq('auth_user_id', auth.user.id)
    .single();

  if (profileError || !profile || !['admin', 'finance_admin', 'super_admin'].includes(profile.role)) {
    return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  }

  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get('page') || 1));
  const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get('pageSize') || 20)));
  const from = (page - 1) * pageSize;

  const { data, error, count } = await client
    .from('campaign_registrations')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, from + pageSize - 1);

  if (error) return NextResponse.json({ error: 'Could not load registrations.', details: error.message }, { status: 500 });
  return NextResponse.json({ registrations: data ?? [], pagination: { page, pageSize, total: count ?? 0 } });
}

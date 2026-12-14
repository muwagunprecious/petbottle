import { NextResponse } from 'next/server';
import { verifyAndConfirm, verifyPaystackSignature } from '@/lib/server-payments';

export async function POST(request: Request) {
  const raw = await request.text();
  if (!verifyPaystackSignature(raw, request.headers.get('x-paystack-signature'))) {
    return NextResponse.json({ error: 'Invalid signature.' }, { status: 401 });
  }
  let event: any;
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'Bad payload.' }, { status: 400 });
  }
  if (event?.event === 'charge.success' && typeof event?.data?.reference === 'string') {
    // Re-verified with Paystack; confirmation is idempotent so repeated deliveries are harmless.
    const result = await verifyAndConfirm(event.data.reference);
    if (!result.ok) {
      console.error('webhook confirm failed', event.data.reference, result.reason);
      // 500 makes Paystack retry later.
      return NextResponse.json({ error: result.reason }, { status: 500 });
    }
  }
  return NextResponse.json({ received: true });
}

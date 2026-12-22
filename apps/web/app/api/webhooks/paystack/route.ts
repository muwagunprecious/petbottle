import { NextResponse } from 'next/server';
import { handleMembershipRefund, serviceClient, verifyAndConfirm, verifyPaystackSignature } from '@/lib/server-payments';

/**
 * Safe health-check for browser visits (Paystack delivers events via POST).
 */
export async function GET() {
  return NextResponse.json({
    ok: true,
    endpoint: '/api/webhooks/paystack',
    method: 'POST required for Paystack webhook events',
  });
}

/**
 * Paystack server-to-server webhook.
 * HMAC-SHA512 signed, persisted in payment_webhook_events for idempotency,
 * and handles charge.success plus refund/dispute events.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get('x-paystack-signature');

  if (!verifyPaystackSignature(raw, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  let event: { event?: string; data?: { reference?: string; transaction_reference?: string } };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const eventType = event?.event || 'unknown';
  const ref = event?.data?.reference || event?.data?.transaction_reference;
  const db = serviceClient();

  if (typeof ref === 'string' && ref.length > 0) {
    const eventRef = `${eventType}:${ref}`;
    const { data: existing } = await db
      .from('payment_webhook_events')
      .select('id, processing_status')
      .eq('provider', 'paystack')
      .eq('event_reference', eventRef)
      .maybeSingle();

    if (existing?.processing_status === 'processed') {
      return NextResponse.json({ received: true, idempotent: true });
    }

    if (!existing) {
      await db.from('payment_webhook_events').insert({
        provider: 'paystack',
        event_reference: eventRef,
        event_type: eventType,
        payload: event,
        processing_status: 'processing',
        attempts: 1,
      });
    }

    try {
      if (eventType === 'charge.success') {
        const result = await verifyAndConfirm(ref);
        await db
          .from('payment_webhook_events')
          .update({
            processing_status: result.ok ? 'processed' : 'failed',
            last_error: result.ok ? null : result.reason,
            processed_at: new Date().toISOString(),
          })
          .eq('provider', 'paystack')
          .eq('event_reference', eventRef);
        if (!result.ok) {
          return NextResponse.json({ received: false, reason: result.reason }, { status: 422 });
        }
      } else if (eventType === 'refund.processed' || eventType === 'charge.dispute.create') {
        await handleMembershipRefund(ref);
        await db
          .from('payment_webhook_events')
          .update({ processing_status: 'processed', processed_at: new Date().toISOString() })
          .eq('provider', 'paystack')
          .eq('event_reference', eventRef);
      } else {
        await db
          .from('payment_webhook_events')
          .update({ processing_status: 'ignored', processed_at: new Date().toISOString() })
          .eq('provider', 'paystack')
          .eq('event_reference', eventRef);
      }
    } catch (err) {
      await db
        .from('payment_webhook_events')
        .update({
          processing_status: 'failed',
          last_error: err instanceof Error ? err.message : 'Webhook processing failed',
        })
        .eq('provider', 'paystack')
        .eq('event_reference', eventRef);
      return NextResponse.json({ received: false, error: 'Processing error' }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}

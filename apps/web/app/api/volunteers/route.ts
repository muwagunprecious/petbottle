import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { serviceClient } from '@/lib/server-payments';

const volunteerSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name.').max(120),
  email: z.email('Enter a valid email address.').trim().toLowerCase(),
  newsletterOptIn: z.boolean().optional().default(false),
});

export async function POST(request: NextRequest) {
  try {
    const parsed = volunteerSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Please enter your name and email address.' },
        { status: 400 }
      );
    }

    const { name, email, newsletterOptIn } = parsed.data;
    const db = serviceClient();

    await db
      .from('audit_logs')
      .insert({
        action: 'VOLUNTEER_APPLIED',
        entity_type: 'volunteer',
        metadata: {
          name,
          email,
          newsletter_opt_in: newsletterOptIn,
          submitted_at: new Date().toISOString(),
        },
      })
      .throwOnError();

    return NextResponse.json({ ok: true, name, email, newsletterOptIn }, { status: 201 });
  } catch (err) {
    console.error('Volunteer application error:', err);
    return NextResponse.json(
      { error: 'Unable to save volunteer application. Please try again.' },
      { status: 500 }
    );
  }
}

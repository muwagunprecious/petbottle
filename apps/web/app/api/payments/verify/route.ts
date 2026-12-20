import { NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAndConfirm } from '@/lib/server-payments';

const schema = z.object({ reference: z.string().trim().regex(/^[A-Za-z0-9_\-.=]{6,100}$/) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid reference.' }, { status: 400 });
  const result = await verifyAndConfirm(parsed.data.reference);
  if (!result.ok) return NextResponse.json({ error: result.reason }, { status: 422 });
  return NextResponse.json({ confirmed: true, referralCode: result.referralCode ?? null });
}

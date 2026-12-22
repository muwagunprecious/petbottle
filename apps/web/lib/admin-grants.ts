import type { SupabaseClient } from '@supabase/supabase-js';

export const SLUMFILMS_GRANTS_KEY = 'slumfilms_admin_grants';

export interface AdminGrantEntry {
  grantedAt: string;
  grantedBy: string;
  reason?: string | null;
}

export interface AdminGrantsDoc {
  grants: Record<string, AdminGrantEntry>;
}

export async function getAdminGrantMap(db: SupabaseClient): Promise<Record<string, AdminGrantEntry>> {
  try {
    const { data } = await db
      .from('site_content')
      .select('value')
      .eq('key', SLUMFILMS_GRANTS_KEY)
      .maybeSingle();

    const raw = (data?.value as AdminGrantsDoc | null)?.grants;
    if (raw && typeof raw === 'object') {
      return raw;
    }
  } catch {
    // Ignore transient site_content lookup issues; default to empty overrides.
  }
  return {};
}

export async function setAdminGrant(
  db: SupabaseClient,
  userId: string,
  adminProfileId: string,
  enabled: boolean,
  reason?: string | null
): Promise<Record<string, AdminGrantEntry>> {
  const current = await getAdminGrantMap(db);
  const next: Record<string, AdminGrantEntry> = { ...current };

  if (enabled) {
    next[userId] = {
      grantedAt: new Date().toISOString(),
      grantedBy: adminProfileId,
      reason: reason || null,
    };
  } else {
    delete next[userId];
  }

  await db.from('site_content').upsert(
    {
      key: SLUMFILMS_GRANTS_KEY,
      value: { grants: next },
      updated_by: adminProfileId,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'key' }
  );

  return next;
}

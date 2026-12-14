import { query, type Queryable } from './db';
import { logger } from './logger';

export interface AuditEntry {
  actorId: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
  ipHash?: string | null;
}

/**
 * Writes an append-only audit record. Pass the transaction client so that the
 * audit entry commits atomically with the change it describes.
 */
export async function audit(entry: AuditEntry, client?: Queryable): Promise<void> {
  try {
    await query(
      `INSERT INTO audit_logs (actor_id, action, entity_type, entity_id, metadata, ip_hash)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6)`,
      [
        entry.actorId,
        entry.action,
        entry.entityType,
        entry.entityId ?? null,
        JSON.stringify(entry.metadata ?? {}),
        entry.ipHash ?? null,
      ],
      client,
    );
  } catch (err) {
    // Inside a transaction we must propagate so the whole change rolls back.
    if (client) throw err;
    logger.error('audit write failed', { err, action: entry.action });
  }
}

import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { auditLog } from "@/db/schema";
import { BaseService } from "@/lib/services/base/BaseService";
import type { ActivityEvent } from "@/types";

/** Maps local ActivityEvent shape → Neon audit_log (who/when/what). */
export class AuditLogService extends BaseService {
  constructor() {
    super("AuditLogService");
  }

  async write(
    organizationId: string,
    userId: string | null,
    event: Pick<ActivityEvent, "action" | "entity" | "entityId" | "summary" | "reason">,
  ) {
    const db = getDb();
    const [row] = await db
      .insert(auditLog)
      .values({
        organizationId,
        userId,
        entityType: event.entity,
        entityId: event.entityId ?? "n/a",
        action: event.action,
        summary: event.reason ? `${event.summary} · ${event.reason}` : event.summary,
      })
      .returning();
    this.logInfo("audit written", { organizationId, action: event.action });
    return row;
  }

  async list(organizationId: string, limit = 100) {
    const db = getDb();
    return db
      .select()
      .from(auditLog)
      .where(eq(auditLog.organizationId, organizationId))
      .orderBy(desc(auditLog.createdAt))
      .limit(limit);
  }
}

export const auditLogService = new AuditLogService();

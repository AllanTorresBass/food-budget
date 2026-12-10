import { requireOrg, requireSession } from "@/lib/api/require-session";
import { created, fromUnknown, ok } from "@/lib/api/respond";
import { auditLogService } from "@/lib/services/audit/AuditLogService";
import { insumosService } from "@/lib/services/insumos/InsumosService";

/**
 * Cloud insumos: Endpoint → InsumosService → Neon (Data).
 * Local MVP UI still uses Hook → LocalCostingService → CostingStore until flag flip.
 */
export async function GET() {
  try {
    const session = await requireSession();
    if (session instanceof Response) return session;
    const org = requireOrg(session);
    if (org instanceof Response) return org;
    const rows = await insumosService.list(org);
    return ok(rows);
  } catch (error) {
    return fromUnknown(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    if (session instanceof Response) return session;
    const org = requireOrg(session);
    if (org instanceof Response) return org;
    const body: unknown = await request.json();
    const row = await insumosService.create(org, body);
    await auditLogService.write(org, session.userId, {
      action: "ingredient.created",
      entity: "ingredient",
      entityId: row?.id,
      summary: `Insumo creado (cloud): ${row?.name ?? ""}`,
    });
    return created(row);
  } catch (error) {
    return fromUnknown(error);
  }
}

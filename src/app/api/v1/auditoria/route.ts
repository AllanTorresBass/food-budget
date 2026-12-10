import { fromUnknown, ok } from "@/lib/api/respond";
import { requireOrg, requireSession } from "@/lib/api/require-session";
import { auditLogService } from "@/lib/services/audit/AuditLogService";
import { auditoriaService } from "@/lib/services/auditoria/AuditoriaService";
import { varianceInputSchema } from "@/types";

export async function GET() {
  try {
    const session = await requireSession();
    if (session instanceof Response) return session;
    const org = requireOrg(session);
    if (org instanceof Response) return org;
    const rows = await auditLogService.list(org);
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
    const input = varianceInputSchema.parse(body);
    const preview = auditoriaService.previewVariance(
      input.theoreticalQty,
      input.actualQty,
      input.unitCost,
    );
    await auditLogService.write(org, session.userId, {
      action: "variance.recorded",
      entity: "variance",
      summary: `Varianza registrada (${preview.pctDiff}%)`,
      reason: input.rootCause,
    });
    return ok({ input, preview });
  } catch (error) {
    return fromUnknown(error);
  }
}

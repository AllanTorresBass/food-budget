import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { recipes } from "@/db/schema";
import { requireOrg, requireSession } from "@/lib/api/require-session";
import { created, fromUnknown, ok } from "@/lib/api/respond";
import { auditLogService } from "@/lib/services/audit/AuditLogService";
import { recipeInputSchema } from "@/types";

/**
 * Cloud recetas header CRUD (line-item sync lands with full cutover).
 * Endpoint → Zod → Neon + audit_log (who).
 */
export async function GET() {
  try {
    const session = await requireSession();
    if (session instanceof Response) return session;
    const org = requireOrg(session);
    if (org instanceof Response) return org;
    const db = getDb();
    const rows = await db.select().from(recipes).where(eq(recipes.organizationId, org));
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
    const input = recipeInputSchema.parse(body);
    const db = getDb();
    const [row] = await db
      .insert(recipes)
      .values({
        organizationId: org,
        name: input.name,
        portions: String(input.portions),
        totalCost: "0",
        portionCost: "0",
        version: 1,
        notes: input.notes,
      })
      .returning();
    await auditLogService.write(org, session.userId, {
      action: "recipe.created",
      entity: "recipe",
      entityId: row?.id,
      summary: `Receta creada: ${input.name}`,
    });
    return created(row);
  } catch (error) {
    return fromUnknown(error);
  }
}

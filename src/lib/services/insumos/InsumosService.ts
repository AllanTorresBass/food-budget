import { eq, and } from "drizzle-orm";
import { getDb } from "@/db";
import { ingredients } from "@/db/schema";
import { BaseService } from "@/lib/services/base/BaseService";
import { costingFormulasService } from "@/lib/services/costing/CostingFormulasService";
import { ingredientInputSchema, type IngredientInput } from "@/types";

/**
 * Cloud (Neon) insumos service — Endpoint → Service → Data.
 */
export class InsumosService extends BaseService {
  constructor() {
    super("InsumosService");
  }

  async list(organizationId: string) {
    const db = getDb();
    return db.select().from(ingredients).where(eq(ingredients.organizationId, organizationId));
  }

  async create(organizationId: string, raw: unknown) {
    const input: IngredientInput = ingredientInputSchema.parse(raw);
    const unit = costingFormulasService.unitCost(input.packPrice, input.packQty);
    const db = getDb();
    const [row] = await db
      .insert(ingredients)
      .values({
        organizationId,
        name: input.name,
        baseUnit: input.baseUnit,
        packQty: String(input.packQty),
        packPrice: String(input.packPrice),
        currency: input.currency,
        unitCost: String(unit),
        notes: input.notes,
        useYieldAdjustedCost: input.useYieldAdjustedCost,
      })
      .returning();
    this.logInfo("ingredient created", { organizationId, id: row?.id });
    return row;
  }

  async remove(organizationId: string, id: string) {
    const db = getDb();
    const deleted = await db
      .delete(ingredients)
      .where(and(eq(ingredients.id, id), eq(ingredients.organizationId, organizationId)))
      .returning({ id: ingredients.id });
    if (deleted.length === 0) throw new Error("Insumo no encontrado");
    return { id };
  }
}

export const insumosService = new InsumosService();

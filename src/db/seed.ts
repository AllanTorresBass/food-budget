/**
 * Seed Neon with the pancake example once DATABASE_URL is configured.
 * Usage: pnpm db:seed
 */
import { config } from "dotenv";
config({ path: ".env.local" });

import { getDb } from "./index";
import { ingredients, organization, recipes, recipeLines, priceScenarios } from "./schema";
import { unitCost, recipeLineCost, portionCost, priceFromMarginAndFees, roundMoney } from "../lib/formulas";
import { logger } from "../lib/logger";

async function main() {
  const db = getDb();
  const orgId = "org_demo_panquecas";

  await db
    .insert(organization)
    .values({
      id: orgId,
      name: "Demo — panquecas",
      slug: "demo-panquecas",
      controlCurrency: "USD",
      businessModel: "casa",
    })
    .onConflictDoNothing();

  const rows = [
    { name: "Harina", baseUnit: "g" as const, packQty: "1000", packPrice: "2" },
    { name: "Leche", baseUnit: "ml" as const, packQty: "1000", packPrice: "1.5" },
    { name: "Huevo", baseUnit: "unit" as const, packQty: "12", packPrice: "3" },
    { name: "Azúcar", baseUnit: "g" as const, packQty: "1000", packPrice: "1.2" },
  ];

  for (const r of rows) {
    const uc = roundMoney(unitCost(Number(r.packPrice), Number(r.packQty)));
    await db
      .insert(ingredients)
      .values({
        organizationId: orgId,
        name: r.name,
        baseUnit: r.baseUnit,
        packQty: r.packQty,
        packPrice: r.packPrice,
        unitCost: String(uc),
        currency: "USD",
      })
      .onConflictDoNothing();
  }

  const { eq } = await import("drizzle-orm");
  const allIngredients = await db.select().from(ingredients).where(eq(ingredients.organizationId, orgId));
  const byName = Object.fromEntries(allIngredients.map((i) => [i.name, i]));

  const usages = [
    { name: "Harina", qty: 300 },
    { name: "Leche", qty: 250 },
    { name: "Huevo", qty: 2 },
    { name: "Azúcar", qty: 30 },
  ];

  let total = 0;
  const linePayload = usages.map((u, idx) => {
    const ing = byName[u.name];
    const lc = roundMoney(recipeLineCost(Number(ing.unitCost), u.qty));
    total += lc;
    return {
      ingredientId: ing.id,
      qtyUsed: String(u.qty),
      unitCostSnapshot: ing.unitCost,
      lineCost: String(lc),
      sortOrder: idx,
    };
  });

  const portions = 6;
  const pCost = roundMoney(portionCost(total, portions));

  const [recipe] = await db
    .insert(recipes)
    .values({
      organizationId: orgId,
      name: "Mezcla para panquecas",
      portions: String(portions),
      totalCost: String(roundMoney(total)),
      portionCost: String(pCost),
    })
    .returning();

  await db.insert(recipeLines).values(linePayload.map((l) => ({ ...l, recipeId: recipe.id })));

  const direct = pCost + 0.05;
  const price = roundMoney(priceFromMarginAndFees(direct, 40, 0));

  await db.insert(priceScenarios).values({
    organizationId: orgId,
    recipeId: recipe.id,
    packagingPerPortion: "0.05",
    otherDirectPerPortion: "0",
    laborPerPortion: "0",
    targetMarginPct: "40",
    channel: "mostrador",
    channelFeePct: "0",
    directCost: String(roundMoney(direct)),
    indicativePrice: String(price),
    contribution: String(roundMoney(price - direct)),
  });

  logger.info("Seed OK — demo panquecas", {
    total: roundMoney(total),
    portionCost: pCost,
    indicativePrice: price,
  });
}

main().catch((err: unknown) => {
  logger.error("Seed failed", {
    error: err instanceof Error ? err.message : String(err),
  });
  process.exit(1);
});

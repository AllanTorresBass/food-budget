#!/usr/bin/env node
/**
 * Capture shared stills in an isolated Playwright browser (does not touch the user's Cursor browser storage).
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../..");
const outDir = path.join(root, ".tutoriales-build", "stills-shared");

const BASE = process.env.TUTORIAL_BASE_URL || "http://127.0.0.1:3001";

const PAGES = [
  { key: "hub", path: "/tutoriales" },
  { key: "home-empty", path: "/", empty: true },
  { key: "home-data", path: "/" },
  { key: "nav", path: "/tutoriales" },
  { key: "insumos", path: "/insumos" },
  { key: "rendimiento", path: "/rendimiento" },
  { key: "recetas", path: "/recetas" },
  { key: "precio", path: "/precio" },
  { key: "compras", path: "/compras" },
  { key: "inventario", path: "/inventario" },
  { key: "mano-obra", path: "/mano-obra" },
  { key: "gastos", path: "/gastos" },
  { key: "ventas", path: "/ventas" },
  { key: "menu", path: "/menu" },
  { key: "auditoria", path: "/auditoria" },
  { key: "actividad", path: "/actividad" },
  { key: "caso", path: "/caso" },
  { key: "bebidas", path: "/bebidas" },
  { key: "procesos", path: "/procesos" },
  { key: "ejemplo", path: "/ejemplo" },
];

/** Minimal demo state: pancake-like + ron for bebidas + labor. Built inline to avoid importing TS. */
function demoState() {
  const now = new Date().toISOString();
  const harina = {
    id: "ing-harina",
    name: "Harina de trigo",
    baseUnit: "g",
    packQty: 1000,
    packPrice: 2,
    currency: "USD",
    unitCost: 0.002,
  };
  const leche = {
    id: "ing-leche",
    name: "Leche",
    baseUnit: "ml",
    packQty: 1000,
    packPrice: 1.5,
    currency: "USD",
    unitCost: 0.0015,
  };
  const huevo = {
    id: "ing-huevo",
    name: "Huevo",
    baseUnit: "unit",
    packQty: 12,
    packPrice: 3,
    currency: "USD",
    unitCost: 0.25,
  };
  const azucar = {
    id: "ing-azucar",
    name: "Azúcar",
    baseUnit: "g",
    packQty: 1000,
    packPrice: 1.2,
    currency: "USD",
    unitCost: 0.0012,
  };
  const ron = {
    id: "ing-ron",
    name: "Ron añejo",
    baseUnit: "ml",
    packQty: 750,
    packPrice: 12,
    currency: "USD",
    unitCost: 0.016,
  };
  const recipe = {
    id: "rec-panquecas",
    name: "Mezcla para panquecas",
    portions: 6,
    version: 1,
    lines: [
      { ingredientId: harina.id, qtyUsed: 300, unitCostSnapshot: harina.unitCost },
      { ingredientId: leche.id, qtyUsed: 250, unitCostSnapshot: leche.unitCost },
      { ingredientId: huevo.id, qtyUsed: 2, unitCostSnapshot: huevo.unitCost },
      { ingredientId: azucar.id, qtyUsed: 30, unitCostSnapshot: azucar.unitCost },
    ],
    totalCost: 1.186,
    portionCost: 0.1977,
  };
  return {
    orgName: "Ejemplo — mezcla para panquecas",
    controlCurrency: "USD",
    businessModel: "casa",
    ingredients: [harina, leche, huevo, azucar, ron],
    yields: [],
    recipes: [recipe],
    prices: [
      {
        id: "price-1",
        recipeId: recipe.id,
        packagingPerPortion: 0.05,
        otherDirectPerPortion: 0,
        laborPerPortion: 0.1,
        targetMarginPct: 40,
        channel: "mostrador",
        channelFeePct: 0,
        directCost: 0.3477,
        suggestedPrice: 0.58,
        createdAt: now,
      },
    ],
    purchases: [],
    movements: [],
    laborRates: [
      {
        id: "labor-1",
        roleName: "Dueño / producción",
        monthlyCost: 400,
        productiveHoursPerMonth: 80,
        hourlyRate: 5,
        createdAt: now,
      },
    ],
    sales: [
      {
        id: "sale-1",
        recipeId: recipe.id,
        units: 12,
        unitPrice: 0.58,
        channel: "mostrador",
        variableCostSnapshot: 0.25,
        soldAt: now,
      },
      {
        id: "sale-2",
        recipeId: recipe.id,
        units: 4,
        unitPrice: 0.7,
        channel: "plataforma",
        variableCostSnapshot: 0.25,
        soldAt: now,
      },
    ],
    variances: [],
    indirectExpenses: [
      { id: "ind-1", label: "Alquiler cocina", amount: 120, allocationBase: "mes", covers: "operación", createdAt: now },
    ],
    events: [],
  };
}

async function main() {
  const { chromium } = await import(
    path.join(__dirname, "tts-vendor/node_modules/playwright/index.mjs")
  );

  await mkdir(outDir, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const emptyContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const dataContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });

  await dataContext.addInitScript((state) => {
    localStorage.setItem("food-budget:v1", JSON.stringify(state));
  }, demoState());

  await emptyContext.addInitScript(() => {
    localStorage.removeItem("food-budget:v1");
  });

  for (const pageDef of PAGES) {
    const ctx = pageDef.empty ? emptyContext : dataContext;
    const page = await ctx.newPage();
    const url = `${BASE}${pageDef.path}`;
    console.log(`capture ${pageDef.key} ← ${url}`);
    await page.goto(url, { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(800);
    // hide nextjs issue badge if present
    await page.addStyleTag({
      content: "nextjs-portal, [data-nextjs-toast], [data-next-badge-root] { display: none !important; }",
    });
    const file = path.join(outDir, `${pageDef.key}.png`);
    await page.screenshot({ path: file, fullPage: false });
    await page.close();
    console.log(`  → ${file}`);
  }

  await emptyContext.close();
  await dataContext.close();
  await browser.close();
  await writeFile(path.join(outDir, "index.json"), JSON.stringify(PAGES, null, 2));
  console.log("stills done");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

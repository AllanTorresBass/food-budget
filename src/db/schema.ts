import {
  boolean,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const baseUnitEnum = pgEnum("base_unit", ["g", "ml", "unit"]);
export const currencyEnum = pgEnum("currency_code", ["USD", "VES"]);
export const yieldStageEnum = pgEnum("yield_stage", [
  "limpieza",
  "pelado",
  "deshuesado",
  "porcionado",
  "coccion",
  "otro",
]);
export const movementTypeEnum = pgEnum("movement_type", [
  "purchase",
  "sale_consume",
  "courtesy",
  "waste",
  "transfer_in",
  "transfer_out",
  "adjustment",
  "internal_use",
]);
export const salesChannelEnum = pgEnum("sales_channel", [
  "mostrador",
  "delivery_propio",
  "plataforma",
  "retiro",
  "evento",
  "otro",
]);
export const businessModelEnum = pgEnum("business_model", [
  "casa",
  "bodega",
  "panaderia",
  "pasteleria",
  "hamburgueseria",
  "pizzeria",
  "restaurante",
  "cocina_compartida",
  "cocina_fantasma",
  "otro",
]);

const money = (name: string) => numeric(name, { precision: 18, scale: 6 });
const qty = (name: string) => numeric(name, { precision: 18, scale: 6 });

/* -------------------- Better Auth -------------------- */

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  activeOrganizationId: text("active_organization_id"),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const organization = pgTable("organization", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  logo: text("logo"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  metadata: text("metadata"),
  controlCurrency: currencyEnum("control_currency").notNull().default("USD"),
  businessModel: businessModelEnum("business_model").notNull().default("casa"),
});

export const member = pgTable(
  "member",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    role: text("role").notNull().default("owner"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("member_org_user").on(t.organizationId, t.userId)],
);

export const invitation = pgTable("invitation", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organization.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
  role: text("role"),
  status: text("status").notNull().default("pending"),
  expiresAt: timestamp("expires_at").notNull(),
  inviterId: text("inviter_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

/* -------------------- Domain -------------------- */

export const ingredients = pgTable(
  "ingredients",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    baseUnit: baseUnitEnum("base_unit").notNull(),
    packQty: qty("pack_qty").notNull(),
    packPrice: money("pack_price").notNull(),
    currency: currencyEnum("currency").notNull().default("USD"),
    unitCost: money("unit_cost").notNull(),
    notes: text("notes"),
    useYieldAdjustedCost: boolean("use_yield_adjusted_cost").notNull().default(false),
    replacementCost: money("replacement_cost"),
    replacementCostUpdatedAt: timestamp("replacement_cost_updated_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("ingredient_org_name").on(t.organizationId, t.name),
    index("ingredient_org_idx").on(t.organizationId),
  ],
);

export const yieldMeasurements = pgTable(
  "yield_measurements",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    ingredientId: uuid("ingredient_id")
      .notNull()
      .references(() => ingredients.id, { onDelete: "cascade" }),
    stage: yieldStageEnum("stage").notNull().default("limpieza"),
    grossQty: qty("gross_qty").notNull(),
    usableQty: qty("usable_qty").notNull(),
    mermaPct: numeric("merma_pct", { precision: 10, scale: 4 }).notNull(),
    rendimientoPct: numeric("rendimiento_pct", { precision: 10, scale: 4 }).notNull(),
    purchaseCost: money("purchase_cost").notNull(),
    usableUnitCost: money("usable_unit_cost").notNull(),
    measuredAt: timestamp("measured_at").notNull().defaultNow(),
    notes: text("notes"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("yield_ingredient_idx").on(t.ingredientId)],
);

export const recipes = pgTable(
  "recipes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    version: integer("version").notNull().default(1),
    portions: qty("portions").notNull(),
    totalCost: money("total_cost").notNull().default("0"),
    portionCost: money("portion_cost").notNull().default("0"),
    effectiveFrom: timestamp("effective_from").notNull().defaultNow(),
    notes: text("notes"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("recipe_org_idx").on(t.organizationId)],
);

export const recipeLines = pgTable(
  "recipe_lines",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    recipeId: uuid("recipe_id")
      .notNull()
      .references(() => recipes.id, { onDelete: "cascade" }),
    ingredientId: uuid("ingredient_id")
      .notNull()
      .references(() => ingredients.id, { onDelete: "restrict" }),
    qtyUsed: qty("qty_used").notNull(),
    unitCostSnapshot: money("unit_cost_snapshot").notNull(),
    lineCost: money("line_cost").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [index("recipe_line_recipe_idx").on(t.recipeId)],
);

export const subrecipeLinks = pgTable("subrecipe_links", {
  id: uuid("id").defaultRandom().primaryKey(),
  parentRecipeId: uuid("parent_recipe_id")
    .notNull()
    .references(() => recipes.id, { onDelete: "cascade" }),
  childRecipeId: uuid("child_recipe_id")
    .notNull()
    .references(() => recipes.id, { onDelete: "restrict" }),
  qtyUsed: qty("qty_used").notNull(),
  unitCostSnapshot: money("unit_cost_snapshot").notNull(),
  lineCost: money("line_cost").notNull(),
});

export const priceScenarios = pgTable("price_scenarios", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organization.id, { onDelete: "cascade" }),
  recipeId: uuid("recipe_id")
    .notNull()
    .references(() => recipes.id, { onDelete: "cascade" }),
  name: text("name").notNull().default("Base"),
  packagingPerPortion: money("packaging_per_portion").notNull().default("0"),
  otherDirectPerPortion: money("other_direct_per_portion").notNull().default("0"),
  laborPerPortion: money("labor_per_portion").notNull().default("0"),
  targetMarginPct: numeric("target_margin_pct", { precision: 10, scale: 4 }).notNull(),
  channel: salesChannelEnum("channel").notNull().default("mostrador"),
  channelFeePct: numeric("channel_fee_pct", { precision: 10, scale: 4 })
    .notNull()
    .default("0"),
  directCost: money("direct_cost").notNull(),
  indicativePrice: money("indicative_price").notNull(),
  contribution: money("contribution").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const purchases = pgTable("purchases", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organization.id, { onDelete: "cascade" }),
  purchasedAt: timestamp("purchased_at").notNull().defaultNow(),
  supplier: text("supplier"),
  invoiceCurrency: currencyEnum("invoice_currency").notNull().default("USD"),
  exchangeRate: money("exchange_rate").notNull().default("1"),
  rateSource: text("rate_source"),
  paymentMethod: text("payment_method"),
  commission: money("commission").notNull().default("0"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const purchaseLines = pgTable("purchase_lines", {
  id: uuid("id").defaultRandom().primaryKey(),
  purchaseId: uuid("purchase_id")
    .notNull()
    .references(() => purchases.id, { onDelete: "cascade" }),
  ingredientId: uuid("ingredient_id")
    .notNull()
    .references(() => ingredients.id, { onDelete: "restrict" }),
  qty: qty("qty").notNull(),
  unitPriceOriginal: money("unit_price_original").notNull(),
  lineTotalOriginal: money("line_total_original").notNull(),
  lineTotalControl: money("line_total_control").notNull(),
});

export const inventoryCounts = pgTable("inventory_counts", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organization.id, { onDelete: "cascade" }),
  countedAt: timestamp("counted_at").notNull().defaultNow(),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const inventoryCountLines = pgTable("inventory_count_lines", {
  id: uuid("id").defaultRandom().primaryKey(),
  countId: uuid("count_id")
    .notNull()
    .references(() => inventoryCounts.id, { onDelete: "cascade" }),
  ingredientId: uuid("ingredient_id")
    .notNull()
    .references(() => ingredients.id, { onDelete: "restrict" }),
  qty: qty("qty").notNull(),
  unitCostSnapshot: money("unit_cost_snapshot").notNull(),
});

export const inventoryMovements = pgTable("inventory_movements", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organization.id, { onDelete: "cascade" }),
  ingredientId: uuid("ingredient_id")
    .notNull()
    .references(() => ingredients.id, { onDelete: "restrict" }),
  type: movementTypeEnum("type").notNull(),
  qty: qty("qty").notNull(),
  unitCostSnapshot: money("unit_cost_snapshot").notNull(),
  occurredAt: timestamp("occurred_at").notNull().defaultNow(),
  notes: text("notes"),
  referenceId: text("reference_id"),
});

export const laborRates = pgTable("labor_rates", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organization.id, { onDelete: "cascade" }),
  label: text("label").notNull().default("Productiva"),
  periodCompensation: money("period_compensation").notNull(),
  productiveHours: qty("productive_hours").notNull(),
  hourCost: money("hour_cost").notNull(),
  effectiveFrom: timestamp("effective_from").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const laborAllocations = pgTable("labor_allocations", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organization.id, { onDelete: "cascade" }),
  laborRateId: uuid("labor_rate_id")
    .notNull()
    .references(() => laborRates.id, { onDelete: "restrict" }),
  recipeId: uuid("recipe_id").references(() => recipes.id, { onDelete: "set null" }),
  hours: qty("hours").notNull(),
  allocatedCost: money("allocated_cost").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const sales = pgTable("sales", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organization.id, { onDelete: "cascade" }),
  soldAt: timestamp("sold_at").notNull().defaultNow(),
  channel: salesChannelEnum("channel").notNull().default("mostrador"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const saleLines = pgTable("sale_lines", {
  id: uuid("id").defaultRandom().primaryKey(),
  saleId: uuid("sale_id")
    .notNull()
    .references(() => sales.id, { onDelete: "cascade" }),
  recipeId: uuid("recipe_id")
    .notNull()
    .references(() => recipes.id, { onDelete: "restrict" }),
  /** Ficha version at sale time — historical sales keep the recipe used then. */
  recipeVersion: integer("recipe_version").notNull().default(1),
  units: qty("units").notNull(),
  netUnitPrice: money("net_unit_price").notNull(),
  variableCostSnapshot: money("variable_cost_snapshot").notNull(),
  contribution: money("contribution").notNull(),
});

export const costVariances = pgTable("cost_variances", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organization.id, { onDelete: "cascade" }),
  ingredientId: uuid("ingredient_id")
    .notNull()
    .references(() => ingredients.id, { onDelete: "restrict" }),
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  theoreticalQty: qty("theoretical_qty").notNull(),
  actualQty: qty("actual_qty").notNull(),
  qtyDiff: qty("qty_diff").notNull(),
  pctDiff: numeric("pct_diff", { precision: 12, scale: 4 }).notNull(),
  valueDiff: money("value_diff").notNull(),
  rootCause: text("root_cause"),
  correctiveAction: text("corrective_action"),
  ownerName: text("owner_name"),
  dueDate: timestamp("due_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const auditLog = pgTable("audit_log", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organization.id, { onDelete: "cascade" }),
  userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull(),
  action: text("action").notNull(),
  summary: text("summary").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const indirectExpenses = pgTable("indirect_expenses", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organization.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  amount: money("amount").notNull(),
  allocationBase: text("allocation_base").notNull().default("ventas"),
  covers: text("covers").notNull(),
  periodLabel: text("period_label"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/* -------------------- Relations -------------------- */

export const ingredientsRelations = relations(ingredients, ({ many }) => ({
  yields: many(yieldMeasurements),
  recipeLines: many(recipeLines),
}));

export const recipesRelations = relations(recipes, ({ many }) => ({
  lines: many(recipeLines),
  priceScenarios: many(priceScenarios),
}));

export const recipeLinesRelations = relations(recipeLines, ({ one }) => ({
  recipe: one(recipes, { fields: [recipeLines.recipeId], references: [recipes.id] }),
  ingredient: one(ingredients, {
    fields: [recipeLines.ingredientId],
    references: [ingredients.id],
  }),
}));

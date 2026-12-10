import { z } from "zod";

export const baseUnitSchema = z.enum(["g", "ml", "unit"]);
export const currencySchema = z.enum(["USD", "VES"]);
export const yieldStageSchema = z.enum([
  "limpieza",
  "pelado",
  "deshuesado",
  "porcionado",
  "coccion",
  "otro",
]);
export const salesChannelSchema = z.enum([
  "mostrador",
  "delivery_propio",
  "plataforma",
  "retiro",
  "evento",
  "otro",
]);

export const ingredientInputSchema = z.object({
  name: z.string().trim().min(1, "Nombre requerido"),
  baseUnit: baseUnitSchema,
  packQty: z.number().positive("Cantidad del empaque debe ser > 0"),
  packPrice: z.number().nonnegative("Precio no puede ser negativo"),
  currency: currencySchema.default("USD"),
  notes: z.string().optional(),
  useYieldAdjustedCost: z.boolean().default(false),
});

export const yieldInputSchema = z.object({
  ingredientId: z.string().uuid(),
  stage: yieldStageSchema,
  grossQty: z.number().positive(),
  usableQty: z.number().nonnegative(),
  purchaseCost: z.number().nonnegative(),
  applyToIngredient: z.boolean().default(true),
  notes: z.string().optional(),
}).refine((v) => v.usableQty <= v.grossQty, {
  message: "Aprovechable no puede superar la cantidad bruta",
  path: ["usableQty"],
});

export const recipeLineInputSchema = z.object({
  ingredientId: z.string().min(1),
  qtyUsed: z.number().nonnegative(),
});

export const recipeInputSchema = z.object({
  name: z.string().trim().min(1),
  portions: z.number().positive("Porciones deben ser > 0"),
  lines: z.array(recipeLineInputSchema).min(1),
});

export const priceInputSchema = z
  .object({
    recipeId: z.string().min(1),
    packagingPerPortion: z.number().nonnegative(),
    otherDirectPerPortion: z.number().nonnegative(),
    laborPerPortion: z.number().nonnegative(),
    targetMarginPct: z.number().min(0).lt(100),
    channel: salesChannelSchema,
    channelFeePct: z.number().min(0).lt(100),
  })
  .refine((v) => v.targetMarginPct + v.channelFeePct < 100, {
    message: "Margen + fee de canal debe ser < 100%",
    path: ["channelFeePct"],
  });

export type IngredientInput = z.infer<typeof ingredientInputSchema>;
export type YieldInput = z.infer<typeof yieldInputSchema>;
export type RecipeInput = z.infer<typeof recipeInputSchema>;
export type PriceInput = z.infer<typeof priceInputSchema>;

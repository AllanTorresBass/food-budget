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
  id: z.string().min(1).optional(),
  name: z.string().trim().min(1, "Nombre requerido"),
  baseUnit: baseUnitSchema,
  packQty: z.number().positive("Cantidad del empaque debe ser > 0"),
  packPrice: z.number().nonnegative("Precio no puede ser negativo"),
  currency: currencySchema.default("USD"),
  notes: z.string().optional(),
  useYieldAdjustedCost: z.boolean().default(false),
  usableUnitCost: z.number().positive().optional(),
});

export const yieldInputSchema = z
  .object({
    ingredientId: z.string().min(1, "Selecciona un insumo"),
    stage: yieldStageSchema,
    grossQty: z.number().positive(),
    usableQty: z.number().nonnegative(),
    purchaseCost: z.number().nonnegative(),
    applyToIngredient: z.boolean().default(true),
    notes: z.string().optional(),
  })
  .refine((v) => v.usableQty <= v.grossQty, {
    message: "Aprovechable no puede superar la cantidad bruta",
    path: ["usableQty"],
  });

export const recipeLineInputSchema = z.object({
  ingredientId: z.string().min(1),
  qtyUsed: z.number().nonnegative(),
});

export const recipeProcessStepInputSchema = z.object({
  title: z.string().trim().min(1, "Escribe el título del paso"),
  detail: z.string().trim().min(1, "Describe cómo se hace este paso"),
});

export const recipeInputSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().trim().min(1),
  portions: z.number().positive("Porciones deben ser > 0"),
  lines: z.array(recipeLineInputSchema).min(1),
  notes: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  processSteps: z.array(recipeProcessStepInputSchema).optional(),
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

export const purchaseLineInputSchema = z.object({
  ingredientId: z.string().min(1),
  qty: z.number().positive(),
  unitPriceOriginal: z.number().nonnegative(),
});

export const purchaseInputSchema = z
  .object({
    supplier: z.string().optional(),
    invoiceCurrency: currencySchema,
    controlCurrency: currencySchema,
    exchangeRate: z.number().positive("La tasa debe ser > 0"),
    rateSource: z.string().trim().optional(),
    lines: z.array(purchaseLineInputSchema).min(1),
  })
  .superRefine((v, ctx) => {
    if (v.invoiceCurrency !== v.controlCurrency) {
      if (!v.rateSource || v.rateSource.trim().length === 0) {
        ctx.addIssue({
          code: "custom",
          message: "Indica la fuente de la tasa cuando la moneda difiere de la de control",
          path: ["rateSource"],
        });
      }
    }
  });

export const laborInputSchema = z.object({
  label: z.string().trim().min(1),
  periodCompensation: z.number().nonnegative(),
  productiveHours: z.number().positive("Horas productivas deben ser > 0"),
});

export const saleLineInputSchema = z.object({
  recipeId: z.string().min(1),
  units: z.number().positive(),
  netUnitPrice: z.number().nonnegative(),
});

export const saleInputSchema = z.object({
  channel: salesChannelSchema,
  lines: z.array(saleLineInputSchema).min(1),
});

export const varianceInputSchema = z.object({
  ingredientId: z.string().min(1),
  theoreticalQty: z.number().nonnegative(),
  actualQty: z.number().nonnegative(),
  unitCost: z.number().nonnegative(),
  rootCause: z.string().trim().min(1, "Indica la causa raíz"),
  correctiveAction: z.string().optional(),
  ownerName: z.string().optional(),
});

export const indirectInputSchema = z.object({
  label: z.string().trim().min(1),
  amount: z.number().positive(),
  allocationBase: z.string().trim().min(1),
  covers: z.string().trim().min(1),
});

export const orgInputSchema = z.object({
  name: z.string().trim().min(1),
  currency: currencySchema,
  model: z.enum([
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
  ]),
});

export type IngredientInput = z.infer<typeof ingredientInputSchema>;
export type YieldInput = z.infer<typeof yieldInputSchema>;
export type RecipeInput = z.infer<typeof recipeInputSchema>;
export type PriceInput = z.infer<typeof priceInputSchema>;
export type PurchaseInput = z.infer<typeof purchaseInputSchema>;
export type LaborInput = z.infer<typeof laborInputSchema>;
export type SaleInput = z.infer<typeof saleInputSchema>;
export type VarianceInput = z.infer<typeof varianceInputSchema>;
export type IndirectInput = z.infer<typeof indirectInputSchema>;
export type OrgInput = z.infer<typeof orgInputSchema>;

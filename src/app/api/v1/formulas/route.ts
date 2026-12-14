import { z } from "zod";
import { fail, fromUnknown, ok } from "@/lib/api/respond";
import { costingFormulasService } from "@/lib/services";

const bodySchema = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("unitCost"),
    packPrice: z.number(),
    packQty: z.number(),
  }),
  z.object({
    op: z.literal("yield"),
    grossQty: z.number(),
    usableQty: z.number(),
    purchaseCost: z.number(),
  }),
  z.object({
    op: z.literal("indicativePrice"),
    directCost: z.number(),
    marginPct: z.number(),
    channelFeePct: z.number(),
  }),
]);

/**
 * POST /api/v1/formulas — Endpoint → CostingFormulasService (no DB).
 * Useful for cloud clients and for verifying the layer stack.
 */
export async function POST(request: Request) {
  try {
    const json: unknown = await request.json();
    const body = bodySchema.parse(json);
    switch (body.op) {
      case "unitCost":
        return ok({
          unitCost: costingFormulasService.unitCost(body.packPrice, body.packQty),
        });
      case "yield":
        return ok(
          costingFormulasService.yield(body.grossQty, body.usableQty, body.purchaseCost),
        );
      case "indicativePrice":
        return ok({
          price: costingFormulasService.indicativePrice(
            body.directCost,
            body.marginPct,
            body.channelFeePct,
          ),
        });
      default:
        return fail("Operación no soportada", 400);
    }
  } catch (error) {
    return fromUnknown(error);
  }
}

export async function GET() {
  return ok({
    endpoints: ["POST /api/v1/formulas", "GET|POST /api/v1/insumos"],
    layer: "Endpoint → Service → Data",
  });
}

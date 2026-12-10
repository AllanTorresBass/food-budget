import { fail, fromUnknown, ok } from "@/lib/api/respond";
import { requireSession } from "@/lib/api/require-session";
import { precioService } from "@/lib/services/precio/PrecioService";
import { priceInputSchema } from "@/types";

/** Cloud price preview / validation. Persistence of scenarios follows org cutover. */
export async function POST(request: Request) {
  try {
    const session = await requireSession();
    if (session instanceof Response) return session;
    const body: unknown = await request.json();
    const input = priceInputSchema.parse(body);
    const direct =
      Number((body as { directCost?: number }).directCost ?? 0) ||
      input.packagingPerPortion + input.otherDirectPerPortion + input.laborPerPortion;
    if (!(direct > 0)) {
      return fail("Envía directCost > 0 o costos de empaque/mano de obra", 400);
    }
    const price = precioService.previewIndicative(
      direct,
      input.targetMarginPct,
      input.channelFeePct,
    );
    return ok({
      ...input,
      directCost: direct,
      indicativePrice: price,
      contribution: price - direct,
    });
  } catch (error) {
    return fromUnknown(error);
  }
}

import { fromUnknown, ok } from "@/lib/api/respond";
import { requireSession } from "@/lib/api/require-session";
import { rendimientoService } from "@/lib/services/rendimiento/RendimientoService";
import { yieldInputSchema } from "@/types";

/** Cloud yield preview (persisted measurements cut over with Neon feature flag). */
export async function POST(request: Request) {
  try {
    const session = await requireSession();
    if (session instanceof Response) return session;
    const body: unknown = await request.json();
    const input = yieldInputSchema.parse(body);
    const preview = rendimientoService.preview(
      input.grossQty,
      input.usableQty,
      input.purchaseCost,
    );
    return ok({ input, preview });
  } catch (error) {
    return fromUnknown(error);
  }
}

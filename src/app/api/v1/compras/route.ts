import { fromUnknown, ok } from "@/lib/api/respond";
import { requireSession } from "@/lib/api/require-session";
import { purchaseInputSchema } from "@/types";

/** Validates cloud purchase payloads; Neon persistence enables with NEXT_PUBLIC_CLOUD_COMPRAS. */
export async function POST(request: Request) {
  try {
    const session = await requireSession();
    if (session instanceof Response) return session;
    const body: unknown = await request.json();
    const input = purchaseInputSchema.parse(body);
    return ok({ accepted: true, input });
  } catch (error) {
    return fromUnknown(error);
  }
}

import { fromUnknown, ok } from "@/lib/api/respond";
import { requireSession } from "@/lib/api/require-session";
import { laborInputSchema } from "@/types";

/** Validates cloud labor payloads; Neon persistence enables with NEXT_PUBLIC_CLOUD_MANO_OBRA. */
export async function POST(request: Request) {
  try {
    const session = await requireSession();
    if (session instanceof Response) return session;
    const body: unknown = await request.json();
    const input = laborInputSchema.parse(body);
    return ok({ accepted: true, input });
  } catch (error) {
    return fromUnknown(error);
  }
}

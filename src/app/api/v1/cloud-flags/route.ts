import { ok } from "@/lib/api/respond";
import { cloudFlagsSnapshot } from "@/lib/cloud/feature-flags";

/** Exposes which features write via Endpoint→Neon. */
export async function GET() {
  return ok(cloudFlagsSnapshot());
}

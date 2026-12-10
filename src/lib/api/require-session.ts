import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { fail } from "@/lib/api/respond";

export type SessionContext = {
  userId: string;
  organizationId: string | null;
};

/**
 * Better Auth session for /api/v1 routes.
 * Returns a NextResponse on failure so callers can `return` it.
 */
export async function requireSession(): Promise<SessionContext | Response> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) {
    return fail("No autenticado", 401);
  }
  const sessionRecord = session.session as { activeOrganizationId?: string | null };
  const organizationId =
    typeof sessionRecord.activeOrganizationId === "string"
      ? sessionRecord.activeOrganizationId
      : null;
  return { userId: session.user.id, organizationId };
}

export function requireOrg(ctx: SessionContext): string | Response {
  if (!ctx.organizationId) {
    return fail("Selecciona un negocio (organización) activo", 403);
  }
  return ctx.organizationId;
}

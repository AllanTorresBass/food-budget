import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { logger } from "@/lib/logger";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ data }, { status });
}

export function created<T>(data: T) {
  return ok(data, 201);
}

export function fail(error: string, status = 400, details?: unknown) {
  return NextResponse.json(
    details === undefined ? { error } : { error, details },
    { status },
  );
}

export function fromUnknown(error: unknown, fallback = "Error inesperado") {
  if (error instanceof ZodError) {
    return fail("Validación fallida", 400, error.flatten());
  }
  if (error instanceof Error) {
    const message = error.message;
    if (message.includes("DATABASE_URL") || message.includes("auth")) {
      logger.warn("API dependency missing", { message });
      return fail(message, 503);
    }
    return fail(message, 400);
  }
  logger.error(fallback, { error: String(error) });
  return fail(fallback, 500);
}

import type { ZodType } from "zod";
import { AppError, errorResponse } from "./errors";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/** Basic CSRF defence: a browser-sent Origin must match the Host on state-changing requests. */
function assertSameOrigin(request: Request) {
  if (SAFE_METHODS.has(request.method)) return;
  const origin = request.headers.get("origin");
  if (!origin) return; // non-browser clients
  const host = request.headers.get("host");
  let originHost: string | null = null;
  try {
    originHost = new URL(origin).host;
  } catch {
    originHost = null;
  }
  if (!host || originHost !== host) {
    throw new AppError("FORBIDDEN", "Cross-origin request blocked");
  }
}

type Handler<Ctx> = (request: Request, context: Ctx) => Promise<Response>;

/** Wrap a route handler: same-origin check + uniform error responses. */
export function apiRoute<Ctx = unknown>(handler: Handler<Ctx>) {
  return async (request: Request, context: Ctx): Promise<Response> => {
    try {
      assertSameOrigin(request);
      return await handler(request, context);
    } catch (error) {
      return errorResponse(error);
    }
  };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Validate an id taken from the URL. Anything that is not a UUID is simply "not found". */
export function parseUuid(value: string): string {
  if (!UUID.test(value)) throw new AppError("NOT_FOUND", "Not found");
  return value;
}

/** Parse and validate a JSON request body. */
export async function parseJson<T>(request: Request, schema: ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new AppError("VALIDATION", "Request body must be valid JSON");
  }
  return schema.parse(body);
}

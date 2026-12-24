import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(
    statusCode: number,
    code: string,
    message: string,
    details?: unknown
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function okResponse<T>(data: T, status: number = 200): NextResponse {
  return NextResponse.json({ data }, { status });
}

export function errorResponse(
  status: number,
  code: string,
  message: string,
  details?: unknown
): NextResponse {
  return NextResponse.json(
    {
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {}),
      },
    },
    { status }
  );
}

export function handleApiError(error: unknown): NextResponse {
  if (error instanceof AppError) {
    return errorResponse(error.statusCode, error.code, error.message, error.details);
  }

  if (error instanceof ZodError) {
    return errorResponse(
      400,
      "VALIDATION_ERROR",
      "Input tidak valid.",
      error.flatten()
    );
  }

  if (error instanceof SyntaxError) {
    return errorResponse(400, "INVALID_JSON", "Body JSON tidak valid.");
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return errorResponse(
        409,
        "CONFLICT",
        "Data yang sama sudah ada di sistem."
      );
    }
    if (error.code === "P2025") {
      return errorResponse(404, "NOT_FOUND", "Data tidak ditemukan.");
    }
    if (error.code === "P2003") {
      return errorResponse(
        409,
        "RELATION_CONFLICT",
        "Data masih terkait dengan transaksi atau entitas lain."
      );
    }
  }

  console.error("[API Error]", error);
  return errorResponse(
    500,
    "INTERNAL_ERROR",
    "Terjadi kesalahan internal pada server."
  );
}

export function assertSameOrigin(request: Request): void {
  const originHeader = request.headers.get("origin");
  if (!originHeader) {
    // Non-browser clients (e.g., curl/server scripts) typically omit Origin
    return;
  }

  const hostHeader =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!hostHeader) {
    return;
  }

  let originHost: string;
  try {
    originHost = new URL(originHeader).host;
  } catch {
    throw new AppError(403, "INVALID_ORIGIN", "Header Origin tidak valid.");
  }

  if (originHost !== hostHeader) {
    throw new AppError(
      403,
      "CSRF_FORBIDDEN",
      "Permintaan lintas origin ditolak."
    );
  }
}

const MAX_BODY_BYTES = 64 * 1024;

export async function parseJsonBody(request: Request): Promise<unknown> {
  const tooLarge = new AppError(
    413,
    "PAYLOAD_TOO_LARGE",
    "Ukuran data terlalu besar."
  );
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    throw tooLarge;
  }
  const text = await request.text();
  if (Buffer.byteLength(text) > MAX_BODY_BYTES) {
    throw tooLarge;
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new AppError(400, "INVALID_JSON", "Body JSON tidak valid.");
  }
}

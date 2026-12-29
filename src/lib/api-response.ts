import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";

const DEFAULT_MAX_JSON_BYTES = 64 * 1024; // 64 KB cap to mitigate oversized payload / Zod memory exhaustion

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
  details?: unknown,
  extraHeaders?: Record<string, string>
): NextResponse {
  return NextResponse.json(
    {
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {}),
      },
    },
    { status, headers: extraHeaders }
  );
}

export function handleApiError(error: unknown): NextResponse {
  if (error instanceof AppError) {
    let extraHeaders: Record<string, string> | undefined;
    if (
      error.statusCode === 429 &&
      typeof error.details === "object" &&
      error.details !== null &&
      "retryAfterSeconds" in error.details &&
      typeof error.details.retryAfterSeconds === "number"
    ) {
      extraHeaders = {
        "Retry-After": String(error.details.retryAfterSeconds),
      };
    }
    return errorResponse(
      error.statusCode,
      error.code,
      error.message,
      error.details,
      extraHeaders
    );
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
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site") {
    throw new AppError(
      403,
      "CSRF_FORBIDDEN",
      "Permintaan lintas situs ditolak."
    );
  }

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

export async function parseJsonBody(
  request: Request,
  maxBytes: number = DEFAULT_MAX_JSON_BYTES
): Promise<unknown> {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number.parseInt(contentLengthHeader, 10);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      throw new AppError(
        413,
        "PAYLOAD_TOO_LARGE",
        "Ukuran data permintaan melebihi batas maksimum."
      );
    }
  }

  const rawText = await request.text();
  if (rawText.length > maxBytes) {
    throw new AppError(
      413,
      "PAYLOAD_TOO_LARGE",
      "Ukuran data permintaan melebihi batas maksimum."
    );
  }

  try {
    return JSON.parse(rawText) as unknown;
  } catch {
    throw new AppError(400, "INVALID_JSON", "Body JSON tidak valid.");
  }
}

/**
 * Strips ASCII control characters (except standard tab/space) to keep form inputs
 * safe for rendering, printing, and database storage.
 */
export function hasUnsafeControlChars(value: string): boolean {
  return /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(value);
}

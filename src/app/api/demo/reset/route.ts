import { handleApiError } from "@/lib/api-error";
import { resetDemoBoard } from "@/lib/board-service";
import { getOrCreateRequestId } from "@/lib/logger";
import { jsonResponse, problemResponse } from "@/lib/problem-details";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import type { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest): Promise<NextResponse> {
  const requestId = getOrCreateRequestId(req.headers);
  const ip = extractClientIp(req);
  const rate = checkRateLimit(`demo-reset:${ip}`, 5, 60_000);
  if (!rate.allowed) {
    const res = problemResponse({
      status: 429,
      title: "Too Many Requests",
      detail: "Límite de reinicios de demo alcanzado. Espera unos segundos.",
      instance: "/api/demo/reset",
      requestId,
    });
    res.headers.set("Retry-After", String(rate.retryAfterSeconds));
    return res;
  }

  try {
    const payload = await resetDemoBoard();
    return jsonResponse(payload, requestId);
  } catch (err) {
    return handleApiError(err, req);
  }
}

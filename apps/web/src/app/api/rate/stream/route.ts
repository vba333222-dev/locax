import { NextResponse } from "next/server";
import { allow, clientKey, getRateMode, openStream, WORKER_URL } from "@/lib/rate-server";

export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };

export async function GET(req: Request) {
  if (getRateMode() !== "live") return NextResponse.json({ error: "not_found" }, { status: 404, headers: NO_STORE });
  const key = clientKey(req);
  if (!allow(key, 20)) return NextResponse.json({ error: "rate_limited" }, { status: 429, headers: { ...NO_STORE, "retry-after": "30" } });
  const release = openStream(key);
  if (!release) return NextResponse.json({ error: "too_many_streams" }, { status: 429, headers: NO_STORE });

  const upstreamAbort = new AbortController();
  req.signal.addEventListener("abort", () => upstreamAbort.abort());

  let upstream: Response;
  try {
    upstream = await fetch(`${WORKER_URL}/v1/rate/stream`, { signal: upstreamAbort.signal, cache: "no-store", headers: { accept: "text/event-stream" } });
    if (!upstream.ok || !upstream.body) throw new Error(`worker ${upstream.status}`);
  } catch {
    release();
    // The client falls back to polling /api/rate.
    return NextResponse.json({ error: "upstream_unavailable" }, { status: 502, headers: NO_STORE });
  }

  const reader = upstream.body.getReader();
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { value, done } = await reader.read();
        if (done) {
          release();
          controller.close();
        } else controller.enqueue(value);
      } catch {
        release();
        controller.close();
      }
    },
    cancel() {
      release();
      upstreamAbort.abort();
    },
  });
  return new Response(body, {
    headers: { "content-type": "text/event-stream; charset=utf-8", connection: "keep-alive", "x-accel-buffering": "no", ...NO_STORE },
  });
}

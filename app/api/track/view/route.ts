import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/track/view  body: { productId }
 * Counts a product page view for the analytics dashboard. The browser sends it
 * once per product per visit; obvious bots are ignored.
 */

const isId = (v: unknown): v is string => typeof v === "string" && /^[a-zA-Z0-9_.-]{1,128}$/.test(v);
const BOT_RE = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|headless|lighthouse/i;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const productId = body?.productId;
  if (!isId(productId) || productId.startsWith("drafts.")) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (BOT_RE.test(req.headers.get("user-agent") ?? "")) return NextResponse.json({ ok: true });

  // Count by calendar day in Malawi (UTC+2)
  const now = new Date(Date.now() + 2 * 3600 * 1000);
  const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

  try {
    const prisma = (await import("@/lib/prisma")).default;
    await prisma.productView.upsert({
      where: { productId_day: { productId, day } },
      create: { productId, day, views: 1 },
      update: { views: { increment: 1 } },
    });
  } catch (err) {
    // Never break the product page over analytics
    console.warn("📈 View not recorded:", err instanceof Error ? err.message : err);
  }
  return NextResponse.json({ ok: true });
}

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { backendClient } from "@/sanity/lib/backendClient";
import { RECEIVABLE_STATUSES } from "@/lib/reviewRules";

/**
 * POST /api/orders/received  body: { orderId }
 * The signed-in customer confirms their order arrived. The order becomes
 * "delivered", which unlocks reviews for the products in it.
 */

const isId = (v: unknown): v is string => typeof v === "string" && /^[a-zA-Z0-9_.-]{1,128}$/.test(v);

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Please sign in." }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const orderId = body?.orderId;
  if (!isId(orderId)) return NextResponse.json({ error: "Invalid order." }, { status: 400 });

  const live = backendClient.withConfig({ useCdn: false });
  // Only the customer's own order counts; anyone else's looks like "not found"
  const order = await live.fetch<{ _id: string; _rev: string; orderNumber?: string; status?: string } | null>(
    `*[_type == "order" && _id == $id && clerkUserId == $uid][0]{ _id, _rev, orderNumber, status }`,
    { id: orderId, uid: userId }
  );
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  if (order.status === "delivered") return NextResponse.json({ ok: true, status: "delivered" });
  if (!RECEIVABLE_STATUSES.includes(order.status ?? "")) {
    return NextResponse.json(
      { error: "This order can't be marked as received until its payment is confirmed." },
      { status: 409 }
    );
  }

  try {
    await live
      .patch(order._id)
      .ifRevisionId(order._rev)
      .set({ status: "delivered", receivedAt: new Date().toISOString() })
      .commit();
  } catch (err) {
    console.error("📦 Could not mark order as received:", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }

  // Keep the Postgres copy in step (best effort: Sanity is what the site reads)
  if (order.orderNumber) {
    try {
      const prisma = (await import("@/lib/prisma")).default;
      await prisma.order.updateMany({ where: { orderNumber: order.orderNumber }, data: { status: "delivered" } });
    } catch (err) {
      console.warn("📦 Postgres status not updated:", err);
    }
  }

  return NextResponse.json({ ok: true, status: "delivered" });
}

import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { backendClient } from "@/sanity/lib/backendClient";
import {
  displayName,
  findPurchase,
  getOwnReview,
  hasUndeliveredPurchase,
  recomputeProductRating,
  reviewDocId,
} from "@/lib/reviews";

/**
 * GET  /api/reviews?productId=…  → can the signed-in customer review this product?
 *   Reviews open once the order is delivered (the customer taps "I've received my order").
 * POST /api/reviews               → create or update the customer's review
 *   body: { productId, rating (1–5), title?, comment }
 */

const isId = (v: unknown): v is string => typeof v === "string" && /^[a-zA-Z0-9_.-]{1,128}$/.test(v);

export async function GET(req: NextRequest) {
  const productId = req.nextUrl.searchParams.get("productId");
  if (!isId(productId)) return NextResponse.json({ error: "Invalid product" }, { status: 400 });

  const { userId } = await auth();
  if (!userId) return NextResponse.json({ signedIn: false, canReview: false });

  const [purchase, existing] = await Promise.all([findPurchase(userId, productId), getOwnReview(userId, productId)]);
  return NextResponse.json({
    signedIn: true,
    canReview: Boolean(purchase),
    // Bought it but hasn't marked the order as received yet
    awaitingDelivery: !purchase && !existing ? await hasUndeliveredPurchase(userId, productId) : false,
    existing: existing ?? null,
  });
}

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Please sign in to leave a review." }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const productId = body.productId;
  const rating = Number(body.rating);
  const title = String(body.title ?? "").replace(/\s+/g, " ").trim().slice(0, 100);
  const comment = String(body.comment ?? "").trim().slice(0, 2000);

  if (!isId(productId)) return NextResponse.json({ error: "Invalid product." }, { status: 400 });
  if (!Number.isInteger(rating) || rating < 1 || rating > 5)
    return NextResponse.json({ error: "Please choose a rating from 1 to 5 stars." }, { status: 400 });
  if (comment.length < 10)
    return NextResponse.json({ error: "Please write at least a sentence about the product (10+ characters)." }, { status: 400 });

  const [purchase, existing] = await Promise.all([findPurchase(userId, productId), getOwnReview(userId, productId)]);
  // New reviews need a delivered order; a customer can always edit a review they already wrote
  if (!purchase && !existing) {
    return NextResponse.json(
      { error: "You can review this product once your order has arrived and you've marked it as received." },
      { status: 403 }
    );
  }

  const user = await currentUser();
  const now = new Date().toISOString();
  const id = reviewDocId(productId, userId);

  try {
    await backendClient.createOrReplace({
      _id: id,
      _type: "review",
      product: { _type: "reference", _ref: productId },
      rating,
      title,
      comment,
      // Keep a review hidden by the store hidden, even when the customer edits it
      status: existing?.status === "hidden" ? "hidden" : "published",
      authorName: displayName(user?.firstName, user?.lastName),
      clerkUserId: userId,
      orderNumber: purchase?.orderNumber ?? existing?.orderNumber,
      verifiedPurchase: true,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    });
    const stats = await recomputeProductRating(productId);
    return NextResponse.json({ ok: true, updated: Boolean(existing), stats });
  } catch (err) {
    console.error("⭐ Failed to save review:", err);
    return NextResponse.json({ error: "Your review couldn't be saved. Please try again." }, { status: 500 });
  }
}

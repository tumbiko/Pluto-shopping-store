/**
 * Product reviews (server side only: uses the Sanity write client).
 *
 * - Only customers with a paid order containing the product may review it.
 * - One review per customer per product (deterministic document id), so
 *   submitting again edits the existing review.
 * - Each product stores ratingAverage / ratingCount so product cards can show
 *   stars without extra queries; they're recalculated on every review write and
 *   corrected whenever the product page sees they're out of date (e.g. after a
 *   review is hidden in Sanity Studio).
 */
import { backendClient } from "@/sanity/lib/backendClient";
import { RECEIVABLE_STATUSES, REVIEWABLE_STATUSES } from "@/lib/reviewRules";

// Uncached reads: eligibility must see an order the moment it is marked received,
// and a new rating must count the review that was just saved
const liveClient = backendClient.withConfig({ useCdn: false });

export interface PublicReview {
  _id: string;
  rating: number;
  title?: string;
  comment?: string;
  authorName?: string;
  verifiedPurchase?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReviewStats {
  average: number;
  count: number;
  /** Number of reviews for 5, 4, 3, 2 and 1 stars */
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

/** Sanity ids allow letters, digits, "_", "-" and "." */
export const reviewDocId = (productId: string, userId: string) =>
  `review-${productId}-${userId}`.replace(/[^a-zA-Z0-9_.-]/g, "_");

/** "Vitumbiko Shaba" → "Vitumbiko S." */
export function displayName(first?: string | null, last?: string | null): string {
  const f = (first || "").trim();
  const l = (last || "").trim();
  if (!f && !l) return "Pluto customer";
  return l ? `${f || l} ${f ? `${l[0].toUpperCase()}.` : ""}`.trim() : f;
}

function computeStats(ratings: number[]): ReviewStats {
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as ReviewStats["distribution"];
  for (const r of ratings) {
    const k = Math.min(5, Math.max(1, Math.round(r))) as 1 | 2 | 3 | 4 | 5;
    distribution[k]++;
  }
  const count = ratings.length;
  const average = count ? Math.round((ratings.reduce((a, b) => a + b, 0) / count) * 10) / 10 : 0;
  return { average, count, distribution };
}

/** Published reviews for a product (newest first) plus summary stats */
export async function getProductReviews(productId: string): Promise<{ reviews: PublicReview[]; stats: ReviewStats }> {
  const data = await backendClient.fetch<{
    reviews: PublicReview[];
    product: { ratingAverage?: number; ratingCount?: number } | null;
  }>(
    `{
      "reviews": *[_type == "review" && product._ref == $pid && status == "published"] | order(createdAt desc) {
        _id, rating, title, comment, authorName, verifiedPurchase, createdAt, updatedAt
      },
      "product": *[_type == "product" && _id == $pid][0]{ ratingAverage, ratingCount }
    }`,
    { pid: productId }
  );
  const reviews = data?.reviews ?? [];
  const stats = computeStats(reviews.map((r) => Number(r.rating) || 0).filter((r) => r > 0));

  // Self-heal the stored summary if it's out of date
  const stored = data?.product;
  if (stored && ((stored.ratingCount ?? 0) !== stats.count || (stored.ratingAverage ?? 0) !== stats.average)) {
    await backendClient
      .patch(productId)
      .set({ ratingAverage: stats.average, ratingCount: stats.count })
      .commit()
      .catch((err) => console.error("⭐ Failed to update product rating summary:", err));
  }

  return { reviews, stats };
}

/** Recalculate and store a product's rating summary */
export async function recomputeProductRating(productId: string): Promise<ReviewStats> {
  const ratings = await liveClient.fetch<number[]>(
    `*[_type == "review" && product._ref == $pid && status == "published"].rating`,
    { pid: productId }
  );
  const stats = computeStats((ratings ?? []).map(Number).filter((r) => r > 0));
  await backendClient.patch(productId).set({ ratingAverage: stats.average, ratingCount: stats.count }).commit();
  return stats;
}

/** Most recent delivered order in which this customer bought the product, or null */
export async function findPurchase(userId: string, productId: string): Promise<{ orderNumber: string } | null> {
  return liveClient.fetch<{ orderNumber: string } | null>(
    `*[_type == "order" && clerkUserId == $uid && status in $statuses && $pid in products[].product._ref]
      | order(orderDate desc)[0]{ orderNumber }`,
    { uid: userId, pid: productId, statuses: REVIEWABLE_STATUSES }
  );
}

/** True when the customer has paid for the product but hasn't confirmed receiving it yet */
export async function hasUndeliveredPurchase(userId: string, productId: string): Promise<boolean> {
  const count = await liveClient.fetch<number>(
    `count(*[_type == "order" && clerkUserId == $uid && status in $statuses && $pid in products[].product._ref])`,
    { uid: userId, pid: productId, statuses: RECEIVABLE_STATUSES }
  );
  return count > 0;
}

/** The customer's own review of a product, if any (any status) */
export async function getOwnReview(userId: string, productId: string) {
  return liveClient.fetch<(PublicReview & { status?: string; orderNumber?: string }) | null>(
    `*[_id == $id][0]{ _id, rating, title, comment, status, orderNumber, createdAt, updatedAt }`,
    { id: reviewDocId(productId, userId) }
  );
}

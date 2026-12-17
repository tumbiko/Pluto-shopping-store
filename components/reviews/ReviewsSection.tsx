"use client";

import { useState } from "react";
import { BadgeCheck } from "lucide-react";
import StarRating from "./StarRating";
import WriteReview from "./WriteReview";
import type { PublicReview, ReviewStats } from "@/lib/reviews";

const PAGE_SIZE = 8;

const formatDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";

/** Rating summary, star breakdown, write-a-review panel and the review list */
export default function ReviewsSection({
  productId,
  reviews,
  stats,
}: {
  productId: string;
  reviews: PublicReview[];
  stats: ReviewStats;
}) {
  const [shown, setShown] = useState(PAGE_SIZE);

  return (
    <div id="reviews" className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)] scroll-mt-24">
      {/* Summary */}
      <div className="lg:sticky lg:top-24 self-start rounded-xl border border-gray-200 dark:border-gray-800 p-5">
        {stats.count > 0 ? (
          <>
            <div className="flex items-end gap-3">
              <span className="text-4xl font-bold text-gray-900 dark:text-white">{stats.average.toFixed(1)}</span>
              <div className="pb-1">
                <StarRating value={stats.average} size={18} />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Based on {stats.count} review{stats.count === 1 ? "" : "s"}
                </p>
              </div>
            </div>
            <ul className="mt-4 space-y-1.5" aria-label="Rating breakdown">
              {([5, 4, 3, 2, 1] as const).map((star) => {
                const n = stats.distribution[star];
                const pct = stats.count ? Math.round((n / stats.count) * 100) : 0;
                return (
                  <li key={star} className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                    <span className="w-10 shrink-0">{star} star</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                      <span className="block h-full rounded-full bg-amber-400" style={{ width: `${pct}%` }} />
                    </span>
                    <span className="w-8 shrink-0 text-right" aria-label={`${n} reviews`}>
                      {pct}%
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <>
            <StarRating value={0} size={18} />
            <p className="mt-2 font-semibold text-gray-900 dark:text-white">No reviews yet</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">Bought this product? Be the first to review it.</p>
          </>
        )}
        <p className="mt-4 flex items-start gap-1.5 text-xs text-gray-500 dark:text-gray-400">
          <BadgeCheck className="h-4 w-4 shrink-0 text-green-600 dark:text-green-400" aria-hidden="true" />
          All reviews are from customers who bought this product from us.
        </p>
      </div>

      {/* Write + list */}
      <div className="min-w-0 space-y-6">
        <WriteReview productId={productId} />

        {reviews.length > 0 && (
          <ul className="divide-y divide-gray-200 dark:divide-gray-800">
            {reviews.slice(0, shown).map((r) => (
              <li key={r._id} className="py-5 first:pt-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <StarRating value={r.rating} size={15} />
                  {r.title && <h4 className="font-semibold text-gray-900 dark:text-white">{r.title}</h4>}
                </div>
                {r.comment && (
                  <p className="mt-2 text-sm leading-6 text-gray-700 dark:text-gray-300 whitespace-pre-line break-words">
                    {r.comment}
                  </p>
                )}
                <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                  <span className="font-medium text-gray-700 dark:text-gray-300">{r.authorName || "Pluto customer"}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDate(r.createdAt)}</span>
                  {r.verifiedPurchase && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 dark:bg-green-950/30 px-2 py-0.5 font-medium text-green-700 dark:text-green-400">
                      <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      Verified purchase
                    </span>
                  )}
                </p>
              </li>
            ))}
          </ul>
        )}

        {reviews.length > shown && (
          <button
            type="button"
            onClick={() => setShown((s) => s + PAGE_SIZE)}
            className="w-full rounded-full border border-gray-300 dark:border-gray-700 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:border-shop-dark-yellow transition-colors"
          >
            Show more reviews ({reviews.length - shown} more)
          </button>
        )}
      </div>
    </div>
  );
}

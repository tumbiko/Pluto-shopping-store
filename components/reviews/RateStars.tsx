"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export const RATING_LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

/**
 * Five tappable stars. Each opens the product's review form with that rating
 * already chosen (/product/slug?rate=N#write-review).
 */
export default function RateStars({ slug, name, size = 22 }: { slug: string; name: string; size?: number }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-2" onMouseLeave={() => setHover(0)}>
      <div className="flex" role="group" aria-label={`Rate ${name}`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Link
            key={n}
            href={`/product/${slug}?rate=${n}#write-review`}
            aria-label={`${n} star${n > 1 ? "s" : ""}: ${RATING_LABELS[n]}`}
            onMouseEnter={() => setHover(n)}
            onFocus={() => setHover(n)}
            className={cn(
              "p-0.5 transition-transform hover:scale-110 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-shop-dark-yellow",
              n <= hover ? "text-amber-400" : "text-gray-300 dark:text-gray-600"
            )}
          >
            <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
            </svg>
          </Link>
        ))}
      </div>
      <span className="text-xs text-gray-500 dark:text-gray-400">{RATING_LABELS[hover]}</span>
    </div>
  );
}

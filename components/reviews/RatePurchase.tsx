"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface Item {
  productId: string;
  name: string;
  slug: string;
  image: string | null;
  reviewed: boolean;
}

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

/**
 * "How was your purchase?" card shown after payment is confirmed. Tapping a
 * star opens the product's review form with that rating already chosen.
 */
export default function RatePurchase({ orderNumber }: { orderNumber: string }) {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/reviews/order?orderNumber=${encodeURIComponent(orderNumber)}`)
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => !cancelled && setItems(Array.isArray(d.items) ? d.items : []))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [orderNumber]);

  if (!items.length) return null;

  return (
    <div className="rounded-2xl border border-amber-200 dark:border-amber-900/40 bg-amber-50/60 dark:bg-amber-950/10 p-5 text-left">
      <p className="font-semibold text-gray-900 dark:text-white">How was your purchase?</p>
      <p className="mt-0.5 text-sm text-gray-600 dark:text-gray-400">
        Tap the stars to rate {items.length > 1 ? "each item" : "it"} and help other shoppers.
      </p>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item.productId} className="flex items-center gap-3">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white dark:bg-gray-800">
              {item.image && <Image src={item.image} alt="" width={48} height={48} className="h-full w-full object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-gray-900 dark:text-white">{item.name}</p>
              {item.reviewed ? (
                <Link
                  href={`/product/${item.slug}#write-review`}
                  className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-green-700 dark:text-green-400 hover:underline"
                >
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" /> Reviewed · edit
                </Link>
              ) : (
                <StarLinks slug={item.slug} name={item.name} />
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StarLinks({ slug, name }: { slug: string; name: string }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="mt-0.5 flex items-center gap-2" onMouseLeave={() => setHover(0)}>
      <div className="flex" role="group" aria-label={`Rate ${name}`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Link
            key={n}
            href={`/product/${slug}?rate=${n}#write-review`}
            aria-label={`${n} star${n > 1 ? "s" : ""}: ${LABELS[n]}`}
            onMouseEnter={() => setHover(n)}
            onFocus={() => setHover(n)}
            className={cn(
              "p-0.5 transition-transform hover:scale-110 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-shop-dark-yellow",
              n <= hover ? "text-amber-400" : "text-gray-300 dark:text-gray-600"
            )}
          >
            <svg width="22" height="22" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
            </svg>
          </Link>
        ))}
      </div>
      <span className="text-xs text-gray-500 dark:text-gray-400">{LABELS[hover]}</span>
    </div>
  );
}

"use client";

import { useState } from "react";
import type { Bucket } from "@/lib/analytics";

type Metric = "revenue" | "views";

const fmt = (metric: Metric, v: number) =>
  metric === "revenue" ? `MWK ${Math.round(v).toLocaleString("en-US")}` : v.toLocaleString("en-US");

const compact = (v: number) => {
  const n =
    v >= 1_000_000 ? `${+(v / 1_000_000).toFixed(1)}M` : v >= 1000 ? `${+(v / 1000).toFixed(1)}k` : `${Math.round(v)}`;
  return n;
};

/** Round a maximum up to a tidy axis value (1, 2, 2.5, 5 × 10ⁿ) */
function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  return ([1, 2, 2.5, 5, 10].find((m) => m * p >= v) ?? 10) * p;
}

/**
 * Column chart (one series) with a hover/focus tooltip and a few x labels.
 * Columns are thin, rounded at the data end, with a 2px gap between them.
 */
export default function ColumnChart({ buckets, metric, title }: { buckets: Bucket[]; metric: Metric; title: string }) {
  const [active, setActive] = useState<number | null>(null);
  const values = buckets.map((b) => b[metric]);
  const max = niceMax(Math.max(0, ...values));
  const ticks = [1, 0.5, 0];
  // About four date labels, so they never collide on a phone
  const labelEvery = Math.max(1, Math.ceil(buckets.length / 4));
  const a = active !== null ? buckets[active] : null;

  return (
    <figure className="m-0">
      <figcaption className="sr-only">{title}</figcaption>
      <div className="flex gap-2">
        {/* y axis */}
        <div className="relative h-52 w-9 shrink-0 text-right text-[11px] text-gray-500 dark:text-gray-400" aria-hidden="true">
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${(1 - t) * 100}%` }}>
              {compact(max * t)}
            </span>
          ))}
        </div>

        <div className="relative min-w-0 flex-1">
          {/* gridlines */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-52" aria-hidden="true">
            {ticks.map((t) => (
              <div
                key={t}
                className={t === 0 ? "absolute inset-x-0 border-t border-gray-300 dark:border-gray-600" : "absolute inset-x-0 border-t border-dashed border-gray-200 dark:border-gray-800"}
                style={{ top: `${(1 - t) * 100}%` }}
              />
            ))}
          </div>

          {/* columns */}
          <div className="relative flex h-52 items-end gap-[2px]" onMouseLeave={() => setActive(null)}>
            {buckets.map((b, i) => {
              const v = b[metric];
              return (
                <button
                  key={b.key}
                  type="button"
                  aria-label={`${b.label}: ${fmt(metric, v)}${metric === "revenue" ? `, ${b.orders} order${b.orders === 1 ? "" : "s"}` : ""}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className="group relative flex h-full min-w-0 flex-1 items-end justify-center focus:outline-none"
                >
                  <span
                    className={
                      "block w-full max-w-6 rounded-t-[4px] transition-colors " +
                      (active === i ? "bg-[#1b64be] dark:bg-[#6aabf1]" : "bg-[#257de0] dark:bg-[#338ced]") +
                      " group-focus-visible:ring-2 group-focus-visible:ring-shop-dark-yellow"
                    }
                    style={{ height: v > 0 ? `max(2px, ${(v / max) * 100}%)` : 0 }}
                  />
                </button>
              );
            })}
          </div>

          {/* tooltip */}
          {a && active !== null && (
            <div
              role="status"
              className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#222] px-3 py-2 text-xs shadow-lg"
              style={{ left: `clamp(60px, ${((active + 0.5) / buckets.length) * 100}%, calc(100% - 60px))` }}
            >
              <p className="font-semibold text-gray-900 dark:text-white">{a.label}</p>
              <p className="text-gray-700 dark:text-gray-300">{fmt(metric, a[metric])}</p>
              {metric === "revenue" && (
                <p className="text-gray-500 dark:text-gray-400">
                  {a.orders} paid order{a.orders === 1 ? "" : "s"}
                </p>
              )}
            </div>
          )}

          {/* x labels */}
          <div className="mt-1.5 flex gap-[2px] text-[11px] text-gray-500 dark:text-gray-400" aria-hidden="true">
            {buckets.map((b, i) => (
              <span key={b.key} className="min-w-0 flex-1 overflow-visible whitespace-nowrap text-center">
                {i % labelEvery === 0 ? b.label : ""}
              </span>
            ))}
          </div>
        </div>
      </div>
    </figure>
  );
}

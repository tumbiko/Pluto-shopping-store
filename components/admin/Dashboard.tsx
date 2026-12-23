import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Minus, Star } from "lucide-react";
import ColumnChart from "@/components/admin/ColumnChart";
import { RANGES, type Analytics, type Kpi } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const mwk = (v: number) => `MWK ${Math.round(v).toLocaleString("en-US")}`;
const num = (v: number) => Math.round(v).toLocaleString("en-US");
const pct = (v: number) => `${(v * 100).toFixed(v > 0 && v < 0.1 ? 1 : 0)}%`;
const statusLabel = (s: string) => s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

const card = "min-w-0 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1a1a1a] p-5";

/** The admin analytics dashboard (server component: all data arrives as props) */
export default function Dashboard({ data }: { data: Analytics }) {
  const { kpis } = data;
  const compareLabel = data.range === "all" ? null : `vs previous ${data.rangeLabel.toLowerCase()}`;

  return (
    <div className="space-y-6">
      {/* Range filter */}
      <nav aria-label="Date range" className="flex flex-wrap gap-2">
        {RANGES.map((r) => (
          <Link
            key={r.key}
            href={`/admin?range=${r.key}`}
            aria-current={r.key === data.range ? "page" : undefined}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm transition-colors",
              r.key === data.range
                ? "border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900 font-semibold"
                : "border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5"
            )}
          >
            {r.label}
          </Link>
        ))}
      </nav>

      {/* KPI tiles */}
      <section aria-label="Key figures" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <KpiTile label="Revenue" kpi={kpis.revenue} display={mwk(kpis.revenue.value)} compare={compareLabel} />
        <KpiTile label="Paid orders" kpi={kpis.orders} display={num(kpis.orders.value)} compare={compareLabel} />
        <KpiTile label="Average order value" kpi={kpis.aov} display={mwk(kpis.aov.value)} compare={compareLabel} />
        <KpiTile label="Items sold" kpi={kpis.units} display={num(kpis.units.value)} compare={compareLabel} />
        <KpiTile label="Customers" kpi={kpis.customers} display={num(kpis.customers.value)} compare={compareLabel} />
        <KpiTile
          label="Product views"
          kpi={kpis.views}
          display={data.viewsAvailable ? num(kpis.views.value) : "—"}
          compare={data.viewsAvailable ? compareLabel : null}
          note={data.viewsAvailable ? undefined : "View tracking isn't switched on yet"}
        />
        <KpiTile
          label="Checkout completion"
          kpi={kpis.checkoutCompletion}
          display={pct(kpis.checkoutCompletion.value)}
          compare={compareLabel}
          note="Paid orders out of all checkouts started"
          points
        />
        <div className={card}>
          <p className="text-sm text-gray-500 dark:text-gray-400">Customer rating</p>
          <p className="mt-1 flex items-center gap-1.5 text-2xl font-bold text-gray-900 dark:text-white">
            {data.reviews.count ? data.reviews.average.toFixed(1) : "—"}
            <Star className="h-5 w-5 fill-amber-400 text-amber-400" aria-hidden="true" />
          </p>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {num(data.reviews.count)} review{data.reviews.count === 1 ? "" : "s"} in total · {num(data.reviews.inRange)} in this
            period
          </p>
        </div>
      </section>

      {/* Revenue over time */}
      <section className={card} aria-labelledby="rev-title">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="rev-title" className="font-semibold text-gray-900 dark:text-white">
            Revenue by {data.bucketUnit} <span className="font-normal text-gray-500 dark:text-gray-400">(MWK)</span>
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Paid orders only</p>
        </div>
        <ColumnChart buckets={data.buckets} metric="revenue" title={`Revenue by ${data.bucketUnit}`} />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={card} aria-labelledby="best-title">
          <h2 id="best-title" className="mb-4 font-semibold text-gray-900 dark:text-white">
            Best-selling products
          </h2>
          <ProductBars
            rows={data.bestSellers.map((p) => ({ ...p, value: p.units, primary: `${num(p.units)} sold`, secondary: mwk(p.revenue) }))}
            empty="No paid orders in this period yet."
          />
        </section>

        <section className={card} aria-labelledby="viewed-title">
          <h2 id="viewed-title" className="mb-4 font-semibold text-gray-900 dark:text-white">
            Most viewed products
          </h2>
          <ProductBars
            rows={data.mostViewed.map((p) => ({
              ...p,
              value: p.views,
              primary: `${num(p.views)} view${p.views === 1 ? "" : "s"}`,
              secondary: p.units ? `${num(p.units)} sold · ${pct(Math.min(1, p.units / p.views))} conversion` : "No sales yet",
            }))}
            empty={
              data.viewsAvailable
                ? "No product views recorded in this period yet. Views are counted from now on."
                : "View tracking isn't switched on yet."
            }
          />
        </section>
      </div>

      {data.viewsAvailable && (
        <section className={card} aria-labelledby="views-title">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="views-title" className="font-semibold text-gray-900 dark:text-white">
              Product views by {data.bucketUnit}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">One view per product per visit</p>
          </div>
          <ColumnChart buckets={data.buckets} metric="views" title={`Product views by ${data.bucketUnit}`} />
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <section className={card} aria-labelledby="cat-title">
          <h2 id="cat-title" className="mb-4 font-semibold text-gray-900 dark:text-white">
            Sales by category
          </h2>
          <SimpleBars
            rows={data.categories.map((c) => ({ label: c.name, value: c.revenue, display: mwk(c.revenue) }))}
            empty="No sales in this period yet."
          />
        </section>

        <section className={card} aria-labelledby="status-title">
          <h2 id="status-title" className="mb-4 font-semibold text-gray-900 dark:text-white">
            Orders by status
          </h2>
          <SimpleBars
            rows={data.statuses.map((s) => ({ label: statusLabel(s.status), value: s.count, display: num(s.count) }))}
            empty="No orders in this period."
          />
        </section>

        <section className={card} aria-labelledby="pay-title">
          <h2 id="pay-title" className="mb-4 font-semibold text-gray-900 dark:text-white">
            Payment methods
          </h2>
          <ProviderSplit providers={data.providers} />
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={card} aria-labelledby="stock-title">
          <h2 id="stock-title" className="mb-1 font-semibold text-gray-900 dark:text-white">
            Low stock
          </h2>
          <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">Products with 5 or fewer left</p>
          {data.lowStock.length ? (
            <ul className="divide-y divide-gray-100 dark:divide-gray-800">
              {data.lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  {p.slug ? (
                    <Link href={`/product/${p.slug}`} className="truncate text-gray-800 dark:text-gray-200 hover:underline">
                      {p.name}
                    </Link>
                  ) : (
                    <span className="truncate text-gray-800 dark:text-gray-200">{p.name}</span>
                  )}
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold",
                      p.stock === 0
                        ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300"
                        : "bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                    )}
                  >
                    <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                    {p.stock === 0 ? "Out of stock" : `${p.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">Every product has more than 5 in stock.</p>
          )}
        </section>

        <section className={card} aria-labelledby="recent-title">
          <h2 id="recent-title" className="mb-4 font-semibold text-gray-900 dark:text-white">
            Latest orders
          </h2>
          {data.recentOrders.length ? (
            <div className="-mx-1 overflow-x-auto">
              <table className="w-full min-w-[420px] text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    <th scope="col" className="px-1 pb-2 font-semibold">Date</th>
                    <th scope="col" className="px-1 pb-2 font-semibold">Customer</th>
                    <th scope="col" className="px-1 pb-2 font-semibold">Status</th>
                    <th scope="col" className="px-1 pb-2 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {data.recentOrders.map((o) => (
                    <tr key={o.orderNumber} title={o.orderNumber}>
                      <td className="whitespace-nowrap px-1 py-2 text-gray-600 dark:text-gray-400">
                        {new Date(o.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Blantyre" })}
                      </td>
                      <td className="max-w-40 truncate px-1 py-2 text-gray-800 dark:text-gray-200">{o.customer}</td>
                      <td className="px-1 py-2 text-gray-700 dark:text-gray-300">{statusLabel(o.status)}</td>
                      <td className="whitespace-nowrap px-1 py-2 text-right font-medium text-gray-900 dark:text-white">{mwk(o.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">No orders yet.</p>
          )}
          <Link href="/studio" className="mt-3 inline-block text-sm font-medium text-shop-dark-yellow dark:text-shop-golden underline underline-offset-2">
            Manage orders in Studio
          </Link>
        </section>
      </div>
    </div>
  );
}

function KpiTile({
  label,
  kpi,
  display,
  compare,
  note,
  points,
}: {
  label: string;
  kpi: Kpi;
  display: string;
  compare: string | null;
  note?: string;
  /** Show the change in percentage points (for rates) */
  points?: boolean;
}) {
  let delta: React.ReactNode = null;
  if (compare && kpi.previous !== null) {
    const diff = kpi.value - kpi.previous;
    const text = points
      ? `${diff >= 0 ? "+" : ""}${(diff * 100).toFixed(0)} pts`
      : kpi.previous === 0
        ? kpi.value === 0
          ? "No change"
          : "New"
        : `${diff >= 0 ? "+" : ""}${((diff / kpi.previous) * 100).toFixed(0)}%`;
    const Icon = diff > 0 ? ArrowUpRight : diff < 0 ? ArrowDownRight : Minus;
    delta = (
      <p className="mt-1 flex flex-wrap items-center gap-x-1 text-xs text-gray-500 dark:text-gray-400">
        <span
          className={cn(
            "inline-flex items-center font-semibold",
            diff > 0 ? "text-[#006c10] dark:text-[#0aac23]" : diff < 0 ? "text-[#c22f30] dark:text-[#eb6263]" : "text-gray-600 dark:text-gray-300"
          )}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          {text}
        </span>
        {compare}
      </p>
    );
  }
  return (
    <div className={card}>
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      <p className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-gray-900 dark:text-white">{display}</p>
      {delta}
      {note && <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{note}</p>}
    </div>
  );
}

interface ProductRow {
  id: string;
  name: string;
  slug: string | null;
  image: string | null;
  value: number;
  primary: string;
  secondary: string;
}

/** Ranked product list with a thin magnitude bar under each name */
function ProductBars({ rows, empty }: { rows: ProductRow[]; empty: string }) {
  if (!rows.length) return <p className="text-sm text-gray-500 dark:text-gray-400">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ol className="space-y-3">
      {rows.map((r, i) => (
        <li key={r.id} className="flex items-center gap-3" title={`${r.name}: ${r.primary}, ${r.secondary}`}>
          <span className="w-4 shrink-0 text-right text-xs font-semibold text-gray-400">{i + 1}</span>
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-gray-50 dark:bg-gray-800">
            {r.image && <Image src={r.image} alt="" fill sizes="40px" className="object-contain p-0.5" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              {r.slug ? (
                <Link href={`/product/${r.slug}`} className="truncate font-medium text-gray-900 dark:text-white hover:underline">
                  {r.name}
                </Link>
              ) : (
                <span className="truncate font-medium text-gray-900 dark:text-white">{r.name}</span>
              )}
              <span className="shrink-0 font-semibold text-gray-900 dark:text-white">{r.primary}</span>
            </div>
            <div className="mt-1 h-2 rounded-[4px] bg-gray-100 dark:bg-gray-800">
              <div className="h-2 rounded-[4px] bg-[#257de0] dark:bg-[#338ced]" style={{ width: `${(r.value / max) * 100}%` }} />
            </div>
            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{r.secondary}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function SimpleBars({ rows, empty }: { rows: { label: string; value: number; display: string }[]; empty: string }) {
  if (!rows.length) return <p className="text-sm text-gray-500 dark:text-gray-400">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label} title={`${r.label}: ${r.display}`}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate text-gray-700 dark:text-gray-300">{r.label}</span>
            <span className="shrink-0 font-semibold text-gray-900 dark:text-white">{r.display}</span>
          </div>
          <div className="mt-1 h-2 rounded-[4px] bg-gray-100 dark:bg-gray-800">
            <div className="h-2 rounded-[4px] bg-[#257de0] dark:bg-[#338ced]" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Fixed colour per operator, so a colour always means the same operator */
const PROVIDER_COLORS: Record<string, string> = {
  "Airtel Money": "bg-[#257de0] dark:bg-[#338ced]",
  "TNM Mpamba": "bg-[#f47230] dark:bg-[#e76624]",
  "Other / unknown": "bg-[#00b894] dark:bg-[#00a888]",
};

/** Share of paid orders by mobile money operator: one split bar plus a labelled legend */
function ProviderSplit({ providers }: { providers: Analytics["providers"] }) {
  const total = providers.reduce((s, p) => s + p.orders, 0);
  if (!total) return <p className="text-sm text-gray-500 dark:text-gray-400">No paid orders in this period yet.</p>;
  return (
    <div>
      <div className="flex h-3 gap-[2px] overflow-hidden rounded-[4px]" role="img" aria-label={providers.map((p) => `${p.name} ${pct(p.orders / total)}`).join(", ")}>
        {providers.map((p) => (
          <div key={p.name} className={PROVIDER_COLORS[p.name]} style={{ width: `${(p.orders / total) * 100}%` }} />
        ))}
      </div>
      <ul className="mt-4 space-y-2 text-sm">
        {providers.map((p) => (
          <li key={p.name} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
              <span className={cn("h-2.5 w-2.5 rounded-sm", PROVIDER_COLORS[p.name])} aria-hidden="true" />
              {p.name}
            </span>
            <span className="text-right">
              <span className="font-semibold text-gray-900 dark:text-white">{pct(p.orders / total)}</span>
              <span className="text-xs text-gray-500 dark:text-gray-400"> · {num(p.orders)} orders · {mwk(p.revenue)}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

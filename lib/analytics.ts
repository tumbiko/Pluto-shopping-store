import { backendClient } from "@/sanity/lib/backendClient";
import { urlFor } from "@/sanity/lib/image";
import { RECEIVABLE_STATUSES, REVIEWABLE_STATUSES } from "@/lib/reviewRules";

/**
 * Numbers for the admin analytics dashboard. Orders, products and reviews come
 * from Sanity (uncached); product views come from the ProductView table.
 * Days are counted in Malawi time (UTC+2).
 */

export const RANGES = [
  { key: "7", label: "7 days", days: 7 },
  { key: "30", label: "30 days", days: 30 },
  { key: "90", label: "90 days", days: 90 },
  { key: "365", label: "12 months", days: 365 },
  { key: "all", label: "All time", days: null },
] as const;
export type RangeKey = (typeof RANGES)[number]["key"];

/** Orders whose payment went through */
const PAID_STATUSES = [...RECEIVABLE_STATUSES, ...REVIEWABLE_STATUSES];

const TZ_OFFSET_MS = 2 * 3600 * 1000;
const DAY_MS = 24 * 3600 * 1000;
/** Start of the Malawi calendar day containing `t`, as a UTC timestamp */
const dayStart = (t: number) => Math.floor((t + TZ_OFFSET_MS) / DAY_MS) * DAY_MS - TZ_OFFSET_MS;
const dayKey = (t: number) => new Date(t + TZ_OFFSET_MS).toISOString().slice(0, 10);
const monthKey = (t: number) => new Date(t + TZ_OFFSET_MS).toISOString().slice(0, 7);

const live = backendClient.withConfig({ useCdn: false });

interface RawOrder {
  orderNumber: string;
  orderDate?: string;
  createdAt: string;
  status?: string;
  totalPrice?: number;
  charged?: number | string | null;
  provider?: string | null;
  customer?: string | null;
  customerName?: string | null;
  products?: { quantity?: number; p?: RawProduct | null }[] | null;
}

interface RawProduct {
  _id: string;
  name?: string;
  slug?: string;
  price?: number;
  stock?: number;
  image?: Parameters<typeof urlFor>[0] | null;
  categories?: (string | null)[] | null;
}

export interface ProductStat {
  id: string;
  name: string;
  slug: string | null;
  image: string | null;
  units: number;
  revenue: number;
  views: number;
}

export interface Bucket {
  key: string;
  label: string;
  revenue: number;
  orders: number;
  views: number;
}

export interface Kpi {
  value: number;
  previous: number | null;
}

export interface Analytics {
  range: RangeKey;
  rangeLabel: string;
  /** False until the ProductView table exists */
  viewsAvailable: boolean;
  kpis: {
    revenue: Kpi;
    orders: Kpi;
    aov: Kpi;
    units: Kpi;
    customers: Kpi;
    views: Kpi;
    /** Paid orders as a share of all orders started at checkout (0–1) */
    checkoutCompletion: Kpi;
  };
  reviews: { count: number; average: number; inRange: number };
  buckets: Bucket[];
  bucketUnit: "day" | "month";
  bestSellers: ProductStat[];
  mostViewed: ProductStat[];
  categories: { name: string; revenue: number; units: number }[];
  statuses: { status: string; count: number }[];
  providers: { name: string; orders: number; revenue: number }[];
  lowStock: { id: string; name: string; slug: string | null; stock: number }[];
  recentOrders: { orderNumber: string; date: string; customer: string; status: string; amount: number }[];
}

const amountOf = (o: RawOrder) => {
  const charged = Number(o.charged);
  return Number.isFinite(charged) && charged > 0 ? charged : Number(o.totalPrice) || 0;
};
const timeOf = (o: RawOrder) => new Date(o.orderDate || o.createdAt).getTime();
const imageUrl = (img: RawProduct["image"]) => (img ? urlFor(img).width(96).height(96).fit("max").url() : null);

async function loadViews(from: number | null, to: number) {
  try {
    const prisma = (await import("@/lib/prisma")).default;
    const rows = await prisma.productView.findMany({
      where: { day: { ...(from !== null ? { gte: new Date(dayKey(from)) } : {}), lte: new Date(dayKey(to)) } },
      select: { productId: true, day: true, views: true },
    });
    return { available: true, rows: rows.map((r) => ({ ...r, key: r.day.toISOString().slice(0, 10) })) };
  } catch (err) {
    console.warn("📈 Product views unavailable:", err instanceof Error ? err.message.split("\n")[0] : err);
    return { available: false, rows: [] as { productId: string; key: string; views: number }[] };
  }
}

function summarise(orders: RawOrder[], from: number | null, to: number) {
  const inRange = orders.filter((o) => {
    const t = timeOf(o);
    return (from === null || t >= from) && t < to;
  });
  const paid = inRange.filter((o) => PAID_STATUSES.includes(o.status ?? ""));
  const revenue = paid.reduce((s, o) => s + amountOf(o), 0);
  const units = paid.reduce((s, o) => s + (o.products ?? []).reduce((n, l) => n + (Number(l.quantity) || 1), 0), 0);
  const customers = new Set(paid.map((o) => o.customer).filter(Boolean)).size;
  // Orders that reached checkout: paid ones plus those left pending, failed or cancelled
  const started = inRange.length;
  return {
    inRange,
    paid,
    revenue,
    orders: paid.length,
    aov: paid.length ? revenue / paid.length : 0,
    units,
    customers,
    checkoutCompletion: started ? paid.length / started : 0,
  };
}

export async function getAnalytics(rangeParam: string | undefined): Promise<Analytics> {
  const range = (RANGES.find((r) => r.key === rangeParam) ?? RANGES[1]) as (typeof RANGES)[number];
  const now = Date.now();
  const to = dayStart(now) + DAY_MS; // end of today
  const from = range.days === null ? null : to - range.days * DAY_MS;
  const prevFrom = range.days === null ? null : from! - range.days * DAY_MS;

  const [data, views, prevViews] = await Promise.all([
    live.fetch<{
      orders: RawOrder[];
      products: RawProduct[];
      reviews: { rating: number; createdAt?: string }[];
    }>(
      `{
        "orders": *[_type == "order" && !(_id in path("drafts.**"))]{
          orderNumber, orderDate, "createdAt": _createdAt, status, totalPrice,
          "charged": paychangu.amount,
          "provider": coalesce(paychangu.mobileMoneyProvider, paychangu.mobile_money.name),
          "customer": coalesce(clerkUserId, email),
          customerName,
          products[]{ quantity, "p": product->{ _id, name, "slug": slug.current, price, "image": images[0], "categories": categories[]->title } }
        },
        "products": *[_type == "product" && !(_id in path("drafts.**"))]{ _id, name, "slug": slug.current, price, stock, "image": images[0] },
        "reviews": *[_type == "review" && status == "published"]{ rating, createdAt }
      }`
    ),
    loadViews(from, to),
    prevFrom !== null ? loadViews(prevFrom, from! - 1) : Promise.resolve(null),
  ]);

  const orders = data.orders ?? [];
  const cur = summarise(orders, from, to);
  const prev = prevFrom !== null ? summarise(orders, prevFrom, from!) : null;

  const viewTotal = views.rows.reduce((s, r) => s + r.views, 0);
  const prevViewTotal = prevViews ? prevViews.rows.reduce((s, r) => s + r.views, 0) : null;
  const kpi = (value: number, previous: number | null | undefined): Kpi => ({ value, previous: previous ?? null });

  // ---- Time buckets ----
  const firstOrder = orders.length ? Math.min(...orders.map(timeOf)) : now;
  const start = from ?? dayStart(firstOrder);
  const bucketUnit: "day" | "month" = to - start > 92 * DAY_MS ? "month" : "day";
  const buckets = new Map<string, Bucket>();
  if (bucketUnit === "day") {
    for (let t = start; t < to; t += DAY_MS) {
      const key = dayKey(t);
      const label = new Date(t + TZ_OFFSET_MS).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
      buckets.set(key, { key, label, revenue: 0, orders: 0, views: 0 });
    }
  } else {
    const d = new Date(start + TZ_OFFSET_MS);
    const end = new Date(to - 1 + TZ_OFFSET_MS);
    for (let y = d.getUTCFullYear(), m = d.getUTCMonth(); y < end.getUTCFullYear() || (y === end.getUTCFullYear() && m <= end.getUTCMonth()); m === 11 ? (y++, (m = 0)) : m++) {
      const key = `${y}-${String(m + 1).padStart(2, "0")}`;
      const label = new Date(Date.UTC(y, m, 1)).toLocaleDateString("en-GB", { month: "short", year: "2-digit", timeZone: "UTC" });
      buckets.set(key, { key, label, revenue: 0, orders: 0, views: 0 });
    }
  }
  const bucketOf = (t: number) => buckets.get(bucketUnit === "day" ? dayKey(t) : monthKey(t));
  for (const o of cur.paid) {
    const b = bucketOf(timeOf(o));
    if (b) {
      b.revenue += amountOf(o);
      b.orders += 1;
    }
  }
  for (const r of views.rows) {
    const b = buckets.get(bucketUnit === "day" ? r.key : r.key.slice(0, 7));
    if (b) b.views += r.views;
  }

  // ---- Products ----
  const productStats = new Map<string, ProductStat>();
  const statFor = (p: RawProduct) => {
    let s = productStats.get(p._id);
    if (!s) {
      s = { id: p._id, name: p.name ?? "Unnamed product", slug: p.slug ?? null, image: imageUrl(p.image), units: 0, revenue: 0, views: 0 };
      productStats.set(p._id, s);
    }
    return s;
  };
  for (const p of data.products ?? []) statFor(p);

  const categoryStats = new Map<string, { name: string; revenue: number; units: number }>();
  for (const o of cur.paid) {
    const lines = (o.products ?? []).filter((l) => l.p?._id);
    const listTotal = lines.reduce((s, l) => s + (Number(l.p!.price) || 0) * (Number(l.quantity) || 1), 0);
    const orderAmount = amountOf(o);
    for (const l of lines) {
      const qty = Number(l.quantity) || 1;
      const lineList = (Number(l.p!.price) || 0) * qty;
      // Share the amount actually paid across the lines by list price (handles discounts)
      const lineRevenue = listTotal > 0 ? (orderAmount * lineList) / listTotal : orderAmount / lines.length;
      const s = statFor(l.p!);
      s.units += qty;
      s.revenue += lineRevenue;
      for (const c of (l.p!.categories ?? []).filter(Boolean) as string[]) {
        const cs = categoryStats.get(c) ?? { name: c, revenue: 0, units: 0 };
        cs.revenue += lineRevenue / Math.max(1, (l.p!.categories ?? []).filter(Boolean).length);
        cs.units += qty;
        categoryStats.set(c, cs);
      }
    }
  }
  for (const r of views.rows) {
    const s = productStats.get(r.productId);
    if (s) s.views += r.views;
  }
  const all = [...productStats.values()];

  // ---- Status, providers, recent ----
  const statusCounts = new Map<string, number>();
  for (const o of cur.inRange) statusCounts.set(o.status ?? "unknown", (statusCounts.get(o.status ?? "unknown") ?? 0) + 1);

  const providerStats = new Map<string, { name: string; orders: number; revenue: number }>();
  for (const o of cur.paid) {
    const raw = (o.provider ?? "").toLowerCase();
    const name = raw.includes("airtel") ? "Airtel Money" : raw.includes("tnm") || raw.includes("mpamba") ? "TNM Mpamba" : "Other / unknown";
    const ps = providerStats.get(name) ?? { name, orders: 0, revenue: 0 };
    ps.orders += 1;
    ps.revenue += amountOf(o);
    providerStats.set(name, ps);
  }

  const reviews = data.reviews ?? [];
  const reviewAvg = reviews.length ? reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviews.length : 0;

  return {
    range: range.key,
    rangeLabel: range.label,
    viewsAvailable: views.available,
    kpis: {
      revenue: kpi(cur.revenue, prev?.revenue),
      orders: kpi(cur.orders, prev?.orders),
      aov: kpi(cur.aov, prev?.aov),
      units: kpi(cur.units, prev?.units),
      customers: kpi(cur.customers, prev?.customers),
      views: kpi(viewTotal, prevViewTotal),
      checkoutCompletion: kpi(cur.checkoutCompletion, prev && prev.inRange.length ? prev.checkoutCompletion : null),
    },
    reviews: {
      count: reviews.length,
      average: reviewAvg,
      inRange: reviews.filter((r) => r.createdAt && (from === null || new Date(r.createdAt).getTime() >= from)).length,
    },
    buckets: [...buckets.values()],
    bucketUnit,
    bestSellers: all.filter((p) => p.units > 0).sort((a, b) => b.units - a.units || b.revenue - a.revenue).slice(0, 10),
    mostViewed: all.filter((p) => p.views > 0).sort((a, b) => b.views - a.views).slice(0, 10),
    categories: [...categoryStats.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 8),
    statuses: [...statusCounts.entries()].map(([status, count]) => ({ status, count })).sort((a, b) => b.count - a.count),
    providers: [...providerStats.values()].sort((a, b) => b.revenue - a.revenue),
    lowStock: (data.products ?? [])
      .filter((p) => typeof p.stock === "number" && p.stock <= 5)
      .sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0))
      .slice(0, 10)
      .map((p) => ({ id: p._id, name: p.name ?? "Unnamed product", slug: p.slug ?? null, stock: p.stock ?? 0 })),
    recentOrders: [...orders]
      .sort((a, b) => timeOf(b) - timeOf(a))
      .slice(0, 8)
      .map((o) => ({
        orderNumber: o.orderNumber,
        date: new Date(timeOf(o)).toISOString(),
        customer: o.customerName || "—",
        status: o.status ?? "unknown",
        amount: amountOf(o),
      })),
  };
}

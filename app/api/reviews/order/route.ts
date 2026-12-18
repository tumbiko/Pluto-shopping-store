import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { backendClient } from "@/sanity/lib/backendClient";
import { urlFor } from "@/sanity/lib/image";
import { PURCHASED_STATUSES } from "@/lib/reviewRules";

/**
 * GET /api/reviews/order?orderNumber=…
 * The signed-in customer's items from one of their own paid orders, with
 * whether each is already reviewed. Used for the "Rate your purchase" prompt.
 */
export async function GET(req: NextRequest) {
  const orderNumber = req.nextUrl.searchParams.get("orderNumber") ?? "";
  if (!/^[a-zA-Z0-9_.-]{1,80}$/.test(orderNumber)) return NextResponse.json({ items: [] });

  const { userId } = await auth();
  if (!userId) return NextResponse.json({ items: [] }, { status: 401 });

  const order = await backendClient.fetch<{
    status?: string;
    items?: { _id: string; name?: string; slug?: string; image?: unknown; reviewed?: boolean }[];
  } | null>(
    `*[_type == "order" && orderNumber == $orderNumber && clerkUserId == $uid][0]{
      status,
      "items": products[defined(product._ref)].product->{
        _id, name, "slug": slug.current, "image": images[0],
        "reviewed": count(*[_type == "review" && product._ref == ^._id && clerkUserId == $uid]) > 0
      }
    }`,
    { orderNumber, uid: userId }
  );

  if (!order || !PURCHASED_STATUSES.includes(order.status ?? "")) return NextResponse.json({ items: [] });

  const seen = new Set<string>();
  const items = (order.items ?? [])
    .filter((p) => p?._id && p.slug && !seen.has(p._id) && seen.add(p._id))
    .map((p) => {
      let image: string | null = null;
      try {
        image = p.image ? urlFor(p.image as never).width(160).height(160).fit("crop").url() : null;
      } catch {
        image = null;
      }
      return { productId: p._id, name: p.name ?? "Product", slug: p.slug, image, reviewed: Boolean(p.reviewed) };
    });

  return NextResponse.json({ items });
}

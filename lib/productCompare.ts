import { backendClient } from "@/sanity/lib/backendClient";
import { urlFor } from "@/sanity/lib/image";

/** The fields shown side by side in the product "Compare" dialog */
export interface CompareItem {
  id: string;
  name: string;
  slug: string;
  price: number | null;
  discount: number | null;
  stock: number | null;
  brand: string | null;
  variant: string | null;
  specifications: string | null;
  ratingAverage: number | null;
  ratingCount: number | null;
  image: string | null;
}

const FIELDS = `{
  "id": _id,
  name,
  "slug": slug.current,
  price,
  discount,
  stock,
  "brand": brand->title,
  variant,
  specifications,
  ratingAverage,
  ratingCount,
  "image": images[0]
}`;

type Raw = Omit<CompareItem, "image"> & { image?: Parameters<typeof urlFor>[0] | null };

const withImageUrl = (p: Raw): CompareItem => ({
  ...p,
  image: p.image ? urlFor(p.image).width(240).height(240).fit("max").url() : null,
});

/**
 * The product plus up to 3 others from the same categories (same product type
 * if it has no categories), best-reviewed first.
 */
export async function getCompareItems(productId: string): Promise<CompareItem[]> {
  try {
    const data = await backendClient.fetch<{ current: Raw | null; similar: Raw[] }>(
      `{
        "current": *[_type == "product" && _id == $id][0]${FIELDS},
        "similar": *[_type == "product" && _id != $id && !(_id in path("drafts.**")) && defined(slug.current) && (
            count(categories[]) > 0 && references(*[_id == $id][0].categories[]._ref)
            || (count(*[_id == $id][0].categories[]) == 0 && variant == *[_id == $id][0].variant)
          )] | order(coalesce(ratingCount, 0) desc, _createdAt desc)[0...3]${FIELDS}
      }`,
      { id: productId }
    );
    if (!data?.current) return [];
    return [data.current, ...(data.similar ?? [])].map(withImageUrl);
  } catch (err) {
    console.error("Compare: could not load similar products", err);
    return [];
  }
}

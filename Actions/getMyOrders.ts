import { backendClient } from "@/sanity/lib/backendClient";

export interface MyOrder {
  _id: string;
  orderNumber: string;
  orderDate: string;
  status: string;
  receivedAt?: string;
  totalPrice: number;
  currency: string;
  products: {
    product: {
      _id: string;
      name: string;
      price: number;
      images: any[];
      slug?: { current?: string };
    };
    quantity: number;
  }[];
}

/** Ids of the products this customer has already reviewed */
export async function getMyReviewedProductIds(userId: string): Promise<string[]> {
  try {
    const ids = await backendClient
      .withConfig({ useCdn: false })
      .fetch<string[]>(`*[_type == "review" && clerkUserId == $userId].product._ref`, { userId });
    return ids ?? [];
  } catch {
    return [];
  }
}

export async function getMyOrders(userId: string): Promise<MyOrder[]> {
  const query = `*[_type == "order" && clerkUserId == $userId] | order(orderDate desc) {
    _id,
    orderNumber,
    orderDate,
    status,
    receivedAt,
    totalPrice,
    currency,
    products[]{
      product->{
        _id,
        name,
        price,
        images,
        slug
      },
      quantity
    }
  }`;

  try {
    // Uncached so a just-confirmed delivery shows straight away
    const orders = await backendClient.withConfig({ useCdn: false }).fetch(query, { userId });
    return orders || [];
  } catch (error) {
    console.error("Error fetching my orders:", error);
    return [];
  }
}

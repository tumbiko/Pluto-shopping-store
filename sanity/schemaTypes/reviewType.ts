import { StarIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";

/**
 * Product review written by a customer who bought the product.
 * Created by /api/reviews (one per customer per product; editing replaces it).
 * To moderate, set Status to "Hidden": it disappears from the site and the
 * product's rating is recalculated the next time the product page is viewed.
 */
export const reviewType = defineType({
  name: "review",
  title: "Reviews",
  type: "document",
  icon: StarIcon,
  fields: [
    defineField({
      name: "product",
      title: "Product",
      type: "reference",
      to: [{ type: "product" }],
      readOnly: true,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "rating",
      title: "Rating",
      type: "number",
      readOnly: true,
      validation: (Rule) => Rule.required().min(1).max(5).integer(),
    }),
    defineField({ name: "title", title: "Title", type: "string", readOnly: true }),
    defineField({ name: "comment", title: "Comment", type: "text", rows: 4, readOnly: true }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: {
        list: [
          { title: "Published", value: "published" },
          { title: "Hidden", value: "hidden" },
        ],
        layout: "radio",
      },
      initialValue: "published",
    }),
    defineField({ name: "authorName", title: "Shown as", type: "string", readOnly: true }),
    defineField({ name: "clerkUserId", title: "Customer (Clerk user ID)", type: "string", readOnly: true }),
    defineField({ name: "orderNumber", title: "Order number", type: "string", readOnly: true }),
    defineField({ name: "verifiedPurchase", title: "Verified purchase", type: "boolean", readOnly: true }),
    defineField({ name: "createdAt", title: "Created", type: "datetime", readOnly: true }),
    defineField({ name: "updatedAt", title: "Last edited", type: "datetime", readOnly: true }),
  ],
  orderings: [
    { title: "Newest first", name: "createdAtDesc", by: [{ field: "createdAt", direction: "desc" }] },
  ],
  preview: {
    select: { rating: "rating", title: "title", product: "product.name", author: "authorName", status: "status" },
    prepare({ rating, title, product, author, status }) {
      const stars = "★".repeat(Number(rating) || 0) + "☆".repeat(5 - (Number(rating) || 0));
      return {
        title: `${stars}  ${title || "(no title)"}`,
        subtitle: [product, author, status === "hidden" ? "HIDDEN" : null].filter(Boolean).join(" · "),
      };
    },
  },
});

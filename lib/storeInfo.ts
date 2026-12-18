/**
 * Store details and policy settings used by the footer and the information
 * pages (About, Contact, FAQ, Shipping, Returns, Terms, Privacy).
 * Change a value here and every page updates.
 *
 * Values marked "CONFIRM" are starting suggestions, not facts about your
 * business. Check each one before publishing: customers can hold you to
 * what these pages promise.
 */

export const STORE = {
  name: "Pluto Shopping Store",
  shortName: "Pluto",
  website: "https://pluto-shopping-store.vercel.app",
  location: "Mzuzu, Malawi",
  country: "Malawi",
  phone: "+265 992 047 025",
  /** Digits only, with country code, for wa.me links */
  whatsapp: "265992047025",
  email: "plutoshoppingstore@gmail.com",
  hours: "Mon – Sat: 10:00 AM – 7:00 PM",
  hoursNote: "Closed on Sundays and public holidays",
  /** Shown as "Last updated" on the policy pages */
  policiesLastUpdated: "17 December 2026",
} as const;

export interface DeliveryZone {
  area: string;
  places: string;
  time: string;
  /** Fee in MWK; 0 = free; null = quoted before dispatch */
  fee: number | null;
  note?: string;
}

/** CONFIRM: areas, delivery times and fees */
export const DELIVERY_ZONES: DeliveryZone[] = [
  {
    area: "Mzuzu city",
    places: "Within Mzuzu city limits",
    time: "1–2 business days",
    fee: null,
    note: "Delivered to your address. We call you to arrange a convenient time.",
  },
  {
    area: "Major cities",
    places: "Lilongwe, Blantyre, Zomba",
    time: "2–4 business days",
    fee: null,
    note: "Sent by courier. We confirm the courier fee with you before dispatch.",
  },
  {
    area: "Other districts",
    places: "Anywhere else in Malawi served by a courier",
    time: "3–7 business days",
    fee: null,
    note: "Sent by courier to the nearest depot. We confirm the fee with you before dispatch.",
  },
];

/** CONFIRM: returns and refunds terms */
export const RETURNS = {
  /** Days after delivery to request a change-of-mind return */
  returnWindowDays: 7,
  /** Days after delivery to report an item that arrived damaged or wrong */
  reportDamageWithinDays: 2,
  /** How long a refund takes once the returned item is approved */
  refundTime: "5–7 business days",
  nonReturnable: [
    "Items that have been used, damaged by the customer, or are missing parts or original packaging",
    "Earphones, earbuds and other in-ear products once the hygiene seal is opened",
    "Software, digital codes and airtime once revealed or activated",
    "Items marked as final sale or clearance",
  ],
} as const;

export const formatMwk = (amount: number) =>
  `MWK ${amount.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

export const describeFee = (fee: number | null) =>
  fee === null ? "Quoted before dispatch" : fee === 0 ? "Free" : formatMwk(fee);

/** Information pages, in the order shown in the footer and page sidebar */
export const INFO_PAGES = [
  { name: "About Us", href: "/about" },
  { name: "Contact Us", href: "/contact" },
  { name: "FAQs", href: "/faqs" },
  { name: "Shipping & Delivery", href: "/shipping-delivery" },
  { name: "Returns & Refunds", href: "/returns-refunds" },
  { name: "Terms & Conditions", href: "/terms-conditions" },
  { name: "Privacy Policy", href: "/privacy-policy" },
] as const;

/** Topics offered on the contact form */
export const CONTACT_TOPICS = [
  "Question about a product",
  "Help with an order",
  "Payment problem",
  "Delivery",
  "Returns & refunds",
  "Other",
] as const;

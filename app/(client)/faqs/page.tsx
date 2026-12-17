import type { Metadata } from "next";
import Link from "next/link";
import React from "react";
import InfoPage, { InfoSection } from "@/components/info/InfoPage";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { RETURNS, STORE } from "@/lib/storeInfo";

export const metadata: Metadata = {
  title: `FAQs | ${STORE.name}`,
  description: `Answers to common questions about ordering, mobile money payment, delivery and returns at ${STORE.name}.`,
};

interface Faq {
  q: string;
  /** Plain-text answer, also used for Google's FAQ rich results */
  a: string;
  /** Optional link shown after the answer */
  link?: { href: string; label: string };
}

const GROUPS: { title: string; items: Faq[] }[] = [
  {
    title: "Ordering",
    items: [
      {
        q: "How do I place an order?",
        a: "Add products to your cart, sign in or create an account, choose your delivery address, then tap Place Order & Pay and approve the mobile money prompt on your phone.",
      },
      {
        q: "Do I need an account to buy?",
        a: "Yes. An account lets us link your order to you, send your confirmation email, and lets you track your orders and save delivery addresses.",
      },
      {
        q: "How do I know my order went through?",
        a: "Once your payment is confirmed, you'll see a confirmation on screen, receive an order confirmation email, and the order will appear in your order history with the status Paid.",
      },
      {
        q: "Can I change or cancel my order?",
        a: "Yes, as long as it hasn't been dispatched. Contact us as soon as possible with your order number. Cancelled paid orders are refunded in full.",
        link: { href: "/returns-refunds", label: "Returns & Refunds" },
      },
    ],
  },
  {
    title: "Payment",
    items: [
      {
        q: "Which payment methods do you accept?",
        a: "We accept mobile money: Airtel Money and TNM Mpamba. Payments are processed securely by PayChangu.",
      },
      {
        q: "How does mobile money payment work?",
        a: "After you place your order, a payment prompt is sent to the phone number in your delivery address. Enter your mobile money PIN on your phone to approve it. Keep the page open until the payment is confirmed.",
      },
      {
        q: "How is my mobile money operator chosen?",
        a: "It comes from the phone number on your delivery address: numbers starting 099 or 098 use Airtel Money, and 088 or 089 use TNM Mpamba. To pay from a different number, add or choose a different address.",
        link: { href: "/add-new-address", label: "Manage addresses" },
      },
      {
        q: "I didn't receive the payment prompt. What should I do?",
        a: "Check that your phone is on, has network signal, and that the number on your delivery address is correct and registered for mobile money. Then try placing the order again.",
      },
      {
        q: "Money left my account but I can't see my order. What now?",
        a: "Don't pay again. Contact us with the phone number you paid from and the time of payment, and we'll find your payment and sort out your order.",
        link: { href: "/contact", label: "Contact us" },
      },
      {
        q: "Is it safe to pay on your website?",
        a: "Yes. The site uses encrypted connections, payments are handled by PayChangu and your network, and we never see or store your mobile money PIN.",
      },
    ],
  },
  {
    title: "Delivery",
    items: [
      {
        q: "Where do you deliver?",
        a: "We deliver within Mzuzu and send orders by courier to Lilongwe, Blantyre, Zomba and other districts across Malawi.",
        link: { href: "/shipping-delivery", label: "Shipping & Delivery" },
      },
      {
        q: "How long does delivery take, and how much does it cost?",
        a: "Delivery times depend on where you are. Our Shipping & Delivery page lists times and fees for each area. Where a fee applies, we confirm it with you before your order is sent.",
        link: { href: "/shipping-delivery", label: "Delivery times and fees" },
      },
      {
        q: "How can I track my order?",
        a: "Sign in and open the Track your order page to see the status of each order. We also contact you by phone when your order is on its way.",
        link: { href: "/trackdelivery", label: "Track your order" },
      },
    ],
  },
  {
    title: "Returns & refunds",
    items: [
      {
        q: "What if my item arrives damaged or faulty?",
        a: `Contact us within ${RETURNS.reportDamageWithinDays} days of delivery with your order number and photos. We'll replace, repair or refund it, and cover the return delivery cost.`,
        link: { href: "/returns-refunds", label: "Returns & Refunds" },
      },
      {
        q: "Can I return something I no longer want?",
        a: `Yes, within ${RETURNS.returnWindowDays} days of delivery if it's unused and in its original packaging with everything included. Some items, like opened earphones, can't be returned.`,
        link: { href: "/returns-refunds", label: "Returns & Refunds" },
      },
      {
        q: "How will I get my refund?",
        a: `Refunds are paid to the mobile money number you paid from, within ${RETURNS.refundTime} after the return is approved.`,
      },
    ],
  },
  {
    title: "Account & support",
    items: [
      {
        q: "How do I update my delivery address or phone number?",
        a: "Go to your addresses page, where you can add, edit or delete saved addresses and choose a default.",
        link: { href: "/add-new-address", label: "Manage addresses" },
      },
      {
        q: "How can I contact you?",
        a: `Call or WhatsApp ${STORE.phone}, email ${STORE.email}, or send a message from our contact page. We're available ${STORE.hours}.`,
        link: { href: "/contact", label: "Contact us" },
      },
    ],
  },
];

export default function FaqsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: GROUPS.flatMap((g) =>
      g.items.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      }))
    ),
  };

  return (
    <InfoPage
      current="/faqs"
      title="Frequently Asked Questions"
      intro="Quick answers about ordering, paying with mobile money, delivery and returns."
    >
      {GROUPS.map((group, gi) => (
        <InfoSection key={group.title} title={group.title}>
          <Accordion type="single" collapsible className="w-full">
            {group.items.map((item, i) => (
              <AccordionItem
                key={item.q}
                value={`${gi}-${i}`}
                className="border-gray-200 dark:border-gray-800"
              >
                <AccordionTrigger className="text-left text-[15px] font-medium text-gray-900 dark:text-white hover:no-underline hover:text-shop-dark-yellow dark:hover:text-shop-golden">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-[15px] leading-7 text-gray-600 dark:text-gray-400">
                  {item.a}
                  {item.link && (
                    <>
                      {" "}
                      <Link href={item.link.href}>{item.link.label} →</Link>
                    </>
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </InfoSection>
      ))}

      <div className="mt-2 rounded-xl bg-gray-50 dark:bg-[#151515] border border-gray-200 dark:border-gray-800 p-5">
        <p className="!mb-0 text-gray-700 dark:text-gray-300">
          <strong>Still have a question?</strong> We&apos;re happy to help. <Link href="/contact">Contact us</Link>.
        </p>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </InfoPage>
  );
}

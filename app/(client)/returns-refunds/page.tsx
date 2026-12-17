import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { InfoSection } from "@/components/info/InfoPage";
import { RETURNS, STORE } from "@/lib/storeInfo";

export const metadata: Metadata = {
  title: `Returns & Refunds | ${STORE.name}`,
  description: `How to return an item to ${STORE.name} and how refunds work.`,
};

export default function ReturnsRefundsPage() {
  return (
    <InfoPage
      current="/returns-refunds"
      title="Returns & Refunds"
      intro="We want you to be happy with every order. If something isn't right, here's how we'll fix it."
      lastUpdated={STORE.policiesLastUpdated}
    >
      <InfoSection title="Damaged, faulty or wrong items">
        <p>
          If your order arrives damaged, faulty, incomplete or is not what you ordered, contact us within{" "}
          <strong>{RETURNS.reportDamageWithinDays} days of delivery</strong> with your order number and photos of the
          problem. Once we confirm the issue, we will <strong>replace, repair or fully refund</strong> the item, and
          we cover any delivery cost of the return.
        </p>
        <p>
          If an item develops a fault later, it may be covered by the manufacturer&apos;s warranty. Contact us and
          we&apos;ll help you with a warranty claim.
        </p>
      </InfoSection>

      <InfoSection title="Changed your mind?">
        <p>
          You can return an item within <strong>{RETURNS.returnWindowDays} days of delivery</strong> if it is unused,
          in its original condition and packaging, with all accessories, manuals and free gifts included. For
          change-of-mind returns, the cost of sending the item back is paid by you.
        </p>
      </InfoSection>

      <InfoSection title="Items we can't accept back">
        <p>Unless they arrived faulty or damaged, we can&apos;t accept returns of:</p>
        <ul>
          {RETURNS.nonReturnable.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </InfoSection>

      <InfoSection title="How to return an item">
        <ol>
          <li>
            Contact us by phone or WhatsApp on <strong>{STORE.phone}</strong> or by email at{" "}
            <a href={`mailto:${STORE.email}`}>{STORE.email}</a>, with your order number and the reason for the
            return.
          </li>
          <li>We confirm whether the item can be returned and explain how to send or drop it off.</li>
          <li>Pack the item securely in its original packaging and send it back as agreed.</li>
          <li>We inspect the item when it arrives and let you know the outcome.</li>
        </ol>
        <p>Please don&apos;t send items back without contacting us first, so we can make sure your return is handled quickly.</p>
      </InfoSection>

      <InfoSection title="Refunds">
        <ul>
          <li>
            Approved refunds are paid to the <strong>mobile money number you paid from</strong> (Airtel Money or TNM
            Mpamba) within <strong>{RETURNS.refundTime}</strong> after we approve the return.
          </li>
          <li>For faulty, damaged or wrong items, we refund the full amount you paid, including any delivery fee.</li>
          <li>For change-of-mind returns, we refund the price of the item; the original delivery fee is not refundable.</li>
          <li>Mobile money transaction charges deducted by your network are outside our control and may not be refundable.</li>
        </ul>
      </InfoSection>

      <InfoSection title="Cancelling an order">
        <p>
          You can cancel a paid order for a full refund at any time <strong>before it has been dispatched</strong>.
          Contact us as soon as possible with your order number. Once an order has been dispatched, the returns
          process above applies.
        </p>
      </InfoSection>

      <InfoSection title="Need help?">
        <p>
          Our team is available {STORE.hours}. Visit our <Link href="/contact">contact page</Link> or read the{" "}
          <Link href="/faqs">FAQs</Link>.
        </p>
      </InfoSection>
    </InfoPage>
  );
}

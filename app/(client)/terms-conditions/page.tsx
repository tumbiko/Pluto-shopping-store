import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { InfoSection } from "@/components/info/InfoPage";
import { STORE } from "@/lib/storeInfo";

export const metadata: Metadata = {
  title: `Terms & Conditions | ${STORE.name}`,
  description: `The terms that apply when you use the ${STORE.name} website and place an order.`,
};

export default function TermsPage() {
  return (
    <InfoPage
      current="/terms-conditions"
      title="Terms & Conditions"
      intro={`These terms apply when you use the ${STORE.name} website and buy from us. Please read them before placing an order.`}
      lastUpdated={STORE.policiesLastUpdated}
    >
      <InfoSection title="1. About these terms">
        <p>
          This website is operated by {STORE.name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;our&rdquo;), based in{" "}
          {STORE.location}. By using the website or placing an order, you agree to these terms, together with our{" "}
          <Link href="/shipping-delivery">Shipping &amp; Delivery</Link>,{" "}
          <Link href="/returns-refunds">Returns &amp; Refunds</Link> and <Link href="/privacy-policy">Privacy</Link>{" "}
          policies. If you don&apos;t agree, please don&apos;t use the website.
        </p>
      </InfoSection>

      <InfoSection title="2. Your account">
        <ul>
          <li>You need an account to place an order. The details you give us must be accurate and up to date.</li>
          <li>Keep your sign-in details private. You are responsible for activity on your account.</li>
          <li>You must be at least 18 years old, or have permission from a parent or guardian, to place an order.</li>
        </ul>
      </InfoSection>

      <InfoSection title="3. Products and prices">
        <ul>
          <li>
            All prices are shown in <strong>Malawi Kwacha (MWK)</strong>. Delivery fees, where they apply, are
            explained in our <Link href="/shipping-delivery">Shipping &amp; Delivery</Link> policy.
          </li>
          <li>
            We work hard to describe and photograph products accurately, but colours may look slightly different on
            your screen, and packaging may change from time to time.
          </li>
          <li>
            Prices, promotions and stock can change without notice. The price you pay is the one shown at checkout
            when you place your order.
          </li>
          <li>
            If a product is listed at an obviously wrong price because of an error, we may cancel the order and refund
            you in full, even after payment.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="4. Placing an order and payment">
        <ul>
          <li>
            Payment is made by mobile money (Airtel Money or TNM Mpamba), processed securely by our payment provider,
            PayChangu. We never see or store your mobile money PIN.
          </li>
          <li>
            Your order is confirmed once your payment has been verified. We then send an order confirmation to your
            email address.
          </li>
          <li>
            If a product turns out to be unavailable after you have paid, we will contact you and either offer an
            alternative or refund you in full.
          </li>
          <li>We may refuse or cancel an order we reasonably suspect is fraudulent; any payment will be refunded.</li>
        </ul>
      </InfoSection>

      <InfoSection title="5. Delivery">
        <p>
          We deliver to the address you choose at checkout, within the times described in our{" "}
          <Link href="/shipping-delivery">Shipping &amp; Delivery</Link> policy. Delivery times are estimates.
          Responsibility for the products passes to you when they are delivered to you or collected by you from the
          courier.
        </p>
      </InfoSection>

      <InfoSection title="6. Returns, refunds and cancellations">
        <p>
          You can cancel an order before it is dispatched, and return items as described in our{" "}
          <Link href="/returns-refunds">Returns &amp; Refunds</Link> policy. Nothing in these terms affects your rights
          under Malawian consumer protection law.
        </p>
      </InfoSection>

      <InfoSection title="7. Warranties">
        <p>
          Where a product comes with a manufacturer&apos;s warranty, the manufacturer&apos;s terms apply, and we will
          help you make a claim. Warranties don&apos;t cover damage caused by misuse, accidents, unauthorised repairs
          or normal wear and tear.
        </p>
      </InfoSection>

      <InfoSection title="8. Using the website">
        <ul>
          <li>Don&apos;t misuse the website, for example by trying to break its security, interfere with it, or place fake orders.</li>
          <li>
            Website content, including text, images, logos and design, belongs to us or our suppliers and may not be
            copied for commercial use without permission.
          </li>
          <li>We may update, suspend or change the website at any time.</li>
        </ul>
      </InfoSection>

      <InfoSection title="9. Our responsibility to you">
        <p>
          If we fail to meet these terms, we are responsible for loss you suffer that is a foreseeable result of our
          failure, up to the amount you paid for the order concerned. We are not responsible for losses that were not
          foreseeable, for business losses, or for delays caused by events outside our reasonable control, such as
          network outages, courier disruption or severe weather. Nothing in these terms limits liability that cannot
          be limited by law.
        </p>
      </InfoSection>

      <InfoSection title="10. Changes to these terms">
        <p>
          We may update these terms from time to time. The version on this page when you place an order is the one
          that applies to that order.
        </p>
      </InfoSection>

      <InfoSection title="11. Governing law">
        <p>These terms are governed by the laws of the Republic of {STORE.country}, and its courts have jurisdiction.</p>
      </InfoSection>

      <InfoSection title="12. Contact us">
        <p>
          Questions about these terms? Email <a href={`mailto:${STORE.email}`}>{STORE.email}</a>, call{" "}
          <strong>{STORE.phone}</strong>, or use our <Link href="/contact">contact page</Link>.
        </p>
      </InfoSection>
    </InfoPage>
  );
}

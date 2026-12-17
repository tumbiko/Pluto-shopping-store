import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { InfoSection } from "@/components/info/InfoPage";
import { STORE } from "@/lib/storeInfo";

export const metadata: Metadata = {
  title: `Privacy Policy | ${STORE.name}`,
  description: `How ${STORE.name} collects, uses and protects your personal information.`,
};

const PROVIDERS = [
  { name: "Clerk", purpose: "Account sign-up, sign-in and account security" },
  { name: "PayChangu", purpose: "Processing mobile money payments with Airtel Money and TNM Mpamba" },
  { name: "Sanity", purpose: "Storing products, orders and saved delivery addresses" },
  { name: "Neon", purpose: "Storing a backup copy of order records" },
  { name: "Vercel", purpose: "Hosting the website, and privacy-friendly visit statistics (no advertising cookies)" },
  { name: "Google (Gmail)", purpose: "Sending order confirmation emails and receiving your messages" },
];

export default function PrivacyPolicyPage() {
  return (
    <InfoPage
      current="/privacy-policy"
      title="Privacy Policy"
      intro="Your privacy matters to us. This policy explains what information we collect, why, and the choices you have."
      lastUpdated={STORE.policiesLastUpdated}
    >
      <InfoSection title="Who we are">
        <p>
          {STORE.name}, based in {STORE.location}, is responsible for the personal information collected through this
          website. You can contact us about privacy at <a href={`mailto:${STORE.email}`}>{STORE.email}</a>.
        </p>
      </InfoSection>

      <InfoSection title="Information we collect">
        <ul>
          <li>
            <strong>Account details:</strong> your name, email address and sign-in details when you create an account.
          </li>
          <li>
            <strong>Delivery details:</strong> the names, addresses, phone numbers and mobile money operator you save
            for delivery and payment.
          </li>
          <li>
            <strong>Order details:</strong> the products you buy, amounts paid, order status and payment references.
          </li>
          <li>
            <strong>Payment information:</strong> your mobile money number and the result of the payment. Payments are
            handled by PayChangu and your network; <strong>we never see or store your mobile money PIN</strong>.
          </li>
          <li>
            <strong>Messages:</strong> what you send us through the contact form, email, phone or WhatsApp.
          </li>
          <li>
            <strong>Usage information:</strong> anonymous statistics about how the website is used, such as pages
            visited and device type.
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="How we use your information">
        <ul>
          <li>To process your orders and payments, and to deliver your products.</li>
          <li>To send you order confirmations and contact you about your order or delivery.</li>
          <li>To handle returns, refunds and customer service requests.</li>
          <li>To keep your account and our website secure and to prevent fraud.</li>
          <li>To understand how the website is used so we can improve it.</li>
          <li>To meet our legal, tax and accounting obligations.</li>
        </ul>
        <p>
          We will only send you marketing messages if you have asked to receive them, and you can opt out at any
          time. <strong>We do not sell your personal information.</strong>
        </p>
      </InfoSection>

      <InfoSection title="Who we share it with">
        <p>
          We share information only with service providers that help us run the store, and only as much as they need:
        </p>
        <div className="not-prose -mx-2 overflow-x-auto">
          <table className="w-full min-w-[420px] text-sm mx-2">
            <tbody>
              {PROVIDERS.map((p) => (
                <tr key={p.name} className="align-top">
                  <td className="border-b border-gray-100 dark:border-gray-800 py-2.5 pr-4 font-medium text-gray-900 dark:text-white whitespace-nowrap">
                    {p.name}
                  </td>
                  <td className="border-b border-gray-100 dark:border-gray-800 py-2.5">{p.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4">
          We also share your name, phone number and address with the courier delivering your order, and we may share
          information when required by law. Some of these providers store data on servers outside Malawi; we use
          reputable providers that protect personal information.
        </p>
      </InfoSection>

      <InfoSection title="Cookies and browser storage">
        <ul>
          <li>
            <strong>Essential cookies</strong> keep you signed in and protect your account.
          </li>
          <li>
            <strong>Browser storage</strong> remembers your cart and your light or dark theme on your device.
          </li>
          <li>Our visit statistics don&apos;t use advertising or tracking cookies.</li>
        </ul>
        <p>You can clear cookies and site data in your browser settings, but you may need to sign in again.</p>
      </InfoSection>

      <InfoSection title="How long we keep it">
        <p>
          We keep account information while your account is open. Order and payment records are kept for as long as
          needed for customer service, warranty, tax and accounting purposes. Messages are kept as long as needed to
          deal with your request.
        </p>
      </InfoSection>

      <InfoSection title="Your rights">
        <p>Under applicable data protection law, you can ask us to:</p>
        <ul>
          <li>give you a copy of the personal information we hold about you;</li>
          <li>correct information that is wrong or incomplete;</li>
          <li>delete your information, where we don&apos;t need to keep it for legal reasons;</li>
          <li>stop sending you marketing messages.</li>
        </ul>
        <p>
          To make a request, email <a href={`mailto:${STORE.email}`}>{STORE.email}</a>. We may need to confirm your
          identity before acting on it. You can update saved addresses yourself from your account.
        </p>
      </InfoSection>

      <InfoSection title="Keeping your information secure">
        <p>
          The website uses encrypted connections (HTTPS), payments are handled by a dedicated payment provider, and
          access to customer information is limited to people who need it to serve you. No system is completely
          secure, so please keep your sign-in details private and contact us if you notice anything unusual.
        </p>
      </InfoSection>

      <InfoSection title="Children">
        <p>
          Our store is not aimed at children under 18, and we don&apos;t knowingly collect their information without
          a parent or guardian&apos;s involvement.
        </p>
      </InfoSection>

      <InfoSection title="Changes to this policy">
        <p>
          We may update this policy from time to time. The date at the top shows when it last changed. Questions?{" "}
          <Link href="/contact">Contact us</Link>.
        </p>
      </InfoSection>
    </InfoPage>
  );
}

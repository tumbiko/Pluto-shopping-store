import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { InfoSection } from "@/components/info/InfoPage";
import { DELIVERY_ZONES, RETURNS, STORE, describeFee } from "@/lib/storeInfo";

export const metadata: Metadata = {
  title: `Shipping & Delivery | ${STORE.name}`,
  description: `Delivery areas, times and fees for ${STORE.name} orders across Malawi.`,
};

export default function ShippingDeliveryPage() {
  return (
    <InfoPage
      current="/shipping-delivery"
      title="Shipping & Delivery"
      intro="Where we deliver, how long it takes, and what it costs."
      lastUpdated={STORE.policiesLastUpdated}
    >
      <InfoSection title="Delivery areas, times and fees">
        {/* Phones: one card per area */}
        <div className="space-y-3 sm:hidden">
          {DELIVERY_ZONES.map((zone) => (
            <div key={zone.area} className="rounded-xl border border-gray-200 dark:border-gray-800 p-4 text-sm">
              <p className="!mb-0 font-semibold text-gray-900 dark:text-white">{zone.area}</p>
              <p className="!mb-2 text-gray-500 dark:text-gray-400">{zone.places}</p>
              <p className="!mb-1">
                <span className="text-gray-500 dark:text-gray-400">Delivery time: </span>
                <span className="font-medium text-gray-900 dark:text-white">{zone.time}</span>
              </p>
              <p className="!mb-0">
                <span className="text-gray-500 dark:text-gray-400">Fee: </span>
                <span className="font-medium text-gray-900 dark:text-white">{describeFee(zone.fee)}</span>
              </p>
              {zone.note && <p className="!mb-0 mt-2 text-gray-500 dark:text-gray-400">{zone.note}</p>}
            </div>
          ))}
        </div>

        {/* Larger screens: table */}
        <div className="hidden sm:block">
          <table className="w-full border-separate border-spacing-0 text-sm">
            <thead>
              <tr className="text-left text-gray-900 dark:text-white">
                <th className="border-b border-gray-200 dark:border-gray-700 py-3 pr-4 font-semibold">Area</th>
                <th className="border-b border-gray-200 dark:border-gray-700 py-3 pr-4 font-semibold">Delivery time</th>
                <th className="border-b border-gray-200 dark:border-gray-700 py-3 font-semibold">Delivery fee</th>
              </tr>
            </thead>
            <tbody>
              {DELIVERY_ZONES.map((zone) => (
                <tr key={zone.area} className="align-top">
                  <td className="border-b border-gray-100 dark:border-gray-800 py-3 pr-4">
                    <span className="font-medium text-gray-900 dark:text-white">{zone.area}</span>
                    <span className="block text-gray-500 dark:text-gray-400">{zone.places}</span>
                  </td>
                  <td className="border-b border-gray-100 dark:border-gray-800 py-3 pr-4 whitespace-nowrap">{zone.time}</td>
                  <td className="border-b border-gray-100 dark:border-gray-800 py-3">
                    <span className="font-medium text-gray-900 dark:text-white">{describeFee(zone.fee)}</span>
                    {zone.note && <span className="block text-gray-500 dark:text-gray-400">{zone.note}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4">
          Business days are Monday to Saturday, excluding public holidays. Delivery times start once your payment is
          confirmed and are estimates; courier delays, weather or public holidays can occasionally add time. Where a
          fee is quoted before dispatch, we contact you with the amount first and only send your order once you agree.
        </p>
      </InfoSection>

      <InfoSection title="Processing your order">
        <ol>
          <li>
            <strong>Payment confirmed:</strong> after you approve the mobile money prompt, you get an order
            confirmation by email and your order appears in your account.
          </li>
          <li>
            <strong>Packed and checked:</strong> we check every item before it leaves us.
          </li>
          <li>
            <strong>On its way:</strong> we deliver it ourselves in Mzuzu or hand it to a courier for other areas, and
            contact you on the phone number in your delivery address.
          </li>
        </ol>
        <p>
          You can follow your order&apos;s status any time on the{" "}
          <Link href="/trackdelivery">Track your order</Link> page.
        </p>
      </InfoSection>

      <InfoSection title="Receiving your order">
        <ul>
          <li>Make sure your delivery address and phone number are correct, and keep your phone on so we can reach you.</li>
          <li>
            For courier deliveries, collect your parcel from the courier depot with a valid ID. Couriers may charge
            storage if a parcel is left uncollected.
          </li>
          <li>
            Check your order when it arrives. If anything is damaged, missing or wrong, tell us within{" "}
            {RETURNS.reportDamageWithinDays} days of delivery (see{" "}
            <Link href="/returns-refunds">Returns &amp; Refunds</Link>).
          </li>
        </ul>
      </InfoSection>

      <InfoSection title="Failed or delayed deliveries">
        <p>
          If we can&apos;t reach you after several attempts, we keep your order and contact you to arrange a new
          delivery. If you change your delivery address after paying, contact us as soon as possible; a different
          delivery fee may apply.
        </p>
      </InfoSection>

      <InfoSection title="Questions about delivery">
        <p>
          Call or WhatsApp us on <strong>{STORE.phone}</strong>, email{" "}
          <a href={`mailto:${STORE.email}`}>{STORE.email}</a>, or use our <Link href="/contact">contact page</Link>.
          Please include your order number.
        </p>
      </InfoSection>
    </InfoPage>
  );
}

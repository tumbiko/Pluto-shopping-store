import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, CreditCard, Headphones, Truck } from "lucide-react";
import InfoPage, { InfoSection } from "@/components/info/InfoPage";
import { STORE } from "@/lib/storeInfo";

export const metadata: Metadata = {
  title: `About Us | ${STORE.name}`,
  description: `${STORE.name} is an online electronics and appliance store based in ${STORE.location}, with mobile money checkout and delivery across Malawi.`,
};

const PROMISES = [
  {
    icon: BadgeCheck,
    title: "Genuine products",
    text: "We stock products from trusted brands and describe them honestly, with clear photos and specifications.",
  },
  {
    icon: CreditCard,
    title: "Easy mobile money checkout",
    text: "Pay securely with Airtel Money or TNM Mpamba. Just approve the prompt on your phone.",
  },
  {
    icon: Truck,
    title: "Delivery across Malawi",
    text: "We deliver in Mzuzu and send orders by courier to cities and districts across the country.",
  },
  {
    icon: Headphones,
    title: "Real people to help",
    text: "Questions before or after you buy? Call, WhatsApp or email us and a member of our team will help.",
  },
];

export default function AboutPage() {
  return (
    <InfoPage
      current="/about"
      title="About Us"
      intro={`${STORE.name} is an online store based in ${STORE.location}, bringing quality electronics and appliances to customers across Malawi.`}
    >
      <InfoSection title="Who we are">
        <p>
          We started {STORE.name} to make buying quality products in Malawi simple and trustworthy. Shop from
          your phone or computer, pay with the mobile money wallet you already use, and have your order delivered
          to you.
        </p>
        <p>
          Our range covers mobile phones, smartphones, smart watches, audio, home appliances, air conditioners and
          more, and we keep adding products our customers ask for.
        </p>
      </InfoSection>

      <InfoSection title="What you can expect from us">
        <div className="grid gap-4 sm:grid-cols-2 not-prose">
          {PROMISES.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="rounded-xl border border-gray-200 dark:border-gray-800 p-5 bg-gray-50/60 dark:bg-[#151515]"
            >
              <Icon className="h-6 w-6 text-shop-dark-yellow dark:text-shop-golden" aria-hidden="true" />
              <h3 className="mt-3 font-semibold text-gray-900 dark:text-white">{title}</h3>
              <p className="mt-1 !mb-0 text-sm leading-6 text-gray-600 dark:text-gray-400">{text}</p>
            </div>
          ))}
        </div>
      </InfoSection>

      <InfoSection title="Visit or contact us">
        <p>
          We are based in <strong>{STORE.location}</strong> and open {STORE.hours} ({STORE.hoursNote.toLowerCase()}).
          Reach us on <strong>{STORE.phone}</strong> or at <a href={`mailto:${STORE.email}`}>{STORE.email}</a>, or
          send us a message on our <Link href="/contact">contact page</Link>.
        </p>
        <div className="mt-6 flex flex-wrap gap-3 not-prose">
          <Link
            href="/shop"
            className="!no-underline inline-flex items-center rounded-full bg-shop-dark-yellow px-6 py-2.5 text-sm font-semibold !text-white hover:bg-shop-golden transition-colors"
          >
            Start shopping
          </Link>
          <Link
            href="/contact"
            className="!no-underline inline-flex items-center rounded-full border border-gray-300 dark:border-gray-600 px-6 py-2.5 text-sm font-semibold !text-gray-800 dark:!text-gray-200 hover:border-shop-dark-yellow transition-colors"
          >
            Contact us
          </Link>
        </div>
      </InfoSection>
    </InfoPage>
  );
}

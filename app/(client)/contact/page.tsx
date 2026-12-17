import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import InfoPage, { InfoSection } from "@/components/info/InfoPage";
import ContactForm from "@/components/info/ContactForm";
import { STORE } from "@/lib/storeInfo";

export const metadata: Metadata = {
  title: `Contact Us | ${STORE.name}`,
  description: `Get in touch with ${STORE.name} by phone, WhatsApp, email or our contact form.`,
};

const CHANNELS = [
  {
    icon: Phone,
    label: "Call us",
    value: STORE.phone,
    href: `tel:+${STORE.whatsapp}`,
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "Chat with us",
    href: `https://wa.me/${STORE.whatsapp}`,
    external: true,
  },
  {
    icon: Mail,
    label: "Email",
    value: STORE.email,
    href: `mailto:${STORE.email}`,
  },
  {
    icon: MapPin,
    label: "Location",
    value: STORE.location,
  },
];

export default function ContactPage() {
  return (
    <InfoPage
      current="/contact"
      title="Contact Us"
      intro="Questions about a product, your order or a payment? We're here to help."
    >
      <div className="grid gap-3 sm:grid-cols-2 mb-8">
        {CHANNELS.map(({ icon: Icon, label, value, href, external }) => {
          const inner = (
            <>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-shop-dark-yellow/10 dark:bg-shop-golden/15">
                <Icon className="h-5 w-5 text-shop-dark-yellow dark:text-shop-golden" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs text-gray-500 dark:text-gray-400">{label}</span>
                <span className="block font-medium text-gray-900 dark:text-white break-words">{value}</span>
              </span>
            </>
          );
          const box =
            "flex items-center gap-3 rounded-xl border border-gray-200 dark:border-gray-800 p-4 !no-underline transition-colors";
          return href ? (
            <a
              key={label}
              href={href}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={`${box} hover:border-shop-dark-yellow dark:hover:border-shop-golden`}
            >
              {inner}
            </a>
          ) : (
            <div key={label} className={box}>
              {inner}
            </div>
          );
        })}
      </div>

      <div className="mb-8 flex items-start gap-3 rounded-xl bg-gray-50 dark:bg-[#151515] p-4">
        <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gray-500" aria-hidden="true" />
        <p className="!mb-0 text-sm">
          <strong>Opening hours:</strong> {STORE.hours}. {STORE.hoursNote}.
        </p>
      </div>

      <InfoSection title="Send us a message">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Include your order number if your message is about an order. Many common questions are answered in our{" "}
          <Link href="/faqs">FAQs</Link>.
        </p>
        <ContactForm />
      </InfoSection>
    </InfoPage>
  );
}

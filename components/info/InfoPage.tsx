import Link from "next/link";
import React from "react";
import { Clock, Mail, MessageCircle, Phone } from "lucide-react";
import Container from "@/components/Container";
import { INFO_PAGES, STORE } from "@/lib/storeInfo";
import { cn } from "@/lib/utils";

/** Keeps the heading band and the page body on the same centred width */
const WIDTH = "mx-auto w-full max-w-7xl";

/**
 * Shared layout for the store information pages: heading band, a side menu
 * of all info pages (horizontal chips on phones), a readable content column,
 * and on wide screens a "Need help?" panel (except on the Contact page itself).
 */
export default function InfoPage({
  current,
  title,
  intro,
  lastUpdated,
  children,
}: {
  /** href of this page, to highlight it in the menu */
  current: string;
  title: string;
  intro?: React.ReactNode;
  lastUpdated?: string;
  children: React.ReactNode;
}) {
  const showHelp = current !== "/contact";

  return (
    <div className="bg-gray-50 dark:bg-[#121212] transition-colors duration-300">
      <div className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1a1a1a]">
        <Container className={cn(WIDTH, "py-10 md:py-14")}>
          <nav aria-label="Breadcrumb" className="text-xs text-gray-500 dark:text-gray-400 mb-3">
            <Link href="/" className="hover:text-shop-dark-yellow dark:hover:text-shop-golden">
              Home
            </Link>
            <span className="mx-2">/</span>
            <span className="text-gray-700 dark:text-gray-300">{title}</span>
          </nav>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900 dark:text-white break-words">
            {title}
          </h1>
          {intro && (
            <p className="mt-3 max-w-2xl text-base text-gray-600 dark:text-gray-400 leading-relaxed">{intro}</p>
          )}
          {lastUpdated && (
            <p className="mt-3 text-xs text-gray-500 dark:text-gray-500">Last updated: {lastUpdated}</p>
          )}
        </Container>
      </div>

      <Container className={cn(WIDTH, "py-8 md:py-12")}>
        <div
          className={cn(
            "grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[220px_minmax(0,1fr)]",
            showHelp && "xl:grid-cols-[220px_minmax(0,1fr)_260px]"
          )}
        >
          <aside className="min-w-0">
            <nav
              aria-label="Store information"
              className="flex gap-2 overflow-x-auto pb-2 lg:pb-0 lg:flex-col lg:sticky lg:top-24 scrollbar-hide"
            >
              {INFO_PAGES.map((page) => {
                const active = page.href === current;
                return (
                  <Link
                    key={page.href}
                    href={page.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "whitespace-nowrap rounded-full lg:rounded-lg px-4 py-2 text-sm transition-colors border lg:border-0",
                      active
                        ? "bg-shop-dark-yellow/10 dark:bg-shop-golden/15 text-shop-dark-yellow dark:text-shop-golden font-semibold border-shop-dark-yellow/30"
                        : "text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:text-gray-900 dark:hover:text-white hover:bg-white dark:hover:bg-[#1a1a1a]"
                    )}
                  >
                    {page.name}
                  </Link>
                );
              })}
            </nav>
          </aside>

          <article
            className={cn(
              "min-w-0 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1a1a1a] p-6 md:p-10",
              "text-[15px] leading-7 text-gray-700 dark:text-gray-300",
              "[&_p]:mb-4 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mb-1.5 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6",
              "[&_a]:text-shop-dark-yellow dark:[&_a]:text-shop-golden [&_a]:underline [&_a]:underline-offset-2",
              "[&_strong]:text-gray-900 dark:[&_strong]:text-white"
            )}
          >
            {children}
          </article>

          {showHelp && <HelpPanel />}
        </div>
      </Container>
    </div>
  );
}

/** "Need help?" contact panel beside the content on wide screens */
function HelpPanel() {
  const row = "flex items-start gap-3 rounded-lg p-2 -mx-2 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors";
  const icon = "mt-0.5 h-4 w-4 shrink-0 text-shop-dark-yellow dark:text-shop-golden";
  return (
    <aside aria-label="Contact us" className="hidden xl:block min-w-0">
      <div className="sticky top-24 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1a1a1a] p-5">
        <p className="font-semibold text-gray-900 dark:text-white">Need help?</p>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">We&apos;re happy to answer any question.</p>
        <div className="mt-4 space-y-1 text-sm">
          <a href={`tel:${STORE.phone.replace(/\s/g, "")}`} className={row}>
            <Phone className={icon} aria-hidden="true" />
            <span className="text-gray-800 dark:text-gray-200">{STORE.phone}</span>
          </a>
          <a href={`https://wa.me/${STORE.whatsapp}`} target="_blank" rel="noopener noreferrer" className={row}>
            <MessageCircle className={icon} aria-hidden="true" />
            <span className="text-gray-800 dark:text-gray-200">Chat on WhatsApp</span>
          </a>
          <a href={`mailto:${STORE.email}`} className={row}>
            <Mail className={icon} aria-hidden="true" />
            <span className="break-all text-gray-800 dark:text-gray-200">{STORE.email}</span>
          </a>
          <div className="flex items-start gap-3 p-2 -mx-2">
            <Clock className={icon} aria-hidden="true" />
            <span className="text-gray-600 dark:text-gray-400">
              {STORE.hours}
              <br />
              <span className="text-xs">{STORE.hoursNote}</span>
            </span>
          </div>
        </div>
        <Link
          href="/contact"
          className="mt-4 flex items-center justify-center rounded-full bg-shop-dark-yellow hover:bg-shop-golden px-4 py-2 text-sm font-semibold text-white transition-colors"
        >
          Send us a message
        </Link>
      </div>
    </aside>
  );
}

/** A titled section inside an info page */
export function InfoSection({
  title,
  id,
  children,
}: {
  title: string;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mb-8 last:mb-0 scroll-mt-24">
      <h2 className="mb-3 text-xl font-semibold text-gray-900 dark:text-white">{title}</h2>
      {children}
    </section>
  );
}

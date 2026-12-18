import Link from "next/link";
import React from "react";
import Container from "@/components/Container";
import { INFO_PAGES } from "@/lib/storeInfo";
import { cn } from "@/lib/utils";

/**
 * Shared layout for the store information pages: heading band, a side menu
 * of all info pages (horizontal chips on phones), and a readable content column.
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
  return (
    <div className="bg-gray-50 dark:bg-[#121212] transition-colors duration-300">
      <div className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1a1a1a]">
        <Container className="py-10 md:py-14">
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

      <Container className="py-8 md:py-12">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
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
              "min-w-0 w-full max-w-5xl mx-auto rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1a1a1a] p-6 md:p-10",
              "text-[15px] leading-7 text-gray-700 dark:text-gray-300",
              "[&_p]:mb-4 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mb-1.5 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6",
              "[&_a]:text-shop-dark-yellow dark:[&_a]:text-shop-golden [&_a]:underline [&_a]:underline-offset-2",
              "[&_strong]:text-gray-900 dark:[&_strong]:text-white"
            )}
          >
            {children}
          </article>
        </div>
      </Container>
    </div>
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

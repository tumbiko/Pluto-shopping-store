import type { Metadata } from "next";
import Link from "next/link";
import { XCircle } from "lucide-react";
import { STORE } from "@/lib/storeInfo";

export const metadata: Metadata = {
  title: `Payment not completed | ${STORE.name}`,
  robots: { index: false },
};

const REASONS = [
  "Not enough balance in your mobile money wallet",
  "The wrong PIN was entered, or the prompt was cancelled",
  "The payment prompt timed out before it was approved",
  "Your phone had no network signal when the prompt was sent",
];

export default function PaymentFailedPage() {
  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-gray-50 dark:bg-[#121212] px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1a1a1a] p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/30">
          <XCircle className="h-9 w-9 text-red-600 dark:text-red-400" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-gray-900 dark:text-white">Payment not completed</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Your mobile money payment didn&apos;t go through, so <strong className="text-gray-900 dark:text-white">you have not been charged</strong>. Your cart is still saved.
        </p>

        <div className="mt-6 rounded-2xl bg-gray-50 dark:bg-[#151515] p-5 text-left">
          <p className="text-sm font-semibold text-gray-900 dark:text-white">Common reasons</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-600 dark:text-gray-400">
            {REASONS.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/cart"
            className="flex-1 rounded-full bg-shop-dark-yellow px-6 py-3 text-sm font-semibold text-white hover:bg-shop-golden transition-colors"
          >
            Try again
          </Link>
          <Link
            href="/contact"
            className="flex-1 rounded-full border border-gray-300 dark:border-gray-700 px-6 py-3 text-sm font-semibold text-gray-800 dark:text-gray-200 hover:border-shop-dark-yellow transition-colors"
          >
            Contact us
          </Link>
        </div>

        <p className="mt-6 text-xs text-gray-500 dark:text-gray-400">
          If money left your wallet but you see this page, don&apos;t pay again. Contact us on {STORE.phone} with the
          time of payment and we&apos;ll sort it out.
        </p>
      </div>
    </div>
  );
}

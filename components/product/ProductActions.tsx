"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import toast from "react-hot-toast";
import { Check, CornerDownLeft, Copy, Loader2, Mail, Truck } from "lucide-react";
import { FaRegQuestionCircle } from "react-icons/fa";
import { FaFacebookF, FaWhatsapp, FaXTwitter } from "react-icons/fa6";
import { FiShare2 } from "react-icons/fi";
import { RxBorderSplit } from "react-icons/rx";
import { TbTruckDelivery } from "react-icons/tb";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import PriceFormatter from "@/components/ui/PriceFormatter";
import StarRating from "@/components/reviews/StarRating";
import { DELIVERY_ZONES, RETURNS, STORE, describeFee } from "@/lib/storeInfo";
import type { CompareItem } from "@/lib/productCompare";
import { cn } from "@/lib/utils";

type Panel = "compare" | "ask" | "delivery" | "share" | null;

const actionClass =
  "flex items-center gap-2 text-sm text-gray-800 dark:text-gray-200 hover:text-red-600 dark:hover:text-red-400 hoverEffect rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-shop-dark-yellow";

/**
 * The product page's action row (Compare, Ask a question, Delivery & Return,
 * Share) and the delivery / returns boxes beneath it.
 */
export default function ProductActions({ compare }: { compare: CompareItem[] }) {
  const [panel, setPanel] = useState<Panel>(null);
  const product = compare[0];
  if (!product) return null;

  const close = (open: boolean) => !open && setPanel(null);
  const mzuzu = DELIVERY_ZONES[0];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-b-gray-200 dark:border-b-gray-800 py-5 -mt-2">
        <button type="button" className={actionClass} onClick={() => setPanel("compare")}>
          <RxBorderSplit className="text-lg" aria-hidden="true" />
          Compare
        </button>
        <button type="button" className={actionClass} onClick={() => setPanel("ask")}>
          <FaRegQuestionCircle className="text-lg" aria-hidden="true" />
          Ask a question
        </button>
        <button type="button" className={actionClass} onClick={() => setPanel("delivery")}>
          <TbTruckDelivery className="text-lg" aria-hidden="true" />
          Delivery &amp; Return
        </button>
        <button type="button" className={actionClass} onClick={() => setPanel("share")}>
          <FiShare2 className="text-lg" aria-hidden="true" />
          Share
        </button>
      </div>

      {/* Delivery and returns summary: details open in the dialog */}
      <div className="flex flex-col">
        <button
          type="button"
          onClick={() => setPanel("delivery")}
          className="border border-shop-light-bg/25 border-b-0 p-3 flex items-center gap-2.5 text-left hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
        >
          <Truck size={30} className="text-shop-blue shrink-0" aria-hidden="true" />
          <div>
            <p className="text-base font-semibold text-black dark:text-white">Delivery across Malawi</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {mzuzu ? `${mzuzu.area}: ${mzuzu.time}. ` : ""}Fee confirmed before dispatch.{" "}
              <span className="underline underline-offset-2">Delivery details</span>
            </p>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setPanel("delivery")}
          className="border border-lightColor/25 p-3 flex items-center gap-2.5 text-left hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
        >
          <CornerDownLeft size={30} className="text-shop-blue shrink-0" aria-hidden="true" />
          <div>
            <p className="text-base font-semibold text-black dark:text-white">Easy returns</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {RETURNS.returnWindowDays}-day returns on eligible items.{" "}
              <span className="underline underline-offset-2">Details</span>
            </p>
          </div>
        </button>
      </div>

      <Dialog open={panel === "compare"} onOpenChange={close}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <CompareContent items={compare} />
        </DialogContent>
      </Dialog>

      <Dialog open={panel === "ask"} onOpenChange={close}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <AskQuestion product={product} onDone={() => setPanel(null)} />
        </DialogContent>
      </Dialog>

      <Dialog open={panel === "delivery"} onOpenChange={close}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DeliveryReturns />
        </DialogContent>
      </Dialog>

      <Dialog open={panel === "share"} onOpenChange={close}>
        <DialogContent className="sm:max-w-md">
          <ShareProduct product={product} />
        </DialogContent>
      </Dialog>
    </>
  );
}

/* ---------------------------------- Compare --------------------------------- */

function CompareContent({ items }: { items: CompareItem[] }) {
  const [current, ...others] = items;

  const rows: { label: string; render: (p: CompareItem) => React.ReactNode }[] = [
    {
      label: "Price",
      render: (p) => (
        <div>
          <PriceFormatter amount={p.price} className="text-shop-dark-yellow font-bold" />
          {p.price && p.discount ? (
            <p className="text-xs text-gray-500 dark:text-gray-400">{p.discount}% off</p>
          ) : null}
        </div>
      ),
    },
    {
      label: "Rating",
      render: (p) =>
        p.ratingCount ? (
          <span className="inline-flex items-center gap-1.5">
            <StarRating value={p.ratingAverage ?? 0} size={13} />
            <span className="text-xs text-gray-600 dark:text-gray-400">
              {(p.ratingAverage ?? 0).toFixed(1)} ({p.ratingCount})
            </span>
          </span>
        ) : (
          <span className="text-xs text-gray-500 dark:text-gray-400">No reviews yet</span>
        ),
    },
    {
      label: "Availability",
      render: (p) =>
        (p.stock ?? 0) > 0 ? (
          <span className="text-green-700 dark:text-green-400 font-medium">In stock</span>
        ) : (
          <span className="text-red-600 dark:text-red-400 font-medium">Out of stock</span>
        ),
    },
    { label: "Brand", render: (p) => p.brand || "—" },
    { label: "Type", render: (p) => <span className="capitalize">{p.variant || "—"}</span> },
    {
      label: "Specifications",
      render: (p) => <span className="line-clamp-6 text-xs leading-relaxed">{p.specifications || "—"}</span>,
    },
  ];

  return (
    <>
      <DialogHeader>
        <DialogTitle>Compare similar products</DialogTitle>
        <DialogDescription>
          {others.length
            ? `${current.name} next to similar products from the same category.`
            : "We don't have similar products to compare with this one yet."}
        </DialogDescription>
      </DialogHeader>

      {others.length > 0 && (
        <div className="-mx-2 overflow-x-auto">
          <table
            className="w-full table-fixed border-separate border-spacing-x-2 text-sm"
            style={{ minWidth: 96 + items.length * 168 }}
          >
            <thead>
              <tr>
                <th className="w-24 sticky left-0 z-10 bg-background" />
                {items.map((p, i) => (
                  <th key={p.id} scope="col" className="align-top text-left font-normal pb-3">
                    <div className="relative mx-auto aspect-square w-full max-w-28 overflow-hidden rounded-lg bg-gray-50 dark:bg-gray-800">
                      {p.image && (
                        <Image src={p.image} alt="" fill sizes="112px" loading="eager" className="object-contain p-1" />
                      )}
                    </div>
                    <p className="mt-2 line-clamp-2 font-semibold text-gray-900 dark:text-white">{p.name}</p>
                    {i === 0 ? (
                      <span className="mt-1 inline-block rounded-full bg-shop-dark-yellow/15 px-2 py-0.5 text-[11px] font-semibold text-shop-dark-yellow dark:text-shop-golden">
                        This product
                      </span>
                    ) : (
                      <Link
                        href={`/product/${p.slug}`}
                        className="mt-1 inline-block text-xs font-medium text-shop-dark-yellow dark:text-shop-golden underline underline-offset-2"
                      >
                        View product
                      </Link>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-background border-t border-gray-100 dark:border-gray-800 py-2.5 text-left align-top text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400"
                  >
                    {row.label}
                  </th>
                  {items.map((p, i) => (
                    <td
                      key={p.id}
                      className={cn(
                        "border-t border-gray-100 dark:border-gray-800 py-2.5 align-top text-gray-800 dark:text-gray-200",
                        i === 0 && "bg-amber-50/50 dark:bg-amber-950/10"
                      )}
                    >
                      {row.render(p)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

/* ------------------------------- Ask a question ------------------------------ */

function AskQuestion({ product, onDone }: { product: CompareItem; onDone: () => void }) {
  const { user } = useUser();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [question, setQuestion] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // Fill in what we know about a signed-in customer
  useEffect(() => {
    if (!user) return;
    setName((n) => n || user.fullName || "");
    setEmail((e) => e || user.primaryEmailAddress?.emailAddress || "");
  }, [user]);

  const productUrl = typeof window !== "undefined" ? `${window.location.origin}/product/${product.slug}` : "";
  const whatsappText = encodeURIComponent(`Hi ${STORE.shortName}, I have a question about ${product.name}: ${productUrl}`);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError("Please enter your name.");
    if (question.trim().length < 10) return setError("Please write your question (at least 10 characters).");
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          topic: "Question about a product",
          message: `Product: ${product.name}\n${productUrl}\n\n${question.trim()}`,
          website,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Your question couldn't be sent. Please try again.");
      toast.success("Question sent! We'll reply to you by email.");
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Your question couldn't be sent. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Ask a question</DialogTitle>
        <DialogDescription>
          About <span className="font-medium text-gray-900 dark:text-white">{product.name}</span>. We&apos;ll reply to
          you by email.
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={submit} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="ask-name" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Your name *
            </label>
            <Input id="ask-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required className="mt-1" />
          </div>
          <div>
            <label htmlFor="ask-email" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Email *
            </label>
            <Input
              id="ask-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={200}
              required
              className="mt-1"
            />
          </div>
        </div>
        <div>
          <label htmlFor="ask-question" className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Your question *
          </label>
          <Textarea
            id="ask-question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            maxLength={2000}
            required
            placeholder="e.g. Does it come with a charger? Is there a warranty?"
            className="mt-1 min-h-28"
          />
        </div>
        {/* Hidden from people; bots that fill it are ignored */}
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        {error && (
          <p role="alert" className="rounded-md bg-red-50 dark:bg-red-950/30 px-3 py-2 text-sm text-red-700 dark:text-red-300">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between pt-1">
          <a
            href={`https://wa.me/${STORE.whatsapp}?text=${whatsappText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 text-sm font-medium text-green-700 dark:text-green-400 hover:underline"
          >
            <FaWhatsapp className="text-base" aria-hidden="true" /> Ask on WhatsApp instead
          </a>
          <button
            type="submit"
            disabled={sending}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-shop-dark-yellow hover:bg-shop-golden px-6 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-60"
          >
            {sending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Send question
          </button>
        </div>
      </form>
    </>
  );
}

/* ----------------------------- Delivery & Return ----------------------------- */

function DeliveryReturns() {
  return (
    <>
      <DialogHeader>
        <DialogTitle>Delivery &amp; Returns</DialogTitle>
        <DialogDescription>We deliver across Malawi from {STORE.location}.</DialogDescription>
      </DialogHeader>

      <section aria-labelledby="dr-delivery" className="space-y-2">
        <h3 id="dr-delivery" className="text-sm font-semibold text-gray-900 dark:text-white">
          Delivery times and fees
        </h3>
        <ul className="divide-y divide-gray-100 dark:divide-gray-800 rounded-lg border border-gray-100 dark:border-gray-800">
          {DELIVERY_ZONES.map((z) => (
            <li key={z.area} className="flex items-start justify-between gap-3 px-3 py-2.5 text-sm">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{z.area}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{z.places}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-gray-800 dark:text-gray-200">{z.time}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{describeFee(z.fee)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="dr-returns" className="space-y-2">
        <h3 id="dr-returns" className="text-sm font-semibold text-gray-900 dark:text-white">
          Returns and refunds
        </h3>
        <ul className="space-y-1.5 text-sm text-gray-700 dark:text-gray-300">
          {[
            `Changed your mind? Return eligible items within ${RETURNS.returnWindowDays} days of delivery.`,
            `Damaged, faulty or wrong item? Tell us within ${RETURNS.reportDamageWithinDays} days of delivery.`,
            `Approved refunds are paid back within ${RETURNS.refundTime}.`,
          ].map((t) => (
            <li key={t} className="flex gap-2">
              <Check className="h-4 w-4 shrink-0 text-green-600 dark:text-green-400 mt-0.5" aria-hidden="true" />
              {t}
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <Link href="/shipping-delivery" className="font-medium text-shop-dark-yellow dark:text-shop-golden underline underline-offset-2">
          Shipping &amp; Delivery policy
        </Link>
        <Link href="/returns-refunds" className="font-medium text-shop-dark-yellow dark:text-shop-golden underline underline-offset-2">
          Returns &amp; Refunds policy
        </Link>
      </div>
    </>
  );
}

/* ----------------------------------- Share ----------------------------------- */

function ShareProduct({ product }: { product: CompareItem }) {
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const url = typeof window !== "undefined" ? `${window.location.origin}/product/${product.slug}` : "";
  const text = `Check out ${product.name} at ${STORE.name}`;

  useEffect(() => setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function"), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy the link. Please copy it from the box.");
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title: product.name, text, url });
    } catch {
      // The customer closed the share sheet: nothing to do
    }
  };

  const u = encodeURIComponent(url);
  const t = encodeURIComponent(text);
  const targets = [
    { name: "WhatsApp", href: `https://wa.me/?text=${t}%20${u}`, icon: FaWhatsapp, color: "bg-[#25D366]" },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, icon: FaFacebookF, color: "bg-[#1877F2]" },
    { name: "X", href: `https://x.com/intent/post?text=${t}&url=${u}`, icon: FaXTwitter, color: "bg-black" },
    { name: "Email", href: `mailto:?subject=${encodeURIComponent(product.name)}&body=${t}%0A${u}`, icon: Mail, color: "bg-gray-600" },
  ];

  return (
    <>
      <DialogHeader>
        <DialogTitle>Share this product</DialogTitle>
        <DialogDescription>{product.name}</DialogDescription>
      </DialogHeader>

      <div className="grid grid-cols-4 gap-2">
        {targets.map(({ name, href, icon: Icon, color }) => (
          <a
            key={name}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-1.5 rounded-lg p-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5"
          >
            <span className={cn("flex h-11 w-11 items-center justify-center rounded-full text-white", color)}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            {name}
          </a>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <Input readOnly value={url} aria-label="Product link" onClick={(e) => e.currentTarget.select()} className="text-xs" />
        <button
          type="button"
          onClick={copy}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-gray-200 dark:border-gray-700 px-3 py-2 text-sm font-medium hover:bg-gray-50 dark:hover:bg-white/5"
        >
          {copied ? <Check className="h-4 w-4 text-green-600" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      {canNativeShare && (
        <button
          type="button"
          onClick={nativeShare}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-200 dark:border-gray-700 px-4 py-2 text-sm font-medium hover:bg-gray-50 dark:hover:bg-white/5"
        >
          <FiShare2 aria-hidden="true" /> More sharing options
        </button>
      )}
    </>
  );
}

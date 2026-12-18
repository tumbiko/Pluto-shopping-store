"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SignInButton, useUser } from "@clerk/nextjs";
import toast from "react-hot-toast";
import { Loader2, PackageCheck, PenLine, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

interface Existing {
  rating: number;
  title?: string;
  comment?: string;
  status?: string;
}

interface Eligibility {
  signedIn: boolean;
  canReview: boolean;
  /** Bought it, but hasn't marked the order as received yet */
  awaitingDelivery?: boolean;
  existing: Existing | null;
}

/** "Write a review" panel: sign-in prompt, buyer check, and the review form. */
export default function WriteReview({ productId }: { productId: string }) {
  const { isLoaded, isSignedIn } = useUser();
  const router = useRouter();
  const [elig, setElig] = useState<Eligibility | null>(null);
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return;
    let cancelled = false;
    fetch(`/api/reviews?productId=${encodeURIComponent(productId)}`)
      .then((r) => r.json())
      .then((data: Eligibility) => {
        if (cancelled) return;
        setElig(data);
        if (data.existing) {
          setRating(data.existing.rating);
          setTitle(data.existing.title ?? "");
          setComment(data.existing.comment ?? "");
        }
        // Stars tapped on the "Rate your purchase" card arrive as ?rate=1..5
        const preset = Number(new URLSearchParams(window.location.search).get("rate"));
        if (data.canReview && preset >= 1 && preset <= 5) setRating(preset);
        // Opened from a "Write a review" link → show the form straight away
        if (data.canReview && window.location.hash === "#write-review" && (!data.existing || preset)) setOpen(true);
      })
      .catch(() => !cancelled && setElig({ signedIn: true, canReview: false, existing: null }));
    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, productId]);

  // Bring the form into view when it was opened from a "Write a review" link
  useEffect(() => {
    if (open && window.location.hash === "#write-review") {
      document.getElementById("write-review")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!rating) return setError("Please choose a star rating.");
    if (comment.trim().length < 10) return setError("Please write at least a sentence (10+ characters).");
    setSaving(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, title, comment }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Your review couldn't be saved.");
      toast.success(data.updated ? "Your review has been updated." : "Thanks! Your review has been posted.");
      setElig((prev) => (prev ? { ...prev, existing: { rating, title, comment, status: prev.existing?.status } } : prev));
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Your review couldn't be saved.");
    } finally {
      setSaving(false);
    }
  };

  const box = "rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-[#151515] p-5";

  if (!isLoaded) return null;

  if (!isSignedIn) {
    return (
      <div className={box}>
        <p className="font-semibold text-gray-900 dark:text-white">Bought this product?</p>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Sign in to share your experience with other shoppers.</p>
        <SignInButton mode="modal">
          <Button variant="outline" className="mt-3 rounded-full">
            Sign in to write a review
          </Button>
        </SignInButton>
      </div>
    );
  }

  if (!elig) {
    return (
      <div className={cn(box, "flex items-center gap-2 text-sm text-gray-500")}>
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking if you can review this product…
      </div>
    );
  }

  if (!elig.canReview && !elig.existing && elig.awaitingDelivery) {
    return (
      <div className={cn(box, "flex gap-3")}>
        <PackageCheck className="h-5 w-5 shrink-0 text-green-600 dark:text-green-400 mt-0.5" aria-hidden="true" />
        <div className="text-sm text-gray-600 dark:text-gray-400">
          <p>
            <span className="font-semibold text-gray-900 dark:text-white">Thanks for your order!</span> You can review this
            product once it arrives. When you have it, tap &ldquo;I&apos;ve received my order&rdquo; on your Orders page.
          </p>
          <Link
            href="/trackdelivery"
            className="mt-2 inline-block font-medium text-shop-dark-yellow dark:text-shop-golden underline underline-offset-2"
          >
            Go to my orders
          </Link>
        </div>
      </div>
    );
  }

  if (!elig.canReview && !elig.existing) {
    return (
      <div className={cn(box, "flex gap-3")}>
        <ShieldCheck className="h-5 w-5 shrink-0 text-green-600 dark:text-green-400 mt-0.5" aria-hidden="true" />
        <p className="text-sm text-gray-600 dark:text-gray-400">
          <span className="font-semibold text-gray-900 dark:text-white">Reviews are from verified buyers only.</span> Once
          you&apos;ve bought this product and it has arrived, you can review it here.
        </p>
      </div>
    );
  }

  if (!open) {
    return (
      <div className={cn(box, "flex flex-wrap items-center justify-between gap-3")}>
        <div>
          <p className="font-semibold text-gray-900 dark:text-white">
            {elig.existing ? "You've reviewed this product" : "You bought this product"}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {elig.existing
              ? elig.existing.status === "hidden"
                ? "Your review isn't currently shown on the site. Contact us if you think this is a mistake."
                : "Changed your mind? You can update your review at any time."
              : "Help other shoppers by sharing your experience."}
          </p>
        </div>
        <Button
          onClick={() => setOpen(true)}
          className="rounded-full bg-shop-dark-yellow hover:bg-shop-golden text-white font-semibold"
        >
          <PenLine className="mr-2 h-4 w-4" aria-hidden="true" />
          {elig.existing ? "Edit your review" : "Write a review"}
        </Button>
      </div>
    );
  }

  const shown = hover || rating;

  return (
    <form id="write-review" onSubmit={submit} className={cn(box, "space-y-4 scroll-mt-24")}>
      <p className="font-semibold text-gray-900 dark:text-white">{elig.existing ? "Edit your review" : "Write a review"}</p>

      <div>
        <p id="rating-label" className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Your rating *
        </p>
        <div className="flex items-center gap-3">
          <div role="radiogroup" aria-labelledby="rating-label" className="flex" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} star${n > 1 ? "s" : ""}: ${LABELS[n]}`}
                onClick={() => setRating(n)}
                onMouseEnter={() => setHover(n)}
                onFocus={() => setHover(n)}
                onBlur={() => setHover(0)}
                className={cn(
                  "p-0.5 rounded transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-shop-dark-yellow",
                  n <= shown ? "text-amber-400" : "text-gray-300 dark:text-gray-600"
                )}
              >
                <svg width="30" height="30" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
                </svg>
              </button>
            ))}
          </div>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300 min-w-20" aria-live="polite">
            {LABELS[shown]}
          </span>
        </div>
      </div>

      <div>
        <label htmlFor="review-title" className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Title (optional)
        </label>
        <Input
          id="review-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={100}
          placeholder="Sum it up in a few words"
          className="mt-1.5 bg-white dark:bg-[#121212]"
        />
      </div>

      <div>
        <label htmlFor="review-comment" className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Your review *
        </label>
        <Textarea
          id="review-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={2000}
          required
          placeholder="What did you like or dislike? How are you using it?"
          className="mt-1.5 min-h-32 bg-white dark:bg-[#121212]"
        />
        <p className="mt-1 text-right text-xs text-gray-400">{comment.length}/2000</p>
      </div>

      {error && (
        <p role="alert" className="rounded-md bg-red-50 dark:bg-red-950/30 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="submit"
          disabled={saving}
          className="rounded-full bg-shop-dark-yellow hover:bg-shop-golden text-white font-semibold px-6"
        >
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
          {elig.existing ? "Update review" : "Post review"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="rounded-full">
          Cancel
        </Button>
        <p className="w-full text-xs text-gray-500 dark:text-gray-400">
          Your first name and last initial are shown with your review.
        </p>
      </div>
    </form>
  );
}

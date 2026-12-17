"use client";

import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { CONTACT_TOPICS } from "@/lib/storeInfo";

const EMPTY = { name: "", email: "", phone: "", orderNumber: "", topic: CONTACT_TOPICS[0] as string, message: "", website: "" };

export default function ContactForm() {
  const { user } = useUser();
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  // Prefill from the signed-in account
  useEffect(() => {
    if (!user) return;
    setForm((f) => ({
      ...f,
      name: f.name || user.fullName || "",
      email: f.email || user.primaryEmailAddress?.emailAddress || "",
    }));
  }, [user]);

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Your message couldn't be sent. Please try again.");
      setStatus("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Your message couldn't be sent. Please try again.");
      setStatus("idle");
    }
  };

  if (status === "sent") {
    return (
      <div role="status" className="rounded-xl border border-green-200 dark:border-green-900/50 bg-green-50 dark:bg-green-950/20 p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-green-600 dark:text-green-400" aria-hidden="true" />
        <p className="mt-3 !mb-1 font-semibold text-gray-900 dark:text-white">Thanks, your message has been sent.</p>
        <p className="!mb-4 text-sm text-gray-600 dark:text-gray-400">
          We&apos;ll reply to <strong>{form.email}</strong> as soon as we can during business hours.
        </p>
        <Button
          type="button"
          variant="outline"
          className="rounded-full"
          onClick={() => {
            setForm((f) => ({ ...EMPTY, name: f.name, email: f.email }));
            setStatus("idle");
          }}
        >
          Send another message
        </Button>
      </div>
    );
  }

  const field =
    "mt-1.5 bg-white dark:bg-[#121212] border-gray-300 dark:border-gray-700 focus-visible:ring-shop-dark-yellow";

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate={false}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="c-name">Your name *</Label>
          <Input id="c-name" className={field} value={form.name} onChange={set("name")} required minLength={2} maxLength={100} autoComplete="name" />
        </div>
        <div>
          <Label htmlFor="c-email">Email *</Label>
          <Input id="c-email" type="email" className={field} value={form.email} onChange={set("email")} required maxLength={200} autoComplete="email" />
        </div>
        <div>
          <Label htmlFor="c-phone">Phone (optional)</Label>
          <Input id="c-phone" type="tel" inputMode="tel" className={field} value={form.phone} onChange={set("phone")} maxLength={30} autoComplete="tel" placeholder="e.g. 0991 234 567" />
        </div>
        <div>
          <Label htmlFor="c-order">Order number (optional)</Label>
          <Input id="c-order" className={field} value={form.orderNumber} onChange={set("orderNumber")} maxLength={60} placeholder="e.g. order-1797530565620" />
        </div>
      </div>

      <div>
        <Label htmlFor="c-topic">What can we help with?</Label>
        <select
          id="c-topic"
          value={form.topic}
          onChange={set("topic")}
          className="mt-1.5 w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#121212] px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-shop-dark-yellow"
        >
          {CONTACT_TOPICS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div>
        <Label htmlFor="c-message">Message *</Label>
        <Textarea id="c-message" className={`${field} min-h-36`} value={form.message} onChange={set("message")} required minLength={10} maxLength={3000} />
      </div>

      {/* Honeypot for bots: hidden from people and screen readers */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="c-website">Website</label>
        <input id="c-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
      </div>

      {error && (
        <p role="alert" className="!mb-0 rounded-md bg-red-50 dark:bg-red-950/30 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          {error}
        </p>
      )}

      <Button
        type="submit"
        disabled={status === "sending"}
        className="w-full sm:w-auto rounded-full bg-shop-dark-yellow hover:bg-shop-golden text-white font-semibold px-8"
      >
        {status === "sending" ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> Sending…
          </>
        ) : (
          "Send message"
        )}
      </Button>
    </form>
  );
}

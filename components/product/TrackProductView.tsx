"use client";

import { useEffect } from "react";

/** Records one view of this product per browser session (for the admin dashboard) */
export default function TrackProductView({ productId }: { productId: string }) {
  useEffect(() => {
    const key = `viewed:${productId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // Private mode etc.: still count it
    }
    const body = JSON.stringify({ productId });
    const sent = navigator.sendBeacon?.("/api/track/view", new Blob([body], { type: "application/json" }));
    if (!sent) {
      fetch("/api/track/view", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(
        () => {}
      );
    }
  }, [productId]);
  return null;
}

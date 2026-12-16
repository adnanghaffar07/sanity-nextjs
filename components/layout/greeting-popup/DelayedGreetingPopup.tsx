"use client";

// Loads the greeting popup 8s after page load, so it doesn't compete with the
// page's main content. Visitors who already closed it never download it.

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { TIMINGS, hasSeenPopup } from "./content";

const GreetingPopup = dynamic(() => import("./GreetingPopup"), { ssr: false });

export default function DelayedGreetingPopup() {
  const [ready, setReady] = useState(false);
  // No popup on the thank-you page: the visitor has just sent their details.
  const onThankYouPage = usePathname()?.replace(/\/+$/, "") === "/thankyou";

  useEffect(() => {
    if (hasSeenPopup()) return;
    const timer = window.setTimeout(() => setReady(true), TIMINGS.mountDelayMs);
    return () => window.clearTimeout(timer);
  }, []);

  return ready && !onThankYouPage ? <GreetingPopup /> : null;
}

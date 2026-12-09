"use client";

// A link that glides down to the page's inquiry form instead of jumping.
// The plain href keeps it working before JavaScript loads. People who ask
// their system for reduced motion get an instant scroll.

import type { MouseEvent, ReactNode } from "react";
import { INQUIRY_FORM_ID } from "./lead-pages";

export default function ScrollToFormLink({ className, children }: { className?: string; children: ReactNode }) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    const form = document.getElementById(INQUIRY_FORM_ID);
    if (!form) return;
    event.preventDefault();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  return (
    <a href={`#${INQUIRY_FORM_ID}`} onClick={handleClick} className={className}>
      {children}
    </a>
  );
}

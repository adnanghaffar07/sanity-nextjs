// Hands a finished form submission to the /thankyou page, which records the
// conversion. Kept in sessionStorage so a reload, a bookmark or a direct visit
// to /thankyou doesn't count as a second lead.

import type { FormId } from "@/lib/forms/catalog";

const KEY = "ca:pending-conversion";
/** Older than this, a stored submission is stale and not counted. */
const MAX_AGE_MS = 10 * 60 * 1000;

export type PendingConversion = { formId: FormId; firstName?: string; at: number };

export function markConversion(formId: FormId, name?: string) {
  const firstName = name?.trim().split(/\s+/)[0] || undefined;
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ formId, firstName, at: Date.now() }));
  } catch {
    // Storage blocked (private mode): the thank-you page still shows, untracked.
  }
}

/** Returns the pending submission once, then forgets it. */
export function consumeConversion(): PendingConversion | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as PendingConversion;
    return Date.now() - value.at <= MAX_AGE_MS ? value : null;
  } catch {
    return null;
  }
}

/** The Google Tag Manager event the existing conversion triggers listen for. */
export function pushConversionEvent(formId: FormId) {
  const w = window as Window & { dataLayer?: Record<string, unknown>[] };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event: "formSubmission", form: "contactForm", formId, conversionPage: "/thankyou" });
}

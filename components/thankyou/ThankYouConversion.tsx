"use client";

import { useEffect, useState } from "react";
import { consumeConversion, pushConversionEvent } from "@/lib/forms/client/conversion";

/**
 * Records the conversion for the form the visitor just sent, once, and greets
 * them by first name. A reload or a direct visit records nothing.
 */
export default function ThankYouConversion() {
  const [firstName, setFirstName] = useState<string>();

  useEffect(() => {
    const pending = consumeConversion();
    if (!pending) return;
    pushConversionEvent(pending.formId);
    setFirstName(pending.firstName);
  }, []);

  return (
    <h1 className="text-3xl font-bold leading-tight text-[#0B1F33] sm:text-4xl">
      {firstName ? `Thank you, ${firstName}!` : "Thank you!"}
    </h1>
  );
}

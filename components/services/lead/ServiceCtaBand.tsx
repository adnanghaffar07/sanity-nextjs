// A call-to-action band on a lead-generation service page. Its button scrolls
// to the page's inquiry form (ServiceInquirySection).

import type { LeadPage } from "./lead-pages";
import ScrollToFormLink from "./ScrollToFormLink";

const COPY = {
  // Near the top, after the hero.
  quote: {
    heading: (service: string) => `Planning your ${service} project?`,
    text: "Share a few details about what you need and we'll send you a quote, with no commitment.",
    button: "Request a Quote",
  },
  // After the main service details.
  discuss: {
    heading: (service: string) => `Let's talk about your ${service} project`,
    text: "Tell us what you want to build and we'll suggest an approach, a timeline and a budget that fit.",
    button: "Discuss Your Project",
  },
} as const;

export default function ServiceCtaBand({ page, variant }: { page: LeadPage; variant: keyof typeof COPY }) {
  const copy = COPY[variant];
  return (
    <section className="bg-white px-5 py-10 md:px-10 md:py-12">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 rounded-3xl bg-[#0B1F33] px-6 py-8 text-white sm:px-10 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold leading-tight md:text-3xl">{copy.heading(page.service)}</h2>
          <p className="mt-3 text-base leading-7 text-slate-200">{copy.text}</p>
        </div>
        <ScrollToFormLink className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#f7e022] px-6 py-3.5 text-base font-semibold text-slate-900 transition hover:bg-[#e6c91e]">
          {copy.button}
        </ScrollToFormLink>
      </div>
    </section>
  );
}

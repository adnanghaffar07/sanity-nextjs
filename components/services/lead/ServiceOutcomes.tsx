// "What to expect": typical outcome ranges for the service, shown above the
// inquiry form. These are estimates, so the section says so plainly; measured
// results for named clients live in the case study next to the form.

import type { LeadPage } from "./lead-pages";

export default function ServiceOutcomes({ page }: { page: LeadPage }) {
  return (
    <section aria-labelledby="outcomes-heading" className="bg-white px-5 py-14 md:px-10 md:py-20">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-[#1D92FB]">What to expect</p>
        <h2 id="outcomes-heading" className="mt-3 max-w-3xl text-3xl font-bold leading-tight text-[#0B1F33] md:text-4xl">
          Typical outcomes of {page.service}
        </h2>
        <dl className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {page.outcomes.map((o) => (
            <div key={o.value} className="flex flex-col-reverse justify-end rounded-2xl bg-[#EEF6FF] p-6">
              <dt className="mt-3 text-base leading-7 text-slate-700">{o.label}</dt>
              <dd className="text-3xl font-bold text-[#0B1F33]">{o.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 max-w-3xl text-sm leading-6 text-slate-500">
          Typical ranges from comparable projects and industry benchmarks, not results for a specific client. Your
          figures depend on scope and are set out in your quote.
        </p>
      </div>
    </section>
  );
}

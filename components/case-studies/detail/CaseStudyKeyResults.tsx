import type { KeyResult } from "@/sanity/lib/case-studies";

// Measured outcomes as large figures, under the top image. Hidden when the
// case study has none.
export default function CaseStudyKeyResults({ results, color }: { results: KeyResult[] | null; color: string | null }) {
  const items = (results ?? []).filter((r) => r.value && r.label);
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="key-results-heading" className="bg-white px-6 py-12 md:px-16 md:py-16">
      <div className="mx-auto max-w-6xl">
        <h2 id="key-results-heading" className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Project highlights
        </h2>
        <dl className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((r) => (
            // Label after the figure in reading order would be "4.7★ Chrome Web Store rating";
            // flex-col-reverse shows the figure on top while dt stays first for screen readers.
            <div key={r._key} className="flex flex-col-reverse justify-end border-l-4 pl-5" style={{ borderColor: color || "#1D92FB" }}>
              <dt className="mt-2 text-base leading-6 text-slate-600">{r.label}</dt>
              <dd className={`font-bold text-[#0B1F33] ${r.value!.length > 6 ? "text-3xl md:text-4xl" : "text-4xl md:text-5xl"}`}>{r.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

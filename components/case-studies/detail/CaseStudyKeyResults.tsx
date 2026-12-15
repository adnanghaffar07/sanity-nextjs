import type { KeyResult } from "@/sanity/lib/case-studies";

// "Project highlights": the case study's key figures in a card that overlaps
// the bottom of the top image. Hidden when the case study has none.

const COLUMNS: Record<number, string> = {
  1: "",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
};

// Shorter figures ("4.7★") read best large; longer ones ("Before + after") step down so they fit on one line.
const figureSize = (value: string) =>
  value.length <= 6 ? "text-4xl md:text-5xl" : value.length <= 10 ? "text-3xl md:text-4xl" : "text-2xl md:text-3xl";

export default function CaseStudyKeyResults({
  name,
  results,
  color,
}: {
  name: string | null;
  results: KeyResult[] | null;
  color: string | null;
}) {
  const items = (results ?? []).filter((r) => r.value && r.label).slice(0, 4);
  if (items.length === 0) return null;
  const accent = color || "#1D92FB";

  return (
    <section aria-labelledby="key-results-heading" className="relative z-10 px-6 pb-4 pt-8 md:px-16 lg:-mt-20 lg:pt-0">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-slate-900/10 ring-1 ring-slate-200">
        <div aria-hidden="true" className="h-1.5" style={{ backgroundColor: accent }} />
        {/* Title beside up to three figures; above four, so each figure keeps enough width. */}
        <div className={`grid gap-8 p-7 md:p-10 lg:gap-12 ${items.length < 4 ? "lg:grid-cols-[13rem_1fr]" : ""}`}>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: accent }}>
              Project highlights
            </p>
            <h2 id="key-results-heading" className="mt-2 text-2xl font-bold leading-tight text-[#0B1F33] md:text-3xl">
              {name ? `${name.trim()} at a glance` : "At a glance"}
            </h2>
          </div>
          <dl className={`grid gap-x-8 gap-y-8 ${COLUMNS[items.length]}`}>
            {items.map((r) => (
              // The figure shows above its label; dt stays first so screen readers read "label: figure".
              <div
                key={r._key}
                className="flex flex-col-reverse justify-end lg:border-l lg:border-slate-200 lg:pl-8 lg:first:border-l-0 lg:first:pl-0"
              >
                <dt className="mt-2 text-base leading-6 text-slate-600">{r.label}</dt>
                <dd
                  className={`font-bold leading-tight tracking-tight text-[#0B1F33] ${figureSize(r.value!)}`}
                >
                  {r.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

// The case study shown next to the inquiry form on a lead-generation service
// page: image, one-line summary, and its measured results when it has them
// (otherwise its result headings). Hidden if the case study can't be loaded.

import Link from "next/link";
import SanityImage from "@/components/ui/SanityImage";
import { getCaseStudyHighlight } from "@/sanity/lib/case-studies";

export default async function ServiceCaseStudy({ slug }: { slug: string }) {
  const study = await getCaseStudyHighlight(slug);
  if (!study) return null;

  const figures = (study.keyResults ?? []).filter((r) => r.value && r.label).slice(0, 3);
  const headings = figures.length ? [] : (study.resultHeadings ?? []).slice(0, 3);
  const name = study.title.trim();

  return (
    // Same corners and shadow as the form card beside it. isolate makes the rounded
    // clip apply to the image too, so its corners stay smooth.
    <article className="isolate overflow-hidden rounded-3xl bg-white shadow-xl shadow-slate-900/5 ring-1 ring-slate-200 lg:mt-10">
      {study.image && (
        <div className="relative aspect-[16/9] overflow-hidden rounded-t-3xl bg-slate-100">
          <SanityImage image={study.image} alt="" fill sizes="(min-width: 1024px) 420px, 100vw" className="object-cover" />
        </div>
      )}
      <div className="p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#1D92FB]">Case study</p>
        <h3 className="mt-2 text-xl font-bold text-[#0B1F33]">{name}</h3>
        {study.description && <p className="mt-2 text-base leading-7 text-slate-700">{study.description}</p>}

        {figures.length > 0 && (
          <dl className={`mt-5 grid grid-cols-2 gap-4 ${figures.length > 2 ? "sm:grid-cols-3" : ""}`}>
            {figures.map((r) => (
              <div key={r._key} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-sm leading-5 text-slate-600">{r.label}</dt>
                <dd className={`font-bold text-[#0B1F33] ${r.value!.length > 6 ? "text-xl" : "text-2xl"}`}>{r.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {headings.length > 0 && (
          <ul className="mt-5 space-y-2">
            {headings.map((h) => (
              <li key={h} className="flex gap-2 text-base text-slate-700">
                <span aria-hidden="true" className="text-[#1D92FB]">✓</span>
                {h}
              </li>
            ))}
          </ul>
        )}

        <Link
          href={`/case-studies/${study.slug}`}
          className="mt-6 inline-flex font-semibold text-[#1D92FB] underline underline-offset-2 hover:text-blue-700"
        >
          Read the {name} case study
        </Link>
      </div>
    </article>
  );
}

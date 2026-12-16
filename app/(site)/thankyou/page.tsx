import type { Metadata } from "next";
import Link from "next/link";
import ThankYouConversion from "@/components/thankyou/ThankYouConversion";

export const metadata: Metadata = {
  title: "Thank You | CodeAutomation",
  description: "We've received your request. Book a free consultation to talk it through.",
  robots: { index: false, follow: false },
};

const CALENDLY_URL =
  "https://calendly.com/adnanghaffar/codeautomation?utm_source=website&utm_campaign=thank-you";

const NEXT_STEPS = [
  "Our team reviews your request.",
  "A specialist contacts you by email or phone.",
  "We agree on scope, timeline and a quote, with no obligation.",
];

export default function ThankYouPage() {
  return (
    // data-hide-footer-form: no second form under this one.
    <main data-hide-footer-form className="bg-slate-50 px-5 pb-20 pt-36 md:pt-44">
      <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 text-center shadow-xl shadow-slate-900/5 ring-1 ring-slate-200 sm:p-12">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M20 7L9 18l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <ThankYouConversion />
        <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-slate-600">
          We&apos;ve received your request. Want to move faster? Pick a time for a free 30-minute
          consultation now.
        </p>

        <a
          href={CALENDLY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1d92fb] px-6 py-3 text-base font-semibold text-white shadow-lg shadow-blue-500/20 transition hover:bg-blue-600 sm:w-auto"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="2" />
            <path d="M16 3v4M8 3v4M3 10h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Book a Consultation
        </a>

        <div className="mt-10 border-t border-slate-200 pt-8 text-left">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">What happens next</h2>
          <ol className="mt-4 space-y-3">
            {NEXT_STEPS.map((step, i) => (
              <li key={step} className="flex gap-3 text-slate-700">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-[#1d92fb]">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium">
          <Link href="/case-studies" className="text-[#1d92fb] hover:underline">
            See our case studies
          </Link>
          <Link href="/" className="text-slate-500 hover:underline">
            Back to homepage
          </Link>
        </div>
      </div>
    </main>
  );
}

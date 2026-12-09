// Inquiry form section near the bottom of a lead-generation service page. The
// page's calls to action scroll here (id INQUIRY_FORM_ID).

import Link from "next/link";
import ServiceInquiryForm from "./ServiceInquiryForm";
import { BOOKING_URL, INQUIRY_FORM_ID, type LeadPage } from "./lead-pages";

export default function ServiceInquirySection({ page }: { page: LeadPage }) {
  return (
    <section id={INQUIRY_FORM_ID} aria-labelledby="inquiry-heading" className="scroll-mt-28 bg-[#EEF6FF] px-5 py-14 md:px-10 md:py-20">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#1D92FB]">Request a quote</p>
          <h2 id="inquiry-heading" className="mt-3 text-3xl font-bold leading-tight text-[#0B1F33] md:text-4xl">
            Get a quote for {page.service}
          </h2>
          <p className="mt-4 text-lg leading-8 text-slate-700">
            Tell us what you need in a few sentences. We&apos;ll come back with questions, a suggested approach and a quote for your project.
          </p>
          <p className="mt-6 text-base text-slate-700">
            Prefer to talk it through?{" "}
            <Link href={BOOKING_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#1D92FB] underline underline-offset-2 hover:text-blue-700">
              Book a Consultation
            </Link>
          </p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-xl shadow-slate-900/5 ring-1 ring-slate-200 sm:p-8 lg:col-span-7">
          <ServiceInquiryForm page={page} />
        </div>
      </div>
    </section>
  );
}

// Service pages used as Google Ads landing pages. Each gets a short inquiry
// form near the bottom and "Request a Quote" / "Discuss Your Project" calls to
// action that scroll to it (see ServiceInquirySection and ServiceCtaBand).
// Keyed by the page's address under /services/. Add a page here to give it the
// same treatment; the page's own Sanity content is not changed.

export interface LeadPage {
  /** Service name as used in the Google Ads keyword theme. */
  service: string;
  /** The one project question on the form. */
  question: string;
  placeholder: string;
  /** Address of the case study shown next to the form (Sanity "caseStudy" slug). */
  caseStudy: string;
  /**
   * Typical outcomes shown above the form. Estimates from comparable projects
   * and industry benchmarks, labelled on the page as typical ranges. Never
   * attributed to a named client; client figures belong in a case study.
   */
  outcomes: Outcome[];
}

export interface Outcome {
  value: string;
  label: string;
}

export const LEAD_PAGES: Record<string, LeadPage> = {
  "ai-agent-development-services": {
    service: "AI Agent Development",
    question: "What should your AI agent do?",
    placeholder: "For example: qualify inbound leads, answer support tickets, or update our CRM after every call.",
    caseStudy: "heyou",
    outcomes: [
      { value: "10–20 hrs", label: "a week back for each person whose routine tasks the agent takes over" },
      { value: "40–60%", label: "less time spent on the repetitive tasks the agent takes over" },
      { value: "24/7", label: "coverage, with replies to leads and requests in seconds instead of hours" },
      { value: "4–8 weeks", label: "from the first workshop to a working agent in production" },
    ],
  },
  "custom-software-development-services": {
    service: "Custom Software Development",
    question: "What software do you need built?",
    placeholder: "For example: a customer portal, an internal dashboard, or replacing spreadsheets with a web app.",
    caseStudy: "rubix",
    outcomes: [
      { value: "15–25 hrs", label: "a week saved per team on manual data entry, copying and reporting" },
      { value: "30–50%", label: "less manual work in the processes the software replaces" },
      { value: "8–16 weeks", label: "to a first production release for a typical MVP" },
      { value: "2 weeks", label: "between working demos, so you see progress throughout" },
    ],
  },
  "mobile-app-development-services": {
    service: "Mobile App Development",
    question: "What mobile app do you want to build?",
    placeholder: "For example: an iOS and Android app for booking appointments, with payments and notifications.",
    caseStudy: "g3ms",
    outcomes: [
      { value: "5–10 hrs", label: "a week saved per field or office team once paper forms and calls move into the app" },
      { value: "1 codebase", label: "for iOS and Android, so new features ship to both at once" },
      { value: "30–40%", label: "lower build cost than two separate native apps" },
      { value: "10–14 weeks", label: "to an App Store and Google Play launch for a typical MVP" },
    ],
  },
};

export const leadPageFor = (slug?: string): LeadPage | undefined => (slug ? LEAD_PAGES[slug] : undefined);

/**
 * Where the calls to action scroll to. The same id the older "scroll to form"
 * buttons use, so on these pages they land on this form too.
 */
export const INQUIRY_FORM_ID = "contact-box";

export const BOOKING_URL = "https://calendly.com/adnanghaffar/codeautomation?utm_source=website&utm_campaign=services";

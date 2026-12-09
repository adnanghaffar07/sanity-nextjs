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
}

export const LEAD_PAGES: Record<string, LeadPage> = {
  "ai-agent-development-services": {
    service: "AI Agent Development",
    question: "What should your AI agent do?",
    placeholder: "For example: qualify inbound leads, answer support tickets, or update our CRM after every call.",
  },
  "custom-software-development-services": {
    service: "Custom Software Development",
    question: "What software do you need built?",
    placeholder: "For example: a customer portal, an internal dashboard, or replacing spreadsheets with a web app.",
  },
  "mobile-app-development-services": {
    service: "Mobile App Development",
    question: "What mobile app do you want to build?",
    placeholder: "For example: an iOS and Android app for booking appointments, with payments and notifications.",
  },
};

export const leadPageFor = (slug?: string): LeadPage | undefined => (slug ? LEAD_PAGES[slug] : undefined);

/**
 * Where the calls to action scroll to. The same id the older "scroll to form"
 * buttons use, so on these pages they land on this form too.
 */
export const INQUIRY_FORM_ID = "contact-box";

export const BOOKING_URL = "https://calendly.com/adnanghaffar/codeautomation?utm_source=website&utm_campaign=services";

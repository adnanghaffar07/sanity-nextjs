// Renders a new section-based Service Page (Sanity type `servicePage`).

import type { ReactElement } from "react";
import type { LinkMap } from "./links";
import {
  HeroSection,
  IntroSection,
  ProblemSection,
  ServicesGridSection,
  ImageCardsSection,
} from "./sections-top";
import {
  IconGridSection,
  ComparisonSection,
  CtaBannerSection,
  IndustriesSection,
  ProcessSection,
} from "./sections-middle";
import {
  InsteadOfSection,
  BenefitsSection,
  TechStackSection,
  FaqSection,
  FinalCtaSection,
} from "./sections-bottom";
import { HeroFormSection, HeroBannerSection } from "./sections-hero-form";
import { SubServicesSection } from "./sections-subservices";
import { leadPageFor, type LeadPage } from "@/components/services/lead/lead-pages";
import ServiceCtaBand from "@/components/services/lead/ServiceCtaBand";
import ServiceInquirySection from "@/components/services/lead/ServiceInquirySection";

// Sanity section type → component. Keep in sync with
// sanity/schemas/service-page/sections.ts (SECTION_TYPES).
// (Some sections are async server components, e.g. Sub-Services.)
type SectionProps = {
  // Each component declares its own data shape; `never` lets every one fit
  // this map, and the section is handed over once in the renderer below.
  data: never;
  links: LinkMap;
  anchorId?: string;
  pageTitle?: string;
  pageId?: string;
  pageSlug?: string;
};
type SectionComponent = (props: SectionProps) => ReactElement | null | Promise<ReactElement | null>;

const SECTION_COMPONENTS: Record<string, SectionComponent> = {
  spHero: HeroSection,
  spHeroForm: HeroFormSection,
  spHeroBanner: HeroBannerSection,
  spIntro: IntroSection,
  spProblem: ProblemSection,
  spServicesGrid: ServicesGridSection,
  spImageCards: ImageCardsSection,
  spIconGrid: IconGridSection,
  spComparison: ComparisonSection,
  spCtaBanner: CtaBannerSection,
  spIndustries: IndustriesSection,
  spProcess: ProcessSection,
  spInsteadOf: InsteadOfSection,
  spBenefits: BenefitsSection,
  spTechStack: TechStackSection,
  spFaq: FaqSection,
  spFinalCta: FinalCtaSection,
  spSubServices: SubServicesSection,
};

// One section from Sanity. Its other fields depend on `_type`; each section
// component declares the exact shape it reads ("any" is the boundary
// between CMS data and those typed components).
const HERO_TYPES = new Set(["spHero", "spHeroForm", "spHeroBanner"]);

/**
 * On Google Ads landing pages (lead-pages.ts), add a "Request a Quote" band
 * after the hero, a "Discuss Your Project" band after the services grid, and
 * the inquiry form before the FAQ (or at the end). The page's own sections
 * are unchanged.
 */
function withLeadSections(rendered: { type: string; node: ReactElement }[], lead: LeadPage): ReactElement[] {
  const out: ReactElement[] = [];
  let quoteAdded = false;
  let discussAdded = false;
  let formAdded = false;
  for (const { type, node } of rendered) {
    if (type === "spFaq" && !formAdded) {
      out.push(<ServiceInquirySection key="lead-form" page={lead} />);
      formAdded = true;
    }
    out.push(node);
    if (HERO_TYPES.has(type) && !quoteAdded) {
      out.push(<ServiceCtaBand key="lead-quote" page={lead} variant="quote" />);
      quoteAdded = true;
    }
    if (type === "spServicesGrid" && !discussAdded) {
      out.push(<ServiceCtaBand key="lead-discuss" page={lead} variant="discuss" />);
      discussAdded = true;
    }
  }
  if (!formAdded) out.push(<ServiceInquirySection key="lead-form" page={lead} />);
  return out;
}

export type ServiceSection = { _key: string; _type: string; hidden?: boolean; anchorId?: string } & Record<string, any>;

export default function ServicePageRenderer({
  sections,
  links,
  pageTitle,
  pageId,
  pageSlug,
}: {
  sections: ServiceSection[] | undefined;
  links: LinkMap;
  /** Page title, passed to sections that need it (e.g. the lead form). */
  pageTitle?: string;
  /** Page id + address, used by the automatic Sub-Services section. */
  pageId?: string;
  pageSlug?: string;
}) {
  const lead = leadPageFor(pageSlug);
  const rendered = (sections || [])
    .filter((section) => !section.hidden)
    .flatMap((section) => {
      const Component = SECTION_COMPONENTS[section._type];
      if (!Component) {
        if (process.env.NODE_ENV !== "production") {
          console.warn(`No component for service page section "${section._type}"`);
        }
        return [];
      }
      return [
        {
          type: section._type,
          node: <Component key={section._key} data={section as never} links={links} anchorId={section.anchorId} pageTitle={pageTitle} pageId={pageId} pageSlug={pageSlug} />,
        },
      ];
    });

  return (
    // data-hide-footer-form: these pages end with their own call to action, so
    // the site-wide footer contact form is skipped (see DeferredFormDisplay).
    <main className="w-full bg-white" data-hide-footer-form="">
      {lead ? withLeadSections(rendered, lead) : rendered.map(({ node }) => node)}
    </main>
  );
}

import type { ReactNode } from "react";
import type { CaseStudy } from "@/sanity/lib/case-studies";
import { accentTint } from "./accent";

type Points = CaseStudy["chanllangesfaced"];

function StoryCard({ heading, first, children }: { heading: string | null; first?: boolean; children: ReactNode }) {
  return (
    <div
      className={`px-6 md:px-16 py-6 max-w-7xl mx-auto bg-white rounded-2xl shadow-[0px_16px_32px_rgba(109,70,189,0.05)] ${
        first ? "" : "mt-14"
      }`}
    >
      <h3 className="text-2xl font-semibold my-4 md:my-8">{heading}:</h3>
      {children}
    </div>
  );
}

function PointList({ points }: { points: Points }) {
  return (
    <ul>
      {points?.map((point) => (
        <li key={point._key} className="text-xs md:text-lg leading-4 md:leading-8 font-light">
          <span className="text-lg font-bold">{point.heading}: </span>
          <span className="text-lg font-light">{point.description}</span>
        </li>
      ))}
    </ul>
  );
}

// Challenges, approach, results and conclusion cards on the accent colour.
// A card with no content is left out.
export default function CaseStudyStory({ study }: { study: CaseStudy }) {
  const cards = [
    { heading: study.challengesfacedheading, points: study.chanllangesfaced },
    { heading: study.ourapproachheading, points: study.ourapproach },
    { heading: study.resultsheading, points: study.results },
  ].filter((card) => card.points?.length);
  const conclusion = study.conclusion?.trim();
  if (cards.length === 0 && !conclusion) return null;

  return (
    <section className="py-6 md:py-16 px-6 md:px-16" style={{ backgroundColor: accentTint(study.color, "#05BD4B") }}>
      {cards.map((card, index) => (
        <StoryCard key={card.heading ?? index} heading={card.heading} first={index === 0}>
          <PointList points={card.points} />
        </StoryCard>
      ))}
      {conclusion && (
        <StoryCard heading={study.conclusionheading} first={cards.length === 0}>
          <p className="text-lg font-light leading-8">{conclusion}</p>
        </StoryCard>
      )}
    </section>
  );
}

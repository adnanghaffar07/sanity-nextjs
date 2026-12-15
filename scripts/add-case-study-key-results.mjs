// Adds "Key results" (shown as "Project highlights") to case studies. Nothing
// new is claimed: each figure is quoted from that case study's own text, or is
// a public App Store rating (noted with its date).
//
//   npx sanity exec scripts/add-case-study-key-results.mjs --with-user-token                (dry run)
//   npx sanity exec scripts/add-case-study-key-results.mjs --with-user-token -- --apply     (write)
//
// Updates the published document and any open draft. Skips a case study that
// already has key results, so it never overwrites edits made in Studio.

import sanityCli from "sanity/cli";

const { getCliClient } = sanityCli;
const APPLY = process.argv.slice(2).includes("--apply");
const client = getCliClient({ apiVersion: "2025-02-19" }).withConfig({ perspective: "raw" });

const KEY_RESULTS = {
  // Review: "We went from zero to a 4.7 star rating on the Web Store without a single revision request from Google."
  heyou: [
    ["4.7★", "Chrome Web Store rating from launch"],
    ["0", "revision requests from Google at store review"],
  ],
  // Results: delivery times down 30%, satisfaction up 25%, digital sales up 15%.
  rubix: [
    ["30%", "faster deliveries to clients"],
    ["15%", "increase in digital sales"],
    ["25%", "higher online customer satisfaction"],
  ],
  // Results: 40% more new user sign-ups, 30% more user engagement.
  hedgepie: [
    ["40%", "more new user sign-ups"],
    ["30%", "more user engagement"],
  ],
  // Results: 70% less manual effort, 25% higher open rates, 18% higher click-through, 1,000+ subscribers.
  "gohighlevel-email-newsletter-outreach": [
    ["70%", "less manual campaign work"],
    ["25%", "higher email open rates"],
    ["18%", "higher click-through rates"],
    ["1,000+", "subscribers engaged"],
  ],
  // Results: "100% of form submissions were automatically captured, tagged, and tracked".
  "automated-lead-workflow-ghl": [["100%", "of form submissions captured, tagged and tracked"]],
  // Delivery facts from the page: four modules, web/iOS/Android QA, five roles.
  zeymo: [
    ["4", "modules extended: manufacturing, inventory, logistics and sales"],
    ["3", "platforms covered by QA: web, iOS and Android"],
    ["5", "user roles tested, from owners to drivers and floor operators"],
  ],
  // Built with React Native for iOS and Android.
  tracely: [["iOS + Android", "from one React Native codebase"]],
  // "over 5,000 bite-sized video lessons"; React Native app for iOS and Android.
  g3ms: [
    ["5,000+", "video lessons delivered through the app"],
    ["iOS + Android", "from one React Native codebase"],
  ],
  // HIPAA and HL7 compliance; Flutter Health Pass app for iOS and Android.
  virusgeeks: [
    ["HIPAA", "and HL7 compliant handling of patient data"],
    ["iOS + Android", "Health Pass app built in Flutter"],
  ],
  // Client and admin applications for iOS and Android.
  "house-arrest": [["2", "apps, client and admin, for iOS and Android"]],
  // Public App Store rating, checked December 2026 (Impakt AI Health Fitness Gym, 239 ratings).
  impakt: [["4.7★", "App Store rating from 239 reviews (Dec 2026)"]],
};

const key = () => Math.random().toString(36).slice(2, 14);
const toItems = (pairs) => pairs.map(([value, label]) => ({ _type: "keyResult", _key: key(), value, label }));

const docs = await client.fetch(
  `*[_type == "caseStudy" && slug in $slugs]{ _id, _rev, slug, title, keyResults }`,
  { slugs: Object.keys(KEY_RESULTS) },
);

const tx = client.transaction();
let changes = 0;
for (const slug of Object.keys(KEY_RESULTS)) {
  const matches = docs.filter((d) => d.slug === slug);
  if (matches.length === 0) console.log(`! ${slug}: no case study found`);
  for (const doc of matches) {
    if (doc.keyResults?.length) {
      console.log(`- ${doc._id} (${doc.title.trim()}): already has key results, skipped`);
      continue;
    }
    console.log(`+ ${doc._id} (${doc.title.trim()}): ${KEY_RESULTS[slug].map(([v, l]) => `${v} ${l}`).join(" | ")}`);
    tx.patch(doc._id, (p) => p.ifRevisionId(doc._rev).set({ keyResults: toItems(KEY_RESULTS[slug]) }));
    changes++;
  }
}

if (!APPLY) {
  console.log(`\nDry run: ${changes} document(s) would change. Add -- --apply to write.`);
} else if (changes) {
  await tx.commit();
  console.log(`\nUpdated ${changes} document(s).`);
}

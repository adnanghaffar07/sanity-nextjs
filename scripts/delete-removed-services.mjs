// Deletes the Sanity documents behind service pages that now return 410 Gone
// (see lib/gone-paths.ts). Covers legacy "logicalServices" / "subService"
// documents and "servicePage" documents. A sub-service that a live service
// still lists is kept.
//
//   npx sanity exec scripts/delete-removed-services.mjs --with-user-token                 (dry run)
//   npx sanity exec scripts/delete-removed-services.mjs --with-user-token -- --apply      (delete)
//
// Both runs write a JSON copy of every document to backups/ first.
// Deleting cannot be undone.

import fs from "node:fs";
import path from "node:path";
import sanityCli from "sanity/cli";

const { getCliClient } = sanityCli;
const APPLY = process.argv.slice(2).includes("--apply");
const client = getCliClient({ apiVersion: "2025-02-19" }).withConfig({ perspective: "raw" });

const REMOVED = [
  "/services/datadog-monitoring-solutions",
  "/services/odoo-erp-development-services",
  "/services/payment-platforms",
  "/services/page-auth-verification",
  "/services/sms-services",
  "/services/tele-voice-services",
  "/services/iot-services",
  "/services/serverless-services",
  "/services/web-scraping",
  "/services/cloud-storage-integration",
  "/services/cloud-accounting-services",
  "/services/security-services-fingerprint",
  "/services/conversion-rate-personalization",
  "/services/algolia-search-recommendation",
  "/services/data-analytics",
  "/services/website-builder",
  "/services/quickbooks-services",
  "/services/xero-accounting",
  "/services/accounting-financial-management",
  "/services/payment-platforms/mollie",
  "/services/sms-services/twilio-sms-services",
  "/services/tele-voice-services/twilio-flex-services",
  "/services/tele-voice-services/aircall",
  "/services/iot-services/aws-iot",
  "/services/iot-services/ibm-iot",
  "/services/iot-services/azure-iot",
  "/services/serverless-services/gcp-functions",
  "/services/serverless-services/aws-functions",
  "/services/serverless-services/ibm-functions",
  "/services/serverless-services/azure-functions",
];
const parts = REMOVED.map((p) => p.toLowerCase().split("/").slice(2));
const topSlugs = parts.filter((p) => p.length === 1).map((p) => p[0]);
const subPairs = parts.filter((p) => p.length === 2);
const norm = (s) => (s ?? "").toLowerCase().trim();
const isDraftOf = (id) => id.replace(/^drafts\./, "");

const [legacyParents, legacySubs, pages] = await Promise.all([
  client.fetch(`*[_type == "logicalServices" && defined(urlPath)]{ _id, urlPath, "subRefs": subServices[]._ref }`),
  client.fetch(`*[_type == "subService"]{ _id, urlPathSub }`),
  client.fetch(`*[_type == "servicePage"]{ _id, "slug": slug.current, "parentId": parent._ref }`),
]);

const toDelete = new Map(); // id -> label
const kept = [];

// Legacy top-level services.
const goneParents = legacyParents.filter((d) => topSlugs.includes(norm(d.urlPath)));
for (const d of goneParents) toDelete.set(d._id, `logicalServices  /services/${d.urlPath}`);
const liveParents = legacyParents.filter((d) => !topSlugs.includes(norm(d.urlPath)));

// Legacy sub-services: delete when they match a removed URL, or belong only to removed parents.
for (const sub of legacySubs) {
  const base = isDraftOf(sub._id);
  const listedByGone = goneParents.filter((p) => (p.subRefs ?? []).includes(base));
  const listedByLive = liveParents.filter((p) => (p.subRefs ?? []).includes(base));
  const matchesUrl = subPairs.some(([, s]) => s === norm(sub.urlPathSub));
  if (!matchesUrl && listedByGone.length === 0) continue;
  if (listedByLive.length > 0) {
    kept.push(`subService  ${sub.urlPathSub}  (still listed by /services/${listedByLive.map((p) => p.urlPath).join(", ")})`);
    continue;
  }
  toDelete.set(sub._id, `subService  ${sub.urlPathSub}  (under ${listedByGone.map((p) => p.urlPath).join(", ") || "no parent"})`);
}

// Service Page builder documents.
const pageById = new Map(pages.map((p) => [isDraftOf(p._id), p]));
for (const p of pages) {
  const parent = p.parentId ? pageById.get(p.parentId) : null;
  const goneTop = !p.parentId && topSlugs.includes(norm(p.slug));
  const goneChild = parent && (topSlugs.includes(norm(parent.slug)) || subPairs.some(([a, b]) => a === norm(parent.slug) && b === norm(p.slug)));
  if (goneTop || goneChild) toDelete.set(p._id, `servicePage  /services/${parent ? parent.slug + "/" : ""}${p.slug}`);
}

console.log(`\nTo delete: ${toDelete.size}`);
for (const [id, label] of toDelete) console.log(`  ${label}   [${id}]`);
if (kept.length) {
  console.log(`\nKept (shared with a live service): ${kept.length}`);
  for (const k of kept) console.log(`  ${k}`);
}
const foundTop = new Set([...goneParents.map((d) => norm(d.urlPath)), ...pages.filter((p) => !p.parentId).map((p) => norm(p.slug))]);
const missing = topSlugs.filter((s) => !foundTop.has(s));
if (missing.length) console.log(`\nNo Sanity document for: ${missing.join(", ")}`);

if (toDelete.size === 0) process.exit(0);

const ids = [...toDelete.keys()];
const referencedBy = await client.fetch(
  `*[!(_id in $ids) && references($ids)]{ _id, _type, "title": coalesce(title, name, serviceTitleBaner, urlPath, _id) }`,
  { ids: [...new Set(ids.flatMap((id) => [id, isDraftOf(id)]))] },
);

const backupDir = path.resolve("backups");
fs.mkdirSync(backupDir, { recursive: true });
const docs = await client.fetch(`*[_id in $ids]`, { ids });
const backupFile = path.join(backupDir, `removed-services-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
fs.writeFileSync(backupFile, JSON.stringify(docs, null, 2));
console.log(`\nBackup of ${docs.length} documents: ${backupFile}`);

if (referencedBy.length > 0) {
  console.log("\nStill referenced by other documents (would leave broken references):");
  for (const r of referencedBy) console.log(`  ${r._type}  ${r._id}  ${r.title}`);
  if (APPLY) process.exit(1);
}

if (!APPLY) {
  console.log('\nDry run. Add "-- --apply" to delete these permanently.');
  process.exit(0);
}

const tx = client.transaction();
for (const id of ids) tx.delete(id);
await tx.commit();
console.log(`\nDeleted ${ids.length} documents.`);

// Applies reviewed text fixes to case studies from scripts/data/case-study-text-fixes.json:
// text copied from another client's case study, wrong field values, duplicates
// and typos. Each operation records the old text and why it changed.
//
//   npx sanity exec scripts/fix-case-study-text.mjs --with-user-token                (dry run)
//   npx sanity exec scripts/fix-case-study-text.mjs --with-user-token -- --apply     (write)
//
// Every operation is checked against the current text first; if a field was
// edited in Studio since, that operation is skipped and reported. Writes a
// backup of the affected documents to backups/ before applying.

import fs from "node:fs";
import path from "node:path";
import sanityCli from "sanity/cli";

const { getCliClient } = sanityCli;
const APPLY = process.argv.slice(2).includes("--apply");
const client = getCliClient({ apiVersion: "2025-02-19" }).withConfig({ perspective: "raw" });

const ops = JSON.parse(fs.readFileSync(new URL("./data/case-study-text-fixes.json", import.meta.url), "utf8"));

// Short names used in the fixes file → field paths in the document.
const ARRAY_PATHS = {
  goals: "projectGoalsSection.goals",
  features: "features.featureslist",
  tools: "caseStudiesToolsSection.toolsTech",
};
const arrayPath = (p) => ARRAY_PATHS[p] ?? p;

const get = (obj, dotted) => dotted.split(".").reduce((v, k) => (v == null ? v : v[k]), obj);
const norm = (s) => (s ?? "").replace(/\s+/g, " ").trim();

const ids = [...new Set(ops.map((o) => o._id))];
const docs = await client.fetch(`*[_id in $ids]`, { ids });
const byId = new Map(docs.map((d) => [d._id, d]));

const drafts = await client.fetch(`*[_id in $ids]._id`, { ids: ids.map((id) => `drafts.${id}`) });
if (drafts.length) console.log(`! Open drafts, publish or discard them first: ${drafts.join(", ")}`);

const patches = new Map(); // _id → list of { set } / { unset } operations
let skipped = 0;
for (const op of ops) {
  const doc = byId.get(op._id);
  if (!doc) {
    console.log(`! ${op.slug}: document not found`);
    skipped++;
    continue;
  }
  let current;
  let apply;
  if (op.op === "set" || op.op === "unset") {
    current = get(doc, op.path);
    apply = op.op === "set" ? { set: { [op.path]: op.new } } : { unset: [op.path] };
  } else {
    const list = get(doc, arrayPath(op.path)) ?? [];
    const item = list.find((i) => i._key === op.key);
    if (!item) {
      console.log(`! ${op.slug}: ${op.path}[${op.key}] not found, skipped`);
      skipped++;
      continue;
    }
    const selector = `${arrayPath(op.path)}[_key=="${op.key}"]`;
    if (op.op === "removeItem") {
      // The item's _key identifies it; no text comparison needed.
      current = undefined;
      apply = { unset: [selector] };
    } else {
      current = item[op.field];
      apply = { set: { [`${selector}.${op.field}`]: op.new } };
    }
  }
  if (op.old != null && current !== undefined && norm(current) !== norm(op.old) && !norm(current).includes(norm(op.old))) {
    console.log(`! ${op.slug}: ${op.path}${op.key ? `[${op.key}]` : ""} changed since review, skipped`);
    skipped++;
    continue;
  }
  console.log(`+ ${op.slug}: ${op.op} ${op.path}${op.key ? `[${op.key}]` : ""}${op.field ? `.${op.field}` : ""}`);
  if (!patches.has(op._id)) patches.set(op._id, []);
  patches.get(op._id).push(apply);
}

const count = [...patches.values()].reduce((n, list) => n + list.length, 0);
if (!APPLY) {
  console.log(`\nDry run: ${count} change(s) to ${patches.size} case studies, ${skipped} skipped. Add -- --apply to write.`);
  process.exit(0);
}
if (drafts.length) {
  console.log("\nNot applied: open drafts would hide or overwrite these changes.");
  process.exit(1);
}

const dir = path.join(process.cwd(), "backups");
fs.mkdirSync(dir, { recursive: true });
const backup = path.join(dir, `case-study-text-fixes-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
fs.writeFileSync(backup, JSON.stringify(docs, null, 2));
console.log(`Backup: ${backup}`);

const tx = client.transaction();
for (const [id, list] of patches) {
  // One set and one unset per document: repeated .unset() calls on a patch
  // replace each other rather than add up.
  const set = Object.assign({}, ...list.map((o) => o.set ?? {}));
  const unset = list.flatMap((o) => o.unset ?? []);
  tx.patch(id, (p) => {
    let patch = p.ifRevisionId(byId.get(id)._rev);
    if (Object.keys(set).length) patch = patch.set(set);
    if (unset.length) patch = patch.unset(unset);
    return patch;
  });
}
await tx.commit();
console.log(`\nApplied ${count} change(s) to ${patches.size} case studies.`);

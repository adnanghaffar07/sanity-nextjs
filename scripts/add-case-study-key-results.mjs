// Sets each case study's "Key results" (shown as "Project highlights") from
// scripts/data/case-study-highlights.json. Every figure there has a `source`:
// a quote from that case study's own text, the list that was counted, or a
// dated public rating. Nothing is invented; keep it that way when editing.
//
//   npx sanity exec scripts/add-case-study-key-results.mjs --with-user-token                (dry run)
//   npx sanity exec scripts/add-case-study-key-results.mjs --with-user-token -- --apply     (write)
//
// Replaces the key results on the published document and on any open draft,
// but only where they differ from the file. Edits made in Studio afterwards
// are overwritten if this is run again, so update the file first.

import fs from "node:fs";
import sanityCli from "sanity/cli";

const { getCliClient } = sanityCli;
const APPLY = process.argv.slice(2).includes("--apply");
const client = getCliClient({ apiVersion: "2025-02-19" }).withConfig({ perspective: "raw" });

const entries = JSON.parse(fs.readFileSync(new URL("./data/case-study-highlights.json", import.meta.url), "utf8"));

const key = () => Math.random().toString(36).slice(2, 14);
const same = (a = [], b = []) =>
  a.length === b.length && a.every((x, i) => x.value === b[i].value && x.label === b[i].label);

const ids = entries.flatMap((e) => [e._id, `drafts.${e._id}`]);
const docs = await client.fetch(`*[_id in $ids]{ _id, _rev, keyResults[]{ value, label } }`, { ids });
const byId = new Map(docs.map((d) => [d._id, d]));

const tx = client.transaction();
let changes = 0;
for (const entry of entries) {
  const wanted = entry.keyResults.map(({ value, label }) => ({ value, label }));
  for (const id of [entry._id, `drafts.${entry._id}`]) {
    const doc = byId.get(id);
    if (!doc) {
      if (id === entry._id) console.log(`! ${entry.slug}: published document ${id} not found`);
      continue;
    }
    if (same(doc.keyResults ?? [], wanted)) continue;
    console.log(`+ ${id} (${entry.title}): ${wanted.map((r) => `${r.value} ${r.label}`).join(" | ")}`);
    tx.patch(id, (p) =>
      p.ifRevisionId(doc._rev).set({ keyResults: wanted.map((r) => ({ _type: "keyResult", _key: key(), ...r })) }),
    );
    changes++;
  }
}

if (!APPLY) {
  console.log(`\nDry run: ${changes} document(s) would change. Add -- --apply to write.`);
} else if (changes) {
  await tx.commit();
  console.log(`\nUpdated ${changes} document(s).`);
} else {
  console.log("\nNothing to change.");
}

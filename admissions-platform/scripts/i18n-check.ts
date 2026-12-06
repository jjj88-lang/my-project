/**
 * Reports how complete each translation is and fails on structural mistakes.
 * Usage: npm run i18n:check            (summary)
 *        npm run i18n:check -- --list  (also list every untranslated key)
 */
import { en } from "../src/content/en";
import { ko } from "../src/content/ko";
import { zh } from "../src/content/zh";
import { compareDictionaries } from "../src/i18n/check";

const list = process.argv.includes("--list");
let failed = false;
for (const [name, dict] of [["zh", zh], ["ko", ko]] as const) {
  const r = compareDictionaries(en, dict);
  const pct = ((r.translated / r.total) * 100).toFixed(1);
  console.log(`\n${name}: ${r.translated} of ${r.total} strings translated (${pct}%). ${r.missing.length} fall back to English.`);
  const groups = new Map<string, number>();
  for (const m of r.missing) groups.set(m.split(".").slice(0, 2).join("."), (groups.get(m.split(".").slice(0, 2).join(".")) ?? 0) + 1);
  for (const [g, n] of [...groups].sort((a, b) => b[1] - a[1]).slice(0, 12)) console.log(`  untranslated  ${String(n).padStart(4)}  ${g}`);
  if (list) for (const m of r.missing) console.log(`  - ${m}`);
  for (const [label, items] of [["Unknown keys", r.extra], ["Placeholder mismatch", r.placeholders], ["List length mismatch", r.arrays], ["Changed id/slug/url", r.changedIds]] as const) {
    if (!items.length) continue;
    failed = true;
    console.log(`  ${label}:`);
    for (const i of items) console.log(`    ! ${i}`);
  }
}
if (failed) {
  console.error("\nTranslation structure problems found.");
  process.exit(1);
}
console.log("\nStructure OK.");

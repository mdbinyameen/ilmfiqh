// Packs HadeethEnc.com's own "Jurisprudence and Juristic Principles" group from IlmShelf, every row unchanged:
//   node tools/build_hadith.mjs [IlmShelf folder]
// A row is [id, title, text, explanation, lessons, grade, reference, Arabic only where it differs from ar.bin]. sources/hadith.json holds the checksums.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gunzipSync, gzipSync } from "node:zlib";
import { languages } from "../src/languages.js";

const from = `${process.argv[2] || "../ilmshelf-1.2.9"}/public/hadith/selected/`, group = "4", sums = {};
const read = (name) => JSON.parse(gunzipSync(readFileSync(`${from}${name}.bin`)));
const { reports, names } = read("topics"), wanted = new Set(reports[group]);
mkdirSync("public/hadith", { recursive: true });
for (const { lang } of languages) {
  const { version, rows } = read(lang), kept = rows.filter(([id]) => wanted.has(id)), text = JSON.stringify({ version, rows: kept });
  writeFileSync(`public/hadith/${lang}.bin`, gzipSync(text, { level: 9 }));
  sums[lang] = { version, group: names[lang][group], rows: kept.length, sha256: createHash("sha256").update(text).digest("hex") };
}
writeFileSync("sources/hadith.json", JSON.stringify(sums, null, 1) + "\n");
console.log(Object.entries(sums).map(([lang, { rows, version }]) => `${lang} ${rows} ${version}`).join("\n"));

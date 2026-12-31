import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { findHadith, join } from "../src/hadith.js";
import { readCouncils, readFatwas } from "../src/fatwas.js";
import { makeFinder } from "../src/find.js";
import { openModel } from "../src/meaning.js";
import { languages } from "../src/languages.js";
import { understand } from "../src/search.js";
import { topics } from "../src/topics.js";
import { wordsOf } from "../src/words.js";

const here = (path) => new URL(path, import.meta.url), text = (path) => gunzipSync(readFileSync(here(path))).toString();
const sums = JSON.parse(readFileSync(here("../sources/hadith.json"))), packs = Object.fromEntries(languages.map(({ lang }) => [lang, text(`../public/hadith/${lang}.bin`)]));
const arabic = JSON.parse(packs.ar), open = (lang) => join(lang, JSON.parse(packs[lang]), arabic);

test("every language is packed as recorded, and each row is the one IlmShelf checked", () => {
  assert.equal(languages.length, 16);
  for (const { lang } of languages) {
    assert.equal(createHash("sha256").update(packs[lang]).digest("hex"), sums[lang].sha256, lang);
    const source = here(`../../ilmshelf-1.2.9/public/hadith/selected/${lang}.bin`);
    if (!existsSync(source)) continue;
    const rows = new Map(JSON.parse(gunzipSync(readFileSync(source))).rows.map((row) => [row[0], JSON.stringify(row)]));
    for (const row of JSON.parse(packs[lang]).rows) assert.equal(JSON.stringify(row), rows.get(row[0]), `${lang} ${row[0]}`);
  }
});
test("every hadith has its Arabic, and every language finds the same ones", () => {
  const en = open("en"), all = new Set(open("ar").list.map(({ id }) => id));
  for (const { lang } of languages) assert.ok(open(lang).list.every(({ id, arabic, grade }) => arabic && grade && all.has(id)), lang);
  for (const topic of topics) {
    const meaning = { topics: [topic], words: [], arabic: [] }, whole = new Set(findHadith(open("ar"), meaning).map(({ id }) => id));
    assert.ok(findHadith(en, meaning).every(({ id }) => whole.has(id)), topic.id);
  }
});
test("questions find hadith in the reader's language, or none", () => {
  const find = (lang, question) => findHadith(open(lang), understand(question), question);
  for (const [lang, question] of [["en", "wudu"], ["ur", "وضو"], ["ar", "الوضوء"], ["hi", "वुज़ू"], ["tr", "abdest"], ["fr", "ablutions"], ["zh", "小净"], ["id", "wudu"], ["en", "eclipse"], ["en", "stagnant water"]]) assert.ok(find(lang, question).length, lang + " " + question);
  for (const question of ["bitcoin", "vaccine", "", "???", "is it allowed"]) assert.equal(find("en", question).length, 0, question);
});
test("the menus have the same words in each language", () => {
  for (const lang of ["ur", "ar"]) { assert.deepEqual(Object.keys(wordsOf(lang)).sort(), Object.keys(wordsOf("en")).sort()); }
  assert.equal(wordsOf("fr"), wordsOf("en"));
  assert.ok(topics.every(({ en, ur, ar }) => en && ur && ar));
});
const links = readFatwas(JSON.parse(text("../public/fatwas.bin"))), councils = readCouncils(JSON.parse(text("../public/councils.bin")));
const bytes = (name) => { const file = readFileSync(here("../public/" + name)); return file.buffer.slice(file.byteOffset, file.byteOffset + file.length); };
const near = ["fatwas", "councils", "hadith"].map((name) => bytes(`meaning/${name}.i4`));
test("fatwas are links to their publishers, and each has its meaning", () => {
  assert.ok(links.length === 96952 && links.every(({ url }) => /^https:\/\/islamqa\.org\/(hanafi|maliki|shafii|hanbali)\/[\w-]+\/\d+\/[a-z0-9-]+\/$/.test(url)));
  assert.equal(councils.length, 10939);
  for (const { url, title, publisher } of councils) assert.ok(/^https:\/\/([\w-]+\.)*(dar-alifta\.org|iifa-aifi\.org|muis\.gov\.sg)\//.test(url) && title && publisher, url);
  assert.deepEqual(near.map((file) => file.byteLength / 48), [links.length, councils.length, arabic.rows.length]);
});
test("questions find titles that answer them, and nonsense finds none", async () => {
  const finder = makeFinder(await openModel(async (name) => bytes(name)), links, councils, near), ask = (question, lang = "en") => finder.ask(question, understand(question), lang);
  for (const [question, wanted, lang] of [["does bleeding break wudu", /ble+d|blood/i], ["is crypto halal", /bitcoin|crypto/i], ["is music haram", /music|song/i], ["can i use an asthma inhaler while fasting", /asthma/i], ["kya khoon nikalne se wuzu toot jata hai", /blood|bleed/i], ["roze mein injection lagwana", /injection/i], ["وضو کن چیزوں سے ٹوٹتا ہے", /wud|ablution/i, "ur"]])
    assert.match(ask(question, lang).schools[0]?.title ?? "", wanted, question);
  assert.match(ask("هل ينقض الدم الوضوء", "ar").councils[0].title, /الدم/);
  for (const question of ["asdf qwerty", "best pizza in glasgow", "???"]) { const { councils: a, schools: b } = ask(question); assert.equal(a.length + b.length, 0, question); }
});

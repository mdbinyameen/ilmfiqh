// Hadith from HadeethEnc.com on fiqh, in its own words. This only finds them.
import { fold, topics as known } from "./topics.js";
import { forms } from "./search.js";

async function unpack(name) {
  const answer = await fetch(`hadith/${name}.bin`);
  if (!answer.ok) throw new Error(name + " is missing");
  return JSON.parse(await new Response(answer.body.pipeThrough(new DecompressionStream("gzip"))).text());
}
const plain = (text) => " " + fold(text).replace(/[^\u0621-\u064a]+/g, " ") + " ";
const simple = (text) => text.toLocaleLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");

/** One language joined with the Arabic. Topics are looked up in the Arabic, so every language finds the same hadith. */
export function join(lang, pack, arabic) {
  const origins = new Map(arabic.rows.map((row, place) => [row[0], { place, arabic: row[2], title: plain(row[1]), text: plain(row[2]), lessons: row[4].split("\n").map(plain) }]));
  return { lang, version: pack.version, list: pack.rows.map(([id, title, text, explanation, lessons, grade, reference, own]) => {
    const origin = origins.get(id);
    return { id, title, text, explanation, lessons, grade, reference, arabic: own ?? origin.arabic, origin, own: simple(` ${title} ${text} ${explanation} ${lessons}`) };
  }) };
}
let last;
/** The hadith in one language. The last language opened is kept. */
export function openHadith(lang) {
  if (last?.lang === lang) return last.found;
  const found = Promise.all([unpack(lang), lang === "ar" ? null : unpack("ar")]).then(([pack, arabic]) => join(lang, pack, arabic || pack));
  last = { lang, found };
  found.catch(() => { if (last?.found === found) last = undefined; });
  return found;
}

const topicWords = (id) => known.find((topic) => topic.id === id).folded;
const has = (text, term) => forms(term).some((form) => text.includes(form));
/** Title first, then the hadith itself, then the lessons that HadeethEnc lists. One lesson alone is too weak a link. */
function points({ title, text, lessons }, folded) {
  const some = (part) => folded.some((term) => has(part, term));
  const total = (some(title) ? 6 : 0) + (some(text) ? 2 : 0) + Math.min(3, lessons.filter(some).length) * 1.5;
  return total >= 2 ? total : 0;
}
const small = new Set("a an and are can do does for how i if in is it my of on or the to what when with allowed".split(" "));
/** Hadith for a question. Those with every part of it come first. After them come those with its main part that are also close in meaning. */
export function findHadith(pack, meaning, question = "", near) {
  const exact = exactHadith(pack, meaning, question);
  if (!near || !question) return exact;
  const { topics, words } = meaning, had = new Set(exact), close = ({ origin }) => near[origin.place];
  // "What breaks wudu" is a title in the books of fiqh. Hadith only say "wudu".
  const parts = topics.map(({ id, folded }) => (id === "breakers" ? [...folded, ...topicWords("wudu")] : folded)), smaller = words.map(({ folded }) => folded);
  const more = pack.list.filter((item) => !had.has(item)).map((item) => {
    const main = parts.map((folded) => points(item.origin, folded)), side = smaller.filter((folded) => folded.some((term) => has(item.origin.text, term) || has(item.origin.title, term))).length;
    const met = main.filter(Boolean).length, whole = parts.length + smaller.length;
    if (!met && !(parts.length === 0 && side)) return [0, item];
    return met + side >= Math.max(1, whole - 1) && close(item) > 0.3 ? [close(item) * 6 + met + side * 2, item] : [0, item];
  }).filter(([value]) => value).sort((a, b) => b[0] - a[0]).map(([, item]) => item);
  // Within the exact ones, the closest in meaning come first. A topic's own order stays in the topic list.
  return [...exact.sort((a, b) => close(b) - close(a)), ...more.slice(0, 20)];
}
function exactHadith({ list }, { topics, words, arabic }, question = "") {
  const parts = [...topics, ...words], scored = (score) => list.map((item) => [score(item), item]).filter(([value]) => value > 0).sort((a, b) => b[0] - a[0]).map(([, item]) => item);
  if (parts.length) return scored(({ origin }) => { const each = parts.map(({ folded }) => points(origin, folded)); return each.every(Boolean) ? each.reduce((a, b) => a + b, 0) : 0; });
  const typed = simple(question).split(/[^\p{L}\p{M}\p{N}]+/u).filter((word) => word.length > 1 && !small.has(word));
  if (!typed.length) return [];
  // Chinese and Japanese put no spaces between words. Elsewhere a match starts a word.
  const inside = /[\u3040-\u30ff\u3400-\u9fff]/;
  const own = scored(({ own }) => (typed.every((word) => (inside.test(word) ? own.includes(word) : new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])${word}`, "u").test(own))) ? 1 : 0));
  return own.length || !arabic.length ? own : scored(({ origin }) => (arabic.every((term) => has(origin.text, term) || has(origin.text, "ال" + term)) ? 1 : 0));
}

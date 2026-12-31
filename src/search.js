// Finds passages. It never writes, sums up or translates one.
import { fold, topics, words } from "./topics.js";

/** Passages of a few paragraphs from one chapter, with their pages. */
export function passages(book) {
  const list = [];
  let part = "";
  book.chapters.forEach(([title, level, paragraphs], c) => {
    // Al-Quduri marks its larger parts by level. The other three name them "كتاب".
    if (book.school === "hanafi" ? level === 1 : /^كتاب /.test(title)) part = title;
    let open = null;
    paragraphs.forEach(([text, first, last], p) => {
      if (!open || open.text.length > 420) list.push(open = { book, c, p, title, part: part === title ? "" : part, first, text: "" });
      open.text += (open.text && "\n") + text;
      open.last = last;
    });
  });
  for (const item of list) { item.head = ` ${fold(item.title)} `; item.parent = ` ${fold(item.part)} `; item.body = " " + fold(item.text).replace(/[^\u0621-\u064a]+/g, " ") + " "; }
  return list;
}
// "wa", "fa", "bi" and "li" are written on to the next word, and "li" swallows the alif of "al".
export const forms = (term) => ["", "و", "ف", "ب", "ك", "وب", "فب"].map((start) => ` ${start}${term} `).concat(term.startsWith("ال") ? [` لل${term.slice(2)} `, ` ولل${term.slice(2)} `] : [` ل${term} `]);
const cache = new Map();
const has = (text, term) => { if (!cache.has(term)) cache.set(term, forms(term)); return cache.get(term).some((form) => text.includes(form)); };

/** What a question is about: known topics and words, or the Arabic it was typed in. */
export function understand(question) {
  const clean = " " + question.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim() + " ";
  const said = (key) => clean.includes(` ${key} `);
  const found = topics.filter(({ keys, ur }) => keys.some(said) || clean.includes(` ${ur} `));
  // "How to pray" is the widest topic. It gives way to anything more exact.
  const exact = found.filter(({ id }) => id !== "how");
  // "What breaks wudu" is about both words, so the narrower topic stands for the two.
  const wudu = exact.some(({ id }) => id === "wudu"), breaks = exact.some(({ id }) => id === "breakers");
  // "What breaks the fast" and "what invalidates the prayer" are not about wudu.
  const other = breaks && !wudu && found.some(({ id }) => id !== "breakers");
  const about = other ? found.filter(({ id }) => id !== "breakers" && (id !== "how" || exact.length === 1)) : exact.length ? exact.filter(({ id }) => !(id === "wudu" && breaks)) : found;
  const more = words.filter(({ keys }) => keys.some(said) && !(keys[0] === "invalidates" && about.some(({ id }) => id === "breakers"))).filter(({ folded }) => !about.some((topic) => topic.folded.some((term) => folded.includes(term))));
  // Urdu shares the Arabic letters. Only words the books use can match, so an Urdu sentence simply finds less.
  const arabic = about.length || more.length ? [] : (fold(question).match(/[\u0621-\u064a]{3,}/g) || []).slice(0, 6);
  return { topics: about, words: more, arabic };
}

function score(item, { topics: about, words: more, arabic }) {
  let total = 0, met = 0;
  for (const { folded } of about) {
    const head = folded.some((term) => has(item.head, term)), parent = folded.some((term) => has(item.parent, term)), body = folded.filter((term) => has(item.body, term)).length;
    if (head || parent || body) met++;
    total += (head ? 6 : parent ? 2.5 : 0) + Math.min(body, 2);
  }
  for (const { folded } of more) if (folded.some((term) => has(item.body, term) || has(item.head, term))) { met++; total += 4; }
  for (const term of arabic) if (has(item.body, term) || has(item.head, term) || has(item.body, "ال" + term)) { met++; total += 3; }
  const asked = about.length + more.length + arabic.length;
  // Every part of the question must be in the passage. A half match looks like an answer to another question.
  return asked && met === asked ? total - item.p / 1000 : 0;
}
/** The best passages of one book, or none. */
export const search = (list, meaning, limit = 3) => list.map((item) => [score(item, meaning), item]).filter(([points]) => points > 0).sort((a, b) => b[0] - a[0]).slice(0, limit).map(([, item]) => item);

/** Chapters on a topic, by their titles. */
export const chaptersOn = (book, { folded }) => book.chapters.flatMap(([title, , paragraphs], c) => (paragraphs.length && folded.some((term) => has(` ${fold(title)} `, term)) ? [c] : []));
/** A page or a range. Page 0 means that the source gives none. */
export const pagesOf = (first, last) => (!first ? "page not given in the source" : !last ? `from page ${first}` : first === last ? `page ${first}` : `pages ${first} to ${last}`);

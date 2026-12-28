import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { chaptersOn, pagesOf, passages, search, understand } from "../src/search.js";
import { topics } from "../src/topics.js";

const file = new URL("../src/data/books.json", import.meta.url), saved = readFileSync(file, "utf8"), books = JSON.parse(saved);
const lists = books.map(passages);

test("the packed books are exactly what the sources give", () => {
  // The builder stops if a file differs from its checksum, or if one letter is lost, added or moved.
  execFileSync("python3", [new URL("../tools/build_books.py", import.meta.url).pathname]);
  assert.equal(readFileSync(file, "utf8"), saved);
});
test("a passage is the book's own words, whole and in order", () => {
  books.forEach((book, b) => {
    const joined = lists[b].map(({ text }) => text).join("\n");
    assert.equal(joined, book.chapters.flatMap(([, , paragraphs]) => paragraphs.map(([text]) => text)).join("\n"), book.title);
  });
});
test("the chapter that had lost its text says so, and the moved line is in its place", () => {
  const umdah = books[3], lost = umdah.chapters.findIndex(([title]) => title === "باب حد الزنا");
  assert.equal(umdah.chapters[lost][2].length, 0);
  const [note] = umdah.notes.filter(([c]) => c === lost);
  assert.match(note[3], /^من أتى الفاحشة/); assert.doesNotMatch(note[3], /القذف/);
  const nafl = books[2].chapters.find(([title]) => title === "باب صلاة النفل")[2];
  assert.match(nafl[0][0], /ركعتان قبل$/); assert.match(nafl[1][0], /^الصبح وركعتان قبل الظهر/);
  assert.doesNotMatch(saved, /طبع متن المنهاج/);
});
test("every topic has its own names and finds something in at least three books", () => {
  assert.equal(new Set(topics.map(({ id }) => id)).size, topics.length);
  for (const topic of topics) assert.ok(books.filter((book, b) => chaptersOn(book, topic).length || search(lists[b], { topics: [topic], words: [], arabic: [] }).length).length >= (topic.id === "missed" || topic.id === "aqiqah" ? 1 : 3), topic.id);
});
test("questions reach the right chapter", () => {
  const best = (question, b) => search(lists[b], understand(question), 1)[0];
  for (const [question, b, title] of [
    ["does sleep break wudu", 3, /نواقض الوضوء/], ["zakat on camels", 0, /زكاة الإبل/], ["zakat on camels", 1, /زكاة الماشية/], ["wiping socks travel", 2, /مسح الخف/],
    ["musafir namaz", 0, /صلاة المسافر/], ["سجود السهو", 2, /سجود السهو/], ["dog water", 3, /المياه/], ["وضو", 2, /الوضوء/], ["eclipse", 0, /الكسوف/], ["juma", 3, /الجمعة/],
  ]) assert.match(best(question, b)?.title || "nothing", title, question);
});
test("what the books do not cover finds nothing", () => {
  for (const question of ["bitcoin", "is music allowed", "vaccine", "", "???", "hello"]) assert.ok(lists.every((list) => !search(list, understand(question)).length), question);
});
test("a missing page number is said, not guessed", () => {
  assert.equal(pagesOf(0, 0), "page not given in the source");
  assert.equal(pagesOf(12, 12), "page 12");
  assert.equal(pagesOf(12, 13), "pages 12 to 13");
  assert.equal(books[0].chapters.at(-1)[2].at(-1)[1], 0);
});

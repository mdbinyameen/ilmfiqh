// Links to fatwas on IslamQA.org. The app holds only their titles, never an answer.
export const readFatwas = (packed) => packed.flatMap(([school, publisher, items]) => items.map(([number, slug]) => ({ school, publisher, slug, words: slug.split("-"), url: `https://islamqa.org/${school}/${publisher}/${number}/${slug}/` })));
let list;
export function openFatwas() {
  list ??= fetch("fatwas.bin").then(async (answer) => {
    if (!answer.ok) throw new Error("The fatwa links are missing");
    return readFatwas(JSON.parse(await new Response(answer.body.pipeThrough(new DecompressionStream("gzip"))).text()));
  });
  list.catch(() => { list = undefined; });
  return list;
}
const small = new Set("a an and are be can could do does for from give has have how i if in is it its me my of on or our please should that the there these this to was we what when where which who why will with you your allowed".split(" "));
// "break" also finds "breaks" and "breaking". Shorter words must match whole.
const meets = (word, key) => word === key || (key.length > 3 && word.startsWith(key) && word.length - key.length < 4);
/** Titles with every part of the question. A topic counts as one part, whichever of its names is used. */
export function findFatwas(all, { topics }, question = "") {
  const typed = question.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 1 && !small.has(word));
  const parts = topics.map(({ keys }) => keys.filter((key) => /^[a-z]+$/.test(key)));
  for (const word of typed) if (!parts.some((keys) => keys.includes(word))) parts.push([word]);
  if (!parts.length) return [];
  return all.filter(({ words }) => parts.every((keys) => keys.some((key) => words.some((word) => meets(word, key))))).sort((a, b) => a.words.length - b.words.length);
}

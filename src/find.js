// Puts titles and hadith in order for a question: how close the meaning is, and which of its important words are there.
import { closeness, direction, openModel } from "./meaning.js";
import { readCouncils, readFatwas } from "./fatwas.js";

const small = new Set(`a an and are at as be been being by can could did do does for from get give go had has have he her him his how i if in into is it its me my of on one only or our please q
  question she should so some that the their them then there these they this to up us was we were what when where whether which while who whom why will with would you your
  islam islamic islamically muslim ruling rulings hukm permissible permissibility permitted allowed allow lawful ok valid case need about regarding during after before
  ka ki ke ko kya kia kab kaise kin kis kaun hai hain ho hota hoti hote he se me mein main par per aur ya nahi nahin jata jati jaata karna karne karta sakta sakte sakti chahiye wajib liye ek lagwana lagana lena dena karwana haram haraam halal halaal forbidden prohibited
  کیا کی کا کے کو سے میں پر ہے ہیں ہوتا ہوتی اور کن کس کب کیسے یہ وہ اگر تو جائز حرام حلال حکم چیزوں کرنا کر
  هل ما من في على عن الى إلى أن ان هو هي حكم يجوز حرام حلال كيف متى هذا هذه او أو مع`.split(/\s+/));
// Different spellings and words for one thing. The first stands for all of them.
const same = new Map(`wudu wudhu wuzu wudoo wuduu ablution|ghusl gusl ghusal|prayer pray prayed praying salah salat salaah salaat salaahs namaz namaaz swalaah|fast fasting fasted sawm siyam roza rozah roze saum
  break breaks broken breaking broke invalidate invalidates invalidated invalidating nullify nullifies nullified toot tootta tutta toota|blood bleed bleeding bleeds khoon khun|zakat zakah zakaat zakaah
  taraweeh tarawih taraweh taraaweeh|rakat raka rakah rakaat rakaats rakats rakah rakahs rakaah|imam imaam|quran koran quraan|divorce divorced divorcing talaq talaaq talak|marry marriage married marrying nikah nikaah shadi
  interest riba usury sood|travel traveling travelling traveler traveller travellers journey journeys safar musafir|shorten shortening qasr shortened|woman women lady ladies female females wife aurat biwi khawateen
  vomit vomiting vomited ulti qay|sleep sleeping slept neend sona|breastfeeding breastfeed suckling nursing|birthday birthdays|tattoo tattoos tatoo|photography photograph photographs photo photos photographer pictures picture
  crypto cryptocurrency cryptocurrencies bitcoin bitcoins|gelatin gelatine|shrimp shrimps prawn prawns|friday jumuah jumma juma jumah|menstruation menstruating menses hayd haid haiz period periods|inherit inherits inheritance inheriting mirath wirasat heirs
  sacrifice qurbani udhiyah udhiya qurbaani|funeral janazah janaza janaazah|dog dogs kutta|sock socks|combine combining combined jam|miss missed missing qada qaza qadha|forget forgot forgetting forgotten bhool|sahw sahu sahv|sajdah sajda sujood sujud prostration
  recite reciting recitation recited|fatiha fatihah faatiha faatihah|beard beards daadhi dadhi|hajj haj|umrah umra|ramadan ramadhan ramzan ramadaan ramazan|kiss kissing kissed|touch touching touched
  music musical songs|nail nails|gold sona|wipe wiping masah masa|shoe shoes|insurance insured|mortgage mortgages|cat cats billi|alcohol wine sharab khamr|smoke smoking cigarettes cigarette vape vaping|loan loans qarz qard|mahr mehr dowry
  mosque mosques masjid masaajid masajid|janabah janabat junub|eid eidh|witr witar|itikaf itikaaf aitekaaf|hair baal|milk doodh|child children baby bacha bachay kids|money paisa cash|water paani pani|contact lens lenses`
  .split(/[|\n]/).flatMap((line) => { const list = line.trim().split(/\s+/); return list.map((word) => [word, list[0]]); }));
const root = (word) => same.get(word) ?? (/^ال.{3}/.test(word) ? word.slice(2) : null) ?? (word.length > 4 ? word.replace(/(ies)$/, "y").replace(/(?<=.{3})(ing|ed|es|s)$/, "") : word);
const split = (text) => text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f\u2018\u2019'‘’`]/g, "").match(/[\p{L}\p{N}]+/gu) ?? [];
/** The words that matter, one for each thing. */
export function keysOf(text) {
  const all = split(text).filter((word) => word.length > 1), main = all.filter((word) => !small.has(word));
  return [...new Set((main.length ? main : all).map(root))];
}

/** The question as the search model should read it. Urdu words written either way get their English names too. */
export function asked(question, { topics, words }) {
  const plain = split(question).map((word) => same.get(word) ?? word).join(" ");
  const roman = split(question).filter((word) => /^(ka|ki|ke|kya|kab|hai|hain|se|mein|kin|hota|jata|karna)$/.test(word)).length > 1;
  const known = [...topics.map(({ en }) => en), ...words.map(({ keys }) => keys[0])].join(" ");
  if (/[\u0600-\u06ff]/.test(question)) return { text: known || question, own: question };
  return roman ? { text: known || keysOf(question).join(" ") } : { text: plain === question.toLowerCase() ? question : question + ". " + plain };
}

/** Adds what each title needs once, and how rare each word is. */
export function indexTitles(list) {
  const seen = new Map();
  for (const one of list) { one.keys = keysOf(one.title); for (const key of one.keys) seen.set(key, (seen.get(key) ?? 0) + 1); }
  return (key) => Math.log(1 + list.length / (1 + (seen.get(key) ?? 0)));
}
/** How much of the question's weight the words of a title hold, from 0 to 1. */
function covered(wanted, weight, total, keys) {
  let sum = 0;
  for (const key of wanted) if (keys.includes(key)) sum += weight.get(key);
  return total ? sum / total : 0;
}
/** Titles for a question, the best first. `near` and `own` are the closeness to the question and to its own-language form. */
export function rankTitles(list, rare, question, near, lang, said, own = near) {
  const need = (text) => { const wanted = keysOf(text), weight = new Map(wanted.map((key) => [key, rare(key)])); return [wanted, weight, [...weight.values()].reduce((a, b) => a + b, 0)]; };
  const english = need(question), local = said ? need(said) : english;
  const found = [];
  list.forEach((one, i) => {
    if (one.lang !== "en" && one.lang !== lang) return;
    const mine = one.lang !== "en", close = mine ? own[i] : near[i];
    if (close < 0.3) return;
    const words = covered(...(mine ? local : english), one.keys);
    // Close in meaning alone is not enough: "music" must not find "pictures".
    if (!(words > 0.99 && close > 0.35) && !(words >= 0.5 && close > 0.5) && close < 0.86) return;
    // A title of one or two words, such as "Wudu 2", says too little to come first.
    found.push({ ...one, score: close + words * 0.3 + (mine ? 0.25 : 0) - (/^\S+(\s+\S+)?$/.test(one.title.replace(/\s*\d+$/, "")) ? 0.25 : 0) });
  });
  found.sort((a, b) => b.score - a.score);
  const seen = new Set();
  return found.filter(({ title, publisher }) => { const id = title.toLowerCase().replace(/\s+\d+$/, "") + publisher; return !seen.has(id) && seen.add(id); });
}

const file = async (name) => { const answer = await fetch(name); if (!answer.ok) throw new Error(name + " is missing"); return answer; };
const bytes = async (name) => (await file(name)).arrayBuffer();
const unzip = async (name) => JSON.parse(await new Response((await file(name)).body.pipeThrough(new DecompressionStream("gzip"))).text());
let opening;
/** Everything the search needs, opened once. */
export function openFinder() {
  opening ??= Promise.all([openModel(bytes), unzip("fatwas.bin"), unzip("councils.bin"), bytes("meaning/fatwas.i4"), bytes("meaning/councils.i4"), bytes("meaning/hadith.i4")])
    .then(([model, links, councils, ...near]) => makeFinder(model, readFatwas(links), readCouncils(councils), near));
  opening.catch(() => { opening = undefined; });
  return opening;
}
export function makeFinder(model, links, councils, [nearLinks, nearCouncils, nearHadith]) {
  const lists = [[councils, new Uint8Array(nearCouncils)], [links, new Uint8Array(nearLinks)]], rare = indexTitles([...councils, ...links]), hadith = new Uint8Array(nearHadith);
  return {
    /** { councils, schools, hadith }: titles in order, and the closeness of every hadith. */
    ask(question, meaning, lang) {
      const { text, own } = asked(question, meaning), to = direction(model, text), mine = own ? direction(model, own) : to;
      if (!to || !mine) return { councils: [], schools: [], hadith: null };
      const [fromCouncils, fromSchools] = lists.map(([list, packed]) => rankTitles(list, rare, text, closeness(model, to, packed), lang, own, own ? closeness(model, mine, packed) : undefined));
      return { councils: fromCouncils, schools: fromSchools, hadith: closeness(model, to, hadith) };
    },
  };
}

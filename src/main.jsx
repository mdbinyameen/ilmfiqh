import "@fontsource-variable/figtree";
import "@fontsource-variable/literata";
import "@fontsource/amiri/arabic-400.css";
import "@fontsource/amiri/arabic-700.css";
import "@fontsource/noto-nastaliq-urdu/arabic-400.css";
import "./style.css";
import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink, Info, Languages, Search } from "lucide-react";
import { watchTouch } from "./shelf/haptics.js";
import TouchChoice from "./shelf/TouchChoice.jsx";
import Wheel from "./shelf/Wheel.jsx";
import books from "./data/books.json";
import { groups, topics } from "./topics.js";
import { chaptersOn, passages, search, understand } from "./search.js";
import { findHadith, openHadith } from "./hadith.js";
import { findFatwas, openFatwas } from "./fatwas.js";
import { languages } from "./languages.js";
import { menuOf, useWords, Words, wordsOf } from "./words.js";
import { Frame, Sky, Tabs } from "./shelf/Frame.jsx";
import { BookButton, PaperBook } from "./shelf/PaperReader.jsx";

const lists = new Map();
const passagesOf = (book) => lists.get(book) || lists.set(book, passages(book)).get(book);
const Arabic = ({ children, as: Tag = "span", ...rest }) => <Tag lang="ar" dir="rtl" {...rest}>{children}</Tag>;

// The open screen lives in the address, so the phone's back button works: #book/hanafi/3
const read = () => location.hash.slice(1).split("/").map((part) => { try { return decodeURIComponent(part); } catch { return ""; } });
const visit = (...parts) => { location.hash = parts.map(encodeURIComponent).join("/"); };
const Back = ({ to = [""], children }) => <button className="back" onClick={() => visit(...to)}><ArrowLeft size={18} /> {children}</button>;

const saved = (key, allowed, usual) => { try { return allowed.includes(localStorage["fiqh." + key]) ? localStorage["fiqh." + key] : usual; } catch { return usual; } };
/** A choice that stays on this phone. */
function useChoice(key, allowed, usual) {
  const [value, set] = useState(() => saved(key, allowed, usual));
  return [value, (next) => { set(next); try { localStorage["fiqh." + key] = next; } catch { /* the choice lasts until the app closes */ } }];
}
const ids = languages.map(({ lang }) => lang), phone = ids.find((id) => navigator.language.toLowerCase().split("-")[0] === id) || "en";
const nameOf = (book, menu) => (menu === "en" ? book.title : book.arabic);
const Name = ({ book }) => { const { menu } = useWords(); return menu === "en" ? book.title : <Arabic>{book.arabic}</Arabic>; };
function Ask({ start = "" }) {
  const { t } = useWords(), [text, set] = useState(start);
  return (
    <form className="ask" role="search" onSubmit={(event) => { event.preventDefault(); if (text.trim()) visit("ask", text.trim()); }}>
      <Search size={21} aria-hidden="true" /><input type="search" aria-label={t.ask} placeholder={t.hint} maxLength="200" value={text} onChange={(event) => set(event.target.value)} />
      <button aria-label={t.search}><ArrowRight size={21} /></button>
    </form>
  );
}

/** Where the second copy of a book has other words. */
function Notes({ book, chapter, from, to }) {
  const notes = book.notes.filter(([c, p]) => c === chapter && p >= from && p < to);
  const { t } = useWords();
  if (!notes.length) return null;
  return (
    <details className="notes">
      <summary>{t.differs(notes.length)}</summary>
      <ul>{notes.map(([, , here, there], i) => <li key={i}>{here && <p>{t.here}: <Arabic>{here}</Arabic></p>}<p>{there ? <>{here ? t.there : t.onlyThere}: <Arabic>{there}</Arabic></> : t.notThere}</p></li>)}</ul>
      <small>{t.other}: {book.second && <Arabic>{book.second}</Arabic>}</small>
    </details>
  );
}

function Passage({ item }) {
  const { t } = useWords();
  const { book, c, p, title, part, first, last, text } = item, paragraphs = text.split("\n");
  return (
    <article className="passage" data-school={book.school}>
      <h3><Arabic>{part ? `${part} · ${title}` : title}</Arabic></h3>
      {paragraphs.map((line, i) => <Arabic as="p" className="text" key={i}>{line}</Arabic>)}
      <Notes book={book} chapter={c} from={p} to={p + paragraphs.length} />
      <footer><span><Name book={book} />, {t.page(first, last)}</span><button onClick={() => visit("book", book.school, c, p)}>{t.chapter}</button></footer>
    </article>
  );
}

/** The hadith of the chosen language, or undefined while they open and null if they cannot. */
function useHadith(lang) {
  const [pack, set] = useState();
  useEffect(() => { let active = true; set(undefined); openHadith(lang).then((found) => active && set(found), () => active && set(null)); return () => { active = false; }; }, [lang]);
  return pack?.lang === lang || pack === null ? pack : undefined;
}
const rtl = (lang) => languages.find((one) => one.lang === lang)?.rtl;
const Said = ({ lang, children, as: Tag = "p", ...rest }) => <Tag lang={lang} dir={rtl(lang) ? "rtl" : "ltr"} {...rest}>{children}</Tag>;
const Credit = ({ pack }) => <p className="quiet"><bdi>HadeethEnc.com, {pack.version}</bdi></p>;
/** One hadith in the publisher's own words. `whole` adds the explanation. */
function Hadith({ item, lang, whole }) {
  const { t } = useWords();
  return (
    <article className="hadith card">
      {(whole || lang === "ar") && <Arabic as="p" className="text">{item.arabic}</Arabic>}
      {lang !== "ar" && (item.text ? <Said lang={lang} className="said">{item.text}</Said> : <p className="quiet">{t.missing}</p>)}
      <p className="proof"><Said as="span" lang={lang}>{item.grade}</Said>{item.reference && <Said as="span" lang={lang}>{item.reference}</Said>}</p>
      {whole ? <>
        {item.explanation && <><h2>{t.explanation}</h2>{item.explanation.split(/\n+/).filter((line) => line.trim()).map((line, i) => <Said key={i} lang={lang} className="said">{line}</Said>)}</>}
        {item.lessons && <><h2>{t.lessons}</h2><ul dir={rtl(lang) ? "rtl" : "ltr"}>{item.lessons.split(/\n+/).filter((line) => line.trim()).map((line, i) => <li key={i} lang={lang}>{line}</li>)}</ul></>}
      </> : <button onClick={() => visit("hadith", String(item.id))}>{t.explain}</button>}
    </article>
  );
}
function HadithList({ meaning, question, book }) {
  const { t, lang } = useWords(), pack = useHadith(lang), [shown, show] = useState(8);
  const found = useMemo(() => (pack ? findHadith(pack, meaning, question) : []), [pack, meaning, question]);
  useEffect(() => show(8), [meaning, lang]);
  if (!pack) return <p role="status">{pack === null ? t.failed : t.opening}</p>;
  if (!found.length) return <section className="none card" role="status"><h2>{t.noHadith}</h2><p>{t.noHadithHelp}</p></section>;
  return (
    <>
      <p className="care">{t.careHadith}</p>
      <div className="titleLine"><p className="quiet">{t.found(found.length)}</p>{book && <BookButton onClick={book} />}</div>
      {found.slice(0, shown).map((item) => <Hadith key={item.id} item={item} lang={lang} />)}
      {found.length > shown && <button className="second" onClick={() => show(shown + 12)}>{t.more}</button>}
      <Credit pack={pack} />
    </>
  );
}
function OneHadith({ id }) {
  const { t, lang } = useWords(), pack = useHadith(lang);
  if (!pack) return <p role="status">{pack === null ? t.failed : t.opening}</p>;
  const item = pack.list.find((one) => one.id === id);
  return <><button className="back" onClick={() => history.back()}><ArrowLeft size={18} /> {t.hadith}</button>{item ? <><Hadith item={item} lang={lang} whole /><p className="care">{t.careHadith}</p><Credit pack={pack} /></> : <p>{t.elsewhere}</p>}</>;
}

/** Titles only. The answer opens on the publisher's own page. */
function Fatwas({ meaning, question, school }) {
  const { t, menu } = useWords(), [all, set] = useState(), [shown, show] = useState(20);
  useEffect(() => { let active = true; openFatwas().then((list) => active && set(list), () => active && set(null)); return () => { active = false; }; }, []);
  const found = useMemo(() => (all ? findFatwas(all, meaning, question).filter((one) => school === "all" || one.school === school) : []), [all, meaning, question, school]);
  useEffect(() => show(20), [meaning, school]);
  if (!all) return <p role="status">{all === null ? t.failed : t.opening}</p>;
  if (!found.length) return <section className="none card" role="status"><h2>{t.noFatwas}</h2><p>{t.noFatwasHelp}</p></section>;
  return (
    <>
      <p className="care">{t.careFatwas}</p>
      <p className="quiet">{t.foundFatwas(found.length)}</p>
      <ul className="fatwas">{found.slice(0, shown).map((one) => <li key={one.url}><a href={one.url} target="_blank" rel="noopener noreferrer"><span><span lang="en" dir="ltr">{one.slug.charAt(0).toUpperCase() + one.slug.slice(1).replaceAll("-", " ")}</span><small>{t.schools[one.school]}, <bdi>{one.publisher.replaceAll("-", " ")}</bdi></small></span><ExternalLink size={17} aria-hidden="true" /></a></li>)}</ul>
      {found.length > shown && <button className="second" onClick={() => show(shown + 40)}>{t.more}</button>}
    </>
  );
}

function Results({ meaning, school }) {
  const { t } = useWords(), shown = books.filter((book) => school === "all" || book.school === school);
  const found = useMemo(() => shown.map((book) => [book, search(passagesOf(book), meaning, school === "all" ? 1 : 4)]), [meaning, school]);
  if (found.every(([, list]) => !list.length)) return <section className="none card" role="status"><h2>{t.none}</h2><p>{t.noneHelp}</p></section>;
  return found.map(([book, list]) => (
    <section key={book.school}>
      <h2 data-school={book.school}>{t.schools[book.school]}</h2>
      {list.map((item) => <Passage key={item.c + ":" + item.p} item={item} />)}
      {!list.length && <p className="quiet">{t.nothing}</p>}
    </section>
  ));
}
/** The two kinds of source, never mixed: hadith in the reader's language, and what the books of the schools say. */
function Both({ meaning, question, topic }) {
  const { t, menu } = useWords(), [view, look] = useChoice("view", ["hadith", "books", "fatwas"], "hadith"), [school, choose] = useChoice("school", books.map((book) => book.school), "all");
  const chapters = topic ? books.filter((book) => school === "all" || book.school === school).map((book) => [book, chaptersOn(book, topic)]).filter(([, list]) => list.length) : [];
  return (
    <>
      <Tabs label={t.search} options={[["hadith", t.hadith], ["books", t.four], ["fatwas", t.fatwas]]} value={view} onChange={look} />
      {view === "hadith" ? <HadithList meaning={meaning} question={question} book={topic && (() => visit("read", "topic", topic.id))} /> : <>
        <Tabs label={t.school} options={[["all", t.all], ...Object.entries(t.schools)]} value={school} onChange={choose} />
        {view === "fatwas" ? <Fatwas meaning={meaning} question={question} school={school} /> : <>
        <p className="care">{t.care}</p>{menu !== "ar" && <p className="quiet">{t.only}</p>}
        {!!chapters.length && <section className="chapters"><h2>{t.chapters}</h2>{chapters.map(([book, list]) => <div key={book.school} data-school={book.school}><b>{t.schools[book.school]}</b>{list.map((c) => <button key={c} onClick={() => visit("book", book.school, c)}><Arabic>{book.chapters[c][0]}</Arabic></button>)}</div>)}</section>}
        <Results meaning={meaning} school={school} />
        </>}
      </>}
    </>
  );
}

function Home({ tools }) {
  const { t, menu } = useWords();
  return (
    <>
      <Sky name="IlmFiqh" greeting={t.greeting} title={t.title} tools={tools}><Ask /></Sky>
      {groups.map((group) => <section key={group.en} className="group"><h2>{group[menu]}</h2><ul>{group.topics.map((topic) => <li key={topic.id}><button onClick={() => visit("topic", topic.id)}><span>{topic[menu]}</span></button></li>)}</ul></section>)}
    </>
  );
}
function Topic({ topic }) {
  const { t, menu } = useWords(), meaning = useMemo(() => ({ topics: [topic], words: [], arabic: [] }), [topic]);
  return <><Back>{t.back}</Back><h1>{topic[menu]}</h1><Both meaning={meaning} topic={topic} /></>;
}
function Question({ text }) {
  const { t, menu } = useWords(), meaning = useMemo(() => understand(text), [text]);
  return (
    <>
      <Back>{t.back}</Back>
      <Ask key={text} start={text} />
      {!!meaning.topics.length && <p className="quiet">{t.looking}: {meaning.topics.map((topic) => topic[menu]).join(", ")}{meaning.words.length > 0 && " + " + meaning.words.map(({ keys }) => keys[0]).join(", ")}</p>}
      <Both meaning={meaning} question={text} />
    </>
  );
}

function Books() {
  const { t, menu } = useWords();
  return (
    <>
      <h1>{t.books}</h1>
      {menu !== "ar" && <p className="quiet">{t.only}</p>}
      {books.map((book) => <button className="book card" key={book.school} data-school={book.school} onClick={() => visit("book", book.school)}><small>{t.schools[book.school]}</small><Arabic>{book.arabic}</Arabic>{menu === "en" && <b>{book.title}</b>}<span><bdi>{book.author}</bdi>, {t.died(book.died)}</span></button>)}
    </>
  );
}
function Contents({ book }) {
  const { t, menu } = useWords();
  return (
    <>
      <Back to={["books"]}>{t.contents}</Back>
      <div className="titleLine"><h1 lang={menu === "en" ? undefined : "ar"}>{nameOf(book, menu)}</h1><BookButton onClick={() => visit("read", "book", book.school)} /></div>
      <p><bdi>{book.author}</bdi>, {t.died(book.died)}. {t.schools[book.school]}. {t.edition}: <Arabic>{book.edition}</Arabic></p>
      <p className="quiet">{book.second ? t.compared : t.single}</p>
      <ol className="contents">{book.chapters.map(([title, , paragraphs], c) => (title || paragraphs.length > 0) && <li key={c}><button onClick={() => visit("book", book.school, c)}><Arabic>{title || t.start}</Arabic>{paragraphs.length > 0 && paragraphs[0][1] > 0 && <small>{paragraphs[0][1]}</small>}</button></li>)}</ol>
    </>
  );
}
function Chapter({ book, at, target }) {
  const { t, menu } = useWords(), [title, , paragraphs] = book.chapters[at];
  useEffect(() => { document.getElementById("p" + target)?.scrollIntoView({ block: "center" }); }, [at, target]);
  const lost = !paragraphs.length && book.notes.some(([c]) => c === at);
  return (
    <div className="reader" data-school={book.school}>
      <div className="titleLine"><Back to={["book", book.school]}>{nameOf(book, menu)}</Back>{!!paragraphs.length && <BookButton onClick={() => visit("read", "book", book.school, at)} />}</div>
      <h1><Arabic>{title || t.start}</Arabic></h1>
      <p className="care">{t.care}</p>
      {lost && <p role="note">{t.lost}</p>}
      {!paragraphs.length && !lost && <p className="quiet">{t.heading}</p>}
      {paragraphs.map(([text, first, last], p) => <div key={p} id={"p" + p} className={target === p ? "here" : ""}>{(!p || paragraphs[p - 1][1] !== first) && <small className="page">{t.page(first, first)}</small>}<Arabic as="p" className="text">{text}</Arabic><Notes book={book} chapter={at} from={p} to={p + 1} /></div>)}
      {lost && <Notes book={book} chapter={at} from={0} to={1} />}
      <div className="turn"><button disabled={!at} onClick={() => visit("book", book.school, at - 1)}>{t.previous}</button><button disabled={at + 1 === book.chapters.length} onClick={() => visit("book", book.school, at + 1)}>{t.next}</button></div>
    </div>
  );
}

// The book reader. It opens where the reader stopped, or at the chapter that was on the screen.
const paper = new Map(books.map((book) => [book.school, {
  rtl: true, start: (place) => place.p,
  chapters: book.chapters.flatMap(([title, , paragraphs], c) => (paragraphs.length ? [{
    title: title || "بداية الكتاب", holds: (place) => place.c === c, place: (p) => ({ c, p }),
    load: async () => [{ text: title || "بداية الكتاب", head: true, lang: "ar", at: 0 }, ...paragraphs.map(([text], p) => ({ text, lang: "ar", at: p }))],
  }] : [])),
}]));
function BookOnPaper({ book, chapter }) {
  const key = "fiqh.place." + book.school;
  let place = { c: Number(chapter), p: 0 };
  if (!book.chapters[chapter]?.[2].length) { try { place = JSON.parse(localStorage[key]); } catch { /* the first page */ } }
  return <PaperBook title={book.arabic} source={paper.get(book.school)} start={{ c: place?.c || 0, p: place?.p || 0 }} onPlace={(now) => { try { localStorage[key] = JSON.stringify(now); } catch { /* opens at the start next time */ } }} close={() => history.back()} />;
}
function TopicOnPaper({ topic }) {
  const { t, lang, menu } = useWords(), pack = useHadith(lang);
  const source = useMemo(() => pack && {
    rtl: Boolean(rtl(lang)), start: () => 0,
    chapters: findHadith(pack, { topics: [topic], words: [], arabic: [] }).map((item) => ({
      title: "HadeethEnc " + item.id, holds: (place) => place.id === item.id, place: () => ({ id: item.id }),
      load: async () => [
        { text: item.arabic, lang: "ar" }, ...(lang === "ar" ? [] : [{ text: item.text || t.missing, lang: item.text ? lang : menu }]), { text: [item.grade, item.reference].filter(Boolean).join(". "), lang },
        ...(item.explanation ? [{ text: t.explanation, head: true, lang: menu }, ...item.explanation.split(/\n+/).filter((line) => line.trim()).map((text) => ({ text, lang }))] : []),
        ...(item.lessons ? [{ text: t.lessons, head: true, lang: menu }, ...item.lessons.split(/\n+/).filter((line) => line.trim()).map((text) => ({ text, lang }))] : []),
      ].map((block, at) => ({ ...block, at })),
    })),
  }, [pack, topic]);
  if (!source?.chapters.length) return <p role="status">{pack === null ? t.failed : source ? t.noHadith : t.opening}</p>;
  return <PaperBook title={topic[menu]} source={source} start={{}} onPlace={() => {}} close={() => history.back()} />;
}

const About = () => (
  <div lang="en" dir="ltr">
    <h1>About IlmFiqh</h1>
    <p>Part of the IlmShelf family. This is an early version, 0.2.0.</p>
    <h2>What it does</h2>
    <p>IlmFiqh finds hadith on fiqh with their published translation and explanation, in 16 languages. Beside them it finds passages in four short Arabic books, one from each school. No AI writes, sums up or translates a hadith or a book here.</p>
    <p>A topic lists the hadith whose text, or whose published lessons, use its Arabic terms. It is not a complete list, and not every hadith on it decides the question.</p>
    <p>One book is not a whole school. Later scholars of a school may hold another view, and each book is short. Only a scholar can say what applies to you.</p>
    <p>The Fatwas tab lists 96,952 titles from IslamQA.org, taken in December 2026. IlmFiqh has no answers: a tap opens the publisher’s page and needs the internet. Most are Hanafi, and very few are Maliki or Hanbali. Titles come from the web addresses, so some are cut short.</p>
    <h2>What has been checked</h2>
    <ul>
      <li>The hadith are packed word for word as HadeethEnc published them. Where a translation was found to belong to another hadith or to stop early, it is left out and the app says so.</li>
      <li>Every letter of the books matches the downloaded text. A test checks this.</li>
      <li>Three books were compared word by word with a second copy. Places that differ have a note.</li>
      <li>In Minhaj al-Talibin, the first line of the chapter on voluntary prayer was in the wrong place. It was moved to where both other copies have it. The printer’s own words after the end of the book were left out.</li>
      <li>In Umdat al-Fiqh, the chapter on the punishment for zina had no text. The other copy’s text is shown there as a note.</li>
    </ul>
    <h2>What has not been checked</h2>
    <ul>
      <li>Which hadith belong to a topic is worked out from their words. No scholar has checked the lists.</li>
      <li>The Urdu and Arabic menus were written for IlmFiqh, and no native reader has checked them. This page is only in English.</li>
      <li>Nobody at IlmFiqh has read the fatwas it links to.</li>
      <li>No scholar has reviewed this app, the choice of books or the list of topics.</li>
      <li>Al-Quduri has no second copy here. The last lines of the book have no page number in the source.</li>
      <li>The texts and page numbers were not compared with the printed books. In Umdat al-Fiqh, small numbers point to footnotes of the printed book, which are not here.</li>
    </ul>
    <h2>Sources</h2>
    <p>Hadith, translations, gradings and explanations: HadeethEnc.com, its group “Jurisprudence and Juristic Principles”. The version of each language is shown under its hadith.</p>
    <p>The four books are from OpenITI, under the licence CC BY-NC-SA 4.0. It allows free, non-commercial use with credit. IlmFiqh took away OpenITI’s marks, split the books into chapters and added the notes. The book data in this app has the same licence.</p>
    <ul>{books.map((book) => <li key={book.school}><b>{book.title}</b>, {book.author}. <Arabic>{book.edition}</Arabic>{book.second && <>. Second copy: <Arabic>{book.second}</Arabic></>}. <span className="file">{book.source}</span></li>)}</ul>
    <TouchChoice />
    <h2>Privacy</h2>
    <p>There are no accounts, ads or tracking. Your questions stay on this phone, and the app works without the internet. When you open a fatwa, IslamQA.org sees which page you open.</p>
  </div>
);

function App() {
  const [[tab, first, second, third], set] = useState(read), [lang, speak] = useChoice("language", ids, phone);
  const menu = menuOf(lang), t = wordsOf(lang), words = useMemo(() => ({ t, lang, menu }), [lang]);
  useEffect(() => {
    const change = () => { set(read()); document.querySelector("main").scrollTop = 0; };
    addEventListener("hashchange", change);
    return () => removeEventListener("hashchange", change);
  }, []);
  // Before the bars below measure themselves. A layout effect here would run after theirs.
  if (document.documentElement.lang !== menu || !document.documentElement.dir) Object.assign(document.documentElement, { lang: menu, dir: menu === "en" ? "ltr" : "rtl" });
  const tools = <label className="speak"><Languages size={19} aria-hidden="true" /><Wheel floating aria-label={t.language} value={lang} onChange={(event) => speak(event.target.value)}>{languages.map((one) => <option key={one.lang} value={one.lang}>{one.name}</option>)}</Wheel></label>;
  const reading = tab === "read", book = books.find((one) => one.school === (reading ? second : first)), topic = topics.find(({ id }) => id === (reading ? second : first));
  const view = reading && first === "book" && book ? <BookOnPaper book={book} chapter={third} />
    : reading && first === "topic" && topic ? <TopicOnPaper topic={topic} />
    : tab === "topic" && topic ? <Topic topic={topic} />
    : tab === "ask" && first ? <Question text={first.slice(0, 200)} />
    : tab === "hadith" && first ? <OneHadith id={Number(first)} />
    : tab === "book" && book ? (book.chapters[second] ? <Chapter book={book} at={Number(second)} target={third ? Number(third) : undefined} /> : <Contents book={book} />)
    : tab === "books" || tab === "book" ? <Books /> : tab === "about" ? <About /> : null;
  const tabs = [["", t.topics, Search], ["books", t.books, BookOpen], ["about", t.about, Info]];
  const here = tab === "books" || tab === "book" || (reading && first === "book") ? 1 : tab === "about" ? 2 : 0;
  return <Words.Provider value={words}><Frame key={menu} name="IlmFiqh" label="Main" home={!view} tools={tools} tabs={tabs} chosen={here} go={(id) => visit(id)}>{view || <Home tools={tools} />}</Frame></Words.Provider>;
}
watchTouch();
createRoot(document.getElementById("root")).render(<App />);

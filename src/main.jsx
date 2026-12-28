import "@fontsource-variable/figtree";
import "@fontsource/amiri/arabic-400.css";
import "@fontsource/amiri/arabic-700.css";
import "./style.css";
import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowLeft, BookOpen, Info, Search } from "lucide-react";
import books from "./data/books.json";
import { groups, topics } from "./topics.js";
import { chaptersOn, pagesOf, passages, search, understand } from "./search.js";

const schools = { hanafi: "Hanafi", maliki: "Maliki", shafii: "Shafi‘i", hanbali: "Hanbali" };
const lists = new Map();
const passagesOf = (book) => lists.get(book) || lists.set(book, passages(book)).get(book);
const Arabic = ({ children, as: Tag = "span", ...rest }) => <Tag lang="ar" dir="rtl" {...rest}>{children}</Tag>;

// The open screen lives in the address, so the phone's back button works: #book/hanafi/3
const read = () => location.hash.slice(1).split("/").map((part) => { try { return decodeURIComponent(part); } catch { return ""; } });
const visit = (...parts) => { location.hash = parts.map(encodeURIComponent).join("/"); };
const Back = ({ to = [""], children }) => <button className="back" onClick={() => visit(...to)}><ArrowLeft size={18} /> {children}</button>;

function savedSchool() { try { return schools[localStorage["fiqh.school"]] ? localStorage["fiqh.school"] : "all"; } catch { return "all"; } }
function useSchool() {
  const [school, set] = useState(savedSchool);
  return [school, (next) => { set(next); try { localStorage["fiqh.school"] = next; } catch { /* the choice lasts until the app closes */ } }];
}
const Schools = ({ school, choose }) => (
  <div className="schools" role="group" aria-label="School">{[["all", "All four"], ...Object.entries(schools)].map(([id, name]) => <button key={id} data-school={id} aria-pressed={school === id} onClick={() => choose(id)}>{name}</button>)}</div>
);
function Ask({ start = "" }) {
  const [text, set] = useState(start);
  return (
    <form className="ask" role="search" onSubmit={(event) => { event.preventDefault(); if (text.trim()) visit("ask", text.trim()); }}>
      <input type="search" aria-label="What are you looking for?" placeholder="wiping over socks, zakat on gold, وضو" maxLength="200" value={text} onChange={(event) => set(event.target.value)} />
      <button aria-label="Search"><Search size={21} /></button>
    </form>
  );
}
const Care = () => <p className="care">This is what the book says. It is not a ruling for your situation. Before you act on it, ask a scholar.</p>;

/** Where the second copy of a book has other words. */
function Notes({ book, chapter, from, to }) {
  const notes = book.notes.filter(([c, p]) => c === chapter && p >= from && p < to);
  if (!notes.length) return null;
  return (
    <details className="notes">
      <summary>{notes.length === 1 ? "Another copy differs in 1 place" : `Another copy differs in ${notes.length} places`}</summary>
      <ul>{notes.map(([, , here, there], i) => <li key={i}>{here && <p>Here: <Arabic>{here}</Arabic></p>}<p>{there ? <>{here ? "There: " : "Only there: "}<Arabic>{there}</Arabic></> : "These words are not in the other copy."}</p></li>)}</ul>
      <small>The other copy: {book.second && <Arabic>{book.second}</Arabic>}, from OpenITI. Its scan can have mistakes too.</small>
    </details>
  );
}

function Passage({ item }) {
  const { book, c, p, title, part, first, last, text } = item, paragraphs = text.split("\n");
  return (
    <article className="passage" data-school={book.school}>
      <h3><Arabic>{part ? `${part} · ${title}` : title}</Arabic></h3>
      {paragraphs.map((line, i) => <Arabic as="p" className="text" key={i}>{line}</Arabic>)}
      <Notes book={book} chapter={c} from={p} to={p + paragraphs.length} />
      <footer><span>{book.title}, {pagesOf(first, last)}</span><button onClick={() => visit("book", book.school, c, p)}>Read the chapter</button></footer>
    </article>
  );
}

function Results({ meaning, school }) {
  const shown = books.filter((book) => school === "all" || book.school === school);
  const found = useMemo(() => shown.map((book) => [book, search(passagesOf(book), meaning, school === "all" ? 1 : 4)]), [meaning, school]);
  if (found.every(([, list]) => !list.length)) return (
    <section className="none" role="status"><h2>No passage found</h2><p>The books may use other words, or may not cover this. IlmFiqh does not guess.</p><p>Try one plain word, choose a topic, or ask a scholar.</p></section>
  );
  return found.map(([book, list]) => (
    <section key={book.school}>
      <h2 data-school={book.school}>{schools[book.school]}</h2>
      {list.map((item) => <Passage key={item.c + ":" + item.p} item={item} />)}
      {!list.length && <p className="quiet">Nothing found in {book.title}. The book may still cover it in other words.</p>}
    </section>
  ));
}

function Home({ school, choose }) {
  return (
    <>
      <h1>IlmFiqh</h1>
      <p>See where the books of the four schools speak about a topic, with the chapter and page.</p>
      <Ask />
      <Schools school={school} choose={choose} />
      <p className="care">The books are in Arabic. IlmFiqh does not translate them or give rulings. Read them with a scholar.</p>
      {groups.map((group) => <section key={group.en} className="group"><h2>{group.en} <span lang="ur" dir="rtl">{group.ur}</span></h2><ul>{group.topics.map(({ id, en, ur }) => <li key={id}><button onClick={() => visit("topic", id)}><span>{en}</span><span lang="ur" dir="rtl">{ur}</span></button></li>)}</ul></section>)}
    </>
  );
}

function Topic({ topic, school, choose }) {
  const meaning = useMemo(() => ({ topics: [topic], words: [], arabic: [] }), [topic]);
  const chapters = books.filter((book) => school === "all" || book.school === school).map((book) => [book, chaptersOn(book, topic)]).filter(([, list]) => list.length);
  return (
    <>
      <Back>Topics</Back>
      <h1>{topic.en} <span lang="ur" dir="rtl">{topic.ur}</span></h1>
      <Schools school={school} choose={choose} />
      <Care />
      {!!chapters.length && <section className="chapters"><h2>Chapters</h2>{chapters.map(([book, list]) => <div key={book.school} data-school={book.school}><b>{schools[book.school]}</b>{list.map((c) => <button key={c} onClick={() => visit("book", book.school, c)}><Arabic>{book.chapters[c][0]}</Arabic></button>)}</div>)}</section>}
      <Results meaning={meaning} school={school} />
    </>
  );
}

function Question({ text, school, choose }) {
  const meaning = useMemo(() => understand(text), [text]);
  return (
    <>
      <Back>Topics</Back>
      <Ask key={text} start={text} />
      <Schools school={school} choose={choose} />
      {!!meaning.topics.length && <p className="quiet">Looking for: {meaning.topics.map(({ en }) => en).join(", ")}{meaning.words.length > 0 && " and " + meaning.words.map(({ keys }) => keys[0]).join(", ")}</p>}
      <Care />
      <Results meaning={meaning} school={school} />
    </>
  );
}

const Books = () => (
  <>
    <h1>Books</h1>
    {books.map((book) => <button className="book" key={book.school} data-school={book.school} onClick={() => visit("book", book.school)}><small>{schools[book.school]}</small><Arabic>{book.arabic}</Arabic><b>{book.title}</b><span>{book.author}, died {book.died} AH</span></button>)}
  </>
);
function Contents({ book }) {
  return (
    <>
      <Back to={["books"]}>Books</Back>
      <h1 data-school={book.school}>{book.title}</h1>
      <p>{book.author}, died {book.died} AH. {schools[book.school]} school. Printed edition: <Arabic>{book.edition}</Arabic></p>
      <p className="quiet">{book.second ? "Compared word by word with a second copy. Places that differ are marked." : "Only one copy was available, so its wording has not been compared with another."}</p>
      <ol className="contents">{book.chapters.map(([title, , paragraphs], c) => (title || paragraphs.length > 0) && <li key={c}><button onClick={() => visit("book", book.school, c)}><Arabic>{title || "بداية الكتاب"}</Arabic>{paragraphs.length > 0 && paragraphs[0][1] > 0 && <small>{paragraphs[0][1]}</small>}</button></li>)}</ol>
    </>
  );
}
function Chapter({ book, at, target }) {
  const [title, , paragraphs] = book.chapters[at];
  useEffect(() => { document.getElementById("p" + target)?.scrollIntoView({ block: "center" }); }, [at, target]);
  const lost = !paragraphs.length && book.notes.some(([c]) => c === at);
  return (
    <div className="reader" data-school={book.school}>
      <Back to={["book", book.school]}>{book.title}</Back>
      <h1><Arabic>{title || "بداية الكتاب"}</Arabic></h1>
      <Care />
      {lost && <p role="note">This copy has no text for this chapter. The other copy has it, below.</p>}
      {!paragraphs.length && !lost && <p className="quiet">This is only a heading. The text starts in the next chapter.</p>}
      {paragraphs.map(([text, first, last], p) => <div key={p} id={"p" + p} className={target === p ? "here" : ""}>{(!p || paragraphs[p - 1][1] !== first) && <small className="page">{pagesOf(first, first)}</small>}<Arabic as="p" className="text">{text}</Arabic><Notes book={book} chapter={at} from={p} to={p + 1} /></div>)}
      {lost && <Notes book={book} chapter={at} from={0} to={1} />}
      <div className="turn"><button disabled={!at} onClick={() => visit("book", book.school, at - 1)}>Previous chapter</button><button disabled={at + 1 === book.chapters.length} onClick={() => visit("book", book.school, at + 1)}>Next chapter</button></div>
    </div>
  );
}

const About = () => (
  <>
    <h1>About IlmFiqh</h1>
    <p>Part of the IlmShelf family. This is an early version, 0.1.0.</p>
    <h2>What it does</h2>
    <p>IlmFiqh finds passages in four short books, one from each school. It matches your words with the Arabic terms the books use. No AI writes, sums up or translates anything here.</p>
    <p>One book is not a whole school. Later scholars of a school may hold another view, and each book is short. Only a scholar can say what applies to you.</p>
    <h2>What has been checked</h2>
    <ul>
      <li>Every letter in the app matches the downloaded text. A test checks this.</li>
      <li>Three books were compared word by word with a second copy. Places that differ have a note.</li>
      <li>In Minhaj al-Talibin, the first line of the chapter on voluntary prayer was in the wrong place. It was moved to where both other copies have it. The printer’s own words after the end of the book were left out.</li>
      <li>In Umdat al-Fiqh, the chapter on the punishment for zina had no text. The other copy’s text is shown there as a note.</li>
    </ul>
    <h2>What has not been checked</h2>
    <ul>
      <li>No scholar has reviewed this app, the choice of books or the list of topics.</li>
      <li>Al-Quduri has no second copy here. The last lines of the book have no page number in the source.</li>
      <li>The texts and page numbers were not compared with the printed books. In Umdat al-Fiqh, small numbers point to footnotes of the printed book, which are not here.</li>
    </ul>
    <h2>Sources</h2>
    <p>The texts are from OpenITI, under the licence CC BY-NC-SA 4.0. It allows free, non-commercial use with credit. IlmFiqh took away OpenITI’s marks, split the books into chapters and added the notes. The book data in this app has the same licence.</p>
    <ul>{books.map((book) => <li key={book.school}><b>{book.title}</b>, {book.author}. <Arabic>{book.edition}</Arabic>{book.second && <>. Second copy: <Arabic>{book.second}</Arabic></>}. <span className="file">{book.source}</span></li>)}</ul>
    <h2>Privacy</h2>
    <p>There are no accounts, ads or tracking. Your questions stay on this phone, and the app works without the internet.</p>
  </>
);

function App() {
  const [[tab, first, second, third], set] = useState(read), [school, choose] = useSchool();
  useEffect(() => {
    const change = () => { set(read()); document.querySelector("main").scrollTop = 0; };
    addEventListener("hashchange", change);
    return () => removeEventListener("hashchange", change);
  }, []);
  const book = books.find((one) => one.school === first), topic = topics.find(({ id }) => id === first);
  const view = tab === "topic" && topic ? <Topic {...{ topic, school, choose }} />
    : tab === "ask" && first ? <Question text={first.slice(0, 200)} {...{ school, choose }} />
    : tab === "book" && book ? (book.chapters[second] ? <Chapter book={book} at={Number(second)} target={third ? Number(third) : undefined} /> : <Contents book={book} />)
    : tab === "books" || tab === "book" ? <Books /> : tab === "about" ? <About /> : <Home {...{ school, choose }} />;
  const here = tab === "books" || tab === "book" ? "books" : tab === "about" ? "about" : "";
  return <><main>{view}</main><nav aria-label="Main">{[["", "Topics", Search], ["books", "Books", BookOpen], ["about", "About", Info]].map(([id, name, Icon]) => <button key={name} aria-current={here === id ? "page" : undefined} onClick={() => visit(id)}><Icon size={22} />{name}</button>)}</nav></>;
}
createRoot(document.getElementById("root")).render(<App />);

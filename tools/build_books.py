"""Turns the four OpenITI texts in sources/ into src/data/books.json: python3 tools/build_books.py

Nothing in a book is corrected or reworded. Only OpenITI's own marks are taken away, and check() proves it.
repairs() holds the only exceptions. Where a second copy of the book differs, the place gets a note with the other wording.
OpenITI puts a page mark at the END of its page, so a passage belongs to the next mark after it.
"""
import difflib, hashlib, json, re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
BOOKS = [
    ("hanafi", "0428AbuHusaynQuduri.Mukhtasar.Sham19Y0124336-ara1", "Mukhtasar al-Quduri", "مختصر القدوري", "Abu al-Husayn al-Quduri", 428, "دار الكتب العلمية، 1418هـ", "5afe2b902f"),
    ("maliki", "0386IbnAbiZaydQayrawani.Risala.Shamela0011373-ara1", "Al-Risala", "متن الرسالة", "Ibn Abi Zayd al-Qayrawani", 386, "دار الفكر", "96e0bc5d19"),
    ("shafii", "0676Nawawi.MinhajTalibin.Shamela0012096-ara1", "Minhaj al-Talibin", "منهاج الطالبين وعمدة المفتين في الفقه", "Yahya ibn Sharaf al-Nawawi", 676, "دار الفكر، 1425هـ", "8621ae635a"),
    ("hanbali", "0620IbnQudamaMaqdisi.CumdatFiqh.Shamela0011315-ara1", "Umdat al-Fiqh", "عمدة الفقه", "Ibn Qudama al-Maqdisi", 620, "المكتبة العصرية، 1425هـ", "81c71e8654"),
]
SECOND = {
    "maliki": ("0386IbnAbiZaydQayrawani.Risala.JK000171-ara1", "دار الفكر"),
    "shafii": ("0676Nawawi.MinhajTalibin.JK001168-ara1", "دار المعرفة"),
    "hanbali": ("0620IbnQudamaMaqdisi.CumdatFiqh.JK000287-ara1", "مكتبة الطرفين"),
}
MOVED = "### | باب صلاة النفل\n# قسمان قسم لا يسن جماعة فمنه الرواتب مع الفرائض وهي ركعتان قبل\n"
def repairs(school, raw):
    if school == "shafii":
        # The first line of this chapter was filed after its end. Both other copies in OpenITI have it here.
        old, new = MOVED + "# PageV01P035\n", "# PageV01P035\n# الصبح وركعتان قبل الظهر"
        assert raw.count(old) == raw.count(new) == 1
        raw = raw.replace(old, "").replace(new, MOVED + new)
        # The printer's own words after the end of the book.
        start = raw.index("# بعد حمد ذوي الجلال ومفيض الخير")
        assert "طبع متن المنهاج" in raw[start:] and "كتاب" in raw[start:] and len(raw) - start < 1200
        raw = raw[:start]
    # OpenITI's words for a chapter it has no text for, not the author's.
    return raw.replace("# No pages\n# PageV00P000\n", "")

PAGE = re.compile(r"PageV(\d+)P(\d+)")
HEAD = re.compile(r"^###\s*(\|+)\s*(?:AUTO\s+)?(.*)$")

def body(raw):
    return raw.split("#META#Header#End#", 1)[1]

def parse(raw):
    """Chapters of [title, level, paragraphs], where a paragraph is [text, first page, last page]."""
    text = re.sub(r"\n~~", " ", body(raw))
    text = re.sub(r"\bms\d+\b", " ", text)
    chapters, waiting = [], []
    for line in text.split("\n"):
        head = HEAD.match(line)
        if head:
            chapters.append([" ".join(PAGE.sub(" ", head[2]).split()), len(head[1]), []])
        elif line.strip() and not chapters:
            chapters.append(["", 1, []])
        if not line.strip():
            continue
        if not head:
            pieces, words = PAGE.split(re.sub(r"^#\s?", "", line)), ""
            paragraph = None
            # split() gives: text, volume, page, text, volume, page, text
            for i in range(0, len(pieces), 3):
                words = " ".join(pieces[i].split())
                if words and words != "...":
                    if paragraph is None:
                        paragraph = ["", 0, 0]
                        chapters[-1][2].append(paragraph)
                        waiting.append((paragraph, 1))
                    paragraph[0] = (paragraph[0] + " " + words).strip()
                    waiting.append((paragraph, 2))
                if i + 2 < len(pieces):
                    page = int(pieces[i + 2])
                    for item, slot in waiting:
                        item[slot] = page
                    waiting.clear()
        else:
            for mark in PAGE.finditer(line):
                for item, slot in waiting:
                    item[slot] = int(mark[2])
                waiting.clear()
    # Text after the last page mark keeps page 0, which the app shows as "page not given".
    return chapters

def check(raw, chapters):
    """Every letter, digit and sign of the source is in the result, in the same order."""
    source = re.sub(r"^###\s*\|+\s*(?:AUTO\s+)?", "", body(raw), flags=re.M)
    source = re.sub(r"^(#\s?|~~)", "", source, flags=re.M)
    source = re.sub(r"PageV\d+P\d+|\bms\d+\b", " ", source)
    source = re.sub(r"^\s*\.\.\.\s*$", "", source, flags=re.M)
    ours = "".join(title + "".join(text for text, _, _ in paragraphs) for title, _, paragraphs in chapters)
    a, b = "".join(source.split()), "".join(ours.split())
    if a != b:
        at = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
        raise SystemExit(f"The text changed at letter {at}: {a[at-30:at+30]!r} became {b[at-30:at+30]!r}")
    return len(a)

def plain(word):
    word = re.sub("[\u064b-\u0652\u0640]", "", word)
    return re.sub("[إأآٱ]", "ا", word).replace("ى", "ي").replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي")

WORD = re.compile("[\u0621-\u0652]+")
def compare(chapters, other):
    """Notes on where the second copy has other words: [chapter, paragraph, words here, words there]."""
    other = re.sub(r"PageV\d+P\d+|\bms\d+\b|AUTO", " ", re.sub(r"\n~~", " ", body(other)))
    ours = [(word, c, p) for c, (_, _, list_) in enumerate(chapters) for p, (text, _, _) in enumerate(list_) for word in WORD.findall(text)]
    theirs = WORD.findall(other)
    match = difflib.SequenceMatcher(None, [plain(x[0]) for x in ours], [plain(x) for x in theirs], autojunk=False)
    titles = {"".join(map(plain, WORD.findall(title))) for title, _, _ in chapters}
    notes, same = [], 0
    for kind, i1, i2, j1, j2 in match.get_opcodes():
        if kind == "equal":
            same += i2 - i1
            continue
        a, b = "".join(plain(x[0]) for x in ours[i1:i2]), "".join(map(plain, theirs[j1:j2]))
        # The same letters with a space in another place, or a chapter title printed inside the text.
        if a == b or (not a and b in titles) or (not b and a in titles):
            continue
        _, c, p = ours[min(i1, len(ours) - 1)] if i1 < i2 or not i1 else ours[i1 - 1]
        # A chapter that this copy has no text for: the whole text there belongs under its title.
        after = c + 1
        if i1 == i2 and after < len(chapters) and not chapters[after][2] and chapters[after][0].startswith("باب") and b.startswith("".join(map(plain, WORD.findall(chapters[after][0])))):
            c, p = after, 0
            # The next chapter's title is not part of this one.
            following = [plain(word) for word in WORD.findall(chapters[after + 1][0])] if after + 1 < len(chapters) else []
            if following and [plain(word) for word in theirs[j2 - len(following):j2]] == following:
                j2 -= len(following)
            j1 += len(WORD.findall(chapters[after][0]))
        notes.append([c, p, " ".join(x[0] for x in ours[i1:i2]), " ".join(theirs[j1:j2])])
    return notes, same / max(len(ours), len(theirs))

if __name__ == "__main__":
    sums = dict(reversed(line.split()) for line in (root / "sources/SHA256SUMS").read_text().splitlines())
    result = []
    for school, name, title, arabic, author, died, edition, commit in BOOKS:
        data = (root / "sources" / name).read_bytes()
        if hashlib.sha256(data).hexdigest() != sums[name]:
            raise SystemExit(name + " is not the file that was downloaded")
        raw = repairs(school, data.decode("utf-8"))
        chapters = parse(raw)
        letters = check(raw, chapters)
        every = [p for c in chapters for p in c[2]]
        pages = [p[1] for p in every if p[1]]
        unknown = sum(not p[1] or not p[2] for p in every)
        assert all(p[1] == 0 or p[2] == 0 for p in every[len(every) - unknown:]), name
        # Shamela sometimes writes a page twice where a chapter starts, but the pages never go back.
        assert pages == sorted(pages) and all(p[1] <= p[2] or not p[2] for p in every), name
        notes, same = [], None
        if school in SECOND:
            second = (root / "sources" / SECOND[school][0]).read_bytes()
            if hashlib.sha256(second).hexdigest() != sums[SECOND[school][0]]:
                raise SystemExit(SECOND[school][0] + " is not the file that was downloaded")
            notes, same = compare(chapters, second.decode("utf-8"))
            print("   second copy:", f"{same:.1%} of the words the same,", len(notes), "places differ")
        result.append({"school": school, "title": title, "arabic": arabic, "author": author, "died": died, "edition": edition, "source": name, "commit": commit, "second": SECOND.get(school, [None, None])[1], "notes": notes, "chapters": chapters})
        print(school, len(chapters), "chapters,", len(pages), "paragraphs,", letters, "letters the same, pages", pages[0], "to", pages[-1], f"({unknown} without a page)")
    (root / "src/data/books.json").write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")))

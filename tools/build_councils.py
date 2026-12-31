"""Packs the titles and addresses of fatwas that official councils list on their own sites. No answer is copied.

python3 tools/build_councils.py          packs sources/councils.json into public/councils.bin
python3 tools/build_councils.py FOLDER   first renews sources/councils.json from the lists saved in FOLDER:
  egen, egar, egur (Dar al-Ifta sitemaps), muismap (MUIS sitemap), iifa.json ([address, title] of each resolution)
"""
import gzip, html, json, re, sys
from pathlib import Path
from urllib.parse import unquote

saved = Path("sources/councils.json")
if len(sys.argv) > 1:
    read = lambda name: (Path(sys.argv[1]) / name).read_text(encoding="utf-8")
    lists = []
    for lang in ("en", "ar", "ur"):
        rows = {}
        for number, slug in re.findall(rf"<loc>\s*https://www\.dar-alifta\.org/{lang}/fatwa/details/(\d+)/([^<\s]+)", html.unescape(read(f"eg{lang}.txt")), re.I):
            title = re.sub(r"[-\s]+", " ", unquote(slug)).strip()
            # The Urdu list also holds Pashto titles.
            if title and not (lang == "ur" and re.search("[ړښېۍځڅډټګڼ]", title)):
                rows[int(number)] = title[:1].upper() + title[1:]
        lists.append(["egypt", lang, f"https://www.dar-alifta.org/{lang}/fatwa/details/", sorted(rows.items(), reverse=True)])
    academy = [[re.search(r"/(\d+)\.html", url)[1] + ".html", re.sub(r"\s+", " ", title)] for url, title in json.loads(read("iifa.json"))["en"]]
    academy = [row for row in academy if not re.fullmatch(r"(Resolution|Recommendation)s? No\. *\d+", row[1]) and not re.search(r"^(Statement|Project|Scientific Projects|Resolution of the)|Encyclop|Metrology", row[1])]
    lists.append(["academy", "en", "https://iifa-aifi.org/en/", academy])
    english = {"dependants-protection-scheme", "fatwa-on-beard-keeping", "fidyah-and-kaffarah-rate", "fatwa-on-smoking", "fatwa-on-guidance-for-those-unable-to-perform-haj-for-health-reasons", "limits-of-modesty-between-adopted-children-and-adoptive-family"}
    muis = []
    for slug in re.findall(r"/khutbah-and-religious-advice/fatwa/([\w-]+)/", read("muismap.txt")):
        if slug.endswith("-english") or slug in english:
            title = re.sub(r"-+", " ", re.sub(r"-+english$", "", slug)).strip()
            muis.append([slug + "/", title[:1].upper() + title[1:]])
    lists.append(["muis", "en", "https://www.muis.gov.sg/resources/khutbah-and-religious-advice/fatwa/", muis])
    saved.write_text(json.dumps(lists, ensure_ascii=False, separators=(",", ":")).replace("],[", "],\n["), encoding="utf-8")
lists = json.loads(saved.read_text(encoding="utf-8"))
for council, lang, base, rows in lists:
    assert base.startswith("https://") and all(re.fullmatch(r"[\w-]+(\.html|/)?", str(place)) and title for place, title in rows), council
    print(council, lang, len(rows))
Path("public/councils.bin").write_bytes(gzip.compress(json.dumps(lists, ensure_ascii=False, separators=(",", ":")).encode(), 9, mtime=0))

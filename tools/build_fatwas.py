"""Packs the list of fatwa links that IlmShelf had: school, publisher, number and the title from the web address. No answer is copied.

python3 tools/build_fatwas.py [IlmShelf folder]
"""
import gzip, json, re, sys
from pathlib import Path

source = Path(sys.argv[1] if len(sys.argv) > 1 else "../ilmshelf-1.2.9") / "public/research/directory.bin"
rows = json.loads(gzip.decompress(source.read_bytes()))[1]
groups = {}
for school, publisher, number, slug in rows:
    assert school in ("hanafi", "maliki", "shafii", "hanbali") and number.isdigit() and re.fullmatch(r"[\w-]+", publisher), (school, publisher, number)
    if re.fullmatch(r"[a-z0-9-]+", slug):  # a few titles are not in English and cannot be shown
        groups.setdefault((school, publisher), []).append([int(number), slug])
packed = [[*key, items] for key, items in groups.items()]
Path("public/fatwas.bin").write_bytes(gzip.compress(json.dumps(packed, separators=(",", ":")).encode(), 9, mtime=0))
print(sum(len(items) for *_, items in packed), "of", len(rows), "links")

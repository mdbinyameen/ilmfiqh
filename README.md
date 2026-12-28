# IlmFiqh

Finds passages in four classical fiqh books, one from each school, with the chapter and page. It gives no rulings and translates nothing. Version 0.1.0, a test version.

- `npm install`, then `npm test` and `npx vite build && node test/smoke.mjs`.
- `python3 tools/build_books.py` rebuilds `src/data/books.json` from `sources/` and stops if a letter changes. Its `repairs()` function holds every change made to a source.

## Sources

The books in `sources/` and `src/data/books.json` are from OpenITI, under CC BY-NC-SA 4.0: credit, non-commercial use, same licence. Do not add ads or payments while they are used.

## Not checked yet

- No scholar has reviewed the app, the books chosen or the topics.
- Al-Quduri has no second copy to compare with. No text was compared with a printed book.
- The app has not been tried on a real phone.

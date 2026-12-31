---
name: ilmfiqh
description: Develop, debug, test or release IlmFiqh, the offline Android app that finds hadith on fiqh, passages in four classical books and links to published fatwas. Use for any work in this repository.
---

# IlmFiqh

Start with `git status -sb`, `git log -3 --oneline` and `gh pr list`, and keep any unfinished work you find. Pull requests may be stacked, so the newest code is often on a branch and not on `main`. `README.md` describes the sources, limits, privacy and release. Read it first. The code is the authority: if a document disagrees with it, fix the document.

## The family

IlmShelf (library, prayer times, watch), IlmMaktab (children and teachers) and IlmFiqh (finds hadith and fatwas) are three repositories of one maker, BM Tech Studios. They share one look. `src/shelf/` must stay identical in IlmMaktab and IlmFiqh. `Wheel.jsx` is the same in all three.

## Rules

- **The app finds and quotes. It never gives a ruling, and no AI writes, sums up or translates an answer.**
- **Authenticity first.** Never change a letter of a source. `tools/build_books.py` stops if one changes. Hide doubtful text and say so. Say what no scholar has reviewed.
- Keep fatwa titles and links only. Copying answers needs the publisher's written permission. Respect sites that forbid automated reading.
- The four books are CC BY-NC-SA 4.0: no ads and no payments while they are used.
- There are no accounts, tracking or usage counts, because questions on fiqh are private. If that changes, change `public/privacy.html`, the About page in `src/main.jsx` and the README together.
- Merge, release, publish or upload only when the user asks for that one. Never merge with `--admin`. Never create, print or commit credentials.
- Use `Wheel.jsx` for a list of choices, never a plain `<select>`, and `src/shelf/haptics.js` for touch feedback.
- Write for people with simple English. Say whether a result came from a test, an emulator or a real phone.

## Where things are

| Part | Files |
| --- | --- |
| Screens | `src/main.jsx`, words of the menus in `src/words.js` |
| Search | `src/find.js` puts results in order, `src/meaning.js` compares meaning, `src/search.js` searches the books |
| Hadith, fatwas, topics | `src/hadith.js`, `src/fatwas.js`, `src/topics.js` |
| Packed data | `public/hadith/`, `public/meaning/`, `public/model/`, `public/fatwas.bin`, `public/councils.bin` |
| Builders | `tools/`. Run `node tools/build_meaning.mjs` after any change to titles or hadith |

## Traps

- Test a change to search with real questions, in English, Urdu, Roman Urdu and Arabic. People expect the answer near the top.
- A new language draws the page again. Keep what must survive outside the component, as `useView` does.
- `test/smoke.mjs` reads `dist`, so build first: `npm test && npx vite build && node test/smoke.mjs`.
- Android needs JDK 21: `npx vite build && npx cap sync android && ./android/gradlew -p android :app:assembleRelease`.

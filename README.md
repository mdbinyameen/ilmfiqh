# IlmFiqh

Finds hadith on fiqh with their published explanation in 16 languages, passages in four classical Arabic books, one from each school, and links to 107,891 fatwas. It gives no rulings and translates nothing. The menus are in English, Urdu and Arabic. Version 0.3.0, a test version.

- `npm install`, then `npm test` and `npx vite build && node test/smoke.mjs`.
- `python3 tools/build_books.py` rebuilds `src/data/books.json` from `sources/` and stops if a letter changes. Its `repairs()` function holds every change made to a source.

- `node tools/build_hadith.mjs` and `python3 tools/build_fatwas.py` pack the hadith and the fatwa links from a copy of IlmShelf next to this folder. `python3 tools/build_councils.py` packs `sources/councils.json`.
- After any of these, run `node tools/build_meaning.mjs`. It works out the meaning of every title and hadith for the search in `src/find.js`.
- `src/shelf/` is the look and the book reader of IlmShelf 2.1.0. IlmMaktab has the same files. Change them in both.

## Sources

The hadith in `public/hadith/` are from HadeethEnc.com. It allows offline copies if the texts are not changed, HadeethEnc.com is named, they stay free to read and no inappropriate advertisements are shown beside them. `sources/hadith.json` holds the version and checksum of each language.

`public/fatwas.bin` holds titles and links from IslamQA.org, taken in December 2026, and no answers. The answers belong to their publishers. Do not copy them without written permission.

`public/councils.bin` holds 10,939 titles and links from official councils, taken in December 2026, and no answers: Dar al-Ifta of Egypt (English, Arabic, Urdu), the International Islamic Fiqh Academy (English) and MUIS of Singapore (English). The European Council for Fatwa and Research does not allow automated reading and AMJA has no readable list, so neither is included.

The search model in `public/model/` is potion-multilingual-128M by Minish Lab, under the MIT licence, made smaller. It sorts titles and hadith. It writes nothing.

The books in `sources/` and `src/data/books.json` are from OpenITI, under CC BY-NC-SA 4.0: credit, non-commercial use, same licence. Do not add ads or payments while they are used.

## Privacy

There are no accounts, ads, tracking or usage counts. Questions are searched on the phone and not saved. A fatwa opens on its publisher's website, which sees the page and the IP address. The full policy is in [privacy.html](public/privacy.html), and the About page has a short version. Change both if this changes.

Before a public release, put the policy on a public web address and add it to Play Console. No lawyer has checked it.

## Not checked yet

- No scholar has reviewed the app, the books chosen or the topics.
- Al-Quduri has no second copy to compare with. No text was compared with a printed book.
- No scholar has checked which hadith a topic finds. No native reader has checked the Urdu and Arabic menus.
- Nobody has judged the search order beyond the maintainer's test questions. A close title can still be about another case.
- The app has not been tried on a real phone.

## Issues and releases

Report a bug or an idea under **Issues**. A finished issue joins the open milestone, and the release closes that milestone.

1. Raise `versionCode` and `versionName` in `android/app/build.gradle` and `version` in `package.json`, and write `docs/release-notes/VERSION.md`. Merge it into `main` by pull request.
2. On GitHub, open **Actions > Release** and start it on `main`. With both boxes off it only builds and checks. **publish** makes the GitHub release, and **play_upload** sends a signed bundle to the Google Play track you choose. From a Mac, `./tools/release.sh --publish` makes the same GitHub release.

An administrator adds these secrets in the GitHub settings. Never commit their values.

| Secret | Purpose |
| --- | --- |
| `DEBUG_KEYSTORE_B64` | Test key that signs the APK on GitHub, in base64. Needed to publish, because Android updates an app only with the same key |
| `UPLOAD_KEYSTORE_B64` | Google Play upload key (PKCS12, alias `upload`), in base64 |
| `UPLOAD_KEY_PASSWORD` | Its password |
| `PLAY_SERVICE_ACCOUNT_JSON` | Google service account with release access to this app |

Google Play needs the app to exist in Play Console first, with its first bundle uploaded there by hand. Production also needs the repository variable `PLAY_PRODUCTION_ENABLED=true`.

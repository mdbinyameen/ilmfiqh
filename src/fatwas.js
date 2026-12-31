// Titles and addresses of fatwas. The app holds no answer: each title opens on its publisher's own page.
export const readFatwas = (packed) => packed.flatMap(([school, publisher, items]) => items.map(([number, slug]) => ({
  school, publisher: publisher.replaceAll("-", " "), lang: "en", title: slug.charAt(0).toUpperCase() + slug.slice(1).replaceAll("-", " "), url: `https://islamqa.org/${school}/${publisher}/${number}/${slug}/`,
})));
export const councils = { egypt: "Dar al-Ifta, Egypt", academy: "International Islamic Fiqh Academy", muis: "MUIS, Singapore" };
export const readCouncils = (packed) => packed.flatMap(([council, lang, base, items]) => items.map(([place, title]) => ({ school: "council", publisher: councils[council], lang, title, url: base + place })));

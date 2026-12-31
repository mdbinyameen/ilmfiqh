import { createContext, useContext } from "react";
// The app's own words in three languages. The Urdu and Arabic were written for IlmFiqh and no native reader has checked them yet.
const en = {
  greeting: "Assalamu alaikum", title: "What do you want to look up?", hint: "wiping over socks, zakat on gold", ask: "What are you looking for?", search: "Search", language: "Language",
  topics: "Topics", books: "Books", about: "About", back: "Topics", hadith: "Hadith", four: "Four schools", all: "All", school: "School",
  schools: { hanafi: "Hanafi", maliki: "Maliki", shafii: "Shafi‘i", hanbali: "Hanbali" },
  care: "This is what the book says. It is not a ruling for your situation. Before you act on it, ask a scholar.",
  careHadith: "One hadith is not a full ruling. Scholars weigh it with others. Before you act on it, ask a scholar.",
  only: "These books are in Arabic. No free, checked translation of them was found, so IlmFiqh does not make one up.",
  fatwas: "Fatwas", best: "Best", councils: "Official councils", muftis: "Muftis of the four schools", hadithOn: "Hadith on", seeAll: "See all", from: "From",
  careFatwas: "Tap a question to read its answer on the publisher's own page. It needs the internet. A fatwa answers one person's question, and IlmFiqh has not checked the answers. For your own case, ask a scholar.",
  noBest: "Nothing close enough was found", noBestHelp: "IlmFiqh does not guess. Ask it in another way, choose a topic, or ask a scholar.",
  foundFatwas: (n) => (n === 1 ? "1 title" : `${n.toLocaleString("en")} titles`), noFatwas: "No title found", noFatwasHelp: "Most titles are in English. Ask it in another way, or choose All.",
  none: "No passage found", noneHelp: "The books may use other words, or may not cover this. IlmFiqh does not guess. Try one plain word, choose a topic, or ask a scholar.",
  noHadith: "No hadith found in this language", noHadithHelp: "HadeethEnc may have it in another language, or under other words. Change the language, or see the four schools.",
  found: (n) => (n === 1 ? "1 hadith mentions this" : `${n} hadith mention this`), more: "Show more", looking: "Looking for",
  explain: "Read the explanation", explanation: "Explanation", lessons: "Lessons from the hadith", grade: "Grade", reference: "Source", missing: "The translation of this hadith was wrong at its source, so it is left out.",
  elsewhere: "This hadith is not available in this language.", chapters: "Chapters", chapter: "Read the chapter", nothing: "Nothing found in this book. It may still cover it in other words.",
  next: "Next chapter", previous: "Previous chapter", contents: "Books", edition: "Printed edition", start: "بداية الكتاب",
  compared: "Compared word by word with a second copy. Places that differ are marked.", single: "Only one copy was available, so its wording has not been compared with another.",
  lost: "This copy has no text for this chapter. The other copy has it, below.", heading: "This is only a heading. The text starts in the next chapter.",
  differs: (n) => (n === 1 ? "Another copy differs in 1 place" : `Another copy differs in ${n} places`), here: "Here", there: "There", onlyThere: "Only there", notThere: "These words are not in the other copy.", other: "The other copy, from OpenITI. Its scan can have mistakes too",
  died: (year) => `died ${year} AH`, page: (a, b) => (!a ? "page not given in the source" : !b ? `from page ${a}` : a === b ? `page ${a}` : `pages ${a} to ${b}`), failed: "This part could not be opened. Close IlmFiqh and open it again.", opening: "Opening…",
};
const ur = {
  greeting: "السلام علیکم", title: "آپ کیا تلاش کرنا چاہتے ہیں؟", hint: "موزوں پر مسح، سونے کی زکوٰۃ", ask: "آپ کیا تلاش کر رہے ہیں؟", search: "تلاش کریں", language: "زبان",
  topics: "موضوعات", books: "کتابیں", about: "تعارف", back: "موضوعات", hadith: "احادیث", four: "چار مذاہب", all: "سب", school: "مذہب",
  schools: { hanafi: "حنفی", maliki: "مالکی", shafii: "شافعی", hanbali: "حنبلی" },
  care: "یہ کتاب کی عبارت ہے، آپ کے مسئلے کا فتویٰ نہیں۔ عمل کرنے سے پہلے کسی عالم سے پوچھیں۔",
  careHadith: "ایک حدیث پورا حکم نہیں ہوتی۔ علماء اسے دوسری احادیث کے ساتھ دیکھتے ہیں۔ عمل کرنے سے پہلے کسی عالم سے پوچھیں۔",
  only: "یہ کتابیں عربی میں ہیں۔ ان کا کوئی مفت اور جانچا ہوا ترجمہ نہیں ملا، اس لیے IlmFiqh خود ترجمہ نہیں بناتی۔",
  fatwas: "فتاویٰ", best: "بہترین", councils: "سرکاری فتویٰ کونسلیں", muftis: "چاروں مذاہب کے مفتیان", hadithOn: "احادیث", seeAll: "سب دیکھیں", from: "ماخذ",
  careFatwas: "جواب پڑھنے کے لیے سوال پر دبائیں۔ وہ ناشر کے اپنے صفحے پر کھلے گا اور انٹرنیٹ چاہیے۔ فتویٰ ایک شخص کے سوال کا جواب ہوتا ہے۔ IlmFiqh نے یہ جوابات نہیں جانچے۔ اپنے مسئلے کے لیے کسی عالم سے پوچھیں۔",
  noBest: "کوئی قریب کی چیز نہیں ملی", noBestHelp: "IlmFiqh اندازہ نہیں لگاتی۔ سوال دوسرے الفاظ میں لکھیں، موضوع چنیں، یا کسی عالم سے پوچھیں۔",
  foundFatwas: (n) => `${n} عنوانات`, noFatwas: "کوئی عنوان نہیں ملا", noFatwasHelp: "زیادہ تر عنوانات انگریزی میں ہیں۔ سوال دوسرے الفاظ میں لکھیں یا سب چنیں۔",
  none: "کوئی عبارت نہیں ملی", noneHelp: "ہو سکتا ہے کتابوں میں دوسرے الفاظ ہوں یا یہ مسئلہ نہ ہو۔ IlmFiqh اندازہ نہیں لگاتی۔ ایک سادہ لفظ لکھیں، موضوع چنیں، یا کسی عالم سے پوچھیں۔",
  noHadith: "اس زبان میں کوئی حدیث نہیں ملی", noHadithHelp: "ہو سکتا ہے HadeethEnc پر یہ کسی اور زبان یا دوسرے الفاظ میں ہو۔ زبان بدلیں یا چار مذاہب دیکھیں۔",
  found: (n) => `${n} احادیث میں اس کا ذکر ہے`, more: "مزید دکھائیں", looking: "تلاش",
  explain: "تشریح پڑھیں", explanation: "تشریح", lessons: "حدیث کے فوائد", grade: "درجہ", reference: "حوالہ", missing: "اس حدیث کا ترجمہ اصل ماخذ میں غلط تھا، اس لیے نہیں دکھایا گیا۔",
  elsewhere: "یہ حدیث اس زبان میں موجود نہیں۔", chapters: "ابواب", chapter: "پورا باب پڑھیں", nothing: "اس کتاب میں کچھ نہیں ملا۔ ہو سکتا ہے دوسرے الفاظ میں ہو۔",
  next: "اگلا باب", previous: "پچھلا باب", contents: "کتابیں", edition: "مطبوعہ نسخہ", start: "بداية الكتاب",
  compared: "دوسرے نسخے سے لفظ بہ لفظ ملایا گیا ہے۔ جہاں فرق ہے وہاں نشان ہے۔", single: "صرف ایک نسخہ ملا، اس لیے عبارت کسی دوسرے نسخے سے نہیں ملائی گئی۔",
  lost: "اس نسخے میں اس باب کی عبارت نہیں۔ دوسرے نسخے کی عبارت نیچے ہے۔", heading: "یہ صرف عنوان ہے۔ عبارت اگلے باب سے شروع ہوتی ہے۔",
  differs: (n) => `دوسرے نسخے میں ${n} جگہ فرق ہے`, here: "یہاں", there: "وہاں", onlyThere: "صرف وہاں", notThere: "یہ الفاظ دوسرے نسخے میں نہیں۔", other: "دوسرا نسخہ OpenITI سے ہے۔ اس میں بھی غلطی ہو سکتی ہے",
  died: (year) => `وفات ${year} ھ`, page: (a, b) => (!a ? "ماخذ میں صفحہ نمبر نہیں" : !b ? `صفحہ ${a} سے` : a === b ? `صفحہ ${a}` : `صفحہ ${a} تا ${b}`), failed: "یہ حصہ نہیں کھل سکا۔ IlmFiqh بند کر کے دوبارہ کھولیں۔", opening: "کھل رہا ہے…",
};
const ar = {
  greeting: "السلام عليكم", title: "عمّ تبحث؟", hint: "المسح على الخفين، زكاة الذهب", ask: "عمّ تبحث؟", search: "بحث", language: "اللغة",
  topics: "الموضوعات", books: "الكتب", about: "عن التطبيق", back: "الموضوعات", hadith: "الأحاديث", four: "المذاهب الأربعة", all: "الكل", school: "المذهب",
  schools: { hanafi: "الحنفي", maliki: "المالكي", shafii: "الشافعي", hanbali: "الحنبلي" },
  care: "هذا نص الكتاب، وليس فتوى في مسألتك. اسأل عالمًا قبل العمل به.",
  careHadith: "الحديث الواحد ليس حكمًا كاملًا، فالعلماء ينظرون فيه مع غيره. اسأل عالمًا قبل العمل به.",
  only: "",
  fatwas: "الفتاوى", best: "الأقرب", councils: "جهات الإفتاء الرسمية", muftis: "مفتو المذاهب الأربعة", hadithOn: "أحاديث", seeAll: "عرض الكل", from: "المصدر",
  careFatwas: "اضغط على السؤال لقراءة جوابه في صفحة ناشره، ويحتاج ذلك إلى الإنترنت. الفتوى جواب عن سؤال شخص بعينه. لم يراجع IlmFiqh هذه الأجوبة. اسأل عالمًا عن مسألتك.",
  noBest: "لم يوجد شيء قريب", noBestHelp: "لا يخمّن IlmFiqh. اكتب سؤالك بألفاظ أخرى، أو اختر موضوعًا، أو اسأل عالمًا.",
  foundFatwas: (n) => `عدد العناوين: ${n}`, noFatwas: "لم يوجد عنوان", noFatwasHelp: "جرّب ألفاظًا أخرى، أو اختر الكل.",
  none: "لم يوجد نص", noneHelp: "قد تستعمل الكتب ألفاظًا أخرى، أو لا تذكر المسألة. لا يخمّن IlmFiqh. جرّب كلمة واحدة، أو اختر موضوعًا، أو اسأل عالمًا.",
  noHadith: "لم يوجد حديث", noHadithHelp: "جرّب ألفاظًا أخرى، أو انظر في المذاهب الأربعة.",
  found: (n) => `عدد الأحاديث التي تذكر هذا: ${n}`, more: "المزيد", looking: "البحث عن",
  explain: "قراءة الشرح", explanation: "الشرح", lessons: "من فوائد الحديث", grade: "الدرجة", reference: "التخريج", missing: "", elsewhere: "هذا الحديث غير موجود.",
  chapters: "الأبواب", chapter: "قراءة الباب", nothing: "لم يوجد شيء في هذا الكتاب، وقد يذكره بألفاظ أخرى.",
  next: "الباب التالي", previous: "الباب السابق", contents: "الكتب", edition: "الطبعة", start: "بداية الكتاب",
  compared: "قوبل كلمة كلمة بنسخة أخرى، ووُضعت علامة عند مواضع الاختلاف.", single: "لم توجد إلا نسخة واحدة، فلم يُقابل النص بغيرها.",
  lost: "لا نص لهذا الباب في هذه النسخة، ونص النسخة الأخرى أدناه.", heading: "هذا عنوان فقط، ويبدأ النص في الباب التالي.",
  differs: (n) => `مواضع الاختلاف في نسخة أخرى: ${n}`, here: "هنا", there: "هناك", onlyThere: "هناك فقط", notThere: "هذه الكلمات ليست في النسخة الأخرى.", other: "النسخة الأخرى من OpenITI، وقد يقع فيها خطأ أيضًا",
  died: (year) => `ت ${year} هـ`, page: (a, b) => (!a ? "الصفحة غير مذكورة في المصدر" : !b ? `من ص ${a}` : a === b ? `ص ${a}` : `ص ${a} إلى ${b}`), failed: "تعذّر فتح هذا الجزء. أغلق التطبيق وافتحه من جديد.", opening: "جارٍ الفتح…",
};
const menus = { en, ur, ar };
/** Languages without menus of their own use the English ones. */
export const menuOf = (lang) => (Object.hasOwn(menus, lang) ? lang : "en");
export const wordsOf = (lang) => menus[menuOf(lang)];
export const Words = createContext({ t: en, lang: "en", menu: "en" });
export const useWords = () => useContext(Words);

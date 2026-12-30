/** The languages HadeethEnc's hadith are packed in. The menus exist in the first three. */
export const languages = [
  ["en", "English"], ["ur", "اردو", true], ["ar", "العربية", true], ["bn", "বাংলা"], ["zh", "中文"], ["fr", "Français"], ["de", "Deutsch"], ["ha", "Hausa"], ["hi", "हिन्दी"],
  ["id", "Bahasa Indonesia"], ["ja", "日本語"], ["ml", "മലയാളം"], ["fa", "فارسی", true], ["es", "Español"], ["ta", "தமிழ்"], ["tr", "Türkçe"],
].map(([lang, name, rtl = false]) => ({ lang, name, rtl }));

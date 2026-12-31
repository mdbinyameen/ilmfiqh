// Topics and words people ask with, and the Arabic terms the books use for them. They only find passages. They say nothing about a ruling.
//   id | English | Urdu | other words people type | Arabic terms, the first ones also looked for in chapter titles
const rows = `
# Purification | طہارت | الطهارة
water|Water|پانی|water paani pani|المياه,الماء
wudu|Wudu|وضو|wudu wudhu wuzu ablution|الوضوء,توضأ
breakers|What breaks wudu|وضو توڑنے والی چیزیں|break breaks broken invalidate invalidates nullify toot ٹوٹتا ٹوٹ ٹوٹنا ٹوٹتی|نواقض الوضوء,أسباب الحدث,الناقضة للوضوء,ينقض الوضوء,ما يجب منه الوضوء
ghusl|Ghusl|غسل|ghusl gusl bath janabah junub|الغسل,الجنابة,جنب
tayammum|Tayammum|تیمم|tayammum tayamum|التيمم,يتيمم
khuff|Wiping over leather socks|موزوں پر مسح|khuff khuffain sock socks masah|المسح على الخفين,مسح الخف,الخفين
toilet|Using the toilet|قضائے حاجت|toilet istinja|قضاء الحاجة,الاستنجاء,الاستجمار
najasah|Impurities|نجاست|najasah najis impurity impure napaki|النجاسة,الأنجاس,نجس
hayd|Menstruation and birth bleeding|حیض اور نفاس|hayd haid haiz menstruation period periods nifas|الحيض,النفاس,الحائض
# Prayer | نماز | الصلاة
times|Prayer times|نماز کے اوقات|times waqt awqat|المواقيت,أوقات الصلاة,وقت الصلاة,وقت الظهر,أول وقت
adhan|Adhan and iqamah|اذان اور اقامت|adhan azan athan iqamah|الأذان,الإقامة,المؤذن
conditions|Conditions of prayer|نماز کی شرائط|conditions shuroot sharait|شروط الصلاة,شرائط الصلاة,ستر العورة,استقبال القبلة
how|How to pray|نماز کا طریقہ|how method tariqa namaz salah salat prayer pray|صفة الصلاة,صفة العمل في الصلوات,تكبيرة الإحرام
sahw|Prostration for forgetting|سجدہ سہو|sahw sahu forgot|سجود السهو,سجدتي السهو,السهو
missed|Missed prayers|قضا نمازیں|missed qada qaza|قضاء الفوائت,الفوائت,فاتته صلاة
nafl|Voluntary prayers|نفل نمازیں|nafl voluntary sunnah tahajjud duha|النوافل,صلاة النفل,التطوع
witr|Witr|وتر|witr witar|الوتر
jamaah|Praying in congregation|جماعت اور امامت|jamaah congregation imam jamaat|الجماعة,الإمامة,صلاة الجماعة
traveller|Prayer of the traveller|مسافر کی نماز|traveller traveler travel travelling journey safar musafir qasr shorten|صلاة المسافر,المسافر,القصر,السفر
sick|Prayer of the sick|بیمار کی نماز|sick ill illness mareez|صلاة المريض,المريض
jumuah|Friday prayer|نماز جمعہ|jumuah jumma juma friday|الجمعة,صلاة الجمعة
eid|Eid prayer|عید کی نماز|eid eidain|العيدين,صلاة العيد
eclipse|Eclipse prayer|سورج گرہن کی نماز|eclipse kusuf|الكسوف,الخسوف
rain|Prayer for rain|نماز استسقاء|rain istisqa|الاستسقاء
janazah|Funerals|جنازہ|janazah janaza funeral burial shroud|الجنائز,الجنازة,غسل الميت,الكفن
# Zakat and fasting | زکوٰۃ اور روزہ | الزكاة والصوم
zakat|Zakat|زکوٰۃ|zakat zakah zakaat|الزكاة,زكاة
zakatmoney|Zakat on gold and silver|سونے چاندی کی زکوٰۃ|gold silver money cash|زكاة الذهب,زكاة الفضة,زكاة النقد,زكاة الأثمان,نصاب الذهب
fitr|Zakat al-Fitr|صدقہ فطر|fitr fitra fitrana|صدقة الفطر,زكاة الفطر
fasting|Fasting|روزہ|fast fasting fasts sawm siyam roza ramadan ramzan|الصوم,الصيام
itikaf|Itikaf|اعتکاف|itikaf aitkaf|الاعتكاف,المعتكف
# Hajj and sacrifice | حج اور قربانی | الحج والأضحية
hajj|Hajj and umrah|حج اور عمرہ|hajj haj umrah ihram tawaf|الحج,العمرة,الإحرام
udhiyah|Sacrifice|قربانی|udhiyah qurbani sacrifice|الأضحية,الأضاحي,الضحايا
aqiqah|Aqiqah|عقیقہ|aqiqah aqeeqah|العقيقة
slaughter|Slaughter and hunting|ذبح اور شکار|slaughter zabiha dhabiha hunting|الذبائح,الصيد,الذكاة
food|Food and drink|کھانا پینا|food drinks|الأطعمة,الأشربة
# Family | خاندان | أحكام الأسرة
nikah|Marriage|نکاح|nikah marriage marry shadi|النكاح
mahr|Mahr|مہر|mahr mehr dowry|الصداق,المهر
talaq|Divorce|طلاق|talaq divorce|الطلاق
khul|Khul|خلع|khul khula|الخلع
iddah|Iddah|عدت|iddah iddat|العدة,العدد,المعتدة
nafaqah|Maintenance|نفقہ|nafaqah nafaqa maintenance|النفقات,النفقة
custody|Custody of children|حضانت|custody hadanah|الحضانة
suckling|Suckling|رضاعت|suckling breastfeeding radaah|الرضاع
inheritance|Inheritance|وراثت|inheritance inherit inherits mirath wirasat faraid|الفرائض,الميراث,المواريث
wills|Wills|وصیت|will wills wasiyyah bequest|الوصايا,الوصية
# Money and trade | مال اور تجارت | المال والمعاملات
sale|Buying and selling|خرید و فروخت|buy buying sell selling sale trade|البيوع,البيع
riba|Riba|سود|riba interest sood usury|الربا
rahn|Pledges|رہن|rahn pledge collateral mortgage|الرهن
debt|Debt and transfer of debt|قرض اور حوالہ|debt loan qard qarz|القرض,الحوالة,الدين
ijarah|Hiring and renting|اجارہ|ijarah hire rent renting wages|الإجارة,الإجارات
sharikah|Partnership|شراکت|partnership sharikah mudarabah|الشركة,المضاربة,القراض
waqf|Waqf|وقف|waqf endowment|الوقف
oaths|Oaths and vows|قسم اور نذر|oath oaths vow vows kaffarah|الأيمان,النذور,النذر
`.trim().split("\n");
const fold = (text) => text.replace(/[\u064b-\u0652\u0640\u0670]/g, "").replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي");
export const groups = [];
export const topics = [];
for (const row of rows) {
  if (row[0] === "#") { const [en, ur, ar] = row.slice(2).split(" | "); groups.push({ en, ur, ar, topics: [] }); continue; }
  const [id, en, ur, keys, terms] = row.split("|"), topic = { id, en, ur, ar: terms.split(",")[0], keys: keys.split(" "), terms: terms.split(","), folded: terms.split(",").map(fold) };
  topics.push(topic);
  groups.at(-1).topics.push(topic);
}
/** Single words that make a question narrower. */
export const words = Object.entries({
  "sleep sleeping slept neend سونا نیند": "نوم,النوم,نام", "blood bleeding khoon خون": "الدم,دم", "vomit vomiting ulti قے": "القيء,قيء,قاء", "forget forgets forgetting forgetfully bhool بھول": "ناسيا,نسي,النسيان,سهوا", "laugh laughing hansna": "القهقهة,قهقهة",
  "woman women wife aurat biwi عورت بیوی": "المرأة,امرأة,امرأته,النساء", "child children baby bacha بچہ بچے": "الصبي,صبي,الصغير", "pregnant hamila حاملہ": "الحامل,حامل", "dog kutta کتا کتے": "الكلب,كلب", "milk doodh دودھ": "اللبن,لبن",
  "camel camels اونٹ": "الإبل,الإبل", "sheep goat goats بکری": "الغنم,غنم,شاة", "cow cattle گائے": "البقر,بقر,بقرة", "crops grain farm فصل": "الزروع,الزرع,الحبوب", "nisab نصاب": "نصاب,النصاب",
  "qibla قبلہ": "القبلة", "quran قرآن": "القرآن,المصحف", "mosque masjid مسجد": "المسجد,مسجد", "travel travelling traveller journey safar سفر مسافر": "السفر,سفر,المسافر,مسافر", "sick ill illness بیمار مریض": "المريض,مريض,مرض", "socks sock موزے": "الخف,خف,الخفين",
  "sand dust soil مٹی": "التراب,تراب,الصعيد", "hair بال": "الشعر,شعر", "nails ناخن": "الظفر,ظفر,أظفار", "fish مچھلی": "السمك,الحوت,سمك", "wine alcohol khamr شراب": "الخمر,خمر", "poor fakir faqir غریب فقیر": "الفقراء,الفقير,المساكين",
  "invalidates invalidate breaks break broken nullifies toot ٹوٹتا ٹوٹ ٹوٹنا ٹوٹتی": "يفسد,يبطل,تبطل,مفسدات,مبطلات,أفطر,أفسد,بطلت,فسدت",
  "kiss kissing بوسہ": "قبل,القبلة", "touch touching چھونا": "لمس,مس", "eat eating drink drinking کھانا پینا": "أكل,شرب,الأكل", "cupping hijama حجامہ": "الحجامة,احتجم", "witness witnesses گواہ": "شهود,شاهدين,الشهود", "guardian wali ولی": "الولي,ولي",
}).map(([keys, terms]) => ({ keys: keys.split(" "), folded: terms.split(",").map(fold) }));
export { fold };

/**
 * Interface strings for the language switcher.
 *
 * Scope: navigation, header, and homepage hero. Business listings, stories and
 * forms stay in the language they were written in.
 *
 * IMPORTANT: the non-English strings are first drafts and have NOT been reviewed
 * by native speakers. Have each language checked before launch.
 */

export const LANGUAGES = [
  { code: "en", name: "English", native: "English" },
  { code: "xh", name: "isiXhosa", native: "isiXhosa" },
  { code: "af", name: "Afrikaans", native: "Afrikaans" },
  { code: "zu", name: "isiZulu", native: "isiZulu" },
  { code: "st", name: "Sesotho", native: "Sesotho" },
  { code: "tn", name: "Setswana", native: "Setswana" },
  { code: "sw", name: "Kiswahili", native: "Kiswahili" },
  { code: "ha", name: "Hausa", native: "Harshen Hausa" },
  { code: "yo", name: "Yoruba", native: "Èdè Yorùbá" },
  { code: "ig", name: "Igbo", native: "Asụsụ Igbo" },
  { code: "am", name: "Amharic", native: "አማርኛ" },
] as const;

export type Lang = (typeof LANGUAGES)[number]["code"];

const en = {
  "nav.home": "Home",
  "nav.directory": "Directory",
  "nav.outreach": "Community Outreach",
  "nav.transport": "Getting There",
  "nav.me": "Me",
  "action.login": "Log in",
  "action.dashboard": "Dashboard",
  "action.logout": "Log out",
  "action.lowData": "Low data",
  "a11y.title": "Accessibility",
  "lang.label": "Language",
  "hero.headline": "Connected by Culture, Powered by Community",
  "hero.sub": "Find local talent, see who has power right now, and connect on WhatsApp in one tap.",
  "hero.browse": "Browse the directory",
  "hero.list": "List your business",
};

export type StringKey = keyof typeof en;

export const STRINGS: Record<Lang, Record<StringKey, string>> = {
  en,
  xh: {
    "nav.home": "Ikhaya", "nav.directory": "Uluhlu", "nav.outreach": "Uncedo Loluntu", "nav.transport": "Ukufika Apho", "nav.me": "Mna",
    "action.login": "Ngena", "action.dashboard": "Ibhodi yam", "action.logout": "Phuma", "action.lowData": "Idatha encinci",
    "a11y.title": "Ukufikeleleka", "lang.label": "Ulwimi",
    "hero.headline": "Sidityaniswe yiNkcubeko, Sixhaswa luLuntu",
    "hero.sub": "Fumana iitalente zasekhaya, ubone ukuba ngubani onombane ngoku, uqhagamshelane ku-WhatsApp ngokucofa kanye.",
    "hero.browse": "Khangela uluhlu", "hero.list": "Bhalisa ishishini lakho",
  },
  af: {
    "nav.home": "Tuis", "nav.directory": "Gids", "nav.outreach": "Gemeenskapsuitreik", "nav.transport": "Daar Uitkom", "nav.me": "Ek",
    "action.login": "Teken in", "action.dashboard": "Paneelbord", "action.logout": "Teken uit", "action.lowData": "Lae data",
    "a11y.title": "Toeganklikheid", "lang.label": "Taal",
    "hero.headline": "Verbind deur Kultuur, Aangedryf deur Gemeenskap",
    "hero.sub": "Vind plaaslike talent, sien wie nou krag het, en kontak hulle met een tik op WhatsApp.",
    "hero.browse": "Blaai deur die gids", "hero.list": "Lys jou besigheid",
  },
  zu: {
    "nav.home": "Ikhaya", "nav.directory": "Uhlu", "nav.outreach": "Usizo Lomphakathi", "nav.transport": "Ukufika Lapho", "nav.me": "Mina",
    "action.login": "Ngena", "action.dashboard": "Ibhodi yami", "action.logout": "Phuma", "action.lowData": "Idatha encane",
    "a11y.title": "Ukufinyeleleka", "lang.label": "Ulimi",
    "hero.headline": "Sixhunyaniswe yiSiko, Siqhutshwa nguMphakathi",
    "hero.sub": "Thola amathalente endawo, ubone ukuthi ubani onogesi manje, bese uxhumana ku-WhatsApp ngokuthinta kanye.",
    "hero.browse": "Bhekisisa uhlu", "hero.list": "Bhalisa ibhizinisi lakho",
  },
  st: {
    "nav.home": "Lehae", "nav.directory": "Lenane", "nav.outreach": "Thuso ya Setjhaba", "nav.transport": "Ho Fihla Teng", "nav.me": "Nna",
    "action.login": "Kena", "action.dashboard": "Boto ya ka", "action.logout": "Tswa", "action.lowData": "Data e nyane",
    "a11y.title": "Phihlello", "lang.label": "Puo",
    "hero.headline": "Re Hokahantswe ke Setso, Re Matlafatswa ke Setjhaba",
    "hero.sub": "Fumana ditalenta tsa lehae, bona hore na ke mang ya nang le motlakase hona jwale, mme o ikopanye ka WhatsApp.",
    "hero.browse": "Batla lenaneng", "hero.list": "Ngodisa kgwebo ya hao",
  },
  tn: {
    "nav.home": "Gae", "nav.directory": "Lenaane", "nav.outreach": "Thuso ya Setšhaba", "nav.transport": "Go Fitlha Teng", "nav.me": "Nna",
    "action.login": "Tsena", "action.dashboard": "Boto ya me", "action.logout": "Tswa", "action.lowData": "Data e nnye",
    "a11y.title": "Phitlhelelo", "lang.label": "Puo",
    "hero.headline": "Re Golagantswe ke Setso, Re Nonotshiwa ke Setšhaba",
    "hero.sub": "Bona ditalente tsa selegae, bona gore ke mang yo o nang le motlakase jaanong, o ikgolaganye ka WhatsApp.",
    "hero.browse": "Batla mo lenaaneng", "hero.list": "Kwadisa kgwebo ya gago",
  },
  sw: {
    "nav.home": "Nyumbani", "nav.directory": "Saraka", "nav.outreach": "Huduma kwa Jamii", "nav.transport": "Jinsi ya Kufika", "nav.me": "Mimi",
    "action.login": "Ingia", "action.dashboard": "Dashibodi", "action.logout": "Toka", "action.lowData": "Data kidogo",
    "a11y.title": "Ufikivu", "lang.label": "Lugha",
    "hero.headline": "Tumeunganishwa na Utamaduni, Tunawezeshwa na Jamii",
    "hero.sub": "Pata vipaji vya karibu, ona nani ana umeme sasa hivi, na wasiliana kupitia WhatsApp kwa kubofya mara moja.",
    "hero.browse": "Vinjari saraka", "hero.list": "Orodhesha biashara yako",
  },
  ha: {
    "nav.home": "Gida", "nav.directory": "Jerin Kasuwanci", "nav.outreach": "Taimakon Al'umma", "nav.transport": "Yadda Ake Zuwa", "nav.me": "Ni",
    "action.login": "Shiga", "action.dashboard": "Shafina", "action.logout": "Fita", "action.lowData": "Ƙaramin data",
    "a11y.title": "Samun dama", "lang.label": "Harshe",
    "hero.headline": "Al'ada ce ta Haɗa Mu, Al'umma ce ke Ƙarfafa Mu",
    "hero.sub": "Nemo ƙwararru na kusa, ga wanda ke da wutar lantarki yanzu, ka tuntuɓe su ta WhatsApp da taɓawa ɗaya.",
    "hero.browse": "Duba jerin", "hero.list": "Rubuta kasuwancinka",
  },
  yo: {
    "nav.home": "Ilé", "nav.directory": "Àkójọ", "nav.outreach": "Ìrànlọ́wọ́ Àwùjọ", "nav.transport": "Bí A Ṣe Dé Ibẹ̀", "nav.me": "Èmi",
    "action.login": "Wọlé", "action.dashboard": "Pátákó mi", "action.logout": "Jáde", "action.lowData": "Dátà kékeré",
    "a11y.title": "Ìráyè", "lang.label": "Èdè",
    "hero.headline": "Àṣà Ló So Wá Pọ̀, Àwùjọ Ló Ń Fún Wa Lágbára",
    "hero.sub": "Wá àwọn ẹlẹ́bùn àdúgbò, wo ẹni tí ó ní iná báyìí, kí o sì kàn sí wọn lórí WhatsApp.",
    "hero.browse": "Wo àkójọ", "hero.list": "Forúkọ iṣẹ́ rẹ sílẹ̀",
  },
  ig: {
    "nav.home": "Ụlọ", "nav.directory": "Ndepụta", "nav.outreach": "Enyemaka Obodo", "nav.transport": "Otu Esi Eru Ebe Ahụ", "nav.me": "Mụ",
    "action.login": "Banye", "action.dashboard": "Peeji m", "action.logout": "Pụọ", "action.lowData": "Data dị ntakịrị",
    "a11y.title": "Nnweta ohere", "lang.label": "Asụsụ",
    "hero.headline": "Omenala Jikọrọ Anyị, Obodo Na-akwado Anyị",
    "hero.sub": "Chọta ndị nwere nkà n'obodo gị, hụ onye nwere ọkụ ugbu a, ma kpọtụrụ ha na WhatsApp.",
    "hero.browse": "Lelee ndepụta", "hero.list": "Debanye azụmahịa gị",
  },
  am: {
    "nav.home": "መነሻ", "nav.directory": "ማውጫ", "nav.outreach": "የማህበረሰብ ድጋፍ", "nav.transport": "እንዴት እንደሚደርሱ", "nav.me": "እኔ",
    "action.login": "ግባ", "action.dashboard": "ዳሽቦርድ", "action.logout": "ውጣ", "action.lowData": "አነስተኛ ዳታ",
    "a11y.title": "ተደራሽነት", "lang.label": "ቋንቋ",
    "hero.headline": "በባህል የተሳሰርን፣ በማህበረሰብ የበረታን",
    "hero.sub": "የአካባቢ ባለሙያዎችን ያግኙ፣ አሁን መብራት ያለውን ይመልከቱ፣ በዋትስአፕ በአንድ ንክኪ ይገናኙ።",
    "hero.browse": "ማውጫውን ይመልከቱ", "hero.list": "ንግድዎን ያስመዝግቡ",
  },
};

export const isLang = (v: unknown): v is Lang => typeof v === "string" && LANGUAGES.some((l) => l.code === v);

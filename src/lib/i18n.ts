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

const extraEn = {
  "directory.title": "The Directory",
  "directory.search": "Search braids, DJ, plumber...",
  "directory.all": "All Divisions",
  "directory.allAreas": "All areas",
  "directory.noMatches": "No matches yet",
  "directory.clearFilters": "Clear filters",
  "directory.grid": "Grid",
  "directory.map": "Map",
  "directory.discover": "Discover",
  "directory.business": "business",
  "directory.businesses": "businesses",
  "directory.powerCheck": "Cape Town power check",
  "directory.stageUnavailable": "Municipal/Eskom stage feed is not connected. Directory badges are provider-reported, not a live grid feed.",
  "directory.shortlist": "My Shortlist",
  "directory.bundle": "Build a bundle",
  "directory.comesToMe": "Comes to me",
  "power.grid": "Grid Active",
  "power.backup": "Backup Power On",
  "power.offline": "Offline",
  "action.view": "View",
  "action.booking": "WhatsApp booking",
  "outreach.title": "Community Outreach",
  "transport.title": "Getting There",
};

export type StringKey = keyof typeof en | keyof typeof extraEn;
type BaseKey = keyof typeof en;
type ExtraKey = keyof typeof extraEn;

export const STRINGS: Record<Lang, Record<BaseKey, string>> = {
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

export const EXTRA_STRINGS: Record<Lang, Record<ExtraKey, string>> = {
  en: extraEn,
  xh: {
    "directory.title": "Uluhlu lwamashishini", "directory.search": "Khangela iinwele, uDJ, umtywini...", "directory.all": "Onke amacandelo", "directory.allAreas": "Zonke iindawo", "directory.noMatches": "Akukho ziphumo", "directory.clearFilters": "Cima izihluzi", "directory.grid": "Igridi", "directory.map": "Imephu", "directory.discover": "Fumanisa", "directory.business": "ishishini", "directory.businesses": "amashishini", "directory.powerCheck": "Imeko yombane yaseKapa", "directory.stageUnavailable": "Idatha yenqanaba likamasipala ne-Eskom ayiqhagamshelwanga. Iibheji zixelwe ngababoneleli, aziveli kwigridi ephilayo.", "directory.shortlist": "Uluhlu lwam", "directory.bundle": "Yenza iqela", "directory.comesToMe": "Uyeza kum", "power.grid": "Umbane ukhona", "power.backup": "Amandla ogcino avuliwe", "power.offline": "Akafumaneki", "action.view": "Jonga", "action.booking": "Bhukisha kuWhatsApp", "outreach.title": "Uncedo Loluntu", "transport.title": "Ukufika Apho",
  },
  af: {
    "directory.title": "Die Besigheidsgids", "directory.search": "Soek vlegsels, DJ, loodgieter...", "directory.all": "Alle afdelings", "directory.allAreas": "Alle gebiede", "directory.noMatches": "Geen resultate nie", "directory.clearFilters": "Vee filters uit", "directory.grid": "Rooster", "directory.map": "Kaart", "directory.discover": "Ontdek", "directory.business": "besigheid", "directory.businesses": "besighede", "directory.powerCheck": "Kaapstad-kragkontrole", "directory.stageUnavailable": "Munisipale/Eskom-vlakdata is nie gekoppel nie. Gidsembleme word deur verskaffers gerapporteer, nie vanaf die lewendige netwerk nie.", "directory.shortlist": "My kortlys", "directory.bundle": "Stel 'n pakket saam", "directory.comesToMe": "Kom na my toe", "power.grid": "Netwerk aktief", "power.backup": "Rugsteunkrag aan", "power.offline": "Vanlyn", "action.view": "Bekyk", "action.booking": "Bespreek op WhatsApp", "outreach.title": "Gemeenskapsuitreik", "transport.title": "Daar Uitkom",
  },
  zu: {
    "directory.title": "Uhlu Lwamabhizinisi", "directory.search": "Sesha izinwele, uDJ, umuntu wamapayipi...", "directory.all": "Zonke izigaba", "directory.allAreas": "Zonke izindawo", "directory.noMatches": "Akukho okufanayo", "directory.clearFilters": "Sula izihlungi", "directory.grid": "Igridi", "directory.map": "Imephu", "directory.discover": "Thola", "directory.business": "ibhizinisi", "directory.businesses": "amabhizinisi", "directory.powerCheck": "Ukuhlolwa kukagesi eKapa", "directory.stageUnavailable": "Idatha yesigaba sikamasipala ne-Eskom ayixhunyiwe. Izimo zibikwa abahlinzeki, akusona isimo segridi esibukhoma.", "directory.shortlist": "Uhlu lwami", "directory.bundle": "Yakha iqoqo", "directory.comesToMe": "Uyeza kimi", "power.grid": "Ugesi uyasebenza", "power.backup": "Amandla okusekela avuliwe", "power.offline": "Akaxhunyiwe", "action.view": "Buka", "action.booking": "Bhukha kuWhatsApp", "outreach.title": "Usizo Lomphakathi", "transport.title": "Ukufika Lapho",
  },
  st: {
    "directory.title": "Lenane la Dikgwebo", "directory.search": "Batla moriri, DJ, plumber...", "directory.all": "Dikarolo tsohle", "directory.allAreas": "Dibaka tsohle", "directory.noMatches": "Ha ho tse tshwanang", "directory.clearFilters": "Hlakola difilthara", "directory.grid": "Keriti", "directory.map": "Mmapa", "directory.discover": "Fumana", "directory.business": "kgwebo", "directory.businesses": "dikgwebo", "directory.powerCheck": "Tlhahlobo ya motlakase Kapa", "directory.stageUnavailable": "Dintlha tsa maemo tsa masepala/Eskom ha di a hokelwa. Matshwao a tlalehwa ke bafani, ha se data ya marangrang a jwale.", "directory.shortlist": "Lenane la ka", "directory.bundle": "Haha sephutheloana", "directory.comesToMe": "O tla ho nna", "power.grid": "Motlakase o teng", "power.backup": "Motlakase wa bekapo o teng", "power.offline": "Ha a fumanehe", "action.view": "Sheba", "action.booking": "Behela ho WhatsApp", "outreach.title": "Thuso ya Setjhaba", "transport.title": "Ho Fihla Teng",
  },
  tn: {
    "directory.title": "Lenaane la Dikgwebo", "directory.search": "Batla moriri, DJ, plumber...", "directory.all": "Dikarolo tsotlhe", "directory.allAreas": "Mafelo otlhe", "directory.noMatches": "Ga go sepe se se tshwanang", "directory.clearFilters": "Tlosa ditlhotlhi", "directory.grid": "Keriti", "directory.map": "Mmapa", "directory.discover": "Batla", "directory.business": "kgwebo", "directory.businesses": "dikgwebo", "directory.powerCheck": "Tlhahlobo ya motlakase kwa Kapa", "directory.stageUnavailable": "Tshedimosetso ya maemo a masepala/Eskom ga e a golaganngwa. Matshwao a begwa ke bafani, e seng go tswa mo keriting ya jaanong.", "directory.shortlist": "Lenaane la me", "directory.bundle": "Dira sephuthelwana", "directory.comesToMe": "O tla kwa go nna", "power.grid": "Motlakase o teng", "power.backup": "Motlakase wa bekapo o teng", "power.offline": "Ga a teng", "action.view": "Bona", "action.booking": "Beekanya ka WhatsApp", "outreach.title": "Thuso ya Setšhaba", "transport.title": "Go Fitlha Teng",
  },
  sw: {
    "directory.title": "Saraka ya Biashara", "directory.search": "Tafuta nywele, DJ, fundi bomba...", "directory.all": "Vitengo vyote", "directory.allAreas": "Maeneo yote", "directory.noMatches": "Hakuna matokeo", "directory.clearFilters": "Futa vichujio", "directory.grid": "Gridi", "directory.map": "Ramani", "directory.discover": "Gundua", "directory.business": "biashara", "directory.businesses": "biashara", "directory.powerCheck": "Hali ya umeme Cape Town", "directory.stageUnavailable": "Taarifa za hatua za manispaa/Eskom hazijaunganishwa. Beji zinaripotiwa na watoa huduma, si hali ya gridi ya moja kwa moja.", "directory.shortlist": "Orodha yangu", "directory.bundle": "Tengeneza kifurushi", "directory.comesToMe": "Anakuja kwangu", "power.grid": "Umeme wa gridi upo", "power.backup": "Umeme wa akiba umewashwa", "power.offline": "Hayupo mtandaoni", "action.view": "Tazama", "action.booking": "Weka nafasi WhatsApp", "outreach.title": "Huduma kwa Jamii", "transport.title": "Jinsi ya Kufika",
  },
  ha: {
    "directory.title": "Jerin Kasuwanci", "directory.search": "Nemo gyaran gashi, DJ, mai famfo...", "directory.all": "Dukkan rukuni", "directory.allAreas": "Dukkan yankuna", "directory.noMatches": "Ba a sami sakamako ba", "directory.clearFilters": "Share tacewa", "directory.grid": "Jadawali", "directory.map": "Taswira", "directory.discover": "Gano", "directory.business": "kasuwanci", "directory.businesses": "kasuwanci", "directory.powerCheck": "Duba wutar Cape Town", "directory.stageUnavailable": "Ba a haɗa bayanan matakin birni/Eskom ba. Masu kasuwanci ne ke bayar da rahoton alamar, ba bayanan grid kai tsaye ba.", "directory.shortlist": "Jerin da na zaɓa", "directory.bundle": "Haɗa ayyuka", "directory.comesToMe": "Zai zo wurina", "power.grid": "Wutar grid tana aiki", "power.backup": "Wutar madadin tana kunne", "power.offline": "Ba ya kan layi", "action.view": "Duba", "action.booking": "Yi oda a WhatsApp", "outreach.title": "Taimakon Al'umma", "transport.title": "Yadda Ake Zuwa",
  },
  yo: {
    "directory.title": "Àkójọ Iṣòwò", "directory.search": "Wá irun, DJ, alágbàpáìpù...", "directory.all": "Gbogbo ẹ̀ka", "directory.allAreas": "Gbogbo agbègbè", "directory.noMatches": "Kò sí àbájáde", "directory.clearFilters": "Pa àlẹ̀mọ́ rẹ́", "directory.grid": "Àkójọpọ̀", "directory.map": "Máàpù", "directory.discover": "Ṣàwárí", "directory.business": "iṣòwò", "directory.businesses": "iṣòwò", "directory.powerCheck": "Ìṣàyẹ̀wò iná Cape Town", "directory.stageUnavailable": "A kò so ìròyìn ìpele ìlú/Eskom pọ̀. Àwọn olùpèsè ló ń ròyìn àmì, kì í ṣe ìròyìn grid láàyè.", "directory.shortlist": "Àkójọ mi", "directory.bundle": "Kó àkójọpọ̀ iṣẹ́", "directory.comesToMe": "Ó máa wá sí ọ̀dọ̀ mi", "power.grid": "Iná grid wà", "power.backup": "Iná ìpamọ́ wà", "power.offline": "Kò sí lórí ayélujára", "action.view": "Wo", "action.booking": "Pàṣẹ lórí WhatsApp", "outreach.title": "Ìrànlọ́wọ́ Àwùjọ", "transport.title": "Bí A Ṣe Dé Ibẹ̀",
  },
  ig: {
    "directory.title": "Ndepụta Azụmahịa", "directory.search": "Chọọ ntutu, DJ, onye na-arụ paịpụ...", "directory.all": "Akụkụ niile", "directory.allAreas": "Mpaghara niile", "directory.noMatches": "Enweghị ihe dabara", "directory.clearFilters": "Hichapụ nzacha", "directory.grid": "Grid", "directory.map": "Maapụ", "directory.discover": "Chọpụta", "directory.business": "azụmahịa", "directory.businesses": "azụmahịa", "directory.powerCheck": "Nyocha ọkụ eletrik Cape Town", "directory.stageUnavailable": "Ejikọtaghị ozi ọkwa obodo/Eskom. Ndị na-enye ọrụ na-akọ ọnọdụ ha; ọ bụghị ozi grid ozugbo.", "directory.shortlist": "Ndepụta m", "directory.bundle": "Mepụta ngwugwu", "directory.comesToMe": "Ọ ga-abịa ebe m", "power.grid": "Grid na-arụ ọrụ", "power.backup": "Ike nchekwa dị", "power.offline": "Anọghị n'ịntanetị", "action.view": "Lee", "action.booking": "Kwụọ akwụkwọ na WhatsApp", "outreach.title": "Enyemaka Obodo", "transport.title": "Otu Esi Eru Ebe Ahụ",
  },
  am: {
    "directory.title": "የንግድ ማውጫ", "directory.search": "ጠጉር፣ DJ፣ የቧንቧ ባለሙያ ፈልግ...", "directory.all": "ሁሉም ክፍሎች", "directory.allAreas": "ሁሉም አካባቢዎች", "directory.noMatches": "ምንም ውጤት የለም", "directory.clearFilters": "ማጣሪያዎችን አጽዳ", "directory.grid": "ፍርግርግ", "directory.map": "ካርታ", "directory.discover": "ፈልግ", "directory.business": "ንግድ", "directory.businesses": "ንግዶች", "directory.powerCheck": "የኬፕ ታውን ኤሌክትሪክ ሁኔታ", "directory.stageUnavailable": "የከተማ/Eskom ደረጃ መረጃ አልተገናኘም። ምልክቶቹ በአቅራቢዎች የተዘገቡ ናቸው፣ የቀጥታ ኔትወርክ መረጃ አይደሉም።", "directory.shortlist": "የእኔ ዝርዝር", "directory.bundle": "ጥቅል ፍጠር", "directory.comesToMe": "ወደ እኔ ይመጣል", "power.grid": "የከተማ ኤሌክትሪክ አለ", "power.backup": "የመጠባበቂያ ኃይል አለ", "power.offline": "ከመስመር ውጭ", "action.view": "ይመልከቱ", "action.booking": "በWhatsApp ይያዙ", "outreach.title": "የማህበረሰብ ድጋፍ", "transport.title": "እንዴት እንደሚደርሱ",
  },
};

export const isLang = (v: unknown): v is Lang => typeof v === "string" && LANGUAGES.some((l) => l.code === v);

/**
 * Innehållsdata för Fornsvenska.se:s startsida (APRÈS-inspirerad struktur).
 * Samtliga siffror, citat och länkar är förankrade i plattformens faktiska korpus.
 */

export interface SamlingsKort {
  nr: string;
  titel: string;
  kursiv: boolean;
  meta: string;
  href: string;
}

export interface StapelKort {
  nr: string;
  epok: string;
  kalla: string;
  rubrikRak: string;
  rubrikKursiv: string;
  bild: string;
  bildAlt: string;
  href: string;
  callSheet: { etikett: string; varde: string }[];
}

export interface KallCitatFlik {
  nr: string;
  verk: string;
  undertitel: string;
  meta: { etikett: string; varde: string }[];
  fsvFore: string;
  fsvFokus: string;
  fsvEfter: string;
  tolkning: string;
  kommentar: string;
  lankText: string;
  href: string;
}

export interface KallgrundRad {
  ar: string;
  titel: string;
  omfang: string;
}

export interface TidsSteg {
  ar: string; // Exakt 4 tecken för rullande sifferhjul
  kortEtikett: string;
  skede: string;
  kod: string;
  beskrivning: string;
  skrift: string;
  kasus: string;
  ljud: string;
  exempelFsv: string;
  exempelSv: string;
  kalla: string;
  href: string;
}

export const NYCKELTAL = [
  {
    varde: 41744,
    etikett: "Uppslagsord — Söderwalls ordbok (1884–1973)",
  },
  {
    varde: 186,
    etikett: "Grammatikartiklar — 17 systematiska delar",
  },
  {
    varde: 35,
    etikett: "Källtexter — lagar, diplom och medeltida prosa",
  },
];

export const SAMLINGAR_GRID: SamlingsKort[] = [
  {
    nr: "01",
    titel: "Introduktion",
    kursiv: false,
    meta: "Avgränsning · 7 artiklar",
    href: "/grammatik/introduktion",
  },
  {
    nr: "02",
    titel: "Ljudlära",
    kursiv: true,
    meta: "Omljud & brytning · 13 artiklar",
    href: "/grammatik/ljudlara",
  },
  {
    nr: "03",
    titel: "Ortografi",
    kursiv: false,
    meta: "Runor & handskrift · 7 artiklar",
    href: "/grammatik/ortografi",
  },
  {
    nr: "04",
    titel: "Substantiv & kasus",
    kursiv: true,
    meta: "Fyrkasussystemet · 30 artiklar",
    href: "/grammatik/substantiv",
  },
  {
    nr: "05",
    titel: "Verb & modus",
    kursiv: true,
    meta: "Starka & svaga verb · Konjugation",
    href: "/grammatik/verb",
  },
  {
    nr: "06",
    titel: "Landskapslagar",
    kursiv: false,
    meta: "Cod. Holm. B 59 · Upplandslagen",
    href: "/texter",
  },
  {
    nr: "07",
    titel: "Söderwalls ordbok",
    kursiv: true,
    meta: "Huvudverk & supplement · 41 744 ord",
    href: "/ordbok",
  },
  {
    nr: "08",
    titel: "Runinskrifter",
    kursiv: false,
    meta: "SRI & Samnordisk runtextdatabas · 50 stenar",
    href: "/runor",
  },
];

export const STAPEL_VERK: StapelKort[] = [
  {
    nr: "01",
    epok: "Omkr. 1280",
    kalla: "Cod. Holm. B 59",
    rubrikRak: "Äldre",
    rubrikKursiv: "Västgötalagen",
    bild: "/images/start/codex-vastgotalagen.jpg",
    bildAlt: "Medeltida svensk laghandskrift på pergament vid frostigt fönster",
    href: "/texter/lagar/aldre-vastgotalagen/kristnu-balker-i",
    callSheet: [
      { etikett: "Handskrift", varde: "Cod. Holm. B 59" },
      { etikett: "Datering", varde: "ca 1280" },
      { etikett: "Språkform", varde: "Äldre västgötska" },
      { etikett: "Omfång", varde: "24 balkar" },
    ],
  },
  {
    nr: "02",
    epok: "800-talet",
    kalla: "Östergötland · Ög 136",
    rubrikRak: "Rökstenen",
    rubrikKursiv: "Runsvenska",
    bild: "/images/start/runestone-rok.jpg",
    bildAlt: "Monumental svensk runsten i granit i nordiskt vinterljus",
    href: "/runor/og-136",
    callSheet: [
      { etikett: "Signum", varde: "Ög 136" },
      { etikett: "Datering", varde: "800-talets förra hälft" },
      { etikett: "Skrift", varde: "Kortkvist- & lönnrunor" },
      { etikett: "Katalog", varde: "50 inskrifter" },
    ],
  },
  {
    nr: "03",
    epok: "1884 — 1973",
    kalla: "Språkbanken Text",
    rubrikRak: "Söderwalls",
    rubrikKursiv: "Ordbok",
    bild: "/images/start/soderwall-lexicon.jpg",
    bildAlt: "Inbundna band av fornsvensk ordbok på mörkt träbord",
    href: "/ordbok",
    callSheet: [
      { etikett: "Huvudverk", varde: "1884–1918" },
      { etikett: "Supplement", varde: "1925–1973" },
      { etikett: "Uppslagsord", varde: "41 744 poster" },
      { etikett: "Sökläge", varde: "Uppslag & fulltext" },
    ],
  },
  {
    nr: "04",
    epok: "1300-talet",
    kalla: "Svenskt diplomatarium",
    rubrikRak: "Medeltida",
    rubrikKursiv: "Urkunder",
    bild: "/images/start/diploma-seal.jpg",
    bildAlt: "Medeltida svenskt pergamentsbrev med vaxsigill",
    href: "/texter/urkunder/sdhk-4512",
    callSheet: [
      { etikett: "Urkund", varde: "SDHK 4512 & 1121" },
      { etikett: "Genre", varde: "Jordabyte & gåvobrev" },
      { etikett: "Lager", varde: "Original & tolkning" },
      { etikett: "Analys", varde: "Mening för mening" },
    ],
  },
];

export const CITAT_FLIKAR: KallCitatFlik[] = [
  {
    nr: "01",
    verk: "Upplandslagen",
    undertitel: "Företalet · 1296",
    meta: [
      { etikett: "Stadfäst", varde: "2 januari 1296" },
      { etikett: "Kasus", varde: "Dativ pluralis (laghum)" },
      { etikett: "Källa", varde: "Schlyter, SSGL III" },
    ],
    fsvFore: "Land skal ",
    fsvFokus: "mæþ laghum byggias",
    fsvEfter: " oc æigh mæþ wælldzs wærkum.",
    tolkning: "Land skall med lag byggas och icke med våldsverk.",
    kommentar: "Prepositionen mæþ styr dativ pluralis laghum och wærkum",
    lankText: "Läs Upplandslagens företal →",
    href: "/texter/lagar/upplandslagen/foretalet",
  },
  {
    nr: "02",
    verk: "Äldre Västgötalagen",
    undertitel: "Kristnu balkær I · ca 1280",
    meta: [
      { etikett: "Handskrift", varde: "Cod. Holm. B 59" },
      { etikett: "Kasus", varde: "Genitiv & dativ pl." },
      { etikett: "Källa", varde: "SSGL I / Delsing" },
    ],
    fsvFore: "Her byriarz ",
    fsvFokus: "laghbok væsgöta",
    fsvEfter: ". Krister ær fyrst i laghum warum.",
    tolkning: "Här börjar västgötarnas lagbok. Kristus är främst i våra lagar.",
    kommentar: "Mediopassiv presens på -z och nominativändelse -er i Krister",
    lankText: "Läs Kristnu balkær, del I →",
    href: "/texter/lagar/aldre-vastgotalagen/kristnu-balker-i",
  },
  {
    nr: "03",
    verk: "Magnus Erikssons landslag",
    undertitel: "Konungabalken · ca 1350",
    meta: [
      { etikett: "Räckvidd", varde: "Hela riket" },
      { etikett: "Språkstadium", varde: "Övergång till yngre fsv." },
      { etikett: "Plats", varde: "Mora ting" },
    ],
    fsvFore: "Swerikis rike ær af hedhnum oc kristnum samansat oc ær ",
    fsvFokus: "egh ærfdharike vtan valrike",
    fsvEfter: ".",
    tolkning: "Sveriges rike är av hedningar och kristna sammansatt och är icke ett arvsrike utan ett valrike.",
    kommentar: "Sammansatta rättstermer på -rike och negering med egh",
    lankText: "Läs Konungabalken →",
    href: "/texter/lagar/magnus-erikssons-landslag",
  },
];

export const KALLGRUND_RADER: KallgrundRad[] = [
  {
    ar: "1884–1973",
    titel: "K. F. Söderwall — Ordbok öfver svenska medeltids-språket & Supplement",
    omfang: "41 744 digitala artiklar via Språkbanken",
  },
  {
    ar: "1827–1877",
    titel: "C. J. Schlyter — Samling af Sweriges gamla lagar (SSGL)",
    omfang: "Textkritisk grund för landskaps- och landslagarna",
  },
  {
    ar: "1900–",
    titel: "Sveriges runinskrifter (SRI) & Adolf Noreen, Altschwedische Grammatik",
    omfang: "Runologiska läsningar och morfologisk systematik",
  },
];

export const TIDS_STEG: TidsSteg[] = [
  {
    ar: "0850",
    kortEtikett: "Runsvenska",
    skede: "Tidig runsvenska",
    kod: "01 — Ög 136 · Rökstenen",
    beskrivning:
      "Diftongerna ai, au och øy är fullt bevarade, liksom nasala vokaler och ett ograverat fyrkasussystem.",
    skrift: "Yngre & äldre futhark",
    kasus: "4 aktiva kasus",
    ljud: "Bevarade diftonger (stain, auk)",
    exempelFsv: "aft uamuþ stanta runaʀ þaʀ",
    exempelSv: "Efter Vämod står dessa runor.",
    kalla: "Rökstenen (Ög 136)",
    href: "/runor/og-136",
  },
  {
    ar: "1000",
    kortEtikett: "Vikingatid",
    skede: "Sen vikingatida runsvenska",
    kod: "02 — Öl 1 · Karlevistenen",
    beskrivning:
      "Tusentals minnesstenar reses i Mälarlandskapen, Götaland och på Öland. Palatalt ʀ skiljs ännu från vanligt r.",
    skrift: "16-typiga runraden",
    kasus: "4 kasus + friare ordföljd",
    ljud: "Distinktion mellan r och ʀ",
    exempelFsv: "kunar · lit · raisa · stain · þinsa · aftiʀ · bruþur · sin",
    exempelSv: "Gunnar lät resa denna sten efter sin broder.",
    kalla: "Karlevistenen & vikingatida minnesformler",
    href: "/runor/ol-1",
  },
  {
    ar: "1280",
    kortEtikett: "Äldre fsv.",
    skede: "Klassisk äldre fornsvenska",
    kod: "03 — Cod. Holm. B 59 · Äldre Västgötalagen",
    beskrivning:
      "Latinska alfabetet med þ, ð, æ och ø tar över i bokskriften. Diftongerna har monoftongerats (sten, ok), men fyrkasussystemet står starkt.",
    skrift: "Latinsk bokskrift (þ, æ, ø)",
    kasus: "Full kongruens i 4 kasus",
    ljud: "Vokalbalans & vokalharmoni",
    exempelFsv: "Varþær barn til kirkiu boret oc beþiz cristnu.",
    exempelSv: "Varder barn buret till kyrka och bedes kristning.",
    kalla: "Äldre Västgötalagen, Kristnu balkær I",
    href: "/texter/lagar/aldre-vastgotalagen/kristnu-balker-i",
  },
  {
    ar: "1350",
    kortEtikett: "Rikslag",
    skede: "Övergång mot yngre fornsvenska",
    kod: "04 — Magnus Erikssons landslag & diplom",
    beskrivning:
      "Rikstäckande lagstiftning, växande kanslispråk i diplom och klosterprosa från Vadstena. Kasussynkretismen börjar märkas.",
    skrift: "Kansli- & klosterskrift (th, dh)",
    kasus: "Börjande sammanfall nom./ack.",
    ljud: " a > å påbörjas, þ > th/t",
    exempelFsv: "Allom them thetta bref see ælla høra helsar jak Karl i Holmum.",
    exempelSv: "Alla dem som ser eller hör detta brev hälsar jag, Karl i Holm.",
    kalla: "SDHK 4512 · Medeltida jordabyte",
    href: "/texter/urkunder/sdhk-4512",
  },
  {
    ar: "1526",
    kortEtikett: "Skiftet",
    skede: "Slutet av yngre fornsvenska",
    kod: "05 — Periodgränsen mot äldre nysvenska",
    beskrivning:
      "Fyrkasussystemet har i stort sett förenklats till grundform och genitiv på -s, þ har blivit t eller d, och boktryckarkonsten sätter ny norm.",
    skrift: "Tryckt fraktur & å, ä, ö",
    kasus: "Grundform + s-genitiv",
    ljud: "þ > t/d, reducerade ändelser",
    exempelFsv: "Från handskriftens böjningsrikedom till tryckt riksspråk.",
    exempelSv: "Övergången markerar slutet på den fornsvenska språkperioden.",
    kalla: "Periodisering & kasussammanfall",
    href: "/grammatik/introduktion/periodisering",
  },
];

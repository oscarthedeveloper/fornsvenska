import type { Resurs } from "@/lib/resurstyper";

// Mått i samma skala för hela raden. Korta ryggtitlar påverkar aldrig katalogposten.
type Band = [bredd: number, hojd: number, papper: string, tryck: string, titel?: string];
const band: Record<string, Band> = {
  NOR1904: [48, 376, "85aabd", "253f51", "Altschwedische Grammatik"],
  SOD1884: [54, 393, "89a5c1", "fff8e4", "Ordbok öfver svenska medeltids-språket"],
  "SOD-SUPP": [36, 393, "ddd9cd", "862e39", "Ordbok öfver svenska medeltids-språket · Supplement"],
  MAR2016: [27, 372, "bfc9c4", "172527"],
  KHU2024: [41, 410, "bab1a2", "282421", "Den grammatiska distributionen av negationsorden"],
  ALL2023: [46, 361, "849ab5", "f9edda", "Det fornsvenska kasussystemets förändring"],
  HOL2015: [31, 366, "456975", "eee0c4"],
  DFA2009: [63, 472, "e3dfd9", "201d20"],
  NYL2015: [70, 391, "e7c565", "2e2422"],
  SAN2013: [58, 431, "e5e5e0", "191c25", "Ändelsevariation hos svaga maskulina substantiv"],
  HOL2024: [46, 400, "ca5543", "fff1da", "Fornsvensk OV-ledföljd"],
  HOL2018: [36, 372, "66859d", "f6e8cd"],
  "MAR2018-RUN": [24, 374, "ded7ba", "252127", "Substantivböjningen i medeltida svenska runinskrifter"],
  MAR2020: [23, 370, "414f54", "f1e2cc"],
  "MAR2018-SEM": [60, 407, "182638", "b6c8cf", "Betydelseutvecklingen hos några svenska ord för känslor"],
  FRY2024: [57, 442, "e5ded2", "345c50"],
  HJO2017: [64, 377, "bb526a", "fff0e3"],
  LIN2024: [35, 389, "ae4557", "f9decf", "Kasussammanfallets inledande skede"],
  ANK2023: [38, 407, "b9c5c6", "304651", "Kilkonstruktionen och kilhierarkins syntaktiska villkor"],
  HOR2016: [73, 376, "d69662", "2b2424"],
  HOP2021: [22, 380, "d9d3c7", "352821"],
  HAK2008: [44, 413, "cbb4ab", "1f1921"],
  HOR2022: [49, 455, "302f32", "dfd3bf"],
  LOE2013: [33, 373, "e2d6c6", "1e1e21"],
  "ARB-DIGITAL-GRAM": [35, 367, "94492e", "f4e3ca"],
  AND2002: [29, 408, "e4d7c7", "27272a"],
  STR2015: [28, 394, "d9bfb1", "60282a"],
  COL1913: [30, 368, "aba192", "271e18", "Nyfunna fragment af fornsvenska handskrifter"],
  AHR2021: [36, 381, "e0cba6", "392820"],
  ADA2015: [69, 379, "ca465b", "fff5e3", "Østnordisk filologi"],
  "ARB-MORF-GRAM": [32, 415, "463f40", "f0e2ce", "Fornsvensk morfologi, fonologiska samband och diakron utveckling"],
  NOR2011: [38, 376, "b19668", "382a22"],
  WES1970: [49, 403, "56726a", "fae6b9"],
  "BER-EJ": [43, 382, "e5c785", "332d20"],
  "SKR-ENG-BLIVA": [40, 371, "843744", "ead4ce"],
  SKR2012: [55, 418, "cec9ba", "29262b"],
};

function Sigill({ variant }: { variant: number }) {
  switch (variant % 5) {
    case 0:
      return <path fill="currentColor" d="M0 -10 6 0H-6ZM-6 1 0 11H-12ZM6 1 12 11H0Z" />;
    case 1:
      return <path fill="currentColor" d="M-10 -9Q-4 -9 -1 -6V10Q-4 7 -10 7ZM10 -9Q4 -9 1 -6V10Q4 7 10 7Z" />;
    case 2:
      return <g stroke="currentColor" fill="none"><circle r="11"/><path d="M-6 6V-6L6 4V-6M0 -9V9M-6 1 6 -4"/></g>;
    case 3:
      return <path fill="currentColor" d="M0 -12 3 -3 10 -10 5 0 12 3 3 4 0 12 -3 4 -12 3 -5 0 -10 -10 -3 -3Z"/>;
    default:
      return <g fill="currentColor">{[0, 60, 120].map(a => <ellipse key={a} rx="3" ry="12" transform={`rotate(${a})`} />)}</g>;
  }
}

export default function Bokrygg({ resurs: r }: { resurs: Pick<Resurs, "id" | "titel" | "position" | "forfattare" | "ar"> }) {
  const [w, h, papper, tryck, kort] = band[r.id] ?? [38, 385, "e1d5bc", "342728"];
  const titel = kort ?? (r.titel.split(":")[0] || r.titel);
  const nr = r.position;
  const mitt = w / 2;
  const staplad = r.id === "NYL2015" || r.id === "SAN2013";
  const rader = r.id === "NYL2015"
    ? ["Kasus", "i ett", "medeltida", "diplom"]
    : ["Ändelse-", "variation", "hos svaga", "maskulina", "substantiv"];
  const stil = nr % 6;
  const versal = stil === 2 || stil === 5;
  const sans = stil === 3 || stil === 4 || stil === 1;
  const enkel = titel.length <= 31 && (w < 32 || w > 52 || nr === 10 || nr === 22);
  const storlek = Math.min(w * (enkel ? .65 : .46), (h - 104) / (Math.max(1, titel.length) * (versal ? .52 : .41)));
  const namn = r.forfattare?.split(",")[0] ?? "";
  const marginal = w > 52 ? 76 : 25;
  const upphov = enkel && namn ? Math.min(115, namn.length * 5.6 + 14) : 0;
  const langd = h - marginal - 58 - upphov;
  const sidotext = Math.min(11, w * .24);
  const marke = Math.min(.95, w / 37);

  return (
    <svg aria-hidden="true" viewBox={`0 0 ${w} ${h}`} width={w} height={h}
      style={{ height: `min(${h / 7.25}svh, ${h / 4.8}cqh)`, backgroundColor: "#" + papper, color: "#" + tryck }}
      fill="currentColor" className="bokrygg">
      {stil === 0 && <path stroke="currentColor" strokeWidth="1.5" d={`M0 9h${w}M0 13h${w}M0 ${h-48}h${w}M0 ${h-44}h${w}`}/>}
      {stil === 1 && <rect y={h - 47} width={w} height="47" fill="#121224" opacity=".36"/>}
      {stil === 5 && <rect y={h - 103} width={w} height="103" fill="#332233" opacity=".18"/>}
      {(staplad || r.id === "ADA2015") && (
        <g transform={`translate(${mitt} ${staplad ? 98 : 39})`}>
          <rect x={-mitt} y="-20" width={w} height="40" opacity=".12" />
          <circle r="23" fill={nr % 2 ? "#" + papper : "#a13339"} stroke="currentColor" strokeWidth="1.3"/>
          <circle r="20" fill="none" stroke={nr % 2 ? "currentColor" : "#edd1a3"} strokeDasharray="1 2"/>
          <g color={nr % 2 ? "inherit" : "#f1dfb6"} transform="scale(1.25)"><Sigill variant={nr + 2}/></g>
        </g>
      )}
      {staplad ? (
        <g textAnchor="middle">
          {namn.split(" ").map((ord, i) => <text key={i} x={mitt} y={28+i*11} fontSize={10}>{ord}</text>)}
          {rader.map((rad, i) => (
            <text key={rad} x={mitt} y={178+i*32} fontWeight="bold" fontSize={w > 60 ? 18 : 23}
              fontFamily={w > 60 ? "var(--font-display), serif" : "var(--font-plex), sans-serif"}
              textLength={Math.min(w-8, rad.length*11)} lengthAdjust="spacingAndGlyphs">
              {rad.toUpperCase()}
            </text>
          ))}
          <text x={mitt} y={h-53} fontSize="12">{r.ar}</text>
        </g>
      ) : (
        <>
          {w > 52 && r.id !== "ADA2015" && (
            <g transform={`translate(${mitt} 40)`} textAnchor="middle">
              {nr % 2 === 1 && <rect x={-mitt} y="-18" width={w} height="36" fill="currentColor"/>}
              <text fill={nr % 2 ? "#" + papper : "currentColor"} y="4" fontSize={r.ar && r.ar.length > 6 ? 9 : 12}>{r.ar}</text>
            </g>
          )}
          <g transform={`translate(${mitt} ${marginal}) rotate(90)`} textAnchor="middle">
            <text x={langd/2} y={storlek * .32 - (enkel ? 0 : sidotext * .6)} fontSize={storlek}
              fontFamily={sans ? "var(--font-plex), sans-serif" : "var(--font-display), Georgia, serif"}
              fontWeight={stil === 1 || stil === 4 ? 400 : 600}
              fontStyle={stil === 0 && nr !== 0 ? "italic" : "normal"}
              textLength={Math.min(langd, titel.length * storlek * .66)} lengthAdjust="spacingAndGlyphs">
              {versal ? titel.toLocaleUpperCase("sv") : titel}
            </text>
            {namn && (
              <text x={enkel ? langd + upphov/2 + 5 : langd/2}
                y={enkel ? sidotext * .35 : storlek * .42 + sidotext * .61}
                fontSize={sidotext} fontFamily={sans ? "var(--font-display), serif" : "var(--font-plex), sans-serif"}
                textLength={enkel ? upphov - 12 : undefined} lengthAdjust="spacingAndGlyphs"
                letterSpacing={enkel ? 0 : .6}>
                {enkel || w > 52 ? namn : [namn, r.ar].filter(Boolean).join("  ·  ")}
              </text>
            )}
          </g>
        </>
      )}
      <g transform={`translate(${mitt} ${h-24}) scale(${marke})`}>
        {enkel && w <= 52 && r.ar ? (
          <text textAnchor="middle" fontSize="11" y="4">{r.ar.split("–")[0]}</text>
        ) : <Sigill variant={nr}/>}
      </g>
    </svg>
  );
}

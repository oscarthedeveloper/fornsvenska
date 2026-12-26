"use client";

import { useState, type ComponentProps } from "react";
import Link from "next/link";
import Bokrygg from "../resurser/Bokrygg";
import { CITAT_FLIKAR } from "./apresData";

type Bok = ComponentProps<typeof Bokrygg>["resurs"];
type Sten = { slug: string; namn: string; signum: string; bild: string; alt: string; kalla: string; text: string };
type Ord = { id: string; ord: string; forklaring: string };

function Rubrik({ nr, namn, href }: { nr: string; namn: string; href: string }) {
  return <h2 className="mini-rubrik"><Link prefetch={false} href={href}>
    <span className="ap-micro">({nr})</span>{namn}<span aria-hidden="true">↗</span>
  </Link></h2>;
}

// Obestämd form från grammatikens tabell över starka grundparadigm.
const paradigm = [
  { genus: "Maskulinum", former: [["fisker", "fiska(r)"], ["fisks", "fiska"], ["fisk(i)", "fiskum"], ["fisk", "fiska"]] },
  { genus: "Femininum", former: [["skuld", "skuldi(r)"], ["skulda(r)", "skulda"], ["skuld", "skuldum"], ["skuld", "skuldi(r)"]] },
  { genus: "Neutrum", former: [["skip", "skip"], ["skips", "skipa"], ["skip(i)", "skipum"], ["skip", "skip"]] },
];

function Grammatik() {
  const [valt, valj] = useState(0);
  const { genus, former } = paradigm[valt];
  const stam = valt === 1 ? 5 : 4;
  return <section className="mini-gram">
    <Rubrik nr="01" namn="Grammatik" href="/grammatik" />
    <div className="mini-val" aria-label="Välj substantiv" role="group">
      {paradigm.map((p, i) => <button key={p.genus} aria-pressed={i === valt} onClick={() => valj(i)}>{p.former[0][0]}</button>)}
    </div>
    <table aria-live="polite">
      <thead><tr><th>{genus}</th><th>Singular</th><th>Plural</th></tr></thead>
      <tbody>{["Nominativ", "Genitiv", "Dativ", "Ackusativ"].map((k, i) =>
        <tr key={k}><th scope="row">{k}</th>{former[i].map((form, j) =>
          <td key={j}>{form.slice(0, stam)}<em>{form.slice(stam)}</em></td>)}</tr>)}</tbody>
    </table>
    <Link prefetch={false} className="mini-las" href="/grammatik/substantiv/fyrkasussystemet/oversikt">Utforska de fyra kasusen →</Link>
  </section>;
}

function Texter() {
  const [index, byt] = useState(0);
  const [modern, visa] = useState(false);
  const t = CITAT_FLIKAR[index];
  return <section className="mini-text">
    <Rubrik nr="02" namn="Texter" href="/texter" />
    <div className="mini-val">
      <button aria-pressed={!modern} onClick={() => visa(false)}>Fornsvenska</button>
      <button aria-pressed={modern} onClick={() => visa(true)}>Nusvenska</button>
    </div>
    <blockquote key={index + String(modern)} aria-live="polite">{modern ? t.tolkning : <>{t.fsvFore}<em>{t.fsvFokus}</em>{t.fsvEfter}</>}</blockquote>
    <div className="mini-rad">
      <Link prefetch={false} className="mini-las" href={t.href}>{t.verk} →</Link>
      <Pilar namn="text" index={index} antal={CITAT_FLIKAR.length} byt={byt} />
    </div>
  </section>;
}

function Pilar({ namn, index, antal, byt }: { namn: string; index: number; antal: number; byt: (i: number) => void }) {
  return <div className="mini-pilar">
    <button aria-label={"Föregående " + namn} onClick={() => byt((index + antal - 1) % antal)}>←</button>
    <button aria-label={"Nästa " + namn} onClick={() => byt((index + 1) % antal)}>→</button>
  </div>;
}

function Ordbok({ ord }: { ord: Ord[] }) {
  const [index, byt] = useState(0);
  const valt = ord[index];
  return <section className="mini-ord">
    <div className="ap-wrap">
      <Rubrik nr="03" namn="Ordbok" href="/ordbok" />
      <div className="mini-ordpar">
        <div className="mini-val" role="group" aria-label="Välj uppslagsord">
          {ord.map((o, i) => <button key={o.id} aria-pressed={index === i} onClick={() => byt(i)}>{o.ord}</button>)}
        </div>
        <div aria-live="polite">
          <h3 key={valt.id}>{valt.ord}</h3>
          <p>{valt.forklaring}</p>
          <Link className="mini-las" prefetch={false} href={"/ordbok/" + encodeURIComponent(valt.id)}>Läs hela artikeln →</Link>
        </div>
      </div>
    </div>
  </section>;
}

function Runor({ stenar }: { stenar: Sten[] }) {
  const [index, byt] = useState(0);
  const sten = stenar[index];
  if (!sten) return <Rubrik nr="04" namn="Runor" href="/runor" />;
  const href = "/runor/" + sten.slug;
  return <section className="mini-runor ap-wrap">
    <Rubrik nr="04" namn="Runor" href="/runor" />
    <div className="mini-plansch">
      <Link prefetch={false} href={href}><img key={sten.slug} loading="lazy" decoding="async" src={sten.bild} alt={sten.alt} /></Link>
      <div aria-live="polite">
        <span className="ap-micro">{sten.signum} · {sten.kalla}</span>
        <h3>{sten.namn}</h3>
        <blockquote>”{sten.text}”</blockquote>
        <div className="mini-rad">
          <Link prefetch={false} className="mini-las" href={href}>Läs inskriften →</Link>
          <Pilar namn="inskrift" index={index} antal={stenar.length} byt={byt} />
        </div>
      </div>
    </div>
  </section>;
}

function Resurser({ bocker }: { bocker: Bok[] }) {
  const [vald, valj] = useState(bocker[0]);
  return <section className="mini-resurser">
    <div className="ap-wrap">
      <Rubrik nr="05" namn="Resurser" href="/resurser" />
      <div className="mini-hylla">
        {bocker.map(bok => <button className="bok" key={bok.id} aria-label={bok.titel}
          aria-pressed={vald.id === bok.id} onClick={() => valj(bok)} onFocus={() => valj(bok)}>
          <Bokrygg resurs={bok} />
        </button>)}
      </div>
      {vald && <div className="mini-rad" aria-live="polite">
        <div><h3>{vald.titel}</h3><span>{[vald.forfattare, vald.ar].filter(Boolean).join(" · ")}</span></div>
        <Link prefetch={false} className="mini-las" href={"/resurser#" + vald.id}>Visa källuppgifter →</Link>
      </div>}
    </div>
  </section>;
}

export default function Smakprov({ ord, stenar, bocker }: { ord: Ord[]; stenar: Sten[]; bocker: Bok[] }) {
  return <div className="mini">
    <div className="mini-par ap-wrap"><Grammatik /><Texter /></div>
    <Ordbok ord={ord} />
    <Runor stenar={stenar} />
    <Resurser bocker={bocker} />
  </div>;
}

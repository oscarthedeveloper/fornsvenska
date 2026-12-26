"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Sidfot from "../Sidfot";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Toppmeny from "./Toppmeny";
import InlasningsVy, { type IntroFas } from "./InlasningsVy";
import { prenumereraPaSkroll } from "@/components/LenisScroll";
import { useAdmin } from "@/components/admin/AdminContext";
import { SAMLINGAR_GRID } from "./apresData";

const SNABBTECKEN = ["þ", "æ", "ø"];

/** Sätt till true när public/videos/viking-hero.mp4 har lagts på plats. */
const HAR_HERO_VIDEO = false;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/** Ord-för-ord-mask (.ap-wm) och oskärpe-fokus (.ap-fw) för sektionsrubriker. */
function MaskRubrik({
  delar,
}: {
  delar: { ord: string; kursiv?: boolean }[];
}) {
  return (
    <>
      {delar.map((d, i) => (
        <span key={d.ord + i}>
          {d.kursiv ? (
            <em
              className="ap-acc ap-fw"
              style={{ transitionDelay: `${Math.min(i * 0.055, 0.42)}s` }}
            >
              {d.ord}
            </em>
          ) : (
            <span className="ap-wm">
              <span
                style={{ transitionDelay: `${Math.min(i * 0.05, 0.38)}s` }}
              >
                {d.ord}
              </span>
            </span>
          )}
          {i < delar.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

export default function Startsida({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { redigerar } = useAdmin();

  const [videoTillganglig, setVideoTillganglig] = useState(HAR_HERO_VIDEO);
  const [sokOrd, setSokOrd] = useState("");

  // DOM-referenser för 100 % reflow- och React-rerender-fri GPU-skrollfysik
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const ramToppRef = useRef<HTMLDivElement | null>(null);
  const ramBottenRef = useRef<HTMLDivElement | null>(null);
  const ramVansterRef = useRef<HTMLDivElement | null>(null);
  const ramHogerRef = useRef<HTMLDivElement | null>(null);
  const heroCopyRef = useRef<HTMLDivElement | null>(null);
  const heroFootRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const sokInputRef = useRef<HTMLInputElement | null>(null);
  const navTemaRef = useRef<"media" | "light">("media");
  const introKlarRef = useRef(false);

  // Frigör hero-entréanimationer direkt via DOM utan att trigga React-omrendering av hela sidan
  const hanteraIntroFas = useCallback((fas: IntroFas) => {
    if (fas !== "laddar") {
      introKlarRef.current = true;
      rootRef.current?.removeAttribute("data-intro");
    }
  }, []);

  // IntersectionObserver för alla sektioners hårlinje-, ordmask- och fokus-avslöjanden (.ap-obs -> .in)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>(".ap-obs"));
    if (!targets.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      targets.forEach((el) => el.classList.add("in"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -48px 0px" }
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  /**
   * 100 % Reflow- & Repaint-fri skrollfysik:
   * - Inga getBoundingClientRect() eller innerHeight-läsningar under skroll (mått cachas vid resize).
   * - Hero-bilden skalas eller klipps aldrig om under skroll — istället glider 4 lätta, solida
   *   papperslister in längs kanterna med ren GPU-translate3d (< 0.05 ms/frame).
   * - Kortsluter omedelbart så snart besökaren skrollat förbi hero-sektionen (0 DOM-skrivningar nedanför hero).
   */
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let vh = window.innerHeight || 1;
    let vw = window.innerWidth || 1;
    let stageH = vh * 1.9;
    let travel = Math.max(1, stageH - vh);
    let forbiHero = false;
    let fotLas = false;
    let videoSpelar = true;
    const navEl = rootRef.current?.querySelector<HTMLElement>(".ap-nav") ?? null;

    const matDimensioner = () => {
      vh = window.innerHeight || 1;
      vw = window.innerWidth || 1;
      stageH = heroStageRef.current?.offsetHeight || vh * (vw < 810 ? 1.5 : 1.9);
      travel = Math.max(1, stageH - vh);
      forbiHero = false;
    };

    const applicera = (scrollY: number) => {
      // Uppdatera menyns tema direkt på DOM-elementet (0 DOM-läsningar, 0 React-omrenderingar!)
      const o = reduced || redigerar ? 0 : clamp01(scrollY / travel);
      const s = o < 0.5 ? 2 * o * o : 1 - Math.pow(-2 * o + 2, 2) / 2;

      const skaVaraLjus = (scrollY > vh * 0.24 && s > 0.28) || scrollY > stageH - 68;
      const nastaTema = skaVaraLjus ? "light" : "media";
      if (navTemaRef.current !== nastaTema) {
        navTemaRef.current = nastaTema;
        if (navEl) {
          navEl.classList.toggle("ap-nav--light", skaVaraLjus);
          navEl.classList.toggle("ap-nav--media", !skaVaraLjus);
        }
      }

      // Pausa eventuell video när hero lämnat skärmen helt
      const vid = videoRef.current;
      if (vid && videoTillganglig) {
        const synlig = scrollY < stageH;
        if (synlig && !videoSpelar) {
          videoSpelar = true;
          vid.play().catch(() => {});
        } else if (!synlig && videoSpelar) {
          videoSpelar = false;
          vid.pause();
        }
      }

      // Kortslut helt om besökaren redan är nedanför hero-resan (0 DOM-mutationer!)
      if (o >= 1 && forbiHero) return;
      forbiHero = o >= 1;

      const pctNeg = ((s - 1) * 100).toFixed(2);
      const pctPos = ((1 - s) * 100).toFixed(2);

      if (ramToppRef.current) {
        ramToppRef.current.style.transform = `translate3d(0, ${pctNeg}%, 0)`;
      }
      if (ramBottenRef.current) {
        ramBottenRef.current.style.transform = `translate3d(0, ${pctPos}%, 0)`;
      }
      if (ramVansterRef.current) {
        ramVansterRef.current.style.transform = `translate3d(${pctNeg}%, 0, 0)`;
      }
      if (ramHogerRef.current) {
        ramHogerRef.current.style.transform = `translate3d(${pctPos}%, 0, 0)`;
      }

      if (heroCopyRef.current) {
        heroCopyRef.current.style.transform = `translate3d(0, ${(-s * 60).toFixed(1)}px, 0)`;
        heroCopyRef.current.style.opacity = String(
          (1 - clamp01((o - 0.32) / 0.36)).toFixed(3)
        );
      }

      if (heroFootRef.current) {
        heroFootRef.current.style.opacity = String(
          (1 - clamp01(o / 0.24)).toFixed(3)
        );
        const nyFotLas = o > 0.2;
        if (nyFotLas !== fotLas) {
          fotLas = nyFotLas;
          heroFootRef.current.style.pointerEvents = nyFotLas ? "none" : "";
        }
      }
    };

    const onResize = () => {
      matDimensioner();
      applicera(window.scrollY || 0);
    };

    matDimensioner();
    applicera(window.scrollY || 0);
    const avprenumerera = prenumereraPaSkroll(applicera);
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      avprenumerera();
      window.removeEventListener("resize", onResize);
    };
  }, [redigerar, videoTillganglig]);

  const skickaOrdbokSok = (e: FormEvent) => {
    e.preventDefault();
    const q = sokOrd.trim();
    router.push(q ? `/ordbok?q=${encodeURIComponent(q)}` : "/ordbok");
  };

  return (
    <div
      ref={rootRef}
      className="startsida ap-rot"
      data-intro={introKlarRef.current ? undefined : "laddar"}
      data-redigerar={redigerar ? "1" : undefined}
    >
      <InlasningsVy onFasAndring={hanteraIntroFas} />
      <Toppmeny navTema={navTemaRef.current} />

      <main id="ap-main">
        {/* ==================================================================
            HERO — Sticky 1.9×100svh med 0-repaint GPU-ramlister & vänstertext
            ================================================================== */}
        <section className="ap-hero" id="top">
          <div ref={heroStageRef} className="ap-hero-stage">
            <div className="ap-hero-stick">
              <div className="ap-hero-media">
                <img
                  src="/images/start/viking-hero-poster.jpg"
                  alt="Realistisk nordisk viking i behornad hjälm, päls och solglasögon mot blå bergshimmel"
                  fetchPriority="high"
                  decoding="async"
                  className="ap-hero-poster"
                />
                {videoTillganglig && (
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    poster="/images/start/viking-hero-poster.jpg"
                    aria-label="Kortvideo på en viking i solglasögon som lugnt vrider huvudet i nordiskt bergsljus"
                    onError={() => setVideoTillganglig(false)}
                    className="ap-hero-video"
                  >
                    <source src="/videos/viking-hero.mp4" type="video/mp4" />
                  </video>
                )}
              </div>

              {/* 4 solida papperslister som ramar in hero-ytan med ren GPU-translate3d */}
              <div ref={ramToppRef} className="ap-ram ap-ram--topp" aria-hidden="true" />
              <div ref={ramBottenRef} className="ap-ram ap-ram--botten" aria-hidden="true" />
              <div ref={ramVansterRef} className="ap-ram ap-ram--vanster" aria-hidden="true" />
              <div ref={ramHogerRef} className="ap-ram ap-ram--hoger" aria-hidden="true" />

              {/* Vänsterställd monumental typografi */}
              <div ref={heroCopyRef} className="ap-hero-copy">
                <h1 className="display ap-hero-h1" aria-label="Fornsvenska">
                  <span className="ap-hero-ln">
                    <span className="ap-mask">
                      <span style={{ animationDelay: "0.08s" }}>FORN-</span>
                    </span>
                  </span>
                  <span className="ap-hero-ln">
                    <span className="ap-mask">
                      <span style={{ animationDelay: "0.2s" }}>SVENSKA</span>
                    </span>
                  </span>
                </h1>
              </div>

              {/* Nederkant i Hero: Skroll-indikator till vänster */}
              <div ref={heroFootRef} className="ap-hero-foot ap-fade" style={{ animationDelay: "0.45s" }}>
                <a href="#samlingar" className="ap-hero-go">
                  <i aria-hidden="true">↓</i>
                  <span>Skrolla</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================
            SIDLÄNKAR / KNAPPAR
            ================================================================== */}
        <section className="ap-samlingar-sektion" id="samlingar">
          <div className="ap-wrap">
            <div className="ap-grid-8 ap-obs">
              {SAMLINGAR_GRID.map((kort) => (
                <Link key={kort.nr} href={kort.href} prefetch={false} className="ap-cell">
                  <div className="ap-cell-topp">
                    <span className="ap-micro ap-cell-nr">{kort.nr}</span>
                    <span className="ap-cell-pil" aria-hidden="true">→</span>
                  </div>
                  <h2
                    className={`display ap-cell-titel ${kort.kursiv ? "ap-acc" : "ap-caps"}`}
                  >
                    {kort.titel}
                  </h2>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {children}
      </main>

      {/* ==================================================================
          SIDFOT (.apf på APRÈS) — Direkt ordbokssök, 12-spaltsgrid & jätteordmärke
          ================================================================== */}
      <div className="ap-footer">
        <div className="ap-obs">
          <h2 className="display ap-footer-hd">
            <MaskRubrik
              delar={[
                { ord: "Slå" },
                { ord: "upp" },
                { ord: "i" },
                { ord: "ordboken.", kursiv: true },
              ]}
            />
          </h2>
        </div>

        <div className="ap-footer-grid ap-obs">
          <div className="ap-f-c1">
            <Link href="/ordbok" prefetch={false} className="display ap-footer-big">
              <span>Öppna Söderwalls ordbok</span>
              <i aria-hidden="true">→</i>
            </Link>

            <form
              onSubmit={skickaOrdbokSok}
              className="ap-footer-sok"
              role="search"
              aria-label="Snabbsök i Söderwalls ordbok"
            >
              <label htmlFor="ap-fot-sok" className="sr-only">
                Sök ord i Söderwalls ordbok
              </label>
              <input
                id="ap-fot-sok"
                ref={sokInputRef}
                type="search"
                value={sokOrd}
                onChange={(e) => setSokOrd(e.target.value)}
                placeholder="Sök ord, t.ex. lagh, konunger, þing..."
              />
              <div className="ap-footer-tecken">
                {SNABBTECKEN.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setSokOrd((p) => p + t);
                      sokInputRef.current?.focus();
                    }}
                    title={`Infoga ${t}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <button type="submit" className="ap-micro ap-footer-sokknapp">
                Sök →
              </button>
            </form>
          </div>

          <div className="ap-f-c2">
            <span className="ap-micro">Avdelningar</span>
            <Link href="/grammatik" prefetch={false} className="ap-f-lank">Grammatik</Link>
            <Link href="/texter" prefetch={false} className="ap-f-lank">Texter</Link>
            <Link href="/ordbok" prefetch={false} className="ap-f-lank">Ordbok</Link>
            <Link href="/runor" prefetch={false} className="ap-f-lank">Runor</Link>
            <Link href="/resurser" prefetch={false} className="ap-f-lank">Resursbibliotek</Link>
          </div>

          <div className="ap-f-c3">
            <span className="ap-micro">Ingångar</span>
            <Link href="/grammatik/introduktion/vad-ar-fornsvenska" prefetch={false} className="ap-f-lank">
              Vad är fornsvenska?
            </Link>
            <Link href="/texter/lagar/aldre-vastgotalagen/kristnu-balker-i" prefetch={false} className="ap-f-lank">
              Äldre Västgötalagen
            </Link>
            <Link href="/texter/lagar/upplandslagen/foretalet" prefetch={false} className="ap-f-lank">
              Upplandslagen
            </Link>
            <Link href="/runor/og-136" prefetch={false} className="ap-f-lank">
              Rökstenen (Ög 136)
            </Link>
          </div>

          <div className="ap-f-c4">
            <span className="ap-micro">Källor</span>
            <Link href="/resurser" prefetch={false} className="ap-f-lank">Källförteckning</Link>
            <Link href="/grammatik/ortografi" prefetch={false} className="ap-f-lank">Ortografi &amp; läsning</Link>
          </div>
        </div>

        <div className="display ap-footer-giant" aria-hidden="true">
          FORNSVENSK<span className="ap-giant-acc">A</span>
        </div>
      </div>
      <Sidfot />
    </div>
  );
}

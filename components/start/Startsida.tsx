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

/** Sätt till true när public/videos/viking-hero.mp4 har lagts på plats (slipper 404 + omrendering). */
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

  // Gränssnittstillstånd
  const [introFas, setIntroFas] = useState<IntroFas>("laddar");
  const [navTema, setNavTema] = useState<"media" | "light">("media");
  const [videoTillganglig, setVideoTillganglig] = useState(HAR_HERO_VIDEO);
  const [sokOrd, setSokOrd] = useState("");

  // DOM-referenser för GPU-accelererad skrollfysik
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const heroMediaRef = useRef<HTMLDivElement | null>(null);
  const heroInnerRef = useRef<HTMLDivElement | null>(null);
  const heroPosterRef = useRef<HTMLImageElement | null>(null);
  const heroCopyRef = useRef<HTMLDivElement | null>(null);
  const heroFootRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const sokInputRef = useRef<HTMLInputElement | null>(null);
  const navTemaRef = useRef<"media" | "light">("media");

  const hanteraIntroFas = useCallback((fas: IntroFas) => {
    setIntroFas(fas);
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
   * GPU-optimerad skrollinramning av hero, direkt synkad med Lenis animationsframe:
   * - Använder 100 % GPU-kompositerad scale3d/translate3d + mot-skalad inre bild
   *   istället för clip-path: inset(... round ...), så att varje bildruta kostar 0 ms i CPU-paint.
   * - Pausar bakgrundens subtila zoom-andning automatiskt medan besökaren skrollar.
   */
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const uppdatera = () => {
      const stage = heroStageRef.current;
      if (!stage) return;

      const vh = window.innerHeight || 1;
      const vw = window.innerWidth || 1;
      const rect = stage.getBoundingClientRect();
      const travel = Math.max(1, rect.height - vh);
      const o = reduced || redigerar ? 0 : clamp01(-rect.top / travel);
      const s = o < 0.5 ? 2 * o * o : 1 - Math.pow(-2 * o + 2, 2) / 2;

      const padX = s * (vw < 810 ? 18 : 32);
      const padTop = s * 74;
      const padBot = s * (vw < 810 ? 24 : 36);

      const sx = Math.max(0.5, (vw - 2 * padX) / vw);
      const sy = Math.max(0.5, (vh - padTop - padBot) / vh);
      const ty = (padTop - padBot) * 0.5;

      if (heroMediaRef.current) {
        if (s <= 0.0005) {
          heroMediaRef.current.style.transform = "translate3d(0, 0, 0) scale3d(1, 1, 1)";
          heroMediaRef.current.style.borderRadius = "0px";
        } else {
          const r = s * 8;
          heroMediaRef.current.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0) scale3d(${sx.toFixed(5)}, ${sy.toFixed(5)}, 1)`;
          heroMediaRef.current.style.borderRadius = `${(r / sx).toFixed(2)}px / ${(r / sy).toFixed(2)}px`;
        }
      }

      if (heroInnerRef.current) {
        if (s <= 0.0005) {
          heroInnerRef.current.style.transform = "translate3d(0, 0, 0) scale3d(1, 1, 1)";
        } else {
          heroInnerRef.current.style.transform = `translate3d(0, ${(-ty / sy).toFixed(2)}px, 0) scale3d(${(1 / sx).toFixed(5)}, ${(1 / sy).toFixed(5)}, 1)`;
        }
      }

      // Pausa den långsamma bildandningen under pågående skroll för ren GPU-komposition
      if (heroPosterRef.current) {
        heroPosterRef.current.dataset.skrollar = s > 0.004 ? "1" : "0";
      }

      if (heroCopyRef.current) {
        heroCopyRef.current.style.transform = `translate3d(0, calc(-50% - ${(s * 60).toFixed(1)}px), 0)`;
        heroCopyRef.current.style.opacity = String(
          (1 - clamp01((o - 0.32) / 0.36)).toFixed(3)
        );
      }

      if (heroFootRef.current) {
        heroFootRef.current.style.opacity = String(
          (1 - clamp01(o / 0.24)).toFixed(3)
        );
        heroFootRef.current.style.pointerEvents = o > 0.2 ? "none" : "";
      }

      const skaVaraLjus = (rect.top < -vh * 0.24 && s > 0.28) || rect.bottom < 68;
      const nastaTema = skaVaraLjus ? "light" : "media";
      if (navTemaRef.current !== nastaTema) {
        navTemaRef.current = nastaTema;
        setNavTema(nastaTema);
      }

      // Pausa/spela video automatiskt utanför vy
      const vid = videoRef.current;
      if (vid && videoTillganglig) {
        const synlig = rect.bottom > 0 && rect.top < vh;
        if (synlig && vid.paused) vid.play().catch(() => {});
        if (!synlig && !vid.paused) vid.pause();
      }
    };

    uppdatera();
    const avprenumerera = prenumereraPaSkroll(uppdatera);
    window.addEventListener("resize", uppdatera);
    return () => {
      avprenumerera();
      window.removeEventListener("resize", uppdatera);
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
      data-intro={introFas}
      data-redigerar={redigerar ? "1" : undefined}
    >
      <InlasningsVy onFasAndring={hanteraIntroFas} />
      <Toppmeny navTema={navTema} />

      <main id="ap-main">
        {/* ==================================================================
            HERO — Sticky 1.9×100svh med GPU-skroll-inset, kortvideo & vänstertext
            ================================================================== */}
        <section className="ap-hero" id="top">
          <div ref={heroStageRef} className="ap-hero-stage">
            <div className="ap-hero-stick">
              <div ref={heroMediaRef} className="ap-hero-media">
                <div ref={heroInnerRef} className="ap-hero-media-inre">
                  <img
                    ref={heroPosterRef}
                    src="/images/start/viking-hero-poster.jpg"
                    alt="Realistisk nordisk viking i behornad hjälm, päls och solglasögon mot blå bergshimmel"
                    fetchPriority="high"
                    decoding="async"
                    className={`ap-hero-poster ${!videoTillganglig ? "ap-hero-poster--levande" : ""}`}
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
              </div>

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
                <Link key={kort.nr} href={kort.href} className="ap-cell">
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
            <Link href="/ordbok" className="display ap-footer-big">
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
            <Link href="/grammatik" className="ap-f-lank">Grammatik</Link>
            <Link href="/texter" className="ap-f-lank">Texter</Link>
            <Link href="/ordbok" className="ap-f-lank">Ordbok</Link>
            <Link href="/runor" className="ap-f-lank">Runor</Link>
            <Link href="/resurser" className="ap-f-lank">Resursbibliotek</Link>
          </div>

          <div className="ap-f-c3">
            <span className="ap-micro">Ingångar</span>
            <Link href="/grammatik/introduktion/vad-ar-fornsvenska" className="ap-f-lank">
              Vad är fornsvenska?
            </Link>
            <Link href="/texter/lagar/aldre-vastgotalagen/kristnu-balker-i" className="ap-f-lank">
              Äldre Västgötalagen
            </Link>
            <Link href="/texter/lagar/upplandslagen/foretalet" className="ap-f-lank">
              Upplandslagen
            </Link>
            <Link href="/runor/og-136" className="ap-f-lank">
              Rökstenen (Ög 136)
            </Link>
          </div>

          <div className="ap-f-c4">
            <span className="ap-micro">Källor</span>
            <Link href="/resurser" className="ap-f-lank">Källförteckning</Link>
            <Link href="/grammatik/ortografi" className="ap-f-lank">Ortografi &amp; läsning</Link>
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

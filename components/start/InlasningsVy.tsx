"use client";

import { useEffect, useState } from "react";
import Mark from "@/components/Mark";
import { sattLenisLas } from "@/components/LenisScroll";

export type IntroFas = "laddar" | "lyfter" | "klar";

/**
 * Modulnivå-flagga: visar inläsningsridån vid första besöket (och vid sidomladdning),
 * men hoppar över den direkt när besökaren navigerar runt mellan undersidor och
 * klickar sig tillbaka till startsidan i samma SPA-session.
 */
let harVisatIntroISpa = false;

function foravkodaBild(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.src = src;

    const klar = () => resolve();
    if (typeof img.decode === "function") {
      img.decode().then(klar).catch(klar);
    } else {
      img.onload = klar;
      img.onerror = klar;
    }
  });
}

export default function InlasningsVy({
  onFasAndring,
}: {
  onFasAndring: (fas: IntroFas) => void;
}) {
  const [aktiv, setAktiv] = useState(() => !harVisatIntroISpa);
  const [lyfter, setLyfter] = useState(false);
  const [procent, setProcent] = useState(0);

  useEffect(() => {
    if (harVisatIntroISpa) {
      onFasAndring("klar");
      setAktiv(false);
      return;
    }

    // Respektera minskad rörelse direkt utan konstgjord väntan
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      harVisatIntroISpa = true;
      onFasAndring("klar");
      setAktiv(false);
      return;
    }

    let avbruten = false;
    let raf = 0;
    let lyftTimer: ReturnType<typeof setTimeout> | null = null;
    let klarTimer: ReturnType<typeof setTimeout> | null = null;

    // Lås skroll under den korta förinläsningen
    sattLenisLas(true);
    document.documentElement.style.overflow = "hidden";

    // Spåra verklig inläsnings- och GPU-avkodningsstatus (0..1)
    let verkligFramsteg = 0.12;
    let allaResurserRedo = false;

    const stegKlar = (vikt: number) => {
      verkligFramsteg = Math.min(1, verkligFramsteg + vikt);
    };

    // 1. Vänta in webbtypsnitt (Newsreader & IBM Plex Sans)
    const typsnittLaddade =
      typeof document.fonts?.ready?.then === "function"
        ? document.fonts.ready.then(() => stegKlar(0.28)).catch(() => stegKlar(0.28))
        : Promise.resolve(stegKlar(0.28));

    // 2. Föravkoda hero-porträttet direkt till GPU-minnet
    const heroAvkodad = foravkodaBild("/images/start/viking-hero-poster.jpg").then(() =>
      stegKlar(0.4)
    );

    // 3. Föravkoda korn-texturen och eventuell synlig runstensplansch i DOM
    const runstensSrc =
      document.querySelector<HTMLImageElement>(".mini-plansch img")?.currentSrc ||
      document.querySelector<HTMLImageElement>(".mini-plansch img")?.getAttribute("src") ||
      "";
    const extraBilder = Promise.all([
      foravkodaBild("/images/bok-korn.png"),
      runstensSrc ? foravkodaBild(runstensSrc) : Promise.resolve(),
    ]).then(() => stegKlar(0.2));

    // Hårt säkerhetstak (1 350 ms) så att långsamma nät aldrig låser besökaren
    const maxTak = new Promise<void>((resolve) => {
      setTimeout(resolve, 1350);
    });

    Promise.race([Promise.all([typsnittLaddade, heroAvkodad, extraBilder]), maxTak]).then(
      () => {
        allaResurserRedo = true;
        verkligFramsteg = 1;
      }
    );

    // Mjuk animerad 0–100 %-räknare utan hopp (minst ~680 ms för lugn läsbarhet)
    const t0 = performance.now();
    const minTidMs = 680;
    let visatVarde = 0;

    const uppdateraRaknare = (nu: number) => {
      if (avbruten) return;
      const tidAndel = Math.min(1, (nu - t0) / minTidMs);
      // Tillåt räknaren att glida mjukt mot verklig inläsningsnivå, och nå 100 först när både resurser & minTid är klara
      const tak = allaResurserRedo
        ? tidAndel * 100
        : Math.min(verkligFramsteg * 100, 92, tidAndel * 94);

      visatVarde += (tak - visatVarde) * (allaResurserRedo ? 0.28 : 0.14);
      if (allaResurserRedo && tidAndel >= 1 && visatVarde > 98.6) {
        visatVarde = 100;
      }

      const avrundat = Math.min(100, Math.round(visatVarde));
      setProcent(avrundat);

      if (avrundat >= 100 && allaResurserRedo && tidAndel >= 1) {
        harVisatIntroISpa = true;
        // Kort stann på 100 % (70 ms) innan APRÈS-ridån lyfter
        lyftTimer = setTimeout(() => {
          if (avbruten) return;
          document.documentElement.style.overflow = "";
          sattLenisLas(false);
          setLyfter(true);
          onFasAndring("lyfter");

          klarTimer = setTimeout(() => {
            if (avbruten) return;
            onFasAndring("klar");
            setAktiv(false);
          }, 860);
        }, 70);
        return;
      }

      raf = requestAnimationFrame(uppdateraRaknare);
    };

    raf = requestAnimationFrame(uppdateraRaknare);

    return () => {
      avbruten = true;
      if (raf) cancelAnimationFrame(raf);
      if (lyftTimer) clearTimeout(lyftTimer);
      if (klarTimer) clearTimeout(klarTimer);
      document.documentElement.style.overflow = "";
      sattLenisLas(false);
    };
  }, [onFasAndring]);

  if (!aktiv) return null;

  return (
    <>
      <noscript>
        <style>{`.ap-inlasning{display:none!important}.startsida.ap-rot[data-intro="laddar"] .ap-mask>span,.startsida.ap-rot[data-intro="laddar"] .ap-fade,.startsida.ap-rot[data-intro="laddar"] .ap-hero-poster{animation-play-state:running!important}`}</style>
      </noscript>
      <div
        className={`ap-inlasning ${lyfter ? "ap-inlasning--lyfter" : ""}`}
        aria-hidden={lyfter ? "true" : undefined}
      >
        <div className="ap-inlasning-topp">
          <div className="ap-inlasning-brand">
            <Mark />
            <span className="display ap-brand-ord">FORNSVENSKA</span>
          </div>
        </div>

        <div className="ap-inlasning-mitt">
          <div
            className="display ap-inlasning-procent"
            role="status"
            aria-live="polite"
            aria-label={`Laddar in sidan: ${procent} procent`}
          >
            <span>{procent}</span>
            <span className="ap-inlasning-tecken">%</span>
          </div>
        </div>

        <div className="ap-inlasning-botten">
          <div className="ap-inlasning-info ap-micro">
            <span>Förbereder källarkiv &amp; typografi</span>
            <span>{procent}%</span>
          </div>
          <div className="ap-inlasning-bana" aria-hidden="true">
            <div
              className="ap-inlasning-fyll"
              style={{ transform: `scaleX(${procent / 100})` }}
            />
          </div>
        </div>
      </div>
    </>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Mark from "@/components/Mark";
import BokmarkenTrigger from "@/components/ordbok/BokmarkenTrigger";

import NavigationContent, { NAV_ITEMS } from "../NavigationContent";

export default function Toppmeny({ navTema, active }: { active?: string; navTema: "media" | "light" }) {
  const [menyOppen, setMenyOppen] = useState(false);

  // Stäng mobilmeny på Escape
  useEffect(() => {
    if (!menyOppen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenyOppen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menyOppen]);

  return (
    <>
      <NavigationContent
        navTema={navTema}
        active={active}
        LinkComponent={Link}
        bookmarkControl={<BokmarkenTrigger visaNoll={false} label="Ordlista" />}
        menuControl={
          <button
            type="button"
            className="ap-meny-knapp"
            aria-expanded={menyOppen}
            aria-controls="ap-mobil-drawer"
            onClick={() => setMenyOppen(true)}
          >
            <span>Meny</span>
            <i aria-hidden="true" />
          </button>
        }
      />

      {/* Fullskärms mobilmeny (.apm på APRÈS med bildreveal + radanimation) */}
      {menyOppen && (
        <div
          id="ap-mobil-drawer"
          className="ap-mobil"
          role="dialog"
          aria-modal="true"
          aria-label="Navigeringsmeny"
        >
          <div className="ap-mobil-topp">
            <Link
              href="/"
              className="ap-brand"
              onClick={() => setMenyOppen(false)}
            >
              <Mark />
              <span className="display ap-brand-ord">FORNSVENSKA</span>
            </Link>
            <button
              type="button"
              autoFocus
              className="ap-mobil-stang"
              onClick={() => setMenyOppen(false)}
            >
              <span>Stäng</span>
              <i aria-hidden="true" />
            </button>
          </div>

          <div className="ap-mobil-bild">
            <img
              src="/images/start/viking-hero-poster.jpg"
              alt="Nordisk viking i solglasögon mot snöklädda berg"
            />
            <span className="ap-mobil-tagg">
              <span className="rune">ᚠᚢᚦᚮᚱᚴ</span> · Ca 800–1526
            </span>
          </div>

          <nav className="ap-mobil-nav" aria-label="Mobilnavigering">
            {NAV_ITEMS.map(
              (item, idx) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active === item.href ? "page" : undefined}
                  style={{ animationDelay: `${0.05 * idx}s` }}
                  onClick={() => setMenyOppen(false)}
                >
                  <span className="ap-mobil-nr">0{idx + 1}</span>
                  <span className="display ap-mobil-titel">{item.label}</span>
                  <span className="ap-mobil-pil">
                    <span aria-hidden="true">→</span>
                  </span>
                </Link>
              )
            )}
          </nav>

          <Link
            href="/ordbok"
            className="ap-mobil-cta"
            onClick={() => setMenyOppen(false)}
          >
            <span className="ap-mobil-prick" aria-hidden="true" />
            <span>Öppna Söderwalls ordbok</span>
          </Link>
        </div>
      )}
    </>
  );
}

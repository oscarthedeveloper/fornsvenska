import React, { type ElementType, type ReactNode } from "react";
import Mark from "./Mark";

export const NAV_ITEMS = [
  { label: "Grammatik", href: "/grammatik" },
  { label: "Texter", href: "/texter" },
  { label: "Ordbok", href: "/ordbok" },
  { label: "Runor", href: "/runor" },
  { label: "Resurser", href: "/resurser" },
];

// Samma sidhuvud i Next och i ordbokens fristående HTML utan JavaScript.
export default function NavigationContent({
  active, homeOrigin = "", LinkComponent: Link = "a", bookmarkControl,
  menuControl, navTema = "light",
}: {
  active?: string;
  homeOrigin?: string;
  LinkComponent?: ElementType;
  bookmarkControl?: ReactNode;
  menuControl?: ReactNode;
  navTema?: "light" | "media";
}) {
  return (
    <>
      <a href="#ap-main" className="ap-skip">
        Hoppa till huvudinnehåll
      </a>

      {/* ==================================================================
          TOPPNAVIGERING — Adaptiv APRÈS-bar (transparent över hero -> frostad)
          ================================================================== */}
      <header
        className={`ap-nav ${navTema === "light" ? "ap-nav--light" : "ap-nav--media"}`}
      >
        <div className="ap-nav-bar">
          <Link href={homeOrigin + "/"} className="ap-brand" aria-label="Fornsvenska.se — Startsida">
            <Mark />
            <span className="display ap-brand-ord">FORNSVENSKA</span>
          </Link>

          <nav aria-label="Huvudnavigering" className="ap-nav-mitt">
            <ul>
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link href={homeOrigin + item.href} aria-current={active === item.href ? "page" : undefined} className="ap-nav-lank">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ap-nav-hoger">
            <div className="ap-nav-bokmarken">
              {bookmarkControl}
            </div>
            <Link href={homeOrigin + "/ordbok"} className="ap-nav-cta">
              <span className="ap-puls-prick" aria-hidden="true" />
              <span>Slå i ordboken</span>
            </Link>
            {menuControl ?? (
              <details className="ap-statiskt">
                <summary className="ap-meny-knapp">Meny<i aria-hidden="true" /></summary>
                <nav aria-label="Mobilnavigering">
                  {NAV_ITEMS.map(item => (
                    <a key={item.href} href={homeOrigin + item.href}
                      aria-current={active === item.href ? "page" : undefined}>
                      {item.label}
                    </a>
                  ))}
                </nav>
              </details>
            )}
          </div>
        </div>
      </header>
    </>
  );
}

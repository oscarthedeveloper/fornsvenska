"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

/**
 * Global mjuk skrollning med Lenis.js.
 *
 * - Respekterar användarens inställning för minskad rörelse (prefers-reduced-motion).
 * - Släpper igenom inre skrollpaneler (allowNestedScroll), kartor (.leaflet-container),
 *   modaler/menyer och element märkta med data-lenis-prevent.
 * - Hanterar ankarlänkar (#...) mjukt med kompensation för den fasta toppmenyn.
 * - Nollställer Lenis skrollposition vid sidbyte i Next.js App Router.
 */
export default function LenisScroll() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const prevPathRef = useRef<string>(pathname);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let instance: Lenis | null = null;

    const startLenis = () => {
      if (mediaQuery.matches || instance) return;

      instance = new Lenis({
        autoRaf: true,
        autoToggle: true,
        allowNestedScroll: true,
        smoothWheel: true,
        lerp: 0.1,
        anchors: {
          offset: -74,
        },
        prevent: (node) =>
          Boolean(
            node.closest?.(
              ".leaflet-container, .ap-mobil, [role='dialog'], [aria-modal='true'], [data-lenis-prevent]"
            )
          ),
      });

      lenisRef.current = instance;
    };

    const stopLenis = () => {
      if (!instance) return;
      instance.destroy();
      instance = null;
      lenisRef.current = null;
    };

    const onMotionChange = () => {
      if (mediaQuery.matches) {
        stopLenis();
      } else {
        startLenis();
      }
    };

    startLenis();
    mediaQuery.addEventListener("change", onMotionChange);

    return () => {
      mediaQuery.removeEventListener("change", onMotionChange);
      stopLenis();
    };
  }, []);

  // Synkronisera Lenis vid klientsidig navigering mellan rutter i Next.js
  useEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    const lenis = lenisRef.current;
    if (!lenis) return;

    if (!window.location.hash) {
      lenis.scrollTo(0, { immediate: true, force: true });
    }
    requestAnimationFrame(() => {
      lenis.resize();
    });
  }, [pathname]);

  return null;
}

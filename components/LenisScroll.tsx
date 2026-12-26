"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type Lenis from "lenis";

/**
 * Global mjuk skrollning med Lenis.js.
 *
 * Laddas dynamiskt på klientsidan i useEffect så att Next.js SSR-server
 * aldrig försöker ladda ESM-paketet via serverns vendor-chunks.
 */
export default function LenisScroll() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const prevPathRef = useRef<string>(pathname);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let instance: Lenis | null = null;
    let disposed = false;

    const startLenis = async () => {
      if (mediaQuery.matches || instance || disposed) return;

      const { default: LenisCtor } = await import("lenis");
      if (disposed || mediaQuery.matches || instance) return;

      instance = new LenisCtor({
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
        void startLenis();
      }
    };

    void startLenis();
    mediaQuery.addEventListener("change", onMotionChange);

    return () => {
      disposed = true;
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

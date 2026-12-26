"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type Lenis from "lenis";

type SkrollLyssnare = () => void;

let aktivLenis: Lenis | null = null;
let lenisLas = false;
const lyssnare = new Set<SkrollLyssnare>();

/**
 * Prenumerera på skroll-uppdateringar i exakt samma animationsframe som Lenis.
 * Faller automatiskt tillbaka på passivt window-scroll om Lenis är avstängt
 * (t.ex. vid prefers-reduced-motion).
 */
export function prenumereraPaSkroll(fn: SkrollLyssnare): () => void {
  lyssnare.add(fn);

  const onNativeScroll = () => {
    if (!aktivLenis) fn();
  };
  window.addEventListener("scroll", onNativeScroll, { passive: true });

  return () => {
    lyssnare.delete(fn);
    window.removeEventListener("scroll", onNativeScroll);
  };
}

/** Låser/öppnar skroll under den inledande inläsningsridån. */
export function sattLenisLas(last: boolean) {
  lenisLas = last;
  if (!aktivLenis) return;
  if (last) {
    aktivLenis.stop();
  } else {
    aktivLenis.start();
    aktivLenis.resize();
  }
}

export default function LenisScroll() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const prevPathRef = useRef<string>(pathname);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let instance: Lenis | null = null;
    let disposed = false;

    const meddelaLyssnare = () => {
      lyssnare.forEach((fn) => fn());
    };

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

      instance.on("scroll", meddelaLyssnare);
      lenisRef.current = instance;
      aktivLenis = instance;

      if (lenisLas) {
        instance.stop();
      }
    };

    const stopLenis = () => {
      if (!instance) return;
      instance.destroy();
      instance = null;
      lenisRef.current = null;
      aktivLenis = null;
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

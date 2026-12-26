"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type Lenis from "lenis";

type SkrollLyssnare = (scrollY: number) => void;

let aktivLenis: Lenis | null = null;
let lenisLas = false;
const lyssnare = new Set<SkrollLyssnare>();

const PREVENT_SELEKTOR =
  ".leaflet-container, .ap-mobil, [role='dialog'], [aria-modal='true'], [data-lenis-prevent], .doc-sidebar, .bokrum-filter, .bokkort, .ordbok-lista";

let planeradNativeRaf = 0;

function meddelaAlla(y: number) {
  lyssnare.forEach((fn) => fn(y));
}

function vidPassivNativeScroll() {
  // Om Lenis just nu själv driver en mjuk mushjuls- eller ankar-animering
  // skickar Lenis redan sin egen rAF-uppdatering i exakt samma bildruta.
  if (aktivLenis && aktivLenis.isScrolling === "smooth") return;
  if (planeradNativeRaf) return;
  planeradNativeRaf = requestAnimationFrame(() => {
    planeradNativeRaf = 0;
    meddelaAlla(window.scrollY || 0);
  });
}

/**
 * Prenumerera på skroll-uppdateringar koalescerade till högst 1 anrop per bildruta (rAF),
 * med skrollpositionen direkt som ett flyttal (noll DOM-läsningar i lyssnaren).
 */
export function prenumereraPaSkroll(fn: SkrollLyssnare): () => void {
  if (lyssnare.size === 0 && typeof window !== "undefined") {
    window.addEventListener("scroll", vidPassivNativeScroll, { passive: true });
  }
  lyssnare.add(fn);

  return () => {
    lyssnare.delete(fn);
    if (lyssnare.size === 0 && typeof window !== "undefined") {
      window.removeEventListener("scroll", vidPassivNativeScroll);
      if (planeradNativeRaf) {
        cancelAnimationFrame(planeradNativeRaf);
        planeradNativeRaf = 0;
      }
    }
  };
}

/** Låser/öppnar skroll under den inledande inläsningsridån. */
export function sattLenisLas(last: boolean) {
  lenisLas = last;
  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("lenis-stopped", last);
  }
  if (!aktivLenis) return;
  if (last) {
    aktivLenis.stop();
  } else {
    aktivLenis.start();
    aktivLenis.resize();
  }
}

/**
 * Avgör om ett WheelEvent kommer från en högupplöst styrplatta / Magic Mouse (som redan har
 * 120 Hz hårdvaruinerti i macOS kompositörstråd) eller ett stegat fysiskt mushjul.
 */
function arStyrplattaEllerMagicMouse(e: WheelEvent, dtMs: number): boolean {
  // Linje- eller sidläge (Firefox fysiskt mushjul) är alltid stegat mushjul
  if (e.deltaMode !== 0) return false;
  // Horisontell komponent eller decimalt pixeltal kommer från styrplatta / Magic Mouse
  if (e.deltaX !== 0 || !Number.isInteger(e.deltaY)) return true;
  // Små pixelsteg (< 40 px) eller tät ström (< 22 ms mellan events) är styrplatta
  if (Math.abs(e.deltaY) < 40 || dtMs < 22) return true;

  // I Chromium/WebKit på macOS har styrplattor wheelDeltaY som ej är jämna multiplar av 120
  const wd = (e as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY;
  if (typeof wd === "number" && (Math.abs(wd) < 120 || wd % 120 !== 0)) {
    return true;
  }

  return false;
}

export default function LenisScroll() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const prevPathRef = useRef<string>(pathname);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let instance: Lenis | null = null;
    let disposed = false;
    let aktivMushjulLyssnare = false;
    let senasteWheelTid = 0;
    let stegadeTickIRad = 0;

    const meddelaFranLenis = (e: Lenis) => {
      if (e.isScrolling === "smooth") {
        meddelaAlla(e.scroll);
      }
    };

    const inreSkrollBehallare = (target: EventTarget | null): boolean => {
      return target instanceof Element && Boolean(target.closest(PREVENT_SELEKTOR));
    };

    // Aktiv icke-passiv lyssnare ENDAST när ett fysiskt stegat mushjul används
    const onStegatMushjul = (e: WheelEvent) => {
      if (!instance || e.ctrlKey) return;
      const nu = performance.now();
      const dt = nu - senasteWheelTid;
      senasteWheelTid = nu;

      // Om besökaren byter tillbaka till MacBook-styrplatta / Magic Mouse:
      // koppla loss icke-passiv wheel-lyssnare omedelbart så att 120 Hz GPU-kompositören tar över!
      if (arStyrplattaEllerMagicMouse(e, dt)) {
        stegadeTickIRad = 0;
        kopplaLossMushjul();
        instance.stop();
        instance.start();
        return;
      }

      if (lenisLas) {
        if (e.cancelable) e.preventDefault();
        return;
      }

      if (inreSkrollBehallare(e.target)) return;

      if (e.cancelable) e.preventDefault();
      const radHojd = 100 / 6;
      const mult =
        e.deltaMode === 1 ? radHojd : e.deltaMode === 2 ? window.innerHeight : 1;
      const delta = e.deltaY * mult;

      instance.scrollTo(instance.targetScroll + delta, {
        programmatic: false,
        lerp: 0.17,
      });
    };

    const kopplaInMushjul = () => {
      if (aktivMushjulLyssnare) return;
      aktivMushjulLyssnare = true;
      window.addEventListener("wheel", onStegatMushjul, { passive: false });
    };

    const kopplaLossMushjul = () => {
      if (!aktivMushjulLyssnare) return;
      aktivMushjulLyssnare = false;
      window.removeEventListener("wheel", onStegatMushjul);
    };

    // Passiv detektor: kostar 0 ms på kompositörstråden och blockerar ALDRIG styrplattan!
    const onPassivWheelDetektor = (e: WheelEvent) => {
      if (aktivMushjulLyssnare || !instance || e.ctrlKey) return;
      const nu = performance.now();
      const dt = nu - senasteWheelTid;
      senasteWheelTid = nu;

      if (arStyrplattaEllerMagicMouse(e, dt)) {
        stegadeTickIRad = 0;
        return;
      }

      stegadeTickIRad += 1;
      if (stegadeTickIRad >= 1 && !inreSkrollBehallare(e.target) && !lenisLas) {
        kopplaInMushjul();
      }
    };

    const startLenis = async () => {
      if (mediaQuery.matches || instance || disposed) return;

      const { default: LenisCtor } = await import("lenis");
      if (disposed || mediaQuery.matches || instance) return;

      instance = new LenisCtor({
        autoRaf: true,
        autoToggle: false,
        allowNestedScroll: false,
        smoothWheel: false,
        syncTouch: false,
        lerp: 0.17,
        wheelMultiplier: 1,
        anchors: {
          offset: -74,
        },
      });

      /**
       * KRITISK PRESTANDAOPTIMERING:
       * 1. Lenis VirtualScroll registrerar ovillkorligen { passive: false } på wheel & touch
       *    i sin konstruktor, vilket stänger av webbläsarens 120 Hz GPU-kompositörsskroll på macOS.
       *    Vi stänger av dessa blockerande lyssnare direkt så att styrplatta & pekskärm rullar i
       *    100 % hårdvaruaccelererad 120 Hz, medan stegade mushjul och #ankarlänkar får Lenis-glid.
       * 2. Vi tystar Lenis updateClassName() så att <html>.className inte skrivs om under skroll
       *    (förhindrar fullständiga Recalculate Style-pass över hela DOM-trädet).
       */
      (
        instance as unknown as {
          virtualScroll?: { destroy?: () => void };
          updateClassName?: () => void;
        }
      ).virtualScroll?.destroy?.();

      document.documentElement.classList.add("lenis");
      (instance as unknown as { updateClassName: () => void }).updateClassName =
        () => {};

      instance.on("scroll", meddelaFranLenis);
      window.addEventListener("wheel", onPassivWheelDetektor, { passive: true });

      lenisRef.current = instance;
      aktivLenis = instance;

      if (lenisLas) {
        document.documentElement.classList.add("lenis-stopped");
        instance.stop();
      }
    };

    const stopLenis = () => {
      kopplaLossMushjul();
      window.removeEventListener("wheel", onPassivWheelDetektor);
      if (!instance) return;
      instance.destroy();
      document.documentElement.classList.remove("lenis", "lenis-stopped");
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

  // Återställ skrollposition direkt vid sidbyte i App Router (utan påtvingad glidning från gammal botten)
  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      if (lenisRef.current && !window.location.hash) {
        lenisRef.current.scrollTo(0, { immediate: true, force: true });
      }
    }
  }, [pathname]);

  return null;
}

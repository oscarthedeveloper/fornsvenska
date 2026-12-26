"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { TYPER, TYPNAMN, TYPNAMN_FLERTAL, type Resurs, type Resurstyp } from "@/lib/resurstyper";
import Sidfot from "../Sidfot";
import Bokrygg from "./Bokrygg";

type Filter = Resurstyp | "allt";
type Props = {
  resurser: Resurs[];
  vald: Resurs | null;
  valj: (id: string | null) => void;
  visaKatalog: () => void;
  sok: string;
  setSok: (s: string) => void;
  filter: Filter;
  setFilter: (f: Filter) => void;
  children: ReactNode;
};

export default function Bokhylla({
  resurser, vald, valj, visaKatalog, sok, setSok, filter, setFilter, children,
}: Props) {
  const rad = useRef<HTMLDivElement>(null);
  const drag = useRef<{ start: number; vanster: number; flyttad: boolean } | null>(null);
  const kort = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [soker, setSoker] = useState(Boolean(sok));
  const [meny, setMeny] = useState(false);
  const filterknapp = useRef<HTMLButtonElement>(null);
  const [punkt, setPunkt] = useState<{ x: number; y: number; id: string } | null>(null);
  const [detaljer, setDetaljer] = useState(false);
  const valtId = vald?.id;

  function stang() {
    setMeny(false);
    valj(null);
    setPunkt(null);
    setDetaljer(false);
  }

  useEffect(() => {
    const lista = rad.current;
    if (!lista) return;
    function rulla(e: WheelEvent) {
      if (!lista || e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
      if (lista.scrollWidth <= lista.clientWidth) return;
      e.preventDefault();
      lista.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 16 : 1);
    }
    lista.addEventListener("wheel", rulla, { passive: false });
    return () => lista.removeEventListener("wheel", rulla);
  }, []);

  useEffect(() => {
    if (!valtId) return;
    const knapp = rad.current?.querySelector<HTMLButtonElement>('[aria-expanded="true"]');
    if (!knapp) return;
    // Direktlänkar till källor går direkt till den fullständiga posten.
    if (punkt?.id !== valtId) {
      knapp.scrollIntoView({ inline: "center", block: "nearest" });
      setDetaljer(true);
    }
    function placera() {
      const ruta = kort.current;
      if (!ruta || !knapp) return;
      const bok = knapp.getBoundingClientRect();
      if (bok.right <= 0 || bok.left >= innerWidth) {
        if (!dialog.current?.open) {
          valj(null);
          setPunkt(null);
        }
        return;
      }
      const x = bok.left + (punkt?.x ?? bok.width / 2);
      const y = bok.top + (punkt?.y ?? bok.height / 2);
      const vanster = x + 18 + ruta.offsetWidth <= innerWidth - 16 ? x + 18 : x - 18 - ruta.offsetWidth;
      ruta.style.left = Math.max(16, Math.min(vanster, innerWidth - ruta.offsetWidth - 16)) + "px";
      ruta.style.top = Math.max(74, Math.min(y - ruta.offsetHeight / 2, innerHeight - ruta.offsetHeight - 12)) + "px";
    }
    function tangent(e: KeyboardEvent) {
      if (e.key === "Escape" && !dialog.current?.open) {
        valj(null);
        setPunkt(null);
        knapp?.focus({ preventScroll: true });
      }
    }
    placera();
    const observer = new ResizeObserver(placera);
    if (kort.current) observer.observe(kort.current);
    const lista = rad.current;
    lista?.addEventListener("scroll", placera);
    window.addEventListener("resize", placera);
    window.addEventListener("keydown", tangent);
    return () => {
      observer.disconnect();
      lista?.removeEventListener("scroll", placera);
      window.removeEventListener("resize", placera);
      window.removeEventListener("keydown", tangent);
    };
  }, [valtId, punkt, valj]);

  useEffect(() => {
    if (detaljer && valtId) dialog.current?.showModal();
  }, [detaljer, valtId]);

  return (
    <div className="bokrum" onClick={stang}>
      <div className="bokrum-topp">
        <h1 className="display">Resursbibliotek</h1>
        <div className="bokrum-verktyg" onBlur={e => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setMeny(false);
        }}>
          <button type="button" aria-label="Sök i biblioteket" title="Sök i biblioteket"
            aria-expanded={soker} onClick={() => { if (soker) setSok(""); setSoker(!soker); }}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
          </button>
          <button type="button" ref={filterknapp} aria-label="Filtrera och visa katalog"
            aria-expanded={meny} title="Filtrera och visa katalog"
            onClick={e => { e.stopPropagation(); stang(); setMeny(!meny); }}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h6v18H3zM3 7h6M3 18h6M11 4l6-1 4 17-6 1zM12 8l6-1M14 18l6-1"/></svg>
          </button>
          {meny && (
            <div className="bokrum-filter" onKeyDown={e => {
              if (e.key === "Escape") {
                setMeny(false);
                filterknapp.current?.focus();
              }
            }}>
              {(["allt", ...TYPER] as Filter[]).map(f => (
                <button key={f} type="button" aria-pressed={filter === f}
                  onClick={() => { setFilter(f); filterknapp.current?.focus(); }}>
                  {f === "allt" ? "Allt" : TYPNAMN_FLERTAL[f]}
                </button>
              ))}
              <button type="button" onClick={visaKatalog}>Visa katalog →</button>
            </div>
          )}
        </div>
      </div>
      {filter !== "allt" && (
        <button type="button" className="bokrum-urval" onClick={() => setFilter("allt")}>
          {TYPNAMN_FLERTAL[filter]} ×
        </button>
      )}
      {soker && (
        <div className="bokrum-sok">
          <input type="search" autoFocus aria-label="Sök i biblioteket" placeholder="Titel, författare, ämne, käll-ID"
            value={sok} onChange={(e) => { stang(); setSok(e.target.value); }} />
        </div>
      )}
      <div ref={rad} className="bokrad" data-vald={vald ? "ja" : undefined}
        onPointerDown={e => {
          drag.current = e.pointerType === "mouse" && e.button === 0
            ? { start: e.clientX, vanster: e.currentTarget.scrollLeft, flyttad: false }
            : null;
        }}
        onPointerMove={e => {
          if (!drag.current || !e.buttons) return;
          const dx = drag.current.start - e.clientX;
          if (!drag.current.flyttad && Math.abs(dx) < 5) return;
          drag.current.flyttad = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.scrollLeft = drag.current.vanster + dx;
        }}
        onClickCapture={e => {
          if (e.detail && drag.current?.flyttad) e.stopPropagation();
          drag.current = null;
        }}
        onKeyDown={e => {
          if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
          const bok = (e.target as HTMLElement).closest(".bok");
          const nasta = e.key === "ArrowRight" ? bok?.nextElementSibling : bok?.previousElementSibling;
          if (nasta instanceof HTMLButtonElement) {
            e.preventDefault();
            stang();
            nasta.focus();
          }
        }}>
        {resurser.length === 0 && <p role="status">Inga resurser matchar din sökning. Prova ett annat sökord eller välj Allt.</p>}
        {resurser.map(r => (
          <button type="button" key={r.id} className="bok" aria-label={r.titel}
            aria-expanded={r.id === valtId} aria-controls={r.id === valtId ? "bokkort" : undefined}
            onClick={e => {
              e.stopPropagation();
              setMeny(false);
              if (r.id === valtId) return stang();
              const bok = e.currentTarget.getBoundingClientRect();
              setPunkt({ id: r.id, x: e.detail ? e.clientX - bok.left : bok.width / 2,
                y: e.detail ? e.clientY - bok.top : bok.height / 2 });
              valj(r.id);
            }}>
            <Bokrygg resurs={r} />
          </button>
        ))}
      </div>
      {vald && (
        <div ref={kort} id="bokkort" key={vald.id} className="bokkort" onClick={e => e.stopPropagation()}>
          <span>{TYPNAMN[vald.typ]}</span>
          <h2 className="display">{vald.titel}</h2>
          <dl>
            {vald.forfattare && <div><dt>Författare</dt><dd>{vald.forfattare}</dd></div>}
            {vald.ar && <div><dt>År</dt><dd>{vald.ar}</dd></div>}
          </dl>
          {vald.kalla && <p>{vald.kalla.id}</p>}
          <button type="button" autoFocus aria-haspopup="dialog" onClick={() => setDetaljer(true)}>Visa källuppgifter</button>
        </div>
      )}
      <dialog ref={dialog} aria-label="Katalogpost" className="bokpost"
        onClick={e => { e.stopPropagation(); if (e.target === e.currentTarget) dialog.current?.close(); }}
        onClose={() => setDetaljer(false)}>
        {detaljer && <div>
          <button type="button" className="micro" onClick={() => dialog.current?.close()}>Stäng ×</button>
          {children}
        </div>}
      </dialog>
      <div className="bokrum-pilar">
          {([-1, 1] as const).map(steg => (
            <button type="button" key={steg} aria-label={steg < 0 ? "Rulla åt vänster" : "Rulla åt höger"}
              onClick={() => rad.current?.scrollBy({ left: steg * innerWidth * .78,
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}>
              {steg < 0 ? "←" : "→"}
            </button>
          ))}
      </div>
      <Sidfot />
    </div>
  );
}

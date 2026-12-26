"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  TYPER,
  TYPNAMN_FLERTAL,
  type Bibliotek,
  type Resurs,
  type Resurstyp,
} from "@/lib/resurstyper";
import {
  flyttaHylla,
  flyttaResurs,
  skapaHylla,
  skapaResurs,
  sparaHylla,
  sparaResurs,
  taBortHylla,
  taBortResurs,
  type Svar,
} from "@/lib/resursActions";
import { useAdmin } from "@/components/admin/AdminContext";
import Knapp from "@/components/admin/Knapp";
import Sidfot from "../Sidfot";
import Toppmeny from "@/components/start/Toppmeny";
import Bokhylla from "./Bokhylla";
import Hylla from "./Hylla";
import ResursPanel from "./ResursPanel";

type Filter = Resurstyp | "allt";

/**
 * Resursbiblioteket i sin helhet.
 *
 * Tillståndet ligger här och sparas en kort stund efter senaste ändringen,
 * precis som i dokumentvyn — annars hade varje tangenttryckning blivit en
 * förfrågan. Strukturändringar (ny hylla, borttagen resurs) går i stället
 * direkt och hämtar om sidan, så att positionerna kommer från databasen.
 */
export default function ResursBibliotek({ initial }: { initial: Bibliotek }) {
  const router = useRouter();
  const { redigerar, setStatus, setFelmeddelande } = useAdmin();

  const [bibliotek, setBibliotek] = useState<Bibliotek>(initial);
  const [valdId, setValdId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("allt");
  const [katalog, setKatalog] = useState(false);
  const visaKatalog = katalog || redigerar;
  const [sok, setSok] = useState("");

  useEffect(() => setBibliotek(initial), [initial]);

  /* På smal skärm ligger panelen under hyllorna. Utan det här ser man inte
     att ett klick gjorde något alls. */
  const panel = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!visaKatalog || !valdId) return;
    if (window.matchMedia("(min-width: 1100px)").matches) return;
    panel.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [valdId, visaKatalog]);

  const vantande = useRef(
    new Map<string, { timer: ReturnType<typeof setTimeout> | null; delar: Record<string, unknown> }>()
  );

  const rapportera = useCallback(
    (svar: Svar) => {
      if (svar.ok) {
        setStatus("sparat");
        setFelmeddelande(null);
      } else {
        setStatus("fel");
        setFelmeddelande(svar.fel ?? "Okänt fel");
      }
    },
    [setStatus, setFelmeddelande]
  );

  /** Kör en strukturändring och hämtar om sidan när den gått igenom. */
  const kor = useCallback(
    async (uppgift: () => Promise<Svar>) => {
      setStatus("sparar");
      const svar = await uppgift();
      rapportera(svar);
      if (svar.ok) router.refresh();
      return svar;
    },
    [rapportera, router, setStatus]
  );

  /** Fördröjd sparning per post, med de ändrade fälten samlade. */
  const sparaSnart = useCallback(
    (nyckel: string, delar: Record<string, unknown>, spara: (d: Record<string, unknown>) => Promise<Svar>) => {
      const post = vantande.current.get(nyckel) ?? { timer: null, delar: {} };
      post.delar = { ...post.delar, ...delar };
      if (post.timer) clearTimeout(post.timer);
      post.timer = setTimeout(async () => {
        const attSpara = post.delar;
        vantande.current.delete(nyckel);
        setStatus("sparar");
        rapportera(await spara(attSpara));
      }, 700);
      vantande.current.set(nyckel, post);
    },
    [rapportera, setStatus]
  );

  useEffect(() => {
    const kvar = vantande.current;
    return () => {
      kvar.forEach((p) => p.timer && clearTimeout(p.timer));
    };
  }, []);

  /* ------------------------------------------------------------ ändringar */

  const andraResurs = (id: string, delar: Partial<Resurs>) => {
    setBibliotek((b) => ({
      ...b,
      hyllor: b.hyllor.map((h) => ({
        ...h,
        resurser: h.resurser.map((r) => (r.id === id ? { ...r, ...delar } : r)),
      })),
      skrifter: b.skrifter.map((r) => (r.id === id ? { ...r, ...delar } : r)),
    }));

    sparaSnart(`resurs:${id}`, delar as Record<string, unknown>, (d) =>
      sparaResurs(id, d as Partial<Resurs>)
    );
  };

  const andraHylla = (id: string, delar: { titel?: string; note?: string }) => {
    setBibliotek((b) => ({
      ...b,
      hyllor: b.hyllor.map((h) => (h.id === id ? { ...h, ...delar } : h)),
    }));

    sparaSnart(`hylla:${id}`, delar as Record<string, unknown>, (d) =>
      sparaHylla(id, d as { titel?: string; note?: string })
    );
  };

  /* ---------------------------------------------------------------- urval */

  const allaResurser = useMemo(
    () => bibliotek.hyllor.flatMap((h) => h.resurser),
    [bibliotek]
  );

  useEffect(() => {
    const valjFranLank = () => {
      const id = window.location.hash.replace(/^#/, "");
      if (id && allaResurser.some((r) => r.id === id)) {
        setSok("");
        setFilter("allt");
        setValdId(id);
      }
    };
    valjFranLank();
    window.addEventListener("hashchange", valjFranLank);
    return () => window.removeEventListener("hashchange", valjFranLank);
  }, [allaResurser]);

  const vald = allaResurser.find((r) => r.id === valdId) ?? null;

  const matchar = (r: Resurs) => {
    if (filter !== "allt" && r.typ !== filter) return false;
    if (!sok.trim()) return true;
    const termer = sok.toLowerCase().split(/\s+/).filter(Boolean);
    const text = [
      r.titel,
      r.forfattare ?? "",
      r.utgivare ?? "",
      r.beskrivning ?? "",
      r.kalla?.id ?? "",
      ...(r.kalla?.amnen ?? []),
      ...(r.kalla?.perioder ?? []),
      ...(r.kalla?.texttyper ?? []),
    ]
      .join(" ")
      .toLowerCase();
    return termer.every((t) => text.includes(t));
  };

  const hyllor = bibliotek.hyllor
    .map((h) => ({ ...h, resurser: h.resurser.filter(matchar) }))
    .filter((h) => h.resurser.length > 0 || (redigerar && filter === "allt" && !sok));

  const antal = {
    resurser: allaResurser.length,
    hyllor: bibliotek.hyllor.length,
  };

  const resurspanel = (
    <ResursPanel
      resurs={vald}
      redigerbar={redigerar && bibliotek.harDatabas && !vald?.bok && !vald?.kalla}
      antal={antal}
      onChange={(delar) => vald && andraResurs(vald.id, delar)}
      onTaBort={() =>
        vald &&
        void kor(async () => {
          const svar = await taBortResurs(vald.id);
          if (svar.ok) {
            setValdId(null);
          }
          return svar;
        })
      }
      onFlytta={(steg) => vald && void kor(() => flyttaResurs(vald.id, steg))}
    />
  );

  const bytVy = () => {
    setValdId(null);
    setKatalog(!katalog);
  };

  return (
    <>
      <div className="startsida ap-rot bibliotek-nav">
        <Toppmeny active="/resurser" navTema={visaKatalog ? "light" : "media"} />
      </div>
      <main id="ap-main">
        {!visaKatalog ? (
          <Bokhylla
            resurser={hyllor.flatMap((h) => h.resurser)}
            vald={vald}
            valj={setValdId}
            visaKatalog={bytVy}
            sok={sok}
            setSok={setSok}
            filter={filter}
            setFilter={setFilter}
          >
            {resurspanel}
          </Bokhylla>
        ) : (
          <div className="bibliotek-katalog">
            {!redigerar && (
              <button type="button" className="micro" onClick={bytVy}>
                ← Till bokhyllan
              </button>
            )}
            <div className="resurssida">
              <div className="resursinnehall">
                <div className="flex flex-col gap-3">
                  <div className="flex items-end justify-between gap-4 flex-wrap">
                    <div className="flex flex-col gap-1">
                      <h1 className="display text-[clamp(1.7rem,3vw,2.4rem)] leading-[1.1]">
                        Resursbibliotek
                      </h1>
                      <p className="nano opacity-50">
                        Alla källor samlade — böcker och uppsatser med bibliografi och källuppgifter
                      </p>
                    </div>

                    <label className="resurssok">
                      <span className="sr-only">Sök i biblioteket</span>
                      <input
                        type="search"
                        value={sok}
                        onChange={(e) => setSok(e.target.value)}
                        placeholder="Titel, författare, ämne, käll-ID"
                        className="nano"
                      />
                    </label>
                  </div>

                  <div className="flex gap-1.5 flex-wrap">
                    {(["allt", ...TYPER] as Filter[]).map((f) => (
                      <button
                        key={f}
                        type="button"
                        className="chip micro"
                        data-vald={filter === f ? "1" : undefined}
                        onClick={() => setFilter(f)}
                      >
                        {f === "allt" ? "Allt" : TYPNAMN_FLERTAL[f]}
                      </button>
                    ))}
                  </div>
                </div>

                {hyllor.length === 0 && (
                  <p className="micro py-6">Inga resurser matchar din sökning. Prova ett annat sökord eller välj Allt.</p>
                )}

                {hyllor.map((hylla) => (
                  <Hylla
                    key={hylla.id}
                    hylla={hylla}
                    valdId={valdId}
                    redigerbar={redigerar && bibliotek.harDatabas && !hylla.id.startsWith("kallor-")}
                    onValj={(r) => setValdId(r.id)}
                    onHylla={(delar) => andraHylla(hylla.id, delar)}
                    onTaBort={() => void kor(() => taBortHylla(hylla.id))}
                    onFlytta={(steg) => void kor(() => flyttaHylla(hylla.id, steg))}
                    onNyResurs={() =>
                      void kor(async () => {
                        const svar = await skapaResurs(hylla.id, "larobok");
                        if (svar.ok && svar.id) setValdId(svar.id);
                        return svar;
                      })
                    }
                  />
                ))}

                {redigerar && bibliotek.harDatabas && (
                  <div className="flex gap-1.5">
                    <Knapp titel="Lägg till hylla" onClick={() => void kor(() => skapaHylla())}>
                      + hylla
                    </Knapp>
                  </div>
                )}
              </div>

              <div className="resurspanel-halla" ref={panel}>
                {resurspanel}
              </div>
            </div>
          </div>
        )}
      </main>
      {visaKatalog && <Sidfot />}
    </>
  );
}

import { hamtaBibliotek } from "@/lib/resurser";
import { getRunicCorpusState } from "@/lib/runor/server";
import definitioner from "@/data/ordbok/moderniserade-definitioner.json";
import Smakprov from "./Smakprov";

export default async function Minivyer() {
  const [bibliotek, korpus] = await Promise.all([hamtaBibliotek(), getRunicCorpusState()]);
  const bocker = bibliotek.hyllor.flatMap(h => h.resurser)
    .map(({ id, titel, forfattare, ar, position }) => ({ id, titel, forfattare, ar, position }));
  const stenar = ["og-136", "ol-1", "so-101"].flatMap(slug => {
    const sten = korpus.inscriptions.find(s => s.canonicalSlug === slug);
    const bild = sten?.images.find(b => b.isPubliclyDistributable);
    if (!sten || !bild) return [];
    return [{
      slug, namn: sten.name || sten.canonicalSignum, signum: sten.canonicalSignum,
      bild: bild.imageUrl, alt: bild.caption, kalla: sten.source.sriVolumeTitle,
      text: sten.textLayer.translationSwedish.split(/(?<=\.)\s/)[0],
    }];
  });
  const ord = definitioner.filter(d => d.granskad && d.kortForklaring).slice(0, 5)
    .map(d => ({ id: d.id, ord: d.headwordDisplay, forklaring: d.kortForklaring }));
  return <Smakprov bocker={bocker} stenar={stenar} ord={ord} />;
}

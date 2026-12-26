import type { Metadata } from "next";
import Startsida from "@/components/start/Startsida";
import Minivyer from "@/components/start/Minivyer";
import "./resurser/bibliotek.css";
import "./minivyer.css";
import { genereraWebSiteJsonLd } from "@/lib/seo";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: {
    absolute: "Fornsvenska – texter, ordbok och grammatik | Fornsvenska.se",
  },
  description:
    "Språkhistorisk studieplattform för fornsvenska. Källkritiska textutgåvor, Söderwalls ordbok och systematisk grammatik med historiska språkprov.",
  alternates: {
    canonical: "/",
  },
};

export default async function Home() {
  const websiteJsonLd = genereraWebSiteJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <Startsida><Minivyer /></Startsida>
    </>
  );
}

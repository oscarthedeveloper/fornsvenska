import type { Metadata } from "next";
import { Newsreader, IBM_Plex_Sans } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import "./start.css";
import AdminProvider from "@/components/admin/AdminContext";
import AdminBar from "@/components/admin/AdminBar";
import LenisScroll from "@/components/LenisScroll";

import { arPreviewMiljo } from "@/app/robots";

const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-plex",
  display: "swap",
});

const display = Newsreader({
  subsets: ["latin"],
  /* 600 finns bara för **fet** i brödtexten — utan den skulle webbläsaren
     rita en konstgjord fetstil som förstör antikvans former. */
  weight: ["400", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const isPreview = arPreviewMiljo();
const baseUrl = process.env.CF_PAGES_URL || (isPreview ? "https://preview.fornsvenska.se" : "https://www.fornsvenska.se");

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "Fornsvenska – texter, ordbok och grammatik | Fornsvenska.se",
    template: "%s | Fornsvenska.se",
  },
  description:
    "Språkhistorisk studieplattform för fornsvenska. Källkritiska textutgåvor, Söderwalls ordbok och systematisk grammatik med historiska språkprov.",
  alternates: {
    canonical: "/",
  },
  robots: isPreview
    ? {
        index: false,
        follow: false,
      }
    : {
        index: true,
        follow: true,
      },
  openGraph: {
    title: "Fornsvenska – texter, ordbok och grammatik | Fornsvenska.se",
    description:
      "Språkhistorisk studieplattform för fornsvenska. Källkritiska textutgåvor, Söderwalls ordbok och systematisk grammatik med historiska språkprov.",
    url: baseUrl,
    siteName: "Fornsvenska.se",
    locale: "sv_SE",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="sv" className={`${display.variable} ${plex.variable}`}>
      <body>
        <LenisScroll />
        <AdminProvider>
          {children}
          <AdminBar />
        </AdminProvider>
      </body>
    </html>
  );
}

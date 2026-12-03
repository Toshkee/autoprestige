import type { Metadata, Viewport } from "next";
import { Archivo, Montserrat } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

// Self-hosted by next/font (no request to Google). The width axis gives the wide headline style.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  display: "swap",
});

// Only for the "Auto Prestige" lettering in the logo (closest match to the client's logo)
const logoFont = Montserrat({
  variable: "--font-logo",
  subsets: ["latin", "latin-ext"],
  weight: ["500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? site.url),
  title: {
    default: "Auto Prestige — Uvoz i prodaja automobila | Podgorica",
    template: "%s | Auto Prestige",
  },
  description:
    "Auto Prestige Podgorica — uvoz i prodaja premium automobila po želji kupca. Mogućnost kupovine preko lizinga.",
  icons: { icon: "/img/emblem.png", apple: "/img/logo.png" },
  openGraph: { siteName: "Auto Prestige", locale: "sr_ME", type: "website", images: ["/img/logo.png"] },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sr-ME" data-scroll-behavior="smooth" className={`${archivo.variable} ${logoFont.variable} antialiased`}>
      <body className="flex min-h-svh flex-col font-sans text-[15px] leading-normal">{children}</body>
    </html>
  );
}

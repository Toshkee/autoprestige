import type { Metadata, Viewport } from "next";
import { Inter_Tight, Montserrat } from "next/font/google";
import { isLive, origin } from "@/lib/origin";
import { shareImage, siteOg } from "@/lib/site";
import "./globals.css";

// Self-hosted by next/font (no request to Google). One calm font for everything but the logo.
const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

// Only for the "Auto Prestige" lettering in the logo (closest match to the client's logo)
const logoFont = Montserrat({
  variable: "--font-logo",
  subsets: ["latin", "latin-ext"],
  weight: ["500"],
  display: "swap",
});

// Addresses in share previews follow the address the site is visited at; only the real domain may be indexed
export async function generateMetadata(): Promise<Metadata> {
  const base = await origin();
  return {
  metadataBase: new URL(base),
  title: {
    default: "Auto Prestige — Uvoz i prodaja automobila | Podgorica",
    template: "%s | Auto Prestige",
  },
  description:
    "Auto Prestige Podgorica — uvoz i prodaja premium automobila po želji kupca. Mogućnost kupovine preko lizinga.",
  // Icons: app/favicon.ico, app/icon.png and app/apple-icon.png (the winged emblem on black)
  openGraph: { ...siteOg, images: [shareImage] },
  twitter: { card: "summary_large_image" },
  ...(isLive(base) ? {} : { robots: { index: false, follow: false } }),
  };
}

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sr-ME" data-scroll-behavior="smooth" className={`${interTight.variable} ${logoFont.variable} antialiased`}>
      <body className="flex min-h-svh flex-col font-sans text-[15px] leading-normal">{children}</body>
    </html>
  );
}

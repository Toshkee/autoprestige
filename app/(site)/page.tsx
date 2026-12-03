import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { Marketplace } from "@/components/Marketplace";
import { Marquee } from "@/components/Marquee";
import { Showroom } from "@/components/Showroom";
import { forSaleCards, listing, showroomCards } from "@/lib/listing";
import { origin } from "@/lib/origin";
import { dealerLd } from "@/lib/seo";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** The picked cars (or the newest), cinematic; a moving band; then the catalogue (for sale, services, sold) */
export default async function Home() {
  const [showroom, forSale, all, base] = await Promise.all([showroomCards(), forSaleCards(), listing(), origin()]);
  return (
    <>
      <JsonLd data={dealerLd(base)} />
      <h1 className="sr-only">Auto Prestige — uvoz i prodaja automobila, Podgorica</h1>
      <Showroom cars={showroom} />
      <Marquee items={["Uvoz po želji", "Lizing", `${forSale.length} u ponudi`, "Podgorica", "Vožnja bez ograničenja"]} />
      <Marketplace cars={all} />
    </>
  );
}

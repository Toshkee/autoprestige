import { Marketplace } from "@/components/Marketplace";
import { Marquee } from "@/components/Marquee";
import { Showroom } from "@/components/Showroom";
import { forSaleCards, listing } from "@/lib/listing";

/** The cars for sale, cinematic; a moving band; then the catalogue (for sale, services, sold) */
export default async function Home() {
  const [forSale, all] = await Promise.all([forSaleCards(), listing()]);
  return (
    <>
      <h1 className="sr-only">Auto Prestige — uvoz i prodaja automobila, Podgorica</h1>
      <Showroom cars={forSale} />
      <Marquee items={["Uvoz po želji", "Lizing", `${forSale.length} u ponudi`, "Podgorica", "Vožnja bez ograničenja"]} />
      <Marketplace cars={all} />
    </>
  );
}

import { Marketplace } from "@/components/Marketplace";
import { Showroom } from "@/components/Showroom";
import { forSaleCards, listing } from "@/lib/listing";

/** One screen: the cars for sale up top, then the whole offer as a marketplace */
export default function Home() {
  return (
    <>
      <h1 className="sr-only">Auto Prestige — uvoz i prodaja automobila, Podgorica</h1>
      <Showroom cars={forSaleCards()} />
      <Marketplace cars={listing()} />
    </>
  );
}

import Link from "next/link";
import { Marketplace } from "@/components/Marketplace";
import { Showcase } from "@/components/Showcase";
import { CardIcon, CarIcon } from "@/components/icons";
import { forSaleCards, listing } from "@/lib/listing";

/** One screen: a short headline with the story showcase, then the whole offer as a marketplace */
export default function Home() {
  const cars = listing();
  const forSale = forSaleCards();

  return (
    <>
      <section className="mx-auto grid max-w-[1440px] gap-5 px-gutter pt-[calc(var(--header)+20px)] lg:grid-cols-[1fr_minmax(380px,460px)] lg:items-center lg:gap-12 lg:pt-[calc(var(--header)+40px)]">
        <div>
          <p className="eyebrow">Uvoz i prodaja · Podgorica</p>
          <h1 className="display mt-2.5 text-[clamp(32px,9vw,96px)] lg:text-[clamp(56px,6.4vw,104px)]">
            <span className="block overflow-hidden">
              <span className="inline-block animate-up">Vožnja</span>
            </span>
            <span className="block overflow-hidden">
              <span className="silver inline-block animate-up [animation-delay:80ms]">bez ograničenja</span>
            </span>
          </h1>
          <div className="mt-4 flex animate-fade-up flex-wrap gap-1.5 [animation-delay:100ms] lg:mt-7">
            <Perk href="#ponuda">
              <b className="font-semibold text-ok tabular-nums">{forSale.length}</b> u ponudi
            </Perk>
            <Perk href="#uvoz">
              <CarIcon width={16} height={16} className="text-mute" /> Uvoz po želji
            </Perk>
            <Perk href="#lizing">
              <CardIcon width={16} height={16} className="text-mute" /> Lizing
            </Perk>
          </div>
        </div>
        <div className="-mx-[var(--gutter)] animate-fade lg:mx-0">
          <Showcase cars={forSale} />
        </div>
      </section>

      <Marketplace cars={cars} />
    </>
  );
}

function Perk({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="press inline-flex h-[34px] items-center gap-[7px] border border-line-2 px-3 text-xs text-cream/85 transition-colors hover:border-cream lg:h-10 lg:px-4 lg:text-[13px]"
    >
      {children}
    </Link>
  );
}

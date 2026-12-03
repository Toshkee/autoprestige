import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { blurBg, fmtKm, fmtPrice } from "@/lib/format";
import type { CardCar } from "@/lib/listing";
import { ComingLabel } from "./ComingLabel";
import { ArrowIcon, PhotosIcon } from "./icons";

const SIZES = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw";

/**
 * Catalogue card: soft corners, everything on the photo (name, numbers, chrome price tag,
 * or a red "Prodato" tag in its place; sold photos stay in colour). Text sizes follow the card's own width, so the same card works big (for sale)
 * and small (sold archive). The photo grows into the car page.
 */
export function CarCard({ car, eager = false }: { car: CardCar; eager?: boolean }) {
  return (
    <Link
      href={`/vozila/${car.slug}`}
      aria-label={`${car.make} ${car.model}, ${car.year}, ${car.sold ? "prodato" : `${car.coming ? "u dolasku, " : ""}${fmtPrice(car.price)}`}`}
      className="reveal group @container rounded-card relative block aspect-[4/5] min-w-0 overflow-hidden bg-coal transition-transform duration-300 active:scale-[0.98]"
    >
      {/* Kept light on purpose: no zoom or second photo on hover, so scrolling past
          cards (with the mouse over them) never loads, decodes or redraws big photos.
          The cars stand in the lower half of the photos: the photo sits a bit higher than the card,
          so the text below lands on the floor instead of on the car. */}
      {car.cover && (
        <span className="absolute inset-x-0 -top-[12%] bottom-[12%] [mask-image:linear-gradient(180deg,#000_78%,transparent)]">
          <ViewTransition name={`car-${car.slug}`} share="morph" default="none">
            <Image
              src={car.cover.src}
              alt=""
              fill
              sizes={car.sold ? "(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw" : SIZES}
              loading={eager ? "eager" : undefined}
              style={blurBg(car.cover.blur)}
              className="object-cover"
            />
          </ViewTransition>
        </span>
      )}
      {/* sold cards are small, so their text starts higher on the photo: the shade starts higher too */}
      <span
        className={`absolute inset-0 ${car.sold ? "bg-[linear-gradient(180deg,rgba(11,11,12,.35)_0%,transparent_16%,transparent_44%,rgba(11,11,12,.9)_72%,#0b0b0c_100%)]" : "bg-[linear-gradient(180deg,rgba(11,11,12,.35)_0%,transparent_16%,transparent_56%,rgba(11,11,12,.92)_80%,#0b0b0c_100%)]"}`}
      />
      {/* hairline frame that lights up on hover */}
      <span className="pointer-events-none absolute inset-0 rounded-card border border-line transition-colors duration-300 group-hover:border-fg/50" />

      <span className="absolute top-0 left-0 flex items-center">
        {car.coming ? (
          <ComingLabel className="m-2.5 py-[5px] pr-[calc(8px-0.18em)] pl-2 text-[9px]" />
        ) : (
          car.badge &&
          !car.sold && (
          <span className={`rounded-tag border border-fg/40 bg-night/50 py-[5px] pr-[calc(8px-0.18em)] pl-2 text-[9px] leading-none font-semibold tracking-[0.18em] uppercase m-2.5`}>
            {car.badge}
          </span>
          )
        )}
      </span>

      <span className="absolute inset-x-0 bottom-0 flex flex-col p-3 @[340px]:p-5">
        <span className="truncate text-[10px] tracking-[0.2em] text-fg/60 uppercase @[340px]:text-[11px]">
          {car.make} · {car.year}
        </span>
        <span className="mt-1 line-clamp-2 text-[15px] leading-[1.2] font-semibold @[340px]:text-[24px] @[340px]:leading-[1.15] @[340px]:tracking-[-0.025em]">
          {car.model}
        </span>
        <span className={`mt-3 flex items-center gap-2 @[340px]:mt-4 ${car.sold ? "gap-3" : "justify-between"}`}>
          {car.sold ? (
            <>
              <span className="tag-sold py-1 pr-[calc(10px-0.2em)] pl-2.5 text-[10px] font-semibold tracking-[0.2em] uppercase @[300px]:text-[11px]">
                Prodato
              </span>
              <span className="hidden truncate text-[11px] text-fg/60 tabular-nums @[250px]:inline">
                {fmtKm(car.km)} · {car.hp} KS
              </span>
            </>
          ) : (
            <>
              <span className="tag flex-none px-3 py-[7px] text-[14px] whitespace-nowrap font-semibold tabular-nums @[340px]:px-4 @[340px]:py-[10.5px] @[340px]:text-[19px]">
                {fmtPrice(car.price)}
              </span>
              <span className="hidden min-w-0 items-center gap-3 text-xs whitespace-nowrap text-fg/65 tabular-nums @[340px]:flex">
                {fmtKm(car.km)} · {car.hp} KS
                <span className="hidden items-center gap-1 @[380px]:flex">
                  <PhotosIcon width={13} height={13} /> {car.photos}
                </span>
                <ArrowIcon width={18} height={18} className="text-fg transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </>
          )}
        </span>
      </span>
    </Link>
  );
}

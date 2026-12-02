import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { blurBg, fmtKm, fmtPrice } from "@/lib/format";
import type { CardCar } from "@/lib/listing";
import { PhotosIcon } from "./icons";

const SIZES = "(min-width: 1100px) 25vw, (min-width: 600px) 33vw, 50vw";

/**
 * Marketplace card: everything sits on the photo (name, numbers, price, or the sold stamp).
 * The photo grows into the car page.
 */
export function CarCard({ car, eager = false }: { car: CardCar; eager?: boolean }) {
  return (
    <Link
      href={`/vozila/${car.slug}`}
      aria-label={`${car.make} ${car.model}, ${car.year}, ${car.sold ? "prodato" : fmtPrice(car.price)}`}
      className="reveal group relative block aspect-[3/4] min-w-0 overflow-hidden rounded-2xl bg-ink-2 ring-1 ring-line transition-[transform,box-shadow] duration-300 hover:ring-cream/50 active:scale-[0.98]"
    >
      {/* Kept light on purpose: no zoom or second photo on hover, so scrolling past
          cards (with the mouse over them) never loads, decodes or redraws big photos. */}
      {/* The cars stand in the lower half of the photos: the photo sits a bit higher than the card,
          so the text below lands on the floor instead of on the car */}
      {car.cover && (
        <span className="absolute inset-x-0 -top-[13%] bottom-[13%]">
          <ViewTransition name={`car-${car.slug}`} share="morph" default="none">
            <Image
              src={car.cover.src}
              alt=""
              fill
              sizes={SIZES}
              loading={eager ? "eager" : undefined}
              style={blurBg(car.cover.blur)}
              className={`object-cover ${car.sold ? "brightness-[0.8] grayscale" : ""}`}
            />
          </ViewTransition>
        </span>
      )}
      <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.25)_0%,transparent_16%,transparent_58%,rgba(15,15,17,.92)_80%,#0f0f11_100%)]" />

      {car.badge && !car.sold && (
        <span className="absolute top-2 left-2 rounded-full bg-ink/70 px-2.5 py-1 text-[9px] font-semibold tracking-[0.16em] uppercase md:top-3 md:left-3 md:text-[10px]">
          {car.badge}
        </span>
      )}
      <span className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-ink/60 px-2 py-0.5 text-[10px] text-white/85 tabular-nums md:top-3 md:right-3">
        <PhotosIcon width={11} height={11} />
        {car.photos}
      </span>

      {car.sold && <span className="stamp text-[10px] md:text-xs">Prodato</span>}

      <span className="absolute inset-x-0 bottom-0 flex flex-col p-3 md:p-4">
        <span className="text-[10px] tracking-[0.16em] text-white/65 uppercase md:text-[11px]">
          {car.make} · {car.year}
        </span>
        <span className="mt-0.5 line-clamp-2 text-[15px] leading-tight font-semibold md:text-[18px]">{car.model}</span>
        <span className="mt-2 flex items-end justify-between gap-2">
          {car.sold ? (
            <span className="text-[11px] text-white/70 tabular-nums md:text-xs">
              {fmtKm(car.km)} · {car.hp} KS
            </span>
          ) : (
            <>
              <span className="wide text-[15px] font-semibold tabular-nums md:text-lg">{fmtPrice(car.price)}</span>
              <span className="hidden text-xs text-white/70 tabular-nums sm:inline">{fmtKm(car.km)}</span>
            </>
          )}
        </span>
      </span>
    </Link>
  );
}

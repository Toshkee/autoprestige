import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { blurBg, fmtKm, fmtPrice } from "@/lib/format";
import type { CardCar } from "@/lib/listing";
import { PhotosIcon } from "./icons";

const SIZES = "(min-width: 1100px) 25vw, (min-width: 600px) 33vw, 50vw";

/** Marketplace card: tall photo, name, year · km, price. The photo grows into the car page. */
export function CarCard({ car, eager = false }: { car: CardCar; eager?: boolean }) {
  return (
    <Link href={`/vozila/${car.slug}`} className="group flex min-w-0 flex-col">
      {/* Kept light on purpose: no zoom or second photo on hover, so scrolling past
          cards (with the mouse over them) never loads, decodes or redraws big photos. */}
      <div className="relative aspect-[4/5] overflow-hidden bg-panel transition-transform duration-200 group-active:scale-[0.98]">
        {car.cover && (
          <ViewTransition name={`car-${car.slug}`} share="morph" default="none">
            <Image
              src={car.cover.src}
              alt={`${car.make} ${car.model} ${car.year}`}
              fill
              sizes={SIZES}
              loading={eager ? "eager" : undefined}
              style={blurBg(car.cover.blur)}
              className={`object-cover ${car.sold ? "brightness-[0.7] grayscale" : ""}`}
            />
          </ViewTransition>
        )}
        <span className="pointer-events-none absolute inset-0 border border-transparent transition-colors duration-300 group-hover:border-cream/70" />

        {car.sold ? (
          <span className="absolute top-2 left-2 bg-sold px-[7px] py-1 text-[9px] font-semibold tracking-[0.18em] text-white uppercase md:top-3 md:left-3 md:text-[10px]">
            Prodato
          </span>
        ) : (
          car.badge && (
            <span className="absolute top-2 left-2 bg-ink/85 px-[7px] py-1 text-[9px] font-semibold tracking-[0.18em] uppercase md:top-3 md:left-3 md:text-[10px]">
              {car.badge}
            </span>
          )
        )}
        <span className="absolute right-2 bottom-2 flex items-center gap-1 bg-ink/70 px-1.5 py-0.5 text-[10px] text-white/85 tabular-nums">
          <PhotosIcon width={11} height={11} />
          {car.photos}
        </span>
      </div>

      <div className="flex flex-col gap-0.5 px-0.5 pt-2.5">
        <span className="text-[10px] tracking-[0.18em] text-mute uppercase">{car.make}</span>
        <h3 className="line-clamp-2 text-[15px] leading-tight font-semibold md:text-[17px]">{car.model}</h3>
        <span className="text-xs text-mute tabular-nums">
          {car.year} · {fmtKm(car.km)}
        </span>
        {car.sold ? (
          <span className="mt-1.5 text-[13px] tracking-[0.12em] text-dim uppercase">Prodato</span>
        ) : (
          <span className="wide mt-1.5 text-base font-semibold tabular-nums md:text-lg">{fmtPrice(car.price)}</span>
        )}
      </div>
    </Link>
  );
}

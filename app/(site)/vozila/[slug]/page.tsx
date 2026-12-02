import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CarCard } from "@/components/CarCard";
import { Gallery } from "@/components/Gallery";
import {
  ArrowIcon,
  BoltIcon,
  CalendarIcon,
  CardIcon,
  CarIcon,
  EngineIcon,
  FuelIcon,
  GearIcon,
  PhoneIcon,
  RoadIcon,
  WhatsAppIcon,
} from "@/components/icons";
import { fmtKm, fmtPrice } from "@/lib/format";
import { allCars, forSaleCards, getCar } from "@/lib/listing";
import { picsOf } from "@/lib/photos";
import { site, waLink } from "@/lib/site";

// Every car page is pre-rendered (cars come from lib/cars.ts for now)
export const dynamicParams = false;
export function generateStaticParams() {
  return allCars.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata(props: PageProps<"/vozila/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const car = getCar(slug);
  if (!car) return {};
  const cover = picsOf(slug)[0];
  const name = `${car.make} ${car.model}`;
  return {
    title: `${name} ${car.year}`,
    description: `${name} (${car.year}) · ${fmtKm(car.km)} · ${car.hp} KS · ${car.engine}. ${car.sold ? "Prodato" : fmtPrice(car.price)}. Auto Prestige Podgorica.`,
    openGraph: cover ? { images: [cover.src.replace(/\.webp$/, "-1280.webp")] } : undefined,
  };
}

export default async function CarPage(props: PageProps<"/vozila/[slug]">) {
  const { slug } = await props.params;
  const car = getCar(slug);
  if (!car) notFound();

  const pics = picsOf(slug);
  const name = `${car.make} ${car.model}`;
  const url = `${site.url}/vozila/${slug}`;
  const message = car.sold
    ? `Zdravo, tražim auto sličan ovom: ${name} (${car.year}). ${url}`
    : `Zdravo, zanima me ${name} (${car.year}). ${url}`;
  const price = car.sold ? "Prodato" : fmtPrice(car.price);

  // Same brand first, then the rest of the offer
  const offer = forSaleCards().filter((c) => c.slug !== slug);
  const more = [...offer.filter((c) => c.make === car.make), ...offer.filter((c) => c.make !== car.make)].slice(0, 6);

  const specs = [
    { Icon: CalendarIcon, label: "Godište", value: String(car.year) },
    { Icon: RoadIcon, label: "Kilometraža", value: fmtKm(car.km) },
    { Icon: BoltIcon, label: "Snaga", value: `${car.hp} KS` },
    { Icon: EngineIcon, label: "Motor", value: car.engine },
    { Icon: FuelIcon, label: "Gorivo", value: car.fuel },
    { Icon: GearIcon, label: "Mjenjač", value: car.transmission ?? "—" },
  ];

  return (
    <div>
      <article className="pt-[var(--header)] lg:mx-auto lg:grid lg:max-w-[1440px] lg:grid-cols-[minmax(0,1.35fr)_minmax(360px,1fr)] lg:items-start lg:gap-6 lg:px-gutter lg:pt-[calc(var(--header)+20px)]">
        <Gallery slug={slug} name={name} pics={pics} sold={car.sold} />

        {/* Phones: a sheet sliding over the bottom of the photos. Computers: a panel that stays in view. */}
        <section className="relative z-10 -mt-6 rounded-t-3xl bg-ink px-gutter pt-6 lg:sticky lg:top-[calc(var(--header)+20px)] lg:mt-0 lg:rounded-3xl lg:bg-ink-2 lg:p-8 lg:ring-1 lg:ring-line">
          <p className="flex flex-wrap items-center gap-2 text-[11px] tracking-[0.2em] text-mute uppercase">
            {car.sold ? (
              <span className="rounded-full bg-sold px-2.5 py-1 text-[10px] font-semibold text-white">Prodato</span>
            ) : (
              car.badge && <span className="rounded-full bg-panel-2 px-2.5 py-1 text-[10px] font-semibold text-cream">{car.badge}</span>
            )}
            {car.make} · {car.year}
          </p>
          <h1 className="display mt-3 animate-fade-up text-[clamp(28px,8vw,48px)] lg:text-[clamp(32px,3vw,48px)]">{car.model}</h1>
          <p className={`wide mt-3 animate-fade-up text-[30px] font-semibold tabular-nums [animation-delay:40ms] lg:text-4xl ${car.sold ? "text-mute" : ""}`}>
            {price}
          </p>

          <dl className="mt-6 grid grid-cols-3 gap-2">
            {specs.map(({ Icon, label, value }, i) => (
              <div key={label} className="flex min-w-0 animate-fade-up flex-col gap-0.5 rounded-2xl bg-panel px-3 py-3.5 lg:bg-panel-2" style={{ animationDelay: `${60 + i * 25}ms` }}>
                <Icon width={18} height={18} className="mb-2 text-mute" />
                <dt className="text-[10px] tracking-[0.14em] text-dim uppercase">{label}</dt>
                <dd className="truncate text-sm font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>

          {car.description && <p className="mt-6 leading-relaxed text-cream/80">{car.description}</p>}

          {/* On phones the bottom bar does this job */}
          <div className="mt-7 hidden grid-cols-[1.5fr_1fr] gap-2 lg:grid">
            <a href={waLink(message)} target="_blank" rel="noopener" className="btn btn-wa">
              <WhatsAppIcon /> {car.sold ? "Tražim sličan auto" : "Pitaj na WhatsApp-u"}
            </a>
            <a href={site.phoneHref} className="btn btn-soft">
              <PhoneIcon /> Pozovi
            </a>
          </div>

          <div className="mt-5 flex flex-wrap gap-1.5 text-xs text-cream/70">
            <span className="inline-flex h-8 items-center gap-[7px] rounded-full bg-panel px-3 lg:bg-panel-2">
              <CardIcon width={15} height={15} /> Mogućnost lizinga
            </span>
            <span className="inline-flex h-8 items-center gap-[7px] rounded-full bg-panel px-3 lg:bg-panel-2">
              <CarIcon width={15} height={15} /> Uvoz po želji
            </span>
          </div>
        </section>
      </article>

      {more.length > 0 && (
        <section className="mx-auto mt-12 max-w-[1440px] lg:mt-24">
          <div className="mb-4 flex items-end justify-between px-gutter">
            <h2 className="display text-[22px] lg:text-[34px]">Još iz ponude</h2>
            <Link href="/#ponuda" className="inline-flex h-9 items-center gap-1.5 rounded-full bg-panel-2 px-4 text-[13px] font-medium">
              Sve <ArrowIcon width={14} height={14} />
            </Link>
          </div>
          <div className="no-scrollbar flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-3 overflow-x-auto px-gutter">
            {more.map((c) => (
              <div key={c.slug} className="w-[44%] flex-none snap-start sm:w-[30%] lg:w-[calc((100%-36px)/4)]">
                <CarCard car={c} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ---------- Phone action bar (the footer leaves room for it, see globals.css) ---------- */}
      <div
        data-action-bar
        className="fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 flex animate-[bar-in_0.4s_cubic-bezier(0.22,1,0.36,1)_0.15s_both] items-center gap-2 rounded-full bg-panel-2/95 p-1.5 pl-5 shadow-[0_12px_40px_-10px_rgba(0,0,0,.8)] ring-1 ring-line-2 lg:hidden"
      >
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="wide text-[16px] leading-tight font-semibold tabular-nums">{price}</span>
          <small className="truncate text-[11px] text-mute">{name}</small>
        </div>
        <a href={site.phoneHref} aria-label="Pozovi" className="press grid size-12 flex-none place-items-center rounded-full bg-ink/60">
          <PhoneIcon />
        </a>
        <a href={waLink(message)} target="_blank" rel="noopener" className="btn btn-wa h-12 px-5">
          <WhatsAppIcon /> WhatsApp
        </a>
      </div>
    </div>
  );
}

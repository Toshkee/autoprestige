import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CarCard } from "@/components/CarCard";
import { ComingLabel } from "@/components/ComingLabel";
import { Gallery } from "@/components/Gallery";
import { JsonLd } from "@/components/JsonLd";
import { ShareCar } from "@/components/ShareCar";
import {
  ArrowIcon,
  BoltIcon,
  CalendarIcon,
  CardIcon,
  CarIcon,
  DriveIcon,
  DropIcon,
  EngineIcon,
  FuelIcon,
  GearIcon,
  PhoneIcon,
  RoadIcon,
  SealIcon,
  WhatsAppIcon,
} from "@/components/icons";
import { fmtKm, fmtPrice } from "@/lib/format";
import { bigSrc } from "@/lib/cars";
import { conditionOf, forSaleCards, getCar } from "@/lib/listing";
import { origin } from "@/lib/origin";
import { carLd } from "@/lib/seo";
import type { ShareCarData } from "@/lib/share/types";
import { shareImage, site, siteOg, waLink } from "@/lib/site";

// Rendered per request from D1 (lib/db.ts), so admin changes show right away

export async function generateMetadata(props: PageProps<"/vozila/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const car = await getCar(slug);
  if (!car) return {};
  const cover = car.pics[0];
  const name = `${car.make} ${car.model}`;
  const title = `${name} ${car.year}`;
  const specs = [car.km !== null && fmtKm(car.km), `${car.hp} KS`, car.engine, car.fuel].filter(Boolean).join(" · ");
  const status = car.sold ? "Prodato" : car.coming ? `U dolasku · ${fmtPrice(car.price)}` : fmtPrice(car.price);
  const description = `${title} · ${specs}. ${status}. Auto Prestige Podgorica.`;
  const url = `/vozila/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      ...siteOg,
      title: `${title} | Auto Prestige`,
      description,
      url,
      images: cover ? [{ url: bigSrc(cover.src), alt: title }] : [shareImage],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function CarPage(props: PageProps<"/vozila/[slug]">) {
  const { slug } = await props.params;
  const car = await getCar(slug);
  if (!car) notFound();

  const pics = car.pics;
  const base = await origin();
  const shareData: ShareCarData = {
    slug,
    make: car.make,
    model: car.model,
    year: car.year,
    km: car.km,
    hp: car.hp,
    engine: car.engine,
    fuel: car.fuel,
    transmission: car.transmission ?? null,
    price: car.price,
    sold: car.sold,
    coming: car.coming,
    description: car.description ?? null,
    photos: pics.map((p) => bigSrc(p.src)),
  };
  const name = `${car.make} ${car.model}`;
  const url = `${site.url}/vozila/${slug}`;
  const message = car.sold
    ? `Zdravo, tražim auto sličan ovom: ${name} (${car.year}). ${url}`
    : car.coming
      ? `Zdravo, zanima me ${name} (${car.year}) koji je u dolasku. ${url}`
      : `Zdravo, zanima me ${name} (${car.year}). ${url}`;
  const price = car.sold ? "Prodato" : fmtPrice(car.price);

  // Same brand first, then the rest of the offer
  const offer = (await forSaleCards()).filter((c) => c.slug !== slug);
  const more = [...offer.filter((c) => c.make === car.make), ...offer.filter((c) => c.make !== car.make)].slice(0, 6);

  // Only what we know about this car (no rows of dashes)
  const specs = [
    { Icon: CalendarIcon, label: "Godište", value: String(car.year) },
    { Icon: RoadIcon, label: "Kilometraža", value: fmtKm(car.km) },
    { Icon: BoltIcon, label: "Snaga", value: `${car.hp} KS` },
    { Icon: EngineIcon, label: "Motor", value: car.engine },
    { Icon: FuelIcon, label: "Gorivo", value: car.fuel },
    { Icon: GearIcon, label: "Mjenjač", value: car.transmission },
    { Icon: DriveIcon, label: "Pogon", value: car.drive },
    { Icon: CarIcon, label: "Karoserija", value: car.body },
    { Icon: DropIcon, label: "Boja", value: car.color },
    { Icon: SealIcon, label: "Stanje", value: conditionOf(car) },
  ].filter((s): s is typeof s & { value: string } => Boolean(s.value));

  return (
    <div>
      <JsonLd data={carLd(car, base)} />
      <article className="pt-[var(--header)] lg:mx-auto lg:grid lg:max-w-[1440px] lg:grid-cols-[minmax(0,1.3fr)_minmax(380px,1fr)] lg:items-start lg:gap-14 lg:px-gutter lg:pt-[calc(var(--header)+28px)]">
        <Gallery slug={slug} name={name} pics={pics} sold={car.sold} />

        <section className="px-gutter pt-6 lg:sticky lg:top-[calc(var(--header)+28px)] lg:px-0 lg:pt-0">
          <p className="flex flex-wrap items-center gap-2.5 text-[11px] tracking-[0.2em] text-mute uppercase">
            {car.sold ? (
              <span className="bg-sold px-2.5 py-1.5 text-[10px] font-semibold text-white">Prodato</span>
            ) : car.coming ? (
              <ComingLabel className="py-1.5 pr-[calc(10px-0.18em)] pl-2.5 text-[10px]" />
            ) : (
              car.badge && <span className="rounded-tag border border-fg/40 px-2.5 py-1.5 text-[10px] font-semibold text-fg">{car.badge}</span>
            )}
            {car.make} · {car.year}
          </p>
          <h1 className="display mt-3 animate-fade-up text-[clamp(26px,7vw,40px)] lg:text-[clamp(32px,2.6vw,44px)]">{car.model}</h1>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className={`animate-fade-up text-[28px] font-semibold tracking-[-0.02em] tabular-nums [animation-delay:40ms] lg:text-[34px] ${car.sold ? "text-sold" : ""}`}>{price}</p>
            <ShareCar car={shareData} />
          </div>

          {/* Spec sheet: hairline rules, like a printed data sheet */}
          <dl className="mt-7 grid grid-cols-2 border-t border-fg/60">
            {specs.map(({ Icon, label, value }, i) => (
              <div
                key={label}
                className="flex min-w-0 animate-fade-up items-start gap-3 border-b border-line py-3.5 pr-3 odd:border-r even:pl-4"
                style={{ animationDelay: `${60 + i * 20}ms` }}
              >
                <Icon width={18} height={18} className="mt-0.5 flex-none text-dim" />
                <div className="min-w-0">
                  <dt className="text-[10px] tracking-[0.16em] text-mute uppercase">{label}</dt>
                  <dd className="truncate text-[15px] font-semibold tabular-nums">{value}</dd>
                </div>
              </div>
            ))}
          </dl>

          {car.description && <p className="mt-7 leading-relaxed text-fg/75">{car.description}</p>}

          {/* On phones the bottom bar does this job */}
          <div className="mt-8 hidden grid-cols-[1.5fr_1fr] gap-2 lg:grid">
            <a href={waLink(message)} target="_blank" rel="noopener" className="btn btn-wa">
              <WhatsAppIcon /> {car.sold ? "Tražim sličan auto" : "Pitaj na WhatsApp-u"}
            </a>
            <a href={site.phoneHref} className="btn btn-ghost">
              <PhoneIcon /> Pozovi
            </a>
          </div>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[12px] font-medium tracking-[0.1em] text-mute uppercase">
            <span className="inline-flex items-center gap-2">
              <CardIcon width={16} height={16} /> Mogućnost lizinga
            </span>
            <span className="inline-flex items-center gap-2">
              <CarIcon width={16} height={16} /> Uvoz po želji
            </span>
          </div>
        </section>
      </article>

      {more.length > 0 && (
        <section className="mx-auto mt-16 max-w-[1440px] lg:mt-28">
          <div className="mx-[var(--gutter)] mb-5 flex items-end justify-between border-b border-fg/60 pb-3">
            <h2 className="display text-[22px] lg:text-[30px]">Još iz ponude</h2>
            <Link href="/#ponuda" className="group inline-flex items-center gap-1.5 pb-1 text-[12px] font-semibold tracking-[0.14em] uppercase">
              Sve <ArrowIcon width={14} height={14} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="no-scrollbar flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-2 overflow-x-auto px-gutter lg:gap-4">
            {more.map((c) => (
              <div key={c.slug} className="w-[46%] flex-none snap-start sm:w-[30%] lg:w-[calc((100%-48px)/4)]">
                <CarCard car={c} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ---------- Phone action bar (the footer leaves room for it, see globals.css) ---------- */}
      <div
        data-action-bar
        className="fixed inset-x-0 bottom-0 z-40 flex animate-[bar-in_0.35s_cubic-bezier(0.22,1,0.36,1)_0.1s_both] items-center gap-2 border-t border-line-2 bg-night px-gutter pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] lg:hidden"
      >
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="text-[17px] leading-tight font-semibold tabular-nums">{price}</span>
          <small className="truncate text-[11px] text-mute">{name}</small>
        </div>
        <a href={site.phoneHref} aria-label="Pozovi" className="press grid size-12 flex-none place-items-center rounded-ui border border-line-2">
          <PhoneIcon />
        </a>
        <a href={waLink(message)} target="_blank" rel="noopener" className="btn btn-wa h-12 px-5">
          <WhatsAppIcon /> WhatsApp
        </a>
      </div>
    </div>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useOptimistic, useState, useTransition } from "react";
import { ChevronIcon, CloseIcon, SearchIcon, StarIcon } from "@/components/icons";
import { fmtPrice } from "@/lib/format";
import { changeStatus, moveInSlider, toggleFeatured } from "./actions";

export type AdminRow = {
  slug: string;
  make: string;
  name: string;
  year: number;
  price: number | null;
  sold: boolean;
  coming: boolean;
  /** When it was starred (shown in the home page slider, in this order); null = not starred */
  featuredAt: string | null;
  cover: string | null;
  photos: number;
};

const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** All cars: search or pick a brand, open one to edit, star it for the slider (and set the slider's order),
 * or mark it sold / back on sale with one tap */
export function AdminCarList({ cars }: { cars: AdminRow[] }) {
  const [q, setQ] = useState("");
  const [brand, setBrand] = useState<string | null>(null);
  // Brands with their car counts, most cars first
  const brands = useMemo(() => {
    const n = new Map<string, number>();
    for (const c of cars) n.set(c.make, (n.get(c.make) ?? 0) + 1);
    return [...n].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [cars]);
  const shown = useMemo(() => {
    const words = fold(q.trim()).split(/\s+/).filter(Boolean);
    return cars.filter((c) => (!brand || c.make === brand) && words.every((w) => fold(`${c.name} ${c.year}`).includes(w)));
  }, [cars, q, brand]);
  const forSale = shown.filter((c) => !c.sold && !c.coming);
  const coming = shown.filter((c) => c.coming);
  const sold = shown.filter((c) => c.sold);
  const slider = useMemo(
    () => cars.filter((c) => c.featuredAt && !c.sold).sort((a, b) => a.featuredAt!.localeCompare(b.featuredAt!)),
    [cars],
  );

  return (
    <>
      <label className="relative mt-6 flex items-center">
        <SearchIcon width={18} height={18} className="pointer-events-none absolute left-3.5 text-mute" />
        <span className="sr-only">Pretraga</span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Traži vozilo…"
          autoComplete="off"
          className="h-11 w-full appearance-none rounded-ui border border-line-2 bg-coal pr-10 pl-11 text-base outline-none transition-colors placeholder:text-dim focus:border-fg [&::-webkit-search-cancel-button]:hidden"
        />
        {q && (
          <button type="button" onClick={() => setQ("")} aria-label="Obriši" className="absolute right-0 grid size-11 place-items-center text-mute hover:text-fg">
            <CloseIcon width={16} height={16} />
          </button>
        )}
      </label>

      {brands.length > 1 && (
        <div className="bleed mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" role="group" aria-label="Marka">
          {[["", cars.length] as [string, number], ...brands].map(([b, n]) => {
            const on = (brand ?? "") === b;
            return (
              <button
                key={b || "all"}
                type="button"
                aria-pressed={on}
                onClick={() => setBrand(b || null)}
                className={`press flex h-9 flex-none items-center gap-1.5 rounded-full border px-3.5 text-[13px] whitespace-nowrap transition-colors ${
                  on ? "border-fg bg-fg font-semibold text-night" : "border-line-2 text-fg/80 hover:border-fg"
                }`}
              >
                {b || "Sve"} <span className={`text-[11px] tabular-nums ${on ? "text-night/60" : "text-mute"}`}>{n}</span>
              </button>
            );
          })}
        </div>
      )}

      {slider.length ? (
        <SliderOrder cars={slider} />
      ) : (
        <p className="mt-5 flex items-start gap-2 text-[13px] leading-snug text-mute">
          <StarIcon on width={15} height={15} className="mt-px flex-none text-fg" />
          <span>Slider na početnoj prikazuje 5 najnovijih. Dodajte zvjezdicu da sami izaberete.</span>
        </p>
      )}

      <Group title="U ponudi" cars={forSale} />
      <Group title="U dolasku" cars={coming} />
      <Group title="Prodato" cars={sold} />
      {!shown.length && <p className="mt-8 text-mute">{q ? `Nema vozila za „${q}“.` : "Nema vozila."}</p>}
    </>
  );
}

/** The starred cars in slider order, each with up / down arrows */
function SliderOrder({ cars }: { cars: AdminRow[] }) {
  const [order, move] = useOptimistic(cars, (list, { slug, dir }: { slug: string; dir: "up" | "down" }) => {
    const i = list.findIndex((c) => c.slug === slug);
    const j = dir === "up" ? i - 1 : i + 1;
    if (i < 0 || j < 0 || j >= list.length) return list;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  });
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const go = (slug: string, dir: "up" | "down") =>
    start(async () => {
      setError(null);
      move({ slug, dir });
      const res = await moveInSlider(slug, dir);
      if (res.error) setError(res.error);
    });

  return (
    <section className="mt-6 rounded-card border border-line bg-coal p-3 sm:p-4">
      <h2 className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase">
        <StarIcon on width={14} height={14} /> Slider na početnoj
        <span className="ml-auto text-mute tabular-nums">{order.length}</span>
      </h2>
      <p className="mt-1 text-[13px] text-mute">Ovim redom se prikazuju. Strelicama promijenite redoslijed.</p>
      <ol className="mt-2">
        {order.map((c, i) => (
          <li key={c.slug} className="flex items-center gap-3 border-t border-line py-2 first:border-t-0">
            <span className="w-4 flex-none text-center text-[13px] font-semibold text-mute tabular-nums">{i + 1}</span>
            <span className="relative aspect-[4/5] w-9 flex-none overflow-hidden rounded-[6px] bg-steel">
              {c.cover && <Image src={c.cover} alt="" fill sizes="36px" className="object-cover" />}
            </span>
            <span className="min-w-0 flex-1 truncate text-[14px] font-medium">{c.name}</span>
            <button
              type="button"
              onClick={() => go(c.slug, "up")}
              disabled={pending || i === 0}
              aria-label={`${c.name}: pomjeri gore`}
              className="press grid size-10 flex-none place-items-center rounded-ui border border-line-2 text-fg transition-colors hover:border-fg disabled:opacity-30 disabled:hover:border-line-2"
            >
              <ChevronIcon width={18} height={18} className="rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => go(c.slug, "down")}
              disabled={pending || i === order.length - 1}
              aria-label={`${c.name}: pomjeri dolje`}
              className="press grid size-10 flex-none place-items-center rounded-ui border border-line-2 text-fg transition-colors hover:border-fg disabled:opacity-30 disabled:hover:border-line-2"
            >
              <ChevronIcon width={18} height={18} />
            </button>
          </li>
        ))}
      </ol>
      {error && <p className="mt-2 text-[13px] text-[#ff6b66]">{error}</p>}
    </section>
  );
}

function Group({ title, cars }: { title: string; cars: AdminRow[] }) {
  if (!cars.length) return null;
  return (
    <section className="mt-8">
      <h2 className="flex items-baseline justify-between border-b border-fg/60 pb-2 text-[11px] font-semibold tracking-[0.18em] uppercase">
        {title} <span className="text-mute tabular-nums">{cars.length}</span>
      </h2>
      <ul>
        {cars.map((c) => (
          <Row key={c.slug} car={c} />
        ))}
      </ul>
    </section>
  );
}

function Row({ car }: { car: AdminRow }) {
  const [pending, start] = useTransition();
  const [starring, startStar] = useTransition();
  const [featured, setFeatured] = useOptimistic(Boolean(car.featuredAt));
  const [error, setError] = useState<string | null>(null);
  const star = () =>
    startStar(async () => {
      setError(null);
      setFeatured(!featured);
      const res = await toggleFeatured(car.slug, !featured);
      if (res.error) setError(res.error);
    });
  // Sold -> back on sale; coming -> arrived (on sale); on sale -> sold
  const next = car.sold || car.coming ? "sale" : "sold";
  const toggle = () =>
    start(async () => {
      setError(null);
      const res = await changeStatus(car.slug, next);
      if (res.error) setError(res.error);
    });

  return (
    <li className={`flex items-center gap-3 border-b border-line py-3 transition-opacity ${pending ? "opacity-50" : ""}`}>
      <Link href={`/admin/vozila/${car.slug}`} className="press flex min-w-0 flex-1 items-center gap-3">
        <span className="relative aspect-[4/5] w-14 flex-none overflow-hidden rounded-[8px] bg-steel">
          {car.cover && <Image src={car.cover} alt="" fill sizes="56px" className="object-cover" />}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-semibold">{car.name}</span>
          <span className="block truncate text-[13px] text-mute tabular-nums">
            {car.year} · {car.sold ? "Prodato" : fmtPrice(car.price)} · {car.photos} foto
          </span>
          {error && <span className="block text-[13px] text-[#ff6b66]">{error}</span>}
        </span>
      </Link>
      {!car.sold && (
        <button
          type="button"
          onClick={star}
          disabled={starring}
          aria-pressed={featured}
          aria-label={featured ? "Ukloni iz slidera" : "Dodaj u slider"}
          title={featured ? "Ukloni iz slidera" : "Dodaj u slider"}
          className={`press grid size-11 flex-none place-items-center rounded-ui border transition-colors ${
            featured ? "border-fg bg-fg text-night" : "border-line-2 text-mute hover:border-fg hover:text-fg"
          }`}
        >
          <StarIcon on={featured} width={18} height={18} />
        </button>
      )}
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        className={`h-11 w-[92px] flex-none rounded-ui border px-2 text-[10px] leading-tight font-semibold tracking-[0.12em] uppercase transition-colors ${
          next === "sale" ? "border-line-2 text-fg/80 hover:border-fg" : "border-sold/60 text-[#ff6b66] hover:bg-sold hover:text-white"
        }`}
      >
        {car.sold ? "Vrati u ponudu" : car.coming ? "Stiglo" : "Označi prodato"}
      </button>
    </li>
  );
}

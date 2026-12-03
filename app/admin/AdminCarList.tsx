"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useOptimistic, useState, useTransition } from "react";
import { CloseIcon, SearchIcon, StarIcon } from "@/components/icons";
import { fmtPrice } from "@/lib/format";
import { changeStatus, toggleFeatured } from "./actions";

export type AdminRow = {
  slug: string;
  name: string;
  year: number;
  price: number | null;
  sold: boolean;
  coming: boolean;
  /** Starred: shown in the home page slider */
  featured: boolean;
  cover: string | null;
  photos: number;
};

const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** All cars: search, open one to edit, star it for the slider, or mark it sold / back on sale with one tap */
export function AdminCarList({ cars }: { cars: AdminRow[] }) {
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const words = fold(q.trim()).split(/\s+/).filter(Boolean);
    return cars.filter((c) => words.every((w) => fold(`${c.name} ${c.year}`).includes(w)));
  }, [cars, q]);
  const forSale = shown.filter((c) => !c.sold && !c.coming);
  const coming = shown.filter((c) => c.coming);
  const sold = shown.filter((c) => c.sold);
  const starred = cars.filter((c) => c.featured && !c.sold).length;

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

      <p className="mt-4 flex items-start gap-2 text-[13px] leading-snug text-mute">
        <StarIcon on width={15} height={15} className="mt-px flex-none text-fg" />
        <span>
          {starred
            ? `Slider na početnoj: ${starred} ${starred === 1 ? "vozilo" : "vozila"} sa zvjezdicom.`
            : "Slider na početnoj prikazuje 5 najnovijih. Dodajte zvjezdicu da sami izaberete."}
        </span>
      </p>

      <Group title="U ponudi" cars={forSale} />
      <Group title="U dolasku" cars={coming} />
      <Group title="Prodato" cars={sold} />
      {!shown.length && <p className="mt-8 text-mute">Nema vozila za „{q}“.</p>}
    </>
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
  const [featured, setFeatured] = useOptimistic(car.featured);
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

"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { vozila } from "@/lib/format";
import type { CardCar } from "@/lib/listing";
import { waLink } from "@/lib/site";
import { CarCard } from "./CarCard";
import { ArrowIcon, CarIcon, CardIcon, CloseIcon, SearchIcon, SortIcon } from "./icons";

type Status = "all" | "sale" | "sold";
type Sort = "rec" | "price-asc" | "price-desc" | "km" | "year";

const SORTS: { id: Sort; label: string }[] = [
  { id: "rec", label: "Preporučeno" },
  { id: "price-asc", label: "Cijena ↑" },
  { id: "price-desc", label: "Cijena ↓" },
  { id: "km", label: "Kilometraža" },
  { id: "year", label: "Najnovije godište" },
];

// Search ignores accents: "zuta" finds "žuta"
const fold = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "dj");

/** The whole offer: search, status and brand chips, sorting, and the card grid. */
export function Marketplace({ cars }: { cars: CardCar[] }) {
  const [status, setStatus] = useState<Status>("all");
  const [make, setMake] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("rec");
  // bumps on every change so the new results animate in (not on first load)
  const [round, setRound] = useState(0);
  const top = useRef<HTMLDivElement>(null);

  const counts = useMemo(() => {
    const makes = new Map<string, number>();
    for (const c of cars) makes.set(c.make, (makes.get(c.make) ?? 0) + 1);
    return {
      all: cars.length,
      sale: cars.filter((c) => !c.sold).length,
      sold: cars.filter((c) => c.sold).length,
      makes: [...makes].sort((a, b) => b[1] - a[1]),
    };
  }, [cars]);

  const shown = useMemo(() => {
    const words = fold(q.trim()).split(/\s+/).filter(Boolean);
    const list = cars.filter(
      (c) =>
        (status === "all" || (status === "sold") === c.sold) &&
        (!make || c.make === make) &&
        words.every((w) => fold(`${c.make} ${c.model} ${c.year} ${c.engine} ${c.fuel}`).includes(w)),
    );
    const order = new Map(cars.map((c, i) => [c.slug, i]));
    const val = (c: CardCar) => {
      if (sort === "price-asc" || sort === "price-desc") {
        if (c.sold || c.price === null) return Infinity; // sold / "na upit" last
        return sort === "price-asc" ? c.price : -c.price;
      }
      if (sort === "km") return c.km ?? Infinity;
      if (sort === "year") return -c.year;
      return order.get(c.slug)!;
    };
    return list.sort((a, b) => val(a) - val(b) || order.get(a.slug)! - order.get(b.slug)!);
  }, [cars, status, make, q, sort]);

  const plain = status === "all" && !make && !q.trim() && sort === "rec";

  // Filters live in the address, so "back" from a car returns to the same list
  const loaded = useRef(false);
  useEffect(() => {
    // lets the car page's back button know the list is one step back
    try {
      sessionStorage.setItem("ap:list", "1");
    } catch {}
    // The page is pre-rendered without filters; a shared/returned link like
    // ?marka=Audi&status=sold is applied once here, after the first paint.
    const p = new URLSearchParams(window.location.search);
    const s = p.get("status");
    const m = p.get("marka");
    const so = p.get("sort") as Sort | null;
    /* eslint-disable react-hooks/set-state-in-effect -- reading the address bar once on load */
    if (s === "sale" || s === "sold") setStatus(s);
    if (m && cars.some((c) => c.make === m)) setMake(m);
    if (p.get("q")) setQ(p.get("q")!);
    if (so && SORTS.some((x) => x.id === so)) setSort(so);
    /* eslint-enable react-hooks/set-state-in-effect */
    loaded.current = true;
  }, [cars]);

  useEffect(() => {
    if (!loaded.current) return;
    const url = new URL(window.location.href);
    for (const k of ["status", "marka", "q", "sort"]) url.searchParams.delete(k);
    if (status !== "all") url.searchParams.set("status", status);
    if (make) url.searchParams.set("marka", make);
    if (q.trim()) url.searchParams.set("q", q.trim());
    if (sort !== "rec") url.searchParams.set("sort", sort);
    window.history.replaceState(window.history.state, "", url);
  }, [status, make, q, sort]);

  const change = (fn: () => void) => {
    fn();
    setRound((r) => r + 1);
    // bring the results into view if we're below them
    const el = top.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: "smooth" });
  };

  const reset = () =>
    change(() => {
      setStatus("all");
      setMake(null);
      setQ("");
      setSort("rec");
    });

  return (
    <section id="ponuda" className="mt-7 scroll-mt-[var(--header)] lg:mt-14">
      {/* ---------- Toolbar: pinned under the header ---------- */}
      <div ref={top} className="sticky top-[var(--header)] z-20 scroll-mt-[var(--header)] border-b border-line bg-ink/[0.97]">
        <div className="mx-auto flex max-w-[1440px] gap-2 px-gutter pt-2.5">
          <label className="relative flex min-w-0 flex-1 items-center">
            <SearchIcon width={18} height={18} className="pointer-events-none absolute left-3 text-mute" />
            <span className="sr-only">Pretraga</span>
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setRound((r) => r + 1);
              }}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              placeholder="Pretraži marku, model…"
              autoComplete="off"
              className="h-[42px] w-full appearance-none rounded-none border border-line-2 bg-panel pr-10 pl-10 text-base outline-none transition-colors placeholder:text-dim focus:border-cream [&::-webkit-search-cancel-button]:hidden"
            />
            {q && (
              <button
                type="button"
                onClick={() => change(() => setQ(""))}
                aria-label="Obriši pretragu"
                className="absolute right-0 grid h-[42px] w-10 place-items-center text-mute"
              >
                <CloseIcon width={16} height={16} />
              </button>
            )}
          </label>

          <label className="relative flex items-center">
            <SortIcon width={18} height={18} className="pointer-events-none absolute left-3" />
            <span className="sr-only">Sortiraj</span>
            <select
              value={sort}
              onChange={(e) => change(() => setSort(e.target.value as Sort))}
              className="h-[42px] w-11 cursor-pointer appearance-none rounded-none border border-line-2 bg-panel pl-11 text-sm text-transparent lg:w-56 lg:pr-3.5 lg:pl-[42px] lg:text-cream"
            >
              {SORTS.map((s) => (
                <option key={s.id} value={s.id} className="bg-panel text-cream">
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mx-auto max-w-[1440px] py-2.5">
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-gutter" role="group" aria-label="Filteri">
            <Chip on={status === "all"} onClick={() => change(() => setStatus("all"))} label="Sve" n={counts.all} />
            <Chip on={status === "sale"} onClick={() => change(() => setStatus("sale"))} label="U ponudi" n={counts.sale} />
            <Chip on={status === "sold"} onClick={() => change(() => setStatus("sold"))} label="Prodato" n={counts.sold} />
            <span className="mx-1 w-px flex-none bg-line-2" aria-hidden />
            {counts.makes.map(([m, n]) => (
              <Chip key={m} on={make === m} onClick={() => change(() => setMake(make === m ? null : m))} label={m} n={n} />
            ))}
          </div>
        </div>
      </div>

      {/* ---------- Results ---------- */}
      <div className="mx-auto max-w-[1440px] px-gutter">
        <p className="pt-4 pb-3 text-[13px] text-mute" aria-live="polite">
          <b key={shown.length} className="inline-block animate-fade-up font-semibold text-cream tabular-nums">
            {shown.length}
          </b>{" "}
          {vozila(shown.length)}
        </p>

        {shown.length > 0 ? (
          <div key={round} className="grid grid-cols-2 gap-x-2.5 gap-y-[22px] sm:grid-cols-3 sm:gap-x-3.5 sm:gap-y-8 lg:grid-cols-4 lg:gap-x-[18px] lg:gap-y-10">
            {shown.map((car, i) => (
              <Fragment key={car.slug}>
                {plain && i === 4 && <Promo kind="import" />}
                {plain && i === 10 && <Promo kind="leasing" />}
                <div className={round && i < 8 ? "animate-fade-up" : undefined} style={round ? { animationDelay: `${Math.min(i, 7) * 30}ms` } : undefined}>
                  <CarCard car={car} eager={i < 2} />
                </div>
              </Fragment>
            ))}
          </div>
        ) : (
          <div className="grid justify-items-start gap-3 py-10">
            <p className="display text-[28px]">Nema rezultata</p>
            <p className="text-mute">Probajte drugu pretragu ili nam pišite — dovezemo auto po želji.</p>
            <button type="button" onClick={reset} className="btn btn-ghost">
              Poništi filtere
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function Chip({ on, onClick, label, n }: { on: boolean; onClick: () => void; label: string; n: number }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`press flex h-[34px] flex-none items-center gap-1.5 border px-[13px] text-[13px] whitespace-nowrap transition-colors ${
        on ? "border-cream bg-cream text-ink" : "border-line-2 hover:border-cream"
      }`}
    >
      {label} <i className={`text-[11px] not-italic tabular-nums ${on ? "text-ink/55" : "text-mute"}`}>{n}</i>
    </button>
  );
}

/** Same size as a card, placed between cars in the default view */
function Promo({ kind }: { kind: "import" | "leasing" }) {
  const imp = kind === "import";
  return (
    <a
      id={imp ? "uvoz" : "lizing"}
      href={waLink(imp ? "Zdravo, zanima me uvoz automobila po želji." : "Zdravo, zanima me kupovina preko lizinga.")}
      target="_blank"
      rel="noopener"
      className={`group press relative flex aspect-[4/5] scroll-mt-[calc(var(--header)+120px)] flex-col gap-2 overflow-hidden border border-line-2 p-3.5 transition-colors hover:border-cream sm:p-[22px] ${
        imp
          ? "bg-[radial-gradient(120%_70%_at_100%_0%,rgba(255,255,255,.09),transparent_60%),var(--color-panel)]"
          : "bg-[radial-gradient(120%_70%_at_0%_100%,rgba(37,211,102,.14),transparent_60%),var(--color-panel)]"
      }`}
    >
      {imp ? <CarIcon width={28} height={28} className="mb-auto text-mute" /> : <CardIcon width={28} height={28} className="mb-auto text-mute" />}
      <span className="eyebrow">{imp ? "Uvoz po želji" : "Lizing"}</span>
      <span className="display text-[clamp(18px,5vw,30px)] leading-[1.02]">
        {imp ? "Nema ga u ponudi? Dovezemo ga." : "Vozite odmah, plaćajte na rate."}
      </span>
      <span className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase">
        {imp ? "Pošalji upit" : "Pitaj za uslove"}
        <ArrowIcon width={14} height={14} className="transition-transform duration-300 group-hover:translate-x-1" />
      </span>
    </a>
  );
}

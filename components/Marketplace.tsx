"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { vozila } from "@/lib/format";
import type { CardCar } from "@/lib/listing";
import { waLink } from "@/lib/site";
import { CarCard } from "./CarCard";
import { ArrowIcon, CarIcon, CardIcon, CloseIcon, FilterIcon, SearchIcon } from "./icons";

type Sort = "rec" | "price-asc" | "price-desc" | "km" | "year";

const SORTS: { id: Sort; label: string }[] = [
  { id: "rec", label: "Preporučeno" },
  { id: "price-asc", label: "Najniža cijena" },
  { id: "price-desc", label: "Najviša cijena" },
  { id: "km", label: "Najmanje kilometara" },
  { id: "year", label: "Najnovije godište" },
];

type Filters = { cond: string | null; body: string | null; fuel: string | null; max: number | null };
const NO_FILTERS: Filters = { cond: null, body: null, fuel: null, max: null };
const PRICE_STEPS = [20000, 30000, 50000, 80000];
const activeCount = (f: Filters) => Object.values(f).filter((v) => v !== null).length;
// "Cijena do" leaves out cars with the price on request
const matches = (c: CardCar, f: Filters) =>
  (!f.cond || c.condition === f.cond) &&
  (!f.body || c.body === f.body) &&
  (!f.fuel || c.fuel === f.fuel) &&
  (!f.max || (c.price !== null && c.price <= f.max));

// Search ignores accents: "zuta" finds "žuta"
const fold = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "dj");

/**
 * The catalogue: brand tabs, search and sorting on top, then the cars for sale (big),
 * the services band, and the sold cars as an archive (small).
 */
export function Marketplace({ cars }: { cars: CardCar[] }) {
  const [make, setMake] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("rec");
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  // bumps on every change so the new results animate in (not on first load)
  const [round, setRound] = useState(0);
  const top = useRef<HTMLDivElement>(null);

  const makes = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of cars) m.set(c.make, (m.get(c.make) ?? 0) + 1);
    return [...m].sort((a, b) => b[1] - a[1]);
  }, [cars]);

  // brand + search + filters (sorting comes after)
  const pick = useCallback(
    (f: Filters) => {
      const words = fold(q.trim()).split(/\s+/).filter(Boolean);
      return cars.filter(
        (c) =>
          (!make || c.make === make) &&
          matches(c, f) &&
          words.every((w) => fold(`${c.make} ${c.model} ${c.year} ${c.engine} ${c.fuel} ${c.body}`).includes(w)),
      );
    },
    [cars, make, q],
  );

  const shown = useMemo(() => {
    const list = pick(filters);
    const order = new Map(cars.map((c, i) => [c.slug, i]));
    const val = (c: CardCar) => {
      if (sort === "price-asc" || sort === "price-desc") {
        if (c.price === null) return Infinity; // "na upit" last
        return sort === "price-asc" ? c.price : -c.price;
      }
      if (sort === "km") return c.km ?? Infinity;
      if (sort === "year") return -c.year;
      return order.get(c.slug)!;
    };
    return list.sort((a, b) => val(a) - val(b) || order.get(a.slug)! - order.get(b.slug)!);
  }, [cars, pick, filters, sort]);

  const forSale = shown.filter((c) => !c.sold);
  const sold = shown.filter((c) => c.sold);
  const plain = !make && !q.trim() && sort === "rec" && !activeCount(filters);

  // Filters live in the address, so "back" from a car returns to the same list
  const loaded = useRef(false);
  useEffect(() => {
    // lets the car page's back button know the list is one step back
    try {
      sessionStorage.setItem("ap:list", "1");
    } catch {}
    // The page is pre-rendered without filters; a shared/returned link like
    // ?marka=Audi&sort=km is applied once here, after the first paint.
    const p = new URLSearchParams(window.location.search);
    const m = p.get("marka");
    const so = p.get("sort") as Sort | null;
    /* eslint-disable react-hooks/set-state-in-effect -- reading the address bar once on load */
    if (m && cars.some((c) => c.make === m)) setMake(m);
    if (p.get("q")) setQ(p.get("q")!);
    if (so && SORTS.some((x) => x.id === so)) setSort(so);
    const has = (key: "condition" | "body" | "fuel", v: string | null) => (v && cars.some((c) => c[key] === v) ? v : null);
    const max = Number(p.get("do"));
    const f: Filters = {
      cond: has("condition", p.get("stanje")),
      body: has("body", p.get("karoserija")),
      fuel: has("fuel", p.get("gorivo")),
      max: PRICE_STEPS.includes(max) ? max : null,
    };
    if (activeCount(f)) setFilters(f);
    /* eslint-enable react-hooks/set-state-in-effect */
    loaded.current = true;
  }, [cars]);

  useEffect(() => {
    if (!loaded.current) return;
    const url = new URL(window.location.href);
    for (const k of ["status", "marka", "q", "sort", "stanje", "karoserija", "gorivo", "do"]) url.searchParams.delete(k);
    if (make) url.searchParams.set("marka", make);
    if (q.trim()) url.searchParams.set("q", q.trim());
    if (sort !== "rec") url.searchParams.set("sort", sort);
    if (filters.cond) url.searchParams.set("stanje", filters.cond);
    if (filters.body) url.searchParams.set("karoserija", filters.body);
    if (filters.fuel) url.searchParams.set("gorivo", filters.fuel);
    if (filters.max) url.searchParams.set("do", String(filters.max));
    window.history.replaceState(window.history.state, "", url);
  }, [make, q, sort, filters]);

  const change = (fn: () => void) => {
    fn();
    setRound((r) => r + 1);
    // bring the results into view if we're below them
    const el = top.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: "smooth" });
  };

  const reset = () =>
    change(() => {
      setMake(null);
      setQ("");
      setSort("rec");
      setFilters(NO_FILTERS);
    });

  const fade = (i: number) =>
    round ? { className: i < 6 ? "animate-fade-up" : undefined, style: { animationDelay: `${Math.min(i, 5) * 40}ms` } } : {};

  return (
    <section id="ponuda" className="scroll-mt-[var(--header)]">
      {/* ---------- Toolbar: pinned under the header ---------- */}
      <div ref={top} className="follow-header sticky top-[var(--header)] z-20 scroll-mt-[var(--header)] border-b border-line bg-night">
        <div className="mx-auto flex max-w-[1440px] flex-col px-gutter lg:flex-row lg:items-center lg:gap-6">
          <div className="flex gap-2 pt-3 lg:order-2 lg:w-[460px] lg:flex-none lg:py-3">
            <label className="relative flex min-w-0 flex-1 items-center">
              <SearchIcon width={18} height={18} className="pointer-events-none absolute left-3.5 text-mute" />
              <span className="sr-only">Pretraga</span>
              <input
                type="search"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setRound((r) => r + 1);
                }}
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                placeholder="Marka, model, godište…"
                autoComplete="off"
                className="h-11 w-full min-w-0 appearance-none rounded-none border border-line-2 bg-coal pr-10 pl-11 text-base outline-none transition-colors placeholder:text-dim focus:border-fg [&::-webkit-search-cancel-button]:hidden"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => change(() => setQ(""))}
                  aria-label="Obriši pretragu"
                  className="absolute right-0 grid size-11 place-items-center text-mute hover:text-fg"
                >
                  <CloseIcon width={16} height={16} />
                </button>
              )}
            </label>

            <FilterPanel
              cars={cars}
              sort={sort}
              filters={filters}
              count={(f) => pick(f).filter((c) => !c.sold).length}
              onApply={(so, f) =>
                change(() => {
                  setSort(so);
                  setFilters(f);
                })
              }
            />
          </div>

          <div className="bleed no-scrollbar flex min-w-0 items-stretch gap-6 overflow-x-auto lg:order-1 lg:mx-0 lg:flex-1 lg:px-0" role="group" aria-label="Marke">
            <Tab on={!make} onClick={() => change(() => setMake(null))} label="Sve marke" n={cars.length} />
            {makes.map(([m, n]) => (
              <Tab key={m} on={make === m} onClick={() => change(() => setMake(make === m ? null : m))} label={m} n={n} />
            ))}
            {!plain && (
              <button type="button" onClick={reset} className="flex h-12 flex-none items-center gap-1.5 pr-1 text-[11px] font-semibold tracking-[0.16em] text-fg/80 uppercase hover:text-fg">
                <CloseIcon width={14} height={14} /> Poništi
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-gutter">
        {/* ---------- For sale: big cards ---------- */}
        <Heading eyebrow="Ponuda" title="U ponudi" n={forSale.length} />
        {forSale.length > 0 ? (
          <div key={`s${round}`} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {forSale.map((car, i) => (
              <div key={car.slug} {...fade(i)}>
                <CarCard car={car} eager={i < 1} />
              </div>
            ))}
          </div>
        ) : (
          <div className="cut relative grid justify-items-start gap-3 border border-line bg-coal p-6 lg:p-10">
            <span className="cut-line bg-line" aria-hidden />
            <p className="display chrome text-[26px]">Nema ga u ponudi?</p>
            <p className="text-mute">Pišite nam šta tražite — dovezemo ga po želji.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <a href={waLink(q ? `Zdravo, tražim: ${q}` : undefined)} target="_blank" rel="noopener" className="btn btn-wa h-11">
                Pitaj na WhatsApp-u
              </a>
              <button type="button" onClick={reset} className="btn btn-ghost h-11">
                Poništi filtere
              </button>
            </div>
          </div>
        )}

        {/* ---------- Services ---------- */}
        {plain && (
          <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:mt-24 lg:gap-5">
            <Service
              id="uvoz"
              Icon={CarIcon}
              title="Uvoz po želji"
              text="Nema ga u ponudi? Recite koji auto tražite — pronađemo ga i dovezemo."
              cta="Pošalji upit"
              message="Zdravo, zanima me uvoz automobila po želji."
            />
            <Service
              id="lizing"
              Icon={CardIcon}
              title="Lizing"
              text="Vozite odmah, plaćajte na rate. Pitajte za uslove za vaš auto."
              cta="Pitaj za uslove"
              message="Zdravo, zanima me kupovina preko lizinga."
            />
          </div>
        )}

        {/* ---------- Sold: the archive ---------- */}
        {sold.length > 0 && (
          <div id="prodato" className="scroll-mt-[calc(var(--header)+120px)]">
            <Heading eyebrow="Arhiva" title="Prodato" n={sold.length} note={`${vozila(sold.length)} našlo je novog vlasnika`} />
            <div key={`o${round}`} className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 lg:gap-3 xl:grid-cols-5">
              {sold.map((car, i) => (
                <div key={car.slug} {...fade(i)}>
                  <CarCard car={car} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/** Section title: small label and a big chrome word, the count on the right */
function Heading({ eyebrow, title, n, note }: { eyebrow: string; title: string; n: number; note?: string }) {
  return (
    <div className="flex items-end justify-between gap-4 pt-12 pb-6 lg:pt-20 lg:pb-9">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="display chrome mt-3 text-[clamp(34px,9vw,88px)] leading-[0.88]">{title}</h2>
      </div>
      <p className="max-w-[220px] pb-1 text-right text-[13px] text-mute">
        <b key={n} className="inline-block animate-fade-up font-semibold text-fg tabular-nums">{n}</b> {note ?? vozila(n)}
      </p>
    </div>
  );
}

/** Text tab with a small count; the active one is bright and underlined */
function Tab({ on, onClick, label, n }: { on: boolean; onClick: () => void; label: string; n?: number }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`relative flex h-12 flex-none items-center gap-1.5 text-[12px] font-medium tracking-[0.14em] whitespace-nowrap uppercase transition-colors duration-200 ${
        on ? "text-fg" : "text-mute hover:text-fg"
      }`}
    >
      {label}
      {n !== undefined && <sup className="text-[9px] tracking-normal tabular-nums opacity-70">{n}</sup>}
      <span className={`absolute inset-x-0 -bottom-px h-[2px] bg-fg transition-transform duration-300 ease-out-soft ${on ? "scale-x-100" : "scale-x-0"}`} />
    </button>
  );
}

/** Import / leasing: cut-corner panel */
function Service({ id, Icon, title, text, cta, message }: { id: string; Icon: typeof CarIcon; title: string; text: string; cta: string; message: string }) {
  return (
    <a
      id={id}
      href={waLink(message)}
      target="_blank"
      rel="noopener"
      className="cut reveal group relative flex min-h-[220px] scroll-mt-[calc(var(--header)+120px)] flex-col overflow-hidden border border-line bg-coal p-6 transition-colors hover:bg-steel lg:min-h-[300px] lg:p-10"
    >
      <span className="cut-line bg-line" aria-hidden />
      <Icon width={30} height={30} className="text-fg/70" />
      <span className="display chrome mt-6 text-[clamp(30px,7vw,56px)] leading-[0.95]">{title}</span>
      <span className="mt-3 max-w-[340px] text-[15px] leading-relaxed text-fg/70">{text}</span>
      <span className="relative mt-auto inline-flex items-center gap-3 self-start border-b border-fg/40 pt-8 pb-1.5 text-[12px] font-semibold tracking-[0.18em] uppercase transition-colors group-hover:border-fg">
        {cta} <ArrowIcon width={16} height={16} className="transition-transform duration-300 group-hover:translate-x-1" />
      </span>
    </a>
  );
}

/**
 * Filters and sorting in one panel (our own, the browser's select menu looks out of place):
 * a sheet from the bottom on phones, a panel under the button on bigger screens.
 * Choices are a draft until "Prikaži", which shows how many cars it will leave.
 */
function FilterPanel({
  cars,
  sort,
  filters,
  count,
  onApply,
}: {
  cars: CardCar[];
  sort: Sort;
  filters: Filters;
  count: (f: Filters) => number;
  onApply: (sort: Sort, f: Filters) => void;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);
  const [dSort, setDSort] = useState(sort);
  const [d, setD] = useState(filters);
  const btn = useRef<HTMLButtonElement>(null);
  const active = activeCount(filters) + (sort === "rec" ? 0 : 1);

  const options = useMemo(() => {
    const tally = (key: "body" | "fuel" | "condition") => {
      const m = new Map<string, number>();
      for (const c of cars) m.set(c[key], (m.get(c[key]) ?? 0) + 1);
      return [...m].sort((a, b) => b[1] - a[1]).map(([v]) => v);
    };
    return { cond: tally("condition"), body: tally("body"), fuel: tally("fuel") };
  }, [cars]);

  const toggle = () => {
    const r = btn.current?.getBoundingClientRect();
    if (r) setPos({ top: r.bottom + 6, right: window.innerWidth - r.right });
    // start from what's applied now
    setDSort(sort);
    setD(filters);
    setOpen((o) => !o);
  };

  // Escape closes; scrolling the page closes the desktop panel (it would drift away from its button)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onScroll = () => window.innerWidth >= 640 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, [open]);

  const n = count(d);
  const set = (patch: Partial<Filters>) => setD((x) => ({ ...x, ...patch }));

  return (
    <>
      <button
        ref={btn}
        type="button"
        onClick={toggle}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={active ? `Filteri (${active})` : "Filteri"}
        className={`press relative flex h-11 min-w-11 flex-none items-center justify-center gap-2 border px-3 text-[12px] font-medium tracking-[0.08em] uppercase transition-colors sm:px-4 ${
          active ? "border-fg bg-fg text-night" : "border-line-2 bg-coal hover:border-fg"
        }`}
      >
        <FilterIcon width={18} height={18} />
        <span className="hidden sm:inline">Filteri</span>
        {active > 0 && (
          <span className="absolute -top-1.5 -right-1.5 grid size-[18px] place-items-center bg-sold text-[10px] font-semibold text-white tabular-nums sm:static sm:size-auto sm:bg-transparent sm:text-[12px] sm:text-night">
            {active}
          </span>
        )}
      </button>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[60]">
            <button type="button" aria-label="Zatvori" onClick={() => setOpen(false)} className="absolute inset-0 animate-fade bg-black/60 sm:bg-black/30" />
            <div
              role="dialog"
              aria-label="Filteri"
              style={pos ? ({ "--top": `${pos.top}px`, "--right": `${pos.right}px` } as React.CSSProperties) : undefined}
              className="absolute inset-x-0 bottom-0 flex max-h-[88dvh] animate-[bar-in_0.34s_cubic-bezier(0.22,1,0.36,1)_both] flex-col border-t border-line-2 bg-coal sm:inset-x-auto sm:top-[var(--top)] sm:right-[var(--right)] sm:bottom-auto sm:max-h-[calc(100dvh-var(--top)-16px)] sm:w-[400px] sm:animate-fade-up sm:border sm:shadow-[0_24px_50px_-16px_rgba(0,0,0,.9)]"
            >
              <div className="flex items-center justify-between border-b border-line py-1 pr-1 pl-4">
                <p className="eyebrow">Filteri</p>
                <button type="button" onClick={() => setOpen(false)} aria-label="Zatvori" className="grid size-11 place-items-center text-mute hover:text-fg">
                  <CloseIcon width={18} height={18} />
                </button>
              </div>

              <div className="no-scrollbar flex-1 overflow-y-auto overscroll-contain px-4 pb-2">
                <Group label="Sortiraj">
                  {SORTS.map((x) => (
                    <Chip key={x.id} on={dSort === x.id} onClick={() => setDSort(x.id)} label={x.label} />
                  ))}
                </Group>
                <Group label="Stanje">
                  <Chip on={!d.cond} onClick={() => set({ cond: null })} label="Sve" />
                  {options.cond.map((v) => (
                    <Chip key={v} on={d.cond === v} onClick={() => set({ cond: d.cond === v ? null : v })} label={v} />
                  ))}
                </Group>
                <Group label="Karoserija">
                  <Chip on={!d.body} onClick={() => set({ body: null })} label="Sve" />
                  {options.body.map((v) => (
                    <Chip key={v} on={d.body === v} onClick={() => set({ body: d.body === v ? null : v })} label={v} />
                  ))}
                </Group>
                <Group label="Gorivo">
                  <Chip on={!d.fuel} onClick={() => set({ fuel: null })} label="Sve" />
                  {options.fuel.map((v) => (
                    <Chip key={v} on={d.fuel === v} onClick={() => set({ fuel: d.fuel === v ? null : v })} label={v} />
                  ))}
                </Group>
                <Group label="Cijena do">
                  <Chip on={!d.max} onClick={() => set({ max: null })} label="Bez limita" />
                  {PRICE_STEPS.map((v) => (
                    <Chip key={v} on={d.max === v} onClick={() => set({ max: d.max === v ? null : v })} label={`${v / 1000}.000 €`} />
                  ))}
                </Group>
              </div>

              <div className="grid grid-cols-[auto_1fr] gap-2 border-t border-line p-4 pb-[max(16px,env(safe-area-inset-bottom))] sm:pb-4">
                <button
                  type="button"
                  onClick={() => {
                    setDSort("rec");
                    setD(NO_FILTERS);
                  }}
                  className="btn btn-ghost h-12 px-5"
                >
                  Poništi
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onApply(dSort, d);
                    setOpen(false);
                  }}
                  className="btn btn-primary h-12 tabular-nums"
                >
                  {n ? `Prikaži ${n} ${vozila(n)}` : "Nema vozila u ponudi"}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-b border-line py-4 last:border-0">
      <legend className="float-left mb-3 w-full text-[10px] font-semibold tracking-[0.18em] text-mute uppercase">{label}</legend>
      <div className="clear-left flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

/** A square choice; the chosen one is filled */
function Chip({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`press flex h-10 items-center border px-3.5 text-[13px] transition-colors ${
        on ? "border-fg bg-fg font-semibold text-night" : "border-line-2 text-fg/80 hover:border-fg hover:text-fg"
      }`}
    >
      {label}
    </button>
  );
}

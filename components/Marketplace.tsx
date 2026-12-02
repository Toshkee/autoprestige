"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { vozila } from "@/lib/format";
import type { CardCar } from "@/lib/listing";
import { waLink } from "@/lib/site";
import { CarCard } from "./CarCard";
import { ArrowIcon, CarIcon, CardIcon, CheckIcon, ChevronIcon, CloseIcon, SearchIcon, SortIcon } from "./icons";

type Status = "all" | "sale" | "sold";
type Sort = "rec" | "price-asc" | "price-desc" | "km" | "year";

const SORTS: { id: Sort; label: string }[] = [
  { id: "rec", label: "Preporučeno" },
  { id: "price-asc", label: "Najniža cijena" },
  { id: "price-desc", label: "Najviša cijena" },
  { id: "km", label: "Najmanje kilometara" },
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
    <section id="ponuda" className="scroll-mt-[var(--header)] pt-9 lg:pt-16">
      <div className="mx-auto flex max-w-[1440px] items-end justify-between gap-4 px-gutter pb-4">
        <h2 className="display text-[30px] lg:text-[48px]">Ponuda</h2>
        <p className="pb-1 text-[13px] text-mute" aria-live="polite">
          <b key={shown.length} className="inline-block animate-fade-up font-semibold text-cream tabular-nums">
            {shown.length}
          </b>{" "}
          {vozila(shown.length)}
        </p>
      </div>

      {/* ---------- Toolbar: pinned under the header ---------- */}
      <div ref={top} className="sticky top-[var(--header)] z-20 scroll-mt-[var(--header)] border-b border-line bg-ink/[0.97]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-gutter py-2.5 lg:flex-row lg:items-center lg:gap-3">
          <div className="flex gap-2 lg:order-2 lg:w-[460px] lg:flex-none">
            <label className="relative flex min-w-0 flex-1 items-center">
              <SearchIcon width={18} height={18} className="pointer-events-none absolute left-4 text-mute" />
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
                className="h-11 w-full min-w-0 appearance-none rounded-full border border-transparent bg-panel-2 pr-10 pl-11 text-base outline-none transition-colors placeholder:text-dim focus:border-line-2 [&::-webkit-search-cancel-button]:hidden"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => change(() => setQ(""))}
                  aria-label="Obriši pretragu"
                  className="absolute right-1 grid size-9 place-items-center rounded-full text-mute"
                >
                  <CloseIcon width={16} height={16} />
                </button>
              )}
            </label>

            <SortMenu value={sort} onChange={(v) => change(() => setSort(v))} />
          </div>

          <div className="bleed no-scrollbar flex min-w-0 items-center gap-1.5 overflow-x-auto lg:order-1 lg:mx-0 lg:flex-1 lg:px-0" role="group" aria-label="Filteri">
            {!plain && (
              <button type="button" onClick={reset} className="press flex h-9 flex-none items-center gap-1.5 rounded-full border border-line-2 pr-3.5 pl-3 text-[13px] text-cream/80 hover:text-cream">
                <CloseIcon width={14} height={14} /> Poništi
              </button>
            )}
            <Chip on={status === "all"} onClick={() => change(() => setStatus("all"))} label="Sve" />
            <Chip on={status === "sale"} onClick={() => change(() => setStatus("sale"))} label="U ponudi" n={counts.sale} dot />
            <Chip on={status === "sold"} onClick={() => change(() => setStatus("sold"))} label="Prodato" n={counts.sold} />
            <span className="mx-1 h-5 w-px flex-none bg-line-2" aria-hidden />
            {counts.makes.map(([m, n]) => (
              <Chip key={m} on={make === m} onClick={() => change(() => setMake(make === m ? null : m))} label={m} n={n} />
            ))}
          </div>
        </div>
      </div>

      {/* ---------- Results ---------- */}
      <div className="mx-auto max-w-[1440px] px-gutter pt-5 lg:pt-8">
        {shown.length > 0 ? (
          <div key={round} className="grid grid-cols-2 gap-x-2.5 gap-y-6 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-9 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-11">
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
          <div className="grid justify-items-start gap-3 rounded-3xl bg-ink-2 p-6 ring-1 ring-line lg:p-10">
            <p className="display text-[26px]">Nema rezultata</p>
            <p className="text-mute">Nema ga u ponudi? Pišite nam — dovezemo ga po želji.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={reset} className="btn btn-soft h-11">
                Poništi filtere
              </button>
              <a href={waLink(q ? `Zdravo, tražim: ${q}` : undefined)} target="_blank" rel="noopener" className="btn btn-wa h-11">
                Pitaj na WhatsApp-u
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/** One look for every filter: soft pill, cream when on */
function Chip({ on, onClick, label, n, dot }: { on: boolean; onClick: () => void; label: string; n?: number; dot?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`press flex h-9 flex-none items-center gap-1.5 rounded-full px-4 text-[13px] whitespace-nowrap transition-colors duration-200 ${
        on ? "bg-cream font-medium text-ink" : "bg-panel-2 text-cream/80 hover:bg-[#26262b] hover:text-cream"
      }`}
    >
      {dot && <i className={`size-1.5 rounded-full ${on ? "bg-[#1f9d55]" : "bg-ok"}`} />}
      {label}
      {n !== undefined && <i className={`text-[11px] not-italic tabular-nums ${on ? "text-ink/50" : "text-dim"}`}>{n}</i>}
    </button>
  );
}

/**
 * Sorting, in our own menu (the browser's own select menu looks out of place):
 * a sheet from the bottom on phones, a small dropdown under the button on bigger screens.
 */
function SortMenu({ value, onChange }: { value: Sort; onChange: (v: Sort) => void }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const current = SORTS.find((s) => s.id === value)!;

  const toggle = () => {
    const r = btn.current?.getBoundingClientRect();
    if (r) setPos({ top: r.bottom + 8, right: window.innerWidth - r.right });
    setOpen((o) => !o);
  };

  // Escape closes; scrolling the page closes the dropdown (it would drift away from its button)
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

  return (
    <>
      <button
        ref={btn}
        type="button"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Sortiraj: ${current.label}`}
        className={`press flex h-11 flex-none items-center justify-center gap-2 rounded-full px-3 text-[13px] transition-colors sm:px-4 ${
          value === "rec" ? "bg-panel-2 hover:bg-[#26262b]" : "bg-cream font-medium text-ink"
        }`}
      >
        <SortIcon width={18} height={18} />
        <span className="hidden whitespace-nowrap sm:inline">{current.label}</span>
        <ChevronIcon width={14} height={14} className={`hidden transition-transform duration-200 sm:block ${open ? "rotate-180" : ""}`} />
      </button>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[60]">
            <button type="button" aria-label="Zatvori" onClick={() => setOpen(false)} className="absolute inset-0 animate-fade bg-black/60 sm:bg-transparent" />
            <div
              role="menu"
              aria-label="Sortiraj"
              style={pos ? ({ "--top": `${pos.top}px`, "--right": `${pos.right}px` } as React.CSSProperties) : undefined}
              className="absolute inset-x-0 bottom-0 animate-[bar-in_0.34s_cubic-bezier(0.22,1,0.36,1)_both] rounded-t-3xl bg-panel p-2 pb-[max(12px,env(safe-area-inset-bottom))] ring-1 ring-line-2 sm:inset-x-auto sm:top-[var(--top)] sm:right-[var(--right)] sm:bottom-auto sm:w-64 sm:animate-fade-up sm:rounded-2xl sm:pb-2 sm:shadow-[0_20px_50px_-12px_rgba(0,0,0,.9)]"
            >
              <span className="mx-auto mt-1 mb-2 block h-1 w-10 rounded-full bg-white/20 sm:hidden" aria-hidden />
              <p className="eyebrow px-3 pt-1 pb-2 sm:hidden">Sortiraj</p>
              {SORTS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={s.id === value}
                  onClick={() => {
                    onChange(s.id);
                    setOpen(false);
                  }}
                  className={`flex h-12 w-full items-center justify-between rounded-xl px-3 text-left text-[15px] transition-colors sm:h-10 sm:text-sm ${
                    s.id === value ? "bg-panel-2 font-medium" : "text-cream/80 hover:bg-panel-2 hover:text-cream"
                  }`}
                >
                  {s.label}
                  {s.id === value && <CheckIcon width={18} height={18} />}
                </button>
              ))}
            </div>
          </div>,
          document.body,
        )}
    </>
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
      className={`reveal group press relative flex aspect-[3/4] scroll-mt-[calc(var(--header)+140px)] flex-col gap-2 overflow-hidden rounded-2xl p-4 ring-1 ring-line transition-shadow hover:ring-cream/40 sm:p-6 ${
        imp
          ? "bg-[radial-gradient(120%_80%_at_100%_0%,rgba(255,255,255,.12),transparent_62%),var(--color-panel)]"
          : "bg-[radial-gradient(120%_80%_at_0%_100%,rgba(37,211,102,.2),transparent_62%),var(--color-panel)]"
      }`}
    >
      <span className={`mb-auto grid size-11 place-items-center rounded-full ${imp ? "bg-white/10" : "bg-wa/15 text-wa"}`}>
        {imp ? <CarIcon width={22} height={22} /> : <CardIcon width={22} height={22} />}
      </span>
      <span className="eyebrow">{imp ? "Uvoz po želji" : "Lizing"}</span>
      <span className="display text-[clamp(15px,4.2vw,26px)] leading-[1.05]">
        {imp ? "Nema ga u ponudi? Dovezemo ga." : "Vozite odmah, plaćajte na rate."}
      </span>
      <span className="mt-2 inline-flex items-center gap-2 text-[13px] font-semibold">
        {imp ? "Pošalji upit" : "Pitaj za uslove"}
        <span className="grid size-7 place-items-center rounded-full bg-cream text-ink transition-transform duration-300 group-hover:translate-x-1">
          <ArrowIcon width={14} height={14} />
        </span>
      </span>
    </a>
  );
}

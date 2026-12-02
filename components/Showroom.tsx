"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { blurBg, fmtKm, fmtPrice, pad2 } from "@/lib/format";
import type { CardCar } from "@/lib/listing";
import { ArrowIcon, ArrowLeftIcon } from "./icons";

const SECONDS = 5;

/**
 * The top of the home page: the cars for sale, one at a time, moving on by themselves.
 * Phones: full-width photo you swipe. Computers: text on the left, the whole photo on the right.
 */
export function Showroom({ cars }: { cars: CardCar[] }) {
  const track = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);

  // While it scrolls by itself the position is "in between": don't read it back
  const auto = useRef(0);

  const go = useCallback(
    (i: number) => {
      const el = track.current;
      if (!el) return;
      const next = (i + cars.length) % cars.length;
      clearTimeout(auto.current);
      auto.current = window.setTimeout(() => (auto.current = 0), 700);
      el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
      setIndex(next);
    },
    [cars.length],
  );

  // Moves on by itself, unless touched / hovered / off screen
  useEffect(() => {
    if (paused || !visible || cars.length < 2) return;
    const t = setTimeout(() => go(index + 1), SECONDS * 1000);
    return () => clearTimeout(t);
  }, [index, paused, visible, go, cars.length]);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  // Swiping by hand keeps the bars in step
  const onScroll = () => {
    const el = track.current;
    if (!el || auto.current) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== index) setIndex(i);
  };

  const hold = {
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setPaused(true),
    onPointerLeave: (e: React.PointerEvent) => e.pointerType === "mouse" && setPaused(false),
    onTouchStart: () => setPaused(true),
    onTouchEnd: () => setPaused(false),
  };
  const bar = (i: number) => (i < index ? "done" : i === index ? "on" : "off");

  if (!cars.length) return null;

  return (
    <section
      ref={root}
      aria-label="U ponudi"
      style={{ ["--dur" as string]: `${SECONDS}s` }}
      data-paused={paused || !visible ? "" : undefined}
      className="pt-[var(--header)] lg:mx-auto lg:max-w-[1440px] lg:px-gutter lg:pt-[calc(var(--header)+20px)]"
    >
      <div {...hold} className="relative overflow-hidden bg-panel lg:rounded-3xl lg:bg-ink-2 lg:ring-1 lg:ring-line">
        <div className="pointer-events-none absolute inset-x-4 top-3 z-10 flex gap-1 lg:top-10 lg:right-[50%] lg:left-12" aria-hidden>
          {cars.map((c, i) => (
            <span key={`${c.slug}-${i === index ? index : "x"}`} className="story-bar h-[3px] flex-1 overflow-hidden rounded-full bg-white/25" data-state={bar(i)}>
              <i />
            </span>
          ))}
        </div>

        <div
          ref={track}
          onScroll={onScroll}
          className="no-scrollbar flex aspect-[3/4] max-h-[calc(100svh-var(--header)-72px)] w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain sm:aspect-[4/3] lg:aspect-auto lg:h-[min(72vh,700px)] lg:max-h-none"
        >
          {cars.map((car, i) => {
            const current = i === index;
            return (
              <Link
                key={car.slug}
                href={`/vozila/${car.slug}`}
                aria-label={`${car.make} ${car.model}, ${fmtPrice(car.price)}`}
                className="group relative flex-[0_0_100%] snap-start overflow-hidden"
              >
                {/* Phones: the photo fills the slide. Computers: the whole (tall) photo on the right, text on the left. */}
                <span className="absolute inset-0 overflow-hidden lg:left-auto lg:w-[46%]">
                  {car.cover && (
                    <Image
                      src={car.cover.src}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 46vw, 100vw"
                      preload={i === 0}
                      fetchPriority={i === 0 ? "high" : undefined}
                      style={blurBg(car.cover.blur)}
                      className={`object-cover object-[50%_62%] transition-transform duration-[6s] ease-linear ${current ? "scale-100" : "scale-[1.07]"}`}
                    />
                  )}
                  <span className="absolute inset-0 hidden bg-[linear-gradient(90deg,var(--color-ink-2)_0%,transparent_22%)] lg:block" />
                </span>
                <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.4)_0%,transparent_18%,transparent_45%,rgba(0,0,0,.88)_100%)] lg:hidden" />

                <span className="absolute inset-x-4 bottom-5 flex items-end justify-between gap-4 sm:inset-x-6 lg:inset-y-0 lg:right-[50%] lg:left-12 lg:items-center">
                  <span className="flex min-w-0 flex-col gap-1">
                    <Reveal on={current} delay={0} className="text-[11px] tracking-[0.2em] text-white/75 uppercase lg:text-xs">
                      {car.make} · {car.year}
                      {car.badge && <span className="ml-2 rounded-full bg-white/15 px-2 py-0.5 text-[10px] tracking-[0.16em] text-white">{car.badge}</span>}
                    </Reveal>
                    <Reveal on={current} delay={70} className="display text-[clamp(28px,8vw,40px)] leading-none lg:mt-2 lg:text-[clamp(44px,4.4vw,72px)]">
                      {car.model}
                    </Reveal>
                    <Reveal on={current} delay={140} className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 lg:mt-5">
                      <span className="wide text-[22px] font-semibold tabular-nums lg:text-4xl">{fmtPrice(car.price)}</span>
                      <span className="text-xs text-white/70 tabular-nums lg:text-sm">
                        {fmtKm(car.km)} · {car.hp} KS
                      </span>
                    </Reveal>
                    <Reveal on={current} delay={210} className="mt-8 hidden lg:block">
                      <span className="btn btn-primary h-12 transition-transform group-hover:translate-x-1">
                        Pogledaj vozilo <ArrowIcon width={18} height={18} />
                      </span>
                    </Reveal>
                  </span>
                  <span className="grid size-12 flex-none place-items-center rounded-full bg-cream text-ink transition-transform duration-300 group-hover:scale-110 lg:hidden">
                    <ArrowIcon width={20} height={20} className="-rotate-45" />
                  </span>
                </span>
              </Link>
            );
          })}
        </div>

        {/* Computers: previous / next and the count */}
        {cars.length > 1 && (
          <div className="absolute bottom-10 left-12 hidden items-center gap-2 lg:flex">
            <button type="button" onClick={() => go(index - 1)} aria-label="Prethodno vozilo" className="press grid size-11 place-items-center rounded-full bg-panel-2 transition-colors hover:bg-[#26262b]">
              <ArrowLeftIcon width={18} height={18} />
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Sljedeće vozilo" className="press grid size-11 place-items-center rounded-full bg-panel-2 transition-colors hover:bg-[#26262b]">
              <ArrowIcon width={18} height={18} />
            </button>
            <span className="ml-2 text-xs text-mute tabular-nums">
              <b className="font-semibold text-cream">{pad2(index + 1)}</b> / {pad2(cars.length)}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}

function Reveal({ on, delay, className, children }: { on: boolean; delay: number; className?: string; children: React.ReactNode }) {
  return (
    <span
      className={`block transition-[opacity,transform] duration-500 ease-out-soft ${on ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"} ${className ?? ""}`}
      style={{ transitionDelay: on ? `${delay}ms` : "0ms" }}
    >
      {children}
    </span>
  );
}

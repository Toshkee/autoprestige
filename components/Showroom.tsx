"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { blurBg, fmtKm, fmtPrice } from "@/lib/format";
import type { CardCar } from "@/lib/listing";
import { ComingLabel } from "./ComingLabel";
import { ArrowIcon, ArrowLeftIcon } from "./icons";

const SECONDS = 5;

/**
 * The top of the home page: the cars starred in the admin (or the newest ones), one at a time, moving on by themselves.
 * Phones: full-width photo you swipe, fading into the page. Computers: the name and price on the left,
 * the photo on the right melting into the black.
 */
export function Showroom({ cars }: { cars: CardCar[] }) {
  const track = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);

  // While it scrolls by itself the position is "in between": don't read it back
  const auto = useRef(0);
  const shownIndex = useRef(0);

  // Computers: the cars cross-fade in place (no scrolling at all).
  // Phones: a swipeable row; going from the last car back to the first jumps straight there,
  // instead of rewinding past every car.
  const go = useCallback(
    (i: number) => {
      const next = (i + cars.length) % cars.length;
      const el = track.current;
      if (el && !window.matchMedia("(min-width: 1024px)").matches) {
        clearTimeout(auto.current);
        auto.current = window.setTimeout(() => (auto.current = 0), 700);
        const jump = Math.abs(next - shownIndex.current) > 1;
        el.scrollTo({ left: next * el.clientWidth, behavior: jump ? "instant" : "smooth" });
      }
      shownIndex.current = next;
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
    if (i !== index) {
      shownIndex.current = i;
      setIndex(i);
    }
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
      className="relative pt-[var(--header)]"
    >
      <div {...hold} className="relative">
        {/* Phones: progress bars over the photo */}
        <div className="pointer-events-none absolute inset-x-4 top-3.5 z-10 flex items-center gap-3 lg:hidden" aria-hidden>
          <Bars cars={cars} bar={bar} index={index} />
        </div>

        <div
          ref={track}
          onScroll={onScroll}
          className="no-scrollbar flex aspect-[3/4] max-h-[calc(100svh-var(--header)-40px)] w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain sm:aspect-[4/3] lg:relative lg:block lg:aspect-auto lg:h-[min(84vh,820px)] lg:max-h-none lg:overflow-hidden"
        >
          {cars.map((car, i) => {
            const current = i === index;
            return (
              <Link
                key={car.slug}
                href={`/vozila/${car.slug}`}
                aria-label={`${car.make} ${car.model}, ${fmtPrice(car.price)}`}
                tabIndex={current ? undefined : -1}
                className={`group relative flex-[0_0_100%] snap-start overflow-hidden lg:absolute lg:inset-0 lg:transition-opacity lg:duration-700 lg:ease-out ${
                  current ? "lg:z-[1] lg:opacity-100" : "lg:pointer-events-none lg:opacity-0"
                }`}
              >
                {/* The photo melts into the page: no box around it. Phones: it sits higher than the slide
                    (the top is only ceiling) and fades out at the bottom, so the name and price land
                    below the car instead of on it. */}
                <span className="absolute inset-x-0 -top-[14%] bottom-[14%] overflow-hidden [mask-image:linear-gradient(180deg,#000_78%,transparent)] lg:inset-y-0 lg:right-0 lg:left-auto lg:w-[60%] lg:[mask-image:linear-gradient(90deg,transparent_0%,#000_40%)]">
                  {car.cover && (
                    <Image
                      src={car.cover.src}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 60vw, 100vw"
                      preload={i === 0}
                      fetchPriority={i === 0 ? "high" : undefined}
                      style={blurBg(car.cover.blur)}
                      className={`object-cover object-[50%_62%] sm:object-[50%_72%] lg:object-[50%_62%] transition-transform duration-[6s] ease-linear ${current ? "scale-100" : "scale-[1.07]"}`}
                    />
                  )}
                </span>
                <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,11,12,.55)_0%,transparent_14%,transparent_58%,rgba(11,11,12,.85)_86%,#0b0b0c_100%)] lg:bg-[linear-gradient(180deg,transparent_70%,#0b0b0c_100%)]" />

                <span className="absolute inset-x-0 bottom-0 lg:inset-y-0 lg:flex lg:items-center">
                  <span className="mx-auto flex w-full max-w-[1440px] px-gutter pb-6 lg:pb-10">
                    <span className="relative flex w-full min-w-0 flex-col gap-1 lg:w-[56%]">
                      <Reveal on={current} delay={0} className="flex items-center gap-2.5 text-[11px] tracking-[0.22em] text-fg/70 uppercase lg:text-xs">
                        {car.make} · {car.year}
                        {car.coming ? (
                          <ComingLabel className="py-[5px] pr-[calc(8px-0.18em)] pl-2 text-[9px]" />
                        ) : (
                          car.badge && <span className="rounded-tag border border-fg/40 py-[5px] pr-[calc(8px-0.18em)] pl-2 text-[9px] leading-none font-semibold tracking-[0.18em] text-fg">{car.badge}</span>
                        )}
                      </Reveal>
                      <Reveal on={current} delay={70} className="display text-[clamp(26px,7vw,36px)] lg:mt-2 lg:text-[clamp(36px,3.2vw,52px)]">
                        {car.model}
                      </Reveal>
                      <Reveal on={current} delay={140} className="mt-3.5 flex items-center gap-x-3 sm:gap-x-4 lg:mt-6 lg:flex-wrap lg:gap-y-2">
                        <span className="tag flex-none px-4 py-[11px] text-[20px] whitespace-nowrap font-semibold tabular-nums lg:px-5 lg:py-3 lg:text-[28px]">{fmtPrice(car.price)}</span>
                        <span className="min-w-0 text-xs leading-snug text-fg/70 tabular-nums lg:text-sm">
                          {fmtKm(car.km)} · {car.hp} KS<span className="hidden min-[400px]:inline lg:inline"> · {car.engine}</span>
                        </span>
                        <span className="ml-auto grid size-11 flex-none place-items-center rounded-ui border border-fg/40 transition-colors group-active:bg-fg group-active:text-night lg:hidden">
                          <ArrowIcon width={18} height={18} className="-rotate-45" />
                        </span>
                      </Reveal>
                      <Reveal on={current} delay={210} className="mt-9 hidden lg:block">
                        <span className="inline-flex items-center gap-3 border-b border-fg/40 pb-1.5 text-[12px] font-semibold tracking-[0.18em] uppercase transition-colors group-hover:border-fg">
                          Pogledaj vozilo <ArrowIcon width={16} height={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                        </span>
                      </Reveal>
                    </span>
                  </span>
                </span>
              </Link>
            );
          })}
        </div>

        {/* Computers: bars, count and previous / next at the top left */}
        {cars.length > 1 && (
          <div className="pointer-events-none absolute inset-x-0 top-8 hidden lg:block">
            <div className="mx-auto flex max-w-[1440px] items-center gap-5 px-gutter">
              <div className="flex w-[40%] items-center gap-3" aria-hidden>
                <Bars cars={cars} bar={bar} index={index} />
              </div>
              <div className="pointer-events-auto flex gap-2">
                <button type="button" onClick={() => go(index - 1)} aria-label="Prethodno vozilo" className="press grid size-11 place-items-center rounded-ui border border-line-2 transition-colors hover:border-fg hover:bg-fg hover:text-night">
                  <ArrowLeftIcon width={18} height={18} />
                </button>
                <button type="button" onClick={() => go(index + 1)} aria-label="Sljedeće vozilo" className="press grid size-11 place-items-center rounded-ui border border-line-2 transition-colors hover:border-fg hover:bg-fg hover:text-night">
                  <ArrowIcon width={18} height={18} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Bars({ cars, bar, index }: { cars: CardCar[]; bar: (i: number) => string; index: number }) {
  return (
    <>
      <span className="flex flex-1 gap-1">
        {cars.map((c, i) => (
          <span key={`${c.slug}-${i === index ? index : "x"}`} className="story-bar h-[2px] flex-1 overflow-hidden bg-white/20 text-white" data-state={bar(i)}>
            <i />
          </span>
        ))}
      </span>
      <span className="text-[11px] font-medium tracking-[0.12em] text-white tabular-nums">
        {index + 1} / {cars.length}
      </span>
    </>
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

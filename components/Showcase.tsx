"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { blurBg, fmtKm, fmtPrice } from "@/lib/format";
import type { CardCar } from "@/lib/listing";
import { ArrowIcon } from "./icons";

const SECONDS = 5;

/** Story-style showcase of the cars for sale: swipe, or it moves on by itself. */
export function Showcase({ cars }: { cars: CardCar[] }) {
  const track = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);

  // While it scrolls by itself, the scroll position is "in between": don't read it back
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

  // Moves on by itself, unless touched / hovered / scrolled off screen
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

  return (
    <div
      ref={root}
      className="relative overflow-hidden bg-panel"
      style={{ ["--dur" as string]: `${SECONDS}s` }}
      data-paused={paused || !visible ? "" : undefined}
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex gap-1" aria-hidden>
        {cars.map((c, i) => (
          <span
            key={`${c.slug}-${i === index ? index : "x"}`}
            className="story-bar h-0.5 flex-1 overflow-hidden bg-white/30"
            data-state={i < index ? "done" : i === index ? "on" : "off"}
          >
            <i />
          </span>
        ))}
      </div>

      <div ref={track} onScroll={onScroll} className="no-scrollbar flex aspect-[4/5] snap-x snap-mandatory overflow-x-auto overscroll-x-contain">
        {cars.map((car, i) => {
          const current = i === index;
          return (
            <Link
              key={car.slug}
              href={`/vozila/${car.slug}`}
              aria-label={`${car.make} ${car.model}, ${fmtPrice(car.price)}`}
              className="group relative flex-[0_0_100%] snap-start overflow-hidden"
            >
              {car.cover && (
                <Image
                  src={car.cover.src}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 460px, 100vw"
                  preload={i === 0}
                  fetchPriority={i === 0 ? "high" : undefined}
                  style={blurBg(car.cover.blur)}
                  className={`object-cover transition-transform duration-[6s] ease-linear ${current ? "scale-100" : "scale-[1.06]"}`}
                />
              )}
              <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.35)_0%,transparent_22%,transparent_48%,rgba(0,0,0,.85)_100%)]" />

              <span className="absolute inset-x-4 bottom-[18px] flex flex-col gap-1">
                {car.badge && (
                  <Reveal on={current} delay={0} className="mb-1 self-start border border-white/40 px-2 py-1 text-[10px] font-semibold tracking-[0.2em] uppercase">
                    {car.badge}
                  </Reveal>
                )}
                <Reveal on={current} delay={60} className="text-[11px] tracking-[0.2em] text-white/75 uppercase">
                  {car.make} · {car.year}
                </Reveal>
                <Reveal on={current} delay={120} className="display text-[clamp(26px,7.4vw,36px)] leading-none">
                  {car.model}
                </Reveal>
                <Reveal on={current} delay={180} className="mt-2 flex items-baseline justify-between gap-3">
                  <span className="wide text-[22px] font-semibold tabular-nums">{fmtPrice(car.price)}</span>
                  <span className="text-xs text-white/70 tabular-nums">
                    {fmtKm(car.km)} · {car.hp} KS
                  </span>
                </Reveal>
              </span>

              <span className="absolute top-7 right-3.5 grid size-10 place-items-center border border-white/35 bg-black/35 transition-transform duration-300 group-hover:scale-105">
                <ArrowIcon width={18} height={18} className="-rotate-45" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function Reveal({ on, delay, className, children }: { on: boolean; delay: number; className?: string; children: React.ReactNode }) {
  return (
    <span
      className={`block transition-[opacity,transform] duration-500 ease-out-soft ${on ? "translate-y-0 opacity-100" : "translate-y-2.5 opacity-0"} ${className ?? ""}`}
      style={{ transitionDelay: on ? `${delay}ms` : "0ms" }}
    >
      {children}
    </span>
  );
}

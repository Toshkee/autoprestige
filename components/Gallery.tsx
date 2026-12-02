"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { ViewTransition, useEffect, useRef, useState } from "react";
import { blurBg, pad2 } from "@/lib/format";
import type { Pic } from "@/lib/photos";
import { ArrowIcon, ArrowLeftIcon, CloseIcon, ShareIcon } from "./icons";

/**
 * Car photos: swipe on phones (arrows + thumbnails on computers), tap for fullscreen.
 * The first photo shares its name with the card photo, so it grows out of the card.
 */
export function Gallery({ slug, name, pics, sold }: { slug: string; name: string; pics: Pic[]; sold: boolean }) {
  const router = useRouter();
  const track = useRef<HTMLDivElement>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const dots = useRef<HTMLDivElement>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const vTrack = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [v, setV] = useState(0);
  const auto = useRef(0);
  const total = pics.length;

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const next = (i + total) % total;
    clearTimeout(auto.current);
    auto.current = window.setTimeout(() => (auto.current = 0), 600);
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    setIndex(next);
  };

  const onScroll = () => {
    const el = track.current;
    if (!el || auto.current) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== index) setIndex(i);
  };

  // Keep the active thumbnail and dot in view
  useEffect(() => {
    const th = thumbs.current?.children[index] as HTMLElement | undefined;
    if (th) thumbs.current!.scrollTo({ left: th.offsetLeft - 120, behavior: "smooth" });
    dots.current?.scrollTo({ left: Math.max(0, (index - 4) * 11), behavior: "smooth" });
  }, [index]);

  // Arrow keys
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (viewer.current?.open) return;
      if (e.key === "ArrowLeft") go(index - 1);
      if (e.key === "ArrowRight") go(index + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const open = (i: number) => {
    viewer.current?.showModal();
    setV(i);
    requestAnimationFrame(() => vTrack.current?.scrollTo({ left: i * vTrack.current.clientWidth, behavior: "instant" }));
  };

  const back = () => {
    // Came from the list in this visit: go back (keeps its scroll and filters).
    // Opened from a shared link: go to the list instead of leaving the site.
    let fromList = false;
    try {
      fromList = sessionStorage.getItem("ap:list") === "1";
    } catch {}
    if (fromList && window.history.length > 1) router.back();
    else router.push("/#ponuda");
  };

  const share = async () => {
    const data = { title: document.title, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else await navigator.clipboard.writeText(data.url);
    } catch {}
  };

  return (
    <section aria-label="Fotografije">
      <div className="group/stage relative overflow-hidden bg-panel lg:rounded-3xl">
        <div
          ref={track}
          onScroll={onScroll}
          className="no-scrollbar flex aspect-[3/4] max-h-[76svh] w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain lg:aspect-[4/5] lg:max-h-[calc(100vh-var(--header)-150px)]"
        >
          {pics.map((pic, i) => {
            const img = (
              <Image
                src={pic.src}
                alt={`${name}, fotografija ${i + 1}`}
                fill
                sizes="(min-width: 1024px) 58vw, 100vw"
                preload={i === 0}
                fetchPriority={i === 0 ? "high" : undefined}
                style={blurBg(pic.blur)}
                className="object-cover"
              />
            );
            return (
              <button
                key={pic.src}
                type="button"
                onClick={() => open(i)}
                aria-label={`Fotografija ${i + 1} preko cijelog ekrana`}
                className="relative flex-[0_0_100%] cursor-zoom-in snap-center"
              >
                {i === 0 ? (
                  <ViewTransition name={`car-${slug}`} share="morph" default="none">
                    {img}
                  </ViewTransition>
                ) : (
                  img
                )}
              </button>
            );
          })}
        </div>

        <FloatButton onClick={back} label="Nazad" className="left-3 lg:hidden">
          <ArrowLeftIcon />
        </FloatButton>
        <FloatButton onClick={share} label="Podijeli" className="right-3">
          <ShareIcon />
        </FloatButton>
        {sold && (
<span className="stamp text-sm md:text-base">Prodato</span>
        )}

        <div ref={dots} className="no-scrollbar absolute bottom-9 left-1/2 lg:bottom-4 flex max-w-[60%] -translate-x-1/2 gap-[5px] overflow-hidden" aria-hidden>
          {pics.map((p, i) => (
            <i key={p.src} className={`h-1.5 flex-none rounded-full transition-all duration-300 ${i === index ? "w-[18px] bg-white" : "w-1.5 bg-white/40"}`} />
          ))}
        </div>
        <span className="absolute right-3 bottom-8 rounded-full bg-ink/60 px-2.5 py-1 text-[11px] lg:bottom-3 tracking-[0.08em] text-white/70 tabular-nums">
          <b className="font-semibold text-white">{pad2(index + 1)}</b>/{pad2(total)}
        </span>

        {total > 1 && (
          <>
            <ArrowButton onClick={() => go(index - 1)} label="Prethodna" className="left-3">
              <ArrowLeftIcon />
            </ArrowButton>
            <ArrowButton onClick={() => go(index + 1)} label="Sljedeća" className="right-3">
              <ArrowIcon />
            </ArrowButton>
          </>
        )}
      </div>

      {/* Thumbnails (computers) */}
      <div ref={thumbs} className="no-scrollbar mt-2 hidden gap-2 overflow-x-auto lg:flex">
        {pics.map((pic, i) => (
          <button
            key={pic.src}
            type="button"
            onClick={() => go(i)}
            aria-label={`Fotografija ${i + 1}`}
            aria-current={i === index}
            className={`relative aspect-[3/4] w-[72px] flex-none overflow-hidden rounded-xl bg-panel transition-opacity ${i === index ? "opacity-100" : "opacity-40 hover:opacity-90"}`}
          >
            <Image src={pic.src} alt="" fill sizes="72px" className="object-cover" />
          </button>
        ))}
      </div>

      {/* Fullscreen: native swipe between photos */}
      <dialog
        ref={viewer}
        aria-label="Fotografije"
        onClose={() => go(v)}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-black p-0 text-white backdrop:bg-black open:animate-fade"
      >
        <div
          ref={vTrack}
          onScroll={(e) => setV(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto"
        >
          {pics.map((pic, i) => (
            <div key={pic.src} className="relative flex-[0_0_100%] snap-center">
              <Image src={pic.src} alt={`${name}, fotografija ${i + 1}`} fill sizes="100vw" className="object-contain" />
            </div>
          ))}
        </div>
        <span className="absolute top-5 left-4 rounded-full bg-ink/60 px-2.5 py-1 text-[11px] tracking-[0.08em] text-white/70 tabular-nums">
          <b className="font-semibold text-white">{pad2(v + 1)}</b>/{pad2(total)}
        </span>
        <FloatButton onClick={() => viewer.current?.close()} label="Zatvori" className="right-3">
          <CloseIcon />
        </FloatButton>
      </dialog>
    </section>
  );
}

function FloatButton({ onClick, label, className, children }: { onClick: () => void; label: string; className: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`press absolute top-3 z-10 grid size-10 place-items-center rounded-full bg-ink/60 text-white ${className}`}
    >
      {children}
    </button>
  );
}

function ArrowButton({ onClick, label, className, children }: { onClick: () => void; label: string; className: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`absolute top-1/2 z-10 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-ink/60 text-white opacity-0 transition-opacity duration-300 group-hover/stage:opacity-100 hover:bg-ink/90 focus-visible:opacity-100 lg:grid ${className}`}
    >
      {children}
    </button>
  );
}

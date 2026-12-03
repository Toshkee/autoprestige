"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { site, waLink } from "@/lib/site";
import { PhoneIcon, WhatsAppIcon } from "./icons";

/**
 * No menu, like a showroom door: the logo, and the two ways to reach them (call, WhatsApp).
 * Slides away while scrolling down (more room for the cars) and comes back on the way up;
 * the catalogue's filter bar follows it (see `follow-header` in globals.css).
 */
export function Header() {
  const pathname = usePathname();

  useEffect(() => {
    const html = document.documentElement;
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const d = y - last;
      if (Math.abs(d) < 6) return;
      // only touches the DOM when the state flips
      const hide = d > 0 && y > 140;
      if (hide !== html.hasAttribute("data-header-hidden")) html.toggleAttribute("data-header-hidden", hide);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      html.removeAttribute("data-header-hidden");
    };
  }, []);

  return (
    <header className="site-header fixed inset-x-0 top-0 z-50 border-b border-line bg-night">
      <div className="mx-auto flex h-[var(--header)] max-w-[1440px] items-center justify-between gap-4 px-gutter">
        {/* The client's own logo: winged emblem + its lettering ("Auto Prestige / Vožnja bez ograničenja") */}
        <Link
          href="/"
          onClick={(e) => {
            // Already on the home page: glide back to the top instead of reloading it
            if (pathname === "/") {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          className="press flex min-w-0 items-center gap-3"
          aria-label="Auto Prestige, početna"
        >
          <Image src="/img/emblem.png" alt="" width={384} height={124} loading="eager" className="h-[28px] w-auto flex-none md:h-[34px]" />
          <span className="h-7 w-px flex-none bg-line-2" aria-hidden />
          <span className="flex flex-col items-start gap-[5px]">
            <span className="logo-name text-[16px] md:text-[19px]">Auto Prestige</span>
            <span className="logo-tag text-[7.2px] tracking-[0.26em] md:text-[8.55px]">Vožnja bez ograničenja</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <a
            href={site.phoneHref}
            aria-label={`Pozovite ${site.phone}`}
            className="press flex size-10 items-center justify-center gap-2 rounded-ui border border-line-2 transition-colors hover:border-fg md:h-11 md:w-auto md:px-4"
          >
            <PhoneIcon width={17} height={17} />
            <span className="hidden text-[13px] font-medium tabular-nums md:inline">{site.phone}</span>
          </a>
          <a
            href={waLink()}
            target="_blank"
            rel="noopener"
            aria-label="WhatsApp"
            className="press flex size-10 items-center justify-center gap-2 rounded-ui bg-wa text-[#04170b] transition-colors hover:bg-[#36e077] md:h-11 md:w-auto md:px-4"
          >
            <WhatsAppIcon width={18} height={18} />
            <span className="hidden text-[11px] font-semibold tracking-[0.14em] uppercase md:inline">WhatsApp</span>
          </a>
        </div>
      </div>
    </header>
  );
}

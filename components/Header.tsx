"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { site, waLink } from "@/lib/site";
import { ArrowIcon, CloseIcon, InstagramIcon, MenuIcon, PhoneIcon, WhatsAppIcon } from "./icons";

const nav = [
  { href: "/#ponuda", label: "Ponuda" },
  { href: "/#uvoz", label: "Uvoz po želji" },
  { href: "/#lizing", label: "Lizing" },
  { href: "#kontakt", label: "Kontakt" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close the phone menu when the page changes
  const [path, setPath] = useState(pathname);
  if (path !== pathname) {
    setPath(pathname);
    setOpen(false);
  }

  // Freeze the page behind the open menu; Escape closes it
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="relative z-10 flex h-[var(--header)] items-center justify-between gap-4 border-b border-line bg-night px-gutter">
        {/* The client's own logo: winged emblem + its lettering ("Auto Prestige / Vožnja bez ograničenja") */}
        <Link
          href="/"
          onClick={(e) => {
            // Already on the home page: glide back to the top instead of reloading it
            if (pathname === "/") {
              e.preventDefault();
              setOpen(false);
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

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Glavni meni">
          {nav.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="group relative py-2 text-[12px] font-medium tracking-[0.14em] whitespace-nowrap text-fg/65 uppercase transition-colors hover:text-fg"
            >
              {l.label}
              <span className="absolute inset-x-0 bottom-0 h-px origin-right scale-x-0 bg-current transition-transform duration-300 group-hover:origin-left group-hover:scale-x-100" />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href={site.phoneHref} className="hidden h-11 items-center gap-2 px-3 text-[13px] font-medium tabular-nums text-fg/80 transition-colors hover:text-fg xl:flex">
            <PhoneIcon width={16} height={16} /> {site.phone}
          </a>
          <a href={waLink()} target="_blank" rel="noopener" className="btn btn-ghost hidden h-11 px-5 lg:inline-flex">
            <WhatsAppIcon className="text-wa" /> WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="Meni"
            aria-expanded={open}
            className="press -mr-2 grid size-11 place-items-center lg:hidden"
          >
            {open ? <CloseIcon width={22} height={22} /> : <MenuIcon width={24} height={24} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-x-0 top-[var(--header)] bottom-0 flex animate-fade flex-col bg-night lg:hidden">
          <nav className="flex flex-col px-gutter pt-2" aria-label="Meni">
            {nav.map((l, i) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                style={{ animationDelay: `${40 + i * 45}ms` }}
                className="display flex animate-fade-up items-center justify-between border-b border-line py-6 text-[26px]"
              >
                {l.label}
                <ArrowIcon className="text-mute" />
              </Link>
            ))}
          </nav>
          <div className="mt-auto grid grid-cols-2 gap-2 px-gutter pb-[max(20px,env(safe-area-inset-bottom))]">
            <a href={waLink()} target="_blank" rel="noopener" className="btn btn-wa col-span-2">
              <WhatsAppIcon /> Pišite na WhatsApp
            </a>
            <a href={site.phoneHref} className="btn btn-ghost px-2.5">
              <PhoneIcon /> {site.phone}
            </a>
            <a href={site.instagram} target="_blank" rel="noopener" className="btn btn-ghost px-2.5">
              <InstagramIcon /> Instagram
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

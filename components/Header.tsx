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
      <div className="relative z-10 flex h-[var(--header)] items-center justify-between gap-4 border-b border-line bg-ink px-gutter">
        {/* The client's own logo: winged emblem + its lettering ("Auto Prestige / Vožnja bez ograničenja") */}
        <Link href="/" className="press flex min-w-0 items-center gap-3" aria-label="Auto Prestige, početna">
          <Image src="/img/emblem.png" alt="" width={384} height={124} loading="eager" className="h-[28px] w-auto flex-none md:h-[32px]" />
          <span className="h-7 w-px flex-none bg-line-2" aria-hidden />
          <span className="flex flex-col items-start gap-[5px]">
            <span className="logo-name text-[16px] md:text-[18px]">Auto Prestige</span>
            <span className="logo-tag text-[7.2px] tracking-[0.26em] md:text-[8.1px]">Vožnja bez ograničenja</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Glavni meni">
          {nav.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-full px-4 py-2 text-[13px] whitespace-nowrap text-cream/75 transition-colors hover:bg-panel-2 hover:text-cream">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href={site.phoneHref} className="hidden h-10 items-center gap-2 rounded-full px-4 text-[13px] text-cream/80 tabular-nums transition-colors hover:bg-panel-2 hover:text-cream xl:flex">
            <PhoneIcon width={16} height={16} /> {site.phone}
          </a>
          <a href={waLink()} target="_blank" rel="noopener" className="btn btn-wa hidden h-10 px-4 text-[13px] lg:inline-flex">
            <WhatsAppIcon /> WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="Meni"
            aria-expanded={open}
            className="press -mr-1 grid size-10 place-items-center rounded-full bg-panel-2 lg:hidden"
          >
            {open ? <CloseIcon width={18} height={18} /> : <MenuIcon width={20} height={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-x-0 top-[var(--header)] bottom-0 flex animate-fade flex-col bg-ink lg:hidden">
          <nav className="flex flex-col gap-1.5 px-gutter pt-4" aria-label="Meni">
            {nav.map((l, i) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                style={{ animationDelay: `${40 + i * 45}ms` }}
                className="display flex animate-fade-up items-center justify-between rounded-2xl bg-ink-2 px-5 py-5 text-[22px] ring-1 ring-line"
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
            <a href={site.phoneHref} className="btn btn-soft px-2.5">
              <PhoneIcon /> {site.phone}
            </a>
            <a href={site.instagram} target="_blank" rel="noopener" className="btn btn-soft px-2.5">
              <InstagramIcon /> Instagram
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

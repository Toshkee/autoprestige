"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { site, waLink } from "@/lib/site";
import { ArrowIcon, InstagramIcon, MenuIcon, PhoneIcon, WhatsAppIcon } from "./icons";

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
      <div className="relative z-10 flex h-[var(--header)] items-center justify-between gap-4 border-b border-line bg-ink/95 px-gutter">
        <Link href="/" className="flex items-center gap-3" aria-label="Auto Prestige, početna">
          <Image src="/img/emblem.png" alt="" width={384} height={124} loading="eager" className="h-[26px] w-auto md:h-[30px]" />
          <span className="display text-[12px] tracking-[0.22em] whitespace-nowrap">Auto Prestige</span>
        </Link>

        <nav className="hidden gap-8 lg:flex" aria-label="Glavni meni">
          {nav.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="group relative text-xs font-medium tracking-[0.14em] whitespace-nowrap text-cream/75 uppercase transition-colors hover:text-cream"
            >
              {l.label}
              <span className="absolute inset-x-0 -bottom-1.5 h-px origin-right scale-x-0 bg-current transition-transform duration-300 group-hover:origin-left group-hover:scale-x-100" />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 lg:gap-5">
          <a href={site.phoneHref} className="hidden text-[13px] tracking-[0.05em] text-cream/75 tabular-nums hover:text-cream xl:block">
            {site.phone}
          </a>
          <a
            href={waLink()}
            target="_blank"
            rel="noopener"
            aria-label="WhatsApp"
            className="press flex h-[38px] items-center gap-2 border border-line-2 px-3 text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors hover:border-cream"
          >
            <WhatsAppIcon width={18} height={18} className="text-wa" />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="Meni"
            aria-expanded={open}
            className="press -mr-2.5 grid size-11 place-items-center lg:hidden"
          >
            <MenuIcon width={22} height={22} className={`transition-transform duration-300 ${open ? "rotate-90" : ""}`} />
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-x-0 top-[var(--header)] bottom-0 flex animate-fade flex-col bg-ink lg:hidden">
          <nav className="flex flex-col px-gutter pt-2" aria-label="Meni">
            {nav.map((l, i) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                style={{ animationDelay: `${60 + i * 50}ms` }}
                className="display flex animate-fade-up items-center justify-between border-b border-line py-5 text-2xl"
              >
                {l.label}
                <ArrowIcon className="text-mute" />
              </Link>
            ))}
          </nav>
          <div className="mt-auto grid grid-cols-2 gap-2 px-gutter pb-[max(20px,env(safe-area-inset-bottom))]">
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

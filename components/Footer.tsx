import Image from "next/image";
import { site, waLink } from "@/lib/site";
import { InstagramIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./icons";

/** Closing block: one chrome line and the ways to reach them */
export function Footer() {
  return (
    <footer id="kontakt" className="mt-24 scroll-mt-[var(--header)] border-t border-line bg-coal lg:mt-36">
      <div className="mx-auto max-w-[1440px] px-gutter pt-14 pb-[calc(24px+env(safe-area-inset-bottom))] lg:pt-24">
        <div className="lg:grid lg:grid-cols-[1fr_auto] lg:items-end lg:gap-16">
          <div>
            <p className="eyebrow">Kontakt</p>
            <p className="display chrome mt-4 text-[clamp(30px,8.4vw,84px)] leading-[0.95]">
              Tražite
              <br />
              sljedeći auto?
            </p>
          </div>

          <div className="mt-9 grid gap-2 sm:grid-cols-2 lg:mt-0 lg:w-[440px]">
            <a href={waLink()} target="_blank" rel="noopener" className="btn btn-wa sm:col-span-2">
              <WhatsAppIcon /> Pišite na WhatsApp
            </a>
            <a href={site.phoneHref} className="btn btn-ghost tabular-nums">
              <PhoneIcon /> {site.phone}
            </a>
            <a href={site.instagram} target="_blank" rel="noopener" className="btn btn-ghost">
              <InstagramIcon /> Instagram
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-xs text-mute lg:mt-20">
          <span className="flex items-center gap-4">
            <Image src="/img/emblem.png" alt="Auto Prestige" width={384} height={124} className="h-7 w-auto" />
            <span className="flex items-center gap-1.5">
              <PinIcon width={14} height={14} /> {site.city}, Crna Gora
            </span>
          </span>
          <span>© {new Date().getFullYear()} Auto Prestige</span>
        </div>
      </div>
    </footer>
  );
}

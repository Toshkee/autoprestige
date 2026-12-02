import Image from "next/image";
import { site, waLink } from "@/lib/site";
import { InstagramIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./icons";

export function Footer() {
  return (
    <footer id="kontakt" className="mx-auto mt-16 w-full max-w-[1440px] scroll-mt-[var(--header)] px-gutter pb-[calc(20px+env(safe-area-inset-bottom))] lg:mt-28">
      <div className="relative overflow-hidden rounded-3xl bg-[radial-gradient(90%_120%_at_100%_0%,rgba(255,255,255,.08),transparent_60%),var(--color-ink-2)] p-6 ring-1 ring-line sm:p-10 lg:grid lg:grid-cols-[1fr_auto] lg:items-end lg:gap-12 lg:p-14">
        <div>
          <p className="eyebrow">Kontakt</p>
          <p className="display mt-3 text-[clamp(26px,7vw,56px)] leading-[1.02]">
            Tražite <span className="silver">sljedeći auto?</span>
          </p>
          <p className="mt-3 flex items-center gap-2 text-sm text-mute">
            <PinIcon width={16} height={16} /> {site.city}, Crna Gora
          </p>
        </div>

        <div className="mt-7 grid gap-2 sm:grid-cols-2 lg:mt-0 lg:w-[420px]">
          <a href={waLink()} target="_blank" rel="noopener" className="btn btn-wa sm:col-span-2">
            <WhatsAppIcon /> Pišite na WhatsApp
          </a>
          <a href={site.phoneHref} className="btn btn-soft tabular-nums">
            <PhoneIcon /> {site.phone}
          </a>
          <a href={site.instagram} target="_blank" rel="noopener" className="btn btn-soft">
            <InstagramIcon /> Instagram
          </a>
        </div>
      </div>

      <div className="flex items-center justify-between px-1 pt-6 text-xs text-dim">
        <Image src="/img/emblem.png" alt="Auto Prestige" width={384} height={124} className="h-6 w-auto opacity-60" />
        <span>© {new Date().getFullYear()} Auto Prestige</span>
      </div>
    </footer>
  );
}

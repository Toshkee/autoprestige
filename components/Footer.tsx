import Image from "next/image";
import { site, waLink } from "@/lib/site";
import { InstagramIcon, PinIcon, WhatsAppIcon } from "./icons";

export function Footer() {
  return (
    <footer id="kontakt" className="mt-18 scroll-mt-[var(--header)] border-t border-line bg-ink-2 pt-12">
      <div className="mx-auto max-w-[1440px] px-gutter">
        <p className="eyebrow">Kontakt</p>
        <a href={site.phoneHref} className="display silver mt-3 block text-[clamp(40px,12vw,140px)] leading-[0.9] whitespace-nowrap tabular-nums">
          {site.phone}
        </a>

        <div className="mt-7 grid border-t border-line md:grid-cols-3">
          <a href={waLink()} target="_blank" rel="noopener" className="flex items-center gap-3 border-b border-line py-4 hover:text-white">
            <WhatsAppIcon className="text-mute" /> WhatsApp
          </a>
          <a href={site.instagram} target="_blank" rel="noopener" className="flex items-center gap-3 border-b border-line py-4 hover:text-white md:border-l md:pl-5">
            <InstagramIcon className="text-mute" /> {site.instagramHandle}
          </a>
          <span className="flex items-center gap-3 border-b border-line py-4 md:border-l md:pl-5">
            <PinIcon className="text-mute" /> {site.city}, Crna Gora
          </span>
        </div>

        <div className="flex items-center justify-between py-6 pb-[calc(24px+env(safe-area-inset-bottom))] text-xs text-dim">
          <Image src="/img/emblem.png" alt="Auto Prestige" width={384} height={124} className="h-6 w-auto opacity-70" />
          <span>© {new Date().getFullYear()} Auto Prestige</span>
        </div>
      </div>
    </footer>
  );
}

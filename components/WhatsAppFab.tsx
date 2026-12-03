"use client";

import { usePathname } from "next/navigation";
import { waLink } from "@/lib/site";
import { WhatsAppIcon } from "./icons";

/**
 * Green WhatsApp square in the corner. It shows only while the header is scrolled away
 * (the header has its own WhatsApp button), all in CSS: see `.wa-fab` in globals.css.
 * Not on car pages: they have their own call / WhatsApp bar.
 */
export function WhatsAppFab() {
  if (usePathname().startsWith("/vozila/")) return null;
  return (
    <a
      href={waLink()}
      target="_blank"
      rel="noopener"
      aria-label="Pišite nam na WhatsApp"
      className="wa-fab fixed right-4 bottom-[max(16px,env(safe-area-inset-bottom))] z-40 grid size-14 place-items-center rounded-full bg-wa text-[#04170b] shadow-[0_14px_30px_-10px_rgba(37,211,102,.5)] active:scale-95 lg:right-8 lg:bottom-8"
    >
      <WhatsAppIcon width={26} height={26} />
    </a>
  );
}

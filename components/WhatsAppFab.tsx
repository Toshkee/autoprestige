"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { waLink } from "@/lib/site";
import { WhatsAppIcon } from "./icons";

/**
 * Round WhatsApp button in the corner, shown once you scroll past the top.
 * Not on car pages: they have their own call / WhatsApp bar.
 */
export function WhatsAppFab() {
  const onCarPage = usePathname().startsWith("/vozila/");
  const [shown, setShown] = useState(false);

  useEffect(() => {
    // Only re-renders when crossing the line, not on every scroll event
    const onScroll = () => setShown(window.scrollY > 480);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (onCarPage) return null;

  return (
    <a
      href={waLink()}
      target="_blank"
      rel="noopener"
      aria-label="Pišite nam na WhatsApp"
      tabIndex={shown ? 0 : -1}
      className={`fixed right-4 bottom-[max(16px,env(safe-area-inset-bottom))] z-40 grid size-14 place-items-center rounded-full bg-wa text-[#04170b] shadow-[0_10px_30px_-8px_rgba(37,211,102,.55)] transition-[transform,opacity] duration-300 ease-out-soft active:scale-95 lg:right-8 lg:bottom-8 ${
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      <WhatsAppIcon width={26} height={26} />
    </a>
  );
}

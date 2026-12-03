import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowIcon } from "@/components/icons";

// The admin is for Auto Prestige only: keep it out of search engines
export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

/** Admin bar: no customer buttons, just the logo and a way to the site */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-night">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-3 px-gutter lg:h-16">
          <Link href="/admin" className="flex min-w-0 items-center gap-3" aria-label="Auto Prestige admin">
            <Image src="/img/emblem.png" alt="" width={384} height={124} className="h-6 w-auto flex-none" />
            <span className="h-6 w-px flex-none bg-line-2" aria-hidden />
            <span className="logo-name text-[15px]">Admin</span>
          </Link>
          <Link
            href="/"
            target="_blank"
            className="press flex h-10 items-center gap-2 rounded-ui border border-line-2 px-3.5 text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors hover:border-fg"
          >
            Sajt <ArrowIcon width={14} height={14} className="-rotate-45" />
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-gutter pt-6 pb-16 lg:pt-10">{children}</main>
    </>
  );
}

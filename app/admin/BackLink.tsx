import Link from "next/link";
import { ArrowLeftIcon } from "@/components/icons";

export function BackLink() {
  return (
    <Link href="/admin" className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-mute uppercase hover:text-fg">
      <ArrowLeftIcon width={14} height={14} /> Sva vozila
    </Link>
  );
}

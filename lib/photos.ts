import "server-only";
import manifest from "./photos.json";

/** One car photo: its address (sizes picked by lib/image-loader.ts), size and blurred preview */
export type Pic = { src: string; w: number; h: number; blur: string };

const pad = (n: number) => String(n).padStart(2, "0");

export function picsOf(slug: string): Pic[] {
  const list = (manifest as Record<string, { w: number; h: number; blur: string }[]>)[slug] ?? [];
  return list.map((p, i) => ({ src: `/cars/${slug}/${pad(i)}.webp`, w: p.w, h: p.h, blur: p.blur }));
}

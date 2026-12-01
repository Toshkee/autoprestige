"use client";

/**
 * Serves ready-made photo sizes instead of resizing on request.
 *
 * Every car photo is stored as /cars/<slug>/NN-640.webp and NN-1280.webp
 * (scripts/fetch-photos.ts). Pages use /cars/<slug>/NN.webp as the photo's
 * address; the browser asks for the width it needs and gets the closest copy.
 *
 * The 640 copy is also used for requests up to 760px: a card on a computer
 * screen asks for ~650px, and the difference can't be seen, but the 1280 copy
 * has 4x the pixels to decode, which is what made scrolling heavy.
 */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (!/^\/cars\/[a-z0-9-]+\/\d+\.webp$/.test(src)) return src;
  return src.replace(/\.webp$/, width <= 760 ? "-640.webp" : "-1280.webp");
}

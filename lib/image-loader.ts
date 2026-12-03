"use client";

/**
 * Serves ready-made photo sizes instead of resizing on request.
 *
 * Every car photo is stored in two sizes: /cars/<slug>/NN-640.webp and NN-1280.webp for the
 * first 18 cars (static files), /p/photos/<id>-640.webp and -1280.webp for photos added in the admin (R2).
 * Pages use the address without the size; the browser asks for the width it needs and gets the closest copy.
 *
 * The 640 copy is also used for requests up to 760px: a card on a computer
 * screen asks for ~650px, and the difference can't be seen, but the 1280 copy
 * has 4x the pixels to decode, which is what made scrolling heavy.
 */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  // first 18 cars (static files) or photos added in the admin (R2, JPEG on older iPhones)
  if (!/^(\/cars\/[a-z0-9-]+\/\d+|\/p\/photos\/[a-z0-9]+)\.(webp|jpg)$/.test(src)) return src;
  return src.replace(/\.(webp|jpg)$/, width <= 760 ? "-640.$1" : "-1280.$1");
}

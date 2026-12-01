// Shared by server and browser code: no car data in here, so it stays tiny.

const n = new Intl.NumberFormat("de-DE");

export const fmtPrice = (price: number | null) => (price === null ? "Cijena na upit" : `${n.format(price)} €`);
export const fmtKm = (km: number | null) => (km === null ? "—" : `${n.format(km)} km`);
export const pad2 = (i: number) => String(i).padStart(2, "0");

/** Montenegrin plural for "vozilo": 1 vozilo, 21 vozilo, otherwise vozila */
export const vozila = (count: number) => (count % 10 === 1 && count % 100 !== 11 ? "vozilo" : "vozila");

/**
 * The tiny preview under a photo while it loads, as a plain background image.
 * (next/image's own blur placeholder is an SVG blur filter: costly to draw while scrolling.)
 */
export const blurBg = (blur: string) => ({ backgroundImage: `url(${blur})`, backgroundSize: "cover" });

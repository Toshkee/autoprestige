// What a car is, and the choices the admin offers. The cars themselves live in D1 (lib/db.ts).

export const FUELS = ["Benzin", "Dizel", "Hibrid", "Električni"] as const;
export const TRANSMISSIONS = ["Automatik", "Manuelni"] as const;
export const BODIES = ["Hečbek", "Limuzina", "Karavan", "Kupe", "SUV", "Kombi"] as const;
export const DRIVES = ["Prednji", "Zadnji", "4x4"] as const;
export const BADGES = ["Novo", "Polovno", "Performance"] as const;

export type Fuel = (typeof FUELS)[number];
export type Transmission = (typeof TRANSMISSIONS)[number];
export type Body = (typeof BODIES)[number];
export type Drive = (typeof DRIVES)[number];
export type Badge = (typeof BADGES)[number];

/** One car photo: its address (sizes picked by lib/image-loader.ts), size and blurred preview */
export type Pic = { src: string; w: number; h: number; blur: string };

export type Car = {
  slug: string;
  make: string;
  model: string;
  year: number;
  km: number | null;
  hp: number;
  engine: string;
  fuel: Fuel;
  transmission: Transmission | null;
  body: Body;
  drive: Drive | null;
  color: string | null;
  /** EUR; null = "Cijena na upit" */
  price: number | null;
  sold: boolean;
  /** On its way to the showroom: listed with a "U dolasku" label (never also sold) */
  coming: boolean;
  /** Picked for the home page slider: when it was picked (slider order), or null */
  featuredAt: string | null;
  /** Last change in the admin (D1 "YYYY-MM-DD HH:MM:SS", UTC): for the sitemap */
  updatedAt: string;
  badge: Badge | null;
  description: string | null;
  pics: Pic[];
};

/** Condition: new if sold as new or never driven */
export const conditionOf = (c: Pick<Car, "badge" | "km">): "Novo" | "Polovno" => (c.badge === "Novo" || c.km === 0 ? "Novo" : "Polovno");

/**
 * Site address of a stored photo. The first 18 cars' photos are static files (public/cars/...),
 * photos added in the admin come from R2 through app/p/[...key]/route.ts.
 */
/** The large (1280px) copy of a photo, for share previews and search engines */
export const bigSrc = (src: string) => src.replace(/\.(webp|jpg)$/, "-1280.$1");

export const photoSrc = (key: string) => (key.startsWith("photos/") ? `/p/${key}` : `/${key}`);

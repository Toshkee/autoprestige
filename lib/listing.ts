import "server-only";
import { type Car, type Pic, conditionOf } from "./cars";
import { getCar, getCars } from "./db";

/** What a card needs (sent to the browser for the search/filter list; no long texts) */
export type CardCar = {
  slug: string;
  make: string;
  model: string;
  year: number;
  km: number | null;
  hp: number;
  engine: string;
  fuel: string;
  body: string;
  condition: "Novo" | "Polovno";
  price: number | null;
  sold: boolean;
  coming: boolean;
  badge: string | null;
  cover: Pic | null;
  photos: number;
};

export const toCard = (c: Car): CardCar => ({
  slug: c.slug,
  make: c.make,
  model: c.model,
  year: c.year,
  km: c.km,
  hp: c.hp,
  engine: c.engine,
  fuel: c.fuel,
  body: c.body,
  condition: conditionOf(c),
  price: c.price,
  sold: c.sold,
  coming: c.coming,
  badge: c.badge,
  cover: c.pics[0] ?? null,
  photos: c.pics.length,
});

/** Cars for sale first (newest first), then sold ones (kept as a track record) */
export const listing = async () => {
  const cars = await getCars();
  return [...cars.filter((c) => !c.sold), ...cars.filter((c) => c.sold)].map(toCard);
};
export const forSaleCards = async () => (await getCars()).filter((c) => !c.sold).map(toCard);
export { conditionOf, getCar, getCars, type Car };

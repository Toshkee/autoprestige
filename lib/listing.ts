import "server-only";
import { type Car, allCars, conditionOf, forSale, getCar, sold } from "./cars";
import { type Pic, picsOf } from "./photos";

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
  badge: string | null;
  cover: Pic | null;
  photos: number;
};

export const toCard = (c: Car): CardCar => {
  const pics = picsOf(c.slug);
  return {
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
    badge: c.badge ?? null,
    cover: pics[0] ?? null,
    photos: pics.length,
  };
};

/** Cars for sale first, then sold ones (kept as a track record) */
export const listing = () => [...forSale, ...sold].map(toCard);
export const forSaleCards = () => forSale.map(toCard);
export { allCars, conditionOf, getCar, type Car };

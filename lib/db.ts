import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { connection } from "next/server";
import { cache } from "react";
import { type Car, photoSrc } from "./cars";

/**
 * Reads cars from the D1 database (binding DB).
 *
 * Runs per request, so a change in the admin shows on the next page load.
 * `connection()` keeps these reads out of the build (there is no database there);
 * React's `cache()` lets every component in one request share a single query.
 */

type CarRow = Omit<Car, "sold" | "coming" | "pics"> & { sold: number; coming: number };
type PhotoRow = { car_slug: string; key: string; w: number; h: number; blur: string | null };

export const getCars = cache(async (): Promise<Car[]> => {
  await connection();
  const { env } = await getCloudflareContext({ async: true });
  const [cars, photos] = await env.DB.batch([
    env.DB.prepare(
      `SELECT slug, make, model, year, km, hp, engine, fuel, transmission, body, drive, color, price, sold, coming, featured_at AS featuredAt, updated_at AS updatedAt, badge, description
       FROM cars ORDER BY listed DESC`,
    ),
    env.DB.prepare("SELECT car_slug, key, w, h, blur FROM photos ORDER BY car_slug, position"),
  ]);

  const bySlug = new Map<string, Car["pics"]>();
  for (const p of photos.results as PhotoRow[]) {
    const list = bySlug.get(p.car_slug) ?? [];
    list.push({ src: photoSrc(p.key), w: p.w, h: p.h, blur: p.blur ?? "" });
    bySlug.set(p.car_slug, list);
  }
  return (cars.results as CarRow[]).map((r) => ({
    ...r,
    sold: r.sold === 1,
    coming: r.coming === 1 && r.sold !== 1,
    pics: bySlug.get(r.slug) ?? [],
  }));
});

export const getCar = async (slug: string) => (await getCars()).find((c) => c.slug === slug);

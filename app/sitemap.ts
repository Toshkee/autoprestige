import type { MetadataRoute } from "next";
import { bigSrc } from "@/lib/cars";
import { getCars } from "@/lib/db";
import { fromDb, origin } from "@/lib/origin";

/** Every page Google should know: the home page and each car (sold ones too: people search for them), with its cover photo */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [base, cars] = await Promise.all([origin(), getCars()]);
  const newest = cars.map((c) => c.updatedAt).sort().at(-1);
  return [
    { url: `${base}/`, lastModified: newest ? fromDb(newest) : undefined, changeFrequency: "daily", priority: 1 },
    ...cars.map((c) => ({
      url: `${base}/vozila/${c.slug}`,
      lastModified: fromDb(c.updatedAt),
      changeFrequency: "weekly" as const,
      priority: c.sold ? 0.3 : 0.8,
      images: c.pics.slice(0, 1).map((p) => base + bigSrc(p.src)),
    })),
  ];
}

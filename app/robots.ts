import type { MetadataRoute } from "next";
import { isLive, origin } from "@/lib/origin";

/** The real domain: everything but the admin, plus where the sitemap is. Any other address: stay away. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const base = await origin();
  if (!isLive(base)) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin" },
    sitemap: `${base}/sitemap.xml`,
  };
}

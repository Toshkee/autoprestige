import "server-only";
import { headers } from "next/headers";
import { site } from "./site";

const LIVE_HOST = new URL(site.url).host;

/**
 * The address the site is being visited at: the real domain, the workers.dev test link or localhost.
 * Links in the sitemap, share previews and Google data use it, so they always point where the visitor is.
 */
export async function origin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? LIVE_HOST;
  const local = /^(localhost|127\.|\[::1\])/.test(host);
  return `${local ? "http" : "https"}://${host}`;
}

/**
 * Only the real domain (autoprestige.me) goes into Google. The test link and localhost tell search
 * engines to stay away, so Google never lists a second copy of the site.
 */
export const isLive = (base: string) => {
  const host = new URL(base).host;
  return host === LIVE_HOST || host === `www.${LIVE_HOST}`;
};

/** D1's "YYYY-MM-DD HH:MM:SS" (UTC) as a Date */
export const fromDb = (s: string) => new Date(`${s.replace(" ", "T")}Z`);

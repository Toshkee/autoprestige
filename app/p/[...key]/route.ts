import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { NextRequest } from "next/server";

/**
 * Photos added in the admin, streamed from R2 (binding PHOTOS): photos/<id>-640.webp and -1280.webp
 * (.jpg from older iPhones). Keys never change once written (a new photo gets a new key),
 * so browsers and Cloudflare can keep them for a year.
 */
const KEY = /^photos\/[a-z0-9]{20}-(640|1280)\.(webp|jpg)$/;

export async function GET(req: NextRequest, ctx: RouteContext<"/p/[...key]">) {
  const key = (await ctx.params).key.join("/");
  if (!KEY.test(key)) return new Response("Not found", { status: 404 });

  const { env } = await getCloudflareContext({ async: true });
  const object = await env.PHOTOS.get(key, { onlyIf: req.headers });
  if (!object) return new Response("Not found", { status: 404 });

  const headers = new Headers({
    "Content-Type": object.httpMetadata?.contentType ?? (key.endsWith(".jpg") ? "image/jpeg" : "image/webp"),
    "Cache-Control": "public, max-age=31536000, immutable",
    ETag: object.httpEtag,
  });
  // `onlyIf` matched the browser's copy: no body, just "use what you have"
  if (!("body" in object)) return new Response(null, { status: 304, headers });
  return new Response(object.body, { headers });
}

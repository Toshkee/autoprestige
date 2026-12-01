import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// UI phase: cars come from lib/cars.ts, so every page is pre-rendered and served
// straight from static assets. Once cars live in D1 (admin), this becomes an R2 cache.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});

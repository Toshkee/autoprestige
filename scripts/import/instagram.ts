// Adds the cars posted on Instagram (instagram-cars.ts) with their photos, the same way the admin would:
//   photos -> R2 (photos/<id>-640.webp and -1280.webp), cars and photo rows -> D1.
//
//   node scripts/import/instagram.ts <photos dir>            local (next dev)
//   node scripts/import/instagram.ts <photos dir> --remote   the live site
//
// <photos dir> holds one folder per post, named by its code, with the photos in post order:
// <post>/00.jpg (cover), 01.jpg, ... The resized copies and their keys are kept in
// <photos dir>/out/, so running local first and then live uses the same photos and keys.
// Safe to run again: the imported cars are replaced, nothing else is touched (except the date below).
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { access, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { importCars } from "./instagram-cars.ts";

const dir = process.argv[2];
if (!dir || dir.startsWith("--")) throw new Error("usage: node scripts/import/instagram.ts <photos dir> [--remote]");
const remote = process.argv.includes("--remote");
const where = remote ? "--remote" : "--local";
const out = join(dir, "out");
const exists = (p: string) => access(p).then(() => true, () => false);

type Photo = { id: string; w: number; h: number; blur: string };
const manifestFile = join(out, "photos.json");
const manifest: Record<string, Photo[]> = JSON.parse(await readFile(manifestFile, "utf8").catch(() => "{}"));

// Same result as the admin's upload (lib/photo-prep.ts): 1280 and 640 wide, WebP, and a 16px preview
async function prepare(file: string): Promise<Photo> {
  const id = randomUUID().replace(/-/g, "").slice(0, 20);
  const big = await sharp(file).rotate().resize({ width: 1280, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
  await writeFile(join(out, `${id}-1280.webp`), big.data);
  await sharp(big.data).resize({ width: 640 }).webp({ quality: 74 }).toFile(join(out, `${id}-640.webp`));
  const blur = await sharp(big.data).resize({ width: 16 }).webp({ quality: 50 }).toBuffer();
  return { id, w: big.info.width, h: big.info.height, blur: `data:image/webp;base64,${blur.toString("base64")}` };
}

await mkdir(out, { recursive: true });
for (const car of importCars) {
  if (manifest[car.post]) continue;
  const files = (await readdir(join(dir, car.post))).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort();
  if (!files.length) throw new Error(`no photos for ${car.post}`);
  manifest[car.post] = [];
  for (const f of files) manifest[car.post].push(await prepare(join(dir, car.post, f)));
  await writeFile(manifestFile, JSON.stringify(manifest, null, 1));
  console.log(`${car.slug}: ${files.length} photos`);
}

// Photos to R2 (keys never change, so sending them again only rewrites the same files)
const entries = importCars.flatMap((c) =>
  manifest[c.post].flatMap((p) => [640, 1280].map((w) => ({ key: `photos/${p.id}-${w}.webp`, file: join(out, `${p.id}-${w}.webp`) }))),
);
for (const e of entries) if (!(await exists(e.file))) throw new Error(`missing ${e.file}`);
const bulk = join(out, "bulk.json");
await writeFile(bulk, JSON.stringify(entries));
execFileSync(
  "npx",
  ["wrangler", "r2", "bulk", "put", "autoprestige-photos", "--filename", bulk, where, "--content-type", "image/webp", "--cache-control", "public, max-age=31536000, immutable", "--concurrency", "8"],
  { stdio: "inherit" },
);

// Cars and photo rows to D1
const q = (v: string | number | null | undefined) =>
  v === null || v === undefined ? "NULL" : typeof v === "number" ? String(v) : `'${v.replace(/'/g, "''")}'`;
const slugs = importCars.map((c) => q(c.slug)).join(", ");
const oldest = importCars.map((c) => c.posted).sort()[0];
const lines = [
  `DELETE FROM photos WHERE car_slug IN (${slugs});`,
  `DELETE FROM cars WHERE slug IN (${slugs});`,
  // The first 18 cars were loaded with today's date: move them behind the Instagram posts (keeping their order)
  `UPDATE cars SET listed = datetime(listed, '-90 days') WHERE listed >= ${q(oldest)};`,
];
for (const c of importCars) {
  lines.push(
    `INSERT INTO cars (slug, make, model, year, km, hp, engine, fuel, transmission, body, drive, color, price, sold, badge, description, listed) VALUES (${[
      c.slug, c.make, c.model, c.year, c.km, c.hp, c.engine, c.fuel, c.transmission, c.body, c.drive, c.color, c.price,
      c.sold ? 1 : 0, c.badge, c.description, c.posted,
    ].map(q).join(", ")});`,
  );
  manifest[c.post].forEach((p, n) =>
    lines.push(
      `INSERT INTO photos (car_slug, key, position, w, h, blur) VALUES (${[c.slug, `photos/${p.id}.webp`, n, p.w, p.h, p.blur].map(q).join(", ")});`,
    ),
  );
}
const sql = join(out, "import.sql");
await writeFile(sql, lines.join("\n") + "\n");
execFileSync("npx", ["wrangler", "d1", "execute", "autoprestige", where, `--file=${sql}`, "-y"], { stdio: "inherit" });
console.log(`${importCars.length} cars, ${entries.length / 2} photos (${remote ? "live" : "local"})`);

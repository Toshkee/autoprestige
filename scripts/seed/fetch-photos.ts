// Copies every car photo from the old autoprestige.me into this project, resized:
//   public/cars/<slug>/NN-640.webp   (cards, thumbnails)
//   public/cars/<slug>/NN-1280.webp  (car page, fullscreen)
// and writes scripts/seed/photos.json with each photo's size and a tiny blurred preview.
//
//   node scripts/fetch-photos.ts          (skips photos already done)
//
// Placeholder for the UI phase: once the admin exists these move to Cloudflare R2.
import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import sharp from "sharp";
import { allCars } from "./cars.ts";

const SIZES = [640, 1280] as const;
const pad = (n: number) => String(n).padStart(2, "0");
const exists = (p: string) => access(p).then(() => true, () => false);

type Out = { w: number; h: number; blur: string };
const manifest: Record<string, Out[]> = {};
const prev: Record<string, Out[]> = JSON.parse(await readFile("scripts/seed/photos.json", "utf8").catch(() => "{}"));

async function one(slug: string, url: string, i: number): Promise<Out> {
  const dir = `public/cars/${slug}`;
  const done = await exists(`${dir}/${pad(i)}-1280.webp`);
  if (done && prev[slug]?.[i]) return prev[slug][i];

  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const input = Buffer.from(await res.arrayBuffer());
  const img = sharp(input).rotate(); // phone photos: apply the stored rotation
  const meta = await img.metadata();
  const portrait = (meta.orientation ?? 1) >= 5;
  const w0 = (portrait ? meta.height : meta.width) ?? 1280;
  const h0 = (portrait ? meta.width : meta.height) ?? 960;

  await mkdir(dir, { recursive: true });
  for (const w of SIZES) {
    await img
      .clone()
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: w === 640 ? 68 : 74, effort: 5 })
      .toFile(`${dir}/${pad(i)}-${w}.webp`);
  }
  const blur = await img.clone().resize(16).webp({ quality: 40 }).toBuffer();
  return { w: w0, h: h0, blur: `data:image/webp;base64,${blur.toString("base64")}` };
}

let n = 0;
const total = allCars.reduce((s, c) => s + c.photos.length, 0);
for (const car of allCars) {
  const out: Out[] = new Array(car.photos.length);
  // a few at a time per car
  for (let i = 0; i < car.photos.length; i += 6) {
    await Promise.all(
      car.photos.slice(i, i + 6).map(async (url, k) => {
        out[i + k] = await one(car.slug, url, i + k);
        n++;
      }),
    );
  }
  manifest[car.slug] = out;
  process.stdout.write(`\r${n}/${total} ${car.slug.padEnd(40)}`);
}

await writeFile("scripts/seed/photos.json", JSON.stringify(manifest));
console.log(`\ndone: ${n} photos`);

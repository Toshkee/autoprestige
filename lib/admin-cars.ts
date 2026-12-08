import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { BADGES, BODIES, DRIVES, FUELS, TRANSMISSIONS } from "./cars";

/**
 * Writing cars and photos (admin only: callers must have run requireAdmin()).
 * Every value from the browser is checked here on the server, whatever was sent.
 */

export type CarFields = {
  make: string;
  model: string;
  year: number;
  km: number | null;
  hp: number;
  engine: string;
  fuel: string;
  transmission: string | null;
  body: string;
  drive: string | null;
  color: string | null;
  price: number | null;
  sold: boolean;
  coming: boolean;
  badge: string | null;
  description: string | null;
};

/** A photo as the form sends it: its storage key, size and tiny preview */
export type PhotoInput = { key: string; w: number; h: number; blur: string | null };

export type FieldErrors = Partial<Record<keyof CarFields | "photos", string>>;

const SLUG = /^[a-z0-9-]+$/;
/** The first 18 cars' photos (static files) and photos added in the admin (R2) */
const PHOTO_KEY = /^(cars\/[a-z0-9-]+\/\d{2}\.webp|photos\/[a-z0-9]{20}\.(webp|jpg))$/;
const NEW_PHOTO_KEY = /^photos\/[a-z0-9]{20}\.(webp|jpg)$/;
const BLUR = /^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/=]{1,3000}$/;
export const SIZES = [640, 1280] as const;
const MAX_PHOTOS = 40;

/** The stored copies of a photo: photos/abc.webp -> photos/abc-640.webp, photos/abc-1280.webp */
const filesOf = (key: string) => SIZES.map((w) => key.replace(/\.(webp|jpg)$/, `-${w}.$1`));

async function cf() {
  return (await getCloudflareContext({ async: true })).env;
}

/** Reads and checks the car form. Numbers may be typed with dots or spaces ("12.500"). */
export function parseCarForm(form: FormData): { data: CarFields; photos: PhotoInput[] } | { errors: FieldErrors } {
  const errors: FieldErrors = {};
  const text = (name: keyof CarFields, max: number, required = true) => {
    const v = String(form.get(name) ?? "").trim().replace(/[ \t]+/g, " ");
    if (required && !v) errors[name] = "Obavezno polje";
    else if (v.length > max) errors[name] = `Najviše ${max} znakova`;
    return v;
  };
  const number = (name: keyof CarFields, min: number, max: number, optional = false) => {
    const raw = String(form.get(name) ?? "").trim();
    if (!raw) {
      if (!optional) errors[name] = "Obavezno polje";
      return null;
    }
    const digits = raw.replace(/[\s.,'€]/g, "");
    const n = Number(digits);
    if (!/^\d+$/.test(digits) || n < min || n > max) {
      errors[name] = `Broj od ${min.toLocaleString("de-DE")} do ${max.toLocaleString("de-DE")}`;
      return null;
    }
    return n;
  };
  const choice = (name: keyof CarFields, options: readonly string[], optional = false) => {
    const v = String(form.get(name) ?? "");
    if (optional && !v) return null;
    if (!options.includes(v)) errors[name] = "Izaberite jedno";
    return v;
  };

  let photos: PhotoInput[] = [];
  try {
    const raw = JSON.parse(String(form.get("photos") ?? "[]")) as unknown;
    if (!Array.isArray(raw) || raw.length > MAX_PHOTOS) throw new Error();
    photos = raw.map((p: { key?: unknown; w?: unknown; h?: unknown; blur?: unknown }) => {
      if (typeof p?.key !== "string" || !PHOTO_KEY.test(p.key)) throw new Error();
      const size = (v: unknown) => (typeof v === "number" && Number.isInteger(v) && v > 0 && v <= 20000 ? v : null);
      const w = size(p.w);
      const h = size(p.h);
      if (!w || !h) throw new Error();
      const blur = typeof p.blur === "string" && BLUR.test(p.blur) ? p.blur : null;
      return { key: p.key, w, h, blur };
    });
    if (new Set(photos.map((p) => p.key)).size !== photos.length) throw new Error();
  } catch {
    errors.photos = "Fotografije nijesu ispravno poslate. Osvježite stranicu i pokušajte ponovo.";
  }
  if (!errors.photos && !photos.length) errors.photos = "Dodajte bar jednu fotografiju.";

  const thisYear = new Date().getFullYear();
  const description = String(form.get("description") ?? "").trim().replace(/\r\n/g, "\n");
  if (description.length > 2000) errors.description = "Najviše 2000 znakova";
  const data: CarFields = {
    make: text("make", 40),
    model: text("model", 60),
    year: number("year", 1950, thisYear + 1) ?? 0,
    km: number("km", 0, 2_000_000, true),
    hp: number("hp", 1, 2_000) ?? 0,
    engine: text("engine", 40),
    fuel: choice("fuel", FUELS) ?? "",
    transmission: choice("transmission", TRANSMISSIONS, true),
    body: choice("body", BODIES) ?? "",
    drive: choice("drive", DRIVES, true),
    color: text("color", 30, false) || null,
    price: number("price", 1, 100_000_000, true),
    // For sale (anything unexpected counts as this), coming or sold
    sold: form.get("status") === "sold",
    coming: form.get("status") === "coming",
    badge: choice("badge", BADGES, true),
    description: description || null,
  };
  return Object.keys(errors).length ? { errors } : { data, photos };
}

// ---------- Photos ----------

const isWebp = (b: Uint8Array) =>
  b.length > 12 && String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP";
const isJpeg = (b: Uint8Array) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;

/**
 * Stores one uploaded photo (already resized on the phone) under a new random key.
 * It belongs to no car until the car is saved with it.
 */
export async function storePhoto(form: FormData): Promise<string | null> {
  const ext = form.get("ext") === "jpg" ? "jpg" : "webp";
  const files = SIZES.map((w) => form.get(String(w)));
  if (!files.every((f): f is File => f instanceof File && f.size > 0 && f.size <= 4 * 1024 * 1024)) return null;
  const bytes = await Promise.all(files.map(async (f) => new Uint8Array(await f.arrayBuffer())));
  if (!bytes.every(ext === "jpg" ? isJpeg : isWebp)) return null;

  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 20);
  const key = `photos/${id}.${ext}`;
  const env = await cf();
  const contentType = ext === "jpg" ? "image/jpeg" : "image/webp";
  await Promise.all(filesOf(key).map((k, i) => env.PHOTOS.put(k, bytes[i], { httpMetadata: { contentType } })));
  return key;
}

/** Only R2 photos are deleted; the first 18 cars' static files just stop being used */
async function deletePhotoFiles(keys: string[]) {
  const all = keys.filter((k) => NEW_PHOTO_KEY.test(k)).flatMap(filesOf);
  if (!all.length) return;
  const env = await cf();
  for (let i = 0; i < all.length; i += 1000) await env.PHOTOS.delete(all.slice(i, i + 1000));
}

/** Deletes freshly uploaded photos that ended up not being used (removed before saving) */
export async function discardPhotos(keys: string[]) {
  const fresh = keys.filter((k) => NEW_PHOTO_KEY.test(k)).slice(0, MAX_PHOTOS);
  if (!fresh.length) return;
  const env = await cf();
  const used = await env.DB.prepare(`SELECT key FROM photos WHERE key IN (${fresh.map(() => "?").join(",")})`)
    .bind(...fresh)
    .all<{ key: string }>();
  const inUse = new Set(used.results.map((r) => r.key));
  await deletePhotoFiles(fresh.filter((k) => !inUse.has(k)));
}

/**
 * Checks the photo list for a car: each photo must already be this car's, or be a
 * new upload that exists in storage and isn't used by another car.
 */
async function checkPhotos(slug: string | null, photos: PhotoInput[]) {
  const env = await cf();
  const current = slug
    ? (await env.DB.prepare("SELECT key FROM photos WHERE car_slug = ?").bind(slug).all<{ key: string }>()).results.map((r) => r.key)
    : [];
  const fresh = photos.filter((p) => !current.includes(p.key));
  for (const p of fresh) {
    if (!NEW_PHOTO_KEY.test(p.key) || !(await env.PHOTOS.head(filesOf(p.key)[0]))) return { ok: false as const };
  }
  if (fresh.length) {
    const taken = await env.DB.prepare(`SELECT COUNT(*) AS n FROM photos WHERE key IN (${fresh.map(() => "?").join(",")})`)
      .bind(...fresh.map((p) => p.key))
      .first<{ n: number }>();
    if (taken?.n) return { ok: false as const };
  }
  const removed = current.filter((k) => !photos.some((p) => p.key === k));
  return { ok: true as const, removed };
}

function photoRows(env: CloudflareEnv, slug: string, photos: PhotoInput[]) {
  return [
    env.DB.prepare("DELETE FROM photos WHERE car_slug = ?").bind(slug),
    ...photos.map((p, i) =>
      env.DB.prepare("INSERT INTO photos (car_slug, key, position, w, h, blur) VALUES (?, ?, ?, ?, ?, ?)").bind(
        slug, p.key, i, p.w, p.h, p.blur,
      ),
    ),
  ];
}

// ---------- Cars ----------

const carValues = (c: CarFields) =>
  [c.make, c.model, c.year, c.km, c.hp, c.engine, c.fuel, c.transmission, c.body, c.drive, c.color, c.price,
    c.sold ? 1 : 0, c.coming ? 1 : 0, c.badge, c.description] as const;

export type WriteResult = { ok: true; slug: string } | { ok: false; error: string };

const GONE = "Ovo vozilo više ne postoji (možda je obrisano u drugom prozoru).";
const PHOTOS_MISSING = "Neke fotografije nijesu sačuvane. Uklonite ih i dodajte ponovo.";

/** Saves the details and the photo list (order = display order, first = cover) */
export async function updateCar(slug: string, c: CarFields, photos: PhotoInput[]): Promise<WriteResult> {
  if (!SLUG.test(slug)) return { ok: false, error: GONE };
  const check = await checkPhotos(slug, photos);
  if (!check.ok) return { ok: false, error: PHOTOS_MISSING };
  const env = await cf();
  const [res] = await env.DB.batch([
    env.DB.prepare(
      `UPDATE cars SET make = ?, model = ?, year = ?, km = ?, hp = ?, engine = ?, fuel = ?, transmission = ?, body = ?,
         drive = ?, color = ?, price = ?, sold = ?, coming = ?, badge = ?, description = ?, updated_at = datetime('now')
       WHERE slug = ?`,
    ).bind(...carValues(c), slug),
    // a sold car leaves the slider (and does not come back by itself if put on sale again)
    env.DB.prepare("UPDATE cars SET featured_at = NULL WHERE slug = ? AND sold = 1").bind(slug),
    ...photoRows(env, slug, photos),
  ]);
  if (res.meta.changes !== 1) return { ok: false, error: GONE };
  await deletePhotoFiles(check.removed).catch(() => {}); // a leftover file would be harmless
  return { ok: true, slug };
}

/** URL name from the car: "Audi S5 TFSI" 2024 -> audi-s5-tfsi-2024 (-2, -3... if taken) */
async function newSlug(c: CarFields) {
  const base =
    `${c.make} ${c.model} ${c.year}`
      .replace(/đ/gi, "dj")
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60)
      .replace(/-$/, "") || "vozilo";
  const env = await cf();
  const taken = new Set(
    (await env.DB.prepare("SELECT slug FROM cars WHERE slug = ? OR slug LIKE ?").bind(base, `${base}-%`).all<{ slug: string }>()).results.map(
      (r) => r.slug,
    ),
  );
  if (!taken.has(base)) return base;
  for (let n = 2; ; n++) if (!taken.has(`${base}-${n}`)) return `${base}-${n}`;
}

/** Adds a new car (listed now, so it shows first) with its photos */
export async function createCar(c: CarFields, photos: PhotoInput[]): Promise<WriteResult> {
  const check = await checkPhotos(null, photos);
  if (!check.ok) return { ok: false, error: PHOTOS_MISSING };
  const env = await cf();
  const slug = await newSlug(c);
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO cars (make, model, year, km, hp, engine, fuel, transmission, body, drive, color, price, sold, coming,
         badge, description, slug, listed) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
    ).bind(...carValues(c), slug),
    ...photoRows(env, slug, photos),
  ]);
  return { ok: true, slug };
}

export type Status = "sale" | "coming" | "sold";

/** One tap in the list: sold, arrived (coming -> for sale), back on sale */
export async function setStatus(slug: string, status: Status): Promise<boolean> {
  if (!SLUG.test(slug) || !["sale", "coming", "sold"].includes(status)) return false;
  const env = await cf();
  const sold = status === "sold" ? 1 : 0;
  const res = await env.DB.prepare(
    `UPDATE cars SET sold = ?, coming = ?, featured_at = CASE WHEN ? = 1 THEN NULL ELSE featured_at END, updated_at = datetime('now')
     WHERE slug = ?`,
  )
    .bind(sold, status === "coming" ? 1 : 0, sold, slug)
    .run();
  return res.meta.changes === 1;
}

/** Star in the list: puts a car in the home page slider (at the end) or takes it out. Sold cars cannot be picked. */
export async function setFeatured(slug: string, on: boolean): Promise<boolean> {
  if (!SLUG.test(slug)) return false;
  const env = await cf();
  const res = await env.DB.prepare(
    on
      ? "UPDATE cars SET featured_at = strftime('%Y-%m-%d %H:%M:%f', 'now') WHERE slug = ? AND sold = 0"
      : "UPDATE cars SET featured_at = NULL WHERE slug = ?",
  )
    .bind(slug)
    .run();
  return res.meta.changes === 1;
}

/**
 * Moves a starred car one place earlier ("up") or later ("down") in the home page slider,
 * by swapping its star time with its neighbour's (the slider is ordered by star time).
 */
export async function moveFeatured(slug: string, dir: "up" | "down"): Promise<boolean> {
  if (!SLUG.test(slug) || (dir !== "up" && dir !== "down")) return false;
  const env = await cf();
  const { results } = await env.DB.prepare(
    "SELECT slug, featured_at FROM cars WHERE featured_at IS NOT NULL AND sold = 0 ORDER BY featured_at",
  ).all<{ slug: string; featured_at: string }>();
  const i = results.findIndex((r) => r.slug === slug);
  const j = dir === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= results.length) return false;
  const [a, b] = [results[i], results[j]];
  await env.DB.batch([
    env.DB.prepare("UPDATE cars SET featured_at = ? WHERE slug = ?").bind(b.featured_at, a.slug),
    env.DB.prepare("UPDATE cars SET featured_at = ? WHERE slug = ?").bind(a.featured_at, b.slug),
  ]);
  return true;
}

/** Removes the car, its photo rows and its photo files */
export async function deleteCar(slug: string): Promise<boolean> {
  if (!SLUG.test(slug)) return false;
  const env = await cf();
  const keys = (await env.DB.prepare("SELECT key FROM photos WHERE car_slug = ?").bind(slug).all<{ key: string }>()).results.map((r) => r.key);
  const [, res] = await env.DB.batch([
    env.DB.prepare("DELETE FROM photos WHERE car_slug = ?").bind(slug),
    env.DB.prepare("DELETE FROM cars WHERE slug = ?").bind(slug),
  ]);
  if (res.meta.changes !== 1) return false;
  await deletePhotoFiles(keys).catch(() => {}); // the car is gone from the site; a leftover file would be harmless
  return true;
}

// Loads the 18 cars from the old site into D1 (replacing whatever is there).
//
//   node scripts/seed/seed.ts            local database (next dev)
//   node scripts/seed/seed.ts --remote   the live database
//
// Their photos stay where they are (public/cars/<slug>/NN-640|1280.webp); only the list goes in D1.
import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { allCars } from "./cars.ts";

const remote = process.argv.includes("--remote");
const manifest: Record<string, { w: number; h: number; blur: string }[]> = JSON.parse(
  await readFile("scripts/seed/photos.json", "utf8"),
);

const q = (v: string | number | null | undefined) =>
  v === null || v === undefined ? "NULL" : typeof v === "number" ? String(v) : `'${v.replace(/'/g, "''")}'`;
const pad = (n: number) => String(n).padStart(2, "0");

// Newest first on the site: keep the old order by giving each car a slightly older date
const start = Date.UTC(2026, 11, 1, 12);
const lines = ["DELETE FROM photos;", "DELETE FROM cars;"];
allCars.forEach((c, i) => {
  const listed = new Date(start - i * 60_000).toISOString().replace("T", " ").slice(0, 19);
  lines.push(
    `INSERT INTO cars (slug, make, model, year, km, hp, engine, fuel, transmission, body, drive, color, price, sold, badge, description, listed) VALUES (${[
      c.slug, c.make, c.model, c.year, c.km, c.hp, c.engine, c.fuel, c.transmission, c.body, c.drive, c.color, c.price,
      c.sold ? 1 : 0, c.badge, c.description, listed,
    ].map(q).join(", ")});`,
  );
  (manifest[c.slug] ?? []).forEach((p, n) =>
    lines.push(
      `INSERT INTO photos (car_slug, key, position, w, h, blur) VALUES (${[c.slug, `cars/${c.slug}/${pad(n)}.webp`, n, p.w, p.h, p.blur].map(q).join(", ")});`,
    ),
  );
});

const file = "scripts/seed/.seed.sql";
await writeFile(file, lines.join("\n") + "\n");
execFileSync("npx", ["wrangler", "d1", "execute", "autoprestige", remote ? "--remote" : "--local", `--file=${file}`, "-y"], {
  stdio: "inherit",
});
console.log(`${allCars.length} cars loaded (${remote ? "live" : "local"})`);

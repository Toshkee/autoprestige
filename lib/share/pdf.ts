// One-page A4 spec sheet for a car, made in the browser and loaded only when someone asks for it.
// Uses the site's own fonts (embedded, only the letters needed), so č, ć, đ, ž and š print correctly.
import fontkit from "@pdf-lib/fontkit";
import {
  PDFDocument, PDFName, PDFString, clip, endPath, popGraphicsState, pushGraphicsState, rectangle, rgb,
  setCharacterSpacing, type PDFFont, type PDFImage, type PDFPage, type RGB,
} from "pdf-lib";
import { fmtKm, fmtPrice } from "../format";
import { site } from "../site";
import { fetchBytes, shrinkJpeg } from "./images";
import type { ShareCarData } from "./types";

const W = 595.28; // A4 in points
const H = 841.89;
const M = 36;

const night = rgb(0.043, 0.043, 0.047);
const ink = rgb(0.07, 0.07, 0.075);
const mute = rgb(0.42, 0.42, 0.44);
const line = rgb(0.86, 0.86, 0.87);
const silver = rgb(0.86, 0.86, 0.85);
const red = rgb(0.9, 0.2, 0.18);

export async function carPdf({ car, url, photos }: { car: ShareCarData; url: string; photos: Blob[] }): Promise<Blob> {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const name = `${car.make} ${car.model}`;
  pdf.setTitle(`${name} ${car.year} – Auto Prestige`);
  pdf.setAuthor("Auto Prestige");

  const [regularB, boldB, wideB, logoB, emblemB] = await Promise.all([
    fetchBytes("/fonts/archivo-regular.ttf"),
    fetchBytes("/fonts/archivo-bold.ttf"),
    fetchBytes("/fonts/archivo-wide.ttf"),
    fetchBytes("/fonts/montserrat-medium.ttf"),
    fetchBytes("/img/emblem.png"),
  ]);
  const [regular, bold, wide, logoFont] = await Promise.all(
    [regularB, boldB, wideB, logoB].map((b) => pdf.embedFont(b, { subset: true })),
  );

  const page = pdf.addPage([W, H]);
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: rgb(1, 1, 1) });
  // y counted from the top of the page, like a web page
  const at = (top: number) => H - top;
  const write = (s: string, x: number, top: number, size: number, font: PDFFont, color: RGB = ink, spacing = 0) => {
    if (spacing) page.pushOperators(setCharacterSpacing(spacing));
    page.drawText(s, { x, y: at(top), size, font, color });
    if (spacing) page.pushOperators(setCharacterSpacing(0));
  };
  const widthOf = (s: string, font: PDFFont, size: number, spacing = 0) => font.widthOfTextAtSize(s, size) + spacing * s.length;
  const fit = (s: string, font: PDFFont, size: number, max: number) => {
    let out = s;
    while (out.length > 1 && font.widthOfTextAtSize(out, size) > max) out = out.slice(0, -2) + "…";
    return out;
  };

  // ---------- Header band: emblem | AUTO PRESTIGE / VOŽNJA BEZ OGRANIČENJA, phone on the right ----------
  page.drawRectangle({ x: 0, y: at(84), width: W, height: 84, color: night });
  const emblem = await pdf.embedPng(emblemB);
  const eh = 30;
  const ew = (emblem.width / emblem.height) * eh;
  page.drawImage(emblem, { x: M, y: at(27 + eh), width: ew, height: eh });
  const wx = M + ew + 14;
  page.drawLine({ start: { x: wx, y: at(28) }, end: { x: wx, y: at(56) }, thickness: 0.6, color: rgb(0.3, 0.3, 0.32) });
  const nameSize = 15;
  const nameSpacing = 0.8;
  write("AUTO PRESTIGE", wx + 14, 44, nameSize, logoFont, silver, nameSpacing);
  // tagline spread to the same width as the name, like the logo
  const tag = site.tagline.toUpperCase();
  const tagSize = 5.6;
  const nameW = widthOf("AUTO PRESTIGE", logoFont, nameSize, nameSpacing);
  const tagSpacing = (nameW - logoFont.widthOfTextAtSize(tag, tagSize)) / (tag.length - 1);
  write(tag, wx + 14, 55, tagSize, logoFont, rgb(0.6, 0.6, 0.6), tagSpacing);

  const phone = site.phone;
  write(phone, W - M - widthOf(phone, bold, 12), 42, 12, bold, rgb(1, 1, 1));
  const place = `${site.city} · Crna Gora`;
  write(place, W - M - widthOf(place, regular, 8.5), 56, 8.5, regular, rgb(0.6, 0.6, 0.62));

  // ---------- Title ----------
  const kicker = `${car.make} · ${car.year}${car.coming && !car.sold ? " · U dolasku" : ""}`.toUpperCase();
  write(kicker, M, 118, 9, regular, mute, 1.6);
  write(fit(car.model.toUpperCase(), wide, 28, W - 2 * M), M, 152, 28, wide, ink);

  // Price tag with the top-left corner cut off (the site's tag)
  const price = car.sold ? "PRODATO" : fmtPrice(car.price);
  const ps = 15;
  const tw = widthOf(price, wide, ps, car.sold ? 2 : 0) + 30;
  const tt = 166;
  const th = 30;
  const cut = 7;
  page.drawSvgPath(`M ${cut} 0 L ${tw} 0 L ${tw} ${th} L 0 ${th} L 0 ${cut} Z`, { x: M, y: at(tt), color: car.sold ? red : night });
  write(price, M + 16, tt + 20.5, ps, wide, rgb(1, 1, 1), car.sold ? 2 : 0);

  // ---------- Photos and specs ----------
  // Cover sharp enough for print, the small ones smaller
  const small = await Promise.all(photos.slice(0, 4).map((b, i) => shrinkJpeg(b, i === 0 ? 900 : 560)));
  const jpgs: PDFImage[] = await Promise.all(small.map(async (b) => pdf.embedJpg(await b.arrayBuffer())));
  const bodyTop = 214;
  const coverW = 252;
  const coverH = 336; // 3:4, like the photos
  if (jpgs[0]) drawPhoto(page, jpgs[0], M, at(bodyTop + coverH), coverW, coverH);

  const cx = M + coverW + 22;
  const cw = W - M - cx;
  const specs: [string, string][] = [
    ["Godište", String(car.year)],
    ["Kilometraža", fmtKm(car.km)],
    ["Snaga", `${car.hp} KS`],
    ["Motor", car.engine],
    ["Gorivo", car.fuel],
    ["Mjenjač", car.transmission ?? "—"],
  ];
  page.drawLine({ start: { x: cx, y: at(bodyTop) }, end: { x: cx + cw, y: at(bodyTop) }, thickness: 1.2, color: ink });
  const rowH = 38;
  specs.forEach(([k, v], i) => {
    const top = bodyTop + i * rowH;
    write(k.toUpperCase(), cx, top + 16, 7, regular, mute, 1.2);
    write(fit(v, bold, 12, cw), cx, top + 30, 12, bold, ink);
    page.drawLine({ start: { x: cx, y: at(top + rowH) }, end: { x: cx + cw, y: at(top + rowH) }, thickness: 0.5, color: line });
  });
  // Under the specs: leasing / import note
  const noteTop = bodyTop + specs.length * rowH + 22;
  write("MOGUĆNOST LIZINGA · UVOZ PO ŽELJI", cx, noteTop, 7.5, bold, mute, 1);
  const ask = car.sold ? "Tražite sličan auto? Javite nam se." : "Za više informacija i probnu vožnju:";
  write(ask, cx, noteTop + 22, 9.5, regular, ink);
  write(`Poziv / WhatsApp ${site.phone}`, cx, noteTop + 37, 9.5, bold, ink);

  const thumbs = jpgs.slice(1);
  let y = bodyTop + coverH;
  if (thumbs.length) {
    const gap = 10;
    const tw3 = (W - 2 * M - 2 * gap) / 3;
    const th3 = tw3 * 0.75;
    y += 10;
    thumbs.forEach((img, i) => drawPhoto(page, img, M + i * (tw3 + gap), at(y + th3), tw3, th3, 0.82));
    y += th3;
  }

  // ---------- Description (wrapped, at most 4 lines) ----------
  if (car.description) {
    const size = 9.5;
    const lines = wrap(car.description, regular, size, W - 2 * M).slice(0, 4);
    lines.forEach((l, i) => write(l, M, y + 26 + i * 14, size, regular, rgb(0.25, 0.25, 0.27)));
  }

  // ---------- Footer: contact and a clickable link to the car ----------
  const ft = 772;
  page.drawLine({ start: { x: M, y: at(ft) }, end: { x: W - M, y: at(ft) }, thickness: 0.5, color: line });
  write(`AUTO PRESTIGE · ${site.city}, Crna Gora · Instagram ${site.instagramHandle}`, M, ft + 17, 8, regular, mute);
  const linkText = fit(`Pogledajte online: ${url}`, bold, 9.5, W - 2 * M);
  write(linkText, M, ft + 34, 9.5, bold, ink);
  const lw = bold.widthOfTextAtSize(linkText, 9.5);
  const annot = pdf.context.register(
    pdf.context.obj({
      Type: "Annot",
      Subtype: "Link",
      Rect: [M, at(ft + 37), M + lw, at(ft + 24)],
      Border: [0, 0, 0],
      A: { Type: "Action", S: "URI", URI: PDFString.of(url) },
    }),
  );
  page.node.set(PDFName.of("Annots"), pdf.context.obj([annot]));

  const bytes = await pdf.save();
  return new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
}

/** Fills the box with the photo, cropping what doesn't fit (like object-fit: cover) */
function drawPhoto(page: PDFPage, img: PDFImage, x: number, y: number, w: number, h: number, focus = 0.6) {
  const s = Math.max(w / img.width, h / img.height);
  const dw = img.width * s;
  const dh = img.height * s;
  page.pushOperators(pushGraphicsState(), rectangle(x, y, w, h), clip(), endPath());
  // focus 0.5 = centre, 1 = bottom: the cars stand in the lower half of the photos
  page.drawImage(img, { x: x + (w - dw) / 2, y: y + (h - dh) * (1 - focus), width: dw, height: dh });
  page.pushOperators(popGraphicsState());
}

function wrap(text: string, font: PDFFont, size: number, max: number) {
  const out: string[] = [];
  let cur = "";
  for (const word of text.split(/\s+/)) {
    const next = cur ? `${cur} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) > max && cur) {
      out.push(cur);
      cur = word;
    } else cur = next;
  }
  if (cur) out.push(cur);
  return out;
}

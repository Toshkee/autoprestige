// Runs in the browser: turns a photo from the phone into the two sizes the site serves,
// so uploads are small (a 12 MP iPhone photo becomes ~0.4 MB in total) and no server resizing is needed.

const SIZES = [1280, 640] as const;

export type PreparedPhoto = {
  ext: "webp" | "jpg";
  /** "1280" and "640" */
  files: Record<string, Blob>;
  /** size of the 1280 copy (for the page layout) */
  w: number;
  h: number;
  /** ~16px wide preview, shown while the real photo loads */
  blur: string;
};

let webp: Promise<boolean> | undefined;
/** Older iPhone Safari can't make WebP: fall back to JPEG there */
const canMakeWebp = () =>
  (webp ??= new Promise((resolve) => {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    c.toBlob((b) => resolve(b?.type === "image/webp"), "image/webp");
  }));

function scaled(source: CanvasImageSource, sw: number, sh: number, width: number) {
  const w = Math.min(width, sw);
  const h = Math.round((sh * w) / sw);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, w, h);
  return canvas;
}

const encode = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode failed"))), type, quality));

const dataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });

export async function preparePhoto(file: File): Promise<PreparedPhoto> {
  // Turned the right way up (phone photos store rotation separately)
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const ext = (await canMakeWebp()) ? "webp" : "jpg";
    const type = ext === "webp" ? "image/webp" : "image/jpeg";
    const big = scaled(bitmap, bitmap.width, bitmap.height, SIZES[0]);
    const files: Record<string, Blob> = { "1280": await encode(big, type, 0.8) };
    // The small copy is made from the 1280px one: sharper and faster than from 12 MP
    files["640"] = await encode(scaled(big, big.width, big.height, SIZES[1]), type, 0.74);
    const blur = await dataUrl(await encode(scaled(big, big.width, big.height, 16), type, 0.5));
    return { ext, files, w: big.width, h: big.height, blur };
  } finally {
    bitmap.close();
  }
}

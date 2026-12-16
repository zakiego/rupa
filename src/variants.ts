// Where variants live and how they're made. Layout inside the source bucket:
//   <prefix><key>/<width>.<format>   e.g. _rupa/stores/a/1f2e.png/480.avif
//   <prefix><key>/manifest.json      written last, so its presence means every variant is there
import sharp, { type Sharp } from "sharp";
import type { Bucket, Format } from "./config.ts";

const RASTER = /\.(jpe?g|png|webp|avif|tiff?)$/i;
const MAX_INPUT_BYTES = 30 * 1024 * 1024;

export const isRaster = (key: string) => RASTER.test(key);
export const variantKey = (prefix: string, key: string, width: number, format: Format) => `${prefix}${key}/${width}.${format}`;
export const manifestKey = (prefix: string, key: string) => `${prefix}${key}/manifest.json`;

/** A key clients may ask about: a raster image, not one of our own outputs, no path tricks. */
export function validKey(b: Bucket, key: string) {
  return key.length > 0 && key.length < 1024 && !key.startsWith("/") && !key.includes("..") && !key.startsWith(b.prefix) && isRaster(key);
}

export type Manifest = {
  key: string;
  width: number;
  height: number;
  bytes: number;
  variants: { width: number; format: Format; bytes: number }[];
  createdAt: string;
};

const ENCODE: Record<Format, (s: Sharp) => Sharp> = {
  avif: (s) => s.avif({ quality: 50, effort: 4 }),
  webp: (s) => s.webp({ quality: 75, effort: 4 }),
};
export const CONTENT_TYPE: Record<Format, string> = { avif: "image/avif", webp: "image/webp" };

/**
 * Every width in every format. A width bigger than the original still gets a file (at the original size),
 * so a client can always ask for any configured width and find something.
 */
export async function makeVariants(input: Uint8Array, widths: number[], formats: Format[]) {
  if (input.byteLength > MAX_INPUT_BYTES) throw new Error("original is over 30 MB");
  const meta = await sharp(input).metadata();
  if (!meta.width || !meta.height) throw new Error("can't read the image size");
  const out: { width: number; format: Format; data: Uint8Array }[] = [];
  for (const width of widths) {
    // rotate() applies the EXIF orientation before metadata is stripped.
    const resized = sharp(input).rotate().resize({ width, withoutEnlargement: true });
    for (const format of formats) {
      const data = await ENCODE[format](resized.clone()).toBuffer();
      out.push({ width, format, data: new Uint8Array(data) });
    }
  }
  return { width: meta.autoOrient?.width ?? meta.width, height: meta.autoOrient?.height ?? meta.height, variants: out };
}

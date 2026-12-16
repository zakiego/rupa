// rupa's config is one JSON file, mounted as a Docker secret because it holds bucket keys and client tokens.
import { readFileSync } from "node:fs";

export const FORMATS = ["avif", "webp"] as const;
export type Format = (typeof FORMATS)[number];

/** Widths every bucket gets unless its config says otherwise. 32 is the blurred placeholder. */
export const DEFAULT_WIDTHS = [32, 96, 160, 320, 480, 640, 960, 1280];

export type BucketConfig = {
  /** S3 endpoint, e.g. https://<account>.r2.cloudflarestorage.com or Lumbung's /v1/s3. */
  endpoint: string;
  bucket: string;
  region?: string;
  accessKeyId: string;
  secretAccessKey: string;
  /** Where variants go inside the same bucket. Default "_rupa/". */
  prefix?: string;
  widths?: number[];
  formats?: Format[];
};

export type ClientConfig = { name: string; token: string; buckets: string[] };

export type Config = {
  /** Keyed by the name clients use in requests. */
  buckets: Record<string, BucketConfig>;
  clients: ClientConfig[];
  /** Images processed at once. Each one holds the decoded original in memory. */
  concurrency?: number;
};

export type Bucket = Required<Pick<BucketConfig, "prefix" | "widths" | "formats" | "region">> & BucketConfig & { name: string };

export function resolveBucket(name: string, b: BucketConfig): Bucket {
  return { ...b, name, region: b.region ?? "auto", prefix: b.prefix ?? "_rupa/", widths: b.widths ?? DEFAULT_WIDTHS, formats: b.formats ?? [...FORMATS] };
}

export function loadConfig(path = process.env.RUPA_CONFIG ?? "/run/secrets/rupa-config"): Config {
  const raw = JSON.parse(readFileSync(path, "utf8")) as Config;
  if (!raw.buckets || !Array.isArray(raw.clients)) throw new Error(`${path} needs "buckets" and "clients"`);
  for (const c of raw.clients) {
    if (!c.token || c.token.length < 24) throw new Error(`client ${c.name}: token must be at least 24 characters`);
    for (const b of c.buckets) if (!raw.buckets[b]) throw new Error(`client ${c.name}: unknown bucket ${b}`);
  }
  return raw;
}

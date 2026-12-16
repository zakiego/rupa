import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import type { Config } from "./config.ts";
import { Queue, type Store } from "./queue.ts";
import { manifestKey, variantKey } from "./variants.ts";

const TOKEN = "t".repeat(32);
const config: Config = {
  buckets: {
    media: { endpoint: "https://s3.test", bucket: "media", accessKeyId: "a", secretAccessKey: "s", widths: [32, 320, 1280] },
    other: { endpoint: "https://s3.test", bucket: "other", accessKeyId: "a", secretAccessKey: "s" },
  },
  clients: [{ name: "troli", token: TOKEN, buckets: ["media"] }],
};

async function setup() {
  const files = new Map<string, { body: Uint8Array; type: string }>();
  const png = await sharp({ create: { width: 600, height: 400, channels: 3, background: "#e8743b" } }).png().toBuffer();
  files.set("stores/a/abc.png", { body: new Uint8Array(png), type: "image/png" });
  const store: Store = {
    get: async (k) => files.get(k)?.body ?? null,
    exists: async (k) => files.has(k),
    put: async (k, body, type) => void files.set(k, { body, type }),
  };
  const queue = new Queue(() => store, 2, () => {});
  const app = createApp(config, queue, async function* (_b, prefix) {
    for (const k of files.keys()) if (k.startsWith(prefix)) yield k;
  });
  const call = (method: string, path: string, body?: unknown, token = TOKEN) =>
    app.request(path, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  return { files, queue, call };
}

describe("rupa", () => {
  it("rejects a missing or wrong token", async () => {
    const { call } = await setup();
    expect((await call("POST", "/v1/optimize", { bucket: "media", key: "stores/a/abc.png" }, "nope")).status).toBe(401);
  });

  it("keeps a client to its own buckets and to raster keys", async () => {
    const { call } = await setup();
    expect((await call("POST", "/v1/optimize", { bucket: "other", key: "x.png" })).status).toBe(404);
    expect((await call("POST", "/v1/optimize", { bucket: "media", key: "logo.svg" })).status).toBe(400);
    expect((await call("POST", "/v1/optimize", { bucket: "media", key: "_rupa/x.png/32.webp" })).status).toBe(400);
    expect((await call("POST", "/v1/optimize", { bucket: "media", key: "../x.png" })).status).toBe(400);
  });

  it("writes every width and format, then the manifest", async () => {
    const { call, files, queue } = await setup();
    const res = await call("POST", "/v1/optimize", { bucket: "media", key: "stores/a/abc.png" });
    expect(res.status).toBe(202);
    await queue.idle();
    for (const w of [32, 320, 1280]) {
      for (const f of ["avif", "webp"] as const) expect(files.has(variantKey("_rupa/", "stores/a/abc.png", w, f))).toBe(true);
    }
    const big = await sharp(files.get(variantKey("_rupa/", "stores/a/abc.png", 1280, "webp"))!.body).metadata();
    expect(big.width).toBe(600); // never enlarged
    const manifest = JSON.parse(new TextDecoder().decode(files.get(manifestKey("_rupa/", "stores/a/abc.png"))!.body));
    expect(manifest).toMatchObject({ width: 600, height: 400 });
    expect(manifest.variants).toHaveLength(6);
    expect((await call("POST", "/v1/optimize", { bucket: "media", key: "stores/a/abc.png" })).status).toBe(200);
  });

  it("dedupes a burst for one image", async () => {
    const { call, queue } = await setup();
    const states = (await Promise.all([1, 2, 3].map(async () => (await call("POST", "/v1/optimize", { bucket: "media", key: "stores/a/abc.png" })).json()))) as { state: string }[];
    await queue.idle();
    expect(states.map((s) => s.state)).toEqual(["queued", "running", "running"]);
    expect(queue.stats.processed).toBe(1);
  });

  it("backfills a prefix and skips its own outputs", async () => {
    const { call, queue, files } = await setup();
    expect(await (await call("POST", "/v1/backfill", { bucket: "media" })).json()).toEqual({ queued: 1 });
    await queue.idle();
    const before = files.size;
    expect(await (await call("POST", "/v1/backfill", { bucket: "media" })).json()).toEqual({ queued: 0 });
    expect(files.size).toBe(before);
  });
});

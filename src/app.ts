// HTTP API. Every /v1 route needs `Authorization: Bearer <client token>`, and a client only reaches its own buckets.
import { timingSafeEqual } from "node:crypto";
import { Hono } from "hono";
import { type Bucket, type ClientConfig, type Config, resolveBucket } from "./config.ts";
import type { Queue } from "./queue.ts";
import { validKey } from "./variants.ts";

export type Lister = (b: Bucket, prefix: string) => AsyncIterable<string>;

type Env = { Variables: { client: ClientConfig } };

function sameToken(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function createApp(config: Config, queue: Queue, list: Lister) {
  const buckets = new Map(Object.entries(config.buckets).map(([name, b]) => [name, resolveBucket(name, b)]));
  const app = new Hono<Env>();

  app.get("/health", (c) => c.text("ok"));

  app.use("/v1/*", async (c, next) => {
    const token = c.req.header("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
    const client = token ? config.clients.find((cl) => sameToken(cl.token, token)) : undefined;
    if (!client) return c.json({ error: "unauthorized" }, 401);
    c.set("client", client);
    await next();
  });

  const bucketFor = (client: ClientConfig, name: unknown) =>
    typeof name === "string" && client.buckets.includes(name) ? buckets.get(name) : undefined;

  /** Queue one image. 200 when it's already done, 202 when it's queued or running. */
  app.post("/v1/optimize", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
    const bucket = bucketFor(c.get("client"), body.bucket);
    if (!bucket) return c.json({ error: "unknown bucket" }, 404);
    if (typeof body.key !== "string" || !validKey(bucket, body.key)) return c.json({ error: "key must be a raster image (jpg, png, webp, avif, tiff) outside the variant prefix" }, 400);
    const state = queue.add(bucket, body.key, body.force === true);
    return c.json({ state, prefix: bucket.prefix, widths: bucket.widths, formats: bucket.formats }, state === "done" ? 200 : 202);
  });

  app.get("/v1/status", (c) => {
    const bucket = bucketFor(c.get("client"), c.req.query("bucket"));
    const key = c.req.query("key");
    if (!bucket || !key) return c.json({ queue: queue.size, stats: queue.stats });
    return c.json({ state: queue.state(bucket, key), error: queue.error(bucket, key) });
  });

  /** Queue every raster image under a prefix. Images that are already done are skipped by the worker. */
  app.post("/v1/backfill", async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
    const bucket = bucketFor(c.get("client"), body.bucket);
    if (!bucket) return c.json({ error: "unknown bucket" }, 404);
    const prefix = typeof body.prefix === "string" ? body.prefix : "";
    let queued = 0;
    for await (const key of list(bucket, prefix)) {
      if (!validKey(bucket, key)) continue;
      if (queue.add(bucket, key) !== "done") queued++;
    }
    return c.json({ queued }, 202);
  });

  return app;
}

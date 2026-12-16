import { serve } from "@hono/node-server";
import sharp from "sharp";
import { createApp } from "./app.ts";
import { type Bucket, loadConfig } from "./config.ts";
import { Queue } from "./queue.ts";
import { S3Bucket } from "./s3.ts";

const config = loadConfig();
const concurrency = config.concurrency ?? 2;
// Each job already runs on its own; keep libvips from fanning out per job on top of that.
sharp.concurrency(2);
sharp.cache(false);

const clients = new Map<string, S3Bucket>();
const s3 = (b: Bucket) => {
  let c = clients.get(b.name);
  if (!c) clients.set(b.name, (c = new S3Bucket(b)));
  return c;
};

const queue = new Queue(s3, concurrency);
const app = createApp(config, queue, (b, prefix) => s3(b).list(prefix));

const port = Number(process.env.PORT ?? 3000);
const hostname = process.env.HOST ?? "0.0.0.0";
const server = serve({ fetch: app.fetch, port, hostname }, () => {
  console.log(`rupa listening on ${hostname}:${port}, buckets: ${Object.keys(config.buckets).join(", ")}`);
});

for (const sig of ["SIGTERM", "SIGINT"] as const) {
  process.on(sig, () => {
    server.close();
    process.exit(0);
  });
}

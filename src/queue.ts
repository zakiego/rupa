// In-memory job queue. Jobs are deduped by bucket + key, so a burst of requests for one image does the work once.
// Nothing is persisted: after a restart, the next request for an image that isn't done just queues it again.
import type { Bucket } from "./config.ts";
import { CONTENT_TYPE, makeVariants, manifestKey, type Manifest, variantKey } from "./variants.ts";

export type Store = {
  get(key: string): Promise<Uint8Array | null>;
  exists(key: string): Promise<boolean>;
  put(key: string, body: Uint8Array, contentType: string): Promise<void>;
};

export type JobState = "queued" | "running" | "done" | "failed";
type Job = { bucket: Bucket; key: string; force: boolean };

const DONE_MEMORY = 50_000;

export class Queue {
  private waiting: Job[] = [];
  private active = new Map<string, JobState>();
  private done = new Set<string>();
  private failed = new Map<string, string>();
  private running = 0;
  stats = { processed: 0, failed: 0, skipped: 0 };

  private store: (b: Bucket) => Store;
  private concurrency: number;
  private log: (msg: string) => void;

  constructor(store: (b: Bucket) => Store, concurrency = 2, log: (msg: string) => void = console.log) {
    this.store = store;
    this.concurrency = concurrency;
    this.log = log;
  }

  private id = (b: Bucket, key: string) => `${b.name}:${key}`;

  /** Queue one image unless it's done or already on its way. */
  add(bucket: Bucket, key: string, force = false): JobState {
    const id = this.id(bucket, key);
    if (!force && this.done.has(id)) return "done";
    const current = this.active.get(id);
    if (current) return current;
    this.failed.delete(id);
    this.active.set(id, "queued");
    this.waiting.push({ bucket, key, force });
    this.pump();
    return "queued";
  }

  state(bucket: Bucket, key: string): JobState | "unknown" {
    const id = this.id(bucket, key);
    if (this.done.has(id)) return "done";
    if (this.failed.has(id)) return "failed";
    return this.active.get(id) ?? "unknown";
  }

  error(bucket: Bucket, key: string) {
    return this.failed.get(this.id(bucket, key));
  }

  get size() {
    return { waiting: this.waiting.length, running: this.running };
  }

  /** Resolves when nothing is waiting or running. For tests and the backfill CLI. */
  async idle() {
    while (this.waiting.length || this.running) await new Promise((r) => setTimeout(r, 20));
  }

  private pump() {
    while (this.running < this.concurrency && this.waiting.length) {
      const job = this.waiting.shift()!;
      this.running++;
      this.active.set(this.id(job.bucket, job.key), "running");
      this.run(job).finally(() => {
        this.running--;
        this.pump();
      });
    }
  }

  private markDone(id: string) {
    if (this.done.size >= DONE_MEMORY) this.done.delete(this.done.values().next().value!);
    this.done.add(id);
  }

  private async run({ bucket, key, force }: Job) {
    const id = this.id(bucket, key);
    const store = this.store(bucket);
    const started = Date.now();
    try {
      if (!force && (await store.exists(manifestKey(bucket.prefix, key)))) {
        this.stats.skipped++;
        this.markDone(id);
        return;
      }
      const original = await store.get(key);
      if (!original) throw new Error("original not found");
      const made = await makeVariants(original, bucket.widths, bucket.formats);
      for (const v of made.variants) await store.put(variantKey(bucket.prefix, key, v.width, v.format), v.data, CONTENT_TYPE[v.format]);
      const manifest: Manifest = {
        key,
        width: made.width,
        height: made.height,
        bytes: original.byteLength,
        variants: made.variants.map((v) => ({ width: v.width, format: v.format, bytes: v.data.byteLength })),
        createdAt: new Date().toISOString(),
      };
      await store.put(manifestKey(bucket.prefix, key), new TextEncoder().encode(JSON.stringify(manifest)), "application/json");
      this.stats.processed++;
      this.markDone(id);
      const smallest = Math.min(...manifest.variants.filter((v) => v.width >= 480).map((v) => v.bytes));
      this.log(`done ${id} ${original.byteLength}B -> ${Number.isFinite(smallest) ? smallest : "?"}B@480 in ${Date.now() - started}ms`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      this.stats.failed++;
      this.failed.set(id, msg);
      this.log(`failed ${id}: ${msg}`);
    } finally {
      this.active.delete(id);
    }
  }
}

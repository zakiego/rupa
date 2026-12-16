// A small S3 client over aws4fetch. Works with R2, Lumbung and anything else that speaks S3 path-style.
import { AwsClient } from "aws4fetch";
import type { Bucket } from "./config.ts";

export class S3Bucket {
  private client: AwsClient;
  private b: Bucket;
  constructor(b: Bucket) {
    this.b = b;
    this.client = new AwsClient({ accessKeyId: b.accessKeyId, secretAccessKey: b.secretAccessKey, service: "s3", region: b.region });
  }

  private url(key = "", query = "") {
    const path = key ? `/${key.split("/").map(encodeURIComponent).join("/")}` : "";
    return `${this.b.endpoint.replace(/\/$/, "")}/${this.b.bucket}${path}${query}`;
  }

  async get(key: string): Promise<Uint8Array | null> {
    const res = await this.client.fetch(this.url(key));
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`GET ${key}: S3 ${res.status}`);
    return new Uint8Array(await res.arrayBuffer());
  }

  async exists(key: string): Promise<boolean> {
    const res = await this.client.fetch(this.url(key), { method: "HEAD" });
    if (res.status === 404) return false;
    if (!res.ok) throw new Error(`HEAD ${key}: S3 ${res.status}`);
    return true;
  }

  async put(key: string, body: Uint8Array, contentType: string, cacheControl = "public, max-age=31536000, immutable") {
    const res = await this.client.fetch(this.url(key), {
      method: "PUT",
      body: body as BodyInit,
      headers: { "content-type": contentType, "cache-control": cacheControl },
    });
    if (!res.ok) throw new Error(`PUT ${key}: S3 ${res.status}`);
  }

  /** Every key under a prefix (ListObjectsV2, followed page by page). */
  async *list(prefix: string): AsyncGenerator<string> {
    let token: string | undefined;
    do {
      const q = new URLSearchParams({ "list-type": "2", prefix, "max-keys": "1000" });
      if (token) q.set("continuation-token", token);
      const res = await this.client.fetch(this.url("", `?${q}`));
      if (!res.ok) throw new Error(`LIST ${prefix}: S3 ${res.status}`);
      const xml = await res.text();
      for (const m of xml.matchAll(/<Key>([^<]*)<\/Key>/g)) yield decodeXml(m[1] ?? "");
      token = /<IsTruncated>true<\/IsTruncated>/.test(xml) ? decodeXml(/<NextContinuationToken>([^<]*)</.exec(xml)?.[1] ?? "") || undefined : undefined;
    } while (token);
  }
}

const decodeXml = (s: string) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");

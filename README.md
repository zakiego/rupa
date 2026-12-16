# Rupa

An image optimizer for any S3 bucket: AVIF and WebP copies at every width, written next to the original.

[Website](https://rupa.zakiego.com) · [Docs](https://rupa.zakiego.com/docs) · [Changelog](https://rupa.zakiego.com/docs/changelog)

> [!NOTE]
> Rupa is experimental and still early. Things may change between releases, so keep your originals as the source of truth and treat the copies as a cache you can rebuild.

![Rupa: small images from the bucket you already have](https://rupa.zakiego.com/opengraph-image)

Your app asks Rupa to optimize one key. Rupa reads the original from the bucket, writes resized AVIF and WebP copies back into the same bucket under a prefix, then writes a manifest that lists them. Your app keeps serving the original until the copies are there, then switches to them.

Rupa never serves images, and it never deletes or overwrites anything. One 1200 px PNG of 456 KB came out as an 11 KB AVIF at 480 px.

## Features

- `POST /v1/optimize` queues one image, `POST /v1/backfill` queues every image under a prefix, and `GET /v1/status` shows progress. Plus an unauthenticated `GET /health`.
- Copies at 32, 96, 160, 320, 480, 640, 960 and 1280 px in AVIF and WebP by default, set per bucket. Never enlarged, EXIF rotation applied.
- Outputs sit in the source bucket at `_rupa/<key>/<width>.<format>`, with `_rupa/<key>/manifest.json` written last.
- Works with any S3-compatible store. Each bucket has its own keys.
- One bearer token per client, limited to the buckets listed for it.
- An in-memory queue, deduped by bucket and key, two images at a time by default.

## How it works

1. Your app uploads an original and calls `/v1/optimize` with the bucket and key.
2. Rupa reads the original, writes every width in every format under the prefix, then writes the manifest.
3. When a page asks for the image at a width, your app looks for that copy in the best format the browser accepts.
4. Found: serve it. Not yet: redirect to the original and ask Rupa again.

[Serving the copies](https://rupa.zakiego.com/docs/serving) has a full handler.

## Stack

| Part | Path | Built with |
| --- | --- | --- |
| Server | `apps/server` | Node 24 (TypeScript run directly, no build), Hono, sharp, aws4fetch |
| Website and docs | `apps/site` | Next.js (static export), Fumadocs, Tailwind CSS |

## Quick start

You need Docker, a bucket that speaks the S3 API, and an access key that can read and write it.

```bash
git clone https://github.com/zakiego/rupa
cd rupa/apps/server
cp config.example.json config.json   # fill in the endpoint, keys and a token
docker compose up -d --build --wait
curl -s http://127.0.0.1:4821/health
```

Then optimize one image:

```bash
curl -s http://127.0.0.1:4821/v1/optimize \
  -H "Authorization: Bearer <your token>" \
  -H "Content-Type: application/json" \
  -d '{"bucket":"media","key":"posts/cover.png"}'
```

The [quick start](https://rupa.zakiego.com/docs/quickstart) goes step by step.

## Configuration

One JSON file, mounted as the Docker secret `rupa-config` (or the path in `RUPA_CONFIG`). It lists buckets (endpoint, keys, prefix, widths, formats) and clients (name, token, buckets). `apps/server/config.example.json` shows the shape, and [Configuration](https://rupa.zakiego.com/docs/configuration) lists every field.

## Deployment

`apps/server/compose.yaml` runs one container on `127.0.0.1:4821` with a 1 GB memory cap. It has no database and no volume: the copies live in your bucket and the queue lives in memory. Put a reverse proxy or a tunnel in front if your app runs on another machine. See [Self-hosting](https://rupa.zakiego.com/docs/self-hosting).

## Development

```bash
pnpm install
pnpm --filter @rupa/server test
pnpm --filter @rupa/server typecheck
pnpm dev:site                        # http://localhost:4896
```

The server's tests use the real image encoder and an in-memory bucket, so they need no network. To run it against a real bucket, copy `apps/server/config.example.json` to `apps/server/config.local.json` and start it with `RUPA_CONFIG=./config.local.json PORT=4899 pnpm dev` from `apps/server`.

## Contributing

Bug reports and small fixes are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) has the setup and the conventions, and the [code of conduct](CODE_OF_CONDUCT.md) applies. Report a vulnerability privately, the way [SECURITY.md](SECURITY.md) describes.

## License

[MIT](LICENSE)

# rupa

Image optimizer for any S3 bucket. Give it a bucket and a key, and it writes resized AVIF and WebP copies of that image back into the same bucket. The app that owns the images keeps serving the original until the copies are there, then switches to them.

It runs on the Mac mini (see the `zaki-selfhost` skill) at `https://rupa.zakiego.com`.

## How it fits

```
app uploads original ──► bucket: stores/a/1f2e.png
app ──POST /v1/optimize──► rupa ──GET original, sharp, PUT──► bucket: _rupa/stores/a/1f2e.png/480.avif ...
                                                              bucket: _rupa/stores/a/1f2e.png/manifest.json (last)
app serving ?w=480:  variant there? serve it : serve the original and ask rupa again
```

rupa never serves images. It only writes them. Any bucket that speaks S3 works (R2, Lumbung, MinIO).

## Output layout

For a source key `<key>`, inside the same bucket:

- `<prefix><key>/<width>.<format>` for every configured width and format, e.g. `_rupa/stores/a/1f2e.png/480.avif`
- `<prefix><key>/manifest.json`, written after every variant, with the original's size and each variant's bytes

A width bigger than the original still gets a file, at the original size, so a client can ask for any configured width. Defaults: prefix `_rupa/`, widths `32 96 160 320 480 640 960 1280`, formats `avif webp`. Only raster keys are taken (jpg, png, webp, avif, tiff). SVG and GIF are left alone.

## API

Every `/v1` route needs `Authorization: Bearer <client token>`. A client only reaches the buckets listed for it.

| Route | Body | Answer |
|---|---|---|
| `POST /v1/optimize` | `{ "bucket", "key", "force"? }` | `200 {state:"done"}` when the manifest exists, else `202 {state:"queued"\|"running"}` |
| `POST /v1/backfill` | `{ "bucket", "prefix"? }` | `202 {queued}`: every raster key under the prefix |
| `GET /v1/status` | `?bucket=&key=` | that image's state, or queue totals without them |
| `GET /health` | | `ok` |

The queue is in memory and deduped by bucket + key. After a restart, the next request for an image that isn't done queues it again.

## Config

One JSON file, `config.example.json` shows the shape. On the Mac mini it's `~/.secrets/rupa/config.json` (mode 600), mounted as the Docker secret `rupa-config`. Add a bucket or a client by editing it and running `docker compose restart app` in `~/selfhost/rupa`.

## Develop

```bash
pnpm install
pnpm test
RUPA_CONFIG=./config.local.json PORT=4899 pnpm dev
```

## Clients

- troli: the Worker serves `/media/<key>?w=<width>` from `_rupa/` when it's there, otherwise redirects to the original and calls `/v1/optimize`. Uploads call it right away.

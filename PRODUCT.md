# Rupa

An image optimizer for any S3 bucket. An app asks Rupa to optimize one key. Rupa reads the original from the bucket, writes resized AVIF and WebP copies back into the same bucket under a prefix, then writes a manifest. The app keeps serving the original until the copies are there, then switches to them. Rupa never serves images.

## Users

Engineers who keep uploads in a bucket (R2, any S3-compatible store) and want small, modern image files without paying per transformation or handing their images to a third party.

## Surfaces

- API: `POST /v1/optimize`, `POST /v1/backfill` and `GET /v1/status`, guarded by a bearer token per client, plus an unauthenticated `GET /health`.
- Public site (`apps/site`): the landing page at `/` and the docs under `/docs`. See `docs/site-contract.md`.

## Product truth

- Outputs live in the source bucket: `<prefix><key>/<width>.<format>` and `<prefix><key>/manifest.json`. The default prefix is `_rupa/`.
- Default widths: 32, 96, 160, 320, 480, 640, 960, 1280. Default formats: AVIF and WebP. Both are set per bucket.
- A width bigger than the original still gets a file, at the original size. Images are never enlarged.
- The manifest is written after every variant, so its presence means the image is done.
- Raster only: JPEG, PNG, WebP, AVIF, TIFF. SVG and GIF are left alone. Originals over 30 MB are refused.
- Rupa only reads originals and writes under the prefix. It never deletes or overwrites an original.
- The queue is in memory, deduped by bucket and key, two images at a time by default. After a restart, the next request queues an unfinished image again.

## Visual authority

No dashboard. The public site follows `docs/style/ui.md`.

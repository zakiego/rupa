# Rupa site: design contract

The contract for `apps/site`: the landing page and the docs. Written before building, and the finish gate checks against it. The shared look is in `docs/style/ui.md`. This file only holds what is specific to Rupa.

## Audience and task

Engineers who keep uploads in a bucket and want them small without a paid image service.

Primary task: see in one screen what Rupa writes into the bucket and how the app switches to it, then find the one endpoint.

## Category default and its opposite

- Default: an "image CDN" SaaS landing with a gradient hero, a pricing table, a logo strip and "Start free".
- Predictable opposite: a README rendered as a page.
- Neither. Rupa's own idea is the shelf: one original goes in, a row of copies at every width comes out next to it, and the app picks the one it needs. The first screen shows that row with real sizes.

## Landing page shape

The section order is the one in `docs/style/ui.md`. For Rupa:

- Hero: the headline "Small images from the bucket you already have", one sentence, one pill to `/docs`, and the width row in a framed stage.
- Middle: "Original first, then the copies" (how the app falls back while Rupa works), "Your bucket, your keys" (any S3 store, outputs next to the original, nothing deleted), "One request" (the optimize call and the layout it writes).
- Closing: "Rupa is Indonesian for form", its sentence, and two pills to `/docs` and `/docs/self-hosting`.

## Content rules

- One headline, one sentence, one visual, one call to action in the hero, and the two closing pills. Facts only: the measured sizes from a real optimize run. No invented customers, users, prices or numbers. No sign-up and no pricing.
- Public copy: no other people's names, home paths, internal hostnames or IPs, and no other projects of the author.
- No library names in the landing page or the docs (the image encoder, the web framework). Say what the person gets.

## Look

Follows `docs/style/ui.md`. Specific to Rupa: its own mark (a frame holding nested frames, for the copies at each width).

## Docs

- Dark only, like the landing.
- The docs use the landing's palette (`apps/site/app/globals.css`).

## States and sizes

Static page, so no loading or error states. Works at 390, 768, 1024 and 1440 wide. On a phone the copy comes first, and the width row wraps into two rows.

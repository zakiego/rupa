# Rupa site design

Where the design rules live:

- `docs/style/ui.md`: the look this site shares with the maintainer's other projects (tokens, type, header, footer, buttons, the landing page's section order).
- `docs/site-contract.md`: what is specific to this product's landing page and docs.
- `PRODUCT.md`: who it's for and the facts the UI must not contradict.

This file records design calls about Rupa as they're made. A rule that would hold for any project doesn't belong here.

## Decisions

- 2026-12-16, no Experimental tag (owner's call). The landing pill, the README note and the docs callout are gone. See `AGENTS.md`, Style.

- 2026-12-16, landing frame and hero (agent's pick at setup). The landing takes the shared header, footer, credit line and closing from `docs/style/ui.md`, copied from kandang's frame. The hero visual is Rupa's own: one original going in, a row of width copies coming out, each with its real byte size from a measured run.

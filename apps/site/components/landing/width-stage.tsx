import { SAMPLE, kb } from "@/lib/site"

/**
 * The hero visual: one original and the AVIF copies Rupa wrote for it, each bar as long as its file.
 * Every number is from a real optimize run (SAMPLE in lib/site.ts).
 */
export function WidthStage() {
  const max = SAMPLE.original.bytes
  const bar = (bytes: number) => `${Math.max((bytes / max) * 100, 0.6)}%`
  return (
    <figure className="enter stage relative mt-14 overflow-hidden rounded-xl px-4 py-6 [--delay:340ms] sm:px-8 sm:py-10 md:mt-20">
      <div aria-hidden="true" className="stage-dots absolute inset-0" />
      <div className="relative">
        <p className="font-mono text-[12px] text-muted uppercase">Original</p>
        <div className="mt-3 grid grid-cols-[64px_1fr_72px] items-center gap-3 sm:grid-cols-[88px_1fr_88px] sm:gap-4">
          <span className="font-mono text-[13px] text-fg-2 tabular-nums">{SAMPLE.original.width} px</span>
          <span className="h-3 rounded-sm bg-white/[0.18]" style={{ width: "100%" }} />
          <span className="text-right font-mono text-[13px] text-fg-2 tabular-nums">{kb(SAMPLE.original.bytes)}</span>
        </div>

        <p className="mt-8 font-mono text-[12px] text-muted uppercase">Rupa’s copies · AVIF</p>
        <ul className="mt-3 flex flex-col gap-2.5">
          {SAMPLE.copies.map((c) => (
            <li key={c.width} className="grid grid-cols-[64px_1fr_72px] items-center gap-3 sm:grid-cols-[88px_1fr_88px] sm:gap-4">
              <span className="font-mono text-[13px] text-muted tabular-nums">{c.width} px</span>
              <span className="h-3 rounded-sm bg-accent" style={{ width: bar(c.bytes) }} />
              <span className="text-right font-mono text-[13px] text-fg tabular-nums">{kb(c.bytes)}</span>
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="relative mt-8 border-t border-white/[0.06] pt-4 text-[13px] leading-5 text-muted text-pretty">
        One real upload. The 1280 px copy stays at 1200 px, because Rupa never enlarges an image. Each bar is as long as its file.
      </figcaption>
    </figure>
  )
}

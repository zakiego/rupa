import { Button } from "@ui-sdk/react/button"

const FLOW = [
  { when: "Your app uploads an image", then: "It asks Rupa to optimize that key" },
  { when: "A page asks for it at 480 px, copies not ready", then: "Serve the original, ask Rupa again" },
  { when: "Rupa finishes", then: "Every width and format, then the manifest" },
  { when: "The next page asks for it at 480 px", then: "Serve the 11 KB AVIF copy" },
]

const BUCKET = [
  { title: "Any S3 store", body: "Anything that speaks the S3 API. Each bucket gets its own keys in one config file." },
  { title: "Copies sit next to the original", body: "Under a prefix you choose, _rupa/ by default, so the bucket you already serve from holds them." },
  { title: "Nothing is deleted", body: "Rupa reads originals and writes copies. It never overwrites or removes a file." },
  { title: "One token per app", body: "Each app gets its own token, and a token only reaches the buckets listed for it." },
]

const LINK =
  "text-fg underline decoration-faint underline-offset-[0.2em] transition-[text-decoration-color] duration-250 hover:decoration-fg"

function SectionHead({ id, title, children }: { id?: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 md:gap-8">
      <h2
        id={id}
        className="scroll-mt-24 text-[28px] leading-8 font-[510] tracking-[-0.022em] text-balance md:text-[48px] md:leading-[48px]"
      >
        {title}
      </h2>
      {children ? (
        <p className="max-w-[520px] text-[15px] leading-6 text-muted md:pt-2 md:text-[17px] md:leading-[27px]">
          {children}
        </p>
      ) : null}
    </div>
  )
}

export function Fallback() {
  return (
    <section aria-labelledby="fallback" className="border-t border-white/[0.08]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-24 md:py-32">
        <SectionHead id="fallback" title="Original first, then the copies">
          A page never waits on Rupa. Until the copies exist, the same URL shows the original.{" "}
          <a href="/docs/serving" className={LINK}>
            Serving the copies
          </a>
        </SectionHead>
        <ul className="mt-12 md:mt-20">
          {FLOW.map((f) => (
            <li
              key={f.when}
              className="grid gap-1 border-t border-white/[0.06] py-4 last:border-b md:grid-cols-2 md:gap-8 md:py-5"
            >
              <span className="text-[15px] font-[510] text-fg">{f.when}</span>
              <span className="font-mono text-[13px] leading-6 text-muted">→ {f.then}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Bucket() {
  return (
    <section aria-labelledby="bucket" className="border-t border-white/[0.08]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-24 md:py-32">
        <SectionHead id="bucket" title="Your bucket, your keys">
          Rupa runs on your own machine and writes into storage you already pay for.{" "}
          <a href="/docs/configuration" className={LINK}>
            Configuration
          </a>
        </SectionHead>
        <dl className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 md:mt-20 lg:grid-cols-4">
          {BUCKET.map((b) => (
            <div key={b.title} className="flex flex-col gap-2 border-t border-white/[0.06] pt-5">
              <dt className="text-[15px] font-[510] text-fg">{b.title}</dt>
              <dd className="text-[14px] leading-[22px] text-muted text-pretty">{b.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export function Api() {
  return (
    <section aria-labelledby="api" className="border-t border-white/[0.08]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-24 md:py-32">
        <SectionHead id="api" title="One request">
          Send a bucket and a key. Rupa answers at once and does the work in the background.{" "}
          <a href="/docs/api" className={LINK}>
            API reference
          </a>
        </SectionHead>
        <div className="mt-12 grid gap-10 md:mt-20 lg:grid-cols-2 lg:gap-16">
          <pre className="min-w-0 rounded-lg border border-white/5 bg-code px-4 py-4 font-mono text-[13px] leading-[21px] break-words whitespace-pre-wrap text-syn-text">
            <span className="text-syn-key">POST</span> /v1/optimize{"\n"}
            <span className="text-syn-type">Authorization</span>: Bearer <span className="text-muted">&lt;token&gt;</span>
            {"\n\n"}
            {"{ "}
            <span className="text-syn-type">"bucket"</span>: <span className="text-syn-str">"media"</span>,{" "}
            <span className="text-syn-type">"key"</span>: <span className="text-syn-str">"posts/cover.png"</span>
            {" }"}
          </pre>
          <dl className="grid grid-cols-2 gap-8 text-[15px] leading-6">
            <div>
              <dt className="font-mono text-[12px] text-muted uppercase">In</dt>
              <dd className="mt-3 text-fg-2">A bucket name</dd>
              <dd className="text-fg-2">A JPEG, PNG, WebP, AVIF or TIFF key</dd>
            </div>
            <div>
              <dt className="font-mono text-[12px] text-muted uppercase">Out, in the same bucket</dt>
              <dd className="mt-3 text-fg-2">AVIF and WebP at 8 widths</dd>
              <dd className="text-fg-2">A manifest with every size</dd>
            </div>
          </dl>
        </div>
        <div className="mt-12 border-t border-white/[0.06] pt-6">
          <p className="font-mono text-[12px] text-muted uppercase">What it writes for posts/cover.png</p>
          <ul className="mt-3 flex flex-col gap-1 font-mono text-[13px] break-all text-muted">
            <li>_rupa/posts/cover.png/480.avif</li>
            <li>_rupa/posts/cover.png/480.webp</li>
            <li>_rupa/posts/cover.png/manifest.json</li>
          </ul>
        </div>
      </div>
    </section>
  )
}

export function Name() {
  return (
    <section aria-labelledby="name" className="border-t border-white/[0.08]">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center px-4 py-28 text-center sm:px-6 lg:px-8 md:py-40">
        <h2
          id="name"
          className="text-[clamp(2rem,1.2rem+3.6vw,4rem)] leading-[1.08] font-[510] tracking-[-0.022em] text-balance"
        >
          Rupa is Indonesian for form
        </h2>
        <p className="mt-4 text-[15px] leading-6 text-muted md:text-[17px]">
          One image in, the same picture in every size your pages need.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Button
            render={<a href="/docs" />}
            className="inline-flex h-11 items-center rounded-full bg-invert px-5 text-base font-[510] text-ink transition-[background-color,scale] duration-150 ease-[cubic-bezier(.25,.46,.45,.94)] hover:bg-white active:scale-[0.97]"
          >
            Read the docs
          </Button>
          <Button
            render={<a href="/docs/self-hosting" />}
            className="inline-flex h-11 items-center rounded-full px-5 text-base font-[510] text-fg shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)] transition-[background-color,scale] duration-150 ease-[cubic-bezier(.25,.46,.45,.94)] hover:bg-white/[0.08] active:scale-[0.97]"
          >
            Host it yourself
          </Button>
        </div>
      </div>
    </section>
  )
}

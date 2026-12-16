import { ImageResponse } from "next/og"

export const ogSize = { width: 1200, height: 630 }
export const ogAlt = "Rupa: small images from the bucket you already have"

function Mark({ size, fg, bg }: { size: number; fg: string; bg: string }) {
  const u = size / 32
  const frame = (x: number, y: number, s: number, r: number, filled = false) => (
    <div
      style={{
        position: "absolute",
        left: x * u,
        top: y * u,
        width: s * u,
        height: s * u,
        borderRadius: r * u,
        border: filled ? "none" : `${2.25 * u}px solid ${bg}`,
        background: filled ? bg : "transparent",
      }}
    />
  )
  return (
    <div style={{ position: "relative", display: "flex", width: size, height: size, borderRadius: 7 * u, background: fg }}>
      {frame(6.375, 6.375, 19.25, 2.5)}
      {frame(6.375, 12.375, 13.25, 2)}
      {frame(7.5, 19.5, 5, 1, true)}
    </div>
  )
}

export function markImage(size: number) {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", background: "#08090a" }}>
        <Mark size={size * 0.72} fg="#f7f8f8" bg="#08090a" />
      </div>
    ),
    { width: size, height: size },
  )
}

export function ogImage() {
  const facts = ["any S3 bucket", "AVIF and WebP", "456 KB PNG to 11 KB"]
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: 72,
          background: "#08090a",
          backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.07) 1px, transparent 0)",
          backgroundSize: "24px 24px",
          color: "#f7f8f8",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Mark size={52} fg="#f7f8f8" bg="#08090a" />
          <div style={{ fontSize: 36, fontWeight: 600, letterSpacing: "-0.02em" }}>Rupa</div>
          <div style={{ fontSize: 36, letterSpacing: "-0.02em", color: "#8a8f98" }}>by Zakiego</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ fontSize: 76, lineHeight: 1.04, fontWeight: 600, letterSpacing: "-0.022em", maxWidth: 980 }}>
            Small images from the bucket you already have
          </div>
          <div style={{ display: "flex", gap: 14 }}>
            {facts.map((f) => (
              <div
                key={f}
                style={{ display: "flex", fontSize: 32, color: "#d0d6e0", border: "1px solid #34343a", borderRadius: 999, padding: "8px 22px" }}
              >
                {f}
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 32, color: "#8a8f98" }}>rupa.zakiego.com</div>
      </div>
    ),
    ogSize,
  )
}

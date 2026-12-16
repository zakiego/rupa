export const site = {
  name: "Rupa",
  url: "https://rupa.zakiego.com",
  title: "Rupa: small images from the bucket you already have",
  description:
    "Rupa reads an image from your S3 bucket and writes AVIF and WebP copies at every width back next to it. Your app serves the original until they're ready.",
  ink: "#08090a",
} as const

/** A real optimize run: one 1200 px PNG and the AVIF copies Rupa wrote for it. */
export const SAMPLE = {
  original: { label: "PNG", width: 1200, bytes: 466_676 },
  copies: [
    { width: 32, bytes: 511 },
    { width: 96, bytes: 1_286 },
    { width: 160, bytes: 2_515 },
    { width: 320, bytes: 6_595 },
    { width: 480, bytes: 11_664 },
    { width: 640, bytes: 16_625 },
    { width: 960, bytes: 27_219 },
    { width: 1280, bytes: 33_196 },
  ],
} as const

export function kb(bytes: number) {
  const k = bytes / 1024
  return `${k < 10 ? k.toFixed(1) : Math.round(k)} KB`
}

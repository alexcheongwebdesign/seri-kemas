import manifestJson from './image-manifest.json'

// Every photo on the site. Files live in gen-photos/ and are turned into
// responsive WebP by scripts/process-images.mjs.
export const imageKeys = [
  'hero', 'living', 'bathroom', 'bedroom', 'hob', 'hood', 'grout', 'move-window', 'move-cabinet',
  'reno-dust', 'reno-film', 'reno-floor', 'office-desks', 'office-pantry', 'office-night', 'team', 'kit',
  'kitchen-after', 'kitchen-before', 'kitchen-clean', 'bath-after', 'bath-before', 'about-check', 'about-door',
] as const

export type ImageKey = (typeof imageKeys)[number]

type Entry = { widths: number[]; ratio: number }
const manifest = manifestJson as Record<string, Entry>
const fallback: Entry = { widths: [1280], ratio: 16 / 9 }
const entry = (key: ImageKey) => manifest[key] ?? fallback

/** True when the photo has been generated and processed. */
export const hasImage = (key: ImageKey) => key in manifest

/** The first of these photos that exists. */
export const pickImage = (...keys: ImageKey[]): ImageKey => keys.find(hasImage) ?? keys[keys.length - 1]

export const imageSrc = (key: ImageKey, width?: number) => {
  const m = entry(key)
  const w = width ?? m.widths[m.widths.length - 1]
  return `${import.meta.env.BASE_URL}images/${key}-${w}.webp`
}

export const imageSrcSet = (key: ImageKey) => entry(key).widths.map((w) => `${import.meta.env.BASE_URL}images/${key}-${w}.webp ${w}w`).join(', ')

export const imageRatio = (key: ImageKey) => entry(key).ratio

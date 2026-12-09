// Turns the Seri Kemas photo set in gen-photos/ into responsive WebP files in
// public/images/ and writes src/config/image-manifest.json.
// Run with: npm run images
import sharp from 'sharp'
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'

const SRC = 'gen-photos'
const OUT = 'public/images'
rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })

const manifest = {}
for (const file of readdirSync(SRC).filter((f) => /\.(jpe?g|png)$/i.test(f))) {
  const key = file.replace(/\.(jpe?g|png)$/i, '')
  const img = sharp(`${SRC}/${file}`)
  const { width, height } = await img.metadata()
  const ratio = +(width / height).toFixed(4)
  const widths = (ratio >= 1 ? [640, 1280, 1920] : [480, 800, 1200]).filter((w) => w <= width)
  for (const w of widths) await sharp(`${SRC}/${file}`).resize(w).webp({ quality: 76 }).toFile(`${OUT}/${key}-${w}.webp`)
  manifest[key] = { widths, ratio }
}

writeFileSync('src/config/image-manifest.json', JSON.stringify(manifest, null, 2) + '\n')
console.log('Wrote', Object.keys(manifest).length, 'images,', readdirSync(OUT).length, 'files')
if (!existsSync(SRC)) console.warn('No gen-photos folder found')

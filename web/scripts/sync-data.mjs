import { cpSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..', '..')
const src = join(root, 'data')
const dest = join(__dirname, '..', 'public', 'data')

if (!existsSync(src)) {
  console.warn('[sync-data] ../data not found, skip (CI should copy before build)')
  process.exit(0)
}

mkdirSync(join(dest, 'matches'), { recursive: true })
cpSync(join(src, 'players.json'), join(dest, 'players.json'))
cpSync(join(src, 'h2h.json'), join(dest, 'h2h.json'))
cpSync(join(src, 'summary.json'), join(dest, 'summary.json'))
if (existsSync(join(src, 'matches'))) {
  cpSync(join(src, 'matches'), join(dest, 'matches'), { recursive: true })
}
console.log('[sync-data] copied data/*.json → web/public/data')

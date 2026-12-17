// Checks the built app (dist/) against size budgets, so a change that makes it much bigger to download
// fails the tests instead of slipping in. Sizes are gzipped, as a server sends them.
// Run after a build: `npm run test:size` (builds first) or `node scripts/check-size.mjs`.
//
// To raise a budget on purpose (e.g. a new map), change it below; leave about 20% room over the size.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const KB = 1024
const BUDGETS = {
  // The app's own code plus React and the other libraries, in one file
  'Main script': 125 * KB,
  // Everything downloaded on a first visit: every script and style, including every map's shapes and
  // data (the offline copy saves them all). Raised from 200 KB to 240 KB for the Canada map, to 265 KB for Mexico, and to 310 KB for India.
  'All scripts and styles': 310 * KB,
}

const dist = new URL('../dist/', import.meta.url)
const assets = readdirSync(new URL('assets/', dist)).filter((f) => /\.(js|css)$/.test(f))
if (assets.length === 0) throw new Error('No built files in dist/assets: run `npm run build` first.')

const gz = (file) => gzipSync(readFileSync(new URL(join('assets', file), dist))).length
const sizes = Object.fromEntries(assets.map((f) => [f, gz(f)]))
// The main script is the one index.html loads
const main = readFileSync(new URL('index.html', dist), 'utf8').match(/<script[^>]+src="[^"]*assets\/([^"]+\.js)"/)?.[1]
if (!main || !(main in sizes)) throw new Error("Couldn't find the main script in dist/index.html.")

const measured = {
  'Main script': sizes[main],
  'All scripts and styles': Object.values(sizes).reduce((a, b) => a + b, 0),
}

const kb = (bytes) => `${(bytes / KB).toFixed(1)} KB`
for (const [file, size] of Object.entries(sizes).sort((a, b) => b[1] - a[1])) console.log(`  ${kb(size).padStart(9)}  ${file}`)
console.log()
let over = false
for (const [name, budget] of Object.entries(BUDGETS)) {
  const ok = measured[name] <= budget
  over ||= !ok
  console.log(`${ok ? '✓' : '✗'} ${name}: ${kb(measured[name])} of ${kb(budget)}${ok ? '' : ' — over budget'}`)
}
if (over) {
  console.error('\nThe app got bigger than its budget. Make it smaller, or raise the budget in scripts/check-size.mjs if that is intended.')
  process.exit(1)
}

// Rebuilds this repository's copy of the game from a checkout of the dxedge site,
// where the game is developed (frontend/public/tenth-orbit/).
//
//   node tools/sync.mjs /path/to/dxedge
//
// The copy here runs on GitHub Pages, which serves files and nothing else, so the
// parts of the game that need the dxedge.net server (accounts, the run board, runs
// kept on the server, the site's visit counter) are switched off. Every change is
// listed below. Each one must match its text exactly once, or the script stops, so
// a change upstream can never be dropped without anyone noticing.
import { cpSync, readFileSync, writeFileSync, rmSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = join(dirname(fileURLToPath(import.meta.url)), '..')
const from = process.argv[2] && join(process.argv[2], 'frontend/public/tenth-orbit')
if (!from || !existsSync(join(from, 'engine.js'))) { console.error('Usage: node tools/sync.mjs /path/to/dxedge'); process.exit(1) }

const KEEP = new Set(['tenth-orbit.html', 'screenshot.png', 'screenshot-title.png', '.git', '.nojekyll', 'README.md', 'LICENSE', 'tools'])
for (const f of readdirSync(here)) if (!KEEP.has(f)) rmSync(join(here, f), { recursive: true })
cpSync(from, here, { recursive: true })

function patch(file, edits) {
  let s = readFileSync(join(here, file), 'utf8')
  for (const [a, b] of edits) {
    const n = s.split(a).length - 1
    if (n !== 1) { console.error(`${file}: expected one match, found ${n}, for:\n${a}`); process.exit(1) }
    s = s.replace(a, () => b)
  }
  writeFileSync(join(here, file), s)
}

const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'"

patch('index.html', [
  // dxedge.net keeps its copy out of search engines; this one is meant to be found.
  // GitHub Pages cannot send security headers, so the content policy rides in the page.
  ['<meta name="robots" content="noindex, nofollow">\n', `<meta http-equiv="Content-Security-Policy" content="${CSP}">\n`],
  // The dxedge.net visit counter. It is not part of the game and is not in this repository.
  ['<script src="/lib/stat.js"></script>\n', ''],
  // Accounts and the run board need the server.
  ['<div class="starts more"><button id="board">Run board</button><button id="account">Account</button></div>',
   '<div class="starts more" hidden><button id="board">Run board</button><button id="account">Account</button></div>\n      <p class="away">This copy keeps everything on your device. Accounts and the shared run board are at <a href="https://dxedge.net/tenth-orbit/">dxedge.net/tenth-orbit</a>. To play offline, <a href="tenth-orbit.html" download>download the game as one file</a> (no music).</p>'],
])

patch('ui.js', [
  // No server here: never ask who is logged in, never send a run anywhere.
  ["function who() { api('/me')", "function who() { return; api('/me')"],
  ["const sharing = () => store.get('share', true)", 'const sharing = () => false'],
  ["'This run stays on this device. Settings can send runs to the run board.'", "'This run stays on this device. The shared run board is at dxedge.net/tenth-orbit.'"],
  // ...and do not offer a setting that would do nothing.
  ["    row('Keep my runs on the server',", "    ...(false ? [row('Keep my runs on the server',"],
  ["if (!v) store.del('unsent') }),", "if (!v) store.del('unsent') })] : []),"],
])

patch('style.css', [
  ['[hidden] { display: none !important }', '[hidden] { display: none !important }\n.away { margin: 10px 0 0; font-size: 13px; opacity: .8 }\n.away a { color: inherit }'],
])

patch('NOTICE.txt', [
  ['drawn for this game (scripts/tenth_orbit_art.py). CC0.', 'drawn for this game by a script in the dxedge repository\n(scripts/tenth_orbit_art.py). CC0.'],
])
console.log('Synced from', from)
await import('./single.mjs')

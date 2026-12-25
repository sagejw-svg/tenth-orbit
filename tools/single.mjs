// Packs the game in this folder into one file, tenth-orbit.html, that plays when it
// is opened straight from disk: scripts, styles, art, fonts and sound effects are all
// inside it. The music is left out, because it would make the file 17 MB.
//
//   node tools/single.mjs
//
// tools/sync.mjs runs this after it rebuilds the folder. As there, each change must
// match its text exactly once or the build stops.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = join(dirname(fileURLToPath(import.meta.url)), '..')
const text = f => readFileSync(join(here, f), 'utf8')
const b64 = f => readFileSync(join(here, f)).toString('base64')
function swap(s, edits, name) {
  for (const [a, b] of edits) {
    const n = s.split(a).length - 1
    if (n !== 1) { console.error(`${name}: expected one match, found ${n}, for:\n${a}`); process.exit(1) }
    s = s.replace(a, () => b)
  }
  return s
}
const inline = (name, s) => { if (/<\/script/i.test(s)) { console.error(`${name} holds a closing script tag`); process.exit(1) } return `<script>\n${s}\n</script>` }

const css = text('style.css').replace(/url\(([a-z0-9-]+\.woff2)\)/g, (_, f) => `url(data:font/woff2;base64,${b64(f)})`)
if (/url\((?!data:)/.test(css)) { console.error('style.css still loads a file'); process.exit(1) }

const ui = swap(text('ui.js'), [
  ["atlas.src = 'atlas.png'", `atlas.src = 'data:image/png;base64,${b64('atlas.png')}'`],
  // No music in this file, so no music setting.
  ["    row('Music',", "    ...(false ? [row('Music',"],
  ["store.set('music-level', v); volume() }),", "store.set('music-level', v); volume() })] : []),"],
  ["let music = store.get('music', false)", 'let music = false'],
  // A link to a file on someone's disk is no use to anyone else: share seeds as links to the site.
  ['url = `${location.origin}${location.pathname}#seed=${h.seed}`', 'url = `https://dxedge.net/tenth-orbit/#seed=${h.seed}`'],
], 'ui.js')

// The sound effects, and a stand-in for fetch that hands them out. Nothing in this file reaches the network.
const clips = Object.fromEntries(readdirSync(join(here, 'audio')).filter(f => f.endsWith('.mp3') && !f.startsWith('music-')).sort().map(f => ['audio/' + f, b64('audio/' + f)]))
const pack = `const PACK = ${JSON.stringify(clips)}
window.fetch = url => {
  const d = PACK[url]
  if (!d) return Promise.reject(new Error('This file does not use the network.'))
  const s = atob(d), a = new Uint8Array(s.length)
  for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i)
  return Promise.resolve(new Response(a, { headers: { 'Content-Type': 'audio/mpeg' } }))
}`

const CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"
const notice = text('NOTICE.txt').replace(/--/g, '- -')
let html = text('index.html')
html = swap(html, [
  ['<!DOCTYPE html>\n', `<!DOCTYPE html>\n<!--\nThe Tenth Orbit, single-file edition. Play online, with music: https://dxedge.net/tenth-orbit/\nSource and the GPL text: https://github.com/sagejw-svg/tenth-orbit\n\n${notice}\n-->\n`],
  [html.match(/<meta http-equiv="Content-Security-Policy"[^>]*>/)[0], `<meta http-equiv="Content-Security-Policy" content="${CSP}">`],
  ['<link rel="icon" type="image/svg+xml" href="favicon.svg">', `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${b64('favicon.svg')}">`],
  ['<link rel="stylesheet" href="style.css">', `<style>\n${css}\n</style>`],
  [html.match(/<p class="away">.*<\/p>/)[0], '<p class="away">This is the single-file edition. It keeps everything on your device and has sound effects but no music. The full game, with music, accounts and the shared run board, is at <a href="https://dxedge.net/tenth-orbit/">dxedge.net/tenth-orbit</a>.</p>'],
  ['<a href="NOTICE.txt">Credits</a>', '<a href="https://github.com/sagejw-svg/tenth-orbit/blob/main/NOTICE.txt">Credits</a>'],
  ['<script src="data.js"></script>', inline('pack', pack) + '\n' + inline('data.js', text('data.js'))],
  ['<script src="atlas.js"></script>', inline('atlas.js', text('atlas.js'))],
  ['<script src="engine.js"></script>', inline('engine.js', text('engine.js'))],
  ['<script src="warrant.js"></script>', inline('warrant.js', text('warrant.js'))],
  ['<script src="ui.js"></script>', inline('ui.js', ui)],
], 'index.html')
if (/(src|href)="(?!https:|data:|#)/.test(html.replace(/<script>[\s\S]*?<\/script>/g, ''))) { console.error('The page still loads a file'); process.exit(1) }
writeFileSync(join(here, 'tenth-orbit.html'), html)
console.log('Wrote tenth-orbit.html,', (html.length / 1048576).toFixed(2), 'MB')

// Maintainers only. Regenerates ../engine.html from a deckkit build, so the
// skill plays decks with the same engine as deckkit itself: same CSS, same
// runtime, same story mode.
//
//   node skills/explicar-en-deck/tools/make-engine.mjs <dist-dir> <deck-slug>
//
// The deck at <deck-slug> must use every component build.mjs emits
// (statement, numbered-split, pillar, closing, List, Numbered, Bullet, Quote),
// otherwise Astro leaves their CSS out of the bundle. The script fails if a
// scoped-style id build.mjs relies on is missing from that page.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { CIDS } from '../build.mjs';

const [dist, slug] = process.argv.slice(2);
if (!dist || !slug) {
  console.error('usage: make-engine.mjs <dist-dir> <deck-slug>');
  process.exit(1);
}
const here = dirname(fileURLToPath(import.meta.url));
let html = readFileSync(join(dist, slug, 'index.html'), 'utf8');

for (const [name, cid] of Object.entries(CIDS)) {
  if (!html.includes(`data-astro-cid-${cid}`)) {
    throw new Error(`Scoped id for "${name}" (${cid}) is not on the page. A component changed: update CIDS in build.mjs.`);
  }
}

const svg = (p) => `url("data:image/svg+xml;base64,${readFileSync(join(dist, p)).toString('base64')}")`;
const css = [...html.matchAll(/<link rel="stylesheet" href="(\/_astro\/[^"]+\.css)">/g)]
  .map((m) => readFileSync(join(dist, m[1]), 'utf8'))
  .join('\n')
  .replace(/url\((\/assets\/[^)]+\.svg)\)/g, (_, p) => svg(p));

const entry = html.match(/<script type="module" src="(\/_astro\/[^"]+\.js)"><\/script>/)[1];
// Story mode is switched on by ?story=N. An artifact viewer passes no query
// string to the page, so the runtime reads window.__deckSearch first, which
// build.mjs sets from the deck's own "story" setting.
const js = execFileSync('npx', ['esbuild', join(dist, entry), '--bundle', '--format=iife', '--minify'], { encoding: 'utf8' })
  .replaceAll('location.search', '(window.__deckSearch??location.search)');

const fonts = html.match(/<link rel="stylesheet" href="(https:\/\/fonts\.googleapis\.com[^"]+)">/)[1];
const tail = html.slice(html.indexOf('</main>') + '</main>'.length, html.indexOf('<script type="module"'));

const engine = `<!doctype html>
<html lang="{{LANG}}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{TITLE}}</title>
<meta name="description" content="{{DESCRIPTION}}">
<link rel="stylesheet" href="${fonts}">
<style>
${css}
/* No deck index to go back to: an explainer is one deck. */
.topbar{display:none}
</style>
</head>
<body>
<div class="progress"><div class="progress__bar"></div></div>
<main class="deck" data-mode="normal">
{{SLIDES}}
</main>
${tail.trim()}
<script>{{BOOT}}</script>
<script>
${js.trim()}
</script>
</body>
</html>
`;
writeFileSync(join(here, '..', 'engine.html'), engine);
console.log(`engine.html written (${Math.round(engine.length / 1024)} KB)`);

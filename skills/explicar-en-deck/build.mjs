// Turns a deck.json into one self-contained HTML file played by deckkit's
// engine (engine.html): keyboard, presentation mode, overview, story mode, and
// slides that always fit the screen.
//
//   node build.mjs deck.json out.html             a file that opens anywhere
//   node build.mjs deck.json out.html --artifact  for the Artifact tool
//
// No dependencies: Node 18+ is enough.
import { readFileSync, writeFileSync, realpathSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Astro scoped-style ids of the deckkit components this file emits. They
 *  come from the build engine.html was made from; make-engine.mjs refuses to
 *  regenerate it if one of them is gone. */
export const CIDS = {
  slide: '5tozoqgj', statement: 'vitzrv2m', split: 'fbqea4b7', pillar: 'jaad2h5q',
  list: 'zpabmzwn', numbered: '7txrhtqe', bullet: 'msd5hd5m', quote: 'jbqbdnkr',
};

export const TYPES = ['title', 'statement', 'steps', 'bullets', 'point', 'quote', 'closing'];
export const BACKGROUNDS = ['paper', 'deep'];
const DEFAULT_BG = { title: 'deep', closing: 'deep' };
const LIMITS = { title: 90, body: 260, item: 70, items: 5 };

const a = (k) => `data-astro-cid-${CIDS[k]}`;

/** Text is escaped, then a short list of inline tags is let back in: enough to
 *  bold the turn of a title, link a source or break a long word, and nothing
 *  that could carry layout or script. */
export function inline(s = '') {
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    .replace(/&lt;(\/?)(strong|em|code|wbr|br)&gt;/g, '<$1$2>')
    .replace(/&lt;a href=&quot;(https?:\/\/[^&]+)&quot;&gt;(.*?)&lt;\/a&gt;/g,
      '<a href="$1" target="_blank" rel="noopener">$2</a>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}
const attr = (s = '') => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const paras = (body) => (Array.isArray(body) ? body : body ? [body] : []).map((p) => `<p>${inline(p)}</p>`).join('\n');

function title(text, { tag = 'h2', display = false } = {}) {
  const html = inline(text);
  const cls = ['title', display && 'title--display', html.includes('<strong>') && 'title--mixed'].filter(Boolean).join(' ');
  return `<${tag} class="${cls}">${html}</${tag}>`;
}

function statement(s) {
  return `<div class="duo duo--text-wide duo--solo" ${a('statement')}><div class="statement" ${a('statement')}>
${title(s.title, { tag: 'h1', display: true })}
<div class="statement__body" ${a('statement')}>${paras(s.body ?? s.lines)}</div></div></div>`;
}

function split(s, items) {
  return `<div class="duo duo--text-wide duo--solo" ${a('split')}><div class="block" ${a('split')}>
${title(s.title)}
${items}
${s.closing ? `<p class="subtitle block__closing" ${a('split')}>${inline(s.closing)}</p>` : ''}</div></div>`;
}

const RENDER = {
  title: statement,
  statement,
  closing: statement,
  steps: (s) => split(s, `<ul class="list" ${a('list')}>${s.items.map((t, i) => `<li class="numbered" ${a('numbered')}><span class="numbered__n" aria-hidden="true" ${a('numbered')}>(${i + 1})</span> <span class="numbered__text" ${a('numbered')}>${inline(t)}</span></li>`).join('\n')}</ul>`),
  bullets: (s) => split(s, `<ul class="list" ${a('list')}>${s.items.map((t) => `<li class="bullet" ${a('bullet')}>${inline(t)}</li>`).join('\n')}</ul>`),
  quote: (s) => split({ ...s, closing: s.by ? `— ${s.by}` : s.closing }, `<blockquote class="quote" ${a('quote')}>${inline(s.quote)}</blockquote>`),
  point: (s, i, all) => {
    const n = s.n ?? String(all.slice(0, i + 1).filter((x) => x.type === 'point').length).padStart(2, '0');
    return `<div class="duo duo--visual-wide duo--solo" ${a('pillar')}><div class="pillar" ${a('pillar')}>
<h2 class="pillar__title" ${a('pillar')}><span class="pillar__n" aria-hidden="true" ${a('pillar')}>(${inline(n)})</span> <span ${a('pillar')}>${inline(s.title)}</span></h2>
${paras(s.body)}</div></div>`;
  },
};

/** Problems that make the file wrong stop the build; problems that only make
 *  a slide crowded are warnings, because the engine shrinks a crowded slide
 *  instead of breaking it, and the author is the one who should cut. */
export function validate(deck) {
  const errors = [], warnings = [];
  if (!deck || !Array.isArray(deck.slides) || deck.slides.length === 0) errors.push('deck.slides must be a non-empty list');
  if (!deck?.title) errors.push('deck.title is required (it is the page title and the link preview)');
  (deck?.slides ?? []).forEach((s, i) => {
    const at = `slide ${i + 1}`;
    if (!TYPES.includes(s.type)) errors.push(`${at}: unknown type "${s.type}". Valid: ${TYPES.join(', ')}`);
    if (!s.title) errors.push(`${at}: title is required`);
    if (s.bg && !BACKGROUNDS.includes(s.bg)) errors.push(`${at}: bg "${s.bg}" is not one of ${BACKGROUNDS.join(', ')}`);
    if (['steps', 'bullets'].includes(s.type) && !(Array.isArray(s.items) && s.items.length)) errors.push(`${at}: ${s.type} needs items`);
    if (s.type === 'quote' && !s.quote) errors.push(`${at}: quote needs quote`);
    const plain = (t) => String(t ?? '').replace(/<[^>]+>|\*\*/g, '');
    if (plain(s.title).length > LIMITS.title) warnings.push(`${at}: title is ${plain(s.title).length} chars; over ${LIMITS.title} it renders smaller than its neighbours`);
    const body = [].concat(s.body ?? s.lines ?? []).map(plain).join(' ');
    if (body.length > LIMITS.body) warnings.push(`${at}: body is ${body.length} chars; over ${LIMITS.body}, split the slide`);
    if ((s.items ?? []).length > LIMITS.items) warnings.push(`${at}: ${s.items.length} items; over ${LIMITS.items}, split the slide`);
    (s.items ?? []).forEach((t, j) => plain(t).length > LIMITS.item && warnings.push(`${at}: item ${j + 1} is ${plain(t).length} chars; keep items under ${LIMITS.item}`));
  });
  if ((deck?.slides ?? []).length > 12) warnings.push(`${deck.slides.length} slides; an explanation past 12 is a document, not a deck`);
  return { errors, warnings };
}

/** The artifact host wraps the page in its own document, so for it the
 *  file is the document's insides: no doctype, html, head or body tags. */
export function asFragment(html) {
  return html
    .replace(/<!doctype html>\s*/i, '')
    .replace(/<html[^>]*>\s*|<\/html>\s*/g, '')
    .replace(/<head>\s*|<\/head>\s*|<body>\s*|<\/body>\s*/g, '')
    .replace(/<meta charset="utf-8">\s*|<meta name="viewport"[^>]*>\s*/g, '');
}

export function render(deck, engine) {
  const slides = deck.slides.map((s, i, all) => {
    const bg = s.bg ?? DEFAULT_BG[s.type] ?? 'paper';
    const notes = s.notes ? ` data-notes="${attr(s.notes)}"` : '';
    return `<section class="slide bg-${bg} accent-signal"${notes} ${a('slide')}>
<div class="slide__body" ${a('slide')}>${RENDER[s.type](s, i, all)}</div>
<footer class="slide__footer" ${a('slide')}><span class="slide__footer-text" ${a('slide')}>${inline(s.source ?? '')}</span><span class="slide__footer-brand" ${a('slide')}><span class="slide__footer-logo" role="presentation" aria-hidden="true" ${a('slide')}></span></span></footer>
</section>`;
  }).join('\n');

  // Story by default: the link someone receives plays on its own. A ?story
  // already in the URL wins, and Esc still leaves story mode. Set through
  // window.__deckSearch rather than the URL, because an artifact viewer hands
  // the page no query string and may refuse history.replaceState.
  const seconds = deck.story === false ? 0 : Math.min(30, Math.max(2, Number(deck.story) || 6));
  const boot = seconds
    ? `(function(){var q=new URLSearchParams(location.search);if(!q.has('story'))q.set('story','${seconds}');window.__deckSearch='?'+q.toString();})();`
    : '';
  const credit = deck.credit === false ? '<style>.slide__footer-logo{display:none}</style>' : '';

  return engine
    .replace('{{LANG}}', attr(deck.lang ?? 'es'))
    .replace('{{TITLE}}', attr(deck.title))
    .replace('{{DESCRIPTION}}', attr(deck.description ?? ''))
    .replace('{{SLIDES}}', () => slides + credit)
    .replace('{{BOOT}}', () => boot);
}

// Compare real paths: through a symlink (macOS /tmp, a linked skills folder)
// argv[1] and import.meta.url differ, and the build would silently do nothing.
const invokedPath = process.argv[1] && realpathSync(process.argv[1]);
if (invokedPath === realpathSync(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  const artifact = args.includes('--artifact');
  const [input, output] = args.filter((x) => x !== '--artifact');
  if (!input || !output) { console.error('usage: node build.mjs deck.json out.html [--artifact]'); process.exit(1); }
  const deck = JSON.parse(readFileSync(input, 'utf8'));
  const { errors, warnings } = validate(deck);
  warnings.forEach((w) => console.warn(`⚠ ${w}`));
  if (errors.length) { errors.forEach((e) => console.error(`✗ ${e}`)); process.exit(1); }
  const engine = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'engine.html'), 'utf8');
  const html = render(deck, engine);
  writeFileSync(output, artifact ? asFragment(html) : html);
  console.log(`✓ ${deck.slides.length} slides → ${output}`);
}

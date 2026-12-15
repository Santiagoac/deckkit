import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'src', 'content', 'decks');
const base = process.argv[2] ?? 'http://localhost:4321';

if (!existsSync(dir)) process.exit(0);

const decks = readdirSync(dir)
  .filter((f) => f.endsWith('.yaml'))
  .map((f) => {
    try { return parse(readFileSync(join(dir, f), 'utf8')); } catch { return null; }
  })
  .filter((d) => d?.slug);

if (!decks.length) process.exit(0);

const width = Math.max(...decks.map((d) => String(d.name ?? '').length));
console.log('');
for (const d of decks.sort((a, b) => (a.status === b.status ? 0 : a.status === 'published' ? -1 : 1))) {
  const tag = d.status === 'published' ? '' : '  (draft — not built)';
  console.log(`  ${String(d.name ?? '').padEnd(width)}  ${base}/${d.slug}${tag}`);
}
console.log('');

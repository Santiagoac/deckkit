
export const MINE = [
  'canon/',
  'company/',
  'src/content/',
  'public/assets/',
  'evals/mine/',
];

const TYPE = /^(\w+)(?:\([^)]*\))?!?:\s*(.+)$/;

export function summarize(lines) {
  const features = [];
  const fixes = [];
  const other = [];

  for (const raw of lines) {
    const line = String(raw ?? '').trim();
    if (!line) continue;

    const clean = line.replace(/\s*\(#\d+\)\s*$/, '');
    const m = clean.match(TYPE);
    if (!m) { other.push(clean); continue; }

    const [, type, subject] = m;
    if (type === 'feat') features.push(subject);
    else if (type === 'fix') fixes.push(subject);
    else other.push(subject);
  }

  const total = features.length + fixes.length + other.length;
  return { features, fixes, other, total, empty: total === 0 };
}

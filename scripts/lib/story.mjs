
export const MIN_SECONDS = 2;
export const MAX_SECONDS = 30;
export const DEFAULT_SECONDS = 5;

export function clampSeconds(value) {
  return Math.min(MAX_SECONDS, Math.max(MIN_SECONDS, value));
}

export function parseStory(search) {
  const params = new URLSearchParams(String(search ?? '').replace(/^\?/, ''));
  if (!params.has('story')) return { enabled: false, seconds: DEFAULT_SECONDS };

  const raw = params.get('story');
  if (raw === null || raw === '') return { enabled: true, seconds: DEFAULT_SECONDS };

  const n = /^-?\d*\.?\d+$/.test(raw.trim()) ? Number(raw) : NaN;
  if (!Number.isFinite(n)) return { enabled: true, seconds: DEFAULT_SECONDS };

  return { enabled: true, seconds: clampSeconds(n) };
}

export function buildShareUrl(base, { mode, seconds = DEFAULT_SECONDS }) {
  const url = new URL(base);
  if (mode === 'story') url.searchParams.set('story', String(clampSeconds(seconds)));
  else url.searchParams.delete('story');
  return url.toString();
}

import { randomBytes } from 'node:crypto';

const SUFFIX_BYTES = 6;

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*-[0-9a-f]{12}$/;

export function randomSuffix() {
  return randomBytes(SUFFIX_BYTES).toString('hex');
}

export function slugifyName(name) {
  const flat = String(name)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return flat || 'deck';
}

export function makeSlug(name) {
  return `${slugifyName(name)}-${randomSuffix()}`;
}

export function isSlug(value) {
  return typeof value === 'string' && SLUG_RE.test(value);
}

export function rotateSlug(slug) {
  const readable = String(slug).replace(/-[0-9a-f]{12}$/, '');
  return `${readable || 'deck'}-${randomSuffix()}`;
}

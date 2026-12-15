import { readFileSync } from 'node:fs';

export const SUGGESTED = {
  bytes: 500 * 1024,
  edge: 2400,
  ratio: 4,
};

export function readSize(buf) {
  if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i <= buf.length - 9) {
      if (buf[i] !== 0xff) { i++; continue; }
      const marker = buf[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
      }
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }
  return null;
}

export function inspect(path) {
  const buf = readFileSync(path);
  const size = readSize(buf);
  const ratio = size ? Math.max(size.width / size.height, size.height / size.width) : null;
  return { bytes: buf.length, size, ratio, edge: size ? Math.max(size.width, size.height) : null };
}

export function against(path, budgets = SUGGESTED) {
  const f = inspect(path);
  const problems = [];
  if (budgets.bytes && f.bytes > budgets.bytes) {
    problems.push(`${(f.bytes / 1024).toFixed(0)} KB (budget ${Math.round(budgets.bytes / 1024)} KB)`);
  }
  if (budgets.edge && f.edge && f.edge > budgets.edge) {
    problems.push(`${f.size.width}x${f.size.height} — longest edge over ${budgets.edge}px`);
  }
  if (budgets.ratio && f.ratio && f.ratio > budgets.ratio) {
    problems.push(`${f.size.width}x${f.size.height} is ${f.ratio.toFixed(1)}:1`);
  }
  return problems;
}

import fs from 'node:fs';
import path from 'node:path';

const TOKENS_PATH = path.resolve(
  import.meta.dirname,
  '../apps/web/src/styles/tokens.css'
);

function parseThemeTokens(css: string, blockPattern: RegExp): Record<string, string> {
  const match = css.match(blockPattern);
  const body = match?.[1] ?? '';
  const tokens: Record<string, string> = {};
  const varRegex = /--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\b/g;
  let m: RegExpExecArray | null;
  while ((m = varRegex.exec(body)) !== null) {
    if (m[1] && m[2]) tokens[m[1]] = m[2].toUpperCase();
  }
  return tokens;
}

function relativeLuminance(hex: string): number {
  const parts = hex.slice(1).match(/.{2}/g) ?? [];
  const [r = 0, g = 0, b = 0] = parts.map((channel) => {
    const v = parseInt(channel, 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const css = fs.readFileSync(TOKENS_PATH, 'utf-8');
const night = parseThemeTokens(css, /:root\s*\{([\s\S]*?)\}/);

interface PairCheck {
  fgName: string;
  bgName: string;
  requiredMin: number;
}

const checks: PairCheck[] = [
  { fgName: 'ink', bgName: 'canvas', requiredMin: 4.5 },
  { fgName: 'ink', bgName: 'surface', requiredMin: 4.5 },
  { fgName: 'muted', bgName: 'canvas', requiredMin: 4.5 },
  { fgName: 'muted', bgName: 'surface', requiredMin: 4.5 },
  { fgName: 'blue', bgName: 'canvas', requiredMin: 4.5 },
  { fgName: 'blue', bgName: 'surface', requiredMin: 4.5 },
  { fgName: 'mint', bgName: 'canvas', requiredMin: 4.5 },
  { fgName: 'mint', bgName: 'surface', requiredMin: 4.5 },
  { fgName: 'tangerine', bgName: 'canvas', requiredMin: 4.5 },
  { fgName: 'tangerine-pill', bgName: 'canvas', requiredMin: 4.5 },
  { fgName: 'tangerine-pill', bgName: 'surface', requiredMin: 4.5 },
];

let failed = 0;

for (const c of checks) {
  const fg = night[c.fgName];
  const bg = night[c.bgName];
  if (!fg || !bg) {
    console.error(`✗ Missing token: --${c.fgName} or --${c.bgName}`);
    failed += 1;
    continue;
  }
  const ratio = contrastRatio(fg, bg);
  const ok = ratio >= c.requiredMin;
  if (!ok) failed += 1;
  console.log(
    `${ok ? '✓' : '✗'} [night] --${c.fgName} (${fg}) on --${c.bgName} (${bg}): ${ratio.toFixed(2)}:1`
  );
}

if (failed > 0) {
  console.error(`\n${failed} WCAG AA contrast check(s) failed.`);
  process.exit(1);
}

console.log('\n✓ All night token pairs pass WCAG AA (>= 4.5:1).');

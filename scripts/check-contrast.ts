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
const paper = parseThemeTokens(css, /:root,\s*\[data-theme='paper'\]\s*\{([\s\S]*?)\}/);
const night = parseThemeTokens(css, /\[data-theme='night'\]\s*\{([\s\S]*?)\}/);

interface PairCheck {
  theme: 'paper' | 'night';
  fgName: string;
  bgName: string;
  requiredMin: number;
}

const checks: PairCheck[] = [
  { theme: 'paper', fgName: 'ink', bgName: 'canvas', requiredMin: 4.5 },
  { theme: 'paper', fgName: 'ink', bgName: 'surface', requiredMin: 4.5 },
  { theme: 'paper', fgName: 'muted', bgName: 'canvas', requiredMin: 4.5 },
  { theme: 'paper', fgName: 'muted', bgName: 'surface', requiredMin: 4.5 },
  { theme: 'paper', fgName: 'blue', bgName: 'canvas', requiredMin: 4.5 },
  { theme: 'paper', fgName: 'blue', bgName: 'surface', requiredMin: 4.5 },
  { theme: 'paper', fgName: 'mint', bgName: 'canvas', requiredMin: 4.5 },
  { theme: 'paper', fgName: 'mint', bgName: 'surface', requiredMin: 4.5 },
  { theme: 'paper', fgName: 'tangerine', bgName: 'canvas', requiredMin: 4.5 },
  { theme: 'paper', fgName: 'tangerine-pill', bgName: 'canvas', requiredMin: 4.5 },
  { theme: 'paper', fgName: 'tangerine-pill', bgName: 'surface', requiredMin: 4.5 },
  { theme: 'night', fgName: 'ink', bgName: 'canvas', requiredMin: 4.5 },
  { theme: 'night', fgName: 'ink', bgName: 'surface', requiredMin: 4.5 },
  { theme: 'night', fgName: 'muted', bgName: 'canvas', requiredMin: 4.5 },
  { theme: 'night', fgName: 'muted', bgName: 'surface', requiredMin: 4.5 },
  { theme: 'night', fgName: 'blue', bgName: 'canvas', requiredMin: 4.5 },
  { theme: 'night', fgName: 'blue', bgName: 'surface', requiredMin: 4.5 },
  { theme: 'night', fgName: 'mint', bgName: 'canvas', requiredMin: 4.5 },
  { theme: 'night', fgName: 'mint', bgName: 'surface', requiredMin: 4.5 },
  { theme: 'night', fgName: 'tangerine', bgName: 'canvas', requiredMin: 4.5 },
  { theme: 'night', fgName: 'tangerine-pill', bgName: 'canvas', requiredMin: 4.5 },
  { theme: 'night', fgName: 'tangerine-pill', bgName: 'surface', requiredMin: 4.5 },
];

let failed = 0;

for (const c of checks) {
  const palette = c.theme === 'paper' ? paper : night;
  const fg = palette[c.fgName];
  const bg = palette[c.bgName];
  if (!fg || !bg) {
    console.error(`✗ Missing token for ${c.theme}: --${c.fgName} or --${c.bgName}`);
    failed += 1;
    continue;
  }
  const ratio = contrastRatio(fg, bg);
  const ok = ratio >= c.requiredMin;
  if (!ok) failed += 1;
  console.log(
    `${ok ? '✓' : '✗'} [${c.theme}] --${c.fgName} (${fg}) on --${c.bgName} (${bg}): ${ratio.toFixed(2)}:1`
  );
}

if (failed > 0) {
  console.error(`\n${failed} WCAG AA contrast check(s) failed.`);
  process.exit(1);
}

console.log('\n✓ All paper & night token pairs pass WCAG AA (>= 4.5:1).');

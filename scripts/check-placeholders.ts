import fs from 'node:fs';
import path from 'node:path';

interface Finding {
  file: string;
  line: number;
  match: string;
}

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const STRICT = process.argv.includes('--strict');
const PATTERN = /\[NEED FROM AAKASH:[^\]]*\]/g;

const TARGET_PATHS = [
  path.join(REPO_ROOT, 'apps', 'web', 'src', 'config', 'site.ts'),
  path.join(REPO_ROOT, 'apps', 'web', 'src', 'content'),
  path.join(REPO_ROOT, 'apps', 'web', 'dist'),
];

function collectFiles(targetPath: string): string[] {
  if (!fs.existsSync(targetPath)) return [];
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) return [targetPath];

  const results: string[] = [];
  for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
    const full = path.join(targetPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full));
    } else if (/\.(ts|tsx|astro|mdx|md|html)$/i.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

const findings: Finding[] = [];

for (const target of TARGET_PATHS) {
  for (const file of collectFiles(target)) {
    const lines = fs.readFileSync(file, 'utf-8').split('\n');
    lines.forEach((content, index) => {
      const matches = content.match(PATTERN);
      if (matches) {
        for (const m of matches) {
          findings.push({
            file: path.relative(REPO_ROOT, file),
            line: index + 1,
            match: m,
          });
        }
      }
    });
  }
}

if (findings.length === 0) {
  console.log('✓ Zero [NEED FROM AAKASH: ...] placeholders found.');
  process.exit(0);
}

const header = STRICT
  ? `✗ Found ${findings.length} unresolved placeholder(s) (--strict mode):`
  : `⚠ Found ${findings.length} draft placeholder(s) awaiting confirmation:`;
console.warn(header);

for (const f of findings) {
  console.warn(`  - ${f.file}:${f.line} -> ${f.match}`);
}

process.exit(STRICT ? 1 : 0);

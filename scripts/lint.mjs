import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { transformWithOxc } from 'vite';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IGNORE_DIRS = new Set(['node_modules', 'dist', '.git']);

const FORBIDDEN_PATTERNS = [
  { name: 'FlowState-Private reference', regex: /FlowState-Private/i },
  { name: 'Dexie/IndexedDB legacy copy', regex: /\bDexie\b|\bIndexedDB\b/i },
  { name: 'Open Source claim in active source', regex: /Open\s+Source/i },
  { name: 'Unverified 100% Offline claim in active source', regex: /100%\s+Offline|completely\s+offline/i },
  { name: 'Private v2 leak in active source', regex: /Coming\s+in\s+v2|\bv2\.0\b/i },
];

const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else files.push(full);
  }
}
walk(ROOT_DIR);

let errors = 0;

for (const file of files) {
  const rel = path.relative(ROOT_DIR, file).replace(/\\/g, '/');

  // 1. Validate JSON files
  if (rel.endsWith('.json')) {
    try {
      JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (err) {
      console.error(`Invalid JSON in ${rel}: ${err.message}`);
      errors += 1;
    }
  }

  // 2. Check pure JS modules with node --check
  if (rel.endsWith('.js') || rel.endsWith('.mjs')) {
    try {
      execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    } catch (err) {
      console.error(`JS syntax check failed in ${rel}: ${err.stderr?.toString() || err.message}`);
      errors += 1;
    }
  }

  // 3. Parse JSX modules cleanly through Vite's OXC transform
  if (rel.endsWith('.jsx')) {
    try {
      const code = fs.readFileSync(file, 'utf8');
      await transformWithOxc(code, file, { lang: 'jsx' });
    } catch (err) {
      console.error(`JSX syntax check failed in ${rel}: ${err.message}`);
      errors += 1;
    }
  }

  // 4. Scan active website files for forbidden leaks & outdated claims
  if (/^(src\/|index\.html$|public\/sitemap\.xml$|vercel\.json$)/.test(rel)) {
    const content = fs.readFileSync(file, 'utf8');
    for (const rule of FORBIDDEN_PATTERNS) {
      if (rule.regex.test(content)) {
        console.error(`Policy check failed (${rule.name}) in ${rel}`);
        errors += 1;
      }
    }
  }

  // 5. Verify referenced /logo.png or local public assets exist
  if (/^(src\/|index\.html$)/.test(rel)) {
    const content = fs.readFileSync(file, 'utf8');
    for (const match of content.matchAll(/["'`](\/(?:logo\.png|screenshots\/[^"'`]+))["'`]/g)) {
      const assetPath = path.join(ROOT_DIR, 'public', match[1].replace(/^\//, ''));
      if (!fs.existsSync(assetPath)) {
        console.error(`Missing referenced public asset ${match[1]} in ${rel}`);
        errors += 1;
      }
    }
  }
}

if (errors > 0) {
  console.error(`Lint completed with ${errors} error(s).`);
  process.exit(1);
}

console.log(`Lint passed: checked ${files.length} files across JSON, JS, JSX, assets, and public disclosure policies.`);

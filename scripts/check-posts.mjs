// Runs before the build (npm run build): stops the site updating when a Field Note uses a photo
// that isn't there, is published with no writing or is named like a year or "draft", or a season line is doubled up or too long.
// See scripts/lib/checks.mjs.

import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { findPostProblems, findSeasonLineProblems, findSlugProblems } from './lib/checks.mjs';

const POSTS = 'src/content/blog';
const PHOTOS = 'src/assets/blog';
const SEASON_LINES = 'src/content/season-lines.json';

const files = (await readdir(POSTS)).filter((f) => f.endsWith('.md'));
const posts = await Promise.all(files.map(async (file) => ({ file, text: await readFile(path.join(POSTS, file), 'utf8') })));
const problems = [...findPostProblems(posts, (name) => existsSync(path.join(PHOTOS, name))), ...findSlugProblems(files)];

let lines = [];
try {
  lines = JSON.parse(await readFile(SEASON_LINES, 'utf8'));
} catch {
  problems.push(`${path.basename(SEASON_LINES)} isn’t valid JSON`);
}
if (Array.isArray(lines)) problems.push(...findSeasonLineProblems(lines.filter((entry) => entry && typeof entry === 'object')));
else problems.push(`${path.basename(SEASON_LINES)} should be a list of season lines`);

if (problems.length) {
  console.error(`\nField Notes, slug or season line problems, so the site wasn't updated:\n${problems.map((p) => `  • ${p}`).join('\n')}\n`);
  process.exit(1);
}
console.log(`✓ ${posts.length} Field Notes and ${lines.length} season lines checked`);

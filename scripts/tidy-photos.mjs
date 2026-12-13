// Tidies Field Notes photos after they're added in Pages CMS (runs in .github/workflows/tidy-photos.yml):
//   1. Names each post's photos after the post: <slug>.jpg for the cover, then <slug>-2.jpg, <slug>-3.jpg…
//      for photos in the post body, in order, and updates the post to match.
//   2. Shrinks originals larger than MAX_EDGE px on the long side, and strips every photo's metadata,
//      including where it was taken. Photos already tidied are left alone, so running it again changes nothing.
// The site build makes its own small, compressed copies for visitors; this keeps the stored originals sane.
// Run locally with: npm run photos

import { readdir, readFile, rename, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { MAX_EDGE, photoRefs, renamePostPhotos, tidyPhoto } from './lib/photos.mjs';

const POSTS = 'src/content/blog';
const PHOTOS = 'src/assets/blog';
const RESIZABLE = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const posts = (await readdir(POSTS)).filter((f) => f.endsWith('.md'));
const contents = new Map(await Promise.all(posts.map(async (f) => [f, await readFile(path.join(POSTS, f), 'utf8')])));

// A photo used by more than one post keeps its name rather than being claimed by one of them.
const usage = new Map();
for (const text of contents.values()) for (const ref of photoRefs(text)) usage.set(ref, (usage.get(ref) ?? 0) + 1);

const changes = [];

const exists = (name) => existsSync(path.join(PHOTOS, name));
for (const [file, original] of contents) {
  const { text, renames, warnings } = renamePostPhotos(file, original, { exists, usage });
  warnings.forEach((w) => console.warn(`! ${w}`));
  changes.push(...renames);
  if (text !== original) await writeFile(path.join(POSTS, file), text);
}

for (const [from, to] of changes) {
  await rename(path.join(PHOTOS, from), path.join(PHOTOS, to));
  console.log(`renamed ${from} → ${to}`);
}

for (const name of await readdir(PHOTOS)) {
  const ext = path.extname(name).toLowerCase();
  if (!RESIZABLE.has(ext)) continue;
  const file = path.join(PHOTOS, name);
  const before = await readFile(file);
  const tidied = await tidyPhoto(before, ext);
  if (!tidied) continue;
  await writeFile(file, tidied.buffer);
  const size = (bytes) => `${(bytes / 1e6).toFixed(1)} MB`;
  console.log(`${tidied.resized ? `resized ${name} to ${MAX_EDGE}px` : `removed metadata from ${name}`}: ${size(before.length)} → ${size(tidied.buffer.length)}`);
}

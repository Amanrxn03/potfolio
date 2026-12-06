#!/usr/bin/env node
import { existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, '..');

const CATALOG_PATH = path.join(WORKSPACE_ROOT, 'src', 'data', 'projects.catalog.json');
const PUBLIC_DIR = path.join(WORKSPACE_ROOT, 'public');

async function main() {
  const raw = await fs.readFile(CATALOG_PATH, 'utf-8');
  if (/[A-Z]:\\\\|\\Video projects\\/i.test(raw)) {
    throw new Error('SECURITY CHECK FAILED: Windows filesystem path detected inside projects.catalog.json');
  }

  const catalog = JSON.parse(raw);
  const seenIds = new Set();
  const seenHashes = new Set();

  let missingThumbs = 0;
  let missingPreviews = 0;
  let missingVideos = 0;

  for (const p of catalog.projects) {
    if (seenIds.has(p.id)) throw new Error(`Duplicate project ID: ${p.id}`);
    seenIds.add(p.id);

    if (seenHashes.has(p.sha256)) throw new Error(`Duplicate SHA-256: ${p.sha256}`);
    seenHashes.add(p.sha256);

    const thumbPath = path.join(PUBLIC_DIR, p.thumbnailUrl.replace(/^\//, ''));
    const previewPath = path.join(PUBLIC_DIR, p.previewUrl.replace(/^\//, ''));

    if (!existsSync(thumbPath)) missingThumbs++;
    if (!existsSync(previewPath)) missingPreviews++;
    if (p.videoUrl) {
      const vidPath = path.join(PUBLIC_DIR, p.videoUrl.replace(/^\//, ''));
      if (!existsSync(vidPath)) missingVideos++;
    }
  }

  console.log(
    JSON.stringify(
      {
        projects: catalog.projects.length,
        duplicatesRecorded: catalog.duplicates.length,
        companionAssets: catalog.companionAssets.length,
        missingThumbs,
        missingPreviews,
        missingVideos,
        failedFiles: catalog.failedFiles.length,
      },
      null,
      2
    )
  );

  if (missingThumbs || missingPreviews || missingVideos) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

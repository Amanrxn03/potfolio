#!/usr/bin/env node
/**
 * Repeatable Media Sync & Catalog Builder
 * ---------------------------------------
 * Scans the four untouched source folders under ./Video projects:
 *   - Adds Videos     -> Ads & Promotional Videos
 *   - Cinematography  -> Cinematography
 *   - Podcaste        -> Podcast Editing
 *   - Reels           -> Reels & Short-Form Content
 *
 * Actions:
 *   1. Recursively discovers all video files (and companion images).
 *   2. Computes SHA-256 hashes to detect and prevent duplicate project entries.
 *   3. Extracts exact video metadata via ffprobe (duration, dims, rotation, fps, codecs, creation year).
 *   4. Extracts non-black representative poster frames (.webp) preserving original aspect ratio.
 *   5. Generates lightweight muted H.264 hover previews (.mp4) for all unique videos.
 *   6. Generates web-optimized H.264 full videos (.mp4) for Tier-1 showcase works & browser compatibility,
 *      while listing oversized/raw masters in src/data/external-hosting-manifest.json.
 *   7. Updates src/data/projects.catalog.json non-destructively (preserving manual edits).
 *   8. Writes server-side-only .media-index.json (never bundled or exposed to client).
 *
 * Usage:
 *   node scripts/sync-media.mjs
 *   node scripts/sync-media.mjs --dry-run
 *   node scripts/sync-media.mjs --force
 */

import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { createReadStream, existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileRaw = promisify(execFile);
const execFileAsync = (cmd, args) => execFileRaw(cmd, args, { maxBuffer: 1024 * 1024 * 32 });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKSPACE_ROOT = path.resolve(__dirname, '..');

const SOURCE_ROOT = path.join(WORKSPACE_ROOT, 'Video projects');
const PUBLIC_PORTFOLIO_DIR = path.join(WORKSPACE_ROOT, 'public', 'assets', 'portfolio');
const THUMB_DIR = path.join(PUBLIC_PORTFOLIO_DIR, 'thumbnails');
const PREVIEW_DIR = path.join(PUBLIC_PORTFOLIO_DIR, 'previews');
const VIDEO_DIR = path.join(PUBLIC_PORTFOLIO_DIR, 'videos');
const SHOWREEL_DIR = path.join(PUBLIC_PORTFOLIO_DIR, 'showreel');

const CATALOG_PATH = path.join(WORKSPACE_ROOT, 'src', 'data', 'projects.catalog.json');
const MANIFEST_PATH = path.join(WORKSPACE_ROOT, 'src', 'data', 'external-hosting-manifest.json');
const DRIVE_REFS_PATH = path.join(WORKSPACE_ROOT, 'scripts', 'drive-references.json');
const SERVER_MEDIA_INDEX_PATH = path.join(WORKSPACE_ROOT, '.media-index.json');

const VIDEO_EXTENSIONS = new Set(['.mp4', '.mov', '.webm', '.m4v', '.avi', '.mkv']);
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

// Exact folder names preserved (including "Adds Videos" and "Podcaste")
// Priority order ensures cross-folder duplicates keep their primary showcase category.
const FOLDER_CONFIG = [
  {
    sourceFolder: 'Cinematography',
    category: 'Cinematography',
    categorySlug: 'cinematography',
    idPrefix: 'cine',
    defaultLabel: 'Cinematography Study',
  },
  {
    sourceFolder: 'Adds Videos',
    category: 'Ads & Promotional Videos',
    categorySlug: 'ads-promotional',
    idPrefix: 'ads',
    defaultLabel: 'Commercial Edit',
  },
  {
    sourceFolder: 'Podcaste',
    category: 'Podcast Editing',
    categorySlug: 'podcast-editing',
    idPrefix: 'pod',
    defaultLabel: 'Podcast Cut',
  },
  {
    sourceFolder: 'Reels',
    category: 'Reels & Short-Form Content',
    categorySlug: 'reels-short-form',
    idPrefix: 'reel',
    defaultLabel: 'Short-Form Reel',
  },
];

const ARGS = new Set(process.argv.slice(2));
const DRY_RUN = ARGS.has('--dry-run');
const FORCE_REGEN = ARGS.has('--force');

// Files <= MAX_FULL_LOCAL_VIDEO_SOURCE_MB or belonging to core showcase folders get
// web-optimized full H.264 transcodes in public/assets/portfolio/videos/.
// Larger raw masters (e.g. 80–450 MB Reels) also get thumbnails + 4.5s previews
// and are queued in external-hosting-manifest.json for Mux / Cloudinary / R2 CDN.
const MAX_LOCAL_REEL_SOURCE_MB = 25;
const ALWAYS_TRANSCODE_FOLDERS = new Set(['Cinematography', 'Adds Videos', 'Podcaste']);
const CONCURRENCY = 4;

async function resolveMediaBinaries() {
  let ffmpegPath = 'ffmpeg';
  let ffprobePath = 'ffprobe';

  try {
    const ffmpegMod = await import('ffmpeg-static');
    if (ffmpegMod?.default && existsSync(ffmpegMod.default)) {
      ffmpegPath = ffmpegMod.default;
    }
  } catch {
    // Fallback to global ffmpeg on PATH
  }

  try {
    const ffprobeMod = await import('ffprobe-static');
    const candidate = ffprobeMod?.default?.path ?? ffprobeMod?.path;
    if (candidate && existsSync(candidate)) {
      ffprobePath = candidate;
    }
  } catch {
    // Fallback to global ffprobe on PATH
  }

  return { ffmpegPath, ffprobePath };
}

async function sha256File(filePath) {
  return new Promise((resolve, reject) => {
    const hash = createHash('sha256');
    const stream = createReadStream(filePath);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve(hash.digest('hex')));
    stream.on('error', reject);
  });
}

async function walkDirectory(dirPath) {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  const files = [];
  for (const entry of entries) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkDirectory(full)));
    } else if (entry.isFile()) {
      files.push(full);
    }
  }
  return files;
}

function slugify(input) {
  return input
    .toLowerCase()
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

function computeAspectRatio(width, height) {
  if (!width || !height) return '16:9';
  const ratio = width / height;
  const known = [
    [16 / 9, '16:9'],
    [9 / 16, '9:16'],
    [4 / 3, '4:3'],
    [3 / 4, '3:4'],
    [4 / 5, '4:5'],
    [1, '1:1'],
    [21 / 9, '21:9'],
  ];
  for (const [target, label] of known) {
    if (Math.abs(ratio - target) < 0.04) return label;
  }
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const divisor = gcd(width, height);
  return `${Math.round(width / divisor)}:${Math.round(height / divisor)}`;
}

function inferYearFromFilenameOrMeta(filename, creationTime) {
  if (creationTime) {
    const dt = new Date(creationTime);
    if (!Number.isNaN(dt.getFullYear()) && dt.getFullYear() >= 2018 && dt.getFullYear() <= 2030) {
      return dt.getFullYear();
    }
  }
  const patterns = [
    /\b(202[0-9])(0[1-9]|1[0-2])(0[1-9]|[12][0-9]|3[01])\b/,
    /lv_\d+_(202[0-9])(0[1-9]|1[0-2])/,
    /VN(202[0-9])(0[1-9]|1[0-2])/,
    /VID[_-](202[0-9])(0[1-9]|1[0-2])/,
    /-\s*(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2},\s*(202[0-9])/i,
    /-(202[0-9])(0[1-9]|1[0-2])\d{2}-\d{4}/,
  ];
  for (const re of patterns) {
    const m = filename.match(re);
    if (m) return Number(m[1]);
  }
  return null;
}

function deriveReadableTitle(filename, folderMeta, year) {
  const base = filename.replace(/\.[^/.]+$/, '').trim();

  // Preserve named human-readable titles faithfully
  const isMachineCode =
    /^(lv_\d+_|lv_\d+_\d+|VN\d{8}|VID[_-]\d{8}|Instagram_\d+|_isdat_amaannnnn|miiracullouusss|\d{4}(\s*\(\d+\)|_\d+)?|\d{8}_\d+|\d{12,}|0\d{3})/.test(
      base
    );

  if (!isMachineCode) {
    return base
      .replace(/_s\b/g, "'s")
      .replace(/_/g, ': ')
      .replace(/\s*\((\d+)\)$/, ' — Cut $1')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Extract clean date tag if embedded in filename (e.g. lv_0_20250815 -> Aug 2025)
  const dateMatch = base.match(/(202[0-9])(0[1-9]|1[0-2])(0[1-9]|[12][0-9]|3[01])/);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  if (dateMatch) {
    const y = dateMatch[1];
    const mName = months[Number(dateMatch[2]) - 1];
    const day = dateMatch[3];
    const shortHash = base.slice(-4);
    return `${folderMeta.defaultLabel} — ${mName} ${day}, ${y} (${shortHash})`;
  }

  const cleanCode = base.replace(/\s+/g, ' ').trim();
  return year ? `${folderMeta.defaultLabel} ${cleanCode} (${year})` : `${folderMeta.defaultLabel} ${cleanCode}`;
}

async function probeVideo(ffprobePath, filePath) {
  const { stdout } = await execFileAsync(ffprobePath, [
    '-v',
    'quiet',
    '-print_format',
    'json',
    '-show_format',
    '-show_streams',
    filePath,
  ]);
  const data = JSON.parse(stdout);
  const vStream = (data.streams || []).find((s) => s.codec_type === 'video');
  const aStream = (data.streams || []).find((s) => s.codec_type === 'audio');

  let width = vStream?.width ?? null;
  let height = vStream?.height ?? null;

  // Check rotation from stream tags or displaymatrix side data
  let rotation = 0;
  if (vStream?.tags?.rotate) {
    rotation = Math.abs(Number(vStream.tags.rotate)) % 360;
  } else if (Array.isArray(vStream?.side_data_list)) {
    const dm = vStream.side_data_list.find((d) => typeof d.rotation === 'number');
    if (dm) rotation = Math.abs(Math.round(dm.rotation)) % 360;
  }
  if ((rotation === 90 || rotation === 270) && width && height) {
    [width, height] = [height, width];
  }

  let fps = null;
  if (vStream?.avg_frame_rate && vStream.avg_frame_rate !== '0/0') {
    const [num, den] = vStream.avg_frame_rate.split('/').map(Number);
    if (den) fps = Math.round((num / den) * 100) / 100;
  }

  const duration = data.format?.duration ? Math.round(Number(data.format.duration) * 100) / 100 : null;
  const creationTime = data.format?.tags?.creation_time ?? vStream?.tags?.creation_time ?? null;

  return {
    duration,
    width,
    height,
    resolution: width && height ? `${width}x${height}` : null,
    aspectRatio: computeAspectRatio(width, height),
    fps,
    videoCodec: vStream?.codec_name ?? null,
    audioCodec: aStream?.codec_name ?? null,
    creationTime,
  };
}

async function extractRepresentativeThumbnail(ffmpegPath, sourcePath, outPath, duration) {
  const seeks = duration && duration > 4 ? [duration * 0.22, duration * 0.5, duration * 0.72] : [0.4, 0.1];

  for (const seekSec of seeks) {
    const seekStr = Math.max(0, seekSec).toFixed(2);
    await execFileAsync(ffmpegPath, [
      '-y',
      '-ss',
      seekStr,
      '-i',
      sourcePath,
      '-vf',
      "thumbnail=36,scale='min(1280,iw)':'min(1280,ih)':force_original_aspect_ratio=decrease",
      '-frames:v',
      '1',
      '-c:v',
      'libwebp',
      '-quality',
      '84',
      outPath,
    ]);
    const st = await fs.stat(outPath);
    // Avoid near-black/empty frames (< 5.5 KB webp) by retrying next timestamp
    if (st.size >= 5500) {
      return;
    }
  }
}

async function generatePreviewClip(ffmpegPath, sourcePath, outPath, duration) {
  const startSec = duration && duration > 7 ? (duration * 0.18).toFixed(2) : '0.00';
  const clipDur = duration ? Math.min(4.5, Math.max(2.0, duration)).toFixed(2) : '4.50';

  await execFileAsync(ffmpegPath, [
    '-y',
    '-ss',
    startSec,
    '-t',
    clipDur,
    '-i',
    sourcePath,
    '-an',
    '-vf',
    "scale='if(gt(iw,ih),min(640,iw),-2)':'if(gt(iw,ih),-2,min(640,ih))'",
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    '28',
    '-pix_fmt',
    'yuv420p',
    '-profile:v',
    'main',
    '-movflags',
    '+faststart',
    outPath,
  ]);
}

async function generateWebOptimizedVideo(ffmpegPath, sourcePath, outPath, maxLongEdge = 1280) {
  await execFileAsync(ffmpegPath, [
    '-y',
    '-i',
    sourcePath,
    '-vf',
    `scale='if(gt(iw,ih),min(${maxLongEdge},iw),-2)':'if(gt(iw,ih),-2,min(${maxLongEdge},ih))'`,
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    '25',
    '-pix_fmt',
    'yuv420p',
    '-profile:v',
    'high',
    '-c:a',
    'aac',
    '-b:a',
    '128k',
    '-movflags',
    '+faststart',
    outPath,
  ]);
}

async function runPool(items, limit, worker) {
  let index = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const current = index++;
      await worker(items[current], current);
    }
  });
  await Promise.all(runners);
}

async function readJsonSafe(filePath, fallback) {
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function main() {
  if (!existsSync(SOURCE_ROOT)) {
    console.error(`Source directory not found: ${SOURCE_ROOT}`);
    process.exit(1);
  }

  const { ffmpegPath, ffprobePath } = await resolveMediaBinaries();
  console.log(`[sync-media] Using ffmpeg: ${ffmpegPath}`);
  console.log(`[sync-media] Using ffprobe: ${ffprobePath}`);

  if (!DRY_RUN) {
    await fs.mkdir(THUMB_DIR, { recursive: true });
    await fs.mkdir(PREVIEW_DIR, { recursive: true });
    await fs.mkdir(VIDEO_DIR, { recursive: true });
    await fs.mkdir(SHOWREEL_DIR, { recursive: true });
    await fs.mkdir(path.dirname(CATALOG_PATH), { recursive: true });
  }

  const existingCatalog = await readJsonSafe(CATALOG_PATH, { projects: [], companionAssets: [], duplicates: [] });
  const existingByHash = new Map();
  const existingById = new Map();
  for (const proj of existingCatalog.projects || []) {
    if (proj.sha256) existingByHash.set(proj.sha256, proj);
    if (proj.id) existingById.set(proj.id, proj);
  }

  const driveRefs = await readJsonSafe(DRIVE_REFS_PATH, {});

  const seenHashes = new Map();
  const usedIds = new Set();
  const queuedJobs = [];
  const companionAssets = [];
  const duplicateRecords = [];
  const externalHostingManifest = [];
  const serverMediaIndex = {};
  const failedFiles = [];

  const stats = {
    scannedFolders: 0,
    totalVideosFound: 0,
    uniqueVideos: 0,
    duplicatesSkipped: 0,
    thumbnailsGenerated: 0,
    previewsGenerated: 0,
    webVideosGenerated: 0,
    needsExternalHosting: 0,
    companionImages: 0,
    orphansRemoved: 0,
    newProjectsAdded: 0,
    existingProjectsPreserved: 0,
  };

  for (const folderMeta of FOLDER_CONFIG) {
    const folderPath = path.join(SOURCE_ROOT, folderMeta.sourceFolder);
    if (!existsSync(folderPath)) {
      console.warn(`[sync-media] Missing folder: ${folderPath}`);
      continue;
    }
    stats.scannedFolders += 1;
    const allFiles = await walkDirectory(folderPath);
    console.log(`[sync-media] Scanning "${folderMeta.sourceFolder}" (${allFiles.length} files)...`);

    for (const fullPath of allFiles) {
      const ext = path.extname(fullPath).toLowerCase();
      const filename = path.basename(fullPath);
      const relFromFolder = path.relative(folderPath, fullPath).replace(/\\/g, '/');
      const driveKey = `${folderMeta.sourceFolder}/${filename}`;
      const driveUrl = driveRefs[driveKey] || '';

      if (IMAGE_EXTENSIONS.has(ext)) {
        const stat = await fs.stat(fullPath);
        stats.companionImages += 1;
        companionAssets.push({
          filename,
          sourceFolder: folderMeta.sourceFolder,
          relativeSubpath: relFromFolder,
          format: ext.slice(1),
          fileSizeMB: Math.round((stat.size / (1024 * 1024)) * 100) / 100,
          driveUrl,
          note: 'Still image asset discovered alongside video reels (not listed as a video project).',
        });
        continue;
      }

      if (!VIDEO_EXTENSIONS.has(ext)) {
        continue;
      }

      stats.totalVideosFound += 1;
      const fileStat = await fs.stat(fullPath);
      const fileHash = await sha256File(fullPath);

      if (seenHashes.has(fileHash)) {
        stats.duplicatesSkipped += 1;
        const primary = seenHashes.get(fileHash);
        duplicateRecords.push({
          sha256: fileHash,
          keptId: primary.id,
          keptSource: `${primary.sourceFolder}/${primary.filename}`,
          skippedSource: `${folderMeta.sourceFolder}/${relFromFolder}`,
        });
        continue;
      }

      const existing = existingByHash.get(fileHash);
      const resolvedDriveUrl = driveUrl || existing?.driveUrl || '';
      let id = existing?.id;
      if (!id) {
        let candidate = `${folderMeta.idPrefix}-${slugify(filename)}`;
        if (usedIds.has(candidate)) {
          candidate = `${candidate}-${fileHash.slice(0, 6)}`;
        }
        id = candidate;
      }
      usedIds.add(id);

      seenHashes.set(fileHash, { id, sourceFolder: folderMeta.sourceFolder, filename });
      queuedJobs.push({
        id,
        fullPath,
        ext,
        filename,
        relFromFolder,
        folderMeta,
        fileStat,
        fileHash,
        existing,
        driveUrl: resolvedDriveUrl,
      });
    }
  }

  console.log(`[sync-media] Deduplicated ${stats.totalVideosFound} videos -> ${queuedJobs.length} unique projects (${stats.duplicatesSkipped} duplicates skipped).`);
  console.log(`[sync-media] Processing media with concurrency=${CONCURRENCY}...`);

  const projectsByOrder = new Array(queuedJobs.length);
  let completed = 0;

  await runPool(queuedJobs, CONCURRENCY, async (job, idx) => {
    const { id, fullPath, ext, filename, relFromFolder, folderMeta, fileStat, fileHash, existing, driveUrl } = job;
    try {
      const sizeMB = Math.round((fileStat.size / (1024 * 1024)) * 100) / 100;
      const meta = await probeVideo(ffprobePath, fullPath);
      const year = existing?.year ?? inferYearFromFilenameOrMeta(filename, meta.creationTime);

      const thumbFile = `${id}.webp`;
      const previewFile = `${id}.mp4`;
      const webVideoFile = `${id}.mp4`;

      const thumbAbs = path.join(THUMB_DIR, thumbFile);
      const previewAbs = path.join(PREVIEW_DIR, previewFile);
      const webVideoAbs = path.join(VIDEO_DIR, webVideoFile);

      const shouldTranscodeLocalVideo =
        ALWAYS_TRANSCODE_FOLDERS.has(folderMeta.sourceFolder) ||
        Boolean(existing?.featured) ||
        sizeMB <= MAX_LOCAL_REEL_SOURCE_MB ||
        meta.videoCodec === 'hevc' ||
        meta.videoCodec === 'h265';

      const maxEdge = ALWAYS_TRANSCODE_FOLDERS.has(folderMeta.sourceFolder) ? 1440 : 1080;
      const previousWithSameId = existingById.get(id);
      const contentReplaced = Boolean(previousWithSameId && previousWithSameId.sha256 !== fileHash);
      const regen = FORCE_REGEN || contentReplaced;

      if (!DRY_RUN) {
        if (regen || !existsSync(thumbAbs)) {
          await extractRepresentativeThumbnail(ffmpegPath, fullPath, thumbAbs, meta.duration);
          stats.thumbnailsGenerated += 1;
        }
        if (regen || !existsSync(previewAbs)) {
          await generatePreviewClip(ffmpegPath, fullPath, previewAbs, meta.duration);
          stats.previewsGenerated += 1;
        }
        if (shouldTranscodeLocalVideo && (regen || !existsSync(webVideoAbs))) {
          await generateWebOptimizedVideo(ffmpegPath, fullPath, webVideoAbs, maxEdge);
          stats.webVideosGenerated += 1;
        } else if (!shouldTranscodeLocalVideo && contentReplaced && existsSync(webVideoAbs)) {
          await fs.rm(webVideoAbs, { force: true });
        }
      }

      const hasLocalWebVideo = existsSync(webVideoAbs) || (DRY_RUN && shouldTranscodeLocalVideo);
      const needsExternalCdn = !shouldTranscodeLocalVideo || sizeMB > 50;

      if (needsExternalCdn) {
        stats.needsExternalHosting += 1;
        externalHostingManifest.push({
          id,
          filename,
          sourceFolder: folderMeta.sourceFolder,
          rawSizeMB: sizeMB,
          resolution: meta.resolution,
          duration: meta.duration,
          hasLocalWebTranscode: hasLocalWebVideo,
          recommendedProvider: 'Mux / Cloudinary / Cloudflare R2',
          driveUrl,
        });
      }

      if (existing) {
        stats.existingProjectsPreserved += 1;
      } else {
        stats.newProjectsAdded += 1;
      }

      const wasAutoTitle =
        existing &&
        existing.title === deriveReadableTitle(existing.filename, folderMeta, existing.year);
      const nextTitle =
        !existing
          ? deriveReadableTitle(filename, folderMeta, year)
          : existing.filename !== filename && (wasAutoTitle || !existing.title) && !existing.titleEdited
            ? deriveReadableTitle(filename, folderMeta, year)
            : existing.title || deriveReadableTitle(filename, folderMeta, year);

      const record = {
        id,
        filename,
        title: nextTitle,
        category: existing?.category || folderMeta.category,
        categorySlug: folderMeta.categorySlug,
        extraCategories: existing?.extraCategories || [],
        sourceFolder: folderMeta.sourceFolder,
        relativeSubpath: relFromFolder,
        thumbnailUrl: `/assets/portfolio/thumbnails/${thumbFile}`,
        previewUrl: `/assets/portfolio/previews/${previewFile}`,
        videoUrl: hasLocalWebVideo ? `/assets/portfolio/videos/${webVideoFile}` : '',
        cdnUrl: existing?.cdnUrl || '',
        hostingMode: hasLocalWebVideo
          ? sizeMB > 50
            ? 'local-optimized-cdn-recommended'
            : 'local-optimized'
          : 'preview-plus-external-cdn',
        duration: meta.duration,
        width: meta.width,
        height: meta.height,
        resolution: meta.resolution,
        aspectRatio: meta.aspectRatio,
        fps: meta.fps,
        format: ext.slice(1),
        videoCodec: meta.videoCodec,
        audioCodec: meta.audioCodec,
        fileSizeBytes: fileStat.size,
        fileSizeMB: sizeMB,
        year,
        description: existing?.description || '',
        role: existing?.role || '',
        tools: existing?.tools || [],
        featured: existing?.featured ?? false,
        driveUrl,
        sha256: fileHash,
      };

      projectsByOrder[idx] = record;
      serverMediaIndex[id] = fullPath;
      stats.uniqueVideos += 1;
      completed += 1;

      if (completed % 10 === 0 || completed === queuedJobs.length) {
        console.log(`[sync-media] Completed ${completed}/${queuedJobs.length} unique videos`);
      }
    } catch (err) {
      failedFiles.push({
        file: `${folderMeta.sourceFolder}/${relFromFolder}`,
        reason: err?.message || String(err),
      });
      console.error(`[sync-media] Failed ${folderMeta.sourceFolder}/${relFromFolder}:`, err?.message || err);
    }
  });

  const projects = projectsByOrder.filter(Boolean);

  // Clean up orphaned generated assets from deleted or replaced videos
  if (!DRY_RUN && failedFiles.length === 0) {
    const activeThumbs = new Set(projects.map((p) => path.basename(p.thumbnailUrl)));
    const activePreviews = new Set(projects.map((p) => path.basename(p.previewUrl)));
    const activeVideos = new Set(projects.filter((p) => p.videoUrl).map((p) => path.basename(p.videoUrl)));

    for (const [dir, activeSet] of [
      [THUMB_DIR, activeThumbs],
      [PREVIEW_DIR, activePreviews],
      [VIDEO_DIR, activeVideos],
    ]) {
      const files = await fs.readdir(dir);
      for (const file of files) {
        if (!activeSet.has(file)) {
          await fs.rm(path.join(dir, file), { force: true });
          stats.orphansRemoved += 1;
        }
      }
    }
  }

  // Check if a user showreel exists in public/assets/portfolio/showreel/
  let showreelInfo = {
    available: false,
    videoUrl: '',
    posterUrl: '',
    expectedLocation: 'public/assets/portfolio/showreel/showreel.mp4',
  };
  if (existsSync(SHOWREEL_DIR)) {
    const srFiles = await fs.readdir(SHOWREEL_DIR);
    const srVideo = srFiles.find((f) => VIDEO_EXTENSIONS.has(path.extname(f).toLowerCase()));
    const srPoster = srFiles.find((f) => IMAGE_EXTENSIONS.has(path.extname(f).toLowerCase()));
    if (srVideo) {
      showreelInfo = {
        available: true,
        videoUrl: `/assets/portfolio/showreel/${srVideo}`,
        posterUrl: srPoster ? `/assets/portfolio/showreel/${srPoster}` : '',
        expectedLocation: 'public/assets/portfolio/showreel/showreel.mp4',
      };
    }
  }

  const catalogPayload = {
    generatedAt: new Date().toISOString(),
    driveFolderUrl: 'https://drive.google.com/drive/folders/1_ZQgPUFYbabGJ1nuFbuq2Lt25NWq9XQN?usp=drive_link',
    showreel: showreelInfo,
    stats,
    projects,
    companionAssets,
    duplicates: duplicateRecords,
    driveOnlyReferences: [
      {
        folder: "YT Videos/Aadi's YT Videos",
        items: [
          {
            name: 'Dalai Hill 2.O',
            mimeType: 'video/mp4',
            driveUrl: 'https://drive.google.com/file/d/1H9WY0h1x9M3of29rlnYKggtnu4L2Saja/view?usp=drive_link',
          },
          {
            name: 'Uttranchal College Vlog.mp4',
            mimeType: 'video/mp4',
            driveUrl: 'https://drive.google.com/file/d/11z02rGWYttLFbhvid-0vw7S2YtlOpDBw/view?usp=drive_link',
          },
        ],
        note: 'Discovered on Google Drive only (not present in local Video projects folder).',
      },
    ],
    failedFiles,
  };

  if (!DRY_RUN) {
    await fs.writeFile(CATALOG_PATH, JSON.stringify(catalogPayload, null, 2), 'utf-8');
    await fs.writeFile(MANIFEST_PATH, JSON.stringify(externalHostingManifest, null, 2), 'utf-8');
    await fs.writeFile(SERVER_MEDIA_INDEX_PATH, JSON.stringify(serverMediaIndex, null, 2), 'utf-8');
  }

  console.log('\n[sync-media] Summary:');
  console.log(JSON.stringify(stats, null, 2));
  if (failedFiles.length) {
    console.warn('[sync-media] Failed files:', failedFiles);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

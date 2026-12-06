# Amandeep Pradhan — Video Editor & Visual Storyteller Portfolio

Cinematic portfolio powered by React, TypeScript, Vite, Tailwind CSS, Three.js / React Three Fiber, GSAP + ScrollTrigger, Lenis smooth scroll, Framer Motion, and custom GLSL shaders.

## Directory Layout

- `Video projects/` — Untouched original raw video source folders:
  - `Adds Videos` → **Ads & Promotional Videos**
  - `Cinematography` → **Cinematography**
  - `Podcaste` → **Podcast Editing**
  - `Reels` → **Reels & Short-Form Content**
- `public/assets/portfolio/` — Generated web assets (created by `npm run sync-media`):
  - `thumbnails/` — Representative non-black WebP frames preserving original aspect ratio
  - `previews/` — Lightweight muted H.264 4.5s hover preview clips
  - `videos/` — Web-optimized H.264 `+faststart` playback files
  - `showreel/` — Drop your final showreel here (e.g. `showreel.mp4`)
- `src/data/projects.catalog.json` — Centralized, editable project catalog
- `src/data/external-hosting-manifest.json` — Manifest of heavy raw masters recommended for Mux / Cloudinary / Cloudflare R2 CDN

---

## Importing New Videos in the Future

1. Drop your new `.mp4`, `.mov`, `.webm`, or `.m4v` files anywhere inside the four folders under `Video projects/` (nested subfolders are automatically scanned).
2. Run:
   ```bash
   npm run sync-media
   ```
   Optional flags:
   - `npm run sync-media:inspect` (`--dry-run`) — Scan and report without generating assets
   - `npm run sync-media:force` (`--force`) — Re-generate all thumbnails, previews, and web videos
   - `npm run check-catalog` — Validate catalog integrity and asset paths

`sync-media` deduplicates identical files via SHA-256, extracts metadata via `ffprobe`, generates thumbnails and previews for new entries, and **preserves any manual edits** you already made in `src/data/projects.catalog.json`.

---

## Editing Project Titles, Descriptions & Featured Status

Open `src/data/projects.catalog.json` and edit any project entry directly:
- `"title"`: Display title
- `"description"`: Editorial summary or brief
- `"role"`: Your specific contribution (e.g. `"Director of Photography, Editor, Colorist"`)
- `"tools"`: Array of tools used (e.g. `["DaVinci Resolve", "Premiere Pro"]`)
- `"featured"`: Set `true` to highlight in the homepage **Selected Works** grid
- `"cdnUrl"`: Optional Mux / Cloudinary / Cloudflare R2 URL for full high-bitrate streaming

---

## Adding Your Final Showreel

1. Place your finished showreel file at:
   `public/assets/portfolio/showreel/showreel.mp4`
   (Optionally add a poster image like `showreel-poster.webp` in the same folder.)
2. Run:
   ```bash
   npm run sync-media
   ```
3. The **MY VISUAL WORLD.** section will automatically switch from the placeholder stage to your full-width cinema showreel player.

---

## Development & Production Commands

```bash
npm run dev      # Start local Vite dev server (supports local HTTP range streaming for all masters)
npm run build    # Type-check and build production bundle into dist/
npm run preview  # Preview production build locally
```

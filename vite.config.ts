import { createReadStream, existsSync, statSync, readFileSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import type { Connect, Plugin } from 'vite';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Serves full-resolution local master videos during `vite dev` via HTTP 206 byte-range
 * requests mapped through server-side `.media-index.json`, ensuring Windows filesystem
 * paths are never exposed in client bundles or public responses.
 */
function localMediaStreamPlugin(): Plugin {
  const indexPath = path.resolve(__dirname, '.media-index.json');

  const attachMiddleware = (middlewares: Connect.Server) => {
    middlewares.use('/local-media-check', (_req: IncomingMessage, res: ServerResponse) => {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ available: existsSync(indexPath) }));
    });

    middlewares.use('/local-media', (req: IncomingMessage, res: ServerResponse, next: Connect.NextFunction) => {
      if (!req.url || !existsSync(indexPath)) return next();
      let id = '';
      try {
        id = decodeURIComponent(req.url.replace(/^\/+/, '').split('?')[0]);
      } catch {
        res.statusCode = 400;
        res.end('Malformed media identifier');
        return;
      }
      if (!id || id.includes('/') || id.includes('\\') || id.includes('..')) {
        res.statusCode = 400;
        res.end('Invalid media identifier');
        return;
      }

      let mediaMap: Record<string, string>;
      try {
        mediaMap = JSON.parse(readFileSync(indexPath, 'utf-8'));
      } catch {
        res.statusCode = 500;
        res.end('Media index unavailable');
        return;
      }

      const filePath = mediaMap[id];
      if (!filePath || !existsSync(filePath)) {
        res.statusCode = 404;
        res.end('Media not found');
        return;
      }

      const stat = statSync(filePath);
      const total = stat.size;
      const ext = path.extname(filePath).toLowerCase();
      const contentType =
        ext === '.mov'
          ? 'video/quicktime'
          : ext === '.webm'
            ? 'video/webm'
            : 'video/mp4';

      const range = req.headers.range;
      if (range) {
        const match = /bytes=(\d+)-(\d*)/.exec(range);
        if (!match) {
          res.statusCode = 416;
          res.setHeader('Content-Range', `bytes */${total}`);
          res.end();
          return;
        }
        const start = Number(match[1]);
        const end = match[2] ? Math.min(Number(match[2]), total - 1) : Math.min(start + 4 * 1024 * 1024, total - 1);
        if (start >= total || end < start) {
          res.statusCode = 416;
          res.setHeader('Content-Range', `bytes */${total}`);
          res.end();
          return;
        }
        res.statusCode = 206;
        res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Content-Length', String(end - start + 1));
        res.setHeader('Content-Type', contentType);
        createReadStream(filePath, { start, end }).pipe(res);
      } else {
        res.statusCode = 200;
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Content-Length', String(total));
        res.setHeader('Content-Type', contentType);
        createReadStream(filePath).pipe(res);
      }
    });
  };

  return {
    name: 'local-media-stream',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), localMediaStreamPlugin()],
  build: {
    chunkSizeWarningLimit: 750,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          'r3f-drei': ['@react-three/fiber', '@react-three/drei'],
          'motion-vendor': ['gsap', 'lenis', 'framer-motion'],
        },
      },
    },
  },
});

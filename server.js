import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DIST_DIR = path.resolve(__dirname, 'dist');

const CSP_HEADER = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "media-src 'self' blob:",
  "worker-src 'self' blob:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
].join('; ');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
};

function applySecurityHeaders(res) {
  res.setHeader('Content-Security-Policy', CSP_HEADER);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=(), payment=(), usb=(), microphone=(self)');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
}

/**
 * Safely resolve a URL path to a regular file inside `distDir`.
 * Rejects dot-segments, encoded dot-segments, double-encoding, backslashes, NUL bytes, and malformed escapes.
 * @param {string} rawUrl
 * @param {string} distDir
 * @returns {string | null}
 */
export function resolveDistPath(rawUrl, distDir = DEFAULT_DIST_DIR) {
  if (typeof rawUrl !== 'string') return null;
  const queryIdx = rawUrl.indexOf('?');
  const rawPath = queryIdx >= 0 ? rawUrl.slice(0, queryIdx) : rawUrl;
  const lower = rawPath.toLowerCase();

  if (
    rawPath.includes('\0') ||
    rawPath.includes('\\') ||
    rawPath.includes('..') ||
    lower.includes('%00') ||
    lower.includes('%5c') ||
    lower.includes('%2e') ||
    lower.includes('%25') ||
    lower.includes('%2f')
  ) {
    return null;
  }

  let decoded;
  try {
    decoded = decodeURIComponent(rawPath);
  } catch {
    return null;
  }

  if (
    decoded.includes('\0') ||
    decoded.includes('\\') ||
    decoded.includes('..')
  ) {
    return null;
  }

  const trimmed = decoded.replace(/^\/+/, '');
  if (!trimmed) return null;

  const root = path.resolve(distDir);
  const candidate = path.resolve(root, trimmed);
  if (candidate !== root && !candidate.startsWith(root + path.sep)) {
    return null;
  }
  return candidate;
}

function sendText(res, status, contentType, body, isHead) {
  const buf = Buffer.from(body, 'utf8');
  res.statusCode = status;
  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Length', buf.byteLength);
  res.end(isHead ? undefined : buf);
}

function sendFile(res, filePath, isHead) {
  let stat;
  try {
    stat = fs.statSync(filePath);
  } catch {
    return false;
  }
  if (!stat.isFile()) return false;

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] ?? 'application/octet-stream';
  res.statusCode = 200;
  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Length', stat.size);
  if (ext === '.html') {
    res.setHeader('Cache-Control', 'no-store');
  } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  }
  if (isHead) {
    res.end();
    return true;
  }
  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    if (!res.headersSent) {
      res.statusCode = 500;
      res.end('Internal error');
    } else {
      res.destroy();
    }
  });
  stream.pipe(res);
  return true;
}

export function createAppServer(options = {}) {
  const distDir = path.resolve(options.distDir ?? DEFAULT_DIST_DIR);

  return http.createServer((req, res) => {
    applySecurityHeaders(res);

    const method = req.method ?? 'GET';
    if (method !== 'GET' && method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      sendText(res, 405, 'text/plain; charset=utf-8', 'Method Not Allowed', false);
      return;
    }

    const isHead = method === 'HEAD';
    const rawUrl = req.url ?? '/';
    const queryIdx = rawUrl.indexOf('?');
    const rawPath = queryIdx >= 0 ? rawUrl.slice(0, queryIdx) : rawUrl;

    if (rawPath === '/healthz') {
      res.setHeader('Cache-Control', 'no-store');
      sendText(res, 200, 'application/json; charset=utf-8', '{"status":"ok"}', isHead);
      return;
    }

    const routePath = rawPath.length > 1 && rawPath.endsWith('/') ? rawPath.slice(0, -1) : rawPath;
    if (
      routePath === '/' ||
      routePath === '/demo' ||
      routePath === '/history' ||
      routePath === '/privacy' ||
      routePath === '/terms'
    ) {
      const indexFile = path.join(distDir, 'index.html');
      if (!sendFile(res, indexFile, isHead)) {
        sendText(res, 404, 'text/plain; charset=utf-8', 'Not Found', isHead);
      }
      return;
    }

    const resolved = resolveDistPath(rawUrl, distDir);
    if (!resolved || !sendFile(res, resolved, isHead)) {
      sendText(res, 404, 'text/plain; charset=utf-8', 'Not Found', isHead);
    }
  });
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const port = Number(process.env.PORT ?? 3000);
  const host = process.env.HOST ?? '0.0.0.0';
  const server = createAppServer();
  server.listen(port, host, () => {
    console.log(`KarnaSakshi server listening on http://${host}:${port}`);
  });
  const shutdown = () => server.close(() => process.exit(0));
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

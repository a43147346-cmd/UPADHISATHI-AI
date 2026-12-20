'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const { getConfig } = require('./src/config.js');
const { DataStore } = require('./src/store.js');
const { createApiHandler } = require('./src/router.js');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json'
};

// Explicit static file allowlist: server.js, src/, data/, tests/, .env are NEVER served over HTTP.
const ALLOWED_ROOT_FILES = new Set(['/index.html', '/manifest.json', '/sw.js']);
const ALLOWED_PREFIXES = ['/css/', '/js/', '/assets/'];

function createAppServer(overrides) {
  const config = getConfig(overrides);
  const store = new DataStore(config);
  const api = createApiHandler(store, config);

  const server = http.createServer(async function (req, res) {
    try {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('Referrer-Policy', 'no-referrer');
      res.setHeader('Permissions-Policy', 'microphone=(self)');

      const urlObj = new URL(req.url || '/', 'http://' + (req.headers.host || 'localhost'));

      if (urlObj.pathname === '/favicon.ico') {
        res.writeHead(204);
        res.end();
        return;
      }

      if (urlObj.pathname.startsWith('/api/')) {
        await api.handle(req, res, urlObj);
        return;
      }

      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Method not allowed' }));
        return;
      }

      const rawPath = urlObj.pathname === '/' ? '/index.html' : urlObj.pathname;
      const normalized = path.posix.normalize(rawPath);
      const isAllowed = ALLOWED_ROOT_FILES.has(normalized) ||
        ALLOWED_PREFIXES.some(function (prefix) { return normalized.startsWith(prefix); });

      if (!isAllowed || normalized.includes('..')) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }

      const filePath = path.join(config.rootDir, normalized.replace(/^\//, ''));
      if (!filePath.startsWith(config.rootDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const mime = MIME_TYPES[ext] || 'application/octet-stream';
      const cacheControl = ext === '.html' || normalized === '/sw.js'
        ? 'no-cache'
        : 'public, max-age=86400';

      res.writeHead(200, {
        'Content-Type': mime,
        'Cache-Control': cacheControl
      });
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      fs.createReadStream(filePath).pipe(res);
    } catch (err) {
      const code = err && err.statusCode ? err.statusCode : 500;
      if (!res.headersSent) {
        res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
      }
      res.end(JSON.stringify({ error: code === 500 ? 'Internal server error' : err.message }));
    }
  });

  return { server: server, config: config, store: store, api: api };
}

if (require.main === module) {
  const app = createAppServer();
  app.server.listen(app.config.port, app.config.host, function () {
    console.log('UpadhiSathi AI v2.0 running at http://localhost:' + app.config.port);
    console.log('Environment: ' + app.config.nodeEnv);
    console.log('Demo logins (passwords read from .env or defaults):');
    console.log('  Worker : 9876543210 | Mate: 9876543211 | Officer: 9876543212 | Admin: 9876543213');
  });
}

module.exports = { createAppServer: createAppServer };

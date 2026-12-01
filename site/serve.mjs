// Local preview of dist/ under the /portfoliov2/ base path. node site/serve.mjs [port]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const port = Number(process.argv[2] || process.env.PORT || 4321);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.xml': 'application/xml', '.txt': 'text/plain', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml' };

createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (!url.startsWith('/portfoliov2')) { res.writeHead(302, { Location: '/portfoliov2/' }); return res.end(); }
  let file = join(dist, url.replace(/^\/portfoliov2/, ''));
  try { if ((await stat(file)).isDirectory()) file = join(file, 'index.html'); } catch { file = join(dist, '404.html'); res.statusCode = 404; }
  try { const body = await readFile(file); res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream'); res.end(body); }
  catch { res.statusCode = 404; res.end('not found'); }
}).listen(port, () => console.log(`preview: http://localhost:${port}/portfoliov2/`));

import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, sep, extname } from 'node:path';

const root = fileURLToPath(new URL('../dist', import.meta.url));
const prefix = process.env.PREVIEW_PREFIX || '';
const port = Number(process.env.PREVIEW_PORT || 4173);
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml',
  '.mjs': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.vtt': 'text/vtt; charset=utf-8'
};

function byteRange(value, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(value);
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  return start <= end ? { start, end } : null;
}

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    if (!url.pathname.startsWith(prefix + '/')) throw new Error();
    let path = decodeURIComponent(url.pathname.slice(prefix.length));
    if (path.endsWith('/')) path += 'index.html';
    const file = resolve(root, '.' + path);
    if (!file.startsWith(root + sep) || !types[extname(file)]) throw new Error();
    const info = await stat(file);
    if (!info.isFile()) throw new Error();
    const type = types[extname(file)];
    const headers = { 'Content-Type': type, 'Content-Length': info.size, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' };
    let range;
    if (type.startsWith('video/')) {
      headers['Accept-Ranges'] = 'bytes';
      if (request.headers.range) {
        range = byteRange(request.headers.range, info.size);
        if (!range) {
          response.writeHead(416, { 'Content-Range': 'bytes */' + info.size });
          response.end();
          return;
        }
        headers['Content-Range'] = 'bytes ' + range.start + '-' + range.end + '/' + info.size;
        headers['Content-Length'] = range.end - range.start + 1;
      }
    }
    response.writeHead(range ? 206 : 200, headers);
    if (request.method === 'HEAD') {
      response.end();
      return;
    }
    const stream = createReadStream(file, range);
    stream.on('error', () => response.destroy());
    response.on('close', () => stream.destroy());
    stream.pipe(response);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('找不到頁面');
  }
}).listen(port, '127.0.0.1', () => console.log('本機預覽 http://127.0.0.1:' + port + prefix + '/'));

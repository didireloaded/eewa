/** Serves the browser version from a folder. Every address without a file gets the app, the way a host would. */
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp',
  '.ico': 'image/x-icon', '.ttf': 'font/ttf', '.wav': 'audio/wav',
};

export async function serve(folder) {
  const server = createServer(async (request, response) => {
    let asked;
    try {
      asked = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    } catch {
      response.writeHead(400);
      response.end();
      return;
    }
    const file = path.join(folder, path.normalize(asked));
    const page = path.extname(file) ? file : path.join(folder, 'index.html');
    try {
      const body = await readFile(page);
      response.writeHead(200, { 'content-type': TYPES[path.extname(page)] ?? 'application/octet-stream' });
      response.end(body);
    } catch {
      response.writeHead(404);
      response.end();
    }
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return { url: `http://localhost:${server.address().port}`, stop: () => { server.close(); server.closeAllConnections(); } };
}

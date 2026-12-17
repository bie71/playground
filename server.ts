import path from 'node:path';

const PORT = Number(process.env.PORT || 4174);
const BASE_PATH = (process.env.VITE_BASE_PATH || '/playground').replace(/\/+$/, '');
const DIST_DIR = path.resolve(new URL('./dist', import.meta.url).pathname);

Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    let pathname = url.pathname;

    if (pathname === '/health' || pathname === `${BASE_PATH}/health`) {
      return Response.json({ status: 'ok', service: 'idebox-playground' });
    }

    if (BASE_PATH && pathname === BASE_PATH) {
      return new Response(null, {
        status: 308,
        headers: { Location: `${BASE_PATH}/${url.search}` },
      });
    }

    if (BASE_PATH && pathname.startsWith(`${BASE_PATH}/`)) {
      pathname = pathname.slice(BASE_PATH.length) || '/';
    }

    const relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    const candidate = path.resolve(DIST_DIR, relPath);

    if (candidate.startsWith(`${DIST_DIR}${path.sep}`)) {
      const file = Bun.file(candidate);
      if (await file.exists()) {
        return new Response(file);
      }
    }

    return new Response(Bun.file(path.join(DIST_DIR, 'index.html')), {
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  },
});

console.log(`idebox-playground listening on http://0.0.0.0:${PORT}${BASE_PATH}/`);

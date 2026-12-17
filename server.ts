const PORT = Number(process.env.PORT || 4174);
const BASE_PATH = (process.env.VITE_BASE_PATH || '/playground').replace(/\/+$/, '');
const DIST_DIR = new URL('./dist', import.meta.url).pathname;

Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    let pathname = url.pathname;

    if (BASE_PATH && pathname.startsWith(BASE_PATH)) {
      pathname = pathname.slice(BASE_PATH.length) || '/';
    }

    const cleanPath = pathname === '/' ? '/index.html' : pathname;
    const candidate = `${DIST_DIR}${cleanPath}`;
    const file = Bun.file(candidate);
    if (await file.exists()) {
      return new Response(file);
    }

    return new Response(Bun.file(`${DIST_DIR}/index.html`), {
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  },
});

console.log(`idebox-playground listening on http://0.0.0.0:${PORT}${BASE_PATH}/`);

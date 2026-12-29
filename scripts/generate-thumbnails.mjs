// Run from the repository root. Vite resolves the exact TS registry used by the viewer.
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const server = await createServer({
  server: { port: 0, host: '127.0.0.1', hmr: false },
  optimizeDeps: { include: ['three', 'meshoptimizer'] },
  plugins: [
    {
      name: 'thumbnail-page',
      configureServer(vite) {
        vite.middlewares.use('/render', (_, res) => {
          res.setHeader('Content-Type', 'text/html');
          res.end('<!doctype html><title>Miniaturas EVA</title>');
        });
      },
    },
  ],
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage();
  page.on('pageerror', console.error);
  await page.goto(server.resolvedUrls.local[0] + 'render');
  const ids = await page.evaluate(async () => {
    const { SYSTEM_LIST } = await import('/src/data/systems.ts');
    // Load via Vite so that GLTFLoader and the viewer share the same Three instance.
    const { render } = await import('/scripts/render-thumbnail.js');
    window.render = render;
    return SYSTEM_LIST.map((s) => s.id);
  });
  await mkdir('public/thumbnails', { recursive: true });
  const requested = process.argv.slice(2);
  for (const id of requested) if (!ids.includes(id)) throw Error('Lámina desconocida ' + id);
  for (const id of requested.length ? requested : ids) {
    const url = await page.evaluate((id) => window.render(id), id);
    if (!url.startsWith('data:image/webp;')) throw Error(id);
    const bytes = Buffer.from(url.split(',')[1], 'base64');
    await writeFile(`public/thumbnails/${id}.webp`, bytes);
    console.log(id, bytes.length);
  }
} finally {
  await browser?.close();
  await server.close();
}

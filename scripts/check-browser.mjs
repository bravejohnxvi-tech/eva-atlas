import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
const base = process.env.ATLAS_URL || 'http://127.0.0.1:3210';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
});
try {
  for (const width of [360, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 800 }, hasTouch: width === 360 });
    page.setDefaultTimeout(60000);
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error' && !msg.location().url.includes('fonts.google')) errors.push(msg.text());
    });
    const capture = async (name) => {
      if (process.env.CAPTURES)
        await page.screenshot({ path: process.env.CAPTURES + '/' + name + width + '.png' });
    };
    const label = (name) => page.getByLabel(name, { exact: true });
    const click = (name) => label(name).click();
    const thumbnails = async () => {
      const photos = page.locator('img[src^="/thumbnails/"]');
      await photos.first().waitFor();
      const count = await photos.evaluateAll(async (imgs) => {
        await Promise.all(
          imgs.map(async (img) => {
            img.loading = 'eager';
            await img.decode();
            if (img.naturalWidth !== 480 || img.naturalHeight !== 360) throw Error(img.src);
            const res = await fetch(img.src, { cache: 'reload' });
            if (res.status !== 200 || !res.headers.get('cache-control')?.includes('immutable'))
              throw Error(img.src);
          })
        );
        return new Set(imgs.map((img) => img.src)).size;
      });
      assert.equal(count, 42);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    };
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await thumbnails();
    assert(
      await page.evaluate(
        () =>
          !performance.getEntriesByType('resource').some((entry) => /vendor-(three|viewport)-/.test(entry.name))
      )
    );
    if (width === 1280) {
      await click('Cambiar tema claro u oscuro');
      await page.waitForSelector('html.dark');
    }
    if (width === 360) {
      const row = page
        .locator('main article button')
        .filter({ has: page.getByText('Corazón', { exact: true }) })
        .first();
      assert((await row.boundingBox()).height <= 54, 'Altura de la tarjeta móvil');
    }
    await capture('home');
    await page.getByText('Animaciones y Simulaciones', { exact: true }).click();
    await label('Galería de simulaciones').waitFor();
    await thumbnails();
    const heart = page.getByText('Ciclo cardíaco · 72 lpm', { exact: true });
    await heart.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await capture('gallery');
    await heart.click();
    const slider = label('Posición del ciclo');
    await slider.waitFor();
    await page.waitForFunction(() => +document.querySelector('input[aria-label="Posición del ciclo"]').value > 0);
    await click('Pausar');
    const value = await slider.inputValue();
    await page.waitForTimeout(350);
    assert.equal(await slider.inputValue(), value);
    await capture('heart');
    if (width === 360) {
      const fullHeight = (await label('Simulación').boundingBox()).height;
      await click('Plegar reproductor');
      assert((await label('Simulación').boundingBox()).height < fullHeight / 2);
      await capture('compact');
      await click('Expandir reproductor');
      assert.equal(await slider.inputValue(), value);
    }
    if (width === 360) await click('Telemetría');
    const bounds = await slider.boundingBox();
    await page.mouse.move(bounds.x + 2, bounds.y + 6);
    await page.mouse.down();
    await page.mouse.move(bounds.x + bounds.width * 0.4, bounds.y + 6, { steps: 4 });
    await page.mouse.up();
    assert(Math.abs(+(await slider.inputValue()) - 40) < 2);
    await label('Velocidad').selectOption('0.25');
    await label('Saltar a fase').selectOption('0.25');
    assert.equal(+(await slider.inputValue()), 25);
    assert.equal(await page.locator('.simulation circle').first().getAttribute('cx'), '60');
    await click('Resaltar protagonistas');
    await click('Partículas de flujo');
    assert.equal(await label('Partículas de flujo').getAttribute('aria-pressed'), 'false');
    const canvas = page.locator('canvas').first();
    const withoutParticles = await canvas.screenshot();
    await click('Partículas de flujo');
    await page.waitForTimeout(300);
    assert(!(await canvas.screenshot()).equals(withoutParticles), 'El flujo debe cambiar el lienzo 3D pausado');
    await capture('curves');
    await slider.press('End');
    assert.equal(+(await slider.inputValue()), 100);
    await click('Reiniciar');
    assert.equal(+(await slider.inputValue()), 0);
    await click('Reproducir');
    await label('Simulación y lámina').selectOption('corazon/fast');
    await label('Pausar').waitFor();
    await click('Bucle');
    await page.waitForFunction(
      () => document.querySelector('input[aria-label="Posición del ciclo"]').value === '100'
    );
    await label('Reproducir').waitFor();
    await label('Simulación y lámina').selectOption('respiratorio/forced');
    await page.waitForFunction(() => +document.querySelector('input[aria-label="Posición del ciclo"]').value > 0);
    await click('Pausar');
    await capture('lungs');
    const regions = await page.evaluate(() =>
      ['header', 'canvas', '.simulation', '[aria-label="Salir de simulaciones"]'].map((sel) => {
        const el = document.querySelector(sel);
        const { top, bottom, left, right } = el.getBoundingClientRect();
        return { sel, top, bottom, left, right, overflow: el.scrollWidth - el.clientWidth };
      })
    );
    console.log(width, regions, errors);
    for (const [i, r] of regions.entries()) {
      assert(r.left >= 0 && r.right <= width && r.bottom <= 800 && r.overflow <= 1, r.sel);
      if (i) assert(r.top >= regions[i - 1].bottom - 1, r.sel);
    }
    await click('Cerrar simulación');
    await click('Simulaciones');
    await label('Simulación y lámina').waitFor();
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}

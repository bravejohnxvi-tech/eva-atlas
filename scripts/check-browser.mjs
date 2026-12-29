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
      assert.equal(count, 46);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    };
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await thumbnails();
    assert(
      await page.evaluate(
        () =>
          !performance
            .getEntriesByType('resource')
            .some((entry) => /vendor-(three|viewport)-/.test(entry.name))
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
    const expansion = page.getByRole('button', { name: 'Del nervio al movimiento' });
    await expansion.click();
    assert.equal(await label('Galería de simulaciones').locator('article').count(), 4);
    assert.equal(await label('Galería de simulaciones').locator('button').count(), 8);
    await expansion.evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await expansion.evaluate((el) => el.closest('.atelier-stage').scrollBy(0, -84));
    await page.waitForTimeout(320);
    if (process.env.CAPTURES && width === 1280)
      await label('Galería de simulaciones').screenshot({ path: process.env.CAPTURES + '/laminas.png' });
    await capture('expansion');
    await page.getByRole('button', { name: 'Todos (12)', exact: true }).click();
    const heart = page.getByText('Ciclo cardíaco · 72 lpm', { exact: true });
    await heart.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await capture('gallery');
    await heart.click();
    const slider = label('Posición del ciclo');
    await slider.waitFor();
    await page.waitForFunction(
      () => +document.querySelector('input[aria-label="Posición del ciclo"]').value > 0
    );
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
    assert(
      !(await canvas.screenshot()).equals(withoutParticles),
      'El flujo debe cambiar el lienzo 3D pausado'
    );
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
    await page.waitForFunction(
      () => +document.querySelector('input[aria-label="Posición del ciclo"]').value > 0
    );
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
    for (const [id, phase] of [
      ['axon/saltatory', '0.34'],
      ['axon/block', '0.67'],
      ['sinapsis/glutamate', '0.34'],
      ['sinapsis/low-ca', '0.5'],
      ['placa-motora/endplate', '0.36'],
      ['placa-motora/myasthenia', '0.56'],
      ['sarcomero/sliding', '0.5'],
      ['sarcomero/isometric', '0.5'],
    ]) {
      await label('Simulación y lámina').selectOption(id);
      await page.waitForFunction(
        () => +document.querySelector('input[aria-label="Posición del ciclo"]').value > 0
      );
      await label('Saltar a fase').selectOption(phase);
      await label('Reproducir').waitFor();
      if (!(await label('Telemetría didáctica').isVisible())) await click('Telemetría');
      assert.equal(+(await slider.inputValue()), Math.round(+phase * 100));
      const boxes = await page.evaluate(() =>
        ['header', 'canvas', '.simulation', '[aria-label="Salir de simulaciones"]'].map((selector) => {
          const el = document.querySelector(selector);
          const { top, bottom, left, right } = el.getBoundingClientRect();
          return { top, bottom, left, right, overflow: el.scrollWidth - el.clientWidth };
        })
      );
      for (const [index, box] of boxes.entries()) {
        assert(box.left >= 0 && box.right <= width && box.bottom <= 800 && box.overflow <= 1, id);
        if (index) assert(box.top >= boxes[index - 1].bottom - 1, id);
      }
      const tops = await label('Telemetría didáctica')
        .locator('svg')
        .evaluateAll((nodes) => nodes.map((el) => el.getBoundingClientRect().top));
      assert(tops.length >= 2 && Math.max(...tops) - Math.min(...tops) < 1, id);
      await page.waitForTimeout(350);
      await capture(id.split('/')[1]);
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

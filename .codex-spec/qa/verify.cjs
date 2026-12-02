const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'es-MX' });
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto(pathToFileURL(path.resolve(__dirname, '../../wisc_iv_calculadora_protocolo.html')).href);
    const tab = code => page.locator('#protocol [data-code="' + code + '"]:visible').click();
    const item = id => page.locator('#proto-panel [data-item="' + id + '"]');
    const score = (id, value, group = 0) => item(id).locator('.proto-options[role=group]').nth(group).getByRole('button', { name: String(value), exact: true }).click();
    const pn = code => page.locator('#in-' + code).inputValue();
    const status = () => page.locator('#proto-panel [role=status]').textContent();
    const process = async () => (await page.locator('#proto-process .proto-chip').allTextContents()).join(' · ');
    const selectAge = years => page.selectOption('#ageSel', years + ':0-' + years + ':3');
    const done = (number, actual) => console.log(number + '. ' + actual);

    await selectAge(9);
    await tab('SE');
    for (const [id, value] of [[3,2],[4,2],[5,2],[6,1],[7,0],[8,0],[9,0]]) await score(id, value);
    assert.equal(await pn('SE'), '9');
    assert.match(await status(), /reactivo 9\./);
    assert.deepEqual(await page.locator('#proto-panel .proto-credit').filter({ hasText: 'Crédito' }).allTextContents(), ['Crédito +1','Crédito +1']);
    done(1, 'SE = 9, créditos +1/+1, discontinuación en 9');

    for (const width of [1280, 390]) {
      await page.setViewportSize({width, height:900});
      await page.emulateMedia({colorScheme:'light'});
      await page.locator('#protocol').evaluate(element => element.scrollIntoView({block:'start'}));
      await page.screenshot({path:path.join(__dirname, 'se-scored-' + width + '.png')});
    }
    await page.setViewportSize({width:1280, height:900});

    await selectAge(12);
    await tab('VB');
    await score(9, 1);
    assert.match(await status(), /Aplicar en orden inverso/);
    await score(8, 2);
    await score(7, 2);
    assert.deepEqual(await page.locator('#proto-panel .proto-credit').filter({ hasText: 'Crédito' }).allTextContents(), ['Crédito +1','Crédito +1','Crédito +1','Crédito +1','Crédito +2','Crédito +2']);
    assert.equal(await pn('VB'), '13');
    assert.equal(await status(), '');
    done(2, 'VB avisa inversión tras 9=1, créditos 1–6 = 8, PN 13');

    await tab('RD');
    for (const [id, first, second] of [['d1',1,1],['d2',1,0],['d3',0,0]]) {
      await score(id, first);
      await score(id, second, 1);
    }
    assert.match(await process(), /RDD 3.*RDDL 3/);
    assert.match(await status(), /reactivo 3 \(orden directo\)/);
    assert.equal(await pn('RD'), '3');
    done(3, 'RDD 3, RDDL 3, PN 3, discontinuación en 3 directo');

    await tab('DC');
    await item(9).getByLabel('Tiempo (s)').fill('15');
    await score(9, 'Correcto', 1);
    assert.equal(await pn('DC'), '6');
    assert.equal(await process(), 'DCSB 4');
    done(4, 'DC reactivo 9 = 6 en 15 s, DCSB = 4');

    await tab('RG');
    await item(1).getByLabel('Correctas', { exact: true }).fill('65');
    await item(1).getByLabel('Incorrectas', { exact: true }).fill('3');
    await item(1).getByLabel('Tiempo (s)').fill('50');
    assert.equal(await pn('RG'), '62');
    await item(1).getByLabel('Tiempo (s)').fill('40');
    assert.equal(await pn('RG'), '63');
    assert.equal(await process(), 'RA 63 · RE 0');
    done(5, 'RG diferencia 62, PN 62 a 50 s y 63 a 40 s');

    await page.locator('#child-birth').fill('2015-03-20');
    await page.locator('#child-eval').fill('2026-12-02');
    assert.equal(await page.locator('#child-age').textContent(), '11 a 8 m 12 d · grupo 11:8–11:11');
    assert.equal(await page.locator('#ageSel').inputValue(), '11:8-11:11');
    done(6, '11 años 8 meses 12 días, grupo 11:8-11:11');

    await page.locator('#in-CM').fill('17');
    await tab('CM');
    await score(3, 2);
    assert.equal(await pn('CM'), '17');
    assert.equal(await page.getByRole('button', {name:'Volver a usar protocolo'}).isVisible(), true);
    assert.equal(await page.locator('#proto-summary [data-code=CM]').getAttribute('data-state'), 'PN manual');
    done(7, 'CM muestra PN manual y conserva 17 al calificar un reactivo');

    await tab('SE');
    for (const width of [390,1280]) for (const colorScheme of ['light','dark']) {
      await page.setViewportSize({width, height:900});
      await page.emulateMedia({colorScheme});
      await page.evaluate(() => window.scrollTo(0,0));
      const sizes = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
      assert.equal(sizes[0], sizes[1]);
      await page.screenshot({path:path.join(__dirname, width + '-' + colorScheme + '.png'), fullPage:true});
      done(8, width + ' px ' + colorScheme + ', ancho de página ' + sizes[0] + ' px');
    }
    console.log('Errores de consola:', errors.length, ...errors);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

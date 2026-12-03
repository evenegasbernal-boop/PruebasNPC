const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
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
    const mode = name => page.locator('#proto-panel').getByRole('button', {name, exact:true});
    const total = () => page.locator('#proto-panel').getByRole('spinbutton', {name:'PN total'});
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

    await tab('CM');
    await score(3, 2);
    await page.locator('#in-CM').fill('17');
    assert.equal(await mode('PN total').getAttribute('aria-pressed'), 'true');
    assert.equal(await total().inputValue(), '17');
    assert.equal(await item(3).isVisible(), false);
    assert.equal(await page.locator('#proto-summary [data-code=CM]').getAttribute('data-state'), 'PN capturada');
    await mode('Por reactivo').click();
    assert.equal(await item(3).getByRole('button', {name:'2', exact:true}).getAttribute('aria-pressed'), 'true');
    await page.locator('#in-CM').fill('17');
    done(7, 'CM sincroniza la PN 17 desde Resultados y conserva la calificación del reactivo');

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
    await page.emulateMedia({colorScheme:'light'});
    const name = 'Lucía & <Ríos> "A"';
    await page.locator('#child-name').fill(name);
    await page.locator('#child-examiner').fill('Dra. Sol');
    await page.locator('#save-status').waitFor();
    await page.waitForFunction(() => document.querySelector('#save-status').textContent.includes('Guardado automáticamente'));
    await page.reload();
    assert.equal(await page.locator('#child-name').inputValue(), name);
    assert.equal(await pn('SE'), '9');
    assert.match(await page.locator('#save-status').textContent(), /Guardado automáticamente/);
    done(9, 'SE = 9 y ficha persisten tras recargar, indicador Guardado');

    page.once('dialog', dialog => dialog.accept());
    await page.locator('#proto-reset').click();
    await page.locator('#child-name').fill('Mateo');
    await selectAge(9);
    await tab('SE');
    await score(3, 1);
    assert.equal(await pn('SE'), '1');
    const openSaved = async child => {
      await page.locator('#open-evaluations').click();
      await page.locator('.evaluation-row').filter({has:page.getByText(child, {exact:true})}).getByRole('button', {name:'Abrir', exact:true}).click();
      assert.equal(await page.locator('#child-name').inputValue(), child);
    };
    await openSaved(name);
    assert.equal(await pn('SE'), '9');
    await openSaved('Mateo');
    assert.equal(await pn('SE'), '1');
    await openSaved(name);
    assert.equal(await pn('SE'), '9');
    done(10, 'Lucía conserva SE = 9 y Mateo conserva SE = 1');

    await tab('SE');
    await item(3).getByRole('button', {name:'Añadir nota'}).click();
    await item(3).getByRole('textbox', {name:'Nota del reactivo 3'}).fill('Nota & <detalle>');
    await page.locator('[data-ci="90"]').click();
    const backupEvent = page.waitForEvent('download');
    await page.locator('#save-file').click();
    const backup = await backupEvent;
    assert.equal(backup.suggestedFilename(), 'WISC-IV_Lucia_Rios_A_2026-12-02.json');
    const restored = await browser.newPage({locale:'es-MX'});
    restored.on('pageerror', error => errors.push(error.message));
    restored.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await restored.goto(page.url());
    assert.equal(await restored.locator('#child-name').inputValue(), '');
    await restored.locator('#protocol-file').setInputFiles({
      name:backup.suggestedFilename(), mimeType:'application/json', buffer:require('node:fs').readFileSync(await backup.path())
    });
    await restored.waitForFunction(() => document.querySelector('#file-status').textContent.includes('abierta desde'));
    for (const [id, expected] of Object.entries({'child-name':name, 'child-examiner':'Dra. Sol', 'child-birth':'2015-03-20', 'child-eval':'2026-12-02', ageSel:'11:8-11:11', 'in-SE':'9', 'in-CM':'17'})) {
      assert.equal(await restored.locator('#' + id).inputValue(), expected);
    }
    await restored.locator('#protocol [data-code=SE]:visible').click();
    const restoredItem = restored.locator('#proto-panel [data-item="3"]');
    await restoredItem.getByRole('button', {name:'Editar nota'}).click();
    assert.equal(await restoredItem.getByRole('textbox').inputValue(), 'Nota & <detalle>');
    assert.equal(await restored.locator('[data-ci="90"]').getAttribute('aria-pressed'), 'true');
    done(11, 'Respaldo JSON restaura ficha, edad, PN, nota y nivel de IC en una página limpia');

    const pe = await restored.locator('#pe-SE').textContent();
    assert.match(pe, /^\d+$/);
    const wordEvent = restored.waitForEvent('download');
    await restored.locator('#export-word').click();
    const word = await wordEvent;
    assert.equal(word.suggestedFilename(), 'WISC-IV_Lucia_Rios_A_2026-12-02.docx');
    const wordCheck = spawnSync('python3', ['-c', `
import io
import sys
import zipfile
import xml.etree.ElementTree as ET
with zipfile.ZipFile(sys.argv[1]) as archive:
    assert archive.testzip() is None
    assert all(entry.compress_type == zipfile.ZIP_STORED for entry in archive.infolist())
    for part in ['[Content_Types].xml', '_rels/.rels', 'word/document.xml',
                 'word/styles.xml', 'word/_rels/document.xml.rels']:
        ET.fromstring(archive.read(part))
    assert archive.read('word/media/chart.png').startswith(b'\\x89PNG')
    ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
    document = ET.fromstring(archive.read('word/document.xml'))
    assert sys.argv[2] in [el.text for el in document.findall('.//w:t', ns)]
    assert '17 · PN capturada' in [el.text for el in document.findall('.//w:t', ns)]
    for row in document.findall('.//w:tr', ns):
        cells = [''.join(cell.itertext()) for cell in row.findall('./w:tc', ns)]
        if cells == ['Semejanzas', 'SE', '9', sys.argv[3]]:
            break
    else:
        raise AssertionError('No se encontró SE con la PN y PE esperadas')
try:
    from docx import Document
except ImportError:
    pass
else:
    assert len(Document(io.BytesIO(open(sys.argv[1], 'rb').read())).tables) >= 3
`, await word.path(), name, pe], {encoding:'utf8'});
    assert.equal(wordCheck.status, 0, wordCheck.error?.message || wordCheck.stderr);
    done(12, 'DOCX ZIP store válido, XML bien formado, gráfica PNG y SE = 9 / PE ' + pe);

    await restored.evaluate(() => { window.print = () => { document.body.dataset.printed = 'true'; }; });
    await restored.locator('#export-pdf').click();
    assert.match(await restored.locator('#print-tip').textContent(), /Guardar como PDF/);
    await restored.locator('#print-report').click();
    assert.equal(await restored.locator('body').getAttribute('data-printed'), 'true');
    assert.equal(await restored.locator('#report').isVisible(), false);
    await restored.emulateMedia({media:'print'});
    const report = restored.locator('#report');
    assert.equal(await report.isVisible(), true);
    assert.match(await report.textContent(), /Ficha del niño.*Conversión de puntuaciones naturales a escalares.*Puntuaciones compuestas/);
    assert.equal(await report.getByRole('cell', {name, exact:true}).count(), 1);
    assert.equal(await report.getByRole('cell', {name:'17 · PN capturada', exact:true}).count(), 1);
    assert.equal(await restored.locator('#workspace-header').isVisible(), false);
    assert.equal(await restored.locator('#protocol').isVisible(), false);
    assert.equal(await restored.locator('#results').isVisible(), false);
    await restored.screenshot({path:path.join(__dirname, 'report-print.png'), fullPage:true});
    const pdf = await restored.pdf({path:path.join(__dirname, 'report.pdf'), preferCSSPageSize:true, printBackground:true});
    assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
    done(13, 'Vista impresa con ficha y tablas, UI oculta, PNG y PDF generados');

    await page.locator('#child-eval').fill('');
    await selectAge(9);
    await tab('SE');
    assert.equal(await pn('SE'), '9');
    const previousPE = await page.locator('#pe-SE').textContent();
    await mode('PN total').click();
    assert.equal(await total().evaluate(input => document.activeElement === input), true);
    assert.equal(await pn('SE'), '');
    await total().fill('25');
    assert.equal(await pn('SE'), '25');
    const capturedPE = await page.locator('#pe-SE').textContent();
    assert.match(capturedPE, /^\d+$/);
    assert.notEqual(capturedPE, previousPE);
    const mark = summary => page.locator(summary + ' [data-code=SE] [aria-label="PN capturada directamente"]');
    assert.equal(await mark('#proto-summary').isVisible(), true);
    assert.equal(await mark('#proto-summary').textContent(), 'M');
    await page.setViewportSize({width:390, height:900});
    assert.equal(await mark('#proto-tabs').isVisible(), true);
    await page.setViewportSize({width:1280, height:900});

    await page.waitForFunction(() => document.querySelector('#save-status').textContent.includes('Guardado automáticamente'));
    await page.reload();
    await tab('SE');
    assert.equal(await mode('PN total').getAttribute('aria-pressed'), 'true');
    assert.equal(await total().inputValue(), '25');
    assert.equal(await page.locator('#pe-SE').textContent(), capturedPE);
    await total().fill('99');
    assert.match(await page.locator('#proto-direct-error').textContent(), /Escribe un entero de 0 a/);
    assert.equal(await pn('SE'), '25');
    await total().fill('24.5');
    assert.equal(await total().getAttribute('aria-invalid'), 'true');
    assert.equal(await pn('SE'), '25');
    await total().press('Enter');
    assert.match(await page.locator('#proto-panel h3').textContent(), /Retención de dígitos/);
    await tab('SE');
    await mode('Por reactivo').click();
    assert.equal(await pn('SE'), '9');
    assert.equal(await item(3).isVisible(), true);
    assert.equal(await mark('#proto-summary').isVisible(), false);
    done(14, 'SE a los 9 años: PN 25 y PE actualizada, M en ambas vistas, persistencia, validación y retorno a PN 9');

    const results = await browser.newPage({viewport:{width:1280, height:900}, locale:'es-MX'});
    results.on('pageerror', error => errors.push(error.message));
    results.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await results.emulateMedia({colorScheme:'light'});
    await results.goto(page.url());
    await results.selectOption('#ageSel', '11:8-11:11');
    const profile = results.locator('#indexProfile');
    assert.equal(await profile.isVisible(), false);
    for (const [code, raw] of Object.entries({DC:30, SE:20, RD:16, CD:15, CL:50, VB:30, NL:17, MT:20, CM:22, BS:25})) {
      await results.locator('#in-' + code).fill(String(raw));
    }
    const sw = results.locator('#swSection');
    const checkPlot = async level => {
      const comparison = await sw.evaluate(section => {
        const table = Array.from(section.querySelectorAll('#swBody tr'), row => {
          const [name, , , diff, , status] = Array.from(row.cells, cell => cell.textContent);
          return {name, diff:Number(diff), status};
        });
        const plot = Array.from(section.querySelectorAll('.plot-row'), row => ({
          name:row.querySelector('.plot-name strong').textContent,
          diff:Number(row.querySelector('.plot-delta').textContent.replace('−', '-')),
          status:{'▲ Fortaleza':'F', '▼ Debilidad':'D', '● Esperado':''}[row.querySelector('.plot-badge').textContent],
          detail:row.querySelector('.plot-detail').textContent
        }));
        return {table, plot};
      });
      assert.equal(comparison.plot.length, 10);
      assert.deepEqual(comparison.plot.map(row => row.diff), comparison.plot.map(row => row.diff).sort((a,b) => b-a));
      for (const {detail, ...row} of comparison.plot) {
        assert.deepEqual(row, comparison.table.find(tableRow => tableRow.name === row.name));
        assert.ok(detail.startsWith(row.status ? 'Diferencia significativa (' + level + ')' : 'Dentro de lo esperado'));
      }
      return comparison.plot.map(row => row.status);
    };
    assert.equal(await sw.locator('.plot-mean').textContent(), 'Su promedio · 9.1');
    const at05 = await checkPlot('.05');
    const previousRow = await sw.locator('.plot-row').first().elementHandle();
    await sw.locator('.result-segments').getByText('.15', {exact:true}).click();
    assert.equal(await sw.locator('#swCritHead').textContent(), '0.15');
    assert.equal(await previousRow.evaluate(row => row.isConnected), false);
    assert.deepEqual(await checkPlot('.15'), at05);
    assert.equal(await profile.locator('.plot-row').count(), 4);
    assert.equal(await profile.locator('.plot-badge').count(), 0);
    assert.doesNotMatch(await profile.textContent(), /significativa|Dentro de lo esperado/);
    done(15, 'Media 9.1, 10 filas ordenadas y coherentes con B-5 en ambos niveles, 4 índices descriptivos');

    await sw.locator('.result-segments').getByText('.05', {exact:true}).click();
    await results.locator('#in-DC').fill('60');
    const strength = sw.locator('.plot-row[data-code=DC]');
    assert.equal(await strength.locator('.plot-badge').textContent(), '▲ Fortaleza');
    assert.match(await strength.locator('.plot-detail small').textContent(), /^(Poco frecuente|Algo frecuente|Frecuente): [≤>]\d+% de los niños$/);

    for (const [width, colorScheme, file] of [
      [1280, 'light', 'sw-1280-light.png'],
      [1280, 'dark', 'sw-1280-dark.png'],
      [390, 'light', 'sw-390.png']
    ]) {
      await results.setViewportSize({width, height:900});
      await results.emulateMedia({colorScheme});
      const sizes = await results.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
      assert.equal(sizes[0], sizes[1]);
      await sw.screenshot({path:path.join(__dirname, file)});
    }
    await results.setViewportSize({width:1280, height:900});
    await results.locator('.results-content').screenshot({path:path.join(__dirname, 'resultados-1280.png')});
    const swDownloadEvent = results.waitForEvent('download');
    await sw.locator('#swPng').click();
    const swDownload = await swDownloadEvent;
    const fullWordEvent = results.waitForEvent('download');
    await results.locator('#export-word').click();
    const fullWord = await fullWordEvent;
    const imageCheck = spawnSync('python3', ['-c', `
import pathlib
import struct
import sys
import zipfile
import xml.etree.ElementTree as ET

with zipfile.ZipFile(sys.argv[1]) as archive:
    sw = archive.read('word/media/sw.png')
    assert sw == pathlib.Path(sys.argv[3]).read_bytes()
    assert struct.unpack('>I', sw[16:20])[0] == 3600
    assert archive.read('word/media/indices.png').startswith(b'\\x89PNG')
    assert archive.read('word/media/chart.png').startswith(b'\\x89PNG')
    body = archive.read('word/document.xml').decode()
    assert body.index('name="sw.png"') < body.index('>Fortalezas y debilidades</w:t>')
    rels = ET.fromstring(archive.read('word/_rels/document.xml.rels'))
    targets = {rel.attrib['Id']: rel.attrib['Target'] for rel in rels}
    root = ET.fromstring(body)
    embed = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}embed'
    assert [targets[el.attrib[embed]] for el in root.iter() if embed in el.attrib] == [
        'media/sw.png', 'media/indices.png', 'media/chart.png'
    ]
    pathlib.Path(sys.argv[2]).write_bytes(sw)
`, await fullWord.path(), path.join(__dirname, 'sw-docx.png'), await swDownload.path()], {encoding:'utf8'});
    assert.equal(imageCheck.status, 0, imageCheck.error?.message || imageCheck.stderr);
    await results.locator('#export-pdf').click();
    await results.emulateMedia({media:'print'});
    assert.equal(await results.locator('#report img').count(), 3);
    await results.locator('#report img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
    done(16, 'DC = 60 muestra Fortaleza con tasa base, cinco capturas y los PNG en Word y PDF');

    console.log('Errores de consola:', errors.length, ...errors);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

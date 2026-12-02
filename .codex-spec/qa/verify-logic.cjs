// Runs the protocol with a minimal DOM when Chromium cannot start.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

class Element {
  constructor(tag = 'div') {
    this.tagName = tag.toUpperCase();
    this.children = [];
    this.attributes = {};
    this.dataset = {};
    this.listeners = {};
    this.value = '';
    this.validity = { valid: true };
  }
  set textContent(text) { this.text = text; this.children = []; }
  get textContent() { return (this.text || '') + this.children.map(child => child.textContent).join(''); }
  appendChild(child) { this.children.push(child); }
  setAttribute(name, value) { this.attributes[name] = value; }
  removeAttribute(name) { delete this.attributes[name]; }
  hasAttribute(name) { return Object.hasOwn(this.attributes, name); }
  addEventListener(type, listener) { (this.listeners[type] ||= []).push(listener); }
  dispatchEvent(event) {
    event.target ||= this;
    for (const listener of this.listeners[event.type] || []) listener(event);
  }
  click() { this.dispatchEvent({type:'click'}); }
  focus() { document.activeElement = this; }
  querySelectorAll(tag) { return walk(this, el => el.tagName === tag.toUpperCase()); }
}
function walk(root, predicate) {
  return root.children.flatMap(child => (predicate(child) ? [child] : []).concat(walk(child, predicate)));
}
const elements = {};
const document = {
  createElement: tag => new Element(tag),
  getElementById: id => elements[id] ||= new Element()
};
const html = fs.readFileSync(path.resolve(__dirname, '../../wisc_iv_calculadora_protocolo.html'), 'utf8');
new vm.Script(html.split('<script>')[1].split('</script>')[0]);
const src = html.slice(html.indexOf('  (function () {\n    var specs = '), html.lastIndexOf('})();\n</script>'));
const normative = html.slice(html.indexOf('  var AGES ='), html.indexOf('  function lookup('));
const context = vm.createContext({
  document,
  Event: function (type, options) { this.type = type; this.bubbles = options && options.bubbles; },
  localStorage: {
    getItem() { return this.value ?? null; },
    setItem(key, value) { this.value = value; },
    removeItem() { delete this.value; }
  },
  window: {confirm: () => true}
});
vm.runInContext(normative + `
  var cells = {};
  var ageSel = document.getElementById("ageSel");
  ageSel.value = ageKey;
  ageSel.addEventListener("change", function () {
    ageKey = ageSel.value;
    DATA = AGES[ageKey].data;
    buildRanges();
  });
  CODES.forEach(function (code) {
    cells[code] = {input:document.getElementById("in-" + code)};
  });
` + src, context);

const el = document.getElementById;
const find = (root, predicate) => walk(root, predicate)[0];
const panel = el('proto-panel');
const tab = code => find(el('proto-tabs'), element => element.dataset.code === code).click();
const item = id => find(panel, element => element.attributes['data-item'] === String(id));
const group = (id, index) => walk(item(id), element => element.attributes.role === 'group')[index];
const pick = (id, value, index = 0) => find(group(id, index), element => element.textContent === String(value));
const score = (id, value, index) => pick(id, value, index).click();
function set(element, value, type = 'input') {
  element.value = String(value);
  element.dispatchEvent({type});
}
const number = (id, label, value) => set(find(item(id), element => element.tagName === 'LABEL' && element.text === label).children[0], value);
const age = year => set(el('ageSel'), year + ':0-' + year + ':3', 'change');
const pn = code => String(el('in-' + code).value);
const status = () => find(panel, element => element.attributes.role === 'status').textContent;
const process = () => find(panel, element => element.id === 'proto-process').textContent;
const credit = () => walk(panel, element => /^Crédito \+/.test(element.text || '')).map(element => element.text);
const press = (button, key) => panel.dispatchEvent({type:'keydown', key, target:button, preventDefault() {}});
let eventCount = 0;
el('in-SE').addEventListener('input', event => { if (event.bubbles) eventCount++; });

age(9);
tab('SE');
for (const [id, value] of [[3,2],[4,2],[5,2],[6,1],[7,0],[8,0],[9,0]]) score(id, value);
assert.equal(pn('SE'), '9');
assert.match(status(), /reactivo 9\./);
assert.deepEqual(credit(), ['Crédito +1','Crédito +1']);
assert.ok(eventCount >= 7);
console.log('1. SE = 9, créditos +1/+1, discontinuación en 9');

age(12);
tab('VB');
press(pick(9, 0), '1');
assert.match(status(), /Aplicar en orden inverso/);
assert.equal(document.activeElement, pick(8, 0));
press(document.activeElement, '2');
assert.equal(document.activeElement, pick(7, 0));
press(document.activeElement, '2');
assert.equal(document.activeElement, pick(10, 0));
assert.deepEqual(credit(), ['Crédito +1','Crédito +1','Crédito +1','Crédito +1','Crédito +2','Crédito +2']);
assert.equal(pn('VB'), '13');
assert.equal(status(), '');
console.log('2. VB avisa inversión, créditos 1–6 = 8, PN 13 y avance por teclado');

tab('RD');
for (const [id, first, second] of [['d1',1,1],['d2',1,0],['d3',0,0]]) {
  score(id, first);
  score(id, second, 1);
}
assert.match(process(), /RDD 3.*RDDL 3/);
assert.match(status(), /reactivo 3 \(orden directo\)/);
assert.equal(pn('RD'), '3');
console.log('3. RDD 3, RDDL 3, PN 3, discontinuación en 3 directo');

tab('DC');
number(9, 'Tiempo (s)', 15);
score(9, 'Correcto', 1);
assert.equal(pn('DC'), '6');
assert.equal(process(), 'DCSB 4');
number(9, 'Tiempo (s)', 76);
assert.equal(pn('DC'), '0');
score(9, 7);
assert.equal(pn('DC'), '7');
score(9, 7);
assert.equal(pn('DC'), '');
console.log('4. DC = 6 a 15 s, DCSB 4, 0 fuera de tiempo, selección directa y borrado');

tab('RG');
number(1, 'Correctas', 65);
number(1, 'Incorrectas', 3);
number(1, 'Tiempo (s)', 50);
assert.equal(pn('RG'), '62');
number(1, 'Tiempo (s)', 40);
assert.equal(pn('RG'), '63');
assert.equal(process(), 'RA 63 · RE 0');
console.log('5. RG = 62 a 50 s y 63 a 40 s');

set(el('child-birth'), '2015-03-20');
set(el('child-eval'), '2026-12-02');
assert.equal(el('child-age').textContent, '11 años 8 meses 12 días');
assert.equal(el('ageSel').value, '11:8-11:11');
set(el('child-eval'), '2020-03-20');
assert.match(el('child-age').textContent, /fuera del rango/);
assert.equal(el('ageSel').value, '11:8-11:11');
console.log('6. 11 años 8 meses 12 días, grupo 11:8-11:11, aviso fuera de rango');

set(el('in-CM'), 17);
tab('CM');
score(3, 2);
assert.equal(pn('CM'), '17');
const manual = find(panel, element => element.textContent === 'Volver a usar protocolo');
assert.equal(find(panel, element => element.text === 'PN manual ').hidden, false);
manual.click();
assert.equal(pn('CM'), '2');
console.log('7. CM conserva 17 en modo manual y vuelve a 2 al reactivar el protocolo');

age(6);
tab('CL');
number(1, 'Correctas', 59);
number(1, 'Tiempo (s)', 85);
assert.equal(pn('CL'), '65');
age(8);
assert.equal(pn('CL'), '');
age(6);
assert.equal(pn('CL'), '65');
tab('MT');
for (const [id, value] of [[4,1],[5,1],[6,0],[7,0],[8,1],[9,0],[10,0]]) score(id, value);
assert.match(status(), /reactivo 10\./);
tab('NL');
score('aptitude', 'N');
assert.match(status(), /verificación de aptitudes/);
assert.equal(pn('NL'), '');
assert.equal(JSON.parse(context.localStorage.value).child['child-birth'], '2015-03-20');
el('proto-reset').click();
assert.equal(pn('CL'), '');
assert.equal(el('child-birth').value, '');
assert.equal(context.localStorage.value, undefined);
console.log('Adicionales. Claves A/B, discontinuación 4 de 5, aptitudes, guardado y reinicio');

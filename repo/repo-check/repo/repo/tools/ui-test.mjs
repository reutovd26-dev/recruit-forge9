// Smoke-тест UI в jsdom: рендер всех страниц, окна, drag&drop-эквип, симулятор.
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';

const file = process.argv[2] || path.resolve('recruit-forge.html');
const html = fs.readFileSync(file, 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('jsdomError: ' + (e.stack || e.message)));
vc.on('error', (...a) => errors.push('console.error: ' + a.join(' ')));
vc.on('warn', (...a) => { /* ignore warnings */ });
vc.on('log', () => { });

const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, url: 'https://local.test/' });
const { window } = dom;
window.ResizeObserver = class { observe() { } disconnect() { } unobserve() { } };
window.HTMLCanvasElement.prototype.getContext = () => null;
await new Promise(r => setTimeout(r, 300));

const doc = window.document;
const $ = s => doc.querySelector(s);
const $$ = s => [...doc.querySelectorAll(s)];
const click = el => { if (!el) throw new Error('нет элемента для клика'); el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, clientX: 100, clientY: 100 })); };
const checks = [];
const T = (name, fn) => { try { fn(); checks.push({ name, ok: true }); } catch (e) { checks.push({ name, ok: false, err: e.message }); } };
const assert = (c, m) => { if (!c) throw new Error(m || 'assert'); };

T('страницы рендерятся без ошибок', () => {
  for (const p of ['base', 'keywords', 'char', 'dolls', 'roster', 'settings']) {
    const btn = $(`[data-page="${p}"]`); assert(btn, 'нет вкладки ' + p);
    click(btn);
    assert($('#main').innerHTML.length > 200, 'пустая страница ' + p);
  }
});
T('карточка персонажа содержит лист', () => { click($('[data-page="char"]')); assert($('#datasheet'), 'нет datasheet'); });
T('слоты кликабельны и палитра не пуста', () => { assert($$('[data-slot]').length > 3, 'мало слотов'); assert($$('[data-pal]').length > 3, 'мало предметов'); });
T('клик по стату открывает трассировку', () => { const st = $('[data-trace]'); assert(st, 'нет статов'); click(st); assert($$('.win').some(w => w.textContent.includes('Трассировка')), 'нет окна трассировки'); });
T('конструктор карточки открывается', () => { click($('#sheet-layout')); assert($('#lay-save'), 'нет конструктора'); click($('#lay-cancel')); });
T('редактор объекта открывается', () => { click($('[data-page="base"]')); click($('[data-editobj]')); assert($('#o-save'), 'нет формы объекта'); click($('#o-cancel')); });
T('поиск Ctrl+K', () => { click($('#btn-search')); assert($('#gs-q'), 'нет поиска'); });

const extra = process.argv[3];
if (extra && fs.existsSync(extra)) {
  const mod = await import(path.resolve(extra));
  await mod.default({ window, doc, $, $$, click, T, assert, errors });
}

let fail = 0;
for (const c of checks) if (!c.ok) { fail++; console.log('FAIL  ' + c.name + ' :: ' + c.err); }
for (const e of errors) { fail++; console.log('ERROR ' + e.slice(0, 600)); }
console.log(`\nUI: ${checks.filter(c => c.ok).length}/${checks.length} PASS, ошибок консоли: ${errors.length}`);
process.exit(fail ? 1 : 0);

// Извлекает Core + preset + runTests из recruit-forge.html и прогоняет их в Node.
import fs from 'node:fs';
import path from 'node:path';
const file = process.argv[2] || path.resolve('recruit-forge.html');
const html = fs.readFileSync(file, 'utf8');
const script = html.split('<script>')[1].split('</script>')[0];
const uiMarker = script.indexOf('   UI — состояние');
if (uiMarker < 0) throw new Error('не найден маркер UI');
const corePart = script.slice(0, script.lastIndexOf('/* ====', uiMarker));
const tStart = script.indexOf('function runTests()');
const tEnd = script.indexOf('/* ---------- init ---------- */');
if (tStart < 0 || tEnd < 0) throw new Error('не найдены тесты');
const testsPart = script.slice(tStart, tEnd);
const code = corePart + '\n' + testsPart + '\nglobalThis.__res = runTests();\nglobalThis.__Core = Core; globalThis.__preset = presetPack;\n';
const fn = new Function(code);
fn();
const res = globalThis.__res;
let fail = 0;
for (const r of res.rows) { if (!r.ok) { fail++; console.log('FAIL  ' + r.name + ' :: ' + r.err); } }
console.log(`\n${res.pass}/${res.total} PASS` + (fail ? `, ${fail} FAIL` : ''));
process.exit(fail ? 1 : 0);

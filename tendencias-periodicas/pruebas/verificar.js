// Comprueba que el motor da la misma respuesta que la clave de cada ejercicio del libro y de clase,
// y genera ejercicios aleatorios de cada tema para leerlos.  Uso: node pruebas/verificar.js
const E = require('../src/engine.js');
let bad = 0;
const fmt = x => Array.isArray(x) ? x.join(' ') : String(x);
for (const q of E.BOOK) {
  const key = E.keyOf(q), got = E.solve(q);
  const shown = q.type === 'mc' ? q.opts[key] : q.type === 'dir' || q.type === 'dir2' ? (got === 'permanece' ? 'permanece igual' : got) : q.type === 'tf' ? (got ? 'Verdadero' : 'Falso') : q.type === 'fam' ? E.famLabel(q.ans) : key;
  const ok = fmt(key) === fmt(got) || (q.type === 'pick' && !q.trend && q.check && got === q.ans);
  if (!ok) bad++;
  const b = E.build(q);
  console.log((ok ? 'ok ' : 'MAL') + ' ' + q.id.padEnd(7) + ' clave: ' + fmt(key).padEnd(14) + ' motor: ' + fmt(got).padEnd(14) + ' muestra: ' + fmt(b.answer));
  if (fmt(b.answer) !== fmt(shown)) { console.log('   ^ la respuesta mostrada no coincide'); bad++; }
  if (b.kind !== 'order' && b.choices && !b.choices.map(String).includes(String(b.answer))) { console.log('   ^ la respuesta no está entre las opciones'); bad++; }
}
console.log('\nEjercicios:', E.BOOK.length, ' errores:', bad);
// configuraciones
for (const s of ['Cr', 'Cu', 'Ru', 'Pd', 'Ag', 'Se', 'At', 'Sn', 'Mn', 'Ga', 'Kr', 'Pt', 'Au', 'La', 'U']) console.log(s, E.config(E.BY[s].z));
// generados
const topics = ['valencia', 'radio', 'ei', 'ea', 'en', 'metal', 'mix'];
for (const t of topics) {
  console.log('\n== ' + t);
  for (let i = 0; i < 8; i++) { const q = E.build(E.generate(t)); console.log('- ' + q.prompt + '  [' + (q.choices || []).join(' | ') + ']  → ' + fmt(q.answer)); if (process.argv[2] === '-v') console.log('    ' + q.explain + (q.data ? '\n    ' + q.data : '')); if (q.kind !== 'order' && !q.choices.map(String).includes(String(q.answer))) { console.log('  ^^ respuesta fuera de opciones'); bad++; } }
}
// rondas grandes sin errores
for (const t of topics) for (let k = 0; k < 30; k++) for (const q of E.round([t], 12, 'mix')) { if (!q.explain || !q.choices || q.answer == null) { console.log('pregunta incompleta', q.id); bad++; } }
console.log('\nTotal de problemas:', bad);
process.exit(bad ? 1 : 0);

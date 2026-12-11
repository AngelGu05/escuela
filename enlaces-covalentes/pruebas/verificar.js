// Revisa el motor con cada molécula del banco: total de e⁻, central, estructura final, C.F, octeto y forma.
// Uso: node pruebas/verificar.js
const E = require('../src/engine.js');
const BS = ['', '-', '=', '≡'];
function txt(m, st) {
  const parts = m.bonds.map(([i, j], k) => `${m.atoms[i].el}${i}${BS[st.ord[k]]}${m.atoms[j].el}${j}`);
  const lp = m.atoms.map((a, i) => st.lone[i] ? `${a.el}${i}:${st.lone[i]}` : '').filter(Boolean);
  return parts.join(' ') + (lp.length ? '  [' + lp.join(' ') + ']' : '');
}
// totales que da la clave (hojas y guía)
const CLAVE = { H2S: 8, I2: 14, CCl4: 32, OHm1: 8, SBr2: 20, NBr3: 26, CH3OH: 14, NH4p1: 8, HNO2: 18, CH3CHO: 18, PH4p1: 8, SO3m2: 26,
  COCl2: 24, N2O: 16, BrO2m1: 20, SeCl2: 20, BF4m1: 32, Cl2O: 20, H2NOH: 14, H2CCCl2: 24, H3COCH3: 20, IO3m1: 26, BrOm1: 14, N3m1: 16, NO2p1: 16,
  HCO2m1: 18, NO3m1: 24, CO3m2: 24, SCNm1: 16, HF: 8, SF2: 20, BH4m1: 8, H2O: 8, H3Op1: 8, SiF4: 32, CO: 10, CNm1: 10, H2CO: 12, HCCH: 10, CS2: 16,
  NOp1: 10, ClNO2: 24, OCNm1: 16, H2CNO2m1: 24 };
let bad = 0;
for (const m of E.MOLS) {
  const an = E.analyze(m);
  const cf = an.finalCF.map((c, i) => c ? `${m.atoms[i].el}${i}=${E.cfTxt(c)}` : '').filter(Boolean).join(' ') || 'todas 0';
  const k = m.id.replace(/_2$/, '');
  const ok = CLAVE[k] == null ? '' : CLAVE[k] === an.total ? ' ✓' : ` ✗ (clave ${CLAVE[k]})`;
  if (ok.includes('✗')) bad++;
  console.log(`${(m.num || m.group || m.src).padEnd(16)} ${E.ftext(m.f, m.q).padEnd(9)} e=${String(an.total).padEnd(3)}${ok}  central=${an.centrals.map(i => m.atoms[i].el).join(',')}`);
  console.log(`    final: ${txt(m, an.final)}   CF: ${cf}   octeto: ${an.octet}${an.resonance ? `   resonancia: ${an.finals.length}` : ''}${an.expandedByChoice ? '   (CF mínima, octeto expandido; con octeto: ' + txt(m, an.octetSet[0]) + ')' : ''}`);
  if (an.shape) console.log(`    forma: ${an.shape.groups} grupos, ${an.shape.lp} pares solitarios → ${an.shape.name} (${an.shape.angle})`);
  console.log(`    temas: ${an.temas.join(', ')}`);
}
console.log(`\n${E.MOLS.length} moléculas, ${bad} totales distintos a la clave`);
for (const t of ['SO2', 'XeF4', 'HClO4', 'H2SO4', 'H3PO4', 'PCl4', 'CH2O', 'SF6', 'NOCl', 'HNO3', 'C2H6']) {
  const r = E.fromFormula(t, t === 'PCl4' ? 1 : 0);
  console.log('escrita', t, r.err || txt(r.m, E.analyze(r.m).final) + ' oct=' + E.analyze(r.m).octet);
}

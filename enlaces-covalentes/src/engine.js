/* ===== Motor: datos de los elementos, banco de moléculas y solucionador de estructuras de Lewis =====
   Sigue el método de clase:
   1) sumar electrones de valencia (± la carga del ion)
   2) escoger el átomo central (el menos electronegativo: el más lejos del F en la tabla; el H nunca es central)
   3) unir con enlaces sencillos, completar los octetos de los átomos de afuera y poner lo que sobra en el central
   4) carga formal (C.F) = electrones de valencia − (electrones no compartidos + número de enlaces)
   5) si el central no cumple el octeto o las C.F son grandes, mover pares para formar enlaces dobles o triples
   6) estructura final: C.F otra vez, ¿cumple el central la regla del octeto?, resonancia y excepciones */
const ENGINE = (() => {
  // símbolo: [e⁻ de valencia, electronegatividad, periodo, grupo, nombre]
  const ELS = {
    H: [1, 2.1, 1, 1, 'hidrógeno'], Be: [2, 1.5, 2, 2, 'berilio'], B: [3, 2.0, 2, 13, 'boro'], C: [4, 2.5, 2, 14, 'carbono'], N: [5, 3.0, 2, 15, 'nitrógeno'],
    O: [6, 3.5, 2, 16, 'oxígeno'], F: [7, 4.0, 2, 17, 'flúor'], Al: [3, 1.5, 3, 13, 'aluminio'], Si: [4, 1.8, 3, 14, 'silicio'], P: [5, 2.1, 3, 15, 'fósforo'],
    S: [6, 2.5, 3, 16, 'azufre'], Cl: [7, 3.0, 3, 17, 'cloro'], Ge: [4, 1.8, 4, 14, 'germanio'], As: [5, 2.0, 4, 15, 'arsénico'], Se: [6, 2.4, 4, 16, 'selenio'],
    Br: [7, 2.8, 4, 17, 'bromo'], Sn: [4, 1.8, 5, 14, 'estaño'], Te: [6, 2.1, 5, 16, 'telurio'], I: [7, 2.5, 5, 17, 'yodo'], Xe: [8, 2.6, 5, 18, 'xenón']
  };
  const EL = {};
  for (const [s, [val, en, period, group, name]] of Object.entries(ELS)) EL[s] = { s, val, en, period, group, name, ga: group > 2 ? (group - 10) + 'A' : group + 'A' };
  const DEF = new Set(['Be', 'B', 'Al']); // pueden quedar con menos de 8 (no forman enlaces múltiples)
  const CF_MINIMA = true; // con átomos centrales del periodo 3 en adelante se prefieren las C.F más pequeñas (octeto expandido)

  /* ---------- fórmulas ---------- */
  const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', '+': '⁺', '−': '⁻' };
  function parse(f) {
    const out = [], re = /([A-Z][a-z]?)(\d*)/g; let m, used = 0;
    while ((m = re.exec(f))) { if (!m[1]) break; out.push([m[1], m[2] ? +m[2] : 1]); used += m[0].length; }
    return used === f.length ? out : null;
  }
  const qtxt = q => q === 0 ? '' : (Math.abs(q) === 1 ? '' : Math.abs(q)) + (q > 0 ? '+' : '−');
  const fhtml = (f, q = 0) => f.replace(/(\d+)/g, '<sub>$1</sub>') + (q ? `<sup>${qtxt(q)}</sup>` : '');
  const ftext = (f, q = 0) => f.replace(/\d/g, d => SUB[d]) + (q ? [...qtxt(q)].map(c => SUP[c] || c).join('') : '');
  const cfTxt = c => c === 0 ? '0' : Math.abs(c) + (c > 0 ? '+' : '−');

  /* ---------- esqueletos ---------- */
  // ángulos (grados, 0 = derecha, 90 = arriba) para los átomos alrededor del central
  const RAD = { 1: [0], 2: [180, 0], 3: [180, 0, 90], 4: [90, 180, 0, 270], 5: [90, 270, 180, 35, -35], 6: [90, 270, 30, 150, 210, 330] };
  function centralOf(list) {
    const cand = list.filter(([s, n]) => s !== 'H' && n === 1).map(([s]) => s);
    if (!cand.length) return null;
    cand.sort((a, b) => EL[a].en - EL[b].en || EL[a].group - EL[b].group);
    return cand[0];
  }
  // arma el esqueleto a partir de la fórmula: un átomo central y los demás alrededor
  function autoSkeleton(f, q, opt = {}) {
    const list = parse(f);
    if (!list || list.some(([s]) => !EL[s])) return null;
    const n = list.reduce((a, [, k]) => a + k, 0);
    if (n < 2) return null;
    if (list.length === 1 && n === 2) { const s = list[0][0]; return { atoms: [{ el: s, x: 0, y: 0 }, { el: s, x: 1, y: 0 }], bonds: [[0, 1]] }; }
    const c = opt.central || centralOf(list);
    if (!c) return null;
    const outer = [];
    let skipped = false;
    for (const [s, k] of list) for (let i = 0; i < k; i++) { if (s === c && !skipped) { skipped = true; continue; } outer.push(s); }
    // ácidos (H al inicio con O): el H va unido a un O
    const nO = outer.filter(s => s === 'O').length;
    const acid = list[0][0] === 'H' && c !== 'O' && nO >= 2 && (q === 0 || nO >= 3) && !opt.noAcid;
    let hs = 0;
    if (acid) { hs = outer.filter(s => s === 'H').length; if (hs > nO) return null; }
    const terms = acid ? outer.filter(s => s !== 'H') : outer;
    if (terms.length > 6 || !terms.length) return null;
    const atoms = [{ el: c, x: 0, y: 0 }], bonds = [];
    const ang = RAD[terms.length];
    const ord = terms.map((s, i) => ({ s, i }));
    // con ácidos, los O con H van a los lados para que el H quepa
    terms.forEach((s, i) => {
      const a = ang[i] * Math.PI / 180;
      atoms.push({ el: s, x: Math.round(Math.cos(a) * 100) / 100, y: -Math.round(Math.sin(a) * 100) / 100 });
      bonds.push([0, atoms.length - 1]);
    });
    if (acid) {
      const oIdx = atoms.map((a, i) => i).filter(i => i > 0 && atoms[i].el === 'O');
      // primero los O de los lados (izquierda/derecha), luego los demás
      oIdx.sort((a, b) => Math.abs(atoms[a].y) - Math.abs(atoms[b].y));
      for (let k = 0; k < hs; k++) {
        const o = atoms[oIdx[k]];
        atoms.push({ el: 'H', x: o.x * 2, y: o.y * 2 });
        bonds.push([oIdx[k], atoms.length - 1]);
      }
    }
    void ord;
    return { atoms, bonds };
  }
  // esqueleto escrito a mano: "H0,0 C1,0 O2,0" y "0-1 1-2"
  function manual(a, b) {
    return {
      atoms: a.trim().split(/\s+/).map(t => { const m = t.match(/^([A-Z][a-z]?)(-?[\d.]+),(-?[\d.]+)$/); return { el: m[1], x: +m[2], y: +m[3] }; }),
      bonds: b.trim().split(/\s+/).map(t => t.split('-').map(Number))
    };
  }

  /* ---------- banco de moléculas ----------
     src: guia = guía de la profesora, hoja = Práctica #2, libro = problemas adicionales del libro, nuevo = para practicar más */
  const RAW = [
    // guía
    ['CCl4', 0, 'guia', 'Ejemplo'], ['PCl3', 0, 'guia', 'Enlace sencillo'], ['SnI4', 0, 'guia', 'Enlace sencillo'], ['SeBr2', 0, 'guia', 'Enlace sencillo'],
    ['NH3', 0, 'guia', 'Enlace sencillo'], ['O2', 0, 'guia', 'Enlace múltiple'], ['N2', 0, 'guia', 'Enlace múltiple'], ['CO2', 0, 'guia', 'Enlace múltiple'],
    ['HCN', 0, 'guia', 'Enlace múltiple'], ['NH2', -1, 'guia', 'Ion poliatómico'], ['ClO2', -1, 'guia', 'Ion clorito'], ['NO2', 0, 'guia', 'Excepción 1'],
    ['BF3', 0, 'guia', 'Excepción 2'], ['PCl5', 0, 'guia', 'Excepción 3'],
    // Práctica #2
    ['H2S', 0, 'hoja', '10.1a'], ['I2', 0, 'hoja', '10.1b'], ['OH', -1, 'hoja', '10.1d'],
    ['SBr2', 0, 'hoja', '10.2a'], ['NBr3', 0, 'hoja', '10.2b'], ['CH3OH', 0, 'hoja', '10.2c', 'C0,0 H0,-1 H-1,0 H0,1 O1,0 H2,0', '0-1 0-2 0-3 0-4 4-5'], ['NH4', 1, 'hoja', '10.2d'],
    ['HF', 0, 'hoja', '10.5a'], ['SF2', 0, 'hoja', '10.5b'], ['BH4', -1, 'hoja', '10.5d'],
    ['H2O', 0, 'hoja', '10.6a'], ['H3O', 1, 'hoja', '10.6c'], ['SiF4', 0, 'hoja', '10.6d'],
    ['CO', 0, 'hoja', '10.7a'], ['CN', -1, 'hoja', '10.7b'], ['H2CO', 0, 'hoja', '10.7c', null, null, 'C es el átomo central'],
    ['HCCH', 0, 'hoja', '10.8a', 'H0,0 C1,0 C2,0 H3,0', '0-1 1-2 2-3', 'acetileno'], ['CS2', 0, 'hoja', '10.8b'], ['NO', 1, 'hoja', '10.8c'],
    ['ClNO2', 0, 'hoja', '10.11a', 'N0,0 O-1,0 Cl1,0 O0,-1', '0-1 0-2 0-3', 'N es el átomo central'], ['OCN', -1, 'hoja', '10.11b', 'C0,0 O-1,0 N1,0', '0-1 0-2', 'C es el átomo central'],
    ['H2CNO2', -1, 'hoja', '10.12a', 'C0,0 H-1,0 H1,0 N0,-1 O0,-2 O1,-1', '0-1 0-2 0-3 3-4 3-5'], ['N2O', 0, 'hoja', '10.12b', 'N0,0 N1,0 O2,0', '0-1 1-2', 'orden N N O'],
    ['HNO2', 0, 'hoja', '10.73a', 'H0,0 O1,0 N2,0 O3,0', '0-1 1-2 2-3', 'orden H O N O'], ['CH3CHO', 0, 'hoja', '10.73b', 'C0,0 H-1,0 H0,-1 H0,1 C1,0 O1.7,-0.7 H1.7,0.7', '0-1 0-2 0-3 0-4 4-5 4-6'],
    ['PH4', 1, 'hoja', '10.73c'], ['SO3', -2, 'hoja', '10.73d'],
    ['COCl2', 0, 'hoja', '10.74a'], ['BrO2', -1, 'hoja', '10.74c'], ['SeCl2', 0, 'hoja', '10.74d'],
    ['BF4', -1, 'hoja', '10.75a'], ['Cl2O', 0, 'hoja', '10.75b'], ['H2NOH', 0, 'hoja', '10.75c', 'N0,0 H-1,0 H0,1 O0,-1 H1,-1', '0-1 0-2 0-3 3-4', 'N es el átomo central'],
    ['H2CCCl2', 0, 'hoja', '10.75d', 'C0,0 H-0.7,-0.7 H-0.7,0.7 C1,0 Cl1.7,-0.7 Cl1.7,0.7', '0-1 0-2 0-3 3-4 3-5'],
    ['H3COCH3', 0, 'hoja', '10.76a', 'H-1,0 C0,0 H0,-1 H0,1 O1,0 C2,0 H2,-1 H2,1 H3,0', '0-1 1-2 1-3 1-4 4-5 5-6 5-7 5-8', 'orden C O C'],
    ['IO3', -1, 'hoja', '10.76c'], ['BrO', -1, 'hoja', '10.76d'],
    ['N3', -1, 'hoja', '10.77a', 'N0,0 N1,0 N2,0', '0-1 1-2'], ['NO2', 1, 'hoja', '10.77b'], ['HCO2', -1, 'hoja', '10.77c'],
    ['NO3', -1, 'hoja', '10.78a'], ['CO3', -2, 'hoja', '10.78b'], ['SCN', -1, 'hoja', '10.78c'],
    // problemas adicionales del libro
    ['NF3', 0, 'libro', '10.87a'], ['SiBr4', 0, 'libro', '10.87b'], ['CSe2', 0, 'libro', '10.87c'],
    ['PCl4', 1, 'libro', '10.88a'], ['O2', -2, 'libro', '10.88b', 'O0,0 O1,0', '0-1'],
    ['CBr4', 0, 'libro', '10.89c'], ['PO3', -3, 'libro', '10.89d'], ['PH3', 0, 'libro', '10.90a'],
    // nuevas
    ['CH4', 0, 'nuevo'], ['CF4', 0, 'nuevo'], ['CHCl3', 0, 'nuevo'], ['CH2Cl2', 0, 'nuevo'], ['CH3Cl', 0, 'nuevo'], ['SiH4', 0, 'nuevo'],
    ['NCl3', 0, 'nuevo'], ['PBr3', 0, 'nuevo'], ['AsCl3', 0, 'nuevo'], ['OF2', 0, 'nuevo'], ['H2Se', 0, 'nuevo'], ['SCl2', 0, 'nuevo'], ['HCl', 0, 'nuevo'], ['HBr', 0, 'nuevo'],
    ['F2', 0, 'nuevo'], ['Cl2', 0, 'nuevo'], ['Br2', 0, 'nuevo'],
    ['H2O2', 0, 'nuevo', null, 'H-1,0 O0,0 O1,0 H2,0', '0-1 1-2 2-3'], ['N2H4', 0, 'nuevo', null, 'N0,0 H-0.7,-0.7 H-0.7,0.7 N1,0 H1.7,-0.7 H1.7,0.7', '0-1 0-2 0-3 3-4 3-5'],
    ['C2H6', 0, 'nuevo', null, 'C0,0 H-1,0 H0,-1 H0,1 C1,0 H1,-1 H1,1 H2,0', '0-1 0-2 0-3 0-4 4-5 4-6 4-7'],
    ['C2H4', 0, 'nuevo', null, 'C0,0 H-0.7,-0.7 H-0.7,0.7 C1,0 H1.7,-0.7 H1.7,0.7', '0-1 0-2 0-3 3-4 3-5'],
    ['CH3NH2', 0, 'nuevo', null, 'C0,0 H-1,0 H0,-1 H0,1 N1,0 H1,-1 H2,0', '0-1 0-2 0-3 0-4 4-5 4-6'],
    ['HCOOH', 0, 'nuevo', null, 'H-1,0 C0,0 O0,-1 O1,0 H2,0', '0-1 1-2 1-3 3-4'],
    ['HOCl', 0, 'nuevo', null, 'H0,0 O1,0 Cl2,0', '0-1 1-2', 'los átomos van en el orden H–O–Cl'],
    ['NOCl', 0, 'nuevo'], ['COS', 0, 'nuevo'], ['HNO3', 0, 'nuevo'], ['H2CO3', 0, 'nuevo'],
    ['SO2', 0, 'nuevo'], ['SO3', 0, 'nuevo'], ['SO4', -2, 'nuevo'], ['PO4', -3, 'nuevo'], ['ClO', -1, 'nuevo'], ['ClO3', -1, 'nuevo'], ['ClO4', -1, 'nuevo'], ['NO2', -1, 'nuevo'],
    ['CN', 1, 'nuevo', null, null, null, null, true], ['O3', 0, 'nuevo', null, 'O0,0 O1,0 O2,0', '0-1 1-2'],
    ['BeCl2', 0, 'nuevo'], ['BCl3', 0, 'nuevo'], ['BH3', 0, 'nuevo'], ['AlCl3', 0, 'nuevo'],
    ['SF4', 0, 'nuevo'], ['SF6', 0, 'nuevo'], ['PF5', 0, 'nuevo'], ['ClF3', 0, 'nuevo'], ['XeF2', 0, 'nuevo'], ['XeF4', 0, 'nuevo'], ['BrF5', 0, 'nuevo'],
    ['I3', -1, 'nuevo', null, 'I0,0 I1,0 I2,0', '0-1 1-2'], ['PF6', -1, 'nuevo'], ['ICl4', -1, 'nuevo']
  ].filter(r => !r[7]);

  const MOLS = [];
  for (const [f, q, src, num, a, b, note] of RAW) {
    const sk = a ? manual(a, b) : autoSkeleton(f, q, { noAcid: f === 'HCO2' });
    if (!sk) { console.warn('sin esqueleto', f); continue; }
    const id = f + (q ? (q > 0 ? 'p' : 'm') + Math.abs(q) : '');
    MOLS.push(Object.assign({ id: id + (MOLS.some(m => m.id === id) ? '_2' : ''), f, q, src, num: num && /^\d/.test(num) ? num : '', group: num && !/^\d/.test(num) ? num : '', note: note || '', given: !!(a || note) }, sk));
  }
  const BYID = Object.fromEntries(MOLS.map(m => [m.id, m]));
  // las moléculas repetidas (misma fórmula y carga) se resuelven igual; se usa la primera
  for (const m of MOLS) m.key = m.f + '|' + m.q;

  /* ---------- análisis ---------- */
  function neighbors(m) {
    const nb = m.atoms.map(() => []);
    m.bonds.forEach(([i, j], k) => { nb[i].push([j, k]); nb[j].push([i, k]); });
    return nb;
  }
  function cfOf(m, st) {
    const bo = m.atoms.map(() => 0);
    m.bonds.forEach(([i, j], k) => { bo[i] += st.ord[k]; bo[j] += st.ord[k]; });
    return m.atoms.map((a, i) => EL[a.el].val - st.lone[i] - bo[i]);
  }
  function bondSum(m, ord) {
    const bo = m.atoms.map(() => 0);
    m.bonds.forEach(([i, j], k) => { bo[i] += ord[k]; bo[j] += ord[k]; });
    return bo;
  }
  const keyOf = st => st.ord.join('') + '/' + st.lone.join(',');

  function analyze(m) {
    if (m._an) return m._an;
    const n = m.atoms.length, E = m.bonds.length;
    const nb = neighbors(m);
    const deg = nb.map(x => x.length);
    // 1) electrones de valencia
    const counts = [];
    for (const a of m.atoms) { const c = counts.find(x => x.el === a.el); if (c) c.n++; else counts.push({ el: a.el, n: 1 }); }
    // orden como en la fórmula
    const fl = parse(m.f) || [];
    counts.sort((x, y) => fl.findIndex(([s]) => s === x.el) - fl.findIndex(([s]) => s === y.el));
    const sumV = counts.reduce((a, c) => a + c.n * EL[c.el].val, 0);
    const total = sumV - m.q;
    // 2) átomo central
    let centrals = m.atoms.map((a, i) => i).filter(i => deg[i] > 1);
    if (!centrals.length) { // molécula de dos átomos: el menos electronegativo hace de central
      const cand = m.atoms.map((a, i) => i).filter(i => m.atoms[i].el !== 'H');
      cand.sort((a, b) => EL[m.atoms[a].el].en - EL[m.atoms[b].el].en);
      centrals = [cand[0]];
    }
    const isC = i => centrals.includes(i);
    const terminals = m.atoms.map((a, i) => i).filter(i => !isC(i));
    // 3) estructura inicial: enlaces sencillos, octetos afuera y lo que sobra en el central
    const ord0 = m.bonds.map(() => 1);
    const lone0 = m.atoms.map(() => 0);
    let rem = total - 2 * E;
    const byEN = (a, b) => EL[m.atoms[b].el].en - EL[m.atoms[a].el].en;
    for (const i of terminals.filter(i => m.atoms[i].el !== 'H').sort(byEN)) { const g = Math.max(0, Math.min(8 - 2 * deg[i], rem)); lone0[i] += g; rem -= g; }
    for (const i of [...centrals].sort(byEN)) { if (DEF.has(m.atoms[i].el)) continue; const g = Math.max(0, Math.min(8 - 2 * deg[i], rem)); lone0[i] += g; rem -= g; }
    const cMain = [...centrals].sort((a, b) => EL[m.atoms[a].el].en - EL[m.atoms[b].el].en || EL[m.atoms[a].el].group - EL[m.atoms[b].el].group)[0];
    if (rem > 0) {
      const exp = [...centrals].filter(i => EL[m.atoms[i].el].period >= 3).sort((a, b) => EL[m.atoms[a].el].en - EL[m.atoms[b].el].en);
      lone0[exp[0] ?? cMain] += rem; rem = 0;
    }
    const initial = { ord: ord0, lone: lone0 };
    const initialCF = cfOf(m, initial);
    const leftover = rem; // < 0 si no alcanzan (no debería pasar)

    // 5) buscar las estructuras que cumplen los octetos
    const tgt = m.atoms.map((a, i) => a.el === 'H' ? 2 : DEF.has(a.el) ? null : Math.max(8, 2 * deg[i]));
    // electrones extra (más de un octeto) cuando sobran con todos los enlaces sencillos
    const base = m.atoms.reduce((s, a, i) => s + (tgt[i] == null ? 0 : tgt[i] - 2 * deg[i]), 0) + 2 * E;
    let extra = total - base;
    const odd = total % 2 === 1;
    if (odd) extra += 1; // el electrón desapareado: el central se queda con 7
    if (extra > 0) {
      const exp = [...centrals].filter(i => EL[m.atoms[i].el].period >= 3).sort((a, b) => EL[m.atoms[a].el].en - EL[m.atoms[b].el].en);
      const c = exp[0] ?? cMain;
      tgt[c] += extra;
    }
    if (odd) tgt[cMain] -= 1;
    const elig = m.bonds.map(([i, j]) => m.atoms[i].el !== 'H' && m.atoms[j].el !== 'H' && !DEF.has(m.atoms[i].el) && !DEF.has(m.atoms[j].el));
    const sols = [];
    const ord = m.bonds.map(() => 1);
    (function rec(k) {
      if (k === E) {
        const bo = bondSum(m, ord);
        const lone = m.atoms.map((a, i) => tgt[i] == null ? 0 : tgt[i] - 2 * bo[i]);
        if (lone.some(x => x < 0)) return;
        if (m.atoms.some((a, i) => tgt[i] == null && 2 * bo[i] > 8)) return;
        const tot = lone.reduce((a, b) => a + b, 0) + 2 * ord.reduce((a, b) => a + b, 0);
        if (tot !== total) return;
        sols.push({ ord: [...ord], lone });
        return;
      }
      const max = elig[k] ? 3 : 1;
      for (let o = 1; o <= max; o++) { ord[k] = o; rec(k + 1); }
      ord[k] = 1;
    })(0);
    const score = st => { const cf = cfOf(m, st); return { s1: cf.reduce((a, c) => a + Math.abs(c), 0), s2: Math.round(cf.reduce((a, c, i) => a + c * EL[m.atoms[i].el].en, 0) * 100) / 100, s3: cf.reduce((a, c) => a + c * c, 0) }; };
    const rank = (a, b) => a.s2 - b.s2 || a.s3 - b.s3;
    const markBest = set => { set.sort(rank); for (const s of set) s.best = s.s2 === set[0].s2 && s.s3 === set[0].s3; };
    for (const s of sols) Object.assign(s, score(s));
    const min1 = Math.min(...sols.map(s => s.s1));
    let octetSet = sols.filter(s => s.s1 === min1);
    markBest(octetSet);

    // octeto expandido para bajar las C.F (central del periodo 3 en adelante)
    let expSet = [];
    if (CF_MINIMA && octetSet.length) {
      const seen = new Map();
      const stack = octetSet.map(s => ({ ord: [...s.ord], lone: [...s.lone] }));
      while (stack.length) {
        const st = stack.pop();
        const cf = cfOf(m, st);
        const sc = score(st);
        for (const c of centrals) {
          if (EL[m.atoms[c].el].period < 3 || DEF.has(m.atoms[c].el) || cf[c] <= 0) continue;
          for (const [j, k] of nb[c]) {
            if (m.atoms[j].el === 'H' || cf[j] >= 0 || st.lone[j] < 2 || st.ord[k] >= 3) continue;
            const nx = { ord: [...st.ord], lone: [...st.lone] };
            nx.ord[k]++; nx.lone[j] -= 2;
            const ns = score(nx);
            if (ns.s1 < sc.s1) { const kk = keyOf(nx); if (!seen.has(kk)) { Object.assign(nx, ns); seen.set(kk, nx); stack.push(nx); } }
          }
        }
      }
      const all = [...seen.values()];
      if (all.length) {
        const mn = Math.min(...all.map(s => s.s1));
        if (mn < min1) { expSet = all.filter(s => s.s1 === mn); markBest(expSet); }
      }
    }
    const finals = expSet.length ? expSet : octetSet;
    const final = finals[0];
    const accepted = [...octetSet, ...expSet];
    // 6) ¿cumple el octeto?
    const octet = st => {
      const bo = bondSum(m, st.ord);
      return centrals.map(i => {
        const e = st.lone[i] + 2 * bo[i];
        return { i, el: m.atoms[i].el, e, st: e % 2 ? 'impar' : e < 8 ? 'menos' : e > 8 ? 'mas' : 'si' };
      });
    };
    const ocFinal = octet(final);
    const oc = st => { const o = octet(st); return o.some(x => x.st === 'impar') ? 'impar' : o.some(x => x.st === 'menos') ? 'menos' : o.some(x => x.st === 'mas') ? 'mas' : 'si'; };
    const multiple = final.ord.some(o => o > 1);
    const changed = keyOf(final) !== keyOf(initial);
    const an = {
      m, total, sumV, counts, centrals, cMain, terminals, deg, nb, initial, initialCF, leftover,
      finals, final, finalCF: cfOf(m, final), octetSet, expSet, accepted, octet: oc(final), octetList: ocFinal, ocOf: oc,
      multiple, changed, resonance: finals.length > 1, expandedByChoice: expSet.length > 0,
      shape: shapeOf(m, final, centrals, deg)
    };
    an.temas = temasOf(an);
    m._an = an;
    return an;
  }

  /* ---------- formas (teoría RPECV) ---------- */
  const SHAPES = {
    '2-0': ['lineal', 'lineal', '180°'], '3-0': ['planar trigonal', 'planar trigonal', '120°'], '3-1': ['planar trigonal', 'angular', '120° (aprox.)'],
    '2-1': ['planar trigonal', 'angular', '120° (aprox.)'],
    '4-0': ['tetraédrica', 'tetraédrica', '109°'], '4-1': ['tetraédrica', 'piramidal trigonal', '109° (aprox. 107°)'], '4-2': ['tetraédrica', 'angular', '109° (aprox. 105°)'],
    '5-0': ['bipiramidal trigonal', 'bipiramidal trigonal', '90° y 120°'], '5-1': ['bipiramidal trigonal', 'de balancín', '90° y 120° (aprox.)'],
    '5-2': ['bipiramidal trigonal', 'en forma de T', '90° (aprox.)'], '5-3': ['bipiramidal trigonal', 'lineal', '180°'],
    '6-0': ['octaédrica', 'octaédrica', '90°'], '6-1': ['octaédrica', 'piramidal cuadrada', '90° (aprox.)'], '6-2': ['octaédrica', 'cuadrada plana', '90°']
  };
  function shapeOf(m, st, centrals, deg) {
    if (centrals.length !== 1 || m.atoms.length < 3) return null;
    const c = centrals[0];
    const lp = Math.ceil(st.lone[c] / 2); // un electrón solo también cuenta como grupo
    const g = deg[c] + lp;
    const k = (g === 3 && lp === 1 && st.lone[c] % 2 ? '2-1' : g + '-' + lp);
    const s = SHAPES[g + '-' + lp] || SHAPES[k];
    if (!s) return null;
    return { c, groups: g, bonded: deg[c], lp, geo: s[0], name: s[1], angle: s[2] };
  }

  function temasOf(an) {
    const t = [];
    if (an.m.q) t.push('ion');
    if (an.multiple) t.push('multiple'); else t.push('sencillo');
    if (an.resonance) t.push('resonancia');
    if (an.octet !== 'si') t.push('excepcion');
    return t;
  }

  /* ---------- explicaciones ---------- */
  function valenceLines(an) {
    return an.counts.map(c => ({ el: c.el, n: c.n, v: EL[c.el].val, txt: `${c.el} = ${EL[c.el].val} × ${c.n} = ${EL[c.el].val * c.n}` }));
  }
  function chargeText(an) {
    const q = an.m.q;
    if (!q) return '';
    return q < 0 ? `El ion tiene carga ${Math.abs(q)}−: se SUMAN ${Math.abs(q)} e⁻ → ${an.sumV} + ${Math.abs(q)} = ${an.total}`
      : `El ion tiene carga ${q}+: se RESTAN ${q} e⁻ → ${an.sumV} − ${q} = ${an.total}`;
  }
  function centralText(an) {
    const m = an.m;
    if (an.centrals.length > 1) return `Aquí hay varios átomos "centrales" (${an.centrals.map(i => m.atoms[i].el).join(', ')}): ${m.note ? m.note + '.' : 'se unen en cadena.'} Los H siempre van por fuera.`;
    const c = m.atoms[an.cMain].el;
    if (m.atoms.length === 2) return `Con solo dos átomos no hay átomo central: se unen directamente.`;
    const others = [...new Set(m.atoms.filter((a, i) => i !== an.cMain && a.el !== 'H').map(a => a.el))];
    let t = `El átomo central es ${c} (${EL[c].name}).`;
    if (m.note) t += ` ${m.note}.`;
    const rest = others.filter(s => s !== c);
    const cnt = s => m.atoms.filter(a => a.el === s).length;
    if (rest.length && c === 'Xe') t += ' El F siempre va afuera.';
    else if (rest.length) {
      // posición en la tabla: lugares (columnas + filas) que lo separan del F
      const lejos = s => (17 - EL[s].group) + (EL[s].period - 2);
      const masLejos = s => lejos(s) > lejos(c) || (lejos(s) === lejos(c) && EL[s].period > EL[c].period);
      const pos = s => { const col = 17 - EL[s].group, fil = EL[s].period - 2, p = []; if (col) p.push(`${col} ${col === 1 ? 'columna' : 'columnas'} a la izquierda`); if (fil) p.push(`${fil} ${fil === 1 ? 'fila' : 'filas'} abajo`); return p.length ? `${s}: ${p.join(' y ')}` : 'F: es el más electronegativo'; };
      const far = rest.filter(masLejos);
      if (far.length && far.every(s => cnt(s) > 1)) t += ` El ${far.join(', ')} también está lejos del F, pero hay más de uno; el central es el que aparece una sola vez.`;
      else if (!far.length) {
        t += ` Es el MENOS electronegativo: el que está más lejos del F en la tabla (más a la izquierda o más abajo). Desde el F → ${[c, ...rest].map(pos).join('; ')}.`;
        if (rest.some(s => lejos(s) === lejos(c))) t += ` Si dos quedan a la misma distancia, el que está más abajo es el menos electronegativo.`;
      }
    }
    if (m.atoms.some(a => a.el === 'H')) t += ' El H nunca es central: solo forma un enlace.';
    return t;
  }
  function cfLines(m, st) {
    const cf = cfOf(m, st), bo = bondSum(m, st.ord);
    return m.atoms.map((a, i) => ({ i, el: a.el, v: EL[a.el].val, as: st.lone[i] + bo[i], cf: cf[i], txt: `${a.el} = ${EL[a.el].val} − ${st.lone[i] + bo[i]} = ${cfTxt(cf[i])}` }));
  }
  function octetText(an, st = an.final) {
    const o = an.ocOf(st);
    const list = an.octetList;
    const c = an.m.atoms[an.cMain].el;
    if (an.centrals.length > 1) {
      return o === 'si' ? `Sí: ${[...new Set(an.centrals.map(i => an.m.atoms[i].el))].join(' y ')} cumplen con la regla del octeto (8 e⁻ cada uno).` : `No todos cumplen la regla del octeto.`;
    }
    const e = (() => { const bo = bondSum(an.m, st.ord); return st.lone[an.cMain] + 2 * bo[an.cMain]; })();
    if (o === 'si') return `${c}: sí cumple con la regla del octeto (tiene 8 e⁻ a su alrededor).`;
    if (o === 'menos') return `${c}: no cumple, tiene solo ${e} e⁻ (excepción: menos de un octeto). Es común en compuestos de boro, aluminio y berilio.`;
    if (o === 'mas') return `${c}: no cumple, tiene ${e} e⁻ (excepción: más de un octeto). Pasa con átomos del periodo 3 en adelante, como P, S, Cl, Br, I y Xe.`;
    void list;
    return `${c}: no cumple, tiene ${e} e⁻ (excepción: número impar de electrones). El total es ${an.total}, un número impar: es imposible aparear todos los electrones.`;
  }
  // explicación de cómo se llega a los enlaces múltiples
  function multipleText(an) {
    const m = an.m;
    if (!an.changed) return `La estructura con enlaces sencillos ya es la correcta: ${an.octet === 'si' ? 'todos tienen su octeto' + (m.atoms.some(a => a.el === 'H') ? ' (el H, 2 e⁻)' : '') : 'no se pueden formar enlaces múltiples sin empeorar las cargas formales'} y las cargas formales son las más pequeñas posibles.`;
    const parts = [];
    const fin = an.final;
    const cf0 = an.initialCF;
    const lowO = an.ocOf(an.initial);
    if (lowO === 'menos' || lowO === 'impar') parts.push(`En la primera estructura el átomo central no completa su octeto.`);
    else if (cf0.some(c => c !== 0)) parts.push(`En la primera estructura hay cargas formales grandes (${[...new Set(cf0.filter(c => c).map(cfTxt))].join(', ')}).`);
    const ch = [];
    m.bonds.forEach(([i, j], k) => { if (fin.ord[k] > 1) ch.push(`${m.atoms[i].el}${fin.ord[k] === 2 ? '=' : '≡'}${m.atoms[j].el}`); });
    parts.push(`Se mueven pares de electrones solitarios de los átomos de afuera para compartirlos: queda ${ch.join(', ')}.`);
    if (an.expandedByChoice) parts.push(`Como el central (${m.atoms[an.cMain].el}) es del periodo ${EL[m.atoms[an.cMain].el].period}, puede tener más de 8 e⁻; así las cargas formales quedan lo más pequeñas posible.`);
    return parts.join(' ');
  }

  // fórmula escrita por el estudiante → molécula (busca primero en el banco)
  function fromFormula(txt, q) {
    const f = txt.replace(/\s+/g, '').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]/g, c => '0123456789'['⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)] ?? '0123456789'['₀₁₂₃₄₅₆₇₈₉'.indexOf(c)]);
    if (!f) return { err: 'Escribe una fórmula.' };
    const list = parse(f);
    if (!list) return { err: 'No entiendo esa fórmula. Usa mayúscula al inicio de cada símbolo (Cl, no CL).' };
    const bad = list.find(([s]) => !EL[s]);
    if (bad) return { err: `${bad[0]} no está en esta app (solo no metales y algunos elementos de los grupos 2, 13 y 14).` };
    const hit = MOLS.find(m => m.f === f && m.q === q);
    if (hit) return { m: hit };
    // misma composición en otro orden
    const norm = l => l.map(([s, n]) => s + n).sort().join('');
    const nl = norm(list);
    const hit2 = MOLS.find(m => m.q === q && norm(parse(m.f) || []) === nl);
    if (hit2) return { m: hit2 };
    const sk = autoSkeleton(f, q);
    if (!sk) return { err: 'Esa fórmula no tiene un solo átomo central. Prueba con una de la lista o con una del tipo AXₙ (como SO₂, PCl₄⁺ o XeF₄).' };
    const m = Object.assign({ id: 'x-' + f + q, f, q, src: 'escrita', num: '', group: '', note: '', given: false, key: f + '|' + q }, sk);
    const tot = m.atoms.reduce((a, x) => a + EL[x.el].val, 0) - q;
    if (tot <= 0) return { err: 'Con esa carga no quedan electrones.' };
    try { const an = analyze(m); if (!an.final) return { err: 'No encontré una estructura de Lewis razonable para esa fórmula.' }; } catch (e) { return { err: 'No encontré una estructura de Lewis razonable para esa fórmula.' }; }
    return { m };
  }

  return { EL, ELS, DEF, MOLS, BYID, parse, fhtml, ftext, cfTxt, qtxt, analyze, cfOf, bondSum, keyOf, valenceLines, chargeText, centralText, cfLines, octetText, multipleText, fromFormula, autoSkeleton, SHAPES };
})();
if (typeof module !== 'undefined') module.exports = ENGINE;

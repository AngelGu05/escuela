/* ===== Motor: datos de los elementos, reglas de las tendencias, ejercicios del libro y generador ===== */
const ENGINE = (() => {
  const SYM = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
  const NAME = 'Hidrógeno Helio Litio Berilio Boro Carbono Nitrógeno Oxígeno Flúor Neón Sodio Magnesio Aluminio Silicio Fósforo Azufre Cloro Argón Potasio Calcio Escandio Titanio Vanadio Cromo Manganeso Hierro Cobalto Níquel Cobre Zinc Galio Germanio Arsénico Selenio Bromo Kriptón Rubidio Estroncio Itrio Circonio Niobio Molibdeno Tecnecio Rutenio Rodio Paladio Plata Cadmio Indio Estaño Antimonio Telurio Yodo Xenón Cesio Bario Lantano Cerio Praseodimio Neodimio Prometio Samario Europio Gadolinio Terbio Disprosio Holmio Erbio Tulio Iterbio Lutecio Hafnio Tantalio Wolframio Renio Osmio Iridio Platino Oro Mercurio Talio Plomo Bismuto Polonio Astato Radón Francio Radio Actinio Torio Protactinio Uranio Neptunio Plutonio Americio Curio Berkelio Californio Einstenio Fermio Mendelevio Nobelio Lawrencio Rutherfordio Dubnio Seaborgio Bohrio Hasio Meitnerio Darmstatio Roentgenio Copernicio Nihonio Flerovio Moscovio Livermorio Teneso Oganesón'.split(' ');

  // Radio atómico calculado (pm, aprox.). null = sin dato confiable.
  const RAD = { H: 53, He: 31, Li: 167, Be: 112, B: 87, C: 67, N: 56, O: 48, F: 42, Ne: 38, Na: 190, Mg: 145, Al: 118, Si: 111, P: 98, S: 88, Cl: 79, Ar: 71,
    K: 243, Ca: 194, Sc: 184, Ti: 176, V: 171, Cr: 166, Mn: 161, Fe: 156, Co: 152, Ni: 149, Cu: 145, Zn: 142, Ga: 136, Ge: 125, As: 114, Se: 103, Br: 94, Kr: 88,
    Rb: 265, Sr: 219, Y: 212, Zr: 206, Nb: 198, Mo: 190, Tc: 183, Ru: 178, Rh: 173, Pd: 169, Ag: 165, Cd: 161, In: 156, Sn: 145, Sb: 133, Te: 123, I: 115, Xe: 108,
    Cs: 298, Ba: 253, Hf: 208, Ta: 200, W: 193, Re: 188, Os: 185, Ir: 180, Pt: 177, Au: 174, Hg: 171, Tl: 156, Pb: 154, Bi: 143, Po: 135, At: 127, Rn: 120 };
  // Primera energía de ionización (kJ/mol)
  const EI = { H: 1312, He: 2372, Li: 520, Be: 900, B: 801, C: 1086, N: 1402, O: 1314, F: 1681, Ne: 2081, Na: 496, Mg: 738, Al: 578, Si: 787, P: 1012, S: 1000, Cl: 1251, Ar: 1521,
    K: 419, Ca: 590, Sc: 633, Ti: 659, V: 651, Cr: 653, Mn: 717, Fe: 762, Co: 760, Ni: 737, Cu: 745, Zn: 906, Ga: 579, Ge: 762, As: 947, Se: 941, Br: 1140, Kr: 1351,
    Rb: 403, Sr: 550, Y: 600, Zr: 640, Nb: 652, Mo: 684, Tc: 702, Ru: 710, Rh: 720, Pd: 804, Ag: 731, Cd: 868, In: 558, Sn: 709, Sb: 834, Te: 869, I: 1008, Xe: 1170,
    Cs: 376, Ba: 503, La: 538, Ce: 534, Pr: 527, Nd: 533, Pm: 540, Sm: 545, Eu: 547, Gd: 593, Tb: 566, Dy: 573, Ho: 581, Er: 589, Tm: 597, Yb: 603, Lu: 524,
    Hf: 659, Ta: 761, W: 770, Re: 760, Os: 840, Ir: 880, Pt: 870, Au: 890, Hg: 1007, Tl: 589, Pb: 716, Bi: 703, Po: 812, At: 899, Rn: 1037,
    Fr: 393, Ra: 509, Ac: 499, Th: 587, Pa: 568, U: 598 };
  // Electronegatividad (escala de Pauling, valores del libro con un decimal). Gases nobles: sin valor.
  const EN = { H: 2.1, Li: 1.0, Be: 1.5, B: 2.0, C: 2.5, N: 3.0, O: 3.5, F: 4.0, Na: 0.9, Mg: 1.2, Al: 1.5, Si: 1.8, P: 2.1, S: 2.5, Cl: 3.0,
    K: 0.8, Ca: 1.0, Sc: 1.3, Ti: 1.5, V: 1.6, Cr: 1.6, Mn: 1.5, Fe: 1.8, Co: 1.8, Ni: 1.8, Cu: 1.9, Zn: 1.6, Ga: 1.6, Ge: 1.8, As: 2.0, Se: 2.4, Br: 2.8,
    Rb: 0.8, Sr: 1.0, Y: 1.2, Zr: 1.4, Nb: 1.6, Mo: 1.8, Tc: 1.9, Ru: 2.2, Rh: 2.2, Pd: 2.2, Ag: 1.9, Cd: 1.7, In: 1.7, Sn: 1.8, Sb: 1.9, Te: 2.1, I: 2.5,
    Cs: 0.7, Ba: 0.9, La: 1.1, Hf: 1.3, Ta: 1.5, W: 1.7, Re: 1.9, Os: 2.2, Ir: 2.2, Pt: 2.2, Au: 2.4, Hg: 1.9, Tl: 1.8, Pb: 1.9, Bi: 1.9, Po: 2.0, At: 2.2, Fr: 0.7, Ra: 0.9 };
  // Afinidad electrónica: energía que se LIBERA al ganar un electrón (kJ/mol). 0 = casi nula o no la libera (valor positivo).
  const EA = { H: 73, He: 0, Li: 60, Be: 0, B: 27, C: 122, N: 0, O: 141, F: 328, Ne: 0, Na: 53, Mg: 0, Al: 42, Si: 134, P: 72, S: 200, Cl: 349, Ar: 0,
    K: 48, Ca: 2, Sc: 18, Ti: 8, V: 51, Cr: 65, Mn: 0, Fe: 15, Co: 64, Ni: 112, Cu: 119, Zn: 0, Ga: 41, Ge: 119, As: 78, Se: 195, Br: 325, Kr: 0,
    Rb: 47, Sr: 5, Y: 30, Zr: 41, Nb: 86, Mo: 72, Ru: 101, Rh: 110, Pd: 54, Ag: 126, Cd: 0, In: 37, Sn: 107, Sb: 101, Te: 190, I: 295, Xe: 0,
    Cs: 46, Ba: 14, Ta: 31, W: 79, Os: 104, Ir: 151, Pt: 205, Au: 223, Hg: 0, Pb: 35, Bi: 91, At: 233, Rn: 0 };

  const METALOIDES = ['B', 'Si', 'Ge', 'As', 'Sb', 'Te', 'Po', 'At'];
  const NO_METALES = ['H', 'C', 'N', 'O', 'F', 'P', 'S', 'Cl', 'Se', 'Br', 'I'];
  const GASES = ['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn'];

  function placeOf(z) {
    if (z === 1) return [1, 1];
    if (z === 2) return [1, 18];
    const starts = [[3, 2], [11, 3], [19, 4], [37, 5], [55, 6], [87, 7], [119, 8]];
    let p = 2, s = 3;
    for (let i = 0; i < starts.length - 1; i++) if (z >= starts[i][0] && z < starts[i + 1][0]) { s = starts[i][0]; p = starts[i][1]; }
    const k = z - s;
    if (p <= 3) return [p, k < 2 ? k + 1 : k + 11];
    if (p <= 5) return [p, k + 1];
    // periodos 6 y 7: s (2), f (15, del La/Ac al Lu/Lr), d (Hf/Rf...), p
    if (k < 2) return [p, k + 1];
    if (k < 17) return [p, null];
    return [p, k - 13];
  }

  // Orden de llenado (Aufbau) y capacidad
  const ORDER = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'];
  const CAP = { s: 2, p: 6, d: 10, f: 14 };
  const EXC = { 24: { '4s': 1, '3d': 5 }, 29: { '4s': 1, '3d': 10 }, 41: { '5s': 1, '4d': 4 }, 42: { '5s': 1, '4d': 5 }, 44: { '5s': 1, '4d': 7 }, 45: { '5s': 1, '4d': 8 },
    46: { '5s': 0, '4d': 10 }, 47: { '5s': 1, '4d': 10 }, 57: { '4f': 0, '5d': 1 }, 58: { '4f': 1, '5d': 1 }, 64: { '4f': 7, '5d': 1 }, 78: { '6s': 1, '5d': 9 }, 79: { '6s': 1, '5d': 10 },
    89: { '5f': 0, '6d': 1 }, 90: { '5f': 0, '6d': 2 }, 91: { '5f': 2, '6d': 1 }, 92: { '5f': 3, '6d': 1 }, 93: { '5f': 4, '6d': 1 }, 96: { '5f': 7, '6d': 1 } };
  const NOBLE = [[86, 'Rn'], [54, 'Xe'], [36, 'Kr'], [18, 'Ar'], [10, 'Ne'], [2, 'He']];
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sup = n => String(n).split('').map(c => SUP[c]).join('');
  function filling(z, real) {
    const occ = {}; let left = z;
    for (const sh of ORDER) { if (left <= 0) break; const n = Math.min(CAP[sh[1]], left); occ[sh] = n; left -= n; }
    if (real && EXC[z]) Object.assign(occ, EXC[z]);
    return occ;
  }
  function config(z, opts = {}) {
    const occ = filling(z, opts.real !== false);
    let core = null;
    if (opts.short !== false) for (const [nz, s] of NOBLE) if (nz < z) { core = [nz, s]; break; }
    const coreOcc = core ? filling(core[0], false) : {};
    const parts = [];
    for (const sh of ORDER) { const n = occ[sh] || 0; if (!n) continue; if (core && coreOcc[sh] === n) continue; parts.push(sh + sup(n)); }
    return (core ? '[' + core[1] + ']' : '') + parts.join('');
  }

  const FAMILY_AB = { 1: '1A', 2: '2A', 3: '3B', 4: '4B', 5: '5B', 6: '6B', 7: '7B', 8: '8B', 9: '8B', 10: '8B', 11: '1B', 12: '2B', 13: '3A', 14: '4A', 15: '5A', 16: '6A', 17: '7A', 18: '8A' };
  const famLabel = g => FAMILY_AB[g] + ' (' + g + ')';
  const GROUP_NAME = { 1: 'metales alcalinos', 2: 'metales alcalinotérreos', 13: 'familia del boro', 14: 'familia del carbono', 15: 'familia del nitrógeno', 16: 'familia del oxígeno', 17: 'halógenos', 18: 'gases nobles' };

  const EL = [];
  const BY = {};
  for (let z = 1; z <= 118; z++) {
    const s = SYM[z - 1];
    const [period, group] = placeOf(z);
    let tipo = 'metal';
    if (METALOIDES.includes(s)) tipo = 'metaloide';
    else if (NO_METALES.includes(s)) tipo = 'no metal';
    else if (GASES.includes(s)) tipo = 'gas noble';
    let bloque = 's';
    if (group === null) bloque = 'f'; else if (group >= 3 && group <= 12) bloque = 'd'; else if (group >= 13) bloque = 'p';
    if (z === 2) bloque = 's';
    const rep = group !== null && (group <= 2 || group >= 13);
    let fam = '';
    if (group === null) fam = period === 6 ? 'lantánidos' : 'actínidos';
    else if (rep) fam = GROUP_NAME[group] || '';
    else fam = 'metales de transición';
    if (z === 1) fam = 'no metal (va arriba del grupo 1)';
    let val = null;
    if (rep) val = group <= 2 ? group : group - 10;
    if (z === 2) val = 2;
    const e = { z, s, name: NAME[z - 1], period, group, tipo, bloque, rep, fam, val,
      rad: RAD[s] ?? null, ei: EI[s] ?? null, en: EN[s] ?? null, ea: EA[s] ?? null, sint: z >= 99 };
    e.col = group !== null ? group : null;
    EL.push(e); BY[s] = e;
  }
  // posición en la tabla dibujada (fila, columna): f en filas 9 y 10
  for (const e of EL) {
    if (e.group !== null) { e.row = e.period; e.gc = e.group; }
    else { e.row = e.period === 6 ? 9 : 10; e.gc = 3 + (e.z - (e.period === 6 ? 57 : 89)); }
  }

  /* ===== Tendencias ===== */
  const T = {
    valencia: { key: 'val', name: 'Electrones de valencia', short: 'Valencia', unit: '', grupo: 'permanece', periodo: 'aumenta' },
    radio: { key: 'rad', name: 'Radio atómico', short: 'Radio', unit: 'pm', grupo: 'aumenta', periodo: 'disminuye', up: 'abajo-izquierda' },
    ei: { key: 'ei', name: 'Energía de ionización', short: 'Ionización', unit: 'kJ/mol', grupo: 'disminuye', periodo: 'aumenta', up: 'arriba-derecha' },
    ea: { key: 'ea', name: 'Afinidad electrónica', short: 'Afinidad', unit: 'kJ/mol', grupo: 'disminuye', periodo: 'aumenta', up: 'arriba-derecha' },
    en: { key: 'en', name: 'Electronegatividad', short: 'Electroneg.', unit: '', grupo: 'disminuye', periodo: 'aumenta', up: 'arriba-derecha' },
    metal: { key: 'metal', name: 'Carácter metálico', short: 'Metálico', unit: '', grupo: 'aumenta', periodo: 'disminuye', up: 'abajo-izquierda' }
  };
  const WORD = { radio: 'radio atómico', ei: 'energía de ionización', ea: 'afinidad electrónica', en: 'electronegatividad', metal: 'carácter metálico', valencia: 'número de electrones de valencia' };
  const ART = { radio: 'el radio atómico', ei: 'la energía de ionización', ea: 'la afinidad electrónica', en: 'la electronegatividad', metal: 'el carácter metálico', valencia: 'el número de electrones de valencia' };
  const cap = x => x[0].toUpperCase() + x.slice(1);
  const sign = x => x > 0 ? 1 : x < 0 ? -1 : 0;

  // valor "real" para comparar (metálico: menor EI = más metálico)
  function val(t, e) {
    if (t === 'radio') return e.rad;
    if (t === 'ei') return e.ei;
    if (t === 'en') return e.tipo === 'gas noble' ? null : e.en;
    if (t === 'ea') return e.ea;
    if (t === 'metal') return e.ei == null ? null : -e.ei;
    if (t === 'valencia') return e.val;
    return null;
  }
  // +1 si a tiene más de la propiedad que b según la TENDENCIA, -1 si menos, 0 si no se puede decir solo con la tabla
  function trendCmp(t, a, b) {
    if (a === b || a.col == null || b.col == null) return 0;
    if (t === 'valencia') return a.rep && b.rep ? sign(a.val - b.val) : 0;
    if (t === 'en' && (a.tipo === 'gas noble' || b.tipo === 'gas noble')) return 0;
    if (t === 'ea') {
      const ga = a.tipo === 'gas noble', gb = b.tipo === 'gas noble';
      if (ga && !gb) return -1; if (gb && !ga) return 1;
    }
    const down = sign(a.period - b.period);
    const right = sign(a.col - b.col);
    // radio y metálico crecen hacia abajo y a la izquierda
    const s = (t === 'radio' || t === 'metal') ? 1 : -1;
    const v1 = s * down, v2 = -s * right;
    if (v1 && v2 && v1 !== v2) return 0;
    return v1 || v2;
  }
  // ¿coinciden la tendencia y los datos reales? (para generar solo ejercicios sin trampas)
  function agrees(t, a, b) {
    const c = trendCmp(t, a, b); if (!c) return false;
    const va = val(t, a), vb = val(t, b);
    if (va == null || vb == null || va === vb) return false;
    return sign(va - vb) === c;
  }
  // ganador de un par: por tendencia; si la tendencia no decide, por datos
  function winner(t, list, mode) {
    // mode 'mayor' | 'menor'
    let best = list[0], how = 'tendencia';
    for (const e of list.slice(1)) {
      let c = trendCmp(t, e, best);
      if (!c) { const ve = val(t, e), vb = val(t, best); if (ve != null && vb != null && ve !== vb) { c = sign(ve - vb); how = 'datos'; } }
      if ((mode === 'mayor' && c > 0) || (mode === 'menor' && c < 0)) best = e;
    }
    return { e: best, how };
  }
  function ordered(t, list, dir) {
    // dir 'creciente' | 'decreciente'
    const arr = list.slice();
    arr.sort((a, b) => {
      let c = trendCmp(t, a, b);
      if (!c) { const va = val(t, a), vb = val(t, b); if (va != null && vb != null) c = sign(va - vb); }
      return dir === 'creciente' ? c : -c;
    });
    return arr;
  }
  function dirIn(t, where) { return T[t][where]; }

  /* ===== Explicaciones ===== */
  const fmtVal = (t, e) => {
    if (t === 'radio') return e.rad != null ? e.rad + ' pm' : 'sin dato';
    if (t === 'ei') return e.ei != null ? e.ei + ' kJ/mol' : 'sin dato';
    if (t === 'en') return e.tipo === 'gas noble' ? 'no tiene' : e.en != null ? e.en.toFixed(1).replace('.', ',') : 'sin dato';
    if (t === 'ea') return e.ea == null ? 'sin dato' : e.ea === 0 ? '≈ 0 (no libera)' : '−' + e.ea + ' kJ/mol';
    if (t === 'metal') return e.tipo;
    if (t === 'valencia') return e.val != null ? String(e.val) : '—';
    return '';
  };
  const where = e => (e.col != null ? 'grupo ' + e.col + (FAMILY_AB[e.col] ? ' (' + FAMILY_AB[e.col] + ')' : '') : e.fam) + ', periodo ' + e.period;
  const CAUSE = {
    radio: { grupo: 'tiene más niveles de energía, así que sus electrones de valencia quedan más lejos del núcleo', periodo: 'tiene más protones en el mismo nivel, que jalan más a los electrones y encogen el átomo' },
    ei: { grupo: 'sus electrones de valencia están más lejos del núcleo y cuesta menos arrancarlos', periodo: 'tiene más protones atrayendo a los electrones del mismo nivel, y cuesta más arrancarlos' },
    ea: { grupo: 'un electrón nuevo queda más lejos del núcleo y lo atrae menos', periodo: 'tiene más protones y le falta menos para completar su nivel, así que acepta electrones con más facilidad' },
    en: { grupo: 'sus electrones están más lejos del núcleo, así que atrae menos a los electrones compartidos', periodo: 'tiene más protones y atrae con más fuerza a los electrones compartidos' },
    metal: { grupo: 'sus electrones de valencia están más lejos y los pierde con más facilidad', periodo: 'tiene más protones que retienen a sus electrones de valencia, y le cuesta más perderlos' }
  };
  function explainPair(t, a, b) {
    // explica por qué a > b en t (según la tendencia)
    const w = WORD[t];
    const sameG = a.col === b.col, sameP = a.period === b.period;
    let txt = '';
    if (sameG) {
      const low = a.period > b.period ? a : b;
      txt = `${a.s} y ${b.s} están en el mismo grupo, el ${a.col} (${FAMILY_AB[a.col]}). ${low.s} está más abajo (periodo ${low.period}): ${CAUSE[t].grupo}. `;
      txt += `En un grupo, ${ART[t]} ${T[t].grupo} hacia abajo.`;
    } else if (sameP) {
      const r = a.col > b.col ? a : b;
      txt = `${a.s} y ${b.s} están en el periodo ${a.period}. ${r.s} está más a la derecha (Z = ${r.z}): ${CAUSE[t].periodo}. `;
      txt += `En un periodo, ${ART[t]} ${T[t].periodo} de izquierda a derecha.`;
    } else {
      const low = a.period > b.period ? a : b, high = low === a ? b : a;
      const lr = a.col < b.col ? a : b;
      txt = `${a.s} (${where(a)}) y ${b.s} (${where(b)}) no están en la misma fila ni columna. `;
      if (trendCmp(t, a, b)) txt += low === lr ? `${low.s} está más abajo y más a la izquierda que ${high.s}: las dos reglas apuntan al mismo lado. ${low.s} gana en radio y carácter metálico; ${high.s} gana en energía de ionización, afinidad y electronegatividad.` : `Las dos reglas apuntan al mismo lado.`;
      else txt += `Las reglas se contradicen (uno está más abajo, el otro más a la izquierda). Bajar varios periodos pesa más que moverse pocas columnas; los datos lo confirman.`;
    }
    return txt;
  }
  function dataLine(t, list) {
    if (t === 'metal') return list.map(e => `${e.s}: ${e.tipo}, EI ${e.ei ?? '—'} kJ/mol`).join(' · ');
    return list.map(e => `${e.s}: ${fmtVal(t, e)}`).join(' · ');
  }
  const PATTERN = {
    radio: 'Radio: crece hacia abajo ↓ y hacia la izquierda ←. El más grande está abajo a la izquierda (Fr, Cs).',
    ei: 'Energía de ionización: crece hacia arriba ↑ y hacia la derecha →. La mayor está arriba a la derecha (He, Ne, F).',
    ea: 'Afinidad electrónica: crece hacia arriba ↑ y hacia la derecha → (sin contar gases nobles). Los halógenos son los que más aceptan electrones.',
    en: 'Electronegatividad: crece hacia arriba ↑ y hacia la derecha →. El flúor (4,0) es el más electronegativo; el cesio (0,7) el menos.',
    metal: 'Carácter metálico: crece hacia abajo ↓ y hacia la izquierda ←. Va al revés que la energía de ionización.',
    valencia: 'Electrones de valencia (grupos A): el número de la familia. Igual en todo el grupo; aumenta de 1 a 8 en el periodo.'
  };

  /* ===== Utilidades ===== */
  let seed = Date.now() % 2147483647;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const shuffle = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const E = s => BY[s];

  // elementos representativos para generar (sin H; hasta el periodo 6)
  const REP = EL.filter(e => e.rep && e.z > 2 && e.period <= 6);
  const REP_HE = EL.filter(e => e.rep && e.period <= 6);

  /* ===== Ejercicios del libro y de clase ===== */
  // tipos: pick (elegir elemento), order (ordenar), dir (aumenta/disminuye/permanece), num (número), mc (opción), tf (verdadero/falso), sphere (esferas)
  const BOOK = [];
  const add = o => { BOOK.push(Object.assign({ src: 'libro' }, o)); };
  const P147 = 'Libro, pág. 147', P148 = 'Libro, pág. 148', P152 = 'Libro, pág. 152', P153 = 'Libro, pág. 153', P287 = 'Libro, pág. 287';

  add({ id: '5.51', ref: P147, topic: 'valencia', type: 'mc', q: '¿Qué indican los números de familia del 1A al 8A acerca de la configuración electrónica de esos elementos?',
    opts: ['El número de electrones de valencia (los de los orbitales s y p del último nivel)', 'El número de niveles de energía que tiene el átomo', 'El número total de electrones del átomo', 'El número de protones del núcleo'], ans: 0,
    exp: 'El número de la familia A dice cuántos electrones de valencia hay. Por ejemplo, la familia 3A tiene 3 (ns²np¹). El número de niveles lo dice el periodo, no la familia.' });
  add({ id: '5.52', ref: P147, topic: 'valencia', type: 'mc', q: '¿En qué se parecen y en qué se diferencian los electrones de valencia de los elementos de una misma familia?',
    opts: ['Tienen el mismo número de electrones de valencia, pero en un nivel de energía distinto', 'Están en el mismo nivel de energía, pero tienen distinto número de electrones de valencia', 'Son iguales en todo: mismo número y mismo nivel', 'No se parecen en nada'], ans: 0,
    exp: 'En una familia todos tienen la misma configuración de valencia (por ejemplo ns² en la 2A), por eso se comportan parecido. Lo que cambia es el nivel n: Be usa 2s², Mg 3s², Ca 4s².' });
  [['a', '2s²', 2], ['b', '3s²3p³', 15], ['c', '4s²3d⁵', 7], ['d', '5s²4d¹⁰5p⁴', 16]].forEach(([l, c, g]) => add({ id: '5.53' + l, ref: P147, topic: 'valencia', type: 'fam', cfg: c, ans: g, q: `Escribe el número de familia (A/B y 1 a 18) del elemento con configuración externa ${c}.` }));
  [['a', '4s²3d¹⁰4p⁵', 17], ['b', '4s¹', 1], ['c', '4s²3d⁸', 10], ['d', '5s²4d¹⁰5p²', 14]].forEach(([l, c, g]) => add({ id: '5.54' + l, ref: P147, topic: 'valencia', type: 'fam', cfg: c, ans: g, q: `Escribe el número de familia (A/B y 1 a 18) del elemento con configuración externa ${c}.` }));
  const VC = ['ns¹', 'ns²', 'ns²np¹', 'ns²np²', 'ns²np³', 'ns²np⁴', 'ns²np⁵', 'ns²np⁶'];
  [['5.55a', 'metales alcalinos', 1], ['5.55b', 'familia 4A (14)', 14], ['5.55c', 'familia 7A (17)', 17], ['5.55d', 'familia 5A (15)', 15],
   ['5.56a', 'halógenos', 17], ['5.56b', 'familia 6A (16)', 16], ['5.56c', 'familia 13', 13], ['5.56d', 'metales alcalinotérreos', 2]].forEach(([id, n, g]) =>
    add({ id, ref: P147, topic: 'valencia', type: 'vcfg', grp: g, q: `Configuración electrónica de valencia de los ${n}:` }));
  [['5.57a', 'el aluminio', 'Al'], ['5.57b', 'la familia 5A (15)', 'N'], ['5.57c', 'el bario', 'Ba'], ['5.57d', 'el F, Cl, Br y I', 'F'],
   ['5.58a', 'el Li, Na, K, Rb y Cs', 'Li'], ['5.58b', 'el Se', 'Se'], ['5.58c', 'el C, Si, Ge, Sn y Pb', 'C'], ['5.58d', 'la familia 8A (18)', 'Ne']].forEach(([id, n, s]) =>
    add({ id, ref: P147, topic: 'valencia', type: 'num', el: s, q: `¿Cuántos electrones de valencia tiene ${n}?` + (id === '5.58d' ? ' (todos menos el helio)' : '') }));

  const pk = (id, ref, t, mode, syms, ans, extra) => add(Object.assign({ id, ref, topic: t, type: 'pick', trend: t, mode, opts: syms, ans }, extra || {}));
  [['a', 'Na', 'Cl', 'Na'], ['b', 'Na', 'Rb', 'Rb'], ['c', 'Na', 'Mg', 'Na'], ['d', 'Rb', 'I', 'Rb']].forEach(([l, x, y, a]) => pk('5.59' + l, P147, 'radio', 'mayor', [x, y], a, { q: `Selecciona el átomo más grande: ${x} o ${y}.` }));
  [['a', 'S', 'Ar', 'S'], ['b', 'S', 'O', 'S'], ['c', 'S', 'K', 'K'], ['d', 'S', 'Mg', 'Mg']].forEach(([l, x, y, a]) => pk('5.60' + l, P147, 'radio', 'mayor', [x, y], a, { q: `Selecciona el átomo más grande: ${x} o ${y}.` }));
  const od = (id, ref, t, dir, syms, ans, extra) => add(Object.assign({ id, ref, topic: t, type: 'order', trend: t, dir, items: syms, ans }, extra || {}));
  [['5.61a', ['Al', 'Si', 'Mg'], ['Mg', 'Al', 'Si']], ['5.61b', ['Cl', 'I', 'Br'], ['I', 'Br', 'Cl']], ['5.61c', ['Sb', 'Sr', 'I'], ['Sr', 'Sb', 'I']], ['5.61d', ['P', 'Si', 'Na'], ['Na', 'Si', 'P']],
   ['5.62a', ['Cl', 'S', 'P'], ['P', 'S', 'Cl']], ['5.62b', ['Ge', 'Si', 'C'], ['Ge', 'Si', 'C']], ['5.62c', ['Ba', 'Ca', 'Sr'], ['Ba', 'Sr', 'Ca']], ['5.62d', ['S', 'O', 'Se'], ['Se', 'S', 'O']]].forEach(([id, it, a]) =>
    od(id, P148, 'radio', 'decreciente', it, a, { q: 'Ordena por tamaño atómico decreciente (del más grande al más pequeño): ' + it.join(', ') + '.' }));
  [['a', 'Br', 'I', 'Br'], ['b', 'Mg', 'Sr', 'Mg'], ['c', 'Si', 'P', 'P'], ['d', 'I', 'Xe', 'Xe']].forEach(([l, x, y, a]) => pk('5.63' + l, P148, 'ei', 'mayor', [x, y], a, { q: `¿Cuál tiene mayor energía de ionización: ${x} o ${y}?` }));
  [['a', 'O', 'Ne', 'Ne'], ['b', 'K', 'Br', 'Br'], ['c', 'Ca', 'Ba', 'Ca'], ['d', 'N', 'Ne', 'Ne']].forEach(([l, x, y, a]) => pk('5.64' + l, P148, 'ei', 'mayor', [x, y], a, { q: `¿Cuál tiene mayor energía de ionización: ${x} o ${y}?` }));
  [['5.65a', ['F', 'Cl', 'Br'], ['Br', 'Cl', 'F']], ['5.65b', ['Na', 'Cl', 'Al'], ['Na', 'Al', 'Cl']], ['5.65c', ['Na', 'K', 'Cs'], ['Cs', 'K', 'Na']], ['5.65d', ['As', 'Ca', 'Br'], ['Ca', 'As', 'Br']],
   ['5.66a', ['O', 'N', 'C'], ['C', 'N', 'O'], 'Ojo: en los datos reales el N (1402) tiene un poco más que el O (1314) porque su subnivel 2p está semilleno. En el examen usa la tendencia general, como aquí.'],
   ['5.66b', ['S', 'P', 'Cl'], ['P', 'S', 'Cl'], 'Ojo: en los datos reales el P (1012) tiene un poco más que el S (1000) porque su subnivel 3p está semilleno. En el examen usa la tendencia general, como aquí.'],
   ['5.66c', ['P', 'As', 'N'], ['As', 'P', 'N']], ['5.66d', ['Al', 'Si', 'P'], ['Al', 'Si', 'P']]].forEach(([id, it, a, note]) =>
    od(id, P148, 'ei', 'creciente', it, a, { q: 'Ordena por energía de ionización creciente (de menor a mayor): ' + it.join(', ') + '.', note }));
  od('5.67', P148, 'metal', 'decreciente', ['Br', 'Ge', 'Ca', 'Ga'], ['Ca', 'Ga', 'Ge', 'Br'], { q: 'Ordena por carácter metálico decreciente (del más metálico al menos): Br, Ge, Ca, Ga.' });
  od('5.68', P148, 'metal', 'creciente', ['Na', 'P', 'Al', 'Ar'], ['Ar', 'P', 'Al', 'Na'], { q: 'Ordena por carácter metálico creciente (del menos metálico al más): Na, P, Al, Ar.' });
  const BL = ['menor · más', 'mayor · menos', 'menor · menos', 'mayor · más'];
  add({ id: '5.69', ref: P148, topic: 'mix', type: 'mc', q: 'Completa: El Sr tiene una ____ energía de ionización y es ____ metálico que el Sb.', opts: BL, ans: 0, chk: ['Sr', 'Sb'],
    exp: 'Sr y Sb están en el periodo 5. El Sr está a la izquierda (grupo 2): tiene menos protones, retiene menos sus electrones, así que tiene MENOR energía de ionización y es MÁS metálico.' });
  add({ id: '5.70', ref: P148, topic: 'mix', type: 'mc', q: 'Completa: El N tiene una ____ energía de ionización y es ____ metálico que el As.', opts: BL, ans: 1, chk: ['N', 'As'],
    exp: 'N y As están en el grupo 15. El N está arriba (periodo 2): sus electrones están más cerca del núcleo, cuesta más arrancarlos, así que tiene MAYOR energía de ionización y es MENOS metálico.' });
  [['a', 'ei', 'La energía de ionización'], ['b', 'radio', 'El tamaño atómico'], ['c', 'metal', 'El carácter metálico'], ['d', 'valencia', 'El número de electrones de valencia']].forEach(([l, t, n]) =>
    add({ id: '5.71' + l, ref: P148, topic: t === 'valencia' ? 'valencia' : t, type: 'dir', trend: t, where: 'grupo', q: `Al descender por la familia 6A (16): ${n} ____.` }));
  [['a', 'ei', 'la energía de ionización'], ['b', 'radio', 'el tamaño atómico'], ['c', 'metal', 'el carácter metálico'], ['d', 'valencia', 'el número de electrones de valencia']].forEach(([l, t, n]) =>
    add({ id: '5.72' + l, ref: P148, topic: t === 'valencia' ? 'valencia' : t, type: 'dir', trend: t, where: 'periodo', q: `De izquierda a derecha a lo largo del periodo 3, ${n} ____.` }));
  const TFP = [['a', 'radio', 'radio atómico'], ['b', 'ei', 'energía de ionización'], ['c', 'z', 'número de protones'], ['d', 'metal', 'carácter metálico'], ['e', 'valencia', 'número de electrones de valencia']];
  TFP.forEach(([l, t, n]) => add({ id: '5.73' + l, ref: P148, topic: t === 'z' ? 'mix' : t, type: 'tf', trend: t, a: 'N', b: 'Li', q: `Un átomo de N comparado con un átomo de Li tiene mayor ${n}.` }));
  TFP.forEach(([l, t, n]) => add({ id: '5.74' + l, ref: P148, topic: t === 'z' ? 'mix' : t, type: 'tf', trend: t, a: 'C', b: 'Sn', q: `Un átomo de C comparado con un átomo de Sn tiene mayor ${n}.` }));

  // esferas (tamaños relativos dibujados como en el libro)
  const SPH83 = [['A', .62], ['B', .9], ['C', .74], ['D', .44]], SPH84 = [['A', .52], ['B', .92], ['C', .4], ['D', .7]];
  [['Li', 'D'], ['Na', 'A'], ['K', 'C'], ['Rb', 'B']].forEach(([s, a], i) => add({ id: '5.83' + 'abcd'[i], ref: P152, topic: 'radio', type: 'sphere', spheres: SPH83, set: ['Li', 'Na', 'K', 'Rb'], el: s, ans: a, color: 'blue',
    q: `Empareja las esferas A–D con los átomos de Li, Na, K y Rb. ¿Qué esfera es el ${s}?` }));
  [['K', 'B'], ['Ge', 'A'], ['Ca', 'D'], ['Kr', 'C']].forEach(([s, a], i) => add({ id: '5.84' + 'abcd'[i], ref: P152, topic: 'radio', type: 'sphere', spheres: SPH84, set: ['K', 'Ge', 'Ca', 'Kr'], el: s, ans: a, color: 'red',
    q: `Empareja las esferas A–D con los átomos de K, Ge, Ca y Kr. ¿Qué esfera es el ${s}?` }));

  // identificar un elemento
  const idc = (id, ref, topic, q, opts, ans, check, exp) => add({ id, ref, topic, type: 'pick', opts, ans, q, check, exp });
  idc('5.99a', P153, 'valencia', 'Nombra el elemento: 1s²2s²2p⁶3s²3p³', ['P', 'S', 'Si', 'N'], 'P', { cfg: '1s²2s²2p⁶3s²3p³' }, 'Suma los electrones: 2+2+6+2+3 = 15 → Z = 15, fósforo. Termina en 3p³: periodo 3, familia 5A.');
  idc('5.99b', P153, 'radio', 'Nombra el metal alcalino con el tamaño atómico más pequeño.', ['Li', 'Na', 'K', 'Cs'], 'Li', { sup: ['radio', 'menor', ['Li', 'Na', 'K', 'Rb', 'Cs']] }, 'En el grupo 1 el radio aumenta hacia abajo, así que el más pequeño es el de arriba: el litio (el H no es un metal alcalino).');
  idc('5.99c', P153, 'valencia', 'Nombra el elemento: [Kr]5s²4d¹⁰', ['Cd', 'Zn', 'Sn', 'Pd'], 'Cd', { cfg: '[Kr]5s²4d¹⁰' }, 'Después del Kr (36) hay 2 + 10 = 12 electrones → Z = 48, cadmio. Periodo 5, termina el bloque d (grupo 12).');
  idc('5.99d', P153, 'ei', 'Nombra el elemento de la familia 5A (15) con la mayor energía de ionización.', ['N', 'P', 'As', 'Bi'], 'N', { sup: ['ei', 'mayor', ['N', 'P', 'As', 'Sb', 'Bi']] }, 'En un grupo la energía de ionización disminuye hacia abajo, así que la mayor es la del de arriba: el nitrógeno.');
  idc('5.99e', P153, 'radio', 'Nombra el elemento del periodo 3 con el mayor radio atómico.', ['Na', 'Cl', 'Ar', 'Mg'], 'Na', { sup: ['radio', 'mayor', ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar']] }, 'En un periodo el radio disminuye hacia la derecha, así que el más grande es el primero: el sodio.');
  idc('5.100a', P153, 'valencia', 'Nombra el elemento: 1s²2s²2p⁶3s²3p⁶4s¹3d⁵', ['Cr', 'Mn', 'V', 'Fe'], 'Cr', { cfg: '1s²2s²2p⁶3s²3p⁶4s¹3d⁵' }, 'Suma: 18 + 1 + 5 = 24 → cromo. El Cr es una excepción: pasa un electrón del 4s al 3d para quedar con 3d⁵ (semilleno, más estable).');
  idc('5.100b', P153, 'valencia', 'Nombra el elemento: [Xe]6s²4f¹⁴5d¹⁰6p⁵', ['At', 'I', 'Rn', 'Po'], 'At', { cfg: '[Xe]6s²4f¹⁴5d¹⁰6p⁵' }, 'Después del Xe (54): 2 + 14 + 10 + 5 = 31 → Z = 85, astato. Termina en 6p⁵: halógeno del periodo 6.');
  idc('5.100c', P153, 'ei', 'Nombra el halógeno con la mayor energía de ionización.', ['F', 'Cl', 'Br', 'I'], 'F', { sup: ['ei', 'mayor', ['F', 'Cl', 'Br', 'I']] }, 'En el grupo 17 la energía de ionización disminuye hacia abajo: la mayor es la del flúor, el de arriba.');
  idc('5.100d', P153, 'ei', 'Nombra el elemento de la familia 2A (2) con la menor energía de ionización.', ['Be', 'Mg', 'Ba', 'Ra'], 'Ra', { sup: ['ei', 'menor', ['Be', 'Mg', 'Ca', 'Sr', 'Ba', 'Ra']] }, 'En un grupo la energía de ionización disminuye hacia abajo: la menor es la del último, el radio (Ra).');
  idc('5.100e', P153, 'radio', 'Nombra el elemento del periodo 4 con el tamaño atómico más pequeño.', ['K', 'Ca', 'Br', 'Kr'], 'Kr', { sup: ['radio', 'menor', ['K', 'Ca', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr']] }, 'En un periodo el radio disminuye hacia la derecha: el más pequeño es el último, el kriptón.');
  add({ id: '5.101', ref: P153, topic: 'ei', type: 'mc', q: '¿Por qué la energía de ionización del Ca es mayor que la del K pero menor que la del Mg?',
    opts: ['El Ca tiene más protones que el K en el mismo nivel (los atrae más), pero sus electrones de valencia están en un nivel más alejado que los del Mg', 'El Ca tiene más niveles que el K y menos protones que el Mg', 'El Ca tiene más electrones de valencia que el K y que el Mg', 'El Ca es un no metal y el K y el Mg son metales'], ans: 0,
    exp: 'Ca y K están en el periodo 4: el Ca, más a la derecha, tiene un protón más y retiene mejor sus electrones. Ca y Mg están en el grupo 2: el Ca está más abajo, sus electrones de valencia (4s) están más lejos que los del Mg (3s) y cuesta menos arrancarlos.' });
  add({ id: '5.102', ref: P153, topic: 'ei', type: 'mc', q: '¿Por qué la energía de ionización del Br es menor que la del Cl pero mayor que la del Se?',
    opts: ['Los electrones de valencia del Br están en un nivel más alejado que los del Cl, pero el Br tiene más protones que el Se en el mismo nivel', 'El Br tiene menos protones que el Cl y que el Se', 'El Br tiene más electrones de valencia que el Cl', 'El Br es un metal'], ans: 0,
    exp: 'Br y Cl están en el grupo 17: el Br está más abajo (nivel 4), sus electrones están más lejos y cuesta menos arrancarlos. Br y Se están en el periodo 4: el Br, más a la derecha, tiene un protón más y los retiene con más fuerza.' });
  [['a', 'As', 'Sb', 'Sb'], ['b', 'Sn', 'Sb', 'Sn'], ['c', 'Cl', 'P', 'P'], ['d', 'O', 'P', 'P']].forEach(([l, x, y, a]) => pk('5.103' + l, P153, 'metal', 'mayor', [x, y], a, { q: `Selecciona el elemento más metálico: ${x} o ${y}.` }));
  [['a', 'Sn', 'As', 'Sn'], ['b', 'Cl', 'I', 'I'], ['c', 'Ca', 'Ba', 'Ba'], ['d', 'Ba', 'Hg', 'Ba']].forEach(([l, x, y, a]) => pk('5.104' + l, P153, 'metal', 'mayor', [x, y], a, { q: `Selecciona el elemento más metálico: ${x} o ${y}.` }));
  const S105 = ['Na', 'P', 'Cl', 'F'];
  idc('5.105a', P153, 'metal', 'De Na, P, Cl y F, ¿cuál es un metal?', S105, 'Na', { tipo: 'metal' }, 'El sodio está a la izquierda (grupo 1): es un metal. P, Cl y F son no metales.');
  idc('5.105b', P153, 'valencia', 'De Na, P, Cl y F, ¿cuál está en la familia 5A (15)?', S105, 'P', { grp: 15 }, 'El fósforo está en la familia 5A (15): tiene 5 electrones de valencia (3s²3p³).');
  idc('5.105c', P153, 'ei', 'De Na, P, Cl y F, ¿cuál tiene la mayor energía de ionización?', S105, 'F', { sup: ['ei', 'mayor', S105] }, 'La energía de ionización crece hacia arriba y a la derecha. El flúor está arriba a la derecha (periodo 2, grupo 17).');
  idc('5.105d', P153, 'ei', 'De Na, P, Cl y F, ¿cuál pierde un electrón más fácilmente?', S105, 'Na', { sup: ['ei', 'menor', S105] }, 'Perder un electrón fácil = menor energía de ionización. El sodio está abajo y a la izquierda de los demás.');
  idc('5.105e', P153, 'valencia', 'De Na, P, Cl y F, ¿cuál está en la familia 7A (17), periodo 3?', S105, 'Cl', { grp: 17, per: 3 }, 'El cloro: grupo 17 (halógenos) y periodo 3 (3s²3p⁵).');
  const S106 = ['K', 'Ca', 'Br', 'Kr'];
  idc('5.106a', P153, 'valencia', 'De K, Ca, Br y Kr, ¿cuál es un halógeno?', S106, 'Br', { grp: 17 }, 'Los halógenos son la familia 7A (17). El bromo está ahí.');
  idc('5.106b', P153, 'radio', 'De K, Ca, Br y Kr, ¿cuál tiene el tamaño atómico más pequeño?', S106, 'Kr', { sup: ['radio', 'menor', S106] }, 'Los cuatro están en el periodo 4. El radio disminuye hacia la derecha: el más pequeño es el kriptón, el último.');
  idc('5.106c', P153, 'ei', 'De K, Ca, Br y Kr, ¿cuál tiene la energía de ionización más baja?', S106, 'K', { sup: ['ei', 'menor', S106] }, 'En el periodo 4 la energía de ionización aumenta hacia la derecha: la más baja es la del potasio, el primero.');
  idc('5.106d', P153, 'ei', 'De K, Ca, Br y Kr, ¿cuál requiere la mayor cantidad de energía para retirar un electrón?', S106, 'Kr', { sup: ['ei', 'mayor', S106] }, 'Más energía para retirar un electrón = mayor energía de ionización. El kriptón (gas noble, configuración estable) es el último del periodo.');
  idc('5.106e', P153, 'valencia', 'De K, Ca, Br y Kr, ¿cuál está en la familia 2A (2), periodo 4?', S106, 'Ca', { grp: 2, per: 4 }, 'El calcio: familia 2A y periodo 4 ([Ar]4s²).');

  const XYZ = (id, cfgs, syms, topic, q, mode, ans, exp) => add({ id, ref: P153, topic, type: 'xyz', cfgs, syms, q, mode, ans, exp });
  const C107 = ['[Ar]4s²', '[Ne]3s²3p⁴', '[Ar]4s²3d¹⁰4p⁴'], S107 = ['Ca', 'S', 'Se'];
  const C108 = ['[Ar]4s²3d⁵', '[Ar]4s²3d¹⁰4p¹', '[Ar]4s²3d¹⁰4p⁶'], S108 = ['Mn', 'Ga', 'Kr'];
  ['X', 'Y', 'Z'].forEach((L, i) => {
    const tipo = s => BY[s].tipo === 'gas noble' ? 'no metal' : BY[s].tipo;
    add({ id: '5.107a' + L, ref: P153, topic: 'metal', type: 'mc', cfgs: C107, q: `Con X = [Ar]4s², Y = [Ne]3s²3p⁴, Z = [Ar]4s²3d¹⁰4p⁴: ¿${L} es metal, no metal o metaloide?`, opts: ['metal', 'no metal', 'metaloide'], ans: ['metal', 'no metal', 'metaloide'].indexOf(tipo(S107[i])),
      exp: `${L} = ${C107[i]} es el ${BY[S107[i]].name} (${S107[i]}), grupo ${BY[S107[i]].group}: ${tipo(S107[i])}.`, chkTipo: S107[i] });
    add({ id: '5.108a' + L, ref: P153, topic: 'metal', type: 'mc', cfgs: C108, q: `Con X = [Ar]4s²3d⁵, Y = [Ar]4s²3d¹⁰4p¹, Z = [Ar]4s²3d¹⁰4p⁶: ¿${L} es metal, no metal o metaloide?`, opts: ['metal', 'no metal', 'metaloide'], ans: ['metal', 'no metal', 'metaloide'].indexOf(tipo(S108[i])),
      exp: `${L} = ${C108[i]} es el ${BY[S108[i]].name} (${S108[i]}): ${tipo(S108[i])}${S108[i] === 'Kr' ? ' (gas noble)' : ''}.`, chkTipo: S108[i] });
  });
  XYZ('5.107b', C107, S107, 'radio', '¿Qué elemento tiene el mayor tamaño atómico?', ['radio', 'mayor'], 'X', 'X es Ca (periodo 4, grupo 2), Y es S (periodo 3, grupo 16) y Z es Se (periodo 4, grupo 16). El Ca está abajo a la izquierda: es el más grande.');
  XYZ('5.107c', C107, S107, 'ei', '¿Qué elemento tiene la mayor energía de ionización?', ['ei', 'mayor'], 'Y', 'Y es el S: está arriba a la derecha de los tres (periodo 3, grupo 16). El Se está debajo del S y el Ca está a la izquierda.');
  XYZ('5.107d', C107, S107, 'radio', '¿Qué elemento tiene el tamaño atómico más pequeño?', ['radio', 'menor'], 'Y', 'Y es el S: está más arriba que el Se (mismo grupo) y más a la derecha que el Ca.');
  XYZ('5.108b', C108, S108, 'radio', '¿Qué elemento tiene el radio atómico más pequeño?', ['radio', 'menor'], 'Z', 'Los tres están en el periodo 4: X es Mn (grupo 7), Y es Ga (13) y Z es Kr (18). El radio disminuye hacia la derecha: el Kr es el más pequeño.');
  XYZ('5.108c', C108, S108, 'ei', '¿Qué elemento tiene la mayor energía de ionización?', ['ei', 'mayor'], 'Z', 'En el periodo 4 la energía de ionización aumenta hacia la derecha: la mayor es la del Kr (Z), un gas noble.');
  XYZ('5.108d', C108, S108, 'valencia', '¿Qué elemento tiene un subnivel semilleno?', null, 'X', 'Semilleno = la mitad de su capacidad. El 3d⁵ de X (Mn) tiene 5 de 10 electrones. Y termina en 4p¹ y Z en 4p⁶ (lleno).');

  od('5.113a', P153, 'radio', 'creciente', ['F', 'S', 'Cl'], ['F', 'Cl', 'S'], { q: 'Compara F, S y Cl: ordénalos por radio atómico creciente (del más pequeño al más grande).' });
  od('5.113b', P153, 'ei', 'creciente', ['F', 'S', 'Cl'], ['S', 'Cl', 'F'], { q: 'Compara F, S y Cl: ordénalos por energía de ionización creciente (de menor a mayor).' });
  od('5.114a', P153, 'radio', 'creciente', ['K', 'Mg', 'Ca'], ['Mg', 'Ca', 'K'], { q: 'Compara K, Mg y Ca: ordénalos por radio atómico creciente (del más pequeño al más grande).' });
  od('5.114b', P153, 'ei', 'creciente', ['K', 'Mg', 'Ca'], ['K', 'Ca', 'Mg'], { q: 'Compara K, Mg y Ca: ordénalos por energía de ionización creciente (de menor a mayor).' });
  idc('5.115a', P153, 'radio', 'Símbolo del elemento con el radio atómico más pequeño de la familia 6A (16).', ['O', 'S', 'Se', 'Te'], 'O', { sup: ['radio', 'menor', ['O', 'S', 'Se', 'Te', 'Po']] }, 'En un grupo el radio aumenta hacia abajo: el más pequeño es el de arriba, el oxígeno.');
  idc('5.115b', P153, 'radio', 'Símbolo del elemento con el radio atómico más pequeño del periodo 3.', ['Na', 'Cl', 'Ar', 'S'], 'Ar', { sup: ['radio', 'menor', ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar']] }, 'En un periodo el radio disminuye hacia la derecha: el más pequeño es el último, el argón.');
  idc('5.115c', P153, 'ei', 'Símbolo del elemento con la mayor energía de ionización de la familia 3A (13).', ['B', 'Al', 'Ga', 'In'], 'B', { sup: ['ei', 'mayor', ['B', 'Al', 'Ga', 'In', 'Tl']] }, 'En un grupo la energía de ionización disminuye hacia abajo: la mayor es la del boro, el de arriba.');
  idc('5.115d', P153, 'ei', 'Símbolo del elemento con la energía de ionización más baja del periodo 3.', ['Na', 'Mg', 'Cl', 'Ar'], 'Na', { sup: ['ei', 'menor', ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar']] }, 'En un periodo la energía de ionización aumenta hacia la derecha: la más baja es la del sodio, el primero.');
  idc('5.115e', P153, 'valencia', 'Símbolo del elemento con la configuración abreviada [Kr]5s²4d⁶.', ['Ru', 'Fe', 'Rh', 'Tc'], 'Ru', { cfg: '[Kr]5s²4d⁶', aufbau: true }, 'Después del Kr (36): 2 + 6 = 8 → Z = 44, rutenio (periodo 5, grupo 8).');
  idc('5.116a', P153, 'radio', 'Símbolo del elemento con el mayor tamaño atómico del periodo 5.', ['Rb', 'Sr', 'I', 'Xe'], 'Rb', { sup: ['radio', 'mayor', ['Rb', 'Sr', 'In', 'Sn', 'Sb', 'Te', 'I', 'Xe']] }, 'En un periodo el radio disminuye hacia la derecha: el más grande es el primero, el rubidio.');
  idc('5.116b', P153, 'radio', 'Símbolo del elemento con el mayor tamaño atómico de la familia 2A (2).', ['Be', 'Mg', 'Ba', 'Ra'], 'Ra', { sup: ['radio', 'mayor', ['Be', 'Mg', 'Ca', 'Sr', 'Ba', 'Ra']] }, 'En un grupo el radio aumenta hacia abajo: el más grande es el último, el radio (Ra).');
  idc('5.116c', P153, 'ei', 'Símbolo del elemento con la mayor energía de ionización de la familia 8A (18).', ['He', 'Ne', 'Ar', 'Xe'], 'He', { sup: ['ei', 'mayor', ['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn']] }, 'En un grupo la energía de ionización disminuye hacia abajo: la mayor es la del helio. Es la más alta de toda la tabla.');
  idc('5.116d', P153, 'ei', 'Símbolo del elemento con la energía de ionización más baja del periodo 2.', ['Li', 'Be', 'F', 'Ne'], 'Li', { sup: ['ei', 'menor', ['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne']] }, 'En un periodo la energía de ionización aumenta hacia la derecha: la más baja es la del litio, el primero.');
  idc('5.116e', P153, 'valencia', 'Símbolo del elemento con la configuración abreviada [Kr]5s²4d¹⁰5p².', ['Sn', 'Ge', 'Pb', 'Sb'], 'Sn', { cfg: '[Kr]5s²4d¹⁰5p²' }, 'Después del Kr (36): 2 + 10 + 2 = 14 → Z = 50, estaño (periodo 5, familia 4A).');

  const ENd = (id, a, b) => add({ id, ref: P287, topic: 'en', type: 'dir2', trend: 'en', from: a, to: b, q: `Describe la tendencia de la electronegatividad de ${a} a ${b}.` });
  ENd('10.23a', 'B', 'F'); ENd('10.23b', 'Mg', 'Ba'); ENd('10.23c', 'F', 'I'); ENd('10.24a', 'Al', 'Cl'); ENd('10.24b', 'Br', 'K'); ENd('10.24c', 'Li', 'Cs');
  [['10.27a', ['Li', 'Na', 'K'], ['K', 'Na', 'Li']], ['10.27b', ['Na', 'Cl', 'P'], ['Na', 'P', 'Cl']], ['10.27c', ['Se', 'Ca', 'O'], ['Ca', 'Se', 'O']],
   ['10.28a', ['Cl', 'F', 'Br'], ['Br', 'Cl', 'F']], ['10.28b', ['B', 'O', 'N'], ['B', 'N', 'O']], ['10.28c', ['Mg', 'F', 'S'], ['Mg', 'S', 'F']]].forEach(([id, it, a]) =>
    od(id, P287, 'en', 'creciente', it, a, { q: 'Ordena en orden ascendente de electronegatividad (de menor a mayor): ' + it.join(', ') + '.' }));

  // Ejemplos de clase (PPT y hoja de afinidad electrónica)
  const PPT = 'Ejemplo de clase (PPT)', DOC = 'Hoja de afinidad electrónica';
  const ce = (id, ref, t, mode, x, y, a, extra) => add(Object.assign({ id, ref, src: 'clase', topic: t, type: 'pick', trend: t, mode, opts: [x, y], ans: a,
    q: `${mode === 'mayor' ? 'Mayor' : 'Menor'} ${WORD[t]}: ${BY[x].name} o ${BY[y].name}.` }, extra || {}));
  ce('c-r1', PPT, 'radio', 'mayor', 'Na', 'Cl', 'Na'); ce('c-r2', PPT, 'radio', 'mayor', 'O', 'S', 'S'); ce('c-r3', PPT, 'radio', 'mayor', 'Li', 'Ba', 'Ba');
  ce('c-r4', PPT, 'radio', 'menor', 'Be', 'Sr', 'Be');
  add({ id: 'c-r5', ref: PPT, src: 'clase', topic: 'radio', type: 'pick', trend: 'radio', mode: 'menor', opts: ['K', 'Se', 'Ga'], ans: 'Se', q: 'Menor radio atómico: potasio, selenio o galio.' });
  ce('c-i1', PPT, 'ei', 'menor', 'Be', 'Ba', 'Ba'); ce('c-i2', PPT, 'ei', 'menor', 'Pb', 'Bi', 'Pb'); ce('c-i3', PPT, 'ei', 'mayor', 'N', 'Sb', 'N'); ce('c-i4', PPT, 'ei', 'mayor', 'N', 'F', 'F');
  ce('c-m1', PPT, 'metal', 'mayor', 'Al', 'Tl', 'Tl'); ce('c-m2', PPT, 'metal', 'mayor', 'Cs', 'Bi', 'Cs'); ce('c-m3', PPT, 'metal', 'menor', 'K', 'Zn', 'Zn');
  ce('c-m4', PPT, 'metal', 'menor', 'Ni', 'Pt', 'Ni', { note: 'En los metales de transición la regla no siempre se cumple con los datos, pero en clase se usa la tendencia del grupo: hacia abajo, más metálico.' });
  ce('c-e1', PPT, 'en', 'mayor', 'S', 'Al', 'S'); ce('c-e2', PPT, 'en', 'mayor', 'Sn', 'C', 'C'); ce('c-e3', PPT, 'en', 'menor', 'P', 'Bi', 'Bi'); ce('c-e4', PPT, 'en', 'menor', 'O', 'C', 'C');
  ce('c-a1', PPT, 'ea', 'mayor', 'In', 'I', 'I'); ce('c-a2', PPT, 'ea', 'mayor', 'F', 'Br', 'F'); ce('c-a3', PPT, 'ea', 'menor', 'Se', 'Te', 'Te'); ce('c-a4', PPT, 'ea', 'menor', 'Mg', 'Cl', 'Mg');
  ce('c-a5', DOC, 'ea', 'mayor', 'Na', 'Cl', 'Cl'); ce('c-a6', DOC, 'ea', 'mayor', 'Br', 'I', 'Br'); ce('c-a7', DOC, 'ea', 'menor', 'Mg', 'S', 'Mg');
  ce('c-a8', DOC, 'ea', 'menor', 'F', 'Cl', 'F', { exc: true, exp: 'Es la excepción de tu hoja: el flúor es muy pequeño. El electrón nuevo entra en el 2p, un espacio reducido donde ya hay muchos electrones, y la repulsión hace que libere menos energía (−328 kJ/mol). El cloro es más grande: el electrón entra en el 3p, más espacioso, y libera más (−349 kJ/mol). Por eso el F tiene MENOR afinidad que el Cl.' });

  /* ===== Comprobación y armado de cada pregunta ===== */
  const FAM_OPTS = g => { const s = new Set([g]); const pool = [1, 2, 3, 7, 8, 10, 12, 13, 14, 15, 16, 17, 18]; while (s.size < 4) s.add(pick(pool)); return shuffle([...s]); };
  function famOfCfg(c) {
    const m = [...c.matchAll(/(\d)([spdf])([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g)].map(x => [x[2], +x[3].split('').map(ch => Object.keys(SUP).find(k => SUP[k] === ch)).join('')]);
    const p = m.find(x => x[0] === 'p'), d = m.find(x => x[0] === 'd'), s = m.find(x => x[0] === 's');
    if (p) return 12 + p[1];
    if (d) return 2 + d[1];
    return s ? s[1] : null;
  }
  function solve(q) {
    // devuelve la respuesta que calcula el motor (para comprobar la clave)
    switch (q.type) {
      case 'pick':
        if (q.trend) {
          if (q.exc) { const [a, b] = q.opts.map(E); const hi = val(q.trend, a) > val(q.trend, b) ? a : b; return (q.mode === 'mayor' ? hi : (hi === a ? b : a)).s; }
          return winner(q.trend, q.opts.map(E), q.mode).e.s;
        }
        if (q.check.cfg) return EL.find(e => config(e.z, { short: q.check.cfg.startsWith('['), real: !q.check.aufbau }) === q.check.cfg)?.s;
        if (q.check.sup) { const [t, m, set] = q.check.sup; const w = winner(t, set.map(E), m).e.s; return q.opts.includes(w) ? w : '¿' + w + '?'; }
        if (q.check.tipo) return q.opts.find(s => E(s).tipo === q.check.tipo);
        if (q.check.grp) return q.opts.find(s => E(s).group === q.check.grp && (!q.check.per || E(s).period === q.check.per));
        return null;
      case 'order': return ordered(q.trend, q.items.map(E), q.dir).map(e => e.s);
      case 'fam': return famOfCfg(q.cfg);
      case 'vcfg': return VC[(q.grp <= 2 ? q.grp : q.grp - 10) - 1];
      case 'num': return E(q.el).val;
      case 'dir': return dirIn(q.trend, q.where);
      case 'dir2': { const c = trendCmp(q.trend, E(q.to), E(q.from)); return c > 0 ? 'aumenta' : c < 0 ? 'disminuye' : '?'; }
      case 'tf': {
        const a = E(q.a), b = E(q.b);
        if (q.trend === 'z') return a.z > b.z;
        if (q.trend === 'valencia') return a.val > b.val;
        return trendCmp(q.trend, a, b) > 0;
      }
      case 'sphere': { const set = ordered('radio', q.set.map(E), 'creciente').map(e => e.s); const sizes = q.spheres.slice().sort((x, y) => x[1] - y[1]).map(x => x[0]); return sizes[set.indexOf(q.el)]; }
      case 'xyz': {
        const ids = q.cfgs.map(c => EL.find(e => config(e.z) === c)?.s);
        if (!q.mode) return 'XYZ'[q.cfgs.findIndex(c => /d⁵$/.test(c))];
        const w = winner(q.mode[0], ids.map(E), q.mode[1]).e.s; return 'XYZ'[ids.indexOf(w)];
      }
      case 'mc':
        if (q.chk) { const [a, b] = q.chk.map(E); const ei = trendCmp('ei', a, b), m = trendCmp('metal', a, b); return BL.indexOf((ei < 0 ? 'menor' : 'mayor') + ' · ' + (m > 0 ? 'más' : 'menos')); }
        if (q.chkTipo) { const t = E(q.chkTipo).tipo === 'gas noble' ? 'no metal' : E(q.chkTipo).tipo; return q.opts.indexOf(t); }
        return q.ans;
    }
  }
  const keyOf = q => {
    switch (q.type) {
      case 'vcfg': return VC[(q.grp <= 2 ? q.grp : q.grp - 10) - 1];
      case 'num': return E(q.el).val;
      case 'dir': case 'dir2': case 'tf': return solve(q);
      default: return q.ans;
    }
  };

  // Construye la pregunta lista para mostrar: {kind, prompt, choices, answer, explain, pattern, hint}
  function build(q) {
    const r = { raw: q, id: q.id, ref: q.ref, src: q.src || 'gen', topic: q.topic, prompt: q.q, note: q.note || null, cfgs: q.cfgs || null };
    const t = q.trend;
    if (q.type === 'pick') {
      r.kind = 'pick'; r.choices = shuffle(q.opts); r.answer = q.ans;
      if (q.exp) r.explain = q.exp;
      else if (t) {
        const els = q.opts.map(E), w = E(q.ans);
        const others = els.filter(e => e !== w);
        const bigger = q.mode === 'mayor' ? w : others[0];
        const smaller = q.mode === 'mayor' ? others[0] : w;
        r.explain = els.length === 2 ? explainPair(t, bigger, smaller) : explainSet(t, els, q.mode);
        r.data = dataLine(t, els);
      }
      r.pattern = t ? PATTERN[t] : null;
      r.hint = t ? hintFor(t, q.opts.map(E)) : 'Ubica cada opción en la tabla: periodo (fila) y grupo (columna).';
      r.hideZ = !!(q.check && q.check.cfg);
    } else if (q.type === 'order') {
      r.kind = 'order'; r.choices = shuffle(q.items); r.answer = q.ans;
      r.explain = explainSet(t, q.items.map(E), q.dir); r.data = dataLine(t, q.ans.map(E)); r.pattern = PATTERN[t]; r.hint = hintFor(t, q.items.map(E));
      r.dirLabel = q.dir === 'creciente' ? 'de menor a mayor' : 'de mayor a menor';
    } else if (q.type === 'fam') {
      r.kind = 'mc'; const g = q.ans; const opts = FAM_OPTS(g); r.choices = opts.map(famLabel); r.answer = famLabel(g);
      r.explain = famExplain(q.cfg, g); r.pattern = 'Termina en p: familia = 12 + electrones p (A). Termina en d: familia = 2 + electrones d (B). Solo s: familia = electrones s.';
      r.hint = 'Mira el último subnivel que se está llenando y cuenta sus electrones.';
    } else if (q.type === 'vcfg') {
      r.kind = 'mc'; const a = VC[(q.grp <= 2 ? q.grp : q.grp - 10) - 1];
      const s = new Set([a]); while (s.size < 4) s.add(pick(VC)); r.choices = shuffle([...s]); r.answer = a;
      const nv = q.grp <= 2 ? q.grp : q.grp - 10;
      r.explain = `La familia ${famLabel(q.grp)} tiene ${nv} electrón${nv > 1 ? 'es' : ''} de valencia: ${a}. La n es el número del periodo (por ejemplo, en el periodo 3 sería ${a.replace(/n/g, '3')}).`;
      r.pattern = PATTERN.valencia; r.hint = 'El número de la familia A = electrones de valencia. Los 2 primeros van en s, el resto en p.';
    } else if (q.type === 'num') {
      r.kind = 'num'; r.choices = [1, 2, 3, 4, 5, 6, 7, 8].map(String); r.answer = String(E(q.el).val);
      const e = E(q.el); r.explain = `Está en la familia ${famLabel(e.group)}: ${e.val} electrones de valencia (${VC[e.val - 1]}).` + (q.id === '5.58d' ? ' El helio es la excepción: tiene 2 (1s²).' : '');
      r.pattern = PATTERN.valencia; r.hint = 'Busca la familia A del elemento: ese número es la respuesta.';
    } else if (q.type === 'dir' || q.type === 'dir2') {
      r.kind = 'mc'; r.choices = ['aumenta', 'disminuye', 'permanece igual']; const a = solve(q); r.answer = a === 'permanece' ? 'permanece igual' : a;
      if (q.type === 'dir') r.explain = dirExplain(t, q.where);
      else { const a1 = E(q.from), b1 = E(q.to); r.explain = (a1.col === b1.col ? `${a1.s} y ${b1.s} están en el mismo grupo; ${b1.period > a1.period ? 'se baja' : 'se sube'} por el grupo. ` : a1.period === b1.period ? `${a1.s} y ${b1.s} están en el periodo ${a1.period}; se va hacia la ${b1.col > a1.col ? 'derecha' : 'izquierda'}. ` : '') + `Electronegatividad: ${a1.s} ${fmtVal('en', a1)} → ${b1.s} ${fmtVal('en', b1)}, ${r.answer}.`; }
      r.pattern = PATTERN[t]; r.hint = q.where === 'grupo' ? 'Al bajar por un grupo se agregan niveles de energía.' : 'En un periodo se agregan protones al mismo nivel.';
    } else if (q.type === 'tf') {
      r.kind = 'mc'; r.choices = ['Verdadero', 'Falso']; const v = solve(q); r.answer = v ? 'Verdadero' : 'Falso';
      const a = E(q.a), b = E(q.b);
      if (t === 'z') r.explain = `${a.s} tiene ${a.z} protones y ${b.s} tiene ${b.z}. ${v ? 'Es verdadero' : 'Es falso'}.`;
      else if (t === 'valencia') r.explain = `${a.s} tiene ${a.val} electrones de valencia y ${b.s} tiene ${b.val}. ${a.val === b.val ? 'Son iguales (misma familia), así que es falso.' : v ? 'Es verdadero.' : 'Es falso.'}`;
      else r.explain = (v ? explainPair(t, a, b) : explainPair(t, b, a)) + ` Por eso es ${v ? 'verdadero' : 'falso'}.`;
      r.data = t !== 'z' && t !== 'valencia' ? dataLine(t, [a, b]) : null; r.pattern = PATTERN[t] || null;
      r.hint = `Ubica ${a.s} (${where(a)}) y ${b.s} (${where(b)}).`;
    } else if (q.type === 'sphere') {
      r.kind = 'sphere'; r.spheres = q.spheres; r.color = q.color; r.choices = ['A', 'B', 'C', 'D']; r.answer = q.ans;
      const ord = ordered('radio', q.set.map(E), 'creciente');
      r.explain = `Del más pequeño al más grande: ${ord.map(e => e.s).join(' < ')}. ` + (ord.every(e => e.group === ord[0].group) ? 'Están en el mismo grupo y el radio aumenta hacia abajo.' : 'Están en el periodo 4: el radio disminuye hacia la derecha (K es el más grande y Kr el más pequeño).') +
        ` Las esferas de menor a mayor son ${q.spheres.slice().sort((x, y) => x[1] - y[1]).map(x => x[0]).join(' < ')}, así que el ${q.el} es la ${q.ans}.`;
      r.pattern = PATTERN.radio; r.hint = 'Primero ordena los cuatro átomos por tamaño; después ordena las esferas.';
    } else if (q.type === 'xyz') {
      r.kind = 'mc'; r.choices = ['X', 'Y', 'Z']; r.answer = q.ans; r.explain = q.exp; r.pattern = q.mode ? PATTERN[q.mode[0]] : null;
      r.hint = 'Identifica cada elemento: cuenta los electrones después del gas noble.';
    } else if (q.type === 'mc') {
      r.kind = 'mc'; const opts = q.opts.map((o, i) => [o, i]); const sh = q.cfgs ? opts : shuffle(opts);
      r.choices = sh.map(x => x[0]); r.answer = q.opts[q.ans]; r.explain = q.exp; r.pattern = null; r.hint = q.cfgs ? 'Identifica el elemento por su configuración y ubícalo en la tabla.' : 'Piensa en las dos causas: protones (en un periodo) y niveles de energía (en un grupo).';
    }
    return r;
  }
  function hintFor(t, els) {
    return els.map(e => `${e.s}: ${where(e)}`).join(' · ') + '. ' + (t === 'radio' || t === 'metal' ? 'Este crece hacia abajo y a la izquierda.' : 'Este crece hacia arriba y a la derecha.');
  }
  function explainSet(t, els, mode) {
    const sameG = els.every(e => e.col === els[0].col), sameP = els.every(e => e.period === els[0].period);
    const w = WORD[t];
    let s = '';
    if (sameG) s = `Todos están en el grupo ${els[0].col}${GROUP_NAME[els[0].col] ? ' (' + GROUP_NAME[els[0].col] + ')' : ''}. Ordénalos por periodo: ${els.slice().sort((a, b) => a.period - b.period).map(e => e.s + ' (' + e.period + ')').join(', ')}. Hacia abajo, ${ART[t]} ${T[t].grupo}.`;
    else if (sameP) s = `Todos están en el periodo ${els[0].period}. Ordénalos por columna: ${els.slice().sort((a, b) => a.col - b.col).map(e => e.s + ' (' + e.col + ')').join(', ')}. Hacia la derecha, ${ART[t]} ${T[t].periodo}.`;
    else s = `Ubícalos: ${els.map(e => `${e.s} (${where(e)})`).join('; ')}. ${cap(ART[t])} ${T[t].grupo} hacia abajo y ${T[t].periodo} hacia la derecha.`;
    if (mode === 'mayor' || mode === 'menor') { const wn = winner(t, els, mode).e; s += ` El de ${mode} ${w} es ${wn.s}.`; }
    else { s += ` Orden ${mode}: ${ordered(t, els, mode).map(e => e.s).join(mode === 'creciente' ? ' < ' : ' > ')}.`; }
    return s;
  }
  function famExplain(cfg, g) {
    const last = cfg.match(/(\d[spdf][⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/)[1];
    if (/p/.test(last)) return `Termina en ${last}: es del bloque p. Familia = 12 + ${g - 12} = ${g}, es decir ${famLabel(g)}. Tiene ${g - 10} electrones de valencia (ns²np${sup(g - 12)}).`;
    if (/d/.test(last)) return `Termina en ${last}: es un metal de transición (bloque d). Familia = 2 + ${g - 2} = ${g}, es decir ${famLabel(g)}.`;
    return `Termina en ${last}: es del bloque s. Familia ${famLabel(g)}.`;
  }
  function dirExplain(t, w) {
    if (t === 'valencia') return w === 'grupo' ? 'En una familia todos tienen el mismo número de electrones de valencia (la familia 6A tiene 6: ns²np⁴). Permanece igual.' : 'En el periodo 3 los electrones de valencia van de 1 (Na) a 8 (Ar): aumenta.';
    const d = dirIn(t, w);
    return `${w === 'grupo' ? 'Al bajar por un grupo' : 'De izquierda a derecha en un periodo'}, ${ART[t]} ${d}: ${CAUSE[t][w]}.`;
  }

  /* ===== Generador ===== */
  const TRENDS = ['radio', 'ei', 'ea', 'en', 'metal'];
  function pairs(t, kind) {
    const noGas = t === 'en' || t === 'ea' || t === 'metal';
    const pool = noGas ? REP.filter(e => e.tipo !== 'gas noble') : REP;
    const out = [];
    for (let i = 0; i < pool.length; i++) for (let j = i + 1; j < pool.length; j++) {
      const a = pool[i], b = pool[j];
      const sameG = a.col === b.col, sameP = a.period === b.period;
      if (kind === 'grupo' && !sameG) continue; if (kind === 'periodo' && !sameP) continue;
      if (kind === 'diag' && (sameG || sameP || !trendCmp(t, a, b))) continue;
      if (agrees(t, a, b)) out.push([a, b]);
    }
    return out;
  }
  const PAIRS = {};
  TRENDS.forEach(t => { PAIRS[t] = { grupo: pairs(t, 'grupo'), periodo: pairs(t, 'periodo'), diag: pairs(t, 'diag') }; });
  function triple(t) {
    for (let k = 0; k < 60; k++) {
      const byG = rnd() < .5;
      const noGas = t === 'en' || t === 'ea' || t === 'metal';
      const base = pick(REP.filter(e => noGas ? e.tipo !== 'gas noble' : true));
      const pool = REP.filter(e => (byG ? e.col === base.col : e.period === base.period) && e !== base && !(noGas && e.tipo === 'gas noble'));
      if (pool.length < 2) continue;
      const set = [base, ...shuffle(pool).slice(0, 2)];
      let ok = true; for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (!agrees(t, set[i], set[j])) ok = false;
      if (ok) return set;
    }
    return null;
  }
  const QN = { radio: ['más grande', 'más pequeño'], ei: ['mayor energía de ionización', 'menor energía de ionización'], ea: ['mayor afinidad electrónica', 'menor afinidad electrónica'], en: ['más electronegativo', 'menos electronegativo'], metal: ['más metálico', 'menos metálico'] };
  function genTrend(t) {
    const r = rnd();
    if (r < .42) {
      const kind = rnd() < .45 ? 'grupo' : rnd() < .8 ? 'periodo' : 'diag';
      const list = PAIRS[t][kind].length ? PAIRS[t][kind] : PAIRS[t].periodo;
      const [a, b] = pick(list); const mode = rnd() < .5 ? 'mayor' : 'menor';
      const w = winner(t, [a, b], mode).e;
      const names = rnd() < .5;
      const x = names ? a.name : a.s, y = names ? b.name : b.s, qn = mode === 'mayor' ? QN[t][0] : QN[t][1];
      return { id: 'g-' + t + '-' + a.s + b.s + mode, topic: t, type: 'pick', trend: t, mode, opts: [a.s, b.s], ans: w.s, q: (t === 'ei' || t === 'ea') ? `¿Cuál tiene ${qn}: ${x} o ${y}?` : `¿Cuál es el ${qn}: ${x} o ${y}?` };
    }
    if (r < .64) {
      const set = triple(t); if (!set) return genTrend(t);
      const dir = rnd() < .5 ? 'creciente' : 'decreciente';
      return { id: 'g-' + t + '-o' + set.map(e => e.s).join(''), topic: t, type: 'order', trend: t, dir, items: set.map(e => e.s), ans: ordered(t, set, dir).map(e => e.s),
        q: `Ordena por ${WORD[t]} ${dir} (${dir === 'creciente' ? 'de menor a mayor' : 'de mayor a menor'}): ${set.map(e => e.s).join(', ')}.` };
    }
    if (r < .76) {
      const w = rnd() < .5 ? 'grupo' : 'periodo';
      const g = pick([1, 2, 13, 14, 15, 16, 17]), p = pick([2, 3, 4, 5]);
      return { id: 'g-' + t + '-d' + w + (w === 'grupo' ? g : p), topic: t, type: 'dir', trend: t, where: w,
        q: w === 'grupo' ? `Al bajar por la familia ${famLabel(g)}${GROUP_NAME[g] ? ', ' + GROUP_NAME[g] : ''}, ${ART[t]} ____.` : `De izquierda a derecha en el periodo ${p}, ${ART[t]} ____.` };
    }
    if (r < .9) {
      // superlativo dentro de un grupo o periodo (solo si los datos coinciden con la tendencia)
      for (let k = 0; k < 40; k++) {
        const byG = rnd() < .5;
        const gg = pick([1, 2, 13, 14, 15, 16, 17]), pp = pick([2, 3, 4, 5]);
        let set = byG ? REP.filter(e => e.col === gg) : REP.filter(e => e.period === pp);
        if (t === 'en' || t === 'ea' || t === 'metal') set = set.filter(e => e.tipo !== 'gas noble');
        const mode = rnd() < .5 ? 'mayor' : 'menor';
        const w = winner(t, set, mode).e;
        let okd = true; for (let i = 0; i < set.length; i++) for (let j = i + 1; j < set.length; j++) if (!agrees(t, set[i], set[j])) okd = false;
        if (!okd || set.length < 4) continue;
        const opts = [w, ...shuffle(set.filter(e => e !== w)).slice(0, 3)].map(e => e.s);
        const lbl = byG ? `de la familia ${famLabel(set[0].col)}` : `del periodo ${set[0].period}`;
        return { id: 'g-' + t + '-s' + lbl + mode, topic: t, type: 'pick', opts, ans: w.s, q: t === 'radio' ? `¿Qué elemento ${lbl} es el ${mode === 'mayor' ? 'más grande' : 'más pequeño'}?` : t === 'metal' ? `¿Qué elemento ${lbl} es el ${mode === 'mayor' ? 'más' : 'menos'} metálico?` : `¿Qué elemento ${lbl} tiene ${mode} ${WORD[t]}?`, trend: t, mode };
      }
    }
    const kind = rnd() < .5 ? 'grupo' : 'periodo';
    const [a, b] = pick(PAIRS[t][kind]);
    const [x, y] = rnd() < .5 ? [a, b] : [b, a];
    return { id: 'g-' + t + '-tf' + x.s + y.s, topic: t, type: 'tf', trend: t, a: x.s, b: y.s, q: `Un átomo de ${x.s} comparado con un átomo de ${y.s} tiene mayor ${WORD[t]}.` };
  }
  function genVal() {
    const r = rnd();
    if (r < .35) { const e = pick(REP.filter(e => e.z > 2)); return { id: 'g-v-n' + e.s, topic: 'valencia', type: 'num', el: e.s, q: `¿Cuántos electrones de valencia tiene el ${e.name} (${e.s})?` }; }
    if (r < .65) {
      const e = pick(EL.filter(e => e.z > 2 && e.z <= 56 && e.group != null && e.group !== 3 && !EXC[e.z]));
      const occ = filling(e.z, false); const n = e.period;
      let cfg = `${n}s${sup(occ[n + 's'] || 0)}`;
      if (e.bloque === 'd') cfg += `${n - 1}d${sup(occ[(n - 1) + 'd'])}`;
      if (e.bloque === 'p') { if (n >= 4) cfg += `${n - 1}d¹⁰`; cfg += `${n}p${sup(occ[n + 'p'])}`; }
      return { id: 'g-v-f' + e.s, topic: 'valencia', type: 'fam', cfg, ans: e.group, q: `Escribe el número de familia (A/B y 1 a 18) del elemento con configuración externa ${cfg}.` };
    }
    if (r < .85) { const g = pick([1, 2, 13, 14, 15, 16, 17, 18]); return { id: 'g-v-c' + g, topic: 'valencia', type: 'vcfg', grp: g, q: `Configuración electrónica de valencia de la familia ${famLabel(g)}${GROUP_NAME[g] ? ' (' + GROUP_NAME[g] + ')' : ''}:` }; }
    const w = rnd() < .5 ? 'grupo' : 'periodo'; const p = pick([2, 3, 4]), g = pick([1, 2, 13, 14, 15, 16, 17]);
    return { id: 'g-v-d' + w, topic: 'valencia', type: 'dir', trend: 'valencia', where: w, q: w === 'grupo' ? `Al bajar por la familia ${famLabel(g)}, el número de electrones de valencia ____.` : `De izquierda a derecha en el periodo ${p}, el número de electrones de valencia ____.` };
  }
  function genMix() {
    const t = pick(TRENDS);
    const kind = rnd() < .5 ? 'grupo' : 'periodo';
    const [a, b] = pick(PAIRS[t][kind]);
    const t2 = pick(TRENDS.filter(x => x !== t));
    if (!agrees(t2, a, b)) return genTrend(t);
    return { id: 'g-mix-' + a.s + b.s + t, topic: 'mix', type: 'tf', trend: t2, a: a.s, b: b.s, q: `Un átomo de ${a.s} comparado con un átomo de ${b.s} tiene mayor ${WORD[t2]}.` };
  }
  function generate(topic) {
    if (topic === 'valencia') return genVal();
    if (topic === 'mix') return rnd() < .5 ? genMix() : genTrend(pick(TRENDS));
    return genTrend(topic);
  }
  // Ronda: aprox. un tercio del libro/clase y el resto generado
  function round(topics, n, origin) {
    const book = shuffle(BOOK.filter(q => topics.includes(q.topic)));
    if (origin === 'libro') return book.slice(0, n).map(build);
    const nb = origin === 'gen' ? 0 : origin === 'libro' ? Math.min(n, book.length) : Math.min(book.length, Math.round(n / 3));
    const out = book.slice(0, nb);
    const seen = new Set(out.map(q => q.id));
    let guard = 0;
    while (out.length < n && guard++ < 400) {
      const g = generate(pick(topics));
      if (seen.has(g.id)) continue; seen.add(g.id); out.push(g);
    }
    return shuffle(out).map(build);
  }

  return { EL, BY, T, WORD, PATTERN, BOOK, VC, FAMILY_AB, GROUP_NAME, famLabel, config, val, fmtVal, trendCmp, agrees, winner, ordered, solve, keyOf, build, generate, round, where, explainPair, PAIRS, TRENDS, EXC };
})();
if (typeof module !== 'undefined') module.exports = ENGINE;

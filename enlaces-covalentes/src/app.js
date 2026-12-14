/* ===== App: vistas (inicio, teoría, tarjetas, práctica, resolver, formas 3D) ===== */
{
  const E = ENGINE;
  const { EL, MOLS, BYID, fhtml, cfTxt, analyze } = E;
  const app = document.getElementById('app');
  const KEY = 'enlaces-covalentes-v1';
  const VIEWS = ['inicio', 'teoria', 'tarjetas', 'practica', 'resolver', 'formas'];
  const VC = { inicio: 'resolver', teoria: 'teoria', tarjetas: 'tarjetas', practica: 'practica', resolver: 'resolver', formas: 'formas' };
  const TEMAS = { sencillo: 'Enlace sencillo', multiple: 'Enlace múltiple', ion: 'Iones poliatómicos', resonancia: 'Resonancia', excepcion: 'Excepciones al octeto' };
  const SRC = { guia: 'Guía', hoja: 'Práctica #2', libro: 'Libro', nuevo: 'Más moléculas', escrita: 'Escrita' };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const fm = (m, cls = '') => `<span class="fm ${cls}">${fhtml(m.f, m.q)}</span>`;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const uniq = arr => { const s = new Set(); return arr.filter(m => !s.has(m.key) && s.add(m.key)); };
  const POOL = uniq(MOLS); // sin repetidas
  const MINE = m => m.src !== 'nuevo';

  /* ---------- progreso guardado ---------- */
  let store = { topics: {}, wrong: {}, cards: {}, shapes: { ok: 0, n: 0 }, solved: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') store = Object.assign(store, s); } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { } };

  /* ---------- dibujo de estructuras de Lewis (SVG) ---------- */
  const angOf = (p, q) => Math.atan2(-(q[1] - p[1]), q[0] - p[0]) * 180 / Math.PI;
  const adist = (a, b) => Math.abs((((a - b) % 360) + 540) % 360 - 180);
  function pickSlots(occ, k, cand = [90, 270, 0, 180, 45, 135, 225, 315]) {
    const res = [];
    for (let n = 0; n < k; n++) {
      let best = null, bs = -1;
      for (const c of cand) {
        if (res.includes(c)) continue;
        const all = [...occ, ...res];
        const d = all.length ? Math.min(...all.map(a => adist(a, c))) : 180;
        const sc = d + (c % 90 === 0 ? .5 : 0);
        if (sc > bs + 1e-9) { bs = sc; best = c; }
      }
      if (best == null) break;
      res.push(best);
    }
    return res;
  }
  const er = (sym, a) => { const rx = sym.length > 1 ? 19 : 12.5, ry = 14.5, t = a * Math.PI / 180; return rx * ry / Math.hypot(ry * Math.cos(t), rx * Math.sin(t)); };
  let svgN = 0;
  function svgLewis(m, st, o = {}) {
    const U = o.U || 62, cf = E.cfOf(m, st);
    const P = m.atoms.map(a => [a.x * U, a.y * U]);
    const occ = m.atoms.map(() => []);
    m.bonds.forEach(([i, j]) => { occ[i].push(angOf(P[i], P[j])); occ[j].push(angOf(P[j], P[i])); });
    const out = [];
    let minx = Infinity, miny = Infinity, maxx = -Infinity, maxy = -Infinity;
    const grow = (x, y) => { minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y); };
    for (const [x, y] of P) { grow(x - 24, y - 24); grow(x + 24, y + 24); }
    // enlaces
    m.bonds.forEach(([i, j], k) => {
      const a1 = angOf(P[i], P[j]), a2 = angOf(P[j], P[i]);
      const r1 = er(m.atoms[i].el, a1) + 3, r2 = er(m.atoms[j].el, a2) + 3;
      const t = a1 * Math.PI / 180, cx = Math.cos(t), cy = -Math.sin(t);
      const x1 = P[i][0] + cx * r1, y1 = P[i][1] + cy * r1, x2 = P[j][0] - cx * r2, y2 = P[j][1] - cy * r2;
      const offs = { 1: [0], 2: [-3.8, 3.8], 3: [-6.4, 0, 6.4] }[st.ord[k]] || [0];
      const px = -cy, py = cx;
      const nw = o.newBonds && o.newBonds.has(k) ? ' new' : '';
      out.push(`<g class="${nw.trim()}">` + offs.map(d => `<line class="bd" x1="${(x1 + px * d).toFixed(1)}" y1="${(y1 + py * d).toFixed(1)}" x2="${(x2 + px * d).toFixed(1)}" y2="${(y2 + py * d).toFixed(1)}"/>`).join('') + '</g>');
      if (o.cut ?? o.cf === 'all') { // raya que parte el enlace a la mitad (para la carga formal)
        const mx = (P[i][0] + P[j][0]) / 2, my = (P[i][1] + P[j][1]) / 2, L = 15;
        out.push(`<line class="cut" x1="${(mx + px * L).toFixed(1)}" y1="${(my + py * L).toFixed(1)}" x2="${(mx - px * L).toFixed(1)}" y2="${(my - py * L).toFixed(1)}"/>`);
      }
      if (o.edit) out.push(`<line class="hb" data-b="${k}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"><title>Toca para cambiar el enlace</title></line>`);
    });
    // átomos, electrones y cargas
    m.atoms.forEach((a, i) => {
      const [x, y] = P[i];
      if (o.edit && a.el !== 'H') out.push(`<circle class="hbg${o.sel === i ? ' on' : ''}" cx="${x}" cy="${y}" r="${a.el.length > 1 ? 24 : 21}"/>`);
      if (o.hl && o.hl.has(i)) out.push(`<circle class="hl" cx="${x}" cy="${y}" r="26"/>`);
      out.push(`<text class="at" x="${x}" y="${y + 1}">${a.el}</text>`);
      const l = st.lone[i] || 0, pairs = Math.floor(l / 2), single = l % 2;
      const slots = pickSlots(occ[i], pairs + single);
      const nw = o.newLone && o.newLone.has(i) ? ' class="new"' : '';
      const g = [];
      slots.forEach((s, k) => {
        const t = s * Math.PI / 180, r = er(a.el, s) + 4.5, cx = x + Math.cos(t) * r, cy = y - Math.sin(t) * r;
        grow(cx - 6, cy - 6); grow(cx + 6, cy + 6);
        if (k < pairs) { const px = Math.sin(t) * 3.9, py = Math.cos(t) * 3.9; g.push(`<circle class="dt" cx="${(cx + px).toFixed(1)}" cy="${(cy + py).toFixed(1)}" r="2.7"/><circle class="dt" cx="${(cx - px).toFixed(1)}" cy="${(cy - py).toFixed(1)}" r="2.7"/>`); }
        else g.push(`<circle class="dt" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3"/>`);
      });
      if (g.length) out.push(`<g${nw}>${g.join('')}</g>`);
      const showCF = o.cf === 'all' ? a.el !== 'H' || cf[i] !== 0 : o.cf === 'nz' ? cf[i] !== 0 : false;
      const tag = o.tags && o.tags[i];
      if (showCF || tag) {
        const [s] = pickSlots([...occ[i], ...slots], 1, [45, 135, 315, 225, 90, 270, 0, 180]);
        const t = s * Math.PI / 180, r = er(a.el, s) + 11, cx = x + Math.cos(t) * r, cy = y - Math.sin(t) * r;
        grow(cx - 10, cy - 9); grow(cx + 10, cy + 9);
        if (tag) out.push(`<text class="cf z" x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" style="font-size:12px;fill:var(--c)">${tag}</text>`);
        else out.push(`<text class="cf ${cf[i] > 0 ? 'p' : cf[i] < 0 ? 'n' : 'z'}" x="${cx.toFixed(1)}" y="${cy.toFixed(1)}">${cfTxt(cf[i])}</text>`);
      }
      if (o.edit && a.el !== 'H') out.push(`<circle class="ha" data-a="${i}" cx="${x}" cy="${y}" r="24"><title>Toca para poner un par de electrones</title></circle>`);
    });
    // corchetes de ion
    if (m.q && o.bracket !== false) {
      const x0 = minx - 8, x1 = maxx + 8, y0 = miny - 4, y1 = maxy + 4;
      out.push(`<path class="br" d="M${x0 + 7} ${y0}H${x0}V${y1}H${x0 + 7}M${x1 - 7} ${y0}H${x1}V${y1}H${x1 - 7}"/>`);
      out.push(`<text class="q" x="${x1 + 4}" y="${y0 + 8}">${E.qtxt(m.q)}</text>`);
      minx = x0; maxx = x1 + 26; miny = y0 - 6; maxy = y1;
    }
    const w = maxx - minx + 16, h = maxy - miny + 16;
    const sc = o.scale || 1;
    return `<svg class="lewis${o.edit ? ' edit' : ''}" id="lw${++svgN}" viewBox="${(minx - 8).toFixed(1)} ${(miny - 8).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" width="${(w * sc).toFixed(0)}" height="${(h * sc).toFixed(0)}" role="img" aria-label="Estructura de Lewis de ${esc(E.ftext(m.f, m.q))}">${out.join('')}</svg>`;
  }
  const skel = m => ({ ord: m.bonds.map(() => 1), lone: m.atoms.map(() => 0) });
  function resRow(m, set, o = {}) {
    const max = o.max || 4, list = set.slice(0, max);
    return `<div class="lw-row">${list.map((s, k) => (k ? '<span class="arrow" aria-label="resonancia">↔</span>' : '') + svgLewis(m, s, { cf: 'nz', scale: o.scale || .9 })).join('')}${set.length > max ? `<span class="muted small">y ${set.length - max} más</span>` : ''}</div>`;
  }
  function cfTable(m, st, title = 'C.F') {
    const L = E.cfLines(m, st);
    return `<div><span class="cft-h">${title}</span><div class="cft">${L.map(l => `<span>${l.el} = ${l.v} − ${l.as} = <b class="${l.cf > 0 ? 'p' : l.cf < 0 ? 'n' : ''}">${cfTxt(l.cf)}</b></span>`).join('')}</div></div>`;
  }
  function calcBlock(an) {
    const L = E.valenceLines(an);
    return `<div class="calc">${L.map(l => `<span>${l.txt}</span>`).join('')}<span class="tot">${an.m.q ? `${an.sumV} ${an.m.q < 0 ? '+' : '−'} ${Math.abs(an.m.q)} = ` : ''}${an.total} e⁻</span></div>${an.m.q ? `<p class="small">${E.chargeText(an)}</p>` : ''}`;
  }

  /* ---------- tabla periódica pequeña ---------- */
  // tabla periódica: símbolo|masa atómica|categoría|nombre
  const PTD = 'H|1.008|nm|Hidrógeno;He|4.00|g|Helio;Li|6.94|a|Litio;Be|9.01|t|Berilio;B|10.81|md|Boro;C|12.01|nm|Carbono;N|14.01|nm|Nitrógeno;O|16.00|nm|Oxígeno;F|19.00|h|Flúor;Ne|20.18|g|Neón;Na|22.99|a|Sodio;Mg|24.30|t|Magnesio;Al|26.98|pt|Aluminio;Si|28.09|md|Silicio;P|30.97|nm|Fósforo;S|32.06|nm|Azufre;Cl|35.45|h|Cloro;Ar|39.95|g|Argón;K|39.10|a|Potasio;Ca|40.08|t|Calcio;Sc|44.96|tr|Escandio;Ti|47.87|tr|Titanio;V|50.94|tr|Vanadio;Cr|52.00|tr|Cromo;Mn|54.94|tr|Manganeso;Fe|55.85|tr|Hierro;Co|58.93|tr|Cobalto;Ni|58.69|tr|Níquel;Cu|63.55|tr|Cobre;Zn|65.38|tr|Zinc;Ga|69.72|pt|Galio;Ge|72.63|md|Germanio;As|74.92|md|Arsénico;Se|78.97|nm|Selenio;Br|79.90|h|Bromo;Kr|83.80|g|Kriptón;Rb|85.47|a|Rubidio;Sr|87.62|t|Estroncio;Y|88.91|tr|Itrio;Zr|91.22|tr|Circonio;Nb|92.91|tr|Niobio;Mo|95.95|tr|Molibdeno;Tc|[98]|tr|Tecnecio;Ru|101.07|tr|Rutenio;Rh|102.91|tr|Rodio;Pd|106.42|tr|Paladio;Ag|107.87|tr|Plata;Cd|112.41|tr|Cadmio;In|114.82|pt|Indio;Sn|118.71|pt|Estaño;Sb|121.76|md|Antimonio;Te|127.60|md|Telurio;I|126.90|h|Yodo;Xe|131.29|g|Xenón;Cs|132.91|a|Cesio;Ba|137.33|t|Bario;La|138.91|la|Lantano;Ce|140.12|la|Cerio;Pr|140.91|la|Praseodimio;Nd|144.24|la|Neodimio;Pm|[145]|la|Prometio;Sm|150.36|la|Samario;Eu|151.96|la|Europio;Gd|157.25|la|Gadolinio;Tb|158.93|la|Terbio;Dy|162.50|la|Disprosio;Ho|164.93|la|Holmio;Er|167.26|la|Erbio;Tm|168.93|la|Tulio;Yb|173.05|la|Iterbio;Lu|174.97|la|Lutecio;Hf|178.49|tr|Hafnio;Ta|180.95|tr|Tántalo;W|183.84|tr|Wolframio;Re|186.21|tr|Renio;Os|190.23|tr|Osmio;Ir|192.22|tr|Iridio;Pt|195.08|tr|Platino;Au|196.97|tr|Oro;Hg|200.59|tr|Mercurio;Tl|204.38|pt|Talio;Pb|207.21|pt|Plomo;Bi|208.98|pt|Bismuto;Po|[209]|pt|Polonio;At|[210]|h|Astato;Rn|[222]|g|Radón;Fr|[223]|a|Francio;Ra|[226]|t|Radio;Ac|[227]|ac|Actinio;Th|232.04|ac|Torio;Pa|231.04|ac|Protactinio;U|238.03|ac|Uranio;Np|[237]|ac|Neptunio;Pu|[244]|ac|Plutonio;Am|[243]|ac|Americio;Cm|[247]|ac|Curio;Bk|[247]|ac|Berkelio;Cf|[251]|ac|Californio;Es|[252]|ac|Einstenio;Fm|[257]|ac|Fermio;Md|[258]|ac|Mendelevio;No|[259]|ac|Nobelio;Lr|[266]|ac|Lawrencio;Rf|[267]|tr|Rutherfordio;Db|[268]|tr|Dubnio;Sg|[269]|tr|Seaborgio;Bh|[270]|tr|Bohrio;Hs|[269]|tr|Hassio;Mt|[278]|tr|Meitnerio;Ds|[281]|tr|Darmstadtio;Rg|[282]|tr|Roentgenio;Cn|[285]|tr|Copernicio;Nh|[286]|tr|Nihonio;Fl|[289]|pt|Flerovio;Mc|[289]|pt|Moscovio;Lv|[293]|pt|Livermorio;Ts|[294]|h|Teneso;Og|[294]|g|Oganesón'.split(';').map(r => r.split('|'));
  const PTPOS = (() => {
    const pos = {}, starts = [[1, 1, 2], [2, 3, 10], [3, 11, 18], [4, 19, 36], [5, 37, 54]];
    pos[1] = [1, 1]; pos[2] = [1, 18];
    const put = (z0, z1, per) => { for (let z = z0, k = 0; z <= z1; z++, k++) { const col = k < 2 ? k + 1 : (z1 - z0 === 7 ? k + 11 : k + 1); pos[z] = [per, col]; } };
    put(3, 10, 2); put(11, 18, 3); put(19, 36, 4); put(37, 54, 5);
    for (const [per, a0, f0, f1, b0, b1] of [[6, 55, 57, 71, 72, 86], [7, 87, 89, 103, 104, 118]]) {
      pos[a0] = [per, 1]; pos[a0 + 1] = [per, 2];
      for (let z = f0; z <= f1; z++) pos[z] = [per + 2, z - f0 + 3];
      for (let z = b0; z <= b1; z++) pos[z] = [per, z - b0 + 4];
    }
    return pos;
  })();
  const CAT = { m: 'Metales', nm: 'No metales', md: 'Metaloides' };
  const tipo = (s, c) => s === 'At' || s === 'Ts' || c === 'md' ? 'md' : c === 'nm' || c === 'h' || c === 'g' ? 'nm' : 'm';
  function ptGrid(hi, big) {
    const cells = PTD.map(([s, mass, c, name], k) => {
      const [r, col] = PTPOS[k + 1];
      const cls = `ptc k-${tipo(s, c)}${hi.has(s) ? ' on' : ''}${s === 'F' ? ' fl' : ''}`;
      const area = `grid-area:${r <= 7 ? r : r + 1}/${col}`;
      return big ? `<span class="${cls}" style="${area}"><i>${k + 1}</i><b>${s}</b><em>${name}</em><u>${mass}</u></span>` : `<span class="${cls}" style="${area}"></span>`;
    });
    if (big) cells.push('<span class="ptlnk k-m" style="grid-area:6/3">57–71</span><span class="ptlnk k-m" style="grid-area:7/3">89–103</span>');
    return `<div class="ptm${big ? ' big' : ''}">${cells.join('')}</div>`;
  }
  function ptThumb(hi = new Set()) {
    return `<button class="ptthumb" data-pt="${[...hi].join(' ')}" aria-label="Ver la tabla periódica grande">${ptGrid(hi, false)}<span class="ptt-l"><b>Tabla periódica</b><span>Toca para verla grande</span></span></button>`;
  }
  let ptX = null;
  function openPT(hi) {
    let mod = document.getElementById('ptmod');
    if (!mod) { mod = document.createElement('div'); mod.id = 'ptmod'; mod.className = 'ptmod'; document.body.appendChild(mod); }
    mod.innerHTML = `<div class="ptpanel" role="dialog" aria-modal="true" aria-label="Tabla periódica">
      <div class="pthead"><h2>Tabla periódica</h2><button class="btn" id="ptclose" aria-label="Cerrar">Cerrar ✕</button></div>
      <div class="pt-scroll">${ptGrid(hi, true)}</div>
      <p class="small muted pt-hint">← Desliza la tabla para ver el lado izquierdo.</p>
      <div class="ptleg">${Object.entries(CAT).map(([k, n]) => `<span><i class="k-${k}"></i>${n}</span>`).join('')}</div>
      <p class="small">El <b>F</b> (con borde) es el más electronegativo. Mientras más lejos del F esté un átomo (más a la izquierda o más abajo), menos electronegativo es: ese va en el centro (nunca el H).${hi.size ? ' Los átomos de esta molécula tienen el borde grueso.' : ''}</p></div>`;
    mod.hidden = false; document.body.style.overflow = 'hidden';
    const sc = mod.querySelector('.pt-scroll'); sc.scrollLeft = ptX == null ? sc.scrollWidth : ptX;
    sc.addEventListener('scroll', () => { ptX = sc.scrollLeft; }, { passive: true });
    const close = () => { mod.hidden = true; document.body.style.overflow = ''; document.removeEventListener('keydown', esc); };
    const esc = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    mod.onclick = e => { if (e.target === mod) close(); };
    const cb = document.getElementById('ptclose'); cb.onclick = close; cb.focus();
  }
  function ptScroll() {
    document.querySelectorAll('.ptthumb').forEach(b => b.onclick = () => openPT(new Set(b.dataset.pt.split(' ').filter(Boolean))));
  }

  /* ---------- ejemplo dibujado paso a paso ---------- */
  const around = (m, st, i) => st.lone[i] + 2 * E.bondSum(m, st.ord)[i];
  function symbolsRow(m) {
    const c = {}; m.atoms.forEach(a => c[a.el] = (c[a.el] || 0) + 1);
    return `<div class="lw-row syms">${Object.entries(c).map(([s, n], k) => `${k ? '<span class="arrow">+</span>' : ''}<span class="sym">${atomDots(s)}${n > 1 ? `<b>× ${n}</b>` : ''}</span>`).join('')}</div>`;
  }
  function walkSteps(m) {
    const an = analyze(m), C = an.centrals, T = an.terminals;
    const bondsE = 2 * m.bonds.length;
    const s3 = { ord: m.bonds.map(() => 1), lone: m.atoms.map((a, i) => C.includes(i) ? 0 : an.initial.lone[i]) };
    const termLone = T.reduce((a, i) => a + an.initial.lone[i], 0), cenLone = C.reduce((a, i) => a + an.initial.lone[i], 0);
    const allB = new Set(m.bonds.map((b, k) => k));
    const donors = new Set(m.atoms.map((a, i) => i).filter(i => an.final.lone[i] < an.initial.lone[i]));
    const nb = new Set(); an.final.ord.forEach((o, k) => { if (o !== an.initial.ord[k]) nb.add(k); });
    const cName = C.map(i => m.atoms[i].el).join(' y ');
    const big = { scale: 1.15 };
    const rule = t => `<p class="wk-rule">${t}</p>`;
    return [
      ['Suma los electrones de valencia', rule('Cada átomo aporta los e⁻ de su grupo (los puntos de su símbolo de Lewis). Ion negativo: <b>suma</b> la carga; positivo: <b>réstala</b>.') + symbolsRow(m) + calcBlock(an)],
      ['Escoge el central y une con enlaces sencillos', rule('El central es el <b>menos electronegativo</b>: el que está más lejos del F en la tabla (el H nunca). Cada raya es un enlace de 2 e⁻.') +
        `<div class="lw-box">${svgLewis(m, skel(m), Object.assign({ newBonds: allB, hl: new Set(C) }, big))}</div><p class="small">${E.centralText(an)} ${m.bonds.length} ${m.bonds.length === 1 ? 'enlace' : 'enlaces'} × 2 = <b>${bondsE} e⁻</b> usados. Quedan ${an.total} − ${bondsE} = <b>${an.total - bondsE}</b>.</p>`],
      ['Completa los octetos de los átomos de afuera', rule('Ponle pares de puntos a cada átomo de afuera hasta que tenga 8 e⁻ (contando sus rayas). El H se queda con 2.') +
        `<div class="lw-box">${svgLewis(m, s3, Object.assign({ newLone: new Set(T) }, big))}</div><p class="small">Puntos afuera: <b>${termLone} e⁻</b>. Llevamos ${bondsE} + ${termLone} = ${bondsE + termLone} de ${an.total}.</p>`],
      ['Lo que sobra va al átomo central', rule('Los electrones que quedan se ponen en el central, aunque quede con más de 8. Revisa que usaste <b>todos</b>.') +
        `<div class="lw-box">${svgLewis(m, an.initial, Object.assign({ newLone: new Set(C) }, big))}</div><p class="small">Sobran ${an.total} − ${bondsE + termLone} = <b>${cenLone} e⁻</b>${cenLone ? ` → van al ${cName}` : ': no se pone nada en el central'}. Total: ${bondsE} + ${termLone}${cenLone ? ' + ' + cenLone : ''} = ${an.total} ✓</p>`],
      ['Calcula la carga formal', rule('C.F = e⁻ de valencia − (puntos + rayas del átomo). Parte cada enlace a la mitad con una raya atravesada: la mitad de cada raya es de cada átomo, así que cada raya cuenta 1.') +
        `<div class="cf-wrap"><div class="lw-box">${svgLewis(m, an.initial, Object.assign({ cf: 'all' }, big))}</div>${cfTable(m, an.initial)}</div>`],
      ['Enlaces múltiples y revisión del octeto', rule('Si el central no tiene 8 e⁻ (o las C.F se pueden hacer más pequeñas), un par de un átomo de afuera <b>se vuelve enlace</b>: doble o triple.') +
        (an.changed ? `<div class="lw-row">${svgLewis(m, an.initial, { cf: 'nz', hl: donors })}<span class="arrow">→</span>${svgLewis(m, an.final, { cf: 'nz', newBonds: nb })}</div>
          <p class="small">${(e => e < 8 ? `El ${cName} tenía solo ${e} e⁻ a su alrededor: le faltaban ${8 - e}. Cada átomo marcado presta un par de puntos, que se vuelve una raya más.` : `El ${cName} ya tenía ${e} e⁻, pero las C.F se pueden hacer más pequeñas. Como es del periodo ${EL[m.atoms[an.cMain].el].period}, puede tener más de 8: el átomo marcado presta un par.`)(around(m, an.initial, an.cMain))}</p>${an.expandedByChoice ? `<p class="small">Si tu profe pide que el central solo tenga 8, la del paso 5 también es válida.</p>` : ''}${an.resonance ? `<p class="small">Hay ${an.finals.length} formas de ponerlo: son estructuras de <a href="#teoria/resonancia">resonancia</a>.</p>` : ''}`
          : `<div class="lw-box">${svgLewis(m, an.final, Object.assign({ cf: 'nz' }, big))}</div><p class="small">${E.multipleText(an)}</p>`) +
        `<div class="verdict ${an.octet === 'si' ? 'si' : 'no'}"><i>${an.octet === 'si' ? '✓' : '!'}</i><span>${E.octetText(an)}</span></div>`]
    ];
  }
  function resWalk(m) {
    const an = analyze(m), F = an.finals, c = an.cMain, cs = m.atoms[c].el;
    const diff = st => new Set(m.atoms.map((a, i) => i).filter(i => st.lone[i] < an.initial.lone[i]));
    const nbOf = st => { const s = new Set(); st.ord.forEach((o, k) => { if (o !== an.initial.ord[k]) s.add(k); }); return s; };
    const cb = m.bonds.map((b, k) => k).filter(k => m.bonds[k].includes(c) && F.some(st => st.ord[k] !== F[0].ord[k])); // enlaces que cambian entre estructuras
    const others = cb.map(k => m.atoms[m.bonds[k][0] === c ? m.bonds[k][1] : m.bonds[k][0]].el);
    const same = F.length > 1 && others.every(e => e === others[0]) && F.every(st => cb.reduce((a, k) => a + st.ord[k], 0) === cb.reduce((a, k) => a + F[0].ord[k], 0));
    const avg = same ? cb.reduce((a, k) => a + F[0].ord[k], 0) / cb.length : 0;
    const frac = { 1.5: '1 ½', 1.33: '1 ⅓', 1.25: '1 ¼', 1.67: '1 ⅔' }[Math.round(avg * 100) / 100];
    const rule = t => `<p class="wk-rule">${t}</p>`;
    return [
      ['Dibuja la estructura como siempre', rule('Suma los e⁻, pon enlaces sencillos, completa los octetos de afuera y lo que sobre va al central.') + calcBlock(an) +
        `<div class="lw-box">${svgLewis(m, an.initial, { cf: 'nz', scale: 1.15 })}</div>`],
      ['Busca al átomo que no completa el octeto', rule('Cuenta los e⁻ alrededor del central: puntos + 2 por cada raya.') +
        `<div class="lw-box">${svgLewis(m, an.initial, { cf: 'nz', scale: 1.15, hl: new Set([c]) })}</div><p class="small">El ${cs} tiene ${an.initial.lone[c]} puntos + ${2 * E.bondSum(m, an.initial.ord)[c]} de las rayas = <b>${around(m, an.initial, c)} e⁻</b>. Le faltan ${8 - around(m, an.initial, c)}: hay que formar un enlace doble.</p>`],
      ['Forma el enlace doble con un par de afuera', rule('Un par de puntos de un átomo vecino <b>se vuelve una raya</b> más. Así el central llega a 8.') +
        `<div class="lw-row">${svgLewis(m, an.initial, { cf: 'nz', hl: diff(F[0]) })}<span class="arrow">→</span>${svgLewis(m, F[0], { cf: 'nz', newBonds: nbOf(F[0]), newLone: diff(F[0]) })}</div>
        <div class="cf-wrap">${cfTable(m, F[0])}</div>`],
      ['Pregúntate: ¿podía ir en otro lugar?', rule(`El par lo podía prestar <b>cualquiera</b> de los átomos equivalentes. Dibuja una estructura por cada lugar posible. <b>Los átomos no se mueven</b>: solo cambian de lugar la raya doble y los puntos.`) +
        `<div class="opts-res">${F.map((st, k) => `<div class="card"><span class="tag c">Opción ${k + 1}</span>${svgLewis(m, st, { cf: 'nz', newBonds: nbOf(st), scale: .85 })}</div>`).join('')}</div>`],
      ['Únelas con la flecha de dos puntas', rule('Las estructuras de resonancia se escriben una al lado de la otra con <b>↔</b> entre ellas.') +
        `<div class="lw-box">${resRow(m, F, { scale: .85 })}</div><p class="small">${F.length} estructuras de resonancia. Todas tienen ${an.total} e⁻ y las mismas cargas formales${m.q ? `, y la suma de las C.F es ${cfTxt(m.q)}` : ', y la suma de las C.F es 0 (no tiene carga)'}.</p>`],
      ['La molécula real es una mezcla', rule('La molécula no salta de una forma a otra: es un <b>híbrido</b>, una mezcla de todas a la vez.') +
        (same ? `<p>Por eso los ${cb.length} enlaces ${cs}–${others[0]} son <b>iguales</b>: ni sencillos ni dobles, algo en medio${frac ? ` (como ${frac} enlaces cada uno)` : ''}.</p>` : '<p>Por eso los enlaces quedan con una longitud intermedia entre sencillo y doble.</p>') +
        `<div class="note">¿Cuántas estructuras dibujas? Tantas como lugares <b>distintos pero equivalentes</b> haya para el enlace doble.</div>`]
    ];
  }
  function walkUI(el, steps, st) {
    const paint = scroll => {
      const n = steps.length;
      el.innerHTML = `<div class="steps-v">${steps.map(([t, b], i) => i < st.shown ? `<div class="stp"><span class="n">${i + 1}</span><div class="body"><h3>${t}</h3>${b}</div></div>` : '').join('')}</div>
        <div class="row wk-nav"><button class="btn" data-w="p" ${st.shown <= 1 ? 'disabled' : ''}>Paso anterior</button>${st.shown < n ? `<button class="btn c" data-w="n">Siguiente paso (${st.shown + 1} de ${n})</button><button class="btn" data-w="a">Ver todos</button>` : '<button class="btn" data-w="r">Empezar de nuevo</button>'}</div>`;
      const on = (k, f) => { const b = el.querySelector(`[data-w=${k}]`); if (b) b.onclick = f; };
      on('p', () => { st.shown = Math.max(1, st.shown - 1); paint(); });
      on('n', () => { st.shown++; paint(true); });
      on('a', () => { st.shown = n; paint(); });
      on('r', () => { st.shown = 1; paint(); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      if (scroll) { const s = el.querySelectorAll('.stp'); s[s.length - 1].scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    };
    paint();
  }
  const OCT = { si: 'Sí cumple la regla del octeto', menos: 'No: tiene menos de 8 e⁻', mas: 'No: tiene más de 8 e⁻', impar: 'No: número impar de e⁻' };
  const EXC = { menos: 'Menos de un octeto', mas: 'Más de un octeto', impar: 'Número impar de electrones' };

  /* ---------- tema, fondo y navegación ---------- */
  const root = document.documentElement;
  const themeBtn = document.getElementById('themeToggle'), fxBtn = document.getElementById('fxToggle');
  function paintTheme() { const d = root.dataset.theme === 'dark'; themeBtn.querySelector('.lbl').textContent = d ? 'Claro' : 'Oscuro'; themeBtn.setAttribute('aria-label', d ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'); }
  themeBtn.addEventListener('click', () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('enlaces-tema', root.dataset.theme); } catch (e) { } paintTheme(); });
  paintTheme();
  fxBtn.setAttribute('aria-pressed', String(FX.on));
  fxBtn.addEventListener('click', () => { FX.setOn(!FX.on); fxBtn.setAttribute('aria-pressed', String(FX.on)); });
  const fxAt = (el, kind) => { if (!el) return; const r = el.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, kind); };

  let view = 'inicio';
  function route() {
    const [v, arg] = (location.hash.slice(1) || 'inicio').split('/');
    view = VIEWS.includes(v) ? v : 'inicio';
    root.style.setProperty('--c', `var(--c-${VC[view]})`);
    root.style.setProperty('--fx', `var(--c-${VC[view]})`);
    FX.refresh();
    document.querySelectorAll('.nav a').forEach(a => { if (a.dataset.v === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    stop3d();
    ({ inicio: vInicio, teoria: vTeoria, tarjetas: vTarjetas, practica: vPractica, resolver: vResolver, formas: vFormas })[view](arg);
    window.scrollTo(0, 0);
  }
  addEventListener('hashchange', route);
  const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };

  /* ================= INICIO ================= */
  let demoT = 0;
  function vInicio() {
    const topicRows = Object.entries(TEMAS).map(([k, n]) => {
      const s = store.topics[k] || { ok: 0, n: 0 };
      const p = s.n ? Math.round(s.ok / s.n * 100) : 0;
      return `<div class="prog-r" style="--k:var(--c-practica)"><span>${n}</span><span class="m"><i style="width:${p}%"></i></span><b>${s.n ? p + '%' : '—'}</b></div>`;
    }).join('');
    const weak = Object.entries(store.topics).filter(([, s]) => s.n >= 2 && s.ok / s.n < .7).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n);
    const wrongM = Object.entries(store.wrong).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([id]) => BYID[id]).filter(Boolean).slice(0, 8);
    const cardsKnown = Object.entries(store.cards).filter(([k]) => DECKS[k]).map(([, d]) => d).reduce((a, d) => a + Object.values(d).filter(v => v === 'ok').length, 0);
    app.innerHTML = `<div class="view">
      <section class="home-hero">
        <div>
          <span class="tag c">Enlace químico</span>
          <h1 style="margin-top:10px">Estructuras de Lewis paso a paso</h1>
          <p class="lead">Cuenta los electrones de valencia, escoge el átomo central, completa octetos, calcula la carga formal y decide si cumple la regla del octeto. Con teoría, tarjetas, práctica que se corrige en cada paso y un solucionador para cualquier molécula.</p>
          <div class="row" style="margin-top:16px"><a class="btn primary" href="#practica">Practicar</a><a class="btn" href="#resolver">Resolver una molécula</a></div>
        </div>
        <div class="lw-box" id="demo" aria-live="polite"></div>
      </section>
      <section class="go-grid">
        ${[['teoria', 'Teoría', 'Octeto, enlaces sencillos y múltiples, iones, carga formal, resonancia, excepciones y formas.'],
        ['tarjetas', 'Tarjetas', `Electrones de valencia, conceptos, enlaces que forma cada átomo y formas. ${cardsKnown ? cardsKnown + ' ya te las sabes.' : ''}`],
        ['practica', 'Práctica', 'Resuelve paso a paso tocando: e⁻ de valencia, central, estructura, C.F y octeto.'],
        ['resolver', 'Resolver', 'Escoge o escribe una fórmula y mira todo el procedimiento animado.'],
        ['formas', 'Formas 3D', 'Gira las moléculas y mira su forma según la teoría RPECV.']].map(([k, t, d]) =>
          `<a class="go" href="#${k}" style="--k:var(--c-${VC[k]})"><h3>${document.querySelector(`.nav a[data-v=${k}] svg`).outerHTML}${t}</h3><p class="muted small">${d}</p></a>`).join('')}
      </section>
      <section class="grid2">
        <div class="card stack"><h3>Tu progreso en la práctica</h3><div class="prog">${topicRows}</div>
          ${store.shapes.n ? `<p class="small muted">Formas: ${store.shapes.ok} de ${store.shapes.n} bien.</p>` : ''}</div>
        <div class="card stack"><h3>Para repasar</h3>
          ${weak.length ? `<p class="small">Donde más fallas: ${weak.map(([k]) => `<b>${TEMAS[k]}</b>`).join(', ')}.</p>` : '<p class="small muted">Cuando practiques, aquí salen los temas donde más fallas.</p>'}
          ${wrongM.length ? `<div class="mol-grid">${wrongM.map(m => `<a class="mchip" href="#resolver/${m.id}">${fm(m)}</a>`).join('')}</div>
          <button class="btn c" id="repWrong">Practicar las que fallé</button>` : ''}
        </div>
      </section>
    </div>`;
    const rw = document.getElementById('repWrong');
    if (rw) rw.onclick = () => { prac = null; startRound(wrongM.map(m => m), true); go('practica'); };
    // demostración: una molécula que pasa de enlaces sencillos a la estructura final
    const demos = ['CO2', 'HCN', 'NO3m1', 'NH3', 'H2CO', 'CO3m2', 'BF3', 'SO3m2'].map(id => BYID[id]).filter(Boolean);
    let k = 0, phase = 0;
    clearInterval(demoT);
    const box = document.getElementById('demo');
    const draw = () => {
      if (!document.body.contains(box)) { clearInterval(demoT); return; }
      const m = demos[k % demos.length], an = analyze(m);
      const st = phase === 0 ? an.initial : an.final;
      const nb = new Set(), nl = new Set();
      if (phase === 1) { an.final.ord.forEach((o, i) => { if (o !== an.initial.ord[i]) nb.add(i); }); an.final.lone.forEach((l, i) => { if (l !== an.initial.lone[i]) nl.add(i); }); }
      else m.atoms.forEach((a, i) => nl.add(i));
      box.innerHTML = `<div style="display:grid;gap:6px;justify-items:center">${svgLewis(m, st, { cf: phase ? 'nz' : false, newBonds: nb, newLone: nl, scale: 1.15 })}<p class="lw-cap">${fm(m)} · ${phase === 0 ? `${an.total} e⁻ con enlaces sencillos` : an.changed ? 'pares movidos: estructura final' : 'estructura final'}</p></div>`;
      if (phase === 1 || !an.changed) { k++; phase = 0; } else phase = 1;
    };
    draw();
    demoT = setInterval(draw, 2600);
  }

  /* ================= TEORÍA ================= */
  const TH = [['basico', 'Lo básico'], ['pasos', 'Los pasos'], ['multiple', 'Sencillo y múltiple'], ['iones', 'Iones poliatómicos'], ['cf', 'Carga formal'], ['resonancia', 'Resonancia'], ['excepciones', 'Excepciones'], ['rpecv', 'Formas (RPECV)'], ['errores', 'Cuidado con…']];
  let thTab = 'basico';
  const WKX = ['CO2', 'CCl4', 'H2O', 'NH4p1', 'HCN', 'SO3m2'], RWX = ['O3', 'ClNO2', 'HNO3', 'NO3m1', 'CO3m2', 'NO2m1', 'HCO2m1'];
  const WK = { id: 'CO2', shown: 1 }, RW = { id: 'O3', shown: 1 };
  const lw = (id, st = 'final', o = {}) => { const m = BYID[id], an = analyze(m); return svgLewis(m, st === 'final' ? an.final : st === 'initial' ? an.initial : st, Object.assign({ cf: 'nz' }, o)); };
  function atomDots(s) {
    // símbolo de Lewis del átomo: primero un electrón por lado, luego se aparean
    const v = Math.min(8, EL[s].val), side = [0, 0, 0, 0];
    for (let i = 0; i < v; i++) side[i % 4]++;
    const w = s.length > 1 ? 19 : 13, pos = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    const d = side.map((n, k) => { const [x, y] = pos[k], cx = x * (w + 6), cy = y * 21; if (!n) return ''; if (n === 1) return `<circle class="dt" cx="${cx}" cy="${cy}" r="2.8"/>`; const px = y ? 4 : 0, py = x ? 4 : 0; return `<circle class="dt" cx="${cx - px}" cy="${cy - py}" r="2.8"/><circle class="dt" cx="${cx + px}" cy="${cy + py}" r="2.8"/>`; }).join('');
    return `<svg class="lewis" viewBox="${-w - 14} -30 ${2 * w + 28} 60" width="${2 * w + 28}" height="60" role="img" aria-label="Símbolo de Lewis de ${s}: ${EL[s].val} puntos"><text class="at" x="0" y="1">${s}</text>${d}</svg>`;
  }
  function vTeoria(arg) {
    if (arg && TH.some(t => t[0] === arg)) thTab = arg;
    const chips = `<div class="chips" role="tablist">${TH.map(([k, n]) => `<button class="chip" role="tab" data-t="${k}" aria-pressed="${k === thTab}">${n}</button>`).join('')}</div>`;
    app.innerHTML = `<div class="view"><div class="hero-h"><h1>Teoría</h1><p>Todo lo que necesitas para dibujar estructuras de Lewis, por partes.</p></div>${chips}<div id="th" class="view"></div></div>`;
    app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { thTab = b.dataset.t; app.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); paintTh(); });
    paintTh();
  }
  function paintTh() {
    const th = document.getElementById('th');
    const C = {
      basico: () => `
        <div class="th-head"><div><h2>Enlace químico y estructura de Lewis</h2><p class="def">En un <b>enlace químico</b> las fuerzas de atracción mantienen unidos a los átomos. Hay tres tipos: <b>iónico</b>, <b>covalente</b> y <b>metálico</b>.</p></div>
          <div class="lw-box">${lw('CCl4', 'final', { scale: 1 })}<p class="lw-cap">Estructura de Lewis del CCl<sub>4</sub></p></div></div>
        <div class="rules">
          <div class="rule"><div class="ic">⚭</div><div><h3>Enlace covalente</h3><p>Los átomos <b>comparten</b> pares de electrones. Se da entre no metales.</p></div></div>
          <div class="rule"><div class="ic">8</div><div><h3>Regla del octeto</h3><p>Los átomos tienden a ganar, perder o compartir electrones hasta estar rodeados por <b>ocho electrones de valencia</b>, como los gases nobles (el He tiene 2).</p></div></div>
          <div class="rule"><div class="ic">:</div><div><h3>Par enlazante y par solitario</h3><p>Un <b>par compartido</b> (enlace) se dibuja como una raya. Un <b>par no compartido</b> (solitario o no enlazante) se dibuja como dos puntos.</p></div></div>
          <div class="rule"><div class="ic">H</div><div><h3>El hidrógeno</h3><p>Solo necesita <b>2 electrones</b> (un enlace). Por eso nunca es el átomo central.</p></div></div>
        </div>
        <div class="card stack"><h3>Electrones de valencia según el grupo</h3>
          <p>Los electrones de valencia son los del último nivel. En los grupos A, el número del grupo te los da: grupo 1A = 1, 2A = 2, 3A = 3 … 7A = 7, 8A = 8.</p>
          <div class="tbl"><table class="stk"><thead><tr><th>Grupo</th><th>e⁻ de valencia</th><th>Elementos</th><th>Símbolo de Lewis</th></tr></thead><tbody>
          ${[[1, ['H']], [2, ['Be']], [13, ['B', 'Al']], [14, ['C', 'Si', 'Sn']], [15, ['N', 'P', 'As']], [16, ['O', 'S', 'Se']], [17, ['F', 'Cl', 'Br', 'I']], [18, ['Xe']]].map(([g, els]) =>
            `<tr><td class="t" data-l="Grupo" style="--k:var(--c)">${g} (${g > 2 ? g - 10 : g}A)</td><td data-l="e⁻ de valencia"><b>${EL[els[0]].val}</b></td><td data-l="Elementos">${els.join(', ')}</td><td data-l="Lewis">${atomDots(els[0])}</td></tr>`).join('')}
          </tbody></table></div></div>
        <div class="card stack"><h3>Cuántos enlaces suele formar cada átomo</h3>
          <p class="small muted">Sale de cuántos electrones le faltan para el octeto.</p>
          <div class="tbl"><table class="stk"><thead><tr><th>Átomo</th><th>Enlaces</th><th>Pares solitarios</th><th>Ejemplo</th></tr></thead><tbody>
          ${[['H', 1, 0, 'HF'], ['C', 4, 0, 'CH4'], ['N', 3, 1, 'NH3'], ['O', 2, 2, 'H2O'], ['F, Cl, Br, I', 1, 3, 'HF'], ['B', 3, 0, 'BF3']].map(([a, b, p, ex]) => `<tr><td class="t" data-l="Átomo" style="--k:var(--c)">${a}</td><td data-l="Enlaces">${b}</td><td data-l="Pares solitarios">${p}</td><td data-l="Ejemplo">${fm(BYID[ex])}</td></tr>`).join('')}
          </tbody></table></div></div>
        <div class="card stack"><h3>Electronegatividad: quién va en el centro</h3>
          <p>El átomo central es el <b>MENOS electronegativo</b> (sin contar el H). No hay que saberse números: se mira la tabla periódica. El <b>flúor (F)</b>, arriba a la derecha, es el más electronegativo. <b>Mientras más lejos del F</b> esté un átomo (más a la izquierda o más abajo), menos electronegativo es.</p>
          ${ptThumb()}
          <ul class="clean"><li>CCl<sub>4</sub>: el C está más a la izquierda que el Cl → C en el centro.</li><li>IO<sub>3</sub><sup>−</sup>: el I está muchas filas más abajo que el O → I en el centro.</li><li>Si un átomo aparece una sola vez en la fórmula, casi siempre ese es el central.</li></ul>
          <p class="small muted">Átomos con forma diatómica (siempre en pares): H₂, N₂, O₂, F₂, Cl₂, Br₂, I₂.</p></div>`,
      pasos: () => `<div class="th-head"><div><h2>Cómo se dibuja una estructura de Lewis</h2><p class="def">Siempre los mismos 6 pasos. Escoge una molécula y toca <b>Siguiente paso</b>: se va dibujando como en tu cuaderno.</p></div><div class="lw-box">${lw(WK.id)}</div></div>
        <div class="card stack"><span class="field-l">Ejemplo</span><div class="chips">${WKX.map(id => `<button class="chip" data-wk="${id}" aria-pressed="${WK.id === id}">${fm(BYID[id])}</button>`).join('')}</div></div>
        <div id="walk" style="--c:var(--c-teoria)"></div>
        <div class="note">¿Quieres verlo con otra molécula? En <a href="#resolver">Resolver</a> cualquier molécula sale con estos mismos pasos.</div>`,
      multiple: () => `
        <div class="th-head"><div><h2>Enlace covalente sencillo y múltiple</h2><p class="def">En un <b>enlace sencillo</b> se comparte <b>un par</b> (una raya). Para completar su octeto, algunos átomos comparten más de un par: dos pares = <b>enlace doble</b>, tres pares = <b>enlace triple</b>.</p></div>
          <div class="lw-box"><div class="lw-row">${lw('O2')}${lw('N2')}</div><p class="lw-cap">O<sub>2</sub> (doble) y N<sub>2</sub> (triple)</p></div></div>
        <div class="rules">
          <div class="rule"><div class="ic">—</div><div><h3>Sencillo</h3><p>2 e⁻ compartidos. Ej.: H–Cl, los enlaces del CH<sub>4</sub>.</p></div></div>
          <div class="rule"><div class="ic">=</div><div><h3>Doble</h3><p>4 e⁻ compartidos. Ej.: O=C=O.</p></div></div>
          <div class="rule"><div class="ic">≡</div><div><h3>Triple</h3><p>6 e⁻ compartidos. Ej.: N≡N, H–C≡N.</p></div></div>
          <div class="rule"><div class="ic">?</div><div><h3>¿Cuándo hace falta?</h3><p>Cuando, después de poner todos los electrones, el átomo central <b>no completa su octeto</b>. Entonces se mueve un par solitario de un átomo de afuera para compartirlo con el central.</p></div></div>
        </div>
        <div class="card stack"><h3>Ejemplo: CO<sub>2</sub></h3>
          <div class="lw-row">${lw('CO2', 'initial', { cf: 'nz' })}<span class="arrow">→</span>${lw('CO2')}</div>
          <p>Con enlaces sencillos, el C solo tiene 4 e⁻ y las cargas formales son O = 1−, C = 2+. Se mueve un par de cada O: quedan dos enlaces dobles y todas las C.F en 0.</p></div>
        <div class="card stack"><h3>Ejemplo: HCN</h3>
          <div class="lw-row">${lw('HCN', 'initial', { cf: 'nz' })}<span class="arrow">→</span>${lw('HCN')}</div>
          <p>El H va afuera porque solo forma un enlace. El C no completa el octeto con enlaces sencillos: se forman tres pares compartidos con el N (enlace triple).</p></div>
        <div class="note"><b>Si los electrones no alcanzan</b> para completar todos los octetos, se forman enlaces múltiples: los átomos de afuera comparten un par más con el central.</div>`,
      iones: () => `
        <div class="th-head"><div><h2>Iones poliatómicos</h2><p class="def">Son grupos de átomos unidos por enlaces covalentes que tienen <b>carga</b>. Su estructura va entre <b>corchetes</b> con la carga afuera, arriba a la derecha.</p></div>
          <div class="lw-box"><div class="lw-row">${lw('NH4p1')}${lw('NH2m1')}</div></div></div>
        <div class="rules">
          <div class="rule"><div class="ic" style="color:var(--neg)">−</div><div><h3>Ion negativo: se SUMAN</h3><p>Ganó electrones. NH<sub>2</sub><sup>−</sup>: 5 + 1×2 = 7, <b>+ 1</b> = 8 e⁻.</p></div></div>
          <div class="rule"><div class="ic" style="color:var(--pos)">+</div><div><h3>Ion positivo: se RESTAN</h3><p>Perdió electrones. NH<sub>4</sub><sup>+</sup>: 5 + 1×4 = 9, <b>− 1</b> = 8 e⁻.</p></div></div>
        </div>
        <div class="card stack"><h3>Ion clorito, ClO<sub>2</sub><sup>−</sup></h3>${(() => { const an = analyze(BYID.ClO2m1); return `${calcBlock(an)}<div class="lw-row">${svgLewis(an.m, an.octetSet[0], { cf: 'nz' })}<span class="arrow">→</span>${resRow(an.m, an.finals)}</div>
          <p class="small">Con solo enlaces sencillos (octeto) las C.F son Cl = 1+ y O = 1−. Como el Cl es del periodo 3 puede tener más de 8 e⁻: con un enlace doble las C.F quedan más pequeñas (solo un O con 1−). Pregúntale a tu profe cuál de las dos quiere; la app acepta ambas en la práctica.</p>`; })()}</div>
        <div class="note">La suma de las cargas formales de un ion es igual a su carga. En NH<sub>4</sub><sup>+</sup>: N = 1+, cada H = 0 → total 1+ ✓.</div>`,
      cf: () => {
        const an = analyze(BYID.HCN);
        return `<div class="th-head"><div><h2>Carga formal (C.F)</h2><p class="def">Es la carga que tendría el átomo en la molécula si todos los pares de electrones se compartieran por igual.</p>
          <p class="def" style="font-family:var(--f-d);font-weight:800">C.F = e⁻ de valencia − (puntos + rayas del átomo)</p></div>
          <div class="lw-box">${lw('NO3m1')}</div></div>
        <div class="card stack"><h3>Las reglas</h3><ul class="clean">
          <li>En una <b>molécula neutra</b> la suma de las C.F es <b>0</b>.</li>
          <li>En un <b>ion</b> la suma de las C.F es igual a la <b>carga del ion</b>.</li>
          <li>Las C.F deben ser <b>tan pequeñas como sea posible</b>.</li>
          <li>Las C.F negativas deben estar sobre los átomos <b>más electronegativos</b> (los más cercanos al F).</li>
          <li>Estructuras con C.F del <b>mismo signo en átomos vecinos</b> son poco probables.</li></ul></div>
        <div class="card stack"><h3>Cómo se cuenta</h3><p>Cada punto es 1 electrón y cada raya cuenta como <b>1</b> para el átomo (el enlace tiene 2, uno para cada átomo). Por eso se traza una <b>raya atravesada</b> en medio de cada enlace: separa lo que le toca a cada átomo.</p>
          <div class="lw-row">${svgLewis(an.m, an.final, { cf: 'all' })}${cfTable(an.m, an.final)}</div>
          <p class="small">N: 5 e⁻ de valencia − (2 puntos + 3 rayas) = 0. C: 4 − (0 + 4) = 0.</p></div>
        <div class="card stack"><h3>Para escoger entre dos estructuras</h3><div class="lw-row">${lw('CO2', 'initial', { cf: 'nz' })}<span class="arrow">vs</span>${lw('CO2')}</div><p>La segunda es la correcta: todas sus C.F son 0.</p></div>`;
      },
      resonancia: () => {
        const o3 = analyze(BYID.O3);
        return `<div class="th-head"><div><h2>Estructuras de resonancia</h2><p class="def">A veces se puede dibujar <b>más de una estructura de Lewis</b> correcta para la misma molécula: los átomos están en el mismo lugar y solo cambia dónde va el enlace doble. Se unen con una flecha de dos puntas (↔).</p></div>
          <div class="lw-box">${resRow(o3.m, o3.finals, { scale: .85 })}<p class="lw-cap">Ozono, O<sub>3</sub></p></div></div>
        <div class="card stack"><h3>Cómo se hace, paso a paso</h3><span class="field-l">Moléculas sin carga</span><div class="chips">${RWX.filter(id => !BYID[id].q).map(id => `<button class="chip" data-rw="${id}" aria-pressed="${RW.id === id}">${fm(BYID[id])}</button>`).join('')}</div><span class="field-l">Iones</span><div class="chips">${RWX.filter(id => BYID[id].q).map(id => `<button class="chip" data-rw="${id}" aria-pressed="${RW.id === id}">${fm(BYID[id])}</button>`).join('')}</div></div>
        <div id="rwalk" style="--c:var(--c-teoria)"></div>
        <div class="card stack"><h3>¿Cuándo hay resonancia?</h3><ul class="clean"><li>Hace falta un enlace doble y hay <b>varios átomos iguales</b> que lo pueden formar con el central.</li><li>Se pasa de una estructura a otra moviendo solo electrones, <b>nunca átomos</b>.</li><li>Las estructuras tienen las mismas (o casi las mismas) cargas formales.</li><li>Ejemplos: ${['O3', 'NO3m1', 'CO3m2', 'NO2m1', 'HCO2m1', 'SCNm1', 'OCNm1', 'N2O'].map(id => fm(BYID[id])).join(', ')}.</li></ul></div>
        <div class="card stack"><h3>Cuidado</h3><ul class="clean"><li>No es resonancia si cambias de lugar un átomo (eso es otra molécula).</li><li>Cada estructura debe tener el mismo total de electrones.</li><li>Cuando el doble enlace no puede ir en otro lugar (como en CO<sub>2</sub> o HCN), no hay resonancia.</li></ul></div>`;
      },
      excepciones: () => {
        const ex = [['impar', 'NO2', '1. Número impar de electrones', 'En algunas moléculas el número total de electrones es impar. Es imposible aparearlos todos y no se logra un octeto alrededor de todos los átomos.'],
          ['menos', 'BF3', '2. Menos de un octeto', 'Hay menos de ocho electrones alrededor de un átomo. Es relativamente raro y suele pasar en compuestos de boro, aluminio y berilio.'],
          ['mas', 'PCl5', '3. Más de un octeto', 'Hay más de ocho electrones en la capa de valencia de un átomo. Pasa con átomos del periodo 3 en adelante (P, S, Cl, Br, I, Xe), que pueden tener 10, 12 o hasta 14 electrones.']];
        return `<div class="th-head"><div><h2>Excepciones a la regla del octeto</h2><p class="def">La regla del octeto falla en muchas situaciones con enlaces covalentes. Hay tres tipos principales.</p></div><div class="lw-box">${lw('SF6', 'final', { scale: .8 })}<p class="lw-cap">SF<sub>6</sub>: el S tiene 12 e⁻</p></div></div>
        ${ex.map(([k, id, t, d]) => { const an = analyze(BYID[id]); return `<div class="card stack"><h3>${t}</h3><p>${d}</p><div class="lw-row">${resRow(an.m, an.finals.slice(0, 1))}${calcBlock(an)}</div><div class="verdict no"><i>!</i>${E.octetText(an)}</div>${(o => o.length ? `<p class="small muted">Otros: ${o.join(', ')}</p>` : '')(POOL.filter(m => analyze(m).octet === k && m.id !== id).slice(0, 7).map(m => fm(m)))}</div>`; }).join('')}`;
      },
      rpecv: () => `
        <div class="th-head"><div><h2>Formas de las moléculas (teoría RPECV)</h2><p class="def">RPECV = repulsión de pares de electrones de la capa de valencia. Los <b>grupos de electrones</b> alrededor del átomo central se separan lo más posible.</p></div><div class="lw-box">${lw('H2CO')}<p class="lw-cap">H<sub>2</sub>CO: 3 grupos → planar trigonal, 120°</p></div></div>
        <div class="rules">
          <div class="rule"><div class="ic">1</div><div><h3>Dibuja la estructura de Lewis</h3><p>Sin ella no se puede saber la forma.</p></div></div>
          <div class="rule"><div class="ic">2</div><div><h3>Cuenta los grupos del central</h3><p>Cada enlace (sencillo, doble o triple) es <b>1 grupo</b>. Cada par solitario es <b>1 grupo</b>.</p></div></div>
          <div class="rule"><div class="ic">3</div><div><h3>Geometría de los grupos</h3><p>2 → lineal, 3 → planar trigonal, 4 → tetraédrica.</p></div></div>
          <div class="rule"><div class="ic">4</div><div><h3>La forma</h3><p>Se nombra solo con los átomos enlazados. Si hay pares solitarios, la forma cambia (piramidal, angular).</p></div></div>
        </div>
        ${shapeTable()}
        <a class="btn c" href="#formas">Verlas en 3D</a>`,
      errores: () => {
        const tips = [
          ['Restar o sumar la carga al revés', 'NO<sub>2</sub><sup>+</sup>: 5 + 12 = 17, y como es <b>positivo</b> se resta: 17 − 1 = <b>16</b> e⁻ (no 18).', 'NO2p1'],
          ['Contar mal los átomos', 'HNO<sub>2</sub> tiene <b>2</b> oxígenos: O = 6 × 2 = 12. Total 1 + 5 + 12 = <b>18</b> e⁻.', 'HNO2'],
          ['Usar mal los e⁻ de valencia', 'El S está en el grupo 6A: tiene <b>6</b> e⁻ de valencia. SO<sub>3</sub><sup>2−</sup>: 6 + 18 + 2 = <b>26</b> e⁻.', 'SO3m2'],
          ['Poner afuera el átomo central', 'En IO<sub>3</sub><sup>−</sup> el I es el menos electronegativo (está más lejos del F, varias filas abajo): va <b>en el centro</b> con los tres O unidos a él (no O=O=O).', 'IO3m1'],
          ['Poner el H en el centro', 'El H solo forma un enlace, siempre va afuera: H–C≡N.', 'HCN'],
          ['Olvidar los corchetes del ion', 'Los iones van entre corchetes con la carga afuera.', 'CNm1'],
          ['Contar las rayas como 2 en la C.F', 'Para la carga formal cada raya vale 1 para el átomo. En el CO: C = 4 − (2 + 3) = 1−.', 'CO']];
        return `<div class="th-head"><div><h2>Cuidado con…</h2><p class="def">Los errores más comunes al dibujar estructuras de Lewis.</p></div><div class="lw-box">${lw('IO3m1')}</div></div>
        <div class="grid2">${tips.map(([t, d, id]) => `<div class="card stack"><h3>${t}</h3><p>${d}</p><div class="lw-box">${lw(id, 'final', { scale: .8 })}</div></div>`).join('')}</div>`;
      }
    };
    th.innerHTML = C[thTab]();
    ptScroll();
    const mountW = () => { const w = document.getElementById('walk'); if (w) walkUI(w, walkSteps(BYID[WK.id]), WK); const r = document.getElementById('rwalk'); if (r) walkUI(r, resWalk(BYID[RW.id]), RW); };
    th.querySelectorAll('[data-wk]').forEach(b => b.onclick = () => { WK.id = b.dataset.wk; WK.shown = 1; paintTh(); });
    th.querySelectorAll('[data-rw]').forEach(b => b.onclick = () => { RW.id = b.dataset.rw; RW.shown = 1; paintTh(); });
    mountW();
  }
  function shapeTable() {
    const rows = [['2', 0, 'CO2'], ['3', 0, 'BF3'], ['3', 1, 'NO2m1'], ['4', 0, 'CH4'], ['4', 1, 'NH3'], ['4', 2, 'H2O'], ['5', 0, 'PCl5'], ['5', 1, 'SF4'], ['5', 2, 'ClF3'], ['5', 3, 'XeF2'], ['6', 0, 'SF6'], ['6', 1, 'BrF5'], ['6', 2, 'XeF4']];
    return `<div class="tbl"><table class="stk ftbl"><thead><tr><th>Grupos</th><th>Pares solitarios</th><th>Geometría de los grupos</th><th>Forma</th><th>Ángulo</th><th>Ejemplo</th></tr></thead><tbody>
      ${rows.map(([g, lp, id]) => { const s = E.SHAPES[g + '-' + lp]; return `<tr><td data-l="Grupos">${g}</td><td data-l="Pares solitarios">${lp}</td><td data-l="Geometría">${s[0]}</td><td class="t" data-l="Forma">${s[1]}</td><td data-l="Ángulo">${s[2]}</td><td data-l="Ejemplo"><a href="#formas/${id}">${fm(BYID[id])}</a></td></tr>`; }).join('')}
    </tbody></table></div><p class="small muted">Las de 2, 3 y 4 grupos son las más comunes. Las de 5 y 6 grupos aparecen con las excepciones de más de un octeto.</p>`;
  }

  /* ================= TARJETAS ================= */
  const DECKS = {
    conceptos: { name: 'Conceptos', a: 'Término', b: 'Definición', cards: [
      ['Enlace covalente', 'Enlace en el que dos átomos <b>comparten</b> pares de electrones (entre no metales).'],
      ['Regla del octeto', 'Los átomos tienden a ganar, perder o compartir electrones hasta tener <b>8 electrones de valencia</b>.'],
      ['Electrones de valencia', 'Los electrones del <b>último nivel</b>; en los grupos A son el número del grupo.'],
      ['Estructura de Lewis', 'Dibujo con todos los átomos y sus electrones de valencia: <b>pares compartidos</b> (rayas) y <b>no compartidos</b> (puntos).'],
      ['Par solitario', 'Par de electrones que <b>no se comparte</b> (no enlazante); se dibuja con dos puntos.'],
      ['Átomo central', 'El <b>menos electronegativo</b>: el que está más lejos del F en la tabla (sin contar el H, que nunca es central).'],
      ['Enlace doble', 'Se comparten <b>dos pares</b> de electrones (4 e⁻).'],
      ['Enlace triple', 'Se comparten <b>tres pares</b> de electrones (6 e⁻).'],
      ['Carga formal', 'e⁻ de valencia − (puntos + rayas del átomo). Debe ser <b>lo más pequeña posible</b>.'],
      ['Suma de las C.F', 'En una molécula neutra es <b>0</b>; en un ion es <b>la carga del ion</b>.'],
      ['Ion poliatómico', 'Grupo de átomos con <b>carga</b>; va entre <b>corchetes</b>. Negativo: se suman e⁻; positivo: se restan.'],
      ['Resonancia', 'Cuando se pueden dibujar <b>varias estructuras válidas</b> cambiando solo dónde va el enlace múltiple (↔).'],
      ['Número impar de electrones', 'Excepción: no se pueden aparear todos los electrones. Ej.: NO<sub>2</sub>.'],
      ['Menos de un octeto', 'Excepción: un átomo con menos de 8 e⁻. Boro, aluminio, berilio. Ej.: BF<sub>3</sub>.'],
      ['Más de un octeto', 'Excepción: más de 8 e⁻ en un átomo del periodo 3 en adelante. Ej.: PCl<sub>5</sub>.'],
      ['RPECV', 'Repulsión de pares de electrones de la capa de valencia: los grupos de electrones se separan <b>lo más posible</b>.'],
      ['Grupo de electrones', 'Cada <b>enlace</b> (sencillo, doble o triple) o cada <b>par solitario</b> del átomo central.']] },
    enlaces: { name: 'Enlaces que forma', a: 'Átomo', b: 'Enlaces y pares solitarios', cards: [['H', '1 enlace, 0 pares solitarios'], ['C', '4 enlaces, 0 pares solitarios'], ['N', '3 enlaces, 1 par solitario'], ['O', '2 enlaces, 2 pares solitarios'], ['F, Cl, Br, I', '1 enlace, 3 pares solitarios'], ['B', '3 enlaces, 0 pares (solo 6 e⁻)'], ['S', '2 enlaces, 2 pares solitarios (o más de un octeto)'], ['P', '3 enlaces, 1 par solitario (o 5 enlaces)']].map(([a, b]) => [a, b]) },
    formas: { name: 'Formas (RPECV)', a: 'Grupos del central', b: 'Forma y ángulo', cards: Object.entries(E.SHAPES).filter(([k]) => k !== '2-1').map(([k, s]) => { const [g, lp] = k.split('-'); return [`${g} grupos, ${lp} ${lp === '1' ? 'par solitario' : 'pares solitarios'}`, `<b>${s[1]}</b> · ${s[2]}`]; }) }
  };
  let fc = null;
  function vTarjetas() {
    const deckChips = Object.entries(DECKS).map(([k, d]) => { const known = Object.values(store.cards[k] || {}).filter(v => v === 'ok').length; return `<button class="chip" data-d="${k}" aria-pressed="${fc?.deck === k}">${d.name} <span class="muted small">${known}/${d.cards.length}</span></button>`; }).join('');
    app.innerHTML = `<div class="view"><div class="hero-h"><h1>Tarjetas</h1><p>Toca la tarjeta para voltearla y di si te la sabías. Las que no, vuelven a salir unas tarjetas después.</p></div>
      <div class="stack"><div class="chips">${deckChips}</div>
      <div class="seg" role="group" aria-label="Dirección">${[['ab', 'A → B'], ['ba', 'B → A'], ['mix', 'Mezclado']].map(([k, n]) => `<button data-dir="${k}" aria-pressed="${(fc?.dir || 'ab') === k}">${n}</button>`).join('')}</div></div>
      <div id="fcz"></div></div>`;
    app.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { startDeck(b.dataset.d, fc?.dir || 'ab'); vTarjetas(); });
    app.querySelectorAll('[data-dir]').forEach(b => b.onclick = () => { startDeck(fc?.deck || 'conceptos', b.dataset.dir); vTarjetas(); });
    if (!fc || !DECKS[fc.deck]) startDeck('conceptos', 'ab');
    if (!app.querySelector('[data-d][aria-pressed=true]')) app.querySelector(`[data-d=${fc.deck}]`).setAttribute('aria-pressed', 'true');
    paintCard();
  }
  function startDeck(deck, dir) {
    const d = DECKS[deck];
    fc = { deck, dir, q: shuffle(d.cards.map((c, i) => ({ i, rev: dir === 'ba' || (dir === 'mix' && Math.random() < .5) }))), flip: false, done: 0, list: false };
  }
  function paintCard() {
    const z = document.getElementById('fcz'), d = DECKS[fc.deck];
    if (fc.list) {
      z.innerHTML = `<div class="row" style="margin-bottom:12px"><button class="btn" id="fcBack">Volver a las tarjetas</button></div><div class="fc-list">${d.cards.map(c => `<div class="fc-mini"><b>${c[0]}</b><span>${c[1]}</span></div>`).join('')}</div>`;
      document.getElementById('fcBack').onclick = () => { fc.list = false; paintCard(); };
      return;
    }
    if (!fc.q.length) {
      z.innerHTML = `<div class="fc-stage"><div class="fc"><div class="front">¡Terminaste el mazo!</div><div class="back">${fc.done} tarjetas repasadas.</div></div><div class="row"><button class="btn c" id="fcAgain">Otra vez</button><button class="btn" id="fcList">Ver la lista</button></div></div>`;
      document.getElementById('fcAgain').onclick = () => { startDeck(fc.deck, fc.dir); paintCard(); };
      document.getElementById('fcList').onclick = () => { fc.list = true; paintCard(); };
      return;
    }
    const cur = fc.q[0], c = d.cards[cur.i];
    const front = cur.rev ? c[1] : c[0], back = cur.rev ? c[0] : c[1];
    const extra = '';
    z.innerHTML = `<div class="fc-stage">
      <button class="fc" id="fcCard" aria-label="Voltear tarjeta"><span class="tag c corner-k">${cur.rev ? d.b : d.a}</span>
        <div class="front">${front}</div>${fc.flip ? `<div class="side">${cur.rev ? d.a : d.b}</div><div class="back">${back}</div>${extra}` : '<div class="side">Toca para ver la respuesta</div>'}</button>
      <div class="row">${fc.flip ? `<button class="btn" id="fcNo">No me la sabía</button><button class="btn c" id="fcOk">Me la sabía</button>` : `<button class="btn c" id="fcFlip">Voltear</button>`}<button class="btn" id="fcList">Ver la lista</button></div>
      <p class="small muted">Quedan ${fc.q.length} · repasadas ${fc.done}</p></div>`;
    const flip = () => { fc.flip = !fc.flip; paintCard(); };
    document.getElementById('fcCard').onclick = flip;
    const fb = document.getElementById('fcFlip'); if (fb) fb.onclick = flip;
    document.getElementById('fcList').onclick = () => { fc.list = true; paintCard(); };
    const mark = ok => {
      store.cards[fc.deck] = store.cards[fc.deck] || {};
      store.cards[fc.deck][cur.i] = ok ? 'ok' : 'no'; save();
      fc.q.shift(); fc.done++; fc.flip = false;
      if (!ok) fc.q.splice(Math.min(3, fc.q.length), 0, cur);
      paintCard();
    };
    const no = document.getElementById('fcNo'), ok = document.getElementById('fcOk');
    if (no) no.onclick = e => { fxAt(e.currentTarget, 'bad'); mark(false); };
    if (ok) ok.onclick = e => { fxAt(e.currentTarget, 'good'); mark(true); };
  }

  /* ================= PRÁCTICA ================= */
  let prac = null;
  let setup = { tema: 'todo', origen: 'mix', n: 8 };
  function poolFor(tema, origen) {
    let p = POOL.filter(m => tema === 'todo' || analyze(m).temas.includes(tema));
    if (origen === 'mias') p = p.filter(MINE);
    if (origen === 'nuevas') p = p.filter(m => !MINE(m));
    return p;
  }
  function startRound(list, fixed) {
    let qs;
    if (fixed) qs = list;
    else {
      const p = poolFor(setup.tema, setup.origen);
      if (setup.origen === 'mix') {
        const mine = shuffle(p.filter(MINE)), news = shuffle(p.filter(m => !MINE(m)));
        const nm = Math.min(mine.length, Math.round(setup.n / 3));
        qs = [...mine.slice(0, nm), ...news.slice(0, setup.n - nm)];
        if (qs.length < setup.n) qs.push(...mine.slice(nm, nm + setup.n - qs.length));
        qs = shuffle(qs);
      } else qs = shuffle([...p]).slice(0, setup.n);
    }
    prac = { qs, i: 0, res: [], q: null };
    nextQ();
  }
  function stepsFor(m, an) {
    const s = ['total'];
    if (an.centrals.length === 1 && m.atoms.length > 2 && !m.given) s.push('central');
    s.push('armar', 'cf', 'octeto');
    return s;
  }
  const STEPN = { total: 'Electrones', central: 'Central', armar: 'Estructura', cf: 'Carga formal', octeto: 'Octeto' };
  function nextQ() {
    if (prac.i >= prac.qs.length) { prac.q = null; return; }
    const m = prac.qs[prac.i], an = analyze(m);
    prac.q = { m, an, steps: stepsFor(m, an), k: 0, ok: {}, checked: false, num: '', built: skel(m), sel: null, use: an.final, cfSel: {}, choice: null, hint: false };
  }
  function vPractica() {
    if (prac && prac.q) return paintQ();
    if (prac && !prac.q && prac.res.length) return paintResults();
    const temaChips = [['todo', 'Todo'], ...Object.entries(TEMAS)].map(([k, n]) => `<button class="chip" data-tema="${k}" aria-pressed="${setup.tema === k}">${n} <span class="muted small">${poolFor(k, setup.origen).length}</span></button>`).join('');
    app.innerHTML = `<div class="view"><div class="hero-h"><h1>Práctica</h1><p>Cada molécula se resuelve paso a paso, como en tu cuaderno, y cada paso se corrige con explicación.</p></div>
      <div class="card setup">
        <div><span class="field-l">Tema</span><div class="chips">${temaChips}</div></div>
        <div><span class="field-l">Ejercicios</span><div class="seg">${[['mix', 'Mezclados'], ['mias', 'Solo de mis hojas'], ['nuevas', 'Solo nuevos']].map(([k, n]) => `<button data-or="${k}" aria-pressed="${setup.origen === k}">${n}</button>`).join('')}</div>
          <p class="small muted" style="margin-top:6px">Mezclados: un tercio de la guía, tu práctica y el libro; el resto son moléculas nuevas del mismo tipo.</p></div>
        <div><span class="field-l">Cantidad</span><div class="seg">${[5, 8, 12].map(n => `<button data-n="${n}" aria-pressed="${setup.n === n}">${n}</button>`).join('')}</div></div>
        <div class="stack"><p class="small">Pasos: <b>1</b> total de e⁻ · <b>2</b> átomo central · <b>3</b> armar la estructura (toca enlaces y átomos) · <b>4</b> cargas formales · <b>5</b> ¿cumple el octeto?</p>
        <button class="btn c" id="go">Empezar</button></div>
      </div></div>`;
    app.querySelectorAll('[data-tema]').forEach(b => b.onclick = () => { setup.tema = b.dataset.tema; vPractica(); });
    app.querySelectorAll('[data-or]').forEach(b => b.onclick = () => { setup.origen = b.dataset.or; vPractica(); });
    app.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { setup.n = +b.dataset.n; vPractica(); });
    document.getElementById('go').onclick = () => { const p = poolFor(setup.tema, setup.origen); if (!p.length) return; startRound(); paintQ(); };
  }
  function hintFor(q, st) {
    const { m, an } = q;
    return {
      total: `Multiplica los e⁻ de valencia de cada elemento por cuántos átomos hay (${an.counts.map(c => `${c.el}: grupo ${EL[c.el].ga}`).join(', ')}).${m.q ? (m.q < 0 ? ' Es un ion negativo: suma la carga.' : ' Es un ion positivo: resta la carga.') : ''}`,
      central: 'Busca en la tabla el que está más lejos del F (más a la izquierda o más abajo). El H nunca va en el centro.',
      armar: `Usa ${an.total} e⁻ en total. Primero completa los octetos de los átomos de afuera; lo que sobre va al central. Si el central no llega a 8, convierte pares en enlaces dobles o triples.`,
      cf: 'C.F = e⁻ de valencia − (puntos + rayas de ese átomo). Cada raya cuenta 1.',
      octeto: 'Cuenta los electrones alrededor del central: cada punto vale 1 y cada raya vale 2.'
    }[st];
  }
  function paintQ() {
    const q = prac.q, { m, an } = q, st = q.steps[q.k];
    const stepper = `<div class="stepper">${q.steps.map((s, i) => `<span class="${i === q.k && !q.checked ? 'on' : q.ok[s] === true ? 'ok' : q.ok[s] === false ? 'no' : i === q.k ? 'on' : ''}">${i + 1}. ${STEPN[s]}</span>`).join('')}</div>`;
    const head = `<div class="q-top"><span class="tag c">Molécula ${prac.i + 1} de ${prac.qs.length}${m.src !== 'nuevo' ? ' · ' + SRC[m.src] : ''}</span><button class="btn" id="quit">Terminar</button></div>
      ${ptThumb(new Set(m.atoms.map(a => a.el)))}
      <div class="pbar"><i style="width:${(prac.i + q.k / q.steps.length) / prac.qs.length * 100}%"></i></div>`;
    let body = '', fb = '';
    const title = `<div class="q-text">${{ total: '¿Cuántos electrones de valencia hay en total en', central: '¿Cuál es el átomo central de', armar: 'Arma la estructura de Lewis de', cf: 'Escoge la carga formal de cada átomo en', octeto: '¿El átomo central cumple la regla del octeto en' }[st]} ${fm(m)}${st === 'armar' || st === 'cf' ? '.' : '?'}${m.note && st !== 'total' ? ` <span class="muted small">(${m.note})</span>` : ''}</div>`;
    if (st === 'total') {
      body = `<div class="row"><span class="numshow${q.num ? ' f' : ''}">${q.num || '?'}</span><span class="muted">e⁻</span></div>
        ${q.checked ? '' : `<div class="numpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-k="${n}">${n}</button>`).join('')}<button class="alt" data-k="del" aria-label="Borrar uno">⌫</button><button class="alt" data-k="clr" style="grid-column:span 4">Borrar</button></div>`}`;
      if (q.checked) fb = `${q.ok.total ? '' : `<p>Tu respuesta: ${q.num || '—'} e⁻. Son <b>${an.total} e⁻</b>.</p>`}${calcBlock(an)}`;
    } else if (st === 'central') {
      const els = [...new Set(m.atoms.map(a => a.el))];
      const right = m.atoms[an.cMain].el;
      body = `<div class="opts els">${els.map(s => `<button class="opt etile${q.checked ? (s === right ? ' ok' : s === q.choice ? ' no' : '') : ''}" data-c="${s}" ${q.checked ? 'disabled' : ''}><b>${s}</b><span>${EL[s].name}</span></button>`).join('')}</div>`;
      if (q.checked) fb = `<p>${E.centralText(an)}</p><div class="lw-box">${svgLewis(m, skel(m), {})}</div>`;
    } else if (st === 'armar') {
      const used = q.built.lone.reduce((a, b) => a + b, 0) + 2 * q.built.ord.reduce((a, b) => a + b, 0);
      body = `<div class="help-edit"><span><b>Toca un enlace</b>: sencillo → doble → triple</span><span><b>Toca un átomo</b>: agrega un par de puntos${an.total % 2 ? ' (o un punto: el total es impar)' : ''}</span></div>
        <div class="lw-box" id="ed">${svgLewis(m, q.checked ? q.built : q.built, { edit: !q.checked, scale: 1.25, cf: false, bracket: true })}</div>
        <div class="row"><span class="counter ${used > an.total ? 'over' : used === an.total ? 'ok' : ''}">Electrones usados: ${used} de ${an.total}</span>${q.checked ? '' : '<button class="btn" id="reset">Reiniciar</button>'}</div>`;
      if (q.checked) {
        const diag = diagnose(q);
        fb = `${q.ok.armar ? (diag.alt ? `<p>${diag.alt}</p>` : '') : `<ul class="clean">${diag.list.map(x => `<li>${x}</li>`).join('')}</ul>`}
          <p><b>Procedimiento:</b> primero, enlaces sencillos y octetos afuera:</p><div class="lw-box">${svgLewis(m, an.initial, { cf: 'nz' })}</div>
          <p>${E.multipleText(an)}</p>${an.changed ? `<div class="lw-box">${resRow(m, an.finals)}</div>` : ''}
          ${an.expandedByChoice ? `<p class="small">También es válida la que cumple el octeto:</p><div class="lw-box">${resRow(m, an.octetSet, { max: 2 })}</div>` : ''}`;
      }
    } else if (st === 'cf') {
      const tags = {}, cnt = {};
      const idx = m.atoms.map((a, i) => i).filter(i => m.atoms[i].el !== 'H');
      const per = {}; idx.forEach(i => { per[m.atoms[i].el] = (per[m.atoms[i].el] || 0) + 1; });
      idx.forEach(i => { const s = m.atoms[i].el; cnt[s] = (cnt[s] || 0) + 1; tags[i] = per[s] > 1 ? String(cnt[s]) : ''; });
      const cf = E.cfOf(m, q.use);
      const tagShow = {}; idx.forEach(i => { if (tags[i]) tagShow[i] = tags[i]; });
      body = `<div class="lw-box">${svgLewis(m, q.use, { tags: tagShow, scale: 1.1, cut: true })}</div>
        <div class="cfpick">${idx.map(i => `<div class="cfrow"><span class="a">${m.atoms[i].el}${tags[i] ? `<small> ${tags[i]}</small>` : ''}</span><div class="cfopts">${[-2, -1, 0, 1, 2].map(v => {
          const sel = q.cfSel[i] === v; let cls = '';
          if (q.checked) cls = v === cf[i] ? 'ok' : sel ? 'no' : '';
          return `<button data-i="${i}" data-v="${v}" aria-pressed="${sel}" class="${cls}" ${q.checked ? 'disabled' : ''}>${cfTxt(v)}</button>`;
        }).join('')}</div></div>`).join('')}</div>
        ${m.atoms.some(a => a.el === 'H') ? '<p class="small muted">Los H siempre quedan con C.F = 0 (1 − 1 = 0).</p>' : ''}`;
      if (q.checked) fb = `<div class="cf-wrap">${cfTable(m, q.use)}<div class="lw-box">${svgLewis(m, q.use, { cf: 'all' })}</div></div><p class="small">Suma de las C.F: ${cf.reduce((a, b) => a + b, 0) === 0 ? '0 (molécula neutra) ✓' : cfTxt(cf.reduce((a, b) => a + b, 0)) + ' = carga del ion ✓'}</p>`;
    } else if (st === 'octeto') {
      const right = an.ocOf(q.use);
      body = `<div class="lw-box">${svgLewis(m, q.use, { cf: 'nz', scale: 1.1 })}</div><div class="opts text">${Object.entries(OCT).map(([k, n]) => `<button class="opt${q.checked ? (k === right ? ' ok' : k === q.choice ? ' no' : '') : ''}" data-o="${k}" ${q.checked ? 'disabled' : ''}>${n}</button>`).join('')}</div>`;
      if (q.checked) fb = `<p>${E.octetText(an, q.use)}</p>${an.shape ? `<p class="small">Forma: ${an.shape.groups} grupos (${an.shape.bonded} enlazados y ${an.shape.lp} ${an.shape.lp === 1 ? 'par solitario' : 'pares solitarios'}) → <b>${an.shape.name}</b>. <a href="#formas/${m.id}">Verla en 3D</a></p>` : ''}`;
    }
    const okNow = q.ok[st];
    const isLast = q.k === q.steps.length - 1;
    app.innerHTML = `<div class="view"><div class="card q-card">${head}${stepper}${title}${body}
      ${q.hint && !q.checked ? `<div class="hint">${hintFor(q, st)}</div>` : ''}
      ${q.checked ? `<div class="fbk${okNow ? '' : ' no'}"><h3>${okNow ? '¡Correcto!' : 'No es correcto'}</h3>${fb}</div>` : ''}
      <div class="row">${q.checked ? `<button class="btn c" id="next">${isLast ? (prac.i + 1 < prac.qs.length ? 'Siguiente molécula' : 'Ver resultado') : 'Siguiente paso'}</button>` : `<button class="btn c" id="check">Comprobar</button><button class="btn" id="hint">Pista</button>`}</div>
    </div></div>`;
    ptScroll();
    // eventos
    document.getElementById('quit').onclick = () => { finishRound(true); };
    const hb = document.getElementById('hint'); if (hb) hb.onclick = () => { q.hint = true; paintQ(); };
    app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === 'del') q.num = q.num.slice(0, -1); else if (k === 'clr') q.num = ''; else if (q.num.length < 3) q.num += k; paintQ(); });
    app.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { q.choice = b.dataset.c; app.querySelectorAll('[data-c]').forEach(x => x.style.borderColor = x === b ? 'var(--c)' : ''); });
    app.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { q.choice = b.dataset.o; app.querySelectorAll('[data-o]').forEach(x => x.style.borderColor = x === b ? 'var(--c)' : ''); });
    app.querySelectorAll('.cfopts [data-i]').forEach(b => b.onclick = () => { q.cfSel[+b.dataset.i] = +b.dataset.v; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
    const ed = document.getElementById('ed');
    if (ed && !q.checked) ed.addEventListener('click', e => {
      const t = e.target;
      if (t.dataset.b != null) {
        const k = +t.dataset.b, [i, j] = m.bonds[k];
        if (m.atoms[i].el === 'H' || m.atoms[j].el === 'H') { toast(ed, 'El H solo puede formar un enlace sencillo.'); return; }
        q.built.ord[k] = q.built.ord[k] % 3 + 1;
      } else if (t.dataset.a != null) {
        const i = +t.dataset.a, step = an.total % 2 ? 1 : 2;
        q.built.lone[i] = q.built.lone[i] + step > 6 ? 0 : q.built.lone[i] + step;
      } else return;
      paintQ();
    });
    const rs = document.getElementById('reset'); if (rs) rs.onclick = () => { q.built = skel(m); paintQ(); };
    const ck = document.getElementById('check');
    if (ck) ck.onclick = () => {
      let ok;
      if (st === 'total') { if (!q.num) return; ok = +q.num === an.total; }
      else if (st === 'central') { if (!q.choice) return; ok = q.choice === m.atoms[an.cMain].el; }
      else if (st === 'armar') { const k = E.keyOf(q.built); const hit = an.accepted.find(s => E.keyOf(s) === k); ok = !!hit; if (hit) q.use = hit; }
      else if (st === 'cf') { const cf = E.cfOf(m, q.use); const idx = m.atoms.map((a, i) => i).filter(i => m.atoms[i].el !== 'H'); if (idx.some(i => q.cfSel[i] == null)) { toast(ck, 'Falta escoger la C.F de algún átomo.'); return; } ok = idx.every(i => q.cfSel[i] === cf[i]); }
      else if (st === 'octeto') { if (!q.choice) return; ok = q.choice === an.ocOf(q.use); }
      q.ok[st] = ok; q.checked = true;
      fxAt(ck, ok ? 'good' : 'bad');
      paintQ();
    };
    const nx = document.getElementById('next');
    if (nx) nx.onclick = () => {
      if (q.k < q.steps.length - 1) { q.k++; q.checked = false; q.choice = null; q.hint = false; paintQ(); return; }
      // fin de la molécula
      const all = q.steps.every(s => q.ok[s]);
      prac.res.push({ m, ok: { ...q.ok }, steps: q.steps, all });
      for (const t of an.temas) { const s = store.topics[t] || (store.topics[t] = { ok: 0, n: 0 }); s.n++; if (all) s.ok++; }
      store.wrong[m.id] = all ? Math.max(0, (store.wrong[m.id] || 0) - 1) : (store.wrong[m.id] || 0) + 1;
      save();
      prac.i++; nextQ();
      if (prac.q) paintQ(); else paintResults();
    };
  }
  function toast(el, msg) {
    const t = document.createElement('div'); t.className = 'hint'; t.textContent = msg; t.style.marginTop = '8px';
    el.after(t); setTimeout(() => t.remove(), 2200);
  }
  function diagnose(q) {
    const { m, an, built } = q, out = [];
    const used = built.lone.reduce((a, b) => a + b, 0) + 2 * built.ord.reduce((a, b) => a + b, 0);
    if (used !== an.total) out.push(`Usaste ${used} e⁻ y deben ser <b>${an.total}</b>${used > an.total ? ': sobran' : ': faltan'} ${Math.abs(used - an.total)}.`);
    const bo = E.bondSum(m, built.ord);
    const bad = m.atoms.map((a, i) => ({ a, i, e: built.lone[i] + 2 * bo[i] })).filter(x => x.a.el === 'H' ? x.e !== 2 : (!E.DEF.has(x.a.el) && x.e < 8 && !(an.total % 2 && x.i === an.cMain)));
    const grp = {};
    for (const x of bad) { const k = x.a.el + '|' + x.e; grp[k] = (grp[k] || 0) + 1; }
    for (const [k, n] of Object.entries(grp)) { const [el, e] = k.split('|'); out.push(`${n > 1 ? `Los ${n} ${el} quedan` : `${el} queda`} con ${e} e⁻ ${el === 'H' ? '(el H lleva 2)' : '(les falta para el octeto)'.replace('les', n > 1 ? 'les' : 'le')}.`); }
    const over = m.atoms.map((a, i) => ({ a, i, e: built.lone[i] + 2 * bo[i] })).filter(x => x.e > 8 && EL[x.a.el].period < 3);
    for (const x of over) out.push(`${x.a.el} tiene ${x.e} e⁻: los átomos del periodo 2 no pueden pasar de 8.`);
    if (!out.length) out.push('Todos tienen su octeto, pero las cargas formales no son las más pequeñas posibles: prueba a mover el enlace múltiple a otro átomo.');
    let alt = '';
    const hit = an.accepted.find(s => E.keyOf(s) === E.keyOf(built));
    if (hit) {
      if (an.expandedByChoice && an.octetSet.includes(hit)) alt = 'Esta es la estructura que cumple el octeto. Con el central del periodo 3 también se puede bajar la carga formal con enlaces dobles (abajo).';
      else if (an.finals.length > 1) alt = `Es una de las ${an.finals.length} estructuras de resonancia.`;
    }
    return { list: out, alt };
  }
  function finishRound(early) {
    if (early && prac && prac.q && prac.q.k > 0) { /* la molécula a medias no cuenta */ }
    if (prac) prac.q = null;
    if (!prac || !prac.res.length) { prac = null; vPractica(); return; }
    paintResults();
  }
  function paintResults() {
    const r = prac.res, okN = r.filter(x => x.all).length;
    const stepsOk = r.reduce((a, x) => a + x.steps.filter(s => x.ok[s]).length, 0), stepsN = r.reduce((a, x) => a + x.steps.length, 0);
    app.innerHTML = `<div class="view"><div class="card stack" style="justify-items:start">
      <span class="tag c">Resultado</span><div class="score">${okN}/${r.length}</div>
      <p>moléculas perfectas · ${stepsOk} de ${stepsN} pasos bien (${Math.round(stepsOk / stepsN * 100)}%)</p>
      <div class="row"><button class="btn c" id="again">Otra ronda</button>${okN < r.length ? '<button class="btn" id="redo">Repetir las que fallé</button>' : ''}<button class="btn" id="cfg">Cambiar tema</button></div></div>
      <div class="res-list">${r.map(x => `<div class="res${x.all ? '' : ' no'}"><span class="k">${x.all ? '✓' : '✗'}</span><div class="stack" style="gap:6px"><div class="row">${fm(x.m)} <span class="muted small">${x.steps.map(s => `${STEPN[s]} ${x.ok[s] ? '✓' : '✗'}`).join(' · ')}</span> <a class="small" href="#resolver/${x.m.id}">Ver resuelta</a></div></div></div>`).join('')}</div></div>`;
    document.getElementById('again').onclick = () => { startRound(); paintQ(); };
    const rd = document.getElementById('redo'); if (rd) rd.onclick = () => { startRound(r.filter(x => !x.all).map(x => x.m), true); paintQ(); };
    document.getElementById('cfg').onclick = () => { prac = null; vPractica(); };
  }

  /* ================= RESOLVER ================= */
  let rs = { m: null, shown: 1, txt: '', q: 0, err: '' };
  function vResolver(arg) {
    if (arg && BYID[arg]) { rs.m = BYID[arg]; rs.shown = 6; }
    const groups = ['guia', 'hoja', 'libro', 'nuevo'].map(g => `<details class="ref" ${g === 'guia' || g === 'hoja' ? 'open' : ''}><summary>${SRC[g]}</summary><div class="mol-grid" style="margin-top:10px">${uniqByKeyIn(g).map(m => `<button class="mchip" data-m="${m.id}" aria-pressed="${rs.m?.key === m.key}">${fm(m)}</button>`).join('')}</div></details>`).join('');
    const kb = ['H', 'B', 'C', 'N', 'O', 'F', 'Si', 'P', 'S', 'Cl', 'Se', 'Br', 'I', 'Xe', 'Be', 'Al', 'As', 'Sn'].map(s => `<button data-e="${s}">${s}</button>`).join('') + [2, 3, 4, 5, 6].map(n => `<button class="alt" data-e="${n}">${n}</button>`).join('') + '<button class="alt" data-e="del" aria-label="Borrar uno">⌫</button>';
    app.innerHTML = `<div class="view"><div class="hero-h"><h1>Resolver</h1><p>Escoge una molécula o escribe una fórmula. Sale todo el procedimiento, paso a paso.</p></div>
      <div class="grid2" style="align-items:start">
        <div class="card stack mol-pick">${groups}</div>
        <div class="card stack"><h3>Escribir una fórmula</h3>
          <div class="fin"><input id="fx" inputmode="none" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="SO2" value="${esc(rs.txt)}" aria-label="Fórmula"><span class="prev">${rs.txt ? `<span class="fm">${fhtml(rs.txt, rs.q)}</span>` : ''}</span></div>
          <div class="kb">${kb}</div>
          <div><span class="field-l small">Carga</span><div class="seg">${[-3, -2, -1, 0, 1, 2].map(v => `<button data-q="${v}" aria-pressed="${rs.q === v}">${v === 0 ? '0' : E.qtxt(v) || (v > 0 ? '+' : '−')}</button>`).join('')}</div></div>
          <button class="btn c" id="solve">Resolver</button>${rs.err ? `<p class="err">${rs.err}</p>` : ''}
          <p class="small muted">Funciona con moléculas que tienen un átomo central (AXₙ), como SO₂, PCl₄⁺, XeF₄, HNO₃ o H₂SO₄.</p></div>
      </div>
      <div id="sol" class="view"></div></div>`;
    app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { rs.m = BYID[b.dataset.m]; rs.shown = 1; rs.err = ''; vResolver(); document.getElementById('sol').scrollIntoView({ behavior: 'smooth' }); });
    const inp = document.getElementById('fx');
    const sync = () => { rs.txt = inp.value; app.querySelector('.prev').innerHTML = rs.txt ? `<span class="fm">${fhtml(rs.txt.replace(/[^A-Za-z0-9]/g, ''), rs.q)}</span>` : ''; };
    inp.oninput = sync;
    app.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { const k = b.dataset.e; inp.value = k === 'del' ? inp.value.slice(0, -1) : inp.value + k; sync(); });
    app.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { rs.q = +b.dataset.q; app.querySelectorAll('[data-q]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); sync(); });
    document.getElementById('solve').onclick = () => {
      const r = E.fromFormula(inp.value, rs.q);
      if (r.err) { rs.err = r.err; rs.m = null; } else { rs.err = ''; rs.m = r.m; rs.shown = 1; }
      vResolver(); const s = document.getElementById('sol'); if (s && rs.m) s.scrollIntoView({ behavior: 'smooth' });
    };
    if (rs.m) paintSol();
  }
  function uniqByKeyIn(g) { const s = new Set(); return MOLS.filter(m => m.src === g && !s.has(m.key) && s.add(m.key)); }
  function paintSol() {
    const m = rs.m, an = analyze(m), sol = document.getElementById('sol');
    store.solved[m.key] = 1; save();
    const bondsE = 2 * m.bonds.length;
    const termLone = an.terminals.reduce((a, i) => a + an.initial.lone[i], 0);
    const cenLone = an.centrals.reduce((a, i) => a + an.initial.lone[i], 0);
    const nb = new Set(), nl = new Set();
    an.final.ord.forEach((o, i) => { if (o !== an.initial.ord[i]) nb.add(i); });
    an.final.lone.forEach((l, i) => { if (l !== an.initial.lone[i]) nl.add(i); });
    const S = [
      ['Suma los electrones de valencia', `${calcBlock(an)}`],
      ['Átomo central y enlaces sencillos', `<p>${E.centralText(an)}</p><div class="lw-box">${svgLewis(m, skel(m), { scale: 1.1 })}</div><p class="small">${m.bonds.length} enlaces sencillos × 2 = ${bondsE} e⁻.</p>`],
      ['Completa los octetos afuera y lo que sobra va al central', `<div class="lw-box">${svgLewis(m, an.initial, { scale: 1.1, newLone: new Set(m.atoms.map((a, i) => i)) })}</div>
        <p class="small">Enlaces: ${bondsE} e⁻ · pares en los átomos de afuera: ${termLone} e⁻${cenLone ? ` · en el central: ${cenLone} e⁻` : ''} → ${bondsE} + ${termLone}${cenLone ? ' + ' + cenLone : ''} = <b>${bondsE + termLone + cenLone}</b> ${bondsE + termLone + cenLone === an.total ? '✓' : ''}</p>`],
      ['Carga formal', `<div class="cf-wrap"><div class="lw-box">${svgLewis(m, an.initial, { cf: 'all' })}</div>${cfTable(m, an.initial)}</div>
        <p class="small">${an.ocOf(an.initial) === 'si' && !an.changed ? 'Todo cuadra.' : an.ocOf(an.initial) !== 'si' && an.ocOf(an.initial) !== 'mas' ? `El central tiene menos de 8 e⁻${an.final !== an.initial && an.changed ? ': hay que formar enlaces múltiples.' : '.'}` : an.changed ? 'Las cargas formales se pueden hacer más pequeñas.' : ''}</p>`],
      ['Enlaces múltiples (si hacen falta)', `<p>${E.multipleText(an)}</p>${an.changed ? `<div class="cf-wrap"><div class="lw-box">${svgLewis(m, an.final, { cf: 'all', newBonds: nb, newLone: nl })}</div>${cfTable(m, an.final, 'C.F')}</div>` : ''}`],
      ['Estructura final', `<div class="lw-box">${resRow(m, an.finals, { scale: 1.1 })}</div>
        ${an.resonance ? `<p class="small">${an.finals.length} estructuras de resonancia${an.finals.some(s => !s.best) ? '; la primera es la más estable (C.F negativa en el átomo más cercano al F)' : ''}.</p>` : ''}
        ${an.expandedByChoice ? `<p class="small">Si tu profe pide que el central cumpla el octeto, esta también es válida:</p><div class="lw-box">${resRow(m, an.octetSet, { max: 2, scale: .9 })}</div>` : ''}
        <div class="verdict ${an.octet === 'si' ? 'si' : 'no'}"><i>${an.octet === 'si' ? '✓' : '!'}</i><span>${E.octetText(an)}${an.octet !== 'si' ? `<br><span class="small">Excepción: ${EXC[an.octet]}.</span>` : ''}</span></div>
        ${an.shape ? `<p>Forma: ${an.shape.groups} grupos de electrones en el central → <b>${an.shape.name}</b> (${an.shape.angle}). <a href="#formas/${m.id}">Verla en 3D</a></p>` : ''}`]
    ];
    sol.innerHTML = `<div class="hero-h"><h2>${fm(m)}</h2><div class="row"><button class="btn" id="prevS" ${rs.shown <= 1 ? 'disabled' : ''}>Paso anterior</button><button class="btn c" id="nextS" ${rs.shown >= 6 ? 'disabled' : ''}>Siguiente paso</button><button class="btn" id="allS">Ver todo</button></div></div>
      <div class="steps-v" style="--c:var(--c-resolver)">${S.map(([t, b], i) => i < rs.shown ? `<div class="stp"><span class="n">${i + 1}</span><div class="body"><h3>${t}</h3>${b}</div></div>` : '').join('')}</div>`;
    document.getElementById('nextS').onclick = () => { rs.shown = Math.min(6, rs.shown + 1); paintSol(); const st = sol.querySelectorAll('.stp'); st[st.length - 1].scrollIntoView({ behavior: 'smooth', block: 'center' }); };
    document.getElementById('prevS').onclick = () => { rs.shown = Math.max(1, rs.shown - 1); paintSol(); };
    document.getElementById('allS').onclick = () => { rs.shown = 6; paintSol(); };
  }

  /* ================= FORMAS 3D ================= */
  const CPK = { H: '#f1f1f1', C: '#4a4f57', N: '#3a6fe0', O: '#e0403a', F: '#8fd14f', Cl: '#2fb84a', Br: '#a33b2a', I: '#7b3fa0', S: '#e6c229', P: '#f08a24', B: '#f5a3a3', Be: '#b8e04a', Al: '#b9a3a3', Si: '#d9b38c', Se: '#e09a2b', Xe: '#5fb7c9', Sn: '#7f8f9f', As: '#b07fe0', Ge: '#8f9f8f', Te: '#c08a3a' };
  const SIZE = { H: .32, C: .42, N: .42, O: .42, F: .4, Cl: .5, Br: .54, I: .58, S: .5, P: .5, B: .42, Be: .42, Al: .5, Si: .5, Se: .52, Xe: .56, Sn: .56, As: .52 };
  const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  function dirs(g) {
    const s3 = Math.sqrt(3) / 2, t = Math.sqrt(8 / 9);
    return {
      2: [[1, 0, 0], [-1, 0, 0]],
      3: [[0, 1, 0], [s3, -.5, 0], [-s3, -.5, 0]],
      4: [[0, 1, 0], [t, -1 / 3, 0], [-t / 2, -1 / 3, Math.sqrt(2 / 3)], [-t / 2, -1 / 3, -Math.sqrt(2 / 3)]],
      5: [[1, 0, 0], [-.5, 0, s3], [-.5, 0, -s3], [0, 1, 0], [0, -1, 0]],
      6: [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]]
    }[g].map(norm);
  }
  function build3d(m) {
    const an = analyze(m), sh = an.shape; if (!sh) return null;
    const c = sh.c, D = dirs(sh.groups);
    // pares solitarios: arriba (4 grupos), en el ecuador (5 grupos), opuestos (6 grupos)
    let lpIdx = [];
    if (sh.groups === 5) lpIdx = [0, 1, 2].slice(0, sh.lp);
    else if (sh.groups === 6) lpIdx = [0, 1].slice(0, sh.lp).concat(sh.lp > 2 ? [2] : []);
    else lpIdx = [...Array(sh.lp).keys()];
    if (sh.groups === 2 && sh.lp) lpIdx = [];
    const bondDirs = D.filter((d, i) => !lpIdx.includes(i));
    const lpDirs = lpIdx.map(i => D[i]);
    // si la forma es lineal con 5 grupos (XeF₂) los átomos van en los polos
    if (sh.groups === 5 && sh.lp === 3) { bondDirs.length = 0; bondDirs.push(D[3], D[4]); }
    if (sh.groups === 5 && sh.lp === 2) { bondDirs.length = 0; bondDirs.push(D[3], D[4], D[2]); }
    const nbs = an.nb[c];
    const atoms = [{ el: m.atoms[c].el, p: [0, 0, 0] }], sticks = [];
    nbs.forEach(([j, k], n) => {
      const d = bondDirs[n] || [1, 0, 0];
      const L = 1.55 + (SIZE[m.atoms[j].el] || .45) * .4;
      atoms.push({ el: m.atoms[j].el, p: d.map(x => x * L) });
      sticks.push({ a: 0, b: atoms.length - 1, o: an.final.ord[k] });
    });
    return { atoms, sticks, lps: lpDirs, sh, an };
  }
  let r3 = null;
  function stop3d() { if (r3) { cancelAnimationFrame(r3.raf); r3 = null; } }
  function start3d(cv, model) {
    stop3d();
    const ctx = cv.getContext('2d');
    const st = { yaw: .6, pitch: -.35, auto: true, raf: 0, drag: null };
    r3 = st;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fit = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); return r; };
    let R = fit();
    const ink = getComputedStyle(document.body).color;
    const probe = document.createElement('i'); probe.style.color = 'var(--dots)'; document.body.appendChild(probe);
    const lpCol = getComputedStyle(probe).color || '#8a6ff0'; probe.remove();
    const rot = p => {
      const [x, y, z] = p, cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
      const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
      const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
      return [x1, y2, z2];
    };
    const draw = () => {
      if (!document.body.contains(cv)) { stop3d(); return; }
      const W = R.width, H = R.height, S = Math.min(W, H) * .2, cx = W / 2, cy = H / 2;
      const proj = p => { const [x, y, z] = rot(p); const f = 6 / (6 - z); return { x: cx + x * S * f, y: cy - y * S * f, z, f }; };
      ctx.clearRect(0, 0, W, H);
      const items = [];
      for (const s of model.sticks) {
        const a = proj(model.atoms[s.a].p), b = proj(model.atoms[s.b].p);
        items.push({ z: (a.z + b.z) / 2 - .01, draw: () => {
          const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, px = -dy / l, py = dx / l;
          const offs = { 1: [0], 2: [-5, 5], 3: [-8, 0, 8] }[s.o];
          ctx.lineCap = 'round';
          for (const o of offs) { ctx.strokeStyle = '#9aa3b5'; ctx.lineWidth = s.o > 1 ? 5 : 8; ctx.beginPath(); ctx.moveTo(a.x + px * o, a.y + py * o); ctx.lineTo(b.x + px * o, b.y + py * o); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = s.o > 1 ? 1.5 : 2.5; ctx.beginPath(); ctx.moveTo(a.x + px * (o - 1), a.y + py * (o - 1)); ctx.lineTo(b.x + px * (o - 1), b.y + py * (o - 1)); ctx.stroke(); }
        } });
      }
      for (const d of model.lps) {
        const tip = proj(d.map(x => x * 1.25)), base = proj([0, 0, 0]);
        items.push({ z: rot(d)[2] * .9, draw: () => {
          const g = ctx.createRadialGradient(tip.x, tip.y, 2, tip.x, tip.y, S * .55 * tip.f);
          g.addColorStop(0, lpCol); g.addColorStop(1, 'transparent');
          ctx.globalAlpha = .75; ctx.fillStyle = g;
          ctx.beginPath(); ctx.ellipse((tip.x + base.x) / 2 + (tip.x - base.x) * .25, (tip.y + base.y) / 2 + (tip.y - base.y) * .25, S * .55 * tip.f, S * .34 * tip.f, Math.atan2(tip.y - base.y, tip.x - base.x), 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = .9; ctx.fillStyle = lpCol;
          const ang = Math.atan2(tip.y - base.y, tip.x - base.x), ox = -Math.sin(ang) * 5, oy = Math.cos(ang) * 5;
          ctx.beginPath(); ctx.arc(tip.x + ox, tip.y + oy, 3.4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(tip.x - ox, tip.y - oy, 3.4, 0, 7); ctx.fill();
          ctx.globalAlpha = 1;
        } });
      }
      for (const a of model.atoms) {
        const p = proj(a.p), r = (SIZE[a.el] || .45) * S * p.f;
        items.push({ z: p.z, draw: () => {
          const col = CPK[a.el] || '#999';
          const g = ctx.createRadialGradient(p.x - r * .35, p.y - r * .4, r * .1, p.x, p.y, r);
          g.addColorStop(0, '#ffffff'); g.addColorStop(.25, col); g.addColorStop(1, shade(col, -.45));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = a.el === 'H' || a.el === 'F' || a.el === 'S' || a.el === 'B' ? '#222' : '#fff';
          ctx.font = `800 ${Math.max(11, r * .7)}px Archivo, Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(a.el, p.x, p.y + 1);
        } });
      }
      items.sort((a, b) => a.z - b.z).forEach(i => i.draw());
      void ink;
      if (st.auto && !reduce) st.yaw += .008;
      st.raf = requestAnimationFrame(draw);
    };
    cv.onpointerdown = e => { st.drag = [e.clientX, e.clientY]; st.auto = false; cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = e => { if (!st.drag) return; st.yaw += (e.clientX - st.drag[0]) * .01; st.pitch = Math.max(-1.5, Math.min(1.5, st.pitch + (e.clientY - st.drag[1]) * .01)); st.drag = [e.clientX, e.clientY]; };
    cv.onpointerup = () => { st.drag = null; };
    addEventListener('resize', () => { if (r3 === st) R = fit(); });
    draw();
  }
  function shade(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255; const f = v => Math.max(0, Math.min(255, Math.round(v * (1 + k)))); return `rgb(${f(r)},${f(g)},${f(b)})`; }
  const F3 = POOL.filter(m => analyze(m).shape);
  let fsel = 'CH4', fq = null;
  function vFormas(arg) {
    if (arg && BYID[arg] && analyze(BYID[arg]).shape) fsel = arg;
    const m = BYID[fsel], model = build3d(m), sh = model.sh, an = model.an;
    const byShape = {};
    for (const x of F3) { const n = analyze(x).shape.name; (byShape[n] = byShape[n] || []).push(x); }
    app.innerHTML = `<div class="view"><div class="hero-h"><h1>Formas 3D</h1><p>Arrastra para girar la molécula. Los lóbulos de color son los pares solitarios del átomo central.</p></div>
      <div class="f3">
        <canvas class="c3" id="c3" aria-label="Modelo 3D de ${esc(E.ftext(m.f, m.q))}: ${sh.name}"></canvas>
        <div class="card stack"><div class="row">${fm(m)}<span class="tag c">${sh.groups} grupos</span></div>
          <div class="shape-name">${sh.name}</div>
          <p>Ángulo de enlace: <b>${sh.angle}</b> · Geometría de los grupos: <b>${sh.geo}</b></p>
          <div class="kvs"><div><b>${sh.groups}</b><span>grupos de e⁻</span></div><div><b>${sh.bonded}</b><span>átomos enlazados</span></div><div><b>${sh.lp}</b><span>pares solitarios</span></div></div>
          <div class="lw-box">${svgLewis(m, an.final, { cf: 'nz' })}</div>
          <p class="small">${sh.lp ? `${sh.lp === 1 ? 'El par solitario empuja' : 'Los ' + sh.lp + ' pares solitarios empujan'} a los átomos: por eso la forma no se llama igual que la geometría de los grupos.` : 'Sin pares solitarios en el central, la forma es igual a la geometría de los grupos.'}</p>
        </div>
      </div>
      <div class="card stack"><h3>Escoge una molécula</h3>${Object.entries(byShape).map(([n, list]) => `<div><span class="field-l small">${n}</span><div class="mol-grid">${list.map(x => `<button class="mchip" data-f="${x.id}" aria-pressed="${x.id === fsel}">${fm(x)}</button>`).join('')}</div></div>`).join('')}</div>
      <div class="card stack" id="fquiz"></div>
      ${shapeTable()}</div>`;
    app.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { fsel = b.dataset.f; vFormas(); });
    start3d(document.getElementById('c3'), model);
    paintFQuiz();
  }
  function paintFQuiz() {
    const z = document.getElementById('fquiz');
    if (!fq) { const m = F3[Math.floor(Math.random() * F3.length)]; const right = analyze(m).shape.name; const names = [...new Set(F3.map(x => analyze(x).shape.name))].filter(n => n !== right); fq = { m, right, opts: shuffle([right, ...shuffle(names).slice(0, 3)]), pick: null }; }
    const { m, right, opts, pick } = fq;
    z.innerHTML = `<h3>¿Qué forma tiene?</h3><div class="row"><span class="fm" style="font-size:28px">${fhtml(m.f, m.q)}</span>${pick ? `<div class="lw-box">${svgLewis(m, analyze(m).final, { cf: 'nz', scale: .8 })}</div>` : ''}</div>
      <div class="opts">${opts.map(o => `<button class="opt${pick ? (o === right ? ' ok' : o === pick ? ' no' : '') : ''}" data-s="${o}" ${pick ? 'disabled' : ''}>${o}</button>`).join('')}</div>
      ${pick ? `<p>${pick === right ? '¡Correcto!' : 'No.'} ${analyze(m).shape.groups} grupos de e⁻ en el central (${analyze(m).shape.bonded} enlazados, ${analyze(m).shape.lp} pares solitarios) → <b>${right}</b>.</p><div class="row"><button class="btn c" id="fnext">Otra</button><a class="btn" href="#formas/${m.id}" id="fsee">Verla en 3D</a></div>` : '<p class="small muted">Pista: dibuja la estructura de Lewis y cuenta los grupos del central.</p>'}
      <p class="small muted">Llevas ${store.shapes.ok} de ${store.shapes.n}.</p>`;
    z.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { fq.pick = b.dataset.s; store.shapes.n++; if (fq.pick === right) store.shapes.ok++; save(); fxAt(b, fq.pick === right ? 'good' : 'bad'); paintFQuiz(); });
    const nx = document.getElementById('fnext'); if (nx) nx.onclick = () => { fq = null; paintFQuiz(); };
    const se = document.getElementById('fsee'); if (se) se.onclick = () => { fq = null; };
  }

  route();
}

/* ===== App: vistas (tabla, teoría, tarjetas, práctica) ===== */
{
  const { EL, BY, T, WORD, PATTERN } = ENGINE;
  const app = document.getElementById('app');
  const KEY = 'tendencias-periodicas-v1';
  const TR = ['valencia', 'radio', 'ei', 'ea', 'en', 'metal'];
  const LBL = { valencia: 'Electrones de valencia', radio: 'Radio atómico', ei: 'Energía de ionización', ea: 'Afinidad electrónica', en: 'Electronegatividad', metal: 'Carácter metálico', mix: 'Todo junto' };
  const SHORT = { valencia: 'Valencia', radio: 'Radio', ei: 'Ionización', ea: 'Afinidad', en: 'Electroneg.', metal: 'Metálico', mix: 'Todo junto' };
  const cv = t => `var(--c-${t})`;

  /* ---------- progreso guardado ---------- */
  let store = { topics: {}, wrong: {}, cards: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') store = Object.assign(store, s); } catch (e) { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { } };

  /* ---------- colores de la tabla ---------- */
  const RANGE = {};
  for (const t of ['radio', 'ei', 'en', 'ea']) {
    const vs = EL.map(e => t === 'en' && e.tipo === 'gas noble' ? null : e[t === 'radio' ? 'rad' : t]).filter(v => v != null);
    RANGE[t] = [Math.min(...vs), Math.max(...vs)];
  }
  function level(e, t) {
    if (t === 'valencia') return e.val != null ? e.val / 8 : null;
    if (t === 'metal') return e.sint ? null : { metal: .9, metaloide: .5, 'no metal': .22, 'gas noble': .08 }[e.tipo];
    const v = t === 'radio' ? e.rad : t === 'en' ? (e.tipo === 'gas noble' ? null : e.en) : e[t];
    if (v == null) return null;
    const [a, b] = RANGE[t];
    return (v - a) / (b - a);
  }
  function tileStyle(e, t) {
    if (t === 'all') { const c = TIPO_C[e.tipo]; return e.sint ? { st: '', hot: false } : { st: `background:color-mix(in oklab, ${cv(c[0])} ${c[1]}%, var(--tile0))`, hot: false }; }
    const p = level(e, t);
    if (p == null) return { st: '', hot: false, none: true };
    const pc = Math.round(10 + p * 90);
    return { st: `background:color-mix(in oklab, ${cv(t)} ${pc}%, var(--tile0))`, hot: p > .52 };
  }
  function short(e, t) {
    if (t === 'radio') return e.rad ?? '';
    if (t === 'ei') return e.ei ?? '';
    if (t === 'en') return e.tipo === 'gas noble' || e.en == null ? '' : e.en.toFixed(1).replace('.', ',');
    if (t === 'ea') return e.ea == null ? '' : e.ea === 0 ? '≈0' : '−' + e.ea;
    if (t === 'valencia') return e.val ?? '';
    if (t === 'metal') return { metal: 'M', metaloide: 'Md', 'no metal': 'NM', 'gas noble': 'GN' }[e.tipo];
    return '';
  }
  function arrows(t) {
    const tr = T[t];
    const xUp = tr.periodo === 'aumenta';
    const yN = tr.grupo === 'permanece';
    const yUp = tr.grupo === 'aumenta';
    const x = `<div class="pt-x ${xUp ? 'r' : 'l'}">${xUp ? '' : '<span>aumenta</span>'}<span class="ar"></span>${xUp ? '<span>aumenta</span>' : ''}</div>`;
    const y = yN ? `<div class="pt-y n"><span>en el grupo: igual</span></div>` : `<div class="pt-y ${yUp ? 'd' : 'u'}">${yUp ? '<span>aumenta</span><span class="ar"></span>' : '<span class="ar"></span><span>aumenta</span>'}</div>`;
    return { x, y };
  }
  const TIPO_C = { metal: ['radio', 34], metaloide: ['valencia', 45], 'no metal': ['en', 40], 'gas noble': ['ea', 36] };
  function ptable(t, sel, sel2) {
    const cells = [];
    const pos = {};
    for (const e of EL) pos[e.row + '-' + e.gc] = e;
    for (let r = 1; r <= 10; r++) {
      for (let c = 1; c <= 18; c++) {
        if (r === 8) { cells.push('<span class="el gap" style="aspect-ratio:3/1"></span>'); continue; }
        const e = pos[r + '-' + c];
        if (!e) {
          if ((r === 6 || r === 7) && c === 3) cells.push(`<span class="el fslot" title="${r === 6 ? 'Lantánidos' : 'Actínidos'}">${r === 6 ? '57–71' : '89–103'}</span>`);
          else cells.push('<span class="el gap"></span>');
          continue;
        }
        const s = tileStyle(e, t);
        cells.push(`<button class="el${s.hot ? ' hot' : ''}${e.s === sel ? ' sel' : ''}${e.s === sel2 ? ' sel2' : ''}" data-s="${e.s}" style="${s.st}" aria-label="${e.name}"><small>${e.z}</small>${e.s}<em>${short(e, t)}</em></button>`);
      }
    }
    if (t === 'all') {
      const right = ['ei', 'ea', 'en', 'valencia'], left = ['radio', 'metal'];
      const tops = [...right, ...left].map(k => T[k].periodo === 'aumenta'
        ? `<div class="pt-x r" style="color:${cv(k)}"><span class="ar"></span><span>${LBL[k]} aumenta</span></div>`
        : `<div class="pt-x l" style="color:${cv(k)}"><span>${LBL[k]} aumenta</span><span class="ar"></span></div>`).join('');
      const sides = ['radio', 'metal', 'ei', 'ea', 'en'].map(k => T[k].grupo === 'aumenta'
        ? `<div class="pt-y d" style="color:${cv(k)}"><span>${LBL[k]} aumenta</span><span class="ar"></span></div>`
        : `<div class="pt-y u" style="color:${cv(k)}"><span class="ar"></span><span>${LBL[k]} aumenta</span></div>`).join('') +
        `<div class="pt-y n" style="color:${cv('valencia')}"><span>Valencia: igual en el grupo</span><span class="dash"></span></div>`;
      return `<div class="pt-wrap"><div class="pt-frame all"><div class="tops">${tops}</div><div class="sides">${sides}</div><div class="pt">${cells.join('')}</div></div></div>`;
    }
    const a = arrows(t);
    return `<div class="pt-wrap"><div class="pt-frame">${a.x}${a.y}<div class="pt">${cells.join('')}</div></div></div>`;
  }
  function legend(t) {
    if (t === 'all') return `<div class="legend">${Object.entries(TIPO_C).map(([n, c]) => `<span class="sw"><i style="background:color-mix(in oklab, ${cv(c[0])} ${c[1]}%, var(--tile0))"></i>${n}</span>`).join('')}<span>· cada flecha apunta hacia donde AUMENTA la propiedad de su color</span></div>`;
    if (t === 'metal') return `<div class="legend">${[['metal', .9], ['metaloide', .5], ['no metal', .22], ['gas noble', .08]].map(([n, p]) => `<span class="sw"><i style="background:color-mix(in oklab, ${cv(t)} ${Math.round(10 + p * 90)}%, var(--tile0))"></i>${n}</span>`).join('')}<span>· M = metal, Md = metaloide, NM = no metal</span></div>`;
    const u = { radio: 'pm (aprox.)', ei: 'kJ/mol', ea: 'kJ/mol liberados', en: 'escala de Pauling', valencia: 'electrones' }[t];
    return `<div class="legend"><span>menor</span><span class="bar"></span><span>mayor</span><span>· ${u}${t === 'valencia' ? ' (solo grupos A)' : ''}${t === 'en' ? ' (gases nobles sin valor)' : ''}</span></div>`;
  }
  function miniMap(t, small) {
    const pos = {}; for (const e of EL) if (e.row <= 7) pos[e.row + '-' + e.gc] = e;
    let h = '';
    for (let r = 1; r <= 7; r++) for (let c = 1; c <= 18; c++) {
      const e = pos[r + '-' + c];
      if (!e) { h += '<i class="gap"></i>'; continue; }
      const s = tileStyle(e, t); h += `<i style="${s.st}" title="${e.s}"></i>`;
    }
    if (small) return `<div class="mini">${h}</div>`;
    const a = arrows(t);
    return `<div class="mapbox">${a.x}${a.y}<div class="mini">${h}</div></div>`;
  }

  /* ---------- inicio: tabla interactiva ---------- */
  const ui = { trend: 'all', sel: 'Na', sel2: null, mode: 'ver' };
  function fmtProp(t, e) { return ENGINE.fmtVal(t, e); }
  function detail(e) {
    // electrones de valencia: los s y p del nivel más externo
    const SUPN = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
    const parse = c => [...c.matchAll(/(\d)([spdf])([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g)].map(m => [+m[1], m[2], +m[3].split('').map(c => SUPN[c]).join(''), m[0]]).filter(x => x[1] === 's' || x[1] === 'p');
    let subs = parse(ENGINE.config(e.z));
    if (!subs.length) subs = parse(ENGINE.config(e.z, { real: false })); // caso del Pd: se usa el orden de llenado
    const nMax = Math.max(...subs.map(x => x[0]));
    const outer = subs.filter(x => x[0] === nMax && (x[1] === 's' || x[1] === 'p'));
    const nVal = outer.reduce((a, x) => a + x[2], 0);
    const cfg = ENGINE.config(e.z), cfgA = ENGINE.config(e.z, { real: false });
    return `<div class="detail">
      <div class="big-el"><div class="big-tile" style="background:${ui.trend === 'all' ? 'var(--ink)' : cv(ui.trend)};color:var(--bg)"><small>${e.z}</small><b>${e.s}</b><span>${e.group ? 'grupo ' + e.group : e.fam}</span></div>
        <div class="stack" style="gap:4px"><h2>${e.name}</h2><p class="muted">${e.fam ? e.fam[0].toUpperCase() + e.fam.slice(1) : ''} · periodo ${e.period}</p></div></div>
      <dl class="kv">
        <dt>Configuración</dt><dd>${cfg}${cfg !== cfgA ? ` <span class="muted small">(excepción; por el orden de llenado sería ${cfgA})</span>` : ''}</dd>
        <dt>Familia</dt><dd>${e.group ? ENGINE.famLabel(e.group) : e.fam}</dd>
        <dt>Electrones de valencia</dt><dd>${nVal} <span class="muted small">(${outer.map(x => x[3]).join(' ')} del nivel ${nMax})</span></dd>
      </dl>
    </div>`;
  }
  function compare(a, b) {
    if (!b) return `<div class="stack"><h3>Comparar dos elementos</h3><p class="muted">Ya elegiste <b>${a.name}</b>. Ahora toca otro elemento en la tabla.</p></div>`;
    const rows = ['radio', 'ei', 'ea', 'en', 'metal'].map(t => {
      const c = ENGINE.trendCmp(t, a, b);
      let w, why;
      if (c) { w = c > 0 ? a : b; const l = w === a ? b : a; why = ENGINE.explainPair(t, w, l); if (!ENGINE.agrees(t, a, b)) why += ' (Ojo: aquí los datos reales no siguen la tendencia; ver valores.)'; }
      else {
        const va = ENGINE.val(t, a), vb = ENGINE.val(t, b);
        if (va == null || vb == null || va === vb) { w = null; why = t === 'en' ? 'Los gases nobles no tienen electronegatividad.' : 'No se puede decir con la tabla ni con los datos.'; }
        else { w = va > vb ? a : b; why = 'La tabla sola no decide (uno está más abajo y el otro más a la izquierda). Según los datos gana ' + w.s + '.'; }
      }
      const head = t === 'radio' ? 'Más grande' : t === 'metal' ? 'Más metálico' : 'Mayor ' + WORD[t];
      return `<div class="cmp-row" style="--k:${cv(t)}"><span class="muted">${head}</span><div><b>${w ? w.name + ' (' + w.s + ')' : '—'}</b><p class="small">${why}</p><p class="small muted">${a.s}: ${fmtProp(t, a)} · ${b.s}: ${fmtProp(t, b)}</p></div></div>`;
    }).join('');
    return `<div class="stack"><h3>${a.name} contra ${b.name}</h3><p class="small muted">${a.s}: ${ENGINE.where(a)} · ${b.s}: ${ENGINE.where(b)}</p>${rows}</div>`;
  }
  function progressCard() {
    const rows = TR.concat(['mix']).map(t => {
      const s = store.topics[t] || { ok: 0, n: 0 };
      const p = s.n ? Math.round(s.ok / s.n * 100) : 0;
      return `<div class="prog-r" style="--k:${cv(t)}"><span>${SHORT[t]}</span><span class="m"><i style="width:${p}%"></i></span><b>${s.n ? p + '%' : '—'}</b></div>`;
    }).join('');
    const weak = TR.concat(['mix']).filter(t => (store.topics[t] || {}).n >= 4).sort((a, b) => store.topics[a].ok / store.topics[a].n - store.topics[b].ok / store.topics[b].n).slice(0, 2).filter(t => store.topics[t].ok / store.topics[t].n < .8);
    const nw = Object.keys(store.wrong).length;
    return `<div class="card stack"><h3>Tu progreso</h3><div class="prog">${rows}</div>
      ${weak.length ? `<p class="small">Para repasar: ${weak.map(t => `<a href="#practica" data-start="${t}">${LBL[t]}</a>`).join(' y ')}.</p>` : '<p class="small muted">Haz unas rondas de práctica y aquí verás dónde fallas más.</p>'}
      ${nw ? `<button class="btn c" data-review>Repasar mis errores (${nw})</button>` : ''}</div>`;
  }
  function viewInicio() {
    setC(ui.trend);
    const a = BY[ui.sel], b = ui.sel2 ? BY[ui.sel2] : null;
    app.innerHTML = `<section class="view">
      <div class="hero">
        <div class="hero-h"><div class="stack" style="gap:8px"><h1>Tendencias periódicas</h1><p>Elige una tendencia: la tabla se colorea y las flechas dicen hacia dónde aumenta. Toca un elemento para ver sus datos o compara dos.</p></div>
          <div class="seg" role="group" aria-label="Modo"><button data-mode="ver" aria-pressed="${ui.mode === 'ver'}">Ver elemento</button><button data-mode="cmp" aria-pressed="${ui.mode === 'cmp'}">Comparar dos</button></div></div>
        <div class="chips" role="group" aria-label="Tendencia"><button class="chip" style="--k:var(--ink)" data-trend="all" aria-pressed="${ui.trend === 'all'}"><i></i>Todas juntas</button>${TR.map(t => `<button class="chip" style="--k:${cv(t)}" data-trend="${t}" aria-pressed="${ui.trend === t}"><i></i>${LBL[t]}</button>`).join('')}</div>
        ${ptable(ui.trend, ui.sel, ui.mode === 'cmp' ? ui.sel2 : null)}
        <p class="swipe">Desliza la tabla de lado para ver todas las columnas.</p>
        ${legend(ui.trend)}
      </div>
      <div class="grid2" style="align-items:start">
        <div class="card">${ui.mode === 'cmp' ? compare(a, b) : detail(a)}</div>
        <div class="stack" style="gap:16px">
          ${ui.trend === 'all' ? `<div class="card stack"><h3>Qué significa cada flecha</h3><div class="allnote">${TR.map(t => `<p style="--k:${cv(t)}"><b>${LBL[t]}:</b> ${PATTERN[t].split(': ').slice(1).join(': ')}</p>`).join('')}</div><a class="btn" href="#teoria-comparar">Ver la comparación completa</a></div>` :
          `<div class="card tint stack"><h3>${LBL[ui.trend]}</h3><p>${PATTERN[ui.trend]}</p><a class="btn" href="#teoria-${ui.trend}">Leer la explicación</a></div>`}
          ${progressCard()}
        </div>
      </div>
      <div class="grid3">
        <a class="go" href="#teoria" style="--k:var(--c-radio)"><h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/></svg>Teoría</h3><p class="muted">Cada tendencia por separado y al final todas comparadas.</p></a>
        <a class="go" href="#tarjetas" style="--k:var(--c-ea)"><h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/></svg>Tarjetas</h3><p class="muted">${CARDS.length} tarjetas: definiciones, direcciones y excepciones.</p></a>
        <a class="go" href="#practica" style="--k:var(--c-en)"><h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3 8-8"/><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/></svg>Práctica</h3><p class="muted">${ENGINE.BOOK.length} ejercicios del libro y de clase, más ejercicios nuevos sin fin.</p></a>
      </div>
    </section>`;
  }
  app.addEventListener('click', e => {
    if (route.v !== 'inicio') return;
    const tr = e.target.closest('[data-trend]'); if (tr) { ui.trend = tr.dataset.trend; FX.setTrend(ui.trend); viewInicio(); return; }
    const md = e.target.closest('[data-mode]'); if (md) { ui.mode = md.dataset.mode; ui.sel2 = null; viewInicio(); return; }
    const el = e.target.closest('.el[data-s]');
    if (el) {
      const s = el.dataset.s;
      if (ui.mode === 'cmp') { if (!ui.sel2 && s !== ui.sel) ui.sel2 = s; else { ui.sel = s; ui.sel2 = null; } }
      else ui.sel = s;
      const sx = scrollX, wrap = app.querySelector('.pt-wrap'), wl = wrap ? wrap.scrollLeft : 0;
      viewInicio();
      const w2 = app.querySelector('.pt-wrap'); if (w2) w2.scrollLeft = wl;
      if (matchMedia('(max-width: 680px)').matches) app.querySelector('.grid2 .card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  /* ---------- teoría ---------- */
  const SUBS = [['basico', 'Lo básico'], ['valencia', 'Valencia'], ['radio', 'Radio atómico'], ['ei', 'Ionización'], ['ea', 'Afinidad'], ['en', 'Electronegatividad'], ['metal', 'Carácter metálico'], ['comparar', 'Comparación']];
  const bars = (t, syms, fmt) => {
    const els = syms.map(s => BY[s]);
    const vals = els.map(e => ENGINE.val(t, e) ?? 0);
    const mx = Math.max(...vals.map(Math.abs)) || 1;
    return `<div class="bars">${els.map((e, i) => `<div class="bar-r"><span class="s">${e.s}</span><span class="m"><i style="width:${Math.max(2, Math.abs(vals[i]) / mx * 100)}%"></i></span><b>${fmt ? fmt(e) : ENGINE.fmtVal(t, e)}</b></div>`).join('')}</div>`;
  };
  const rule = (ic, h, v, txt) => `<div class="rule"><span class="ic">${ic}</span><div class="stack" style="gap:4px"><h3>${h}</h3><span class="v">${v}</span><p>${txt}</p></div></div>`;
  function classEx(t) {
    const list = ENGINE.BOOK.filter(q => q.src === 'clase' && q.topic === t);
    if (!list.length) return '';
    return `<div class="stack"><h3>Ejemplos de clase</h3><p class="muted small">Toca tu respuesta. Son los ejemplos de la PPT${t === 'ea' ? ' y de la hoja de afinidad electrónica' : ''}.</p>
      <div class="grid2">${list.map(q => `<div class="ex" data-ex="${q.id}"><span class="tag">${q.ref}</span><p class="q">${q.q}</p><div class="row">${q.opts.map(s => `<button class="btn" data-exs="${s}">${BY[s].name} (${s})</button>`).join('')}</div><div class="fb" hidden></div></div>`).join('')}</div></div>`;
  }
  function bookList(t) {
    const ids = ENGINE.BOOK.filter(q => q.src === 'libro' && q.topic === t).map(q => q.id.replace(/[a-eXYZ]+$/, ''));
    const u = [...new Set(ids)];
    return u.length ? `<p class="small muted">Del libro en la práctica: ${u.join(', ')}.</p>` : '';
  }
  const TH = {
    valencia: () => `
      <div class="th-head"><div><h2>Electrones de valencia</h2><p class="def">Son los electrones del <b>nivel más externo</b>: los que están en los orbitales s y p del nivel con el número cuántico principal más alto.</p>
        <p class="muted" style="margin-top:10px">En palabras sencillas: son los electrones "de afuera". Como son los que están más débilmente unidos al núcleo, son los que el átomo pierde, gana o comparte para formar enlaces. Por eso deciden cómo se comporta el elemento.</p></div>${miniMap('valencia')}</div>
      <div class="rules">${rule('↓', 'En un grupo (columna)', 'Permanece igual', 'Todos los de una familia tienen los mismos electrones de valencia. Por eso se parecen: el Li, Na y K tienen 1 cada uno.')}${rule('→', 'En un periodo (fila)', 'Aumenta de 1 a 8', 'Cada paso a la derecha agrega un electrón al mismo nivel: Na tiene 1, Mg 2, Al 3… hasta Ar con 8.')}</div>
      <div class="grid2"><div class="card stack"><h3>Cómo contarlos</h3><ol class="steps"><li>Busca la familia A del elemento (1A a 8A).</li><li>Ese número es la cantidad de electrones de valencia. Ejemplo: el Se está en la 6A → 6.</li><li>Los dos primeros van en el orbital s y el resto en p: familia 6A = ns²np⁴, donde n es el periodo.</li></ol>
        <div class="tbl"><table><thead><tr><th>Familia</th><th>Valencia</th><th>Configuración</th></tr></thead><tbody>${[1, 2, 13, 14, 15, 16, 17, 18].map(g => `<tr><td>${ENGINE.famLabel(g)}</td><td>${g <= 2 ? g : g - 10}</td><td>${ENGINE.VC[(g <= 2 ? g : g - 10) - 1]}</td></tr>`).join('')}</tbody></table></div></div>
        <div class="card stack"><h3>Ejemplo de clase: grupo 13</h3><p class="muted small">Todos terminan en ns²np¹: 3 electrones de valencia. Cambia el nivel (n), no la cantidad.</p>
        <div class="tbl"><table><thead><tr><th>Elemento</th><th>Configuración</th><th>Valencia</th></tr></thead><tbody>${['B', 'Al', 'Ga', 'In', 'Tl'].map(s => `<tr><td><b>${s}</b></td><td>${ENGINE.config(BY[s].z)}</td><td>${BY[s].period}s²${BY[s].period}p¹</td></tr>`).join('')}</tbody></table></div>
        <div class="note"><b>Fíjate:</b> los electrones d y f del Ga, In y Tl no cuentan como de valencia: no están en el nivel más externo. El helio es la excepción del grupo 8A: tiene solo 2 (1s²).</div></div></div>
      <div class="card stack"><h3>Encontrar la familia con la configuración</h3><ul class="clean"><li>Termina en <b>s</b>: la familia es el número de electrones s (4s¹ → 1A).</li><li>Termina en <b>p</b>: familia = 12 + electrones p (5p⁴ → 16, es decir 6A).</li><li>Termina en <b>d</b>: es de transición (familia B): familia = 2 + electrones d (3d⁵ → 7, es decir 7B).</li></ul>${bookList('valencia')}</div>`,
    radio: () => `
      <div class="th-head"><div><h2>Radio atómico</h2><p class="def">Es la <b>distancia desde el núcleo hasta los electrones de valencia</b> (los más externos). Dice qué tan grande es el átomo.</p>
        <p class="muted" style="margin-top:10px">Imagina una cebolla: cada periodo nuevo le agrega una capa (un nivel de energía) y el átomo crece. Pero dentro de una misma capa, cada protón extra jala a los electrones hacia el centro y el átomo se encoge.</p></div>${miniMap('radio')}</div>
      <div class="rules">${rule('↓', 'En un grupo (columna)', 'Aumenta hacia abajo', 'Hay más niveles de energía: los electrones de valencia quedan más lejos del núcleo. El Cs es mucho más grande que el Li.')}${rule('→', 'En un periodo (fila)', 'Disminuye hacia la derecha', 'Aumentan los protones, el núcleo atrae más fuerte a los electrones de valencia y los acerca. El Na es más grande que el Cl.')}</div>
      <div class="grid2"><div class="card stack"><h3>Periodo 3: se encoge hacia la derecha</h3>${bars('radio', ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'])}<p class="small muted">Radio calculado en picómetros (pm), aproximado.</p></div>
        <div class="card stack"><h3>Grupo 1: crece hacia abajo</h3>${bars('radio', ['Li', 'Na', 'K', 'Rb', 'Cs'])}
        <div class="note"><b>Ejemplo de la PPT:</b> Li (1s²2s¹), C (1s²2s²2p²) y Ne (1s²2s²2p⁶) usan el mismo nivel 2, pero el Ne tiene 10 protones y el Li solo 3. El Ne jala más y es el más pequeño.</div></div></div>
      ${classEx('radio')}
      <div class="card stack"><h3>Cómo resolver "¿cuál es más grande?"</h3><ol class="steps"><li>Ubica el periodo (fila) y el grupo (columna) de cada uno.</li><li>Mismo grupo: el de <b>más abajo</b> es el más grande.</li><li>Mismo periodo: el de <b>más a la izquierda</b> es el más grande.</li><li>Ni lo uno ni lo otro: el que esté más abajo y a la izquierda gana. El más grande de todos está abajo a la izquierda (Cs, Fr) y el más pequeño arriba a la derecha (He).</li></ol>${bookList('radio')}</div>`,
    ei: () => `
      <div class="th-head"><div><h2>Energía de ionización</h2><p class="def">Es la <b>energía necesaria para retirar un electrón</b> de un átomo en estado fundamental. Al quitarle ese electrón al átomo neutro se forma un catión con carga 1+.</p>
        <p class="muted" style="margin-top:10px">Piensa en lo que "cuesta" arrancar un electrón. Si el electrón está cerca del núcleo y bien sujeto, cuesta mucho (energía alta). Si está lejos, sale fácil (energía baja).</p></div>${miniMap('ei')}</div>
      <div class="rules">${rule('↓', 'En un grupo (columna)', 'Disminuye hacia abajo', 'Los electrones de valencia están más lejos del núcleo y son más fáciles de retirar.')}${rule('→', 'En un periodo (fila)', 'Aumenta hacia la derecha', 'Hay más protones que atraen a los electrones de valencia: se necesita más energía para retirar uno.')}</div>
      <div class="grid2"><div class="card stack"><h3>Periodo 2: sube hacia la derecha</h3>${bars('ei', ['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'])}<p class="small muted">kJ/mol. Mira el N y el O: es la pequeña excepción de abajo.</p></div>
        <div class="card stack"><h3>Grupo 1: baja hacia abajo</h3>${bars('ei', ['Li', 'Na', 'K', 'Rb', 'Cs'])}
        <div class="note"><b>Segunda, tercera…</b> Después de sacar el primer electrón, el ion queda positivo y atrae más a los que quedan. Por eso siempre I₁ &lt; I₂ &lt; I₃ &lt; …</div></div></div>
      <div class="card stack"><h3>Fíjate</h3><ul class="clean"><li>El H y el He tienen energías de ionización altas. El <b>He</b> tiene la más alta de toda la tabla.</li><li>Los <b>gases nobles</b> tienen las más altas de cada periodo: su configuración electrónica es muy estable.</li><li>Los <b>metales</b> tienen energías bajas: pierden electrones con facilidad. Los no metales, altas.</li><li>Excepciones pequeñas: el N tiene un poco más que el O, y el P un poco más que el S (subnivel p semilleno). En los ejercicios del libro usa la tendencia general.</li></ul></div>
      ${classEx('ei')}
      <div class="card stack"><h3>Cómo resolver</h3><ol class="steps"><li>Ubica periodo y grupo de cada elemento.</li><li>Mismo grupo: el de <b>más arriba</b> tiene la mayor energía de ionización.</li><li>Mismo periodo: el de <b>más a la derecha</b> tiene la mayor.</li><li>"Pierde un electrón más fácilmente" = <b>menor</b> energía de ionización.</li></ol>${bookList('ei')}</div>`,
    ea: () => `
      <div class="th-head"><div><h2>Afinidad electrónica</h2><p class="def">Es el <b>cambio de energía cuando un átomo acepta un electrón</b> en estado gaseoso. Mide la habilidad del átomo para aceptar uno o más electrones.</p>
        <p class="muted" style="margin-top:10px">Es qué tanto "le gusta" al átomo recibir un electrón. En casi todos los casos se libera energía. Cuanta más energía libera, más fácil acepta el electrón.</p></div>${miniMap('ea')}</div>
      <div class="rules">${rule('→', 'En un periodo (fila)', 'Aumenta hacia la derecha', 'Hay más protones y al átomo le falta menos para completar su nivel: acepta electrones con más facilidad.')}${rule('↓', 'En un grupo (columna)', 'Disminuye hacia abajo', 'El electrón nuevo queda más lejos del núcleo y lo atrae menos.')}</div>
      <div class="grid2"><div class="card stack"><h3>El signo</h3>
        <div class="tbl"><table><thead><tr><th>Valor</th><th>Qué significa</th></tr></thead><tbody><tr><td><b>Negativo</b></td><td>El proceso <b>libera</b> energía: es favorable. Más negativo = mayor atracción por el electrón.</td></tr><tr><td><b>Positivo</b></td><td>El proceso <b>absorbe</b> energía: no es favorable. Le pasa a los gases nobles.</td></tr></tbody></table></div>
        <p class="small muted">Por eso el Cl (−349 kJ/mol) tiene mayor afinidad que el Na (−53 kJ/mol).</p></div>
        <div class="card stack"><h3>Halógenos: los que más aceptan</h3>${bars('ea', ['F', 'Cl', 'Br', 'I'])}<p class="small muted">Energía liberada en kJ/mol (por eso los valores son negativos).</p></div></div>
      <div class="grid2"><div class="card stack"><h3>Periodo 3</h3>${bars('ea', ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'])}<p class="small muted">El Mg y el Ar casi no liberan energía (≈ 0).</p></div>
        <div class="card stack"><h3>Fíjate</h3><ul class="clean"><li>Los <b>halógenos</b> tienen los valores más altos: ganan electrones con facilidad.</li><li>Los <b>gases nobles</b> tienen una afinidad muy baja o casi nula (valor positivo): su configuración ya es estable y el anión tendría más energía que el átomo y el electrón separados.</li>
          <li><b>Excepción del flúor y el cloro:</b> el flúor es muy pequeño. El electrón nuevo entra en el 2p, un espacio reducido donde ya hay varios electrones, y la repulsión hace que libere menos energía. El cloro es más grande: el electrón entra en el 3p, más espacioso, hay menos repulsión y libera más energía. Por eso <b>el Cl tiene mayor afinidad que el F</b>.</li></ul></div></div>
      ${classEx('ea')}`,
    en: () => `
      <div class="th-head"><div><h2>Electronegatividad</h2><p class="def">Es la <b>capacidad de un átomo para atraer los electrones compartidos</b> en un enlace químico.</p>
        <p class="muted" style="margin-top:10px">Cuando dos átomos comparten electrones es como jugar a jalar la cuerda: el más electronegativo jala los electrones hacia su lado.</p></div>${miniMap('en')}</div>
      <div class="rules">${rule('→', 'En un periodo (fila)', 'Aumenta hacia la derecha', 'Hay más protones que atraen con más fuerza a los electrones compartidos.')}${rule('↓', 'En un grupo (columna)', 'Disminuye hacia abajo', 'Los electrones de valencia están más lejos del núcleo y los atrae menos.')}</div>
      <div class="grid2"><div class="card stack"><h3>Escala de Pauling</h3><ul class="clean"><li>Linus Pauling hizo la escala.</li><li>El <b>flúor</b> es el más electronegativo: <b>4,0</b>.</li><li>El <b>cesio</b> tiene el valor más bajo: <b>0,7</b>.</li><li>Los no metales tienen electronegatividades más altas que los metales.</li><li>Los <b>gases nobles no tienen</b> electronegatividad: no suelen formar enlaces.</li></ul></div>
        <div class="card stack"><h3>Periodo 2</h3>${bars('en', ['Li', 'Be', 'B', 'C', 'N', 'O', 'F'])}</div></div>
      <div class="card stack"><h3>Para qué sirve (pág. 287)</h3><p>La diferencia de electronegatividad entre dos átomos dice qué tipo de enlace forman:</p>
        <div class="tbl"><table class="stk"><thead><tr><th>Diferencia</th><th>Tipo de enlace</th><th>Ejemplo del libro</th></tr></thead><tbody>
        <tr><td data-l="Diferencia">0,0 a 0,4</td><td data-l="Enlace">Covalente no polar</td><td data-l="Ejemplo">N y N: 3,0 − 3,0 = 0,0</td></tr>
        <tr><td data-l="Diferencia">0,5 a 1,8</td><td data-l="Enlace">Covalente polar</td><td data-l="Ejemplo">As y Cl: 3,0 − 2,0 = 1,0</td></tr>
        <tr><td data-l="Diferencia">1,9 a 3,3</td><td data-l="Enlace">Iónico</td><td data-l="Ejemplo">K y O: 3,5 − 0,8 = 2,7</td></tr></tbody></table></div></div>
      ${classEx('en')}
      <div class="card stack"><h3>Cómo resolver (10.23 a 10.28)</h3><ol class="steps"><li>"De B a F": mismo periodo, vas a la derecha → <b>aumenta</b>.</li><li>"De Mg a Ba": mismo grupo, vas hacia abajo → <b>disminuye</b>.</li><li>Para ordenar en orden ascendente: el más abajo a la izquierda va primero y el F (o el más arriba a la derecha) al final.</li></ol>${bookList('en')}</div>`,
    metal: () => `
      <div class="th-head"><div><h2>Carácter metálico</h2><p class="def">Un elemento con carácter metálico es uno que <b>pierde sus electrones de valencia con facilidad</b> y forma iones positivos.</p>
        <p class="muted" style="margin-top:10px">Los metales "regalan" electrones fácilmente. Cuanto más fácil los pierde, más metálico es. Por eso va al revés que la energía de ionización.</p></div>${miniMap('metal')}</div>
      <div class="rules">${rule('↓', 'En un grupo (columna)', 'Aumenta hacia abajo', 'Los electrones de valencia están más lejos del núcleo y son más fáciles de perder.')}${rule('←', 'En un periodo (fila)', 'Disminuye hacia la derecha', 'Aumentan los protones, que retienen más a los electrones de valencia y hacen difícil perderlos.')}</div>
      <div class="grid2"><div class="card stack"><h3>Periodo 3, de más a menos metálico</h3><div class="pills">${['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'].map(s => `<span class="pill" style="--k:color-mix(in oklab, var(--c-metal) ${Math.round(10 + level(BY[s], 'metal') * 90)}%, var(--muted))">${s} · ${BY[s].tipo}</span>`).join('')}</div>
        <p>El sodio pierde electrones más fácil y es el más metálico; el argón tiene el menor carácter metálico.</p></div>
        <div class="card stack"><h3>Metales, no metales y metaloides</h3><ul class="clean"><li><b>Metales</b> (lado izquierdo y centro): forman iones positivos con facilidad.</li><li><b>No metales</b> (lado derecho): tienen energías de ionización y electronegatividades altas; son solo cerca del 20 % de los elementos.</li><li><b>Metaloides</b> (en la escalera: B, Si, Ge, As, Sb, Te): pierden electrones, pero no tan fácil como los metales.</li></ul>
        <div class="note"><b>Participa 5.18:</b> ¿por qué el Mg es más metálico que el Al? Están en el periodo 3 y el Mg está a la izquierda: tiene menos protones, retiene menos sus electrones de valencia y los pierde más fácil.</div></div></div>
      ${classEx('metal')}
      <div class="card stack"><h3>Cómo resolver</h3><ol class="steps"><li>Ubica periodo y grupo.</li><li>Mismo grupo: el de <b>más abajo</b> es más metálico.</li><li>Mismo periodo: el de <b>más a la izquierda</b> es más metálico.</li><li>Truco: más metálico = menor energía de ionización.</li></ol>${bookList('metal')}</div>`,
    basico: () => `
      <div class="th-head"><div><h2>Lo básico de la tabla</h2><p class="def">Cada propiedad periódica <b>aumenta o disminuye</b> a lo largo de un periodo y a lo largo de un grupo. Para entender por qué, solo necesitas dos ideas.</p></div>${miniMap('valencia')}</div>
      <div class="grid2"><div class="card stack"><h3>Periodo</h3><p>Es una <b>hilera horizontal</b> (fila). Hay 7. El número del periodo dice cuántos niveles de energía tiene el átomo.</p></div>
        <div class="card stack"><h3>Grupo o familia</h3><p>Es una <b>hilera vertical</b> (columna). La IUPAC las numera del 1 al 18; el libro también usa la notación A/B (1A, 2A, 3A–8A para los representativos y B para los de transición).</p></div></div>
      <div class="card tint stack"><h3>Las dos causas de todas las tendencias</h3>
        <div class="rules">${rule('→', 'Moverse en un periodo', 'Más protones, mismo nivel', 'El núcleo tiene más carga positiva y atrae más fuerte a los electrones de valencia, que siguen en el mismo nivel. El átomo se encoge y se aferra a sus electrones.')}${rule('↓', 'Bajar en un grupo', 'Más niveles de energía', 'Los electrones de valencia quedan cada vez más lejos del núcleo. El átomo crece y sus electrones están menos sujetos.')}</div>
        <p>Con estas dos ideas puedes deducir cualquier tendencia sin memorizarla.</p></div>
      <div class="grid2"><div class="card stack"><h3>Elementos representativos</h3><p>Las tendencias del libro (Tabla 5.4) son para los <b>elementos representativos</b>: los de los bloques s y p, es decir las familias 1A–8A. En los metales de transición (bloque d) las reglas no siempre se cumplen igual.</p></div>
        <div class="card stack"><h3>Las tendencias que vas a estudiar</h3><ul class="clean">${TR.map(t => `<li><a href="#teoria-${t}">${LBL[t]}</a></li>`).join('')}</ul></div></div>`,
    comparar: () => `
      <div class="th-head" style="--c:var(--ink)"><div><h2 style="color:var(--ink)">Todas las tendencias juntas</h2><p class="def">Hay dos grupos: <b>radio y carácter metálico</b> crecen hacia <b>abajo y a la izquierda</b>. <b>Ionización, afinidad y electronegatividad</b> crecen hacia <b>arriba y a la derecha</b>.</p></div>
        <div class="mm-grid">${TR.slice(1).map(t => `<div class="stack" style="gap:4px"><span class="small" style="color:${cv(t)};font-weight:700">${SHORT[t]}</span>${miniMap(t, true)}</div>`).join('')}<div class="stack" style="gap:4px"><span class="small" style="color:var(--c-valencia);font-weight:700">Valencia</span>${miniMap('valencia', true)}</div></div></div>
      <div class="tbl"><table class="stk"><thead><tr><th>Propiedad</th><th>En un periodo (→)</th><th>En un grupo (↓)</th><th>Máximo</th><th>Por qué</th></tr></thead><tbody>
        ${[['valencia', 'Aumenta (1 a 8)', 'Se mantiene igual', 'Gases nobles (8)', 'Cada paso a la derecha agrega un electrón al último nivel.'],
           ['radio', 'Disminuye', 'Aumenta', 'Abajo a la izquierda (Cs, Fr)', 'Más protones encogen el átomo; más niveles lo agrandan.'],
           ['ei', 'Aumenta', 'Disminuye', 'Arriba a la derecha (He)', 'Más protones = más atracción; electrones lejos = fáciles de retirar.'],
           ['ea', 'Aumenta', 'Disminuye', 'Halógenos (Cl el mayor)', 'Más protones y menos espacio libre = acepta mejor; lejos = atrae menos.'],
           ['en', 'Aumenta', 'Disminuye', 'Flúor (4,0)', 'Más protones = jala más los electrones compartidos.'],
           ['metal', 'Disminuye', 'Aumenta', 'Abajo a la izquierda (Cs, Fr)', 'Electrones lejos y poco sujetos se pierden fácil.']].map(r => `<tr style="--k:${cv(r[0])}"><td class="t">${LBL[r[0]]}</td><td data-l="En un periodo" class="dir">${r[1]}</td><td data-l="En un grupo" class="dir">${r[2]}</td><td data-l="Máximo">${r[3]}</td><td data-l="Por qué">${r[4]}</td></tr>`).join('')}
      </tbody></table></div>
      <div class="corner">
        <div class="card stack" style="--c:var(--c-metal)"><h3>Esquina de abajo a la izquierda (Cs, Fr)</h3><div class="pills"><span class="pill" style="--k:var(--c-radio)">radio más grande</span><span class="pill" style="--k:var(--c-metal)">más metálico</span></div><div class="pills"><span class="pill" style="--k:var(--muted)">menor ionización</span><span class="pill" style="--k:var(--muted)">menor afinidad</span><span class="pill" style="--k:var(--muted)">menor electronegatividad</span></div><p class="small">Electrones lejos del núcleo y poco sujetos: el átomo los suelta fácil.</p></div>
        <div class="card stack"><h3>Esquina de arriba a la derecha (F, He)</h3><div class="pills"><span class="pill" style="--k:var(--c-ei)">mayor ionización (He)</span><span class="pill" style="--k:var(--c-ea)">mayor afinidad (halógenos)</span><span class="pill" style="--k:var(--c-en)">mayor electronegatividad (F)</span></div><div class="pills"><span class="pill" style="--k:var(--muted)">radio más pequeño</span><span class="pill" style="--k:var(--muted)">menos metálico</span></div><p class="small">Electrones cerca de un núcleo con muchos protones: el átomo los retiene y atrae más.</p></div>
      </div>
      <div class="grid2"><div class="card stack"><h3>Cómo resolver cualquier ejercicio</h3><ol class="steps" style="--c:var(--ink)"><li>Ubica periodo (fila) y grupo (columna) de cada elemento.</li><li>Decide de qué equipo es la propiedad: <b>abajo-izquierda</b> (radio, metálico) o <b>arriba-derecha</b> (ionización, afinidad, electronegatividad).</li><li>El que esté más hacia ese lado tiene más. Si uno está más abajo y el otro más a la izquierda, bajar varios periodos suele pesar más.</li></ol></div>
        <div class="card stack"><h3>Excepciones que debes recordar</h3><ul class="clean"><li>Los <b>gases nobles</b> no tienen electronegatividad y su afinidad es casi nula, aunque estén a la derecha.</li><li>El <b>Cl</b> tiene mayor afinidad que el <b>F</b> (el F es tan pequeño que hay mucha repulsión).</li><li>El <b>He</b> tiene 2 electrones de valencia, no 8.</li><li>N &gt; O y P &gt; S en energía de ionización (datos reales). En los ejercicios usa la tendencia.</li></ul></div></div>
      <div class="row"><a class="btn primary" href="#practica" data-start="mix">Practicar todo junto</a><a class="btn" href="#inicio">Ver la tabla interactiva</a></div>`
  };
  let thSub = 'basico';
  function viewTeoria(sub) {
    thSub = SUBS.some(s => s[0] === sub) ? sub : thSub;
    setC(TR.includes(thSub) ? thSub : thSub === 'comparar' ? 'mix' : 'radio');
    app.innerHTML = `<section class="view"><div class="stack" style="gap:12px"><h1>Teoría</h1>
      <div class="chips" role="tablist">${SUBS.map(([k, n]) => `<a class="chip" role="tab" href="#teoria-${k}" style="--k:${TR.includes(k) ? cv(k) : 'var(--ink)'}" aria-pressed="${k === thSub}"><i></i>${n}</a>`).join('')}</div></div>
      ${TH[thSub]()}
      ${TR.includes(thSub) ? `<div class="row"><a class="btn c" href="#practica" data-start="${thSub}">Practicar ${LBL[thSub].toLowerCase()}</a>${nextSub()}</div>` : thSub === 'basico' ? `<div class="row">${nextSub()}</div>` : ''}</section>`;
    app.querySelector('.chips [aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  function nextSub() { const i = SUBS.findIndex(s => s[0] === thSub); const n = SUBS[i + 1]; return n ? `<a class="btn" href="#teoria-${n[0]}">Siguiente: ${n[1]} →</a>` : ''; }
  app.addEventListener('click', e => {
    const b = e.target.closest('[data-exs]'); if (!b) return;
    const box = b.closest('[data-ex]'); const q = ENGINE.BOOK.find(x => x.id === box.dataset.ex); const r = ENGINE.build(q);
    const ok = b.dataset.exs === q.ans;
    box.querySelectorAll('[data-exs]').forEach(x => { x.disabled = true; x.classList.toggle('primary', x.dataset.exs === q.ans); });
    const fb = box.querySelector('.fb'); fb.hidden = false;
    fb.innerHTML = `<b style="color:var(--${ok ? 'good' : 'bad'})">${ok ? 'Correcto.' : 'Era ' + BY[q.ans].name + '.'}</b> ${r.explain}${r.note ? ' ' + r.note : ''}`;
    const rc = b.getBoundingClientRect(); FX.burst(rc.left + rc.width / 2, rc.top + rc.height / 2, ok ? 'good' : 'bad');
  });

  /* ---------- tarjetas ---------- */
  const CARDS = [
    ['def', 'valencia', '¿Qué son los electrones de valencia?', 'Los electrones del <b>nivel más externo</b> (orbitales s y p del nivel con mayor número cuántico principal). Deciden cómo se enlaza el átomo.'],
    ['def', 'radio', '¿Qué es el radio atómico?', 'La <b>distancia desde el núcleo hasta los electrones de valencia</b>.'],
    ['def', 'ei', '¿Qué es la energía de ionización?', 'La <b>energía necesaria para retirar un electrón</b> de un átomo en estado fundamental. Se forma un catión 1+.'],
    ['def', 'ea', '¿Qué es la afinidad electrónica?', 'El <b>cambio de energía cuando un átomo acepta un electrón</b> en estado gaseoso. Mide su habilidad para aceptar electrones.'],
    ['def', 'en', '¿Qué es la electronegatividad?', 'La <b>capacidad de un átomo para atraer los electrones compartidos</b> en un enlace químico.'],
    ['def', 'metal', '¿Qué es el carácter metálico?', 'Qué tan fácil un elemento <b>pierde sus electrones de valencia</b> y forma iones positivos.'],
    ['def', 'mix', '¿Qué es un periodo?', 'Una <b>hilera horizontal</b> (fila) de la tabla. Hay 7.'],
    ['def', 'mix', '¿Qué es un grupo o familia?', 'Una <b>hilera vertical</b> (columna). La IUPAC las numera del 1 al 18.'],
    ['def', 'mix', '¿Qué indica el número de familia 1A–8A?', 'El <b>número de electrones de valencia</b>.'],
    ['def', 'mix', 'Las dos causas de las tendencias', 'En un periodo: <b>más protones</b> en el mismo nivel. En un grupo: <b>más niveles de energía</b>.'],
    ['dir', 'valencia', 'Electrones de valencia en un grupo ↓', '<b>Se mantienen igual.</b>'],
    ['dir', 'valencia', 'Electrones de valencia en un periodo →', '<b>Aumentan</b> (de 1 a 8).'],
    ['dir', 'radio', 'Radio atómico en un grupo ↓', '<b>Aumenta</b>: hay más niveles de energía.'],
    ['dir', 'radio', 'Radio atómico en un periodo →', '<b>Disminuye</b>: más protones atraen más a los electrones.'],
    ['dir', 'ei', 'Energía de ionización en un grupo ↓', '<b>Disminuye</b>: los electrones están más lejos y son más fáciles de retirar.'],
    ['dir', 'ei', 'Energía de ionización en un periodo →', '<b>Aumenta</b>: más protones, más energía para retirar un electrón.'],
    ['dir', 'ea', 'Afinidad electrónica en un grupo ↓', '<b>Disminuye</b>.'],
    ['dir', 'ea', 'Afinidad electrónica en un periodo →', '<b>Aumenta</b>.'],
    ['dir', 'en', 'Electronegatividad en un grupo ↓', '<b>Disminuye</b>.'],
    ['dir', 'en', 'Electronegatividad en un periodo →', '<b>Aumenta</b>.'],
    ['dir', 'metal', 'Carácter metálico en un grupo ↓', '<b>Aumenta</b>: los electrones de valencia están más lejos y se pierden fácil.'],
    ['dir', 'metal', 'Carácter metálico en un periodo →', '<b>Disminuye</b>: más protones retienen a los electrones.'],
    ['dir', 'mix', '¿Qué tendencias crecen hacia abajo y a la izquierda?', '<b>Radio atómico</b> y <b>carácter metálico</b>.'],
    ['dir', 'mix', '¿Qué tendencias crecen hacia arriba y a la derecha?', '<b>Energía de ionización</b>, <b>afinidad electrónica</b> y <b>electronegatividad</b>.'],
    ['dat', 'en', 'El elemento más electronegativo', '<b>Flúor</b>: 4,0 en la escala de Pauling.'],
    ['dat', 'en', 'El elemento menos electronegativo', '<b>Cesio</b>: 0,7.'],
    ['dat', 'en', '¿Los gases nobles tienen electronegatividad?', '<b>No</b>: no suelen formar enlaces.'],
    ['dat', 'ei', 'Orden de las energías de ionización', '<b>I₁ &lt; I₂ &lt; I₃ &lt; …</b> El ion positivo atrae más a los electrones que quedan.'],
    ['dat', 'ei', '¿Quién tiene la mayor energía de ionización?', 'El <b>helio</b>. Los gases nobles tienen las más altas de su periodo (configuración estable).'],
    ['dat', 'ea', 'Afinidad negativa', 'El proceso <b>libera energía</b>: es favorable. Más negativa = más atracción por el electrón.'],
    ['dat', 'ea', 'Afinidad positiva', 'El proceso <b>absorbe energía</b>: no es favorable (gases nobles).'],
    ['dat', 'ea', '¿Quién acepta electrones con más facilidad?', 'Los <b>halógenos</b>. Los gases nobles casi nada.'],
    ['dat', 'ea', '¿Por qué el Cl tiene mayor afinidad que el F?', 'El F es muy pequeño: el electrón entra al 2p con mucha <b>repulsión</b>. El Cl es más grande (3p, más espacio) y libera más energía.'],
    ['dat', 'metal', '¿Cuántos elementos son no metales?', 'Cerca del <b>20 %</b>. Tienen energías de ionización y electronegatividades altas.'],
    ['dat', 'metal', 'Metaloides', '<b>B, Si, Ge, As, Sb, Te</b>: en la escalera entre metales y no metales.'],
    ['dat', 'valencia', '¿Cuántos electrones de valencia tiene el He?', '<b>2</b> (1s²), aunque está en el grupo 8A.'],
    ['dat', 'radio', '¿Dónde está el átomo más grande?', '<b>Abajo a la izquierda</b> (Cs, Fr).'],
    ['dat', 'en', 'Diferencia de electronegatividad 1,9 a 3,3', 'Enlace <b>iónico</b>. De 0,5 a 1,8: covalente polar. De 0 a 0,4: covalente no polar.']
  ];
  const DECKS = [['all', 'Todas'], ['def', 'Definiciones'], ['dir', 'Hacia dónde aumenta'], ['dat', 'Datos y excepciones']];
  const fc = { deck: 'all', dir: 'ab', list: false, queue: [], i: 0, flipped: false, known: 0 };
  function fcStart() {
    const ids = CARDS.map((c, i) => i).filter(i => fc.deck === 'all' || CARDS[i][0] === fc.deck);
    const order = ids.sort(() => Math.random() - .5);
    fc.queue = order; fc.i = 0; fc.flipped = false; fc.known = 0; fc.total = order.length;
  }
  function viewTarjetas() {
    if (!fc.queue.length && fc.known === 0) fcStart();
    const done = fc.i >= fc.queue.length;
    const cur = !done ? CARDS[fc.queue[fc.i]] : null;
    setC(cur ? cur[1] : 'ea');
    const side = cur ? (fc.dir === 'ab' ? 0 : fc.dir === 'ba' ? 1 : (fc.queue[fc.i] % 2)) : 0;
    const front = cur ? (side === 0 ? cur[2] : cur[3]) : '', back = cur ? (side === 0 ? cur[3] : cur[2]) : '';
    app.innerHTML = `<section class="view"><div class="stack" style="gap:12px"><h1>Tarjetas</h1>
      <div class="chips">${DECKS.map(([k, n]) => `<button class="chip" data-deck="${k}" aria-pressed="${fc.deck === k}">${n}</button>`).join('')}</div>
      <div class="row"><div class="seg" role="group" aria-label="Dirección"><button data-fdir="ab" aria-pressed="${fc.dir === 'ab'}">Pregunta → respuesta</button><button data-fdir="ba" aria-pressed="${fc.dir === 'ba'}">Respuesta → pregunta</button><button data-fdir="mx" aria-pressed="${fc.dir === 'mx'}">Mezclado</button></div>
      <button class="btn" data-flist>${fc.list ? 'Volver a las tarjetas' : 'Ver todas en lista'}</button></div></div>
      ${fc.list ? `<div class="fc-list">${CARDS.filter(c => fc.deck === 'all' || c[0] === fc.deck).map(c => `<div class="fc-mini" style="border-left:4px solid ${cv(c[1])}"><b>${c[2]}</b><span>${c[3]}</span></div>`).join('')}</div>` :
      done ? `<div class="card stack" style="max-width:560px"><h2>¡Terminaste el mazo!</h2><p>Te supiste ${fc.known} de ${fc.total} a la primera.</p><div class="row"><button class="btn primary" data-frestart>Otra vez</button><a class="btn" href="#practica">Ir a practicar</a></div></div>` :
      `<div class="fc-stage"><p class="muted small">Tarjeta ${fc.i + 1} de ${fc.queue.length} · toca la tarjeta para voltearla</p>
        <button class="fc" data-flip aria-live="polite"><span class="corner-k tag c">${LBL[cur[1]]}</span><span class="side">${fc.flipped ? 'Respuesta' : 'Pregunta'}</span>
          <span class="front">${front}</span>${fc.flipped ? `<span class="back">${back}</span>` : ''}</button>
        <div class="row" style="justify-content:center">${fc.flipped ? `<button class="btn" data-fagain>Repasar otra vez</button><button class="btn c" data-fknow>Me la sé</button>` : `<button class="btn primary" data-flip>Voltear</button>`}</div></div>`}
    </section>`;
  }
  app.addEventListener('click', e => {
    if (route.v !== 'tarjetas') return;
    const t = e.target;
    if (t.closest('[data-deck]')) { fc.deck = t.closest('[data-deck]').dataset.deck; fcStart(); viewTarjetas(); return; }
    if (t.closest('[data-fdir]')) { fc.dir = t.closest('[data-fdir]').dataset.fdir; fc.flipped = false; viewTarjetas(); return; }
    if (t.closest('[data-flist]')) { fc.list = !fc.list; viewTarjetas(); return; }
    if (t.closest('[data-frestart]')) { fcStart(); viewTarjetas(); return; }
    if (t.closest('[data-flip]')) { fc.flipped = !fc.flipped; viewTarjetas(); return; }
    if (t.closest('[data-fknow]')) { fc.known++; fc.i++; fc.flipped = false; const r = t.getBoundingClientRect(); FX.burst(r.left + r.width / 2, r.top, 'good'); viewTarjetas(); return; }
    if (t.closest('[data-fagain]')) { const c = fc.queue[fc.i]; fc.queue.splice(Math.min(fc.queue.length, fc.i + 4), 0, c); fc.i++; fc.flipped = false; viewTarjetas(); return; }
  });

  /* ---------- práctica ---------- */
  const TOPICS = ['valencia', 'radio', 'ei', 'ea', 'en', 'metal', 'mix'];
  const pr = { ref: null, refOpen: matchMedia('(min-width: 1100px)').matches, topics: ['radio'], n: 12, origin: 'mix', qs: [], i: 0, ans: null, sel: [], results: [], hint: false, running: false };
  const BLOCK_C = { s: ['radio', 22], p: ['en', 24], d: ['valencia', 26], f: ['ea', 22] };
  function refTable() {
    const pos = {}; for (const e of EL) if (e.row <= 7) pos[e.row + '-' + e.gc] = e;
    let h = '<span class="h"></span>' + Array.from({ length: 18 }, (_, i) => `<span class="h" title="${ENGINE.FAMILY_AB[i + 1]}">${i + 1}</span>`).join('');
    for (let r = 1; r <= 7; r++) {
      h += `<span class="h">${r}</span>`;
      for (let c = 1; c <= 18; c++) {
        const e = pos[r + '-' + c];
        if (!e) { h += (r >= 6 && c === 3) ? `<span class="h" title="${r === 6 ? '57–71' : '89–103'}">*</span>` : '<span class="g"></span>'; continue; }
        const b = BLOCK_C[e.bloque];
        h += `<button data-ref="${e.s}" class="${pr.ref === e.s ? 'on' : ''}" style="background:color-mix(in oklab, ${cv(b[0])} ${b[1]}%, var(--tile0))" aria-label="${e.name}">${e.s}</button>`;
      }
    }
    const e = pr.ref ? BY[pr.ref] : null;
    const cap = e ? `<b>${e.s} · ${e.name}</b> · Z = ${e.z} · ${e.group ? 'grupo ' + ENGINE.famLabel(e.group) : e.fam} · periodo ${e.period}` : 'Toca un elemento para ver su nombre, número atómico, grupo y periodo. Arriba están los grupos (1–18) y a la izquierda los periodos (1–7).';
    return `<details class="ref" ${pr.refOpen ? 'open' : ''}><summary>Tabla periódica</summary><div class="ref-wrap"><div class="rt">${h}</div></div>
      <p class="ref-cap">${cap}</p><div class="ref-key">${Object.entries(BLOCK_C).map(([k, b]) => `<span><i style="background:color-mix(in oklab, ${cv(b[0])} ${b[1] + 20}%, var(--tile0))"></i>bloque ${k}</span>`).join('')}<span>* lantánidos y actínidos</span></div></details>`;
  }
  const withRef = inner => `<section class="view prac-lay"><div class="prac-main">${inner}</div><aside class="prac-ref">${refTable()}</aside></section>`;
  function prSetup() {
    setC(pr.topics.length === 1 ? pr.topics[0] : 'mix');
    const nw = Object.keys(store.wrong).length;
    const nb = ENGINE.BOOK.filter(q => pr.topics.includes(q.topic)).length;
    app.innerHTML = withRef(`<div class="stack" style="gap:8px"><h1>Práctica</h1><p class="muted">Responde tocando. Cada pregunta se corrige con la explicación y el patrón que se aplica.</p></div>
      <div class="card setup">
        <div><span class="field-l">Temas</span><div class="chips" style="flex-wrap:wrap">${TOPICS.map(t => `<button class="chip" style="--k:${cv(t)}" data-topic="${t}" aria-pressed="${pr.topics.includes(t)}"><i></i>${LBL[t]}</button>`).join('')}</div></div>
        <div class="row" style="gap:24px;align-items:flex-start">
          <div><span class="field-l">Preguntas</span><div class="seg">${[8, 12, 20].map(n => `<button data-n="${n}" aria-pressed="${pr.n === n}">${n}</button>`).join('')}</div></div>
          <div><span class="field-l">De dónde salen</span><div class="seg">${[['mix', 'Mezcladas'], ['libro', 'Libro y clase'], ['gen', 'Nuevas']].map(([k, n]) => `<button data-origin="${k}" aria-pressed="${pr.origin === k}">${n}</button>`).join('')}</div></div>
        </div>
        <p class="small muted">${pr.origin === 'mix' ? 'Más o menos un tercio sale de tu libro y de los ejemplos de clase; el resto son ejercicios nuevos del mismo tipo.' : pr.origin === 'libro' ? `Hay ${nb} ejercicios del libro y de clase en ${pr.topics.length > 1 ? 'estos temas' : 'este tema'}.` : 'Ejercicios nuevos cada vez, con elementos reales de la tabla.'}</p>
        <div class="row"><button class="btn c" data-go ${pr.topics.length ? '' : 'disabled'}>Empezar</button>${nw ? `<button class="btn" data-review>Repasar mis errores (${nw})</button>` : ''}</div>
      </div>
      <div class="card stack"><h3>Los ejercicios de tu práctica</h3><p class="small">Página 147 y 148: 5.51 a 5.74 · Página 152 y 153: 5.83, 5.84, 5.99 a 5.108 y 5.113 a 5.116 · Página 287: 10.23, 10.24, 10.27 y 10.28. Más ${ENGINE.BOOK.filter(q => q.src === 'clase').length} ejemplos de clase.</p></div>`);
  }
  function startRound(list) {
    pr.qs = list; pr.i = 0; pr.results = []; pr.ans = null; pr.sel = []; pr.hint = false; pr.running = true;
    location.hash = '#practica'; viewPractica();
  }
  function sphereSvg(q) {
    const W = 560, H = 170, n = q.spheres.length, cw = W / n;
    return `<svg class="spheres" viewBox="0 0 ${W} ${H}" role="img" aria-label="Esferas A a D">
      <defs><radialGradient id="sg-${q.color}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="${q.color === 'blue' ? '#8fa8ff' : '#ff9b7a'}"/><stop offset="1" stop-color="${q.color === 'blue' ? '#2b3f9e' : '#b8361c'}"/></radialGradient></defs>
      ${q.spheres.map(([L, s], i) => { const r = s * 62, cx = cw * i + cw / 2, cy = 76; return `<ellipse cx="${cx}" cy="${cy + r + 4}" rx="${r * .8}" ry="5" fill="currentColor" opacity=".12"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#sg-${q.color})"/><text x="${cx}" y="${H - 4}" text-anchor="middle" font-weight="700" font-size="18" fill="currentColor">${L}</text>`; }).join('')}
    </svg>`;
  }
  function viewPractica() {
    if (!pr.running) return prSetup();
    if (pr.i >= pr.qs.length) return prResults();
    const q = pr.qs[pr.i];
    setC(q.topic === 'mix' ? 'mix' : q.topic);
    FX.setTrend(q.topic);
    const answered = pr.ans !== null;
    const src = q.src === 'libro' ? `Libro ${q.id} · ${q.ref.replace('Libro, ', '')}` : q.src === 'clase' ? q.ref : 'Ejercicio nuevo';
    let body = '';
    if (q.kind === 'pick') body = `<div class="opts els">${q.choices.map(s => { const e = BY[s]; const cls = answered ? (s === q.answer ? ' ok' : s === pr.ans ? ' no' : '') : ''; return `<button class="opt etile${cls}" data-a="${s}" ${answered ? 'disabled' : ''}><b>${s}</b><span>${e.name}</span></button>`; }).join('')}</div>`;
    else if (q.kind === 'order') {
      const slots = q.answer.map((_, i) => { const s = pr.sel[i]; const st = answered ? (pr.ans[i] === q.answer[i] ? ' ok' : ' no') : s ? ' f' : ''; return `<button class="slot${st}" data-slot="${i}" ${answered ? 'disabled' : ''}><small>${i + 1}</small>${s || ''}</button>`; });
      body = `<p class="small muted">Toca los elementos en orden ${q.dirLabel}. Toca una casilla para quitarla.</p><div class="slots">${slots.join(`<span class="sep">${q.dirLabel.startsWith('de menor') ? '&lt;' : '&gt;'}</span>`)}</div>
        <div class="opts els">${q.choices.map(s => `<button class="opt etile" data-o="${s}" ${answered || pr.sel.includes(s) ? 'disabled' : ''}><b>${s}</b><span>${BY[s].name}</span></button>`).join('')}</div>
        ${answered ? '' : `<div class="row"><button class="btn c" data-check ${pr.sel.length === q.answer.length ? '' : 'disabled'}>Comprobar</button></div>`}`;
    } else if (q.kind === 'sphere') {
      body = sphereSvg(q) + `<div class="opts nums" style="grid-template-columns:repeat(4,minmax(0,1fr))">${q.choices.map(c => { const cls = answered ? (c === q.answer ? ' ok' : c === pr.ans ? ' no' : '') : ''; return `<button class="opt${cls}" data-a="${c}" ${answered ? 'disabled' : ''}>${c}</button>`; }).join('')}</div>`;
    } else {
      const cls = q.kind === 'num' ? 'nums' : q.choices.some(c => String(c).length > 28) ? 'text' : '';
      body = `<div class="opts ${cls}">${q.choices.map(c => { const k = answered ? (c === q.answer ? ' ok' : c === pr.ans ? ' no' : '') : ''; return `<button class="opt${k}" data-a="${c}" ${answered ? 'disabled' : ''}>${c}</button>`; }).join('')}</div>`;
    }
    let fb = '';
    if (answered) {
      const ok = isOk(q, pr.ans);
      const ansTxt = q.kind === 'order' ? q.answer.join(q.dirLabel.startsWith('de menor') ? ' < ' : ' > ') : q.kind === 'pick' ? `${BY[q.answer].name} (${q.answer})` : q.answer;
      fb = `<div class="fbk${ok ? '' : ' no'}" aria-live="polite"><h3>${ok ? '¡Correcto!' : 'La respuesta es: ' + ansTxt}</h3><p>${q.explain}</p>${q.note ? `<p><b>Nota:</b> ${q.note}</p>` : ''}${q.data ? `<p class="dat">Datos: ${q.data}</p>` : ''}${q.pattern ? `<p class="pat"><b>Patrón:</b> ${q.pattern}</p>` : ''}</div>
        <div class="row"><button class="btn primary" data-next>${pr.i + 1 < pr.qs.length ? 'Siguiente' : 'Ver resultados'}</button></div>`;
    }
    app.innerHTML = withRef(`<div class="card q-card">
      <div class="q-top"><span class="tag c">${LBL[q.topic]}</span><span class="tag">${src}</span><span class="small muted">${pr.i + 1} de ${pr.qs.length}</span></div>
      <div class="pbar"><i style="width:${pr.i / pr.qs.length * 100}%"></i></div>
      <p class="q-text">${q.prompt}</p>
      ${q.cfgs ? `<div class="cfgs">${q.cfgs.map((c, i) => `<span>${'XYZ'[i]} = ${c}</span>`).join('')}</div>` : ''}
      ${body}
      ${!answered ? (pr.hint ? `<p class="hint"><b>Pista:</b> ${q.hint}</p>` : `<div><button class="btn" data-hint>Pista</button></div>`) : ''}
      ${fb}
    </div><div class="row"><button class="btn" data-quit>Salir de la ronda</button></div>`);
  }
  const isOk = (q, a) => q.kind === 'order' ? a.join() === q.answer.join() : String(a) === String(q.answer);
  function answer(a, el) {
    const q = pr.qs[pr.i]; pr.ans = a;
    const ok = isOk(q, a);
    pr.results.push({ q, ok, a });
    const tp = store.topics[q.topic] || (store.topics[q.topic] = { ok: 0, n: 0 }); tp.n++; if (ok) tp.ok++;
    if (ok) delete store.wrong[q.id]; else store.wrong[q.id] = q.raw;
    save();
    const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    FX.burst(r.left + r.width / 2, r.top + r.height / 2, ok ? 'good' : 'bad');
    viewPractica();
    app.querySelector('.fbk')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function prResults() {
    const ok = pr.results.filter(r => r.ok).length, n = pr.results.length;
    setC('mix');
    const bad = pr.results.filter(r => !r.ok);
    app.innerHTML = `<section class="view"><div class="card stack" style="gap:16px"><h1>Resultado</h1><div class="row" style="gap:20px;align-items:end"><span class="score">${ok}/${n}</span><p class="muted">${ok === n ? '¡Perfecto! Te sabes este tema.' : ok / n >= .75 ? 'Muy bien. Revisa las que fallaste.' : 'Vuelve a leer la teoría del tema y repite las que fallaste.'}</p></div>
      <div class="row">${bad.length ? '<button class="btn c" data-redo>Repetir las que fallé</button>' : ''}<button class="btn primary" data-go>Nueva ronda</button><button class="btn" data-setup>Cambiar temas</button></div></div>
      <div class="res-list">${pr.results.map(r => `<div class="res${r.ok ? '' : ' no'}"><span class="k">${r.ok ? '✓' : '✗'}</span><div><p>${r.q.prompt}</p><p class="small muted">${r.ok ? '' : 'Tu respuesta: ' + (Array.isArray(r.a) ? r.a.join(', ') : r.a) + ' · '}Correcta: ${Array.isArray(r.q.answer) ? r.q.answer.join(', ') : r.q.answer}</p></div></div>`).join('')}</div></section>`;
  }
  app.addEventListener('click', e => {
    const st = e.target.closest('[data-start]');
    if (st) { e.preventDefault(); pr.topics = [st.dataset.start]; pr.origin = 'mix'; startRound(ENGINE.round(pr.topics, pr.n, pr.origin)); return; }
    if (e.target.closest('[data-review]')) { const raws = Object.values(store.wrong).slice(0, 20); startRound(raws.sort(() => Math.random() - .5).map(ENGINE.build)); return; }
    if (route.v !== 'practica') return;
    const t = e.target;
    const rf = t.closest('[data-ref]'); if (rf) { pr.ref = rf.dataset.ref; const cap = app.querySelector('.ref-cap'); app.querySelectorAll('.rt .on').forEach(x => x.classList.remove('on')); rf.classList.add('on'); const el = BY[pr.ref]; cap.innerHTML = `<b>${el.s} · ${el.name}</b> · Z = ${el.z} · ${el.group ? 'grupo ' + ENGINE.famLabel(el.group) : el.fam} · periodo ${el.period}`; return; }
    const tp = t.closest('[data-topic]');
    if (tp) { const k = tp.dataset.topic; pr.topics = pr.topics.includes(k) ? pr.topics.filter(x => x !== k) : pr.topics.concat(k); prSetup(); return; }
    if (t.closest('[data-n]')) { pr.n = +t.closest('[data-n]').dataset.n; prSetup(); return; }
    if (t.closest('[data-origin]')) { pr.origin = t.closest('[data-origin]').dataset.origin; prSetup(); return; }
    if (t.closest('[data-go]')) { if (pr.topics.length) startRound(ENGINE.round(pr.topics, pr.n, pr.origin)); return; }
    if (t.closest('[data-setup]')) { pr.running = false; prSetup(); return; }
    if (t.closest('[data-quit]')) { pr.running = false; prSetup(); return; }
    if (t.closest('[data-redo]')) { startRound(pr.results.filter(r => !r.ok).map(r => ENGINE.build(r.q.raw))); return; }
    if (t.closest('[data-hint]')) { pr.hint = true; viewPractica(); return; }
    if (t.closest('[data-next]')) { pr.i++; pr.ans = null; pr.sel = []; pr.hint = false; viewPractica(); scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const a = t.closest('[data-a]'); if (a && pr.ans === null) { answer(a.dataset.a, a); return; }
    const o = t.closest('[data-o]'); if (o) { const q = pr.qs[pr.i]; if (pr.sel.length < q.answer.length) pr.sel.push(o.dataset.o); viewPractica(); return; }
    const sl = t.closest('[data-slot]'); if (sl) { pr.sel.splice(+sl.dataset.slot, 1); viewPractica(); return; }
    if (t.closest('[data-check]')) { answer(pr.sel.slice(), t.closest('[data-check]')); return; }
  });

  /* ---------- rutas ---------- */
  const route = { v: 'inicio' };
  function setC(t) { document.body.style.setProperty('--c', t === 'mix' || t === 'all' ? 'var(--c-mix)' : cv(t)); FX.setTrend(t); }
  function go() {
    const h = (location.hash || '#inicio').slice(1);
    const [v, sub] = h.split(/-(.+)/);
    route.v = ['inicio', 'teoria', 'tarjetas', 'practica'].includes(v) ? v : 'inicio';
    document.querySelectorAll('.nav a').forEach(a => a.setAttribute('aria-current', a.dataset.v === route.v ? 'page' : 'false'));
    if (route.v === 'inicio') viewInicio();
    else if (route.v === 'teoria') viewTeoria(sub || thSub);
    else if (route.v === 'tarjetas') viewTarjetas();
    else viewPractica();
  }
  addEventListener('hashchange', () => { go(); scrollTo(0, 0); });
  app.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('ref')) pr.refOpen = e.target.open; }, true);
  const thb = document.getElementById('themeToggle');
  const isDark = () => { const d = document.documentElement.dataset.theme; return d ? d === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
  const paintTheme = () => { const d = isDark(); thb.querySelector('.lbl').textContent = d ? 'Claro' : 'Oscuro'; thb.setAttribute('aria-label', d ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
    thb.querySelector('svg').innerHTML = d ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>' : '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'; };
  try { const sv = localStorage.getItem('tendencias-tema'); if (sv === 'dark' || sv === 'light') document.documentElement.dataset.theme = sv; } catch (e) { }
  thb.addEventListener('click', () => { const nt = isDark() ? 'light' : 'dark'; document.documentElement.dataset.theme = nt; try { localStorage.setItem('tendencias-tema', nt); } catch (e) { } paintTheme(); });
  paintTheme();
  const fxb = document.getElementById('fxToggle');
  fxb.setAttribute('aria-pressed', String(FX.on));
  fxb.addEventListener('click', () => { const v = fxb.getAttribute('aria-pressed') !== 'true'; fxb.setAttribute('aria-pressed', String(v)); FX.setOn(v); });
  go();
}

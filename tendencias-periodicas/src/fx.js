/* ===== Fondo: una retícula de casillas de la tabla que se encienden como ondas de tendencia =====
   - una onda diagonal recorre la retícula en la dirección en que AUMENTA la tendencia de la sección
   - las casillas cerca del dedo o del puntero se iluminan
   - tocar el fondo lanza un anillo; acierto = ola verde, error = sacudida roja (en el lienzo de arriba) */
const FX = (() => {
  const cv = document.getElementById('bgfx'), top = document.getElementById('fxtop');
  const noop = { burst() { }, setTrend() { }, refresh() { }, setOn() { }, on: false };
  if (!cv || !cv.getContext) return noop;
  const ctx = cv.getContext('2d'), tctx = top.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SYMS = (typeof ENGINE !== 'undefined' ? ENGINE.EL.slice(0, 86).map(e => e.s) : ['H', 'He', 'Li']);
  let W = 0, H = 0, dpr = 1, S = 40, G = 6, cols = 0, rows = 0, base = null, raf = 0, last = 0;
  let cells = [], rings = [], flashes = [];
  let col = { c: '#1f5fd6', ink: '#101114', good: '#1d7f43', bad: '#c3292e', tile: '#f1f2f4', op: .5 };
  let dir = [1, -1]; // dirección en que aumenta la tendencia (x, y): derecha y arriba
  const ptr = { x: -9999, y: -9999, a: 0 };
  let on = true;
  try { on = localStorage.getItem('tendencias-fondo') !== 'off'; } catch (e) { }

  function readColors() {
    const cs = getComputedStyle(document.body), g = n => cs.getPropertyValue(n).trim();
    const probe = document.createElement('i'); document.body.appendChild(probe);
    const res = v => { probe.style.color = v; return getComputedStyle(probe).color; };
    col = { c: res('var(--c)'), ink: res('var(--ink)'), good: res('var(--good)'), bad: res('var(--bad)'), tile: res('var(--tile0)'), op: parseFloat(g('--fx-op')) || .5 };
    probe.remove();
  }
  function resize() {
    W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1);
    for (const [c, x] of [[cv, ctx], [top, tctx]]) { c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
    S = W < 600 ? 34 : 42; G = W < 600 ? 5 : 6;
    cols = Math.ceil(W / (S + G)) + 1; rows = Math.ceil(H / (S + G)) + 1;
    cells = [];
    let k = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push({ x: c * (S + G) + G / 2, y: r * (S + G) + G / 2, s: SYMS[(k++ * 7 + r * 3) % SYMS.length], h: 0 });
    drawBase();
  }
  function rr(x, c, y, s, rad) { x.beginPath(); x.moveTo(c + rad, y); x.arcTo(c + s, y, c + s, y + s, rad); x.arcTo(c + s, y + s, c, y + s, rad); x.arcTo(c, y + s, c, y, rad); x.arcTo(c, y, c + s, y, rad); x.closePath(); }
  function drawBase() {
    base = document.createElement('canvas'); base.width = W * dpr; base.height = H * dpr;
    const b = base.getContext('2d'); b.setTransform(dpr, 0, 0, dpr, 0, 0);
    b.globalAlpha = .4 * col.op;
    b.fillStyle = col.tile;
    for (const c of cells) { rr(b, c.x, c.y, S, 6); b.fill(); }
    b.globalAlpha = .1 * col.op; b.fillStyle = col.ink; b.font = `700 ${Math.round(S * .36)}px Archivo, Arial, sans-serif`; b.textAlign = 'center'; b.textBaseline = 'middle';
    for (const c of cells) b.fillText(c.s, c.x + S / 2, c.y + S / 2 + 1);
  }
  function frame(t) {
    raf = 0;
    if (!on) return;
    const dt = Math.min(50, t - (last || t)); last = t;
    ctx.clearRect(0, 0, W, H);
    if (base) ctx.drawImage(base, 0, 0, W, H);
    // onda de tendencia: avanza en la dirección en que aumenta
    const len = Math.hypot(W, H), sp = t * .06;
    ctx.fillStyle = col.c;
    ptr.a = Math.max(0, ptr.a - dt * .0006);
    for (const c of cells) {
      const cx = c.x + S / 2, cy = c.y + S / 2;
      const proj = (cx * dir[0] + cy * dir[1]);
      const ph = ((proj - sp) % 520 + 520) % 520 / 520;
      let w = Math.max(0, 1 - Math.abs(ph - .5) * 7) * .5;
      // posición: más intensa hacia donde aumenta la tendencia
      const gpos = (proj / len + 1) / 2;
      w *= .35 + .65 * gpos;
      const d = Math.hypot(cx - ptr.x, cy - ptr.y);
      if (d < 150) w = Math.max(w, (1 - d / 150) * (.5 + .5 * ptr.a));
      for (const r of rings) { const dd = Math.abs(Math.hypot(cx - r.x, cy - r.y) - r.r); if (dd < 30) w = Math.max(w, (1 - dd / 30) * r.a); }
      c.h += (w - c.h) * .2;
      if (c.h > .02) { ctx.globalAlpha = Math.min(.9, c.h) * col.op; rr(ctx, c.x, c.y, S, 6); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    for (const r of rings) { r.r += dt * .45; r.a -= dt * .0011; }
    rings = rings.filter(r => r.a > 0 && r.r < len);
    // efectos de arriba
    tctx.clearRect(0, 0, W, H);
    for (const f of flashes) {
      f.t += dt;
      const p = f.t / f.d;
      if (f.kind === 'good') {
        const rad = 20 + p * 320;
        tctx.strokeStyle = col.good; tctx.globalAlpha = (1 - p) * .9; tctx.lineWidth = 4;
        for (let i = 0; i < 14; i++) {
          const a = i / 14 * Math.PI * 2 + f.t * .001, x = f.x + Math.cos(a) * rad, y = f.y + Math.sin(a) * rad, s = 14 * (1 - p) + 6;
          rr(tctx, x - s / 2, y - s / 2, s, 3); tctx.stroke();
        }
      } else {
        const sh = Math.sin(f.t * .08) * 10 * (1 - p);
        tctx.strokeStyle = col.bad; tctx.globalAlpha = (1 - p) * .9; tctx.lineWidth = 4;
        rr(tctx, f.x - 34 + sh, f.y - 34, 68, 12); tctx.stroke();
        tctx.beginPath(); tctx.moveTo(f.x - 14 + sh, f.y - 14); tctx.lineTo(f.x + 14 + sh, f.y + 14); tctx.moveTo(f.x + 14 + sh, f.y - 14); tctx.lineTo(f.x - 14 + sh, f.y + 14); tctx.stroke();
      }
    }
    tctx.globalAlpha = 1;
    flashes = flashes.filter(f => f.t < f.d);
    if (!document.hidden) raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf && on && !reduce) { last = 0; raf = requestAnimationFrame(frame); } }
  function stillFrame() { ctx.clearRect(0, 0, W, H); tctx.clearRect(0, 0, W, H); if (on && base) ctx.drawImage(base, 0, 0, W, H); }
  function burst(x, y, kind) {
    if (!on || reduce) return;
    if (kind === 'good') { flashes.push({ x, y, kind, t: 0, d: 700 }); rings.push({ x, y, r: 0, a: .9 }); }
    else if (kind === 'bad') flashes.push({ x, y, kind, t: 0, d: 600 });
    else rings.push({ x, y, r: 0, a: .8 });
    start();
  }
  function setTrend(t) {
    // radio y metálico aumentan hacia abajo-izquierda; los demás hacia arriba-derecha; valencia hacia la derecha
    dir = (t === 'radio' || t === 'metal') ? [-.7, .7] : t === 'valencia' ? [1, 0] : t === 'mix' ? [.7, .7] : [.7, -.7];
    readColors(); drawBase(); if (reduce || !on) stillFrame();
  }
  function setOn(v) {
    on = v; try { localStorage.setItem('tendencias-fondo', v ? 'on' : 'off'); } catch (e) { }
    if (on) { stillFrame(); start(); } else { cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); tctx.clearRect(0, 0, W, H); }
  }
  addEventListener('resize', () => { resize(); if (reduce) stillFrame(); });
  addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.a = Math.min(1, ptr.a + .08); start(); }, { passive: true });
  addEventListener('pointerdown', e => {
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.a = 1;
    const el = e.target;
    if (el === document.body || el.id === 'app' || el.classList.contains('view') || el.tagName === 'MAIN' || el.classList.contains('page')) burst(e.clientX, e.clientY);
  }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { readColors(); drawBase(); });
  new MutationObserver(() => { readColors(); drawBase(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  readColors(); resize();
  if (reduce) stillFrame(); else start();
  return { burst, setTrend, setOn, refresh() { readColors(); drawBase(); }, get on() { return on; } };
})();

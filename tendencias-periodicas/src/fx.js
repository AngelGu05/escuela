/* ===== Fondo: átomos de elementos reales que flotan y crecen =====
   - cada átomo es un elemento representativo dibujado con su tamaño real (radio atómico),
     un anillo por cada nivel de energía (= periodo) y sus electrones de valencia girando en el anillo de afuera
   - tocar un átomo le arranca un electrón (ionización): sale volando, queda con carga + y luego se recupera
   - tocar el fondo vacío hace aparecer un átomo nuevo que crece hasta su tamaño
   - acierto = destello verde, error = sacudida roja (en el lienzo de arriba, sobre las tarjetas) */
const FX = (() => {
  const cv = document.getElementById('bgfx'), top = document.getElementById('fxtop');
  const noop = { burst() { }, setTrend() { }, refresh() { }, setOn() { }, on: false };
  if (!cv || !cv.getContext) return noop;
  const ctx = cv.getContext('2d'), tctx = top.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const POOL = typeof ENGINE !== 'undefined' ? ENGINE.EL.filter(e => e.rep && e.period <= 6 && e.rad) : [];
  const RMAX = 298;
  let W = 0, H = 0, dpr = 1, raf = 0, last = 0, atoms = [], flying = [], flashes = [];
  let col = { c: '#1f5fd6', ink: '#101114', good: '#1d7f43', bad: '#c3292e', op: .5 };
  const ptr = { x: -9999, y: -9999 };
  let on = true;
  try { on = localStorage.getItem('tendencias-fondo') !== 'off'; } catch (e) { }

  function readColors() {
    const probe = document.createElement('i'); document.body.appendChild(probe);
    const res = v => { probe.style.color = v; return getComputedStyle(probe).color; };
    col = { c: res('var(--c)'), ink: res('var(--ink)'), good: res('var(--good)'), bad: res('var(--bad)'), op: parseFloat(getComputedStyle(document.body).getPropertyValue('--fx-op')) || .5 };
    probe.remove();
  }
  const scale = () => (W < 600 ? 34 : 50);
  function make(x, y, grow) {
    const e = POOL[Math.floor(Math.random() * POOL.length)] || { s: 'Na', period: 3, val: 1, rad: 190 };
    const R = 10 + Math.sqrt(e.rad / RMAX) * scale();
    const a = Math.random() * Math.PI * 2, sp = 4 + Math.random() * 7;
    return { e, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, R, g: grow ? 0 : 1, rot: Math.random() * 6.3, spin: (.25 + Math.random() * .35) * (Math.random() < .5 ? -1 : 1),
      val: e.val || 1, lost: 0, ion: 0 };
  }
  function resize() {
    W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1);
    for (const [c, x] of [[cv, ctx], [top, tctx]]) { c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
    const n = Math.round(Math.max(7, Math.min(18, W * H / 70000)));
    while (atoms.length < n) atoms.push(make(Math.random() * W, Math.random() * H, false));
    atoms.length = n;
  }
  function drawAtom(a) {
    const R = a.R * easeOut(a.g), n = a.e.period, nuc = Math.max(4, R * .2);
    ctx.save(); ctx.translate(a.x, a.y);
    ctx.globalAlpha = .1 * col.op * 2;
    ctx.strokeStyle = col.c; ctx.lineWidth = 1.2;
    for (let k = 1; k <= n; k++) { ctx.beginPath(); ctx.arc(0, 0, nuc + (R - nuc) * k / n, 0, Math.PI * 2); ctx.stroke(); }
    // núcleo
    ctx.globalAlpha = .16 * col.op * 2; ctx.fillStyle = col.c;
    ctx.beginPath(); ctx.arc(0, 0, nuc, 0, Math.PI * 2); ctx.fill();
    // electrones de valencia en el nivel de afuera
    const ne = Math.max(0, a.val - a.lost);
    ctx.globalAlpha = .3 * col.op * 2;
    for (let i = 0; i < ne; i++) {
      const ang = a.rot + i / Math.max(1, a.val) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(Math.cos(ang) * R, Math.sin(ang) * R, W < 600 ? 2.2 : 2.8, 0, Math.PI * 2); ctx.fill();
    }
    if (R > 16) {
      ctx.globalAlpha = .26 * col.op * 2; ctx.fillStyle = col.ink;
      ctx.font = `700 ${Math.round(Math.max(10, nuc * 1.1))}px Archivo, Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(a.e.s + (a.lost ? '⁺' : ''), 0, 1);
    }
    ctx.restore();
  }
  const easeOut = t => 1 - (1 - Math.min(1, t)) ** 3;
  function frame(t) {
    raf = 0;
    if (!on) return;
    const dt = Math.min(50, t - (last || t)) / 1000; last = t;
    ctx.clearRect(0, 0, W, H);
    for (const a of atoms) {
      if (a.g < 1) a.g += dt * .8;
      a.rot += a.spin * dt;
      // se apartan un poco del dedo
      const dx = a.x - ptr.x, dy = a.y - ptr.y, d = Math.hypot(dx, dy);
      if (d < 140 && d > 1) { a.vx += dx / d * 30 * dt; a.vy += dy / d * 30 * dt; }
      const sp = Math.hypot(a.vx, a.vy); if (sp > 14) { a.vx *= .97; a.vy *= .97; }
      a.x += a.vx * dt; a.y += a.vy * dt;
      const m = a.R + 10;
      if (a.x < -m) a.x = W + m; if (a.x > W + m) a.x = -m; if (a.y < -m) a.y = H + m; if (a.y > H + m) a.y = -m;
      if (a.lost) { a.ion -= dt; if (a.ion <= 0) { a.lost = 0; } }
      drawAtom(a);
    }
    ctx.fillStyle = col.c;
    for (const f of flying) {
      f.x += f.vx * dt; f.y += f.vy * dt; f.a -= dt * .6;
      ctx.globalAlpha = Math.max(0, f.a) * .5 * col.op * 2; ctx.beginPath(); ctx.arc(f.x, f.y, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    flying = flying.filter(f => f.a > 0);
    // efectos de acierto y error
    tctx.clearRect(0, 0, W, H);
    for (const f of flashes) {
      f.t += dt * 1000;
      const p = f.t / f.d;
      tctx.lineWidth = 3;
      if (f.kind === 'good') {
        tctx.strokeStyle = col.good; tctx.fillStyle = col.good;
        const r = 14 + p * 70;
        tctx.globalAlpha = (1 - p) * .8;
        tctx.beginPath(); tctx.arc(f.x, f.y, r, 0, Math.PI * 2); tctx.stroke();
        for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2 + p * 2; tctx.beginPath(); tctx.arc(f.x + Math.cos(an) * r, f.y + Math.sin(an) * r, 3.5, 0, Math.PI * 2); tctx.fill(); }
      } else {
        const sh = Math.sin(f.t * .08) * 8 * (1 - p);
        tctx.strokeStyle = col.bad; tctx.globalAlpha = (1 - p) * .85;
        tctx.beginPath(); tctx.arc(f.x + sh, f.y, 26, 0, Math.PI * 2); tctx.stroke();
        tctx.beginPath(); tctx.moveTo(f.x - 10 + sh, f.y - 10); tctx.lineTo(f.x + 10 + sh, f.y + 10); tctx.moveTo(f.x + 10 + sh, f.y - 10); tctx.lineTo(f.x - 10 + sh, f.y + 10); tctx.stroke();
      }
    }
    tctx.globalAlpha = 1;
    flashes = flashes.filter(f => f.t < f.d);
    if (!document.hidden) raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf && on && !reduce) { last = 0; raf = requestAnimationFrame(frame); } }
  function still() { ctx.clearRect(0, 0, W, H); tctx.clearRect(0, 0, W, H); if (on) for (const a of atoms) { a.g = 1; drawAtom(a); } }
  function burst(x, y, kind) {
    if (!on || reduce) return;
    if (kind === 'good' || kind === 'bad') { flashes.push({ x, y, kind, t: 0, d: kind === 'good' ? 650 : 550 }); start(); return; }
    // toque en el fondo: ¿tocó un átomo?
    const hit = atoms.find(a => Math.hypot(a.x - x, a.y - y) < a.R + 6);
    if (hit) {
      if (hit.lost < hit.val) {
        const ang = hit.rot + hit.lost / Math.max(1, hit.val) * Math.PI * 2;
        flying.push({ x: hit.x + Math.cos(ang) * hit.R, y: hit.y + Math.sin(ang) * hit.R, vx: Math.cos(ang) * 160, vy: Math.sin(ang) * 160, a: 1 });
        hit.lost++; hit.ion = 2.5;
      }
    } else {
      atoms.push(make(x, y, true));
      if (atoms.length > 24) atoms.shift();
    }
    start();
  }
  function setTrend() { readColors(); if (reduce || !on) still(); }
  function setOn(v) {
    on = v; try { localStorage.setItem('tendencias-fondo', v ? 'on' : 'off'); } catch (e) { }
    if (on) { if (reduce) still(); else start(); } else { cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); tctx.clearRect(0, 0, W, H); }
  }
  addEventListener('resize', () => { resize(); if (reduce) still(); });
  addEventListener('pointermove', e => { ptr.x = e.clientX; ptr.y = e.clientY; }, { passive: true });
  addEventListener('pointerleave', () => { ptr.x = ptr.y = -9999; });
  addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') ptr.x = ptr.y = -9999; }, { passive: true });
  addEventListener('pointerdown', e => {
    const el = e.target;
    if (el === document.body || el.id === 'app' || el.classList.contains('view') || el.tagName === 'MAIN' || el.classList.contains('page') || el.tagName === 'FOOTER') burst(e.clientX, e.clientY);
  }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', readColors);
  new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  readColors(); resize();
  if (reduce) still(); else start();
  return { burst, setTrend, setOn, refresh: readColors, get on() { return on; } };
})();

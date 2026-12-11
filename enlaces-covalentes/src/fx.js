/* ===== Fondo: átomos con sus electrones de valencia (puntos de Lewis) que se unen compartiendo pares =====
   - cada átomo flota con sus electrones de valencia alrededor; los desapareados buscan pareja
   - cuando dos átomos con electrones desapareados se acercan, comparten un par: aparece el enlace
   - tocar un átomo lo une con el más cercano; tocar el fondo vacío hace aparecer un átomo nuevo
   - acierto = destello verde con pares girando, error = sacudida roja (en el lienzo de arriba) */
const FX = (() => {
  const cv = document.getElementById('bgfx'), top = document.getElementById('fxtop');
  const noop = { burst() { }, refresh() { }, setOn() { }, on: false };
  if (!cv || !cv.getContext) return noop;
  const ctx = cv.getContext('2d'), tctx = top.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const POOL = [['H', 1, 1], ['H', 1, 1], ['C', 4, 4], ['N', 5, 3], ['O', 6, 2], ['O', 6, 2], ['F', 7, 1], ['Cl', 7, 1], ['S', 6, 2], ['P', 5, 3]];
  let W = 0, H = 0, dpr = 1, raf = 0, last = 0, atoms = [], bonds = [], flashes = [], sparks = [];
  let col = { c: '#5b4bd6', ink: '#101114', good: '#1d7f43', bad: '#c3292e', op: .5 };
  const ptr = { x: -9999, y: -9999 };
  let on = true;
  try { on = localStorage.getItem('enlaces-fondo') !== 'off'; } catch (e) { }

  function readColors() {
    const probe = document.createElement('i'); document.body.appendChild(probe);
    const res = v => { probe.style.color = v; return getComputedStyle(probe).color; };
    col = { c: res('var(--fx)'), ink: res('var(--ink)'), good: res('var(--good)'), bad: res('var(--bad)'), op: parseFloat(getComputedStyle(document.body).getPropertyValue('--fx-op')) || .5 };
    probe.remove();
  }
  const S = () => (W < 600 ? .8 : 1);
  function make(x, y, grow) {
    const [el, val, unp] = POOL[Math.floor(Math.random() * POOL.length)];
    const a = Math.random() * Math.PI * 2, sp = 5 + Math.random() * 8;
    return { el, val, free: unp, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, R: (el === 'H' ? 13 : 17) * S(), g: grow ? 0 : 1, rot: Math.random() * 6.3, spin: (.1 + Math.random() * .25) * (Math.random() < .5 ? -1 : 1), cool: 2 + Math.random() * 4 };
  }
  function resize() {
    W = innerWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1);
    for (const [c, x] of [[cv, ctx], [top, tctx]]) { c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
    const n = Math.round(Math.max(9, Math.min(22, W * H / 55000)));
    while (atoms.length < n) atoms.push(make(Math.random() * W, Math.random() * H, false));
    while (atoms.length > n) { const a = atoms.pop(); bonds = bonds.filter(b => b.a !== a && b.b !== a); }
  }
  const partners = a => bonds.filter(b => b.a === a || b.b === a).map(b => (b.a === a ? b.b : b.a));
  const bonded = (a, b) => bonds.some(x => (x.a === a && x.b === b) || (x.a === b && x.b === a));
  function link(a, b) {
    if (a.free < 1 || b.free < 1 || bonded(a, b)) return false;
    a.free--; b.free--;
    bonds.push({ a, b, t: 0, life: 7 + Math.random() * 9, len: a.R + b.R + 30 * S() });
    return true;
  }
  function unlink(bd) { bd.a.free++; bd.b.free++; bd.a.cool = bd.b.cool = 3 + Math.random() * 3; const dx = bd.b.x - bd.a.x, dy = bd.b.y - bd.a.y, d = Math.hypot(dx, dy) || 1; bd.a.vx -= dx / d * 14; bd.a.vy -= dy / d * 14; bd.b.vx += dx / d * 14; bd.b.vy += dy / d * 14; }
  const easeOut = t => 1 - (1 - Math.min(1, t)) ** 3;
  function dot(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  function drawAtom(a) {
    const k = easeOut(a.g), R = a.R * k;
    ctx.save(); ctx.translate(a.x, a.y);
    ctx.globalAlpha = .16 * col.op * 2; ctx.strokeStyle = col.c; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = .34 * col.op * 2; ctx.fillStyle = col.ink;
    ctx.font = `700 ${Math.round(15 * S() * k + 1)}px Archivo, Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(a.el, 0, 1);
    // electrones que no están en enlaces: pares solitarios y desapareados, en los lados libres
    const ps = partners(a).map(p => Math.atan2(p.y - a.y, p.x - a.x));
    const nb = ps.length, lone = a.val - nb - a.free; // electrones en pares solitarios (cada enlace usa 1 e⁻ del átomo)
    const pairs = Math.max(0, Math.floor(lone / 2)), singles = a.free;
    const base = nb ? ps[0] : a.rot;
    const slots = [0, 1, 2, 3].map(i => base + i * Math.PI / 2).filter(s => !ps.some(p => Math.abs(Math.atan2(Math.sin(s - p), Math.cos(s - p))) < .6));
    ctx.fillStyle = col.c; ctx.globalAlpha = .42 * col.op * 2;
    const rr = R + 5 * S(), dr = 2.1 * S();
    let si = 0;
    for (let i = 0; i < pairs && si < slots.length; i++, si++) {
      const s = slots[si], px = -Math.sin(s) * 3.4 * S(), py = Math.cos(s) * 3.4 * S();
      dot(Math.cos(s) * rr + px, Math.sin(s) * rr + py, dr); dot(Math.cos(s) * rr - px, Math.sin(s) * rr - py, dr);
    }
    // los desapareados brillan un poco más: buscan pareja
    ctx.globalAlpha = .7 * col.op * 2;
    for (let i = 0; i < singles && si < slots.length; i++, si++) { const s = slots[si]; dot(Math.cos(s) * rr, Math.sin(s) * rr, dr + .5); }
    ctx.restore();
  }
  function frame(t) {
    raf = 0;
    if (!on) return;
    const dt = Math.min(50, t - (last || t)) / 1000; last = t;
    ctx.clearRect(0, 0, W, H);
    // fuerzas de los enlaces (resortes)
    for (const bd of bonds) {
      bd.t += dt;
      const dx = bd.b.x - bd.a.x, dy = bd.b.y - bd.a.y, d = Math.hypot(dx, dy) || 1, f = (d - bd.len) * 1.6 * dt;
      bd.a.vx += dx / d * f; bd.a.vy += dy / d * f; bd.b.vx -= dx / d * f; bd.b.vy -= dy / d * f;
    }
    for (const bd of bonds.filter(b => b.t > b.life)) unlink(bd);
    bonds = bonds.filter(b => b.t <= b.life);
    // nuevos enlaces cuando se acercan dos átomos con electrones desapareados
    for (let i = 0; i < atoms.length; i++) for (let j = i + 1; j < atoms.length; j++) {
      const a = atoms[i], b = atoms[j];
      if (a.free && b.free && a.cool <= 0 && b.cool <= 0 && a.g >= 1 && b.g >= 1 && Math.hypot(a.x - b.x, a.y - b.y) < (a.R + b.R) * 2.6) link(a, b);
    }
    for (const a of atoms) {
      if (a.g < 1) a.g += dt * .8;
      a.cool -= dt;
      a.rot += a.spin * dt;
      const dx = a.x - ptr.x, dy = a.y - ptr.y, d = Math.hypot(dx, dy);
      if (d < 140 && d > 1) { a.vx += dx / d * 30 * dt; a.vy += dy / d * 30 * dt; }
      // los átomos libres se atraen un poco si los dos tienen electrones desapareados
      const sp = Math.hypot(a.vx, a.vy); if (sp > 16) { a.vx *= .96; a.vy *= .96; }
      a.vx *= .999; a.vy *= .999;
      a.x += a.vx * dt; a.y += a.vy * dt;
      const m = a.R + 20;
      if (a.x < -m) a.x = W + m; if (a.x > W + m) a.x = -m; if (a.y < -m) a.y = H + m; if (a.y > H + m) a.y = -m;
    }
    // enlaces: línea + el par compartido que llega al centro al formarse
    ctx.strokeStyle = col.c; ctx.fillStyle = col.c; ctx.lineWidth = 2;
    for (const bd of bonds) {
      const { a, b } = bd;
      if (Math.hypot(a.x - b.x, a.y - b.y) > Math.min(W, H) * .6) continue; // pasó por el borde
      const ang = Math.atan2(b.y - a.y, b.x - a.x), ca = Math.cos(ang), sa = Math.sin(ang);
      const x1 = a.x + ca * (a.R + 3), y1 = a.y + sa * (a.R + 3), x2 = b.x - ca * (b.R + 3), y2 = b.y - sa * (b.R + 3);
      const fade = Math.min(1, bd.t / .8, (bd.life - bd.t) / .8);
      if (bd.t < 1) {
        const p = easeOut(bd.t), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        ctx.globalAlpha = .7 * col.op * 2;
        dot(x1 + (mx - x1) * p - sa * 3, y1 + (my - y1) * p + ca * 3, 2.4); dot(x2 + (mx - x2) * p + sa * 3, y2 + (my - y2) * p - ca * 3, 2.4);
      }
      ctx.globalAlpha = .3 * col.op * 2 * Math.max(0, fade);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    for (const a of atoms) drawAtom(a);
    // chispas al tocar
    for (const s of sparks) { s.t += dt; ctx.globalAlpha = Math.max(0, 1 - s.t / .7) * .6 * col.op * 2; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(s.x, s.y, 10 + s.t * 60, 0, Math.PI * 2); ctx.stroke(); }
    sparks = sparks.filter(s => s.t < .7);
    ctx.globalAlpha = 1;
    // efectos de acierto y error
    tctx.clearRect(0, 0, W, H);
    for (const f of flashes) {
      f.t += dt * 1000;
      const p = f.t / f.d;
      tctx.lineWidth = 3;
      if (f.kind === 'good') {
        tctx.strokeStyle = col.good; tctx.fillStyle = col.good;
        const r = 14 + p * 70;
        tctx.globalAlpha = (1 - p) * .85;
        tctx.beginPath(); tctx.arc(f.x, f.y, r, 0, Math.PI * 2); tctx.stroke();
        for (let i = 0; i < 4; i++) {
          const an = i / 4 * Math.PI * 2 + p * 2.4, cx = f.x + Math.cos(an) * r, cy = f.y + Math.sin(an) * r, ox = -Math.sin(an) * 4, oy = Math.cos(an) * 4;
          tctx.beginPath(); tctx.arc(cx + ox, cy + oy, 3.4, 0, Math.PI * 2); tctx.fill();
          tctx.beginPath(); tctx.arc(cx - ox, cy - oy, 3.4, 0, Math.PI * 2); tctx.fill();
        }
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
    if (kind === 'good' || kind === 'bad') { flashes.push({ x, y, kind, t: 0, d: kind === 'good' ? 700 : 550 }); start(); return; }
    const hit = atoms.find(a => Math.hypot(a.x - x, a.y - y) < a.R + 10);
    if (hit) {
      // une el átomo tocado con el más cercano que tenga un electrón desapareado
      const near = atoms.filter(b => b !== hit && b.free && !bonded(hit, b)).sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0];
      if (hit.free && near) { link(hit, near); sparks.push({ x: hit.x, y: hit.y, t: 0 }); }
      else { const bd = bonds.find(b => b.a === hit || b.b === hit); if (bd) bd.life = bd.t; sparks.push({ x: hit.x, y: hit.y, t: 0 }); }
    } else {
      atoms.push(make(x, y, true));
      if (atoms.length > 26) { const a = atoms.shift(); for (const bd of bonds.filter(b => b.a === a || b.b === a)) unlink(bd); bonds = bonds.filter(b => b.a !== a && b.b !== a); }
    }
    start();
  }
  function setOn(v) {
    on = v; try { localStorage.setItem('enlaces-fondo', v ? 'on' : 'off'); } catch (e) { }
    if (on) { readColors(); if (reduce) still(); else start(); } else { cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); tctx.clearRect(0, 0, W, H); }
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
  return { burst, setOn, refresh: readColors, get on() { return on; } };
})();

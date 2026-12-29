// 描画と演出。遊びの状態(core.js)を読むだけで、書きかえない
import { W, H, LY, TOP, CW, CH, BY, LOSE, R0 } from './core.js';
import { ATLAS, FRUIT_PX } from './atlas.js';
const TAU = Math.PI * 2, rnd = Math.random, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const JUICE = ['#c01530', '#e63a32', '#7b479c', '#f39322', '#e0523a', '#f59a8c', '#a5c45e', '#dc3b45', '#dc3b45'];
const IMG = {};
let cv, g, K = 1, cache = new Map(), crates = {}, drops = [], puff, shade;

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
export function loadArt() {
  return Promise.all(['fruit', 'crate'].map(n => new Promise((ok, ng) => { const i = new Image(); i.onload = () => { IMG[n] = i; (i.decode ? i.decode() : Promise.resolve()).then(ok, ok); }; i.onerror = ng; i.src = `img/${n}.webp`; })));
}
// 縮めるときは半分ずつ。細かい絵がちらつかない
function shrink(img, [sx, sy, sw, sh], w, h) {
  let c = null, cw = sw, ch = sh, src = img, x = sx, y = sy;
  while (cw > w * 2) {
    const n = mk(cw / 2, ch / 2); n.getContext('2d').drawImage(src, x, y, cw, ch, 0, 0, n.width, n.height);
    src = c = n; x = y = 0; cw = n.width; ch = n.height;
  }
  const o = mk(w, h), q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(src, x, y, cw, ch, 0, 0, o.width, o.height);
  return o;
}
function sprite(l, px) {   // px: 画面の点での半径
  const r = Math.max(4, Math.round(px)), key = l * 1000 + r;
  let s = cache.get(key);
  if (!s) {
    const a = ATLAS.fruit['f' + l], b = ATLAS.fruit['g' + l], n = a[2] * r / FRUIT_PX[l];
    s = { f: shrink(IMG.fruit, a, n, n), g: shrink(IMG.fruit, b, n, n), k: a[2] / FRUIT_PX[l] };
    cache.set(key, s);
  }
  return s;
}
export function fruit(q, l, x, y, r, a = 0, scale = K, sx = 1, sy = 1) {
  const s = sprite(l, Math.min(FRUIT_PX[l], r * scale)), d = s.k * r;
  q.save(); q.translate(x, y); if (sx !== 1 || sy !== 1) q.scale(sx, sy);
  if (a) { q.save(); q.rotate(a); q.drawImage(s.f, -d / 2, -d / 2, d, d); q.restore(); } else q.drawImage(s.f, -d / 2, -d / 2, d, d);
  q.drawImage(s.g, -d / 2, -d / 2, d, d); q.restore();
}
const piece = (q, n, x, y, w, h) => { const a = ATLAS.crate[n]; q.drawImage(IMG.crate, a[0], a[1], a[2], a[3], x, y, w, h); };
export function crateArt(tier, l, v, scale = K) {
  const key = tier + '/' + l + '/' + v + '/' + Math.round(scale * 10);
  if (crates[key]) return crates[key];
  const c = mk(CW * scale, CH * scale), q = c.getContext('2d'); q.imageSmoothingQuality = 'high';
  const open = l >= 0 && tier < 3;
  q.drawImage(shrink(IMG.crate, ATLAS.crate[`c${tier}${open ? 1 : 0}${v}`], c.width, c.height), 0, 0);
  if (open) {
    q.scale(scale, scale); q.save(); q.beginPath(); q.rect(11.4, 12, 41.4, 19.2); q.clip();
    q.fillStyle = '#1d0c0499'; q.beginPath(); q.ellipse(24, 26, 15, 9, 0, 0, TAU); q.fill();
    fruit(q, l, 23, 22.6, 12.4, -.12, scale);
    const s = q.createLinearGradient(0, 12, 0, 19); s.addColorStop(0, '#1d0c04aa'); s.addColorStop(1, '#1d0c0400'); q.fillStyle = s; q.fillRect(11, 12, 42, 8); q.restore();
    if (tier === 2) { q.fillStyle = '#0000'; }
  }
  return crates[key] = c;
}
export function initView(canvas) {
  cv = canvas; g = cv.getContext('2d');
  drops = JUICE.map(c => { const o = mk(48, 48), q = o.getContext('2d'); q.fillStyle = c; q.beginPath(); q.arc(24, 24, 21, 0, TAU); q.fill();
    let s = q.createRadialGradient(18, 16, 2, 24, 24, 22); s.addColorStop(0, '#ffffff66'); s.addColorStop(.5, '#ffffff00'); s.addColorStop(1, '#3a060455'); q.fillStyle = s; q.fill();
    q.fillStyle = '#ffffffd0'; q.beginPath(); q.ellipse(16, 14, 6, 3.6, -.7, 0, TAU); q.fill(); return o; });
  puff = mk(64, 64); let q = puff.getContext('2d'), s = q.createRadialGradient(32, 32, 4, 32, 32, 32); s.addColorStop(0, '#f3dcab'); s.addColorStop(.5, '#e6c88eaa'); s.addColorStop(1, '#e6c88e00'); q.fillStyle = s; q.fillRect(0, 0, 64, 64);
  shade = mk(96, 96); q = shade.getContext('2d'); s = q.createRadialGradient(48, 48, 28, 48, 48, 48); s.addColorStop(0, '#1a0802c0'); s.addColorStop(.45, '#1a080280'); s.addColorStop(1, '#1a080200'); q.fillStyle = s; q.fillRect(0, 0, 96, 96);
  new ResizeObserver(fit).observe(cv); fit();
}
function fit() {
  const w = cv.clientWidth, d = Math.min(2.6, window.devicePixelRatio || 1);
  if (!w) return;
  const n = Math.round(w * d);
  if (cv.width !== n) { cv.width = n; cv.height = Math.round(n * H / W); K = n / W; cache.clear(); crates = {}; }
}

// ---------- 演出 ----------
const FX = { parts: [], rings: [], texts: [], tags: [], ghosts: [], rays: 0, shake: 0, punch: 0, freeze: 0, slow: 0, flash: 0, spent: 0 };
export const fx = FX;
export function resetFx() { Object.assign(FX, { parts: [], rings: [], texts: [], tags: [], ghosts: [], rays: 0, shake: 0, punch: 0, freeze: 0, slow: 0, flash: 0, spent: 0 }); }
const add = p => { if (FX.parts.length < 320) FX.parts.push(p); };
function spray(x, y, n, v, f, up = 60) { for (let i = 0; i < n; i++) { const a = rnd() * TAU, q = v * (.25 + rnd()); add({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - up, a: rnd() * TAU, va: (rnd() - .5) * 18, k: 1, d: 1.2 + rnd() * .9, s: 1, g: 700, ...f(i) }); } }
const juice = (x, y, l, n, v) => spray(x, y, n, v, () => ({ t: 'drop', l, s: 2 + rnd() * 4.5, g: 620 }));
const text = (x, y, t, c, z) => FX.texts.push({ x, y, t, c, z, k: 1 });
const stop = t => { if (FX.spent < .3) { FX.freeze = Math.max(FX.freeze, t); FX.spent += t; } };
const tag = (x, y, t, z, kind = 0) => { FX.tags = FX.tags.filter(o => Math.abs(o.y - y) > 40 || o.kind !== kind); FX.tags.push({ x: clamp(x, 78, W - 78), y, t, z, kind, k: 1, a: (rnd() - .5) * .16, age: 0 }); };
export const tierOf = b => b.gold ? 3 : b.max >= 8 ? 2 : b.max >= 3 ? 1 : 0;

export const EV = {
  fire({ l }) { FX.spent = 0; FX.punch = .3 + l * .08; spray(W / 2, LY + 12, 5, 70, () => ({ t: 'puff', s: 7 + rnd() * 6, g: -30, d: 2.4 }), 0); },
  knock({ x, y, b }) { spray(x, y, 3, 110, () => ({ t: 'wood', v: tierOf(b) % 3, s: .28 + rnd() * .25 })); FX.shake = Math.min(3, FX.shake + .8); },
  break({ b, x, y, l, gain, combo }) {
    const t = tierOf(b), big = clamp(l, 0, 7);
    spray(x, y, 7, 210 + big * 16, () => ({ t: 'wood', v: t % 3, s: .45 + rnd() * .55, x: x + (rnd() - .5) * 46, y: y + (rnd() - .5) * 26 }));
    spray(x, y, 5, 130, () => ({ t: 'straw', s: 5 + rnd() * 7, g: 330, d: .9 }));
    spray(x, y, 3, 60, () => ({ t: 'puff', s: 13 + rnd() * 9, g: -40, d: 2 }), 10);
    text(x, y - 6, '+' + gain, '#9c2415', 15 + Math.min(14, combo * 1.2));
    FX.shake = Math.min(9, FX.shake + 1.7 + big * .45); FX.punch = Math.min(1.6, FX.punch + .16 + big * .05);
    stop(.014 + big * .004);
    if (combo >= 5) tag(W - 62, 356, combo + '箱', 22 + Math.min(12, combo), 1);
    if (b.gold) {
      FX.slow = .55; FX.flash = .55;
      spray(x, y, 34, 260, () => ({ t: 'leaf', c: rnd() < .8 ? '#e8b23a' : '#fff0b8', s: 4 + rnd() * 5, g: 150, d: .5 + rnd() * .3 }), 110);
      spray(x, y, 8, 190, () => ({ t: 'ribbon', c: '#c62a20', s: 7 + rnd() * 6, g: 260, d: .7 }), 80);
      tag(x, y, '特選', 34, 2);
    }
  },
  boom({ x, y, r, l }) { FX.rings.push({ x, y, r, c: l < 0 ? '#c98a45' : JUICE[l], k: 1, t: 'splash', s: rnd() * 9 }); if (l >= 0) juice(x, y, l, 12, 230); else spray(x, y, 7, 260, () => ({ t: 'wood', v: 0, s: .4 + rnd() * .4 })); FX.shake = Math.min(9, FX.shake + 2.4); },
  drip({ x, y, X, Y, l }) { FX.rings.push({ x, y, X, Y, c: JUICE[l], k: 1, t: 'jet' }); juice(X, Y, Math.min(7, l), 7, 150); },
  bounce({ x, y }) { FX.rings.push({ x, y: y + 12, r: 30, c: '#c98a45', k: .8, t: 'flat' }); },
  pop({ x, y, l, mini }) { juice(x, y, l, mini ? 5 : 12 + l * 3, 150 + l * 12); if (!mini) FX.rings.push({ x, y, r: R0[l] * 1.5 + 14, c: JUICE[l], k: 1, t: 'splash', s: rnd() * 9 }); },
  merge({ x, y, l, from, a, b, gain, chain, lucky }) {
    FX.ghosts.push({ l: from, a, b, x, y, k: 1 });
    FX.rings.push({ x, y, r: R0[l] * 1.75 + 10, c: JUICE[from], k: 1, t: 'splash', s: rnd() * 9 });
    juice(x, y, from, 7 + l * 3, 130 + l * 20);
    spray(x, y, 2 + (l >> 1), 120, () => ({ t: 'leaf', c: rnd() < .5 ? '#5f9a3c' : '#86b84c', s: 4 + rnd() * 4, g: 210, d: .8 }), 90);
    text(x, y - R0[l] * .5, '+' + gain, '#fff6dc', 15 + l * 1.6);
    if (l >= 4) { FX.shake = Math.min(7, FX.shake + l * .7); stop(.03); }
    if (chain >= 2) {
      tag(W / 2, 520 - Math.min(5, chain) * 5, chain + '連鎖', 38 + Math.min(6, chain) * 6, 0);
      FX.punch = Math.min(1.8, FX.punch + chain * .16);
      if (chain >= 4) { FX.rays = 1; FX.shake = Math.min(9, FX.shake + chain); }
      if (chain >= 3) for (let i = 0; i < chain * 3; i++) add({ t: 'paper', c: ['#c62a20', '#fdf4df', '#e8b23a', '#4c8a5c'][i & 3], x: rnd() * W, y: 24 - rnd() * 30, vx: (rnd() - .5) * 60, vy: 40 + rnd() * 90, a: rnd() * TAU, va: (rnd() - .5) * 10, s: 4 + rnd() * 4, g: 90, k: 1, d: .42 });
    }
    if (lucky) tag(x, y - 46, '当たり', 24, 2);
  },
  melon({ x, y, gone }) {
    FX.rays = 1.6; FX.shake = 11; FX.punch = 2; FX.flash = .8; FX.slow = .8; FX.spent = 0; stop(.12);
    juice(x, y, 7, 60, 420); spray(x, y, 22, 330, () => ({ t: 'seed', s: 3 + rnd() * 2 }), 120);
    for (let i = 0; i < 3; i++) FX.rings.push({ x, y, r: 130 + i * 70, c: i & 1 ? '#7fb24a' : '#dc3b45', k: 1 + i * .25, t: 'splash', s: i * 3 });
    for (const o of gone) { spray(o.x, o.y, 6, 260, () => ({ t: 'wood', v: tierOf(o.b) % 3, s: .5 + rnd() * .5 })); spray(o.x, o.y, 2, 60, () => ({ t: 'puff', s: 16, g: -40, d: 2 })); }
    tag(W / 2, 300, 'スイカ合体 +1000', 27, 2);
  },
  settled({ combo }) { if (combo >= 7) tag(W / 2, 250, `まとめて${combo}箱`, 34, 0); FX.tags = FX.tags.filter(o => o.kind !== 1); },
  clear() { tag(W / 2, 168, '全部壊した +200', 27, 2); },
  brake() { tag(W / 2, 214, '木箱は止まっている', 22, 3); },
  row() { FX.shake = Math.min(3, FX.shake + .9); },
  swap({ x, y }) { spray(x, y, 3, 60, () => ({ t: 'puff', s: 9, g: 0, d: 3 }), 0); },
};
export function stepFx(dt) {
  const real = dt;
  if (FX.freeze > 0) FX.freeze -= real;
  if (FX.slow > 0) FX.slow -= real;
  FX.shake *= Math.exp(-7.5 * dt); FX.punch *= Math.exp(-6 * dt); FX.flash = Math.max(0, FX.flash - dt * 2.4); FX.rays = Math.max(0, FX.rays - dt * .8);
  for (const p of FX.parts) { p.vy += p.g * dt; if (p.g < 400) { const d = Math.exp(-1.6 * dt); p.vx *= d; if (p.vy > 130) p.vy = 130; } p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; p.k -= dt * p.d; }
  FX.parts = FX.parts.filter(p => p.k > 0);
  for (const a of [FX.rings, FX.ghosts]) for (const o of a) o.k -= dt * (o.t === 'jet' ? 3.4 : a === FX.ghosts ? 9 : 2.6);
  FX.rings = FX.rings.filter(o => o.k > 0); FX.ghosts = FX.ghosts.filter(o => o.k > 0);
  for (const t of FX.texts) t.k -= dt * 1.15; FX.texts = FX.texts.filter(t => t.k > 0);
  for (const t of FX.tags) { t.age += dt; t.k -= dt * (t.kind === 2 ? .75 : .95); } FX.tags = FX.tags.filter(t => t.k > 0);
}
export const timeScale = () => FX.freeze > 0 ? 0 : FX.slow > 0 ? .38 : 1;

// ---------- 描く部品 ----------
const FONT = 'Pop,Kaku,"Hiragino Sans",sans-serif';
function label(q, t, x, y, z, c, o, w = 4) { q.font = z + 'px ' + FONT; q.textAlign = 'center'; q.textBaseline = 'middle'; if (o) { q.lineWidth = w; q.lineJoin = 'round'; q.strokeStyle = o; q.strokeText(t, x, y); } q.fillStyle = c; q.fillText(t, x, y); }
function burstPath(q, w, h, n) { q.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU, d = i & 1 ? .84 : 1; q.lineTo(Math.cos(a) * w * d, Math.sin(a) * h * d); } q.closePath(); }
function splash(q, o) { // 果汁の輪
  const e = 1 - clamp(o.k, 0, 1), r = o.r * (1 - (1 - e) ** 3), th = Math.min(30, o.r * .34) * o.k;
  q.globalAlpha = clamp(o.k * 1.3, 0, .85); q.fillStyle = o.c; q.beginPath();
  for (let i = 0; i <= 110; i++) { const a = i / 110 * TAU, d = r + th * (.42 + .24 * Math.sin(a * 9 + o.s) + .2 * Math.sin(a * 5 + o.s * 2) + .14 * Math.sin(a * 14 + o.s * 3)); q.lineTo(o.x + Math.cos(a) * d, o.y + Math.sin(a) * d); }
  q.closePath(); for (let i = 110; i >= 0; i--) { const a = i / 110 * TAU, d = Math.max(0, r - th * .55); q.lineTo(o.x + Math.cos(a) * d, o.y + Math.sin(a) * d); }
  q.closePath(); q.fill('evenodd');
  q.strokeStyle = '#ffffff90'; q.lineWidth = 1.6 * o.k; q.beginPath(); q.arc(o.x, o.y, r + th * .1, 3.4, 4.6); q.stroke();
}
const CRACK = [[[15, 4], [21, 13], [16, 20], [23, 28], [19, 39]], [[49, 3], [44, 12], [50, 19], [43, 30], [47, 40]], [[4, 24], [15, 20], [27, 25], [38, 19], [60, 24]], [[30, 3], [34, 14], [29, 22], [35, 40]]];
function cracks(q, x, y, n) { q.lineJoin = 'round'; for (const [c, w, d] of [['#fff0c866', 1, 1], ['#2a1206', 1.8, 0]]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); for (let i = 0; i < n; i++) CRACK[i].forEach(([a, b], j) => j ? q.lineTo(x + a + d, y + b + d) : q.moveTo(x + a + d, y + b + d)); q.stroke(); } }
const elastic = t => t >= 1 ? 1 : 1 + Math.pow(2, -8 * t) * Math.sin((t * 8 - .75) * 2.1) * .9;

export function draw(G, ui, now, acc) {
  const S = G.S, R = G.R;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
  g.setTransform(K, 0, 0, K, 0, 0);
  const sh = ui.shake ? FX.shake : 0, pu = ui.shake ? FX.punch * .008 : 0;
  g.save();
  if (sh > .15 || pu > .0005) { g.translate(W / 2 + (rnd() - .5) * sh, H * .45 + (rnd() - .5) * sh); g.scale(1 + pu, 1 + pu); g.translate(-W / 2, -H * .45); }

  if (FX.rays > 0) { // 日ざし
    const c = g.createRadialGradient(W / 2, 330, 20, W / 2, 330, 420); c.addColorStop(0, '#fff3c4'); c.addColorStop(1, '#fff3c400');
    g.globalAlpha = clamp(FX.rays, 0, 1) * .5; g.fillStyle = c; g.beginPath();
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + now * .35; g.moveTo(W / 2, 330); g.arc(W / 2, 330, 430, a, a + .26); g.closePath(); } g.fill(); g.globalAlpha = 1;
  }

  // 終わりの線(ロープ)
  let low = 0; for (const b of S.boxes) low = Math.max(low, b.r);
  const ry = BY + LOSE * CH + 3, warn = low >= LOSE - 2, sway = warn ? Math.sin(now * 9) * 1.6 : 0;
  for (const [c, w, d] of [['#5a2c1040', 5, 3], [warn ? '#8f1f14' : '#9b7a48', 5, 0], [warn ? '#f0604a' : '#e2c48c', 3.4, -.5]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(-6, ry - 6 + d); g.quadraticCurveTo(W / 2, ry + 8 + d + sway * 2, W + 6, ry - 6 + d); g.stroke(); }
  g.strokeStyle = warn ? '#7d140c' : '#8a6a3c'; g.lineWidth = 1; g.beginPath(); for (let x = 2; x < W; x += 7) { const t = x / W, y = ry - 6 + 28 * t * (1 - t) + sway * 4 * t * (1 - t); g.moveTo(x - 1.6, y + 1.8); g.lineTo(x + 1.6, y - 2); } g.stroke();

  // 木箱
  for (const b of S.boxes) {
    const t = tierOf(b), j = b.hit && ui.shake ? (rnd() - .5) * 4 * b.hit : 0, wob = b.r >= LOSE - 1 ? Math.sin(now * 16 + b.c) * .8 : 0;
    const x = G.boxX(b) + j + wob, y = G.boxY(b) - b.hit * 2.2;
    g.fillStyle = '#5a2c1030'; g.beginPath(); g.roundRect(x + 5, y + 7, CW - 6, CH - 4, 4); g.fill();
    g.drawImage(crateArt(t, b.l, b.v), x, y, CW, CH);
    if (b.gold) { const p = (now * .45 + b.c * .1) % 1.6; if (p < 1) { g.save(); g.beginPath(); g.roundRect(x + 2, y + 2, CW - 4, CH - 4, 3); g.clip(); g.globalAlpha = .5 * Math.sin(p * Math.PI); g.fillStyle = '#fff8d8'; g.beginPath(); const s = x - 24 + p * 96; g.moveTo(s, y); g.lineTo(s + 13, y); g.lineTo(s - 5, y + CH); g.lineTo(s - 18, y + CH); g.fill(); g.restore(); } }
    if (b.hp < b.max) cracks(g, x, y, b.hp < b.max * .34 ? 4 : b.hp < b.max * .67 ? 2 : 1);
    if (b.max > 1) { // 耐久の札
      const n = String(b.hp), w = 13 + n.length * 8, cx = b.gold ? x + CW - w / 2 - 4 : b.l < 0 ? x + CW / 2 : x + 47, cy = b.gold ? y + 33 : y + 21.5;
      g.fillStyle = b.hit ? '#fff' : '#fffaf0'; g.fillRect(cx - w / 2, cy - 9, w, 18);
      label(g, n, cx, cy + .6, 14.5, '#1d1712');
    }
    if (b.hit > 0) { g.globalAlpha = b.hit * .45; g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(x + 2, y + 2, CW - 4, CH - 4, 3); g.fill(); g.globalAlpha = 1; }
  }

  // 木枠の果物
  for (const f of S.fruits) { const r = R[f.l] * 1.28, y = f.y + R[f.l] * .16; if (f.y > TOP - 20) g.drawImage(shade, f.x - r + 3, y - r, r * 2, r * 2); }
  for (const f of S.fruits) { const s = f.s < 1 ? elastic(clamp((f.s - .2) / .8, .05, 1)) : 1; fruit(g, f.l, f.x, f.y, R[f.l], f.a, K, s, s); }
  if (S.phase === 'aim') { // あふれそうなとき、木枠の口を赤く
    let top = H; for (const f of S.fruits) top = Math.min(top, f.y - R[f.l]);
    if (top < TOP + 34) { g.globalAlpha = .35 + .25 * Math.sin(now * 6); g.fillStyle = '#d8301c'; g.fillRect(0, TOP - 9, W, 12); g.globalAlpha = 1; }
    if (ui.hint) for (const f of S.fruits) if (f.l > S.load) { g.strokeStyle = '#fff6dc'; g.lineWidth = 2; g.globalAlpha = .3 + .3 * Math.sin(now * 5); g.beginPath(); g.arc(f.x, f.y, R[f.l] + 2, 0, TAU); g.stroke(); g.globalAlpha = 1; }
  }
  for (const o of FX.ghosts) { const e = 1 - o.k; for (const p of [o.a, o.b]) { g.globalAlpha = o.k; fruit(g, o.l, p[0] + (o.x - p[0]) * e, p[1] + (o.y - p[1]) * e, R[o.l] * (1 + e * .25), 0); } g.globalAlpha = 1; }

  // 発射台
  piece(g, 'launch', W / 2 - 46, LY - 1, 92, 46);
  if (S.phase === 'aim') {
    if (ui.aim != null) {
      const p = G.preview(ui.aim);
      p.forEach(([x, y], i) => { const r = Math.max(1.6, 5 - i * .11); g.globalAlpha = Math.max(.25, 1 - i * .028); g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(x, y, r + 1.6, 0, TAU); g.fill(); g.fillStyle = JUICE[S.load]; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); });
      g.globalAlpha = 1;
    }
    const r = Math.min(32, R[S.load]), by = LY + 14 - r * .86, br = Math.sin(now * 3) * .012;
    g.drawImage(shade, W / 2 - r * .95, LY + 6, r * 1.9, 14);
    fruit(g, S.load, W / 2, by, r, ui.aim != null ? (ui.aim + Math.PI / 2) * .5 : 0, K, 1 + br, 1 - br);
    label(g, '力 ' + G.power(S.load), W / 2 + 78, LY + 3, 22, '#1d1712', '#fbf0d6', 5);
    if (ui.hint && ui.aim == null) { const x = Math.sin(now * 2) * 70; label(g, 'なぞって狙い、離すと撃つ', W / 2, 330, 17, '#7d2a16', '#fdf4df', 5); g.fillStyle = '#7d2a16'; g.globalAlpha = .8; g.beginPath(); g.arc(W / 2 + x, 360, 7, 0, TAU); g.fill(); g.globalAlpha = .25; g.beginPath(); g.arc(W / 2 + x, 360, 13, 0, TAU); g.fill(); g.globalAlpha = 1; }
  }

  // 飛んでいる果物
  for (const s of S.shots) {
    const x = s.x + s.vx * acc, y = s.y + s.vy * acc, r = s.mini ? R[0] * .8 : s.r, v = Math.hypot(s.vx, s.vy), n = 5;
    for (let i = n; i > 0; i--) { g.globalAlpha = .13 * (1 - i / (n + 1)) + .03; g.fillStyle = JUICE[s.l]; g.beginPath(); g.arc(x - s.vx / v * i * r * .42, y - s.vy / v * i * r * .42, r * (1 - i * .12), 0, TAU); g.fill(); }
    g.globalAlpha = 1; fruit(g, s.l, x, y, r, s.spin);
    if (!s.mini) label(g, s.p, x, y + 1, Math.max(14, r * .56), '#fffaf0', '#4a160c', 4);
  }

  // 果汁・しぶき・木くず
  for (const o of FX.rings) {
    if (o.t === 'jet') { const e = 1 - o.k; g.globalAlpha = clamp(o.k * 1.4, 0, 1); g.strokeStyle = o.c; g.lineCap = 'round'; const mx = (o.x + o.X) / 2 + 34, my = Math.min(o.y, o.Y) - 10; for (let i = 0; i < 9; i++) { const t = clamp(e * 1.7 - i * .055, 0, 1), u = 1 - t, x = u * u * o.x + 2 * u * t * mx + t * t * o.X, y = u * u * o.y + 2 * u * t * my + t * t * o.Y, z = 13 - i * 1.2; g.drawImage(drops[Math.max(0, JUICE.indexOf(o.c))], x - z / 2, y - z / 2, z, z); } }
    else if (o.t === 'flat') { g.globalAlpha = o.k; g.strokeStyle = '#c98a45'; g.lineWidth = 4 * o.k; g.beginPath(); g.ellipse(o.x, o.y, o.r * (1.6 - o.k), 7 * (1.6 - o.k), 0, 0, TAU); g.stroke(); }
    else splash(g, o);
  }
  g.globalAlpha = 1;
  for (const p of FX.parts) {
    g.globalAlpha = clamp(p.k * 2.2, 0, 1);
    if (p.t === 'puff') { const s = p.s * (2.3 - p.k * 1.3); g.globalAlpha = p.k * .55; g.drawImage(puff, p.x - s, p.y - s, s * 2, s * 2); continue; }
    g.save(); g.translate(p.x, p.y);
    switch (p.t) {
      case 'wood': g.rotate(p.a); piece(g, 's' + p.v, -13 * p.s, -4.5 * p.s, 26 * p.s, 9 * p.s); break;
      case 'drop': { const v = Math.hypot(p.vx, p.vy); g.rotate(Math.atan2(p.vy, p.vx)); const e = 1 + Math.min(1, v / 420); g.drawImage(drops[Math.min(7, p.l)], -p.s * e, -p.s / Math.sqrt(e), p.s * 2 * e, p.s * 2 / Math.sqrt(e)); break; }
      case 'straw': g.rotate(p.a); g.strokeStyle = '#d9ae55'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-p.s, 0); g.quadraticCurveTo(0, p.s * .5, p.s, 0); g.stroke(); break;
      case 'seed': g.rotate(p.a); g.fillStyle = '#26140c'; g.beginPath(); g.ellipse(0, 0, p.s, p.s * .55, 0, 0, TAU); g.fill(); break;
      case 'leaf': g.rotate(p.a * .4); g.scale(1, Math.cos(p.a * 2)); g.fillStyle = p.c; g.beginPath(); g.moveTo(-p.s, 0); g.quadraticCurveTo(0, -p.s * .9, p.s, 0); g.quadraticCurveTo(0, p.s * .9, -p.s, 0); g.fill(); break;
      case 'ribbon': g.rotate(p.a); g.strokeStyle = p.c; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-p.s, 0); g.bezierCurveTo(-p.s * .3, -p.s, p.s * .3, p.s, p.s, 0); g.stroke(); break;
      default: g.rotate(p.a * .5); g.scale(1, Math.cos(p.a)); g.fillStyle = p.c; g.fillRect(-p.s, -p.s * .6, p.s * 2, p.s * 1.2);
    }
    g.restore();
  }
  g.globalAlpha = 1;
  if (FX.flash > 0) { g.globalAlpha = FX.flash * .5; g.fillStyle = '#fff3cf'; g.fillRect(-20, -20, W + 40, H + 40); g.globalAlpha = 1; }
  for (const t of FX.texts) { const e = 1 - t.k; g.globalAlpha = clamp(t.k * 2.2, 0, 1); label(g, t.t, clamp(t.x, 46, W - 46), Math.max(48, t.y - 30 * (1 - (1 - e) ** 3)), t.z * (e < .12 ? .6 + e * 4 : 1), t.c, t.y > TOP - 30 ? '#4a160c' : '#fff8e6', 4.5); }
  g.restore();

  // 大きな筆文字と、丸い札
  for (const t of FX.tags) {
    const s = elastic(Math.min(1, t.age * 3.2)) * (t.k < .15 ? t.k / .15 : 1); if (s <= .01) continue;
    g.save(); g.translate(t.x, t.y); g.rotate(t.a - .05); g.scale(s, s);
    if (t.kind === 2 && t.t.length < 5) { // 果物に貼る丸いシール
      const r = t.z * 1.35; g.fillStyle = '#c22417'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
      g.strokeStyle = '#fff8e8'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, r - 4, 0, TAU); g.stroke(); label(g, t.t, 0, 1, t.z * .86, '#fff8e8');
    } else if (t.kind === 3) label(g, t.t, 0, 0, t.z, '#1d1712', '#fdf4df', 6);
    else { g.save(); g.translate(0, t.z * .09); label(g, t.t, 0, 0, t.z, '#5c0f08', '#5c0f08', t.z * .3); g.restore(); label(g, t.t, 0, 0, t.z, t.kind === 0 ? '#fff8e8' : '#ffd93b', '#c22417', t.z * .3); }
    g.restore();
  }
}

// ---------- 小さな挿し絵(強化の札・遊び方) ----------
export function picture(c, k) {
  c.width = c.height = 228; const q = c.getContext('2d'), Z = 228 / 64; q.scale(Z, Z);
  const s = q.createLinearGradient(0, 0, 0, 64); s.addColorStop(0, '#fdf1d2'); s.addColorStop(1, '#eccb8d'); q.fillStyle = s; q.fillRect(0, 0, 64, 64);
  const f = (l, x, y, r, a = 0) => fruit(q, l, x, y, r, a, Z), box = (x, y, w, t = 0, l = -1) => q.drawImage(crateArt(t, l, 0, 4), x, y, w, w * CH / CW);
  const arrow = (x, y, X, Y, c = '#b8321f') => { const a = Math.atan2(Y - y, X - x); for (const [col, w] of [['#fffaf0', 8], [c, 5]]) { q.strokeStyle = q.fillStyle = col; q.lineWidth = w; q.lineCap = q.lineJoin = 'round'; q.beginPath(); q.moveTo(x, y); q.lineTo(X, Y); q.stroke(); q.lineWidth = w - 3; q.beginPath(); q.moveTo(X + Math.cos(a) * 7, Y + Math.sin(a) * 7); q.lineTo(X + Math.cos(a + 2.2) * 7, Y + Math.sin(a + 2.2) * 7); q.lineTo(X + Math.cos(a - 2.2) * 7, Y + Math.sin(a - 2.2) * 7); q.closePath(); q.fill(); q.stroke(); } };
  const star = (r, c) => { q.save(); q.translate(32, 32); burstPath(q, r, r, 13); q.fillStyle = c; q.fill(); q.restore(); };
  const drop = (l, x, y, z) => q.drawImage(drops[l], x - z / 2, y - z / 2, z, z);
  const dots = (...p) => { for (const [x, y] of p) { q.fillStyle = '#fffaf0'; q.beginPath(); q.arc(x, y, 3, 0, TAU); q.fill(); q.fillStyle = '#c01530'; q.beginPath(); q.arc(x, y, 2.1, 0, TAU); q.fill(); } };
  ({
    pow() { f(4, 27, 36, 20); arrow(52, 50, 52, 20); },
    two() { f(3, 32, 38, 15); f(0, 13, 24, 9); f(0, 51, 24, 9); },
    bom() { star(31, '#f2b632'); star(22, '#e2582a'); box(11, 18, 42); },
    shk() { box(11, 3, 42); f(2, 19, 50, 11); f(2, 45, 50, 11); drop(2, 32, 40, 9); drop(2, 26, 35, 6); drop(2, 38, 35, 6); },
    bnc() { q.strokeStyle = '#8a6a3c'; q.lineWidth = 5; q.beginPath(); q.moveTo(4, 54); q.quadraticCurveTo(32, 60, 60, 54); q.stroke(); arrow(20, 24, 29, 44); arrow(37, 44, 48, 20); f(3, 14, 15, 11); },
    prc() { box(11, 20, 42); arrow(32, 58, 32, 13); f(2, 32, 14, 11); },
    juc() { star(30, '#f39322'); star(18, '#ffe2a0'); for (let i = 0; i < 7; i++) drop(3, 32 + Math.cos(i * .9) * 24, 32 + Math.sin(i * .9) * 24, 8); f(3, 32, 32, 11); },
    sml() { f(5, 22, 28, 19); arrow(38, 47, 44, 51); f(5, 55, 55, 7); },
    lck() { f(1, 13, 47, 10); arrow(20, 34, 26, 26, '#2f6b45'); f(3, 45, 24, 17); },
    slw() { box(11, 6, 42, 2); q.strokeStyle = '#b8321f'; q.lineWidth = 6; q.lineCap = 'round'; q.beginPath(); q.moveTo(10, 45); q.lineTo(54, 45); q.moveTo(18, 55); q.lineTo(46, 55); q.stroke(); },
    h1() { box(-6, 4, 38, 0, 0); box(30, 4, 38, 1); dots([32, 44], [38, 38], [44, 32]); f(1, 24, 52, 10); },
    h2() { box(10, 2, 44, 0, 1); arrow(32, 36, 32, 44, '#2f6b45'); f(1, 32, 55, 8); },
    h3() { f(1, 13, 20, 10); f(1, 33, 20, 10); arrow(23, 34, 28, 40, '#2f6b45'); f(2, 44, 46, 15); },
    h4() { f(1, 14, 48, 10); f(4, 42, 34, 19); q.strokeStyle = '#b8321f'; q.lineWidth = 2.5; q.setLineDash([4, 4]); q.beginPath(); q.arc(42, 34, 22, 0, TAU); q.stroke(); },
    h5() { box(-4, 0, 34, 1); box(32, 0, 34, 0, 0); arrow(16, 28, 16, 38); arrow(48, 28, 48, 38); q.strokeStyle = '#b8321f'; q.lineWidth = 4; q.beginPath(); q.moveTo(2, 54); q.quadraticCurveTo(32, 60, 62, 54); q.stroke(); },
    h6() { box(6, 14, 52, 3); },
  })[k]();
}
export function portrait(c, l) { c.width = c.height = 160; const q = c.getContext('2d'); q.scale(2.5, 2.5); fruit(q, l, 32, 33, 23, 0, 2.5); }

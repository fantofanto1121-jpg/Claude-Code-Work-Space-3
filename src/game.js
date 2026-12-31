/* ===== コース ===== */
/* z:区間[種類,始,終] g:菓子折り[x,高さ] b:障害[種類,x] h:高さ[x,y] w:相手の歩き[振幅,周期] */
const CH = [
  { t: 'office', b: 'bucho' }, { t: 'lobby', b: 'shacho' }, { t: 'ryotei', b: 'okami' },
  { t: 'snow', b: 'kuma' }, { t: 'airport', b: 'kicho' }, { t: 'moon', b: 'uchujin' }];
const ST = [
  { d: 26, why: '部長の湯のみで、金魚を飼った', g: [[13, 0]] },
  { d: 44, why: '部長の悪口を、部長に送信した', g: [[4, 1.5], [30, 0]], b: [['obs', 20]] },
  { d: 62, why: '部長の送別会を開いた。異動は別の人だった', z: [['wax', 28, 42]], g: [[12, 0], [47, 0]], b: [['ban', 22]] },
  { d: 58, why: '社長の銅像を、逆さに建てた', z: [['rough', 18, 27]], g: [[10, 0], [36, 0]] },
  { d: 74, why: '社長を会場に置いて帰った', h: [[24, 0], [28, 1.3], [28, 0]], g: [[32.5, 1.9], [54, 0]], z: [['rough', 44, 50]] },
  { d: 84, why: '会社のロゴを、自分の顔に変えた', z: [['wax', 34, 52]], g: [[20, 0], [60, 0]], b: [['ban', 28], ['obs', 58]], w: [2.2, 5] },
  { d: 66, why: '障子を、全部きれいに指で破った', b: [['obs', 9], ['obs', 34]], g: [[5, 1.7], [42, 0]], z: [['wax', 46, 56]] },
  { d: 82, why: '池の鯉に名前をつけて、連れて帰った', z: [['rough', 24, 32], ['wax', 50, 64]], b: [['ban', 38]], g: [[14, 0], [70, 0]] },
  { d: 92, why: '掛け軸の虎に、眼鏡を描き足した', h: [[30, 0], [34, 1.5], [34, 0]], z: [['wax', 72, 89]], g: [[39.5, 2.1], [62, 0]], b: [['obs', 58], ['ban', 20]], w: [1.6, 4] },
  { d: 120, why: '冬眠中の熊に、目覚まし時計を贈った', h: [[0, 12], [15, 12], [70, 1], [90, 0]], g: [[40, 0], [88, 0]] },
  { d: 150, why: '熊の鮭を、全部フレークにした', h: [[0, 20], [12, 20], [50, 11], [56, 12.4], [56, 9], [100, 1], [115, 0]], g: [[61, 2.6], [112, 0]], b: [['obs', 82]], z: [['rough', 118, 126]] },
  { d: 170, why: '熊のハチミツを、減塩しょうゆと入れ替えた', h: [[0, 26], [10, 26], [48, 14], [66, 16.5], [110, 3], [116, 4.2], [116, 1.5], [135, 0]], g: [[58, 0], [121, 2.4]], z: [['wax', 128, 146], ['rough', 78, 88]], w: [2.4, 6] },
  { d: 110, why: '機内放送で、演歌を三曲歌った', z: [['fwd', 30, 50]], g: [[20, 0], [70, 0]], b: [['obs', 60]] },
  { d: 130, why: '飛行機を、洗車機に入れた', z: [['fwd', 24, 42], ['back', 70, 78]], h: [[52, 0], [56, 1.6], [56, 0]], g: [[62, 2.1], [92, 0]], b: [['ban', 88]] },
  { d: 150, why: '滑走路で、盆踊り大会を開いた', z: [['fwd', 22, 44], ['wax', 78, 104], ['back', 116, 122]], g: [[52, 0], [110, 0]], b: [['ban', 60], ['obs', 70], ['ban', 74]], w: [3, 6] },
  { d: 130, why: '月の石で、たくあんを漬けた', h: [[0, 6], [20, 6], [40, 1], [50, 2.6], [50, 0], [90, 0]], g: [[62, 4], [96, 0]] },
  { d: 165, why: '宇宙船を、駐車違反で移動させた', h: [[0, 14], [14, 14], [40, 5], [48, 6.6], [48, 3], [90, 3], [98, 4.6], [98, 0]], g: [[62, 5.6], [132, 0]], z: [['wax', 118, 140]], b: [['obs', 80]] },
  { d: 200, why: '宇宙会議に、三百年遅刻した', h: [[0, 18], [12, 18], [50, 6], [58, 8], [58, 4], [104, 4], [112, 6], [112, 0]], g: [[74, 7], [160, 0]], z: [['fwd', 84, 94], ['wax', 146, 176]], b: [['ban', 138], ['obs', 156]], w: [3, 5] },
];
const RANK = [['神土下座', .1], ['完璧な土下座', .3], ['見事な土下座', 1], ['ぎりぎり土下座', 2]];
const PASS = 2;
function course(def, ci) {
  const C = { d: def.d, why: def.why, z: def.z || [], g: (def.g || []).map(p => ({ x: p[0], y: p[1] })), b: (def.b || []).map(p => ({ k: p[0], x: p[1] })), h: def.h, w: def.w, T: THEMES[CH[ci].t], boss: CH[ci].b, theme: CH[ci].t };
  const h = def.h;
  C.height = !h ? () => 0 : x => { if (x < h[0][0]) return h[0][1]; for (let i = h.length - 1; i >= 0; i--) if (x >= h[i][0]) { if (i === h.length - 1) return h[i][1]; const a = h[i], b = h[i + 1]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return 0; };
  C.slope = x => (C.height(x + .02) - C.height(x)) / .02 > 5 || C.height(x + .02) - C.height(x) < -.3 ? 0 : (C.height(x + .02) - C.height(x)) / .02;
  C.gh = C.T.hill ? C.height : () => 0;
  C.g.forEach(g => g.y += C.height(g.x) + .35);
  return C;
}
/* ===== 物理 ===== */
const VMIN = 6, VMAX = 25, ANG = 60;
function newRun(C, p, a, t0) {
  const v = VMIN + (VMAX - VMIN) * p, y = C.height(0);
  return { C, x: 0, y: y + .05, vx: v * Math.cos(a), vy: v * Math.sin(a), v: 0, air: true, heat: 0, burn: 0, got: C.g.map(() => 0), hit: C.b.map(() => 0), n: 0, t: 0, bt: t0 || 0, brake: 0, fric: 0, spin: 0, end: null, ev: [], hold: false, zone: '' };
}
const bossX = (C, t) => C.d + (C.w ? C.w[0] * Math.sin(t * 6.2832 / C.w[1]) : 0);
function step(r, dt, hold) {
  if (r.end) return; const C = r.C, G = 14 * (C.T.g || 1), ox = r.x; r.t += dt; r.bt += dt; r.hold = hold; r.brake = 0;
  if (r.burn > 0) { r.burn -= dt; if (r.burn <= 0) r.heat = .45; }
  if (r.air) {
    r.vy -= (G + (hold ? 34 : 0)) * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.heat = Math.max(0, r.heat - .3 * dt); r.zone = '';
    const h = C.height(r.x);
    if (r.y <= h) { const s = C.slope(r.x), k = Math.hypot(1, s), v = (r.vx + r.vy * s) / k, imp = Math.max(0, (r.vx * s - r.vy) / k); r.y = h; r.air = false; r.v = Math.max(.5, v - imp * .16); r.ev.push(['land', imp]); }
  } else {
    let mu = C.theme === 'snow' ? 1.9 : C.theme === 'moon' ? 2.5 : C.theme === 'ryotei' ? 4 : C.theme === 'airport' ? 3.1 : 3.6, bk = 9.5, add = 0; r.zone = '';
    for (const z of C.z) if (r.x >= z[1] && r.x < z[2]) { r.zone = z[0]; if (z[0] === 'wax') { mu = .8; bk = 3.2; } else if (z[0] === 'rough') { mu = 8.5; bk = 7; } else if (z[0] === 'fwd') add = 8; else add = -7; }
    const s = C.slope(r.x), k = Math.hypot(1, s);
    if (hold && r.burn <= 0) { r.brake = bk; r.heat += (.22 + r.v / 25 * .62) * dt * (r.zone === 'wax' ? .4 : 1); r.fric += r.v * dt; if (r.heat >= 1) { r.heat = 1; r.burn = 1.3; r.ev.push(['burn']); } }
    else if (r.burn <= 0) r.heat = Math.max(0, r.heat - .38 * dt);
    r.v += (-14 * s / k * .8 + add - mu - r.brake) * dt; if (r.v > 34) r.v = 34;
    if (r.v <= .12) { r.v = 0; r.vx = 0; r.end = 'stop'; }
    else {
      r.vx = r.v / k; r.vy = r.v * s / k; r.x += r.vx * dt; const by = r.y + r.vy * dt - G * dt * dt / 2, h = C.height(r.x);
      if (h < by - .02 && r.v > 3) { r.y = by; r.air = true; r.ev.push(['jump']); } else r.y = h;
    }
  }
  C.g.forEach((g, i) => { if (!r.got[i] && g.x > ox - 1.6 && g.x < r.x + .3 && Math.abs(r.y + .35 - g.y) < 1.15) { r.got[i] = 1; r.n++; if (r.air) r.vx += 1.2; else r.v += 1.2; r.ev.push(['gift', g]); } });
  C.b.forEach((b, i) => { if (!r.hit[i] && b.x > ox - .1 && b.x <= r.x && r.y - C.height(b.x) < (b.k === 'ban' ? .12 : .75)) { r.hit[i] = 1; if (b.k === 'ban') { r.v += 5; r.spin = 1; } else if (r.air) r.vx *= .72; else r.v *= .72; r.ev.push([b.k, b]); } });
  const bx = bossX(C, r.bt);
  if (r.x >= bx) { const dy = r.y - C.height(bx); r.end = dy > 2.3 ? 'over' : 'hit'; r.gap = 0; r.hv = r.air ? r.vx : r.v; }
  if (r.end === 'stop') { r.gap = bx - r.x; }
}
/* 検算用: 自動で遊ばせて、どのステージも突破できるか調べる */
function solve(C, quick) {
  let best = { gap: 99, n: 0 }, wins = 0, tot = 0, full = 0;
  for (let p = quick ? .5 : .3; p <= 1.001; p += quick ? .166 : .1) for (let a = 0; a <= 55; a += quick ? 18 : 11) for (const m of [0, .5, 1]) for (const tg of [.2, .5]) {
    const r = newRun(C, p, a * Math.PI / 180, 0); let g = 0;
    while (!r.end && g++ < 9000) { const gp = bossX(C, r.bt) - r.x - tg, bk = r.zone === 'wax' ? 4 : 13; const need = r.v * r.v / 2 / bk; step(r, quick ? 1 / 60 : 1 / 120, !r.air && (need > gp || (r.v * r.v / 2 / 6 > gp - m * 14 && r.heat < .62 && r.v > 9))); }
    tot++; if (r.end === 'stop' && r.gap <= PASS) { wins++; if (r.n === C.g.length) full++; } if (r.end === 'stop' && r.gap < best.gap) best = { gap: +r.gap.toFixed(2), p: +p.toFixed(1), a, n: r.n };
  }
  return { rate: +(wins / tot).toFixed(3), full, best };
}
/* 無限謝罪のコース */
const WHY = ['会議に、パジャマで出た', '全社員あてに、寝言を送った', '名刺の裏に、しりとりを書いた', '来賓の弁当を、二つ食べた', '印鑑を、たい焼きで押した', '契約書を、折り鶴にした', '相手の名前を、三回間違えた', '静かな場所で、着信音がラッパだった', '看板の一文字を、逆さにつけた', '乾杯の前に、飲みほした', '記念写真で、全員の目を閉じさせた', '大事な花瓶で、筋力を鍛えた', '祝辞で、別の人をほめた', '高級なソファを、トランポリンにした', '秘密の話を、拡声器で話した', '謝罪文を、使い回した'];
function endless(n) { let C; for (let i = 0; i < 25; i++) { C = endless0(n, 1 - i * .02); if (solve(C, 1).rate >= .04) break; } return C; }
function endless0(n, sc) {
  const R0 = Math.random, ci = n < 6 ? n % 6 : (R0() * 6 | 0), hill = THEMES[CH[ci].t].hill, k = Math.min(1, n / 14), d = Math.round(36 + n * 5 + R0() * 26) * (hill ? 1.35 : 1), D = Math.min(d, hill ? 185 : 135) * sc, def = { d: Math.round(D), why: WHY[(n * 7 + (R0() * 5 | 0)) % WHY.length], z: [], g: [], b: [] };
  if (hill) { const h0 = D * .11; def.h = [[0, h0], [10, h0], [D * .36, h0 * .5], [D * .41, h0 * .5 + 1.3], [D * .41, h0 * .38], [D * .7, 0]]; def.g.push([D * .41 + 5, 2.2]); }
  const seg = D > 60 ? 3 : 2; for (let i = 0; i < seg; i++) { const a = D * (.2 + i * .72 / seg), w = 7 + R0() * 9, q = R0(); if (q < .3 + k * .15) def.z.push(['wax', a, a + w]); else if (q < .6) def.z.push(['rough', a, a + w * .7]); else if (q < .74 && D > 70) def.z.push(['fwd', a, a + w]); else if (q < .74 + k * .1) def.b.push(['obs', a + 2]); else def.b.push(['ban', a + 2]); if (def.g.length < 2) def.g.push([a + w + 2, 0]); }
  if (n > 3 && R0() < .25 + k * .4) def.w = [1 + k * 2, 4 + R0() * 2]; if (D > 105 && !hill) def.z.push(['fwd', 6, 18]);
  def.z.sort((a, b) => a[1] - b[1]); return course(def, ci);
}

/* ===== 保存 ===== */
const KEY = 'lapbit-dogeza-v1'; let SV = { st: {}, best: {}, suit: 0, bgm: .6, se: .8, vib: 1, shake: 1, inf: 0, infp: 0, fail: {}, seen: 0 };
try { SV = Object.assign(SV, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch (e) { } };
const bits = b => (b & 1) + (b >> 1 & 1) + (b >> 2 & 1), stamps = () => Object.values(SV.st).reduce((a, b) => a + bits(b), 0);
const open_ = i => i === 0 || SV.st[i - 1] & 1 || (SV.fail[i - 1] || 0) >= 6 || SV.st[i] & 1;
const TITLES = [[0, '新入社員'], [4, '平社員'], [10, '謝罪係'], [18, '謝罪主任'], [26, '謝罪課長'], [35, '謝罪部長'], [44, '専務（謝罪担当）'], [54, '土下座名人']];
const myTitle = () => TITLES.filter(t => stamps() >= t[0]).pop()[1];

/* ===== 音 ===== */
let AC, mBGM, mSE, slideG, slideF, buf = {}, bgmOn = 0, nextT = 0, stepN = 0;
function audio() {
  if (AC) { if (AC.state !== 'running') AC.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return; AC = new A(); const cp = AC.createDynamicsCompressor(); cp.connect(AC.destination);
  mBGM = AC.createGain(); mSE = AC.createGain(); mBGM.connect(cp); mSE.connect(cp); vol();
  const sr = AC.sampleRate, nb = AC.createBuffer(1, sr * 2, sr), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; buf.n = nb;
  const s = AC.createBufferSource(); s.buffer = nb; s.loop = true; slideF = AC.createBiquadFilter(); slideF.type = 'bandpass'; slideF.Q.value = .8; slideG = AC.createGain(); slideG.gain.value = 0; s.connect(slideF).connect(slideG).connect(mSE); s.start(); AC.resume();
}
function vol() { if (AC) { mBGM.gain.value = SV.bgm * .5; mSE.gain.value = SV.se; } }
function pluck(m) { /* 三味線ふう: 弦の計算 */
  if (buf[m]) return buf[m]; const sr = AC.sampleRate, f = 440 * 2 ** ((m - 69) / 12), N = Math.round(sr / f), L_ = sr * .9 | 0, b = AC.createBuffer(1, L_, sr), o = b.getChannelData(0), l = new Float32Array(N);
  for (let i = 0; i < N; i++) l[i] = (Math.random() * 2 - 1) * (i < N * .5 ? 1 : .4); for (let i = 0, p = 0; i < L_; i++) { const q = (p + 1) % N, v = l[p]; o[i] = Math.tanh(v * 1.7) * Math.min(1, (L_ - i) / 2000); l[p] = (l[p] * .52 + l[q] * .48) * .991; p = q; } return buf[m] = b;
}
function play(b, t, g, rate, out) { const s = AC.createBufferSource(), a = AC.createGain(); s.buffer = b; s.playbackRate.value = rate || 1; a.gain.value = g; s.connect(a).connect(out || mSE); s.start(t); }
function tonk(t, f0, f1, len, g, type, out) { const o = AC.createOscillator(), a = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(a).connect(out || mSE); o.start(t); o.stop(t + len + .02); }
function noise(t, len, f, g, q, type, out) { const s = AC.createBufferSource(), b = AC.createBiquadFilter(), a = AC.createGain(); s.buffer = buf.n; b.type = type || 'bandpass'; b.frequency.value = f; b.Q.value = q || 1; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(b).connect(a).connect(out || mSE); s.start(t, Math.random()); s.stop(t + len + .02); }
const SE = {
  taiko(g) { const t = AC.currentTime; tonk(t, 150, 48, .5, 1 * (g || 1)); noise(t, .06, 900, .5 * (g || 1)); },
  pull(k) { tonk(AC.currentTime, 90 + k * 160, 100 + k * 190, .07, .16, 'triangle'); },
  launch() { const t = AC.currentTime; tonk(t, 160, 900, .28, .22, 'sawtooth'); noise(t, .4, 1800, .5, .6); SE.taiko(.8); },
  land(k) { const t = AC.currentTime; tonk(t, 130, 40, .35, Math.min(1, .35 + k * .09)); noise(t, .22, 500, Math.min(.9, .3 + k * .07)); },
  gift() { const t = AC.currentTime; [76, 81, 88].forEach((m, i) => play(pluck(m), t + i * .06, .6)); },
  ban() { const t = AC.currentTime; tonk(t, 400, 1500, .35, .3, 'triangle'); },
  obs() { const t = AC.currentTime; noise(t, .3, 1500, .8, .5); tonk(t, 300, 70, .2, .5, 'square'); },
  burn() { const t = AC.currentTime; noise(t, .9, 3200, .7, .5, 'highpass'); tonk(t, 700, 200, .5, .2, 'sawtooth'); },
  hit() { const t = AC.currentTime; tonk(t, 220, 30, .8, 1); noise(t, .5, 700, 1, .4); tonk(t + .1, 500, 2600, .9, .18, 'sine'); },
  star() { const t = AC.currentTime;[96, 100, 103].forEach((m, i) => tonk(t + i * .05, 440 * 2 ** ((m - 69) / 12), 440 * 2 ** ((m - 69) / 12), .6, .1)); },
  poku() { const t = AC.currentTime; tonk(t, 620, 430, .1, .5, 'triangle'); },
  tick() { tonk(AC.currentTime, 1300, 1100, .03, .12, 'square'); },
  stamp() { const t = AC.currentTime; tonk(t, 110, 34, .55, 1); noise(t, .12, 350, 1, .5); },
  win() { const t = AC.currentTime;[69, 74, 76, 81, 86].forEach((m, i) => { play(pluck(m), t + i * .1, .7); play(pluck(m - 12), t + i * .1, .4); }); [0, .1, .2, .5].forEach(x => tonk(t + x, 150, 50, .3, .6)); },
  lose() { const t = AC.currentTime;[69, 65, 64, 57].forEach((m, i) => play(pluck(m), t + i * .2, .7)); },
  ui() { const t = AC.currentTime; tonk(t, 760, 560, .07, .3, 'triangle'); }
};
const se = (n, a) => { if (AC && AC.state === 'running') SE[n](a); };
const vib = p => { if (SV.vib && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { } };
/* 都節音階の軽い曲 */
const MEL = [69, 0, 70, 69, 65, 0, 64, 0, 69, 0, 70, 74, 76, 0, 74, 70, 69, 0, 70, 69, 65, 64, 65, 0, 64, 62, 58, 0, 57, 0, 0, 0,
  76, 0, 77, 76, 74, 0, 70, 0, 69, 70, 74, 0, 70, 69, 65, 0, 64, 0, 65, 69, 70, 0, 69, 65, 64, 0, 64, 62, 57, 0, 0, 0], BAS = [45, 45, 50, 45, 41, 40, 45, 45];
function bgm() {
  if (!AC || AC.state !== 'running' || SV.bgm <= 0) return; const t = AC.currentTime; if (nextT < t) nextT = t + .05; const run = G.s === 'run', sp = 60 / (run ? 158 : 132) / 4 * 1.0;
  while (nextT < t + .14) {
    const i = stepN % 128, m = MEL[(i >> 1) % 64]; const q = G.s === 'end' || G.s === 'pause' ? .25 : 1;
    if (i % 2 === 0 && m) play(pluck(m), nextT, .5 * q, 1, mBGM);
    if (i % 8 === 0) play(pluck(BAS[(i >> 4) % 8]), nextT, .75 * q, 1, mBGM); if (i % 8 === 4) play(pluck(BAS[(i >> 4) % 8] + 7), nextT, .4 * q, 1, mBGM);
    if (i % 16 === 0 || i % 16 === 10) tonk(nextT, 120, 46, .25, .8 * q, 'sine', mBGM); if (i % 8 === 4) tonk(nextT, 880, 700, .06, .22 * q, 'triangle', mBGM); if (run && i % 2 === 0) noise(nextT, .03, 6000, .12, 1, 'highpass', mBGM);
    nextT += sp; stepN++;
  }
}

/* ===== 状態 ===== */
const $ = i => document.getElementById(i), cv = $('cv'), c = cv.getContext('2d');
const G = { s: 'title', C: null, r: null, idx: 0, mode: 'st', tm: 0, t: 0, pull: 0, ang: .5, drag: null, last: null, parts: [], words: [], tracks: [], trail: 0, tries: 0, cut: 0, slow: 1, shake: 0, hold: false, zoom: 1, flash: 0, camS: 0 };
const DEMO = course({ d: 99999, g: [] }, 0);
let W, H, safeT = 0, safeB = 0;
function resize() {
  W = innerWidth; H = innerHeight; const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr; V.W = W; V.H = H; V.dpr = dpr; const s = getComputedStyle($('safe')); safeT = parseFloat(s.paddingTop) || 0; safeB = parseFloat(s.paddingBottom) || 0;
  G.base = Math.max(H / 13, Math.min(W / 13, H / 5.6)); V.gy = H * (H > W ? .635 : .7);
}
addEventListener('resize', resize);
const CS = 1.3; /* 人物の拡大率 */
function start(mode, idx) {
  G.mode = mode; G.idx = idx; if (mode === 'inf' && idx === 0) { G.life = 5; G.score = 0; }
  G.C = mode === 'inf' ? endless(idx) : course(ST[idx], idx / 3 | 0); G.last = null; G.tries = 0; intro();
}
function intro() { reset(); G.s = 'intro'; G.tm = 0; show('brief'); $('bfn').textContent = G.mode === 'inf' ? `無限謝罪 ${G.idx + 1}件目` : `${G.C.T.n}　その${G.idx % 3 + 1}`; $('bfw').textContent = G.C.why; $('bft').textContent = `${BOSS[G.C.boss].n}まで ${G.C.d} m`; se('taiko'); }
function reset() { V.gy = H * (H > W ? .635 : .7); Object.assign(G, { r: null, parts: [], words: [], tracks: [], trail: 0, pull: 0, ang: .5, drag: null, cut: 0, slow: 1, hold: false, flash: 0, res: null, dist: 0, spinA: 0, bt: 0, teach: false, lastX: 0, fly: null, stampT: 0 }); }
function retry() { reset(); G.tries++; G.s = 'aim'; G.tm = 0; V.cx = 2; show('hud'); }
function aim() { G.s = 'aim'; G.tm = 0; show('hud'); }
function launch() {
  G.r = newRun(G.C, G.pull, G.ang, G.bt); G.last = { p: G.pull, a: G.ang }; G.s = 'run'; G.tm = 0; G.hold = false; if (G.tries === 0) G.cut = .75; se('launch'); vib(30);
  G.flash = .12; for (let i = 0; i < 14; i++) dust(-.3, G.C.height(0) + .1, -4 - Math.random() * 6, 1 + Math.random() * 4, 1.4);
}
const PH = 'もうしわけございませんでしたぁぁぁぁぁぁ'.split('');
function dust(x, y, vx, vy, s, k) { G.parts.push({ k: k || 'dust', x, y, vx, vy, s, l: 1, d: k === 'spark' ? 2.6 : 1.5 + Math.random(), r: Math.random() * 6 }); if (G.parts.length > 170) G.parts.splice(0, 20); }
function word(t, x, y, s, col, r) { G.words.push({ t, x, y, s, col: col || RED, r: r || 0, l: 1 }); }
function events() {
  const r = G.r; for (const e of r.ev) {
    if (e[0] === 'land') { if (e[1] > 1) { se('land', e[1]); G.shake = Math.min(12, 2 + e[1]); word(e[1] > 7 ? 'ズガァッ' : 'ズザッ', r.x + 1.1, r.y + 2.9, .9 + Math.min(.8, e[1] * .06), PAPER2, -.12); for (let i = 0; i < 8 + e[1]; i++) dust(r.x - Math.random() * 1.6, r.y, r.vx * .3 - Math.random() * 5, Math.random() * 5, 1.2); vib(20); } }
    else if (e[0] === 'gift') { se('gift'); word('誠意', e[1].x, e[1].y + 1.2, .85, '#e0ab2f', .06); for (let i = 0; i < 8; i++) dust(e[1].x, e[1].y, r.vx * .5 + Math.random() * 6 - 3, Math.random() * 6, .8, 'paper'); }
    else if (e[0] === 'ban') { se('ban'); word('つるん', r.x, r.y + 2, 1, '#e9bd3a', .1); G.spinA = 6.2832; }
    else if (e[0] === 'obs') { se('obs'); G.shake = 9; word('ガシャン', r.x, r.y + 2, 1, '#cfe8ee', -.1); for (let i = 0; i < 16; i++) dust(r.x, r.y + .5, r.v * .7 + Math.random() * 8 - 2, Math.random() * 9, 1.2, i % 2 ? 'chip' : 'paper'); vib(40); }
    else if (e[0] === 'burn') { se('burn'); word('ジュウウッ', r.x, r.y + 2.2, 1.1, RED, -.08); vib([30, 30, 30]); }
  } r.ev.length = 0;
}
const PAPER2 = '#fbf3dc';
function finish() {
  const r = G.r, C = G.C; G.s = 'end'; G.tm = 0; const ok = r.end === 'stop' && r.gap <= PASS; const res = { ok, gap: r.gap, end: r.end, new: 0, st: 0 };
  res.rank = ok ? RANK.find(k => r.gap <= k[1])[0] : r.end === 'hit' ? '体当たり' : r.end === 'over' ? '飛び越え' : '遠すぎ';
  const B = BOSS[C.boss]; res.say = ok ? (r.gap <= .1 ? B.ok[2] : r.gap <= 1 ? B.ok[1] : B.ok[0]) : r.end === 'hit' ? B.hit[0] : r.end === 'over' ? 'どこへ謝りに行くんだ' : B.ng[r.gap > 12 ? 0 : 1];
  res.close = ok ? Math.round(1000 * Math.exp(-r.gap / .7)) : 0; res.sinc = ok ? r.n * 150 + Math.round(Math.min(40, r.fric) * 5) : 0; res.pt = (res.close + res.sinc) * (ok && r.gap <= .1 ? 2 : 1);
  if (G.mode === 'st') {
    if (ok) { res.st = 1 | (r.gap <= .3 ? 2 : 0) | (r.n === C.g.length ? 4 : 0); res.was = SV.st[G.idx] || 0; SV.st[G.idx] = res.was | res.st; const b = SV.best[G.idx]; if (b == null || r.gap < b) { SV.best[G.idx] = r.gap; res.new = 1; } } else SV.fail[G.idx] = (SV.fail[G.idx] || 0) + 1;
  } else { const cost = r.end === 'stop' ? (r.gap <= .1 ? -1 : Math.min(3, r.gap)) : 3; res.cost = cost; G.life = Math.min(5, G.life - cost); G.score += res.pt; if (G.life > 0) res.go = 1; const n = G.idx + (ok ? 1 : 0); if (n > SV.inf) SV.inf = n; if (G.score > SV.infp) { SV.infp = G.score; res.new = 1; } }
  G.res = res; save(); G.did = {};
  if (r.end === 'hit') { se('hit'); vib([80, 40, 120]); G.shake = 22; G.flash = .16; word(res.say, C.d - .4, C.height(C.d) + 3.9, .72, RED, -.08); G.fly = { x: 0, y: 0, vx: 7 + r.hv * .45, vy: 13 + r.hv * .3, a: 0 }; for (let i = 0; i < 26; i++) dust(C.d + Math.random(), C.height(C.d) + Math.random() * 2, Math.random() * 16 - 5, Math.random() * 12, 1.4, i % 3 ? 'dust' : 'star'); }
}
function once(k, at, f) { if (G.tm >= at && !G.did[k]) { G.did[k] = 1; f(); } }

/* ===== 更新 ===== */
let prev = 0;
function frame(now) {
  requestAnimationFrame(frame); let dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; tick(dt); draw();
}
function tick(dt) {
  G.t += dt; bgm(); if (G.s === 'pause') { if (AC) slideG.gain.setTargetAtTime(0, AC.currentTime, .02); return; } G.tm += dt; G.shake = Math.max(0, G.shake - dt * 34); G.flash = Math.max(0, G.flash - dt); let sl = 0;
  if (G.cut > 0) { G.cut -= dt; return; }
  const C = G.C, r = G.r; let tx, ty = 0, ts = 1;
  if (G.s === 'title') { G.dx = (G.dx || 0) + dt * 13; V.cx = G.dx; V.cy = 0; const mt = H > W ? $('rank').getBoundingClientRect().top : 0; if (G.pane === 'title') V.gy = H > W ? mt - 22 : H * .88; V.s = G.base * (H > W ? 1.12 : 1); if (Math.random() < .7) dust(V.cx - .6 - Math.random(), .05, -3 - Math.random() * 3, Math.random() * 3, 1); G.bt += dt; }
  else if (G.s === 'intro') { G.bt += dt; const k = Math.min(1, Math.max(0, (G.tm - 1.1) / 1.3)), e = k * k * (3 - 2 * k); V.cx = C.d - 1.6 + (2 - C.d + 1.6) * e; V.cy = C.gh(Math.max(0, V.cx)); V.s = G.base; if (G.tm > 2.6) aim(); }
  else {
    if (G.s === 'aim') { G.bt += dt; tx = V.W / V.s * .5 - 1.9; ty = C.gh(0); ts = 1 - G.pull * .06; }
    else if (G.s === 'run') {
      const gap = bossX(C, r.bt) - r.x; const teach = G.teach = G.mode === 'st' && G.idx === 0 && !SV.st[0] && !r.air && !G.hold && gap < r.v * r.v / 22 + 3 && r.v > 3; const tgt = teach ? .13 : gap < 5 && !r.air && r.v < 7 ? .42 : 1; G.slow += (tgt - G.slow) * Math.min(1, dt * 9);
      let left = dt * G.slow; while (left > 0 && !r.end) { const h = Math.min(1 / 240, left); step(r, h, G.hold); left -= h; }
      events(); if (G.spinA > 0) G.spinA = Math.max(0, G.spinA - dt * 9);
      if (!r.air) { sl = Math.min(1, r.v / 16); G.dist += r.v * dt; const n = r.v * dt * (r.brake ? 5 : 1.6); for (let i = 0; i < n && i < 5; i++) if (Math.random() < n) { dust(r.x - .3 - Math.random() * 1.6, r.y + .03, r.v * .25 - Math.random() * 4, Math.random() * 3.4, .7 + r.v * .03); if (r.brake) dust(r.x - .1, r.y + .06, r.v * .2 - Math.random() * 12, 2 + Math.random() * 7, .8, 'spark'); } if (r.brake || r.burn > 0) G.tracks.push([G.lastX, r.x]); if (G.tracks.length > 400) G.tracks.shift(); }
      G.lastX = r.x;
      /* 叫びが文字になって尾を引く */
      const wx = r.x; if (wx > G.trail * 1.55 && G.trail < 60) { const ch = PH[Math.min(G.trail, PH.length - 1)]; if (r.v > 2.4 || r.air) G.words.push({ t: ch, x: r.x - 1.2, y: r.y + 2 + Math.sin(G.trail * .9) * .22, s: .92, col: G.trail > 13 ? RED : PAPER2, r: Math.sin(G.trail * 2) * .14, l: 1.25, f: .86, v: r.v || r.vx }); G.trail++; }
      const sp = r.air ? Math.hypot(r.vx, r.vy) : r.v, half = W / V.s / 2, nearB = gap < half * 2.2; ts = 1 - Math.min(.24, sp * .009); if (gap < 6 && sp < 8) ts = 1.18; tx = nearB ? Math.max(r.x + half * .05, Math.min(r.x + gap * .5, r.x + half * .3)) : r.x + half * .14; ty = C.gh(Math.min(r.x, C.d)) + Math.max(0, r.y - C.height(r.x) - 1) * .7;
      if (r.end) finish();
    } else if (G.s === 'end') {
      const q = G.res, bx = bossX(C, r.bt); if (r.end === 'stop') { const w = Math.min(r.gap, 6); tx = r.x + w / 2 - .1; ts = 1.42 - Math.min(.5, w * .1); ty = C.gh(r.x) - .1; if (H > W) ts = Math.min(ts, W / G.base / (w + 4.4)); else { ts = Math.min(ts, 1.12); tx += W / V.s * .2; } }
      else { tx = Math.max(r.x + .8, V.cx); ty = C.gh(C.d) + Math.min(2.6, G.tm * 2.6); ts = .9; if (r.end === 'over') { r.x += r.vx * dt; r.y += r.vy * dt; r.vy -= 14 * dt; if (r.y < C.height(r.x)) { r.y = C.height(r.x); r.vx *= .94; r.vy = 0; } } else { r.v *= .94; r.x += Math.min(3, r.v) * dt; } }
      if (G.fly) { const f = G.fly; f.x += f.vx * dt; f.y += f.vy * dt; f.vy -= 9 * dt; f.a += dt * 13; f.s = 1 / (1 + G.tm * 1.7); once('star', 1.05, () => { se('star'); G.starT = G.t; }); }
      if (r.end === 'stop') { once('p1', .25, () => se('poku')); once('p2', .5, () => se('poku')); for (let i = 0; i < 8; i++) once('t' + i, .75 + i * .06, () => se('tick')); }
      const st = r.end === 'stop' ? 2 : 1.35; once('say', st - .65, () => { G.sayT = G.t; se(q.ok ? 'ui' : 'land', 3); }); once('st', st, () => { G.stampT = G.t; se('stamp'); vib(70); G.shake = 14; for (let i = 0; i < 12; i++) dust(V.cx + Math.random() * 3 - 1.5, V.cy + 3 + Math.random(), Math.random() * 10 - 5, Math.random() * 5, 1, 'paper'); }); once('jg', st + .2, () => se(q.ok ? 'win' : 'lose')); once('pn', st + (q.ok ? 1 : .7), panel);
      G.slow = 1;
    }
    const kx = G.s === 'run' ? 1 - Math.exp(-dt * 9) : 1 - Math.exp(-dt * 6); if (G.s === 'run' && r) V.cx += (r.vx || 0) * dt * G.slow; V.cx += (tx - V.cx) * kx; V.cy += (ty - V.cy) * kx; V.s += (G.base * ts - V.s) * (1 - Math.exp(-dt * 5));
  }
  if (AC && slideG) { const v = r ? r.v : 13; if (G.s === 'title') sl = 0; slideG.gain.setTargetAtTime(sl * (r && r.brake ? .5 : .26), AC.currentTime, .03); slideF.frequency.setTargetAtTime(300 + v * 70 + (r && r.brake ? 1400 : 0), AC.currentTime, .03); }
  const g = C && C.T.g || 1; for (const p of G.parts) { p.l -= dt * p.d; p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= (p.k === 'dust' ? 1 : 14) * g * dt; p.vx *= 1 - dt * 2; p.r += dt * 6; } G.parts = G.parts.filter(p => p.l > 0);
  for (const w of G.words) { w.l -= dt * 1.15; if (w.f) { w.x += w.v * w.f * dt * G.slow; w.v *= 1 - dt * 1.6; } else w.y += dt * .5; } G.words = G.words.filter(w => w.l > 0);
}

/* ===== 描画 ===== */
function draw() {
  const C = G.s === 'title' ? DEMO : G.C; if (!C) return; const T = G.s === 'title' ? THEMES[CH[Math.floor(G.dx / 90) % 6].t] : C.T, t = G.t, r = G.r;
  if (T !== C.T) { DEMO.T = T; }
  c.lineJoin = 'round'; c.lineCap = 'round'; c.globalAlpha = 1; const sh = SV.shake ? G.shake : 0; V.sx = sh ? Math.sin(t * 90) * sh : 0; V.sy = sh ? Math.cos(t * 77) * sh * .7 : 0; GAZE = G.s === 'title' ? V.cx : r ? r.x : 0;
  T.bg(c, t); if (T.under) T.under(c, t); if (T.deco) { world(c, 1); T.deco(c, t, C.height); }
  drawGround(c, T, C, t); drawZones(c, T, C, t); world(c, 1);
  /* 焦げ跡 */
  if (G.tracks.length) { c.lineWidth = 9; c.strokeStyle = 'rgba(40,18,8,.7)'; c.beginPath(); for (const [a, b] of G.tracks) { c.moveTo(a * 100, -C.height(a) * 100 + 5); c.lineTo(b * 100 + 2, -C.height(b) * 100 + 5); } c.stroke(); }
  const at = (x, y, f, s, rot) => { c.save(); c.translate(x * 100, -y * 100); if (rot) c.rotate(rot); if (s) c.scale(s, s); f(); c.restore(); };
  const suit = SUITS[SV.suit] || SUITS[0];
  if (G.s === 'title') {
    speedLines(.55); world(c, 1); parts(0); at(V.cx + (H > W ? .55 : -W / V.s * .06), 0, () => { shadow(1); salDogeza(c, { suit, t, wind: 1, mood: 'yell', lift: .5 + Math.sin(t * 5) * .1 }); }, 1.75); parts(1); post(T); return;
  }
  const bx = bossX(C, r ? r.bt : G.bt), by = C.height(bx), moving = C.w && G.s !== 'end';
  C.b.forEach((b, i) => { if (r && r.hit[i]) return; if (b.x * 100 < xl(1) - 80 || b.x * 100 > xr(1) + 80) return; at(b.x, C.height(b.x), () => { E(c, 0, 2, 34, 7, 'rgba(20,12,5,.35)'); b.k === 'ban' ? banana(c) : OBS[C.theme](c); }, 1.15); });
  C.g.forEach((g, i) => { if (!(r && r.got[i])) at(g.x, g.y + Math.sin(t * 4 + i) * .06, () => { burst(c, 0, 0, 44, 60, 12, 'rgba(251,243,220,.85)', 2.4, t * .5); giftBox(c, t); }, 1.05); });
  /* 相手 */
  const q = G.res; if (G.fly) { const f = G.fly; if (G.tm < 1.05) at(bx + f.x, by + 1 + f.y, () => { c.translate(-40, 0); c.save(); c.rotate(f.a); c.translate(-40, 100); drawBoss(c, C.boss, 'shock', t); c.restore(); }, CS * f.s); }
  else at(bx, by, () => { c.save(); c.translate(48, 0); shadow(.7); c.restore(); drawBoss(c, C.boss, q ? (q.ok ? 'happy' : 'stern') : r && bx - r.x < 9 ? (bx - r.x < 3 ? 'shock' : 'stern') : 'stern', t, { walk: moving }); }, CS);
  parts(0);
  /* 主役 */
  if (G.s === 'aim' || G.s === 'intro') at(.15, C.height(0), () => { shadow(.55); salAim(c, { suit, pull: G.pull, t }); }, CS);
  else if (r) {
    const sl = C.slope(r.x), red = Math.min(1, r.heat * 1.1), dm = G.dist > 95 ? 3 : G.dist > 55 ? 2 : G.dist > 22 ? 1 : 0, hy = r.y - C.height(r.x);
    if (hy > .05) at(r.x, C.height(r.x), () => { c.translate(-75, 0); E(c, 0, 0, 80 / (1 + hy * .3), 10 / (1 + hy * .3), 'rgba(20,12,5,.35)'); }, CS);
    const over = G.s === 'end', lift = r.air ? .75 : over && G.tm > 1.4 ? (q.ok ? Math.min(1, (G.tm - 1.4) * 4) : .15) : r.brake ? 0 : .28 - (G.hold ? .28 : 0), rot = r.air ? -Math.atan2(r.vy, Math.max(4, r.vx)) * .75 : -Math.atan(sl);
    at(r.x, r.y, () => { if (!r.air) shadow(.95); if (G.spinA) { c.translate(-75, -35); c.rotate(G.spinA); c.translate(75, 35); } else if (r.air) { c.translate(-75, -35); c.rotate(rot); c.translate(75, 35); } else c.rotate(rot);
      salDogeza(c, { suit, t, wind: over ? 0 : Math.min(1, (r.air ? r.vx : r.v) / 14), mood: over ? (q.ok ? (G.tm > 1.4 ? 'joy' : 'grit') : G.tm > .8 ? 'flat' : 'grit') : r.brake ? 'grit' : 'yell', lift, dmg: dm, red, sweat: 1 });
      if (r.burn > 0 || (over && r.heat > .7)) flame(-20, -26, t); else if (r.heat > .55 || over && r.heat > .3) smoke(-16, -40, t); }, CS);
  }
  parts(1);
  for (const w of G.words) { const k = Math.min(1, w.l * 2.2); if (k <= 0) continue; c.globalAlpha = k; bigText(c, w.t, w.x * 100, -w.y * 100, w.s * 92, w.col, w.r); c.globalAlpha = 1; }
  if (G.s === 'run' && !G.cut) { const v = r.air ? r.vx : r.v; if (v > 11) speedLines(Math.min(1, (v - 11) / 14)); }
  if (G.s === 'end') ending(C, r, q, bx, by, t);
  post(T); if (G.s === 'aim') aimUI(C, t); if (G.s === 'aim' || G.s === 'run' || G.s === 'pause') hud(C, r, bx, t);
  if (G.cut > 0) cutin(t); if (G.flash > 0) { screen(c); c.fillStyle = PAPER2; c.globalAlpha = Math.min(.45, G.flash * 4); c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
}
function shadow(k) { E(c, -76 * (k > .8 ? 1 : .2), 3, 92 * k, 10, 'rgba(20,12,5,.38)'); }
function flame(x, y, t) { for (let i = 0; i < 4; i++) { const k = Math.sin(t * 24 + i * 2) * 6 | 0; c.save(); c.translate(x - i * 13, y - 10 + i * 3); c.scale(1.1 - i * .15, 1.1 - i * .15); P(c, `M-14,4 C-24,-16 -8,-26 ${-10 + k},-50 C4,-38 4,-30 8,-34 C20,-20 18,2 6,8Z`, '#d9482f', 3); P(c, `M-7,4 C-10,-8 -2,-14 ${-2 + (k >> 1)},-28 C8,-18 9,-2 2,6Z`, '#f2c14a', 1.6); c.restore(); } }
function smoke(x, y, t) { for (let i = 0; i < 3; i++) { const k = (t * 1.4 + i / 3) % 1; c.globalAlpha = (1 - k) * .9; E(c, x - k * 30, y - k * 60, 6 + k * 13, 6 + k * 12, '#e9e2d0', 2.4); c.globalAlpha = 1; } }
function parts(front) {
  world(c, 1); for (const p of G.parts) {
    const fr = p.k === 'spark' || p.k === 'paper' || p.k === 'chip' || p.k === 'star'; if (!!front !== fr) continue; const x = p.x * 100, y = -p.y * 100, k = p.l;
    if (p.k === 'dust') E(c, x, y - 6, 20 * p.s * (1.25 - k * .6), 17 * p.s * (1.25 - k * .6), G.C && G.C.T === THEMES.snow ? '#fbfaf4' : '#eadcb8', 2.6 * k + .2);
    else if (p.k === 'spark') { const a = Math.atan2(-p.vy, p.vx), l = 26 * k + 6; L(c, [x, y, x - Math.cos(a) * l, y - Math.sin(a) * l], 6.5 * k + 1.5, '#c73a26'); L(c, [x, y, x - Math.cos(a) * l * .7, y - Math.sin(a) * l * .7], 3.6 * k + .6, '#f6d25c'); }
    else { c.save(); c.translate(x, y); c.rotate(p.r); if (p.k === 'star') burst(c, 0, 0, 9, 24, 5, '#f2c14a', 2.6); else R(c, -7, -5, 14 * p.s, 10 * p.s, p.k === 'chip' ? '#8a7a66' : PAPER2, 2); c.restore(); }
  }
}
function speedLines(k) {
  screen(c); const n = 30, f = Math.floor(G.t * 24); c.fillStyle = INK; c.beginPath(); const cx = W * .62, cy = V.gy - V.s * .9, R1 = Math.hypot(W, H) * .75;
  for (let i = 0; i < n; i++) { const a = (i + rnd(i + f * 3) * .8) / n * 6.2832, r0 = R1 * (.62 - k * .16 + rnd(i * 7 + f) * .22), w = .006 + rnd(i * 3 + f) * .012 * k; c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a - w) * R1 * 1.4, cy + Math.sin(a - w) * R1 * 1.4); c.lineTo(cx + Math.cos(a + w) * R1 * 1.4, cy + Math.sin(a + w) * R1 * 1.4); } c.globalAlpha = .3 + k * .5; c.fill(); c.globalAlpha = 1;
}
/* 紙の質感 */
let grain; function post() {
  screen(c); if (!grain) { const n = document.createElement('canvas'); n.width = n.height = 128; const g = n.getContext('2d'); for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? 'rgba(60,30,0,.07)' : 'rgba(255,245,215,.09)'; g.fillRect(rnd(i) * 128, rnd(i + 999) * 128, 1 + rnd(i * 3) * 2, 1); } grain = c.createPattern(n, 'repeat'); }
  c.fillStyle = grain; c.fillRect(0, 0, W, H);
}
function cutin(t) {
  screen(c); const k = G.cut / .75, o = Math.min(1, (1 - k) * 7) * Math.min(1, k * 8), h = Math.min(H * .3, 270) * o, y = H * .36; c.save(); c.translate(W / 2, y); c.rotate(-.07); c.beginPath(); c.rect(-W, -h / 2, W * 2, h); c.fillStyle = RED; c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.clip();
  c.fillStyle = '#e0ab2f'; for (let i = 0; i < 26; i++) { const yy = (rnd(i) - .5) * h, x = ((rnd(i * 3) * 2 - t * 5) % 2 + 2) % 2 * W - W; c.fillRect(x, yy, W * .7, 2 + rnd(i * 5) * 6); }
  c.save(); const z = Math.min(H * .3, 270) / 62; c.translate(-Math.min(W * .26, 230) + (k - .5) * 50, 14); c.scale(z, z); salHead(c, 'yell', t, { wind: 1, sweat: 1 }); c.restore();
  const fs = Math.min(W * .15, 100, H * .125); bigText(c, '土下座', Math.min(W * .22, 220) - (k - .5) * 60, -fs * .5, fs, PAPER2, -.04, .24); bigText(c, '御免', Math.min(W * .24, 230) - (k - .5) * 60, fs * .72, fs * .95, '#f6d25c', -.04, .24); c.restore();
}
function ending(C, r, q, bx, by, t) {
  const st = r.end === 'stop' ? 2 : 1.35, X = x => W / 2 + (x - V.cx) * V.s, Y = y => V.gy - (y - V.cy) * V.s;
  if (r.end === 'stop' && G.tm > .6) { /* 巻き尺 */
    const k = Math.min(1, (G.tm - .7) / .5); world(c, 1); const a = r.x * 100, b = (r.x + (bx - r.x) * Math.max(0, k)) * 100, y = -C.gh(r.x) * 100 + 52; R(c, a, y, Math.max(2, b - a), 17, '#f2c14a', 3.4); for (let x = a + 10; x < b; x += 10) L(c, [x, y, x, y + ((x - a) % 50 < 1 ? 12 : 7)], 1.8); L(c, [a, y - 26, a, y + 24], 4, RED); if (k >= 1) L(c, [bx * 100, y - 26, bx * 100, y + 24], 4, RED);
    screen(c); const v = r.gap * Math.max(0, k), tx = v < 1 ? `${(v * 100).toFixed(v < .1 ? 1 : 0)} cm` : `${v.toFixed(2)} m`; bigText(c, tx, Math.min(W - 80, Math.max(80, X(r.x + Math.min(r.gap, 6) / 2))), Math.min(H - 34, Y(C.gh(r.x)) + V.s * 1.35), 38, k >= 1 && q.ok ? '#f6d25c' : PAPER2, 0, .28);
  }
  if (G.fly && G.tm > 1.05) { const k = G.tm - 1.05, s = k < .15 ? k / .15 : Math.max(0, 1 - (k - .15) * 1.3); screen(c); burst(c, W * .8, H * .17, 7 * s, 60 * s, 4, '#fbf3dc', 3, .4); }
  if (G.did.say && !G.fly) { /* 吹き出し */
    const k = Math.min(1, (t - G.sayT) * 8), fs = Math.min(23, W * .056), m = q.say.length > 8 ? (q.say.search(/[、？]/) > 0 ? q.say.search(/[、？]/) + 1 : q.say.indexOf('（') > 0 ? q.say.indexOf('（') : Math.ceil(q.say.length / 2)) : 0, ln = m && m < q.say.length ? [q.say.slice(0, m), q.say.slice(m)] : [q.say];
    screen(c); c.font = `${fs}px Dela`; const tw = Math.max(...ln.map(l => c.measureText(l).width)), hw = tw * .5 + fs * (q.ok ? 1.5 : 1.9), hh = fs * (ln.length > 1 ? 2.3 : 1.7), y = G.sayY = Math.max(safeT + hh + 16, Y(by + 2.55 * BOSS[C.boss].h / 200) - hh - fs * 1.4), x = Math.min(W - hw - 6, Math.max(hw + 6, X(bx) + 20)), side = H < W && H < 700, dx = side ? hw + 26 : Math.max(-60, Math.min(60, X(bx) + 30 - x));
    c.save(); if (side) c.translate(Math.max(hw + 8, X(bx) - hw - V.s * .75), Math.max(safeT + hh + 14, Y(by + 2.5))); else c.translate(x, y); c.scale(k, k);
    if (q.ok) E(c, 0, 0, hw, hh, PAPER2, 4.4); else burst(c, 0, 0, hh * .84, hh * 1.12, 20, PAPER2, 4.4, 0, hw / hh * .98);
    if (side) { poly(c, [hw * .8, -8, hw * .8, 14, dx, 16], PAPER2, 0); L(c, [hw * .95, -8, dx, 16, hw * .93, 15], 4); } else { poly(c, [dx * .5 - 12, hh * .72, dx * .5 + 16, hh * .72, dx, hh + fs * 1.3], PAPER2, 0); L(c, [dx * .5 - 13, hh * .93, dx, hh + fs * 1.3, dx * .5 + 17, hh * .93], 4); }
    c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; ln.forEach((l, i) => c.fillText(l, 0, (i - (ln.length - 1) / 2) * fs * 1.3)); c.restore();
  }
  if (G.did.st) { const k = Math.min(1, (t - G.stampT) * 9), s = 2.6 - 1.6 * k, z = Math.min(W * .34, H * .28, 190); screen(c); c.save(); c.globalAlpha = k * .95; const yy = H > W ? (G.fly || r.end !== 'stop' ? H * .26 : Math.max(safeT + z * .54, (G.sayY || H * .25) - z * .82)) : H * .4; c.translate(H > W ? z * .5 + 18 : W * .74, yy); c.rotate(-.2); c.scale(s, s); hanko(q.ok ? (q.gap <= .1 ? ['神', '許'] : ['許', 'す']) : r.end === 'hit' ? ['出', '禁'] : ['許', 'さん'], z, q.ok); c.restore(); c.globalAlpha = 1; }
}
let hkP; function hanko(tx, z, ok) {
  c.lineWidth = z * .065; c.strokeStyle = RED; c.fillStyle = 'rgba(251,243,220,.93)'; c.beginPath(); c.arc(0, 0, z * .5, 0, 7); c.fill(); c.stroke(); c.lineWidth = z * .02; c.beginPath(); c.arc(0, 0, z * .435, 0, 7); c.stroke();
  c.fillStyle = RED; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${z * .4}px Yuji`; c.fillText(tx[0], 0, -z * .18); c.font = `${z * (tx[1].length > 1 ? .33 : .4)}px Yuji`; c.fillText(tx[1], 0, z * .2);
  c.fillStyle = 'rgba(251,243,220,.8)'; for (let i = 0; i < 46; i++) { const a = rnd(i) * 6.28, r = Math.sqrt(rnd(i * 3)) * z * .5; c.fillRect(Math.cos(a) * r, Math.sin(a) * r, 1 + rnd(i * 5) * 3, 1 + rnd(i * 7) * 2); }
}
function aimUI(C, t) {
  screen(c); const X = W / 2 + (0 - V.cx) * V.s, Y = V.gy - (C.height(0) - V.cy) * V.s;
  if (G.pull > .02) {
    /* 着地までの予想 */ const v = VMIN + (VMAX - VMIN) * G.pull, g = 14 * (C.T.g || 1); for (let i = 1; i < 40; i++) { const q = i * .055, x = v * Math.cos(G.ang) * q, y = v * Math.sin(G.ang) * q - g * q * q / 2; if (C.height(0) + y < C.height(x)) break; E(c, X + x * V.s, Y - (y + .3) * V.s, 6 - i * .06, 6 - i * .06, '#f6d25c', 2.6); }
    const len = 60 + G.pull * 90; c.save(); c.translate(X + 26, Y - V.s * 1); c.rotate(-G.ang); const w = 15 + G.pull * 12; poly(c, [0, -w * .5, len, -w * .5, len, -w, len + w * 1.6, 0, len, w, len, w * .5, 0, w * .5], G.pull > .85 ? RED : G.pull > .5 ? '#d9762e' : '#e0ab2f', 4); c.restore();
    /* 勢い計 */ const lo = H < 500, gw = Math.min(320, lo ? W * .4 : W - 60), gx = (W - gw) / 2, y = H - safeB - (lo ? 56 : 118); R(c, gx, y, gw, 28, INK); R(c, gx + 4, y + 4, (gw - 8) * G.pull, 20, G.pull > .85 ? RED : G.pull > .5 ? '#d9762e' : '#e0ab2f'); c.lineWidth = 3; c.strokeStyle = PAPER2; c.strokeRect(gx, y, gw, 28);
    if (G.last) { const lx = gx + 4 + (gw - 8) * G.last.p; poly(c, [lx, y + 26, lx - 9, y + 44, lx + 9, y + 44], PAPER2, 3); txt('前回', lx, y + 57, 14, PAPER2); }
    txt(`勢い ${Math.round(G.pull * 100)}`, lo ? gx - 62 : gx + 52, lo ? y + 14 : y - 18, 22, PAPER2); txt(`角度 ${Math.round(G.ang * 57.3)}度`, lo ? gx + gw + 74 : gx + gw - 62, lo ? y + 14 : y - 18, 22, PAPER2);
  } else {
    const k = (t * .8) % 1, e = Math.min(1, k * 1.6), hx = W * .56 - e * W * .24, hy = H - safeB - 170 + e * 42; c.globalAlpha = k > .85 ? (1 - k) / .15 : 1; L(c, [W * .56, H - safeB - 170, hx, hy], 9, INK); L(c, [W * .56, H - safeB - 170, hx, hy], 4, '#f6d25c'); E(c, hx, hy, 17, 17, PAPER2, 4); E(c, hx, hy, 7, 7, RED); c.globalAlpha = 1;
    bigText(c, '引っ張って、離す', W / 2, H - safeB - 84, Math.min(28, W * .068), PAPER2, 0, .3); if (G.last) txt(`前回　勢い ${Math.round(G.last.p * 100)}　角度 ${Math.round(G.last.a * 57.3)}度`, W / 2, H - safeB - 48, 16, PAPER2);
  }
}
function txt(s, x, y, z, col, al) { c.font = `${z}px Dela`; c.textAlign = al || 'center'; c.textBaseline = 'middle'; c.lineWidth = z * .26; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
function hud(C, r, bx, t) {
  screen(c); const x0 = 18, w = Math.min(W - 92, 760), y = safeT + 26, x = r ? r.x : 0, m = d => x0 + d / (C.d + 3) * w; /* 道のり */
  R(c, x0 - 4, y - 8, w + 8, 16, INK); R(c, x0, y - 4, w, 8, PAPER); for (const z of C.z) R(c, m(z[1]), y - 4, m(z[2]) - m(z[1]), 8, z[0] === 'wax' ? '#6fb2c4' : z[0] === 'rough' ? '#a33a2f' : z[0] === 'fwd' ? '#4f8a5a' : '#7d3f6a');
  C.g.forEach((g, i) => { if (!(r && r.got[i])) R(c, m(g.x) - 4, y - 5, 8, 10, '#9d5686', 2); }); C.b.forEach((b, i) => { if (!(r && r.hit[i])) poly(c, [m(b.x), y - 7, m(b.x) + 6, y + 5, m(b.x) - 6, y + 5], '#e0ab2f', 2); }); if (C.h) for (let i = 1; i < C.h.length; i++) if (C.h[i][1] > C.h[i - 1][1]) poly(c, [m(C.h[i - 1][0]), y + 5, m(C.h[i][0]) + 3, y - 8, m(C.h[i][0]) + 3, y + 5], PAPER2, 2);
  E(c, m(bx), y, 9, 9, RED, 3); c.save(); c.translate(m(Math.min(x, C.d)), y); c.scale(.36, .36); salHead(c, 'worry', 0, {}); c.restore();
  const gap = Math.max(0, bx - x), big = r && gap < 10; bigText(c, gap < 10 ? gap.toFixed(2) + ' m' : gap.toFixed(0) + ' m', x0 + (W - x0 * 2) / 2, y + (big ? 58 : 50), big ? 46 : 36, big ? '#f6d25c' : PAPER2, 0, .26);
  if (G.mode === 'inf') { txt('首の皮', x0 + 26, y + 36, 14, PAPER2); R(c, x0, y + 48, 84, 14, INK); R(c, x0 + 3, y + 51, 78 * Math.max(0, G.life) / 5, 8, RED); }
  if (G.s === 'run' && G.teach) { const z = Math.min(40, W * .098) * (1 + Math.sin(t * 12) * .05); bigText(c, '今だ、画面を押せ', W / 2, H * .3, z, '#f6d25c', -.05, .3); bigText(c, '額で止まる', W / 2, H * .3 + z * 1.4, z * .75, PAPER2, -.05, .3); }
  if (G.s === 'run') { /* 額の温度 */
    const lo = H < 500, gw = Math.min(330, lo ? W * .42 : W - 70), gx = (W - gw) / 2, yy = H - safeB - (lo ? 48 : 92), hot = r.burn > 0; R(c, gx, yy, gw, 30, INK); const h = r.heat; R(c, gx + 4, yy + 4, (gw - 8) * h, 22, hot ? (Math.sin(t * 30) > 0 ? '#f6d25c' : RED) : h > .7 ? RED : h > .4 ? '#d9762e' : '#e0ab2f'); c.lineWidth = 3; c.strokeStyle = PAPER2; c.strokeRect(gx, yy, gw, 30); L(c, [gx + 4 + (gw - 8) * .7, yy + 4, gx + 4 + (gw - 8) * .7, yy + 26], 3, PAPER2);
    txt('額の熱さ', lo ? gx - 46 : gx + 44, lo ? yy + 15 : yy - 15, 16, PAPER2); bigText(c, hot ? '熱くて押せない' : r.air ? '押すと急降下' : G.hold ? '額で止める' : '押して額で止める', W / 2, lo ? yy + 15 : yy + 58, lo ? 17 : Math.min(24, W * .06), hot ? '#f6d25c' : PAPER2, 0, .3);
  }
}

/* ===== 画面 ===== */
const PANES = ['title', 'list', 'brief', 'panel', 'pause', 'set', 'suit', 'over'];
function show(id) { for (const p of PANES) $(p).hidden = p !== id; $('pbtn').hidden = id !== 'hud'; $('back').hidden = !['list', 'set', 'suit'].includes(id); G.pane = id; }
function thumb(el, f, w, h) { const d = Math.min(devicePixelRatio || 1, 2); el.width = w * d; el.height = h * d; const g = el.getContext('2d'); g.scale(d, d); g.lineJoin = g.lineCap = 'round'; f(g); }
function home() { G.s = 'title'; reset(); G.C = DEMO; show('title'); $('rank').textContent = myTitle(); $('cnt').textContent = `判子 ${stamps()} / 54`; $('infb').textContent = SV.inf ? `最高 ${SV.inf}件` : ''; }
function list() {
  G.s = 'title'; G.C = DEMO; show('list'); $('chs').innerHTML = CH.map((h, i) => `<section class="ch" style="--k:${['#c98f4a', '#a8393a', '#2f6b72', '#6fa3b0', '#d9762e', '#4b4573'][i]}"><canvas></canvas><div><h3>${THEMES[h.t].n}</h3><p>${BOSS[h.b].n}に謝る</p><div class="row">${[0, 1, 2].map(j => { const n = i * 3 + j, o = open_(n), s = SV.st[n] || 0, b = SV.best[n]; return `<button class="stg" data-n="${n}" ${o ? '' : 'disabled'}><b>${o ? j + 1 : '封'}</b><span class="sts">${[1, 2, 4].map(k => `<i class="${s & k ? 'on' : ''}"></i>`).join('')}</span><small>${b != null ? fmt(b) : o ? '未謝罪' : '前を許されてから'}</small></button>`; }).join('')}</div></div></section>`).join('');
  $('chs').querySelectorAll('canvas').forEach((el, i) => thumb(el, g => { g.translate(20, 172); g.scale(.86, .86); drawBoss(g, CH[i].b, 'stern', 0); }, 96, 118));
  $('chs').querySelectorAll('.stg').forEach(b => b.onclick = () => { se('ui'); start('st', +b.dataset.n); });
}
const fmt = v => v < 1 ? `${(v * 100).toFixed(v < .1 ? 1 : 0)}cm` : `${v.toFixed(2)}m`;
function suits() {
  show('suit'); const n = stamps(); $('sus').innerHTML = SUITS.map((s, i) => `<button class="su ${SV.suit === i ? 'sel' : ''}" data-i="${i}" ${n >= s.need ? '' : 'disabled'}><canvas></canvas><b>${s.n}</b><small>${n >= s.need ? s.k : `判子あと${s.need - n}個`}</small></button>`).join('');
  $('sus').querySelectorAll('canvas').forEach((el, i) => thumb(el, g => { g.translate(66, 112); g.scale(.6, .6); if (n < SUITS[i].need) g.globalAlpha = .35; salAim(g, { suit: SUITS[i], pull: 0, t: 0, mood: 'worry' }); }, 120, 120));
  $('sus').querySelectorAll('.su').forEach(b => b.onclick = () => { SV.suit = +b.dataset.i; save(); se('gift'); suits(); });
}
function panel() {
  const q = G.res, r = G.r, inf = G.mode === 'inf'; if (inf && !q.go) { show('over'); $('ovn').textContent = `${G.idx + (q.ok ? 1 : 0)}件`; $('ovp').textContent = `誠意 ${G.score}点${q.new ? '（自己最高）' : `　自己最高 ${SV.infp}点`}`; return; }
  show('panel'); $('pnr').textContent = q.rank; $('png').textContent = r.end === 'stop' ? `額から靴まで ${fmt(q.gap)}` : r.end === 'hit' ? `時速 ${Math.round(r.hv * 3.6)}km でぶつかった` : '相手の頭上を通過した'; $('pnn').hidden = !(q.new && !inf);
  $('cond').innerHTML = inf ? '' : [['許してもらう', 1], ['30cm以内で止まる', 2], ['菓子折りを全部拾う', 4]].map(([n, k]) => `<li class="${q.st & k ? 'on' : ((SV.st[G.idx] || 0) & k) ? 'old' : ''}"><i></i>${n}</li>`).join('');
  $('pts').innerHTML = q.ok ? `<span>近さ<b>${q.close}</b></span><span>誠意<b>${q.sinc}</b></span><span>${q.gap <= .1 ? '神で2倍' : '合計'}<b>${q.pt}</b></span>` : `<span class="tip">${tip(r, G.C)}</span>`;
  if (inf) $('pts').innerHTML += `<span>首の皮<b>${G.life.toFixed(1)}</b></span>`;
  const nx = $('next'), re = $('re'); re.hidden = inf; nx.hidden = !inf && (!open_(G.idx + 1) || G.idx >= 17); nx.textContent = inf ? '次の謝罪へ' : q.ok ? '次の謝罪へ' : '見逃してもらう'; nx.className = 'btn ' + (q.ok || inf ? 'pri' : ''); re.className = 'btn ' + (q.ok ? '' : 'pri'); $('fin').hidden = !(G.idx === 17 && q.ok && !inf);
}
function tip(r, C) { if (r.end === 'hit') return r.heat > .8 || r.burn > 0 ? '額が熱くなりすぎると止まれません。早めに少しずつ押しましょう' : '止まるまで距離が必要です。もう少し早く額を押しましょう'; if (r.end === 'over') return '角度を下げるか、空中で押して急降下しましょう'; return r.fric > 6 ? '額で止めるのが早すぎました' : '勢いが足りません。もっと強く引っ張りましょう'; }

/* ===== 入力 ===== */
cv.addEventListener('pointerdown', e => {
  audio(); e.preventDefault(); if (G.s === 'intro') { if (G.tm > .35) { G.tm = 9; aim(); V.cx = 2; } return; }
  if (G.s === 'aim') { G.drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (_) { } } else if (G.s === 'run') { G.hold = true; } else if (G.s === 'end' && G.tm > .4) G.tm = Math.max(G.tm, 1.9);
});
cv.addEventListener('pointermove', e => {
  if (G.s !== 'aim' || !G.drag || e.pointerId !== G.drag.id) return; const dx = G.drag.x - e.clientX, dy = e.clientY - G.drag.y, d = Math.hypot(dx, dy), M = Math.min(220, Math.min(W, H) * .5), o = G.pull; G.pull = dx < -10 && dy < 10 ? 0 : Math.max(0, Math.min(1, (d - 12) / M)); G.ang = Math.max(0, Math.min(ANG * Math.PI / 180, Math.atan2(dy, Math.max(1, dx)))); if (Math.floor(o * 14) !== Math.floor(G.pull * 14)) se('pull', G.pull);
});
const up = e => { if (G.s === 'aim' && G.drag && e.pointerId === G.drag.id) { G.drag = null; if (G.pull > .06 && e.type === 'pointerup') launch(); else G.pull = 0; } else G.hold = false; };
addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (e.code === 'Space' && G.s === 'run') { e.preventDefault(); G.hold = true; } if (e.code === 'KeyR' && G.mode === 'st' && (G.s === 'end' || G.s === 'run')) retry(); if (e.code === 'Escape' && (G.s === 'aim' || G.s === 'run')) pause(); });
addEventListener('keyup', e => { if (e.code === 'Space') G.hold = false; });
function pause() { if (G.s !== 'aim' && G.s !== 'run') return; G.was = G.s; G.s = 'pause'; G.hold = false; G.drag = null; show('pause'); $('pre').hidden = G.mode === 'inf'; }
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); if (AC) AC.suspend(); } else if (AC) AC.resume(); });
const on = (id, f) => $(id).onclick = () => { audio(); se('ui'); f(); };
on('go', () => { let n = 0; while (n < 17 && SV.st[n] & 1) n++; if (!stamps()) start('st', 0); else list(); }); on('inf', () => start('inf', 0)); on('sub', suits); on('seb', () => { G.ret = 'title'; settings(); }); on('back', () => { if (G.pane === 'set' && G.ret === 'pause') show('pause'); else home(); });
on('pbtn', pause); on('prs', () => { G.s = G.was; show('hud'); }); on('pre', retry); on('pls', () => G.mode === 'inf' ? home() : list()); on('pse', () => { G.ret = 'pause'; settings(); });
on('re', retry); on('next', () => start(G.mode, G.idx + 1)); on('lst', () => G.mode === 'inf' ? home() : list()); on('ova', () => start('inf', 0)); on('ovh', home);
function settings() { show('set'); $('vb').value = SV.bgm * 100; $('vs').value = SV.se * 100; $('vv').checked = !!SV.vib; $('vk').checked = !!SV.shake; $('ers').textContent = '記録を消す'; }
$('vb').oninput = e => { SV.bgm = e.target.value / 100; vol(); save(); }; $('vs').oninput = e => { SV.se = e.target.value / 100; vol(); save(); }; $('vs').onchange = () => se('poku'); $('vv').onchange = e => { SV.vib = +e.target.checked; save(); }; $('vk').onchange = e => { SV.shake = +e.target.checked; save(); };
$('ers').onclick = e => { if (e.target.textContent === '記録を消す') { e.target.textContent = 'もう一度押すと消えます'; return; } Object.assign(SV, { st: {}, best: {}, suit: 0, inf: 0, infp: 0, fail: {} }); save(); e.target.textContent = '消しました'; };
resize(); home(); const boot = () => { $('load').hidden = true; requestAnimationFrame(frame); }; Promise.race([Promise.all(['Dela', 'Yuji', 'Zen'].map(f => document.fonts.load(`20px ${f}`, '土下座'))), new Promise(r => setTimeout(r, 2500))]).then(boot, boot);

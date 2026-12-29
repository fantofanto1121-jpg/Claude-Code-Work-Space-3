// くずして合体: 遊びの計算。画面や音には触れず、起きたことを emit で知らせる。
// 時間は step(1/120) のこまだけで進むので、画面の更新速度に左右されない。
export const W = 400, H = 720;
export const LY = 418;           // 発射台の高さ
export const TOP = 452;          // 木枠の口
export const FLOOR = 708;        // 木枠の底
export const CW = 64, CH = 43, CX = 8, BY = 34; // 木箱の大きさと置き始め
export const COLS = 6, LOSE = 8; // 横6列、8段分下りると終わり
export const STEP = 1 / 120;
export const NAME = ['さくらんぼ', 'いちご', 'ぶどう', 'みかん', 'りんご', 'もも', 'メロン', 'スイカ'];
export const R0 = [14, 19, 25, 32, 40, 50, 62, 76];
export const POWER = [4, 7, 12, 19, 28, 42, 65, 100];
const TAU = Math.PI * 2;
// 1マスに木箱が入る割合。始まりだけ少なめにして、運だけで早く終わるのを防ぐ
const FILL = t => .40 + .06 * Math.min(1, t / 30);

// 強化 [名前, 最大, 説明]
export const UPS = {
  pow: ['力じまん', 5, n => `すべての果物の力が${35 * n}%増える`],
  two: ['おとものさくらんぼ', 4, n => `撃つたびに、小さなさくらんぼが${n}個ついて飛ぶ`],
  bom: ['はじける木箱', 4, n => `壊した木箱が${20 + 15 * n}%の確率ではじけ、周りの箱にも当たる`],
  shk: ['合体のしずく', 5, n => `合体すると、しずくが下の方の木箱${n}個を打つ。大きい果物ほど強い`],
  bnc: ['はね返り', 3, n => `落ちてきた果物が、線の手前で${n}回はね返る`],
  prc: ['つきぬけ', 3, n => ['', 'ぶどう', 'いちご', 'さくらんぼ'][n] + 'も、壊した箱を突き抜ける'],
  juc: ['果汁はじけ', 4, n => `力を使い切った果物がはじけ、近くの箱に${2 + n * 3}の力で当たる`],
  sml: ['小つぶ品種', 3, n => `果物が${6 * n}%小さくなり、あふれにくい`],
  lck: ['当たり年', 3, n => `合体したとき、${15 * n}%の確率で1つ飛ばして育つ`],
  slw: ['重いブレーキ', 2, n => `${6 - n}回に1回、木箱が下りてこない`],
};

export function createGame(emit = () => {}, rnd = Math.random) {
  const R = [...R0];
  const S = {
    phase: 'aim',      // aim 狙う / fly 飛んでいる / settle 落ち着くのを待つ / pick 強化 / over 終わり
    turn: 0, score: 0, up: {}, lvl: 0, xp: 0, pick: 0,
    boxes: [], fruits: [], shots: [], later: [],
    load: 0, last: 1, slide: 0, wait: 0, calm: 0,
    combo: 0, chain: 0, big: 0, broken: 0, bestCombo: 0, bestChain: 0, why: '',
  };
  const U = k => S.up[k] || 0;
  const power = l => Math.round(POWER[l] * (1 + .35 * U('pow')));
  const need = () => 4 + S.lvl * 2;
  const boxX = b => CX + b.c * CW;
  const boxY = b => BY + b.r * CH - S.slide * CH;
  const body = (l, x, y, vx = 0, vy = 0) => ({ l, x, y, px: x - vx, py: y - vy, a: rnd() * TAU, s: .2 });

  // ---------- 木箱 ----------
  function addRow() {
    for (const b of S.boxes) b.r++;
    const base = 1 + S.turn / 8 + (S.turn / 16) ** 2, cols = [];
    for (let c = 0; c < COLS; c++) if (rnd() < FILL(S.turn)) cols.push(c);
    if (!cols.length) cols.push(rnd() * COLS | 0);
    for (const c of cols) {
      const hp = Math.max(1, Math.round(base * (.6 + rnd() * .8)));
      const l = rnd() < .35 ? -1 : rnd() < .75 ? 0 : rnd() < .8 ? 1 : 2;
      S.boxes.push({ c, r: 0, hp, max: hp, v: rnd() * 3 | 0, l, hit: 0, gold: false });
    }
    if (S.turn % 8 === 5) {
      const b = S.boxes[S.boxes.length - 1];
      b.gold = true; b.l = -1; b.v &= 1; b.hp = b.max = Math.round(base * 2.5);
    }
    S.slide = 1;
  }
  const alive = () => { S.boxes = S.boxes.filter(b => b.hp > 0); };

  function smash(b, l) {
    const x = boxX(b) + CW / 2, y = boxY(b) + CH / 2;
    S.combo++; S.broken++; S.xp++;
    S.bestCombo = Math.max(S.bestCombo, S.combo);
    const gain = 10 * S.combo;
    S.score += gain;
    if (b.gold) S.pick++;
    while (S.xp >= need()) { S.xp -= need(); S.lvl++; S.pick++; }
    if (b.l >= 0) S.fruits.push(body(b.l, x + rnd() * 8 - 4, y, rnd() * 2 - 1, 0));
    emit('break', { b, x, y, l, gain, combo: S.combo });
    if (U('bom') && rnd() < .2 + .15 * U('bom'))
      S.later.push({ t: .1, f: () => boom(x, y, CW * 1.15, 1 + U('bom') + Math.floor(S.turn / 12), -1) });
  }
  function hurt(b, d, l = 2) {
    if (b.hp <= 0) return;
    b.hp -= d; b.hit = 1;
    if (b.hp <= 0) smash(b, l); else emit('knock', { b, x: boxX(b) + CW / 2, y: boxY(b) + CH / 2, soft: true });
  }
  function boom(x, y, r, d, l) {
    emit('boom', { x, y, r, l });
    for (const b of S.boxes) if (b.hp > 0 && Math.hypot(boxX(b) + CW / 2 - x, boxY(b) + CH / 2 - y) < r) hurt(b, d);
    alive();
  }
  function drip(x, y, l) {
    const t = S.boxes.filter(b => b.hp > 0).sort((a, b) => b.r - a.r || a.hp - b.hp).slice(0, U('shk'));
    t.forEach((b, i) => S.later.push({ t: .05 + i * .05, f: () => {
      if (b.hp <= 0) return;
      emit('drip', { x, y, X: boxX(b) + CW / 2, Y: boxY(b) + CH / 2, l });
      hurt(b, Math.ceil(l * l * .7 + 1)); alive();
    } }));
  }

  // ---------- 飛ぶ果物 ----------
  const makeShot = (l, a) => ({ l, r: R[l] * .72 + 3, p: power(l), pc: 3 - U('prc'), bn: U('bnc'), x: W / 2, y: LY, vx: Math.cos(a) * 760, vy: Math.sin(a) * 760, spin: 0 });
  function touching(s, boxes) {
    for (const b of boxes) {
      if (b.hp <= 0) continue;
      const x = boxX(b) + 2, y = boxY(b) + 2;
      const dx = s.x - Math.max(x, Math.min(s.x, x + CW - 4)), dy = s.y - Math.max(y, Math.min(s.y, y + CH - 4));
      const d = dx * dx + dy * dy;
      if (d < s.r * s.r) return { b, dx, dy, d: Math.sqrt(d) };
    }
  }
  // 1こま飛ばす。返り値 '' 続く / 'pop' 力を使い切った / 'back' 木枠へ
  function flyStep(s, dt, boxes, onHit) {
    s.vy += 330 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.spin += s.vx * dt * .03;
    if (s.x < s.r) { s.x = s.r; s.vx = Math.abs(s.vx); }
    if (s.x > W - s.r) { s.x = W - s.r; s.vx = -Math.abs(s.vx); }
    if (s.y < s.r + 18) { s.y = s.r + 18; s.vy = Math.abs(s.vy); }
    const q = touching(s, boxes);
    if (q) {
      const d = Math.min(s.p, q.b.hp);
      q.b.hp -= d; s.p -= d;
      const dead = q.b.hp <= 0;
      if (onHit) onHit(q.b, d, dead);
      if (!(dead && s.l >= s.pc)) {   // 突き抜けないときははね返る
        let nx = q.dx, ny = q.dy, L = q.d;
        if (L < .01) { nx = 0; ny = 1; L = 1; }
        nx /= L; ny /= L;
        const v = s.vx * nx + s.vy * ny;
        if (v < 0) { s.vx -= 2 * v * nx; s.vy -= 2 * v * ny; }
        s.x += nx * (s.r - q.d); s.y += ny * (s.r - q.d);
      }
    }
    if (s.p > 0 && s.bn > 0 && s.vy > 0 && s.y > LY - 16) {
      s.bn--; s.y = LY - 16; s.vy = -Math.max(560, Math.abs(s.vy) * .9); s.up = true;
      return '';
    }
    return s.p <= 0 ? 'pop' : s.y > LY + 14 && s.vy > 0 ? 'back' : '';
  }
  function fire(a) {
    if (S.phase !== 'aim') return false;
    S.shots = [makeShot(S.load, a)];
    for (let i = 0; i < U('two'); i++) {
      const s = makeShot(0, Math.max(-3, Math.min(-.14, a + (i % 2 ? -1 : 1) * (.13 + .13 * (i >> 1)))));
      s.mini = true; s.bn = 0; S.shots.push(s);
    }
    S.last = S.load; S.phase = 'fly'; S.combo = 0; S.chain = 0;
    emit('fire', { l: S.load, a });
    return true;
  }
  // 撃つ前の見通し(箱2つに当たるまで)
  function preview(a) {
    const s = makeShot(S.load, a), boxes = S.boxes.map(b => ({ ...b })), pts = [];
    let hits = 0;
    for (let i = 0; i < 170 && hits < 2; i++) {
      if (flyStep(s, STEP, boxes, () => hits++)) break;
      if (i % 6 === 5) pts.push([s.x, s.y]);
    }
    return pts;
  }

  // ---------- 木枠の中 ----------
  function physics(dt) {
    const f = S.fruits, g = 1500 * dt * dt;
    for (const o of f) {
      const vx = Math.max(-4, Math.min(4, (o.x - o.px) * .992)), vy = Math.max(-2.6, Math.min(9, (o.y - o.py) * .995));
      o.px = o.x; o.py = o.y; o.x += vx; o.y += vy + g; o.a += vx / R[o.l]; o.s = Math.min(1, o.s + dt * 5);
    }
    let pair = null;
    for (let it = 0; it < 5; it++) {
      for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) {
        const a = f[i], b = f[j], r = R[a.l] + R[b.l], dx = b.x - a.x, dy = b.y - a.y;
        if (dx >= r || dx <= -r || dy >= r || dy <= -r) continue;
        const d = Math.hypot(dx, dy) || .01;
        if (d >= r) continue;
        if (a.l === b.l && a.y > TOP - 30 && b.y > TOP - 30 && !pair) pair = [a, b];
        const ma = R[a.l] ** 2, mb = R[b.l] ** 2, k = (r - d) / d * .5, wa = mb / (ma + mb) * 2, wb = 2 - wa;
        a.x -= dx * k * wa * .5; a.y -= dy * k * wa * .5; b.x += dx * k * wb * .5; b.y += dy * k * wb * .5;
      }
      for (const o of f) {
        const r = R[o.l];
        if (o.x < r) o.x = r;
        if (o.x > W - r) o.x = W - r;
        if (o.y > FLOOR - r) { o.y = FLOOR - r; o.px += (o.x - o.px) * .12; }
      }
    }
    if (pair) merge(pair[0], pair[1]);
  }
  function merge(a, b) {
    const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
    const l = a.l + 1 + (a.l < 6 && rnd() < .15 * U('lck') ? 1 : 0);
    if (U('shk')) drip(x, y, l);
    S.fruits = S.fruits.filter(o => o !== a && o !== b);
    S.chain++; S.bestChain = Math.max(S.bestChain, S.chain);
    const gain = (2 ** l) * 5 * Math.min(5, S.chain);
    if (l < 8) {
      S.score += gain;
      S.fruits.push(body(l, x, y, 0, -.6));
      S.big = Math.max(S.big, l);
      emit('merge', { x, y, l, from: a.l, a: [a.x, a.y], b: [b.x, b.y], gain, chain: S.chain, lucky: l > a.l + 1 });
    } else {
      S.score += 1000; S.big = 8;
      const gone = S.boxes.filter(o => o.r >= 3);
      S.boxes = S.boxes.filter(o => o.r < 3);
      emit('melon', { x, y, gain: 1000, gone: gone.map(o => ({ b: o, x: boxX(o) + CW / 2, y: boxY(o) + CH / 2 })) });
    }
    for (const o of S.fruits) {
      const dx = o.x - x, dy = o.y - y, d = Math.hypot(dx, dy) || 1;
      if (d < R[Math.min(7, l)] + 44 && d > 1) { o.px -= dx / d * .9; o.py -= dy / d * .9; }
    }
  }

  // ---------- 進行 ----------
  function reload() {
    if (!S.fruits.length) { S.load = 0; return; }
    let k = 0, best = 1e9;
    S.fruits.forEach((f, i) => {
      const d = Math.abs(f.l - S.last) * 100 + (f.l > S.last ? 50 : 0) + f.y * .01;
      if (d < best) { best = d; k = i; }
    });
    S.load = S.fruits[k].l; S.fruits.splice(k, 1);
  }
  // 木枠の果物に触れて、撃つ果物と入れ替える
  function swapAt(x, y) {
    if (S.phase !== 'aim') return false;
    let k = -1, bd = 14;
    S.fruits.forEach((f, i) => { const d = Math.hypot(f.x - x, f.y - y) - R[f.l]; if (d < bd) { bd = d; k = i; } });
    if (k < 0) return false;
    const f = S.fruits[k], o = S.load;
    S.fruits.splice(k, 1);
    S.fruits.push(body(o, Math.max(R[o], Math.min(W - R[o], f.x)), f.y));
    S.load = f.l; S.last = f.l;
    emit('swap', { l: f.l, x: f.x, y: f.y });
    return true;
  }
  const spill = () => S.fruits.some(f => f.y - R[f.l] < TOP - 2);
  function over(why) { S.phase = 'over'; S.why = why; emit('over', { why }); }
  function endTurn() {
    if (spill()) return over('果物が木枠からあふれました');
    S.turn++;
    if (!S.boxes.length) { S.score += 200; emit('clear', {}); addRow(); }
    if (U('slw') && S.turn % (6 - U('slw')) === 0) emit('brake', {});
    else { addRow(); emit('row', {}); }
    if (S.boxes.some(b => b.r >= LOSE)) return over('木箱が線まで下りてきました');
    reload();
    nextPick();
  }
  const choices = () => {
    const a = Object.keys(UPS).filter(k => U(k) < UPS[k][1]);
    for (let i = a.length; i > 1;) { const j = rnd() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; }
    return a.slice(0, 3);
  };
  function nextPick() {
    const c = S.pick ? choices() : [];
    if (!c.length) { S.pick = 0; S.phase = 'aim'; emit('aim', {}); return; }
    S.phase = 'pick'; emit('pick', { choices: c });
  }
  function take(k) {
    if (S.phase !== 'pick') return;
    S.up[k] = U(k) + 1;
    if (k === 'sml') R.forEach((_, i) => { R[i] = R0[i] * (1 - .06 * U('sml')); });
    S.pick--; nextPick();
  }

  function step(dt = STEP) {
    if (S.slide > 0) S.slide = Math.max(0, S.slide - dt * 5);
    if (S.later.length) {
      for (const o of S.later) o.t -= dt;
      const due = S.later.filter(o => o.t <= 0);
      if (due.length) { S.later = S.later.filter(o => o.t > 0); for (const o of due) o.f(); }
    }
    if (S.phase === 'fly') {
      for (const s of S.shots) {
        s.end = flyStep(s, dt, S.boxes, (b, d, dead) => {
          b.hit = 1;
          if (dead) smash(b, s.l); else emit('knock', { b, x: boxX(b) + CW / 2, y: boxY(b) + CH / 2, d });
        });
        if (s.up) { s.up = false; emit('bounce', { x: s.x, y: s.y, l: s.l }); }
        if (s.end === 'pop') {
          emit('pop', { x: s.x, y: s.y, l: s.l, mini: s.mini });
          if (!s.mini && U('juc')) boom(s.x, s.y, 62 + U('juc') * 8, 2 + U('juc') * 3, s.l);
        } else if (s.end === 'back' && !s.mini) {
          S.fruits.push(Object.assign(body(s.l, s.x, s.y, s.vx * dt * .4, s.vy * dt * .4), { a: s.spin, s: .8 }));
        }
      }
      alive();
      S.shots = S.shots.filter(s => !s.end);
      if (!S.shots.length) { S.phase = 'settle'; S.wait = 0; S.calm = 0; }
    }
    if (S.phase !== 'over') physics(dt);
    if (S.phase === 'settle') {
      S.wait += dt;
      let m = 0;
      for (const f of S.fruits) m = Math.max(m, Math.hypot(f.x - f.px, f.y - f.py));
      // 空中で一瞬止まっただけの果物を「あふれた」と数えないよう、静止が続くのを待つ
      S.calm = m < .35 && !S.later.length ? S.calm + dt : 0;
      const high = S.fruits.some(f => f.y + R[f.l] < TOP);
      if (!S.later.length && ((S.wait > .7 && S.calm > .22) || (S.wait > 2.6 && !spill()) || (S.wait > 6 && !high))) {
        emit('settled', { combo: S.combo, chain: S.chain });
        endTurn();
      }
    }
    for (const b of S.boxes) b.hit = Math.max(0, b.hit - dt * 6);
  }

  // 始まりの並び
  addRow(); addRow();
  for (let i = 0; i < 6; i++) S.fruits.push(body(i < 4 ? 0 : 1, 50 + i * 58, 500 + rnd() * 60));
  reload(); S.slide = 0;

  return { S, R, step, fire, preview, swapAt, take, power, need, boxX, boxY, spill, makeShot, flyStep };
}

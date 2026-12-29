// 画面の切りかえ、操作、保存
import { createGame, UPS, NAME, POWER, W, H, LY, TOP, STEP } from './core.js';
import { loadArt, initView, draw, stepFx, resetFx, timeScale, EV, picture, portrait, fx } from './view.js';
import * as snd from './audio.js';
const $ = id => document.getElementById(id);

// ---------- 端末への保存 ----------
const KEY = 'kuzushite-gattai';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const save = { best: 0, seen: false, set: { music: true, sfx: true, vibe: true, shake: !calm } };
try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); save.best = Math.max(0, +o.best || 0); save.seen = !!o.seen; for (const k in save.set) if (typeof o.set?.[k] === 'boolean') save.set[k] = o.set[k]; } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };
const canVibe = 'vibrate' in navigator;
const buzz = p => { if (save.set.vibe && canVibe) try { navigator.vibrate(p); } catch {} };

// ---------- 遊びとつなぐ ----------
let G = null, mode = 'home', aim = null, drag = null, shown = 0, startBest = 0;
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
const tone = n => 2 ** (SCALE[Math.min(9, n)] / 12);
const SOUND = {
  fire: ({ l }) => { snd.play('fire', .7, 1.3 - l * .06); buzz(8); },
  knock: ({ soft }) => snd.any('knock', soft ? .3 : .5, .9 + Math.random() * .25),
  break: ({ b, l, combo }) => { const r = .92 + Math.min(12, combo) * .035; snd.any('break', .62, r); snd.any('plank', .4 + Math.max(0, l) * .05, r); if (combo > 2) snd.play('pluck', .3, tone(combo - 3) * .9); buzz(12); if (b.gold) { snd.play('gold', .7); snd.play('coins', .9); buzz([25, 30, 45]); } },
  boom: () => { snd.play('pop', .7, 1.2); buzz(18); },
  drip: () => snd.play('drop', .6, 1.3),
  bounce: () => snd.play('row', .6, 1.4),
  pop: ({ mini }) => snd.play('pop', mini ? .25 : .6, mini ? 1.7 : 1.05),
  merge: ({ l, chain }) => { snd.play('merge', .34, tone(chain - 1) * (1.12 - l * .02)); snd.play('drop', .7, 1.25 - l * .07); if (l >= 4) snd.play('pop', .5, 1.1 - l * .05); if (chain >= 4) snd.play('bell', .3, tone(chain - 3)); buzz(l >= 4 ? 28 : 12); },
  melon: () => { snd.play('best', .8); snd.play('bell', .7, .8); snd.play('pop', 1, .7); buzz([60, 40, 90]); },
  swap: () => snd.play('swap', .5),
  row: () => snd.play('row', .32, .9),
  clear: () => snd.play('gold', .6),
  brake: () => snd.play('click', .6),
};
function onEvent(t, d) {
  EV[t]?.(d); SOUND[t]?.(d);
  if (t === 'pick') showPick(d.choices);
  if (t === 'over') finish(d.why);
}
function newGame() {
  resetFx(); aim = drag = null; shown = 0; startBest = save.best;
  G = createGame((t, d) => { if (G) onEvent(t, d); }); mode = 'play';
  $('home').hidden = true; closeModal(); snd.music('game');
}
function goHome() { mode = 'home'; closeModal(); $('home').hidden = false; $('homeBest').textContent = save.best.toLocaleString(); snd.music('home'); }
function finish(why) {
  mode = 'over'; const S = G.S, isBest = S.score > startBest;
  if (S.score > save.best) save.best = S.score;
  save.seen = true; keep(); snd.music(''); snd.play('over', .7); buzz([40, 60, 40]);
  setTimeout(() => {
    if (mode !== 'over') return;
    if (isBest) snd.play('best', .7, 1, .35);
    openModal(`<div class="recibo"><h2>おしまい</h2>${isBest ? '<div class="stamp">新<br>記録</div>' : ''}<p class="why">${why}</p>
      <dl><dt>撃った回数</dt><dd>${S.turn + 1}回</dd><dt>壊した木箱</dt><dd>${S.broken}箱</dd><dt>一度に最多</dt><dd>${S.bestCombo}箱</dd><dt>最長の連鎖</dt><dd>${S.bestChain}連鎖</dd><dt>一番大きい果物</dt><dd>${NAME[Math.min(7, Math.max(1, S.big))]}</dd></dl>
      <div class="total"><span>得点</span><b>${S.score.toLocaleString()}</b></div><p style="text-align:right">最高 ${save.best.toLocaleString()}</p>
      <button class="go" data-do="again">もう一度</button><button class="txt" data-do="home">ホームへ</button></div>`);
  }, 1100);
}

// ---------- 重ねて出す札 ----------
let back = null;
function openModal(html, onBack = null, top = false) { $('modal').style.alignItems = top ? 'start' : ''; $('sheet').innerHTML = html; $('modal').hidden = false; $('sheet').scrollTop = 0; back = onBack; $('sheet').focus({ preventScroll: true }); }
function closeModal() { $('modal').hidden = true; $('sheet').innerHTML = ''; back = null; }
function showPick(list) {
  setTimeout(() => {
    if (!G || G.S.phase !== 'pick' || mode !== 'play') return;
    snd.play('pick', .5);
    openModal('<div class="tsuri"><h2>強化を1つ選ぶ</h2><div>' + list.map(k => { const n = (G.S.up[k] || 0) + 1, max = UPS[k][1]; return `<button class="pick" data-up="${k}" aria-label="${UPS[k][0]}、${UPS[k][2](n)}、最大${max}のうち${n}つ目"><canvas></canvas><b>${UPS[k][0]}</b><small>${UPS[k][2](n)}</small><em>${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</em></button>`; }).join('') + '</div></div>', null, true);
    $('sheet').querySelectorAll('.pick').forEach((b, i) => picture(b.firstChild, list[i]));
  }, 260);
}
const row = (k, t, s = '', off = false) => `<label class="row"><span>${t}${s ? `<small>${s}</small>` : ''}</span><input type="checkbox" role="switch" data-set="${k}" ${save.set[k] && !off ? 'checked' : ''} ${off ? 'disabled' : ''}><i><em>入</em><em>切</em></i></label>`;
function showSettings(ret) {
  openModal(`<div class="kami"><h2>設定</h2>${row('music', '音楽')}${row('sfx', '効果音')}${row('vibe', '振動', canVibe ? '' : 'この端末のブラウザでは使えません', !canVibe)}${row('shake', '画面の揺れ')}<button class="txt" data-do="credits">音と文字の出典</button><button class="go" data-do="back">閉じる</button></div>`, ret);
}
function showCredits(ret) {
  openModal(`<div class="kami src"><h2>出典</h2><h3>音楽</h3><p>「Ukulele Song」「Happy Whistling Ukulele」 Rafael Krux(FreePD.com、CC0)</p><h3>効果音</h3><p>Impact Sounds / Interface Sounds / RPG Audio / Music Jingles、Kenney(kenney.nl、CC0)</p><h3>文字</h3><p>Potta One、RocknRoll One、Zen Kaku Gothic New(SIL Open Font License 1.1)</p><h3>絵</h3><p>果物、木箱、背景は、このゲームのために描いたものです。</p><button class="go" data-do="back">閉じる</button></div>`, () => showSettings(ret));
}
function showHow(ret) {
  const li = [['h1', '上をなぞって狙い、離すと撃つ。'], ['h2', '壊した木箱の果物が、下に落ちる。'], ['h3', '同じ果物が触れると、合体して大きくなる。'], ['h4', '下の果物に触れると、撃つ果物を選べる。'], ['h6', '箱を壊してためると強化。金の箱はすぐ強化。'], ['h5', '線まで下りるか、果物があふれたら終わり。']];
  openModal(`<div class="kami long"><h2>遊び方</h2><ul class="how">${li.map(([k, t]) => `<li><canvas data-p="${k}"></canvas>${t}</li>`).join('')}</ul><p style="margin:0 0 10px;font-size:14.5px"><b>果物の力</b> 大きいほど強く、みかんからは壊した箱を突き抜ける。</p><div class="power">${NAME.map((n, i) => `<div><canvas data-f="${i}" aria-label="${n}" style="width:${30 + i * 4}px;height:${30 + i * 4}px;margin:0 -2px"></canvas><b>${POWER[i]}</b></div>`).join('')}</div><button class="go" data-do="back">閉じる</button></div>`, ret);
  $('sheet').querySelectorAll('[data-p]').forEach(c => picture(c, c.dataset.p));
  $('sheet').querySelectorAll('[data-f]').forEach(c => portrait(c, +c.dataset.f));
}
function showPause() {
  if (mode !== 'play' || !$('modal').hidden) return;
  mode = 'pause'; aim = drag = null;
  openModal('<div class="kami"><h2>ひと休み</h2><button class="go" data-do="resume">続ける</button><button class="txt" data-do="how">遊び方</button><button class="txt" data-do="set">設定</button><button class="txt" data-do="again">はじめからやり直す</button><button class="txt" data-do="home">ホームへ</button></div>', resume);
}
function resume() { closeModal(); mode = 'play'; if (G.S.phase === 'pick') G.S.phase = 'pick'; }
const fromPause = () => { mode = 'play'; showPause(); };
const DO = {
  again: newGame, home: () => { if (G && G.S.score > save.best) { save.best = G.S.score; keep(); } goHome(); }, resume,
  how: () => showHow(mode === 'pause' ? () => { closeModal(); fromPause(); } : closeModal), set: () => showSettings(mode === 'pause' ? () => { closeModal(); fromPause(); } : closeModal),
  credits: () => showCredits(back), back: () => (back || closeModal)(),
};
$('sheet').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.up) { if (G.S.phase !== 'pick') return; snd.play('ok', .5); buzz(15); closeModal(); G.take(b.dataset.up); return; }
  snd.play('click', .7); DO[b.dataset.do]?.();
});
$('sheet').addEventListener('change', e => { const k = e.target.dataset.set; if (!k) return; save.set[k] = e.target.checked; keep(); snd.setAudio({ music: save.set.music, sfx: save.set.sfx }); snd.play('click', .7); if (k === 'vibe') buzz(30); });
$('modal').addEventListener('click', e => { if (e.target === $('modal') && back) back(); });
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('modal').hidden) back?.(); else showPause(); } });
$('startBtn').onclick = () => { snd.play('ok', .5); newGame(); };
$('howBtn').onclick = () => { snd.play('click', .7); showHow(closeModal); };
$('setBtn').onclick = () => { snd.play('click', .7); showSettings(closeModal); };
$('pauseBtn').onclick = () => { snd.play('click', .7); showPause(); };
for (const t of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(t, snd.unlock, { capture: true, passive: true });
document.addEventListener('gesturestart', e => e.preventDefault());

// ---------- 狙う・選ぶ ----------
const cv = $('c');
const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
const aimAt = (x, y) => { aim = Math.max(-Math.PI + .16, Math.min(-.16, Math.atan2(Math.min(-14, y - LY), x - W / 2))); };
const ready = () => mode === 'play' && G?.S.phase === 'aim';
cv.addEventListener('pointerdown', e => {
  if (drag != null || !ready()) return;
  const [x, y] = pos(e);
  if (y < TOP - 8) { drag = e.pointerId; try { cv.setPointerCapture(drag); } catch {} aimAt(x, y); }
  else G.swapAt(x, y);
});
cv.addEventListener('pointermove', e => { if (e.pointerId === drag && ready()) aimAt(...pos(e)); });
cv.addEventListener('pointerup', e => {
  if (e.pointerId !== drag) return;
  drag = null; const a = aim, y = pos(e)[1]; aim = null;
  if (ready() && a != null && y <= TOP + 20) { G.fire(a); if (!save.seen && G.S.turn > 0) { save.seen = true; keep(); } } // 木枠まで指を戻すと取りやめ
});
cv.addEventListener('pointercancel', e => { if (e.pointerId === drag) { drag = null; aim = null; } });

// ---------- くり返し ----------
const hud = {}; const put = (id, v) => { if (hud[id] !== v) { hud[id] = v; $(id).textContent = v; } };
function paintHud(dt) {
  const S = G.S; shown += (S.score - shown) * Math.min(1, dt * 12); if (S.score - shown < 1) shown = S.score;
  put('score', Math.floor(shown).toLocaleString()); put('best', Math.max(save.best, S.score).toLocaleString());
  $('scoreTag').classList.toggle('far', S.score >= 100000);
  const p = S.pick ? 100 : Math.min(100, S.xp / G.need() * 100);
  if (hud.p !== p) { hud.p = p; $('gaugeFill').style.width = p + '%'; $('gauge').classList.toggle('full', S.pick > 0); $('gauge').setAttribute('aria-valuenow', Math.round(p)); }
  put('gaugeText', S.pick ? `強化 ${S.pick}つ` : `強化まで ${G.need() - S.xp}箱`);
}
let last = 0, acc = 0;
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
  if (!G || mode === 'home') return;
  if (mode !== 'pause') {
    acc += dt * timeScale();
    while (acc >= STEP) { G.step(STEP); acc -= STEP; }
    stepFx(dt);
  }
  draw(G, { aim, shake: save.set.shake, hint: !save.seen }, t / 1000, timeScale() ? acc : 0);
  paintHud(dt);
}

// ---------- 起動 ----------
snd.setAudio({ music: save.set.music, sfx: save.set.sfx });
initView(cv);
const t0 = performance.now();
Promise.all([loadArt(), document.fonts?.load('20px Pop', '力合体0123').catch(() => {}), document.images[0].decode?.().catch(() => {})]).then(() => {
  setTimeout(() => { goHome(); $('logo').classList.add('off'); setTimeout(() => $('logo').remove(), 500); requestAnimationFrame(loop); }, Math.max(0, 1500 - (performance.now() - t0)));
}).catch(() => { $('logo').innerHTML = '<p style="color:#f4f0e6;padding:24px;text-align:center">絵を読み込めませんでした。通信を確かめて、もう一度開いてください。</p>'; });
window.kuzushite = { get G() { return G; }, get mode() { return mode; }, fx };

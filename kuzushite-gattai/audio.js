// 音。効果音は WebAudio、音楽は <audio> で流す(はじめに触れるまで何も読み込まない)
const NAMES = ['break0', 'break1', 'break2', 'plank0', 'plank1', 'plank2', 'knock0', 'knock1', 'knock2', 'row', 'fire', 'pop', 'bell', 'coins', 'pluck', 'drop', 'swap', 'click', 'ok', 'merge', 'pick', 'gold', 'best', 'over'];
let ctx, master, on = { music: true, sfx: true }, buf = {}, bgm = {}, want = '', last = {};

export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC(); master = ctx.createDynamicsCompressor();
    master.threshold.value = -14; master.ratio.value = 5; master.connect(ctx.destination);
    for (const n of NAMES) fetch(`snd/${n}.wav`).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b, d => { buf[n] = d; })).catch(() => {});
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  music(want);
}
export function play(n, vol = .5, rate = 1, delay = 0) {
  if (!on.sfx || !ctx || !buf[n] || ctx.state !== 'running') return;
  const t = ctx.currentTime + delay;
  if (!delay && t - (last[n] || 0) < .028) return;   // 同じ音の重なりすぎを防ぐ
  if (!delay) last[n] = t;
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = buf[n]; s.playbackRate.value = rate; g.gain.value = vol;
  s.connect(g).connect(master); s.start(t);
}
export const any = (n, vol, rate) => play(n + (Math.random() * 3 | 0), vol, rate);
export function music(name) {
  want = name;
  for (const k in bgm) if (k !== name || !on.music) bgm[k].pause();
  if (!name || !on.music || !ctx || document.hidden) return;
  const a = bgm[name] || (bgm[name] = Object.assign(new Audio(`snd/bgm-${name}.mp3`), { loop: true, preload: 'auto', volume: .55 }));
  a.play().catch(() => {});
}
export function setAudio(o) { on = o; music(want); }
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) { for (const k in bgm) bgm[k].pause(); ctx.suspend().catch(() => {}); }
  else { ctx.resume().catch(() => {}); music(want); }
});

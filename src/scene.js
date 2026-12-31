/* ===== 舞台 =====  1単位=1cm。par は視差(1=走者と同じ面) */
const V = { cx: 0, cy: 0, s: 60, W: 390, H: 844, gy: 560, dpr: 1 };
function world(c, par) {
  const k = V.dpr * V.s / 100;
  c.setTransform(k, 0, 0, k, V.dpr * (V.W / 2 - V.cx * par * V.s) + V.dpr * (V.sx || 0), V.dpr * (V.gy + V.cy * par * V.s) + V.dpr * (V.sy || 0));
}
function screen(c) { c.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); }
const xl = par => (V.cx * par - V.W / 2 / V.s) * 100 - 60, xr = par => (V.cx * par + V.W / 2 / V.s) * 100 + 60;
const yTop = par => -(V.gy / V.s + V.cy * par) * 100, yBot = par => ((V.H - V.gy) / V.s - V.cy * par) * 100;
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function rep(c, par, period, fn, m) { m = m == null ? period : m; for (let i = Math.floor((xl(par) - m) / period); i <= Math.ceil((xr(par) + m) / period); i++) { c.save(); c.translate(i * period, 0); fn(i); c.restore(); } }
function sky(c, cols) { screen(c); const n = cols.length; let y = 0; cols.forEach(([col, f], i) => { c.fillStyle = col; c.fillRect(0, y - 1, V.W, i === n - 1 ? V.H : f * V.gy + 2); y += f * V.gy; }); }
const near = i => 0; let GAZE = 0; /* 走者の x(m)。近いと見物人が驚く */
const shocked = (i, p) => Math.abs(i * p / 100 - GAZE) < 5;

/* --- 会社の一室（1階ぶん、床 y=0、天井 y=-420） --- */
function officeRoom(c, seed, t, main, pal) {
  const a = xl(1), w = xr(1) - a;
  R(c, a, -420, w, 420, pal[0]); R(c, a, -150, w, 150, pal[1]); L(c, [a, -150, a + w, -150], 3); R(c, a, -156, w, 6, pal[2], 2);
  c.fillStyle = tone(c, 'rgba(60,40,10,.35)', .16); c.fillRect(a, -420, w, 70);
  rep(c, 1, 560, i => {
    const k = Math.floor(rnd(i + seed * 57) * 5), q = i + seed * 31;
    R(c, 60, -412, 200, 12, '#fbf7e2', 2.6); /* 蛍光灯 */
    if (k === 0 || k === 3) { /* 窓と街 */
      R(c, 40, -350, 260, 180, '#bcd3cf', 3.6); c.save(); c.beginPath(); c.rect(40, -350, 260, 180); c.clip();
      for (let j = 0; j < 7; j++) { const h = 40 + rnd(q * 9 + j) * 100; R(c, 36 + j * 40, -170 - h, 40, h, ['#7f9f9d', '#93b0ab', '#6d8d8d'][j % 3], 2.2); for (let y = -160 - h; y < -180; y += 18) R(c, 44 + j * 40, y, 22, 6, '#f3e6c8'); }
      c.restore(); L(c, [170, -350, 170, -170], 5); R(c, 32, -172, 276, 10, '#f3e6c8', 2.8);
      for (let j = 0; j < 4; j++) R(c, 40, -350 + j * 13, 260, 9, '#efe3c4', 1.8);
    } else if (k === 1) { /* 会議室の扉 */
      R(c, 70, -262, 130, 262, '#8d5b38', 4); R(c, 84, -246, 102, 90, '#d9e6de', 3); L(c, [100, -165, 140, -240], 3, '#fff'); E(c, 182, -120, 7, 7, '#e0ab2f', 2.4);
      R(c, 92, -304, 86, 28, PAPER, 2.8); c.fillStyle = INK; c.font = '18px Dela'; c.textAlign = 'center'; c.fillText(['会議室', '給湯室', '反省室'][q % 3 < 0 ? 0 : q % 3], 135, -283);
      R(c, 230, -300, 90, 120, PAPER, 3); c.fillStyle = RED; c.fillRect(230, -300, 90, 28); c.fillStyle = INK; c.font = '24px Dela'; c.fillText('謝', 275, -238); c.fillText('罪', 275, -206);
    } else if (k === 2) { /* 自販機と植木 */
      R(c, 60, -210, 110, 210, RED, 4); R(c, 72, -196, 86, 92, '#f7f2e4', 3); for (let j = 0; j < 8; j++) R(c, 78 + (j % 4) * 20, -188 + (j >> 2) * 42, 13, 30, ['#2f6b72', '#e0ab2f', '#7d3f6a', '#5d6a48'][j % 4], 2); R(c, 80, -46, 70, 22, INK);
      plant(c, 240, 1);
    } else { /* 棚と時計 */
      R(c, 60, -200, 170, 200, '#a9977a', 3.6); for (let j = 0; j < 3; j++) { L(c, [60, -140 + j * 60, 230, -140 + j * 60], 3); for (let b = 0; b < 8; b++) R(c, 66 + b * 20, -190 + j * 60, 15, 48, ['#2f4a6d', '#c73a26', '#f3e6c8', '#2f6b72', '#e0ab2f'][(b * 3 + j + q * q) % 5], 2); }
      E(c, 300, -300, 34, 34, '#fbfaf2', 4.4); L(c, [300, -300, 300, -324], 4); L(c, [300, -300, 316, -292], 4);
    }
    R(c, 400, -420, 34, 420, pal[2], 3); c.fillStyle = tone(c, 'rgba(60,40,10,.5)', .22); c.fillRect(418, -420, 16, 420);
    if (main) { const n = rnd(q * 3) > .35; if (n) { c.save(); c.translate(340, -14); c.scale(1.18, 1.18); extra(c, q, t, shocked(i, 560)); c.restore(); } }
    else {
      R(c, 320, -74, 190, 10, '#8d5b38', 3); R(c, 330, -64, 14, 64, '#6d4428', 2.6); R(c, 486, -64, 14, 64, '#6d4428', 2.6);
      c.save(); c.translate(460, -14); extra(c, q + 3, t, shocked(i, 560), 1); c.restore();
      R(c, 366, -128, 62, 46, '#e7dcc0', 3); R(c, 373, -121, 48, 32, '#5f8a86', 2.2); R(c, 388, -82, 18, 8, '#e7dcc0', 2);
      c.save(); c.translate(100, 0); if (rnd(q) > .4) extra(c, q + 9, t, shocked(i, 560)); c.restore();
    }
  });
}
function plant(c, x, s) {
  c.save(); c.translate(x, 0); c.scale(s, s);
  for (let i = -3; i <= 3; i++) { c.save(); c.translate(0, -50); c.rotate(i * .36); P(c, 'M-4,0 C-22,-50 -14,-90 0,-120 C14,-90 20,-50 4,0Z', i % 2 ? '#3f6b46' : '#55865a', 2.8); L(c, [0, -6, 0, -104], 1.6); c.restore(); }
  P(c, 'M-34,-56 L34,-56 L26,0 L-26,0Z', '#b5552f', 3.4); R(c, -38, -64, 76, 14, '#c9683e', 3); c.restore();
}
function slab(c, y) { const a = xl(1), w = xr(1) - a; R(c, a, y, w, 44, '#4c4038', 4); c.fillStyle = tone(c, 'rgba(0,0,0,.5)', .24); c.fillRect(a, y + 22, w, 22); }
function cloud(c, x, y, s, col) { c.save(); c.translate(x, y); c.scale(s, s); P(c, 'M-120,20 C-150,0 -120,-34 -86,-24 C-80,-64 -20,-72 0,-40 C20,-70 78,-58 78,-22 C116,-34 146,0 118,20Z', col, 4); c.restore(); }
function pine(c, s, snow) {
  c.save(); c.scale(s, s); R(c, -9, -40, 18, 40, '#5d3820', 3);
  for (let i = 0; i < 3; i++) { const y = -30 - i * 55, w = 78 - i * 18; poly(c, [-w, y, -w * .55, y - 16, 0, y - 92, w * .55, y - 16, w, y, w * .4, y - 8, 0, y + 4, -w * .4, y - 8], ['#2f5a50', '#37685a', '#407866'][i], 3.4); if (snow) poly(c, [-w * .42, y - 38, 0, y - 92, w * .42, y - 38, w * .2, y - 46, 0, y - 34, -w * .2, y - 46], '#fbfaf2', 2.6); }
  c.restore();
}
const THEMES = {
  office: {
    n: '本社ビル', floor: ['#c79a5e', '#b38648', '#a2763c'], line: 'rgba(60,35,10,.55)', wax: '#bfe0e0', rough: '#8f3b3b', cut: 78,
    bg(c, t) {
      sky(c, [['#8fb5b1', 1]]); world(c, 1);
      const pals = [['#e9cf8e', '#c98f4a', '#8d5b38'], ['#d9c9a2', '#7d9a86', '#4f6a5a'], ['#e3b98c', '#a35f4a', '#6d3a2c']], n = Math.ceil((-yTop(1)) / 464);
      for (let f = 0; f <= n; f++) { c.save(); c.translate(0, -f * 464 - (f ? 0 : 26)); if (f) { officeRoom(c, f, t, 0, pals[f % 3]); slab(c, 0); } else officeRoom(c, 0, t, 1, pals[0]); c.restore(); }
    },
    under(c, t) { world(c, 1); if (yBot(1) > 100) { c.save(); c.translate(0, 542); officeRoom(c, 7, t, 0, ['#cfd3b4', '#7f8f6a', '#4f5a40']); c.restore(); c.save(); c.translate(0, 542); if (yBot(1) > 542) { slab(c, 0); } c.restore(); slab(c, 78); } }
  },
  lobby: {
    n: '迎賓ロビー', floor: ['#e9dcc4', '#d5c1a2', '#bfa680'], line: 'rgba(90,60,40,.5)', wax: '#cfe6e6', rough: '#a32f2a', shine: 1,
    bg(c, t) {
      sky(c, [['#7c2f33', 1]]); world(c, 1); const a = xl(1), w = xr(1) - a, top = yTop(1);
      R(c, a, top, w, -top, '#8d3436'); c.fillStyle = tone(c, 'rgba(40,5,10,.45)', .2); c.fillRect(a, top, w, -top - 560);
      rep(c, 1, 900, i => { /* 大窓と幕 */
        R(c, 170, -1500, 440, 960, '#f0d79a', 6); for (let j = 0; j < 4; j++) L(c, [170, -760 - j * 200, 610, -760 - j * 200], 4); L(c, [390, -1500, 390, -540], 6);
        c.save(); c.beginPath(); c.rect(170, -1500, 440, 960); c.clip(); E(c, 390, -640, 150, 150, '#e79a52', 4); for (let j = 0; j < 6; j++) R(c, 160 + j * 80, -540 - 70 - rnd(i * 7 + j) * 170, 78, 260, '#a3663f', 3); c.restore();
        P(c, 'M150,-1500 L300,-1500 C290,-1100 240,-860 176,-800 C200,-720 196,-620 186,-548 L140,-548Z', '#b8322a', 5); P(c, 'M630,-1500 L480,-1500 C490,-1100 540,-860 604,-800 C580,-720 584,-620 594,-548 L640,-548Z', '#b8322a', 5);
        P(c, 'M190,-1500 C188,-1160 180,-940 160,-810 M240,-1500 C236,-1160 210,-960 172,-820 M590,-1500 C592,-1160 600,-940 620,-810 M540,-1500 C544,-1160 570,-960 608,-820', 0, 3);
      }, 200);
      /* 中二階の見物人 */
      rep(c, 1, 300, i => { if (rnd(i) > .25) { c.save(); c.translate(150, -452); c.scale(1.05, 1.05); extra(c, i + 40, t, shocked(i, 300)); c.restore(); } });
      R(c, a, -470, w, 60, '#d9b45c', 5); c.fillStyle = tone(c, 'rgba(110,60,0,.5)', .24); c.fillRect(a, -438, w, 28);
      rep(c, 1, 60, i => { P(c, 'M22,-470 C14,-500 14,-520 24,-536 L36,-536 C46,-520 46,-500 38,-470Z', '#efe3c4', 3); }); R(c, a, -552, w, 18, '#d9b45c', 4);
      R(c, a, -410, w, 410, '#b4574a'); R(c, a, -120, w, 120, '#7c2f33', 3.4);
      rep(c, 1, 900, i => {
        const k = ((i % 3) + 3) % 3;
        for (const x of [60, 700]) { R(c, x - 34, -410, 68, 384, '#efe3c4', 4); c.fillStyle = tone(c, 'rgba(120,80,40,.55)', .24); c.fillRect(x + 10, -410, 24, 384); L(c, [x - 14, -400, x - 14, -40], 2.4, '#bfa680'); R(c, x - 44, -412, 88, 26, '#d9b45c', 4); R(c, x - 44, -44, 88, 40, '#d9b45c', 4); }
        c.save(); c.translate(380, -20);
        if (k === 0) { /* 金の胸像 */ R(c, -60, -130, 120, 130, '#5f4a44', 4); R(c, -72, -144, 144, 18, '#7a6158', 3.6); P(c, 'M-52,-144 C-54,-190 -26,-206 0,-206 C26,-206 54,-190 52,-144Z', '#d9a233', 4); E(c, 0, -246, 34, 42, '#e8b644', 4); P(c, 'M-20,-254 L-6,-250 M20,-254 L6,-250 M-22,-232 C-10,-244 10,-244 22,-232 M-10,-222 L10,-222', 0, 4); R(c, -34, -100, 68, 30, '#e8b644', 3); c.fillStyle = INK; c.font = '19px Dela'; c.textAlign = 'center'; c.fillText('初代', 0, -78); }
        else if (k === 1) { R(c, -120, -60, 240, 46, '#2f6b72', 4); R(c, -130, -110, 34, 100, '#357983', 4); R(c, 96, -110, 34, 100, '#357983', 4); R(c, -98, -128, 196, 70, '#357983', 4); }
        else { plant(c, 0, 1.5); }
        c.restore();
        c.save(); c.translate(560, -12); c.scale(1.18, 1.18); extra(c, i * 3 + 1, t, shocked(i, 900)); c.restore();
      }, 200);
      rep(c, 1, 1300, i => { L(c, [0, top, 0, -930], 5); for (let r = 0; r < 3; r++) { E(c, 0, -930 + r * 44, 150 - r * 44, 20 - r * 4, '#e0ab2f', 4); for (let j = -3; j <= 3; j++) { const x = j * (46 - r * 13); P(c, `M${x},${-926 + r * 44} l9,16 l-9,18 l-9,-18Z`, '#fbf7e2', 2.4); } } }, 200);
    }
  },
  ryotei: {
    n: '料亭 ひたすら', floor: ['#9b6237', '#7f4b28', '#5f361d'], line: 'rgba(30,12,4,.6)', wax: '#d9a867', rough: '#4f7a4a', boards: 1, cut: 86,
    bg(c, t) {
      sky(c, [['#1e3346', .5], ['#28465a', .3], ['#3a6070', .3]]);
      world(c, .06); E(c, V.cx * 6 + 90, -1000 * Math.min(1, 60 / V.s * V.H / 844), 130, 130, '#f6e3a4', 0); c.fillStyle = tone(c, 'rgba(190,150,60,.4)', .18); c.fill();
      world(c, .3); rep(c, .3, 420, i => { c.save(); c.translate(0, -300); P(c, 'M-300,300 L-300,-120 C-200,-240 -120,-150 -40,-220 C40,-300 140,-180 300,-160 L300,300Z', '#182a38', 0); c.restore(); });
      world(c, 1); const a = xl(1), w = xr(1) - a;
      R(c, a, -330, w, 330, '#4a2c1a');
      rep(c, 1, 440, i => {
        const op = ((i % 4) + 4) % 4 === 2;
        if (op) { /* 開いた座敷 */
          R(c, 20, -300, 400, 274, '#d6a95c', 4); R(c, 20, -70, 400, 44, '#7f9a58', 3); R(c, 150, -270, 90, 150, PAPER, 3.4); c.fillStyle = INK; c.font = '40px Yuji'; c.textAlign = 'center'; c.fillText('平', 195, -212); c.fillText('伏', 195, -158);
          c.save(); c.translate(330, -30); extra(c, i + 5, t, shocked(i, 440)); c.restore(); c.save(); c.translate(80, -30); extra(c, i + 8, t, shocked(i, 440)); c.restore();
        } else for (let p = 0; p < 2; p++) { /* 障子 */
          const x = 20 + p * 200; R(c, x, -300, 200, 274, '#fbe9b4', 4.4); c.fillStyle = tone(c, 'rgba(230,150,50,.35)', .2); c.fillRect(x, -150, 200, 80);
          if (rnd(i * 2 + p) > .55) { c.save(); c.beginPath(); c.rect(x, -300, 200, 230); c.clip(); c.fillStyle = 'rgba(90,50,30,.35)'; E(c, x + 100, -160, 30, 34, c.fillStyle); c.beginPath(); c.ellipse(x + 100, -70, 56, 66, 0, 0, 7); c.fill(); c.restore(); }
          for (let j = 1; j < 4; j++) L(c, [x + j * 50, -300, x + j * 50, -70], 3, '#5f361d'); for (let j = 1; j < 5; j++) L(c, [x, -300 + j * 46, x + 200, -300 + j * 46], 3, '#5f361d'); R(c, x, -70, 200, 44, '#a8703f', 3.6);
        }
        R(c, -20, -330, 40, 330, '#6d4022', 4); c.fillStyle = tone(c, 'rgba(20,5,0,.6)', .24); c.fillRect(4, -330, 16, 330);
        L(c, [220, -330, 220, -312], 3); /* 提灯 */ P(c, 'M196,-352 L244,-352 L244,-344 L196,-344Z', INK); 
      });
      R(c, a, -360, w, 40, '#6d4022', 4);
      rep(c, 1, 440, i => { P(c, 'M190,-318 C168,-300 168,-248 190,-232 L230,-232 C252,-248 252,-300 230,-318Z', '#d9482f', 4); P(c, 'M178,-300 L242,-300 M174,-282 L246,-282 M174,-264 L246,-264 M180,-248 L240,-248', 0, 1.8); R(c, 188, -326, 44, 10, INK); R(c, 188, -234, 44, 9, INK); c.fillStyle = '#fbe9b4'; c.font = '30px Yuji'; c.textAlign = 'center'; c.fillText('詫', 210, -264); });
      poly(c, [a, -360, a + w, -360, a + w, -480, a, -480], '#2b3f4a', 4);
      rep(c, 1, 46, i => { for (let j = 0; j < 3; j++) P(c, `M${j % 2 * 23},${-480 + j * 40} l0,40 a23,12 0 0 0 46,0 l0,-40Z`, ['#34505c', '#2b4450', '#3d5c68'][(i + j) % 3 < 0 ? 0 : (i + j) % 3], 3); });
      R(c, a, -500, w, 24, '#1d2d36', 4);
      rep(c, 1, 1700, i => { c.save(); c.translate(900, -490); pine(c, 2.2); c.restore(); }, 300);
    },
    under(c, t) {
      world(c, 1); const a = xl(1), w = xr(1) - a; R(c, a, 60, w, yBot(1), '#1f3a44');
      c.fillStyle = tone(c, 'rgba(120,180,180,.25)', .16); c.fillRect(a, 60, w, 400);
      rep(c, 1, 240, i => { E(c, 60, 330 + rnd(i) * 130, 70, 9, 0, 3, 0, '#5f8f92'); E(c, 60, 330 + rnd(i) * 130, 34, 4, 0, 2, 0, '#5f8f92'); });
      rep(c, 1, 520, i => { const x = Math.sin(t * .7 + i) * 70, y = 250 + rnd(i * 3) * 140, d = Math.cos(t * .7 + i) > 0 ? 1 : -1; c.save(); c.translate(200 + x, y); c.scale(d, 1); const k = Math.sin(t * 6 + i) * 6 | 0; P(c, `M-54,0 L-88,${-18 + k} L-80,${k} L-88,${18 + k}Z`, '#e9663f', 2.8); P(c, 'M52,0 C40,-20 -20,-22 -58,0 C-20,22 40,20 52,0Z', i % 2 ? '#f7f2e4' : '#e9663f', 3); P(c, 'M16,-14 C6,-4 6,6 16,14 C-4,14 -14,-10 -6,-16Z', i % 2 ? '#d9402a' : '#f7f2e4', 0); E(c, 40, -4, 2.4, 2.4, INK); c.restore(); });
      rep(c, 1, 190, i => { const r = rnd(i * 5), h = 60 + r * 40; P(c, `M${-20},180 C-30,${180 - h} 30,${160 - h} 90,${176 - h} C150,${180 - h} 170,150 160,180Z`, ['#6d7d78', '#7f8d84', '#5d6d6a'][i % 3 < 0 ? 0 : i % 3], 4); });
      R(c, a, 86, w, 16, '#3b2110', 4);
    }
  },
  snow: {
    n: '雪山', hill: 1, floor: ['#fbfaf4', '#dbe8ec', '#b9d0da'], line: 'rgba(80,120,140,.35)', wax: '#8fc7da', rough: '#c9b98a',
    bg(c, t) {
      sky(c, [['#4f93a8', .34], ['#77b0b9', .26], ['#a9cfcb', .22], ['#e3e6cf', .3]]);
      world(c, .05); c.save(); c.translate(V.cx * 5, -640); E(c, 120, -240, 70, 70, '#f6d98a', 0); c.restore();
      world(c, .1); rep(c, .1, 900, i => { c.save(); c.translate(100, 260); poly(c, [-620, 0, -300, -520, -200, -440, 20, -900, 210, -560, 300, -620, 640, 0], '#5f8a9d', 5); poly(c, [20, -900, 210, -560, 130, -600, 70, -500, 20, -580, -50, -480, -110, -628], '#fbfaf4', 4); poly(c, [-300, -520, -200, -440, -240, -400, -300, -440, -350, -430], '#fbfaf4', 4); c.fillStyle = tone(c, 'rgba(30,60,80,.45)', .22); poly(c, [20, -900, 640, 0, 160, 0, 90, -420], c.fillStyle); c.restore(); }, 900);
      world(c, .25); rep(c, .25, 420, i => { c.save(); c.translate(0, 120); P(c, 'M-300,300 C-200,-120 0,-240 120,-150 C240,-80 280,0 300,300Z', '#cfe0e2', 4); for (let j = 0; j < 4; j++) { c.save(); c.translate(-120 + j * 90, -60 - rnd(i * 4 + j) * 60); pine(c, .55, 1); c.restore(); } c.restore(); }, 420);
      /* リフト */
      world(c, .7); const a = xl(.7), w = xr(.7) - a, ly = yTop(.7) + 330; L(c, [a, ly, a + w, ly], 5);
      rep(c, .7, 520, i => { c.save(); c.translate((t * 40) % 520, ly); L(c, [0, 0, 0, 90], 5); R(c, -44, 150, 88, 14, RED, 3.4); L(c, [0, 90, -44, 90, -44, 156], 4); L(c, [0, 90, 44, 90, 44, 156], 4); c.translate(0, 196); extra(c, i + 60, t, 1, 1); c.restore(); }, 700);
    },
    deco(c, t, h) { rep(c, 1, 330, i => { const x = i * 330; if (rnd(i * 7) < .3) return; c.save(); c.translate(0, -h(x / 100) * 100 - 16); pine(c, 1.5 + rnd(i) * 1.1, 1); c.restore(); }, 300); rep(c, 1, 1250, i => { c.save(); c.translate(600, -h(i * 12.5 + 6) * 100 - 14); c.scale(1.18, 1.18); extra(c, i + 70, t, shocked(i, 1250)); c.restore(); }); },
  },
  airport: {
    n: '国際空港', floor: ['#565458', '#48464c', '#3a383f'], line: 'rgba(0,0,0,.25)', wax: '#8fb3c4', rough: '#8a7a4a', runway: 1,
    bg(c, t) {
      sky(c, [['#a8402f', .3], ['#c95f38', .2], ['#e08a45', .2], ['#efb45e', .16], ['#f6d58a', .2]]);
      world(c, .04); E(c, V.cx * 4 + 60, -260, 230, 230, '#f7e6b0', 0);
      world(c, .1); rep(c, .1, 620, i => cloud(c, 0, -760 - rnd(i) * 460, 1.1 + rnd(i * 3) * .8, '#f6cf92'));
      /* 飛ぶ機体 */ world(c, .35); rep(c, .35, 1700, i => { c.save(); c.translate(t * 60 % 1700, -940 - rnd(i) * 260); c.rotate(-.14); plane(c, .8, i); c.restore(); }, 1900);
      world(c, .3); const a = xl(.3), w = xr(.3) - a; R(c, a, -130, w, 180, '#7a4a44', 4);
      rep(c, .3, 760, i => { R(c, 40, -250, 420, 260, '#8d5a4e', 4.4); for (let j = 0; j < 7; j++) R(c, 56 + j * 57, -220, 44, 60, '#f7d98e', 3); R(c, 40, -140, 420, 16, '#5f3a38', 3); R(c, 570, -470, 44, 470, '#9b6657', 4); poly(c, [530, -470, 654, -470, 676, -560, 508, -560], '#f7d98e', 4.4); L(c, [560, -470, 550, -560], 3); L(c, [624, -470, 634, -560], 3); L(c, [592, -470, 592, -560], 3); R(c, 498, -580, 188, 22, '#5f3a38', 4); L(c, [592, -580, 592, -660], 5); E(c, 592, -664, 8, 8, RED, 3); });
      world(c, .62); const a2 = xl(.62), w2 = xr(.62) - a2; R(c, a2, -46, w2, 90, '#6a5a58', 3); rep(c, .62, 1500, i => { c.save(); c.translate(600, -150); plane(c, 2, i + 1, 1); c.restore(); }, 900);
      world(c, 1); rep(c, 1, 820, i => { c.save(); c.translate(200, -16); c.scale(1.18, 1.18); extra(c, i + 90, t, shocked(i, 820)); c.restore(); R(c, 500, -58, 130, 40, '#e0ab2f', 3.6); E(c, 524, -16, 14, 14, INK); E(c, 606, -16, 14, 14, INK); R(c, 510, -104, 50, 46, '#2f6b72', 3); R(c, 566, -92, 52, 34, RED, 3); });
    }
  },
  moon: {
    n: '月面', hill: 1, g: .42, floor: ['#d3c7a4', '#b5a67f', '#94865f'], line: 'rgba(70,55,30,.3)', wax: '#a7cfd0', rough: '#8a6a4a',
    bg(c, t) {
      sky(c, [['#17162a', .5], ['#211f3a', .3], ['#2f2b4c', .3]]); screen(c);
      for (let i = 0; i < 90; i++) { const x = (rnd(i) * V.W * 1.2 - V.cx * (1 + rnd(i * 5) * 3)) % V.W, r = .7 + rnd(i * 9) * 1.5; c.fillStyle = i % 7 ? '#f3e6c8' : '#e0ab2f'; c.fillRect((x + V.W) % V.W, rnd(i * 3) * V.gy, r * 1.4, r * 1.4); }
      world(c, .04); c.save(); c.translate(V.cx * 4 + 90, -780); E(c, 0, 0, 190, 190, '#3f7f98', 6); c.save(); c.beginPath(); c.arc(0, 0, 187, 0, 7); c.clip(); P(c, 'M-180,-90 C-120,-160 -40,-150 -20,-100 C-40,-60 -90,-70 -100,-20 C-150,-10 -190,-40 -180,-90Z M20,-40 C80,-80 150,-60 160,0 C140,60 90,50 70,110 C30,90 40,30 20,-40Z M-80,60 C-40,40 0,80 -20,120 C-60,140 -100,110 -80,60Z', '#7fa35c', 4); P(c, 'M-160,20 C-100,0 -60,30 -10,14 M40,-120 C80,-130 120,-110 150,-90 M-60,160 C0,140 60,160 100,140', 0, 12, '#f3efe0'); c.fillStyle = tone(c, 'rgba(8,8,30,.75)', .3); c.beginPath(); c.arc(70, 40, 230, 0, 7); c.arc(-40, -30, 210, 0, 7, true); c.fill(); c.restore(); c.restore();
      world(c, .22); rep(c, .22, 700, i => { P(c, 'M-400,300 C-300,-60 -200,-200 -80,-190 L-40,-160 L30,-170 L70,-210 C180,-220 300,-60 400,300Z', '#6f6a7a', 5); c.fillStyle = tone(c, 'rgba(20,15,40,.6)', .26); c.fill(pth('M70,-210 C180,-220 300,-60 400,300 L120,300 C160,100 120,-60 70,-210Z')); }, 500);
      world(c, .5); rep(c, .5, 1100, i => { c.save(); c.translate(300 + Math.sin(t * .8 + i) * 80, -640 - rnd(i) * 260 + Math.sin(t * 2 + i) * 16); c.rotate(Math.sin(t + i) * .12); P(c, 'M-44,-20 C-44,-74 44,-74 44,-20Z', '#a7cfd0', 4); E(c, 0, -34, 15, 13, '#8fb58a', 3); E(c, -5, -36, 2.4, 3, INK); E(c, 6, -36, 2.4, 3, INK); P(c, 'M-110,-4 C-80,-34 80,-34 110,-4 C80,24 -80,24 -110,-4Z', '#a34a5e', 4.4); for (let j = -2; j <= 2; j++) E(c, j * 36, 0, 8, 7, '#e0ab2f', 3); c.restore(); }, 400);
    },
    deco(c, t, h) { rep(c, 1, 900, i => { const k = ((i % 3) + 3) % 3, y = -h(i * 9 + 3) * 100 - 14; c.save(); c.translate(300, y); if (k === 0) { L(c, [0, 0, 0, -210], 6); P(c, 'M0,-210 L120,-206 L116,-140 L0,-138Z', PAPER, 4); c.fillStyle = INK; c.font = '34px Yuji'; c.textAlign = 'center'; c.fillText('詫状', 58, -162); } else if (k === 1) { for (const q of [-40, 40]) { c.save(); c.translate(q, 0); alien(c, t + q, shocked(i, 900)); c.restore(); } } else P(c, 'M-90,6 C-70,-70 -20,-90 20,-70 C70,-60 90,-20 96,6Z', '#a59a7a', 4); c.restore(); }, 400); }
  }
};
function alien(c, t, sh) { c.translate(0, sh ? -Math.abs(Math.sin(t * 9)) * 14 : 0); P(c, 'M-18,0 L-22,-60 C-10,-74 10,-74 22,-60 L18,0Z', '#7d3f6a', 3.2); P(c, 'M-30,-92 C-34,-126 34,-126 30,-92 C28,-74 12,-62 0,-62 C-12,-62 -28,-74 -30,-92Z', '#8fb58a', 3.4); E(c, -11, -92, 7, sh ? 9 : 6, '#fff', 2.4); E(c, 11, -92, 7, sh ? 9 : 6, '#fff', 2.4); E(c, -11, -92, 2, 2, INK); E(c, 11, -92, 2, 2, INK); L(c, [0, -116, 0, -134], 3.4); E(c, 0, -137, 5, 5, RED, 2.4); if (sh) E(c, 0, -73, 5, 5, '#6d1f1a', 2); }
function plane(c, s, i, big) { c.save(); c.scale(s, s); P(c, 'M150,-14 L214,-92 L240,-92 L222,-8Z', RED, 4 / Math.sqrt(s)); P(c, 'M-230,14 C-214,-24 -150,-36 -80,-36 L190,-30 C226,-26 238,-12 232,0 C180,30 40,40 -120,38 C-190,38 -230,30 -230,14Z', '#fbf3dc', 4 / Math.sqrt(s)); P(c, 'M-226,18 C-120,30 60,26 230,2 C180,30 40,40 -120,38 C-190,38 -226,30 -226,18Z', '#c98a4a', 0); P(c, 'M-206,-8 L-178,-22 L-166,-8Z', '#2f4a6d', 2.6); for (let j = 0; j < 12; j++) R(c, -140 + j * 24, -14, 11, 13, '#2f4a6d', 1.8); P(c, 'M-10,12 L60,10 L130,92 L96,94Z', '#d9c59a', 4 / Math.sqrt(s)); E(c, 40, 52, 30, 13, '#a34a3a', 3); if (big) { for (const x of [-150, 40, 74]) { L(c, [x, 36, x, 58], 5); E(c, x, 64, 11, 11, INK); } } c.restore(); }

/* ===== 床・仕掛け ===== */
const BANDS = [[-26, 34], [34, 120], [120, 5000]];
function drawGround(c, T, C, t) {
  world(c, 1); const a = xl(1) - 40, b = xr(1) + 40, bot = T.cut || Math.max(yBot(1) + 60, 200), cxu = V.cx * 100;
  const pts = []; if (T.hill) { for (let x = a; x < b; x += 40) pts.push(x); for (const p of C.h || []) if (p[0] * 100 > a && p[0] * 100 < b) { pts.push(p[0] * 100 - .1, p[0] * 100 + .1); } pts.sort((p, q) => p - q); } else pts.push(a, b);
  const Y = x => T.hill ? -C.height(x / 100) * 100 : 0;
  const top = off => { c.beginPath(); pts.forEach((x, i) => i ? c.lineTo(x, Y(x) + off) : c.moveTo(x, Y(x) + off)); c.lineTo(b, bot + 3000 * (T.cut ? 0 : 1)); c.lineTo(a, bot + 3000 * (T.cut ? 0 : 1)); c.closePath(); };
  top(-26); c.fillStyle = T.floor[0]; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  if (!T.cut || T.cut > 40) { top(40); c.fillStyle = T.floor[1]; c.fill(); }
  if (!T.cut) { top(190); c.fillStyle = T.floor[2]; c.fill(); top(120); c.fillStyle = tone(c, 'rgba(20,12,5,.35)', .2); c.fill(); }
  /* 奥行きの線 */
  c.lineWidth = 2.6; c.strokeStyle = T.line; const sp = T.runway ? 600 : T.boards ? 150 : 200, F = (bot + 26) / 420; c.beginPath();
  if (!T.hill) for (let i = Math.floor((a - 900) / sp); i * sp < b + 900; i++) { const x = i * sp; c.moveTo(x, -24); c.lineTo(x + (x - cxu) * F, bot); } c.stroke();
  if (T.boards) for (const y of [-8, 14, 40, 66]) L(c, [a, y, b, y], 2, T.line);
  if (T.runway) { L(c, [a, 58, b, 58], 9, '#f3e6c8'); rep(c, 1, 500, i => { const s = (x, y) => x + (i * 500 + x - cxu) * y / 700; poly(c, [s(0, 200), 200, s(260, 200), 200, s(260, 250), 250, s(0, 250), 250], '#f3e6c8', 3); }, 1500); }
  if (T.shine) { c.globalAlpha = .5; rep(c, 1, 340, i => { poly(c, [40, 0, 90, 0, 60, bot, -10, bot], '#fbf5e4'); }, 400); c.globalAlpha = 1; }
  if (T === THEMES.snow) rep(c, 1, 170, i => { const y = Y(i * 170); P(c, `M0,${Math.round(y + 60 + rnd(i) * 200)} q30,-14 60,0`, 0, 4, '#9fbccb'); });
  if (T === THEMES.moon) rep(c, 1, 420, i => { const y = Y(i * 420) + 90 + rnd(i) * 200; E(c, 0, y, 90, 24, '#94865f', 3.4); E(c, 0, y + 6, 76, 16, '#7a6d4a'); });
  /* 踏切台 */
  if (!T.hill && C.h) for (let i = 0; i < C.h.length - 2; i++) { const p = C.h[i], q = C.h[i + 1], x = p[0] * 100, x2 = q[0] * 100; if (q[1] > p[1]) { const y = -q[1] * 100; poly(c, [x, -26, x2, y - 22, x2, y + 14, x, 14], '#e0ab2f', 4); poly(c, [x, 14, x2, y + 14, x2, 14], '#a9733a', 4); for (let k = .2; k < 1; k += .22) { const xx = x + (x2 - x) * k, yy = y * k; poly(c, [xx, yy - 20, xx + 26, yy - 24, xx + 26, yy + 8, xx, yy + 12], RED, 2.4); } } }
}
function drawZones(c, T, C, t) {
  world(c, 1); const a = xl(1), b = xr(1), cxu = V.cx * 100;
  for (const [k, x0, x1] of C.z) {
    const X0 = x0 * 100, X1 = x1 * 100; if (X1 < a - 60 || X0 > b + 60) continue;
    const n = T.hill ? Math.max(1, Math.ceil((X1 - X0) / 60)) : 1, up = [], dn = [];
    for (let i = 0; i <= n; i++) { const x = X0 + (X1 - X0) * i / n, y = -C.gh(x / 100) * 100; up.push(x, y - 20); dn.unshift(x + (T.hill ? 0 : (x - cxu) * .07), y + 30); }
    const d2 = []; for (let i = 0; i < dn.length; i += 2) d2.push(dn[i], dn[i + 1]);
    const col = k === 'wax' ? T.wax : k === 'rough' ? T.rough : k === 'fwd' ? '#3f6b72' : '#7a3f4a';
    poly(c, up.concat(d2), col, 3.4);
    c.save(); c.clip();
    for (let x = Math.max(X0, a - 100), xe = Math.min(X1, b + 100), st = 70, q = Math.floor(x / st) * st; q < xe + st; q += st) {
      const y = -C.gh(q / 100) * 100;
      if (k === 'wax') { L(c, [q, y + 24, q + 26, y - 14], 7, 'rgba(255,255,255,.75)'); L(c, [q + 20, y + 24, q + 40, y - 6], 3, 'rgba(255,255,255,.75)'); }
      else if (k === 'rough') { for (let j = 0; j < 7; j++) L(c, [q + j * 10, y + 16 - (j % 3) * 12, q + j * 10 + 3, y + 4 - (j % 3) * 12], 3, j % 2 ? 'rgba(0,0,0,.4)' : 'rgba(255,230,170,.55)'); }
      else { const s = k === 'fwd' ? 1 : -1, o = (t * 130 * s) % st; P2(c, q + o, y, s); }
    }
    c.restore();
    if (T.n !== '雪山' && k === 'wax') { sign(c, X0 - 34, '清掃中'); } if (k === 'rough' && !T.hill) sign(c, X0 - 34, T.boards ? '畳' : '絨毯'); if (k === 'fwd') sign(c, X0 - 34, '追い風'); if (k === 'back') sign(c, X0 - 34, '逆走');
  }
}
function P2(c, x, y, s) { poly(c, [x, y - 18, x + 18 * s, y - 18, x + 38 * s, y + 4, x + 18 * s, y + 28, x, y + 28, x + 20 * s, y + 4], '#e0ab2f', 2.4); }
function sign(c, x, tx) { L(c, [x, -24, x, -86], 4); R(c, x - 32, -118, 64, 34, '#e0ab2f', 3); c.fillStyle = INK; c.font = '18px Dela'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tx, x, -100); c.textBaseline = 'alphabetic'; }
const OBS = {
  office(c) { P(c, 'M-24,-66 L24,-66 L18,0 L-18,0Z', '#7f9a94', 3.4); P(c, 'M-14,-60 L-11,-6 M0,-60 L0,-6 M14,-60 L11,-6', 0, 2.4); P(c, 'M-26,-66 C-20,-84 -6,-76 -2,-86 C8,-82 20,-84 26,-66Z', PAPER, 3); },
  lobby(c) { P(c, 'M-14,0 C-34,-20 -30,-46 -12,-56 L-16,-74 L16,-74 L12,-56 C30,-46 34,-20 14,0Z', '#2f6b72', 3.6); P(c, 'M-24,-30 C-10,-22 10,-22 24,-30', 0, 5, '#f3e6c8'); for (const [x, y] of [[-14, -92], [6, -100], [20, -86]]) { L(c, [0, -74, x, y], 2.6, '#3f6b46'); E(c, x, y, 10, 10, RED, 3); } },
  ryotei(c) { R(c, -30, -14, 60, 14, '#2a1a12', 3); R(c, -24, -40, 48, 26, '#8d2f26', 3.4); R(c, -30, -48, 60, 10, '#a83a2e', 3); E(c, -10, -58, 13, 9, '#fbfaf2', 2.8); E(c, 13, -57, 10, 8, '#e0ab2f', 2.8); },
  snow(c) { E(c, 0, -26, 30, 27, '#fbfaf4', 3.6); E(c, 0, -68, 21, 20, '#fbfaf4', 3.6); E(c, -7, -72, 2.6, 2.6, INK); E(c, 6, -72, 2.6, 2.6, INK); P(c, 'M0,-68 L-22,-63 L0,-61Z', '#d9762e', 2.4); P(c, 'M-20,-84 L20,-84 L15,-104 L-13,-104Z', RED, 3); },
  airport(c) { R(c, -28, -62, 56, 56, '#8a5a36', 3.6); L(c, [-14, -62, -14, -6], 3); L(c, [14, -62, 14, -6], 3); P(c, 'M-11,-62 L-11,-78 L11,-78 L11,-62', 0, 4); E(c, 0, -36, 9, 9, '#e0ab2f', 2.4); E(c, -18, -4, 5, 5, INK); E(c, 18, -4, 5, 5, INK); },
  moon(c) { P(c, 'M-34,0 C-40,-30 -20,-62 4,-60 C30,-56 40,-26 32,0Z', '#8f8468', 3.8); E(c, -8, -30, 9, 7, '#7a6d4a', 2.4); E(c, 14, -18, 6, 5, '#7a6d4a', 2.4); }
};
function banana(c) { P(c, 'M-4,-24 C-16,-14 -26,-8 -30,0 C-20,2 -10,-4 -4,-10 C-4,-4 0,2 6,2 C10,-4 6,-10 6,-12 C14,-6 22,0 30,-2 C26,-10 14,-16 5,-24Z', '#e9bd3a', 3.2); P(c, 'M-4,-24 L-2,-32 L4,-32 L5,-24Z', '#7a5a22', 2.6); }

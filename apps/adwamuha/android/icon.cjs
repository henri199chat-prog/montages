// Draws the app icon in chalk: a circle that never stops (keeping at it) around a tick. node icon.cjs
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const page = `(kind, N) => {
  const rng = s => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const C = (n = 432) => { const c = document.createElement('canvas'); c.width = c.height = n; return [c, c.getContext('2d')]; };
  const back = () => { const [c, g] = C(), r = rng(21); let a = g.createRadialGradient(150, 120, 0, 216, 216, 330); a.addColorStop(0, '#3a6a59'); a.addColorStop(1, '#1f4035'); g.fillStyle = a; g.fillRect(0, 0, 432, 432); g.strokeStyle = '#fff'; g.lineCap = 'round';
    for (let i = 0; i < 16; i++) { g.globalAlpha = .025 + r() * .03; g.lineWidth = 40 + r() * 50; const x = r() * 432, y = r() * 432; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 90, y - 40, x + 190, y - 30); g.stroke(); } return c; };
  const front = mono => { const [c, g] = C(), r = rng(5), j = a => (r() - .5) * a; g.lineCap = g.lineJoin = 'round';
    const line = (P, w, col) => { for (let k = 0; k < 7; k++) { g.strokeStyle = col; g.globalAlpha = k ? .5 : 1; g.lineWidth = k ? w * .35 : w * .8; const ox = k ? j(w * .7) : 0, oy = k ? j(w * .7) : 0; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x + ox + j(1.6), y + oy + j(1.6)) : g.moveTo(x + ox, y + oy)); g.stroke(); } g.globalAlpha = 1; };
    const R = 112, A = -.42, B = A + Math.PI * 2 - 1.12, ring = []; for (let i = 0; i <= 90; i++) { const a = A + (B - A) * i / 90; ring.push([216 + Math.cos(a) * (R + Math.sin(a * 3) * 2.5), 216 + Math.sin(a) * R]); }
    const W = mono ? '#fff' : '#f6f3e7', Ye = mono ? '#fff' : '#ffdd6b'; line(ring, 19, W); const [ex, ey] = ring[90]; line([[ex - 40, ey - 9], [ex + 3, ey + 1], [ex - 9, ey + 43]], 19, W);
    const q = (p0, p1, p2, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * p0[k] + 2 * u * t * p1[k] + t * t * p2[k]); }); line([...q([158, 216], [184, 232], [203, 268]), ...q([203, 268], [232, 196], [304, 122])], 31, Ye);
    if (!mono) { g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 15000; i++) { g.globalAlpha = .3 + r() * .6; const s = .6 + r() * r() * 2.1; g.fillRect(r() * 432, r() * 432, s * 1.5, s); } } return c; };
  if (kind === 'back') return back().toDataURL(); if (kind === 'front') return front().toDataURL(); if (kind === 'mono') return front(true).toDataURL();
  const [c, g] = C(N), m = N * .04, s = (N - 2 * m) * 108 / 72; g.beginPath(); g.roundRect(m, m, N - 2 * m, N - 2 * m, N * .22); g.clip(); g.imageSmoothingQuality = 'high'; for (const x of [back(), front()]) g.drawImage(x, N / 2 - s / 2, N / 2 - s / 2, s, s); return c.toDataURL(); }`;
(async () => { const b = await chromium.launch(), p = await b.newPage(), put = async (f, k, n) => fs.writeFileSync(path.join(__dirname, f), Buffer.from((await p.evaluate(`(${page})('${k}',${n || 0})`)).split(',')[1], 'base64'));
  await put('res/drawable-nodpi/icon_back.png', 'back'); await put('res/drawable-nodpi/icon_front.png', 'front'); await put('res/drawable-nodpi/icon_mono.png', 'mono'); await put('res/mipmap-xxxhdpi/icon.png', 'flat', 192); await put('icon-512.png', 'flat', 512); await b.close(); })();

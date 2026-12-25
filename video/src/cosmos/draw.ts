// Code-drawn space and object illustrations (Canvas 2D, deterministic, no generated media).
export const W = 1080, H = 1920;
export type Ctx = CanvasRenderingContext2D;
export type Assets = { earth: ImageData[]; clouds: ImageData[]; galaxy: HTMLImageElement; sprites: HTMLImageElement; ball: Ball; stars: Float32Array };

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const io = (x: number) => { const t = clamp01(x); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const outC = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const outBack = (x: number) => { const t = clamp01(x), c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
/** exponential zoom: constant perceived speed */
export const zoomMix = (a: number, b: number, t: number) => a * Math.pow(b / a, t);

export const rng = (s: number) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const P = new Float32Array(4096); { const r = rng(9); for (let i = 0; i < 4096; i++) P[i] = r(); }
const h3 = (x: number, y: number, z: number) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return P[h & 4095]; };
const S = (t: number) => t * t * (3 - 2 * t);
const n3 = (x: number, y: number, z: number) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = S(x - X), v = S(y - Y), w = S(z - Z);
  return mix(mix(mix(h3(X, Y, Z), h3(X + 1, Y, Z), u), mix(h3(X, Y + 1, Z), h3(X + 1, Y + 1, Z), u), v), mix(mix(h3(X, Y, Z + 1), h3(X + 1, Y, Z + 1), u), mix(h3(X, Y + 1, Z + 1), h3(X + 1, Y + 1, Z + 1), u), v), w); };

/* ---------- universe as a ball of galaxies laid on filaments ---------- */
export type Ball = { n: number; xyz: Float32Array; rgb: Float32Array; kind: Uint8Array };
export const makeBall = (n: number): Ball => {
  const r = rng(77), xyz = new Float32Array(n * 3), rgb = new Float32Array(n * 3), kind = new Uint8Array(n); let i = 0;
  while (i < n) {
    const x = r() * 2 - 1, y = r() * 2 - 1, z = r() * 2 - 1; if (x * x + y * y + z * z > 1) continue;
    const f = 5.2, a = 1 - Math.abs(2 * n3(x * f + 9, y * f + 9, z * f + 9) - 1) * 2.1, b = 1 - Math.abs(2 * n3(x * f + 40, y * f + 70, z * f + 20) - 1) * 2.1;
    const d = Math.max(0, a) * Math.max(0, b); if (r() > Math.pow(d, 2.6) * 2.2 + 0.012) continue;
    const k = S(clamp01((d - 0.52) / 0.4)); xyz.set([x, y, z], i * 3); rgb.set([mix(0.3, 1, k), mix(0.42, 0.78, k), mix(1, 0.48, k)], i * 3); kind[i] = (r() * 12) | 0; i++;
  }
  return { n, xyz, rgb, kind };
};
export const makeStars = () => { const r = rng(5), s = new Float32Array(420 * 4); for (let i = 0; i < 420; i++) s.set([r() * 2 - 1, r() * 2 - 1, Math.pow(r(), 5), r()], i * 4); return s; };

let buf: { c: HTMLCanvasElement; x: Ctx; q: HTMLCanvasElement; qx: Ctx; f: Float32Array } | null = null;
const getBuf = () => { if (!buf) { const c = document.createElement("canvas"); c.width = W; c.height = H; const q = document.createElement("canvas"); q.width = W / 4; q.height = H / 4;
  buf = { c, x: c.getContext("2d", { willReadFrequently: true })!, q, qx: q.getContext("2d")!, f: new Float32Array(W * H * 3) }; } return buf; };

/** cam: distance of the camera from the ball centre (ball radius = 1). focal chosen so that at cam distance D the ball has radius R px when `fit` is given. */
export const drawBall = (g: Ctx, A: Assets, o: { cx: number; cy: number; focal: number; cam: number; rot: number; gain: number; near?: number }) => {
  const { cx, cy, focal, cam, rot, gain, near = 0 } = o; const b = getBuf(), f = b.f; f.fill(0); const { n, xyz, rgb, kind } = A.ball;
  const cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(0.35), st = Math.sin(0.35); const spr: [number, number, number, number, number][] = [];
  for (let i = 0; i < n; i++) { const x0 = xyz[i * 3], y0 = xyz[i * 3 + 1], z0 = xyz[i * 3 + 2]; const x = x0 * cr + z0 * sr, z1 = -x0 * sr + z0 * cr, y = y0 * ct - z1 * st, z = y0 * st + z1 * ct;
    const d = z + cam; if (d < 0.02) continue; const X = cx + (x / d) * focal, Y = cy + (y / d) * focal; if (X < -60 || Y < -60 || X > W + 60 || Y > H + 60) continue;
    const size = (focal * 0.0085) / d; if (near > 0 && size > 13 && i % 9 === 0) spr.push([X, Y, Math.min(150, size * 1.5), kind[i], clamp01((size - 13) / 10) * clamp01((d - 0.03) / 0.07)]);
    const ix = X | 0, iy = Y | 0; if (X < 0 || Y < 0 || ix >= W - 1 || iy >= H - 1) continue; const a = gain * Math.min(1.3, 0.5 + size * 0.1) * Math.exp(-(d - Math.max(0, cam - 1)) * 1.7) * mix(6, 11, clamp01((cam - 0.3) / 0.9)), fx = X - ix, fy = Y - iy;
    for (let q = 0; q < 4; q++) { const dx = q & 1, dy = q >> 1, w = (dx ? fx : 1 - fx) * (dy ? fy : 1 - fy) * a, k = ((iy + dy) * W + ix + dx) * 3; f[k] += rgb[i * 3] * w; f[k + 1] += rgb[i * 3 + 1] * w; f[k + 2] += rgb[i * 3 + 2] * w; } }
  const im = b.x.createImageData(W, H), d = im.data; for (let i = 0, k = 0; i < W * H; i++, k += 3) { const m = Math.max(f[k], f[k + 1], f[k + 2]); if (m > 0) { d[i * 4] = 255 * (1 - Math.exp(-f[k])); d[i * 4 + 1] = 255 * (1 - Math.exp(-f[k + 1])); d[i * 4 + 2] = 255 * (1 - Math.exp(-f[k + 2])); } d[i * 4 + 3] = 255; }
  b.x.putImageData(im, 0, 0); g.save(); g.globalCompositeOperation = "lighter"; g.drawImage(b.c, 0, 0);
  b.qx.globalCompositeOperation = "copy"; b.qx.filter = "blur(3px)"; b.qx.drawImage(b.c, 0, 0, W / 4, H / 4); b.qx.filter = "none"; g.globalAlpha = 0.85; g.drawImage(b.q, 0, 0, W, H);
  g.globalAlpha = 1; for (const [X, Y, s, k, al] of spr) { g.globalAlpha = near * al * 0.9; g.drawImage(A.sprites, (k % 4) * 192, ((k / 4) | 0) * 192, 192, 192, X - s, Y - s, s * 2, s * 2); }
  g.restore();
};

/* ---------- background ---------- */
export const drawSky = (g: Ctx, A: Assets, top: string, bottom: string, zoom: number, streak: number, alpha: number) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const cols = ["#cfe0ff", "#ffffff", "#ffe9cf"]; g.lineCap = "round";
  for (let i = 0; i < A.stars.length; i += 4) { const m = A.stars[i + 2]; const depth = 0.4 + 0.6 * A.stars[i + 3]; let z = zoom * depth; z -= Math.floor(z); const k = Math.pow(2, 1.2 - z * 1.6);
    const x = W / 2 + A.stars[i] * W * 0.62 * k, y = H / 2 + A.stars[i + 1] * H * 0.62 * k; if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue;
    const fade = Math.min(1, z * 6, (1 - z) * 6); g.globalAlpha = alpha * fade * (0.22 + 0.75 * m); g.strokeStyle = g.fillStyle = cols[i % 3]; const s = 0.7 + m * 1.9;
    if (streak > 0.02) { g.lineWidth = s * 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x - W / 2) * streak * 0.16, y + (y - H / 2) * streak * 0.16); g.stroke(); } else { g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); } }
  g.globalAlpha = 1;
};

/* ---------- Earth ---------- */
const samp = (T: ImageData, u: number, v: number, o: number[]) => { const w = T.width, h = T.height, d = T.data; const x = u * w - 0.5, y = Math.min(h - 1.001, Math.max(0, v * h - 0.5)), X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y;
  const x0 = ((X % w) + w) % w, x1 = (x0 + 1) % w, r0 = Y * w, r1 = Math.min(h - 1, Y + 1) * w; for (let j = 0; j < 3; j++) o[j] = (d[(r0 + x0) * 4 + j] * (1 - a) + d[(r0 + x1) * 4 + j] * a) * (1 - b) + (d[(r1 + x0) * 4 + j] * (1 - a) + d[(r1 + x1) * 4 + j] * a) * b; };
const pick = (m: ImageData[], R: number) => { let k = m[0]; for (const t of m) if (t.width >= R * 5) k = t; return k; };
let ec: HTMLCanvasElement | null = null;
export const drawEarth = (g: Ctx, A: Assets, cx: number, cy: number, R: number, lon0: number, lat0: number, alpha = 1) => {
  if (alpha <= 0 || R < 0.4) return; const L = [-0.55, 0.47, 0.69];
  g.save(); g.globalAlpha = alpha;
  if (R < 7) { const q = g.createRadialGradient(cx, cy, 0, cx, cy, R * 3); q.addColorStop(0, "#d8ecff"); q.addColorStop(0.3, "#5aa2ff"); q.addColorStop(1, "rgba(60,130,255,0)"); g.fillStyle = q; g.beginPath(); g.arc(cx, cy, R * 3, 0, 7); g.fill(); g.restore(); return; }
  g.globalCompositeOperation = "lighter"; const gx = cx + L[0] * R * 0.07, gy = cy - L[1] * R * 0.07; const at = g.createRadialGradient(gx, gy, R * 0.94, gx, gy, R * 1.16); at.addColorStop(0, "rgba(70,150,255,.62)"); at.addColorStop(0.35, "rgba(50,120,255,.22)"); at.addColorStop(1, "rgba(30,90,255,0)"); g.fillStyle = at; g.beginPath(); g.arc(gx, gy, R * 1.17, 0, 7); g.fill(); g.globalCompositeOperation = "source-over";
  const x0 = Math.max(0, Math.floor(cx - R - 1)), x1 = Math.min(W, Math.ceil(cx + R + 1)), y0 = Math.max(0, Math.floor(cy - R - 1)), y1 = Math.min(H, Math.ceil(cy + R + 1)); if (x1 <= x0 || y1 <= y0) { g.restore(); return; }
  const w = x1 - x0, h = y1 - y0, im = new ImageData(w, h), d = im.data; const T = pick(A.earth, R), C = pick(A.clouds, R * 0.6), c = [0, 0, 0], k = [0, 0, 0], sh = [0, 0, 0]; const cl = Math.cos(lat0), sl = Math.sin(lat0); const cloudShift = lon0 * 0.12;
  const hz = L[2] + 1, hh = Math.hypot(L[0], L[1], hz);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = (x + x0 + 0.5 - cx) / R, Y = -(y + y0 + 0.5 - cy) / R, r2 = X * X + Y * Y; if (r2 >= 1) continue; const Z = Math.sqrt(1 - r2);
    const yy = Y * cl + Z * sl, zz = -Y * sl + Z * cl; const lat = Math.asin(yy), lon = Math.atan2(X, zz) + lon0; let u = lon / 6.283185307 + 0.5; u -= Math.floor(u); const v = 0.5 - lat / Math.PI; samp(T, u, v, c);
    let cu = u + cloudShift; cu -= Math.floor(cu); samp(C, cu, v, k); samp(C, cu + 0.004, Math.max(0, v - 0.004), sh);
    const nl = X * L[0] + Y * L[1] + Z * L[2], di = clamp01(nl * 1.25 + 0.05), sea = c[2] > c[0] * 1.7 ? 1 : 0, sp = sea * 62 * Math.pow(Math.max(0, (X * L[0] + Y * L[1] + Z * hz) / hh), 60), ca = (k[0] / 255) * 0.93, dk = 1 - (sh[0] / 255) * 0.35 * (1 - ca), fr = Math.pow(1 - Z, 2.6) * (di + 0.1), i = (y * w + x) * 4;
    for (let j = 0; j < 3; j++) d[i + j] = (mix((c[j] + sp) * dk, 250, ca)) * di + [70, 140, 240][j] * fr; d[i + 3] = 255 * Math.min(1, (1 - Math.sqrt(r2)) * R); }
  if (!ec) ec = document.createElement("canvas"); ec.width = w; ec.height = h; ec.getContext("2d")!.putImageData(im, 0, 0); g.drawImage(ec, x0, y0); g.restore();
};

/* ---------- galaxies ---------- */
export const drawGalaxy = (g: Ctx, A: Assets, cx: number, cy: number, R: number, tilt: number, spin: number, roll: number, alpha: number) => {
  if (alpha <= 0) return; g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha = alpha; g.translate(cx, cy); g.rotate(roll); const c = Math.cos(tilt);
  g.save(); g.scale(1, c); g.rotate(spin); const s = R * (800 / 770); g.beginPath(); g.arc(0, 0, s * 0.995, 0, 7); g.clip(); g.drawImage(A.galaxy, -s, -s, s * 2, s * 2); g.restore();
  // the bulge is a ball, so it does not flatten with the disc
  const b = R * 0.2; g.scale(1, mix(1, 0.72, Math.sin(tilt))); const q = g.createRadialGradient(0, 0, 0, 0, 0, b); q.addColorStop(0, "rgba(255,232,190,.75)"); q.addColorStop(0.4, "rgba(255,205,140,.28)"); q.addColorStop(1, "rgba(255,190,120,0)"); g.fillStyle = q; g.beginPath(); g.arc(0, 0, b, 0, 7); g.fill(); g.restore();
};
/** where the Sun sits (about halfway out from the centre) */
export const sunPos = (cx: number, cy: number, R: number, tilt: number, spin: number, roll: number) => { const a = 0.62 + spin, x = Math.cos(a) * 0.53 * R, y = Math.sin(a) * 0.53 * R * Math.cos(tilt); return [cx + x * Math.cos(roll) - y * Math.sin(roll), cy + x * Math.sin(roll) + y * Math.cos(roll)]; };
export const drawGiant = (g: Ctx, cx: number, cy: number, R: number, alpha: number) => { g.save(); g.globalAlpha = alpha; g.globalCompositeOperation = "screen"; g.translate(cx, cy); g.rotate(-0.12); g.scale(1, 0.72); const q = g.createRadialGradient(0, 0, 0, 0, 0, R);
  ([[0, "#fff6e2"], [0.05, "#ffe3ae"], [0.14, "#e8a960"], [0.32, "#8f5a2c"], [0.6, "#4a2c17"], [0.9, "#201208"], [1, "#000000"]] as [number, string][]).forEach(([a, c]) => q.addColorStop(a, c)); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore(); };

/* ---------- guides and lens ---------- */
export const YEL = "#ffc43d", CREAM = "#f3e7cf", RED = "#e8452c", NAVY = "#173543";
export const widthGuides = (g: Ctx, cx: number, R: number, y0: number, y1: number, p: number) => { if (p <= 0) return; g.save(); g.strokeStyle = YEL; g.lineWidth = 4; g.setLineDash([16, 14]); g.lineCap = "round"; g.globalAlpha = clamp01(p * 2); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * (R + 5), y0); g.lineTo(cx + s * (R + 5), mix(y0, y1, io(p))); g.stroke(); } g.restore(); };
export const drawLens = (g: Ctx, from: number[], cx: number, cy: number, R: number, p: number, inside: (g: Ctx) => void) => {
  if (p <= 0) return; const r = R * outBack(p), X = mix(from[0], cx, outC(p)), Y = mix(from[1], cy, outC(p)); const d = Math.hypot(X - from[0], Y - from[1]);
  if (d > r) { const a = Math.atan2(Y - from[1], X - from[0]), b = Math.acos(r / d), t1 = a + Math.PI - b, t2 = a + Math.PI + b; const q = g.createLinearGradient(from[0], from[1], X, Y); q.addColorStop(0, "rgba(255,196,61,.5)"); q.addColorStop(1, "rgba(255,196,61,.1)"); g.fillStyle = q; g.beginPath(); g.moveTo(from[0], from[1]); g.lineTo(X + Math.cos(t1) * r, Y + Math.sin(t1) * r); g.lineTo(X + Math.cos(t2) * r, Y + Math.sin(t2) * r); g.fill(); }
  g.save(); g.beginPath(); g.arc(X, Y, Math.max(0, r), 0, 7); g.fillStyle = CREAM; g.fill(); g.clip(); g.translate(X, Y); g.scale(r / R, r / R); inside(g); g.restore();
  g.strokeStyle = YEL; g.lineWidth = 9; g.beginPath(); g.arc(X, Y, Math.max(0, r), 0, 7); g.stroke(); g.fillStyle = YEL; g.beginPath(); g.arc(from[0], from[1], 8, 0, 7); g.fill();
};
const rr = (g: Ctx, x: number, y: number, w: number, h: number, r: number | number[]) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };

export const house = (g: Ctx) => { g.fillStyle = "#cfe3ea"; g.fillRect(-300, -300, 600, 600); g.fillStyle = "#fff"; for (const [x, y, s] of [[-130, -120, 1], [120, -150, 0.8]]) { g.beginPath(); g.arc(x, y, 26 * s, 0, 7); g.arc(x + 30 * s, y - 12 * s, 32 * s, 0, 7); g.arc(x + 64 * s, y, 24 * s, 0, 7); g.fill(); }
  g.fillStyle = "#7da453"; g.fillRect(-300, 92, 600, 300); g.fillStyle = "#6a9146"; g.beginPath(); g.ellipse(-150, 104, 160, 34, 0, 0, 7); g.fill();
  g.fillStyle = CREAM; g.fillRect(-92, -30, 184, 132); g.fillStyle = "#e0d0b0"; g.fillRect(40, -30, 52, 132); g.fillStyle = "#b83220"; g.fillRect(48, -108, 26, 52); g.fillStyle = RED; g.beginPath(); g.moveTo(-122, -24); g.lineTo(0, -118); g.lineTo(122, -24); g.closePath(); g.fill();
  g.fillStyle = NAVY; rr(g, -22, 30, 44, 72, [22, 22, 0, 0]); g.fillStyle = YEL; rr(g, -76, 0, 38, 38, 5); rr(g, 46, 0, 34, 38, 5); g.beginPath(); g.arc(12, 68, 3.5, 0, 7); g.fill(); };
export const sand = (g: Ctx) => { g.fillStyle = "#bcd6da"; g.fillRect(-300, -300, 600, 600); // fingertip
  g.save(); g.translate(20, 30); g.rotate(-0.24); g.fillStyle = "#c98f66"; rr(g, -110, 14, 460, 172, [92, 0, 0, 92]); g.fillStyle = "#dda57a"; rr(g, -110, 14, 460, 140, [78, 0, 0, 78]); g.strokeStyle = "rgba(150,92,58,.55)"; g.lineWidth = 4; for (const x of [150, 164]) { g.beginPath(); g.moveTo(x, 40); g.quadraticCurveTo(x + 12, 90, x, 150); g.stroke(); }
  g.fillStyle = "rgba(110,60,36,.3)"; g.beginPath(); g.ellipse(-22, 17, 26, 6, 0, 0, 7); g.fill(); g.translate(-24, -4); const pts = [[-20, 4], [-13, -15], [6, -21], [20, -8], [17, 11], [1, 18], [-15, 14]]; g.fillStyle = "#e9c98a"; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); g.fillStyle = "#fff1cf"; g.beginPath(); g.moveTo(-13, -15); g.lineTo(6, -21); g.lineTo(2, -4); g.lineTo(-10, -2); g.fill(); g.fillStyle = "#b98f50"; g.beginPath(); g.moveTo(2, -4); g.lineTo(20, -8); g.lineTo(17, 11); g.lineTo(1, 18); g.fill(); g.restore(); };
export const virus = (g: Ctx, A: Assets, t: number, p: number) => { g.fillStyle = "#1d3f3a"; g.fillRect(-300, -300, 600, 600); const r = rng(3); for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(120,200,170,${0.05 + r() * 0.08})`; g.beginPath(); g.arc(-240 + r() * 480 + Math.sin(t + i) * 8, -240 + r() * 480 + Math.cos(t * 0.8 + i) * 8, 10 + r() * 34, 0, 7); g.fill(); }
  g.save(); g.translate(-104, -14 + Math.sin(t * 1.7) * 5); g.rotate(t * 0.22); const R = 70; g.strokeStyle = "#8fbf4a"; g.lineCap = "round"; for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; g.lineWidth = 6; g.beginPath(); g.moveTo(Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9); g.lineTo(Math.cos(a) * (R + 13), Math.sin(a) * (R + 13)); g.stroke(); g.fillStyle = RED; g.beginPath(); g.arc(Math.cos(a) * (R + 17), Math.sin(a) * (R + 17), 9, 0, 7); g.fill(); }
  g.fillStyle = "#8fbf4a"; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.fillStyle = "#a9d763"; g.beginPath(); g.arc(-14, -16, R * 0.66, 0, 7); g.fill(); g.fillStyle = "#6f9b35"; for (const [a, q, s] of [[0.4, 0.55, 11], [2, 0.5, 15], [3.6, 0.6, 9], [5, 0.42, 12]]) { g.beginPath(); g.arc(Math.cos(a) * q * R, Math.sin(a) * q * R, s, 0, 7); g.fill(); } g.restore();
  return p; };
export const drawBus = (g: Ctx, x: number, y: number, w: number, wheel: number, bounce: number) => { const s = w / 410; g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(205, 158, 215, 10, 0, 0, 7); g.fill(); g.translate(0, bounce); g.fillStyle = RED; rr(g, 0, 0, 410, 128, [22, 30, 10, 10]); g.fillStyle = "#b83220"; g.fillRect(0, 92, 410, 12); g.fillStyle = "#ff7a5e"; g.fillRect(18, 5, 360, 5); g.fillStyle = NAVY; for (let i = 0; i < 5; i++) rr(g, 20 + i * 62, 20, 52, 50, 6); rr(g, 336, 20, 60, 62, [6, 20, 6, 6]); g.fillStyle = "rgba(255,255,255,.16)"; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(30 + i * 62, 70); g.lineTo(50 + i * 62, 20); g.lineTo(62 + i * 62, 20); g.lineTo(42 + i * 62, 70); g.fill(); } g.fillStyle = "#ffe9a8"; rr(g, 398, 98, 12, 16, 4); g.translate(0, -bounce);
  for (const k of [84, 322]) { g.fillStyle = "#1b1b1d"; g.beginPath(); g.arc(k, 128, 32, 0, 7); g.fill(); g.fillStyle = "#c9c4ba"; g.beginPath(); g.arc(k, 128, 14, 0, 7); g.fill(); g.strokeStyle = "#8d887e"; g.lineWidth = 4; for (let q = 0; q < 3; q++) { const a = wheel + (q * Math.PI) / 3; g.beginPath(); g.moveTo(k - Math.cos(a) * 13, 128 - Math.sin(a) * 13); g.lineTo(k + Math.cos(a) * 13, 128 + Math.sin(a) * 13); g.stroke(); } } g.restore(); };
export const road = (g: Ctx, scroll: number) => { g.fillStyle = "#0b1a26"; g.fillRect(-300, -300, 600, 290); g.fillStyle = CREAM; g.fillRect(-300, -14, 600, 200); g.fillStyle = "#d9c6a0"; g.fillRect(-300, 112, 600, 200); g.fillStyle = "#5b5a58"; g.fillRect(-300, 132, 600, 76); g.fillStyle = CREAM; for (let i = -4; i < 6; i++) g.fillRect(i * 100 - (((scroll % 100) + 100) % 100), 167, 56, 7); };
export const atom = (g: Ctx, t: number, p: number) => { g.fillStyle = "#17233f"; g.fillRect(-300, -300, 600, 600); for (let k = 0; k < 3; k++) { g.save(); g.rotate((k * Math.PI) / 3 + 0.3); g.strokeStyle = "rgba(150,190,255,.75)"; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, 168, 62, 0, 0, 7); g.stroke(); const a = t * (3 + k * 0.6) + k * 2; const q = g.createRadialGradient(Math.cos(a) * 168, Math.sin(a) * 62, 0, Math.cos(a) * 168, Math.sin(a) * 62, 20); q.addColorStop(0, "#fff"); q.addColorStop(0.35, "#7fb4ff"); q.addColorStop(1, "rgba(127,180,255,0)"); g.fillStyle = q; g.beginPath(); g.arc(Math.cos(a) * 168, Math.sin(a) * 62, 20, 0, 7); g.fill(); g.restore(); }
  for (const [x, y, c] of [[-10, -8, RED], [11, -7, "#f0b27a"], [0, 10, RED], [-13, 9, "#f0b27a"], [13, 11, RED]] as [number, number, string][]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.arc(x - 4, y - 4, 4, 0, 7); g.fill(); }
  void p; };
export const stamp = (g: Ctx, ok: boolean, p: number) => { if (p <= 0) return; const s = mix(1.7, 1, outC(p)); g.save(); g.scale(s, s); g.globalAlpha = clamp01(p * 3); g.lineCap = g.lineJoin = "round"; for (const [c, w] of [["#fff", 46], [ok ? "#2f9e5b" : RED, 28]] as [string, number][]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); if (ok) { g.moveTo(-62, 4); g.lineTo(-18, 50); g.lineTo(70, -52); } else { g.moveTo(-88, -88); g.lineTo(88, 88); g.moveTo(88, -88); g.lineTo(-88, 88); } g.stroke(); } g.restore(); };

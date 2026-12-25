// «لو كان بحجم الأرض» — everything on screen is drawn by code. Beat sheet: timeline.json
//  A 0-3.4 Earth looks huge, camera leaves   B galaxy + 74 trillion Earths    C galaxy shrunk to Earth width
//  D guess the real Earth: house x, sand x, virus v   E IC 1101 = 17 Milky Ways   F field of galaxies -> visible universe
//  G universe shrunk to Earth width   H Milky Way = a 14 m bus, Earth < atom   I almost empty screen: nobody knows
// Numbers: Milky Way 100,000 ly, Earth 12,742 km, visible universe 93 Gly, IC 1101 1.7 Mly.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Audio, cancelRender, continueRender, delayRender, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/fonts";
import T from "./timeline.json";
import { Assets, atom, clamp01, Ctx, drawBall, drawBus, drawEarth, drawGalaxy, drawGiant, drawLens, drawSky, H, house, io, makeBall, makeStars, mix, outBack, outC, road, sand, seg, stamp, sunPos, virus, W, widthGuides, YEL, zoomMix } from "./draw";

export const COSMOS_TOTAL = T.total;
loadFont({ family: "CosmosLalezar", url: staticFile("cosmos/Lalezar-Regular.woff2") });

const img = (f: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = staticFile(`cosmos/${f}`); });
const mips = (i: HTMLImageElement, sizes: number[]) => sizes.map((w) => { const c = document.createElement("canvas"); c.width = w; c.height = w / 2; const x = c.getContext("2d", { willReadFrequently: true })!; x.imageSmoothingQuality = "high"; x.drawImage(i, 0, 0, w, w / 2); return x.getImageData(0, 0, w, w / 2); });
let assets: Promise<Assets> | null = null;
const loadAssets = () => (assets ??= (async () => { const [e, c, galaxy, sprites] = await Promise.all(["earth.jpg", "clouds.jpg", "galaxy.jpg", "sprites.jpg"].map(img)); return { earth: mips(e, [4096, 2048, 1024, 512]), clouds: mips(c, [2048, 1024, 512]), galaxy, sprites, ball: makeBall(90000), stars: makeStars() }; })());

const lerpC = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t))).join(",")})`;
const UP = 730, LO = 1255, RM = 236; // matched pair: both 2*RM wide
const DY = 668, DR = 192, LY = 1165, LR = 245; // subject on top, lens below

// Earth drawn off-screen first, so it can be scaled and clipped with the lens
let le: HTMLCanvasElement | null = null;
const lensEarth = (g: Ctx, A: Assets, x: number, y: number, r: number, lon: number) => { if (!le) { le = document.createElement("canvas"); le.width = le.height = 400; } const q = le.getContext("2d")!; q.clearRect(0, 0, 400, 400); drawEarth(q, A, 200, 200, 160, lon, 0.34); const s = (r / 160) * 200; g.drawImage(le, x - s, y - s, s * 2, s * 2); };

const paint = (g: Ctx, A: Assets, t: number) => {
  // sky: deep space (dark) <-> comparison board (teal), then almost black at the end
  const teal = clamp01(seg(t, T.shrink1, T.shrink1 + 0.9) - seg(t, T.big, T.big + 0.7) + seg(t, T.shrink2, T.shrink2 + 0.9) - seg(t, T.leave, T.leave + 1.6));
  const end = seg(t, T.leave, T.dot); const dark = lerpC([4, 6, 14], [1, 2, 5], end), dark2 = lerpC([3, 5, 11], [1, 1, 3], end);
  const cTop = lerpC((dark.match(/\d+/g) || []).map(Number), [13, 43, 58], teal), cBot = lerpC((dark2.match(/\d+/g) || []).map(Number), [6, 16, 25], teal);
  const p1 = io(seg(t, T.pull1, T.galaxy)), p2 = io(seg(t, T.pull2, T.ball)), p3 = io(seg(t, T.leave, T.dot));
  const streak = Math.sin(Math.PI * seg(t, T.pull1, T.galaxy)) + 0.8 * Math.sin(Math.PI * seg(t, T.pull2, T.field + 1)) + 0.4 * Math.sin(Math.PI * seg(t, T.leave, T.dot));
  drawSky(g, A, cTop, cBot, t * 0.006 + p1 * 0.8 + p2 * 0.9 + p3 * 0.6, streak, mix(0.9, 0.35, end) * (1 - 0.8 * seg(t, T.field, T.ball) * (1 - seg(t, T.shrink2, T.shrink2 + 1))));

  /* ---- A/B: Earth -> galaxy ---- */
  if (t < T.big + 2.4) {
    // galaxy pose over time
    const a = io(seg(t, T.shrink1, T.match1)), b = io(seg(t, T.ask1, T.ask1 + 0.7)), c = io(seg(t, T.big, T.big + 0.8)), d = io(seg(t, T.row - 0.5, T.row));
    const spin = -t * 0.028; const tilt = mix(mix(1.0, 0, a), 1.02, c), roll = mix(mix(-0.3, 0, a), -0.12, c);
    const R0 = zoomMix(9000, 470, p1); let R = mix(mix(mix(R0, RM, a), DR, b), 360, c); let cy = mix(mix(mix(900, UP, a), DY, b), 900, c); let cx = 540; const rowR = 1000 / 17 / 2;
    if (d > 0) { R = zoomMix(R, rowR, d); cx = mix(540, 40 + rowR, d); cy = mix(cy, 905, d); }
    const [sx0, sy0] = sunPos(0, 0, R, tilt, spin, roll);
    // during the pull-back the camera is centred on the Sun, then recentres on the galaxy
    const rec = io(seg(t, T.pull1 + 0.5, T.galaxy + 0.25)); const gx = mix(540 - sx0, cx, rec), gy = mix(1000 - sy0, cy, rec);
    if (t > T.pull1 && t < T.row + 0.05) drawGalaxy(g, A, gx, gy, R, tilt, spin, roll, seg(t, T.pull1 + 0.35, T.galaxy) * (1 + 0));
    const [sx, sy] = sunPos(gx, gy, R, tilt, spin, roll);
    if (t < T.galaxy + 0.4) { const ER = zoomMix(455, 1.6, p1); drawEarth(g, A, t < T.pull1 ? 540 : sx, t < T.pull1 ? 1000 : sy, ER * (1 + 0.012 * t), 0.15 - t * 0.09, 0.34, 1 - seg(t, T.galaxy, T.galaxy + 0.4)); }
    // "we are here"
    const hp = seg(t, T.here, T.here + 0.45) * (1 - seg(t, T.shrink1, T.shrink1 + 0.3)); if (hp > 0) { const q = outBack(hp); g.save(); g.globalAlpha = clamp01(hp * 2); g.strokeStyle = "#fff"; g.lineWidth = 4; g.beginPath(); g.arc(sx, sy, 22 * q, 0, 7); g.stroke(); const pu = (t * 0.8) % 1; g.globalAlpha = hp * (1 - pu) * 0.7; g.beginPath(); g.arc(sx, sy, 22 + pu * 40, 0, 7); g.stroke(); g.globalAlpha = clamp01(hp * 2); g.fillStyle = YEL; g.beginPath(); g.arc(sx, sy, 6, 0, 7); g.fill(); if (t < T.count + 0.2) { g.globalAlpha *= 1 - seg(t, T.count - 0.1, T.count + 0.2); g.beginPath(); g.moveTo(sx, sy + 24); g.lineTo(sx, mix(sy + 24, 1262, outC(hp))); g.stroke(); } g.restore(); }
    // Earths lined up across the galaxy
    const lp = seg(t, T.count, T.countEnd), lo = seg(t, T.shrink1, T.shrink1 + 0.35); if (lp > 0 && lo < 1) { const n = 41; g.save(); for (let i = 0; i < n; i++) { const k = i / (n - 1), on = clamp01((lp * 1.08 - k) * 14); if (on <= 0) continue; const dd = (k * 2 - 1) * 455; const ex = gx + dd * Math.cos(roll), ey = gy + dd * Math.sin(roll); const r = 9 * outBack(on); g.globalAlpha = (1 - lo) * on; g.fillStyle = "#0d2f66"; g.beginPath(); g.arc(ex, ey, r + 2.5, 0, 7); g.fill(); g.fillStyle = "#4f9dff"; g.beginPath(); g.arc(ex, ey, r, 0, 7); g.fill(); g.fillStyle = "#7cc36a"; g.beginPath(); g.arc(ex - r * 0.2, ey - r * 0.1, r * 0.45, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.arc(ex - r * 0.35, ey - r * 0.5, r * 0.25, 0, 7); g.fill(); } g.restore(); }
    // C: same width as the Earth
    const m = seg(t, T.match1 - 0.55, T.match1 + 0.25), mo = io(seg(t, T.ask1, T.ask1 + 0.5)); if (m > 0 && mo < 1) { drawEarth(g, A, 540, mix(LO + 520, LO, outC(m)) + mo * 900, RM, 0.3 - t * 0.09, 0.34); widthGuides(g, 540, RM, UP - 30, LO + 30, seg(t, T.match1 + 0.1, T.match1 + 0.8) * (1 - seg(t, T.ask1 - 0.1, T.ask1 + 0.1))); }
    // D: guesses in the lens
    const lens = outC(seg(t, T.house - 0.35, T.house + 0.1)) * (1 - io(seg(t, T.big, T.big + 0.4))); if (lens > 0) drawLens(g, [sx, sy], 540, LY, LR, lens, (q) => {
      if (t < T.sand) { house(q); stamp(q, false, seg(t, T.houseX, T.houseX + 0.2)); } else if (t < T.virus) { const e = outC(seg(t, T.sand, T.sand + 0.25)); q.save(); q.scale(mix(1.5, 1, e), mix(1.5, 1, e)); sand(q); q.restore(); stamp(q, false, seg(t, T.sandX, T.sandX + 0.2)); }
      else { const e = outC(seg(t, T.virus, T.virus + 0.3)); q.save(); q.scale(mix(1.6, 1, e), mix(1.6, 1, e)); virus(q, A, t, 1); const ee = outBack(seg(t, T.virus + 0.35, T.virus + 0.75)); if (ee > 0) lensEarth(q, A, 104, -14 + Math.sin(t * 1.7) * 5, 78 * ee, 0.3 - t * 0.3); q.save(); q.translate(0, 142); q.scale(0.62, 0.62); stamp(q, true, seg(t, T.virusOk, T.virusOk + 0.2)); q.restore(); q.restore(); } });
  }
  /* ---- E: the giant ---- */
  if (t > T.big + 1.2 && t < T.field + 0.8) { const inn = outC(seg(t, T.row - 0.6, T.row + 0.2)), out = io(seg(t, T.pull2, T.field + 0.5)); const k = zoomMix(1, 0.01, out); if (inn > 0) { drawGiant(g, 540, mix(905, 960, out), 505 * mix(0.6, 1, inn) * k, inn * (1 - seg(t, T.field, T.field + 0.5)));
      const n = 17, rowR = 1000 / 17 / 2; for (let i = 0; i < n; i++) { const at = T.row + (i / (n - 1)) * (T.rowEnd - T.row), on = outBack(seg(t, at, at + 0.18)); if (on <= 0 && i > 0) continue; const x = 540 + (40 + rowR + i * 2 * rowR - 540) * k, y = mix(905, 960, out); const s = (i === 0 ? 1 : on) * rowR * k; if (t >= T.row) { drawGalaxy(g, A, x, y, s * 1.05, 0.25, i * 0.7 - t * 0.2, 0, 1 - out); drawGalaxy(g, A, x, y, s * 1.05, 0.25, i * 0.7 - t * 0.2, 0, 1 - out); } }
      const bp = seg(t, T.seventeen, T.seventeen + 0.4) * (1 - seg(t, T.pull2, T.pull2 + 0.2)); if (bp > 0) { g.strokeStyle = YEL; g.lineWidth = 6; g.lineCap = "round"; g.globalAlpha = bp; const h = 500 * outC(bp); g.beginPath(); g.moveTo(540 - h, 1262); g.lineTo(540 + h, 1262); g.moveTo(540 - h, 1242); g.lineTo(540 - h, 1282); g.moveTo(540 + h, 1242); g.lineTo(540 + h, 1282); g.stroke(); g.globalAlpha = 1; } } }
  /* ---- F..I: the visible universe ---- */
  if (t > T.pull2 + 0.3) {
    const a = io(seg(t, T.shrink2, T.match2)), b = io(seg(t, T.ask2 - 0.3, T.ask2 + 0.4)); const cam = t < T.shrink2 ? zoomMix(0.05, 3.4, io(seg(t, T.pull2 + 0.2, T.ball))) : 3.4; const f0 = 1180; const RB = (f: number) => f / Math.sqrt(3.4 * 3.4 - 1);
    const base = RB(f0); let R = mix(mix(base, RM, a), DR, b), cy = mix(mix(930, UP, a), DY, b); if (t > T.leave) { R = zoomMix(DR, 5, p3); cy = mix(DY, 960, p3); }
    const focal = (f0 * R) / base; const inA = seg(t, T.pull2 + 0.4, T.field + 0.5);
    if (R > 14) drawBall(g, A, { cx: 540, cy, focal, cam, rot: t * 0.1, gain: inA * mix(0.62, 0.5, a) * Math.min(1, Math.pow(R / base, 1.7)), near: inA * (1 - seg(t, T.ball - 1.5, T.ball)) });
    const halo = seg(t, T.ball - 1.2, T.ball); if (halo > 0) { g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = halo; const e = g.createRadialGradient(540, cy, R * 0.86, 540, cy, R * 1.1); e.addColorStop(0, "rgba(120,130,255,0)"); e.addColorStop(0.55, "rgba(150,165,255,.24)"); e.addColorStop(1, "rgba(90,100,255,0)"); g.fillStyle = e; g.beginPath(); g.arc(540, cy, R * 1.12, 0, 7); g.fill(); g.restore(); }
    if (p3 > 0.6) { const q = seg(p3, 0.6, 1), pu = 1 + 0.18 * Math.sin((t - T.dot) * 1.9); g.save(); g.globalCompositeOperation = "lighter"; const r = 40 * pu; const e = g.createRadialGradient(540, cy, 0, 540, cy, r); e.addColorStop(0, `rgba(255,250,235,${q})`); e.addColorStop(0.12, `rgba(190,190,255,${0.85 * q})`); e.addColorStop(0.4, `rgba(110,110,255,${0.2 * q})`); e.addColorStop(1, "rgba(80,80,255,0)"); g.fillStyle = e; g.beginPath(); g.arc(540, cy, r, 0, 7); g.fill(); g.restore(); }
    // 93 billion light-years ruler
    const rp = seg(t, T.ballLabel + 0.7, T.ballLabel + 1.2) * (1 - seg(t, T.shrink2 - 0.2, T.shrink2 + 0.1)); if (rp > 0) { g.save(); g.globalAlpha = rp; g.strokeStyle = YEL; g.lineWidth = 6; g.lineCap = "round"; const h = base * outC(rp); g.beginPath(); for (const s of [-1, 1]) { g.moveTo(540, 1345); g.lineTo(540 + s * h, 1345); g.moveTo(540 + s * h, 1325); g.lineTo(540 + s * h, 1365); } g.stroke(); g.restore(); }
    // G: same width as the Earth
    const m = seg(t, T.match2 - 0.55, T.match2 + 0.25), mo = io(seg(t, T.ask2 - 0.3, T.ask2 + 0.2)); if (m > 0 && mo < 1) { drawEarth(g, A, 540, mix(LO + 520, LO, outC(m)) + mo * 900, RM, 0.3 - t * 0.09, 0.34); widthGuides(g, 540, RM, UP - 30, LO + 30, seg(t, T.match2 + 0.1, T.match2 + 0.8) * (1 - seg(t, T.ask2 - 0.4, T.ask2 - 0.2))); }
    // H: bus and atom
    const lens = outC(seg(t, T.busIn - 0.4, T.busIn + 0.05)) * (1 - io(seg(t, T.leave - 0.1, T.leave + 0.35))); if (lens > 0) { const from = [540 + DR * 0.3, cy + DR * 0.18]; drawLens(g, from, 540, LY, LR, lens, (q) => {
        const zp = seg(t, T.atom - 0.35, T.atom + 0.1); if (zp < 1) { const e = io(zp), z = zoomMix(1, 14, e); q.save(); q.scale(z, z); q.translate(0, mix(0, 118, e)); const dr = outC(seg(t, T.busIn, T.busStop)), x = mix(-640, -172, dr); const wob = Math.exp(-Math.max(0, t - T.busStop) * 5) * Math.sin(Math.max(0, t - T.busStop) * 26) * 6; road(q, 0); drawBus(q, x, 20, 344, (x / 27) * 1.2, t < T.busStop ? Math.sin(t * 40) * 1.5 : wob); q.beginPath(); q.rect(-300, -300, 600, 286); q.clip(); drawGalaxy(q, A, x + 172, -118, 172, 1.08, -t * 0.1, 0, 1); drawGalaxy(q, A, x + 172, -118, 172, 1.08, -t * 0.1, 0, 0.7); q.restore();
          const lp = seg(t, T.busLen, T.busLen + 0.4) * (1 - seg(t, T.atom - 0.4, T.atom - 0.25)); if (lp > 0) { q.strokeStyle = YEL; q.lineWidth = 6; q.lineCap = "round"; q.globalAlpha = lp; const h = 172 * outC(lp); q.beginPath(); q.moveTo(-h, -34); q.lineTo(h, -34); q.moveTo(-h, -48); q.lineTo(-h, -20); q.moveTo(h, -48); q.lineTo(h, -20); q.stroke(); q.globalAlpha = 1; } }
        if (zp > 0.55) { q.save(); q.globalAlpha = seg(zp, 0.55, 1); const s = mix(0.55, 1, outC(seg(t, T.atom - 0.15, T.atom + 0.45))); q.fillStyle = "#17233f"; q.fillRect(-300, -300, 600, 600); q.scale(s, s); atom(q, t, 1); q.restore(); const ep = seg(t, T.atomLabel, T.atomLabel + 0.4); if (ep > 0) { const X = 92, Y = 128, pu = (t * 0.9) % 1; q.globalAlpha = ep; q.fillStyle = YEL; q.beginPath(); q.arc(X, Y, 3.2, 0, 7); q.fill(); q.strokeStyle = YEL; q.lineWidth = 3; q.globalAlpha = ep * (1 - pu); q.beginPath(); q.arc(X, Y, 6 + pu * 26, 0, 7); q.stroke(); q.globalAlpha = 1; } } }); }
  }
  const scrim = seg(t, T.field - 0.2, T.field + 0.3) * (1 - seg(t, T.ballLabel - 0.4, T.ballLabel)); if (scrim > 0) { const q = g.createLinearGradient(0, 120, 0, 640); q.addColorStop(0, "rgba(2,4,12,0)"); q.addColorStop(0.3, `rgba(2,4,12,${0.72 * scrim})`); q.addColorStop(0.6, `rgba(2,4,12,${0.6 * scrim})`); q.addColorStop(1, "rgba(2,4,12,0)"); g.fillStyle = q; g.fillRect(0, 0, W, 640); }
  // soft vignette keeps the captions readable
  const v = g.createRadialGradient(540, 960, 700, 540, 960, 1250); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.45)"); g.fillStyle = v; g.fillRect(0, 0, W, H);
};

/* ---------- Arabic captions: whole words only ---------- */
type Line = { s: string; size: number; hi?: string[]; color?: string; ltr?: boolean };
const Cap: React.FC<{ from: number; to: number; y: number; lines: Line[]; step?: number }> = ({ from, to, y, lines, step = 0.07 }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps; if (t < from - 0.02 || t > to + 0.25) return null;
  const out = interpolate(t, [to, to + 0.2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) }); let n = 0;
  return (
    <div dir="rtl" lang="ar" style={{ position: "absolute", left: 60, right: 60, top: y, transform: `translateY(-50%) translateY(${(1 - out) * -24}px)`, opacity: out, textAlign: "center", direction: "rtl", fontFamily: "CosmosLalezar", letterSpacing: 0, lineHeight: 1.28, color: "#fff", textShadow: "0 4px 26px rgba(0,8,16,.75), 0 2px 5px rgba(0,8,16,.6)" }}>
      {lines.map((l, i) => (<div key={i} dir={l.ltr ? "ltr" : "rtl"} style={{ fontSize: l.size, color: l.color, whiteSpace: "nowrap", unicodeBidi: "isolate" }}>{l.s.split(" ").map((w, j) => { const d = from + n++ * step; const s = from <= 0 ? 1 : spring({ frame: f - d * fps, fps, config: { damping: 14, stiffness: 190, mass: 0.6 } }); const o = from <= 0 ? 1 : clamp01((t - d) / 0.12);
        return <span key={j} style={{ display: "inline-block", margin: "0 0.13em", opacity: o, transform: `translateY(${(1 - s) * 34}px) scale(${0.86 + 0.14 * s})`, color: l.hi?.includes(w) ? YEL : undefined }}>{w}</span>; })}</div>))}
    </div>);
};
const Counter: React.FC<{ from: number; end: number; to: number; y: number }> = ({ from, end, to, y }) => { const t = useCurrentFrame() / useVideoConfig().fps; if (t < from || t > to + 0.2) return null; const p = seg(t, from, end); const v = p >= 1 ? 74e12 : Math.floor(Math.pow(10, 13.869 * Math.pow(p, 0.85))); const land = Math.max(0, 1 - (t - end) / 0.25) * (t >= end ? 1 : 0);
  return <div dir="ltr" style={{ position: "absolute", left: 0, right: 0, top: y, transform: `translateY(-50%) scale(${1 + land * 0.12})`, textAlign: "center", fontFamily: "CosmosLalezar", fontSize: 96, color: YEL, opacity: 1 - seg(t, to, to + 0.2), textShadow: "0 4px 26px rgba(0,8,16,.8)", fontVariantNumeric: "tabular-nums" }}>{v.toLocaleString("en-US")}</div>; };
const Times: React.FC = () => { const t = useCurrentFrame() / useVideoConfig().fps; if (t < T.row || t > T.seventeen) return null; const n = Math.min(17, 1 + Math.floor(((t - T.row) / (T.rowEnd - T.row)) * 16 + 0.001)); return <div style={{ position: "absolute", left: 0, right: 0, top: 1410, transform: "translateY(-50%)", textAlign: "center", fontFamily: "CosmosLalezar", fontSize: 150, color: YEL }}>{n}</div>; };

export const CosmosReel: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(); const ref = useRef<HTMLCanvasElement>(null); const [A, setA] = useState<Assets | null>(null); const [h] = useState(() => delayRender("cosmos textures", { timeoutInMilliseconds: 90000 }));
  useEffect(() => { loadAssets().then(setA).catch(cancelRender); }, []);
  const draw = useCallback(() => { const g = ref.current?.getContext("2d"); if (!g || !A) return; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; paint(g, A, f / fps); continueRender(h); }, [A, f, fps, h]);
  useLayoutEffect(draw, [draw]);
  const TOP = 325, BOT = 1506;
  return (
    <AbsoluteFill style={{ backgroundColor: "#04060e" }}>
      <canvas ref={ref} width={W} height={H} />
      <Cap from={0} to={T.pull1} y={TOP} lines={[{ s: "تظنّ أن الأرض", size: 118 }, { s: "كبيرة؟", size: 176, color: YEL }]} />
      <Cap from={T.galaxy - 0.2} to={T.count - 0.3} y={TOP} lines={[{ s: "هذه مجرّتنا", size: 140, hi: ["مجرّتنا"] }, { s: "درب التبانة", size: 78, color: "#b9c9f2" }]} />
      <Cap from={T.here + 0.2} to={T.count - 0.2} y={1322} lines={[{ s: "الأرض هنا، ولا تُرى", size: 84 }]} />
      <Cap from={T.count - 0.05} to={T.shrink1 - 0.1} y={TOP} lines={[{ s: "لتعبرها من طرف لطرف", size: 96 }, { s: "تحتاج أن تصفّ", size: 96 }]} />
      <Counter from={T.count + 0.3} end={T.countEnd} to={T.shrink1 - 0.1} y={1330} />
      <Cap from={T.countEnd - 0.1} to={T.shrink1 - 0.1} y={1462} lines={[{ s: "أرضًا متلاصقة", size: 96 }]} />
      <Cap from={T.shrink1 + 0.15} to={T.ask1 - 0.1} y={TOP} lines={[{ s: "لنصغّر مجرّتنا كلها", size: 104 }, { s: "إلى حجم الأرض", size: 122, color: YEL }]} />
      <Cap from={T.ask1 + 0.05} to={T.virusOk - 0.1} y={TOP - 15} lines={[{ s: "فكم يصير حجم", size: 100 }, { s: "الأرض الحقيقية؟", size: 122, color: YEL }]} />
      <Cap from={T.house} to={T.sand - 0.2} y={BOT} lines={[{ s: "بحجم بيت؟", size: 100 }]} />
      <Cap from={T.sand + 0.05} to={T.virus - 0.2} y={BOT} lines={[{ s: "بحجم حبّة رمل؟", size: 100 }]} />
      <Cap from={T.virusOk} to={T.big - 0.15} y={BOT} lines={[{ s: "بحجم فيروس!", size: 122, color: YEL }]} />
      <Cap from={T.virusOk + 0.5} to={T.big - 0.15} y={TOP - 15} lines={[{ s: "أصغر من أن", size: 100 }, { s: "تراها عينك", size: 122, color: YEL }]} />
      <Cap from={T.big + 0.35} to={T.row - 0.45} y={TOP} lines={[{ s: "وهل مجرّتنا", size: 118 }, { s: "هي الأكبر؟", size: 140, color: YEL }]} />
      <Cap from={T.row - 0.1} to={T.pull2 - 0.05} y={TOP} lines={[{ s: "أكبر مجرّة معروفة", size: 112 }, { s: "IC 1101", size: 92, color: "#ffd9a0", ltr: true }]} />
      <Times />
      <Cap from={T.seventeen} to={T.pull2 - 0.05} y={1442} lines={[{ s: "أعرض من مجرّتنا", size: 92 }, { s: "17 مرة", size: 150, color: YEL }]} step={0.04} />
      <Cap from={T.field + 0.1} to={T.field + 2.0} y={TOP} lines={[{ s: "كل نقطة هنا", size: 112 }, { s: "مجرّة كاملة", size: 140, color: YEL }]} />
      <Cap from={T.field + 2.25} to={T.ballLabel - 0.3} y={TOP} lines={[{ s: "مئات المليارات", size: 140, color: YEL }, { s: "من المجرّات", size: 112 }]} />
      <Cap from={T.ballLabel} to={T.shrink2 - 0.15} y={TOP} lines={[{ s: "هذا كل ما نراه:", size: 104 }, { s: "الكون المرئي", size: 146, color: YEL }]} />
      <Cap from={T.ballLabel + 0.8} to={T.shrink2 - 0.15} y={1445} lines={[{ s: "93 مليار سنة ضوئية", size: 100 }]} />
      <Cap from={T.shrink2 + 0.1} to={T.ask2 - 0.35} y={TOP} lines={[{ s: "لنصغّره هو أيضًا", size: 104 }, { s: "إلى حجم الأرض", size: 122, color: YEL }]} />
      <Cap from={T.ask2} to={T.atom - 0.35} y={TOP - 15} lines={[{ s: "فكم تصير", size: 100 }, { s: "مجرّتنا كلها؟", size: 126, color: YEL }]} />
      <Cap from={T.busLen} to={T.atom - 0.3} y={BOT} lines={[{ s: "بطول حافلة: 14 مترًا", size: 104, hi: ["14", "مترًا"] }]} />
      <Cap from={T.atom} to={T.leave - 0.1} y={TOP - 15} lines={[{ s: "وأرضنا داخلها؟", size: 126 }]} />
      <Cap from={T.atomLabel + 0.2} to={T.leave - 0.1} y={BOT} lines={[{ s: "أصغر من ذرّة", size: 122, color: YEL }]} />
      <Cap from={T.beyond} to={99} y={690} step={0.16} lines={[{ s: "وما بعد الكون المرئي؟", size: 106 }]} />
      <Cap from={T.nobody} to={99} y={1240} step={0.2} lines={[{ s: "لا أحد من البشر يعلم", size: 112, color: YEL }]} />
      <Audio src={staticFile("cosmos/mix.m4a")} />
    </AbsoluteFill>);
};

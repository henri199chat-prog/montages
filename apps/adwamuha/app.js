{
Element.prototype.replaceChildren = Element.prototype.replaceChildren || function (...n) { this.textContent = ''; this.append(...n); };   // older Android WebViews
const Phone = window.Phone;   // only inside the Android app (android/): keeps the data in a file on the phone
const $ = i => document.getElementById(i), Y = 2027, FIRST = '2027-01-01', LAST = '2027-12-31';
const MON = ['جانفي', 'فيفري', 'مارس', 'أفريل', 'ماي', 'جوان', 'جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const WD = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'], WS = ['أحد', 'إثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

/* ---------- dates (local, never UTC) ---------- */
const p2 = n => String(n).padStart(2, '0'), iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const at = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const plus = (s, n) => { const d = at(s); d.setDate(d.getDate() + n); return iso(d); };
const inYear = s => s >= FIRST && s <= LAST, clampDay = s => s < FIRST ? FIRST : s > LAST ? LAST : s;
const mkey = m => Y + '-' + p2(m + 1), daysIn = m => new Date(Y, m + 1, 0).getDate();

/* ---------- chalk ---------- */
const rng = s => { s = s * 7919 + 1; return () => (s = s * 48271 % 2147483647) / 2147483647; };
const COL = { w: '#f6f3e7', y: '#ffdd6b', p: '#ffa9b4', b: '#a5d8ef' };
// Textures are computed pixel by pixel, so they look the same on every phone.
const canvas = (n, px) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), m = g.createImageData(n, n); for (let i = 0; i < n * n; i++) m.data.set(px(i), i * 4); g.putImageData(m, 0, 0); return c; };
const G = 256, gone = new Float32Array(G * G);   // how much chalk is missing at each point
{ const r = rng(7), hit = (x, y, a) => { const i = (y & 255) * G + (x & 255); gone[i] = 1 - (1 - gone[i]) * (1 - a); };
  for (let n = 0; n < 5200; n++) { const x = r() * G, y = r() * G, h = .35 + r() * r() * 1.7, w = h * 1.5, a = .35 + r() * .65; for (let j = Math.floor(y); j < y + h; j++) for (let i = Math.floor(x); i < x + w; i++) hit(i, j, a * (Math.min(i + 1, x + w) - Math.max(i, x)) * (Math.min(j + 1, y + h) - Math.max(j, y))); }
  for (let n = 0; n < 90; n++) { const x = r() * G, y = r() * G, dx = 9 + r() * 16, dy = -7 - r() * 10, k = Math.ceil(Math.hypot(dx, dy)); for (let i = 0; i < k; i++) hit(Math.round(x + dx * i / k), Math.round(y + dy * i / k), .2); } }
const holes = canvas(G, i => [0, 0, 0, gone[i] * 255]);
{ let defs = ''; const look = document.documentElement;
  for (const k in COL) { const c = [1, 3, 5].map(i => parseInt(COL[k].slice(i, i + 2), 16)), u = canvas(G, i => [...c, 255 - gone[i] * 255]).toDataURL();
    look.style.setProperty('--g' + k, `url(${u})`); defs += `<pattern id="c${k}" patternUnits="userSpaceOnUse" width="64" height="64"><image href="${u}" width="64" height="64"/></pattern>`; }
  $('defs').innerHTML = defs; look.classList.add('grain');
  // the board itself: bands left by the eraser (small, stretched soft) and specks of dust
  const r = rng(21), N = 128, q = 640 / N, band = new Float32Array(N * N), near = d => d - 640 * Math.round(d / 640);
  for (let n = 0; n < 26; n++) { const x = r() * 640, y = r() * 640, a = -.5 + r() * .5, l = 120 + r() * 200, al = .012 + r() * .016, R = 15 + r() * 23, P = []; for (let i = 0; i <= 20; i++) { const t = i / 20, u = 1 - t; P.push([x + l * t, y + 2 * u * t * (a * 90 - 20) + t * t * a * 60]); }
    for (let i = 0; i < N * N; i++) { const px = i % N * q, py = Math.floor(i / N) * q; let d = 1e9; for (const [cx, cy] of P) { const ex = near(px - cx), ey = near(py - cy); d = Math.min(d, ex * ex + ey * ey); } band[i] += al * Math.min(1, Math.max(0, (R - Math.sqrt(d)) / 4 + .5)); } }
  const speck = new Float32Array(G * G); for (let n = 0; n < 420; n++) speck[Math.floor(r() * G * G)] = .03 + r() * .07;
  document.querySelector('#bg i').style.background = `url(${canvas(G, i => [255, 255, 255, speck[i] * 255]).toDataURL()}) 0 0/256px,url(${canvas(N, i => [255, 255, 255, band[i] * 255]).toDataURL()}) 0 0/640px`; }
const st = (k, w) => `stroke="url(#c${k}) ${COL[k]}" stroke-width="${w}"`;
const BOX = ['M5 6 C14 4 28 5 35 5 C36 14 35 27 34 35 C25 36 13 35 5 35 C4 26 6 14 5 4', 'M4 5 C15 6 27 4 36 6 C35 15 36 26 35 34 C24 35 14 36 6 34 C5 25 4 15 6 5', 'M6 4 C15 5 26 6 34 4 C36 15 34 25 36 35 C26 34 15 36 4 35 C6 24 4 13 5 6'];
const TICK = ['M9 20 C12 23 15 28 17 32 C22 20 30 8 41 -2', 'M8 19 C12 22 15 27 18 31 C23 18 31 7 42 1', 'M10 21 C13 25 15 28 17 33 C21 21 29 9 39 -3'];
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 2147483647; return h; };
const boxSvg = id => { const n = hash(id) % 3; return `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${BOX[n]}" ${st('w', 2.8)}/><path class="tick" pathLength="1" d="${TICK[n]}" ${st('y', 5.5)}/></svg>`; };
const ringSvg = k => `<svg class="ring" viewBox="0 0 50 64" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M30 3 C12 0 2 14 3 33 C4 52 15 62 27 61 C41 60 48 46 47 29 C46 12 37 3 22 5" ${st(k, 2.6)}/></svg>`;
const okSvg = `<svg class="ok" viewBox="0 0 40 30" aria-hidden="true"><path d="M5 15 C9 18 12 23 15 27 C21 16 28 8 37 2" ${st('y', 6)}/></svg>`;
const starSvg = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 L25 15 L38 16 L28 24 L31 37 L20 30 L9 37 L12 24 L2 16 L15 15 Z" ${st('y', 3)}/></svg>`;
const chev = d => `<svg viewBox="0 0 34 34" aria-hidden="true"><path d="${d}" ${st('w', 4)}/></svg>`;
for (const a of ['d', 'm']) { $(a + 'prev').innerHTML = chev('M4 18 C13 16 22 17 30 17 M20 7 C24 11 27 14 31 17 C27 20 24 24 20 28'); $(a + 'next').innerHTML = chev('M30 16 C21 18 12 17 4 17 M14 7 C10 11 7 14 3 17 C7 20 10 24 14 28'); }
$('dwin').insertAdjacentHTML('afterbegin', starSvg); $('dwin').insertAdjacentHTML('beforeend', starSvg);

/* the long chalk arrow: fills from right to left, like reading */
function paintArrow(cv, p) {
  const w = cv.clientWidth, h = cv.clientHeight; if (!w) return; const q = Math.min(3, devicePixelRatio || 1), W = Math.round(w * q), H = Math.round(h * q);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const g = cv.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, w, h);
  const big = h > 50, r = rng(hash(cv.id)), m = h / 2, sh = h * .24, hw = h * .92, R = w - 4, tip = 4, j = a => (r() - .5) * a, e = big ? 2 : 1;
  const P = [[R, m - sh], [hw, m - sh], [hw + 3, 3], [tip, m], [hw + 2, h - 3], [hw, m + sh], [R, m + sh]];
  if (p > 0) { g.save(); g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.clip();
    const fx = R - p * (R - tip), s = h * .3, f = p >= 1 ? -h : fx; g.beginPath(); g.moveTo(f + s, 0); g.lineTo(R + h, 0); g.lineTo(R + h, h); g.lineTo(f - s, h); g.clip();
    g.fillStyle = g.strokeStyle = COL.y; g.globalAlpha = .5; g.fillRect(0, 0, w, h); g.lineCap = 'round'; const gap = big ? 6 : 4.5;
    for (let x = R + h; x > f - h; x -= gap) { g.globalAlpha = .6 + r() * .4; g.lineWidth = gap * (.6 + r() * .5); g.beginPath(); g.moveTo(x + s + j(3), -2); g.lineTo(x - s + j(3), h + 2); g.stroke(); } g.restore(); }
  g.strokeStyle = COL.w; g.lineJoin = g.lineCap = 'round';
  for (const [lw, al] of big ? [[3, .95], [1.7, .6]] : [[2, .9]]) { g.lineWidth = lw; g.globalAlpha = al; g.beginPath(); P.concat([P[0]]).forEach(([x, y], i) => { const X = x + j(e * 1.6), Y2 = y + j(e * 1.6); if (!i) g.moveTo(X, Y2); else { const [a, b] = P[i - 1]; g.quadraticCurveTo((a + x) / 2 + j(e * 2), (b + y) / 2 + j(e * 2), X, Y2); } }); g.stroke(); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.fillStyle = g.createPattern(holes, 'repeat'); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
}
const shown = new Map();
function arrow(cv, p, jump) { const s = shown.get(cv) || { v: 0, n: 0 }; shown.set(cv, s); s.to = p; const n = ++s.n; if (jump || still || s.v === p) { s.v = p; return paintArrow(cv, p); }
  const a = s.v, t0 = performance.now(); const step = t => { if (s.n !== n) return; const k = Math.min(1, Math.max(0, (t - t0) / 650)), q = 1 - (1 - k) ** 3; s.v = k === 1 ? p : a + (p - a) * q; paintArrow(cv, s.v); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
const ro = new ResizeObserver(L => { for (const x of L) { const s = shown.get(x.target); if (s) paintArrow(x.target, s.v); } });
for (const i of ['aday', 'amonth', 'ayear']) ro.observe($(i));
function dust(box) { if (still) return; const b = box.getBoundingClientRect(); for (let i = 0; i < 12; i++) { const d = el('i'), s = 2 + Math.random() * 3; Object.assign(d.style, { width: s + 'px', height: s + 'px', left: b.left + b.width * (.2 + Math.random() * .7) + 'px', top: b.top + b.height * (.2 + Math.random() * .6) + 'px' }); $('dust').append(d);
  d.animate([{ opacity: .9, transform: 'none' }, { opacity: 0, transform: `translate(${(Math.random() - .5) * 46}px,${22 + Math.random() * 40}px)` }], { duration: 480 + Math.random() * 420, easing: 'ease-in', delay: 120 }).onfinish = () => d.remove(); } }

/* ---------- data: one document per day, one per month (goals), one for repeating tasks ----------
   day    { items:{id:{t,d,o,x}}, rd:{ruleId:1 done}, sk:{ruleId:1 skipped} }
   month  { items:{...} }        rules  { items:{id:{t,k:'d'|'w',w,from,to,o,x}} }                     */
let S = {}, col = null, mode = 'load', uid = '', wait = {}; const exist = new Set(), bad = new Set(), busy = {}, late = {}, chain = {};
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const merge = (a, b) => { const o = { ...a }; for (const k in b) o[k] = isObj(b[k]) ? merge(isObj(o[k]) ? o[k] : {}, b[k]) : b[k]; return o; };
const store = { key: () => 'board2027:' + (uid || 'local'), load(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } }, save() { try { Object.keys(wait).length ? localStorage.setItem(this.key(), JSON.stringify(wait)) : localStorage.removeItem(this.key()); } catch { } } };
const note = (text, retry) => { $('note').hidden = !text; $('note').firstElementChild.textContent = text || ''; $('retry').hidden = !retry; };
async function push(id, patch) { const ref = col.doc(id); if (!exist.has(id)) { const s = await ref.get(); if (!s.exists) { if (s.metadata?.fromCache) throw { code: 'unavailable' }; await ref.set(patch); exist.add(id); return; } exist.add(id); } await ref.update(patch); }
function send(id, patch) { busy[id] = (busy[id] || 0) + 1;
  chain[id] = (chain[id] || Promise.resolve()).then(async () => { let ok = false; for (let n = 0; n < 3 && !ok; n++) { try { await push(id, patch); ok = true; } catch (e) { if (e?.code !== 'unavailable' && e?.code !== 'resource_exhausted') break; await new Promise(r => setTimeout(r, 900 * (n + 1) + Math.random() * 500)); } }
    if (!ok) bad.add(id);
    if (--busy[id]) return;
    if (bad.has(id)) note('لم يُحفظ آخر تغيير في حسابك. هو محفوظ على هذا الجهاز.', true);
    else { delete wait[id]; store.save(); if (late[id]) { S[id] = late[id]; render(); } if (!Object.keys(wait).length) note(''); }
    delete late[id]; }); }
function keep() { rules = live(S.rules?.items); const left = {}; for (let D = FIRST; D <= LAST; D = plus(D, 1)) { const c = tally(dayTasks(D)); if (c.n) left[D] = c.n - c.d; } note(Phone.save(JSON.stringify(S), JSON.stringify(left)) ? '' : 'لم يُحفظ آخر تغيير. تأكد أن في هاتفك مساحة فارغة.', true); }
function write(id, patch) { S[id] = merge(S[id] || {}, patch); if (mode === 'phone') { keep(); return render(); } wait[id] = merge(wait[id] || {}, patch); store.save(); if (mode === 'cloud') send(id, patch); render(); }
$('retry').onclick = () => { if (mode === 'phone') return keep(); note('أحفظ الآن…'); bad.clear(); for (const id in wait) send(id, wait[id]); };
const canWrite = () => mode !== 'load';
function setMode(m) { mode = m; for (const i of ['addt', 'goalt']) $(i).disabled = !canWrite(); for (const b of document.querySelectorAll('form .main')) b.disabled = !canWrite(); }

const live = (o = {}) => Object.entries(o).filter(([, v]) => v && !v.x && v.t).map(([id, v]) => ({ id, ...v })).sort((a, b) => (a.o || 0) - (b.o || 0));
let rules = [];
const dayTasks = D => { const doc = S[D] || {}, w = at(D).getDay(); return [...rules.filter(r => r.from <= D && (!r.to || D <= r.to) && (r.k === 'd' || r.w === w) && !doc.sk?.[r.id]).map(r => ({ ...r, rule: true, d: !!doc.rd?.[r.id] })), ...live(doc.items)]; };
const tally = L => ({ n: L.length, d: L.filter(x => x.d).length });
const sum = L => L.reduce((a, b) => ({ n: a.n + b.n, d: a.d + b.d }), { n: 0, d: 0 });
const pct = c => { if (!c.n) return '0%'; const p = c.d / c.n * 100; return (p > 0 && p < 10 && p % 1 ? Math.max(.1, Math.floor(p * 10) / 10) : Math.floor(p)) + '%'; };
const says = (c, none) => c.n ? `أنجزت ${c.d} من ${c.n}` : none;

/* ---------- screens ---------- */
let today = iso(new Date()), view = 'day', sel = clampDay(today), rep = '', open = '', shut = null, first = true;
function meter(cv, pc, ct, c, none, jump) { arrow($(cv), c.n ? c.d / c.n : 0, jump); $(pc).textContent = pct(c); $(ct).textContent = says(c, none); $(cv).setAttribute('aria-label', 'التقدم ' + pct(c)); }
function dayCell(D, c, small) { const b = el('button', 'day'); b.type = 'button'; if (small) b.append(el('small', '', WS[at(D).getDay()])); b.append(el('span', 'ch', at(D).getDate()));
  if (c.n && c.d === c.n) b.insertAdjacentHTML('beforeend', okSvg); else if (c.n) { const u = el('u'), i = el('i'); i.style.width = c.d / c.n * 100 + '%'; u.append(i); b.append(u); }
  b.disabled = !inYear(D); b.dataset.d = D; b.setAttribute('aria-label', `${WD[at(D).getDay()]} ${at(D).getDate()} ${MON[at(D).getMonth()]}، ${says(c, 'لا أعمال')}`); return b; }

function row(x, doc) { const li = el('li'); li.dataset.id = x.id; const box = el('button', 'box'); box.type = 'button'; box.setAttribute('role', 'checkbox'); box.innerHTML = boxSvg(x.id); const tx = el('button', 'tx'); tx.type = 'button'; tx.append(el('span', 'ch')); li.append(box, tx);
  box.onclick = () => { if (!canWrite()) return; const on = !li.classList.contains('done'); li.classList.add('go'); if (on) { dust(box); navigator.vibrate?.(12); } write(doc, x.rule ? { rd: { [x.id]: on ? 1 : 0 } } : { items: { [x.id]: { d: on } } }); };
  tx.onclick = () => { if (!canWrite()) return; open = x.id; render(); li.querySelector('textarea')?.focus({ preventScroll: true }); li.querySelector('.edit')?.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }); }; return li; }
function editor(li, x, doc) { const box = el('div', 'edit'), ta = el('textarea'), acts = el('div', 'acts'); ta.value = x.t; ta.rows = 2; ta.maxLength = 200; ta.id = 'e' + x.id; ta.setAttribute('aria-label', 'تعديل العمل');
  const close = shut = () => { open = ''; shut = null; li.edit = 0; box.remove(); li.classList.remove('ed'); for (const c of li.children) c.hidden = false; render(); }, B = (t, cls, f) => { const b = el('button', cls, t); b.type = 'button'; b.onclick = f; acts.append(b); };
  const save = () => { const t = ta.value.trim(); if (t && t !== x.t) write(x.rule ? 'rules' : doc, { items: { [x.id]: { t } } }); close(); };
  B('احفظ', 'main', save);
  if (x.rule) { B('احذف من هذا اليوم', 'p', () => { write(doc, { sk: { [x.id]: 1 } }); close(); toast('حُذف من هذا اليوم', () => write(doc, { sk: { [x.id]: 0 } })); });
    B('أوقف التكرار من هنا', 'p', () => { const to = plus(doc, -1), was = x.to || null, all = to < x.from; write('rules', { items: { [x.id]: all ? { x: 1 } : { to } } }); close(); toast('توقف التكرار', () => write('rules', { items: { [x.id]: all ? { x: 0 } : { to: was } } })); }); }
  else { if (doc.length > 7 && doc < LAST) B('انقله إلى الغد', '', () => { move([x], doc); close(); }); B('احذف', 'p', () => { write(doc, { items: { [x.id]: { x: 1 } } }); close(); toast('حُذف', () => write(doc, { items: { [x.id]: { x: 0 } } })); }); }
  B('إلغاء', '', close); ta.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); save(); } if (e.key === 'Escape') close(); };
  for (const c of li.children) c.hidden = true; box.append(ta, acts); li.append(box); li.edit = 1; }
function move(L, D) { const T = plus(D, 1), a = {}, b = {}, c = {}, d = {}; for (const x of L) { const n = newId(); a[n] = { t: x.t, d: false, o: Date.now() + Object.keys(a).length }; b[x.id] = { x: 1 }; c[n] = { x: 1 }; d[x.id] = { x: 0 }; } write(T, { items: a }); write(D, { items: b }); toast('انتقل إلى الغد', () => { write(D, { items: d }); write(T, { items: c }); }); }
function list(ul, L, doc) { if (ul.doc !== doc) { ul.replaceChildren(); ul.doc = doc; } const old = new Map([...ul.children].map(li => [li.dataset.id, li])); let prev = null;
  for (const x of L) { let li = old.get(x.id); old.delete(x.id); if (!li) li = row(x, doc); const want = prev ? prev.nextSibling : ul.firstChild; if (li !== want) ul.insertBefore(li, want); prev = li; if (li.edit) continue;
    li.classList.toggle('done', !!x.d); const s = li.querySelector('.tx>span'); if (s.textContent !== x.t) s.textContent = x.t; li.querySelector('.box').setAttribute('aria-checked', !!x.d); li.querySelector('.box').setAttribute('aria-label', x.t);
    let k = li.querySelector('.tx small'); if (x.rule && !k) li.querySelector('.tx').append(k = el('small', 'b')); if (k) k.textContent = x.k === 'd' ? 'كل يوم' : 'كل يوم ' + WD[x.w].slice(2);
    if (open === x.id) editor(li, x, doc); }
  for (const li of old.values()) li.remove(); }

function drawDay() { const d = at(sel), T = dayTasks(sel), c = tally(T); $('dname').textContent = `${WD[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`;
  const gap = Math.round((at(sel) - at(today)) / 864e5); $('drel').textContent = gap === 0 ? 'اليوم' : gap === 1 ? 'غدًا' : gap === -1 ? 'أمس' : 'سنة 2027'; $('dtoday').hidden = gap === 0 || !inYear(today); $('dprev').disabled = sel <= FIRST; $('dnext').disabled = sel >= LAST;
  const mon = plus(sel, -((d.getDay() + 6) % 7)); $('week').replaceChildren(...Array.from({ length: 7 }, (_, i) => { const D = plus(mon, i), b = dayCell(D, inYear(D) ? tally(dayTasks(D)) : { n: 0, d: 0 }, true); if (D === sel) { b.insertAdjacentHTML('beforeend', ringSvg('w')); b.setAttribute('aria-current', 'date'); } return b; }));
  meter('aday', 'dpc', 'dct', c, mode === 'load' ? 'أجهّز السبورة…' : 'أضف عملًا ليبدأ السهم', first); $('dwin').hidden = !(c.n && c.d === c.n); $('dempty').hidden = c.n > 0 || !canWrite(); list($('dlist'), T, sel);
  $('rw').textContent = 'كل ' + WD[d.getDay()].slice(2); for (const b of document.querySelectorAll('.seg button')) b.setAttribute('aria-checked', b.dataset.r === rep);
  $('ask').hidden = !(mode === 'phone' && c.n && Phone.reminder() === 'ask');
  $('carry').hidden = !(canWrite() && sel <= today && sel < LAST && T.some(x => !x.rule && !x.d)); }
const monthSum = m => sum([...Array.from({ length: daysIn(m) }, (_, i) => tally(dayTasks(mkey(m) + '-' + p2(i + 1)))), tally(live(S[mkey(m)]?.items))]);
function drawMonth() { const m = at(sel).getMonth(), k = mkey(m); $('mname').textContent = `${MON[m]} 2027`; $('mprev').disabled = m === 0; $('mnext').disabled = m === 11; meter('amonth', 'mpc', 'mct', monthSum(m), 'لا أعمال في هذا الشهر بعد', first);
  const cal = WS.map((_, i) => el('small', '', WS[(i + 1) % 7])); for (let i = (new Date(Y, m, 1).getDay() + 6) % 7; i--;) cal.push(el('span')); for (let i = 1; i <= daysIn(m); i++) { const D = k + '-' + p2(i), b = dayCell(D, tally(dayTasks(D))); if (D === today) { b.insertAdjacentHTML('beforeend', ringSvg('b')); b.setAttribute('aria-current', 'date'); } cal.push(b); }
  $('cal').replaceChildren(...cal); list($('mlist'), live(S[k]?.items), k); }
function drawYear() { const M = MON.map((_, m) => monthSum(m)), all = sum(M); meter('ayear', 'ypc', 'yct', all, 'اكتب أعمالك وسيبدأ السهم', first); let full = 0, run = 0, best = 0; for (let D = FIRST; D <= LAST; D = plus(D, 1)) { const c = tally(dayTasks(D)); if (c.n && c.d === c.n) { full++; best = Math.max(best, ++run); } else if (c.n) run = 0; }
  $('inapp').hidden = mode !== 'phone'; $('inweb').hidden = mode !== 'cloud'; if (mode === 'phone') drawReminder();
  $('s1').textContent = all.d; $('s2').textContent = full; $('s3').textContent = best; const g = $('year');
  if (!g.children.length) MON.forEach((n, m) => { const b = el('button', 'mon'), cv = el('canvas'); b.type = 'button'; b.dataset.m = m; cv.id = 'am' + m; b.append(el('b', 'ch', n), el('span', 'ch y'), cv, el('small')); g.append(b); ro.observe(cv); });
  M.forEach((c, m) => { const b = g.children[m]; b.children[1].textContent = c.n ? pct(c) : ''; b.children[3].textContent = says(c, 'فارغ'); arrow(b.children[2], c.n ? c.d / c.n : 0, first); }); }
function render() { rules = live(S.rules?.items); for (const v of ['day', 'month', 'year']) $('v' + v).hidden = v !== view; for (const b of document.querySelectorAll('nav button')) b.dataset.v === view ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); ({ day: drawDay, month: drawMonth, year: drawYear })[view](); }
function go(v, D) { const moved = v !== view || (D && D !== sel); view = v; if (D) sel = clampDay(D); if (moved) open = ''; render(); if (moved) scrollTo(0, 0); }

/* ---------- actions ---------- */
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
let tt = 0; function toast(text, undo) { const t = $('toast'); t.firstElementChild.textContent = text; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 6000); t.lastElementChild.hidden = !undo; t.lastElementChild.onclick = () => { t.hidden = true; undo(); }; }
$('add').onsubmit = e => { e.preventDefault(); const t = $('addt').value.trim(); if (!t || !canWrite()) return $('addt').focus(); $('addt').value = ''; const id = newId(), o = Date.now(), r = rep; rep = ''; r ? write('rules', { items: { [id]: { t, o, k: r, w: at(sel).getDay(), from: sel } } }) : write(sel, { items: { [id]: { t, o, d: false } } }); $('addt').focus(); };
$('goal').onsubmit = e => { e.preventDefault(); const t = $('goalt').value.trim(); if (!t || !canWrite()) return $('goalt').focus(); $('goalt').value = ''; write(mkey(at(sel).getMonth()), { items: { [newId()]: { t, o: Date.now(), d: false } } }); $('goalt').focus(); };
document.querySelector('.seg').onclick = e => { const b = e.target.closest('button'); if (b) { rep = b.dataset.r; render(); } };
$('carry').onclick = () => move(dayTasks(sel).filter(x => !x.rule && !x.d), sel);
$('dprev').onclick = () => go('day', plus(sel, -1)); $('dnext').onclick = () => go('day', plus(sel, 1)); $('dtoday').onclick = () => go('day', today);
const hop = n => { const m = at(sel).getMonth() + n; go('month', mkey(m) === today.slice(0, 7) ? today : mkey(m) + '-01'); }; $('mprev').onclick = () => hop(-1); $('mnext').onclick = () => hop(1);
for (const i of ['week', 'cal']) $(i).onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) go('day', b.dataset.d); };
$('year').onclick = e => { const b = e.target.closest('button'); if (b) { const k = mkey(+b.dataset.m); go('month', k === today.slice(0, 7) ? today : k + '-01'); } };
document.querySelector('nav').onclick = e => { const b = e.target.closest('button'); if (b) go(b.dataset.v, b.dataset.v === 'day' && view === 'day' && inYear(today) ? today : null); };
document.addEventListener('visibilitychange', () => { const n = iso(new Date()); if (!document.hidden && n !== today) { const on = sel === clampDay(today); today = n; if (on && !open) sel = clampDay(n); render(); } });

/* ---------- backup, moving to the phone app, daily reminder ---------- */
const pack = () => 'ADWAMUHA1:' + btoa(unescape(encodeURIComponent(JSON.stringify(S))));
function unpack(text) { try { text = String(text).trim(); const m = text.match(/ADWAMUHA1:([A-Za-z0-9+/=\s]+)/), d = JSON.parse(m ? decodeURIComponent(escape(atob(m[1].replace(/\s/g, '')))) : text), o = {}; let n = 0;
  for (const k in d) if (/^(2027-\d\d(-\d\d)?|rules)$/.test(k) && isObj(d[k])) { const v = d[k], it = {}; for (const i in isObj(v.items) ? v.items : {}) if (isObj(v.items[i]) && typeof v.items[i].t === 'string') { it[i] = { ...v.items[i], t: v.items[i].t.slice(0, 200) }; if (!v.items[i].x) n++; } o[k] = { items: it }; for (const f of ['rd', 'sk']) if (isObj(v[f])) o[k][f] = v[f]; }
  return n ? { o, n } : null; } catch { return null; } }
function bringIn(text) { const g = unpack(text); if (!g) return toast('لم أجد أعمالًا في هذه النسخة', null); const was = S; S = merge(S, g.o); keep(); render(); toast('أُضيفت أعمالك', () => { S = was; keep(); render(); }); }
function drawReminder() { const r = Phone.reminder(), on = /^\d/.test(r), b = $('rem').querySelector('.box'); if (!b.firstChild) b.innerHTML = boxSvg('reminder'); $('rem').classList.toggle('done', on); b.setAttribute('aria-checked', on); if (on) $('remt').value = r; else if (!$('remt').value) $('remt').value = '20:00'; }
$('rem').onclick = e => { if (e.target.closest('input')) return; const on = !$('rem').classList.contains('done'); $('rem').classList.add('go'); Phone.setReminder(on ? $('remt').value || '20:00' : ''); if (!on) drawReminder(); };
$('remt').onchange = () => { if ($('rem').classList.contains('done') && $('remt').value) Phone.setReminder($('remt').value); };
$('askyes').onclick = () => { $('ask').hidden = true; Phone.setReminder('20:00'); }; $('askno').onclick = () => { Phone.setReminder(''); render(); };
$('bsave').onclick = () => Phone.saveFile(pack()); $('bopen').onclick = () => Phone.openFile(); $('bpaste').onclick = () => bringIn(Phone.paste());
$('bcopy').onclick = async () => { const t = pack(); let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch { const a = el('textarea'); a.value = t; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch { } a.remove(); } toast(ok ? 'نُسخت أعمالك. افتح التطبيق وألصقها' : 'لم ينجح النسخ على هذا المتصفح', null); };
// the Android side answers here; __back: true when the page used the back button itself
window.__phone = (what, data) => { if (what === 'file') bringIn(data); if (what === 'saved') toast('حُفظت النسخة', null); if (what === 'failed') toast('لم تُحفظ النسخة. جرّب مكانًا آخر', null); if (what === 'reminder') { render(); toast(data ? 'سأذكّرك كل يوم الساعة ' + data : 'الإشعارات مغلقة. افتحها من إعدادات الهاتف', null); } };
window.__back = () => { if (shut) shut(); else if (view !== 'day') go('day'); else return false; return true; };
let tall = 0, wide = 0; addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; tall = 0; } tall = Math.max(tall, innerHeight); document.body.classList.toggle('kb', innerHeight < tall * .75); });

/* ---------- start ---------- */
async function connect() {
  if (Phone) { try { S = JSON.parse(Phone.load() || '{}'); } catch { S = {}; } tall = innerHeight; wide = innerWidth; setMode('phone'); keep(); render(); first = false; return; }
  const slow = setTimeout(() => { if (mode === 'load') note('الاتصال بطيء. انتظر قليلًا، أعمالك محفوظة.'); }, 10000);
  const local = () => { clearTimeout(slow); wait = store.load(store.key()); S = { ...wait }; setMode('local'); note('الحفظ في الحساب غير متاح هنا. ما تكتبه يبقى على هذا الجهاز فقط.'); render(); first = false; };
  const [db, user] = window.claude?.use ? await Promise.all([claude.use('db'), claude.use('user')]) : []; const id = db && await user?.id(); if (!id) return local();
  const mine = store.load('board2027:local'); uid = id; wait = merge(store.load(store.key()), mine); col = db.collection('data/users/' + uid);
  col.onSnapshot(s => { for (const d of s.docs) { if (!s.metadata.fromCache) exist.add(d.id); if (busy[d.id]) late[d.id] = d.data(); else S[d.id] = mode === 'load' && wait[d.id] ? merge(d.data(), wait[d.id]) : d.data(); }
    if (mode === 'load' && !s.metadata.fromCache) { clearTimeout(slow); note(''); setMode('cloud'); for (const k in wait) { S[k] = merge(S[k] || {}, wait[k]); send(k, wait[k]); } store.save(); try { localStorage.removeItem('board2027:local'); } catch { } }
    render(); if (mode === 'cloud') first = false; },
    () => { clearTimeout(slow); if (mode === 'load') local(); else note('انقطع الاتصال بحسابك. أغلق الصفحة وافتحها من جديد.'); });
}
function start(d) { d = d || {}; if (d.view) view = d.view; if (d.sel) sel = d.sel; rep = d.rep || ''; $('addt').value = d.a || ''; $('goalt').value = d.g || ''; setMode('load'); render(); connect(); }
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ view, sel, rep, a: $('addt').value, g: $('goalt').value }));
hot?.ready ? hot.ready(start) : start(hot?.data);
}

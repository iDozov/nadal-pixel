/* Nadal Pixel — introdución animada, estilo apertura de anime de acción.
   Mostra: prólogo do calendario, o ollo de Áurea, a chamada, Cambados en 3D co título, Verónica e Isa.
   Debúxase en tempo real nun lenzo lóxico de 480×270 a dobre resolución (960×540), con difusión de luz
   tipo anime; a música é chiptune xerada con WebAudio. */
window.NPI = {};
{
const W = 480, H = 270, S = 2, BPM = 150, BT = 60 / BPM;
const PI = Math.PI, TAU = PI * 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const eo = t => 1 - Math.pow(1 - clamp(t), 3), ei = t => Math.pow(clamp(t), 3);
const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eback = t => { t = clamp(t); const c = 2.2; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => NPR.mix(a, b, clamp(t));
const esc = (c, t) => NPR.esc(c, t), cla = (c, t) => NPR.cla(c, t);
const rgba = (h, a) => { const c = hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${clamp(a)})`; };
const lenzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
/* lenzo de tamaño lóxico w×h debuxado a resolución S */
const lenzoS = (w, h, k = S) => { const c = lenzo(w * k, h * k); c.lw = w; c.lh = h; c.getContext('2d').scale(k, k); return c; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = a => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };

let ESTILO = window.B3D ? '3d' : 'manga', preAc = null, cv = null, pant = null, g = null, ov = null, son = null, raf = 0, t0 = 0, aoPechar = null, listo = false;
const pon = (img, x, y, w, h) => g.drawImage(img, x, y, w == null ? (img.lw || img.width) : w, h == null ? (img.lh || img.height) : h);

/* ---------- utilidades ---------- */
/* alfa binario e contorno de 1 px coa cor escurecida do veciño (ou unha cor fixa) */
function pixeliza(c, fixo){
  const x = c.getContext('2d', {willReadFrequently: true}), w = c.width, h = c.height, d = x.getImageData(0, 0, w, h), a = d.data;
  for (let i = 3; i < a.length; i += 4) a[i] = a[i] > 110 ? 255 : 0;
  const o = new Uint8ClampedArray(a), fx = fixo ? hex(fixo) : null;
  for (let y = 0; y < h; y++) for (let X = 0; X < w; X++){
    const i = (y * w + X) * 4; if (a[i + 3]) continue;
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]){
      const xx = X + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
      const j = (yy * w + xx) * 4; if (!a[j + 3]) continue;
      const col = fx || [a[j] * .32 + 14, a[j + 1] * .24 + 8, a[j + 2] * .28 + 12];
      o[i] = col[0]; o[i + 1] = col[1]; o[i + 2] = col[2]; o[i + 3] = 255; break;
    }
  }
  x.putImageData(new ImageData(o, w, h), 0, 0);
  return c;
}
function tinta(img, col){ const c = lenzo(img.width, img.height), x = c.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); c.lw = img.lw; c.lh = img.lh; return c; }
const cacheR = {};
/* texto de rótulo: dobre contorno, degradado, brillo superior e sombra opcional (a resolución S) */
function texto(txt, px, o = {}){
  const k = [txt, px, JSON.stringify(o)].join('|'); if (cacheR[k]) return cacheR[k];
  const fill = o.fill || ['#ffffff', '#ffe9a0'], l1 = o.l1 == null ? 3 : o.l1, c1 = o.c1 || '#2a1408', l2 = o.l2 || 0, c2 = o.c2 || '#120604', esp = o.esp || 0;
  const fn = `${o.peso || 800} ${px}px ${o.fam || "'Baloo 2'"}, system-ui, sans-serif`, m = lenzo(4, 4).getContext('2d'); m.font = fn;
  let wt = 0; for (const ch of txt) wt += m.measureText(ch).width + esp; wt -= esp;
  const sb = o.sombra || 0, pad = Math.ceil(l1 + l2 + 3), c = lenzoS(wt + pad * 2 + sb, px * 1.28 + pad * 2 + sb), x = c.getContext('2d');
  x.font = fn; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.miterLimit = 2;
  const base = pad + px * .98;
  const cada = f => { let xx = pad; for (const ch of txt){ f(ch, xx); xx += m.measureText(ch).width + esp; } };
  if (sb){ x.fillStyle = c2; x.strokeStyle = c2; x.lineWidth = (l1 + l2) * 2; cada((ch, xx) => { x.strokeText(ch, xx + sb, base + sb); x.fillText(ch, xx + sb, base + sb); }); }
  if (l2){ x.strokeStyle = c2; x.lineWidth = (l1 + l2) * 2; cada((ch, xx) => x.strokeText(ch, xx, base)); }
  if (l1){ x.strokeStyle = c1; x.lineWidth = l1 * 2; cada((ch, xx) => x.strokeText(ch, xx, base)); }
  const gr = x.createLinearGradient(0, base - px * .72, 0, base + px * .04); fill.forEach((cc, i) => gr.addColorStop(i / Math.max(1, fill.length - 1), cc)); x.fillStyle = gr;
  cada((ch, xx) => x.fillText(ch, xx, base));
  if (o.brillo !== false){ const t2 = lenzoS(c.lw, c.lh), y2 = t2.getContext('2d'); y2.font = fn; y2.fillStyle = '#fff'; cada((ch, xx) => y2.fillText(ch, xx, base));
    y2.globalCompositeOperation = 'source-in'; const gb = y2.createLinearGradient(0, base - px * .72, 0, base - px * .3); gb.addColorStop(0, 'rgba(255,255,255,.75)'); gb.addColorStop(1, 'rgba(255,255,255,0)'); y2.fillStyle = gb; y2.fillRect(0, 0, c.lw, c.lh);
    x.drawImage(t2, 0, 0, c.lw, c.lh); }
  c.adv = wt; c.pad = pad;
  return cacheR[k] = c;
}
function estrela(x, y, r, col, a = 1){
  if (a <= 0) return; g.globalAlpha = clamp(a); g.fillStyle = col;
  g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r * .9, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r * .9, y); g.quadraticCurveTo(x, y, x, y - r); g.fill();
  if (r > 3){ g.globalAlpha = clamp(a) * .35; g.beginPath(); g.arc(x, y, r * .55, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
}
function brillo(x, y, r, col, a = .5){ const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
/* liñas de velocidade radiais (cambian 12 veces por segundo, coma no anime) */
function radiais(cx, cy, n, b, col, r0 = 70, ancho = 1){
  const s = Math.floor(b * BT * 12); g.fillStyle = col;
  for (let i = 0; i < n; i++){
    const a = rnd(s * 3.7 + i) * TAU, w = (.003 + rnd(s + i * 3.1) * .011) * ancho, r1 = r0 + rnd(s * 1.3 + i * 7.3) * 90;
    g.beginPath(); g.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    g.lineTo(cx + Math.cos(a - w) * 700, cy + Math.sin(a - w) * 700); g.lineTo(cx + Math.cos(a + w) * 700, cy + Math.sin(a + w) * 700); g.fill();
  }
}
function horizontais(n, tt, vel, col, y0 = 0, y1 = H){
  g.fillStyle = col;
  for (let i = 0; i < n; i++){
    const y = y0 + rnd(i * 2.3) * (y1 - y0), len = 30 + rnd(i * 5.1) * 150, sp = vel * (.6 + rnd(i * 9.7) * .8);
    const x = W + 200 - ((tt * sp + rnd(i * 1.7) * 2000) % (W + 400));
    g.fillRect(x, y, len, rnd(i * 4.4) > .8 ? 1.5 : .7);
  }
}
let vinheta = null, difu = null, grade = null;
/* difusión de luz (bloom suave): copia reducida e ampliada con suavizado, en modo «screen» */
function difusion(a){
  if (!difu) difu = lenzo(W / 4, H / 4);
  const x = difu.getContext('2d'); x.imageSmoothingEnabled = true; x.globalCompositeOperation = 'copy'; x.drawImage(cv, 0, 0, difu.width, difu.height);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'screen'; g.globalAlpha = a; g.drawImage(difu, 0, 0, cv.width, cv.height); g.restore();
}
const cacheTr = {};
function trama(c1, c2){
  const k = c1 + c2; if (cacheTr[k]) return cacheTr[k];
  const c = lenzoS(W + 40, H + 40), x = c.getContext('2d'); x.fillStyle = c1; x.fillRect(0, 0, c.lw, c.lh); x.fillStyle = c2;
  for (let y = 0; y < c.lh; y += 5) for (let X = (y / 5) % 2 ? 2.5 : 0; X < c.lw; X += 5){
    const r = clamp((X + y) / (c.lw + c.lh) * 2.6 - .3, 0, 2.2); if (r > .25){ x.beginPath(); x.arc(X, y, r, 0, TAU); x.fill(); }
  }
  return cacheTr[k] = c;
}

/* ---------- ceos anime: nubes de algodón con luz de borde ---------- */
function cumulo(x, cx, cy, w, h, seed, p, lx = 0, ly = -1){
  const bl = [];
  for (let i = 0; i < 26; i++){ const u = rnd(seed + i * 1.37) - .5, bx = cx + u * w, alt = 1 - Math.abs(u) * 1.7;
    bl.push([bx, cy - h * .2 - rnd(seed + i * 2.11) * h * .6 * Math.max(.15, alt), h * (.22 + rnd(seed + i * 3.3) * .3) * (.55 + alt * .55)]); }
  /* masa da nube nun lenzo propio: sombra, medio e luz; a base esvaece cara abaixo */
  const c = lenzo(w * 2.4, h * 2.4), y = c.getContext('2d'), ox = w * 1.2 - cx, oy = h * 1.9 - cy;
  const capa = (col, dx, dy, k, al = 1) => { y.globalAlpha = al; y.fillStyle = col; for (const [bx, by, r] of bl){ y.beginPath(); y.arc(bx + ox + dx * r, by + oy + dy * r, r * k, 0, TAU); y.fill(); } y.globalAlpha = 1; };
  capa(p.sombra, 0, 0, 1); capa(p.medio, lx * .1, ly * .12, .9, .9); capa(p.luz, lx * .22, ly * .26, .7, .8);
  if (p.borde) capa(p.borde, lx * .34, ly * .38, .5, .55);
  y.globalCompositeOperation = 'destination-out'; const gb = y.createLinearGradient(0, cy + oy - h * .15, 0, cy + oy + h * .2); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,1)'); y.fillStyle = gb; y.fillRect(0, cy + oy - h * .15, c.width, c.height);
  x.drawImage(c, cx - ox, cy - oy);
}
function ceoCanvas(w, h, stops, nubes, pal, estrelas){
  const c = lenzoS(w, h, 1.5), x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, h); stops.forEach(([p, col]) => gr.addColorStop(p, col)); x.fillStyle = gr; x.fillRect(0, 0, w, h);
  if (estrelas) for (let i = 0; i < estrelas; i++){ const sx = rnd(i * 3.1) * w, sy = rnd(i * 5.3) * h * .55; x.fillStyle = `rgba(255,255,255,${.3 + rnd(i * 7) * .6})`; x.fillRect(sx, sy, rnd(i) > .9 ? 1.5 : .8, rnd(i) > .9 ? 1.5 : .8); }
  for (const n of nubes){ if (n.cirro){ x.fillStyle = n.col; for (let j = 0; j < 4; j++) x.fillRect(n.x + j * 14, n.y + j * 3, n.w - j * 22, 1.6); continue; } cumulo(x, n.x, n.y, n.w, n.h, n.s, pal, n.lx || 0, n.ly || -1); }
  return c;
}

/* ---------- bustos estilo manga (cabeza e ombros), en vectores, alfa binario e contorno fino ---------- */
/* mecha de pelo: raíz a–b e punta t; cv curva a mecha cara a un lado */
function mecha(x, ax, ay, bx, by, tx, ty, cv = 0){
  const dx = tx - (ax + bx) / 2, dy = ty - (ay + by) / 2, l = Math.hypot(dx, dy) || 1, px = -dy / l * cv, py = dx / l * cv;
  x.moveTo(ax, ay); x.quadraticCurveTo((ax + tx) / 2 + px, (ay + ty) / 2 + py, tx, ty); x.quadraticCurveTo((bx + tx) / 2 + px * .6, (by + ty) / 2 + py * .6, bx, by); x.closePath();
}
function casco(x, linha){ x.moveTo(32, 66); x.bezierCurveTo(29, 13, 111, 13, 108, 66); for (const [a, b] of linha) x.lineTo(a, b); x.closePath(); }
/* devolve as mechas e rizos de cada peiteado (capa 'atras' ou 'fronte') e engade o camiño */
let FINO = false;
function cabelo(x, estilo, capa, sw, sep){
  /* sep: enche cada peza por separado, para que as mechas superpostas non abran ocos */
  const peza = f => { if (sep){ x.beginPath(); f(); x.fill(); } else f(); };
  const M = [], R = [], m = (...a) => { M.push(a); peza(() => mecha(x, ...a));
      if (FINO){ const [ax, ay, bx, by, tx, ty, cv = 0] = a, k = rnd(ax * 1.7 + ay * 3.1 + tx), mx = (ax + bx) / 2, my = (ay + by) / 2;
        for (const [u, d] of [[.5, k > .5 ? 1 : -1]]){ const rx = lerp(ax, bx, u), ry = lerp(ay, by, u), j = (k - .5) * 6 + d * 2.5, q = [rx - 3, ry, rx + 3, ry, tx + j, ty - (2 + k * 5) * Math.sign(ty - my || 1), cv * .8 + d * 1.5]; M.push(q); peza(() => mecha(x, ...q)); } } }, r = (cx, cy, rr) => { R.push([cx, cy, rr]); peza(() => { x.moveTo(cx + rr, cy); x.arc(cx, cy, rr, 0, TAU); }); };
  const cas = l => peza(() => casco(x, l));
  const longos = (fin, k = 1) => { m(33, 46, 45, 38, 28 + sw(1) * .6, fin, 7 * k); m(38, 54, 47, 46, 44 + sw(2) * .4, fin - 12, -4 * k); m(95, 38, 108, 46, 113 + sw(3) * .6, fin + 2, -7 * k); m(96, 50, 104, 58, 98 + sw(4) * .4, fin - 14, 4 * k); };
  if (capa === 'atras'){
    if (['longo', 'longoRaia', 'melena', 'loura'].includes(estilo)){
      const fin = estilo === 'melena' ? 116 : estilo === 'loura' ? 106 : 166;
      const lw = estilo === 'loura' || estilo === 'melena' ? 9 : 0; peza(() => { x.moveTo(70, 13); x.bezierCurveTo(26, 11, 18, 50, 22 + lw, 86); x.lineTo(24 + lw, fin - 6); x.quadraticCurveTo(70, fin + 8, 116 - lw, fin - 6); x.lineTo(118 - lw, 86); x.bezierCurveTo(122, 50, 114, 11, 70, 13); x.closePath(); });
      for (let i = 0; i < 4; i++){ m(22 + lw + i * 7, fin - 24, 32 + lw + i * 7, fin - 22, 24 + lw + i * 8 + sw(i) * .8, fin + 4 + (i % 2) * 5, 3); m(88 - lw + i * 7, fin - 22, 98 - lw + i * 7, fin - 24, 92 - lw + i * 8 + sw(i + 4) * .8, fin + 4 + ((i + 1) % 2) * 5, -3); }
      if (estilo !== 'loura'){ m(40, 100, 56, 104, 46 + sw(6) * .5, fin + 2, 2); m(84, 104, 100, 100, 94 + sw(7) * .5, fin + 2, -2); }
    } else if (estilo === 'recollido'){ peza(() => x.ellipse(70, 48, 38, 35, 0, 0, TAU)); m(94, 30, 104, 42, 126 + sw(1), 118, -10); m(98, 34, 108, 46, 118 + sw(2) * 1.3, 132, -6); m(96, 36, 104, 40, 132 + sw(3), 100, -8); }
    else if (estilo === 'rizo'){ for (let i = 0; i <= 18; i++){ const a = PI * (.9 + i / 18 * 1.2); r(70 + Math.cos(a) * 38, 56 + Math.sin(a) * 35, 10.5); } for (const [cx, cy] of [[32, 86], [108, 86], [34, 74], [106, 74]]) r(cx, cy, 9.5); }
    else if (estilo === 'rizosNeno'){ for (let i = 0; i <= 14; i++){ const a = PI * (.95 + i / 14 * 1.1); r(70 + Math.cos(a) * 36, 54 + Math.sin(a) * 33, 9.5); } }
    else if (estilo !== 'bebe') peza(() => x.ellipse(70, 47, 38, 34, 0, 0, TAU));
    return {M, R};
  }
  switch (estilo){
    case 'longo': cas([[104, 60], [100, 40], [90, 30], [74, 26], [58, 24], [48, 30], [40, 42], [37, 60]]);
      m(55, 20, 66, 17, 98, 48, -5); m(60, 21, 72, 19, 105, 62, -7); m(50, 22, 58, 19, 40, 46, 4); longos(128); break;
    case 'longoRaia': cas([[104, 60], [100, 40], [88, 28], [70, 24], [52, 28], [40, 40], [36, 60]]);
      m(64, 19, 71, 19, 47, 50, 5); m(69, 19, 76, 19, 93, 50, -5); m(60, 22, 69, 22, 39, 64, 4); m(71, 22, 80, 22, 101, 64, -4); longos(130); break;
    case 'melena': cas([[104, 60], [100, 40], [90, 30], [74, 26], [60, 24], [48, 30], [40, 42], [37, 60]]);
      m(58, 20, 76, 18, 70, 48, 2); m(72, 20, 90, 24, 90, 50, -4); m(84, 24, 98, 32, 102, 56, -4); m(50, 22, 60, 20, 42, 46, 4); longos(112, .8); break;
    case 'loura': cas([[105, 62], [100, 42], [88, 32], [70, 30], [52, 32], [40, 42], [36, 62]]);
      for (let i = 0; i < 5; i++) m(102 - i * 11, 22 + i, 112 - i * 11, 24 + i, 84 - i * 11, 50 + (i % 2) * 5, 6);
      m(31, 50, 42, 42, 42 + sw(1) * .4, 106, 7); m(98, 42, 109, 50, 98 + sw(2) * .4, 106, -7); m(29, 62, 37, 56, 36 + sw(3) * .3, 102, 7); m(103, 56, 111, 62, 104 + sw(4) * .3, 102, -7); break;
    case 'recollido': cas([[104, 58], [98, 38], [84, 28], [66, 26], [52, 30], [42, 40], [38, 58]]);
      m(54, 22, 72, 19, 42, 48, 6); m(64, 22, 82, 22, 50, 40, 5); m(38, 46, 43, 46, 39 + sw(1) * .5, 86, 2); m(98, 46, 103, 46, 102 + sw(2) * .5, 84, -2); break;
    case 'degradado': cas([[104, 54], [100, 38], [90, 30], [70, 28], [50, 30], [40, 38], [36, 54]]);
      for (let i = 0; i < 7; i++){ const y0 = 20 + Math.abs(i - 3) * 3.2; m(42 + i * 8.6, y0, 53 + i * 8.6, y0 - 1, 49 + i * 8.6, y0 + 15 + (i % 2) * 4, 2); } break;
    case 'gris': cas([[104, 56], [99, 40], [88, 32], [70, 30], [52, 32], [42, 40], [37, 56]]);
      for (let i = 0; i < 6; i++) m(42 + i * 9, 22, 53 + i * 9, 20, 54 + i * 10, 35 + i, -3); break;
    case 'revolto': cas([[104, 56], [98, 40], [88, 34], [70, 32], [52, 34], [42, 40], [36, 56]]);
      /* peiteado cara arriba e á dereita, baixo e pegado; un mechonciño levantado no alto */
      for (const s of [[40, 38, 52, 30, 64, 16, -3], [50, 30, 64, 26, 80, 12, -3], [62, 26, 76, 24, 94, 12, -3], [74, 26, 88, 28, 106, 18, -3], [86, 30, 98, 36, 112, 30, -2], [42, 36, 54, 32, 50, 22, 2], [84, 24, 90, 26, 98, 8, -2]]) m(...s); break;
    case 'tupe': cas([[104, 56], [100, 40], [90, 32], [70, 30], [52, 32], [42, 40], [37, 56]]);
      m(44, 28, 62, 20, 64, 0, -5); m(56, 22, 76, 20, 84, -3, -5); m(70, 22, 90, 24, 102, 4, -5); m(84, 26, 100, 34, 112, 16, -4); m(50, 30, 61, 28, 56, 43, 2); break;
    case 'rizo': for (let i = 0; i <= 12; i++){ const a = PI * (1.02 + i / 12 * .96); r(70 + Math.cos(a) * 33, 48 + Math.sin(a) * 27, 8.2); }
      for (let i = 0; i < 7; i++) r(45 + i * 8.3, 35 + (i % 2) * 3, 7); r(36, 60, 7.5); r(104, 60, 7.5); break;
    case 'rizosNeno': for (let i = 0; i <= 11; i++){ const a = PI * (1.03 + i / 11 * .94); r(70 + Math.cos(a) * 32, 48 + Math.sin(a) * 26, 8.2); }
      for (let i = 0; i < 6; i++) r(48 + i * 8.8, 37 + (i % 2) * 3, 7.2); break;
    case 'bebe': m(64, 25, 70, 23, 58, 9, -4); m(67, 24, 74, 23, 76, 6, 5); m(70, 26, 77, 25, 87, 15, 5); m(60, 27, 66, 25, 50, 20, -3); break;
  }
  return {M, R};
}
/* bustos co modelado 3D: a base (personaxe e expresión) gárdase en caché; os efectos de luz da escena aplícanse por riba */
const base3D = new Map();
function base3d(id, o, E){
  const q = {E, sorri: !!o.sorri, boca: o.boca || null, abre: o.abre || 1, expr: o.expr || null, mira: o.mira || 0, miraY: o.miraY || 0, estrelas: !!o.estrelas, avental: !!o.avental, ab: o.ab != null ? o.ab : o.silueta ? 1 : pestanexo(id, o.tempo)};
  const k = id + JSON.stringify(q); let c = base3D.get(k);
  if (!c){ c = B3D.busto(id, q); base3D.set(k, c); if (base3D.size > 140) base3D.delete(base3D.keys().next().value); }
  return c;
}
/* expresión segundo o momento da escena: [[k0, 'expr', sorri?], ...] */
function xp(k, seq){ let r = seq[0]; for (const q of seq) if (k >= q[0]) r = q; return {expr: r[1], sorri: !!r[2]}; }
/* pestanexo: cada personaxe ao seu ritmo (só nos bustos animados) */
function pestanexo(id, tempo){ if (tempo == null) return 1; let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 997; const f = (tempo + h * .013) % (2.6 + (h % 7) * .15); return f < .08 ? .12 : f < .16 ? .55 : 1; }
function busto3D(id, o){
  const E = o.E || 3, b = base3d(id, o, E), t = NPR.T[id];
  const fx = o.brillo != null || o.sombras != null || o.contraluz || o.tinte || o.silueta || o.fundido;
  if (!fx){ b.lw = 140; b.lh = 170; return b; }
  const c = lenzo(140 * E, 170 * E), x = c.getContext('2d'); x.drawImage(b, 0, 0); x.setTransform(E, 0, 0, E, 0, 0);
  /* escintileo que cruza as lentes */
  if (t.lentes && o.brillo != null && o.brillo > -.2 && o.brillo < 1.2){ x.save(); x.beginPath(); for (const s of [-1, 1]) x.roundRect(70 + s * 16 - 12, 64.5, 24, 19, 5); x.clip();
    const bx = lerp(30, 112, o.brillo); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.moveTo(bx - 4, 62); x.lineTo(bx + 4, 62); x.lineTo(bx - 8, 86); x.lineTo(bx - 16, 86); x.fill();
    x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.moveTo(bx + 7, 62); x.lineTo(bx + 9, 62); x.lineTo(bx - 3, 86); x.lineTo(bx - 5, 86); x.fill(); x.restore(); }
  if (o.sombras != null){ x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(30,20,60,.28)';
    for (let i = 0; i < 3; i++){ const bx = ((o.sombras * 260 + i * 110) % 330) - 90; x.beginPath(); x.moveTo(bx, 0); x.lineTo(bx + 34, 0); x.lineTo(bx + 4, 170); x.lineTo(bx - 30, 170); x.fill(); }
    x.restore(); }
  if (o.contraluz){ x.save(); x.globalCompositeOperation = 'source-atop'; const gl = x.createLinearGradient(0, 0, 140, 0); gl.addColorStop(0, rgba(o.contraluz, .5)); gl.addColorStop(.2, rgba(o.contraluz, 0)); gl.addColorStop(.8, rgba(o.contraluz, 0)); gl.addColorStop(1, rgba(o.contraluz, .32)); x.fillStyle = gl; x.fillRect(0, 0, 140, 170); x.restore(); }
  if (o.tinte){ x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = o.tinte; x.fillRect(0, 0, 140, 170); x.restore(); }
  if (o.silueta){ x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = o.silueta; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over'; x.setTransform(E, 0, 0, E, 0, 0); }
  if (o.fundido){ x.globalCompositeOperation = 'destination-out'; const gd = x.createLinearGradient(0, 128, 0, 168); gd.addColorStop(0, 'rgba(0,0,0,0)'); gd.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = gd; x.fillRect(0, 128, 140, 42); x.globalCompositeOperation = 'source-over'; }
  c.lw = 140; c.lh = 170; return c;
}
/* prequenta as bases máis usadas para que a intro non dea tiróns ao aparecer cada personaxe */
function prequenta3D(){ if (ESTILO !== '3d') return; try { if (!CROP_OLLO) CROP_OLLO = B3D.busto('aurea', {E: 12, vista: [20, 48, 70, 52], sinOllos: true, sinLentes: true}); } catch (e){} const ids = Object.keys(NPR.T).filter(i => i !== 'bisavo'), L = [];
  for (const id of ids) for (const [E, o] of [[3, {expr: 'decidida', ab: 1}], [3, {expr: 'decidida', sorri: true, ab: 1}], [2, {expr: 'decidida', avental: id === 'aurea', ab: 1}], [2, {expr: 'panico', avental: id === 'aurea', ab: 1}], [2, {expr: 'sorpresa', avental: id === 'aurea', ab: 1}]]) L.push([id, o, E]);
  const paso = () => { const t = performance.now(); while (L.length && performance.now() - t < 12){ const [id, o, E] = L.shift(); try { base3d(id, o, E); } catch (e){} } if (L.length) setTimeout(paso, 0); };
  paso(); }
function busto(id, o = {}){
  if (ESTILO === '3d' && window.B3D && NPR.T[id]) return busto3D(id, o);
  const t = NPR.T[id], E = o.E || 3, c = lenzo(140 * E, 170 * E), x = c.getContext('2d', {willReadFrequently: true});
  x.scale(E, E); x.lineJoin = 'round'; x.lineCap = 'round';
  const Sk = t.skin, Ss = mix(Sk, '#c8506a', .26), Ss2 = mix(Sk, '#8a2a40', .52), Sl = cla(Sk, .3), Hc = t.hair, Hd = esc(Hc, .3), Hl = t.hl || cla(Hc, .42);
  const v = o.vento || 0, tt = o.tempo || 0, sw = k => Math.sin(tt * 7 + k * 1.7) * v * 7 + v * 5;
  const dec = o.expr === 'decidida', estilo = t.pelo, kid = {bebe: .74, neno: .82, nena: .88}[t.talla] || 0, home = !t.muller, rapaza = t.muller || t.talla === 'bebe';
  const r90 = o.r90 != null ? o.r90 : ESTILO === '90', mod = o.mod != null ? o.mod : ESTILO === 'moderno';
  const Sw = mix(Sk, '#e0603a', .3), TOP = mod ? mix(t.top, '#8a8c90', .18) : t.top, branco = hex(t.top).reduce((a, b) => a + b) > 690, kS = branco ? .5 : 1;
  const F = col => { x.fillStyle = col; x.fill(); };
  /* capas de pelo en lenzos propios (sombreado con source-atop) */
  FINO = mod;
  const capaPelo = (nome, col, sombra) => { const L = lenzo(c.width, c.height), y = L.getContext('2d'); y.scale(E, E); y.lineJoin = 'round'; y.fillStyle = col;
    const P = cabelo(y, estilo, nome, sw, true); y.globalCompositeOperation = 'source-atop'; sombra(y, P); return L; };
  const bloques = (y, P, base) => { /* sombras e luces planas por mecha, coma en ilustración cel */
    for (const q of P.M){ const [ax, ay, bx, by, tx, ty] = q, mx = (ax + bx) / 2, my = (ay + by) / 2;
      y.fillStyle = rgba(esc(base, .45), .85); y.beginPath(); y.moveTo(bx, by); y.lineTo(lerp(mx, tx, .25) + (bx - ax) * .15, lerp(my, ty, .25)); y.lineTo(tx, ty); y.quadraticCurveTo(lerp(bx, tx, .5) + 2, lerp(by, ty, .5), bx, by); y.fill();
      if (rnd(ax * 3.1 + ay) > .45){ y.fillStyle = rgba(mix(cla(base, .35), '#8ab4a8', .25), .75); y.beginPath(); y.moveTo(lerp(mx, tx, .15) - 1, lerp(my, ty, .15)); y.lineTo(lerp(mx, tx, .3) + 2, lerp(my, ty, .3)); y.lineTo(lerp(mx, tx, .5), lerp(my, ty, .5) + 1); y.lineTo(lerp(mx, tx, .32) - 2, lerp(my, ty, .34)); y.fill(); }
      if (rnd(tx * 2.3 + ty) > .5){ y.fillStyle = rgba(esc(base, .62), .7); y.beginPath(); y.moveTo(lerp(ax, tx, .55), lerp(ay, ty, .55)); y.lineTo(lerp(bx, tx, .6) + 1, lerp(by, ty, .6)); y.lineTo(tx, ty); y.fill(); }
      y.strokeStyle = rgba(esc(base, .75), .3); y.lineWidth = .4; y.beginPath(); y.moveTo(lerp(mx, ax, .3), lerp(my, ay, .3)); y.quadraticCurveTo(lerp(mx, tx, .5) - 1.5, lerp(my, ty, .5), lerp(mx, tx, .9), lerp(my, ty, .9)); y.stroke();
      y.strokeStyle = rgba(esc(base, .7), .5); y.lineWidth = .45; y.beginPath(); mecha(y, ...q); y.stroke(); } };
  const LA = capaPelo('atras', Hd, (y, P) => { if (mod){ bloques(y, P, Hd); return; } const ga = y.createLinearGradient(0, 20, 0, 170); ga.addColorStop(0, 'rgba(0,0,0,0)'); ga.addColorStop(1, 'rgba(10,0,20,.35)'); y.fillStyle = ga; y.fillRect(0, 0, 140, 170);
    y.strokeStyle = rgba(Hl, .35); y.lineWidth = .7; for (const s of P.M){ y.beginPath(); y.moveTo((s[0] + s[2]) / 2, (s[1] + s[3]) / 2); y.lineTo(lerp((s[0] + s[2]) / 2, s[4], .7), lerp((s[1] + s[3]) / 2, s[5], .7)); y.stroke(); } });
  x.drawImage(LA, 0, 0, 140, 170);
  /* orellas */
  for (const s of [-1, 1]){ x.beginPath(); x.ellipse(70 + s * 35, 68, 4.6, 7.5, s * .15, 0, TAU); F(s > 0 ? Ss : Sk); x.beginPath(); x.ellipse(70 + s * 35.3, 69, 1.8, 3.8, 0, 0, TAU); F(Ss2); }
  /* pescozo */
  x.beginPath(); x.moveTo(kid ? 61 : 59, 84); x.lineTo(kid ? 79 : 81, 84); x.lineTo(kid ? 80 : 82, 114); x.quadraticCurveTo(70, 120, kid ? 60 : 58, 114); x.closePath(); F(Sk);
  x.fillStyle = Ss; x.beginPath(); x.moveTo(58, 88); x.quadraticCurveTo(70, 104, 82, 88); x.lineTo(82, 84); x.lineTo(58, 84); x.fill(); x.fillRect(76, 84, 6, 30);
  /* torso (máis estreito nos nenos) */
  x.save(); if (kid){ x.translate(70, 172); x.scale(kid, 1); x.translate(-70, -172); }
  const torso = () => { x.beginPath(); x.moveTo(4, 172); x.quadraticCurveTo(8, 124, 42, 113); x.quadraticCurveTo(57, 109, 60, 104); x.lineTo(80, 104); x.quadraticCurveTo(83, 109, 98, 113); x.quadraticCurveTo(132, 124, 136, 172); x.closePath(); };
  torso(); F(TOP);
  x.save(); torso(); x.clip();
  if (t.patron === 'xaspeado'){ /* xersei de punto xaspeado en raias de cores */ const pal = t.xersei.map(c => mix(c, TOP, .25)); for (let y = 102, k = 0; y < 174; y += 6, k++){ x.fillStyle = pal[k % pal.length]; x.fillRect(0, y, 140, 6); }
    for (let i = 0; i < 900; i++){ x.fillStyle = rgba(pal[i % pal.length], .55); x.fillRect(4 + rnd(i * 1.7 + 3) * 132, 104 + rnd(i * 2.9 + 5) * 68, 1.2, .8); } }
  if (t.patron === 'motas' || t.patron === 'encaixe') for (let i = 0; i < 40; i++){ const px = 6 + rnd(i * 3.3 + 1) * 128, py = 112 + rnd(i * 7.7 + 2) * 60; x.fillStyle = t.patCor; x.beginPath(); x.arc(px, py, t.patron === 'motas' ? 1.4 : 1, 0, TAU); x.fill(); }
  if (t.colo === 'traxe'){ x.fillStyle = esc(t.top, .2); x.beginPath(); x.moveTo(56, 104); x.lineTo(70, 150); x.lineTo(84, 104); x.lineTo(96, 112); x.lineTo(76, 172); x.lineTo(64, 172); x.lineTo(44, 112); x.fill(); }
  if (mod){ x.fillStyle = esc(TOP, .22 * kS); for (const pl of [[[96, 112], [124, 130], [136, 172], [100, 172], [108, 140]], [[30, 140], [46, 126], [52, 172], [36, 172]], [[60, 120], [70, 150], [64, 172], [56, 172]]]){ x.beginPath(); pl.forEach((pt, i) => i ? x.lineTo(...pt) : x.moveTo(...pt)); x.fill(); }
    x.fillStyle = esc(TOP, .4 * kS); for (const pl of [[[104, 120], [122, 136], [128, 172], [112, 172]], [[62, 128], [68, 152], [64, 172], [60, 160]]]){ x.beginPath(); pl.forEach((pt, i) => i ? x.lineTo(...pt) : x.moveTo(...pt)); x.fill(); }
    x.fillStyle = cla(TOP, .2); x.beginPath(); x.moveTo(12, 152); x.quadraticCurveTo(18, 126, 40, 117); x.lineTo(34, 128); x.lineTo(26, 146); x.fill(); x.beginPath(); x.moveTo(80, 124); x.lineTo(92, 120); x.lineTo(86, 140); x.fill();
    x.strokeStyle = rgba(esc(TOP, .6), .6); x.lineWidth = .6; for (const [a, b2, c2, d2] of [[46, 130, 50, 160], [90, 130, 96, 158], [108, 128, 116, 150]]){ x.beginPath(); x.moveTo(a, b2); x.quadraticCurveTo(a + 4, (b2 + d2) / 2, c2, d2); x.stroke(); } }
  else { const gt = x.createLinearGradient(0, 0, 140, 0); gt.addColorStop(0, 'rgba(255,255,240,.14)'); gt.addColorStop(.55, 'rgba(255,255,240,0)'); gt.addColorStop(.75, 'rgba(40,10,50,.12)'); gt.addColorStop(1, 'rgba(40,10,50,.3)'); x.fillStyle = gt; x.fillRect(0, 100, 140, 72); }
  x.fillStyle = 'rgba(40,10,40,.25)'; x.beginPath(); x.ellipse(70, 112, 26, 6, 0, 0, TAU); x.fill();
  x.strokeStyle = 'rgba(40,10,40,.22)'; x.lineWidth = .8; x.beginPath(); x.moveTo(30, 150); x.quadraticCurveTo(36, 130, 44, 122); x.moveTo(110, 150); x.quadraticCurveTo(104, 130, 96, 122); x.moveTo(52, 160); x.quadraticCurveTo(58, 150, 60, 140); x.stroke();
  x.restore();
  const lin = esc(t.top, .35);
  if (t.colo === 'barco'){ x.beginPath(); x.moveTo(40, 113); x.quadraticCurveTo(70, 124, 100, 113); x.lineTo(80, 103); x.lineTo(60, 103); x.closePath(); F(Sk);
    x.strokeStyle = Ss2; x.lineWidth = .8; x.beginPath(); x.moveTo(52, 112); x.quadraticCurveTo(60, 114, 66, 112); x.moveTo(74, 112); x.quadraticCurveTo(80, 114, 88, 112); x.stroke();
    x.strokeStyle = esc(t.top, .3); x.lineWidth = 1.6; x.beginPath(); x.moveTo(40, 113); x.quadraticCurveTo(70, 124, 100, 113); x.stroke(); }
  else if (t.colo === 'kimono'){ x.beginPath(); x.moveTo(57, 104); x.lineTo(70, 128); x.lineTo(83, 104); x.closePath(); F(Sk);
    x.strokeStyle = '#ffffff'; x.lineWidth = 3.4; x.beginPath(); x.moveTo(55, 104); x.lineTo(78, 146); x.moveTo(85, 104); x.lineTo(70, 128); x.stroke();
    x.strokeStyle = '#d8dcec'; x.lineWidth = 1; x.beginPath(); x.moveTo(57, 107); x.lineTo(79, 147); x.stroke(); }
  else if (t.colo === 'polo'){ x.beginPath(); x.moveTo(62, 104); x.lineTo(70, 120); x.lineTo(78, 104); x.closePath(); F(Sk);
    x.fillStyle = cla(t.top, .2); x.beginPath(); x.moveTo(58, 102); x.lineTo(70, 120); x.lineTo(50, 116); x.closePath(); x.fill(); x.beginPath(); x.moveTo(82, 102); x.lineTo(70, 120); x.lineTo(90, 116); x.closePath(); x.fill();
    x.strokeStyle = lin; x.lineWidth = .9; x.stroke(); x.beginPath(); x.moveTo(58, 102); x.lineTo(70, 120); x.lineTo(50, 116); x.stroke();
    x.fillStyle = '#f4f4ee'; for (const yy of [126, 134]){ x.beginPath(); x.arc(70, yy, 1.3, 0, TAU); x.fill(); } }
  else if (t.colo === 'traxe'){ x.fillStyle = t.camisa || '#ffffff'; x.beginPath(); x.moveTo(58, 104); x.lineTo(70, 150); x.lineTo(82, 104); x.closePath(); x.fill();
    x.fillStyle = Sk; x.beginPath(); x.moveTo(62, 104); x.lineTo(70, 116); x.lineTo(78, 104); x.closePath(); x.fill();
    x.strokeStyle = '#c8ccd8'; x.lineWidth = .9; x.beginPath(); x.moveTo(60, 104); x.lineTo(70, 118); x.lineTo(80, 104); x.stroke();
    x.strokeStyle = lin; x.lineWidth = 1.2; x.beginPath(); x.moveTo(56, 104); x.lineTo(70, 150); x.lineTo(84, 104); x.stroke(); }
  else if (t.colo === 'camisa'){ x.beginPath(); x.moveTo(62, 104); x.lineTo(70, 118); x.lineTo(78, 104); x.closePath(); F(Sk);
    x.fillStyle = t.gola || cla(t.top, .1); x.beginPath(); x.moveTo(58, 101); x.lineTo(70, 118); x.lineTo(54, 120); x.closePath(); x.fill(); x.beginPath(); x.moveTo(82, 101); x.lineTo(70, 118); x.lineTo(86, 120); x.closePath(); x.fill();
    x.strokeStyle = lin; x.lineWidth = .9; x.beginPath(); x.moveTo(70, 118); x.lineTo(70, 172); x.stroke(); }
  else if (t.colo === 'redondo' || (!t.colo && t.talla === 'bebe')){ x.beginPath(); x.ellipse(70, 104, 12, 6, 0, 0, PI); F(Sk); if (t.xersei){ x.strokeStyle = mix(t.top, '#9aa0b8', .3); x.lineWidth = 3; x.beginPath(); x.ellipse(70, 104, 13.5, 7.5, 0, .05, PI - .05); x.stroke(); } }
  else { x.beginPath(); x.moveTo(58, 104); x.lineTo(70, 130); x.lineTo(82, 104); x.closePath(); F(Sk); x.strokeStyle = lin; x.lineWidth = 1.2; x.beginPath(); x.moveTo(58, 104); x.lineTo(70, 130); x.lineTo(82, 104); x.stroke(); }
  if (t.letra){ x.save(); x.font = "800 22px 'Baloo 2', sans-serif"; x.textAlign = 'center'; x.fillStyle = t.letra; x.strokeStyle = esc(t.top, .4); x.lineWidth = 1; const L = t.letraT || id[0].toUpperCase(); x.strokeText(L, 70, 158); x.fillText(L, 70, 158); x.restore(); }
  if (t.colar){ x.strokeStyle = t.colar; x.lineWidth = 1; x.beginPath(); x.moveTo(60, 106); x.quadraticCurveTo(70, 124, 80, 106); x.stroke(); x.beginPath(); x.arc(70, 117, 2, 0, TAU); F(t.colar); }
  if (o.avental){ x.strokeStyle = '#f4f2ee'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(52, 136); x.lineTo(60, 104); x.moveTo(88, 136); x.lineTo(80, 104); x.stroke();
    x.beginPath(); x.moveTo(48, 134); x.lineTo(92, 134); x.lineTo(98, 172); x.lineTo(42, 172); x.closePath(); F('#fbfaf6'); x.strokeStyle = '#d22a2e'; x.lineWidth = 2; x.stroke();
    x.fillStyle = 'rgba(60,40,80,.14)'; x.fillRect(84, 135, 12, 37); for (let i = 0; i < 3; i++){ x.fillStyle = '#d22a2e'; x.beginPath(); x.arc(60 + i * 10, 150, 2, 0, TAU); x.fill(); } }
  x.restore();
  /* cara de manga: fronte ancha, meixelas suaves e queixo fino (máis redonda nos nenos) */
  const cara = () => { x.beginPath();
    if (kid){ x.moveTo(34, 56); x.bezierCurveTo(34, 16, 106, 16, 106, 56); x.bezierCurveTo(106, 80, 96, 96, 82, 101); x.quadraticCurveTo(70, 105, 58, 101); x.bezierCurveTo(44, 96, 34, 80, 34, 56); }
    else if (mod && home){ x.moveTo(36, 52); x.bezierCurveTo(36, 15, 104, 15, 104, 52); x.bezierCurveTo(104, 74, 100, 88, 90, 98); x.lineTo(75, 107.5); x.quadraticCurveTo(70, 109, 65, 107.5); x.lineTo(50, 98); x.bezierCurveTo(40, 88, 36, 74, 36, 52); }
    else if (mod){ x.moveTo(37, 52); x.bezierCurveTo(36, 15, 104, 15, 103, 52); x.bezierCurveTo(103, 72, 98, 86, 88, 97); x.quadraticCurveTo(78, 107, 70, 108); x.quadraticCurveTo(62, 107, 52, 97); x.bezierCurveTo(42, 86, 37, 72, 37, 52); }
    else if (r90){ x.moveTo(35, 54); x.bezierCurveTo(35, 16, 105, 16, 105, 54); x.bezierCurveTo(105, 74, 99, 86, 89, 96); x.quadraticCurveTo(77, 106, 70, 106); x.quadraticCurveTo(63, 106, 51, 96); x.bezierCurveTo(41, 86, 35, 74, 35, 54); }
    else { const qy = home ? 106 : 104; x.moveTo(35, 54); x.bezierCurveTo(35, 16, 105, 16, 105, 54); x.bezierCurveTo(105, 70, 101, 82, 92, 92); x.quadraticCurveTo(80, qy - 1, 70, qy); x.quadraticCurveTo(60, qy - 1, 48, 92); x.bezierCurveTo(39, 82, 35, 70, 35, 54); }
    x.closePath(); };
  cara(); if (r90 || mod) x.fillStyle = Sk; else { const gf = x.createLinearGradient(40, 24, 100, 104); gf.addColorStop(0, Sl); gf.addColorStop(.45, Sk); gf.addColorStop(1, mix(Sk, Ss, .35)); x.fillStyle = gf; } x.fill();
  x.save(); cara(); x.clip();
  if (mod){ x.fillStyle = Sw; x.beginPath(); for (const [a, b2] of [[94, 20], [100, 34], [97, 44], [103, 58], [98, 70], [101, 80], [91, 95], [82, 106], [80, 112], [112, 112], [112, 20]]) x.lineTo(a, b2); x.fill();
    x.beginPath(); x.moveTo(86, 80); x.lineTo(97, 79); x.lineTo(94, 88); x.lineTo(88, 86); x.fill(); x.beginPath(); x.moveTo(43, 80); x.lineTo(49, 84); x.lineTo(44, 88); x.fill();
    x.fillStyle = rgba(mix(Sw, '#d04030', .25), .55); x.beginPath(); x.ellipse(72, 84.5, 2.6, 1.6, 0, 0, TAU); x.fill();
    x.fillStyle = rgba(Sl, .8); x.beginPath(); x.moveTo(38, 56); x.quadraticCurveTo(38, 76, 46, 88); x.lineTo(42, 76); x.quadraticCurveTo(40, 66, 41, 56); x.fill(); x.fillStyle = Sw;
    x.beginPath(); x.moveTo(70, 76); x.lineTo(74.5, 84); x.lineTo(70, 85.5); x.fill(); x.beginPath(); x.moveTo(56, 101); x.lineTo(70, 109); x.lineTo(84, 101); x.lineTo(84, 112); x.lineTo(56, 112); x.fill(); }
  else { x.fillStyle = rgba(Ss, .85); x.beginPath(); x.moveTo(92, 18); x.quadraticCurveTo(104, 62, 84, 108); x.lineTo(112, 108); x.lineTo(112, 18); x.fill(); }
  x.fillStyle = rgba(Ss, .6); x.beginPath(); x.moveTo(50, 98); x.quadraticCurveTo(70, 110, 90, 98); x.lineTo(90, 110); x.lineTo(50, 110); x.fill();
  if (t.barba){ x.fillStyle = rgba(t.barba, t.barbaLeve ? .32 : .34); x.beginPath(); x.moveTo(37, 70); x.bezierCurveTo(40, 92, 56, 106, 70, 106); x.bezierCurveTo(84, 106, 100, 92, 103, 70); x.lineTo(97, 76); x.quadraticCurveTo(84, 96, 70, 96); x.quadraticCurveTo(56, 96, 43, 76); x.closePath(); x.fill(); }
  let PFr = false;
  const LF = capaPelo('fronte', Hc, (y, P) => { PFr = P.R.length > 0; if (mod){ if (t.lado){ for (const s of [-1, 1]){ y.fillStyle = rgba(t.lado, .8); y.fillRect(s < 0 ? 28 : 98, 40, 14, 30); } }
      if (P.R.length){ for (const [cx, cy, rr] of P.R){ y.fillStyle = rgba(esc(Hc, .45), .85); y.beginPath(); y.arc(cx + rr * .25, cy + rr * .25, rr * .7, 0, TAU); y.fill(); y.strokeStyle = rgba(mix(cla(Hc, .4), '#8ab4a8', .2), .8); y.lineWidth = 1.3; y.beginPath(); y.arc(cx - rr * .05, cy - rr * .05, rr * .6, PI * 1.1, PI * 1.55); y.stroke(); } }
      else bloques(y, P, Hc); return; }
    if (t.lado){ for (const s of [-1, 1]){ const gl = y.createLinearGradient(70 + s * 26, 0, 70 + s * 38, 0); gl.addColorStop(0, rgba(t.lado, 0)); gl.addColorStop(1, rgba(t.lado, .85)); y.fillStyle = gl; y.fillRect(s < 0 ? 28 : 96, 40, 16, 30); } }
    if (!r90){ const gh = y.createLinearGradient(0, 8, 0, 70); gh.addColorStop(0, 'rgba(255,255,255,.1)'); gh.addColorStop(.6, 'rgba(0,0,0,0)'); gh.addColorStop(1, 'rgba(10,0,20,.3)'); y.fillStyle = gh; y.fillRect(0, -10, 140, 180); }
    y.fillStyle = rgba(esc(Hc, .55), r90 ? .8 : .5); y.beginPath(); y.moveTo(90, 8); y.quadraticCurveTo(114, 60, 120, 140); y.lineTo(140, 140); y.lineTo(140, 0); y.fill();
    if (P.R.length){
      for (const [cx, cy, rr] of P.R){ y.strokeStyle = rgba(Hd, .9); y.lineWidth = 1.1; y.beginPath(); y.arc(cx + rr * .15, cy + rr * .15, rr * .55, PI * .15, PI * 1.25); y.stroke();
        y.strokeStyle = rgba(Hl, .85); y.lineWidth = 1.2; y.beginPath(); y.arc(cx - rr * .1, cy - rr * .1, rr * .62, PI * 1.05, PI * 1.55); y.stroke(); }
    } else if (r90 && estilo !== 'bebe'){
      const yb = ['longo', 'longoRaia', 'melena', 'recollido', 'loura'].includes(estilo) ? 26 : 20;
      /* brillo continuo en media lúa, co bordo inferior en picos longos */
      y.fillStyle = rgba(cla(Hl, .55), .9); y.beginPath(); y.moveTo(40, yb + 8); y.quadraticCurveTo(70, yb - 6, 100, yb + 8);
      for (let i = 0; i <= 6; i++){ const px = 100 - i * 10; y.lineTo(px, yb + 8 - Math.sin(i / 6 * PI) * 9 + (i % 2 ? 7 : 0)); }
      y.closePath(); y.fill();
    } else if (estilo !== 'bebe'){
      const yb = ['longo', 'longoRaia', 'melena', 'recollido', 'loura'].includes(estilo) ? 24 : 18;
      y.save(); y.beginPath(); y.rect(0, 0, 140, yb + 10); y.clip(); y.fillStyle = rgba(Hl, .6); y.beginPath(); y.moveTo(36, yb + 6); y.quadraticCurveTo(70, yb - 10, 104, yb + 6);
      for (let i = 0; i <= 10; i++){ const px = 104 - i * 6.8; y.lineTo(px, yb + 6 + (i % 2 ? 6 : 1) - Math.sin(i / 10 * PI) * 7); }
      y.closePath(); y.fill(); y.restore();
    }
    y.strokeStyle = rgba(esc(Hc, .6), .7); y.lineWidth = .7;
    for (const s of P.M){ const rx = (s[0] + s[2]) / 2, ry = (s[1] + s[3]) / 2; y.beginPath(); y.moveTo(lerp(rx, s[4], .2), lerp(ry, s[5], .2)); y.quadraticCurveTo(lerp(rx, s[4], .5) + 1, lerp(ry, s[5], .5), lerp(rx, s[4], .82), lerp(ry, s[5], .82)); y.stroke(); }
  });
  if (mod) x.drawImage(tinta(LF, Sw), 1.5, 5, 140, 170); else { x.globalAlpha = .4; x.drawImage(tinta(LF, Ss2), 2, 4.5, 140, 170); x.globalAlpha = 1; }
  x.restore();
  if (mod) for (const s of [-1, 1]){ x.fillStyle = rgba('#f07a5a', rapaza || kid ? .22 : .12); x.beginPath(); x.ellipse(70 + s * 20, 85, 6.5, 2.6, s * .1, 0, TAU); x.fill(); x.strokeStyle = rgba('#e0604a', .35); x.lineWidth = .5; for (let i = 0; i < 3; i++){ x.beginPath(); x.moveTo(70 + s * 20 - 3 + i * 2.6, 86.4); x.lineTo(70 + s * 20 - 1.6 + i * 2.6, 83.6); x.stroke(); } }
  /* rubor suave */
  if (!mod)
  for (const s of [-1, 1]){ const bx = 70 + s * 20, gb = x.createRadialGradient(bx, 84, .5, bx, 84, 9); gb.addColorStop(0, rgba('#ff6a88', rapaza || kid ? .38 : .16)); gb.addColorStop(1, rgba('#ff6a88', 0)); x.fillStyle = gb; x.beginPath(); x.ellipse(bx, 84, 10, 5, 0, 0, TAU); x.fill();
    if (rapaza || kid){ x.strokeStyle = rgba('#e0506a', .4); x.lineWidth = .55; for (let i = 0; i < 3; i++){ x.beginPath(); x.moveTo(bx - 4 + i * 3, 86); x.lineTo(bx - 2 + i * 3, 82.5); x.stroke(); } } }
  /* ollos de manga: íris grandes con degradado, varios brillos, pálpebra grosa e pestanas */
  const ab = o.abre == null ? 1 : o.abre, mira = o.mira || 0, miraY = o.miraY || 0, EW = kid ? 1.17 : 1.04, EHk = home && !kid ? .84 : 1, ey = kid ? 72 : 70;
  if (mod) for (const s of [-1, 1]){
    /* ollos de ilustración moderna: forma de améndoa, íris grande cortado polas pálpebras, brillo pequeno */
    const ek = home && !kid ? .88 : 1, eg = (kid ? 1.3 : 1.2) * (s > 0 ? .92 : 1); x.save(); x.translate(70 + s * (s > 0 ? 16 : 17.5) - 2, ey); x.scale(s * EW * eg * (kid ? .86 : 1), ek * eg * (kid ? 1.12 : 1));
    const top = (dec ? -7.5 : -9.5) * ab, ox = 12.5, oy = dec ? -3.6 : -2.6;
    const scl = () => { x.beginPath(); x.moveTo(-9.5, 1.5); x.quadraticCurveTo(0, top - 1, ox, oy); x.quadraticCurveTo(4, 7, -9.5, 1.5); x.closePath(); };
    scl(); F('#fbf4ea');
    x.save(); scl(); x.clip(); x.fillStyle = 'rgba(150,140,170,.35)'; x.fillRect(-12, -12, 5, 24); x.fillRect(9, -12, 6, 24);
    const ix = 1.4 + mira * s, iy = .6 + miraY, ri = 7.2;
    x.beginPath(); x.arc(ix, iy, ri, 0, TAU); x.fillStyle = t.ollo; x.fill();
    x.fillStyle = esc(t.ollo, .5); x.beginPath(); x.arc(ix, iy, ri, PI, TAU); x.fill();
    x.fillStyle = rgba(mix(cla(t.ollo, .5), '#ffb070', .35), .85); x.beginPath(); x.ellipse(ix + .5, iy + 4.2, 4.4, 2.4, 0, 0, TAU); x.fill();
    x.fillStyle = '#140a06'; x.beginPath(); x.arc(ix, iy - .2, 2.5, 0, TAU); x.fill();
    x.fillStyle = 'rgba(30,20,40,.4)'; x.beginPath(); x.moveTo(-10, 1); x.quadraticCurveTo(0, top - 1, ox + 1, oy); x.lineTo(ox + 1, oy + 3); x.quadraticCurveTo(0, top + 3, -10, 4); x.fill();
    x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(ix - 2 * s, iy - 2.6, 1.8, 1.3, -.4 * s, 0, TAU); x.fill(); x.globalAlpha = .85; x.beginPath(); x.arc(ix + 3 * s, iy + 2.4, .7, 0, TAU); x.fill(); x.globalAlpha = 1;
    if (o.estrelas){ x.beginPath(); for (let a = 0; a < 8; a++){ const rr = a % 2 ? .6 : 2, an = a / 8 * TAU - PI / 2; x.lineTo(ix + 2 + Math.cos(an) * rr, iy + Math.sin(an) * rr); } x.fill(); }
    x.restore();
    x.fillStyle = '#1a0e0a'; x.beginPath(); x.moveTo(-10, 2); x.quadraticCurveTo(0, top - 2.2, ox + 1, oy - .6); x.lineTo(ox + 2.6, oy - 2.2); x.lineTo(ox + .4, oy + 1.2); x.quadraticCurveTo(0, top + .6, -9, 2.6); x.closePath(); x.fill();
    if (rapaza){ for (const [px, py, dx, dy] of [[ox, oy - .4, 3, -2.6], [ox - 2.6, oy - 1.8, 2.4, -3]]){ x.beginPath(); x.moveTo(px - .8, py + .4); x.lineTo(px + dx, py + dy); x.lineTo(px + .6, py - .3); x.fill(); } }
    x.strokeStyle = rgba('#3a1a12', .9); x.lineWidth = .75; x.beginPath(); x.moveTo(4.5, 4.4); x.quadraticCurveTo(9.5, 3.2, ox - .4, oy + .8); x.stroke();
    x.strokeStyle = estilo === 'bebe' ? rgba(Ss2, .2) : rgba(Ss2, .8); x.lineWidth = .6; x.beginPath(); x.moveTo(-6, top - 3.2); x.quadraticCurveTo(3, top - 5.2, ox - .5, oy - 3.4); x.stroke();
    if (t.rugas){ x.lineWidth = .5; x.beginPath(); x.moveTo(-5, 8.5); x.quadraticCurveTo(2, 10.5, 8, 7.5); x.stroke(); }
    const ce = estilo === 'loura' ? mix(Hc, '#5a3a20', .5) : (estilo === 'gris' ? esc(Hc, .35) : esc(Hc, .2));
    x.strokeStyle = estilo === 'bebe' ? rgba(mix(Sk, Hc, .3), .4) : ce; x.lineWidth = estilo === 'bebe' ? .8 : home && !kid ? 2.2 : 1.2; x.beginPath();
    if (dec){ x.moveTo(-9, -12.5); x.lineTo(1, -14.5); x.lineTo(13, -17.5); } else { x.moveTo(-8.5, -14.5); x.quadraticCurveTo(2, -17.5, 13, -15); } x.stroke();
    x.restore();
  }
  else if (r90) for (const s of [-1, 1]){
    /* ollos de anime dos 90: íris alto de cor plana, sombra superior recta, un brillo grande e pálpebra moi grosa */
    const ek = home && !kid ? .8 : 1, eg = rapaza ? 1.1 : 1; x.save(); x.translate(70 + s * 17, ey); x.scale(s * EW * eg, ek * EW * eg);
    const top = (dec ? -8.5 : -11) * ab, ox = 12, oy = dec ? -5 : -4;
    const scl = () => { x.beginPath(); x.moveTo(-9.5, 1); x.quadraticCurveTo(-4, top, ox, oy); x.lineTo(10.5, 5); x.quadraticCurveTo(0, 8.5, -8.5, 6); x.closePath(); };
    scl(); F('#ffffff');
    x.save(); scl(); x.clip();
    const ix = 1 + mira * s, iy = 1 + miraY, rx = home && !kid ? 5.4 : 7, ry = home && !kid ? 8 : 10.2;
    x.beginPath(); x.ellipse(ix, iy, rx, ry, 0, 0, TAU); x.fillStyle = t.ollo; x.fill();
    x.fillStyle = esc(t.ollo, .45); x.fillRect(ix - rx, iy - ry, rx * 2, ry * .8);
    x.fillStyle = cla(t.ollo, .35); x.beginPath(); x.ellipse(ix, iy + ry * .55, rx * .75, ry * .3, 0, 0, TAU); x.fill();
    x.fillStyle = '#100604'; x.beginPath(); x.ellipse(ix, iy, rx * .38, ry * .42, 0, 0, TAU); x.fill();
    x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(ix - rx * .7, iy - ry * .72, rx * .62, ry * .5, 1.4); x.fill(); x.beginPath(); x.arc(ix + rx * .45, iy + ry * .45, 1.1, 0, TAU); x.fill();
    if (o.estrelas){ x.beginPath(); for (let a = 0; a < 8; a++){ const rr = a % 2 ? .7 : 2.4, an = a / 8 * TAU - PI / 2; x.lineTo(ix + 2 + Math.cos(an) * rr, iy + Math.sin(an) * rr); } x.fill(); }
    x.restore();
    x.strokeStyle = '#140808'; x.lineCap = 'round'; x.lineWidth = 3.4; x.beginPath(); x.moveTo(-10, 1.6); x.quadraticCurveTo(-4, top - .6, ox + .6, oy); x.lineTo(ox + 1.6, oy + 3.4); x.stroke();
    if (rapaza){ x.fillStyle = '#140808'; for (const [px, py, dx, dy] of [[ox - 1, oy - .6, 4.2, -3.6], [ox - 4, oy - 2.4, 3, -4]]){ x.beginPath(); x.moveTo(px - 1, py + .6); x.quadraticCurveTo(px + dx * .5, py + dy * .3, px + dx, py + dy); x.lineTo(px + 1, py - .4); x.fill(); } }
    x.lineWidth = 1.1; x.beginPath(); x.moveTo(3, 7.6); x.quadraticCurveTo(7.5, 6.8, 10.5, 5); x.stroke();
    x.strokeStyle = Ss2; x.lineWidth = .7; x.beginPath(); x.moveTo(-5, top - 2.6); x.quadraticCurveTo(3, top - 4.6, 10, oy - 4); x.stroke();
    const ce = estilo === 'loura' ? mix(Hc, '#5a3a20', .5) : (estilo === 'gris' ? esc(Hc, .35) : esc(Hc, .15));
    x.strokeStyle = estilo === 'bebe' ? rgba(mix(Sk, Hc, .3), .45) : ce; x.lineWidth = estilo === 'bebe' ? .8 : home && !kid ? 3 : 2; x.beginPath();
    if (dec){ x.moveTo(-9, -14); x.lineTo(12, -20); } else { x.moveTo(-8.5, -17.5); x.quadraticCurveTo(2, -21.5, 12, -18.5); } x.stroke();
    x.restore();
  }
  else for (const s of [-1, 1]){
    x.save(); x.translate(70 + s * 17, ey); x.scale(s * EW, EHk * EW);
    const top = (dec ? -10 : -12.5) * ab, ox = 12.5, oy = dec ? -4.2 : -3;
    const scl = () => { x.beginPath(); x.moveTo(-10, 2); x.bezierCurveTo(-7.5, top + 2.5, 5, top, ox, oy); x.quadraticCurveTo(5, 9.5, -10, 2); x.closePath(); };
    scl(); F('#fffdf8');
    x.save(); scl(); x.clip();
    const ix = 1.2 + mira * s, iy = .6 + miraY, gr = x.createLinearGradient(0, iy - 10, 0, iy + 10);
    gr.addColorStop(0, esc(t.ollo, .72)); gr.addColorStop(.38, esc(t.ollo, .25)); gr.addColorStop(.7, t.ollo); gr.addColorStop(1, cla(t.ollo, .55));
    x.beginPath(); x.ellipse(ix, iy, 7.6, 10.4, 0, 0, TAU); x.fillStyle = gr; x.fill();
    x.strokeStyle = rgba(esc(t.ollo, .5), .35); x.lineWidth = .4; for (let i = 0; i < 16; i++){ const a = i / 16 * TAU; x.beginPath(); x.moveTo(ix + Math.cos(a) * 3.6, iy + Math.sin(a) * 5); x.lineTo(ix + Math.cos(a) * 6.8, iy + Math.sin(a) * 9.4); x.stroke(); }
    x.fillStyle = rgba(cla(t.ollo, .8), .55); x.beginPath(); x.ellipse(ix + .4, iy + 6, 5.4, 3.2, 0, 0, TAU); x.fill();
    x.strokeStyle = esc(t.ollo, .75); x.lineWidth = 1.1; x.beginPath(); x.ellipse(ix, iy, 7.6, 10.4, 0, 0, TAU); x.stroke();
    x.fillStyle = '#120806'; x.beginPath(); x.ellipse(ix, iy - .4, 2.7, 4.4, 0, 0, TAU); x.fill();
    x.fillStyle = 'rgba(40,50,110,.42)'; x.beginPath(); x.moveTo(-11, 1.5); x.bezierCurveTo(-7.5, top + 2.5, 5, top, ox + 1, oy); x.lineTo(ox + 1, oy + 4.5); x.bezierCurveTo(5, top + 5, -7.5, top + 6.5, -11, 5); x.fill();
    x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(ix - 2.4 * s, iy - 4.6, 2.2, 3, -.35 * s, 0, TAU); x.fill();
    x.beginPath(); x.arc(ix + 3.4 * s, iy + 4.4, 1.35, 0, TAU); x.fill(); x.globalAlpha = .8; x.beginPath(); x.arc(ix - 3.8 * s, iy + 3.4, .8, 0, TAU); x.fill(); x.globalAlpha = 1;
    if (o.estrelas){ x.beginPath(); const sx = ix + 2.6, sy = iy - 1; for (let a = 0; a < 8; a++){ const rr = a % 2 ? .7 : 2.4, an = a / 8 * TAU - PI / 2; x.lineTo(sx + Math.cos(an) * rr, sy + Math.sin(an) * rr); } x.fill(); }
    x.restore();
    /* liña das pestanas */
    x.fillStyle = '#1c0c0a'; x.beginPath(); x.moveTo(-10.8, 2.6); x.bezierCurveTo(-8, top + 1.6, 5, top - 1.2, ox + 1.2, oy - .6); x.lineTo(ox + .4, oy + 1.4); x.bezierCurveTo(5, top + 1.6, -7.5, top + 3.4, -9.6, 3.4); x.closePath(); x.fill();
    if (rapaza){ for (const [px, py, dx, dy] of [[ox, oy, 4.6, -3.4], [ox - 2.4, oy - 2.2, 3.6, -4.4], [ox - 5.4, oy - 3.6, 2, -4.4]]){ x.beginPath(); x.moveTo(px - 1.2, py + .4); x.quadraticCurveTo(px + dx * .5, py + dy * .3, px + dx, py + dy); x.lineTo(px + .8, py - .6); x.fill(); } }
    else { x.beginPath(); x.moveTo(ox - 1, oy - .8); x.lineTo(ox + 2.6, oy - 2); x.lineTo(ox + .6, oy + .6); x.fill(); }
    x.strokeStyle = rgba('#5a2a24', .8); x.lineWidth = .7; x.beginPath(); x.moveTo(4, 8.4); x.quadraticCurveTo(9, 7.2, ox - 1.2, oy + 3); x.stroke();
    if (rapaza){ x.lineWidth = .6; x.beginPath(); x.moveTo(8, 7.2); x.lineTo(9.6, 9.2); x.moveTo(5, 8.2); x.lineTo(5.8, 10.2); x.stroke(); }
    x.strokeStyle = estilo === 'bebe' ? rgba(Ss2, .25) : Ss2; x.lineWidth = .65; x.beginPath(); x.moveTo(-6.5, top - 2.2); x.quadraticCurveTo(3, top - 5, ox - 1, oy - 4.4); x.stroke();
    if (t.rugas){ x.lineWidth = .5; x.beginPath(); x.moveTo(-6, 10.5); x.quadraticCurveTo(2, 13, 9, 9.5); x.moveTo(ox, oy + 1); x.lineTo(ox + 3.5, oy + 2.4); x.stroke(); }
    /* cella */
    const ce = estilo === 'loura' ? mix(Hc, '#5a3a20', .5) : (estilo === 'gris' ? esc(Hc, .35) : esc(Hc, .15)), cw = estilo === 'bebe' ? .8 : home && !kid ? 2.6 : 1.5;
    x.strokeStyle = estilo === 'bebe' ? rgba(mix(Sk, Hc, .3), .45) : ce; x.lineWidth = cw; x.beginPath();
    if (dec){ x.moveTo(-9, -15); x.quadraticCurveTo(1, -18.5, 13, -21.5); } else { x.moveTo(-8.5, -18.5); x.quadraticCurveTo(2, -23, 13, -19.5); }
    x.stroke(); x.lineWidth = cw * .55; x.beginPath(); if (dec){ x.moveTo(9, -19.8); x.lineTo(14.5, -22.2); } else { x.moveTo(9, -20.8); x.lineTo(14.5, -19); } x.stroke();
    x.restore();
  }
  /* nariz, boca, engurras, barba e pendentes */
  x.strokeStyle = Ss2; x.lineWidth = .8; x.beginPath(); if (mod){ x.moveTo(71, 83.6); x.lineTo(68.6, 85); x.stroke(); } else if (r90){ x.moveTo(73, 78); x.lineTo(75, 84.5); x.lineTo(71.5, 85.5); x.stroke(); } else { x.moveTo(72.5, 80); x.quadraticCurveTo(74, 84, 71, 85); x.stroke(); x.fillStyle = rgba('#ffffff', .5); x.beginPath(); x.ellipse(70.6, 80, .8, 1.6, 0, 0, TAU); x.fill(); }
  if (t.rugas){ x.lineWidth = .6; x.beginPath(); x.moveTo(60, 86); x.quadraticCurveTo(57, 91, 59, 96); x.moveTo(80, 86); x.quadraticCurveTo(83, 91, 81, 96); x.stroke(); }
  if (t.barba){ x.fillStyle = t.barbaLeve ? rgba(t.barba, .32) : mix(t.barba, '#1a0c08', .15); x.beginPath(); x.moveTo(61, 89.5); x.quadraticCurveTo(70, 85.5, 79, 89.5); x.quadraticCurveTo(70, 89, 61, 89.5); x.fill(); if (t.barbaLeve){ } else { x.beginPath(); x.ellipse(70, 101, 5, 2.4, 0, 0, TAU); x.fillStyle = rgba(t.barba, .5); x.fill(); } }
  const my = kid ? 93 : 92;
  x.strokeStyle = mix(t.labios || '#a04848', '#3a1414', .35); x.lineWidth = 1.15; x.beginPath();
  if (o.sorri){ x.moveTo(64.5, my - .5); x.quadraticCurveTo(70, my + 4, 75.5, my - .5); } else if (o.boca === 'aberta'){ x.ellipse(70, my + 1, 3.2, 2.6, 0, 0, TAU); } else if (dec){ x.moveTo(65.5, my + 1); x.quadraticCurveTo(70, my - .3, 75, my + 1.4); } else { x.moveTo(66, my + .5); x.quadraticCurveTo(70, my + 1.8, 74, my + .5); }
  x.stroke(); if (o.boca === 'aberta'){ x.fillStyle = '#7a2a30'; x.fill(); }
  if (t.labios && !o.boca){ x.fillStyle = rgba(t.labios, .25); x.beginPath(); x.ellipse(70, my + 2.6, 3, 1.1, 0, 0, TAU); x.fill(); }
  if (t.aros) for (const s of [-1, 1]){ x.strokeStyle = t.aros; x.lineWidth = 1.2; x.beginPath(); x.arc(70 + s * 35, 82, 4, 0, TAU); x.stroke(); }
  if (t.pendentes === 'colgantes'){ const ag = t.brinco || '#d8d8dc'; x.strokeStyle = ag; x.lineWidth = .9;
    for (const bx of [35.5, 104.5]){ x.beginPath(); x.arc(bx, 78.5, 1.6, 0, TAU); x.stroke(); }
    /* infinito en vertical (esquerda da imaxe) e pluma (dereita) */
    x.lineWidth = .8; x.beginPath(); x.ellipse(35.5, 82.4, 1.2, 1.5, 0, 0, TAU); x.moveTo(36.7, 85.4); x.ellipse(35.5, 85.4, 1.2, 1.5, 0, 0, TAU); x.stroke();
    x.fillStyle = ag; x.beginPath(); x.moveTo(104.5, 80.4); x.quadraticCurveTo(106.4, 84.5, 104.8, 89); x.quadraticCurveTo(102.8, 84.5, 104.5, 80.4); x.fill(); x.strokeStyle = esc(ag, .35); x.lineWidth = .3; x.beginPath(); x.moveTo(104.6, 81); x.lineTo(104.8, 88.6); x.stroke(); }
  else if (t.brinco){ x.fillStyle = t.brinco; for (const bx of [35.5, 104.5]){ x.beginPath(); x.arc(bx, 77, 1.6, 0, TAU); x.fill(); } }   // dous brincos
  /* pelo da fronte */
  x.drawImage(LF, 0, 0, 140, 170);
  if (mod && ['longo', 'longoRaia', 'melena', 'loura', 'recollido', 'degradado', 'revolto'].includes(estilo)){
    for (const [ax, ay, tx, ty, cv] of [[60, 30, 55, 58, 3], [82, 32, 87, 54, -3]]){ x.fillStyle = cla(Hc, .08); x.beginPath(); mecha(x, ax - 1, ay, ax + 1, ay, tx + sw(ax) * .2, ty, cv); x.fill(); } }
  if (mod && estilo !== 'bebe' && !PFr){ x.strokeStyle = esc(Hc, .35); x.lineWidth = .6; for (const [a0, b0, a1, b1, a2, b2] of [[60, 15, 54, 7, 46, 9], [96, 26, 106, 22, 110, 28]]){ x.beginPath(); x.moveTo(a0, b0); x.quadraticCurveTo(a1, b1, a2, b2); x.stroke(); } }
  if (t.lentes){
    const lc = t.lentes.c, red = t.lentes.f === 'redonda', ly = ey + .5;
    const lente = s => { x.beginPath(); if (red) x.ellipse(70 + s * 17, ly, 13, 11.5, 0, 0, TAU); else x.roundRect(70 + s * 17 - 13.5, ly - 7.5, 27, 15.5, 4); };
    for (const s of [-1, 1]){ lente(s); x.fillStyle = 'rgba(220,235,255,.1)'; x.fill(); x.strokeStyle = lc; x.lineWidth = 1.6; x.stroke(); }
    x.strokeStyle = lc; x.lineWidth = 1.3; x.beginPath(); x.moveTo(64, ly - 2); x.quadraticCurveTo(70, ly - 5, 76, ly - 2); x.moveTo(41, ly - 3); x.lineTo(35, ly - 6); x.moveTo(99, ly - 3); x.lineTo(105, ly - 6); x.stroke();
    if (o.brillo != null && o.brillo > -.2 && o.brillo < 1.2){
      x.save(); x.beginPath(); for (const s of [-1, 1]){ if (red) x.ellipse(70 + s * 17, ly, 12, 10.5, 0, 0, TAU); else x.roundRect(70 + s * 17 - 12.5, ly - 6.5, 25, 13.5, 3); } x.clip();
      const bx = lerp(30, 112, o.brillo); x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.moveTo(bx - 4, 56); x.lineTo(bx + 4, 56); x.lineTo(bx - 8, 84); x.lineTo(bx - 16, 84); x.fill();
      x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.moveTo(bx + 7, 56); x.lineTo(bx + 9, 56); x.lineTo(bx - 3, 84); x.lineTo(bx - 5, 84); x.fill();
      x.restore();
    }
  }
  if (o.sombras != null){ x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(30,20,60,.28)';
    for (let i = 0; i < 3; i++){ const bx = ((o.sombras * 260 + i * 110) % 330) - 90; x.beginPath(); x.moveTo(bx, 0); x.lineTo(bx + 34, 0); x.lineTo(bx + 4, 170); x.lineTo(bx - 30, 170); x.fill(); }
    const gl = x.createLinearGradient(0, 0, 140, 0); gl.addColorStop(0, 'rgba(255,230,180,.25)'); gl.addColorStop(.5, 'rgba(255,230,180,0)'); x.fillStyle = gl; x.fillRect(0, 0, 140, 170); x.restore(); }
  if (o.contraluz){ x.save(); x.globalCompositeOperation = 'source-atop'; const gl = x.createLinearGradient(0, 0, 140, 0); gl.addColorStop(0, rgba(o.contraluz, .55)); gl.addColorStop(.18, rgba(o.contraluz, 0)); gl.addColorStop(.82, rgba(o.contraluz, 0)); gl.addColorStop(1, rgba(o.contraluz, .35)); x.fillStyle = gl; x.fillRect(0, 0, 140, 170); x.restore(); }
  if (o.tinte){ x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = o.tinte; x.fillRect(0, 0, 140, 170); x.restore(); }
  if (o.silueta){ x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = o.silueta; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over'; }
  if (mod && !o.silueta){ x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = x.createPattern(graoPintura(), 'repeat'); x.fillRect(0, 0, c.width, c.height); x.restore(); }
  if (mod && !o.silueta) pixeliza(c, '#2a1810'); else { pixeliza(c, o.silueta ? '#ffffff' : null); pixeliza(c, o.silueta ? '#ffffff' : '#1e0e0a'); }
  if (r90 && !o.silueta){ pixeliza(c, '#140808'); }
  /* esvaecido inferior (para que os ombros non rematen nun corte recto) */
  if (o.fundido){ x.setTransform(E, 0, 0, E, 0, 0); x.globalCompositeOperation = 'destination-out'; const gd = x.createLinearGradient(0, 128, 0, 168); gd.addColorStop(0, 'rgba(0,0,0,0)'); gd.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = gd; x.fillRect(0, 128, 140, 42); x.globalCompositeOperation = 'source-over'; }
  c.lw = 140; c.lh = 170;
  return c;
}
let GRAO = null;
function graoPintura(){ if (GRAO) return GRAO; GRAO = lenzo(96, 96); const y = GRAO.getContext('2d');
  for (let i = 0; i < 120; i++){ const x0 = rnd(i * 1.3) * 96, y0 = rnd(i * 2.7) * 96, l = 3 + rnd(i * 5.1) * 9, a = -.9 + rnd(i * 7.3) * .4; y.strokeStyle = rnd(i * 9.9) > .5 ? 'rgba(255,250,235,.022)' : 'rgba(60,20,30,.018)'; y.lineWidth = 2 + rnd(i) * 3; y.beginPath(); y.moveTo(x0, y0); y.lineTo(x0 + Math.cos(a) * l, y0 + Math.sin(a) * l); y.stroke(); }
  return GRAO; }
const cacheB = new Map();
function bustoA(id, o, tt){
  const fr = Math.floor(tt * 12), q = Object.assign({}, o, {tempo: fr / 12});
  if (q.brillo != null) q.brillo = Math.round(q.brillo * 12) / 12;
  if (q.sombras != null) q.sombras = Math.round(q.sombras * 12) / 12;
  const k = id + JSON.stringify(q); if (cacheB.has(k)) return cacheB.get(k);
  const c = busto(id, q); cacheB.set(k, c); if (cacheB.size > 10) cacheB.delete(cacheB.keys().next().value);
  return c;
}
const cacheE = new Map();
function bustoE(id, o = {}){ const k = id + JSON.stringify(o); if (!cacheE.has(k)) cacheE.set(k, busto(id, Object.assign({E: 2}, o))); return cacheE.get(k); }
function pb(img, x, y, sc, rot = 0){ g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); pon(img, -70, -75); g.restore(); }

/* sprite do xogo ampliado con suavizado e alfa binario: bordos limpos para siluetas e planos grandes */
const cacheL = {};
function liso(sp, alto, o = {}, chave = ''){
  const k = chave + alto + JSON.stringify(o); if (cacheL[k]) return cacheL[k];
  const w = alto * 34 / 50, c = lenzoS(w + 10, alto + 10), x = c.getContext('2d', {willReadFrequently: true});
  x.imageSmoothingEnabled = true; x.filter = `blur(${(alto / 50 * S * .45).toFixed(1)}px)`; x.drawImage(sp, 5, 5, w, alto); x.filter = 'none';
  if (o.cor){ x.globalCompositeOperation = 'source-in'; x.fillStyle = o.cor; x.fillRect(0, 0, c.lw, c.lh); x.globalCompositeOperation = 'source-over'; }
  pixeliza(c, o.rim || null); if (o.rim2) { pixeliza(c, o.rim2); pixeliza(c, o.rim2); }
  return cacheL[k] = c;
}

/* ---------- motor 3D mínimo ---------- */
function camara(c){
  const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
  return p => { const x = p[0] - c.x, y = p[1] - c.y, z = p[2] - c.z;
    const X = x * cy - z * sy, Z1 = x * sy + z * cy;
    return [X, y * cp - Z1 * sp, y * sp + Z1 * cp]; };
}
function recorte(ps, n){
  const o = [];
  for (let i = 0; i < ps.length; i++){
    const a = ps[i], b = ps[(i + 1) % ps.length], ia = a[2] >= n, ib = b[2] >= n;
    if (ia) o.push(a);
    if (ia !== ib){ const t = (n - a[2]) / (b[2] - a[2]); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, n]); }
  }
  return o;
}
const proxecta = (q, f) => [W / 2 + q[0] * f / q[2], H / 2 - q[1] * f / q[2]];
function enche(pts){ g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fill(); }
/* pinta polígonos, decoracións (ventás, letreiros) e sprites con profundidade; devolve os puntos de luz */
function pinta3d(cam, polys, fog, fn, ff, op = {}){
  const T0 = camara(cam), esp = !!op.espello, T = esp ? p => T0([p[0], -p[1], p[2]]) : T0, lista = [], luces = [];
  for (const p of polys){
    if (p.pt){ const q = T(p.pt); if (q[2] < .6) continue; lista.push({p, q, z: q[2] + (p.zb || 0)}); continue; }
    if (p.n){ const n = esp ? [p.n[0], -p.n[1], p.n[2]] : p.n, c = esp ? [p.c[0], -p.c[1], p.c[2]] : p.c; if (dot(n, [c[0] - cam.x, c[1] - cam.y, c[2] - cam.z]) >= 0) continue; }
    const cs = p.v.map(T), cl = recorte(cs, .4); if (cl.length < 3) continue;
    let z = 0; for (const q of cs) z += q[2]; z /= cs.length;
    lista.push({p, pts: cl.map(q => proxecta(q, cam.f)), z: z + (p.zb || 0)});
  }
  lista.sort((a, b) => b.z - a.z);
  for (const it of lista){
    const fg = clamp((it.z - (it.p.zb || 0) - fn) / (ff - fn)) * .88;
    if (it.p.pt){ const pp = proxecta(it.q, cam.f); it.p.spr(pp[0], pp[1], cam.f / it.q[2], fg, luces); continue; }
    if (it.p.gr){ let y0 = 1e9, y1 = -1e9; for (const q of it.pts){ if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
      const c = mix(it.p.col, fog, fg), gr = g.createLinearGradient(0, esp ? y1 : y0, 0, esp ? y0 : y1); gr.addColorStop(0, cla(c, it.p.gr * .22)); gr.addColorStop(1, esc(c, it.p.gr * .3)); g.fillStyle = gr; }
    else g.fillStyle = mix(it.p.col, fog, fg);
    enche(it.pts);
    if (it.p.dec) for (const d of it.p.dec){
      const cl = recorte(d.v.map(T), .4); if (cl.length < 3) continue;
      const pts = cl.map(q => proxecta(q, cam.f));
      if (d.tex && pts.length === 4){ if (esp) continue; const [a, b2, , dd] = pts, tx = d.tex; g.save(); g.globalAlpha = 1 - fg;
        g.transform((b2[0] - a[0]) / tx.lw, (b2[1] - a[1]) / tx.lw, (dd[0] - a[0]) / tx.lh, (dd[1] - a[1]) / tx.lh, a[0], a[1]); g.drawImage(tx, 0, 0, tx.lw, tx.lh); g.restore(); continue; }
      g.fillStyle = d.luz ? d.col : mix(d.col, fog, fg); enche(pts);
      if (d.luz && d.glow){ let sx = 0, sy = 0; for (const q of pts){ sx += q[0]; sy += q[1]; } luces.push([sx / pts.length, sy / pts.length, Math.abs(pts[1][0] - pts[0][0]) + 2, d.col]); }
    }
  }
  return luces;
}
function brilloLuces(luces, k = 1){
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const [x, y, r, col] of luces){ const rr = Math.min(12, r * 1.6 * k); if (rr < 1) continue; brillo(x, y, rr, col || '#ffc870', .22); }
  g.restore();
}

/* ---------- Cambados en 3D, estilo fondo de anime ao amencer ---------- */
const LUZ = norm([.28, .3, 1]), REC = norm([-.3, .55, -1]);
let CAMB = null;
function construeCambados(){
  const P = [], obx = {};
  const sombrea = (col, n) => { const d = Math.max(0, dot(n, LUZ)), f = Math.max(0, dot(n, REC)); let c = mix(col, '#4a3470', .44 - .2 * f); if (f > 0) c = mix(c, '#ffd4c4', f * .28); if (d > 0) c = mix(c, '#ffc08a', d * .7); return c; };
  const pol = (v, col, n, extra = {}) => { const c = [0, 1, 2].map(i => v.reduce((s, p) => s + p[i], 0) / v.length); const p = Object.assign({v, c, n, col: n ? sombrea(col, n) : col}, extra); P.push(p); return p; };
  const caixa = (x0, y0, z0, w, h, d, col, gr = 0) => { const x1 = x0 + w, y1 = y0 + h, z1 = z0 + d;
    return {
      fr: pol([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], col, [0, 0, -1], {gr}),
      tr: pol([[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]], col, [0, 0, 1]),
      es: pol([[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]], col, [-1, 0, 0], {gr}),
      de: pol([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], col, [1, 0, 0], {gr}),
      ar: pol([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], col, [0, 1, 0])}; };
  const tellado = (x0, y0, z0, w, d, rh, col) => { const x1 = x0 + w, z1 = z0 + d, zm = z0 + d / 2, y1 = y0 + rh;
    const fr = pol([[x0, y0, z0], [x1, y0, z0], [x1, y1, zm], [x0, y1, zm]], col, norm([0, d / 2, -rh]), {gr: .8});
    const dec = []; for (let k = 1; k < 6; k++){ const u = k / 6, yy = y0 + rh * u, zz = z0 + d / 2 * u; dec.push({v: [[x0, yy, zz - .02], [x1, yy, zz - .02], [x1, yy + .16, zz + .06], [x0, yy + .16, zz + .06]], col: esc(sombrea(col, [0, .7, -.7]), .2)}); }
    dec.push({v: [[x0, y1 - .12, zm - .2], [x1, y1 - .12, zm - .2], [x1, y1 + .05, zm], [x0, y1 + .05, zm]], col: '#ffd8a8', luz: true}); fr.dec = dec;
    pol([[x1, y0, z1], [x0, y0, z1], [x0, y1, zm], [x1, y1, zm]], col, norm([0, d / 2, rh]));
    pol([[x0, y0, z1], [x0, y0, z0], [x0, y1, zm]], esc(col, .1), [-1, 0, 0]);
    pol([[x1, y0, z0], [x1, y0, z1], [x1, y1, zm]], esc(col, .1), [1, 0, 0]); };
  const piramide = (cx, y0, cz, r, hh, col) => { const v = [[cx - r, y0, cz - r], [cx + r, y0, cz - r], [cx + r, y0, cz + r], [cx - r, y0, cz + r]], top = [cx, y0 + hh, cz];
    for (let i = 0; i < 4; i++){ const a = v[i], b = v[(i + 1) % 4]; const mx = (a[0] + b[0]) / 2 - cx, mz = (a[2] + b[2]) / 2 - cz; pol([a, b, top], col, norm([mx, r * r / hh, mz])); } };
  const spr = (pt, f, zb = 0) => P.push({pt, c: pt, spr: f, zb});
  /* serras con néboa */
  const serra = (z, pts, col) => { for (let i = 0; i < pts.length - 1; i++){ const [a, ha] = pts[i], [b, hb] = pts[i + 1]; pol([[a, -2, z], [b, -2, z], [b, hb, z], [a, ha, z]], col); } };
  serra(460, [[-500, 0], [-380, 70], [-260, 40], [-150, 86], [-40, 54], [60, 96], [170, 58], [280, 80], [400, 44], [520, 0]], '#6a4a8a');
  serra(330, [[-340, 0], [-220, 34], [-120, 24], [-20, 46], [90, 28], [200, 42], [340, 0]], '#5a4280');
  serra(240, [[-260, 0], [-170, 16], [-80, 12], [30, 22], [140, 14], [260, 0]], '#4e3c74');
  /* paseo marítimo */
  caixa(-260, -2, 136, 520, 3.2, 12, '#b0a594', .6);
  pol([[-260, 1.21, 148], [260, 1.21, 148], [260, 1.21, 200], [-260, 1.21, 200]], '#9a9080', [0, 1, 0]);
  /* casas con galerías, ventás con marco, cheminés e tellas */
  const paredes = ['#f6f0e4', '#f2e4c8', '#ecdcc2', '#f6ece0', '#e2eaee', '#f4dece', '#e8eed8', '#f0e0e8'], tellas = ['#d0603e', '#c05034', '#d86c42', '#b04a32'];
  obx.dianas = [];
  let X = -150, i = 0;
  while (X < 150){
    let w = 8 + Math.floor(rnd(i * 3.3) * 8), h = 8 + Math.floor(rnd(i * 7.1) * 4) * 3.5;
    if (X >= 13 && X < 38){ X = 38; continue; }
    if (X + w > 13 && X < 13){ w = 13 - X; if (w < 4){ X = 38; continue; } }
    const z0 = 150 + (rnd(i * 2.2) > .7 ? 3 : 0), cor = paredes[i % paredes.length], gal = rnd(i * 5.5) > .55;
    const cx = caixa(X, 1.2, z0, w, h, 11, cor, .7);
    tellado(X - .4, 1.2 + h, z0 - .7, w + .8, 12.4, 3 + rnd(i) * 2, tellas[i % tellas.length]);
    if (rnd(i * 8.8) > .4) caixa(X + w * .7, 1.2 + h + 1.5, z0 + 4, 1.2, 3.4, 1.2, mix(cor, '#8a7a6a', .3));
    const dec = [{v: [[X, 1.2, z0 - .01], [X + w, 1.2, z0 - .01], [X + w, 3.4, z0 - .01], [X, 3.4, z0 - .01]], col: sombrea('#a89e8c', [0, 0, -1])}];
    dec.push({v: [[X, 3.3, z0 - .015], [X + w, 3.3, z0 - .015], [X + w, 3.55, z0 - .015], [X, 3.55, z0 - .015]], col: sombrea('#d8d0c0', [0, 0, -1])});
    for (let fy = 4.8, piso = 0; fy < h - 1; fy += 3.5, piso++){
      if (gal && piso % 2 === 0){ dec.push({v: [[X + .6, fy + .4, z0 - .02], [X + w - .6, fy + .4, z0 - .02], [X + w - .6, fy + 3, z0 - .02], [X + .6, fy + 3, z0 - .02]], col: '#fbfaf6'});
        for (let fx = X + 1; fx < X + w - 1.4; fx += 1.4){ const ac = rnd(fx * 1.3 + fy) > .45; dec.push({v: [[fx, fy + .7, z0 - .03], [fx + 1.1, fy + .7, z0 - .03], [fx + 1.1, fy + 2.7, z0 - .03], [fx, fy + 2.7, z0 - .03]], col: ac ? '#ffd890' : '#5a6a9a', luz: ac, glow: ac && rnd(fx) > .5}); }
        continue; }
      for (let fx = X + 1.4; fx < X + w - 1.8; fx += 3){
        const ac = rnd(fx * 1.7 + fy * 3.1) > .5, wy = fy + 1.2;
        dec.push({v: [[fx - .25, wy - .25, z0 - .02], [fx + 1.75, wy - .25, z0 - .02], [fx + 1.75, wy + 2.25, z0 - .02], [fx - .25, wy + 2.25, z0 - .02]], col: '#fbf8f0'});
        dec.push({v: [[fx, wy, z0 - .03], [fx + 1.5, wy, z0 - .03], [fx + 1.5, wy + 2, z0 - .03], [fx, wy + 2, z0 - .03]], col: ac ? '#ffd98a' : '#4e5a8a', luz: ac, glow: ac});
        if (piso === 0 && rnd(fx * 2.9) > .5) dec.push({v: [[fx - .5, wy - .4, z0 - .04], [fx + 2, wy - .4, z0 - .04], [fx + 2, wy + .3, z0 - .04], [fx - .5, wy + .3, z0 - .04]], col: '#2a2a34'});
      }
    }
    cx.fr.dec = dec;
    if (rnd(i * 9.1) > .35) obx.dianas.push([X + w / 2, 1.2 + h + 2, z0 + 3]);
    X += w + (rnd(i * 4.4) > .8 ? 2 : 0); i++;
  }
  /* Trivi: baixo de granito claro, rótulo azul, balcóns */
  const tz = 149, tv = caixa(14, 1.2, tz, 23, 18, 12, '#f4eee2', .7);
  tellado(13.6, 19.2, tz - .6, 23.8, 13.2, 3.4, '#c85a3c');
  const dT = [{v: [[14, 1.2, tz - .01], [37, 1.2, tz - .01], [37, 6.4, tz - .01], [14, 6.4, tz - .01]], col: sombrea('#dcd2bc', [0, 0, -1])}];
  for (let k = 0; k < 7; k++) dT.push({v: [[14 + k * 3.4, 1.2, tz - .02], [14.25 + k * 3.4, 1.2, tz - .02], [14.25 + k * 3.4, 6.4, tz - .02], [14 + k * 3.4, 6.4, tz - .02]], col: sombrea('#bcb29c', [0, 0, -1])});
  dT.push({v: [[15, 6.6, tz - .03], [36, 6.6, tz - .03], [36, 8.4, tz - .03], [15, 8.4, tz - .03]], col: '#2a5ad8', luz: true});
  dT.push({v: [[21, 8.25, tz - .04], [30, 8.25, tz - .04], [30, 6.75, tz - .04], [21, 6.75, tz - .04]], tex: texto('TRIVI', 26, {fill: ['#ffffff', '#e0ecff'], l1: 2, c1: '#12308a', brillo: false})});
  dT.push({v: [[24, 1.2, tz - .03], [27, 1.2, tz - .03], [27, 5.4, tz - .03], [24, 5.4, tz - .03]], col: '#8a5a2a'});
  for (const fx of [16, 20, 31, 34.5]) dT.push({v: [[fx, 2.2, tz - .03], [fx + 2, 2.2, tz - .03], [fx + 2, 5.4, tz - .03], [fx, 5.4, tz - .03]], col: '#ffd890', luz: true, glow: true});
  for (let fy = 10; fy < 18; fy += 3.6) for (let fx = 15.5; fx < 35; fx += 4.2){
    const ac = rnd(fx + fy * 7) > .3;
    dT.push({v: [[fx - .3, fy - .3, tz - .02], [fx + 2.3, fy - .3, tz - .02], [fx + 2.3, fy + 2.7, tz - .02], [fx - .3, fy + 2.7, tz - .02]], col: '#fbf8f0'});
    dT.push({v: [[fx, fy, tz - .03], [fx + 2, fy, tz - .03], [fx + 2, fy + 2.4, tz - .03], [fx, fy + 2.4, tz - .03]], col: ac ? '#ffd98a' : '#4e5a8a', luz: ac, glow: ac});
    dT.push({v: [[fx - .6, fy - .6, tz - .04], [fx + 2.6, fy - .6, tz - .04], [fx + 2.6, fy - .25, tz - .04], [fx - .6, fy - .25, tz - .04]], col: '#3a3440'});
  }
  tv.fr.dec = dT; obx.trivi = [25.5, 22, tz + 4];
  /* árbore de Nadal ao carón de Trivi */
  const ax = 42, az = 144;
  for (let k = 0; k < 3; k++){ const y0 = 1.2 + k * 4, r = 4.2 - k * 1.1, hh = 6 - k;
    for (let s = 0; s < 8; s++){ const a1 = s / 8 * TAU, a2 = (s + 1) / 8 * TAU, am = (a1 + a2) / 2;
      pol([[ax + Math.sin(a1) * r, y0, az - Math.cos(a1) * r], [ax + Math.sin(a2) * r, y0, az - Math.cos(a2) * r], [ax, y0 + hh, az]], s % 2 ? '#2e8a4a' : '#26743e', norm([Math.sin(am), .5, -Math.cos(am)])); } }
  obx.arbore = [ax, 15.6, az];
  for (let k = 0; k < 18; k++){ const yy = 2 + k * .7, r = (4 - yy * .28) * .9, a = k * 2.1; spr([ax + Math.sin(a) * r, yy, az - Math.abs(Math.cos(a)) * r - .3], (x, y, s, fg, L) => { L.push([x, y, 2.5 + s * .15, ['#ff5a5a', '#ffd23a', '#7ac8ff', '#ffffff'][k % 4]]); g.fillStyle = ['#ff5a5a', '#ffd23a', '#7ac8ff', '#ffffff'][k % 4]; g.fillRect(x - .7, y - .7, 1.4, 1.4); }, -.5); }
  spr(obx.arbore, (x, y, s, fg, L) => { L.push([x, y, 10, '#fff0a0']); estrela(x, y, Math.max(2, s * .5), '#fff4b0'); }, -.6);
  /* igrexa ao fondo */
  caixa(-62, 1.2, 172, 6, 24, 6, '#dcd0b8', .5); piramide(-59, 25.2, 175, 3.4, 7, '#8a8478');
  caixa(-74, 1.2, 168, 14, 12, 14, '#e4dac6', .5); tellado(-74.3, 13.2, 167.4, 14.6, 15.2, 5, '#a84630');
  /* illote de San Sadurniño coa torre */
  const ix = -22, iz = 88;
  for (let s = 0; s < 10; s++){ const a1 = s / 10 * TAU, a2 = (s + 1) / 10 * TAU, am = (a1 + a2) / 2, r1 = 10 + rnd(s) * 2.4, r2 = 10 + rnd((s + 1) % 10) * 2.4;
    pol([[ix + Math.sin(a1) * r1, -1.5, iz - Math.cos(a1) * r1], [ix + Math.sin(a2) * r2, -1.5, iz - Math.cos(a2) * r2], [ix + Math.sin(a2) * 6.5, 2, iz - Math.cos(a2) * 6.5], [ix + Math.sin(a1) * 6.5, 2, iz - Math.cos(a1) * 6.5]], s % 2 ? '#8e8476' : '#7c7468', norm([Math.sin(am), .7, -Math.cos(am)]), {gr: .6}); }
  pol(Array.from({length: 10}, (_, s) => [ix + Math.sin(s / 10 * TAU) * 6.5, 2, iz - Math.cos(s / 10 * TAU) * 6.5]).reverse(), '#7a9a5a', [0, 1, 0]);
  const to = caixa(ix - 2.5, 2, iz - 2.5, 5, 12, 5, '#c0b6a2', .8);
  const pedra = []; for (let r = 0; r < 10; r++) pedra.push({v: [[ix - 2.5, 2.6 + r * 1.2, iz - 2.51], [ix + 2.5, 2.6 + r * 1.2, iz - 2.51], [ix + 2.5, 2.7 + r * 1.2, iz - 2.51], [ix - 2.5, 2.7 + r * 1.2, iz - 2.51]], col: sombrea('#9a9080', [0, 0, -1])});
  pedra.push({v: [[ix - .4, 8, iz - 2.52], [ix + .4, 8, iz - 2.52], [ix + .4, 10.4, iz - 2.52], [ix - .4, 10.4, iz - 2.52]], col: '#2a2430'}, {v: [[ix - .6, 2, iz - 2.52], [ix + .6, 2, iz - 2.52], [ix + .6, 4.4, iz - 2.52], [ix - .6, 4.4, iz - 2.52]], col: '#2a2430'});
  to.fr.dec = pedra;
  for (const [dx, dz] of [[-2.5, -2.5], [1.3, -2.5], [-2.5, 1.3], [1.3, 1.3]]) caixa(ix + dx, 14, iz + dz, 1.2, 1.4, 1.2, '#b8ae98');
  caixa(ix - 9, 2, iz - 1, 6, 3, 1.4, '#aca290');
  obx.torre = [ix, 15, iz];
  /* barcas con mastro */
  for (const [bx, bz, bc] of [[-60, 118, '#f4f2ee'], [-6, 126, '#2a6ad8'], [70, 122, '#d8402e'], [110, 112, '#f4f2ee'], [-100, 124, '#f2c14e']]){
    caixa(bx, -.4, bz, 4.4, 1.2, 1.6, bc); caixa(bx + 1.2, .8, bz + .3, 1.6, .9, 1, '#ece6d8');
    spr([bx + 2.2, 6, bz + .8], (x, y, s) => { g.fillStyle = '#4a3a3a'; g.fillRect(x - .3, y, .8, 5.2 * s); }, .2); }
  /* farolas e grilandas de luces no paseo */
  const fz = 137.6;
  for (let fx = -140; fx <= 140; fx += 14){
    spr([fx, 6, fz], (x, y, s, fg, L) => { g.fillStyle = mix('#2a2a38', '#c8a0b0', fg); g.fillRect(x - .25 * s, y, .5 * s, 4.8 * s); g.fillStyle = '#fff0c0'; g.beginPath(); g.arc(x, y, Math.max(.8, .45 * s), 0, TAU); g.fill(); L.push([x, y, 4 + s, '#ffd890']); }, -.3);
    for (let k = 1; k < 8; k++){ const u = k / 8, col = ['#ff5a5a', '#ffd23a', '#7ac8ff', '#9aff8a'][k % 4];
      spr([fx + u * 14, 5.6 - Math.sin(u * PI) * 1.2, fz - .2], (x, y, s, fg, L) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, Math.max(.6, .18 * s), 0, TAU); g.fill(); if (s > 2) L.push([x, y, 2 + s * .4, col]); }, -.3); }
  }
  /* árbores do paseo */
  for (let fx = -133; fx <= 140; fx += 28){ if (fx > 8 && fx < 46) continue;
    spr([fx, 1.2, 141], (x, y, s, fg) => { const c1 = mix('#2e7a4a', '#c890a8', fg), c2 = mix('#4aa060', '#e8b0b0', fg);
      g.fillStyle = mix('#5a3a2a', '#c890a8', fg); g.fillRect(x - .2 * s, y - 3 * s, .4 * s, 3 * s);
      g.fillStyle = c1; g.beginPath(); g.arc(x, y - 4.2 * s, 2.2 * s, 0, TAU); g.arc(x - 1.4 * s, y - 3.2 * s, 1.5 * s, 0, TAU); g.arc(x + 1.5 * s, y - 3.3 * s, 1.6 * s, 0, TAU); g.fill();
      g.fillStyle = c2; g.beginPath(); g.arc(x + .6 * s, y - 4.8 * s, 1.3 * s, 0, TAU); g.arc(x + 1.8 * s, y - 3.8 * s, .8 * s, 0, TAU); g.fill(); }); }
  obx.P = P; return obx;
}
let CEO_AM = null, CEO_MA = null, CEO_NO = null, REF = null;
const PAL_AM = {sombra: '#9a5a9e', medio: '#ea8a9a', luz: '#ffc49a', borde: '#fff2d0'};
const PAL_MA = {sombra: '#a8bcd8', medio: '#e4eef8', luz: '#ffffff', borde: null};
function ceoEMar(cam, b, T){
  const hz = proxecta(T([cam.x + Math.sin(cam.yaw) * 1e5, 0, cam.z + Math.cos(cam.yaw) * 1e5]), cam.f)[1];
  const ox = -cam.yaw * 420 - 210;
  g.imageSmoothingEnabled = true; pon(CEO_AM, ox, hz - CEO_AM.lh + 2, CEO_AM.lw, CEO_AM.lh);
  g.fillStyle = '#16206a'; g.fillRect(-200, hz - CEO_AM.lh - 600, W + 400, 602);
  const sq = T([cam.x + LUZ[0] * 1e5, cam.y + 1e5 * .02, cam.z + LUZ[2] * 1e5]);
  let sol = null;
  if (sq[2] > 0){ sol = proxecta(sq, cam.f); sol[1] = Math.max(sol[1], hz - 22);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++){ const a = i / 9 * TAU + b * .05, w = .05 + rnd(i) * .05; g.fillStyle = 'rgba(255,200,150,.05)'; g.beginPath(); g.moveTo(sol[0], sol[1]); g.lineTo(sol[0] + Math.cos(a - w) * 500, sol[1] + Math.sin(a - w) * 500); g.lineTo(sol[0] + Math.cos(a + w) * 500, sol[1] + Math.sin(a + w) * 500); g.fill(); }
    brillo(sol[0], sol[1], 120, '#ffb070', .35); brillo(sol[0], sol[1], 46, '#fff0c0', .7);
    g.restore(); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(sol[0], sol[1], 11, 0, TAU); g.fill(); }
  /* mar */
  const gm = g.createLinearGradient(0, hz, 0, hz + 190); gm.addColorStop(0, '#f6b49a'); gm.addColorStop(.06, '#c48aae'); gm.addColorStop(.4, '#4a5a9e'); gm.addColorStop(1, '#1a2460');
  g.fillStyle = gm; g.fillRect(-200, hz, W + 400, 800);
  return {hz, sol};
}
function auga(cam, b, T, cs){
  /* reflexo da vila con ondas */
  if (!REF) REF = lenzo(W * S, H * S);
  const rx = REF.getContext('2d'); rx.setTransform(1, 0, 0, 1, 0, 0); rx.clearRect(0, 0, REF.width, REF.height); rx.setTransform(g.getTransform());
  const g0 = g; g = rx; pinta3d(cam, CAMB.P, '#e8a0a0', 40, 430, {espello: true}); g = g0;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  const hzD = Math.max(0, Math.floor((cs.hz - 6) * S)), tt = b * BT;
  for (let y = hzD; y < H * S; y += 4){ const d = (y - hzD) / (H * S); const dx = Math.sin(y * .11 + tt * 5) * (1.5 + d * 14) + Math.sin(y * .031 - tt * 2) * d * 6; g.globalAlpha = .46 - d * .2; g.drawImage(REF, 0, y, W * S, 4, dx, y, W * S, 4); }
  g.restore(); g.globalAlpha = 1;
  const gt = g.createLinearGradient(0, cs.hz, 0, H + 40); gt.addColorStop(0, 'rgba(240,150,150,.12)'); gt.addColorStop(1, 'rgba(20,30,90,.4)'); g.fillStyle = gt; g.fillRect(-200, cs.hz, W + 400, 600);
  if (cs.sol){ const gs = g.createLinearGradient(0, cs.hz, 0, H + 60); gs.addColorStop(0, 'rgba(255,225,170,.75)'); gs.addColorStop(1, 'rgba(255,200,140,0)'); g.fillStyle = gs; g.fillRect(cs.sol[0] - 20, cs.hz, 40, 400); }
  /* escintileo */
  const fr = Math.floor(b * 4);
  for (let iz = 0; iz < 30; iz++) for (let ixx = 0; ixx < 26; ixx++){
    const k = iz * 26 + ixx, wx = (ixx - 15) * 9 + rnd(k) * 9 + Math.round(cam.x / 9) * 9, wz = 4 + iz * 3.4 + rnd(k * 1.3) * 3 + Math.floor(cam.z / 3.4) * 3.4;
    const q = T([wx, 0, wz]); if (q[2] < 1) continue;
    const p = proxecta(q, cam.f); if (p[0] < -10 || p[0] > W + 10 || p[1] < cs.hz || p[1] > H + 10) continue;
    const near = cs.sol ? clamp(1 - Math.abs(p[0] - cs.sol[0]) / 80) : 0;
    if (rnd(k * 7.7 + fr) < .6 - near * .45) continue;
    const len = Math.max(1, 22 / q[2] * (cam.f / 100));
    g.fillStyle = near > .1 ? rgba('#fff4d0', .55 + near * .45) : rgba('#c8d4ff', clamp(.5 - q[2] / 230)); g.fillRect(p[0], p[1], len, .8);
  }
}
/* gaivotas que cruzan o ceo */
function gaivotas(b, hz, n = 6, col = '#2a2048'){
  const tt = b * BT; g.strokeStyle = col; g.lineWidth = 1.1; g.lineCap = 'round';
  for (let i = 0; i < n; i++){ const x = ((rnd(i) * 600 + tt * (24 + i * 4)) % 620) - 70, y = hz - 60 - rnd(i * 3) * 80 + Math.sin(tt * 1.5 + i) * 6, s = 3 + rnd(i * 5) * 3, a = Math.sin(tt * 9 + i * 2) * .8;
    g.beginPath(); g.moveTo(x - s, y - a * s); g.quadraticCurveTo(x - s * .4, y - s * .4, x, y); g.quadraticCurveTo(x + s * .4, y - s * .4, x + s, y - a * s); g.stroke(); }
}
function camKeys(keys, b){
  let i = 0; while (i < keys.length - 2 && b > keys[i + 1].b) i++;
  const k1 = keys[i], k2 = keys[i + 1], k0 = keys[Math.max(0, i - 1)], k3 = keys[Math.min(keys.length - 1, i + 2)];
  const u = clamp((b - k1.b) / (k2.b - k1.b)), o = {};
  for (const f of ['x', 'y', 'z', 'yaw', 'pitch', 'roll', 'f']){
    const p0 = k0[f], p1 = k1[f], p2 = k2[f], p3 = k3[f];
    o[f] = .5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
  }
  return o;
}

/* ---------- rúa de Vigo en 3D (noite, luces de Nadal) ---------- */
let VIGO = null;
function construeVigo(){
  const P = [];
  const pol = (v, col, n, extra = {}) => { const c = [0, 1, 2].map(i => v.reduce((s, p) => s + p[i], 0) / v.length); const p = Object.assign({v, c, n, col}, extra); P.push(p); return p; };
  const spr = (pt, f, zb = 0) => P.push({pt, c: pt, spr: f, zb});
  for (let z = -40; z < 420; z += 20){ pol([[-5, 0, z], [5, 0, z], [5, 0, z + 20], [-5, 0, z + 20]], '#3a3a4e', null, {zb: 900});
    for (const s of [-1, 1]) pol([[s * 5, .25, z], [s * 9, .25, z], [s * 9, .25, z + 20], [s * 5, .25, z + 20]].map(p => s < 0 ? p : p), '#6a6474', null, {zb: 890}); }
  const cores = ['#a8a2ac', '#b4aa9c', '#9c98a8', '#b0a698', '#c2b8a8'];
  for (const s of [-1, 1]){
    let z = -40, i = s > 0 ? 50 : 0;
    while (z < 420){ const w = 10 + Math.floor(rnd(i * 2.3) * 3) * 3, h = 14 + Math.floor(rnd(i * 4.1) * 4) * 3, col = cores[i % cores.length], xf = s * 9;
      const v = s < 0 ? [[xf, 0, z + w], [xf, 0, z], [xf, h, z], [xf, h, z + w]] : [[xf, 0, z], [xf, 0, z + w], [xf, h, z + w], [xf, h, z]];
      const fr = pol(v, col, [-s, 0, 0], {gr: .9});
      pol(s < 0 ? [[xf, h, z], [xf - 2, h, z], [xf - 2, h, z + w], [xf, h, z + w]] : [[xf, h, z + w], [xf + 2, h, z + w], [xf + 2, h, z], [xf, h, z]], esc(col, .4), null);
      const dec = [], q = (z0, z1, y0, y1, col2, luz, glow) => dec.push({v: s < 0 ? [[xf + .02, y0, z1], [xf + .02, y0, z0], [xf + .02, y1, z0], [xf + .02, y1, z1]] : [[xf - .02, y0, z0], [xf - .02, y0, z1], [xf - .02, y1, z1], [xf - .02, y1, z0]], col: col2, luz, glow});
      q(z + .6, z + w - .6, .3, 3.2, '#ffd890', true, true);
      q(z + .3, z + w - .3, 3.3, 4, ['#d8402e', '#2a8a4a', '#2a5ad8', '#c88a20'][i % 4], true);
      q(z, z + w, 4.6, 5, '#e8e2d8');
      const gal = rnd(i * 6.6) > .4;
      for (let y = 6; y < h - 2; y += 3.2){
        if (gal) q(z + .6, z + w - .6, y - .2, y + 2.4, '#f6f4ee');
        for (let zz = z + 1; zz < z + w - 1.4; zz += 2.2){ const ac = rnd(zz * 1.3 + y * 2.7 + s) > .45; q(zz, zz + 1.5, y, y + 2, ac ? '#ffc870' : '#2a3466', ac, ac && rnd(zz) > .5); }
      }
      fr.dec = dec;
      z += w; i++; }
  }
  /* grilandas que cruzan a rúa e motivos de estrela */
  for (let z = 0; z < 420; z += 16){
    for (let k = 0; k <= 16; k++){ const u = k / 16, x = -9 + u * 18, y = 8.6 - Math.sin(u * PI) * 1.8, col = k % 2 ? '#fff2c0' : '#ffd23a';
      spr([x, y, z], (sx, sy, s, fg, L) => { g.fillStyle = col; g.beginPath(); g.arc(sx, sy, Math.max(.5, .13 * s), 0, TAU); g.fill(); L.push([sx, sy, 1.5 + s * .35, col]); }); }
    if ((z / 16) % 2 === 0) spr([0, 5.8, z], (sx, sy, s, fg, L) => { L.push([sx, sy, s * 2, '#ffe680']); g.strokeStyle = '#ffe680'; g.lineWidth = Math.max(.6, .12 * s); g.beginPath();
      for (let a = 0; a <= 10; a++){ const an = a / 10 * TAU - PI / 2, r = (a % 2 ? .45 : 1.1) * s; g.lineTo(sx + Math.cos(an) * r, sy + Math.sin(an) * r); } g.closePath(); g.stroke(); });
  }
  /* xente nas beirarrúas */
  for (let k = 0; k < 40; k++){ const s = rnd(k * 3) > .5 ? 1 : -1, x = s * (6 + rnd(k * 5) * 2), z = rnd(k * 7) * 400, gorro = rnd(k * 9) > .55, bolsa = rnd(k * 11) > .5, hh = 1.6 + rnd(k) * .3;
    spr([x, 0, z], (sx, sy, sc, fg) => { const c = mix('#141838', '#2a3a7a', fg); g.fillStyle = c; g.beginPath(); g.roundRect(sx - .3 * sc, sy - hh * sc, .6 * sc, hh * sc * .86, .25 * sc); g.fill(); g.beginPath(); g.arc(sx, sy - hh * sc - .1 * sc, .22 * sc, 0, TAU); g.fill();
      if (gorro){ g.fillStyle = '#d22a2e'; g.beginPath(); g.moveTo(sx - .24 * sc, sy - hh * sc - .2 * sc); g.lineTo(sx + .24 * sc, sy - hh * sc - .2 * sc); g.lineTo(sx + .4 * sc, sy - hh * sc - .6 * sc); g.fill(); }
      if (bolsa){ g.fillStyle = ['#d8402e', '#f2c14e', '#2a8a4a'][k % 3]; g.fillRect(sx + .3 * sc, sy - hh * sc * .5, .3 * sc, .35 * sc); } }); }
  return {P};
}

/* ---------- recursos preparados ---------- */
let CAL = null, CALv = null, COC = null, BOKEH = null;
function prepara(){
  if (listo) return; listo = true;
  grade = lenzo(W * S, H * S); { const x = grade.getContext('2d'); const gr = x.createLinearGradient(0, 0, W * S, H * S); gr.addColorStop(0, 'rgba(255,236,210,.55)'); gr.addColorStop(.5, 'rgba(128,128,128,0)'); gr.addColorStop(1, 'rgba(40,50,110,.55)'); x.fillStyle = gr; x.fillRect(0, 0, W * S, H * S); }
  vinheta = lenzo(W * S, H * S); { const x = vinheta.getContext('2d'); const gr = x.createRadialGradient(W, H, H * .9, W, H, W * 1.25); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(10,4,24,.5)'); x.fillStyle = gr; x.fillRect(0, 0, W * S, H * S); }
  /* folla do calendario */
  CAL = lenzoS(96, 124, 3); { const x = CAL.getContext('2d');
    x.fillStyle = '#fbf6ea'; x.fillRect(0, 0, 96, 124); const gp = x.createLinearGradient(0, 30, 0, 124); gp.addColorStop(0, 'rgba(255,255,255,0)'); gp.addColorStop(1, 'rgba(200,180,140,.25)'); x.fillStyle = gp; x.fillRect(0, 30, 96, 94);
    x.fillStyle = '#d22a2e'; x.fillRect(0, 0, 96, 30); x.fillStyle = '#ff6a5a'; x.fillRect(0, 0, 96, 3); x.fillStyle = '#a81e22'; x.fillRect(0, 27, 96, 3);
    for (const cx of [24, 72]){ x.fillStyle = '#5a1012'; x.beginPath(); x.arc(cx, 8, 3.2, 0, TAU); x.fill(); x.fillStyle = '#d8d8e0'; x.fillRect(cx - 1, -1, 2, 9); }
    const m = texto('DECEMBRO', 13, {fill: ['#ffffff', '#ffe4d4'], l1: 1.4, c1: '#6a0e10', esp: 1, brillo: false}); x.drawImage(m, 48 - m.lw / 2, 12.5, m.lw, m.lh);
    const n = texto('24', 66, {fill: ['#4a2e28', '#1a0e0c'], l1: 0, brillo: false}); x.drawImage(n, 48 - n.lw / 2, 22, n.lw, n.lh);
    x.fillStyle = '#2a8a3a'; x.beginPath(); x.ellipse(82, 110, 7, 3, -.5, 0, TAU); x.fill(); x.beginPath(); x.ellipse(72, 112, 7, 3, .4, 0, TAU); x.fill();
    x.fillStyle = '#e8262e'; for (const [bx, by] of [[77, 108], [80, 112], [75, 113]]){ x.beginPath(); x.arc(bx, by, 2, 0, TAU); x.fill(); }
    x.fillStyle = '#ffffff'; x.fillRect(76, 107, .8, .8); }
  CALv = lenzoS(96, 124, 2); { const x = CALv.getContext('2d'); x.fillStyle = '#e8e0cc'; x.fillRect(0, 0, 96, 124); x.fillStyle = '#d8ceb6'; for (let y = 8; y < 124; y += 12) x.fillRect(6, y, 84, .7); x.fillStyle = '#b81e22'; x.fillRect(0, 0, 96, 30); }
  /* cociña de Trivi, desenfocada coma un fondo de anime */
  COC = lenzoS(W, H, 1); { const x = COC.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#fbeccc'); gr.addColorStop(1, '#e8b07a'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    x.fillStyle = '#ffffff'; for (let y = 90; y < 200; y += 14) for (let X = 0; X < W; X += 14){ x.fillStyle = (X / 14 + y / 14) % 7 === 0 ? '#8ab0e0' : '#fbf6ee'; x.fillRect(X + 1, y + 1, 12, 12); }
    x.fillStyle = '#b07a48'; x.fillRect(0, 0, 260, 84); x.fillStyle = '#c88e58'; for (let X = 6; X < 260; X += 64) x.fillRect(X, 6, 56, 72); x.fillStyle = '#e8c090'; for (let X = 54; X < 260; X += 64) x.fillRect(X, 36, 3, 14);
    x.fillStyle = '#fffaf0'; x.fillRect(300, 10, 150, 120); const gv = x.createLinearGradient(0, 14, 0, 126); gv.addColorStop(0, '#8ac8ff'); gv.addColorStop(1, '#ffe0b0'); x.fillStyle = gv; x.fillRect(306, 16, 66, 108); x.fillRect(378, 16, 66, 108);
    x.fillStyle = '#f4f0e8'; x.fillRect(0, 196, W, 10); x.fillStyle = '#8a5a34'; x.fillRect(0, 206, W, 64);
    x.fillStyle = '#4a7a3a'; for (let k = 0; k < 6; k++){ x.beginPath(); x.ellipse(318 + k * 6, 128, 5, 10, (k - 3) * .3, 0, TAU); x.fill(); }
    x.fillStyle = '#3a3440'; for (const X of [120, 160, 196]){ x.fillRect(X, 84, 2, 18); x.beginPath(); x.arc(X + 1, 110, 9, 0, TAU); x.fill(); }
    const pq = lenzo(W / 6, H / 6), px = pq.getContext('2d'); px.imageSmoothingEnabled = true; px.drawImage(COC, 0, 0, pq.width, pq.height);
    x.clearRect(0, 0, W, H); x.imageSmoothingEnabled = true; x.drawImage(pq, 0, 0, W, H);
    x.globalCompositeOperation = 'lighter'; const gl = x.createLinearGradient(300, 0, 120, H); gl.addColorStop(0, 'rgba(255,230,180,.35)'); gl.addColorStop(1, 'rgba(255,230,180,0)'); x.fillStyle = gl;
    x.beginPath(); x.moveTo(300, 10); x.lineTo(450, 10); x.lineTo(260, H); x.lineTo(60, H); x.fill(); x.globalCompositeOperation = 'source-over'; }
  BOKEH = Array.from({length: 30}, (_, i) => ({x: rnd(i * 7) * W, y: rnd(i * 11) * H, r: 5 + rnd(i) * 18, c: ['#ffe0a0', '#ffc080', '#fff4d8', '#ffb0a0'][i % 4], a: .12 + rnd(i * 5) * .22}));
  /* ceos */
  CEO_AM = ceoCanvas(900, 380, [[0, '#121a5e'], [.3, '#38358a'], [.55, '#9a55a0'], [.75, '#f07a80'], [.9, '#ffb47a'], [1, '#ffe8b8']],
    [{x: 120, y: 250, w: 220, h: 70, s: 1, lx: .6, ly: .6}, {x: 380, y: 300, w: 260, h: 60, s: 2, lx: .3, ly: .7}, {x: 640, y: 230, w: 240, h: 90, s: 3, lx: -.5, ly: .6}, {x: 820, y: 290, w: 180, h: 55, s: 4, lx: -.6, ly: .6},
     {x: 250, y: 150, w: 160, h: 40, s: 5, lx: .4, ly: .8}, {x: 560, y: 120, w: 200, h: 46, s: 6, lx: 0, ly: .9}, {x: 60, y: 200, w: 120, h: 30, s: 7, lx: .5, ly: .6},
     {cirro: true, x: 300, y: 60, w: 220, col: 'rgba(255,170,190,.35)'}, {cirro: true, x: 600, y: 80, w: 180, col: 'rgba(255,180,200,.3)'}], PAL_AM, 120);
  CEO_MA = ceoCanvas(900, 200, [[0, '#2a72d8'], [.55, '#6ab6f2'], [1, '#d8eefa']],
    [{x: 100, y: 120, w: 200, h: 70, s: 11}, {x: 360, y: 90, w: 160, h: 50, s: 12}, {x: 560, y: 140, w: 260, h: 80, s: 13}, {x: 800, y: 100, w: 180, h: 60, s: 14}, {x: 220, y: 40, w: 120, h: 26, s: 15}, {x: 700, y: 40, w: 140, h: 30, s: 16}], PAL_MA);
  CEO_NO = ceoCanvas(560, 300, [[0, '#04071e'], [.5, '#0e1650'], [1, '#2a3a86']], [], PAL_AM, 220);
  CAMB = construeCambados(); VIGO = construeVigo(); preparaLogo();
}

/* ======================= ESCENAS ======================= */
/* 1 · Prólogo: a folla do calendario cae na escuridade e estampa contra a cámara (0–8,25) */
function esc1(b){
  const gb = g.createRadialGradient(W / 2, 40, 10, W / 2, H / 2, W * .8); gb.addColorStop(0, '#1a1428'); gb.addColorStop(1, '#05040a'); g.fillStyle = gb; g.fillRect(-20, -20, W + 40, H + 40);
  const fz = clamp((b - 4) / 4);
  g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, `rgba(255,200,140,${.1 + fz * .12})`); gr.addColorStop(1, 'rgba(255,200,140,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(W / 2 - 26, -10); g.lineTo(W / 2 + 26, -10); g.lineTo(W / 2 + 180, H); g.lineTo(W / 2 - 180, H); g.fill();
  for (let i = 0; i < 26; i++){ const px = rnd(i) * W + Math.sin(b * .4 + i) * 14, py = (rnd(i * 3) * H - b * (3 + rnd(i * 5) * 5) + H * 4) % H, r = 2 + rnd(i * 9) * 9; brillo(px, py, r, i % 3 ? '#ffd8a0' : '#ffb0c8', .18 + rnd(i * 7) * .2); }
  for (let i = 0; i < 60; i++){ const px = (rnd(i * 2.2) * W + Math.sin(b * .5 + i) * 10), py = (rnd(i * 3.3) * H + b * (4 + rnd(i * 5) * 8)) % H; g.fillStyle = rgba('#ffe8c0', .3 + rnd(i * 7) * .5); g.fillRect(px, py, .8, .8); }
  g.restore();
  const cai = eo(b / 6), ali = eio((b - 5.6) / 1.6), ven = ei((b - 7.2) / .8);
  const x = Math.sin(b * .8) * 70 * (1 - ali), y = lerp(300, 0, cai) * (1 - ali), z = lerp(lerp(440, 190, ali), 58, ven);
  const rx = (Math.sin(b * 1.25) * .95 + .35) * (1 - ali), ry = Math.sin(b * .9 + 1) * .8 * (1 - ali), rz = Math.sin(b * 1.1) * .45 * (1 - ali), curl = Math.sin(b * 2.1) * 16 * (1 - ali);
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz), f = 320;
  const pt = (u, v) => { let X = u, Y = -v, Z = curl * Math.sin(PI * (v / 124 + .5)) * .7 + curl * .3 * (u / 48) * (u / 48);
    let a = X * cz - Y * sz, bb = X * sz + Y * cz; X = a; Y = bb; a = Y * cx - Z * sx; bb = Y * sx + Z * cx; Y = a; Z = bb; a = X * cy + Z * sy; bb = -X * sy + Z * cy; X = a; Z = bb;
    return [W / 2 + (X + x) * f / (Z + z), H / 2 - (Y + y) * f / (Z + z)]; };
  /* sombra suave da folla */
  const c0 = pt(0, 0); g.save(); g.globalAlpha = .35 * (1 - ven); brillo(c0[0] + 10, c0[1] + 18, 60 * 190 / z, '#000000', .6); g.restore();
  const N = 30;
  for (let i = 0; i < N; i++){
    const v0 = -62 + 124 * i / N, v1 = -62 + 124 * (i + 1) / N;
    const A = pt(-48, v0), B = pt(48, v0), C = pt(-48, v1), D = pt(48, v1);
    const cr = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]), fr = cr > 0, img = fr ? CAL : CALv;
    const sh = 124 / N, k = img.width / 96;
    g.save();
    if (fr) g.transform((B[0] - A[0]) / 96, (B[1] - A[1]) / 96, (C[0] - A[0]) / sh, (C[1] - A[1]) / sh, A[0], A[1]);
    else g.transform((A[0] - B[0]) / 96, (A[1] - B[1]) / 96, (D[0] - B[0]) / sh, (D[1] - B[1]) / sh, B[0], B[1]);
    g.drawImage(img, 0, 124 * i / N * k, 96 * k, (sh + .5) * k, 0, 0, 96, sh + .5);
    g.restore();
    const lado = Math.abs(cr) / Math.max(1, Math.hypot(B[0] - A[0], B[1] - A[1]) * Math.hypot(C[0] - A[0], C[1] - A[1]));
    g.fillStyle = `rgba(30,10,40,${clamp(.5 - lado * .5 + (fr ? 0 : .15))})`; enche([A, B, D, C]);
  }
  if (b > 7.55){ radiais(W / 2, H / 2, 46, b, 'rgba(255,255,255,.9)', 150, 1.4); }
}

/* 2 · O ollo de Áurea tras as lentes rosas (8,25–12) */
function esc2(b){
  const k = b - 8.25;
  if (ESTILO === '3d' && window.B3D) return esc2_3d(b, k);
  return esc2Anime(b);
}
/* primeiro plano do ollo de Áurea co modelado 3D: recorte do busto (sen ollos nin lentes) e ollo e lentes en vectorial, nítidos a calquera zoom */
let CROP_OLLO = null;
function esc2_3d(b, k){
  const t = B3D.axustes('aurea'), ex = 54, ey = 74;
  if (!CROP_OLLO){ CROP_OLLO = B3D.busto('aurea', {E: 12, vista: [20, 48, 70, 52], sinOllos: true, sinLentes: true}); }
  const z = 1 + k * .035 + ei((k - 3.2) / .55) * 1.6, U = 10.5 * z;
  g.save(); g.translate(W / 2 + 6, H / 2 + 4); g.rotate(-.04); g.scale(U, U); g.translate(-ex, -ey);
  g.drawImage(CROP_OLLO, 20, 48, 70, 52);
  const kE = U * S, ab = k < .2 ? 0 : eback((k - .2) / .9), mx = Math.sin(k * 1.4) * 5 + eo((k - 2.2) / .3) * 14;
  B3D.ollo(g, kE, t, -1, ex, ey, {ab: Math.min(1, ab), mira: mx * .05, expr: 'decidida'});
  B3D.lentes(g, kE, t);
  /* escintileo que cruza a lente */
  if (k > 1.5 && k < 2.6){ const bx = lerp(ex - 16, ex + 16, (k - 1.5) / 1.1); g.save(); g.beginPath(); g.ellipse(ex, ey, 10.6, 9.6, 0, 0, TAU); g.clip();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(bx, ey - 12); g.lineTo(bx + 2.4, ey - 12); g.lineTo(bx - 5, ey + 12); g.lineTo(bx - 7.4, ey + 12); g.fill();
    g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(bx + 3.6, ey - 12); g.lineTo(bx + 4.2, ey - 12); g.lineTo(bx - 3.2, ey + 12); g.lineTo(bx - 3.8, ey + 12); g.fill(); g.restore(); }
  g.restore();
  /* profundidade de campo: viñeta suave cara aos bordos */
  const vg = g.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 300); vg.addColorStop(0, 'rgba(40,10,20,0)'); vg.addColorStop(1, 'rgba(40,10,20,.35)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  if (k > .9 && k < 1.6) for (let i = 0; i < 5; i++) estrela(150 + i * 40, 90 + Math.sin(i) * 30, 6, '#ffffff', 1 - (k - .9) / .7);
  if (k > 3.1) radiais(W / 2, H / 2, 40, b, 'rgba(255,255,255,.75)', 110);
}
function esc2Anime(b){
  const k = b - 8.25, t = NPR.T.aurea, Sk = t.skin;
  const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, cla(Sk, .18)); gr.addColorStop(.55, Sk); gr.addColorStop(1, mix(Sk, '#c0506a', .35));
  g.fillStyle = gr; g.fillRect(-20, -20, W + 40, H + 40);
  const z = 1 + k * .035 + ei((k - 3.2) / .55) * 1.6;
  g.save(); g.translate(W / 2, H / 2 + 10); g.scale(z, z); g.rotate(-.04);
  g.fillStyle = rgba('#ff7a90', .3); g.beginPath(); g.ellipse(80, 120, 120, 30, 0, 0, TAU); g.fill();
  g.strokeStyle = rgba('#e0506a', .45); g.lineWidth = 3; for (let i = 0; i < 6; i++){ g.beginPath(); g.moveTo(10 + i * 22, 130); g.lineTo(24 + i * 22, 112); g.stroke(); }
  g.strokeStyle = mix(t.hair, '#6a4420', .5); g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(-150, -112); g.quadraticCurveTo(0, -150, 170, -118); g.stroke();
  const ab = k < .2 ? 0 : eback((k - .2) / .9), top = -112 * ab;
  g.strokeStyle = mix(Sk, '#902c40', .45); g.lineWidth = 3; g.beginPath(); g.moveTo(-100, top - 22); g.quadraticCurveTo(10, top - 52, 130, -40); g.stroke();
  const scl = () => { g.beginPath(); g.moveTo(-128, 8); g.quadraticCurveTo(0, top - 6, 136, -12); g.quadraticCurveTo(20, 86, -128, 8); };
  scl(); g.fillStyle = '#fffdf8'; g.fill();
  g.save(); scl(); g.clip();
  const mx = Math.sin(k * 1.4) * 5 + eo((k - 2.2) / .3) * 14, pup = 1 - .3 * eo((k - .5) / .8);
  const gi = g.createLinearGradient(0, -80, 0, 80); gi.addColorStop(0, esc(t.ollo, .6)); gi.addColorStop(.45, t.ollo); gi.addColorStop(.8, cla(t.ollo, .35)); gi.addColorStop(1, cla(t.ollo, .6));
  g.beginPath(); g.ellipse(mx, 4, 64, 80, 0, 0, TAU); g.fillStyle = gi; g.fill();
  g.strokeStyle = rgba(esc(t.ollo, .5), .5); g.lineWidth = 1.2; for (let i = 0; i < 40; i++){ const a = i / 40 * TAU; g.beginPath(); g.moveTo(mx + Math.cos(a) * 26, 4 + Math.sin(a) * 32); g.lineTo(mx + Math.cos(a) * 60, 4 + Math.sin(a) * 76); g.stroke(); }
  g.fillStyle = rgba('#ffd890', .25); g.beginPath(); g.ellipse(mx, 40, 44, 26, 0, 0, TAU); g.fill();
  g.lineWidth = 5; g.strokeStyle = esc(t.ollo, .65); g.beginPath(); g.ellipse(mx, 4, 64, 80, 0, 0, TAU); g.stroke();
  g.beginPath(); g.ellipse(mx, 8, 24 * pup, 32 * pup, 0, 0, TAU); g.fillStyle = '#140806'; g.fill();
  g.fillStyle = rgba('#a8d0ff', .35); g.fillRect(mx + 14, -30, 18, 26); g.fillStyle = rgba('#ffffff', .3); g.fillRect(mx + 22, -30, 2, 26); g.fillRect(mx + 14, -18, 18, 2);
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(mx - 24, -34, 17, 22, -.3, 0, TAU); g.fill(); g.beginPath(); g.arc(mx + 28, 34, 7, 0, TAU); g.fill(); g.beginPath(); g.arc(mx - 6, 50, 3, 0, TAU); g.fill();
  g.fillStyle = rgba('#5a6ab0', .35); g.beginPath(); g.moveTo(-140, 0); g.quadraticCurveTo(0, top - 6, 140, -14); g.lineTo(140, 10); g.quadraticCurveTo(0, top + 26, -140, 22); g.fill();
  g.restore();
  g.strokeStyle = '#2a1410'; g.lineWidth = 15; g.beginPath(); g.moveTo(-130, 8); g.quadraticCurveTo(0, top - 8, 138, -12); g.stroke();
  g.fillStyle = '#2a1410'; for (let i = 0; i < 4; i++){ const bx = 100 + i * 11, by = -14 - i * 3 + top * .04; g.beginPath(); g.moveTo(bx - 5, by + 4); g.quadraticCurveTo(bx + 14, by - 10, bx + 22 + i * 4, by - 26 - i * 4); g.lineTo(bx + 5, by); g.fill(); }
  g.strokeStyle = '#2a1410'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(52, 52); g.quadraticCurveTo(108, 40, 132, -4); g.stroke();
  g.strokeStyle = t.lentes.c; g.lineWidth = 12; g.beginPath(); g.arc(4, 8, 214, 0, TAU); g.stroke();
  g.strokeStyle = cla(t.lentes.c, .5); g.lineWidth = 3; g.beginPath(); g.arc(4, 8, 210, PI * 1.1, PI * 1.45); g.stroke();
  if (k > 1.5 && k < 2.6){ const bx = lerp(-260, 260, (k - 1.5) / 1.1); g.save(); g.beginPath(); g.arc(4, 8, 206, 0, TAU); g.clip();
    g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(bx, -220); g.lineTo(bx + 40, -220); g.lineTo(bx - 80, 230); g.lineTo(bx - 120, 230); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(bx + 60, -220); g.lineTo(bx + 70, -220); g.lineTo(bx - 50, 230); g.lineTo(bx - 60, 230); g.fill(); g.restore(); }
  g.restore();
  for (let i = 0; i < 5; i++){
    const y0 = -20 + i * 24, ph = b * BT * 5 + i;
    const c1 = [120 + Math.sin(ph) * 30, y0 + 40], c2 = [260 + Math.cos(ph * 1.2) * 40, y0 + 10 + Math.sin(ph) * 20], e = [W + 30, y0 - 20 + Math.sin(ph * .8) * 30];
    g.lineCap = 'round';
    g.strokeStyle = esc(t.hair, .3); g.lineWidth = 16 - i; g.beginPath(); g.moveTo(-30, y0); g.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], e[0], e[1]); g.stroke();
    g.strokeStyle = t.hair; g.lineWidth = 11 - i; g.stroke();
    g.strokeStyle = t.hl; g.lineWidth = 2; g.beginPath(); g.moveTo(-30, y0 - 3); g.bezierCurveTo(c1[0], c1[1] - 3, c2[0], c2[1] - 3, e[0], e[1] - 3); g.stroke();
  }
  if (k > .9 && k < 1.6) for (let i = 0; i < 5; i++) estrela(150 + i * 40, 90 + Math.sin(i) * 30, 6, '#ffffff', 1 - (k - .9) / .7);
  if (k > 3.1) radiais(W / 2, H / 2, 40, b, 'rgba(255,255,255,.75)', 110);
}

/* fondo da cociña con bokeh */
function cociña(b){
  g.imageSmoothingEnabled = true; pon(COC, 0, 0, W, H);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const p of BOKEH){ const y = p.y - b * 2 % H; brillo(p.x + Math.sin(b * .3 + p.r) * 6, (y + H) % H, p.r, p.c, p.a); }
  g.restore();
}
/* 3a · Áurea ata o mandil (12–14) */
function esc3a(b){
  const k = b - 12, tt = b * BT, imp = k < 1;
  if (imp){
    g.fillStyle = '#ff2e4e'; g.fillRect(-20, -20, W + 40, H + 40);
    g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(W * .58, -20); g.lineTo(W + 20, -20); g.lineTo(W + 20, H + 20); g.lineTo(W * .3, H + 20); g.fill();
    radiais(W / 2, 140, 64, b, '#1a0a14', 120, 1.2);
  } else cociña(b);
  const sc = imp ? 1.08 - k * .05 : 1.02 - (k - 1) * .03, bs = bustoA('aurea', {avental: true, vento: imp ? 1 : .35, expr: 'picara', silueta: imp ? '#12080e' : null, brillo: imp ? null : (k - 1.15) * 2.5, contraluz: imp ? null : '#fff0c0'}, tt);
  const D3 = ESTILO === '3d'; g.save(); g.translate(W / 2, D3 ? 140 : 168); g.scale(sc * (D3 ? 1.7 : 2), sc * (D3 ? 1.7 : 2)); g.rotate(imp ? -.05 : .02); pon(bs, -70, -75); g.restore();
  const sw = Math.sin(k * 18) * (imp ? 1 : .3);
  g.lineCap = 'round';
  if (!D3) for (const s of [-1, 1]){
    const cinta = (dy = 0) => { g.beginPath(); g.moveTo(W / 2 + s * 90, H + 10 + dy); g.bezierCurveTo(W / 2 + s * 130, 250 + sw * 14 + dy, W / 2 + s * 170, 270 - sw * 20 + dy, W / 2 + s * (210 + sw * 20), 236 + sw * 26 + dy); };
    if (imp){ g.strokeStyle = '#ffffff'; g.lineWidth = 6; cinta(); g.stroke(); }
    else { /* cinta do mandil en volume: sombra, corpo e brillo */ g.strokeStyle = 'rgba(40,20,30,.25)'; g.lineWidth = 8; cinta(2.5); g.stroke(); g.strokeStyle = '#dcd8d2'; g.lineWidth = 7; cinta(); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 3; cinta(-1.4); g.stroke(); }
    if (imp){ g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; for (let j = 1; j < 4; j++){ g.beginPath(); g.moveTo(W / 2 + s * (150 + j * 18), 214 + j * 6); g.quadraticCurveTo(W / 2 + s * (176 + j * 18), 244, W / 2 + s * (150 + j * 18), 272); g.stroke(); } }
  }
  if (!imp && k > 1.15 && k < 1.8) for (let i = 0; i < 7; i++) estrela(W / 2 + Math.cos(i * 1.1) * 60, 220 + Math.sin(i * 1.7) * 24, 7 - i % 3 * 2, '#fff8d0', 1 - (k - 1.15) / .65);
}

function reloxo(cx, cy, r, h, m){
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill(); g.strokeStyle = '#2a2a3a'; g.lineWidth = Math.max(1.6, r * .14); g.stroke();
  g.fillStyle = '#2a2a3a'; for (let i = 0; i < 12; i++){ const a = i / 12 * TAU, q = i % 3 ? .9 : 1.6; g.fillRect(cx + Math.sin(a) * (r - 4) - q / 2, cy - Math.cos(a) * (r - 4) - q / 2, q, q); }
  const ah = ((h % 12) + m / 60) / 12 * TAU, am = m / 60 * TAU;
  g.lineCap = 'round'; g.lineWidth = r * .16; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ah) * r * .5, cy - Math.cos(ah) * r * .5); g.stroke();
  g.strokeStyle = '#d22a2e'; g.lineWidth = r * .1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(am) * r * .78, cy - Math.cos(am) * r * .78); g.stroke();
}

/* 4 · Cambados en 3D: a estrela estoupa en 11 raios, voo e título (18–30) */
const CAM4 = [
  {b: 18, x: 0, y: 3, z: -40, yaw: .02, pitch: .5, roll: .08, f: 250},
  {b: 20, x: 0, y: 4, z: -18, yaw: 0, pitch: .3, roll: .03, f: 250},
  {b: 22, x: 2, y: 5, z: 36, yaw: -.1, pitch: .07, roll: -.12, f: 240},
  {b: 23.4, x: -7, y: 6, z: 80, yaw: -.16, pitch: .03, roll: -.22, f: 220},
  {b: 24.2, x: -2, y: 8, z: 95, yaw: -.02, pitch: .1, roll: 0, f: 240},
  {b: 30, x: 5, y: 11, z: 104, yaw: .03, pitch: .12, roll: 0, f: 250},
  {b: 35, x: 7, y: 12, z: 108, yaw: .04, pitch: .13, roll: 0, f: 252}];
const ESTRELA = [0, 90, 160];
function esc4(bR){
  const b = bR - 13, cam = camKeys(CAM4, b);
  g.save(); g.translate(W / 2, H / 2); g.rotate(cam.roll); g.translate(-W / 2, -H / 2);
  const T = camara(cam), cs = ceoEMar(cam, b, T);
  gaivotas(b, cs.hz);
  auga(cam, b, T, cs);
  const luces = pinta3d(cam, CAMB.P, '#e8a0a0', 40, 430);
  brilloLuces(luces);
  const P = p => { const q = T(p); return q[2] > .5 ? proxecta(q, cam.f) : null; };
  const ep = P(ESTRELA);
  g.save(); g.globalCompositeOperation = 'lighter';
  if (b < 20.2 && ep){ const pu = 1 + Math.sin(b * 9) * .2, r = (b < 20 ? 8 + (b - 18) * 6 : 40) * pu;
    brillo(ep[0], ep[1], r * 3, '#fff0b0', .6); estrela(ep[0], ep[1], r * .7, '#ffffff'); }
  if (b >= 20 && ep && b < 21){ const u = (b - 20); g.strokeStyle = `rgba(255,255,255,${1 - u})`; g.lineWidth = 4; g.beginPath(); g.arc(ep[0], ep[1], u * 160, 0, TAU); g.stroke(); }
  const di = CAMB.dianas, sel = [0, 2, 3, 5, 7, 8, 10, 12, 13, 15, 17].map(i => di[i % di.length]);
  sel[5] = CAMB.trivi;
  sel.forEach((d, i) => {
    const b0 = 20 + i * .17, u = clamp((b - b0) / .45); if (u <= 0) return;
    const fin = u >= 1 ? clamp((b - b0 - .45) / 1.2) : 0; if (fin >= 1) return;
    const cab = [lerp(ESTRELA[0], d[0], ei(u)), lerp(ESTRELA[1], d[1], ei(u)), lerp(ESTRELA[2], d[2], ei(u))], col = ['#ffd23a', '#ff6ad0', '#5ad8ff', '#7aff8a'][i % 4];
    const a = P(ESTRELA), c = P(cab); if (!a || !c) return;
    const al = u < 1 ? 1 : 1 - fin;
    g.strokeStyle = rgba(col, .3 * al); g.lineWidth = 9; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke();
    g.strokeStyle = rgba(col, .6 * al); g.lineWidth = 4; g.stroke();
    g.strokeStyle = `rgba(255,255,255,${.95 * al})`; g.lineWidth = 1.5; g.stroke();
    if (u >= 1){ const dp = P(d); if (dp){ g.strokeStyle = rgba(col, 1 - fin); g.lineWidth = 3; g.beginPath(); g.ellipse(dp[0], dp[1], fin * 40, fin * 14, 0, 0, TAU); g.stroke(); brillo(dp[0], dp[1], 24 * (1 - fin), '#ffffff', .9); } }
  });
  if (cs.sol){ const dx = W / 2 - cs.sol[0], dy = H / 2 - cs.sol[1];
    for (const [f, r, c] of [[.4, 8, '#ffc0e8'], [.8, 16, '#a0dcff'], [1.25, 6, '#fff0b0'], [1.7, 28, '#ffa0c8']]){ brillo(cs.sol[0] + dx * f, cs.sol[1] + dy * f, r, c, .25); }
  }
  g.restore();
  g.restore();
  if (b > 22.6 && b < 23.9) horizontais(50, b * BT, 2400, 'rgba(255,255,255,.6)');
  difusion(.2);
  if (b >= 23.5) logo(bR, 36.5);
}
/* 5 · Verónica: estrada cara a Caldas, primeiro plano e tarxeta (30–38) */
const ARV = Array.from({length: 30}, (_, i) => ({z: i * 16 + rnd(i) * 10, lado: rnd(i * 3) > .45 ? 1 : -1, off: 2.6 + rnd(i * 5) * 3, t: rnd(i * 7)}));
function esc5(b){
  const k = b - 30, tt = b * BT, pos = tt * 95, curv = Math.sin(tt * .9) * .0035, roll = Math.sin(tt * .9) * -.05;
  g.save(); g.translate(W / 2, H / 2); g.rotate(roll); g.translate(-W / 2, -H / 2);
  const hz = 112, f = 220, camH = 1.15;
  g.imageSmoothingEnabled = true; pon(CEO_MA, -210 - curv * 9000 - tt * 4, hz - CEO_MA.lh + 4, CEO_MA.lw, CEO_MA.lh); g.fillStyle = '#2a72d8'; g.fillRect(-60, -80, W + 120, hz - CEO_MA.lh + 84);
  /* sol e destello */
  g.save(); g.globalCompositeOperation = 'lighter'; brillo(70, 24, 150, '#fff0c0', .5); brillo(70, 24, 40, '#ffffff', .9);
  for (let i = 0; i < 7; i++){ const a = i / 7 * TAU + tt * .2; g.fillStyle = 'rgba(255,250,220,.06)'; g.beginPath(); g.moveTo(70, 24); g.lineTo(70 + Math.cos(a - .05) * 400, 24 + Math.sin(a - .05) * 400); g.lineTo(70 + Math.cos(a + .05) * 400, 24 + Math.sin(a + .05) * 400); g.fill(); } g.restore();
  /* serras en capas con néboa */
  for (const [k2, col, amp, yo, fq] of [[.3, '#8ab4c8', 22, 18, .012], [.55, '#6a9a8a', 14, 9, .02], [.8, '#4e8a5a', 8, 3, .035]]){
    g.fillStyle = col; g.beginPath(); g.moveTo(-60, hz + 2);
    for (let x = -60; x <= W + 60; x += 6) g.lineTo(x, hz - yo - Math.abs(Math.sin((x + curv * 6000 * k2) * fq)) * amp - Math.sin((x + curv * 6000 * k2) * fq * 3.3) * amp * .25);
    g.lineTo(W + 60, hz + 2); g.fill();
    if (k2 > .5){ g.fillStyle = esc(col, .15); for (let x = -60; x <= W + 60; x += 9){ const yy = hz - yo * .6 - Math.abs(Math.sin((x * 1.7 + curv * 6000 * k2) * fq)) * amp * .6; g.beginPath(); g.arc(x, yy + 3, 4, 0, TAU); g.fill(); } }
  }
  g.fillStyle = '#f4f2ec'; for (let i = 0; i < 6; i++){ const x = ((i * 97 - curv * 3000) % 560 + 560) % 560 - 40; g.fillRect(x, hz - 6, 4, 3); g.fillStyle = '#c0563a'; g.fillRect(x - .5, hz - 7, 5, 1.3); g.fillStyle = '#f4f2ec'; }
  const cen = z => W / 2 + curv * z * f * .9;
  for (let y = H + 30; y > hz; y--){
    const dy = y - hz, z = camH * f / dy, fo = clamp(z / 70), ph = Math.floor((z + pos) / 3) % 2;
    const c = cen(z), hw = 2.1 * f / z, rm = .28 * f / z;
    g.fillStyle = mix(ph ? '#5cae4c' : '#52a044', '#cfe8f6', fo * .85); g.fillRect(-60, y, W + 120, 1.05);
    g.fillStyle = mix('#ececec', '#cfe8f6', fo * .8); g.fillRect(c - hw - rm, y, hw * 2 + rm * 2, 1.05);
    g.fillStyle = mix(ph ? '#6a6c78' : '#646672', '#cfe8f6', fo * .8); g.fillRect(c - hw, y, hw * 2, 1.05);
    if (ph) { g.fillStyle = mix('#f8f8f2', '#cfe8f6', fo); g.fillRect(c - .07 * f / z, y, Math.max(.6, .14 * f / z), 1.05); }
  }
  /* biondas metálicas á dereita */
  { const pts = []; for (let z = 1.6; z < 90; z *= 1.08) pts.push(z);
    g.fillStyle = '#b8c0cc'; g.beginPath(); pts.forEach((z, i) => { const x = cen(z) + 2.8 * f / z, y = hz + (camH - .8) * f / z; i ? g.lineTo(x, y) : g.moveTo(x, y); });
    for (let i = pts.length - 1; i >= 0; i--){ const z = pts[i]; g.lineTo(cen(z) + 2.8 * f / z, hz + (camH - .6) * f / z); } g.fill();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .8; g.beginPath(); pts.forEach((z, i) => { const x = cen(z) + 2.8 * f / z, y = hz + (camH - .78) * f / z; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
    g.fillStyle = '#5a606a'; for (let z0 = 2 - (pos % 2); z0 < 60; z0 += 2){ const z = Math.max(1.6, z0), x = cen(z) + 2.8 * f / z; g.fillRect(x - .3, hz + (camH - .8) * f / z, Math.max(.6, .08 * f / z), .8 * f / z); } }
  const obs = ARV.map(a => ({z: ((a.z - pos) % 480 + 480) % 480 + 2, a})).concat([{z: 3 + (1 - clamp((k - .3) / 1.7)) * 120, radar: true}]).filter(o => o.z > 1.5 && o.z < 170).sort((a, b2) => b2.z - a.z);
  for (const o of obs){
    const s = f / o.z, y = hz + camH * f / o.z, fo = clamp(o.z / 130);
    if (o.radar){ if (k > 2.2) continue; const x = cen(o.z) + 3.4 * s; g.fillStyle = '#8a8a94'; g.fillRect(x - .05 * s, y - 2.6 * s, Math.max(1, .1 * s), 2.6 * s);
      g.fillStyle = '#2a5ad8'; g.beginPath(); g.roundRect(x - .45 * s, y - 3.4 * s, .9 * s, .9 * s, .1 * s); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(.5, .05 * s); g.stroke(); g.fillStyle = '#ffffff';
      g.fillRect(x - .25 * s, y - 3.1 * s, .5 * s, .3 * s); g.fillRect(x - .08 * s, y - 3.2 * s, .18 * s, .12 * s);
      /* a patrulla aparcada no arcén (a mesma que logo persegue a lagosta) */
      { const px = x + 1.6 * s, w2 = 2.6 * s, h2 = .9 * s; g.fillStyle = '#f4f4f2'; g.beginPath(); g.roundRect(px - w2 / 2, y - h2, w2, h2 * .75, .15 * s); g.fill(); g.beginPath(); g.roundRect(px - w2 * .3, y - h2 * 1.45, w2 * .62, h2 * .6, .2 * s); g.fill();
        g.fillStyle = '#2a4ab8'; g.fillRect(px - w2 / 2, y - h2 * .55, w2, h2 * .18); g.fillStyle = '#9ab8d8'; g.fillRect(px - w2 * .24, y - h2 * 1.36, w2 * .5, h2 * .42);
        g.fillStyle = '#1a1a1e'; for (const dx of [-.3, .3]){ g.beginPath(); g.arc(px + dx * w2, y - h2 * .2, h2 * .26, 0, TAU); g.fill(); }
        const fl = Math.floor(tt * 6) % 2; g.fillStyle = fl ? '#3a7aff' : '#ffd23a'; g.fillRect(px - w2 * .12, y - h2 * 1.62, w2 * .24, h2 * .18);
        g.save(); g.globalCompositeOperation = 'lighter'; brillo(px, y - h2 * 1.55, 1.6 * s, fl ? '#3a7aff' : '#ffd23a', .6); g.restore(); }
      continue; }
    if (o.a.lado > 0 && o.a.off < 3.4) continue;
    const x = cen(o.z) + o.a.lado * (o.a.off + 2.2) * s, th = (4.6 + o.a.t * 2.4) * s;
    g.fillStyle = mix('#e8e0d0', '#cfe8f6', fo); g.fillRect(x - .1 * s, y - th, Math.max(.6, .2 * s), th);
    g.fillStyle = mix('#b8a890', '#cfe8f6', fo); g.fillRect(x - .1 * s, y - th * .5, Math.max(.3, .08 * s), th * .3);
    for (const [dx, dy, r, c] of [[0, 0, 1, '#2e6a5a'], [-.5, .3, .7, '#3a7a6a'], [.5, .5, .65, '#2a5a4e'], [.2, -.4, .55, '#5a9a86'], [-.3, -.2, .4, '#7ab8a0']]){
      g.fillStyle = mix(c, '#cfe8f6', fo); g.beginPath(); g.ellipse(x + dx * s, y - th + dy * s, r * s, r * 1.6 * s, 0, 0, TAU); g.fill(); }
  }
  g.restore();
  coche(W / 2 + Math.sin(tt * .9) * 8, 236 + Math.sin(tt * 14) * .8, tt, k);
  horizontais(30, tt, 1500, 'rgba(255,255,255,.55)', 0, 80); horizontais(30, tt, 1500, 'rgba(255,255,255,.55)', 200, H);
  difusion(.25);
  if (k > 1.9 && k < 2.3){ g.fillStyle = `rgba(255,255,255,${1 - (k - 1.9) / .4})`; g.fillRect(0, 0, W, H); }
}
function coche(cx, cy, tt, k){
  const c = '#dcc6a0';
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(cx, cy + 4, 66, 8, 0, 0, TAU); g.fill();
  g.fillStyle = '#16161c'; g.beginPath(); g.roundRect(cx - 55, cy - 13, 17, 17, 3); g.roundRect(cx + 38, cy - 13, 17, 17, 3); g.fill();
  const gb = g.createLinearGradient(0, cy - 46, 0, cy - 4); gb.addColorStop(0, cla(c, .4)); gb.addColorStop(.45, c); gb.addColorStop(1, esc(c, .3));
  g.fillStyle = gb; g.beginPath(); g.roundRect(cx - 58, cy - 46, 116, 42, 9); g.fill();
  g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(cx - 54, cy - 44, 108, 1.5);
  g.fillStyle = 'rgba(120,170,230,.25)'; g.beginPath(); g.moveTo(cx - 56, cy - 30); g.quadraticCurveTo(cx, cy - 36, cx + 56, cy - 30); g.lineTo(cx + 56, cy - 26); g.quadraticCurveTo(cx, cy - 31, cx - 56, cy - 26); g.fill();
  const gt = g.createLinearGradient(0, cy - 74, 0, cy - 44); gt.addColorStop(0, cla(c, .3)); gt.addColorStop(1, c);
  g.fillStyle = gt; g.beginPath(); g.moveTo(cx - 45, cy - 45); g.lineTo(cx - 35, cy - 74); g.quadraticCurveTo(cx, cy - 77, cx + 35, cy - 74); g.lineTo(cx + 45, cy - 45); g.fill();
  const gv = g.createLinearGradient(0, cy - 70, 0, cy - 47); gv.addColorStop(0, '#6a8ab8'); gv.addColorStop(1, '#1e2638');
  g.fillStyle = gv; g.beginPath(); g.moveTo(cx - 39, cy - 47); g.lineTo(cx - 31, cy - 70); g.quadraticCurveTo(cx, cy - 72, cx + 31, cy - 70); g.lineTo(cx + 39, cy - 47); g.fill();
  g.fillStyle = '#3a2418'; g.beginPath(); g.ellipse(cx - 14, cy - 57, 8, 9, 0, 0, TAU); g.fill(); g.fillRect(cx - 22, cy - 57, 16, 10);
  g.fillStyle = 'rgba(200,230,255,.45)'; g.beginPath(); g.moveTo(cx + 2 + Math.sin(tt) * 8, cy - 70); g.lineTo(cx + 12 + Math.sin(tt) * 8, cy - 70); g.lineTo(cx - 4 + Math.sin(tt) * 8, cy - 47); g.lineTo(cx - 14 + Math.sin(tt) * 8, cy - 47); g.fill();
  const fr = k > 1.8 && k < 2.6 ? 1 : .7 + Math.sin(tt * 20) * .1;
  for (const s of [-1, 1]){ g.fillStyle = '#6a0a10'; g.beginPath(); g.roundRect(cx + s * 44 - 11, cy - 37, 22, 10, 3); g.fill(); g.fillStyle = `rgba(255,50,60,${fr})`; g.beginPath(); g.roundRect(cx + s * 44 - 9.5, cy - 36, 19, 8, 2); g.fill();
    g.fillStyle = 'rgba(255,220,220,.8)'; g.fillRect(cx + s * 44 - 7, cy - 35, 8, 1.4);
    g.save(); g.globalCompositeOperation = 'lighter'; brillo(cx + s * 44, cy - 32, 18, '#ff3a3a', fr * .45); g.restore(); }
  g.fillStyle = '#f4f2ea'; g.fillRect(cx - 15, cy - 24, 30, 10); g.fillStyle = '#2a5ad8'; g.fillRect(cx - 15, cy - 24, 4, 10);
  g.fillStyle = '#c8ccd4'; g.fillRect(cx - 58, cy - 11, 116, 3); g.fillStyle = '#2a2a32'; g.fillRect(cx - 58, cy - 8, 116, 4);
  for (let i = 0; i < 3; i++){ const a = ((tt * 3 + i / 3) % 1); g.fillStyle = `rgba(230,230,240,${.5 * (1 - a)})`; g.beginPath(); g.arc(cx + 30 + a * 10, cy - 2 + a * 4, 3 + a * 8, 0, TAU); g.fill(); }
}
/* primeiro plano dentro do coche: luz e sombras das árbores varrendo a cara */
function dentroCoche(b, b0){
  const k = b - b0, tt = b * BT;
  g.imageSmoothingEnabled = true; pon(CEO_MA, -300 - tt * 160 % 400, -10, CEO_MA.lw, CEO_MA.lh + 80);
  g.fillStyle = 'rgba(255,255,255,.7)'; horizontais(60, tt, 2000, 'rgba(255,255,255,.65)');
  for (let i = 0; i < 4; i++){ const x = W - ((tt * 700 + i * 160) % (W + 200)); g.fillStyle = 'rgba(40,90,70,.75)'; g.beginPath(); g.ellipse(x, 230, 50, 80, 0, 0, TAU); g.fill(); }
  const sc = 1.1 + k * .05, bs = bustoA('veronica', {vento: 1.1, ...xp(k, [[0, 'sorpresa'], [.8, 'decidida'], [3, 'decidida', 1]]), brillo: (k - .7) * 2.2, mira: k > 1.2 ? 1 : 0, sombras: tt * .8, contraluz: '#fff4d0'}, tt);
  g.save(); g.translate(W / 2 + 20, 132); g.scale(sc * 1.65, sc * 1.65); g.rotate(-.04); pon(bs, -70, -75); g.restore();
  /* marco do parabrisas */
  g.fillStyle = '#1a1a22'; g.beginPath(); g.moveTo(0, 0); g.lineTo(70, 0); g.lineTo(18, H); g.lineTo(0, H); g.fill(); g.fillRect(0, 0, W, 12);
  g.fillStyle = '#3a3a48'; g.beginPath(); g.moveTo(70, 0); g.lineTo(76, 0); g.lineTo(24, H); g.lineTo(18, H); g.fill();
  g.fillStyle = '#26262e'; g.beginPath(); g.moveTo(410, 12); g.lineTo(470, 12); g.lineTo(470, 44); g.lineTo(410, 44); g.fill(); g.fillStyle = '#8ab0d8'; g.fillRect(414, 16, 52, 24);
  difusion(.3);
}
/* tarxeta de presentación (pose conxelada, nome que estampa letra a letra) */
function tarxeta(b, b0, o){
  const k = b - b0, tt = b * BT, imp = k < .28;
  if (imp){ g.fillStyle = o.c2; g.fillRect(-20, -20, W + 40, H + 40); radiais(330, 130, 54, b, '#1a0a14', 90); }
  else { pon(trama(o.c1, mix(o.c1, '#ffffff', .22)), -20 + (tt * 20) % 5, -20);
    radiais(360, 120, 30, b0, rgba('#ffffff', .12), 60, 2);
    const big = texto(String(o.num).padStart(2, '0'), 200, {fill: [rgba('#ffffff', .2), rgba('#ffffff', .05)], l1: 2, c1: rgba('#ffffff', .35), brillo: false});
    pon(big, 150 - k * 6, -30);
    g.fillStyle = o.c2; g.beginPath(); g.moveTo(W * .44, -20); g.lineTo(W * .62, -20); g.lineTo(W * .5, H + 20); g.lineTo(W * .32, H + 20); g.fill();
    g.fillStyle = rgba('#ffffff', .22); for (let i = 0; i < 6; i++){ const x = ((i * 90 + tt * 40) % 560) - 40; g.beginPath(); g.moveTo(x, -10); g.lineTo(x + 10, -10); g.lineTo(x - 60, H + 10); g.lineTo(x - 70, H + 10); g.fill(); } }
  const bx = lerp(520, 335, eo(k / .35)), bs = bustoA(o.id, {vento: .5, expr: 'decidida', brillo: (k - .45) * 2.5, sorri: k > 1.2, silueta: imp ? '#1a0a14' : null, contraluz: imp ? null : '#ffffff', avental: !!o.avental}, tt);
  g.save(); g.translate(bx, 150); g.scale(2.1, 2.1); pon(bs, -70, -75); g.restore();
  if (imp) return;
  /* nome: cada letra entra cun golpe */
  const nm = [...o.nome], fo = {fill: ['#ffffff', '#fff2dc'], l1: 3, c1: o.c3, l2: 3, c2: '#14060a', sombra: 4};
  const m = lenzo(4, 4).getContext('2d'); m.font = "800 60px 'Baloo 2', system-ui, sans-serif";
  let total = 0; for (const ch of nm) total += m.measureText(ch).width + 1; const ks = Math.min(1, 270 / total);
  g.save(); g.translate(26, 148); g.transform(1, 0, -.2, 1, 0, 0); g.scale(ks, ks); g.translate(0, (1 - ks) * 40);
  let x = 0; nm.forEach((ch, i) => { const L = texto(ch, 60, fo), u = clamp((k - .22 - i * .05) / .18), adv = m.measureText(ch).width;
    if (u > 0){ const sc = lerp(2.2, 1, eo(u)); g.save(); g.translate(x + adv / 2, 40); g.scale(sc, sc); g.globalAlpha = u; pon(L, -adv / 2 - L.pad, -L.lh / 2 - 6); g.restore(); g.globalAlpha = 1;
      if (u < 1) estrela(x + adv / 2, 40, 12, '#ffffff', 1 - u); }
    x += adv + 1; });
  /* barra co título da fase */
  g.translate(0, -(1 - ks) * 40); g.scale(1 / ks, 1 / ks);
  const ub = eo((k - .55) / .3);
  if (ub > 0){ const st = texto(o.sub, 15, {fill: ['#ffffff', '#ffffff'], l1: 0, brillo: false, peso: 700}), bw = (st.lw + 30) * ub;
    g.fillStyle = '#14060a'; g.fillRect(-4, 82, bw, 24); g.fillStyle = o.c2; g.fillRect(-4, 82, bw, 3);
    g.save(); g.beginPath(); g.rect(-4, 82, bw, 24); g.clip(); pon(st, 12, 84); g.restore(); }
  g.restore();
  /* insignia co número e reloxo */
  const ui = eback((k - .45) / .35);
  if (ui > 0){ g.save(); g.translate(50, 118); g.scale(ui, ui); g.rotate(-.12 + Math.sin(tt * 2) * .04);
    g.fillStyle = '#14060a'; g.beginPath(); for (let a = 0; a < 4; a++) g.lineTo(Math.cos(a * PI / 2) * 30, Math.sin(a * PI / 2) * 30); g.fill();
    g.fillStyle = o.c2; g.beginPath(); for (let a = 0; a < 4; a++) g.lineTo(Math.cos(a * PI / 2) * 25, Math.sin(a * PI / 2) * 25); g.fill();
    const n = texto(String(o.num), 30, {fill: ['#4a1a08', '#1a0804'], l1: 2, c1: '#fff8e0'}); pon(n, -n.lw / 2, -n.lh / 2 + 1); g.restore();
    if (o.reloxo){ g.save(); g.translate(98, 118); g.scale(ui, ui); reloxo(0, 0, 17, o.reloxo[0], o.reloxo[1]); g.restore(); } }
  if (k > .3 && k < 1){ for (let i = 0; i < 12; i++) estrela(330 + Math.cos(i * 2.1) * 100 * eo((k - .3) / .7), 130 + Math.sin(i * 1.3) * 80 * eo((k - .3) / .7), 5 - i % 3, '#ffffff', 1 - (k - .3) / .7); }
  difusion(.18);
}

/* figura de acción en vectores (siluetas de anime): membros grosos con remate redondo */
const POSES = {
  salto: {cab: [4, -88], col: [2, -76], cad: [-6, -40], bF: [[22, -80], [40, -92]], bT: [[-16, -66], [-34, -58]], pF: [[16, -26], [8, -4]], pT: [[-24, -32], [-46, -24]]},
  patada: {cab: [-4, -90], col: [-4, -78], cad: [-10, -44], bF: [[16, -72], [34, -70]], bT: [[-24, -70], [-40, -82]], pF: [[16, -46], [50, -50]], pT: [[-22, -24], [-12, -4]]}};
function figura(cx, cy, k, pose, fill, rim, o = {}){
  const P = POSES[pose], tt = o.tempo || 0, J = p => [cx + p[0] * k, cy + p[1] * k];
  const trazo = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w * k; g.beginPath(); pts.map(J).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); };
  const pelo = col => { if (!o.pelo) return; const h = J(P.cab); g.fillStyle = col; g.beginPath(); g.moveTo(h[0] + 4 * k, h[1] - 9 * k);
    g.bezierCurveTo(h[0] - 20 * k, h[1] - 14 * k, h[0] - 40 * k, h[1] + Math.sin(tt * 14) * 6 * k, h[0] - 58 * k, h[1] + 10 * k + Math.sin(tt * 12) * 8 * k);
    g.bezierCurveTo(h[0] - 40 * k, h[1] + 16 * k, h[0] - 20 * k, h[1] + 14 * k, h[0] - 4 * k, h[1] + 8 * k); g.fill(); };
  const membro = (a, m, f, w1, w2, ex, col) => { trazo([a, m], w1 + ex, col); trazo([m, f], w2 + ex, col); const F = J(f); g.fillStyle = col; g.beginPath(); g.arc(F[0], F[1], (w2 * .62 + ex / 2) * k, 0, TAU); g.fill(); };
  const corpo = (col, ex) => { g.lineCap = 'round'; g.lineJoin = 'round';
    pelo(col);
    membro(P.cad, P.pT[0], P.pT[1], 13, 8.5, ex, col); membro(P.col, P.bT[0], P.bT[1], 8, 6, ex, col);
    const c = J(P.col), d = J(P.cad), ax = (d[0] - c[0]), ay = (d[1] - c[1]), l = Math.hypot(ax, ay), nx = -ay / l, ny = ax / l, e = ex / 2 * k;
    g.fillStyle = col; g.beginPath(); g.moveTo(c[0] + nx * (12 * k + e), c[1] + ny * (12 * k + e)); g.lineTo(d[0] + nx * (8 * k + e), d[1] + ny * (8 * k + e)); g.lineTo(d[0] - nx * (9 * k + e), d[1] - ny * (9 * k + e)); g.lineTo(c[0] - nx * (12 * k + e), c[1] - ny * (12 * k + e)); g.fill();
    g.beginPath(); g.arc(c[0], c[1], 11 * k + e, 0, TAU); g.arc(d[0], d[1], 9 * k + e, 0, TAU); g.fill();
    membro(P.cad, P.pF[0], P.pF[1], 13.5, 9, ex, col); membro(P.col, P.bF[0], P.bF[1], 8.5, 6.5, ex, col);
    const h = J(P.cab); g.beginPath(); g.ellipse(h[0], h[1], (8.5 + ex / 2) * k, (10 + ex / 2) * k, .2, 0, TAU); g.fill(); };
  if (rim) corpo(rim, 4);
  corpo(fill, 0);
  if (o.ninja){ const h = J(P.cab);
    g.strokeStyle = rim; g.lineWidth = 1.2; const cad = J(P.cad), col = J(P.col); g.beginPath(); g.moveTo(cad[0] - 9 * k, cad[1] - 2 * k); g.lineTo(cad[0] + 9 * k, cad[1] - 4 * k); g.stroke();
    g.beginPath(); g.moveTo(col[0], col[1] + 4 * k); g.lineTo(cad[0] + 2 * k, cad[1] - 6 * k); g.stroke();
    g.fillStyle = rim; g.beginPath(); g.moveTo(h[0] - 2 * k, h[1] - 3 * k); g.lineTo(h[0] + 10 * k, h[1] - 4 * k); g.lineTo(h[0] + 9.5 * k, h[1] + 1 * k); g.lineTo(h[0] - 2 * k, h[1] + 1.5 * k); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(h[0] + 3 * k, h[1] - 2.4 * k); g.lineTo(h[0] + 8 * k, h[1] - 2.8 * k); g.lineTo(h[0] + 7.5 * k, h[1] - .4 * k); g.lineTo(h[0] + 3 * k, h[1] - .2 * k); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; brillo(h[0] + 6 * k, h[1] - 1.5 * k, 16, '#7ac8ff', .7); g.restore(); }
}
/* 6 · Isa: carreira pola rúa de Vigo, salto ante a lúa, ninja branca e tarxeta (38–46) */
function lua(cx, cy, r){
  g.save(); g.globalCompositeOperation = 'lighter'; brillo(cx, cy, r * 2.2, '#fff4d0', .35); g.restore();
  const gr = g.createRadialGradient(cx - r * .3, cy - r * .3, r * .1, cx, cy, r); gr.addColorStop(0, '#fffcf0'); gr.addColorStop(1, '#f0e4c4'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
  g.fillStyle = 'rgba(200,184,150,.45)'; for (const [dx, dy, rr] of [[-.3, -.2, .18], [.25, .1, .14], [-.05, .35, .1], [.35, -.35, .08], [-.45, .25, .07]]){ g.beginPath(); g.arc(cx + dx * r, cy + dy * r, rr * r, 0, TAU); g.fill(); }
}
function esc6(b){
  const k = b - 38, tt = b * BT;
  if (k < 2.6){
    /* rúa en 3D: a cámara recúa mentres Isa corre cara a ela */
    const cam = {x: Math.sin(tt * 2) * .4, y: 2.4 + Math.sin(tt * 12) * .08, z: 70 - k * 26, yaw: Math.sin(tt * 1.3) * .03, pitch: .1, roll: 0, f: 230};
    g.imageSmoothingEnabled = true; pon(CEO_NO, -40, -60, CEO_NO.lw, CEO_NO.lh); lua(380, 36, 20);
    const luces = pinta3d(cam, VIGO.P, '#2a2a6a', 30, 300); brilloLuces(luces, 1.2);
    const gs = g.createLinearGradient(0, 180, 0, H); gs.addColorStop(0, 'rgba(255,200,120,0)'); gs.addColorStop(1, 'rgba(255,200,120,.12)'); g.fillStyle = gs; g.fillRect(0, 180, W, 90);
    const bob = Math.abs(Math.sin(tt * 12)) * 6, bs = bustoA('isa', {vento: 1.2, expr: Math.floor(tt * 1.6) % 3 === 0 ? 'panico' : 'decidida', contraluz: '#ffd890'}, tt);
    g.save(); g.translate(W / 2 + Math.sin(tt * 6) * 4, 142 - bob); g.rotate(Math.sin(tt * 6) * .03); g.scale(1.5, 1.5); pon(bs, -70, -75); g.restore();
    horizontais(24, tt, 1800, 'rgba(255,240,200,.45)', 0, 60);
    difusion(.35);
    return;
  }
  if (k < 3.9){
    /* silueta ante a lúa xigante */
    const u = (k - 2.6) / 1.3;
    g.imageSmoothingEnabled = true; pon(CEO_NO, -40, -30, CEO_NO.lw, CEO_NO.lh); lua(300, 120, 112);
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 20; i++) brillo(rnd(i * 3) * W, 40 + rnd(i * 5) * 80, 6 + rnd(i) * 10, ['#ffd23a', '#ff8a5a', '#fff0c0'][i % 3], .3); g.restore();
    g.fillStyle = '#0a0c26'; for (let i = 0; i < 12; i++){ const x = i * 44 - 10, h = 30 + rnd(i * 2) * 50; g.fillRect(x, H - h, 46, h); g.fillRect(x + 8, H - h - 8, 6, 8); }
    g.fillRect(70, 232, 90, 5); g.fillRect(78, 237, 4, 14); g.fillRect(148, 237, 4, 14);
    const x = lerp(40, 460, u), y = 236 - Math.sin(u * PI) * 110;
    for (let j = 3; j >= 1; j--){ g.globalAlpha = .2 / j; figura(x - j * 30, y + j * 8, 1.05, 'salto', '#1a2050', null, {pelo: true, tempo: tt}); } g.globalAlpha = 1;
    figura(x, y, 1.05, 'salto', '#0a0c26', null, {pelo: true, tempo: tt});
    g.fillStyle = 'rgba(255,240,200,.5)'; horizontais(30, tt, 2200, 'rgba(255,240,200,.4)');
    difusion(.3);
    return;
  }
  if (k < 5.2){
    /* fotograma de impacto: ninja branca */
    const u = k - 4;
    g.fillStyle = '#eef4ff'; g.fillRect(-20, -20, W + 40, H + 40); g.fillStyle = '#1a2a6a'; g.beginPath(); g.moveTo(-20, H * .72); g.lineTo(W + 20, H * .28); g.lineTo(W + 20, H + 20); g.lineTo(-20, H + 20); g.fill();
    radiais(240, 120, 60, b, 'rgba(26,42,106,.92)', 90);
    const x = 250 + u * 30, y = 240 - Math.max(0, u) * 10;
    g.save(); g.lineCap = 'round'; g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 6, y - 182); g.bezierCurveTo(x - 80, y - 200 + Math.sin(tt * 18) * 14, x - 150, y - 160 + Math.cos(tt * 16) * 18, x - 230, y - 190 + Math.sin(tt * 20) * 16); g.stroke(); g.strokeStyle = '#1a2a6a'; g.lineWidth = 2.5; g.stroke(); g.restore();
    for (let j = 3; j >= 1; j--){ g.globalAlpha = .22 / j; figura(x - j * 34, y, 2, 'patada', '#c8d4f4', null); } g.globalAlpha = 1;
    figura(x, y, 2, 'patada', '#f6f8ff', '#1a2a6a', {ninja: true});
    for (let i = 0; i < 8; i++) estrela(x + Math.cos(i * .9) * 120, y - 110 + Math.sin(i * 1.4) * 90, 7 - i % 3 * 2, '#ffffff', 1 - u);
    return;
  }
  /* o fume abre e Isa sorrí */
  const u = clamp((k - 5.2) / .8);
  g.fillStyle = '#0e1650'; g.fillRect(-20, -20, W + 40, H + 40);
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) brillo((((rnd(i * 3) * W - tt * 40 * (1 + rnd(i))) % (W + 40)) + W + 40) % (W + 40) - 20, 20 + rnd(i * 5) * 240, 8 + rnd(i) * 16, ['#ffd23a', '#ff8a5a', '#fff0c0', '#7ac8ff'][i % 4], .35); g.restore();
  const bs = bustoA('isa', {vento: .8, expr: 'alegre', brillo: null, contraluz: '#ffd890'}, tt);
  g.save(); g.translate(W / 2 - 10, 132); g.scale(1.62, 1.62); g.rotate(.03); pon(bs, -70, -75); g.restore();
  for (let i = 0; i < 14; i++){ const a = i / 14 * TAU, r = 30 + eo(u) * 260; g.fillStyle = `rgba(255,255,255,${.9 * (1 - u)})`; g.beginPath(); g.arc(W / 2 + Math.cos(a) * r, 140 + Math.sin(a) * r * .6, 40 * (1 - u) + 10, 0, TAU); g.fill(); }
  if (u > .4) estrela(W / 2 + 34, 118, 10 * (1 - u) + 4, '#ffffff', 1.4 - u);
  difusion(.3);
}

/* ======================= LOGO (o orixinal do xogo, redebuxado en anime) ======================= */
const GLIFO = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'], B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'], D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'], I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'], M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '11001', '10101', '10011', '10011', '10001'], O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'], S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001']};
GLIFO['Ó'] = GLIFO.O;
let LOGO = null;
function preparaLogo(){
  const p = 4.4, L = [];
  let xx = 0;
  for (const ch of 'NADAL PIXEL'){
    if (ch === ' '){ xx += p * 3; continue; }
    const gl = GLIFO[ch], c = lenzoS(5 * p + 8, 7 * p + 9), x = c.getContext('2d'), o = 3;
    const cada = f => gl.forEach((r, j) => [...r].forEach((v, i) => { if (v === '1') f(o + i * p, o + j * p); }));
    x.fillStyle = '#4a1016'; cada((a, b) => x.fillRect(a + p * .35, b + p * .5, p + .3, p + .3));
    x.fillStyle = '#2a0a0c'; cada((a, b) => { x.beginPath(); x.roundRect(a - 1.1, b - 1.1, p + 2.2, p + 2.2, 1.4); x.fill(); });
    const gr = x.createLinearGradient(0, o, 0, o + 7 * p); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(.35, '#ffe27a'); gr.addColorStop(.75, '#ffc23a'); gr.addColorStop(1, '#f29a2a'); x.fillStyle = gr;
    cada((a, b) => x.fillRect(a - .15, b - .15, p + .3, p + .3));
    x.fillStyle = 'rgba(255,255,255,.55)'; cada((a, b) => { if (b === o) x.fillRect(a + .3, b + .4, p - .6, p * .25); });
    x.globalCompositeOperation = 'source-atop'; const gb = x.createLinearGradient(0, o, 0, o + 7 * p); gb.addColorStop(0, 'rgba(255,255,255,.3)'); gb.addColorStop(.45, 'rgba(255,255,255,.08)'); gb.addColorStop(.46, 'rgba(160,60,0,.12)'); gb.addColorStop(1, 'rgba(160,60,0,0)'); x.fillStyle = gb; x.fillRect(0, 0, c.lw, c.lh);
    L.push({c, x: xx}); xx += p * 6;
  }
  const ancho = xx - p;
  /* «EDICIÓN CAMBADOS» con bólas amarelas */
  const q = 2.9, bolas = []; let bx = 0;
  for (const ch of 'EDICIÓN CAMBADOS'){
    if (ch === ' '){ bx += q * 3; continue; }
    GLIFO[ch].forEach((r, j) => [...r].forEach((v, i) => { if (v === '1') bolas.push([bx + i * q, j * q]); }));
    if (ch === 'Ó') bolas.push([bx + 3 * q, -1.6 * q]);
    bx += q * 6;
  }
  LOGO = {L, ancho, p, bolas, banda: bx - q, q};
}
function bola(x, y, r, a = 1){ const gr = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(.45, '#ffd84a'); gr.addColorStop(1, '#c8860e'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1; }
/* logo do xogo (Nadal Pixel co gorro, a torre de San Sadurniño e a estrela), en tres capas para a entrada */
const LOGOI = {};
for (const k of ['letras', 'torre', 'estrela']){ const im = new Image(); im.src = 'img/logo-' + k + '.png'; LOGOI[k] = im; }
const LOGO_H = 150;                    // alto do logo na escena (unidades do lenzo de 480 × 270)
/* debuxa o logo centrado en (cx, cy); u = tempos desde a entrada (moi grande = completo e quieto) */
function logo(b, b0, cx = W / 2, cy = 92, sc = 1){
  const u = b - b0, tt = b * BT, L = LOGOI.letras, T = LOGOI.torre, E = LOGOI.estrela;
  if (!L.complete || !L.naturalWidth || !T.complete || !E.complete) return;
  const h = LOGO_H, w = h * L.naturalWidth / L.naturalHeight, x0 = -w / 2, y0 = -h / 2 + 8;
  g.save(); g.translate(cx, cy); g.scale(sc, sc);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  /* halo suave detrás, para que se lea sobre calquera fondo */
  const uh = eo(u / .6);
  if (uh > 0){ g.save(); g.globalAlpha = uh; brillo(0, y0 + h * .58, h * .72, '#fff0c8', .32); g.restore(); }
  /* 2 · a torre érguese por detrás das letras */
  const ut = eo((u - .5) / .7);
  if (ut > 0){ g.save(); g.beginPath(); g.rect(x0 - 20, y0 - 40, w + 40, h * .7 + 40); g.clip();
    g.globalAlpha = clamp(ut * 1.6); g.drawImage(T, x0, y0 + (1 - ut) * h * .42, w, h); g.restore(); }
  /* 1 · as letras e o gorro estampan contra a cámara */
  const ul = clamp(u / .45);
  if (ul > 0){ const caida = 1 - ei(ul), s2 = 1 + caida * 1.2;
    g.save(); g.globalAlpha = clamp(ul * 2); g.translate(0, -caida * 30); g.scale(s2, s2); g.drawImage(L, x0, y0, w, h); g.restore();
    const at = u - .45; if (at > 0 && at < .45) for (let j = 0; j < 8; j++){ const a = j / 8 * TAU; estrela(Math.cos(a) * w * .5 * (.6 + eo(at / .45) * .5), y0 + h * .62 + Math.sin(a) * h * .3 * (.6 + eo(at / .45) * .5), 5 * (1 - at / .45), '#fff4b0'); } }
  /* 3 · a estrela acéndese enriba da torre */
  const ue = eback((u - 1.2) / .45);
  if (ue > 0){ const sx = x0 + w * .732, sy = y0 + h * .092;
    g.save(); g.globalCompositeOperation = 'lighter'; brillo(sx, sy, 26 + 6 * Math.sin(tt * 6), '#fff0a0', .55 * clamp(ue)); g.restore();
    const fl = (u - 1.2) / .45; if (fl > 0 && fl < 1.2){ g.save(); g.globalCompositeOperation = 'lighter'; brillo(sx, sy, 70 * eo(fl), '#ffffff', .5 * (1 - fl / 1.2)); g.restore(); }
    g.save(); g.translate(sx, sy); g.rotate(Math.sin(tt * 2) * .06); g.scale(ue, ue); g.translate(-sx, -sy); g.drawImage(E, x0, y0, w, h); g.restore(); }
  /* escintilas que van e veñen arredor */
  if (u > 1.7) for (let i = 0; i < 6; i++){ const ph = (tt * .9 + i * .37) % 1, a = Math.sin(ph * Math.PI);
    estrela(x0 + w * (.08 + rnd(i * 5 + 1) * .84), y0 + h * (.18 + rnd(i * 7 + 3) * .7), 3.5 * a, '#fff6c0', a); }
  g.restore();
}

/* ======================= A MENSAXE DE ÁUREA ======================= */
const MSG = 'Feliz Nadal! Hoxe quero vervos a todos en Trivi ás 21:00 en punto. Pobre de quen chegue tarde!';
const cacheM = {};
function linhas(txt, px, maxw){
  const k = txt.length + '|' + px + '|' + maxw; if (cacheM[k]) return cacheM[k];
  const m = lenzo(4, 4).getContext('2d'); m.font = `700 ${px}px 'Baloo 2', system-ui, sans-serif`;
  const pal = MSG.split(' '), hiI = pal.indexOf('21:00'), sp = m.measureText(' ').width, out = []; let ln = [], w = 0, n = 0;
  for (let i = 0; i < pal.length && n < txt.length; i++){
    const word = pal[i].slice(0, Math.max(0, txt.length - n)), ww = m.measureText(word).width;
    if (ln.length && w + sp + ww > maxw){ out.push(ln); ln = []; w = 0; }
    ln.push({t: word, x: ln.length ? w + sp : 0, hi: i >= hiI && i <= hiI + 2}); w = (ln.length > 1 ? w + sp : 0) + ww; n += pal[i].length + 1;
  }
  if (ln.length) out.push(ln);
  return cacheM[k] = out;
}
function textoMsg(lns, x0, y0, px, lh, b){
  g.font = `700 ${px}px 'Baloo 2', system-ui, sans-serif`; g.textBaseline = 'alphabetic';
  lns.forEach((ln, j) => ln.forEach(w => { const x = x0 + w.x, y = y0 + j * lh;
    if (w.hi && b != null){ g.save(); g.globalCompositeOperation = 'lighter'; brillo(x + w.t.length * px * .25, y - px * .35, px * 1.6, '#ffd23a', .35 + .2 * Math.sin(b * 5)); g.restore(); g.fillStyle = '#c81e28'; }
    else g.fillStyle = '#1e2a24';
    g.fillText(w.t, x, y); }));
}
/* 3b · Áurea escribe, envía e a mensaxe lese (14–31) */
function esc3b(b){
  const p = b - 14, tt = b * BT, Sk = NPR.T.aurea.skin, Ssk = mix(Sk, '#c8506a', .3);
  const subida = ei((p - 14.6) / 2.2), N = MSG.length, esc = Math.min(N, Math.floor(clamp((p - .6) / 5.8) * N)), enviado = p >= 6.6;
  g.save(); g.translate(0, subida * 300); cociña(b); g.restore();
  if (subida > 0){ g.globalAlpha = clamp(subida * 1.6); pon(CEO_AM, -200, H - CEO_AM.lh + 40 - subida * 30, CEO_AM.lw, CEO_AM.lh); g.globalAlpha = 1;
    g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 46; i++){ const x = rnd(i * 3.7) * W, len = 20 + rnd(i) * 60, y = (rnd(i * 5.1) * H + tt * 900) % (H + 100) - 60; g.fillRect(x, y, .8, len); } }
  const zoom = 1 + .12 * eio((p - 6.8) / 5), entra = 1 - eo(p / .6);
  g.save(); g.translate(250, 168 + entra * 200 + subida * 340); g.rotate(-.05 + Math.sin(tt * 1.4) * .01); g.scale(zoom, zoom); g.translate(0, (zoom - 1) * 260);
  /* corpo do móbil */
  { const {Sl: pl, Sd: pd} = tonsPel(Sk); sombraPel(.3, 8); g.fillStyle = Sk; g.beginPath(); g.moveTo(-130, 240); g.quadraticCurveTo(-152, 60, -112, 4); g.lineTo(-92, 240); g.fill(); semSombraPel();
    const gp = g.createLinearGradient(-150, 0, -92, 0); gp.addColorStop(0, pd); gp.addColorStop(.45, Sk); gp.addColorStop(1, pl); g.fillStyle = gp; g.beginPath(); g.moveTo(-130, 240); g.quadraticCurveTo(-152, 60, -112, 4); g.lineTo(-92, 240); g.fill(); }
  g.fillStyle = '#1e1e28'; g.beginPath(); g.roundRect(-112, -210, 224, 430, 26); g.fill();
  const gb = g.createLinearGradient(-112, 0, 112, 0); gb.addColorStop(0, '#6a6a7a'); gb.addColorStop(.5, '#2a2a34'); gb.addColorStop(1, '#8a8a9a'); g.strokeStyle = gb; g.lineWidth = 2.6; g.stroke();
  g.fillStyle = '#efeae0'; g.beginPath(); g.roundRect(-102, -198, 204, 408, 16); g.fill();
  g.save(); g.beginPath(); g.roundRect(-102, -198, 204, 408, 16); g.clip();
  g.fillStyle = 'rgba(0,0,0,.035)'; for (let y = -196; y < 210; y += 14) for (let x = -100 + (y % 28 ? 7 : 0); x < 102; x += 14) g.fillRect(x, y, 2.4, 2.4);
  g.fillStyle = '#2e8a76'; g.fillRect(-102, -198, 204, 40);
  g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(-78, -178, 13, 0, TAU); g.fill(); g.fillStyle = '#2a8a3a'; g.beginPath(); g.moveTo(-78, -189); g.lineTo(-70, -171); g.lineTo(-86, -171); g.fill(); g.fillStyle = '#e8262e'; g.fillRect(-79, -173, 2, 2);
  g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(-58, -186, 70, 6); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-58, -175, 46, 4);
  /* mensaxe anterior dalguén da familia */
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(-92, -146, 110, 30, 9); g.fill(); g.fillStyle = '#d8d4ca'; g.fillRect(-82, -136, 84, 4); g.fillRect(-82, -128, 54, 4);
  /* burbulla enviada */
  const bw = 176, px = 13.5, lh = 18.5, lns = linhas(MSG, px, bw - 22), bh = lns.length * lh + 30, by = -106, voa = clamp((p - 14.5) / 2);
  if (enviado && voa < 1){
    const pop = eback((p - 6.6) / .35);
    g.save(); g.translate(96 - bw / 2, by + bh / 2 - voa * 300); g.scale(pop * (1 + voa * .5), pop * (1 + voa * .5)); g.globalAlpha = 1 - voa * .6;
    g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.roundRect(-bw / 2 + 2, -bh / 2 + 3, bw, bh, 12); g.fill();
    g.fillStyle = '#d9f7c6'; g.beginPath(); g.roundRect(-bw / 2, -bh / 2, bw, bh, 12); g.fill(); g.beginPath(); g.moveTo(bw / 2 - 8, -bh / 2); g.lineTo(bw / 2 + 8, -bh / 2); g.lineTo(bw / 2 - 2, -bh / 2 + 12); g.fill();
    textoMsg(lns, -bw / 2 + 11, -bh / 2 + 21, px, lh, b);
    g.font = "600 9px 'Baloo 2', system-ui, sans-serif"; g.fillStyle = '#5a7a5a'; g.fillText('7:30', bw / 2 - 40, bh / 2 - 7);
    const vb = p > 7.4; g.strokeStyle = vb ? '#2a9ad8' : '#7a8a7a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(bw / 2 - 20, bh / 2 - 11); g.lineTo(bw / 2 - 17, bh / 2 - 8); g.lineTo(bw / 2 - 12, bh / 2 - 14); g.moveTo(bw / 2 - 16, bh / 2 - 10); g.lineTo(bw / 2 - 13, bh / 2 - 8); g.lineTo(bw / 2 - 8, bh / 2 - 14); g.stroke();
    g.restore(); g.globalAlpha = 1;
  }
  /* caixa de escritura */
  const txt = enviado ? '' : MSG.slice(0, esc), il = txt ? linhas(txt, 12.5, 128) : [], ih = Math.max(30, il.length * 16 + 14), iy = 100 - ih;
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(-96, iy, 152, ih, 14); g.fill(); g.strokeStyle = '#d8d4ca'; g.lineWidth = 1; g.stroke();
  if (txt){ textoMsg(il, -86, iy + 20, 12.5, 16, null); const ul = il[il.length - 1], last = ul[ul.length - 1]; g.font = "700 12.5px 'Baloo 2', system-ui, sans-serif";
    if (Math.floor(tt * 4) % 2 === 0){ g.fillStyle = '#2e8a76'; g.fillRect(-86 + last.x + g.measureText(last.t).width + 1, iy + 9 + (il.length - 1) * 16, 1.4, 13); } }
  else if (!enviado){ g.fillStyle = '#b8b4aa'; g.fillRect(-84, iy + 13, 60, 4); }
  const prem = clamp((p - 6.2) / .4), golpe = p >= 6.6 ? Math.max(0, 1 - (p - 6.6) * 3) : 0, bs = 1 - prem * .2 + golpe * .12;
  g.save(); g.translate(80, 85); g.scale(bs, bs); g.fillStyle = '#2e8a76'; g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-7, -7); g.lineTo(9, 0); g.lineTo(-7, 7); g.lineTo(-3.5, 0); g.fill(); g.restore();
  g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(-102, -60); g.lineTo(0, -198); g.lineTo(40, -198); g.lineTo(-102, -20); g.fill();
  g.restore();
  for (let i = 0; i < 4; i++){ const fy = -18 + i * 33; capsula(-140, fy + 2, -104, fy - 1, 12.5, Sk, {r1: 11.5, unlla: true, ao: .35, bl: 6}); }   // dedos que abrazan o móbil
  /* polgares: teclean e despois van a «enviar» */
  const teclea = p > .6 && p < 6.2, tx = p < 6.2 ? 10 + Math.sin(tt * 26) * 40 : lerp(10, 80, eo((p - 6.2) / .4)), ty = p < 6.2 ? 120 - Math.abs(Math.sin(tt * 26)) * 12 : 88 + prem * 3;
  const vol = clamp((p - 7) / .5);
  if (p > .3){ g.save(); g.translate(tx, ty + vol * 200 + entra * 200); g.rotate(-.6);
    capsula(0, 150, 0, 8, 15, Sk, {r1: 14, unlla: true, ao: .4, bl: 8}); g.restore();
    if (teclea && Math.floor(tt * 13) % 2) estrela(tx - 6, ty - 14, 4, '#ffffff', .8); }
  g.restore();
  if (p >= 6.6 && p < 7.2){ const r = (p - 6.6) * 300; g.strokeStyle = `rgba(255,255,255,${1 - (p - 6.6) / .6})`; g.lineWidth = 5; g.beginPath(); g.arc(330, 253, r, 0, TAU); g.stroke(); }
  if (p > 14.6){ const u = clamp((p - 14.6) / 2.4), sx = lerp(260, 240, u), sy = lerp(80, 30, eo(u)), r = lerp(16, 7, u);
    for (let i = 0; i < 16; i++) estrela(sx + Math.sin(i * 2 + b * 3) * 7, sy + i * 9 + (1 - u) * 20, 3, '#fff2c0', 1 - i / 16);
    g.save(); g.globalCompositeOperation = 'lighter'; brillo(sx, sy, r * 4, '#fff0b0', .5); g.restore(); estrela(sx, sy, r, '#ffffff'); }
}

/* ======================= ELEMENTOS DAS ESCENAS DA FAMILIA ======================= */
function ceoGrad(stops){ const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(-20, -20, W + 40, H + 40); }
function bokeh(n, seed, cols, a, tt, vy = 0){ g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++){ const r = 5 + rnd(seed + i) * 18, y = ((rnd(seed + i * 3) * H - tt * vy * (1 + rnd(i))) % H + H) % H; brillo(rnd(seed + i * 7) * W + Math.sin(tt + i) * 5, y, r, cols[i % cols.length], a * (.5 + rnd(seed + i * 5))); } g.restore(); }
/* interior luminoso desenfocado: parede, fiestra con luz e porta */
function interior(c1, c2, tt){
  ceoGrad([[0, c1], [1, c2]]);
  /* papel pintado de raias suaves */
  g.fillStyle = 'rgba(255,255,255,.12)'; for (let x = 0; x < W; x += 16) g.fillRect(x, 0, 6, 170);
  /* zócalo de madeira */
  const gz = g.createLinearGradient(0, 168, 0, 236); gz.addColorStop(0, '#b07a4a'); gz.addColorStop(1, '#8a5a34'); g.fillStyle = gz; g.fillRect(0, 168, W, 70);
  g.fillStyle = 'rgba(60,30,10,.25)'; for (let x = 0; x < W; x += 30) g.fillRect(x, 172, 1.2, 64); g.fillStyle = '#d8a870'; g.fillRect(0, 166, W, 4);
  /* fiestra con cortinas e luz */
  g.fillStyle = '#fbf6ec'; g.beginPath(); g.roundRect(22, 18, 116, 140, 4); g.fill();
  const gv = g.createLinearGradient(0, 24, 0, 152); gv.addColorStop(0, '#7ac0ff'); gv.addColorStop(.7, '#cfe8ff'); gv.addColorStop(1, '#fff0c8'); g.fillStyle = gv; g.fillRect(28, 24, 50, 128); g.fillRect(82, 24, 50, 128);
  g.fillStyle = 'rgba(255,255,255,.9)'; for (const [cx, cy] of [[50, 56], [110, 44]]){ g.beginPath(); g.arc(cx, cy, 8, 0, TAU); g.arc(cx + 9, cy - 3, 9, 0, TAU); g.arc(cx + 18, cy, 7, 0, TAU); g.fill(); }
  g.fillStyle = '#e88a7a'; for (const s of [0, 1]){ g.beginPath(); const x0 = s ? 128 : 12, dir = s ? 1 : -1; g.moveTo(x0, 12); g.lineTo(x0 + 22 * dir, 12); g.quadraticCurveTo(x0 + 10 * dir, 90, x0 + 18 * dir, 166); g.lineTo(x0, 166); g.fill();
    g.strokeStyle = 'rgba(120,40,40,.3)'; g.lineWidth = 1; for (let k = 1; k < 4; k++){ g.beginPath(); g.moveTo(x0 + k * 5 * dir, 14); g.quadraticCurveTo(x0 + (k * 4 + 2) * dir, 90, x0 + k * 5 * dir, 164); g.stroke(); } }
  g.fillStyle = '#c87a5a'; g.fillRect(8, 8, 144, 5);
  g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createLinearGradient(40, 0, 300, H); gl.addColorStop(0, 'rgba(255,240,200,.4)'); gl.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gl; g.beginPath(); g.moveTo(28, 24); g.lineTo(132, 24); g.lineTo(360, H); g.lineTo(130, H); g.fill();
  for (let i = 0; i < 30; i++){ const x = 120 + rnd(i) * 180 + Math.sin(tt + i) * 5, y = 40 + rnd(i * 3) * 200; g.fillStyle = 'rgba(255,250,220,.7)'; g.fillRect(x, y, .9, .9); } g.restore();
  /* cadros na parede */
  for (const [x, y, w, h, c] of [[176, 40, 46, 36, '#5ab0a0'], [236, 52, 30, 40, '#e0a040']]){ g.fillStyle = '#6a4a2a'; g.fillRect(x - 3, y - 3, w + 6, h + 6); g.fillStyle = '#fbf6ec'; g.fillRect(x, y, w, h); g.fillStyle = c; g.beginPath(); g.moveTo(x + 4, y + h - 4); g.lineTo(x + w * .45, y + 8); g.lineTo(x + w - 4, y + h - 4); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(x + w - 10, y + 10, 4, 0, TAU); g.fill(); }
  /* porta e colgadoiro con abrigos */
  g.fillStyle = '#a8704a'; g.fillRect(380, 36, 92, 200); g.fillStyle = '#c08a5a'; g.fillRect(388, 44, 76, 192); g.fillStyle = 'rgba(90,50,20,.3)'; g.fillRect(396, 56, 60, 70); g.fillRect(396, 140, 60, 80); g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(452, 140, 3.5, 0, TAU); g.fill();
  g.fillStyle = '#5a3a2a'; g.fillRect(318, 60, 48, 5); for (const [x, c] of [[326, '#3a5ab0'], [346, '#c8402e']]){ g.fillStyle = c; g.beginPath(); g.moveTo(x - 6, 64); g.lineTo(x + 6, 64); g.lineTo(x + 12, 140); g.lineTo(x - 12, 140); g.fill(); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(x, 66, 2, 72); }
  /* chan */
  const gp = g.createLinearGradient(0, 236, 0, H); gp.addColorStop(0, '#9a6a40'); gp.addColorStop(1, '#6a4428'); g.fillStyle = gp; g.fillRect(0, 236, W, 40);
  g.strokeStyle = 'rgba(40,20,10,.3)'; g.lineWidth = 1; for (let i = -6; i <= 6; i++){ g.beginPath(); g.moveTo(W / 2 + i * 30, 236); g.lineTo(W / 2 + i * 70, H); g.stroke(); }
  g.fillStyle = '#4a8a3a'; for (let k = 0; k < 7; k++){ g.beginPath(); g.ellipse(300 + Math.sin(k) * 10, 200 - k * 6, 4, 13, (k - 3) * .4, 0, TAU); g.fill(); } g.fillStyle = '#c8603a'; g.beginPath(); g.moveTo(286, 208); g.lineTo(314, 208); g.lineTo(310, 236); g.lineTo(290, 236); g.fill();
  bokeh(10, 40, ['#fff0c8', '#ffe0a0'], .2, tt);
}

function chaves(x, y, rot, s){
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.strokeStyle = '#d8b040'; g.lineWidth = 2.2; g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.stroke();
  for (const [a, col] of [[.4, '#c8ccd8'], [1.4, '#e8c860']]){ g.save(); g.rotate(a); g.fillStyle = col; g.beginPath(); g.roundRect(5, -4, 9, 8, 3); g.fill(); g.fillRect(13, -1.6, 14, 3.2); g.fillRect(22, 1, 2, 3); g.fillRect(25, 1, 2, 2.4);
    g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(6, -3, 6, 1.4); g.fillStyle = esc(col, .5); g.beginPath(); g.arc(9.5, 0, 1.6, 0, TAU); g.fill(); g.restore(); }
  g.restore();
}
/* ===== obxectos en volume (coherentes cos modelados 3D): gradiente cilíndrico e sombra suave ===== */
function sombraObx(a = .3, bl = 6, oy = 2){ const k = Math.hypot(g.getTransform().a, g.getTransform().b); g.shadowColor = `rgba(10,6,20,${a})`; g.shadowBlur = bl * k; g.shadowOffsetY = oy * k; }
function cilindro(x0, x1, col, k = 1){ const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, mix(col, '#000000', .25 * k)); gr.addColorStop(.25, cla(col, .28 * k)); gr.addColorStop(.55, col); gr.addColorStop(1, mix(col, '#000000', .45 * k)); return gr; }
/* ===== pel en volume (coherente cos modelados 3D): cápsulas con sombreado cilíndrico, oclusión e uñas ===== */
const tonsPel = Sk => ({Sl: cla(Sk, .38), Sd: mix(Sk, '#b8442e', .34)});
function sombraPel(a = .35, bl = 5){ const k = Math.hypot(g.getTransform().a, g.getTransform().b); g.shadowColor = `rgba(60,16,10,${a})`; g.shadowBlur = bl * k; g.shadowOffsetY = 1.5 * k; }
function semSombraPel(){ g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0; }
function capsula(x0, y0, x1, y1, r, Sk, o = {}){
  const {Sl, Sd} = tonsPel(Sk), dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, r1 = o.r1 || r;
  const camino = () => { g.beginPath(); g.moveTo(x0 + nx * r, y0 + ny * r); g.lineTo(x1 + nx * r1, y1 + ny * r1); g.arc(x1, y1, r1, Math.atan2(ny, nx), Math.atan2(-ny, -nx), true); g.lineTo(x0 - nx * r, y0 - ny * r); g.arc(x0, y0, r, Math.atan2(-ny, -nx), Math.atan2(ny, nx), true); g.closePath(); };
  if (o.sombra !== false){ sombraPel(o.ao || .3, o.bl || 4); camino(); g.fillStyle = Sk; g.fill(); semSombraPel(); }
  const gr = g.createLinearGradient(x0 + nx * r, y0 + ny * r, x0 - nx * r, y0 - ny * r); const L = o.luz == null ? 1 : o.luz;
  gr.addColorStop(0, L > 0 ? Sl : Sd); gr.addColorStop(.38, Sk); gr.addColorStop(.85, mix(Sk, Sd, .7)); gr.addColorStop(1, L > 0 ? Sd : Sl);
  camino(); g.fillStyle = gr; g.fill();
  if (o.unlla){ const ux = dx / l, uy = dy / l, cx = x1 - ux * r1 * .55, cy = y1 - uy * r1 * .55; g.save(); g.translate(cx, cy); g.rotate(Math.atan2(uy, ux));
    g.beginPath(); g.ellipse(0, 0, r1 * .72, r1 * .58, 0, 0, TAU); g.fillStyle = mix(Sk, '#fff0f0', .55); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-r1 * .1, -r1 * .2, r1 * .3, r1 * .14, 0, 0, TAU); g.fill(); g.restore(); }
}
function puno(x, y, rot, s = 1, Sk = '#f0c4a0'){
  const {Sl, Sd} = tonsPel(Sk);
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  capsula(0, 54, 0, 12, 10.5, Sk, {r1: 11.5});                                   // antebrazo
  const pu = () => { g.beginPath(); g.roundRect(-15.5, -12, 31, 26, 11); };
  sombraPel(.35, 5); pu(); g.fillStyle = Sk; g.fill(); semSombraPel();
  const gr = g.createRadialGradient(-6, -7, 1, 0, 0, 22); gr.addColorStop(0, Sl); gr.addColorStop(.5, Sk); gr.addColorStop(1, Sd); pu(); g.fillStyle = gr; g.fill();
  g.save(); pu(); g.clip();
  /* dedos dobrados: catro bultos con nudillo claro e sucos suaves entre eles */
  for (let i = 0; i < 4; i++){ const cx = -10.5 + i * 7.2; const gk = g.createRadialGradient(cx - 1, -9.5, .3, cx, -7, 5); gk.addColorStop(0, rgba(Sl, .9)); gk.addColorStop(1, rgba(Sl, 0)); g.fillStyle = gk; g.fillRect(cx - 5, -13, 10, 10); }
  g.strokeStyle = rgba(Sd, .55); g.lineWidth = 1.2; g.shadowColor = rgba(Sd, .8); g.shadowBlur = 2;
  for (let i = 1; i < 4; i++){ const cx = -14 + i * 7.2; g.beginPath(); g.moveTo(cx, -12); g.quadraticCurveTo(cx + .6, -6, cx, -1); g.stroke(); }
  g.beginPath(); g.moveTo(-15, -1); g.quadraticCurveTo(0, 2.5, 16, -1); g.stroke(); semSombraPel();
  g.fillStyle = rgba(Sd, .35); g.fillRect(-16, 8, 32, 8);
  g.restore();
  capsula(-13, 12, -8, -3, 5.4, Sk, {r1: 5, unlla: true, ao: .3});                 // polgar
  g.restore();
}
function biberon(x, y, s, brilla){
  g.save(); g.translate(x, y); g.scale(s, s);
  if (brilla){ g.save(); g.globalCompositeOperation = 'lighter'; brillo(0, 0, 50, '#9ae0ff', .5 * brilla); brillo(0, 0, 20, '#ffffff', .7 * brilla); g.restore(); }
  sombraObx(.3, 6, 2); g.fillStyle = 'rgba(240,250,255,.92)'; g.beginPath(); g.roundRect(-11, -12, 22, 40, 7); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = cilindro(-11, 11, '#f4f8ff', .6); g.beginPath(); g.roundRect(-11, -12, 22, 40, 7); g.fill();
  g.fillStyle = cilindro(-9, 9, '#fff8ec', .5); g.fillRect(-9, 2, 18, 24); g.fillStyle = cilindro(-12, 12, '#ff8ac0'); g.beginPath(); g.roundRect(-12, -18, 24, 8, 2); g.fill();
  { const gt = g.createRadialGradient(-1.6, -27, .4, 0, -24, 7.5); gt.addColorStop(0, '#fff0e0'); gt.addColorStop(1, '#d8b088'); g.fillStyle = gt; g.beginPath(); g.ellipse(0, -24, 5, 7, 0, 0, TAU); g.fill(); }
  g.strokeStyle = '#8ab0c8'; g.lineWidth = .8; for (let i = 0; i < 3; i++){ g.beginPath(); g.moveTo(-10, -4 + i * 8); g.lineTo(-4, -4 + i * 8); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(5, -8, 2.5, 30);
  g.restore();
}
function lume(x, y, s, tt, seed = 0){
  for (const [c, k] of [['#ff4a1a', 1], ['#ff9a2a', .72], ['#ffe27a', .44]]){ g.fillStyle = c; g.beginPath();
    for (let i = 0; i < 3; i++){ const ox = (i - 1) * 7 * s, h = (26 + Math.sin(tt * 18 + i * 2 + seed) * 7) * s * k; g.moveTo(x + ox - 7 * s * k, y); g.quadraticCurveTo(x + ox - 6 * s * k, y - h * .6, x + ox + Math.sin(tt * 12 + i + seed) * 3 * s, y - h); g.quadraticCurveTo(x + ox + 6 * s * k, y - h * .6, x + ox + 7 * s * k, y); }
    g.fill(); }
}
function tixola(x, y, s, tt, seed){
  g.save(); g.globalCompositeOperation = 'lighter'; brillo(x, y - 12 * s, 40 * s, '#ff8a3a', .45); g.restore();
  lume(x, y - 2 * s, s, tt, seed);
  sombraObx(.4, 6, 2); g.fillStyle = cilindro(x - 22 * s, x + 22 * s, '#3a3a44'); g.beginPath(); g.ellipse(x, y, 22 * s, 7 * s, 0, 0, TAU); g.fill(); g.shadowColor = 'transparent';
  { const gi = g.createLinearGradient(0, y - 6 * s, 0, y + 4 * s); gi.addColorStop(0, '#24242c'); gi.addColorStop(1, '#5a5a66'); g.fillStyle = gi; g.beginPath(); g.ellipse(x, y - 1.5 * s, 19 * s, 5 * s, 0, 0, TAU); g.fill(); }
  { const gm = g.createLinearGradient(0, y - 2 * s, 0, y + 2 * s); gm.addColorStop(0, '#4a4a54'); gm.addColorStop(1, '#121216'); g.fillStyle = gm; g.beginPath(); g.roundRect(x + 20 * s, y - 2 * s, 22 * s, 4 * s, 2 * s); g.fill(); }
}
function capacho(x, y, s, cor = '#1e1e24', mov = 0){
  g.save(); g.translate(x, y); g.rotate(mov); g.scale(s, s);
  const corpo = () => { g.beginPath(); g.moveTo(-22, -24); g.lineTo(22, -24); g.lineTo(17, 6); g.quadraticCurveTo(0, 10, -17, 6); g.closePath(); };
  sombraObx(.45, 8, 3); corpo(); g.fillStyle = cor; g.fill(); g.shadowColor = 'transparent';
  corpo(); g.fillStyle = cilindro(-22, 22, cla(cor, .1)); g.fill();
  g.save(); corpo(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1.4; for (let i = 0; i < 5; i++){ g.beginPath(); g.moveTo(-16 + i * 8, -20); g.lineTo(-13 + i * 6.6, 6); g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-24, -24, 48, 6); g.restore();
  const gb = g.createLinearGradient(0, -30, 0, -18); gb.addColorStop(0, cla(cor, .35)); gb.addColorStop(1, esc(cor, .2)); g.fillStyle = gb; g.beginPath(); g.ellipse(0, -24, 23, 6, 0, 0, TAU); g.fill();
  const gi = g.createLinearGradient(0, -28, 0, -20); gi.addColorStop(0, esc(cor, .6)); gi.addColorStop(1, esc(cor, .25)); g.fillStyle = gi; g.beginPath(); g.ellipse(0, -24, 19, 4, 0, 0, TAU); g.fill();
  for (const sx of [-1, 1]){ g.strokeStyle = esc(cor, .3); g.lineWidth = 3.4; g.beginPath(); g.arc(sx * 21, -16, 5, -PI / 2, PI / 2, sx < 0); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1; g.beginPath(); g.arc(sx * 21, -16.6, 5, -PI / 2, 0, sx < 0); g.stroke(); }
  g.restore();
}
function limon(x, y, s, a = 1){ g.save(); g.globalCompositeOperation = 'lighter'; brillo(x, y, 24 * s, '#fff07a', .5 * a); g.restore();
  g.save(); g.translate(x, y); g.rotate(-.3); sombraObx(.3, 5, 2); g.fillStyle = '#ffd82a'; g.beginPath(); g.ellipse(0, 0, 10 * s, 7 * s, 0, 0, TAU); g.fill(); g.shadowColor = 'transparent';
  const gr = g.createRadialGradient(-3.5 * s, -2.8 * s, .4 * s, 0, 0, 11 * s); gr.addColorStop(0, '#fffbd0'); gr.addColorStop(.4, '#ffe84a'); gr.addColorStop(1, '#d8a80a'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 10 * s, 7 * s, 0, 0, TAU); g.fill();
  g.fillStyle = '#c89a10'; g.beginPath(); g.ellipse(10 * s, 0, 1.6 * s, 1.2 * s, 0, 0, TAU); g.fill(); g.restore(); }
function gema(x, y, r, tipo, col){
  sombraObx(.3, 5, 2); g.fillStyle = esc(col, .35); g.beginPath();
  if (tipo === 0) g.arc(x, y, r, 0, TAU); else if (tipo === 1){ g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); } else if (tipo === 2){ g.moveTo(x, y - r); g.lineTo(x + r, y + r * .8); g.lineTo(x - r, y + r * .8); } else if (tipo === 3) g.roundRect(x - r * .85, y - r * .85, r * 1.7, r * 1.7, r * .3); else { for (let a = 0; a < 6; a++) g.lineTo(x + Math.cos(a * PI / 3) * r, y + Math.sin(a * PI / 3) * r); }
  g.closePath(); g.fill(); g.shadowColor = 'transparent'; g.save(); g.translate(x, y); g.scale(.78, .78); g.translate(-x, -y);
  const gr = g.createLinearGradient(x, y - r, x, y + r); gr.addColorStop(0, cla(col, .45)); gr.addColorStop(1, col); g.fillStyle = gr; g.fill(); g.restore();
  g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(x - r * .3, y - r * .35, r * .25, r * .14, -.5, 0, TAU); g.fill();
}
function praza(tt){
  ceoGrad([[0, '#5aa8ee'], [.45, '#bfe2fa'], [1, '#fff0d8']]);
  for (const [cx, cy, w] of [[80, 30, 60], [300, 20, 80], [430, 40, 50]]){ g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); for (let i = 0; i < 5; i++) g.arc(cx + (i - 2) * w / 5, cy - (i % 2) * 6, w / 5, 0, TAU); g.fill(); }
  /* fachada de granito con bloques */
  const gf = g.createLinearGradient(0, 56, 0, 250); gf.addColorStop(0, '#d8ccb6'); gf.addColorStop(1, '#b4a690'); g.fillStyle = gf; g.fillRect(0, 56, W, 200);
  for (let y = 58, f = 0; y < 250; y += 14, f++) for (let x = (f % 2) * -20; x < W; x += 40){ g.fillStyle = rnd(x * 3 + y) > .5 ? 'rgba(255,255,255,.08)' : 'rgba(80,60,40,.08)'; g.fillRect(x + 1, y + 1, 38, 12); g.fillStyle = 'rgba(80,60,40,.22)'; g.fillRect(x, y, 40, 1); g.fillRect(x, y, 1, 14); }
  g.fillStyle = '#c8bca4'; g.fillRect(0, 52, W, 8); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, 52, W, 1.5);
  /* arcos con postos do mercado */
  for (let i = 0; i < 5; i++){ const x = 18 + i * 96;
    const gi = g.createLinearGradient(0, 100, 0, 250); gi.addColorStop(0, '#2a2430'); gi.addColorStop(1, '#4a3a34'); g.fillStyle = gi; g.beginPath(); g.moveTo(x, 252); g.lineTo(x, 132); g.arc(x + 34, 132, 34, PI, 0); g.lineTo(x + 68, 252); g.fill();
    g.strokeStyle = '#e8dcc6'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 2, 252); g.lineTo(x - 2, 132); g.arc(x + 34, 132, 36, PI, 0); g.lineTo(x + 70, 252); g.stroke();
    g.fillStyle = 'rgba(255,220,150,.3)'; g.fillRect(x + 6, 168, 56, 50);
    const cores = [['#e8402e', '#ffd23a', '#4aa83a'], ['#c8ccd8', '#8a9ab8', '#e8e0d0'], ['#ff8a3a', '#e8402e', '#7ac84a']][i % 3];
    g.fillStyle = '#8a5a34'; g.fillRect(x + 4, 214, 60, 8);
    for (let k = 0; k < 16; k++){ g.fillStyle = cores[k % 3]; g.beginPath(); g.arc(x + 10 + (k % 8) * 6.6, 210 - Math.floor(k / 8) * 5, 3.2, 0, TAU); g.fill(); }
    const tc = ['#d8402e', '#2a8a4a', '#2a5ad8', '#c88a20', '#d8402e'][i]; for (let k = 0; k < 7; k++){ g.fillStyle = k % 2 ? '#ffffff' : tc; g.beginPath(); g.moveTo(x - 6 + k * 11.4, 150); g.lineTo(x + 5.4 + k * 11.4, 150); g.lineTo(x + 5.4 + k * 11.4, 160); g.quadraticCurveTo(x - .3 + k * 11.4, 166, x - 6 + k * 11.4, 160); g.fill(); } }
  /* grilanda de bombillas */
  for (let k = 0; k <= 40; k++){ const u = k / 40, x = u * W, y = 70 + Math.sin(u * PI * 3) * 10; g.fillStyle = k % 2 ? '#fff4c0' : '#ffd23a'; g.beginPath(); g.arc(x, y, 1.8, 0, TAU); g.fill(); }
  g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k <= 40; k += 2){ const u = k / 40; brillo(u * W, 70 + Math.sin(u * PI * 3) * 10, 6, '#ffe080', .35); } g.restore();
  /* chan de lousas */
  g.fillStyle = '#a89a84'; g.fillRect(0, 250, W, 30); g.strokeStyle = 'rgba(60,40,30,.25)'; g.lineWidth = 1; for (let i = -8; i <= 8; i++){ g.beginPath(); g.moveTo(W / 2 + i * 34, 250); g.lineTo(W / 2 + i * 60, H); g.stroke(); } g.beginPath(); g.moveTo(0, 260); g.lineTo(W, 260); g.stroke();
  const gm = g.createLinearGradient(0, 0, W, 0); gm.addColorStop(0, 'rgba(255,230,180,.25)'); gm.addColorStop(1, 'rgba(255,230,180,0)'); g.fillStyle = gm; g.fillRect(0, 0, W, H);
  bokeh(8, 70, ['#fff0c8'], .2, tt);
}

function viñedo(tt){
  g.imageSmoothingEnabled = true; pon(CEO_MA, -200 - (tt * 10) % 200, -20, CEO_MA.lw, CEO_MA.lh + 40);
  g.fillStyle = '#3a7ac8'; g.fillRect(0, 118, W, 8); g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 20; i++) g.fillRect(rnd(i) * W, 120 + rnd(i * 3) * 5, 8, .8);
  { const gg = g.createLinearGradient(0, 126, 0, H); gg.addColorStop(0, '#9ac88a'); gg.addColorStop(.3, '#6aa84a'); gg.addColorStop(1, '#3e7a2e'); g.fillStyle = gg; g.fillRect(0, 126, W, 150); }
  for (let i = -8; i <= 8; i++){ g.strokeStyle = '#3a7a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2 + i * 6, 128); g.lineTo(W / 2 + i * 80, H + 10); g.stroke();
    g.strokeStyle = '#8ac86a'; g.lineWidth = 1; g.beginPath(); g.moveTo(W / 2 + i * 6, 128); g.lineTo(W / 2 + i * 80 - 6, H + 10); g.stroke(); }
  { const hz = g.createLinearGradient(0, 118, 0, 160); hz.addColorStop(0, 'rgba(230,240,255,.55)'); hz.addColorStop(1, 'rgba(230,240,255,0)'); g.fillStyle = hz; g.fillRect(0, 118, W, 42); }   // néboa na distancia
  g.save(); g.globalCompositeOperation = 'lighter'; brillo(240, 10, 120, '#fffae0', .5); g.restore();
}
function vapor(x, y, tt, n = 4, s = 1){ g.strokeStyle = 'rgba(240,250,255,.5)'; g.lineWidth = 4 * s; g.lineCap = 'round';
  for (let i = 0; i < n; i++){ const ph = (tt * .9 + i / n) % 1, yy = y - ph * 60 * s; g.globalAlpha = (1 - ph) * .7; g.beginPath(); g.moveTo(x + i * 14 * s - 20 * s, yy); g.bezierCurveTo(x + i * 14 * s - 10 * s, yy - 12 * s, x + i * 14 * s - 30 * s, yy - 22 * s, x + i * 14 * s - 18 * s, yy - 34 * s); g.stroke(); } g.globalAlpha = 1; }
function sacoXeo(x, y, s){ g.fillStyle = 'rgba(220,240,255,.92)'; g.beginPath(); g.roundRect(x - 24 * s, y - 34 * s, 48 * s, 40 * s, 10 * s); g.fill(); g.fillStyle = 'rgba(150,190,230,.5)'; g.fillRect(x - 20 * s, y - 10 * s, 40 * s, 12 * s);
  g.fillStyle = '#2a6ad8'; g.fillRect(x - 6 * s, y - 40 * s, 12 * s, 7 * s); g.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 5; i++) g.fillRect(x - 16 * s + i * 7 * s, y - 26 * s + (i % 2) * 6 * s, 5 * s, 4 * s); }
function roupa(x, y, rot, s, tipo, col){
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); sombraObx(.28, 6, 3); { const gr = g.createLinearGradient(-16, -14, 16, 16); gr.addColorStop(0, cla(col, .3)); gr.addColorStop(.5, col); gr.addColorStop(1, esc(col, .22)); g.fillStyle = gr; }
  if (tipo === 0){ g.beginPath(); g.moveTo(-14, -10); g.lineTo(-6, -14); g.lineTo(6, -14); g.lineTo(14, -10); g.lineTo(18, -2); g.lineTo(10, 0); g.lineTo(10, 16); g.lineTo(-10, 16); g.lineTo(-10, 0); g.lineTo(-18, -2); g.fill(); }
  else if (tipo === 1){ g.beginPath(); g.roundRect(-4, -14, 9, 20, 3); g.roundRect(-4, 2, 16, 8, 4); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(-4, -14, 9, 4); }
  else if (tipo === 2){ g.beginPath(); g.arc(0, 0, 11, 0, TAU); g.arc(-9, -9, 5, 0, TAU); g.arc(9, -9, 5, 0, TAU); g.fill(); g.fillStyle = '#2a1a14'; g.fillRect(-4, -2, 2, 2); g.fillRect(3, -2, 2, 2); g.fillStyle = cla(col, .4); g.beginPath(); g.ellipse(0, 4, 4, 3, 0, 0, TAU); g.fill(); }
  else { g.fillRect(-12, -15, 24, 30); g.shadowColor = 'transparent'; g.fillStyle = '#ffffff'; g.fillRect(-10, -13, 3, 26); g.fillStyle = cla(col, .3); g.fillRect(-5, -8, 14, 3); }
  g.shadowColor = 'transparent'; g.restore();
}
function noiteFiestra(tt, k = 1){
  ceoGrad([[0, '#050820'], [.6, '#12205a'], [1, '#2a3a86']]);
  for (let i = 0; i < 80; i++){ g.fillStyle = `rgba(255,255,255,${.3 + .5 * Math.abs(Math.sin(tt * 2 + i))})`; g.fillRect(rnd(i) * W, rnd(i * 3) * 170, rnd(i * 7) > .9 ? 1.4 : .8, rnd(i * 7) > .9 ? 1.4 : .8); }
  g.fillStyle = '#0a1030'; for (let i = 0; i < 14; i++){ const x = i * 38 - 10, h = 18 + rnd(i * 2) * 26; g.fillRect(x, 200 - h, 40, h + 10); }
  g.fillStyle = '#ffd890'; for (let i = 0; i < 40; i++) g.fillRect(rnd(i * 5) * W, 178 + rnd(i * 9) * 24, 1.6, 1.6);
  g.fillStyle = '#3a6ad8'; g.fillRect(0, 204, W, 6); g.fillStyle = 'rgba(255,220,140,.4)'; for (let i = 0; i < 30; i++) g.fillRect(rnd(i * 11) * W, 205 + rnd(i) * 4, 6, .8);
}
function marcoFiestra(){
  g.fillStyle = '#f4efe4'; g.fillRect(0, 0, 18, H); g.fillRect(W - 18, 0, 18, H); g.fillRect(0, 0, W, 14); g.fillRect(0, 226, W, 60); g.fillRect(200, 0, 8, 226); g.fillRect(0, 46, 200, 6);
  g.fillStyle = '#d8d0c0'; g.fillRect(14, 14, 4, 212); g.fillRect(W - 18, 14, 4, 212); g.fillRect(0, 226, W, 4);
  g.fillStyle = '#c8bca8'; g.fillRect(0, 240, W, 34);
  bokeh(8, 90, ['#ff5a5a', '#ffd23a', '#7ac8ff', '#9aff8a'], .35, 0);
}

/* ---------- accións de cada familiar (k = tempos dende o comezo da escena) ---------- */
function accAlfonso(b, k){
  const tt = b * BT;
  if (k < 1.8){ interior('#fbe8c8', '#e8a878', tt); radiais(240, 130, 36, b, 'rgba(255,255,255,.55)', 70);
    const u = k / 1.8, kx = 240 + Math.sin(u * 3) * 24, ky = lerp(250, 120, eo(u * 1.25)); chaves(kx, ky, tt * 14, 2.6);
    for (let i = 0; i < 3; i++) estrela(kx + Math.cos(tt * 9 + i * 2) * 40, ky + Math.sin(tt * 9 + i * 2) * 30, 5, '#ffffff', .8);
    if (k > 1.3){ const v = eo((k - 1.3) / .35); puno(lerp(470, kx + 26, v), lerp(300, ky + 22, v), -.5, 2.2, NPR.T.alfonso.skin); }
    return; }
  interior('#fbe8c8', '#e8a878', tt); reloxo(420, 58, 22, 8, 30);
  { const ent = eo((k - 2) / .6); if (ent > 0) pbCorpo(bustoA('bisavo', {vento: .1, ...xp(k, [[0, 'sorpresa'], [3, 'risa']]), mira: 1, contraluz: '#fff4d8'}, tt), lerp(-60, 66, ent), 146, 1, H + 10); }
  pb(bustoA('alfonso', {vento: .25, ...xp(k, [[0, 'sorpresa'], [1.2, 'decidida'], [3.4, 'alegre']]), brillo: (k - 2.4) * 2.5, contraluz: '#fff4d8'}, tt), 226, 130, 1.6);
  pb(bustoA('leo', {expr: 'risa', mira: -1, vento: .2}, tt), 372, 220 + Math.sin(tt * 9) * 3, 1.05, .14);
  pb(bustoA('atenea', {expr: 'alegre', mira: 1}, tt), 142, 218, .95, -.1);
  puno(318, 82, -.25, 1.4, NPR.T.alfonso.skin); chaves(326, 62, Math.sin(tt * 4) * .25 - .3, 1.5); estrela(340, 52, 7, '#ffffff', .6 + .4 * Math.sin(tt * 10));
  difusion(.2);
}
/* o coche negro de Aurita aparcado na praza, de lado: Moncha ao volante; ábrese a porta de atrás e asoma Aurita co bastón */
function cocheNegro(k, tt, b){
  const ab = eo((k - .4) / 1.2), z = 1 + k * .02;
  g.save(); g.translate(W / 2, 200); g.scale(z, z); g.translate(-W / 2, -200);
  /* chan da praza (lousas) e sombra do coche */
  { const gs = g.createLinearGradient(0, 248, 0, H); gs.addColorStop(0, '#a8987e'); gs.addColorStop(1, '#8a7a64'); g.fillStyle = gs; g.fillRect(-20, 248, W + 40, 40);
    g.strokeStyle = 'rgba(60,40,20,.18)'; g.lineWidth = 1; for (let x = -20; x < W + 20; x += 34){ g.beginPath(); g.moveTo(x, 248); g.lineTo(x - 20, H + 10); g.stroke(); }
    g.fillStyle = 'rgba(20,14,10,.35)'; g.beginPath(); g.ellipse(240, 258, 210, 10, 0, 0, TAU); g.fill(); }
  const X0 = 42, X1 = 438;
  /* rodas */
  const roda = cx => { g.fillStyle = '#0a0a0e'; g.beginPath(); g.arc(cx, 236, 27, 0, TAU); g.fill();
    const gr = g.createRadialGradient(cx - 4, 232, 2, cx, 236, 15); gr.addColorStop(0, '#f2f4f8'); gr.addColorStop(.6, '#9aa0ac'); gr.addColorStop(1, '#5a606c'); g.fillStyle = gr; g.beginPath(); g.arc(cx, 236, 14, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(40,44,54,.6)'; g.lineWidth = 1.4; for (let a = 0; a < 5; a++){ const an = a / 5 * TAU; g.beginPath(); g.moveTo(cx + Math.cos(an) * 4, 236 + Math.sin(an) * 4); g.lineTo(cx + Math.cos(an) * 12, 236 + Math.sin(an) * 12); g.stroke(); } };
  /* habitáculo: cristais (por detrás da carrozaría) */
  const cab = new Path2D(); cab.moveTo(118, 150); cab.lineTo(168, 102); cab.quadraticCurveTo(176, 96, 190, 96); cab.lineTo(318, 96); cab.quadraticCurveTo(334, 96, 344, 106); cab.lineTo(378, 150); cab.closePath();
  g.fillStyle = '#121218'; g.fill(cab);
  g.save(); g.clip(cab);
  const vg = g.createLinearGradient(0, 96, 0, 150); vg.addColorStop(0, '#8aa8c8'); vg.addColorStop(1, '#3a4a60'); g.fillStyle = vg; g.fillRect(100, 90, 300, 64);
  /* Moncha ao volante, detrás do cristal */
  g.save(); g.globalAlpha = .85; pbCorpo(bustoA('moncha', {expr: 'decidida', mira: -1}, tt), 200, 136, .5, 160); g.restore();
  g.fillStyle = 'rgba(200,225,255,.28)'; g.beginPath(); g.moveTo(150, 150); g.lineTo(200, 96); g.lineTo(222, 96); g.lineTo(172, 150); g.fill(); g.beginPath(); g.moveTo(300, 150); g.lineTo(346, 96); g.lineTo(356, 96); g.lineTo(310, 150); g.fill();
  g.restore();
  /* columnas entre cristais */
  g.fillStyle = '#16161e'; g.fillRect(236, 96, 8, 56); g.beginPath(); g.moveTo(340, 102); g.lineTo(378, 150); g.lineTo(364, 150); g.lineTo(330, 104); g.fill();
  /* carrozaría negra brillante */
  const car = new Path2D(); car.moveTo(X0 + 6, 214); car.quadraticCurveTo(X0, 168, X0 + 30, 160); car.lineTo(118, 150); car.lineTo(378, 150); car.quadraticCurveTo(X1 - 10, 154, X1 - 4, 176); car.quadraticCurveTo(X1 + 4, 206, X1 - 8, 222); car.lineTo(X0 + 6, 222); car.closePath();
  { const gc = g.createLinearGradient(0, 150, 0, 224); gc.addColorStop(0, '#4a4c5a'); gc.addColorStop(.18, '#1e1f28'); gc.addColorStop(.6, '#0c0c12'); gc.addColorStop(1, '#1a1a22'); g.fillStyle = gc; g.fill(car); }
  /* reflexo do ceo e da fachada na chapa, que corre devagar */
  g.save(); g.clip(car); const rx = (tt * 30) % 520 - 40;
  g.fillStyle = 'rgba(190,215,250,.22)'; g.fillRect(X0, 160, X1 - X0, 5); g.fillStyle = 'rgba(255,240,220,.12)'; g.fillRect(X0, 186, X1 - X0, 3);
  g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(rx, 152); g.lineTo(rx + 22, 152); g.lineTo(rx - 8, 224); g.lineTo(rx - 30, 224); g.fill(); g.restore();
  /* ocos das rodas e rodas */
  g.fillStyle = '#060608'; for (const cx of [112, 368]){ g.beginPath(); g.arc(cx, 236, 33, PI, 0); g.fill(); } roda(112); roda(368);
  /* cromados, faros e piloto */
  g.fillStyle = '#c8ccd6'; g.fillRect(X0 + 4, 210, 50, 4); g.fillRect(X1 - 50, 210, 46, 4); g.fillStyle = 'rgba(220,226,238,.7)'; g.fillRect(150, 182, 180, 1.6);
  g.fillStyle = '#fff6d8'; g.beginPath(); g.ellipse(X0 + 12, 176, 7, 5, -.2, 0, TAU); g.fill(); g.save(); g.globalCompositeOperation = 'lighter'; brillo(X0 + 10, 176, 18, '#fff0c0', .5); g.restore();
  g.fillStyle = '#c82028'; g.beginPath(); g.roundRect(X1 - 12, 168, 8, 16, 3); g.fill();
  /* porta dianteira (liñas) e retrovisor */
  g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(152, 152); g.lineTo(150, 220); g.moveTo(240, 152); g.lineTo(240, 220); g.stroke();
  g.fillStyle = '#2a2a34'; g.fillRect(226, 166, 10, 3); g.fillStyle = '#16161e'; g.beginPath(); g.roundRect(150, 142, 16, 12, 4); g.fill();
  /* porta traseira: ábrese cara á cámara sobre a bisagra dianteira e deixa ver a Aurita no asento */
  const hx = 242, dwid = 96, ow = dwid * Math.cos(ab * 1.25), oo = ab * 16;
  if (ab > 0){ g.save(); g.beginPath(); g.rect(hx, 98, dwid, 124); g.clip();
    const gi = g.createLinearGradient(0, 98, 0, 222); gi.addColorStop(0, '#2a2026'); gi.addColorStop(1, '#4a3a38'); g.fillStyle = gi; g.fillRect(hx, 98, dwid, 124);
    g.fillStyle = '#5a4a46'; g.beginPath(); g.roundRect(hx + 4, 168, dwid - 8, 54, 6); g.fill();
    g.restore();
    /* Aurita sentada no asento de atrás, de cintura para arriba; ao abrirse a porta xira e saca as pernas para baixar */
    const T = NPR.T.aurita, pe = eo((k - 1) / .7), Bx = T.baixo, Bs = esc(Bx, .3);
    g.save(); g.beginPath(); g.rect(hx - 14, 60, dwid + 30, 140); g.clip(); g.globalAlpha = clamp(ab * 1.4);
    pbCorpo(bustoA('aurita', {expr: k > 1.7 ? 'decidida' : 'sorpresa', mira: -1, contraluz: '#fff4d8'}, tt), hx + 52, 146 - ab * 4, .6, 200); g.restore();
    /* colo: as coxas sobre o asento, cara á porta */
    g.globalAlpha = clamp(ab * 1.4);
    { const gl = g.createLinearGradient(0, 190, 0, 208); gl.addColorStop(0, Bx); gl.addColorStop(1, Bs); g.fillStyle = gl; g.beginPath(); g.roundRect(hx + 22, 190, 58, 18, 8); g.fill(); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(hx + 22, 188, 58, 3); }
    /* soleira da porta */
    { const gsl = g.createLinearGradient(0, 208, 0, 222); gsl.addColorStop(0, '#2a2a34'); gsl.addColorStop(1, '#0c0c12'); g.fillStyle = gsl; g.fillRect(hx, 208, dwid, 14); g.fillStyle = 'rgba(220,226,238,.6)'; g.fillRect(hx, 208, dwid, 1.4); }
    /* pernas que baixan ata o chan da praza, cos zapatos */
    if (pe > 0){ const L = 40 * pe;
      g.fillStyle = 'rgba(20,14,10,.3)'; g.beginPath(); g.ellipse(hx + 52, 252, 22 * pe, 3.5, 0, 0, TAU); g.fill();
      for (const [x0, dx] of [[hx + 38, -3], [hx + 62, 3]]){ const gp = g.createLinearGradient(x0 - 7, 0, x0 + 7, 0); gp.addColorStop(0, Bs); gp.addColorStop(.45, Bx); gp.addColorStop(1, Bs);
        g.fillStyle = gp; g.beginPath(); g.roundRect(x0 - 7, 200, 14, 10 + L, 6); g.fill();
        if (pe > .7){ const y = 210 + L; g.fillStyle = T.zap; g.beginPath(); g.ellipse(x0 + dx + 2, y, 9, 4.6, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x0 + dx - 7, y + 2, 18, 2.4); } } }
    g.globalAlpha = 1;
    /* brazos: os dous saen dos ombros. A man esquerda descansa no colo; a dereita colle o bastón e érgueo coma unha espada */
    { const ub = eo((k - 1.5) / .7), Sk = T.skin, Tp = T.top, al = clamp(ab * 1.4), cy = 146 - ab * 4, sh = 27, sy = cy + 34;
      const manga = (x0, y0, x1, y1, x2, y2) => { g.lineCap = 'round'; g.lineJoin = 'round';
        g.strokeStyle = esc(Tp, .25); g.lineWidth = 10; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2); g.stroke();
        g.strokeStyle = Tp; g.lineWidth = 8; g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x0 - 2, y0); g.lineTo(x1 - 2, y1); g.stroke(); };
      g.save(); g.globalAlpha = al;
      /* esquerda: do ombro ao colo, coa man aberta enriba da coxa */
      { const ox = hx + 52 - sh, ex = ox - 2, ey = sy + 22, wx = hx + 38, wy = 197;
        manga(ox, sy, ex, ey, wx, wy); manAberta(wx + 5, wy + 1, PI / 2 + .25, .5, Sk, true); }
      /* dereita: en repouso no colo ao principio; despois o cóbado dóbrase e o puño sobe co bastón */
      { const ox = hx + 52 + sh, ex = ox + lerp(2, 12, ub), ey = sy + lerp(22, 17, ub), wx = lerp(hx + 70, ox + 20, ub), wy = lerp(197, sy - 6, ub);
        const rb = lerp(1.2, .35, ub);
        if (ub > 0){ /* bastón polo medio do puño, que non baixa da soleira */
          g.save(); g.beginPath(); g.rect(0, 0, W, 208); g.clip(); g.save(); g.translate(wx, wy); g.rotate(rb); g.lineCap = 'round';
          g.strokeStyle = '#3a1218'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 22); g.lineTo(0, -80); g.stroke(); g.strokeStyle = '#7a2a34'; g.lineWidth = 4; g.stroke();
          g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(0, -10, 3.2, 0, TAU); g.fill(); g.restore(); g.restore(); }
        const dx = ex - wx, dy = ey - wy, rp = Math.atan2(-dx, dy);
        puno(wx, wy, rp, .36, Sk);
        const L = Math.hypot(dx, dy), fx = wx + dx / L * 7, fy = wy + dy / L * 7; manga(ox, sy, ex, ey, fx, fy);
        if (ub > .9){ estrela(wx + Math.sin(rb) * 80, wy - Math.cos(rb) * 80, 9, '#ffffff'); } }
      g.restore(); } }
  if (ab < .02){ g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(hx + dwid - 4, 152); g.lineTo(hx + dwid - 8, 220); g.stroke(); g.fillStyle = '#c8ccd6'; g.fillRect(hx + 70, 168, 12, 3); }
  else { /* folla da porta: trapecio que se achega á cámara ao abrirse */
    const d = new Path2D(); d.moveTo(hx, 98); d.lineTo(hx + ow, 98 - oo); d.lineTo(hx + ow, 222 + oo * 1.3); d.lineTo(hx, 222); d.closePath();
    const gd = g.createLinearGradient(hx, 0, hx + Math.max(ow, 1), 0); gd.addColorStop(0, ab > .05 ? '#20212a' : '#1a1b24'); gd.addColorStop(1, ab > .05 ? '#3a3c48' : '#141520'); g.fillStyle = gd; g.fill(d);
    g.save(); g.clip(d); const yv = 98 - oo * .5; g.fillStyle = ab > .05 ? 'rgba(150,180,215,.55)' : 'rgba(120,150,190,.0)'; g.beginPath(); g.moveTo(hx + 4, 102); g.lineTo(hx + ow - 6, yv + 4); g.lineTo(hx + ow - 6, 148); g.lineTo(hx + 4, 150); g.fill();
    g.fillStyle = 'rgba(220,226,238,.7)'; g.fillRect(hx, 182, ow, 1.6); g.restore();
    g.fillStyle = '#c8ccd6'; g.fillRect(hx + ow * .78, 168 + oo * .2, Math.max(2, 12 * Math.cos(ab)), 3);
    g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 1.4; g.stroke(d); }
  g.restore();
  if (k > 2.1) radiais(hx + 50, 150, 40, b, 'rgba(255,255,255,.5)', 70);
}
function accAurita(b, k){
  const tt = b * BT;
  praza(tt);
  if (k < 3.2){ cocheNegro(k, tt, b); return; }
  k -= 1.6;   /* o plano das tres conserva os seus tempos */
  pbCorpo(bustoA('moncha', {vento: .2, ...xp(k, [[0, 'sorpresa'], [2.6, 'risa']]), mira: 1, contraluz: '#fff4d8'}, tt), 96, 168 + Math.sin(tt * 3) * 2, 1.05, H + 10);
  pbCorpo(bustoA('patrucha', {vento: .2, ...xp(k, [[0, 'panico'], [2.2, 'alegre']]), mira: -.6, contraluz: '#fff4d8'}, tt), 446, 168 + Math.sin(tt * 3 + 1) * 2, 1, H + 10);
  pb(bustoA('aurita', {vento: .3, ...xp(k, [[0, 'decidida'], [3.2, 'risa']]), brillo: null, contraluz: '#fff4d8'}, tt), 230, 130, 1.6);
  /* bastón coma unha espada */
  g.lineCap = 'round'; g.strokeStyle = '#3a1218'; g.lineWidth = 10; g.beginPath(); g.moveTo(300, 290); g.lineTo(460, 20); g.stroke(); g.strokeStyle = '#7a2a34'; g.lineWidth = 7; g.stroke();
  g.strokeStyle = 'rgba(255,200,210,.6)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(302, 284); g.lineTo(458, 24); g.stroke(); g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(330, 242, 5, 0, TAU); g.fill();
  puno(318, 236, .5, 1.3, NPR.T.aurita.skin);
  const gl = clamp((k - 2.2) / 1); if (gl > 0 && gl < 1){ const px = lerp(320, 455, gl), py = lerp(258, 26, gl); estrela(px, py, 14, '#ffffff'); g.save(); g.globalCompositeOperation = 'lighter'; brillo(px, py, 30, '#ffffff', .6); g.restore(); }
  /* caldeiro coa lagosta */
  g.save(); g.translate(-330, 0); g.fillStyle = '#8a8e98'; g.beginPath(); g.moveTo(352, 210); g.lineTo(440, 210); g.lineTo(430, 275); g.lineTo(362, 275); g.fill(); g.fillStyle = '#b8bcc8'; g.beginPath(); g.ellipse(396, 210, 45, 9, 0, 0, TAU); g.fill(); g.fillStyle = '#4a4e58'; g.beginPath(); g.ellipse(396, 210, 39, 6, 0, 0, TAU); g.fill();
  g.strokeStyle = '#d83a2a'; g.lineWidth = 2; for (const s of [-1, 1]){ g.beginPath(); g.moveTo(396 + s * 8, 208); g.bezierCurveTo(396 + s * 20, 160, 396 + s * (40 + Math.sin(tt * 6 + s) * 10), 140, 396 + s * (60 + Math.sin(tt * 5 + s) * 12), 120); g.stroke(); }
  g.fillStyle = '#d83a2a'; g.beginPath(); g.ellipse(418, 202, 9, 5, -.6 + Math.sin(tt * 8) * .2, 0, TAU); g.fill(); g.restore();
  difusion(.18);
}
function accGuillermo(b, k){
  const tt = b * BT;
  if (k < 1.8){ ceoGrad([[0, '#9ac8f0'], [1, '#e8f2fa']]);
    const dx = lerp(380, 150, ei(k / 1.15));
    g.fillStyle = '#8a8e96'; g.fillRect(-20, 40, 520, 220); g.fillStyle = '#a8acb4'; g.fillRect(-20, 40, 520, 8); g.fillStyle = '#5a5e66'; g.fillRect(-20, 200, 520, 4);
    g.fillStyle = '#1a1c24'; g.fillRect(150, 60, 230, 190);
    for (let i = 0; i < 3; i++) sacoXeo(190 + i * 60, 240 - (i % 2) * 12, 1.2);
    vapor(250, 220, tt, 5, 1.2);
    g.fillStyle = '#9a9ea6'; g.fillRect(dx, 56, 236, 198); g.fillStyle = '#b8bcc4'; g.fillRect(dx, 56, 236, 6); g.fillStyle = '#5a5e66'; g.fillRect(dx + 14, 150, 30, 6);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(dx + 60, 56); g.lineTo(dx + 80, 56); g.lineTo(dx + 40, 254); g.lineTo(dx + 20, 254); g.fill();
    if (k > 1.15) radiais(150, 150, 40, b, 'rgba(30,30,40,.7)', 80);
    return; }
  viñedo(tt);
  pb(bustoA('guillermo', {vento: .2, ...xp(k, [[0, 'panico'], [1.6, 'decidida'], [3.4, 'decidida', 1]]), brillo: (k - 2.3) * 2.5, contraluz: '#ffffff'}, tt), 250, 130, 1.6);
  for (let i = 0; i < 3; i++) sacoXeo(70 + i * 40, 266 - (i % 2) * 10, 1.1);
  vapor(110, 240, tt, 5, 1);
  g.fillStyle = 'rgba(150,200,255,.8)'; for (let i = 0; i < 6; i++){ const y = 230 + ((tt * 80 + i * 20) % 40); g.beginPath(); g.ellipse(60 + i * 18, y, 1.6, 2.6, 0, 0, TAU); g.fill(); }
  difusion(.2);
}
function accAtenea(b, k){
  const tt = b * BT;
  if (k < 2){ g.fillStyle = '#0a0812'; g.fillRect(-20, -20, W + 40, H + 40);
    if (k > .4){ const a = eo((k - .4) / .4); estrela(214, 128, 10 * a, '#ffffff'); estrela(268, 128, 10 * a, '#ffffff'); g.save(); g.globalCompositeOperation = 'lighter'; brillo(214, 128, 18 * a, '#9ad8ff', .6); brillo(268, 128, 18 * a, '#9ad8ff', .6); g.restore(); }
    if (k > 1) biberon(240, 210, 1.3, eo((k - 1) / .5));
    { const lz = g.createLinearGradient(240, 0, 240, H); lz.addColorStop(0, 'rgba(150,170,255,.16)'); lz.addColorStop(1, 'rgba(150,170,255,0)'); g.fillStyle = lz; g.beginPath(); g.moveTo(190, -10); g.lineTo(290, -10); g.lineTo(360, H); g.lineTo(120, H); g.fill(); }   // raio de lúa
    { const ch = g.createLinearGradient(0, 236, 0, H); ch.addColorStop(0, 'rgba(60,50,80,.5)'); ch.addColorStop(1, 'rgba(10,8,20,0)'); g.fillStyle = ch; g.fillRect(0, 236, W, 40); }
    sombraObx(.6, 10, 4); for (let i = 0; i < 12; i++){ g.fillStyle = cilindro(i * 44 - 5, i * 44 + 6, '#4a3a58'); g.fillRect(i * 44 - 5, -10, 11, H + 20); } g.shadowColor = 'transparent';
    for (const yy of [40, 240]){ const tr = g.createLinearGradient(0, yy, 0, yy + 10); tr.addColorStop(0, '#6a5a80'); tr.addColorStop(.4, '#4a3a58'); tr.addColorStop(1, '#22182e'); g.fillStyle = tr; g.fillRect(-10, yy, W + 20, 10); }
    return; }
  ceoGrad([[0, '#3a2a6a'], [1, '#8a5aa8']]); bokeh(20, 120, ['#ff5a8a', '#ffd23a', '#5ad8ff', '#7aff8a'], .4, tt);
  g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(90, 0); g.lineTo(90, 30); g.moveTo(60, 30); g.lineTo(120, 30); g.stroke();
  for (let k = 0; k < 3; k++){ const x = 60 + k * 30, y = 50 + Math.sin(tt * 2 + k) * 4; g.beginPath(); g.moveTo(x, 30); g.lineTo(x, y - 8); g.stroke(); estrela(x, y, 8, ['#ffd23a', '#ff8ac0', '#7ac8ff'][k]); }
  for (let k = 0; k < 40; k++){ const x = rnd(k * 3) * W, y = 240 + rnd(k * 5) * 30; g.fillStyle = ['#ff5a8a', '#ffd23a', '#5ad8ff', '#7aff8a'][k % 4]; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(x - 3, y - 3, 2.6, 0, TAU); g.fill(); }
  reloxo(420, 54, 20, 16, 0);
  radiais(240, 140, 28, b, 'rgba(150,230,255,.35)', 90);
  pb(bustoA('atenea', {expr: 'alegre', contraluz: '#ffd0f0', estrelas: true}, tt), 230, 138, 1.72);
  biberon(350, 214, 1.4, .8 + .2 * Math.sin(tt * 8));
  for (let i = 0; i < 6; i++) estrela(350 + Math.cos(tt * 4 + i) * 40, 200 + Math.sin(tt * 4 + i) * 40, 4, '#ffffff', .8);
  difusion(.25);
}
function accIris(b, k){
  const tt = b * BT, COR = ['#ff4a6a', '#ffd23a', '#4ad86a', '#4aa8ff', '#c86aff'];
  if (k < 2){ ceoGrad([[0, '#1a1a2a'], [1, '#2a2a40']]); bokeh(14, 77, ['#ff4a6a', '#4aa8ff', '#c86aff', '#ffd23a'], .22, tt);
    g.save(); g.translate(240, 140); g.rotate(-.06); g.fillStyle = '#1e1e28'; g.beginPath(); g.roundRect(-150, -150, 300, 320, 24); g.fill(); g.fillStyle = '#2a1e4a'; g.beginPath(); g.roundRect(-140, -140, 280, 300, 16); g.fill();
    const fr = Math.floor(tt * 6);
    for (let j = 0; j < 6; j++) for (let i = 0; i < 7; i++){ const x = -120 + i * 40, y = -118 + j * 40, id = i * 7 + j, boom = (j === fr % 6 || i === (fr * 3) % 7) && rnd(fr + id) > .4;
      if (boom){ const u = (tt * 6) % 1; for (let q = 0; q < 6; q++) estrela(x + Math.cos(q) * u * 30, y + Math.sin(q) * u * 30, 4, COR[id % 5], 1 - u); continue; }
      gema(x, y, 15, id % 5, COR[(id * 7 + Math.floor(rnd(id) * 5)) % 5]); }
    g.restore();
    for (let i = 0; i < 2; i++){ const tx = 160 + i * 160 + Math.sin(tt * 22 + i * 2) * 50, ty = 230 - Math.abs(Math.sin(tt * 22 + i)) * 30; puno(tx, ty, -.2 + i * .4, 1.5, NPR.T.iris.skin); }
    horizontais(20, tt, 1400, 'rgba(255,255,255,.4)');
    return; }
  ceoGrad([[0, '#7ac8f0'], [1, '#e8f6ff']]);
  for (let i = 0; i < 18; i++){ const a = i / 18 * TAU + tt * 1.5, r = 150 + Math.sin(tt * 2 + i) * 20; gema(240 + Math.cos(a) * r * 1.3, 140 + Math.sin(a) * r * .7, 10, i % 5, COR[i % 5]); }
  pb(bustoA('iris', {vento: .4, ...xp(k, [[0, 'decidida'], [3.2, 'alegre']]), brillo: (k - 2.3) * 2.5, contraluz: '#ffffff'}, tt), 240, 130, 1.6);
  difusion(.2);
}
function accSofia(b, k){
  const tt = b * BT, COR = ['#ff8a5a', '#5ab0ff', '#ffd23a', '#7ad86a', '#ff7ad0', '#c88aff'];
  ceoGrad([[0, '#e8d8f8'], [1, '#c8a8e8']]); g.save(); g.globalCompositeOperation = 'lighter'; brillo(380, 80, 220, '#fff4e0', .28); g.restore(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(320, 20, 120, 110); g.fillStyle = '#bfe0ff'; g.fillRect(328, 28, 104, 94);
  for (const [x, y, c] of [[40, 30, '#ffd23a'], [100, 50, '#7ac8ff'], [200, 24, '#ff8ac0']]){ g.fillStyle = c; g.save(); g.translate(x, y); g.rotate(.1); g.fillRect(0, 0, 40, 52); g.fillStyle = '#ffffff'; for (let a = 0; a < 5; a++){ const an = a / 5 * TAU - PI / 2; g.beginPath(); g.arc(20 + Math.cos(an) * 10, 24 + Math.sin(an) * 10, 2.2, 0, TAU); g.fill(); } g.restore(); }
  g.fillStyle = '#8a5a34'; g.fillRect(250, 120, 60, 5); for (let k = 0; k < 6; k++){ g.fillStyle = ['#e8402e', '#4aa8ff', '#ffd23a', '#7ad86a', '#c86aff', '#ff8a5a'][k]; g.fillRect(254 + k * 9, 96 + (k % 2) * 4, 7, 24 - (k % 2) * 4); }
  sombraObx(.3, 8, 3); g.fillStyle = '#f4f0fa'; g.beginPath(); g.roundRect(330, 160, 160, 80, 10); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#ff9ac8'; for (let k = 0; k < 6; k++) for (let j = 0; j < 3; j++) if ((k + j) % 2) g.fillRect(336 + k * 25, 166 + j * 22, 25, 22);
  { const fl = g.createLinearGradient(0, 236, 0, H); fl.addColorStop(0, '#8a6aac'); fl.addColorStop(1, '#b89ad6'); g.fillStyle = fl; g.fillRect(0, 236, W, 40); g.strokeStyle = 'rgba(60,30,90,.18)'; g.lineWidth = 1; for (let i = -6; i <= 6; i++){ g.beginPath(); g.moveTo(240 + i * 30, 236); g.lineTo(240 + i * 70, H); g.stroke(); }
    g.fillStyle = 'rgba(40,20,70,.25)'; g.beginPath(); g.ellipse(410, 240, 82, 6, 0, 0, TAU); g.fill(); }
  const voan = (n, rr, s) => { for (let i = 0; i < n; i++){ const a = i / n * TAU + tt * 2.4, r = rr + Math.sin(tt * 3 + i) * 20; roupa(240 + Math.cos(a) * r * 1.4, 140 + Math.sin(a) * r * .8, a + tt * 3, s, i % 4, COR[i % COR.length]); } };
  if (k < 2){ voan(12, 110, 1.6);
    g.fillStyle = '#8a5a34'; g.beginPath(); g.roundRect(120, 190, 240, 90, 10); g.fill(); g.fillStyle = '#a8703e'; g.fillRect(126, 196, 228, 8); g.fillStyle = '#e8d8c0'; g.fillRect(140, 204, 200, 60);
    const lid = Math.abs(Math.sin(tt * 9)) * .5; g.save(); g.translate(120, 190); g.rotate(-.9 - lid); g.fillStyle = '#7a4a2a'; g.beginPath(); g.roundRect(0, -80, 240, 80, 10); g.fill(); g.restore();
    radiais(240, 150, 24, b, 'rgba(255,255,255,.5)', 100);
    return; }
  voan(10, 140, 1.2);
  const salto = Math.abs(Math.sin((k - 2) * 2.6)) * 26;
  pb(bustoA('sofia', {vento: .6, ...xp(k, [[0, 'panico'], [1.4, 'decidida'], [3.4, 'alegre']]), contraluz: '#ffffff'}, tt), 240, 134 - salto, 1.64);
  g.fillStyle = '#8a5a34'; g.beginPath(); g.roundRect(100, 236, 280, 60, 10); g.fill(); g.fillStyle = '#a8703e'; g.fillRect(106, 240, 268, 6); g.fillStyle = '#f2c14e'; g.fillRect(230, 244, 20, 10);
  roupa(150, 236, .4, 1.2, 1, '#5ab0ff'); roupa(330, 238, -.3, 1.2, 0, '#ff8a5a');
  difusion(.2);
}
function accIsidro(b, k){
  const tt = b * BT;
  ceoGrad([[0, '#14141e'], [1, '#2a2a36']]);
  for (let y = 0; y < 230; y += 22) for (let x = (y / 22) % 2 ? -20 : 0; x < W; x += 44){ g.fillStyle = rnd(x + y * 3) > .5 ? '#2e2c36' : '#34323c'; g.beginPath(); g.roundRect(x + 1, y + 1, 42, 20, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(x + 3, y + 3, 38, 3); }
  g.fillStyle = '#3a7a5a'; g.fillRect(360, 30, 80, 70); g.fillStyle = '#9ac8ff'; g.fillRect(368, 38, 64, 54); g.fillStyle = '#3a7a5a'; g.fillRect(397, 38, 6, 54);
  g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createLinearGradient(400, 60, 220, 270); gl.addColorStop(0, 'rgba(150,200,255,.35)'); gl.addColorStop(1, 'rgba(150,200,255,0)'); g.fillStyle = gl; g.beginPath(); g.moveTo(368, 38); g.lineTo(432, 38); g.lineTo(330, 270); g.lineTo(150, 270); g.fill();
  for (let i = 0; i < 30; i++){ const x = 200 + rnd(i) * 200 + Math.sin(tt + i) * 6, y = 60 + rnd(i * 3) * 200; g.fillStyle = 'rgba(200,220,255,.6)'; g.fillRect(x, y, .8, .8); } g.restore();
  for (const bx of [40, 104]){ sombraObx(.4, 8, 3); g.fillStyle = '#5a3a22'; g.beginPath(); g.ellipse(bx, 196, 30, 40, 0, 0, TAU); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = cilindro(bx - 30, bx + 30, '#6a4428'); g.beginPath(); g.ellipse(bx, 196, 30, 40, 0, 0, TAU); g.fill(); g.strokeStyle = '#2a1a10'; g.lineWidth = 3; for (const yy of [172, 196, 220]){ g.beginPath(); g.ellipse(bx, yy, 29.5, 4, 0, 0, PI); g.stroke(); }
    g.fillStyle = 'rgba(255,200,140,.18)'; g.beginPath(); g.ellipse(bx - 10, 190, 8, 30, 0, 0, TAU); g.fill(); }
  g.strokeStyle = '#1a1a20'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(250, 0); g.lineTo(250, 40); g.stroke(); g.fillStyle = '#3a3a44'; g.beginPath(); g.moveTo(238, 48); g.lineTo(262, 48); g.lineTo(256, 40); g.lineTo(244, 40); g.fill();
  g.save(); g.globalCompositeOperation = 'lighter'; brillo(250, 52, 70, '#ffc870', .35); brillo(250, 50, 8, '#ffffff', .9); g.restore();
  g.fillStyle = '#4a4650'; g.fillRect(0, 230, W, 40); g.fillStyle = 'rgba(255,200,140,.08)'; g.beginPath(); g.ellipse(250, 236, 120, 10, 0, 0, TAU); g.fill();
  if (k < 2){ for (let i = 0; i < 5; i++) capacho(60 + i * 92, 240, 1.5, '#1a1a20', i === 2 ? Math.sin(tt * 30) * .08 * (k > .6 ? 1 : 0) : 0);
    if (k > 1.3){ const u = eo((k - 1.3) / .5); limon(244, 200 - u * 60, 1.6, u); }
    return; }
  pb(bustoA('isidro', {vento: .15, ...xp(k, [[0, 'sorpresa'], [2.6, 'decidida'], [3.6, 'decidida', 1]]), brillo: (k - 2.4) * 2.5, contraluz: '#9ac8ff'}, tt), 240, 130, 1.6);
  capacho(70, 262, 1.6); capacho(410, 262, 1.6); limon(400, 210 + Math.sin(tt * 3) * 4, 1.3);
  difusion(.2);
}
function accAdri(b, k){
  /* plano desde o salpicadeiro: Adrián (copiloto, á esquerda) dá indicacións e Verónica (condutora, á dereita) manda co volante */
  const tt = b * BT, z = 1 + ei(k / 4.5) * .06, Sv = NPR.T.veronica.skin, As = NPR.T.adrian.skin;
  g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2 + Math.sin(tt * 7) * .8);
  /* teito e luneta traseira coa estrada e as luces que se afastan */
  { const te = g.createLinearGradient(0, 0, 0, 60); te.addColorStop(0, '#2a2a34'); te.addColorStop(1, '#4a4a56'); g.fillStyle = te; g.fillRect(-20, -20, W + 40, 90); }
  g.save(); g.beginPath(); g.roundRect(130, 34, 220, 70, 16); g.clip();
  { const lu = g.createLinearGradient(0, 34, 0, 104); lu.addColorStop(0, '#2a2a6a'); lu.addColorStop(.6, '#c86a8a'); lu.addColorStop(1, '#ffa05a'); g.fillStyle = lu; g.fillRect(130, 34, 220, 70); }
  g.fillStyle = '#3a3040'; g.beginPath(); g.moveTo(130, 104); g.lineTo(232, 74); g.lineTo(248, 74); g.lineTo(350, 104); g.fill();
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++){ const u = (tt * .6 + rnd(i)) % 1, sx = rnd(i * 3) > .5 ? 1 : -1, x = 240 + sx * (1 - u) * 90, y = 74 + (1 - u) * 30; g.fillStyle = `rgba(255,${rnd(i) > .5 ? 80 : 230},${rnd(i) > .5 ? 80 : 200},${u})`; g.fillRect(x, y, 1 + (1 - u) * 3, 1); } g.restore();
  g.restore();
  /* asentos traseiros e fiestras laterais con farolas que pasan */
  { const at = g.createLinearGradient(0, 100, 0, 200); at.addColorStop(0, '#3a3440'); at.addColorStop(1, '#1e1a22'); g.fillStyle = at; g.fillRect(-20, 100, W + 40, 120); }
  for (const sx of [-1, 1]){ const x0 = sx < 0 ? -10 : W - 70; g.fillStyle = '#1a1a24'; g.beginPath(); g.moveTo(x0, 20); g.lineTo(x0 + 80, 30); g.lineTo(x0 + 80, 150); g.lineTo(x0, 170); g.fill();
    g.save(); g.beginPath(); g.moveTo(x0 + 6, 30); g.lineTo(x0 + 74, 38); g.lineTo(x0 + 74, 140); g.lineTo(x0 + 6, 156); g.clip();
    const ce = g.createLinearGradient(0, 30, 0, 156); ce.addColorStop(0, '#3a3a7a'); ce.addColorStop(1, '#d88a8a'); g.fillStyle = ce; g.fillRect(x0, 20, 80, 150);
    const u = (tt * 1.3 + (sx > 0 ? .5 : 0)) % 1; g.save(); g.globalCompositeOperation = 'lighter'; brillo(x0 + 80 - u * 100, 70, 30, '#ffd890', .8); g.restore(); g.restore(); }
  /* respaldos dos asentos dianteiros, detrás de cada un */
  for (const sx of [150, 334]){ const rs = g.createLinearGradient(sx - 70, 0, sx + 70, 0); rs.addColorStop(0, '#24202a'); rs.addColorStop(.3, '#4a4452'); rs.addColorStop(1, '#1a1620'); g.fillStyle = rs;
    sombraObx(.5, 10, 3); g.beginPath(); g.roundRect(sx - 64, 118, 128, 170, 26); g.fill(); g.beginPath(); g.roundRect(sx - 36, 66, 72, 48, 16); g.fill(); g.shadowColor = 'transparent'; }
  /* luz das farolas que cruza as caras */
  const lz = (tt * 1.1) % 1;
  const exA = xp(k, [[0, 'decidida'], [1.8, 'sorpresa'], [3.2, 'alegre']]), exV = xp(k, [[0, 'decidida', 1], [1.8, 'picara'], [3.2, 'risa']]);
  pbCorpo(bustoA('adrian', {...exA, mira: k < 1.8 ? 1 : .6, sombras: lz, contraluz: '#ffb070'}, tt), 150, 140, 1.22, H + 10);
  pbCorpo(bustoA('veronica', {...exV, mira: k < 1.8 ? -.4 : -1, sombras: lz + .3, contraluz: '#ffb070'}, tt), 334, 140, 1.22, H + 10);
  /* cintos de seguridade */
  for (const [x0, x1, y0] of [[96, 196, 178], [384, 292, 178]]){ g.strokeStyle = '#2a2a30'; g.lineWidth = 9; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, 290); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + 2, y0); g.lineTo(x1 + 2, 290); g.stroke(); }
  /* brazos de Verónica ata o volante */
  const top = NPR.T.veronica.top;
  capsula(296, 214, 300, 246, 11, top, {r1: 10}); capsula(372, 214, 370, 246, 11, top, {r1: 10});
  /* volante visto de fronte (por detrás) diante de Verónica, coas mans ás dez e dez */
  const vr = Math.sin(tt * 2.4) * .12;
  g.save(); g.translate(334, 250); g.rotate(vr); sombraObx(.5, 8, 3);
  g.strokeStyle = '#1a1a22'; g.lineWidth = 12; g.beginPath(); g.ellipse(0, 0, 66, 34, 0, 0, TAU); g.stroke(); g.shadowColor = 'transparent';
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(0, -1.5, 66, 34, 0, PI * 1.1, PI * 1.9); g.stroke();
  g.fillStyle = '#26262e'; g.beginPath(); g.ellipse(0, 6, 22, 14, 0, 0, TAU); g.fill(); g.strokeStyle = '#1a1a22'; g.lineWidth = 7; g.beginPath(); g.moveTo(-60, 6); g.lineTo(-18, 6); g.moveTo(60, 6); g.lineTo(18, 6); g.stroke();
  g.restore();
  puno(334 - 58 * Math.cos(vr) - 4, 246 - 58 * Math.sin(vr), -.5 + vr, 1.05, Sv); puno(334 + 58 * Math.cos(vr) + 4, 246 + 58 * Math.sin(vr), .5 + vr, 1.05, Sv);
  /* Adrián sinala adiante (cara á cámara): brazo en escorzo e dedo que apunta */
  const hx = 228 + Math.sin(tt * 6) * 2, hy = 176 + Math.cos(tt * 6) * 2;
  capsula(178, 232, hx - 6, hy + 10, 13, NPR.T.adrian.top, {r1: 11});
  capsula(hx - 8, hy + 12, hx - 4, hy + 6, 10.5, '#f4f4f8', {sombra: false});
  { const {Sl: al, Sd: ad} = tonsPel(As); sombraPel(.35, 5); g.fillStyle = As; g.beginPath(); g.roundRect(hx - 12, hy - 10, 24, 22, 9); g.fill(); semSombraPel();
    const gr = g.createRadialGradient(hx - 4, hy - 4, 1, hx, hy, 18); gr.addColorStop(0, al); gr.addColorStop(.55, As); gr.addColorStop(1, ad); g.fillStyle = gr; g.beginPath(); g.roundRect(hx - 12, hy - 10, 24, 22, 9); g.fill();
    g.strokeStyle = rgba(ad, .5); g.lineWidth = 1; for (let i = 0; i < 3; i++){ g.beginPath(); g.moveTo(hx - 10, hy - 2 + i * 5); g.quadraticCurveTo(hx, hy + i * 5, hx + 10, hy - 2 + i * 5); g.stroke(); }
    /* índice en escorzo: unha cápsula curta coa uña cara á cámara */
    capsula(hx + 4, hy - 8, hx + 10, hy - 20, 5, As, {r1: 5.4, unlla: true}); }
  if (k > 1.8 && k < 3.2) for (let i = 0; i < 3; i++) estrela(hx + 24 + i * 10, hy - 28 - i * 6, 5 - i, '#ffffff', .8 - i * .2);
  /* salpicadeiro en primeiro termo, cos indicadores acesos */
  { const da = g.createLinearGradient(0, 252, 0, H); da.addColorStop(0, '#3a3a48'); da.addColorStop(.25, '#1e1e28'); da.addColorStop(1, '#0a0a10'); g.fillStyle = da; g.beginPath(); g.moveTo(-20, 262); g.quadraticCurveTo(240, 246, W + 20, 262); g.lineTo(W + 20, H + 20); g.lineTo(-20, H + 20); g.fill();
    g.fillStyle = 'rgba(255,200,160,.22)'; g.beginPath(); g.moveTo(-20, 262); g.quadraticCurveTo(240, 246, W + 20, 262); g.lineTo(W + 20, 263.5); g.quadraticCurveTo(240, 247.5, -20, 263.5); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; brillo(240, 262, 26, '#5ad8ff', .45); g.restore(); g.fillStyle = '#5ad8ff'; g.fillRect(226, 258, 28, 2.4); }
  g.restore();
  horizontais(14, tt, 1600, 'rgba(255,240,220,.25)', 0, 120);
  difusion(.2);
}
function accAurea(b, k){
  const tt = b * BT;
  ceoGrad([[0, '#5a1a0a'], [1, '#c85a1a']]);
  for (let y = 0; y < 150; y += 16) for (let x = (y / 16) % 2 ? -8 : 0; x < W; x += 16){ g.fillStyle = (x + y) % 48 ? 'rgba(255,230,200,.12)' : 'rgba(120,180,255,.16)'; g.fillRect(x + 1, y + 1, 14, 14); }
  g.fillStyle = '#2a1a14'; g.fillRect(150, 24, 180, 4); for (let k = 0; k < 5; k++){ const x = 166 + k * 36; g.fillRect(x, 28, 2, 10); g.beginPath(); g.ellipse(x + 1, 50 + (k % 2) * 6, 10 - (k % 2) * 3, 12 - (k % 2) * 3, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,180,120,.35)'; g.fillRect(x - 6, 44 + (k % 2) * 6, 3, 10); g.fillStyle = '#2a1a14'; }
  g.save(); g.globalCompositeOperation = 'lighter'; brillo(240, 200, 260, '#ff8a2a', .45); g.restore();
  /* encimeira con fogóns: as tixolas apoian nos queimadores e o lume sae delas (nada flota) */
  const cociña = (salto, dy = 0) => { g.save(); g.translate(0, dy);
    const ct = g.createLinearGradient(0, 206, 0, 222); ct.addColorStop(0, '#f0e2cc'); ct.addColorStop(1, '#b09a80'); sombraObx(.45, 10, -2); g.fillStyle = ct; g.fillRect(-20, 206, W + 40, 16); g.shadowColor = 'transparent';
    g.fillStyle = cilindro(-20, W + 20, '#3a1c14', .3); g.fillRect(-20, 222, W + 40, 60);
    for (const fx of [40, 280]){ const fo = g.createLinearGradient(0, 232, 0, 268); fo.addColorStop(0, '#ffb04a'); fo.addColorStop(1, '#c85a1a'); g.fillStyle = '#1e0e0a'; g.beginPath(); g.roundRect(fx, 230, 160, 42, 6); g.fill(); g.fillStyle = fo; g.beginPath(); g.roundRect(fx + 10, 236, 140, 30, 4); g.fill(); g.fillStyle = 'rgba(255,240,200,.5)'; g.fillRect(fx + 10, 236, 140, 2); }
    [[64, 1.05], [146, 1.15], [334, 1.15], [416, 1.05]].forEach(([bx, sc], i) => {
      g.fillStyle = '#16161c'; g.beginPath(); g.ellipse(bx, 212, 26 * sc, 5.5 * sc, 0, 0, TAU); g.fill();                       // queimador
      g.save(); g.globalCompositeOperation = 'lighter'; brillo(bx, 211, 20 * sc, '#5aa8ff', .5); g.restore();                     // chama azul de gas
      const hop = Math.max(0, Math.sin(tt * 9 + i * 1.7)) * salto;
      tixola(bx - 6 * sc, 206 - hop, sc, tt, i);
    }); g.restore(); };
  if (k < 2){ cociña(7);
    radiais(240, 150, 30, b, 'rgba(255,230,180,.5)', 80);
    return; }
  reloxo(424, 50, 20, 20, 20);
  const ti = eio((k - 2) / .7);   /* a cámara baixa: a encimeira descende e Áurea entra no plano, sen corte */
  pb(bustoA('aurea', {avental: true, vento: .5, ...xp(k, [[0, 'decidida'], [3.3, 'picara']]), brillo: (k - 2.4) * 2.5, contraluz: '#ffb060'}, tt), 240, 132 + (1 - ti) * 150, 1.6);
  cociña(3 + (1 - ti) * 4, 36 * ti);
  for (let i = 0; i < 16; i++){ const u = (tt * .7 + rnd(i)) % 1; g.fillStyle = `rgba(255,${200 + rnd(i) * 55 | 0},120,${1 - u})`; g.fillRect(rnd(i * 3) * W, 210 - u * 200, 1.6, 1.6); }
  difusion(.25);
}
function accLeo(b, k, o = {}){
  const tt = b * BT;
  noiteFiestra(tt);
  luaMaxica(112, 96, 22, tt);
  if (o.rastro != null && o.rastro > 0 && o.rastro < 1.3){ const u = clamp(o.rastro);
    if (u > .05 && u < .95){ const sx = lerp(-20, 500, u) + 10, sy = 60 - Math.sin(u * PI) * 30; for (let i = 5; i >= 0; i--) trineo(sx - i * 3, sy, .42, i ? .1 : .5); }
    const px = lerp(-20, 500, u), py = 60 - Math.sin(u * PI) * 30;
    for (let i = 0; i < 40; i++){ const v = u - i * .008; if (v < 0) break; const x = lerp(-20, 500, v), y = 60 - Math.sin(v * PI) * 30 + Math.sin(i) * 2; estrela(x, y, 3 - i / 20, i % 3 ? '#fff4c0' : '#ffffff', 1 - i / 40); }
    if (u < 1){ g.save(); g.globalCompositeOperation = 'lighter'; brillo(px, py, 26, '#fff0b0', .7); g.restore(); estrela(px, py, 8, '#ffffff'); } }
  const y = lerp(320, 160, eo(k / 1.4)) + Math.sin(tt * 2) * 1.5;
  pb(bustoA('leo', {mira: .2, miraY: -2.2, expr: o.sorpresa ? 'sorpresa' : 'alegre', abre: o.sorpresa ? 1.15 : 1, estrelas: !o.sorpresa, contraluz: '#9ab8ff'}, tt), 340, y, 1.75);
  marcoFiestra();
  maxia(tt, 18, 11, 0, H);
  difusion(.28);
}

/* ======================= A CARREIRA (pantalla partida) ======================= */
const ORDE_C = ['veronica', 'alfonso', 'aurita', 'guillermo', 'atenea', 'iris', 'sofia', 'isa', 'isidro', 'adrian', 'aurea', 'leo'];
const COR_C = {veronica: '#f07a4a', alfonso: '#3aa878', aurita: '#c8306a', guillermo: '#3a6ad8', atenea: '#e86aa8', iris: '#4ab0e0', sofia: '#9a6ad8', isa: '#2a3a8a', isidro: '#4a4a5e', adrian: '#2a52c8', aurea: '#e8702a', leo: '#d8402e'};
/* encadre dun busto nun panel de altura h: cabeza e ombros dentro, cunha marxe arriba */
function encadre(y0, h){ const sc = h * .9 / 132; return [y0 + h * .07 + (75 - 4) * sc, sc]; }
/* busto con corpo que continúa ata yFin (estira a última fila do torso): así ninguén queda flotando */
function pbCorpo(img, x, y, sc, yFin){
  pb(img, x, y, sc); const E = img.width / 140, yb = y + (166 - 75) * sc; if (yFin <= yb) return;
  g.drawImage(img, 0, 165 * E, img.width, 2 * E, x - 70 * sc, yb, 140 * sc, yFin - yb + 1);
}
function panel(pts, id, tt, cx, cy, sc){
  g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.clip();
  const c = COR_C[id], gr = g.createLinearGradient(0, cy - 100, 0, cy + 100); gr.addColorStop(0, cla(c, .3)); gr.addColorStop(1, esc(c, .2)); g.fillStyle = gr; g.fillRect(-20, -20, W + 40, H + 40);
  horizontais(14, tt + cx, 1600, 'rgba(255,255,255,.45)', cy - 90 * sc, cy + 90 * sc);
  const XS = ['panico', 'decidida', 'sorpresa', 'decidida'], xi = (Math.floor(tt * 1.3 + cx * .013) + id.length) % XS.length;
  pb(bustoE(id, {expr: XS[xi], avental: id === 'aurea'}), cx, cy + Math.abs(Math.sin(tt * 10 + cx)) * -4 * sc, sc);
  g.restore();
  g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.stroke();
}
function trivi(tt){
  ceoGrad([[0, '#1a1a5a'], [.6, '#a85a8a'], [1, '#ff9a5a']]);
  g.fillStyle = '#f2ece0'; g.fillRect(110, 20, 260, 250); g.fillStyle = '#c85a3c'; g.beginPath(); g.moveTo(100, 24); g.lineTo(240, -10); g.lineTo(380, 24); g.fill();
  g.fillStyle = '#d6ccb6'; g.fillRect(110, 170, 260, 100); g.fillStyle = '#b8ae98'; for (let x = 110; x < 370; x += 26) g.fillRect(x, 170, 2, 100);
  /* rótulo no alto da fachada, para que se lea aínda coa familia diante */
  sombraObx(.4, 6, 2); { const rb = g.createLinearGradient(0, 2, 0, 26); rb.addColorStop(0, '#4a7aff'); rb.addColorStop(1, '#1e44b8'); g.fillStyle = rb; g.beginPath(); g.roundRect(170, 2, 140, 24, 4); g.fill(); } g.shadowColor = 'transparent';
  const tv = texto('TRIVI', 18, {fill: ['#ffd84a', '#ffb02a'], l1: 1.6, c1: '#14204a', brillo: false}); pon(tv, 240 - tv.lw / 2, 3);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++){ g.fillStyle = '#ffd98a'; g.fillRect(126 + i * 50, 36 + j * 38, 28, 26); g.fillStyle = '#fbf8f0'; g.fillRect(124 + i * 50, 34 + j * 38, 32, 2); g.fillRect(138 + i * 50, 36 + j * 38, 2, 26); }
  g.fillStyle = '#8a5a2a'; g.fillRect(222, 196, 36, 74);
  g.save(); g.globalCompositeOperation = 'lighter'; for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) brillo(140 + i * 50, 49 + j * 38, 26, '#ffc870', .2); g.restore();
  g.fillStyle = '#25683a'; for (let k = 0; k < 3; k++){ g.beginPath(); g.moveTo(400, 100 + k * 40); g.lineTo(440 + k * 6, 160 + k * 40); g.lineTo(360 - k * 6, 160 + k * 40); g.fill(); }
  for (let i = 0; i < 16; i++) { g.fillStyle = ['#ff5a5a', '#ffd23a', '#7ac8ff', '#ffffff'][i % 4]; if (rnd(i + Math.floor(tt * 3)) > .3) g.fillRect(372 + rnd(i) * 56, 110 + rnd(i * 3) * 120, 2, 2); }
}
/* ===== A familia corre pola rúa cara a Trivi (plano lateral en travelling) =====
   mesmo tratamento ca no balcón: dúas filas por estatura, dous brazos por persoa, balanceo e inclinación de cada corpo,
   e un primeiro termo (sebe con luces) que tapa as pernas; Trivi entra pola dereita e chegan á porta */
const CARR = [
  /* [id, x, escala]: fila de atrás (adultos) e de diante (o resto); a cabeza vai á altura que lle dá a estatura */
  ['guillermo', 70, .47], ['aurea', 122, .46], ['isidro', 176, .48], ['adrian', 230, .48], ['alfonso', 284, .48],
  ['aurita', 44, .56], ['isa', 100, .57], ['veronica', 214, .57], ['iris', 270, .57], ['sofia', 156, .56], ['leo', 324, .55]];
function topDe(id){ const T = window.B3D && B3D.axustes ? B3D.axustes(id) : NPR.T[id]; return (T && T.top) || '#888'; }
function correATrivi(k, tt){
  const v = clamp(k / 7), chega = eo((k - 5.2) / .9), vel = 1 - chega * .85;          // a velocidade baixa ao chegar
  const viaxe = (tt - Math.max(0, k - 5.2) * BT * .85) * 140;                          // percorrido da cámara (para o parallax)
  /* ceo de serán e lúa */
  ceoGrad([[0, '#1a1a5a'], [.55, '#8a5aa0'], [1, '#ff9a5a']]);
  g.save(); g.globalCompositeOperation = 'lighter'; brillo(70, 40, 40, '#fff4d8', .5); g.restore(); g.fillStyle = '#fff6e0'; g.beginPath(); g.arc(70, 40, 10, 0, TAU); g.fill();
  /* casas do fondo (parallax lento) con fiestras acesas e grilanda */
  const fondo = (vel2, y0, h0, col, n, seed) => { for (let i = -1; i < n; i++){ const w = 70 + rnd(i + seed) * 40, x = ((i * 96 - viaxe * vel2) % (n * 96) + n * 96) % (n * 96) - 96, h = h0 + rnd(i * 3 + seed) * 30;
      g.fillStyle = col; g.fillRect(x, y0 - h, w, h + 80); g.beginPath(); g.moveTo(x - 4, y0 - h); g.lineTo(x + w / 2, y0 - h - 16); g.lineTo(x + w + 4, y0 - h); g.fill();
      for (let fy = y0 - h + 12; fy < y0 - 10; fy += 22) for (let fx = x + 10; fx < x + w - 14; fx += 22){ const on = rnd(fx * .3 + fy + seed) > .35; g.fillStyle = on ? '#ffd98a' : 'rgba(0,0,0,.25)'; g.fillRect(fx, fy, 10, 12); } } };
  fondo(.15, 170, 60, '#3a2e5a', 7, 3); fondo(.35, 196, 70, '#5a4070', 7, 11);
  /* rúa */
  { const r = g.createLinearGradient(0, 196, 0, H); r.addColorStop(0, '#6a5a78'); r.addColorStop(1, '#2a2236'); g.fillStyle = r; g.fillRect(-20, 196, W + 40, 80);
    g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 12; i++){ const x = ((i * 60 - viaxe * .9) % 720 + 720) % 720 - 60; g.fillRect(x, 214, 26, 2); } }
  /* Trivi entra pola dereita e achégase: o edificio recórtase (sen o seu ceo) */
  { const tx = lerp(430, 350, ei(clamp(k / 6.2))), sc = lerp(.36, .74, ei(clamp(k / 6.4))), by = 214;
    g.save(); g.translate(tx, by); g.scale(sc, sc); g.translate(-240, -270);
    g.beginPath(); g.rect(108, 18, 264, 254); g.moveTo(98, 26); g.lineTo(240, -12); g.lineTo(382, 26); g.closePath(); g.clip(); trivi(tt); g.restore();
    /* a porta acesa ao chegar */
    if (chega > 0){ g.save(); g.globalCompositeOperation = 'lighter'; brillo(tx, by - 30 * sc, 90 * sc, '#ffd890', .55 * chega); g.restore(); } }
  /* a familia: cada quen co seu paso, inclinados cara a diante; ao chegar celebran cos brazos arriba */
  CARR.forEach(([id, x0, s0], i) => { const kk = NPR.kh(id), T = NPR.T[id] || {}, atras = i < 5, fs = i * 1.37 + rnd(i) * 2, cad = 7.5 + rnd(i * 3) * 1.6;
    const paso = Math.sin(tt * cad + fs), bate = Math.abs(paso);
    const y0 = atras ? 268 - 174 * kk : 332 - 166 * kk, sc = s0 * (.86 + .14 * kk);
    const festa = chega > .3, salta = festa ? Math.abs(Math.sin(tt * 6 + fs)) * 8 * chega : 0;
    const x = 20 + x0 * .72 + Math.sin(tt * .9 + fs) * 6 * vel + chega * (atras ? 34 : 24), y = y0 - bate * 5 * vel - salta;
    const rot = .1 * vel + Math.sin(tt * cad * .5 + fs) * .015 - chega * .02;
    const ex = festa ? (i % 2 ? 'risa' : 'alegre') : (i % 3 === 1 ? 'panico' : 'decidida');
    const img = bustoE(id, {expr: ex, mira: festa ? -.2 : 1, miraY: festa ? -1.6 : 0, avental: id === 'aurea'});
    g.save(); g.translate(x, H + 30); g.rotate(rot); g.translate(-x, -H - 30);
    pbCorpo(img, x, y, sc, H + 10);
    const top = topDe(id), Sk = T.skin || '#f0c4a0', sh = 41 * sc, shy = y + 58 * sc;
    { /* os brazos pasan aos poucos da carreira (dobrados, en contrafase) á celebración (arriba, saudando) */
      const f = eio(clamp((chega - .1) / .5)), w = Math.sin(tt * 9 + fs) * .3 * f, sw = paso * vel * (1 - f);
      const aL = lerp(-(PI - .32) + sw * .12, -.45 - w * .4, f), cL = lerp(2.05 + sw * .5, .2, f), aR = lerp(PI - .32 + sw * .12, .45 + w * .4, f), cR = lerp(-2.05 + sw * .5, -.2, f);
      brazo(x - sh, shy - 6 * sc * f, aL, cL, lerp(23, 30, f), sc, top, Sk, lerp(-.2, -w, f), true); brazo(x + sh, shy - 6 * sc * f, aR, cR, lerp(23, 30, f), sc, top, Sk, lerp(.2, w, f), false); }
    if (atras){ g.fillStyle = 'rgba(40,30,80,.08)'; g.fillRect(x - 60 * sc, y - 80 * sc, 120 * sc, H); }
    g.restore();
    /* po que levantan ao correr */
    if (!festa && !atras){ g.save(); g.globalCompositeOperation = 'lighter'; for (let q = 0; q < 3; q++){ const u = (tt * 2 + q / 3 + rnd(i)) % 1; g.fillStyle = `rgba(255,230,210,${(1 - u) * .18})`; g.beginPath(); g.arc(x - 30 * sc - u * 40, 224 - u * 8, 4 + u * 8, 0, TAU); g.fill(); } g.restore(); } });
  /* primeiro termo: sebe baixa con luces de Nadal que pasa rápido e tapa as pernas */
  { const VY = 224, off = (viaxe * 1.25) % 24; const sb = g.createLinearGradient(0, VY, 0, H); sb.addColorStop(0, '#2e6a3e'); sb.addColorStop(1, '#14301c'); g.fillStyle = sb; g.fillRect(-20, VY + 6, W + 40, H - VY);
    for (let x = -24 - off, j = 0; x < W + 24; x += 8, j++){ g.fillStyle = j % 2 ? '#24603a' : '#3a8a4e'; g.beginPath(); g.arc(x, VY + 7 + Math.sin(x * .3) * 1.5, 6, 0, TAU); g.fill(); }
    for (let x = -24 - (viaxe * 1.25) % 18, j = 0; x < W + 24; x += 18, j++){ const c = ['#ff5a4a', '#ffd23a', '#5ab8ff', '#7aff8a'][j % 4], a = .4 + .6 * Math.max(0, Math.sin(tt * 4 + j)); g.save(); g.globalCompositeOperation = 'lighter'; brillo(x, VY + 4, 7, c, .8 * a); g.restore(); g.fillStyle = rgba(c, .5 + .5 * a); g.beginPath(); g.arc(x, VY + 4, 1.8, 0, TAU); g.fill(); } }
  if (vel > .3) horizontais(22, tt, 1800 * vel, 'rgba(255,255,255,.3)', 0, 200);
  difusion(.2);
}
function carreira(b, b0){
  const k = b - b0, tt = b * BT;
  if (k < 18){
    if (k < 6){ const par = k < 3 ? ['veronica', 'alfonso'] : ['aurita', 'guillermo'], d = 20;
      panel([[-20, -20], [W / 2 + d, -20], [W / 2 - d, H + 20], [-20, H + 20]], par[0], tt, 130, 170, 1.7); panel([[W / 2 + d, -20], [W + 20, -20], [W + 20, H + 20], [W / 2 - d, H + 20]], par[1], tt, 350, 170, 1.7); }
    else if (k < 12){ const q = k < 9 ? ORDE_C.slice(4, 8) : ORDE_C.slice(8, 12);
      q.forEach((id, i) => { const x0 = (i % 2) * W / 2, y0 = Math.floor(i / 2) * H / 2; { const [cy, sc] = encadre(y0 + 2, H / 2 - 4); panel([[x0 + 2, y0 + 2], [x0 + W / 2 - 2, y0 + 2], [x0 + W / 2 - 2, y0 + H / 2 - 2], [x0 + 2, y0 + H / 2 - 2]], id, tt, x0 + W / 4, cy, sc); } }); }
    else ORDE_C.forEach((id, i) => { const x0 = (i % 4) * W / 4, y0 = Math.floor(i / 4) * H / 3; const [cy, sc] = encadre(y0 + 1.5, H / 3 - 3); panel([[x0 + 1.5, y0 + 1.5], [x0 + W / 4 - 1.5, y0 + 1.5], [x0 + W / 4 - 1.5, y0 + H / 3 - 1.5], [x0 + 1.5, y0 + H / 3 - 1.5]], id, tt, x0 + W / 8, cy, sc); });
    if (k >= 6){ const u = clamp((k - 6) / 12), min = 40 + Math.pow(u, 2.2) * 20, h = min >= 60 ? 21 : 20, m = min % 60;
      g.save(); g.globalCompositeOperation = 'lighter'; brillo(W / 2, H / 2, 60, '#fff0b0', .5); g.restore();
      g.save(); g.translate(W / 2, H / 2); g.scale(1 + .06 * Math.sin(tt * 12), 1 + .06 * Math.sin(tt * 12)); reloxo(0, 0, 34, h, m); g.restore(); }
    difusion(.15); return; }
  correATrivi(k - 18, tt);
}


/* ======================= GANCHO E PECHE ======================= */
/* adianto da sorpresa final: un candado dourado que escintila */
function sorpresaAdianto(b, k){
  const tt = b * BT, cx = W / 2, cy = 104, ab = eback(k / .5), aberto = k > 2.4 ? eo((k - 2.4) / .4) : 0;
  maxia(tt, 40, 7, 0, H, ['#ffe9a0', '#ffffff', '#ffd23a']);
  g.save(); g.globalCompositeOperation = 'lighter'; brillo(cx, cy, 110, '#ffd860', .35 + .1 * Math.sin(tt * 4)); g.restore();
  g.save(); g.translate(cx, cy); g.scale(ab, ab); g.rotate(Math.sin(tt * 3) * .05 * (1 - aberto));
  g.lineCap = 'round'; g.strokeStyle = '#c8901a'; g.lineWidth = 9; g.beginPath(); g.arc(aberto * 14, -22 - aberto * 10, 20, PI, 0); g.lineTo(20 + aberto * 14, -10 - aberto * 10); g.moveTo(-20 + aberto * 14, -22 - aberto * 10); g.lineTo(-20 + aberto * 14, -6); g.stroke();
  g.strokeStyle = '#ffe9a0'; g.lineWidth = 2.4; g.beginPath(); g.arc(aberto * 14, -22 - aberto * 10, 20, PI * 1.1, PI * 1.6); g.stroke();
  const gc = g.createLinearGradient(0, -18, 0, 34); gc.addColorStop(0, '#ffe27a'); gc.addColorStop(.5, '#f2b52a'); gc.addColorStop(1, '#b8780e'); g.fillStyle = gc; g.beginPath(); g.roundRect(-32, -16, 64, 50, 10); g.fill();
  g.strokeStyle = '#8a5a08'; g.lineWidth = 2; g.stroke(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.roundRect(-26, -11, 20, 6, 3); g.fill();
  g.fillStyle = '#5a3a06'; g.beginPath(); g.arc(0, 4, 6, 0, TAU); g.fill(); g.fillRect(-2.4, 6, 4.8, 12); g.restore();
  for (let i = 0; i < 10; i++){ const a = i / 10 * TAU + tt, r = 70 + Math.sin(tt * 3 + i) * 6; estrela(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .7, 3 + (i % 3), '#fff4c0', .5 + .5 * Math.sin(tt * 5 + i)); }
  if (aberto > 0) radiais(cx, cy, 30, b, `rgba(255,240,180,${.5 * aberto})`, 60);
  const u1 = eo((k - .5) / .4), u2 = eo((k - 1.6) / .4);
  if (u1 > 0){ const t1 = texto('Se todos superades a vosa proba…', 20, {fill: ['#ffffff', '#ffe9b0'], l1: 2.4, c1: '#14204a'}); g.globalAlpha = u1; pon(t1, cx - t1.lw / 2, 176 + (1 - u1) * 8); g.globalAlpha = 1; }
  if (u2 > 0){ const t2 = texto('…sorpresa!', 30, {fill: ['#fff6b8', '#ffd23a', '#ff9a2a'], l1: 3, c1: '#5a1008'}); g.save(); g.globalAlpha = u2; g.translate(cx, 222); g.scale(lerp(1.5, 1, u2), lerp(1.5, 1, u2)); pon(t2, -t2.lw / 2, -t2.lh / 2); g.restore(); }
  difusion(.28);
}
function gancho(b, b0){
  const k = b - b0, tt = b * BT;
  if (k < 9) return accLeo(b, 2 + k, {rastro: (k - 3) / 3, sorpresa: k > 4});
  if (k < 15){ g.fillStyle = '#ffffff'; g.fillRect(-20, -20, W + 40, H + 40);
    const L = [['12 probas.', '#1a2a6a', '#0a1440', 82, 9], ['Un día.', '#1e6a3a', '#0a3a1a', 135, 9.7], ['Unha cea.', '#c81e28', '#8a0e14', 188, 10.4]];
    for (const [tx, c1, c2, y, k0] of L){ const lt = texto(tx, 42, {fill: [c1, c2], l1: 0, brillo: false}), u = eo((k - k0) / .3); if (u > 0){ g.save(); g.translate(W / 2, y); g.scale(lerp(1.6, 1, u), lerp(1.6, 1, u)); g.globalAlpha = u; pon(lt, -lt.lw / 2, -lt.lh / 2); g.restore(); } }
    g.globalAlpha = 1; return; }
  const gr = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * .7); gr.addColorStop(0, '#2a3a8a'); gr.addColorStop(1, '#06061e'); g.fillStyle = gr; g.fillRect(-20, -20, W + 40, H + 40);
  for (let i = 0; i < 70; i++){ g.fillStyle = `rgba(255,255,255,${.3 + .5 * Math.abs(Math.sin(b * 2 + i))})`; g.fillRect(rnd(i) * W, rnd(i * 3) * H, .8, .8); }
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let f = 0; f < 6; f++){ const u = (k - 15 - f * .5) / 1.8; if (u < 0 || u > 1) continue; const cx = 50 + rnd(f * 3 + 1) * 380, cy = 30 + rnd(f * 7 + 2) * 60, col = ['#ffd23a', '#ff5a8a', '#7ac8ff', '#9aff8a', '#ffffff', '#ffa04a'][f];
    if (u < .08) brillo(cx, cy, 60, col, .6);
    for (let i = 0; i < 40; i++){ const a = i / 40 * TAU, r = eo(u) * (70 + rnd(i + f) * 20); for (let tr = 0; tr < 4; tr++){ const rr = r * (1 - tr * .07), x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr + u * u * 30; g.fillStyle = rgba(tr ? col : '#ffffff', (1 - u) * (1 - tr * .25)); g.beginPath(); g.arc(x, y, 1.5 - tr * .3, 0, TAU); g.fill(); } } }
  g.restore();
  if (k >= 20){ sorpresaAdianto(b, k - 20); return; }
  logo(b, b0 + 15 - 2.2, W / 2, 98, .9);
  const ue = eo((k - 16.4) / .4); if (ue > 0){ const t2 = texto('Escolle a túa proba', 22, {fill: ['#ffffff', '#ffe9b0'], l1: 2.4, c1: '#14204a'}); g.globalAlpha = ue; pon(t2, W / 2 - t2.lw / 2, 176 + (1 - ue) * 10); g.globalAlpha = 1; }
  difusion(.25);
}

/* ======================= GUIÓN: orde e tempos (en tempos de música, 150 por minuto) ======================= */
const CARTELA = 7;   /* 7 tempos = 2,8 s: entrada en 0,6 s e 2,2 s quieta para ler */
const FAMI = [
  {id: 'veronica', A: 5.5, acc: (b, k) => k < 3.5 ? esc5(30 + k) : dentroCoche(30 + k, 33.5), nome: 'VERÓNICA', sub: 'O longo camiño ao traballo', num: 1, c1: '#f07a4a', c2: '#ffd35a', c3: '#7a1e10', reloxo: [8, 0], fx: [[2, .9, .3], [3.5, .8, .2]], imp: [[2, 3]], son: 'radar'},
  {id: 'alfonso', corte: 1.8, acc: accAlfonso, nome: 'ALFONSO', sub: 'Sairemos da casa?', num: 2, c1: '#3aa878', c2: '#d8f4e0', c3: '#0e4a2e', reloxo: [8, 30], fx: [[1.8, .45, .2]], imp: [[1.65, 3]]},
  {id: 'aurita', A: 6.5, corte: 3.2, acc: accAurita, nome: 'AURITA', sub: 'Tres na carretera', num: 5, reloxo: [11, 30], c1: '#c8306a', c2: '#ffd0e0', c3: '#5a0a2a', fx: [[3.2, .45, .2]], imp: [[2.1, 2]]},
  {id: 'guillermo', corte: 1.8, acc: accGuillermo, nome: 'GUILLERMO', sub: 'Reparto a tempo', num: 4, reloxo: [5, 30], c1: '#3a6ad8', c2: '#d8e6ff', c3: '#0e2a6a', fx: [[1.8, .45, .2]], imp: [[1.15, 5]]},
  {id: 'atenea', corte: 2, acc: accAtenea, nome: 'ATENEA', sub: 'A pequena evasión', num: 3, c1: '#e86aa8', c2: '#fff0f8', c3: '#6a1040', reloxo: [4, 0], fx: [[2, .45, .3]], imp: [[2, 3]]},
  {id: 'iris', corte: 2, acc: accIris, nome: 'IRIS', sub: 'O WhatsApp do Nadal', num: 7, reloxo: [5, 45], c1: '#4ab0e0', c2: '#e8f8ff', c3: '#0a3a5a', fx: [[2, .45, .2]], imp: [[2, 2]]},
  {id: 'sofia', corte: 2, acc: accSofia, nome: 'SOFÍA', sub: 'Queda sitio na maleta?', num: 6, reloxo: [6, 45], c1: '#9a6ad8', c2: '#f0e4ff', c3: '#3a1a6a', fx: [[2, .45, .2]], imp: [[2, 3]]},
  {id: 'isa', A: 6, acc: (b, k) => esc6(38 + k), nome: 'ISA', sub: 'With the music, with the lights!', num: 8, reloxo: [7, 0], c1: '#2a3a8a', c2: '#c8c46a', c3: '#1a2a6a', fx: [[2.6, .8, .2], [4, 1, .3], [5.2, .7, .25]], imp: [[4, 5], [5.6, 3]], son: 'ninja'},
  {id: 'isidro', corte: 2, acc: accIsidro, nome: 'ISIDRO', sub: 'Ao lado da columna', num: 9, reloxo: [8, 0], c1: '#3a3a52', c2: '#ffe27a', c3: '#14141e', fx: [[2, .45, .2]], imp: [[1.3, 2]]},
  {id: 'adrian', acc: accAdri, nome: 'ADRIÁN', sub: 'Manda quen conduce', num: 10, c1: '#2a52c8', c2: '#ffb070', c3: '#0a1a5a', reloxo: [8, 15], fx: [[2, .8, .2]], imp: [[2, 2]]},
  {id: 'aurea', acc: accAurea, nome: 'ÁUREA', sub: 'Este ano, un picoteo', num: 11, c1: '#e8702a', c2: '#ffe0a0', c3: '#6a2a08', reloxo: [8, 20], avental: true, fx: [[2, .35, .25]], imp: [[2, 4]]},
  {id: 'leo', acc: (b, k) => accLeo(b, k), nome: 'LEO', sub: 'Atopareite!', num: 12, reloxo: [9, 30], c1: '#d8402e', c2: '#ffd23a', c3: '#5a1008', fx: [[0, .6, .2]], imp: []}];
const SEG = [], IMPACTOS = [[8, 7], [20.6, 3], [33, 2], [36.5, 4], [48 - .01, 0]], FLASHES = [[8, 1, .4], [12, .9, .18], [13, .8, .2], [14, .6, .2], [20.6, .8, .3], [31, .7, .3], [33, .5, .25], [36.5, .9, .3]];
let FIN = 0, B_CARR = 0, B_GAN = 0;
/* cambio de plano suave dentro dunha escena: o plano anterior (conxelado no último instante) fúndese co novo e aféstase un pouco,
   así a cámara non dá un salto cando os dous planos comparten fondo */
let lzF = null;
function fundido(P, b, s0){
  const k = b - s0, D = .45, u = (k - P.corte) / D;
  P.acc(b, k); if (u <= 0 || u >= 1) return;
  if (!lzF) lzF = lenzo(W * S, H * S);
  const gm = g, cvm = cv, x = lzF.getContext('2d'); g = x; cv = lzF; g.setTransform(S, 0, 0, S, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  try { P.acc(s0 + P.corte - .001, P.corte - .001); } finally { g = gm; cv = cvm; }
  const e = eio(u), z = 1 + e * .08;
  g.save(); g.globalAlpha = 1 - e; g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2); g.drawImage(lzF, 0, 0, W, H); g.restore();
}
{ const add = (b0, b1, f) => SEG.push({b0, b1, f});
  add(0, 8.25, esc1); add(8.25, 12, esc2); add(12, 14, esc3a); add(14, 31, esc3b); add(31, 48, esc4);
  for (let i = 0; i < 11; i++) IMPACTOS.push([37.1 + .55 * 0 + i * .09 + .24, 1.6]);
  let s = 48;
  for (const P of FAMI){ const A = P.A || 4.5, s0 = s, c0 = s + A; P.b0 = s0; P.bc = c0;
    add(s0, c0, b => P.corte ? fundido(P, b, s0) : P.acc(b, b - s0)); add(c0, c0 + CARTELA, b => tarxeta(b, c0, P));
    FLASHES.push([s0, .7, .22], [c0, 1, .25]); IMPACTOS.push([c0, 4]);
    (P.fx || []).forEach(([k, a, d]) => FLASHES.push([s0 + k, a, d])); (P.imp || []).forEach(([k, a]) => IMPACTOS.push([s0 + k, a]));
    s = c0 + CARTELA; }
  B_CARR = s; add(s, s + 25, b => carreira(b, B_CARR)); FLASHES.push([s + 3, .45, .2], [s + 9, .45, .2], [s, .8, .25], [s + 6, .6, .2], [s + 12, .6, .2], [s + 18, 1, .3]); IMPACTOS.push([s + 18, 4]);
  B_GAN = s + 25; add(B_GAN, B_GAN + 25, b => gancho(b, B_GAN)); FLASHES.push([B_GAN + 20, .6, .3], [B_GAN + 22.4, .8, .3]); IMPACTOS.push([B_GAN + 22.4, 3]); FLASHES.push([B_GAN, .3, .4], [B_GAN + 9, 1, .4], [B_GAN + 15, 1, .6]); IMPACTOS.push([B_GAN + 9, 5], [B_GAN + 9.7, 3], [B_GAN + 15, 5]);
  FIN = B_GAN + 25; }

/* ======================= SORPRESA FINAL (mesmo estilo ca intro) ======================= */
let MODO = 'intro', DAT = null;
const PROBA_DAT = {fases: FAMI.slice().sort((a, b) => a.num - b.num).map(P => ({n: P.num, titulo: P.sub, id: P.id, nome: P.nome[0] + P.nome.slice(1).toLowerCase(), xoga: !['atenea', 'aurita', 'leo'].includes(P.id), ok: true, por: ['Isidro'], p: 900 + P.num * 37})), total: 0};
PROBA_DAT.total = PROBA_DAT.fases.reduce((a, f) => a + f.p, 0);
const dat = () => DAT || PROBA_DAT;
const ORDE_N = FAMI.slice().sort((a, b) => a.num - b.num);
/* Trivi de noite: a mesma fachada da intro, á luz da lúa, coas fiestras acesas e luces de Nadal */
function triviNoite(tt){
  trivi(tt);
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#4a5698'; g.fillRect(-20, -20, W + 40, H + 40); g.restore();
  for (let i = 0; i < 60; i++){ const x = rnd(i * 3.1) * W, y = rnd(i * 5.7) * 150; if (x > 100 && x < 380 && y > 0) continue; g.fillStyle = `rgba(255,255,240,${.3 + .6 * Math.abs(Math.sin(tt * 1.6 + i))})`; g.fillRect(x, y, rnd(i) > .85 ? 1.5 : .9, rnd(i) > .85 ? 1.5 : .9); }
  lua(52, 46, 16);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++){ g.fillStyle = (i + j) % 4 ? '#ffd98a' : '#ffc070'; g.fillRect(126 + i * 50, 36 + j * 38, 28, 26); g.fillStyle = '#c8c0b0'; g.fillRect(138 + i * 50, 36 + j * 38, 2, 26); }
  g.fillStyle = '#ffd98a'; g.fillRect(226, 200, 28, 70);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) brillo(140 + i * 50, 49 + j * 38, 30, '#ffb860', .3);
  brillo(240, 236, 60, '#ffb860', .35);
  for (let x = 104, i = 0; x < 378; x += 5, i++){ const y = 26 + Math.sin(i * .7) * 1.5, c = ['#ff5a4a', '#ffd23a', '#5ab8ff', '#7aff8a'][i % 4], a = .3 + .7 * Math.max(0, Math.sin(tt * 4 + i * 1.3)); brillo(x, y, 4, c, .7 * a); g.fillStyle = rgba(c, a); g.fillRect(x - .6, y - .6, 1.2, 1.2); }
  for (let i = 0; i < 20; i++){ const a = Math.max(0, Math.sin(tt * 3 + i * 2.1)); brillo(372 + rnd(i) * 56, 110 + rnd(i * 3) * 120, 5, ['#ff5a5a', '#ffd23a', '#7ac8ff', '#ffffff'][i % 4], .6 * a); }
  g.restore();
}
/* F1 · Trivi, case á medianoite: o reloxo chega ás 00:00 (0–12) */
function fin1(b){
  const k = b, tt = b * BT, z = 1 + k * .012;
  g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2); triviNoite(tt); g.restore();
  const gs = g.createLinearGradient(0, 180, 0, H); gs.addColorStop(0, 'rgba(6,4,20,0)'); gs.addColorStop(1, 'rgba(6,4,20,.6)'); g.fillStyle = gs; g.fillRect(0, 180, W, 90);
  const ua = eo((k - .6) / .8); if (ua > 0){ const t1 = texto('24 de decembro', 22, {fill: ['#ffffff', '#ffe9b0'], l1: 2.4, c1: '#14204a'}), t2 = texto('Trivi, case á medianoite', 13, {fill: ['#ffd23a', '#ffb02a'], l1: 2, c1: '#14204a', peso: 700});
    g.globalAlpha = ua; pon(t1, 18 + (1 - ua) * -20, 208); pon(t2, 20 + (1 - ua) * -30, 236); g.globalAlpha = 1; }
  const m = k < 10 ? 58 + Math.min(1, Math.floor(k / 5)) : 60, sc = 1 + (k > 10 ? .25 * Math.exp(-(k - 10) * 3) : 0);
  g.save(); g.translate(424, 214); g.scale(sc, sc); reloxo(0, 0, 26, m >= 60 ? 0 : 23, m % 60); g.restore();
  if (k > 10){ radiais(424, 214, 40, b, 'rgba(255,255,255,.55)', 40); const t3 = texto('00:00', 20, {fill: ['#ffffff', '#ffe27a'], l1: 2.4, c1: '#7a1010'}); pon(t3, 424 - t3.lw / 2, 160 - eo((k - 10) / .5) * 6); }
  difusion(.25);
}
/* F2 · As doce probas, unha tras outra, e o selo «12 de 12!» (12–40) */
function fin2(b, b0){
  const k = b - b0, tt = b * BT, D = dat();
  pon(trama('#141a4a', '#1e2660'), -20 + (tt * 20) % 5, -20);
  ORDE_N.forEach((P, i) => { const u = (k - .8 - i * .8); if (u < 0) return; const F = D.fases.find(f => f.n === P.num) || {};
    const cw = W / 4, ch = H / 3, x0 = (i % 4) * cw, y0 = Math.floor(i / 4) * ch, e = eback(u / .5), cx = x0 + cw / 2, cyc = y0 + ch / 2;
    g.save(); g.translate(cx, cyc); g.scale(e, e); g.translate(-cx, -cyc);
    g.beginPath(); g.rect(x0 + 2, y0 + 2, cw - 4, ch - 4); g.save(); g.clip();
    const c = COR_C[P.id], gr = g.createLinearGradient(0, y0, 0, y0 + ch); gr.addColorStop(0, cla(c, .35)); gr.addColorStop(1, esc(c, .15)); g.fillStyle = gr; g.fillRect(x0, y0, cw, ch);
    g.fillStyle = 'rgba(255,255,255,.12)'; for (let s = 0; s < 3; s++){ const xx = x0 + ((s * 50 + tt * 30) % (cw + 60)) - 30; g.beginPath(); g.moveTo(xx, y0); g.lineTo(xx + 8, y0); g.lineTo(xx - 22, y0 + ch); g.lineTo(xx - 30, y0 + ch); g.fill(); }
    const [cy, sc] = encadre(y0 + 4, ch - 8); pb(bustoE(P.id, {expr: u > 1.2 ? 'risa' : 'alegre', avental: P.id === 'aurea'}), cx - 10, cy + Math.abs(Math.sin(tt * 4 + i)) * -2, sc);
    if (u < .35){ g.fillStyle = `rgba(255,255,255,${1 - u / .35})`; g.fillRect(x0, y0, cw, ch); }
    g.restore();
    g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.strokeRect(x0 + 2, y0 + 2, cw - 4, ch - 4);
    const n = texto(String(P.num), 14, {fill: ['#ffffff', '#ffe9b0'], l1: 2, c1: esc(c, .4)}); pon(n, x0 + 6, y0 + 4);
    const nm = texto(F.nome || P.nome, 10, {fill: ['#ffffff', '#ffffff'], l1: 1.8, c1: '#14060a', peso: 800}); pon(nm, x0 + cw - nm.lw - 4, y0 + ch - nm.lh - (F.xoga === false ? 13 : 3));
    if (F.xoga === false && F.por && F.por[0]){ const pq = texto('por ' + F.por[0], 8, {fill: ['#ffe27a', '#ffd23a'], l1: 1.6, c1: '#14060a', peso: 700}); pon(pq, x0 + cw - pq.lw - 4, y0 + ch - pq.lh - 2); }
    const us = eback((u - .45) / .35); if (us > 0 && F.ok === false){ g.save(); g.translate(x0 + cw - 16, y0 + 16); g.scale(us, us); g.fillStyle = 'rgba(20,10,30,.75)'; g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; g.stroke(); g.fillStyle = '#fff'; g.font = '800 12px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, .5); g.restore(); }
    else if (us > 0){ g.save(); g.translate(x0 + cw - 16, y0 + 16); g.scale(us, us); g.rotate(-.2); g.fillStyle = '#1e7a34'; g.beginPath(); g.arc(0, 0, 10, 0, TAU); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.stroke();
      g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-4.5, 0); g.lineTo(-1, 3.6); g.lineTo(5, -4); g.stroke(); g.restore(); }
    g.restore(); });
  const ub = eback((k - 11) / .4);
  if (ub > 0){ g.fillStyle = 'rgba(8,6,26,.55)'; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, H / 2); g.rotate(-.06); g.scale(ub, ub);
    g.fillStyle = '#14060a'; g.fillRect(-W, -34, W * 2, 68); g.fillStyle = '#ffd23a'; g.fillRect(-W, -34, W * 2, 4); g.fillRect(-W, 30, W * 2, 4);
    const nOk = D.fases.filter(f => f.ok !== false).length, t1 = texto(nOk + ' de 12!', 44, {fill: ['#fff6b8', '#ffd23a', '#ff9a2a'], l1: 3, c1: '#5a1008', l2: 2, c2: '#14060a'}); pon(t1, -t1.lw / 2, -t1.lh / 2 - 8);
    const t2 = texto(nOk === 12 ? 'Toda a familia superou a súa proba' : 'Vista previa: aínda faltan probas', 12, {fill: ['#ffffff', '#ffffff'], l1: 0, brillo: false, peso: 700}); pon(t2, -t2.lw / 2, 14); g.restore();
    if (k < 12.2){ radiais(W / 2, H / 2, 50, b, 'rgba(255,255,255,.7)', 90); }
    for (let i = 0; i < 14; i++){ const a = i / 14 * TAU + tt * .5, r = 150 + Math.sin(tt * 3 + i) * 10; estrela(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r * .55, 3 + (i % 3), '#fff4c0', .5 + .5 * Math.sin(tt * 4 + i)); } }
  difusion(.2);
}
/* ===== bustos coa roupa de Nadal (a mesma da cea): xersei e diadema, gorro ou cornamenta ===== */
const NADALB = {veronica: 'elfo', adrian: 'elfo', sofia: 'noel', isa: 'noel', isidro: 'noel', aurita: 'xeo', iris: 'reno', alfonso: 'reno', atenea: 'reno', leo: 'reno', guillermo: 'arbore', aurea: 'copo'};
const ROUPAB = {elfo: {top: '#2a9a4a', patron: null, letra: null, xersei: null, extraTop: null}, noel: {top: '#d22a2e', patron: 'motas', patCor: '#ffffff', letra: null, xersei: null}, reno: {top: '#8a5a36', patron: 'motas', patCor: '#f4e8d0', letra: null, xersei: null}};
const TOPB = {veronica: 30, adrian: 26, sofia: 32, isa: 30, isidro: 30, aurita: 22, iris: 28, alfonso: 30, atenea: 40, leo: 30, guillermo: 28, aurea: 28};
function idN(id){ const rp = ROUPAB[NADALB[id]]; if (!rp) return id; const v = id + '_xn'; if (!NPR.T[v]){ NPR.T[v] = Object.assign({}, window.B3D && B3D.axustes ? B3D.axustes(id) : NPR.T[id], rp); if (NPR.tam && NPR.tam[id] != null) NPR.tam[v] = NPR.tam[id]; } return v; }
const cacheN = new Map();
function bustoNadal(id, o = {}){
  const k = id + JSON.stringify(o); if (cacheN.has(k)) return cacheN.get(k);
  const img = bustoE(idN(id), o), c = lenzo(img.width, img.height), x = c.getContext('2d'); x.drawImage(img, 0, 0); x.scale(img.width / 140, img.height / 170);
  const tipo = NADALB[id], y0 = TOPB[id] || 30, T = NPR.T[id] || {}, cx = 70;
  const st = (col, w) => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; };
  const diadema = col => { st(col, 4.5); x.beginPath(); x.ellipse(cx, y0 + 30, 40, 30, 0, PI * 1.1, PI * 1.9); x.stroke(); };
  if (tipo === 'elfo'){ x.fillStyle = T.skin || '#f0c4a0'; for (const s2 of [-1, 1]){ x.beginPath(); x.moveTo(cx + s2 * 40, y0 + 46); x.lineTo(cx + s2 * 56, y0 + 30); x.lineTo(cx + s2 * 42, y0 + 58); x.closePath(); x.fill(); x.strokeStyle = 'rgba(160,80,60,.4)'; x.lineWidth = 1; x.stroke(); }
    diadema('#c8302a'); const gh = x.createLinearGradient(cx - 26, 0, cx + 50, 0); gh.addColorStop(0, '#3ab85a'); gh.addColorStop(1, '#1e7a3a'); x.fillStyle = gh; x.beginPath(); x.moveTo(cx - 26, y0 + 8); x.quadraticCurveTo(cx, y0 - 16, cx + 28, y0 + 2); x.quadraticCurveTo(cx + 40, y0 - 14, cx + 52, y0 - 18); x.quadraticCurveTo(cx + 18, y0 - 26, cx - 26, y0 + 8); x.fill();
    x.fillStyle = '#c8302a'; x.beginPath(); x.roundRect(cx - 28, y0 + 4, 58, 7, 3); x.fill(); x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(cx + 52, y0 - 18, 5, 0, TAU); x.fill(); }
  else if (tipo === 'noel'){ const gh = x.createLinearGradient(cx - 40, y0, cx + 50, y0 - 20); gh.addColorStop(0, '#e83a3e'); gh.addColorStop(1, '#a81a1e'); x.fillStyle = gh; x.beginPath(); x.moveTo(cx - 44, y0 + 16); x.quadraticCurveTo(cx - 20, y0 - 26, cx + 26, y0 - 18); x.quadraticCurveTo(cx + 54, y0 - 10, cx + 58, y0 + 14); x.lineTo(cx + 40, y0 + 16); x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.moveTo(cx - 32, y0 + 8); x.quadraticCurveTo(cx - 14, y0 - 16, cx + 12, y0 - 16); x.lineTo(cx + 4, y0 - 8); x.closePath(); x.fill();
    x.fillStyle = '#ffffff'; for (let i = 0; i < 12; i++){ x.beginPath(); x.arc(cx - 42 + i * 7.6, y0 + 15 + Math.sin(i * 2) * 1.2, 6, 0, TAU); x.fill(); } x.beginPath(); x.arc(cx + 58, y0 + 16, 8, 0, TAU); x.fill(); x.fillStyle = 'rgba(200,200,215,.5)'; x.beginPath(); x.arc(cx + 60, y0 + 19, 4, 0, TAU); x.fill(); }
  else if (tipo === 'reno'){ diadema('#5a3a22'); st('#7a4a24', 4);
    for (const s2 of [-1, 1]){ x.beginPath(); x.moveTo(cx + s2 * 22, y0 + 6); x.quadraticCurveTo(cx + s2 * 30, y0 - 14, cx + s2 * 40, y0 - 26); x.moveTo(cx + s2 * 28, y0 - 6); x.lineTo(cx + s2 * 44, y0 - 10); x.moveTo(cx + s2 * 33, y0 - 16); x.lineTo(cx + s2 * 30, y0 - 30); x.stroke(); }
    x.fillStyle = '#e8262e'; x.beginPath(); x.arc(cx, y0 + (id === 'atenea' ? 48 : 61), 6, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(cx - 2, y0 + (id === 'atenea' ? 46 : 59), 1.8, 0, TAU); x.fill(); }
  else if (tipo === 'xeo'){ diadema('#bfe4f8'); x.fillStyle = '#dff4ff'; x.strokeStyle = '#7ab8e0'; x.lineWidth = 1.2;
    for (let i = -3; i <= 3; i++){ const px = cx + i * 10, h = 22 - Math.abs(i) * 5; x.beginPath(); x.moveTo(px - 5, y0 + 6 + Math.abs(i) * 2); x.lineTo(px, y0 + 6 - h + Math.abs(i) * 2); x.lineTo(px + 5, y0 + 6 + Math.abs(i) * 2); x.closePath(); x.fill(); x.stroke(); }
    x.fillStyle = '#8ad0ff'; x.beginPath(); x.arc(cx, y0 - 2, 3.4, 0, TAU); x.fill(); }
  else if (tipo === 'arbore'){ diadema('#c8302a'); x.fillStyle = '#2a8a3a'; x.beginPath(); x.moveTo(cx - 18, y0 + 2); x.lineTo(cx + 18, y0 + 2); x.lineTo(cx, y0 - 32); x.closePath(); x.fill(); x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(cx, y0 - 33, 4.5, 0, TAU); x.fill();
    for (const [dx, dy, col] of [[-7, -8, '#e8262e'], [6, -14, '#5ab0ff'], [3, -4, '#ffd23a'], [-3, -20, '#ffffff']]){ x.fillStyle = col; x.beginPath(); x.arc(cx + dx, y0 + dy, 2.6, 0, TAU); x.fill(); } }
  else if (tipo === 'copo'){ diadema('#9ad0f0'); st('#ffffff', 3); const fy = y0 - 12;
    for (let a = 0; a < 6; a++){ const an = a * PI / 3; x.beginPath(); x.moveTo(cx, fy); x.lineTo(cx + Math.cos(an) * 15, fy + Math.sin(an) * 15); x.moveTo(cx + Math.cos(an) * 9, fy + Math.sin(an) * 9); x.lineTo(cx + Math.cos(an + .5) * 13, fy + Math.sin(an + .5) * 13); x.stroke(); } }
  c.lw = img.lw || 140; c.lh = img.lh || 170; cacheN.set(k, c); if (cacheN.size > 200) cacheN.delete(cacheN.keys().next().value); return c;
}
NPI._bustoNadal = (id, o) => bustoNadal(id, o);
/* ===== maxia: po de estrelas que flota e escintila (en modo luz) ===== */
function maxia(tt, n, seed = 0, y0 = 0, y1 = H, cols = ['#fff4c0', '#ffe27a', '#bfe0ff', '#ffffff']){
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++){ const v = (tt * (.05 + rnd(i + seed) * .08) + rnd(i * 3.3 + seed)) % 1, x = rnd(i * 7.1 + seed) * W + Math.sin(tt * .8 + i) * 12, y = y1 - v * (y1 - y0), a = Math.sin(v * PI) * (.4 + .6 * Math.abs(Math.sin(tt * 3 + i * 1.7))), c = cols[i % cols.length], r = .6 + rnd(i * 1.9 + seed) * 1.4;
    brillo(x, y, r * 5, c, .35 * a); g.fillStyle = rgba(c, a); g.beginPath(); g.arc(x, y, r * .6, 0, TAU); g.fill(); if (r > 1.6 && a > .7) estrela(x, y, r * 2.4, '#ffffff', a * .8); }
  g.restore();
}
/* ===== man aberta que saúda (luva de pel) e brazo coa manga do xersei ===== */
function manAberta(x, y, rot, s, Sk, esq){
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(esq ? -s : s, s);
  const {Sl, Sd} = tonsPel(Sk);
  for (const [dx, a, l] of [[-6, -.22, 15], [-2, -.07, 17], [2.2, .07, 16.5], [6, .2, 13]]) capsula(dx, -6, dx + Math.sin(a) * l, -6 - Math.cos(a) * l, 2.4, Sk, {r1: 2.1, unlla: true, ao: .25, bl: 2});
  sombraPel(.3, 3); g.beginPath(); g.roundRect(-8.5, -9, 17, 17, 6); g.fillStyle = Sk; g.fill(); semSombraPel();
  const gr = g.createRadialGradient(-3, -5, 1, 0, 0, 13); gr.addColorStop(0, Sl); gr.addColorStop(.6, Sk); gr.addColorStop(1, Sd); g.beginPath(); g.roundRect(-8.5, -9, 17, 17, 6); g.fillStyle = gr; g.fill();
  capsula(7, 3, 13, -5, 2.6, Sk, {r1: 2.3, unlla: true, ao: .25, bl: 2});
  g.restore();
}
function brazo(xo, yo, ang, codo, lon, s, top, Sk, rotMan, esqF){
  const ex = xo + Math.sin(ang) * lon * s, ey = yo - Math.cos(ang) * lon * s, a2 = ang + codo, hx = ex + Math.sin(a2) * lon * .9 * s, hy = ey - Math.cos(a2) * lon * .9 * s;
  g.lineCap = 'round'; sombraObx(.35, 5, 2);
  g.strokeStyle = esc(top, .15); g.lineWidth = 24 * s; g.beginPath(); g.moveTo(xo, yo); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke(); g.shadowColor = 'transparent';
  g.strokeStyle = top; g.lineWidth = 20 * s; g.beginPath(); g.moveTo(xo, yo); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke();
  g.strokeStyle = rgba('#ffffff', .22); g.lineWidth = 6 * s; g.beginPath(); g.moveTo(xo - 5 * s, yo); g.lineTo(ex - 5 * s, ey); g.lineTo(hx - 5 * s, hy); g.stroke();
  g.strokeStyle = esc(top, .25); g.lineWidth = 21 * s; g.beginPath(); g.moveTo(hx - Math.sin(a2) * 3 * s, hy + Math.cos(a2) * 3 * s); g.lineTo(hx, hy); g.stroke();
  manAberta(hx + Math.sin(a2) * 9 * s, hy - Math.cos(a2) * 9 * s, a2 + (rotMan || 0), s * 1.45, Sk, esqF != null ? esqF : ang > 0);
}
/* A familia no balcón de Trivi: cada quen co seu ritmo */
const BALCON = [
  /* [id, x, escala, xesto, inclinación]: fila de atrás (máis lonxe) e fila de diante, xuntiños e por familias; a altura da cabeza sae da estatura de cada quen */
  ['guillermo', 122, .47, 'man', .02], ['aurea', 178, .46, 'sauda', .03], ['isidro', 236, .48, 'sinala', .01], ['adrian', 296, .48, 'dous', -.02], ['alfonso', 356, .48, 'sauda', -.03],
  ['aurita', 86, .56, 'man', .04], ['isa', 144, .57, 'sauda', .03], ['veronica', 318, .57, 'sauda', -.02], ['iris', 378, .57, 'man', -.04], ['sofia', 200, .56, 'brinca', .01], ['leo', 258, .55, 'dous', -.01]];   /* os nenos, diante de todo */
function balcon(b, b0, fase){
  const k = b - b0, tt = b * BT, z = 1 + k * .004 + (fase === 've' ? .03 * eo(k / .5) : 0), pan = Math.sin(tt * .22) * 7;
  g.save(); g.translate(W / 2, H * .55); g.scale(z, z); g.translate(-W / 2, -H * .55);
  /* fondo (parallax lento): parede de pedra, dúas portas de balcón con luz cálida e cortinas */
  g.save(); g.translate(pan * .3, 0);
  const gw = g.createLinearGradient(0, 0, 0, H); gw.addColorStop(0, '#221e44'); gw.addColorStop(1, '#3c3052'); g.fillStyle = gw; g.fillRect(-40, -30, W + 80, H + 60);
  for (let y = -10; y < 230; y += 9) for (let x = (y / 9 % 2) * 12 - 30; x < W + 30; x += 24){ g.fillStyle = 'rgba(255,255,255,.028)'; g.fillRect(x, y, 22, 8); }
  for (const x of [56, 300]){ g.fillStyle = '#e8dcc8'; g.fillRect(x - 6, 14, 132, 220); const gp = g.createLinearGradient(0, 20, 0, 230); gp.addColorStop(0, '#fff2cc'); gp.addColorStop(.55, '#ffc87e'); gp.addColorStop(1, '#ff9848'); g.fillStyle = gp; g.fillRect(x, 20, 120, 214);
    g.fillStyle = 'rgba(150,70,40,.22)'; for (let i = 0; i < 4; i++) g.fillRect(x + 8 + i * 30, 130, 18, 104);
    g.fillStyle = '#e8dcc8'; g.fillRect(x + 58, 20, 4, 214); g.fillRect(x, 88, 120, 3);
    for (const [cx, d] of [[x + 2, 1], [x + 118, -1]]){ const gcu = g.createLinearGradient(cx, 0, cx + d * 30, 0); gcu.addColorStop(0, '#7a1418'); gcu.addColorStop(.5, '#b8282e'); gcu.addColorStop(1, '#8a1a1e'); g.fillStyle = gcu; g.beginPath(); g.moveTo(cx, 18); g.lineTo(cx + d * 30, 18); g.quadraticCurveTo(cx + d * 12, 70, cx + d * 18, 150); g.lineTo(cx, 160); g.fill(); g.fillStyle = '#e8c060'; g.fillRect(cx + (d > 0 ? 0 : -16), 96, 16, 3); g.fillStyle = 'rgba(255,200,160,.18)'; g.beginPath(); g.moveTo(cx + d * 3, 18); g.quadraticCurveTo(cx + d * 16, 70, cx + d * 6, 130); g.lineTo(cx + d * 3, 130); g.fill(); } }
  g.save(); g.globalCompositeOperation = 'lighter'; brillo(116, 120, 160, '#ffb060', .35); brillo(360, 120, 160, '#ffb060', .35); g.restore();
  for (let x = -24, i = 0; x < W + 24; x += 5, i++){ const y = 11 + Math.sin(x / 40 * PI) ** 2 * 9 + Math.sin(tt * 1.4 + x * .03) * 1.2; g.fillStyle = i % 2 ? '#24603a' : '#33804a'; g.beginPath(); g.arc(x, y, 4.4, 0, TAU); g.fill();
    if (i % 3 === 0){ const c = ['#ff5a4a', '#ffd23a', '#5ab8ff', '#7aff8a'][(i / 3) % 4], a = .35 + .65 * Math.max(0, Math.sin(tt * 3.4 + i * .9)); g.save(); g.globalCompositeOperation = 'lighter'; brillo(x, y + 6, 9, c, .7 * a); g.restore(); g.fillStyle = rgba(c, .45 + .55 * a); g.beginPath(); g.ellipse(x, y + 6, 1.7, 2.3, 0, 0, TAU); g.fill(); } }
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createLinearGradient(0, 0, 0, H); gl.addColorStop(0, `rgba(150,180,255,${fase === 've' ? .2 : .09})`); gl.addColorStop(1, 'rgba(150,180,255,0)'); g.fillStyle = gl; g.fillRect(-30, -30, W + 60, H + 60); g.restore();
  /* a familia: cada quen ao seu ritmo, apoiándose un pouco cara aos de carón */
  BALCON.forEach(([id, x0, s0, xesto, incl], i) => { const kk = NPR.kh(id), T = NPR.T[id] || {}, fs = i * 1.37 + rnd(i) * 2, atras = i < 5, px = pan * (atras ? .6 : 1), y0 = atras ? 272 - 174 * kk : 336 - 166 * kk;
    const resp = Math.sin(tt * (1.9 + rnd(i * 3) * .6) + fs) * .9, oscila = Math.sin(tt * (.9 + rnd(i) * .4) + fs) * .02 + incl * .5;
    let dy = resp, rot = oscila, dx = Math.sin(tt * .6 + fs) * 1.6, ex = 'alegre', ab = 1, my = -2.4, mx = (x0 - 240) / 240 * -.45;
    if (fase === 'mira'){ const xira = Math.sin(tt * .5 + fs) * .3; mx += xira; if (Math.sin(tt * .4 + fs * 2) > .7){ ex = 'risa'; } }
    if (fase === 've'){ const r = eo((k - rnd(i * 5) * .4) / .35); dy -= r * 5 - Math.max(0, k - 1.2) * 1.2; rot = oscila - r * .05 * (x0 < 240 ? -1 : 1); ex = 'sorpresa'; ab = 1.15; my = -2.9; }
    if (fase === 'saúda'){ ex = (Math.floor(tt * .6 + fs) % 3) ? 'risa' : 'alegre'; my = -1.6;
      const bate = Math.abs(Math.sin(tt * (3.6 + rnd(i) * 1.4) + fs)); dy -= bate * (xesto === 'brinca' ? 7 : xesto === 'dous' ? 4 : 1.6); rot = oscila * 1.4 + incl + Math.sin(tt * 2.1 + fs) * .025; }
    const sc = s0 * (.86 + .14 * kk), y = y0 + dy, x = x0 + dx + px;
    if (!atras){ g.fillStyle = 'rgba(20,12,30,.22)'; g.beginPath(); g.ellipse(x, y + 62 * sc, 50 * sc, 10 * sc, 0, 0, TAU); g.fill(); }
    if (fase === 'mira' && id === 'leo' && k > 2.5){ ex = k > 3.2 ? 'sorpresa' : 'alegre'; ab = 1.1; my = -2.8; }
    if (fase === 'mira' && id !== 'leo' && k > 4.2){ mx = clamp(mx + (276 - x0) / 300, -1, 1); }
    const img = bustoNadal(id, {expr: ex, abre: ab, mira: mx, miraY: my});
    g.save(); g.translate(x, H + 30); g.rotate(rot); g.translate(-x, -H - 30);
    pbCorpo(img, x, y, sc, H + 10);
    /* os brazos que non fan ningún xesto van baixados ao longo do corpo */
    { const usaD = (fase === 'saúda' && ['sauda', 'dous', 'brinca'].includes(xesto)) || id === 'aurita' || id === 'iris', usaE = (fase === 'saúda' && ['sinala', 'dous', 'brinca'].includes(xesto)) || (fase === 'mira' && id === 'leo' && k > 2.5) || id === 'iris';
      const Tn = NPR.T[idN(id)] || T, bal = Math.sin(tt * 2.2 + fs) * .04;
      if (!usaE) brazo(x - 41 * sc, y + 58 * sc, -(PI - .16) + bal, .1, 30, sc, Tn.top || '#888', T.skin || '#f0c4a0', 0, true);
      if (!usaD) brazo(x + 41 * sc, y + 58 * sc, PI - .16 - bal, -.1, 30, sc, Tn.top || '#888', T.skin || '#f0c4a0', 0, false); }
    if (atras){ g.fillStyle = 'rgba(40,30,80,.08)'; g.fillRect(x - 60 * sc, y - 80 * sc, 120 * sc, H); }
    if (fase === 'mira' && id === 'leo' && k > 2.5){ const T2 = NPR.T[idN(id)] || T, u = eo((k - 2.5) / .4); brazo(x - 40 * sc, y + 52 * sc, lerp(-.2, -.25, u), lerp(1.4, .1, u), 32, sc, T2.top || '#8a5a36', T.skin || '#f0c4a0', Math.sin(tt * 6) * .08); }
    if (id === 'iris'){ const ax = x + 30 * sc, ay = y + 46 * sc + Math.sin(tt * 2.4) * 1.2, ea = fase === 've' ? 'sorpresa' : fase === 'saúda' ? 'risa' : 'alegre';
      pb(bustoNadal('atenea', {expr: ea, abre: fase === 've' ? 1.15 : 1, mira: -.3, miraY: -2.4}), ax, ay, sc * .62, fase === 'saúda' ? Math.sin(tt * 5) * .08 : .05);
      const Ti = NPR.T[idN('iris')] || T; g.lineCap = 'round'; g.strokeStyle = Ti.top || '#8a5a36'; g.lineWidth = 16 * sc; g.beginPath(); g.moveTo(x - 30 * sc, y + 70 * sc); g.quadraticCurveTo(x + 10 * sc, y + 96 * sc, x + 50 * sc, y + 80 * sc); g.stroke();
      g.fillStyle = T.skin || '#f0c4a0'; g.beginPath(); g.ellipse(x + 52 * sc, y + 78 * sc, 7 * sc, 6 * sc, 0, 0, TAU); g.fill(); }
    if (id === 'aurita'){ const esc2 = fase === 've' ? eo(k / .5) : fase === 'saúda' ? 1 - eo((k - 6) / .8) : 0; lagostaV(x + 34 * sc, y + 40 * sc + esc2 * 60, sc * 1.1, -.3 + Math.sin(tt * 3) * .1, tt); }
    if (fase === 'saúda' && xesto !== 'man'){ const top = (NPR.T[idN(id)] || T).top || '#c84a4a', Sk = T.skin || '#f0c4a0', sh = 40 * sc, shy = y + 52 * sc, w = Math.sin(tt * (8 + rnd(i) * 2) + fs) * .45;
      if (xesto === 'sauda') brazo(x + sh, shy, .55, -.6 + w * .5, 30, sc, top, Sk, w);
      if (xesto === 'sinala') brazo(x - sh, shy, -.35, .15, 32, sc, top, Sk, Math.sin(tt * 2 + fs) * .1);
      if (xesto === 'dous' || xesto === 'brinca'){ brazo(x - sh, shy, -.6, .25 + w * .3, 28, sc, top, Sk, -w); brazo(x + sh, shy, .6, -.25 - w * .3, 28, sc, top, Sk, w); } }
    g.restore(); });
  /* varanda de ferro forxado, por debaixo dos queixos: non tapa ningunha cara */
  g.save(); g.translate(pan * 1.15, 0); const VY = 226;
  g.fillStyle = '#14121d'; for (let x = -20; x < W + 20; x += 13){ g.fillRect(x, VY + 8, 3, 60); g.beginPath(); g.arc(x + 1.5, VY + 22, 4.5, 0, TAU); g.lineWidth = 1.4; g.strokeStyle = '#14121d'; g.stroke(); }
  g.fillStyle = '#1c1a28'; g.fillRect(-30, VY, W + 60, 8); g.fillStyle = 'rgba(190,200,255,.28)'; g.fillRect(-30, VY, W + 60, 1.5);
  for (let x = -20, i = 0; x < W + 20; x += 9, i++){ const c = ['#ff5a4a', '#ffd23a', '#5ab8ff', '#7aff8a'][(i + 40) % 4], a = .3 + .7 * Math.max(0, Math.sin(tt * 4.4 + i * 1.3)), yy = VY + 4 + Math.sin(i * .6) * 1.5; g.save(); g.globalCompositeOperation = 'lighter'; brillo(x, yy, 7, c, .9 * a); g.restore(); g.fillStyle = rgba(c, .5 + .5 * a); g.fillRect(x - .8, yy - .8, 1.6, 1.6); }
  /* a galiña da bodega, pousada na varanda */
  if (fase !== 'mira' || k > 6){ const gx = 446 + Math.sin(tt * .7) * 3, gy = VY - 1, pi = fase === 've' ? Math.abs(Math.sin(tt * 20)) * 3 : Math.max(0, Math.sin(tt * 5)) * 1.5; galinaV(gx, gy - pi, 1.5, tt, fase === 've'); }
  g.restore();
  /* a patrulla pasa pola rúa, por debaixo do balcón, co xirofaro */
  if (fase === 'saúda'){ const px = lerp(-120, W + 140, clamp((k - 1) / 9)), fl = Math.floor(tt * 7) % 2;
    g.save(); g.globalCompositeOperation = 'lighter'; brillo(px, H + 10, 160, fl ? '#3a6aff' : '#ffd23a', .35); const gw2 = g.createLinearGradient(0, H, 0, 120); gw2.addColorStop(0, rgba(fl ? '#3a6aff' : '#ffd23a', .18)); gw2.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gw2; g.fillRect(px - 120, 120, 240, H); g.restore();
    g.fillStyle = '#f4f4f2'; g.beginPath(); g.roundRect(px - 40, H - 10, 80, 20, 8); g.fill(); g.fillStyle = '#2a4ab8'; g.fillRect(px - 40, H - 2, 80, 4); g.fillStyle = fl ? '#3a7aff' : '#ffd23a'; g.fillRect(px - 10, H - 15, 20, 5); }
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++){ const x = (rnd(i * 4.3) * W + tt * 6 * (i % 2 ? 1 : -1) + pan * 2 + W) % W, y = 255 + rnd(i) * 25, c = ['#ff6a5a', '#ffd23a', '#7ac8ff'][i % 3]; brillo(x, y, 22 + rnd(i * 2) * 14, c, .2); } g.restore();
  maxia(tt, fase === 'mira' ? 26 : 40, 5, 0, H);
  if (fase === 've'){ g.save(); g.globalCompositeOperation = 'lighter'; brillo(W / 2, -60, 300, '#dfe8ff', .3 + .12 * Math.sin(tt * 7)); g.restore(); }
  difusion(.24);
}
function lagostaV(x, y, s, rot, tt){
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); const m = Math.sin(tt * 12) * .2, gr = g.createLinearGradient(0, -12, 0, 12); gr.addColorStop(0, '#ff5a3a'); gr.addColorStop(1, '#a81a10');
  g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 22, 9, 0, 0, TAU); g.fill(); for (let i = 0; i < 3; i++){ g.beginPath(); g.ellipse(-22 - i * 8, 1, 7, 7 - i, 0, 0, TAU); g.fill(); } g.beginPath(); g.moveTo(-44, 0); g.lineTo(-54, -9); g.lineTo(-54, 9); g.fill();
  for (const sg of [-1, 1]){ g.save(); g.translate(18, sg * 5); g.rotate(sg * (.5 + m)); g.fillRect(0, -2, 16, 4); g.beginPath(); g.ellipse(22, 0, 9, 5, 0, 0, TAU); g.fill(); g.restore(); }
  g.strokeStyle = '#c82a1a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(20, -4); g.quadraticCurveTo(44, -30, 60, -22 + m * 10); g.moveTo(20, -2); g.quadraticCurveTo(40, -34, 52, -36 - m * 10); g.stroke();
  g.fillStyle = '#111'; g.beginPath(); g.arc(19, -5, 1.8, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-4, -4, 12, 2.4, 0, 0, TAU); g.fill();
  g.restore();
}
function galinaV(x, y, s, tt, susto){
  g.save(); g.translate(x, y); g.scale(s, s); const p2 = Math.sin(tt * 6), ab = susto ? Math.abs(Math.sin(tt * 18)) : 0;
  g.strokeStyle = '#e8a020'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-2, -5); g.lineTo(-2, 0); g.moveTo(2, -5); g.lineTo(2, 0); g.stroke();
  const gb = g.createRadialGradient(-2, -12, 1, 0, -10, 10); gb.addColorStop(0, '#ffffff'); gb.addColorStop(1, '#d8d2c4'); g.fillStyle = gb; g.beginPath(); g.ellipse(0, -10, 9, 6.5, -.1, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-7, -12); g.lineTo(-13, -19); g.lineTo(-9, -8); g.fill();
  g.save(); g.translate(-1, -11); g.rotate(-.4 - ab * .9); g.fillStyle = '#e4ddd0'; g.beginPath(); g.ellipse(0, 0, 6, 3, 0, 0, TAU); g.fill(); g.restore();
  g.fillStyle = '#f6f2ea'; g.beginPath(); g.arc(8, -17 + p2 * .6, 4, 0, TAU); g.fill(); g.fillStyle = '#d8302a'; g.beginPath(); g.arc(7.4, -21.6 + p2 * .6, 1.8, 0, TAU); g.arc(9.2, -21.2 + p2 * .6, 1.6, 0, TAU); g.fill(); g.fillRect(9, -15 + p2 * .6, 1.4, 2.6);
  g.fillStyle = '#e8a020'; g.beginPath(); g.moveTo(11.6, -17.6 + p2 * .6); g.lineTo(15, -16.6 + p2 * .6); g.lineTo(11.6, -15.6 + p2 * .6); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(9.4, -18 + p2 * .6, .9, 0, TAU); g.fill();
  if (susto) for (let i = 0; i < 4; i++){ g.fillStyle = 'rgba(250,248,240,.9)'; g.fillRect(-12 + i * 7 + Math.sin(tt * 9 + i) * 3, -30 - ((tt * 30 + i * 7) % 16), 2, 1.2); }
  g.restore();
}
/* o trineo en silueta: Papá Noel nunca se ve ben */
function trineo(x, y, s, a){
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = a; g.fillStyle = '#07061a';
  g.beginPath(); g.moveTo(-22, 0); g.quadraticCurveTo(-25, -10, -16, -10); g.lineTo(-2, -9); g.quadraticCurveTo(3, -4, 0, 0); g.closePath(); g.fill();
  g.fillRect(-24, 2.4, 27, 1.3); g.beginPath(); g.arc(3, 1.2, 2.4, -PI / 2, PI / 2); g.fill(); g.fillRect(-20, 0, 1, 3); g.fillRect(-6, 0, 1, 3);
  g.beginPath(); g.ellipse(-12, -13, 6, 6, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(-10, -20, 3.4, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-12, -22); g.quadraticCurveTo(-6, -27, -3, -23); g.lineTo(-8, -20); g.fill();
  g.beginPath(); g.ellipse(-19, -12, 5, 6, -.3, 0, TAU); g.fill();
  g.strokeStyle = '#07061a'; g.lineWidth = .6; g.beginPath(); g.moveTo(-9, -15); g.lineTo(14, -9); g.stroke();
  for (let r = 0; r < 4; r++){ const rx = 16 + (r % 2) * 2 + Math.floor(r / 2) * 14, ga = Math.sin(x * .25 + r * 1.3), ry = -10 - (r % 2) * 3 + ga * 1.2;
    g.beginPath(); g.ellipse(rx, ry, 5.2, 2.2, -.1, 0, TAU); g.fill(); g.fillRect(rx + 3, ry - 5, 1.6, 4); g.beginPath(); g.ellipse(rx + 5, ry - 5.5, 2.1, 1.4, .25, 0, TAU); g.fill();
    g.lineWidth = .55; g.beginPath(); g.moveTo(rx + 4.2, ry - 6.5); g.lineTo(rx + 3.4, ry - 10); g.lineTo(rx + 2, ry - 11); g.moveTo(rx + 3.7, ry - 8.6); g.lineTo(rx + 5.2, ry - 10.4); g.stroke();
    g.lineWidth = .9; g.beginPath(); g.moveTo(rx - 3, ry + 1); g.lineTo(rx - 5 - ga * 2, ry + 5); g.moveTo(rx + 3, ry + 1); g.lineTo(rx + 5 + ga * 2, ry + 4.4); g.stroke(); }
  g.restore();
}
let CEO_FN = null;
function ceoFn(){ if (!CEO_FN) CEO_FN = ceoCanvas(560, 300, [[0, '#03051a'], [.45, '#0c1448'], [.8, '#1e2c78'], [1, '#34408a']],
  [{x: 90, y: 250, w: 200, h: 46, s: 31, lx: .5, ly: -.8}, {x: 330, y: 270, w: 260, h: 40, s: 32, lx: -.2, ly: -.9}, {x: 520, y: 240, w: 180, h: 44, s: 33, lx: -.6, ly: -.7}, {cirro: true, x: 120, y: 150, w: 160, col: 'rgba(150,170,230,.18)'}, {cirro: true, x: 380, y: 120, w: 140, col: 'rgba(150,170,230,.14)'}],
  {sombra: '#141a46', medio: '#2c3878', luz: '#7a8ad0', borde: '#dfe6ff'}, 0); return CEO_FN; }
function luaMaxica(cx, cy, r, tt){
  g.save(); g.globalCompositeOperation = 'lighter'; brillo(cx, cy, r * 3.4, '#9ab0ff', .22); brillo(cx, cy, r * 1.8, '#fff6d8', .35);
  for (let i = 0; i < 12; i++){ const a = i / 12 * TAU + tt * .05, l = r * (2.2 + .5 * Math.sin(tt * .8 + i * 2)); const gr = g.createLinearGradient(cx, cy, cx + Math.cos(a) * l, cy + Math.sin(a) * l); gr.addColorStop(0, 'rgba(255,248,220,.14)'); gr.addColorStop(1, 'rgba(255,248,220,0)'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a - .05) * l, cy + Math.sin(a - .05) * l); g.lineTo(cx + Math.cos(a + .05) * l, cy + Math.sin(a + .05) * l); g.fill(); }
  g.strokeStyle = 'rgba(210,220,255,.10)'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r * 1.45, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(255,220,200,.06)'; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, r * 1.6, 0, TAU); g.stroke();
  g.restore(); lua(cx, cy, r);
}
function ceoNoite(tt, mx = 300, my = 104, mr = 46){
  g.drawImage(ceoFn(), -40, -15, 560, 300);
  for (let i = 0; i < 110; i++){ const tw = Math.abs(Math.sin(tt * (1 + rnd(i) * 1.5) + i)); g.fillStyle = `rgba(255,255,240,${.25 + .7 * tw})`; const x = rnd(i * 1.7) * W, y = rnd(i * 2.9) * 190, r = rnd(i) > .9 ? 1.5 : .8; g.fillRect(x, y, r, r); if (rnd(i) > .95 && tw > .85) estrela(x, y, 3.5 * tw, '#ffffff', tw); }
  luaMaxica(mx, my, mr, tt);
  g.fillStyle = '#0a0818'; g.beginPath(); g.moveTo(-10, H); g.lineTo(-10, 236); g.lineTo(60, 220); g.lineTo(150, 236); g.lineTo(150, 226); g.lineTo(250, 206); g.lineTo(350, 226); g.lineTo(350, 232); g.lineTo(420, 218); g.lineTo(W + 10, 230); g.lineTo(W + 10, H); g.fill();
  g.fillRect(286, 186, 10, 26); g.fillStyle = 'rgba(200,210,255,.18)'; g.fillRect(250, 206, 100, 1);
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++){ const x = 10 + i * 27, y = 238 + (i % 3) * 8, a = .4 + .6 * Math.max(0, Math.sin(tt * 3 + i)); brillo(x, y, 5, ['#ff5a4a', '#ffd23a', '#5ab8ff', '#7aff8a'][i % 4], .7 * a); } g.restore();
}
/* ===== planos curtos do trineo ===== */
/* ceo en movemento desenfocado (fondo dos planos detalle) */
function ceoVeloz(tt, cx, cy){
  const gr = g.createRadialGradient(cx, cy, 10, cx, cy, W); gr.addColorStop(0, '#3a4a9a'); gr.addColorStop(.4, '#141c58'); gr.addColorStop(1, '#04061c'); g.fillStyle = gr; g.fillRect(-20, -20, W + 40, H + 40);
  g.save(); g.globalCompositeOperation = 'lighter'; brillo(cx, cy, 160, '#fff4d0', .5); brillo(cx, cy, 70, '#ffffff', .4);
  for (let i = 0; i < 40; i++){ const y = rnd(i * 2.3) * H, len = 40 + rnd(i * 5.1) * 160, sp = 900 * (.5 + rnd(i * 9.7)), x = W + 200 - ((tt * sp + rnd(i * 1.7) * 2000) % (W + 400)); g.fillStyle = rgba(i % 4 ? '#cfd8ff' : '#ffe9a0', .15 + rnd(i) * .35); g.fillRect(x, y, len, rnd(i * 4.4) > .7 ? 1.6 : .8); }
  for (let i = 0; i < 14; i++){ const x = W + 60 - ((tt * 300 * (1 + rnd(i)) + rnd(i * 3) * 900) % (W + 120)), y = rnd(i * 5) * H; brillo(x, y, 10 + rnd(i) * 20, i % 2 ? '#ffe9a0' : '#bcd0ff', .25); }
  g.restore();
}
/* plano detalle: a cabeza e a cornamenta dun reno, a contraluz da lúa (64–68) */
function cornamenta(x, y, a, lon, w, prof, seed, tt, rim){
  /* vara principal curvada e afinándose, con 3 ou 4 puntas que saen cara arriba */
  const N = 14, cv = (seed % 2 ? 1 : -1) * .5, pts = [];
  for (let i = 0; i <= N; i++){ const u = i / N, an = a + cv * u * u * 1.2; const pr = pts[i - 1] || [x, y]; pts.push(i ? [pr[0] + Math.cos(an) * lon / N, pr[1] + Math.sin(an) * lon / N] : [x, y]); }
  const tr = (ps, w0, w1) => { for (let i = 1; i < ps.length; i++){ const u = i / (ps.length - 1); g.lineWidth = lerp(w0, w1, u) * (rim ? .26 : 1); g.beginPath(); const o = rim ? lerp(w0, w1, u) * .3 : 0; g.moveTo(ps[i - 1][0] - o, ps[i - 1][1] - o * .7); g.lineTo(ps[i][0] - o, ps[i][1] - o * .7); g.stroke(); } };
  g.lineCap = 'round'; g.strokeStyle = rim ? 'rgba(244,228,190,.7)' : '#2c1f26';
  tr(pts, w, w * .28);
  for (const [u0, l0, d0] of [[.22, .34, -1], [.42, .46, 1], [.62, .4, -1], [.8, .32, 1]]){ const i0 = Math.round(u0 * N), p0 = pts[i0], base = a + cv * u0 * u0 * 1.2 + d0 * .75 * (seed % 2 ? -1 : 1), ps = [p0];
    for (let q = 1; q <= 6; q++){ const an = base - (base + PI / 2) * .12 * q; ps.push([ps[q - 1][0] + Math.cos(an) * lon * l0 / 6, ps[q - 1][1] + Math.sin(an) * lon * l0 / 6]); }
    tr(ps, w * lerp(.62, .4, u0), w * .18); }
}
function finCornos(b, b0){
  const k = b - b0, tt = b * BT, gal = Math.sin(tt * 9) * 3, mx = 250 + k * 4, my = 92;
  /* ceo con lúa detrás da cornamenta */
  const gr = g.createRadialGradient(mx, my, 10, mx, my, W); gr.addColorStop(0, '#3e4e9e'); gr.addColorStop(.35, '#151d5a'); gr.addColorStop(1, '#04061c'); g.fillStyle = gr; g.fillRect(-20, -20, W + 40, H + 40);
  luaMaxica(mx, my, 58, tt);
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 30; i++){ const y = rnd(i * 2.3) * H, len = 40 + rnd(i * 5.1) * 140, x = W + 200 - ((tt * 700 * (.5 + rnd(i * 9.7)) + rnd(i * 1.7) * 2000) % (W + 400)); g.fillStyle = rgba('#cfd8ff', .1 + rnd(i) * .25); g.fillRect(x, y, len, .8); } g.restore();
  g.save(); const z = 1.05 + k * .02; g.translate(W / 2, H); g.scale(z, z); g.translate(-W / 2, -H + gal);
  /* só o alto da cabeza, de costas, e as orellas (o resto queda fóra do plano) */
  const cab = () => { g.beginPath(); g.moveTo(120, H + 20); g.bezierCurveTo(140, 236, 190, 214, 240, 212); g.bezierCurveTo(290, 214, 340, 236, 360, H + 20); g.closePath(); };
  g.save(); g.translate(0, -2.5); cab(); g.fillStyle = '#c8d4ff'; g.fill(); g.restore();
  cab(); const gc = g.createLinearGradient(0, 210, 0, H); gc.addColorStop(0, '#3a2e44'); gc.addColorStop(1, '#0c0812'); g.fillStyle = gc; g.fill();
  g.strokeStyle = 'rgba(220,210,240,.22)'; g.lineWidth = .9; g.lineCap = 'round'; for (let i = 0; i < 50; i++){ const px = 150 + rnd(i) * 180, py = 222 + rnd(i * 3) * 40; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + 3, py + 4, px + 1 + Math.sin(tt * 8 + i) * 2, py + 9); g.stroke(); }
  for (const [ox, d] of [[176, -1], [304, 1]]){ const fl = Math.sin(tt * 9 + d) * .12; g.save(); g.translate(ox, 228); g.rotate(d * (.95 + fl)); g.fillStyle = '#3a2c3e'; g.beginPath(); g.ellipse(0, -14, 8, 18, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(205,216,255,.6)'; g.lineWidth = 1.2; g.stroke(); g.fillStyle = '#6a4a5a'; g.beginPath(); g.ellipse(0, -14, 4.4, 12, 0, 0, TAU); g.fill(); g.restore(); }
  /* lazo vermello cun cascabel dourado entre as cornas */
  g.fillStyle = '#b81e26'; g.beginPath(); g.ellipse(228, 218, 10, 6, -.4, 0, TAU); g.ellipse(252, 218, 10, 6, .4, 0, TAU); g.fill(); g.fillStyle = '#e8383e'; g.beginPath(); g.arc(240, 219, 4, 0, TAU); g.fill();
  { const by = 230 + Math.sin(tt * 18) * 1.4; g.save(); g.globalCompositeOperation = 'lighter'; brillo(240, by, 16, '#ffd23a', .55); g.restore(); const gb = g.createRadialGradient(237, by - 2, .5, 240, by, 7); gb.addColorStop(0, '#fff8c8'); gb.addColorStop(.5, '#e8b030'); gb.addColorStop(1, '#7a4a08'); g.fillStyle = gb; g.beginPath(); g.arc(240, by, 6.5, 0, TAU); g.fill(); g.fillStyle = '#2a1804'; g.fillRect(236.5, by + 1.5, 7, 1); }
  /* a cornamenta, grande e ramificada, a contraluz */
  for (const rim of [false, true]){ cornamenta(220, 216, -2.0, 175, 18, 0, 3, tt, rim); cornamenta(260, 216, -1.14, 175, 18, 0, 4, tt, rim); }
  g.restore();
  /* po de fada enganchado nas puntas */
  for (let i = 0; i < 14; i++){ const a = Math.max(0, Math.sin(tt * 4 + i * 1.9)); estrela(110 + rnd(i * 3) * 260, 10 + rnd(i * 7) * 150, 4.5 * a, i % 3 ? '#fff4c0' : '#ffffff', a); }
  maxia(tt, 30, 21, 0, H, ['#ffe9a0', '#ffffff', '#cfe0ff']);
  difusion(.34);
}
/* renos en silueta, de perfil, galopando polo ceo */
function renoSil(x, y, s, fase, rim, cor = '#0a0818'){
  g.save(); g.translate(x, y); g.scale(s, s);
  const L = (a, b, c, d, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
  const corpo = col => { g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round';
    g.beginPath(); g.ellipse(0, 0, 15, 6.4, -.06, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(9, -3); g.quadraticCurveTo(15, -10, 19, -13); g.lineTo(23, -11); g.quadraticCurveTo(18, -4, 14, 3); g.fill();
    g.beginPath(); g.ellipse(23, -13.5, 5.2, 3, .25, 0, TAU); g.fill(); g.beginPath(); g.ellipse(27.5, -12, 2.4, 1.8, .3, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(19.5, -16, 2.6, 1.1, -.6, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-14, -2); g.lineTo(-19, -5); g.lineTo(-15, 1); g.fill();
    const p = fase, fl = Math.sin(p), fl2 = Math.sin(p + 1.4);
    L(10, 3, 16 + fl * 5, 8 + Math.abs(fl) * 2, 2.2); L(16 + fl * 5, 8 + Math.abs(fl) * 2, 22 + fl * 7, 6 - fl * 2, 1.6);
    L(7, 3, 12 + fl2 * 5, 9, 2); L(12 + fl2 * 5, 9, 17 + fl2 * 6, 8 - fl2 * 2, 1.5);
    L(-10, 3, -16 - fl * 4, 8, 2.4); L(-16 - fl * 4, 8, -22 - fl * 6, 6 + fl * 2, 1.6);
    L(-7, 3, -12 - fl2 * 4, 9, 2.2); L(-12 - fl2 * 4, 9, -17 - fl2 * 5, 9 + fl2 * 2, 1.5);
    g.lineWidth = 1.1; for (const [bx, a0] of [[20, -2.2], [22.5, -1.5]]){ g.beginPath(); g.moveTo(bx, -16); g.lineTo(bx + Math.cos(a0) * 9, -16 + Math.sin(a0) * 9); g.moveTo(bx + Math.cos(a0) * 4, -16 + Math.sin(a0) * 4); g.lineTo(bx + Math.cos(a0) * 4 - 3, -16 + Math.sin(a0) * 4 - 3); g.moveTo(bx + Math.cos(a0) * 7, -16 + Math.sin(a0) * 7); g.lineTo(bx + Math.cos(a0) * 7 + 3, -16 + Math.sin(a0) * 7 - 2.4); g.stroke(); } };
  if (rim){ g.save(); g.translate(-.8, -.8); corpo(rim); g.restore(); }
  corpo(cor);
  g.fillStyle = '#c8303a'; g.fillRect(-3, -6.6, 2.4, 13); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(-1.8, 6.8, 1.4, 0, TAU); g.fill();
  g.restore();
}
/* plano xeral: son moitos renos! (68–72) */
function finManada(b, b0){
  const k = b - b0, tt = b * BT;
  g.save(); g.translate(-k * 10, 0); g.drawImage(ceoFn(), -40, -15, 620, 300); g.restore();
  for (let i = 0; i < 90; i++){ g.fillStyle = `rgba(255,255,240,${.25 + .6 * Math.abs(Math.sin(tt * 1.4 + i))})`; g.fillRect((rnd(i * 1.7) * W * 1.3 - k * 4) % W, rnd(i * 2.9) * 170, .9, .9); }
  luaMaxica(400 - k * 3, 58, 34, tt);
  /* nubes baixas que pasan rápido (sensación de voo) */
  for (let i = 0; i < 6; i++){ const x = W + 120 - ((tt * 220 + i * 170) % (W + 260)), y = 214 + (i % 3) * 18; const gn = g.createRadialGradient(x, y, 2, x, y, 90); gn.addColorStop(0, 'rgba(130,145,215,.45)'); gn.addColorStop(1, 'rgba(130,145,215,0)'); g.fillStyle = gn; g.beginPath(); g.ellipse(x, y, 90, 22, 0, 0, TAU); g.fill(); }
  /* catro parellas de renos e as rendas con cascabeis, en diagonal cara á lúa */
  const ox = -20 + k * 26, oy = 200 - k * 10;
  for (let p = 3; p >= 0; p--) for (let lado = 1; lado >= 0; lado--){ const x = ox + p * 100 + lado * 12, y = oy - p * 30 - lado * 14 + Math.sin(tt * 9 + p + lado) * 3, s = 1.9 + lado * .15, ca = lado ? 'rgba(200,214,255,.9)' : 'rgba(150,165,220,.6)';
    if (lado){ g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 10; i++){ const v = i / 10; g.fillStyle = rgba(i % 3 ? '#ffe27a' : '#ffffff', .6 * (1 - v)); g.fillRect(x - 34 - i * 9 + Math.sin(i + tt * 7) * 2, y + 16 + Math.sin(i * 2) * 3, 1.6, 1.6); } g.restore(); }
    renoSil(x, y, s, tt * 9 + p * .7 + lado * 1.6, ca, lado ? '#0c0a1e' : '#171436'); }
  g.strokeStyle = 'rgba(255,220,140,.55)'; g.lineWidth = .8; g.beginPath(); for (let p = 0; p < 4; p++){ const x = ox + p * 100 + 8, y = oy - p * 30 - 9; p ? g.lineTo(x, y) : g.moveTo(x - 110, y + 36); } g.stroke();
  for (let p = 0; p < 4; p++){ const x = ox + p * 100 + 8, y = oy - p * 30 - 9; g.save(); g.globalCompositeOperation = 'lighter'; brillo(x, y, 6, '#ffd23a', .6 * (.5 + .5 * Math.sin(tt * 10 + p))); g.restore(); }
  /* o libro voador de Sofía, que se escapou do seu cuarto, vai detrás dos renos */
  { const bx = ox + 120 + k * 8 + Math.sin(tt * 2) * 10, by = oy - 110 + Math.sin(tt * 3) * 8, ab = .35 + .65 * Math.abs(Math.sin(tt * 7));
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 12; i++) { g.fillStyle = rgba(i % 2 ? '#fff4c0' : '#ffd860', .7 * (1 - i / 12)); g.fillRect(bx - 14 - i * 6, by + 4 + Math.sin(i + tt * 6) * 3, 1.4, 1.4); } brillo(bx, by, 26, '#fff0b0', .35); g.restore();
    g.save(); g.translate(bx, by); g.rotate(-.2 + Math.sin(tt * 3) * .1); g.scale(2, 2);
    g.fillStyle = '#7a2a8a'; g.beginPath(); g.moveTo(0, 2); g.lineTo(-16, 2 - 10 * ab); g.lineTo(-16, 6 - 10 * ab); g.lineTo(0, 6); g.lineTo(16, 6 - 10 * ab); g.lineTo(16, 2 - 10 * ab); g.closePath(); g.fill();
    g.fillStyle = '#fbf6ea'; g.beginPath(); g.moveTo(0, 1); g.lineTo(-14, 1 - 9 * ab); g.lineTo(-14, 4 - 9 * ab); g.lineTo(0, 4); g.lineTo(14, 4 - 9 * ab); g.lineTo(14, 1 - 9 * ab); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(90,70,60,.5)'; g.lineWidth = .5; for (let i = 1; i < 4; i++){ g.beginPath(); g.moveTo(-3.5 * i, 2.4 - 2.2 * ab * i); g.lineTo(-3.5 * i - 1, 3.4 - 2.2 * ab * i); g.moveTo(3.5 * i, 2.4 - 2.2 * ab * i); g.lineTo(3.5 * i + 1, 3.4 - 2.2 * ab * i); g.stroke(); }
    g.restore(); }
  maxia(tt, 30, 81, 0, H);
  difusion(.3);
}
/* luva branca de Papá Noel, pechada arredor das rendas */
function luva(x, y, rot, s){
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  const forma = () => { g.beginPath(); g.roundRect(-16, -13, 32, 27, 11); };
  g.shadowColor = 'rgba(20,20,60,.35)'; g.shadowBlur = 6 * s; g.shadowOffsetY = 2 * s; forma(); g.fillStyle = '#ffffff'; g.fill(); g.shadowColor = 'transparent';
  const gr = g.createRadialGradient(-6, -8, 1, 0, 0, 24); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.55, '#f0f2f8'); gr.addColorStop(1, '#bcc2d6'); forma(); g.fillStyle = gr; g.fill();
  g.strokeStyle = 'rgba(120,130,170,.55)'; g.lineWidth = 1.1; for (let i = 1; i < 4; i++){ const cx = -16 + i * 8; g.beginPath(); g.moveTo(cx, -13); g.quadraticCurveTo(cx + .6, -6, cx, 0); g.stroke(); }
  g.beginPath(); g.moveTo(-15, 0); g.quadraticCurveTo(0, 3, 16, 0); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 4; i++){ g.beginPath(); g.ellipse(-12 + i * 8, -9.5, 2.4, 1.3, 0, 0, TAU); g.fill(); }
  /* polgar por riba das rendas */
  g.save(); g.translate(-15, -13); g.rotate(-.12); g.beginPath(); g.roundRect(0, -5, 22, 10, 5); const gp = g.createLinearGradient(0, -5, 0, 5); gp.addColorStop(0, '#ffffff'); gp.addColorStop(1, '#c8cee0'); g.fillStyle = gp; g.fill(); g.strokeStyle = 'rgba(120,130,170,.5)'; g.lineWidth = .8; g.stroke(); g.restore();
  /* puño da luva con pespunte */
  g.beginPath(); g.roundRect(-14, 12, 28, 12, 4); g.fillStyle = '#e8ebf4'; g.fill(); g.setLineDash([1.6, 1.4]); g.strokeStyle = 'rgba(120,130,170,.6)'; g.lineWidth = .7; g.beginPath(); g.moveTo(-12, 15); g.lineTo(12, 15); g.stroke(); g.setLineDash([]);
  g.restore();
}
/* plano detalle: as luvas tirando das rendas (68–72) */
function finRendas(b, b0){
  const k = b - b0, tt = b * BT, tira = Math.max(0, Math.sin(tt * 4.5)) ** 2, sac = Math.sin(tt * 9) * 2;
  g.save(); g.translate(k * 5, 0); ceoVeloz(tt * 1.1, W * .85 - k * 5, 40); g.restore();
  g.save(); g.translate(0, sac); const z = 1 + k * .015; g.translate(W * .4, H * .7); g.scale(z, z); g.translate(-W * .4, -H * .7);
  const man = [[150, 190, -.95], [250, 214, -1.05]];
  /* rendas de coiro con tachas douradas, tensas cara ao ceo */
  for (const [mx, my] of man){ const hx = mx + 22 - tira * 10, hy = my - 18 + tira * 6;
    g.strokeStyle = '#3a1e10'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(W * .7, 80 + Math.sin(tt * 6) * 4, W + 40, -20); g.stroke(); g.strokeStyle = '#6a3a1e'; g.lineWidth = 3.4; g.stroke();
    for (let i = 1; i < 9; i++){ const u = i / 9, px = (1 - u) ** 2 * hx + 2 * (1 - u) * u * W * .7 + u * u * (W + 40), py = (1 - u) ** 2 * hy + 2 * (1 - u) * u * (80 + Math.sin(tt * 6) * 4) + u * u * -20; g.fillStyle = '#ffd860'; g.beginPath(); g.arc(px, py, 1.3, 0, TAU); g.fill(); g.save(); g.globalCompositeOperation = 'lighter'; brillo(px, py, 5, '#ffd23a', .4 * Math.max(0, Math.sin(tt * 6 + i))); g.restore(); }
    g.strokeStyle = '#3a1e10'; g.lineWidth = 5; g.beginPath(); g.moveTo(hx - 10, hy + 8); g.quadraticCurveTo(hx - 50, hy + 60, hx - 30, H + 20); g.stroke(); }
  /* luvas de coiro e, por riba, mangas de veludo vermello con puño de pel branca */
  for (const [mx, my] of man){ const hx = mx - tira * 10, hy = my + tira * 6, th = .8 + tira * .06, dx = -Math.sin(th), dy = Math.cos(th), px = Math.cos(th), py = Math.sin(th), cx = hx + dx * 46, cy = hy + dy * 46;
    luva(hx, hy, th, 1.4);
    g.lineCap = 'round'; g.strokeStyle = '#6a0e14'; g.lineWidth = 50; g.beginPath(); g.moveTo(cx + dx * 160, cy + dy * 160); g.lineTo(cx + dx * 6, cy + dy * 6); g.stroke(); g.strokeStyle = '#b81e26'; g.lineWidth = 42; g.stroke();
    g.strokeStyle = 'rgba(255,150,150,.35)'; g.lineWidth = 10; g.beginPath(); g.moveTo(cx + dx * 160 - px * 12, cy + dy * 160 - py * 12); g.lineTo(cx + dx * 10 - px * 12, cy + dy * 10 - py * 12); g.stroke();
    for (let i = 0; i < 20; i++){ const a = i / 20 * TAU, rx = cx + px * Math.cos(a) * 19 + dx * Math.sin(a) * 6, ry = cy + py * Math.cos(a) * 19 + dy * Math.sin(a) * 6; g.fillStyle = i % 2 ? '#eeeae4' : '#ffffff'; g.beginPath(); g.arc(rx, ry, 7.5 + Math.sin(i * 3) * 1.5, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(190,190,215,.4)'; g.beginPath(); g.arc(cx - px * 8 + dx * 4, cy - py * 8 + dy * 4, 9, 0, TAU); g.fill(); }
  g.restore();
  /* escintilas que saltan dos cascabeis */
  maxia(tt, 34, 41, 0, H, ['#ffd23a', '#fff4c0', '#ffffff']);
  difusion(.3);
}
/* plano secuencia: o trineo dá unha reviravolta diante da lúa chea (72–84) */
const LOOP = u => { const bx = lerp(-60, 540, u), by = 150 - u * 40, w = clamp((u - .3) / .36), f = w * w * (3 - 2 * w) * TAU, R = 62; return [bx + Math.sin(f) * R * .9 - (w > 0 && w < 1 ? 0 : 0), by - (1 - Math.cos(f)) * R]; };
function finLoop(b, b0){
  const k = b - b0, tt = b * BT, z = 1 + k * .012, u = clamp((k - .6) / 8.4);
  g.save(); g.translate(W / 2, H * .45); g.scale(z, z); g.translate(-W / 2, -H * .45); ceoNoite(tt, 240, 104, 72); g.restore();
  /* o rastro máxico debuxa a volta e queda escintilando */
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 160; i++){ const v = u - i * .004; if (v < 0) break; const [x, y] = LOOP(v), al = Math.pow(1 - i / 160, 1.4), tw = .6 + .4 * Math.sin(tt * 8 + i);
    g.fillStyle = rgba(i % 5 ? '#ffe27a' : '#ffffff', al * .8 * tw); g.beginPath(); g.arc(x - 26 + Math.sin(i * 1.7) * 1.5, y + Math.cos(i * 2.3) * 1.5, 1.4 * al + .3, 0, TAU); g.fill(); if (i % 9 === 0) brillo(x - 26, y, 8 * al, '#ffd860', .3 * al); }
  g.restore();
  for (let i = 0; i < 20; i++){ const v = u - i * .02; if (v < 0) break; const [x, y] = LOOP(v), cai = i * 1.6; estrela(x - 26 + Math.sin(i) * 6, y + cai, 2.6 * (1 - i / 20), '#fff4c0', 1 - i / 20); }
  if (u > 0 && u < 1){ const [x, y] = LOOP(u), [x2, y2] = LOOP(Math.min(1, u + .004)), ang = Math.atan2(y2 - y, x2 - x);
    g.save(); g.translate(x, y); g.rotate(ang); for (let i = 6; i >= 0; i--) trineo(-i * 4, 0, 1.15, i ? .08 : .95); g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; brillo(x - 30 * Math.cos(ang), y - 30 * Math.sin(ang), 26, '#fff0b0', .45); g.restore(); }
  /* destello ao pechar a volta */
  const fl = Math.exp(-Math.abs(k - 5.6) * 3); if (fl > .05){ g.save(); g.globalCompositeOperation = 'lighter'; brillo(240, 104, 140, '#ffffff', .35 * fl); g.restore(); }
  maxia(tt, 24, 61, 0, H * .8);
  if (k > 9.4){ const a = eo((k - 9.4) / .4), t1 = texto('Jo, jo, jo!', 40, {fill: ['#ffffff', '#ffe0e0'], l1: 3, c1: '#a01818', l2: 2, c2: '#140a20'}); g.save(); g.globalAlpha = a; g.translate(W * .7, 52); g.rotate(-.08 + Math.sin(tt * 8) * .03); g.scale(.8 + .2 * eback((k - 9.4) / .5), .8 + .2 * eback((k - 9.4) / .5)); pon(t1, -t1.lw / 2, -t1.lh / 2); g.restore();
    const ap = eo((k - 10.2) / .5); if (ap > 0){ const t2 = texto('De volta ao Polo!', 16, {fill: ['#ffffff', '#ffe9b0'], l1: 2, c1: '#14204a'}); g.save(); g.globalAlpha = ap; pon(t2, W * .7 - t2.lw / 2, 84 + (1 - ap) * 6); g.restore(); } }
  difusion(.32);
}
/* F3 · Leo, co pixama de reno, oe os cascabeis e chama a todos ao balcón (30–44) */
function arboreSala(x, yb, h, tt){
  g.fillStyle = '#5a3a20'; g.fillRect(x - 6, yb - 16, 12, 16); g.fillStyle = '#c8302a'; g.fillRect(x - 16, yb - 14, 32, 14);
  for (let k = 0; k < 5; k++){ const w = h * (.42 - k * .075), y = yb - 14 - k * h * .17; const gr = g.createLinearGradient(x - w, 0, x + w, 0); gr.addColorStop(0, '#164a22'); gr.addColorStop(.5, k % 2 ? '#2a7a3a' : '#308a40'); gr.addColorStop(1, '#123e1c'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x, y - h * .26); g.lineTo(x + w, y); g.fill(); }
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 30; i++){ const u = i / 30, yy = yb - 20 - u * h * .8, xx = x + Math.sin(i * 2.3) * h * (.36 - u * .3), c = ['#ff5a4a', '#ffd23a', '#5ab8ff', '#7aff8a', '#ff9ad8'][i % 5], a = .3 + .7 * Math.max(0, Math.sin(tt * 3 + i * 1.9)); brillo(xx, yy, 7, c, .8 * a); g.fillStyle = rgba(c, a); g.fillRect(xx - 1, yy - 1, 2, 2); }
  brillo(x, yb - 14 - h * .95, 30 + Math.sin(tt * 4) * 4, '#ffe9a0', .6); g.restore(); estrela(x, yb - 14 - h * .95, 9 + Math.sin(tt * 4), '#ffe27a');
}
function finLeoChama(b, b0){
  const k = b - b0, tt = b * BT;
  /* a sala de Trivi de noite, cálida */
  const gw = g.createLinearGradient(0, 0, 0, H); gw.addColorStop(0, '#3a2430'); gw.addColorStop(1, '#5a3a34'); g.fillStyle = gw; g.fillRect(-20, -20, W + 40, H + 40);
  for (let x = 0; x < W; x += 16) { g.fillStyle = 'rgba(255,220,180,.04)'; g.fillRect(x, 0, 7, 200); }
  g.fillStyle = '#6a4228'; g.fillRect(0, 200, W, 70); g.fillStyle = 'rgba(0,0,0,.2)'; for (let x = 0; x < W; x += 34) g.fillRect(x, 200, 1, 70);
  /* a porta do balcón (á dereita): ábrese e entra a luz da lúa */
  const dx = 300, dw = 150, op = eo((k - 6.5) / 1);
  const gv = g.createLinearGradient(0, 30, 0, 200); gv.addColorStop(0, '#0a1240'); gv.addColorStop(1, '#2a3a8a'); g.fillStyle = gv; g.fillRect(dx, 30, dw, 172);
  g.save(); g.beginPath(); g.rect(dx, 30, dw, 172); g.clip(); for (let i = 0; i < 30; i++){ g.fillStyle = `rgba(255,255,240,${.3 + .6 * Math.abs(Math.sin(tt * 2 + i))})`; g.fillRect(dx + rnd(i) * dw, 30 + rnd(i * 3) * 110, 1, 1); } luaMaxica(dx + dw * .7, 74, 16, tt); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; if (op > 0){ const gl = g.createLinearGradient(dx, 0, dx - 220, 0); gl.addColorStop(0, rgba('#9ab4ff', .35 * op)); gl.addColorStop(1, 'rgba(154,180,255,0)'); g.fillStyle = gl; g.beginPath(); g.moveTo(dx, 30); g.lineTo(dx + dw, 30); g.lineTo(dx + dw, 202); g.lineTo(dx - 220, 270); g.lineTo(dx - 60, 270); g.fill(); } g.restore();
  for (const sd of [0, 1]){ const hw = dw / 2, x0 = dx + sd * hw, ang = op * 1.2, w2 = hw * Math.cos(ang); g.fillStyle = 'rgba(200,220,255,.18)'; g.strokeStyle = '#f0e6d4'; g.lineWidth = 5;
    const xa = sd ? dx + dw : dx, xb = sd ? dx + dw - w2 : dx + w2; g.beginPath(); g.moveTo(xa, 30); g.lineTo(xb, 30 - op * 10); g.lineTo(xb, 202 + op * 10); g.lineTo(xa, 202); g.closePath(); g.fill(); g.stroke(); }
  g.strokeStyle = '#e8dcc8'; g.lineWidth = 6; g.strokeRect(dx - 3, 27, dw + 6, 178);
  if (op > 0) maxia(tt, 20, 31, 40, 230, ['#cfe0ff', '#ffffff', '#ffe9a0']);
  /* a árbore e os agasallos */
  arboreSala(80, 210, 170, tt);
  for (let i = 0; i < 7; i++){ const x = 36 + i * 18, y = 214 - (i % 2) * 6, c1 = ['#c8302a', '#2a5ab8', '#e8c050', '#2a7a3a', '#8a3a9a', '#f4f0e8', '#e86a8a'][i]; g.fillStyle = c1; g.fillRect(x - 8, y - 12, 16, 12); g.fillStyle = '#ffd23a'; g.fillRect(x - 1, y - 12, 2, 12); g.fillRect(x - 8, y - 7, 16, 2); }
  /* «tilín, tilín…» que entra pola porta */
  if (k > 2.6 && k < 7){ const a = Math.sin(clamp((k - 2.6) / 4.4) * PI), t1 = texto('tilín, tilín…', 15, {fill: ['#fff4c0', '#ffd23a'], l1: 2, c1: '#14204a'}); g.globalAlpha = a; pon(t1, dx + dw - t1.lw - 4 + Math.sin(tt * 6) * 3, 36); g.globalAlpha = 1;
    for (let i = 0; i < 6; i++) estrela(dx + 30 + rnd(i) * 110, 60 + rnd(i * 3) * 120, 3 * a, '#fff4c0', a * Math.abs(Math.sin(tt * 5 + i))); }
  /* Leo, co pixama de reno */
  const lx = lerp(200, 300, eio((k - 4.4) / 1.8)), ly = 150 + Math.abs(Math.sin(tt * 8)) * (k > 4.4 && k < 6.2 ? -5 : -1), xr = k < 2.8 ? 'alegre' : k < 8.4 ? 'sorpresa' : 'risa', sc = 1.5;
  const im = bustoNadal('leo', {expr: xr, abre: k > 2.8 && k < 8.4 ? 1.15 : 1, mira: k < 2.8 ? -1 : k < 8.4 ? 1 : 0, miraY: k > 2.8 && k < 8.4 ? -1.4 : 0});
  pbCorpo(im, lx, ly, sc, H + 10);
  { const T2 = NPR.T[idN('leo')]; brazo(lx - 41 * sc, ly + 58 * sc, -(PI - .2), .1, 30, sc, T2.top, NPR.T.leo.skin, 0, true); if (k <= 8.4) brazo(lx + 41 * sc, ly + 58 * sc, PI - .2, -.1, 30, sc, T2.top, NPR.T.leo.skin, 0, false); }
  if (k > 8.4){ const T2 = NPR.T[idN('leo')], w = Math.sin(tt * 10) * .45; brazo(lx + 43 * sc, ly + 56 * sc, .9, -.75 + w * .4, 32, sc, T2.top, NPR.T.leo.skin, w);
    const ua = eback((k - 8.6) / .4), t2 = texto('Vinde! Vinde!', 34, {fill: ['#ffffff', '#ffe9b0'], l1: 3, c1: '#7a1010', l2: 2, c2: '#140a20'}); if (ua > 0){ g.save(); g.translate(150, 60); g.rotate(-.06 + Math.sin(tt * 9) * .03); g.scale(ua, ua); pon(t2, -t2.lw / 2, -t2.lh / 2); g.restore(); } }
  difusion(.25);
}
/* F5 · peche de película: voo de noite sobre Cambados e o ceo escribe «Bo Nadal, familia!» (94–112) */
const CAMF = [];
function finCambados(b, b0){
  const k = b - b0, tt = b * BT, tv = CAMB.trivi;
  if (!CAMF.length) CAMF.push({b: 0, x: tv[0] + 4, y: 5, z: tv[2] - 26, yaw: .05, pitch: .14, roll: 0, f: 250}, {b: 6, x: tv[0] + 2, y: 14, z: tv[2] - 52, yaw: .02, pitch: .2, roll: .02, f: 250}, {b: 12, x: tv[0] - 4, y: 30, z: tv[2] - 96, yaw: -.03, pitch: .26, roll: 0, f: 245}, {b: 18, x: tv[0] - 6, y: 40, z: tv[2] - 120, yaw: -.04, pitch: .28, roll: 0, f: 240});
  const cam = camKeys(CAMF, k), T = camara(cam);
  const hz = proxecta(T([cam.x + Math.sin(cam.yaw) * 1e5, 0, cam.z + Math.cos(cam.yaw) * 1e5]), cam.f)[1];
  g.drawImage(ceoFn(), -40, hz - 290, 560, 300); g.fillStyle = '#03051a'; g.fillRect(-20, -20, W + 40, hz - 288);
  for (let i = 0; i < 90; i++){ const y = rnd(i * 2.9) * (hz - 10); g.fillStyle = `rgba(255,255,240,${.25 + .6 * Math.abs(Math.sin(tt * 1.4 + i))})`; g.fillRect(rnd(i * 1.7) * W, y, .9, .9); }
  luaMaxica(380, Math.max(40, hz - 120), 22, tt);
  const gm = g.createLinearGradient(0, hz, 0, H); gm.addColorStop(0, '#2a3470'); gm.addColorStop(1, '#070a26'); g.fillStyle = gm; g.fillRect(-20, hz, W + 40, H);
  const luces = pinta3d(cam, CAMB.P, '#141c4a', 30, 360);
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#4a5498'; g.fillRect(-20, -20, W + 40, H + 40); g.restore();
  brilloLuces(luces, 1.6);
  g.save(); g.globalCompositeOperation = 'lighter'; for (const [x, y, r] of luces){ if (rnd(x * .37 + y) > .7){ const c = ['#ff5a4a', '#ffd23a', '#5ab8ff', '#7aff8a'][Math.floor(rnd(x + y * 3) * 4)], a = .4 + .6 * Math.max(0, Math.sin(tt * 3 + x)); brillo(x, y, Math.min(8, r * 1.2), c, .45 * a); } }
  const tp = T(tv); if (tp[2] > .5){ const p = proxecta(tp, cam.f); brillo(p[0], p[1] - 4, 40, '#ffc870', .45); } g.restore();
  /* o trineo cruza o ceo e o rastro escribe «Bo Nadal, familia!» */
  const Tx = texto('Bo Nadal, familia!', 40, {fill: ['#fffbe0', '#ffe27a', '#ffb02a'], l1: 3, c1: '#4a1a08', l2: 2, c2: '#140a20'}), u = clamp((k - 4) / 6), x0 = W / 2 - Tx.lw / 2, y0 = 44;
  g.save(); g.beginPath(); g.rect(x0 - 10, 0, (Tx.lw + 20) * u, H); g.clip(); pon(Tx, x0, y0); g.restore();
  if (u > 0 && u < 1){ const px = x0 + Tx.lw * u, py = y0 + Tx.lh * .5 + Math.sin(u * 30) * 8; for (let i = 5; i >= 0; i--) trineo(px + 26 - i * 4, py - 6, .8, i ? .1 : .85); g.save(); g.globalCompositeOperation = 'lighter'; brillo(px, py, 26, '#fff0b0', .7); g.restore(); estrela(px, py, 8, '#ffffff'); }
  if (u >= 1) for (let i = 0; i < 22; i++){ const a = Math.max(0, Math.sin(tt * 5 + i * 2)); estrela(x0 + rnd(i * 5) * Tx.lw, y0 + rnd(i * 9) * Tx.lh, 3 * a, '#ffffff', a); }
  if (k > 10.5) fogos(k - 10.5, 6, 13);
  const us = eo((k - 11) / .6); if (us > 0){ const t2 = texto('Noiteboa 2026', 16, {fill: ['#ffffff', '#cfe0ff'], l1: 2, c1: '#14204a'}); g.globalAlpha = us; pon(t2, W / 2 - t2.lw / 2, y0 + Tx.lh + 4); g.globalAlpha = 1; }
  maxia(tt, 24, 91, 0, H * .7);
  difusion(.3);
}
/* F5 · o ceo escribe «Bo Nadal, familia!» con escintilas e fogos (94–112) */
function fogos(k, n, seed = 0){
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let f = 0; f < n; f++){ const u = (k - f * .9) % 4.5 / 1.8; if (k - f * .9 < 0 || u < 0 || u > 1) continue; const cy0 = Math.floor((k - f * .9) / 4.5), cx = 40 + rnd(f * 3 + cy0 * 11 + seed) * 400, cy = 26 + rnd(f * 7 + cy0 * 5 + seed) * 70, col = ['#ffd23a', '#ff5a8a', '#7ac8ff', '#9aff8a', '#ffffff', '#ffa04a'][(f + cy0) % 6];
    if (u < .08) brillo(cx, cy, 50, col, .5);
    for (let i = 0; i < 34; i++){ const a = i / 34 * TAU, r = eo(u) * (48 + rnd(i + f) * 16); for (let tr = 0; tr < 3; tr++){ const rr = r * (1 - tr * .08), x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr + u * u * 24; g.fillStyle = rgba(tr ? col : '#ffffff', (1 - u) * (1 - tr * .3)); g.beginPath(); g.arc(x, y, 1.4 - tr * .3, 0, TAU); g.fill(); } } }
  g.restore();
}
function finBoNadal(b, b0){
  const k = b - b0, tt = b * BT;
  ceoNoite(tt, 410, 50, 22);
  if (k > 6) fogos(k - 6, 6, 3);
  const T = texto('Bo Nadal, familia!', 46, {fill: ['#fffbe0', '#ffe27a', '#ffb02a'], l1: 3, c1: '#4a1a08', l2: 2, c2: '#140a20'});
  const u = clamp((k - .5) / 6), x0 = W / 2 - T.lw / 2, y0 = 86 + Math.sin(tt * 2) * 2;
  g.save(); g.beginPath(); g.rect(x0 - 10, 0, (T.lw + 20) * u, H); g.clip(); pon(T, x0, y0); g.restore();
  if (u > 0 && u < 1){ const px = x0 + T.lw * u, py = y0 + T.lh * .5 + Math.sin(u * 30) * 10; g.save(); g.globalCompositeOperation = 'lighter'; brillo(px, py, 30, '#fff0b0', .8); g.restore(); estrela(px, py, 9, '#ffffff');
    for (let i = 0; i < 16; i++){ const v = (tt * 1.4 + rnd(i)) % 1; estrela(px - rnd(i * 3) * 60 * v, py + v * 60 + rnd(i) * 10, 2 * (1 - v), '#fff4c0', 1 - v); } }
  if (u >= 1){ for (let i = 0; i < 22; i++){ const xx = x0 + rnd(i * 5) * T.lw, a = Math.max(0, Math.sin(tt * 5 + i * 2)); estrela(xx, y0 + rnd(i * 9) * T.lh, 3 * a, '#ffffff', a); } }
  const us = eo((k - 7.5) / .6); if (us > 0){ const t2 = texto('Nadal 2026', 18, {fill: ['#ffffff', '#cfe0ff'], l1: 2, c1: '#14204a'}); g.globalAlpha = us; pon(t2, W / 2 - t2.lw / 2, 152 + (1 - us) * 8); g.globalAlpha = 1; }
  difusion(.3);
}
/* F6 · o logo entre fogos (112–124) */
function finLogo(b, b0){
  const k = b - b0, tt = b * BT;
  const gr = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * .7); gr.addColorStop(0, '#2a3a8a'); gr.addColorStop(1, '#06061e'); g.fillStyle = gr; g.fillRect(-20, -20, W + 40, H + 40);
  for (let i = 0; i < 70; i++){ g.fillStyle = `rgba(255,255,255,${.3 + .5 * Math.abs(Math.sin(b * 2 + i))})`; g.fillRect(rnd(i) * W, rnd(i * 3) * H, .8, .8); }
  fogos(k + 1, 6, 9);
  logo(b, b0 - 2.2, W / 2, 98, .9);
  const ue = eo((k - 2) / .5); if (ue > 0){ const t2 = texto('Grazas por xogar!', 22, {fill: ['#ffffff', '#ffe9b0'], l1: 2.4, c1: '#14204a'}); g.globalAlpha = ue; pon(t2, W / 2 - t2.lw / 2, 178 + (1 - ue) * 10); g.globalAlpha = 1; }
  difusion(.25);
}
/* F7 · créditos co marcador: fases 1–6, 7–12 e total (124–160) */
/* personaxe en 3D de corpo enteiro: o busto 3D, o tronco, pernas e zapatos con volume e un brazo que saúda */
function corpo3D(id, x, yChan, alto, tt, sauda){
  const T = NPR.T[id] || {}, sc = alto / 270, y = yChan - 205 * sc, cint = y + 122 * sc, nocello = yChan - 12 * sc;
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x, yChan, 46 * sc, 8 * sc, 0, 0, TAU); g.fill();
  /* pernas: pantalón con volume (sombra nos bordos e brillo no centro) */
  const B = T.baixo || '#3a3a48';
  for (const s2 of [-1, 1]){ const lx = x + s2 * 16 * sc, w = 31 * sc, gr = g.createLinearGradient(lx - w / 2, 0, lx + w / 2, 0); gr.addColorStop(0, esc(B, .35)); gr.addColorStop(.45, cla(B, .18)); gr.addColorStop(1, esc(B, .45));
    g.fillStyle = gr; g.beginPath(); g.moveTo(lx - w / 2 - s2 * 2 * sc, cint - 4 * sc); g.lineTo(lx + w / 2 - s2 * 2 * sc, cint - 4 * sc); g.lineTo(lx + w * .42, nocello); g.lineTo(lx - w * .42, nocello); g.closePath(); g.fill();
    g.strokeStyle = rgba('#000000', .15); g.lineWidth = 1.2 * sc; g.beginPath(); g.moveTo(lx + s2 * 2 * sc, cint + 30 * sc); g.lineTo(lx + s2 * 1 * sc, nocello - 4 * sc); g.stroke();
    /* zapato con brillo */
    const Z = T.zap || '#2a2420', gz = g.createRadialGradient(lx + s2 * 5 * sc - 3 * sc, nocello + 2 * sc, 1, lx + s2 * 5 * sc, nocello + 5 * sc, 18 * sc); gz.addColorStop(0, cla(Z, .35)); gz.addColorStop(1, esc(Z, .3));
    g.fillStyle = gz; g.beginPath(); g.ellipse(lx + s2 * 5 * sc, nocello + 5 * sc, 17 * sc, 8 * sc, 0, PI, 0); g.lineTo(lx + s2 * 5 * sc + 17 * sc, nocello + 9 * sc); g.lineTo(lx + s2 * 5 * sc - 17 * sc, nocello + 9 * sc); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(lx + s2 * 5 * sc - 4 * sc, nocello + 1.5 * sc, 6 * sc, 2 * sc, 0, 0, TAU); g.fill(); }
  /* tronco e cabeza (busto 3D) ata a cintura, cun cinto */
  pbCorpo(bustoE(id, {expr: 'risa'}), x, y, sc, cint + 2 * sc);
  g.fillStyle = esc(T.top || '#888', .3); g.beginPath(); g.roundRect(x - 34 * sc, cint - 4 * sc, 68 * sc, 6 * sc, 3 * sc); g.fill();
  /* o outro brazo, baixado ao longo do corpo (man dereita, á esquerda da pantalla) */
  { const bal = Math.sin(tt * 2.2) * .04; brazo(x - 41 * sc, y + 58 * sc, -(PI - .16) + bal, .1, 30, sc, T.top || '#888', T.skin || '#f0c4a0', 0, true); }
  /* brazo que saúda (man esquerda, á dereita da pantalla) */
  if (sauda){ const w = Math.sin(tt * 9) * .4; brazo(x + 42 * sc, y + 56 * sc, .85, -.75 + w * .4, 32, sc, T.top || '#888', T.skin || '#f0c4a0', w); }
  else brazo(x + 41 * sc, y + 58 * sc, PI - .16, -.1, 30, sc, T.top || '#888', T.skin || '#f0c4a0', 0, false);
}
/* F7 · créditos: fases 1–6, 7–12, colaboración especial e total coa foto da cea; tocar pasa á seguinte páxina */
const CR = {pag: 0, t0: 0, toque: false}, CR_INI = [0, 8, 16, 21.5, 27, 32.5], CR_DUR = [8, 8, 5.5, 5.5, 5.5, 99], CR_UL = 5;
function finCreditos(b, b0){
  const k = b - b0, tt = b * BT, D = dat();
  if (k < .05){ CR.pag = 0; CR.t0 = 0; CR.toque = false; }
  let tp = 0; for (let i = 0; i <= CR_UL; i++) if (k >= CR_INI[i]) tp = i;
  if (tp > CR.pag){ CR.pag = tp; CR.t0 = CR_INI[tp]; }
  if (CR.toque){ CR.toque = false; if (CR.pag < CR_UL){ CR.pag++; CR.t0 = k; } }
  const pax = CR.pag, kp = k - CR.t0;
  ceoNoite(tt, 430, 40, 16); g.fillStyle = 'rgba(8,6,24,.35)'; g.fillRect(0, 0, W, H);
  bokeh(14, 40, ['#ff5a5a', '#ffd23a', '#7ac8ff', '#9aff8a'], .25, tt, 4);
  const pa = eo(kp / .5) * (pax < CR_UL && kp < CR_DUR[pax] + 1 ? 1 - clamp((kp - CR_DUR[pax] + .6) / .6) : 1);
  g.save(); g.globalAlpha = pa; g.translate(0, (1 - eo(kp / .5)) * 14);
  g.fillStyle = 'rgba(12,8,30,.78)'; g.beginPath(); g.roundRect(30, 18, W - 60, H - 36, 10); g.fill(); g.strokeStyle = '#ffd23a'; g.lineWidth = 1.5; g.stroke();
  if (pax < 2){ const tit = texto(pax ? 'Probas 7 a 12' : 'Probas 1 a 6', 16, {fill: ['#ffd23a', '#ffb02a'], l1: 2, c1: '#14060a'}); pon(tit, W / 2 - tit.lw / 2, 22);
    D.fases.slice(pax * 6, pax * 6 + 6).forEach((F, i) => { const y = 54 + i * 32, u = eo((kp - .3 - i * .18) / .4); if (u <= 0) return; g.save(); g.globalAlpha = pa * u; g.translate((1 - u) * 30, 0);
      const c = COR_C[F.id] || '#888'; g.fillStyle = c; g.beginPath(); g.arc(56, y + 10, 11, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.stroke();
      const nn = texto(String(F.n), 12, {fill: ['#ffffff', '#ffffff'], l1: 1.6, c1: esc(c, .4)}); pon(nn, 56 - nn.lw / 2, y + 10 - nn.lh / 2);
      g.save(); g.beginPath(); g.rect(72, y - 4, 30, 30); g.clip(); pb(bustoNadal(F.id, {expr: 'alegre'}), 87, y + 18, .2); g.restore();
      const t1 = texto(F.titulo, 11, {fill: ['#ffffff', '#ffffff'], l1: 0, brillo: false, peso: 700}); pon(t1, 108, y - 3);
      const t2 = texto(F.nome + (F.xoga === false && F.por && F.por[0] ? ' · superada por ' + F.por[0] : ''), 9, {fill: ['#ffe9b0', '#ffe9b0'], l1: 0, brillo: false, peso: 600}); pon(t2, 108, y + 11);
      const t3 = texto(F.ok === false ? 'falta' : (F.ok ? '✓ ' : '') + F.p + ' pts', 12, {fill: ['#9aff9a', '#5ad06a'], l1: 1.4, c1: '#0a2a10'}); pon(t3, W - 44 - t3.lw, y + 2);
      g.restore(); }); }
  else if (pax <= 4){ /* unha diapositiva para cada colaboración, de corpo enteiro e saudando */
    const [id, cab, nm, rol, prop] = [['moncha', 'Coa colaboración especial de', 'Moncha', 'ao volante do seu coche negro', 'chaves'], ['patrucha', 'Coa inestimable axuda de', 'Patrucha', 'e o seu bolso sen fondo', 'bolso'], ['bisavo', 'Agradecemos tamén a presenza do', 'bisavó Guillermo', '', 'mochila']][pax - 2];
    const fx = 150, fy = 228, ent = eback(kp / .55), fr = kp > .4 ? Math.floor(tt * 7) % 2 : 0;
    /* foco de luz e chan de escenario */
    g.save(); g.globalCompositeOperation = 'lighter'; const gf = g.createLinearGradient(fx, 18, fx, fy); gf.addColorStop(0, 'rgba(255,240,190,.02)'); gf.addColorStop(1, 'rgba(255,240,190,.22)'); g.fillStyle = gf; g.beginPath(); g.moveTo(fx - 18, 18); g.lineTo(fx + 18, 18); g.lineTo(fx + 70, fy + 4); g.lineTo(fx - 70, fy + 4); g.fill(); brillo(fx, fy, 70, '#ffd860', .3); g.restore();
    g.fillStyle = 'rgba(255,220,140,.18)'; g.beginPath(); g.ellipse(fx, fy + 2, 62 * ent, 9 * ent, 0, 0, TAU); g.fill();
    /* a personaxe de corpo enteiro, que entra dando un chimpo e saúda coa man */
    { const salto = Math.abs(Math.sin(clamp(kp / .9) * PI)) * 10; g.save(); g.globalAlpha = pa * clamp(ent * 1.4); g.translate(0, (1 - ent) * 30 - salto); corpo3D(id, fx, fy, 205 * NPR.kh(id), tt, kp > .4); g.restore(); }
    for (let q = 0; q < 10; q++){ const an = q / 10 * TAU + tt * .8, r = 92 + Math.sin(tt * 3 + q) * 6; estrela(fx + Math.cos(an) * r * .75, 130 + Math.sin(an) * r, 2.5 + q % 3, '#fff4c0', pa * (.4 + .6 * Math.abs(Math.sin(tt * 4 + q)))); }
    /* os textos, un tras outro */
    const u1 = eo((kp - .5) / .4), u2 = eback((kp - .85) / .45), u3 = eo((kp - 1.4) / .4), tx = 342;
    const t1 = texto(cab, cab.length > 30 ? 12 : 13, {fill: ['#ffe9b0', '#ffe9b0'], l1: 0, brillo: false, peso: 700}), t2 = texto(nm, nm.length > 10 ? 26 : 40, {fill: ['#fff6b8', '#ffd23a', '#ff9a2a'], l1: 3, c1: '#4a1a08', l2: 2, c2: '#140a20'}), t3 = texto(rol, 12, {fill: ['#ffffff', '#ffffff'], l1: 0, brillo: false, peso: 600});
    if (u1 > 0){ g.globalAlpha = pa * u1; pon(t1, tx - t1.lw / 2, 78 + (1 - u1) * 6); }
    if (u2 > 0){ g.save(); g.globalAlpha = pa * clamp(u2); g.translate(tx, 122); g.scale(lerp(1.4, 1, clamp(u2)), lerp(1.4, 1, clamp(u2))); pon(t2, -t2.lw / 2, -t2.lh / 2); g.restore(); }
    if (u3 > 0 && rol){ g.globalAlpha = pa * u3; pon(t3, tx - t3.lw / 2, 154 + (1 - u3) * 6); }
    g.globalAlpha = pa; }
  else { const foto = window.NP && NP.foto11, cxT = foto ? W / 2 - 52 : W / 2;
    const tit = texto('O marcador da familia', 16, {fill: ['#ffd23a', '#ffb02a'], l1: 2, c1: '#14060a'}); pon(tit, cxT - tit.lw / 2, 24);
    ORDE_N.forEach((P, i) => { const u = eback((kp - .3 - i * .1) / .4); if (u <= 0) return; const x = (foto ? 50 : 62) + i * (foto ? 22.5 : 32), y = 100 + (i % 2) * 6; g.save(); g.translate(x, y); g.scale(u, u); pb(bustoNadal(P.id, {expr: 'risa'}), 0, Math.abs(Math.sin(tt * 6 + i)) * -3, foto ? .24 : .3); g.restore(); });
    const tot = Math.round(D.total * eio((kp - 1.2) / 3.5)), tt2 = texto(String(tot).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' pts', 32, {fill: ['#fff6b8', '#ffd23a', '#ff9a2a'], l1: 3, c1: '#4a1a08'});
    if (kp > 1.2){ pon(tt2, cxT - tt2.lw / 2, 140); const st = texto('entre todos, en doce probas', 11, {fill: ['#ffffff', '#ffffff'], l1: 0, brillo: false, peso: 700}); pon(st, cxT - st.lw / 2, 180); }
    if (foto){ const uf = eback((kp - 1.8) / .5); if (uf > 0){ g.save(); g.translate(W - 112, 118); g.rotate(.07); g.scale(uf, uf); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-48, -40, 100, 96); g.fillStyle = '#fbf8f0'; g.fillRect(-50, -44, 100, 96); g.drawImage(foto, -44, -38, 88, 70);
      const tf = texto('Nadal 2026 ❤', 9, {fill: ['#5a4a3a', '#5a4a3a'], l1: 0, brillo: false, peso: 700}); pon(tf, -tf.lw / 2, 34); g.fillStyle = '#c8302a'; g.beginPath(); g.arc(0, -40, 3, 0, TAU); g.fill(); g.restore(); } }
    const uf2 = eo((kp - 5) / .8); if (uf2 > 0){ const t4 = texto('Fin · Noiteboa 2026', 18, {fill: ['#ffffff', '#ffe9b0'], l1: 2.2, c1: '#7a1010'}); g.globalAlpha = pa * uf2; pon(t4, W / 2 - t4.lw / 2, 206); g.globalAlpha = pa; } }
  g.restore();
  if (pax < CR_UL && kp > 1.5){ const th = texto('toca para seguir ▸', 9, {fill: ['#ffffff', '#ffffff'], l1: 0, brillo: false, peso: 700}); g.globalAlpha = .45 + .25 * Math.sin(tt * 4); pon(th, W - 40 - th.lw, H - 34); g.globalAlpha = 1; }
  difusion(.15);
}
const SEG_F = [], IMP_F = [[10, 4], [23, 4], [36.5, 2], [54, 2], [66, 3], [78, 3], [94, 2], [112, 4]], FL_F = [[10, 1, .4], [12, .7, .3], [23, 1, .3], [30, .5, .3], [38.4, .5, .3], [44, .4, .4], [54, .6, .25], [58, .5, .2], [62, .5, .2], [66, .7, .3], [71.6, .5, .4], [78, .9, .3], [94, .6, .3], [112, 1, .4], [120, .5, .3]];
let FIN_F = 163;
{ const add = (b0, b1, f) => SEG_F.push({b0, b1, f});
  add(0, 12, fin1); add(12, 30, b => fin2(b, 12)); add(30, 44, b => finLeoChama(b, 30));
  add(44, 54, b => balcon(b, 44, 'mira')); add(54, 58, b => finCornos(b, 54)); add(58, 62, b => finManada(b, 58)); add(62, 66, b => finRendas(b, 62)); add(66, 78, b => finLoop(b, 66));
  add(78, 82, b => balcon(b, 78, 've')); add(82, 94, b => balcon(b, 82, 'saúda'));
  add(94, 112, b => finCambados(b, 94)); add(112, 120, b => finLogo(b, 112)); add(120, FIN_F, b => finCreditos(b, 120)); }
const GU = () => MODO === 'final' ? {SEG: SEG_F, IMPACTOS: IMP_F, FLASHES: FL_F, FIN: FIN_F} : {SEG, IMPACTOS, FLASHES, FIN};

function debuxa(b){
  g.setTransform(S, 0, 0, S, 0, 0); g.imageSmoothingEnabled = true; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  let sx = 0, sy = 0; const fr = Math.floor(b * BT * 30);
  const Gu = GU();
  let vt = 0; for (const [b0, a] of Gu.IMPACTOS){ if (b < b0 || b > b0 + 1) continue; const v = a * Math.exp(-(b - b0) * 7); vt += v; sx += (rnd(fr * 1.3 + b0) - .5) * 2 * v; sy += (rnd(fr * 2.7 + b0) - .5) * 2 * v; }
  /* o tremor amplía o plano só o xusto para non deixar bordos negros, e esa ampliación desaparece pouco a pouco co tremor (sen saltos) */
  const zt = 1 + Math.min(.035, vt / 220);
  g.save(); g.translate(W / 2 + sx, H / 2 + sy); g.scale(zt, zt); g.translate(-W / 2, -H / 2);
  const sg = Gu.SEG.find(s => b < s.b1) || Gu.SEG[Gu.SEG.length - 1]; sg.f(b);
  g.restore();
  g.setTransform(S, 0, 0, S, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  for (const [b0, a, d] of Gu.FLASHES){ if (b < b0 || b > b0 + d) continue; g.fillStyle = `rgba(255,255,255,${a * (1 - (b - b0) / d)})`; g.fillRect(0, 0, W, H); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = .55; g.drawImage(grade, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(vinheta, 0, 0);
}

/* ======================= MÚSICA (WebAudio, programada en anticipo) ======================= */
function crearSon(){
  let ac = preAc; preAc = null;
  if (!ac || ac.state === 'closed') try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e){ return null; }
  const mast = ac.createGain(); mast.gain.value = .55;
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; mast.connect(comp); comp.connect(ac.destination);
  const mus = ac.createGain(); mus.connect(mast);
  const del = ac.createDelay(1); del.delayTime.value = BT * .75; const fb = ac.createGain(); fb.gain.value = .3; const dw = ac.createGain(); dw.gain.value = .25;
  del.connect(fb); fb.connect(del); del.connect(dw); dw.connect(mus);
  const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const dist = ac.createWaveShaper(), cu = new Float32Array(2048); for (let i = 0; i < 2048; i++){ const x = i / 1024 - 1; cu[i] = (1 + 30) * x / (1 + 30 * Math.abs(x)); } dist.curve = cu;
  const gIn = ac.createGain(); gIn.gain.value = .5; const gLp = ac.createBiquadFilter(); gLp.type = 'lowpass'; gLp.frequency.value = 2800; const gOut = ac.createGain(); gOut.gain.value = .14;
  gIn.connect(dist); dist.connect(gLp); gLp.connect(gOut); gOut.connect(mus);
  const T0 = ac.currentTime + .15, at = b => T0 + b * BT;
  const env = (gn, t, a, v, d) => { gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(v, t + a); gn.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const osc = (type, f, t, d, v, dest = mus, a = .004, f2) => { const o = ac.createOscillator(), gn = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); env(gn, t, a, v, d); o.connect(gn); gn.connect(dest); o.start(t); o.stop(t + a + d + .05); };
  const ruido = (t, d, v, tipo, fq, q = 1, dest = mus, f2) => { const s = ac.createBufferSource(); s.buffer = nb; const fl = ac.createBiquadFilter(); fl.type = tipo; fl.frequency.setValueAtTime(fq, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d); fl.Q.value = q; const gn = ac.createGain(); env(gn, t, .003, v, d); s.connect(fl); fl.connect(gn); gn.connect(dest); s.start(t, Math.random()); s.stop(t + d + .05); };
  const NOTA = {E2: 82.41, G2: 98, A2: 110, B2: 123.47, C2: 65.41, D2: 73.42, D3: 146.83, G4: 392, A4: 440, B4: 493.88, D5: 587.33, E5: 659.25, Fs5: 739.99, G5: 783.99, A5: 880, B5: 987.77, E6: 1318.5, G6: 1568, B6: 1975.5};
  const ev = [], E = (b, f) => ev.push([b, f]);
  const kick = b => E(b, () => osc('sine', 150, at(b), .28, .9, mus, .002, 42));
  const caixa = b => E(b, () => { ruido(at(b), .16, .45, 'highpass', 1400); osc('triangle', 200, at(b), .08, .35, mus, .002, 120); });
  const hat = (b, ab) => E(b, () => ruido(at(b), ab ? .2 : .045, ab ? .14 : .09, 'highpass', 7500));
  const crash = (b, v = .35) => E(b, () => ruido(at(b), 1.8, v, 'highpass', 4500));
  const pow = (b, ac2, d, v = 1) => E(b, () => { for (const n of ac2) for (const m of [1, 2]){ const o = ac.createOscillator(), gn = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = NOTA[n] * m; o.detune.value = (m - 1.5) * 8; env(gn, at(b), .005, .35 * v, d * BT); o.connect(gn); gn.connect(gIn); o.start(at(b)); o.stop(at(b) + d * BT + .1); } });
  const baixo = (b, f, d) => E(b, () => { const o = ac.createOscillator(), gn = ac.createGain(), fl = ac.createBiquadFilter(); o.type = 'square'; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = 700; env(gn, at(b), .004, .22, d * BT); o.connect(fl); fl.connect(gn); gn.connect(mus); o.start(at(b)); o.stop(at(b) + d * BT + .05); });
  const lead = (b, n, d, v = .085) => E(b, () => { const o = ac.createOscillator(), gn = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(); o.type = 'square'; o.frequency.value = NOTA[n]; lfo.frequency.value = 6; lg.gain.value = 5; lfo.connect(lg); lg.connect(o.frequency);
    env(gn, at(b), .01, v, d * BT * .95); o.connect(gn); gn.connect(mus); gn.connect(del); o.start(at(b)); lfo.start(at(b)); o.stop(at(b) + d * BT + .05); lfo.stop(at(b) + d * BT + .05); });
  const golpe = (b, v = 1) => { kick(b); crash(b, .4 * v); E(b, () => osc('sine', 70, at(b), .9, .7 * v, mus, .002, 28)); };
  const zoar = (b, d, f1, f2, v = .25) => E(b, () => ruido(at(b), d * BT, v, 'bandpass', f1, 2, mast, f2));
  Object.assign(NOTA, {E4: 329.63, Fs4: 369.99, Gs4: 415.3, Cs5: 554.37, Ds5: 622.25, Gs5: 830.61, Cs6: 1108.73, Cs2: 69.3, Gs2: 103.83, E3: 164.81, Fs3: 185, Fs2: 92.5});
  const pad = (b, ns, d, v = .05) => E(b, () => { for (const n of ns) for (const dt of [-6, 6]){ const o = ac.createOscillator(), gn = ac.createGain(), fl = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = NOTA[n]; o.detune.value = dt; fl.type = 'lowpass'; fl.frequency.value = 900;
    gn.gain.setValueAtTime(.0001, at(b)); gn.gain.exponentialRampToValueAtTime(v, at(b) + .5); gn.gain.setValueAtTime(v, at(b) + d * BT - .3); gn.gain.exponentialRampToValueAtTime(.0001, at(b) + d * BT + .4); o.connect(fl); fl.connect(gn); gn.connect(mus); gn.connect(del); o.start(at(b)); o.stop(at(b) + d * BT + .5); } });
  const campa = (b, n, v = .07) => E(b, () => { osc('sine', NOTA[n] * 2, at(b), 1.4, v, mast, .002); osc('sine', NOTA[n] * 5.04, at(b), .5, v * .3, mast, .002); });
  const cascabel = (b, v = .07) => E(b, () => { for (let q = 0; q < 3; q++) osc('sine', [2637, 3136, 3520, 2794][q + Math.floor(Math.random() * 2)] * (1 + Math.random() * .01), at(b) + q * .012, .25, v, mast); ruido(at(b), .05, v, 'highpass', 8000, 1, mast); });
  const CH = [['E2', 'B2'], ['Cs2', 'Gs2'], ['A2', 'E3'], ['B2', 'Fs3']], PADS = [['E4', 'Gs4', 'B4'], ['E4', 'Gs4', 'Cs5'], ['E4', 'A4', 'Cs5'], ['Ds5', 'Fs4', 'B4']];
  if (MODO === 'final'){
  /* melodía propia, en Mi maior: [nota, tempos] */
  const MEL = [['B4', 1], ['E5', 1], ['Gs5', 1.5], ['Fs5', .5], ['E5', 1], ['Cs5', 1], ['B4', 2], ['A4', 1], ['Cs5', 1], ['E5', 1.5], ['Ds5', .5], ['E5', 1], ['Fs5', 1], ['B4', 2],
    ['Gs5', 1], ['B5', 1], ['A5', 1.5], ['Gs5', .5], ['Fs5', 1], ['E5', 1], ['Cs5', 2], ['A4', 1], ['Cs5', .5], ['E5', .5], ['Fs5', 1], ['Gs5', 1], ['E5', 4]];
  const melodia = (b0, v = .07) => { let b = b0; for (const [n, d] of MEL){ lead(b, n, d * .95, v); b += d; } return b; };
  const groove = (b0, b1, forte) => { for (let b = b0; b < b1; b += .5){ const bar = Math.floor((b - b0) / 4), bb = (b - b0) % 4, ch = CH[bar % 4];
      if (forte || bb % 1 === 0) hat(b); if (bb === 0 || (forte && bb === 2.5)) kick(b); if (forte && (bb === 1 || bb === 3)) caixa(b); if (!forte && bb === 2) kick(b);
      baixo(b, NOTA[ch[0]] * (b % 1 ? 2 : 1), .45); if (bb === 0) pad(b, PADS[bar % 4], 4, forte ? .03 : .045); } };
  /* F1: tic-tac e o reloxo que chega ás 00:00 */
  for (let b = 0; b < 10; b++) E(b, () => { osc('sine', b % 2 ? 1500 : 2100, at(b), .04, .22); ruido(at(b), .03, .16, 'bandpass', 3000, 4); });
  pad(0, ['E4', 'B4'], 10, .035); zoar(7, 3, 400, 6000, .2);
  golpe(10, 1.1); pow(10, ['E2', 'B2'], 2, 1);
  for (let i = 0; i < 12; i++) campa(10 + i * .25, ['E5', 'Gs5', 'B5', 'E5'][i % 4], .06);
  /* F2: as doce probas */
  groove(12, 23, false); melodia(13, .06);
  for (let i = 0; i < 12; i++) E(12.8 + i * .8 + .45, () => osc('triangle', 900 + i * 60, at(12.8 + i * .8 + .45), .12, .1, mast, .002, 1800));
  golpe(23, 1.2); pow(23, ['E2', 'B2'], 2, 1.3); crash(23, .4); groove(24, 30, true); lead(24, 'B5', 2); lead(26, 'Gs5', 2); lead(28, 'A5', 2);
  /* F3: Leo oe os cascabeis e chama a todos */
  pad(30, ['E4', 'Gs4', 'B4'], 14, .04); for (let b = 30; b < 32.6; b += 1) campa(b, ['E5', 'Gs5', 'B5'][b % 3], .03);
  for (let i = 0; i < 22; i++) cascabel(32.6 + i * .2, .03 + i * .002);
  zoar(35.5, 1.5, 300, 3000, .15); E(36.5, () => { ruido(at(36.5), .8, .2, 'highpass', 3000, 1, mast, 9000); }); golpe(36.5, .6);
  golpe(38.4, .9); crash(38.4, .3); lead(38.4, 'E5', .5); lead(38.9, 'Gs5', .5); lead(39.4, 'B5', 1.5); groove(40, 44, false);
  /* F4: o balcón, os planos do trineo (cornamenta, manada, rendas), a reviravolta e o saúdo */
  for (let b = 44; b < 54; b += 4) pad(b, PADS[((b - 44) / 4) % 4], 4, .045);
  for (let b = 44; b < 54; b += .5) if ((b * 2) % 3 === 0) campa(b, ['B4', 'E5', 'Gs5', 'B5'][Math.floor(b * 2) % 4], .035);
  zoar(52.5, 1.5, 300, 4000, .18);
  for (let b = 54; b < 78; b++){ cascabel(b, .05); cascabel(b + .33, .028); cascabel(b + .66, .038); }
  golpe(54, .8); groove(54, 66, true); lead(54, 'B5', .5); lead(54.5, 'Gs5', .5); lead(55, 'E5', 1); lead(56, 'Fs5', .5); lead(56.5, 'Gs5', .5); lead(57, 'B5', 1);
  pow(58, ['A2', 'E3'], 2, .9); lead(58, 'Cs6', 1); lead(59, 'B5', .5); lead(59.5, 'A5', .5); lead(60, 'Gs5', 1); lead(61, 'B5', 1);
  for (const b of [62.5, 63.6, 64.7]) E(b, () => { ruido(at(b), .25, .2, 'bandpass', 1200, 2, mast, 300); osc('sine', 90, at(b), .2, .3, mus, .002, 50); });
  lead(62, 'Cs6', .5); lead(62.5, 'B5', .5); lead(63, 'Gs5', 1); lead(64, 'A5', .5); lead(64.5, 'B5', .5); lead(65, 'E6', 1);
  golpe(66, 1.2); crash(66, .4); pad(66, ['E4', 'Gs4', 'B4', 'E5'], 12, .04); groove(66, 78, false);
  for (let i = 0; i < 32; i++){ const b = 66.5 + i * .25; E(b, () => osc('sine', NOTA[['E5', 'Gs5', 'B5', 'E5', 'Fs5', 'A5', 'Cs6', 'B5'][i % 8]] * (i > 15 ? 2 : 1), at(b), .5, .045, mast)); }
  for (let i = 0; i < 12; i++) campa(71 + i * .25, ['E5', 'Gs5', 'B5', 'E5'][i % 4], .05);
  /* «Jo, jo, jo!»: en vez dunha voz sintetizada, cascabeis e un acorde coma un coro */
  const coro = (b, ns, d, v = .05) => E(b, () => { for (const n of ns) for (const fq of [700, 1150]){ const o = ac.createOscillator(), gn = ac.createGain(), fl = ac.createBiquadFilter(), lfo = ac.createOscillator(), lg = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = NOTA[n]; lfo.frequency.value = 5; lg.gain.value = 3; lfo.connect(lg); lg.connect(o.frequency); fl.type = 'bandpass'; fl.frequency.value = fq; fl.Q.value = 4;
      gn.gain.setValueAtTime(.0001, at(b)); gn.gain.exponentialRampToValueAtTime(v, at(b) + .35); gn.gain.setValueAtTime(v, at(b) + d * BT - .3); gn.gain.exponentialRampToValueAtTime(.0001, at(b) + d * BT + .6); o.connect(fl); fl.connect(gn); gn.connect(mast); gn.connect(del); o.start(at(b)); lfo.start(at(b)); o.stop(at(b) + d * BT + .7); lfo.stop(at(b) + d * BT + .7); } });
  coro(75.4, ['E4', 'Gs4', 'B4'], 3, .05); for (let i = 0; i < 9; i++) cascabel(75.4 + i * .12, .06);
  golpe(78, 1); crash(78, .4); coro(78, ['E4', 'A4', 'Cs5'], 3.5, .035);
  groove(82, 94, true); melodia(82, .075);
  /* F5–F6: voo sobre Cambados, «Bo Nadal», fogos e logo */
  coro(94, ['E4', 'Gs4', 'B4'], 8, .03); pad(94, ['E4', 'Gs4', 'B4', 'E5'], 18, .025);
  for (let i = 0; i < 24; i++) E(98 + i * .25, () => osc('sine', [1318.5, 1568, 1975.5, 2637, 1661.2, 1975.5][i % 6], at(98 + i * .25), .3, .05, mast));
  for (let i = 0; i < 9; i++){ const b = 104.5 + i * .8 + Math.random() * .3; E(b, () => { ruido(at(b), .9, .22, 'lowpass', 900, 1, mast, 120); ruido(at(b) + .05, .5, .08, 'highpass', 6000, 1, mast); }); }
  golpe(112, 1.3); pow(112, ['E2', 'B2'], 4, 1.2); crash(112, .45); lead(112, 'E5', 4); lead(112, 'B5', 4);
  for (let i = 0; i < 12; i++) campa(113 + i * .5, ['E5', 'Gs5', 'B5', 'Gs5'][i % 4], .05);
  groove(116, 120, true);
  /* F7: créditos, máis tranquilo, e acorde final co «Fin» */
  groove(120, 152, false); melodia(121, .06); for (const b of [136, 141.5, 147]){ for (let i = 0; i < 6; i++) campa(b + .3 + i * .15, ['E5', 'Gs5', 'B5', 'E6', 'B5', 'Gs5'][i], .04); }
  golpe(152.5, .9); coro(152.5, ['E4', 'Gs4', 'B4'], 8, .04); lead(152.5, 'E5', 8, .06); baixo(152.5, NOTA.E2, 8);
  for (let i = 0; i < 8; i++) campa(153 + i * .5, ['B5', 'Gs5', 'E5', 'B4'][i % 4], .04);
  mus.gain.setValueAtTime(1, at(157)); mus.gain.linearRampToValueAtTime(.0001, at(FIN_F));
  } else {
  /* prólogo */
  for (let b = 0; b < 8; b++) E(b, () => { osc('sine', b % 2 ? 1500 : 2100, at(b), .04, .25); ruido(at(b), .03, .2, 'bandpass', 3000, 4); });
  E(0, () => { const o = ac.createOscillator(), gn = ac.createGain(), fl = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 41.2; fl.type = 'lowpass'; fl.frequency.setValueAtTime(120, at(0)); fl.frequency.exponentialRampToValueAtTime(1400, at(8));
    gn.gain.setValueAtTime(.0001, at(0)); gn.gain.exponentialRampToValueAtTime(.25, at(7.9)); gn.gain.exponentialRampToValueAtTime(.0001, at(8.2)); o.connect(fl); fl.connect(gn); gn.connect(mus); o.start(at(0)); o.stop(at(8.3)); });
  zoar(5, 3, 400, 6000, .22);
  golpe(8);
  /* a música baixa mentres se le a mensaxe */
  mus.gain.setValueAtTime(1, at(14)); mus.gain.linearRampToValueAtTime(.42, at(14.8)); mus.gain.setValueAtTime(.42, at(29.5)); mus.gain.linearRampToValueAtTime(1, at(31));
  for (let b = 14.6; b < 20.4; b += .25) E(b, () => { ruido(at(b), .018, .22, 'highpass', 2500 + Math.random() * 2500, 1, mast); osc('sine', 1800 + Math.random() * 900, at(b), .02, .04, mast); });
  E(20.6, () => { osc('sine', 900, at(20.6), .12, .3, mast, .002, 1800); osc('sine', 1400, at(20.75), .1, .2, mast, .002, 2400); });
  zoar(28.5, 3, 500, 5000);
  /* Cambados e logo */
  golpe(31, .6);
  for (let i = 0; i < 11; i++){ const b = 33 + i * .17 + .45; E(b, () => osc('triangle', 1400 - i * 60, at(b), .12, .12, mast, .002, 500)); }
  zoar(35, 1.5, 300, 4000);
  golpe(36.5, 1.2);
  for (let i = 0; i < 10; i++){ const b = 36.5 + .55 + i * .09 + .24; E(b, () => { osc('sine', 200, at(b), .1, .5, mus, .002, 60); ruido(at(b), .05, .2, 'highpass', 3000, 1, mast); }); }
  for (let i = 0; i < 12; i++){ const b = 39.2 + i * .07; E(b, () => osc('sine', [1318.5, 1568, 1975.5, 2637][i % 4], at(b), .25, .06, mast)); }
  /* familia: golpe ao entrar cada escena e acorde na cartela */
  for (const P of FAMI){ golpe(P.b0, .7); zoar(P.bc - .5, .5, 600, 4000); pow(P.bc, ['E2', 'B2'], 1.5, 1.3); crash(P.bc, .25);
    if (P.son === 'radar') E(P.b0 + 2, () => { ruido(at(P.b0 + 2), .05, .4, 'highpass', 3000, 1, mast); osc('square', 2400, at(P.b0 + 2), .06, .08, mast); });
    if (P.son === 'ninja'){ zoar(P.b0 + 2.6, 2, 1800, 400, .2); E(P.b0 + 4, () => { osc('square', 2637, at(P.b0 + 4), .5, .07, mast); osc('square', 3951, at(P.b0 + 4.05), .45, .05, mast); ruido(at(P.b0 + 4), .5, .25, 'highpass', 5000, 1, mast); }); E(P.b0 + 5.2, () => ruido(at(P.b0 + 5.2), .3, .2, 'lowpass', 900, 1, mast)); } }
  /* groove */
  const acordes = [['E2', 'B2'], ['C2', 'G2'], ['G2', 'D3'], ['D2', 'A2']];
  const mA = ['E5', 0, 'G5', 0, 'A5', 'B5', 0, 'A5', 'G5', 0, 'E5', 0, 'D5', 'E5', 0, 0, 'D5', 0, 'B4', 0, 'D5', 'E5', 0, 'G5', 'Fs5', 0, 0, 'E5', 'Fs5', 0, 'A5', 0];
  const mB = ['B4', 0, 'D5', 0, 'E5', 'G5', 0, 'E5', 'D5', 0, 'B4', 0, 'A4', 'B4', 0, 0, 'G4', 0, 'B4', 0, 'D5', 'E5', 0, 'D5', 'Fs5', 0, 0, 'E5', 'D5', 0, 'B4', 0];
  const cala = b => (b >= 35.5 && b < 36.5) || b >= B_GAN;
  for (let b = 8; b < B_GAN; b += .5){
    if (cala(b)) continue;
    const bar = Math.floor((b - 8) / 4), bb = (b - 8) % 4, ch = acordes[bar % 4], carr = b >= B_CARR;
    hat(b, bb === 3.5); if (carr) hat(b + .25);
    if (bb === 0 || bb === 2 || bb === 2.5) kick(b);
    if (bb === 1 || bb === 3) caixa(b);
    if (carr && bb === 0) crash(b, .2);
    baixo(b, NOTA[ch[0]] * (b % 1 ? 2 : 1), .45);
    if (b >= 12) pow(b, ch, .42, bb === 0 ? 1.2 : .7);
    if (b >= 16){ const fr = Math.floor((b - 16) / 16) % 2 ? mB : mA, n = fr[Math.round((b - 16) * 2) % 32]; if (n) lead(b, n, .5); }
  }
  /* gancho: silencio, cascabeis, golpes e acorde final */
  for (let i = 0; i < 18; i++){ const b = B_GAN + 3 + i * .18; E(b, () => { osc('sine', [2637, 3136, 3520, 2794][i % 4] * (1 + Math.random() * .01), at(b), .35, .05, mast); ruido(at(b), .06, .06, 'highpass', 8000, 1, mast); }); }
  /* o motivo da sorpresa final, en campás, mentres Leo mira o ceo */
  { let bm = B_GAN + 1; for (const [n, d] of [['B4', 1], ['E5', 1], ['Gs5', 1.5], ['Fs5', .5], ['E5', 1], ['Cs5', 1], ['B4', 2]]){ campa(bm, n, .06); bm += d * .9; } pad(B_GAN, ['E4', 'Gs4', 'B4'], 9, .03); }
  golpe(B_GAN + 9, 1.2); pow(B_GAN + 9, ['E2', 'B2'], 2, 1.2); golpe(B_GAN + 9.7, .8);
  golpe(B_GAN + 15, 1.2); pow(B_GAN + 15, ['E2', 'B2'], 5, 1.3); lead(B_GAN + 15, 'E5', 4); lead(B_GAN + 15, 'B4', 4);
  for (let i = 0; i < 6; i++) E(B_GAN + 15.4 + i * .5, () => ruido(at(B_GAN + 15.4 + i * .5), .6, .15, 'bandpass', 1500, 1, mast, 200));
  /* adianto da sorpresa: escintilas, o candado que se abre e acorde */
  for (let i = 0; i < 16; i++) campa(B_GAN + 20 + i * .14, ['E5', 'Gs5', 'B5', 'E5'][i % 4], .045);
  E(B_GAN + 22.4, () => { osc('square', 1800, at(B_GAN + 22.4), .04, .12, mast, .001, 900); ruido(at(B_GAN + 22.4), .05, .2, 'highpass', 4000, 1, mast); });
  golpe(B_GAN + 22.4, .7); pad(B_GAN + 22.4, ['E4', 'Gs4', 'B4', 'E5'], 3, .05); for (let i = 0; i < 6; i++) cascabel(B_GAN + 22.5 + i * .18, .05);
  }
  ev.sort((a, b) => a[0] - b[0]);
  let i = 0;
  const prog = bAgora => { while (i < ev.length && ev[i][0] < bAgora + 3){ try { ev[i][1](); } catch (e){} i++; } };
  prog(0);
  return {ac, T0, mast, prog};
}

/* ======================= CONTROL ======================= */
function reloxoB(){ if (son && son.ac.state === 'running') return (son.ac.currentTime - son.T0) / BT; return (performance.now() - t0) / 1000 / BT; }
function bucle(){
  const b = Math.max(0, reloxoB());
  if (son) son.prog(b);
  const FINg = GU().FIN;
  debuxa(Math.min(b, FINg)); compon();
  if (b >= FINg - 1.5) ov.querySelector('.intro-fin').hidden = false;
  if (b < FINg + 2) raf = requestAnimationFrame(bucle);
}
function comezar(){
  cancelAnimationFrame(raf);
  if (son){ try { son.ac.close(); } catch (e){} son = null; }
  ov.querySelector('.intro-fin').hidden = true; ov.querySelector('.intro-tocar').hidden = true;
  son = crearSon(); t0 = performance.now() + 150;
  if (son && ov.dataset.mudo === '1') son.mast.gain.value = 0;
  if (son && son.ac.state !== 'running'){ son.ac.resume().catch(() => {}); }
  bucle();
}
/* pantalla completa en horizontal: o lenzo visible ensánchase ata a proporción da pantalla (ata 2:1) e cobre o que falte;
   a escena debúxase no seu marco de 480×270 e as marxes énchense coa propia escena estirada e desenfocada */
function axusta(){
  if (!pant) return; const a = innerWidth / innerHeight, horiz = a > W / H + .01;
  const WC = horiz ? Math.min(Math.round(H * a / 2) * 2, 600) : W;
  if (pant.width !== WC * S){ pant.width = WC * S; pant.height = H * S; compon(); }
  const r = horiz ? Math.max(innerWidth / WC, innerHeight / H) : Math.min(innerWidth / W, innerHeight / H);
  pant.style.width = Math.ceil(WC * r) + 'px'; pant.style.height = Math.ceil(H * r) + 'px';
}
function compon(){
  if (!pant || !cv) return; const x = pant.getContext('2d'), ox = (pant.width - cv.width) / 2;
  if (ox > 0){ const tira = 18 * S;
    x.save(); x.filter = `blur(${5 * S}px) brightness(.7)`;
    x.drawImage(cv, 0, 0, tira, cv.height, -6 * S, -6 * S, ox + 12 * S, pant.height + 12 * S);
    x.drawImage(cv, cv.width - tira, 0, tira, cv.height, pant.width - ox - 6 * S, -6 * S, ox + 12 * S, pant.height + 12 * S);
    x.restore(); }
  x.drawImage(cv, ox, 0);
  if (ox > 0) for (const [x0, d] of [[ox, 1], [ox + cv.width, -1]]){ const gr = x.createLinearGradient(x0 - d * 2 * S, 0, x0 + d * 10 * S, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    const gs = x.createLinearGradient(x0 - d * ox, 0, x0, 0); gs.addColorStop(0, 'rgba(6,4,14,.45)'); gs.addColorStop(1, 'rgba(6,4,14,0)'); x.fillStyle = gs; x.fillRect(Math.min(x0 - d * ox, x0), 0, ox, pant.height); }
}
NPI.aberta = () => !!ov;
NPI.prearmar = () => { try { if (!preAc) preAc = new (window.AudioContext || window.webkitAudioContext)(); preAc.resume().catch(() => {}); } catch (e){} };
NPI.pechar = (desdeRuta) => {
  cancelAnimationFrame(raf); if (son){ try { son.ac.close(); } catch (e){} son = null; }
  if (document.fullscreenElement){ try { document.exitFullscreen().catch(() => {}); } catch (e){} }
  removeEventListener('resize', axusta); removeEventListener('keydown', tecla);
  if (ov) ov.remove(); ov = null; cv = null; pant = null; g = null;
  const f = aoPechar; aoPechar = null; if (f && !desdeRuta) f();
};
function tecla(e){ if (e.key === 'Escape') NPI.pechar(); }
NPI.abrir = async (pechar, modo = 'intro', datos = null) => {
  if (ov) NPI.pechar(true);
  aoPechar = pechar; MODO = modo === 'final' ? 'final' : 'intro'; DAT = datos;
  ov = document.createElement('div'); ov.className = 'intro-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', MODO === 'final' ? 'Sorpresa final' : 'Introdución animada');
  ov.innerHTML = `<canvas width="${W * S}" height="${H * S}"></canvas>
    <button class="intro-saltar" type="button">Saltar ▸▸</button>
    <button class="intro-son" type="button" aria-label="Silenciar">🔊</button>
    <button class="intro-tocar boton" type="button" hidden>${MODO === 'final' ? '▶ Ver a sorpresa' : '▶ Ver a intro'}</button>
    <div class="intro-xira" aria-hidden="true"><span>📱↻</span> Xira o móbil para vela mellor</div>
    <div class="intro-fin" hidden><button class="boton" type="button" data-a="outra">↺ Ver de novo</button><button class="boton sec" type="button" data-a="pechar">Pechar</button></div>`;
  document.body.appendChild(ov);
  pant = ov.querySelector('canvas'); cv = lenzo(W * S, H * S); g = cv.getContext('2d'); axusta();
  addEventListener('resize', axusta); addEventListener('keydown', tecla);
  ov.querySelector('.intro-saltar').onclick = () => NPI.pechar();
  ov.querySelector('[data-a=pechar]').onclick = () => NPI.pechar();
  ov.querySelector('[data-a=outra]').onclick = () => { NPI.prearmar(); comezar(); };
  ov.querySelector('.intro-son').onclick = e => { const m = ov.dataset.mudo !== '1'; ov.dataset.mudo = m ? '1' : '0'; e.currentTarget.textContent = m ? '🔇' : '🔊'; e.currentTarget.setAttribute('aria-label', m ? 'Activar o son' : 'Silenciar'); if (son) son.mast.gain.value = m ? 0 : .55; };
  ov.querySelector('.intro-tocar').onclick = () => { NPI.prearmar(); comezar(); };
  pant.addEventListener('pointerdown', () => { if (MODO === 'final') CR.toque = true; });
  try { const r = ov.requestFullscreen && ov.requestFullscreen({navigationUI: 'hide'}); if (r && r.then) r.then(() => { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e){} }).catch(() => {}); } catch (e){}
  g.fillStyle = '#07060c'; g.fillRect(0, 0, cv.width, cv.height); compon();
  try { await Promise.race([Promise.all([document.fonts.load("800 58px 'Baloo 2'"), document.fonts.load("700 15px 'Baloo 2'")]), new Promise(r => setTimeout(r, 1500))]); } catch (e){}
  if (!ov) return;
  prepara(); prequenta3D();
  const proba = window.AudioContext || window.webkitAudioContext;
  if (!preAc && navigator.userActivation && !navigator.userActivation.isActive && proba){ ov.querySelector('.intro-tocar').hidden = false; debuxa(0); compon(); return; }
  comezar();
};
/* para probas: debuxa o fotograma do tempo b nun lenzo propio de 960×540 */
NPI._busto = (id, o) => busto(id, o);
NPI._estilo = e => { ESTILO = e; cacheB.clear(); cacheE.clear(); base3D.clear(); };
NPI._fotograma = (b, lz, modo) => { if (modo) MODO = modo; cv = lz; g = lz.getContext('2d'); prepara(); debuxa(b); };
}

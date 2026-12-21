/* Nadal Pixel — sprites da familia en estilo 32 bits (32x48 + contorno de cor) */
window.NPR = {};
{
/* cores memorizadas: os sprites chaman a estas funcións por cada subpíxel */
const HEXM = new Map(), MIXM = new Map(), H2 = [];
for (let v = 0; v < 256; v++) H2.push(v.toString(16).padStart(2, '0'));
const hex = h => { let r = HEXM.get(h); if (!r){ r = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); HEXM.set(h, r); } return r; };
const toHex = a => '#' + H2[Math.max(0, Math.min(255, Math.round(a[0])))] + H2[Math.max(0, Math.min(255, Math.round(a[1])))] + H2[Math.max(0, Math.min(255, Math.round(a[2])))];
const mix = (a, b, t) => { const k = a + b + t; let r = MIXM.get(k); if (r === undefined){ const A = hex(a), B = hex(b); r = toHex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]); MIXM.set(k, r); } return r; };
const esc = (c, t = .2) => mix(c, '#1a0f0c', t), cla = (c, t = .22) => mix(c, '#fff8e8', t);
const LIN = '#4a2c20';

/* Contorno de cor: cada píxel baleiro que toca un cheo toma unha versión moi escura da súa cor */
const VIZ = r => { const o = []; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ const q = dx * dx + dy * dy; if (q && q <= r * r + .5) o.push([dx, dy, q]); } return o.sort((a, b) => a[2] - b[2]); };
const VZ = {1: [[0, 1], [1, 0], [-1, 0], [0, -1]], 2: VIZ(2)};
function contorno(cv, fixo, r = 1){
  const g = cv.getContext('2d'), W = cv._hd ? cv.width * cv._hd : cv.width, H = cv._hd ? cv.height * cv._hd : cv.height;
  const d = g.getImageData(0, 0, W, H), a = d.data, out = new Uint8ClampedArray(a);
  const fx = fixo ? hex(fixo) : null;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
    const i = (y * W + x) * 4; if (a[i + 3] > 40) continue;
    for (const [dx, dy] of VZ[r]){
      const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const j = (Y * W + X) * 4; if (a[j + 3] <= 40) continue;
      const k = dy > 0 || dx > 0 ? 1.18 : dy < 0 ? .86 : 1;   // luz de arriba á esquerda
      const c = fx || [(a[j] * .42 + 22) * k, (a[j + 1] * .36 + 14) * k, (a[j + 2] * .36 + 14) * k];
      out[i] = c[0]; out[i + 1] = c[1]; out[i + 2] = c[2]; out[i + 3] = 255; break;
    }
  }
  g.putImageData(new ImageData(out, W, H), 0, 0);
  return cv;
}
/* Escalado 2x suavizado (EPX/Scale2x) para obxectos do escenario */
function x2(src){
  const W = src.width, H = src.height, s = src.getContext('2d').getImageData(0, 0, W, H).data;
  const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2;
  const g = c.getContext('2d'), o = g.createImageData(W * 2, H * 2), d = o.data;
  const px = (x, y) => { x = Math.max(0, Math.min(W - 1, x)); y = Math.max(0, Math.min(H - 1, y)); return (y * W + x) * 4; };
  const eq = (i, j) => s[i] === s[j] && s[i + 1] === s[j + 1] && s[i + 2] === s[j + 2] && s[i + 3] === s[j + 3];
  const put = (X, Y, i) => { const k = (Y * W * 2 + X) * 4; d[k] = s[i]; d[k + 1] = s[i + 1]; d[k + 2] = s[i + 2]; d[k + 3] = s[i + 3]; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
    const P = px(x, y), A = px(x, y - 1), B = px(x + 1, y), C = px(x - 1, y), D = px(x, y + 1);
    put(2 * x, 2 * y, eq(C, A) && !eq(C, D) && !eq(A, B) ? A : P);
    put(2 * x + 1, 2 * y, eq(A, B) && !eq(A, C) && !eq(B, D) ? B : P);
    put(2 * x, 2 * y + 1, eq(D, C) && !eq(D, B) && !eq(C, A) ? C : P);
    put(2 * x + 1, 2 * y + 1, eq(B, D) && !eq(B, A) && !eq(D, C) ? D : P);
  }
  g.putImageData(o, 0, 0); c.w2 = W; c.h2 = H; return c;
}
/* Sprite de escenario: debuxo simple (R) con contorno */
function mk(w, h, fn, cor = LIN){
  const c = document.createElement('canvas'); c.width = w + 2; c.height = h + 2;
  const g = c.getContext('2d');
  const R = (x, y, ww, hh, col) => { g.fillStyle = col; g.fillRect(x + 1, y + 1, ww, hh); };
  fn(R, g);
  return cor === false ? c : contorno(c, cor);
}

/* ---- pintor con sombreado suave (luz de arriba á esquerda) ---- */
function pintor(g, ox, oy){
  const px = (x, y, c) => { g.fillStyle = c; g.fillRect(ox + x, oy + y, 1, 1); };
  const ps = (x, y, c) => { g.fillStyle = c; g.fillRect(ox + x, oy + y, SB, SB); };   // medio píxel (sprites HD)
  const ton = (c, nx, ny) => { const v = -(nx * .65 + ny * .5); return v > .62 ? cla(c, .3) : v > .38 ? cla(c, .17) : v > .16 ? cla(c, .07) : v < -.8 ? esc(c, .32) : v < -.56 ? esc(c, .22) : v < -.32 ? esc(c, .12) : c; };
  const h = SB / 2;
  return {
    P: px, p: ps,
    R: (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(ox + x, oy + y, w, h); },
    E(cx, cy, rx, ry, c, plano){
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y += SB) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += SB){
        const nx = (x + h - cx) / rx, ny = (y + h - cy) / ry;
        if (nx * nx + ny * ny <= 1) ps(x, y, plano ? c : ton(c, nx, ny));
      }
    },
    B(x0, y0, w, h0, c, r = 2, plano){
      for (let y = y0; y < y0 + h0 - 1e-6; y += SB) for (let x = x0; x < x0 + w - 1e-6; x += SB){
        const dx = Math.max(x0 + r - x - h, 0, x + h - (x0 + w - r)), dy = Math.max(y0 + r - y - h, 0, y + h - (y0 + h0 - r));
        if (dx * dx + dy * dy > r * r) continue;
        ps(x, y, typeof plano === 'function' ? plano(c, (x + h - x0 - w / 2) / (w / 2), (y + h - y0 - h0 / 2) / (h0 / 2)) : plano ? c : ton(c, (x + h - x0 - w / 2) / (w / 2), (y + h - y0 - h0 / 2) / (h0 / 2)));
      }
    },
    M(fn, c, cx, cy, rx, ry, fino){ /* máscara: pinta onde fn(x,y) é certo, con sombreado; fino = avalía por medio píxel */
      for (let y = 0; y < 48; y++) for (let x = 0; x < 32; x++){
        if (fino){ for (let sy = 0; sy < 1; sy += SB) for (let sx = 0; sx < 1; sx += SB) if (fn(x + sx, y + sy)) ps(x + sx, y + sy, ton(c, (x + sx + h - cx) / rx, (y + sy + h - cy) / ry)); continue; }
        if (fn(x, y)) for (let sy = 0; sy < 1; sy += SB) for (let sx = 0; sx < 1; sx += SB) ps(x + sx, y + sy, ton(c, (x + sx + h - cx) / rx, (y + sy + h - cy) / ry));
      }
    }
  };
}
let SB = .5;   // tamaño do subpíxel (1/HD)
const HD = 2;
/* canvas HD: o mapa de bits é HD veces maior pero informa do tamaño lóxico */
function hdCanvas(w, h){
  const c = document.createElement('canvas'); c.width = w * HD; c.height = h * HD;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.setTransform(HD, 0, 0, HD, 0, 0);
  c._hd = HD; Object.defineProperty(c, 'width', {get: () => w, configurable: true}); Object.defineProperty(c, 'height', {get: () => h, configurable: true});
  c.w2 = w; c.h2 = h; return c;
}
/* drawImage entende os canvas HD: forma de 3 argumentos a tamaño lóxico e recorte de 9 en coordenadas lóxicas */
{ const P = CanvasRenderingContext2D.prototype, orix = P.drawImage;
  P.drawImage = function(img, ...a){
    if (img && img._hd){ const k = img._hd;
      if (a.length === 2) return orix.call(this, img, a[0], a[1], img.width, img.height);
      if (a.length === 8) return orix.call(this, img, a[0] * k, a[1] * k, a[2] * k, a[3] * k, a[4], a[5], a[6], a[7]);
    }
    return orix.call(this, img, ...a);
  };
}
/* recorte dun sprite HD conservando a resolución */
function recorta(sp, x, y, w, h){ const c = hdCanvas(w, h), g = c.getContext('2d'); g.drawImage(sp, x, y, w, h, 0, 0, w, h); return c; }

/* Trazos (das fotos) */
const T = {
  veronica: {skin:'#f7d4b6', hair:'#4a2c1c', ollo:'#6b4028', pelo:'longo', lentes:{c:'#2a1c18', f:'redonda'}, aros:'#f2c14e', labios:'#c23a44', muller:true,
             top:'#f07a4a', extraTop:3, patron:'motas', patCor:'#ffd35a', manga:'longa', baixo:'#4a2e1e', zap:'#8a4a2a', colar:'#f2c14e', colo:'v'},
  alfonso:  {skin:'#f0c4a0', hair:'#2b2320', lado:'#7a726c', ollo:'#4a3020', pelo:'degradado', ancho:true,
             top:'#4cc48a', manga:'curta', colo:'polo', baixo:'#f0d590', zap:'#ffffff'},
  atenea:   {skin:'#f9dac2', hair:'#2a1a12', ollo:'#3a2418', pelo:'bebe', talla:'bebe', top:'#fff6fa', vestido:true, patron:'encaixe', patCor:'#ff9ac0', manga:'longa', zap:'#f6f3ee', letra:'#ff5a9a'},
  guillermo:{skin:'#edbe9a', hair:'#9a9590', lado:'#b5b0aa', ollo:'#4a3a2c', pelo:'gris', lentes:{c:'#4a4440', f:'rect'}, rugas:true,
             top:'#5a8ad8', manga:'longa', colo:'traxe', camisa:'#ffffff', baixo:'#4a72c0', zap:'#24222a'},
  aurita:   {skin:'#efc19e', hair:'#3a3533', hl:'#9a948f', ollo:'#4a3020', pelo:'rizo', aros:'#f2c14e', rugas:true, muller:true,
             top:'#e0457a', patron:'motas', patCor:'#ffd0e0', manga:'longa', baixo:'#d9a860', zap:'#f0d8a8', baston:true, bolso:'#2a262e', colo:'v'},
  sofia:    {skin:'#f8d6ba', hair:'#4a2e1c', hl:'#7a5236', ollo:'#5a3420', pelo:'melena', talla:'nena', muller:true,
             top:'#b98ae6', manga:'curta', baixo:'#28242a', zap:'#ffcc33', colo:'barco', letra:'#ffffff', letraT:'S'},
  iris:     {skin:'#f3cba8', hair:'#1e1410', hl:'#5a4a44', ollo:'#3a2418', pelo:'recollido', lentes:{c:'#2a2220', f:'rect'}, aros:'#f2c14e', labios:'#c23a44', muller:true,
             top:'#ffffff', vestido:true, longo:true, patron:'encaixe', patCor:'#7ac8f0', manga:'curta', zap:'#e8b860', colo:'v'},
  isa:      {skin:'#f6d1b2', hair:'#5a3322', hl:'#8f5f44', ollo:'#5a3420', pelo:'longoRaia', labios:'#b8343c', muller:true,
             top:'#a8a45c', manga:'longa', baixo:'#28242a', zap:'#5a3a22', colo:'barco'},
  isidro:   {skin:'#f3c8a4', hair:'#3a2a20', hl:'#6a5240', ollo:'#4a3020', pelo:'revolto', lentes:{c:'#1c1c1e', f:'rect'}, barba:'#4e4038', barbaGris:'#b0a8a0', barbaLeve:true, lado:'#7a6458', brinco:'#d8d8dc', pendentes:'colgantes',
             top:'#b28a98', patron:'xaspeado', xersei:['#b27a8c', '#c99aa6', '#7f94b8', '#93bcb0', '#a85a6c', '#c7b39a', '#8a6a9a'], manga:'longa', baixo:'#3f6ad0', zap:'#ffffff', colo:'redondo'},
  adrian:   {skin:'#f2c4a0', hair:'#1e1410', hl:'#4e4038', ollo:'#3a2418', pelo:'tupe',
             top:'#3a62e0', manga:'longa', colo:'traxe', camisa:'#ffffff', baixo:'#2f52c0', zap:'#1c2a5a'},
  aurea:    {skin:'#f3caa8', hair:'#c49a5e', hl:'#eed6a6', ollo:'#5a4028', pelo:'loura', lentes:{c:'#c48aa6', f:'redonda'}, muller:true,
             top:'#2c4ab0', kimono:true, patCor:'#ffffff', manga:'longa', baixo:'#2a44a4', zap:'#c9b48a', colo:'kimono', colar:'#f4eee2', cinto:'#ffffff'},
  leo:      {skin:'#f7d2b2', hair:'#5a3a24', hl:'#94683f', ollo:'#4a2c1c', pelo:'rizosNeno', talla:'neno',
             top:'#ffffff', manga:'longa', colo:'camisa', baixo:'#ffcf4a', patronBaixo:'raias', zap:'#e84a4a'},
  /* o bisavó Guillermo, pai de Guillermo: unha versión maior del (pelo branco, máis rugas, rebeca) */
  bisavo:   {skin:'#efc4a4', hair:'#e8e6e2', lado:'#f4f2ee', ollo:'#4a3a2c', pelo:'gris', lentes:{c:'#5a4a3e', f:'rect'}, rugas:true,
             top:'#8a7a68', manga:'longa', colo:'traxe', camisa:'#e8e2d4', baixo:'#5a5650', zap:'#2a2420'},
  /* secundarios (fase 5): as veciñas Moncha e Patrucha e o garda da patrulla */
  /* (aspectos intercambiados a petición de Isidro: Moncha, a que conduce, leva agora o pelo vermello e a blusa morada; Patrucha, os rizos grises e as lentes) */
  moncha:   {skin:'#f2c8a8', hair:'#b0442e', hl:'#d8724e', ollo:'#4a3020', pelo:'loura', aros:'#f2c14e', rugas:true, muller:true, labios:'#c23a44',
             top:'#8a4ac8', patron:'motas', patCor:'#e8c8ff', manga:'longa', baixo:'#2a2630', zap:'#5a3a22', colo:'barco'},
  patrucha: {skin:'#f0c6a2', hair:'#c8c4c0', hl:'#ecebe8', ollo:'#4a3020', pelo:'rizo', lentes:{c:'#6a4a8a', f:'redonda'}, rugas:true, muller:true,
             top:'#3f9a7a', manga:'longa', baixo:'#4a4a58', zap:'#3a2a22', colo:'v', colar:'#f4eee2'},
  policia:  {skin:'#eebf9c', hair:'#2b2320', lado:'#4a403a', ollo:'#3a2a20', pelo:'degradado',
             top:'#1e2e5a', manga:'longa', colo:'camisa', baixo:'#1e2e5a', zap:'#1a1a1e'},
};
const TALLAS = {adulto:{th:12, lh:9}, nena:{th:10, lh:7}, neno:{th:9, lh:5}, bebe:{th:10, lh:2}};
const y0De = t => { const tl = TALLAS[t.talla || 'adulto']; return 47 - (23 + tl.th + tl.lh + 3); };

function corpo(g, t, paso, expr, fr = 0, pose){
  const tl = TALLAS[t.talla || 'adulto'], y0 = y0De(t);
  const {P, R, E, B, M, p} = pintor(g, 1, 1);
  const S = t.skin, SW = mix(S, '#c25a48', .5), Sd = mix(S, SW, .3), tonS = (c, nx, ny) => { const v = -(nx * .6 + ny * .45); return v > .55 ? cla(c, .2) : v > .3 ? cla(c, .1) : v < -.75 ? mix(c, SW, .32) : v < -.5 ? mix(c, SW, .18) : c; }, H = t.hair, Hd = esc(H, .28), Hl = t.hl || cla(H, .4);
  const yT = y0 + 24, yL = yT + tl.th, yZ = yL + tl.lh;
  const C = t.top, Cd = esc(C, .22);
  const fl = typeof pose === 'string' ? pose : '', semE = fl.includes('sinE'), semD = fl.includes('sinD'), semPD = fl.includes('sinPD');

  /* pelo de atrás */
  if (t.pelo === 'longo' || t.pelo === 'longoRaia') B(4, y0 + 6, 24, 30, Hd, 6);
  if (t.pelo === 'melena') B(4, y0 + 5, 24, 20, Hd, 6);
  if (t.pelo === 'loura') B(3, y0 + 4, 26, 18, Hd, 7);
  if (t.pelo === 'recollido') { B(24, y0 + 9, 5, 17, Hd, 2); E(26.5, y0 + 25, 2, 2.5, H); }

  /* pernas e zapatos */
  const pl = paso === 1 ? -1 : 0, pr = paso === 2 ? -1 : 0;
  if (t.vestido){ B(11, yL - 1, 4, tl.lh + 1, S, 1); B(17, yL - 1, 4, tl.lh + 1, S, 1); }
  else {
    B(10, yL - 1 + pl, 6, tl.lh + 1 - pl, t.baixo, 1); if (!semPD) B(16, yL - 1 + pr, 6, tl.lh + 1 - pr, t.baixo, 1);
    if (!semPD) R(16, yL, 1, tl.lh - 1, esc(t.baixo, .3));
    if (t.patronBaixo === 'raias') for (let y = yL; y < yL + tl.lh; y += 2){ R(10, y, 5, 1, '#cfc2aa'); R(17, y, 5, 1, '#cfc2aa'); }
    if (t.talla === 'neno'){ R(11, yL + tl.lh - 2, 4, 2, S); R(17, yL + tl.lh - 2, 4, 2, S); }
  }
  if (!t.vestido){ const bd = esc(t.baixo, .22), bl2 = cla(t.baixo, .2);
    R(13, yL + 1 + pl, 1, tl.lh - 2, bl2); if (!semPD) R(19, yL + 1 + pr, 1, tl.lh - 2, bd);   // pregue das pernas
    if (tl.lh > 6){ P(11, yL + 3 + pl, bl2); if (!semPD) P(20, yL + 4 + pr, bd); R(10, yL + tl.lh - 2 + pl, 6, 1, esc(t.baixo, .12)); if (!semPD) R(16, yL + tl.lh - 2 + pr, 6, 1, esc(t.baixo, .18)); } }
  E(12.5, yZ + 1.2 + pl, 4, 1.9, t.zap); if (!semPD) E(19.5, yZ + 1.2 + pr, 4, 1.9, t.zap);
  { const zs = esc(t.zap, .35), zl = cla(t.zap, .45);   // sola e brillo dos zapatos
    R(9, yZ + 2 + pl, 7, 1, zs); P(10, yZ + pl, zl); P(11, yZ + pl, zl);
    if (!semPD){ R(16, yZ + 2 + pr, 7, 1, zs); P(17, yZ + pr, zl); } }

  /* torso */
  if (t.vestido){
    const yF = t.longo ? yZ : yL + 2, ab = t.longo ? .2 : .25;
    M((x, y) => y >= yT && y < yF && x >= 9 - (y - yT) * ab && x <= 22 + (y - yT) * ab, C, 16, (yT + yF) / 2, 9, (yF - yT) / 1.6);
  } else { const ex = t.extraTop || 0; B(9, yT, 14, tl.th + ex, C, 4); if (ex) R(9, yL + ex - 1, 14, 1, esc(C, .18)); }
  if (!t.vestido && !t.kimono){ const ex = t.extraTop || 0;
    R(10, yL + ex - 2, 12, 1, esc(C, .14));                                        // bainha
    P(10, yT + tl.th - 5, Cd); P(11, yT + tl.th - 4, Cd); P(21, yT + tl.th - 5, Cd); P(20, yT + tl.th - 4, Cd);   // dobras baixo os brazos
    R(10, yT + 1, 1, tl.th - 4, cla(C, .14)); R(21, yT + 2, 1, tl.th - 4, esc(C, .12)); }   // volume
  if (t.vestido){ for (let y = yT + 6; y < (t.longo ? yZ : yL + 2) - 1; y += 2){ P(12 - ((y - yT) * .22 | 0), y, Cd); P(19 + ((y - yT) * .22 | 0), y, Cd); } }   // pregues da saia
  if (t.patron === 'motas') for (let y = yT + 2; y < yL + (t.extraTop || 0) - 1; y++) for (let x = 9; x < 23; x++) if ((x * 5 + y * 3) % 9 === 0) P(x, y, t.patCor);
  if (t.patron === 'encaixe') for (let x = 9; x < 23; x += 3){ P(x, yL, t.patCor); P(x + 1, yL - 3, t.patCor); P(x, yT + 5, t.patCor); }
  if (t.patron === 'raias'){ R(10, yT + 2, 12, 1, t.patCor); }
  if (t.patron === 'xaspeado'){ const pal = t.xersei.map(c => mix(c, C, .25)); for (let y = yT + 1, k = 0; y < yL + (t.extraTop || 0) - 1; y += 2, k++) R(9, y, 14, 2, pal[k % pal.length]);
    for (let y = yT + 1; y < yL - 1; y++) for (let x = 9; x < 23; x++) if ((x * 7 + y * 11) % 5 === 0) P(x, y, pal[(x + y * 3) % pal.length]);
    R(10, yT + 1, 1, tl.th - 4, cla(C, .1)); R(21, yT + 2, 1, tl.th - 4, esc(C, .14)); }
  if (t.patron === 'sakura') for (const [x, y] of [[10, 12], [20, 14], [13, 17], [18, 19], [8, 20], [22, 21], [15, 22], [11, 15]]){ const yy = yT + y - 4; if (yy < yZ){ P(x, yy, t.patCor); P(x + 1, yy, t.patCor); P(x, yy + 1, t.patCor); P(x + 1, yy - 1 + 1, '#ffffff'); } }
  if (t.letra){ const L = t.letraT === 'S' ? ['01111', '10000', '01110', '00001', '11110'] : ['01110', '10001', '11111', '10001', '10001']; L.forEach((r, j) => [...r].forEach((b, i) => { if (b === '1') P(14 + i, yT + 2 + j, t.letra); })); }
  switch (t.colo){
    case 'v': M((x, y) => y >= yT && y < yT + 4 && Math.abs(x + .5 - 16) < 3.2 - (y - yT) * .8, Sd, 16, yT, 4, 4); break;
    case 'redondo': R(13, yT, 6, 1, Sd); R(12, yT, 1, 1, Cd); R(19, yT, 1, 1, Cd); break;
    case 'barco': R(10, yT, 12, 1, Sd); R(11, yT + 1, 10, 1, cla(C, .25)); R(10, yT, 1, 1, Cd); R(21, yT, 1, 1, Cd); break;
    case 'kimono':
      M((x, y) => y >= yT && y < yT + 7 && x > 12 + (y - yT) * .6 && x < 20 - (y - yT) * .6, Sd, 16, yT, 4, 4);
      for (let y = 0; y < 10; y++){ const xl = 11 + Math.round(y * .6); R(xl, yT + y, 2, 1, '#ffffff'); }
      for (let y = 0; y < 7; y++){ const xr = 20 - Math.round(y * .6); R(xr, yT + y, 1, 1, '#ffffff'); }
      if (t.cinto){ R(9, yL - 3, 14, 3, esc(C, .12)); R(9, yL - 3, 14, 1, t.cinto); R(9, yL - 1, 14, 1, t.cinto); } else R(9, yT + 10, 14, 1, esc(C, .25)); break;
    case 'polo': B(11, yT, 4, 3, cla(C, .25), 1); B(17, yT, 4, 3, cla(C, .25), 1); R(15, yT, 2, 5, Cd); P(16, yT + 3, '#f4f4f4'); break;
    case 'traxe': M((x, y) => y >= yT && y < yT + 8 && Math.abs(x + .5 - 16) < 3 - (y - yT) * .3, t.camisa, 16, yT + 2, 3, 4);
      for (let y = 0; y < 7; y++){ P(12 + Math.floor(y * .4), yT + y, cla(C, .25)); P(19 - Math.floor(y * .4), yT + y, cla(C, .25)); }
      P(16, yT + 9, cla(C, .4)); P(16, yT + 11, cla(C, .4)); break;
    case 'camisa': B(12, yT, 4, 3, t.gola || '#ffffff', 1); B(16, yT, 4, 3, t.gola || '#ffffff', 1); R(16, yT + 3, 1, tl.th - 3, esc(C, .1)); for (let y = yT + 4; y < yL; y += 3) P(16, y, '#cfc8b8'); break;
  }
  if (t.colar) for (let x = 12; x <= 20; x++){ const y = yT + Math.round(((x - 16) ** 2) / -6 + 3); P(x, y, t.colar); }
  /* brazos e mans */
  const mc = t.manga === 'curta' ? 4 : tl.th - 2;
  if (t.kimono){ if (!semE){ B(3, yT + 1, 6, tl.th + 1, C, 2); } if (!semD){ B(23, yT + 1, 6, tl.th + 1, Cd, 2); } for (const dy of [tl.th - 4, tl.th - 2]){ if (!semE) R(3, yT + dy, 6, 1, '#ffffff'); if (!semD) R(23, yT + dy, 6, 1, '#e8eef8'); } }
  else { if (!semE) B(5, yT + 1, 4, mc, C, 2); if (!semD) B(23, yT + 1, 4, mc, Cd, 2);
    if (!semE) R(5, yT + mc - 1, 4, 1, esc(C, .2)); if (!semD) R(23, yT + mc - 1, 4, 1, esc(C, .32));   // puños / bordo da manga
    if (!semE) R(6, yT + 2, 1, mc - 3, cla(C, .16)); }
  if (mc < tl.th - 2 && !t.kimono){ if (!semE) B(5, yT + mc, 4, tl.th - 2 - mc + 1, S, 1); if (!semD) B(23, yT + mc, 4, tl.th - 2 - mc + 1, Sd, 1); }
  if (t.patron === 'raias' && t.manga === 'longa'){ if (!semE) R(5, yT + tl.th - 4, 4, 1, t.patCor); if (!semD) R(23, yT + tl.th - 4, 4, 1, t.patCor); }
  if (!semE) E(7, yL - .2, 2.2, 2, S); if (!semD) E(25, yL - .2, 2.2, 2, S);
  if (!semE){ P(8, yL - 1, cla(S, .2)); R(6, yL + 1, 2, 1, Sd); } if (!semD){ P(24, yL - 1, S); R(25, yL + 1, 2, 1, mix(S, SW, 0.48)); }
  if (t.bolso && pose !== 'bolsoArriba' && !semE){ const bo = t.bolso; R(4, yT + 3, 1, 5, esc(bo, -0.5)); R(8, yT + 3, 1, 4, esc(bo, -0.5)); R(4, yT + 2, 5, 1, cla(bo, .25));
    B(1, yT + 7, 8, 7, bo, 2); R(2, yT + 8, 6, 1, cla(bo, .3)); R(4, yT + 10, 2, 2, '#f2c14e'); }
  if (t.baston){ B(28, yT + 5, 2, 47 - yT - 5, '#6a2a34', 1); B(25, yT + 5, 5, 2, '#8a3a44', 1); P(28, yT + 12, '#f2c14e'); P(28, yT + 20, '#f2c14e'); }

  /* pescozo e cabeza (cara ancha, proporcións da versión de 16 bits) */
  B(13, y0 + 21, 6, 4, Sd, 1); R(13, y0 + 24, 6, 1, mix(S, SW, 0.62));
  B(6, y0 + 6, 20, 18, S, 7, tonS);
  E(5.3, y0 + 15.5, 1.6, 2.4, Sd); E(26.7, y0 + 15.5, 1.6, 2.4, Sd);
  const cab = (x, y) => { const dx = Math.max(13 - x - .5, 0, x + .5 - 19), dy = Math.max(y0 + 13 - y - .5, 0, y + .5 - (y0 + 17)); return x >= 6 && x <= 25 && y >= y0 + 6 && y <= y0 + 23 && dx * dx / 49 + dy * dy / 49 <= 1; };

  /* ollos, cellas, nariz */
  const neno = t.talla === 'neno' || t.talla === 'bebe', ey = y0 + 14, ir = t.ollo, ox2 = [10, 19];
  for (const ox of ox2){
    R(ox, ey, 3, 4, ir); R(ox, ey, 3, 1, '#1d1410'); R(ox, ey + 1, 3, 2, esc(ir, .5)); R(ox, ey + 3, 3, 1, cla(ir, .3));
    P(ox + 1, ey + 2, '#140c0a'); P(ox + 2, ey + 3, cla(ir, .5));   // pupila e luz de abaixo
    P(ox, ey + 1, '#ffffff'); if (neno) P(ox + 2, ey + 2, '#ffffff');
    R(ox, ey + 4, 3, 1, mix(S, ir, .12));   // pálpebra de abaixo
    if (t.muller){ P(ox === 10 ? 9 : 22, ey - 1, '#1d1410'); P(ox === 10 ? 9 : 22, ey, '#1d1410'); }
  }
  const ce = esc(H, .15);
  R(10, ey - 2, 3, 1, ce); R(19, ey - 2, 3, 1, ce);
  P(16, ey + 5, mix(S, SW, 0.48)); P(15, ey + 4, cla(S, .22)); P(15, ey + 5, mix(S, SW, 0.24));
  R(9, ey - 3 + 0, 1, 1, cla(S, .3)); P(20, y0 + 9, cla(S, .25)); P(21, y0 + 9, cla(S, .25));   // brillo na fronte
  /* meixelas: unha raia suave, sen formas raras */
  const bl = mix(S, '#ff7a8a', .32);
  R(8, ey + 5, 3, 1, bl); R(21, ey + 5, 3, 1, bl);
  if (t.rugas){ P(8, ey + 1, Sd); P(23, ey + 1, Sd); P(12, ey + 7, Sd); P(19, ey + 7, Sd); }

  /* barba */
  const my = y0 + 21;
  if (t.barba){
    const sb = mix(S, t.barba, t.barbaLeve ? .58 : .66), sb2 = t.barbaLeve ? sb : mix(S, t.barba, .85);   // barba leve: todo do mesmo ton
    M((x, y) => cab(x, y) && !(y >= my - 1 && y <= my + 1 && x >= 13 && x <= 18) && ((y >= ey + 4 && (x <= 8 || x >= 23)) || (y >= ey + 6 && (x <= 10 || x >= 21)) || y >= my + 1 || (y === my - 1 && x >= 12 && x <= 19)), sb, 16, my, 30, 30);
    for (let x = 9; x <= 22; x++) if (x % 2) P(x, my + 2, sb2);
    for (const [x, y] of t.barbaLeve ? [[8, my + 1], [23, my + 1], [12, my + 2], [19, my + 2], [15, my - 2]] : [[8, my - 1], [23, my], [11, my + 1], [20, my + 2], [16, my + 2]]) P(x, y, mix(sb, t.barbaGris, t.barbaLeve ? .5 : 1));
  }
  /* bigote */
  if (t.barba){ const bi = t.barbaLeve ? mix(S, t.barba, .58) : t.barba, bi2 = t.barbaLeve ? bi : mix(S, t.barba, .78); R(14, my - 2, 4, 1, bi2); R(13, my - 1, 6, 1, bi); P(12, my - 1, bi2); P(19, my - 1, bi2); }
  /* boca ben marcada */
  if (neno){ R(14, my, 4, 1, '#6a2026'); R(14, my + 1, 4, 1, '#6a2026'); R(15, my + 1, 2, 1, '#f08a90'); P(13, my - 1, '#6a2026'); P(18, my - 1, '#6a2026'); }
  else if (t.aparato){ R(14, my, 4, 2, '#6a2026'); R(14, my, 4, 1, '#d8dee6'); P(15, my, '#8a96a8'); P(17, my, '#8a96a8'); P(13, my - 1, '#6a2026'); P(18, my - 1, '#6a2026'); }
  else {
    const lab = t.labios || '#6a2026';
    P(13, my - 1, esc(lab, .1)); R(14, my, 4, 1, esc(lab, t.labios ? .25 : 0)); P(18, my - 1, esc(lab, .1));
    R(15, my + 1, 2, 1, t.labios ? lab : '#c86060');
  }

  /* detalle fino (medio píxel): brillos dos ollos, pestanas, cellas afiadas, nariz e beizos con volume */
  { const D = '#1d1410', ce2 = esc(H, .15);
    for (const ox of ox2){ const dr = ox > 15;
      p(ox + (dr ? .5 : 1.5), ey + 1, '#ffffff'); p(ox + (dr ? 2 : 0), ey + 3, cla(ir, .55));   // segundo brillo e reflexo baixo
      p(ox + .5, ey - .5, D); p(ox + 1.5, ey - .5, D); p(ox + (dr ? 0 : 2), ey - .5, D);       // pálpebra superior máis definida
      if (t.muller){ p(dr ? ox + 3.5 : ox - 1.5, ey - 1.5, D); p(dr ? ox + 3 : ox - 1, ey - 1, D); }
      else p(dr ? ox + 3 : ox - .5, ey, mix(S, SW, 0.72));                                            // comisura
      p(dr ? ox + 3 : ox - .5, ey - 2, ce2); p(dr ? ox - .5 : ox + 3, ey - 2.5, cla(ce2, .25));   // cellas afiadas
    }
    p(15.5, ey + 3.5, cla(S, .3)); p(16.5, ey + 5.5, mix(S, SW, 0.67)); p(15, ey + 5.5, mix(S, SW, 0.43));   // nariz
    const bl2 = mix(S, '#ff7a8a', .2); for (const bx of [7.5, 20.5]){ p(bx, ey + 5, bl2); p(bx + 3, ey + 5, bl2); p(bx + 1, ey + 4.5, cla(bl2, .25)); }
    if (!neno && !t.aparato){ const lab = t.labios || '#c86060'; p(15, my + 1.5, cla(lab, .35)); p(14, my + .5, esc(lab, .2)); p(17.5, my + .5, esc(lab, .2)); }
    if (neno){ p(15.5, my + 1, '#ffb0b4'); }
    /* dedos e uñas nas mans */
    if (!semE){ p(6, yL + .5, mix(S, SW, 0.53)); p(7, yL + .5, mix(S, SW, 0.53)); }
    if (!semD){ p(25, yL + .5, mix(S, SW, 0.67)); p(26, yL + .5, mix(S, SW, 0.67)); }
    /* luz na fronte e no queixo */
    p(11.5, y0 + 9.5, cla(S, .32)); p(12, y0 + 9, cla(S, .2)); p(15.5, y0 + 23, cla(S, .12)); p(16, y0 + 23, cla(S, .12));
  }

  /* pelo de diante */
  const capa = (rx, ry, cy, fr) => M((x, y) => { const nx = (x + .5 - 16) / rx, ny = (y + .5 - (y0 + cy)) / ry; return nx * nx + ny * ny <= 1 && y < y0 + fr(x); }, H, 13, y0 + 4, 12, 12);
  const lado = (yF, w, c = H) => { B(5 - (w > 3 ? 1 : 0), y0 + 8, w, yF - 8, c, 2); B(27 - w + (w > 3 ? 1 : 0), y0 + 8, w, yF - 8, c === H ? esc(H, .08) : c, 2); };
  const brillo = (y, x0 = 9, x1 = 22) => { for (let x = x0; x <= x1; x++){ const yy = y0 + y + Math.round(((x - 15.5) ** 2) / 30); if ((x * 7) % 5 !== 0) P(x, yy, Hl); } };
  const zz = (x, a, b, per = 3) => (x % per === 0 ? a : b);
  switch (t.pelo){
    case 'longo': lado(34, 4); capa(11.8, 10.5, 12, x => (x <= 7 || x >= 24 ? 12 : x <= 9 || x >= 22 ? 8 : 6.5)); R(15, y0 + 2, 2, 3, esc(H, .25)); brillo(4); break;
    case 'longoRaia': lado(35, 4); capa(11.8, 10.5, 12, x => (Math.abs(x + .5 - 16) < 2 ? 5 : 8 + Math.abs(x - 16) * .35)); R(15, y0 + 2, 2, 4, esc(H, .25)); brillo(4); break;
    case 'melena': lado(24, 5); capa(12.2, 10.8, 12, x => 11 - (x - 5) * .25 + zz(x, 1, 0)); B(3, y0 + 21, 5, 3, H, 1); B(24, y0 + 21, 5, 3, esc(H, .08), 1); brillo(3); break;
    case 'loura': lado(21, 5); capa(12.8, 11.2, 11.5, x => 10 - (x - 5) * .2 + zz(x, 1, 0, 4)); B(2, y0 + 18, 6, 3, H, 1); B(24, y0 + 18, 6, 3, esc(H, .08), 1); brillo(2, 8, 20); brillo(3, 10, 18); break;
    case 'recollido': lado(15, 2); capa(11.4, 10.4, 12.5, x => 7.5 + (Math.abs(x - 16) > 6 ? 2 : 0)); E(16, y0 + 2, 4.2, 3, H); brillo(4); break;
    case 'revolto': lado(14, 2, t.lado || mix(H, S, .4));   // laterais en degradado
      capa(11.6, 10.4, 12.5, x => 7.5 + (x < 10 ? .5 : 0)); E(17.5, y0 + 4, 8.6, 2.8, H); E(22, y0 + 2.6, 2.6, 1.4, H);   // peiteado cara arriba e á dereita, cun mechonciño
      for (const [x, y] of [[11, 6], [14, 5], [17, 4], [20, 4]]){ P(x, y0 + y, Hl); P(x + 1, y0 + y - 1, Hl); } break;
    case 'degradado': lado(15, 2, t.lado); capa(11.2, 10.2, 12.5, x => 7 + (x > 20 ? 1 : 0)); brillo(3, 10, 20); break;
    case 'tupe': lado(14, 2); capa(11.4, 10.4, 12.5, x => 7); E(15, y0 + 4, 8.5, 3.2, H); brillo(2, 10, 20); break;
    case 'gris': lado(16, 3, t.lado); capa(11.8, 10.6, 12, x => 7.5 + zz(x, 1, 0)); brillo(3); break;
    case 'rizo':
      for (let i = 0; i < 13; i++){ const a = Math.PI * (1.05 + i * .075), x = 16 + Math.cos(a) * 12, y = 12 + Math.sin(a) * 11; E(x, y0 + y, 2.6, 2.6, H); }
      lado(19, 4); for (const y of [12, 16]){ E(4.5, y0 + y, 2.4, 2.4, H); E(27.5, y0 + y, 2.4, 2.4, esc(H, .08)); }
      capa(12.4, 11, 12, x => 9 + zz(x, 1, 0, 2));
      for (const [x, y] of [[9, 3], [14, 1], [19, 2], [23, 4], [6, 8], [26, 9], [11, 6], [17, 5], [5, 14], [27, 15]]){ P(x, y0 + y, t.hl); P(x + 1, y0 + y, t.hl); } break;
    case 'rizosNeno':
      for (let i = 0; i < 11; i++){ const a = Math.PI * (1.08 + i * .085), x = 16 + Math.cos(a) * 11.5, y = 12.5 + Math.sin(a) * 10.5; E(x, y0 + y, 2.5, 2.5, H); }
      lado(15, 3); capa(12, 10.6, 12.5, x => 9 + zz(x, 2, 0, 3));
      for (const [x, y] of [[10, 3], [15, 2], [20, 3], [24, 6], [7, 6], [13, 7], [19, 7]]){ P(x, y0 + y, t.hl); P(x + 1, y0 + y, t.hl); } break;
    case 'bebe': lado(13, 2); capa(11, 9.8, 13, x => 8 + zz(x, 1, 0, 3)); P(17, y0 + 2, H); P(18, y0 + 1, H); brillo(5, 11, 20); break;
  }
  mechas(g, t, y0);
  if (expr) expresion(R, P, B, E, t, expr, y0, ey, my, S, fr);
  /* lentes */
  if (t.lentes){
    const c = t.lentes.c, c2 = mix(c, S, .5), cv = (t.lentes.f === 'redonda');
    for (const ox of [8, 17]){
      const k = cv ? 1 : 0;
      R(ox + k, ey - 1, 7 - 2 * k, 1, c); R(ox + k, ey + 4, 7 - 2 * k, 1, c2); R(ox, ey, 1, 4, c); R(ox + 6, ey, 1, 4, c2);
      P(ox + 5, ey, 'rgba(255,255,255,.7)');
    }
    R(15, ey, 2, 1, c); R(6, ey, 2, 1, c); R(24, ey, 2, 1, c);
  }
  /* pendentes */
  if (t.aros){ for (const x of [5, 26]){ P(x, y0 + 18, t.aros); P(x - 1, y0 + 19, t.aros); P(x + 1, y0 + 19, t.aros); P(x, y0 + 20, t.aros); } }
  if (t.pendentes === 'colgantes'){ const ag = t.brinco || '#d8d8dc', ag2 = esc(ag, .3); P(5, y0 + 18, ag); P(5, y0 + 19, ag2); P(5, y0 + 20, ag); P(26, y0 + 18, ag); P(26, y0 + 19, ag2); P(26, y0 + 20, ag); P(26, y0 + 21, ag2); }   // aros con colgantes: infinito e pluma
  else if (t.brinco){ for (const x of [5, 26]){ P(x, y0 + 18, t.brinco); P(x, y0 + 19, '#ffffff'); } }   // dous brincos, un en cada orella
  if (pose === 'bolsoArriba' && t.bolso){
    const bo = t.bolso, yT = y0 + 24;
    g.clearRect(1 + 4, 1 + yT + 1, 5, yL - yT + 2);   // retira o brazo baixado
    B(3, yT - 7, 4, 10, C, 2); E(5, yT - 8, 2.3, 2.1, S);   // brazo arriba
    R(2, yT - 9, 1, 6, cla(bo, .3)); R(6, yT - 9, 1, 5, cla(bo, .3));
    B(-1, yT - 4, 9, 8, bo, 2); R(0, yT - 3, 7, 1, cla(bo, .3)); R(2, yT - 1, 2, 2, '#f2c14e');
  }
  if (pose === 'victoria'){
    const yT = y0 + 24;
    g.clearRect(1 + 23, 1 + yT + 1, 6, yL - yT + 3);   // retira o brazo baixado
    B(23, yT + 1, 6, 4, C, 1); B(27, yT - 4, 4, 7, C, 1);                     // brazo cara arriba, fóra da cara
    R(28, yT - 9, 3, 6, S); R(27, yT - 12, 5, 4, S); R(27, yT - 9, 5, 1, mix(S, SW, 0.29));   // antebrazo e puño
    R(27, yT - 16, 1, 4, S); R(30, yT - 16, 1, 4, S); P(26, yT - 17, S); P(31, yT - 17, S);   // dedos en V
  }
  if (pose === 'saudo'){
    const yT = y0 + 24, d = fr % 2;
    g.clearRect(1 + 23, 1 + yT + 1, 6, yL - yT + 3);   // retira o brazo baixado
    B(23, yT + 1, 6, 4, C, 1); B(27, yT - 4, 4, 7, C, 1);                     // brazo levantado
    R(28, yT - 8, 3, 5, S);                                                   // antebrazo
    R(27 + d, yT - 13, 5, 5, S); R(27 + d, yT - 9, 5, 1, mix(S, SW, 0.29));        // man aberta, abanando
    for (const k of [0, 2, 4]) R(27 + d + k, yT - 15 - (k === 2 ? 1 : 0), 1, 3, S);
    P(26 + d, yT - 11, S);                                                    // polgar
  }
  if (pose === 'mansCabeza'){   /* as dúas mans na cabeza (desesperación) */
    const yT = y0 + 24;
    g.clearRect(1 + 3, 1 + yT + 1, 6, yL - yT + 3); g.clearRect(1 + 23, 1 + yT + 1, 6, yL - yT + 3);   // retira os brazos baixados
    for (const s of [0, 1]){ const x = s ? 24 : 4;
      B(x, yT - 6, 4, 9, t.manga === 'longa' ? C : S, 2); B(x, yT - 1, 4, 4, C, 1); R(x + (s ? 1 : 0), yT - 1, 3, 1, esc(C, .15));                              // brazo dobrado cara arriba
      R(x + (s ? 0 : 1), y0 + 13, 3, 5, S); E(x + (s ? 0 : 3), y0 + 12, 2.4, 2.2, S);                       // antebrazo e man na tempa
      for (const k of [0, 2]) R(x + (s ? -1 : 3) + (s ? 0 : 1), y0 + 8 + k, 2, 1, S);                       // dedos entre o pelo
      R(x + (s ? 0 : 3), y0 + 14, 2, 1, mix(S, SW, .29)); }
  }
  if (pose === 'brazoArriba'){
    const yT = y0 + 24;
    g.clearRect(1 + 23, 1 + yT + 1, 6, yL - yT + 3);   // retira o brazo baixado
    B(24, yT - 7, 4, 10, C, 2); E(26, yT - 8, 2.3, 2.1, S);
  }
}
/* mechas: escurece en liñas finas os píxeles de pelo que seguen a dirección do peiteado */
function mechas(g, t, y0){
  const H = t.hair, tn = c => [cla(c, .3), cla(c, .17), cla(c, .07), c, esc(c, .12), esc(c, .22), esc(c, .32)];
  const num = c => { const v = hex(c.toLowerCase()); return (v[0] << 16) | (v[1] << 8) | v[2]; };
  const tons = new Set([...tn(H), esc(H, .08), ...tn(esc(H, .08))].map(num));
  const Hd = esc(H, .28), tonsD = new Set(tn(Hd).map(num));
  const K = HD, W = 34 * K, HH = 50 * K;
  const d = g.getImageData(0, 0, W, HH), a = d.data, hx = i => toHex([a[i], a[i + 1], a[i + 2]]);
  const rizo = t.pelo === 'rizo' || t.pelo === 'rizosNeno', cy = y0 + 3;
  const pon = (i, c) => { const v = hex(c); a[i] = v[0]; a[i + 1] = v[1]; a[i + 2] = v[2]; };
  for (let Y = 0; Y < HH; Y++) for (let X = 0; X < W; X++){
    const i = (Y * W + X) * 4; if (a[i + 3] < 200) continue;
    const n = (a[i] << 16) | (a[i + 1] << 8) | a[i + 2], eT = tons.has(n);
    if (!eT && !tonsD.has(n)) continue;
    const c = hx(i); const x = X / K - 1, y = Y / K - 1;
    if (eT){
      if (rizo){ const cx = Math.floor(x * 1.5), cyy = Math.floor(y * 1.5), r = ((cx * 3 + cyy * 5) % 7 + 7) % 7, rr = (X + Y * 2) % 3;
        if (r === 0 && rr) pon(i, esc(c, .32)); else if (r === 3 && y < y0 + 10) pon(i, cla(c, .24)); else if (r === 1 && rr === 0) pon(i, esc(c, .15)); continue; }
      const an = Math.atan2(y + 1 - cy, x + .5 - 16), f = (an * 5.6 + 20) % 1;
      if (f < .16 && y > y0 + 2) pon(i, esc(c, .3));
      else if (f > .48 && f < .58 && y > y0 + 3 && y < y0 + 14) pon(i, cla(c, .24));
    } else if (y > y0 + 12){
      if (X % 3 === 1) pon(i, esc(c, .26)); else if (X % 5 === 3) pon(i, cla(c, .18));
    }
  }
  g.putImageData(d, 0, 0);
}
/* Expresións para os globos: nervioso (1 multa), enfado (2), susto (3) */
function expresion(R, P, B, E, t, ex, y0, ey, my, S, fr = 0){
  const D = '#5a1a20', SW = mix(S, '#c25a48', .5), Sd = mix(S, SW, .3);
  R(12, my - 1, 8, 3, S);                       // borra a boca
  if (ex === 'risa'){
    const D2 = '#1d1410';
    for (const ox of [10, 19]){ R(ox - 1, ey - 1, 5, 6, S); P(ox, ey + 2, D2); P(ox + 1, ey + 1, D2); P(ox + 2, ey + 2, D2); }
    const ab = fr % 2; R(13, my - 1, 6, 3 + ab, D); R(14, my + 1 + ab, 4, 1, '#e05a6a'); R(14, my - 1, 4, 1, '#ffffff');
    R(8, ey + 4, 3, 1, mix(S, '#ff3a4a', .4)); R(21, ey + 4, 3, 1, mix(S, '#ff3a4a', .4));
    if (fr % 4 > 1){ P(8, ey + 1, '#7ec8f8'); P(23, ey + 1, '#7ec8f8'); }
  }
  if (ex === 'aburrido'){
    for (const ox of [10, 19]){ R(ox, ey - 1, 3, 3, Sd); R(ox, ey + 2, 3, 1, '#1d1410'); }
    R(14, my, 4, 1, D); P(18, my - 1, D);
    if (fr % 4 > 1){ R(25, y0 + 8, 2, 1, '#ffffff'); R(27, y0 + 6, 2, 1, '#ffffff'); P(29, y0 + 4, '#ffffff'); }
  }
  if (ex === 'chisca'){
    R(18, ey - 1, 5, 6, S);
    const D2 = '#1d1410'; P(18, ey + 2, D2); P(19, ey + 1, D2); P(20, ey + 1, D2); P(21, ey + 2, D2); P(22, ey + 3, D2);
    R(19, ey - 2, 3, 1, esc(t.hair, .15));
    const st = '#fff4a0'; P(25, y0 + 11, st); P(24, y0 + 12, st); P(26, y0 + 12, st); P(25, y0 + 13, st); P(25, y0 + 12, '#ffffff');
    R(14, my, 4, 1, '#6a2026'); P(13, my - 1, '#6a2026'); P(18, my - 1, '#6a2026'); R(15, my + 1, 2, 1, '#e07a80');
  }
  if (ex === 'nervioso'){
    R(13, my - 1, 6, 1, D); R(13, my, 6, 1, '#ffffff'); R(13, my + 1, 6, 1, D); P(12, my, D); P(19, my, D); P(15, my, '#c8c8d0'); P(17, my, '#c8c8d0');
    R(10, ey - 3, 3, 1, S); R(19, ey - 3, 3, 1, S); P(10, ey - 2, esc(t.hair, .15)); P(11, ey - 3, esc(t.hair, .15)); P(12, ey - 4, esc(t.hair, .15)); P(21, ey - 2, esc(t.hair, .15)); P(20, ey - 3, esc(t.hair, .15)); P(19, ey - 4, esc(t.hair, .15));
    const g = '#7ec8f8', g2 = '#c8ecff', dy = [0, 2, 4, 6][fr % 4]; P(26, y0 + 7 + dy, g); R(25, y0 + 8 + dy, 3, 1, g); R(24, y0 + 9 + dy, 5, 2, g); R(25, y0 + 11 + dy, 3, 1, g); P(25, y0 + 9 + dy, g2); P(25, y0 + 10 + dy, '#ffffff');
    if (fr % 2){ R(12, my - 1, 8, 3, S); R(13, my, 6, 1, D); R(14, my, 4, 1, '#ffffff'); R(13, my - 1, 6, 1, D); R(13, my + 1, 6, 1, D); P(15, my, '#c8c8d0'); P(16, my, '#c8c8d0'); }
  }
  if (ex === 'enfado' || ex === 'berro'){
    const ce = esc(t.hair, .1);
    R(9, ey - 4, 5, 3, S); R(18, ey - 4, 5, 3, S);
    P(9, ey - 3, ce); P(10, ey - 3, ce); P(11, ey - 2, ce); P(12, ey - 2, ce); P(13, ey - 1, ce);
    P(22, ey - 3, ce); P(21, ey - 3, ce); P(20, ey - 2, ce); P(19, ey - 2, ce); P(18, ey - 1, ce);
    if (ex === 'berro'){ const ab = fr % 2; R(13, my - 1, 6, 4 + ab, D); R(14, my, 4, 1, '#ffffff'); R(14, my + 2 + ab, 4, 1, '#e05a6a'); P(13, my - 1, S); P(18, my - 1, S); }
    else { R(14, my, 4, 1, D); P(13, my + 1, D); P(18, my + 1, D); }
    const bl = mix(S, '#ff3a4a', .45); R(8, ey + 5, 3, 1, bl); R(21, ey + 5, 3, 1, bl);
    const v = '#e8303a', k = fr % 2;
    if (k){ for (const [x, y] of [[21, 6], [22, 6], [24, 6], [25, 6], [20, 7], [26, 7], [23, 8], [20, 9], [26, 9], [21, 10], [22, 10], [24, 10], [25, 10]]) P(x, y0 + y, v); }
    else { P(22, y0 + 7, v); P(24, y0 + 7, v); P(23, y0 + 8, v); P(22, y0 + 9, v); P(24, y0 + 9, v); P(21, y0 + 8, v); P(25, y0 + 8, v); }
    if (fr % 4 > 1){ const yy = y0 + 13 - (fr % 2) * 2; for (const x of [1, 28]){ R(x, yy, 3, 2, 'rgba(255,255,255,.85)'); R(x + (x < 10 ? -1 : 1), yy - 2, 2, 2, 'rgba(255,255,255,.6)'); } }
  }
  if (ex === 'desespero'){   /* cellas en tellado, ollos ao ceo, boca torta e bágoas */
    const ce = esc(t.hair, .1), D2 = '#1d1410';
    R(9, ey - 4, 5, 3, S); R(18, ey - 4, 5, 3, S);
    P(9, ey - 1, ce); P(10, ey - 2, ce); P(11, ey - 2, ce); P(12, ey - 3, ce); P(13, ey - 4, ce);
    P(22, ey - 1, ce); P(21, ey - 2, ce); P(20, ey - 2, ce); P(19, ey - 3, ce); P(18, ey - 4, ce);
    for (const ox of [10, 19]){ R(ox - 1, ey - 1, 5, 5, S); R(ox, ey, 3, 3, '#ffffff'); R(ox + 1, ey, 1, 2, D2); R(ox, ey + 3, 3, 1, Sd); }
    R(13, my, 6, 2, D); P(13, my - 1, D); P(18, my - 1, D); R(14, my + 1, 4, 1, '#e05a6a');
    const az = '#7ec8f8', dy = (fr % 4) * 2; R(10, ey + 4 + dy, 1, 2, az); P(10, ey + 6 + dy, '#c8ecff'); R(21, ey + 5 + ((fr + 2) % 4) * 2, 1, 2, az);
    const lz = '#6a8ae0'; for (const x of [12, 15, 18]) R(x, y0 + 7, 1, 3 + (fr % 2), lz);
  }
  if (ex === 'susto'){
    for (const ox of [10, 19]){ R(ox - 1, ey - 1, 5, 6, '#ffffff'); if (fr % 2) R(ox + 1, ey + 1, 1, 2, '#1d1410'); else { R(ox, ey + 1, 3, 2, '#1d1410'); P(ox, ey + 1, '#ffffff'); } }
    R(10, ey - 4, 3, 1, esc(t.hair, .15)); R(19, ey - 4, 3, 1, esc(t.hair, .15));
    R(14, my - 1, 4, 4, D); R(15, my, 2, 2, '#e05a6a'); P(14, my - 1, S); P(17, my - 1, S); P(14, my + 2, S); P(17, my + 2, S);
    const az = '#6a8ae0'; for (const x of (fr % 2 ? [12, 15, 18] : [11, 14, 17, 20])) R(x, y0 + 8 + (fr % 2), 1, 3, az);
    if (fr % 2){ R(14, my - 1, 4, 4, S); R(14, my, 4, 3, D); R(15, my + 1, 2, 1, '#e05a6a'); }
    R(8, ey + 5, 3, 1, mix(S, '#a8c8f0', .5)); R(21, ey + 5, 3, 1, mix(S, '#a8c8f0', .5));
  }
}

const cache = {};
/* os sprites gardados non cambian: o seu toDataURL calcúlase unha soa vez (os globos de fala pídeno moitas veces) */
const memoURL = c => { const o = c.toDataURL.bind(c); let u = null; c.toDataURL = (...a) => a.length ? o(...a) : (u || (u = o())); return c; };
/* ---- sprites gardados no móbil entre visitas: a portada non ten que volver debuxar a familia ----
   a clave leva a marca de versión deste ficheiro, así que calquera cambio nos personaxes descarta o gardado */
const SPRV = 'np-spr-' + (((document.currentScript && document.currentScript.src) || '').split('v=')[1] || '0');
const novos = [];
function restaurar(){
  let o = null; try { o = JSON.parse(localStorage.getItem(SPRV) || 'null'); } catch (e){ }
  if (!o) return Promise.resolve();
  return Promise.all(Object.entries(o).map(([k, u]) => { const im = new Image(); im.src = u;
    return im.decode().then(() => { if (cache[k]) return; const c = hdCanvas(34, 50), g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(im, 0, 0); g.setTransform(HD, 0, 0, HD, 0, 0); cache[k] = memoURL(c); }).catch(() => {}); }));
}
function gardar(){
  try {
    for (let i = localStorage.length - 1; i >= 0; i--){ const k = localStorage.key(i); if (k && k.startsWith('np-spr-') && k !== SPRV) localStorage.removeItem(k); }
    let o = {}; try { o = JSON.parse(localStorage.getItem(SPRV) || '{}') || {}; } catch (e){ }
    let n = 0; for (const k of novos.splice(0)) if (cache[k] && !o[k] && Object.keys(o).length < 90){ o[k] = cache[k].toDataURL(); n++; }
    if (n) localStorage.setItem(SPRV, JSON.stringify(o));
  } catch (e){ }
}
function sprite(id, paso = 0, expr, fr = 0, pose){
  const k = id + paso + (expr || '') + fr + (pose || ''); if (cache[k]) return cache[k];
  novos.push(k);
  const c = hdCanvas(34, 50);
  corpo(c.getContext('2d'), T[id], paso, expr, fr, pose);
  return cache[k] = memoURL(contorno(c, null, HD));
}
function cara(id, expr, fr = 0, pose){
  const k = 'c' + id + (expr || '') + fr + (pose || ''); if (cache[k]) return cache[k];
  const s = sprite(id, 0, expr, fr, pose), y0 = y0De(T[id]);
  return cache[k] = memoURL(recorta(s, 0, y0, 34, 28));
}
/* ---- vista de perfil (fases de avance lateral): mira á dereita, proporcións do xogo pero con rostro e corpo de perfil humano ----
   o = {k: paso 0..3, accion: 'salto'|'accion'|'rehab'|'golpe'|'quieta', expr, t: trazos extra, extra(F, m), flags}
   trazos opcionais: abrigo, bufanda, gorro, boina, sombreiro, mochila, auriculares, corpulento, saia */
const tonP = (c, nx, ny) => { const v = -(nx * .65 + ny * .5); return v > .62 ? cla(c, .3) : v > .38 ? cla(c, .17) : v > .16 ? cla(c, .07) : v < -.8 ? esc(c, .32) : v < -.56 ? esc(c, .22) : v < -.32 ? esc(c, .12) : c; };
function perfilCorpo(g, t, o){
  const tl = TALLAS[t.talla || 'adulto'], y0b = y0De(t), k = (o.k || 0) % 4, ac = o.accion || '';
  const pasa = ac === 'quieta' || (!ac && k % 2 === 1), bob = !ac && k % 2 === 1 ? -1 : ac === 'salto' ? -1.5 : 0;
  const y0 = y0b + bob, yT = y0 + 24, yL = yT + tl.th, yZ = yL + tl.lh - bob - (ac === 'salto' ? 2 : 0);
  const F = pintor(g, 1, 1), {P, R, E, B, p} = F;
  /* máscara con caixa: pinta medios píxeles onde fn é certo, con luz de arriba á esquerda */
  const MB = (fn, c, x0, ya, x1, yb, cx, cy, rx, ry, plano) => { for (let y = Math.floor(ya * 2) / 2; y < yb; y += .5) for (let x = Math.floor(x0 * 2) / 2; x < x1; x += .5) if (fn(x + .25, y + .25)) p(x, y, typeof plano === 'function' ? plano(c, (x + .25 - cx) / rx, (y + .25 - cy) / ry) : plano ? c : tonP(c, (x + .25 - cx) / rx, (y + .25 - cy) / ry)); };
  const dSeg = (x, y, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], L2 = vx * vx + vy * vy || 1, s = Math.max(0, Math.min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / L2)); return [Math.hypot(x - a[0] - vx * s, y - a[1] - vy * s), s]; };
  const membro = (a, b, r1, r2, c, plano) => MB((x, y) => { const [d, s] = dSeg(x, y, a, b); return d <= r1 + (r2 - r1) * s; }, c, Math.min(a[0], b[0]) - 3, Math.min(a[1], b[1]) - 3, Math.max(a[0], b[0]) + 3, Math.max(a[1], b[1]) + 3, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(2.5, Math.abs(a[0] - b[0]) / 2 + r1), Math.max(2.5, Math.abs(a[1] - b[1]) / 2 + r1), plano);
  const S = t.skin, SW = mix(S, '#c25a48', .5), Sd = mix(S, SW, .3),
    tonS = (c, nx, ny) => { const v = -(nx * .6 + ny * .45); return v > .55 ? cla(c, .2) : v > .3 ? cla(c, .1) : v < -.75 ? mix(c, SW, .32) : v < -.5 ? mix(c, SW, .18) : c; },
    H = t.hair, Hd = esc(H, .26), Hl = t.hl || cla(H, .4), C = t.abrigo || t.top, Cb = esc(C, .3), BX = t.baixo;
  const neno = t.talla === 'neno' || t.talla === 'bebe' || t.talla === 'nena', fl = o.flags || '';
  const lab = t.labios || (t.muller ? '#c8606a' : '#b06058');
  /* ---- poses ---- */
  let aF = [-.6, 0, .6, 0][k], aB = -aF, dF = [4.2, .6, -4.2, .6][k], dB = -dF + (k % 2 ? -1.2 : 0), bend = .5;
  if (pasa){ dF = 1.2; dB = -1; aF = .12; aB = -.12; }
  if (ac === 'salto'){ aF = 2.1; aB = 2.5; dF = 4; dB = -3.5; bend = .2; }
  if (ac === 'accion'){ aF = 1.6; aB = -.25; dF = 1.6; dB = -1.4; bend = -.15; }
  if (ac === 'rehab'){ aF = 1.25; aB = 1.05; dF = 2.2; dB = -1.2; bend = .55; }
  if (ac === 'golpe'){ aF = -1; aB = -1.4; dF = 2.4; dB = -2; bend = .9; }
  const ombro = [16, yT + 2.2], la = tl.th * .45 + .2, lf = tl.th * .42 + .2;
  const brazo = (a, cor, pel, fondo) => {
    const b2 = a + Math.max(0, a) * .35 + bend, cot = [ombro[0] + Math.sin(a) * la, ombro[1] + Math.cos(a) * la], man = [cot[0] + Math.sin(b2) * lf, cot[1] + Math.cos(b2) * lf];
    const curta = t.manga === 'curta' && !t.abrigo;
    membro(ombro, cot, 1.9, 1.7, curta ? pel : cor, fondo); if (curta) membro(ombro, [ombro[0] + Math.sin(a) * 2.6, ombro[1] + Math.cos(a) * 2.6], 2.1, 2, cor, fondo);
    membro(cot, man, 1.7, 1.45, curta ? pel : cor, fondo);
    if (!curta){ const pu = [cot[0] + Math.sin(b2) * (lf - 1.2), cot[1] + Math.cos(b2) * (lf - 1.2)]; membro(pu, [pu[0] + Math.sin(b2) * .6, pu[1] + Math.cos(b2) * .6], 1.6, 1.6, esc(cor, .22), true); }
    E(man[0] + Math.sin(b2) * .7, man[1] + Math.cos(b2) * .7, 1.7, 1.8, pel, true); p(man[0] + Math.sin(b2) * .7 + .8, man[1] - .3, cla(pel, .12)); p(man[0] + Math.sin(b2) * 1.6, man[1] + Math.cos(b2) * 1.9, esc(pel, .22));
    return [man[0] + Math.sin(b2) * .8, man[1] + Math.cos(b2) * .8];
  };
  const perna = (d, cor, zap, alza, fondo) => {
    const hip = [15.5, yL - 1], L = yZ - yL + 1.5 - alza, pe = [15.5 + d, yL - 1 + L], kb = d < 0 ? 1.4 : .5 + alza * .5, xo = [15.5 + d * .55 + kb, yL - 1 + L * .5 - alza * .2];
    membro(hip, xo, 2.3, 2.1, cor, fondo); membro(xo, pe, 2.1, 1.8, cor, fondo);
    if (!t.saia && !t.vestido) p(xo[0] + 1.2, xo[1], esc(cor, .18));
    /* zapato: talón atrás e punta diante */
    const zx = pe[0], zy = pe[1];
    B(zx - 2.2, zy - .5, 5.4, 2.6, zap, 1.2, fondo); E(zx + 2.6, zy + .9, 1.6, 1.3, zap, fondo); R(zx - 2.3, zy + 1.8, 6.4, .6, esc(zap, .4)); p(zx + 1, zy - .2, cla(zap, .45)); p(zx + 2, zy, cla(zap, .3));
    if (t.talla === 'neno') R(zx - 1.8, zy - 2.5, 3.6, 2, S);
  };
  /* ---- detrás de todo: pelo longo, mochila, brazo e perna do fondo ---- */
  const longo = {longo: 15, longoRaia: 15, melena: 5, loura: 4}[t.pelo] || 0;
  const cy = y0 + 12.5, crx = 9.6, cry = 9.8, cr = (x, y, k2 = 1) => { const nx = (x - 15) / (crx * k2), ny = (y - cy) / (cry * k2); return nx * nx + ny * ny <= 1; };
  if (longo){ const yb = y0 + 21 + longo;
    MB((x, y) => { if (y < y0 + 9) return false; const s = Math.max(0, (y - y0 - 9) / (yb - y0 - 9)); const xa = 5.2 + s * 2.4 + Math.sin(y * .5) * .3, xb = 16 - s * 2.2; return x >= xa && x <= xb && y <= yb - (Math.floor(x * 2) % 3 ? 0 : 1); }, Hd, 4, y0 + 8, 17, yb + 1, 10, y0 + 20, 6, 14);
    for (const x0 of [7, 9.5, 12, 14]) for (let y = y0 + 11; y < yb - 1; y += .5) p(x0 + Math.sin((y + x0) * .4) * .6 - (y - y0 - 11) * .04, y, esc(Hd, .2)); }
  if (t.pelo === 'recollido'){ E(6.2, y0 + 12, 3.4, 3.8, H); p(5.5, y0 + 10.5, Hl); }
  if (t.mochila){ B(5.5, yT + 1, 6.5, tl.th - 1, t.mochila, 2); R(6.5, yT + 3, 4.5, .6, esc(t.mochila, .3)); R(11, yT + 1, 1, tl.th - 2, esc(t.mochila, .35)); }
  if (!fl.includes('sinB')) brazo(aB, Cb, Sd, true);
  if (!t.vestido || !t.longo) perna(dB, esc(t.vestido || t.saia ? (t.medias || S) : BX, .22), esc(t.zap, .18), ac === 'salto' ? 3.5 : 0, true);
  /* ---- torso (con peito, cintura e cadeiras; abrigo longo se o hai) ---- */
  const ex = t.extraTop || 0, gordo = t.corpulento ? 2.2 : 0, yF = t.abrigo ? yL + Math.min(6, tl.lh - 2) : yL + ex;
  const frente = y => { const s = (y - yT) / tl.th; let x = 20.6 + (t.muller && s > .15 && s < .5 ? Math.sin((s - .15) / .35 * Math.PI) * 1 : 0) - (s > .5 && s < .85 ? .6 : 0) + gordo * Math.sin(Math.min(1, Math.max(0, (s - .3) / .7)) * Math.PI * .8); if (y < yT + 1.5) x -= (yT + 1.5 - y) * 1.3; if (t.abrigo && y > yL) x += (y - yL) * .25; return x; };
  const atras = y => 11.6 - gordo * .3 + (y < yT + 2 ? (yT + 2 - y) * .9 : 0) - (t.abrigo && y > yL ? (y - yL) * .3 : 0);
  if (t.vestido){ const yV = t.longo ? yZ + 1 : yL + 3; MB((x, y) => y >= yT && y < yV && x >= atras(Math.min(y, yL)) - Math.max(0, y - yL) * .5 && x <= frente(Math.min(y, yL)) + Math.max(0, y - yL) * .6, t.top, 8, yT, 25, yV, 16, (yT + yV) / 2, 7, (yV - yT) / 1.6); }
  else MB((x, y) => y >= yT && y < yF && x >= atras(y) && x <= frente(y), C, 8, yT, 26, yF, 16, (yT + yF) / 2, 6.5, (yF - yT) / 1.6);
  if (t.saia && !t.vestido) MB((x, y) => y >= yL - 2 && y < yL + 3.5 && x >= 10.6 - (y - yL) * .4 && x <= 21 + (y - yL) * .5, t.saia, 8, yL - 2, 25, yL + 4, 16, yL, 6, 3);
  if (!t.vestido){ R(12.2, yT + 3, .5, tl.th - 5, cla(C, .14)); if (!t.abrigo) R(12, yL + ex - 1.5, 8.5, .8, esc(C, .16)); }
  if (t.abrigo){ for (let y = yT + 4; y < yF - 1; y += 3.5) E(frente(y) - 1.2, y, .5, .5, '#e8d8a8', true); R(frente(yL) - 2, yL - 2, 1.5, 1.5, esc(C, .2)); R(atras(yF - 1), yF - 1, frente(yF - 1) - atras(yF - 1), .6, esc(C, .3)); }
  if (t.kimono){ R(11.6, yL - 3, 9.5, 2.5, t.cinto || esc(C, .2)); for (let y = 0; y < 8; y++) R(18 - y * .5, yT + y, 1.5, .6, '#ffffff'); }
  if (t.patron === 'motas') for (let y = yT + 2; y < yL - 1; y++) for (let x = 12; x < 21; x++) if ((x * 5 + y * 3) % 9 === 0) P(x, y, t.patCor);
  if (t.patron === 'raias'){ for (let y = yT + 2; y < yL - 1; y += 3) R(12, y, 8.5, .7, t.patCor); }
  if (t.patron === 'xaspeado'){ const pal = t.xersei.map(c => mix(c, C, .25)); for (let y = yT + 1, k = 0; y < yL - 1; y += 2, k++) R(atras(y) + .4, y, frente(y) - atras(y) - .4, 2, pal[k % pal.length]); }
  if (t.letra) R(16.5, yT + 3, 2.5, 3, t.letra);
  switch (t.colo){
    case 'traxe': MB((x, y) => y >= yT && y < yT + 6.5 && x >= frente(y) - 2.6 + (y - yT) * .15 && x <= frente(y) - .1, t.camisa, 15, yT, 24, yT + 7, 0, 0, 1, 1, true); R(frente(yT + 3) - 3, yT + 1, .6, 6, cla(C, .25)); p(frente(yT + 8) - 1, yT + 8, cla(C, .4)); p(frente(yT + 10) - 1, yT + 10, cla(C, .4)); break;
    case 'camisa': B(17, yT - .5, 4, 2.5, t.gola || '#ffffff', 1); for (let y = yT + 3; y < yL - 1; y += 3) p(frente(y) - .8, y, '#d8d0c0'); break;
    case 'polo': B(16.5, yT - .5, 4.5, 2.5, cla(C, .25), 1); break;
    case 'v': MB((x, y) => y >= yT && y < yT + 3 && x > frente(y) - 2 + (y - yT) * .5 && x <= frente(y), Sd, 15, yT, 24, yT + 3, 0, 0, 1, 1, true); break;
    case 'barco': R(15.5, yT, 4.5, .8, Sd); break;
  }
  if (t.colar) for (let x = 17; x <= 20.5; x += .5) p(x, yT + .8 + (x - 17) * .45, t.colar);
  if (!t.vestido || !t.longo) perna(dF, t.vestido || t.saia ? (t.medias || S) : BX, t.zap, ac === 'salto' ? 4.5 : 0);
  if (t.abrigo) MB((x, y) => y >= yL - 1 && y < yF && x >= atras(y) && x <= frente(y), C, 8, yL - 1, 26, yF, 16, yL + 2, 6.5, 4);
  if (t.vestido && !t.longo) MB((x, y) => y >= yL - 2 && y < yL + 3 && x >= 10.4 - (y - yL) * .4 && x <= 21.4 + (y - yL) * .5, t.top, 8, yL - 2, 25, yL + 3, 16, yL, 6, 3);
  /* ---- pescozo e cabeza de perfil ---- */
  MB((x, y) => y >= y0 + 20 && y < yT + 1 && x >= 14.6 && x <= 19.6 - (y - y0 - 20) * .1, Sd, 14, y0 + 20, 21, yT + 1, 16, yT - 1, 3, 3, true);
  R(15, yT - .5, 4.6, .6, mix(S, SW, .5));
  const FR = [[5, 19.5], [6, 21.6], [7, 23], [8, 23.9], [9, 24.5], [10, 24.9], [11, 25.1], [12, 25.3], [13, 25.5], [14, 25.3], [15, 25.6], [16, 26.4], [17, 27.2], [17.8, 27.6], [18.5, 26.8], [19, 25.6], [19.6, 25.7], [20.2, 25.2], [20.8, 25.5], [21.5, 25.1], [22.3, 24.2], [23, 22.6], [23.6, 20]];
  const fx = yy => { const r = yy - y0; if (r <= FR[0][0]) return 0; for (let i = 1; i < FR.length; i++) if (r <= FR[i][0]){ const [a1, b1] = FR[i - 1], [a2, b2] = FR[i]; return b1 + (b2 - b1) * (r - a1) / (a2 - a1); } return 0; };
  const cabeza = (x, y) => cr(x, y) || (y >= y0 + 5 && y <= y0 + 23.6 && x >= 13 && x <= fx(y) && (y <= y0 + 19.5 || x >= 15.2 + (y - y0 - 19.5) * 1.5));
  MB(cabeza, S, 4, y0 + 2, 29, y0 + 25, 15, y0 + 12, 12, 13, tonS);
  const ey = y0 + 13.5, my = y0 + 20.2, ir = t.ollo;
  /* orella */
  E(15.3, y0 + 15.6, 1.7, 2.5, Sd, true); p(15.3, y0 + 15.5, mix(S, SW, .7)); p(15.8, y0 + 14.5, mix(S, SW, .5)); p(14.8, y0 + 14, cla(S, .12));
  /* ollo de perfil, cella e pestanas */
  const risa = o.expr === 'risa' || o.expr === 'chisca', berro = o.expr === 'berro';
  if (risa){ p(21.5, ey + 1.5, '#1d1410'); p(22, ey + 1, '#1d1410'); p(22.5, ey + 1, '#1d1410'); p(23, ey + 1.5, '#1d1410'); }
  else { const ah = berro ? 4 : 3.5; R(21.2, ey, 2.1, ah, esc(ir, .4)); R(21.2, ey + .5, 2.1, 2, ir); p(21.7, ey + 1.5, '#140c0a'); p(22.2, ey + 1, '#140c0a'); p(21.2, ey + .5, '#ffffff'); p(22.2, ey + 2.5, cla(ir, .4)); R(23.3, ey + .5, .7, ah - 1, '#f4f0ec'); p(23.3, ey + .5, '#ffffff');
    R(21.3, ey - .5, 2.9, .6, '#1d1410'); p(21.6, ey + ah, mix(S, ir, .2));
    if (t.muller){ p(24.1, ey - .9, '#1d1410'); p(24.5, ey - 1.3, '#1d1410'); p(23.8, ey - 1.1, '#1d1410'); } }
  R(21, ey - 2.4, 3.4, .7, esc(H, .1)); p(24.3, ey - 2, esc(H, .1)); p(20.6, ey - 2, esc(H, .15));
  /* nariz, boca e queixo */
  p(26.6, y0 + 18.3, mix(S, SW, .55)); p(26, y0 + 18.8, mix(S, SW, .4)); p(25.2, y0 + 19.2, mix(S, SW, .3)); p(26.6, y0 + 16.5, cla(S, .16));
  if (berro){ R(24.2, my - .6, 1.5, 1.6, '#5a1a20'); p(24.7, my + .4, '#e05a6a'); }
  else if (risa){ R(23.8, my - .5, 1.9, 1.1, '#5a1a20'); R(24.2, my - .5, 1.3, .4, '#ffffff'); p(23.5, my - .8, esc(S, .3)); }
  else { const lb = mix(lab, S, .35); R(24.6, my - .3, 1, .5, lb); R(24.4, my + .2, 1.1, .5, esc(lb, .1)); p(23.9, my, esc(lb, .4)); }
  p(24.4, y0 + 22.2, cla(S, .14));
  R(20, ey + 3.5, 2.4, .8, mix(S, '#ff7a8a', risa ? .4 : .26));
  if (t.rugas){ p(20.2, ey + 1.5, mix(S, SW, .45)); p(23.5, ey + 2.8, mix(S, SW, .45)); }
  if (t.barba){ const sb = mix(S, t.barba, t.barbaLeve ? .6 : .72); MB((x, y) => cabeza(x, y) && y >= y0 + 17 && x >= 16.5 && !(y < my + .8 && x > 23.6) && (y > y0 + 18.5 || x < 20), sb, 15, y0 + 16, 28, y0 + 25, 21, y0 + 21, 5, 4);
    R(23.8, my - 1, 2, .7, t.barbaLeve ? sb : t.barba); if (!t.barbaLeve) for (let x = 18; x <= 24; x += 1.5) p(x, y0 + 22.5, mix(S, t.barba, .9)); }
  /* lentes de perfil */
  if (t.lentes){ const c = t.lentes.c; R(21, ey - 1, 3.6, .6, c); R(21, ey + 3, 3.6, .5, mix(c, S, .5)); R(24.2, ey - 1, .6, 4.5, c); R(15.8, ey - .3, 5.3, .6, c); p(23.4, ey, 'rgba(255,255,255,.7)'); }
  if (t.aros && !longo){ p(15.3, y0 + 18.3, t.aros); p(15.3, y0 + 18.8, t.aros); }
  /* ---- pelo de perfil ---- */
  const cubre = longo || t.pelo === 'rizo' || t.pelo === 'loura';
  const veCara = (x, y) => (y >= y0 + (t.pelo === 'tupe' || t.pelo === 'degradado' || t.pelo === 'gris' ? 6.8 : 8) + Math.max(0, 21 - x) * .45 && x >= (cubre ? 16.8 : 16.2)) || (y >= y0 + 17.5 && x >= (cubre ? 16.4 : 15.4)) || (!cubre && x >= 13.2 && x <= 17.4 && y >= y0 + 12.4 && y <= y0 + 18.8);
  const fr = {longoRaia: 0, longo: 1, melena: 2, loura: 2, bebe: 0, rizosNeno: 1.5}[t.pelo] || 0;
  const cabelo = (x, y) => { if (!cr(x, y, t.pelo === 'rizo' || t.pelo === 'loura' || t.pelo === 'rizosNeno' ? 1.1 : 1.05) && !(cubre && x < 17 && y < y0 + 20 && x > 9 && cr(x, y - 3, 1.05))) return false;
    if (fr && x >= 18 && x <= 24.6 && y < y0 + 8 + fr * (1 - (x - 18) / 7)) return true;   // franxa
    if (y > y0 + 20.5 && x > 12) return false;
    return !veCara(x, y) && x < 25.5; };
  const hy = t.pelo === 'bebe' ? 0 : 1;
  if (hy) MB(cabelo, H, 3, y0 + 1, 27, y0 + 24, 13, y0 + 6, 12, 12);
  if (t.pelo === 'rizo' || t.pelo === 'rizosNeno') for (const [x, y] of [[8, 5], [12, 2.5], [17, 2], [21.5, 4], [6, 11], [6.5, 17], [10, 20]]) E(x, y0 + y, 2.4, 2.2, H);
  if (t.pelo === 'tupe') E(21.5, y0 + 4.2, 4.6, 2.5, H);
  if (t.pelo === 'revolto'){ E(19, y0 + 4.2, 5.4, 2.2, H); E(22.5, y0 + 3.2, 1.8, 1.1, H); }
  if (t.pelo === 'degradado' || t.pelo === 'gris' || t.pelo === 'revolto') MB((x, y) => cabelo(x, y) && y > y0 + 9 && x > 9 && x < 17.5, t.lado || cla(H, .2), 9, y0 + 9, 18, y0 + 21, 13, y0 + 15, 4, 6, true);
  if (t.pelo === 'loura') for (const [x, y] of [[6, 19], [9, 21.5], [12, 21]]) E(x, y0 + y, 2.4, 2, H);
  if (t.pelo === 'bebe'){ for (const [x, y] of [[15, 3], [19, 4], [11, 5]]) E(x, y0 + y, 1.6, 1.2, H); }
  /* mechas e brillo */
  if (hy){ for (let a = -2.5; a < -1; a += .09){ const x = 15 + Math.cos(a) * 7.4, y = cy + Math.sin(a) * 7.6; if (cabelo(x, y) && Math.floor(a * 20) % 3) p(x, y, cla(H, .12)); }
    for (const [a0, a1, r0] of [[-3, -1.4, 5.5], [-2.8, -1.7, 8.4], [-3.3, -2.4, 3.6]]) for (let a = a0; a < a1; a += .08){ const x = 15 + Math.cos(a) * r0, y = cy + Math.sin(a) * r0; if (cabelo(x, y)) p(x, y, esc(H, .18)); }
    if (cubre) for (let y = y0 + 12; y < y0 + 20; y += .5) p(13.5 + Math.sin(y * .6) * .4, y, esc(H, .2));
    p(13, y0 + 4, Hl); p(16.5, y0 + 3.2, Hl); p(19.5, y0 + 4.2, Hl); }
  /* ---- complementos ---- */
  if (t.gorro){ const c = t.gorro; MB((x, y) => cr(x, y, 1.08) && y < y0 + 8.5 - (x > 20 ? (x - 20) * .3 : 0), c, 4, y0, 27, y0 + 9, 14, y0 + 4, 10, 6); R(5.4, y0 + 6.6, 19.5, 2.2, esc(c, .15)); for (let x = 6; x < 24.5; x += 1.5) p(x, y0 + 7.2, esc(c, .3)); E(8, y0 + .8, 2.6, 2.4, '#f4f0e6'); }
  if (t.boina){ MB((x, y) => { const nx = (x - 15.5) / 11, ny = (y - y0 - 4.5) / 4; return nx * nx + ny * ny <= 1 && y < y0 + 6.5; }, t.boina, 3, y0, 28, y0 + 7, 14, y0 + 3, 10, 4); p(15.5, y0 + .3, esc(t.boina, .3)); }
  if (t.sombreiro){ const c = t.sombreiro; B(8, y0 - 1, 14, 7, c, 2.5); R(4, y0 + 5.5, 22.5, 1.8, esc(c, .1)); R(8, y0 + 3.8, 14, 1.4, t.cinta || esc(c, .45)); }
  if (t.auriculares){ const c = t.auriculares; for (let a = -2.9; a < -.9; a += .08) p(15.3 + Math.cos(a) * 9.6, y0 + 15 + Math.sin(a) * 12.4, c); E(15.3, y0 + 15.6, 2.4, 3, c); p(14.8, y0 + 14.6, cla(c, .4)); }
  if (t.bufanda){ const c = t.bufanda, c2 = t.bufanda2 || '#f4f0e6'; B(13.6, yT - 2, 8, 3.4, c, 1.3); for (let x = 14.5; x < 21; x += 2) R(x, yT - 1.8, .7, 3, c2);
    const voa = !ac && !pasa; MB((x, y) => voa ? y >= yT - 1 && y < yT + 2.2 && x >= 7 - (k === 0 ? 1 : 0) && x <= 14.5 && Math.abs(y - (yT + .4 + Math.sin(x * .9 + k) * .6)) < 1.1 : y >= yT && y < yT + 7 && x >= 18.8 && x <= 21, c, 6, yT - 2, 22, yT + 8, 13, yT + 2, 6, 4, true);
    R(voa ? 6.5 : 18.8, voa ? yT + 1 : yT + 6.6, voa ? 1 : 2.2, voa ? 1.2 : .8, c2); }
  /* brazo de diante */
  const man = fl.includes('sinF') ? [ombro[0] + 2, yL] : brazo(aF, C, S);
  if (t.baston && !ac){ B(man[0] + .5, man[1] - 1, 1.6, yZ + 3 - man[1], '#6a2a34', .8); P(man[0] + .5, man[1] + 5, '#f2c14e'); }
  if (o.extra) o.extra(F, {y0, yT, yL, yZ, ey, my, th: tl.th, man, ombro, t, k, ac, cy, cr, MB, membro});
}
const cacheP = {};
function perfil(id, o = {}){
  const kk = o.chave ? id + JSON.stringify([o.k, o.accion, o.expr, o.flags, o.chave]) : null;
  if (kk && cacheP[kk]) return cacheP[kk];
  const t = o.t ? Object.assign({}, T[id], o.t) : T[id];
  const c = hdCanvas(34, 50);
  perfilCorpo(c.getContext('2d'), t, o);
  contorno(c, null, HD);
  if (kk) cacheP[kk] = c;
  return c;
}
const urls = {};
NPR.T = T; NPR.mk = mk; NPR.x2 = x2; NPR.contorno = contorno; NPR.mix = mix; NPR.esc = esc; NPR.cla = cla;
NPR.sprite = sprite; NPR.restaurar = restaurar; NPR.gardarSprites = gardar; NPR.perfil = perfil; NPR.cara = cara; NPR.hdCanvas = hdCanvas; NPR.recorta = recorta; NPR.HD = HD;
NPR.medidas = id => { const t = T[id], tl = TALLAS[t.talla || 'adulto'], y0 = y0De(t), yT = y0 + 24, yL = yT + tl.th; return {t, y0, yT, yL, yZ: yL + tl.lh, th: tl.th}; };
/* tamaño relativo: os nenos son un chisco máis pequenos (Atenea máis ca Leo) */
/* número = mesma escala en ancho e alto; [ancho, alto] cando difiren */
NPR.tam = {alfonso: [.936, .918], aurea: .9, isa: [.882, .9], aurita: .88, sofia: [.833, .85], leo: .8, atenea: .7, adrian: [.969, .95], guillermo: [.98, 1], bisavo: [.96, .95], iris: [.98, 1]};
NPR.kw = id => { const v = NPR.tam[id]; return v == null ? 1 : Array.isArray(v) ? v[0] : v; };
NPR.kh = id => { const v = NPR.tam[id]; return v == null ? 1 : Array.isArray(v) ? v[1] : v; };
NPR.k = NPR.kh;
/* debuxa un sprite á escala da persoa, cos pés en (xc, yp) */
NPR.pinta = (g, sp, id, xc, yp, k) => { const w = Math.round(sp.width * (k || NPR.kw(id))), h = Math.round(sp.height * (k || NPR.kh(id))); g.drawImage(sp, Math.round(xc - w / 2), Math.round(yp - h), w, h); };
/* fotogramas de saúdo para as imaxes (Aurita saúda levantando o bolso) */
NPR.urlSaudo = (id, fr) => urls['s' + id + fr] || (urls['s' + id + fr] = (id === 'aurita' ? sprite(id, 0, fr ? 'chisca' : undefined, 0, 'bolsoArriba') : sprite(id, 0, undefined, fr, 'saudo')).toDataURL());
NPR.url = (id, tipo = 'corpo') => urls[tipo + id] || (urls[tipo + id] = (tipo === 'cara' ? cara(id) : sprite(id)).toDataURL());

/* ---- roupa de Nadal para a foto da cea (Fase 11 e escenas finais) ----
   Verónica e Adrián: xersei e diadema de elfo; Sofía, Isa e Isidro: xersei e gorro de Papá Noel; Aurita: diadema de raíña de xeo;
   Iris, Alfonso, Atenea e Leo: motivos de reno co nariz vermello (debuxo xenérico); Guillermo: diadema de árbore; Áurea: diadema de copo de neve. */
const NADAL = {veronica: 'elfo', adrian: 'elfo', sofia: 'noel', isa: 'noel', isidro: 'noel', aurita: 'xeo', iris: 'reno', alfonso: 'reno', atenea: 'reno', leo: 'reno', guillermo: 'arbore', aurea: 'copo'};
const ROUPA_NADAL = {elfo: {top: '#2a9a4a', patron: null, letra: null}, noel: {top: '#d22a2e', patron: 'motas', patCor: '#ffffff', letra: null}, reno: {top: '#8a5a36', patron: 'motas', patCor: '#f4e8d0', letra: null}};
function sobreNadal(g, tipo, y0, t){
  const st = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; };
  const diadema = c => { st(c, 1.1); g.beginPath(); g.ellipse(16, y0 + 10, 10.2, 8.4, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); };
  if (tipo === 'elfo'){
    g.fillStyle = t.skin; for (const s of [-1, 1]){ g.beginPath(); g.moveTo(16 + s * 9.6, y0 + 12); g.lineTo(16 + s * 13.2, y0 + 8.4); g.lineTo(16 + s * 9.8, y0 + 14.4); g.closePath(); g.fill(); }
    diadema('#c8302a'); g.fillStyle = '#2a9a4a'; g.beginPath(); g.moveTo(10, y0 + 4); g.quadraticCurveTo(16, y0 - 2, 22, y0 + 4); g.quadraticCurveTo(24, y0 - 4, 27, y0 - 5); g.quadraticCurveTo(19, y0 - 5, 10, y0 + 4); g.fill();
    g.fillStyle = '#c8302a'; g.fillRect(10, y0 + 3, 12, 1.6); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(27, y0 - 5, 1.3, 0, 7); g.fill(); }
  else if (tipo === 'noel'){
    g.fillStyle = '#d22a2e'; g.beginPath(); g.moveTo(7.5, y0 + 5); g.quadraticCurveTo(14, y0 - 6, 24, y0 - 3); g.quadraticCurveTo(28, y0 - 1, 28.5, y0 + 4); g.lineTo(24.5, y0 + 5); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(10, y0 + 3); g.quadraticCurveTo(14, y0 - 3, 20, y0 - 3); g.lineTo(18, y0 - 1); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(6.5, y0 + 3.6, 19, 3.2, 1.4); g.fill(); g.beginPath(); g.arc(28.5, y0 + 5, 2, 0, 7); g.fill(); g.fillStyle = '#e4e0d8'; g.fillRect(7, y0 + 6, 18, .6); }
  else if (tipo === 'reno'){
    diadema('#5a3a22'); st('#7a4a24', 1.2);
    for (const s of [-1, 1]){ g.beginPath(); g.moveTo(16 + s * 6, y0 + 4); g.lineTo(16 + s * 9, y0 - 4); g.lineTo(16 + s * 12, y0 - 7); g.moveTo(16 + s * 8.4, y0 - 2.4); g.lineTo(16 + s * 12.6, y0 - 2.6); g.moveTo(16 + s * 9.4, y0 - 4.6); g.lineTo(16 + s * 7.4, y0 - 8); g.stroke(); }
    g.fillStyle = '#e8262e'; g.beginPath(); g.arc(16, y0 + 17.4, 1.6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(15.3, y0 + 16.4, .7, .7); }
  else if (tipo === 'xeo'){
    diadema('#bfe8ff'); g.fillStyle = '#9ad8ff'; g.beginPath(); g.moveTo(8.5, y0 + 4.5);
    [[10, -1], [11.5, 3], [13.5, -4], [16, 1.5], [18.5, -4], [20.5, 3], [22, -1], [23.5, 4.5]].forEach(([x, y]) => g.lineTo(x, y0 + y)); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; for (const [x, y] of [[13.5, -3], [18.5, -3], [16, 0], [10, 0]]){ g.fillRect(x - .4, y0 + y, .8, 1.6); } g.fillStyle = '#e8f8ff'; g.beginPath(); g.arc(16, y0 + 2.6, 1.1, 0, 7); g.fill(); }
  else if (tipo === 'arbore'){
    diadema('#c8302a'); st('#6a6a72', .6); g.beginPath(); g.moveTo(16, y0 + 2); g.quadraticCurveTo(17.2, y0, 16, y0 - 2); g.stroke();
    g.fillStyle = '#2a8a3a'; g.beginPath(); g.moveTo(11.6, y0 - 1.6); g.lineTo(20.4, y0 - 1.6); g.lineTo(16, y0 - 10); g.closePath(); g.fill(); g.fillStyle = '#1e6a2a'; g.fillRect(12.4, y0 - 2, 8, .8);
    g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(16, y0 - 10.4, 1.3, 0, 7); g.fill(); for (const [x, y, c] of [[14.3, -4, '#e8262e'], [17.6, -5.6, '#5ab0ff'], [16.6, -3, '#ffd23a']]){ g.fillStyle = c; g.beginPath(); g.arc(x, y0 + y, .7, 0, 7); g.fill(); } }
  else if (tipo === 'copo'){
    diadema('#9ad0f0'); st('#ffffff', .9); const cx = 16, cy = y0 - 4;
    for (let a = 0; a < 6; a++){ const an = a * Math.PI / 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(an) * 4.4, cy + Math.sin(an) * 4.4); g.moveTo(cx + Math.cos(an) * 2.6, cy + Math.sin(an) * 2.6); g.lineTo(cx + Math.cos(an + .5) * 3.6, cy + Math.sin(an + .5) * 3.6); g.stroke(); }
    st('#9ad0f0', .5); g.beginPath(); g.moveTo(cx, y0 + 2); g.lineTo(cx, cy + 3); g.stroke(); }
}
NPR.tipoNadal = id => NADAL[id] || null;
NPR.nadal = (id, paso = 0, expr, fr = 0, pose) => {
  const tipo = NADAL[id]; if (!tipo) return sprite(id, paso, expr, fr, pose);
  const k = 'N' + id + paso + (expr || '') + fr + (pose || ''); if (cache[k]) return cache[k];
  const rp = ROUPA_NADAL[tipo], vid = rp ? id + '_nadal' : id;
  if (rp && !T[vid]){ T[vid] = Object.assign({}, T[id], rp); if (NPR.tam[id] != null) NPR.tam[vid] = NPR.tam[id]; }
  /* lenzo 12 unidades máis alto para que caiban diademas e gorros: debúxase con NPR.pon */
  const base = sprite(vid, paso, expr, fr, pose), c = hdCanvas(34, 50 + NADAL_ARRIBA), g = c.getContext('2d');
  g.drawImage(base, 0, NADAL_ARRIBA, 34, 50); sobreNadal(g, tipo, y0De(T[id]) + NADAL_ARRIBA, T[id]); c._u = 50 + NADAL_ARRIBA;
  return cache[k] = c;
};
const NADAL_ARRIBA = 12;
/* debuxa un sprite (normal ou de Nadal) cos pés en (xc, yp) e o corpo de alto «alto» (o dun sprite normal de 50 unidades) */
NPR.pon = (g, sp, xc, yp, alto, flip) => { const u = sp._u || 50, h = alto * u / 50, w = alto * 34 / 50;
  if (flip){ g.save(); g.translate(xc, 0); g.scale(-1, 1); g.drawImage(sp, -w / 2, yp - h, w, h); g.restore(); } else g.drawImage(sp, xc - w / 2, yp - h, w, h); };
}

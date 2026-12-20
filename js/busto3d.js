/* Proba: busto de Áurea en estilo de modelado 3D (cabeza grande, volumes suaves, mechas grosas e redondas) */
window.B3D = (() => {
const TAU = Math.PI * 2, PI = Math.PI;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const rgba = (h, a) => { const c = hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
const mix = (a, b, t) => NPR.mix(a, b, Math.max(0, Math.min(1, t)));
const cla = (c, t) => mix(c, '#ffffff', t), esc = (c, t) => mix(c, '#000000', t);
const lerp = (a, b, t) => a + (b - a) * t;

/* axustes do modelado 3D tirados de fotos de referencia (non tocan os datos do xogo) */
const AXUSTES = {
  bisavo: {hair: '#cfcbc4', lado: '#dedad4'},
  isidro: {hair: '#3a2a20', lentes: {c: '#1c1c1e', f: 'rect', r: 7, g: 3.4}, xersei: ['#b27a8c', '#c99aa6', '#7f94b8', '#93bcb0', '#a85a6c', '#c7b39a', '#8a6a9a'],
    top: '#b28a98', colo: 'punto', pendentes: 'colgantes', brinco: '#d8d8dc', barbaPerilla: true},
};
/* ===== expresións: cellas (interior, exterior, subida), ollos (escala, entrecerrar, pechados en arco), boca e extras ===== */
const EXPR = {
  neutra:   {inY: 0,    outY: 0,    lift: 0,    sc: 1,    sq: 0,   boca: 'sorriso'},
  decidida: {inY: 3.4,  outY: -1.2, lift: 0,    sc: 1,    sq: 1.4, boca: 'firme',   bocaS: 'confiada'},
  alegre:   {inY: -1,   outY: .4,   lift: -1.6, sc: 1,    sq: 2.6, boca: 'gran'},
  risa:     {inY: -1.4, outY: .6,   lift: -2.2, sc: 1,    pech: 1, boca: 'gran',    rubor: .5},
  sorpresa: {inY: -1.6, outY: -.6,  lift: -4,   sc: 1.16, sq: 0,   boca: 'O'},
  panico:   {inY: -4,   outY: 1.6,  lift: -2,   sc: 1.1,  sq: 0,   boca: 'onda',    suor: 1},
  picara:   {inY: 1.6,  outY: -.4,  lift: 0,    sc: 1,    sq: 1,   ab: .72, boca: 'picara', asim: 1}
};
/* lentes do modelado 3D, independentes (para bustos e primeiros planos) */
function lentesSo(x, kE, t){
  if (!t.lentes) return;
  const rgbaL = rgba;
  const lc = t.lentes.c, RECT = (t.lentes.f || t.lentes.forma) === 'rect';
  const aro = (cx, cy, rx, ry, a0, a1) => { if (!RECT){ x.ellipse(cx, cy, rx, ry, 0, a0 || 0, a1 || TAU); return; } const w = rx * 1.12, h = ry * .82, r = t.lentes.r || 4.5; if (a0 !== undefined){ x.moveTo(cx - w, cy + h * .2); x.lineTo(cx - w, cy - h + r); x.quadraticCurveTo(cx - w, cy - h, cx - w + r, cy - h); x.lineTo(cx - w * .2, cy - h); return; } x.roundRect(cx - w, cy - h, w * 2, h * 2, r); };
  for (const s of [-1, 1]){ const ex = 70 + s * 16, ey = 74;
    x.strokeStyle = rgba('#6a2a3a', .25); x.lineWidth = 2.4; x.beginPath(); aro(ex + .8, ey + 2.4, 11, 10); x.stroke();
    x.fillStyle = rgba('#e8f0ff', .1); x.beginPath(); aro(ex, ey, 10.6, 9.6); x.fill();
    x.strokeStyle = esc(lc, .3); x.lineWidth = t.lentes.g || 2.8; x.beginPath(); aro(ex, ey, 11, 10); x.stroke();
    x.strokeStyle = lc; x.lineWidth = (t.lentes.g || 2.8) * .7; x.beginPath(); aro(ex - .3, ey - .4, 11, 10); x.stroke();
    x.strokeStyle = rgba('#ffffff', .75); x.lineWidth = .8; x.beginPath(); aro(ex - .5, ey - .7, 11, 10, PI * 1.1, PI * 1.5); x.stroke();
    x.fillStyle = rgba('#ffffff', .2); x.beginPath(); x.moveTo(ex - 6, ey - 8); x.lineTo(ex - 1.5, ey - 9.2); x.lineTo(ex - 8.5, ey + 4); x.lineTo(ex - 10.2, ey + 1); x.fill();
    x.strokeStyle = esc(lc, .2); x.lineWidth = 1.6; x.beginPath(); x.moveTo(ex + s * (RECT ? 12.3 : 11), ey - 2); x.lineTo(70 + s * 36, ey - 4); x.stroke(); }
  x.strokeStyle = esc(lc, .25); x.lineWidth = 2.2; x.beginPath(); x.moveTo(65, 72.6); x.quadraticCurveTo(70, 69.8, 75, 72.6); x.stroke();
  x.strokeStyle = lc; x.lineWidth = 1.5; x.beginPath(); x.moveTo(65, 72); x.quadraticCurveTo(70, 69.4, 75, 72); x.stroke();
  
}
/* ollo do modelado 3D, independente: serve para os bustos e para os primeiros planos (ab = apertura 0..1) */
function olloSo(x, kE, t, s, ex, ey, o = {}){
  const rad = (cx, cy, r0, r1, st) => { const g = x.createRadialGradient(cx, cy, r0, cx, cy, r1); st.forEach(([p, col]) => g.addColorStop(p, col)); return g; };
  const lin = (x0, y0, x1, y1, st) => { const g = x.createLinearGradient(x0, y0, x1, y1); st.forEach(([p, col]) => g.addColorStop(p, col)); return g; };
  const sombra = (col, blur, oy = 0, ox = 0) => { x.shadowColor = col; x.shadowBlur = blur * kE; x.shadowOffsetX = ox * kE; x.shadowOffsetY = oy * kE; };
  const semSombra = () => { x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetX = 0; x.shadowOffsetY = 0; };
  const Sk = t.skin, Sd = mix(Sk, '#b8442e', .34), Sl = cla(Sk, .38);
  if (o.pech){ /* ollos pechados de risa: arco cara arriba con pestanas */
    x.fillStyle = rad(ex, ey, 3, 10, [[0, rgba('#7a3a2a', .18)], [1, rgba('#7a3a2a', 0)]]); x.fillRect(ex - 12, ey - 12, 24, 24);
    sombra(rgba('#3a1010', .3), 1, .6); x.strokeStyle = '#2a1410'; x.lineWidth = 2; x.lineCap = 'round'; x.beginPath(); x.moveTo(ex - 6.2, ey + 1.6); x.quadraticCurveTo(ex, ey - 5.4, ex + 6.2, ey + 1.6); x.stroke(); semSombra();
    x.lineWidth = 1.1; x.beginPath(); x.moveTo(ex + s * 6, ey + 1.2); x.lineTo(ex + s * 8.2, ey - .4); x.stroke(); return; }
  const osc = o.olloSc || 1; x.save(); x.translate(ex, ey); x.scale(osc, osc); x.translate(-ex, -ey);
    x.fillStyle = rad(ex, ey, 4, 11, [[0, rgba('#7a3a2a', .25)], [1, rgba('#7a3a2a', 0)]]); x.fillRect(ex - 12, ey - 12, 24, 24);
    x.beginPath(); x.ellipse(ex, ey, 6.6, 6.3, 0, 0, TAU); x.fillStyle = rad(ex, ey + 1.4, 1, 7, [[0, '#ffffff'], [.75, '#f0ece6'], [1, '#cfc4bc']]); x.fill();
    x.save(); x.beginPath(); x.ellipse(ex, ey, 6.6, 6.3, 0, 0, TAU); x.clip();
    const ix = ex + (o.mira || 0) * 1.4 - s * .4, iy = ey + .7 + (o.miraY || 0) * .5;
    x.beginPath(); x.arc(ix, iy, 4.7, 0, TAU); x.fillStyle = rad(ix - .6, iy + 1.6, .4, 4.8, [[0, cla(t.ollo, .45)], [.55, t.ollo], [1, esc(t.ollo, .55)]]); x.fill();
    x.strokeStyle = rgba(esc(t.ollo, .6), .6); x.lineWidth = .5; x.beginPath(); x.arc(ix, iy, 4.5, 0, TAU); x.stroke();
    x.beginPath(); x.arc(ix, iy, 2.3, 0, TAU); x.fillStyle = '#0c0604'; x.fill();
    /* sombra da pálpebra sobre o globo */
    x.fillStyle = lin(0, ey - 7, 0, ey - 1, [[0, rgba('#3a2028', .55)], [1, rgba('#3a2028', 0)]]); x.fillRect(ex - 8, ey - 8, 16, 7);
    x.restore();
    x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(ix + 1.7, iy - 1.9, 1.5, 1.3, 0, 0, TAU); x.fill(); x.globalAlpha = .8; x.beginPath(); x.arc(ix - 1.8, iy + 1.9, .6, 0, TAU); x.fill(); x.globalAlpha = 1;
    /* ollos con estrelas: escintileo de catro puntas */
    if (o.estrelas){ x.fillStyle = '#ffffff'; sombra('rgba(255,255,255,.9)', 2.5, 0); x.beginPath(); const sx = ix + 1.4, sy = iy - 1.4; for (let a = 0; a < 8; a++){ const rr = a % 2 ? .55 : 3, an = a / 8 * TAU - PI / 2; x.lineTo(sx + Math.cos(an) * rr, sy + Math.sin(an) * rr); } x.fill(); semSombra(); }
    /* pálpebra superior: unha tira de pel con volume e liña de pestanas */
    x.beginPath(); x.ellipse(ex, ey - .4, 7.4, 7, 0, PI * 1.02, PI * 1.98); x.ellipse(ex, ey - 2.6, 7.2, 5.6, 0, PI * 1.98, PI * 1.02, true); x.closePath();
    x.fillStyle = lin(0, ey - 9, 0, ey - 3, [[0, Sl], [1, mix(Sk, Sd, .35)]]); x.fill();
    x.strokeStyle = '#3a1c18'; x.lineWidth = 1.2; x.beginPath(); x.ellipse(ex, ey, 6.8, 6.5, 0, PI * 1.08, PI * 1.92); x.stroke();
    x.lineWidth = .9; x.beginPath(); x.moveTo(ex + s * 6.2, ey - 3.2); x.lineTo(ex + s * 8.4, ey - 4.8); x.stroke();
    x.strokeStyle = rgba('#9a5a4a', .45); x.lineWidth = .6; x.beginPath(); x.ellipse(ex, ey + .4, 6.4, 6.2, 0, PI * .2, PI * .8); x.stroke();
  /* entrecerrar: a meixela sobe e tapa a parte baixa do ollo */
  if (o.sq){ const yb = ey + 6.6 - o.sq * 1.6; x.save(); x.beginPath(); x.ellipse(ex, ey, 7.4, 7.1, 0, 0, TAU); x.clip();
    x.beginPath(); x.moveTo(ex - 9, ey + 9); x.lineTo(ex - 9, yb + 1.2); x.quadraticCurveTo(ex, yb - 2.2 * o.sq, ex + 9, yb + 1.2); x.lineTo(ex + 9, ey + 9); x.closePath();
    x.fillStyle = lin(0, yb - 2, 0, ey + 7, [[0, mix(Sk, Sd, .25)], [1, Sl]]); x.fill();
    x.strokeStyle = rgba('#5a2a24', .55); x.lineWidth = .8; x.beginPath(); x.moveTo(ex - 6.4, yb + .6); x.quadraticCurveTo(ex, yb - 2.2 * o.sq, ex + 6.4, yb + .6); x.stroke(); x.restore(); }
  x.restore();
  const ab = o.ab == null ? 1 : o.ab;
  if (ab < 1){ /* pálpebra que baixa: pel por riba da abertura e liña de pestanas no bordo */
    const yo = ey - 6.6 + 13.2 * (1 - ab);
    x.save(); x.beginPath(); x.ellipse(ex, ey, 7.6, 7.3, 0, 0, TAU); x.clip();
    x.beginPath(); x.moveTo(ex - 9, ey - 9); x.lineTo(ex + 9, ey - 9); x.lineTo(ex + 9, yo); x.quadraticCurveTo(ex, yo + 2.4 * ab, ex - 9, yo); x.closePath();
    x.fillStyle = lin(0, ey - 8, 0, yo, [[0, Sl], [1, mix(Sk, Sd, .3)]]); x.fill();
    x.strokeStyle = '#3a1c18'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(ex - 7, yo); x.quadraticCurveTo(ex, yo + 2.4 * ab, ex + 7, yo); x.stroke(); x.restore(); }
}
function busto(id, o = {}){
  const t = Object.assign({}, NPR.T[id], AXUSTES[id] || {}), E = o.E || 4, VI = o.vista || [0, 0, 140, 170], c = document.createElement('canvas'); c.width = Math.ceil(VI[2] * E); c.height = Math.ceil(VI[3] * E);
  const ESC = q => q.setTransform(E, 0, 0, E, -VI[0] * E, -VI[1] * E);
  let x = c.getContext('2d'); ESC(x); x.lineJoin = 'round'; x.lineCap = 'round';
  const LONGO = t.pelo === 'longo' || t.pelo === 'longoRaia' || t.pelo === 'melena', MEDIO = t.pelo === 'longoRaia', MELENA = t.pelo === 'melena', RECOL = t.pelo === 'recollido', BEBE = t.pelo === 'bebe', RIZOS = t.pelo === 'rizosNeno' || t.pelo === 'rizo', AVOA = t.pelo === 'rizo', NENO = t.talla === 'neno', DEGR = t.pelo === 'degradado', TUPE = t.pelo === 'tupe', GRIS = t.pelo === 'gris', REVO = t.pelo === 'revolto';
  const Sk = t.skin, Sd = mix(Sk, '#b8442e', .34), Sl = cla(Sk, .38), Hc = t.pelo === 'degradado' ? mix(t.hair, '#8e8a86', .32) : t.hair;
  const P = {base: Hc, claro: cla(Hc, .45), moi: cla(Hc, .7), escuro: esc(Hc, .3), ao: esc(Hc, .62)};
  /* iluminación global da cabeleira: cada rizo recibe a luz segundo onde está na esfera da cabeza (luz arriba á esquerda) */
  const LUZ = (() => { const l = [-.5, -.62, .6], m = Math.hypot(...l); return l.map(v => v / m); })();
  const luzEn = (px, py, cz = 0) => { const nx = (px - 70) / 52, ny = (py - 56) / 50, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + cz, m = Math.hypot(nx, ny, nz) || 1;
    const d = Math.max(0, (nx * LUZ[0] + ny * LUZ[1] + nz * LUZ[2]) / m), h = [LUZ[0], LUZ[1], LUZ[2] + 1], hm = Math.hypot(...h), sp = Math.max(0, (nx * h[0] + ny * h[1] + nz * h[2]) / hm / m);
    return {d, sp: Math.pow(sp, 8), ao: Math.min(1, Math.max(0, nz * 1.3))}; };
  const rad = (cx, cy, r0, r1, st) => { const g = x.createRadialGradient(cx, cy, r0, cx, cy, r1); st.forEach(([p, col]) => g.addColorStop(p, col)); return g; };
  const lin = (x0, y0, x1, y1, st) => { const g = x.createLinearGradient(x0, y0, x1, y1); st.forEach(([p, col]) => g.addColorStop(p, col)); return g; };
  const sombra = (col, blur, oy = 0, ox = 0) => { x.shadowColor = col; x.shadowBlur = blur * E; x.shadowOffsetX = ox * E; x.shadowOffsetY = oy * E; };
  const semSombra = () => { x.shadowColor = 'rgba(0,0,0,0)'; x.shadowBlur = 0; x.shadowOffsetX = 0; x.shadowOffsetY = 0; };

  /* mecha esculpida: corpo cheo (curvas cúbicas), sombreado cilíndrico, oclusión suave e brillo difuso */
  function mecha(ax, ay, bx, by, tx, ty, cv, k = 1){
    const mx = (ax + bx) / 2, my = (ay + by) / 2, dx = tx - mx, dy = ty - my, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = Math.hypot(bx - ax, by - ay) / 2;
    /* luz segundo a posición da mecha na esfera da cabeza: as de abaixo e dos bordos, máis escuras */
    const Lz = luzEn(lerp(mx, tx, .4), lerp(my, ty, .4)), q = Math.min(1, Lz.d * (.6 + .4 * Lz.ao));
    const cB = mix(P.escuro, cla(P.base, .1), .25 + .75 * q), cE = mix(P.ao, P.escuro, .3 + .5 * q);
    /* punta redondeada, non en pico */
    const pw = w * .09, ux = dx / l, uy = dy / l;
    const camino = () => { x.beginPath(); x.moveTo(ax, ay);
      x.bezierCurveTo(lerp(ax, tx, .35) + nx * (cv - w * .35), lerp(ay, ty, .35) + ny * (cv - w * .35), lerp(ax, tx, .8) + nx * cv * .6, lerp(ay, ty, .8) + ny * cv * .6, tx - nx * pw - ux * pw, ty - ny * pw - uy * pw);
      x.quadraticCurveTo(tx + ux * pw * .4, ty + uy * pw * .4, tx + nx * pw - ux * pw, ty + ny * pw - uy * pw);
      x.bezierCurveTo(lerp(bx, tx, .8) + nx * cv * .4, lerp(by, ty, .8) + ny * cv * .4, lerp(bx, tx, .35) + nx * (cv + w * .35), lerp(by, ty, .35) + ny * (cv + w * .35), bx, by); x.closePath(); };
    sombra(rgba(P.ao, .35), 3.5, 1, .3); camino(); x.fillStyle = cB; x.fill(); semSombra();
    /* raíz fundida coa coroa e cor ao longo da mecha */
    camino(); x.fillStyle = lin(mx, my, tx, ty, [[0, cE], [.25, cB], [.7, mix(cB, cla(cB, .1), q)], [1, mix(cB, cE, .35)]]); x.fill();
    x.save(); camino(); x.clip();
    /* volume cilíndrico suave */
    x.fillStyle = lin(mx - nx * w * 1.2, my - ny * w * 1.2, mx + nx * w * 1.2, my + ny * w * 1.2, [[0, rgba(P.moi, .18 * q)], [.45, rgba(P.claro, 0)], [.75, rgba(P.ao, .08)], [1, rgba(P.ao, .4)]]); x.fillRect(-20, -20, 180, 210);
    /* brillo moi suave, só onde lle dá a luz */
    if (q > .45){ const hx = lerp(mx, tx, .42) - nx * w * .3, hy = lerp(my, ty, .42) - ny * w * .3;
      x.save(); x.translate(hx, hy); x.rotate(Math.atan2(dy, dx)); x.scale(1, .26 * k);
      x.fillStyle = rad(0, 0, 0, l * .3, [[0, rgba('#fff4dc', .22 * q)], [1, rgba('#fff4d8', 0)]]); x.beginPath(); x.arc(0, 0, l * .3, 0, TAU); x.fill(); x.restore(); }
    /* fíos finos */
    x.strokeStyle = rgba(P.ao, .16); x.lineWidth = .4; for (let i = -2; i <= 2; i++){ x.beginPath(); x.moveTo(mx + nx * i * w * .3, my + ny * i * w * .3); x.quadraticCurveTo(lerp(mx, tx, .5) + nx * (cv * .5 + i * w * .2), lerp(my, ty, .5) + ny * (cv * .5 + i * w * .2), lerp(mx, tx, .92) + nx * i * pw * .4, lerp(my, ty, .92) + ny * i * pw * .4); x.stroke(); }
    x.restore();
  }

  /* cortina: mecha longa e lisa de ancho case constante, punta redondeada, sombreado cilíndrico */
  function cortina(P0, P1, P2, P3, w0, w1, lado = -1){
    const N = 24, c = [], bz = (a, b, c2, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c2 + t * t * t * d; };
    for (let i = 0; i <= N; i++){ const t = i / N; c.push([bz(P0[0], P1[0], P2[0], P3[0], t), bz(P0[1], P1[1], P2[1], P3[1], t)]); }
    const L = [], R = [];
    for (let i = 0; i <= N; i++){ const a = c[Math.max(0, i - 1)], b = c[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, t = i / N;
      const w = lerp(w0, w1, t) * (t > .86 ? Math.sqrt(Math.max(0, 1 - ((t - .86) / .14) ** 2)) * .9 + .1 : 1); L.push([c[i][0] - dy / l * w, c[i][1] + dx / l * w]); R.push([c[i][0] + dy / l * w, c[i][1] - dx / l * w]); }
    const camino = () => { x.beginPath(); x.moveTo(L[0][0], L[0][1]); for (const q of L) x.lineTo(q[0], q[1]); for (let i = N; i >= 0; i--) x.lineTo(R[i][0], R[i][1]); x.closePath(); };
    sombra(rgba(P.ao, .6), 3.5, 1.5, -lado * .8); camino(); x.fillStyle = P.base; x.fill(); semSombra();
    x.save(); camino(); x.clip();
    camino(); x.fillStyle = lin(c[0][0], c[0][1], c[N][0], c[N][1], [[0, P.escuro], [.15, P.base], [.7, cla(P.base, .06)], [1, esc(P.base, .1)]]); x.fill();
    const linha = (off, col, lw) => { x.strokeStyle = col; x.lineWidth = lw; x.lineCap = 'round'; x.beginPath(); c.forEach((q, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; const px = q[0] + dy / l * off, py = q[1] - dx / l * off; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); };
    const W = (w0 + w1) / 2;
    linha(-lado * W * .95, rgba(P.ao, .55), W * .7);
    linha(lado * W * .3, rgba(P.claro, .2), W * 1.1);
    linha(lado * W * .3, rgba('#fff2dc', .12), W * .5);
    for (let k = -2; k <= 2; k++) if (k) linha(k * W * .38, rgba(P.escuro, .13), .35);
    x.restore();
  }

  /* rizo: bóla de pelo enrolado con oclusión, espiral e brillo */
  function rizo(cx, cy, r, a = 0){
    sombra(rgba(P.ao, .6), 2.6, 1.2, -.4); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fillStyle = P.base; x.fill(); semSombra();
    x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fillStyle = rad(cx - r * .35, cy - r * .4, r * .05, r * 1.15, [[0, cla(P.base, .32)], [.45, P.base], [.85, P.escuro], [1, P.ao]]); x.fill();
    x.strokeStyle = rgba(P.ao, .45); x.lineWidth = r * .16; x.beginPath(); x.arc(cx + r * .08, cy + r * .06, r * .6, a + .6, a + PI * 1.5); x.stroke();
    x.strokeStyle = rgba(P.ao, .3); x.lineWidth = r * .12; x.beginPath(); x.arc(cx + r * .14, cy + r * .1, r * .28, a + 1.8, a + PI * 1.9); x.stroke();
    x.save(); x.translate(cx - r * .3, cy - r * .42); x.rotate(-.6); x.scale(1, .45); x.fillStyle = rad(0, 0, 0, r * .5, [[0, rgba('#fff2dc', .5)], [1, rgba('#fff2dc', 0)]]); x.beginPath(); x.arc(0, 0, r * .5, 0, TAU); x.fill(); x.restore();
  }
  /* caracol: mecha rizada curta, un arco groso con volume cilíndrico; tamaño, xiro e apertura distintos en cada un */
  function caracol(cx, cy, r, a0, sw, dir = 1){
    const arco = (rr, b0, b1) => { x.beginPath(); dir > 0 ? x.arc(cx, cy, rr, b0, b1) : x.arc(cx, cy, rr, b0, b1, true); };
    const a1 = a0 + sw * dir;
    sombra(rgba(P.ao, .7), r * .55, r * .18); x.strokeStyle = P.ao; x.lineWidth = r * 1.25; arco(r, a0, a1); x.stroke(); semSombra();
    x.strokeStyle = P.escuro; x.lineWidth = r * 1.1; arco(r, a0, a1); x.stroke();
    x.strokeStyle = mix(P.base, P.escuro, .3); x.lineWidth = r * .8; arco(r * .97, a0, a1); x.stroke();
    x.strokeStyle = P.base; x.lineWidth = r * .45; arco(r * .93, a0, a1); x.stroke();
    /* brillo só na parte do arco que mira á luz (arriba á esquerda) */
    const L = -2.3, n = 18; x.lineWidth = r * .2;
    for (let i = 0; i < n; i++){ const u0 = a0 + (a1 - a0) * i / n, u1 = a0 + (a1 - a0) * (i + 1) / n, m = (u0 + u1) / 2, f = Math.max(0, Math.cos(m - L)); if (f < .2) continue;
      x.strokeStyle = rgba(P.claro, .4 * f); arco(r * .88, u0, u1); x.stroke(); }
  }
  /* bucle: un rizo pechado e compacto (non un arco solto), lixeiramente estirado na dirección do pelo, cun suco en espiral e unha puntiña que cae */
  function bucle(cx, cy, r, ang, giro, rot, cola){
    x.save(); x.translate(cx, cy); x.rotate(ang);
    const forma = () => { x.beginPath(); x.ellipse(0, 0, r * 1.06, r * .9, 0, 0, TAU);
      if (cola){ x.moveTo(r * .7, -r * .55 * giro); x.quadraticCurveTo(r * 1.5, -r * .2 * giro, r * 1.55, r * .25 * giro); x.quadraticCurveTo(r * 1.15, r * .45 * giro, r * .6, r * .55 * giro); } };
    sombra(rgba(P.ao, .65), r * .5, 0); forma(); x.fillStyle = P.escuro; x.fill(); semSombra();
    { const lx = -r * .4, ly = -r * .45, ca = Math.cos(-ang), sa = Math.sin(-ang); forma(); x.fillStyle = rad(lx * ca - ly * sa, lx * sa + ly * ca, r * .05, r * 1.5, [[0, cla(P.base, .3)], [.4, P.base], [.85, P.escuro], [1, P.ao]]); x.fill(); }
    x.save(); forma(); x.clip();
    /* suco en espiral (1,5 voltas) */
    const esp = (k0, off) => { x.beginPath(); for (let i = 0; i <= 30; i++){ const u = i / 30, a = rot + giro * u * PI * 2.2, rr = r * (.2 + u * .66) + off; const px = Math.cos(a) * rr * 1.06, py = Math.sin(a) * rr * .9; i ? x.lineTo(px, py) : x.moveTo(px, py); } };
    sombra(rgba(P.ao, .7), r * .45, 0); x.strokeStyle = rgba(P.ao, .38); x.lineWidth = r * .24; esp(0, 0); x.stroke(); semSombra();
    x.strokeStyle = rgba(P.claro, .14); x.lineWidth = r * .16; esp(0, -r * .17); x.stroke();
    x.restore();
    x.rotate(-ang); x.save(); x.translate(-r * .38, -r * .42); x.rotate(-.7); x.scale(1, .45); x.fillStyle = rad(0, 0, 0, r * .55, [[0, rgba('#fff2dc', .42)], [1, rgba('#fff2dc', 0)]]); x.beginPath(); x.arc(0, 0, r * .55, 0, TAU); x.fill(); x.restore();
    x.restore();
  }
  let forma2;
  /* rizo realista: mechón en espiral feito de fíos, coa cor e o brillo que lle tocan pola súa posición */
  function rizoR(cx, cy, r, giro, rot, prof = 0, cana = 0){
    const L = luzEn(cx, cy), k = Math.min(1, L.d * (.55 + .45 * L.ao)) * (1 - prof * .45);
    const quente = AVOA ? mix(P.escuro, '#1c1c22', .25) : mix(P.escuro, '#3a1606', .35);
    let cBase = mix(esc(quente, .2), P.base, .2 + .55 * k), cSomb = mix(esc(quente, .45), quente, .2 + .4 * k), cLuz = mix(quente, P.base, .3 + .5 * k);
    /* canas: algúns rizos teñen fíos grises claros mesturados */
    if (cana){ const g = t.hl || '#9a948f'; cBase = mix(cBase, mix(g, '#4a4644', .55 - .45 * k), cana); cSomb = mix(cSomb, esc(g, .55), cana * .6); cLuz = mix(cLuz, cla(g, .1), cana); }
    const lobs = 7, ph = rot;
    const forma = () => { x.beginPath(); for (let i = 0; i <= lobs * 4; i++){ const a = i / (lobs * 4) * TAU, rr = r * (1 + .025 * Math.sin(a * lobs + ph) + .015 * Math.sin(a * 3 + ph * 2)); const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr * .97; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.closePath(); };
    /* sombra de contacto sobre o que hai debaixo */
    sombra(rgba(P.ao, .45), r * .9, r * .15, r * .1); forma(); x.fillStyle = cSomb; x.fill(); semSombra();
    /* sombreado propio: lado da luz máis claro, lado contrario escuro */
    const lx = cx + LUZ[0] * r * .55, ly = cy + LUZ[1] * r * .55;
    forma(); x.fillStyle = rad(lx, ly, r * .05, r * 1.55, [[0, cBase], [.45, mix(cBase, cSomb, .35)], [.8, cSomb], [1, esc(cSomb, .3)]]); x.fill();
    x.save(); forma(); x.clip();
    /* fíos en espiral: varios fíos finos que se enrolan, non un suco único */
    for (let f = 0; f < 6; f++){ const off = (f - 2.5) * r * .07, alfa = .18 + (f % 3) * .07;
      x.beginPath(); for (let i = 0; i <= 36; i++){ const u = i / 36, a = rot + f * .35 + giro * u * PI * 2.3, rr = r * (.18 + u * .78) + off; const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr * .92; i ? x.lineTo(px, py) : x.moveTo(px, py); }
      x.strokeStyle = rgba(f % 2 ? P.ao : cLuz, f % 2 ? alfa * .8 : alfa * k * .7); x.lineWidth = r * (f % 2 ? .1 : .07); x.stroke(); }
    /* brillo anisotrópico só onde a luz bate de verdade e só no bordo do rizo que mira á luz */
    if (false){ const a0 = Math.atan2(LUZ[1], LUZ[0]); x.strokeStyle = rgba('#ffe6c4', Math.min(.4, L.sp * .7 + k * .08)); x.lineWidth = r * .16; x.beginPath(); x.arc(cx, cy, r * .66, a0 - .4, a0 + .4); x.stroke(); }
    /* oclusión no bordo inferior (onde toca o rizo de debaixo) */
    x.fillStyle = lin(cx, cy, cx - LUZ[0] * r, cy - LUZ[1] * r, [[0, rgba(P.ao, 0)], [1, rgba(P.ao, .5)]]); x.fillRect(cx - r * 1.2, cy - r * 1.2, r * 2.4, r * 2.4);
    x.restore();
  }
  const RNG = sd => () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const NUBE = (() => { const rn = RNG(11), L = [];
    for (let k = 0; k <= 16; k++){ const a = PI * (.94 + k * .07); L.push([70 + Math.cos(a) * ((AVOA ? 38 : 41) + rn() * 3), (AVOA ? 56 : 58) + Math.sin(a) * ((AVOA ? 33 : 39) + rn() * 3), (AVOA ? 6.5 : 8) + rn() * 4]); }
    for (let k = 0; k < 10; k++) L.push([42 + rn() * 56, (AVOA ? 26 : 22) + rn() * (AVOA ? 12 : 22), (AVOA ? 7 : 9) + rn() * 5]);
    return L; })();
  const CARACOIS = (() => { const rn = RNG(5), L = [];
    const cara = (px, py) => py > 46 && ((px - 70) / 38) ** 2 + ((py - 72) / 30) ** 2 < 1;
    for (let i = 0, n = 0; n < 72 && i < 400; i++){ const a = PI * (.96 + rn() * 1.08), d = .45 + rn() * .6, px = 70 + Math.cos(a) * 46 * d, py = 58 + Math.sin(a) * 44 * d; if (cara(px, py)) continue; n++; L.push([px, py, 3 + rn() * 3.4, rn() * TAU, PI * (1 + rn() * .7), rn() < .5 ? 1 : -1]); }
    /* bordo exterior: caracoles que sobresaen da silueta */
    for (let k = 0; k < 18; k++){ const a = PI * (.98 + k * .06 + (rn() - .5) * .03); L.push([70 + Math.cos(a) * (43 + rn() * 4), 58 + Math.sin(a) * (41 + rn() * 4), 3.6 + rn() * 3, rn() * TAU, PI * (1.1 + rn() * .6), rn() < .5 ? 1 : -1]); }
    /* franxa sobre a fronte: máis pequenos e colgando */
    for (let k = 0; k < 9; k++) L.push([36 + k * 8.4 + (rn() - .5) * 3, 44 + Math.sin(k / 8 * PI) * -3 + rn() * 4, 2.8 + rn() * 2.2, -PI / 2 + (rn() - .5) * 1.5, PI * (1.2 + rn() * .5), rn() < .5 ? 1 : -1]);
    return L.sort((p, q) => p[1] - q[1]); })();
  /* rizos empaquetados sen amontoarse: cada un no seu sitio, en capas desde a coroa cara aos bordos */
  const BUCLES = (() => { const rn = RNG(21), L = [], cara = (px, py) => py > 48 && ((px - 70) / 37) ** 2 + ((py - 72) / 29) ** 2 < 1;
    const dentro = AVOA ? (px, py) => ((px - 70) / 46) ** 2 + ((py - 55) / 40) ** 2 < 1 && py < 66 : (px, py) => ((px - 70) / 49) ** 2 + ((py - 57) / 48) ** 2 < 1 && py < 74 + (Math.abs(px - 70) > 36 ? 12 : 0);
    for (let i = 0; i < 20000 && L.length < 130; i++){ const px = 20 + rn() * 100, py = 6 + rn() * 82; if (!dentro(px, py) || cara(px, py)) continue;
      const fr = py > 40 && Math.abs(px - 70) < 34, r = AVOA ? (fr ? 4 + rn() * 1.2 : 4.6 + rn() * 1.6) : fr ? 4.8 + rn() * 1.6 : 6 + rn() * 2.4;
      if (L.every(q => Math.hypot(q[0] - px, q[1] - py) > (q[2] + r) * .74)) L.push([px, py, r]); }
    return L.map(([px, py, r]) => [px, py, r, Math.atan2(py - 16, px - 70), px < 70 ? -1 : 1, rn() * TAU, AVOA && rn() < .65 ? .18 + rn() * .3 : 0]).sort((p, q) => p[1] - q[1]); })();
  const RZ = (() => { const L = []; let sd = 7; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    /* anel exterior arredor do cranio, de atrás cara a diante */
    for (let k = 0; k <= 12; k++){ const a = PI * (.98 + k * .087), e = Math.abs(Math.cos(a)) > .9 ? 1 : 0; L.push([70 + Math.cos(a) * (44 + e * 3) + (rn() - .5) * 2, 58 + Math.sin(a) * 42 + (rn() - .5) * 2, (8.5 + rn() * 2) * (e ? .8 : 1), k]); }
    /* recheo do alto */
    for (let k = 0; k < 9; k++){ const a = PI * (1.12 + k * .095); L.push([70 + Math.cos(a) * 30, 54 + Math.sin(a) * 28, 8 + rn() * 2, k + 3]); }
    /* franxa de rizos sobre a fronte */
    for (let k = 0; k < 7; k++) L.push([38 + k * 10.6 + (rn() - .5) * 2, 44 + Math.sin(k / 6 * PI) * -3 + (k % 2) * 2.5, 6.6 + rn() * 1.6, k * 2]);
    return L; })();

  /* ---------- pelo de atrás ---------- */
  sombra(rgba('#102040', .35), 6, 3);
  if (GRIS){
  } else if (REVO){
  } else if (TUPE){
    sombra(rgba('#102040', .3), 4, 2); x.beginPath(); x.moveTo(70, 16); x.bezierCurveTo(24, 15, 24, 58, 30, 76); x.lineTo(110, 76); x.bezierCurveTo(116, 58, 116, 15, 70, 16); x.closePath(); x.fillStyle = rad(56, 36, 8, 66, [[0, P.base], [.6, P.escuro], [1, P.ao]]); x.fill(); semSombra();
  } else if (DEGR){
    /* nuca rapada: case non sobresae do cranio */
  } else if (RIZOS){
    sombra(rgba('#102040', .3), 5, 2); x.beginPath(); x.arc(70, AVOA ? 55 : 56, AVOA ? 40 : 46, 0, TAU); x.fillStyle = P.ao; x.fill(); semSombra();
    if (!AVOA){ const rn = RNG(3); for (const s of [-1, 1]) for (let k = 0; k < 2; k++) rizoR(70 + s * (42 + rn() * 2), 72 + k * 8, 4.5 + rn(), s, rn() * TAU, .6); }
  } else if (BEBE){
    sombra(rgba('#102040', .3), 5, 2); x.beginPath(); x.moveTo(70, 15); x.bezierCurveTo(22, 14, 22, 60, 28, 80); x.lineTo(112, 80); x.bezierCurveTo(118, 60, 118, 14, 70, 15); x.closePath(); x.fillStyle = rad(56, 36, 8, 70, [[0, P.base], [.6, P.escuro], [1, P.ao]]); x.fill(); semSombra();
  } else if (RECOL){
    /* moño alto detrás, á dereita: unha bóla de pelo enrolado */
    semSombra(); const mx = 100, my = 20, mr = 18;
    sombra(rgba('#102040', .4), 6, 3); x.beginPath(); x.arc(mx, my, mr, 0, TAU); x.fillStyle = P.base; x.fill(); semSombra();
    x.beginPath(); x.arc(mx, my, mr, 0, TAU); x.fillStyle = rad(mx - 6, my - 7, 1, mr * 1.3, [[0, cla(P.base, .4)], [.35, P.base], [.8, P.escuro], [1, P.ao]]); x.fill();
    x.save(); x.beginPath(); x.arc(mx, my, mr, 0, TAU); x.clip();
    for (let k = 0; k < 9; k++){ const a0 = k * .9, r = mr * (1 - k * .085);
      sombra(rgba(P.ao, .7), 2.2, 0); x.strokeStyle = rgba(P.ao, .5); x.lineWidth = 1.6; x.beginPath(); x.ellipse(mx + Math.cos(a0) * 1.5, my + Math.sin(a0) * 1.5, r, r * .82, a0, .3, PI * 1.5); x.stroke(); semSombra();
      x.strokeStyle = rgba(P.moi, .22); x.lineWidth = .8; x.beginPath(); x.ellipse(mx + Math.cos(a0) * 1.5 - .8, my + Math.sin(a0) * 1.5 - .8, r - 1.4, (r - 1.4) * .82, a0, .5, PI * 1.3); x.stroke(); }
    x.save(); x.translate(mx - 5, my - 8); x.rotate(-.6); x.scale(1, .35); x.fillStyle = rad(0, 0, 0, 9, [[0, rgba('#fff4e0', .45)], [1, rgba('#fff4e0', 0)]]); x.beginPath(); x.arc(0, 0, 9, 0, TAU); x.fill(); x.restore();
    x.restore();
    /* nuca recollida, pegada á cabeza */
    sombra(rgba('#102040', .3), 5, 2); x.beginPath(); x.moveTo(70, 13); x.bezierCurveTo(22, 12, 20, 60, 28, 84); x.lineTo(112, 84); x.bezierCurveTo(120, 60, 118, 12, 70, 13); x.closePath(); x.fillStyle = rad(56, 36, 8, 70, [[0, P.base], [.6, P.escuro], [1, P.ao]]); x.fill(); semSombra();
  } else if (LONGO){
    /* pelo longo e liso: unha masa que cae por detrás dos ombros */
    x.beginPath(); x.moveTo(70, 13); x.bezierCurveTo(18, 11, 12, 60, 18, 100); if (MELENA){ x.quadraticCurveTo(20, 106, 32, 112); x.quadraticCurveTo(70, 100, 108, 112); x.quadraticCurveTo(120, 106, 122, 100); } else { x.quadraticCurveTo(20, 140, 16, 172); x.lineTo(124, 172); x.quadraticCurveTo(120, 140, 122, 100); } x.bezierCurveTo(128, 60, 122, 11, 70, 13); x.closePath();
    x.fillStyle = rad(56, 36, 8, 120, [[0, P.base], [.45, P.escuro], [1, P.ao]]); x.fill(); semSombra();
  } else {
  x.beginPath(); x.moveTo(70, 13); x.bezierCurveTo(18, 11, 12, 58, 20, 90); x.quadraticCurveTo(28, 114, 50, 112); x.lineTo(90, 112); x.quadraticCurveTo(112, 114, 120, 90); x.bezierCurveTo(128, 58, 122, 11, 70, 13); x.closePath();
  x.fillStyle = rad(56, 36, 8, 84, [[0, P.base], [.55, P.escuro], [1, P.ao]]); x.fill(); semSombra();
  /* puntas da melena que se curvan cara a dentro */
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++){ const bx = 70 + s * (35 + i * 2.5), by = 70 + i * 9; mecha(bx - 11, by - 18, bx + 11, by - 18, 70 + s * (37 - i * 6), 112 + (i % 2) * 3, s * -11, .9); }
  }

  /* ---------- torso pequeno con parte de arriba xaponesa de punto ---------- */
  const top = t.top;
  const torso = () => { x.beginPath(); x.moveTo(34, 172); x.bezierCurveTo(32, 134, 46, 120, 60, 118); x.lineTo(80, 118); x.bezierCurveTo(94, 120, 108, 134, 106, 172); x.closePath(); };
  torso(); x.fillStyle = lin(34, 120, 106, 172, [[0, cla(top, .28)], [.45, top], [1, esc(top, .35)]]); x.fill();
  x.save(); torso(); x.clip();
  if (t.xersei){
    /* xersei de punto xaspeado en raias de cores apagadas: bandas, motas de varias cores e puntos en V */
    const pal = t.xersei, rn = RNG(71);
    for (let y = 116, k = 0; y < 176; y += 5 + rn() * 3, k++){ x.fillStyle = mix(pal[k % pal.length], '#a8909c', .4); x.fillRect(28, y, 84, 9); }
    for (let i = 0; i < 5200; i++){ const px = 30 + rn() * 80, py = 116 + rn() * 58; x.fillStyle = rgba(pal[Math.floor(rn() * pal.length)], .5); x.fillRect(px, py, .6 + rn() * .6, .45); }
    for (let xx = 30; xx < 112; xx += 2.2) for (let y = 118; y < 176; y += 2){ x.strokeStyle = rgba('#ffffff', .07); x.lineWidth = .35; x.beginPath(); x.moveTo(xx, y); x.lineTo(xx + 1.1, y + 1); x.lineTo(xx + 2.2, y); x.stroke(); }
    /* filas de calados (os buratiños do punto) */
    for (const y of [138, 158]) for (let xx = 34; xx < 108; xx += 4.4){ x.fillStyle = rgba('#2a1a24', .35); x.beginPath(); x.arc(xx + (y === 158 ? 2.2 : 0), y, .5, 0, TAU); x.fill(); }
  }
  if (t.colo !== 'kimono'){
    /* blusa de tea lisa con motas en relevo */
    x.fillStyle = lin(34, 0, 106, 0, [[0, rgba('#ffffff', .14)], [.35, rgba('#ffffff', 0)], [.8, rgba('#200810', 0)], [1, rgba('#200810', .28)]]); x.fillRect(30, 118, 80, 56);
    if (t.patron === 'encaixe'){
      /* encaixe: florciñas caladas e ondas, en celeste, con lixeiro relevo */
      for (let i = 0; i < 20; i++){ const fx = i % 5, fy = Math.floor(i / 5), px = 36 + fx * 16 + (fy % 2) * 8, py = 126 + fy * 13;
        sombra(rgba('#20406a', .35), .8, .5); x.strokeStyle = rgba(t.patCor, .7); x.lineWidth = .6; for (let k = 0; k < 6; k++){ const a = k / 6 * TAU; x.beginPath(); x.ellipse(px + Math.cos(a) * 2.2, py + Math.sin(a) * 2.2, 1.3, .8, a, 0, TAU); x.stroke(); } semSombra();
        x.fillStyle = cla(t.patCor, .3); x.beginPath(); x.arc(px, py, .9, 0, TAU); x.fill();
        x.strokeStyle = rgba(t.patCor, .55); x.lineWidth = .5; x.beginPath(); for (let k = 0; k < 4; k++) x.arc(px + 4.5 + k * 1.6 - 1, py + 5.5, .8, PI, 0); x.stroke(); }
    } else if (t.patCor)
    for (let i = 0; i < 48; i++){ const fx = i % 8, fy = Math.floor(i / 8), px = 33 + fx * 10 + (fy % 2) * 5 + ((i * 7) % 3 - 1), py = 122 + fy * 9 + ((i * 5) % 3 - 1); x.fillStyle = rad(px - .4, py - .4, .1, 1.8, [[0, cla(t.patCor, .4)], [.7, t.patCor], [1, esc(t.patCor, .3)]]); x.beginPath(); x.arc(px, py, 1.6, 0, TAU); x.fill(); }
    x.strokeStyle = rgba(esc(top, .4), .35); x.lineWidth = .8; for (const [a, b2, c2, d] of [[48, 130, 52, 168], [92, 130, 88, 168], [62, 150, 66, 172]]){ x.beginPath(); x.moveTo(a, b2); x.quadraticCurveTo(a + 3, (b2 + d) / 2, c2, d); x.stroke(); }
    x.fillStyle = rad(70, 118, 2, 24, [[0, rgba('#300a10', .45)], [1, rgba('#300a10', 0)]]); x.fillRect(40, 112, 60, 36);
    x.restore();
    /* escote en V e colar dourado */
    if (t.letra && t.letraT){
      /* letra bordada: puntada de raso (fíos paralelos en diagonal), relevo e sombra sobre a tea */
      const oc = document.createElement('canvas'); oc.width = c.width; oc.height = c.height; const xo = oc.getContext('2d'); ESC(xo);
      xo.font = '900 25px "Arial Rounded MT Bold", "Nunito", system-ui, sans-serif'; xo.textAlign = 'center'; xo.textBaseline = 'middle';
      /* só o contorno: pespunte de fío groso seguindo o perfil da letra, sen recheo */
      xo.lineJoin = 'round'; xo.lineCap = 'butt';
      xo.setLineDash([1.1, .6]); xo.lineWidth = .9; xo.strokeStyle = t.letra; xo.strokeText(t.letraT, 70, 155);
      /* volume de cada puntada: sombra no lado de abaixo e brillo no de arriba */
      xo.globalCompositeOperation = 'source-atop';
      xo.lineWidth = .4; xo.strokeStyle = 'rgba(120,100,160,.45)'; xo.strokeText(t.letraT, 70.25, 155.35);
      xo.lineWidth = .3; xo.strokeStyle = 'rgba(255,255,255,.95)'; xo.strokeText(t.letraT, 69.8, 154.7);
      xo.globalCompositeOperation = 'source-over'; xo.setLineDash([]);
      x.save(); torso(); x.clip(); x.setTransform(1, 0, 0, 1, 0, 0);
      /* sombra do relevo e afundimento da tea arredor das puntadas */
      x.filter = `blur(${.7 * E}px) brightness(0)`; x.globalAlpha = .35; x.drawImage(oc, .5 * E, .9 * E);
      x.filter = 'none'; x.globalAlpha = 1; x.drawImage(oc, 0, 0); x.restore();
    }
    if (t.colo === 'punto'){
      /* gola redonda de canalé */
      x.save(); torso(); x.clip(); x.fillStyle = lin(0, 116, 0, 126, [[0, mix(Sk, Sd, .5)], [1, Sk]]); x.beginPath(); x.moveTo(56, 116); x.quadraticCurveTo(70, 130, 84, 116); x.closePath(); x.fill();
      sombra(rgba('#2a1020', .4), 2, 1); x.strokeStyle = mix(top, '#9aa0b8', .3); x.lineWidth = 4.6; x.beginPath(); x.moveTo(54, 115.5); x.quadraticCurveTo(70, 132, 86, 115.5); x.stroke(); semSombra();
      for (let k = 0; k <= 22; k++){ const u = k / 22, px = (1 - u) * (1 - u) * 54 + 2 * u * (1 - u) * 70 + u * u * 86, py = (1 - u) * (1 - u) * 115.5 + 2 * u * (1 - u) * 132 + u * u * 115.5, a = Math.atan2(2 * (1 - u) * (132 - 115.5) + 2 * u * (115.5 - 132), 2 * (1 - u) * 16 + 2 * u * 16) + PI / 2;
        x.strokeStyle = rgba(k % 2 ? '#ffffff' : '#3a2030', .2); x.lineWidth = .5; x.beginPath(); x.moveTo(px - Math.cos(a) * 2, py - Math.sin(a) * 2); x.lineTo(px + Math.cos(a) * 2, py + Math.sin(a) * 2); x.stroke(); }
      x.restore();
    } else if (t.colo === 'barco'){
      /* escote barco: ancho e pouco fondo, coa clavícula marcada */
      const ne = () => { x.beginPath(); x.moveTo(40, 126); x.quadraticCurveTo(70, 138, 100, 126); x.lineTo(100, 110); x.lineTo(40, 110); x.closePath(); };
      x.save(); torso(); x.clip(); ne(); x.fillStyle = lin(0, 116, 0, 134, [[0, mix(Sk, Sd, .4)], [1, Sk]]); x.fill(); x.restore();
      x.strokeStyle = rgba(Sd, .35); x.lineWidth = .8; for (const s of [-1, 1]){ x.beginPath(); x.moveTo(70 + s * 4, 126); x.quadraticCurveTo(70 + s * 12, 123, 70 + s * 22, 124); x.stroke(); }
      x.save(); torso(); x.clip(); sombra(rgba('#20200a', .35), 1.5, 1); x.strokeStyle = esc(top, .12); x.lineWidth = 2.4; x.beginPath(); x.moveTo(39, 126); x.quadraticCurveTo(70, 139, 101, 126); x.stroke(); semSombra();
      x.strokeStyle = rgba(cla(top, .35), .6); x.lineWidth = .7; x.beginPath(); x.moveTo(40, 125.4); x.quadraticCurveTo(70, 138, 100, 125.4); x.stroke(); x.restore();
    } else if (t.colo === 'traxe'){
      /* traxe: camisa branca con gola entre as solapas, solapas con pico e botón */
      const cam = t.camisa || '#ffffff';
      const v = () => { x.beginPath(); x.moveTo(57, 116); x.lineTo(70, 152); x.lineTo(83, 116); x.closePath(); };
      v(); x.fillStyle = lin(0, 116, 0, 152, [[0, esc(cam, .12)], [.3, cam], [1, esc(cam, .06)]]); x.fill();
      x.fillStyle = lin(0, 116, 0, 126, [[0, mix(Sk, Sd, .5)], [1, Sk]]); x.beginPath(); x.moveTo(63, 116); x.lineTo(70, 126); x.lineTo(77, 116); x.closePath(); x.fill();
      for (const s of [-1, 1]){ const g = () => { x.beginPath(); x.moveTo(70 + s * 7, 113); x.lineTo(70 + s * .8, 127); x.lineTo(70 + s * 11, 128); x.lineTo(70 + s * 13, 115); x.closePath(); };
        sombra(rgba('#20304a', .35), 2, 1); g(); x.fillStyle = '#ffffff'; x.fill(); semSombra(); g(); x.fillStyle = lin(70, 113, 70 + s * 12, 128, [[0, '#ffffff'], [1, '#e2e6ee']]); x.fill(); }
      x.strokeStyle = rgba('#a8b0c0', .7); x.lineWidth = .5; x.beginPath(); x.moveTo(70, 128); x.lineTo(70, 152); x.stroke();
      x.save(); torso(); x.clip();
      for (const s of [-1, 1]){ const sol = () => { x.beginPath(); x.moveTo(70 + s * 14, 114); x.lineTo(70 + s * 17, 132); x.lineTo(70 + s * 23, 136); x.lineTo(70 + s * 15, 140); x.lineTo(70, 158); x.lineTo(70 + s * 2, 158); x.lineTo(70 + s * 22, 176); x.lineTo(70 + s * 36, 176); x.lineTo(70 + s * 24, 118); x.closePath(); };
        sombra(rgba('#0a1030', .45), 3, 1.4, s * .6); sol(); x.fillStyle = top; x.fill(); semSombra();
        sol(); x.fillStyle = lin(70 + s * 14, 114, 70 + s * 4, 160, [[0, cla(top, s < 0 ? .12 : .04)], [1, esc(top, s < 0 ? .08 : .22)]]); x.fill();
        x.strokeStyle = rgba(cla(top, .4), .45); x.lineWidth = .6; x.beginPath(); x.moveTo(70 + s * 14.5, 115); x.lineTo(70 + s * 17.5, 132); x.lineTo(70 + s * 23, 136); x.stroke(); }
      x.restore();
      sombra(rgba('#0a1030', .5), 1.2, .6); x.beginPath(); x.arc(72, 164, 1.8, 0, TAU); x.fillStyle = rad(71.4, 163.4, .1, 2, [[0, cla(top, .3)], [1, esc(top, .5)]]); x.fill(); semSombra();
    } else if (t.colo === 'polo'){
      /* polo: gola de tea do mesmo cor, tapeta curta con dous botóns */
      const gc = cla(top, .08);
      x.fillStyle = lin(0, 118, 0, 132, [[0, mix(Sk, Sd, .6)], [1, Sk]]); x.beginPath(); x.moveTo(63, 117); x.lineTo(70, 132); x.lineTo(77, 117); x.closePath(); x.fill();
      sombra(rgba('#0a3020', .3), 1, .5); x.strokeStyle = esc(top, .18); x.lineWidth = 1; x.beginPath(); x.moveTo(67, 126); x.lineTo(67, 144); x.lineTo(73, 144); x.lineTo(73, 129); x.stroke(); semSombra();
      for (const y of [134, 140]){ sombra(rgba('#0a3020', .35), 1, .5); x.beginPath(); x.arc(70, y, 1.2, 0, TAU); x.fillStyle = rad(69.6, y - .4, .1, 1.4, [[0, '#ffffff'], [1, '#d8e8e0']]); x.fill(); semSombra(); }
      for (const s of [-1, 1]){ const g = () => { x.beginPath(); x.moveTo(70 + s * 8, 113); x.quadraticCurveTo(70 + s * 2, 120, 70 + s * 1, 128); x.quadraticCurveTo(70 + s * 9, 130, 70 + s * 16, 130); x.quadraticCurveTo(70 + s * 15, 122, 70 + s * 14, 116); x.closePath(); };
        sombra(rgba('#0a3020', .4), 2.5, 1.2); g(); x.fillStyle = gc; x.fill(); semSombra(); g(); x.fillStyle = lin(70, 113, 70 + s * 16, 130, [[0, cla(gc, .15)], [1, esc(gc, .12)]]); x.fill();
        x.strokeStyle = rgba(esc(top, .3), .5); x.lineWidth = .5; x.beginPath(); x.moveTo(70 + s * 2.5, 127); x.quadraticCurveTo(70 + s * 9, 128.5, 70 + s * 14.5, 128.5); x.stroke(); }
    } else if (t.colo === 'camisa'){
      /* camisa: gola de puntas, tapeta e botóns */
      x.fillStyle = lin(0, 118, 0, 130, [[0, mix(Sk, Sd, .6)], [1, rgba(Sd, 0)]]); x.beginPath(); x.moveTo(62, 117); x.lineTo(70, 128); x.lineTo(78, 117); x.closePath(); x.fill();
      sombra(rgba('#20304a', .25), .6, .3); x.strokeStyle = t.gola ? rgba(cla(top, .25), .7) : rgba('#a0a8b8', .7); x.lineWidth = .6; x.beginPath(); x.moveTo(70, 128); x.lineTo(70, 172); x.stroke(); semSombra();
      for (const y of [136, 148, 160]){ sombra(rgba('#20304a', .35), 1, .5); x.beginPath(); x.arc(70.8, y, 1.4, 0, TAU); x.fillStyle = t.gola ? rad(70.4, y - .4, .1, 1.6, [[0, cla(top, .45)], [1, esc(top, .2)]]) : rad(70.4, y - .4, .1, 1.6, [[0, '#ffffff'], [1, '#d4d8e2']]); x.fill(); semSombra(); }
      for (const s of [-1, 1]){ const g = () => { x.beginPath(); x.moveTo(70 + s * 7, 114); x.lineTo(70 + s * 1, 129); x.quadraticCurveTo(70 + s * 8, 130, 70 + s * 15, 131); x.lineTo(70 + s * 13, 117); x.closePath(); };
        const gc = t.gola || '#ffffff'; sombra(rgba('#10101a', .45), 2.5, 1.2); g(); x.fillStyle = gc; x.fill(); semSombra(); g(); x.fillStyle = lin(70, 114, 70 + s * 14, 131, [[0, cla(gc, .12)], [1, esc(gc, .15)]]); x.fill(); }
    } else if (BEBE || t.colo === 'redondo'){
      /* gola bebé: dúas lapelas redondas con puntilla */
      for (const s of [-1, 1]){ const g = () => { x.beginPath(); x.moveTo(70, 119); x.bezierCurveTo(70 + s * 4, 132, 70 + s * 20, 132, 70 + s * 22, 119); x.closePath(); };
        sombra(rgba('#6a2040', .3), 2.5, 1.2); g(); x.fillStyle = '#ffffff'; x.fill(); semSombra(); g(); x.fillStyle = lin(0, 118, 0, 132, [[0, '#ffffff'], [1, '#f1e6ec']]); x.fill();
        x.fillStyle = t.patCor; for (let k = 1; k < 8; k++){ const u = k / 8, px = 70 + s * (22 * u), py = 119 + Math.sin(u * PI) * 11.5; x.beginPath(); x.arc(px, py, .9, 0, TAU); x.fill(); } }
    } else {
    x.beginPath(); x.moveTo(58, 117); x.lineTo(70, 138); x.lineTo(82, 117); x.closePath(); x.fillStyle = lin(0, 118, 0, 138, [[0, mix(Sk, Sd, .5)], [1, Sk]]); x.fill();
    sombra(rgba('#3a1010', .35), 1.5, 1); x.strokeStyle = esc(top, .15); x.lineWidth = 2.2; x.beginPath(); x.moveTo(57, 117); x.lineTo(70, 139); x.lineTo(83, 117); x.stroke(); semSombra();
    if (t.patron === 'encaixe'){ x.fillStyle = t.patCor; for (let k = 0; k <= 8; k++){ const u = k / 8; for (const s of [-1, 1]){ const px = 70 + s * (13 - u * 13) + s * 1.6, py = 117 + u * 22; x.beginPath(); x.arc(px, py, .9, 0, TAU); x.fill(); } } }
    }
    if (t.colar){ x.strokeStyle = esc(t.colar, .25); x.lineWidth = .9; x.beginPath(); x.moveTo(61, 118); x.quadraticCurveTo(70, 132, 79, 118); x.stroke(); x.strokeStyle = cla(t.colar, .3); x.lineWidth = .5; x.beginPath(); x.moveTo(61, 117.6); x.quadraticCurveTo(70, 131.4, 79, 117.6); x.stroke();
      sombra(rgba('#3a1a00', .4), 1.2, .8); x.beginPath(); x.arc(70, 127.5, 2.3, 0, TAU); x.fillStyle = rad(69.3, 126.8, .2, 2.4, [[0, '#fff4c0'], [.5, t.colar], [1, esc(t.colar, .4)]]); x.fill(); semSombra(); }
  } else {
  /* punto en canalé: columnas de V redondeadas */
  for (let xx = 32; xx < 110; xx += 4){ x.fillStyle = rgba('#000020', .1); x.fillRect(xx + 3.2, 118, .8, 56); for (let y = 120; y < 174; y += 2.6){ x.strokeStyle = rgba('#ffffff', .1); x.lineWidth = .7; x.beginPath(); x.moveTo(xx + .3, y); x.lineTo(xx + 1.6, y + 1.4); x.lineTo(xx + 2.9, y); x.stroke(); } }
  x.fillStyle = rad(70, 118, 2, 26, [[0, rgba('#0a0820', .55)], [1, rgba('#0a0820', 0)]]); x.fillRect(36, 110, 68, 40);
  x.fillStyle = lin(34, 0, 106, 0, [[0, rgba('#ffffff', .12)], [.3, rgba('#ffffff', 0)], [.8, rgba('#000020', 0)], [1, rgba('#000020', .25)]]); x.fillRect(30, 118, 80, 56);
  x.restore();
  /* golas brancas en volume, con sombra */
  }
  if (t.colo === 'kimono')
  for (const [a, b, c2, d] of [[57, 118, 80, 156], [83, 118, 70, 138]]){
    sombra(rgba('#0a1040', .45), 2.5, 1.2); x.strokeStyle = '#d8dcea'; x.lineWidth = 6; x.beginPath(); x.moveTo(a, b); x.lineTo(c2, d); x.stroke(); semSombra();
    x.strokeStyle = '#ffffff'; x.lineWidth = 3.4; x.beginPath(); x.moveTo(a - 1, b + .2); x.lineTo(c2 - 1, d + .2); x.stroke();
    x.strokeStyle = rgba('#a8b0d0', .6); x.lineWidth = 1; x.beginPath(); x.moveTo(a + 2, b); x.lineTo(c2 + 2, d); x.stroke(); }

  if (o.avental){ /* tiras do mandil */ for (const [a, b] of [[54, 60], [86, 80]]){ sombra(rgba('#10204a', .4), 2, 1); x.strokeStyle = '#f4f2ee'; x.lineWidth = 3.2; x.beginPath(); x.moveTo(a, 172); x.lineTo(b, 119); x.stroke(); semSombra();
      x.strokeStyle = rgba('#c8ccd8', .8); x.lineWidth = .8; x.beginPath(); x.moveTo(a + 1, 172); x.lineTo(b + 1, 119); x.stroke(); } }
  /* ---------- pescozo e orellas ---------- */
  x.beginPath(); x.moveTo(62, 98); x.lineTo(78, 98); x.lineTo(79, 120); x.quadraticCurveTo(70, 125, 61, 120); x.closePath();
  x.fillStyle = lin(60, 0, 80, 0, [[0, Sk], [.6, mix(Sk, Sd, .4)], [1, Sd]]); x.fill();
  x.fillStyle = rad(70, 100, 1, 17, [[0, rgba('#6a2414', .55)], [1, rgba('#6a2414', 0)]]); x.fillRect(54, 96, 32, 26);
  for (const s of [-1, 1]){ x.beginPath(); x.ellipse(70 + s * 39, 75, 6.4, 9.4, s * .22, 0, TAU); x.fillStyle = rad(70 + s * 38, 72, 1, 10, [[0, Sl], [.5, Sk], [1, Sd]]); x.fill();
    x.beginPath(); x.ellipse(70 + s * 39.6, 76, 2.6, 5, s * .22, 0, TAU); x.fillStyle = rgba('#a03a2a', .32); x.fill();
    x.fillStyle = rgba('#ff8a70', .25); x.beginPath(); x.ellipse(70 + s * 40.5, 74, 2, 6, s * .22, 0, TAU); x.fill(); }
  /* dous brincos de prata, un en cada lóbulo */
  if (t.pendentes === 'colgantes') for (const s of [-1, 1]){ const bx = 70 + s * 40.6, by = 82.4, ag = t.brinco || '#d8d8dc';
    /* aro pequeno de prata no lóbulo */
    sombra(rgba('#3a1a10', .4), 1, .5); x.strokeStyle = esc(ag, .35); x.lineWidth = .9; x.beginPath(); x.arc(bx, by + 1.6, 1.9, 0, TAU); x.stroke(); semSombra();
    x.strokeStyle = cla(ag, .3); x.lineWidth = .4; x.beginPath(); x.arc(bx - .2, by + 1.4, 1.9, PI * 1.1, PI * 1.6); x.stroke();
    /* colgante: pinga á esquerda, pluma á dereita */
    const py = by + 3.6; x.strokeStyle = esc(ag, .3); x.lineWidth = .4; x.beginPath(); x.moveTo(bx, py); x.lineTo(bx, py + 1.2); x.stroke();
    sombra(rgba('#3a1a10', .4), 1, .6);
    if (s < 0){ /* infinito en vertical: dous lazos unidos */ x.strokeStyle = esc(ag, .3); x.lineWidth = .9; x.beginPath(); x.moveTo(bx, py + 4.3); x.bezierCurveTo(bx + 2.4, py + 2.2, bx + 1.6, py + .6, bx, py + 1.2); x.bezierCurveTo(bx - 1.6, py + .6, bx - 2.4, py + 2.2, bx, py + 4.3); x.bezierCurveTo(bx + 2.4, py + 6.4, bx + 1.6, py + 8, bx, py + 7.4); x.bezierCurveTo(bx - 1.6, py + 8, bx - 2.4, py + 6.4, bx, py + 4.3); x.stroke(); semSombra();
      x.strokeStyle = cla(ag, .35); x.lineWidth = .35; x.stroke(); }
    else { x.beginPath(); x.moveTo(bx, py + 1.2); x.quadraticCurveTo(bx + 2, py + 5, bx + .3, py + 10); x.quadraticCurveTo(bx - 1.8, py + 5, bx, py + 1.2); x.fillStyle = lin(bx - 1.6, 0, bx + 1.6, 0, [[0, cla(ag, .4)], [.5, ag], [1, esc(ag, .45)]]); x.fill(); semSombra();
      x.strokeStyle = esc(ag, .4); x.lineWidth = .25; x.beginPath(); x.moveTo(bx, py + 1.6); x.quadraticCurveTo(bx + .5, py + 5.5, bx + .3, py + 9.6); x.stroke();
      for (let k = 0; k < 6; k++){ const yy = py + 2.6 + k * 1.2; x.beginPath(); x.moveTo(bx + .2, yy); x.lineTo(bx - 1.2, yy + .9); x.moveTo(bx + .3, yy); x.lineTo(bx + 1.5, yy + .9); x.stroke(); } }
    semSombra(); }
  else if (t.brinco) for (const s of [-1, 1]){ const bx = 70 + s * 40.6, by = 82.4; sombra(rgba('#3a1a10', .45), 1, .5); x.beginPath(); x.arc(bx, by, 1.5, 0, TAU); x.fillStyle = rad(bx - .5, by - .5, .1, 1.7, [[0, '#ffffff'], [.4, t.brinco], [1, esc(t.brinco, .45)]]); x.fill(); semSombra(); }

  /* ---------- cabeza: cranio grande e redondo, meixelas cheas ---------- */
  const cara = () => { x.beginPath(); x.moveTo(30, 62); x.bezierCurveTo(29, 17, 111, 17, 110, 62); x.bezierCurveTo(110, 87, 99, 105, 84, 110); x.quadraticCurveTo(70, 115, 56, 110); x.bezierCurveTo(41, 105, 30, 87, 30, 62); x.closePath(); };
  sombra(rgba('#3a1020', .25), 5, 2); cara(); x.fillStyle = Sk; x.fill(); semSombra();
  cara(); x.fillStyle = rad(56, 56, 3, 66, [[0, Sl], [.4, cla(Sk, .08)], [.78, mix(Sk, Sd, .45)], [1, Sd]]); x.fill();
  x.save(); cara(); x.clip();
  /* dispersión subsuperficial: bordo morno */
  x.strokeStyle = rgba('#ff7a5a', .18); x.lineWidth = 5; cara(); x.stroke();
  /* sombra do pelo na fronte */
  x.fillStyle = lin(0, 36, 0, 62, [[0, rgba('#7a2a1a', .6)], [1, rgba('#7a2a1a', 0)]]); x.fillRect(20, 26, 100, 38);
  /* meixelas */
  for (const s of [-1, 1]){ x.fillStyle = rad(70 + s * 22, 88, 1, 14, [[0, rgba('#ff5a5a', .38)], [.6, rgba('#ff7a6a', .14)], [1, rgba('#ff7a6a', 0)]]); x.fillRect(40 + s * 22, 70, 60, 36);
    x.fillStyle = rad(70 + s * 21, 84, .5, 4, [[0, rgba('#ffffff', .35)], [1, rgba('#ffffff', 0)]]); x.fillRect(60 + s * 21, 78, 20, 12); }
  /* luz de rebote azul desde abaixo e recorte frío á dereita */
  x.fillStyle = lin(0, 96, 0, 114, [[0, rgba('#8ab8ff', 0)], [1, rgba('#8ab8ff', .22)]]); x.fillRect(30, 96, 80, 20);
  x.fillStyle = lin(98, 0, 111, 0, [[0, rgba('#c8dcff', 0)], [1, rgba('#c8dcff', .38)]]); x.fillRect(96, 30, 16, 82);
  x.restore();

  /* ---------- nariz ---------- */
  x.fillStyle = rad(72, 91, 1, 7, [[0, rgba('#8a2a1a', .28)], [1, rgba('#8a2a1a', 0)]]); x.fillRect(62, 84, 20, 14);
  x.beginPath(); x.ellipse(71, 87, 4.6, 3.8, 0, 0, TAU); x.fillStyle = rad(69.6, 85.4, .4, 5.2, [[0, cla(Sk, .35)], [.55, mix(Sk, '#f0806a', .22)], [1, rgba(Sd, 0)]]); x.fill();
  x.fillStyle = rgba('#ffffff', .8); x.beginPath(); x.ellipse(69.5, 85.4, 1.2, .8, -.4, 0, TAU); x.fill();

  const DEC = o.expr === 'decidida' ? 1 : 0, XP = EXPR[o.expr] || EXPR.neutra;
  const oo = Object.assign({}, o, {olloSc: XP.sc, sq: XP.sq || 0, pech: XP.pech, ab: Math.min(o.ab == null ? 1 : o.ab, XP.ab || 1)});
  /* ---------- ollos pequenos e redondos con pálpebra en volume ---------- */
  for (const s of [-1, 1]){ const ex = 70 + s * 16, ey = 74;
    if (!o.sinOllos) olloSo(x, E, t, s, ex, ey, oo);
    const bAs = XP.asim && s < 0 ? -3.4 : 0, bIn = XP.inY + XP.lift + bAs, bOut = XP.outY + XP.lift + bAs * .6, bMid = XP.lift * .9 + bAs + (XP.inY < -2 ? 1.2 : 0);
    /* cella grosa e suave, en volume */
    const cb = REVO ? esc(Hc, .15) : GRIS ? esc(Hc, .2) : AVOA ? mix(Hc, '#7a7470', .35) : mix(Hc, '#6a4420', .45);
    sombra(rgba('#6a2a1a', .25), 1.5, .8); x.strokeStyle = BEBE ? rgba(cb, .55) : cb; x.lineWidth = BEBE ? 2.2 : NENO ? 2.9 : (DEGR || GRIS) ? 4.2 : 3.6; x.beginPath(); x.moveTo(ex - s * 7, ey - 12.4 + bIn); x.quadraticCurveTo(ex + s * .5, ey - 16 + bMid, ex + s * 8.5, ey - 13 + bOut); x.stroke(); semSombra();
    x.strokeStyle = rgba(cla(cb, .45), .65); x.lineWidth = 1.1; x.beginPath(); x.moveTo(ex - s * 4, ey - 14.6 + bIn * .7); x.quadraticCurveTo(ex + s * .5, ey - 16.2 + bMid, ex + s * 5, ey - 14.6 + bOut * .6); x.stroke(); }

  /* ---------- barba curta con canas: capa propia con fíos e bordos suaves; bigote que deixa a boca libre ---------- */
  if (t.barba){ const oc = document.createElement('canvas'); oc.width = c.width; oc.height = c.height; const xm = x; x = oc.getContext('2d'); ESC(x); x.lineCap = 'round';
    const zona = () => { x.beginPath(); x.moveTo(30, 66); x.quadraticCurveTo(34, 84, 44, 90); x.quadraticCurveTo(52, 92, 58, 92.5); x.quadraticCurveTo(62, 89.5, 70, 90); x.quadraticCurveTo(78, 89.5, 82, 92.5); x.quadraticCurveTo(88, 92, 96, 90); x.quadraticCurveTo(106, 84, 110, 66);
      x.lineTo(112, 66); x.bezierCurveTo(110, 92, 96, 111, 70, 112); x.bezierCurveTo(44, 111, 30, 92, 28, 66); x.closePath(); };
    if (t.barbaPerilla){
      /* barba curta e uniforme: o mesmo ton, a mesma densidade e as mesmas canas en meixelas, bigote e queixo */
      const gr = t.barbaGris || '#a8a098';
      zona(); x.fillStyle = rgba(mix(t.barba, gr, .08), .42); x.fill();
      x.save(); zona(); x.clip();
      { const rn = RNG(37); for (let i = 0; i < 700; i++){ const px = 28 + rn() * 84, py = 64 + rn() * 52, bi = py < 97.5 && Math.abs(px - 70) < 14, a = bi ? PI / 2 + (px - 70) * .015 : Math.atan2(py - 70, px - 70) + (rn() - .5) * .6, l = .8 + rn() * 1, cn = rn() < .22;
        x.strokeStyle = cn ? rgba(cla(gr, .2), .32) : rgba(rn() < .5 ? esc(t.barba, .45) : esc(t.barba, .15), .48); x.lineWidth = .28; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); } }
    } else {
    zona(); x.fillStyle = t.barba; x.fill();
    x.save(); zona(); x.clip();
    const Lz = (yy) => lin(0, 66, 0, 118, [[0, rgba('#ffffff', .1)], [.5, rgba('#000000', 0)], [1, rgba('#000000', .35)]]);
    x.fillStyle = Lz(); x.fillRect(20, 60, 100, 62);
    /* fíos curtos: escuros e algunhas canas */
    { const rn = RNG(37); for (let i = 0; i < 1100; i++){ const px = 28 + rn() * 84, py = 66 + rn() * 50, a = Math.atan2(py - 70, px - 70) + (rn() - .5) * .6, l = .9 + rn() * 1.1, cn = rn() < .14;
      x.strokeStyle = cn ? rgba(t.barbaGris || '#a8a098', .25 + rn() * .2) : rgba(rn() < .5 ? esc(t.barba, .45) : cla(t.barba, .2), .45); x.lineWidth = .35; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); } }
    }
    x.restore();
    if (t.barbaPerilla){ x.globalCompositeOperation = 'destination-out'; for (const s of [-1, 1]){ x.fillStyle = lin(0, 64, 0, 86, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]); x.fillRect(s < 0 ? 20 : 84, 60, 36, 26); } x.globalCompositeOperation = 'source-over'; }
    if (t.barbaPerilla){ x.globalCompositeOperation = 'destination-out'; for (const s of [-1, 1]){ x.fillStyle = rad(70 + s * 5.4, 105, .3, 4.4, [[0, 'rgba(0,0,0,1)'], [.65, 'rgba(0,0,0,.95)'], [1, 'rgba(0,0,0,0)']]); x.beginPath(); x.ellipse(70 + s * 5.4, 105, 2.4, 4.4, s * .15, 0, TAU); x.fill(); } x.globalCompositeOperation = 'source-over'; }
    /* deixa libre a boca e o beizo inferior */
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,1)'; x.beginPath(); x.moveTo(62.5, 96.4); x.quadraticCurveTo(70, 94.8, 77.5, 96.4); x.quadraticCurveTo(76, 102, 70, 102.2); x.quadraticCurveTo(64, 102, 62.5, 96.4); x.fill(); x.globalCompositeOperation = 'source-over';
    x = xm; x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
    x.filter = `blur(${2 * E}px) brightness(0)`; x.globalAlpha = .25; x.drawImage(oc, 0, .8 * E);
    x.filter = `blur(${.8 * E}px)`; x.globalAlpha = 1; x.drawImage(oc, 0, 0); x.filter = 'none'; x.globalAlpha = .7; x.drawImage(oc, 0, 0); x.restore();
  }
  /* ---------- boca: sorriso con beizo inferior en volume ---------- */
  x.fillStyle = rad(70, 99, .5, 6, [[0, rgba('#c0504a', .35)], [1, rgba('#c0504a', 0)]]); x.fillRect(62, 94, 16, 10);
  if (t.labios){ x.beginPath(); x.moveTo(63.5, 97.2); x.quadraticCurveTo(70, 103.6, 76.5, 97.2); x.quadraticCurveTo(70, 99.6, 63.5, 97.2); x.fillStyle = lin(0, 97, 0, 103, [[0, t.labios], [1, cla(t.labios, .2)]]); x.fill(); }
  /* boca segundo a expresión (o.boca: 'aberta' forza sorpresa) */
  const TB = o.boca === 'aberta' ? 'O' : (o.sorri && XP.bocaS) ? XP.bocaS : (o.sorri && XP.boca === 'firme') ? 'sorriso' : XP.boca;
  const FIRME = TB === 'firme', ABERTA = TB === 'O' || TB === 'gran' || TB === 'onda';
  const dentro = (path, dentes = true, lingua = true) => { path(); x.fillStyle = '#4a1218'; x.fill(); x.save(); path(); x.clip();
    if (dentes){ x.fillStyle = lin(0, 94, 0, 99, [[0, '#ffffff'], [1, '#e8ddd8']]); x.fillRect(58, 93, 24, 4.2); }
    if (lingua){ x.fillStyle = rad(70, 104, .5, 5, [[0, '#f0808a'], [1, '#c04a58']]); x.beginPath(); x.ellipse(70, 104.4, 5, 3, 0, 0, TAU); x.fill(); }
    x.restore(); x.strokeStyle = '#7a2a2c'; x.lineWidth = .9; path(); x.stroke(); };
  if (TB === 'O'){ const a = o.abre || 1; dentro(() => { x.beginPath(); x.ellipse(70, 100.6, 4.4 * a, 5.4 * a, 0, 0, TAU); }, false, true); }
  else if (TB === 'gran'){ dentro(() => { x.beginPath(); x.moveTo(60, 96); x.quadraticCurveTo(70, 98.6, 80, 96); x.quadraticCurveTo(78.6, 107.6, 70, 108); x.quadraticCurveTo(61.4, 107.6, 60, 96); x.closePath(); });
    x.strokeStyle = rgba('#a04a40', .5); x.lineWidth = .8; for (const sx of [-1, 1]){ x.beginPath(); x.arc(70 + sx * 9.6, 96.6, 1.6, sx < 0 ? -.2 : PI - 1, sx < 0 ? 1 : PI + .2); x.stroke(); } }
  else if (TB === 'onda'){ dentro(() => { x.beginPath(); x.moveTo(60.5, 100.4); x.bezierCurveTo(63.5, 95.8, 66.5, 98, 70, 96.8); x.bezierCurveTo(73.5, 95.8, 76.5, 98, 79.5, 99.8); x.quadraticCurveTo(76, 105, 70, 104); x.quadraticCurveTo(64, 105.2, 60.5, 100.4); x.closePath(); }, true, false); }
  else if (FIRME){ x.strokeStyle = '#7a2a2c'; x.lineWidth = 1.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(63.5, 98.6); x.quadraticCurveTo(70, 99.4, 76.5, 97.8); x.stroke(); x.lineWidth = .8; x.beginPath(); x.moveTo(76.5, 97.8); x.lineTo(77.6, 97); x.stroke(); }
  else if (TB === 'confiada'){ x.strokeStyle = '#7a2a2c'; x.lineWidth = 1.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(63, 98.2); x.quadraticCurveTo(70, 101.4, 77.4, 95.8); x.stroke(); x.lineWidth = .8; x.beginPath(); x.arc(78.4, 95.6, 1.3, PI * .6, PI * 1.3); x.stroke(); }
  else if (TB === 'picara'){ x.strokeStyle = '#7a2a2c'; x.lineWidth = 1.5; x.lineCap = 'round'; x.beginPath(); x.moveTo(64, 98.8); x.quadraticCurveTo(71, 100.6, 77.6, 95.4); x.stroke(); x.lineWidth = .8; x.beginPath(); x.arc(78.6, 95.2, 1.2, PI * .6, PI * 1.3); x.stroke(); }
  else { x.strokeStyle = '#7a2a2c'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(63, 97); x.quadraticCurveTo(70, 101.8, 77, 97); x.stroke(); }
  /* rubor extra e pinga de suor */
  if (XP.rubor || TB === 'gran') for (const sx of [-1, 1]){ x.fillStyle = rad(70 + sx * 22, 90, .5, 8, [[0, rgba('#ff6a7a', (XP.rubor || .25) * .7)], [1, rgba('#ff6a7a', 0)]]); x.fillRect(70 + sx * 22 - 9, 81, 18, 18); }
  if (XP.suor){ sombra(rgba('#20406a', .3), 1.2, .6); x.beginPath(); x.moveTo(101, 52); x.quadraticCurveTo(97.4, 59, 99, 61.4); x.quadraticCurveTo(101, 63.4, 103, 61.4); x.quadraticCurveTo(104.6, 59, 101, 52); x.fillStyle = lin(97, 52, 104, 62, [[0, '#e8f6ff'], [1, '#7ab8e8']]); x.fill(); semSombra(); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(99.8, 59.2, .7, 1.4, -.3, 0, TAU); x.fill(); }
  x.beginPath(); x.ellipse(70, 101.6, 4, 1.4, 0, 0, TAU); x.fillStyle = rad(70, 101, .3, 4, [[0, rgba('#ffc0b0', .7)], [1, rgba('#f0907a', 0)]]); x.fill();
  /* aparato dental: sorriso aberto cos dentes e o arame con brackets */
  if (t.talla === 'nena' && TB === 'gran'){ x.strokeStyle = '#9aa4b0'; x.lineWidth = .5; x.beginPath(); x.moveTo(62.5, 95.6); x.quadraticCurveTo(70, 98.6, 77.5, 95.6); x.stroke(); for (let k = -3; k <= 3; k++){ x.fillStyle = '#c8d0da'; x.fillRect(70 + k * 2.2 - .5, 96.4 - Math.abs(k) * .3, 1, 1.1); } }
  if (t.talla === 'nena' && TB === 'sorriso'){ const bo = () => { x.beginPath(); x.moveTo(62.5, 96.5); x.quadraticCurveTo(70, 98.2, 77.5, 96.5); x.quadraticCurveTo(70, 105.5, 62.5, 96.5); x.closePath(); };
    bo(); x.fillStyle = '#6a2028'; x.fill(); x.save(); bo(); x.clip();
    x.fillStyle = lin(0, 97, 0, 101.5, [[0, '#ffffff'], [1, '#e8dcd6']]); x.beginPath(); x.moveTo(63, 96.6); x.quadraticCurveTo(70, 98.3, 77, 96.6); x.lineTo(76, 100); x.quadraticCurveTo(70, 101.6, 64, 100); x.closePath(); x.fill();
    x.strokeStyle = '#9aa4b0'; x.lineWidth = .5; x.beginPath(); x.moveTo(63.5, 98.4); x.quadraticCurveTo(70, 100.2, 76.5, 98.4); x.stroke();
    for (let k = -3; k <= 3; k++){ const bx = 70 + k * 1.9, by = 99.3 - Math.abs(k) * .25; x.fillStyle = '#c8d0da'; x.fillRect(bx - .45, by - .5, .9, 1); x.fillStyle = '#ffffff'; x.fillRect(bx - .45, by - .5, .4, .4); }
    x.restore(); x.strokeStyle = '#8a3a3c'; x.lineWidth = .9; bo(); x.stroke(); }
  /* sombra de barba afeitada: gran gris azulado moi fino na mandíbula, queixo e beizo superior */
  if (DEGR || TUPE || GRIS){ const fb = TUPE ? .6 : GRIS ? .85 : 1, oc = document.createElement('canvas'); oc.width = c.width; oc.height = c.height; const xo = oc.getContext('2d'); ESC(xo);
    const zona = () => { xo.beginPath(); xo.moveTo(31, 74); xo.quadraticCurveTo(38, 94, 50, 99); xo.quadraticCurveTo(57, 95, 62, 94.5); xo.quadraticCurveTo(70, 92.5, 78, 94.5); xo.quadraticCurveTo(83, 95, 90, 99); xo.quadraticCurveTo(102, 94, 109, 74);
      xo.lineTo(112, 120); xo.lineTo(28, 120); xo.closePath(); };
    zona(); xo.fillStyle = `rgba(70,78,92,${.13 * fb})`; xo.fill();
    /* deixa libre a boca */
    xo.globalCompositeOperation = 'destination-out'; xo.fillStyle = 'rgba(0,0,0,.85)'; xo.beginPath(); xo.ellipse(70, 99, 8.5, 3.2, 0, 0, TAU); xo.fill(); xo.globalCompositeOperation = 'source-over';
    { const rn = RNG(31); xo.save(); zona(); xo.clip(); for (let i = 0; i < 900; i++){ const px = 28 + rn() * 84, py = 72 + rn() * 48; xo.fillStyle = `rgba(40,44,54,${(.08 + rn() * .12) * fb})`; xo.fillRect(px, py, .35, .35); } xo.restore(); }
    x.save(); cara(); x.clip(); x.setTransform(1, 0, 0, 1, 0, 0); x.filter = `blur(${1.1 * E}px)`; x.drawImage(oc, 0, 0); x.filter = 'none'; x.globalAlpha = .45; x.drawImage(oc, 0, 0); x.restore(); }
  /* engurras suaves: fronte, ollos e sucos nasoxenianos */
  if (t.rugas){ x.save(); cara(); x.clip(); x.lineCap = 'round';
    const ruga = (f) => { x.strokeStyle = rgba(Sd, .45); x.lineWidth = .9; x.beginPath(); f(); x.stroke(); x.strokeStyle = rgba(Sl, .35); x.lineWidth = .6; x.save(); x.translate(0, .8); x.beginPath(); f(); x.stroke(); x.restore(); };
    ruga(() => { x.moveTo(52, 50); x.quadraticCurveTo(70, 47, 88, 50); }); ruga(() => { x.moveTo(56, 54.5); x.quadraticCurveTo(70, 52, 84, 54.5); });
    for (const s of [-1, 1]){ ruga(() => { x.moveTo(70 + s * 6, 88); x.quadraticCurveTo(70 + s * 13, 93, 70 + s * 10.5, 101); });
      ruga(() => { x.moveTo(70 + s * 10, 83); x.quadraticCurveTo(70 + s * 16, 85.5, 70 + s * 22, 83); });
      for (const k of [-1, 0, 1]) ruga(() => { x.moveTo(70 + s * 30, 72 + k * 2.5); x.lineTo(70 + s * 34, 71 + k * 3.5); }); }
    x.restore(); }
  for (const s of [-1, 1]){ x.fillStyle = rad(70 + s * 8.4, 97, .2, 2.2, [[0, rgba('#9a3a2a', .4)], [1, rgba('#9a3a2a', 0)]]); x.fillRect(64 + s * 8.4, 93, 12, 8); }

  if (REVO){
    /* ---------- pelo curto peiteado cara arriba e á dereita, cun mechón que se levanta no alto; laterais curtos ---------- */
    const oc = document.createElement('canvas'); oc.width = c.width; oc.height = c.height; const xm = x; x = oc.getContext('2d'); ESC(x); x.lineCap = 'round';
    const rn = RNG(29);
    x.fillStyle = P.base;
    /* laterais e nuca, pegados */
    /* toda a zona do pelo ata a liña real do pelo (sen ocos nas tempas): curva suave e lixeiramente irregular */
    x.beginPath(); x.moveTo(28.6, 78); x.bezierCurveTo(22, 12, 118, 12, 111.4, 78); x.lineTo(106.5, 78); x.bezierCurveTo(107.5, 66, 107, 56, 104, 50);
    x.quadraticCurveTo(99, 45.6, 92, 44.6); x.quadraticCurveTo(84, 42.8, 76, 43.4); x.quadraticCurveTo(70, 43.8, 64, 43.4); x.quadraticCurveTo(54, 43, 46, 44.8); x.quadraticCurveTo(39, 47, 36, 50); x.bezierCurveTo(33, 56, 32.5, 66, 33.5, 78); x.closePath(); x.fill();
    /* fíos curtos que rompen a liña do pelo */
    
    /* parte de arriba con volume: sobe desde a fronte e vai cara á dereita, co mechón levantado */
    const tp = () => { x.beginPath(); x.moveTo(30, 58); x.bezierCurveTo(27.5, 36, 39, 22.5, 56, 19.5); x.bezierCurveTo(66, 17.5, 76, 16.5, 84, 16); x.bezierCurveTo(88, 15, 91, 14.6, 93, 15);
      x.quadraticCurveTo(92, 15.5, 93, 16.5); x.bezierCurveTo(104, 18, 112, 28, 110.5, 42); x.lineTo(110, 58); x.quadraticCurveTo(104, 46, 94, 42); x.bezierCurveTo(80, 38, 60, 37, 48, 40); x.quadraticCurveTo(36, 46, 30, 58); x.closePath(); };
    tp(); x.fill();
    /* uns fíos soltos que saen do mechón */
    x.strokeStyle = P.base; x.lineWidth = 1.2; for (const [ax, ay, bx2, by2, cx2, cy2] of [[84, 16, 92, 11, 88, 12], [88, 16, 97, 13, 93, 12]]){ x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(cx2, cy2, bx2, by2); x.stroke(); }
    x.save(); x.globalCompositeOperation = 'source-atop';
    x.fillStyle = rad(58, 16, 2, 66, [[0, mix(P.base, P.claro, .5)], [.35, mix(P.base, P.claro, .15)], [.7, P.base], [1, P.ao]]); x.fillRect(10, -10, 120, 100);
    /* laterais máis curtos: algo de pel a través */
    /* fíos: saen da liña do pelo, soben e curvan cara á dereita */
    for (let i = 0; i < 70; i++){ const u = rn(), sx = 36 + u * 72, sy = 46 - Math.sin(u * PI) * 6 + rn() * 3, ex = sx + 10 + rn() * 16 - u * 4, ey = Math.max(16, sy - 18 - rn() * 10 + u * 6), cx2 = sx - 2 + rn() * 4, cy2 = (sy + ey) / 2 - 2;
      const L = luzEn((sx + ex) / 2, (sy + ey) / 2);
      x.strokeStyle = rn() < .6 ? rgba(P.ao, .14 + rn() * .2) : rgba(mix(P.base, P.moi, .55), (.06 + rn() * .12) * (.4 + L.d)); x.lineWidth = .5 + rn() * .9;
      x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo(cx2, cy2, ex, ey); x.stroke(); }
    /* laterais en degradado: o pelo vaise aclarando e afinando cara abaixo, con gran de pelo rapado */
    { const Lc = mix(P.base, Sk, .5);
      for (const [x0, x1] of [[14, 39], [101, 126]]){ x.fillStyle = lin(0, 54, 0, 82, [[0, rgba(Lc, 0)], [.35, rgba(Lc, .35)], [.75, rgba(Lc, .7)], [1, rgba(mix(Lc, Sk, .4), .9)]]); x.fillRect(x0, 54, x1 - x0, 30); }
      for (let i = 0; i < 500; i++){ const side = rn() < .5, px = side ? 26 + rn() * 12 : 102 + rn() * 12, py = 50 + rn() * 30; x.fillStyle = rgba(esc(P.base, .3), .35 * (1 - (py - 50) / 34)); x.fillRect(px, py, .45, .45); } }
    /* sombra baixo o volume de arriba, sobre a liña do pelo */
    x.fillStyle = lin(0, 36, 0, 46, [[0, rgba(P.ao, 0)], [1, rgba(P.ao, .16)]]); x.fillRect(24, 36, 92, 12);
    x.restore();
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = lin(0, 74, 0, 86, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]); x.fillRect(16, 74, 108, 14); x.globalCompositeOperation = 'source-over';
    x = xm; x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
    x.filter = `blur(${3 * E}px) brightness(0)`; x.globalAlpha = .25; x.drawImage(oc, 0, 1.5 * E);
    x.filter = `blur(${.9 * E}px)`; x.globalAlpha = 1; x.drawImage(oc, 0, 0);
    x.filter = 'none'; x.globalAlpha = .8; x.drawImage(oc, 0, 0); x.restore();
  } else if (GRIS){
    /* ---------- pelo gris curto con raia á esquerda: todo nunha soa capa (arriba e laterais), coa mesma luz, e bordos suaves ---------- */
    const Lc = t.lado || cla(Hc, .2);
    const oc = document.createElement('canvas'); oc.width = c.width; oc.height = c.height; const xm = x; x = oc.getContext('2d'); ESC(x); x.lineCap = 'round';
    const zona = () => { x.beginPath(); x.moveTo(27, 80); x.bezierCurveTo(19, 0, 121, 0, 113, 80); x.lineTo(104, 80); x.bezierCurveTo(105, 60, 102, 48, 96, 44); x.bezierCurveTo(86, 38, 70, 37, 56, 40); x.quadraticCurveTo(42, 42, 37, 52); x.bezierCurveTo(35, 60, 36, 70, 36, 80); x.closePath(); };
    zona(); x.fillStyle = lin(0, 18, 0, 80, [[0, Hc], [.4, mix(Hc, Lc, .45)], [1, Lc]]); x.fill();
    x.save(); zona(); x.clip();
    /* luz esférica única */
    x.fillStyle = rad(56, 22, 2, 66, [[0, rgba('#ffffff', .28)], [.4, rgba('#ffffff', .06)], [.75, rgba('#000000', .04)], [1, rgba('#000000', .32)]]); x.fillRect(16, 4, 108, 80);
    /* fíos peiteados: á dereita da raia van cara ao lado e baixan ata os laterais; á esquerda caen cara abaixo */
    { const rn = RNG(23);
      for (let i = 0; i < 22; i++){ const u = i / 21, sx = 54 + u * 6, sy = 18 + u * 22, ex = 104 + rn() * 6, ey = 40 + u * 34 + rn() * 3, cx2 = 84 + u * 8, cy2 = 16 + u * 26;
        x.strokeStyle = rgba(P.ao, .1 + rn() * .1); x.lineWidth = 1.2 + rn(); x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo(cx2, cy2, ex, ey); x.stroke();
        x.strokeStyle = rgba('#ffffff', .06 + rn() * .08); x.lineWidth = .7; x.beginPath(); x.moveTo(sx + .5, sy - 1.2); x.quadraticCurveTo(cx2, cy2 - 1.4, ex, ey - 1.4); x.stroke(); }
      for (let i = 0; i < 9; i++){ const u = i / 8, sy = 18 + u * 22, ex = 30 + rn() * 4, ey = 46 + u * 30;
        x.strokeStyle = rgba(P.ao, .09 + rn() * .08); x.lineWidth = 1.2 + rn(); x.beginPath(); x.moveTo(52, sy); x.quadraticCurveTo(36, sy + 4, ex, ey); x.stroke(); } }
    /* raia moi suave */
    x.strokeStyle = rgba(P.ao, .18); x.lineWidth = 1.4; x.beginPath(); x.moveTo(54, 40); x.quadraticCurveTo(54, 30, 58, 18); x.stroke();
    /* oclusión na liña do pelo, xunto á fronte */
    x.strokeStyle = rgba(P.ao, .3); x.lineWidth = 3; x.beginPath(); x.moveTo(104, 76); x.bezierCurveTo(105, 60, 102, 48, 96, 44); x.bezierCurveTo(86, 38, 70, 37, 56, 40); x.quadraticCurveTo(42, 42, 37, 52); x.bezierCurveTo(35, 60, 36, 70, 36, 76); x.stroke();
    x.restore();
    /* os laterais esvaécense antes das orellas */
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = lin(0, 58, 0, 80, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,1)']]); x.fillRect(16, 58, 108, 24); x.globalCompositeOperation = 'source-over';
    x = xm;
    /* sombra suave sobre a pel e capa composta: copia desenfocada debaixo e nítida enriba, para un bordo sen corte */
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
    x.filter = `blur(${3 * E}px) brightness(0)`; x.globalAlpha = .22; x.drawImage(oc, 0, 1.5 * E);
    x.filter = `blur(${1.3 * E}px)`; x.globalAlpha = 1; x.drawImage(oc, 0, 0);
    x.filter = 'none'; x.globalAlpha = .8; x.drawImage(oc, 0, 0); x.restore();
  } else if (TUPE){
    /* ---------- tupé: laterais curtos pegados ao cranio e un tupé con volume que sobe da fronte e vai cara atrás ---------- */
    { const oc = document.createElement('canvas'); oc.width = c.width; oc.height = c.height; const xo = x; x = oc.getContext('2d'); ESC(x);
      x.beginPath(); x.moveTo(29, 76); x.bezierCurveTo(22, 6, 118, 6, 111, 76); x.lineTo(104, 76); x.bezierCurveTo(104, 54, 96, 44, 88, 42); x.lineTo(52, 42); x.bezierCurveTo(44, 44, 36, 54, 36, 76); x.closePath(); x.clip();
      x.fillStyle = lin(0, 30, 0, 70, [[0, P.base], [.5, rgba(P.escuro, .9)], [.8, rgba(P.escuro, .4)], [1, rgba(P.escuro, 0)]]); x.fillRect(20, 10, 100, 70);
      x.fillStyle = rad(50, 34, 4, 60, [[0, rgba('#ffffff', .1)], [.7, rgba('#000000', 0)], [1, rgba('#000000', .15)]]); x.fillRect(20, 10, 100, 70);
      { const rn = RNG(13); for (let i = 0; i < 40; i++){ const sx = 26 + rn() * 88, sy = 56 + rn() * 14; if (Math.abs(sx - 70) < 32) continue; x.strokeStyle = rgba(P.ao, .3); x.lineWidth = .8; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + (sx < 70 ? 2 : -2), sy - 10); x.stroke(); } }
      x = xo; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.filter = `blur(${.9 * E}px)`; x.drawImage(oc, 0, 0); x.restore(); }
    const tp = () => { x.beginPath(); x.moveTo(36, 48); x.bezierCurveTo(32, 30, 42, 10, 60, 5); x.bezierCurveTo(72, 1, 88, 2, 96, 8); x.bezierCurveTo(105, 14, 106, 28, 104, 46);
      x.quadraticCurveTo(100, 42, 94, 40); x.bezierCurveTo(86, 36, 76, 34, 66, 37); x.bezierCurveTo(54, 38, 44, 42, 36, 48); x.closePath(); };
    sombra(rgba('#100804', .55), 5, 3); tp(); x.fillStyle = P.base; x.fill(); semSombra();
    tp(); x.fillStyle = rad(64, 8, 2, 60, [[0, cla(P.base, .35)], [.35, cla(P.base, .1)], [.7, P.base], [1, P.ao]]); x.fill();
    x.save(); tp(); x.clip();
    /* o tupé enrólase: sombra baixo a súa fronte, enriba da liña do pelo */
    x.fillStyle = lin(0, 26, 0, 42, [[0, rgba(P.ao, 0)], [1, rgba(P.ao, .6)]]); x.fillRect(26, 24, 90, 20);
    /* fíos que saen da fronte, soben e van cara atrás e á dereita */
    { const rn = RNG(17); for (let i = 0; i < 12; i++){ const u = Math.min(1, i / 11 + (rn() - .5) * .05), sx = lerp(38, 102, u), sy = 44 - Math.sin(u * PI) * 7 + rn() * 2, ex = sx + 16 + rn() * 8 - u * 14, ey = 4 + rn() * 5 + Math.abs(u - .5) * 16;
      const cx2 = sx - 8 + u * 6, cy2 = (sy + ey) / 2 - 6;
      sombra(rgba(P.ao, .7), 2.2, 0); x.strokeStyle = rgba(P.ao, .18 + rn() * .16); x.lineWidth = 1.4 + rn() * 1.4; x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo(cx2, cy2, ex, ey); x.stroke(); semSombra();
      x.strokeStyle = rgba(P.moi, .07 + rn() * .08); x.lineWidth = .9; x.beginPath(); x.moveTo(sx + 2.5, sy - 1); x.quadraticCurveTo(cx2 + 2.5, cy2, ex + 2.5, ey); x.stroke(); } }
    /* brillo ancho sobre a curva alta do tupé */
    x.save(); x.translate(70, 12); x.rotate(-.08); x.scale(1, .42);
    x.strokeStyle = rad(0, 0, 14, 42, [[0, rgba('#e8e0f0', 0)], [.5, rgba('#e8e0f0', .3)], [1, rgba('#e8e0f0', 0)]]); x.lineWidth = 12; x.beginPath(); x.arc(0, 0, 30, PI * 1.1, PI * 1.9); x.stroke(); x.restore();
    x.restore();
  } else if (DEGR){
    /* ---------- degradado: laterais rapados que se esvaecen cara á pel e parte de arriba curta e texturizada ---------- */
    const Lc = mix(t.lado || mix(Hc, Sk, .5), '#b4b0ac', .45);
    const casco = () => { x.beginPath(); x.moveTo(29, 74); x.bezierCurveTo(22, 6, 118, 6, 111, 74); x.lineTo(104, 74); x.bezierCurveTo(104, 52, 96, 44, 88, 42); x.lineTo(52, 42); x.bezierCurveTo(44, 44, 36, 52, 36, 74); x.closePath(); };
    /* laterais: sombra de pelo rapado que vai de escuro (arriba) a transparente (abaixo) */
    { const oc = document.createElement('canvas'); oc.width = c.width; oc.height = c.height; const xo = x; x = oc.getContext('2d'); ESC(x);
    x.save(); casco(); x.clip();
    x.fillStyle = lin(0, 34, 0, 72, [[0, mix(Hc, Lc, .5)], [.4, rgba(Lc, .9)], [.75, rgba(Lc, .4)], [1, rgba(Lc, 0)]]); x.fillRect(20, 10, 100, 70);
    { const rn = RNG(9); for (let i = 0; i < 700; i++){ const px = 22 + rn() * 96, py = 22 + rn() * 54; x.fillStyle = rgba(esc(Lc, .5), .22 * Math.max(0, 1 - (py - 22) / 46)); x.fillRect(px, py, .5, .5); } }
    /* luz esférica sobre o rapado */
    x.fillStyle = rad(52, 30, 4, 70, [[0, rgba('#ffffff', .12)], [.7, rgba('#000000', 0)], [1, rgba('#000000', .12)]]); x.fillRect(20, 10, 100, 70);
    x.restore();
    x = xo; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.filter = `blur(${1.6 * E}px)`; x.drawImage(oc, 0, 0); x.restore(); }
    /* parte de arriba: pelo curto con volume, peiteado cara arriba e algo cara á dereita, bordo dianteiro en mechiñas curtas */
    const tupe = () => { x.beginPath(); x.moveTo(32, 50); x.bezierCurveTo(27, 13, 113, 13, 108, 50);
      x.quadraticCurveTo(105, 45, 100, 45); x.quadraticCurveTo(95, 40, 89, 43); x.quadraticCurveTo(83, 39, 77, 42); x.quadraticCurveTo(71, 38, 64, 41); x.quadraticCurveTo(57, 38, 51, 42); x.quadraticCurveTo(44, 41, 39, 46); x.quadraticCurveTo(35, 46, 32, 50); x.closePath(); };
    sombra(rgba('#1a0c06', .5), 4, 2.5); tupe(); x.fillStyle = P.base; x.fill(); semSombra();
    tupe(); x.fillStyle = rad(58, 22, 2, 50, [[0, cla(P.base, .32)], [.4, mix(P.base, cla(P.base, .1), .5)], [.8, P.escuro], [1, P.ao]]); x.fill();
    x.save(); tupe(); x.clip();
    /* textura: mechiñas curtas que saen da fronte cara atrás e á dereita */
    { const rn = RNG(4); for (let i = 0; i < 18; i++){ const sx = 38 + i * 3.8 + rn() * 2, sy = 40 + rn() * 4, ex = sx + 5 + rn() * 3, ey = sy - 14 - rn() * 6;
      sombra(rgba(P.ao, .6), 1.8, 0); x.strokeStyle = rgba(P.ao, .14 + rn() * .1); x.lineWidth = 1.4 + rn(); x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo(sx - 2, (sy + ey) / 2, ex, ey); x.stroke(); semSombra();
      x.strokeStyle = rgba(P.moi, .05 + rn() * .05); x.lineWidth = .9; x.beginPath(); x.moveTo(sx + 1.5, sy - 1); x.quadraticCurveTo(sx, (sy + ey) / 2, ex + 1.5, ey); x.stroke(); } }
    x.save(); x.translate(64, 30); x.rotate(-.1); x.scale(1, .32);
    x.strokeStyle = rad(0, 0, 14, 40, [[0, rgba('#ffe8d0', 0)], [.5, rgba('#ffe8d0', .18)], [1, rgba('#ffe8d0', 0)]]); x.lineWidth = 12; x.beginPath(); x.arc(0, 0, 28, PI * 1.08, PI * 1.92); x.stroke(); x.restore();
    x.fillStyle = lin(0, 32, 0, 46, [[0, rgba(P.ao, 0)], [1, rgba(P.ao, .4)]]); x.fillRect(28, 30, 84, 18);
    x.restore();
  } else if (RIZOS){
    /* ---------- rizos: unha base escura pegada ao cranio e moitas bólas de rizo por riba ---------- */
    if (!AVOA){ sombra(rgba('#2a1008', .45), 4, 2); x.beginPath(); x.moveTo(26, 66); x.bezierCurveTo(20, 8, 120, 8, 114, 66); x.quadraticCurveTo(100, 44, 70, 44); x.quadraticCurveTo(40, 44, 26, 66); x.closePath(); x.fillStyle = P.escuro; x.fill(); semSombra(); }
    else { /* base de pelo que tapa todo o coiro cabeludo ata a liña do pelo, escondida baixo os rizos da fronte */
      x.beginPath(); x.moveTo(28, 68); x.bezierCurveTo(20, 10, 120, 10, 112, 68); x.quadraticCurveTo(108, 58, 98, 54); x.quadraticCurveTo(84, 51, 70, 52); x.quadraticCurveTo(56, 51, 42, 54); x.quadraticCurveTo(32, 58, 28, 68); x.closePath(); x.fillStyle = rad(56, 26, 4, 54, [[0, mix(P.escuro, P.base, .3)], [1, P.ao]]); sombra(rgba(P.ao, .6), 2.5, 1); x.fill(); semSombra(); }
    /* volume xeral: nube irregular de bultos de distinto tamaño */
    const nube = () => { x.beginPath(); for (const [cx, cy, r] of NUBE){ x.moveTo(cx + r, cy); x.arc(cx, cy, r, 0, TAU); } };
    sombra(rgba('#2a1008', .55), 6, 3); nube(); x.fillStyle = P.ao; x.fill(); semSombra();
    x.save(); nube(); x.clip();
    /* fondo da cabeleira coa mesma luz esférica: escuro, porque é o pelo de dentro, en sombra */
    nube(); x.fillStyle = rad(52, 26, 4, 72, [[0, mix(P.escuro, P.base, .25)], [.5, mix(P.ao, P.escuro, .5)], [1, esc(P.ao, .2)]]); x.fill();
    /* capa de rizos de atrás, máis pequenos e en sombra, para que non se vexan ocos */
    { const rn = RNG(77); for (const [cx, cy, r, a, g, ro, cn] of BUCLES) rizoR(cx + (rn() - .5) * r, cy - r * .6, r * .75, rn() < .5 ? 1 : -1, rn() * TAU, 1, cn * .7); }
    x.restore();
    for (const [cx, cy, r, a, g, ro, cn] of BUCLES) rizoR(cx, cy, r, g, ro, 0, cn);
    if (AVOA){ const rn = RNG(55); for (let k = 0; k < 10; k++){ const px = 36 + k * 7.6 + (rn() - .5) * 2, py = 51 - Math.sin(k / 9 * PI) * 3 + rn() * 1.5; rizoR(px, py, 3.8 + rn() * 1.2, rn() < .5 ? 1 : -1, rn() * TAU, .15, rn() < .5 ? .2 + rn() * .25 : 0); } }
    /* luz global por riba de todo: unifica os rizos nun só volume */
    x.save(); nube(); x.clip(); x.globalCompositeOperation = 'soft-light';
    x.fillStyle = rad(50, 24, 4, 70, [[0, rgba('#c89068', .35)], [.5, rgba('#000000', 0)], [1, rgba('#000000', .5)]]); x.fillRect(10, 0, 120, 100);
    x.globalCompositeOperation = 'source-over'; x.restore();
  } else if (BEBE){
    /* ---------- pelo curtiño de bebé que cobre toda a cabeza, con flequillo de mechiñas suaves e un chichito no alto ---------- */
    const coroa = () => { x.beginPath(); x.moveTo(27, 68); x.bezierCurveTo(21, 8, 119, 8, 113, 68); x.quadraticCurveTo(111, 58, 106, 52); for (let k = 0; k < 7; k++){ const xa = lerp(106, 34, k / 7), xb = lerp(106, 34, (k + 1) / 7), ya = 49 + Math.sin(k / 7 * PI) * -4, yb = 49 + Math.sin((k + 1) / 7 * PI) * -4; x.quadraticCurveTo((xa + xb) / 2, (ya + yb) / 2 + 7, xb, yb); } x.quadraticCurveTo(29, 56, 27, 68); x.closePath(); };
    sombra(rgba('#2a1008', .45), 4, 2.5); coroa(); x.fillStyle = P.base; x.fill(); semSombra();
    coroa(); x.fillStyle = rad(64, 22, 2, 62, [[0, cla(P.base, .3)], [.4, P.base], [.85, P.escuro], [1, P.ao]]); x.fill();
    x.save(); coroa(); x.clip();
    /* textura de pelo curtiño: sucos que saen do remuíño do alto */
    for (let k = 0; k < 12; k++){ const a = PI * (1.02 + k * .08), ex = 70 + Math.cos(a) * 48, ey = 60 + Math.sin(a) * 44;
      sombra(rgba(P.ao, .6), 1.8, 0); x.strokeStyle = rgba(P.ao, .2 + (k % 2) * .1); x.lineWidth = 1.5; x.beginPath(); x.moveTo(70, 20); x.quadraticCurveTo(lerp(70, ex, .5) + 4, lerp(20, ey, .5) - 3, ex, ey); x.stroke(); semSombra(); }
    x.save(); x.translate(66, 32); x.rotate(.06); x.scale(1, .42);
    x.strokeStyle = rad(0, 0, 18, 50, [[0, rgba('#ffe8d0', 0)], [.5, rgba('#ffe8d0', .4)], [1, rgba('#ffe8d0', 0)]]); x.lineWidth = 15; x.beginPath(); x.arc(0, 0, 36, PI * 1.08, PI * 1.92); x.stroke(); x.restore();
    x.restore();
    /* chichito: un pequeno rabiño que sae cara arriba do alto da cabeza, suxeito cunha goma rosa */
    const tufo = () => { x.beginPath(); x.moveTo(65, 21); x.bezierCurveTo(60, 12, 62, 3, 70, 1.5); x.bezierCurveTo(78, 0, 82, 6, 78, 9); x.bezierCurveTo(76, 6, 72, 6, 72, 10); x.bezierCurveTo(72, 14, 75, 17, 75, 21); x.closePath(); };
    sombra(rgba('#102040', .4), 3, 1.5); tufo(); x.fillStyle = P.base; x.fill(); semSombra();
    tufo(); x.fillStyle = lin(62, 0, 78, 0, [[0, P.escuro], [.35, cla(P.base, .3)], [.7, P.base], [1, P.ao]]); x.fill();
    x.save(); tufo(); x.clip();
    for (const [a, b2] of [[67, 0], [70, -2], [73, 1]]){ x.strokeStyle = rgba(P.ao, .4); x.lineWidth = 1; x.beginPath(); x.moveTo(a, 21); x.quadraticCurveTo(a - 6, 10, b2 + 70 - a * 0 + (a - 70), 3); x.stroke(); }
    x.fillStyle = rad(66, 10, .2, 4, [[0, rgba('#fff4e0', .45)], [1, rgba('#fff4e0', 0)]]); x.fillRect(60, 4, 12, 12);
    x.restore();
    const gc = t.patCor || '#ff9ac0';
    sombra(rgba('#6a1030', .4), 1.5, 1); x.beginPath(); x.ellipse(70, 20, 6, 2.8, 0, 0, TAU); x.fillStyle = lin(0, 17, 0, 23, [[0, cla(gc, .45)], [.5, gc], [1, esc(gc, .3)]]); x.fill(); semSombra();
    x.strokeStyle = rgba('#ffffff', .6); x.lineWidth = .7; x.beginPath(); x.ellipse(69.5, 19.2, 4.6, 1.5, 0, PI * 1.1, PI * 1.6); x.stroke();
  } else if (RECOL){
    /* ---------- recollido: pelo peiteado cara atrás, pegado ao cranio, raia ao lado e dúas mechiñas soltas ---------- */
    const coroa = () => { x.beginPath(); x.moveTo(27, 70); x.bezierCurveTo(21, 6, 119, 6, 113, 70); x.quadraticCurveTo(110, 56, 102, 48); x.bezierCurveTo(92, 36, 76, 31, 60, 33); x.bezierCurveTo(46, 35, 38, 44, 34, 54); x.quadraticCurveTo(30, 60, 27, 70); x.closePath(); };
    sombra(rgba('#2a1008', .5), 4, 2.5); coroa(); x.fillStyle = P.base; x.fill(); semSombra();
    coroa(); x.fillStyle = rad(60, 20, 2, 66, [[0, cla(P.base, .3)], [.4, P.base], [.85, P.escuro], [1, P.ao]]); x.fill();
    x.save(); coroa(); x.clip();
    /* sucos do peiteado: saen da liña do pelo e van cara ao moño */
    const hl = [[29, 64], [36, 50], [48, 38], [62, 33], [78, 33], [94, 39], [108, 54]];
    hl.forEach(([hx, hy], i) => { const tx = 92 + (i - 3) * 3, ty = 10, cx2 = lerp(hx, tx, .45) + (hx < 70 ? -4 : 3), cy2 = lerp(hy, ty, .55) - 4;
      sombra(rgba(P.ao, .6), 2, 0); x.strokeStyle = rgba(P.ao, .22 + (i % 2) * .1); x.lineWidth = 1.8; x.beginPath(); x.moveTo(hx, hy); x.quadraticCurveTo(cx2, cy2, tx, ty); x.stroke(); semSombra();
      x.strokeStyle = rgba(P.moi, .12); x.lineWidth = 1; x.beginPath(); x.moveTo(hx + 3, hy - 1); x.quadraticCurveTo(cx2 + 2, cy2, tx + 2, ty); x.stroke(); });
    x.save(); x.translate(64, 30); x.rotate(.12); x.scale(1, .4);
    x.strokeStyle = rad(0, 0, 18, 50, [[0, rgba('#ffe8d0', 0)], [.5, rgba('#ffe8d0', .4)], [1, rgba('#ffe8d0', 0)]]); x.lineWidth = 16; x.beginPath(); x.arc(0, 0, 36, PI * 1.08, PI * 1.92); x.stroke(); x.restore();
    x.restore();
    /* raia ao lado e dúas mechiñas soltas que enmarcan a cara */
    sombra(rgba(P.ao, .8), 2, 0); x.strokeStyle = rgba(P.ao, .7); x.lineWidth = 1.1; x.beginPath(); x.moveTo(56, 33.5); x.quadraticCurveTo(53, 26, 55, 18); x.stroke(); semSombra();
    cortina([35, 52], [24, 66], [38, 84], [30, 100], 1.9, 1, -1); cortina([105, 50], [116, 64], [102, 80], [110, 96], 1.7, .9, 1);
  } else if (LONGO){
    /* ---------- pelo longo: unha soa peza continua que sae da raia, tapa a parte alta da fronte e cae ata os ombros ---------- */
    const bz = (a, b, c2, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c2 + t * t * t * d; };
    /* guías: [exterior, interior] para cada lado (P0 raia, P1, P2, P3 punta) */
    const GL = MELENA ? [[[84, 10], [22, 12], [14, 78], [30, 112]], [[84, 40], [46, 42], [32, 70], [44, 108]]] : MEDIO ? [[[70, 10], [24, 12], [14, 90], [22, 178]], [[69, 40], [46, 42], [30, 72], [40, 178]]] : [[[56, 10], [22, 14], [14, 90], [22, 178]], [[56, 40], [40, 44], [30, 72], [40, 178]]];
    const GR = MELENA ? [[[84, 10], [120, 12], [128, 78], [110, 112]], [[86, 40], [100, 44], [110, 70], [96, 108]]] : MEDIO ? [[[70, 10], [116, 12], [126, 90], [118, 178]], [[71, 40], [94, 42], [110, 72], [100, 178]]] : [[[56, 10], [120, 12], [128, 92], [120, 178]], [[58, 40], [96, 42], [112, 72], [100, 178]]];
    const curva = (G, t, n = 28) => { const o = G[0], d = G[1], q = []; const C = [0, 1, 2, 3].map(k => [lerp(o[k][0], d[k][0], t), lerp(o[k][1], d[k][1], t)]);
      for (let i = 0; i <= n; i++){ const u = i / n; q.push([bz(C[0][0], C[1][0], C[2][0], C[3][0], u), bz(C[0][1], C[1][1], C[2][1], C[3][1], u)]); } return q; };
    /* puntas: bordo inferior ondulado e redondeado */
    const velo = () => { x.beginPath();
      const oL = curva(GL, 0), iL = curva(GL, 1), oR = curva(GR, 0), iR = curva(GR, 1);
      x.moveTo(oL[0][0], oL[0][1]); for (const q of oL) x.lineTo(q[0], q[1]);
      { const a0 = oL[oL.length - 1], a1 = iL[iL.length - 1]; for (let k = 0; k < 4; k++){ const xa = lerp(a0[0], a1[0], k / 4), xb = lerp(a0[0], a1[0], (k + 1) / 4), ya = lerp(a0[1], a1[1], k / 4), yb = lerp(a0[1], a1[1], (k + 1) / 4); x.quadraticCurveTo((xa + xb) / 2, Math.max(ya, yb) + 6, xb, yb); } }
      for (let i = iL.length - 1; i >= 0; i--) x.lineTo(iL[i][0], iL[i][1]);
      for (const q of iR) x.lineTo(q[0], q[1]);
      { const a0 = iR[iR.length - 1], a1 = oR[oR.length - 1]; for (let k = 0; k < 4; k++){ const xa = lerp(a0[0], a1[0], k / 4), xb = lerp(a0[0], a1[0], (k + 1) / 4), ya = lerp(a0[1], a1[1], k / 4), yb = lerp(a0[1], a1[1], (k + 1) / 4); x.quadraticCurveTo((xa + xb) / 2, Math.max(ya, yb) + 6, xb, yb); } }
      for (let i = oR.length - 1; i >= 0; i--) x.lineTo(oR[i][0], oR[i][1]); x.closePath(); };
    /* sombra suave sobre a cara e o corpo */
    sombra(rgba('#2a0c04', .55), 6, 2.5); velo(); x.fillStyle = P.base; x.fill(); semSombra();
    velo(); x.fillStyle = rad(62, 22, 2, 150, [[0, cla(P.base, .28)], [.2, P.base], [.55, mix(P.base, P.escuro, .5)], [1, P.ao]]); x.fill();
    x.save(); velo(); x.clip();
    /* volume cilíndrico de cada lado: escuro no bordo exterior e interior, claro no medio */
    for (const G of [GL, GR]){ for (const [t, col, lw] of [[.03, rgba(P.ao, .5), 7], [.97, rgba(P.ao, .55), 5], [.45, rgba(P.claro, .18), 12]]){ const q = curva(G, t); x.strokeStyle = col; x.lineWidth = lw; x.lineJoin = x.lineCap = 'round'; x.beginPath(); q.forEach((p2, i) => i ? x.lineTo(p2[0], p2[1]) : x.moveTo(p2[0], p2[1])); x.stroke(); } }
    /* mechas suaves: sucos escuros desenfocados e fíos claros */
    for (const G of [GL, GR]) for (let k = 1; k < 7; k++){ const t = k / 7 + [.02, -.03, .01, .03, -.02, 0][k - 1];
      const q = curva(G, t); sombra(rgba(P.ao, .5), 2.2, 0); x.strokeStyle = rgba(P.ao, .14 + (k % 3) * .07); x.lineWidth = 1.2 + (k % 2) * .8; x.beginPath(); q.forEach((p2, i) => i ? x.lineTo(p2[0], p2[1]) : x.moveTo(p2[0], p2[1])); x.stroke(); semSombra();
      const q2 = curva(G, t + .04); x.strokeStyle = rgba(P.moi, .16); x.lineWidth = .7; x.beginPath(); q2.forEach((p2, i) => i ? x.lineTo(p2[0], p2[1]) : x.moveTo(p2[0], p2[1])); x.stroke(); }
    /* anel de brillo anisotrópico sobre a curva do cranio */
    x.save(); x.translate(MEDIO ? 70 : MELENA ? 74 : 66, 30); x.scale(1, .42);
    x.strokeStyle = rad(0, 0, 20, 52, [[0, rgba('#ffe8d0', 0)], [.5, rgba('#ffe8d0', .42)], [1, rgba('#ffe8d0', 0)]]); x.lineWidth = 18; x.beginPath(); x.arc(0, 0, 38, PI * 1.08, PI * 1.92); x.stroke(); x.restore();
    /* raia: sombra fina con algo de profundidade */
    sombra(rgba(P.ao, .8), 2, 0); x.strokeStyle = rgba(P.ao, .7); x.lineWidth = 1.2; x.beginPath(); MEDIO ? (x.moveTo(70, 9), x.quadraticCurveTo(70.5, 18, 70, 30)) : MELENA ? (x.moveTo(84, 9), x.quadraticCurveTo(84.5, 20, 84, 32)) : (x.moveTo(55, 9), x.quadraticCurveTo(56, 16, 57, 24)); x.stroke(); semSombra();
    /* oclusión ambiental no bordo que toca a cara */
    x.strokeStyle = rgba(P.ao, .5); x.lineWidth = 3; sombra(rgba(P.ao, .8), 3, 0); x.beginPath(); curva(GL, 1).forEach((p2, i) => i ? x.lineTo(p2[0], p2[1]) : x.moveTo(p2[0], p2[1])); x.stroke(); x.beginPath(); curva(GR, 1).forEach((p2, i) => i ? x.lineTo(p2[0], p2[1]) : x.moveTo(p2[0], p2[1])); x.stroke(); semSombra();
    x.restore();
    if (false){
      /* flequillo de lado: sae da raia e cae cara á esquerda en tres puntas suaves */
      const flq = () => { x.beginPath(); x.moveTo(88, 12); x.bezierCurveTo(106, 16, 110, 32, 104, 44);
        x.quadraticCurveTo(96, 48, 92, 56); x.quadraticCurveTo(88, 48, 80, 46); x.quadraticCurveTo(72, 49, 68, 57); x.quadraticCurveTo(63, 48, 55, 47);
        x.quadraticCurveTo(47, 50, 42, 57); x.quadraticCurveTo(38, 48, 34, 46); x.bezierCurveTo(38, 30, 60, 16, 88, 12); x.closePath(); };
      sombra(rgba('#2a1008', .45), 5, 2.5); flq(); x.fillStyle = P.base; x.fill(); semSombra();
      flq(); x.fillStyle = rad(66, 18, 3, 50, [[0, cla(P.base, .25)], [.5, P.base], [.85, mix(P.base, P.escuro, .5)], [1, P.escuro]]); x.fill();
      x.save(); flq(); x.clip();
      [[34, 50, -5], [44, 57, -4], [56, 49, -3], [68, 57, -2], [80, 49, -1], [92, 56, 1], [104, 44, 3]].forEach(([ex, ey, cv], i) => { const sx = 40 + i * 9, sy = 30 - i * 2.6;
        sombra(rgba(P.ao, .5), 3, 0); x.strokeStyle = rgba(P.ao, ey > 54 ? .1 : .22); x.lineWidth = ey > 54 ? 1 : 2; x.beginPath(); x.moveTo(sx + 8, sy - 10); x.quadraticCurveTo(lerp(sx, ex, .5) + cv, lerp(sy, ey, .5) - 3, ex, ey); x.stroke(); semSombra();
        x.strokeStyle = rgba(P.moi, .1); x.lineWidth = 1; x.beginPath(); x.moveTo(sx + 11, sy - 10); x.quadraticCurveTo(lerp(sx, ex, .5) + cv + 3, lerp(sy, ey, .5) - 2, ex + 4, ey - 2); x.stroke(); });
      x.save(); x.translate(66, 28); x.rotate(-.16); x.scale(1, .3);
      x.strokeStyle = rad(0, 0, 14, 40, [[0, rgba('#ffe8d0', 0)], [.5, rgba('#ffe8d0', .3)], [1, rgba('#ffe8d0', 0)]]); x.lineWidth = 12; x.beginPath(); x.arc(0, 0, 28, PI * 1.05, PI * 1.95); x.stroke(); x.restore();
      x.fillStyle = lin(0, 40, 0, 58, [[0, rgba(P.ao, 0)], [1, rgba(P.ao, .35)]]); x.fillRect(30, 40, 80, 20);
      x.restore(); }
  } else {
  /* ---------- pelo de diante: coroa redonda con poucas mechas grosas e esponxosas ---------- */
  const coroa = () => { x.beginPath(); x.moveTo(27, 68); x.bezierCurveTo(19, 4, 121, 4, 113, 68); x.quadraticCurveTo(108, 56, 102, 50); x.quadraticCurveTo(90, 42, 70, 44); x.quadraticCurveTo(48, 44, 38, 52); x.quadraticCurveTo(31, 58, 27, 68); x.closePath(); };
  sombra(rgba('#5a2a14', .5), 5, 3); coroa(); x.fillStyle = P.base; x.fill(); semSombra();
  coroa(); x.fillStyle = rad(56, 20, 3, 70, [[0, cla(P.base, .3)], [.5, P.base], [.85, P.escuro], [1, P.ao]]); x.fill();
  x.save(); coroa(); x.clip();
  /* sucos entre mechas: saen da raia (arriba á dereita) e abren en abano */
  const raia = [92, 12];
  for (const [ex, ey, cv] of [[30, 46, -6], [42, 28, -5], [58, 20, -3], [76, 16, -1], [112, 40, 6]]){
    sombra(rgba(P.ao, .6), 4, 0); x.strokeStyle = rgba(P.ao, .4); x.lineWidth = 2.6; x.beginPath(); x.moveTo(raia[0], raia[1]); x.quadraticCurveTo((raia[0] + ex) / 2 + cv, (raia[1] + ey) / 2 - Math.abs(cv), ex, ey); x.stroke(); semSombra();
    x.strokeStyle = rgba(P.moi, .22); x.lineWidth = 1.6; x.beginPath(); x.moveTo(raia[0] - 2, raia[1] + 1.5); x.quadraticCurveTo((raia[0] + ex) / 2 + cv - 2.5, (raia[1] + ey) / 2 - Math.abs(cv) + 1.5, ex - 2, ey + 1); x.stroke(); }
  x.strokeStyle = rgba(P.ao, .8); x.lineWidth = 1.6; x.beginPath(); x.moveTo(92, 12); x.quadraticCurveTo(96, 16, 100, 24); x.stroke();
  /* anel de brillo anisótropo, típico do pelo en 3D */
  x.save(); x.translate(66, 30); x.rotate(-.12); x.scale(1, .32);
  x.strokeStyle = rad(0, 0, 18, 46, [[0, rgba('#fff6dc', 0)], [.5, rgba('#fff6dc', .3)], [1, rgba('#fff6dc', 0)]]); x.lineWidth = 16; x.beginPath(); x.arc(0, 0, 32, PI * 1.05, PI * 1.95); x.stroke(); x.restore();
  x.restore();
  /* ---------- melena e flequillo como pezas continuas, coa mesma luz que a coroa ---------- */
  { const bz = (a, b2, c2, d, t2) => { const u = 1 - t2; return u * u * u * a + 3 * u * u * t2 * b2 + 3 * u * t2 * t2 * c2 + t2 * t2 * t2 * d; };
    const curva = (G, t2, n = 24) => { const C = [0, 1, 2, 3].map(k2 => [lerp(G[0][k2][0], G[1][k2][0], t2), lerp(G[0][k2][1], G[1][k2][1], t2)]), q = []; for (let i = 0; i <= n; i++){ const u = i / n; q.push([bz(C[0][0], C[1][0], C[2][0], C[3][0], u), bz(C[0][1], C[1][1], C[2][1], C[3][1], u)]); } return q; };
    const traza = q => { x.beginPath(); q.forEach((p2, i) => i ? x.lineTo(p2[0], p2[1]) : x.moveTo(p2[0], p2[1])); };
    /* laterais: caen pegados á cara e as puntas viran cara a dentro */
    const GL = [[[40, 30], [14, 40], [12, 84], [30, 114]], [[40, 48], [34, 54], [30, 80], [44, 108]]];
    const GR = [[[100, 18], [126, 26], [130, 84], [110, 114]], [[100, 44], [106, 52], [112, 80], [96, 108]]];
    for (const [G, s] of [[GL, -1], [GR, 1]]){
      const o = curva(G, 0), d = curva(G, 1);
      const lado = () => { x.beginPath(); o.forEach((p2, i) => i ? x.lineTo(p2[0], p2[1]) : x.moveTo(p2[0], p2[1])); const e0 = o[o.length - 1], e1 = d[d.length - 1]; x.quadraticCurveTo((e0[0] + e1[0]) / 2, Math.max(e0[1], e1[1]) + 7, e1[0], e1[1]); for (let i = d.length - 1; i >= 0; i--) x.lineTo(d[i][0], d[i][1]); x.closePath(); };
      sombra(rgba('#4a2410', .45), 5, 2, -s); lado(); x.fillStyle = P.base; x.fill(); semSombra();
      lado(); x.fillStyle = rad(56, 30, 4, 96, [[0, cla(P.base, .2)], [.35, P.base], [.7, mix(P.base, P.escuro, .6)], [1, P.ao]]); x.fill();
      x.save(); lado(); x.clip();
      for (const [t2, col, lw] of [[.02, rgba(P.ao, .45), 6], [.98, rgba(P.ao, .5), 5], [.45, rgba(P.claro, s < 0 ? .12 : .06), 12]]){ traza(curva(G, t2)); x.strokeStyle = col; x.lineWidth = lw; x.stroke(); }
      for (let k2 = 1; k2 < 6; k2++){ sombra(rgba(P.ao, .5), 2, 0); traza(curva(G, k2 / 6 + (k2 % 2 ? .02 : -.02))); x.strokeStyle = rgba(P.ao, .12 + (k2 % 2) * .06); x.lineWidth = 1.4; x.stroke(); semSombra(); }
      /* as puntas que viran fan sombra por dentro */
      x.fillStyle = lin(0, 96, 0, 120, [[0, rgba(P.ao, 0)], [1, rgba(P.ao, .5)]]); x.fillRect(0, 96, 140, 26);
      x.restore(); }
    /* flequillo: unha peza que sae da raia e cae cara á esquerda, co bordo inferior en tres puntas suaves */
    const flq = () => { x.beginPath(); x.moveTo(94, 12); x.bezierCurveTo(112, 18, 112, 34, 104, 46);
      x.quadraticCurveTo(96, 50, 92, 58); x.quadraticCurveTo(88, 50, 80, 47);
      x.quadraticCurveTo(72, 50, 68, 59); x.quadraticCurveTo(63, 49, 55, 48);
      x.quadraticCurveTo(47, 51, 42, 58); x.quadraticCurveTo(38, 48, 33, 46);
      x.bezierCurveTo(36, 32, 60, 18, 94, 12); x.closePath(); };
    sombra(rgba('#5a2a14', .45), 5, 2.5); flq(); x.fillStyle = P.base; x.fill(); semSombra();
    flq(); x.fillStyle = rad(70, 18, 3, 52, [[0, cla(P.base, .25)], [.5, P.base], [.85, mix(P.base, P.escuro, .5)], [1, P.escuro]]); x.fill();
    x.save(); flq(); x.clip();
    [[34, 50, -5], [44, 58, -4], [56, 50, -3], [68, 58, -2], [80, 50, -1], [92, 57, 1], [104, 46, 3]].forEach(([ex, ey, cv], i) => {
      const sx = 40 + i * 9.5, sy = 30 - i * 2.6 - (i > 3 ? (i - 3) * 1.2 : 0);
      sombra(rgba(P.ao, .5), 3, 0); x.strokeStyle = rgba(P.ao, ey > 55 ? .1 : .22); x.lineWidth = ey > 55 ? 1 : 2; x.beginPath(); x.moveTo(sx + 8, sy - 10); x.quadraticCurveTo(lerp(sx, ex, .5) + cv, lerp(sy, ey, .5) - 3, ex, ey); x.stroke(); semSombra();
      x.strokeStyle = rgba(P.moi, .1); x.lineWidth = 1; x.beginPath(); x.moveTo(sx + 11, sy - 10); x.quadraticCurveTo(lerp(sx, ex, .5) + cv + 3, lerp(sy, ey, .5) - 2, ex + 4, ey - 2); x.stroke(); });
    x.save(); x.translate(70, 30); x.rotate(-.18); x.scale(1, .3);
    x.strokeStyle = rad(0, 0, 14, 40, [[0, rgba('#fff6dc', 0)], [.5, rgba('#fff6dc', .26)], [1, rgba('#fff6dc', 0)]]); x.lineWidth = 12; x.beginPath(); x.arc(0, 0, 28, PI * 1.05, PI * 1.95); x.stroke(); x.restore();
    /* sombra no bordo de abaixo, onde o flequillo se separa da fronte */
    x.fillStyle = lin(0, 40, 0, 60, [[0, rgba(P.ao, 0)], [1, rgba(P.ao, .35)]]); x.fillRect(30, 40, 80, 22);
    x.restore(); }
  }
  /* pendentes de aro dourados */
  if (t.aros) for (const s of [-1, 1]){ const ax = 70 + s * (LONGO ? 35.5 : 40), ay = LONGO ? 104 : 88; sombra(rgba('#3a2000', .4), 1.5, 1); x.strokeStyle = esc(t.aros, .3); x.lineWidth = 2; x.beginPath(); x.arc(ax, ay, 4.6, 0, TAU); x.stroke(); semSombra();
    x.strokeStyle = t.aros; x.lineWidth = 1.3; x.beginPath(); x.arc(ax - .2, ay - .2, 4.6, 0, TAU); x.stroke(); x.strokeStyle = '#fff6c8'; x.lineWidth = .6; x.beginPath(); x.arc(ax - .4, ay - .4, 4.6, PI * 1.1, PI * 1.5); x.stroke(); }
  /* mechas longas que enmarcan a cara e caen por diante dos ombros */

  /* ---------- lentes rosas como tubo, con sombra na cara ---------- */
  if (!o.sinLentes) lentesSo(x, E, t);
  return c;
}
return {busto, ollo: olloSo, lentes: lentesSo, axustes: id => Object.assign({}, NPR.T[id], AXUSTES[id] || {})};
})();

/* Escenas finais: unha pequena animación de cada fase cando se consegue o obxectivo,
   antes de amosar a puntuación. NP.final(el, n, res) devolve unha promesa que se resolve ao rematar (ou ao saltala).
   Cada escena ten o seu propio decorado debuxado (ceo, edificios, chan), luz segundo a hora,
   cámara que se achega ao momento do logro, viñeta e franxas de cine. */
{
const DUR = 5.8;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * clamp(k);
const eo = k => 1 - Math.pow(1 - clamp(k), 3);
const eio = k => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const fase = (t, a, b) => clamp((t - a) / (b - a));
const rs = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };   /* azar con semente: sen parpadeos */
const hx = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.round(clamp(k > 0 ? v + (255 - v) * k : v * (1 + k), 0, 255)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };

function axudas(g, W, H, t){
  const h = {g, W, H, t};
  const lgr = (x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  const rgr = (x, y, r0, r1, st) => { const gr = g.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  const rr = (x, y, w, hh, r, f, s, lw = .8) => { g.beginPath(); g.roundRect(x, y, w, hh, r); if (f){ g.fillStyle = f; g.fill(); } if (s){ g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } };
  h.lgr = lgr; h.rgr = rgr; h.rr = rr;
  /* ---- ceo ---- */
  h.ceo = (tipo, hz) => {
    const P = {mana: [['0', '#7fb6ea'], ['.6', '#cfe3f4'], ['1', '#ffe0bc']], dia: [['0', '#4f94e0'], ['.7', '#a8d0f2'], ['1', '#dff0fb']], tarde: [['0', '#4a78c8'], ['.55', '#e8c8b8'], ['1', '#ffcf8f']], noite: [['0', '#070b22'], ['.6', '#1a2050'], ['1', '#3a2f5a']]}[tipo];
    g.fillStyle = lgr(0, 0, 0, hz, P.map(([o, c]) => [+o, c])); g.fillRect(0, 0, W, hz + 1);
    if (tipo === 'noite'){ for (let k = 0; k < 50; k++){ const a = .3 + .7 * Math.abs(Math.sin(t * (1 + rs(k)) + k)); g.fillStyle = `rgba(255,255,240,${a * .8})`; g.fillRect(rs(k + 1) * W, rs(k + 2) * hz * .7, rs(k) > .85 ? 1.4 : .8, rs(k) > .85 ? 1.4 : .8); }
      g.fillStyle = rgr(W * .8, hz * .2, 2, 30, [[0, 'rgba(255,250,220,.35)'], [1, 'rgba(255,250,220,0)']]); g.fillRect(0, 0, W, hz); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(W * .8, hz * .2, 7, 0, 7); g.fill(); g.fillStyle = '#d8d0b0'; g.beginPath(); g.arc(W * .8 + 2, hz * .2 - 1.5, 1.6, 0, 7); g.arc(W * .8 - 2.5, hz * .2 + 2, 1.1, 0, 7); g.fill(); return; }
    const sx = tipo === 'mana' ? W * .18 : tipo === 'tarde' ? W * .22 : W * .82, sy = tipo === 'dia' ? hz * .18 : hz * .72;
    g.fillStyle = rgr(sx, sy, 3, W * .7, [[0, 'rgba(255,246,210,.9)'], [.12, 'rgba(255,230,170,.45)'], [1, 'rgba(255,230,170,0)']]); g.fillRect(0, 0, W, hz + 1);
    g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(sx, sy, 8, 0, 7); g.fill();
    for (let k = 0; k < 4; k++){ const x = ((rs(k + 9) * W * 1.4 + t * (3 + k)) % (W * 1.4)) - W * .2, y = hz * (.12 + rs(k + 4) * .35), s = .7 + rs(k + 7) * .8;
      g.fillStyle = tipo === 'tarde' ? 'rgba(255,232,214,.92)' : 'rgba(255,255,255,.92)';
      for (const [dx, dy, r] of [[0, 0, 9], [10, 2, 7], [-10, 2, 7], [4, -5, 7], [-5, -3, 6]]){ g.beginPath(); g.ellipse(x + dx * s, y + dy * s, r * s * 1.25, r * s * .8, 0, 0, 7); g.fill(); }
      g.fillStyle = tipo === 'tarde' ? 'rgba(200,160,180,.35)' : 'rgba(170,190,220,.35)'; g.beginPath(); g.ellipse(x, y + 5 * s, 16 * s, 3 * s, 0, 0, 7); g.fill(); } };
  h.montes = (hz, capas) => capas.forEach(([cor, alt, sem], k) => { g.fillStyle = cor; g.beginPath(); g.moveTo(0, hz + 1);
    for (let x = 0; x <= W; x += 3) g.lineTo(x, hz - alt * (.55 + .3 * Math.sin(x * .03 + sem) + .15 * Math.sin(x * .09 + sem * 2))); g.lineTo(W, hz + 1); g.closePath(); g.fill(); });
  h.mar = (y0, y1, noite) => { g.fillStyle = lgr(0, y0, 0, y1, noite ? [[0, '#1a2a50'], [1, '#0c1430']] : [[0, '#5a90c8'], [1, '#2e5e98']]); g.fillRect(0, y0, W, y1 - y0);
    for (let k = 0; k < 40; k++){ const x = (rs(k) * W + t * 4 * (k % 3 - 1)) % W, y = y0 + rs(k + 3) * (y1 - y0), a = .5 + .5 * Math.sin(t * 3 + k); g.fillStyle = noite ? `rgba(255,220,140,${a * .5})` : `rgba(255,255,255,${a * .55})`; g.fillRect(x, y, 3 + rs(k) * 4, .6); } };
  /* ---- chan ---- */
  h.chan = (tipo, y, y2 = H) => {
    if (tipo === 'rua'){ g.fillStyle = lgr(0, y, 0, y + 10, [[0, '#d8d0c0'], [1, '#c4bca8']]); g.fillRect(0, y, W, 10);
      g.strokeStyle = 'rgba(120,110,90,.45)'; g.lineWidth = .5; for (let x = (y * 3) % 14; x < W; x += 14){ g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 10); g.stroke(); }
      g.fillStyle = '#8a8478'; g.fillRect(0, y + 10, W, 2); g.fillStyle = lgr(0, y + 12, 0, y2, [[0, '#5a5a62'], [1, '#44444a']]); g.fillRect(0, y + 12, W, y2 - y - 12);
      for (let k = 0; k < 160; k++){ g.fillStyle = rs(k) > .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.12)'; g.fillRect(rs(k + 1) * W, y + 12 + rs(k + 2) * (y2 - y - 12), .8, .8); }
      for (let x = 6; x < W; x += 26){ g.fillStyle = 'rgba(240,240,230,.85)'; g.fillRect(x, y + 12 + (y2 - y - 12) * .55, 13, 2); } return; }
    if (tipo === 'herba'){ g.fillStyle = lgr(0, y, 0, y2, [[0, '#7cc05a'], [1, '#4e9440']]); g.fillRect(0, y, W, y2 - y);
      for (let k = 0; k < 120; k++){ const x = rs(k) * W, yy = y + rs(k + 5) * (y2 - y), s = .6 + (yy - y) / (y2 - y); g.strokeStyle = rs(k + 2) > .5 ? '#3e8a34' : '#9ad870'; g.lineWidth = .6; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + Math.sin(t * 2 + k) * .8, yy - 2.5 * s); g.stroke(); }
      for (let k = 0; k < 18; k++){ const x = rs(k + 40) * W, yy = y + 3 + rs(k + 41) * (y2 - y - 3); g.fillStyle = ['#ffffff', '#ffd23a', '#ff8ab0', '#b08aff'][k % 4]; g.beginPath(); g.arc(x, yy, 1.1, 0, 7); g.fill(); } return; }
    if (tipo === 'lousa'){ g.fillStyle = lgr(0, y, 0, y2, [[0, '#cfc7b6'], [1, '#a8a090']]); g.fillRect(0, y, W, y2 - y); g.strokeStyle = 'rgba(90,80,64,.4)'; g.lineWidth = .5;
      for (let r = 0, yy = y; yy < y2; r++){ const hh = 5 + r * 2.4; g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); for (let x = (r % 2) * hh; x < W; x += hh * 1.6){ g.beginPath(); g.moveTo(x, yy); g.lineTo(x, yy + hh); g.stroke(); } yy += hh; } return; }
    if (tipo === 'madeira'){ g.fillStyle = lgr(0, y, 0, y2, [[0, '#c8935a'], [1, '#8a5a30']]); g.fillRect(0, y, W, y2 - y); g.strokeStyle = 'rgba(70,40,18,.35)'; g.lineWidth = .6;
      for (let yy = y, r = 0; yy < y2; r++){ const hh = 4 + r * 1.6; g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); for (let x = rs(r) * 40; x < W; x += 46){ g.beginPath(); g.moveTo(x, yy); g.lineTo(x, yy + hh); g.stroke(); } yy += hh; }
      g.fillStyle = 'rgba(255,240,200,.12)'; g.fillRect(0, y, W, 2); return; }
    if (tipo === 'cemento'){ g.fillStyle = lgr(0, y, 0, y2, [[0, '#9a9286'], [1, '#6e675c']]); g.fillRect(0, y, W, y2 - y);
      for (let k = 0; k < 200; k++){ g.fillStyle = rs(k) > .5 ? 'rgba(255,250,235,.12)' : 'rgba(30,25,18,.14)'; g.beginPath(); g.ellipse(rs(k + 1) * W, y + rs(k + 2) * (y2 - y), 1 + rs(k + 3) * 2, .6, 0, 0, 7); g.fill(); } return; } };
  /* ---- fachadas ---- */
  h.fachada = (x, yb, w, alt, o = {}) => {
    const y = yb - alt, base = o.cor || '#efe6d2';
    g.fillStyle = 'rgba(20,12,8,.25)'; g.fillRect(x + 3, yb - 2, w, 4);
    g.fillStyle = lgr(x, 0, x + w, 0, [[0, hx(base, .08)], [1, hx(base, -.12)]]); g.fillRect(x, y, w, alt);
    if (o.pedra){ g.strokeStyle = 'rgba(60,50,40,.35)'; g.lineWidth = .5; for (let r = 0, yy = y + alt * (1 - o.pedra); yy < yb; r++, yy += 4.5){ g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); for (let xx = x + (r % 2 ? 4 : 0); xx < x + w; xx += 9){ g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx, yy + 4.5); g.stroke(); } }
      g.fillStyle = 'rgba(120,110,95,.18)'; g.fillRect(x, y + alt * (1 - o.pedra), w, alt * o.pedra); }
    /* tellado */
    if (o.tellado !== false){ const tc = o.tellado || '#a8452e'; g.fillStyle = tc; g.beginPath(); g.moveTo(x - 4, y + 1); g.lineTo(x + w + 4, y + 1); g.lineTo(x + w - 4, y - 9); g.lineTo(x + 4, y - 9); g.closePath(); g.fill();
      g.strokeStyle = hx(tc, -.3); g.lineWidth = .5; for (let xx = x - 2; xx < x + w + 3; xx += 3){ g.beginPath(); g.moveTo(xx, y + 1); g.lineTo(xx + (xx - x - w / 2) * -.08, y - 9); g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x, y + 1, w, 2); }
    /* fiestras */
    const fl = o.fiestras || [], noite = o.noite;
    for (const [fx, fy, fw, fh, tipo] of fl){ const X = x + fx, Y = y + fy;
      rr(X - 1.2, Y - 1.2, fw + 2.4, fh + 2.4, 1, '#f8f4ea', 'rgba(60,50,40,.5)', .4);
      if (noite) { g.fillStyle = lgr(X, Y, X, Y + fh, [[0, '#ffe7a8'], [1, '#ffbe6a']]); g.fillRect(X, Y, fw, fh); g.fillStyle = rgr(X + fw / 2, Y + fh / 2, 1, fw * 1.6, [[0, 'rgba(255,210,120,.35)'], [1, 'rgba(255,210,120,0)']]); g.fillRect(X - fw, Y - fh, fw * 3, fh * 3); }
      else { g.fillStyle = lgr(X, Y, X + fw, Y + fh, [[0, '#cfe4f4'], [.5, '#7ea4c4'], [1, '#5a7e9e']]); g.fillRect(X, Y, fw, fh); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(X + 1, Y + fh - 1); g.lineTo(X + fw * .55, Y + 1); g.lineTo(X + fw * .75, Y + 1); g.lineTo(X + fw * .2, Y + fh - 1); g.fill(); }
      g.strokeStyle = '#f8f4ea'; g.lineWidth = .8; g.beginPath(); g.moveTo(X + fw / 2, Y); g.lineTo(X + fw / 2, Y + fh); g.moveTo(X, Y + fh * .45); g.lineTo(X + fw, Y + fh * .45); g.stroke();
      if (tipo === 'contras'){ g.fillStyle = o.contras || '#3a7a5a'; g.fillRect(X - 5, Y - 1, 3.6, fh + 2); g.fillRect(X + fw + 1.4, Y - 1, 3.6, fh + 2); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = .4; for (let yy = Y; yy < Y + fh; yy += 1.6){ g.beginPath(); g.moveTo(X - 5, yy); g.lineTo(X - 1.4, yy); g.moveTo(X + fw + 1.4, yy); g.lineTo(X + fw + 5, yy); g.stroke(); } }
      if (tipo === 'balcon'){ g.fillStyle = '#d8d0c0'; g.fillRect(X - 4, Y + fh, fw + 8, 1.6); g.strokeStyle = '#2a2a32'; g.lineWidth = .6; g.beginPath(); g.moveTo(X - 4, Y + fh - 6); g.lineTo(X + fw + 4, Y + fh - 6); g.stroke(); for (let xx = X - 3; xx < X + fw + 4; xx += 2){ g.beginPath(); g.moveTo(xx, Y + fh - 6); g.lineTo(xx, Y + fh); g.stroke(); } }
      g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(X - 1.2, Y + fh + 1.2, fw + 2.4, 1); }
    if (o.porta){ const [px, pw, ph, pc] = o.porta, X = x + px; rr(X - 1.5, yb - ph - 1.5, pw + 3, ph + 1.5, [1.5, 1.5, 0, 0], '#e8e0cc'); g.fillStyle = lgr(X, 0, X + pw, 0, [[0, hx(pc || '#6a3a22', .1)], [1, hx(pc || '#6a3a22', -.2)]]); g.fillRect(X, yb - ph, pw, ph);
      g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = .5; g.strokeRect(X + 1.5, yb - ph + 2, pw / 2 - 2, ph - 4); g.strokeRect(X + pw / 2 + .5, yb - ph + 2, pw / 2 - 2, ph - 4); g.fillStyle = '#e8c060'; g.beginPath(); g.arc(X + pw / 2 - 1.6, yb - ph / 2, .8, 0, 7); g.fill(); }
    if (o.rotulo){ const [tx, ty, tw, txt, bc, lc] = o.rotulo; rr(x + tx, y + ty, tw, 9, 1.5, bc || '#1e5ab8', lc ? '#14204a' : '#ffffff', .6); if (lc){ g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x + tx + 1, y + ty + .8, tw - 2, .8); } g.fillStyle = lc || '#ffffff'; g.font = 'bold 6px "Atkinson Hyperlegible", system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x + tx + tw / 2, y + ty + 4.8); }
    if (o.luces){ h.luces(x - 2, x + w + 2, y + 3, o.luces); }
  };
  /* placa de rúa: esmalte branco con bordo azul */
  h.placa = (x, y, l1, l2) => { g.font = 'bold 5.4px "Atkinson Hyperlegible", system-ui'; const w = Math.max(g.measureText(l1).width, l2 ? g.measureText(l2).width : 0) + 8, hh = l2 ? 15 : 9;
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + .8, y + .8, w, hh); rr(x, y, w, hh, 1.5, '#fbfaf4', '#1e4a9a', 1); g.fillStyle = '#1e3a7a'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(l1, x + w / 2, y + (l2 ? 4.6 : 4.8)); if (l2){ g.font = '900 6.4px "Atkinson Hyperlegible", system-ui'; g.fillText(l2, x + w / 2, y + 10.6); } };
  h.luces = (x0, x1, y, k = 1) => { g.strokeStyle = 'rgba(40,40,40,.6)'; g.lineWidth = .4; g.beginPath(); for (let x = x0; x <= x1; x += 2) g.lineTo(x, y + Math.sin((x - x0) / (x1 - x0) * Math.PI * 3) * 2); g.stroke();
    for (let x = x0 + 2, i = 0; x < x1; x += 5, i++){ const yy = y + Math.sin((x - x0) / (x1 - x0) * Math.PI * 3) * 2 + 1.5, c = ['#ffd23a', '#ff5a4a', '#5ac8ff', '#7aff9a'][i % 4], on = .55 + .45 * Math.sin(t * 4 + i * 1.7);
      g.fillStyle = c; g.beginPath(); g.arc(x, yy, 1.1, 0, 7); g.fill(); if (k > 0){ g.fillStyle = rgr(x, yy, 0, 5, [[0, c + Math.round(on * 120 * k).toString(16).padStart(2, '0')], [1, c + '00']]); g.fillRect(x - 5, yy - 5, 10, 10); } } };
  h.arbore = (x, yb, s = 1, cor = '#3e8a3e') => { g.fillStyle = 'rgba(20,30,10,.25)'; g.beginPath(); g.ellipse(x + 3 * s, yb, 14 * s, 3 * s, 0, 0, 7); g.fill();
    g.fillStyle = lgr(x - 2 * s, 0, x + 2 * s, 0, [[0, '#8a5a34'], [1, '#5a3a20']]); g.fillRect(x - 2 * s, yb - 26 * s, 4 * s, 26 * s);
    for (const [dx, dy, r, k] of [[0, -38, 15, 0], [-10, -30, 11, -.1], [10, -31, 11, -.15], [-4, -46, 10, .12], [6, -44, 9, .08]]){ const sw = Math.sin(t * 1.5 + dx) * .6; g.fillStyle = hx(cor, k); g.beginPath(); g.arc(x + (dx + sw) * s, yb + dy * s, r * s, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,255,220,.18)'; g.beginPath(); g.arc(x - 5 * s, yb - 44 * s, 6 * s, 0, 7); g.fill(); };
  h.farola = (x, yb, alt, acesa) => { g.fillStyle = '#2e2e36'; g.fillRect(x - .8, yb - alt, 1.6, alt); g.fillRect(x - 2, yb - 3, 4, 3); g.beginPath(); g.moveTo(x - 3.5, yb - alt); g.lineTo(x + 3.5, yb - alt); g.lineTo(x + 2, yb - alt - 7); g.lineTo(x - 2, yb - alt - 7); g.closePath(); g.fill();
    g.fillStyle = acesa ? '#ffe7a8' : '#e8e4d8'; g.fillRect(x - 2.2, yb - alt - 5.5, 4.4, 4.5); if (acesa){ g.fillStyle = rgr(x, yb - alt - 3, 1, 22, [[0, 'rgba(255,220,140,.5)'], [1, 'rgba(255,220,140,0)']]); g.fillRect(x - 22, yb - alt - 25, 44, 44); } };
  /* ---- personaxes ---- */
  h.pj = (id, x, yb, alto, o = {}) => {
    const tam = NPR.tam && NPR.tam[id], k = (Array.isArray(tam) ? tam[1] : tam) || 1;
    const sp = o.perfil ? NPR.perfil(id, {k: o.k || 0, accion: o.accion, expr: o.expr, chave: 'fin'}) : NPR.sprite(id, o.paso || 0, o.expr, o.fr || 0, o.pose);
    const resp = o.perfil ? 1 : 1 + Math.sin(t * 2.6 + x) * .012, hh = alto * k * resp, ww = alto * k * sp.width / sp.height, y = yb - hh - (o.salto || 0);
    g.fillStyle = rgr(x, yb, 0, ww * .45, [[0, 'rgba(20,12,8,.35)'], [1, 'rgba(20,12,8,0)']]); g.save(); g.translate(x, yb); g.scale(1, .2); g.beginPath(); g.arc(0, 0, ww * .45 * (1 - (o.salto || 0) / 40), 0, 7); g.restore(); g.fill();
    g.save(); g.translate(x, y); if (o.flip) g.scale(-1, 1); g.globalAlpha = o.alfa === undefined ? 1 : o.alfa; g.imageSmoothingEnabled = false;
    g.shadowColor = o.noite ? 'rgba(255,220,150,.55)' : 'rgba(255,255,255,.55)'; g.shadowBlur = 2.5; g.drawImage(sp, -ww / 2, 0, ww, hh); g.restore();
  };
  h.anda = (id, x0, x1, yb, alto, t0, t1, o = {}) => { const k = fase(t, t0, t1), x = lerp(x0, x1, k), and = k > 0 && k < 1;
    if (and) h.pj(id, x, yb - Math.abs(Math.sin(t * 16)) * .8, alto, {perfil: true, k: Math.floor(t * 8) % 4, flip: x1 < x0, noite: o.noite}); else h.pj(id, x, yb, alto, o); return x; };
  /* ---- vehículos ---- */
  h.coche = (x, yb, w, cor, o = {}) => { const hh = w * .4, y = yb - hh, r = w * .105, gira = (o.rodas || 0);
    g.save(); g.translate(x, 0); if (o.flip) g.scale(-1, 1);
    g.fillStyle = rgr(0, yb, 0, w * .6, [[0, 'rgba(10,8,6,.45)'], [1, 'rgba(10,8,6,0)']]); g.save(); g.translate(0, yb); g.scale(1, .12); g.beginPath(); g.arc(0, 0, w * .6, 0, 7); g.restore(); g.fill();
    /* carrozaría */
    g.beginPath(); g.moveTo(-w * .5, yb - r * .7); g.quadraticCurveTo(-w * .52, y + hh * .45, -w * .44, y + hh * .4); g.lineTo(-w * .3, y + hh * .36); g.quadraticCurveTo(-w * .2, y + hh * .02, -w * .1, y); g.lineTo(w * .16, y); g.quadraticCurveTo(w * .26, y + hh * .02, w * .36, y + hh * .38); g.quadraticCurveTo(w * .5, y + hh * .42, w * .51, y + hh * .6); g.lineTo(w * .5, yb - r * .7); g.closePath();
    g.fillStyle = lgr(0, y, 0, yb, [[0, hx(cor, .35)], [.42, cor], [.48, hx(cor, -.15)], [1, hx(cor, -.45)]]); g.fill(); g.strokeStyle = 'rgba(10,8,6,.85)'; g.lineWidth = .7; g.stroke();
    /* cristais e reflexo */
    const cr = lgr(0, y, 0, y + hh * .38, [[0, '#d8ecf8'], [1, '#5a7a98']]);
    g.fillStyle = cr; g.beginPath(); g.moveTo(-w * .27, y + hh * .37); g.quadraticCurveTo(-w * .18, y + hh * .08, -w * .09, y + hh * .07); g.lineTo(w * .01, y + hh * .07); g.lineTo(w * .01, y + hh * .37); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(w * .05, y + hh * .37); g.lineTo(w * .05, y + hh * .07); g.lineTo(w * .15, y + hh * .07); g.quadraticCurveTo(w * .24, y + hh * .1, w * .32, y + hh * .37); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.moveTo(-w * .2, y + hh * .35); g.lineTo(-w * .12, y + hh * .09); g.lineTo(-w * .08, y + hh * .09); g.lineTo(-w * .16, y + hh * .35); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = .5; g.beginPath(); g.moveTo(w * .03, y + hh * .4); g.lineTo(w * .03, yb - r * 1.6); g.moveTo(-w * .28, y + hh * .4); g.lineTo(-w * .28, yb - r * 1.6); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-w * .44, y + hh * .5, w * .9, .7);   /* liña de brillo */
    g.fillStyle = '#c8c8d0'; g.fillRect(-w * .1, y + hh * .55, w * .06, 1); g.fillRect(w * .16, y + hh * .55, w * .06, 1);
    /* faros e pilotos */
    g.fillStyle = o.faros ? '#fffbe0' : '#f4f2e8'; g.beginPath(); g.ellipse(w * .47, y + hh * .58, w * .03, hh * .07, 0, 0, 7); g.fill(); g.fillStyle = '#d8302a'; g.fillRect(-w * .51, y + hh * .5, w * .035, hh * .14);
    if (o.faros){ g.fillStyle = rgr(w * .5, y + hh * .58, 1, w * .7, [[0, 'rgba(255,250,210,.55)'], [1, 'rgba(255,250,210,0)']]); g.beginPath(); g.moveTo(w * .48, y + hh * .5); g.lineTo(w * 1.3, yb + 2); g.lineTo(w * 1.3, y - 4); g.closePath(); g.fill(); }
    /* rodas */
    for (const rx of [-w * .3, w * .3]){ g.fillStyle = '#0e0e12'; g.beginPath(); g.arc(rx, yb - r * .75, r * 1.12, Math.PI, 0); g.fill(); g.fillStyle = '#16141a'; g.beginPath(); g.arc(rx, yb - r * .75, r, 0, 7); g.fill();
      g.fillStyle = lgr(rx - r, 0, rx + r, 0, [[0, '#e8ecf0'], [1, '#8a8e98']]); g.beginPath(); g.arc(rx, yb - r * .75, r * .52, 0, 7); g.fill();
      g.strokeStyle = '#5a5e68'; g.lineWidth = .6; for (let a = 0; a < 3; a++){ const an = gira + a * 2.09; g.beginPath(); g.moveTo(rx, yb - r * .75); g.lineTo(rx + Math.cos(an) * r * .5, yb - r * .75 + Math.sin(an) * r * .5); g.stroke(); } }
    if (o.texto){ g.fillStyle = '#ffffff'; g.font = `bold ${w * .06}px system-ui, sans-serif`; g.textAlign = 'center'; g.fillText(o.texto, -w * .1, y + hh * .74); }
    g.restore(); };
  h.furgo = (x, yb, w, cor, o = {}) => { const hh = w * .56, y = yb - hh, r = w * .1;
    g.fillStyle = rgr(x, yb, 0, w * .6, [[0, 'rgba(10,8,6,.45)'], [1, 'rgba(10,8,6,0)']]); g.save(); g.translate(x, yb); g.scale(1, .12); g.beginPath(); g.arc(0, 0, w * .6, 0, 7); g.restore(); g.fill();
    g.beginPath(); g.moveTo(x - w * .5, yb - r); g.lineTo(x - w * .5, y + 2); g.quadraticCurveTo(x - w * .5, y, x - w * .46, y); g.lineTo(x + w * .2, y); g.quadraticCurveTo(x + w * .3, y + hh * .05, x + w * .44, y + hh * .4); g.lineTo(x + w * .5, y + hh * .5); g.lineTo(x + w * .5, yb - r); g.closePath();
    g.fillStyle = lgr(0, y, 0, yb, [[0, hx(cor, .3)], [.5, cor], [1, hx(cor, -.4)]]); g.fill(); g.strokeStyle = 'rgba(10,8,6,.85)'; g.lineWidth = .7; g.stroke();
    g.fillStyle = lgr(0, y, 0, y + hh * .4, [[0, '#d8ecf8'], [1, '#5a7a98']]); g.beginPath(); g.moveTo(x + w * .22, y + hh * .08); g.quadraticCurveTo(x + w * .32, y + hh * .12, x + w * .42, y + hh * .4); g.lineTo(x + w * .22, y + hh * .4); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = .5; g.beginPath(); g.moveTo(x + w * .18, y + 2); g.lineTo(x + w * .18, yb - r * 1.4); g.moveTo(x - w * .1, y + 4); g.lineTo(x - w * .1, yb - r * 1.4); g.stroke();
    if (o.rotulo){ g.fillStyle = '#1e5ab8'; g.font = `bold ${w * .085}px "Baloo 2", system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.rotulo, x - w * .16, y + hh * .45); }
    g.fillStyle = '#4a4a52'; g.fillRect(x - w * .44, y - 2.4, w * .58, 1.4); for (let k = 0; k < 4; k++) g.fillRect(x - w * .4 + k * w * .16, y - 2.4, .8, 2.4);
    for (const rx of [x - w * .3, x + w * .32]){ g.fillStyle = '#16141a'; g.beginPath(); g.arc(rx, yb - r * .8, r, 0, 7); g.fill(); g.fillStyle = lgr(rx - r, 0, rx + r, 0, [[0, '#e8ecf0'], [1, '#8a8e98']]); g.beginPath(); g.arc(rx, yb - r * .8, r * .5, 0, 7); g.fill(); } };
  /* ---- globo de fala ---- */
  h.globo = (txt, x, y, cor = '#ffffff', a = 1) => { if (a <= 0) return; g.save(); g.globalAlpha = clamp(a); const s = .85 + .15 * eo(a);
    g.font = 'bold 8.5px "Atkinson Hyperlegible", system-ui, sans-serif'; const w = Math.min(W - 10, g.measureText(txt).width + 14), bx = clamp(x - w / 2, 5, W - w - 5), cx = clamp(x, bx + 9, bx + w - 9);
    g.translate(cx, y); g.scale(s, s); g.translate(-cx, -y);
    g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 4; g.shadowOffsetY = 1.5; rr(bx, y - 16, w, 18, 7, cor); g.shadowColor = 'transparent';
    g.fillStyle = cor; g.beginPath(); g.moveTo(cx - 4, y + 1.5); g.lineTo(cx + 1, y + 7.5); g.lineTo(cx + 4, y + 1.5); g.fill();
    rr(bx, y - 16, w, 18, 7, null, 'rgba(40,26,14,.8)', .8);
    g.fillStyle = '#2a1a12'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, bx + w / 2, y - 6.8); g.restore(); };
  h.brillo = (x, y, r, a = 1) => { for (let k = 0; k < 5; k++){ const ang = t * 2.4 + k * 1.2566, d = r * (.55 + .45 * Math.sin(t * 5 + k)), px = x + Math.cos(ang) * d, py = y + Math.sin(ang) * d, s = 1.2 + Math.sin(t * 8 + k) * .6;
    g.fillStyle = rgr(px, py, 0, 4, [[0, `rgba(255,248,190,${a * .7})`], [1, 'rgba(255,248,190,0)']]); g.fillRect(px - 4, py - 4, 8, 8); g.fillStyle = `rgba(255,252,220,${a})`; g.save(); g.translate(px, py); g.rotate(ang); g.fillRect(-s * 1.6, -.35, s * 3.2, .7); g.fillRect(-.35, -s * 1.6, .7, s * 3.2); g.restore(); } };
  h.limon = (x, y, s = 1) => { g.fillStyle = rgr(x - s, y - s, .5, 4 * s, [[0, '#fff7a0'], [.6, '#f2d02a'], [1, '#c89a10']]); g.strokeStyle = '#7a5a10'; g.lineWidth = .5; g.beginPath(); g.ellipse(x, y, 4.2 * s, 3.1 * s, -.2, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#e8c020'; g.beginPath(); g.ellipse(x + 4 * s, y - .8 * s, 1 * s, .7 * s, -.2, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(x - 1.3 * s, y - 1.1 * s, 1.2 * s, .55 * s, -.4, 0, 7); g.fill();
    g.fillStyle = '#4a9a3a'; g.beginPath(); g.ellipse(x + 1.5 * s, y - 3.2 * s, 2 * s, .8 * s, -.6, 0, 7); g.fill(); };
  h.reloxo = (x, y, r, hh, mm) => { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(x + .8, y + .8, r + 1.2, 0, 7); g.fill(); g.fillStyle = '#3a3a42'; g.beginPath(); g.arc(x, y, r + 1.2, 0, 7); g.fill();
    g.fillStyle = rgr(x - r * .3, y - r * .3, 1, r, [[0, '#ffffff'], [1, '#e8e4d8']]); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    for (let k = 0; k < 12; k++){ const a = k / 12 * Math.PI * 2; g.fillStyle = '#2a1a12'; g.fillRect(x + Math.cos(a) * r * .8 - .35, y + Math.sin(a) * r * .8 - .35, k % 3 ? .7 : 1.1, k % 3 ? .7 : 1.1); }
    const am = (mm / 60) * Math.PI * 2 - Math.PI / 2, ah = ((hh % 12) / 12 + mm / 720) * Math.PI * 2 - Math.PI / 2;
    g.strokeStyle = '#2a1a12'; g.lineWidth = 1.1; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ah) * r * .5, y + Math.sin(ah) * r * .5); g.stroke(); g.lineWidth = .7; g.strokeStyle = '#c8302a'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(am) * r * .78, y + Math.sin(am) * r * .78); g.stroke(); g.fillStyle = '#2a1a12'; g.beginPath(); g.arc(x, y, .8, 0, 7); g.fill(); };
  /* camiñar de perfil (dir: 1 cara á dereita, -1 cara á esquerda) */
  h.camina = (id, x, yb, alto, dir, o = {}) => h.pj(id, x, yb - Math.abs(Math.sin(t * 16)) * .8, alto, {perfil: true, k: Math.floor(t * 8) % 4, flip: dir < 0, noite: o.noite, alfa: o.alfa});
  /* saco de xeo */
  h.saco = (x, y, s = 1) => { rr(x - 7.5 * s, y - 6.5 * s, 15 * s, 13 * s, 3.5 * s, lgr(0, y - 6 * s, 0, y + 6 * s, [[0, '#ffffff'], [1, '#bcd8f0']]), '#5a8ab8', .7);
    g.fillStyle = '#1e5ab8'; g.font = `bold ${4.4 * s}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('XEO', x, y + .5 * s); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(x - 5 * s, y - 4.5 * s, 3 * s, s);
    g.fillStyle = '#5a8ab8'; g.fillRect(x - 1.5 * s, y - 8 * s, 3 * s, 2 * s); };
  /* capacho negro de goma, con asas e reflexo */
  h.capacho = (x, yb2, w = 22, cheo = null) => { const hh = w * .62;
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, yb2, w * .55, 2.2, 0, 0, 7); g.fill();
    if (cheo) cheo(x, yb2 - hh);
    g.fillStyle = lgr(x - w / 2, 0, x + w / 2, 0, [[0, '#1a1a1e'], [.35, '#3a3a42'], [1, '#101012']]); g.beginPath(); g.moveTo(x - w / 2, yb2 - hh); g.lineTo(x + w / 2, yb2 - hh); g.lineTo(x + w * .42, yb2); g.lineTo(x - w * .42, yb2); g.closePath(); g.fill();
    g.fillStyle = '#2a2a30'; g.beginPath(); g.ellipse(x, yb2 - hh, w / 2 + .6, 1.8, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = .5; g.beginPath(); g.moveTo(x - w * .3, yb2 - hh + 2); g.lineTo(x - w * .26, yb2 - 2); g.stroke();
    g.strokeStyle = '#1a1a1e'; g.lineWidth = 1.4; for (const s of [-1, 1]){ g.beginPath(); g.arc(x + s * (w / 2 + .5), yb2 - hh + 3, 2.4, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5); g.stroke(); } };
  /* osiño de peluche sentado */
  h.osinho = (x, yb2, s = 1) => { g.fillStyle = 'rgba(30,20,10,.25)'; g.beginPath(); g.ellipse(x, yb2, 7 * s, 1.6 * s, 0, 0, 7); g.fill();
    const c = rgr(x - 2 * s, yb2 - 10 * s, 1, 9 * s, [[0, '#d8a070'], [1, '#9a6a40']]); g.fillStyle = c;
    g.beginPath(); g.ellipse(x, yb2 - 5.5 * s, 5.5 * s, 5.2 * s, 0, 0, 7); g.fill(); for (const d of [-1, 1]){ g.beginPath(); g.ellipse(x + d * 3.6 * s, yb2 - 1.2 * s, 2.2 * s, 1.6 * s, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + d * 5 * s, yb2 - 6.5 * s, 1.6 * s, 2.4 * s, d * .4, 0, 7); g.fill(); }
    g.beginPath(); g.arc(x, yb2 - 13 * s, 4.4 * s, 0, 7); g.fill(); for (const d of [-1, 1]){ g.beginPath(); g.arc(x + d * 3.6 * s, yb2 - 16.4 * s, 1.8 * s, 0, 7); g.fill(); }
    g.fillStyle = '#f2d4b0'; g.beginPath(); g.ellipse(x, yb2 - 11.6 * s, 2.2 * s, 1.6 * s, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, yb2 - 5 * s, 3 * s, 3 * s, 0, 0, 7); g.fill();
    g.fillStyle = '#2a1a12'; g.fillRect(x - 1.9 * s, yb2 - 14.4 * s, 1 * s, 1 * s); g.fillRect(x + .9 * s, yb2 - 14.4 * s, 1 * s, 1 * s); g.fillRect(x - .5 * s, yb2 - 12.4 * s, 1 * s, .8 * s);
    g.fillStyle = '#e8584a'; g.beginPath(); g.moveTo(x - 2.4 * s, yb2 - 9.2 * s); g.lineTo(x + 2.4 * s, yb2 - 9.2 * s); g.lineTo(x, yb2 - 7.6 * s); g.fill(); };
  /* móbil pequeno (na man) */
  h.movil = (x, y, s = 1, aceso = true) => { rr(x - 2.4 * s, y - 4.2 * s, 4.8 * s, 8.4 * s, 1 * s, '#16161c'); g.fillStyle = aceso ? lgr(0, y - 4 * s, 0, y + 4 * s, [[0, '#9af0c8'], [1, '#2ab07a']]) : '#2a2a34'; g.fillRect(x - 1.9 * s, y - 3.5 * s, 3.8 * s, 6.8 * s); };
  return h;
}

/* ================= AS ESCENAS =================
   cada unha devolve [rótulo, subtítulo, luz, foco] — luz: tinguidura final; foco: punto ao que se achega a cámara */
let foto11 = null;   /* a foto de familia da escena 11 (captúrase no flash) */
const ESC = {
  1: (h, res = {}) => { const {g, W, H, t} = h, yb = H * .8;   /* Verónica chega á oficina de Caldas ás 7:59, mentres amence (en decembro, ás 8 aínda non saíu o sol) */
    const hz = yb - 40, cl = fase(t, 0, 5) * .25;   /* o ceo vai clareando un chisco durante a escena */
    g.fillStyle = h.lgr(0, 0, 0, hz, [[0, hx('#1a2656', cl)], [.4, hx('#4a3e72', cl)], [.72, hx('#d0788a', cl)], [1, hx('#ffb27a', cl)]]); g.fillRect(0, 0, W, hz + 1);
    g.fillStyle = h.rgr(W * .16, hz + 4, 2, W * .55, [[0, `rgba(255,214,150,${.75 + cl})`], [.25, 'rgba(255,170,120,.3)'], [1, 'rgba(255,170,120,0)']]); g.fillRect(0, 0, W, hz + 1);   /* o sol aínda baixo o horizonte */
    for (let k = 0; k < 26; k++){ const a = (1 - fase(t, 0, 4)) * (.3 + .7 * Math.abs(Math.sin(t * (1 + rs(k)) + k))); g.fillStyle = `rgba(255,250,230,${a * .7})`; g.fillRect(rs(k + 1) * W, rs(k + 2) * hz * .45, .9, .9); }
    g.fillStyle = 'rgba(255,240,220,.85)'; g.beginPath(); g.arc(W * .84, hz * .18, 4, 0, 7); g.fill(); g.fillStyle = hx('#1a2656', cl); g.beginPath(); g.arc(W * .84 + 1.8, hz * .18 - .8, 3.6, 0, 7); g.fill();   /* lúa minguante */
    for (let k = 0; k < 3; k++){ const x = ((rs(k + 9) * W * 1.4 + t * (2 + k)) % (W * 1.4)) - W * .2, y = hz * (.3 + rs(k + 4) * .3); g.fillStyle = 'rgba(255,190,170,.5)'; g.beginPath(); g.ellipse(x, y, 16, 2.6, 0, 0, 7); g.ellipse(x + 8, y - 2, 9, 2.4, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,230,200,.5)'; g.fillRect(x - 12, y - 2.4, 20, .8); }
    h.montes(hz, [['#5a4e70', 34, 1], ['#33405a', 22, 3]]);
    /* Caldas ao fondo: tellados e a torre da igrexa en silueta, con algunha fiestra acesa */
    g.fillStyle = '#2a3048'; for (let k = 0; k < 9; k++){ const x = k * W / 8 - 6, hh = 10 + rs(k + 20) * 9; g.fillRect(x, hz - hh, W / 8 - 3, hh + 1); g.beginPath(); g.moveTo(x - 1, hz - hh); g.lineTo(x + W / 16 - 1.5, hz - hh - 5); g.lineTo(x + W / 8 - 2, hz - hh); g.fill();
      if (rs(k + 30) > .45){ g.fillStyle = '#ffcf7a'; g.fillRect(x + 4, hz - hh + 4, 2, 2); g.fillStyle = '#2a3048'; } }
    g.fillRect(W * .34, hz - 30, 6, 30); g.beginPath(); g.moveTo(W * .34 - 1, hz - 30); g.lineTo(W * .34 + 3, hz - 37); g.lineTo(W * .34 + 7, hz - 30); g.fill();
    h.arbore(W * .08, yb - 10, .8, '#2e5a44');
    for (let k = 0; k < 9; k++){ if (rs(k + 50) < .5) continue; const x = k * W / 8 - 6 + W / 16, hh = 10 + rs(k + 20) * 9;   /* fume das chemineas de Caldas */
      for (let j = 0; j < 4; j++){ const ph = (t * .3 + j * .25 + k * .1) % 1; g.fillStyle = `rgba(200,190,210,${.35 * (1 - ph)})`; g.beginPath(); g.arc(x + ph * 8 + Math.sin(ph * 6) * 1.5, hz - hh - 6 - ph * 18, 1.4 + ph * 3, 0, 7); g.fill(); } }
    { const gr = h.lgr(0, hz - 14, 0, hz + 6, [[0, 'rgba(255,220,220,0)'], [.6, 'rgba(255,225,225,.35)'], [1, 'rgba(255,225,225,0)']]); g.fillStyle = gr; g.fillRect(0, hz - 14, W, 20); }   /* néboa baixa sobre o val */
    for (let j = 0; j < 6; j++){ const ph = (t * .08 + j * .11) % 1, x = -10 + ph * (W + 20), y = hz * .45 + j * 5 + Math.sin(ph * 8 + j) * 3, ab = Math.sin(t * 9 + j) * 1.8;   /* paxaros que cruzan o ceo do amencer */
      g.strokeStyle = 'rgba(40,30,60,.7)'; g.lineWidth = .7; g.beginPath(); g.moveTo(x - 3, y - ab); g.lineTo(x, y); g.lineTo(x + 3, y - ab); g.stroke(); }
    const ox = W * .6; h.fachada(ox, yb - 10, W * .44, 106, {cor: '#d8d0cc', tellado: '#4a4e5a', noite: true, fiestras: [[6, 12, 13, 12], [26, 12, 13, 12], [46, 12, 13, 12], [66, 12, 13, 12], [6, 36, 13, 12], [26, 36, 13, 12], [46, 36, 13, 12], [66, 36, 13, 12], [46, 62, 13, 12], [66, 62, 13, 12]], porta: [8, 24, 30, '#3a4a5a'], rotulo: [4, -22, 72, 'OFICINA · CALDAS']});
    /* grilanda de Nadal na porta da oficina */
    for (let x = ox + 6; x < ox + 34; x += 2){ const y = yb - 42 + Math.sin((x - ox - 6) / 28 * Math.PI) * 3; g.fillStyle = (x / 2) % 2 ? '#2a6a3a' : '#3a8a4a'; g.fillRect(x, y, 2, 2); if ((x / 2) % 4 === 0){ g.fillStyle = ['#ff5a4a', '#ffd23a', '#5ab8ff'][(x / 8 | 0) % 3]; g.globalAlpha = .5 + .5 * Math.sin(t * 4 + x); g.fillRect(x, y + 2, 1.4, 1.4); g.globalAlpha = 1; } }
    h.chan('rua', yb - 10);
    g.fillStyle = 'rgba(255,190,140,.14)'; g.fillRect(0, yb - 10, W, H - yb + 10);   /* o chan mollado reflicte o ceo rosa */
    for (let k = 0; k < 10; k++){ g.fillStyle = 'rgba(255,220,180,.18)'; g.fillRect(rs(k + 40) * W, yb - 4 + rs(k + 41) * (H - yb), 6 + rs(k) * 8, .6); }
    h.farola(W * .5, yb - 10, 52, true);
    { const gr = h.lgr(0, yb - 2, 0, yb + 34, [[0, 'rgba(255,214,140,.4)'], [1, 'rgba(255,214,140,0)']]); g.fillStyle = gr; g.fillRect(W * .5 - 2.5, yb - 2, 5, 34); }   /* reflexo da farola no chan mollado */
    g.fillStyle = h.rgr(W * .5, yb - 6, 1, 20, [[0, 'rgba(255,210,140,.35)'], [1, 'rgba(255,210,140,0)']]); g.fillRect(W * .5 - 20, yb - 20, 40, 24);   /* o círculo de luz da farola no chan */
    h.reloxo(ox + 36, yb - 32, 7, 7, 55 + Math.floor(fase(t, 2.4, 3.6) * 4));
    const cx = lerp(-70, W * .28, eo(fase(t, 0, 1.7)));
    if (t > 3.3){ const ab = fase(t, 3.3, 3.6); g.fillStyle = '#ffd58a'; g.fillRect(ox + 8, yb - 40, 24 * ab, 30); g.fillStyle = h.rgr(ox + 20, yb - 12, 2, 30, [[0, `rgba(255,214,140,${.5 * ab})`], [1, 'rgba(255,214,140,0)']]); g.fillRect(ox - 10, yb - 42, 60, 44); }   /* a porta ábrese: dentro hai luz e calorciño */
    /* os faros do coche alumean a beirarrúa mentres chega */
    const faros = t < 2.2 ? 1 : 1 - fase(t, 2.2, 2.6);
    if (faros > 0){ g.save(); g.globalCompositeOperation = 'lighter'; const fx = cx + 36; g.fillStyle = h.lgr(fx, 0, fx + 60, 0, [[0, `rgba(255,240,200,${.45 * faros})`], [1, 'rgba(255,240,200,0)']]); g.beginPath(); g.moveTo(fx, yb - 14); g.lineTo(fx + 60, yb - 22); g.lineTo(fx + 60, yb + 6); g.lineTo(fx, yb - 8); g.closePath(); g.fill(); g.restore(); }
    if (t > 1.8){ const vx = h.anda('veronica', cx + 8, ox + 20, yb - 9, 56, 1.9, 3.5, {pose: t > 3.7 ? 'victoria' : null, expr: t > 3.7 ? 'risa' : null});   /* sae polo lado da beirarrúa, detrás do coche */
      { const n = Math.max(1, Math.min(4, res.cafes || 1)), cx2 = vx - 3, cy2 = yb - 29;   /* os cafés que recolleu polo camiño: un na man ou varios nunha bandexa de cartón */
        const vaso = (x, y) => { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x - 2.2, y); g.lineTo(x + 2.2, y); g.lineTo(x + 1.6, y + 6); g.lineTo(x - 1.6, y + 6); g.closePath(); g.fill(); g.fillStyle = '#8a5a30'; g.fillRect(x - 2, y + 2, 4, 2); g.fillStyle = '#e8e2d4'; g.fillRect(x - 2.6, y - 1.2, 5.2, 1.4);
          for (let k = 0; k < 2; k++){ const ph = (t * .9 + k * .5 + x * .1) % 1; g.strokeStyle = `rgba(255,255,255,${.65 * (1 - ph)})`; g.lineWidth = .5; g.beginPath(); g.moveTo(x + k - .5, y - 2 - ph * 6); g.quadraticCurveTo(x + 1.5 + k, y - 4 - ph * 6, x + k - .5, y - 6 - ph * 6); g.stroke(); } };
        if (n === 1) vaso(cx2, cy2); else { const tw = n * 5 + 2; g.fillStyle = '#b8905a'; g.fillRect(cx2 - tw / 2, cy2 + 4, tw, 3); g.fillStyle = '#9a7444'; g.fillRect(cx2 - tw / 2, cy2 + 6, tw, 1); for (let k = 0; k < n; k++) vaso(cx2 - tw / 2 + 3.5 + k * 5, cy2 - 1); } }
      if (t < 3.9){ const cy = yb - 31, ve = t > 2.6;   /* saca o móbil e fai a entrada na aplicación de rexistro de tempos da empresa */
        g.fillStyle = '#1a1c24'; g.beginPath(); g.roundRect(vx + 5, cy - (ve ? 2 : 0), 5, 8.4, 1); g.fill();
        g.fillStyle = ve ? '#7ac8ff' : '#2a3a5a'; g.fillRect(vx + 5.7, cy + .8 - (ve ? 2 : 0), 3.6, 6);
        if (ve){ g.fillStyle = h.rgr(vx + 7.5, cy + 2, 1, 10, [[0, 'rgba(140,210,255,.35)'], [1, 'rgba(140,210,255,0)']]); g.fillRect(vx - 3, cy - 8, 21, 20); }
        /* zoom da pantalla do móbil: «Rexistro de xornada» → Entrada 7:59 ✓ */
        const z = fase(t, 2.7, 2.95) * (1 - fase(t, 3.75, 3.9));
        if (z > 0){ const px = vx - 33, py = yb - 112, pw = 62, ph = 40; g.save(); g.globalAlpha = z;
          g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .6; g.beginPath(); g.moveTo(vx + 7.5, cy - 2); g.lineTo(px + pw / 2, py + ph); g.stroke();
          g.fillStyle = '#1a1c24'; g.beginPath(); g.roundRect(px - 2, py - 2, pw + 4, ph + 4, 5); g.fill();
          g.fillStyle = '#f4f7fb'; g.beginPath(); g.roundRect(px, py, pw, ph, 4); g.fill();
          g.fillStyle = '#2a6ab8'; g.beginPath(); g.roundRect(px, py, pw, 9, [4, 4, 0, 0]); g.fill();
          g.fillStyle = '#ffffff'; g.font = '800 4.6px "Baloo 2", system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('REXISTRO DE XORNADA', px + pw / 2, py + 4.8);
          const ok = t > 3.05; g.fillStyle = '#3a3a48'; g.font = '700 4.4px system-ui'; g.fillText(ok ? 'Entrada rexistrada' : 'Rexistrar entrada', px + pw / 2, py + 15);
          if (!ok){ const pul = 1 + Math.sin(t * 12) * .05; g.fillStyle = '#2a9a5a'; g.beginPath(); g.roundRect(px + 9, py + 21, (pw - 18) * pul, 11, 5); g.fill(); g.fillStyle = '#fff'; g.font = '800 5px system-ui'; g.fillText('ENTRADA', px + pw / 2, py + 26.8);
            const dd = fase(t, 2.85, 3.05); g.fillStyle = 'rgba(240,200,170,.95)'; g.beginPath(); g.arc(px + pw / 2 + 8 - dd * 4, py + 34 - dd * 6, 3, 0, 7); g.fill(); }   /* o dedo que preme */
          else { const pop = Math.min(1, (t - 3.05) / .2); g.fillStyle = '#2a9a5a'; g.beginPath(); g.arc(px + pw / 2, py + 25, 6 * pop, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(px + pw / 2 - 3, py + 25); g.lineTo(px + pw / 2 - 1, py + 27.4); g.lineTo(px + pw / 2 + 3.4, py + 22.6); g.stroke();
            g.fillStyle = '#2a6ab8'; g.font = '900 6px "Baloo 2", system-ui'; g.fillText('7:59', px + pw / 2, py + 35.5); }
          g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.restore(); }
        if (t > 3.05 && t < 3.4){ g.fillStyle = '#fff'; g.font = '800 5px "Baloo 2", system-ui'; g.textAlign = 'center'; g.fillText('bip!', vx + 14, cy - 6 - (t - 3.05) * 12); g.textAlign = 'left'; } }
      const ba = (t * 1.2) % 1; if (t < 3.6){ g.fillStyle = `rgba(255,255,255,${.35 * (1 - ba)})`; g.beginPath(); g.arc(vx + 12 + ba * 6, yb - 52 - ba * 4, 1.5 + ba * 2.5, 0, 7); g.fill(); } }   /* o alento, que fai frío */
    h.coche(cx, yb + 6, 78, '#e6d3a3', {rodas: cx * .25, faros: faros > .5});
    h.globo('Bo día! Son as 7:59!', ox + 20, yb - 74, '#fff', fase(t, 3.8, 4.1));
    return ['Chegou a tempo!', 'Verónica, ás 7:59 no traballo… e amencendo', 'rgba(255,190,160,.08)', [ox + 20, yb - 40]]; },
  2: h => { const {g, W, H, t} = h, yb = H * .8;   /* Alfonso sae ás 8:30 cos nenos do seu edificio da rúa Alcornoque (Cambados) */
    h.ceo('mana', yb - 50); h.montes(yb - 50, [['#9ab8c8', 26, 2], ['#6a9a6a', 16, 5]]);
    h.fachada(W * .62, yb - 10, W * .44, 118, {cor: '#e4dccb', tellado: '#9a4a32', fiestras: [[8, 12, 13, 14, 'balcon'], [34, 12, 13, 14, 'balcon'], [8, 44, 13, 14], [34, 44, 13, 14, 'balcon'], [8, 76, 13, 14], [34, 76, 13, 14]]});
    const bx = -4, bw = W * .66, bh = 150;
    h.fachada(bx, yb - 10, bw, bh, {cor: '#f2ecde', tellado: '#a8452e', pedra: .17, fiestras: [[8, 12, 15, 15, 'balcon'], [40, 12, 15, 15, 'balcon'], [76, 12, 15, 15, 'balcon'], [8, 46, 15, 15, 'balcon'], [40, 46, 15, 15, 'balcon'], [76, 46, 15, 15], [8, 80, 15, 15], [40, 80, 15, 15, 'balcon'], [76, 80, 15, 15, 'balcon']], porta: [56, 24, 26, '#5a6a7a']});
    /* portal de vidro e a placa da rúa */
    g.fillStyle = 'rgba(200,230,250,.55)'; g.fillRect(bx + 58, yb - 34, 9, 20); g.fillRect(bx + 70, yb - 34, 8, 20);
    h.placa(bx + 22, yb - 60, 'RÚA', 'ALCORNOQUE');
    /* Nadal no edificio: grilandas nos balcóns, luces que aínda quedan acesas e unha coroa no portal */
    { const top = yb - 10 - bh;
      for (const [x, y] of [[8, 12], [40, 12], [76, 12], [8, 46], [40, 46], [40, 80], [76, 80]]){ g.strokeStyle = '#2a7a3a'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(bx + x - 1, top + y + 15); g.quadraticCurveTo(bx + x + 7.5, top + y + 19, bx + x + 16, top + y + 15); g.stroke();
        for (let k = 0; k < 4; k++){ const on = ((t * 3 | 0) + k + x) % 3; g.fillStyle = on ? ['#ff4a3a', '#ffd34d', '#5fd8ff', '#ff7ad0'][k] : '#556'; g.fillRect(bx + x + 1 + k * 4, top + y + 16 + (k === 1 || k === 2 ? 1.5 : 0), 1.6, 1.6); } }
      for (const [x, y] of [[76, 46], [8, 80]]){ const a = .75 - fase(t, .5, 4) * .35; g.fillStyle = `rgba(255,206,110,${a})`; g.fillRect(bx + x + 1, top + y + 1, 13, 13); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(bx + x + 7, top + y + 1, 1, 13); }
      g.strokeStyle = '#2a7a3a'; g.lineWidth = 2.4; g.beginPath(); g.arc(bx + 68, yb - 40, 4, 0, 7); g.stroke(); g.fillStyle = '#e8303a'; g.fillRect(bx + 67, yb - 37, 2.4, 2.4); }
    /* a farola da rúa apágase cando acaba de clarear */
    h.farola(W * .94, yb - 8, 62, t < 1.4);
    /* raios de sol baixos de decembro, que aínda case non saíu */
    { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++){ const a = .05 + .03 * Math.sin(t * .8 + i * 1.7); g.fillStyle = h.lgr(W, 0, W * .2, H * .7, [[0, `rgba(255,200,140,${a})`], [1, 'rgba(255,200,140,0)']]); g.beginPath(); g.moveTo(W + 10, H * .05 + i * 26); g.lineTo(W + 10, H * .05 + i * 26 + 10); g.lineTo(-20, H * .35 + i * 60 + 30); g.lineTo(-20, H * .35 + i * 60); g.fill(); } g.restore(); }
    /* Iris acena desde o balcón do segundo */
    g.save(); g.beginPath(); g.rect(bx + 40, yb - 10 - bh + 46, 15, 15); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(NPR.cara('iris', 'risa', Math.floor(t * 3) % 4), bx + 40.5, yb - 10 - bh + 47 + Math.sin(t * 4) * .5, 14, 12); g.restore();
    g.fillStyle = '#f7d4b6'; const ma = Math.sin(t * 7) * 3; g.beginPath(); g.ellipse(bx + 58 + ma * .3, yb - 10 - bh + 50 + Math.abs(ma) * .2, 1.8, 2.2, 0, 0, 7); g.fill();
    h.chan('rua', yb - 10); h.reloxo(W * .78, yb - 98, 7, 8, 28 + Math.floor(fase(t, 0, 2) * 2));
    const car = lerp(W * .8, W + 90, eio(fase(t, 3.8, 5.3)));
    /* camiñan ata o coche e soben polo lado da beirarrúa (quedan tapados por el) */
    if (t < 3.4){ const ent = fase(t, 3, 3.4), al = 1 - ent; h.anda('leo', W * .3, W * .7, yb - 9 - ent * 4, 54, .5, 3, {alfa: al}); const fx2 = h.anda('alfonso', W * .38, W * .84, yb - 9 - ent * 4, 58, .3, 3, {alfa: al});
      h.pj('atenea', fx2 + 5, yb - 30 - Math.abs(Math.sin(t * 8)) * .8 - ent * 4, 28, {expr: 'risa', alfa: al});   /* Atenea en brazos de papá */
      if (fase(t, .3, 3) < 1){ g.strokeStyle = 'rgba(247,212,182,.9)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(lerp(W * .3, W * .7, fase(t, .5, 3)) + 4, yb - 32); g.lineTo(fx2 - 5, yb - 34); g.stroke(); }
      /* fai frío: bafo no aire */
      for (let k = 0; k < 3; k++){ const ph = (t * .9 + k / 3) % 1; g.fillStyle = `rgba(255,255,255,${.4 * (1 - ph) * al})`; g.beginPath(); g.arc(fx2 + 9 + ph * 10, yb - 52 - ph * 8, 1.5 + ph * 3, 0, 7); g.fill(); } }   /* Leo vai da man */
    h.coche(car, yb + 6, 74, '#6a8aa8', {rodas: car * .25});
    { const ab = fase(t, 2.4, 2.7) * (1 - fase(t, 3.5, 3.75)); if (ab > 0){ const dx = car - 74 * .28, dy = yb + 6 - 74 * .4 + 2; g.fillStyle = '#2a3440'; g.fillRect(dx, dy, 74 * .25, 74 * .3); g.fillStyle = h.lgr(0, dy, 0, dy + 22, [[0, '#8aa8c8'], [1, '#4a6a88']]); g.fillRect(dx - 74 * .22 * ab, dy, 74 * .22 * ab, 74 * .3); } }   /* porta de atrás aberta */
    h.globo('Iris, marchamos! Son as 8:30!', W * .42, yb - 128, '#fff', fase(t, .6, .9) * (1 - fase(t, 3.6, 3.9)));
    /* cameo: o bisavó Guillermo chega tarde… para levar os peques, coma sempre */
    if (t > 3.3){ const bxv = h.anda('bisavo', -24, W * .3, yb - 9, 57, 3.3, 4.5); h.globo('Xa os levaba eu, home!', bxv + 4, yb - 76, '#fff', fase(t, 4.3, 4.6)); }
    return ['Ás 8:30 en punto!', 'Ao cole e á gardería', 'rgba(255,224,180,.10)', [W * .5, yb - 40]]; },
  3: h => { const {g, W, H, t} = h, yb = H * .82;   /* Atenea gatea ata o xardín levando o peluche e arrastrando a bolsa da merenda; senta e merenda */
    h.ceo('dia', yb - 50);
    /* tarde de decembro: o sol xa vai baixo e tinxe o ceo de dourado */
    g.fillStyle = h.lgr(0, 0, 0, yb - 40, [[0, 'rgba(255,190,120,0)'], [.6, 'rgba(255,190,120,.18)'], [1, 'rgba(255,160,100,.32)']]); g.fillRect(0, 0, W, yb - 40);
    h.montes(yb - 50, [['#b8b8c8', 18, 4], ['#8aa880', 10, 1]]);
    h.fachada(-6, yb - 30, W * .42, 84, {cor: '#fff2d8', tellado: '#e8584a', fiestras: [[8, 14, 18, 16, 'contras'], [44, 14, 18, 16, 'contras']], contras: '#5ab0ff', porta: [30, 16, 30, '#ff8ab0'], rotulo: [10, -20, 58, 'GARDERÍA', '#e8584a']});
    /* debuxos dos nenos nas fiestras */
    for (const [dx, c] of [[12, '#ffd23a'], [48, '#ff8ab0']]){ g.fillStyle = c; g.beginPath(); g.arc(-6 + dx + 4, yb - 30 - 84 + 20, 2.4, 0, 7); g.fill(); }
    /* Nadal na gardería: grilanda de luces no beirado, coroa na porta e estreliñas de papel nas fiestras */
    { const y0 = yb - 116; for (let x = -4, i = 0; x < W * .42 - 8; x += 7, i++){ const y = y0 + Math.abs(Math.sin(x / 14)) * 3, on = ((t * 3 | 0) + i) % 3; g.fillStyle = '#2a7a3a'; g.fillRect(x, y - .6, 7, 1); g.fillStyle = on ? ['#ff4a3a', '#ffd34d', '#5fd8ff', '#ff7ad0'][i % 4] : '#667'; g.beginPath(); g.arc(x + 3.5, y + 1.6, 1.4, 0, 7); g.fill(); if (on){ g.fillStyle = 'rgba(255,240,180,.25)'; g.beginPath(); g.arc(x + 3.5, y + 1.6, 3.2, 0, 7); g.fill(); } }
      g.strokeStyle = '#2a7a3a'; g.lineWidth = 3; g.beginPath(); g.arc(-6 + 30 + 8, yb - 30 - 22, 4.2, 0, 7); g.stroke(); g.fillStyle = '#e8303a'; g.fillRect(-6 + 30 + 6.5, yb - 30 - 18.5, 3, 2.4);
      for (const dx of [12, 48]){ const sx = -6 + dx + 13, sy = yb - 114 + 18 + Math.sin(t * 2 + dx) * .6; g.fillStyle = '#fff6a0'; g.beginPath(); for (let k = 0; k < 10; k++){ const a = k / 10 * 6.283 - Math.PI / 2, r = k % 2 ? 1.3 : 3; g.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } g.fill(); } }
    /* tobogán e varanda de madeira */
    g.fillStyle = '#5ab0ff'; g.beginPath(); g.moveTo(W * .5, yb - 50); g.lineTo(W * .66, yb - 26); g.lineTo(W * .7, yb - 26); g.lineTo(W * .54, yb - 52); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(W * .51, yb - 50); g.lineTo(W * .66, yb - 27.5); g.lineTo(W * .675, yb - 27.5); g.lineTo(W * .525, yb - 51); g.fill();
    g.fillStyle = '#ffd23a'; g.fillRect(W * .46, yb - 56, 3, 30); g.fillRect(W * .52, yb - 56, 3, 30); g.fillStyle = '#ff6a5a'; g.fillRect(W * .45, yb - 58, 12, 3); for (let k = 0; k < 4; k++){ g.fillStyle = '#e8a83a'; g.fillRect(W * .46, yb - 50 + k * 6, 9, 1.4); }
    for (let x = W * .36; x < W; x += 8){ g.fillStyle = h.lgr(x, 0, x + 5, 0, [[0, '#f6d27a'], [1, '#d8a84a']]); g.fillRect(x, yb - 46, 5, 20); g.beginPath(); g.moveTo(x, yb - 46); g.lineTo(x + 2.5, yb - 50); g.lineTo(x + 5, yb - 46); g.fill(); } g.fillStyle = '#c8943a'; g.fillRect(W * .36, yb - 40, W, 2.5);
    h.arbore(W * .86, yb - 26, 1.05, '#3e8a3e');
    /* ristra de luces ao longo da varanda */
    for (let x = W * .36 + 2, i = 0; x < W; x += 8, i++){ const on = ((t * 2.5 | 0) + i) % 3; g.fillStyle = on ? ['#ff4a3a', '#ffd34d', '#5fd8ff', '#7ae08a'][i % 4] : '#776'; g.fillRect(x + 1.5, yb - 45 + (i % 2), 2, 2); }
    h.chan('herba', yb - 26);
    /* areeiro con balde e pa */
    g.fillStyle = '#e8d29a'; g.beginPath(); g.ellipse(W * .8, yb + 6, 22, 5, 0, 0, 7); g.fill(); g.fillStyle = '#ff6a5a'; g.fillRect(W * .76, yb + 1, 5, 5); g.fillStyle = '#5ab0ff'; g.fillRect(W * .84, yb, 1.2, 6); g.fillRect(W * .835, yb + 5, 3, 1.6);
    /* Iris chega pola portiña da varanda para buscala */
    { const ik = fase(t, 3.1, 4.6); if (ik > 0){ const ix = lerp(W + 30, W * .64, eo(ik)), anda = ik < 1;
      g.fillStyle = 'rgba(60,40,20,.18)'; g.beginPath(); g.ellipse(ix - 16, yb + 1, 22, 3, 0, 0, 7); g.fill();
      if (anda) h.camina('iris', ix, yb, 50, -1); else h.pj('iris', ix, yb, 50, {expr: 'risa', pose: 'victoria'});
      h.globo('Ai, miña nena! Que ben!', ix, yb - 72, '#fff', fase(t, 4.4, 4.7)); } }
    const ax = lerp(-24, W * .4, eo(fase(t, 0, 2.2))), andando = t < 2.2, bote = andando ? Math.abs(Math.sin(t * 10)) * 2 : t > 3.2 ? Math.abs(Math.sin(t * 5)) * 3 : 0;
    /* bolsa da merenda: vai arrastrada pola asa detrás dela e, ao chegar, queda no chan e ábrese */
    const mx = andando ? ax - 15 : W * .4 - 15, my = yb - .5;
    g.strokeStyle = '#c8302a'; g.lineWidth = .8; if (andando){ g.beginPath(); g.moveTo(ax - 7, yb - 14); g.quadraticCurveTo(ax - 12, yb - 6, mx + 3, my - 9); g.stroke(); }
    h.rr(mx - 6, my - 10, 12, 10, 2, h.lgr(0, my - 10, 0, my, [[0, '#ff6a5a'], [1, '#c8302a']]), '#7a1a14', .6); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(mx, my - 5, 2, 0, 7); g.fill(); g.strokeStyle = '#7a1a14'; g.beginPath(); g.arc(mx, my - 10, 3, Math.PI, 0); g.stroke();
    if (t > 3){ const gk = fase(t, 3, 3.4); g.fillStyle = '#d8a050'; g.beginPath(); g.arc(mx + 1, my - 12 - gk * 8, 3, 0, 7); g.fill(); g.fillStyle = '#8a5a2a'; for (const [dx, dy] of [[-1, -1], [1, 0], [0, 1]]){ g.fillRect(mx + 1 + dx, my - 12 - gk * 8 + dy, .9, .9); } if (gk >= 1) h.brillo(mx + 1, my - 20, 8, .8); }
    /* o peluche: na man dela mentres gatea; ao chegar, séntao ao seu carón */
    const pk = fase(t, 2.25, 2.7), px = lerp(ax + 9, W * .4 + 18, eio(pk)), py = lerp(yb - 10, yb, eio(pk)) - Math.sin(pk * Math.PI) * 8;
    g.fillStyle = 'rgba(60,40,20,.2)'; g.beginPath(); g.ellipse(ax - 12, yb + 1, 18, 2.6, 0, 0, 7); g.fill();   /* sombra longa do sol da tarde */
    h.pj('atenea', ax, yb, 64, {expr: 'risa', fr: Math.floor(t * (andando ? 8 : 4)) % 4, pose: t > 3.2 ? 'victoria' : null, salto: bote});
    h.osinho(px, py, andando ? .75 : .85);
    /* follas secas de decembro que levan o vento */
    for (let k = 0; k < 7; k++){ const ph = (t * (.16 + k * .02) + k * .14) % 1, lx = W * (1.05 - ph * 1.2) + Math.sin(t * 2 + k) * 10, ly = yb - 90 + ph * 96 + Math.sin(t * 3 + k * 2) * 6, ro = t * (2 + k % 3) + k;
      g.save(); g.translate(lx, ly); g.rotate(ro); g.scale(1, Math.abs(Math.sin(ro)) * .8 + .2); g.fillStyle = ['#d8843a', '#c8602a', '#e8b84a', '#a8502a'][k % 4]; g.beginPath(); g.ellipse(0, 0, 3, 1.6, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(80,40,10,.5)'; g.fillRect(-3, -.2, 6, .4); g.restore(); }
    h.globo('Agugú! Xardín!', W * .4, yb - 68, '#fff', fase(t, 2.6, 2.9) * (1 - fase(t, 4.1, 4.3)));
    return ['Atenea xa está no xardín!', 'Co peluche e a merenda', 'rgba(255,240,200,.08)', [W * .42, yb - 30]]; },
  4: h => { const {g, W, H, t} = h, yb = H * .8;   /* Guillermo leva os últimos sacos de xeo da furgoneta ao arcón do bar do peirao */
    h.ceo('tarde', yb - 70); h.montes(yb - 70, [['#9ab4c8', 20, 6], ['#6a9070', 12, 2]]); h.mar(yb - 70, yb - 34);
    /* tarde de inverno sobre a ría: o sol baixa, tinxe o ceo e deixa un camiño de escintilas na auga */
    g.fillStyle = h.lgr(0, 0, 0, yb - 70, [[0, 'rgba(255,170,120,0)'], [.6, 'rgba(255,170,120,.08)'], [1, 'rgba(255,140,90,.25)']]); g.fillRect(0, 0, W, yb - 70);
    { const sx = W * .22;
      for (let k = 0; k < 14; k++){ const y = yb - 68 + k * 2.4, w = 6 + k * 1.6 + Math.sin(t * 3 + k) * 3; g.fillStyle = `rgba(255,220,150,${.6 - k * .035})`; g.fillRect(sx - w / 2 + Math.sin(t * 2 + k * 1.3) * 2, y, w, .9); } }
    /* unha dorna que abanea */
    { const dx = W * .5 + Math.sin(t * .4) * 6, dy = yb - 46 + Math.sin(t * 1.6) * .8; g.save(); g.translate(dx, dy); g.rotate(Math.sin(t * 1.6) * .05); g.fillStyle = '#c8402a'; g.beginPath(); g.moveTo(-10, -2); g.lineTo(10, -2); g.lineTo(7, 2); g.lineTo(-7, 2); g.fill(); g.fillStyle = '#f4efe4'; g.fillRect(-10, -3, 20, 1.2); g.strokeStyle = '#4a3020'; g.lineWidth = .7; g.beginPath(); g.moveTo(0, -3); g.lineTo(0, -16); g.stroke(); g.fillStyle = '#f0e0c0'; g.beginPath(); g.moveTo(.5, -15); g.lineTo(7, -5); g.lineTo(.5, -5); g.fill(); g.restore(); }
    for (let k = 0; k < 3; k++){ const bx = W * (.06 + k * .2) + Math.sin(t + k) * 1.5, by = yb - 56 + k % 2 * 6; g.fillStyle = '#5a4030'; g.fillRect(bx, by, 26, 2); for (let x = bx + 2; x < bx + 26; x += 5) g.fillRect(x, by + 2, .8, 6); }   /* bateas */
    for (let k = 0; k < 3; k++){ const gx = (t * 18 + k * 70) % (W + 40) - 20, gy = yb - 110 + Math.sin(t * 3 + k) * 6; g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.beginPath(); g.moveTo(gx - 5, gy); g.quadraticCurveTo(gx - 2.5, gy - 3 + Math.sin(t * 9 + k) * 1.5, gx, gy); g.quadraticCurveTo(gx + 2.5, gy - 3 + Math.sin(t * 9 + k) * 1.5, gx + 5, gy); g.stroke(); }
    /* o bar do peirao (inventado), coa súa terraza */
    const bx0 = W * .6; h.fachada(bx0, yb - 34, W * .44, 62, {cor: '#f4efe4', tellado: '#2e6a9a', fiestras: [[46, 16, 18, 14]], porta: [10, 18, 30, '#2e6a9a'], rotulo: [4, 4, 62, 'BAR O PEIRAO', '#2e6a9a']});
    h.chan('lousa', yb - 34);
    /* Nadal no bar: grilanda de luces no beirado, coroa na porta e a fiestra acesa */
    { const top = yb - 96; g.fillStyle = 'rgba(255,200,110,.38)'; g.fillRect(bx0 + 47, top + 17, 16, 12);
      for (let x = bx0 + 2, i = 0; x < W; x += 6, i++){ const y = top + 2 + Math.abs(Math.sin((x - bx0) / 12)) * 3, on = ((t * 3 | 0) + i) % 3; g.fillStyle = on ? ['#ff4a3a', '#ffd34d', '#5fd8ff', '#7ae08a'][i % 4] : '#667'; g.beginPath(); g.arc(x, y, 1.3, 0, 7); g.fill(); if (on){ g.fillStyle = 'rgba(255,240,180,.28)'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } }
      g.strokeStyle = '#2a7a3a'; g.lineWidth = 2.6; g.beginPath(); g.arc(bx0 + 19, yb - 58, 3.8, 0, 7); g.stroke(); g.fillStyle = '#e8303a'; g.fillRect(bx0 + 17.8, yb - 55, 2.6, 2.2);
      /* farol do peirao con luces */
      g.fillStyle = '#3a3a42'; g.fillRect(W * .5, yb - 74, 1.6, 40); g.fillStyle = '#ffe6a0'; g.fillRect(W * .5 - 1.5, yb - 78, 4.6, 4); g.fillStyle = 'rgba(255,220,140,.25)'; g.beginPath(); g.arc(W * .5 + .8, yb - 76, 8, 0, 7); g.fill(); }
    g.fillStyle = '#3a3a42'; g.fillRect(W * .06 - 3, yb - 42, 6, 8); g.beginPath(); g.arc(W * .06, yb - 42, 3, Math.PI, 0); g.fill();   /* noray */
    /* gaivota pousada no noray, que mira arredor */
    { const gx = W * .06, gy = yb - 45, l = Math.sin(t * .9) > 0 ? 1 : -1; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(gx, gy - 3, 4, 2.6, 0, 0, 7); g.fill(); g.beginPath(); g.arc(gx + 3 * l, gy - 6, 1.8, 0, 7); g.fill(); g.fillStyle = '#9aa4b0'; g.beginPath(); g.ellipse(gx - l, gy - 3.5, 3, 1.4, 0, 0, 7); g.fill(); g.fillStyle = '#ffb030'; g.fillRect(gx + 4.5 * l - (l < 0 ? 1.6 : 0), gy - 6.2, 1.6, .8); g.fillStyle = '#ffb030'; g.fillRect(gx - 1, gy - .6, .6, 1.4); g.fillRect(gx + 1, gy - .6, .6, 1.4); }
    /* arcón do xeo á porta do bar: tampa aberta mentres Guillermo descarga */
    const ax2 = W * .84, aw = 30, ah = 16, abre = fase(t, 1.8, 2.1) * (1 - fase(t, 4, 4.4)), dentro = Math.min(3, Math.floor(fase(t, 1.9, 3.75) * 3 + (t >= 3.75 ? 1 : 0)));
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(ax2, yb, aw * .6, 2.4, 0, 0, 7); g.fill();
    { const la = Math.sin(abre * 1.3); if (la > .05) h.rr(ax2 - aw / 2, yb - ah - 11 * la, aw, 11 * la + 1, 1, h.lgr(0, yb - ah - 11, 0, yb - ah, [[0, '#dfe6ee'], [1, '#b8c4d0']]), '#5a6a7a', .6); }   /* tampa levantada, por detrás */
    h.rr(ax2 - aw / 2, yb - ah, aw, ah, 2, h.lgr(0, yb - ah, 0, yb, [[0, '#ffffff'], [1, '#c8d4e0']]), '#5a6a7a', .7); g.fillStyle = '#1e5ab8'; g.font = 'bold 5px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('XEO', ax2, yb - ah / 2 + 1); g.fillStyle = '#9ad0ff'; g.fillRect(ax2 - aw / 2 + 2, yb - ah + 2, 4, 2);
    if (Math.sin(abre * 1.3) > .05) for (let k = 0; k < dentro; k++) h.saco(ax2 - 8 + k * 8, yb - ah - 1 - (k % 2), .55);
    if (Math.sin(abre * 1.3) <= .05) h.rr(ax2 - aw / 2 - 1, yb - ah - 2.5, aw + 2, 3.5, 1, '#e8eef4', '#5a6a7a', .6);   /* tampa pechada */
    if (dentro && t > 2) { g.fillStyle = 'rgba(200,235,255,.5)'; for (let k = 0; k < 3; k++){ const ph = (t * .8 + k / 3) % 1; g.globalAlpha = (1 - ph) * .7; g.beginPath(); g.arc(ax2 - 6 + k * 6, yb - ah - 2 - ph * 10, 1.6 + ph * 2, 0, 7); g.fill(); } g.globalAlpha = 1; }   /* frío que sae */
    /* a furgoneta chega e abre a porta lateral: dentro quedan os sacos que faltan */
    const fx = lerp(-80, W * .28, eo(fase(t, 0, 1.7))); h.furgo(fx, yb, 88, '#b0b4bc', {rotulo: 'XEOS'});
    if (t > 1.7){ const dx = fx - 88 * .08, dw = 88 * .22, dh = 88 * .32; g.fillStyle = '#2a2a30'; g.fillRect(dx, yb - 88 * .1 - dh, dw, dh); for (let k = 0; k < 3 - dentro; k++) h.saco(dx + 6 + (k % 2) * 8, yb - 88 * .1 - 6 - Math.floor(k / 2) * 9, .6); g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = .6; g.strokeRect(dx, yb - 88 * .1 - dh, dw, dh); }
    /* o xeo pinga: charquiño baixo a porta da furgoneta, con brillo */
    if (t > 1.7){ const pw = 6 + fase(t, 1.7, 5) * 8; g.fillStyle = 'rgba(160,210,240,.5)'; g.beginPath(); g.ellipse(fx - 88 * .08 + 88 * .11, yb + 1.5, pw, 1.6, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(fx - 88 * .08 + 88 * .11 - pw * .4, yb + 1, 2, .6);
      const ph = (t * 1.4) % 1; g.fillStyle = 'rgba(160,210,240,.8)'; g.fillRect(fx - 88 * .08 + 88 * .11, yb - 88 * .1 + ph * (88 * .1), .8, 1.4); }
    /* Guillermo: tres viaxes da furgoneta ao arcón, co saco en brazos */
    const xv = fx + 6, xa = ax2 - aw / 2 - 8; let gx = xv, dir = 1, leva = false, quieto = true;
    if (t > 1.8 && t < 3.75){ const k = (t - 1.9) / .62, i = Math.floor(k), p = k - i; if (t < 1.9){ gx = xv; } else if (p < .5){ gx = lerp(xv, xa, p / .5); dir = 1; leva = true; quieto = false; } else if (i < 2){ gx = lerp(xa, xv, (p - .5) / .5); dir = -1; quieto = false; } else { gx = xa; leva = true; } }
    if (t >= 3.75) gx = xa;
    if (t > 1.8){ if (quieto) h.pj('guillermo', gx, yb, 58, {pose: t > 3.9 ? 'victoria' : null, expr: t > 3.9 ? 'risa' : null}); else h.camina('guillermo', gx, yb, 58, dir);
      if (leva) h.saco(gx + dir * 7, yb - 28, .8); }
    if (t > 3.8) h.brillo(ax2, yb - ah - 6, 14, .9);
    /* escintilas de xeo arredor do saco que leva */
    if (leva) for (let k = 0; k < 3; k++){ const a = t * 6 + k * 2.1; g.fillStyle = `rgba(220,245,255,${.5 + .5 * Math.sin(t * 9 + k)})`; g.fillRect(gx + dir * 7 + Math.cos(a) * 7, yb - 30 + Math.sin(a) * 5, 1.2, 1.2); }
    h.globo('Todo repartido! E agora… á cea!', W * .6, yb - 72, '#fff', fase(t, 3.9, 4.2));
    return ['Todo o xeo repartido!', 'Chegará a tempo á cea?', 'rgba(190,220,255,.08)', [W * .62, yb - 30]]; },
  5: h => { const {g, W, H, t} = h, yb = H * .8;   /* Aurita, Moncha e Patrucha chegan coas centolas á casa de Aurita, en Orégano (Castrelo) */
    h.ceo('dia', yb - 60); h.montes(yb - 60, [['#9ab8c8', 30, 3], ['#5e9a5a', 18, 1]]);
    /* viñas en parra ao fondo */
    for (let x = W * .62; x < W + 10; x += 22){ g.fillStyle = '#a8a294'; g.fillRect(x, yb - 52, 2.4, 42); }
    g.strokeStyle = '#6a6a70'; g.lineWidth = .5; g.beginPath(); g.moveTo(W * .6, yb - 52); g.lineTo(W, yb - 52); g.stroke();
    for (let x = W * .6; x < W; x += 3){ g.fillStyle = ['#5a9a3a', '#4a8a30', '#6aaa44'][(x / 3 | 0) % 3]; g.beginPath(); g.arc(x, yb - 52 + Math.sin(x) * 1.5, 3.2, 0, 7); g.fill(); }
    /* casa de pedra de Aurita */
    h.fachada(-4, yb - 10, W * .64, 98, {cor: '#cfc6b2', tellado: '#a8452e', pedra: 1, fiestras: [[10, 14, 16, 15, 'contras'], [52, 14, 16, 15, 'balcon'], [10, 52, 15, 15, 'contras']], porta: [62, 24, 34, '#6a3a22'], contras: '#5a3a22'});
    h.placa(W * .64 - 62, yb - 84, 'RÚA', 'ORÉGANO');
    g.fillStyle = '#c84a6a'; for (let k = 0; k < 7; k++){ g.beginPath(); g.arc(14 + k * 3.4, yb - 10 - 98 + 30 + Math.sin(k) * 1.2, 1.6, 0, 7); g.fill(); }   /* xeranios no balcón */
    /* fume da cheminea: alguén xa puxo a pota ao lume */
    for (let k = 0; k < 5; k++){ const ph = (t * .35 + k / 5) % 1; g.fillStyle = `rgba(235,235,240,${.55 * (1 - ph)})`; g.beginPath(); g.arc(W * .5 + 4 + ph * 14 + Math.sin(t + k) * 2, yb - 118 - ph * 34, 3 + ph * 7, 0, 7); g.fill(); }
    g.fillStyle = '#8a7a68'; g.fillRect(W * .5, yb - 122, 8, 14); g.fillStyle = '#6a5a4a'; g.fillRect(W * .5 - 1, yb - 123, 10, 2.4);
    /* Nadal na casa: coroa na porta e luces no balcón */
    g.strokeStyle = '#2a7a3a'; g.lineWidth = 3; g.beginPath(); g.arc(-4 + 62 + 12, yb - 34, 4.4, 0, 7); g.stroke(); g.fillStyle = '#e8303a'; g.fillRect(-4 + 62 + 10.6, yb - 30.5, 2.8, 2.4);
    for (let k = 0; k < 9; k++){ const on = ((t * 3 | 0) + k) % 3, x = -4 + 48 + k * 3.2, y = yb - 108 + 31 + Math.sin(k * .8) * 1; g.fillStyle = on ? ['#ff4a3a', '#ffd34d', '#5fd8ff'][k % 3] : '#667'; g.beginPath(); g.arc(x, y, 1.1, 0, 7); g.fill(); }
    /* hórreo de pedra detrás do muro, coa cruz e o pináculo */
    { const hx = W * .8, hb = yb - 22, hw = 44, hh = 20, py = hb - 12; g.fillStyle = '#a8a294'; for (const dx of [-16, 0, 16]){ g.fillRect(hx + dx - 2, py, 4, 12); g.fillStyle = '#c8c2b4'; g.fillRect(hx + dx - 4, py - 1.6, 8, 2); g.fillStyle = '#a8a294'; }
      g.fillStyle = '#d8d2c2'; g.fillRect(hx - hw / 2, py - 2.5, hw, 2.5); g.fillStyle = h.lgr(hx - hw / 2, 0, hx + hw / 2, 0, [[0, '#c8c0ae'], [1, '#a8a090']]); g.fillRect(hx - hw / 2 + 1, py - 2.5 - hh, hw - 2, hh);
      g.fillStyle = 'rgba(60,50,40,.55)'; for (let x = hx - hw / 2 + 5; x < hx + hw / 2 - 3; x += 4) g.fillRect(x, py - hh, 1.4, hh - 5);
      g.fillStyle = '#9a4a32'; g.beginPath(); g.moveTo(hx - hw / 2 - 3, py - 2.5 - hh); g.lineTo(hx, py - 2.5 - hh - 9); g.lineTo(hx + hw / 2 + 3, py - 2.5 - hh); g.closePath(); g.fill(); g.fillStyle = '#7a3a28'; g.fillRect(hx - hw / 2 - 3, py - 3.5 - hh, hw + 6, 1.4);
      g.fillStyle = '#c8c2b4'; g.fillRect(hx - hw / 2 - 1, py - hh - 15, 2, 7); g.fillRect(hx - hw / 2 - 3, py - hh - 13, 6, 1.6); g.fillRect(hx + hw / 2 - 1, py - hh - 16, 2.4, 8); g.beginPath(); g.arc(hx + hw / 2 + .2, py - hh - 16.5, 1.6, 0, 7); g.fill(); }
    /* ao final pasa a patrulla pola estrada de atrás… e non as ve */
    { const pk = fase(t, 1.5, 3.7); if (pk > 0 && pk < 1){ g.save(); g.beginPath(); g.rect(W * .63, 0, W, H); g.clip(); const px = lerp(W + 40, W * .55, pk); h.coche(px, yb - 15, 46, '#f4f4f0', {rodas: px * .3, flip: true});
        g.fillStyle = '#1e5ab8'; g.fillRect(px - 12, yb - 26, 24, 2.4); const on = (t * 8 | 0) % 2; g.fillStyle = on ? '#3a7aff' : '#ff3a3a'; g.fillRect(px - 4, yb - 36, 8, 2.6); g.fillStyle = on ? 'rgba(58,122,255,.3)' : 'rgba(255,58,58,.3)'; g.beginPath(); g.arc(px, yb - 35, 8, 0, 7); g.fill(); g.restore(); } }
    g.fillStyle = '#7a7468'; g.fillRect(W * .6, yb - 22, W * .45, 12); g.strokeStyle = 'rgba(30,26,20,.5)'; g.lineWidth = .5; for (let x = W * .6; x < W; x += 8){ g.beginPath(); g.moveTo(x, yb - 22); g.lineTo(x, yb - 16); g.stroke(); }
    h.chan('lousa', yb - 10);
    /* gato pousado no muro, que move o rabo e mira cando pasa a patrulla */
    { const cx2 = W * .6, cy2 = yb - 22, mira = t > 1.8 && t < 3.6 ? 1 : 0; g.fillStyle = '#3a3036'; g.beginPath(); g.ellipse(cx2, cy2 - 3.5, 4, 3.5, 0, 0, 7); g.fill(); g.beginPath(); g.arc(cx2 - 3 + mira * 1.5, cy2 - 8, 2.6, 0, 7); g.fill();
      g.beginPath(); g.moveTo(cx2 - 5 + mira * 1.5, cy2 - 10); g.lineTo(cx2 - 4.4 + mira * 1.5, cy2 - 12.5); g.lineTo(cx2 - 3.2 + mira * 1.5, cy2 - 10.3); g.fill(); g.beginPath(); g.moveTo(cx2 - 2.6 + mira * 1.5, cy2 - 10.3); g.lineTo(cx2 - 1.6 + mira * 1.5, cy2 - 12.5); g.lineTo(cx2 - 1 + mira * 1.5, cy2 - 10); g.fill();
      g.fillStyle = '#c8e85a'; g.fillRect(cx2 - 4 + mira * 2, cy2 - 8.6, .8, .8); g.fillRect(cx2 - 2.4 + mira * 2, cy2 - 8.6, .8, .8);
      g.strokeStyle = '#3a3036'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx2 + 3.5, cy2 - 1.5); g.quadraticCurveTo(cx2 + 7, cy2 + 2 + Math.sin(t * 3) * 2, cx2 + 6 + Math.sin(t * 3) * 2, cy2 + 6); g.stroke(); }
    const cx = lerp(-80, W * .22, eo(fase(t, 0, 1.7))), sx = W * .22 + 8, vel = 105, sai = (id, x1, t0, o) => t > t0 ? h.anda(id, sx, x1, yb - 9, 56, t0, t0 + (x1 - sx) / vel, o) : null;
    sai('patrucha', W * .88, 1.8); const auX = sai('aurita', W * .68, 2.15, {pose: t > 3.2 ? 'victoria' : null, expr: t > 3.2 ? 'risa' : null}); sai('moncha', W * .48, 2.5);
    h.coche(cx, yb + 6, 78, '#1c1e24', {rodas: cx * .25});
    if (auX !== null){ const lev = fase(t, 3.2, 3.5), bx = lerp(auX + 6, W * .68, lev), by = lerp(yb - 36, yb - 72 - Math.sin(t * 6) * 2, eio(lev));   /* nas mans; ao chegar, érguea */ h.rr(bx - 15, by - 2, 30, 11, 1.5, h.lgr(0, by, 0, by + 11, [[0, '#e0bc88'], [1, '#a8804a']]), '#5a3a1a', .6);
      g.strokeStyle = 'rgba(90,58,26,.5)'; g.lineWidth = .4; for (let x = bx - 12; x < bx + 15; x += 5){ g.beginPath(); g.moveTo(x, by - 2); g.lineTo(x, by + 9); g.stroke(); }
      for (let k = 0; k < 3; k++){ const x = bx - 9 + k * 9, y = by - 3; g.fillStyle = h.rgr(x - 1, y - 1, .5, 5, [[0, '#ff7a5a'], [1, '#b02a1a']]); g.beginPath(); g.ellipse(x, y, 4.6, 3.2, 0, 0, 7); g.fill();
        g.fillStyle = '#ff9a7a'; for (let p = 0; p < 4; p++) g.fillRect(x - 2.5 + p * 1.6, y - 2, .7, .7); g.strokeStyle = '#c8301a'; g.lineWidth = .9; for (const s of [-1, 1]){ g.beginPath(); g.moveTo(x + s * 3.5, y - .5); g.quadraticCurveTo(x + s * 6, y - 3, x + s * 5, y - 5); g.stroke(); } }
      g.strokeStyle = '#a8482a'; g.lineWidth = .8; for (const k of [0, 1]){ const ab = Math.sin(t * 3 + k) * 2; g.beginPath(); g.moveTo(bx + 10 + k * 2, by - 3); g.quadraticCurveTo(bx + 16 + k * 3, by - 16, bx + 24 + k * 4 + ab, by - 20 + k * 3); g.stroke(); }   /* as antenas da lagosta, asomando */
      if (lev >= 1) h.brillo(bx, by - 6, 13, .9); }
    h.globo('Shhh! A patrulla!', W * .5, yb - 80, '#fff', fase(t, 2.1, 2.4) * (1 - fase(t, 3.1, 3.3)));
    h.globo('Centolas… e lagosta!', W * .68, yb - 86, '#fff', fase(t, 3.4, 3.7));
    return ['Centolas na casa!', 'De volta en Castrelo, en Orégano', 'rgba(255,230,190,.06)', [W * .62, yb - 40]]; },
  6: h => { const {g, W, H, t} = h, yb = H * .8;   /* Sofía fai a maleta: a roupa sae do armario, o peluche da cama e o libro do andel; senta enriba para pechala e chega Isidro */
    g.fillStyle = h.lgr(0, 0, W, yb, [[0, '#f4eee4'], [1, '#e2d8c8']]); g.fillRect(0, 0, W, yb);   /* parede pintada, lisa */
    g.fillStyle = h.rgr(W * .4, H * .2, 4, W * .8, [[0, 'rgba(255,250,230,.45)'], [1, 'rgba(255,250,230,0)']]); g.fillRect(0, 0, W, yb);
    g.fillStyle = '#ffffff'; g.fillRect(0, yb - 16, W, 6); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, yb - 10, W, 1);
    /* fiestra con cortinas */
    const fx0 = W * .3; h.rr(fx0, H * .1, W * .26, H * .2, 2, '#ffffff', 'rgba(0,0,0,.15)'); g.fillStyle = h.lgr(0, H * .11, 0, H * .29, [[0, '#7ab8f0'], [1, '#d8ecff']]); g.fillRect(fx0 + 2, H * .11, W * .26 - 4, H * .18); g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(fx0 + W * .13, H * .11); g.lineTo(fx0 + W * .13, H * .29); g.stroke();
    g.fillStyle = '#ff9ac8'; for (const cx of [fx0 - 5, fx0 + W * .26 - 1]){ g.beginPath(); g.moveTo(cx, H * .09); g.lineTo(cx + 6, H * .09); g.quadraticCurveTo(cx + 3 + Math.sin(t) * .6, H * .2, cx + 6, H * .32); g.lineTo(cx, H * .32); g.fill(); }
    g.fillStyle = '#d8c8b0'; g.fillRect(fx0 - 7, H * .085, W * .26 + 14, 2);
    /* coma no xogo: grilanda de luces no teito, o farolillo azul coas chaves e a tarxeta de Nadal no andel */
    { g.strokeStyle = '#2a6a3a'; g.lineWidth = 1; g.beginPath(); for (let x = 0; x <= W; x += 3) g.lineTo(x, H * .03 + Math.abs(Math.sin(x / 22)) * 6); g.stroke();
      for (let x = 10, i = 0; x < W; x += 18, i++){ const y = H * .03 + Math.abs(Math.sin(x / 22)) * 6 + 2, on = ((t * 2.5 | 0) + i) % 3; g.fillStyle = on ? ['#ff4a3a', '#ffd34d', '#5fd8ff', '#ff7ad0', '#7ae08a'][i % 5] : '#888'; g.beginPath(); g.ellipse(x, y, 1.6, 2.2, 0, 0, 7); g.fill(); if (on){ g.fillStyle = 'rgba(255,240,190,.3)'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } }
      const bal = Math.sin(t * .8) * 2, fx = W * .17 + bal, fy = H * .2; g.fillStyle = '#9a9ea8'; g.fillRect(W * .17, 0, 1, fy - 12); g.fillStyle = '#8ad8e8'; g.beginPath(); g.ellipse(fx, fy, 14, 12, 0, 0, 7); g.fill();
      g.strokeStyle = '#6ab8d0'; g.lineWidth = .8; for (const k of [-.6, -.2, .2, .6]){ g.beginPath(); g.ellipse(fx, fy, 14 * Math.abs(k), 12, 0, 0, 7); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(fx - 5, fy - 4, 4, 3, 0, 0, 7); g.fill();
      g.fillStyle = '#e8e8e8'; g.fillRect(fx - 3, fy - 13, 6, 2); g.fillRect(fx - 3, fy + 11, 6, 2); for (const [dx, l] of [[9, 12], [12, 19]]){ const kx = fx + dx + Math.sin(t * 1.3 + l); g.fillStyle = '#9a9ea8'; g.fillRect(fx + dx, fy, .7, l); g.fillStyle = '#e8c060'; g.fillRect(kx - 1.5, fy + l, 3, 3); g.fillRect(kx - .5, fy + l + 3, 1, 3); }
      g.fillStyle = '#ffffff'; g.fillRect(W * .86, H * .2 - 13, 12, 13); g.fillStyle = '#e8f4ff'; g.fillRect(W * .86 + 1, H * .2 - 12, 10, 11); g.fillStyle = '#3a8a4a'; g.beginPath(); g.moveTo(W * .86 + 6, H * .2 - 11); g.lineTo(W * .86 + 9.5, H * .2 - 4); g.lineTo(W * .86 + 2.5, H * .2 - 4); g.fill(); g.fillStyle = '#ffd23a'; g.fillRect(W * .86 + 5.4, H * .2 - 12, 1.4, 1.4); }
    /* armario á esquerda, coa porta aberta */
    const ar = W * .02, aw = W * .22, ah2 = 92; h.rr(ar, yb - 10 - ah2, aw, ah2, 2, h.lgr(ar, 0, ar + aw, 0, [[0, '#e8d4b0'], [1, '#c8ac80']]), '#7a5a34', .7);
    g.fillStyle = '#5a3e24'; g.fillRect(ar + 3, yb - 10 - ah2 + 4, aw - 6, ah2 - 8); for (let k = 0; k < 4; k++){ g.fillStyle = ['#ff6a5a', '#5ab0ff', '#7ad86a', '#ffd23a'][k]; g.fillRect(ar + 6 + k * 8, yb - 10 - ah2 + 10, 6, 22 + (k % 2) * 4); } g.fillStyle = '#8a6a44'; g.fillRect(ar + 4, yb - 10 - ah2 + 9, aw - 8, 1.2);
    g.fillStyle = h.lgr(ar + aw, 0, ar + aw + 12, 0, [[0, '#d8c09a'], [1, '#b89a70']]); g.beginPath(); g.moveTo(ar + aw, yb - 10 - ah2); g.lineTo(ar + aw + 12, yb - 10 - ah2 + 5); g.lineTo(ar + aw + 12, yb - 15); g.lineTo(ar + aw, yb - 10); g.fill();
    /* cama á dereita con almofada e colcha, e andel cos libros enriba */
    const cb = W * .64; g.fillStyle = '#a8743a'; g.fillRect(cb, yb - 44, 4, 34); h.rr(cb, yb - 34, W * .4, 22, 3, '#ffffff', 'rgba(0,0,0,.2)'); g.fillStyle = h.lgr(0, yb - 26, 0, yb - 10, [[0, '#ff9ac8'], [1, '#e86aa0']]); g.fillRect(cb + 4, yb - 26, W * .4, 14); h.rr(cb + 6, yb - 38, 18, 8, 3, '#fff4f8', 'rgba(0,0,0,.15)');
    for (let k = 0; k < 6; k++){ g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(cb + 12 + k * 9, yb - 20, 1.4, 0, 7); g.fill(); }
    g.fillStyle = '#a8743a'; g.fillRect(W * .6, H * .2, W * .36, 3); const LIB = ['#e8584a', '#5ab0ff', '#ffd23a', '#7ad86a', '#b08aff', '#ff8a5a']; LIB.forEach((c, k) => { if (k === 2 && t > .9) return; g.fillStyle = c; g.fillRect(W * .62 + k * 6, H * .2 - 12 - (k % 2) * 2, 5, 12 + (k % 2) * 2); });
    h.chan('madeira', yb - 10);
    /* raio de sol da fiestra no chan, con po flotando */
    { g.save(); g.globalCompositeOperation = 'lighter'; const a = .065 + .02 * Math.sin(t * .7); g.fillStyle = h.lgr(0, H * .3, 0, yb + 6, [[0, `rgba(255,240,200,${a * .5})`], [1, `rgba(255,240,200,${a})`]]); g.beginPath(); g.moveTo(fx0 + 2, H * .29); g.lineTo(fx0 + W * .26 - 2, H * .29); g.lineTo(fx0 + W * .36, yb + 6); g.lineTo(fx0 + W * .06, yb + 6); g.fill();
      for (let i = 0; i < 18; i++){ const ph = (t * (.03 + (i % 5) * .008) + i * .13) % 1, x = fx0 + W * .04 + ((i * 37) % 100) / 100 * W * .26 + ph * W * .06, y = H * .3 + ph * (yb - H * .3), al = Math.sin(ph * Math.PI) * (.4 + .3 * Math.sin(t * 2 + i)); g.fillStyle = `rgba(255,245,210,${al})`; g.fillRect(x, y, 1.2, 1.2); } g.restore(); }
    /* a alfombra do león, coma no cuarto do xogo */
    { const ax = W * .5, ay = yb + 2; for (let a = 0; a < 6.28; a += .14){ g.strokeStyle = (a * 10 | 0) % 2 ? '#3a4a5a' : '#5a6a7a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(ax + Math.cos(a) * 36, ay + Math.sin(a) * 5.4); g.lineTo(ax + Math.cos(a) * (44 + (a * 7 | 0) % 2 * 3), ay + Math.sin(a) * 7); g.stroke(); }
      g.fillStyle = '#f2c14e'; g.beginPath(); g.ellipse(ax, ay, 38, 5.8, 0, 0, 7); g.fill(); g.fillStyle = '#f8d878'; g.beginPath(); g.ellipse(ax - 10, ay + 1.5, 9, 2, 0, 0, 7); g.ellipse(ax + 10, ay + 1.5, 9, 2, 0, 0, 7); g.fill();
      g.fillStyle = '#e8b83a'; g.beginPath(); g.arc(ax - 28, ay - 3, 3.2, 0, 7); g.arc(ax + 28, ay - 3, 3.2, 0, 7); g.fill(); }
    /* a maleta: base e tampa con bisagra atrás (a tampa érguese por detrás e báixase ao pechar) */
    const mx = W * .5, my = yb - 16, mw = 60, pecha = fase(t, 2.45, 2.75), la = 1 - pecha;
    g.fillStyle = 'rgba(30,20,10,.3)'; g.beginPath(); g.ellipse(mx, yb - 1, 34, 3, 0, 0, 7); g.fill();
    if (la > .02){ h.rr(mx - mw / 2, my - 4 - 22 * la, mw, 22 * la + 2, 4, h.lgr(0, my - 26, 0, my, [[0, '#c47ae8'], [1, '#8a3ab0']]), '#3a1a4a', 1); g.fillStyle = '#ffd8ec'; g.fillRect(mx - mw / 2 + 3, my - 2 - 20 * la, mw - 6, 20 * la - 1); }
    /* o que xa está dentro */
    const dentro = [fase(t, .2, .95) >= 1, fase(t, .7, 1.45) >= 1, fase(t, 1.2, 1.95) >= 1];
    if (la > .3){ if (dentro[0]){ g.fillStyle = '#ff6a5a'; g.fillRect(mx - 24, my - 6, 18, 4); g.fillStyle = '#5ab0ff'; g.fillRect(mx - 22, my - 9, 14, 3); } if (dentro[1]) h.osinho(mx + 2, my - 3, .55); if (dentro[2]){ g.fillStyle = '#ffd23a'; g.fillRect(mx + 12, my - 8, 12, 4); } }
    h.rr(mx - mw / 2, my - 4, mw, 20, 4, h.lgr(0, my - 4, 0, my + 16, [[0, '#b46ad8'], [1, '#6a2a8a']]), '#3a1a4a', 1); g.fillStyle = '#e8c060'; g.fillRect(mx - 3, my - 3, 6, 3); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(mx - 26, my + 2); g.lineTo(mx + 26, my + 2); g.stroke();
    for (const s of [-1, 1]){ g.fillStyle = '#3a1a4a'; g.fillRect(mx + s * 20 - 2, my + 15, 4, 2); }
    if (pecha >= 1){ h.rr(mx - mw / 2, my - 7, mw, 4, 2, '#c47ae8', '#3a1a4a', .8); }
    /* as cousas voan cara á maleta desde o seu sitio, cun arco */
    const VOOS = [[ar + aw / 2, yb - 70, .2, .95, 'roupa'], [cb + 30, yb - 34, .7, 1.45, 'peluche'], [W * .62 + 15, H * .2 - 8, 1.2, 1.95, 'libro']];
    VOOS.forEach(([x0, y0, a, b, k], i) => { const kk = fase(t, a, b); if (kk <= 0 || kk >= 1) return; const x = lerp(x0, mx + (i - 1) * 14, eio(kk)), y = lerp(y0, my - 8, kk) - Math.sin(kk * Math.PI) * 30;
      g.save(); g.translate(x, y); g.rotate(kk * 4 * (i % 2 ? 1 : -1));
      if (k === 'peluche'){ g.restore(); h.osinho(x, y + 8, .6); return; }
      if (k === 'libro'){ g.fillStyle = '#ffd23a'; g.fillRect(-5, -7, 10, 14); g.fillStyle = '#ffffff'; g.fillRect(4, -6, 1.5, 12); g.fillStyle = '#c8302a'; g.fillRect(-3, -3, 6, 2); }
      else { g.fillStyle = '#ff6a5a'; g.beginPath(); g.moveTo(-8, -5); g.lineTo(-4, -6); g.lineTo(4, -6); g.lineTo(8, -5); g.lineTo(6, 7); g.lineTo(-6, 7); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(-2, -2, 4, 4); }
      g.restore(); for (let s = 1; s < 4; s++){ g.fillStyle = `rgba(255,240,160,${.35 - s * .08})`; g.beginPath(); g.arc(lerp(x0, mx, eio(kk - s * .04)), lerp(y0, my - 8, kk - s * .04) - Math.sin((kk - s * .04) * Math.PI) * 30, 2, 0, 7); g.fill(); } });
    /* Sofía: dirixe as cousas e despois senta enriba da maleta para pechala */
    const kj = fase(t, 2.2, 2.5), sx = lerp(W * .3, mx, eio(kj)), chao = lerp(yb - 4, my - 6, eio(kj)), arco = Math.sin(kj * Math.PI) * 22, bote = t > 2.9 ? Math.abs(Math.sin((t - 2.9) * 6)) * 6 * Math.max(0, 1 - (t - 2.9) / 2.4) : 0;
    h.pj('sofia', sx, chao, 56, {pose: t < 2 ? 'brazoArriba' : t > 2.9 ? 'victoria' : null, expr: t > 2.6 ? 'risa' : 'nervioso', fr: Math.floor(t * 5) % 4, salto: arco + bote});
    if (t > 3.4) h.anda('isidro', W + 30, W * .78, yb - 4, 58, 3.4, 4.3, {pose: 'saudo', expr: 'risa'});
    h.globo('Maleta feita!', mx, my - 64, '#fff', fase(t, 2.9, 3.2) * (1 - fase(t, 4.1, 4.3)));
    h.globo('Imos, que chega mamá!', W * .7, yb - 84, '#fff', fase(t, 4.3, 4.6));
    return ['Maleta feita a tempo!', 'Roupa, peluche e libro', 'rgba(255,230,200,.05)', [mx, my - 20]]; },
  7: (h, res) => { const {g, W, H, t} = h, yb = H * .82;   /* Iris envía a felicitación co seu móbil (vese en grande nun zoom) mentres os nenos merendan; ás 18:59, xa anoitecendo, coma na fase */
    g.fillStyle = h.lgr(0, 0, 0, yb, [[0, '#f4ead6'], [1, '#e0d2b8']]); g.fillRect(0, 0, W, yb);
    /* azulexos baixos con xunta e brillo */
    for (let y = yb - 40, j = 0; y < yb - 8; y += 8, j++) for (let x = (j % 2) * 5 - 5; x < W; x += 10){ g.fillStyle = '#f8f4ee'; g.fillRect(x, y, 9, 7); g.fillStyle = 'rgba(160,190,210,.25)'; g.fillRect(x, y + 6, 9, 1); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(x + 1, y + 1, 3, 1); }
    g.fillStyle = '#c8b898'; g.fillRect(0, yb - 41, W, 1.6);
    /* fiestra: anoitece sobre os tellados de Cambados, con estrelas e lúa */
    { const fx = W * .04, fy = H * .1, fw = W * .3, fh = H * .24; h.rr(fx, fy, fw, fh, 2, '#ffffff'); g.save(); g.beginPath(); g.rect(fx + 2, fy + 2, fw - 4, fh - 4); g.clip();
      g.fillStyle = h.lgr(0, fy, 0, fy + fh, [[0, '#1c2a5a'], [.55, '#6a4a8a'], [.85, '#e88a7a'], [1, '#f8c88a']]); g.fillRect(fx, fy, fw, fh);
      g.fillStyle = 'rgba(120,110,150,.7)'; for (const [cx, cy, r] of [[.2, .18, 9], [.35, .14, 11], [.7, .2, 10], [.85, .16, 8]]){ g.beginPath(); g.arc(fx + fw * cx + Math.sin(t * .3) * 2, fy + fh * cy, r, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(255,180,160,.35)'; g.fillRect(fx, fy + fh * .3, fw, 2);
      g.fillStyle = '#2a2236'; for (const [x, w, hh] of [[0, .22, .3], [.2, .18, .42], [.36, .26, .26], [.6, .2, .38], [.78, .24, .3]]) g.fillRect(fx + x * fw, fy + fh * (1 - hh), w * fw + 1, fh * hh);
      for (let k = 0; k < 8; k++){ g.fillStyle = (k + (t * .5 | 0)) % 5 ? '#ffd88a' : '#6a5a4a'; g.fillRect(fx + 4 + k * fw * .12, fy + fh * .82 - (k % 3) * 5, 2, 2); }
      /* chove, coma na fase: pingas que caen e regos no cristal */
      g.strokeStyle = 'rgba(200,220,255,.55)'; g.lineWidth = .6; for (let k = 0; k < 22; k++){ const ph = (t * 1.6 + k * .137) % 1, x = fx + ((k * 41) % 100) / 100 * fw, y = fy + ph * fh; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 1, y + 4); g.stroke(); }
      for (let k = 0; k < 6; k++){ const ph = (t * .25 + k * .21) % 1, x = fx + 6 + ((k * 29) % 90) / 100 * fw; g.fillStyle = 'rgba(220,235,255,.6)'; g.beginPath(); g.arc(x, fy + ph * fh, 1.1, 0, 7); g.fill(); g.fillRect(x - .3, fy + ph * fh - 5, .6, 5); }
      g.restore(); g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(fx + fw / 2, fy); g.lineTo(fx + fw / 2, fy + fh); g.stroke();
      g.fillStyle = '#e8303a'; for (const cx of [fx - 4, fx + fw - 1]){ g.beginPath(); g.moveTo(cx, fy - 3); g.lineTo(cx + 5, fy - 3); g.quadraticCurveTo(cx + 2.5 + Math.sin(t) * .6, fy + fh * .5, cx + 5, fy + fh + 3); g.lineTo(cx, fy + fh + 3); g.fill(); } }
    h.luces(W * .02, W * .98, H * .05, .6);
    /* lámpada colgante enriba da mesa, con cono de luz cálida */
    const mx0 = W * .44, mw = W * .34, lx = mx0 + mw / 2;
    { g.fillStyle = '#5a5a60'; g.fillRect(lx - .5, 0, 1, H * .3); g.fillStyle = '#2a6a5a'; g.beginPath(); g.moveTo(lx - 12, H * .34); g.lineTo(lx - 5, H * .3); g.lineTo(lx + 5, H * .3); g.lineTo(lx + 12, H * .34); g.closePath(); g.fill(); g.fillStyle = '#fff2c8'; g.beginPath(); g.ellipse(lx, H * .34, 12, 2, 0, 0, 7); g.fill();
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = h.lgr(0, H * .34, 0, yb, [[0, 'rgba(255,220,150,.12)'], [1, 'rgba(255,220,150,0)']]); g.beginPath(); g.moveTo(lx - 12, H * .34); g.lineTo(lx + 12, H * .34); g.lineTo(lx + mw * .75, yb); g.lineTo(lx - mw * .75, yb); g.fill(); g.restore(); }
    /* árbore de Nadal acesa, con bolas e luces que pestanexan */
    const tx = W * .92, ty = yb - 10; g.fillStyle = '#8a5a30'; g.fillRect(tx - 2, ty - 8, 4, 8); g.fillStyle = h.lgr(0, ty - 6, 0, ty + 2, [[0, '#d8402a'], [1, '#a82a1a']]); g.fillRect(tx - 6, ty - 5, 12, 7);
    for (let k = 0; k < 4; k++){ const w = 17 - k * 3.8, y = ty - 6 - k * 10; g.fillStyle = h.lgr(tx - w, 0, tx + w, 0, [[0, '#3a8a4a'], [1, '#1a5a2a']]); g.beginPath(); g.moveTo(tx - w, y); g.lineTo(tx, y - 16); g.lineTo(tx + w, y); g.closePath(); g.fill(); }
    for (let k = 0; k < 14; k++){ const a = .5 + .5 * Math.sin(t * 4 + k * 2), x = tx + Math.sin(k * 2.4) * (13 - k * .8), y = ty - 10 - k * 2.6; g.fillStyle = ['#ffd23a', '#ff5a4a', '#5ac8ff', '#ff7ad0'][k % 4]; g.globalAlpha = .45 + a * .55; g.beginPath(); g.arc(x, y, k % 3 ? 1.2 : 1.8, 0, 7); g.fill(); if (a > .7){ g.fillStyle = 'rgba(255,240,190,.3)'; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); } } g.globalAlpha = 1;
    { const sp = 1 + .15 * Math.sin(t * 3); g.fillStyle = '#ffd23a'; g.beginPath(); for (let k = 0; k < 10; k++){ const r = (k % 2 ? 2 : 4.4) * sp, a = k * Math.PI / 5 - Math.PI / 2; g.lineTo(tx + Math.cos(a) * r, ty - 56 + Math.sin(a) * r); } g.fill(); g.fillStyle = 'rgba(255,230,120,.25)'; g.beginPath(); g.arc(tx, ty - 56, 9 * sp, 0, 7); g.fill(); }
    for (const [dx, c] of [[-12, '#5a8ae8'], [9, '#e8584a']]){ h.rr(tx + dx - 4, ty - 4, 9, 7, 1, c, 'rgba(0,0,0,.25)'); g.fillStyle = '#ffd23a'; g.fillRect(tx + dx - .5, ty - 4, 1, 7); }
    h.chan('madeira', yb - 8);
    /* mesa da merenda: Leo merenda e Atenea na trona, contentos */
    g.fillStyle = '#8a5a30'; g.fillRect(mx0 + 3, yb - 24, 3, 24); g.fillRect(mx0 + mw - 6, yb - 24, 3, 24);
    g.fillStyle = 'rgba(60,40,20,.2)'; g.beginPath(); g.ellipse(lx, yb + 1, mw * .55, 3, 0, 0, 7); g.fill();
    h.pj('leo', mx0 + mw * .3, yb - 2, 60, {expr: 'risa', fr: Math.floor(t * 3) % 4, pose: t > 2.6 ? 'brazoArriba' : null, salto: t > 2.6 ? Math.abs(Math.sin((t - 2.6) * 5)) * 3 : 0});
    g.fillStyle = '#ffffff'; g.fillRect(W * .76 - 9, yb - 38, 2, 38); g.fillRect(W * .76 + 7, yb - 38, 2, 38); g.fillRect(W * .76 - 10, yb - 38, 20, 3);   /* trona */
    h.pj('atenea', W * .76, yb - 29, 40, {expr: 'risa', fr: Math.floor(t * 3) % 4, pose: t > 2.9 ? 'brazoArriba' : null});
    h.rr(W * .76 - 11, yb - 33, 22, 3.4, 1, '#ffffff', 'rgba(0,0,0,.25)');
    h.rr(mx0, yb - 28, mw, 5, 1, h.lgr(0, yb - 28, 0, yb - 23, [[0, '#e0b07a'], [1, '#a8743a']]), '#5a3a1a', .5);
    /* merenda: cunca de leite que fumega, galletas e zume */
    { const cx = mx0 + mw * .3; g.fillStyle = '#ffffff'; g.fillRect(cx - 4, yb - 34, 8, 6); g.fillStyle = '#e8e0d0'; g.fillRect(cx - 4, yb - 34, 8, 1.4); g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.beginPath(); g.arc(cx + 5, yb - 31, 2, -1.4, 1.4); g.stroke();
      for (let k = 0; k < 3; k++){ const ph = (t * .6 + k / 3) % 1; g.fillStyle = `rgba(255,255,255,${.5 * (1 - ph)})`; g.beginPath(); g.arc(cx - 1 + Math.sin(t * 2 + k) * 2, yb - 36 - ph * 12, 1.2 + ph * 2, 0, 7); g.fill(); }
      for (let k = 0; k < 3; k++){ g.fillStyle = '#c8883a'; g.beginPath(); g.arc(mx0 + mw * .5 + k * 5, yb - 29, 2.2, 0, 7); g.fill(); g.fillStyle = '#8a5a2a'; g.fillRect(mx0 + mw * .5 + k * 5 - .5, yb - 30, 1, 1); }
      g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(mx0 + mw * .8, yb - 36, 5, 8); g.fillStyle = '#ff8a3a'; g.fillRect(mx0 + mw * .8 + .5, yb - 33, 4, 4.6); }
    /* Iris co móbil na man: envía, e salta de contenta ao chegar as respostas */
    const ix = W * .2, bote = t > 1.8 ? Math.abs(Math.sin((t - 1.8) * 5)) * 6 * Math.max(0, 1 - (t - 1.8) / 2.2) : 0;
    g.fillStyle = 'rgba(60,40,20,.22)'; g.beginPath(); g.ellipse(ix, yb + 1, 14, 3, 0, 0, 7); g.fill();
    h.pj('iris', ix, yb, 74, {pose: t > 1.8 ? 'victoria' : null, expr: t > 1.8 ? 'risa' : null, fr: Math.floor(t * 4) % 4, salto: bote});
    const mvx = t > 1.8 ? ix + 11 : ix + 9, mvy = (t > 1.8 ? yb - 76 : yb - 37) - bote; h.movil(mvx, mvy, 1.5, true);
    if (t > .3 && t < 1.3){ g.fillStyle = `rgba(160,255,200,${.6 * Math.sin((t - .3) * Math.PI)})`; g.beginPath(); g.arc(mvx, mvy, 9, 0, 7); g.fill(); }
    /* zoom da pantalla do móbil */
    const pw = Math.min(W * .5, 112), ph = Math.min(pw * 1.55, H * .46), px = W * .69, py = H * .14;
    /* lupa sobre o móbil e cola que o une co zoom */
    g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; g.beginPath(); g.arc(mvx, mvy, 10, 0, 7); g.stroke(); g.strokeStyle = 'rgba(16,16,20,.6)'; g.lineWidth = .6; g.beginPath(); g.arc(mvx, mvy, 11, 0, 7); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.moveTo(mvx + 9, mvy - 4); g.lineTo(px - pw / 2 + 2, py + ph * .62); g.lineTo(px - pw / 2 + 2, py + ph * .82); g.lineTo(mvx + 9, mvy + 4); g.closePath(); g.fill(); g.strokeStyle = 'rgba(16,16,20,.5)'; g.lineWidth = .6; g.stroke();
    g.save(); g.translate(px, py + ph / 2); g.rotate(Math.sin(t * 1.4) * .012); g.translate(-px, -(py + ph / 2));
    g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 10; g.shadowOffsetY = 4; h.rr(px - pw / 2 - 4, py - 4, pw + 8, ph + 8, 12, '#101014'); g.shadowColor = 'transparent';
    h.rr(px - pw / 2 - 2.5, py - 2.5, pw + 5, ph + 5, 11, '#3a3a46');
    h.rr(px - pw / 2, py, pw, ph, 9, '#ece4d8'); g.save(); g.beginPath(); g.roundRect(px - pw / 2, py, pw, ph, 9); g.clip();
    /* fondo do chat con motivos de Nadal */
    for (let yy = py + 24, j = 0; yy < py + ph; yy += 11, j++) for (let xx = px - pw / 2 + (j % 2) * 7, i = 0; xx < px + pw / 2; xx += 14, i++){ const k = (i * 7 + j * 3) % 4; g.fillStyle = '#d8cfbe'; if (k === 0){ g.fillRect(xx, yy + 1, 3, 1); g.fillRect(xx + 1, yy, 1, 3); } else if (k === 1){ g.fillRect(xx + 1, yy, 1, 1); g.fillRect(xx, yy + 1, 3, 1); g.fillRect(xx - .5, yy + 2, 4, 1); } else if (k === 2) g.fillRect(xx, yy + 1, 2, 2); }
    g.fillStyle = h.lgr(0, py, 0, py + 22, [[0, '#24786a'], [1, '#1a5e50']]); g.fillRect(px - pw / 2, py, pw, 22);
    g.fillStyle = '#101016'; h.rr(px - 9, py + 1, 18, 4, 2, '#101016');
    g.fillStyle = '#d8f0e8'; g.font = 'bold 5px system-ui'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText('18:59', px - pw / 2 + 5, py + 6);
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(px - pw / 2 + 11, py + 14, 5.2, 0, 7); g.fill(); g.fillStyle = '#2f7ae8'; g.beginPath(); g.arc(px - pw / 2 + 11, py + 14, 3.6, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.font = 'bold 7px system-ui'; g.fillText('AGUADE · Socias', px - pw / 2 + 19, py + 13); g.fillStyle = '#bfe8dc'; g.font = '5px system-ui'; g.fillText(t > 2 ? 'Carme, Pili, Marisa están escribindo…' : 'Carme, Pili, Marisa, Lola, Chelo, ti', px - pw / 2 + 19, py + 19.5);
    const env = fase(t, .4, 1.2);
    if (env > 0){ const by = py + 27 + (1 - env) * 8, bx = px - pw / 2 + pw * .14; g.globalAlpha = env; h.rr(bx, by, pw * .82, 29, 6, '#dcf8c6'); g.fillStyle = '#dcf8c6'; g.fillRect(bx + pw * .82 - 4, by + 24, 6, 4); g.fillStyle = '#1a2a1a'; g.font = '6px system-ui'; g.fillText('Bo Nadal e feliz aninovo', bx + 5, by + 10); g.fillText('a todas, socias! 🎄', bx + 5, by + 19);
      g.fillStyle = '#7a8a7a'; g.font = '4.4px system-ui'; g.fillText('18:59', bx + pw * .82 - 22, by + 26.5); g.fillStyle = t > 1.8 ? '#3a9aff' : '#9a9a9a'; g.font = 'bold 6px system-ui'; g.fillText('✓✓', bx + pw * .82 - 9, by + 26.5); g.globalAlpha = 1; }
    const SOC = [['Carme', '#e8584a'], ['Pili', '#2a8ae8'], ['Marisa', '#a85ad8'], ['Lola', '#e8902a'], ['Chelo', '#2aa86a']];
    (res.respostas || ['Moitas grazas, Iris! ❤️', 'Bo Nadal! 🎉', '😍😍😍']).forEach((m, i) => { m = m.length > 30 ? m.slice(0, 29) + '…' : m; const k = fase(t, 2.2 + i * .5, 2.5 + i * .5); if (k <= 0) return; const by = py + 62 + i * 23; if (by + 20 > py + ph) return; const [nm, cor] = SOC[i % 5], bx = px - pw / 2 + 14 - (1 - k) * 10;
      g.globalAlpha = k; g.fillStyle = cor; g.beginPath(); g.arc(bx - 6, by + 14, 4, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.font = 'bold 5px system-ui'; g.textAlign = 'center'; g.fillText(nm[0], bx - 6, by + 15.8); g.textAlign = 'left';
      h.rr(bx, by, pw * .8, 19, 5, '#ffffff'); g.fillStyle = cor; g.font = 'bold 5px system-ui'; g.fillText(nm, bx + 4, by + 6.5); g.fillStyle = '#1a2a1a'; g.font = '6.2px system-ui'; g.fillText(m, bx + 4, by + 14.5); g.globalAlpha = 1; });
    /* reflexo do cristal */
    g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(px - pw / 2, py); g.lineTo(px - pw / 2 + pw * .5, py); g.lineTo(px - pw / 2, py + ph * .45); g.fill();
    g.restore(); g.restore();
    /* avión de papel: a mensaxe sae voando do móbil cara ao grupo */
    { const k = fase(t, .3, 1.1); if (k > 0 && k < 1){ const ax = lerp(mvx, px - pw * .1, k), ay = lerp(mvy, py + 30, k) - Math.sin(k * Math.PI) * 30; g.save(); g.translate(ax, ay); g.rotate(-.4 + k * .5); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(6, 0); g.lineTo(-5, -4); g.lineTo(-2, 0); g.lineTo(-5, 4); g.closePath(); g.fill(); g.strokeStyle = '#8ab0d0'; g.lineWidth = .5; g.stroke(); g.restore();
      for (let s2 = 1; s2 < 5; s2++){ const kk = Math.max(0, k - s2 * .04); g.fillStyle = `rgba(255,255,255,${.5 - s2 * .1})`; g.beginPath(); g.arc(lerp(mvx, px - pw * .1, kk), lerp(mvy, py + 30, kk) - Math.sin(kk * Math.PI) * 30, 1.2, 0, 7); g.fill(); } } }
    /* reaccións que saen do móbil: corazóns, estrelas e confeti de emojis */
    for (let k = 0; k < 14; k++){ const kk = fase(t, 2.3 + k * .16, 4.3 + k * .16); if (kk <= 0 || kk >= 1) continue; const x = px + Math.sin(k * 2.3 + t * .8) * pw * .65, y = py + ph * .9 - kk * ph * 1.05; g.globalAlpha = 1 - kk; g.font = `${8 + k % 3 * 2}px system-ui`; g.textAlign = 'center'; g.fillStyle = '#ff466e'; g.fillText(['❤', '⭐', '🎉', '❤', '😍', '🎄'][k % 6], x, y); } g.globalAlpha = 1; g.textAlign = 'left';
    return ['Felicitación enviada!', 'E a batería aguantou!', 'rgba(255,220,170,.08)', [W * .5, H * .4]]; },
  8: h => { const {g, W, H, t} = h, yb = H * .8;   /* Isa chega á Travesía co libro (noite de luces en Vigo) */
    h.ceo('noite', yb - 60);
    h.fachada(-6, yb - 10, W * .3, 150, {cor: '#cfc4ae', tellado: false, noite: true, fiestras: [[8, 14, 12, 14, 'balcon'], [36, 14, 12, 14, 'balcon'], [8, 46, 12, 14, 'balcon'], [36, 46, 12, 14], [8, 78, 12, 14], [36, 78, 12, 14, 'balcon']]});
    h.fachada(W * .58, yb - 10, W * .46, 140, {cor: '#e2d6be', tellado: false, noite: true, pedra: .22, fiestras: [[8, 12, 14, 16, 'balcon'], [38, 12, 14, 16, 'balcon'], [68, 12, 14, 16, 'balcon'], [8, 46, 14, 16], [38, 46, 14, 16], [68, 46, 14, 16, 'balcon'], [68, 82, 14, 16]], porta: [16, 26, 38, '#3a2214']});
    /* galerías brancas de Vigo nos pisos de arriba, coas luces acesas por dentro */
    for (const [gx, gy, gw, gh] of [[-6 + 4, yb - 160 + 2, W * .3 - 10, 26], [W * .58 + 6, yb - 150 + 2, W * .46 - 16, 24]]){ g.fillStyle = '#f4f2ec'; g.fillRect(gx, gy, gw, gh); g.fillStyle = '#d8d4ca'; g.fillRect(gx, gy + gh - 3, gw, 3);
      const nv = Math.max(3, gw / 9 | 0), cw = (gw - 4) / nv; for (let k = 0; k < nv; k++){ const lit = (k * 7 + (gx | 0)) % 3 !== 0; g.fillStyle = lit ? 'rgba(255,214,140,.9)' : 'rgba(60,70,100,.85)'; g.fillRect(gx + 2 + k * cw + 1, gy + 3, cw - 2, gh - 8); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(gx + 2 + k * cw + 1, gy + gh * .45, cw - 2, .8); } }
    for (let r = 0; r < 3; r++) h.luces(-4, W + 4, yb - 120 + r * 26, 1);
    /* motivo de luz pendurado */
    const sx = W * .45, sy = yb - 100 + Math.sin(t) * 1.5; g.strokeStyle = '#bfe8ff'; g.lineWidth = 1.2; for (let a = 0; a < 6; a++){ g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a * 1.047) * 10, sy + Math.sin(a * 1.047) * 10); g.stroke(); } g.fillStyle = h.rgr(sx, sy, 1, 22, [[0, 'rgba(170,220,255,.5)'], [1, 'rgba(170,220,255,0)']]); g.fillRect(sx - 22, sy - 22, 44, 44);
    h.chan('lousa', yb - 10); h.farola(W * .5, yb - 10, 64, true);
    /* o granito está mollado polo orballo: reflexos da farola e das luces de cores */
    { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = h.lgr(0, yb - 8, 0, yb + 30, [[0, 'rgba(255,220,150,.35)'], [1, 'rgba(255,220,150,0)']]); g.fillRect(W * .5 - 4, yb - 8, 8, 38);
      for (let k = 0; k < 12; k++){ const x = k * W / 11, c = ['255,90,80', '255,214,90', '120,210,255', '255,130,210'][k % 4]; g.fillStyle = h.lgr(0, yb - 6, 0, yb + 22, [[0, `rgba(${c},.18)`], [1, `rgba(${c},0)`]]); g.fillRect(x - 1.5 + Math.sin(t + k) * .8, yb - 6, 3, 28); }
      for (let k = 0; k < 10; k++){ const a = Math.max(0, Math.sin(t * 2.5 + k * 1.7)); if (a > .6){ g.fillStyle = `rgba(255,250,230,${a - .4})`; g.fillRect((k * 37 % 100) / 100 * W, yb - 4 + (k * 13 % 20), 2, .6); } } g.restore(); }
    /* coroa de Nadal no portal da Travesía */
    g.strokeStyle = '#2a7a3a'; g.lineWidth = 3; g.beginPath(); g.arc(W * .58 + 16 + 13, yb - 10 - 30, 4.4, 0, 7); g.stroke(); g.fillStyle = '#e8303a'; g.fillRect(W * .58 + 27.6, yb - 10 - 26.5, 2.8, 2.4);
    const ix = h.anda('isa', -20, W * .46, yb - 9, 58, 0, 2.4, {pose: t > 2.8 ? 'victoria' : null, expr: t > 2.8 ? 'risa' : null, noite: true});
    if (t < 2.8){ g.fillStyle = '#c8302a'; g.fillRect(ix + 6, yb - 46, 8, 11); g.fillStyle = '#ffd23a'; g.fillRect(ix + 7, yb - 44, 6, 1); }
    if (t < 2.5) h.pj('isidro', W * .7, yb - 9, 58, {pose: 'saudo', expr: 'risa', noite: true}); else h.anda('isidro', W * .7, W * .64, yb - 9, 58, 2.5, 2.9, {pose: 'victoria', expr: 'risa', noite: true});
    if (t < 2.3) h.pj('sofia', W * .88, yb - 9, 54, {pose: 'saudo', expr: 'risa', noite: true}); else if (t < 2.9) h.anda('sofia', W * .88, W * .56, yb - 9, 54, 2.3, 2.9, {noite: true}); else h.pj('sofia', W * .56, yb - 9, 54, {pose: 'victoria', expr: 'risa', salto: Math.abs(Math.sin(t * 6)) * 5, noite: true});   /* Sofía corre a abrazar a mamá */
    if (t > 2.8){ const by = yb - 76 - Math.sin(t * 5) * 2; h.rr(W * .46 - 6, by, 12, 15, 1, h.lgr(0, by, 0, by + 15, [[0, '#e8403a'], [1, '#a8201a']]), '#5a1010', .5); g.fillStyle = '#fff6d8'; g.fillRect(W * .46 + 4.5, by + 1, 1, 13); g.fillStyle = '#ffd23a'; g.font = 'bold 3.6px system-ui'; g.fillText('LIBRO', W * .46, by + 7.5); h.brillo(W * .46, by + 7, 12, .9); }
    h.globo('Xa estou na casa!', W * .46, yb - 84, '#fff', fase(t, 2.9, 3.2));
    /* bafo no aire frío */
    for (const [px2, hy, k0] of [[W * .46, yb - 52, 0], [W * .66, yb - 54, 1], [W * .58, yb - 48, 2]]){ const ph = (t * .9 + k0 * .33) % 1; if (ph < .6){ g.fillStyle = `rgba(235,240,255,${.35 * (1 - ph / .6)})`; g.beginPath(); g.arc(px2 + 6 + ph * 8, hy - ph * 6, 1.3 + ph * 3.5, 0, 7); g.fill(); } }
    /* fogos pequenos no ceo para celebralo */
    for (let k = 0; k < 3; k++){ const tk = t - 2.9 - k * .55; if (tk < 0 || tk > 1.2) continue; const fx = W * (.2 + k * .3), fy = H * (.14 + (k % 2) * .06), r = tk * 26, a = Math.max(0, 1 - tk / 1.2), c = ['#ffd23a', '#ff6ab0', '#7ad8ff'][k];
      for (let i = 0; i < 14; i++){ const an = i / 14 * 6.283; g.fillStyle = c; g.globalAlpha = a; g.fillRect(fx + Math.cos(an) * r - 1, fy + Math.sin(an) * r + tk * tk * 8 - 1, 2, 2); } g.globalAlpha = 1; }
    /* orballo fino */
    g.strokeStyle = 'rgba(200,220,255,.18)'; g.lineWidth = .5; g.beginPath(); for (let i = 0; i < 40; i++){ const ph = (t * (1 + (i % 4) * .15) + i * .137) % 1, x = (i * 53.3 % W) - ph * 8, y = ph * H; g.moveTo(x, y); g.lineTo(x - 2, y + 7); } g.stroke();
    return ['Na casa co libro!', 'Isidro e Sofía agardaban no portal', 'rgba(255,180,120,.06)', [W * .62, yb - 40]]; },
  9: (h, res) => { const {g, W, H, t} = h, yb = H * .82, quen = res.quen || 'isidro';   /* chega co capacho dos limóns ao pé da escaleira; Aurita baixa uns chanzos a recollelos */
    g.fillStyle = h.lgr(0, 0, 0, yb, [[0, '#3e3226'], [1, '#5e4c38']]); g.fillRect(0, 0, W, yb);
    for (let r = 0, y = 2; y < yb; r++, y += 8) for (let x = -(r % 2) * 7; x < W; x += 14){ const k = rs(r * 31 + x); h.rr(x + .6, y + .6, 13, 7, 1.6, hx('#8a7a64', (k - .5) * .3)); g.fillStyle = 'rgba(255,240,210,.07)'; g.fillRect(x + 1.6, y + 1.3, 9, .8); }
    g.fillStyle = h.lgr(0, yb - 26, 0, yb - 8, [[0, 'rgba(40,60,50,0)'], [1, 'rgba(40,60,50,.35)']]); g.fillRect(0, yb - 26, W, 18);   /* humidade ao pé da parede */
    /* ventá con luz de lúa */
    h.rr(W * .3, H * .1, 22, 16, 1, '#3a6a4a'); g.fillStyle = h.lgr(0, H * .1, 0, H * .1 + 16, [[0, '#1a2a4a'], [1, '#3a4a6a']]); g.fillRect(W * .3 + 2, H * .1 + 2, 18, 12); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(W * .3 + 15, H * .1 + 6, 2.4, 0, 7); g.fill();
    /* lámpada e a súa luz */
    const lx = W * .42; g.strokeStyle = '#2a2a30'; g.lineWidth = .7; g.beginPath(); g.moveTo(lx, 0); g.lineTo(lx, H * .14); g.stroke(); g.fillStyle = '#5a5a64'; g.beginPath(); g.moveTo(lx - 7, H * .14 + 5); g.lineTo(lx + 7, H * .14 + 5); g.lineTo(lx + 2.5, H * .14); g.lineTo(lx - 2.5, H * .14); g.fill(); g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(lx, H * .14 + 5.5, 2, 0, 7); g.fill();
    g.fillStyle = h.rgr(lx, H * .14 + 6, 2, H * .7, [[0, 'rgba(255,220,150,.42)'], [.4, 'rgba(255,200,120,.12)'], [1, 'rgba(255,200,120,0)']]); g.fillRect(0, 0, W, H);
    /* barrís deitados sobre as súas vigas, no chan */
    g.fillStyle = '#4a3020'; g.fillRect(0, yb - 14, W * .3, 3); g.fillRect(W * .02, yb - 11, 3, 11); g.fillRect(W * .26, yb - 11, 3, 11);
    for (const bx of [W * .07, W * .21]){ g.fillStyle = h.lgr(0, yb - 38, 0, yb - 14, [[0, '#9a6a3a'], [.5, '#7a5028'], [1, '#4a2e18']]); g.beginPath(); g.ellipse(bx, yb - 26, 13, 12, 0, 0, 7); g.fill(); g.strokeStyle = '#2a2a30'; g.lineWidth = 1.1; for (const dx of [-7, 7]){ g.beginPath(); g.ellipse(bx + dx, yb - 26, 1.6, 11.4, 0, 0, 7); g.stroke(); } g.fillStyle = '#3a2412'; g.beginPath(); g.arc(bx, yb - 26, 1.4, 0, 7); g.fill(); }
    /* columna con capachos ao redor */
    g.fillStyle = h.lgr(W * .34, 0, W * .4, 0, [[0, '#a89a84'], [1, '#7a6e5c']]); g.fillRect(W * .34, 0, 12, yb - 8);
    h.capacho(W * .3, yb - 2, 18); h.capacho(W * .44, yb, 18);
    /* escaleira con zanca e barandilla */
    for (let k = 0; k < 7; k++){ const x = W * .58 + k * 12, y = yb - 8 - k * 11; g.fillStyle = h.lgr(0, y, 0, y + 4, [[0, '#e0d4ba'], [1, '#a89c84']]); g.fillRect(x, y, 13, 4); g.fillStyle = '#7a6e5a'; g.fillRect(x, y + 4, 2, 7); }
    g.fillStyle = '#6a4a30'; g.beginPath(); g.moveTo(W * .58, yb); g.lineTo(W * .58 + 84, yb - 80); g.lineTo(W * .58 + 84, yb - 70); g.lineTo(W * .58 + 8, yb); g.closePath(); g.fill();
    g.strokeStyle = '#2a2a30'; g.lineWidth = 1; g.beginPath(); g.moveTo(W * .6, yb - 30); g.lineTo(W * .6 + 84, yb - 108); g.stroke(); for (let k = 0; k < 7; k++){ g.beginPath(); g.moveTo(W * .6 + 6 + k * 12, yb - 30 - (6 + k * 12) * .93); g.lineTo(W * .6 + 6 + k * 12, yb - 8 - k * 11 - 2); g.stroke(); }
    h.chan('cemento', yb - 8);
    /* Aurita baixa chanzo a chanzo ata o terceiro, e alí recolle o capacho */
    const st = Math.round(lerp(5, 2, fase(t, .8, 2.4))), axA = W * .58 + st * 12 + 6, ayA = yb - 8 - st * 11 + 2;
    h.pj('aurita', axA, ayA, 56, {expr: t > 2.9 ? 'risa' : null, fr: Math.floor(t * 4) % 4});
    /* quen xogou chega co capacho cheo de limóns e érgueo cara a ela */
    const x = h.anda(quen, -20, W * .5, yb - 4, 58, 0, 2.2, {pose: t > 2.3 && t < 3.3 ? 'brazoArriba' : null, expr: 'risa'});
    const levo = fase(t, 2.3, 2.9), entrega = fase(t, 3.2, 3.6);
    const cx = lerp(lerp(x + 9, x + 10, levo), axA - 6, eio(entrega)), cy = lerp(lerp(yb - 22, yb - 46, eio(levo)), ayA - 5, eio(entrega));
    const limons = (x0, y0) => { h.limon(x0 - 5, y0 + 1, 1.1); h.limon(x0 + 4, y0, 1.1); h.limon(x0, y0 - 3, 1.05); };
    h.capacho(cx, cy, 20, limons);
    if (levo >= 1) h.brillo(cx, cy - 16, 12, .9);
    h.globo('Por fin! Xa hai limóns!', axA, ayA - 66, '#fff', fase(t, 2.9, 3.2));
    return ['Limóns para o marisco!', 'Aurita xa pode subir á cea', 'rgba(255,200,130,.10)', [W * .6, yb - 50]]; },
  10: (h, res) => { const {g, W, H, t} = h, yb = H * .8;   /* chegada a Trivi, xa de noite (coa tarta da Confitería Montse, se a recolleron) */
    h.ceo('noite', yb - 70); h.montes(yb - 70, [['#1a2040', 22, 3]]);
    const ex = W * .42, eh = 168; h.fachada(ex, yb - 10, W * .62, eh, {cor: '#e8dcc8', tellado: '#8a3a2a', noite: true, fiestras: [[8, 12, 16, 16, 'balcon'], [38, 12, 16, 16, 'balcon'], [68, 12, 16, 16, 'balcon'], [8, 46, 16, 16, 'balcon'], [38, 46, 16, 16, 'balcon'], [68, 46, 16, 16], [8, 80, 16, 16], [38, 80, 16, 16, 'balcon'], [68, 80, 16, 16, 'balcon'], [8, 114, 16, 14]], porta: [62, 24, 30, '#6a3a22'], pedra: .2, luces: 1});
    { const by0 = yb - 10 - 40; h.rr(ex + 2, by0, W * .62 - 4, 10, 1, h.lgr(0, by0, 0, by0 + 10, [[0, '#3a86e0'], [1, '#1e5ab8']]), '#123a7a', .6); g.font = '900 7px "Baloo 2", system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd84a'; g.fillText('TRIVI', ex + 30, by0 + 5.4); g.fillStyle = '#ffffff'; g.fillText('TRIVI', ex + 90, by0 + 5.4); }   /* o longo rótulo azul do baixo (Street View) */
    h.luces(ex + 34, ex + 58, yb - 10 - eh + 72, 1);   /* o balcón do piso «Trivi», con luces */
    h.placa(ex + 4, yb - 76, 'AVENIDA DE', 'VILARODRÍGUEZ');
    h.arbore(W * .36, yb - 10, .9, '#1e4a2a'); h.chan('rua', yb - 10); h.farola(W * .4, yb - 10, 60, true);
    if (t > 1.4) h.pj('aurea', ex + 77, yb - 9, 58, {pose: 'saudo', expr: 'risa', noite: true});
    const cx = lerp(-90, W * .24, eo(fase(t, 0, 1.9)));
    if (t > 2.4) h.anda('veronica', W * .2, W * .36, yb - 9, 56, 2.4, 2.9, {pose: t > 3.4 ? 'victoria' : null, expr: 'risa', noite: true});
    if (t > 2.05){ const ax = h.anda('adrian', W * .26, W * .49, yb - 9, 58, 2.05, 2.9, {pose: res.tarta || t <= 3.4 ? null : 'victoria', expr: 'risa', noite: true});
      if (res.tarta){ const bx = ax - 9, by = yb - 34 - (t > 3.4 ? Math.abs(Math.sin(t * 5)) * 2 : 0); g.fillStyle = '#f6f0e4'; g.fillRect(bx, by, 18, 11); g.fillStyle = '#d8ccb8'; g.fillRect(bx, by + 9, 18, 2); g.fillStyle = '#8a1f30'; g.fillRect(bx + 8, by, 2, 11); g.fillRect(bx, by + 4, 18, 2); g.beginPath(); g.ellipse(bx + 7, by - 1, 2.5, 1.5, -.4, 0, 7); g.ellipse(bx + 11, by - 1, 2.5, 1.5, .4, 0, 7); g.fill(); } }
    h.coche(cx, yb + 6, 82, '#d8c8a0', {rodas: cx * .25, faros: t < 2.2});
    h.globo(res.tarta ? 'E traemos a tarta da Montse!' : 'Ves? Manda quen conduce!', W * .4, yb - 72, '#fff', fase(t, 3.5, 3.8));
    return ['Chegamos á cea!', 'Verónica e Adrián, a tempo en Trivi', 'rgba(255,190,120,.06)', [W * .6, yb - 40]]; },
  11: (h, res) => { const {g, W, H, t} = h, yb = H * .78;   /* a foto de familia na mesa de Nadal de Trivi, todos coa roupa de Nadal */
    const R = (x, y, w, hh, c) => { g.fillStyle = c; g.fillRect(x, y, w, hh); };
    R(0, 0, W, yb, '#e8dcc6');
    /* fiestra á noite detrás da cortina (con estrelas e luces de Nadal nos balcóns de enfronte) */
    { const fx = W * .62, fw = W * .38; g.fillStyle = h.lgr(0, 0, 0, yb, [[0, '#0e1a3a'], [1, '#2a3a6a']]); g.fillRect(fx, 4, fw, yb - 4);
      for (let k = 0; k < 14; k++){ const a = .4 + .6 * Math.max(0, Math.sin(t * 2 + k * 1.9)); g.fillStyle = `rgba(255,250,220,${a})`; g.fillRect(fx + (k * 37 % 100) / 100 * fw, 8 + (k * 23 % 60) / 100 * yb * .6, 1.2, 1.2); }
      g.fillStyle = '#1a2240'; g.fillRect(fx, yb * .62, fw, yb * .38); for (let k = 0; k < 10; k++){ const on = ((t * 2.5 | 0) + k) % 3; g.fillStyle = on ? ['#ff4a3a', '#ffd34d', '#5fd8ff', '#7ae08a'][k % 4] : '#3a3a50'; g.fillRect(fx + 4 + k * fw / 10, yb * .64 + (k % 2) * 2, 1.6, 1.6); } }
    for (let x = W * .62; x < W; x += 5) if (x < W * .7 || x > W * .9) R(x, 4, 5, yb - 4, x % 10 < 5 ? '#e2d6c0' : '#d4c6ae');   /* cortina aberta */
    /* lámpada do teito con luz cálida, grilanda con luces e o marco baleiro onde irá a foto */
    g.fillStyle = h.rgr(W * .45, 0, 4, H * .7, [[0, 'rgba(255,230,170,.28)'], [1, 'rgba(255,230,170,0)']]); g.fillRect(0, 0, W, yb);
    { g.strokeStyle = '#2a6a3a'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= W; x += 3) g.lineTo(x, 7 + Math.abs(Math.sin(x / 34)) * 8); g.stroke();
      for (let x = 8, i = 0; x < W; x += 16, i++){ const y = 9 + Math.abs(Math.sin(x / 34)) * 8, on = ((t * 2.5 | 0) + i) % 3; g.fillStyle = on ? ['#ff4a3a', '#ffd34d', '#5fd8ff', '#ff7ad0', '#7ae08a'][i % 5] : '#888'; g.beginPath(); g.ellipse(x, y, 1.6, 2.2, 0, 0, 7); g.fill(); if (on){ g.fillStyle = 'rgba(255,240,190,.3)'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } } }
    h.rr(6, yb - 92, 34, 92, 1, '#f8f6f0', '#c8c4b8', .6); for (let k = 0; k < 3; k++) R(9, yb - 88 + k * 20, 28, 16, 'rgba(210,228,236,.8)');   /* a vitrina */
    h.rr(W * .3, yb - 96, 26, 18, 1, '#e8d8a8', '#a88a4a', 1); R(W * .3 + 3, yb - 93, 20, 12, '#9ac0d8');
    { const ax = W * .9, ay = yb; for (let k = 0; k < 4; k++){ const w = 16 - k * 3.4, y = ay - 6 - k * 13; g.fillStyle = k % 2 ? '#1e6a2e' : '#2a7a3a'; g.beginPath(); g.moveTo(ax - w, y); g.lineTo(ax, y - 18); g.lineTo(ax + w, y); g.fill(); }
      for (let k = 0; k < 10; k++){ g.fillStyle = k % 3 ? '#e8c050' : '#c8ccd4'; g.beginPath(); g.arc(ax + Math.sin(k * 2.3) * (13 - k), ay - 12 - k * 5, 1.6, 0, 7); g.fill(); }
      for (let k = 0; k < 12; k++){ const a = Math.max(0, Math.sin(t * 4 + k * 1.7)); g.fillStyle = `rgba(255,240,170,${.35 + .65 * a})`; g.beginPath(); g.arc(ax + Math.cos(k * 1.9) * (12 - k * .8), ay - 9 - k * 5.4, 1, 0, 7); g.fill(); }
      const sp = 1 + .15 * Math.sin(t * 3); g.fillStyle = '#ffe27a'; g.beginPath(); for (let k = 0; k < 10; k++){ const r = (k % 2 ? 2 : 4.6) * sp, a = k * Math.PI / 5 - Math.PI / 2; g.lineTo(ax + Math.cos(a) * r, ay - 76 + Math.sin(a) * r); } g.fill(); g.fillStyle = 'rgba(255,230,140,.25)'; g.beginPath(); g.arc(ax, ay - 76, 9 * sp, 0, 7); g.fill(); }
    R(0, yb, W, H - yb, '#9a4424'); for (let x = 0; x < W; x += 14) R(x, yb, .6, H - yb, 'rgba(0,0,0,.2)');
    /* a familia, en dúas filas, xa coa roupa de Nadal */
    const atras = ['guillermo', 'adrian', 'veronica', 'isidro', 'sofia', 'alfonso', 'iris'], diante = ['aurita', 'isa', 'atenea', 'leo', 'aurea'];
    const aparece = fase(t, .3, 1.6);
    atras.forEach((id, i) => { const x = W * .13 + i * W * .74 / (atras.length - 1), k = NPR.kh(id); if (aparece * atras.length < i) return;
      NPR.pon(g, NPR.nadal(id, 0, t > 3.1 ? 'risa' : null, Math.floor(t * 2 + i) % 4, t > 3.1 && i % 3 === 0 ? 'saudo' : null), x, yb - 20, 46 * k); });
    diante.forEach((id, i) => { const x = W * .18 + i * W * .64 / (diante.length - 1), k = NPR.kh(id); if (aparece * diante.length < i) return;
      NPR.pon(g, NPR.nadal(id, 0, t > 3.1 ? 'risa' : null, Math.floor(t * 2 + i) % 4, t > 3.1 && (id === 'leo' || id === 'atenea') ? 'victoria' : null), x, yb - 3, 50 * k); });
    /* a mesa: mantel branco, bandexas de vichy, piñas, candelabros e a sobremesa */
    const my = yb + 4; R(4, my, W - 8, 6, '#ffffff'); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(2, my + 4); g.lineTo(W - 2, my + 4); g.lineTo(W, my + 22); g.lineTo(0, my + 22); g.fill(); R(0, my + 21, W, 1, '#d8d4c8'); for (let x = 0; x < W; x += 3) for (const [dy, k] of [[17, 0], [19, 1]]) if ((x / 3 + k) % 2 < 1) R(x, my + dy, 3, 2, 'rgba(70,100,190,.55)');
    for (let k = 0; k < 6; k++){ const x = 16 + k * (W - 32) / 5; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, my + 2, 9, 2.4, 0, 0, 7); g.fill(); g.strokeStyle = '#5a7ac8'; g.lineWidth = .5; g.stroke(); g.fillStyle = ['#ff8a6a', '#e8c040', '#8a8a86', '#f2a860', '#d8907a', '#e8b870'][k]; g.beginPath(); g.ellipse(x, my, 5, 1.8, 0, 0, 7); g.fill(); }
    g.fillStyle = '#3a7a3a'; g.beginPath(); g.ellipse(W / 2, my, 14, 3, 0, 0, 7); g.fill(); for (const a of [-7, 0, 7]){ g.fillStyle = '#8a5a2a'; g.beginPath(); g.ellipse(W / 2 + a, my - 2, 2, 2.6, 0, 0, 7); g.fill(); }
    for (const cx of [W * .32, W * .68]){ R(cx - .7, my - 12, 1.4, 12, '#d8c070'); R(cx - 3, my - 1, 6, 1.4, '#d8c070'); R(cx - 1, my - 17, 2, 5, '#fffaf0'); const fl = 1 + Math.sin(t * 13 + cx) * .2; g.fillStyle = 'rgba(255,200,90,.35)'; g.beginPath(); g.arc(cx, my - 19, 6, 0, 7); g.fill(); g.fillStyle = '#ffb020'; g.beginPath(); g.ellipse(cx, my - 19, 1.2, 2.2 * fl, 0, 0, 7); g.fill(); }
    if (res.tarta){ const x = W * .82; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, my + 1, 10, 2.4, 0, 0, 7); g.fill(); R(x - 8, my - 6, 16, 6, '#e8b860'); R(x - 8, my - 7, 16, 1.6, '#f6f0e4'); g.fillStyle = '#c8302a'; g.font = '900 3px system-ui'; g.textAlign = 'center'; g.fillText('✠', x, my - 2.6); }   /* a tarta de améndoa coa cruz */
    else { const x = W * .82; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 4, my + 1, 7, 2, 0, 0, 7); g.fill(); g.fillStyle = '#f2c050'; g.beginPath(); g.moveTo(x - 9, my); g.lineTo(x + 1, my); g.lineTo(x - 1, my - 6); g.lineTo(x - 7, my - 6); g.fill(); R(x - 7, my - 7, 6, 1.6, '#8a4a1a'); R(x + 4, my - 6, 6, 6, '#f4ecdc'); R(x + 4, my - 7, 6, 2, '#f0d8e0'); }   /* flan e xeado */
    if (!foto11 && t >= 2.85 && t < 3.3){ try { const cv = g.canvas, sx = cv.width / W; foto11 = document.createElement('canvas'); foto11.width = Math.round(W * .9 * sx / 2); foto11.height = Math.round(W * .9 * .78 * sx / 2);
      foto11.getContext('2d').drawImage(cv, W * .05 * sx, (yb - 112) * sx, W * .9 * sx, W * .9 * .78 * sx, 0, 0, foto11.width, foto11.height); NP.foto11 = foto11; } catch (e){ foto11 = null; } }
    /* visor da cámara durante a conta atrás */
    if (t > 2 && t < 3.05){ const a = Math.min(1, (t - 2) * 4); g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 2; const m = 14, l = 16;
      for (const [x, y, sx, sy] of [[m, m + 16, 1, 1], [W - m, m + 16, -1, 1], [m, yb + 22, 1, -1], [W - m, yb + 22, -1, -1]]){ g.beginPath(); g.moveTo(x, y + sy * l); g.lineTo(x, y); g.lineTo(x + sx * l, y); g.stroke(); }
      g.strokeStyle = `rgba(120,255,140,${a})`; g.lineWidth = 1.2; g.strokeRect(W / 2 - 22, yb - 70, 44, 34); g.fillStyle = `rgba(255,60,60,${(t * 4 | 0) % 2 ? a : 0})`; g.beginPath(); g.arc(m + 10, m + 26, 2.6, 0, 7); g.fill(); }
    /* o flash da foto */
    const fl = fase(t, 2.9, 3.05) * (1 - fase(t, 3.05, 3.6)); if (fl > 0){ g.fillStyle = `rgba(255,255,255,${fl * .85})`; g.fillRect(0, 0, W, H); }
    if (t > 2.2 && t < 2.9){ g.fillStyle = '#fff'; g.font = '900 12px "Baloo 2", system-ui'; g.textAlign = 'center'; g.fillText(String(3 - Math.floor((t - 2.2) / .24)), W / 2, 24); }
    /* a foto sae: a imaxe do flash convértese nunha polaroid que voa ata o marco da parede */
    if (t < 1) foto11 = null;
    if (foto11 && t > 3.5){ const k = eo(fase(t, 3.5, 4.6)), fw2 = lerp(W * .9, 58, k), fh2 = fw2 * .78, cx = lerp(W / 2, W * .27, k), cy = lerp(H * .42, H * .32, k);
      g.save(); g.translate(cx, cy); g.rotate(lerp(0, -.08, k)); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 8 * (1 - k) + 3; g.shadowOffsetY = 3; g.fillStyle = '#ffffff'; g.fillRect(-fw2 / 2 - 4, -fh2 / 2 - 4, fw2 + 8, fh2 + 14); g.shadowColor = 'transparent';
      g.drawImage(foto11, -fw2 / 2, -fh2 / 2, fw2, fh2); g.fillStyle = '#5a4a3a'; g.font = `${Math.max(4, 7 * fw2 / 120)}px "Baloo 2", system-ui`; g.textAlign = 'center'; g.fillText('Nadal 2026 ❤', 0, fh2 / 2 + 7 * Math.max(.6, fw2 / 120)); g.restore();
      if (k >= 1){ g.fillStyle = '#c83030'; g.beginPath(); g.arc(W * .27, H * .32 - 58 * .39 - 4, 2.4, 0, 7); g.fill(); } }
    h.globo('Bo Nadal!', W * .5, yb - 84, '#fff', fase(t, 3.6, 3.9));
    if (res && res.tarde){ const ka = NPR.kh('aurita'), ax = W * .18; h.globo('Pobre de quen chegue tarde… dixo ela!', ax + 14, yb - 3 - 50 * ka - 4, '#fff', fase(t, 1.2, 1.5) * (1 - fase(t, 2.6, 2.9))); }

    return ['Á mesa!', res.tarta ? 'Foto de familia… e tarta da Montse!' : 'Foto de familia… e flan e xeado!', 'rgba(255,210,150,.10)', [W / 2, yb - 30]]; },
  12: (h, res) => { const {g, W, H, t} = h, yb = H * .8;   /* a árbore chea de agasallos e Leo na fiestra: «Jo, jo, jo!»… e non se ve a ninguén */
    const R = (x, y, w, hh, c) => { g.fillStyle = c; g.fillRect(x, y, w, hh); };
    /* parede con papel pintado e friso */
    g.fillStyle = h.lgr(0, 0, 0, yb, [[0, '#d8c8a8'], [1, '#ecdcbc']]); g.fillRect(0, 0, W, yb);
    for (let x = 0; x < W; x += 14){ R(x, 0, 7, yb, 'rgba(120,80,40,.04)'); for (let y = 16; y < yb * .62; y += 16) R(x + 3, y + (x / 14 % 2) * 8, 1.4, 1.4, 'rgba(170,120,60,.16)'); }
    R(0, yb * .64, W, 2.4, '#b08a5a'); R(0, yb * .64, W, .8, '#d8b480'); for (let y = yb * .64 + 6; y < yb; y += 6) R(0, y, W, .5, 'rgba(120,80,40,.12)');
    /* a fiestra, de noite: lúa, estrelas e os edificios de enfronte con luces de Nadal */
    const fx = W * .58, fy = 24, fw = W * .36, fh = yb * .5;
    g.fillStyle = '#f4f2ee'; g.fillRect(fx - 3, fy - 3, fw + 6, fh + 6);
    g.save(); g.beginPath(); g.rect(fx, fy, fw, fh); g.clip();
    g.fillStyle = h.lgr(0, fy, 0, fy + fh, [[0, '#081028'], [.7, '#1e2c5a'], [1, '#3a3a6a']]); g.fillRect(fx, fy, fw, fh);
    for (let i = 0; i < 22; i++){ const k = Math.max(0, Math.sin(t * (1.4 + (i % 5) * .4) + i * 2)); g.fillStyle = `rgba(255,248,208,${.3 + .7 * k})`; const sx = fx + (i * 37) % fw, sy = fy + (i * 23) % (fh * .55); g.fillRect(sx, sy, 1, 1); if (k > .93){ g.fillRect(sx - 1.5, sy + .25, 4, .5); g.fillRect(sx + .25, sy - 1.5, .5, 4); } }
    const mx = fx + fw * .7, my = fy + fh * .36; g.fillStyle = h.rgr(mx, my, 3, 22, [[0, 'rgba(255,250,220,.4)'], [1, 'rgba(255,250,220,0)']]); g.fillRect(fx, fy, fw, fh);
    g.fillStyle = '#fff4c8'; g.beginPath(); g.arc(mx, my, 7, 0, 7); g.fill(); g.fillStyle = 'rgba(200,190,150,.5)'; g.beginPath(); g.arc(mx - 2, my + 1, 1.6, 0, 7); g.arc(mx + 2.4, my - 2, 1.1, 0, 7); g.fill();
    /* o trineo cruza por diante da lúa… xusto cando Leo mira para outro lado */
    if (t > 2.5 && t < 3.5){ const k = (t - 2.5), sx = fx - 24 + k * (fw + 50), sy = my + 6 - Math.sin(k * Math.PI) * 10; g.fillStyle = '#0a0c1c';
      for (let r = 0; r < 3; r++){ const xx = sx + 12 + r * 6, yy = sy - 2 + Math.sin(t * 12 + r) * .6; g.fillRect(xx - 2, yy - .6, 4.4, 1.8); g.fillRect(xx + 2, yy - 2.4, 1, 2); g.fillRect(xx + 2.4, yy - 3.2, 1.6, .7); g.fillRect(xx - 1.6, yy + 1, .6, 1.4 + Math.sin(t * 14 + r) * .6); g.fillRect(xx + 1.4, yy + 1, .6, 1.4 - Math.sin(t * 14 + r) * .6); }
      g.fillRect(sx - 4, sy - 1, 9, 2.6); g.fillRect(sx - 5, sy - 3, 2, 3); g.fillRect(sx - 1, sy - 4, 3, 3); g.fillRect(sx - 5, sy + 1.6, 11, .6); g.strokeStyle = '#0a0c1c'; g.lineWidth = .3; g.beginPath(); g.moveTo(sx + 5, sy); g.lineTo(sx + 11, sy - 1.6); g.stroke();
      for (let i = 0; i < 14; i++){ g.fillStyle = i % 3 ? `rgba(255,232,140,${.9 - i * .06})` : `rgba(255,255,255,${.9 - i * .06})`; g.fillRect(sx - 6 - i * 3, sy + Math.sin(i * .8 + t * 6) * 1.4, 1.1, 1.1); } }
    /* edificios de enfronte */
    const ED = [[0, .34, '#141a34'], [.26, .48, '#11162c'], [.58, .3, '#171d38'], [.8, .42, '#121830']];
    for (const [ox, oh, c] of ED){ const ex = fx + ox * fw, ew = fw * .26, eh = fh * oh, ey = fy + fh - eh; R(ex, ey, ew, eh, c); R(ex - 1, ey, ew + 2, 1.4, '#1e2646');
      for (let r = 0; r * 7 + 5 < eh; r++) for (let q = 0; q * 6 + 3 < ew - 2; q++){ const on = rs(ox * 50 + r * 7 + q) > .45; R(ex + 2 + q * 6, ey + 4 + r * 7, 3, 3.4, on ? (rs(r + q + ox * 9) > .5 ? '#ffd890' : '#f8c070') : '#1c2440'); }
      const ly = ey + 3; for (let x = ex + 1, i = 0; x < ex + ew - 1; x += 2.4, i++){ g.fillStyle = ['#ff5a4a', '#ffd23a', '#5ab8ff', '#7aff8a'][i % 4]; g.globalAlpha = .35 + .65 * Math.max(0, Math.sin(t * 3 + i * 1.3 + ox * 9)); g.fillRect(x, ly + Math.sin(i * .9) * .6, 1, 1); } g.globalAlpha = 1; }
    g.restore();
    R(fx + fw / 2 - 1, fy, 2, fh, '#f4f2ee'); R(fx, fy + fh * .55, fw, 1.6, '#f4f2ee'); R(fx - 6, fy + fh + 3, fw + 12, 4, '#e8e4da'); R(fx - 6, fy + fh + 7, fw + 12, 1, 'rgba(0,0,0,.15)');
    for (let i = 0; i < 5; i++){ R(fx - 12 + i * 2.2, fy - 6, 2.2, fh + 14, i % 2 ? '#b83a32' : '#a0302a'); R(fx + fw + 12 - (i + 1) * 2.2, fy - 6, 2.2, fh + 14, i % 2 ? '#b83a32' : '#a0302a'); } R(fx - 14, fy - 8, fw + 28, 2.4, '#8a6a44');
    /* grilanda con luces que pestanexan */
    for (let x = 0; x < W; x += 3){ const y = H * .05 + 2 + Math.sin(x / 22 * Math.PI) ** 2 * 5; R(x, y, 3, 3, (x / 3) % 2 ? '#2a6a3a' : '#3a8a4a');
      if (x % 12 === 0){ const c = ['#ff5a4a', '#ffd23a', '#5ab8ff', '#7aff8a'][(x / 12) % 4], a = .35 + .65 * Math.max(0, Math.sin(t * 3.4 + x * .4)); g.fillStyle = h.rgr(x + 1.5, y + 5, .5, 5, [[0, c + 'aa'], [1, c + '00']]); g.globalAlpha = a; g.fillRect(x - 4, y, 11, 11); g.fillStyle = c; g.beginPath(); g.arc(x + 1.5, y + 5, 1.4, 0, 7); g.fill(); g.globalAlpha = 1; } }
    /* na parede, a foto de familia da cea (a polaroid) e un cadriño */
    { const px = W * .4, py = yb * .44, pw = 34, ph = 30; g.save(); g.translate(px, py); g.rotate(-.06); R(-pw / 2 + 1.5, 1.5, pw, ph, 'rgba(40,20,10,.25)'); R(-pw / 2, 0, pw, ph, '#fbf8f0');
      if (foto11) g.drawImage(foto11, -pw / 2 + 2.5, 2.5, pw - 5, ph - 10); else { g.fillStyle = h.lgr(0, 2, 0, ph - 8, [[0, '#3a3050'], [1, '#c89a6a']]); g.fillRect(-pw / 2 + 2.5, 2.5, pw - 5, ph - 10); for (let i = 0; i < 6; i++){ g.fillStyle = ['#c8302a', '#2a5ab8', '#e8c050', '#2a7a3a', '#8a3a9a', '#e86a8a'][i]; g.beginPath(); g.arc(-pw / 2 + 6 + i * 4.4, ph - 11, 1.8, Math.PI, 0); g.fill(); g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(-pw / 2 + 6 + i * 4.4, ph - 15, 1.4, 0, 7); g.fill(); } }
      g.fillStyle = '#5a4a3a'; g.font = '600 3.4px system-ui'; g.textAlign = 'center'; g.fillText('Nadal 2026 ❤', 0, ph - 2.6); g.fillStyle = '#c8302a'; g.beginPath(); g.arc(0, 1.6, 1.6, 0, 7); g.fill(); g.restore();
      h.rr(W * .08, yb * .3, 22, 18, 1, '#e8d8a8', '#a88a4a', 1); g.fillStyle = h.lgr(0, yb * .3, 0, yb * .3 + 18, [[0, '#9ac0d8'], [1, '#e8d0a0']]); g.fillRect(W * .08 + 2.5, yb * .3 + 2.5, 17, 13); g.fillStyle = '#5a8a4a'; g.beginPath(); g.moveTo(W * .08 + 2.5, yb * .3 + 15.5); g.lineTo(W * .08 + 10, yb * .3 + 8); g.lineTo(W * .08 + 19.5, yb * .3 + 15.5); g.fill(); }
    /* chan de madeira, alfombra e reflexo cálido da árbore */
    h.chan('madeira', yb); const ax = W * .24;
    g.fillStyle = h.rgr(ax, yb + 4, 4, 70, [[0, `rgba(255,210,130,${.32 + .06 * Math.sin(t * 3)})`], [1, 'rgba(255,210,130,0)']]); g.fillRect(0, yb - 80, W * .6, H - yb + 80);
    h.rr(W * .1, yb + 6, W * .8, 14, 3, '#8a2a2a', 'rgba(0,0,0,.3)', .6); for (let x = W * .1 + 4; x < W * .9 - 4; x += 6) R(x, yb + 12, 3, 1.4, '#e8c060');
    /* a árbore, máis grande, con espumillón e luces de cores */
    R(ax - 9, yb - 12, 18, 12, '#c8302a'); R(ax - 9, yb - 12, 18, 2, '#e85a4a'); R(ax - 2, yb - 16, 4, 5, '#5a3a20');
    for (let k = 0; k < 5; k++){ const w = 38 - k * 7, y = yb - 14 - k * 21; g.fillStyle = h.lgr(ax - w, 0, ax + w, 0, [[0, '#1a5a28'], [.5, k % 2 ? '#2a7a3a' : '#308a40'], [1, '#164a22']]); g.beginPath(); g.moveTo(ax - w, y); g.lineTo(ax, y - 30); g.lineTo(ax + w, y); g.fill(); }
    g.strokeStyle = 'rgba(240,210,110,.8)'; g.lineWidth = .9; for (let k = 0; k < 4; k++){ const y = yb - 28 - k * 21, w = 30 - k * 7; g.beginPath(); g.moveTo(ax - w, y); g.quadraticCurveTo(ax, y + 6, ax + w * .9, y - 8); g.stroke(); }
    for (let k = 0; k < 22; k++){ const by = yb - 22 - k * 4.8, bx = ax + Math.sin(k * 2.3) * (30 - k * 1.25); if (k % 3 === 0){ g.fillStyle = ['#c8302a', '#e8c050', '#c8ccd4', '#2a5ab8'][k % 4]; g.beginPath(); g.arc(bx, by, 2.4, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(bx - 1, by - 1.2, .8, .8); }
      const lx = ax + Math.cos(k * 1.7) * (27 - k * 1.15), ly = by - 3, c = ['#ff5a4a', '#ffd23a', '#5ab8ff', '#7aff8a', '#ff9ad8'][k % 5], a = .3 + .7 * Math.max(0, Math.sin(t * 3 + k * 1.9));
      g.globalAlpha = a; g.fillStyle = h.rgr(lx, ly, .3, 4, [[0, c + 'cc'], [1, c + '00']]); g.fillRect(lx - 4, ly - 4, 8, 8); g.fillStyle = c; g.beginPath(); g.arc(lx, ly, 1.1, 0, 7); g.fill(); g.globalAlpha = 1; }
    { const sy = yb - 132, pul = 1 + .12 * Math.sin(t * 4); g.fillStyle = h.rgr(ax, sy, 1, 24 * pul, [[0, 'rgba(255,236,150,.55)'], [1, 'rgba(255,236,150,0)']]); g.fillRect(ax - 30, sy - 30, 60, 60);
      g.strokeStyle = 'rgba(255,240,180,.35)'; g.lineWidth = .6; for (let k = 0; k < 8; k++){ const an = k * Math.PI / 4 + t * .6; g.beginPath(); g.moveTo(ax + Math.cos(an) * 8, sy + Math.sin(an) * 8); g.lineTo(ax + Math.cos(an) * 16 * pul, sy + Math.sin(an) * 16 * pul); g.stroke(); }
      g.fillStyle = '#ffe27a'; g.beginPath(); for (let k = 0; k < 10; k++){ const r = (k % 2 ? 2.6 : 6.6) * pul, an = k * Math.PI / 5 - Math.PI / 2; g.lineTo(ax + Math.cos(an) * r, sy + Math.sin(an) * r); } g.fill(); }
    /* pegadas de bota que brillan: da árbore á fiestra */
    for (let i = 0; i < 7; i++){ const k = i / 6, x = lerp(ax + 34, fx + fw * .3, k), y = yb + 4 + (i % 2) * 5, a = fase(t, .5 + i * .18, .9 + i * .18) * (1 - fase(t, 3.6, 5)) ; if (a <= 0) continue;
      g.fillStyle = `rgba(255,220,120,${a * .3})`; g.beginPath(); g.ellipse(x, y, 5, 2.2, 0, 0, 7); g.fill(); g.fillStyle = `rgba(255,244,190,${a * .85})`; g.beginPath(); g.ellipse(x, y, 2.8, 1.2, 0, 0, 7); g.fill(); g.fillRect(x + 2.6, y - .8, 1.4, 1.6); }
    /* a pila de agasallos (aparecen dun en dun, cun chisquiño) */
    const COR = [['#c8302a', '#f2d060'], ['#2a7a3a', '#f4f0e8'], ['#2a5ab8', '#e8c050'], ['#e8c050', '#c8302a'], ['#8a3a9a', '#f4f0e8'], ['#f4f0e8', '#c8302a'], ['#1e8a8a', '#f2d060'], ['#e86a8a', '#ffffff']];
    const n = Math.min(12, Math.floor(fase(t, .2, 1.6) * 12) + (t > .2 ? 1 : 0));
    for (let i = 0; i < n; i++){ const ti = .2 + i * 1.4 / 12, pop = eo(fase(t, ti, ti + .25)), x = ax - 33 + (i % 6) * 13 + (Math.floor(i / 6) % 2) * 6, y = yb + 3 - Math.floor(i / 6) * 11, [c1, c2] = COR[i % COR.length], w = (11 + (i * 7) % 6) * pop, hh = (9 + (i * 5) % 5) * pop;
      R(x - w / 2 + 1, y - 1, w, 2, 'rgba(40,20,10,.25)'); R(x - w / 2, y - hh, w, hh, c1); R(x - w / 2, y - hh, w, 1.2, 'rgba(255,255,255,.25)'); R(x - 1, y - hh, 2, hh, c2); R(x - w / 2, y - hh / 2 - 1, w, 2, c2);
      g.fillStyle = c2; g.beginPath(); g.ellipse(x - 2, y - hh - 1, 2.2 * pop, 1.4 * pop, -.5, 0, 7); g.ellipse(x + 2, y - hh - 1, 2.2 * pop, 1.4 * pop, .5, 0, 7); g.fill();
      const sp = fase(t, ti, ti + .5); if (sp > 0 && sp < 1){ g.fillStyle = `rgba(255,240,170,${1 - sp})`; for (let k = 0; k < 6; k++){ const an = k * Math.PI / 3, r = 4 + sp * 10; g.fillRect(x + Math.cos(an) * r - .7, y - hh / 2 + Math.sin(an) * r - .7, 1.4, 1.4); } } }
    /* a mesiña co prato de galletas (só migallas!), o vaso de leite baleiro e a cenoria trincada */
    { const tx = W * .5, ty = yb - 22; R(tx - 14, ty, 28, 3, '#8a5a34'); R(tx - 14, ty, 28, 1, '#a87a4a'); R(tx - 11, ty + 3, 2.4, 19, '#6a4024'); R(tx + 8.6, ty + 3, 2.4, 19, '#6a4024');
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(tx - 4, ty - .6, 8, 2, 0, 0, 7); g.fill(); g.strokeStyle = '#4a6ab8'; g.lineWidth = .5; g.stroke();
      for (const [dx, dy] of [[-7, -1.2], [-4, -.6], [-2, -1.4], [0, -.8], [-5, -1.8]]) R(tx + dx, ty + dy, .9, .7, '#c8904a');
      g.beginPath(); g.arc(tx - 1, ty - 1.6, 2, Math.PI * 1.1, Math.PI * 1.9); g.fillStyle = '#d8a058'; g.fill();
      g.fillStyle = 'rgba(230,240,250,.75)'; g.fillRect(tx + 6, ty - 8, 4.6, 8); g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(tx + 6, ty - 1.6, 4.6, 1.6); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(tx + 6, ty - 8, .8, 8);
      g.fillStyle = '#f08a2a'; g.beginPath(); g.moveTo(tx + 13, ty - .4); g.lineTo(tx + 20, ty - 1.4); g.lineTo(tx + 13, ty - 2.6); g.fill(); g.fillStyle = '#3a8a3a'; g.fillRect(tx + 11.4, ty - 2.4, 1.8, 2); }
    /* Leo cara á fiestra, de puntillas; no mellor momento vólvese… e xa pasou */
    const lx = lerp(W * .42, fx + fw * .42, eio(fase(t, 1.1, 2.4))), lk = NPR.kh('leo'), punt = t > 2.4 && t < 3.6 ? Math.abs(Math.sin(t * 6)) * 2.4 : 0, LA = 74 * lk;
    g.fillStyle = 'rgba(40,20,10,.3)'; g.beginPath(); g.ellipse(lx, yb + 3, LA * .22, 2.4, 0, 0, 7); g.fill();
    g.imageSmoothingEnabled = false; NPR.pon(g, NPR.nadal('leo', 0, t > 3 ? 'susto' : 'risa', t < 2.4 ? Math.floor(t * 6) % 4 : Math.floor(t * 3) % 4, t > 3.2 ? 'brazoArriba' : null), lx, yb + 2 - punt, LA); g.imageSmoothingEnabled = true;
    if (t > 2.4){ const a = fase(t, 2.4, 2.7), s = 1 + .2 * Math.sin(fase(t, 2.4, 2.9) * Math.PI); g.save(); g.globalAlpha = a; g.translate(fx + fw / 2, fy + fh + 26); g.scale(s, s); g.rotate(Math.sin(t * 5) * .04);
      g.fillStyle = '#c8302a'; g.font = '900 16px "Baloo 2", system-ui'; g.textAlign = 'center'; g.lineWidth = 3.4; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.strokeText('Jo, jo, jo!', 0, 0); g.fillText('Jo, jo, jo!', 0, 0); g.restore();
      g.globalAlpha = a * (1 - fase(t, 3.6, 4.4)); g.fillStyle = '#ffe27a'; g.font = '800 7px "Baloo 2", system-ui'; g.textAlign = 'center'; g.lineWidth = 2; g.strokeStyle = '#1a1030'; g.strokeText('tilín, tilín…', fx + fw * .4, my + 16); g.fillText('tilín, tilín…', fx + fw * .4, my + 16); g.globalAlpha = 1; }
    h.globo('Papá Noel?! Onde estás?', lx, yb - LA - 6, '#fff', fase(t, 3.4, 3.7));
    return ['Atopeinos todos!', 'Pero a Papá Noel… ninguén o viu.', 'rgba(150,170,255,.06)', [lx, yb - 34]]; },
};

const CONF = Array.from({length: 80}, (_, i) => ({x: rs(i), v: .25 + rs(i + 100) * .4, f: rs(i + 200) * 6, c: ['#ffd23a', '#ff6a5a', '#7ac8ff', '#9affc0', '#ff9ad8', '#ffffff'][i % 6], s: .8 + rs(i + 300) * .8}));

NP.final = (el, n, res) => new Promise(fin => {
  const esc = ESC[n]; if (!esc){ fin(); return; }
  el.innerHTML = `<div class="final-esc"><canvas aria-label="Escena final"></canvas><button class="saltar">Saltar ▸</button></div>`;
  const cv = el.querySelector('canvas'), g = cv.getContext('2d'), wrap = el.querySelector('.final-esc');
  let W = 200, H = 300; const dpr = Math.min(3, devicePixelRatio || 2);
  const mide = () => { const r = wrap.getBoundingClientRect(); const cw = Math.max(200, r.width), ch = Math.max(240, r.height); W = 200; H = Math.round(clamp(200 * ch / cw, 220, 420)); const s = Math.min(cw / W, ch / H); cv.style.width = Math.round(W * s) + 'px'; cv.style.height = Math.round(H * s) + 'px'; cv.width = Math.round(W * s * dpr); cv.height = Math.round(H * s * dpr); };
  mide(); addEventListener('resize', mide);
  let t0 = 0, raf = 0, acabou = false;
  const remata = () => { if (acabou) return; acabou = true; cancelAnimationFrame(raf); removeEventListener('resize', mide); fin(); };
  el.querySelector('.saltar').onclick = remata;
  wrap.addEventListener('pointerdown', e => { if (e.target.tagName !== 'BUTTON' && t0 && performance.now() - t0 > 1200) remata(); });
  const marco = () => {
    const now = performance.now(); if (!t0) t0 = now; const t = window.__ftFix !== undefined ? window.__ftFix : Math.min(DUR + .1, (now - t0) / 1000);
    const S = cv.width / W; g.setTransform(S, 0, 0, S, 0, 0); g.imageSmoothingEnabled = true;
    g.fillStyle = '#120c08'; g.fillRect(0, 0, W, H);
    /* cámara: achégase ao momento do logro (o foco calcúlase no marco anterior) */
    const z = 1 + .09 * eio(fase(t, 2.3, DUR)), [fx, fy] = marco.foco || [W / 2, H / 2];
    g.save(); g.translate(fx, fy); g.scale(z, z); g.translate(-fx, -fy);
    const h = axudas(g, W, H, t); let r = ['', '', null, null];
    try { r = esc(h, res) || r; } catch (e){ console.error(e); }
    marco.foco = r[3];
    g.restore(); g.setTransform(S, 0, 0, S, 0, 0); g.shadowColor = 'transparent';
    /* luz da escena e viñeta */
    if (r[2]){ g.fillStyle = r[2]; g.fillRect(0, 0, W, H); }
    const vg = g.createRadialGradient(W / 2, H * .55, Math.min(W, H) * .35, W / 2, H * .55, Math.max(W, H) * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    /* confeti con xiro e destellos */
    const k = fase(t, 2.2, 2.6); if (k > 0) for (const p of CONF){ const y = ((t - 2.2) * p.v * H * .5 + p.f * 20) % (H + 20) - 10, x = p.x * W + Math.sin(t * 3 + p.f) * 6, gi = Math.sin(t * 6 + p.f);
      g.fillStyle = p.c; g.save(); g.translate(x, y); g.rotate(t * 4 + p.f); g.scale(1, Math.abs(gi) + .15); g.fillRect(-1.8 * p.s, -.9 * p.s, 3.6 * p.s, 1.8 * p.s); g.restore(); }
    /* franxas de cine */
    const fb = eo(fase(t, 0, .6)) * H * .045; g.fillStyle = '#000'; g.fillRect(0, 0, W, fb); g.fillRect(0, H - fb, W, fb);
    /* rótulo */
    const a = eo(fase(t, 2.4, 2.9)); if (a > 0){ g.save(); g.globalAlpha = clamp(a); const y = H * .11 + (1 - a) * -20, s = .7 + .3 * eo(fase(t, 2.4, 3.1)) + Math.sin(fase(t, 2.6, 3.2) * Math.PI) * .06;
      g.translate(W / 2, y); g.scale(s, s);
      g.font = '900 18px "Baloo 2", system-ui, sans-serif'; const ka = Math.min(1, (W - 14) / g.measureText(r[0]).width); g.font = `900 ${Math.floor(18 * ka)}px "Baloo 2", system-ui, sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = 'rgba(30,16,6,.9)'; g.strokeText(r[0], 0, 0);
      const gr = g.createLinearGradient(0, -9, 0, 9); gr.addColorStop(0, '#fff6b8'); gr.addColorStop(.5, '#ffd23a'); gr.addColorStop(1, '#ff9a2a'); g.fillStyle = gr; g.fillText(r[0], 0, 0);
      g.font = 'bold 9px "Atkinson Hyperlegible", system-ui, sans-serif'; const kb = Math.min(1, (W - 14) / g.measureText(r[1]).width); g.font = `bold ${(9 * kb).toFixed(1)}px "Atkinson Hyperlegible", system-ui, sans-serif`; g.lineWidth = 3.5; g.strokeText(r[1], 0, 16); g.fillStyle = '#ffffff'; g.fillText(r[1], 0, 16); g.restore(); }
    if (t > DUR && window.__ftFix === undefined){ remata(); return; }
    raf = requestAnimationFrame(marco);
  };
  raf = requestAnimationFrame(marco);
});
}

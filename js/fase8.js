/* Fase 8 — Isa: «With the music, with the lights!»
   Arcade de avance lateral (estilo recreativa): Isa volve da Porta do Sol (Libros para Soñar) á casa,
   á Travesía, onde a agardan Isidro e Sofía. Traxecto real:
   Porta do Sol → Príncipe → Farola de Urzaiz → (Colón e Gran Vía → Venezuela e Pizarro) ou (Urzaiz → Vialia → Urzaiz) → Llorones → Travesía.
   Sen pelexas: o botón azul pide paso con boas maneiras, cura costas e colle cousas; o vermello salta.
   Os dous á vez, coa barra Fisio chea: Isa vólvese ninja branca e pasa voando. */
{
const NIV8 = {
  facil:  {tempo: 250, dano: .65, dens: .7, vel: .9},
  normal: {tempo: 205, dano: 1, dens: 1, vel: 1},
  dificil:{tempo: 180, dano: 1.35, dens: 1.25, vel: 1.12},
};
const W = 192, H = 168, K = 4;          // pantalla lóxica (como unha recreativa) e escala do lenzo
const CHAN = 104, Y0 = 112, Y1 = 163, TOPX = 112;   // TOPX: ceo e pisos de máis por riba (en vertical)   // liña das fachadas e franxa por onde se camiña (pés)
/* tramos do traxecto, de esquerda a dereita */
const TRAMOS = {
  sol:       {nome: 'Porta do Sol', len: 430, estilo: 'praza'},
  principe:  {nome: 'Rúa do Príncipe', len: 1120, estilo: 'pedra'},
  farola:    {nome: 'Farola de Urzaiz', len: 340, estilo: 'praza'},
  colon:     {nome: 'Colón', len: 440, estilo: 'pedra'},
  granvia:   {nome: 'Gran Vía', len: 1000, estilo: 'moderno'},
  venezuela: {nome: 'Venezuela e Pizarro', len: 720, estilo: 'moderno'},
  urzaiz:    {nome: 'Rúa Urzaiz', len: 680, estilo: 'pedra'},
  vialia:    {nome: 'Praza de Vialia', len: 820, estilo: 'vialia'},
  urzaiz2:   {nome: 'Urzaiz, cara a Llorones', len: 520, estilo: 'moderno'},
  llorones:  {nome: 'Cruce de Llorones', len: 320, estilo: 'cruce'},
  travesia:  {nome: 'Travesía', len: 400, estilo: 'pedra'},
};
const RUTAS = {comun: ['sol', 'principe', 'farola'], gv: ['colon', 'granvia', 'venezuela', 'llorones', 'travesia'], uz: ['urzaiz', 'vialia', 'urzaiz2', 'llorones', 'travesia']};

/* ---- letra de recreativa (5x7) ---- */
const GL = {
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30], E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17], I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31], M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16], Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17], Y: [17, 17, 10, 4, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
  0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2],
  5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12],
  '!': [4, 4, 4, 4, 4, 0, 4], '?': [14, 17, 1, 2, 4, 0, 4], '.': [0, 0, 0, 0, 0, 12, 12], ',': [0, 0, 0, 0, 12, 4, 8], ':': [0, 12, 12, 0, 12, 12, 0], '-': [0, 0, 0, 31, 0, 0, 0],
  "'": [4, 4, 8, 0, 0, 0, 0], '/': [1, 1, 2, 4, 8, 16, 16], '>': [0, 4, 2, 31, 2, 4, 0], '<': [0, 4, 8, 31, 8, 4, 0], '·': [0, 0, 0, 4, 0, 0, 0], '+': [0, 4, 4, 31, 4, 4, 0],
  '¡': [4, 0, 4, 4, 4, 4, 4], '¿': [4, 0, 4, 8, 16, 17, 14], '%': [24, 25, 2, 4, 8, 19, 3], '"': [10, 10, 0, 0, 0, 0, 0], '^': [4, 10, 17, 0, 0, 0, 0], 'v': [0, 0, 0, 17, 10, 4, 0],
};
const ACENTO = {'Á': 'A', 'É': 'E', 'Í': 'I', 'Ó': 'O', 'Ú': 'U', 'Ñ': 'N', 'Ü': 'U'};

if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r){ r = Math.min(+r || 0, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
NP.xogos[8] = function(cont, api){
  const N = NIV8[api.nivel] || NIV8.normal;
  cont.innerHTML = `
    <div class="hud hud8 arcade8"><div><small>FASE 8</small><b id="h-tramo">PORTA DO SOL</b></div></div>
    <div class="pantalla"><div class="lenzo"><canvas width="${W * K}" height="${H * K}" style="aspect-ratio:${W}/${H}" aria-label="Isa camiña polas rúas de Vigo iluminadas cara á casa"></canvas></div></div>
    <div class="pad8 arcade">
      <div class="dpad" aria-label="Mando de dirección"><i class="u"></i><i class="r"></i><i class="d"></i><i class="l"></i><span class="c"></span></div>
      <div class="botons8">
        <button class="b8 az" aria-label="Acción"><span></span><small>ACCIÓN<i class="tecla">Z</i></small></button>
        <button class="b8 ve" aria-label="Salto"><span></span><small>SALTO<i class="tecla">X</i></small></button>
      </div>
    </div>`;
  const cv = cont.querySelector('canvas'), g = cv.getContext('2d'), lenzo = cont.querySelector('.lenzo'), pant = cont.querySelector('.pantalla');
  const $h = id => cont.querySelector('#' + id);
  g.imageSmoothingEnabled = false;
  const mk = NPR.mk, cla = NPR.cla, esc = NPR.esc, mix = NPR.mix;
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const rnd = n => Math.random() * n | 0, ch = a => a[rnd(a.length)], ra = (a, b) => a + Math.random() * (b - a);
  let semente = 11; const srnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647, sch = a => a[Math.floor(srnd() * a.length)];
  const LUZ = ['#fff4b0', '#ffd23a', '#ff8a5a', '#ff5a8a', '#8ad0ff', '#b8ff9a'];
  /* debuxa un sprite (HD ou x2) ao seu tamaño lóxico, cos pés en (x, y) */
  let ALT = 0;   // ceo de máis por riba cando a pantalla é vertical
  const D = (im, x, y, s = 1, flip = false, alpha = 1) => {
    const w = (im.w2 || im.width) * s, h = (im.h2 || im.height) * s;
    if (alpha < 1) g.globalAlpha = alpha;
    if (flip){ g.save(); g.translate(Math.round(x * 2) / 2, 0); g.scale(-1, 1); g.drawImage(im, -w / 2, Math.round((y - h) * 2) / 2, w, h); g.restore(); }
    else g.drawImage(im, Math.round((x - w / 2) * 2) / 2, Math.round((y - h) * 2) / 2, w, h);
    if (alpha < 1) g.globalAlpha = 1;
  };

  /* ---- texto de recreativa ---- */
  const txt = (s, x, y, o = {}) => {
    const d = o.d || 1, cor = o.cor || '#ffffff', sm = o.sombra === undefined ? '#1a0e2a' : o.sombra, q = o.q || g;
    s = String(s).toUpperCase(); const w = [...s].length * 6 * d - d;
    let x0 = o.al === 'c' ? x - w / 2 : o.al === 'd' ? x - w : x;
    const pinta = (ox, oy, c) => { q.fillStyle = c; let xx = x0 + ox;
      for (const chr of s){ const base = ACENTO[chr] || chr, gl = GL[base];
        if (gl) for (let r = 0; r < 7; r++){ const b = gl[r]; for (let c2 = 0; c2 < 5; c2++) if (b & (16 >> c2)) q.fillRect(xx + c2 * d, y + oy + r * d, d, d); }
        if (ACENTO[chr]){ if (chr === 'Ñ'){ q.fillRect(xx, y + oy - 2 * d, d, d); q.fillRect(xx + d, y + oy - 3 * d, 2 * d, d); q.fillRect(xx + 3 * d, y + oy - 2 * d, d, d); }
          else if (chr === 'Ü'){ q.fillRect(xx + d, y + oy - 2 * d, d, d); q.fillRect(xx + 3 * d, y + oy - 2 * d, d, d); }
          else { q.fillRect(xx + 3 * d, y + oy - 3 * d, d, d); q.fillRect(xx + 2 * d, y + oy - 2 * d, d, d); } }
        xx += 6 * d; } };
    if (sm){ pinta(d, d, sm); if (o.contorno){ pinta(-d, 0, sm); pinta(d, 0, sm); pinta(0, -d, sm); pinta(0, d, sm); } }
    if (o.degrade){ const gr = q.createLinearGradient(0, y, 0, y + 7 * d); o.degrade.forEach((c, i) => gr.addColorStop(i / (o.degrade.length - 1), c)); pinta(0, 0, gr); }
    else pinta(0, 0, cor);
    return w;
  };

  /* ======================= PERSONAXES (o mesmo estilo de boneco do resto do xogo, de perfil) ======================= */
  const TT = NPR.T; let nId = 0;
  const PEL = ['#f6d1b2', '#f0c4a0', '#e8b890', '#d4a07a', '#a8704a', '#8a5a3a'], CAB = ['#2a1a12', '#4a2c1c', '#6a4228', '#9a6a3a', '#c8a060', '#8a8480', '#c8c4c0', '#1a1210'];
  const ROUPA = ['#2a3a6a', '#8a2a2a', '#3a6a4a', '#6a4a3a', '#c8a878', '#2a2a32', '#6a3a7a', '#c86a2a', '#2a6a7a', '#e8e0d0', '#b8384a', '#4a5a8a', '#d8a030', '#3a8a8a'];
  const ABRIGO = ['#b8925a', '#2a3048', '#1e1e24', '#8a2a2a', '#2e4a3a', '#6a5a4a', '#4a3a5a', '#c8c0b0', '#3a5a8a'];
  const LA = ['#d8303a', '#2a70d0', '#ffd23a', '#2a8a4a', '#e8508a', '#f4f0e6', '#8a4ac8', '#e87a2a', '#3ab8c8'];
  const novoT = (o = {}) => { const id = 'v8p' + (nId++), muller = o.muller != null ? o.muller : Math.random() < .5, hair = o.hair || ch([...CAB, '#a8401e', '#d8b060', '#3a2a22']);
    const r = () => Math.random(), vello = r() < .2;
    TT[id] = Object.assign({skin: ch(PEL), hair: vello ? ch(['#a8a4a0', '#c8c4c0', '#e8e4e0']) : hair, ollo: ch(['#4a3020', '#3a5a7a', '#4a6a3a', '#2a1a12']), muller,
      pelo: muller ? ch(['longo', 'melena', 'recollido', 'rizo', 'loura', 'longoRaia', 'melena']) : vello ? ch(['gris', 'degradado']) : ch(['revolto', 'degradado', 'tupe', 'gris', 'rizo', 'bebe']),
      top: ch(ROUPA), manga: 'longa', baixo: ch(['#2a2a32', '#3a3a4a', '#4a3a2a', '#28304a', '#5a4a3a', '#6a2a2a', '#3a5a8a', '#c8b898']), zap: ch(['#2a1a12', '#1a1a1a', '#5a3a22', '#e8e0d0', '#8a2a2a', '#f4f4f4']),
      colo: ch(['barco', 'v', 'polo', 'camisa', 'traxe']), camisa: '#ffffff',
      abrigo: r() < .42 ? ch(ABRIGO) : null, bufanda: r() < .4 ? ch(LA) : null, bufanda2: ch(LA),
      gorro: r() < .2 ? ch(LA) : null, boina: !muller && vello && r() < .5 ? ch(['#3a3a42', '#5a4a3a', '#2a3a5a']) : null, sombreiro: !muller && r() < .08 ? ch(['#3a3a42', '#5a3a22']) : null,
      mochila: r() < .12 ? ch(['#2a6a7a', '#d8303a', '#3a3a48', '#e8c860']) : null, auriculares: !vello && r() < .12 ? ch(['#f4f4f4', '#1a1a1a', '#e8508a']) : null,
      corpulento: r() < .2, saia: muller && r() < .3 ? ch(['#2a2a32', '#6a2a3a', '#3a4a6a', '#8a6a3a']) : null, medias: '#2a2228',
      lentes: r() < .22 ? {c: ch(['#2a1e18', '#6a4a8a', '#8a2a2a', '#c8a040']), f: 'rect'} : null, barba: !muller && r() < .3 ? hair : null, barbaGris: '#a8a098', rugas: vello,
      talla: r() < .12 ? 'nena' : undefined, labios: muller && r() < .5 ? ch(['#b8343c', '#c8506a', '#a8404a']) : undefined}, o);
    if (TT[id].gorro || TT[id].sombreiro) TT[id].boina = null;
    if (TT[id].pelo === 'gris' && !vello){ TT[id].hair = '#a8a4a0'; TT[id].hl = '#d8d4d0'; }
    TT[id].hl = cla(TT[id].hair, .3);
    return id; };
  const LIMPO = {abrigo: null, bufanda: null, gorro: null, boina: null, sombreiro: null, mochila: null, auriculares: null, corpulento: false, saia: null, lentes: null, barba: null, talla: undefined};
  const PF = (id, o) => NPR.perfil(id, Object.assign({chave: 1}, o));
  /* bolsas e paquetes que leva a xente (debuxados na man de diante) */
  const BOLSAS = ['#d8303a', '#2a70d0', '#e8c860', '#2a8a4a', '#ffffff', '#c84aa8'];
  const bolsaMan = c => (F, m) => { if (m.ac) return; const [x, y] = m.man; F.B(x - 2.5, y + 1.5, 6, 7, c, 1); F.R(x - 2, y + 2, 1, 5, cla(c, .25)); F.R(x - 1.5, y - .5, .5, 2.5, '#3a3a42'); F.R(x + 1.5, y - .5, .5, 2.5, '#3a3a42');
    if (c === '#ffffff'){ F.R(x - 2.5, y + 4, 6, 1.5, '#2a8a4a'); } else F.p(x + .5, y + 4, '#ffffff'); };
  const gorroNadal = (F, m) => { const {MB, cr} = m; if (!MB) return;
    MB((x, y) => (cr(x, y, 1.1) && y < m.y0 + 7.5) || (x >= 2 && x < 9 && Math.abs(y - (m.y0 + 2 + (9 - x) * .45)) < 1.8 - (9 - x) * .12), '#d8303a', 1, m.y0 - 2, 27, m.y0 + 9, 13, m.y0 + 2, 10, 6);
    MB((x, y) => cr(x, y, 1.12) && y >= m.y0 + 5.6 && y < m.y0 + 8.4, '#f8f4ec', 3, m.y0 + 5, 27, m.y0 + 9, 14, m.y0 + 6, 10, 3); F.E(2.4, m.y0 + 5.6, 1.9, 1.9, '#ffffff'); };
  const xunta = (...fs) => (F, m) => fs.forEach(f => f && f(F, m));
  /* catro pasos de camiñar dunha persoa */
  const anda = (id, extra, k0 = 'p') => [0, 1, 2, 3].map(k => PF(id, {k, extra, chave: k0}));

  /* Isa: bolsa rosa de Libros para Soñar ao lombo */
  const bolsaIsa = (F, m) => { const yb = m.yL - 3;
    for (let s = 0; s < 1; s += .07) F.p(17 - s * 6, m.yT + .5 + s * (yb - m.yT), '#7a3a5a');
    F.B(6.5, yb, 7, 8.5, '#f2a0c0', 1.5); F.R(7.5, yb + 1, 1.5, 6.5, '#f8c4d8'); F.R(8, yb + 3.5, 4.5, 2.5, '#ffffff'); F.R(8.5, yb + 4, 3.5, .5, '#3a6ab8'); F.p(9.5, yb + 5, '#e8508a'); F.p(10.5, yb + 5, '#ffd23a'); };
  /* Isa ninja: traxe branco, capucha, cinto negro e cinta na fronte */
  const NIN = {top: '#f6f8ff', baixo: '#eef2fc', zap: '#e4e8f8', manga: 'longa', colo: 'barco', patron: null, pelo: 'bebe', bufanda: null, abrigo: null};
  const OURO = '#f2c14e';
  const ninxa = (F, m) => {
    const {MB, cr} = m, ey = m.ey, y0 = m.y0;
    /* capucha de tea: cobre a cabeza, o nariz e a boca e cae sobre os ombros; só deixa ver os ollos */
    const fr = y => 25.8 + (y > y0 + 14.5 && y < y0 + 19.8 ? Math.sin((y - y0 - 14.5) / 5.3 * Math.PI) * 2.2 : 0) - (y > y0 + 20.5 ? (y - y0 - 20.5) * 1.7 : 0);
    const capu = (x, y) => (cr(x, y, 1.06) || (x >= 12 && y >= y0 + 4 && y <= y0 + 24 && x <= fr(y)));
    const fenda = (x, y) => x >= 18.8 && x <= 26 && y >= ey - 2.4 && y <= ey + 3.9;
    MB((x, y) => capu(x, y) && !fenda(x, y), '#f4f6ff', 2, y0, 30, m.yT + 1, 15, y0 + 9, 12, 13);
    F.R(14.6, y0 + 22, 5, 2.5, '#e4e8f6');   // pescozo envolto
    MB((x, y) => capu(x, y) && !fenda(x, y) && x < 11.5 + Math.sin(y * .4), '#d6def6', 2, y0, 13, m.yT + 3, 0, 0, 1, 1, true);
    for (const [a0, a1, r0] of [[2.1, 3.6, 8.2], [2.3, 3.3, 6]]) for (let a = a0; a < a1; a += .06){ const x = 15 + Math.cos(a) * r0, y = m.cy + Math.sin(a) * r0 * 1.1 + 2; if (capu(x, y) && !fenda(x, y)) F.p(x, y, '#c4cdea'); }
    for (let y = y0 + 15; y < y0 + 23; y += 2.4) for (let x = 19; x < fr(y) - .5; x += .5) if (((x * 2) | 0) % 2) F.p(x, y, '#dde3f6');
    F.R(18.6, ey - 2.9, 7.6, .6, OURO); F.R(18.6, ey + 3.9, 7.6, .6, OURO); F.R(18.6, ey - 2.9, .6, 7.4, OURO);
    /* cinta vermella na fronte, co nó atrás e unha xema azul */
    MB((x, y) => cr(x, y, 1.15) && y >= y0 + 4.6 + (x - 5) * .1 && y <= y0 + 6.9 + (x - 5) * .1, '#e8303a', 2, y0 + 3, 28, y0 + 10, 14, y0 + 5, 10, 3);
    F.E(4.4, y0 + 7, 1.8, 1.6, '#c8202a'); F.E(23.6, y0 + 6.6, 1.2, 1.2, '#4ac0ff'); F.p(23.3, y0 + 6.1, '#e8fbff');
    /* solapas en V con ribete dourado e camiseta azul por dentro */
    F.R(17.5, m.yT + .5, 2.5, 2, '#2a4a9a');
    for (let s = 0; s <= 1; s += .05){ F.p(16 + s * 4.6, m.yT + 1 + s * 7.5, OURO); F.p(16.5 + s * 4.6, m.yT + 1 + s * 7.5, cla(OURO, .35)); }
    F.p(18.6, m.yT + 4, '#fff6c0'); F.p(18.1, m.yT + 4.5, OURO); F.p(19.1, m.yT + 4.5, OURO); F.p(18.6, m.yT + 5, '#fff6c0');
    /* cinto negro con ribetes dourados e cintas curtas atrás */
    F.R(11.4, m.yL - 3, 9.6, 2.2, '#1a1a22'); F.R(11.4, m.yL - 3, 9.6, .5, OURO); F.R(11.4, m.yL - 1.3, 9.6, .4, OURO);
    F.p(11, m.yL - 2.5, '#2a2a34'); for (const dx of [0, .9]) for (let y = 0; y < 4; y += .5) F.p(10.6 - dx - y * .3, m.yL - 2 + y, y >= 3.5 ? OURO : '#e8303a');
    /* puños dourados e vendas nas canelas */
    const [hx, hy] = m.man; F.R(hx - 1.8, hy - 2.6, 3.6, .7, OURO);
    for (let i = 0; i < 3; i++) F.R(13.5 + (m.k === 0 ? 2 : m.k === 2 ? -2 : 0), m.yZ - 4 + i * 1.2, 4.2, .5, '#c8d0e8');
  };
  const IS = {
    anda: anda('isa', bolsaIsa, 'isa'), quieta: PF('isa', {accion: 'quieta', extra: bolsaIsa}),
    salto: PF('isa', {accion: 'salto', extra: bolsaIsa}), accion: PF('isa', {accion: 'accion', expr: 'risa', extra: bolsaIsa}),
    rehab: PF('isa', {accion: 'rehab', extra: bolsaIsa}), golpe: PF('isa', {accion: 'golpe', expr: 'berro', extra: bolsaIsa}),
    ninxa: [0, 1, 2, 3].map(k => PF('isa', {k, t: NIN, extra: ninxa, chave: 'n'})), ninxaSalto: PF('isa', {accion: 'salto', t: NIN, extra: ninxa, chave: 'n'}),
    ninxaAccion: PF('isa', {accion: 'accion', t: NIN, extra: ninxa, chave: 'n'}),
    victoria: NPR.sprite('isa', 0, 'risa', 0, 'victoria'),
  };

  /* xente de Vigo: unha reserva de persoas variadas (con pasos xa feitos) */
  const POBO = [];
  for (let i = 0; i < 26; i++){ const id = novoT(), b = Math.random() < .7 ? ch(BOLSAS) : null, gorro = Math.random() < .22;
    const ex = xunta(b && bolsaMan(b), gorro && gorroNadal);
    POBO.push({id, anda: anda(id, ex), quieta: PF(id, {accion: 'quieta', extra: ex}), risa: PF(id, {accion: 'quieta', expr: 'risa', extra: ex}), berro: PF(id, {accion: 'golpe', expr: 'berro', extra: ex})}); }
  /* disfraces de Nadal para as familias (reno, Papá Noel, rei mago, boneco de neve) */
  const DISF = [
    {o: {top: '#8a5a34', baixo: '#6a4a2a', zap: '#3a2a1a', colo: 'barco'}, ex: (F, m) => { for (const [x, s] of [[12, -1], [18, 1]]){ F.R(x, m.y0 - 4, 1.5, 6, '#c8a070'); F.R(x + s * 2 - (s < 0 ? 1 : 0), m.y0 - 3, 2, 1.5, '#c8a070'); F.R(x + s * 1.5, m.y0 - 6, 1.5, 2.5, '#c8a070'); } F.E(26, m.ey + 3.5, 1.6, 1.6, '#e8303a'); }},
    {o: {top: '#d8303a', baixo: '#d8303a', zap: '#1a1a1a', barba: '#f4f4f4', barbaGris: '#ffffff', pelo: 'gris', hair: '#e8e8e8', muller: false, colo: 'barco'}, ex: (F, m) => { gorroNadal(F, m); F.R(11, m.yL - 3, 11, 2, '#1a1a1a'); F.R(18, m.yL - 3, 2, 2, '#ffd23a'); F.R(19, m.yT, 3, m.th - 3, '#ffffff'); }},
    {o: {top: '#6a2a8a', baixo: '#3a1a5a', colo: 'v'}, ex: (F, m) => { F.R(9, m.y0 + 1, 13, 3, '#ffd23a'); for (const x of [9, 13.5, 18]) F.R(x, m.y0 - 1.5, 3, 2.5, '#ffd23a'); F.p(15, m.y0 + 2, '#e8303a'); F.B(5, m.yT, 8, m.th + 6, '#8a1a2a', 2); F.R(11, m.yT, 11, 1.5, '#ffd23a'); }},
    {o: {top: '#f4f4fa', baixo: '#f4f4fa', zap: '#1a1a1a', colo: 'barco', muller: false, pelo: 'revolto', hair: '#2a1a12'}, ex: (F, m) => { F.R(10, m.y0 - 3, 11, 6, '#1a1a1a'); F.R(7, m.y0 + 2.5, 18, 1.5, '#1a1a1a'); F.R(11, m.y0 + 1, 10, 1, '#d8303a'); F.R(12, m.yT - .5, 11, 2.5, '#d8303a'); F.R(8, m.yT + .5, 4, 6, '#d8303a'); for (let y = m.yT + 4; y < m.yL; y += 3.5) F.R(20, y, 1.5, 1.5, '#1a1a1a'); F.R(26, m.ey + 3, 3, 1, '#f08a2a'); }},
  ];
  const FAM = DISF.map(d => [0, 1].map(j => { const id = novoT(Object.assign({}, LIMPO, d.o, j ? {talla: 'neno', pelo: 'rizosNeno'} : {})); return {id, anda: anda(id, d.ex), risa: PF(id, {accion: 'quieta', expr: 'risa', extra: d.ex})}; }));
  /* avós encurvados (dóenlles as costas): a superfisio de Isa endereítaos */
  /* corpo dobrado cara adiante desde a cadeira (dor de costas) */
  const dobra = (sp, id, ang) => { const m = NPR.medidas(id), hy = m.yL - .5, ox = 6, c = NPR.hdCanvas(46, 50), q = c.getContext('2d');
    const ar = NPR.recorta(sp, 0, 0, 34, hy), ab = NPR.recorta(sp, 0, hy, 34, 50 - hy);
    q.drawImage(ab, ox, hy, 34, 50 - hy);
    q.save(); q.translate(ox + 15.5, hy); q.rotate(ang); q.drawImage(ar, -15.5, -hy, 34, hy); q.restore();
    /* bastón ata o chan, diante */
    q.fillStyle = '#4a1a24'; q.fillRect(ox + 27, hy - 2, 1.5, 50 - hy + 1); q.fillStyle = '#8a3a44'; q.fillRect(ox + 27.5, hy - 2, .5, 50 - hy); q.fillStyle = '#f2c14e'; q.fillRect(ox + 26, hy - 3, 3, 1.2);
    return c; };
  const AVOS = [0, 1, 2].map(j => { const muller = j === 1, id = novoT({...LIMPO, muller, pelo: muller ? 'recollido' : 'gris', hair: muller ? '#c8c4c0' : '#b8b4b0', hl: '#e8e4e0', rugas: true, baston: true, bufanda: ch(LA), abrigo: muller ? null : ch(['#4a4038', '#2a3048']), top: ch(['#6a5a4a', '#4a5a6a', '#7a4a5a']), colo: muller ? 'v' : 'camisa', camisa: '#e8e0d0'});
    const boina = muller ? null : (F, m) => { F.B(8, m.y0 + 2, 17, 4, '#4a3a2a', 2); F.R(23, m.y0 + 4, 3, 1, '#4a3a2a'); };
    const dor = (F, m) => { boina && boina(F, m); F.R(26, m.y0 + 2, 1, 4, '#e8303a'); F.R(28, m.y0 + 3, 1, 3, '#e8303a'); };
    return {id, dor: [0, 2].map(k => dobra(PF(id, {k, expr: 'berro', extra: dor, chave: 'd'}), id, .68)), ben: PF(id, {accion: 'quieta', expr: 'risa', extra: boina, chave: 'b'}), anda: anda(id, boina, 'a')}; });
  /* Carmen Fuen, cargada de compras */
  const CARMEN = (() => { const id = novoT({...LIMPO, muller: true, pelo: 'loura', hair: '#b8864a', abrigo: '#c8a070', bufanda: '#e8508a', bufanda2: '#ffffff', labios: '#c8203a', zap: '#1a1a1a', baixo: '#2a2a32', lentes: {c: '#1a1a1a', f: 'rect'}});
    const compras = (F, m) => { if (m.ac === 'salto') return; const [x, y] = m.man;
      for (const [dx, dy, c, w, h] of [[-4, 2, '#d8303a', 6, 8], [-.5, 3, '#ffffff', 6, 9], [3, 1.5, '#2a70d0', 5, 7], [6, 2.5, '#c84aa8', 5, 6]]){ F.B(x + dx - w / 2, y + dy, w, h, c, 1); F.R(x + dx - 1, y + dy - 1.5, .5, 2, '#3a3a42'); F.R(x + dx + 1, y + dy - 1.5, .5, 2, '#3a3a42'); F.p(x + dx, y + dy + 3, c === '#ffffff' ? '#2a8a4a' : '#ffffff'); }
      F.B(9, m.yT + 2, 6, 5, '#ffd23a', .8); F.R(9, m.yT + 4, 6, .8, '#d8303a'); F.R(11.6, m.yT + 2, .8, 5, '#d8303a');   // caixa de agasallo baixo o brazo
      F.B(7, m.yT + 7, 5, 6, '#2a8a4a', 1); };
    return {anda: anda(id, compras, 'carmen'), risa: PF(id, {accion: 'accion', expr: 'risa', extra: compras, chave: 'carmenS'})}; })();
  /* Gonzalo, veciño da Travesía, con gorra de maior e bastón */
  const GONZALO = (() => { const id = novoT({...LIMPO, muller: false, pelo: 'gris', hair: '#c8c4c0', rugas: true, baston: true, top: '#5a4a3a', abrigo: '#4a4440', bufanda: '#8a2a2a', bufanda2: '#c8a040', zap: '#3a2a1a'});
    const gorra = (F, m) => { const {MB, cr} = m; if (!MB) return; MB((x, y) => cr(x, y, 1.08) && y < m.y0 + 7.2, '#6a665c', 3, m.y0, 27, m.y0 + 8, 13, m.y0 + 3, 10, 5);
      F.B(20, m.y0 + 5.6, 8, 1.8, '#5a564c', .8); F.R(6, m.y0 + 6.4, 17, .6, '#4a463c'); for (let x = 7; x < 22; x += 2.5) F.p(x, m.y0 + 3.5, '#7a766c'); };
    return {anda: anda(id, gorra, 'gonz'), risa: PF(id, {accion: 'accion', expr: 'risa', extra: gorra, chave: 'gonzS'})}; })();
  /* neno de patinete */
  const NENOS = [0, 1].map(j => { const id = novoT({...LIMPO, talla: 'neno', pelo: 'rizosNeno', muller: false, top: j ? '#2a8ad8' : '#e8508a', baixo: '#2a2a3a'});
    const pat = (F, m) => { F.R(6, m.yZ + 2.5, 20, 1.5, '#3a3a48'); F.R(7, m.yZ + 2.5, 18, .5, '#8a8a98'); F.E(8, m.yZ + 5, 1.8, 1.8, '#1a1a1a'); F.E(24, m.yZ + 5, 1.8, 1.8, '#1a1a1a');
      for (let s = 0; s < 1; s += .05) F.R(24 - s * 1.5, m.yZ + 2 - s * (m.yZ - m.yT + 2), 1.2, 1, '#5ab0ff'); F.R(20, m.yT - .5, 7, 1.5, '#1a1a1a'); };
    return PF(id, {accion: 'rehab', expr: 'risa', extra: pat, chave: 'pat'}); });
  /* carriños de bebé (a nai ou o pai empúrrano) */
  const CARR = mk(26, 22, P => { P(2, 2, 18, 10, '#2a4a8a'); P(3, 3, 8, 8, '#3a5aa0'); P(2, 2, 18, 2, '#4a6ab8'); P(4, 12, 18, 4, '#1a2a4a'); P(20, 0, 2, 13, '#3a3a42'); P(20, 0, 5, 2, '#3a3a42');
    for (const x of [5, 18]){ P(x - 3, 16, 6, 6, '#1a1a1a'); P(x - 1, 18, 2, 2, '#8a8a98'); } P(13, 4, 5, 5, '#f6d1b2'); P(13, 4, 5, 2, '#ff9ac0'); });
  /* personaxes de Vigo (de fronte, paradas no seu sitio) */
  const fig = (id, o = {}) => {
    const base = NPR.sprite(id, o.paso || 0, o.expr, o.fr || 0, o.pose), c = NPR.hdCanvas(34, 50), q = c.getContext('2d'); q.drawImage(base, 0, 0, 34, 50);
    if (o.extra){ const e = document.createElement('canvas'); e.width = 34; e.height = 50; const ge = e.getContext('2d'); const RR = (x, y, w, h, col) => { ge.fillStyle = col; ge.fillRect(Math.round(x), Math.round(y), w, h); };
      o.extra(RR, NPR.medidas(id), TT[id]); q.drawImage(NPR.contorno(e), 0, 0, 34, 50); }
    return c; };
  const PER = {};
  { const id = novoT({...LIMPO, muller: true, top: '#3a5a8a', pelo: 'recollido', hair: '#3a2418'});
    PER.ostreira = [0, 1].map(k => fig(id, {expr: k ? 'risa' : undefined, extra: (R2, m) => { R2(11, m.yT + 5, 11, m.th + 2, '#ffffff'); R2(3, m.yT + 9, 28, 2, '#a8a8b0'); for (let x = 4; x < 30; x += 4){ R2(x, m.yT + 7, 3, 2, '#d8d0c0'); R2(x + 1, m.yT + 7, 1, 1, '#ffd23a'); } }})); }
  { const id = novoT({...LIMPO, muller: false, top: '#2a2a32', baixo: '#e8e0d0', zap: '#1a1a1a', colo: 'camisa', camisa: '#ffffff'});
    PER.gaiteiro = [0, 1].map(k => fig(id, {expr: k ? 'chisca' : undefined, extra: (R2, m) => { R2(8, m.y0 - 2, 16, 3, '#2a2a32'); R2(19, m.yT + 2, 9, 8, '#2a6a3a'); R2(20, m.yT + 3, 7, 2, '#3a8a4a'); R2(24, m.y0 + 8, 1, m.yT - m.y0 - 6, '#5a3a22'); R2(27, m.y0 + 10, 1, m.yT - m.y0 - 8, '#5a3a22'); R2(21, m.y0 + 12, 1, m.yT - m.y0 - 10, '#5a3a22'); R2(14, m.y0 + 18, 1, 8, '#5a3a22'); if (k){ R2(29, m.y0 + 2, 2, 2, '#ffd23a'); R2(31, m.y0 - 1, 2, 2, '#ffd23a'); } }})); }
  { const id = novoT({...LIMPO, muller: false, top: '#8ac8f0', colo: 'polo'});
    PER.celeste = [0, 1].map(k => fig(id, {expr: k ? 'risa' : undefined, pose: k ? 'saudo' : undefined, fr: k, extra: (R2, m) => { R2(9, m.yT - 2, 16, 3, '#8ac8f0'); for (const x of [10, 14, 18, 22]) R2(x, m.yT - 2, 2, 3, '#ffffff'); R2(21, m.yT, 3, 9, '#8ac8f0'); }})); }
  { const id = novoT({...LIMPO, muller: true, top: '#4a3a5a', pelo: 'recollido', hair: '#8a8480', rugas: true});
    PER.castaneira = [0, 1].map(k => fig(id, {expr: k ? 'risa' : undefined, extra: (R2, m) => { R2(1, m.yT + 6, 32, 3, '#3a3a42'); R2(3, m.yT + 9, 28, 50 - m.yT - 9, '#5a3a22'); R2(4, m.yT + 10, 26, 2, '#7a4a2a'); for (let x = 4; x < 30; x += 3) R2(x, m.yT + 4, 2, 2, '#7a3a1a'); R2(10, m.yT - 2, 14, 2, '#2a2a32'); R2(13, m.yT + 14, 8, 6, '#e8d8b0'); R2(14, m.yT + 16, 6, 1, '#d8303a'); R2(15, m.yT + 18, 4, 1, '#d8303a'); }})); }
  { const id = novoT({...LIMPO, muller: false, top: '#2a3a6a', baixo: '#2a2a3a', colo: 'traxe', camisa: '#ffffff', pelo: 'revolto', hair: '#5a3a22', zap: '#1a1a1a'});
    const ex = k => (R2, m) => { for (let i = 0; i < 8; i++) R2(10 + i * 2, m.yT + i * 1.5, 3, 2, '#e8c040'); R2(8, m.y0 - 1, 16, 4, '#ffffff'); R2(9, m.y0 - 5, 13, 5, '#d8303a'); R2(20, m.y0 - 7, 4, 3, '#d8303a'); R2(23, m.y0 - 7, 3, 3, '#ffffff');
      R2(2, m.yT + 2, 2, m.th + 8, '#4a2a1a'); R2(1, m.yT + 1, 4, 2, '#e8c040'); };
    PER.alcalde = [fig(id, {expr: 'risa', pose: 'saudo', fr: 0, extra: ex(0)}), fig(id, {expr: 'risa', pose: 'saudo', fr: 1, extra: ex(1)}), fig(id, {expr: 'berro', pose: 'victoria', extra: ex(2)})];
    PER.alcaldeAnda = [0, 1, 2, 3].map(k => PF(id, {k, extra: gorroNadal, chave: 'alc'})); }
  { const id = novoT({...LIMPO, muller: false, top: '#ff8a2a', baixo: '#2a3a5a', colo: 'polo'});
    const casco = (F, m) => { F.B(8, m.y0 + 1, 17, 6, '#ffd23a', 2.5); F.R(23, m.y0 + 5, 4, 1.5, '#e8c020'); F.R(12, m.yT + 4, 10, 1.5, '#e8e8e8'); F.R(12, m.yT + 8, 10, 1.5, '#e8e8e8'); };
    PER.operario = [PF(id, {accion: 'rehab', extra: casco, chave: 'op'}), PF(id, {accion: 'accion', expr: 'risa', extra: casco, chave: 'op2'})]; }
  { const a = novoT({...LIMPO, top: '#c86a2a'}), b = novoT({...LIMPO, top: '#2a6a7a', muller: true});
    PER.foto = [fig(a, {expr: 'chisca', extra: (R2, m) => { R2(11, m.y0 + 11, 11, 8, '#2a2a32'); R2(14, m.y0 + 12, 5, 5, '#5a7aaa'); R2(15, m.y0 + 13, 2, 2, '#cfe6ff'); }}), fig(b, {expr: 'risa', pose: 'victoria'})]; }
  const ISIDRO = [NPR.sprite('isidro'), NPR.sprite('isidro', 0, 'risa', 0, 'saudo'), NPR.sprite('isidro', 0, 'risa', 1, 'saudo')];
  const SOFIA = [NPR.sprite('sofia'), NPR.sprite('sofia', 0, 'risa', 0, 'victoria'), NPR.sprite('sofia', 0, 'risa', 0, 'saudo')];

  /* ======================= ESCENARIO ======================= */
  const TENDAS = ['MODA RÍA', 'CAFÉ DO CENTRO', 'ZAPATARÍA', 'XOIARÍA', 'PANADARÍA', 'PERFUMARÍA', 'XOGUETES', 'LIBRARÍA', 'FARMACIA', 'FLORISTARÍA', 'TURRÓNS', 'ÓPTICA', 'DOCES', 'BAZAR', 'MÚSICA', 'CHOCOLATARÍA', 'PAPELARÍA', 'MODA INFANTIL'];
  const PEDRA = ['#c8b898', '#bfae8e', '#cfc0a2', '#b8a88a', '#c4b494'], REBOCO = ['#d8cfc0', '#cfc4b0', '#e0d4c0', '#c8c0b4', '#b8c0c8', '#d8c8b0', '#c8b8a8'];
  /* unha fachada de Vigo: pedra de gran, galerías brancas, balcóns de ferro, tendas iluminadas e luces de Nadal */
  function edificio(q, x, w, est, n, o = {}){
    const Q = (a, b, c, d, e) => { q.fillStyle = e; q.fillRect(a, b, c, d); };
    const pedra = est !== 'moderno', fh = pedra ? 19 : 16, gh = 26, base = CHAN, top = base - gh - n * fh - 5;
    const r0 = srnd(), pintado = pedra && !o.cor && r0 < .38, ladrillo = !pedra && r0 < .22, vidro = !pedra && r0 > .84;
    const cor = o.cor || (pintado ? sch(['#e8dcc0', '#d8b878', '#e0c0b0', '#b8c8d8', '#ece8e0', '#c8d0b0', '#e8c8a0']) : ladrillo ? sch(['#a8604a', '#985040', '#b07058']) : vidro ? '#2a3448' : pedra ? sch(PEDRA) : sch(REBOCO));
    const gran = '#c8b898', contra = pedra && srnd() < .35 ? sch(['#2a5a3a', '#5a3a22', '#3a4a6a', '#ffffff']) : null;
    Q(x, top, w, base - top, cor);
    if (pintado){ for (let y = top + 5; y < base - 26; y += 7){ Q(x, y, 3, 6.5, gran); Q(x + w - 3, y + 3.5, 3, 6.5, gran); Q(x, y + 6.5, 3, .5, esc(gran, .2)); } }
    else if (ladrillo){ for (let y = top + 5, f2 = 0; y < base - 26; y += 2, f2++){ Q(x, y, w, .5, esc(cor, .18)); for (let xx = x + (f2 % 2) * 2; xx < x + w; xx += 4) Q(xx, y, .5, 2, esc(cor, .14)); } }
    else if (vidro){ for (let y = top + 5; y < base - 26; y += 5) for (let xx = x + 1; xx < x + w - 1; xx += 5){ const l = srnd() < .45; Q(xx, y, 4.5, 4.5, l ? '#ffe2a0' : srnd() < .5 ? '#3a4a6a' : '#2a3a5a'); if (!l) Q(xx + 3.5, y + .5, .5, 2, 'rgba(255,255,255,.3)'); } }
    else if (pedra){ for (let y = top + 5, f = 0; y < base - gh; y += 3.5, f++){ Q(x, y, w, .5, esc(cor, .09)); for (let xx = x + (f % 2) * 3.5; xx < x + w; xx += 7){ Q(xx, y, .5, 3.5, esc(cor, .07)); if (srnd() < .18) Q(xx + .5, y + .5, 6.5, 3, mix(cor, srnd() < .5 ? '#a89070' : '#e0d4bc', .14)); } } }
    else { for (let y = top + 6; y < base - gh; y += 6) Q(x, y, w, .5, esc(cor, .04)); }
    Q(x, top, .5, base - top, cla(cor, .12)); Q(x + w - 1, top, 1, base - top, esc(cor, .18));
    /* tellado de lousa con buhardas (algúns) */
    if (o.mansarda){ q.fillStyle = '#3a4252'; q.beginPath(); q.moveTo(x + 1, top); q.lineTo(x + 4, top - 12); q.lineTo(x + w - 4, top - 12); q.lineTo(x + w - 1, top); q.fill();
      for (let xx = x + 3; xx < x + w - 4; xx += 3) Q(xx, top - 11, .5, 11, '#2e3442');
      for (let xx = x + 8; xx < x + w - 12; xx += 18){ Q(xx, top - 10, 8, 10, '#d8d0c0'); Q(xx + 1.5, top - 8, 5, 7, srnd() < .6 ? '#ffd88a' : '#2a3450'); Q(xx - 1, top - 11, 10, 1.5, '#4a5262'); } }
    /* cornixa */
    Q(x - 1, top, w + 2, 2.5, cla(cor, .18)); Q(x - 1, top + 2.5, w + 2, 1, esc(cor, .32)); for (let xx = x; xx < x + w; xx += 2.5) Q(xx, top + 3.5, 1.2, 1, esc(cor, .2));
    for (let k = 0; k < 2; k++) if (srnd() < .6){ const cx = x + 6 + srnd() * (w - 14); Q(cx, top - 6, 4, 6, esc(cor, .25)); Q(cx - .5, top - 7, 5, 1.5, '#5a5048'); }
    if (pedra && (o.cupula || (w >= 80 && srnd() < .2))){ const cx = x + w - 13; Q(cx - 9, top - 22, 18, 22, cor); Q(cx - 10, top - 23, 20, 2, cla(cor, .2));
      for (const dx of [-6, 1]){ Q(cx + dx, top - 18, 5, 12, '#ffd88a'); Q(cx + dx - 1, top - 19, 7, 1.5, cla(cor, .25)); }
      q.fillStyle = '#4a5a6a'; q.beginPath(); q.ellipse(cx, top - 23, 10, 12, 0, Math.PI, 0); q.fill(); q.fillStyle = '#6a7a8a'; q.beginPath(); q.ellipse(cx - 3, top - 26, 3, 7, 0, Math.PI, 0); q.fill();
      Q(cx - 1.5, top - 40, 3, 6, '#3a4a5a'); Q(cx - .5, top - 44, 1, 4, '#ffd23a'); for (let k = 0; k < 9; k++) Q(cx - 9 + k * 2.2, top - 24 - Math.sin(k / 8 * Math.PI) * 11, 1, 1, LUZ[k % 6]); }
    const nb = Math.max(2, Math.round(w / (pedra ? 15 : 13))), bw = w / nb;
    const galeria = pedra && o.galeria !== false && (o.galeria || srnd() < .62), g0 = 1 + Math.floor(srnd() * 2), gf = galeria ? (o.gf || Array.from({length: 1 + Math.floor(srnd() * Math.min(4, n - 1))}, (_, i) => g0 + i).filter(v => v < n)) : [];
    for (let f = 0; f < n; f++){
      const y = base - gh - (f + 1) * fh;
      Q(x, y + fh - 1.5, w, 1.5, cla(cor, .1)); Q(x, y + fh, w, .5, esc(cor, .28));   // impostas
      if (gf.includes(f)){
        /* galería: marco branco de madeira con moitos cristais */
        const gx = x + 2, gw = w - 4; Q(gx - 1, y + 1, gw + 2, fh - 2, '#f6f4ec'); Q(gx - 1, y + fh - 3.5, gw + 2, 2, '#e4e0d4'); Q(gx - 1.5, y + fh - 1.5, gw + 3, 1, esc(cor, .4));
        for (let xx = gx + .5; xx < gx + gw - 2; xx += 4) for (const [yy, hh] of [[y + 2.5, 4.5], [y + 8, 5.5]]){ const l = srnd() < .55;
          const gr = q.createLinearGradient(0, yy, 0, yy + hh); gr.addColorStop(0, l ? '#ffe9a8' : '#3a4a6a'); gr.addColorStop(1, l ? '#f0b860' : '#1e2840'); q.fillStyle = gr; q.fillRect(xx, yy, 3, hh);
          if (!l) Q(xx + 2, yy + .5, .5, 1.5, 'rgba(255,255,255,.35)'); }
        for (let xx = gx; xx < gx + gw; xx += 4) Q(xx, y + 1, .5, fh - 3.5, '#d8d4c8');
        for (let xx = gx + 1; xx < gx + gw - 1; xx += 2) Q(xx, y + .5, 1, 1, LUZ[(xx | 0) % 6]);   // luces na galería
        continue;
      }
      if (vidro) continue;
      for (let i = 0; i < nb; i++){
        const ww = pedra ? 7 : 8, wh = pedra ? 11 : 9, wx = x + i * bw + (bw - ww) / 2, wy = y + (pedra ? 3.5 : 3.5), l = srnd() < .5;
        const mc = pintado ? gran : ladrillo ? '#e8e0d0' : pedra ? cla(cor, .22) : esc(cor, .12); Q(wx - 1.5, wy - 1.5, ww + 3, wh + 3, mc); if (pedra || ladrillo){ Q(wx - 2, wy - 2.5, ww + 4, 1.5, cla(mc, .2)); Q(wx - 2, wy - 1, ww + 4, .5, esc(mc, .3)); }
        if (contra){ Q(wx - 4.5, wy, 3, wh, contra); Q(wx + ww + 1.5, wy, 3, wh, contra); for (let yy = wy + 1; yy < wy + wh; yy += 2){ Q(wx - 4.5, yy, 3, .5, esc(contra, .3)); Q(wx + ww + 1.5, yy, 3, .5, esc(contra, .3)); } }
        const gr = q.createLinearGradient(0, wy, 0, wy + wh); gr.addColorStop(0, l ? '#ffe2a0' : '#38486a'); gr.addColorStop(1, l ? '#e8a858' : '#1a2238'); q.fillStyle = gr; q.fillRect(wx, wy, ww, wh);
        Q(wx + ww / 2 - .25, wy, .5, wh, pedra ? '#e8e0d0' : '#a8a8b0'); Q(wx, wy + wh * .42, ww, .5, pedra ? '#e8e0d0' : '#a8a8b0');
        if (l){ Q(wx, wy, 1.5, wh, '#c8786a'); Q(wx + ww - 1.5, wy, 1.5, wh, '#c8786a'); if (srnd() < .3){ Q(wx + 2.5, wy + 3, 2, 4, '#1e6a3a'); Q(wx + 3, wy + 2, 1, 1, '#ffd23a'); } }
        else { Q(wx + .5, wy + 1, 1, 3, 'rgba(255,255,255,.3)'); }
        if (srnd() < .15){ /* coroa de Nadal */ q.strokeStyle = '#1e6a3a'; q.lineWidth = 1; q.beginPath(); q.arc(wx + ww / 2, wy + wh * .3, 1.8, 0, 7); q.stroke(); Q(wx + ww / 2 - .5, wy + wh * .3 + 1.5, 1, 1, '#e8303a'); }
        if (pedra || srnd() < .5){ /* balcón de ferro */ const by = wy + wh; Q(wx - 2.5, by + .5, ww + 5, 1.2, cla(cor, .2)); Q(wx - 2.5, by + 1.7, ww + 5, .5, esc(cor, .4));
          Q(wx - 2, by - 3, ww + 4, .5, '#1a1a22'); for (let xx = wx - 2; xx <= wx + ww + 2; xx += 1.5) Q(xx, by - 3, .5, 3.5, '#1a1a22');
          if (srnd() < .55) for (let xx = wx - 1.5; xx < wx + ww + 2; xx += 1.5) Q(xx, by - 3.5 + ((xx * 2 | 0) % 2) * .5, .6, .6, LUZ[(xx * 3 | 0) % 6]); }
      }
    }
    /* baixo comercial */
    const yb = base - gh; Q(x, yb, w, gh, esc(cor, .14)); Q(x, yb, w, 1.5, cla(cor, .1));
    const tendas = [];
    if (!o.semTenda){
      const nt = w > 70 ? 2 : 1, tw = w / nt;
      for (let t = 0; t < nt; t++){
        const tx = x + t * tw + 3, ww = tw - 6, nome = o.tenda || sch(TENDAS), cs = sch(['#2a3a6a', '#6a1a2a', '#1e4a3a', '#3a2a4a', '#1a1a22', '#7a4a1a']);
        Q(tx - 1, yb + 2, ww + 2, 6, cs); Q(tx - 1, yb + 2, ww + 2, .5, cla(cs, .3)); Q(tx - 1, yb + 7.5, ww + 2, .5, esc(cs, .4));
        txt(nome, tx + ww / 2, yb + 3.4, {d: .5, cor: '#fff2c8', sombra: esc(cs, .5), q, al: 'c'});
        const vy = yb + 9.5, vh = gh - 10.5, dw = 7, vw = ww - dw - 1.5;
        const gr = q.createLinearGradient(0, vy, 0, vy + vh); gr.addColorStop(0, '#fff0c0'); gr.addColorStop(1, '#f0a850'); q.fillStyle = gr; q.fillRect(tx, vy, vw, vh);
        /* escaparate: cousas á venda */
        for (let k = 0; k < vw / 5 - 1; k++){ const ix = tx + 1.5 + k * 5, ih = 3 + srnd() * 6, c = sch(['#d8303a', '#2a70d0', '#2a8a4a', '#ffd23a', '#c84aa8', '#ffffff', '#5a3a22']);
          Q(ix, vy + vh - ih - 1, 3.5, ih, c); Q(ix, vy + vh - ih - 1, 3.5, .7, cla(c, .4)); if (srnd() < .4) Q(ix + 1.5, vy + vh - ih - 1, .5, ih, '#ffd23a'); }
        Q(tx, vy + vh - 1, vw, 1, '#8a6a4a'); for (let xx = tx; xx < tx + vw; xx += 2) Q(xx, vy, 1, .5, LUZ[(xx | 0) % 6]);
        Q(tx + vw + 1.5, vy - 1, dw, vh + 1, '#2a1e18'); Q(tx + vw + 2.5, vy, dw - 2, vh, '#6a5848'); Q(tx + vw + 3, vy + 1, dw - 3, vh - 3, 'rgba(255,230,170,.55)'); Q(tx + vw + dw - 1, vy + vh / 2, .7, 2, '#ffd23a');
        if (srnd() < .4){ /* toldo */ const ac = sch(['#d8303a', '#2a6a3a', '#2a3a8a']); for (let xx = tx - 1; xx < tx + ww + 1; xx += 2){ q.fillStyle = ((xx - tx) / 2 | 0) % 2 ? '#f4f0e6' : ac; q.beginPath(); q.moveTo(xx, yb + 8); q.lineTo(xx + 2, yb + 8); q.lineTo(xx + 2.6, yb + 11.5); q.lineTo(xx - .6, yb + 11.5); q.fill(); } }
        if (nome === 'FARMACIA'){ Q(tx + ww - 6, yb - 8, 5, 1.6, '#3aff6a'); Q(tx + ww - 4.3, yb - 9.7, 1.6, 5, '#3aff6a'); }
        tendas.push(tx + ww / 2);
      }
    }
    return tendas;
  }
  /* edificios singulares */
  function libraria(q, x){   /* Libros para Soñar, na Porta do Sol */
    const Q = (a, b, c, d, e) => { q.fillStyle = e; q.fillRect(a, b, c, d); };
    edificio(q, x, 96, 'pedra', 5, {semTenda: true, galeria: true, gf: [1, 3], cor: '#c8b898', mansarda: true});
    const yb = CHAN - 26; Q(x + 2, yb + 1, 92, 25, '#3a2448'); Q(x + 2, yb + 1, 92, 8, '#5a2a6a'); Q(x + 2, yb + 1, 92, .5, '#9a6aba');
    txt('LIBROS PARA SOÑAR', x + 48, yb + 3, {d: .5, cor: '#ffe6a0', sombra: '#2a0e3a', q, al: 'c'});
    for (const [sx, sy] of [[8, 3], [88, 4], [20, 6.5], [76, 6]]){ Q(x + sx, yb + sy, 1, 1, '#ffd23a'); Q(x + sx - .5, yb + sy + .5, 2, .5, '#ffd23a'); }
    const gr = q.createLinearGradient(0, yb + 10, 0, CHAN); gr.addColorStop(0, '#fff0c8'); gr.addColorStop(1, '#f0b060'); q.fillStyle = gr; q.fillRect(x + 6, yb + 10, 54, 15);
    for (let s = 0; s < 3; s++) for (let k = 0; k < 16; k++){ const c = ['#d8303a', '#2a70d0', '#2a8a4a', '#ffd23a', '#c84aa8', '#e87a2a', '#3a3a8a'][(k * 3 + s * 5) % 7], bh = 3 + (k * 7 + s) % 2;
      Q(x + 7 + k * 3.2, yb + 10.5 + s * 5 + (4.5 - bh), 2.6, bh, c); Q(x + 7 + k * 3.2, yb + 10.5 + s * 5 + (4.5 - bh), .6, bh, cla(c, .35)); }
    Q(x + 6, yb + 15, 54, .6, '#7a5a3a'); Q(x + 6, yb + 20, 54, .6, '#7a5a3a');
    Q(x + 64, yb + 9, 24, 17, '#2a1e18'); Q(x + 65.5, yb + 10, 21, 16, 'rgba(255,224,160,.75)'); Q(x + 75.5, yb + 10, .7, 16, '#2a1e18'); Q(x + 73, yb + 17, 1, 2, '#ffd23a');
    return [x + 76];
  }
  function marco(q, x){   /* MARCO, o museo da rúa do Príncipe: pedra, xanelas en arco e pancartas */
    const Q = (a, b, c, d, e) => { q.fillStyle = e; q.fillRect(a, b, c, d); };
    const w = 150, top = 14, c = '#cbbd9e'; Q(x, top, w, CHAN - top, c);
    for (let y = top + 4; y < CHAN; y += 4) Q(x, y, w, .5, esc(c, .1));
    Q(x - 2, top, w + 4, 3, cla(c, .2)); Q(x - 2, top + 3, w + 4, 1, esc(c, .35)); q.fillStyle = cla(c, .1); q.beginPath(); q.moveTo(x + 50, top); q.lineTo(x + 75, top - 10); q.lineTo(x + 100, top); q.fill(); Q(x + 50, top - .5, 50, 1, esc(c, .3));
    for (let i = 0; i < 7; i++){ const px = x + 6 + i * 22; Q(px, top + 4, 4, CHAN - top - 4, cla(c, .12)); Q(px + 3.5, top + 4, .5, CHAN - top - 4, esc(c, .2)); }
    for (let f = 0; f < 3; f++) for (let i = 0; i < 6; i++){ const wx = x + 13 + i * 22, wy = top + 9 + f * 24, l = (i + f) % 3 !== 0;
      Q(wx - 1, wy - 1, 10, 16, cla(c, .25)); q.fillStyle = l ? '#ffd88a' : '#2a3450'; q.beginPath(); q.moveTo(wx, wy + 14); q.lineTo(wx, wy + 4); q.arc(wx + 4, wy + 4, 4, Math.PI, 0); q.lineTo(wx + 8, wy + 14); q.fill(); Q(wx + 3.8, wy, .5, 14, '#e8e0d0'); }
    Q(x + 63, CHAN - 22, 24, 22, '#3a2a20'); q.fillStyle = '#ffe2a0'; q.beginPath(); q.moveTo(x + 65, CHAN); q.lineTo(x + 65, CHAN - 14); q.arc(x + 75, CHAN - 14, 10, Math.PI, 0); q.lineTo(x + 85, CHAN); q.fill();
    for (const bx of [x + 30, x + 112]){ Q(bx, top + 8, 10, 46, '#c8203a'); Q(bx, top + 8, 10, 1, '#ff5a6a'); for (let k = 0; k < 5; k++) txt('MARCO'[k], bx + 5, top + 12 + k * 8, {d: 1, cor: '#ffffff', sombra: '#6a0a1a', q, al: 'c'}); }
    txt('MUSEO DE ARTE CONTEMPORÁNEA', x + 75, top + 4.5, {d: .5, cor: '#5a4a3a', sombra: false, q, al: 'c'});
    return [x + 75];
  }
  function recorte(q, x){   /* os grandes almacéns da Gran Vía (inventados), co lazo xigante de Nadal */
    const Q = (a, b, c, d, e) => { q.fillStyle = e; q.fillRect(a, b, c, d); };
    const w = 230, top = -62, c = '#e4dccb'; Q(x, top, w, CHAN - top, c);
    for (let f = 0; f < 8; f++){ const y = top + 8 + f * 17; Q(x + 4, y, w - 8, 11, '#2a3450'); for (let xx = x + 4; xx < x + w - 4; xx += 6){ const l = ((xx * 7 + f * 3) | 0) % 5 > 1; Q(xx + .5, y + .5, 5, 10, l ? '#ffe2a0' : '#3a4a6a'); } Q(x + 2, y + 11, w - 4, 1.5, cla(c, .2)); }
    Q(x, CHAN - 26, w, 26, esc(c, .1));
    for (let k = 0; k < 5; k++){ const vx = x + 6 + k * 45, gr = q.createLinearGradient(0, CHAN - 22, 0, CHAN); gr.addColorStop(0, '#fff6d8'); gr.addColorStop(1, '#f0b060'); q.fillStyle = gr; q.fillRect(vx, CHAN - 22, 36, 21);
      for (let j = 0; j < 3; j++){ Q(vx + 5 + j * 11, CHAN - 15, 4, 13, ['#d8303a', '#1a1a22', '#e8c860'][j]); q.fillStyle = '#f0c8a0'; q.beginPath(); q.arc(vx + 7 + j * 11, CHAN - 17, 2, 0, 7); q.fill(); } }
    Q(x + 50, top - 8, 130, 10, '#ffffff'); Q(x + 50, top - 8, 130, 1, '#e0e8e0'); txt('RECORTE INGLÉS', x + 115, top - 6, {d: 1, cor: '#1e8a4a', sombra: false, q, al: 'c'});
    /* lazo vermello */
    Q(x + w / 2 - 4, top + 2, 8, CHAN - 28 - top, '#d8303a'); Q(x + 4, top + 74, w - 8, 7, '#d8303a'); Q(x + 4, top + 74, w - 8, 1, '#ff6a6a');
    for (const s of [-1, 1]){ q.fillStyle = '#e8303a'; q.beginPath(); q.moveTo(x + w / 2, top + 54); q.quadraticCurveTo(x + w / 2 + s * 30, top + 30, x + w / 2 + s * 26, top + 64); q.closePath(); q.fill(); }
    Q(x + w / 2 - 5, top + 50, 10, 10, '#b8202a');
    return [x + 28, x + 118, x + 200];
  }
  function portal(q, x){   /* o portal da Travesía */
    const Q = (a, b, c, d, e) => { q.fillStyle = e; q.fillRect(a, b, c, d); };
    edificio(q, x, 84, 'pedra', 5, {semTenda: true, galeria: true, gf: [1, 2], cor: '#d4c6a8', mansarda: true});
    const yb = CHAN - 26; Q(x + 24, yb + 1, 36, 25, '#4a3a2a'); Q(x + 26, yb + 3, 32, 23, '#6a5a48'); Q(x + 28, yb + 5, 12, 21, '#a8d0f0'); Q(x + 44, yb + 5, 12, 21, '#a8d0f0'); Q(x + 28, yb + 5, 12, 21, 'rgba(255,230,170,.5)'); Q(x + 44, yb + 5, 12, 21, 'rgba(255,230,170,.5)');
    Q(x + 41, yb + 14, 2, 1, '#ffd23a');
    for (let xx = x + 22; xx < x + 62; xx += 2) Q(xx, yb - .5, 1, 1, LUZ[(xx / 2 | 0) % 6]);
    q.strokeStyle = '#1e6a3a'; q.lineWidth = 2; q.beginPath(); q.arc(x + 42, yb + 9, 3.5, 0, 7); q.stroke(); Q(x + 41, yb + 12, 2, 2, '#e8303a');
    return [x + 42];
  }

  /* tira de fachadas de cada tramo (debuxada unha vez) */
  const TIRA = {};
  function tira(id){
    if (TIRA[id]) return TIRA[id];
    const T = TRAMOS[id], len = T.len + 40, c = NPR.hdCanvas(len, CHAN + 2 + TOPX), q = c.getContext('2d'); q.translate(0, TOPX); semente = 7 + id.length * 131 + id.charCodeAt(0);
    const luces = [];
    let x = -20;
    const pon = (fn) => { const r = fn(q, x); luces.push(...r); };
    const est = T.estilo === 'moderno' ? 'moderno' : 'pedra';
    const singular = {sol: [[20, 'libros']], principe: [[520, 'marco']], granvia: [[330, 'recorte']], travesia: [[250, 'portal']]}[id] || [];
    const ANCHO = {libros: 96, marco: 150, recorte: 230, portal: 84}, FN = {libros: libraria, marco, recorte, portal};
    let si = 0;
    while (x < len){
      if (si < singular.length && x + 60 >= singular[si][0]){ const t = singular[si][1]; pon(FN[t]); x += ANCHO[t] + 2; si++; continue; }
      if (T.estilo === 'cruce' && x > 110 && x < 200){ x = 200; continue; }   // a rúa que cruza
      if (T.estilo === 'vialia' && x > 60 && x < 330){ x = 330; continue; }   // a praza de Vialia
      if (T.estilo === 'praza' && srnd() < .3){ x += 20 + srnd() * 30; continue; }
      let w = 62 + Math.floor(srnd() * 5) * 10;
      if (T.estilo === 'cruce' && x < 110 && x + w > 110) w = 110 - x; if (T.estilo === 'vialia' && x < 60 && x + w > 60) w = 60 - x;
      if (w < 24){ x = T.estilo === 'cruce' ? 200 : 330; continue; }
      const n = est === 'moderno' ? 6 + Math.floor(srnd() * 4) : T.estilo === 'praza' ? 4 + Math.floor(srnd() * 2) : 5 + Math.floor(srnd() * 4);
      luces.push(...edificio(q, x, w, est, n, {mansarda: est === 'pedra' && srnd() < .5}));
      x += w + (srnd() < .2 ? 1 : 0);
    }
    /* noite: as plantas altas máis escuras */
    const gr = q.createLinearGradient(0, -TOPX, 0, CHAN); gr.addColorStop(0, 'rgba(14,12,48,.62)'); gr.addColorStop(.55, 'rgba(14,12,48,.18)'); gr.addColorStop(1, 'rgba(14,12,48,0)');
    q.globalCompositeOperation = 'source-atop'; q.fillStyle = gr; q.fillRect(0, -TOPX, len, CHAN + TOPX); q.globalCompositeOperation = 'source-over';
    return TIRA[id] = {c, luces};
  }

  /* ceo con estrelas, lúa e a cidade ao lonxe (monte do Castro e torres) */
  const CEO = (() => { const hh = CHAN + TOPX, c = NPR.hdCanvas(W, hh), q = c.getContext('2d'); const gr = q.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, '#04061a'); gr.addColorStop(.5, '#0c1034'); gr.addColorStop(.8, '#1a1848'); gr.addColorStop(1, '#3a2a62'); q.fillStyle = gr; q.fillRect(0, 0, W, hh);
    semente = 3; for (let i = 0; i < 150; i++){ q.fillStyle = srnd() < .7 ? 'rgba(255,255,255,.55)' : '#fff6c8'; q.fillRect(srnd() * W, srnd() * (hh - 40), srnd() < .15 ? 1 : .5, srnd() < .15 ? 1 : .5); }
    return c; })();
  const LUA = (() => { const c = NPR.hdCanvas(50, 50), q = c.getContext('2d'); const gl = q.createRadialGradient(25, 25, 6, 25, 25, 24); gl.addColorStop(0, 'rgba(255,246,220,.3)'); gl.addColorStop(1, 'rgba(255,246,220,0)'); q.fillStyle = gl; q.fillRect(0, 0, 50, 50);
    q.fillStyle = '#fff6dc'; q.beginPath(); q.arc(25, 25, 7, 0, 7); q.fill(); q.fillStyle = '#e8dcc0'; for (const [x, y, r] of [[22, 23, 1.4], [27, 28, 1], [28, 22, .8]]){ q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); } return c; })();
  const SKY = (() => { const L = 600, c = NPR.hdCanvas(L, CHAN), q = c.getContext('2d'); semente = 5;
    q.fillStyle = '#241e48'; q.beginPath(); q.moveTo(0, CHAN); for (let x = 0; x <= L; x += 4) q.lineTo(x, 62 - 16 * Math.sin(x / L * Math.PI * 2) - 6 * Math.sin(x / 37)); q.lineTo(L, CHAN); q.fill();
    for (let x = 0; x < L; x += 9 + srnd() * 10){ const h = 20 + srnd() * 30, w = 7 + srnd() * 8; q.fillStyle = srnd() < .5 ? '#1c1840' : '#201c46'; q.fillRect(x, CHAN - h, w, h);
      for (let yy = CHAN - h + 2; yy < CHAN - 2; yy += 3) for (let xx = x + 1; xx < x + w - 1; xx += 2.5) if (srnd() < .3){ q.fillStyle = srnd() < .8 ? '#ffd88a' : '#9ad0ff'; q.fillRect(xx, yy, 1, 1); } }
    q.fillStyle = '#ff4a4a'; for (const x of [80, 330, 470]) q.fillRect(x, 30, 1, 1);
    return {c, L}; })();

  /* motivos de luz que cruzan a rúa por riba (pre-debuxados con brillo) */
  const motivo = (tipo, on) => { const c = NPR.hdCanvas(44, 36), q = c.getContext('2d');
    const pts = [], add = (x, y) => pts.push([x, y]);
    if (tipo === 'estrela'){ for (let k = 0; k < 10; k++){ const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 6 : 14, a2 = -Math.PI / 2 + (k + 1) * Math.PI / 5, r2 = (k + 1) % 2 ? 6 : 14;
      for (let s = 0; s < 1; s += .2) add(22 + Math.cos(a) * r + (Math.cos(a2) * r2 - Math.cos(a) * r) * s, 19 + Math.sin(a) * r + (Math.sin(a2) * r2 - Math.sin(a) * r) * s); } }
    if (tipo === 'floco'){ for (let k = 0; k < 6; k++){ const a = k * Math.PI / 3; for (let r = 0; r <= 14; r += 2) add(22 + Math.cos(a) * r, 19 + Math.sin(a) * r); for (const s of [-1, 1]) for (let r = 0; r < 5; r += 1.6) add(22 + Math.cos(a) * 9 + Math.cos(a + s * .8) * r, 19 + Math.sin(a) * 9 + Math.sin(a + s * .8) * r); } }
    if (tipo === 'campa'){ for (let y = 0; y <= 22; y += 1.6){ const w = 4 + Math.pow(y / 22, 1.6) * 10; add(22 - w, 7 + y); add(22 + w, 7 + y); } for (let x = -14; x <= 14; x += 2) add(22 + x, 29); add(22, 32); add(22, 4); }
    if (tipo === 'cometa'){ for (let k = 0; k < 10; k++){ const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 3 : 7; add(32 + Math.cos(a) * r, 12 + Math.sin(a) * r); } for (let s = 0; s < 1; s += .06) for (const d of [-3, 0, 3]) add(30 - s * 26, 14 + s * 14 + d * (1 - s)); }
    if (tipo === 'agasallo'){ for (let x = 8; x <= 36; x += 2){ add(x, 12); add(x, 32); } for (let y = 12; y <= 32; y += 2){ add(8, y); add(36, y); add(22, y); } for (let a = 0; a < 6.3; a += .5){ add(17 + Math.cos(a) * 4, 7 + Math.sin(a) * 3); add(27 + Math.cos(a) * 4, 7 + Math.sin(a) * 3); } }
    if (tipo === 'arbore'){ for (let y = 0; y <= 26; y += 2){ const w = y * .55; for (let x = -w; x <= w; x += 2.4) add(22 + x, 5 + y); } add(22, 2); add(22, 33); }
    const cor = {estrela: '#ffe9a0', floco: '#bfe6ff', campa: '#ffd23a', cometa: '#fff4c0', agasallo: '#ff8ab0', arbore: '#9affb8'}[tipo];
    const gl = q.createRadialGradient(22, 19, 2, 22, 19, 20); gl.addColorStop(0, on ? 'rgba(255,240,190,.32)' : 'rgba(255,240,190,.2)'); gl.addColorStop(1, 'rgba(255,240,190,0)'); q.fillStyle = gl; q.fillRect(0, 0, 44, 36);
    for (const [i, [x, y]] of pts.entries()){ const lit = on ? i % 3 !== 0 : i % 3 === 0; q.fillStyle = lit ? cor : cla(cor, .1) + '99'; q.fillRect(x - .5, y - .5, 1, 1); if (lit){ q.fillStyle = '#ffffff'; q.fillRect(x - .25, y - .25, .5, .5); } }
    return c; };
  const MOTIVOS = {}; for (const t of ['estrela', 'floco', 'campa', 'cometa', 'agasallo', 'arbore']) MOTIVOS[t] = [motivo(t, false), motivo(t, true)];
  const MOTIVO_DE = {sol: ['estrela'], principe: ['campa', 'estrela'], farola: ['floco', 'estrela'], colon: ['cometa'], granvia: ['agasallo', 'arbore'], venezuela: ['floco'], urzaiz: ['floco', 'cometa'], vialia: ['estrela', 'arbore'], urzaiz2: ['campa'], llorones: ['estrela'], travesia: ['arbore', 'campa']};

  /* ---- decorado e obxectos (debuxos de escenario) ----
     (monumentos e postos vistos de fronte, que encaixan coa vista lateral) */
  const inchable = (debuxa) => NPR.x2(mk(64, 92, (P, gg) => {
    gg.save(); gg.translate(1, 1);
    const glob = (cx, cy, rx, ry, c) => { const gr = gg.createRadialGradient(cx - rx * .35, cy - ry * .4, 1, cx, cy, Math.max(rx, ry) * 1.1); gr.addColorStop(0, cla(c, .45)); gr.addColorStop(.55, c); gr.addColorStop(1, esc(c, .35)); gg.fillStyle = gr; gg.beginPath(); gg.ellipse(cx, cy, rx, ry, 0, 0, 7); gg.fill(); };
    debuxa(glob, gg, P);
    gg.restore();
    for (const x of [10, 50]){ gg.strokeStyle = '#e8e0d0'; gg.lineWidth = .7; gg.beginPath(); gg.moveTo(x + 1, 82); gg.lineTo(32, 52); gg.stroke();
      P(x - 3, 78, 6, 8, '#d8303a'); P(x - 2, 74, 4, 4, '#f0c4a0'); P(x - 3, 73, 6, 2, '#2a1a12'); P(x - 3, 86, 2, 5, '#2a2a3a'); P(x + 1, 86, 2, 5, '#2a2a3a'); }
  }));
  const INCH = [
    inchable((o, g2) => { o(32, 58, 16, 18, '#a8743a'); o(32, 30, 13, 12, '#b8844a'); o(32, 37, 7, 5, '#e8c898'); o(32, 33, 3, 3, '#e8303a');   /* reno */
      g2.strokeStyle = '#7a4a1a'; g2.lineWidth = 2.2; g2.beginPath(); for (const s2 of [-1, 1]){ g2.moveTo(32 + s2 * 8, 20); g2.lineTo(32 + s2 * 16, 6); g2.moveTo(32 + s2 * 12, 13); g2.lineTo(32 + s2 * 20, 12); g2.moveTo(32 + s2 * 14, 9); g2.lineTo(32 + s2 * 12, 2); } g2.stroke();
      g2.fillStyle = '#1a1a1a'; g2.beginPath(); g2.arc(27, 27, 1.8, 0, 7); g2.arc(37, 27, 1.8, 0, 7); g2.fill(); g2.fillStyle = '#d8303a'; g2.fillRect(18, 42, 28, 5); g2.fillRect(38, 44, 5, 12); }),
    inchable((o, g2) => { o(32, 50, 18, 26, '#1e2030'); o(32, 54, 12, 20, '#f4f4fa'); o(32, 26, 13, 12, '#1e2030'); o(32, 28, 9, 8, '#f4f4fa');   /* pingüín */
      g2.fillStyle = '#f0a020'; g2.beginPath(); g2.moveTo(28, 31); g2.lineTo(36, 31); g2.lineTo(32, 36); g2.fill(); g2.fillStyle = '#1a1a1a'; g2.beginPath(); g2.arc(28, 26, 1.6, 0, 7); g2.arc(36, 26, 1.6, 0, 7); g2.fill();
      g2.fillStyle = '#2a8a4a'; g2.fillRect(19, 37, 26, 5); g2.fillRect(37, 40, 5, 12); g2.fillStyle = '#d8303a'; g2.beginPath(); g2.ellipse(32, 15, 11, 5, 0, Math.PI, 0); g2.fill(); g2.fillStyle = '#fff'; g2.fillRect(21, 14, 22, 3); }),
    inchable((o, g2) => { o(32, 58, 18, 18, '#f4f2ea'); o(32, 30, 15, 13, '#faf8f0'); o(21, 20, 5, 5, '#f4f2ea'); o(43, 20, 5, 5, '#f4f2ea'); o(32, 36, 6, 4, '#e8e0d0');   /* oso polar */
      g2.fillStyle = '#1a1a1a'; g2.beginPath(); g2.arc(27, 28, 1.8, 0, 7); g2.arc(37, 28, 1.8, 0, 7); g2.arc(32, 34, 2, 0, 7); g2.fill();
      g2.fillStyle = '#d8303a'; g2.beginPath(); g2.moveTo(19, 19); g2.lineTo(45, 19); g2.lineTo(50, 6); g2.closePath(); g2.fill(); g2.fillStyle = '#fff'; g2.fillRect(18, 18, 28, 4); g2.beginPath(); g2.arc(50, 6, 3, 0, 7); g2.fill(); }),
    inchable((o, g2) => { o(32, 58, 15, 20, '#c8843a'); o(32, 28, 13, 12, '#c8843a'); o(16, 52, 6, 5, '#c8843a'); o(48, 52, 6, 5, '#c8843a');   /* home de xenxibre */
      g2.strokeStyle = '#ffffff'; g2.lineWidth = 1.4; g2.beginPath(); g2.arc(32, 30, 6, .3, Math.PI - .3); g2.stroke(); g2.beginPath(); g2.moveTo(14, 50); g2.lineTo(18, 54); g2.moveTo(46, 50); g2.lineTo(50, 54); g2.stroke();
      g2.fillStyle = '#1a1a1a'; g2.beginPath(); g2.arc(28, 25, 1.7, 0, 7); g2.arc(36, 25, 1.7, 0, 7); g2.fill(); for (const [y, c] of [[50, '#e8303a'], [57, '#2a8a4a'], [64, '#ffd23a']]){ g2.fillStyle = c; g2.beginPath(); g2.arc(32, y, 2.4, 0, 7); g2.fill(); } }),
    inchable((o, g2) => { o(34, 58, 18, 16, '#3aa84a'); o(24, 30, 13, 11, '#4ab85a'); o(52, 66, 9, 5, '#3aa84a'); o(18, 34, 6, 4, '#7ad88a');   /* dragón de Nadal */
      g2.fillStyle = '#ffd23a'; for (let k = 0; k < 4; k++){ g2.beginPath(); g2.moveTo(28 + k * 6, 44); g2.lineTo(31 + k * 6, 38); g2.lineTo(34 + k * 6, 44); g2.fill(); }
      g2.fillStyle = '#1a1a1a'; g2.beginPath(); g2.arc(22, 26, 2, 0, 7); g2.fill(); g2.fillStyle = '#fff'; g2.beginPath(); g2.arc(21.4, 25.4, .7, 0, 7); g2.fill();
      g2.fillStyle = '#d8303a'; g2.beginPath(); g2.moveTo(16, 16); g2.lineTo(32, 16); g2.lineTo(26, 6); g2.fill(); for (let k = 0; k < 6; k++){ g2.fillStyle = LUZ[k]; g2.fillRect(22 + k * 4, 70 - (k % 2) * 3, 2, 2); } }),
    inchable((o, g2) => { o(32, 58, 16, 18, '#d8303a'); o(32, 28, 13, 11, '#c8ccd4'); o(16, 56, 5, 9, '#c8ccd4'); o(48, 56, 5, 9, '#c8ccd4');   /* robot de xoguete */
      g2.fillStyle = '#1a2a4a'; g2.fillRect(24, 23, 16, 8); g2.fillStyle = '#8af0ff'; g2.fillRect(26, 25, 4, 4); g2.fillRect(34, 25, 4, 4);
      g2.fillStyle = '#ffd23a'; g2.fillRect(31, 10, 2, 7); g2.beginPath(); g2.arc(32, 9, 3, 0, 7); g2.fill(); g2.fillStyle = '#ffd23a'; g2.fillRect(26, 52, 12, 8); for (let k = 0; k < 3; k++){ g2.fillStyle = LUZ[k + 1]; g2.fillRect(27 + k * 4, 54, 2, 2); } }),
  ];
  const FAROL = NPR.x2(mk(14, 70, P => { P(6, 14, 2, 54, '#2a2a32'); P(4, 64, 6, 6, '#2a2a32'); P(7, 14, 1, 50, '#4a4a58'); P(2, 4, 10, 10, '#2a2a32'); P(3, 5, 8, 8, '#ffe9a0'); P(4, 6, 3, 4, '#fffbe0'); P(1, 2, 12, 3, '#2a2a32'); P(6, 0, 2, 3, '#2a2a32'); P(5, 30, 4, 4, '#d8303a'); P(6, 31, 2, 1, '#ffd23a'); }));
  const PORTICO = NPR.x2(mk(40, 50, P => { for (const [x, c] of [[0, '#ff5a8a'], [10, '#ffd23a'], [20, '#5ab0ff'], [30, '#7ae07a']]){ P(x, 0, 10, 4, c); } P(0, 0, 3, 50, '#ff5a8a'); P(37, 0, 3, 50, '#7ae07a'); P(0, 0, 40, 1, '#ffffff'); }));
  const ITEM = {
    turron: mk(14, 10, P => { P(0, 1, 14, 8, '#e8c890'); P(1, 2, 12, 3, '#f8e0b0'); for (let x = 2; x < 13; x += 3) P(x, 5, 2, 2, '#b8864a'); P(0, 0, 14, 1, '#d8303a'); P(0, 9, 14, 1, '#d8303a'); }),
    venda: mk(14, 14, P => { P(1, 3, 12, 8, '#f4f0e6'); P(0, 4, 14, 6, '#f4f0e6'); P(5, 4, 4, 6, '#d8d0c0'); for (let x = 2; x < 12; x += 2) P(x, 5, 1, 1, '#c8c0b0'); P(6, 1, 2, 12, '#e8303a'); P(1, 6, 12, 2, '#e8303a'); }),
    gofre: mk(18, 22, P => { P(2, 2, 14, 12, '#e8b060'); for (let x = 3; x < 16; x += 3) P(x, 2, 1, 12, '#c88a3a'); for (let y = 4; y < 14; y += 3) P(2, y, 14, 1, '#c88a3a'); P(2, 1, 14, 3, '#6a3a1a'); P(5, 0, 3, 2, '#ff8ab0'); P(10, 0, 3, 2, '#ffd23a'); P(6, 14, 6, 8, '#f4f0e6'); P(7, 15, 4, 1, '#3a8a4a'); }),
  };

  /* ---- monumentos e decoración de Nadal (mellor de lonxe) ---- */
  const x2 = c => { const a = NPR.x2(c); return a; };
  const arbore = x2(mk(90, 200, (P, gg) => {   /* a árbore xigante da Porta do Sol: cono de luces con estrela */
    for (let y = 18; y < 192; y++){ const w = Math.round(4 + (y - 18) * .42); P(45 - w, y, w * 2, 1, (y >> 2) % 2 ? '#0e4a2a' : '#126236'); }
    for (let y = 22; y < 190; y += 5){ const w = Math.round(4 + (y - 18) * .42); for (let x = 45 - w + 1; x < 45 + w; x += 4) P(x + ((y / 5) % 2) * 2, y, 2, 2, LUZ[(x + y) % 6]); }
    for (let k = 0; k < 7; k++){ const y = 40 + k * 22; for (let x = -1; x < 2; x++){ const w = 4 + (y - 18) * .42; } P(45 - (4 + (y - 18) * .42), y, (4 + (y - 18) * .42) * 2, 2, '#ffe9a0'); }
    for (let k = 0; k < 9; k++){ const y = 50 + k * 16, w = 4 + (y - 18) * .42; P(45 - w * .6 + (k % 3) * w * .5, y, 6, 6, ['#d8303a', '#ffd23a', '#2a8ad8'][k % 3]); }
    P(38, 192, 14, 8, '#5a3a22');
    const est = [[45, 0], [49, 10], [60, 10], [51, 16], [55, 27], [45, 20], [35, 27], [39, 16], [30, 10], [41, 10]];
    gg.fillStyle = '#ffd23a'; gg.beginPath(); gg.moveTo(est[0][0] + 1, est[0][1] + 1); est.forEach(p => gg.lineTo(p[0] + 1, p[1] + 1)); gg.closePath(); gg.fill();
    P(42, 8, 6, 8, '#fff6c0');
  }, '#06281a'));
  const farola = x2(mk(26, 150, P => {   /* a Farola de Urzaiz: farol monumental de catro brazos */
    P(9, 120, 8, 30, '#3a3a42'); P(5, 140, 16, 10, '#2a2a32'); P(11, 30, 4, 92, '#2a2a32'); P(12, 30, 1, 90, '#5a5a62');
    for (const [x, y] of [[0, 22], [18, 22], [4, 8], [14, 8]]){ P(x + 1, y + 6, 6, 2, '#2a2a32'); P(x + 1, y, 6, 7, '#ffe9a0'); P(x + 2, y + 1, 4, 3, '#fffbe0'); P(x, y - 2, 8, 2, '#2a2a32'); }
    P(11, 0, 4, 8, '#2a2a32'); }));
  const bola = x2(mk(110, 120, (P, gg) => {   /* a bola xigante de Urzaiz con Papá Noel subindo por un lado (novidade 2026) */
    for (let y = 0; y < 110; y++) for (let x = 0; x < 110; x++){ const nx = (x - 55) / 54, ny = (y - 58) / 54, d = nx * nx + ny * ny; if (d > 1) continue;
      const lat = Math.round(Math.asin(ny) * 8), lon = Math.round(Math.atan2(nx, Math.sqrt(Math.max(0, 1 - d))) * 8);
      const luz = (x + y * 3) % 7 === 0, v = nx * -.6 + ny * -.5;
      P(x, y + 4, 1, 1, luz ? LUZ[(lat + lon + 12) % 6] : (lat + lon) % 2 ? (v > .3 ? '#e83a4a' : '#c8202e') : (v > .3 ? '#ffe06a' : '#e8b828')); }
    P(48, 0, 14, 6, '#c8a028'); P(52, -1, 6, 3, '#ffe9a0');
    /* Papá Noel agarrado á corda no lado dereito */
    P(94, 14, 1, 70, '#e8e0d0'); P(90, 38, 12, 12, '#d8303a'); P(91, 30, 9, 8, '#f6d1b2'); P(90, 28, 11, 3, '#d8303a'); P(98, 25, 4, 4, '#d8303a'); P(100, 24, 2, 2, '#ffffff'); P(91, 34, 9, 5, '#ffffff');
    P(93, 31, 1, 1, '#1a1a1a'); P(97, 31, 1, 1, '#1a1a1a'); P(88, 36, 4, 3, '#d8303a'); P(98, 36, 5, 3, '#d8303a'); P(90, 50, 4, 8, '#d8303a'); P(97, 50, 4, 8, '#d8303a'); P(89, 57, 5, 3, '#1a1a1a'); P(97, 57, 5, 3, '#1a1a1a'); P(90, 46, 12, 2, '#1a1a1a');
  }));
  const caixa = x2(mk(110, 100, P => {   /* a caixa de agasallo xigante da Gran Vía, á que se pode entrar */
    P(0, 30, 110, 70, '#2a70d0'); for (let y = 32; y < 100; y += 4) for (let x = (y / 4 % 2) * 3; x < 110; x += 6) P(x, y, 2, 2, '#8ad0ff');
    P(48, 30, 14, 70, '#ffd23a'); P(0, 30, 110, 4, '#4a90f0'); P(40, 62, 30, 38, '#1a2a4a'); P(42, 64, 26, 36, '#3a3060'); for (let k = 0; k < 6; k++) P(45 + k * 4, 70 + (k % 3) * 8, 2, 2, LUZ[k]);
    P(20, 6, 30, 26, '#ffd23a'); P(60, 6, 30, 26, '#ffd23a'); P(26, 12, 18, 14, '#2a70d0'); P(66, 12, 18, 14, '#2a70d0'); P(48, 14, 14, 18, '#ffd23a'); for (let x = 22; x < 90; x += 5) P(x, 6, 2, 2, '#fff6c0'); }));
  const carro = x2(mk(120, 70, P => {   /* carro de cabalos de luz na rúa do Príncipe */
    const L = (x, y, w, h) => { P(x, y, w, h, '#fff0a0'); };
    for (let x = 6; x < 46; x++){ const y = 30 - Math.round(Math.sin((x - 6) / 40 * Math.PI) * 8); L(x, y, 1, 1); } L(6, 30, 2, 24); L(44, 22, 2, 30); L(38, 10, 2, 14); L(36, 8, 8, 2); L(10, 40, 34, 2);
    for (let k = 0; k < 2; k++){ const x = 60 + k * 26; L(x, 30, 22, 2); L(x, 30, 2, 22); L(x + 20, 30, 2, 22); L(x + 18, 18, 2, 14); L(x + 16, 14, 8, 4); L(x - 4, 26, 4, 2); }
    for (const x of [8, 34]){ for (let a = 0; a < 6.28; a += .35) L(x + 8 + Math.round(Math.cos(a) * 9), 54 + Math.round(Math.sin(a) * 9), 2, 2); }
    L(44, 34, 16, 1); for (let k = 0; k < 12; k++) P(6 + k * 9, 4 + (k % 3) * 3, 2, 2, LUZ[k % 6]); }, '#3a2a10'));
  const VIALIA = x2(mk(170, 70, (P, gg) => {   /* Vialia: a estación de Urzaiz co centro comercial e a cuberta curva */
    P(0, 30, 170, 40, '#3a4a5a'); for (let x = 2; x < 168; x += 8) P(x, 34, 6, 30, '#8ac0e8'); for (let x = 2; x < 168; x += 8) P(x, 34, 6, 3, '#c8e4ff');
    for (let x = 0; x < 170; x++){ const y = 30 - Math.round(Math.sin(x / 169 * Math.PI) * 22); P(x, y, 1, 30 - y, '#e8ecf0'); P(x, y, 1, 2, '#ffffff'); if (x % 10 === 0) P(x, y, 1, 30 - y, '#c8ccd4'); }
    gg.fillStyle = '#ffffff'; gg.font = 'bold 9px sans-serif'; gg.textAlign = 'center'; gg.fillText('VIALIA', 86, 52); for (let x = 4; x < 170; x += 6) P(x, 28 - Math.round(Math.sin(x / 169 * Math.PI) * 22), 2, 2, LUZ[(x / 6 | 0) % 6]); }));
  const noriaBase = x2(mk(40, 46, P => { P(4, 0, 6, 46, '#c8ccd4'); P(30, 0, 6, 46, '#c8ccd4'); P(0, 40, 40, 6, '#5a5a62'); for (let y = 4; y < 40; y += 8){ P(6, y, 28, 2, '#a8acb4'); } P(14, 30, 12, 10, '#d8303a'); P(16, 32, 8, 4, '#ffd23a'); }));
  const MERCADO = x2(mk(60, 40, P => { P(0, 14, 60, 26, '#8a5a34'); P(2, 16, 56, 14, '#3a2a1a'); for (let x = 4; x < 56; x += 10){ P(x, 18, 8, 10, '#ffd88a'); } for (let x = 0; x < 60; x += 6){ P(x, 6, 6, 10, x % 12 ? '#ffffff' : '#d8303a'); } P(0, 4, 60, 3, '#6a4a2a'); for (let x = 2; x < 60; x += 4) P(x, 2, 2, 2, LUZ[(x / 4 | 0) % 6]); }));
  const BICO = x2(mk(48, 50, (P, gg) => {   /* posto de Bico de Xeado xunto á noria */
    P(2, 18, 44, 32, '#f4f0e6'); P(4, 22, 40, 12, '#cfe8ff'); P(0, 14, 48, 6, '#e8508a'); for (let x = 0; x < 48; x += 8) P(x, 20, 8, 3, x % 16 ? '#ffffff' : '#e8508a');
    P(6, 0, 36, 14, '#ffffff'); P(7, 1, 34, 12, '#e8508a'); gg.fillStyle = '#ffffff'; gg.font = 'bold 6px sans-serif'; gg.textAlign = 'center'; gg.fillText('BICO DE', 25, 7); gg.fillText('XEADO', 25, 13);
    P(10, 26, 6, 6, '#e8b060'); P(20, 26, 6, 6, '#ffb3c1'); P(30, 26, 6, 6, '#b8e8a8'); P(4, 36, 40, 2, '#c8c0b0'); P(20, 40, 8, 10, '#8a5a34'); }));
  const BONECO = x2(mk(70, 110, P => {   /* boneco de neve xigante iluminado de Vía Norte */
    const disco = (cx, cy, r) => { for (let y = -r; y <= r; y++){ const w = Math.round(Math.sqrt(r * r - y * y)); P(cx - w, cy + y, w * 2, 1, '#eef2ff'); } for (let a = 0; a < 6.28; a += .3) P(cx + Math.round(Math.cos(a) * (r - 1)), cy + Math.round(Math.sin(a) * (r - 1)), 2, 2, '#bfe4ff'); };
    disco(35, 80, 28); disco(35, 36, 20); P(20, 6, 30, 6, '#1a1a2a'); P(26, -8, 18, 16, '#1a1a2a'); P(26, 2, 18, 3, '#d8303a'); P(29, 30, 3, 3, '#1a1a1a'); P(39, 30, 3, 3, '#1a1a1a'); P(33, 36, 10, 3, '#f08a2a');
    P(14, 52, 42, 6, '#d8303a'); P(46, 52, 6, 18, '#d8303a'); for (const y of [64, 78, 92]) P(33, y, 4, 4, '#1a1a1a'); }));
  const PARQUE = x2(mk(60, 60, P => { P(0, 48, 60, 12, '#3a7a3a'); P(26, 4, 8, 6, '#ffd23a'); for (let y = 10; y < 48; y++){ const w = Math.round(2 + (y - 10) * .38); P(30 - w, y, w * 2, 1, '#1a6a3a'); if (y % 4 === 0) for (let x = 30 - w + 1; x < 30 + w; x += 4) P(x, y, 2, 2, LUZ[(x + y) % 6]); }
    P(2, 34, 2, 14, '#e8303a'); P(14, 34, 2, 14, '#e8303a'); P(2, 34, 14, 2, '#e8303a'); P(6, 40, 6, 1, '#5a5a62'); P(44, 38, 14, 10, '#2a70d0'); P(46, 34, 4, 4, '#ffd23a'); }));
  const PORTAL = x2(mk(70, 120, (P, gg) => {   /* o portal da Travesía */
    P(0, 0, 70, 120, '#d8ccb4'); for (let y = 6; y < 80; y += 18) for (let x = 6; x < 64; x += 20){ P(x, y, 12, 12, '#ffd88a'); P(x, y, 12, 2, '#a89878'); P(x + 5, y, 2, 12, '#a89878'); }
    P(20, 82, 30, 38, '#4a3a2a'); P(22, 84, 26, 36, '#6a5a48'); P(24, 86, 10, 30, '#8ac0e8'); P(36, 86, 10, 30, '#8ac0e8'); P(33, 100, 4, 2, '#ffd23a');
    for (let x = 18; x < 54; x += 3) P(x, 79, 2, 2, LUZ[(x / 3 | 0) % 6]); }));
  const SEMAF = x2(mk(10, 50, P => { P(4, 14, 2, 36, '#2a2a32'); P(1, 0, 8, 16, '#1a1a22'); P(3, 2, 4, 4, '#3a1a1a'); P(3, 9, 4, 4, '#4aff7a'); }));
  const SINAL = x2(mk(80, 60, (P, gg) => {   /* indicador do desvío na Farola */
    P(38, 20, 4, 40, '#3a3a42'); P(0, 0, 38, 18, '#2a6a3a'); P(42, 0, 38, 18, '#2a4a8a'); P(0, 0, 38, 2, '#4a9a5a'); P(42, 0, 38, 2, '#4a7aba');
    gg.fillStyle = '#ffffff'; gg.font = 'bold 7px sans-serif'; gg.textAlign = 'center'; gg.fillText('◀ URZAIZ', 20, 9); gg.fillText('VIALIA', 20, 16); gg.fillText('GRAN VÍA ▶', 62, 9); gg.fillText('VENEZUELA', 62, 16); }));
  const coche = c => mk(26, 16, P => { P(1, 6, 24, 8, c); P(5, 1, 15, 6, esc(c, .1)); P(6, 2, 13, 4, '#3a4a6a'); P(1, 12, 24, 2, esc(c, .3)); P(2, 13, 5, 3, '#1a1a1a'); P(19, 13, 5, 3, '#1a1a1a'); P(1, 8, 3, 2, '#ff4a3a'); P(22, 8, 3, 2, '#ff4a3a'); });
  const COCHES = ['#d8d8e0', '#2a2a32', '#8a1a1a', '#2a4a8a', '#c8c0a8', '#4a6a4a'].map(coche);
  const ARBORE_B = x2(mk(30, 64, P => {   /* árbore do bulevar con luces enroladas */
    P(13, 36, 4, 28, '#4a3020'); P(14, 36, 1, 28, '#6a4a30');
    for (const [cx, cy, r] of [[15, 22, 13], [8, 28, 8], [22, 28, 8], [15, 10, 9]]) for (let y = -r; y <= r; y++){ const w = Math.round(Math.sqrt(r * r - y * y)); P(cx - w, cy + y, w * 2, 1, y < -r / 3 ? '#2a5a3a' : '#1e4a30'); }
    for (let k = 0; k < 40; k++){ const a = k * 2.4, r = 3 + (k % 9); P(15 + Math.round(Math.cos(a) * r), 22 + Math.round(Math.sin(a) * r * .9) - 4, 1, 1, LUZ[k % 6]); }
    for (let y = 38; y < 62; y += 3) P(13 + (y % 2) * 3, y, 1, 1, '#ffe9a0'); }));
  const BANCO = mk(26, 12, P => { P(0, 0, 26, 2, '#7a4a2a'); P(0, 3, 26, 2, '#8a5a34'); P(0, 6, 26, 2, '#7a4a2a'); P(2, 8, 2, 4, '#2a2a32'); P(22, 8, 2, 4, '#2a2a32'); });
  const PEON = [0, 1].map(v => x2(mk(10, 46, P => { P(4, 12, 2, 34, '#2a2a32'); P(1, 0, 8, 13, '#1a1a22'); P(2, 1, 6, 5, v ? '#2a1a1a' : '#ff3a3a'); P(2, 7, 6, 5, v ? '#3aff7a' : '#1a2a1a');
    if (!v){ P(4, 1, 2, 2, '#ffd0d0'); P(3, 3, 4, 2, '#ffd0d0'); } else { P(4, 7, 2, 2, '#d0ffe0'); P(3, 9, 2, 2, '#d0ffe0'); P(6, 9, 1, 2, '#d0ffe0'); } })));
  const cocheF = c => x2(mk(32, 24, P => {   /* coche visto de fronte (vén pola rúa que cruza) */
    P(3, 9, 26, 11, c); P(6, 2, 20, 8, esc(c, .1)); P(8, 3, 16, 6, '#3a4a6a'); P(9, 3, 6, 2, '#6a8aba'); P(3, 9, 26, 1, cla(c, .25));
    P(3, 12, 6, 4, '#fff6c0'); P(23, 12, 6, 4, '#fff6c0'); P(4, 13, 3, 2, '#ffffff'); P(24, 13, 3, 2, '#ffffff'); P(11, 13, 10, 4, '#1a1a22'); for (let x = 12; x < 21; x += 2) P(x, 14, 1, 2, '#5a5a62');
    P(12, 18, 8, 2, '#f4f4f4'); P(3, 20, 5, 4, '#1a1a1a'); P(24, 20, 5, 4, '#1a1a1a'); P(1, 9, 3, 2, esc(c, .2)); P(28, 9, 3, 2, esc(c, .2)); }));
  const MACETA = x2(mk(22, 34, P => { P(2, 24, 18, 10, '#5a5a62'); P(3, 25, 16, 2, '#7a7a82'); P(2, 32, 18, 2, '#3a3a42');
    for (let y = 2; y < 24; y++){ const w = Math.round((y - 1) * .38); P(11 - w, y, w * 2, 1, y % 3 ? '#1e5a34' : '#2a6a3e'); } P(10, 0, 2, 3, '#ffd23a');
    for (let k = 0; k < 12; k++){ const y = 5 + k * 1.6, w = (y - 1) * .38; P(Math.round(11 - w + ((k * 7) % 5) / 5 * w * 2), Math.round(y), 1, 1, LUZ[k % 6]); } }));
  const QUIOSCO = x2(mk(34, 46, P => { P(2, 10, 30, 34, '#2a5a4a'); P(0, 4, 34, 7, '#1e4a3a'); P(4, 0, 26, 5, '#2a5a4a'); P(4, 14, 26, 14, '#ffe2a0');
    for (let k = 0; k < 6; k++) P(5 + k * 4, 15, 3, 12, ['#d8303a', '#2a70d0', '#ffd23a', '#f4f4f4', '#2a8a4a', '#c84aa8'][k]); P(2, 30, 30, 2, '#1e4a3a'); P(6, 6, 22, 3, '#f4f0e6'); for (let x = 2; x < 32; x += 3) P(x, 11, 1, 1, LUZ[x % 6]); }));
  const PARADA = x2(mk(46, 48, P => { P(2, 0, 42, 4, '#2a2a32'); P(3, 4, 2, 44, '#5a5a62'); P(41, 4, 2, 44, '#5a5a62'); P(5, 6, 36, 30, 'rgba(160,200,230,.35)'); P(30, 6, 11, 30, '#f4f0e6');
    P(31, 8, 9, 14, '#d8303a'); P(32, 10, 7, 2, '#ffffff'); P(32, 14, 5, 1, '#ffffff'); P(31, 24, 9, 10, '#2a70d0'); P(8, 30, 20, 3, '#5a5a62'); P(9, 33, 2, 6, '#3a3a42'); P(25, 33, 2, 6, '#3a3a42'); P(18, 1, 10, 2, '#ffd23a'); }));
  const COCHEF = ['#d8d8e0', '#2a2a32', '#c8202e', '#2a4a8a', '#e8c860', '#4a6a4a'].map(cocheF);
  const ESTRELA = mk(12, 12, P => { P(5, 0, 2, 12, '#ffd23a'); P(0, 5, 12, 2, '#ffd23a'); P(3, 3, 6, 6, '#ffd23a'); P(4, 4, 2, 2, '#fff6c0'); P(1, 1, 2, 2, '#ffe680'); P(9, 9, 2, 2, '#ffe680'); P(9, 1, 2, 2, '#ffe680'); P(1, 9, 2, 2, '#ffe680'); });
  const PUFF = [0, 1, 2].map(k => mk(30, 30, P => { for (let i = 0; i < 9; i++){ const a = i * .7 + k, r = 5 + k * 4, cx = 15 + Math.cos(a) * r * .8, cy = 15 + Math.sin(a) * r * .6, rr = 5 - k; for (let y = -rr; y <= rr; y++){ const w = Math.round(Math.sqrt(rr * rr - y * y)); P(cx - w, cy + y, w * 2, 1, k === 2 ? '#e8e8f0' : '#ffffff'); } } }, '#b8b8c8'));

  /* ======================= O MUNDO ======================= */
  const TR = [];   // tramos colocados: {id, x0, x1}
  const ENT = [], PROPS = [], LOCKS = [];
  let xFin = 0;
  const S = {x: 40, y: 140, z: 0, vz: 0, f: 1, kx: 0, accT: 0, masT: 0, golpeT: 0, invT: 0, ninjaT: 0, puffT: 0, enerxia: 100, tempo: N.tempo, pts: 0, fisio: 0,
    combo: 0, comboT: 0, curas: 0, apartados: 0, gofre: false, castanas: false, luces: 0, ruta: null, fin: false, fase: 'intro', faseT: 0, t: 0, saltos: 0, foto: 0, boings: 0, erroVisto: false, chegada: 0};
  let camX = 0, camMin = 0, lock = null, goT = 0, banner = null;
  const Ym = (Y0 + Y1) / 2;
  const yR = () => Y0 + 2 + Math.random() * (Y1 - Y0 - 4);
  const ent = (tipo, x, y, o = {}) => { const e = Object.assign({tipo, x, y, z: 0, vx: 0, vy: 0, f: -1, t: Math.random() * 3, estado: 'anda', feito: false, durme: true}, o); ENT.push(e); return e; };
  const prop = (im, x, y, s = 1, o = {}) => PROPS.push(Object.assign({im, x, y, s}, o));
  const pobo = () => POBO[rnd(POBO.length)];

  function colocaTramo(id){
    const x0 = TR.length ? TR[TR.length - 1].x1 : 0, T = TRAMOS[id], x1 = x0 + T.len;
    TR.push({id, x0, x1, nome: T.nome, n: TR.length + 1}); xFin = x1;
    const d = N.dens, mov = (a, b) => { /* xente que pasa, ao chou */
      for (let x = a; x < b; x += (60 + Math.random() * 50) / d){ const r = Math.random();
        if (r < .52) ent('presa', x0 + x + 120, yR(), {vx: -ra(24, 36) * N.vel, p: pobo()});
        else if (r < .68) ent('paseante', x0 + x, yR(), {vx: ra(7, 12), f: 1, p: pobo()});
        else if (r < .78) ent('familia', x0 + x + 140, yR() - 4, {vx: -ra(18, 24) * N.vel, fam: FAM[rnd(FAM.length)]});
        else if (r < .87 && id !== 'principe') ent('patinete', x0 + x + 260, yR(), {vx: -ra(70, 88) * N.vel, sp: NENOS[rnd(2)]});
        else if (r < .94) ent('carrino', x0 + x + 160, yR(), {vx: -ra(18, 24) * N.vel, p: pobo()});
        else ent('turron', x0 + x + 40, yR(), {});
      } };
    const turrons = (a, b, n) => { for (let i = 0; i < n; i++) ent('turron', x0 + a + (b - a) * (i + .5) / n + ra(-10, 10), yR()); };
    const avo = (x) => ent('avo', x0 + x, yR(), {vx: -4, a: AVOS[rnd(AVOS.length)]});
    const cable = (x) => { ent('cable', x0 + x, Ym, {}); ent('operario', x0 + x + 10, Y0 + 1, {estado: 'para'}); };
    const banco = (x, y) => ent('banco', x0 + x, y == null ? Y0 + 6 + Math.random() * 26 : y, {estado: 'para'});
    const marea = (x, nome) => { banco(x + 125, Ym + 2); lk(x, nome || 'MAREA DE XENTE!', L => { const n = Math.round(15 * d);
      for (let i = 0; i < n; i++){ const e = ent('presa', x0 + x + W + 10 + i * 9 + ra(0, 8), Y0 + 2 + ((i * 13) % (Y1 - Y0 - 4)), {vx: -ra(44, 54) * N.vel, p: pobo(), marea: true, durme: false}); L.ents.push(e); } }, saiu); };
    const alcalde = (x) => lk(x, 'O ALCALDE DAS LUCES!', L => { const a = ent('alcalde', x0 + x + W + 10, Ym, {durme: false, vx: -26}); L.ents.push(a); L.alc = a; }, L => L.alc.estado === 'feito');
    const lk = (x, nome, ini, ok) => LOCKS.push({x: x0 + x, nome, ini, ok, activo: false, feito: false, ents: []});
    const onda = (L, x, n, tipos) => { for (let i = 0; i < n; i++){ const tp = tipos[i % tipos.length], xx = x0 + x + W + 10 + i * (26 / d) + ra(0, 12), y = Y0 + 3 + ((i * 17) % (Y1 - Y0 - 6));
        const e = tp === 'familia' ? ent('familia', xx, y - 3, {vx: -ra(16, 22) * N.vel, fam: FAM[rnd(FAM.length)]}) : tp === 'carrino' ? ent('carrino', xx, y, {vx: -ra(18, 24) * N.vel, p: pobo()}) : tp === 'patinete' ? ent('patinete', xx + 60, y, {vx: -ra(70, 84) * N.vel, sp: NENOS[rnd(2)]}) : ent('presa', xx, y, {vx: -ra(26, 34) * N.vel, p: pobo()});
        e.durme = false; L.ents.push(e); } };
    const saiu = L => L.ents.every(e => e.feito || e.fora || e.x < S.x - 14 || e.x < camX - 20);
    if (['pedra', 'moderno'].includes(T.estilo)) for (let x = 60 + Math.random() * 60; x < T.len - 40; x += 110 + Math.random() * 90){ const r = Math.random();
      if (r < .45) prop(MACETA, x0 + x, Y0 - 2, 1); else if (r < .62 && T.estilo === 'moderno') prop(PARADA, x0 + x, Y0 - 1, 1); else if (r < .74) prop(QUIOSCO, x0 + x, Y0 - 1, 1); }
    switch (id){
      case 'sol':
        prop(caixa, x0 + 395, Y0 - 2, .28); prop(caixa, x0 + 228, Y0 - 3, .22); banco(120, Y0 + 24);
        ent('ostreira', x0 + 300, Y0 + 1, {estado: 'para'}); ent('turistas', x0 + 360, Y0 + 14, {estado: 'para'});
        alcalde(70); mov(300, 400); turrons(100, 400, 2); break;
      case 'principe':
        banco(90); ent('carmen', x0 + 330, Ym - 4, {vx: -12});
        ent('castaneira', x0 + 240, Y0 + 1, {estado: 'para'}); ent('gaiteiro', x0 + 690, Y0 + 1, {estado: 'para'});
        avo(380); avo(900); cable(820); mov(40, 440); mov(620, 1080); turrons(40, 1100, 5); ent('estrela', x0 + 560, Y1 - 4);
        lk(470, 'HORA PUNTA NO PRÍNCIPE!', L => onda(L, 470, 9, ['presa', 'presa', 'familia', 'presa', 'carrino', 'presa']), saiu); marea(740, 'MAREA DE XENTE NO PRÍNCIPE!'); break;
      case 'farola':
        prop(farola, x0 + 120, Y0 - 3, .62); prop(bola, x0 + 210, Y0 - 3, .5); prop(ARBORE_B, x0 + 40, Y0 - 3, 1);
        ent('celeste', x0 + 70, Y0 + 2, {estado: 'para'}); ent('sinal', x0 + 270, Y0 - 3, {estado: 'para'});
        lk(140, 'ELIXE O CAMIÑO!', L => { L.elixe = true; }, () => !!S.ruta);
        mov(30, 200); turrons(60, 300, 2); break;
      case 'colon':
        prop(ARBORE_B, x0 + 20, Y0 - 3, 1); prop(ARBORE_B, x0 + 400, Y0 - 3, 1);
        lk(60, 'DESFILE DE INCHABLES!', L => { const nI = 6; for (let i = 0; i < nI; i++){ const e = ent('inchable', x0 + 60 + W + 40 + i * 78, i % 2 ? Y0 + 12 : Y1 - 8, {vx: -ra(22, 28) * N.vel, sp: INCH[i % INCH.length], durme: false}); L.ents.push(e); } }, saiu);
        turrons(200, 420, 2); mov(250, 420); break;
      case 'granvia':
        for (let x = 30; x < 1000; x += 140) prop(ARBORE_B, x0 + x, Y0 - 3, 1);
        prop(caixa, x0 + 150, Y0 - 2, .5);
        for (let i = 0; i < 6; i++) ent('cola', x0 + 340 + i * 13, Y0 + 3 + (i % 2) * 2, {estado: 'para', p: pobo(), f: 1});
        avo(250); avo(820); cable(560); mov(40, 300); mov(480, 980); turrons(40, 1000, 4); ent('estrela', x0 + 470, Y0 + 30); ent('turistas', x0 + 900, Y0 + 12, {estado: 'para'});
        lk(640, 'REBAIXAS DE NADAL!', L => onda(L, 640, 10, ['presa', 'carrino', 'presa', 'patinete', 'familia', 'presa']), saiu); marea(830, 'MAREA NA GRAN VÍA!'); banco(200); break;
      case 'venezuela':
        prop(ARBORE_B, x0 + 60, Y0 - 3, 1); banco(640);
        avo(200); mov(30, 330); mov(470, 700); turrons(40, 700, 3);
        break;
      case 'urzaiz':
        avo(150); avo(520); cable(400); mov(30, 680); turrons(40, 680, 3); ent('estrela', x0 + 330, Y1 - 6);
        lk(280, 'HORA PUNTA EN URZAIZ!', L => onda(L, 280, 9, ['presa', 'patinete', 'presa', 'carrino', 'familia']), saiu); marea(500, 'MAREA EN URZAIZ!'); break;
      case 'vialia':
        prop(MERCADO, x0 + 470, Y0 - 3, .85); prop(MERCADO, x0 + 560, Y0 - 3, .85); prop(BONECO, x0 + 700, Y0 - 3, .5);
        ent('bico', x0 + 330, Y0 + 1, {estado: 'para'});
        for (let i = 0; i < 4; i++) ent('cola', x0 + 300 - i * 13, Y0 + 4 + (i % 2) * 2, {estado: 'para', p: pobo(), f: 1});
        avo(420); mov(40, 260); mov(400, 800); turrons(60, 800, 3); ent('turistas', x0 + 150, Y0 + 14, {estado: 'para'});
        lk(600, 'MERCADO DE NADAL!', L => onda(L, 600, 8, ['familia', 'presa', 'carrino', 'presa']), saiu); break;
      case 'urzaiz2':
        avo(140); mov(30, 500); turrons(40, 500, 2);
        break;
      case 'llorones':
        ent('semaforo', x0 + 106, Y0 - 3, {estado: 'para'}); ent('cruce', x0 + 110, Ym, {estado: 'para', w: 80, luz: 'verde', lt: 2}); turrons(220, 300, 1); break;
      case 'travesia':
        banco(110); mov(20, 140); turrons(30, 200, 2); ent('gonzalo', x0 + 215, Ym + 6, {vx: -7});
        ent('familiaCasa', x0 + 292, Y0 + 2, {estado: 'para'}); break;
    }
  }
  RUTAS.comun.forEach(colocaTramo);
  function escolle(r){ if (S.ruta) return; S.ruta = r; RUTAS[r].forEach(colocaTramo);
    fala(r === 'uz' ? 'Por Urzaiz e Vialia: hai noria!' : 'Por Colón e a Gran Vía!', S, 2); }
  const tramoEn = x => TR.find(t => x >= t.x0 && x < t.x1) || TR[TR.length - 1];

  /* ======================= ENTRADA (mando de recreativa) ======================= */
  const inp = {x: 0, y: 0, kx: 0, ky: 0, dx: 0, dy: 0, salto: false, accion: false, tS: -9, tA: -9};
  const dpad = cont.querySelector('.dpad'), bA = cont.querySelector('.b8.az'), bS = cont.querySelector('.b8.ve');
  const dir = e => { const r = dpad.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5, d = Math.hypot(dx, dy);
    if (d < .12){ inp.dx = inp.dy = 0; } else { const a = Math.atan2(dy, dx), s = Math.round(a / (Math.PI / 4)); inp.dx = Math.round(Math.cos(s * Math.PI / 4)); inp.dy = Math.round(Math.sin(s * Math.PI / 4)); }
    dpad.className = 'dpad' + (inp.dy < 0 ? ' u' : '') + (inp.dy > 0 ? ' d' : '') + (inp.dx < 0 ? ' l' : '') + (inp.dx > 0 ? ' r' : ''); };
  let dpId = null;
  dpad.addEventListener('pointerdown', e => { e.preventDefault(); dpId = e.pointerId; try { dpad.setPointerCapture(e.pointerId); } catch (_){} dir(e); });
  dpad.addEventListener('pointermove', e => { if (e.pointerId === dpId) dir(e); });
  const solta = e => { if (e.pointerId !== dpId) return; dpId = null; inp.dx = inp.dy = 0; dpad.className = 'dpad'; };
  dpad.addEventListener('pointerup', solta); dpad.addEventListener('pointercancel', solta); dpad.addEventListener('lostpointercapture', solta);
  const preme = (qual) => { const t = performance.now() / 1000; if (qual === 'S'){ inp.tS = t; salta(); } else { inp.tA = t; accion(); } if (Math.abs(inp.tS - inp.tA) < .16) especial(); };
  for (const [b, q] of [[bA, 'A'], [bS, 'S']]){ b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('on'); preme(q); }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => b.classList.remove('on')); b.addEventListener('contextmenu', e => e.preventDefault()); }
  const KEYS = {}, tecla = (e, on) => { const k = e.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'].includes(k)){ KEYS[k] = on; e.preventDefault(); }
    if (on && !e.repeat){ if (k === ' ' || k === 'k' || k === 'x') { preme('S'); e.preventDefault(); } if (k === 'j' || k === 'z' || k === 'enter'){ preme('A'); e.preventDefault(); } if (k === 'l') especial(); }
    inp.kx = (KEYS.arrowright || KEYS.d ? 1 : 0) - (KEYS.arrowleft || KEYS.a ? 1 : 0); inp.ky = (KEYS.arrowdown || KEYS.s ? 1 : 0) - (KEYS.arrowup || KEYS.w ? 1 : 0); };
  const kd = e => tecla(e, true), ku = e => tecla(e, false);
  addEventListener('keydown', kd); addEventListener('keyup', ku);

  /* ======================= ACCIÓNS DE ISA ======================= */
  const FALAS = [], POPS = [], FX = [];
  const fala = (txt, quen, dur = 1.8, cor = '#ffffff') => { for (const f of FALAS) if (f.quen === quen) f.t = Math.min(f.t, .15); FALAS.push({txt, quen, t: dur, cor}); };
  const pop = (txt, x, y, cor = '#ffe680') => POPS.push({txt, x, y, t: 1.1, cor});
  const pontos = (n, x, y, cor) => { S.pts += n; pop('+' + n, x, y, cor); };
  const libre = () => S.fase === 'xogo' && S.golpeT <= 0 && S.accT <= 0 && S.masT <= 0;
  function salta(){ if (lock && lock.elixe && !S.ruta){ escolle('gv'); return; } if (!libre() || (S.z > 0 && !S.banco) || S.vz > 0) return; S.vz = 178; S.z = .01; S.saltos++; }
  function preto(e, alc = 30){ const dx = (e.x - S.x) * S.f; return dx > -4 && dx < alc && Math.abs(e.y - S.y) < 11; }
  function accion(){
    if (lock && lock.elixe && !S.ruta){ escolle('uz'); return; }
    if (!libre()) return;
    S.accT = .34;
    /* que hai diante? */
    const xs = ENT.filter(e => !e.durme && !e.feito && preto(e, e.tipo === 'castaneira' || e.tipo === 'bico' ? 36 : 30));
    const un = t => xs.find(e => e.tipo === t);
    let e;
    if ((e = un('avo'))){ S.accT = 0; S.masT = .7; e.estado = 'cura'; e.t = 0; e.feito = true; S.curas++; S.fisio = Math.min(100, S.fisio + 34); pontos(60, e.x, e.y - 50, '#b8ffc8');
      setTimeout(() => fala(ch(['Ai, que alivio!', 'Mans de santa!', 'Como novo!', 'Grazas, filliña!']), e, 1.8, '#e8f4dc'), 450); if (S.fisio >= 100) banner = {t: 2.2, a: 'FISIO CHEA!', b: 'VERMELLO + AZUL: NINJA!'}; return; }
    const alc = ENT.find(a => a.tipo === 'alcalde' && !a.fora && (a.estado === 'agarda' || a.estado === 'conta') && Math.abs(a.x - S.x) < 70);
    if (alc && alc.estado === 'conta'){ alc.cont -= .55; pop('MÁIS RÁPIDO!', S.x, S.y - 62, '#ffe680'); S.pts += 10; return; }
    if (alc && alc.estado === 'agarda' && Math.abs(alc.x - S.x) < 40 && Math.abs(alc.y - S.y) < 16){ alc.estado = 'conta'; alc.cont = 10; alc.ult = 11; alc.t = 0; fala('Contamos? DEZ!', alc, 1.4, '#fff8e0'); banner = {t: 1.6, a: 'CONTA ATRÁS!', b: 'PREME ACCIÓN PARA IR MÁIS RÁPIDO'}; return; }
    if ((e = un('castaneira')) && !e.dado){ e.dado = true; S.castanas = true; S.enerxia = Math.min(100, S.enerxia + 30); pontos(50, e.x, e.y - 50); fala('Castañas quentiñas, rula!', e, 1.8, '#fff0d8'); return; }
    if ((e = un('bico')) && !e.dado){ e.dado = true; S.gofre = true; S.tempo += 8; pontos(400, e.x, e.y - 52, '#ffc8d8'); fala('Un gofre sen glute, por favor!', S, 1.6, '#e8f4dc'); setTimeout(() => fala('Aquí tes! Bo Nadal!', e, 1.6, '#ffe8f4'), 900); return; }
    if ((e = un('turistas')) && !e.dado){ e.dado = true; S.foto++; FX.push({tipo: 'flash', t: .25}); pontos(80, e.x + 16, e.y - 50); fala('Patata!', e, 1.4, '#ffffff'); return; }
    if ((e = un('celeste')) && !e.dado){ e.dado = true; pontos(30, e.x, e.y - 50, '#8ac8f0'); fala('Hala Celta! Bo Nadal!', e, 1.6, '#e0f2ff'); return; }
    if ((e = un('operario')) && !e.dado){ e.dado = true; fala('Pase, pase, señora!', e, 1.5); return; }
    if (xs.some(e => e.marea)){ fala(ch(['Son moitísimos!', 'Imposible pasar!']), S, 1); return; }
    const xente = xs.filter(e => ['presa', 'paseante', 'familia', 'carrino', 'cola'].includes(e.tipo));
    if (xente.length){ for (const p of xente) aparta(p); fala(ch(['Con permiso!', 'Perdón, pasaba!', 'Déixame pasar, por favor!', 'Bo Nadal! Con permiso!']), S, 1.1, '#e8f4dc'); return; }
    fala(ch(['Con permiso!', 'Bo Nadal!']), S, .8, '#e8f4dc');
  }
  function aparta(p, ninja){
    if (p.feito) return; p.feito = true; p.estado = 'aparta'; p.ty = p.y < Ym ? Y0 + ra(0, 3) : Y1 - ra(0, 3); if (p.tipo === 'cola') p.ty = p.y - 4;
    S.combo = S.comboT > 0 ? S.combo + 1 : 1; S.comboT = 2.2; S.apartados++;
    const n = (ninja ? 30 : 50) * Math.min(4, S.combo); pontos(n, p.x, p.y - 52, S.combo > 1 ? '#ffb86a' : '#ffe680');
    if (S.combo > 1) pop(S.combo + ' SEGUIDOS!', p.x, p.y - 60, '#ff9ad0');
    if (!ninja || Math.random() < .3) setTimeout(() => fala(p.tipo === 'familia' ? 'Bo Nadal!' : ch(['Adiante, rapaza!', 'Perdoa, muller!', 'Pasa, pasa!', 'Uy, perdón!', 'Felices festas!']), p, 1.4, '#fff8e0'), 200);
  }
  function especial(){
    if (S.fase !== 'xogo' || S.fisio < 100 || S.ninjaT > 0) return;
    S.fisio = 0; S.ninjaT = 6.5; S.puffT = .5; S.invT = 6.5; FX.push({tipo: 'puff', x: S.x, y: S.y, t: .5});
    banner = {t: 1.6, a: 'ISA NINJA!', b: ''};
    for (const e of ENT) if (!e.durme && !e.feito && e.x > camX && e.x < camX + W && ['presa', 'paseante', 'familia', 'carrino'].includes(e.tipo)) aparta(e, true);
  }
  function golpe(dano, de, msg){
    if (S.deus) return;
    if (S.invT > 0 || S.fase !== 'xogo') return;
    S.enerxia -= dano * N.dano; S.golpeT = .45; S.invT = 1.3; S.kx = (S.x < de.x ? -1 : 1) * 70; S.combo = 0; S.accT = S.masT = 0;
    FX.push({tipo: 'estrelas', x: S.x, y: S.y - 46, t: .6}); fala(msg || ch(['Ai! O libro!', 'Coidado co libro!', 'Uiii!']), S, 1.1, '#ffe0e0');
    if (S.enerxia <= 0){ S.enerxia = 0; rematar(false, 'libro'); }
  }

  /* ======================= ACTUALIZAR ======================= */
  function actualizar(dt){
    S.t += dt; S.faseT += dt;
    if (banner && (banner.t -= dt) <= 0) banner = null;
    if (goT > 0) goT -= dt;
    for (const f of FALAS) f.t -= dt; for (let i = FALAS.length - 1; i >= 0; i--) if (FALAS[i].t <= 0) FALAS.splice(i, 1);
    for (const p of POPS){ p.t -= dt; p.y -= 14 * dt; } for (let i = POPS.length - 1; i >= 0; i--) if (POPS[i].t <= 0) POPS.splice(i, 1);
    for (const f of FX) f.t -= dt; for (let i = FX.length - 1; i >= 0; i--) if (FX[i].t <= 0) FX.splice(i, 1);
    if (S.fase === 'intro'){ if (S.faseT > 2.4){ S.fase = 'xogo'; banner = {t: 1.8, a: 'TRAMO 1', b: TR[0].nome}; } return; }
    if (S.fase === 'chegada'){ S.chegada += dt; S.z = Math.max(0, S.z + S.vz * dt); S.vz -= 520 * dt; if (S.z <= 0 && S.chegada < 2.4){ S.vz = 120; S.z = .01; } if (S.chegada > 4.2) rematar(true); return; }
    if (S.fase !== 'xogo') return;
    S.tempo -= dt; if (S.tempo <= 0){ S.tempo = 0; rematar(false, 'tempo'); return; }
    for (const k of ['accT', 'masT', 'golpeT', 'invT', 'ninjaT', 'puffT', 'comboT', 'luces']) if (S[k] > 0) S[k] = Math.max(0, S[k] - dt);
    if (S.comboT <= 0) S.combo = 0;
    /* movemento */
    const ix = inp.dx || inp.kx, iy = inp.dy || inp.ky, v = S.ninjaT > 0 ? 1.6 : 1, px = S.x, py = S.y;
    if (S.golpeT <= 0 && S.accT <= 0 && S.masT <= 0){ S.x += ix * 52 * v * dt; S.y += iy * 34 * v * dt; if (ix) S.f = ix; S.anda = ix || iy ? S.anda + dt * (S.ninjaT > 0 ? 14 : 9) : 0; }
    else if (S.z > 0 && S.golpeT <= 0){ S.x += ix * 40 * dt; }
    if (S.kx){ S.x += S.kx * dt; S.kx *= Math.pow(.02, dt); if (Math.abs(S.kx) < 3) S.kx = 0; }
    S.y = Math.max(Y0, Math.min(Y1, S.y));
    /* bancos: pódese subir a eles dun salto */
    const bn = ENT.find(b => b.tipo === 'banco' && !b.fora && Math.abs(S.x - b.x) < 16 && Math.abs(S.y - b.y) < 4), AB = 10;
    if (bn && S.z < AB - 1 && !(S.banco === bn)){ const den = (x, y) => Math.abs(x - bn.x) < 16 && Math.abs(y - bn.y) < 4; if (!den(px, py)){ if (!den(px, S.y)) S.x = px; else if (!den(S.x, py)) S.y = py; else { S.x = px; S.y = py; } } }
    if (S.z > 0 || S.vz > 0){ const z0 = S.z; S.z += S.vz * dt; S.vz -= 520 * dt;
      if (bn && S.vz <= 0 && z0 >= AB - .6 && S.z <= AB){ S.z = AB; S.vz = 0; if (S.banco !== bn){ S.banco = bn; if (!bn.dito){ bn.dito = 1; pop('ENRIBA DO BANCO!', S.x, S.y - 70, '#9affc0'); } } }
      else if (S.z <= 0){ S.z = 0; S.vz = 0; S.banco = null; } }
    if (S.banco && (!bn || bn !== S.banco)){ S.banco = null; if (S.z > 0 && S.vz === 0) S.vz = -1; }
    /* cámara: só avanza; párase nos encontros */
    if (!lock){ for (const L of LOCKS) if (!L.feito && !L.activo && camX >= L.x - 1){ lock = L; L.activo = true; L.ini(L); banner = {t: 2, a: L.nome, b: ''}; break; } }
    if (lock && lock.ok(lock)){ lock.feito = true; lock = null; goT = 2.5; pontos(200, camX + W / 2, 60, '#9affc0'); }
    const obx = S.x - 78, lim = lock ? lock.x : xFin - W;
    camX = Math.max(camMin, Math.min(lim, camX + (obx - camX) * Math.min(1, dt * 5))); camMin = camX;
    S.x = Math.max(camX + 8, Math.min(Math.min(camX + W - 8, xFin - 6), S.x));
    /* elección de ruta na Farola */
    const tr = tramoEn(S.x); if (tr !== S.tr){ if (S.tr) banner = {t: 2, a: 'TRAMO ' + tr.n, b: tr.nome}; S.tr = tr; $h('h-tramo').textContent = tr.nome.toUpperCase(); }
    /* chegada á casa */
    const tv = TR.find(t => t.id === 'travesia'); if (tv && S.x > tv.x0 + 262){ S.fase = 'chegada'; S.chegada = 0; S.f = 1; banner = {t: 4, a: 'NA CASA!', b: 'TRAVESÍA'}; fala('Xa estou aquí!', S, 2); const fc = ENT.find(e => e.tipo === 'familiaCasa'); if (fc){ setTimeout(() => fala(S.gofre ? 'Trouxeches gofre sen glute!' : 'Que libro mercaches, mamá?', {x: fc.x + 14, y: fc.y}, 2.4, '#ffe8f4'), 900); setTimeout(() => fala('Xa era hora! Imos?', {x: fc.x - 12, y: fc.y}, 2, '#e8eef8'), 2000); } return; }
    /* entidades */
    for (const e of ENT){
      if (e.fora) continue;
      if (e.durme){ if (e.x < camX + W + 50) e.durme = false; else continue; }
      if (e.x < camX - 80 && e.tipo !== 'cruce'){ e.fora = true; continue; }
      e.t += dt;
      actualizaEnt(e, dt);
    }
  }
  const caixaCol = (e, dx, dy) => Math.abs(e.x - S.x) < dx && Math.abs(e.y - S.y) < dy;
  function actualizaEnt(e, dt){
    const ninja = S.ninjaT > 0;
    switch (e.tipo){
      case 'presa': case 'paseante': case 'familia': case 'carrino': case 'avo': {
        if (e.estado === 'aparta'){ e.y += Math.sign(e.ty - e.y) * Math.min(Math.abs(e.ty - e.y), 70 * dt); e.x += e.vx * .5 * dt; if (Math.abs(e.ty - e.y) < 1) e.estado = 'pasa'; break; }
        if (e.estado === 'cura'){ if (e.t > 3) e.estado = 'pasa'; break; }
        if (e.tipo === 'avo' && e.feito) { e.x += 14 * dt * (e.estado === 'pasa' ? -1 : 0); break; }
        if (e.estado === 'para') break;
        e.x += e.vx * dt;
        if (e.feito) break;
        const ancho = e.tipo === 'carrino' ? 15 : e.tipo === 'familia' ? 11 : 8;
        const cx = e.tipo === 'carrino' ? e.x - 10 : e.x;
        if (Math.abs(cx - S.x) < ancho && Math.abs(e.y - S.y) < 5.5 && S.z < (S.banco ? 6 : 16)){
          if (ninja){ aparta(e, true); break; }
          if (e.tipo === 'paseante' || e.tipo === 'avo'){ S.x = e.x + (S.x < e.x ? -9 : 9); if (!e.queixa){ e.queixa = 1; fala(e.tipo === 'avo' ? 'Ai, as miñas costas!' : 'Uy, con calma!', e, 1.3); } break; }
          e.feito = true; golpe(e.tipo === 'carrino' ? 12 : 10, e, e.tipo === 'carrino' ? 'Coidado co bebé!' : null); fala(ch(['Ai, perdón!', 'Que présa!', 'Uy!']), e, 1.2, '#fff8e0'); }
        break; }
      case 'patinete':
        e.x += e.vx * dt;
        if (!e.feito && Math.abs(e.x - S.x) < 9 && Math.abs(e.y - S.y) < 5.5){
          if (S.z > 9 || ninja){ e.feito = true; pontos(40, e.x, e.y - 40, '#9ad8ff'); if (!ninja) pop('SALTO!', S.x, S.y - 60, '#9ad8ff'); }
          else { e.feito = true; golpe(14, e, 'Ui, o patinete!'); fala('Perdón!!', e, 1); } }
        break;
      case 'cable': {
        const lx = y => e.x - 8 + (y - Y0) / (Y1 - Y0) * 16, xl = lx(S.y);
        if (e.px != null && e.px < xl && S.x >= xl && !e.feito){ e.feito = true; if (S.z > 5 || ninja){ pontos(20, S.x, S.y - 60, '#9ad8ff'); } else { golpe(8, {x: S.x + 1}, 'O cable das luces!'); } }
        e.px = S.x; break; }
      case 'operario': case 'castaneira': case 'gaiteiro': case 'ostreira': case 'celeste': case 'bico': case 'sinal': case 'turistas': case 'semaforo':
        if (e.tipo !== 'sinal' && e.tipo !== 'semaforo' && Math.abs(e.x - S.x) < 11 && Math.abs(e.y - S.y) < 4) S.y = e.y + 4;   // están quietos: hai que rodealos
        if (!e.dito && Math.abs(e.x - S.x) < 60){ e.dito = true; const t = {ostreira: 'Ostriñas para a cea!', gaiteiro: 'Unha muiñeira de Nadal!', celeste: 'Bo Nadal, veciña!', castaneira: 'Castañas quentes!', bico: 'Gofres sen glute!', turistas: 'Unha foto connosco?'}[e.tipo];
          if (t) fala(t, e, 1.8, '#fff8e0'); }
        break;
      case 'cola':
        if (e.estado === 'aparta'){ e.y += Math.sign(e.ty - e.y) * Math.min(Math.abs(e.ty - e.y), 30 * dt); break; }
        if (Math.abs(e.x - S.x) < 7 && Math.abs(e.y - S.y) < 4.5){ if (ninja) aparta(e, true); else S.y = e.y + 4.5; }
        break;
      case 'turron': case 'estrela':
        if (!e.feito && Math.abs(e.x - S.x) < 8 && Math.abs(e.y - S.y) < 6 && S.z < 12){ e.feito = true; e.fora = true;
          if (e.tipo === 'turron'){ S.enerxia = Math.min(100, S.enerxia + 12); pontos(25, e.x, e.y - 20, '#f8e0b0'); } else { pontos(150, e.x, e.y - 20, '#ffe680'); S.tempo += 5; pop('+5 S', e.x, e.y - 28, '#9affc0'); } }
        break;
      case 'inchable': {
        e.x += e.vx * dt; e.bob = Math.abs(Math.sin(e.t * 3)) * 3;
        if (Math.abs(e.x - S.x) < 26 && Math.abs(e.y - S.y) < 8){
          if (S.z > 16 && S.vz < 0){ S.vz = 230; S.boings++; pontos(80, S.x, S.y - 80, '#ffb0e0'); pop('BOING!', S.x, S.y - 90, '#ff8ad0'); e.squash = .3; }
          else if (!ninja && S.z <= 16 && S.invT <= 0) golpe(16, e, 'Contra o inchable! Hai que saltar enriba!'); }
        if (e.squash > 0) e.squash -= dt;
        break; }
      case 'alcalde':
        if (e.estado === 'anda'){ e.x += e.vx * dt; if (e.x < camX + 120){ e.estado = 'agarda'; e.t = 0; fala('Vigo é a capital do Nadal!', e, 2.4, '#fff8e0'); setTimeout(() => fala('Ai, non!', S, 1.6, '#e8f4dc'), 1300);
            /* chega unha marea de xente que rodea ao alcalde e a Isa */
            for (let i = 0; i < 18; i++){ let tx, ty;
              if (i < 10){ tx = camX + 12 + i * 17 + ra(-3, 3); ty = Y0 + ra(0, 8); }                       // detrás, arredor
              else { const lado = i % 2; tx = lado ? camX + W - 10 - ra(0, 22) : camX + 10 + ra(0, 22); ty = Y0 + 12 + ((i - 10) >> 1) * 11 + ra(-2, 2); }   // aos lados
              ent('publico', i % 2 ? camX + W + 20 + i * 4 : camX - 20 - i * 4, Math.max(Y0, Math.min(Y1, ty)), {durme: false, p: pobo(), tx, ty: Math.max(Y0, Math.min(Y1, ty)), estado: 'vai', f: i % 2 ? -1 : 1}); } } }
        else if (e.estado === 'agarda'){ if (e.t > 3.5 && !e.lembra){ e.lembra = 1; fala('Axúdame a acender as luces!', e, 2.2, '#fff8e0'); } }
        else if (e.estado === 'conta'){ e.cont -= dt; const n = Math.max(0, Math.ceil(e.cont));
          if (n < e.ult){ e.ult = n; const ps = ENT.filter(p => p.tipo === 'publico' && !p.fora); const nome = ['CERO', 'UN', 'DOUS', 'TRES', 'CATRO', 'CINCO', 'SEIS', 'SETE', 'OITO', 'NOVE', 'DEZ'][n];
            if (ps.length && n > 0) fala(nome[0] + nome.slice(1).toLowerCase() + '!', ch(ps), .8, '#fff8e0'); FX.push({tipo: 'num', n, t: .95}); }
          if (e.cont <= 0){ e.estado = 'festa'; e.t = 0; S.luces = 7; pontos(300, e.x, e.y - 56, '#fff6a0'); fala('WITH THE MUSIC!', e, 3, '#fff8e0'); banner = {t: 2.4, a: 'ACENDIDO!', b: 'BO NADAL, VIGO!'};
            for (const p of ENT) if (p.tipo === 'publico' && !p.fora){ p.estado = 'festa'; p.t = Math.random(); }
            for (let i = 0; i < 9; i++) FX.push({tipo: 'fogo', x: camX + ra(20, W - 20), y: ra(-ALT + 10, 40), t: 1.6 + i * .25, d: i * .25, c: ch(['#ff5a8a', '#ffd23a', '#5ab0ff', '#9affc0', '#ffffff', '#ff8a2a'])});
            for (let i = 0; i < 60; i++) FX.push({tipo: 'confeti', x: camX + ra(0, W), y: ra(-ALT - 20, 10), vx: ra(-8, 8), vy: ra(18, 34), t: ra(2.5, 4), c: ch(LUZ)}); } }
        else if (e.estado === 'festa'){ if (e.t > 1.6){ e.estado = 'feito'; e.t = 0; } }
        else if (e.estado === 'feito'){ if (!e.marchou && e.t > 1.2){ e.marchou = 1; for (const p of ENT) if (p.tipo === 'publico' && !p.fora){ p.estado = 'marcha'; p.t = 0; } }
          if (!e.dixo && S.x > e.x + 22){ e.dixo = 1; fala('WITH THE LIGHTS!', S, 2.4, '#e8f4dc'); } }
        if (e.estado !== 'feito' && Math.abs(e.x - S.x) < 10 && Math.abs(e.y - S.y) < 4) S.y = e.y + 4;
        break;
      case 'publico':
        if (e.estado === 'vai'){ const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy); if (d < 1){ e.estado = 'mira'; } else { e.x += dx / d * 40 * dt; e.y += dy / d * 26 * dt; e.f = dx < 0 ? -1 : 1; } }
        else if (e.estado === 'marcha'){ e.f = -1; e.x -= 34 * dt; if (e.x < camX - 30) e.fora = true; }
        break;
      case 'carmen': case 'gonzalo':
        e.x += e.vx * dt;
        if (Math.abs(e.x - S.x) < 12 && Math.abs(e.y - S.y) < 6) e.y += (e.y < S.y ? -20 : 20) * dt;
        if (!e.dito && e.x - S.x < 60){ e.dito = 1; e.t = 0;
          if (e.tipo === 'carmen'){ fala('Ola, Carmen!', S, 1.4, '#e8f4dc'); setTimeout(() => fala('Te cuento en un audio luego!', e, 2.6, '#ffe8f4'), 900); }
          else { fala('Boas noites, Isa! Que tal as compras?', e, 2.4, '#fff8e0'); setTimeout(() => fala('Moi ben, Gonzalo! Bo Nadal!', S, 2), 1500); } }
        break;
      case 'banco': break;
      case 'cruce': {
        e.lt -= dt; if (e.lt <= 0){ e.luz = e.luz === 'verde' ? 'vermello' : 'verde'; e.lt = e.luz === 'verde' ? 4.2 : 4.6; if (e.luz === 'vermello') e.prox = .3; }
        if (e.luz === 'vermello'){ e.prox -= dt; if (e.prox <= 0){ e.prox = 1.1 / N.vel + Math.random() * .6; ent('coche', e.x + 16 + Math.random() * (e.w - 32), CHAN - 4, {durme: false, sp: ch(COCHEF), vy: 62 * N.vel}); } }
        break; }
      case 'coche':
        e.y += e.vy * dt; if (e.y > H + 30) e.fora = true;
        if (Math.abs(e.x - S.x) < 15 && Math.abs(e.y - S.y) < 5 && S.z < 18 && !ninja) golpe(22, {x: S.x + 1}, 'Uiii! O semáforo!');
        break;
      case 'familiaCasa': break;
    }
  }

  /* ======================= DEBUXAR ======================= */
  const sx = x => x - camX;
  function chan(tt){
    for (const tr of TR){ if (tr.x1 < camX || tr.x0 > camX + W) continue;
      const a = Math.max(0, tr.x0 - camX), b = Math.min(W, tr.x1 - camX), est = TRAMOS[tr.id].estilo;
      const base = {pedra: '#7a746c', moderno: '#857d72', praza: '#8a8276', vialia: '#827a70', cruce: '#7a746c'}[est];
      const gr = g.createLinearGradient(0, CHAN, 0, H); gr.addColorStop(0, esc(base, .25)); gr.addColorStop(.25, base); gr.addColorStop(1, cla(base, .06)); g.fillStyle = gr; g.fillRect(a, CHAN, b - a, H - CHAN);
      g.save(); g.beginPath(); g.rect(a, CHAN, b - a, H - CHAN); g.clip();
      /* lousas de granito en perspectiva */
      const vy = CHAN - 220, cxv = W / 2;
      g.fillStyle = esc(base, .22);
      for (let k = 0; k < 9; k++){ const y = CHAN + 2 + Math.pow(k / 8, 1.5) * (H - CHAN - 2); g.fillRect(a, y, b - a, .5); }
      const paso = est === 'praza' ? 24 : 16, x0 = Math.floor((camX - 60) / paso) * paso;
      g.strokeStyle = esc(base, .22); g.lineWidth = .5; g.beginPath();
      for (let wx = x0; wx < camX + W + 60; wx += paso){ const xa = wx - camX, xb = cxv + (xa - cxv) * (H - vy) / (CHAN - vy); g.moveTo(xa, CHAN); g.lineTo(xb, H); } g.stroke();
      /* bordo da beirarrúa, xunto ás fachadas */
      g.fillStyle = esc(base, .35); g.fillRect(a, CHAN, b - a, 1.5); g.fillStyle = cla(base, .18); g.fillRect(a, CHAN + 1.5, b - a, .5);
      if (est === 'cruce'){ const zx = tr.x0 + 110 - camX; g.fillStyle = '#3a3a44'; g.fillRect(zx, CHAN, 80, H - CHAN);
        g.fillStyle = '#e8e8ec'; for (let y = CHAN + 4; y < H; y += 7){ const t = (y - CHAN) / (H - CHAN); g.fillRect(zx + 6 - t * 4, y, 68 + t * 8, 3.2 + t * 1.5); } }
      /* reflexos cálidos das tendas no chan */
      const tira8 = tira(tr.id);
      for (const lx of tira8.luces){ const x = tr.x0 + lx - 20 - camX; if (x < -30 || x > W + 30) continue; const rg = g.createRadialGradient(x, CHAN + 4, 1, x, CHAN + 4, 24); rg.addColorStop(0, 'rgba(255,200,120,.3)'); rg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = rg; g.fillRect(x - 26, CHAN, 52, 28);
        const st = g.createLinearGradient(0, CHAN + 1, 0, CHAN + 34); st.addColorStop(0, 'rgba(255,220,150,.16)'); st.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = st; for (const dx of [-9, -3, 4, 10]) g.fillRect(x + dx, CHAN + 1, 2.5, 33); }
      /* granito mollado de Vigo: os motivos de luz de enriba reflíctense en cor no chan, con escintilas que se moven ao camiñar */
      { const paso2 = 96, xs = Math.floor((Math.max(tr.x0, camX) - 40) / paso2) * paso2; g.globalCompositeOperation = 'lighter';
        for (let wx = xs; wx < Math.min(tr.x1, camX + W + 50); wx += paso2){ const x = wx - camX + 30; for (let k = 0; k < 5; k++){ const c = ['255,90,80', '255,214,90', '120,210,255', '255,130,210', '140,240,150'][(((k + (wx / paso2 | 0)) % 5) + 5) % 5], xx = x - 40 + k * 20 + Math.sin(tt * .8 + k) * 1.5;
          const rg2 = g.createLinearGradient(0, CHAN + 6, 0, CHAN + 50); rg2.addColorStop(0, `rgba(${c},.12)`); rg2.addColorStop(1, `rgba(${c},0)`); g.fillStyle = rg2; g.fillRect(xx - 1.5, CHAN + 6, 3, 44); } }
        for (let i = 0; i < 14; i++){ const wx = Math.floor(camX / 37) * 37 + i * 37, x = wx - camX + ((wx * 7) % 13), y = CHAN + 8 + ((wx * 13) % (H - CHAN - 14)), a = Math.max(0, Math.sin(tt * 2.2 + wx * .7)); if (a > .55){ g.fillStyle = `rgba(255,245,220,${(a - .55) * 1.6})`; g.fillRect(x, y, 1, 1); g.fillRect(x - 1.5, y + .3, 4, .4); } }
        g.globalCompositeOperation = 'source-over'; }
      g.restore();
    }
  }
  function fondo(tt){
    g.drawImage(CEO, 0, -TOPX, W, CHAN + TOPX); g.drawImage(LUA, 133, -ALT - 2, 50, 50);
    const gl = g.createLinearGradient(0, CHAN - 70, 0, CHAN); gl.addColorStop(0, 'rgba(255,140,120,0)'); gl.addColorStop(1, 'rgba(255,150,120,.22)'); g.fillStyle = gl; g.fillRect(0, CHAN - 70, W, 70);
    const px = (camX * .3) % SKY.L; g.drawImage(SKY.c, -px, 0, SKY.L, CHAN); g.drawImage(SKY.c, SKY.L - px, 0, SKY.L, CHAN);
    for (const tr of TR){ if (tr.x1 < camX - 40 || tr.x0 > camX + W + 40) continue;
      if (tr.id === 'vialia'){ noria(tr.x0 + 232 - camX, 4, 66, tt); D(VIALIA, tr.x0 + 196 - camX, CHAN + 1, 1.18); }
      if (tr.id === 'llorones') ruaCruce(tr.x0 + 110 - camX);
      const t8 = tira(tr.id); g.drawImage(t8.c, tr.x0 - 20 - camX, -TOPX, t8.c.width, CHAN + 2 + TOPX);
    }
    const up = g.createLinearGradient(0, CHAN, 0, CHAN - 60); up.addColorStop(0, 'rgba(255,180,110,.2)'); up.addColorStop(1, 'rgba(255,180,110,0)'); g.fillStyle = up; g.fillRect(0, CHAN - 60, W, 60);
  }
  function ruaCruce(x){   /* a rúa que cruza en Llorones, cara ao fondo */
    g.fillStyle = '#2a2850'; g.fillRect(x, 20, 80, CHAN - 20);
    for (const [bx, bw, bh] of [[x + 2, 22, 50], [x + 26, 14, 64], [x + 42, 18, 44], [x + 62, 16, 58]]){ g.fillStyle = '#3a3462'; g.fillRect(bx, CHAN - 16 - bh, bw, bh); for (let yy = CHAN - 14 - bh; yy < CHAN - 18; yy += 4) for (let xx = bx + 1.5; xx < bx + bw - 2; xx += 3.5) if ((xx * 3 + yy) % 7 < 3){ g.fillStyle = '#ffd88a'; g.fillRect(xx, yy, 1.5, 2); } }
    g.fillStyle = '#34343e'; g.beginPath(); g.moveTo(x, CHAN + 1); g.lineTo(x + 30, CHAN - 16); g.lineTo(x + 50, CHAN - 16); g.lineTo(x + 80, CHAN + 1); g.fill();
    g.fillStyle = '#e8e0a0'; for (let k = 0; k < 4; k++){ const t = k / 4; g.fillRect(x + 40 - .5, CHAN - 16 + t * 16, 1, 2); }
  }
  /* a árbore xigante da Porta do Sol: cono de fíos de LED cara á estrela, con espectáculo de luz, e o bosque de árbores en V arredor */
  function arboreSol(tx, tt){
    const base = CHAN + 4, Ht = Math.max(96, CHAN + 4 + ALT - 14), yb = base - 15, yt = base - Ht + 14, modo = Math.floor(tt / 5) % 4;
    const gl = g.createRadialGradient(tx, (yb + yt) / 2, 4, tx, (yb + yt) / 2, Ht * .6); gl.addColorStop(0, modo === 1 ? 'rgba(255,80,90,.4)' : 'rgba(255,220,140,.38)'); gl.addColorStop(1, 'rgba(255,200,140,0)'); g.fillStyle = gl; g.fillRect(tx - Ht * .6, yt - 20, Ht * 1.2, Ht);
    /* estrutura escura */
    g.fillStyle = 'rgba(30,20,50,.6)'; g.beginPath(); g.moveTo(tx, yt); g.lineTo(tx + 46, yb); g.lineTo(tx - 46, yb); g.fill();
    const NS = 27;
    for (let s = 0; s < NS; s++){ const u = s / (NS - 1) * 2 - 1, fr = 1 - Math.abs(u) * .4, L = Math.hypot(u * 46, yb - yt), n = Math.floor(L / 1.8);
      for (let i = 1; i <= n; i++){ const k = i / n, x = tx + u * 46 * k, y = yt + (yb - yt) * k; let c;
        if (modo === 0) c = (i * 7 + s * 3 + Math.floor(tt * 8)) % 11 === 0 ? '#ffffff' : '#ffd88a';
        else if (modo === 1) c = (i * 5 + s + Math.floor(tt * 10)) % 13 === 0 ? '#ffffff' : '#ff3a4a';
        else if (modo === 2) c = LUZ[Math.floor((y - tt * 30) / 6 + 600) % 6];
        else c = ((s + i * .5 - tt * 6) % NS + NS) % NS < 2.2 ? '#5ac8ff' : '#f4f4ff';
        const sz = fr > .75 ? 1.1 : .8; g.globalAlpha = .6 + fr * .4; g.fillStyle = c; g.fillRect(x - sz / 2, y - sz / 2, sz, sz); }
    }
    g.globalAlpha = 1;
    for (let r = 1; r <= 6; r++){ const k = r / 7, y = yt + (yb - yt) * k, hw = 46 * k; g.strokeStyle = modo === 1 ? 'rgba(255,230,230,.55)' : 'rgba(255,220,130,.6)'; g.lineWidth = .6; g.beginPath(); g.ellipse(tx, y, hw, 1.6 + k * 2, 0, 0, Math.PI); g.stroke(); }
    /* base cilíndrica con bancos */
    g.fillStyle = '#2a2240'; g.fillRect(tx - 38, yb, 76, base - yb); g.fillStyle = '#3a3258'; g.fillRect(tx - 38, yb, 76, 1.5);
    for (let k = 0; k < 19; k++){ g.fillStyle = LUZ[(k + Math.floor(tt * 4)) % 6]; g.fillRect(tx - 36 + k * 4, yb + 3, 1.5, 1.5); }
    g.fillStyle = '#5a4a3a'; g.fillRect(tx - 40, base - 5, 80, 2); g.fillStyle = '#3a2e24'; g.fillRect(tx - 40, base - 3, 80, 3);
    /* estrela grande */
    const sy = yt - 5, rot = tt * .6; g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 8; k++){ const a = rot + k * Math.PI / 4; g.strokeStyle = 'rgba(255,240,180,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(tx, sy); g.lineTo(tx + Math.cos(a) * 22, sy + Math.sin(a) * 22); g.stroke(); }
    const sg = g.createRadialGradient(tx, sy, 1, tx, sy, 18); sg.addColorStop(0, 'rgba(255,246,200,.7)'); sg.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = sg; g.fillRect(tx - 18, sy - 18, 36, 36);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#ffd23a'; g.beginPath(); for (let k = 0; k < 10; k++){ const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 4.2 : 10; g.lineTo(tx + Math.cos(a) * r, sy + Math.sin(a) * r); } g.fill();
    g.fillStyle = '#fff6c0'; g.beginPath(); for (let k = 0; k < 10; k++){ const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 2.2 : 5; g.lineTo(tx + Math.cos(a) * r, sy - .5 + Math.sin(a) * r); } g.fill();
  }
  function arboreV(vx, tt, k0){   /* árbores de luz en forma de V do bosque da Porta do Sol */
    const base = CHAN + 5, h = 74, c = ['#ffd88a', '#ff8ab0', '#8ad0ff', '#b8ff9a'][(Math.floor(tt / 2) + k0) % 4];
    g.fillStyle = '#2a2240'; g.fillRect(vx - 5, base - 4, 10, 4);
    for (const s of [-1, 1]) for (let i = 0; i <= 24; i++){ const k = i / 24, x = vx + s * k * 19, y = base - 4 - k * h; g.fillStyle = (i + Math.floor(tt * 6)) % 5 === 0 ? '#ffffff' : c; g.fillRect(x - .6, y - .6, 1.2, 1.2);
      if (i % 4 === 2) for (let j = 1; j < 5; j++){ g.fillStyle = c; g.globalAlpha = .7; g.fillRect(x - s * j * 1.6 - .4, y - j * .8 - .4, .8, .8); g.globalAlpha = 1; } }
    const gl = g.createRadialGradient(vx, base - h * .6, 2, vx, base - h * .6, 26); gl.addColorStop(0, 'rgba(255,220,180,.12)'); gl.addColorStop(1, 'rgba(255,220,180,0)'); g.fillStyle = gl; g.fillRect(vx - 26, base - h - 10, 52, h + 10);
  }
  function noria(cx, cy, r, tt){
    const rot = tt * .25;
    g.fillStyle = '#c8ccd4'; g.beginPath(); g.moveTo(cx - 3, cy); g.lineTo(cx - r * .6, CHAN); g.lineTo(cx - r * .6 + 4, CHAN); g.lineTo(cx, cy + 4); g.lineTo(cx + r * .6 - 4, CHAN); g.lineTo(cx + r * .6, CHAN); g.lineTo(cx + 3, cy); g.fill();
    g.strokeStyle = 'rgba(200,210,230,.8)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy, r * .82, 0, 7); g.stroke();
    for (let k = 0; k < 16; k++){ const a = rot + k * Math.PI / 8, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      g.strokeStyle = LUZ[k % 6]; g.lineWidth = .8; g.beginPath(); g.moveTo(cx, cy); g.lineTo(x, y); g.stroke();
      g.fillStyle = ['#d8303a', '#2a70d0', '#ffd23a', '#2a8a4a'][k % 4]; g.fillRect(x - 2.5, y, 5, 5); g.fillStyle = '#fff6c0'; g.fillRect(x - 1.5, y + 1, 3, 1.5); }
    for (let k = 0; k < 48; k++){ const a = -rot * 1.5 + k * Math.PI / 24; g.fillStyle = LUZ[(k + Math.floor(tt * 6)) % 6]; g.fillRect(cx + Math.cos(a) * r - .5, cy + Math.sin(a) * r - .5, 1, 1); }
    g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(cx, cy, 3, 0, 7); g.fill();
  }
  function luzRua(tt){   /* cables e motivos de luz por riba da rúa */
    const paso = 96, x0 = Math.floor((camX - 40) / paso) * paso;
    for (let wx = x0; wx < camX + W + 50; wx += paso){
      const tr = tramoEn(wx), tipos = MOTIVO_DE[tr.id] || ['estrela'], tipo = tipos[(((wx / paso | 0) % tipos.length) + tipos.length) % tipos.length], x = wx - camX + 30;
      g.strokeStyle = 'rgba(20,16,30,.8)'; g.lineWidth = .5; g.beginPath(); g.moveTo(x - 60, 2); g.quadraticCurveTo(x, 14, x + 60, 2); g.stroke();
      const on = (Math.floor(tt * 2.5 + wx) % 2) || S.luces > 0, m = MOTIVOS[tipo][on ? 1 : 0];
      for (let k = 0; k < 24; k++){ const s = k / 23, bx = x - 60 + s * 120, by = 2 + 24 * s * (1 - s) + .3; g.fillStyle = LUZ[(k + Math.floor(tt * 3 + wx)) % 6]; g.fillRect(bx - .5, by, 1, 1); }
      g.drawImage(m, x - 28, 5 + Math.sin(tt * 1.3 + wx) * .6, 56, 46);
      if (S.luces > 0){ g.globalAlpha = Math.min(1, S.luces) * .5; g.drawImage(MOTIVOS[tipo][1], x - 26, 4, 52, 42); g.globalAlpha = 1; }
    }
  }
  function farolasDiante(){
    const paso = 176, par = 1.28, base = camX * par, x0 = Math.floor((base - 40) / paso) * paso;
    for (let wx = x0; wx < base + W + 40; wx += paso){ const x = wx - base + 60; const tr = tramoEn(camX + x); if (TRAMOS[tr.id].estilo === 'praza' || tr.id === 'llorones') continue;
      const po = g.createRadialGradient(x, 166, 2, x, 166, 30); po.addColorStop(0, 'rgba(255,220,150,.2)'); po.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = po; g.fillRect(x - 32, 150, 64, 20);
      g.drawImage(FAROL, x - 11, 70, 22, 112); const rg = g.createRadialGradient(x, 82, 1, x, 82, 22); rg.addColorStop(0, 'rgba(255,233,160,.38)'); rg.addColorStop(1, 'rgba(255,233,160,0)'); g.fillStyle = rg; g.fillRect(x - 22, 60, 44, 44); }
  }
  const sombra = (x, y, w) => { g.fillStyle = 'rgba(10,6,20,.32)'; g.beginPath(); g.ellipse(x, y, w, w * .28, 0, 0, 7); g.fill(); };
  function spIsa(tt){
    const nin = S.ninjaT > 0, k = Math.floor(S.anda || 0) % 4;
    if (S.fase === 'chegada') return S.z > 0 ? IS.salto : IS.victoria;
    if (S.golpeT > 0) return IS.golpe;
    if (S.masT > 0) return IS.rehab;
    if (S.z > 0) return nin ? IS.ninxaSalto : IS.salto;
    if (S.accT > 0) return nin ? IS.ninxaAccion : IS.accion;
    if (!S.anda) return nin ? IS.ninxa[1] : IS.quieta;
    return nin ? IS.ninxa[k] : IS.anda[k];
  }
  function pintaEnt(e, tt){
    const x = sx(e.x), y = e.y, k4 = Math.floor(e.t * 7) % 4;
    switch (e.tipo){
      case 'presa': case 'paseante': { sombra(x, y, 8); const p = e.p, sp = e.estado === 'aparta' || e.estado === 'pasa' && e.t % 2 < .6 ? p.risa : e.estado === 'para' ? p.quieta : p.anda[k4]; D(sp, x, y + 1, 1, e.vx < 0); break; }
      case 'cola': { sombra(x, y, 7); D(e.estado === 'aparta' ? e.p.risa : e.p.quieta, x, y + 1, 1, false); break; }
      case 'familia': { const [a, b] = e.fam; sombra(x, y, 9); sombra(x + 12, y + 6, 6);
        D(e.feito ? a.risa : a.anda[k4], x, y + 1, 1, true); D(e.feito ? b.risa : b.anda[(k4 + 1) % 4], x + 12, y + 7, .9, true); break; }
      case 'carrino': { sombra(x - 12, y, 10); sombra(x, y, 7); D(CARR, x - 13, y + 1, 1, true); D(e.feito ? e.p.risa : e.p.anda[k4], x + 2, y + 1, 1, true); break; }
      case 'avo': { sombra(x, y, 8); const a = e.a;
        if (e.estado === 'cura'){ const s = e.t < .7 ? a.dor[0] : a.ben; D(s, x, y + 1, 1, true); if (e.t > .7 && e.t < 1.6) for (let i = 0; i < 4; i++){ const an = e.t * 6 + i * 1.6; R(x + Math.cos(an) * 12, y - 30 + Math.sin(an) * 8, 1.5, 1.5, '#ffe680'); } }
        else if (e.feito) D(a.anda[k4], x, y + 1, 1, true);
        else { const s = a.dor[Math.floor(e.t * 2.5) % 2]; D(s, x - 4, y + 1, 1, true); if (Math.floor(e.t * 2) % 3 === 0){ R(x - 16, y - 34, 1, 2, '#7ec8f8'); R(x - 14, y - 37, 1, 2, '#7ec8f8'); } } break; }
      case 'patinete': sombra(x, y, 9); D(e.sp, x, y + 3, .95, true); if (!e.feito) for (let i = 1; i < 4; i++) R(x + 10 + i * 5, y - 18 + i * 3, 4, .5, 'rgba(255,255,255,.5)'); break;
      case 'cable': { g.strokeStyle = '#1e3a1e'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 9, Y0 - 3); g.quadraticCurveTo(x + 4, Ym, x + 9, Y1 + 4); g.stroke();
        for (let s = 0; s < 1; s += .08){ const px = x - 9 + (x + 9 - (x - 9)) * s + Math.sin(s * 3.1) * 6 * (1 - s), py = Y0 - 3 + (Y1 + 7 - Y0) * s; R(px - .6, py - .6, 1.4, 1.4, LUZ[(s * 30 | 0) % 6]); } break; }
      case 'operario': { sombra(x, y, 10);
        R(x - 9, y - 32, 1.5, 32, '#c8c8d0'); R(x + 8, y - 32, 1.5, 32, '#c8c8d0'); for (let yy = y - 28; yy < y; yy += 6) R(x - 9, yy, 18, 1, '#a8a8b0'); R(x - 10, y - 33, 20, 2, '#e8e8f0');
        D(PER.operario[e.dado ? 1 : 0], x, y - 32, 1, Math.floor(tt) % 4 === 0); break; }
      case 'castaneira': D(PER.castaneira[e.dado ? 1 : Math.floor(tt * 1.5) % 2 ? 1 : 0], x, y + 1); for (let i = 0; i < 3; i++){ const t = (tt * .6 + i / 3) % 1; g.fillStyle = `rgba(230,230,240,${.5 * (1 - t)})`; g.beginPath(); g.arc(x - 4 + i * 4 + Math.sin(t * 6) * 2, y - 30 - t * 18, 2 + t * 3, 0, 7); g.fill(); } break;
      case 'gaiteiro': D(PER.gaiteiro[Math.floor(tt * 3) % 2], x, y + 1); for (let i = 0; i < 2; i++){ const t = (tt * .5 + i / 2) % 1; txt(i ? '^' : 'v', x + 14 + t * 10, y - 50 - t * 16, {d: .5, cor: '#ffe680', sombra: false}); } break;
      case 'ostreira': D(PER.ostreira[Math.floor(tt * .7) % 2], x, y + 1); break;
      case 'celeste': D(PER.celeste[e.dado ? 1 : Math.floor(tt * .8) % 2], x, y + 1); break;
      case 'turistas': D(PER.foto[0], x, y + 1); D(PER.foto[1], x + 34, y + 1); if (!e.dado && Math.floor(tt * 2) % 3 === 0) R(x + 1, y - 32, 3, 3, '#ffffff'); break;
      case 'bico': D(BICO, x, y + 2, 1); break;
      case 'sinal': { R(x - 1, y - 52, 2.5, 52, '#3a3a42'); R(x - 34, y - 60, 68, 9, '#1e3a7a'); R(x - 34, y - 50, 68, 9, '#7a1e2a'); R(x - 34, y - 60, 68, .8, '#4a7aba'); R(x - 34, y - 50, 68, .8, '#ba4a5a');
        R(x - 31, y - 57.5, 3, 3, '#5a9aff'); R(x - 31, y - 47.5, 3, 3, '#ff5a5a'); txt('URZAIZ · VIALIA', x + 2, y - 58, {d: .5, al: 'c', sombra: '#0a1a3a'}); txt('GRAN VÍA · COLÓN', x + 2, y - 48, {d: .5, al: 'c', sombra: '#3a0a12'}); break; }
      case 'turron': if (!e.feito){ sombra(x, y, 5); D(ITEM.turron, x, y - 1 - Math.abs(Math.sin(tt * 3 + e.x)) * 2, .75); } break;
      case 'estrela': if (!e.feito){ sombra(x, y, 5); D(ESTRELA, x, y - 3 - Math.abs(Math.sin(tt * 4)) * 3, .8); } break;
      case 'inchable': { sombra(x, y, 28); const s = e.squash > 0 ? 1 - e.squash * .4 : 1; g.save(); g.translate(x, y + 2); g.scale(1 + (1 - s) * .5, s); D(e.sp, 0, -e.bob, 1.3); g.restore(); break; }
      case 'alcalde': { sombra(x, y, 8);
        if (e.estado !== 'anda'){ /* pedestal co gran botón de acendido */ const bx = x + 16; sombra(bx, y - 1, 7); R(bx - 5, y - 22, 10, 22, '#2a2a3a'); R(bx - 5, y - 22, 10, 1.5, '#4a4a5a'); R(bx - 6, y - 24, 12, 3, '#3a3a4a');
          for (let k = 0; k < 4; k++) R(bx - 4 + k * 2.5, y - 14, 1.5, 1.5, LUZ[(k + Math.floor(tt * 5)) % 6]); txt('ON', bx, y - 9, {d: .5, al: 'c', cor: '#ffd23a', sombra: false});
          const on = e.estado === 'festa' || e.estado === 'feito'; g.fillStyle = on ? '#3aff7a' : (Math.floor(tt * 4) % 2 ? '#ff3a3a' : '#ff8a8a'); g.beginPath(); g.ellipse(bx, y - 25, 4, 2, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(bx - 2, y - 26.5, 2, .8); }
        if (e.estado === 'anda') D(PER.alcaldeAnda[k4], x, y + 1, 1, true);
        else if (e.estado === 'festa' || e.estado === 'feito') D(PER.alcalde[Math.floor(tt * 4) % 2 ? 2 : 0], x, y + 1 - (Math.floor(tt * 4) % 2) * 2); else D(PER.alcalde[Math.floor(tt * 3) % 2], x, y + 1);
        break; }
      case 'publico': { sombra(x, y, 7); const p = e.p, hop = e.estado === 'festa' || e.estado === 'feito' ? Math.abs(Math.sin(tt * 9 + e.t * 5)) * 4 : 0;
        const sp = e.estado === 'vai' || e.estado === 'marcha' ? p.anda[k4] : (hop > 0 || (e.estado === 'mira' && Math.floor(tt * 2 + e.t * 3) % 3 === 0)) ? p.risa : p.quieta;
        const al = ENT.find(a => a.tipo === 'alcalde' && !a.fora); D(sp, x, y + 1 - hop, 1, e.estado === 'vai' || e.estado === 'marcha' ? e.f < 0 : al ? al.x < e.x : false); break; }
      case 'carmen': { sombra(x, y, 9); D(Math.abs(e.x - S.x) < 50 && e.dito && e.t < 3 ? CARMEN.risa : CARMEN.anda[k4], x, y + 1, 1, true); if (e.dito && e.t < 3.5) txt('CARMEN FUEN', x, y - 58, {d: .5, al: 'c', cor: '#ffb0d8'}); break; }
      case 'gonzalo': { sombra(x, y, 8); D(e.dito && e.t < 3 ? GONZALO.risa : GONZALO.anda[k4], x, y + 1, 1, true); if (e.dito && e.t < 3.5) txt('GONZALO', x, y - 56, {d: .5, al: 'c', cor: '#ffe680'}); break; }
      case 'banco': { sombra(x, y + 1, 17); D(BANCO, x, y + 2, 1.35); for (let k = 0; k < 6; k++) R(x - 15 + k * 6, y - 15, 1, 1, LUZ[(k + Math.floor(tt * 3)) % 6]); break; }
      case 'semaforo': { const cr = ENT.find(c => c.tipo === 'cruce'); D(PEON[cr && cr.luz === 'verde' ? 1 : 0], x, y + 1, 1); break; }
      case 'coche': { const rg = g.createRadialGradient(x, y + 4, 1, x, y + 4, 26); rg.addColorStop(0, 'rgba(255,246,190,.35)'); rg.addColorStop(1, 'rgba(255,246,190,0)'); g.fillStyle = rg; g.fillRect(x - 26, y - 10, 52, 40); sombra(x, y, 15); D(e.sp, x, y + 2, 1.05); break; }
      case 'familiaCasa': { const fs = S.fase === 'chegada'; sombra(x - 12, y, 8); sombra(x + 14, y, 6);
        D(ISIDRO[fs ? 1 + Math.floor(tt * 3) % 2 : 0], x - 12, y + 1); D(SOFIA[fs ? 1 + Math.floor(tt * 2) % 2 : 0], x + 14, y + 1, .9); break; }
    }
  }
  function debuxar(tt){
    g.setTransform(K, 0, 0, K, 0, ALT * K); g.imageSmoothingEnabled = false;
    fondo(tt); chan(tt);
    { const sol = TR.find(t => t.id === 'sol'); if (sol && camX < sol.x1 + 40){ for (const [vx, k] of [[60, 0], [262, 1], [330, 2], [404, 3]]) if (sol.x0 + vx - camX > -30 && sol.x0 + vx - camX < W + 30) arboreV(sol.x0 + vx - camX, tt, k); arboreSol(sol.x0 + 170 - camX, tt); } }
    /* obxectos do decorado e personaxes, por profundidade */
    const L = [];
    for (const p of PROPS){ const x = p.x - camX; if (x > -120 && x < W + 120) L.push({y: p.y, f: () => D(p.im, x, p.y, p.s)}); }
    for (const e of ENT){ if (e.fora || e.durme) continue; const x = e.x - camX; if (x < -60 || x > W + 60) continue; L.push({y: e.tipo === 'cable' ? Y0 - 4 : e.tipo === 'cruce' ? -1 : e.y, f: () => pintaEnt(e, tt)}); }
    L.push({y: S.banco ? 999 : S.y + .1, f: () => { const x = sx(S.x); sombra(x, S.y, 8 - Math.min(4, S.z / 8));
      if (S.ninjaT > 0){ const yy = S.y - S.z, pu = .75 + Math.sin(tt * 10) * .25;
        const au = g.createRadialGradient(x, yy - 24, 2, x, yy - 24, 34); au.addColorStop(0, `rgba(190,240,255,${.45 * pu})`); au.addColorStop(.5, `rgba(120,190,255,${.18 * pu})`); au.addColorStop(1, 'rgba(120,190,255,0)'); g.fillStyle = au; g.fillRect(x - 36, yy - 60, 72, 72);
        for (let i = 3; i >= 1; i--){ g.globalCompositeOperation = 'lighter'; D(spIsa(tt), x - S.f * i * 6 * (S.anda ? 1 : .3), S.y + 1 - S.z, 1, S.f < 0, .16 / i); g.globalCompositeOperation = 'source-over'; }
        /* cintas vermellas ao vento */
        for (const [dy, fa] of [[0, 0], [1.6, 1.3]]){ g.strokeStyle = dy ? '#b8202a' : '#e8303a'; g.lineWidth = 1.6 - dy * .3; g.beginPath(); const hx = x - S.f * 11, hy = yy - 43 + dy; g.moveTo(hx, hy);
          for (let s = 1; s <= 10; s++) g.lineTo(hx - S.f * s * 2.4, hy + s * .5 + Math.sin(tt * 14 - s * .8 + fa) * (s * .35)); g.stroke(); }
        if (Math.random() < .7) FX.push({tipo: 'chispa', x: S.x + ra(-8, 8), y: S.y - S.z - ra(4, 46), vx: -S.f * ra(8, 30), vy: ra(-12, 4), t: ra(.3, .7), c: ch(['#fff6c0', '#9ae8ff', '#ffffff', '#ffd23a'])}); }
      if (!(S.invT > 0 && S.ninjaT <= 0 && Math.floor(tt * 14) % 2)) D(spIsa(tt), x, S.y + 1 - S.z, 1, S.f < 0 && S.fase !== 'chegada'); }});
    L.sort((a, b) => a.y - b.y); for (const o of L) o.f();
    luzRua(tt);
    /* bafo no aire frío da noite: Isa respira e sae un fíoiño de vapor */
    { const ph = (tt * .8) % 1; if (ph < .6 && S.ninjaT <= 0){ const x = sx(S.x) + S.f * (7 + ph * 8), y = S.y - S.z - 40 - ph * 6; g.fillStyle = `rgba(235,240,255,${.35 * (1 - ph / .6)})`; g.beginPath(); g.arc(x, y, 1.4 + ph * 4, 0, 7); g.fill(); } }
    farolasDiante();
    /* orballo vigués: pingas finas que brillan coa luz */
    { g.strokeStyle = 'rgba(200,220,255,.14)'; g.lineWidth = .5; g.beginPath(); for (let i = 0; i < 34; i++){ const ph = (tt * (1.1 + (i % 4) * .12) + i * .137) % 1, x = ((i * 53.3 - camX * .2) % (W + 20) + W + 20) % (W + 20) - 10 - ph * 8, y = -ALT + ph * (H + ALT); g.moveTo(x, y); g.lineTo(x - 2, y + 7); } g.stroke(); }
    /* bolboretas de luz desenfocadas (primeiro plano) */
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++){ const bx = ((i * 97.3 - camX * 1.45) % (W + 40) + W + 40) % (W + 40) - 20, by = -ALT * .6 + ((i * 53.7) % (H + ALT * .6 - 20)) + Math.sin(tt * .7 + i) * 3, r = 3 + (i % 4) * 1.6, c = ['255,220,150', '255,150,200', '150,220,255', '255,240,200'][i % 4];
      const bg = g.createRadialGradient(bx, by, 0, bx, by, r); bg.addColorStop(0, `rgba(${c},.16)`); bg.addColorStop(.7, `rgba(${c},.08)`); bg.addColorStop(1, `rgba(${c},0)`); g.fillStyle = bg; g.fillRect(bx - r, by - r, r * 2, r * 2); }
    g.globalCompositeOperation = 'source-over';
    for (const f of FX){
      if (f.tipo === 'puff'){ const k = Math.min(2, Math.floor((.5 - f.t) / .17)), r = (.5 - f.t) * 120; D(PUFF[k], sx(f.x), f.y - 6, 1.6);
        g.strokeStyle = `rgba(200,240,255,${f.t * 2})`; g.lineWidth = 2; g.beginPath(); g.arc(sx(f.x), f.y - 24, r, 0, 7); g.stroke();
        for (let i = 0; i < 10; i++){ const a = i * .63; R(sx(f.x) + Math.cos(a) * r * .8 - 1, f.y - 24 + Math.sin(a) * r * .8 - 1, 2, 2, i % 2 ? '#ffd23a' : '#ffffff'); } }
      if (f.tipo === 'chispa'){ f.x += f.vx * .016; f.y += f.vy * .016; const a = Math.min(1, f.t * 3); g.globalAlpha = a; R(sx(f.x) - .5, f.y - .5, 1, 1, f.c); if (f.t > .35){ R(sx(f.x) - 1.5, f.y - .25, 3, .5, f.c); R(sx(f.x) - .25, f.y - 1.5, .5, 3, f.c); } g.globalAlpha = 1; }
      if (f.tipo === 'estrelas'){ for (let i = 0; i < 3; i++){ const a = S.t * 9 + i * 2.1; R(sx(S.x) + Math.cos(a) * 9 - 1, S.y - 46 - S.z + Math.sin(a) * 3 - 1, 2.5, 2.5, '#ffe03a'); } }
      if (f.tipo === 'num'){ g.globalAlpha = Math.min(1, f.t * 4); txt(f.n ? String(f.n) : 'XA!', W / 2, 14 - (.9 - f.t) * 6, {d: 3, al: 'c', degrade: ['#ffffff', '#ffd23a', '#ff5a3a'], sombra: '#3a0e1a', contorno: true}); g.globalAlpha = 1; }
      if (f.tipo === 'fogo' && f.t < 1.6){ const tt2 = 1.6 - f.t, r = tt2 * 46, a = Math.max(0, 1 - tt2 / 1.6); g.globalAlpha = a; g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 28; i++){ const an = i / 28 * 6.283, px = sx(f.x) + Math.cos(an) * r, py = f.y + Math.sin(an) * r + tt2 * tt2 * 8; R(px - .75, py - .75, 1.5, 1.5, f.c); R(px - .25, py - .25, .5, .5, '#ffffff'); }
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
      if (f.tipo === 'confeti'){ f.x += f.vx * .016; f.y += f.vy * .016; g.fillStyle = f.c; g.fillRect(sx(f.x), f.y, 1.2, Math.abs(Math.sin(f.t * 8)) * 1.6 + .4); }
      if (f.tipo === 'flash'){ g.fillStyle = `rgba(255,255,255,${f.t * 2.6})`; g.fillRect(0, 0, W, H); }
    }
    if (S.luces > 0){ g.fillStyle = `rgba(255,220,120,${Math.min(.25, S.luces * .08) * (Math.sin(tt * 18) * .3 + .7)})`; g.fillRect(0, 0, W, H); }
    { const vg = g.createRadialGradient(W / 2, (H - ALT) / 2, Math.min(W, H) * .45, W / 2, (H - ALT) / 2, W * .85); vg.addColorStop(0, 'rgba(8,4,24,0)'); vg.addColorStop(1, 'rgba(8,4,24,.45)'); g.fillStyle = vg; g.fillRect(0, -ALT, W, H + ALT); }
    for (const p of POPS) txt(p.txt, sx(p.x), p.y, {d: .5, al: 'c', cor: p.cor, sombra: '#1a0e2a'});
    globos();
    g.setTransform(K, 0, 0, K, 0, 0); hud(tt); guia(tt); g.setTransform(K, 0, 0, K, 0, ALT * K);
    if (banner){ const a = Math.min(1, banner.t * 3); g.globalAlpha = a; txt(banner.a, W / 2, 46, {d: banner.a.length > 16 ? 1 : 2, al: 'c', degrade: ['#fff6c0', '#ffd23a', '#ff8a2a'], sombra: '#3a0e1a', contorno: true}); if (banner.b) txt(banner.b, W / 2, banner.a.length > 16 ? 58 : 64, {d: 1, al: 'c', cor: '#ffffff', sombra: '#1a0e2a', contorno: true}); g.globalAlpha = 1; }
    if (goT > 0 && Math.floor(tt * 3) % 2){ txt('VAI >', W - 6, 62, {d: 2, al: 'd', degrade: ['#ffffff', '#ffd23a'], sombra: '#3a0e1a', contorno: true}); }
    if (S.fase === 'intro'){ g.fillStyle = 'rgba(8,6,24,.45)'; g.fillRect(0, 34, W, 44); txt('FASE 8', W / 2, 38, {d: 1, al: 'c', cor: '#ffd23a'}); txt('WITH THE MUSIC,', W / 2, 49, {d: 1, al: 'c', degrade: ['#ffffff', '#ffb0d8']}); txt('WITH THE LIGHTS!', W / 2, 59, {d: 1, al: 'c', degrade: ['#ffffff', '#ffb0d8']}); if (S.faseT > 1.2) txt('PREPARADA?', W / 2, 70, {d: .5, al: 'c', cor: '#9affc0'}); }
  }
  function hud(tt){
    g.fillStyle = 'rgba(8,6,24,.62)'; g.fillRect(0, 0, W, 17); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, 16.5, W, .5);
    g.drawImage(NPR.cara('isa'), 1, 1, 17, 14);
    txt('ISA', 19, 2, {d: .5, cor: '#ffd23a'});
    const e = S.enerxia / 100; R(19, 7, 52, 4.5, '#1a0e2a'); for (let i = 0; i < 25; i++){ if (i / 25 >= e) break; R(19.5 + i * 2.06, 7.5, 1.6, 3.5, e > .5 ? '#ffd23a' : e > .25 ? '#ff9a2a' : (Math.floor(tt * 6) % 2 ? '#ff3a3a' : '#ff8a8a')); }
    txt('LIBRO', 73, 7.3, {d: .5, cor: '#f2a0c0', sombra: false});
    R(19, 12.5, 30, 2, '#1a0e2a'); R(19.5, 13, 29 * S.fisio / 100, 1, S.fisio >= 100 ? (Math.floor(tt * 6) % 2 ? '#9affc0' : '#ffffff') : '#5ad88a');
    txt(S.fisio >= 100 ? 'NINJA!' : 'FISIO', 51, 12, {d: .5, cor: S.fisio >= 100 ? '#9affc0' : '#8ac8a0', sombra: false});
    txt('TEMPO', 108, 1.5, {d: .5, al: 'c', cor: '#9ad8ff'}); const tm = Math.ceil(S.tempo);
    txt(String(tm).padStart(3, '0'), 108, 6.5, {d: 1, al: 'c', cor: tm <= 30 && Math.floor(tt * 4) % 2 ? '#ff5a5a' : '#ffffff'});
    txt('PUNTOS', 189, 1.5, {d: .5, al: 'd', cor: '#ffb0d8'}); txt(String(Math.round(S.pts)).padStart(6, '0'), 189, 6.5, {d: 1, al: 'd', cor: '#ffffff'});
    if (lock && lock.elixe){ const y = 30, p = Math.sin(tt * 6) * 1.5;
      g.fillStyle = 'rgba(8,6,24,.82)'; g.beginPath(); g.roundRect(12, y, W - 24, 46, 5); g.fill(); g.strokeStyle = '#ffd23a'; g.lineWidth = .8; g.stroke();
      txt('CRUCE DE URZAIZ E GRAN VÍA', W / 2, y + 3, {d: .5, al: 'c', cor: '#ffd23a'});
      const bot = (cx, cy, c1, c2) => { const gr = g.createRadialGradient(cx - 1.2, cy - 1.2, .5, cx, cy, 5); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 4.2 + p * .25, 0, 7); g.fill(); g.strokeStyle = '#0a0812'; g.lineWidth = .6; g.stroke(); };
      g.fillStyle = '#1e3a7a'; g.beginPath(); g.roundRect(18, y + 11, W - 36, 14, 3); g.fill(); g.fillStyle = '#7a1e2a'; g.beginPath(); g.roundRect(18, y + 28, W - 36, 14, 3); g.fill();
      bot(27, y + 18, '#8ac4ff', '#2a6ae8'); txt('AZUL: RÚA URZAIZ', 36, y + 13, {d: .5, cor: '#ffffff', sombra: '#0a1a3a'}); txt('VIALIA, NORIA E GOFRE', 36, y + 18.5, {d: .5, cor: '#b8d8ff', sombra: '#0a1a3a'});
      bot(27, y + 35, '#ff9a9a', '#e8303a'); txt('VERMELLO: COLÓN E GRAN VÍA', 36, y + 30, {d: .5, cor: '#ffffff', sombra: '#3a0a12'}); txt('DESFILE DE INCHABLES', 36, y + 35.5, {d: .5, cor: '#ffc8c8', sombra: '#3a0a12'}); }
    /* progreso ata a casa */
    const tot = (S.ruta ? xFin : xFin + 2900), pr = Math.min(1, S.x / tot); R(128, 14, 40, .5, 'rgba(255,255,255,.35)'); R(127.5 + pr * 40, 13, 1.5, 2.5, '#ffd23a'); R(168, 12.5, 2.5, 3, '#ff8ab0');
  }
  /* globos de fala */
  function globos(){
    g.font = 'bold 5.5px "Atkinson Hyperlegible", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const f of FALAS){ const q = f.quen, x = sx(q.x), alto = q === S ? 52 + S.z : q.tipo === 'inchable' ? 96 : q.tipo === 'operario' ? 84 : q.tipo === 'familiaCasa' ? 54 : 52, y = q.y - alto;
      const w = Math.min(120, g.measureText(f.txt).width + 8), bx = Math.max(2, Math.min(W - w - 2, x - w / 2)), a = Math.min(1, f.t * 4);
      g.globalAlpha = a; g.fillStyle = 'rgba(20,14,40,.35)'; g.beginPath(); g.roundRect(bx + .7, y - 5 + .7, w, 10, 4); g.fill();
      g.fillStyle = f.cor; g.beginPath(); g.roundRect(bx, y - 5, w, 10, 4); g.fill(); g.beginPath(); g.moveTo(x - 2, y + 4.5); g.lineTo(x + 2, y + 4.5); g.lineTo(x, y + 8); g.fill();
      g.fillStyle = '#2a1a2a'; g.fillText(f.txt, bx + w / 2, y + .3, 116); g.globalAlpha = 1; }
    g.textBaseline = 'alphabetic';
  }
  /* texto guía: que facer agora (e o botón correspondente brilla) */
  let guiaB = null;
  function guia(tt){
    let m = null, b = null;
    if (S.fase === 'xogo'){
      const diante = ENT.filter(e => !e.durme && !e.feito && !e.fora && (e.x - S.x) > -6 && (e.x - S.x) < 70);
      const perto = (e, dx = 55) => (e.x - S.x) < dx && Math.abs(e.y - S.y) < 12;
      let e;
      if (S.fisio >= 100 && S.ninjaT <= 0) [m, b] = ['VERMELLO + AZUL: ISA NINJA!', 'ambos'];
      const al = ENT.find(a => a.tipo === 'alcalde' && !a.fora && a.estado !== 'anda');
      if (al && al.estado === 'conta') [m, b] = ['PREME ACCIÓN PARA ACELERAR A CONTA!', 'az'];
      else if (al && al.estado === 'agarda') [m, b] = ['ACHÉGATE AO ALCALDE E PREME ACCIÓN!', 'az'];
      else if (lock && lock.elixe) [m, b] = ['AZUL: URZAIZ · VERMELLO: GRAN VÍA', 'ambos'];
      else if (S.banco && ENT.some(e => e.marea && !e.fora && e.x > camX - 10 && e.x < camX + W + 40)) [m, b] = ['AGARDA ENRIBA DO BANCO!', null];
      else if (ENT.some(e => e.marea && !e.fora && !e.durme && e.x > S.x && e.x < camX + W + 60)) [m, b] = ['MAREA DE XENTE! SALTA E SUBE AO BANCO', 've'];
      else if ((e = diante.find(e => e.tipo === 'patinete' && Math.abs(e.y - S.y) < 8 && e.x - S.x < 90))) [m, b] = ['UN PATINETE! SALTA!', 've'];
      else if ((e = diante.find(e => e.tipo === 'cable' && e.x - S.x < 40))) [m, b] = ['O CABLE DAS LUCES: SALTA!', 've'];
      else if ((e = diante.find(e => e.tipo === 'inchable' && Math.abs(e.y - S.y) < 10 && e.x - S.x < 60))) [m, b] = ['SALTA ENRIBA DO INCHABLE!', 've'];
      else if ((e = ENT.find(e => e.tipo === 'cruce' && e.luz === 'vermello' && S.x > e.x - 40 && S.x < e.x + e.w))) [m, b] = ['VERMELLO! AGARDA OU ESQUIVA OS COCHES', null];
      else if ((e = diante.find(e => e.tipo === 'avo' && perto(e)))) [m, b] = ['AVÓ CON DOR DE COSTAS: ACCIÓN = REHABILITACIÓN', 'az'];
      else if ((e = diante.find(e => ['presa', 'familia', 'carrino', 'paseante'].includes(e.tipo) && perto(e, 48)))) [m, b] = ['XENTE! ACCIÓN: PIDE PASO', 'az'];
      else if ((e = diante.find(e => e.tipo === 'bico' && !e.dado && perto(e, 60)))) [m, b] = ['BICO DE XEADO: ACCIÓN = GOFRE!', 'az'];
      else if ((e = diante.find(e => e.tipo === 'castaneira' && !e.dado && perto(e, 60)))) [m, b] = ['ACCIÓN: CASTAÑAS QUENTES!', 'az'];
      else if ((e = diante.find(e => e.tipo === 'turistas' && !e.dado && perto(e, 60)))) [m, b] = ['TURISTAS! ACCIÓN: SAE NA FOTO', 'az'];
      if (!m && S.t < 14 && S.fase === 'xogo') [m, b] = ['CAMIÑA CO MANDO CARA Á DEREITA >', null];
    }
    const cl = b === 'ambos' ? ['az', 've'] : b ? [b] : [];
    if (String(cl) !== guiaB){ for (const q of ['az', 've']) cont.querySelector('.b8.' + q).classList.toggle('guia', cl.includes(q)); guiaB = String(cl); }
    if (!m) return;
    const d = .5, w = m.length * 3 + 8 + (b ? 6 : 0);
    g.fillStyle = 'rgba(8,6,24,.72)'; g.beginPath(); g.roundRect(W / 2 - w / 2, 19, w, 7, 3.5); g.fill();
    let x = W / 2 - w / 2 + 4;
    if (b){ for (const q of cl){ g.fillStyle = q === 'az' ? '#3a8aff' : '#ff3a3a'; g.beginPath(); g.arc(x + 1.5, 22.5, 1.8, 0, 7); g.fill(); x += cl.length > 1 ? 3 : 0; } x += 5; }
    txt(m, x, 20.8, {d, cor: Math.floor(tt * 3) % 2 ? '#ffffff' : '#ffe680', sombra: '#1a0e2a'});
  }

  /* ======================= BUCLE E FINAL ======================= */
  const encaixar = () => {
    const xog = document.body.classList.contains('xogando') && pant.clientWidth && pant.clientHeight;
    const alt = xog ? Math.max(0, Math.min(TOPX - 2, Math.floor(W * pant.clientHeight / pant.clientWidth - H))) : 60;
    if (alt !== ALT){ ALT = alt; cv.height = (H + ALT) * K; cv.style.aspectRatio = W + '/' + (H + ALT); g.imageSmoothingEnabled = false; }
    if (xog){ const lw = Math.min(pant.clientWidth, pant.clientHeight * W / (H + ALT)); lenzo.style.width = Math.floor(lw) + 'px'; lenzo.style.height = Math.floor(lw * (H + ALT) / W) + 'px'; }
    else lenzo.style.width = lenzo.style.height = '';
  };
  const roP = new ResizeObserver(encaixar); roP.observe(pant); addEventListener('resize', encaixar); encaixar();
  let pausa = false; const vis = () => { pausa = document.hidden; }; document.addEventListener('visibilitychange', vis);
  function rematar(ok, por){
    if (S.fin) return; S.fin = true; limpar();
    if (!ok){
      api.fin({ok: false, titulo: por === 'tempo' ? 'Isidro e Sofía quedaron xeados no portal!' : 'O libro de Libros para Soñar quedou feito un acordeón!',
        detalle: [`Chegaches a: ${S.tr ? S.tr.nome : 'Porta do Sol'}`, `Persoas que che deixaron paso: ${S.apartados}`, `Avós endereitados: ${S.curas}`, 'Truco: o botón azul pide paso (e cura costas); o vermello salta patinetes, cables e inchables.']});
      return; }
    const bonTempo = Math.round(S.tempo * 10), bonLibro = Math.round(S.enerxia * 5), puntos = Math.round(S.pts + bonTempo + bonLibro);
    api.fin({ok: true, puntos, titulo: S.gofre ? 'Na casa, co libro… e co gofre!' : 'Isa chegou ao portal co libro!', detalle: [
      `Ruta: ${S.ruta === 'uz' ? 'Príncipe → Urzaiz → Vialia → Llorones' : 'Príncipe → Colón → Gran Vía → Venezuela → Llorones'}`,
      `Tempo que sobrou: ${Math.ceil(S.tempo)} s (+${bonTempo})`, `Estado do libro: ${Math.round(S.enerxia)} % (+${bonLibro})`,
      `Xente que che deixou paso: ${S.apartados} · Avós endereitados: ${S.curas}`, S.boings ? `Rebotes nos inchables: ${S.boings}` : null, S.gofre ? 'Gofre sen glute de Bico de Xeado: si!' : null, S.castanas ? 'Castañas quentes: si!' : null].filter(Boolean)});
  }
  let run = true, raf = 0, last = 0;
  function loop(ts){
    if (!run) return;
    const dt = Math.min(.05, last ? (ts - last) / 1000 : 0); last = ts;
    if (!pausa) try { actualizar(dt); } catch (e){ console.error(e); if (!S.erroVisto){ S.erroVisto = true; fala('Erro: ' + (e && e.message || e), S, 8); } }
    try { debuxar(ts / 1000); } catch (e){ console.error(e); if (!S.erroVisto2){ S.erroVisto2 = true; console.error('debuxo', e); } }
    raf = requestAnimationFrame(loop);
  }
  function limpar(){ run = false; cancelAnimationFrame(raf); roP.disconnect(); removeEventListener('resize', encaixar); removeEventListener('keydown', kd); removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', vis); }
  if (window.__debug) window.__f8 = {S, ENT, TR, LOCKS, inp, escolle, salta, accion, especial, get camX(){ return camX; }, set camX(v){ camX = camMin = v; }, get lock(){ return lock; }, IS, POBO, PER, AVOS, FAM, NENOS};
  setTimeout(() => fala('Que libro máis chulo! Á casa!', S, 2), 700);
  raf = requestAnimationFrame(loop);
  return {stop: limpar};
};
NP.xogos[8].axuda = 'Isa volve á casa (na Travesía) co libro que mercou en Libros para Soñar, e Isidro e Sofía agárdana no portal. Como nunha recreativa: <b>o mando da esquerda</b> móvea pola rúa (adiante, atrás, arriba e abaixo), o <b>botón vermello salta</b> (patinetes, cables e inchables, nos que se pode rebotar) e o <b>botón azul</b> é a acción: <b>pedir paso</b> con boas maneiras, <b>facer rehabilitación</b> aos avós con dor de costas, coller castañas ou o gofre. Cada avó endereitado enche a barra <b>Fisio</b>; chea, preme <b>os dous botóns á vez</b> e Isa vólvese <b>ninja branca</b>. Se vén unha <b>marea de xente</b>, salta e <b>sube a un banco</b> ata que pase. No cruce de Urzaiz coa Gran Vía a pantalla párase: preme o <b>azul</b> para ir por Urzaiz e Vialia ou o <b>vermello</b> para ir por Colón e a Gran Vía. Co alcalde, preme acción para comezar a conta atrás e segue premendo para que vaia máis rápido. Teclado: frechas, Z (acción, botón azul) e X (salto, botón vermello).';
NP.xogos[8].niveis = {facil: 'Máis tempo e os choques doen menos', normal: 'Rúas cheas de Nadal', dificil: 'Multitudes con présa, menos tempo e choques que doen máis'};
}

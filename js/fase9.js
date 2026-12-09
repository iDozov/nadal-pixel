/* Fase 9 — Isidro: «Ao lado da columna»
   Bodega de Castrelo. Aurita baixa a escaleira e vai dicindo en que capacho están os limóns (á súa maneira).
   Isidro ten que atopalos antes de que ela chegue abaixo. Vista isométrica (3D) ou de fronte (2D), co mesmo xogo. */
{
const NIV9 = {
  facil:   {limons: 2, paso: 5.4, pena: 0, tipos: ['lugar', 'lugar', 'marca']},
  normal:  {limons: 3, paso: 4.4, pena: 1, tipos: ['lugar', 'vista', 'marca']},
  dificil: {limons: 4, paso: 3.7, pena: 1, tipos: ['vista', 'marca', 'corrixe']},
};
const RW = 12, RD = 10, ALZ = 2.8;                // a bodega en casas: ancho (x), fondo (y) e altura
const COL = {x: 5.5, y: 4.6};                     // a columna
/* os capachos arredor da columna, e o que hai cara a onde mira cada un */
const SLOTS = [
  [1, 0, 'o que mira para a prensa das uvas'], [1, -1, 'o que está cara aos barrís'], [0, -1, 'o que dá ao conxelador'], [-1, -1, 'o que mira para a escaleira'],
  [-1, 0, 'o que está cara ao pilón'], [-1, 1, 'o que mira para o portal verde'], [0, 1, 'o que dá á mesa camilla'], [1, 1, 'o que está cara á mesa do mantel verde'],
];
const MARCAS = [['asa', 'o da asa rota'], ['pano', 'o que ten un pano de cadros por riba'], ['etiqueta', 'o que leva unha etiqueta branca'], ['cinta', 'o que ten un remendo de cinta gris'], ['barro', 'o que está cheo de barro'], ['vello', 'o máis vello, o esbrancuxado']];
const VISTA = ['o que queda detrás da columna, o que eu non vexo', 'o de detrás, cara á miña dereita', 'o que me queda á dereita da columna', 'o de diante, á miña dereita',
  'o de diante da columna, o que teño máis preto', 'o de diante, á miña esquerda', 'o que me queda á esquerda da columna', 'o de detrás, cara á miña esquerda'];
const COUSAS = {
  limon: {nome: 'Un limón!', di: ['Ese é! Ves como si?', 'Iso, iso! Un limón!', 'Ben, home, ben!']},
  tomate: {nome: 'Tomates', di: ['Tomates non, que xa temos!', 'Iso son tomates, Isidro!']},
  leituga: {nome: 'Unha leituga', di: ['Iso é unha leituga, rula!', 'Leitugas non, home!']},
  pemento: {nome: 'Pementos', di: ['Pementos? Para a cea si, pero non!', 'Iso son pementos!']},
  pataca: {nome: 'Patacas', di: ['Iso son patacas, home!', 'Patacas! Os limóns son amarelos!']},
  galina: {nome: 'A galiña!', di: ['A galiña non, Isidro! Pecha o portal!', 'Ai, a galiña! Que se escapa!']},
  bolsas: {nome: 'Bolsas da compra', di: ['As bolsas da compra, gárdaas ben!', 'Bolsas non, limóns!']},
  lixo: {nome: 'A bolsa do lixo', di: ['Iso é o lixo, rula! Leva iso de aí!', 'Uf, o lixo!']},
  cartos: {nome: 'Cartos!', di: ['Eses cartos son meus, eh!', 'Deixa os cartos onde estaban!']},
};
const ESTAMPA = ['Ai, estes xeonllos!', 'Xa vou, xa vou!', 'Isidro, estás aí?', 'Que escuro está isto!', 'Esta escaleira cada ano ten máis chanzos!', 'Non me toques nada, eh!'];

const fase9 = vista => function(cont, api){
  const N = NIV9[api.nivel] || NIV9.normal, ISO = vista === '3d';
  /* quen busca: Isidro; pero se quen xoga xa superou a fase, busca coa súa personaxe */
  const QUEN = api.superada && api.xogador && api.xogador !== 'isidro' && NPR.T[api.xogador] ? api.xogador : 'isidro';
  const NOME = QUEN === 'isidro' ? 'Isidro' : (api.nome || 'Isidro'), MULLER = ['veronica', 'iris', 'isa', 'sofia', 'aurea'].includes(QUEN);
  const TAM = (t => Array.isArray(t) ? t[1] : t || 1)(NPR.tam[QUEN]);
  const nm = s => s.replace(/Isidro/g, NOME).replace(/\bhome\b/g, MULLER ? 'muller' : 'home');
  const W0 = 270, H0 = 342; let W = W0, H = H0;
  cont.innerHTML = `
    <div class="hud hud9"><div><small>Limóns</small><b id="h-lim" class="lim9"></b></div><div><small>Chanzos</small><b id="h-esc"></b></div><div><small>Puntos</small><b id="h-pts">0</b></div></div>
    <div class="pantalla"><div class="lenzo"><canvas width="${W * 3}" height="${H * 3}" style="aspect-ratio:${W}/${H}" aria-label="A bodega de Castrelo"></canvas></div></div>
    <div class="pad8 arcade">
      <div class="dpad" aria-label="Mando de dirección"><i class="u"></i><i class="r"></i><i class="d"></i><i class="l"></i><span class="c"></span></div>
      <div class="botons8">
        <button class="b8 az" aria-label="Abrir capacho"><span></span><small>ABRIR<i class="tecla">Z</i></small></button>
        <button class="b8 ve" aria-label="Pedir outra pista"><span></span><small>PISTA<i class="tecla">X</i></small></button>
      </div>
    </div>`;
  const cv = cont.querySelector('canvas'), lenzo = cont.querySelector('.lenzo'), pant = cont.querySelector('.pantalla');
  let g = cv.getContext('2d');
  const $h = id => cont.querySelector('#' + id);
  const mk = NPR.mk, cla = NPR.cla, esc = NPR.esc, mix = NPR.mix;
  const rnd = n => Math.random() * n | 0, ch = a => a[rnd(a.length)];
  const LIN = '#3a2418';

  /* ---------- proxección: isométrica ou de fronte (oblicua), coa mesma xeometría ---------- */
  let U = 24, OX = 0, OY = 0, camX = null;
  let P; const PW = ISO ? (x, y, z = 0) => [OX + (x - y) * U / 2, OY + (x + y) * U / 4 - z * U * .78]
                : (x, y, z = 0) => [OX + x * U + (RD - y) * U * .2, OY + y * U * .6 - z * U * .92];
  P = PW;
  const PH = 50;   /* alto do panel de Aurita */
  const ZPX = () => ISO ? U * .78 : U * .92;
  function escala(){
    if (ISO){ U = Math.min(W * 3.1 / (RW + RD), (H - PH - 18) / ((RW + RD) / 4 + ALZ * .78)); }
    else { U = Math.min(W * 1.6 / (RW + RD * .2), (H - PH - 18) / (RD * .6 + ALZ * .92)); }
    U = Math.max(14, U);
  }
  /* límites en pantalla da bodega (para centrar e para a cámara) */
  const lim = () => { const pts = [P(0, 0, ALZ), P(RW, 0, ALZ), P(0, RD, 0), P(RW, RD, 0), P(0, 0, 0), P(RW, 0, 0), P(0, RD, ALZ)]; const xs = pts.map(p => p[0] - OX), ys = pts.map(p => p[1] - OY); return {x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys)}; };

  /* ---------- debuxo básico ---------- */
  const pol = (pts, fill, st = LIN, lw = .6) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (fill){ g.fillStyle = fill; g.fill(); } if (st){ g.strokeStyle = st; g.lineWidth = lw; g.stroke(); } };
  const lin = (a, b, c, w = .6) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
  /* caixa: só as caras que se ven (dereita +x, diante +y e tapa) */
  function caixa(x0, y0, x1, y1, z0, z1, top, frente, lado, st = LIN){
    pol([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], frente, st);
    pol([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], lado, st);
    pol([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], top, st);
  }
  const c3 = c => [cla(c, .22), c, esc(c, .2)];
  const caixaC = (x0, y0, x1, y1, z0, z1, c, st) => { const [t, f, l] = c3(c); caixa(x0, y0, x1, y1, z0, z1, t, ISO ? f : f, ISO ? l : l, st); };
  /* envoltura convexa (para cilindros) */
  const casco = pts => { pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], up = [];
    for (const p of pts){ while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of pts.slice().reverse()){ while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1)); };
  const circ = (cx, cy, r, z, n = 20) => Array.from({length: n}, (_, i) => { const a = i / n * Math.PI * 2; return P(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z); });
  /* cilindro vertical con luz desde a esquerda */
  function cil(cx, cy, r, z0, z1, c, o = {}){
    const b = circ(cx, cy, r * (o.base || 1), z0), t = circ(cx, cy, r, z1), h = casco(b.concat(t));
    const xs = h.map(p => p[0]), gr = g.createLinearGradient(Math.min(...xs), 0, Math.max(...xs), 0); gr.addColorStop(0, cla(c, .25)); gr.addColorStop(.45, c); gr.addColorStop(1, esc(c, .35));
    pol(h, gr, o.st === undefined ? LIN : o.st);
    if (o.tapa !== false) pol(t, o.tapa || cla(c, .12), o.st === undefined ? LIN : o.st);
    return {b, t};
  }

  /* ---------- sprites pequenos (pixel art) ---------- */
  const SP = {}, spr = (k, f) => SP[k] || (SP[k] = NPR.x2(f()));
  /* obxectos en alta resolución (debuxo vectorial con sombreado), tamaño lóxico w2 × h2 */
  const hi = (k, w, h, fn) => SP[k] || (SP[k] = (() => { const R = 6, c = document.createElement('canvas'); c.width = w * R; c.height = h * R; const q = c.getContext('2d'); q.scale(R, R); q.lineJoin = q.lineCap = 'round'; fn(q); c.w2 = w; c.h2 = h; return c; })());
  const OL = '#2a1810';
  const el = (q, x, y, rx, ry, rot, fill, st = OL, lw = .55) => { q.beginPath(); q.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); if (fill){ q.fillStyle = fill; q.fill(); } if (st){ q.strokeStyle = st; q.lineWidth = lw; q.stroke(); } };
  const rg = (q, x, y, r, c0, c1, c2) => { const gr = q.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.1); gr.addColorStop(0, c0); gr.addColorStop(.55, c1); gr.addColorStop(1, c2); return gr; };
  const camino = (q, pts, fill, st = OL, lw = .55, pecha = true) => { q.beginPath(); pts.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); if (pecha) q.closePath(); if (fill){ q.fillStyle = fill; q.fill(); } if (st){ q.strokeStyle = st; q.lineWidth = lw; q.stroke(); } };
  const brillo = (q, x, y, rx, ry, a = .8) => el(q, x, y, rx, ry, -.5, `rgba(255,255,255,${a})`, null);
  const ITEM = {
    limon: () => hi('limon', 16, 12, q => {
      const L = (x, y, s, rot) => { q.save(); q.translate(x, y); q.rotate(rot); el(q, 0, 0, 5.2 * s, 3.8 * s, 0, rg(q, 0, 0, 5 * s, '#fff59a', '#f2d02a', '#c89a10'));
        camino(q, [[5 * s, -.8 * s], [6.6 * s, 0], [5 * s, .8 * s]], '#e8c020', OL, .45); camino(q, [[-5 * s, -.8 * s], [-6.2 * s, 0], [-5 * s, .8 * s]], '#e8c020', OL, .45);
        q.fillStyle = 'rgba(160,120,0,.35)'; for (let k = 0; k < 9; k++) q.fillRect(Math.cos(k * 2.4) * 3.4 * s, Math.sin(k * 3.1) * 2.2 * s, .35, .35); brillo(q, -1.8 * s, -1.6 * s, 1.6 * s, .7 * s); q.restore(); };
      L(10, 7.6, .78, .3); L(6.4, 6.2, 1, -.15);
      q.save(); q.translate(6, 2.4); q.rotate(-.6); el(q, 0, 0, 2.4, 1, 0, '#4a9a3a'); q.strokeStyle = '#2a6a2a'; q.lineWidth = .3; q.beginPath(); q.moveTo(-2.2, 0); q.lineTo(2.2, 0); q.stroke(); q.restore(); }),
    tomate: () => hi('tomate', 17, 12, q => { for (const [x, y, s] of [[5.5, 6.8, 1], [11.6, 7.4, .9]]){ el(q, x, y, 4.8 * s, 4 * s, 0, rg(q, x, y, 4.6 * s, '#ff8a70', '#e0302a', '#8a1410'));
      q.strokeStyle = 'rgba(120,20,10,.4)'; q.lineWidth = .35; q.beginPath(); q.moveTo(x - 1.5 * s, y - 3.6 * s); q.quadraticCurveTo(x - 2.4 * s, y, x - 1.2 * s, y + 3.4 * s); q.stroke();
      for (let k = 0; k < 5; k++){ const a = k / 5 * Math.PI * 2 - Math.PI / 2; camino(q, [[x, y - 3.6 * s], [x + Math.cos(a) * 2.4 * s, y - 3.6 * s + Math.sin(a) * 1.1 * s - .2], [x + Math.cos(a + .35) * .8 * s, y - 3.5 * s]], '#3a8a2a', '#1e4a18', .3); }
      q.strokeStyle = '#2a6a1a'; q.lineWidth = .6; q.beginPath(); q.moveTo(x, y - 3.7 * s); q.lineTo(x + .5, y - 5 * s); q.stroke(); brillo(q, x - 1.8 * s, y - 1.6 * s, 1.3 * s, .6 * s); } }),
    leituga: () => hi('leituga', 16, 13, q => { const fo = (x, y, rx, ry, r, c) => { el(q, x, y, rx, ry, r, c, '#1e5a1a', .45); };
      fo(4, 8, 4, 3.4, -.5, '#3a9a2a'); fo(12, 8, 4, 3.4, .5, '#3a9a2a'); fo(8, 9, 5.5, 3.6, 0, '#4aae3a'); fo(8, 5.5, 4.2, 3.6, 0, rg(q, 8, 5.5, 4, '#d8ffb0', '#8ad86a', '#4aa83a'));
      q.strokeStyle = 'rgba(240,255,220,.8)'; q.lineWidth = .4; for (const [a, b, c, d] of [[8, 9, 8, 3], [8, 7, 6, 4.5], [8, 7, 10, 4.5], [5, 9.5, 2.5, 7.5], [11, 9.5, 13.5, 7.5]]){ q.beginPath(); q.moveTo(a, b); q.lineTo(c, d); q.stroke(); }
      q.strokeStyle = '#2a7a2a'; q.lineWidth = .35; q.beginPath(); for (let x = 2; x < 14; x += 1.2) q.lineTo(x, 11.4 + Math.sin(x * 3) * .5); q.stroke(); }),
    pemento: () => hi('pemento', 16, 13, q => { const pe = (x, y, rot, c0, c1, c2, rab) => { q.save(); q.translate(x, y); q.rotate(rot);
      camino(q, [[-3, -3.5], [3, -3.5], [3.6, 0], [2.4, 4.6], [0, 5.6], [-2.4, 4.6], [-3.6, 0]], null, null); const gr = q.createLinearGradient(-3.6, 0, 3.6, 0); gr.addColorStop(0, c0); gr.addColorStop(.4, c1); gr.addColorStop(1, c2);
      q.beginPath(); q.moveTo(-3, -3.4); q.bezierCurveTo(-4.4, 0, -3.2, 5, 0, 5.8); q.bezierCurveTo(3.2, 5, 4.4, 0, 3, -3.4); q.quadraticCurveTo(0, -4.4, -3, -3.4); q.fillStyle = gr; q.fill(); q.strokeStyle = OL; q.lineWidth = .55; q.stroke();
      q.strokeStyle = 'rgba(0,0,0,.25)'; q.lineWidth = .4; q.beginPath(); q.moveTo(0, -3.4); q.quadraticCurveTo(.6, 1, 0, 5.4); q.stroke(); brillo(q, -1.6, -1, .7, 2.2, .7);
      q.strokeStyle = rab; q.lineWidth = 1.1; q.beginPath(); q.moveTo(0, -3.8); q.quadraticCurveTo(.4, -5.4, 1.6, -5.8); q.stroke(); q.restore(); };
      pe(5, 6.4, -.25, '#ff7a5a', '#d8202a', '#7a0c10', '#3a7a2a'); pe(11, 6.8, .3, '#a8f08a', '#3a9a2a', '#1a4a12', '#2a5a1a'); }),
    pataca: () => hi('pataca', 16, 11, q => { for (const [x, y, rx, ry, r] of [[5.4, 6, 4.6, 3.4, -.2], [11.4, 6.6, 3.8, 3, .3]]){ el(q, x, y, rx, ry, r, rg(q, x, y, rx, '#f0d098', '#c89a58', '#7a5426'));
      q.fillStyle = '#6a4418'; for (let k = 0; k < 4; k++){ const a = k * 1.9 + x; q.beginPath(); q.ellipse(x + Math.cos(a) * rx * .55, y + Math.sin(a) * ry * .5, .45, .3, a, 0, 7); q.fill(); }
      q.fillStyle = 'rgba(90,60,20,.3)'; for (let k = 0; k < 7; k++) q.fillRect(x + Math.cos(k * 2.7) * rx * .7, y + Math.sin(k * 1.9) * ry * .6, .4, .3); brillo(q, x - rx * .4, y - ry * .45, rx * .3, ry * .18, .45); } }),
    bolsas: () => hi('bolsas', 18, 16, q => {
      const gr = q.createLinearGradient(1, 0, 10, 0); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#d8dce4');
      camino(q, [[1, 5], [9.4, 5], [10, 15.2], [.6, 15.2]], gr); q.strokeStyle = '#a8acb8'; q.lineWidth = .8; q.beginPath(); q.moveTo(3, 5.2); q.quadraticCurveTo(3, 1, 5.2, 1.4); q.quadraticCurveTo(7.4, 1, 7.4, 5.2); q.stroke();
      camino(q, [[.9, 9.4], [9.7, 9.4], [9.8, 11.2], [.8, 11.2]], '#d8303a', null); q.fillStyle = '#ffffff'; q.font = 'bold 1.6px sans-serif'; q.fillText('MERCADO', 1.6, 10.8);
      const gk = q.createLinearGradient(8, 0, 17, 0); gk.addColorStop(0, '#e8c088'); gk.addColorStop(1, '#a87a40'); camino(q, [[8, 6.4], [16.8, 6.4], [17.2, 15.4], [7.6, 15.4]], gk);
      q.strokeStyle = '#7a5428'; q.lineWidth = .7; q.beginPath(); q.moveTo(10, 6.6); q.quadraticCurveTo(10, 3.2, 12.4, 3.4); q.quadraticCurveTo(14.8, 3.2, 14.8, 6.6); q.stroke();
      camino(q, [[8, 6.4], [16.8, 6.4], [16.8, 7.4], [8, 7.4]], 'rgba(90,60,20,.25)', null);
      el(q, 10.2, 5.6, 1.4, 1.2, 0, '#5ab84a', '#1e5a1a', .35); el(q, 13.2, 5.4, 1.5, 1.4, 0, '#ffd23a', '#8a6a10', .35); }),
    lixo: () => hi('lixo', 15, 15, q => {
      const gr = rg(q, 7.5, 9, 6.5, '#5a5a66', '#2a2a32', '#0c0c10'); q.beginPath(); q.moveTo(5.6, 4.6); q.bezierCurveTo(.4, 6.4, .2, 14.6, 7.5, 14.6); q.bezierCurveTo(14.8, 14.6, 14.6, 6.4, 9.4, 4.6); q.closePath(); q.fillStyle = gr; q.fill(); q.strokeStyle = OL; q.lineWidth = .55; q.stroke();
      q.strokeStyle = 'rgba(160,160,180,.35)'; q.lineWidth = .4; for (const [a, b, c, d] of [[4, 7, 3.4, 12], [7.5, 6, 7, 13], [11, 7, 11.6, 12]]){ q.beginPath(); q.moveTo(a, b); q.quadraticCurveTo(a - .6, (b + d) / 2, c, d); q.stroke(); }
      camino(q, [[5.6, 4.6], [6.6, 2.4], [7.5, 3.6], [8.4, 2.4], [9.4, 4.6]], '#2a2a32'); camino(q, [[6.2, 2.6], [4.6, .6], [6.8, 1.6]], '#3a3a44'); camino(q, [[8.8, 2.6], [10.6, .8], [8.4, 1.6]], '#3a3a44');
      brillo(q, 4.6, 8, 1.2, 2.4, .25); }),
    cartos: () => hi('cartos', 18, 12, q => {
      const bil = (x, y, r, c0, c1) => { q.save(); q.translate(x, y); q.rotate(r); const gr = q.createLinearGradient(-5, -3, 5, 3); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
        q.fillStyle = gr; q.fillRect(-5.5, -3, 11, 6); q.strokeStyle = OL; q.lineWidth = .45; q.strokeRect(-5.5, -3, 11, 6); q.strokeStyle = 'rgba(255,255,255,.55)'; q.lineWidth = .3; q.strokeRect(-4.8, -2.3, 9.6, 4.6);
        el(q, -2.4, 0, 1.4, 1.6, 0, 'rgba(255,255,255,.35)', null); q.fillStyle = 'rgba(0,0,0,.35)'; q.font = 'bold 2.6px sans-serif'; q.fillText('50', 1, 1); q.restore(); };
      bil(7, 6, -.18, '#f0a86a', '#c87a3a'); bil(9, 5, .12, '#a8d8f0', '#5a9ac8');
      for (const [x, y] of [[13.4, 9.6], [15.6, 10.2], [12.2, 10.8]]){ el(q, x, y, 1.6, 1.1, 0, rg(q, x, y, 1.5, '#fff6b0', '#e8c040', '#9a7410')); q.strokeStyle = 'rgba(120,90,10,.6)'; q.lineWidth = .25; q.beginPath(); q.ellipse(x, y, 1, .65, 0, 0, 7); q.stroke(); } }),
  };
  /* galiña: corpo de plumas co sombreado, ás que bate e patas en carreira (3 cadros) */
  const GALINA = [0, 1, 2].map(k => hi('gal' + k, 24, 21, q => {
    const pe = [[9, 13], [10.5, 12], [12, 13.4]][k];
    q.strokeStyle = '#d8a020'; q.lineWidth = .9; for (const [x0, dx] of [[8.6, [-1.5, 1.2, 0][k]], [12, [1.4, -1.2, .4][k]]]){ q.beginPath(); q.moveTo(x0, 15); q.lineTo(x0 + dx * .5, 17.5); q.lineTo(x0 + dx, 20); q.stroke();
      q.lineWidth = .55; q.beginPath(); q.moveTo(x0 + dx - 1.3, 20.2); q.lineTo(x0 + dx + 1.3, 20.2); q.moveTo(x0 + dx, 20); q.lineTo(x0 + dx + .9, 19.2); q.stroke(); q.lineWidth = .9; }
    /* rabo */
    for (const [a, c] of [[-2.3, '#1e2a24'], [-1.95, '#2a3a32'], [-1.6, '#1a2420']]){ q.save(); q.translate(5, 9); q.rotate(a); el(q, 3.6, 0, 4.2, 1.3, 0, c, '#0c1410', .4); el(q, 3.6, -.3, 3, .4, 0, 'rgba(90,160,130,.45)', null); q.restore(); }
    /* corpo */
    q.beginPath(); q.moveTo(4.4, 10); q.bezierCurveTo(4.2, 15.8, 9, 16.6, 13, 15.6); q.bezierCurveTo(17, 14.6, 17.6, 10.4, 16, 8); q.bezierCurveTo(13, 7.6, 8, 6.2, 4.4, 10); q.closePath();
    q.fillStyle = rg(q, 11, 11, 7, '#f0a860', '#c8702e', '#7a3a14'); q.fill(); q.strokeStyle = OL; q.lineWidth = .6; q.stroke();
    q.strokeStyle = 'rgba(90,40,10,.45)'; q.lineWidth = .35; for (let r = 0; r < 3; r++) for (let s = 0; s < 4; s++){ const x = 7 + s * 2.2 + (r % 2), y = 10.4 + r * 1.6; q.beginPath(); q.arc(x, y, .9, .2, Math.PI - .2); q.stroke(); }
    el(q, 13.4, 13.4, 2.6, 1.8, -.3, 'rgba(255,220,170,.45)', null);
    /* pescozo e cabeza */
    q.beginPath(); q.moveTo(13.4, 9.2); q.quadraticCurveTo(14.6, 4.6, 17.2, 3.6); q.lineTo(19.4, 6.2); q.quadraticCurveTo(17.4, 8.6, 16.6, 11); q.closePath(); q.fillStyle = '#d8843a'; q.fill(); q.strokeStyle = OL; q.lineWidth = .55; q.stroke();
    el(q, 17.8, 4.8, 2.5, 2.3, 0, rg(q, 17.8, 4.8, 2.4, '#ffc078', '#d8843a', '#9a4a18'));
    for (const [x, y, r] of [[16.4, 2.6, 1], [17.7, 2, 1.15], [19, 2.5, .95]]) el(q, x, y, r, r * 1.1, 0, '#e8202a', '#7a0c10', .4);
    camino(q, [[19.9, 4.3], [22.6, 5.2], [19.9, 6.1]], '#f2c14e', '#8a6a10', .4); el(q, 20, 7.5, .9, 1.3, 0, '#e8202a', '#7a0c10', .35);
    el(q, 18.6, 4.4, .65, .65, 0, '#1a1010', null); el(q, 18.8, 4.2, .22, .22, 0, '#ffffff', null);
    /* á */
    q.save(); q.translate(9.6, 10.6); q.rotate([-.15, -.7, .25][k]);
    q.beginPath(); q.moveTo(-.4, -2); q.bezierCurveTo(3.4, -3, 6.4, -1, 6.2, 1.6); q.bezierCurveTo(3.4, 3.4, -.6, 2.4, -.4, -2); q.closePath(); q.fillStyle = rg(q, 2.6, 0, 3.6, '#e89850', '#b05e24', '#6a3010'); q.fill(); q.strokeStyle = OL; q.lineWidth = .5; q.stroke();
    q.strokeStyle = 'rgba(60,25,8,.6)'; q.lineWidth = .35; for (const s of [1.6, 3, 4.4]){ q.beginPath(); q.moveTo(s, -1.4); q.quadraticCurveTo(s + .8, .4, s + .4, 2); q.stroke(); }
    q.restore(); }));
  /* chave vella de ferro, torcida */
  const CHAVE = hi('chave', 16, 9, q => { const gr = q.createLinearGradient(0, 0, 0, 9); gr.addColorStop(0, '#d8d0b8'); gr.addColorStop(.5, '#9a9078'); gr.addColorStop(1, '#5a5444');
    q.strokeStyle = OL; q.lineWidth = 2.4; q.beginPath(); q.moveTo(5.2, 4.2); q.lineTo(9, 4.6); q.lineTo(14.2, 2.6); q.stroke(); q.strokeStyle = gr; q.lineWidth = 1.4; q.stroke();
    camino(q, [[12.6, 3.2], [13.2, 5.6], [14.4, 5.2], [14, 4.4], [14.9, 4]], '#8a8068', OL, .4, false); q.fillStyle = '#8a8068'; q.fillRect(12.5, 3.1, 1.6, 2.6);
    el(q, 3.4, 4.2, 2.8, 2.6, 0, null, OL, 2.2); el(q, 3.4, 4.2, 2.8, 2.6, 0, null, '#b8ae94', 1.2); el(q, 2.6, 3.2, .7, .4, -.5, 'rgba(255,255,255,.7)', null); });
  /* mecheiro de plástico */
  const MECHERO = hi('mechero', 7, 12, q => { const gr = q.createLinearGradient(1, 0, 6, 0); gr.addColorStop(0, '#ff7a6a'); gr.addColorStop(.35, '#e8302a'); gr.addColorStop(1, '#8a1410');
    q.fillStyle = gr; q.beginPath(); q.roundRect(1, 4, 5, 7.6, 1.2); q.fill(); q.strokeStyle = OL; q.lineWidth = .5; q.stroke(); el(q, 2.2, 7, .5, 2, 0, 'rgba(255,255,255,.55)', null);
    const gm = q.createLinearGradient(1, 0, 6, 0); gm.addColorStop(0, '#f4f4f8'); gm.addColorStop(1, '#8a8a96'); q.fillStyle = gm; q.fillRect(1.2, 1.6, 4.6, 2.6); q.strokeRect(1.2, 1.6, 4.6, 2.6);
    el(q, 2.6, 1.6, 1, 1, 0, '#5a5a66', OL, .35); q.fillStyle = '#3a3a42'; q.fillRect(4.2, .8, 1.2, 1); });
  const PLUMA = hi('pluma', 6, 4, q => { q.save(); q.translate(3, 2); q.rotate(-.4); el(q, 0, 0, 2.6, .9, 0, '#d8843a', '#7a3a14', .3); q.strokeStyle = '#fff0d8'; q.lineWidth = .25; q.beginPath(); q.moveTo(-2.8, 0); q.lineTo(2.4, 0); q.stroke(); q.restore(); });

  /* ---------- estado ---------- */
  const S = {x: 3.4, y: 8.6, f: 1, anda: 0, abreT: 0, golpeT: 0, celebra: 0, pts: 0, limons: 0, erros: 0, pistas: 0, cartos: false, galinaCollida: false,
    modo: 'sala', phi: 0, zoom: 0, baixa: 0, sustoT: 0, saiT: 0, escuro: 0, luzUsada: false, marcado: null, chama: 0, subeT: 0,
    paso: 0, pasoT: N.paso * 1.4, fin: false, t: 0, falaA: null, pista: '', pistaT: 0, alvo: null, porta: 0, fase: 'intro', faseT: 0};
  /* capachos: oito arredor da columna */
  const caps = SLOTS.map(([dx, dy, lugar], i) => ({i, x: COL.x + Math.cos(Math.atan2(dy, dx)) * 1.1, y: COL.y + Math.sin(Math.atan2(dy, dx)) * 1.1, dx, dy, lugar, marca: null, cousa: null, aberto: false, popT: 0}));
  { const m = MARCAS.slice().sort(() => Math.random() - .5); caps.slice().sort(() => Math.random() - .5).slice(0, 6).forEach((c, k) => c.marca = m[k]);
    const orde = caps.slice().sort(() => Math.random() - .5);
    orde.slice(0, N.limons).forEach(c => c.cousa = 'limon');
    const resto = ['galina', 'cartos', 'lixo', 'bolsas', 'tomate', 'leituga', 'pemento', 'pataca'].sort(() => Math.random() - .5);
    const outros = ['galina', 'cartos', 'lixo', 'bolsas'].filter(() => Math.random() < .8).concat(['tomate', 'leituga', 'pemento', 'pataca']);
    orde.slice(N.limons).forEach((c, k) => c.cousa = (outros.length ? outros.splice(rnd(Math.min(outros.length, 5)), 1)[0] : resto[k % resto.length])); }
  /* camiño de Aurita pola escaleira (de arriba abaixo): 3 chanzos agochados no piso de arriba, 7 á vista, o descansillo, 2 chanzos e o chan */
  const RISE = .265, ESC = [];
  for (let k = 10; k >= 1; k--) ESC.push({x: 1.2 + (k - .5) * .5, y: .45, z: .8 + k * RISE, oculto: k >= 8});
  ESC.push({x: .75, y: .7, z: .8}); ESC.push({x: .6, y: 1.15, z: .8});
  ESC.push({x: .6, y: 1.68, z: .8 - RISE}); ESC.push({x: .6, y: 2.23, z: .8 - 2 * RISE}); ESC.push({x: .7, y: 3.2, z: 0});
  const NPASOS = ESC.length - 1;
  /* obstáculos no chan (para camiñar) */
  const OBST = [
    [0, 0, 1.25, 3.4],            // escaleira (primeiro tramo e descansillo)
    [0, 3.5, 1.05, 5.7],          // pilón
    [0, 5.9, 1.0, 7.5],           // sofá
    [6.3, 0, 7.95, .95],          // conxelador
    [10.05, 0, 12, .7],           // alacena
    [10.3, .7, 11.9, 4.6],        // barrís sobre as vigas
    [COL.x - .38, COL.y - .38, COL.x + .38, COL.y + .38],   // columna
    [7.05, 4.1, 8.15, 5.1],       // prensa (coa panca)
    [8.35, .1, 9.4, .72],         // caixa de viño baixo o estante
    [8.7, 6.6, 10.7, 8.3],        // mesa do mantel verde
    [8.15, 6.9, 8.6, 7.9], [10.85, 6.9, 11.3, 7.9], [9.2, 6.05, 10.2, 6.5], [9.2, 8.45, 10.2, 8.9],   // cadeiras
  ];
  const CAMILLA = {x: COL.x, y: 7.55, r: .78};
  const choca = (x, y, r = .26) => {
    if (x < r + .05 || y < r + .05 || x > RW - r || y > RD - r) return true;
    for (const [a, b, c, d] of OBST) if (x > a - r && x < c + r && y > b - r && y < d + r) return true;
    if (Math.hypot(x - CAMILLA.x, y - CAMILLA.y) < CAMILLA.r + r) return true;
    for (const c of caps) if (Math.hypot(x - c.x, y - c.y) < .27 + r) return true;
    return false; };
  const gal = {on: false, x: 0, y: 0, vx: 0, vy: 0, t: 0, sae: false};
  const PLUMAS = [], POPS = [];
  /* obxectos agochados pola bodega, en sitios distintos en cada partida */
  const AGOCHOS = [[1.25, 6.55, 'á beira do sofá'], [1.3, 3.95, 'ao pé do pilón'], [3.0, 1.25, 'debaixo da escaleira'], [6.05, 1.25, 'xunto ao conxelador'], [8.9, 1.05, 'diante da caixa de viño'],
    [9.95, 2.4, 'ao pé dos barrís'], [5.5, 8.55, 'debaixo da camilla'], [8.45, 4.45, 'detrás da prensa'], [11.5, 9.3, 'no recanto'], [1.3, 9.25, 'tras o portal'], [3.2, 7.4, 'no medio do chan'], [7.6, 9.4, 'á beira da parede']];
  const OCULTOS = (() => { const s = AGOCHOS.slice().sort(() => Math.random() - .5); return [{tipo: 'chave', x: s[0][0], y: s[0][1], onde: s[0][2], on: true}, {tipo: 'mechero', x: s[1][0], y: s[1][1], onde: s[1][2], on: true}]; })();
  let LIMON_CHAN = null;   /* limón que aparece no chan ao prender o mechero */

  /* ---------- pistas de Aurita ---------- */
  const aur = () => ESC[Math.min(S.paso, NPASOS)];
  function vistaDe(c){
    const a = aur(), fx = COL.x - a.x, fy = COL.y - a.y, m = Math.hypot(fx, fy) || 1, f = [fx / m, fy / m];
    const along = c.dx * f[0] + c.dy * f[1], side = -c.dx * f[1] + c.dy * f[0];
    const k = ((Math.round(Math.atan2(side, along) / (Math.PI / 4)) % 8) + 8) % 8; return VISTA[k];
  }
  const desc = (c, tipo) => tipo === 'marca' && c.marca ? c.marca[1] : tipo === 'vista' ? vistaDe(c) : c.lugar;
  const INI = ['Os limóns están no capacho', 'Mira no capacho', 'Hai limóns no capacho', 'No capacho', 'Ao lado da columna! No capacho'];
  function pistaNova(){
    const pend = caps.filter(c => c.cousa === 'limon' && !c.aberto); if (!pend.length) return;
    S.alvo = ch(pend); S.tipoN = 0;
    let tipo = ch(N.tipos); if (tipo === 'marca' && !S.alvo.marca) tipo = 'lugar';
    if (tipo === 'corrixe'){ const outro = ch(caps.filter(c => c !== S.alvo)); di(`${ch(INI)} ${desc(outro, 'lugar')}… non, non, o outro! ${desc(S.alvo, ch(['lugar', 'vista']))}.`, 5.5); S.tipo = 'lugar'; }
    else { S.tipo = tipo; di(`${ch(INI)} ${desc(S.alvo, tipo)}.`, 4.5); }
  }
  function outraPista(){
    if (S.fase !== 'xogo' || !S.alvo) return;
    const tipos = ['lugar', 'marca', 'vista'].filter(t => t !== S.tipo && (t !== 'marca' || S.alvo.marca));
    S.tipoN = (S.tipoN || 0) + 1; const t = tipos[(S.tipoN - 1) % tipos.length]; S.tipo = t; S.pistas++; S.pts = Math.max(0, S.pts - 20);
    di(`${ch(['Xa cho dixen!', 'Ai, Isidro!', 'Escoita ben:', 'Mira que es!'])} ${desc(S.alvo, t)[0].toUpperCase() + desc(S.alvo, t).slice(1)}.`, 4.5);
  }
  function di(txt, dur = 3, pista = true){ txt = nm(txt); S.falaA = {txt, t: dur}; if (pista) S.pista = txt; }
  const pop = (txt, x, y, z, cor = '#ffe680') => POPS.push({txt, x, y, z, t: 1.3, cor});

  /* ---------- accións ---------- */
  const angS = c => Math.atan2(c.dy, c.dx), dAng = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const diante = () => { let best = null, bd = 9; for (const c of caps){ const d = Math.abs(dAng(angS(c), S.phi)); if (d < bd){ bd = d; best = c; } } return best; };
  const preto = () => { if (S.modo === 'columna'){ const c = diante(); return c && !c.aberto ? c : null; } let best = null, bd = 1.05; for (const c of caps){ if (c.aberto) continue; const d = Math.hypot(c.x - S.x, c.y - S.y); if (d < bd){ bd = d; best = c; } } return best; };
  function abrir(){
    if (S.fase !== 'xogo' || S.abreT > 0 || S.golpeT > 0) return;
    if (gal.on && !gal.sae && Math.hypot(gal.x - S.x, gal.y - S.y) < .9){ gal.sae = true; gal.collida = true; S.galinaCollida = true; S.pts += 80; pop('+80 COLLIDA!', gal.x, gal.y, .8, '#ffd8a0'); S.falaI = {txt: 'Ven aquí, galiña! Fóra!', t: 1.8}; return; }
    if (S.modo === 'sala'){ const o = OCULTOS.find(o => o.on && Math.hypot(o.x - S.x, o.y - S.y) < .75); if (o){ colle(o); return; }
      if (LIMON_CHAN && Math.hypot(LIMON_CHAN.x - S.x, LIMON_CHAN.y - S.y) < .8){ collerLimonChan(); return; } }
    const c = preto(); if (!c){ S.falaI = {txt: S.modo === 'columna' ? 'Ese xa o abrín!' : ch(['Aquí non hai nada.', 'Hai que achegarse a un capacho.']), t: 1.4}; return; }
    c.aberto = true; c.popT = 1.75; c.abaneoT = .5; S.abreT = .8; if (S.modo !== 'columna') S.f = c.x >= S.x ? 1 : -1;
    S.falaI = {txt: ch(['A ver, a ver...', 'Que haberá aquí?', 'Ai, que nervios!', 'Este, este...', 'Por favor, por favor...']), t: .9};
    setTimeout(() => revela(c), 380);
  }
  /* collera un obxecto agochado */
  function colle(o){
    o.on = false; S.abreT = .5; S.f = o.x >= S.x ? 1 : -1; S.pts += 50; pop('+50', o.x, o.y, .6, '#ffe680');
    if (o.tipo === 'chave'){ const pend = caps.filter(c => c.cousa === 'limon' && !c.aberto); S.marcado = S.alvo && !S.alvo.aberto ? S.alvo : ch(pend) || null;
      S.falaI = {txt: 'Unha chave torcida! Mira: marca un capacho en amarelo!', t: 2.4}; S.objT = {tipo: 'chave', t: 1.4}; }
    else { S.chama = 2.4; S.objT = {tipo: 'mechero', t: 2.4}; S.falaI = {txt: 'Un mechero! A ver se alumea algo...', t: 1.6};
      setTimeout(() => { if (S.fin) return; const L = [[2.2, 9.3], [11.4, 5.6], [3.8, 3.2], [9.0, 3.0], [7.4, 2.4], [2.4, 5.2], [11.2, 9.4], [7.6, 8.8], [4.0, 9.4], [3.2, 6.4]].filter(([x, y]) => !choca(x, y) && Math.hypot(x - S.x, y - S.y) > 1.6);
        const [x, y] = ch(L) || [2.2, 9.3]; LIMON_CHAN = {x, y, t: 0}; S.falaI = {txt: 'Alí! Un limón no chan!', t: 2}; pop('LIMÓN!', x, y, .5, '#fff27a'); }, 1300); }
  }
  function collerLimonChan(){ const l = LIMON_CHAN; LIMON_CHAN = null; S.limons++; S.pts += 150; S.celebra = 1.2; pop('+150', l.x, l.y, 1, '#fff27a'); S.falaI = {txt: 'Outro limón!', t: 1.3}; hud();
    if (S.limons >= N.limons) setTimeout(gana, 500); }
  /* a chave da luz da columna: apaga a bodega e Aurita, ás escuras, volve subir dous chanzos */
  const veInterruptor = () => S.modo === 'columna' && Math.abs(dAng(S.phi, 0)) < .55;
  function interruptor(){
    if (S.fase !== 'xogo' || S.abreT > 0) return;
    if (S.luzUsada){ S.falaI = {txt: 'Mellor non, que Aurita xa se enfadou...', t: 1.8}; return; }
    S.luzUsada = true; S.escuro = 5.5; S.subeT = 1.2; S.abreT = .35; S.paso = Math.max(0, S.paso - 2); S.pasoT = N.paso * 1.6; hud();
    S.falaI = {txt: 'Clic!', t: 1}; di('Ai! Quen apagou a luz? Non vexo nada! Volvo arriba!', 3, false);
    setTimeout(() => { if (!S.fin) di('Xa está, xa acendín a luz. Onde iamos?', 2.4, false); }, 5600);
  }
  /* despois de remexer no capacho, aparece o que hai dentro */
  function revela(c){
    if (S.fin) return;
    const co = COUSAS[c.cousa];
    if (S.marcado === c) S.marcado = null;
    if (c.cousa === 'limon'){ S.limons++; S.pts += 150; S.celebra = 1.2; pop('+150', c.x, c.y, 1, '#fff27a'); S.falaI = {txt: 'Un limón!', t: 1.3}; hud();
      setTimeout(() => { if (S.fin) return; if (S.limons >= N.limons) gana(); else { di(ch(co.di), 2, false); setTimeout(() => { if (!S.fin) pistaNova(); }, 1900); } }, 500); return; }
    S.erros++;
    if (c.cousa === 'cartos'){ S.cartos = true; S.pts += 150; pop('+150', c.x, c.y, 1, '#9affc0'); S.falaI = {txt: 'Uns cartiños!', t: 1.4}; }
    else { S.pts = Math.max(0, S.pts - 30); pop('-30', c.x, c.y, 1, '#ff9a9a'); }
    if (c.cousa === 'galina'){ if (S.modo === 'columna') saeColumna(); S.sustoT = 1.2; S.falaI = null; setTimeout(() => { S.falaI = {txt: 'Aaaai! Que susto!', t: 1.6}; }, 50); gal.on = true; gal.x = c.x + (c.dx || .1) * .3; gal.y = c.y + (c.dy || .1) * .3; gal.t = 0; gal.vx = (Math.random() - .5) * 4; gal.vy = 2; S.porta = 1; for (let i = 0; i < 14; i++) PLUMAS.push({x: c.x, y: c.y, z: .6, vx: (Math.random() - .5) * 2.5, vy: (Math.random() - .5) * 2.5, vz: Math.random() * 2.4, t: 1.8}); }
    di(ch(co.di), 2.6, false);
    if (N.pena && S.paso < NPASOS - 1){ S.pasoT = Math.min(S.pasoT, .25); }
    setTimeout(() => { if (!S.fin && S.alvo && !S.alvo.aberto) di(`${ch(['Que non, home!', 'Ese non!', 'Escoita!'])} ${desc(S.alvo, S.tipo)[0].toUpperCase() + desc(S.alvo, S.tipo).slice(1)}.`, 4); }, 2700);
  }
  /* ao saír, Isidro queda no lado da columna que dá cara a quen xoga, para que "abaixo" o afaste dela */
  function saeColumna(){ S.modo = 'sala'; S.saiT = .9; S.anda = 0;
    for (const a of [ISO ? Math.PI / 4 : Math.PI / 2 - .2, S.phi, S.phi + .6, S.phi - .6]) for (const r of [1.95, 2.2, 2.5]){ const x = COL.x + Math.cos(a) * r, y = COL.y + Math.sin(a) * r; if (!choca(x, y)){ S.x = x; S.y = y; S.f = Math.cos(a) >= 0 ? 1 : -1; return; } } }
  function gana(){ if (S.fin) return; S.fin = true; S.fase = 'gana'; S.celebra = 3; di('Ves? Ao lado da columna, como che dixen!', 3.5); setTimeout(() => rematar(true), 3200); }
  function perde(){ if (S.fin) return; S.fin = true; S.fase = 'perde'; if (S.modo === 'columna') saeColumna(); S.verTodo = true; S.anda = 0; S.abreT = 0;
    di('Tanto estudiar para nada!', 3); setTimeout(() => { S.falaI = {txt: 'Santa pasiensia!', t: 2.2}; }, 1700); setTimeout(() => rematar(false), 4400); }

  /* ---------- entrada: mando e botóns ---------- */
  const inp = {dx: 0, dy: 0, kx: 0, ky: 0};
  const dpad = cont.querySelector('.dpad'), bA = cont.querySelector('.b8.az'), bV = cont.querySelector('.b8.ve');
  const dir = e => { const r = dpad.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
    if (Math.hypot(dx, dy) < .12){ inp.dx = inp.dy = 0; } else { const s = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)); inp.dx = Math.round(Math.cos(s * Math.PI / 4)); inp.dy = Math.round(Math.sin(s * Math.PI / 4)); }
    dpad.className = 'dpad' + (inp.dy < 0 ? ' u' : '') + (inp.dy > 0 ? ' d' : '') + (inp.dx < 0 ? ' l' : '') + (inp.dx > 0 ? ' r' : ''); };
  let dpId = null;
  dpad.addEventListener('pointerdown', e => { e.preventDefault(); dpId = e.pointerId; try { dpad.setPointerCapture(e.pointerId); } catch (_){} dir(e); });
  dpad.addEventListener('pointermove', e => { if (e.pointerId === dpId) dir(e); });
  const solta = e => { if (e.pointerId !== dpId) return; dpId = null; inp.dx = inp.dy = 0; dpad.className = 'dpad'; };
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) dpad.addEventListener(ev, solta);
  for (const [b, f] of [[bA, abrir], [bV, outraPista]]){ b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('on'); f(); }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => b.classList.remove('on')); b.addEventListener('contextmenu', e => e.preventDefault()); }
  const KEYS = {}, tecla = (e, on) => { const k = e.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'].includes(k)){ KEYS[k] = on; e.preventDefault(); }
    if (on && !e.repeat){ if (k === 'z' || k === 'j' || k === 'enter'){ abrir(); e.preventDefault(); } if (k === 'x' || k === 'k' || k === ' '){ outraPista(); e.preventDefault(); } }
    inp.kx = (KEYS.arrowright || KEYS.d ? 1 : 0) - (KEYS.arrowleft || KEYS.a ? 1 : 0); inp.ky = (KEYS.arrowdown || KEYS.s ? 1 : 0) - (KEYS.arrowup || KEYS.w ? 1 : 0); };
  const kd = e => tecla(e, true), ku = e => tecla(e, false); addEventListener('keydown', kd); addEventListener('keyup', ku);

  /* ---------- actualizar ---------- */
  function actualizar(dt){
    S.t += dt; S.faseT += dt;
    for (const k of ['abreT', 'golpeT', 'celebra', 'escuro', 'chama', 'subeT']) if (S[k] > 0) S[k] = Math.max(0, S[k] - dt);
    if (S.falaA && (S.falaA.t -= dt) <= 0) S.falaA = null;
    if (S.falaI && (S.falaI.t -= dt) <= 0) S.falaI = null;
    for (const c of caps){ if (c.popT > 0) c.popT -= dt; if (c.abaneoT > 0) c.abaneoT -= dt; }
    for (const p of POPS) p.t -= dt; for (let i = POPS.length - 1; i >= 0; i--) if (POPS[i].t <= 0) POPS.splice(i, 1);
    for (const p of PLUMAS){ p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(0, p.z + p.vz * dt); p.vz -= 2 * dt; p.vx *= .97; p.vy *= .97; } for (let i = PLUMAS.length - 1; i >= 0; i--) if (PLUMAS[i].t <= 0) PLUMAS.splice(i, 1);
    if (S.fase === 'intro'){ if (S.faseT > 1.2){ S.fase = 'xogo'; di('Isidro! Tráeme os limóns, que están no capacho ao lado da columna!', 4); setTimeout(() => { if (!S.fin) pistaNova(); }, 4200); } return; }
    if (S.fase !== 'xogo'){ S.zoom += ((S.modo === 'columna' ? 1 : 0) - S.zoom) * Math.min(1, dt * 7); if (S.zoom < .02) S.zoom = 0; return; }
    /* Aurita baixa */
    S.pasoT -= dt;
    if (S.pasoT <= 0){ S.paso++; S.pasoT = N.paso * (.85 + Math.random() * .3); hud();
      if (S.paso >= NPASOS){ perde(); return; }
      if (!S.falaA && Math.random() < .3) di(ch(ESTAMPA), 2.2, false); }
    /* Isidro */
    const ix = inp.dx || inp.kx, iy = inp.dy || inp.ky;
    if (S.sustoT > 0) S.sustoT = Math.max(0, S.sustoT - dt);
    S.zoom += ((S.modo === 'columna' ? 1 : 0) - S.zoom) * Math.min(1, dt * 7);
    if (S.modo === 'columna'){
      /* xirando arredor da columna: esquerda e dereita moven a Isidro arredor dela; abaixo, volve á bodega */
      if (S.abreT <= 0 && ix){ S.phi -= ix * 2.3 * dt; S.anda += dt * 7; }
      else { const c = diante(), d = dAng(angS(c), S.phi); S.phi += d * Math.min(1, dt * 8); S.anda = 0; }
      if (iy > 0 && !ix){ S.baixa += dt; if (S.baixa > .22) saeColumna(); } else S.baixa = 0;
      if (iy < 0 && !ix){ if (!S.arriba && veInterruptor()) interruptor(); S.arriba = true; } else S.arriba = false;
      S.x = COL.x + Math.cos(S.phi) * 1.3; S.y = COL.y + Math.sin(S.phi) * 1.3;
    } else if (S.sustoT <= 0 && (S.saiT -= dt) <= 0 && (ix || iy) && Math.hypot(S.x - COL.x, S.y - COL.y) < 1.78 && S.abreT <= 0 && !gal.on){ S.modo = 'columna'; S.phi = Math.atan2(S.y - COL.y, S.x - COL.x); S.baixa = 0; if (!S.axudaCol){ S.axudaCol = 1; S.falaI = {txt: 'Vou dar a volta á columna.', t: 1.6}; } }
    if (S.modo === 'columna') {}
    else if (S.abreT <= 0 && S.golpeT <= 0 && S.sustoT <= 0 && (ix || iy)){
      let gx, gy; if (ISO){ gx = ix + iy * 2; gy = -ix + iy * 2; } else { gy = iy / .6; gx = ix + gy * .2; }
      const m = Math.hypot(gx, gy) || 1, v = 2.7 * dt; gx = gx / m * v; gy = gy / m * v;
      if (!choca(S.x + gx, S.y)) S.x += gx; if (!choca(S.x, S.y + gy)) S.y += gy;
      if (ix) S.f = ix; S.anda += dt * 7;
    } else S.anda = 0;
    if (S.objT && (S.objT.t -= dt) <= 0) S.objT = null;
    if (LIMON_CHAN){ LIMON_CHAN.t += dt; if (S.modo === 'sala' && Math.hypot(LIMON_CHAN.x - S.x, LIMON_CHAN.y - S.y) < .5) collerLimonChan(); }
    /* a galiña escapada */
    if (gal.on){ gal.t += dt;
      if (gal.sae || gal.t > 7){ const tx = .4, ty = 8.5, d = Math.hypot(tx - gal.x, ty - gal.y); if (d < .3){ gal.on = false; S.porta = 0; } else { gal.x += (tx - gal.x) / d * 3.6 * dt; gal.y += (ty - gal.y) / d * 3.6 * dt; } }
      else { if (Math.random() < dt * 2.5){ gal.vx = (Math.random() - .5) * 6; gal.vy = (Math.random() - .5) * 6; }
        const nx = gal.x + gal.vx * dt, ny = gal.y + gal.vy * dt; if (!choca(nx, ny, .15)){ gal.x = nx; gal.y = ny; } else { gal.vx *= -1; gal.vy *= -1; }
        if (Math.hypot(gal.x - S.x, gal.y - S.y) < .45 && S.golpeT <= 0){ S.golpeT = .8; S.falaI = {txt: 'Uiii! A galiña!', t: 1.2}; for (let i = 0; i < 6; i++) PLUMAS.push({x: gal.x, y: gal.y, z: .5, vx: (Math.random() - .5) * 2, vy: (Math.random() - .5) * 2, vz: Math.random() * 2, t: 1.2}); } }
      if (Math.random() < dt * 1.2) pop('COCOROCÓ!', gal.x, gal.y, .7, '#ffffff'); }
  }

  /* ---------- fondo fixo: paredes de pedra, chan, escaleira, ventá, portal, pilón, sofá, conxelador, alacena e estante ---------- */
  let FONDO = null;
  function bloques(x0, y0, x1, y1, z0, z1, eixo, base){   /* parede de bloques grandes de pedra */
    const lw = 1.05, lh = .42; let f = 0;
    for (let z = z0; z < z1 - .01; z += lh, f++){ const off = (f % 2) * lw * .5;
      for (let s = -off; s < (eixo === 'x' ? x1 - x0 : y1 - y0) - .01; s += lw){ const a = Math.max(0, s), b = Math.min(eixo === 'x' ? x1 - x0 : y1 - y0, s + lw), zz = Math.min(z1, z + lh);
        const k = (Math.sin(s * 12.9 + z * 7.3) + 1) / 2, c = mix(base, k > .5 ? '#d8c8a8' : '#8a7a62', Math.abs(k - .5) * .5);
        const q = eixo === 'x' ? [P(x0 + a, y0, z), P(x0 + b, y0, z), P(x0 + b, y0, zz), P(x0 + a, y0, zz)] : [P(x0, y0 + a, z), P(x0, y0 + b, z), P(x0, y0 + b, zz), P(x0, y0 + a, zz)];
        pol(q, c, 'rgba(60,40,24,.55)', .5);
        const [ax, ay] = q[3], [bx, by] = q[2]; lin([ax + .5, ay + .7], [bx - .5, by + .7], 'rgba(255,240,210,.18)', .5); } }
  }
  /* cemento: lousa gris-ocre con moteado, xuntas de dilatación, gretas e manchas */
  const rnd2 = s => { const x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };
  function chanCemento(x0, y0, x1, y1, xuntas = true){
    const q = [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], gr = g.createLinearGradient(...P(x0, y0), ...P(x1, y1)); gr.addColorStop(0, '#a49a8c'); gr.addColorStop(.5, '#9a9082'); gr.addColorStop(1, '#8a8072'); pol(q, gr, null);
    g.save(); g.beginPath(); q.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.clip();
    const n = Math.round((x1 - x0) * (y1 - y0) * 26);
    for (let k = 0; k < n; k++){ const x = x0 + rnd2(k + .3) * (x1 - x0), y = y0 + rnd2(k + 7.7) * (y1 - y0), [px, py] = P(x, y), r = U * (.03 + rnd2(k + 3.1) * .09), cl = rnd2(k + 1.9) > .5;
      g.fillStyle = cl ? `rgba(235,225,205,${.06 + rnd2(k) * .08})` : `rgba(50,42,32,${.05 + rnd2(k + 9) * .08})`; g.beginPath(); g.ellipse(px, py, r, r * .55, 0, 0, 7); g.fill(); }
    for (let k = 0; k < n * 3; k++){ const [px, py] = P(x0 + rnd2(k + 41.3) * (x1 - x0), y0 + rnd2(k + 17.9) * (y1 - y0)); g.fillStyle = rnd2(k + 5) > .5 ? 'rgba(255,250,235,.22)' : 'rgba(40,34,26,.25)'; g.fillRect(px, py, .5, .5); }
    for (const [x, y, r, c] of [[1.6, 4.6, 1.1, 'rgba(70,64,54,.22)'], [9.8, 3.0, .9, 'rgba(90,30,40,.16)'], [7.4, 5.4, .7, 'rgba(90,40,40,.14)'], [4.2, 8.6, 1.3, 'rgba(60,54,46,.14)'], [11.2, 8.4, .8, 'rgba(60,54,46,.16)']]){
      if (x < x0 || x > x1 || y < y0 || y > y1) continue; const [px, py] = P(x, y), gr2 = g.createRadialGradient(px, py, 1, px, py, U * r); gr2.addColorStop(0, c); gr2.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.translate(px, py); g.scale(1, .55); g.translate(-px, -py); g.fillStyle = gr2; g.fillRect(px - U * r, py - U * r, U * r * 2, U * r * 2); g.restore(); }
    if (xuntas){ for (let x = 3; x < x1; x += 3){ if (x <= x0) continue; lin(P(x, y0), P(x, y1), 'rgba(50,42,34,.55)', .7); lin(P(x + .03, y0), P(x + .03, y1), 'rgba(255,245,225,.15)', .5); }
      for (let y = 3.3; y < y1; y += 3.3){ if (y <= y0) continue; lin(P(x0, y), P(x1, y), 'rgba(50,42,34,.55)', .7); lin(P(x0, y + .03), P(x1, y + .03), 'rgba(255,245,225,.15)', .5); } }
    for (const [x, y, s] of [[2.2, 2.6, 1], [6.8, 8.2, 2], [10.6, 5.6, 3], [4.6, 3.2, 4], [8.2, 9.2, 5]]){ if (x < x0 || x > x1 || y < y0 || y > y1) continue;
      g.strokeStyle = 'rgba(45,38,30,.55)'; g.lineWidth = .5; g.beginPath(); let cx = x, cy = y; g.moveTo(...P(cx, cy)); for (let k = 0; k < 6; k++){ cx += .14 + rnd2(s * 10 + k) * .16; cy += (rnd2(s * 20 + k) - .5) * .3; g.lineTo(...P(cx, cy)); } g.stroke(); }
    g.restore(); }
  function pintaFondo(){
    /* chan de cemento */
    chanCemento(0, 0, RW, RD);
    /* humidade ao pé das paredes */
    for (let s = 0; s < RW; s += .5){ const h = .15 + ((s * 7.3) % 1) * .25; pol([P(s, .002, 0), P(s + .5, .002, 0), P(s + .5, .002, h * .8), P(s + .25, .002, h), P(s, .002, h * .7)], 'rgba(50,40,30,.16)', null); }
    for (let s = 0; s < RD; s += .5){ const h = .15 + ((s * 5.1) % 1) * .25; pol([P(.002, s, 0), P(.002, s + .5, 0), P(.002, s + .5, h * .8), P(.002, s + .25, h), P(.002, s, h * .7)], 'rgba(50,40,30,.16)', null); }
    /* sombras de contacto dos mobles */
    const ao = (x0, y0, x1, y1, a = .3) => { const [cx, cy] = P((x0 + x1) / 2, (y0 + y1) / 2), r = Math.max(...[P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)].map(([px, py]) => Math.hypot(px - cx, (py - cy) * 1.6)));
      const gr = g.createRadialGradient(cx, cy, r * .3, cx, cy, r * 1.05); gr.addColorStop(0, `rgba(30,15,8,${a})`); gr.addColorStop(1, 'rgba(30,15,8,0)'); g.save(); g.translate(cx, cy); g.scale(1, .62); g.translate(-cx, -cy); g.fillStyle = gr; g.fillRect(cx - r * 1.1, cy - r * 1.1, r * 2.2, r * 2.2); g.restore(); };
    ao(10.2, .6, 12, 4.7, .35); ao(7.0, 4.0, 8.2, 5.2); ao(4.7, 6.75, 6.3, 8.35); ao(8.6, 6.5, 10.8, 8.4); ao(5.0, 4.1, 6.0, 5.1, .25); ao(0, 5.9, 1.1, 7.5);
    /* paredes */
    bloques(0, 0, RW, 0, 0, ALZ, 'x', '#b8a888'); bloques(0, 0, 0, RD, 0, ALZ, 'y', '#a89878');
    pol([P(0, 0, ALZ), P(RW, 0, ALZ), P(RW, -.25, ALZ), P(-.25, -.25, ALZ)], '#6a5a48'); pol([P(0, 0, ALZ), P(0, RD, ALZ), P(-.25, RD, ALZ), P(-.25, -.25, ALZ)], '#5a4a3a');
    /* rodapé e sombra no chan ao pé das paredes */
    pol([P(0, 0), P(RW, 0), P(RW, .35), P(.35, .35)], 'rgba(40,24,14,.18)', null); pol([P(0, 0), P(0, RD), P(.35, RD), P(.35, .35)], 'rgba(40,24,14,.18)', null);
    /* ventá verde na parede esquerda, e o pilón debaixo */
    { const y0 = 3.7, y1 = 5.4, z0 = 1.25, z1 = 2.3; pol([P(0, y0 - .1, z0 - .1), P(0, y1 + .1, z0 - .1), P(0, y1 + .1, z1 + .1), P(0, y0 - .1, z1 + .1)], '#2a6a3a');
      const gr = g.createLinearGradient(...P(0, y0, z1), ...P(0, y1, z0)); gr.addColorStop(0, '#1a2a5a'); gr.addColorStop(1, '#3a4a8a'); pol([P(0, y0, z0), P(0, y1, z0), P(0, y1, z1), P(0, y0, z1)], gr);
      lin(P(0, (y0 + y1) / 2, z0), P(0, (y0 + y1) / 2, z1), '#2a6a3a', 1.2); lin(P(0, y0, (z0 + z1) / 2), P(0, y1, (z0 + z1) / 2), '#2a6a3a', 1);
      for (const [a, b] of [[.2, .3], [.6, .7]]) lin(P(0, y0 + (y1 - y0) * a, z1 - .1), P(0, y0 + (y1 - y0) * b, z1 - .4), 'rgba(255,255,255,.35)', .7);
      g.fillStyle = '#fff6c0'; const [sx, sy] = P(0, y0 + .4, z1 - .2); g.fillRect(sx, sy, 1, 1);
      caixa(0, y0 - .15, .14, y1 + .15, z0 - .18, z0 - .1, '#c8b898', '#a89878', '#988868'); }
    { /* pilón de pedra */ const y0 = 3.55, y1 = 5.65, x1 = 1.0; caixa(0, y0, x1, y1, 0, .75, '#a8a08a', '#9a927c', '#8a826c');
      pol([P(.15, y0 + .15, .75), P(x1 - .15, y0 + .15, .75), P(x1 - .15, y1 - .15, .75), P(.15, y1 - .15, .75)], '#4a6a7a'); pol([P(.2, y0 + .3, .74), P(x1 - .3, y0 + .3, .74), P(x1 - .3, y0 + .9, .74), P(.2, y0 + .9, .74)], 'rgba(200,230,255,.25)', null);
      const [tx, ty] = P(.08, (y0 + y1) / 2, 1.2); g.fillStyle = '#9a9aa8'; g.fillRect(tx - 1, ty, 2, U * .35); g.fillRect(tx - 1, ty, U * .25, 1.5); }
    /* portal verde */
    { const y0 = 7.7, y1 = 9.5, z1 = 2.25; pol([P(0, y0 - .12, 0), P(0, y1 + .12, 0), P(0, y1 + .12, z1 + .12), P(0, y0 - .12, z1 + .12)], '#c8b898');
      pol([P(0, y0, 0), P(0, y1, 0), P(0, y1, z1), P(0, y0, z1)], '#2a7a3a');
      for (const [a, b, c, d] of [[.12, .45, .2, 1.05], [.55, .88, .2, 1.05], [.12, .45, 1.2, 2.05], [.55, .88, 1.2, 2.05]]) pol([P(0, y0 + (y1 - y0) * a, c), P(0, y0 + (y1 - y0) * b, c), P(0, y0 + (y1 - y0) * b, d), P(0, y0 + (y1 - y0) * a, d)], '#3a8a4a', 'rgba(20,50,25,.8)');
      lin(P(0, (y0 + y1) / 2, 0), P(0, (y0 + y1) / 2, z1), '#1a4a2a', 1); const [hx, hy] = P(0, y0 + .7, 1.05); g.fillStyle = '#f2c14e'; g.fillRect(hx - 1, hy - 1, 2.5, 1.5);
      /* ferrollo e luz de rendixa por debaixo da porta */
      caixa(.0, y0 + .9, .06, y0 + 1.15, 1.0, 1.06, '#5a5a62', '#4a4a52', '#3a3a42'); lin(P(.01, y0 + .05, .02), P(.01, y1 - .05, .02), 'rgba(255,230,170,.35)', 1); }
    /* sofá xunto ao portal */
    { const y0 = 5.95, y1 = 7.45; caixa(.05, y0, .95, y1, 0, .42, '#8a3a2a', '#7a2a1e', '#6a2418'); caixa(.05, y0, .35, y1, .42, 1.0, '#9a4a3a', '#8a3a2a', '#7a2a1e');
      caixa(.05, y0, .95, y0 + .25, .42, .7, '#9a4a3a', '#8a3a2a', '#7a2a1e'); caixa(.05, y1 - .25, .95, y1, .42, .7, '#9a4a3a', '#8a3a2a', '#7a2a1e');
      caixa(.35, y0 + .3, .9, (y0 + y1) / 2 - .02, .42, .52, '#a85a48', '#9a4a3a', '#8a3a2a'); caixa(.35, (y0 + y1) / 2 + .02, .9, y1 - .3, .42, .52, '#a85a48', '#9a4a3a', '#8a3a2a');
      caixa(.38, y0 + .5, .55, y0 + .95, .52, .85, '#e8d8a0', '#d8c890', '#c8b880'); }
    /* baño debaixo da escaleira */
    { const x0 = 3.7, x1 = 4.55, z1 = 1.6; pol([P(x0 - .08, 0, 0), P(x1 + .08, 0, 0), P(x1 + .08, 0, z1 + .08), P(x0 - .08, 0, z1 + .08)], '#8a7a62'); pol([P(x0, 0, 0), P(x1, 0, 0), P(x1, 0, z1), P(x0, 0, z1)], '#f2ede2');
      const [tx, ty] = P(x0 + .3, 0, 1.25); g.fillStyle = '#2a70d0'; g.fillRect(tx, ty, U * .3, U * .16); g.fillStyle = '#ffffff'; g.font = `bold ${Math.round(U * .13)}px sans-serif`; g.fillText('WC', tx + U * .02, ty + U * .13);
      const [hx, hy] = P(x1 - .15, 0, .8); g.fillStyle = '#b8b8c0'; g.fillRect(hx - 1, hy, 2.5, 1.2); }
    /* escaleira: descansillo, tramo de 3 chanzos e tramo de 10 cara á dereita (os 3 máis altos perdense no teito) */
    { const piso = '#d8ccb2', fr = '#6e604c', lado = '#5e5242', bor = 'rgba(50,32,18,.85)', GR = .2;
      /* tramo de 10: pranchas de pedra sobre unha zanca, co oco aberto debaixo (alí está o baño); de atrás cara adiante */
      const top = k => .8 + k * RISE;
      for (let k = 1; k <= 10; k++){ const z = top(k); if (z - RISE > ALZ) continue; const zt = Math.min(ALZ, z), x0 = 1.2 + (k - 1) * .5;
        if (zt >= ALZ - .01){ caixa(x0, 0, x0 + .5, .9, ALZ - .05, ALZ, '#2a2018', fr, lado, bor); continue; }
        if (k > 1) caixa(x0, 0, x0 + .05, .9, top(k - 1), zt - GR, fr, esc(fr, .05), lado, bor);   /* contrachanzo */
        caixa(x0, 0, x0 + .5, .9, zt - GR, zt, piso, fr, lado, bor);
        lin(P(x0 + .02, .9, zt - .01), P(x0 + .48, .9, zt - .01), 'rgba(255,245,225,.45)', .7); lin(P(x0, .9, zt - GR), P(x0 + .5, .9, zt - GR), 'rgba(40,25,15,.6)', .6); }
      /* zanca: a viga inclinada que sostén os chanzos polo lado aberto */
      { const pts = [], zA = z => Math.min(ALZ, z), bajo = x => .8 - GR - .42 + (x - 1.2) / .5 * RISE;
        const xT = Math.min(6.2, 1.2 + (ALZ - (.8 - GR - .42)) / RISE * .5);
        pts.push(P(1.2, .905, .8 - GR));
        for (let k = 1; k <= 10; k++){ const x0 = 1.2 + (k - 1) * .5; if (x0 >= xT) break; pts.push(P(x0, .905, zA(top(k) - GR))); pts.push(P(Math.min(xT, x0 + .5), .905, zA(top(k) - GR))); }
        pts.push(P(xT, .905, ALZ)); pts.push(P(xT, .905, Math.min(ALZ, bajo(xT)))); pts.push(P(1.2, .905, bajo(1.2)));
        const zg = g.createLinearGradient(...P(1.2, .9, .4), ...P(4, .9, 2.4)); zg.addColorStop(0, '#7a563a'); zg.addColorStop(1, '#5a3e28');
        pol(pts, zg, 'rgba(30,18,10,.9)', .8);
        for (let k = 1; k <= 10; k++){ const x0 = 1.2 + (k - 1) * .5; if (x0 + .5 > xT) break; lin(P(x0 + .5, .905, Math.min(ALZ, top(k) - GR)), P(x0 + .5, .905, bajo(x0 + .5)), 'rgba(30,18,10,.25)', .5); }
        lin(P(1.2, .905, bajo(1.2)), P(xT, .905, Math.min(ALZ, bajo(xT))), 'rgba(30,20,12,.55)', .8); }
      /* descansillo e tramo de 3 (macizos, contra a parede) */
      caixa(0, 0, 1.2, 1.4, 0, .8, piso, fr, lado, bor);
      caixa(0, 1.4, 1.2, 1.95, 0, .8 - RISE, piso, fr, lado, bor); caixa(0, 1.95, 1.2, 2.5, 0, .8 - 2 * RISE, piso, fr, lado, bor);
      for (const [y, z] of [[1.4, .8], [1.95, .8 - RISE], [2.5, .8 - 2 * RISE]]) lin(P(.02, y, z - .01), P(1.18, y, z - .01), 'rgba(255,245,225,.35)', .6);
      /* sombra do oco do teito onde se perde a escaleira */
      pol([P(4.2, 0, ALZ), P(6.3, 0, ALZ), P(6.3, .95, ALZ), P(4.2, .95, ALZ)], '#1a120c', null);
      /* barandilla de ferro pegada á parede */
      g.strokeStyle = '#2a2a32'; g.lineWidth = Math.max(1, U * .05); g.beginPath(); g.moveTo(...P(.05, 2.6, .8 - 2 * RISE + .95)); g.lineTo(...P(.05, 1.3, .8 + .95)); g.lineTo(...P(1.25, .05, .8 + .95)); g.lineTo(...P(4.6, .05, .8 + 7 * RISE + .95)); g.stroke();
      for (const [x, y, z] of [[.05, 2.4, .5], [.05, 1.5, .8], [1.5, .05, 1.1], [3, .05, 1.5], [4.4, .05, 1.85]]){ lin(P(x, y, z + .95), P(x, y, z + .7), '#2a2a32', 1); } }
    /* conxelador branco */
    { caixa(6.35, .02, 7.9, .9, 0, .95, '#f4f4f6', '#e4e6ea', '#cfd2d8'); lin(P(6.4, .9, .82), P(7.85, .9, .82), '#a8acb4', .8); const [lx, ly] = P(7.0, .9, .88); g.fillStyle = '#5ad86a'; g.fillRect(lx, ly, 1.5, 1);
      caixa(6.6, .2, 7.25, .7, .95, 1.2, '#d8b080', '#c09868', '#a88050', 'rgba(70,45,20,.7)'); lin(P(6.6, .7, 1.2), P(7.25, .7, 1.2), 'rgba(90,60,30,.5)', .6); lin(P(6.92, .2, 1.2), P(6.92, .7, 1.2), 'rgba(120,90,50,.7)', .8); }
    /* estante de madeira colgada, con botellas e botes */
    { const z = 1.6; caixa(8.1, .02, 10, .34, z - .07, z, '#a8784a', '#8a5a34', '#7a4a2a');
      for (const [bx, c, h] of [[8.3, '#2a5a2a', .55], [8.6, '#5a1a2a', .5], [8.9, '#2a5a2a', .55], [9.3, '#e8d8a0', .3], [9.6, '#d8a040', .25], [9.85, '#f4f0e6', .32]]){ caixa(bx - .08, .08, bx + .08, .24, z, z + h, cla(c, .2), c, esc(c, .2), 'rgba(30,20,10,.6)'); }
      for (const xx of [8.25, 9.85]) lin(P(xx, .02, z - .07), P(xx, .02, z - .35), '#6a4a2a', 1); }
    /* alacena branca */
    { caixa(10.1, .02, 11.75, .62, 0, 2.05, '#f8f6f0', '#ecebe4', '#d8d6ce'); lin(P(10.92, .62, .05), P(10.92, .62, 1.95), '#b8b6ae', .8); lin(P(10.1, .62, 1.05), P(11.75, .62, 1.05), '#b8b6ae', .8);
      for (const [x, z] of [[10.75, .55], [11.1, .55], [10.75, 1.5], [11.1, 1.5]]){ const [a, b] = P(x, .62, z); g.fillStyle = '#c8a040'; g.fillRect(a - .8, b - .8, 1.6, 1.6); }
      for (const [a, b] of [[.15, .45], [.55, .85]]) pol([P(10.1 + 1.65 * a, .62, 1.15), P(10.1 + 1.65 * b, .62, 1.15), P(10.1 + 1.65 * b, .62, 1.9), P(10.1 + 1.65 * a, .62, 1.9)], 'rgba(180,210,230,.35)', 'rgba(120,120,120,.4)');
      /* pratos e cuncas detrás dos cristais */
      for (const [a, b] of [[.15, .45], [.55, .85]]) for (let k = 0; k < 3; k++){ const [px, py] = P(10.1 + 1.65 * (a + (b - a) * (k + .5) / 3), .5, 1.25); g.fillStyle = k === 1 ? '#e8e4f4' : '#f8f4ea'; g.beginPath(); g.ellipse(px, py - U * .14, U * .09, U * .14, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(70,90,140,.5)'; g.lineWidth = .5; g.stroke(); } }
    /* calendario de 2016 na parede do fondo */
    { const x0 = 4.85, x1 = 5.65, z0 = .95, z1 = 1.8, X = s => x0 + (x1 - x0) * s, Z = s => z0 + (z1 - z0) * s;
      pol([P(x0 + .03, .001, z0 - .03), P(x1 + .03, .001, z0 - .03), P(x1 + .03, .001, z1 - .03), P(x0 + .03, .001, z1 - .03)], 'rgba(40,25,10,.35)', null);
      pol([P(x0, .002, z0), P(x1, .002, z0), P(x1, .002, z1), P(x0, .002, z1)], '#f6f2e6', 'rgba(90,70,50,.7)', .5);
      /* foto do mes: unha ría con barcas */
      pol([P(X(.06), .003, Z(.58)), P(X(.94), .003, Z(.58)), P(X(.94), .003, Z(.95)), P(X(.06), .003, Z(.95))], '#8ac0e0', null);
      pol([P(X(.06), .003, Z(.58)), P(X(.94), .003, Z(.58)), P(X(.94), .003, Z(.7)), P(X(.06), .003, Z(.7))], '#3a7aa8', null);
      pol([P(X(.06), .003, Z(.7)), P(X(.5), .003, Z(.82)), P(X(.94), .003, Z(.72)), P(X(.94), .003, Z(.7))], '#5a8a4a', null);
      for (const s of [.3, .62]){ const [bx, by] = P(X(s), .003, Z(.64)); g.fillStyle = '#f4f0e6'; g.fillRect(bx - U * .04, by - U * .02, U * .08, U * .025); }
      /* ano e cuadrícula dos días */
      const [ax, ay] = P(X(.5), .003, Z(.47)); g.save(); g.translate(ax, ay); if (ISO) g.transform(1, .5, 0, 1, 0, 0);
      g.font = `900 ${Math.max(4, U * .19)}px "Baloo 2", system-ui, sans-serif`; g.textAlign = 'center'; g.fillStyle = '#c8202a'; g.fillText('2016', 0, 0); g.restore();
      for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++){ const p = P(X(.1 + c * .12), .003, Z(.38 - r * .065)); g.fillStyle = c === 6 ? '#d8303a' : '#6a6a6a'; g.fillRect(p[0], p[1], .9, .7); }
      const [cx, cy] = P(X(.5), .002, Z(1.02)); g.fillStyle = '#5a5a62'; g.beginPath(); g.arc(cx, cy, 1, 0, 7); g.fill(); }
    /* luz de lúa que entra pola ventá e debuxa un rectángulo azulado no chan */
    { const q = [P(.05, 3.75), P(.05, 5.35), P(2.6, 6.1), P(2.6, 4.5)]; const gr = g.createLinearGradient(...P(0, 4.5), ...P(2.6, 5.3)); gr.addColorStop(0, 'rgba(160,190,255,.28)'); gr.addColorStop(1, 'rgba(160,190,255,0)'); pol(q, gr, null);
      for (const s of [.33, .66]) lin(P(.05, 3.75 + 1.6 * s), P(2.4, 4.5 + 1.6 * s), 'rgba(30,40,80,.18)', 1); }
    /* vigas de madeira no alto das paredes */
    for (let x = 1.5; x < RW; x += 2.2) caixa(x - .12, 0, x + .12, .35, ALZ - .22, ALZ, '#7a5230', '#5a3a20', '#4a2e18', 'rgba(30,18,8,.7)');
    for (let y = 1.8; y < RD; y += 2.2) caixa(0, y - .12, .35, y + .12, ALZ - .22, ALZ, '#7a5230', '#5a3a20', '#4a2e18', 'rgba(30,18,8,.7)');
    /* ristras de chourizos colgadas da viga do fondo */
    for (const x0 of [7.2, 7.6]){ const [ax, ay] = P(x0, .3, ALZ - .22); g.strokeStyle = '#d8c8a0'; g.lineWidth = .6; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax, ay + U * .25); g.stroke();
      for (let k = 0; k < 4; k++){ const yy = ay + U * .28 + k * U * .2; g.fillStyle = k % 2 ? '#9a2a1e' : '#b8382a'; g.beginPath(); g.ellipse(ax + (k % 2 ? 1 : -1), yy, U * .06, U * .1, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,220,200,.35)'; g.fillRect(ax - 1, yy - U * .05, 1, U * .05); } }
    /* caixa de viño baixo o estante */
    { caixa(8.4, .12, 9.35, .7, 0, .42, '#c89a5a', '#a87a40', '#8a5e30', 'rgba(50,30,14,.7)');
      for (let k = 0; k < 4; k++){ const [bx, by] = P(8.55 + k * .22, .45, .42); g.fillStyle = k % 2 ? '#2a4a2a' : '#4a1a22'; g.fillRect(bx - U * .04, by - U * .3, U * .08, U * .3); g.fillStyle = '#c8a040'; g.fillRect(bx - U * .03, by - U * .36, U * .06, U * .07); }
      const [lx, ly] = P(8.6, .7, .28); g.fillStyle = '#5a3418'; g.font = `bold ${Math.max(4, Math.round(U * .12))}px serif`; g.textAlign = 'left'; g.fillText('VIÑO', lx, ly); }
    /* arañeiras nas esquinas altas */
    for (const [x, y] of [[RW - .02, 0], [0, RD - .02], [0, 0]]){ const [cx, cy] = P(x, y, ALZ); g.strokeStyle = 'rgba(230,230,240,.35)'; g.lineWidth = .4;
      for (let a = 0; a < 4; a++){ g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(.3 + a * .4) * U * .5 * (x ? -1 : 1), cy + Math.sin(.3 + a * .4) * U * .5); g.stroke(); }
      for (const r of [.18, .32, .46]){ g.beginPath(); for (let a = 0; a < 4; a++){ const p = [cx + Math.cos(.3 + a * .4) * U * r * (x ? -1 : 1), cy + Math.sin(.3 + a * .4) * U * r]; a ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); } }
  }

  /* ---------- obxectos con volume (ordenados por profundidade) ---------- */
  function columna(){ const a = COL.x - .36, b = COL.y - .36, c = COL.x + .36, d = COL.y + .36;
    caixa(a, b, c, d, 0, ALZ, '#b8a888', '#a89878', '#988868');
    for (let z = .45; z < ALZ; z += .45){ lin(P(a, d, z), P(c, d, z), 'rgba(60,40,24,.5)', .5); lin(P(c, b, z), P(c, d, z), 'rgba(60,40,24,.5)', .5); }
    for (let z = .22, f = 0; z < ALZ; z += .45, f++){ const m = f % 2 ? .4 : .2; lin(P(a + m, d, z - .22), P(a + m, d, z + .22), 'rgba(60,40,24,.4)', .5); }
    /* chave da luz na cara da prensa */
    { const p = [P(c + .005, COL.y - .09, 1.05), P(c + .005, COL.y + .09, 1.05), P(c + .005, COL.y + .09, 1.32), P(c + .005, COL.y - .09, 1.32)]; pol(p, '#f2ede2', 'rgba(60,50,40,.8)', .5);
      const on = !(S.escuro > 0); const [kx, ky] = P(c + .01, COL.y, on ? 1.22 : 1.14); g.fillStyle = '#c8c2b4'; g.fillRect(kx - U * .03, ky - U * .04, U * .06, U * .08);
      lin(P(c + .005, COL.y, 1.32), P(c + .005, COL.y, ALZ), '#4a4a52', .8); }
    /* ristra de allos */
    const [x, y] = P(COL.x, d, 1.9); g.strokeStyle = '#c8a870'; g.lineWidth = .8; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + U * .7); g.stroke();
    for (let k = 0; k < 6; k++){ g.fillStyle = k % 2 ? '#f4ecd8' : '#e8dcc0'; g.beginPath(); g.ellipse(x + (k % 2 ? 1.5 : -1.5), y + U * .1 + k * U * .1, U * .07, U * .06, 0, 0, 7); g.fill(); } }
  /* capacho de goma negro: lixeiramente cónico, bordo groso enrolado, asas laterais, brillo e marcas de uso */
  function capacho(c, tt, real){
    const r = .27, h = .42, vello = c.marca && c.marca[0] === 'vello', base = vello ? '#5e5e66' : '#26262c';
    const ax = c.abaneoT > 0 ? Math.sin(tt * 55) * .035 * c.abaneoT / .5 : 0, X = c.x + ax, Y = c.y, sel = real === c;
    if (S.marcado === c && !c.aberto){ const a = .45 + Math.sin(tt * 6) * .2; pol(circ(X, Y, r + .24, 0, 22), `rgba(255,214,40,${a})`, null); pol(circ(X, Y, r + .13, 0, 22), `rgba(255,240,120,${a})`, null); }
    if (sel){ const a = .3 + Math.sin(tt * 8) * .14; pol(circ(X, Y, r + .17, 0, 20), `rgba(255,230,120,${a})`, null); pol(circ(X, Y, r + .1, 0, 20), `rgba(255,245,190,${a * .6})`, null); }
    /* corpo */
    const b = circ(X, Y, r * .8, 0, 28), t = circ(X, Y, r, h, 28), corpo = casco(b.concat(t)), xs = corpo.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
    const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, cla(base, .12)); gr.addColorStop(.2, cla(base, .38)); gr.addColorStop(.3, cla(base, .16)); gr.addColorStop(.62, base); gr.addColorStop(1, esc(base, .55));
    pol(corpo, gr, LIN, .7);
    /* nervios verticais na goma (só os de diante) */
    const [cx0, cy0] = P(X, Y, h * .5);
    for (let k = 0; k < 28; k += 2){ const pb = b[k], pt = t[k]; if (pt[1] < P(X, Y, h)[1] - .5) continue; lin(pb, pt, k % 4 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.28)', .5); }
    /* aro de reforzo a media altura */
    { const a = circ(X, Y, r * .9, h * .55, 28).filter(p => p[1] >= cy0 - 1); if (a.length > 1){ g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = Math.max(.6, U * .025); g.beginPath(); a.sort((p, q) => p[0] - q[0]).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); } }
    /* bordo enrolado e boca */
    const ro = circ(X, Y, r * 1.06, h + .015, 28), ri = circ(X, Y, r * .82, h + .02, 28);
    pol(ro, cla(base, .2), LIN, .7);
    const [, yA] = P(X, Y - r, h), [, yB] = P(X, Y + r, h), gi = g.createLinearGradient(0, yA, 0, yB); gi.addColorStop(0, cla(base, .1)); gi.addColorStop(.55, '#0c0c10'); gi.addColorStop(1, '#050507');
    pol(ri, gi, 'rgba(0,0,0,.6)', .5);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = Math.max(.6, U * .02); g.beginPath(); ro.slice(15, 21).forEach((p, i) => i ? g.lineTo(p[0], p[1] + .4) : g.moveTo(p[0], p[1] + .4)); g.stroke();
    /* asas laterais (bucles de goma) */
    const rota = c.marca && c.marca[0] === 'asa';
    for (const s of [-1, 1]){ const A = P(X + s * r * .96, Y - .11, h - .05), M = P(X + s * r * 1.32, Y, h + .07), B = P(X + s * r * .96, Y + .11, h - .05);
      if (rota && s > 0){ g.strokeStyle = LIN; g.lineWidth = Math.max(1.4, U * .085); g.beginPath(); g.moveTo(...A); g.lineTo(A[0] + (M[0] - A[0]) * .55, A[1] + (M[1] - A[1]) * .55 - 1); g.stroke(); g.strokeStyle = cla(base, .15); g.lineWidth = Math.max(.8, U * .05); g.stroke(); continue; }
      for (const [w, col] of [[U * .095, LIN], [U * .06, cla(base, .12)], [U * .02, 'rgba(255,255,255,.25)']]){ g.strokeStyle = col; g.lineWidth = Math.max(.5, w); g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(M[0] * 2 - (A[0] + B[0]) / 2, M[1] * 2 - (A[1] + B[1]) / 2, ...B); g.stroke(); } }
    /* marcas */
    if (c.marca && !c.aberto){ const m = c.marca[0], [fx, fy] = P(X, Y + r * .95, h * .5);
      if (m === 'pano'){ const pc = circ(X, Y, r * 1.12, h + .04, 18).map(([x, y], i) => [x, y + (i % 3 === 0 ? U * .05 : 0)]); pol(pc, '#f4ece0', 'rgba(90,40,30,.7)', .5);
        g.save(); g.beginPath(); pc.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.clip();
        for (let i = -3; i < 4; i++) for (let j = -3; j < 4; j++) if ((i + j) % 2 === 0){ const q = [P(X + i * .08, Y + j * .08, h + .05), P(X + (i + 1) * .08, Y + j * .08, h + .05), P(X + (i + 1) * .08, Y + (j + 1) * .08, h + .05), P(X + i * .08, Y + (j + 1) * .08, h + .05)]; pol(q, 'rgba(216,48,58,.85)', null); }
        g.restore(); const [px, py] = P(X - r * .2, Y + r * 1.05, h - .02); g.fillStyle = '#f4ece0'; g.beginPath(); g.moveTo(px - U * .08, py - U * .05); g.lineTo(px + U * .1, py - U * .05); g.lineTo(px + U * .04, py + U * .14); g.closePath(); g.fill(); g.strokeStyle = 'rgba(90,40,30,.6)'; g.lineWidth = .5; g.stroke(); }
      if (m === 'etiqueta'){ g.save(); g.translate(fx, fy); g.rotate(-.12); g.fillStyle = '#fbfaf4'; g.strokeStyle = 'rgba(60,50,40,.7)'; g.lineWidth = .5; g.beginPath(); g.roundRect(-U * .11, -U * .07, U * .22, U * .14, U * .02); g.fill(); g.stroke();
        g.fillStyle = '#6a6a6a'; g.fillRect(-U * .07, -U * .03, U * .14, U * .02); g.fillRect(-U * .07, U * .01, U * .09, U * .02); g.restore(); }
      if (m === 'cinta'){ g.save(); g.translate(fx - U * .04, fy - U * .02); g.rotate(.5); for (const [o, col] of [[0, '#b8bcc4'], [U * .07, '#a8acb4']]){ g.fillStyle = col; g.fillRect(-U * .14, -U * .035 + o * .4, U * .28, U * .07); } g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-U * .13, -U * .03, U * .26, U * .015); g.restore(); }
      if (m === 'barro') for (let i = 0; i < 12; i++){ const a = .6 + i * .22, zz = .03 + ((i * .37) % 1) * .28, [bx, by] = P(X + Math.cos(a) * r * .9, Y + Math.sin(a) * r * .9, zz); if (Math.sin(a) < 0) continue; g.fillStyle = i % 3 ? '#7a5030' : '#5a3a1e'; g.beginPath(); g.ellipse(bx, by, U * (.03 + (i % 3) * .012), U * .022, 0, 0, 7); g.fill(); }
      if (vello){ g.strokeStyle = 'rgba(30,30,34,.5)'; g.lineWidth = .5; for (const [a, z] of [[1.2, .12], [1.9, .26], [.8, .3]]){ const p = P(X + Math.cos(a) * r * .88, Y + Math.sin(a) * r * .88, z); g.beginPath(); g.moveTo(p[0] - U * .04, p[1]); g.lineTo(p[0] + U * .02, p[1] + U * .03); g.lineTo(p[0] + U * .05, p[1] - U * .01); g.stroke(); } } }
    if (S.marcado === c && !c.aberto){ g.strokeStyle = `rgba(255,214,40,${.7 + Math.sin(tt * 6) * .3})`; g.lineWidth = Math.max(1, U * .05); g.beginPath(); ro.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.stroke();
      const [mx, my] = P(X, Y, h + .55 + Math.sin(tt * 5) * .06); g.font = `900 ${Math.round(U * .32)}px "Baloo 2", system-ui, sans-serif`; g.textAlign = 'center'; g.fillStyle = '#2a1a12'; g.fillText('★', mx + .6, my + .6); g.fillStyle = '#ffd23a'; g.fillText('★', mx, my); }
    /* contido á vista se está aberto */
    if (c.aberto && c.cousa !== 'galina' && (c.popT <= 0 || c.popT < 1.0)){ const sp = ITEM[c.cousa](), [x, y] = P(X, Y, h - .02), k = U / 26; g.drawImage(sp, x - sp.w2 * k / 2, y - sp.h2 * k * .62, sp.w2 * k, sp.h2 * k); }
    /* o que sae do capacho: brinca cara arriba, xira un chisco e brilla */
    if (c.popT > 0 && c.popT < 1.4){ const k = 1.4 - c.popT, u = Math.min(1, k * 2.6), z = h + u * .95 + Math.sin(u * Math.PI) * .25, sp = c.cousa === 'galina' ? GALINA[1] : ITEM[c.cousa](), [x, y] = P(X, Y, z), sc = U / (c.cousa === 'galina' ? 30 : 20) * (1 + Math.sin(u * Math.PI) * .15);
      if (c.cousa === 'limon'){ const gl = g.createRadialGradient(x, y - sp.h2 * sc / 2, 1, x, y - sp.h2 * sc / 2, U * .8); gl.addColorStop(0, 'rgba(255,240,140,.7)'); gl.addColorStop(1, 'rgba(255,240,140,0)'); g.fillStyle = gl; g.fillRect(x - U, y - U * 1.4, U * 2, U * 2);
        for (let s = 0; s < 6; s++){ const a = s * 1.05 + tt * 3, rr = U * (.45 + .1 * Math.sin(tt * 9 + s)); g.fillStyle = '#fff6b0'; g.fillRect(x + Math.cos(a) * rr - .8, y - sp.h2 * sc / 2 + Math.sin(a) * rr - .8, 1.6, 1.6); } }
      g.save(); g.translate(x, y); g.rotate(Math.sin(u * Math.PI) * .25); g.drawImage(sp, -sp.w2 * sc / 2, -sp.h2 * sc, sp.w2 * sc, sp.h2 * sc); g.restore(); }
  }
  function camilla(){ const {x, y, r} = CAMILLA;
    const {t} = cil(x, y, r, 0, .74, '#2a7a3a', {tapa: '#3a8a4a'});
    for (let k = 0; k < 12; k++){ const a = k / 12 * Math.PI * 2; if (Math.sin(a + .8) < -.2) continue; lin(P(x + Math.cos(a) * r, y + Math.sin(a) * r, .02), P(x + Math.cos(a) * r, y + Math.sin(a) * r, .7), 'rgba(20,60,30,.5)', .6); }
    const q = .5; pol([P(x, y - q * 1.2, .745), P(x + q * 1.2, y, .745), P(x, y + q * 1.2, .745), P(x - q * 1.2, y, .745)], '#f8f6f0', '#c8c4b8');
    for (let k = 0; k < 8; k++){ const p = P(x + Math.cos(k * .785) * q * .9, y + Math.sin(k * .785) * q * .9, .75); g.fillStyle = '#d8d4c8'; g.fillRect(p[0] - .5, p[1] - .5, 1, 1); }
    /* xornal dobrado e uns lentes de ler */
    pol([P(x - .32, y - .12, .755), P(x + .06, y - .2, .755), P(x + .14, y + .16, .755), P(x - .24, y + .24, .755)], '#ece6d6', 'rgba(80,70,60,.6)', .5);
    for (let k = 0; k < 5; k++) lin(P(x - .26 + k * .02, y - .1 + k * .07, .757), P(x + .02 + k * .02, y - .16 + k * .07, .757), 'rgba(80,80,90,.45)', .5);
    pol([P(x - .27, y - .1, .757), P(x - .12, y - .13, .757), P(x - .1, y - .03, .757), P(x - .25, y, .757)], 'rgba(60,60,70,.35)', null);
    const [lx, ly] = P(x + .28, y + .05, .77); g.strokeStyle = '#3a2a22'; g.lineWidth = .7; for (const d of [-1, 1]){ g.beginPath(); g.ellipse(lx + d * U * .07, ly, U * .055, U * .04, 0, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(lx - U * .015, ly); g.lineTo(lx + U * .015, ly); g.stroke(); }
  function prensa(){ const x = 7.6, y = 4.6;
    caixa(7.1, 4.1, 8.1, 5.1, 0, .22, '#9a6a3a', '#7a4a24', '#6a3e1e');
    cil(x, y, .4, .22, .85, '#a8784a', {tapa: '#5a3a1e'});
    for (let k = 0; k < 16; k++){ const a = k / 16 * Math.PI * 2; if (Math.sin(a + .8) < -.3) continue; lin(P(x + Math.cos(a) * .4, y + Math.sin(a) * .4, .24), P(x + Math.cos(a) * .4, y + Math.sin(a) * .4, .83), 'rgba(50,25,10,.55)', .6); }
    for (const z of [.32, .75]){ g.strokeStyle = '#3a3a42'; g.lineWidth = Math.max(1, U * .05); g.beginPath(); circ(x, y, .41, z, 20).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.stroke(); }
    caixa(x - .05, y - .05, x + .05, y + .05, .85, 1.55, '#5a5a62', '#4a4a52', '#3a3a42');
    caixa(x - .55, y - .04, x + .55, y + .04, 1.3, 1.38, '#6a6a72', '#5a5a62', '#4a4a52');
    cil(x, y, .32, .85, .95, '#8a5a34', {tapa: '#9a6a3a'}); }
  function barris(){
    for (const x of [10.55, 11.6]){ caixa(x - .12, .8, x + .12, 4.5, .35, .52, '#8a5a34', '#6a4224', '#5a361e'); for (const y of [.9, 2.6, 4.3]) caixa(x - .1, y, x + .1, y + .15, 0, .35, '#7a4a2a', '#5a361e', '#4a2c18'); }
    for (const yc of [1.45, 2.6, 3.75]){ /* barril tombado, co fondo cara á dereita */
      const r = .52, x0 = 10.3, x1 = 11.85, zc = .52 + r, cap = xx => Array.from({length: 18}, (_, i) => { const a = i / 18 * Math.PI * 2; return P(xx, yc + Math.cos(a) * r, zc + Math.sin(a) * r); });
      const corpo = casco(cap(x0).concat(cap((x0 + x1) / 2).map(p => p), cap(x1)));
      const xs = corpo.map(p => p[1]), gr = g.createLinearGradient(0, Math.min(...xs), 0, Math.max(...xs)); gr.addColorStop(0, '#c8884a'); gr.addColorStop(.5, '#a8683a'); gr.addColorStop(1, '#6a3a1e'); pol(corpo, gr);
      for (const xx of [x0 + .2, x0 + .45, x1 - .45, x1 - .2]){ g.strokeStyle = '#3a3a42'; g.lineWidth = Math.max(1, U * .045); g.beginPath(); cap(xx).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); }
      pol(cap(x1), '#b8804a'); const [cx, cy] = P(x1, yc, zc); for (const k of [.3, .6]){ g.strokeStyle = 'rgba(90,50,20,.6)'; g.lineWidth = .6; g.beginPath(); cap(x1).forEach((p, i) => { const q = [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]; i ? g.lineTo(...q) : g.moveTo(...q); }); g.closePath(); g.stroke(); }
      const [sx, sy] = P(x1 + .02, yc, zc - r * .55); g.fillStyle = '#c8a040'; g.fillRect(sx - 1, sy - 1, U * .1, U * .06); }
  }
  const CADEIRAS = [[9.7, 6.25, 0, -1], [8.4, 7.4, -1, 0], [11.1, 7.4, 1, 0], [9.7, 8.7, 0, 1]];
  const cadeira = (x, y, fx, fy) => { const c = '#1e4a2a'; caixa(x - .22, y - .22, x + .22, y + .22, .4, .46, cla(c, .2), c, esc(c, .2));
      for (const [a, b] of [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]]) caixa(x + a - .03, y + b - .03, x + a + .03, y + b + .03, 0, .4, c, esc(c, .1), esc(c, .25));
      const bx = x + fx * .2, by = y + fy * .2; caixa(Math.min(bx, bx - fy * .22) - (fx ? .03 : .2), Math.min(by, by) - (fy ? .03 : .2), Math.max(bx, bx) + (fx ? .03 : .2), by + (fy ? .03 : .2), .46, .95, cla(c, .2), c, esc(c, .2)); };
  function mesaVerde(){
    for (const [a, b] of [[8.8, 6.65], [10.6, 6.65], [8.8, 8.25], [10.6, 8.25]]) caixa(a - .05, b - .05, a + .05, b + .05, 0, .45, '#5a3a22', '#4a2e1a', '#3a2414');
    caixa(8.75, 6.6, 10.65, 8.3, .45, .76, '#3a8a4a', '#2a7a3a', '#226a32');
    for (let k = 0; k < 7; k++) lin(P(8.75 + k * .3, 8.3, .47), P(8.75 + k * .3, 8.3, .74), 'rgba(15,50,25,.4)', .6);
    for (const [x, y] of [[9.3, 7.1], [10.1, 7.7]]){ const [a, b] = P(x, y, .77); g.fillStyle = '#f4f0e6'; g.beginPath(); g.ellipse(a, b, U * .13, U * .06, 0, 0, 7); g.fill(); }
    { const [a, b] = P(9.9, 7.0, .77); g.fillStyle = '#f2d02a'; g.beginPath(); g.ellipse(a, b - 1, U * .07, U * .05, 0, 0, 7); g.fill(); }
  }

  /* ---------- personaxes ---------- */
  const KS = () => ZPX() * 1.95 / 46;
  /* iluminación das personaxes: lado da lámpada máis cálido, lado contrario en sombra fría e un fío de luz no bordo */
  const LUZC = new WeakMap();
  function iluminado(sp, lado){ let o = LUZC.get(sp); if (!o) LUZC.set(sp, o = {}); if (o[lado]) return o[lado];
    const W2 = sp.width, H2 = sp.height, c = document.createElement('canvas'); c.width = W2; c.height = H2; const q = c.getContext('2d'); q.drawImage(sp, 0, 0);
    const m = document.createElement('canvas'); m.width = W2; m.height = H2; const mq = m.getContext('2d'); mq.drawImage(sp, 0, 0); mq.globalCompositeOperation = 'source-in'; mq.fillStyle = 'rgb(255,226,160)'; mq.fillRect(0, 0, W2, H2);
    mq.globalCompositeOperation = 'destination-out'; mq.drawImage(sp, -lado * 2, 0); mq.drawImage(sp, -lado * 2, 2);
    q.globalCompositeOperation = 'source-atop';
    const gr = q.createLinearGradient(lado < 0 ? 0 : W2, 0, lado < 0 ? W2 : 0, 0); gr.addColorStop(0, 'rgba(255,196,120,.2)'); gr.addColorStop(.45, 'rgba(255,196,120,0)'); gr.addColorStop(.6, 'rgba(40,24,70,0)'); gr.addColorStop(1, 'rgba(40,24,70,.3)');
    q.fillStyle = gr; q.fillRect(0, 0, W2, H2);
    const gv = q.createLinearGradient(0, H2 * .55, 0, H2); gv.addColorStop(0, 'rgba(30,15,30,0)'); gv.addColorStop(1, 'rgba(30,15,30,.22)'); q.fillStyle = gv; q.fillRect(0, 0, W2, H2);
    q.globalAlpha = .6; q.drawImage(m, 0, 0);
    return o[lado] = c; }
  function boneco(sp, x, y, z, flip, k = KS(), sq = 1){ const [sx, sy] = P(x, y, z); if (P === PW) { const lx = P(5.2, 3.8, ALZ)[0]; let lado = lx < sx ? -1 : 1; if (flip) lado = -lado; sp = iluminado(sp, lado); } else sp = iluminado(sp, flip ? 1 : -1);
    const w = sp.width * k, h = sp.height * k * sq;
    g.save(); g.translate(Math.round(sx), Math.round(sy)); if (flip) g.scale(-1, 1); g.drawImage(sp, -w / 2, -h + k * 2, w, h); g.restore(); }
  const sombra = (x, y, r = .32, a = .28) => { g.fillStyle = `rgba(40,20,10,${a})`; pol(circ(x, y, r, 0, 14), g.fillStyle, null); };
  const isS = () => { if (S.fase === 'perde') return NPR.sprite(QUEN, 0, 'desespero', Math.floor(performance.now() / 260) % 4, 'mansCabeza');
    if (S.sustoT > 0) return NPR.sprite(QUEN, 0, 'berro', 0, S.sustoT > .55 ? 'victoria' : null);
    if (S.fase === 'gana' || S.celebra > 0) return NPR.sprite(QUEN, 0, 'risa', 0, 'victoria');
    if (S.golpeT > 0) return NPR.sprite(QUEN, 0, 'berro');
    const fr = Math.floor(performance.now() / 150) % 4;
    if (S.abreT > 0) return NPR.sprite(QUEN, 0, 'nervioso', fr, S.abreT > .42 ? 'brazoArriba' : null);   /* remexe nervioso no capacho */
    const apurado = S.fase === 'xogo' && NPASOS - S.paso <= 3;   /* Aurita xa case está abaixo */
    return NPR.sprite(QUEN, S.anda ? [1, 0, 2, 0][Math.floor(S.anda) % 4] : 0, apurado ? 'nervioso' : null, apurado ? fr : 0); };
  function pintaAurita(tt){
    const i = Math.min(S.paso, NPASOS), a = ESC[i]; if (a.oculto){ return; }
    const prog = S.fase === 'xogo' ? Math.max(0, 1 - S.pasoT / .35) : 0, b = ESC[Math.min(i + 1, NPASOS)];
    const sp = NPR.sprite('aurita', Math.floor(tt * 2) % 2, S.fase === 'perde' ? 'berro' : S.fase === 'gana' ? 'risa' : null, 0), k = KS() * (NPR.tam.aurita || .88);
    boneco(sp, a.x, a.y, a.z + Math.abs(Math.sin(tt * 3)) * .03, false, k);
  }
  const LUZ_I = () => P(5.2, 3.8, ALZ);

  /* ---------- orde de profundidade: ordenación topolóxica de caixas no chan ----------
     A vai diante de B se, solapando nun eixo, está máis adiante no outro; se non se tocan, decide a profundidade do centro */
  const prof = o => ISO ? (o.b[0] + o.b[2]) / 2 + (o.b[1] + o.b[3]) / 2 : (o.b[1] + o.b[3]) / 2 + (o.b[0] + o.b[2]) / 2 * .05;
  function dianteDe(A, B){ const [a0, a1, a2, a3] = A.b, [b0, b1, b2, b3] = B.b, e = .02;
    const solX = a0 < b2 - e && b0 < a2 - e, solY = a1 < b3 - e && b1 < a3 - e;
    if (solX && a1 >= b3 - e) return true; if (solX && b1 >= a3 - e) return false;
    if (solY && a0 >= b2 - e) return true; if (solY && b0 >= a2 - e) return false;
    if (solX && solY) return prof(A) > prof(B);
    if (ISO) return (a0 >= b2 - e && a1 >= b3 - e) ? true : (b0 >= a2 - e && b1 >= a3 - e) ? false : null;
    return a1 >= b3 - e ? true : b1 >= a3 - e ? false : null; }
  function ordeProf(L){ const n = L.length, ent = new Array(n).fill(0), sai = L.map(() => []);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++){ const d = dianteDe(L[i], L[j]); if (d === true){ sai[j].push(i); ent[i]++; } else if (d === false){ sai[i].push(j); ent[j]++; } }
    const out = [], feito = new Array(n).fill(false);
    while (out.length < n){ let k = -1; for (let i = 0; i < n; i++) if (!feito[i] && ent[i] === 0 && (k < 0 || prof(L[i]) < prof(L[k]))) k = i;
      if (k < 0) for (let i = 0; i < n; i++) if (!feito[i] && (k < 0 || prof(L[i]) < prof(L[k]))) k = i;   /* ciclo: rómpese polo máis afastado */
      feito[k] = true; out.push(L[k]); for (const j of sai[k]) ent[j]--; }
    return out; }
  /* susto de Isidro: saltiño, signos de admiración e liñas de tremor */
  function sustoFx(tt, z){ const [x, y] = P(S.x, S.y, z + 2.05), s = U / 24;
    g.font = `900 ${Math.round(11 * s)}px "Baloo 2", system-ui, sans-serif`; g.textAlign = 'center';
    for (const [dx, r] of [[-5, -.25], [5, .25]]){ g.save(); g.translate(x + dx * s, y + Math.sin(tt * 30) * s); g.rotate(r); g.fillStyle = '#2a1a12'; g.fillText('!', 1, 1); g.fillStyle = '#ffd23a'; g.fillText('!', 0, 0); g.restore(); }
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1; const [bx, by] = P(S.x, S.y, z + 1.1);
    for (const sg of [-1, 1]) for (let k = 0; k < 3; k++){ g.beginPath(); g.moveTo(bx + sg * (9 + k * 2) * s, by - (6 - k * 5) * s); g.lineTo(bx + sg * (13 + k * 2) * s, by - (7 - k * 5) * s - 2 * s); g.stroke(); } }

  /* ---------- vista da columna: a cámara xira arredor dela ---------- */
  const OC = {cx: 0, cy: 0, u: 40, th: 0};
  const PC = (x, y, z = 0) => { const dx = x - COL.x, dy = y - COL.y, c = Math.cos(OC.th), s = Math.sin(OC.th); return [OC.cx + (dx * c - dy * s) * OC.u, OC.cy + (dx * s + dy * c) * OC.u * .5 - z * OC.u * .84]; };
  const vC = (x, y) => { const dx = x - COL.x, dy = y - COL.y; return dx * Math.sin(OC.th) + dy * Math.cos(OC.th); };
  const LUGAR = ['PRENSA', 'BARRÍS', 'CONXELADOR', 'ESCALEIRA', 'PILÓN', 'PORTAL', 'CAMILLA', 'MESA VERDE'];
  function vistaColuna(tt, alfa){
    const top = PH + 4, U0 = U, P0 = P;
    OC.th = Math.PI / 2 - S.phi; OC.u = Math.min(W / 3.6, (H - top - 30) / 2.7); OC.cx = W / 2; OC.cy = top + (H - top) * .56;
    g.save(); g.globalAlpha = alfa;
    /* fondo: escuridade da bodega e chan circular de baldosa */
    const gb = g.createLinearGradient(0, top, 0, H); gb.addColorStop(0, '#24170f'); gb.addColorStop(.5, '#3a2618'); gb.addColorStop(1, '#4a3020'); g.fillStyle = gb; g.fillRect(0, 0, W, H);
    P = PC; U = OC.u;
    { g.save(); const dsk = circ(COL.x, COL.y, 2.75, 0, 40); g.beginPath(); dsk.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.clip();
      chanCemento(COL.x - 2.8, COL.y - 2.8, COL.x + 2.8, COL.y + 2.8, false); g.restore();
      const [cx, cy] = P(COL.x, COL.y), rr = OC.u * 2.75, fd = g.createRadialGradient(cx, cy, rr * .55, cx, cy, rr); fd.addColorStop(0, 'rgba(36,23,15,0)'); fd.addColorStop(1, 'rgba(36,23,15,1)');
      g.save(); g.translate(cx, cy); g.scale(1, .5); g.translate(-cx, -cy); g.fillStyle = fd; g.beginPath(); g.arc(cx, cy, rr + 2, 0, 7); g.fill(); g.restore(); }
    g.globalAlpha = alfa;
    const real = S.fase === 'xogo' ? preto() : null, fr = diante();
    const ord = caps.map(c => ({c, v: vC(c.x, c.y)})).sort((a, b) => a.v - b.v);
    for (const o of ord) if (o.v < 0){ sombraC(o.c); capacho(o.c, tt, real); }
    colunaRot();
    /* rótulos dos lugares da bodega na súa dirección (os de atrás, máis apagados) */
    g.font = `bold ${Math.max(7, Math.round(U * .17))}px "Atkinson Hyperlegible", system-ui, sans-serif`; g.textAlign = 'center';
    const rot = SLOTS.map(([dx, dy], i) => { const a = Math.atan2(dy, dx), x = COL.x + Math.cos(a) * 2.35, y = COL.y + Math.sin(a) * 2.35; return {i, x, y, v: vC(x, y)}; }).filter(r => r.v < .25);
    const pos = []; for (const r of rot.sort((a, b) => a.v - b.v)){ let [sx, sy] = P(r.x, r.y, 2.0); sy = Math.max(PH + 16, sy); const t = LUGAR[r.i]; const w = g.measureText(t).width + 8; sx = Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, sx));
      for (let k = 0; k < 4 && pos.some(p => Math.abs(p[0] - sx) < (p[2] + w) / 2 + 2 && Math.abs(p[1] - sy) < 12); k++) sy += 13; pos.push([sx, sy, w]);
      g.globalAlpha = alfa * (r.v < -1 ? .9 : .75); g.fillStyle = 'rgba(20,12,6,.7)'; g.beginPath(); g.roundRect(sx - w / 2, sy - 8, w, 11, 3); g.fill(); g.fillStyle = r.i === 3 ? '#ffd88a' : '#f4e6cc'; g.fillText(t, sx, sy); }
    g.globalAlpha = alfa;
    /* Aurita: pequena marca na dirección da escaleira */
    { const a = Math.atan2(-1, -1), x = COL.x + Math.cos(a) * 2.35, y = COL.y + Math.sin(a) * 2.35, [sx, sy] = P(x, y, vC(x, y) < 0 ? 2.0 : .2); g.drawImage(NPR.cara('aurita', null, Math.floor(tt * 3) % 4), Math.max(3, Math.min(W - 21, sx - 9)), sy - 26, 18, 15); }
    for (const o of ord) if (o.v >= 0){ sombraC(o.c); capacho(o.c, tt, real); }
    /* Isidro, á esquerda do capacho de diante, mirando para el */
    { const a = S.phi + .78, x = COL.x + Math.cos(a) * 1.75, y = COL.y + Math.sin(a) * 1.75; sombra(x, y, .3);
      boneco(isS(), x, y, S.abreT > 0 ? Math.abs(Math.sin(tt * 18)) * .04 : 0, false, KS() * .8 * TAM, S.abreT > 0 ? .94 : 1);
      if (S.falaI){ const [bx, by] = P(x, y, 2.05); P = P0; U = U0; globo(S.falaI.txt, bx, by, '#e8f4ff', 110); P = PC; U = OC.u; } }
    /* rótulo do capacho de diante */
    if (fr){ g.textAlign = 'center'; const [sx, sy] = P(fr.x, fr.y, -.18); const t = fr.aberto ? 'xa aberto' : 'o ' + LUGAR[fr.i].toLowerCase().replace('mesa verde', 'da mesa verde'); g.font = `bold ${Math.max(7, Math.round(U * .16))}px "Atkinson Hyperlegible", system-ui, sans-serif`;
      const w = g.measureText(t).width + 10; g.fillStyle = fr.aberto ? 'rgba(60,40,30,.8)' : 'rgba(255,214,90,.92)'; g.beginPath(); g.roundRect(sx - w / 2, sy + 2, w, 12, 4); g.fill(); g.fillStyle = fr.aberto ? '#e8d8c0' : '#2a1a12'; g.fillText(t, sx, sy + 11); }
    P = P0; U = U0;
    /* frechas de xiro e axuda */
    g.font = 'bold 7px "Atkinson Hyperlegible", system-ui, sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,240,210,.85)';
    const pu = Math.sin(tt * 5) * 2; g.font = `bold ${Math.round(OC.u * .35)}px system-ui, sans-serif`; g.fillText('◀', 14 - pu, OC.cy - OC.u * .9); g.fillText('▶', W - 14 + pu, OC.cy - OC.u * .9);
    g.font = 'bold 6.5px "Atkinson Hyperlegible", system-ui, sans-serif'; g.fillText(veInterruptor() ? '▲ chave da luz  ·  ◀ ▶ dar a volta  ·  ▼ bodega' : '◀ ▶ dar a volta  ·  ▼ volver á bodega', W / 2, H - 6);
    if (S.escuro > 0) escuridade(tt, .62);
    chanzos(tt, W - NPASOS * 5.2 - 14, H - NPASOS * 3.2 - 26);
    g.restore();
  }
  const sombraC = c => { g.fillStyle = 'rgba(30,15,8,.35)'; pol(circ(c.x + .05, c.y + .05, .33, 0, 16), g.fillStyle, null); };
  /* columna cadrada vista desde calquera ángulo: só as caras que miran á cámara */
  function colunaRot(){ const h = .36, zt = 2.6, cs = [[-h, -h], [h, -h], [h, h], [-h, h]];
    const nor = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    for (let i = 0; i < 4; i++){ const [nx, ny] = nor[i], vn = nx * Math.sin(OC.th) + ny * Math.cos(OC.th); if (vn <= 0) continue;
      const [ax, ay] = cs[i], [bx, by] = cs[(i + 1) % 4], un = nx * Math.cos(OC.th) - ny * Math.sin(OC.th), luz = .5 - un * .5;
      const base = mix('#c8b898', '#8a7a62', luz);
      const A = [COL.x + ax, COL.y + ay], B = [COL.x + bx, COL.y + by];
      pol([P(...A, 0), P(...B, 0), P(...B, zt), P(...A, zt)], base, 'rgba(60,40,24,.7)', .7);
      /* bloques de pedra */
      for (let z = .45, f = 0; z < zt; z += .45, f++){ lin(P(...A, z), P(...B, z), 'rgba(60,40,24,.45)', .6);
        const m = f % 2 ? .35 : .65; const M = [A[0] + (B[0] - A[0]) * m, A[1] + (B[1] - A[1]) * m]; lin(P(...M, z - .45), P(...M, z), 'rgba(60,40,24,.35)', .5);
        const [hx, hy] = P(A[0] + (B[0] - A[0]) * (m * .5), A[1] + (B[1] - A[1]) * (m * .5), z - .12); g.fillStyle = 'rgba(255,240,210,.12)'; g.fillRect(hx, hy, OC.u * .08, 1); }
      if (i === 1){ const pl = [P(COL.x + h + .01, COL.y - .1, 1.0), P(COL.x + h + .01, COL.y + .1, 1.0), P(COL.x + h + .01, COL.y + .1, 1.34), P(COL.x + h + .01, COL.y - .1, 1.34)];
        pol(pl, '#f4efe4', 'rgba(60,50,40,.85)', .7); const on = !(S.escuro > 0), [kx, ky] = P(COL.x + h + .02, COL.y, on ? 1.22 : 1.12); g.fillStyle = '#d8d2c4'; g.strokeStyle = 'rgba(60,50,40,.8)'; g.lineWidth = .5;
        g.beginPath(); g.roundRect(kx - OC.u * .05, ky - OC.u * .06, OC.u * .1, OC.u * .12, 1); g.fill(); g.stroke();
        lin(P(COL.x + h + .01, COL.y, 1.34), P(COL.x + h + .01, COL.y, zt), '#4a4a52', 1);
        if (veInterruptor() && !S.luzUsada){ const [ax, ay] = P(COL.x + h, COL.y, 1.55); g.font = `bold ${Math.round(OC.u * .2)}px system-ui, sans-serif`; g.textAlign = 'center'; g.fillStyle = `rgba(255,214,90,${.6 + Math.sin(performance.now() / 160) * .4})`; g.fillText('▲', ax, ay); } }
      /* ristra de allos na cara sur */
      if (i === 2){ const [x, y] = P(COL.x, COL.y + h, 1.95); g.strokeStyle = '#c8a870'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + OC.u * .7); g.stroke();
        for (let k = 0; k < 6; k++){ g.fillStyle = k % 2 ? '#f4ecd8' : '#e8dcc0'; g.beginPath(); g.ellipse(x + (k % 2 ? 2 : -2), y + OC.u * .1 + k * OC.u * .1, OC.u * .07, OC.u * .06, 0, 0, 7); g.fill(); } } }
    /* a columna perdese no teito */
    const [tx, ty] = P(COL.x, COL.y, zt); const gt = g.createLinearGradient(0, ty - 4, 0, ty + OC.u * .9); gt.addColorStop(0, 'rgba(36,23,15,1)'); gt.addColorStop(1, 'rgba(36,23,15,0)'); g.fillStyle = gt; g.fillRect(tx - OC.u * .7, ty - 40, OC.u * 1.4, 40 + OC.u * .9);
  }

  /* obxecto agochado: pequeno, medio tapado, cun escintileo de vez en cando */
  function agochado(o, tt){ const sp = o.tipo === 'chave' ? CHAVE : MECHERO, [x, y] = P(o.x, o.y, 0), sc = U / 34;
    g.fillStyle = 'rgba(30,15,8,.3)'; g.beginPath(); g.ellipse(x, y, sp.w2 * sc * .5, U * .05, 0, 0, 7); g.fill();
    g.save(); g.translate(x, y); g.rotate(o.tipo === 'chave' ? -.15 : 1.35); g.drawImage(sp, -sp.w2 * sc / 2, -sp.h2 * sc * .7, sp.w2 * sc, sp.h2 * sc); g.restore();
    const ph = (tt * .45 + o.x * .37) % 1; if (ph < .16){ const a = Math.sin(ph / .16 * Math.PI), s = U * .22 * a; g.strokeStyle = `rgba(255,255,230,${a})`; g.lineWidth = .8;
      g.beginPath(); g.moveTo(x - s, y - U * .12); g.lineTo(x + s, y - U * .12); g.moveTo(x, y - U * .12 - s); g.lineTo(x, y - U * .12 + s); g.stroke(); } }
  /* o que acaba de coller, enriba da cabeza; o mecheiro, aceso */
  function obxectoEnAlto(tt){ const o = S.objT, [x, y] = P(S.x, S.y, 2.15 * TAM), sp = o.tipo === 'chave' ? CHAVE : MECHERO, sc = U / 20;
    const gl = g.createRadialGradient(x, y - 4, 1, x, y - 4, U * .7); gl.addColorStop(0, 'rgba(255,240,170,.55)'); gl.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = gl; g.fillRect(x - U, y - U, U * 2, U * 2);
    g.drawImage(sp, x - sp.w2 * sc / 2, y - sp.h2 * sc, sp.w2 * sc, sp.h2 * sc);
    if (o.tipo === 'mechero') chamaEn(x + sc * .5, y - sp.h2 * sc - 1, tt, sc); }
  function chamaEn(x, y, tt, sc){ const fl = 1 + Math.sin(tt * 37) * .12 + Math.sin(tt * 23) * .08, h = sc * 6 * fl;
    const gl = g.createRadialGradient(x, y - h * .4, 1, x, y - h * .4, U * 1.3); gl.addColorStop(0, 'rgba(255,190,90,.45)'); gl.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = gl; g.fillRect(x - U * 1.4, y - U * 1.5, U * 2.8, U * 2.8);
    for (const [k, c] of [[1, '#ff7a1a'], [.72, '#ffc43a'], [.42, '#fff6c0']]){ g.fillStyle = c; g.beginPath(); g.moveTo(x - sc * 1.6 * k, y); g.quadraticCurveTo(x - sc * 1.4 * k, y - h * k * .6, x + Math.sin(tt * 19) * sc * .4, y - h * k); g.quadraticCurveTo(x + sc * 1.4 * k, y - h * k * .6, x + sc * 1.6 * k, y); g.closePath(); g.fill(); } }
  /* apagón: só a lúa da ventá (e o mecheiro, se está aceso) */
  function escuridade(tt, max){ const a = max * Math.min(1, S.escuro * 2, (5.5 - S.escuro) * 6);
    const c = escC || (escC = document.createElement('canvas')); if (c.width !== W * 3 || c.height !== H * 3){ c.width = W * 3; c.height = H * 3; }
    const q = c.getContext('2d'); q.setTransform(3, 0, 0, 3, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.fillStyle = `rgba(4,6,20,${a})`; q.fillRect(0, 0, W, H);
    q.globalCompositeOperation = 'destination-out';
    const buraco = (x, y, r, k) => { const gr = q.createRadialGradient(x, y, 1, x, y, r); gr.addColorStop(0, `rgba(0,0,0,${k})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(x - r, y - r, r * 2, r * 2); };
    if (S.modo === 'sala' && S.zoom < .5){ const [wx, wy] = P(.6, 4.6, .4); buraco(wx, wy, U * 1.8, .5); if (S.chama > 0){ const [ix, iy] = P(S.x, S.y, 1.6); buraco(ix, iy, U * 2.2, .85); } }
    else buraco(W / 2, OC.cy, OC.u * 1.4, .45);
    g.drawImage(c, 0, 0, W, H);
    if (S.escuro > 4.6){ g.font = `900 ${Math.round(Math.min(W, H) * .07)}px "Baloo 2", system-ui, sans-serif`; g.textAlign = 'center'; g.fillStyle = 'rgba(255,240,200,.8)'; g.fillText('CLIC!', W / 2, H * .5); } }
  let escC = null;
  /* ---------- debuxar ---------- */
  function debuxar(tt){
    escala();
    if (S.verTodo){ /* escena completa: toda a bodega na pantalla */ OX = OY = 0; const l = lim(), q = Math.min(1, (W - 8) / (l.x1 - l.x0), (H - PH - 8) / (l.y1 - l.y0)); U *= q; }
    const L = lim(); OX = 0; OY = 0;
    const cw = L.x1 - L.x0, chh = L.y1 - L.y0, top = PH + 4;
    /* cámara: céntrase se cabe; se non, segue a Isidro */
    OY = top - L.y0 + Math.max(0, (H - top - 4 - chh) / 2);
    let ox = (W - cw) / 2 - L.x0;
    if (cw > W - 6){ const ix = P(S.x, S.y)[0]; const want = W / 2 - ix; const mn = W - 4 - L.x1, mx = 4 - L.x0; ox = Math.max(mn, Math.min(mx, want)); camX = camX == null ? ox : camX + (ox - camX) * .12; ox = camX; }
    OX = ox;
    g.setTransform(3, 0, 0, 3, 0, 0); g.imageSmoothingEnabled = false;
    g.fillStyle = '#1a120e'; g.fillRect(0, 0, W, H);
    if (S.sustoT > .6 && S.zoom < .5){ const q = (S.sustoT - .6) * 4; g.translate((Math.random() - .5) * q, (Math.random() - .5) * q); }
    const k = [W, H, U, Math.round(OX * 2), Math.round(OY * 2), ISO].join();
    if (!FONDO || FONDO.k !== k){ const c = document.createElement('canvas'); c.width = W * 3; c.height = H * 3; const g0 = g; const q = c.getContext('2d'); q.setTransform(3, 0, 0, 3, 0, 0);
      g = q; pintaFondo(); g = g0; FONDO = {c, k}; }
    g.drawImage(FONDO.c, 0, 0, W, H);
    for (let k = 0; k < 14; k++){ const s = (tt * .05 + k * .137) % 1, x = .2 + s * 2.3, y = 3.9 + ((k * .61) % 1) * 1.8, z = .3 + ((k * .37 + tt * .03) % 1) * 1.4, [px, py] = P(x, y, z);
      g.fillStyle = `rgba(220,230,255,${.25 + .25 * Math.sin(tt * 2 + k)})`; g.fillRect(px, py, .8, .8); }
    /* luz da lámpada e da ventá */
    { const [lx, ly] = LUZ_I(), [fx, fy] = P(5.5, 5.5); const gl = g.createRadialGradient(fx, fy, 2, fx, fy, U * 6); gl.addColorStop(0, 'rgba(255,220,150,.22)'); gl.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H); }
    pintaAurita(tt);
    /* obxectos e personaxes por profundidade */
    const real = S.fase === 'xogo' ? preto() : null;
    const Lr = [];
    const caixaK = (x0, y0, x1, y1, f) => Lr.push({b: [x0, y0, x1, y1], f});
    caixaK(COL.x - .36, COL.y - .36, COL.x + .36, COL.y + .36, columna);
    for (const c of caps) caixaK(c.x - .28, c.y - .28, c.x + .28, c.y + .28, () => capacho(c, tt, real));
    caixaK(CAMILLA.x - .78, CAMILLA.y - .78, CAMILLA.x + .78, CAMILLA.y + .78, camilla);
    caixaK(7.05, 4.1, 8.15, 5.1, prensa);
    caixaK(10.3, .7, 11.9, 4.6, barris);
    caixaK(8.75, 6.6, 10.65, 8.3, mesaVerde);
    for (const [x, y, fx, fy] of CADEIRAS) caixaK(x - .24 + Math.min(0, fx) * .05, y - .24 + Math.min(0, fy) * .05, x + .24 + Math.max(0, fx) * .05, y + .24 + Math.max(0, fy) * .05, () => cadeira(x, y, fx, fy));
    /* persoas e galiña como caixas pequenas */
    const zS = S.sustoT > 0 ? Math.sin(Math.min(1, (1.2 - S.sustoT) / .55) * Math.PI) * .45 : 0;
    caixaK(S.x - .2, S.y - .2, S.x + .2, S.y + .2, () => { sombra(S.x, S.y, .32 - zS * .2); boneco(isS(), S.x, S.y, zS, S.f < 0, KS() * TAM, S.abreT > 0 ? .9 : 1); if (S.sustoT > 0) sustoFx(tt, zS); });
    if (gal.on) caixaK(gal.x - .14, gal.y - .14, gal.x + .14, gal.y + .14, () => { sombra(gal.x, gal.y, .2); const sp = GALINA[Math.floor(tt * 10) % 3], sc = U / 33; const [x, y] = P(gal.x, gal.y, .05 + Math.abs(Math.sin(tt * 14)) * .12);
      g.save(); g.translate(x, y); if ((gal.sae ? -1 : gal.vx) < 0) g.scale(-1, 1); g.drawImage(sp, -sp.w2 * sc / 2, -sp.h2 * sc, sp.w2 * sc, sp.h2 * sc); g.restore(); });
    for (const o of OCULTOS) if (o.on) caixaK(o.x - .1, o.y - .1, o.x + .1, o.y + .1, () => agochado(o, tt));
    if (LIMON_CHAN){ const l = LIMON_CHAN; caixaK(l.x - .12, l.y - .12, l.x + .12, l.y + .12, () => { const sp = ITEM.limon(), [x, y] = P(l.x, l.y, .02 + Math.abs(Math.sin(tt * 4)) * .08), sc = U / 30;
      const gl = g.createRadialGradient(x, y - 3, 1, x, y - 3, U * .9); gl.addColorStop(0, 'rgba(255,240,140,.6)'); gl.addColorStop(1, 'rgba(255,240,140,0)'); g.fillStyle = gl; g.fillRect(x - U, y - U, U * 2, U * 2);
      g.drawImage(sp, x - sp.w2 * sc / 2, y - sp.h2 * sc, sp.w2 * sc, sp.h2 * sc); }); }
    for (const o of ordeProf(Lr)) o.f();
    if (S.objT && S.modo === 'sala') obxectoEnAlto(tt);
    if (S.escuro > 0) escuridade(tt, .8);
    /* plumas, carteis */
    for (const p of PLUMAS){ const [x, y] = P(p.x, p.y, p.z), sc = U / 30; g.globalAlpha = Math.min(1, p.t); g.drawImage(PLUMA, x, y, PLUMA.w2 * sc, PLUMA.h2 * sc); g.globalAlpha = 1; }
    g.font = `bold ${Math.max(6, U * .3)}px "Baloo 2", system-ui, sans-serif`; g.textAlign = 'center';
    for (const p of POPS){ const [x, y] = P(p.x, p.y, p.z + (1.3 - p.t) * .8); g.globalAlpha = Math.min(1, p.t * 2); g.fillStyle = '#2a1a12'; g.fillText(p.txt, x + .7, y + .7); g.fillStyle = p.cor; g.fillText(p.txt, x, y); g.globalAlpha = 1; }
    /* lámpada que colga do teito */
    { const [lx, ly] = P(5.2, 3.8, ALZ - .45); g.strokeStyle = '#2a2018'; g.lineWidth = .7; g.beginPath(); g.moveTo(lx, 0); g.lineTo(lx, ly); g.stroke();
      const gl = g.createRadialGradient(lx, ly + 2, 1, lx, ly + 2, U * 1.6); gl.addColorStop(0, `rgba(255,240,190,${S.escuro > 0 ? .04 : .3})`); gl.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = gl; g.fillRect(lx - U * 1.6, ly - U * 1.4, U * 3.2, U * 3.2);
      g.fillStyle = S.escuro > 0 ? '#6a6a5a' : '#fff6d0'; g.beginPath(); g.ellipse(lx, ly + U * .06, U * .07, U * .08, 0, 0, 7); g.fill();
      const pt = g.createLinearGradient(lx - U * .22, 0, lx + U * .22, 0); pt.addColorStop(0, '#8a8a94'); pt.addColorStop(.35, '#d8d8e0'); pt.addColorStop(1, '#4a4a54');
      g.fillStyle = pt; g.beginPath(); g.moveTo(lx - U * .05, ly - U * .1); g.lineTo(lx + U * .05, ly - U * .1); g.lineTo(lx + U * .22, ly + U * .05); g.lineTo(lx - U * .22, ly + U * .05); g.closePath(); g.fill(); g.strokeStyle = '#2a2a32'; g.lineWidth = .5; g.stroke();
      g.fillStyle = 'rgba(255,250,220,.8)'; g.beginPath(); g.ellipse(lx, ly + U * .05, U * .21, U * .04, 0, 0, Math.PI); g.fill(); }
    /* viñeta */
    { const vg = g.createRadialGradient(W / 2, H * .55, Math.min(W, H) * .3, W / 2, H * .55, Math.max(W, H) * .78); vg.addColorStop(0, 'rgba(20,10,5,0)'); vg.addColorStop(1, 'rgba(20,10,5,.5)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
    if (S.zoom > .02) vistaColuna(tt, Math.min(1, S.zoom * 1.15)); else globos(tt);
    painel(tt);
  }
  function globo(txt, sx, sy, cor = '#ffffff', max = 150, fs = 7){
    g.font = `bold ${fs}px "Atkinson Hyperlegible", system-ui, sans-serif`; g.textAlign = 'left'; const lh = fs * 1.22;
    const pal = txt.split(' '), lin2 = []; let l = ''; for (const p of pal){ const t = l ? l + ' ' + p : p; if (g.measureText(t).width > max - 10 && l){ lin2.push(l); l = p; } else l = t; } lin2.push(l);
    const w = Math.min(max, Math.max(...lin2.map(s => g.measureText(s).width)) + 10), h = lin2.length * lh + 5, bx = Math.max(3, Math.min(W - w - 3, sx - w / 2)), by = Math.max(PH + 6, sy - h - 6);
    g.fillStyle = 'rgba(20,10,5,.35)'; g.beginPath(); g.roundRect(bx + 1, by + 1, w, h, 4); g.fill();
    g.fillStyle = cor; g.beginPath(); g.roundRect(bx, by, w, h, 4); g.fill(); g.beginPath(); g.moveTo(Math.max(bx + 5, Math.min(bx + w - 5, sx)) - 3, by + h - .5); g.lineTo(Math.max(bx + 5, Math.min(bx + w - 5, sx)) + 3, by + h - .5); g.lineTo(sx, by + h + 5); g.fill();
    g.strokeStyle = LIN; g.lineWidth = .6; g.beginPath(); g.roundRect(bx, by, w, h, 4); g.stroke();
    g.fillStyle = '#2a1a12'; lin2.forEach((s, i) => g.fillText(s, bx + 5, by + fs + 2 + i * lh));
  }
  function globos(tt){
    if (S.falaA){ const a = ESC[Math.min(S.paso, NPASOS)]; const [x, y] = a.oculto ? P(4.6, .4, ALZ) : P(a.x, a.y, a.z + 1.9); globo(S.falaA.txt, x, y, '#fff4e0', 190, 9); }
    if (S.falaI){ const [x, y] = P(S.x, S.y, 2.05); globo(S.falaI.txt, x, y, '#e8f4ff', 110); }
  }
  /* panel de arriba: a última indicación de Aurita e os chanzos que lle faltan */
  function painel(tt){
    g.fillStyle = 'rgba(30,18,10,.88)'; g.beginPath(); g.roundRect(4, 4, W - 8, PH - 4, 6); g.fill(); g.strokeStyle = '#c8a060'; g.lineWidth = .8; g.stroke();
    g.drawImage(NPR.cara('aurita', S.fase === 'perde' ? 'berro' : null, Math.floor(tt * 3) % 4), 7, 7, 30, 25);
    g.font = 'bold 7.5px "Atkinson Hyperlegible", system-ui, sans-serif'; g.textAlign = 'left'; g.fillStyle = '#ffd88a'; g.fillText('AURITA DI:', 41, 14);
    const t = S.pista || nm('Isidro, baixa á bodega e tráeme os limóns!'); g.fillStyle = '#fff6e8'; g.font = 'bold 9px "Atkinson Hyperlegible", system-ui, sans-serif';
    const pal = t.split(' '), lns = []; let l = ''; for (const p of pal){ const s = l ? l + ' ' + p : p; if (g.measureText(s).width > W - 50 && l){ lns.push(l); l = p; } else l = s; } lns.push(l);
    if (lns.length > 3){ lns.length = 3; lns[2] += '…'; } lns.forEach((s, i) => g.fillText(s, 41, 24.5 + i * 10));
    /* chanzos que lle quedan, debaixo da cara */
    const q = NPASOS - S.paso; for (let i = 0; i < NPASOS; i++){ g.fillStyle = i < q ? (q <= 3 ? (Math.floor(tt * 5) % 2 ? '#ff5a4a' : '#ffb0a0') : '#f2c14e') : 'rgba(255,255,255,.18)'; g.fillRect(7 + i * 2.1, PH - 10, 1.6, 4); }
  }
  /* escaleira en miniatura con Aurita no seu chanzo (vese na pantalla dos capachos) */
  function chanzos(tt, x0, y0){
    const n = NPASOS, sw = 5.2, sh = 3.2, q = NPASOS - S.paso, w = n * sw + 16, h = n * sh + 22;
    g.fillStyle = 'rgba(20,12,6,.72)'; g.beginPath(); g.roundRect(x0 - 4, y0 - 14, w, h, 5); g.fill(); g.strokeStyle = 'rgba(200,160,96,.7)'; g.lineWidth = .6; g.stroke();
    g.font = 'bold 6.5px "Atkinson Hyperlegible", system-ui, sans-serif'; g.textAlign = 'right'; g.fillStyle = q <= 3 ? '#ff8a7a' : '#ffd88a'; g.fillText(`Chanzos: ${q}`, x0 + w - 10, y0 - 3);
    for (let i = 0; i < n; i++){ const x = x0 + i * sw, y = y0 + i * sh, pas = i < S.paso;
      g.fillStyle = pas ? '#5a4a3a' : (q <= 3 ? '#e8a090' : '#c8b898'); g.fillRect(x, y, sw + .2, (n - i) * sh + 2);
      g.fillStyle = pas ? '#6a5a48' : '#efe4cc'; g.fillRect(x, y, sw, 1); }
    g.fillStyle = '#8a7a62'; g.fillRect(x0 + n * sw, y0 + n * sh, 8, 2);
    const i = Math.min(S.paso, n), ax = x0 + i * sw + sw / 2, ay = y0 + i * sh - 1;
    g.drawImage(NPR.cara('aurita', q <= 3 ? 'risa' : null, Math.floor(tt * 3) % 4), ax - 6, ay - 11, 12, 10);
  }
  const ICO = ITEM.limon();
  function hud(){
    $h('h-lim').innerHTML = Array.from({length: N.limons}, (_, i) => `<i class="${i < S.limons ? 'ok' : ''}"></i>`).join('');
    $h('h-esc').textContent = Math.max(0, NPASOS - S.paso); $h('h-pts').textContent = Math.round(S.pts);
  }

  /* ---------- tamaño do lenzo ---------- */
  const encaixar = () => {
    if (!document.body.classList.contains('xogando')){ lenzo.style.width = lenzo.style.height = ''; if (H !== H0 || W !== W0){ W = W0; H = H0; cv.width = W * 3; cv.height = H * 3; cv.style.aspectRatio = W + '/' + H; } return; }
    const w = pant.clientWidth, h = pant.clientHeight; if (!w || !h) return;
    let nw = W0, nh = H0; if (w / h > W0 / H0) nw = Math.round(Math.min(560, H0 * w / h)); else nh = Math.round(Math.max(260, Math.min(520, W0 * h / w)));
    if (nw !== W || nh !== H){ W = nw; H = nh; cv.width = W * 3; cv.height = H * 3; cv.style.aspectRatio = W + '/' + H; }
    const lw = Math.min(w, h * W / H); lenzo.style.width = Math.floor(lw) + 'px'; lenzo.style.height = Math.floor(lw * H / W) + 'px';
  };
  const roP = new ResizeObserver(encaixar); roP.observe(pant); addEventListener('resize', encaixar); encaixar();
  let pausa = false; const vis = () => { pausa = document.hidden; }; document.addEventListener('visibilitychange', vis);

  function rematar(ok){
    limpar();
    if (!ok){ api.fin({quen: QUEN, ok: false, titulo: 'Aurita chegou abaixo antes ca os limóns!', detalle: [`Limóns atopados: ${S.limons} de ${N.limons}`, `Capachos equivocados: ${S.erros}`, 'Truco: o botón vermello pide outra pista. E ollo: cando Aurita di «á miña dereita», é a dereita dela!']}); return; }
    const chanzos = NPASOS - S.paso, puntos = Math.round(S.pts + chanzos * 40 + (S.erros ? 0 : 200));
    api.fin({quen: QUEN, ok: true, puntos, titulo: 'Os limóns estaban ao lado da columna!', detalle: [`Chanzos que lle quedaban a Aurita: ${chanzos} (+${chanzos * 40})`, S.erros ? `Capachos equivocados: ${S.erros}` : 'Sen abrir ningún capacho equivocado! (+200)', `Pistas extra: ${S.pistas}`, S.cartos ? 'Atopaches uns cartos (+150)' : null, S.galinaCollida ? 'E botaches a galiña fóra (+80)' : null].filter(Boolean)});
  }
  let run = true, raf = 0, last = 0;
  function loop(ts){
    if (!run) return;
    const dt = Math.min(.05, last ? (ts - last) / 1000 : 0); last = ts;
    try { if (!pausa) actualizar(dt); debuxar(ts / 1000); } catch (e){ console.error(e); if (!S.erroVisto){ S.erroVisto = true; S.pista = 'Erro: ' + (e && e.message || e); } }
    raf = requestAnimationFrame(loop);
  }
  function limpar(){ run = false; cancelAnimationFrame(raf); roP.disconnect(); removeEventListener('resize', encaixar); removeEventListener('keydown', kd); removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', vis); }
  if (window.__debug) window.__f9 = {OC: OCULTOS, get LC(){ return LIMON_CHAN; }, S, caps, inp, abrir, ITEM, GALINA, PLUMA, outraPista, gal, ESC, get U(){ return U; }, vistaDe, pistaNova};
  hud();
  raf = requestAnimationFrame(loop);
  return {stop: limpar};
};
NP.xogos[9] = fase9('3d');
NP.xogos2d = NP.xogos2d || {};
NP.xogos2d[9] = fase9('2d');
const AX9 = 'Aurita baixa á bodega e vai dicindo, á súa maneira, en que capacho dos que hai <b>ao lado da columna</b> están os limóns. Move a Isidro co <b>mando</b>, achégate a un capacho e preme o <b>botón azul</b> para abrilo. Se non entendes a indicación, o <b>botón vermello</b> pide outra pista (custa uns poucos puntos). Ollo: cando di «á miña dereita» ou «detrás da columna», fala desde onde está ela na escaleira! Cada capacho equivocado fai que Aurita baixe máis rápido… e pode saír unha galiña. Atopa os limóns antes de que chegue abaixo.<br><br>Pola bodega hai cousas agochadas (cambian de sitio en cada partida): unha <b>chave torcida</b> que marca en amarelo un capacho cos limóns, e un <b>mecheiro</b> que, ao prendelo, deixa ver un limón nalgún recuncho. Na columna hai unha <b>chave da luz</b> (▲ cando a tes diante): se a apagas, Aurita volve subir dous chanzos… pero só funciona unha vez. Teclado: frechas, Z (abrir) e X (pista).<br><br>Cando superes a fase, a seguinte vez xa baixas ti á bodega coa túa personaxe.';
NP.xogos[9].axuda = AX9; NP.xogos2d[9].axuda = AX9;
NP.xogos[9].niveis = NP.xogos2d[9].niveis = {facil: 'Dous limóns, pistas claras e Aurita baixa amodiño', normal: 'Tres limóns e algunha pista «desde a escaleira»', dificil: 'Catro limóns, Aurita trabúcase e baixa máis rápido'};
}

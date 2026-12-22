/* Fase 10 — Adrián e Verónica: «Manda quen conduce»
   Verónica recolle a Adrián na estación de buses de Pontevedra e van a Cambados para a cea.
   Xógase como copiloto: Verónica conduce soa (manda quen conduce!) e Adrián, co móbil na man,
   ten que avisar dos radares, levar o GPS, aguantar os WhatsApps da familia e manter a Verónica tranquila.
   Con dous xogadores, un leva o volante de Verónica e o outro o móbil de Adrián.
   Vista desde dentro do coche, con estrada en pseudo-3D, pola tarde: comeza ao solpor e chegan a Trivi xa de noite. */
{
const NIV10 = {
  facil:   {limite: 21 * 60 + 5, xanela: 1.35, mobiles: 0, trafico: .7, nerv: .7},
  normal:  {limite: 21 * 60,     xanela: 1,    mobiles: 0, trafico: 1,  nerv: 1},
  dificil: {limite: 20 * 60 + 57, xanela: .8,   mobiles: 2, trafico: 1.3, nerv: 1.25},
};
const SEG = 200, ROADW = 2000, CAMH = 900, DEPTH = 1 / Math.tan(50 * Math.PI / 180), DRAW = 170, KMH = 1 / 56;
const HORA0 = 20 * 60 + 15, MIN_S = .25;      // reloxo do xogo: comeza ás 20:15 e cada segundo real son 0,25 minutos
/* o traxecto, por tramos: nome, límite, ambiente, carrís e duración aproximada en segmentos */
const TRAMOS = [
  {id: 'pontevedra', nome: 'PONTEVEDRA', lim: 50, amb: 'cidade', n: 230, curva: [[60, 0], [40, 2], [50, 0], [40, -2], [40, 0]]},
  {id: 'ponte', nome: 'PONTE DA BARCA', lim: 50, amb: 'ponte', n: 100, curva: [[100, 0]]},
  {id: 'poio', nome: 'POIO', lim: 70, amb: 'aldea', n: 190, curva: [[40, 3], [50, 0], [50, -3], [50, 1]], ria: true},
  {id: 'autovia', nome: 'AUTOVÍA DO SALNÉS', lim: 120, amb: 'autovia', n: 1300, curva: [[180, 0], [140, 1.5], [160, 0], [140, -2], [170, 0], [120, 2.5], [140, 0], [120, -1.5], [130, 0]], dobre: true},
  {id: 'meis', nome: 'MEIS', lim: 70, amb: 'vinas', n: 480, curva: [[70, 0], [60, 3], [50, 0], [70, -3.5], [60, 0], [60, 2], [110, 0]]},
  {id: 'cambados', nome: 'CAMBADOS', lim: 50, amb: 'vila', n: 300, curva: [[60, 0], [50, -2], [60, 0], [50, 2], [80, 0]]},
];
/* emisoras da radio do coche (inventadas) */
const RADIOS = ['Panxoliñas FM', 'Radio Ría', 'Rock do Salnés', 'Boleros da Avoa'];
const BROMAS = ['Sabes por que o polbo non vai á cea? Porque non ten tempo, ten oito brazos ocupados!', 'Que lle di un semáforo a outro? Non me mires, que me estou cambiando!',
  'Vero, se chegamos tarde, a culpa é do GPS, eh?', 'Sabes cal é o colmo dun condutor? Ter un volante e non poder voar!', 'Se Papá Noel conducise coma ti, xa repartira todo en Pontevedra!'];

NP.xogos[10] = function(cont, api){
  const N = NP.marxe(NIV10[api.nivel] || NIV10.normal, api, k => ({lento: k}));
  const rnd = n => Math.random() * n | 0, ch = a => a[rnd(a.length)];
  const W0 = 270, H0 = 342; let W = W0, H = H0;
  cont.innerHTML = `
    <div class="hud hud10"><div><small>Hora</small><b id="h-hora">20:15</b></div><div><small>Multas</small><b id="h-mul">0</b></div><div><small>Puntos</small><b id="h-pts">0</b></div></div>
    <div class="pantalla"><div class="lenzo"><canvas width="${W * 3}" height="${H * 3}" style="aspect-ratio:${W}/${H}" aria-label="A estrada de Pontevedra a Cambados vista desde dentro do coche"></canvas>
      <div class="modo10"><p>Quen xoga?</p><button data-m="1"><b>1 xogador</b><small>Ti es Adrián. Verónica conduce soa</small></button><button data-m="2"><b>2 xogadores</b><small>Un leva o volante e o outro o móbil</small></button></div></div></div>
    <div class="pad10">
      <div class="dpad v10" aria-label="Volante de Verónica"><i class="u"></i><i class="r"></i><i class="d"></i><i class="l"></i><span class="c"></span></div>
      <div class="movil10" aria-label="O móbil de Adrián">
        <div class="pant10">
          <div class="wa10" hidden><div class="wa-cab"><canvas width="60" height="50"></canvas><b></b></div><p></p><div class="wa-bt"><button data-r="0"></button><button data-r="1"></button></div></div>
          <div class="gps10" hidden><p></p><div><button data-g="-1">◀</button><button data-g="1">▶</button></div></div>
          <div class="calma10"><button data-c="radio">📻<small>Radio</small></button><button data-c="polvoron">🍪<small>Polvorón <i>3</i></small></button><button data-c="broma">😄<small>Broma</small></button></div>
        </div>
      </div>
      <button class="b8 az b10" aria-label="Avisar a Verónica"><span></span><small>AVISAR<i class="tecla">Z</i></small></button>
    </div>`;
  const $h = id => cont.querySelector('#' + id);
  const cv = cont.querySelector('canvas'), g = cv.getContext('2d'), lenzo = cont.querySelector('.lenzo'), pant = cont.querySelector('.pantalla');
  const pad = cont.querySelector('.pad10'), bAv = cont.querySelector('.b10'), waEl = cont.querySelector('.wa10'), gpsEl = cont.querySelector('.gps10'), modoEl = cont.querySelector('.modo10');

  /* ================= SPRITES (debuxo vectorial en alta resolución, gardado en caché) ================= */
  const SP = {};
  const mk = (k, w, h, fn) => SP[k] || (SP[k] = (() => { const R = 4, c = document.createElement('canvas'); c.width = w * R; c.height = h * R; const q = c.getContext('2d'); q.scale(R, R); q.lineJoin = q.lineCap = 'round'; fn(q, w, h); c.lw = w; c.lh = h; return c; })());
  const OL = '#1a120c';
  const rect = (q, x, y, w, h, f, s = OL, lw = .8) => { q.fillStyle = f; q.fillRect(x, y, w, h); if (s){ q.strokeStyle = s; q.lineWidth = lw; q.strokeRect(x, y, w, h); } };
  const poly = (q, pts, f, s = OL, lw = .8) => { q.beginPath(); pts.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); if (f){ q.fillStyle = f; q.fill(); } if (s){ q.strokeStyle = s; q.lineWidth = lw; q.stroke(); } };
  const elp = (q, x, y, rx, ry, f, s = OL, lw = .8) => { q.beginPath(); q.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (f){ q.fillStyle = f; q.fill(); } if (s){ q.strokeStyle = s; q.lineWidth = lw; q.stroke(); } };
  const lg = (q, x0, y0, x1, y1, stops) => { const gr = q.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  const brilloV = () => {};   /* é de día: as luces están apagadas */
  const VIDRO = q => lg(q, 0, 0, 0, 60, [[0, '#a8c8e0'], [.5, '#6a8aa8'], [1, '#4a6a88']]);
  const txt = (q, s, x, y, px, c, al = 'center', peso = 900) => { q.font = `${peso} ${px}px "Atkinson Hyperlegible", system-ui, sans-serif`; q.textAlign = al; q.textBaseline = 'middle'; q.fillStyle = c; q.fillText(s, x, y); };
  /* --- vexetación e casas --- */
  const EUCA = mk('euca', 40, 110, q => { q.strokeStyle = '#d8d0c0'; q.lineWidth = 3.4; q.beginPath(); q.moveTo(20, 110); q.bezierCurveTo(19, 80, 22, 50, 19, 18); q.stroke(); q.strokeStyle = 'rgba(90,80,60,.5)'; q.lineWidth = 1; q.beginPath(); q.moveTo(21, 108); q.lineTo(21, 60); q.stroke();
    q.strokeStyle = '#c8bca8'; q.lineWidth = 1.4; for (const [a, b, c, d] of [[20, 60, 8, 42], [20, 50, 32, 34], [19, 35, 10, 20], [20, 30, 30, 16]]){ q.beginPath(); q.moveTo(a, b); q.quadraticCurveTo((a + c) / 2, b - 4, c, d); q.stroke(); }
    for (const [x, y, rx, ry, c] of [[9, 40, 9, 8, '#2a4a3a'], [31, 33, 9, 8, '#24423a'], [12, 20, 10, 9, '#2e5242'], [28, 15, 10, 9, '#2a4a3e'], [20, 8, 9, 7, '#34584a'], [20, 26, 8, 7, '#2a4a3a']]) elp(q, x, y, rx, ry, c, 'rgba(10,20,14,.7)', .6);
    q.fillStyle = 'rgba(160,200,170,.18)'; for (let k = 0; k < 18; k++) q.fillRect(6 + (k * 7.3) % 28, 4 + (k * 5.9) % 40, 1.2, 2.4); });
  const PINO = mk('pino', 40, 90, q => { rect(q, 18, 50, 4, 40, '#4a3222'); for (let k = 0; k < 4; k++){ const y = 8 + k * 12, w = 10 + k * 5; poly(q, [[20, y - 6], [20 + w, y + 14], [20 - w, y + 14]], k % 2 ? '#1e3a2a' : '#22422e', 'rgba(8,16,10,.8)', .6); } });
  const CASA = (k, v) => { const c = mk('casa' + k, 70, 60, q => { const pedra = ['#8a8478', '#7a7468', '#958e80'][v % 3];
    rect(q, 4, 22, 62, 38, pedra); q.strokeStyle = 'rgba(40,36,30,.45)'; q.lineWidth = .6; for (let y = 26; y < 60; y += 5){ q.beginPath(); q.moveTo(4, y); q.lineTo(66, y); q.stroke(); for (let x = 4 + (y % 10 ? 4 : 9); x < 66; x += 10){ q.beginPath(); q.moveTo(x, y - 5); q.lineTo(x, y); q.stroke(); } }
    poly(q, [[0, 23], [35, 6], [70, 23]], '#8a3a2a'); q.strokeStyle = 'rgba(40,10,6,.5)'; q.lineWidth = .7; for (let x = 6; x < 66; x += 4){ q.beginPath(); q.moveTo(x, 23 - Math.max(0, 17 - Math.abs(x - 35) / 35 * 17) * 0); q.lineTo(35 + (x - 35) * .1, 8); q.stroke(); }
    const lu = VIDRO(q);
    for (const [x, y, on] of [[12, 30, v % 3 !== 1], [48, 30, true], [12, 44, false], [48, 44, v % 2 === 0]]){ rect(q, x, y, 10, 9, on ? lu : '#e8e0c8'); if (on){ q.fillStyle = 'rgba(255,255,255,.45)'; q.beginPath(); q.moveTo(x + 1, y + 7); q.lineTo(x + 6, y + 1); q.lineTo(x + 8, y + 1); q.lineTo(x + 3, y + 7); q.fill(); } if (on) brilloV(q, x + 5, y + 4.5, 12, 'rgba(255,210,120,.35)'); q.strokeStyle = '#e8e4dc'; q.lineWidth = .8; q.strokeRect(x, y, 10, 9); q.beginPath(); q.moveTo(x + 5, y); q.lineTo(x + 5, y + 9); q.stroke(); }
    rect(q, 30, 42, 10, 18, '#5a3a22'); elp(q, 38, 51, .8, .8, '#e8c060', null);
    if (v % 2 === 0){ rect(q, 44, 39, 18, 1.6, '#3a3a40'); for (let x = 45; x < 62; x += 2.2) rect(q, x, 34.5, .8, 4.5, '#3a3a40', null); }
    if (v % 3 === 2){ q.strokeStyle = '#ffeaa0'; q.lineWidth = .7; q.beginPath(); for (let x = 2; x <= 68; x += 1) q.lineTo(x, 23 + Math.sin(x * .6) * 1.2 + 1); q.stroke(); for (let x = 4; x < 68; x += 5) brilloV(q, x, 24, 2.4, x % 10 ? 'rgba(255,90,80,.9)' : 'rgba(255,230,120,.9)'); } }); c.casa = true; return c; };
  const HORREO = mk('horreo', 60, 46, q => { for (const x of [8, 26, 44]){ rect(q, x, 30, 6, 16, '#9a9488'); rect(q, x - 2, 28, 10, 3, '#a8a294'); }
    rect(q, 4, 12, 52, 16, '#8a8478'); q.strokeStyle = 'rgba(30,26,20,.6)'; q.lineWidth = .6; for (let x = 8; x < 56; x += 3){ q.beginPath(); q.moveTo(x, 14); q.lineTo(x, 26); q.stroke(); }
    poly(q, [[0, 13], [30, 2], [60, 13]], '#7a3a2a'); rect(q, 28, -4, 3, 7, '#a8a294', null); rect(q, 26, -2, 7, 2, '#a8a294', null); });
  const PARRA = mk('parra', 80, 34, q => { for (const x of [4, 40, 76]) rect(q, x - 2, 8, 4, 26, '#a8a294'); q.strokeStyle = '#6a6a70'; q.lineWidth = .5; for (const y of [8, 12]){ q.beginPath(); q.moveTo(2, y); q.lineTo(78, y); q.stroke(); }
    q.strokeStyle = '#5a3a24'; q.lineWidth = 1.2; for (let x = 10; x < 76; x += 9){ q.beginPath(); q.moveTo(x, 34); q.bezierCurveTo(x + 2, 24, x - 3, 16, x + 1, 9); q.stroke(); q.lineWidth = .6; q.beginPath(); q.moveTo(x + 1, 10); q.lineTo(x + 6, 8); q.moveTo(x + 1, 10); q.lineTo(x - 4, 8); q.stroke(); q.lineWidth = 1.2; } });
  const MURO = mk('muro', 80, 14, q => { rect(q, 0, 2, 80, 12, '#7a7468'); q.strokeStyle = 'rgba(30,26,20,.55)'; q.lineWidth = .6; for (let x = 0; x < 80; x += 8){ q.beginPath(); q.moveTo(x + (x % 16 ? 4 : 0), 2); q.lineTo(x + (x % 16 ? 4 : 0), 8); q.moveTo(x + (x % 16 ? 0 : 4), 8); q.lineTo(x + (x % 16 ? 0 : 4), 14); q.stroke(); } q.beginPath(); q.moveTo(0, 8); q.lineTo(80, 8); q.stroke(); elp(q, 20, 2, 6, 2, '#3a4a2a', null); });
  const FAROLA = mk('farola', 30, 90, q => { rect(q, 14, 14, 2.4, 76, '#3a3a42', null); q.strokeStyle = '#3a3a42'; q.lineWidth = 2; q.beginPath(); q.moveTo(15, 16); q.quadraticCurveTo(15, 6, 24, 8); q.stroke();
    brilloV(q, 24, 12, 16, 'rgba(255,220,150,.55)'); poly(q, [[20, 8], [28, 8], [26, 12], [22, 12]], '#e8e4d8', '#3a3a42', .6);
    /* motivo de luces de Nadal na farola */
    q.strokeStyle = '#bfe8ff'; q.lineWidth = 1; for (let a = 0; a < 6; a++){ q.beginPath(); q.moveTo(15, 40); q.lineTo(15 + Math.cos(a * Math.PI / 3) * 8, 40 + Math.sin(a * Math.PI / 3) * 8); q.stroke(); } brilloV(q, 15, 40, 12, 'rgba(170,220,255,.5)'); });
  const POSTE = mk('poste', 14, 80, q => { rect(q, 6, 6, 2.6, 74, '#5a4030', null); rect(q, 1, 8, 12, 1.6, '#4a3424', null); q.fillStyle = '#c8c8d0'; q.fillRect(1.6, 6.6, 1.4, 1.6); q.fillRect(11, 6.6, 1.4, 1.6); });
  const BIONDA = mk('bionda', 60, 12, q => { for (const x of [4, 30, 56]) rect(q, x - 1, 4, 2, 8, '#6a6a72', null); rect(q, 0, 3, 60, 4, lg(q, 0, 3, 0, 7, [[0, '#d8d8e0'], [1, '#7a7a84']]), '#3a3a42', .4); for (let x = 7; x < 60; x += 26) elp(q, x, 5, 1.2, 1.2, '#ff7a3a', null); });
  const BARANDA = mk('baranda', 60, 16, q => { rect(q, 0, 2, 60, 2.6, '#c8ccd4', '#3a3a42', .4); for (let x = 2; x < 60; x += 6) rect(q, x, 4, 1.4, 12, '#a8acb4', null); rect(q, 0, 13, 60, 3, '#8a8e96', null); });
  /* --- sinais --- */
  const sinal = (k, fn, h = 46) => mk(k, 24, h, (q, w) => { rect(q, 11, 18, 2.2, h - 18, '#8a8e96', '#3a3a42', .4); fn(q, w); });
  const LIM = v => sinal('lim' + v, q => { elp(q, 12, 10, 10, 10, '#ffffff', '#3a3a42', .5); elp(q, 12, 10, 8.4, 8.4, null, '#d8202a', 3); txt(q, String(v), 12, 10.5, v >= 100 ? 7 : 8.5, '#111'); });
  /* sinal de radar grande e ben visible: panel azul con bordo amarelo reflectante, cámara grande e «RADAR» */
  const SINAL_RADAR = mk('srad2', 40, 66, q => { rect(q, 18.6, 30, 2.8, 36, '#8a8e96', '#3a3a42', .4);
    rect(q, 0, 0, 40, 32, '#ffd23a', '#3a3a42', .6); rect(q, 2.4, 2.4, 35.2, 27.2, '#1e5ab8', '#ffffff', 1.2);
    rect(q, 9, 6, 18, 12, '#ffffff', null); rect(q, 26.5, 8, 5, 4, '#ffffff', null); elp(q, 18, 12, 4.6, 4.6, '#1e5ab8', null); elp(q, 18, 12, 2.4, 2.4, '#ffffff', null); elp(q, 17.2, 11.2, .8, .8, '#1e5ab8', null); rect(q, 12, 4.4, 5, 2, '#ffffff', null);
    txt(q, 'RADAR', 20, 24, 7.4, '#ffffff'); });
  const SINAL_XEO = sinal('sxeo', q => { poly(q, [[12, 0], [23, 19], [1, 19]], '#ffffff', '#d8202a', 2.4); q.strokeStyle = '#1a3a8a'; q.lineWidth = 1; for (let a = 0; a < 3; a++){ const c = Math.cos(a * Math.PI / 3), s = Math.sin(a * Math.PI / 3); q.beginPath(); q.moveTo(12 - c * 4.5, 12.5 - s * 4.5); q.lineTo(12 + c * 4.5, 12.5 + s * 4.5); q.stroke(); } });
  const RADAR = mk('radar', 20, 60, q => { rect(q, 7, 18, 6, 3, '#ffd23a', null); rect(q, 8.5, 20, 3, 40, '#8a8e96', '#3a3a42', .4); rect(q, 2, 4, 16, 18, lg(q, 2, 0, 18, 0, [[0, '#e8e8ec'], [1, '#9a9aa4']]), '#3a3a42', .6); rect(q, 4, 8, 12, 8, '#1a1a22', null); elp(q, 10, 12, 3, 3, '#3a4a6a', '#000', .4); elp(q, 9, 11, 1, 1, 'rgba(255,255,255,.7)', null); poly(q, [[1, 4], [19, 4], [17, 1], [3, 1]], '#c8c8d0', '#3a3a42', .4); });
  const RADAR_MOB = mk('radarmob', 60, 34, q => { rect(q, 2, 8, 44, 22, lg(q, 0, 8, 0, 30, [[0, '#ffffff'], [1, '#b8bcc4']]), '#3a3a42', .6); rect(q, 30, 10, 14, 8, '#2a3a4a', null); elp(q, 10, 30, 4, 4, '#1a1a1e', null); elp(q, 38, 30, 4, 4, '#1a1a1e', null);
    q.strokeStyle = '#3a3a42'; q.lineWidth = 1; q.beginPath(); q.moveTo(52, 34); q.lineTo(54, 18); q.lineTo(56, 34); q.moveTo(54, 18); q.lineTo(54, 34); q.stroke(); rect(q, 50, 12, 8, 6, '#2a2a32', null); elp(q, 54, 15, 1.6, 1.6, '#6a8ab8', null); });
  const PANEL_POBO = nome => mk('pobo' + nome, 60, 40, q => { rect(q, 14, 18, 2, 22, '#8a8e96', null); rect(q, 44, 18, 2, 22, '#8a8e96', null); rect(q, 1, 0, 58, 20, '#ffffff', '#3a3a42', .5); q.strokeStyle = '#d8202a'; q.lineWidth = 2; q.strokeRect(3, 2, 54, 16); txt(q, nome, 30, 10.5, nome.length > 12 ? 5 : 7, '#111'); });
  /* pórtico do GPS: os dous destinos con frechas, en azul de autovía ou branco de estrada */
  const PORTICO = (k, esq, der, azul) => mk('port' + k, 120, 70, q => { rect(q, 4, 10, 3, 60, '#8a8e96', '#3a3a42', .4); rect(q, 113, 10, 3, 60, '#8a8e96', '#3a3a42', .4); rect(q, 4, 22, 112, 2.4, '#7a7e86', null);
    const f = azul ? '#1e5ab8' : '#ffffff', t = azul ? '#ffffff' : '#111';
    for (const [x, nome, s] of [[8, esq, -1], [62, der, 1]]){ rect(q, x, 0, 50, 22, f, azul ? '#ffffff' : '#3a3a42', .8); txt(q, nome, x + 25 + s * 4, 11, nome.length > 13 ? 4.2 : 5.2, t);
      q.strokeStyle = t; q.lineWidth = 1.6; const ax = s < 0 ? x + 6 : x + 44; q.beginPath(); q.moveTo(ax, 15); q.lineTo(ax, 7); q.lineTo(ax - s * 4, 7); q.stroke(); poly(q, [[ax - s * 4, 4.6], [ax - s * 7, 7], [ax - s * 4, 9.4]], t, null); } });
  const ARCO = mk('arco', 140, 80, q => { for (const x of [4, 136]) rect(q, x - 1.5, 14, 3, 66, '#3a3a42', null);
    for (let r = 0; r < 3; r++){ q.strokeStyle = ['#ffe08a', '#ff8a7a', '#a8d8ff'][r]; q.lineWidth = 1; q.beginPath(); for (let x = 4; x <= 136; x += 2) q.lineTo(x, 14 + r * 5 + Math.sin((x - 4) / 132 * Math.PI) * -10); q.stroke(); }
    for (let x = 8; x < 134; x += 6){ const y = 14 + Math.sin((x - 4) / 132 * Math.PI) * -10; elp(q, x, y + 5, 1, 1, ['#f2c14e', '#e05a4a', '#7ab0e0'][(x / 6 | 0) % 3], null); brilloV(q, x, y + 5, 3.4, ['rgba(255,230,140,.95)', 'rgba(255,140,120,.95)', 'rgba(170,220,255,.95)'][(x / 6 | 0) % 3]); }
    q.strokeStyle = '#fff6c0'; q.lineWidth = 1.4; for (let a = 0; a < 5; a++){ const r1 = 9, r2 = 4; q.beginPath(); q.moveTo(70 + Math.cos(a * 1.257 - 1.57) * r1, 4 + 2 + Math.sin(a * 1.257 - 1.57) * r1); q.lineTo(70 + Math.cos(a * 1.257 - .94) * r2, 6 + Math.sin(a * 1.257 - .94) * r2); q.stroke(); } brilloV(q, 70, 6, 12, 'rgba(255,240,170,.6)'); });
  /* Confitería Montse (Avenida de Galicia, 43, Cambados), segundo o Street View: casa de esquina de cantería de granito,
     piso de arriba enlucido en branco con balcón de ferro, toldos brancos co logotipo redondo «Montse», porta de vidro e plantas en macetas */
  const FROITARIA = mk('confi', 84, 72, q => {
    const gra = lg(q, 0, 0, 0, 72, [[0, '#cdb48c'], [1, '#a88a62']]);
    /* piso de arriba: enlucido branco con esquinais de granito, fiestra e balcón */
    rect(q, 4, 2, 76, 30, '#f2efe8'); rect(q, 4, 2, 6, 30, gra, null); rect(q, 74, 2, 6, 30, gra, null);
    for (let y = 2; y < 32; y += 5) for (const x of [4, 74]) rect(q, x + ((y / 5 | 0) % 2 ? 0 : 1), y, 5, 4.4, null, 'rgba(90,64,38,.45)', .3);
    rect(q, 2, 0, 80, 3, '#b89a70', 'rgba(70,50,30,.5)', .4);                       /* cornixa */
    rect(q, 20, 8, 14, 16, VIDRO(q), '#6a5a48', .6); rect(q, 26.6, 8, .8, 16, '#e8e4dc', null); rect(q, 18, 7, 18, 2, '#d8ccb4', null);
    rect(q, 46, 8, 14, 18, VIDRO(q), '#6a5a48', .6); rect(q, 52.6, 8, .8, 18, '#e8e4dc', null); rect(q, 44, 7, 18, 2, '#d8ccb4', null);
    rect(q, 40, 26, 26, 2.4, '#c8b088', 'rgba(70,50,30,.5)', .4);                   /* lousa do balcón */
    for (let x = 41; x < 66; x += 2) rect(q, x, 20, .6, 6, '#2a2a2e', null); rect(q, 40, 19.4, 26, .9, '#2a2a2e', null);
    rect(q, 41, 21, 6, 1, '#7a4a2a', null); elp(q, 44, 19, 3, 2.4, '#4f7a3a', null); elp(q, 62, 19.6, 2.4, 2, '#5e8a44', null);   /* macetas no balcón */
    /* baixo: cantería de granito en fiadas */
    rect(q, 4, 32, 76, 40, gra, null);
    for (let y = 32, k = 0; y < 72; y += 5, k++) for (let x = 4 - (k % 2) * 6; x < 80; x += 12) rect(q, Math.max(4, x), y, Math.min(11.6, 80 - Math.max(4, x)), 4.6, null, 'rgba(90,64,38,.4)', .3);
    /* escaparate con tartas e porta de vidro */
    rect(q, 10, 44, 26, 22, VIDRO(q), '#3a3a3e', .8); rect(q, 12, 58, 22, 2, '#e8e0d0', null);
    for (const [x, c] of [[16, '#f2d4a0'], [23, '#e8c890'], [30, '#d8a86a']]){ rect(q, x - 3, 54, 6, 4, c, 'rgba(90,50,20,.4)', .3); elp(q, x, 54, 3, 1, '#f8ecd4', null); }
    rect(q, 47, 42, 18, 30, VIDRO(q), '#3a3a3e', .8); rect(q, 55.6, 42, .8, 30, '#3a3a3e', null); rect(q, 53, 56, 1, 4, '#c8c8c8', null); rect(q, 58, 56, 1, 4, '#c8c8c8', null);
    rect(q, 48, 62, 16, 1, 'rgba(255,255,255,.35)', null);
    /* toldos brancos, curvados, co logotipo redondo «Montse» */
    const toldo = (x, w, logo) => { poly(q, [[x, 35], [x + w, 35], [x + w + 2, 43], [x - 2, 43]], lg(q, 0, 35, 0, 43, [[0, '#ffffff'], [1, '#dcd8d0']]), 'rgba(0,0,0,.28)', .4);
      q.strokeStyle = 'rgba(0,0,0,.12)'; q.lineWidth = .3; for (let k = 2; k < w; k += 3){ q.beginPath(); q.moveTo(x + k, 35); q.lineTo(x + k + (k / w - .5) * 3, 43); q.stroke(); }
      if (logo){ elp(q, x + w / 2, 39.4, 4.4, 3.2, '#ffffff', '#8a8478', .5); txt(q, 'Montse', x + w / 2, 39.6, 2.6, '#6a6458', 'center', 700); } };
    toldo(9, 28, true); toldo(46, 20, true);
    /* plantas en macetas a carón da porta */
    for (const x of [42, 70]){ poly(q, [[x - 3, 66], [x + 3, 66], [x + 2.4, 72], [x - 2.4, 72]], '#4a4440', null); for (let k = 0; k < 6; k++){ const a = -Math.PI / 2 + (k - 2.5) * .42; poly(q, [[x, 66], [x + Math.cos(a) * 7, 66 + Math.sin(a) * 9], [x + Math.cos(a + .2) * 3, 66 + Math.sin(a + .2) * 4]], k % 2 ? '#4f8a3a' : '#3e7030', null); } }
    rect(q, 4, 70, 76, 2, '#8a7a64', null);
  });
  const ESTACION = mk('estac', 120, 60, q => { rect(q, 0, 16, 120, 44, '#c8c4bc'); rect(q, 0, 12, 120, 6, '#7a7e86', null); for (let x = 6; x < 120; x += 16){ rect(q, x, 26, 12, 22, VIDRO(q), '#5a5a62', .6); brilloV(q, x + 6, 37, 14, 'rgba(255,220,150,.25)'); }
    rect(q, 20, 2, 80, 10, '#1e5ab8', '#ffffff', .8); txt(q, 'ESTACIÓN DE AUTOBUSES', 60, 7.2, 5, '#ffffff'); });
  const TRIVI = mk('trivi', 110, 100, q => { rect(q, 0, 10, 110, 90, '#e8dcc8'); poly(q, [[-4, 12], [114, 12], [106, 2], [4, 2]], '#8a3a2a');
    for (const y of [20, 46]) for (const x of [10, 44, 78]){ rect(q, x, y, 20, 18, VIDRO(q), '#ffffff', 1.2); brilloV(q, x + 10, y + 9, 20, 'rgba(255,210,130,.35)'); q.strokeStyle = '#ffffff'; q.lineWidth = .8; q.beginPath(); q.moveTo(x + 10, y); q.lineTo(x + 10, y + 18); q.stroke(); }
    rect(q, 6, 66, 98, 2, '#3a3a42', null); for (let x = 8; x < 104; x += 3) rect(q, x, 64, .8, 4, '#3a3a42', null);
    /* baixo, segundo o Street View: cantería de granito clara, longo rótulo azul con «TRIVI», portal de madeira e vidro e fiestras con reixas */
    rect(q, 0, 68, 110, 32, '#cfcbc2', null); for (let y = 78, r = 0; y < 100; y += 5, r++) for (let x = (r % 2) * 7; x < 110; x += 14) rect(q, x, y, 13.4, 4.6, null, 'rgba(90,86,78,.4)', .3);
    rect(q, 2, 68, 106, 10, '#1e6ac8', '#123a7a', .8); rect(q, 2, 68, 106, 2, '#5a9ae8', null); txt(q, 'TRIVI', 30, 73.4, 7, '#ffd84a'); txt(q, 'TRIVI', 80, 73.4, 7, '#ffffff');
    rect(q, 40, 79, 16, 21, '#7a4a2a', '#2a1a0c', .8); rect(q, 42, 81, 5, 17, VIDRO(q), null); rect(q, 49, 81, 5, 17, VIDRO(q), null);
    for (const x of [6, 68]){ rect(q, x, 81, 30, 15, VIDRO(q), '#8a8a8a', .6); for (let k = 2; k < 30; k += 3) rect(q, x + k, 81, .6, 15, '#d8d8d8', null); }
    rect(q, 64, 58, 44, 9, '#fbfaf4', '#1e4a9a', 1); txt(q, 'AVENIDA DE', 86, 61, 3.2, '#1e3a7a'); txt(q, 'VILARODRÍGUEZ', 86, 65, 3.1, '#1e3a7a');
    q.strokeStyle = '#ffeaa0'; q.lineWidth = .7; q.beginPath(); for (let x = 0; x <= 110; x += 1) q.lineTo(x, 12 + Math.sin(x * .5) * 1.4 + 1.4); q.stroke(); for (let x = 3; x < 110; x += 5) brilloV(q, x, 13.4, 2.6, ['rgba(255,90,80,.9)', 'rgba(255,230,120,.9)', 'rgba(120,200,255,.9)'][(x / 5 | 0) % 3]); });
  /* --- vehículos vistos por detrás (e de fronte os que veñen) --- */
  const COCHE = (k, cor) => mk('coche' + k, 40, 26, q => { const c = cor;
    poly(q, [[6, 10], [10, 2], [30, 2], [34, 10]], lg(q, 0, 2, 0, 10, [[0, '#2a3a4a'], [1, '#5a6a7a']])); rect(q, 2, 10, 36, 11, lg(q, 0, 10, 0, 21, [[0, c], [1, '#000000aa']]));
    q.fillStyle = 'rgba(255,255,255,.18)'; q.fillRect(3, 11, 34, 1.2); rect(q, 14, 14, 12, 4, '#e8e8ec', '#3a3a42', .4); txt(q, 'PO', 20, 16.2, 2.6, '#1a1a22');
    for (const x of [3, 31]){ rect(q, x, 12, 6, 3, '#d8202a', null); brilloV(q, x + 3, 13.5, 6, 'rgba(255,40,30,.7)'); } rect(q, 4, 21, 7, 5, '#141418', null); rect(q, 29, 21, 7, 5, '#141418', null); });
  const COCHES = ['#b8202a', '#2a5ab8', '#e8e8ec', '#3a8a4a', '#d8b040', '#6a6a74'].map((c, i) => COCHE(i, c));
  const FRONTE_C = (k, cor) => mk('fronte' + k, 40, 26, q => { rect(q, 2, 9, 36, 12, lg(q, 0, 9, 0, 21, [[0, cor], [1, '#00000088']]), OL, .6); poly(q, [[6, 9], [10, 1], [30, 1], [34, 9]], lg(q, 0, 1, 0, 9, [[0, '#cfe0f0'], [1, '#5a7a98']]), OL, .6);
    q.fillStyle = 'rgba(255,255,255,.5)'; q.beginPath(); q.moveTo(12, 8); q.lineTo(17, 2); q.lineTo(20, 2); q.lineTo(15, 8); q.fill(); for (const x of [7, 33]) elp(q, x, 13, 3.4, 2, '#f4f4ea', OL, .4); rect(q, 14, 15, 12, 4, '#2a2a30', null); rect(q, 15, 18.5, 10, 2, '#e8e8ec', null);
    rect(q, 4, 21, 7, 5, '#141418', null); rect(q, 29, 21, 7, 5, '#141418', null); });
  const FRONTES = ['#c8302a', '#e8e8ec', '#2a5ab8', '#6a6a74', '#3a7a4a'].map((c, i) => FRONTE_C(i, c)); const FRONTE = FRONTES[0];
  const CAMION = mk('camion', 50, 46, q => { rect(q, 2, 2, 46, 36, lg(q, 0, 0, 50, 0, [[0, '#e8e4d8'], [1, '#a8a498']]), '#3a3a42', .6); txt(q, 'REPARTOS', 25, 14, 6, '#c8302a'); txt(q, 'O SALNÉS', 25, 22, 4, '#3a3a42');
    for (const x of [4, 40]){ rect(q, x, 34, 6, 3, '#d8202a', null); brilloV(q, x + 3, 35.5, 7, 'rgba(255,40,30,.7)'); } rect(q, 4, 38, 10, 8, '#141418', null); rect(q, 36, 38, 10, 8, '#141418', null); });
  const FURGO = mk('furgo', 44, 38, q => { rect(q, 2, 4, 40, 28, lg(q, 0, 0, 44, 0, [[0, '#b8bcc4'], [1, '#7a7e86']]), '#2a2a32', .6); rect(q, 6, 8, 14, 9, '#2a3a4a', null); rect(q, 24, 8, 14, 9, '#2a3a4a', null);
    rect(q, 6, 0, 32, 2, '#5a5a62', null); for (const x of [8, 18, 28]) rect(q, x, 0, 1.4, 4, '#5a5a62', null);   /* escada no tellado */
    for (const x of [3, 36]){ rect(q, x, 22, 5, 4, '#d8202a', null); brilloV(q, x + 2.5, 24, 7, 'rgba(255,40,30,.7)'); } rect(q, 16, 24, 12, 4, '#e8e8ec', '#3a3a42', .4); rect(q, 4, 32, 8, 6, '#141418', null); rect(q, 32, 32, 8, 6, '#141418', null); });
  const ALFCOCHE = mk('alf', 42, 30, q => { poly(q, [[5, 12], [8, 3], [34, 3], [37, 12]], lg(q, 0, 3, 0, 12, [[0, '#cfe0f0'], [1, '#5a7a98']]), OL, .6); rect(q, 8, 1, 26, 2, '#3a3a42', null);
    rect(q, 2, 12, 38, 12, lg(q, 0, 12, 0, 24, [[0, '#8aa8c8'], [1, '#4a6a88']]), OL, .6); q.fillStyle = 'rgba(255,255,255,.3)'; q.fillRect(3, 13, 36, 1.2);
    rect(q, 15, 16, 12, 4, '#e8e8ec', '#3a3a42', .4); txt(q, 'PO', 21, 18.2, 2.6, '#1a1a22'); poly(q, [[26, 6], [31, 6], [31, 10], [26, 10]], '#ffd23a', '#8a6a10', .3); txt(q, 'B', 28.5, 8.2, 3, '#c8302a');
    for (const x of [3, 33]) rect(q, x, 14, 6, 3, '#a8202a', null); rect(q, 4, 24, 7, 5, '#141418', null); rect(q, 31, 24, 7, 5, '#141418', null); });

  /* ================= A ESTRADA ================= */
  const segs = [];
  const addSeg = (curva, y, tramo) => { const n = segs.length, y0 = n ? segs[n - 1].p2.y : 0;
    segs.push({i: n, p1: {x: 0, y: y0, z: n * SEG, cx: 0, cy: 0, cz: 0, sx: 0, sy: 0, sw: 0, sc: 0}, p2: {x: 0, y, z: (n + 1) * SEG, cx: 0, cy: 0, cz: 0, sx: 0, sy: 0, sw: 0, sc: 0}, curva, tramo, spr: [], escuro: Math.floor(n / 3) % 2, clip: 0}); };
  const easeIO = (a, b, p) => a + (b - a) * ((-Math.cos(p * Math.PI) / 2) + .5);
  let yAct = 0;
  for (const T of TRAMOS){ T.ini = segs.length;
    for (const [n, c] of T.curva){ const ent = Math.min(25, n / 4 | 0), lev = ent, hold = n - ent - lev, prev = segs.length ? segs[segs.length - 1].curva : 0, amp = T.amb === 'autovia' ? 500 : T.amb === 'ponte' ? 0 : 900;
      for (let k = 0; k < n; k++){ const cur = k < ent ? easeIO(prev, c, k / ent) : k < ent + hold ? c : easeIO(c, 0, (k - ent - hold) / lev); const m = segs.length; yAct += (Math.sin(m * .012) * amp + Math.sin(m * .029) * amp * .4 - yAct) * .08; addSeg(cur, yAct, T); } }
    T.fin = segs.length; }
  const TRIVI_I = segs.length - 40; for (let k = 0; k < DRAW + 10; k++) addSeg(0, yAct, TRAMOS[TRAMOS.length - 1]);
  const LONX = segs.length * SEG, META = TRIVI_I * SEG;
  const segDe = z => segs[Math.floor(z / SEG) % segs.length];
  /* decorado á beira da estrada segundo o ambiente */
  const pon = (i, sp, off, w, extra) => { if (!segs[i]) return; if (!(extra && extra.span)){ const m = 1.14 + w / (2 * ROADW); if (Math.abs(off) < m) off = Math.sign(off || 1) * m; } segs[i].spr.push(Object.assign({sp, off, w}, extra || {})); };
  for (const T of TRAMOS) for (let i = T.ini; i < T.fin; i++){ const r = Math.sin(i * 12.9898) * 43758.5453 % 1, a = Math.abs(r), b = Math.abs(Math.sin(i * 78.233) * 9631.7 % 1);
    switch (T.amb){
      case 'cidade': case 'vila':
        if (i % 9 === 0){ pon(i, CASA(i % 5, i), -1.7 - b * .4, 2600); pon(i + 4, CASA((i + 2) % 5, i + 1), 1.7 + a * .4, 2600); }
        if (i % 12 === 6){ pon(i, FAROLA, -1.15, 700); pon(i, FAROLA, 1.15, 700); }
        if (i % 60 === 30) pon(i, ARCO, 0, 2 * ROADW * 1.15, {span: 1});
        break;
      case 'ponte': if (i % 16 === 8){ pon(i, FAROLA, -1.25, 700); pon(i, FAROLA, 1.25, 700); } break;
      case 'aldea':
        if (i % 14 === 0) pon(i, CASA(i % 5 + 5, i), (a > .5 ? 1 : -1) * (1.8 + b * .6), 2600);
        if (i % 14 === 7) pon(i, a > .6 ? HORREO : MURO, (b > .5 ? 1 : -1) * (1.6 + a * .5), a > .6 ? 2000 : 2000);
        if (i % 7 === 3) pon(i, a > .5 ? EUCA : PINO, (b > .5 ? -1 : 1) * (2.2 + a), 1300);
        if (i % 10 === 5) pon(i, POSTE, 1.3, 400);
        break;
      case 'autovia':
        if (i % 4 === 2) pon(i, a > .4 ? EUCA : PINO, (b > .5 ? -1 : 1) * (1.6 + a * 2.2), 1400 + b * 400);
        if (i % 9 === 4) pon(i, b > .5 ? EUCA : PINO, (a > .5 ? -1 : 1) * (2.8 + b * 2), 1500);
        break;
      case 'vinas':
        if (i % 6 === 0) pon(i, PARRA, (a > .5 ? -1 : 1) * (1.7 + b * .8), 2600);
        if (i % 18 === 9) pon(i, CASA(i % 5 + 10, i), (b > .5 ? 1 : -1) * (2.2 + a * .5), 2600);
        if (i % 13 === 4) pon(i, MURO, (a > .5 ? 1 : -1) * 1.4, 2000);
        if (i % 11 === 2) pon(i, EUCA, (b > .5 ? -1 : 1) * (3 + a), 1400);
        if (i % 10 === 5) pon(i, POSTE, -1.3, 400);
        break; } }
  /* carteis de entrada nos pobos e límites */
  for (const T of TRAMOS){ pon(T.ini + 6, PANEL_POBO(T.nome), 1.35, 1500); pon(T.ini + 9, LIM(T.lim), 1.25, 520); }
  pon(4, ESTACION, -2.2, 4200);
  pon(TRIVI_I + 14, TRIVI, 1.55, 3600);

  /* ---------- eventos ao longo do camiño ---------- */
  const zDe = (tramo, f) => { const T = TRAMOS.find(t => t.id === tramo); return (T.ini + (T.fin - T.ini) * f) * SEG; };
  const RADARES = [['pontevedra', .62], ['autovia', .18], ['autovia', .62], ['meis', .55], ['cambados', .5]].map(([t, f]) => { const T = TRAMOS.find(x => x.id === t); return {z: zDe(t, f), lim: T.lim, avisado: false, feito: false}; });
  if (N.mobiles){ const extra = [['autovia', .86], ['meis', .22]].slice(0, N.mobiles); for (const [t, f] of extra){ const T = TRAMOS.find(x => x.id === t); RADARES.push({z: zDe(t, f), lim: T.lim, avisado: false, feito: false, mobil: true}); } RADARES.sort((a, b) => a.z - b.z); }
  for (const R of RADARES){ const i = Math.floor(R.z / SEG); if (R.mobil) pon(i, RADAR_MOB, 1.5, 1500); else { pon(i, RADAR, 1.25, 760); R.zs = R.z - R.lim / KMH * 2.6; pon(Math.floor(R.zs / SEG), SINAL_RADAR, 1.3, 980); pon(Math.floor(R.zs / SEG) - 14, SINAL_RADAR, 1.3, 980); if (!segs[Math.floor(R.zs / SEG)].tramo.dobre) pon(Math.floor(R.zs / SEG), SINAL_RADAR, -1.3, 980); } }
  const CRUCES = [{z: zDe('poio', .92), esq: 'COMBARRO', der: 'AUTOVÍA SALNÉS', ok: 1, azul: false},
    {z: zDe('autovia', .97), esq: 'SANXENXO', der: 'CAMBADOS · MEIS', ok: 1, azul: true},
    {z: zDe('meis', .95), esq: 'CAMBADOS CENTRO', der: 'VILANOVA', ok: -1, azul: false}];
  CRUCES.forEach((C, k) => { if (Math.random() < .5 && k !== 1){ [C.esq, C.der] = [C.der, C.esq]; C.ok = -C.ok; } pon(Math.floor(C.z / SEG) - 2, PORTICO(k, C.esq, C.der, C.azul), 0, 2 * ROADW * 1.25, {span: 1}); C.elixe = 0; C.feito = false; });
  const XEO = {z: zDe('autovia', .42), feito: false, avisado: false, on: false}; pon(Math.floor((XEO.z - 9000) / SEG), SINAL_XEO, 1.25, 560); pon(Math.floor((XEO.z - 9000) / SEG) + 1, SINAL_XEO, -1.25, 560);
  /* Alfonso: se Adrián non avisa e non o deixan pasar, desiste un anaco… e volve aparecer máis adiante (ata tres veces) */
  const ALFZ = [zDe('autovia', .76), zDe('meis', .55), zDe('cambados', .12)];
  const ALF = {z: ALFZ[0], n: 0, on: false, t: 0, avisado: false, feito: false};
  const FROIT = {z: zDe('cambados', .32), pedido: false, feito: false}; pon(Math.floor((FROIT.z + 2200) / SEG), FROITARIA, 1.6, 2600);
  /* WhatsApps da familia: [quen, onde, texto, botóns, efecto] */
  const WAS = [
    {id: 'iris', nome: 'Iris', z: zDe('pontevedra', .3), txt: '🎤 Audio de Iris (3:42)', r: ['Escoitar', 'Despois'], fx: [() => { S.ocupado = 4.5; S.pts += 40; di('adrian', 'Agarda, que é un audio de Iris...', 2.5); NP.espera(() => !S.fin && di('iris', '...e Alfonso xa me dixo que chega tarde, como sempre! Bicos!', 2.8), 4200); }, () => di('adrian', 'Despois escóitoo, que agora vou de copiloto.', 2.2)]},
    {id: 'aurea', nome: 'Áurea', z: zDe('ponte', .5), txt: 'Pasade pola Confitería Montse a recoller a tarta de almendra! Xa está encargada.', r: ['Paramos', 'Non dá tempo'], fx: [() => { FROIT.pedido = true; di('veronica', 'Vale, paramos na Montse, na Avenida de Galicia.', 2.4); }, () => di('adrian', 'Non dá tempo, Áurea! Sentímolo!', 2.2)]},
    {id: 'sofia', nome: 'Sofía', z: zDe('meis', .7), txt: 'Canto vos falta? Teño moita fame!', r: ['Xa case estamos', 'Come un polvorón'], fx: [() => { S.pts += 20; }, () => { S.pts += 20; di('adrian', 'Sofía di que xa non quedan polvoróns... que os comeu Leo!', 2.6); }]},
  ];


  /* ================= ESTADO ================= */
  const S = {fase: 'modo', t: 0, z: 0, v: 0, x: .5, xT: .5, nerv: 15, pts: 0, multas: 0, hora: HORA0, pen: 0, dosX: false,
    radio: -1, fav: rnd(4), odia: 0, polv: 3, bromaT: 0, ocupado: 0, manda: 0, aviso: 0, fala: null, flash: 0, treme: 0, banner: null, recalc: 0, parado: 0, fin: false, limons: false,
    erroVisto: false, contaT: 0, skyX: 0, pitch: 0, lanzaT: 0, avisos: 0};
  do S.odia = rnd(4); while (S.odia === S.fav);
  const cars = [];
  const lim = () => segDe(S.z + CAMH * DEPTH).tramo.lim;
  const dobre = () => !!segDe(S.z).tramo.dobre;
  function di(quen, txt, dur = 2.6){ NP.son && NP.son.fala(); S.fala = {quen, txt, t: dur}; }
  const fmtH = m => `${Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, '0')}`;

  /* ---------- tráfico ---------- */
  function poboa(){
    const T = segDe(S.z).tramo, dens = (T.amb === 'autovia' ? .5 : T.amb === 'cidade' || T.amb === 'vila' ? .6 : .35) * N.trafico;
    if (cars.length < 9 && Math.random() < dens * .02 * 60 / 60){
      const z = S.z + 22000 + Math.random() * 9000; if (z > META - 4000) return;
      const Tz = segDe(z).tramo, limz = Tz.lim / KMH;
      const novo = Tz.dobre ? (() => { const x = Math.random() < .7 ? .5 : -.5; return {z, x, v: limz * (x > 0 ? .7 + Math.random() * .2 : 1 + Math.random() * .15), sp: Math.random() < .15 ? CAMION : ch(COCHES)}; })()
        : Math.random() < .55 ? {z, x: -.5, v: -limz * (.8 + Math.random() * .3), sp: ch(FRONTES)} : {z, x: .5, v: limz * (.75 + Math.random() * .2), sp: Math.random() < .08 ? CAMION : ch(COCHES)};
      if (cars.some(c => Math.abs(c.x - novo.x) < .4 && Math.abs(c.z - novo.z) < 2600)) return;
      novo.vd = novo.v; novo.w = 0; cars.push(novo);
    }
  }

  /* ¿hai oco abondo no carril contrario para adiantar este coche? (tempo de adiantamento con marxe, segundo a velocidade dos que veñen) */
  function ocoFronte(c, d, L){ const vA = L * 1.25, tReq = (d + 1100) / Math.max(400, vA - c.v) + 1.4;
    return !cars.some(o => o.v < 0 && o.z > S.z - 300 && o.z - S.z < (vA + Math.abs(o.v)) * tReq); }
  /* ---------- física: cada vehículo segue ao de diante no seu carril (tamén ao noso coche) e nunca o atravesa ---------- */
  function fisica(dt, L){
    for (const c of cars){
      if (c.vd === undefined) c.vd = c.v;
      if (c.furgo || c.vd < 0){ c.frea = false; c.z += c.v * dt; continue; }
      let gap = Infinity, ah = null;
      for (const o of cars){ if (o === c || (o.vd !== undefined && o.vd < 0)) continue; const d = o.z - c.z; if (d > 0 && d < gap && Math.abs(o.x - c.x) < .45){ gap = d; ah = o; } }
      const dp = S.z - c.z; if (dp > 0 && dp < gap && Math.abs(S.x - c.x) < .45){ gap = dp; ah = {z: S.z, v: S.v}; }
      let alvo = c.vd; if (ah && gap < 2800) alvo = Math.min(alvo, ah.v * (gap < 1000 ? .8 : 1));
      /* ao rematar a autovía, quen ía polo carril da esquerda volve ao da dereita (se hai oco) para non quedar no carril contrario */
      if (c.x < 0 && !segDe(c.z).tramo.dobre && !c.alf){ const oco = !cars.some(o => o !== c && o.vd > 0 && o.x > 0 && Math.abs(o.z - c.z) < 1400) && !(S.x > 0 && Math.abs(S.z - c.z) < 1400);
        if (oco) c.x = Math.min(.5, c.x + dt * 1.2); else alvo = Math.min(alvo, c.vd * .75); }
      /* se un vehículo queda case parado moito tempo (atascado detrás doutro), colle un desvío e sae da estrada */
      if (c.v < Math.max(80, Math.abs(c.vd) * .3) && S.parado <= 0) c.atasco = (c.atasco || 0) + dt; else c.atasco = 0;
      if (c.atasco > 3 && !c.alf && !c.sae){ c.sae = true; }
      if (c.sae){ c.x += dt * 1.4 * (c.x >= 0 ? 1 : -1); alvo = Math.max(alvo, c.vd * .4); }
      const v0 = c.v; c.v += Math.sign(alvo - c.v) * Math.min(Math.abs(alvo - c.v), (alvo < c.v ? 1.8 : .55) * Math.abs(c.vd) * dt);
      c.frea = c.v < v0 - .5 || (ah && gap < 1200);
      c.z += c.v * dt; if (ah && ah.z - c.z < 460) c.z = ah.z - 460;
      c.bote = (c.bote || Math.random() * 6) + dt * (6 + c.v / 900);
    }
  }
  /* ---------- accións de Adrián ---------- */
  function avisar(){
    if (S.fase !== 'xogo') return;
    if (S.ocupado > 0){ di('adrian', 'Agarda, que estou co audio!', 1.4); return; }
    bAv.classList.add('on'); NP.espera(() => bAv.classList.remove('on'), 160);
    const zc = S.z;
    /* radar á vista? */
    const R = RADARES.find(R => !R.feito && !R.avisado && R.z > zc && R.z - zc < (R.mobil ? S.v * 2.6 + 1500 : R.z - R.zs + S.v * 2.2) * N.xanela);
    const xeoOk = XEO.on && !XEO.avisado, alfOk = ALF.on && !ALF.avisado && ALF.t > .3 && !ALF.pasou;
    if (S.manda > 0){ di('veronica', 'Que si, que si... Manda quen conduce!', 1.8); S.avisos++; return; }
    if (R){ R.avisado = true; const bo = !R.mobil && zc < R.zs + 600; S.pts += bo ? 90 : 60; S.avisos++; S.aviso = 1.2;
      di('adrian', R.mobil ? 'Radar móbil á dereita!' : bo ? 'Radar! Radar! Que vén radar!' : 'Ollo, o radar!', 1.6); NP.espera(() => !S.fin && di('veronica', ch(['Vale, vale, xa freo.', 'Uf, grazas!', 'Visto!']), 1.6), 900); pop(bo ? '+90' : '+60', '#9affc0'); return; }
    if (xeoOk){ XEO.avisado = true; S.pts += 70; di('adrian', 'Ollo, a furgoneta de Guillermo esvara!', 1.8); pop('+70', '#9affc0'); return; }
    if (alfOk){ ALF.avisado = true; S.pts += 70; di('adrian', 'Vén alguén facendo ráfagas! Déixao pasar!', 1.8); pop('+70', '#9affc0'); return; }
    S.nerv += 9; S.pts = Math.max(0, S.pts - 10); di('veronica', ch(['Onde?! Non me asustes!', 'Adrián! Non hai nada!', 'Ai, que susto me deches!']), 1.8);
  }
  function calma(k){
    if (S.fase !== 'xogo') return;
    if (k === 'radio'){ S.radio = (S.radio + 1) % RADIOS.length; const r = S.radio;
      if (r === S.fav){ di('veronica', ch(['Uh, esta encántame!', 'Esa, esa! Sube!', 'Ai, que boa!']), 2); S.nerv -= 10; }
      else if (r === S.odia){ di('veronica', ch(['Quita iso, por favor!', 'No meu coche, a miña música!', 'Iso non, Adrián!']), 2); S.nerv += 6; }
      else di('veronica', ch(['Bueno...', 'Pse...', 'Vale.']), 1.4);
      return; }
    if (k === 'polvoron'){ if (S.polv <= 0){ di('adrian', 'Xa non quedan polvoróns!', 1.6); return; }
      if (S.nerv < 20){ di('veronica', 'Agora non, que me mancho!', 1.6); return; }
      S.polv--; S.nerv -= 26; di('veronica', 'Mmm... grazas, Adrián.', 1.8); cont.querySelector('[data-c="polvoron"] i').textContent = S.polv; return; }
    if (k === 'broma'){ if (S.bromaT > 0){ di('veronica', 'Outra? Agarda un pouco...', 1.4); return; } S.bromaT = 10; di('adrian', ch(BROMAS), 2.8);
      NP.espera(() => { if (S.fin) return; if (Math.random() < .62){ S.nerv -= 18; di('veronica', ch(['Hahaha! Que parvo!', 'Jajaja, ai, para!', 'Hahaha, boa esa!']), 1.8); } else { S.nerv += 6; di('veronica', ch(['Adrián, non estou para bromas.', 'Moi malo...', 'Ufff...']), 1.8); } }, 2600); }
  }
  function elixe(d){
    if (S.fase !== 'xogo') return; const C = CRUCES.find(C => !C.feito && C.z - S.z < S.v * 7 + 3000 && C.z > S.z); if (!C) return;
    C.elixe = d; di('adrian', d < 0 ? 'Á esquerda!' : 'Á dereita!', 1.2); gpsEl.querySelectorAll('button').forEach(b => b.classList.toggle('sel', +b.dataset.g === d));
  }
  let waAct = null;
  function abreWA(w){ waAct = w; w.t = 8; waEl.hidden = false; waEl.querySelector('b').textContent = w.nome; waEl.querySelector('p').textContent = w.txt;
    const bs = waEl.querySelectorAll('.wa-bt button'); bs.forEach((b, i) => b.textContent = w.r[i]);
    const fc = waEl.querySelector('canvas').getContext('2d'); fc.clearRect(0, 0, 60, 50); fc.imageSmoothingEnabled = false; fc.drawImage(NPR.cara(w.id, null, 0), 0, 0, 60, 50); }
  function respondeWA(i){ if (!waAct) return; const w = waAct; waAct = null; waEl.hidden = true; w.fx[i](); hud(); }
  const pops = [];
  const pop = (t, c) => { NP.son && NP.son.aviso(c === 'mal' ? 'mal' : 'ben'); pops.push({t, c, k: 1.2}); };

  /* ---------- entrada ---------- */
  bAv.addEventListener('pointerdown', e => { e.preventDefault(); avisar(); });
  bAv.addEventListener('contextmenu', e => e.preventDefault());
  cont.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => calma(b.dataset.c)));
  cont.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => elixe(+b.dataset.g)));
  cont.querySelectorAll('[data-r]').forEach(b => b.addEventListener('click', () => respondeWA(+b.dataset.r)));
  modoEl.querySelectorAll('button').forEach(b => b.addEventListener('click', () => comeza(b.dataset.m === '2')));
  const inp = {dx: 0, dy: 0, kx: 0, ky: 0};
  const dpad = cont.querySelector('.dpad');
  const dir = e => { const r = dpad.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
    if (Math.hypot(dx, dy) < .12){ inp.dx = inp.dy = 0; } else { const s = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)); inp.dx = Math.round(Math.cos(s * Math.PI / 4)); inp.dy = Math.round(Math.sin(s * Math.PI / 4)); }
    dpad.className = 'dpad v10' + (inp.dy < 0 ? ' u' : '') + (inp.dy > 0 ? ' d' : '') + (inp.dx < 0 ? ' l' : '') + (inp.dx > 0 ? ' r' : ''); };
  let dpId = null;
  dpad.addEventListener('pointerdown', e => { e.preventDefault(); dpId = e.pointerId; try { dpad.setPointerCapture(e.pointerId); } catch (_){} dir(e); });
  dpad.addEventListener('pointermove', e => { if (e.pointerId === dpId) dir(e); });
  const solta = e => { if (e.pointerId !== dpId) return; dpId = null; inp.dx = inp.dy = 0; dpad.className = 'dpad v10'; };
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) dpad.addEventListener(ev, solta);
  const KEYS = {}, tecla = (e, on) => { const k = e.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(k)){ KEYS[k] = on; e.preventDefault(); }
    if (on && !e.repeat){
      if (k === 'z' || k === 'enter'){ avisar(); e.preventDefault(); }   /* mandos unificados: azul = Z / Intro */
      if (k === 'r') calma('radio'); if (k === 'p') calma('polvoron'); if (k === 'b') calma('broma');
      if (k === '1' || k === 'q') waAct ? respondeWA(0) : 0; if (k === '2' || k === 'w') waAct ? respondeWA(1) : 0;
      if (!S.dosX && (k === 'arrowleft' || k === 'arrowright')) elixe(k === 'arrowleft' ? -1 : 1);
      if (S.dosX && (k === 'a' || k === 'd')) elixe(k === 'a' ? -1 : 1); }
    inp.kx = (KEYS.arrowright ? 1 : 0) - (KEYS.arrowleft ? 1 : 0); inp.ky = (KEYS.arrowdown ? 1 : 0) - (KEYS.arrowup ? 1 : 0); };
  const kd = e => tecla(e, true), ku = e => tecla(e, false); addEventListener('keydown', kd); addEventListener('keyup', ku);

  function comeza(dous){
    S.dosX = dous; modoEl.hidden = true; pad.classList.toggle('dous', dous); S.fase = 'conta'; S.contaT = 3.2;
    di('adrian', 'Ola, Vero! Grazas por vir a buscarme!', 2.4); NP.espera(() => !S.fin && di('veronica', 'Sube, sube, que imos tarde! Ti lévame o móbil.', 2.6), 2300);
    encaixar();
  }

  /* ================= ACTUALIZAR ================= */
  function actualizar(dt){
    NP.son && NP.son.motor(S.v / 5200, true);
    S.t += dt; for (const k of ['flash', 'treme', 'recalc', 'aviso', 'bromaT', 'ocupado']) if (S[k] > 0) S[k] = Math.max(0, S[k] - dt);
    if (S.fala && (S.fala.t -= dt) <= 0) S.fala = null;
    if (S.banner && (S.banner.t -= dt) <= 0) S.banner = null;
    for (const p of pops) p.k -= dt; while (pops.length && pops[0].k <= 0) pops.shift();
    bAv.classList.toggle('apagado', S.ocupado > 0);
    if (S.fase === 'modo') return;
    if (S.fase === 'conta'){ S.contaT -= dt; if (S.contaT <= 0){ S.fase = 'xogo'; S.banner = {txt: 'En marcha!', t: 1.4}; } return; }
    if (S.fase !== 'xogo' && S.fase !== 'chega') return;
    /* reloxo */
    S.hora = HORA0 + S.t * MIN_S / (N.lento || 1) + S.pen;
    const L = lim() / KMH;
    /* --- condución --- */
    let alvo;
    if (S.fase === 'chega'){ alvo = Math.max(0, (META - S.z) / 2.2); }
    else if (S.parado > 0){ alvo = 0; S.parado -= dt; if (S.parado <= 0){ di('veronica', 'Tarta a bordo! Con coidadiño, Adrián!', 2); } }
    else if (S.dosX){ alvo = null; }
    else { const R = RADARES.find(R => !R.feito && R.z > S.z); const freo = R && R.avisado && R.z - S.z < 9000;
      alvo = L * (S.manda > 0 ? 1.32 : freo ? .9 : 1.18);
      const C = CRUCES.find(C => !C.feito && C.z > S.z && C.z - S.z < S.v * 2.5); if (C) alvo = Math.min(alvo, L * .8);
      if (FROIT.pedido && !FROIT.feito && FROIT.z - S.z < 6000 && FROIT.z > S.z) alvo = Math.min(alvo, Math.max(L * .2, (FROIT.z - S.z) / 1.6)); }
    /* coche diante no noso carril */
    let tapon = false;
    for (const c of cars){ if (c.v <= 0 || (c.furgo && !XEO.avisado)) continue; const d = c.z - S.z; if (d > 0 && d < 3200 && Math.abs(c.x - S.x) < .55){
      const libre = dobre() ? !cars.some(o => o !== c && Math.abs(o.z - S.z) < 3000 && Math.abs(o.x - (-S.xT)) < .4) : S.xT > 0 && ocoFronte(c, d, L) && !CRUCES.some(C => !C.feito && C.z > S.z && C.z - S.z < 6000) && d < 2200;
      if (!S.dosX && S.manda <= 0 && !ALF.on && libre && Math.abs(S.xT) > .4 && !(S.carrilT > 0)){ S.xT = -S.xT; S.adiantaC = S.xT < 0 ? c : null; S.carrilT = 1.2; if (!dobre() && Math.random() < .3) di('veronica', ch(['Adianto, que este vai moi amodo!', 'Fóra, fóra!']), 1.4); }
      else if (alvo !== null){ alvo = Math.min(alvo, c.v * (d < 1200 ? .8 : 1)); tapon = true; } } }
    if (!S.dosX && dobre() && S.xT < 0 && !(S.carrilT > 0) && !cars.some(c => c.v > 0 && c.z > S.z - 600 && c.z - S.z < 4000 && c.x > 0) && !ALF.on){ S.xT = .5; S.adiantaC = null; S.carrilT = 1.2; }
    /* volver ao carril propio só cando xa se adiantou o coche (antes cambiaba de carril cada fotograma e Verónica parecía tremer) */
    S.carrilT = (S.carrilT || 0) - dt;
    if (!dobre() && S.xT < 0 && (!S.adiantaC || S.adiantaC.sae || !cars.includes(S.adiantaC) || S.adiantaC.z < S.z - 600) && !cars.some(c => c.v > 0 && c.x > 0 && c.z > S.z - 700 && c.z - S.z < 900)){ S.xT = .5; S.adiantaC = null; S.carrilT = 1.2; }
    /* se vén alguén de fronte e xa non dá tempo a rematar o adiantamento, Verónica aborta: frea e volve detrás do coche */
    if (!S.dosX && !dobre() && S.xT < 0){ const A = S.adiantaC && cars.includes(S.adiantaC) ? S.adiantaC : null, falta = A ? Math.max(0, A.z - S.z + 1100) : 0, tRem = A ? falta / Math.max(300, S.v - A.v) : 0;
      if (cars.some(o => o.v < 0 && o.z > S.z - 200 && o.z - S.z < (S.v + Math.abs(o.v)) * (tRem + .9))){ S.xT = .5; S.aborta = A; S.adiantaC = null; S.carrilT = 1.5; if (Math.random() < .5) di('veronica', ch(['Uiii! Mellor non!', 'Que vén un de fronte!']), 1.4); } }
    if (S.aborta && (!cars.includes(S.aborta) || S.aborta.z - S.z > 560)) S.aborta = null;
    if (S.aborta && alvo !== null) alvo = Math.min(alvo, S.aborta.v * .8);
    if (S.dosX && S.fase === 'xogo' && S.parado <= 0){
      const ix = inp.dx || inp.kx, iy = inp.dy || inp.ky;
      S.x += ix * dt * 1.5 * (S.manda > 0 ? 1.5 : 1); S.x = Math.max(-1.6, Math.min(1.6, S.x));
      const ac = iy < 0 ? 1 : iy > 0 ? -2.2 : -.25; S.v += ac * L * .45 * dt * (S.manda > 0 && iy >= 0 ? 0 : 1); if (S.manda > 0) S.v = Math.max(S.v, L * 1.2);
      if (Math.abs(S.x) > 1.05) S.v -= S.v * .9 * dt; S.v = Math.max(0, Math.min(L * 1.55, S.v));
      for (const c of cars){ const d = c.z - S.z; if (d > -100 && d < 420 && Math.abs(c.x - S.x) < .4){ S.treme = .4; S.nerv += 18; di('veronica', 'Aaai! Case lle dou!', 1.6);
        if (c.vd < 0){ S.x = c.x > 0 ? -.5 : .5; S.v *= .5; } else { S.v = Math.max(0, Math.min(S.v, Math.abs(c.v) * .4)); S.z = c.z - 450; } } }
    } else {
      S.v += Math.sign(alvo - S.v) * Math.min(Math.abs(alvo - S.v), (alvo < S.v ? 2.2 : .8) * L * dt);
      S.x += (S.xT - S.x) * Math.min(1, dt * 2.2);
      /* física: ningún coche se atravesa de lado; se hai un ao carón no carril dereito, agardamos detrás del */
      const lado = cars.find(c => c.vd >= 0 && c.x > 0 && Math.abs(c.z - S.z) < 520);
      if (lado && S.x > -.08){ S.x = Math.min(S.x, -.08); S.v = Math.min(S.v, lado.v * .9); }
    }
    /* os coches que veñen de fronte nunca nos atravesan: se nos ven no seu carril, fan ráfagas, freen e apártanse á beira */
    if (!S.dosX) for (const c of cars){ if (!(c.vd < 0)) continue; const d = c.z - S.z;
      if (d > -300 && d < (S.v + Math.abs(c.v)) * 1.4 && Math.abs(c.x - S.x) < .62){ c.esquiva = true; c.frea = true; c.raf = .5; }
      if (c.raf > 0) c.raf -= dt;
      if (c.esquiva){ c.x += (-1.18 - c.x) * Math.min(1, dt * 4); c.v += (-L * .3 - c.v) * Math.min(1, dt * 1.5); if (d > -300 && d < 600 && Math.abs(c.x - S.x) < .62) c.x = S.x - .62; if (d < -1500) c.esquiva = false; } }
    /* curvas: un pouco de inercia visual */
    const sg = segDe(S.z); S.skyX += sg.curva * S.v / (L * 1.4) * dt * .002 * 60;
    if (!S.dosX && S.fase === 'xogo') S.x -= sg.curva * S.v / 7000 * dt * .02;
    const vAnt = S.vAnt === undefined ? S.v : S.vAnt; S.vAnt = S.v;
    S.pitch += (((S.v - vAnt) / Math.max(dt, .001)) / L * 5 - S.pitch) * Math.min(1, dt * 4);
    S.z += S.v * dt;
    if (!S.dosX) for (const c of cars){ if (c.vd !== undefined && c.vd < 0) continue; const d = c.z - S.z; if (d > 0 && d < 480 && Math.abs(c.x - S.x) < .45){ S.z = c.z - 480; S.v = Math.min(S.v, c.v); } }
    if (tapon) S.nerv += 2.5 * dt * N.nerv;
    /* seguro contra atascos: se o noso coche leva un anaco case parado detrás doutro, ese vehículo colle un desvío */
    if (S.fase === 'xogo' && S.parado <= 0 && S.v < L * .3){ S.atasco = (S.atasco || 0) + dt;
      if (S.atasco > 2.5){ S.atasco = 0; const c = cars.filter(c => c.vd >= 0 && !c.furgo && !c.alf && c.z > S.z && c.z - S.z < 3500 && Math.abs(c.x - S.x) < .55).sort((a, b) => a.z - b.z)[0]; if (c) c.sae = true; } }
    else S.atasco = 0;
    /* nervios de Verónica */
    S.nerv += (.6 + (S.radio === S.odia ? 2 : 0)) * dt * N.nerv - (S.radio === S.fav ? 2.4 : 0) * dt;
    S.nerv = Math.max(0, Math.min(100, S.nerv));
    if (S.manda > 0){ S.manda -= dt; if (S.manda <= 0){ S.nerv = 55; di('veronica', 'Bueno... xa estou mellor.', 1.8); } }
    else if (S.nerv >= 100 && S.fase === 'xogo'){ S.manda = 7; S.banner = {txt: 'MANDA QUEN CONDUCE!', t: 2.2, cor: '#ff6a5a'}; di('veronica', 'Xa está ben! Agora conduzo eu como me dea a gana!', 2.6); S.radio = -1; }
    /* --- radares --- */
    for (const R of RADARES){ if (R.feito || R.z > S.z) continue; R.feito = true;
      const kmh = S.v * KMH;
      if (kmh > R.lim * 1.06){ S.multas++; S.flash = .5; S.nerv += 28; S.pts = Math.max(0, S.pts - 100); pop('MULTA! −100', '#ff8a7a'); S.banner = {txt: `FLASH! ${Math.round(kmh)} km/h nun ${R.lim}`, t: 1.8, cor: '#ffd23a'};
        NP.espera(() => !S.fin && di('veronica', ch(['Adrián!! Non me avisaches!', 'Unha multa! Isto vai na túa conta!', 'Pero ti non estabas atento?']), 2.2), 600); }
      else if (!R.avisado) S.pts += 20; }
    /* --- cruces do GPS --- */
    const C = CRUCES.find(C => !C.feito && C.z > S.z);
    if (C && C.z - S.z < S.v * 7 + 3000){ gpsEl.hidden = false; const m = Math.max(0, Math.round((C.z - S.z) / 22 / 10) * 10);
      gpsEl.querySelector('p').innerHTML = `<b>GPS</b> En ${m} m, colle á <b>${C.ok < 0 ? 'ESQUERDA' : 'DEREITA'}</b>: ${C.ok < 0 ? C.esq : C.der}`; }
    for (const C of CRUCES){ if (C.feito || C.z > S.z) continue; C.feito = true; gpsEl.hidden = true; gpsEl.querySelectorAll('button').forEach(b => b.classList.remove('sel'));
      let e = C.elixe || (Math.random() < .5 ? -1 : 1); if (!C.elixe) di('veronica', 'Por onde era?! Bueno, por aquí!', 1.8);
      if (e === C.ok){ S.pts += C.elixe ? 80 : 20; if (C.elixe) pop('+80', '#9affc0'); }
      else { S.pen += 4; S.nerv += 20; S.recalc = 2.6; S.banner = {txt: 'RECALCULANDO… +4 min', t: 2.4, cor: '#ffb04a'}; NP.espera(() => !S.fin && di('veronica', ch(['Adrián! Por aí non era!', 'Agora toca dar a volta na rotonda...']), 2.2), 400); } }
    /* --- xeo e a furgoneta de Guillermo --- */
    if (!XEO.feito && !XEO.on && XEO.z - S.z < 16000){ XEO.on = true; for (let i = cars.length - 1; i >= 0; i--){ const o = cars[i]; if (o.vd > 0 && o.x > 0 && Math.abs(o.z - XEO.z) < 1500) cars.splice(i, 1); } cars.push(XEO.car = {z: XEO.z, x: .5, v: 0, sp: FURGO, w: 0, furgo: true}); }
    if (XEO.on && !XEO.feito){ const c = XEO.car; c.v = L * .55; c.wv = c.wv || 0;
      if ((c.kick = (c.kick || 0) - dt) <= 0){ c.kick = .9 + Math.random() * 1.2; c.wv += (Math.random() < .5 ? -1 : 1) * (.6 + Math.random() * .5); }
      c.wv += (-14 * c.w - 1.6 * c.wv) * dt; c.w += c.wv * dt; c.w = Math.max(-.3, Math.min(.3, c.w)); c.x = .5 + c.w; c.ang = Math.max(-.35, Math.min(.35, c.wv * .28)); const d = c.z - S.z;
      if (XEO.avisado && !S.dosX){ S.xT = d < 6000 ? -.5 : S.xT; }
      if (d < 2100 && !XEO.avisado && !XEO.susto){ XEO.susto = true; S.treme = .8; S.v *= .5; S.nerv += 30; S.pen += 1; di('veronica', 'Aaaai! Guillermo! Que esvara!', 2); S.banner = {txt: 'Uf! Por pouco!', t: 1.6, cor: '#ffb04a'}; if (!S.dosX) S.xT = -.5; }
      if (d < -800){ XEO.feito = true; XEO.on = false; cars.splice(cars.indexOf(c), 1); di('guillermo', XEO.avisado ? 'Pi, pi! Ollo co xeo, rapaces!' : 'Perdón, perdón! Que xeo!', 2); } }
    /* --- Alfonso chega tarde á casa (como lle dixo a Iris) e vén con présa por detrás --- */
    if (!ALF.feito && !ALF.on && S.z > ALF.z){ ALF.on = true; ALF.t = 0; if (ALF.n) di('adrian', ALF.n > 1 ? 'Outra vez o das ráfagas! É Alfonso, seguro!' : 'Volve estar aí o das ráfagas!', 1.8); if (!S.dosX) S.xT = -.5; if (!cars.some(o => o.vd > 0 && o.x > 0 && Math.abs(o.z - (S.z + 2600)) < 1800)) cars.push({z: S.z + 2600, x: .5, v: L * .72, vd: L * .72, sp: CAMION, w: 0});
      cars.push(ALF.car = {z: S.z - 2600, x: -.5, v: S.v + L * .2, vd: L * 1.35, sp: ALFCOCHE, w: 0, alf: true}); S.banner = {txt: 'Alguén fai ráfagas por detrás…', t: 1.8, cor: '#ffe680'}; }
    if (ALF.on){ ALF.t += dt; const a = ALF.car;
      if (ALF.avisado && !S.dosX && !cars.some(c => c.v > 0 && c.x > 0 && Math.abs(c.z - S.z) < 700)) S.xT = .5;
      if (ALF.t > 6 && !ALF.avisado && !ALF.retira && ALF.n < ALFZ.length - 1){ ALF.retira = true; a.vd = L * .5; S.nerv += 15; S.treme = .25; di('veronica', ch(['Que pesado o das luces! Non me deixa conducir tranquila!', 'Pois agora non me aparto!']), 2.2); pop('Alfonso non pasou', '#ffb0a0'); }
      if (ALF.retira){ if (ALF.t > 11){ ALF.on = false; ALF.retira = false; ALF.n++; ALF.z = Math.max(ALFZ[ALF.n], S.z + 9000); ALF.t = 0; ALF.avisado = false; ALF.susto = false; ALF.pasou = false; const i = cars.indexOf(a); if (i >= 0) cars.splice(i, 1); } }
      else if (ALF.t > 6 && !ALF.avisado && !ALF.susto){ ALF.susto = true; S.nerv += 25; S.pen += 1; S.treme = .4; di('veronica', 'Ai! Quen é ese das luces?! Xa vou, xa vou!', 2.2); if (!S.dosX) S.xT = .5; ALF.avisado = true; }
      if (!ALF.pasou && a.z > S.z + 300){ ALF.pasou = true; NP.espera(() => !S.fin && di('alfonso', ALF.susto ? 'Perdón, Vero! Vou tarde, xa llo dixen a Iris!' : 'Grazas, rapaces! Vou tarde, xa llo dixen a Iris!', 2.6), 400); }
      if (ALF.t > 16 || (ALF.pasou && a.z > S.z + 12000)){ ALF.on = false; ALF.feito = true; } }
    /* --- Confitería Montse --- */
    if (FROIT.pedido && !FROIT.feito && S.z > FROIT.z - 300){ FROIT.feito = true; S.parado = 3; S.pen += 3; S.limons = true; S.pts += 100; pop('Tarta! +100', '#fff27a'); S.banner = {txt: 'Parada na Confitería Montse (+3 min)', t: 2.4, cor: '#fff27a'}; di('adrian', 'Vimos pola tarta de almendra de Áurea!', 2.2); }
    /* --- WhatsApps --- */
    for (const w of WAS){ if (w.feito || S.z < w.z || waAct) continue; w.feito = true; abreWA(w); break; }
    if (waAct && (waAct.t -= dt) <= 0){ waAct = null; waEl.hidden = true; }
    /* --- tráfico --- */
    poboa();
    fisica(dt, L);
    for (let i = cars.length - 1; i >= 0; i--){ const c = cars[i];
      if (c.z < S.z - 3000 || c.z > S.z + 40000 || (c.sae && Math.abs(c.x) > 2.2)) cars.splice(i, 1); }
    /* --- chegada a Trivi --- */
    if (S.fase === 'xogo' && S.z > META - 9000){ S.fase = 'chega'; di('veronica', 'Trivi á vista!', 2); }
    if (S.fase === 'chega' && (S.v < 420 || S.z >= META - 150)) remata();
    hud();
  }
  function remata(){ if (S.fin) return; S.fin = true; S.fase = 'fin'; S.v = 0;
    const ok = S.hora <= N.limite;
    S.banner = {txt: ok ? 'Chegamos á cea!' : 'Chegamos tarde…', t: 4, cor: ok ? '#9affc0' : '#ff8a7a'};
    di(ok ? 'veronica' : 'aurea', ok ? 'Ves, Adrián? Manda quen conduce!' : 'Xa vos estabamos esperando! A cea está fría!', 3);
    if (ok && S.limons){ try { localStorage.setItem('np-f10-tarta', '1'); } catch (_){} }
    NP.espera(() => rematar(ok), 3000); }

  /* ================= DEBUXAR ================= */
  /* anoitece durante a viaxe: ás 20:15 xa é solpor e, cara ás 20:50, noite pechada */
  const fogCor = [200, 214, 228], FOG_D = [200, 214, 228], FOG_N = [34, 40, 66];
  let nt = 0;
  const ESTRELAS = Array.from({length: 46}, () => [Math.random(), Math.random() * .8, Math.random() * .8 + .3, Math.random() * 6]);
  const anoitecer = () => { nt = Math.max(0, Math.min(1, .3 + (S.hora - HORA0) / 36 * .7)); for (let i = 0; i < 3; i++) fogCor[i] = Math.round(FOG_D[i] + (FOG_N[i] - FOG_D[i]) * nt); };
  const mixF = (hex, f) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, gg = n >> 8 & 255, b = n & 255; return `rgb(${Math.round(r + (fogCor[0] - r) * f)},${Math.round(gg + (fogCor[1] - gg) * f)},${Math.round(b + (fogCor[2] - b) * f)})`; };
  const NUBES = Array.from({length: 7}, (_, k) => [k / 7 + Math.random() * .08, .12 + Math.random() * .4, .6 + Math.random() * .7]);
  const wrap = (x, L) => ((x % L) + L) % L;
  function ceo(hz){
    const gr = g.createLinearGradient(0, 0, 0, hz); gr.addColorStop(0, '#3e6cb8'); gr.addColorStop(.45, '#7aa6d8'); gr.addColorStop(.82, '#d8d8d0'); gr.addColorStop(1, '#ffd6a0'); g.fillStyle = gr; g.fillRect(0, 0, W, hz + 2);
    /* sol baixo de tarde */
    const sx = wrap(W * .32 - S.skyX * 14, W * 2.2) - W * .6, sy = hz * (.62 + nt * .5);
    g.globalAlpha = Math.max(0, 1 - nt * 1.25); const sg = g.createRadialGradient(sx, sy, 2, sx, sy, W * .55); sg.addColorStop(0, 'rgba(255,240,200,.95)'); sg.addColorStop(.08, 'rgba(255,220,150,.6)'); sg.addColorStop(.4, 'rgba(255,200,130,.18)'); sg.addColorStop(1, 'rgba(255,200,130,0)');
    g.fillStyle = sg; g.fillRect(0, 0, W, hz + 2); g.fillStyle = '#fff8e0'; g.beginPath(); g.arc(sx, sy, 6, 0, 7); g.fill(); g.globalAlpha = 1;
    /* ceo de noite por riba: azul escuro, estrelas e lúa */
    if (nt > 0){ const ng = g.createLinearGradient(0, 0, 0, hz); ng.addColorStop(0, `rgba(10,14,38,${nt})`); ng.addColorStop(.7, `rgba(28,34,72,${nt * .95})`); ng.addColorStop(1, `rgba(120,80,110,${nt * .7})`); g.fillStyle = ng; g.fillRect(0, 0, W, hz + 2);
      const ea = Math.max(0, nt - .45) / .55; if (ea > 0){ for (const [ex, ey, es, ef] of ESTRELAS){ g.fillStyle = `rgba(255,250,230,${ea * (.55 + .45 * Math.sin(S.t * 2 + ef))})`; g.fillRect(wrap(ex * W * 1.6 - S.skyX * 3, W * 1.6) - W * .3, ey * hz, es, es); }
        const lx = wrap(W * .78 - S.skyX * 4, W * 1.8) - W * .4, ly = hz * .22; const lg = g.createRadialGradient(lx, ly, 2, lx, ly, 26); lg.addColorStop(0, `rgba(255,250,220,${ea * .5})`); lg.addColorStop(1, 'rgba(255,250,220,0)'); g.fillStyle = lg; g.fillRect(lx - 26, ly - 26, 52, 52);
        g.fillStyle = `rgba(250,246,226,${ea})`; g.beginPath(); g.arc(lx, ly, 5.5, 0, 7); g.fill(); g.fillStyle = `rgba(210,206,190,${ea})`; g.beginPath(); g.arc(lx - 1.5, ly + 1, 1.2, 0, 7); g.arc(lx + 2, ly - 1.5, .9, 0, 7); g.fill(); } }
    /* nubes con borde dourado */
    for (const [x0, y0, s] of NUBES){ const x = wrap(x0 * W * 1.8 - S.skyX * 6, W * 1.8) - W * .3, y = y0 * hz, r = 10 * s;
      for (const [dx, dy, k] of [[0, 0, 1], [r * .9, r * .2, .8], [-r * .9, r * .25, .75], [r * .3, -r * .35, .8], [-r * .4, -r * .2, .7]]){ g.fillStyle = nt > .5 ? `rgba(70,74,104,${.85 - nt * .3})` : 'rgba(255,236,214,.85)'; g.beginPath(); g.ellipse(x + dx, y + dy, r * k * 1.3, r * k * .7, 0, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(190,170,190,.45)'; g.beginPath(); g.ellipse(x, y + r * .45, r * 1.8, r * .3, 0, 0, 7); g.fill(); }
    /* montes en capas, con néboa e casiñas brancas */
    const T = segDe(S.z).tramo;
    for (const [k, cor, alt, par] of [[0, '#8aa6b8', .2, 12], [1, '#6a9078', .13, 22], [2, '#4e7a52', .07, 36]]){ g.fillStyle = mixF(cor, nt * .75); g.beginPath(); g.moveTo(0, hz + 1);
      for (let x = 0; x <= W; x += 4){ const u = x + S.skyX * par; g.lineTo(x, hz - (Math.sin(u * .011 + k * 2) * .5 + Math.sin(u * .029 + k) * .3 + .8) * hz * alt); } g.lineTo(W, hz + 1); g.fill();
      if (k === 1) for (let x = 0; x < W; x += 9){ const u = x + S.skyX * par, s = Math.sin(u * 1.3); if (s > .7){ const y = hz - (Math.sin(u * .011 + 2) * .5 + Math.sin(u * .029 + 1) * .3 + .8) * hz * alt * .55; if (nt > .5){ g.fillStyle = `rgba(255,214,130,${(nt - .4) * (s > .85 ? 1 : .5)})`; g.fillRect(x + .5, y + .3, 1, .8); } else { g.fillStyle = '#f0ece4'; g.fillRect(x, y, 2, 1.4); g.fillStyle = '#b8503a'; g.fillRect(x, y - .8, 2, .8); } } } }
    if (T.ria || T.amb === 'ponte'){ const wg = g.createLinearGradient(0, hz - 4, 0, hz + 2); wg.addColorStop(0, '#5a8ac0'); wg.addColorStop(1, '#3a6aa0'); g.fillStyle = wg; g.fillRect(0, hz - 4, W, 6);
      for (let x = 0; x < W; x += 3){ const a = .5 + .5 * Math.sin(x * 1.7 + S.t * 4); if (a > .8){ g.fillStyle = 'rgba(255,240,200,.9)'; g.fillRect(x, hz - 3 + (x % 4), 2, .8); } } }
  }
  function proxecta(p, camX, camY, camZ, hz, k){
    p.cx = p.x - camX; p.cy = p.y - camY; p.cz = p.z - camZ; if (p.cz < 1) p.cz = 1;
    p.sc = DEPTH / p.cz; p.sx = Math.round(W / 2 + p.sc * p.cx * W / 2); p.sy = Math.round(hz - p.sc * p.cy * k); p.sw = Math.round(p.sc * ROADW * W / 2);
  }
  function estrada(hz, base){
    const k = (base - hz) * 1.25, s0 = segDe(S.z), pc = (S.z % SEG) / SEG, camY = CAMH + s0.p1.y + (s0.p2.y - s0.p1.y) * pc;
    let x = 0, dx = -(s0.curva * pc), maxy = base;
    const lista = [];
    for (let n = 0; n < DRAW; n++){
      const sg = segs[(s0.i + n) % segs.length], loop = sg.i < s0.i ? LONX : 0;
      proxecta(sg.p1, S.x * ROADW - x, camY, S.z - loop, hz, k); proxecta(sg.p2, S.x * ROADW - x - dx, camY, S.z - loop, hz, k);
      x += dx; dx += sg.curva; sg.clip = maxy; sg.n = n;
      lista.push(sg);
      if (sg.p1.cz <= DEPTH || sg.p2.sy >= sg.p1.sy || sg.p2.sy >= maxy) continue;
      const f = Math.min(1, Math.pow(n / DRAW, 1.6) * 1.1), p1 = sg.p1, p2 = sg.p2, T = sg.tramo;
      const urb = T.amb === 'cidade' || T.amb === 'vila';
      const cesped = T.amb === 'ponte' ? (sg.escuro ? '#3a6aa4' : '#3e70aa') : urb ? (sg.escuro ? '#a39e92' : '#9c978b') : T.amb === 'vinas' ? (sg.escuro ? '#7a9a4a' : '#729244') : (sg.escuro ? '#64a04c' : '#5c9846');
      g.fillStyle = mixF(cesped, f); g.fillRect(0, p2.sy, W, p1.sy - p2.sy + .9);
      if (T.amb === 'ponte' && sg.i % 3 === 0){ g.fillStyle = `rgba(255,245,220,${.5 * (1 - f)})`; g.fillRect((sg.i * 37) % W, p2.sy, 3, 1); }
      const quad = (x1, y1, w1, x2, y2, w2, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x1 - w1, y1 + 1); g.lineTo(x2 - w2, y2); g.lineTo(x2 + w2, y2); g.lineTo(x1 + w1, y1 + 1); g.closePath(); g.fill(); };
      /* beirarrúa (bordo de granito) ou beiravía, asfalto, liñas */
      quad(p1.sx, p1.sy, p1.sw * 1.12, p2.sx, p2.sy, p2.sw * 1.12, mixF(urb ? (sg.escuro ? '#c8c0b0' : '#beb6a6') : sg.escuro ? '#8a8a84' : '#82827c', f));
      if (urb) quad(p1.sx, p1.sy, p1.sw * 1.02, p2.sx, p2.sy, p2.sw * 1.02, mixF('#d8d2c4', f));
      quad(p1.sx, p1.sy, p1.sw, p2.sx, p2.sy, p2.sw, mixF(sg.escuro ? '#5a5a60' : '#56565c', f));
      if (sg.i % 37 < 3) quad(p1.sx + p1.sw * .3, p1.sy, p1.sw * .25, p2.sx + p2.sw * .3, p2.sy, p2.sw * .25, mixF('#4c4c52', f));   /* parches de asfalto */
      if (XEO.z && sg.p1.z > XEO.z - 8000 && sg.p1.z < XEO.z + 14000 && sg.i % 2) quad(p1.sx, p1.sy, p1.sw * .9, p2.sx, p2.sy, p2.sw * .9, `rgba(210,235,255,${.35 * (1 - f)})`);   /* placas de xeo á sombra */
      const bord = (o, w, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(p1.sx + p1.sw * o - p1.sw * w, p1.sy + .5); g.lineTo(p2.sx + p2.sw * o - p2.sw * w, p2.sy); g.lineTo(p2.sx + p2.sw * o + p2.sw * w, p2.sy); g.lineTo(p1.sx + p1.sw * o + p1.sw * w, p1.sy + .5); g.closePath(); g.fill(); };
      const bl = mixF('#f2f2ea', f);
      bord(-.96, .025, bl); bord(.96, .025, bl);
      if (T.dobre ? sg.i % 6 < 3 : sg.i % 4 < 2) bord(0, .02, bl);
      maxy = p2.sy;
    }
    return lista;
  }
  function spriteEn(sp, sx, sy, sc, wMundo, off, clip, extra, op = {}){
    const w = sc * wMundo * W / 2, h = w * sp.lh / sp.lw, x = sx + sc * off * ROADW * W / 2 - w / 2, y = sy - h - (op.bote || 0);
    if (w < .6 || x > W || x + w < 0) return;
    const ch2 = clip ? Math.max(0, y + h - clip) : 0; if (ch2 >= h) return;
    if (op.sombra && !ch2){ g.fillStyle = `rgba(30,30,40,${op.sombra})`; g.beginPath(); g.ellipse(x + w * (op.span ? .5 : .62), sy, w * (op.span ? .5 : .5), Math.max(.6, w * .07), 0, 0, 7); g.fill(); }
    if (op.ang){ g.save(); g.translate(x + w / 2, y + h); g.rotate(op.ang); g.drawImage(sp, -w / 2, -h, w, h); g.restore(); }
    else g.drawImage(sp, 0, 0, sp.width, sp.height * (1 - ch2 / h), x, y, w, h - ch2);
    if (extra) extra(x, y, w, h);
  }
  /* biondas da autovía e varandas da ponte, como tiras ao longo da estrada */
  function valado(sg){
    const T = sg.tramo; if (T.amb !== 'autovia' && T.amb !== 'ponte') return; if (sg.p2.sy >= sg.clip) return;
    const pon = T.amb === 'ponte', hW = pon ? 420 : 300, off = pon ? 1.13 : 1.17, p1 = sg.p1, p2 = sg.p2;
    for (const s of [-1, 1]){ const x1 = p1.sx + s * p1.sw * off, x2 = p2.sx + s * p2.sw * off, h1 = p1.sc * hW * W / 2, h2 = p2.sc * hW * W / 2;
      const banda = (a, b, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x1, p1.sy - h1 * a); g.lineTo(x2, p2.sy - h2 * a); g.lineTo(x2, p2.sy - h2 * b); g.lineTo(x1, p1.sy - h1 * b); g.closePath(); g.fill(); };
      if (pon){ banda(.9, 1, '#d8dce4'); banda(.08, .2, '#a8acb4'); if (h1 > 1.2){ g.fillStyle = '#b8bcc4'; for (const t of [0, .5]){ const xx = x1 + (x2 - x1) * t, yy = p1.sy + (p2.sy - p1.sy) * t, hh = h1 + (h2 - h1) * t; g.fillRect(xx - Math.max(.4, hh * .03), yy - hh * .95, Math.max(.8, hh * .06), hh * .85); } } }
      else { banda(.55, 1, '#c8ccd4'); banda(.55, .68, '#9a9ea8'); banda(.86, 1, '#e8ecf2'); if (sg.i % 2 === 0 && h1 > 1){ g.fillStyle = '#6a6e78'; g.fillRect(x1 - Math.max(.4, h1 * .05), p1.sy - h1 * .9, Math.max(.8, h1 * .1), h1 * .9); } if (sg.i % 8 === 0 && h1 > 1.5){ g.fillStyle = '#ff8a3a'; g.fillRect(x1 - h1 * .06, p1.sy - h1 * .8, h1 * .12, h1 * .1); } } }
  }
  const LUZ = [];
  function obxectos(lista){
    LUZ.length = 0;
    for (let n = lista.length - 1; n >= 0; n--){ const sg = lista[n]; if (sg.p1.cz <= DEPTH) continue;
      const f = Math.min(1, Math.pow(n / DRAW, 1.6) * 1.1);
      g.globalAlpha = 1 - f * .85;
      valado(sg);
      for (const o of sg.spr) spriteEn(o.sp, sg.p1.sx, sg.p1.sy, sg.p1.sc, o.w, o.off, sg.clip, (o.sp === FAROLA || o.sp === ARCO || o.sp.casa || o.sp === SINAL_RADAR || o.sp === RADAR) ? (x, y, w, h) => LUZ.push([o.sp === FAROLA ? 'f' : o.sp === ARCO ? 'a' : o.sp === SINAL_RADAR ? 'r' : o.sp === RADAR ? 'R' : 'c', x, y, w, h, 1 - f * .85]) : null, {sombra: o.span ? 0 : .18});
      for (const c of cars){ if (segDe(c.z) !== sg) continue; const pc = (c.z % SEG) / SEG, sx = sg.p1.sx + (sg.p2.sx - sg.p1.sx) * pc, sy = sg.p1.sy + (sg.p2.sy - sg.p1.sy) * pc, sc = sg.p1.sc + (sg.p2.sc - sg.p1.sc) * pc;
        const vista = c.vd !== undefined && c.vd < 0;
        spriteEn(c.sp, sx, sy, sc, c.sp === CAMION ? 1300 : c.sp === FURGO ? 1150 : c.sp === ALFCOCHE ? 1050 : 1000, c.x, sg.clip, (x, y, w, h) => {
          if (vista){ const fl = c.raf > 0 && Math.floor(c.raf * 10) % 2 === 0; if (nt < .4 && !fl) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = fl ? 1 : (nt - .3) * 1.2; for (const fx of [.18, .82]){ const gx = x + w * fx, gy = y + h * .62, r = Math.max(2.5, w * .3); const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r); gr.addColorStop(0, 'rgba(255,250,225,.95)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(gx - r, gy - r, r * 2, r * 2); } g.restore(); return; }
          if (!c.frea && nt < .4) return; g.save(); g.globalCompositeOperation = 'lighter'; if (!c.frea) g.globalAlpha = (nt - .3) * .55;
          for (const fx of [.14, .86]){ const gx = x + w * fx, gy = y + h * (c.sp === CAMION ? .78 : c.sp === FURGO ? .63 : .52), r = Math.max(2, w * .22); const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r); gr.addColorStop(0, 'rgba(255,60,40,.9)'); gr.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = gr; g.fillRect(gx - r, gy - r, r * 2, r * 2); }
          g.restore(); }, {sombra: .35, ang: c.ang || 0, bote: Math.abs(Math.sin(c.bote || 0)) * sc * 18 * W / 2 / 1000}); }
      g.globalAlpha = 1; }
  }
  function brilloRadar(){
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const [tp, x, y, w, h, al] of LUZ){ if (tp !== 'r' && tp !== 'R') continue;
      if (tp === 'r'){ const cx = x + w * .5, cy = y + h * .24, r = Math.max(4, w * .9), pu = .55 + .45 * Math.sin(S.t * 6), a = al * (.35 + .5 * nt) * pu; const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, `rgba(255,230,120,${a})`); gr.addColorStop(.5, `rgba(255,210,80,${a * .4})`); gr.addColorStop(1, 'rgba(255,210,80,0)'); g.fillStyle = gr; g.fillRect(cx - r, cy - r, r * 2, r * 2); }
      else { const on = Math.floor(S.t * 3) % 2 === 0; if (!on) continue; const cx = x + w * .5, cy = y + h * .3, r = Math.max(2.5, w * .5); const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, `rgba(255,60,50,${.9 * al})`); gr.addColorStop(1, 'rgba(255,60,50,0)'); g.fillStyle = gr; g.fillRect(cx - r, cy - r, r * 2, r * 2); } }
    g.restore();
  }
  function faros(hz, base){
    /* escuridade da noite sobre a paisaxe e os faros do propio coche na estrada */
    /* nas vilas e na ponte hai alumado público: a noite escurece menos e as farolas, as fiestras e os arcos de Nadal brillan */
    const amb = segDe(S.z + 1500).tramo.amb, urbT = amb === 'cidade' || amb === 'vila' ? 1 : amb === 'ponte' ? .7 : amb === 'aldea' ? .25 : 0; S.urb = (S.urb === undefined ? urbT : S.urb + (urbT - S.urb) * .03);
    const ntE = nt * (1 - .42 * S.urb);
    if (nt > 0){ g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${Math.round(255 - 190 * ntE)},${Math.round(255 - 180 * ntE)},${Math.round(255 - 130 * ntE)})`; g.fillRect(0, hz - 30, W, base - hz + 30); g.restore();
      if (S.urb > .05){ g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = `rgba(255,180,90,${.35 * S.urb * nt})`; g.fillRect(0, hz - 30, W, base - hz + 30); g.restore(); }
      const la = Math.min(1, (nt - .2) / .5); if (la > 0){ g.save(); g.globalCompositeOperation = 'lighter';
        for (const [tp, x, y, w, h, al] of LUZ){ const a = la * al; if (a < .03) continue;
          if (tp === 'f'){ const lx = x + w * .8, ly = y + h * .09, r = Math.max(3, w * 1.1); let gr = g.createRadialGradient(lx, ly, 0, lx, ly, r); gr.addColorStop(0, `rgba(255,220,150,${.9 * a})`); gr.addColorStop(.25, `rgba(255,190,110,${.35 * a})`); gr.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = gr; g.fillRect(lx - r, ly - r, r * 2, r * 2);
            const py = y + h, pr = Math.max(4, w * 2.2); gr = g.createRadialGradient(lx, py, 0, lx, py, pr); gr.addColorStop(0, `rgba(255,200,130,${.35 * a})`); gr.addColorStop(1, 'rgba(255,200,130,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(lx, py, pr, pr * .3, 0, 0, 7); g.fill();
            g.strokeStyle = `rgba(255,210,140,${.08 * a})`; g.lineWidth = Math.max(1, w * .5); g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx, py); g.stroke(); }
          else if (tp === 'r' || tp === 'R'){ continue; }
          else if (tp === 'c'){ for (const [fx, fy] of [[.2, .55], [.71, .55], [.71, .78]]){ const cx = x + w * fx, cy = y + h * fy, r = Math.max(2, w * .16); const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, `rgba(255,210,130,${.55 * a})`); gr.addColorStop(1, 'rgba(255,210,130,0)'); g.fillStyle = gr; g.fillRect(cx - r, cy - r, r * 2, r * 2); } }
          else { for (let k = 0; k <= 10; k++){ const u = k / 10, cx = x + w * (.06 + u * .88), cy = y + h * (.24 - Math.sin(u * Math.PI) * .12), r = Math.max(2, w * .05), c = ['255,230,140', '255,140,120', '170,220,255'][k % 3], tw = .6 + .4 * Math.sin(S.t * 5 + k); const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, `rgba(${c},${.8 * a * tw})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(cx - r, cy - r, r * 2, r * 2); } } }
        g.restore(); }
      g.save(); g.globalCompositeOperation = 'lighter'; const fy = base, fg = g.createRadialGradient(W / 2, fy + 20, 4, W / 2, fy + 20, (base - hz) * 1.05); fg.addColorStop(0, `rgba(255,236,190,${nt * .6})`); fg.addColorStop(.6, `rgba(255,230,180,${nt * .24})`); fg.addColorStop(1, 'rgba(255,230,180,0)');
      g.fillStyle = fg; g.beginPath(); g.moveTo(W * .5 - W * .62, base); g.lineTo(W * .5 - W * .07, hz + (base - hz) * .22); g.lineTo(W * .5 + W * .07, hz + (base - hz) * .22); g.lineTo(W * .5 + W * .62, base); g.closePath(); g.fill(); g.restore(); }
    if (nt > .7) return;
    g.save(); g.globalAlpha = 1 - nt / .7;
    /* luz dourada de tarde e un reflexo suave no parabrisas */
    const sx = wrap(W * .32 - S.skyX * 14, W * 2.2) - W * .6;
    const gr = g.createRadialGradient(sx, hz * .62, 4, sx, hz * .62, W * 1.1); gr.addColorStop(0, 'rgba(255,214,150,.22)'); gr.addColorStop(1, 'rgba(255,214,150,0)');
    g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = gr; g.fillRect(0, 0, W, base); g.restore();
    if (sx > -20 && sx < W + 20) for (const [k, r, a] of [[.35, 5, .25], [.6, 9, .15], [.85, 4, .3]]){ const fx = sx + (W / 2 - sx) * k * 2, fy = hz * .62 + (base * .7 - hz * .62) * k * 2; g.fillStyle = `rgba(255,230,180,${a})`; g.beginPath(); g.arc(fx, fy, r, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.045)'; g.beginPath(); g.moveTo(W * .55, 0); g.lineTo(W * .75, 0); g.lineTo(W * .4, base); g.lineTo(W * .2, base); g.closePath(); g.fill(); g.restore();
  }
  /* o interior do coche: teito tapizado, parasoles, pilares, retrovisor, salpicadoiro con cadro analóxico,
     consola central, volante de coiro coas mans de Verónica e o brazo de Adrián co móbil */
  function interior(base, tt){
    const tr = S.treme > 0 ? (Math.random() - .5) * S.treme * 4 : 0;
    const LG = (x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
    const RG = (x, y, r0, r1, st) => { const gr = g.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
    const forma = (pts, f, s, lw = .6) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (f){ g.fillStyle = f; g.fill(); } if (s){ g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } };
    g.save(); g.translate(tr, tr * .5);
    /* reflexo do salpicadoiro no parabrisas */
    g.fillStyle = LG(0, base - 26, 0, base, [[0, 'rgba(40,36,48,0)'], [1, 'rgba(40,36,48,.28)']]); g.fillRect(0, base - 26, W, 26);
    /* teito tapizado */
    g.fillStyle = LG(0, 0, 0, 16, [[0, '#4a4650'], [1, '#2e2c34']]); g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, 11); g.quadraticCurveTo(W / 2, 21, 0, 11); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = .6; g.beginPath(); g.moveTo(0, 10); g.quadraticCurveTo(W / 2, 20, W, 10); g.stroke();
    /* parasoles pregados */
    for (const s of [-1, 1]){ const x0 = s < 0 ? W * .08 : W * .62, w = W * .3; g.fillStyle = LG(0, 2, 0, 12, [[0, '#6a6470'], [1, '#48444e']]); g.beginPath(); g.roundRect(x0, 2, w, 10, 3); g.fill(); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = .5; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.1)'; g.setLineDash([1.2, 1]); g.beginPath(); g.roundRect(x0 + 1.5, 3.5, w - 3, 7, 2); g.stroke(); g.setLineDash([]); g.fillStyle = '#3a3640'; g.fillRect(s < 0 ? x0 + w - 6 : x0 + 2, 4, 4, 3); }
    /* pilares (tapizados) coa goma da porta */
    for (const s of [-1, 1]){ const x0 = s < 0 ? 0 : W, q = [[x0, 0], [x0 - s * 28, 9], [x0 - s * 7, base + 10], [x0, base + 10]];
      forma(q, LG(x0, 0, x0 - s * 28, 0, [[0, '#2a2830'], [.6, '#4a4652'], [1, '#3a3640']]));
      g.strokeStyle = '#0c0b10'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x0 - s * 28, 9); g.lineTo(x0 - s * 7, base + 10); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = .6; g.beginPath(); g.moveTo(x0 - s * 25, 11); g.lineTo(x0 - s * 6, base + 6); g.stroke(); }
    /* retrovisor */
    const mx = W / 2, my = 19, mw = Math.min(72, W * .27), mh = 16;
    g.fillStyle = LG(mx - 2, 0, mx + 2, 0, [[0, '#4a4a52'], [1, '#1e1e24']]); g.fillRect(mx - 2, 9, 4, 11); g.fillStyle = '#2a2a30'; g.beginPath(); g.ellipse(mx, 9, 6, 2.5, 0, 0, 7); g.fill();
    g.fillStyle = LG(0, my - 3, 0, my + mh + 3, [[0, '#3a3a42'], [1, '#0a0a10']]); g.beginPath(); g.roundRect(mx - mw / 2 - 3, my - 3, mw + 6, mh + 6, 6); g.fill();
    const rg = g.createLinearGradient(0, my, 0, my + mh); rg.addColorStop(0, '#8ab0d8'); rg.addColorStop(.5, '#c8d8e0'); rg.addColorStop(.55, '#6a8a5a'); rg.addColorStop(1, '#5a7a4a'); g.fillStyle = rg; g.beginPath(); g.roundRect(mx - mw / 2, my, mw, mh, 4); g.fill();
    g.save(); g.beginPath(); g.roundRect(mx - mw / 2, my, mw, mh, 4); g.clip(); g.fillStyle = '#5a5a62'; g.beginPath(); g.moveTo(mx - mw * .35, my + mh); g.lineTo(mx - 2, my + mh * .45); g.lineTo(mx + 2, my + mh * .45); g.lineTo(mx + mw * .35, my + mh); g.fill();
    g.fillStyle = 'rgba(240,240,230,.7)'; for (let k = 0; k < 3; k++) g.fillRect(mx - .5, my + mh * (.55 + k * .14), 1, mh * .06);
    if (nt > 0){ g.fillStyle = `rgba(10,14,36,${nt * .75})`; g.fillRect(mx - mw / 2, my, mw, mh); }
    for (const c of cars) if (c.v > 0 && c.z < S.z && S.z - c.z < 4000){ const k = 1 - (S.z - c.z) / 4000, cx = mx - (c.x - S.x) * 14 * (.4 + k), cy = my + mh * (.5 + k * .25), cw = 4 + k * 16;
      g.fillStyle = c.alf ? '#6a8aa8' : '#7a7a84'; g.beginPath(); g.roundRect(cx - cw / 2, cy - cw * .3, cw, cw * .45, cw * .08); g.fill(); g.fillStyle = '#a8c0d8'; g.fillRect(cx - cw * .35, cy - cw * .3, cw * .7, cw * .18);
      const raf = c.alf && ALF.on && !ALF.pasou && Math.floor(tt * 5) % 2; for (const s of [-1, 1]){ g.fillStyle = raf ? '#ffffff' : '#e8e4c8'; g.fillRect(cx + s * cw * .36 - 1, cy, 2, 1.4); if (raf){ const gr = g.createRadialGradient(cx + s * cw * .36, cy, 0, cx + s * cw * .36, cy, 7); gr.addColorStop(0, 'rgba(255,255,240,.95)'); gr.addColorStop(1, 'rgba(255,255,240,0)'); g.fillStyle = gr; g.fillRect(cx - 12, cy - 8, 24, 16); } } }
    g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(mx - mw / 2 + 6, my); g.lineTo(mx - mw / 2 + 16, my); g.lineTo(mx - mw / 2 + 8, my + mh); g.lineTo(mx - mw / 2 - 2, my + mh); g.fill();
    g.restore();
    /* ambientador en forma de piñeiro */
    const ax = mx + 7, ay = my + mh + 4 + Math.sin(tt * 2) * .5; g.strokeStyle = '#e8e0d0'; g.lineWidth = .5; g.beginPath(); g.moveTo(mx + 3, my + mh + 1); g.lineTo(ax, ay); g.stroke();
    for (const [dy, w, c] of [[0, 3, '#3aa05a'], [3, 4, '#2e8a4c'], [6, 5, '#257a42']]){ g.fillStyle = c; g.beginPath(); g.moveTo(ax, ay + dy); g.lineTo(ax + w, ay + dy + 4); g.lineTo(ax - w, ay + dy + 4); g.closePath(); g.fill(); } g.fillStyle = '#6a4a2a'; g.fillRect(ax - .6, ay + 10, 1.2, 1.6);
    /* salpicadoiro: plástico suave con costura */
    const perfil = [[0, base + 4], [W * .3, base - 10, W * .55, base - 6], [W * .8, base - 2, W, base + 6]];
    g.beginPath(); g.moveTo(0, base + 4); g.quadraticCurveTo(W * .3, base - 10, W * .55, base - 6); g.quadraticCurveTo(W * .8, base - 2, W, base + 6); g.lineTo(W, H); g.lineTo(0, H); g.closePath();
    g.fillStyle = LG(0, base - 10, 0, H, [[0, '#3a3842'], [.12, '#24222a'], [.5, '#18171c'], [1, '#0c0b10']]); g.fill();
    g.save(); g.clip(); for (let k = 0; k < 220; k++){ const x = (k * 37.7) % W, y = base - 8 + ((k * 13.3) % (H - base + 8)); g.fillStyle = k % 2 ? 'rgba(255,255,255,.025)' : 'rgba(0,0,0,.08)'; g.fillRect(x, y, .8, .8); } g.restore();
    g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, base + 5); g.quadraticCurveTo(W * .3, base - 9, W * .55, base - 5); g.quadraticCurveTo(W * .8, base - 1, W, base + 7); g.stroke();
    g.strokeStyle = 'rgba(200,190,170,.25)'; g.setLineDash([1.6, 1.2]); g.lineWidth = .5; g.beginPath(); g.moveTo(0, base + 10); g.quadraticCurveTo(W * .3, base - 4, W * .55, base); g.quadraticCurveTo(W * .8, base + 4, W, base + 12); g.stroke(); g.setLineDash([]);
    /* reixas de ventilación */
    const reixa = (x, y, w, h) => { g.fillStyle = '#0a0a0e'; g.beginPath(); g.roundRect(x, y, w, h, 2.5); g.fill(); g.strokeStyle = '#4a4852'; g.lineWidth = .6; g.stroke(); g.strokeStyle = '#3a3842'; g.lineWidth = .8; for (let k = 1; k < 4; k++){ g.beginPath(); g.moveTo(x + 1.5, y + h * k / 4); g.lineTo(x + w - 1.5, y + h * k / 4); g.stroke(); } };
    reixa(W * .5, base + 3, W * .2, 8); reixa(W * .76, base + 7, W * .14, 8);
    /* cadro de instrumentos con visera, velocímetro analóxico e número dixital */
    const vx = W * .27, vy = base + (H - base) * .3, kmh = Math.round(S.v * KMH), L = lim(), vr = Math.min(20, (H - base) * .28);
    g.fillStyle = LG(0, vy - vr - 8, 0, vy, [[0, '#2e2c34'], [1, '#141318']]); g.beginPath(); g.moveTo(vx - vr * 2.1, vy); g.quadraticCurveTo(vx - vr * 2, vy - vr - 8, vx, vy - vr - 9); g.quadraticCurveTo(vx + vr * 2, vy - vr - 8, vx + vr * 2.1, vy); g.closePath(); g.fill();
    g.fillStyle = '#050508'; g.beginPath(); g.roundRect(vx - vr * 1.9, vy - vr - 3, vr * 3.8, vr * 2 + 4, 8); g.fill();
    const dial = (cx, r, val, max, cor, marca) => { g.fillStyle = RG(cx, vy, 1, r, [[0, '#14141a'], [1, '#08080c']]); g.beginPath(); g.arc(cx, vy, r, 0, 7); g.fill(); g.strokeStyle = '#3a3a46'; g.lineWidth = .7; g.stroke();
      for (let k = 0; k <= 10; k++){ const a = Math.PI * .75 + k / 10 * Math.PI * 1.5; g.strokeStyle = k > 8 && marca ? '#ff5a4a' : '#a8b0c8'; g.lineWidth = k % 2 ? .4 : .7; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * .78, vy + Math.sin(a) * r * .78); g.lineTo(cx + Math.cos(a) * r * .92, vy + Math.sin(a) * r * .92); g.stroke(); }
      const a = Math.PI * .75 + clamp01(val / max) * Math.PI * 1.5; g.strokeStyle = cor; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, vy); g.lineTo(cx + Math.cos(a) * r * .82, vy + Math.sin(a) * r * .82); g.stroke(); g.fillStyle = '#3a3a46'; g.beginPath(); g.arc(cx, vy, 1.4, 0, 7); g.fill(); };
    const clamp01 = v => Math.max(0, Math.min(1, v));
    dial(vx - vr * .95, vr * .85, kmh, 200, '#ff6a3a', false); dial(vx + vr * .95, vr * .62, 1 + S.v / Math.max(1, L / KMH) * 2.4 + Math.sin(tt * 9) * .05, 7, '#ff6a3a', true);
    const sobre = kmh > L * 1.05; g.fillStyle = 'rgba(5,5,8,.8)'; g.beginPath(); g.roundRect(vx - vr * 1.4, vy - vr * .62, vr * .9, vr * .5, 2); g.fill(); txt(g, String(kmh), vx - vr * .95, vy - vr * .36, vr * .4, sobre ? '#ff6a5a' : '#8affd8'); txt(g, 'km/h', vx - vr * .95, vy - vr * .02, vr * .16, '#5a8a7a', 'center', 700);
    elp(g, vx + vr * .95, vy - vr * .85, 5.6, 5.6, '#ffffff', null); elp(g, vx + vr * .95, vy - vr * .85, 4.7, 4.7, null, '#d8202a', 1.6); txt(g, String(L), vx + vr * .95, vy - vr * .83, L >= 100 ? 3.4 : 4.2, '#111');
    g.fillStyle = 'rgba(255,255,255,.05)'; g.beginPath(); g.moveTo(vx - vr * 1.8, vy - vr - 2); g.lineTo(vx, vy - vr - 2); g.lineTo(vx - vr * .6, vy + vr); g.lineTo(vx - vr * 1.9, vy + vr); g.fill();
    /* consola central: pantalla da radio, botóns, warning */
    const rx = W * .6, ry = base + (H - base) * .3;
    g.fillStyle = '#1a1920'; g.beginPath(); g.roundRect(rx - 34, ry - 12, 68, 40, 5); g.fill(); g.strokeStyle = '#3a3842'; g.lineWidth = .6; g.stroke();
    g.fillStyle = LG(0, ry - 9, 0, ry + 9, [[0, '#0e1a22'], [1, '#05080c']]); g.beginPath(); g.roundRect(rx - 30, ry - 9, 60, 18, 3); g.fill();
    const rt = S.radio < 0 ? '— radio apagada —' : RADIOS[S.radio]; txt(g, rt, rx, ry - 1.5, S.radio < 0 ? 4.4 : 5.4, S.radio === S.fav ? '#9affc0' : S.radio === S.odia ? '#ff9a8a' : '#ffd88a', 'center', 800);
    if (S.radio >= 0) for (let k = 0; k < 9; k++){ const h = 1 + Math.abs(Math.sin(tt * 7 + k * 1.3)) * 3; g.fillStyle = '#5a8a7a'; g.fillRect(rx - 18 + k * 4, ry + 7 - h, 2.4, h); }
    txt(g, fmtH(S.hora), rx + 27, ry - 5.8, 3.8, '#8a8a9a', 'right', 700);
    g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.moveTo(rx - 30, ry - 9); g.lineTo(rx - 6, ry - 9); g.lineTo(rx - 18, ry + 9); g.lineTo(rx - 30, ry + 9); g.fill();
    for (const k of [-1, 1]){ const kx = rx + k * 22, ky = ry + 18; g.fillStyle = RG(kx - 1, ky - 1, .5, 5, [[0, '#6a6a74'], [1, '#2a2a30']]); g.beginPath(); g.arc(kx, ky, 4.4, 0, 7); g.fill(); g.strokeStyle = '#a8a8b4'; g.lineWidth = .6; g.beginPath(); g.moveTo(kx, ky); g.lineTo(kx + Math.cos(tt * .3 * k) * 3.4, ky + Math.sin(tt * .3 * k) * 3.4); g.stroke(); }
    g.fillStyle = '#2a2830'; g.beginPath(); g.roundRect(rx - 7, ry + 13, 14, 9, 2); g.fill(); g.fillStyle = '#e8402a'; g.beginPath(); g.moveTo(rx, ry + 14.5); g.lineTo(rx + 4, ry + 20.5); g.lineTo(rx - 4, ry + 20.5); g.closePath(); g.fill(); g.fillStyle = '#2a2830'; g.beginPath(); g.moveTo(rx, ry + 16.5); g.lineTo(rx + 2, ry + 19.5); g.lineTo(rx - 2, ry + 19.5); g.closePath(); g.fill();
    /* volante de coiro */
    const wx = W * .27, wy = H + (H - base) * .15, wr = Math.min(W * .3, (H - base) * 1.05), giro = -segDe(S.z).curva * .09 + (S.dosX ? (inp.dx || inp.kx) * .25 : (S.xT - S.x) * .3);
    g.save(); g.translate(wx, wy); g.rotate(giro);
    g.strokeStyle = '#0a0a0e'; g.lineWidth = wr * .17; g.beginPath(); g.arc(0, 0, wr, Math.PI * 1.03, Math.PI * 1.97); g.stroke();
    g.strokeStyle = '#26252c'; g.lineWidth = wr * .1; g.beginPath(); g.arc(0, -1, wr, Math.PI * 1.06, Math.PI * 1.94); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = wr * .025; g.beginPath(); g.arc(0, -wr * .05, wr, Math.PI * 1.25, Math.PI * 1.62); g.stroke();
    g.strokeStyle = 'rgba(200,190,170,.3)'; g.setLineDash([1, 1.2]); g.lineWidth = .4; g.beginPath(); g.arc(0, 0, wr + wr * .06, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.setLineDash([]);
    /* radios e centro */
    g.fillStyle = '#18171c'; for (const s of [-1, 1]){ g.beginPath(); g.moveTo(s * wr * .95, -wr * .28); g.lineTo(s * wr * .24, -wr * .28); g.lineTo(s * wr * .24, -wr * .1); g.lineTo(s * wr * .95, -wr * .18); g.closePath(); g.fill();
      for (let k = 0; k < 2; k++){ g.fillStyle = '#3a3a44'; g.beginPath(); g.arc(s * wr * (.42 + k * .14), -wr * .2, wr * .028, 0, 7); g.fill(); } g.fillStyle = '#18171c'; }
    g.fillStyle = LG(0, -wr * .42, 0, wr * .05, [[0, '#34323a'], [1, '#141318']]); g.beginPath(); g.ellipse(0, -wr * .2, wr * .3, wr * .22, 0, 0, 7); g.fill();
    g.strokeStyle = '#a8a8b4'; g.lineWidth = .8; g.beginPath(); g.ellipse(0, -wr * .24, wr * .07, wr * .045, 0, 0, 7); g.stroke();
    /* mans de Verónica agarrando o volante (dedos por riba do aro), mangas coral con motas e puño */
    for (const s of [-1, 1]){ const a = Math.PI * 1.5 + s * .8, hx = Math.cos(a) * wr, hy = Math.sin(a) * wr, dx = s;
      g.save(); g.translate(hx, hy); g.rotate(-giro - s * .28);   /* a man séguese ao aro, o antebrazo baixa cara ao corpo de Verónica */
      /* manga */
      g.fillStyle = LG(-10, 0, 14, 0, [[0, '#ff9a6a'], [.5, '#f07a4a'], [1, '#c8562e']]); g.beginPath(); g.moveTo(-7, 7); g.quadraticCurveTo(-12, 40, -16 * dx - 4, 72); g.lineTo(20 * dx + 6, 72); g.quadraticCurveTo(14, 36, 8, 7); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(140,50,20,.45)'; g.lineWidth = .6; for (const [x0, y0, x1, y1] of [[-3, 18, 4, 24], [-6, 34, 3, 40], [2, 50, 10, 56]]){ g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + 2, (y0 + y1) / 2 - 2, x1, y1); g.stroke(); }
      g.fillStyle = '#ffd35a'; for (let k = 0; k < 7; k++){ g.beginPath(); g.arc(-6 + (k * 7.3) % 14, 14 + k * 8, 1.2, 0, 7); g.fill(); }
      g.fillStyle = '#e8683a'; g.beginPath(); g.roundRect(-8, 4, 16, 5, 2); g.fill();
      /* man: palma, dedos sobre o aro, polgar */
      g.fillStyle = LG(-7, -6, 7, 6, [[0, '#ffe2c8'], [1, '#e8b894']]); g.beginPath(); g.ellipse(0, 0, 7.2, 6.4, 0, 0, 7); g.fill();
      for (let k = 0; k < 4; k++){ const fx = -5.2 + k * 3.4; g.fillStyle = k % 2 ? '#f7d4b6' : '#f2caa8'; g.beginPath(); g.roundRect(fx - 1.6, -8.6, 3.2, 7, 1.6); g.fill(); g.fillStyle = 'rgba(255,240,230,.7)'; g.fillRect(fx - .8, -8.2, 1.6, .9); }
      g.fillStyle = '#f2c4a0'; g.beginPath(); g.ellipse(-dx * 5.4, 2.4, 2, 4.4, dx * .6, 0, 7); g.fill();
      g.strokeStyle = 'rgba(150,80,60,.45)'; g.lineWidth = .5; g.beginPath(); g.ellipse(0, 0, 7.2, 6.4, 0, 0, 7); g.stroke();
      if (s > 0){ g.strokeStyle = '#f2c14e'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 7.5, 6, Math.PI * .15, Math.PI * .85); g.stroke(); }   /* pulseira dourada */
      g.restore(); }
    g.restore();
    /* Adrián: xeonllo co pantalón azul e brazo co traxe, puño branco e o móbil na man */
    const px = W * .86, py = base + (H - base) * .6;
    g.fillStyle = LG(W * .7, H, W, H - 30, [[0, '#1e2e70'], [1, '#2f52c0']]); g.beginPath(); g.moveTo(W * .66, H); g.quadraticCurveTo(W * .74, H - (H - base) * .32, W * .9, H - (H - base) * .3); g.lineTo(W, H - (H - base) * .28); g.lineTo(W, H); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = .8; g.beginPath(); g.moveTo(W * .7, H - 2); g.quadraticCurveTo(W * .76, H - (H - base) * .28, W * .9, H - (H - base) * .27); g.stroke();
    g.save(); g.translate(px, py); g.rotate(-.18);
    g.fillStyle = LG(10, 10, 50, 60, [[0, '#4a72f0'], [.6, '#3a62e0'], [1, '#22408a']]); g.beginPath(); g.moveTo(4, 12); g.quadraticCurveTo(14, 40, 26, 64); g.lineTo(56, 64); g.quadraticCurveTo(40, 30, 20, 6); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(10,20,60,.4)'; g.lineWidth = .6; g.beginPath(); g.moveTo(14, 26); g.quadraticCurveTo(22, 28, 26, 36); g.moveTo(22, 44); g.quadraticCurveTo(30, 46, 34, 54); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(4, 12); g.lineTo(20, 6); g.lineTo(23, 10); g.lineTo(7, 16); g.closePath(); g.fill(); g.fillStyle = '#d8dce4'; g.fillRect(12, 9, 2, 2);
    /* móbil */
    g.fillStyle = '#0c0c10'; g.beginPath(); g.roundRect(-12, -22, 24, 41, 4); g.fill(); g.strokeStyle = '#4a4a56'; g.lineWidth = .7; g.stroke();
    const scg = LG(0, -19, 0, 16, [[0, waAct ? '#2a9a64' : '#2a4a8a'], [1, '#101828']]); g.fillStyle = scg; g.beginPath(); g.roundRect(-10.5, -19.5, 21, 36, 2.5); g.fill();
    g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(-8, -17, 16, 2); g.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k < 4; k++) g.fillRect(-8, -12 + k * 6, 10 + (k % 2) * 4, 3.4);
    if (waAct && Math.floor(tt * 4) % 2){ g.fillStyle = '#9affc0'; g.fillRect(-8, -12, 16, 3.4); }
    g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(-10.5, -19.5); g.lineTo(-2, -19.5); g.lineTo(-10.5, -4); g.fill();
    g.fillStyle = 'rgba(120,180,255,.18)'; g.beginPath(); g.arc(0, -4, 22, 0, 7); g.fill();
    /* dedos arredor do móbil e o polgar que toca a pantalla */
    g.fillStyle = '#f2c4a0'; g.beginPath(); g.ellipse(12, 6, 6.5, 10, -.35, 0, 7); g.fill(); g.strokeStyle = 'rgba(150,80,60,.45)'; g.lineWidth = .5; g.stroke();
    for (let k = 0; k < 3; k++){ g.fillStyle = k % 2 ? '#f2c4a0' : '#eab894'; g.beginPath(); g.roundRect(-14.5, -6 + k * 6, 4.6, 5.2, 2.2); g.fill(); }
    const pt = S.ocupado > 0 ? 0 : Math.sin(tt * 3) * 2; g.fillStyle = '#f7d0ae'; g.beginPath(); g.ellipse(6 + pt * .4, -2 + pt, 3, 6, -.7, 0, 7); g.fill(); g.strokeStyle = 'rgba(150,80,60,.45)'; g.stroke();
    g.restore();
    /* nervios de Verónica: panel de vidro con cara, corazón e barra */
    const nx = 8, ny = base + (H - base) * .8, nw = W * .4;
    g.fillStyle = 'rgba(10,8,14,.78)'; g.beginPath(); g.roundRect(nx - 3, ny - 14, nw + 33, 26, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = .7; g.stroke();
    const ex = S.manda > 0 ? 'berro' : S.nerv > 75 ? 'enfado' : S.nerv > 45 ? 'nervioso' : S.nerv < 15 ? 'risa' : null;
    g.imageSmoothingEnabled = false; g.drawImage(NPR.cara('veronica', ex, Math.floor(tt * 4) % 4), nx, ny - 12, 24, 20); g.imageSmoothingEnabled = true;
    const lat = 1 + (S.nerv / 100) * .25 * Math.max(0, Math.sin(tt * (4 + S.nerv / 12)));
    g.save(); g.translate(nx + 30, ny - 6); g.scale(lat, lat); g.fillStyle = S.nerv > 70 ? '#ff5a4a' : '#ff8aa0'; g.beginPath(); g.moveTo(0, 2.4); g.bezierCurveTo(-4, -.6, -2, -3.6, 0, -1.4); g.bezierCurveTo(2, -3.6, 4, -.6, 0, 2.4); g.fill(); g.restore();
    txt(g, 'NERVIOS', nx + 35, ny - 6, 4.6, '#c8c0e0', 'left', 800);
    g.fillStyle = '#2a2632'; g.beginPath(); g.roundRect(nx + 27, ny - 1, nw, 6, 3); g.fill();
    const gc = g.createLinearGradient(nx + 27, 0, nx + 27 + nw, 0); gc.addColorStop(0, '#5ad88a'); gc.addColorStop(.55, '#ffd23a'); gc.addColorStop(1, '#ff4a3a'); g.fillStyle = gc; g.beginPath(); g.roundRect(nx + 27, ny - 1, Math.max(3, nw * S.nerv / 100), 6, 3); g.fill();
    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(nx + 29, ny - .2, Math.max(0, nw * S.nerv / 100 - 4), 1);
    if (S.nerv > 80 && Math.floor(tt * 6) % 2){ g.strokeStyle = '#ff6a5a'; g.lineWidth = 1; g.beginPath(); g.roundRect(nx + 26.5, ny - 1.5, nw + 1, 7, 3.5); g.stroke(); }
    g.restore();
  }
  function globo(base){
    if (!S.fala) return; const F = S.fala, x0 = 6, y0 = 40, w = W - 12;
    g.font = 'bold 8.5px "Atkinson Hyperlegible", system-ui, sans-serif'; const pal = F.txt.split(' '), lns = []; let l = '';
    for (const p of pal){ const s = l ? l + ' ' + p : p; if (g.measureText(s).width > w - 44 && l){ lns.push(l); l = p; } else l = s; } lns.push(l);
    const h = Math.max(30, lns.length * 10 + 14);
    g.fillStyle = F.quen === 'veronica' ? 'rgba(255,240,228,.95)' : F.quen === 'adrian' ? 'rgba(228,238,255,.95)' : 'rgba(236,255,236,.95)'; g.strokeStyle = 'rgba(30,20,40,.8)'; g.lineWidth = .8; g.beginPath(); g.roundRect(x0, y0, w, h, 7); g.fill(); g.stroke();
    g.imageSmoothingEnabled = false; g.drawImage(NPR.cara(F.quen, null, Math.floor(S.t * 4) % 4), x0 + 4, y0 + 4, 28, 23); g.imageSmoothingEnabled = true;
    const nome = {veronica: 'VERÓNICA', adrian: 'ADRIÁN', iris: 'IRIS', aurea: 'ÁUREA', guillermo: 'GUILLERMO', isidro: 'ISIDRO', sofia: 'SOFÍA', alfonso: 'ALFONSO'}[F.quen] || '';
    txt(g, nome, x0 + 36, y0 + 7, 5.4, '#8a5a3a', 'left', 900);
    g.font = 'bold 8.5px "Atkinson Hyperlegible", system-ui, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1a1420'; lns.forEach((s, i) => g.fillText(s, x0 + 36, y0 + 18 + i * 10));
  }
  function debuxar(tt){
    g.setTransform(3, 0, 0, 3, 0, 0); g.imageSmoothingEnabled = true;
    const base = Math.round(H * .74), hz = Math.round(base * .5 + Math.max(-6, Math.min(6, S.pitch)));
    anoitecer(); ceo(hz);
    const lista = estrada(hz, base + 30);
    obxectos(lista);
    faros(hz, base);
    brilloRadar();
    if (S.flash > 0){ g.fillStyle = `rgba(255,255,255,${S.flash * 1.6})`; g.fillRect(0, 0, W, base); }
    if (S.recalc > 0){ g.fillStyle = `rgba(255,176,74,${Math.min(.25, S.recalc * .1)})`; g.fillRect(0, 0, W, base); }
    if (S.manda > 0){ g.fillStyle = `rgba(255,60,40,${.08 + .06 * Math.sin(tt * 10)})`; g.fillRect(0, 0, W, base); }
    interior(base, tt);
    if (nt > 0){ g.fillStyle = `rgba(8,10,28,${nt * (.3 - .12 * (S.urb || 0))})`; g.fillRect(0, 0, W, H); }
    globo(base);
    /* rótulos e puntos */
    if (S.banner){ const b = S.banner, a = Math.min(1, b.t * 2); g.globalAlpha = a; g.font = `900 ${Math.round(Math.min(W * .075, 18))}px "Baloo 2", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const y = base * .58; g.lineWidth = 4; g.strokeStyle = 'rgba(10,8,20,.85)'; g.strokeText(b.txt, W / 2, y); g.fillStyle = b.cor || '#fff6d0'; g.fillText(b.txt, W / 2, y); g.globalAlpha = 1; }
    pops.forEach((p, i) => { const a = Math.min(1, p.k * 2); g.globalAlpha = a; txt(g, p.t, W / 2 + 40, base * .45 - (1.2 - p.k) * 30 - i * 10, 9, p.c); g.globalAlpha = 1; });
    if (S.fase === 'conta'){ const n = Math.ceil(S.contaT - .2); g.font = `900 ${Math.round(H * .14)}px "Baloo 2", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = 'rgba(10,8,20,.85)';
      const s = n > 0 ? String(n) : 'XA!'; g.strokeText(s, W / 2, base * .55); g.fillStyle = '#ffd23a'; g.fillText(s, W / 2, base * .55); }
    if (S.ocupado > 0){ txt(g, '🎧 escoitando o audio de Iris…', W * .62, base - 6, 6, '#9affc0', 'center', 800); }
  }
  function hud(){ $h('h-hora').textContent = fmtH(S.hora); $h('h-hora').style.color = S.hora > N.limite ? '#ff6a5a' : S.hora > N.limite - 6 ? '#ffb04a' : ''; $h('h-mul').textContent = S.multas; $h('h-pts').textContent = Math.round(S.pts); }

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
    const tarde = Math.round(S.hora - N.limite), sobra = Math.max(0, Math.round(N.limite - S.hora));
    if (!ok){ api.fin({ok: false, titulo: 'Chegastes tarde á cea!', detalle: [`Hora de chegada: ${fmtH(S.hora)} (${tarde} min tarde)`, `Multas: ${S.multas}`, 'Truco: segue o GPS nos cruces, avisa dos radares e non deixes que Verónica se poña nerviosa: cando estoupa, xa non che fai caso.']}); return; }
    const premio = !S.multas && S.limons, puntos = Math.round(S.pts + sobra * 30 + (S.multas ? 0 : 200) + (premio ? 300 : 0) + Math.max(0, 60 - S.nerv) * 2);
    api.fin({ok: true, med: [!S.multas, !!S.limons], puntos, tarta: S.limons, titulo: 'Chegastes a Trivi a tempo!', detalle: [`Hora de chegada: ${fmtH(S.hora)} (sobran ${sobra} min, +${sobra * 30})`, S.multas ? `Multas: ${S.multas}` : 'Sen ningunha multa! (+200)', `Nervios de Verónica ao chegar: ${Math.round(S.nerv)} %`, S.limons ? 'E traedes a tarta de almendra da Confitería Montse!' : null, premio ? '🏆 Premio copiloto perfecto: sen multas e coa tarta! (+300)' : null, ALF.n ? `Alfonso tivo que intentalo ${ALF.n + 1} veces` : null].filter(Boolean)});
  }
  let run = true, raf = 0, last = 0;
  function loop(ts){
    if (!run) return;
    const dt = Math.min(.05, last ? (ts - last) / 1000 : 0); last = ts;
    try { if (!pausa) actualizar(dt); debuxar(ts / 1000); } catch (e){ console.error(e); if (!S.erroVisto){ S.erroVisto = true; di('adrian', 'Erro: ' + (e && e.message || e), 9); } }
    raf = NP.cadro(loop);
  }
  function limpar(){ run = false; cancelAnimationFrame(raf); roP.disconnect(); removeEventListener('resize', encaixar); removeEventListener('keydown', kd); removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', vis); }
  if (window.__debug) window.__f10 = {S, cars, RADARES, CRUCES, XEO, ALF, FROIT, WAS, segs, META, avisar, calma, elixe, respondeWA, comeza, inp, get wa(){ return waAct; }};
  hud();
  raf = NP.cadro(loop);
  return {stop: limpar};
};
NP.xogos[10].axuda = '<b>Obxectivo:</b> chegar a Trivi a tempo, sen multas e coa Verónica tranquila (e coa tarta, se a piden).<br><b>Como:</b> preme AVISAR cos radares, coa furgoneta no xeo e coas ráfagas de Alfonso. No GPS, preme a frecha boa. Responde aos WhatsApps e calma a Verónica coa radio, os polvoróns e as bromas.<br><b>2 xogadores:</b> un conduce e o outro leva o móbil.<br><b>Teclado:</b> Z (avisar), frechas (GPS), R (radio), P (polvorón), B (broma), 1 e 2 (responder).';
NP.xogos[10].niveis = {facil: 'Ata as 21:05, pouco tráfico e radares fáciles de ver', normal: 'Ata as 21:00, tráfico de Nadal', dificil: 'Ata as 20:57, máis tráfico e radares móbiles sen sinal'};
}

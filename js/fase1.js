/* Fase 1 — Verónica: ao traballo en Caldas sen multas */
{
const W = 144, H = 240, PY = 196;           // tamaño lóxico e posición do coche
const ROAD = {l: 24, c: 50, r: 120};          // carril contrario 24-50, liña 50-54, os nosos 54-120
const ZONAS = [[0, 600, 50], [600, 2200, 90], [2200, 3800, 120], [3800, 4600, 90], [4600, 5200, 50]];
const TOTAL = 5200;
const RADARES = [380, 1450, 2750, 3450, 4250, 4950];
const CAFES = [250, 900, 1700, 2500, 3300, 4100, 4800];
/* obras (carril dereito cortado e límite 50) e radar móbil: sitio distinto en cada partida */
const OBRAS = {d0: 0, d1: 0}, MOVIL = [];
const enObras = d => d > OBRAS.d0 - 20 && d < OBRAS.d1;
const limite = d => { if (enObras(d)) return 50; for (const z of ZONAS) if (d < z[1]) return z[2]; return 50; };
/* onde están os conos: o borde esquerdo do carril pechado (con remate en diagonal ao principio e ao final) */
const conoX = d => d < OBRAS.d0 || d > OBRAS.d1 ? 999 : d < OBRAS.d0 + 50 ? 120 - (d - OBRAS.d0) / 50 * 34 : d > OBRAS.d1 - 40 ? 86 + (d - (OBRAS.d1 - 40)) / 40 * 34 : 86;
const DIG = {0:'111101101101111',1:'010110010010111',2:'111001111100111',3:'111001111001111',4:'101101111001001',5:'111100111001111',6:'111100111101111',7:'111001001001001',8:'111101111101111',9:'111101111001111'};
const hash = n => { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };
const COR_COCHES = ['#d0453a', '#e8e2d4', '#3a3f4a', '#5b8f4a', '#c9a227', '#8a4fa0'];

const NIV = {
  facil:   {ini: 40, rit: .2, tol: 10, traf: 1.6, maxT: 2, vmax: 26, avisa: true,  extra: []},
  normal:  {ini: 40, rit: .222, tol: 5,  traf: 1,   maxT: 3, vmax: 30, avisa: false, extra: []},
  dificil: {ini: 40, rit: .25, tol: 2,  traf: .7,  maxT: 4, vmax: 32, avisa: false, extra: [1900, 3100, 4600]},
};
NP.xogos[1] = function(cont, api){
  const N = NP.marxe(NIV[api.nivel] || NIV.normal, api, (k, n) => ({rit: n.rit / k, tol: n.tol + 3}));
  OBRAS.d0 = 1000 + Math.random() * 500 | 0; OBRAS.d1 = OBRAS.d0 + 300;
  MOVIL.length = 0; MOVIL.push(2300 + Math.random() * 1300 | 0); if (api.nivel === 'dificil') MOVIL.push(OBRAS.d0 + 120 + Math.random() * 120 | 0);   /* en Difícil, outro dentro das obras */
  const RAD = RADARES.concat(N.extra).filter(r => !enObras(r)).concat(MOVIL).sort((a, b) => a - b), avisados = new Set();
  cont.innerHTML = `
    <div class="hud">
      <div><small>Hora</small><b id="h-hora">7:40</b></div>
      <div><small>Velocidade</small><b id="h-vel">0</b><small class="kmh">km/h</small></div>
      <div class="lim"><span id="h-lim">50</span></div>
      <div><small>Multas</small><b id="h-mul" class="mul"><i></i><i></i><i></i></b></div>
    </div>
    <div class="velo" id="h-velo"><div class="vbar"><i id="v-fill"></i><b id="v-lim"></b></div><p id="v-txt">Vas a 0 km/h · Límite 50</p></div>
    <div class="ruta"><span>Casa</span><div class="barra"><i id="h-bar"></i></div><span>Caldas</span></div>
    <div class="pantalla"><div class="lenzo"><canvas width="${W * 4}" height="${H * 4}" aria-label="Estrada camiño de Caldas de Reis"></canvas><div class="aviso" id="h-aviso" aria-live="polite"></div>
      <div class="globo" id="h-globo" aria-hidden="true"><img class="px" alt=""><b class="dito"></b></div></div></div>
    <div class="mandos2 cruz1">
      <div class="dpad" id="p-cruz" aria-label="Cruceta: arriba acelera, abaixo frea, esquerda e dereita xiran"><i class="u"></i><i class="r"></i><i class="d"></i><i class="l"></i><span class="c"></span></div>
    </div>`;
  const cv = cont.querySelector('canvas'), g = cv.getContext('2d');
  const $h = id => cont.querySelector('#' + id);
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };

  const LXO = 54; const noite = document.createElement('canvas'); noite.width = W * 2; noite.height = H * 2; const lerpN = (a, b, k) => a + (b - a) * k;
  const S = {fumes: [], fumeT: 0, d: 0, v: 0, x: 96, min: N.ini, multas: 0, golpes: 0, cafes: 0, radar: 0, golpeT: 0, flash: 0, fin: false,
    trafico: [], contra: [], marcas: [], spawnT: 1.2, contraT: 1, moncha: false, guillermo: false, cafesTomados: new Set()};
  const k = {l: false, r: false, a: false, b: false};
  if (window.__debug){ window.__f1 = S; window.__f1o = {OBRAS, MOVIL}; }

  let avisoT = 0;
  function aviso(t, cls = ''){ NP.son && NP.son.aviso(cls); const a = $h('h-aviso'); a.textContent = t; a.className = 'aviso on ' + cls; avisoT = 1.6; }

  /* ---- entrada ---- */
  /* mandos unificados: frechas = dirección; azul (Z / Intro) = acelerar; vermello (X / Espazo) = frear */
  const teclas = {ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'a', ArrowDown: 'b', a: 'l', d: 'r', w: 'a', s: 'b', z: 'a', Z: 'a', Enter: 'a', x: 'b', X: 'b', ' ': 'b'};
  const kd = e => { const m = teclas[e.key]; if (m){ k[m] = true; e.preventDefault(); } };
  const ku = e => { const m = teclas[e.key]; if (m){ k[m] = false; e.preventDefault(); } };
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  /* unha soa cruceta de 8 direccións: ▲ acelera, ▼ frea, ◀ ▶ xiran e as diagonais combinan; as diagonais son anchas para collelas ben */
  { const el = $h('p-cruz'); let id = null;
    const pon = e => { const r = el.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5, m = Math.hypot(dx, dy);
      const h = m > .1 && Math.abs(dx) > Math.abs(dy) * .42, v = m > .1 && Math.abs(dy) > Math.abs(dx) * .42;
      k.l = h && dx < 0; k.r = h && dx > 0; k.a = v && dy < 0; k.b = v && dy > 0; k.dir = null;
      el.className = 'dpad' + (k.a ? ' u' : '') + (k.b ? ' d' : '') + (k.l ? ' l' : '') + (k.r ? ' r' : ''); };
    const solta = () => { id = null; k.l = k.r = k.a = k.b = false; el.className = 'dpad'; };
    el.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; try { el.setPointerCapture(id); } catch(_){} pon(e); });
    el.addEventListener('pointermove', e => { if (e.pointerId === id) pon(e); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(ev, e => { if (e.pointerId === id) solta(); });
    el.addEventListener('contextmenu', e => e.preventDefault()); }
  /* globo coa cara de Verónica tras cada multa (no lado do carril contrario, sen tapar o coche) */
  let globoT = 0, globoFr = [], globoI = 0, globoAc = 0;
  const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function globo(n){
    const ex = ['nervioso', 'enfado', 'susto'][Math.min(n, 3) - 1];
    globoFr = [0, 1, 2, 3].map(f => NPR.cara('veronica', ex, f).toDataURL()); globoI = 0; globoAc = 0;
    const gl = $h('h-globo'); gl.querySelector('img').src = globoFr[0];
    gl.querySelector('.dito').textContent = '';
    gl.className = 'globo on m' + n + (calma ? '' : ' anima'); globoT = 2.8;
  }
  /* globo de quen recibe o golpe (Guillermo) */
  function globoQuen(id, txt, pose){
    globoFr = [0, 1, 2, 3].map(f => NPR.cara(id, 'berro', f, pose).toDataURL()); globoI = 0; globoAc = 0;
    const gl = $h('h-globo'); gl.querySelector('img').src = globoFr[0]; gl.querySelector('.dito').textContent = txt;
    gl.className = 'globo on m2 con-texto' + (calma ? '' : ' anima'); globoT = 2.8;
  }
  /* encaixar a estrada no espazo dispoñible sen deformala */
  const pant = cont.querySelector('.pantalla'), lenzo = cont.querySelector('.lenzo');
  const encaixar = () => {
    if (!document.body.classList.contains('xogando')){ lenzo.style.width = lenzo.style.height = ''; return; }
    const w = pant.clientWidth, h = pant.clientHeight; if (!w || !h) return;
    const lw = Math.min(w, h * W / H); lenzo.style.width = Math.floor(lw) + 'px'; lenzo.style.height = Math.floor(lw * H / W) + 'px';
  };
  const roP = new ResizeObserver(encaixar); roP.observe(pant); addEventListener('resize', encaixar); encaixar();
  let pausa = false;
  const vis = () => { pausa = document.hidden; };
  document.addEventListener('visibilitychange', vis);

  /* ---- debuxo: pixel art a dobre detalle (estilo 32 bits), suavizado e con contorno marrón, nun lenzo a 4× ---- */
  const mk = NPR.mk, esc = NPR.esc, cla = NPR.cla, X = 4;
  const SP = {};
  const hd = (key, f) => SP[key] || (SP[key] = (() => { const a = NPR.x2(f()); a.w2 = a.width / X; a.h2 = a.height / X; return a; })());
  const D = (sp, x, y) => g.drawImage(sp, Math.round(x * X) / X, Math.round(y * X) / X, sp.w2, sp.h2);
  const elip = (R, cx, cy, rx, ry, fn) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++){ const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry, dd = nx * nx + ny * ny; if (dd <= 1){ const c = fn(nx, ny, dd); if (c) R(x, y, 1, 1, c); } } };
  const voltea = c => { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const q = o.getContext('2d'); q.translate(0, c.height); q.scale(1, -1); q.drawImage(c, 0, 0); return o; };
  const hi = n => ((n * 2654435761) >>> 0) % 97;
  /* coche visto desde arriba: capó, parabrisas con reflexos, teito, xanela traseira, faros e pilotos */
  const carro = c => mk(28, 44, R => {
    const l = cla(c, .25), l2 = cla(c, .5), d = esc(c, .2), d2 = esc(c, .42), vid = '#1e2c44', vl = '#4a6a96', br = '#a8d0f4';
    for (const y of [6, 31]){ R(1, y, 3, 8, '#18181c'); R(24, y, 3, 8, '#18181c'); R(1, y + 1, 1, 6, '#3a3a42'); R(26, y + 1, 1, 6, '#3a3a42'); }
    for (let y = 0; y < 44; y++){ const ins = y < 3 ? 3 - y : y > 40 ? y - 40 : 0; R(3 + ins, y, 22 - 2 * ins, 1, c); }
    R(3, 4, 1, 36, l); R(4, 3, 1, 38, cla(c, .12)); R(24, 4, 1, 36, d2); R(23, 3, 1, 38, d);
    R(6, 2, 16, 10, cla(c, .06)); R(13, 3, 2, 8, l); R(8, 3, 1, 8, l); R(19, 3, 1, 8, d);
    R(4, 0, 5, 2, '#fff4c0'); R(19, 0, 5, 2, '#fff4c0'); R(5, 0, 2, 1, '#ffffff'); R(21, 0, 2, 1, '#ffffff'); R(10, 0, 8, 1, d2);
    for (let y = 12; y < 19; y++){ const i = Math.round((y - 12) * .4); R(5 + i, y, 18 - 2 * i, 1, y < 14 ? vl : vid); }
    R(8, 13, 2, 1, br); R(9, 14, 2, 1, br); R(10, 15, 2, 1, br); R(17, 13, 1, 1, br);
    R(7, 19, 14, 12, l); R(8, 20, 12, 10, cla(c, .32)); R(8, 20, 12, 1, l2); R(20, 20, 1, 10, c);
    R(5, 19, 2, 12, vid); R(21, 19, 2, 12, vid); R(5, 20, 1, 4, vl); R(21, 20, 1, 4, vl);
    for (let y = 31; y < 36; y++){ const i = Math.round((35 - y) * .4); R(6 + i, y, 16 - 2 * i, 1, vid); } R(8, 32, 3, 1, vl);
    R(6, 36, 16, 5, cla(c, .04)); R(6, 36, 16, 1, l);
    R(4, 41, 5, 2, '#d8202a'); R(19, 41, 5, 2, '#d8202a'); R(5, 41, 2, 1, '#ff6a5a'); R(11, 41, 6, 2, '#f0f0e4');
    R(0, 13, 3, 2, c); R(25, 13, 3, 2, d); R(0, 13, 1, 1, l);
  });
  const cocheS = (cor, abaixo) => hd('c' + cor + abaixo, () => abaixo ? voltea(carro(cor)) : carro(cor));
  /* furgoneta branca no sentido contrario, con raias azuis */
  const furgoS = () => hd('furgo', () => voltea(mk(32, 56, R => {
    const c = '#f4f4f0', d = '#c8c8c0';
    for (const y of [6, 42]){ R(1, y, 3, 8, '#18181c'); R(28, y, 3, 8, '#18181c'); }
    R(3, 0, 26, 56, c); R(28, 1, 1, 54, d); R(3, 1, 1, 54, '#ffffff');
    R(4, 0, 5, 2, '#fff4c0'); R(23, 0, 5, 2, '#fff4c0'); R(11, 0, 10, 2, '#b8b8b0');
    for (let y = 3; y < 9; y++) R(5, y, 22, 1, y < 5 ? '#4a6a96' : '#1e2c44'); R(8, 4, 4, 1, '#a8d0f4');
    R(5, 10, 22, 43, '#e8eef2'); R(6, 12, 20, 39, '#f8fbfc');
    for (const y of [16, 26, 36]){ R(6, y, 20, 3, '#3a8fd0'); R(6, y, 20, 1, '#6ab0f0'); }
    R(3, 53, 26, 3, d); R(15, 53, 1, 3, '#a8a8a0'); R(4, 54, 4, 2, '#d8202a'); R(24, 54, 4, 2, '#d8202a');
    R(0, 9, 3, 2, c); R(29, 9, 3, 2, d);
  })));
  /* furgoneta gris de Guillermo, cos sacos de xeo na baca */
  const furgoG = () => hd('furgoG', () => mk(28, 48, R => {
    const c = '#9a9ea8', l = cla(c, .3), d = esc(c, .25);
    for (const y of [5, 36]){ R(1, y, 3, 8, '#18181c'); R(24, y, 3, 8, '#18181c'); }
    R(3, 0, 22, 48, c); R(4, 0, 20, 1, l); R(3, 1, 1, 46, l); R(24, 1, 1, 46, d);
    R(4, 0, 4, 2, '#fff4c0'); R(20, 0, 4, 2, '#fff4c0'); R(10, 0, 8, 2, esc(c, .4));
    R(5, 3, 18, 5, cla(c, .08));
    for (let y = 8; y < 13; y++) R(5, y, 18, 1, y < 10 ? '#4a6a96' : '#1e2c44'); R(8, 9, 3, 1, '#a8d0f4');
    R(5, 13, 18, 32, l); R(6, 14, 16, 30, cla(c, .38)); for (let y = 16; y < 44; y += 4) R(6, y, 16, 1, c);
    for (const [x, y] of [[7, 18], [14, 19], [8, 27], [15, 28], [10, 36]]){ R(x, y, 6, 6, '#cfe8ff'); R(x, y, 6, 1, '#ffffff'); R(x + 5, y + 1, 1, 5, '#9ac4ea'); R(x + 2, y - 1, 2, 1, '#3a8ae8'); }
    R(3, 45, 22, 3, d); R(13, 45, 1, 3, esc(c, .4)); R(4, 46, 4, 2, '#d8202a'); R(20, 46, 4, 2, '#d8202a');
    R(0, 9, 3, 2, c); R(25, 9, 3, 2, d);
  }));
  /* a paisaxe galega: piñeiro, carballo, parra de albariño, hórreo, casa, muro de pedra, cruceiro e farola */
  const DEC = [
    () => mk(28, 36, R => { const a = '#1a5a32', b = '#2a7a44', c = '#4aa860', d = '#123e22';
      R(12, 29, 4, 7, '#6b3a22'); R(12, 29, 1, 7, '#8a4f2c');
      for (let t = 0; t < 4; t++){ const y0 = 2 + t * 7, h = 9, w0 = 5 + t * 2.6; for (let y = 0; y < h; y++){ const ww = Math.max(1, Math.round(w0 * (y + 1) / h)); R(14 - ww, y0 + y, ww * 2, 1, y > h - 3 ? a : b); R(14 - ww, y0 + y, Math.max(1, ww >> 1), 1, c); R(14 + ww - 1, y0 + y, 1, 1, d); } }
      R(13, 0, 2, 3, c); }),
    () => mk(32, 34, R => { R(14, 24, 4, 10, '#6b3a22'); R(14, 24, 1, 10, '#8a4f2c'); R(12, 32, 8, 2, '#5a3018');
      for (const [x, y, r, c] of [[16, 14, 11, '#2a6e34'], [9, 16, 7, '#2e7a3a'], [23, 16, 7, '#2a6e34'], [16, 9, 8, '#3f9a48'], [11, 11, 5, '#3f9a48'], [21, 12, 5, '#3a8e42'], [13, 7, 4, '#5ab85a'], [19, 8, 3, '#4cae52']])
        elip(R, x, y, r, r * .9, (nx, ny) => nx * .6 + ny * .8 < -.5 ? cla(c, .25) : nx * .6 + ny * .8 > .6 ? esc(c, .2) : c);
      for (const [x, y] of [[10, 10], [14, 6], [20, 9], [24, 14], [8, 16]]) R(x, y, 2, 1, '#7ad07a'); }),
    () => mk(32, 30, R => { for (const x of [2, 15, 28]){ R(x, 0, 3, 30, '#b8b0a0'); R(x, 0, 1, 30, '#d8d0c0'); R(x + 2, 0, 1, 30, '#8a8478'); }
      for (const y of [2, 12, 22]){ R(0, y + 2, 32, 1, '#6a5a4a'); for (let x = 0; x < 32; x += 2){ const h = (x * 7 + y * 13) % 11; R(x, y + (h % 2), 2, 5 - (h % 2), h % 3 ? '#3f8a34' : '#4fa040'); if (h % 5 === 0) R(x, y, 1, 1, '#7ad060'); }
        for (const x of [5, 11, 20, 25]){ R(x, y + 5, 3, 3, '#a8b838'); R(x + 1, y + 8, 1, 1, '#a8b838'); R(x, y + 5, 1, 1, '#e0e880'); } } }),
    () => mk(30, 32, R => { const gr = '#b8b4aa', gd = '#8a867c', gl = '#d8d4ca';
      for (const x of [3, 13, 23]){ R(x, 24, 4, 8, gr); R(x, 24, 1, 8, gl); R(x + 3, 24, 1, 8, gd); R(x - 1, 22, 6, 2, gl); R(x - 1, 23, 6, 1, gd); }
      R(1, 10, 28, 12, '#cfc6b4'); R(1, 10, 28, 1, gl); R(1, 21, 28, 1, gd); for (let x = 3; x < 28; x += 3) R(x, 11, 1, 10, '#6a5a48');
      R(0, 9, 30, 1, gd); R(0, 4, 30, 6, '#c4572e'); R(0, 4, 30, 1, '#e07a4a'); for (let x = 1; x < 30; x += 3) R(x, 5, 1, 4, '#a8441e'); R(0, 9, 30, 1, '#8a3418');
      R(2, 0, 1, 4, gl); R(1, 1, 3, 1, gl); R(26, 1, 2, 3, gl); R(26, 0, 2, 1, '#ffffff'); }),
    () => mk(32, 32, R => { const pa = '#f4efe4', pd = '#d8d0c0', gr = '#b8b4aa';
      R(2, 10, 28, 22, pa); R(24, 10, 3, 22, pd); R(2, 10, 3, 22, gr); R(27, 10, 3, 22, '#a8a49a'); for (let y = 12; y < 30; y += 4){ R(2, y, 3, 1, '#9a968c'); R(27, y + 2, 3, 1, '#8a867c'); }
      R(2, 29, 28, 3, gr); R(2, 29, 28, 1, '#d0ccc2');
      R(0, 3, 32, 8, '#c4572e'); for (let y = 4; y < 11; y += 2) R(0, y, 32, 1, y % 4 === 0 ? '#d8643a' : '#b84c26'); R(0, 10, 32, 1, '#8a3418'); R(0, 3, 32, 1, '#e8804a');
      R(22, 0, 4, 4, gr); R(22, 0, 4, 1, '#d0ccc2');
      for (const x of [7, 20]){ R(x, 13, 6, 7, '#5a3a22'); R(x + 1, 14, 4, 5, '#ffd76a'); R(x + 1, 14, 2, 5, '#ffe9a6'); R(x + 3, 14, 1, 5, '#5a3a22'); R(x - 2, 13, 2, 7, '#2a7a4a'); R(x + 6, 13, 2, 7, '#2a7a4a'); R(x - 1, 20, 8, 2, '#8a5a32'); R(x, 19, 2, 1, '#e8303a'); R(x + 3, 19, 1, 1, '#f6c21c'); R(x + 5, 19, 1, 1, '#ff7ab0'); }
      R(13, 22, 6, 7, '#6b3a22'); R(14, 23, 4, 6, '#8a4a2a'); R(17, 26, 1, 1, '#f2c14e'); }),
    () => mk(32, 8, R => { R(0, 0, 32, 8, '#8a867c'); for (let row = 0; row < 2; row++) for (let x = row ? -3 : 0; x < 32; x += 6){ const x0 = Math.max(0, x), w0 = Math.min(5, 32 - x0, x + 5 - x0); R(x0, row * 4, w0, 3, ((x + row * 3) % 4) ? '#b8b4aa' : '#c8c4ba'); R(x0, row * 4, w0, 1, '#d8d4ca'); }
      R(0, 7, 32, 1, '#6a665c'); R(4, 0, 3, 1, '#6a9a4a'); R(20, 0, 4, 1, '#6a9a4a'); }),
    () => mk(16, 30, R => { const gr = '#b8b4aa', gl = '#d8d4ca', gd = '#8a867c';
      R(1, 26, 14, 4, gr); R(1, 26, 14, 1, gl); R(3, 23, 10, 3, gr); R(3, 23, 10, 1, gl); R(5, 21, 6, 2, gl);
      R(7, 6, 2, 15, gr); R(7, 6, 1, 15, gl); R(6, 12, 4, 1, gd);
      R(7, 0, 2, 8, gl); R(4, 2, 8, 2, gl); R(4, 3, 8, 1, gd); R(7, 1, 2, 1, '#ffffff'); R(10, 26, 2, 1, '#6a9a4a'); }),
    () => mk(12, 32, R => { R(5, 6, 2, 24, '#2a4a3a'); R(5, 6, 1, 24, '#4a6a5a'); R(3, 29, 6, 3, '#2a3a32'); R(1, 0, 10, 3, '#2a4a3a'); R(2, 3, 8, 4, '#3a5a4a'); R(3, 4, 6, 2, '#fff2b0'); R(3, 4, 2, 1, '#ffffff'); R(6, 1, 1, 1, '#6a8a7a'); }),
  ];
  const decS = i => hd('d' + i, DEC[i]);
  const sinalS = n => hd('s' + n, () => mk(28, 44, R => { R(13, 26, 2, 18, '#8a8a92'); R(13, 26, 1, 18, '#b8b8c0');
    elip(R, 14, 13.5, 13.5, 13.5, (nx, ny, dd) => dd > .55 ? (nx * .5 + ny * .7 < -.3 ? '#f04a4a' : '#c81e1e') : (nx * .5 + ny * .7 < -.45 ? '#ffffff' : '#f4f4f0'));
    const s = String(n).split(''), w = s.length * 7 - 1; s.forEach((ch, i) => { const p = DIG[ch]; for (let j = 0; j < 15; j++) if (p[j] === '1') R(Math.round(14 - w / 2) + i * 7 + (j % 3) * 2, 9 + (j / 3 | 0) * 2, 2, 2, '#1a1a1a'); }); }));
  const radarS = () => hd('radar', () => mk(16, 32, R => { R(5, 12, 2, 20, '#6a6a72'); R(9, 12, 2, 20, '#6a6a72'); R(5, 12, 1, 20, '#9a9aa2'); R(4, 30, 8, 2, '#5a5a62');
    R(0, 0, 16, 13, '#2c2f36'); R(0, 0, 16, 1, '#4a4e58'); R(15, 1, 1, 12, '#1a1c20'); R(1, 2, 8, 8, '#1a1a1e'); elip(R, 5, 6, 3, 3, (nx, ny) => nx + ny < -.6 ? '#c8e0f4' : '#5a8ab8'); R(3, 4, 1, 1, '#ffffff');
    R(10, 2, 4, 9, '#f6c21c'); R(10, 2, 4, 1, '#ffe066'); for (let y = 4; y < 11; y += 3) R(10, y, 4, 1, '#1a1a1a'); }));
  const cafeS = () => hd('cafe', () => mk(14, 16, R => { elip(R, 7, 13, 7, 2.6, (nx, ny) => ny < 0 ? '#ffffff' : '#d8d4cc'); R(2, 5, 9, 8, '#f8f6f0'); R(9, 5, 2, 8, '#d8d4cc'); R(2, 5, 2, 8, '#ffffff');
    elip(R, 6.5, 5, 4.5, 1.6, () => '#6b3a1e'); R(4, 4, 3, 1, '#9a5a30'); R(11, 7, 2, 4, '#f0ece4'); R(12, 8, 1, 2, '#d8d4cc'); R(3, 10, 7, 1, '#e8303a'); }));
  /* texturas de asfalto e de herba, pintadas unha soa vez e desprazadas coa estrada */
  const textura = (w, h, base, cores, n, extra) => { const c = document.createElement('canvas'); c.width = w * X; c.height = h * X; const q = c.getContext('2d'); q.fillStyle = base; q.fillRect(0, 0, c.width, c.height);
    let s = 7; const rr = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++){ const x = rr() * c.width | 0, y = rr() * c.height | 0, v = rr(); q.fillStyle = cores[Math.floor(v * cores.length)]; q.fillRect(x, y, 2 + (v > .93 ? 2 : 0), 2); }
    if (extra) extra(q, rr); return c; };
  const ASF = textura(96, 64, '#55565f', ['#4c4d56', '#4c4d56', '#5e5f68', '#626370', '#6a6b74'], 1500, (q) => {
    q.strokeStyle = 'rgba(30,30,36,.35)'; q.lineWidth = 2; q.beginPath(); q.moveTo(40 * X, 30 * X); q.lineTo(44 * X, 33 * X); q.lineTo(43 * X, 37 * X); q.lineTo(47 * X, 40 * X); q.stroke(); });
  const HERBA = textura(144, 64, '#5aa84a', ['#52a044', '#62b152', '#4e9a40', '#6ab858'], 2600, (q, rr) => {
    for (let i = 0; i < 70; i++){ const x = rr() * 144 * X | 0, y = rr() * 64 * X | 0; q.fillStyle = '#3e8a34'; q.fillRect(x, y, 2, 6); q.fillRect(x + 3, y - 2, 2, 8); q.fillRect(x + 6, y, 2, 6); q.fillStyle = '#7ac868'; q.fillRect(x + 3, y - 2, 2, 2); }
    for (let i = 0; i < 26; i++){ const x = rr() * 144 * X | 0, y = rr() * 64 * X | 0, c = ['#ffffff', '#f6d23c', '#ff9ac0', '#b8a0ff'][i % 4]; q.fillStyle = c; q.fillRect(x, y, 4, 4); q.fillStyle = '#f6c21c'; q.fillRect(x + 1, y + 1, 2, 2); } });
  const CEBRAS = [170, 470, 4720, 5020];
  /* as beiras da pantalla, fóra do lenzo, seguen a mesma herba: móvese coa estrada e aclara co amencer */
  const urlH = HERBA.toDataURL(); let corB = '';
  function beiras(){
    const cw = pant.clientWidth, lw = lenzo.offsetWidth; if (cw - lw < 3) return;
    const e = lw / W, k = Math.max(0, Math.min(1, (S.min - 40) / 20)), n = .66 * Math.pow(1 - k, 1.15) + .04;
    const c = `rgba(${Math.round(lerpN(8, 60, k))},${Math.round(lerpN(14, 44, k))},${Math.round(lerpN(44, 70, k))},${n.toFixed(2)})`, st = pant.style;
    if (c + lw !== corB){ corB = c + lw; st.backgroundImage = `linear-gradient(${c},${c}),url(${urlH})`; st.backgroundSize = `auto,${144 * e}px ${64 * e}px`; st.imageRendering = 'pixelated'; }
    st.backgroundPosition = `0 0,${(cw - lw) / 2}px ${(pant.clientHeight - lenzo.offsetHeight) / 2 + (S.d % 64) * e}px`;
  }
  const zonaV = d => limite(d);

  function debuxar(t){
    beiras();
    const sy = o => PY - (o - S.d);
    const shake = S.golpeT > 0 ? (Math.random() * 3 - 1.5) : 0;
    g.setTransform(X, 0, 0, X, 0, 0); g.imageSmoothingEnabled = false; g.save(); g.translate(Math.round(shake * X) / X, 0);
    /* herba */
    const oh = S.d % 64; for (let y = -64 + oh; y < H; y += 64) g.drawImage(HERBA, 0, y, 144, 64);
    /* beirarrúas nas vilas e varandas metálicas na autovía, segundo a zona de cada anaco */
    for (let y = -4; y < H + 4; y += 4){
      const z = zonaV(S.d + PY - y);
      if (z === 50){ for (const [x0, w0] of [[ROAD.l - 9, 7], [ROAD.r + 2, 7]]){ R(x0, y, w0, 4, '#d8d0c0'); R(x0, y + ((S.d + PY - y) % 8 < 4 ? 0 : 2), w0, .5, '#b8b0a0'); R(x0 + w0 / 2, y, .5, 4, '#c8c0b0'); } }
      if (z === 120){ R(ROAD.l - 5, y, 1.5, 4, '#c8ccd4'); R(ROAD.l - 5, y, .5, 4, '#ffffff'); R(ROAD.r + 3.5, y, 1.5, 4, '#a8acb4'); R(ROAD.r + 4.5, y, .5, 4, '#7a7e86');
        if (((S.d + PY - y) | 0) % 16 < 4){ R(ROAD.l - 4.5, y, .8, 2, '#5a5e66'); R(ROAD.r + 4, y, .8, 2, '#5a5e66'); } }
    }
    /* estrada: bordo, asfalto con textura, liñas */
    R(ROAD.l - 2, 0, 2, H, '#3a2a22'); R(ROAD.r, 0, 2, H, '#3a2a22');
    for (let y = -4; y < H + 4; y += 4) if (zonaV(S.d + PY - y) === 50){ R(ROAD.l - 2, y, 2, 4, '#b8b4aa'); R(ROAD.r, y, 2, 4, '#a8a49a'); R(ROAD.l - 2, y, 2, .5, '#d8d4ca'); }
    const oa = S.d % 64; for (let y = -64 + oa; y < H; y += 64) g.drawImage(ASF, ROAD.l, y, 96, 64);
    for (const x of [32, 42, 64, 74, 100, 110]) R(x, 0, 2.5, H, 'rgba(20,20,26,.08)');   /* rodadas máis gastadas nos carrís */
    R(ROAD.l + 1.5, 0, 1, H, '#e8e4d8'); R(ROAD.r - 2.5, 0, 1, H, '#e8e4d8');
    R(ROAD.c, 0, 1, H, '#f2ece0'); R(ROAD.c + 3, 0, 1, H, '#f2ece0');
    const off = S.d % 24; for (let y = -24 + off; y < H; y += 24){ R(86, y, 2, 12, '#f2ece0'); R(86, y + 11, 2, 1, '#c8c4b8'); }
    /* tapas de sumidoiro e pasos de peóns */
    for (let i = Math.floor((S.d - 40) / 90); i <= Math.floor((S.d + 240) / 90); i++){ if (zonaV(i * 90) !== 50 || hi(i) % 3) continue; const y = sy(i * 90), x = hi(i) % 2 ? ROAD.r - 10 : ROAD.l + 6; R(x, y, 5, 3, '#3a3a42'); for (let k2 = 0; k2 < 5; k2 += 2) R(x + k2, y, 1, 3, '#62636c'); }
    for (const c of CEBRAS){ const y = sy(c); if (y < -14 || y > H + 2) continue; for (let x = ROAD.l + 3; x < ROAD.r - 4; x += 6) if (x < ROAD.c - 3 || x > ROAD.c + 5){ R(x, y, 4, 10, '#f2ece0'); R(x, y + 9, 4, 1, '#c8c4b8'); } }
    /* marcas de freada */
    for (const m of S.marcas){ const y = sy(m.d), a = Math.max(0, .4 - m.t * .02); if (y < -2 || y > H + 2 || a <= 0) continue; g.fillStyle = `rgba(20,16,16,${a})`; g.fillRect(m.x + 2, y, 1.4, 1.5); g.fillRect(m.x + 11, y, 1.4, 1.5); }
    // decoración, coa súa sombra
    const seg = 18, d0 = Math.floor((S.d - 60) / seg), d1 = Math.floor((S.d + 220) / seg), luzes = [];
    for (let i = d0; i <= d1; i++){
      const yy = sy(i * seg) - 14;
      for (const lado of [0, 1]){
        const h = hash(i * 2 + lado + 7);
        if (h < 0.45) continue;
        const z = limite(i * seg);
        let tipo = z === 50 ? [4, 4, 7, 3, 1, 6, 4, 7][Math.floor(h * 8) % 8] : z === 120 ? [0, 0, 1, 5, 0][Math.floor(h * 5) % 5] : [2, 2, 0, 1, 3, 5, 6, 2][Math.floor(h * 8) % 8];
        if (tipo === 6 && hash(i * 5 + lado) > .2) tipo = z === 50 ? 4 : 1;   /* os cruceiros, só de cando en vez */
        const sp = decS(tipo), x = lado ? ROAD.r + 3 + (22 - sp.w2) / 2 : (ROAD.l - 2 - sp.w2) / 2;
        g.fillStyle = 'rgba(30,50,20,.22)'; g.beginPath(); g.ellipse(x + sp.w2 / 2 + 1.5, yy + sp.h2 - 1, sp.w2 * .45, 2.2, 0, 0, 7); g.fill();
        D(sp, x, yy); if (tipo === 7 || tipo === 4) luzes.push({tipo, x, y: yy, w: sp.w2, h: sp.h2});
      }
    }
    for (const z of ZONAS){ const y = sy(z[0] + 40); if (y > -30 && y < H + 10){ g.fillStyle = 'rgba(30,50,20,.25)'; g.fillRect(ROAD.r + 10, y + 21, 5, 1.5); D(sinalS(z[2]), ROAD.r + 4, y); } }
    /* obras: sinal amarela, conos con reflectantes, valas e unha máquina */
    { const ys = sy(OBRAS.d0 - 150); if (ys > -40 && ys < H + 10){ R(ROAD.r + 9, ys + 8, 2, 22, '#8a8a92'); g.fillStyle = '#f6c21c'; g.beginPath(); g.moveTo(ROAD.r + 10, ys - 4); g.lineTo(ROAD.r + 20, ys + 12); g.lineTo(ROAD.r, ys + 12); g.closePath(); g.fill(); g.strokeStyle = '#c81e1e'; g.lineWidth = 1.4; g.stroke();
        g.fillStyle = '#1a1a1a'; R(ROAD.r + 8, ys + 7, 4, 1, '#1a1a1a'); R(ROAD.r + 9.5, ys + 3, 1, 4, '#1a1a1a'); R(ROAD.r + 7, ys + 9, 1.5, 1.5, '#1a1a1a'); R(ROAD.r + 11.5, ys + 9, 1.5, 1.5, '#1a1a1a'); }
      for (let d = OBRAS.d0; d <= OBRAS.d1; d += 9){ const y = sy(d), x = conoX(d); if (y < -8 || y > H + 6) continue; const tomb = S.conosT > 0 && Math.abs(d - S.d + 6) < 16;
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + 1.5, y + 3.2, 2.6, 1, 0, 0, 7); g.fill();
        if (tomb){ R(x - 3, y + 1, 6, 2.4, '#f06a1a'); R(x - 1, y + 1, 1.2, 2.4, '#ffffff'); } else { R(x - 2, y + 2, 5, 1.4, '#3a3a3e'); g.fillStyle = '#f06a1a'; g.beginPath(); g.moveTo(x + .5, y - 4); g.lineTo(x + 2.6, y + 2.2); g.lineTo(x - 1.6, y + 2.2); g.closePath(); g.fill(); R(x - .6, y - 1.2, 2.2, 1, '#ffffff'); } }
      for (let d = OBRAS.d0 + 70; d < OBRAS.d1 - 50; d += 60){ const y = sy(d); if (y < -14 || y > H + 6) continue;   /* zona de traballo: asfalto novo, vala e máquina */
        g.fillStyle = 'rgba(30,30,34,.55)'; g.fillRect(90, y - 20, 28, 40); if (((d - OBRAS.d0) / 60 | 0) % 2){ R(98, y - 8, 14, 10, '#f2b01c'); R(98, y - 8, 14, 2, '#ffd050'); R(100, y - 12, 4, 5, '#3a3a3e'); R(97, y + 1, 16, 3, '#2a2a2e'); const on = (t * 3 | 0) % 2; R(101, y - 13, 2, 1.4, on ? '#ffb020' : '#7a5010'); }
        else for (let k = 0; k < 3; k++){ R(94 + k * 8, y - 2, 6, 3, k % 2 ? '#ffffff' : '#e83a2a'); R(95 + k * 8, y + 1, 1, 3, '#8a8a92'); } } }
    for (const [d, n] of [[OBRAS.d0 - 70, 50], [OBRAS.d1 + 10, limite(OBRAS.d1 + 30)]]){ const y = sy(d); if (y > -30 && y < H + 10){ g.fillStyle = 'rgba(30,50,20,.25)'; g.fillRect(ROAD.r + 10, y + 21, 5, 1.5); D(sinalS(n), ROAD.r + 4, y); } }
    /* radar móbil: coche patrulla aparcado no arcén co radar nun trípode */
    for (const r of MOVIL){ const y = sy(r) - 4; if (y < -30 || y > H + 10) continue; const px = ROAD.r + 4;
      g.fillStyle = 'rgba(20,12,10,.28)'; g.beginPath(); g.roundRect(px + 2, y + 2.5, 14, 22, 3); g.fill(); D(cocheS('#f4f4f2', false), px - .5, y - .5); R(px + 1, y + 9, 12, 2.4, '#1d5fa8'); const on = (t * 5 | 0) % 2; R(px + 3, y + 7, 3.4, 1.6, on ? '#3a7aff' : '#1a2a5a'); R(px + 7.6, y + 7, 3.4, 1.6, on ? '#1a2a5a' : '#3a7aff');
      R(px - 3, y + 12, 1, 6, '#3a3a3e'); R(px - 5, y + 17, 5, 1, '#3a3a3e'); R(px - 4.5, y + 9, 4, 3.4, '#2c2f36'); R(px - 4, y + 9.8, 1.6, 1.6, '#5a8ab8');
      if (S.flash > .3 && Math.abs(y - PY) < 60){ g.fillStyle = `rgba(255,255,255,${S.flash})`; g.beginPath(); g.arc(px - 3, y + 10.5, 10 * S.flash, 0, 7); g.fill(); } }
    for (const r of RAD){ if (MOVIL.includes(r)) continue; const y = sy(r); if (y > -20 && y < H + 10){ const rs = radarS(); D(rs, ROAD.r + 6, y); const on = (t * 4 | 0) % 2; R(ROAD.r + 7, y + 6, 1, 1, on ? '#ff3030' : '#661010');
      if (on){ g.fillStyle = 'rgba(255,60,40,.3)'; g.beginPath(); g.arc(ROAD.r + 7.5, y + 6.5, 2.5, 0, 7); g.fill(); }
      if (S.flash > .3 && Math.abs(y - PY) < 60){ g.fillStyle = `rgba(255,255,255,${S.flash})`; g.beginPath(); g.arc(ROAD.r + 8.5, y + 3, 10 * S.flash, 0, 7); g.fill(); } } }
    /* meta: arco coa pancarta de Caldas de Reis */
    const ym = sy(TOTAL);
    if (ym > -40 && ym < H + 4){ R(ROAD.l, ym, ROAD.r - ROAD.l, 3, '#fff'); for (let x = ROAD.l; x < ROAD.r; x += 4) R(x, ym + ((x / 4) % 2 ? 0 : 1.5), 2, 1.5, '#2b1b17');
      R(ROAD.l - 4, ym - 30, 2, 31, '#8a8a92'); R(ROAD.r + 2, ym - 30, 2, 31, '#7a7a82');
      const bw = ROAD.r - ROAD.l + 8, ond = Math.sin(t * 3) * .6; R(ROAD.l - 4, ym - 32 + ond, bw, 11, '#1d5fa8'); R(ROAD.l - 4, ym - 32 + ond, bw, 1.5, '#5a9ae0'); R(ROAD.l - 4, ym - 22.5 + ond, bw, 1, '#123e78');
      g.font = '900 7px "Baloo 2", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText('CALDAS DE REIS', (ROAD.l + ROAD.r) / 2, ym - 26.5 + ond); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; }
    /* cafés con fume */
    CAFES.forEach((c, i) => { if (S.cafesTomados.has(i)) return; const y = sy(c); if (y > -10 && y < H){ const x = i % 2 ? 103 : 69, bo = Math.sin(t * 3 + i) * .6; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + 4.5, y + 8, 4, 1.4, 0, 0, 7); g.fill(); D(cafeS(), x, y - 1 + bo);
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .6; for (let k2 = 0; k2 < 2; k2++){ const ph = (t * .9 + k2 * .5) % 1; g.globalAlpha = 1 - ph; g.beginPath(); g.moveTo(x + 3 + k2 * 2.5, y + 1 - ph * 6 + bo); g.quadraticCurveTo(x + 5 + k2 * 2.5, y - 1 - ph * 6 + bo, x + 3 + k2 * 2.5, y - 3 - ph * 6 + bo); g.stroke(); } g.globalAlpha = 1;
      const br = ((t * 2 + i) % 2) < .3; if (br){ R(x + 7, y - 2, .8, 3, '#fff6c0'); R(x + 5.9, y - .9, 3, .8, '#fff6c0'); } } });
    const sombra = (x, y, w, h) => { g.fillStyle = 'rgba(20,12,10,.28)'; g.beginPath(); g.roundRect(x + 2, y + 2.5, w, h, 3); g.fill(); };
    for (const c of S.trafico){
      const y = sy(c.d), x = c.x;
      if (c.quen === 'guillermo'){ sombra(x, y - 2, 14, 24); D(furgoG(), x - .5, y - 2.5); }
      else { sombra(x, y, 14, 22); D(cocheS(c.cor, false), x - .5, y - .5); }
      if (c.sinal && (t * 4 | 0) % 2){ const sx = c.sinal > 0 ? x + 13 : x - 1; for (const yy of [y, y + 19]){ g.fillStyle = 'rgba(255,170,40,.45)'; g.beginPath(); g.arc(sx + .5, yy + 1.5, 3, 0, 7); g.fill(); R(sx - .5, yy + .5, 2, 2, '#ff9a10'); R(sx, yy + 1, 1, 1, '#ffe080'); } }
      if (c.parado > 0 && (t * 3 | 0) % 2){ for (const xx of [x + 1.5, x + 12]){ g.fillStyle = 'rgba(255,170,40,.45)'; g.beginPath(); g.arc(xx, y + 21.5, 3, 0, 7); g.fill(); } R(x, y + 21, 4, 2, '#ff9a10'); R(x + 10, y + 21, 4, 2, '#ff9a10'); }
    }
    for (const c of S.contra){
      const y = sy(c.d);
      if (c.tipo === 'furgo'){ sombra(29, y, 16, 28); D(furgoS(), 28.5, y - .5); }
      else { sombra(30, y, 14, 22); D(cocheS(c.cor, true), 29.5, y - .5); }
    }
    const vx = S.x;
    /* fume do tubo de escape */
    for (const f of S.fumes){ const a = Math.max(0, 1 - f.t / f.vida), r = 2 + f.t * 6;
      g.fillStyle = `rgba(232,232,236,${(a * .7).toFixed(2)})`; g.beginPath(); g.arc(f.x, f.y, r / 2, 0, 7); g.fill();
      g.fillStyle = `rgba(180,180,190,${(a * .4).toFixed(2)})`; g.beginPath(); g.arc(f.x + .5, f.y + r * .25, r / 3, 0, 7); g.fill(); }
    sombra(vx, PY, 14, 22); D(cocheS('#e6d3a3', false), vx - .5, PY - .5);
    /* luces de freo */
    if (S.freo > .15){ const a = Math.min(1, S.freo); for (const xx of [vx + 2.5, vx + 11.5]){ g.fillStyle = `rgba(255,40,30,${.35 * a})`; g.beginPath(); g.arc(xx, PY + 21.5, 4, 0, 7); g.fill(); g.fillStyle = `rgba(255,120,100,${.9 * a})`; g.fillRect(xx - 1.5, PY + 20.5, 3, 1.2); } }
    /* raias de velocidade cando se vai moi rápido */
    if (S.v > 95){ const a = Math.min(.5, (S.v - 95) / 60); g.fillStyle = `rgba(255,255,255,${a})`; for (let i = 0; i < 6; i++){ const xx = i < 3 ? 4 + i * 6 : ROAD.r + 6 + (i - 3) * 6, yy = ((t * 400 + i * 97) % (H + 40)) - 20; g.fillRect(xx, yy, .6, 14); } }
    /* raios e símbolos de enfado nos coches golpeados */
    const RAIO = ['00110', '01100', '11000', '11110', '00110', '01100', '11000', '10000'];
    const MAN = ['0110000110', '1010000101', '1100000011', '0000000000', '0000000000', '1100000011', '1010000101', '0110000110'];
    const patron = (pt, x, y, cor, som, inv, sc = 1.5) => {
      pt.forEach((r, j) => [...r].forEach((b2, i) => { if (b2 !== '1') return; const xi = inv ? r.length - 1 - i : i;
        g.fillStyle = som; g.fillRect(x + xi * sc + .5, y + j * sc + .5, sc, sc); }));
      pt.forEach((r, j) => [...r].forEach((b2, i) => { if (b2 !== '1') return; const xi = inv ? r.length - 1 - i : i;
        g.fillStyle = cor; g.fillRect(x + xi * sc, y + j * sc, sc, sc); }));
    };
    const raio = (x, y, inv) => patron(RAIO, x, y, '#ffe23a', '#7a4a10', inv);
    const enfado = (x, y) => patron(MAN, x, y, '#ff3a46', '#5a1a20');
    for (const c of S.trafico) if (c.enfado > 0){
      const y = Math.round(sy(c.d)), cx = Math.round(c.x), k = (t * 8 | 0) % 2;
      raio(cx - 10 - k, y + 1, false); raio(cx + 17 + k, y + 5, true);
      enfado(cx - 1, y - 14 - k); if (c.enfado > .5) enfado(cx + 10, y - 8 + k);
    }
    /* de noite a amencer: ás 7:40 de decembro aínda é noite; vai clareando ata as 8:00 */
    { const k = Math.max(0, Math.min(1, (S.min - 40) / 20)), n = .66 * Math.pow(1 - k, 1.15) + .04;
      const NC = noite.getContext('2d'); NC.setTransform(1, 0, 0, 1, 0, 0); NC.globalCompositeOperation = 'source-over'; NC.clearRect(0, 0, W * 2, H * 2); NC.scale(2, 2);
      const r0 = Math.round(lerpN(8, 60, k)), g0 = Math.round(lerpN(14, 44, k)), b0 = Math.round(lerpN(44, 70, k)); NC.fillStyle = `rgba(${r0},${g0},${b0},${n})`; NC.fillRect(0, 0, W, H);
      NC.globalCompositeOperation = 'destination-out';
      const burato = (x, y, r, a) => { const gr = NC.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); NC.fillStyle = gr; NC.fillRect(x - r, y - r, r * 2, r * 2); };
      const cono = (x, y, dir, l, a) => { const gr = NC.createLinearGradient(x, y, x, y + dir * l); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); NC.fillStyle = gr; NC.beginPath(); NC.moveTo(x - 4, y); NC.lineTo(x + 4, y); NC.lineTo(x + 13, y + dir * l); NC.lineTo(x - 13, y + dir * l); NC.closePath(); NC.fill(); };
      cono(S.x + 7, PY, -1, 62, .95); burato(S.x + 7, PY + 10, 13, .5);   /* os faros de Verónica */
      for (const c of S.trafico){ const y = sy(c.d); if (y > -70 && y < H + 20) cono(c.x + 7, y, -1, 46, .8); }
      for (const c of S.contra){ const y = sy(c.d); if (y > -60 && y < H + 70) cono(36.5, y + 22, 1, 50, .85); }
      for (const l of luzes){ if (l.tipo === 7){ burato(l.x + l.w / 2, l.y + l.h - 2, 20, .9); burato(l.x + l.w / 2, l.y + 3, 6, 1); } else burato(l.x + l.w / 2, l.y + l.h * .55, 9, .55); }
      for (const r of RAD) { const y = sy(r); if (y > -20 && y < H + 10) burato(ROAD.r + 7.5, y + 6.5, 5, .8); }
      NC.globalCompositeOperation = 'source-over';
      g.drawImage(noite, 0, 0, W * 2, H * 2, 0, 0, W, H);
      /* brillo cálido de farolas, fiestras e faros enriba da escuridade */
      if (n > .1){ g.save(); g.globalCompositeOperation = 'lighter'; const v = (n - .1) / .6;
        const glow = (x, y, r, col) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
        for (const l of luzes){ if (l.tipo === 7){ glow(l.x + l.w / 2, l.y + 3, 7, `rgba(255,210,120,${.7 * v})`); glow(l.x + l.w / 2, l.y + l.h - 2, 16, `rgba(255,190,90,${.22 * v})`); }
          else { const fx = l.x + l.w * .3, fy = l.y + l.h * .5; g.fillStyle = `rgba(255,200,110,${.55 * v})`; g.fillRect(fx, fy, 2, 2); g.fillRect(fx + l.w * .35, fy, 2, 2); glow(fx + l.w * .2, fy + 1, 6, `rgba(255,190,90,${.25 * v})`); } }
        for (const xx of [S.x + 3, S.x + 11]) glow(xx, PY + 1, 3.5, `rgba(255,250,220,${.9 * v})`);
        for (const c of S.trafico){ const y = sy(c.d); if (y > -10 && y < H + 10){ for (const xx of [c.x + 3, c.x + 11]){ glow(xx, y + 1, 3, `rgba(255,250,220,${.7 * v})`); glow(xx, y + 21.5, 2.6, `rgba(255,40,30,${.6 * v})`); } } }
        for (const c of S.contra){ const y = sy(c.d); if (y > -30 && y < H + 10) for (const xx of [32, 41]) glow(xx, y + 21, 3.2, `rgba(255,250,220,${.8 * v})`); }
        glow(S.x + 2.5, PY + 21.5, 2.8, `rgba(255,40,30,${.55 * v})`); glow(S.x + 11.5, PY + 21.5, 2.8, `rgba(255,40,30,${.55 * v})`);
        g.restore(); }
      /* amencer: o ceo do leste tínguese de rosa e laranxa pola parte de arriba */
      if (k > .35){ const a = Math.min(1, (k - .35) / .4) * (1 - Math.max(0, (k - .85) / .15) * .6); const am = g.createLinearGradient(0, 0, 0, H * .6); am.addColorStop(0, `rgba(255,150,110,${.22 * a})`); am.addColorStop(.5, `rgba(255,200,150,${.1 * a})`); am.addColorStop(1, 'rgba(255,200,150,0)'); g.fillStyle = am; g.fillRect(0, 0, W, H * .6); }
    }
    /* luz de mañá: un pouco de sol morno por arriba e as beiras algo máis escuras */
    { const lu = g.createLinearGradient(0, 0, 0, H); lu.addColorStop(0, `rgba(255,222,170,${.16 * Math.max(0, Math.min(1, (S.min - 52) / 8))})`); lu.addColorStop(.45, 'rgba(255,222,170,0)'); g.fillStyle = lu; g.fillRect(0, 0, W, H);
      const vi = g.createLinearGradient(0, 0, W, 0); vi.addColorStop(0, 'rgba(20,30,20,.18)'); vi.addColorStop(.14, 'rgba(20,30,20,0)'); vi.addColorStop(.86, 'rgba(20,30,20,0)'); vi.addColorStop(1, 'rgba(20,30,20,.18)'); g.fillStyle = vi; g.fillRect(0, 0, W, H); }
    /* vida da mañá: fume das chemineas, luces de Nadal nas casas, néboa baixa, paxaros ao amencer e sombras de nubes de día */
    { const k = Math.max(0, Math.min(1, (S.min - 40) / 20)), esc = .66 * Math.pow(1 - k, 1.15);
      for (const l of luzes){ if (l.tipo !== 4) continue; const cx = l.x + l.w * .74, cy = l.y + 3;
        for (let j = 0; j < 4; j++){ const ph = (t * .35 + j * .25 + (l.y * .013 % 1)) % 1; g.fillStyle = `rgba(${esc > .3 ? '150,150,170' : '225,225,230'},${.42 * (1 - ph)})`; g.beginPath(); g.arc(cx + Math.sin(ph * 5 + j) * 1.4 + ph * 4, cy - ph * 16, 1.4 + ph * 3.2, 0, 7); g.fill(); }
        /* ristra de luces de cores no beirado */
        const cores = ['#ff4a3a', '#ffd23a', '#4ab8ff', '#6aff7a'];
        for (let j = 0; j < 6; j++){ const x = l.x + 2 + j * (l.w - 4) / 5, y = l.y + l.h * .34 + Math.sin(j * 1.7) * .6, on = Math.sin(t * 3 + j * 1.3 + l.y) > -.3;
          if (!on) continue; g.fillStyle = cores[(j + (l.y | 0)) % 4]; g.globalAlpha = .55 + esc; g.fillRect(x - .5, y - .5, 1.2, 1.2);
          if (esc > .15){ g.globalCompositeOperation = 'lighter'; g.globalAlpha = esc * .8; g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; } g.globalAlpha = 1; } }
      /* néboa galega: bandas brancas que esvaran devagar e se levantan co día */
      const nb = .13 * (1 - k * .7);
      for (let j = 0; j < 4; j++){ const y = ((j * 71 + S.d * .55) % (H + 80)) - 40, x = Math.sin(t * .15 + j * 2) * 18 - 10; const gr = g.createRadialGradient(W / 2 + x, y, 4, W / 2 + x, y, W * .7);
        gr.addColorStop(0, `rgba(235,235,245,${nb})`); gr.addColorStop(1, 'rgba(235,235,245,0)'); g.save(); g.translate(W / 2 + x, y); g.scale(1, .28); g.translate(-(W / 2 + x), -y); g.fillStyle = gr; g.fillRect(-20, y - W, W + 40, W * 2); g.restore(); }
      /* paxaros que cruzan ao amencer */
      if (k > .4){ for (let j = 0; j < 5; j++){ const ph = ((t * .06 + j * .13) % 1), x = -10 + ph * (W + 20), y = 30 + j * 7 + Math.sin(ph * 9 + j) * 3, ab = Math.sin(t * 9 + j) * 1.6;
        g.strokeStyle = `rgba(40,36,50,${.6 * Math.min(1, (k - .4) * 3)})`; g.lineWidth = .7; g.beginPath(); g.moveTo(x - 2.6, y - ab); g.lineTo(x, y); g.lineTo(x + 2.6, y - ab); g.stroke(); } }
      /* xa de día, sombras de nubes que pasan pola estrada */
      if (k > .75){ const a = (k - .75) * 4 * .12; for (let j = 0; j < 2; j++){ const y = ((j * 160 + S.d * 1.0 + t * 6) % (H + 140)) - 70; g.fillStyle = `rgba(20,30,50,${a})`; g.beginPath(); g.ellipse(30 + j * 70, y, 46, 26, .2, 0, 7); g.fill(); } }
    }
    if (S.flash > 0){ g.fillStyle = `rgba(255,255,255,${S.flash})`; g.fillRect(0, 0, W, H); }
    g.restore();
  }

  /* ---- lóxica ---- */
  function actualizar(dt, t){
    NP.son && NP.son.motor(S.v / 140);
    /* pedais progresivos: o pé vai entrando aos poucos e o motor empurra menos canto máis rápido vas */
    S.gas = Math.max(0, Math.min(1, (S.gas || 0) + (k.a ? 1.6 : -3) * dt));
    S.freo = Math.max(0, Math.min(1, (S.freo || 0) + (k.b ? 2 : -4) * dt));
    S.v += (S.gas * 34 * (1 - S.v / 150) - S.freo * 70 - (S.gas < .05 ? 7 + S.v * .04 : 0)) * dt;
    if (S.golpeT > 0){ S.golpeT -= dt; }
    S.v = Math.max(0, Math.min(140, S.v));
    /* fume ao acelerar: máis canto máis forte se pisa */
    S.fumeT -= dt;
    if (k.a && S.gas > .25 && S.fumeT <= 0){ S.fumeT = .09 - S.gas * .04; S.fumes.push({x: S.x + 3 + Math.random() * 2, y: PY + 23, t: 0, vida: .45 + Math.random() * .25, dx: (Math.random() - .5) * 8}); }
    for (const f of S.fumes){ f.t += dt; f.y += (14 + S.v * .25) * dt; f.x += f.dx * dt; }
    S.fumes = S.fumes.filter(f => f.t < f.vida);

    /* dirección suave: velocidade lateral con inercia */
    /* xiro progresivo: canto máis tempo mantés ◀ ou ▶, máis xira; ao soltar volve ao centro */
    S.tecla = S.tecla || 0;
    const tk = (k.r ? 1 : 0) - (k.l ? 1 : 0);
    S.tecla += (tk - S.tecla) * Math.min(1, (tk ? 2.2 : 6) * dt);
    const obx = k.dir != null ? k.dir : S.tecla, vmax = N.vmax;
    S.vx = S.vx || 0;
    S.vx += (obx * vmax - S.vx) * Math.min(1, (Math.abs(obx) > .05 ? 2.6 : 4.5) * dt);
    S.x += S.vx * dt;
    const xmin = ROAD.c + 6, xmax = ROAD.r - 16;
    if (S.x < xmin){ S.x = xmin; S.vx = 0; } if (S.x > xmax){ S.x = xmax; S.vx = 0; }
    const px = S.v * 0.9 * dt;
    const dAnt = S.d; S.d += px;
    /* marcas de freada cando se frea forte a moita velocidade */
    if (S.freo > .6 && S.v > 45) S.marcas.push({d: S.d - 18, x: S.x, t: 0});
    for (const m of S.marcas) m.t += dt; if (S.marcas.length > 260) S.marcas.splice(0, S.marcas.length - 260); S.marcas = S.marcas.filter(m => m.t < 20 && m.d > S.d - 80);
    S.min += dt * N.rit;   /* sae ás 7:40 e entra ás 8:00: 20 minutos de reloxo */
    if (S.flash > 0) S.flash = Math.max(0, S.flash - dt * 2);
    if (S.conosT > 0) S.conosT -= dt;

    // radares
    if (N.avisa) for (const r of RAD) if (!avisados.has(r) && r - S.d < 150 && r > S.d){ avisados.add(r); aviso(MOVIL.includes(r) ? `Ollo! Patrulla no arcén: radar móbil! Límite ${limite(r)}` : `Radar á vista! Límite ${limite(r)} km/h`, S.v > limite(r) + N.tol ? 'mal' : ''); }
    if (dAnt < OBRAS.d0 - 160 && S.d >= OBRAS.d0 - 160) aviso('Obras! Carril dereito cortado: cámbiate á esquerda e baixa a 50', S.x > 80 || S.v > 50 + N.tol ? 'mal' : '');
    if (dAnt < OBRAS.d1 && S.d >= OBRAS.d1) aviso('Fin das obras', 'ben');
    /* os conos: se Verónica entra no carril pechado, bátelles */
    { const cx = Math.min(conoX(S.d), conoX(S.d - 20)); if (S.x + 14 > cx){ S.x = Math.max(LXO, cx - 14); if (S.golpeT <= 0){ S.golpes++; S.golpeT = 1; S.v = Math.min(S.v, 25); aviso('Pum! Leváchete os conos das obras!', 'mal'); S.conosT = 1.2; } } }
    for (const r of RAD){
      if (dAnt < r && S.d >= r){
        const lim = limite(r);
        if (S.v > lim + N.tol){ S.multas++; S.min += 1.5; S.flash = 0.9; aviso(MOVIL.includes(r) ? `Flash do radar móbil! ${Math.round(S.v)} nunha zona de ${lim}` : `Flash! Multa: ${Math.round(S.v)} nunha zona de ${lim}`, 'mal'); globo(S.multas); }
        else aviso('Radar superado!', 'ben');
      }
    }
    // cambio de límite
    for (const z of ZONAS) if (dAnt < z[0] + 40 && S.d >= z[0] + 40 && z[0] > 0) aviso(S.v > z[2] + N.tol ? `Novo límite ${z[2]} km/h: frea!` : `Novo límite: ${z[2]} km/h`, S.v > z[2] + N.tol ? 'mal' : '');
    // cafés
    CAFES.forEach((c, i) => {
      if (S.cafesTomados.has(i)) return;
      const cx = i % 2 ? 104 : 70, cy = PY - (c - S.d);
      if (cy > PY - 6 && cy < PY + 22 && cx + 6 > S.x && cx < S.x + 14){ S.cafesTomados.add(i); S.cafes++; aviso('Un grolo de café! +50'); }
    });
    // tráfico na nosa dirección, con física: ninguén se monta enriba de ninguén
    const LX = [62, 98], LARGO = 23, ANCHO = 14;
    const ocupado = (x, d0, d1, salvo) => S.trafico.some(o => o !== salvo && Math.abs(o.x - x) < ANCHO + 2 && o.d > d0 && o.d < d1)
      || (Math.abs(S.x - x) < ANCHO + 2 && S.d > d0 && S.d < d1);
    S.spawnT -= dt;
    if (S.spawnT <= 0 && S.trafico.filter(c => c.d > S.d).length < N.maxT){
      const l = Math.random() < 0.25 || enObras(S.d + 260) || enObras(S.d + 460) ? 0 : 1, x = LX[l], d = S.d + 260;
      if (!ocupado(x, d - 60, d + 60)){ const v0 = 45 + Math.random() * 35; S.trafico.push({x, l, d, v: v0, v0, cor: COR_COCHES[Math.random() * COR_COCHES.length | 0], parado: 0, cambio: null, sinal: 0}); }
      S.spawnT = (1.4 + Math.random() * 1.8) * N.traf;
    }
    /* cameo na nosa dirección: Guillermo (furgoneta gris), máis lento ca nós */
    for (const [quen, d0, cor] of [['guillermo', 3200, '#9a9ea8']]){
      if (S[quen] || S.d < d0) continue;
      const x = LX[1], d = S.d + 280;
      if (!ocupado(x, d - 60, d + 60)){ S[quen] = true; const v0 = 44; S.trafico.push({x, l: 1, d, v: v0, v0, cor, quen, parado: 0, cambio: null, sinal: 0}); }
    }
    S.trafico.sort((p, q) => q.d - p.d);
    const xogador = {d: S.d, v: S.v, x: S.x};
    for (const c of S.trafico){
      /* quen vai diante no mesmo carril (outros coches ou Verónica) */
      let lider = null;
      for (const o of S.trafico.concat([xogador])) if (o !== c && o.d > c.d && Math.abs(o.x - c.x) < ANCHO && (!lider || o.d < lider.d)) lider = o;
      let obx = c.parado > 0 ? 0 : c.v0;
      if (enObras(c.d + 30)) obx = Math.min(obx, 50);   /* nas obras, todos a 50 */
      if (c.l === 1 && c.d < OBRAS.d0 && OBRAS.d0 - c.d < 220){ const gap = OBRAS.d0 - c.d - LARGO; obx = Math.min(obx, Math.max(0, gap * 1.2)); }   /* o carril remata nos conos */
      if (c.parado > 0) c.parado -= dt;
      /* detrás de Verónica os condutores reaccionan con atraso e non frean de golpe: se ela frea demasiado, danlle */
      const tras = lider === xogador;
      c.pv = c.pv == null ? S.v : c.pv + (S.v - c.pv) * Math.min(1, 1.7 * dt);
      const lv = tras ? c.pv : lider ? lider.v : 0;
      if (lider){ const gap = lider.d - c.d - LARGO; if (gap < 40) obx = Math.min(obx, Math.max(0, lv + (gap - 8) * 1.6)); }
      const dv = obx - c.v; c.v += Math.max((tras ? -48 : -140) * dt, Math.min(28 * dt, dv));
      c.v = Math.max(0, c.v);
      c.d += c.v * 0.9 * dt;
      if (lider && !tras && c.d > lider.d - LARGO){ c.d = lider.d - LARGO; c.v = Math.min(c.v, lider.v); }
      /* cambio de carril co intermitente */
      if (!c.cambio && c.parado <= 0){
        if (c.l === 0){
          /* despois de adiantar, volve ao carril da dereita en canto pode; se ve alguén detrás, aínda con máis présa */
          const detras = S.trafico.concat([xogador]).some(o => o !== c && Math.abs(o.x - c.x) < ANCHO && o.d < c.d && c.d - o.d < 90);
          if (!enObras(c.d + 60) && !ocupado(LX[1], c.d - (detras ? 30 : 50), c.d + (detras ? 28 : 34), c)) c.cambio = {a: 1, t: detras ? .6 : .35};
        } else {
          const bloqueado = lider && lider.d - c.d < 70 && (lider === xogador ? c.pv : lider.v) < c.v0 - 12;
          const obras = c.d < OBRAS.d0 && OBRAS.d0 - c.d < 240;
          if ((bloqueado || obras || Math.random() < .03 * dt) && !ocupado(LX[0], c.d - 45, c.d + 55, c)) c.cambio = {a: 0, t: 0};
        }
      }
      if (c.cambio){
        c.cambio.t += dt; c.sinal = c.cambio.a > c.l ? 1 : -1;
        if (c.cambio.t > .9){
          const nx = LX[c.cambio.a];
          if (c.cambio.t < 1.0 && ocupado(nx, c.d - 40, c.d + 50, c)){ c.cambio = null; c.sinal = 0; }
          else {
            c.x += Math.sign(nx - c.x) * Math.min(Math.abs(nx - c.x), 20 * dt);
            if (Math.abs(nx - c.x) < .3){ c.x = nx; c.l = c.cambio.a; c.cambio = null; c.sinal = 0; }
          }
        }
      }
      if (c.enfado > 0) c.enfado -= dt;
    }
    /* choques de Verónica: resolver a superposición en vez de atravesar */
    for (const c of S.trafico){
      const dd = c.d - S.d, dx = c.x - S.x;
      if (Math.abs(dd) >= LARGO - 1 || Math.abs(dx) >= ANCHO) continue;
      const penY = LARGO - 1 - Math.abs(dd), penX = ANCHO - Math.abs(dx);
      const lateral = penX < penY * .7, forte = lateral ? Math.abs(S.vx) > 8 : Math.abs(S.v - c.v) > 12;
      if (lateral){
        S.x -= Math.sign(dx || 1) * penX; S.vx = 0;
        if (c.cambio){ c.cambio = null; c.sinal = 0; c.x = LX[c.l]; }
      } else if (dd > 0){ S.d = c.d - (LARGO - 1); S.v = Math.min(S.v, c.v * .5); }
      else { const empuxe = Math.max(0, c.v - S.v); c.d = S.d - (LARGO - 1); S.v = Math.min(140, S.v + empuxe * .35); c.v = Math.min(c.v, S.v) * .5; }
      if (S.golpeT <= 0 && forte){
        S.golpes++; S.golpeT = 0.8; c.enfado = 1.2; c.parado = 1.4; c.v = Math.min(c.v, 8);
        aviso(lateral ? 'Pum! Ollo co carril!' : dd < 0 ? 'Pum! Déronche por detrás: non freas tan de golpe!' : 'Pum! Ollo co de diante');
        if (c.quen === 'guillermo'){ globoQuen('guillermo', 'Onde vaaaas!'); aviso('Pum! Era a furgoneta de Guillermo!', 'mal'); }
      }
    }
    /* ao adiantar a Guillermo, berra dende a furgoneta */
    for (const c of S.trafico) if (c.quen && !c.adiantado && S.d > c.d + LARGO){
      c.adiantado = true;
      globoQuen('guillermo', 'Onde vas, Fitipaldi!');
    }
    for (const c of S.trafico) if (c.quen && !c.visto && PY - (c.d - S.d) > 20){ c.visto = true; aviso('Guillermo vai co xeo na furgoneta gris! Pita!'); }
    S.trafico = S.trafico.filter(c => c.d > S.d - 520 && c.d < S.d + 420);
    // sentido contrario, con cameos
    S.contraT -= dt;
    if (S.contraT <= 0){
      let c = {d: S.d + 300, v: 60 + Math.random() * 30, cor: COR_COCHES[Math.random() * COR_COCHES.length | 0], tipo: 'coche'};
      S.contra.push(c); S.contraT = 2 + Math.random() * 2.5;
    }
    for (const c of S.contra){
      c.d -= c.v * 0.9 * dt;
      const cy = PY - (c.d - S.d);
    }
    S.contra = S.contra.filter(c => c.d > S.d - 80);

    if (avisoT > 0){ avisoT -= dt; if (avisoT <= 0) $h('h-aviso').className = 'aviso'; }
    if (globoT > 0){
      globoT -= dt; globoAc += dt;
      if (!calma && globoAc > .17){ globoAc = 0; globoI = (globoI + 1) % 4; $h('h-globo').querySelector('img').src = globoFr[globoI]; }
      if (globoT <= 0) $h('h-globo').classList.remove('on', 'anima');
    }

    // HUD
    const hm = Math.floor(S.min);
    $h('h-hora').textContent = hm >= 60 ? '8:00' : '7:' + String(hm).padStart(2, '0');
    const lim = limite(S.d);
    const vr = Math.round(S.v), estado = S.v > lim + N.tol ? 'pasado' : S.v > lim - 1 ? 'xusto' : 'ben';
    $h('h-vel').textContent = vr;
    $h('h-vel').className = estado;
    $h('h-velo').className = 'velo ' + estado;
    $h('v-fill').style.width = (S.v / 140 * 100) + '%';
    $h('v-lim').style.left = (lim / 140 * 100) + '%';
    const txt = estado === 'pasado' ? `Vas a ${vr} km/h · Frea! O límite é ${lim}` : estado === 'xusto' ? `Vas a ${vr} km/h · Xusto no límite de ${lim}` : `Vas a ${vr} km/h · Podes ir ata ${lim}`;
    if (S.txtV !== txt){ S.txtV = txt; $h('v-txt').textContent = txt; }
    $h('h-lim').textContent = lim;
    $h('h-mul').querySelectorAll('i').forEach((i, n) => i.classList.toggle('si', n < S.multas));
    $h('h-bar').style.width = Math.min(100, S.d / TOTAL * 100) + '%';

    // fin
    if (S.d >= TOTAL) rematar(true);
    else if (S.multas >= 3) rematar(false, 'Tres multas! Hoxe Verónica vai volver en bus…');
    else if (S.min >= 60) rematar(false, 'Son as 8:00 e Verónica aínda non chegou a Caldas.');
  }
  function rematar(ok, motivo){
    if (S.fin) return; S.fin = true;
    NP.espera(() => {
      limpar();
      if (!ok){
        const extra = S.multas >= 3 ? `<div class="multa" role="img" aria-label="Boletín de multa de broma cun corazón">
          <div class="mh"><b>DGT</b><span>Boletín de denuncia · Edición Nadal</span></div>
          <dl><dt>Condutora</dt><dd>Verónica</dd><dt>Vía</dt><dd>Estrada a Caldas de Reis</dd><dt>Infracción</dt><dd>Exceso de velocidade (3 radares)</dd><dt>Sanción</dt><dd>Volver a saír máis cedo</dd></dl>
          <span class="selo-multa">Multa</span><span class="cor" aria-hidden="true">♥</span>
          <p class="asina">Con cariño, o radar móbil</p></div>` : '';
        api.fin({ok: false, titulo: motivo, extra, detalle: [`Multas: ${S.multas}`, `Choques: ${S.golpes}`]}); return;
      }
      const sobra = Math.max(0, 60 - S.min);
      const puntos = Math.max(100, Math.round(500 + sobra * 45 + S.cafes * 50 - S.multas * 150 - S.golpes * 30));
      const hm = Math.floor(S.min);
      api.fin({ok: true, med: [!S.multas, !S.golpes], puntos, cafes: S.cafes, titulo: `Verónica chegou a Caldas ás 7:${String(hm).padStart(2, '0')}`,
        detalle: [`Minutos de marxe: ${Math.floor(sobra)}`, `Cafés: ${S.cafes}`, `Multas: ${S.multas}`, `Choques: ${S.golpes}`]});
    }, 700);
  }

  let run = true, raf = 0, last = 0;
  function loop(t){
    if (!run) return;
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0); last = t;
    if (!pausa && !S.fin) actualizar(dt, t / 1000);
    debuxar(t / 1000);
    raf = NP.cadro(loop);
  }
  function limpar(){
    run = false; cancelAnimationFrame(raf);
    removeEventListener('keydown', kd); removeEventListener('keyup', ku);
    document.removeEventListener('visibilitychange', vis);
    roP.disconnect(); removeEventListener('resize', encaixar);
  }
  aviso('Cruceta arriba para acelerar. Ollo cos límites!');
  raf = NP.cadro(loop);
  return {stop: limpar};
};
NP.xogos[1].axuda = '<b>Obxectivo:</b> chegar a Caldas antes das 8:00.<br><b>Como:</b> coa cruceta, arriba acelera, abaixo frea e esquerda e dereita xiran.<br><b>Ollo:</b> respecta o límite nos radares (tres multas e acabouse) e nas obras (50). Os cafés dan puntos.<br><b>Teclado:</b> frechas (Z acelera e X frea).';
}

NP.xogos[1].niveis = {facil: 'Máis tempo, menos tráfico e avisos antes dos radares', normal: 'O reto tal e como foi pensado: tráfico normal e radares sen aviso', dificil: 'Menos marxe de tempo, máis tráfico e radares extra'};

/* Fase 3 — Atenea: os superpoderes de Atenea (labirinto na gardería) */
NP.xogos2d = NP.xogos2d || {};
{
const T = 18, OY = 0, W = 270, H = 342;
const MAPA0 = [
  '###############',
  '#P...........M#',
  '#.cc.cc.mm.kk.#',
  '#.cc.cc.mm.kk.#',
  '#o...........o#',
  '#.aa.ppppp.aa.#',
  '#....pBBBp....#',
  '#..l.pBBBp.l..#',
  '##...pp.pp...##',
  'E.............E',
  '#.dd.aaaaa.mm.#',
  '#.dd.......mm.#',
  '#o...e.a.e...o#',
  '##.a.......a.##',
  '#..a.ll.ll.a..#',
  '#.............#',
  '#R..aa.S.aa...#',
  '#.............#',
  '#######X#######',
];
/* a gardería: a = andel de madeira con cestas, c = cuna, m = mesiña coas cadeiriñas, k = cociña de xoguete,
   p = piscina de bolas (os bebés comezan dentro), d = cambiador, l = andel baixo dos contos, e = cabalete de pintar */
const MOB = {};
const MAPA = MAPA0.map((f, r) => [...f].map((ch, c) => { if ('acmkpdle'.includes(ch)){ MOB[c + ',' + r] = ch; return '#'; } return ch; }).join(''));
const CC = MAPA[0].length, RR = MAPA.length;
const NIV = {
  facil:   {bebes: 2, vel: 54, velB: 32, persegue: .28, super: 7, vidas: 4, biberons: 4},
  normal:  {bebes: 3, vel: 56, velB: 37, persegue: .4, super: 6, vidas: 3, biberons: 4},
  dificil: {bebes: 4, vel: 56, velB: 46, persegue: .72, super: 5, vidas: 3, biberons: 3},
};
const DIRS = {l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1]};
const OPOSTO = {l: 'r', r: 'l', u: 'd', d: 'u'};
const cx = c => c * T + T / 2, cy = r => OY + r * T + T / 2;

NP.xogos2d[3] = function(cont, api){
  const N = NIV[api.nivel] || NIV.normal;
  cont.innerHTML = `
    <div class="hud hud3">
      <div class="obx" aria-label="Cousas recollidas"><img class="px" id="o-P" alt="Peluche"><img class="px" id="o-M" alt="Merenda"><img class="px" id="o-R" alt="Roupa"></div>
      <div><small>Hora</small><b id="h-hora">16:00</b></div>
      <div><small>Vidas</small><b id="h-vidas" class="vidas"></b></div>
      <div><small>Puntos</small><b id="h-pts">0</b></div>
    </div>
    <div class="faixa2"><div class="aviso" id="h-aviso" aria-live="polite"></div></div>
    <div class="pantalla"><div class="lenzo"><canvas width="${W * 3}" height="${H * 3}" style="aspect-ratio:${W}/${H}" aria-label="A gardería"></canvas></div></div>
    <div class="mando1" aria-label="Mando: arrastra o dedo cara a onde queiras ir">
      <div class="panca"><i class="fr fu">▲</i><i class="fr fl">◀</i><i class="fr fr2">▶</i><i class="fr fd">▼</i><b class="pomo"></b></div>
    </div>`;
  const cv = cont.querySelector('canvas'), g = cv.getContext('2d');
  const $h = id => cont.querySelector('#' + id);
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const mk = NPR.mk, SP = {}, spr = (k, f) => SP[k] || (SP[k] = NPR.x2(f()));
  const D = (sp, x, y) => g.drawImage(sp, Math.round(x), Math.round(y), sp.w2, sp.h2);

  /* ---- mapa e estado ---- */
  const G = MAPA.map(f => [...f]);                                         // o mapa vivo: os mobles que caen deixan paso
  const parede = (c, r) => c < 0 || r < 0 || c >= CC || r >= RR || G[r][c] === '#' || G[r][c] === 'E' || (G[r][c] === 'X' && !S.todo);
  const paredeB = (c, r, b) => (b.est === 'panal' && MAPA[r] && MAPA[r][c] === 'E') ? false : parede(c, r) || MAPA[r][c] === 'X';
  const S = {caidas: [], ncaidas: 0, proxCaida: 14 + Math.random() * 10, treme: 0, mestra: null, mestraEn: 0, iris: 0, ateSono: 0, gAte: null, gBico: null, gTxt: null, saida: 0, pts: 0, vidas: N.vidas, cousas: {P: false, M: false, R: false}, todo: false, superT: 0, galletas: new Set(), biberons: [], t: 0, fin: false, choro: 0, durmidos: 0, combo: 0, comidas: 0};

  /* reloxo: a escapada é á hora da merenda, das 16:00 en diante (cada segundo de xogo, 15 s de reloxo) */
  const horaMin = () => 16 * 60 + S.t * .25, horaTxt = () => { const m = horaMin(); return `${Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, '0')}`; };
  const reloxoParede = (ctx, x, y, r) => { const m = horaMin(), ah = ((m / 60) % 12) / 12 * Math.PI * 2 - Math.PI / 2, am = (m % 60) / 60 * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.arc(x + 1, y + 1.2, r + 1.4, 0, 7); ctx.fill(); ctx.fillStyle = '#e8503a'; ctx.beginPath(); ctx.arc(x, y, r + 1.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = '#4a2c20';
    for (let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2; ctx.fillRect(x + Math.cos(a) * r * .8 - .4, y + Math.sin(a) * r * .8 - .4, i % 3 ? .8 : 1.3, i % 3 ? .8 : 1.3); }
    ctx.strokeStyle = '#2a1a14'; ctx.lineCap = 'round'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ah) * r * .5, y + Math.sin(ah) * r * .5); ctx.stroke();
    ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(am) * r * .78, y + Math.sin(am) * r * .78); ctx.stroke(); ctx.fillStyle = '#e8503a'; ctx.beginPath(); ctx.arc(x, y, .9, 0, 7); ctx.fill(); };
  let ini = null; const pen = [];
  MAPA.forEach((fila, r) => [...fila].forEach((ch, c) => {
    if (ch === '.') S.galletas.add(c + ',' + r);
    if (ch === 'o') S.biberons.push({c, r});
    if (ch === 'S') ini = {c, r};
    if (ch === 'B') pen.push({c, r});
  }));
  S.biberons = S.biberons.slice(0, N.biberons === 4 ? 4 : 3);
  const totalG = S.galletas.size;
  const COUSAS = {P: {c: 1, r: 1, nome: 'o peluche'}, M: {c: 13, r: 1, nome: 'a merenda'}, R: {c: 1, r: 16, nome: 'a roupa do xardín'}};
  const ate = {c: ini.c, r: ini.r, x: cx(ini.c), y: cy(ini.r), dir: null, quere: null, obx: null, fr: 0, ollar: -1};
  const CORES = [
    {pel: '#f9dac2', pelo: '#e8b040', roupa: '#7ac8f0', nome: 'Martiño'},
    {pel: '#e8b890', pelo: '#2a1a12', roupa: '#8ad870', nome: 'Uxía'},
    {pel: '#f6d0b0', pelo: '#c8642a', roupa: '#ffcc4a', nome: 'Brais'},
    {pel: '#c89068', pelo: '#1a1210', roupa: '#ff9ac0', nome: 'Noa'},
  ];
  const bebes = CORES.slice(0, N.bebes).map((k, i) => ({...k, i, c: pen[i % pen.length].c, r: pen[i % pen.length].r, x: cx(pen[i % pen.length].c), y: cy(pen[i % pen.length].r), dir: null, obx: null, sono: i * 1.6 + .8, fr: 0, ollar: i % 2 ? 1 : -1, est: 'anda', t: 0, cool: 3 + i, fresco: 0, chup: ['#5fb8ff', '#ff5a9a', '#7ad06a', '#ffb02a'][i]}));
  const PORTAS = []; MAPA.forEach((f, r) => [...f].forEach((ch, c) => { if (ch === 'E') PORTAS.push({c, r}); }));
  if (window.__debug) window.__f3 = {S, ate, bebes, get gatea(){ return gatea; }, get sentado(){ return sentado; }, get durmindo(){ return durmindo; }, ATE: () => ATE};

  let avisoT = 0;
  function aviso(t, cls = '', dur = 2){ const a = $h('h-aviso'); a.textContent = t; a.className = 'aviso on ' + cls; avisoT = dur; }

  /* ---- sprites ---- */
  /* bebé gateando, a dobre detalle: ciclo de catro fotogramas coma un gateo de verdade (man dun lado e xeonllo do outro á vez),
     coas cadeiras un pouco máis altas ca os ombros, a cabeciña que bambea e as plantas dos pés ao aire */
  const hdS = (k, f) => SP[k] || (SP[k] = (() => { const a = NPR.x2(f()); a.w2 = a.width / 4; a.h2 = a.height / 4; return a; })());
  const elipB = (R, cx, cy, rx, ry, fn) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++){ const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry, d = nx * nx + ny * ny; if (d <= 1){ const c = fn(nx, ny, d); if (c) R(x, y, 1, 1, c); } } };
  const membro = (R, x0, y0, x1, y1, gr, cor) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++){ const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; R(Math.round(x - gr / 2), Math.round(y - gr / 2), gr, gr, cor); } };
  const gatea = (k, f, sup, chup) => hdS('g2' + k.nome + f + (sup ? 's' : '') + (chup || ''), () => mk(52, 32, R => {
    const sk = k.pel, skd = NPR.mix(sk, '#c25a48', 0.17), skl = NPR.cla(sk, .25), ro = k.roupa, rd = NPR.esc(ro, .2), rdd = NPR.esc(ro, .34), rl = NPR.cla(ro, .3), pe = k.pelo, pel = NPR.cla(pe, .25);
    /* fases: 0 e 2 cos membros estendidos (corpo baixo), 1 e 3 recollidos (corpo un pouco máis alto) */
    const sube = f % 2 ? -1 : 0, A = [[-4, 3], [0, 0], [4, -3], [0, 0]][f], P = [[3, -3], [0, 0], [-3, 3], [0, 0]][f];
    const ombro = [21, 15 + sube], cadeira = [39, 13 + sube];
    /* membros do lado de lonxe (máis escuros, detrás do corpo) */
    membro(R, ombro[0] + 1, ombro[1], 22 + A[1], 27, 4, rd); R(20 + A[1], 27, 5, 3, skd);
    membro(R, cadeira[0] - 1, cadeira[1] + 2, 37 + P[1], 27, 5, rdd); membro(R, 37 + P[1], 27, 46 + P[1], 26, 4, rdd); R(46 + P[1], 23, 3, 4, skd);
    if (sup){ elipB(R, 34, 9 + sube, 15, 6, (nx, ny) => ny < .2 ? '#e8303a' : '#c82030'); R(46, 6 + sube, 6, 10, '#c82030'); }
    /* corpo: o bodi, coa culiña do pañal un pouco máis alta */
    elipB(R, 30, 17 + sube, 13, 7, (nx, ny) => ny < -.45 ? rl : ny > .5 ? rd : ro);
    elipB(R, 40, 15 + sube, 7, 7, (nx, ny) => ny < -.4 ? NPR.cla(ro, .35) : ny > .45 ? rd : ro);
    R(43, 13 + sube, 2, 6, rl); R(24, 22 + sube, 14, 1, rdd);
    if (k.letra){ const L = k.letra, x = 30, y = 14 + sube; R(x, y, 1, 5, L); R(x + 3, y, 1, 5, L); R(x + 1, y - 1, 2, 1, L); R(x + 1, y + 2, 2, 1, L); }
    /* membros do lado de preto */
    membro(R, ombro[0] - 1, ombro[1] + 1, 17 + A[0], 27, 5, ro); R(14 + A[0], 27, 6, 3, sk); R(14 + A[0], 27, 6, 1, skl); R(13 + A[0], 28, 1, 2, skd);
    membro(R, cadeira[0], cadeira[1] + 3, 35 + P[0], 28, 6, ro); R(33 + P[0], 25, 5, 4, rl);
    membro(R, 35 + P[0], 28, 45 + P[0], 27, 5, ro); R(45 + P[0], 23, 4, 5, sk); R(46 + P[0], 23, 2, 1, skl); R(48 + P[0], 24, 1, 3, skd);
    /* cabeza grande e redonda, que bambea ao gatear */
    const hy = 11 + [0, -1, 1, 0][f] + sube, hx = 11;
    elipB(R, hx, hy, 10.5, 10, (nx, ny) => nx * .5 + ny * .7 < -.55 ? skl : nx * .4 + ny * .6 > .55 ? skd : sk);
    R(hx + 5, hy - 1, 3, 4, skd); R(hx + 6, hy, 1, 2, NPR.mix(sk, '#c25a48', 0.30));                             // orella
    /* pelo de cada bebé */
    elipB(R, hx + 1, hy - 5, 10, 5.5, (nx, ny) => ny < .55 ? (nx * .5 + ny < -.4 ? pel : pe) : null);
    R(hx - 2, hy - 11, 3, 2, pe); R(hx + 1, hy - 12, 2, 2, pe); R(hx + 7, hy - 6, 3, 5, pe);
    for (const [x, y] of [[hx - 5, hy - 7], [hx - 1, hy - 9], [hx + 3, hy - 8]]) R(x, y, 2, 1, pel);
    /* cara: ollo grande con brillo, meixela, nariz e boca */
    R(hx - 6, hy - 1, 3, 4, '#1d1410'); R(hx - 6, hy - 1, 1, 1, '#ffffff'); R(hx - 5, hy + 2, 1, 1, '#5a4a6a'); R(hx - 7, hy - 3, 4, 1, NPR.esc(pe, .1));
    R(hx - 8, hy + 4, 4, 2, '#ff9aa8'); R(hx - 10, hy + 2, 1, 2, skd);
    R(hx - 9, hy + 6, 3, 1, '#8a2a30');
    if (chup){ elipB(R, hx - 9, hy + 6, 2.6, 2.6, () => chup); R(hx - 10, hy + 5, 1, 1, '#ffffff'); R(hx - 12, hy + 5, 2, 3, '#ffe08a'); }
    if (sup){ R(hx - 11, hy - 3, 16, 3, '#e8303a'); R(hx - 7, hy - 2, 3, 2, '#ffffff'); }
  }));
  /* bebé sentado, de fronte, a dobre detalle: ollos (abertos, medio, pechados) e brazos (abaixo, arriba, arriba2, diante) */
  const sentado = (k, ol, br, chup) => hdS('s2' + k.nome + ol + br + chup, () => mk(32, 38, R => {
    const sk = k.pel, skd = NPR.mix(sk, '#c25a48', 0.17), skl = NPR.cla(sk, .25), ro = k.roupa, rd = NPR.esc(ro, .2), rl = NPR.cla(ro, .3), pe = k.pelo, pel = NPR.cla(pe, .25), dk = '#1d1410';
    /* pernas cruzadas e pés */
    elipB(R, 16, 32, 13, 5, (nx, ny) => ny < -.3 ? rl : ny > .4 ? rd : ro); R(3, 32, 5, 4, sk); R(24, 32, 5, 4, sk); R(3, 32, 5, 1, skl); R(24, 32, 5, 1, skl);
    /* corpo co pañal debaixo */
    elipB(R, 16, 24, 9, 8, (nx, ny) => nx * .5 + ny * .6 < -.45 ? rl : nx * .4 + ny * .6 > .5 ? rd : ro);
    if (k.letra){ const L = k.letra; R(14, 21, 1, 5, L); R(17, 21, 1, 5, L); R(15, 20, 2, 1, L); R(15, 23, 2, 1, L); }
    const brazo = (x0, y0, x1, y1) => { membro(R, x0, y0, x1, y1, 4, ro); R(Math.round(x1 - 2), Math.round(y1 - 1), 4, 4, sk); R(Math.round(x1 - 2), Math.round(y1 - 1), 4, 1, skl); };
    if (br === 'abaixo'){ brazo(8, 19, 5, 28); brazo(24, 19, 27, 28); }
    if (br === 'arriba'){ brazo(8, 18, 3, 7); brazo(24, 18, 29, 7); }
    if (br === 'arriba2'){ brazo(8, 18, 3, 7); brazo(24, 19, 27, 28); }
    if (br === 'diante'){ brazo(8, 20, 12, 25); brazo(24, 20, 20, 25); }
    /* cabeza */
    elipB(R, 16, 10, 10.5, 10, (nx, ny) => nx * .5 + ny * .7 < -.55 ? skl : nx * .4 + ny * .6 > .55 ? skd : sk);
    R(4, 9, 3, 4, skd); R(25, 9, 3, 4, skd);
    elipB(R, 16, 5, 10.5, 5.5, (nx, ny) => ny < .5 ? (nx * .5 + ny < -.4 ? pel : pe) : null); R(14, -1, 3, 2, pe); R(17, 0, 2, 1, pel); R(6, 5, 2, 4, pe); R(24, 5, 2, 4, pe);
    if (ol === 'abertos'){ for (const x of [10, 19]){ R(x, 9, 3, 4, dk); R(x, 9, 1, 1, '#ffffff'); R(x + 1, 12, 1, 1, '#5a4a6a'); } }
    else if (ol === 'medio'){ for (const x of [10, 19]){ R(x, 10, 3, 3, dk); R(x, 9, 3, 2, skd); } }
    else { for (const x of [10, 19]){ R(x, 11, 3, 1, dk); R(x - 1, 10, 1, 1, dk); R(x + 3, 10, 1, 1, dk); } }
    R(7, 13, 3, 2, '#ff9aa8'); R(22, 13, 3, 2, '#ff9aa8'); R(15, 13, 2, 1, skd);
    if (chup){ elipB(R, 16, 16, 3.2, 3, () => chup); R(15, 15, 1, 1, '#ffffff'); R(15, 18, 2, 2, '#ffe08a'); } else { R(14, 16, 4, 1, '#8a2a30'); R(15, 17, 2, 1, '#c84a5a'); }
  }));
  /* a mestra, de fronte, con bata e moño */
  const mestraS = f => spr('mestra' + f, () => mk(20, 32, R => {
    const sk = '#f6d0b0', pe = '#6a3a22', ba = '#7ad0c0', bd = '#4aa898';
    R(7, 0, 6, 3, pe); R(4, 2, 12, 11, sk); R(4, 2, 12, 4, pe); R(3, 3, 2, 7, pe); R(15, 3, 2, 7, pe);
    R(5, 7, 4, 3, '#4a2c20'); R(11, 7, 4, 3, '#4a2c20'); R(6, 8, 2, 1, '#d8f0ff'); R(12, 8, 2, 1, '#d8f0ff'); R(9, 8, 2, 1, '#4a2c20');
    R(8, 11, 4, 1, '#c84a5a'); R(4, 10, 1, 1, '#ff9aa8'); R(15, 10, 1, 1, '#ff9aa8');
    R(3, 13, 14, 11, ba); R(4, 13, 12, 2, NPR.cla(ba, .35)); R(9, 14, 2, 10, bd); R(5, 18, 3, 3, bd); R(12, 18, 3, 3, bd); R(12, 17, 1, 2, '#e8303a');
    R(1, 14, 2, 8, ba); R(17, 14, 2, 8, ba); R(1, 22, 2, 2, sk); R(17, 22, 2, 2, sk);
    const a = f ? 1 : 0; R(5, 24, 4, 6 - a, '#3a4a7a'); R(11, 24, 4, 5 + a, '#3a4a7a'); R(4, 30 - a, 5, 2, '#2a2a30'); R(11, 29 + a, 5, 2, '#2a2a30');
  }));
  const ATE = {pel: '#f9dac2', pelo: '#2a1a12', roupa: '#fff6fa', nome: 'Atenea', letra: '#ff5a9a'};
  const durmindo = k => hdS('d2' + k.nome, () => mk(44, 24, R => {
    const sk = k.pel, skd = NPR.mix(sk, '#c25a48', 0.17), ro = k.roupa;
    elipB(R, 26, 15, 16, 7, (nx, ny) => ny < -.4 ? NPR.cla(ro, .3) : ny > .45 ? NPR.esc(ro, .2) : ro);
    R(14, 16, 30, 8, '#ffffff'); R(14, 16, 30, 2, '#f4f0ff'); for (let x = 17; x < 42; x += 6) R(x, 19, 3, 1, '#d8d0f0');   // mantiña
    elipB(R, 9, 12, 9, 8.5, (nx, ny) => nx * .5 + ny * .7 < -.55 ? NPR.cla(sk, .25) : nx * .4 + ny * .6 > .55 ? skd : sk);
    elipB(R, 9, 8, 9, 5, (nx, ny) => ny < .45 ? k.pelo : null);
    R(4, 13, 3, 1, '#1d1410'); R(10, 13, 3, 1, '#1d1410'); R(3, 15, 3, 2, '#ff9aa8'); R(12, 15, 3, 2, '#ff9aa8'); R(7, 17, 3, 1, '#c86a70');
  }));
  const peluche = () => spr('pel', () => mk(12, 12, R => { const b = '#b07840', c = '#d8a870'; R(0, 0, 4, 4, b); R(8, 0, 4, 4, b); R(1, 1, 10, 7, b); R(4, 4, 4, 3, c); R(4, 3, 1, 1, '#2a1a12'); R(7, 3, 1, 1, '#2a1a12'); R(2, 7, 8, 5, b); R(4, 8, 4, 3, c); R(5, 7, 2, 2, '#e8303a'); }));
  const merenda = () => spr('mer', () => mk(12, 11, R => { R(0, 3, 12, 8, '#e8303a'); R(0, 3, 12, 2, '#ff6a6a'); R(3, 0, 6, 3, '#a8242a'); R(4, 1, 4, 1, '#e8303a'); R(2, 6, 8, 3, '#fff2c0'); R(3, 6, 5, 2, '#f2c14e'); }));
  const roupa = () => spr('rou', () => mk(12, 13, R => { R(2, 0, 8, 3, '#5fb8ff'); R(4, -1, 4, 1, '#ffffff'); R(0, 4, 12, 9, '#f2c14e'); R(5, 4, 2, 9, '#c99a2a'); R(0, 4, 3, 6, '#e8a83a'); R(9, 4, 3, 6, '#e8a83a'); R(5, 6, 2, 1, '#ffffff'); R(5, 9, 2, 1, '#ffffff'); }));
  const biberon = () => spr('bib', () => mk(6, 11, R => { R(2, 0, 2, 2, '#f2c14e'); R(1, 2, 4, 2, '#5fb8ff'); R(0, 4, 6, 7, '#ffffff'); R(1, 6, 4, 4, '#fff4c8'); R(0, 7, 6, 1, '#c8d8e8'); }));
  const chupete = () => spr('chu', () => mk(10, 9, R => { R(2, 0, 6, 4, '#ff9ac0'); R(3, 1, 4, 2, '#ffd0e0'); R(0, 4, 10, 2, '#5fb8ff'); R(3, 6, 4, 3, '#ffe08a'); }));
  ['P', 'M', 'R'].forEach(k => { $h('o-' + k).src = (k === 'P' ? peluche() : k === 'M' ? merenda() : roupa()).toDataURL(); });
  function hud(){
    ['P', 'M', 'R'].forEach(k => $h('o-' + k).classList.toggle('si', S.cousas[k]));
    $h('h-vidas').innerHTML = Array.from({length: Math.max(0, S.vidas)}, () => `<img class="px" src="${chupete().toDataURL()}" alt="">`).join('') || '—';
    $h('h-pts').textContent = S.pts; $h('h-hora').textContent = horaTxt();
  }
  hud();

  /* ---- mandos: cruceta, deslizar o dedo e teclas ---- */
  /* mando: Atenea vai cara a onde se pide e non para ata topar cunha parede. Se se pide a dirección contraria, dá a volta no momento */
  const quere = (d, d2 = null) => { if (S.fin) return; ate.quere = d; ate.quere2 = d2;
    if (d && ate.obx && ate.dir && d === OPOSTO[ate.dir]){ const o = ate.obx; ate.obx = {c: ate.c, r: ate.r}; ate.c = o.c; ate.r = o.r; ate.dir = d; if (d === 'l' || d === 'd') ate.ollar = -1; else ate.ollar = 1; } };
  /* coma o comecocos: ao soltar, Atenea segue gateando na mesma dirección ata dar cunha parede; a última dirección pedida queda gardada e xira en canto hai oco */
  const parar = () => { ate.quere2 = null; };
  /* mando dun só dedo: un pomo que se arrastra; vale a dirección dominante */
  const panca = cont.querySelector('.panca'), pomo = cont.querySelector('.pomo');
  let pId = null;
  const panMove = e => {
    const r = panca.getBoundingClientRect(), rad = r.width / 2, dx = e.clientX - (r.left + rad), dy = e.clientY - (r.top + rad);
    const m = Math.hypot(dx, dy), k = Math.min(1, (rad * .62) / (m || 1));
    pomo.style.transform = `translate(calc(-50% + ${dx * k}px), calc(-50% + ${dy * k}px))`;
    if (m > rad * .18){
      const hx = dx > 0 ? 'r' : 'l', vy = dy > 0 ? 'd' : 'u', hor = Math.abs(dx) > Math.abs(dy);
      const d = hor ? hx : vy, d2 = Math.min(Math.abs(dx), Math.abs(dy)) > Math.max(Math.abs(dx), Math.abs(dy)) * .35 ? (hor ? vy : hx) : null;   // en diagonal vale tamén o outro eixo
      quere(d, d2); panca.dataset.d = d;
    }
  };
  panca.addEventListener('pointerdown', e => { e.preventDefault(); pId = e.pointerId; panca.setPointerCapture(pId); panca.classList.add('on'); panMove(e); });
  panca.addEventListener('pointermove', e => { if (e.pointerId === pId) panMove(e); });
  const panFin = e => { if (e.pointerId !== pId) return; pId = null; panca.classList.remove('on'); pomo.style.transform = ''; delete panca.dataset.d; parar(); };
  panca.addEventListener('pointerup', panFin); panca.addEventListener('pointercancel', panFin);
  let toqueI = null;
  cv.addEventListener('pointerdown', e => { e.preventDefault(); toqueI = {x: e.clientX, y: e.clientY}; });
  cv.addEventListener('pointermove', e => {
    if (!toqueI) return; const dx = e.clientX - toqueI.x, dy = e.clientY - toqueI.y;
    if (Math.hypot(dx, dy) > 18){ quere(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u')); toqueI = {x: e.clientX, y: e.clientY}; }
  });
  cv.addEventListener('pointerup', e => {
    if (toqueI && Math.hypot(e.clientX - toqueI.x, e.clientY - toqueI.y) < 8){   // un toque: ir cara a ese lado
      const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
      const dx = x - ate.x, dy = y - ate.y; quere(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u'));
    }
    toqueI = null;
  });
  const teclas = e => { const m = {ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', a: 'l', d: 'r', w: 'u', s: 'd'}[e.key]; if (m){ e.preventDefault(); quere(m); } };
  const premidas = new Set(), solta = e => { premidas.delete(e.key); if (!premidas.size && /^(Arrow|[wasd]$)/.test(e.key)) parar(); };
  const teclasD = e => { if (/^(Arrow|[wasd]$)/.test(e.key)) premidas.add(e.key); teclas(e); };
  addEventListener('keydown', teclasD); addEventListener('keyup', solta);

  /* ---- encaixar ---- */
  const pant = cont.querySelector('.pantalla'), lenzo = cont.querySelector('.lenzo');
  const encaixar = () => {
    if (!document.body.classList.contains('xogando')){ lenzo.style.width = lenzo.style.height = ''; return; }
    const w = pant.clientWidth, h = pant.clientHeight; if (!w || !h) return;
    const lw = Math.min(w, h * W / H); lenzo.style.width = Math.floor(lw) + 'px'; lenzo.style.height = Math.floor(lw * H / W) + 'px';
  };
  const roP = new ResizeObserver(encaixar); roP.observe(pant); addEventListener('resize', encaixar); encaixar();
  /* ---- globos coma os da fase 1: caras animadas e texto, enriba de quen fala ---- */
  const capaG = document.createElement('div'); capaG.className = 'globos3'; lenzo.appendChild(capaG);
  const GL = {};
  const urlsCara = (id, ex) => [0, 1, 2, 3].map(f => NPR.cara(id, ex, f).toDataURL());
  const url1 = sp => [sp.toDataURL()];
  const caraMestra = () => { const sp = mestraS(0), c = document.createElement('canvas'); c.width = sp.width; c.height = Math.round(sp.height * 15 / 32); c.getContext('2d').drawImage(sp, 0, 0); return [c.toDataURL()]; };
  /* globos pequenos da profe e de Iris: abaixo (ou arriba se Atenea anda por abaixo), no lado onde non estea Atenea, para non tapar o xogo */
  const fora = i => { const dr = ate.x < W / 2; return {x: (dr ? 56 : 17) + i * 27, y: ate.y > H * .62 ? 16 : 84}; };
  function globoH(id, op){
    let o = GL[id];
    if (!o){ const el = document.createElement('div'); capaG.appendChild(el); o = GL[id] = {el}; }
    Object.assign(o, op, {t: op.dur || 2, fi: 0, ac: 0});
    if (op.esquina) o.esq = op.pos ? op.pos() : {x: ate.x < W / 2 ? 78 : 22, y: ate.y < H / 2 ? 80 : 22};   // na esquina contraria a onde vai Atenea
    o.el.className = 'globo g3 ' + (op.cls || 'm1') + ' anima' + (op.txt ? ' con-texto' : '') + (op.grande ? ' grande3' : '') + (op.esquina ? ' esquina3' : '') + (op.peq ? ' peq3' : '');
    o.el.innerHTML = `<span class="pezas">${op.imgs.map((f, i) => `<img class="px${op.obx && op.obx.includes(i) ? ' obx3' : ''}" src="${f[0]}" alt="">`).join('')}</span>` + (op.txt ? `<b class="dito">${op.txt}</b>` : '');
    o.imgsEl = [...o.el.querySelectorAll('img')];
    requestAnimationFrame(() => o.el.classList.add('on'));
    colocar(o);
  }
  function colocar(o){
    if (o.esq){ const e = typeof o.esq === 'function' ? o.esq() : o.esq; if (e.x > 50){ o.el.style.left = 'auto'; o.el.style.right = Math.max(2, 85 - e.x) + '%'; } else { o.el.style.right = 'auto'; o.el.style.left = Math.max(2, e.x - 15) + '%'; } o.el.style.top = e.y + '%'; return; }
    const p = o.ancla(), baixo = !o.grande && p.y < 70;                // preto do teito, o globo vai debaixo
    o.el.classList.toggle('baixo3', baixo);
    o.el.style.left = Math.max(24, Math.min(76, p.x / W * 100)) + '%'; o.el.style.top = (baixo ? (p.y + 22) / H * 100 : Math.max(o.grande ? 30 : 4, p.y / H * 100)) + '%';
  }
  function globosTic(dt){
    for (const [id, o] of Object.entries(GL)){
      o.t -= dt; o.ac += dt;
      if (o.ac > .16){ o.ac = 0; o.fi++; o.imgsEl.forEach((im, i) => { const f = o.imgs[i]; if (f.length > 1) im.src = f[o.fi % f.length]; }); }
      colocar(o);
      if (o.t <= 0){ o.el.classList.remove('on'); const el = o.el; setTimeout(() => el.remove(), 250); delete GL[id]; }
    }
  }
  let pausa = false; const vis = () => { pausa = document.hidden; }; document.addEventListener('visibilitychange', vis);

  /* ---- movemento por casas, coma o comecocos ---- */
  const libre = (c, r, d) => !parede(c + DIRS[d][0], r + DIRS[d][1]);
  function camiña(e, v, dt, decide){
    /* gateo con ritmo: cada empuxón das mans e dos xeonllos dá un pulo, e entre pulo e pulo vai algo máis amodo */
    if (e !== S.mestra && e.obx) v *= .62 + .6 * Math.abs(Math.sin((e.cicl || 0) / 9 * Math.PI));
    let paso = v * dt; e.cicl = (e.cicl || 0) + paso;
    while (paso > 0){
      if (!e.obx){ decide(e); if (!e.obx) return; }
      const tx = cx(e.obx.c), ty = cy(e.obx.r), dx = tx - e.x, dy = ty - e.y, d = Math.abs(dx) + Math.abs(dy);
      if (d <= paso){ e.x = tx; e.y = ty; e.c = e.obx.c; e.r = e.obx.r; e.obx = null; paso -= d; if (e.chega) e.chega(e); }
      else { e.x += Math.sign(dx) * Math.min(Math.abs(dx), paso); e.y += Math.sign(dy) * Math.min(Math.abs(dy), paso); paso = 0; }
    }
  }
  function decideAte(e){
    if (e.quere && libre(e.c, e.r, e.quere)) e.dir = e.quere;
    else if (e.quere2 && libre(e.c, e.r, e.quere2)) e.dir = e.quere2;          // en diagonal: se un eixo está pechado, colle o outro
    if (e.dir && libre(e.c, e.r, e.dir)) e.obx = {c: e.c + DIRS[e.dir][0], r: e.r + DIRS[e.dir][1]};
    if (e.dir === 'l') e.ollar = -1; if (e.dir === 'r') e.ollar = 1;
  }
  /* os bebés son corpos: non entran nunha casa ocupada nin reservada por outro */
  const ocupada = (c, r, eu) => bebes.some(o => o !== eu && o.est !== 'fora' && ((o.c === c && o.r === r) || (o.obx && o.obx.c === c && o.obx.r === r)));
  function camino(b, dest){
    const k = (c, r) => c + ',' + r, q = [[b.c, b.r, null]], vist = new Set([k(b.c, b.r)]);
    while (q.length){
      const [c, r, d0] = q.shift(); if (c === dest.c && r === dest.r) return d0;
      for (const [d, [dx, dy]] of Object.entries(DIRS)){ const n = k(c + dx, r + dy); if (!vist.has(n) && !paredeB(c + dx, r + dy, b)){ vist.add(n); q.push([c + dx, r + dy, d0 || d]); } }
    }
    return null;
  }
  const quieto = b => ['troca', 'descansa', 'sono2', 'baila'].includes(b.est);
  function decideBebe(b){
    const vai = d => { b.dir = d; b.obx = {c: b.c + DIRS[d][0], r: b.r + DIRS[d][1]}; if (d === 'l') b.ollar = -1; if (d === 'r') b.ollar = 1; };
    if (b.est === 'panal'){                                         // camiño do cambio de pañal
      if (MAPA[b.r][b.c] === 'E'){ b.est = 'fora'; b.t = 5; b.porta = {c: b.c, r: b.r}; aviso(`${b.nome} saíu a cambiar o pañal!`, '', 1.8); return; }
      const d = camino(b, b.porta); if (!d){ b.est = 'anda'; return; }
      if (!ocupada(b.c + DIRS[d][0], b.r + DIRS[d][1], b)) vai(d);
      return;
    }
    if (S.mestra && S.mestra.fase === 'persegue'){                   // susto: fuxir da mestra polo camiño que máis o afaste
      const m = S.mestra, ops = Object.keys(DIRS).filter(d => !paredeB(b.c + DIRS[d][0], b.r + DIRS[d][1], b) && !ocupada(b.c + DIRS[d][0], b.r + DIRS[d][1], b));
      if (ops.length){ const dist = d => Math.hypot(cx(b.c + DIRS[d][0]) - m.x, cy(b.r + DIRS[d][1]) - m.y) - (d === OPOSTO[b.dir] ? 6 : 0) + Math.random() * 4;
        vai(ops.sort((a, c) => dist(c) - dist(a))[0]); return; }
    }
    if (S.superT <= 0 && b.cool <= 0 && b.fresco <= 0 && !S.susto){             // cousas de bebés
      const r = Math.random();
      const viz = bebes.find(o => o !== b && o.est === 'anda' && o.sono <= 0 && o.cool <= 0 && Math.abs(o.c - b.c) + Math.abs(o.r - b.r) === 1);
      if (viz && r < .55){ for (const [p, q] of [[b, viz], [viz, b]]){ p.est = 'troca'; p.t = 1.8; p.par = q; p.trocado = false; } b.ollar = viz.c > b.c ? 1 : -1; viz.ollar = -b.ollar; return; }
      if (r < .025){ b.est = 'descansa'; b.t = 2; return; }
      if (r < .05){ b.est = 'sono2'; b.t = 2.6; return; }
      if (r < .072){ b.est = 'baila'; b.t = 2.2; return; }
      if (r < .088 && !bebes.some(o => o.est === 'panal' || o.est === 'fora')){
        b.est = 'panal'; b.porta = PORTAS.slice().sort((p, q) => Math.abs(p.c - b.c) - Math.abs(q.c - b.c))[0]; aviso(`Uf! ${b.nome} precisa un cambio de pañal…`, '', 1.8); return;
      }
    }
    const ops = Object.keys(DIRS).filter(d => !paredeB(b.c + DIRS[d][0], b.r + DIRS[d][1], b) && !ocupada(b.c + DIRS[d][0], b.r + DIRS[d][1], b));
    let cand = ops.filter(d => d !== OPOSTO[b.dir]); if (!cand.length) cand = ops;
    if (!cand.length) return;                                       // agarda a que lle deixen sitio
    const dist = dd => Math.hypot(b.c + DIRS[dd][0] - ate.c, b.r + DIRS[dd][1] - ate.r);
    if (S.superT > 0) vai(cand.sort((p, q) => dist(q) - dist(p))[0]);                 // fuxen da superbebé
    else if (Math.hypot(b.c - ate.c, b.r - ate.r) < 7 && Math.random() < N.persegue) vai(cand.sort((p, q) => dist(p) - dist(q))[0]);   // só a perseguen se a ven preto
    else vai(cand[Math.random() * cand.length | 0]);
  }
  ate.chega = e => {
    const k = e.c + ',' + e.r;
    if (S.galletas.delete(k)){ S.pts += 5; S.comidas++; (S.fx = S.fx || []).push({k: 'g', x: ate.x, y: ate.y, t0: performance.now() / 1000}); }
    { (S.fx = S.fx || []).push({k: 'p', x: ate.x, y: ate.y, dx: Math.random() - .5, t0: performance.now() / 1000}); }
    const bi = S.biberons.findIndex(b => b.c === e.c && b.r === e.r);
    if (bi >= 0){ (S.fx = S.fx || []).push({k: 'b', x: ate.x, y: ate.y, t0: performance.now() / 1000}); S.biberons.splice(bi, 1); S.superT = N.super; S.combo = 0; S.pts += 20; aviso('Biberón máxico: SUPERATENEA! Os outros bebés fuxen!', 'ben', 2.4); bebes.forEach(b => { if (quieto(b)) b.est = 'anda'; }); }
    for (const [k2, o] of Object.entries(COUSAS)) if (!S.cousas[k2] && o.c === e.c && o.r === e.r){
      S.cousas[k2] = true; (S.fx = S.fx || []).push({k: 'c', x: ate.x, y: ate.y, t0: performance.now() / 1000}); S.pts += 100; aviso(`Atenea colleu ${o.nome}!`, 'ben'); globoH('ate', {ancla: () => ({x: ate.x, y: ate.y - 12}), imgs: [urlsCara('atenea', 'risa'), url1(k2 === 'P' ? peluche() : k2 === 'M' ? merenda() : roupa())], obx: [1], txt: k2 === 'P' ? 'O meu osiño!' : k2 === 'M' ? 'Ñam, a merenda!' : 'A roupiña!', dur: 1.9, esquina: true});
      if (S.cousas.P && S.cousas.M && S.cousas.R){ S.todo = true; setTimeout(() => aviso('Xa ten todo! Vai á porta do xardín!', 'ben', 3), 900); }
    }
    if (S.todo && MAPA[e.r][e.c] === 'X' && !S.saida){ S.saida = 2.6; globoH('que', {ancla: () => ({x: W / 2, y: H / 2}), imgs: [urlsCara('atenea', 'risa'), url1(peluche()), url1(merenda()), url1(roupa())], obx: [1, 2, 3], txt: 'QUE!', grande: true, cls: 'm1', dur: 2.6}); }
    hud();
  };

  function choque(){
    S.vidas--; S.choro = 1.6; hud();
    aviso(S.vidas > 0 ? 'Buaaa! Un bebé quitoulle o sitio a Atenea!' : 'Buaaa! Atenea xa non pode máis…', 'mal', 1.8);
    if (S.vidas <= 0){ setTimeout(() => rematar(false), 1400); }
  }
  function reiniciar(){
    Object.assign(ate, {c: ini.c, r: ini.r, x: cx(ini.c), y: cy(ini.r), dir: null, quere: null, obx: null});
    bebes.forEach((b, i) => { const p = pen[i % pen.length]; Object.assign(b, {c: p.c, r: p.r, x: cx(p.c), y: cy(p.r), dir: null, obx: null, sono: 1 + i, est: 'anda', cool: 2, fresco: 0}); });
  }

  /* ---- mobles que caen, a mestra e Iris ---- */
  const NOMES = {a: 'un andel', c: 'unha cuna', m: 'unha mesiña', k: 'a cociña de xoguete', p: 'un coxín da piscina de bolas', d: 'o cambiador', l: 'o andel dos contos', e: 'un cabalete', x: 'un caixón de xoguetes'};
  const tipoMoble = (c, r) => MOB[c + ',' + r] || 'x';
  function tirarMoble(){
    const quen = [ate, ...bebes.filter(b => b.sono <= 0 && b.est !== 'fora')].filter(q => q !== ate || (!S.choro && !S.ateSono));
    const ops = [];
    for (const q of quen) for (const [dx, dy] of Object.values(DIRS)){ const c = q.c + dx, r = q.r + dy; if (c > 0 && r > 0 && c < CC - 1 && r < RR - 1 && G[r][c] === '#') ops.push({q, c, r}); }
    if (!ops.length) return false;
    const o = ops[Math.random() * ops.length | 0], tipo = tipoMoble(o.c, o.r), nome = o.q === ate ? 'Atenea' : o.q.nome;
    G[o.r][o.c] = ' '; S.caidas.push({c: o.c, r: o.r, k: o.c * 7 + o.r * 3}); S.ncaidas++;
    S.treme = .8; S.mestraEn = 1.2; if (o.q === ate) S.tirouAte = true;
    for (const b of bebes) if (quieto(b)){ b.est = 'anda'; b.t = 0; b.cool = 3; }
    globoH('ups' + (o.q === ate ? 'A' : o.q.i), {ancla: () => ({x: o.q.x, y: o.q.y - 12}), imgs: [o.q === ate ? urlsCara('atenea', 'susto') : [sentado(o.q, 'abertos', 'arriba', o.q.chup).toDataURL(), sentado(o.q, 'abertos', 'arriba2', o.q.chup).toDataURL()]], txt: 'Ups!', cls: 'm3', dur: 1.5, esquina: o.q === ate});
    aviso(`Cataplum! ${nome} tirou ${NOMES[tipo]}! Vén a mestra…`, 'mal', 2.4);
    return true;
  }
  function pasoMestra(m){                     // camiño máis curto ata o obxectivo
    const pass = (c, r) => c >= 0 && r >= 0 && c < CC && r < RR && G[r][c] !== '#';
    const k = (c, r) => c + ',' + r, q = [[m.c, m.r, null]], vist = new Set([k(m.c, m.r)]);
    while (q.length){
      const [c, r, d0] = q.shift(); if (c === m.dest.c && r === m.dest.r) return d0;
      for (const [d, [dx, dy]] of Object.entries(DIRS)){ const n = k(c + dx, r + dy); if (!vist.has(n) && pass(c + dx, r + dy)){ vist.add(n); q.push([c + dx, r + dy, d0 || d]); } }
    }
    return null;
  }
  function decideMestra(m){
    if (m.fase === 'persegue'){
      const espertos = [...bebes.filter(b => b.sono <= 0 && b.est !== 'fora'), ...(S.ateSono > 0 || S.choro > 0 ? [] : [ate])];
      if (!espertos.length || m.t <= 0){ m.fase = 'atende'; S.iris = 1; aviso('Chega Iris preguntando por Atenea… e a mestra vai á porta.', '', 2.2);
        globoH('iris', {ancla: () => ({x: cx(7), y: cy(RR - 1) - 14}), imgs: [urlsCara('iris')], txt: 'Ola! Que tal está hoxe Atenea?', dur: 2.6, esquina: true, peq: true, pos: () => fora(0)}); }
      else { const o = espertos.sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))[0]; m.dest = {c: o.c, r: o.r}; }
    }
    if (m.fase === 'atende'){ m.dest = {c: 7, r: RR - 2};
      if (m.c === 7 && m.r === RR - 2){ m.fase = 'fala'; m.falaT = 3.4; return; } }
    if (m.fase === 'fala') return;
    if (m.fase === 'sae') m.dest = {c: 7, r: RR - 1};
    if (m.fase === 'sae' && m.c === 7 && m.r === RR - 1){ S.mestra = null; S.iris = 0; aviso('A mestra e Iris marchan a falar fóra.', '', 1.8); return; }
    const d = pasoMestra(m); if (d){ m.obx = {c: m.c + DIRS[d][0], r: m.r + DIRS[d][1]}; m.ollar = d === 'l' ? -1 : d === 'r' ? 1 : m.ollar; }
    else if (m.fase === 'persegue') m.t -= .3;
  }
  function actualizar(dt){
    S.t += dt;
    { const h = horaTxt(); if (h !== S.horaV){ S.horaV = h; $h('h-hora').textContent = h; } }
    if (S.treme > 0) S.treme -= dt;
    for (const k of ['gAte', 'gBico', 'gTxt']) if (S[k]){ S[k].t -= dt; if (S[k].t <= 0) S[k] = null; }
    if (S.saida > 0){ S.saida -= dt; if (S.saida <= 0) rematar(true); return; }
    globosTic(dt);
    if (!S.mestra && !S.mestraEn && S.iris <= 0 && S.ncaidas < 3 && S.t >= S.proxCaida){ if (tirarMoble()) S.proxCaida = S.t + 20 + Math.random() * 12; else S.proxCaida = S.t + 2; }
    if (S.mestraEn > 0){ S.mestraEn -= dt; if (S.mestraEn <= 0){ S.mestraEn = 0; const p = [...PORTAS, {c: 7, r: RR - 1}].sort((a, b) => Math.hypot(b.c - ate.c, b.r - ate.r) - Math.hypot(a.c - ate.c, a.r - ate.r))[0]; S.mestra = {c: p.c, r: p.r, x: cx(p.c), y: cy(p.r), porta: p, obx: null, fase: 'persegue', t: 11, ollar: 1, fr: 0}; aviso('A mestra: «A durmir todo o mundo!»', 'mal', 2); } }
    if (S.mestra && S.mestra.fase === 'fala'){
      const m = S.mestra; m.falaT -= dt;
      if (!m.resposta){ m.resposta = true;
        const perdidas = N.vidas - S.vidas, txt = S.tirouAte ? 'Tirou un moble… pero é un amor!' : S.durmidos > 0 ? 'Moi ben! Repartiu bicos a todos!' : perdidas > 0 ? 'Chorou un pouquiño, pero xa está contenta.' : 'Pórtase coma unha raíña!';
        globoH('mestra', {ancla: () => ({x: m.x + 18, y: m.y - 22}), imgs: [caraMestra()], txt, dur: 2.5, esquina: true, peq: true, pos: () => fora(1)}); }
      if (m.falaT <= 0) m.fase = 'sae';
    }
    if (S.mestra){
      const m = S.mestra; m.t -= dt;
      camiña(m, 64, dt, decideMestra);
      if (S.mestra){
        m.fr = (S.t * 8 | 0) % 2;
        if (m.fase === 'persegue'){
        for (const b of bebes) if (b.sono <= 0 && b.est !== 'fora' && Math.hypot(b.x - m.x, b.y - m.y) < 11){ b.sono = 7; b.est = 'anda'; b.obx = null; aviso(`A mestra deita a ${b.nome}.`, '', 1.3); }
        if (S.ateSono <= 0 && !S.choro && Math.hypot(ate.x - m.x, ate.y - m.y) < 11){ S.ateSono = 3.5; ate.obx = null; aviso('A mestra deita a Atenea un intre… zzz', 'mal', 2); }
        }
      }
    }
    if (S.ateSono > 0){ S.ateSono -= dt; }
    if (S.choro > 0){ S.choro -= dt; if (S.choro <= 0 && S.vidas > 0) reiniciar(); return; }
    if (S.superT > 0){ S.superT -= dt; if (S.superT <= 0) aviso('Acabouse o superpoder…'); }
    const susto = !!(S.mestra && S.mestra.fase === 'persegue') || S.mestraEn > 0; S.susto = susto;
    if (S.ateSono <= 0) camiña(ate, N.vel * (S.superT > 0 ? 1.12 : 1) * (susto ? 1.22 : 1), dt, decideAte);
    ate.fr = ate.obx ? Math.floor((ate.cicl || 0) / 4.5) % 4 : 1;
    for (const b of bebes){
      if (b.sono > 0){ b.sono -= dt; continue; }
      if (b.cool > 0) b.cool -= dt; if (b.fresco > 0) b.fresco -= dt;
      if (b.est === 'fora'){
        b.t -= dt;
        if (b.t <= 0 && !ocupada(b.porta.c, b.porta.r, b)){ Object.assign(b, {est: 'anda', c: b.porta.c, r: b.porta.r, x: cx(b.porta.c), y: cy(b.porta.r), obx: null, dir: null, fresco: 2.5, cool: 5}); aviso(`${b.nome} volve co pañal limpo!`, 'ben', 1.6); }
        continue;
      }
      if (quieto(b)){
        b.t -= dt;
        if (b.est === 'troca' && !b.trocado && b.t < .9){ b.trocado = true; if (b.par && b.i < b.par.i){ const c = b.chup; b.chup = b.par.chup; b.par.chup = c; } }
        if (b.t <= 0){ b.est = 'anda'; b.cool = 4 + Math.random() * 3; }
      } else camiña(b, N.velB * (S.superT > 0 ? .7 : b.est === 'panal' ? .9 : 1) * (susto && b.est !== 'panal' ? 1.6 : 1), dt, decideBebe);
      b.fr = b.obx ? Math.floor((b.cicl || 0) / 4.5) % 4 : 1;
      if (b.est !== 'fora' && S.ateSono <= 0 && Math.hypot(b.x - ate.x, b.y - ate.y) < 10.5){
        if (S.superT > 0){
          S.combo++; const p = 50 * S.combo; S.pts += p; S.durmidos++; hud();
          aviso(`Muac! Atenea dálle un bico a ${b.nome} e queda durmido! +${p}`, 'ben', 1.6);
          globoH('bico', {ancla: () => ({x: ate.x, y: ate.y - 12}), imgs: [urlsCara('atenea', 'chisca'), url1(sentado(b, 'pechados', 'abaixo', b.chup))], obx: [1], txt: 'Muac!', cls: 'm1', dur: 1.7, esquina: true});
          const pp = pen.find(p => !ocupada(p.c, p.r, b)) || pen[b.i % pen.length]; Object.assign(b, {c: pp.c, r: pp.r, x: cx(pp.c), y: cy(pp.r), dir: null, obx: null, sono: 4.5, est: 'anda'});
        } else { choque(); return; }
      }
    }
    if (avisoT > 0){ avisoT -= dt; if (avisoT <= 0) $h('h-aviso').className = 'aviso'; }
  }

  /* ---- debuxo ---- */
  const MANTAS = ['#ffe9a8', '#ffd6e0', '#cdf0d4', '#d4e6ff'];
  const BLOQ = ['#7ac8f0', '#ffb04a', '#8ad870', '#ff8aa8'];
  /* paredes finas: multicolores ao comezo; laranxa cunha cousa, verdes con dúas e azuis con tres */
  const PALETAS = [['#ff6a6a', '#ffb03a', '#ffe04a', '#6ad46a', '#5ab0ff', '#b07aff'], ['#ff9a3a'], ['#4cc85a'], ['#4a90e8']];
  function fondo(n){
    const fk = 'fondo' + n + '_' + S.ncaidas;
    if (SP[fk]) return SP[fk];
    const c = document.createElement('canvas'); c.width = W * 3; c.height = H * 3; const gg = c.getContext('2d'); gg.scale(3, 3);
    const F = (x, y, w, h, col) => { gg.fillStyle = col; gg.fillRect(x, y, w, h); };
    const muro = (cc, r) => cc >= 0 && r >= 0 && cc < CC && r < RR && G[r][cc] === '#';
    /* chan de baldosas de goma tipo puzzle, con lingüetas e algunha letra */
    const GOMA = ['#fbeed2', '#f4e4c0', '#fdf3de', '#f0dcb4'], XO0 = ['#e8303a', '#2f6ae8', '#f2c14e', '#5cc28a', '#e84aa8', '#ff8a3a'];
    for (let r = 0; r < RR; r++) for (let cc = 0; cc < CC; cc++){ const x = cc * T, y = OY + r * T, col = GOMA[(cc * 3 + r * 5) % 4];
      F(x, y, T, T, col); F(x + 1, y + 1, T - 2, T - 2, NPR.cla(col, .16)); F(x, y, T, .5, 'rgba(160,120,70,.25)'); F(x, y, .5, T, 'rgba(160,120,70,.25)');
      gg.fillStyle = (cc + r) % 2 ? NPR.esc(col, .06) : NPR.cla(col, .3); for (const [a, b] of (cc + r) % 2 ? [[T / 2, 0], [0, T / 2]] : [[T, T / 2], [T / 2, T]]){ gg.beginPath(); gg.arc(x + a, y + b, 2.2, 0, 7); gg.fill(); }
      if ((cc * 7 + r * 11) % 13 === 0){ gg.fillStyle = XO0[(cc + r) % 6] + '55'; gg.font = 'bold 10px sans-serif'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('ABCDEFG123'[(cc * 3 + r) % 10], x + T / 2, y + T / 2 + 1); } }
    gg.textAlign = 'left'; gg.textBaseline = 'alphabetic';
    for (let r = 0; r < RR; r++) for (let cc = 0; cc < CC; cc++) if (MAPA[r][cc] === 'B'){ const x = cc * T, y = OY + r * T; F(x, y, T, T, '#bfe3ff'); for (let i = 0; i < 8; i++){ const a = x + 2 + ((cc * 5 + r * 3 + i * 7) % 8) * 2, b = y + 2 + ((cc * 3 + r * 7 + i * 5) % 8) * 2; gg.fillStyle = 'rgba(74,44,32,.6)'; gg.beginPath(); gg.arc(a, b, 2.2, 0, 7); gg.fill(); gg.fillStyle = XO0[(cc + r + i) % 6]; gg.beginPath(); gg.arc(a, b - .3, 1.7, 0, 7); gg.fill(); } }
    /* sombras suaves dos mobles no chan */
    for (let r = 0; r < RR; r++) for (let cc = 0; cc < CC; cc++) if (muro(cc, r)){ const x = cc * T, y = OY + r * T; gg.fillStyle = 'rgba(90,55,25,.13)'; gg.fillRect(x + 3, y + 4, T, T); gg.fillStyle = 'rgba(90,55,25,.07)'; gg.fillRect(x + 5, y + 7, T, T); }
    const pal = PALETAS[n], cor = (cc, r) => pal[(cc * 5 + r * 3) % pal.length];
    const L = '#4a2c20', mad = '#c8925a', madC = '#e0b07a', madE = '#9a6a3a';
    const XO = ['#e8303a', '#2f6ae8', '#f2c14e', '#5cc28a', '#e84aa8', '#ff8a3a'];
    const caixa = (x, y, w, h, col) => { F(x - 1, y - 1, w + 2, h + 2, L); F(x, y, w, h, col); F(x, y, w, 2, NPR.cla(col, .4)); F(x, y + h - 2, w, 2, NPR.esc(col, .22)); };
    /* xoguetes pequenos enriba dos andeis */
    const xogo = (x, y, k) => {
      const t = k % 5;
      if (t === 0){ caixa(x, y - 4, 4, 4, XO[k % 6]); caixa(x + 5, y - 4, 4, 4, XO[(k + 2) % 6]); caixa(x + 2, y - 8, 4, 4, XO[(k + 4) % 6]); }   // bloques
      if (t === 1){ gg.fillStyle = L; gg.beginPath(); gg.arc(x + 5, y - 4, 4.5, 0, 7); gg.fill(); gg.fillStyle = XO[k % 6]; gg.beginPath(); gg.arc(x + 5, y - 4, 3.5, 0, 7); gg.fill(); F(x + 3, y - 6, 2, 1, '#ffffff'); }   // pelota
      if (t === 2){ F(x - 1, y - 6, 12, 5, L); F(x, y - 5, 10, 3, XO[k % 6]); F(x + 2, y - 7, 6, 2, XO[k % 6]); F(x + 1, y - 2, 2, 2, L); F(x + 7, y - 2, 2, 2, L); }   // cochiño
      if (t === 3){ F(x + 1, y - 10, 3, 3, '#b07840'); F(x + 6, y - 10, 3, 3, '#b07840'); F(x + 1, y - 9, 8, 5, '#b07840'); F(x + 2, y - 4, 6, 4, '#b07840'); F(x + 3, y - 7, 1, 1, L); F(x + 6, y - 7, 1, 1, L); F(x + 4, y - 6, 2, 1, '#e8a878'); }   // osiño
      if (t === 4){ F(x, y - 9, 9, 9, L); F(x + 1, y - 8, 7, 7, '#ffffff'); F(x + 2, y - 7, 2, 5, XO[k % 6]); F(x + 5, y - 7, 2, 5, XO[(k + 3) % 6]); }   // contos
    };
    for (let r = 0; r < RR; r++) for (let cc = 0; cc < CC; cc++){
      if (!muro(cc, r)) continue;
      const x = cc * T, y = OY + r * T, col = cor(cc, r), k = cc * 7 + r * 3;
      const es = muro(cc - 1, r), de = muro(cc + 1, r), ar = muro(cc, r - 1), ab = muro(cc, r + 1);
      if (r === 0){                                                        // parede do fondo con debuxos dos nenos
        F(x, y, T, T, '#fff3d8'); F(x, y + 14, T, 4, mad); F(x, y + 14, T, 1, madC); F(x, y + 17, T, 1, L);
        if (cc % 2 && cc > 1 && cc < CC - 2 && (cc < 5 || cc > 9)){ F(x + 2, y + 3, 14, 10, L); F(x + 3, y + 4, 12, 8, '#ffffff'); F(x + 8, y + 2, 2, 2, '#e8303a');
          if (cc % 4 === 1){ F(x + 4, y + 5, 3, 3, '#f2c14e'); F(x + 8, y + 8, 6, 3, '#e8303a'); F(x + 9, y + 6, 4, 2, '#e8303a'); F(x + 3, y + 11, 12, 1, '#5cc28a'); }   // casa e sol
          else { F(x + 7, y + 5, 3, 3, '#f6c8a0'); F(x + 8, y + 8, 1, 3, '#2f6ae8'); F(x + 6, y + 8, 5, 1, '#2f6ae8'); F(x + 4, y + 6, 1, 1, '#e84aa8'); F(x + 12, y + 5, 1, 1, '#e84aa8'); } }   // monicreque
        continue;
      }
      if (r === RR - 1){                                                   // baúis de xoguetes abaixo
        caixa(x + 1, y + 4, T - 2, T - 6, col); F(x + 1, y + 8, T - 2, 1, NPR.esc(col, .3)); F(x + 7, y + 9, 4, 3, '#f2c14e'); F(x + 8, y + 10, 2, 1, L);
        continue;
      }
      if (cc === 0 || cc === CC - 1){                                      // vestiarios cos abrigos colgados
        F(x, y, T, T, '#fff3d8'); caixa(x + 3, y + 6, T - 6, T - 8, NPR.cla(col, .25));   // caixón baixo de xoguetes (sen abrigos colgados, para ver mellor)
        F(x + 5, y + 9, 3, 3, XO[(k + 1) % 6]); F(x + 10, y + 9, 3, 3, XO[(k + 3) % 6]); xogo(x + 4, y + 2, k);
        continue;
      }
      const tp = MOB[cc + ',' + r] || 'x', ig = (a, b) => muro(a, b) && MOB[a + ',' + b] === tp;
      const sE = ig(cc - 1, r), sD = ig(cc + 1, r), sA = ig(cc, r - 1), sB = ig(cc, r + 1);
      const x0 = x + (sE ? 0 : 1), x1 = x + T - (sD ? 0 : 1), y0 = y + (sA ? 0 : 1), y1 = y + T - (sB ? 0 : 1), w = x1 - x0, h = y1 - y0;
      const caixaU = (xa, ya, wa, ha, col) => { F(xa - (sE ? 0 : 1), ya - (sA ? 0 : 1), wa + (sE ? 0 : 1) + (sD ? 0 : 1), ha + (sA ? 0 : 1) + (sB ? 0 : 1), L); F(xa, ya, wa, ha, col); if (!sA) F(xa, ya, wa, 2, NPR.cla(col, .4)); if (!sB) F(xa, ya + ha - 2, wa, 2, NPR.esc(col, .22)); };
      const PAS = ['#ffb3c1', '#a8d8ff', '#b8e8a8', '#ffe08a', '#d8c0ff', '#ffc89a'];
      if (tp === 'a'){ caixaU(x0, y + 3, w, 13, '#e6c28a'); F(x0, y + 9, w, 1, '#b88a52');                               // andel de madeira con cestas
        F(x + 2, y + 4, 6, 4, col); F(x + 10, y + 4, 6, 4, pal[(k + 2) % pal.length]); F(x + 2, y + 10, 6, 5, pal[(k + 1) % pal.length]); F(x + 10, y + 10, 6, 5, col);
        F(x + 2, y + 4, 6, 1, 'rgba(255,255,255,.5)'); F(x + 10, y + 4, 6, 1, 'rgba(255,255,255,.5)'); xogo(x + 4, y + 2, k); }
      else if (tp === 'c'){ caixaU(x0, y0, w, h, '#ffffff');                                                            // cuna con barrotes
        const manta = PAS[((cc - (sE ? 1 : 0)) * 3 + (r - (sA ? 1 : 0))) % PAS.length];
        F(x0 + (sE ? 0 : 2), y0 + (sA ? 0 : 2), w - (sE ? 0 : 2) - (sD ? 0 : 2), h - (sA ? 0 : 2) - (sB ? 0 : 2), '#fdfbf6');
        if (!sA){ F(x + 4, y0 + 3, T - 8, 5, '#ffffff'); F(x + 4, y0 + 7, T - 8, 1, '#d8d0c0'); } else { F(x0 + (sE ? 0 : 2), y, w - (sE ? 0 : 2) - (sD ? 0 : 2), T - (sB ? 0 : 3), manta); for (let j = 3; j < T - 3; j += 5) F(x0 + (sE ? 0 : 2), y + j, w - (sE ? 0 : 2) - (sD ? 0 : 2), 1, NPR.cla(manta, .35)); }
        if (!sB) for (let j = x0 + 1; j < x1; j += 3) F(j, y1 - 6, 1, 5, '#e2dccc'); if (!sB) F(x0, y1 - 7, w, 1, '#e2dccc'); }
      else if (tp === 'm'){ caixaU(x0 + 1, y0 + 2, w - 2, h - 6, '#f8e4bc');                                           // mesiña e cadeiriñas
        if (!sB){ F(x + 5, y + T - 5, 8, 5, L); F(x + 6, y + T - 4, 6, 3, XO[k % 6]); }
        if (k % 2){ F(x + 5, y + 5, 8, 6, '#ffffff'); F(x + 7, y + 7, 3, 2, XO[k % 6]); } else for (let j = 0; j < 4; j++) F(x + 5 + j * 2, y + 6, 1, 4, XO[(k + j) % 6]); }
      else if (tp === 'k'){ caixaU(x0, y + 2, w, 15, '#fdf6ec'); F(x0, y + 4, w, 2, '#9ad8c0');                          // cociña de xoguete
        if (!sE){ for (const [a, b] of [[5, 8], [12, 8]]){ gg.fillStyle = '#4a4a52'; gg.beginPath(); gg.arc(x + a, y + b, 2.4, 0, 7); gg.fill(); gg.fillStyle = '#e8303a'; gg.beginPath(); gg.arc(x + a, y + b, 1, 0, 7); gg.fill(); } F(x + 3, y + 11, 12, 5, L); F(x + 4, y + 12, 10, 3, '#ffd89a'); }
        else { F(x + 3, y + 7, 12, 5, '#9ac0e8'); F(x + 4, y + 8, 6, 2, '#c8e4ff'); F(x + 8, y + 3, 2, 4, '#b8b8c0'); F(x + 3, y + 13, 12, 3, '#e8dcc8'); } }
      else if (tp === 'p'){ caixaU(x0, y0, w, h, '#a8d4f8'); F(x0 + (sE ? 0 : 2), y0 + (sA ? 0 : 2), w - (sE ? 0 : 2) - (sD ? 0 : 2), 3, '#d8eeff');   // piscina de bolas
        for (let j = 0; j < 3; j++){ const a = x + 3 + ((k + j * 3) % 7) * 2, b = y + 6 + ((k * 3 + j * 5) % 5) * 2; gg.fillStyle = L; gg.beginPath(); gg.arc(a, b, 2.2, 0, 7); gg.fill(); gg.fillStyle = XO[(k + j) % 6]; gg.beginPath(); gg.arc(a, b, 1.6, 0, 7); gg.fill(); } }
      else if (tp === 'd'){ caixaU(x0, y0, w, h, '#ffffff'); F(x0 + 2, y0 + 2, w - 4, sA ? h - 2 : h - 4, '#b8ecd8');      // cambiador
        if (!sA){ F(x + 4, y + 4, 10, 4, '#ffffff'); F(x + 4, y + 8, 10, 1, '#d8d0e8'); } else { F(x + 5, y + 4, 8, 6, '#a8d8ff'); F(x + 6, y + 3, 6, 1, '#ffffff'); } }
      else if (tp === 'l'){ caixaU(x0, y + 5, w, 11, '#e6c28a');                                                        // contos
        for (let j = 0; j < 3; j++){ F(x + 2 + j * 5, y + 7, 4, 7, XO[(k + j * 2) % 6]); F(x + 3 + j * 5, y + 9, 2, 2, '#ffffff'); } }
      else if (tp === 'e'){ F(x + 3, y + 3, 1, 14, madE); F(x + 14, y + 3, 1, 14, madE); caixa(x + 2, y + 1, 14, 11, '#ffffff');   // cabalete
        F(x + 4, y + 3, 4, 4, XO[k % 6]); F(x + 9, y + 6, 5, 4, XO[(k + 2) % 6]); F(x + 4, y + 9, 9, 1, '#5cc28a'); }
      else { caixa(x + 1, y + 3, T - 2, T - 5, col); F(x + 1, y + 7, T - 2, 1, NPR.esc(col, .3)); F(x + 7, y + 8, 4, 3, '#f2c14e'); }
    }
    /* rótulo da gardería na parede de arriba */
    F(96, 2, 78, 14, '#4a2c20'); F(97, 3, 76, 12, '#ffcf4a'); F(97, 3, 76, 2, '#ffe28a');
    gg.fillStyle = '#4a2c20'; gg.font = 'bold 10px sans-serif'; gg.textAlign = 'center'; gg.fillText('GARDERÍA', 135, 13);
    for (let x = 6, i = 0; x < 90; x += 9, i++){ gg.fillStyle = BLOQ[i % 4]; gg.beginPath(); gg.moveTo(x, 3); gg.lineTo(x + 8, 3); gg.lineTo(x + 4, 10); gg.fill(); }
    for (let x = 180, i = 0; x < 264; x += 9, i++){ gg.fillStyle = BLOQ[(i + 2) % 4]; gg.beginPath(); gg.moveTo(x, 3); gg.lineTo(x + 8, 3); gg.lineTo(x + 4, 10); gg.fill(); }
    /* mobles caídos: xoguetes e roupa esparexidos polo chan */
    for (const q of S.caidas){
      const x = q.c * T, y = OY + q.r * T;
      for (let i = 0; i < 5; i++){ const xx = x + 2 + ((q.k * 7 + i * 5) % 13), yy = y + 3 + ((q.k * 3 + i * 7) % 12); F(xx - 1, yy - 1, 5, 4, '#4a2c20'); F(xx, yy, 3, 2, ['#e8303a', '#2f6ae8', '#f2c14e', '#5cc28a', '#e84aa8'][(q.k + i) % 5]); }
      F(x + 3, y + 13, 12, 3, 'rgba(70,40,20,.18)');
    }
    SP[fk] = c; return c;
  }
  function globo(x, y, txt){
    g.font = 'bold 9px sans-serif'; const w = Math.ceil(g.measureText(txt).width) + 10, bx = Math.max(2, Math.min(W - w - 2, x - w / 2)), by = Math.max(OY + 2, y - 20);
    R(bx - 1, by - 1, w + 2, 16, '#4a2c20'); R(bx, by, w, 14, '#ffffff'); R(x - 2, by + 14, 5, 3, '#4a2c20'); R(x - 1, by + 14, 3, 2, '#ffffff');
    g.fillStyle = '#2a1a12'; g.fillText(txt, bx + 5, by + 10);
  }
  /* globos con debuxos: caras, cousas e texto */
  function globoDebuxo(x, y, pezas, op = {}){
    const sep = 3, alto = Math.max(...pezas.map(p => p.h)) + 8, ancho = pezas.reduce((a, p) => a + p.w + sep, -sep) + 10;
    const bx = Math.max(2, Math.min(W - ancho - 2, x - ancho / 2)), by = Math.max(2, Math.min(H - alto - 8, y - alto - 6));
    R(bx - 1, by - 1, ancho + 2, alto + 2, '#4a2c20'); R(bx, by, ancho, alto, op.fondo || '#ffffff');
    const tx = Math.max(bx + 4, Math.min(bx + ancho - 6, x)); R(tx - 2, by + alto, 5, 4, '#4a2c20'); R(tx - 1, by + alto, 3, 3, op.fondo || '#ffffff');
    let px = bx + 5;
    for (const p of pezas){ const py = by + 4 + (alto - 8 - p.h) / 2; if (p.img) g.drawImage(p.img, Math.round(px), Math.round(py), p.w, p.h); else if (p.txt){ g.fillStyle = p.cor || '#2a1a12'; g.font = `bold ${p.fs || 9}px sans-serif`; g.fillText(p.txt, px, py + p.h - 2); } px += p.w + sep; }
  }
  const cara = (id, ex, fr = 0, k = .62) => { const c = NPR.cara(id, ex, fr); return {img: c, w: Math.round(c.width * k), h: Math.round(c.height * k)}; };
  const peza = (sp, k = 1) => ({img: sp, w: Math.round(sp.w2 * k), h: Math.round(sp.h2 * k)});
  const texto = (txt, fs = 9, cor) => { g.font = `bold ${fs}px sans-serif`; return {txt, fs, cor, w: Math.ceil(g.measureText(txt).width), h: fs + 2}; };
  function bebeSp(sp, x, y, ollar, k = .94){
    const w = sp.w2 * k, h = sp.h2 * k;
    g.save(); g.translate(Math.round(x), Math.round(y)); if (ollar > 0) g.scale(-1, 1); g.drawImage(sp, -w / 2, -h + 6, w, h); g.restore();
  }
  function debuxar(t){
    const tr = S.treme > 0 ? S.treme * 5 : 0;
    g.setTransform(3, 0, 0, 3, (Math.random() - .5) * tr * 3, (Math.random() - .5) * tr * 3); g.imageSmoothingEnabled = false;
    g.drawImage(fondo(Object.values(S.cousas).filter(Boolean).length), 0, 0, W, H);
    reloxoParede(g, 186, 9, 6);   /* reloxo da parede, á beira do rótulo */
    /* porta do xardín */
    const px = cx(7), py = cy(RR - 1);
    if (!S.todo){ R(px - 10, py - 5, 20, 10, '#4a2c20'); R(px - 9, py - 4, 18, 8, '#b8743a'); for (let x = -7; x < 8; x += 4) R(px + x, py - 4, 1, 8, '#8a5a30'); R(px + 5, py - 1, 2, 2, '#f2c14e'); }
    else { const k = (t * 4 | 0) % 2; R(px - 10, py - 5, 20, 10, '#4a2c20'); R(px - 9, py - 4, 18, 8, '#7ad06a'); R(px - 4, py - 3 + k, 8, 3, '#ffffff'); R(px - 2, py, 4, 3, '#ffffff'); }
    /* portas laterais do cambio de pañal */
    for (const p of PORTAS){ const x = cx(p.c), y = cy(p.r); R(x - 5, y - 9, 10, 18, '#4a2c20'); R(x - 4, y - 8, 8, 16, '#b8d8f8'); R(x - 3, y - 3, 6, 5, '#ffffff'); R(x - 3, y - 3, 6, 1, '#5fb8ff'); R(x - 1, y + 2, 2, 1, '#c8d8e8'); }
    /* galletiñas e biberóns */
    for (const k of S.galletas){ const [c, r] = k.split(',').map(Number); R(cx(c) - 1.5, cy(r) - 1.5, 3, 3, '#c8803a'); R(cx(c) - .5, cy(r) - 1.5, 1, 1, '#f0b870'); }
    for (const b of S.biberons){ const s = biberon(), up = Math.sin(t * 5 + b.c) * 1.5; D(s, cx(b.c) - s.w2 / 2, cy(b.r) - s.h2 / 2 - 1 + up); }
    for (const [k, o] of Object.entries(COUSAS)) if (!S.cousas[k]){
      const s = k === 'P' ? peluche() : k === 'M' ? merenda() : roupa(), up = Math.sin(t * 3) * 1.5;
      g.fillStyle = 'rgba(255,240,120,.45)'; g.beginPath(); g.arc(cx(o.c), cy(o.r), 9 + Math.sin(t * 4), 0, 7); g.fill();
      D(s, cx(o.c) - s.w2 / 2, cy(o.r) - s.h2 / 2 + up);
    }
    /* bebés */
    for (const b of bebes){
      if (b.est === 'fora') continue;
      g.fillStyle = NPR.esc(b.roupa, .1) + '88'; g.beginPath(); g.ellipse(b.x, b.y + 5, 9, 3, 0, 0, 7); g.fill();      // marca de cor de cada bebé
      if (b.sono > 0){
        const s = durmindo(b); D(s, b.x - s.w2 / 2, b.y - s.h2 / 2);
        const z = (t * 2 + b.i) % 1; g.fillStyle = '#5a6ab0'; g.font = 'bold 8px sans-serif'; g.fillText('z', b.x + 6 + z * 4, b.y - 6 - z * 8);
        continue;
      }
      if (quieto(b)){
        const f2 = (t * 5 | 0) % 2;
        const ol = b.est === 'sono2' ? ((t * 1.5 | 0) % 3 === 2 ? 'pechados' : 'medio') : 'abertos';
        const br = b.est === 'baila' ? (f2 ? 'arriba' : 'arriba2') : b.est === 'troca' ? 'diante' : 'abaixo';
        const sp = sentado(b, ol, br, b.chup), dy = b.est === 'baila' ? -Math.abs(Math.sin(t * 10)) * 2 : b.est === 'sono2' ? Math.sin(t * 3) : 0;
        D(sp, b.x - sp.w2 / 2, b.y - sp.h2 + 7 + dy);
        if (b.est === 'baila'){ const nx = b.x + (f2 ? 8 : -11), ny = b.y - 16 - (t * 6 % 3); R(nx, ny, 1, 5, '#e84aa8'); R(nx - 2, ny + 4, 2, 2, '#e84aa8'); R(nx + 1, ny, 2, 1, '#e84aa8'); }
        if (b.est === 'sono2'){ const z = (t * 1.4 + b.i) % 1; g.fillStyle = '#5a6ab0'; g.font = 'bold 7px sans-serif'; g.fillText('z', b.x + 6 + z * 3, b.y - 12 - z * 6); }
        if (b.est === 'descansa'){ const k = (t * 2 | 0) % 2; R(b.x + 7, b.y - 12 - k, 3, 2, '#ffffff'); R(b.x + 9, b.y - 14 - k, 2, 2, '#ffffff'); }
        if (b.est === 'troca' && b.par && b.i < b.par.i){
          const p = Math.max(0, Math.min(1, (1.8 - b.t) / 1.2)), ax = b.x, ay = b.y - 6, bx = b.par.x, by = b.par.y - 6, alto = Math.sin(p * Math.PI) * 10;
          if (p > 0 && p < 1){ const c1 = b.trocado ? b.par.chup : b.chup, c2 = b.trocado ? b.chup : b.par.chup;
            R(ax + (bx - ax) * p - 2, ay + (by - ay) * p - alto, 4, 3, c1); R(bx + (ax - bx) * p - 2, by + (ay - by) * p - alto, 4, 3, c2); }
          if (p >= 1){ const k = (t * 3 | 0) % 2; R((ax + bx) / 2 - 2, Math.min(ay, by) - 10 - k, 2, 2, '#ff5a7a'); R((ax + bx) / 2 + 1, Math.min(ay, by) - 10 - k, 2, 2, '#ff5a7a'); R((ax + bx) / 2 - 1, Math.min(ay, by) - 8 - k, 3, 2, '#ff5a7a'); }
        }
        continue;
      }
      bebeSp(gatea(b, b.fr, false, b.chup), b.x, b.y, b.ollar);
      if (S.susto && b.est !== 'panal'){ const k = (t * 6 + b.i) % 1; R(b.x + 6, b.y - 14 + k * 4, 2, 3, '#7ec8f8'); R(b.x - 1, b.y - 22, 2, 5, '#e8303a'); R(b.x - 1, b.y - 16, 2, 2, '#e8303a'); for (let j = 0; j < 3; j++) R(b.x - 12 * b.ollar - j * 3 * b.ollar, b.y - 4 + j * 3, 3, 1, 'rgba(120,100,80,.5)'); }
      if (b.est === 'panal') for (let k = 0; k < 3; k++){ const a = t * 4 + k * 2; R(b.x - 6 + k * 5 + Math.sin(a) * 1.5, b.y - 14 - ((t * 8 + k * 3) % 6), 1, 3, '#8ac840'); }   // fedor!
      if (b.fresco > 0 && (t * 6 | 0) % 2) for (let k = 0; k < 3; k++){ const a = t * 3 + k * 2.1; R(b.x + Math.cos(a) * 10, b.y - 6 + Math.sin(a) * 6, 2, 2, '#fff2a0'); }
      if (S.superT > 0 && (S.superT > 1.5 || (t * 6 | 0) % 2)){ R(b.x - 2, b.y - 16, 4, 6, '#ffffff'); R(b.x - 1, b.y - 15, 2, 3, '#7ec8f8'); }   // pinga de medo
    }
    /* Atenea */
    const sup = S.superT > 0 && (S.superT > 1.5 || (t * 8 | 0) % 2);
    if (S.ateSono > 0){
      const s = durmindo(ATE); D(s, ate.x - s.w2 / 2, ate.y - s.h2 / 2);
      const z = (t * 2) % 1; g.fillStyle = '#5a6ab0'; g.font = 'bold 8px sans-serif'; g.fillText('z', ate.x + 6 + z * 4, ate.y - 6 - z * 8);
    } else if (S.choro > 0){
      bebeSp(gatea(ATE, 0), ate.x, ate.y, ate.ollar, .98);
      R(ate.x - 7, ate.y - 8, 2, 4, '#7ec8f8'); R(ate.x + 5, ate.y - 8, 2, 4, '#7ec8f8');
      globo(ate.x, ate.y - 10, 'Buaaa!');
    } else {
      if (sup){ g.fillStyle = 'rgba(255,230,90,.35)'; g.beginPath(); g.arc(ate.x, ate.y, 11, 0, 7); g.fill(); }
      bebeSp(gatea(ATE, ate.fr, sup), ate.x, ate.y, ate.ollar, .98);
      if (S.susto && !sup){ const k = (t * 6) % 1; R(ate.x + 7, ate.y - 16 + k * 4, 2, 3, '#7ec8f8'); }
      if (sup) for (let i = 0; i < 3; i++){ const a = t * 5 + i * 2.1; R(ate.x + Math.cos(a) * 12, ate.y - 4 + Math.sin(a) * 7, 2, 2, '#fff2a0'); }
    }
    /* a mestra */
    if (S.mestra){ const m = S.mestra, sp = mestraS(m.fr);
      g.fillStyle = 'rgba(60,30,10,.28)'; g.beginPath(); g.ellipse(m.x, m.y + 6, 8, 3, 0, 0, 7); g.fill();
      g.drawImage(sp, Math.round(m.x - sp.w2 * .45), Math.round(m.y + 7 - sp.h2 * .9), Math.round(sp.w2 * .9), Math.round(sp.h2 * .9)); }
    /* Iris asomada á porta do xardín */
    if (S.iris > 0){
      const sp = NPR.sprite('iris', 0), k = .62, x = cx(7), y = cy(RR - 1) + 8;
      g.drawImage(sp, Math.round(x - sp.width * k / 2), Math.round(y - sp.height * k), Math.round(sp.width * k), Math.round(sp.height * k));
    }
    /* efectos: sol da tarde de decembro entrando en raios, po na luz, rastro do gateo e chispas ao comer */
    { const T0 = t, SC = (x, y) => [x, y];
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++){ const a = .07 + .03 * Math.sin(t * .6 + i * 2), x0 = -40 + i * 95; const gr = g.createLinearGradient(x0, 0, x0 + 120, H); gr.addColorStop(0, `rgba(255,214,150,${a})`); gr.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0 + 34, 0); g.lineTo(x0 + 150, H); g.lineTo(x0 + 96, H); g.closePath(); g.fill(); }
      const hs = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
      for (let i = 0; i < 30; i++){ const ph = (t * (.015 + hs(i) * .025) + hs(i + 9)) % 1, x = (hs(i + 3) * W + Math.sin(t * .7 + i) * 6 + ph * 40) % W, y = ph * H, a = Math.sin(ph * Math.PI) * (.3 + .3 * Math.sin(t * 2 + i)); g.fillStyle = `rgba(255,240,200,${a})`; g.fillRect(x, y, 1.2, 1.2); }
      g.restore();
      if (S.fx) S.fx = S.fx.filter(f => T0 - f.t0 < (f.k === 'p' ? .7 : .9));
      for (const f of S.fx || []){ const [x, y] = SC(f.x, f.y), e = (T0 - f.t0) / (f.k === 'p' ? .7 : .9);
        if (f.k === 'p'){ g.fillStyle = `rgba(200,170,130,${.45 * (1 - e)})`; g.beginPath(); g.ellipse(x + f.dx * e * 4, y + 3 - e * 3, 1.5 + e * 2.5, 1 + e * 1.2, 0, 0, 7); g.fill(); continue; }
        const n = f.k === 'g' ? 6 : 12, rr = (f.k === 'g' ? 7 : 14) * (.3 + e), cor = f.k === 'g' ? '255,210,120' : f.k === 'b' ? '255,120,160' : '255,240,140';
        for (let i = 0; i < n; i++){ const a = i / n * 6.283 + f.t0; g.fillStyle = `rgba(${cor},${1 - e})`; g.fillRect(x + Math.cos(a) * rr - 1, y - 6 + Math.sin(a) * rr * .7 - 1, 2, 2); }
        if (f.k === 'g'){ g.fillStyle = `rgba(255,255,255,${1 - e})`; g.font = 'bold 7px sans-serif'; g.textAlign = 'center'; g.fillText('+5', x, y - 12 - e * 8); } }
    }
    /* barra do superpoder */
    if (S.superT > 0){ R(W / 2 - 41, OY + 12, 82, 5, '#4a2c20'); R(W / 2 - 40, OY + 13, 80 * S.superT / N.super, 3, '#e8303a'); }
  }

  function rematar(ok){
    if (S.fin) return; S.fin = true;
    setTimeout(() => {
      limpar();
      if (!ok){ api.fin({ok: false, titulo: 'Atenea quedou sen chupetes!', detalle: [`Cousas recollidas: ${Object.values(S.cousas).filter(Boolean).length} de 3`, `Galletiñas: ${S.comidas}`]}); return; }
      const tempo = Math.round(S.t), bonus = Math.max(0, 180 - tempo) * 2;
      const puntos = Math.round(S.pts + S.vidas * 80 + bonus);
      api.fin({ok: true, puntos, titulo: 'Atenea sae ao xardín co peluche, a merenda e a roupa!',
        detalle: [`Tempo: ${Math.floor(tempo / 60)}:${String(tempo % 60).padStart(2, '0')}`, `Galletiñas: ${S.comidas} de ${totalG}`, `Bebés durmidos: ${S.durmidos}`, `Chupetes que lle quedan: ${S.vidas}`]});
    }, 700);
  }

  let run = true, raf = 0, last = 0;
  function loop(t){
    if (!run) return;
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0); last = t;
    if (!pausa && !S.fin) actualizar(dt);
    debuxar(t / 1000);
    raf = requestAnimationFrame(loop);
  }
  function limpar(){
    run = false; cancelAnimationFrame(raf); capaG.remove(); roP.disconnect(); removeEventListener('resize', encaixar); removeEventListener('keydown', teclasD); removeEventListener('keyup', solta);
    document.removeEventListener('visibilitychange', vis);
  }
  aviso('Recolle o peluche, a merenda e a roupa… e esquiva os bebés!', '', 3);
  raf = requestAnimationFrame(loop);
  return {stop: limpar};
};
NP.xogos2d[3].axuda = 'Move a Atenea cun só dedo: <b>arrastra o pomo do mando</b> cara a onde queiras ir: coma no comecocos, Atenea segue gateando sen parar ata dar cunha parede, e se pides un xiro antes de tempo, faino en canto hai oco (tamén podes deslizar o dedo sobre o labirinto ou usar as frechas). Recolle <b>o peluche, a merenda e a roupa</b> (están nas esquinas) e despois vai á <b>porta do xardín</b>. Se un bebé te pilla, Atenea chora e perde un chupete. Os <b>biberóns máxicos</b> converten a Atenea en <b>Superatenea</b> uns segundos: os outros bebés fuxen e, se os tocas, quedan durmidos. As galletiñas dan puntos. Ollo: os bebés tamén descansan, trocan os chupetes, bailan ou saen a cambiar o pañal… pero quietos tamén te pillan! Ata tres veces por partida alguén tira un moble: treme todo e vén a mestra a deitar a todo o mundo (tamén a Atenea, un intre). Os mobles cambian de cor con cada cousa que recolles.';
NP.xogos2d[3].niveis = {facil: 'Dous bebés lentos, 4 chupetes e superpoder longo', normal: 'Tres bebés que te buscan a miúdo e 3 chupetes', dificil: 'Catro bebés rápidos que te perseguen, superpoder curto e só 3 biberóns'};
}

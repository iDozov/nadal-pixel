/* Fase 3 — Atenea: os superpoderes de Atenea (labirinto na gardería) */
{
const T = 18, OY = 0, W0 = 270, H0 = 342;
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

NP.xogos[3] = function(cont, api){
  let W = W0, H = H0;   // a vista adáptase á forma da pantalla
  const N = NP.marxe(NIV[api.nivel] || NIV.normal, api, (k, n) => ({vidas: n.vidas + 1, super: n.super * k, velB: n.velB / Math.sqrt(k)}));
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
      <div class="panca iso"><i class="fr fu">▲</i><i class="fr fl">◀</i><i class="fr fr2">▶</i><i class="fr fd">▼</i><b class="pomo"></b></div>
    </div>`;
  const cv = cont.querySelector('canvas'); let g = cv.getContext('2d');   /* «let»: os mobles debúxanse unha vez nunha capa propia */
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
  function aviso(t, cls = '', dur = 2){ NP.son && NP.son.aviso(cls); const a = $h('h-aviso'); a.textContent = t; a.className = 'aviso on ' + cls; avisoT = dur; }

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
  /* na vista isométrica os eixos do labirinto van en diagonal: escóllese o eixo que mellor casa co xesto */
  const ISO = {r: [1, .5], d: [-1, .5], l: [-1, -.5], u: [1, -.5]};
  const isoDir = (dx, dy) => { const m = Math.hypot(dx, dy) || 1, sc = Object.entries(ISO).map(([d, [a, b]]) => [d, (dx * a + dy * b) / (m * Math.hypot(a, b))]).sort((p, q) => q[1] - p[1]);
    return [sc[0][0], sc[1][1] > .55 ? sc[1][0] : null]; };
  const panMove = e => {
    const r = panca.getBoundingClientRect(), rad = r.width / 2, dx = e.clientX - (r.left + rad), dy = e.clientY - (r.top + rad);
    const m = Math.hypot(dx, dy), k = Math.min(1, (rad * .62) / (m || 1));
    pomo.style.transform = `translate(calc(-50% + ${dx * k}px), calc(-50% + ${dy * k}px))`;
    if (m > rad * .18){ const [d, d2] = isoDir(dx, dy); quere(d, d2); panca.dataset.d = d; }
    else { parar(); delete panca.dataset.d; }
  };
  panca.addEventListener('pointerdown', e => { e.preventDefault(); pId = e.pointerId; panca.setPointerCapture(pId); panca.classList.add('on'); panMove(e); });
  panca.addEventListener('pointermove', e => { if (e.pointerId === pId) panMove(e); });
  const panFin = e => { if (e.pointerId !== pId) return; pId = null; panca.classList.remove('on'); pomo.style.transform = ''; delete panca.dataset.d; parar(); };
  panca.addEventListener('pointerup', panFin); panca.addEventListener('pointercancel', panFin);
  let toqueI = null;
  cv.addEventListener('pointerdown', e => { e.preventDefault(); toqueI = {x: e.clientX, y: e.clientY}; });
  cv.addEventListener('pointermove', e => {
    if (!toqueI) return; const dx = e.clientX - toqueI.x, dy = e.clientY - toqueI.y;
    if (Math.hypot(dx, dy) > 18){ quere(...isoDir(dx, dy)); toqueI = {x: e.clientX, y: e.clientY}; }
  });
  cv.addEventListener('pointerup', e => {
    if (toqueI && Math.hypot(e.clientX - toqueI.x, e.clientY - toqueI.y) < 8){   // un toque: ir cara a ese lado
      const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
      quere(...isoDir(x - PX(ate.x, ate.y), y - PY(ate.x, ate.y)));
    }
    toqueI = null;
  });
  const teclas = e => { const m = {ArrowLeft: ['l', 'd'], ArrowRight: ['r', 'u'], ArrowUp: ['u', 'l'], ArrowDown: ['d', 'r'], a: ['l', 'd'], d: ['r', 'u'], w: ['u', 'l'], s: ['d', 'r']}[e.key]; if (m){ e.preventDefault(); quere(...m); } };
  const premidas = new Set(), solta = e => { premidas.delete(e.key); if (!premidas.size && /^(Arrow|[wasd]$)/.test(e.key)) parar(); };
  const teclasD = e => { if (/^(Arrow|[wasd]$)/.test(e.key)) premidas.add(e.key); teclas(e); };
  addEventListener('keydown', teclasD); addEventListener('keyup', solta);

  /* ---- encaixar ---- */
  const pant = cont.querySelector('.pantalla'), lenzo = cont.querySelector('.lenzo');
  const encaixar = () => {
    if (!document.body.classList.contains('xogando')){ lenzo.style.width = lenzo.style.height = ''; if (H !== H0 || W !== W0){ W = W0; H = H0; cv.width = W * 3; cv.height = H * 3; cv.style.aspectRatio = W + '/' + H; } return; }
    const w = pant.clientWidth, h = pant.clientHeight; if (!w || !h) return;
    let nw = W0, nh = H0; if (w / h > W0 / H0) nw = Math.round(Math.min(640, H0 * w / h)); else nh = Math.round(Math.max(300, Math.min(560, W0 * h / w)));
    if (nw !== W || nh !== H){ W = nw; H = nh; cv.width = W * 3; cv.height = H * 3; cv.style.aspectRatio = W + '/' + H; }
    const lw = Math.min(w, h * W / H); lenzo.style.width = Math.floor(lw) + 'px'; lenzo.style.height = Math.floor(lw * H / W) + 'px';
  };
  const roP = new ResizeObserver(encaixar); roP.observe(pant); addEventListener('resize', encaixar); encaixar();
  /* ---- globos coma os da fase 1: caras animadas e texto, enriba de quen fala ---- */
  const capaG = document.createElement('div'); capaG.className = 'globos3'; lenzo.appendChild(capaG);
  const GL = {};
  const urlsCara = (id, ex) => [0, 1, 2, 3].map(f => NPR.cara(id, ex, f).toDataURL());
  const url1 = sp => [sp.toDataURL()];
  const caraMestra = () => { const sp = mestraS(0), c = document.createElement('canvas'); c.width = sp.width; c.height = Math.round(sp.height * 15 / 32); c.getContext('2d').drawImage(sp, 0, 0); return [c.toDataURL()]; };
  function globoH(id, op){
    let o = GL[id];
    if (!o){ const el = document.createElement('div'); capaG.appendChild(el); o = GL[id] = {el}; }
    Object.assign(o, op, {t: op.dur || 2, fi: 0, ac: 0});
    if (op.esquina) o.esq = op.pos || {x: 22, y: 20};   // Atenea vai sempre no medio da vista: o seu globo, na esquina de arriba
    o.el.className = 'globo g3 ' + (op.cls || 'm1') + ' anima' + (op.txt ? ' con-texto' : '') + (op.grande ? ' grande3' : '') + (op.esquina ? ' esquina3' : '') + (op.peq ? ' peq3' : '');
    o.el.innerHTML = `<span class="pezas">${op.imgs.map((f, i) => `<img class="px${op.obx && op.obx.includes(i) ? ' obx3' : ''}" src="${f[0]}" alt="">`).join('')}</span>` + (op.txt ? `<b class="dito">${op.txt}</b>` : '');
    o.imgsEl = [...o.el.querySelectorAll('img')];
    requestAnimationFrame(() => o.el.classList.add('on'));
    colocar(o);
  }
  function colocar(o){
    if (o.esq){ const e = typeof o.esq === 'function' ? o.esq() : o.esq; if (e.x > 50){ o.el.style.left = 'auto'; o.el.style.right = Math.max(2, 85 - e.x) + '%'; } else { o.el.style.right = 'auto'; o.el.style.left = Math.max(2, e.x - 15) + '%'; } o.el.style.top = e.y + '%'; return; }
    const q = o.ancla(), p = o.grande ? q : {x: PX(q.x, q.y + 12), y: PY(q.x, q.y + 12) - 26}, baixo = !o.grande && p.y < 70;                // preto do teito, o globo vai debaixo
    o.el.classList.toggle('baixo3', baixo);
    o.el.style.left = Math.max(24, Math.min(76, p.x / W * 100)) + '%'; o.el.style.top = (baixo ? (p.y + 22) / H * 100 : Math.max(o.grande ? 30 : 4, p.y / H * 100)) + '%';
  }
  function globosTic(dt){
    for (const [id, o] of Object.entries(GL)){
      o.t -= dt; o.ac += dt;
      if (o.ac > .16){ o.ac = 0; o.fi++; o.imgsEl.forEach((im, i) => { const f = o.imgs[i]; if (f.length > 1) im.src = f[o.fi % f.length]; }); }
      colocar(o);
      if (o.t <= 0){ o.el.classList.remove('on'); const el = o.el; NP.espera(() => el.remove(), 250); delete GL[id]; }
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
    if (e.dir === 'l' || e.dir === 'd') e.ollar = -1; if (e.dir === 'r' || e.dir === 'u') e.ollar = 1;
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
    const vai = d => { b.dir = d; b.obx = {c: b.c + DIRS[d][0], r: b.r + DIRS[d][1]}; b.ollar = d === 'l' || d === 'd' ? -1 : 1; };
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
      if (S.cousas.P && S.cousas.M && S.cousas.R){ S.todo = true; NP.espera(() => aviso('Xa ten todo! Vai á porta do xardín!', 'ben', 3), 900); }
    }
    if (S.todo && MAPA[e.r][e.c] === 'X' && !S.saida){ S.saida = 2.6; globoH('que', {ancla: () => ({x: W / 2, y: H / 2}), imgs: [urlsCara('atenea', 'risa'), url1(peluche()), url1(merenda()), url1(roupa())], obx: [1, 2, 3], txt: 'QUE!', grande: true, cls: 'm1', dur: 2.6}); }
    hud();
  };

  function choque(){
    S.vidas--; S.choro = 1.6; hud();
    aviso(S.vidas > 0 ? 'Buaaa! Un bebé quitoulle o sitio a Atenea!' : 'Buaaa! Atenea xa non pode máis…', 'mal', 1.8);
    if (S.vidas <= 0){ NP.espera(() => rematar(false), 1400); }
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
        globoH('iris', {ancla: () => ({x: cx(7), y: cy(RR - 1) - 14}), imgs: [urlsCara('iris')], txt: 'Ola! Que tal está hoxe Atenea?', dur: 2.6, esquina: true, peq: true, pos: {x: 17, y: 84}}); }
      else { const o = espertos.sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))[0]; m.dest = {c: o.c, r: o.r}; }
    }
    if (m.fase === 'atende'){ m.dest = {c: 7, r: RR - 2};
      if (m.c === 7 && m.r === RR - 2){ m.fase = 'fala'; m.falaT = 3.4; return; } }
    if (m.fase === 'fala') return;
    if (m.fase === 'sae') m.dest = {c: 7, r: RR - 1};
    if (m.fase === 'sae' && m.c === 7 && m.r === RR - 1){ S.mestra = null; S.iris = 0; aviso('A mestra e Iris marchan a falar fóra.', '', 1.8); return; }
    const d = pasoMestra(m); if (d){ m.obx = {c: m.c + DIRS[d][0], r: m.r + DIRS[d][1]}; m.ollar = d === 'l' || d === 'd' ? -1 : 1; }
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
        globoH('mestra', {ancla: () => ({x: m.x + 18, y: m.y - 22}), imgs: [caraMestra()], txt, dur: 2.5, esquina: true, peq: true, pos: {x: 44, y: 84}}); }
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

  /* ---- debuxo en perspectiva isométrica: a cámara segue a Atenea ---- */
  const TW = 40, TH = 20;
  let CX0 = 0, CY0 = 0, camX = null, camY = null;
  const GX = (gx, gy) => (gx - gy) * TW / 2 + CX0, GY = (gx, gy, z = 0) => (gx + gy) * TH / 2 + CY0 - z;
  const PX = (x, y) => GX(x / T, (y - OY) / T), PY = (x, y, z = 0) => GY(x / T, (y - OY) / T, z);
  const LIN = '#4a2c20';
  const XO = ['#e8303a', '#2f6ae8', '#f2c14e', '#5cc28a', '#e84aa8', '#ff8a3a'];
  const PALETAS = [['#ff6a6a', '#ffb03a', '#ffe04a', '#6ad46a', '#5ab0ff', '#b07aff'], ['#ff9a3a'], ['#4cc85a'], ['#4a90e8']];
  function pol(P, col, liña = true){ g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = col; g.fill(); if (liña){ g.strokeStyle = LIN; g.lineWidth = .7; g.stroke(); } }
  /* caixa sobre unha pegada (en casas do labirinto): caras de diante (esq e der) e tapa */
  function caixa(x0, y0, x1, y1, h, top, esq, der, z = 0){
    const P = (a, b, zz) => [GX(a, b), GY(a, b, zz)];
    pol([P(x0, y1, z), P(x1, y1, z), P(x1, y1, z + h), P(x0, y1, z + h)], esq);
    pol([P(x1, y0, z), P(x1, y1, z), P(x1, y1, z + h), P(x1, y0, z + h)], der);
    pol([P(x0, y0, z + h), P(x1, y0, z + h), P(x1, y1, z + h), P(x0, y1, z + h)], top);
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = .6; g.beginPath(); g.moveTo(...P(x0, y1, z + h)); g.lineTo(...P(x1, y1, z + h)); g.lineTo(...P(x1, y0, z + h)); g.stroke();
    if (h > 5){ const gr = g.createLinearGradient(0, GY(x0, y1, z + h), 0, GY(x1, y1, z)); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(40,20,10,.18)'); g.fillStyle = gr;
      for (const F of [[P(x0, y1, z), P(x1, y1, z), P(x1, y1, z + h), P(x0, y1, z + h)], [P(x1, y0, z), P(x1, y1, z), P(x1, y1, z + h), P(x1, y0, z + h)]]){ g.beginPath(); F.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fill(); } }
  }
  const cara3 = col => [NPR.cla(col, .35), col, NPR.esc(col, .22)];
  const muro = (c, r) => c >= 0 && r >= 0 && c < CC && r < RR && G[r][c] === '#';
  /* chan pintado unha vez: baldosas, alfombras e o que caeu */
  function chan(){
    const k = 'chan' + S.ncaidas; if (SP[k]) return SP[k];
    const w = (CC + RR) * TW / 2, h = (CC + RR) * TH / 2, c = document.createElement('canvas'); c.width = w * 3; c.height = h * 3;
    const gg = c.getContext('2d'); gg.scale(3, 3); const ox = RR * TW / 2;
    const Q = (gx, gy) => [(gx - gy) * TW / 2 + ox, (gx + gy) * TH / 2];
    const dia = (gx, gy, s, col) => { gg.beginPath(); const p = [Q(gx, gy), Q(gx + s, gy), Q(gx + s, gy + s), Q(gx, gy + s)]; p.forEach(([x, y], i) => i ? gg.lineTo(x, y) : gg.moveTo(x, y)); gg.closePath(); gg.fillStyle = col; gg.fill(); };
    const GOMA = ['#fbeed2', '#f4e4c0', '#fdf3de', '#f0dcb4'];
    for (let r = 0; r < RR; r++) for (let cc = 0; cc < CC; cc++){
      const col = GOMA[(cc * 3 + r * 5) % 4]; dia(cc, r, 1, col); dia(cc + .06, r + .06, .88, NPR.cla(col, .18));
      /* lingüetas do puzzle de goma nos bordos */
      const lg = (gx, gy) => { const [x, y] = Q(gx, gy); gg.fillStyle = (cc + r) % 2 ? NPR.esc(col, .06) : NPR.cla(col, .3); gg.beginPath(); gg.ellipse(x, y, 2.4, 1.2, 0, 0, 7); gg.fill(); };
      if ((cc + r) % 2){ lg(cc + .5, r + .04); lg(cc + .04, r + .5); } else { lg(cc + .96, r + .5); lg(cc + .5, r + .96); }
      gg.strokeStyle = 'rgba(160,120,70,.25)'; gg.lineWidth = .4; gg.beginPath(); const p = [Q(cc, r), Q(cc + 1, r), Q(cc + 1, r + 1), Q(cc, r + 1)]; p.forEach(([x, y], i) => i ? gg.lineTo(x, y) : gg.moveTo(x, y)); gg.closePath(); gg.stroke();
      /* algunha letra ou número nas baldosas, coma nas alfombras de gardería */
      if ((cc * 7 + r * 11) % 13 === 0){ const [x, y] = Q(cc + .5, r + .5); gg.save(); gg.translate(x, y); gg.transform(1, .5, -1, .5, 0, 0); gg.fillStyle = XO[(cc + r) % 6] + '55'; gg.font = 'bold 9px sans-serif'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('ABCDEFG123'[(cc * 3 + r) % 10], 0, 0); gg.restore(); }
    }
    /* alfombras de xogo de cores */
    for (const [gx, gy, s, col] of [[4.6, 4.6, 5.8, '#cdf0d4'], [4.6, 12.6, 5.8, '#ffd6e0'], [1.1, 4.1, 2.8, '#d4e6ff'], [10.1, 15.1, 3.8, '#ffe9a8']]){ dia(gx, gy, s, col); dia(gx + .3, gy + .3, s - .6, NPR.cla(col, .25)); }
    /* bolas de cores no fondo da piscina de bolas */
    for (let r = 0; r < RR; r++) for (let cc = 0; cc < CC; cc++) if (MAPA[r][cc] === 'B'){ dia(cc, r, 1, '#bfe3ff'); for (let i = 0; i < 9; i++){ const [x, y] = Q(cc + .15 + ((cc * 5 + r * 3 + i * 7) % 8) / 10, r + .15 + ((cc * 3 + r * 7 + i * 5) % 8) / 10); gg.fillStyle = 'rgba(74,44,32,.6)'; gg.beginPath(); gg.arc(x, y, 2, 0, 7); gg.fill(); gg.fillStyle = XO[(cc + r + i) % 6]; gg.beginPath(); gg.arc(x, y - .3, 1.6, 0, 7); gg.fill(); } }
    /* sombras suaves dos mobles e das paredes no chan */
    for (let r = 0; r < RR; r++) for (let cc = 0; cc < CC; cc++) if (G[r][cc] === '#'){ for (const [d, a] of [[.18, .14], [.34, .07]]){ gg.fillStyle = `rgba(90,55,25,${a})`; dia(cc + d, r + d, 1, gg.fillStyle); } }
    for (const q of S.caidas) for (let i = 0; i < 6; i++){ const [x, y] = Q(q.c + .2 + ((q.k * 7 + i * 5) % 7) / 10, q.r + .2 + ((q.k * 3 + i * 7) % 7) / 10); gg.fillStyle = LIN; gg.fillRect(x - 2.5, y - 2, 5, 4); gg.fillStyle = XO[(q.k + i) % 6]; gg.fillRect(x - 1.5, y - 1, 3, 2); }
    SP[k] = {c, ox}; return SP[k];
  }
  /* os mobles que non se moven debúxanse unha soa vez nunha imaxe propia e logo só se copian (moito máis lixeiro en cada fotograma) */
  const MOBC = {}, MOBV = {};
  function pintaMoble(c, r, t, alfa){
    if (r === 0 || c === 0 || MAPA[r][c] === 'X') return pintaMobleD(c, r, t, alfa);   // paredes con luces e a porta: animadas
    const n = Object.values(S.cousas).filter(Boolean).length;
    if (n !== MOBC.n){ MOBC.n = n; prepMobles(n); }
    const m = MOBC[c + ',' + r + ',' + n] || MOBV[c + ',' + r] || faiMoble(c, r, n);   /* ao coller unha cousa segue valendo o moble de antes ata que estea o novo: sen tirón */
    if (alfa < 1) g.globalAlpha = alfa;
    g.drawImage(m.c, CX0 + m.x0, CY0 + m.y0, m.w, m.h);
    g.globalAlpha = 1;
  }
  function faiMoble(c, r, n){
    let m;
    {
      const x0 = (c - r - 1.5) * TW / 2 - 6, x1 = (c - r + 1.5) * TW / 2 + 6, y0 = (c + r) * TH / 2 - 46, y1 = (c + r + 2.4) * TH / 2 + 6;
      const cv2 = document.createElement('canvas'); cv2.width = Math.ceil((x1 - x0) * 3); cv2.height = Math.ceil((y1 - y0) * 3);
      const g0 = g, cx = CX0, cy = CY0; g = cv2.getContext('2d'); g.setTransform(3, 0, 0, 3, 0, 0); g.imageSmoothingEnabled = false; CX0 = -x0; CY0 = -y0;
      try { pintaMobleD(c, r, 0, 1); } finally { g = g0; CX0 = cx; CY0 = cy; }
      m = MOBV[c + ',' + r] = MOBC[c + ',' + r + ',' + n] = {c: cv2, x0, y0, w: cv2.width / 3, h: cv2.height / 3};
    }
    return m;
  }
  /* nos momentos libres prepara xa todos os mobles, para que non haxa tirón ao achegarse a eles */
  function prepMobles(n){
    const L = []; for (let r = 1; r < RR; r++) for (let c = 1; c < CC; c++) if ((G[r][c] === '#' || MAPA[r][c] === 'E') && MAPA[r][c] !== 'X') L.push([c, r]);
    const ric = window.requestIdleCallback || (f => NP.espera(() => f({timeRemaining: () => 6}), 30));
    const paso = d => { if (!run || MOBC.n !== n) return; while (L.length && d.timeRemaining() > 2){ const [c, r] = L.shift(); if (!MOBC[c + ',' + r + ',' + n]) faiMoble(c, r, n); } if (L.length) ric(paso, {timeout: 400}); };
    ric(paso, {timeout: 400});
  }
  function pintaMobleD(c, r, t, alfa){
    const n = Object.values(S.cousas).filter(Boolean).length, pal = PALETAS[n], col = pal[(c * 5 + r * 3) % pal.length], k = c * 7 + r * 3;
    if (alfa < 1) g.globalAlpha = alfa;
    if (r === 0 || c === 0){   /* paredes do fondo, altas, con debuxos dos nenos e o rótulo */
      caixa(c, r, c + 1, r + 1, 40, '#e8d8b8', '#fff3d8', '#f6e6c4');
      const P = (a, b, zz) => [GX(a, b), GY(a, b, zz)];
      if (r === 0 && c > 0){ pol([P(c, 1, 0), P(c + 1, 1, 0), P(c + 1, 1, 7), P(c, 1, 7)], '#c8925a', false);
        if (c % 2 && c > 1 && c < CC - 2 && (c < 5 || c > 9)){ const [x, y] = P(c + .5, 1, 24); g.save(); g.translate(x, y); g.transform(1, -.5, 0, 1, 0, 0); g.fillStyle = LIN; g.fillRect(-8, -7, 16, 13); g.fillStyle = '#fff'; g.fillRect(-7, -6, 14, 11); g.fillStyle = XO[k % 6]; g.fillRect(-5, -3, 5, 5); g.fillStyle = XO[(k + 2) % 6]; g.fillRect(1, -1, 4, 5); g.fillStyle = '#5cc28a'; g.fillRect(-6, 3, 12, 1); g.restore(); }
        { const [x1, y1] = P(c, 1, 36), [x2, y2] = P(c + 1, 1, 36), on = ((t * 2.4 | 0) + c) % 3; g.strokeStyle = '#2a7a3a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 4, x2, y2); g.stroke();
          const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + 2; if (on){ g.fillStyle = ['#ff4a3a', '#ffd34d', '#5fd8ff', '#ff7ad0'][c % 4]; g.beginPath(); g.arc(mx, my, 1.5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,240,200,.3)'; g.beginPath(); g.arc(mx, my, 3.5, 0, 7); g.fill(); } }
        if (c === 5){ const [x, y] = P(c + .5, 1, 27); g.save(); g.translate(x, y); g.transform(1, -.5, 0, 1, 0, 0); reloxoParede(g, 0, 0, 6.5); g.restore(); }
        if (c === 7){ const [x, y] = P(c + .5, 1, 26); g.save(); g.translate(x, y); g.transform(1, -.5, 0, 1, 0, 0); g.fillStyle = LIN; g.fillRect(-32, -8, 64, 15); g.fillStyle = '#ffcf4a'; g.fillRect(-31, -7, 62, 13); g.fillStyle = LIN; g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.fillText('GARDERÍA', 0, 3); g.restore(); }
      }
      if (c === 0 && r > 0){ pol([P(1, r, 0), P(1, r + 1, 0), P(1, r + 1, 7), P(1, r, 7)], '#c8925a', false);
        { const [x1, y1] = P(1, r, 36), [x2, y2] = P(1, r + 1, 36), on = ((t * 2.4 | 0) + r + 1) % 3; g.strokeStyle = '#2a7a3a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 4, x2, y2); g.stroke();
          const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + 2; if (on){ g.fillStyle = ['#5fd8ff', '#ff4a3a', '#ff7ad0', '#ffd34d'][r % 4]; g.beginPath(); g.arc(mx, my, 1.5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,240,200,.3)'; g.beginPath(); g.arc(mx, my, 3.5, 0, 7); g.fill(); } }
        if (MAPA[r][c] === 'E'){ pol([P(1, r + .15, 0), P(1, r + .85, 0), P(1, r + .85, 26), P(1, r + .15, 26)], LIN); pol([P(1, r + .2, 0), P(1, r + .8, 0), P(1, r + .8, 24), P(1, r + .2, 24)], '#b8d8f8', false);
          const [x, y] = P(1, r + .5, 14); g.save(); g.translate(x, y); g.transform(1, .5, 0, 1, 0, 0); g.fillStyle = '#fff'; g.fillRect(-4, -3, 8, 6); g.fillStyle = '#5fb8ff'; g.fillRect(-4, -3, 8, 1.5); g.restore(); }
        else if (r % 3 === 1){ const [x, y] = P(1, r + .5, 22); g.save(); g.translate(x, y); g.transform(1, .5, 0, 1, 0, 0); g.fillStyle = LIN; g.fillRect(-7, -6, 14, 12); g.fillStyle = '#fff'; g.fillRect(-6, -5, 12, 10); g.fillStyle = '#f6c8a0'; g.fillRect(-2, -3, 3, 3); g.fillStyle = XO[k % 6]; g.fillRect(-3, 0, 5, 4); g.restore(); }
        else { /* caixiñas de cores na parede para as mochilas */ const [x, y] = P(1, r + .5, 18); g.save(); g.translate(x, y); g.transform(1, .5, 0, 1, 0, 0); for (let j = 0; j < 3; j++){ g.fillStyle = LIN; g.fillRect(-9 + j * 6, -5, 5, 6); g.fillStyle = XO[(k + j * 2) % 6]; g.fillRect(-8.5 + j * 6, -4.5, 4, 5); } g.restore(); }
      }
      g.globalAlpha = 1; return;
    }
    if (r === RR - 1 || c === CC - 1){   /* paredes de diante, baixiñas para ver dentro */
      if (MAPA[r][c] === 'X'){ const ab = S.todo; caixa(c + .1, r + .35, c + .9, r + .65, ab ? 2 : 12, ab ? '#7ad06a' : '#b8743a', ab ? '#5ab04a' : '#9a5a2a', ab ? '#4a903a' : '#8a4a20');
        if (ab){ const [x, y] = [GX(c + .5, r + .5), GY(c + .5, r + .5, 14 + Math.sin(t * 5) * 2)]; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y + 6); g.lineTo(x - 5, y); g.lineTo(x + 5, y); g.fill(); g.fillStyle = '#3fae4a'; g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x - 3, y + 1); g.lineTo(x + 3, y + 1); g.fill(); }
        g.globalAlpha = 1; return; }
      if (MAPA[r][c] === 'E'){ caixa(c + .55, r, c + 1, r + 1, 3, '#b8d8f8', '#9ac0e8', '#7aa0c8'); g.globalAlpha = 1; return; }
      caixa(c, r, c + 1, r + 1, 9, ...cara3(col)); const [x, y] = [GX(c + .5, r + .5), GY(c + .5, r + .5, 9)]; R(x - 2, y - 1, 4, 2, '#f2c14e');
      g.globalAlpha = 1; return;
    }
    const tipo = tipoMoble(c, r), P = (a, b, zz) => [GX(a, b), GY(a, b, zz)];
    const igual = (a, b) => G[b] && G[b][a] === '#' && MOB[a + ',' + b] === tipo;
    const sE = igual(c - 1, r), sD = igual(c + 1, r), sA = igual(c, r - 1), sB = igual(c, r + 1);
    const x0 = sE ? c : c + .06, x1 = sD ? c + 1 : c + .94, y0 = sA ? r : r + .06, y1 = sB ? r + 1 : r + .94;
    const MAD = ['#f4dcae', '#e6c28a', '#cc9e62'], BRA = ['#ffffff', '#f4efe6', '#ddd4c4'];
    const fronte = (xa, xb, za, zb, cor) => pol([P(xa, y1, za), P(xb, y1, za), P(xb, y1, zb), P(xa, y1, zb)], cor, false);   // rectángulo na cara de diante
    const lado = (ya, yb, za, zb, cor) => pol([P(x1, ya, za), P(x1, yb, za), P(x1, yb, zb), P(x1, ya, zb)], cor, false);   // e na cara da dereita
    const PAS = ['#ffb3c1', '#a8d8ff', '#b8e8a8', '#ffe08a', '#d8c0ff', '#ffc89a'];
    if (tipo === 'a'){   /* andel de madeira clara con cestas de tea e xoguetes enriba */
      caixa(x0, r + .16, x1, r + .84, 15, ...MAD);
      pol([P(x0, r + .84, 7), P(x1, r + .84, 7), P(x1, r + .84, 8), P(x0, r + .84, 8)], '#b88a52', false);
      for (const [za, zb] of [[1, 6.2], [8.6, 13.6]]) for (let j = 0; j < 2; j++){ const a = c + .12 + j * .44, b = a + .36; pol([P(a, r + .84, za), P(b, r + .84, za), P(b, r + .84, zb), P(a, r + .84, zb)], pal[(k + j + (za > 5 ? 2 : 0)) % pal.length]);
        pol([P(a, r + .84, zb - 1.2), P(b, r + .84, zb - 1.2), P(b, r + .84, zb), P(a, r + .84, zb)], 'rgba(255,255,255,.45)', false); }
      const [x, y] = P(c + .5, r + .5, 15), tt = k % 4;
      if (tt === 0){ R(x - 6, y - 5, 5, 5, XO[k % 6]); R(x, y - 5, 5, 5, XO[(k + 2) % 6]); R(x - 3, y - 10, 5, 5, XO[(k + 4) % 6]); }
      else if (tt === 1){ g.fillStyle = LIN; g.beginPath(); g.arc(x, y - 4, 4.5, 0, 7); g.fill(); g.fillStyle = XO[k % 6]; g.beginPath(); g.arc(x, y - 4, 3.6, 0, 7); g.fill(); R(x - 2, y - 6, 2, 1, '#fff'); }
      else if (tt === 2){ R(x - 4, y - 9, 3, 3, '#b07840'); R(x + 1, y - 9, 3, 3, '#b07840'); R(x - 3, y - 8, 6, 6, '#b07840'); R(x - 2, y - 6, 1, 1, LIN); R(x + 1, y - 6, 1, 1, LIN); R(x - 1, y - 4, 2, 1, '#e8a878'); }
    } else if (tipo === 'c'){   /* cuna branca de barrotes co colchón, a almofada e a mantiña */
      caixa(x0, y0, x1, y1, 5, ...BRA);
      const manta = PAS[((c - (sE ? 1 : 0)) * 3 + (r - (sA ? 1 : 0))) % PAS.length];
      pol([P(x0 + .04, y0 + .04, 5.1), P(x1 - .04, y0 + .04, 5.1), P(x1 - .04, y1 - .04, 5.1), P(x0 + .04, y1 - .04, 5.1)], '#fdfbf6', false);
      if (!sA){ caixa(x0 + .12, y0 + .1, x1 - .12, y0 + .36, 1.6, '#ffffff', '#f2eee6', '#e2dccc', 5); }   // almofada
      else { const ya = sB ? r : r + .05; pol([P(x0 + .04, ya, 5.3), P(x1 - .04, ya, 5.3), P(x1 - .04, y1 - .04, 5.3), P(x0 + .04, y1 - .04, 5.3)], manta, false);
        for (let j = 1; j < 4; j++) pol([P(x0 + .04, ya + j * .22, 5.35), P(x1 - .04, ya + j * .22, 5.35), P(x1 - .04, ya + j * .22 + .05, 5.35), P(x0 + .04, ya + j * .22 + .05, 5.35)], NPR.cla(manta, .35), false); }
      g.strokeStyle = '#e8e2d6'; g.lineWidth = .9;   // barrotes
      const barras = (fn, n) => { g.beginPath(); for (let j = 0; j <= n; j++){ const [a1, b1] = fn(j / n, 5), [a2, b2] = fn(j / n, 14); g.moveTo(a1, b1); g.lineTo(a2, b2); } g.stroke(); };
      if (!sA) barras((f, z) => P(x0 + (x1 - x0) * f, y0, z), 5); if (!sE) barras((f, z) => P(x0, y0 + (y1 - y0) * f, z), 5);
      g.strokeStyle = '#ffffff'; g.lineWidth = 1.1; if (!sB) barras((f, z) => P(x0 + (x1 - x0) * f, y1, z), 5); if (!sD) barras((f, z) => P(x1, y0 + (y1 - y0) * f, z), 5);
      g.strokeStyle = LIN; g.lineWidth = .5; g.beginPath(); for (const [ok, a, b] of [[!sA, P(x0, y0, 14), P(x1, y0, 14)], [!sE, P(x0, y0, 14), P(x0, y1, 14)], [!sB, P(x0, y1, 14), P(x1, y1, 14)], [!sD, P(x1, y0, 14), P(x1, y1, 14)]]) if (ok){ g.moveTo(...a); g.lineTo(...b); } g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; g.beginPath(); for (const [ok, a, b] of [[!sB, P(x0, y1, 14), P(x1, y1, 14)], [!sD, P(x1, y0, 14), P(x1, y1, 14)]]) if (ok){ g.moveTo(...a); g.lineTo(...b); } g.stroke();
    } else if (tipo === 'm'){   /* mesiña baixa de madeira coas cadeiriñas de cores e cousas de pintar */
      for (const [ok, a, b] of [[!sE && !sA, x0 + .04, y0 + .04], [!sD && !sA, x1 - .14, y0 + .04], [!sE && !sB, x0 + .04, y1 - .14], [!sD && !sB, x1 - .14, y1 - .14]]) if (ok) caixa(a, b, a + .1, b + .1, 8, ...MAD);
      caixa(x0, y0, x1, y1, 1.6, '#f8e4bc', '#e6c28a', '#cc9e62', 8);
      if (!sB) caixa(c + .3, r + .96, c + .7, r + 1.06, 5, ...cara3(XO[k % 6]));                       // cadeiriña de diante
      if (!sD) caixa(c + .96, r + .3, c + 1.06, r + .7, 5, ...cara3(XO[(k + 2) % 6]));
      const [x, y] = P(c + .5, r + .5, 9.6);
      if (k % 2){ g.save(); g.translate(x, y); g.transform(1, .5, -1, .5, 0, 0); g.fillStyle = '#ffffff'; g.fillRect(-4, -3, 8, 6); g.fillStyle = XO[k % 6]; g.fillRect(-2, -1, 3, 2); g.fillStyle = '#5cc28a'; g.fillRect(-3, 1.5, 6, .8); g.restore(); }
      else for (let j = 0; j < 4; j++) R(x - 4 + j * 2, y - 1, 1.4, 4, XO[(k + j) % 6]);
    } else if (tipo === 'k'){   /* cociña de xoguete: fogóns, forno con xanela, pía e billas */
      caixa(x0, r + .14, x1, r + .86, 15, '#fdf6ec', '#f2e6d4', '#dccab0');
      pol([P(x0, r + .86, 13), P(x1, r + .86, 13), P(x1, r + .86, 15), P(x0, r + .86, 15)], '#9ad8c0', false);
      const izq = !sE;
      if (izq){ for (const [a, b] of [[c + .3, r + .35], [c + .66, r + .35], [c + .3, r + .66], [c + .66, r + .66]]){ const [x, y] = P(a, b, 15); g.fillStyle = '#4a4a52'; g.beginPath(); g.ellipse(x, y, 2.6, 1.3, 0, 0, 7); g.fill(); g.fillStyle = '#e8303a'; g.beginPath(); g.ellipse(x, y, 1.2, .6, 0, 0, 7); g.fill(); }
        pol([P(c + .2, r + .86, 2.5), P(c + .8, r + .86, 2.5), P(c + .8, r + .86, 10), P(c + .2, r + .86, 10)], LIN); pol([P(c + .28, r + .86, 4), P(c + .72, r + .86, 4), P(c + .72, r + .86, 8.4), P(c + .28, r + .86, 8.4)], '#ffd89a', false);
        for (let j = 0; j < 3; j++){ const [x, y] = P(c + .25 + j * .25, r + .86, 11.6); R(x - 1, y - 1, 2, 2, '#e8303a'); } }
      else { const [x, y] = P(c + .5, r + .5, 15); g.fillStyle = '#9ac0e8'; g.beginPath(); g.ellipse(x, y, 5, 2.6, 0, 0, 7); g.fill(); g.fillStyle = '#c8e4ff'; g.beginPath(); g.ellipse(x - 1, y - .5, 3, 1.4, 0, 0, 7); g.fill(); R(x - 1, y - 8, 2, 6, '#b8b8c0'); R(x - 1, y - 8, 4, 2, '#b8b8c0');
        pol([P(c + .2, r + .86, 2.5), P(c + .8, r + .86, 2.5), P(c + .8, r + .86, 11), P(c + .2, r + .86, 11)], '#e8dcc8'); const [hx, hy] = P(c + .5, r + .86, 9); R(hx - 2, hy, 4, 1, '#b8b8c0'); }
    } else if (tipo === 'p'){   /* piscina de bolas: borde de goma acolchado e bolas de cores */
      caixa(x0, y0, x1, y1, 7, '#d8eeff', '#a8d4f8', '#88bce8');
      pol([P(x0, y1, 6), P(x1, y1, 6), P(x1, y1, 7), P(x0, y1, 7)], 'rgba(255,255,255,.6)', false);
      for (let j = 0; j < 3; j++){ const [x, y] = P(c + .2 + ((k + j * 3) % 7) / 10, r + .2 + ((k * 3 + j * 5) % 7) / 10, 7); g.fillStyle = LIN; g.beginPath(); g.arc(x, y - 1.6, 2, 0, 7); g.fill(); g.fillStyle = XO[(k + j) % 6]; g.beginPath(); g.arc(x, y - 1.6, 1.5, 0, 7); g.fill(); R(x - 1, y - 2.8, 1, 1, '#fff'); }
    } else if (tipo === 'd'){   /* cambiador branco con caixóns, colchón de cambiar e pañais */
      caixa(x0, y0, x1, y1, 16, ...BRA);
      if (!sB) for (let j = 0; j < 3; j++){ pol([P(x0 + .05, y1, 2 + j * 4.4), P(x1 - .05, y1, 2 + j * 4.4), P(x1 - .05, y1, 5.6 + j * 4.4), P(x0 + .05, y1, 5.6 + j * 4.4)], j % 2 ? '#bfe6d6' : '#ffd6e0'); const [x, y] = P((x0 + x1) / 2, y1, 3.8 + j * 4.4); R(x - 1.5, y - .5, 3, 1, LIN); }
      caixa(x0 + .06, y0 + .06, x1 - .06, y1 - .06, 2.2, '#b8ecd8', '#9ad8c0', '#7ac0a8', 16);
      const [x, y] = P(c + .5, r + .5, 18.2); if (!sA){ R(x - 4, y - 6, 8, 3, '#ffffff'); R(x - 4, y - 9, 8, 3, '#f4f0ff'); R(x - 4, y - 6, 8, .6, '#d8d0e8'); } else { R(x - 3, y - 4, 6, 4, '#a8d8ff'); R(x - 2, y - 5, 4, 1, '#ffffff'); }
    } else if (tipo === 'l'){   /* andel baixo dos contos, coas portadas de cara */
      caixa(x0, r + .2, x1, r + .8, 10, ...MAD);
      for (let j = 0; j < 3; j++){ const a = c + .1 + j * .28; pol([P(a, r + .8, 1.4), P(a + .22, r + .8, 1.4), P(a + .22, r + .8, 8.6), P(a, r + .8, 8.6)], XO[(k + j * 2) % 6]); const [x, y] = P(a + .11, r + .8, 6); R(x - 1, y - 1, 2, 2, '#ffffff'); }
      const [x, y] = P(c + .5, r + .5, 10); g.save(); g.translate(x, y - 1); g.transform(1, .5, -1, .5, 0, 0); g.fillStyle = LIN; g.fillRect(-5, -3.5, 10, 7); g.fillStyle = '#ffffff'; g.fillRect(-4.5, -3, 4.3, 6); g.fillRect(.2, -3, 4.3, 6); g.fillStyle = XO[k % 6]; g.fillRect(-3.5, -2, 2.5, 2.5); g.restore();
    } else if (tipo === 'e'){   /* cabalete cun debuxo */
      caixa(c + .3, r + .3, c + .7, r + .7, 2, ...MAD); const x = GX(c + .5, r + .5), y = GY(c + .5, r + .5, 2); R(x - 7, y - 22, 2, 22, '#9a6a3a'); R(x + 5, y - 22, 2, 22, '#9a6a3a'); R(x - 1, y - 18, 2, 16, '#7a4a2a');
      R(x - 9, y - 26, 18, 14, LIN); R(x - 8, y - 25, 16, 12, '#fff'); R(x - 6, y - 23, 5, 5, XO[k % 6]); R(x + 1, y - 20, 5, 5, XO[(k + 2) % 6]); R(x - 7, y - 15, 14, 1, '#5cc28a'); R(x - 8, y - 12, 16, 2, '#9a6a3a');
    } else {   /* baúl de xoguetes */
      caixa(c + .06, r + .06, c + .94, r + .94, 12, ...cara3(col));
      pol([P(c + .06, r + .94, 8), P(c + .94, r + .94, 8), P(c + .94, r + .94, 9), P(c + .06, r + .94, 9)], NPR.esc(col, .35), false);
      const [lx, ly] = P(c + .5, r + .94, 7); R(lx - 2, ly - 2, 4, 3, '#f2c14e');
    }
    g.globalAlpha = 1;
  }
  function globo(x, y, txt){
    g.font = 'bold 9px sans-serif'; const w = Math.ceil(g.measureText(txt).width) + 10, bx = Math.max(2, Math.min(W - w - 2, x - w / 2)), by = Math.max(2, y - 20);
    R(bx - 1, by - 1, w + 2, 16, LIN); R(bx, by, w, 14, '#ffffff'); R(x - 2, by + 14, 5, 3, LIN); R(x - 1, by + 14, 3, 2, '#ffffff');
    g.fillStyle = '#2a1a12'; g.textAlign = 'left'; g.fillText(txt, bx + 5, by + 10);
  }
  const KS = 1.3;   /* os bonecos, un chisco máis grandes na vista isométrica */
  function spAt(sp, sx, sy, ollar, k = KS){
    const w = sp.w2 * k, h = sp.h2 * k;
    g.save(); g.translate(Math.round(sx), Math.round(sy)); if (ollar > 0) g.scale(-1, 1); g.drawImage(sp, -w / 2, -h + 2, w, h); g.restore();
  }
  function sombra(sx, sy, rx = 9, col = 'rgba(70,40,20,.22)'){ g.fillStyle = col; g.beginPath(); g.ellipse(sx, sy, rx, rx / 2, 0, 0, 7); g.fill(); }
  function pintaBebe(b, t){
    const sx = PX(b.x, b.y), sy = PY(b.x, b.y);
    sombra(sx, sy + 1, 10, NPR.esc(b.roupa, .1) + '99');
    if (b.sono > 0){ const s = durmindo(b); spAt(s, sx, sy + 4, 1);
      const z = (t * 2 + b.i) % 1; g.fillStyle = '#5a6ab0'; g.font = 'bold 9px sans-serif'; g.fillText('z', sx + 8 + z * 4, sy - 12 - z * 8); return; }
    if (quieto(b)){
      const f2 = (t * 5 | 0) % 2, ol = b.est === 'sono2' ? ((t * 1.5 | 0) % 3 === 2 ? 'pechados' : 'medio') : 'abertos';
      const br = b.est === 'baila' ? (f2 ? 'arriba' : 'arriba2') : b.est === 'troca' ? 'diante' : 'abaixo';
      const sp = sentado(b, ol, br, b.chup), dy = b.est === 'baila' ? -Math.abs(Math.sin(t * 10)) * 3 : b.est === 'sono2' ? Math.sin(t * 3) : 0;
      spAt(sp, sx, sy + 3 + dy, 1);
      if (b.est === 'baila'){ const nx = sx + (f2 ? 10 : -13), ny = sy - 26 - (t * 6 % 3); R(nx, ny, 1, 5, '#e84aa8'); R(nx - 2, ny + 4, 2, 2, '#e84aa8'); R(nx + 1, ny, 2, 1, '#e84aa8'); }
      if (b.est === 'sono2'){ const z = (t * 1.4 + b.i) % 1; g.fillStyle = '#5a6ab0'; g.font = 'bold 8px sans-serif'; g.fillText('z', sx + 8 + z * 3, sy - 22 - z * 6); }
      if (b.est === 'descansa'){ const k = (t * 2 | 0) % 2; R(sx + 9, sy - 22 - k, 3, 2, '#fff'); R(sx + 11, sy - 24 - k, 2, 2, '#fff'); }
      if (b.est === 'troca' && b.par && b.i < b.par.i){
        const p = Math.max(0, Math.min(1, (1.8 - b.t) / 1.2)), ax = sx, ay = sy - 14, bx = PX(b.par.x, b.par.y), by = PY(b.par.x, b.par.y) - 14, alto = Math.sin(p * Math.PI) * 12;
        if (p > 0 && p < 1){ const c1 = b.trocado ? b.par.chup : b.chup, c2 = b.trocado ? b.chup : b.par.chup; R(ax + (bx - ax) * p - 2, ay + (by - ay) * p - alto, 4, 3, c1); R(bx + (ax - bx) * p - 2, by + (ay - by) * p - alto, 4, 3, c2); }
        if (p >= 1){ const k = (t * 3 | 0) % 2, hx = (ax + bx) / 2, hy = Math.min(ay, by) - 10 - k; R(hx - 2, hy, 2, 2, '#ff5a7a'); R(hx + 1, hy, 2, 2, '#ff5a7a'); R(hx - 1, hy + 2, 3, 2, '#ff5a7a'); }
      }
      return;
    }
    spAt(gatea(b, b.fr, false, b.chup), sx, sy + 3, b.ollar);
    if (S.susto && b.est !== 'panal'){ const k = (t * 6 + b.i) % 1; R(sx + 7, sy - 22 + k * 4, 2, 3, '#7ec8f8'); R(sx + 7, sy - 22 + k * 4, 1, 1, '#fff'); R(sx - 1, sy - 30, 2, 5, '#e8303a'); R(sx - 1, sy - 24, 2, 2, '#e8303a'); for (let j = 0; j < 3; j++) R(sx - 14 * b.ollar - j * 3 * b.ollar, sy - 6 + j * 3, 3, 1, 'rgba(120,100,80,.5)'); }
    if (b.est === 'panal') for (let k = 0; k < 3; k++){ const a = t * 4 + k * 2; R(sx - 6 + k * 5 + Math.sin(a) * 1.5, sy - 22 - ((t * 8 + k * 3) % 6), 1, 3, '#8ac840'); }
    if (b.fresco > 0 && (t * 6 | 0) % 2) for (let k = 0; k < 3; k++){ const a = t * 3 + k * 2.1; R(sx + Math.cos(a) * 12, sy - 8 + Math.sin(a) * 6, 2, 2, '#fff2a0'); }
    if (S.superT > 0 && (S.superT > 1.5 || (t * 6 | 0) % 2)){ R(sx - 2, sy - 26, 4, 6, '#fff'); R(sx - 1, sy - 25, 2, 3, '#7ec8f8'); }
  }
  function pintaAte(t){
    const sx = PX(ate.x, ate.y), sy = PY(ate.x, ate.y), sup = S.superT > 0 && (S.superT > 1.5 || (t * 8 | 0) % 2);
    /* aro rosa no chan para atopala sempre de inmediato */
    g.strokeStyle = 'rgba(255,90,154,.85)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(sx, sy + 1, 12 + Math.sin(t * 4), 6 + Math.sin(t * 4) / 2, 0, 0, 7); g.stroke();
    if (S.ateSono > 0){ spAt(durmindo(ATE), sx, sy + 4, 1); const z = (t * 2) % 1; g.fillStyle = '#5a6ab0'; g.font = 'bold 9px sans-serif'; g.fillText('z', sx + 8 + z * 4, sy - 12 - z * 8); return; }
    if (S.choro > 0){ spAt(gatea(ATE, 0), sx, sy + 3, ate.ollar, KS * 1.04); R(sx - 9, sy - 14, 2, 4, '#7ec8f8'); R(sx + 7, sy - 14, 2, 4, '#7ec8f8'); globo(sx, sy - 18, 'Buaaa!'); return; }
    if (sup){ g.fillStyle = 'rgba(255,230,90,.35)'; g.beginPath(); g.ellipse(sx, sy - 4, 16, 12, 0, 0, 7); g.fill(); }
    spAt(gatea(ATE, ate.fr, sup), sx, sy + 3, ate.ollar, KS * 1.04);
    if (S.susto && !sup){ const k = (t * 6) % 1; R(sx + 8, sy - 24 + k * 4, 2, 3, '#7ec8f8'); for (let j = 0; j < 3; j++) R(sx - 15 * ate.ollar - j * 3 * ate.ollar, sy - 6 + j * 3, 3, 1, 'rgba(120,100,80,.5)'); }
    if (sup) for (let i = 0; i < 3; i++){ const a = t * 5 + i * 2.1; R(sx + Math.cos(a) * 15, sy - 8 + Math.sin(a) * 8, 2, 2, '#fff2a0'); }
  }
  /* mapa pequeno na esquina para orientarse */
  function minimapa(t){
    const k = 2.4, w = CC * k, h = RR * k, x0 = W - w - 6, y0 = H - h - 6;
    R(x0 - 2, y0 - 2, w + 4, h + 4, LIN); R(x0 - 1, y0 - 1, w + 2, h + 2, '#fff6e0');
    for (let r = 0; r < RR; r++) for (let c = 0; c < CC; c++) if (G[r][c] === '#') R(x0 + c * k, y0 + r * k, k, k, '#c8a878');
    for (const [kk, o] of Object.entries(COUSAS)) if (!S.cousas[kk] && (t * 3 | 0) % 2) R(x0 + o.c * k - .5, y0 + o.r * k - .5, k + 1, k + 1, '#ffb000');
    if (S.todo) R(x0 + 7 * k - .5, y0 + (RR - 1) * k - .5, k + 1, k + 1, (t * 4 | 0) % 2 ? '#3fae4a' : '#fff');
    for (const b of S.biberons) R(x0 + b.c * k, y0 + b.r * k, k, k, '#5fb8ff');
    for (const b of bebes) if (b.est !== 'fora') R(x0 + b.x / T * k - 1.2, y0 + (b.y - OY) / T * k - 1.2, 2.4, 2.4, b.sono > 0 ? '#a8a8b8' : NPR.esc(b.roupa, .2));
    if (S.mestra) R(x0 + S.mestra.x / T * k - 1.2, y0 + (S.mestra.y - OY) / T * k - 1.2, 2.4, 2.4, '#2a8a7a');
    R(x0 + ate.x / T * k - 1.6, y0 + (ate.y - OY) / T * k - 1.6, 3.2, 3.2, '#ff3a8a');
  }
  function debuxar(t){
    /* cámara suave sobre Atenea */
    const ax = (ate.x / T - (ate.y - OY) / T) * TW / 2, ay = (ate.x / T + (ate.y - OY) / T) * TH / 2;
    if (camX === null){ camX = ax; camY = ay; } camX += (ax - camX) * .18; camY += (ay - camY) * .18;
    const tr = S.treme > 0 ? S.treme * 5 : 0;
    CX0 = W / 2 - camX + (Math.random() - .5) * tr * 2; CY0 = H * .56 - camY + (Math.random() - .5) * tr * 2;
    g.setTransform(3, 0, 0, 3, 0, 0); g.imageSmoothingEnabled = false;
    /* fóra da gardería: fondo morno con lunares, coma o papel dunha sala infantil */
    { const fg = g.createRadialGradient(W / 2, H * .5, 20, W / 2, H * .5, Math.max(W, H) * .8); fg.addColorStop(0, '#f2dcb0'); fg.addColorStop(1, '#d8b888'); g.fillStyle = fg; g.fillRect(0, 0, W, H);
      const ox = ((CX0 % 24) + 24) % 24, oy = ((CY0 % 24) + 24) % 24;
      if (!SP.lun || SP.lun.W !== W || SP.lun.H !== H){ const c = document.createElement('canvas'); c.width = (W + 48) * 3; c.height = (H + 48) * 3; const q = c.getContext('2d'); q.scale(3, 3); q.fillStyle = 'rgba(255,255,255,.35)';
        for (let y = 0, j = 0; y < H + 48; y += 12, j++) for (let x = (j % 2) * 12; x < W + 48; x += 24){ q.beginPath(); q.arc(x, y, 1.6, 0, 7); q.fill(); } SP.lun = {c, W, H}; }
      g.drawImage(SP.lun.c, ox - 24, oy - 24, W + 48, H + 48); }
    const ch = chan(); g.drawImage(ch.c, CX0 - ch.ox, CY0, ch.c.width / 3, ch.c.height / 3);
    /* brillo no chan das cousas e dos biberóns */
    for (const [kk, o] of Object.entries(COUSAS)) if (!S.cousas[kk]){ g.fillStyle = 'rgba(255,230,90,.5)'; g.beginPath(); g.ellipse(GX(o.c + .5, o.r + .5), GY(o.c + .5, o.r + .5), 16 + Math.sin(t * 4) * 2, 8 + Math.sin(t * 4), 0, 0, 7); g.fill(); }
    /* todo o que ten volume, ordenado por profundidade */
    const L = [];
    for (let r = 0; r < RR; r++) for (let c = 0; c < CC; c++){
      const sx = GX(c + .5, r + .5), sy = GY(c + .5, r + .5); if (sx < -40 || sx > W + 40 || sy < -20 || sy > H + 60) continue;
      if (G[r][c] === '#' || MAPA[r][c] === 'E' || MAPA[r][c] === 'X') L.push([c + r + 1, 0, c, r]);
      if (S.galletas.has(c + ',' + r)) L.push([c + r + 1.01, 1, c, r]);
    }
    for (const b of S.biberons) L.push([b.c + b.r + 1.01, 2, b]);
    for (const [kk, o] of Object.entries(COUSAS)) if (!S.cousas[kk]) L.push([o.c + o.r + 1.01, 3, kk, o]);
    for (const b of bebes) if (b.est !== 'fora') L.push([b.x / T + (b.y - OY) / T + .02, 4, b]);
    L.push([ate.x / T + (ate.y - OY) / T + .03, 5]);
    if (S.mestra) L.push([S.mestra.x / T + (S.mestra.y - OY) / T + .02, 6]);
    if (S.iris > 0) L.push([7.5 + RR - .5 + .05, 7]);
    L.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const ac = ate.x / T - .5, ar = (ate.y - OY) / T - .5;
    for (const it of L){
      const k = it[1];
      if (k === 0){ const [, , c, r] = it; const dc = c - ac, dr = r - ar, tapa = dc > -.6 && dr > -.6 && dc + dr > .4 && dc + dr < 3.2 && r > 0 && c > 0; pintaMoble(c, r, t, tapa ? .38 : 1); }
      else if (k === 1){ const [, , c, r] = it, x = GX(c + .5, r + .5), y = GY(c + .5, r + .5); R(x - 2.5, y - 2.5, 5, 4, '#a8602a'); R(x - 2, y - 2, 4, 3, '#c8803a'); R(x - 1, y - 2, 1, 1, '#f0b870'); R(x + 1, y - 1, 1, 1, '#6a3a1a'); }
      else if (k === 2){ const b = it[2], s = biberon(), up = Math.sin(t * 5 + b.c) * 2; sombra(GX(b.c + .5, b.r + .5), GY(b.c + .5, b.r + .5), 5); spAt(s, GX(b.c + .5, b.r + .5), GY(b.c + .5, b.r + .5) - 3 + up, 1, 1.5); }
      else if (k === 3){ const [, , kk, o] = it, s = kk === 'P' ? peluche() : kk === 'M' ? merenda() : roupa(), up = Math.sin(t * 3) * 2; spAt(s, GX(o.c + .5, o.r + .5), GY(o.c + .5, o.r + .5) - 4 + up, 1, 1.6); }
      else if (k === 4) pintaBebe(it[2], t);
      else if (k === 5) pintaAte(t);
      else if (k === 6){ const m = S.mestra, sp = mestraS(m.fr), sx = PX(m.x, m.y), sy = PY(m.x, m.y); sombra(sx, sy + 1, 9); g.drawImage(sp, Math.round(sx - sp.w2 * .6), Math.round(sy + 3 - sp.h2 * 1.2), Math.round(sp.w2 * 1.2), Math.round(sp.h2 * 1.2)); }
      else { const sp = NPR.sprite('iris', 0), kk = .8, x = GX(7.5, RR - .3), y = GY(7.5, RR - .3); g.drawImage(sp, Math.round(x - sp.width * kk / 2), Math.round(y - sp.height * kk), Math.round(sp.width * kk), Math.round(sp.height * kk)); }
    }
    /* efectos: sol da tarde de decembro entrando en raios, po na luz, rastro do gateo e chispas ao comer */
    { const T0 = t, SC = (x, y) => [PX(x, y), PY(x, y)];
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
    { const vi = g.createRadialGradient(W / 2, H * .55, Math.min(W, H) * .35, W / 2, H * .55, Math.max(W, H) * .8); vi.addColorStop(0, 'rgba(255,230,180,0)'); vi.addColorStop(1, 'rgba(60,30,10,.22)'); g.fillStyle = vi; g.fillRect(0, 0, W, H); }
    /* barra do superpoder */
    if (S.superT > 0){ R(W / 2 - 41, 6, 82, 6, LIN); R(W / 2 - 40, 7, 80 * S.superT / N.super, 4, '#e8303a'); }
    minimapa(t);
  }

  function rematar(ok){
    if (S.fin) return; S.fin = true;
    NP.espera(() => {
      limpar();
      if (!ok){ api.fin({ok: false, titulo: 'Atenea quedou sen chupetes!', detalle: [`Cousas recollidas: ${Object.values(S.cousas).filter(Boolean).length} de 3`, `Galletiñas: ${S.comidas}`]}); return; }
      const tempo = Math.round(S.t), bonus = Math.max(0, 180 - tempo) * 2;
      const puntos = Math.round(S.pts + S.vidas * 80 + bonus);
      api.fin({ok: true, med: [S.durmidos >= 3, S.vidas >= N.vidas], puntos, titulo: 'Atenea sae ao xardín co peluche, a merenda e a roupa!',
        detalle: [`Tempo: ${Math.floor(tempo / 60)}:${String(tempo % 60).padStart(2, '0')}`, `Galletiñas: ${S.comidas} de ${totalG}`, `Bebés durmidos: ${S.durmidos}`, `Chupetes que lle quedan: ${S.vidas}`]});
    }, 700);
  }

  let run = true, raf = 0, last = 0;
  function loop(t){
    if (!run) return;
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0); last = t;
    if (!pausa && !S.fin) actualizar(dt);
    debuxar(t / 1000);
    raf = NP.cadro(loop);
  }
  function limpar(){
    run = false; cancelAnimationFrame(raf); capaG.remove(); roP.disconnect(); removeEventListener('resize', encaixar); removeEventListener('keydown', teclasD); removeEventListener('keyup', solta);
    document.removeEventListener('visibilitychange', vis);
  }
  aviso('Recolle o peluche, a merenda e a roupa… e esquiva os bebés!', '', 3);
  raf = NP.cadro(loop);
  return {stop: limpar};
};
NP.xogos[3].axuda = '<b>Obxectivo:</b> recoller o peluche, a merenda e a roupa (nas esquinas) e saír pola porta do xardín.<br><b>Como:</b> arrastra o pomo do mando cara a onde queiras ir. Atenea segue gateando ata dar cunha parede. O mapa pequeno ensina onde está todo.<br><b>Ollo:</b> se un bebé te pilla, perdes un chupete. Os biberóns máxicos convérténa en Superatenea uns segundos. As galletas dan puntos.';
NP.xogos[3].niveis = {facil: 'Dous bebés lentos, 4 chupetes e superpoder longo', normal: 'Tres bebés que te buscan a miúdo e 3 chupetes', dificil: 'Catro bebés rápidos que te perseguen, superpoder curto e só 3 biberóns'};
}

/* Fase 2 — Alfonso: saír do piso da rúa Alcornoque (Cambados) ás 8:30 */
{
const W = 270, H0 = 400, FIN = 30, ES = 3;   // ES: píxeles do lenzo por unidade da vista   // FIN: minuto das 8 no que hai que saír (8:30)
const NIV = {
  facil:   {ini: 0, seg: 2.7, leo: [6, 10],  ate: [6, 9],  queda: [3, 5],   inquieta: .15, veste: 13, come: 14, ruido: 7,   vel: 86, leoV: 44, ateV: 34},
  normal:  {ini: 4, seg: 2.6, leo: [4, 7],   ate: [4, 6.5], queda: [2.2, 4], inquieta: .3,  veste: 15, come: 17, ruido: 5,   vel: 80, leoV: 50, ateV: 38},
  dificil: {ini: 8, seg: 2.5, leo: [3, 5.5], ate: [3, 5],  queda: [1.6, 3], inquieta: .4,  veste: 16, come: 19, ruido: 3.5, vel: 75, leoV: 54, ateV: 40},
};
/* sitios da casa (coordenadas dos pés) */
const PT = {
  mesaLeo: {x: 74, y: 120}, mesaAlf: {x: 74, y: 168},
  camb: {x: 211, y: 160}, cambAlf: {x: 211, y: 216},
  sofa: {x: 72, y: 262}, sofaChan: {x: 48, y: 270}, leoLe: {x: 204, y: 124}, estante: {x: 226, y: 33}, estanteChan: {x: 226, y: 112},
  alfombra: {x: 196, y: 300}, iris: {x: 120, y: 356}, irisAte: {x: 108, y: 372},
  arbore: {x: 108, y: 98}, porta: {x: 160, y: 92},
};
const SITIOS = ['sofa', 'estante', 'arbore', 'alfombra', 'iris'];
const rnd = (a, b) => a + Math.random() * (b - a);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const hora = m => '8:' + String(Math.max(0, Math.floor(m))).padStart(2, '0');

NP.xogos[2] = function(cont, api){
  /* proxección: eixe x do chan → (ax, ay), eixe y → (-bx, by), alto z → zh. Isométrica clásica nas dúas orientacións; de pé as persoas son un pouco máis grandes */
  const PRX = {
    deitado: {k: .72, kp: .9, ax: 1, ay: .5, bx: 1, by: .5, zh: 1},
    pe: {k: .95, kp: .95, ax: 1, ay: .5, bx: 1, by: .5, zh: 1, cam: 300},   // de pé: máis grande e cunha cámara que pasa dunha zona a outra
  };
  let PR = PRX.pe;
  const anchoC = q => (270 * q.ax + 316 * q.bx) * q.k, altoC = q => (270 * q.ay + 316 * q.by + 84 * q.zh) * q.k;
  const VW0 = q => Math.ceil(anchoC(q) + 14), RH = q => Math.ceil(altoC(q) + 44);   // o cuarto enteiro cabe sempre na vista
  let H = Math.round(VW0(PR) * 1.4), VW = VW0(PR);   // o alto da vista adáptase á pantalla (no chan seguen valendo as coordenadas de sempre)
  const N = NIV[api.nivel] || NIV.normal;
  cont.innerHTML = `
    <div class="hud hud2">
      <div><small>Hora</small><b id="h-hora">${hora(N.ini)}</b></div>
      <div class="tarefa"><img class="px" src="${NPR.url('leo', 'cara')}" alt=""><span><small>Almorzo de Leo</small><i class="tb"><i id="b-leo"></i></i></span></div>
      <div class="tarefa"><img class="px" src="${NPR.url('atenea', 'cara')}" alt=""><span><small>Vestir a Atenea</small><i class="tb"><i id="b-ate"></i></i></span></div>
    </div>
    <div class="faixa2 f2iso"><div class="aviso" id="h-aviso" aria-live="polite"></div></div>
    <div class="pantalla"><div class="lenzo"><canvas width="${VW * ES}" height="${H * ES}" style="aspect-ratio:${VW}/${H}" aria-label="O piso de Alfonso e Iris"></canvas></div></div>`;
  const cv = cont.querySelector('canvas'), g = cv.getContext('2d');
  const $h = id => cont.querySelector('#' + id);
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const mk = NPR.mk;
  const SP = {}, spr = (k, f) => SP[k] || (SP[k] = NPR.x2(f()));
  const D = (sp, x, y) => g.drawImage(sp, Math.round(x), Math.round(y), sp.w2, sp.h2);
  const P = (id, paso = 0, expr) => NPR.sprite(id, paso, expr);

  /* ---- estado ---- */
  const S = {min: N.ini, fin: false, ruido: 0, cocheT: 0, ruidoT: 0, listos: false, t: 0,
    arbCaida: false, libros: [], coche: null, incidencias: 0, toc: [false, false], tocT: 0, tocQuen: '', irisT: 0};
  const alf = {x: 140, y: 200, brazos: [], get leva(){ return this.brazos[0] || null; }, obxecto: null, obxectivo: null, paso: 0, pt: 0, accion: 0};
  /* ao comezar, Leo xa está cos coches e Atenea gateando cara aos mobles */
  const leo = {id: 'leo', x: PT.alfombra.x, y: PT.alfombra.y, est: 'xogo', prog: 0, t: rnd(...N.leo), tx: 0, ty: 0, xogoT: N.ruido + 3, dest: 'alfombra'};
  const ate = {id: 'atenea', x: 150, y: 170, est: 'gatea', prog: 0, t: rnd(...N.ate), tx: PT.sofaChan.x, ty: PT.sofaChan.y, lonxe: 0, sitio: 'sofa', quedaT: 0, coche: false, dir: -1, fr: 0};
  const nenos = [leo, ate];
  if (window.__debug) window.__f2 = {cam: () => [CX, zona], S, leo, ate, alf, scr: (x, y, z = 0) => [SX(x, y), SY(x, y, z)]};

  let avisoT = 0;
  const VISITAS = [{m: FIN - 10, id: 'bisavo', quen: 'Bisavó Guillermo', di: 'Veño levar os peques, coma sempre…|Ah, que hoxe os levas ti, Alfonso!'}, {m: FIN - 5, id: 'aurea', quen: 'Avoa Áurea', di: 'Tráiovos a roupa para a cea de hoxe…|Aínda non saístes para a gardería?!'}];
  function aviso(t, cls = '', dur = 2){ const a = $h('h-aviso'); a.textContent = t; a.className = 'aviso on ' + cls; avisoT = dur; }

  /* ---- encaixar ---- */
  const pant = cont.querySelector('.pantalla'), lenzo = cont.querySelector('.lenzo');
  const encaixar = () => {
    const fixa = (nw, nh) => { if (nw !== VW || nh !== H){ VW = nw; H = nh; cv.width = VW * ES; cv.height = H * ES; cv.style.aspectRatio = VW + '/' + H; } };
    if (!document.body.classList.contains('xogando')){ lenzo.style.width = lenzo.style.height = ''; PR = PRX.pe; fixa(VW0(PR), Math.round(VW0(PR) * 1.4)); return; }
    const w = pant.clientWidth, h = pant.clientHeight; if (!w || !h) return;
    const a = w / h; PR = a > 1.05 ? PRX.deitado : PRX.pe;
    const nw = PR.cam ? Math.round(Math.max(220, Math.min(PR.cam, (RH(PR) + 16) * a))) : Math.round(Math.max(VW0(PR), RH(PR) * a)), nh = Math.round(Math.max(RH(PR), Math.min(1100, nw / a)));
    fixa(nw, nh);
    const lw = Math.min(w, h * VW / H); lenzo.style.width = Math.floor(lw) + 'px'; lenzo.style.height = Math.floor(lw * H / VW) + 'px';
  };
  const roP = new ResizeObserver(encaixar); roP.observe(pant); addEventListener('resize', encaixar); encaixar();

  /* ---- toques ---- */
  const tarefasCasa = () => S.arbCaida || S.libros.length > 0 || S.coche;
  function toque(e){
    e.preventDefault();
    const r = cv.getBoundingClientRect(), tx = (e.clientX - r.left) / r.width * VW, ty = (e.clientY - r.top) / r.height * H;
    if (S.fin) return;
    { const f = frechas.find(f => Math.hypot(tx - f.x, ty - f.y) < 22); if (f){ ir({x: f.k.x, y: f.k.y + 14}, 'andar'); return; } }   // tocar a cara do bordo leva a Alfonso cara a ese neno
    const p = aChan(tx, ty);                                         // punto do chan baixo o dedo
    const preto = (x, y, z, rad) => Math.hypot(tx - SX(x, y), ty - SY(x, y, z)) < rad;   // distancia medida na pantalla
    if (preto(PT.porta.x, 84, 32, 30)){
      if (S.listos){ ir(PT.porta, 'porta'); return; }
      aviso(tarefasCasa() ? 'Antes de saír, deixa a casa recollida!' : 'Aínda non están listos os nenos!'); return;
    }
    /* recoller cousas */
    const tenMans = !alf.brazos.length && !alf.obxecto;
    if (S.arbCaida && preto(PT.arbore.x + 10, PT.arbore.y, 6, 28)){ if (tenMans) alf.obxectivo = {tipo: 'arbore', x: PT.arbore.x, y: PT.arbore.y + 10}; else aviso('Primeiro deixa o que levas!'); return; }
    const lib = S.libros.find(b => (b.f == null || b.f >= 1) && preto(b.x, b.y, 2, 16));
    if (lib){ if (tenMans) alf.obxectivo = {tipo: 'libro', b: lib, x: lib.x, y: lib.y + 6}; else aviso('Primeiro deixa o que levas!'); return; }
    if (S.coche && preto(S.coche.x, S.coche.y, 2, 16)){ if (tenMans) alf.obxectivo = {tipo: 'coche', x: S.coche.x, y: S.coche.y + 6}; else aviso('Primeiro deixa o que levas!'); return; }
    if (alf.obxecto){
      if (alf.obxecto === 'libro' && (dist(p, PT.estanteChan) < 50 || preto(225, 91, 28, 34))){ ir(PT.estanteChan, 'colocar'); return; }
      if (alf.obxecto === 'coche' && dist(p, PT.alfombra) < 60){ ir(PT.alfombra, 'colocar'); return; }
    }
    if (!alf.obxecto && alf.brazos.length < 2){
      const n = nenos.find(k => k.est !== 'brazos' && k.prog < 100 && preto(...onde(k), 24));
      if (n){ alf.obxectivo = {tipo: 'coller', n}; return; }
    }
    if (alf.brazos.length){
      const ten = k => alf.brazos.includes(k);
      const naMesa = dist(p, PT.mesaLeo) < 46 || preto(74, 149, 24, 40), noCamb = dist(p, PT.camb) < 46 || preto(211, 188, 30, 36);
      if (ten(leo) && naMesa){ ir(PT.mesaAlf, 'deixar'); alf.obxectivo.n = leo; return; }
      if (ten(ate) && noCamb){ ir(PT.cambAlf, 'deixar'); alf.obxectivo.n = ate; return; }
      if (!ten(ate) && noCamb) aviso('Leo almorza na mesa!');
      if (!ten(leo) && naMesa) aviso('Atenea vístese no cambiador!');
    }
    ir(p, 'andar');
  }
  function onde(k){ return k === ate && k.est === 'queda' && k.sitio === 'iris' ? [60, 350, 52] : k === ate && k.est === 'gabea' ? [PT.estante.x, 100, Math.min(1, k.gab || 0) * 50 + 14] : k === ate && k.est === 'queda' && k.sitio === 'estante' ? [PT.estante.x, 91, 70] : k === ate && k.est === 'camb' ? [k.x, 188, 46] : k.est === 'salta' || (k === ate && k.est === 'queda' && k.sitio === 'sofa') ? [k.x, k.y + 6, 28] : [k.x, k.y, k.est === 'gatea' || k.est === 'queda' ? 6 : 18]; }
  function ir(p, tipo){ alf.obxectivo = {tipo, x: Math.max(12, Math.min(W - 12, p.x)), y: Math.max(92, Math.min(H0 - 6, p.y))}; }
  cv.addEventListener('pointerdown', toque);
  let pausa = false;
  const vis = () => { pausa = document.hidden; };
  document.addEventListener('visibilitychange', vis);

  /* ---- mobles e obxectos (sprites con contorno) ---- */
  const madeira = '#b8743a', madeira2 = '#8f5428', madeira3 = '#d89a5a';
  const mesaS = () => spr('mesa', () => mk(104, 40, R => {
    R(0, 0, 104, 22, '#f2ece0'); R(0, 0, 104, 3, '#ffffff'); for (let x = 4; x < 104; x += 12) R(x, 4, 6, 16, '#e8dcc4');
    R(0, 22, 104, 6, madeira2); R(4, 28, 6, 12, madeira2); R(94, 28, 6, 12, madeira2); R(2, 22, 100, 2, madeira3);
    R(98, 4, 6, 18, '#d8ccb6'); R(0, 21, 104, 1, '#c8bca6'); R(96, 28, 4, 12, '#6b3a1e'); R(6, 28, 2, 12, '#a86a34');
  }));
  const cambS = () => spr('camb', () => mk(74, 40, R => {
    R(0, 0, 74, 8, '#8ad0f0'); R(2, 1, 70, 2, '#c8ecff'); R(0, 8, 74, 32, '#f2ece0'); R(72, 8, 2, 32, '#d8ccb6');
    for (const y of [12, 25]){ R(4, y, 66, 11, '#e8dcc4'); R(34, y + 4, 6, 3, '#c9a24a'); R(4, y + 10, 66, 1, '#c8bca6'); }
    R(66, 8, 8, 32, '#d0c4ae'); R(66, 8, 1, 32, '#bfb39c'); R(0, 0, 74, 1, '#e8f8ff');
  }));
  /* chaise longue: respaldo á esquerda e asento longo cara á dereita, onde está a tele */
  /* chaise longue en perspectiva: respaldo ao fondo na parte esquerda, brazo alto á esquerda, asento con almofadas e fronte en sombra */
  const sofaS = () => spr('sofa3', () => mk(76, 46, R => {
    const a = '#a4aab4', b = '#868c96', c = '#c4cad4', d = '#6a707a', e = '#5a606a';
    R(6, 0, 44, 16, b); R(6, 0, 44, 3, c); R(8, 3, 19, 11, a); R(29, 3, 19, 11, a); R(8, 3, 19, 2, c); R(29, 3, 19, 2, c);   // respaldo con dúas almofadas
    R(46, 12, 30, 4, d);                                                                       // sen respaldo na parte da chaise
    R(6, 14, 70, 14, a); R(6, 14, 70, 3, c); R(36, 14, 1, 14, b); R(56, 16, 1, 12, b);        // asento visto dende arriba
    R(72, 16, 4, 12, b); R(6, 26, 70, 2, b);
    R(0, 4, 8, 34, b); R(0, 4, 8, 3, c); R(1, 7, 6, 2, a); R(7, 6, 1, 32, e);                 // brazo esquerdo
    R(0, 28, 76, 12, d); R(0, 28, 76, 2, b); R(0, 38, 76, 2, e);                              // fronte
    R(2, 40, 3, 6, '#3a3430'); R(70, 40, 3, 6, '#3a3430'); R(36, 40, 3, 5, '#3a3430');      // patas
    R(10, 6, 12, 9, '#f2c14e'); R(10, 13, 12, 2, '#c99a2a'); R(12, 7, 3, 2, '#ffe08a');      // almofada
    R(50, 16, 20, 8, '#5fb8ff'); R(50, 22, 20, 2, '#3a8ad0'); R(50, 16, 20, 1, '#9ad8ff');   // manta
  }));
  const teleS = () => spr('tele', () => mk(28, 34, R => {
    R(0, 20, 28, 14, madeira2); R(1, 21, 26, 3, madeira3); R(2, 26, 24, 6, '#7a4420'); R(13, 26, 2, 6, madeira2);   // moble
    R(2, 0, 24, 17, '#2a2a30'); R(3, 1, 22, 2, '#4a4a54'); R(12, 17, 4, 3, '#3a3a40'); R(8, 19, 12, 1, '#3a3a40');  // tele
  }));
  const estanteS = (oco) => spr('estante2' + oco, () => mk(62, 56, R => {
    R(0, 0, 62, 56, madeira2); R(3, 3, 56, 50, '#6b3a22'); R(-2, 0, 66, 3, madeira3);
    const cores = ['#e8303a', '#2f6ae8', '#f2c14e', '#5cc28a', '#e84aa8', '#ffffff'];
    for (let f = 0; f < 2; f++){ const y = 4 + f * 25; R(3, y + 21, 56, 3, madeira);
      for (let i = 0; i < 9; i++){ if (f === 1 && i >= 9 - oco) continue; const h = 14 + (i * 7 % 6); R(5 + i * 6, y + 21 - h, 5, h, cores[(i + f * 2) % 6]); } }
  }));
  const alfS = () => spr('alfombra2', () => mk(112, 72, R => {
    R(0, 0, 112, 72, '#3a8ad0'); R(2, 2, 108, 68, '#5fb8ff'); R(4, 4, 104, 64, '#8ad6ff');
    for (let x = 6; x < 106; x += 4){ R(x, 0, 2, 1, '#ffffff'); R(x, 71, 2, 1, '#ffffff'); }
    R(8, 30, 96, 10, '#8a8a94'); R(8, 30, 96, 1, '#a8a8b2'); for (let x = 10; x < 104; x += 8) R(x, 34, 4, 2, '#ffffff');
    R(50, 8, 10, 56, '#8a8a94'); R(50, 8, 1, 56, '#a8a8b2'); for (let y = 10; y < 62; y += 8) R(54, y, 2, 4, '#ffffff');
    R(50, 30, 10, 10, '#8a8a94'); for (let i = 0; i < 4; i++) R(62 + i * 3, 30, 2, 10, '#ffffff');
    R(10, 8, 18, 14, '#f2ece0'); R(10, 6, 18, 4, '#e8303a'); R(16, 14, 5, 8, '#8a5a32'); R(12, 10, 4, 3, '#a8d8f8'); R(22, 10, 4, 3, '#a8d8f8');
    R(80, 48, 20, 14, '#f2ece0'); R(80, 46, 20, 4, '#2f6ae8'); R(86, 54, 5, 8, '#8a5a32'); R(82, 50, 3, 3, '#a8d8f8'); R(94, 50, 3, 3, '#a8d8f8');
    for (const [x, y] of [[36, 12], [70, 14], [20, 50], [38, 54], [72, 54], [88, 12]]){ R(x, y, 7, 6, '#3fae4a'); R(x + 1, y, 3, 2, '#7ad868'); R(x + 3, y + 6, 1, 2, '#8a5a32'); }
    R(66, 12, 14, 8, '#ffffff'); R(67, 13, 12, 6, '#5a5a64'); R(70, 14, 1, 4, '#ffffff'); R(74, 14, 1, 4, '#ffffff');
  }, null));
  const deskS = () => spr('desk', () => mk(90, 36, R => {
    R(0, 0, 90, 10, madeira); R(0, 0, 90, 2, madeira3); R(0, 10, 90, 26, madeira2); R(4, 14, 82, 18, '#7a4420'); R(84, 10, 6, 26, '#6b3a1e'); R(4, 14, 82, 2, '#5a3218');
    R(66, 3, 12, 5, '#f2ece0'); R(67, 4, 10, 1, '#ffffff'); R(10, 4, 8, 5, '#f8f8f8'); R(18, 5, 2, 3, '#d8d8d8');
  }));
  const cadeiraS = () => spr('cadeira', () => mk(52, 44, R => {
    const c = '#9fd8f5', c2 = '#6bb6e0', c3 = '#d4f0ff';
    R(4, 0, 44, 30, c); R(6, 2, 40, 4, c3); R(4, 26, 44, 4, c2); R(44, 2, 4, 26, c2);   // respaldo
    R(0, 32, 52, 7, c); R(0, 32, 52, 2, c3); R(0, 37, 52, 2, c2);                       // asento
    R(24, 30, 4, 2, '#8a8f9a'); R(4, 39, 3, 5, '#8a8f9a'); R(45, 39, 3, 5, '#8a8f9a');
  }));
  const portatilS = () => spr('portatil', () => mk(38, 21, R => {
    R(2, 0, 34, 18, '#c8ccd6'); R(3, 1, 32, 2, '#e8ecf2'); R(34, 1, 2, 17, '#a8acb8');   // tapa vista por detrás
    R(16, 7, 6, 6, '#ffffff'); R(17, 8, 4, 4, '#f2c14e');                               // adhesivo
    R(0, 18, 38, 3, '#9aa0ac'); R(0, 18, 38, 1, '#d8dce4');                             // base
    R(1, -1, 36, 1, '#bfe8ff');                                                         // luz da pantalla
  }));
  const cocheX = (cor) => spr('xogue' + cor, () => mk(10, 6, R => { R(0, 1, 10, 4, cor); R(2, 0, 6, 2, NPR.cla(cor, .35)); R(1, 5, 2, 1, '#2a2a30'); R(7, 5, 2, 1, '#2a2a30'); }));
  const pratoS = p => spr('prato' + p, () => mk(22, 10, R => {
    R(0, 4, 16, 6, '#ffffff'); R(1, 5, 14, 4, '#e8e8f0');
    if (p < 3){ R(3, 3, 10 - p * 3, 4, '#e8b060'); R(4, 3, 8 - p * 3, 1, '#f8d090'); }
    R(17, 0, 5, 10, '#d8e8f8'); if (p < 3) R(18, 2 + p * 2, 3, 7 - p * 2, '#ffffff');
  }));
  const roupaS = p => spr('roupa' + p, () => mk(26, 12, R => {
    if (p < 1) { R(0, 4, 10, 8, '#ff9ac0'); R(2, 2, 6, 3, '#ff9ac0'); }
    if (p < 2) { R(11, 6, 8, 6, '#5fb8ff'); }
    if (p < 3) { R(20, 8, 3, 4, '#f2c14e'); R(23, 8, 3, 4, '#f2c14e'); }
  }));
  const portaS = () => spr('porta', () => mk(40, 62, R => {
    R(0, 0, 40, 62, madeira2); R(3, 3, 34, 59, madeira); R(6, 6, 12, 24, madeira3); R(22, 6, 12, 24, madeira3); R(6, 34, 12, 24, madeira3); R(22, 34, 12, 24, madeira3);
    R(30, 32, 3, 3, '#f2c14e'); R(12, 8, 16, 16, '#2c7a44'); R(16, 12, 8, 8, madeira); R(18, 22, 4, 4, '#e8303a');
  }));
  const fiestraS = () => spr('fiestra', () => mk(70, 44, R => {
    R(0, 0, 70, 44, '#f2ece0'); R(4, 4, 62, 36, '#a8d8f8'); R(4, 26, 62, 14, '#c8e8ff'); R(34, 4, 2, 36, '#f2ece0'); R(4, 20, 62, 2, '#f2ece0');
    R(4, 8, 22, 22, '#efe4d0'); R(44, 6, 22, 24, '#e2d2ba'); for (const [x, y] of [[7, 12], [14, 12], [7, 20], [14, 20], [47, 10], [55, 10], [47, 18], [55, 18]]) R(x, y, 4, 4, '#7a9ab8'); R(4, 30, 62, 10, '#8a8a90'); R(4, 30, 62, 1, '#b8b4a8');   R(34, 4, 2, 36, '#f2ece0'); R(4, 20, 62, 2, '#f2ece0');   /* os edificios de enfronte e a rúa */ R(-2, 42, 74, 4, '#d8ccb6');
  }));
  const arbS = () => spr('arb3', () => mk(30, 46, R => {
    R(12, 40, 6, 6, '#6b3a22'); R(12, 40, 2, 6, '#8a4f2c');
    for (let i = 0; i < 4; i++){ const y0 = 3 + i * 9, h = 12, w0 = 7 + i * 4.2; for (let y = 0; y < h; y++){ const ww = Math.max(1, Math.round(w0 * (y + 2) / (h + 1))); R(15 - ww, y0 + y, ww * 2, 1, y > h - 3 ? '#1f6a3a' : '#2c7a44'); R(15 - ww, y0 + y, Math.max(1, ww >> 1), 1, '#3d9a55'); R(15 + ww - 1, y0 + y, 1, 1, '#1a5a30'); }
      for (let x = 15 - w0 + 1; x < 15 + w0 - 1; x += 3) R(x, y0 + h - 1, 2, 1, '#4cae60'); }
    R(13, 0, 4, 4, '#f2c14e'); R(12, 1, 6, 2, '#f2c14e'); R(14, 0, 2, 1, '#fff0a0');
    for (const [x, y, c] of [[10, 12, '#e8303a'], [19, 18, '#2f6ae8'], [8, 27, '#f2c14e'], [21, 34, '#e8303a'], [14, 23, '#ffffff'], [6, 38, '#2f6ae8'], [17, 9, '#f2c14e']]){ R(x, y, 3, 3, c); R(x, y, 1, 1, '#ffffff'); }
  }));
  const libroS = cor => spr('libro' + cor, () => mk(9, 6, R => { R(0, 0, 9, 6, cor); R(0, 0, 9, 1, NPR.cla(cor, .4)); R(1, 1, 1, 4, '#ffffff'); }));
  /* Atenea gateando: 2 fotogramas, mirando á esquerda */
  const gateaS = f => spr('gatea' + f, () => mk(26, 16, R => {
    const sk = '#f9dac2', skd = '#ebbd9c', ro = '#fff6fa', rd = '#e8dcd8', pe = '#2a1a12';
    R(8, 6, 15, 7, ro); R(9, 6, 13, 2, '#ffffff'); R(20, 7, 4, 5, ro); R(10, 12, 12, 1, rd);
    R(13, 8, 1, 3, '#ff5a9a'); R(15, 8, 1, 3, '#ff5a9a'); R(14, 8, 1, 1, '#ff5a9a'); R(14, 10, 1, 1, '#ff5a9a');
    const a = f ? 1 : 0;
    R(9 + a, 12, 3, 4 - a, sk); R(13 - a, 12, 3, 3 + a, skd);          // brazos
    R(18 - a, 12, 3, 4, ro); R(21 + a, 12, 3, 3, rd); R(18 - a, 15, 3, 1, '#f6f3ee'); R(21 + a, 14, 3, 1, '#f6f3ee'); // pernas
    R(0, 1, 11, 10, sk); R(1, 0, 9, 1, sk); R(1, 11, 9, 1, skd);        // cabeza
    R(1, 0, 9, 3, pe); R(0, 1, 2, 4, pe); R(5, -1, 2, 1, pe);           // pelo
    R(2, 5, 2, 2, '#1d1410'); R(2, 5, 1, 1, '#ffffff'); R(1, 8, 2, 1, '#ff9aa8'); R(4, 9, 2, 1, '#8a2a30');
  }));

  function reloxo(x, y, min){
    g.fillStyle = '#4a2c20'; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill();
    g.fillStyle = '#fffdf4'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill();
    g.fillStyle = '#4a2c20'; for (let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2; g.fillRect(Math.round(x + Math.sin(a) * 8), Math.round(y - Math.cos(a) * 8), 1, 1); }
    const am = min / 60 * Math.PI * 2, ah = (8 + min / 60) / 12 * Math.PI * 2;
    g.strokeStyle = '#4a2c20'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(ah) * 5, y - Math.cos(ah) * 5); g.stroke();
    g.strokeStyle = '#d8303a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(am) * 8, y - Math.cos(am) * 8); g.stroke();
  }
  function barra(x, y, p, cor){ R(x - 13, y, 26, 5, '#4a2c20'); R(x - 12, y + 1, 24, 3, '#f3dcaa'); R(x - 12, y + 1, Math.round(24 * Math.min(1, p / 100)), 3, cor); }
  function marca(x, y, t, cor = '#e8303a'){ const k = (t * 6 | 0) % 2; R(x - 2, y - 10 - k, 5, 9, '#4a2c20'); R(x - 1, y - 9 - k, 3, 5, cor); R(x - 1, y - 3 - k, 3, 2, cor); }
  /* globos de texto: búscase un sitio arredor de quen fala que non tape a ninguén */
  let globos = [], corpos = [];
  const globo = (x, y, txt, op = {}) => globos.push({x, y, linhas: Array.isArray(txt) ? txt : [txt], ...op});
  const corta = (txt, max) => { const pal = txt.split(' '), out = []; let l = ''; for (const p of pal){ const n = l ? l + ' ' + p : p; if (l && g.measureText(n).width > max){ out.push(l); l = p; } else l = n; } if (l) out.push(l); return out; };
  function pintaGlobos(){
    const tapa = (r) => corpos.some(c => r.x < c.x + c.w && r.x + r.w > c.x && r.y < c.y + c.h && r.y + r.h > c.y) || globos.some(o => o.r && r.x < o.r.x + o.r.w && r.x + r.w > o.r.x && r.y < o.r.y + o.r.h && r.y + r.h > o.r.y);
    for (const b of globos){
      g.font = 'bold 9px sans-serif';
      let fora = 0;   // quen fala está fóra da vista: o globo vai ao bordo coa súa cara
      if (b.fala && (b.x < 10 || b.x > VW - 10)){
        fora = b.x < 10 ? -1 : 1; if (b.nome) b.linhas = [b.nome + ': ' + b.linhas[0], ...b.linhas.slice(1)];
        let fy = Math.max(30, Math.min(H - 30, b.y));
        const pas = fy > H / 2 ? -28 : 28; for (let n = 0; n < 12 && corpos.some(c => Math.abs(c.y + c.h / 2 - fy) < 26 && (fora < 0 ? c.x < 44 : c.x + c.w > VW - 44)); n++) fy = Math.max(30, Math.min(H - 30, fy + pas));
        const fx = fora < 0 ? 15 : VW - 15, cara = NPR.cara(b.fala, undefined, 0);
        R(fx - 12, fy - 12, 24, 24, LIN); R(fx - 11, fy - 11, 22, 22, b.fondo || '#ffffff'); g.drawImage(cara, fx - 9, fy - 9, 18, 18 * cara.height / cara.width);
        g.fillStyle = LIN; g.beginPath(); g.moveTo(fx + 13 * fora, fy - 6); g.lineTo(fx + 20 * fora, fy); g.lineTo(fx + 13 * fora, fy + 6); g.fill();
        corpos.push({x: fx - 21, y: fy - 13, w: 42, h: 26});
        b.x = fora < 0 ? 28 : VW - 28; b.y = fy; b.borde = true;
      }
      const ls = b.linhas.flatMap(l => corta(l, 118)), w = Math.ceil(Math.max(...ls.map(l => g.measureText(l).width))) + 10, h = ls.length * 11 + 4;
      const cand = b.borde ? [[b.x < VW / 2 ? b.x + 2 : b.x - w - 2, b.y - h / 2], [b.x < VW / 2 ? b.x + 2 : b.x - w - 2, b.y - h - 16], [b.x < VW / 2 ? b.x + 2 : b.x - w - 2, b.y + 16]] : [[b.x - w / 2, b.y - h - 5], [b.x + 8, b.y - h - 2], [b.x - w - 8, b.y - h - 2], [b.x + 14, b.y + 4], [b.x - w - 14, b.y + 4], [b.x - w / 2, b.y - h - 30], [b.x + 14, b.y - h - 24], [b.x - w - 14, b.y - h - 24]];
      let r = null;
      for (const [cx, cy] of cand){ const q = {x: Math.max(2, Math.min(VW - w - 2, cx)), y: Math.max(2, Math.min(H - h - 2, cy)), w, h}; if (!tapa(q)){ r = q; break; } }
      if (!r) r = {x: Math.max(2, Math.min(VW - w - 2, cand[0][0])), y: Math.max(2, cand[0][1]), w, h};
      b.r = r;
      /* rabiño cara a quen fala */
      const tx = Math.max(r.x + 3, Math.min(r.x + w - 4, b.x)), ty = b.y < r.y ? r.y - 1 : b.y > r.y + h ? r.y + h + 1 : null;
      R(r.x - 1, r.y - 1, w + 2, h + 2, '#4a2c20'); R(r.x, r.y, w, h, b.fondo || '#ffffff');
      if (ty != null){ const dn = b.y > r.y + h; R(tx - 2, dn ? r.y + h : r.y - 3, 5, 3, '#4a2c20'); R(tx - 1, dn ? r.y + h - 1 : r.y - 2, 3, 3, b.fondo || '#ffffff'); }
      else { const dr = b.x > r.x + w; R(dr ? r.x + w : r.x - 3, r.y + h / 2 - 2, 3, 5, '#4a2c20'); R(dr ? r.x + w - 1 : r.x - 2, r.y + h / 2 - 1, 3, 3, b.fondo || '#ffffff'); }
      ls.forEach((l, i) => { g.fillStyle = i === 0 && b.cor1 ? b.cor1 : '#2a1a12'; g.font = (i === 0 || !b.cor1 ? 'bold ' : '') + '9px sans-serif'; g.fillText(l, r.x + 5, r.y + 11 + i * 11); });
    }
    globos = [];
  }

  /* ---- vista isométrica: o chan (x, y) e as paredes dóbranse; a cámara segue a Alfonso ---- */
  let K = .72, KP = .9;   // K: escala do cuarto (adáptase ao alto da pantalla); KP: escala das persoas
  let CX = 0, CY = 0, camX = null, zona = -1, tCam = 0, frechas = [];
  const SX = (x, y) => (x * PR.ax - (y - 84) * PR.bx) * K + CX;
  const SY = (x, y, z = 0) => (x * PR.ay + (y - 84) * PR.by - z * PR.zh) * K + CY;
  const aChan = (sx, sy) => { const a = (sx - CX) / K, b = (sy - CY) / K, d = PR.ax * PR.by + PR.bx * PR.ay; return {x: (a * PR.by + b * PR.bx) / d, y: (b * PR.ax - a * PR.ay) / d + 84}; };
  const LIN = '#4a2c20';
  function pol(P, col, liña = true){ g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = col; g.fill(); if (liña){ g.strokeStyle = LIN; g.lineWidth = .7; g.stroke(); } }
  /* caixa sobre unha pegada do chan, desde a cota z0 e de alto h */
  function caixa(x0, y0, x1, y1, z0, h, top, esq, der){
    const Q = (a, b, z) => [SX(a, b), SY(a, b, z)];
    pol([Q(x0, y1, z0), Q(x1, y1, z0), Q(x1, y1, z0 + h), Q(x0, y1, z0 + h)], esq);
    pol([Q(x1, y0, z0), Q(x1, y1, z0), Q(x1, y1, z0 + h), Q(x1, y0, z0 + h)], der);
    pol([Q(x0, y0, z0 + h), Q(x1, y0, z0 + h), Q(x1, y1, z0 + h), Q(x0, y1, z0 + h)], top);
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = .6; g.beginPath(); g.moveTo(...Q(x0, y1, z0 + h)); g.lineTo(...Q(x1, y1, z0 + h)); g.lineTo(...Q(x1, y0, z0 + h)); g.stroke();
    if (h > 6){ const gr = g.createLinearGradient(0, SY(x0, y1, z0 + h), 0, SY(x0, y1, z0)); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(40,20,10,.16)'); g.fillStyle = gr;
      g.beginPath(); [Q(x0, y1, z0), Q(x1, y1, z0), Q(x1, y1, z0 + h), Q(x0, y1, z0 + h)].forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fill();
      g.beginPath(); [Q(x1, y0, z0), Q(x1, y1, z0), Q(x1, y1, z0 + h), Q(x1, y0, z0 + h)].forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fill(); }
  }
  const C3 = c => [NPR.cla(c, .25), c, NPR.esc(c, .2)];
  const planoChan = (z = 0) => g.setTransform(ES * K * PR.ax, ES * K * PR.ay, -ES * K * PR.bx, ES * K * PR.by, ES * (CX + 84 * PR.bx * K), ES * (CY - 84 * PR.by * K - z * PR.zh * K));   // chan (ou un plano horizontal á altura z)
  const planoFondo = (v = 0) => g.setTransform(ES * K * PR.ax, ES * K * PR.ay, 0, ES * K * PR.zh, ES * (CX - v * PR.bx * K), ES * (CY + v * PR.by * K - 84 * PR.zh * K));   // parede do fondo (ou un plano paralelo a v)
  const planoEsq = () => g.setTransform(-ES * K * PR.bx, ES * K * PR.by, 0, ES * K * PR.zh, ES * CX, ES * (CY - 84 * PR.zh * K));                         // parede da esquerda
  const pantalla = () => g.setTransform(ES, 0, 0, ES, 0, 0);
  function sombraM(x, y, w, h){ planoChan(); g.fillStyle = 'rgba(70,35,10,.2)'; g.fillRect(x + 3, y + 2, w, h); pantalla(); }

  /* ---- debuxo ---- */
  function debuxar(t){
    /* vista fixa co cuarto enteiro (sen cámara que se mova: nada treme) */
    K = PR.k; KP = PR.kp;
    if (!PR.cam || VW >= anchoC(PR) + 12){ CX = Math.round((VW / 2 - (270 * PR.ax - 316 * PR.bx) * K / 2) * ES) / ES; zona = -1; camX = null; }
    else {
      /* cámara por zonas: encadres fixos; cando Alfonso se achega ao bordo, a vista desprázase dun golpe curto e logo queda quieta */
      const c0 = 316 * K + 6, c2 = VW - 270 * K - 6, nz = Math.ceil((c0 - c2) / (VW * .45)) + 1, Z = Array.from({length: nz}, (_, i) => c0 + (c2 - c0) * i / (nz - 1)), ax = (alf.x - (alf.y - 84)) * K, marxe = 46;
      const dentro = i => ax + Z[i] > marxe && ax + Z[i] < VW - marxe;
      if (zona < 0 || !dentro(zona)){ let mel = 0, md = 1e9; Z.forEach((c, i) => { const d = Math.abs(ax + c - VW / 2); if (d < md){ md = d; mel = i; } }); zona = mel; }
      const dt = Math.min(.1, Math.max(0, t - tCam)); tCam = t;
      if (camX === null) camX = Z[zona];
      const d = Z[zona] - camX, paso = 520 * dt; camX = Math.abs(d) <= paso ? Z[zona] : camX + Math.sign(d) * paso;
      CX = Math.round(camX * ES) / ES;
    }
    CY = Math.round(((H - altoC(PR)) / 2 + 84 * PR.zh * K + 14) * ES) / ES;
    pantalla(); g.imageSmoothingEnabled = false;
    { const gb = g.createLinearGradient(0, 0, 0, H); gb.addColorStop(0, '#2a1e30'); gb.addColorStop(.55, '#4a2e2a'); gb.addColorStop(1, '#5a3a26'); g.fillStyle = gb; g.fillRect(0, 0, VW, H);   /* fondo: penumbra cálida con escintilas de Nadal */
      for (let i = 0; i < 40; i++){ const x = (Math.sin(i * 91.7) * .5 + .5) * VW, y = (Math.sin(i * 47.3 + 2) * .5 + .5) * H, a = .15 + .25 * Math.max(0, Math.sin(t * (1 + i % 3 * .4) + i)); g.fillStyle = `rgba(255,220,160,${a})`; g.fillRect(x, y, 1.4, 1.4); }
      const gl = g.createRadialGradient(VW / 2, H * .55, 10, VW / 2, H * .55, Math.max(VW, H) * .6); gl.addColorStop(0, 'rgba(255,200,140,.18)'); gl.addColorStop(1, 'rgba(255,200,140,0)'); g.fillStyle = gl; g.fillRect(0, 0, VW, H); }
    /* chan de parqué, alfombra e o que está tirado no chan */
    planoChan();
    R(0, 84, W, H0 - 84, '#e2b882');
    g.save(); g.beginPath(); g.rect(0, 84, W, H0 - 84); g.clip();
    for (let y = 84, f = 0; y < H0; y += 14, f++) for (let x = -((f * 23) % 60), n = 0; x < W; x += 60, n++){
      const h = ((f * 131 + n * 71) % 9) / 9, c = h < .3 ? '#e6be8a' : h < .6 ? '#dcb07a' : h < .85 ? '#e8c494' : '#d4a670';
      g.fillStyle = c; g.fillRect(x, y, 60, 14);
      g.fillStyle = 'rgba(160,100,50,.18)'; for (let k2 = 0; k2 < 3; k2++){ const yy = y + 3 + k2 * 4 + ((f + n + k2) % 2); g.fillRect(x + 4 + k2 * 9, yy, 26 + (h * 18 | 0), .6); }
      if ((f + n) % 4 === 0){ g.fillStyle = 'rgba(140,80,40,.28)'; g.beginPath(); g.ellipse(x + 40, y + 7, 2.2, 1.2, 0, 0, 7); g.fill(); }
      g.fillStyle = '#c08a52'; g.fillRect(x, y, 1, 14); g.fillStyle = 'rgba(255,240,210,.35)'; g.fillRect(x, y, 60, .6);
    }
    for (let y = 84; y < H0; y += 14) R(0, y, W, .8, '#b8844e');
    g.restore();
    /* a luz que entra pola ventá do fondo */
    { const gr = g.createLinearGradient(0, 84, 0, 220); gr.addColorStop(0, 'rgba(255,246,200,.42)'); gr.addColorStop(1, 'rgba(255,246,200,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(18, 84); g.lineTo(80, 84); g.lineTo(104, 220); g.lineTo(42, 220); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(47, 84); g.lineTo(51, 84); g.lineTo(76, 220); g.lineTo(72, 220); g.fill(); }
    { const go = g.createLinearGradient(0, 84, 0, 104); go.addColorStop(0, 'rgba(70,35,10,.28)'); go.addColorStop(1, 'rgba(70,35,10,0)'); g.fillStyle = go; g.fillRect(0, 84, W, 20);
      const ge = g.createLinearGradient(0, 0, 14, 0); ge.addColorStop(0, 'rgba(70,35,10,.28)'); ge.addColorStop(1, 'rgba(70,35,10,0)'); g.fillStyle = ge; g.fillRect(0, 84, 14, H0 - 84); }
    D(alfS(), 140, 262);
    if (leo.est === 'xogo' && leo.dest !== 'iris') D(cocheX('#e8303a'), PT.alfombra.x + Math.sin(t * 3) * 26, 318 + Math.cos(t * 3) * 6); else D(cocheX('#e8303a'), 160, 326);
    D(cocheX('#2f6ae8'), 220, 286); if (!S.coche && !ate.coche) D(cocheX('#f2c14e'), 176, 280);
    for (const [x, y, w, h] of [[40, 140, 64, 18], [62, 118, 22, 14], [190, 174, 44, 28], [66, 238, 30, 52], [14, 354, 90, 36], [38, 328, 46, 26]]){ for (let i = 0; i < 3; i++){ g.fillStyle = 'rgba(70,35,10,.08)'; g.beginPath(); g.roundRect(x + 2 + i, y + 1 + i, w + 3 - i, h + 2 - i, 4); g.fill(); } }
    /* agasallos baixo a árbore (quedan aínda que a árbore caia) */
    for (const [dx, dy, w, c, l] of [[-16, 8, 9, '#e8303a', '#f6d23c'], [8, 10, 8, '#2f6ae8', '#ffffff'], [-4, 14, 7, '#5cc28a', '#e8303a']]){ const x = PT.arbore.x + dx, y = PT.arbore.y + dy; g.fillStyle = 'rgba(70,35,10,.22)'; g.fillRect(x + 1, y + 1, w, w * .8); }
    for (const b of S.libros) if (b.f == null || b.f >= 1) D(libroS(b.cor), b.x - 5, b.y - 4);
    if (alf.obxectivo && ['andar', 'deixar', 'colocar'].includes(alf.obxectivo.tipo)){ const o = alf.obxectivo; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.5; g.beginPath(); g.arc(o.x, o.y, 5 + Math.sin(t * 8), 0, 7); g.stroke(); }
    /* parede da esquerda: papel de raias, un cadro da familia e o radiador */
    planoEsq();
    R(0, 0, 316, 84, '#f6e2b8'); for (let x = 0; x < 316; x += 18){ R(x, 0, 9, 84, '#f0d8a8'); for (let y = 8; y < 74; y += 12) R(x + 13, y + (x / 18 % 2) * 6, 1.2, 1.2, '#e8c890'); }
    R(0, 0, 316, 3, '#fff4dc'); R(0, 3, 316, 1, '#d8b888'); R(0, 76, 316, 8, '#fbf6ec'); R(0, 76, 316, 1, '#ffffff'); R(0, 83, 316, 1, '#c8b898');
    for (let x = 4, i = 0; x < 316; x += 14, i++){ const y = 7 + Math.abs(Math.sin(x / 26)) * 4, on = ((t * 2.4 | 0) + i) % 3; R(x, y - 1.2, 14, 1, '#2a7a3a'); if (on){ R(x + 5, y, 2.4, 2.4, ['#ff4a3a', '#ffd34d', '#5fd8ff', '#ff7ad0'][i % 4]); R(x + 5.6, y + .4, .8, .8, '#ffffff'); } else R(x + 5, y, 2.4, 2.4, '#7a6a58'); }
    R(60, 18, 34, 26, LIN); R(62, 20, 30, 22, '#fffdf4'); R(66, 30, 6, 10, '#2f6ae8'); R(74, 28, 6, 12, '#e8303a'); R(82, 32, 5, 8, '#5cc28a'); R(76, 24, 4, 4, '#f6d0b0');
    R(112, 56, 40, 18, '#d8d8de'); for (let x = 114; x < 152; x += 5) R(x, 58, 3, 14, '#f2f2f6');
    { const k = (t * 2 | 0) % 3; R(156, 20, 48, 30, '#1e1e24'); R(158, 22, 44, 26, ['#5fd8ff', '#ffd34d', '#7ae08a'][k]); R(158, 40, 44, 8, '#5cc28a'); R(162 + (t * 14 % 34), 34, 4, 6, '#e8303a'); R(176, 50, 8, 3, '#2a2a30'); }   // tele na parede, cos debuxos animados
    /* parede do fondo: ventá, reloxo e porta */
    planoFondo();
    R(0, 0, W, 84, '#f6e2b8'); for (let x = 0; x < W; x += 18){ R(x, 0, 9, 84, '#f0d8a8'); for (let y = 8; y < 74; y += 12) R(x + 13, y + (x / 18 % 2) * 6, 1.2, 1.2, '#e8c890'); }
    R(0, 0, W, 3, '#fff4dc'); R(0, 3, W, 1, '#d8b888'); R(0, 76, W, 8, '#fbf6ec'); R(0, 76, W, 1, '#ffffff'); R(0, 83, W, 1, '#c8b898');
    for (let x = 4, i = 0; x < W; x += 14, i++){ const y = 7 + Math.abs(Math.sin(x / 26)) * 4, on = ((t * 2.4 | 0) + i + 1) % 3; R(x, y - 1.2, 14, 1, '#2a7a3a'); if (on){ R(x + 5, y, 2.4, 2.4, ['#5fd8ff', '#ff4a3a', '#ff7ad0', '#ffd34d'][i % 4]); R(x + 5.6, y + .4, .8, .8, '#ffffff'); } else R(x + 5, y, 2.4, 2.4, '#7a6a58'); }
    /* cortinas a carón da ventá e un cadro cun debuxo de Leo */
    { const cb = Math.sin(t * 1.2) * .6; for (const [x0, d] of [[6, 1], [84, -1]]){ R(x0, 14, 10, 58, '#e8925a'); R(x0 + (d > 0 ? 7 : 0) + cb, 14, 3, 58, '#d07a44'); for (let y = 16; y < 70; y += 6) R(x0 + 3 + cb * .5, y, 1, 4, '#f0aa78'); R(x0 - 1, 12, 12, 2, '#8a5a32'); } R(4, 11, 94, 1.5, '#6a4a2a'); }
    R(101, 50, 22, 18, LIN); R(102, 51, 20, 16, '#ffffff'); R(104, 61, 16, 5, '#7ad868'); R(106, 54, 5, 5, '#f6c21c'); R(113, 55, 6, 6, '#e8303a'); R(114, 53, 4, 2, '#e8303a');
    D(fiestraS(), 14, 18);
    { const am = Math.min(1, Math.max(0, S.min / 30)), q = 1 - am;   /* amence pola ventá: ás 8:00 aínda é cedo en decembro, o ceo vai aclarando e as luces de enfronte apáganse */
      g.fillStyle = `rgba(255,${150 + am * 60 | 0},${120 + am * 60 | 0},${.38 * q + .06})`; g.fillRect(18, 22, 62, 22);
      g.fillStyle = `rgba(40,50,110,${.22 * q})`; g.fillRect(18, 22, 62, 8);
      [[21, 30], [28, 38], [21, 38], [61, 28], [69, 36], [69, 28]].forEach(([x, y], i) => { if (q > i * .17){ g.fillStyle = `rgba(255,214,110,${.9 * Math.min(1, (q - i * .17) * 3)})`; g.fillRect(x, y, 4, 4); } });
      for (let i = 0; i < 9; i++){ const on = ((t * 2 | 0) + i) % 3; g.fillStyle = on ? ['#ff4a3a', '#ffd34d', '#5fd8ff'][i % 3] : 'rgba(80,80,80,.6)'; g.fillRect(16 + i * 8, 19 + (i % 2), 2, 2); } }
    for (const v of VISITAS){
      const p = (S.min - (v.m - 1.6)) / 1.5; if (p <= 0 || p >= 1) continue;
      const xc = 10 + p * 84, sp = P(v.id, (t * 5 | 0) % 2 ? 1 : 2);
      const wf = (u, w) => [K * u * PR.ax + CX, K * u * PR.ay + K * PR.zh * (w - 84) + CY];
      pantalla(); g.save(); g.beginPath(); [[18, 22], [80, 22], [80, 48], [18, 48]].forEach(([u, w], i) => i ? g.lineTo(...wf(u, w)) : g.moveTo(...wf(u, w))); g.closePath(); g.clip();
      const [vx, vy] = wf(xc, 62); NPR.pinta(g, sp, v.id, vx, vy + 4 * K, NPR.kh(v.id) * KP * .9); g.restore();
      planoFondo(); g.fillStyle = 'rgba(168,216,248,.22)'; g.fillRect(18, 22, 62, 26);
      R(48, 22, 2, 26, '#f2ece0'); R(18, 38, 62, 2, '#f2ece0');
    }
    const sacude = S.tocT > 0 ? ((t * 30 | 0) % 2 ? 1 : -1) : 0;
    D(portaS(), PT.porta.x - 21 + sacude, 20);
    reloxo(112, 34, S.min);
    if (S.listos && !S.fin){ const k = (t * 4 | 0) % 2; R(PT.porta.x - 24, 16 - k, 48, 2, '#ffe23a'); R(PT.porta.x - 24, 16 - k, 2, 64, '#ffe23a'); R(PT.porta.x + 22, 16 - k, 2, 64, '#ffe23a'); }
    pantalla();

    /* mobles e persoas, ordenados por profundidade (x + y no chan) */
    const capas = []; corpos = [];
    const cap = (k, f) => capas.push({k, f});
    /* estante cos libros (sobresae da parede) */
    cap(225 + 91, () => {
      caixa(194, 84, 256, 98, 0, 56, '#d89a5a', '#8f5428', '#7a4420');
      planoFondo(14); D(estanteS(Math.min(4, S.libros.length + (S.librosFora || 0))), 194, 30); pantalla();
    });
    /* árbore de Nadal */
    cap(PT.arbore.x + PT.arbore.y, () => {
      const sx = SX(PT.arbore.x, PT.arbore.y), sy = SY(PT.arbore.x, PT.arbore.y), a = arbS();
      if (!S.arbCaida){ g.fillStyle = 'rgba(70,35,10,.3)'; g.beginPath(); g.ellipse(sx, sy, 14, 6, 0, 0, 7); g.fill(); g.drawImage(a, sx - a.w2 / 2, sy - a.h2 + 2, a.w2, a.h2);
        /* luces que escintilan e a estrela que brilla */
        const L0 = [[-6, -36], [3, -31], [-2, -26], [6, -20], [-8, -16], [1, -13], [8, -9], [-4, -7], [-1, -38]], C = ['#ff4a3a', '#ffd34d', '#5fd8ff', '#ff7ad0', '#7af07a'];
        L0.forEach(([dx, dy], i) => { if (((t * 2.6 | 0) + i) % 3){ g.fillStyle = C[i % 5]; g.fillRect(sx + dx - .8, sy + dy - .8, 1.6, 1.6); g.fillStyle = 'rgba(255,240,200,.3)'; g.beginPath(); g.arc(sx + dx, sy + dy, 2.4, 0, 7); g.fill(); } });
        const br = .5 + Math.sin(t * 3) * .3; g.fillStyle = `rgba(255,240,150,${br * .5})`; g.beginPath(); g.arc(sx, sy - a.h2 + 4, 5, 0, 7); g.fill(); }
      else { g.save(); g.translate(sx + 6, sy - 4); g.rotate(Math.PI / 2 * .9); g.drawImage(a, -a.w2 + 4, -a.h2 / 2, a.w2, a.h2); g.restore(); marca(sx, sy - 22, t); }
    });
    /* agasallos de Nadal arredor da árbore */
    cap(PT.arbore.x + PT.arbore.y + 12, () => {
      for (const [dx, dy, w, c, l] of [[-16, 8, 9, '#e8303a', '#f6d23c'], [8, 10, 8, '#2f6ae8', '#ffffff'], [-4, 14, 7, '#5cc28a', '#e8303a']]){
        const x = PT.arbore.x + dx, y = PT.arbore.y + dy; caixa(x, y, x + w, y + w * .8, 0, w * .9, NPR.cla(c, .2), c, NPR.esc(c, .2));
        const Q = (a, b, z) => [SX(a, b), SY(a, b, z)]; g.strokeStyle = l; g.lineWidth = 1.2; g.beginPath(); g.moveTo(...Q(x + w / 2, y, w * .9)); g.lineTo(...Q(x + w / 2, y + w * .8, w * .9)); g.lineTo(...Q(x + w / 2, y + w * .8, 0)); g.moveTo(...Q(x, y + w * .4, w * .9)); g.lineTo(...Q(x + w, y + w * .4, w * .9)); g.lineTo(...Q(x + w, y + w * .4, 0)); g.stroke();
        const [bx, by] = Q(x + w / 2, y + w * .4, w * .9); g.fillStyle = l; g.beginPath(); g.ellipse(bx - 1.6, by - 1, 1.8, 1.1, -.5, 0, 7); g.ellipse(bx + 1.6, by - 1, 1.8, 1.1, .5, 0, 7); g.fill(); }
    });
    /* planta grande no recuncho do fondo */
    cap(8 + 92, () => { const sx = SX(9, 92), sy = SY(9, 92); caixa(3, 87, 15, 97, 0, 10, '#e8e0d0', '#d07a44', '#b0602a');
      const bal = Math.sin(t * 1.1) * .06; g.save(); g.translate(sx, sy - 10 * K); g.rotate(bal);
      for (const [a, l, c] of [[-1.9, 22, '#2a8a44'], [-1.2, 26, '#3fae4a'], [-.6, 20, '#2a8a44'], [-2.5, 18, '#3fae4a'], [-1.55, 30, '#4cc060']]){ const ex = Math.cos(a) * l * K, ey = Math.sin(a) * l * K; g.strokeStyle = '#2a6a34'; g.lineWidth = .8; g.beginPath(); g.moveTo(0, 0); g.lineTo(ex * .8, ey * .8); g.stroke(); g.fillStyle = c; g.beginPath(); g.ellipse(ex, ey, 6 * K, 3.2 * K, a, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(ex - 1, ey - 1, 3 * K, 1 * K, a, 0, 7); g.fill(); }
      g.restore(); });
    /* lámpada de pé ao carón do sofá, coa súa luz morna */
    cap(70 + 300, () => { const [lx, ly] = [SX(72, 300), SY(72, 300)], [tx2, ty2] = [SX(72, 300), SY(72, 300, 62)];
      g.fillStyle = 'rgba(70,35,10,.25)'; g.beginPath(); g.ellipse(lx, ly, 6, 2.5, 0, 0, 7); g.fill(); g.strokeStyle = '#3a3430'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(lx, ly); g.lineTo(tx2, ty2); g.stroke(); g.fillStyle = '#3a3430'; g.beginPath(); g.ellipse(lx, ly, 4, 1.6, 0, 0, 7); g.fill();
      const lg = g.createRadialGradient(tx2, ty2 + 6, 1, tx2, ty2 + 14, 34); lg.addColorStop(0, 'rgba(255,226,150,.4)'); lg.addColorStop(1, 'rgba(255,226,150,0)'); g.fillStyle = lg; g.fillRect(tx2 - 36, ty2 - 20, 72, 70);
      g.fillStyle = '#f8e8c0'; g.beginPath(); g.moveTo(tx2 - 4, ty2 - 8); g.lineTo(tx2 + 4, ty2 - 8); g.lineTo(tx2 + 8, ty2 + 2); g.lineTo(tx2 - 8, ty2 + 2); g.closePath(); g.fill(); g.strokeStyle = LIN; g.lineWidth = .6; g.stroke(); g.fillStyle = 'rgba(200,160,100,.4)'; g.fillRect(tx2 - 8, ty2 + 1, 16, 1); });
    /* mesa do almorzo */
    cap(74 + 149 + 20, () => {
      for (const [x, y] of [[42, 142], [98, 142], [42, 154], [98, 154]]) caixa(x, y, x + 4, y + 4, 0, 22, '#8f5428', '#8f5428', '#6b3a1e');
      caixa(40, 140, 104, 158, 22, 4, '#f2ece0', '#e8dcc4', '#d8ccb6');
      planoChan(26); for (let x = 40; x < 104; x += 6) for (let y = 140; y < 158; y += 6) if (((x - 40) / 6 + (y - 140) / 6) % 2 === 0){ g.fillStyle = 'rgba(232,80,70,.32)'; g.fillRect(x, y, 6, 6); }
      g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(40, 140, 64, 1); pantalla();
      const p = pratoS(Math.min(3, Math.floor(leo.prog / 34))), sx = SX(74, 146), sy = SY(74, 146, 26); g.drawImage(p, sx - p.w2 / 2, sy - p.h2 + 3, p.w2, p.h2);
    });
    /* cadeira de Leo */
    cap(74 + 116, () => {
      for (const [x, y] of [[64, 118], [81, 118], [64, 129], [81, 129]]) caixa(x, y, x + 3, y + 3, 0, 12, '#8f5428', '#8f5428', '#6b3a1e');
      caixa(63, 117, 85, 133, 12, 3, '#d89a5a', '#a8682e', '#8f5428');
      caixa(63, 115, 85, 118, 15, 13, '#d89a5a', '#a8682e', '#8f5428');
    });
    /* cambiador */
    cap(211 + 188 + 18, () => {
      caixa(190, 174, 234, 202, 0, 30, '#f2ece0', '#e8dcc4', '#d0c4ae');
      for (const z of [8, 19]){ const a = [SX(193, 202), SY(193, 202, z)], b = [SX(231, 202), SY(231, 202, z)]; g.strokeStyle = '#c8bca6'; g.lineWidth = .8; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); R((a[0] + b[0]) / 2 - 2, (a[1] + b[1]) / 2 - 4, 4, 2, '#c9a24a'); }
      caixa(192, 176, 232, 200, 30, 4, '#8ad0f0', '#6ab8e0', '#4a98c0');
      const r = roupaS(Math.min(3, Math.floor(ate.prog / 34))), sx = SX(226, 182), sy = SY(226, 182, 34); g.drawImage(r, sx - r.w2 / 2, sy - r.h2, r.w2, r.h2);
    });
    /* sofá de cara á tele da parede */
    cap(80 + 264 + 18, () => {
      caixa(66, 238, 96, 290, 0, 11, '#a4aab4', '#868c96', '#6a707a');
      caixa(88, 238, 96, 290, 11, 18, '#c4cad4', '#a4aab4', '#868c96');
      caixa(66, 238, 88, 244, 11, 8, '#c4cad4', '#a4aab4', '#868c96');
      caixa(66, 284, 88, 290, 11, 8, '#c4cad4', '#a4aab4', '#868c96');
      caixa(70, 246, 86, 263, 11, 2, '#5fb8ff', '#3a8ad0', '#2a70b0');
      caixa(70, 265, 86, 282, 11, 2, '#5fb8ff', '#3a8ad0', '#2a70b0');
      caixa(82, 250, 88, 262, 13, 9, '#f2c14e', '#c99a2a', '#b8862a');
      planoChan(13); g.fillStyle = 'rgba(255,255,255,.5)'; for (let y = 248; y < 282; y += 4) g.fillRect(70, y, 16, .8); g.fillStyle = 'rgba(40,60,120,.25)'; g.fillRect(70, 264, 16, 1); pantalla();
      caixa(70, 270, 80, 280, 13, 5, '#ff8ab0', '#e86a94', '#c85a80');
    });
    /* recuncho de Iris: cadeira, escritorio e portátil */
    cap(59 + 349, () => {
      caixa(38, 330, 84, 354, 0, 10, '#9fd8f5', '#6bb6e0', '#4a98c8');
      caixa(40, 328, 82, 333, 10, 22, '#d4f0ff', '#9fd8f5', '#6bb6e0');
      const sp = P('iris', 0, S.ruidoT > 0 || S.irisT > 0 ? 'enfado' : undefined), sx = SX(60, 350), sy = SY(60, 350, 6);
      NPR.pinta(g, sp, 'iris', sx, sy, NPR.kh('iris') * KP); corpos.push({x: sx - 12, y: sy - 40, w: 24, h: 40});
    });
    cap(59 + 372 + 30, () => {
      caixa(14, 356, 104, 390, 0, 24, '#d89a5a', '#8f5428', '#7a4420');
      const Q = (a, b, z) => [SX(a, b), SY(a, b, z)];
      planoChan(24); g.fillStyle = 'rgba(255,255,255,.18)'; for (let x = 16; x < 104; x += 11) g.fillRect(x, 357, .6, 32); g.fillStyle = '#ffffff'; g.fillRect(20, 368, 14, 10); g.fillStyle = '#e8e8f0'; g.fillRect(22, 370, 10, 1); g.fillRect(22, 373, 8, 1); pantalla();
      caixa(86, 364, 92, 370, 24, 6, '#f8f8f4', '#e8303a', '#c8202a'); { const [mx, my] = Q(89, 367, 31); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = .6; for (let i = 0; i < 2; i++){ const ph = (t * .8 + i * .5) % 1; g.globalAlpha = 1 - ph; g.beginPath(); g.moveTo(mx - 1 + i * 2, my - ph * 8); g.quadraticCurveTo(mx + 1 + i * 2, my - 3 - ph * 8, mx - 1 + i * 2, my - 6 - ph * 8); g.stroke(); } g.globalAlpha = 1; }
      caixa(94, 378, 100, 384, 24, 6, '#c8703a', '#a85a2a', '#8a4a20'); { const [px, py] = Q(97, 381, 30); for (const [dx, dy, r] of [[0, -4, 3.5], [-3, -2, 2.6], [3, -2, 2.6], [0, -7, 2.4]]){ g.fillStyle = dy < -5 ? '#5cc28a' : '#3fae4a'; g.beginPath(); g.arc(px + dx, py + dy, r, 0, 7); g.fill(); } }
      pol([Q(46, 360, 24), Q(76, 360, 24), Q(76, 372, 24), Q(46, 372, 24)], '#9aa0ac');
      pol([Q(46, 360, 24), Q(76, 360, 24), Q(76, 360, 40), Q(46, 360, 40)], '#c8ccd6'); R(SX(61, 360) - 2, SY(61, 360, 33) - 2, 4, 4, '#f2c14e');
      const tq = (t * 8 | 0) % 2, [hx, hy] = Q(52, 362, 25), [ix, iy] = Q(70, 362, 25);
      if (!(S.ruidoT > 0 || S.irisT > 0)){ R(hx - 2, hy - 2 - tq, 4, 3, '#f6d0b0'); R(ix - 2, iy - 2 + tq - 1, 4, 3, '#f6d0b0'); }
      if (!(S.ruidoT > 0 || S.irisT > 0) && (t % 3) < 1.6){ const [bx, by] = Q(84, 352, 52); R(bx, by, 13, 9, LIN); R(bx + 1, by + 1, 11, 7, '#ffffff'); R(bx + 4, by + 3, 5, 3, '#5fb8ff'); R(bx + 9, by + 3, 2, 3, '#5fb8ff'); }
    });
    /* libros caendo do estante e o coche tirado */
    for (const b of S.libros){ const f = b.f == null ? 1 : b.f; if (f >= 1){ if (!alf.obxecto) cap(b.x + b.y, () => marca(SX(b.x, b.y) + 2, SY(b.x, b.y) - 4, t + b.x)); continue; }
      cap(b.x + b.y, () => { const z = 56 * (1 - f * f), sx = SX(b.x, 92 + (b.y - 92) * f), sy = SY(b.x, 92 + (b.y - 92) * f, z); D(libroS(b.cor), sx - 5, sy - 6); }); }
    if (S.coche) cap(S.coche.x + S.coche.y, () => { const sx = SX(S.coche.x, S.coche.y), sy = SY(S.coche.x, S.coche.y); D(cocheX('#f2c14e'), sx - 5, sy - 6); marca(sx + 2, sy - 6, t); });

    /* nenos: cada estado coa súa animación */
    const sombraN = (sx, sy, rx = 9) => { g.fillStyle = 'rgba(60,30,10,.28)'; g.beginPath(); g.ellipse(sx, sy, rx, rx * .4, 0, 0, 7); g.fill(); };
    const pintaR = (sp, id, xc, yp, rot) => {           // sprite á escala da persoa, cos pés en (xc, yp) na pantalla
      const w = Math.round(sp.width * NPR.kw(id) * KP), h = Math.round(sp.height * NPR.kh(id) * KP), y0 = NPR.medidas(id).y0 * NPR.kh(id) * KP;
      corpos.push({x: xc - w / 2 + 5, y: yp - h + y0 + 4, w: w - 10, h: h - y0 - 4});
      if (!rot){ g.drawImage(sp, Math.round(xc - w / 2), Math.round(yp - h), w, h); return yp - h; }
      g.save(); g.translate(Math.round(xc), Math.round(yp - h / 2)); g.rotate(rot); g.drawImage(sp, -w / 2, -h / 2, w, h); g.restore(); return yp - h;
    };
    const en = (x, y, z = 0) => [SX(x, y), SY(x, y, z)];
    const f2 = (v = 5) => (t * v | 0) % 2, f4 = (v = 6) => (t * v | 0) % 4;
    const visto = (k, sx, y) => { if (k.prog >= 100){ R(sx + 8, y + 2, 9, 9, LIN); R(sx + 9, y + 3, 7, 7, '#3fae4a'); R(sx + 10, y + 7, 2, 2, '#fff'); R(sx + 12, y + 5, 2, 3, '#fff'); R(sx + 14, y + 4, 1, 2, '#fff'); } };
    for (const k of nenos){
      if (k.est === 'brazos') continue;
      if (k === ate){
        if (k.est === 'gatea' && k.risaT > 0){ cap(k.x + k.y + 1, () => { const [sx, sy] = en(k.x, k.y); sombraN(sx, sy); const y = pintaR(NPR.sprite('atenea', 0, 'risa', f4(8)), 'atenea', sx, sy + 1 - Math.abs(Math.sin(t * 12)) * 2); globo(sx, y + 6, 'Ja, ja, ja!'); }); continue; }
        if (k.est === 'gatea' || (k.est === 'queda' && k.sitio === 'arbore')){
          const sp = gateaS(k.est === 'gatea' ? k.fr : 0);
          cap(k.x + k.y + 1, () => { const [sx, sy] = en(k.x, k.y); sombraN(sx, sy, 10); const kg = .82;
            g.save(); g.translate(Math.round(sx), Math.round(sy - 16 * kg)); if (k.dir > 0) g.scale(-1, 1); g.drawImage(sp, -13 * kg, 0, sp.w2 * kg, sp.h2 * kg); g.restore();
            if (k.coche) D(cocheX('#f2c14e'), sx - 5 + k.dir * -9, sy - 8); });
          continue;
        }
        if (k.est === 'gabea'){ cap(316 + 1, () => { const [sx, sy] = en(PT.estante.x, 100, Math.min(1, k.gab || 0) * 50); pintaR(NPA.pose('atenea', 'costas', f2(6)), 'atenea', sx + (f2(6) ? 1 : -1), sy + 1); }); continue; }
        if (k.est === 'queda' && k.sitio === 'estante'){
          cap(316 + 1, () => { const bal = Math.sin(t * 3.2) * .32 + Math.sin(t * 7.1) * .08, [sx, sy] = en(PT.estante.x + Math.sin(t * 1.7) * 14, 91, 56);
            const y = pintaR(NPA.pose('atenea', 'equilibrio', f4(5)), 'atenea', sx, sy + 1, bal); marca(sx + 14, y + 8, t); });
          continue;
        }
        if (k.est === 'queda' && k.sitio === 'sofa'){
          const fase = (t * 1.6) % 1, alto = Math.sin(fase * Math.PI) * 18, rot = alto > 4 ? (fase - .15) / .7 * Math.PI * 2 : 0;
          cap(80 + 264 + 19, () => { const [sx, sy] = en(PT.sofa.x, PT.sofa.y + 6, 13); sombraN(sx, sy, 7 - alto / 5); pintaR(NPR.sprite('atenea', 0, 'risa', f4()), 'atenea', sx, sy + 1 - alto, Math.max(0, Math.min(Math.PI * 2, rot))); });
          continue;
        }
        if (k.est === 'queda' && k.sitio === 'alfombra'){
          cap(k.x + k.y + 1, () => { const [sx, sy] = en(k.x, k.y); sombraN(sx, sy); const y = pintaR(NPA.pose('atenea', 'malabares', f2(6)), 'atenea', sx, sy + 1);
            ['#f2c14e', '#e8303a', '#2f6ae8'].forEach((c, i) => { const a = t * 6 + i * 2.1; D(cocheX(c), sx - 5 + Math.cos(a) * 9, y - 6 + Math.sin(a) * 6 - Math.abs(Math.cos(a)) * 3); }); });
          continue;
        }
        if (k.est === 'queda' && k.sitio === 'iris'){ cap(59 + 349 + 1, () => { const [sx, sy] = en(60, 350, 6); const y = pintaR(NPR.sprite('atenea', 0, 'risa', f4(), f2(3) ? 'brazoArriba' : undefined), 'atenea', sx, sy - 36 + f2(6)); marca(sx + 12, y + 6, t); }); continue; }
        if (k.est === 'camb'){ cap(211 + 188 + 19, () => { const [sx, sy] = en(k.x + Math.sin(t * 9) * 2, 188, 34); const y = pintaR(NPR.sprite('atenea', f2(5) ? 1 : 2, f4(3) === 0 ? 'risa' : undefined, f4(), f2(4) ? 'brazoArriba' : undefined), 'atenea', sx, sy + 1); visto(k, sx, y); }); continue; }
        if (k.est === 'agarda'){ cap(k.x + k.y + 1, () => { const [sx, sy] = en(k.x, k.y); sombraN(sx, sy); const y = pintaR(NPA.pose('atenea', 'aplauso', f2(5)), 'atenea', sx, sy + 1); visto(k, sx, y); }); continue; }
      }
      if (k === leo){
        if (k.est === 'mesa'){ cap(74 + 120 + 1, () => { const [sx, sy] = en(k.x, PT.mesaLeo.y + 6, 15); pintaR(NPR.sprite('leo', 0, 'aburrido', f4(2)), 'leo', sx, sy); }); continue; }
        if (k.est === 'xogo' && k.dest === 'estante'){ cap(k.x + k.y + 1, () => { const [sx, sy] = en(k.x, k.y); sombraN(sx, sy, 11); pintaR(NPA.pose('leo', 'le', (t * .8 | 0) % 2), 'leo', sx, sy + 1); }); continue; }
        if (k.est === 'xogo' && k.dest === 'iris' && dist(k, PT.iris) < 8){ cap(k.x + k.y + 1, () => { const [sx, sy] = en(k.x, k.y); sombraN(sx, sy); pintaR(NPA.pose('leo', 'baile', f2(4)), 'leo', sx, sy + 1 - f2(8)); }); continue; }
      }
      const salto = k.est === 'salta' ? Math.abs(Math.sin(t * 7)) * 9 : 0;
      const sp = P(k.id, k.est === 'xogo' || k.est === 'vai' ? ((t * 5 | 0) % 2 ? 1 : 2) : 0, k.est === 'salta' ? 'chisca' : undefined);
      cap(k.est === 'salta' ? 80 + 264 + 19 : k.x + k.y + 1, () => {
        const [sx, sy] = k.est === 'salta' ? en(k.x, k.y + 6, 13) : en(k.x, k.y);
        sombraN(sx, sy, k.est === 'salta' ? 8 - salto / 3 : 9);
        const y = pintaR(sp, k.id, sx, sy + 1 - salto);
        if (k.est === 'salta'){ marca(sx + 12, y + 6, t); globo(sx, y - 2, 'Boing!'); }
        if (k.coche) D(cocheX('#f2c14e'), sx + 4, sy - 22);
        visto(k, sx, y);
      });
    }
    /* Alfonso, cos nenos no colo ou o que leve nas mans */
    cap(alf.x + alf.y + 1.5, () => {
      const [ax, ay] = en(alf.x, alf.y);
      g.fillStyle = 'rgba(60,30,10,.3)'; g.beginPath(); g.ellipse(ax, ay, 11, 4, 0, 0, 7); g.fill();
      const sp = P('alfonso', alf.paso, S.min > FIN - 6 ? 'nervioso' : undefined);
      NPR.pinta(g, sp, 'alfonso', ax, ay + 1, NPR.kh('alfonso') * KP); corpos.push({x: ax - 12, y: ay - 42, w: 24, h: 42});
      for (const k of alf.brazos){
        const kp = NPR.sprite(k.id, 0, 'enfado', (t * 4 | 0) % 4), e = (k === leo ? .62 : .5) * KP, kw = Math.round(kp.width * e), kh = Math.round(kp.height * e);
        const dous = alf.brazos.length === 2, x = k === ate && dous ? ax - 7 - kw : ax + 6;
        g.drawImage(kp, x, ay - 12 - kh, kw, kh);
      }
      if (alf.obxecto === 'libro') for (let i = 0; i < 3; i++) D(libroS(['#e8303a', '#2f6ae8', '#5cc28a'][i]), ax + 4, ay - 25 - i * 4);
      if (alf.obxecto === 'coche') D(cocheX('#f2c14e'), ax + 4, ay - 23);
      if (alf.accion > 0) barra(ax, ay - 52, 100 - alf.accion / 1.1 * 100, '#5fb8ff');
    });
    capas.sort((a, b) => a.k - b.k).forEach(c => c.f());
    { pantalla(); const vi = g.createRadialGradient(VW / 2, H / 2, Math.min(VW, H) * .3, VW / 2, H / 2, Math.max(VW, H) * .75); vi.addColorStop(0, 'rgba(255,230,180,0)'); vi.addColorStop(1, 'rgba(40,20,10,.25)'); g.fillStyle = vi; g.fillRect(0, 0, VW, H); }
    { const RX0 = SX(20, 84), RY0 = SY(20, 84, 40), RW = 50 * K, RDX = 110 * K, RDY = 150 * K;
    /* po que flota na luz da mañá e un raio de sol suave desde a ventá */
    { const hs = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
      g.save(); g.globalCompositeOperation = 'lighter';
      const rb = g.createLinearGradient(RX0, RY0, RX0 + RDX, RY0 + RDY); rb.addColorStop(0, `rgba(255,236,190,${.1 + .03 * Math.sin(t * .7)})`); rb.addColorStop(1, 'rgba(255,236,190,0)'); g.fillStyle = rb;
      g.beginPath(); g.moveTo(RX0, RY0); g.lineTo(RX0 + RW, RY0); g.lineTo(RX0 + RW + RDX, RY0 + RDY); g.lineTo(RX0 + RDX - RW * .3, RY0 + RDY); g.closePath(); g.fill();
      for (let i = 0; i < 34; i++){ const ph = (t * (.02 + hs(i) * .03) + hs(i + 7)) % 1, x = RX0 + hs(i + 3) * (RW + RDX) + Math.sin(t * .8 + i) * 4, y = RY0 + ph * RDY, a = Math.sin(ph * Math.PI) * (.35 + .35 * Math.sin(t * 2 + i));
        g.fillStyle = `rgba(255,240,200,${a})`; g.fillRect(x, y, 1.2, 1.2); }
      g.restore(); }
    }
    /* barras de progreso e globos */
    if (leo.est === 'mesa' && leo.prog < 100){ const [sx, sy] = en(PT.mesaLeo.x, PT.mesaLeo.y, 46); barra(sx, sy, leo.prog, '#f2c14e'); }
    if (ate.est === 'camb' && ate.prog < 100){ const [sx, sy] = en(PT.camb.x, 188, 80); barra(sx, sy, ate.prog, dist(alf, PT.cambAlf) < 30 ? '#3fae4a' : '#c8c8c8'); }
    { const [ix, iy] = en(60, 350, 46); if (S.ruidoT > 0) globo(ix, iy, 'Shhh!!', {fala: 'iris', nome: 'Iris'}); if (S.irisT > 0) globo(ix, ate.est === 'queda' && ate.sitio === 'iris' ? iy - 24 : iy, S.irisDi || 'Alfonso! A miniña!', {fala: 'iris', nome: 'Iris'}); }
    if (S.tocT > 0){ const [px, py] = en(PT.porta.x, 84, 64); globo(px, py, ['TOC, TOC! ' + S.tocQuen + ':', ...('«' + S.tocDi + '»').split('|')], {cor1: '#8f2a20', fondo: '#fff8dc', fala: S.tocId || 'aurea'}); }
    /* se un neno queda fóra da vista, unha frecha coa súa cara no bordo */
    frechas = [];
    for (const k of nenos){
      if (k.est === 'brazos') continue;
      const z = k.est === 'camb' ? 34 : k === ate && k.est === 'queda' && k.sitio === 'estante' ? 56 : 0, sx = SX(k.x, k.y), sy = SY(k.x, k.y, z);
      if (sx > 6 && sx < VW - 6) continue;
      const dr = sx > VW / 2, x = dr ? VW - 15 : 15, y = Math.max(30, Math.min(H - 20, sy - 14)), cara = NPR.cara(k.id, undefined, 0); frechas.push({x, y, k}); corpos.push({x: x - 21, y: y - 13, w: 42, h: 26});
      R(x - 12, y - 12, 24, 24, LIN); R(x - 11, y - 11, 22, 22, '#fff6e0'); g.drawImage(cara, x - 9, y - 9, 18, 18 * cara.height / cara.width);
      g.fillStyle = LIN; g.beginPath(); g.moveTo(dr ? x + 13 : x - 13, y - 6); g.lineTo(dr ? x + 20 : x - 20, y); g.lineTo(dr ? x + 13 : x - 13, y + 6); g.fill();
    }
    pintaGlobos();
  }

  /* ---- lóxica ---- */
  /* ---- física: os mobles son obstáculos e cada un busca o camiño arredor (A* nunha grella) ---- */
  const CEL = 6, GW = Math.ceil(W / CEL), GH = Math.ceil(H0 / CEL), RAD = 7;
  const obstaculos = () => [
    {x: 40, y: 140, w: 64, h: 18}, {x: 62, y: 114, w: 24, h: 19},   // mesa e cadeira de Leo
    {x: 190, y: 174, w: 44, h: 28},            // cambiador
    {x: 66, y: 238, w: 30, h: 52},             // sofá
    {x: 14, y: 354, w: 90, h: 36}, {x: 38, y: 328, w: 46, h: 26},   // mesa e cadeira de Iris
    S.arbCaida ? {x: 88, y: 82, w: 54, h: 20} : {x: 96, y: 76, w: 26, h: 14},   // árbore
  ];
  let grella = null, grellaArb = null;
  function bloqueos(){
    if (grella && grellaArb === S.arbCaida) return grella;
    grella = new Uint8Array(GW * GH); grellaArb = S.arbCaida;
    const ob = obstaculos();
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++){
      const cx = i * CEL + CEL / 2, cy = j * CEL + CEL / 2;
      if (cy < 88 || cx < 6 || cx > W - 6 || cy > H0 - 4){ grella[j * GW + i] = 1; continue; }
      for (const o of ob) if (cx > o.x - RAD && cx < o.x + o.w + RAD && cy > o.y - RAD / 2 && cy < o.y + o.h + RAD / 2){ grella[j * GW + i] = 1; break; }
    }
    return grella;
  }
  const libre = (i, j) => i >= 0 && j >= 0 && i < GW && j < GH && !bloqueos()[j * GW + i];
  function celaLibre(p){
    let i = Math.floor(p.x / CEL), j = Math.floor(p.y / CEL);
    if (libre(i, j)) return [i, j];
    for (let r = 1; r < 12; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++)
      if ((Math.abs(di) === r || Math.abs(dj) === r) && libre(i + di, j + dj)) return [i + di, j + dj];
    return [i, j];
  }
  function vista(a, b){
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2);
    for (let k = 1; k < n; k++){ const i = Math.round(a[0] + (b[0] - a[0]) * k / n), j = Math.round(a[1] + (b[1] - a[1]) * k / n); if (!libre(i, j)) return false; }
    return true;
  }
  function ruta(de, a){
    const s0 = celaLibre(de), s1 = celaLibre(a), K = (i, j) => j * GW + i;
    const gc = new Float32Array(GW * GH).fill(1e9), pai = new Int32Array(GW * GH).fill(-1), pechado = new Uint8Array(GW * GH);
    const h = (i, j) => { const dx = Math.abs(i - s1[0]), dy = Math.abs(j - s1[1]); return Math.max(dx, dy) + .414 * Math.min(dx, dy); };
    const aberta = [[h(...s0), s0[0], s0[1]]]; gc[K(...s0)] = 0;
    let atopado = false, voltas = 0;
    while (aberta.length && voltas++ < 4000){
      let mi = 0; for (let q = 1; q < aberta.length; q++) if (aberta[q][0] < aberta[mi][0]) mi = q;
      const [, i, j] = aberta.splice(mi, 1)[0], k = K(i, j);
      if (pechado[k]) continue; pechado[k] = 1;
      if (i === s1[0] && j === s1[1]){ atopado = true; break; }
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++){
        if (!di && !dj) continue; const ni = i + di, nj = j + dj;
        if (!libre(ni, nj) || (di && dj && (!libre(i + di, j) || !libre(i, j + dj)))) continue;
        const nk = K(ni, nj), c = gc[k] + (di && dj ? 1.414 : 1);
        if (c < gc[nk]){ gc[nk] = c; pai[nk] = k; aberta.push([c + h(ni, nj), ni, nj]); }
      }
    }
    if (!atopado) return [{x: a.x, y: a.y}];
    const celas = []; for (let k = K(...s1); k !== -1; k = pai[k]) celas.unshift([k % GW, Math.floor(k / GW)]);
    const suave = [celas[0]]; let ult = 0;
    for (let q = 2; q < celas.length; q++) if (!vista(celas[ult], celas[q])){ suave.push(celas[q - 1]); ult = q - 1; }
    suave.push(celas[celas.length - 1]);
    const pts = suave.slice(1).map(([i, j]) => ({x: i * CEL + CEL / 2, y: j * CEL + CEL / 2}));
    if (pts.length) pts[pts.length - 1] = {x: a.x, y: a.y}; else pts.push({x: a.x, y: a.y});
    return pts;
  }
  function mover(o, tx, ty, v, dt){
    o._rt = (o._rt || 0) - dt;
    if (!o._r || Math.hypot((o._tx || 0) - tx, (o._ty || 0) - ty) > 14 || o._rt <= 0 || o._arb !== S.arbCaida){
      o._r = ruta(o, {x: tx, y: ty}); o._tx = tx; o._ty = ty; o._rt = .6; o._arb = S.arbCaida;
    } else if (o._r.length){ o._r[o._r.length - 1] = {x: tx, y: ty}; }
    let paso = v * dt;
    while (paso > 0 && o._r.length){
      const w = o._r[0], dx = w.x - o.x, dy = w.y - o.y, d = Math.hypot(dx, dy);
      if (o.dir !== undefined && Math.abs(dx) > .5) o.dir = Math.sign(dx);
      if (d <= paso){ o.x = w.x; o.y = w.y; paso -= d; o._r.shift(); }
      else { o.x += dx / d * paso; o.y += dy / d * paso; paso = 0; }
    }
    if (!o._r.length || Math.hypot(tx - o.x, ty - o.y) < 1.5){ o._r = null; return true; }
    return false;
  }
  function soltaCoche(){ if (ate.coche){ ate.coche = false; S.coche = {x: Math.max(12, Math.min(W - 12, ate.x + 8)), y: Math.max(100, ate.y + 4)}; S.incidencias++; aviso('Atenea deixou o coche de Leo tirado!', 'mal'); } }
  function ateSeguinte(){
    let novo; do novo = SITIOS[Math.random() * SITIOS.length | 0]; while (novo === ate.sitio);
    ate.sitio = novo; ate.est = 'gatea';
    const dest = novo === 'sofa' ? PT.sofaChan : novo === 'estante' ? PT.estanteChan : novo === 'iris' ? PT.irisAte : PT[novo];
    ate.tx = dest.x; ate.ty = dest.y;
  }
  function actualizar(dt){
    S.t += dt; S.min += dt / N.seg;
    /* Alfonso */
    let movendo = false;
    const o = alf.obxectivo;
    if (alf.accion > 0){
      alf.accion -= dt;
      if (alf.accion <= 0){ S.arbCaida = false; aviso('Árbore no seu sitio!', 'ben'); }
    } else if (o){
      const destino = o.tipo === 'coller' && (o.n.est === 'gabea' || (o.n.est === 'queda' && o.n.sitio === 'estante')) ? {x: PT.estanteChan.x, y: PT.estanteChan.y + 4} : o.tipo === 'coller' ? {x: o.n.x, y: o.n.y + (o.n.est === 'mesa' ? 40 : o.n.est === 'camb' ? 52 : o.n.est === 'queda' && o.n.sitio === 'estante' ? 40 : o.n.est === 'queda' && o.n.sitio === 'sofa' ? 48 : o.n.est === 'salta' ? 48 : 4)} : o;
      const chegou = mover(alf, destino.x, destino.y, N.vel, dt) || (o.tipo === 'coller' && dist(alf, destino) < 12);
      movendo = !chegou;
      if (chegou){
        alf.obxectivo = null;
        if (o.tipo === 'coller' && o.n.est !== 'brazos'){
          if (o.n === ate) soltaCoche();
          alf.brazos.push(o.n); o.n.est = 'brazos';
          aviso(alf.brazos.length === 2 ? 'Os dous no colo! Déixaos nos seus sitios.' : o.n === leo ? 'Collido! Agora á mesa.' : 'Collida! Agora ao cambiador.');
        }
        if (o.tipo === 'deixar' && alf.brazos.includes(o.n)){
          const n = o.n; alf.brazos = alf.brazos.filter(k => k !== n);
          if (n === leo){ n.est = 'mesa'; n.x = PT.mesaLeo.x; n.y = PT.mesaLeo.y; n.t = rnd(...N.leo); }
          else { n.est = 'camb'; n.x = PT.camb.x; n.y = PT.camb.y; n.t = rnd(...N.ate); n.lonxe = 0; n.sitio = null; }
        }
        if (o.tipo === 'arbore'){ alf.accion = 1.1; aviso('Recolocando a árbore…'); }
        if (o.tipo === 'libro'){ S.librosFora = (S.librosFora || 0) + S.libros.length; S.libros = []; alf.obxecto = 'libro'; aviso('Libros collidos: lévaos ao estante.'); ir(PT.estanteChan, 'colocar'); }
        if (o.tipo === 'coche'){ S.coche = null; alf.obxecto = 'coche'; aviso('Coche collido: lévao á alfombra.'); ir(PT.alfombra, 'colocar'); }
        if (o.tipo === 'colocar' && alf.obxecto){
          if (alf.obxecto === 'libro' && dist(alf, PT.estanteChan) < 20){ alf.obxecto = null; S.librosFora = 0; aviso('Libros no estante!', 'ben'); }
          else if (alf.obxecto === 'coche' && dist(alf, PT.alfombra) < 20){ alf.obxecto = null; aviso('Coche na alfombra!', 'ben'); }
        }
        if (o.tipo === 'porta' && S.listos) rematar(true);
      }
    }
    alf.pt += dt; if (movendo){ if (alf.pt > .14){ alf.pt = 0; alf.paso = alf.paso === 1 ? 2 : 1; } } else alf.paso = 0;
    for (const k of alf.brazos){ k.x = alf.x; k.y = alf.y; }

    /* Leo */
    if (leo.prog < 100){
      if (leo.est === 'mesa'){
        leo.prog += 100 / N.come * dt; leo.t -= dt;
        if (leo.prog >= 100){ leo.prog = 100; leo.est = 'vai'; leo.dest = 'porta'; leo.tx = PT.porta.x - 18; leo.ty = 104; aviso('Leo xa almorzou!', 'ben'); }
        else if (leo.t <= 0){
          const r = Math.random();
          if (r < .4){ leo.est = 'vai'; leo.dest = 'alfombra'; leo.tx = PT.alfombra.x; leo.ty = PT.alfombra.y; aviso('Leo foise xogar cos coches!', 'mal'); }
          else if (r < .7){ leo.est = 'vai'; leo.dest = 'estante'; leo.tx = PT.leoLe.x; leo.ty = PT.leoLe.y; aviso('Leo foi ler un conto ao chan!', 'mal'); }
          else { leo.est = 'vai'; leo.dest = 'sofa'; leo.tx = PT.sofa.x + 6; leo.ty = PT.sofa.y; aviso('Leo vai saltar no sofá!', 'mal'); }
        }
      } else if (leo.est === 'vai'){
        if (mover(leo, leo.tx, leo.ty, N.leoV, dt)){
          if (leo.dest === 'sofa'){ leo.est = 'salta'; leo.x = PT.sofa.x + 6; leo.y = PT.sofa.y; }
          else if (leo.dest === 'iris') { leo.est = 'xogo'; }
          else { leo.est = 'xogo'; leo.xogoT = N.ruido; }
        }
      } else if (leo.est === 'xogo'){
        leo.xogoT -= dt;
        if (leo.xogoT <= 0 && leo.dest !== 'iris'){ leo.est = 'vai'; leo.dest = 'iris'; leo.tx = PT.iris.x; leo.ty = PT.iris.y; }
        if (dist(leo, PT.iris) < 6){ S.cocheT -= dt; if (S.cocheT <= 0){ S.cocheT = 2.2; S.ruido++; S.ruidoT = 1.3; aviso('Iris: Shhh!! Estou cos da Xunta!', 'mal'); } }
      }
    } else if (leo.est === 'vai') { if (mover(leo, leo.tx, leo.ty, 40, dt)) leo.est = 'agarda'; }
    if (S.ruidoT > 0) S.ruidoT -= dt;

    /* Atenea */
    if (ate.prog < 100){
      if (ate.est === 'camb'){
        const preto = dist(alf, PT.cambAlf) < 30;
        if (preto){ ate.prog += 100 / N.veste * dt; ate.lonxe = 0; ate.t -= dt * N.inquieta; } else { ate.lonxe += dt; ate.t -= dt; }
        if (ate.prog >= 100){ ate.prog = 100; ate.est = 'vai'; ate.tx = PT.porta.x + 18; ate.ty = 104; aviso('Atenea xa está vestida!', 'ben'); }
        else if (ate.lonxe > 1.6 || ate.t <= 0){ ate.sitio = null; ateSeguinte(); aviso('Atenea baixou do cambiador!', 'mal'); }
      } else if (ate.est === 'gatea'){
        ate.fr = (S.t * 5 | 0) % 2;
        if (!S.arbCaida && Math.abs(ate.x - PT.arbore.x) < 18 && Math.abs(ate.y - PT.arbore.y) < 14){ S.arbCaida = true; S.incidencias++; ate.risaT = 1.8; aviso('Cataplum! Atenea tirou a árbore… e dálle a risa!', 'mal'); }
        if (ate.risaT > 0) ate.risaT -= dt;
        else if (mover(ate, ate.tx, ate.ty, N.ateV, dt)){
          if (ate.sitio === 'sofa'){ ate.x = PT.sofa.x; ate.y = PT.sofa.y; }
          if (ate.sitio === 'estante'){ ate.x = PT.estante.x; ate.est = 'gabea'; ate.gab = 0; aviso('Atenea está gabeando polo estante!', 'mal'); }
          if (ate.sitio === 'alfombra' && !S.coche && !ate.coche && alf.obxecto !== 'coche'){ ate.coche = true; aviso('Atenea colleu un coche de Leo!', 'mal'); }
          else if (ate.coche && ate.sitio !== 'alfombra') soltaCoche();
          if (ate.sitio === 'iris'){ S.irisT = 2; S.irisDi = 'Alfonso! A miniña!'; aviso('Iris: Alfonso! A miniña!', 'mal'); }
          if (ate.est !== 'gabea'){ ate.est = 'queda'; ate.quedaT = rnd(...N.queda); }
        }
      } else if (ate.est === 'gabea'){
        ate.gab += dt / 1.3; ate.y = PT.estanteChan.y + (PT.estante.y - PT.estanteChan.y) * Math.min(1, ate.gab);
        if (ate.gab >= 1){
          ate.est = 'queda'; ate.quedaT = rnd(...N.queda) + .8; ate.y = PT.estante.y;
          if (!S.libros.length && !alf.obxecto && !S.librosFora){ S.libros = [0, 1, 2].map(i => ({x: 200 + i * 18 + rnd(-3, 3), y: 100 + rnd(0, 8), cor: ['#e8303a', '#2f6ae8', '#5cc28a'][i], d: .2 + i * .35, f: 0})); S.incidencias++; aviso('Atenea chegou arriba e tira os libros!', 'mal'); }
        }
      } else if (ate.est === 'queda'){
        ate.quedaT -= dt; if (ate.quedaT <= 0){ if (ate.sitio === 'sofa') { ate.x = PT.sofaChan.x; ate.y = PT.sofaChan.y; } if (ate.sitio === 'estante'){ ate.x = PT.estanteChan.x; ate.y = PT.estanteChan.y; } ateSeguinte(); }
      }
    } else if (ate.est === 'vai'){ ate.fr = (S.t * 5 | 0) % 2; if (mover(ate, ate.tx, ate.ty, 30, dt)) ate.est = 'agarda'; }
    if (S.irisT > 0) S.irisT -= dt;
    for (const b of S.libros) if (b.f != null && b.f < 1){ if (b.d > 0) b.d -= dt; else b.f = Math.min(1, b.f + dt / .45); }
    /* se Alfonso se achega a Iris, ela bótao */
    const pretoIris = Math.hypot(alf.x - 60, alf.y - 340) < 38;
    if (pretoIris && !S.alfIris){ S.alfIris = true; S.irisT = 2.4; S.irisDi = 'E ti, que fas aquí?! Espabila que son horas!'; aviso('Iris: «E ti, que fas aquí?! Espabila que son horas!»', 'mal', 2.4); }
    if (!pretoIris && Math.hypot(alf.x - 60, alf.y - 340) > 60) S.alfIris = false;

    /* petan na porta */
    const tocs = VISITAS;
    VISITAS.forEach(v => { if (!v.visto && S.min >= v.m - 1.6){ v.visto = true; aviso(`Pola ventá vese a ${v.quen} na rúa, camiño do portal…`, '', 2.2); } });
    tocs.forEach((k, i) => { if (!S.toc[i] && S.min >= k.m){ S.toc[i] = true; S.tocT = 4.8; S.tocQuen = k.quen; S.tocId = k.id; S.tocDi = k.di; aviso(`TOC, TOC! ${k.quen}: «${k.di.replace('|', ' ')}»`, '', 4.4); } });
    if (S.tocT > 0) S.tocT -= dt;

    /* listos para saír */
    const ok = leo.prog >= 100 && ate.prog >= 100 && !tarefasCasa() && !alf.obxecto;
    if (ok && !S.listos){ S.listos = true; aviso('Todo listo! Toca a porta para saír.', 'ben'); }
    if (!ok) S.listos = false;
    if (leo.prog >= 100 && ate.prog >= 100 && tarefasCasa() && avisoT <= 0) aviso('Nenos listos! Recolle a casa antes de saír.');

    if (avisoT > 0){ avisoT -= dt; if (avisoT <= 0) $h('h-aviso').className = 'aviso'; }
    const hm = Math.floor(S.min);
    $h('h-hora').textContent = hm >= FIN ? hora(FIN) : hora(hm);
    $h('h-hora').className = hm >= FIN - 5 ? 'pasado' : hm >= FIN - 10 ? 'xusto' : '';
    $h('b-leo').style.width = Math.min(100, leo.prog) + '%';
    $h('b-ate').style.width = Math.min(100, ate.prog) + '%';
    if (S.min >= FIN) rematar(false);
  }
  function rematar(ok){
    if (S.fin) return; S.fin = true;
    setTimeout(() => {
      limpar();
      if (!ok){ api.fin({ok: false, titulo: 'Son as 8:30 e aínda non saíron de casa!', detalle: [`Almorzo de Leo: ${Math.round(leo.prog)}%`, `Atenea vestida: ${Math.round(ate.prog)}%`]}); return; }
      const sobra = Math.max(0, FIN - S.min);
      const puntos = Math.max(100, Math.round(450 + sobra * 40 - S.ruido * 60 - S.incidencias * 30));
      api.fin({ok: true, puntos, titulo: `Saíron da casa ás ${hora(S.min)}`,
        detalle: [`Minutos de marxe: ${Math.floor(sobra)}`, `Molestias a Iris: ${S.ruido}`, `Trasnadas de Atenea: ${S.incidencias}`]});
    }, 900);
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
    run = false; cancelAnimationFrame(raf);
    cv.removeEventListener('pointerdown', toque);
    document.removeEventListener('visibilitychange', vis);
    roP.disconnect(); removeEventListener('resize', encaixar);
  }
  aviso('Leo está cos coches e Atenea gateando! A traballar!');
  raf = requestAnimationFrame(loop);
  return {stop: limpar};
};
NP.xogos[2].axuda = 'Alfonso adoita marchar cedo a traballar e os peques lévaos o bisavó, pero hoxe tócalle a el. Hai que saír ás <b>8:30</b>. A casa vese en perspectiva e a cámara segue a Alfonso; se un neno queda fóra da vista, aparece a súa cara no bordo. Toca onde queres que vaia Alfonso. Toca un neno para collelo (podes levar os dous no colo á vez) e toca o seu sitio para deixalo: <b>Leo almorza na mesa</b> el só, pero <b>Atenea só se viste no cambiador se Alfonso está ao seu carón</b>. Atenea gatea por toda a casa: tira a árbore, sobe ao estante e caen libros, e lévalle os coches a Leo. Toca o que estea tirado para recollelo. Leo escapa aos coches ou a saltar no sofá. Cando estea todo listo, toca a porta.';
}

NP.xogos[2].niveis = {facil: 'Empezas ás 8:00, os nenos están máis tranquilos e Alfonso anda máis lixeiro', normal: 'Empezas ás 8:04: Leo escápase e Atenea anda inquieta a miúdo', dificil: 'Empezas ás 8:08, os nenos non paran quietos, Leo molesta antes a Iris e Alfonso vai máis canso'};

/* Fase 6 — Sofía: facer a maleta.
   O cuarto de Sofía (en isométrico, a partir das fotos): a roupa cobra vida e foxe, os peluches agóchanse e os libros voan.
   Hai que meter na maleta a roupa da lista, un peluche e un libro (e, se queres, unha cousa máis: caben tres) antes de que Isidro entre a buscala.
   O que sobra (outro peluche, outro libro) vai ao seu sitio: os peluches ao cesto e os libros ao andel. */
{
const NIV6 = {
  facil:  {tempo: 120, roupa: ['pixama', 'camiseta', 'calcetins'], libros: 4, abre: 0, vRoupa: 56, foxe: 46, esquiva: 2.2, asoma: 2.2},
  normal: {tempo: 100, roupa: ['pixama', 'camiseta', 'calcetins', 'pantalon', 'braguinhas'], libros: 5, abre: 22, vRoupa: 66, foxe: 54, esquiva: 1.5, asoma: 1.7},
  dificil:{tempo: 90, roupa: ['pixama', 'camiseta', 'calcetins', 'pantalon', 'braguinhas', 'xersei', 'cepillo'], libros: 6, abre: 15, vRoupa: 72, foxe: 60, esquiva: 1.1, asoma: 1.4},
};
const ROUPA = {pixama: 'o pixama', camiseta: 'a camiseta da S', calcetins: 'os calcetíns', pantalon: 'o pantalón', braguinhas: 'as bragas', xersei: 'o xersei', cepillo: 'o cepillo de dentes'};
/* os seus libros favoritos (só a cor da tapa e o título) */
const LIBROS = [
  {t: 'Matilda', c: '#f2a83a', l: '#f8d070'}, {t: 'Pippi Mediaslongas', c: '#ffc61a', l: '#e8602a'}, {t: '¡Yotsuba!', c: '#f4f4ee', l: '#3aa04a'},
  {t: 'A avoa gánster', c: '#d8282a', l: '#f2c14e'}, {t: 'Ho, Ho, Goa', c: '#9ae8c0', l: '#c8202a'}, {t: 'Pepín y Olivia', c: '#3a8a4a', l: '#f2e08a'},
  {t: 'Atelier of Witch Hat', c: '#1e4a4a', l: '#d8b44a'}, {t: 'Penélope Strudel', c: '#c8d84a', l: '#e8802a'}, {t: 'Ranma ½', c: '#e0302a', l: '#ffd23a'},
  {t: 'La abuela gánster ataca de nuevo', c: '#5ab83a', l: '#ffffff'}, {t: 'Doraemon', c: '#f8f8f8', l: '#e0302a'},
];
/* os seus peluches favoritos (versións propias: os de marca non se poden copiar) */
const PELUCHES = [
  {k: 'bebe', n: 'Sebastián', nome: true}, {k: 'oso', n: 'Yaki', nome: true}, {k: 'ovella', n: 'Molly', nome: true},
  {k: 'monstroRosa', n: 'o monstriño rosa'}, {k: 'monstroMarron', n: 'o monstriño marrón'}, {k: 'dragon', n: 'o dragonciño'},
];
const ISA_DI = ['Sofía, que nos imos!', 'Estás xa, Sofía?', 'Colliches o pixama?', 'Que nos agarda a tía Áurea!', 'Sofíaaaa!'];
const ISI_DI = ['Sofía, cinco minutos!', 'Non te esquezas do cepillo!', 'Imos tarde, eh!', 'Vou contando: dez, nove, oito…', 'Sofía, rapidiño!'];

NP.xogos[6] = function(cont, api){
  const N = NIV6[api.nivel] || NIV6.normal;
  const RX = 240, RY = 200, PA = 80;   // cuarto: ancho (x), fondo (y) e alto das paredes
  let VW = 300, H = 440, K = .64;
  cont.innerHTML = `
    <div class="hud hud3 hud6">
      <div><small>Tempo</small><b id="h-tempo">—</b></div>
      <div class="obx" id="h-lista" aria-label="O que vai na maleta"></div>
    </div>
    <div class="faixa2 f2iso"><div class="aviso" id="h-aviso" aria-live="polite"></div></div>
    <div class="pantalla"><div class="lenzo"><canvas width="${VW * 2}" height="${H * 2}" style="aspect-ratio:${VW}/${H}" aria-label="O cuarto de Sofía. Toca o chan para camiñar e toca as cousas para collelas"></canvas><div class="falas6"></div></div></div>`;
  const cv = cont.querySelector('canvas'), g = cv.getContext('2d'), lenzo = cont.querySelector('.lenzo'), pant = cont.querySelector('.pantalla'), falas = cont.querySelector('.falas6');
  const $h = id => cont.querySelector('#' + id);
  const mk = NPR.mk, SP = {}, spr = (k, f) => SP[k] || (SP[k] = f());
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  let CX = 0, CY = 0;
  const SX = (x, y) => (x - y) * K + CX, SY = (x, y, z = 0) => (x + y) * K / 2 + CY - z * K;
  const aChan = (sx, sy) => { const a = (sx - CX) / K, b = 2 * (sy - CY) / K; return {x: (a + b) / 2, y: (b - a) / 2}; };
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const pol = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  const pantalla = () => g.setTransform(2, 0, 0, 2, 0, 0);
  const planoChan = () => g.setTransform(2 * K, K, -2 * K, K, 2 * CX, 2 * CY);
  const planoFondo = (v = 0) => g.setTransform(2 * K, K, 0, 2 * K, 2 * (CX - v * K), 2 * (CY + v * K / 2 - PA * K));
  const planoEsq = (u = 0) => g.setTransform(-2 * K, K, 0, 2 * K, 2 * (CX + u * K), 2 * (CY + u * K / 2 - PA * K));
  function caixa(x0, y0, x1, y1, z0, h, top, esq, der){
    const Q = (a, b, z) => [SX(a, b), SY(a, b, z)];
    pol([Q(x0, y1, z0), Q(x1, y1, z0), Q(x1, y1, z0 + h), Q(x0, y1, z0 + h)], esq);
    pol([Q(x1, y0, z0), Q(x1, y1, z0), Q(x1, y1, z0 + h), Q(x1, y0, z0 + h)], der);
    pol([Q(x0, y0, z0 + h), Q(x1, y0, z0 + h), Q(x1, y1, z0 + h), Q(x0, y1, z0 + h)], top);
  }
  const C3 = c => [NPR.cla(c, .25), c, NPR.esc(c, .2)];
  const pintaPx = (img, sx, sy, k = 1) => { const w = img.width * K * k, h = img.height * K * k; g.drawImage(img, Math.round(sx - w / 2), Math.round(sy - h), Math.round(w), Math.round(h)); };

  /* ================= sprites das cousas (24×24, con sombreado e contorno) ================= */
  const ollos = (R, x, y, piscar, medo) => {
    if (medo){ for (const ox of [0, 6]){ R(x + ox - 1, y - 1, 4, 4, '#ffffff'); R(x + ox, y, 2, 2, '#2a1a12'); } return; }
    if (piscar){ R(x, y + 1, 3, 1, '#2a1a12'); R(x + 6, y + 1, 3, 1, '#2a1a12'); return; }
    for (const ox of [0, 6]){ R(x + ox, y, 3, 3, '#ffffff'); R(x + ox + 1, y + 1, 2, 2, '#2a1a12'); R(x + ox + 1, y + 1, 1, 1, '#ffffff'); } };
  const boca = (R, x, y, medo, c = '#8a2a2a') => { if (medo){ R(x, y, 3, 3, c); R(x + 1, y + 1, 1, 1, '#ff8a8a'); } else { R(x, y, 1, 1, c); R(x + 1, y + 1, 2, 1, c); R(x + 3, y, 1, 1, c); } };
  /* sombreado: lado da luz e lado da sombra dun rectángulo */
  const vol = (R, x, y, w, h, c) => { R(x, y, w, h, c); R(x, y, w, 1, NPR.cla(c, .22)); R(x, y, 1, h, NPR.cla(c, .12)); R(x + w - 1, y + 1, 1, h - 1, NPR.esc(c, .18)); R(x + 1, y + h - 1, w - 1, 1, NPR.esc(c, .22)); };
  const ROUPA_S = {
    pixama: (R, p) => { const c = '#c8a8f0'; vol(R, 4, 3, 16, 9, c); vol(R, 0, 4, 5, 7, c); vol(R, 19, 4, 5, 7, c); R(9, 3, 6, 2, '#a888d8'); R(11, 5, 2, 7, '#b898e0'); R(12, 6, 1, 1, '#ffffff'); R(12, 9, 1, 1, '#ffffff');
      vol(R, 5, 12, 6, 10, '#b898e0'); vol(R, 13, 12, 6, 10, '#b898e0'); R(5, 12, 14, 2, '#a888d8'); for (const [x, y] of [[6, 5], [16, 8], [7, 15], [15, 18], [18, 5], [8, 20]]){ R(x, y, 1, 1, '#fff6a0'); R(x - 1, y, 3, 0, '#fff6a0'); }
      ollos(R, 6, 6, p); },
    camiseta: (R, p) => { const c = '#c8a8f0'; vol(R, 4, 4, 16, 17, c); vol(R, 0, 4, 5, 7, c); vol(R, 19, 4, 5, 7, c); R(8, 3, 8, 2, '#a888d8'); R(9, 4, 6, 1, NPR.esc(c, .3));
      const S_ = [[10, 11, 4, 1], [9, 12, 1, 1], [10, 13, 4, 1], [14, 14, 1, 1], [9, 15, 5, 1]]; for (const [x, y, w, h] of S_) R(x, y, w, h, '#ffffff'); R(5, 18, 14, 1, NPR.esc(c, .12)); ollos(R, 7, 6, p); },
    calcetins: (R, p) => { for (const x of [3, 13]){ vol(R, x, 2, 7, 14, '#f4f4f0'); vol(R, x, 15, 10, 6, '#f4f4f0'); R(x, 4, 7, 2, '#e0457a'); R(x, 8, 7, 2, '#5fb8ff'); R(x + 6, 17, 4, 4, '#c8c8c0'); R(x, 2, 7, 1, '#dcdcd4'); } ollos(R, 5, 11, p); boca(R, 9, 17); },
    pantalon: (R, p) => { const c = '#2e2a36'; vol(R, 4, 1, 16, 7, c); vol(R, 4, 7, 7, 16, c); vol(R, 13, 7, 7, 16, c); R(4, 1, 16, 2, '#4a4654'); for (const x of [6, 11, 17]) R(x, 1, 1, 2, '#6a6674'); R(12, 3, 1, 5, '#4a4654'); R(6, 4, 3, 1, '#4a4654'); R(15, 4, 3, 1, '#4a4654'); R(7, 22, 4, 1, '#4a4654'); R(13, 22, 4, 1, '#4a4654'); ollos(R, 7, 3, p); },
    braguinhas: (R, p) => { const c = '#ff9ac8'; vol(R, 2, 6, 20, 6, c); vol(R, 5, 12, 14, 4, c); vol(R, 9, 16, 6, 3, c); for (let x = 2; x < 22; x += 2) R(x, 5, 1, 1, '#ffffff'); R(11, 7, 2, 2, '#e0305a'); R(10, 6, 1, 1, '#e0305a'); R(13, 6, 1, 1, '#e0305a'); ollos(R, 7, 8, p); },
    xersei: (R, p) => { const c = '#3aa07a'; vol(R, 4, 4, 16, 16, c); vol(R, 0, 5, 5, 13, c); vol(R, 19, 5, 5, 13, c); R(8, 3, 8, 2, '#2a8a6a'); for (let y = 8; y < 19; y += 3) for (let x = 5; x < 19; x += 2) R(x + (y % 2), y, 1, 1, '#5ac89a'); R(0, 16, 5, 2, '#2a8a6a'); R(19, 16, 5, 2, '#2a8a6a'); R(4, 18, 16, 2, '#2a8a6a'); ollos(R, 7, 6, p); },
    cepillo: (R, p) => { vol(R, 10, 7, 4, 16, '#5fb8ff'); R(10, 14, 4, 4, '#2a70d0'); vol(R, 9, 1, 6, 6, '#f8f8f8'); for (let x = 9; x < 15; x++) R(x, 1, 1, 2, x % 2 ? '#7ae0ff' : '#ffffff'); R(10, -1, 5, 2, '#e8f4ff'); R(14, -2, 3, 2, '#7ae08a'); ollos(R, 6, 9, p); },
  };
  const roupaS = (k, f) => spr('r' + k + f, () => mk(24, 24, R => ROUPA_S[k](R, f === 2)));
  const PEL_S = {
    bebe: (R, m) => { const sk = '#f8d0b0'; vol(R, 6, 0, 12, 11, sk); R(8, 1, 4, 2, '#fff0e0'); R(5, 4, 2, 3, sk); R(17, 4, 2, 3, sk);
      if (m){ ollos(R, 8, 4, false, true); boca(R, 11, 8, true); } else { R(8, 4, 2, 2, '#3a5aa0'); R(14, 4, 2, 2, '#3a5aa0'); R(8, 4, 1, 1, '#ffffff'); R(14, 4, 1, 1, '#ffffff'); R(11, 8, 3, 1, '#e07a7a'); }
      for (const [x, y] of [[7, 7], [9, 7], [15, 7], [17, 7]]) R(x, y, 1, 1, '#c8805a');
      vol(R, 5, 11, 14, 7, '#f4f0e8'); R(7, 12, 3, 3, '#5ab84a'); R(12, 13, 4, 2, '#ffd23a'); R(9, 15, 3, 2, '#3a8a4a'); R(14, 16, 2, 1, '#3a3a42'); R(12, 11, 1, 7, '#c8c4bc'); R(12, 13, 1, 1, '#ffffff'); R(12, 16, 1, 1, '#ffffff'); R(6, 11, 12, 1, '#2a2a32'); R(6, 14, 6, 1, '#2a2a32'); R(14, 15, 4, 1, '#2a2a32'); R(15, 12, 2, 2, '#ffffff'); R(16, 14, 1, 1, '#ffffff');
      R(2, 12, 3, 5, sk); R(19, 12, 3, 5, sk); if (m){ R(2, 8, 3, 4, sk); R(19, 8, 3, 4, sk); }
      vol(R, 6, 18, 5, 5, '#3a5a8a'); vol(R, 13, 18, 5, 5, '#3a5a8a'); R(6, 19, 5, 1, '#5a7aaa'); R(6, 23, 4, 1, sk); R(14, 23, 4, 1, sk); },
    oso: (R, m) => { const c = '#b8783a', d = '#9a5e2a', l = '#d8a870'; vol(R, 3, 0, 6, 6, d); vol(R, 15, 0, 6, 6, d); R(5, 2, 2, 2, l); R(17, 2, 2, 2, l);
      vol(R, 4, 2, 16, 11, c); for (let i = 0; i < 18; i++) R(4 + (i * 7) % 16, 3 + (i * 5) % 10, 1, 1, i % 2 ? '#c88a4a' : d);
      vol(R, 9, 7, 6, 5, l); R(11, 7, 3, 2, '#3a2418'); if (m){ ollos(R, 7, 4, false, true); boca(R, 11, 10, true, '#3a2418'); } else { R(7, 5, 2, 2, '#2a1a12'); R(15, 5, 2, 2, '#2a1a12'); R(11, 10, 1, 1, '#3a2418'); R(12, 11, 1, 1, '#3a2418'); }
      vol(R, 4, 13, 16, 8, c); vol(R, 8, 14, 8, 6, l); vol(R, 0, m ? 9 : 13, 4, 7, d); vol(R, 20, m ? 9 : 13, 4, 7, d); vol(R, 4, 20, 6, 4, d); vol(R, 14, 20, 6, 4, d); R(5, 22, 4, 1, l); R(15, 22, 4, 1, l); },
    ovella: (R, m) => { const c = '#f4ead0', d = '#e0d4b0'; for (let i = 0; i < 9; i++) vol(R, 3 + (i % 3) * 6, 1 + (i / 3 | 0) * 3, 6, 5, c); vol(R, 6, 4, 12, 9, '#f8f0dc'); vol(R, 1, 5, 5, 4, d); vol(R, 18, 5, 5, 4, d); R(2, 6, 3, 2, '#f0b8b8'); R(19, 6, 3, 2, '#f0b8b8');
      if (m){ ollos(R, 8, 6, false, true); boca(R, 11, 10, true, '#c86a6a'); } else { R(8, 7, 2, 2, '#2a1a12'); R(14, 7, 2, 2, '#2a1a12'); R(8, 7, 1, 1, '#ffffff'); R(14, 7, 1, 1, '#ffffff'); R(11, 10, 2, 1, '#e8a0a0'); }
      for (let i = 0; i < 8; i++) vol(R, 3 + (i % 4) * 5, 13 + (i / 4 | 0) * 4, 5, 5, c); vol(R, 4, 20, 4, 4, d); vol(R, 16, 20, 4, 4, d); if (m){ vol(R, 0, 11, 3, 5, d); vol(R, 21, 11, 3, 5, d); } },
    monstroRosa: (R, m) => { const c = '#f8d8e8', d = '#e8b8d0'; vol(R, 5, 0, 3, 7, c); vol(R, 16, 0, 3, 7, c); R(6, 1, 1, 5, '#ffb0d0'); R(17, 1, 1, 5, '#ffb0d0');
      vol(R, 3, 5, 18, 18, c); for (let i = 0; i < 20; i++) R(3 + (i * 7) % 18, 6 + (i * 11) % 16, 1, 1, i % 2 ? '#ffffff' : d);
      vol(R, 6, 8, 12, 9, '#f8d0b0'); if (m){ ollos(R, 8, 10, false, true); boca(R, 11, 14, true); } else { R(7, 10, 4, 4, '#e0457a'); R(13, 10, 4, 4, '#e0457a'); R(8, 11, 1, 1, '#ffffff'); R(14, 11, 1, 1, '#ffffff'); R(9, 15, 6, 1, '#ffffff'); R(10, 15, 1, 1, '#c8a0a0'); R(13, 15, 1, 1, '#c8a0a0'); }
      R(6, 13, 2, 1, '#ffa0b8'); R(16, 13, 2, 1, '#ffa0b8'); vol(R, 0, m ? 8 : 13, 3, 6, c); vol(R, 21, m ? 8 : 13, 3, 6, c); },
    monstroMarron: (R, m) => { const c = '#8a5a3a', d = '#6a4228'; vol(R, 5, 0, 3, 7, c); vol(R, 16, 0, 3, 7, c); R(6, 1, 1, 5, '#e8d8d0'); R(17, 1, 1, 5, '#e8d8d0');
      vol(R, 3, 5, 18, 18, c); for (let i = 0; i < 20; i++) R(3 + (i * 7) % 18, 6 + (i * 11) % 16, 1, 1, i % 2 ? '#a8784a' : d);
      vol(R, 6, 8, 12, 9, '#f8d0b0'); if (m){ ollos(R, 8, 10, false, true); boca(R, 11, 14, true); } else { R(7, 10, 4, 4, '#a8282a'); R(13, 10, 4, 4, '#a8282a'); R(8, 11, 1, 1, '#ffffff'); R(14, 11, 1, 1, '#ffffff'); for (let x = 8; x < 16; x += 2) R(x, 15, 1, 1, '#ffffff'); R(8, 14, 8, 1, '#8a2a2a'); }
      R(6, 13, 2, 1, '#e88a8a'); R(16, 13, 2, 1, '#e88a8a'); vol(R, 0, m ? 8 : 13, 3, 6, c); vol(R, 21, m ? 8 : 13, 3, 6, c); },
    dragon: (R, m) => { const c = '#e0302a'; vol(R, 5, 3, 14, 10, c); vol(R, 6, 0, 3, 4, '#ffd23a'); vol(R, 15, 0, 3, 4, '#ffd23a'); R(9, 9, 6, 3, '#f86a5a');
      if (m){ ollos(R, 8, 5, false, true); boca(R, 11, 10, true, '#6a1a1a'); } else { R(7, 5, 4, 3, '#ffffff'); R(13, 5, 4, 3, '#ffffff'); R(9, 6, 2, 2, '#2a1a12'); R(15, 6, 2, 2, '#2a1a12'); R(10, 10, 1, 1, '#6a1a1a'); R(13, 10, 1, 1, '#6a1a1a'); }
      vol(R, 4, 13, 16, 8, '#2a70d0'); vol(R, 8, 14, 8, 6, '#7ab8ff'); for (let y = 15; y < 20; y += 2) R(9, y, 6, 1, '#5a98e8'); vol(R, 0, m ? 9 : 13, 5, 6, c); vol(R, 19, m ? 9 : 13, 5, 6, c); vol(R, 5, 20, 5, 4, c); vol(R, 14, 20, 5, 4, c); vol(R, 19, 18, 5, 3, c); R(22, 17, 2, 2, '#ffd23a'); },
  };
  const pelS = (k, m) => spr('p' + k + (m ? 'm' : ''), () => mk(24, 24, R => PEL_S[k](R, !!m)));
  const libroS = (L, ab) => spr('l' + L.t + ab, () => mk(20, 14, R => {
    if (ab){ R(0, 3, 9, 9, L.c); R(11, 3, 9, 9, L.c); R(2, 5, 6, 5, '#fff8e8'); R(12, 5, 6, 5, '#fff8e8'); R(9, 4, 2, 8, NPR.esc(L.c, .3)); for (let y = 6; y < 10; y += 2){ R(3, y, 4, 1, '#b8b0a0'); R(13, y, 4, 1, '#b8b0a0'); } }
    else { R(3, 1, 14, 12, L.c); R(3, 1, 2, 12, NPR.esc(L.c, .3)); R(7, 4, 8, 2, L.l); R(7, 8, 6, 1, L.l); R(16, 2, 1, 10, '#fff8e8'); }
  }));
  const maletaS = ab => spr('mal' + ab, () => mk(30, 26, R => {
    if (ab){ R(1, 0, 28, 10, '#9a7ad8'); R(2, 1, 26, 8, '#b898f0'); }
    R(0, 10, 30, 14, '#8a6ac8'); R(1, 11, 28, 12, '#a888e8'); R(0, 10, 30, 2, '#6a4aa8'); R(12, ab ? 10 : 6, 6, 3, '#4a3a6a'); R(3, 23, 4, 3, '#2a2a30'); R(23, 23, 4, 3, '#2a2a30');
    if (ab){ R(3, 12, 24, 4, '#5a4a7a'); } else { R(14, 15, 2, 3, '#f2c14e'); }
  }));

  /* ================= estado ================= */
  const MALETA = {x: 118, y: 112};
  const S = {parts: [], voosM: [], t: 0, fin: false, pts: 0, leva: null, alvo: null, patadaT: 0, enMaleta: [], extras: [], peluche: null, libro: null, ordenados: 0, abreT: N.abre || 0, abertaT: 0, chamada: 0, pechar: false, sinal: 0};
  const sofia = {x: 60, y: 140, dir: 1, paso: 0, andaT: 0};
  /* zonas que non se poden pisar (os mobles) */
  const MOBLES = [
    {x0: 0, y0: 8, x1: 24, y1: 112, k: 'armario'}, {x0: 84, y0: 0, x1: 106, y1: 14, k: 'andelVermello'}, {x0: 110, y0: 0, x1: 156, y1: 16, k: 'andel'},
    {x0: 160, y0: 0, x1: 182, y1: 16, k: 'mesinha'}, {x0: 186, y0: 2, x1: 240, y1: 124, k: 'cama'}, {x0: 190, y0: 160, x1: 238, y1: 188, k: 'baul'},
    {x0: 72, y0: 178, x1: 132, y1: 198, k: 'banco'}, {x0: 142, y0: 176, x1: 166, y1: 198, k: 'cesto'}, {x0: 5, y0: 151, x1: 39, y1: 185, k: 'butaca'},
  ];
  const dentroMoble = (x, y, m = 5) => MOBLES.find(o => x > o.x0 - m && x < o.x1 + m && y > o.y0 - m && y < o.y1 + m);
  const libre = (x, y, m = 5) => x > 6 && x < RX - 6 && y > 18 && y < RY - 4 && !dentroMoble(x, y, m);
  function ponLibre(x, y){ for (let r = 0; r < 120; r += 6) for (let a = 0; a < 6.28; a += .5){ const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (libre(px, py, 7)) return [px, py]; } return [80, 120]; }
  /* a roupa: anda pola habitación e foxe de Sofía */
  const roupa = N.roupa.map((k, i) => { const [x, y] = ponLibre(i === 0 ? 40 : 40 + rnd(i * 3) * 150, i === 0 ? 146 : 30 + rnd(i * 7) * 140); return {k, x, y, z: 0, tx: x, ty: y, estado: 'solta', t: rnd(i) * 3, salto: 0}; });
  /* os peluches: agóchanse en sitios e asoman de cando en vez */
  const ESCONDE = [{k: 'cama', x: 192, y: 70, z: 0}, {k: 'armario', x: 28, y: 60, z: 0}, {k: 'butaca', x: 40, y: 168, z: 0}, {k: 'cesto', x: 154, y: 186, z: 24}, {k: 'andelVermello', x: 95, y: 18, z: 30}, {k: 'baul', x: 214, y: 158, z: 22}, {k: 'cama2', x: 192, y: 112, z: 0}];
  const peluches = PELUCHES.map((p, i) => ({...p, sitio: i % ESCONDE.length, estado: 'agochado', t: 1.5 + i * 1.7 + rnd(i) * 2, x: 0, y: 0, z: 0, gardado: false}));
  peluches.forEach(p => { const e = ESCONDE[p.sitio]; p.x = e.x; p.y = e.y; p.z = e.z; });
  /* os libros: voan en círculos */
  const libros = [];
  for (let i = 0; i < N.libros; i++){ const L = LIBROS[(i * 4 + 1) % LIBROS.length]; libros.push({L, cx: 50 + rnd(i * 5) * 120, cy: 40 + rnd(i * 9) * 100, r: 22 + rnd(i * 2) * 26, a: rnd(i * 11) * 6.28, w: (.7 + rnd(i * 13) * .5) * (i % 2 ? 1 : -1), z: 34, estado: 'voa', x: 0, y: 0}); }
  if (window.__debug) window.__f6 = {S, sofia, roupa, peluches, libros, MALETA, tocar: (x, y) => tocarMundo(x, y), scr: (x, y, z = 0) => [SX(x, y), SY(x, y, z)]};

  /* ================= falas (globos de Sofía e da porta) ================= */
  const FALA = {};
  function fala(quen, txt, dur = 2){
    let el = FALA[quen]; if (!el){ el = document.createElement('div'); el.className = 'fala6 ' + quen; falas.appendChild(el); FALA[quen] = el; }
    el.textContent = txt; el.classList.add('on'); el._t = Math.max(dur, 1.1 + txt.length * .05);
  }
  let avisoT = 0;
  function aviso(t, cls = '', dur = 2.2){ const a = $h('h-aviso'); a.textContent = t; a.className = 'aviso on ' + cls; avisoT = dur; }

  /* ================= lista da maleta (HUD) ================= */
  const EXTRAS = 3, mais = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const q = c.getContext('2d'); q.strokeStyle = '#4a2c20'; q.setLineDash([3, 2]); q.lineWidth = 2; q.strokeRect(4, 4, 24, 24); q.font = '900 15px system-ui, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#4a2c20'; q.fillText('+1', 16, 17); return c; })();
  const lista = [...N.roupa.map(k => ({k, tipo: 'roupa', img: roupaS(k, 0)})), {k: 'peluche', tipo: 'peluche', img: pelS('oso')}, {k: 'libro', tipo: 'libro', img: libroS(LIBROS[0], 0)}, {k: 'extra', tipo: 'extra', img: mais}];
  $h('h-lista').innerHTML = lista.map(o => `<img id="l-${o.k}" alt="${o.tipo === 'roupa' ? ROUPA[o.k] : o.tipo === 'peluche' ? 'un peluche' : o.tipo === 'libro' ? 'un libro' : 'unha cousa máis (opcional): outro peluche ou outro libro'}" src="${o.img.toDataURL()}">`).join('');
  const marca = k => { const el = $h('l-' + k); if (el) el.classList.add('si'); };
  const desmarca = k => { const el = $h('l-' + k); if (el) el.classList.remove('si'); };
  const completa = () => N.roupa.every(k => S.enMaleta.includes(k)) && S.peluche && S.libro;

  /* ================= toques ================= */
  function tocarMundo(sx, sy){
    if (S.fin) return;
    /* primeiro as cousas: a máis próxima ao dedo */
    let mel = null, md = 22;
    const proba = (o, x, y, z, tipo) => { const d = Math.hypot(SX(x, y) - sx, SY(x, y, z + 7) - sy); if (d < md){ md = d; mel = {o, tipo}; } };
    for (const r of roupa) if (r.estado === 'solta') proba(r, r.x, r.y, r.z, 'roupa');
    for (const p of peluches) if (p.estado === 'asoma' || p.estado === 'corre' || p.estado === 'chan') proba(p, p.x, p.y, p.z, 'peluche');
    for (const l of libros) if (l.estado === 'voa' || l.estado === 'chan') proba(l, l.x, l.y, l.z, 'libro');
    if (mel){ S.alvo = mel; return; }
    /* a maleta */
    if (Math.hypot(SX(MALETA.x, MALETA.y) - sx, SY(MALETA.x, MALETA.y, 8) - sy) < 24){ S.alvo = {tipo: 'maleta'}; return; }
    /* o andel ou o cesto, se leva algo para gardar */
    const p = aChan(sx, sy), m = dentroMoble(p.x, p.y, 2);
    if (m && (m.k === 'andel' || m.k === 'cesto' || m.k === 'andelVermello')){ S.alvo = {tipo: 'gardar', m}; return; }
    const [x, y] = libre(p.x, p.y) ? [p.x, p.y] : ponLibre(Math.max(8, Math.min(RX - 8, p.x)), Math.max(20, Math.min(RY - 6, p.y)));
    S.alvo = {tipo: 'chan', x, y};
  }
  cv.addEventListener('pointerdown', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); tocarMundo((e.clientX - r.left) / r.width * VW, (e.clientY - r.top) / r.height * H); });
  const teclas = {};
  const kd = e => { if (e.key.startsWith('Arrow')){ e.preventDefault(); teclas[e.key] = e.type === 'keydown'; if (e.type === 'keydown') S.alvo = null; } };
  addEventListener('keydown', kd); addEventListener('keyup', kd);

  /* ================= lóxica ================= */
  const VSOF = 78;
  function camiña(dt, tx, ty, v = VSOF){
    const dx = tx - sofia.x, dy = ty - sofia.y, d = Math.hypot(dx, dy); if (d < 2) return true;
    const p = Math.min(d, v * dt), nx = sofia.x + dx / d * p, ny = sofia.y + dy / d * p;
    if (libre(nx, ny)){ sofia.x = nx; sofia.y = ny; } else if (libre(nx, sofia.y)) sofia.x = nx; else if (libre(sofia.x, ny)) sofia.y = ny;
    else { const [ax, ay] = ponLibre(nx, ny); sofia.x += (ax - sofia.x) * .3; sofia.y += (ay - sofia.y) * .3; }
    sofia.dir = (dx - dy) >= 0 ? 1 : -1; sofia.andaT += dt; return false;
  }
  /* partículas: po ao fuxir, chispas dos libros, estrelas ao collelos */
  const part = (x, y, z, n, cor, v = 30, vida = .6, tipo = 'po') => { for (let i = 0; i < n; i++){ const a = rnd(S.t * 13 + i * 7) * 6.28; S.parts.push({x, y, z, vx: Math.cos(a) * v * (.4 + rnd(i + S.t)), vy: Math.sin(a) * v * (.4 + rnd(i * 3 + S.t)), vz: tipo === 'po' ? 8 : 20 + rnd(i) * 30, t: vida, t0: vida, cor, tipo}); } };
  /* o que se mete na maleta voa nun arco desde as mans de Sofía */
  const voaMaleta = img => S.voosM.push({img, x0: sofia.x, y0: sofia.y, t: 0});
  function deixar(){   // chegou á maleta, ao andel ou ao cesto levando algo
    const o = S.leva; if (!o) return;
    const dM = Math.hypot(sofia.x - MALETA.x, sofia.y - MALETA.y);
    if (dM < 30){
      if (o.tipo === 'roupa'){ voaMaleta(roupaS(o.o.k, 0)); S.enMaleta.push(o.o.k); o.o.estado = 'maleta'; marca(o.o.k); S.pts += 40; fala('sofia', ['Á maleta, ' + ROUPA[o.o.k] + '!', 'E quieta aí!', 'Un menos!'][S.enMaleta.length % 3], 1.4); S.leva = null; }
      else if (o.tipo === 'peluche' || o.tipo === 'libro'){
        /* ademais da roupa caben tres cousas: un peluche e un libro seguro, e aínda queda sitio para unha máis */
        if (S.extras.length >= EXTRAS){ fala('sofia', o.tipo === 'peluche' ? 'Xa non cabe nada máis… este vai ao cesto!' : 'Xa non cabe nada máis… este vai ao andel!', 2); return; }
        const pel = o.tipo === 'peluche'; voaMaleta(pel ? pelS(o.o.k) : libroS(o.o.L, 0)); S.extras.push(o.o); o.o.estado = 'maleta'; S.leva = null;
        if (pel && !S.peluche){ S.peluche = o.o; marca('peluche'); S.pts += 60; fala('sofia', 'Ven comigo, ' + o.o.n.replace(/^(o|a) /, '') + '!', 1.6); }
        else if (!pel && !S.libro){ S.libro = o.o; marca('libro'); S.pts += 60; aviso('Na maleta: «' + o.o.L.t + '»', 'ben', 2); }
        else { marca('extra'); S.pts += 90; fala('sofia', pel ? 'E ti tamén vés, ' + o.o.n.replace(/^(o|a) /, '') + '!' : 'Outro libro, por se acaso!', 1.6); aviso('Aínda cabía unha cousa máis! +90', 'ben', 2); }
        if (S.extras.length === 2 && !S.avisouExtra){ S.avisouExtra = true; setTimeout(() => !S.fin && S.extras.length === 2 && aviso('Aínda queda sitio para un peluche ou un libro máis (se queres)', '', 2.4), 1600); } }
      if (completa() && !S.avisouPechar){ S.avisouPechar = true; aviso('Xa está todo! Toca a maleta para pechala', 'ben', 3); fala('sofia', 'Listo! Agora a pechar a maleta!', 2); }
      return;
    }
    const m = dentroMoble(sofia.x, sofia.y, 16);
    if (m && (m.k === 'andel') && o.tipo === 'libro'){ o.o.estado = 'gardado'; S.leva = null; S.ordenados++; S.pts += 30; fala('sofia', 'Ao seu sitio!', 1.2); return; }
    if (m && (m.k === 'cesto' || m.k === 'andelVermello') && o.tipo === 'peluche'){ o.o.estado = 'gardado'; S.leva = null; S.ordenados++; S.pts += 30; fala('sofia', 'Ti quedas na casa!', 1.4); return; }
  }
  function collerOuPatada(dt){
    const A = S.alvo; if (!A) return;
    if (A.tipo === 'chan'){ if (camiña(dt, A.x, A.y)){ S.alvo = null; deixar(); } return; }
    if (A.tipo === 'maleta'){
      if (camiña(dt, MALETA.x - 22, MALETA.y + 8)){ S.alvo = null;
        if (S.leva) deixar();
        else if (completa()){ pecharMaleta(); }
        else if (S.abertaT > 0){ S.abertaT = 0; fala('sofia', 'Pechada! E quieta!', 1.2); }
        else { const falta = N.roupa.filter(k => !S.enMaleta.includes(k)).map(k => ROUPA[k]); if (!S.peluche) falta.push('un peluche'); if (!S.libro) falta.push('un libro'); aviso('Aínda falta: ' + falta.slice(0, 3).join(', ') + (falta.length > 3 ? '…' : ''), '', 2.4); } }
      return; }
    if (A.tipo === 'gardar'){ const m = A.m; const tx = Math.max(m.x0 - 8, Math.min(m.x1 + 8, sofia.x)), ty = m.y1 + 10; if (camiña(dt, tx, Math.min(RY - 8, ty))){ S.alvo = null; if (S.leva) deixar(); } return; }
    const o = A.o;
    if (S.leva && A.tipo !== 'libro'){ fala('sofia', 'Teño as mans ocupadas!', 1.2); S.alvo = null; return; }
    if (A.tipo === 'roupa'){ if (o.estado !== 'solta'){ S.alvo = null; return; } camiña(dt, o.x, o.y); if (Math.hypot(o.x - sofia.x, o.y - sofia.y) < (o.bloqT > .35 ? 24 : 15)){ o.estado = 'levada'; part(o.x, o.y, 8, 6, '#ffd23a', 40, .5, 'estrela'); S.leva = A; S.alvo = {tipo: 'maleta'}; fala('sofia', ['Pillei ' + ROUPA[o.k] + '!', 'Xa te teño!', 'Non me escapas!'][(S.t * 3 | 0) % 3], 1.3); } return; }
    if (A.tipo === 'peluche'){ if (!(o.estado === 'asoma' || o.estado === 'corre' || o.estado === 'chan')){ S.alvo = null; fala('sofia', 'Agochouse!', 1); return; } camiña(dt, o.x, o.y); if (Math.hypot(o.x - sofia.x, o.y - sofia.y) < 18){ o.estado = 'levado'; part(o.x, o.y, o.z + 8, 6, '#ffd23a', 40, .5, 'estrela'); S.leva = A; const cabe = S.extras.length < EXTRAS; S.alvo = !S.peluche || cabe ? {tipo: 'maleta'} : null; fala('sofia', S.peluche ? (cabe ? 'Outro peluche! Aínda cabe na maleta' : 'Outro peluche… a este gárdoo no cesto') : 'Atopeite, ' + o.n.replace(/^(o|a) /, '') + '!', 1.6); } return; }
    if (A.tipo === 'libro'){
      if (o.estado === 'chan'){ if (S.leva){ S.alvo = null; return; } camiña(dt, o.x, o.y); if (Math.hypot(o.x - sofia.x, o.y - sofia.y) < 14){ o.estado = 'levado'; S.leva = A; S.alvo = !S.libro || S.extras.length < EXTRAS ? {tipo: 'maleta'} : null; if (S.libro) fala('sofia', S.extras.length < EXTRAS ? 'Outro libro! Aínda cabe' : 'Este vai ao andel', 1.3); } return; }
      if (o.estado !== 'voa'){ S.alvo = null; return; }
      camiña(dt, o.x, o.y);
      if (Math.hypot(o.x - sofia.x, o.y - sofia.y) < 26 && o.z < 34 && S.patadaT <= 0){ S.patadaT = .5; o.estado = 'cae'; o.vz = 50; o.rot = 0; o.vx = (o.x - sofia.x) * 1.4; o.vy = (o.y - sofia.y) * 1.4; part(o.x, o.y, o.z, 8, '#ffffff', 50, .45, 'estrela'); fala('sofia', ['Hi-yaaa!', 'Patada de taekwondo!', 'Kiai!'][(S.t * 3 | 0) % 3], 1); S.pts += 20;
        S.alvo = S.leva ? null : {tipo: 'libro', o}; }
    }
  }
  function pecharMaleta(){
    S.fin = 'case'; S.pechar = true; aviso('Maleta pechada! Isidro xa está na porta', 'ben', 3);
    fala('isidro', 'Moi ben, Sofía! Imos, que nos agarda a tía Áurea!', 2.8);
    fala('sofia', 'Xa estou!', 1.5); setTimeout(() => rematar(true), 2600);
  }

  function actualizar(dt){
    S.t += dt; if (S.patadaT > 0) S.patadaT -= dt;
    for (const q in FALA){ const el = FALA[q]; if (el._t > 0){ el._t -= dt; if (el._t <= 0) el.classList.remove('on'); } }
    if (avisoT > 0){ avisoT -= dt; if (avisoT <= 0) $h('h-aviso').className = 'aviso'; }
    for (const v of S.voosM) v.t += 0;
    if (S.fin) return;
    /* movemento de Sofía */
    const kx = (teclas.ArrowRight ? 1 : 0) - (teclas.ArrowLeft ? 1 : 0), ky = (teclas.ArrowDown ? 1 : 0) - (teclas.ArrowUp ? 1 : 0);
    if (kx || ky){ const vx = (kx + ky) * .7, vy = (ky - kx) * .7; camiña(dt, sofia.x + vx * 20, sofia.y + vy * 20); if (S.leva) deixar(); }
    else collerOuPatada(dt);
    /* a roupa viva */
    for (const r of roupa){
      if (r.estado === 'levada'){ r.x = sofia.x; r.y = sofia.y; r.z = 30; continue; }
      if (r.estado !== 'solta') continue;
      r.t += dt; if (r.salto > 0){ r.salto -= dt; r.z = Math.max(0, Math.sin((.5 - r.salto) / .5 * Math.PI) * 14); } else r.z = 0;
      const ds = Math.hypot(r.x - sofia.x, r.y - sofia.y);
      let tx = r.tx, ty = r.ty, v = N.vRoupa * .5;
      if (r.esqT > 0) r.esqT -= dt;
      if (ds < 22 && !(r.esqT > 0) && !(r.bloqT > .35)){   // cando Sofía está a piques de collela, dá un brinco cara a un lado
        r.esqT = N.esquiva; r.salto = .5; part(r.x, r.y, 0, 5, '#e8dcc8', 26, .5); const a = Math.atan2(r.y - sofia.y, r.x - sofia.x) + (rnd(r.t * 9) < .5 ? 1.3 : -1.3);
        for (const k of [1, .6, .3]){ const nx = r.x + Math.cos(a) * 34 * k, ny = r.y + Math.sin(a) * 34 * k; if (libre(nx, ny, 3)){ r.x = nx; r.y = ny; break; } } }
      if (ds < N.foxe){ const a = Math.atan2(r.y - sofia.y, r.x - sofia.x) + Math.sin(r.t * 3) * .6; tx = r.x + Math.cos(a) * 30; ty = r.y + Math.sin(a) * 30; v = N.vRoupa; if (!r.medo){ r.medo = 1; r.salto = .5; } if (rnd(S.t * 17 + r.x) < dt * 8) part(r.x, r.y, 0, 1, '#e8dcc8', 12, .5); }
      else { r.medo = 0; if (Math.hypot(tx - r.x, ty - r.y) < 4 || rnd(r.t * 7 + r.x) < dt * .3){ const [a, b] = ponLibre(20 + rnd(r.t * 3 + r.y) * 200, 30 + rnd(r.t * 5 + r.x) * 160); r.tx = a; r.ty = b; } }
      const dx = tx - r.x, dy = ty - r.y, d = Math.hypot(dx, dy) || 1, p = Math.min(d, v * dt), nx = r.x + dx / d * p, ny = r.y + dy / d * p;
      if (libre(nx, ny, 3)){ r.x = nx; r.y = ny; r.bloqT = Math.max(0, (r.bloqT || 0) - dt); } else { r.bloqT = (r.bloqT || 0) + dt; r.tx = r.x - dx; r.ty = r.y - dy; if (libre(r.x - dx * .1, r.y - dy * .1, 3)){ r.x -= dx / d * p * .5; r.y -= dy / d * p * .5; } }   // arrinconada: xa non pode esquivar
    }
    /* os peluches: agóchanse, asoman e cambian de sitio */
    for (const p of peluches){
      if (p.estado === 'levado'){ p.x = sofia.x; p.y = sofia.y; p.z = 30; continue; }
      if (p.estado === 'maleta' || p.estado === 'gardado' || p.estado === 'chan') continue;
      p.t -= dt;
      if (p.estado === 'agochado' && p.t <= 0){ p.estado = 'asoma'; p.t = N.asoma + rnd(S.t + p.sitio) * .8; p.t0 = p.t; }
      else if (p.estado === 'asoma' && p.t <= 0){ const novo = (p.sitio + 1 + (rnd(S.t * 3) * (ESCONDE.length - 1) | 0)) % ESCONDE.length; p.de = {x: p.x, y: p.y, z: p.z}; p.sitio = novo; p.estado = 'corre'; p.t = 1.4; part(p.x, p.y, p.z, 5, '#e8dcc8', 24, .5); }
      else if (p.estado === 'corre'){ const e = ESCONDE[p.sitio], q = 1 - p.t / 1.4; p.x = p.de.x + (e.x - p.de.x) * q; p.y = p.de.y + (e.y - p.de.y) * q; p.z = p.de.z + (e.z - p.de.z) * q + Math.sin(q * Math.PI) * 16; if (p.t <= 0){ p.estado = 'agochado'; p.t = 3 + rnd(S.t * 5 + p.sitio) * 5; p.x = e.x; p.y = e.y; p.z = e.z; } }
    }
    /* os libros voadores */
    for (const l of libros){
      if (l.estado === 'levado'){ l.x = sofia.x; l.y = sofia.y; l.z = 30; continue; }
      if (l.estado === 'voa'){ l.a += l.w * dt; l.x = l.cx + Math.cos(l.a) * l.r; l.y = l.cy + Math.sin(l.a) * l.r * .8; l.z = 40 + Math.sin(S.t * 1.3 + l.r) * 22; if (rnd(S.t * 31 + l.r) < dt * 6) part(l.x, l.y, l.z, 1, l.L.l, 6, .7, 'chispa'); }   // soben e baixan: só se poden tirar cando baixan
      else if (l.estado === 'cae'){ l.vz -= 200 * dt; l.z = Math.max(0, l.z + l.vz * dt); l.rot = (l.rot || 0) + dt * 14; const nx = l.x + (l.vx || 0) * dt, ny = l.y + (l.vy || 0) * dt; if (libre(nx, ny, 3)){ l.x = nx; l.y = ny; } if (!l.z && !l.bote){ l.bote = true; l.vz = 26; l.z = .01; part(l.x, l.y, 0, 4, '#e8d8c0', 20, .4); } else if (!l.z){ l.rot = 0; l.estado = 'chan'; const [a, b] = libre(l.x, l.y, 3) ? [l.x, l.y] : ponLibre(l.x, l.y); l.x = a; l.y = b; } }
    }
    /* a maleta ábrese soa e escápase algo de roupa */
    if (N.abre && S.enMaleta.length){ S.abreT -= dt; if (S.abreT <= 0){ S.abreT = N.abre * (.8 + rnd(S.t) * .4); S.abertaT = 1.6;
      const k = S.enMaleta.pop(), r = roupa.find(r => r.k === k); desmarca(k); const [x, y] = ponLibre(MALETA.x + 30, MALETA.y + 20); r.estado = 'solta'; r.x = x; r.y = y; r.salto = .5; r.tx = x + 30; r.ty = y;
      aviso('A maleta abriuse soa e escapou ' + ROUPA[k] + '!', 'mal', 2.4); fala('sofia', 'Volve aquí!', 1.2); } }
    if (S.abertaT > 0) S.abertaT -= dt;
    for (const q of S.parts){ q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vz -= (q.tipo === 'chispa' ? 5 : 60) * dt; q.z = Math.max(0, q.z + q.vz * dt); q.vx *= .94; q.vy *= .94; }
    S.parts = S.parts.filter(q => q.t > 0).slice(-120);
    for (const v of S.voosM){ v.t += dt / .45; } S.voosM = S.voosM.filter(v => v.t < 1);
    /* Isidro chama desde a porta */
    const fr = S.t / N.tempo, marcas = [.2, .4, .58, .72, .84, .93];
    if (S.chamada < marcas.length && fr >= marcas[S.chamada]){ const quen = 'isidro', di = S.chamada === 2 ? 'Remataches? Vai chegar mamá de volta e temos que marchar!' : ISI_DI[(S.chamada > 2 ? S.chamada - 1 : S.chamada) % 5]; fala(quen, di, 2.4); S.chamada++; S.portaT = 1; }
    if (S.portaT > 0) S.portaT -= dt;
    if (S.t >= N.tempo){ S.fin = 'case'; fala('isidro', 'Sofía! Aínda non fixeches a maleta?! Ai, ai, ai… imos tarde!', 2.8); aviso('Isidro entrou e a maleta está sen facer…', 'mal', 3); setTimeout(() => rematar(false), 2600); }
    hud();
  }
  function hud(){
    const q = Math.max(0, N.tempo - S.t), m = Math.floor(q / 60), s = Math.floor(q % 60), el = $h('h-tempo');
    el.textContent = `${m}:${String(s).padStart(2, '0')}`; el.className = q < 20 ? 'mal5' : '';
  }

  /* ================= debuxar ================= */
  let kick = null; { const fr = NPA.anim('sofia', 'propia'); kick = [fr[1], fr[3]].map(f => { const im = new Image(); im.src = f.url; return im; }); }
  let zona = -1, camX = null, tCam = 0;
  function camara(t){
    const ancho = (RX + RY) * K;
    if (ancho <= VW - 12){ CX = Math.round(VW / 2 + (RY - RX) / 2 * K); return; }
    const c0 = RY * K + 6, c2 = VW - RX * K - 6, nz = Math.ceil((c0 - c2) / (VW * .45)) + 1, Z = Array.from({length: nz}, (_, i) => c0 + (c2 - c0) * i / (nz - 1));
    const ax = (sofia.x - sofia.y) * K, m = 50, dentro = i => ax + Z[i] > m && ax + Z[i] < VW - m;
    if (zona < 0 || !dentro(zona)){ let mel = 0, md = 1e9; Z.forEach((c, i) => { const d = Math.abs(ax + c - VW / 2); if (d < md){ md = d; mel = i; } }); zona = mel; }
    const dt = Math.min(.1, Math.max(0, t - tCam)); tCam = t; if (camX === null) camX = Z[zona];
    const d = Z[zona] - camX, paso = 480 * dt; camX = Math.abs(d) <= paso ? Z[zona] : camX + Math.sign(d) * paso; CX = Math.round(camX);
  }
  function debuxar(t){
    camara(t);
    pantalla(); g.imageSmoothingEnabled = false;
    { const gb = g.createLinearGradient(0, 0, 0, H); gb.addColorStop(0, '#2a1e30'); gb.addColorStop(.6, '#3e2a2a'); gb.addColorStop(1, '#4a3226'); g.fillStyle = gb; g.fillRect(0, 0, VW, H);   /* arredor do cuarto: penumbra cálida con escintilas de Nadal */
      for (let i = 0; i < 46; i++){ const x = (Math.sin(i * 91.7) * .5 + .5) * VW, y = (Math.sin(i * 47.3 + 2) * .5 + .5) * H, a = .12 + .25 * Math.max(0, Math.sin(t * (1 + i % 3 * .4) + i)); g.fillStyle = `rgba(255,220,160,${a})`; g.fillRect(x, y, 1.3, 1.3); } }
    /* ---------- paredes ---------- */
    planoEsq(); R(0, 0, RY, PA, '#efe8ea'); for (let x = 0; x < RY; x += 7) R(x, 0, 1, PA, 'rgba(0,0,0,.015)'); R(0, PA - 4, RY, 4, '#e8dcc8'); R(0, PA - 4, RY, 1, '#fff8ec');
    planoFondo(); R(0, 0, RX, PA, '#f6f0f0'); for (let x = 0; x < RX; x += 7) R(x, 0, 1, PA, 'rgba(0,0,0,.015)'); R(0, PA - 4, RX, 4, '#e8dcc8'); R(0, PA - 4, RX, 1, '#fff8ec');
    /* grilanda de luces de cores ao longo do teito das dúas paredes */
    for (const pl of [0, 1]){ pl ? planoEsq() : planoFondo(); const L2 = pl ? RY : RX; g.strokeStyle = '#2a6a3a'; g.lineWidth = .8; g.beginPath(); for (let x = 0; x <= L2; x += 2) g.lineTo(x, 5 + Math.abs(Math.sin(x / 16)) * 4); g.stroke();
      for (let x = 8, i = 0; x < L2; x += 16, i++){ const y = 5 + Math.abs(Math.sin(x / 16)) * 4 + 1.5, on = ((t * 2.5 | 0) + i + pl) % 3; g.fillStyle = on ? ['#ff4a3a', '#ffd34d', '#5fd8ff', '#ff7ad0', '#7ae08a'][i % 5] : '#7a7a80'; g.beginPath(); g.ellipse(x, y, 1.3, 1.8, 0, 0, 7); g.fill(); if (on){ g.fillStyle = 'rgba(255,240,190,.25)'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } } }
    planoFondo();
    /* carril do teito cos dous focos negros, e o enchufe e o interruptor */
    R(150, 1, 46, 3, '#c8a070'); R(150, 3, 46, 1, '#2a2a30'); for (const x of [160, 182]){ R(x, 4, 1, 4, '#2a2a30'); R(x - 3, 8, 7, 6, '#2a2a30'); R(x - 2, 9, 2, 3, '#4a4a54'); R(x - 2, 14, 5, 1, '#5a5a64'); }
    R(156, 44, 5, 6, '#ffffff'); R(157, 45, 3, 4, '#e8e8e8'); R(158, 46, 1, 2, '#c8c8c8'); R(73, 40, 6, 6, '#ffffff'); R(74, 41, 4, 4, '#ececec'); R(75, 42, 2, 2, '#d8d8d8');
    /* tarxeta de Nadal enriba da mesiña e a variña máxica co fío de luces */
    R(164, 26, 12, 9, '#ffffff'); R(165, 27, 10, 7, '#e8f4ff'); R(168, 29, 4, 4, '#3a8a4a'); R(169, 28, 2, 1, '#ffd23a'); R(169, 33, 2, 1, '#6b3a1e');
    g.strokeStyle = '#f2e8c8'; g.lineWidth = .6; g.beginPath(); g.moveTo(186, 40); g.quadraticCurveTo(200, 30, 222, 12); g.stroke(); for (let i = 0; i < 7; i++){ const q = i / 6, x = 186 + (222 - 186) * q, y = 40 - 28 * q + Math.sin(q * 3) * 2; R(x, y, 1.2, 1.2, (t * 2 + i | 0) % 2 ? '#fff6a0' : '#ffd23a'); }
    R(176, 44, 12, 1.2, '#8f4a2a'); R(176, 44, 1, 1.2, '#3a2418'); R(188, 43.5, 2, 2, '#3ac8f0');
    /* porta: marco, folla con relevos, os debuxos de Nadal e a S de madeira */
    { const x0 = 24, x1 = 70; R(x0 - 2, 10, x1 - x0 + 4, PA - 10, '#5a2a18'); R(x0, 12, x1 - x0, PA - 12, '#8f4a2a'); for (let x = x0; x < x1; x += 3) R(x, 12, 1, PA - 12, 'rgba(255,255,255,.04)');
      R(x0 + 4, 16, x1 - x0 - 8, 22, '#9a5432'); R(x0 + 4, 42, x1 - x0 - 8, 32, '#9a5432'); R(x0 + 4, 16, x1 - x0 - 8, 1, '#7a3a22'); R(x0 + 4, 42, x1 - x0 - 8, 1, '#7a3a22');
      R(x1 - 9, 45, 5, 2, '#e8c060'); R(x1 - 8, 45, 2, 9, '#d8b050'); R(x1 - 8, 52, 2, 1, '#b89040');
      R(34, 18, 20, 5, '#ffffff'); R(35, 19, 18, 3, '#ffe8f0'); g.fillStyle = '#e0302a'; g.font = 'bold 3.6px sans-serif'; g.fillText('SOFÍA', 38, 22);
      R(36, 26, 14, 16, '#fff8e8'); R(38, 28, 5, 5, '#a8682e'); R(38, 27, 1, 2, '#6b3a1e'); R(42, 27, 1, 2, '#6b3a1e'); R(44, 29, 5, 6, '#e0302a'); R(45, 28, 3, 2, '#ffffff'); R(38, 36, 10, 3, '#3a8a4a'); R(39, 39, 8, 1, '#e0302a');
      R(28, 30, 7, 5, '#fff8e8'); R(29, 31, 5, 1, '#5a6aa0'); R(29, 33, 4, 1, '#5a6aa0'); R(52, 28, 5, 6, '#8ad8f8'); R(53, 30, 3, 3, '#5ab84a');
      R(42, 46, 6, 10, '#d8d0c8'); R(43, 46, 4, 2, '#f4f0ea'); R(46, 48, 2, 3, '#f4f0ea'); R(43, 51, 4, 2, '#f4f0ea'); R(42, 54, 4, 2, '#f4f0ea'); R(44, 49, 2, 2, '#e0305a');
      if (S.portaT > 0 || S.fin === 'case'){ R(x0, 12, 14, PA - 12, '#2a1810'); } }
    /* ---------- armario de espello (parede da esquerda) ---------- */
    planoEsq(); { R(6, 2, 108, PA - 2, '#4a2214'); for (const y0 of [9, 61]){ R(y0, 4, 49, PA - 6, '#b8ccd8');
        const gr = g.createLinearGradient(y0, 0, y0 + 49, 0); gr.addColorStop(0, 'rgba(255,255,255,.45)'); gr.addColorStop(.35, 'rgba(255,255,255,.05)'); gr.addColorStop(.6, 'rgba(255,255,255,.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(y0, 4, 49, PA - 6);
        R(y0 + 4, PA - 30, 41, 26, 'rgba(216,180,138,.35)'); R(y0, 4, 1, PA - 6, '#6a3a22'); R(y0 + 48, 4, 1, PA - 6, '#6a3a22'); }
      R(58, 4, 3, PA - 6, '#2a1208');
      for (const [x, tx] of [[18, '0330'], [36, '1322']]){ R(x, 26, 16, 11, '#ffffff'); R(x, 26, 16, 2, '#2a70d0'); g.fillStyle = '#1a1a1e'; g.font = 'bold 5px sans-serif'; g.save(); g.translate(x + 8, 0); g.scale(-1, 1); g.fillText(tx, -6, 35); g.restore(); }
      for (const [y, c] of [[22, '#f2c14e'], [28, '#d8d8e0'], [34, '#f2c14e'], [40, '#c8884a']]){ R(y, 40, 1, 7, ['#e0302a', '#2a70d0', '#3a8a4a', '#ffd23a'][(y / 6 | 0) % 4]); R(y + 1, 40, 1, 7, '#ffffff'); g.fillStyle = c; g.beginPath(); g.arc(y + 1, 49, 2.2, 0, 7); g.fill(); } }
    /* ---------- chan de tarima e alfombra do león ---------- */
    planoChan(); R(0, 0, RX, RY, '#d8b48a');
    for (let y = 0; y < RY; y += 9){ for (let x = -((y / 9 | 0) % 4) * 19; x < RX; x += 76){ const k = rnd(x * 3 + y), c = k < .33 ? '#d4ae84' : k < .66 ? '#dcb990' : '#d0a87c'; R(Math.max(0, x), y, Math.min(76, RX - x), 9, c); R(Math.max(0, x), y, 1, 9, '#b8946a'); for (let q = 0; q < 3; q++) R(Math.max(0, x) + 8 + q * 22, y + 3 + (q % 2) * 2, 10, .6, 'rgba(150,110,70,.25)'); } R(0, y, RX, .8, '#b8946a'); }
    /* o mapa do mundo de crebacabezas no chan, preto da ventá */
    { const x0 = 40, y0 = 186, w = 28, h = 11; R(x0 - .6, y0 - .6, w + 1.2, h + 1.2, '#2a4a8a'); R(x0, y0, w, h, '#5aa8e8'); for (const [x, y, ww, hh, c] of [[3, 2, 6, 4, '#e0302a'], [11, 1, 5, 6, '#ffd23a'], [18, 2, 7, 5, '#3a8a4a'], [21, 7, 4, 3, '#e8802a'], [8, 7, 3, 3, '#8a4ac8']]) R(x0 + x, y0 + y, ww, hh, c); }
    /* raio de sol da ventá */
    { const a = .14 + .04 * Math.sin(t * .7); const bg2 = g.createLinearGradient(0, 120, 0, RY); bg2.addColorStop(0, `rgba(255,236,190,${a * .4})`); bg2.addColorStop(1, `rgba(255,250,220,${a})`); g.fillStyle = bg2; g.beginPath(); g.moveTo(60, RY); g.lineTo(150, RY); g.lineTo(190, 120); g.lineTo(100, 120); g.fill(); }
    { const rx = 62, ry = 64, rw = 116, rh = 90; for (let x = rx; x < rx + rw; x += 2){ R(x, ry - 2, 1, 2, '#e8e8e4'); R(x, ry + rh, 1, 2, '#e8e8e4'); }
      R(rx, ry, rw, rh, '#aab6c4'); R(rx + 2, ry + 2, rw - 4, rh - 4, '#c4ceda'); const cx2 = rx + rw / 2, cy2 = ry + rh / 2;
      for (let a = 0; a < 6.28; a += .12){ const l = 12 + (Math.sin(a * 7) + 1) * 3, x1 = cx2 + Math.cos(a) * 25, y1 = cy2 + Math.sin(a) * 23; g.strokeStyle = (a * 10 | 0) % 2 ? '#3a4a5a' : '#5a6a7a'; g.lineWidth = .8; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 + Math.cos(a) * l, y1 + Math.sin(a) * l * .9); g.stroke(); }
      g.fillStyle = '#e8b83a'; g.beginPath(); g.ellipse(cx2 - 15, cy2 - 16, 7, 7, 0, 0, 7); g.ellipse(cx2 + 15, cy2 - 16, 7, 7, 0, 0, 7); g.fill(); g.fillStyle = '#d8a030'; g.beginPath(); g.ellipse(cx2 - 15, cy2 - 16, 3.5, 3.5, 0, 0, 7); g.ellipse(cx2 + 15, cy2 - 16, 3.5, 3.5, 0, 0, 7); g.fill();
      g.fillStyle = '#f2c14e'; g.beginPath(); g.ellipse(cx2, cy2, 23, 21, 0, 0, 7); g.fill(); g.fillStyle = '#f8d878'; g.beginPath(); g.ellipse(cx2 - 13, cy2 + 5, 5, 3.5, 0, 0, 7); g.ellipse(cx2 + 13, cy2 + 5, 5, 3.5, 0, 0, 7); g.fill();
      g.fillStyle = '#2a2a30'; g.beginPath(); g.ellipse(cx2 - 10, cy2 - 5, 2, 2.4, 0, 0, 7); g.ellipse(cx2 + 10, cy2 - 5, 2, 2.4, 0, 0, 7); g.fill();
      g.fillStyle = '#f4f0e8'; g.beginPath(); g.ellipse(cx2, cy2 + 9, 10, 7, 0, 0, 7); g.fill(); g.fillStyle = '#2a2a30'; g.beginPath(); g.ellipse(cx2, cy2 + 5, 5, 3.5, 0, 0, 7); g.fill(); R(cx2 - .5, cy2 + 7, 1, 4, '#2a2a30'); }
    pantalla();
    /* sombras suaves debaixo dos mobles */
    planoChan(); g.fillStyle = 'rgba(80,45,15,.16)'; for (const m of MOBLES){ if (m.k === 'butaca' || m.k === 'cesto') continue; g.fillRect(m.x0 + 2, m.y0 + 2, m.x1 - m.x0 + 3, m.y1 - m.y0 + 3); }
    g.beginPath(); g.ellipse(23, 169, 20, 20, 0, 0, 7); g.ellipse(154, 188, 14, 14, 0, 0, 7); g.fill(); pantalla();
    /* ---------- obxectos con volume, ordenados de lonxe a preto ---------- */
    const L = [];
    const engade = (k, f) => L.push([k, f]);
    /* cilindro en isométrico: o círculo do chan vese coma unha elipse */
    const cil = (cx, cy, r, z0, h, top, side, sideD, soAtras) => {
      const sx = SX(cx, cy), rx = r * K * Math.SQRT2, ry = rx / 2, y0 = SY(cx, cy, z0), y1 = SY(cx, cy, z0 + h);
      const gr = g.createLinearGradient(sx - rx, 0, sx + rx, 0); gr.addColorStop(0, NPR.cla(side, .1)); gr.addColorStop(.55, side); gr.addColorStop(1, sideD); g.fillStyle = gr;
      g.beginPath(); if (soAtras){ g.ellipse(sx, y0, rx, ry, 0, Math.PI, 0); g.lineTo(sx + rx, y1); g.ellipse(sx, y1, rx, ry, 0, 0, Math.PI, true); }
      else { g.ellipse(sx, y0, rx, ry, 0, 0, Math.PI); g.lineTo(sx - rx, y1); g.ellipse(sx, y1, rx, ry, 0, Math.PI, 0); } g.closePath(); g.fill();
      if (top){ g.fillStyle = top; g.beginPath(); g.ellipse(sx, y1, rx, ry, 0, 0, 7); g.fill(); }
      return {sx, rx, ry, y0, y1};
    };
    engade(178 + 196, () => { /* o cabaliño de pau azul, apoiado ao lado do baúl */ const bx = SX(182, 194), by = SY(182, 194, 0), tx = SX(184, 186), ty = SY(184, 186, 44);
      g.strokeStyle = '#c8a070'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx, by); g.lineTo(tx, ty + 8); g.stroke();
      R(tx - 5, ty, 10, 9, '#3a8ad0'); R(tx - 7, ty + 2, 4, 4, '#3a8ad0'); R(tx + 1, ty - 4, 2, 4, '#ffd23a'); R(tx + 3, ty - 3, 2, 3, '#ffd23a'); R(tx - 3, ty + 2, 1.5, 1.5, '#ffffff'); R(tx - 3, ty + 2.5, .8, .8, '#2a1a12');
      for (let i = 0; i < 4; i++) R(tx + 3 + i, ty + i * 2, 2, 2, '#2a2a40'); R(tx - 6, ty + 5, 3, 1, '#e0457a'); });
    engade(84 + 12, () => { /* estantería vermella de escada: cada andel máis estreito ca o de abaixo */ const [c1, c2, c3] = C3('#d8302a');
      const fondo = z => 15 - z / 66 * 9;
      for (const x of [84, 104]){ const Q = (y, z) => [SX(x, y), SY(x, y, z)]; pol([Q(fondo(0), 0), Q(fondo(0) - 2, 0), Q(fondo(70) - 2, 70), Q(fondo(70), 70)], c2); pol([Q(0, 0), Q(2, 0), Q(2, 70), Q(0, 70)], c3); }
      const nivel = [[2, '#b8b8c0', 'estrela'], [20, '#c8c4c0', null], [38, '#ece8e0', 'unicornio'], [56, '#e8eef4', null]];
      for (const [z, c, deb] of nivel){ const d = fondo(z); caixa(84, 0, 106, d, z, 2, c1, c2, c3);
        if (z < 56){ caixa(86.5, 1, 103.5, d - 1.5, z + 2, 12, ...C3(c)); const sx = SX(95, d - 1.5), sy = SY(95, d - 1.5, z + 8);
          if (deb === 'estrela'){ g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 1.6 : 4; g.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } g.fill(); }
          if (deb === 'unicornio'){ R(sx - 3, sy - 2, 6, 4, '#ffffff'); R(sx + 2, sy - 4, 2, 3, '#ffffff'); R(sx + 3, sy - 6, 1, 2, '#f2c14e'); R(sx - 3, sy - 3, 2, 1, '#ff8ac0'); R(sx - 2, sy + 2, 1, 1, '#c8a8f0'); }
          if (z === 20){ const p1 = SX(92, d - 2), p2 = SY(92, d - 2, z + 14); R(p1 - 3, p2 - 5, 6, 6, '#a8682e'); R(p1 + 3, p2 - 4, 5, 5, '#f4ead0'); } }
        else { const sx = SX(95, d - 2), sy = SY(95, d - 2, z + 2); R(sx - 6, sy - 9, 12, 7, '#ff8ac0'); R(sx - 5, sy - 8, 4, 3, '#7ad8f8'); R(sx - 6, sy - 3, 12, 1, '#e0457a'); } }
      /* as medallas colgadas da beira da estantería */ for (let i = 0; i < 3; i++){ const x = SX(106, 12 - i * 2), y = SY(106, 12 - i * 2, 44 - i * 3); R(x, y, .9, 9 + i * 2, ['#e0302a', '#2a70d0', '#3a8a4a'][i]); g.fillStyle = i === 1 ? '#d8d8e0' : '#f2c14e'; g.beginPath(); g.arc(x + .5, y + 10 + i * 2, 1.8, 0, 7); g.fill(); }
      /* as zapatillas grises ao pé */ const zx = SX(96, 22), zy = SY(96, 22, 0); for (const o of [-4, 3]){ g.fillStyle = '#c8ccd4'; g.beginPath(); g.ellipse(zx + o, zy, 3.4, 1.8, 0, 0, 7); g.fill(); g.fillStyle = '#e8ecf0'; g.beginPath(); g.ellipse(zx + o, zy - .6, 2.2, 1, 0, 0, 7); g.fill(); } });
    engade(110 + 16, () => { /* andel branco cheo de libros, cos barcos piratas enriba */ const [c1, c2, c3] = C3('#f6f6f4');
      caixa(110, 0, 156, 16, 0, 76, c1, c2, c3);
      { const Q = (x, z) => [SX(x, 16), SY(x, 16, z)]; pol([Q(112, 2), Q(154, 2), Q(154, 74), Q(112, 74)], '#e4e2de'); }
      for (let f = 0; f < 5; f++){ const z = 3 + f * 14.4; { const Q = (x, zz) => [SX(x, 16), SY(x, 16, zz)]; pol([Q(111, z - 1), Q(155, z - 1), Q(155, z), Q(111, z)], '#d8d6d2'); }
        let x = 112.5; while (x < 153){ const k = (x * 7 + f * 13) | 0, alto = 9 + (k % 4), ancho = 1.6 + (k % 3) * .5, col = ['#e0302a', '#ffd23a', '#3a8a4a', '#5fb8ff', '#8a4ac8', '#f2a83a', '#2a2a30', '#f8f8f4', '#e0457a', '#1e4a4a'][k % 10];
          if (k % 11 === 3 && x < 148){ for (let q = 0; q < 3; q++) caixa(x, 9, x + 5, 15, z + q * 1.4, 1.3, ...C3(['#e0302a', '#5fb8ff', '#ffd23a'][q])); x += 6; continue; }
          const Q = (xx, zz) => [SX(xx, 15), SY(xx, 15, zz)]; pol([Q(x, z), Q(x + ancho, z), Q(x + ancho, z + alto), Q(x, z + alto)], col); pol([Q(x, z + alto * .6), Q(x + ancho, z + alto * .6), Q(x + ancho, z + alto * .6 + .7), Q(x, z + alto * .6 + .7)], NPR.cla(col, .35)); x += ancho + .2; } }
      caixa(114, 3, 128, 13, 76, 10, '#f8e8d0', '#e8c8a8', '#d8b088'); { const sx = SX(121, 13), sy = SY(121, 13, 82); R(sx - 3, sy - 2, 2, 2, '#e0457a'); R(sx + 1, sy - 3, 2, 2, '#5fb8ff'); R(sx - 1, sy + 1, 2, 2, '#ffd23a'); }
      caixa(132, 4, 138, 10, 76, 7, ...C3('#ffd23a'));
      { const sx = SX(146, 8), sy = SY(146, 8, 76); R(sx - 8, sy - 4, 16, 4, '#6b3a1e'); R(sx - 7, sy - 4, 14, 1, '#8f5428'); R(sx - .5, sy - 18, 1, 14, '#3a2418'); R(sx - 6, sy - 17, 6, 8, '#f4f4f4'); for (const yy of [-15, -13, -11]) R(sx - 6, sy + yy, 6, 1, '#e0302a'); R(sx + 1, sy - 15, 4, 5, '#f4f4f4'); R(sx, sy - 20, 3, 2, '#2a2a30'); R(sx + 1, sy - 19, 1, 1, '#ffffff'); } });
    engade(160 + 16, () => { /* mesiña de dous caixóns e flexo branco */ caixa(160, 0, 182, 16, 0, 22, ...C3('#f8f8f6'));
      for (const z of [10, 20]){ const Q = (x, zz) => [SX(x, 16), SY(x, 16, zz)]; pol([Q(161, z - .6), Q(181, z - .6), Q(181, z), Q(161, z)], '#d8d8d4'); }
      for (const z of [5, 15]){ const sx = SX(171, 16), sy = SY(171, 16, z); R(sx - 2, sy - .5, 4, 1, '#b8b8b4'); }
      const sx = SX(168, 8), sy = SY(168, 8, 22); R(sx - 3, sy - 1.5, 6, 2, '#e8e8e8'); R(sx - .5, sy - 12, 1.5, 11, '#ececec'); R(sx, sy - 13, 9, 1.5, '#ececec'); R(sx + 7, sy - 16, 6, 5, '#f8f8f6'); R(sx + 8, sy - 12, 4, 1, '#fff6c0');
      const s2 = SX(177, 10), y2 = SY(177, 10, 22); R(s2 - 3, y2 - 6, 6, 6, '#8ad8f8'); R(s2 - 2, y2 - 5, 4, 3, '#ffffff'); R(s2 - 1, y2 - 4, 1, 1, '#2a2a30'); R(s2 + 1, y2 - 4, 1, 1, '#2a2a30'); R(s2 - 1, y2 - 2, 2, 1, '#f2a040'); });
    engade(186 + 124 - 20, () => { /* cama branca con caixóns e a colcha degradada */ caixa(186, 2, 240, 124, 0, 14, ...C3('#f6f6f4'));
      for (const [y0, y1] of [[8, 58], [62, 116]]){ const Q = (y, z) => [SX(186, y), SY(186, y, z)]; pol([Q(y0, 3), Q(y1, 3), Q(y1, 11), Q(y0, 11)], '#ececea'); const sx = SX(186, (y0 + y1) / 2), sy = SY(186, (y0 + y1) / 2, 8); R(sx - 4, sy - .5, 8, 1.4, '#c8c8c4'); }
      caixa(186, 2, 240, 6, 14, 8, ...C3('#f6f6f4'));
      for (let i = 0; i < 12; i++){ const y0 = 6 + i * 9.9, k = i / 11, c = k < .5 ? NPR.mix('#c8b8f0', '#f0a898', k * 2) : NPR.mix('#f0a898', '#c0ccd8', (k - .5) * 2); caixa(186.5, y0, 239, y0 + 10.2, 14, 6, c, NPR.esc(c, .06), NPR.esc(c, .16)); }
      caixa(187, 124 - 3, 239, 124, 6, 14, ...C3('#c0ccd8'));
      caixa(196, 8, 216, 22, 20, 5, ...C3('#b8a8e8')); caixa(214, 7, 236, 20, 20, 6, ...C3('#e8602a')); { const sx = SX(206, 22), sy = SY(206, 22, 22); R(sx - 6, sy - 1, 12, 1, '#a898d8'); } });
    engade(190 + 188 - 10, () => { /* baúl branco cheo de pegatinas, ao pé da cama, cos xogos enriba */ caixa(190, 160, 238, 188, 0, 24, ...C3('#f6f6f4'));
      { const sx = SX(214, 188), sy = SY(214, 188, 12); R(sx - 6, sy - 2, 12, 4, '#e8e8e4'); R(sx - 5, sy - 1, 10, 2, '#d8d8d4'); }
      for (let i = 0; i < 22; i++){ const front = i % 2, x = 192 + rnd(i * 3) * 44, z = 3 + rnd(i * 7) * 18, col = ['#e0302a', '#5fb8ff', '#ffd23a', '#3a8a4a', '#8a4ac8', '#ff8ac0', '#f2a040'][i % 7];
        const [sx, sy] = front ? [SX(x, 188), SY(x, 188, z)] : [SX(238, 162 + rnd(i * 5) * 24), SY(238, 162 + rnd(i * 5) * 24, z)]; g.fillStyle = col; g.beginPath(); g.arc(sx, sy, 1.6 + (i % 3) * .5, 0, 7); g.fill(); R(sx - .5, sy - .5, 1, 1, '#ffffff'); }
      caixa(196, 164, 232, 182, 24, 5, '#e0302a', '#a8202a', '#88181e'); caixa(198, 166, 230, 180, 29, 1, ...C3('#3a8a4a'));
      caixa(200, 166, 226, 180, 30, 2, ...C3('#f2f2f2')); const sx = SX(222, 172), sy = SY(222, 172, 32); g.strokeStyle = '#2a2a30'; g.lineWidth = 1; g.beginPath(); g.arc(sx, sy, 2.4, 0, 7); g.stroke(); R(sx + 2, sy + 1, 4, 1, '#2a2a30'); });
    engade(154 + 188 - 2, () => { /* cesto azul redondo de tea, cos peluches asomando */ const c = cil(154, 188, 12, 0, 26, null, '#4a7ad0', '#2a5aa8');
      for (let i = 0; i < 8; i++){ const a = Math.PI * (.12 + i * .11), x = c.sx - Math.cos(a) * c.rx * .92, y = c.y0 - Math.sin(a) * c.ry * .5 - 4 - (i % 3) * 6; if (i % 2){ g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y, 2.4, 1.4, 0, 0, 7); g.ellipse(x + 1.6, y - .8, 1.6, 1.2, 0, 0, 7); g.fill(); } else { R(x - 1, y - 1, 2, 2, '#f2a040'); R(x - 2, y - 2, 1, 1, '#f2a040'); R(x + 1, y - 2, 1, 1, '#f2a040'); } }
      g.fillStyle = '#2a4a88'; g.beginPath(); g.ellipse(c.sx, c.y1, c.rx, c.ry, 0, 0, 7); g.fill(); g.fillStyle = '#5a8ae0'; g.beginPath(); g.ellipse(c.sx, c.y1, c.rx, c.ry, 0, 0, 7); g.lineWidth = 1.2; g.strokeStyle = '#6a9af0'; g.stroke();
      R(c.sx - 7, c.y1 - 5, 5, 5, '#a8682e'); R(c.sx - 7, c.y1 - 7, 2, 2, '#9a5e2a'); R(c.sx - 4, c.y1 - 7, 2, 2, '#9a5e2a'); R(c.sx + 1, c.y1 - 6, 6, 5, '#f4ead0'); R(c.sx + 2, c.y1 - 4, 1, 1, '#2a1a12'); R(c.sx + 5, c.y1 - 4, 1, 1, '#2a1a12'); R(c.sx - 2, c.y1 - 3, 4, 3, '#e0302a'); });
    engade(72 + 198 - 8, () => { /* banco de madeira de listóns con libros debaixo */ caixa(72, 178, 132, 198, 0, 15, '#ece4d0', '#c8a070', '#a88050');
      for (let x = 73; x < 132; x += 2.2){ const Q = (xx, z) => [SX(xx, 198), SY(xx, 198, z)]; pol([Q(x, 1), Q(x + .5, 1), Q(x + .5, 14), Q(x, 14)], '#a88050'); }
      { const Q = (xx, z) => [SX(xx, 198), SY(xx, 198, z)]; pol([Q(84, 2), Q(120, 2), Q(120, 12), Q(84, 12)], '#5a3a22'); for (let x = 85; x < 119; x += 2.4){ const col = ['#e0302a', '#3a8a4a', '#ffd23a', '#2a70b0', '#f8f8f4'][(x / 2.4 | 0) % 5]; pol([Q(x, 2.5), Q(x + 2, 2.5), Q(x + 2, 6.5 + (x % 3)), Q(x, 6.5 + (x % 3))], col); } }
      caixa(73, 179, 131, 197, 15, 3, '#f8f4ec', '#e8e0d0', '#d8ccb8');
      const sx = SX(90, 186), sy = SY(90, 186, 18); caixa(84, 182, 98, 192, 18, 2, '#3ab0d8', '#2a90b8', '#1a70a0'); R(sx - 3, sy - 4, 6, 2, '#ffffff'); R(sx - 2, sy - 2, 2, 1, '#e0302a');
      const s2 = SX(116, 188), y2 = SY(116, 188, 18); g.fillStyle = '#f4ece0'; g.beginPath(); for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.2 : 5; g.lineTo(s2 + Math.cos(a) * r, y2 - 3 + Math.sin(a) * r * .8); } g.fill(); R(s2 + 5, y2 - 4, 4, 3, '#ff8ac0'); });
    engade(22 + 168 - 4, () => { /* butaca redonda de tea marrón coa almofada vermella */
      const c = cil(22, 168, 17, 0, 13, null, '#a89272', '#7a6648');
      cil(22, 168, 17, 13, 17, '#8a7656', '#9a8464', '#6a5638', true);   // respaldo arredor (só a metade de atrás, máis alto)
      g.fillStyle = '#c0aa88'; g.beginPath(); g.ellipse(c.sx, c.y1, c.rx * .82, c.ry * .82, 0, 0, 7); g.fill(); g.fillStyle = '#d0ba98'; g.beginPath(); g.ellipse(c.sx - 2, c.y1 - 1, c.rx * .5, c.ry * .45, 0, 0, 7); g.fill();
      { const ty = SY(22, 168, 30); g.strokeStyle = '#b8a282'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(c.sx, ty, c.rx, c.ry, 0, Math.PI, 0); g.stroke(); }
      const sx = SX(14, 160), sy = SY(14, 160, 24); g.fillStyle = '#9a1a24'; g.beginPath(); g.ellipse(sx, sy, 9, 8, 0, 0, 7); g.fill(); g.fillStyle = '#b82a32'; g.beginPath(); g.ellipse(sx - 1, sy - 1, 7, 6, 0, 0, 7); g.fill();
      g.strokeStyle = '#e8c060'; g.lineWidth = .8; g.beginPath(); g.ellipse(sx, sy, 6, 5, 0, 0, 7); g.stroke(); R(sx - 2, sy - 2.5, 4, 4, '#e8c060'); R(sx - 1, sy - 1.5, 2, 2, '#9a1a24'); });
    engade(MALETA.x + MALETA.y, () => { /* a maleta, aberta enriba da alfombra */ const sx = SX(MALETA.x, MALETA.y), sy = SY(MALETA.x, MALETA.y, 0), ab = !S.pechar;
      g.fillStyle = 'rgba(70,35,10,.25)'; g.beginPath(); g.ellipse(sx, sy, 18 * K * 1.4, 7 * K * 1.4, 0, 0, 7); g.fill();
      const im = maletaS(ab ? 1 : 0); pintaPx(im, sx, sy + 2, 1.5 + (S.abertaT > 0 ? Math.sin(t * 30) * .05 : 0));
      if (ab){ const ks = [...S.enMaleta.map(k => roupaS(k, 0)), ...S.extras.map(e => e.L ? libroS(e.L, 0) : pelS(e.k))]; ks.slice(-5).forEach((im2, i) => g.drawImage(im2, sx - 14 + i * 6, sy - 12 * K * 1.5 - 4, 9, 9)); }
      if (completa() && !S.pechar && (t * 3 | 0) % 2){ g.strokeStyle = '#ffd23a'; g.lineWidth = 2; g.beginPath(); g.ellipse(sx, sy - 6, 26 * K * 1.4, 14 * K * 1.4, 0, 0, 7); g.stroke(); } });
    /* a roupa, os peluches e os libros */
    for (const r of roupa){ if (r.estado !== 'solta' && r.estado !== 'levada') continue; engade(r.x + r.y + (r.estado === 'levada' ? 1 : 0), () => {
      const sx = SX(r.x, r.y), sy = SY(r.x, r.y, r.z); if (!r.z){ g.fillStyle = 'rgba(70,35,10,.22)'; g.beginPath(); g.ellipse(sx, SY(r.x, r.y), 6, 2.5, 0, 0, 7); g.fill(); }
      const f = r.estado === 'levada' ? 0 : ((t * 6 + r.x) | 0) % 3, im = roupaS(r.k, f), vel = r.medo ? 14 : 9, ph = Math.sin(t * vel + r.x);
      if (r.estado === 'solta'){ /* camiña dando brinquiños: estírase ao subir e espállase ao pousar; arrinconada, treme */
        const bob = Math.abs(ph) * (r.medo ? 3 : 2), sqx = 1 + (1 - Math.abs(ph)) * .12, sqy = 1 - (1 - Math.abs(ph)) * .1, tr = r.bloqT > .35 ? Math.sin(t * 50) * 1.2 : 0;
        const w = im.width * K * sqx, h = im.height * K * sqy; g.drawImage(im, Math.round(sx - w / 2 + tr), Math.round(sy - bob - h), Math.round(w), Math.round(h));
        /* pernas: dous trazos que se moven */ const lp = ph > 0 ? 1 : -1; R(sx - 3 + lp, sy - bob - 1, 1.2, 2 + bob, '#3a2418'); R(sx + 2 - lp, sy - bob - 1, 1.2, 2 + bob, '#3a2418');
        if (r.medo){ g.font = 'bold 8px sans-serif'; g.fillStyle = '#e0302a'; g.fillText('!', sx + 6, sy - 18 - bob); }
        if (r.bloqT > .35 && (t * 3 | 0) % 2){ R(sx - 9, sy - 16, 2, 3, '#7ac8ff'); } }
      else pintaPx(im, sx, sy, 1); }); }
    for (const p of peluches){ if (!(p.estado === 'asoma' || p.estado === 'corre' || p.estado === 'chan' || p.estado === 'levado')) continue; engade(p.x + p.y + (p.estado === 'levado' ? 1 : 0) + (p.z > 0 ? 4 : 0), () => {
      const sx = SX(p.x, p.y), sy = SY(p.x, p.y, p.z), q = p.estado === 'asoma' ? Math.min(1, ((p.t0 || 2) - p.t) * 4, p.t * 4) : 1, im = pelS(p.k);
      const tr = p.estado === 'levado' ? Math.sin(t * 40) * 1.2 : 0; g.save(); if (p.estado !== 'levado'){ g.beginPath(); g.rect(0, 0, VW, sy + 1); g.clip(); } pintaPx(p.estado === 'levado' ? pelS(p.k, true) : im, sx + tr, sy + (1 - Math.max(0, q)) * 18 * K, 1); g.restore();
      if (p.estado === 'levado' && (t * 3 | 0) % 2){ R(sx + 9, sy - 18, 2, 3, '#7ac8ff'); R(sx + 8, sy - 16, 4, 2, '#7ac8ff'); }
      if (p.estado === 'asoma' && (t * 4 | 0) % 2){ g.fillStyle = '#ffd23a'; g.font = 'bold 9px sans-serif'; g.fillText('✦', sx + 8, sy - 14); }
      if (p.estado === 'corre'){ g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; for (let i = 0; i < 3; i++){ g.beginPath(); g.moveTo(sx - 10 - i * 3, sy - 6 - i * 4); g.lineTo(sx - 16 - i * 3, sy - 6 - i * 4); g.stroke(); } } }); }
    /* antes de asomar, o escondite remexe un pouco: pista para estar atenta */
    for (const p of peluches){ if (p.estado !== 'agochado' || p.t > .9) continue; const e = ESCONDE[p.sitio]; engade(e.x + e.y + 3, () => { const sx = SX(e.x, e.y), sy = SY(e.x, e.y, e.z), a = (t * 12 | 0) % 2;
      g.strokeStyle = '#ffffff'; g.lineWidth = 1.2; for (const [dx, dy] of [[-8, -8], [8, -10], [0, -14]]){ g.beginPath(); g.arc(sx + dx + (a ? 1 : -1), sy + dy, 2.5, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.9)'; g.font = 'bold 7px sans-serif'; g.fillText('…', sx - 4, sy - 16); }); }
    for (const l of libros){ if (l.estado === 'maleta' || l.estado === 'gardado') continue; engade(l.x + l.y + (l.z > 2 ? 6 : 0), () => {
      const sx = SX(l.x, l.y), sy = SY(l.x, l.y, l.z); if (l.z > 2){ g.fillStyle = 'rgba(70,35,10,.16)'; g.beginPath(); g.ellipse(sx, SY(l.x, l.y), 6, 2.5, 0, 0, 7); g.fill(); }
      if (l.estado === 'voa'){ /* bate as tapas coma ás */ const fq = (Math.sin(t * 10 + l.r) + 1) / 2, im = libroS(l.L, 1), w = im.width * K * 1.15, h = im.height * K * 1.15 * (.55 + fq * .45);
        g.drawImage(im, Math.round(sx - w / 2), Math.round(sy - h - (1 - fq) * 2), Math.round(w), Math.round(h)); if (l.z < 34 && (t * 4 | 0) % 2){ g.strokeStyle = '#ffd23a'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(sx, sy - h / 2, w * .7, h * .9, 0, 0, 7); g.stroke(); } }
      else if (l.estado === 'cae'){ const im = libroS(l.L, 0); g.save(); g.translate(sx, sy - 6); g.rotate(l.rot || 0); g.drawImage(im, -im.width * K * .6, -im.height * K * .6, im.width * K * 1.15, im.height * K * 1.15); g.restore(); }
      else pintaPx(libroS(l.L, l.estado === 'chan' ? 1 : 0), sx, sy, 1.15); }); }
    /* Sofía */
    engade(sofia.x + sofia.y + .5, () => { const sx = SX(sofia.x, sofia.y), sy = SY(sofia.x, sofia.y);
      g.fillStyle = 'rgba(70,35,10,.25)'; g.beginPath(); g.ellipse(sx, sy, 9, 3.5, 0, 0, 7); g.fill();
      let im;
      if (S.patadaT > 0 && kick[0].complete) im = kick[S.patadaT > .25 ? 0 : 1];
      else { const anda = S.alvo || Object.values(teclas).some(Boolean); im = NPR.sprite('sofia', anda ? [0, 1, 0, 2][(t * 8 | 0) % 4] : 0, S.fin === 'case' && S.pechar ? 'risa' : undefined, 0, S.leva ? 'victoria' : undefined); }
      const k = .95 * NPR.kh('sofia'); g.save(); if (sofia.dir < 0){ g.translate(sx, 0); g.scale(-1, 1); g.translate(-sx, 0); } pintaPx(im, sx, sy + 1, k); g.restore(); });
    L.sort((a, b) => a[0] - b[0]); for (const [, f] of L) f();
    for (const q of S.parts){ const sx = SX(q.x, q.y), sy = SY(q.x, q.y, q.z), a = Math.max(0, q.t / q.t0); g.globalAlpha = a;
      if (q.tipo === 'estrela'){ g.fillStyle = q.cor; R(sx - .5, sy - 2, 1, 4, q.cor); R(sx - 2, sy - .5, 4, 1, q.cor); }
      else if (q.tipo === 'chispa'){ R(sx - .5, sy - .5, 1.5, 1.5, q.cor); }
      else { g.fillStyle = q.cor; g.beginPath(); g.arc(sx, sy, 1.5 + (1 - a) * 2.5, 0, 7); g.fill(); } }
    g.globalAlpha = 1;
    for (const v of S.voosM){ const q = Math.min(1, v.t), x = v.x0 + (MALETA.x - v.x0) * q, y = v.y0 + (MALETA.y - v.y0) * q, z = 30 + Math.sin(q * Math.PI) * 26 - q * 22; pintaPx(v.img, SX(x, y), SY(x, y, z), 1 - q * .3); }
    /* farolillo azul colgado do teito */
    { const bal = Math.sin(t * .8) * 1.2, sx = SX(120, 100) + bal, sy = SY(120, 100, 104), rx = 11 * K * 1.5, ry = 10 * K * 1.5; R(sx - bal, sy - 40, 1, 40 - ry, '#9a9ea8');
      g.fillStyle = '#8ad8e8'; g.beginPath(); g.ellipse(sx, sy, rx, ry, 0, 0, 7); g.fill(); g.strokeStyle = '#6ab8d0'; g.lineWidth = .6; for (const k of [-.6, -.2, .2, .6]){ g.beginPath(); g.ellipse(sx, sy + k * ry, rx * Math.sqrt(1 - k * k), ry * .12, 0, 0, 7); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(sx - rx * .35, sy - ry * .35, rx * .3, ry * .3, 0, 0, 7); g.fill(); R(sx - 2, sy - ry - 1, 4, 2, '#e8e8e8'); R(sx - 2, sy + ry - 1, 4, 2, '#e8e8e8');
      /* as chaves de adorno que colgan */ for (const [dx, l] of [[rx * .7, 10], [rx * .9, 16]]){ const kx = sx + dx + Math.sin(t * 1.3 + l) * 1, ky = sy - ry * .2 + l; R(sx + dx, sy - ry * .2, .6, l - 2, '#c8c8c8'); g.strokeStyle = '#c9a24a'; g.lineWidth = 1; g.beginPath(); g.arc(kx, ky, 1.6, 0, 7); g.stroke(); R(kx - .4, ky + 1.5, 1, 4, '#c9a24a'); R(kx + .4, ky + 4, 1.4, .8, '#c9a24a'); } }
    /* po que flota na luz e unha viñeta suave nos bordos */
    { const hs = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }; g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 36; i++){ const ph = (t * (.012 + hs(i) * .02) + hs(i + 9)) % 1, x0 = SX(40 + hs(i + 3) * 140, 60 + hs(i + 5) * 150), y0 = SY(40 + hs(i + 3) * 140, 60 + hs(i + 5) * 150, 10 + ph * 70), a = Math.sin(ph * Math.PI) * (.3 + .3 * Math.sin(t * 2 + i));
        g.fillStyle = `rgba(255,240,200,${a})`; g.fillRect(x0 + Math.sin(t * .6 + i) * 4, y0, 1.1, 1.1); } g.restore();
      const vg = g.createRadialGradient(VW / 2, H * .55, Math.min(VW, H) * .35, VW / 2, H * .55, Math.max(VW, H) * .75); vg.addColorStop(0, 'rgba(30,15,20,0)'); vg.addColorStop(1, 'rgba(30,15,20,.3)'); g.fillStyle = vg; g.fillRect(0, 0, VW, H); }
    /* alvo marcado */
    if (S.alvo && S.alvo.tipo === 'chan'){ const sx = SX(S.alvo.x, S.alvo.y), sy = SY(S.alvo.x, S.alvo.y); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(sx, sy, 7, 3, 0, 0, 7); g.stroke(); }
    /* Isidro na porta ao final */
    if (S.fin === 'case'){ const im2 = NPR.sprite('isidro', 0, S.pechar ? 'risa' : 'susto');
      pintaPx(im2, SX(48, 7), SY(48, 7), NPR.kh('isidro')); }
    /* posición dos globos */
    const pon = (q, x, y, z) => { const el = FALA[q]; if (el){ el.style.left = Math.max(22, Math.min(78, SX(x, y) / VW * 100)) + '%'; el.style.top = Math.max(14, SY(x, y, z) / H * 100) + '%'; } };
    pon('sofia', sofia.x, sofia.y, 52); pon('isidro', 48, 7, 84);
  }

  /* ================= encaixar, bucle e final ================= */
  const encaixar = () => {
    if (!document.body.classList.contains('xogando')){ lenzo.style.width = lenzo.style.height = ''; return; }
    const w = pant.clientWidth, h = pant.clientHeight; if (!w || !h) return;
    const nh = Math.round(Math.max(320, Math.min(620, 300 * h / w))), nw = Math.round(Math.max(300, Math.min(640, nh * w / h)));
    if (nw !== VW || nh !== H){ VW = nw; H = nh; cv.width = VW * 2; cv.height = H * 2; cv.style.aspectRatio = VW + '/' + H; }
    /* o cuarto énchese ao alto; se non cabe ao ancho, a cámara vai por zonas (queda quieta e só corre ao cambiar de zona) */
    K = Math.max(Math.min((VW - 16) / (RX + RY), (H - 50) / ((RX + RY) / 2 + PA)), Math.min(1.35, (H - 60) / ((RX + RY) / 2 + PA)));
    CY = Math.round((H - ((RX + RY) / 2 + PA) * K) / 2 + PA * K + 10); zona = -1; camX = null;
    const lw = Math.min(w, h * VW / H); lenzo.style.width = Math.floor(lw) + 'px'; lenzo.style.height = Math.floor(lw * H / VW) + 'px';
  };
  const roP = new ResizeObserver(encaixar); roP.observe(pant); addEventListener('resize', encaixar); encaixar();
  let pausa = false; const vis = () => { pausa = document.hidden; }; document.addEventListener('visibilitychange', vis);
  function rematar(ok){
    if (S.fin === true) return; S.fin = true; limpar();
    if (!ok){ const falta = N.roupa.filter(k => !S.enMaleta.includes(k)).length + (S.peluche ? 0 : 1) + (S.libro ? 0 : 1);
      api.fin({ok: false, titulo: 'Isidro entrou e a maleta está sen facer!', detalle: [`Faltaban ${falta} cousas por meter`, 'Proba outra vez, que a tía Áurea agarda!']}); return; }
    const tirado = libros.filter(l => l.estado === 'chan').length + peluches.filter(p => p.estado === 'chan').length;
    const puntos = Math.round(300 + S.pts + Math.max(0, N.tempo - S.t) * 6 + S.ordenados * 40 - tirado * 30);
    api.fin({ok: true, puntos: Math.max(0, puntos), titulo: 'A maleta de Sofía está feita!', detalle: [`Libro: «${S.libro.L.t}»`, `Peluche: ${S.peluche.n}`, ...(S.extras.length > 2 ? ['E unha cousa máis na maleta! +90'] : []), `Cousas gardadas no seu sitio: ${S.ordenados}`, `Tempo que sobrou: ${Math.round(N.tempo - S.t)} s`]});
  }
  let run = true, raf = 0, last = 0;
  function loop(ts){
    if (!run) return;
    const dt = Math.min(.05, last ? (ts - last) / 1000 : 0); last = ts;
    if (!pausa) actualizar(dt);
    debuxar(ts / 1000);
    raf = requestAnimationFrame(loop);
  }
  function limpar(){ run = false; cancelAnimationFrame(raf); roP.disconnect(); removeEventListener('resize', encaixar); removeEventListener('keydown', kd); removeEventListener('keyup', kd); document.removeEventListener('visibilitychange', vis); }
  aviso('Fai a maleta! Toca a roupa que foxe, os peluches que asoman e os libros que voan', '', 3.4);
  setTimeout(() => fala('sofia', 'A roupa está viva!', 1.6), 1200);
  hud(); raf = requestAnimationFrame(loop);
  return {stop: limpar};
};
NP.xogos[6].axuda = 'Sofía vai durmir á casa da tía Áurea, pero o seu cuarto está enfeitizado: a roupa camiña soa e foxe, os peluches agóchanse (debaixo da cama, no armario, na butaca, no cesto…) e só asoman un momentiño, e os libros voan en círculos. <b>Toca o chan</b> para que Sofía camiñe e <b>toca as cousas</b> para ir por elas: a roupa hai que arrinconala, os peluches hai que collelos mentres asoman e os libros tíranse cunha <b>patada de taekwondo</b> cando pasan preto. O que collas lévao Sofía á maleta, que está aberta enriba da alfombra do león. Na maleta vai <b>toda a roupa da lista</b>, <b>un peluche</b> e <b>un libro</b>, e aínda queda sitio para <b>unha cousa máis</b> (outro peluche ou outro libro), que dá puntos extra. O que xa non colla, gárdao no seu sitio (os libros no andel branco e os peluches no cesto azul ou na estantería vermella). Cando estea todo, toca a maleta para pechala antes de que Isidro entre a buscala. No ordenador tamén podes camiñar coas frechas.';
NP.xogos[6].niveis = {facil: 'Pixama, camiseta e calcetíns, e bastante tempo', normal: 'Cinco pezas de roupa, e a maleta ábrese soa de cando en vez', dificil: 'Sete cousas, roupa máis rápida, e a maleta ábrese a miúdo'};
}

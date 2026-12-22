/* Nadal Pixel — escena da cabeceira: Trivi en Noiteboa coa familia chegando */
window.NPE = {};
{
const ORDE = ['aurita', 'isidro', 'isa', 'sofia', 'aurea', 'guillermo', 'veronica', 'adrian', 'alfonso', 'iris', 'atenea', 'leo'];
const H = 150;
let sprites = null;
/* logo do xogo en pixel art (1 píxel do debuxo = 1 píxel do lenzo a dobre resolución) */
const LOGO = new Image();
let cvUlt = null;
LOGO.onload = () => { if (cvUlt && cvUlt.isConnected) debuxar(cvUlt, 0); };
LOGO.src = 'img/logo-pixel.png';
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* Árbore de Nadal: máis baixa có teito, base á altura da casa, con adornos */
function arbore(mk, AW, AH){
  return mk(AW, AH, (R) => {
    const c = AW / 2, nt = 4, th = Math.round((AH - 12) / (nt * .78 + .22));
    R(c - 8, AH - 12, 16, 12, '#6b3a22'); R(c - 8, AH - 12, 5, 12, '#8a4f2c');
    const tiers = [];
    for (let i = 0; i < nt; i++){
      const y0 = Math.round(i * th * .78), h = th, wT = AW * (i ? .16 + .17 * i : .04), wB = AW * (.37 + .21 * i);
      tiers.push({y0, h, wT, wB});
      for (let r = 0; r < h; r++){
        const w = Math.round(wT + (wB - wT) * r / (h - 1)), x = Math.round(c - w / 2), y = y0 + r;
        const base = r > h - 4 ? '#1f5c33' : '#2c7a44';
        R(x, y, w, 1, base);
        R(x, y, Math.max(1, Math.round(w * .28)), 1, r > h - 4 ? '#2c7a44' : '#3d9a55');
        R(x + w - Math.max(1, Math.round(w * .22)), y, Math.max(1, Math.round(w * .22)), 1, '#1f5c33');
      }
      for (let k = 0; k < 8; k++){ const x = Math.round(c - wB / 2 + 4 + k * (wB - 8) / 7); R(x, y0 + h - 1, 3, 1, '#1a4a2a'); }
    }
    /* espumillón dourado en curva en cada piso */
    tiers.forEach(({y0, h, wT, wB}, i) => {
      const yy = y0 + h * .62, w = wT + (wB - wT) * .62;
      for (let x = -w / 2 + 3; x < w / 2 - 3; x++){
        const y = Math.round(yy + Math.sin((x / w) * Math.PI) * -3 + (x / w) * 6 * (i % 2 ? 1 : -1));
        R(Math.round(c + x), y, 1, 2, (x | 0) % 3 ? '#f2c14e' : '#fff0a0');
      }
    });
    /* bolas de Nadal */
    const cores = ['#e8303a', '#2f6ae8', '#f2c14e', '#e84aa8', '#f4f4f4'];
    let n = 0;
    tiers.forEach(({y0, h, wT, wB}, i) => {
      const filas = [.35, .85];
      filas.forEach((f, fi) => {
        const w = wT + (wB - wT) * f, cuantas = Math.max(2, Math.round(w / 22));
        for (let k = 0; k < cuantas; k++){
          const x = Math.round(c - w / 2 + (k + .5 + (fi ? .5 : 0) * .5) * w / cuantas), y = Math.round(y0 + h * f);
          if (x < c - w / 2 + 3 || x > c + w / 2 - 6) continue;
          const col = cores[n++ % cores.length];
          R(x, y - 1, 4, 5, col); R(x - 1, y, 6, 3, col); R(x + 1, y - 3, 2, 2, '#c9a24a');
          R(x, y, 2, 1, '#ffffff'); R(x + 3, y + 2, 2, 2, 'rgba(0,0,0,.25)');
        }
      });
    });
    /* agasallos ao pé */
    const reg = (x, w, h, col, lazo) => { R(x, AH - h, w, h, col); R(x + (w >> 1) - 1, AH - h, 3, h, lazo); R(x, AH - h + (h >> 1) - 1, w, 2, lazo); R(x + (w >> 1) - 3, AH - h - 3, 3, 3, lazo); R(x + (w >> 1) + 1, AH - h - 3, 3, 3, lazo); };
    reg(Math.round(c - 34), 16, 12, '#e8303a', '#f2c14e'); reg(Math.round(c - 18), 10, 8, '#2f6ae8', '#ffffff');
    reg(Math.round(c + 10), 14, 10, '#f2c14e', '#e8303a'); reg(Math.round(c + 24), 12, 14, '#5cc28a', '#e84aa8');
  }, null);
}
/* letras: 4x5 para o rótulo, 3x5 para as bolas */
const F4 = {N:'1001110110111001', A:'01101001111110011001', D:'11101001100110011110', L:'10001000100010001111', P:'11101001111010001000', I:'111010010010111', X:'10011001011010011001', E:'11111000111010001111'};
const F4w = {I: 3};
const F3w = {N: 4, M: 5};
const F3 = {V:'101101101101010', B:'110101110101110', M:'1000111011101011000110001', E:'111100110100111', D:'110101101101110', I:'111010010010111', C:'011100100100011', 'Ó':'010101101101010', N:'10011101101110011001', A:'010101111101101', S:'011100010001110', T:'111010010010010', R:'110101110101101', L:'100100100100111', O:'010101101101010'};
function rotulo(g, txt, cx, y, esc, cor, sombra){
  const ws = [...txt].map(ch => ch === ' ' ? 3 : (F4w[ch] || 4));
  const total = ws.reduce((a, w) => a + w + 1, -1) * esc;
  let x = Math.round(cx - total / 2);
  [...txt].forEach((ch, i) => {
    const w = ws[i], gl = ch === 'N' ? '10011101101110011001' : F4[ch];
    if (gl) for (let j = 0; j < gl.length; j++) if (gl[j] === '1'){
      const px = x + (j % w) * esc, py = y + Math.floor(j / w) * esc;
      g.fillStyle = sombra; g.fillRect(px + 1, py + 1, esc, esc); g.fillStyle = cor; g.fillRect(px, py, esc, esc);
    }
    x += (w + 1) * esc;
  });
  return total;
}
function letras(g, txt, cx, y, e, cor, sombra){
  const total = [...txt].reduce((a, ch) => a + 3 * e + e, -e);
  let x = Math.round(cx - total / 2);
  for (const ch of txt){ const gl = F3[ch]; if (gl) for (let j = 0; j < 15; j++) if (gl[j] === '1'){ const px = x + (j % 3) * e, py = y + Math.floor(j / 3) * e; g.fillStyle = sombra; g.fillRect(px + 1, py + 1, e, e); g.fillStyle = cor; g.fillRect(px, py, e, e); } x += 4 * e; }
}
function bolas(g, txt, cx, y, t, pas){
  const larg = ch => ch === ' ' ? 2 : (F3w[ch] || 3);
  const gap = pas === 2 ? 2 : 2;
  const total = [...txt].reduce((a, ch) => a + larg(ch) * pas + gap, -gap);
  let x = Math.round(cx - total / 2), n = 0;
  for (const ch of txt){
    const cw = larg(ch), gl = F3[ch], b = pas === 2 ? 2 : 3;
    if (ch === 'Ó'){ g.fillStyle = '#ffe680'; g.fillRect(x + 2 * pas, y - pas - 1, b - 1, b - 1); }
    if (gl) for (let j = 0; j < gl.length; j++) if (gl[j] === '1'){
      const bx = x + (j % cw) * pas, by = y + Math.floor(j / cw) * pas, k = (n++ * 5 + Math.floor(t * 4)) % 11;
      g.fillStyle = 'rgba(10,40,20,.55)'; g.fillRect(bx + 1, by + 1, b, b);
      g.fillStyle = k === 0 ? '#ffffff' : k === 5 ? '#ffe680' : '#f6c21c'; g.fillRect(bx, by, b, b);
      g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(bx, by, 1, 1);
    }
    x += cw * pas + gap;
  }
}
function casa(mk, w){
  return mk(w, 66, (R) => {
    const P = (x, y, c) => R(x, y, 1, 1, c);
    const pa = '#efe6d4', paD = '#d8ccb6', te = '#c4572e', teD = '#9a3f20', gr = '#a8a49a', grD = '#8a867c';
    R(4, 0, w - 8, 3, teD); R(2, 3, w - 4, 6, te); R(2, 8, w - 4, 1, teD);
    for (let x = 3; x < w - 3; x += 3){ R(x, 3, 1, 5, teD); R(x + 1, 3, 1, 1, '#e07a4a'); }   // tellas
    for (let x = 5; x < w - 5; x += 3) R(x, 1, 1, 1, '#b8502a');
    R(4, 9, w - 8, 49, pa); R(w - 6, 9, 2, 49, paD); R(4, 9, w - 8, 2, paD);
    for (let i = 0; i < w * 1.2; i++){ const x = 5 + Math.floor(rnd(i * 3.1 + 7) * (w - 12)), y = 12 + Math.floor(rnd(i * 5.3 + 1) * 38); R(x, y, 1 + (i % 3 === 0), 1, i % 2 ? '#e6dcc6' : '#f6f0e2'); }   // revoco
    R(2, 52, w - 4, 14, gr); for (let x = 2; x < w - 2; x += 6) R(x, 52 + (x % 12 ? 0 : 6), 1, 7, grD); R(2, 58, w - 4, 1, grD);
    /* a porta vai o máis á dereita posible; as xanelas repártense polo resto */
    const px = w - 24, fiestra = (x, y) => { R(x - 1, y - 1, 12, 13, '#f8f0dc'); R(x, y, 10, 11, '#5a3a22'); R(x + 1, y + 1, 8, 9, '#ffd76a'); R(x + 1, y + 1, 3, 9, '#ffe9a6'); R(x + 5, y + 1, 1, 9, '#5a3a22'); R(x + 1, y + 5, 8, 1, '#5a3a22');
      R(x + 1, y + 1, 1, 9, '#e8925a'); R(x + 8, y + 1, 1, 9, '#e8925a'); R(x + 2, y + 1, 1, 3, '#ffc088'); R(x + 7, y + 1, 1, 3, '#ffc088');   // cortinas
      R(x + 3, y + 2, 1, 2, '#fff8d8'); R(x + 6, y + 6, 1, 2, '#fff8d8');                                               // reflexos
      R(x - 1, y + 11, 12, 1, paD); R(x - 2, y + 11, 14, 1, '#c8b89a'); };
    for (let x = 9; x + 10 <= w - 7; x += 16){ fiestra(x, 14); if (x + 10 < px - 8) fiestra(x, 32); }
    R(px - 1, 39, 16, 1, '#c8b89a'); R(px, 40, 14, 26, '#6b3a22'); R(px + 1, 41, 12, 25, '#8a4a2a');
    for (let x = px + 2; x < px + 13; x += 3) R(x, 42, 1, 23, '#7a4024');   // táboas
    R(px + 2, 56, 10, 1, '#6b3a22'); R(px + 10, 52, 2, 2, '#f2c14e'); P(px + 10, 52, '#fff0a0');
    /* coroa de Nadal con lazo */
    R(px + 3, 43, 8, 8, '#1f5c33'); R(px + 4, 43, 6, 1, '#3d9a55'); R(px + 3, 44, 1, 6, '#2c7a44'); R(px + 5, 45, 4, 4, '#8a4a2a');
    P(px + 4, 45, '#e8303a'); P(px + 9, 44, '#e8303a'); P(px + 9, 48, '#f2c14e'); P(px + 4, 49, '#f2c14e');
    R(px + 6, 50, 2, 2, '#c42a2a'); P(px + 5, 51, '#e8303a'); P(px + 8, 51, '#e8303a');
    /* farol á beira da porta */
    R(px - 6, 44, 4, 1, '#2a2226'); R(px - 7, 45, 6, 6, '#2a2226'); R(px - 6, 46, 4, 4, '#ffd76a'); R(px - 6, 46, 2, 2, '#fff6c8'); R(px - 5, 51, 2, 1, '#2a2226');
    R(px - 4, 24, 22, 3, '#8f5428'); R(px - 3, 21, 20, 4, '#b8743a'); R(px - 3, 21, 20, 1, '#d89a5a');
    for (let x = px - 3; x < px + 17; x += 2) P(x, 23, '#8f5428');
  }, null);
}
const esc2 = c => '#7a5e34';
const perfilX = (pf, y) => { let x = pf[0][0]; for (const [x0, y0] of pf) if (y >= y0) x = x0; return x; };
/* Cambados ao fondo: a ría, as casas da vila e a torre de San Sadurniño á esquerda */
function cambados(g, W, t){
  const F = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  F(0, 100, W, 8, '#4a6ab0'); for (let x = 0; x < W; x += 9) F(x + (x % 18 ? 2 : 5), 103 + (x % 27 ? 0 : 2), 4, 1, '#7a9ad8');
  /* casas baixas da vila, con tellados e xanelas acesas */
  for (let x = 34, i = 0; x < W; i++){
    const w = 12 + Math.floor(rnd(i * 5 + 9) * 12), h = 8 + Math.floor(rnd(i * 5 + 4) * 9), y = 106 - h;
    const c = i % 3 ? '#7884b4' : '#8a90bc';
    F(x, y, w, h + 2, c); F(x, y, w, 1, '#a8b0d8'); F(x - 1, y - 2, w + 2, 2, i % 2 ? '#8a5a5a' : '#9a6458');
    for (let k = 0; k < w - 4; k += 5) if (rnd(i * 13 + k) > .35) F(x + 2 + k, y + 3, 2, 2, ((t * .5 | 0) + i + k) % 9 ? '#ffd76a' : '#fff0b0');
    if (rnd(i * 3 + 1) > .75){ F(x + (w >> 1) - 2, y - 8, 4, 6, c); F(x + (w >> 1) - 3, y - 9, 6, 1, '#a8b0d8'); }   // torre ou campanario
    x += w + 1 + Math.floor(rnd(i * 7 + 2) * 3);
  }
  /* torre de San Sadurniño: un pano alto de pedra dourada, esborrallado en chanzos pola esquerda, nas rochas a pé do mar */
  F(0, 101, 34, 4, '#8a7448'); F(2, 99, 26, 3, '#a08a58'); F(26, 100, 8, 2, '#7a6440');      // rochas con algas
  F(0, 104, 36, 1, '#c8a050');
  const o = W < 300 ? -4 : 2, T = (x, y, w, h, c) => F(x + o, y, w, h, c);
  const p = '#c49a58', pl = '#dcb878', pd = '#8e6c3c', pn = '#d0802a', pe = '#4a3a30', ol = '#5a4028';
  /* perfil (esquerda de cada tramo): pano alto e estreito arriba, chanzos grandes na metade de abaixo */
  const perfil = [[13, 35], [12, 41], [13, 46], [12, 52], [11, 58], [9, 62], [9, 64], [7, 67], [6, 71], [4, 75], [3, 79], [1, 84], [0, 89], [-2, 94]];
  const tramo = k => [perfil[k][0], perfil[k][1], k + 1 < perfil.length ? perfil[k + 1][1] : 99];
  for (let k = 0; k < perfil.length; k++){ const [x0, y0, y1] = tramo(k); T(x0 - 1, y0 - 1, 25 - x0, y1 - y0 + 1, ol); }
  for (let k = 0; k < perfil.length; k++){ const [x0, y0, y1] = tramo(k); T(x0, y0, 23 - x0, y1 - y0, p);
    const ant = k ? perfil[k - 1][0] : 23; if (ant > x0) T(x0, y0, ant - x0, 1, pl); T(x0, y0, 1, y1 - y0, pl); }
  T(12, 33, 6, 2, ol); T(13, 34, 4, 2, p); T(18, 34, 6, 2, ol); T(19, 35, 4, 1, p);                // remate esborrallado
  T(19, 36, 4, 63, pd); T(23, 34, 1, 65, ol);                                                     // cara en sombra
  for (let y = 38; y < 99; y += 3) for (let x = ((y / 3 | 0) % 2) * 2 - 2; x < 19; x += 4) if (x >= perfilX(perfil, y) + 1) T(x, y, 3, 1, pd);   // cachotería
  for (const [x, y] of [[15, 42], [13, 60], [16, 74], [6, 82], [20, 88], [10, 70], [3, 92], [21, 52]]) T(x, y, 2, 2, pn);   // liques laranxa
  T(15, 48, 2, 3, pe); T(20, 58, 2, 3, pe);                                                       // ocos
  /* reflexo na auga */
  g.fillStyle = 'rgba(220,190,120,.32)'; g.fillRect(6 + o, 105, 17, 2); g.fillRect(12 + o, 107, 11, 1);
}
function luces(g, x0, x1, y, t){
  const C = ['#ff4a3a', '#ffd34d', '#5fd38a', '#5fb8ff'];
  for (let x = x0, i = 0; x < x1; x += 5, i++){ g.fillStyle = '#3a6a2a'; g.fillRect(x, y + (i % 2), 5, 1); g.fillStyle = C[(i + (t | 0)) % 4]; g.fillRect(x + 2, y + 1 + (i % 2), 2, 2); }
}
function debuxar(cv, t){
  const g = cv.getContext('2d'), W = cv.width / 2;
  g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false;
  if (!sprites) sprites = {};
  if (!sprites['casa' + W]) sprites['casa' + W] = NPR.x2(casa(NPR.mk, W < 300 ? 60 : Math.min(96, Math.max(70, W * .22 | 0))));
  const ceo = ['#3a62c8', '#4a74d6', '#5e88e2', '#7aa0ec'];
  ceo.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 20, W, 20); });
  g.fillStyle = '#9ab6f2'; g.fillRect(0, 80, W, 10); g.fillStyle = '#f2b6c6'; g.fillRect(0, 90, W, 20);
  /* trama entre as bandas do ceo, para un degradado suave */
  const bandas = [[20, '#4a74d6'], [40, '#5e88e2'], [60, '#7aa0ec'], [80, '#9ab6f2'], [90, '#f2b6c6']];
  for (const [yb, c] of bandas){ g.fillStyle = c; for (let x = 0; x < W; x += 2){ g.fillRect(x, yb - 2, 1, 1); g.fillRect(x + 1, yb - 1, 1, 1); g.fillRect(x, yb - 1, 1, 1); } }
  for (let i = 0; i < W / 6; i++){ const x = Math.floor(rnd(i * 3 + 1) * W), y = Math.floor(rnd(i * 3 + 2) * 72), on = ((i + (t * 2 | 0)) % 7) > 0; if (on){ g.fillStyle = i % 5 ? '#e8eeff' : '#fff6c0'; g.fillRect(x, y, 1, 1); } }
  { const lx = 20, ly = 14;   // lúa crecente con halo
    g.fillStyle = 'rgba(255,246,200,.10)'; g.beginPath(); g.arc(lx, ly, 13, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,246,200,.16)'; g.beginPath(); g.arc(lx, ly, 9, 0, 7); g.fill();
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++){ if (x * x + y * y > 38) continue; if ((x - 3) ** 2 + (y - 2) ** 2 < 26) continue;
      g.fillStyle = x + y < -4 ? '#fffbe6' : (x * 7 + y * 3) % 5 === 0 ? '#e8dca0' : '#fff2b8'; g.fillRect(lx + x, ly + y, 1, 1); } }
  g.fillStyle = '#7a8ab8'; for (let x = 0; x < W; x += 2) g.fillRect(x, 88 - Math.round(4 * Math.sin(x / 31 + 2) + 3 * Math.sin(x / 13)), 2, 30);   // montes ao lonxe
  for (let x = 0; x < W; x += 2){ const y = 92 - Math.round(5 * Math.sin(x / 23) + 3 * Math.sin(x / 9)); g.fillStyle = '#5a8a6a'; g.fillRect(x, y, 2, 30); g.fillStyle = '#7aa88a'; g.fillRect(x, y, 2, 1); }
  cambados(g, W, t);
  for (let y = 108; y < H; y += 6) for (let x = 0; x < W; x += 6){ g.fillStyle = ((x + y) / 6) % 2 ? '#5cbf4a' : '#66c955'; g.fillRect(x, y, 6, 6); }
  g.fillStyle = '#4aa83a'; g.fillRect(0, 108, W, 1);
  for (let i = 0; i < W / 5; i++){ const x = Math.floor(rnd(i * 2.7 + 4) * W), y = 110 + Math.floor(rnd(i * 4.1 + 2) * (H - 112)); g.fillStyle = i % 3 ? '#4aa83a' : '#7ad868'; g.fillRect(x, y, 1, 2); g.fillRect(x + 1, y - 1, 1, 2); g.fillRect(x + 2, y, 1, 2); }
  const casaS = sprites['casa' + W], cx = W < 300 ? W - casaS.width - 2 : W - casaS.width - Math.max(8, W * .05 | 0);
  g.drawImage(casaS, cx, H - casaS.height - 6);
  luces(g, cx + 8, cx + casaS.width - 8, H - casaS.height + 16, t * 2);
  const porta = cx + casaS.width - 34;
  g.fillStyle = '#e8d6a8'; g.fillRect(0, H - 16, porta + 16, 10); g.fillStyle = '#f4e6c0'; g.fillRect(0, H - 16, porta + 16, 1);
  g.fillStyle = '#cdb888'; for (let x = 2; x < porta + 12; x += 7) g.fillRect(x, H - 16 + (x % 14 ? 3 : 6), 3, 1);
  g.fillStyle = '#b8a070'; g.fillRect(0, H - 7, porta + 16, 1);
  { const gx = porta + 6, gr = g.createRadialGradient(gx, H - 12, 2, gx, H - 12, 34); gr.addColorStop(0, 'rgba(255,214,120,.45)'); gr.addColorStop(1, 'rgba(255,214,120,0)'); g.fillStyle = gr; g.fillRect(gx - 36, H - 46, 72, 46); }
  /* medidas da casa: teito, xanelas e base */
  const casaTop = H - casaS.height - 6, casaBase = H - 6, teito = casaTop + 26;
  const camino = H - 16;
  /* a árbore vai á dereita, diante da esquina de Trivi, e o logo queda entre a torre e a árbore */
  const estreito = W < 300;
  const AW = estreito ? Math.min(84, Math.max(64, cx - 64)) : Math.min(W >= 360 ? 100 : 90, Math.max(76, cx - 34 - 8)), AH = camino - teito - 4;
  const arb = sprites['arb' + AW + 'x' + AH] || (sprites['arb' + AW + 'x' + AH] = arbore(NPR.mk, AW, AH));
  const ax = Math.round(cx - AW + AW * (estreito ? .26 : .2)), ay = camino - arb.height + 1;
  g.drawImage(arb, ax, ay);
  /* rótulo azul "TRIVI" baixo o balcón */
  { const pxc = porta, ty = casaTop + 56, tw2 = 44;
    g.fillStyle = '#1a2c5a'; g.fillRect(pxc - tw2 / 2 - 1, ty - 1, tw2 + 2, 16);
    g.fillStyle = '#2f5ab8'; g.fillRect(pxc - tw2 / 2, ty, tw2, 14); g.fillStyle = '#4a78d8'; g.fillRect(pxc - tw2 / 2, ty, tw2, 1);
    letras(g, 'TRIVI', pxc, ty + 2, 2, '#ffd84a', '#14204a'); }
  const tc = ax + arb.width / 2;
  /* estrela */
  const brilla = (t * 2 | 0) % 2;
  g.fillStyle = '#a8741a'; g.fillRect(tc - 1, ay - 7, 4, 14); g.fillRect(tc - 6, ay - 2, 14, 4);
  g.fillStyle = brilla ? '#fff2a0' : '#f2c14e'; g.fillRect(tc - 1, ay - 6, 2, 12); g.fillRect(tc - 5, ay - 1, 12, 2); g.fillRect(tc - 3, ay - 3, 6, 6);
  /* luces que escintilan na árbore */
  const LZ = ['#ff4a3a', '#ffd34d', '#5fd8ff', '#ff7ad0'];
  for (let i = 0; i < 26; i++){ const fx = rnd(i * 7 + 3), fy = .15 + rnd(i * 7 + 5) * .72, w = arb.width * (.12 + fy * .8), x = Math.round(tc + (fx - .5) * w), y = Math.round(ay + fy * (arb.height - 16));
    if (((t * 3 | 0) + i) % 3){ g.fillStyle = LZ[i % 4]; g.fillRect(x, y, 2, 2); } }
  /* logo "Nadal Pixel" entre a torre de San Sadurniño e a árbore */
  if (LOGO.complete && LOGO.naturalWidth){
    const x0 = estreito ? 21 : 31, x1 = ax - 1;
    /* no ordenador pode medrar ata uns 84 de alto se hai sitio; no móbil, como moito a tamaño natural */
    const maxW = estreito ? LOGO.naturalWidth / 2 : 84 * LOGO.naturalWidth / LOGO.naturalHeight;
    const lw = Math.min(maxW, x1 - x0 - (estreito ? 0 : 6)), lh = lw * LOGO.naturalHeight / LOGO.naturalWidth;
    const lx = Math.round(((x0 + x1) / 2 - lw / 2) * 2) / 2, ly = Math.max(3, Math.round((91 - lh) * 2) / 2);
    g.imageSmoothingEnabled = lw < LOGO.naturalWidth / 2; g.imageSmoothingQuality = 'high';
    g.drawImage(LOGO, lx, ly, lw, lh);
    g.imageSmoothingEnabled = false;
  }
  const n = ORDE.length, paso = (porta - 4 - 30) / (n - 1), dobre = paso < 30;
  const capas = [];
  const sX = i => 4 + i * paso, sY = i => H - 7 - (dobre && i % 2 ? 5 : 0);
  const dtF = fila.ult == null || !t ? 0 : Math.min(.2, Math.max(0, t - fila.ult)); fila.ult = t;
  if (t){
    fila.prox -= dtF;
    if (fila.prox <= 0){ const o = fila.orde, id = o[Math.random() * o.length | 0]; mover(o, id, Math.random() * o.length | 0); fila.prox = 6 + Math.random() * 6; fila.regra = 2.2; }
    if (fila.regra != null){ fila.regra -= dtF; if (fila.regra <= 0){ fila.regra = null; regras(fila.orde); } }
  }
  fila.orde.forEach((id, i) => {
    if (fila.x[id] == null || !t){ fila.x[id] = sX(i); fila.y[id] = sY(i); }
    const dx = sX(i) - fila.x[id], anda = Math.abs(dx) > .5;
    if (anda){ const p = Math.sign(dx) * Math.min(Math.abs(dx), 42 * dtF); fila.x[id] += p; }
    fila.y[id] += (sY(i) - fila.y[id]) * Math.min(1, dtF * 4);
    const x = Math.round(fila.x[id]), io = ORDE.indexOf(id);
    const fr = t === 0 ? 0 : ((t * (anda ? 7 : 4) | 0) + io) % 4;
    let pe = fr === 1 ? 1 : fr === 3 ? 2 : 0, expr, pose, sube = 0, escabelo = null, fb = 0;
    const yb = Math.round(fila.y[id]);
    /* animacións especiais de cando en vez */
    if (t && !anda){
      if (id === 'aurita'){ const c = t % 6.5; if (c > 3.2 && c < 4.6){ pose = 'bolsoArriba'; pe = 0; expr = 'berro'; fb = (t * 6 | 0) % 4; } }
      if (id === 'sofia'){ const c = t % 4.3; if (c < .45){ expr = 'chisca'; } }
      if (id === 'atenea'){
        const c = t % 8;
        if (c > 2 && c < 5.6){
          const ap = Math.min(1, (c - 2) / .3), sx = x + 9;
          const ty = yb - Math.round(7 * ap) + 1;
          escabelo = () => { g.fillStyle = 'rgba(40,80,30,.3)'; g.fillRect(sx - 1, yb - 1, 18, 3);
          g.fillStyle = '#4a2c20'; g.fillRect(sx - 1, ty - 1, 18, 4); g.fillRect(sx, ty + 2, 3, yb - ty); g.fillRect(sx + 13, ty + 2, 3, yb - ty);
          g.fillStyle = '#c8803a'; g.fillRect(sx, ty, 16, 2); g.fillStyle = '#e8a05a'; g.fillRect(sx, ty, 16, 1);
          g.fillStyle = '#a8642a'; g.fillRect(sx + 1, ty + 2, 1, yb - ty - 1); g.fillRect(sx + 14, ty + 2, 1, yb - ty - 1); };
          if (c > 2.5 && c < 5.2){ sube = 7; pe = 0; expr = 'berro'; pose = 'brazoArriba'; fb = (t * 6 | 0) % 4; }
        }
      }
    }
    const sp = NPR.sprite(id, pe, expr, fb, pose);
    capas.push({yb, f: () => {
      if (escabelo) escabelo();
      if (!sube){ const k = NPR.kw(id); g.fillStyle = 'rgba(40,60,30,.32)'; g.beginPath(); g.ellipse(x + 17, yb, 9 * k + 2, 2.5, 0, 0, 7); g.fill(); }
      NPR.pinta(g, sp, id, x + 17, yb + 1 - sube);
      if (id === NPE.coroa) coroa(g, sp, id, x + 17, yb + 1 - sube, t);
    }});
  });
  /* os de atrás primeiro: quen está diante tápaos, nunca ao revés */
  capas.sort((a, b) => a.yb - b.yb).forEach(c => c.f());
}
/* ovo de Pascua: quen ten a mellor marca da familia en «Batería infinita» (fase 7) leva unha coroa dourada */
const topoCache = {};
function topo(sp, id){   /* primeira fila con píxeles do sprite (o alto do pelo), en fracción da altura */
  if (topoCache[id] != null) return topoCache[id];
  let f = .04; try { const c = sp.getContext ? sp : null; if (c){ const d = c.getContext('2d').getImageData(0, 0, sp.width, sp.height).data;
    fila: for (let y = 0; y < sp.height; y++) for (let x = 0; x < sp.width; x++) if (d[(y * sp.width + x) * 4 + 3] > 40){ f = y / sp.height; break fila; } } } catch (e){}
  return (topoCache[id] = f);
}
const CORO = ['.......o.......', '......oso......', '..o...oyo...o..', '.oso..oyo..oso.', '.oyo.oyyyo.oyo.', '.oyyoyyyyyoyyo.', '.oyyyyyryyyyyo.', '.oysyyryryysyo.', '.oyyyyyryyyyyo.', '.oaaaaaaaaaaao.', '..ooooooooooo..'];
function coroa(g, sp, id, xc, yp, t){
  const h = Math.round(sp.height * NPR.kh(id)), cab = yp - h + Math.round(topo(sp, id) * h);
  const bob = t && ((t * 2.2 | 0) % 2) ? 1 : 0, x0 = Math.round(xc - 7.5), y0 = cab - 7 - bob;
  const C = {o: '#5a3408', a: '#c8901e', y: '#ffd23a', s: '#fff6b0', r: '#e8344a'};
  CORO.forEach((fl, j) => { for (let i = 0; i < fl.length; i++){ const c = C[fl[i]]; if (c){ g.fillStyle = c; g.fillRect(x0 + i, y0 + j, 1, 1); } } });
  g.fillStyle = 'rgba(255,240,160,.9)';   /* escintila que xira arredor da coroa */
  if (t){ const k = (t * 1.6) % 3; const sx = x0 + (k < 1 ? 0 : k < 2 ? 15 : 7), sy = y0 + (k < 1 ? 1 : k < 2 ? 2 : -2);
    if ((t * 6 | 0) % 3){ g.fillRect(sx, sy - 1, 1, 3); g.fillRect(sx - 1, sy, 3, 1); } }
}
let ro = null, raf = 0;
/* recolocación: de cando en vez alguén cambia de sitio; Leo e Atenea volven xunto a Iris, e Sofía xunto a Isa */
const fila = {orde: ORDE.slice(), x: {}, y: {}, ult: null, prox: 5, regra: null};
if (window.__debug) window.__fila = fila;
function mover(o, id, i){ o.splice(o.indexOf(id), 1); o.splice(Math.max(0, Math.min(o.length, i)), 0, id); }
function preto(o, id, de, max){
  if (Math.abs(o.indexOf(id) - o.indexOf(de)) <= max) return false;
  o.splice(o.indexOf(id), 1); const j = o.indexOf(de); o.splice(Math.random() < .5 ? j : j + 1, 0, id); return true;
}
function regras(o){ let m = false; for (let k = 0; k < 3; k++){ m = preto(o, 'leo', 'iris', 2) || m; m = preto(o, 'atenea', 'iris', 2) || m; m = preto(o, 'sofia', 'isa', 1) || m; } return m; }
NPE.montar = (cv) => {
  cvUlt = cv;
  cancelAnimationFrame(raf); if (ro) ro.disconnect();
  const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const axustar = () => {
    const w = cv.clientWidth || 360, esc = w < 640 ? 1.5 : 3;
    const W = Math.max(180, Math.floor(w / esc));
    if (cv.width !== W * 2){ cv.width = W * 2; cv.height = H * 2; }
    cv.style.height = (H * (cv.clientWidth / W)) + 'px';
    debuxar(cv, calma ? 0 : performance.now() / 1000);
  };
  ro = new ResizeObserver(axustar); ro.observe(cv); axustar();
  if (!calma){ let last = 0; const loop = (t) => { if (!cv.isConnected) return; if (t - last > 120 && !(window.NPI && NPI.aberta())){ last = t; debuxar(cv, t / 1000); } raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop); }
};
}

/* Nadal Pixel — escenas de fondo de cada proba (calendario, ficha e pantallas de inicio e final).
   Cada escena debúxase en pixel art nun lenzo de 100×120 e gárdase como imaxe. */
'use strict';
{
const W = 100, H = 120, cache = {};
const cla = (c, k) => NPR.cla(c, k), esc = (c, k) => NPR.esc(c, k);
function lenzo(fn){
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const ceo = (a, b, y1 = 70) => { const gr = g.createLinearGradient(0, 0, 0, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, W, y1); };
  const circ = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const estrelas = (n, y1 = 50) => { for (let i = 0; i < n; i++) R((i * 37 + 11) % W, (i * 23 + 5) % y1, 1, 1, i % 3 ? '#ffffff' : '#ffe9a0'); };
  const luces = (y, n = 9, amp = 4) => { g.strokeStyle = '#2a5a2a'; g.lineWidth = 1; g.beginPath(); for (let x = 0; x <= W; x += 2) g.lineTo(x, y + Math.sin(x / W * Math.PI * (n / 3)) * amp); g.stroke();
    for (let i = 0; i < n; i++){ const x = (i + .5) * W / n, yy = y + Math.sin(x / W * Math.PI * (n / 3)) * amp; R(x - 1, yy, 2, 3, ['#ff5a5a', '#ffd23a', '#5ab0ff', '#7ae07a'][i % 4]); R(x - 1, yy, 1, 1, '#fff'); } };
  const herba = (y, a = '#6ac455', b = '#5cb84a') => { R(0, y, W, H - y, a); for (let x = 0; x < W; x += 4) for (let yy = y; yy < H; yy += 4) if ((x + yy) % 8 === 0) R(x, yy, 4, 4, b); };
  const chan = (y, a, b, t = 10) => { for (let yy = y, f = 0; yy < H; yy += t / 2, f++) for (let x = (f % 2) * t / 2 - t; x < W; x += t) R(x, yy, t - 1, t / 2 - 1, (f + x / t) % 2 ? a : b); };
  fn({g, R, ceo, circ, estrelas, luces, herba, chan});
  return c.toDataURL();
}
const SC = {
  /* 1 · Verónica: estrada a Caldas de mañá cedo, cun radar */
  1: ({g, R, ceo, circ, herba}) => { ceo('#ffb07a', '#ffe8b8', 78); circ(76, 30, 9, '#fff2b0'); circ(76, 30, 6, '#ffe070');
    for (const [x, y, h, c] of [[0, 54, 24, '#8aa8c8'], [30, 48, 30, '#7a98b8'], [64, 56, 22, '#8aa8c8']]){ g.fillStyle = c; g.beginPath(); g.moveTo(x - 10, 78); g.lineTo(x + 20, y); g.lineTo(x + 52, 78); g.fill(); }
    herba(78, '#7ac455', '#6ab848'); g.fillStyle = '#5a5a64'; g.beginPath(); g.moveTo(34, 78); g.lineTo(66, 78); g.lineTo(96, H); g.lineTo(4, H); g.fill();
    for (let i = 0; i < 4; i++){ const y = 82 + i * 10, w = 2 + i; R(50 - w / 2, y, w, 5 + i, '#fff'); }
    R(84, 66, 3, 30, '#6a6a74'); R(79, 58, 13, 10, '#2a2a32'); R(81, 60, 9, 6, '#4a4a58'); circ(85, 63, 2.4, '#e8303a'); R(84, 62, 1, 1, '#fff');
    R(10, 70, 2, 14, '#6a6a74'); circ(11, 66, 6, '#fff'); circ(11, 66, 5, '#d8303a'); circ(11, 66, 3.6, '#fff'); g.fillStyle = '#111'; g.font = 'bold 5px sans-serif'; g.textAlign = 'center'; g.fillText('50', 11, 68); },
  /* 2 · Alfonso: o salón do piso da rúa Alcornoque pola mañá, coa tele e o sofá */
  2: ({R, chan}) => { R(0, 0, W, 84, '#fbe6c8'); for (let x = 0; x < W; x += 8) R(x, 0, 4, 84, '#f6dcba');
    R(8, 10, 34, 30, '#5a3a22'); R(10, 12, 30, 26, '#bfe6ff'); R(10, 20, 13, 18, '#efe4d0'); R(27, 16, 13, 22, '#e0d0b8'); for (const [x, y] of [[12, 23], [17, 23], [12, 30], [17, 30], [29, 19], [34, 19], [29, 26], [34, 26], [29, 32], [34, 32]]) R(x, y, 3, 3, '#7a9ab8'); R(10, 18, 13, 2, '#a85a3a'); R(27, 14, 13, 2, '#a85a3a');   /* os edificios de enfronte, na rúa Alcornoque */ R(24, 12, 2, 26, '#5a3a22'); R(10, 24, 30, 2, '#5a3a22'); R(6, 8, 6, 36, '#e86a6a'); R(38, 8, 6, 36, '#e86a6a');
    R(58, 16, 34, 20, '#2a2a32'); R(60, 18, 30, 16, '#3a6ab8'); R(62, 20, 8, 6, '#ffd23a'); R(73, 26, 12, 6, '#7ae07a');
    chan(84, '#c8925a', '#b8824a', 12); R(0, 84, W, 2, '#8a5a34');
    R(50, 64, 46, 22, '#2f6ae8'); R(50, 60, 46, 8, '#4a84f0'); R(48, 62, 6, 24, '#2458c8'); R(92, 62, 6, 24, '#2458c8'); R(58, 66, 12, 8, '#ffd23a');
    for (const [x, c] of [[6, '#e8303a'], [16, '#2f6ae8'], [26, '#ffd23a']]) R(x, 104, 8, 5, c); },
  /* 3 · Atenea: a gardería, con debuxos e chan de goma */
  3: ({R, circ, chan, luces}) => { R(0, 0, W, 84, '#fff3d8'); for (let y = 6; y < 84; y += 14) for (let x = (y / 14 % 2) * 7; x < W; x += 14) circ(x, y, 2, '#ffd6e0');
    luces(8, 6, 3); for (const [x, y, c] of [[8, 22, '#e8303a'], [36, 28, '#2f6ae8'], [66, 20, '#5cc28a']]){ R(x, y, 22, 18, '#4a2c20'); R(x + 1, y + 1, 20, 16, '#fff'); circ(x + 6, y + 6, 3, '#ffd23a'); R(x + 10, y + 9, 8, 5, c); R(x + 2, y + 15, 18, 1, '#5cc28a'); }
    R(0, 70, W, 14, '#e6c28a'); for (let x = 2; x < W; x += 12){ R(x, 72, 10, 10, ['#ffb3c1', '#a8d8ff', '#b8e8a8', '#ffe08a'][x / 12 % 4 | 0]); }
    chan(84, '#fbeed2', '#f0dcb4', 14); for (const [x, y, c] of [[14, 100, '#e8303a'], [80, 106, '#2f6ae8'], [62, 96, '#ffd23a']]){ circ(x, y, 3, '#4a2c20'); circ(x, y, 2.3, c); } },
  /* 4 · Guillermo: a ría do Salnés, con bateas, viñas e a torre */
  4: ({g, R, ceo, circ, herba}) => { ceo('#7ec0f0', '#cfe8ff', 50); circ(20, 16, 6, '#fff4c0');
    R(0, 46, W, 30, '#3a8ad0'); for (let y = 48; y < 76; y += 4) for (let x = (y % 8) * 2; x < W; x += 16) R(x, y, 6, 1, '#7ec0f0');
    for (const x of [8, 34, 70]){ R(x, 56, 18, 3, '#4a3a2a'); for (let k = 0; k < 18; k += 3) R(x + k, 59, 1, 4, '#2a2a32'); }
    R(60, 38, 30, 10, '#6aa84a'); g.fillStyle = '#6aa84a'; g.beginPath(); g.moveTo(54, 48); g.lineTo(70, 36); g.lineTo(100, 34); g.lineTo(100, 48); g.fill();
    R(84, 22, 6, 18, '#c8b898'); R(83, 20, 8, 3, '#a89878'); R(86, 26, 2, 3, '#3a2a22');
    herba(76, '#7ab84a', '#6aa840'); for (let y = 80; y < H; y += 8){ R(0, y, W, 2, '#4a8a2a'); for (let x = 2; x < W; x += 6) R(x, y - 3, 3, 3, '#3a7a2a'); }
    for (let x = 6; x < W; x += 18) R(x, 78, 2, 40, '#c8b898'); },
  /* 5 · Aurita: a praza de abastos de Cambados con centolas */
  5: ({g, R, ceo, circ}) => { ceo('#8cc8f4', '#e0f0ff', 40); R(0, 26, W, 58, '#e8dcc4'); for (let x = 4; x < W; x += 16){ R(x, 34, 10, 22, '#3a2a22'); g.fillStyle = '#3a2a22'; g.beginPath(); g.arc(x + 5, 34, 5, Math.PI, 0); g.fill(); }
    R(0, 22, W, 6, '#a89878'); R(0, 20, W, 2, '#c8b898'); g.fillStyle = '#3a2a22'; g.font = 'bold 6px sans-serif'; g.textAlign = 'center'; g.fillText('PRAZA DE ABASTOS', 50, 18);
    for (let x = 0; x < W; x += 10) R(x, 58, 10, 8, x % 20 ? '#e0443a' : '#ffffff'); R(0, 66, W, 18, '#c8a878'); R(0, 66, W, 2, '#a88858');
    for (const x of [14, 38, 62, 84]){ circ(x, 70, 6, '#c8402a'); circ(x - 2, 68, 2, '#e86a4a'); for (const d of [-7, -4, 4, 7]) R(x + d, 72, 1, 4, '#a8301a'); R(x - 2, 67, 1, 1, '#111'); R(x + 1, 67, 1, 1, '#111'); }
    R(0, 84, W, H - 84, '#c8c0b0'); for (let y = 84; y < H; y += 8) for (let x = (y / 8 % 2) * 6; x < W; x += 12) R(x, y, 11, 7, '#d8d0c0'); },
  /* 6 · Sofía: o cuarto de Sofía coa maleta aberta */
  6: ({R, circ, chan}) => { R(0, 0, W, 84, '#f2ecee'); R(0, 78, W, 6, '#e8dcc8');   /* parede lisa, sen papel pintado */
    R(8, 12, 26, 24, '#fff'); R(10, 14, 22, 20, '#2a3a6a'); circ(26, 20, 4, '#fff4c0'); for (const [x, y] of [[14, 18], [18, 28], [28, 30]]) R(x, y, 1, 1, '#fff');
    R(58, 10, 34, 60, '#c8925a'); R(60, 12, 14, 56, '#e0b07a'); R(76, 12, 14, 56, '#e0b07a'); R(72, 38, 2, 6, '#5a3a22'); R(76, 38, 2, 6, '#5a3a22');
    chan(84, '#d8a878', '#c89868', 12); R(0, 84, W, 2, '#8a5a34');
    R(6, 92, 40, 22, '#e84aa8'); R(8, 94, 36, 18, '#ff8ac8'); R(6, 84, 40, 8, '#c83a88'); R(22, 88, 8, 3, '#4a2c20'); R(12, 96, 10, 6, '#fff'); R(26, 98, 12, 8, '#5ab0ff');
    circ(70, 100, 7, '#b07840'); circ(65, 93, 3, '#b07840'); circ(75, 93, 3, '#b07840'); R(67, 98, 1, 1, '#111'); R(72, 98, 1, 1, '#111'); },
  /* 7 · Iris: a cociña con orballo na ventá e a árbore */
  7: ({g, R, chan, luces}) => { R(0, 0, W, 84, '#d4ecf0'); for (let y = 0; y < 84; y += 8) R(0, y, W, 1, '#c4dce4');
    R(10, 10, 36, 30, '#f4f0e6'); R(12, 12, 32, 26, '#7a98b8'); for (let i = 0; i < 14; i++) R(14 + (i * 7) % 28, 14 + (i * 11) % 22, 1, 3, '#c8dcf0'); R(27, 12, 2, 26, '#f4f0e6'); R(12, 24, 32, 2, '#f4f0e6');
    luces(6, 6, 2); g.fillStyle = '#3a8a3a'; g.beginPath(); g.moveTo(78, 14); g.lineTo(94, 62); g.lineTo(62, 62); g.fill(); R(76, 62, 4, 8, '#7a4a2a');
    for (const [x, y, c] of [[78, 30, '#ff5a5a'], [72, 44, '#ffd23a'], [84, 50, '#5ab0ff'], [80, 40, '#fff']]) R(x, y, 2, 2, c);
    R(0, 60, 56, 24, '#f4f0e6'); R(0, 58, 56, 4, '#9ad8c0'); for (let x = 4; x < 56; x += 14){ R(x, 66, 10, 14, '#e8e0d0'); R(x + 4, 70, 2, 1, '#8a8a92'); }
    chan(84, '#e8d8c0', '#d8c8b0', 12); R(0, 84, W, 2, '#a89878'); },
  /* 8 · Isa: a Travesía de Vigo de noite, con luces de Nadal */
  8: ({g, R, ceo, estrelas, luces, circ}) => { ceo('#141a3a', '#3a2a5a', 84); estrelas(20, 30);
    for (const [x, w, h, c] of [[0, 26, 60, '#4a3a5a'], [24, 28, 68, '#5a4a6a'], [50, 24, 56, '#4a3a5a'], [72, 28, 64, '#5a4a6a']]){ R(x, 84 - h, w, h, c); for (let y = 84 - h + 6; y < 78; y += 9) for (let k = 4; k < w - 4; k += 8) R(x + k, y, 4, 5, (x + y + k) % 3 ? '#ffd88a' : '#3a2a4a'); }
    luces(22, 12, 3); luces(36, 10, 3); for (let i = 0; i < 4; i++){ const x = 12 + i * 25; for (let k = 0; k < 5; k++) R(x - k, 44 + k * 2, 1 + k * 2, 1, '#ffe9a0'); R(x - 1, 42, 2, 2, '#fff'); }
    R(0, 84, W, H - 84, '#6a6070'); for (let y = 86; y < H; y += 6) for (let x = (y / 6 % 2) * 5; x < W; x += 10) R(x, y, 9, 5, '#7a7080');
    for (let i = 0; i < 12; i++) circ((i * 29 + 7) % W, 88 + (i * 13) % 28, 1, 'rgba(255,220,140,.6)');
    R(40, 70, 20, 14, '#e8e0d0'); R(42, 72, 16, 4, '#2f6ae8'); g.fillStyle = '#fff'; g.font = 'bold 3px sans-serif'; g.textAlign = 'center'; g.fillText('RECORTE', 50, 75); },
  /* 9 · Isidro: a bodega de Castrelo, con pipas, a columna e os limóns */
  9: ({R, circ}) => { R(0, 0, W, H, '#5a4a3a'); for (let y = 0; y < 90; y += 8) for (let x = (y / 8 % 2) * 7 - 7; x < W; x += 14) { R(x, y, 13, 7, '#7a6a58'); R(x, y, 13, 1, '#8a7a68'); }
    R(42, 0, 16, 90, '#a89878'); for (let y = 0; y < 90; y += 10) R(42, y, 16, 1, '#8a7a68');
    for (const x of [4, 70]){ circ(x + 13, 62, 13, '#7a4a26'); circ(x + 13, 62, 10, '#8a5a34'); R(x, 52, 26, 2, '#3a2a22'); R(x, 70, 26, 2, '#3a2a22'); circ(x + 13, 62, 2, '#3a2a22'); }
    R(0, 90, W, H - 90, '#6a5a48'); for (let x = 0; x < W; x += 10) R(x, 90, 9, 30, '#5e4e3e');
    for (const x of [16, 74]){ R(x - 9, 96, 18, 10, '#b8904a'); for (let k = 0; k < 18; k += 3) R(x - 9 + k, 96, 1, 10, '#8a6a30'); for (const d of [-4, 0, 4]) circ(x + d, 95, 2.6, '#ffe03a'); } },
  /* 10 · Adrián: a estrada de Pontevedra a Cambados, anoitecendo */
  10: ({g, R, ceo, circ, estrelas}) => { ceo('#1e2856', '#f0a078', 66); estrelas(14, 36); circ(80, 14, 5, '#fff6d8'); circ(78, 13, 1, '#e8e0c0'); circ(26, 64, 8, '#ffb070'); circ(26, 64, 5, '#ffd8a0');
    for (const [x, y] of [[56, 30], [92, 40]]){ circ(x, y, 4, '#6a5a7a'); circ(x + 5, y + 1, 3, '#6a5a7a'); circ(x - 5, y + 1, 3, '#5e5070'); }
    g.fillStyle = '#4a5a78'; g.beginPath(); g.moveTo(0, 66); for (let x = 0; x <= W; x += 6) g.lineTo(x, 58 + Math.sin(x * .07) * 4); g.lineTo(W, 74); g.lineTo(0, 74); g.fill();
    g.fillStyle = '#2e4a3e'; g.beginPath(); g.moveTo(0, 74); for (let x = 0; x <= W; x += 6) g.lineTo(x, 66 + Math.sin(x * .11 + 1) * 3); g.lineTo(W, 74); g.fill();
    R(0, 74, W, 46, '#2e5034'); g.fillStyle = '#5a5a62'; g.beginPath(); g.moveTo(42, 74); g.lineTo(58, 74); g.lineTo(100, H); g.lineTo(0, H); g.fill();
    for (let i = 0; i < 4; i++) R(49 - i, 78 + i * 11, 2 + i * 2, 5 + i, '#f2f2ea');
    g.fillStyle = '#c8ccd4'; g.beginPath(); g.moveTo(60, 74); g.lineTo(100, 104); g.lineTo(100, 100); g.lineTo(60, 72); g.fill();
    for (const [x, h] of [[8, 34], [18, 26], [84, 30]]){ R(x, 74 - h + 10, 2, h - 10, '#d8d0c0'); circ(x + 1, 74 - h + 8, 6, '#2e5242'); circ(x - 3, 74 - h + 12, 4, '#2a4a3a'); circ(x + 5, 74 - h + 12, 4, '#34584a'); }
    R(72, 70, 1.6, 14, '#8a8e96'); R(68, 62, 10, 9, '#1e5ab8'); R(70, 64, 6, 4, '#ffffff'); circ(73, 66, 1.4, '#1e5ab8'); },
  /* 11 · Áurea: a cociña de Trivi con potas fervendo */
  11: ({R, circ, chan}) => { R(0, 0, W, 84, '#fff4e0'); for (let y = 0; y < 60; y += 8) for (let x = (y / 8 % 2) * 4; x < W; x += 8) R(x, y, 7, 7, '#f4e4c8');
    R(0, 58, W, 26, '#c8925a'); R(0, 56, W, 4, '#e8e0d0'); for (let x = 6; x < W; x += 22){ circ(x + 8, 52, 9, '#8a8a92'); R(x - 1, 44, 18, 10, '#a8a8b0'); R(x - 1, 44, 18, 2, '#c8c8d0'); for (let k = 0; k < 3; k++) R(x + 3 + k * 5, 36 - k * 2, 2, 6, 'rgba(255,255,255,.7)'); }
    for (let x = 8; x < W; x += 20) R(x, 64, 12, 14, '#b8824a');
    chan(84, '#fff', '#2a70c0', 10); R(0, 84, W, 2, '#8a5a34'); R(70, 4, 26, 14, '#2a70c0'); R(72, 6, 22, 10, '#fff'); R(74, 9, 18, 4, '#2a70c0'); },
  /* 12 · Leo: o salón de Trivi de noite coa árbore e os agasallos */
  12: ({g, R, chan, estrelas}) => { R(0, 0, W, 84, '#3a2a5a'); R(6, 10, 30, 30, '#5a3a22'); R(8, 12, 26, 26, '#141a3a'); g.save(); g.beginPath(); g.rect(8, 12, 26, 26); g.clip(); estrelas(14, 40); g.restore(); R(20, 12, 2, 26, '#5a3a22');
    g.fillStyle = '#2a8a3a'; g.beginPath(); g.moveTo(70, 6); g.lineTo(96, 78); g.lineTo(44, 78); g.fill(); R(66, 78, 8, 6, '#7a4a2a'); R(68, 2, 4, 6, '#ffd23a');
    for (let i = 0; i < 14; i++) R(54 + (i * 13) % 34, 22 + (i * 17) % 52, 2, 2, ['#ff5a5a', '#ffd23a', '#5ab0ff', '#fff'][i % 4]);
    chan(84, '#8a5a34', '#7a4a2a', 14); for (const [x, w, h, c, l] of [[48, 14, 12, '#e8303a', '#ffd23a'], [64, 12, 10, '#2f6ae8', '#fff'], [78, 16, 14, '#5cc28a', '#e8303a']]){ R(x, 92 - h, w, h, c); R(x + w / 2 - 1, 92 - h, 2, h, l); R(x, 92 - h + h / 2 - 1, w, 2, l); } }
};
const url = n => cache[n] || (cache[n] = SC[n] ? lenzo(SC[n]) : '');
/* sinal de obras: valado de raias e cono, para as probas que aínda se están a construír */
let obrasU = '';
const obras = () => obrasU || (obrasU = (() => { const c = document.createElement('canvas'); c.width = 60; c.height = 40; const g = c.getContext('2d');
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  R(2, 10, 3, 30, '#4a2c20'); R(45, 10, 3, 30, '#4a2c20'); R(0, 8, 50, 12, '#4a2c20'); for (let x = 1; x < 49; x += 8){ R(x, 9, 4, 10, '#ffd23a'); R(x + 4, 9, 4, 10, '#222'); }
  R(0, 22, 50, 6, '#4a2c20'); for (let x = 1; x < 49; x += 8){ R(x, 23, 4, 4, '#e8303a'); R(x + 4, 23, 4, 4, '#fff'); } R(23, 3, 4, 6, '#ffb03a'); R(24, 1, 2, 3, '#fff2a0');
  g.fillStyle = '#4a2c20'; g.beginPath(); g.moveTo(52, 10); g.lineTo(60, 40); g.lineTo(44, 40); g.fill(); g.fillStyle = '#ff7a2a'; g.beginPath(); g.moveTo(52, 12); g.lineTo(58, 38); g.lineTo(46, 38); g.fill();
  R(48, 22, 8, 3, '#fff'); R(47, 30, 10, 3, '#fff'); R(43, 37, 18, 3, '#4a2c20'); return c.toDataURL(); })());
window.NPF = {url, obras};
}

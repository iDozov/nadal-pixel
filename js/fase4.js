/* Fase 4 — Guillermo: o reparto de xeo polo Salnés (mapa aberto con furgoneta)
   Fase 5 — Aurita: as centolas da praza (o mesmo mapa: Moncha conduce, Aurita espabílaa co bolso e Patrucha bota roupa á patrulla) */
{
const VW0 = 270, VH = 400, MW = 1344, MH = 1190, CEL = 6;
/* proxección: lonxitude -8.905…-8.705 e latitude 42.505…42.607 (uns 82 px por km) */
const NIV = {
  facil:  {entregas: ['calzada', 'torre', 'trivi', 'boavida'], tempo: 70, coches: 2, vCoche: 46, vmax: 96},
  normal: {entregas: ['calzada', 'torre', 'trivi', 'boavida', 'saratoga', 'baion'], tempo: 125, coches: 3, vCoche: 54, vmax: 98},
  dificil:{entregas: ['calzada', 'torre', 'fef', 'trivi', 'boavida', 'fina', 'saratoga', 'baion', 'rubians'], tempo: 150, coches: 4, vCoche: 62, vmax: 100},
};
const NIV5 = {
  facil:  {entregas: [], coches: 2, vCoche: 44, vmax: 72, vPol: 68, sono: 10, bolsas: 9, despiste: 650, saida: 3.5, cego: 2.8, rebusca: 3},
  normal: {entregas: [], coches: 3, vCoche: 52, vmax: 72, vPol: 78, sono: 7.5, bolsas: 8, despiste: 720, saida: 2.8, cego: 2.5, rebusca: 3.8},
  dificil:{entregas: [], coches: 4, vCoche: 60, vmax: 72, vPol: 86, sono: 5.5, bolsas: 8, despiste: 850, saida: 2.2, cego: 2.3, rebusca: 4.5},
};
const PRAZA = {x: 607, y: 846, bx: 584, by: 836};   // Praza de abastos de Cambados (Av. de Galicia, 18)
const META5 = {k: 'castrelo', nome: 'Castrelo', x: 690, y: 1136, bx: 712, by: 1140};
/* o mar, calcado do mapa do Salnés (unha cela cada 6 px, en tramos alternos terra/mar) */
const MAR_RLE = '1156,68|1155,69|1155,69|1155,69|1155,69|1154,70|1154,70|1155,69|1155,69|1155,69|1155,69|1154,70|1154,70|1154,70|1153,71|1153,71|1139,2,12,71|1138,4,10,72|1138,10,3,73|1138,86|1137,87|1136,88|1135,89|1134,90|1133,91|1133,91|1132,92|1131,93|1131,93|1130,94|1130,94|1129,95|1126,98|1125,99|1125,99|1124,100|1123,101|1120,104|1119,105|1118,106|1117,107|1116,108|1115,109|1115,109|193,3,19,109|192,8,14,110|191,17,5,111|189,20,3,112|188,136|188,136|135,2,51,136|134,4,50,136|133,6,49,136|131,8,49,136|130,9,49,136|130,9,49,136|130,9,49,136|129,10,49,136|127,11,50,136|125,13,50,136|124,14,16,3,31,136|123,15,15,5,30,136|123,16,13,7,28,137|123,17,11,8,28,137|124,17,9,8,29,137|125,18,4,10,30,137|125,19,2,10,31,137|125,30,32,137|126,14,3,11,33,137|127,12,5,10,34,8,3,125|128,10,6,10,35,6,5,124|128,9,7,10,37,3,6,124|129,8,7,11,45,124|130,7,7,12,28,2,14,124|131,5,8,12,27,4,12,125|145,11,26,9,8,125|146,10,26,10,7,125|146,9,27,10,7,125|145,10,27,9,8,125|144,10,28,9,7,126|144,9,29,9,6,127|143,10,29,9,6,127|142,11,28,11,4,128|141,11,29,143|140,12,30,142|140,12,31,141|140,12,31,141|141,12,31,140|141,13,30,140|141,13,30,140|141,14,29,140|141,15,28,140|142,14,29,139|142,14,30,138|142,11,33,138|141,9,37,137|136,13,39,136|135,12,42,135|135,11,44,134|135,11,45,133|135,11,45,133|135,12,45,132|135,12,45,132|135,12,45,132|135,12,45,132|136,10,46,132|137,9,45,133|140,6,45,133|141,5,45,133|142,4,45,133|143,3,46,132|143,3,46,132|143,3,46,132|142,4,46,132|133,2,6,5,46,132|132,4,2,8,47,131|132,13,48,131|131,14,48,131|131,14,48,131|132,14,46,132|133,2,3,9,45,132|139,9,45,131|140,9,44,131|141,7,45,131|141,4,48,131|193,131|192,8,3,121|192,7,5,120|192,6,6,120|192,5,6,121|191,6,6,121|191,5,7,121|191,5,6,122|191,4,7,122|192,2,8,122|1101,123|1101,123|1102,122|1103,121|1103,121|1103,121|1102,122|1101,123|1101,123|1102,122|1102,122|1102,122|1102,122|1102,122|1102,122|1102,122|1102,122|1102,122|1101,123|1101,123|1102,122|1102,122|1102,122|1102,122|1102,122|1102,14,3,105|1102,12,5,105|1102,11,5,106|1103,9,5,107|1104,7,5,108|1105,5,5,109|1106,3,5,110|1113,111|1113,111|127,5,80,112|126,8,3,2,7,2,64,112|125,15,5,5,21,2,39,112|125,15,4,7,20,2,39,112|124,17,2,9,18,4,38,112|124,29,17,5,37,112|123,31,16,5,37,112|122,33,14,6,36,113|122,33,13,6,35,115|122,33,12,7,19,3,11,117|122,34,9,9,18,6,8,118|123,2,2,29,8,9,18,133|128,28,8,8,19,133|129,27,8,7,20,133|130,26,7,7,21,133|130,26,7,7,21,133|130,26,7,7,21,133|129,27,6,7,21,134|128,28,6,7,20,135|126,30,7,7,18,136|125,30,8,7,18,136|125,29,9,7,18,136|120,1,4,29,9,7,17,137|119,3,3,29,10,5,18,137|118,36,11,3,19,137|118,36,33,137|117,37,33,137|116,39,33,136|116,39,34,135|116,38,36,134';
const MGW = 224, MGH = 199, MAR = new Uint8Array(MGW * MGH);
MAR_RLE.split('|').forEach((f, j) => { let v = f[0] === '1', i = 0; for (const n of f.slice(1).split(',').map(Number)){ if (v) MAR.fill(1, j * MGW + i, j * MGW + i + n); i += n; v = !v; } });
const marCel = (i, j) => i < 0 || j < 0 || i >= MGW || j >= MGH ? 0 : MAR[j * MGW + i];
const RIO = [[600, 704], [734, 690], [834, 702], [954, 684], [1084, 702], [1344, 690]];   // río Umia
const ESTRADAS = [
  [[606, 855], [614, 802], [636, 740], [640, 690], [622, 630], [582, 580], [556, 545], [538, 500], [528, 440], [540, 400], [600, 335], [700, 296], [790, 240], [900, 140], [953, 85], [1000, 40]],   // PO-550: Cambados–Vilanova–Vilagarcía
  [[556, 545], [505, 538], [330, 552], [306, 520], [300, 480], [300, 404]],                      // ponte da Illa
  [[606, 855], [664, 858], [722, 859]],                                              // Cambados–Santa Mariña Dozo
  [[722, 859], [834, 780], [954, 680], [1084, 540], [1228, 390]],                    // Dozo–Ribadumia–Baión
  [[540, 400], [700, 410], [1000, 400], [1228, 390]],                                // Vilanova–Baión
  [[953, 85], [1034, 180], [1109, 264], [1194, 340], [1228, 390]],                   // Vilagarcía–Rubiáns–Baión
  [[606, 855], [618, 880], [628, 902]],
  [[628, 902], [640, 950], [652, 1010], [668, 1080], [684, 1126], [700, 1186]],       // Cambados–Castrelo
  [[684, 1126], [742, 1098], [788, 1030], [800, 950], [772, 892], [722, 859]],        // Castrelo–Dozo, polo interior
  [[300, 404], [262, 402], [236, 384], [206, 370]], [[300, 404], [322, 388]], [[330, 552], [296, 566], [278, 590], [270, 630], [280, 660], [270, 690], [246, 704]],        // estradas da Illa
];
const PONTE = [[505, 538], [330, 552]];
const DEST = {
  trivi:   {nome: 'Trivi', x: 626, y: 768, tipo: 'trivi', bx: 600, by: 752},
  calzada: {nome: 'Paseo da Calzada', x: 634, y: 846, tipo: 'paseo', bx: 648, by: 824},
  torre:   {nome: 'Torre de San Sadurniño', x: 628, y: 900, tipo: 'torre', bx: 582, by: 906},   // illote da Figueira, unido á beira por unha ponte de pedra
  fef:     {nome: 'Pazo de Fefiñáns', x: 614, y: 802, tipo: 'pazo', bx: 664, by: 795},
  saratoga:{nome: 'Bar Saratoga', x: 232, y: 396, tipo: 'bar', bx: 232, by: 424},
  fina:    {nome: 'Fina Viñas', x: 206, y: 386, tipo: 'bar', bx: 198, by: 402},
  boavida: {nome: 'A Boa Vida', x: 296, y: 412, tipo: 'bar', bx: 268, by: 436},
  baion:   {nome: 'Pazo de Baión', x: 1228, y: 390, tipo: 'pazo', bx: 1264, by: 372},
  rubians: {nome: 'Pazo de Rubiáns', x: 1109, y: 264, tipo: 'pazo', bx: 1139, by: 240},
};
const CASA = {x: 728, y: 858};          // casa de Pita, ao lado de Santa Mariña Dozo
const SANTA = {x: 632, y: 868};         // ruínas de Santa Mariña Dozo (Google Maps: 42.5119, -8.8074)
/* referencias visuais (coordenadas reais pasadas á proxección do mapa) */
const REF = [
  {k: 'faro', nome: 'Faro de Punta Cabalo', x: 141, y: 315},
  {k: 'carreiron', nome: 'Parque do Carreirón', x: 221, y: 698},
  {k: 'xufre', nome: 'Porto do Xufre', x: 252, y: 372},
  {k: 'cuadrante', nome: 'Casa Museo Valle-Inclán', x: 520, y: 402},
  {k: 'calogo', nome: 'Torre de Cálogo', x: 512, y: 366},
  {k: 'pastora', nome: 'Monte da Pastora', x: 694, y: 892},
  {k: 'colexio', nome: 'CEIP Antonio Magariños', x: 676, y: 832},
  {k: 'gardaria', nome: 'Escola Infantil de Cambados', x: 646, y: 914},
  {k: 'castrelo', nome: 'Casa de Castrelo', x: 712, y: 1140},
  {k: 'praza', nome: 'Praza de abastos', x: PRAZA.bx, y: PRAZA.by},
  {k: 'bieito', nome: 'San Bieito', x: 712, y: 790},
  {k: 'castro', nome: 'Monte do Castro', x: 1112, y: 768},
  {k: 'vistaalegre', nome: 'Pazo de Vista Alegre', x: 917, y: 124},
  {k: 'portovg', nome: 'Porto de Vilagarcía', x: 852, y: 98},
  {k: 'compostela', nome: 'Praia da Compostela', x: 923, y: 26},
  {k: 'santome', nome: 'Porto de San Tomé', x: 618, y: 962},              // barrio mariñeiro de San Tomé do Mar
  {k: 'codax', nome: 'Adega Martín Códax', x: 760, y: 806},               // Burgáns (42.5201, -8.7925)
  {k: 'lobeira', nome: 'Mirador de Lobeira', x: 950, y: 322},             // monte Lobeira (292 m), cruz e restos do castelo
  {k: 'arnelas', nome: 'Ponte Arnelas', x: 1160, y: 697},                 // ponte de pedra de 1598 sobre o Umia (Ribadumia–Vilanova)
  {k: 'xulian', nome: 'Igrexa de San Xulián', x: 236, y: 500},            // a única igrexa da Illa (neoclásica, 1820)
  {k: 'toxa', nome: 'Capela das Cunchas (A Toxa)', x: 410, y: 1112},      // capela de San Caralampio, cuberta de cunchas de vieira
];
const distSeg = (px, py, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
const naEstrada = (x, y, w = 16) => ESTRADAS.some(e => e.some((p, i) => i && distSeg(x, y, e[i - 1], p) <= w));
const enPonte = (x, y) => PONTE.some((p, i) => i && distSeg(x, y, PONTE[i - 1], p) <= 19);
const noRio = (x, y) => RIO.some((p, i) => i && distSeg(x, y, RIO[i - 1], p) <= 6);
/* garante que todas as estradas se poidan percorrer: a terra chega ata a beira da calzada (agás na ponte) */
for (let j = 0; j < MGH; j++) for (let i = 0; i < MGW; i++){ if (!MAR[j * MGW + i]) continue; const x = i * CEL + CEL / 2, y = j * CEL + CEL / 2;
  if (!enPonte(x, y) && ESTRADAS.some(e => e.some((p, k) => k && distSeg(x, y, e[k - 1], p) <= 21))) MAR[j * MGW + i] = 0; }
const eMar = (x, y) => !!marCel(Math.floor(x / CEL), Math.floor(y / CEL));
const preMar = (x, y, d = 2) => { const i = Math.floor(x / CEL), j = Math.floor(y / CEL); for (let a = -d; a <= d; a++) for (let b = -d; b <= d; b++) if (marCel(i + a, j + b)) return true; return false; };

const XOGO = F5 => function(cont, api){
  let VW = VW0;   // o ancho da vista adáptase á pantalla (máis ancho co móbil deitado)
  const N = F5 ? (NIV5[api.nivel] || NIV5.normal) : (NIV[api.nivel] || NIV.normal);
  cont.innerHTML = `
    ${F5 ? `<div class="hud hud4 hud5">
      <div class="xeo"><small>Moncha</small><span class="barra"><i id="h-aten"></i></span></div>
      <div class="xeo"><small id="h-polt">Despistar</small><span class="barra"><i id="h-pol"></i></span></div>
      <div><small>Roupa</small><b id="h-bol">${N.bolsas}</b></div>
    </div>` : `<div class="hud hud4">
      <div><small>Entregas</small><b id="h-ent">0/${N.entregas.length}</b></div>
      <div class="xeo"><small>Xeo</small><span class="barra"><i id="h-xeo"></i></span></div>
      <div><small>Puntos</small><b id="h-pts">0</b></div>
    </div>`}
    <div class="faixa2"><div class="aviso" id="h-aviso" aria-live="polite"></div></div>
    <div class="pantalla"><div class="lenzo"><canvas width="${VW * 2}" height="${VH * 2}" style="aspect-ratio:${VW}/${VH}" aria-label="Mapa do Salnés"></canvas></div></div>
    <div class="mando1 mando4" aria-label="Volante: arrastra o dedo cara a onde queres ir">
      ${F5 ? '<div class="fila5"><button class="b5" id="b-bolso" aria-label="Bolsazo de Aurita para espabilar a Moncha"><img alt="" src="' + NPR.cara('aurita', 'berro', 0, 'bolsoArriba').toDataURL() + '"><span>Bolsazo</span></button>' : ''}
      <div class="volante"><svg viewBox="-60 -60 120 120" aria-hidden="true">
        <circle r="52" fill="none" stroke="#3a2a22" stroke-width="15"/><circle r="52" fill="none" stroke="#4a4a52" stroke-width="11"/>
        <path d="M-50 -14 A52 52 0 0 1 50 -14" fill="none" stroke="#6a6a74" stroke-width="4"/>
        <rect x="-7" y="-58" width="14" height="12" rx="3" fill="#e8303a" stroke="#3a2a22" stroke-width="2"/>
        <path d="M-46 8 L-16 2 M46 8 L16 2 M0 18 L0 46" stroke="#3a2a22" stroke-width="13" stroke-linecap="round"/>
        <path d="M-46 8 L-16 2 M46 8 L16 2 M0 18 L0 46" stroke="#5a5a64" stroke-width="8" stroke-linecap="round"/>
        <circle r="19" fill="#3a2a22"/><circle r="16" fill="#5a5a64"/><circle r="11" fill="#9a9ea8"/>
        <text y="4" text-anchor="middle" font-size="10" font-weight="800" fill="#3a2a22">${F5 ? 'M' : 'G'}</text>
      </svg></div>
      ${F5 ? '<button class="b5" id="b-roupa" aria-label="Patrucha bota roupa á policía"><img alt="" src="' + NPR.cara('patrucha', 'risa', 0).toDataURL() + '"><span>Roupa!</span></button></div>' : ''}
      <small class="vol-axuda">Arrastra o dedo cara a onde queres ir</small>
    </div>`;
  const cv = cont.querySelector('canvas'), g = cv.getContext('2d');
  const $h = id => cont.querySelector('#' + id);
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const mk = NPR.mk, SP = {}, spr = (k, f) => SP[k] || (SP[k] = NPR.x2(f()));

  /* ---- terreo: estrada, herba, area, mar, edificios ---- */
  const GW = Math.ceil(MW / CEL), GH = Math.ceil(MH / CEL), TER = new Uint8Array(GW * GH);   // 0 herba, 1 estrada, 2 mar, 3 area, 4 viña, 5 edificio, 6 ponte
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const casas = [], vinas = [[774, 450, 160, 150], [1014, 470, 140, 140], [794, 720, 120, 110], [1134, 560, 170, 110], [1014, 170, 70, 60], [1234, 220, 90, 100], [740, 350, 110, 36], [744, 818, 40, 22]];
  const pazos = Object.entries(DEST).filter(([, d]) => d.tipo === 'pazo').map(([id, d]) => ({id, x: d.bx - 26, y: d.by - 22, w: 52, h: 36}));
  const ZONAS = [[650, 1100, 110, 80], [640, 940, 70, 90], [574, 760, 120, 150], [500, 360, 110, 160], [864, 20, 170, 170], [250, 380, 90, 120], [694, 820, 70, 70], [1184, 350, 110, 70], [934, 630, 100, 90], [1094, 230, 60, 50]];
  ZONAS.forEach(([zx, zy, zw, zh], zi) => { for (let y = zy; y < zy + zh; y += 24) for (let x = zx; x < zx + zw; x += 26){
    const i = zi * 1000 + x + y * 7, xx = x + rnd(i) * 8, yy = y + rnd(i + 1) * 8;
    if (eMar(xx, yy) || eMar(xx + 16, yy + 14) || naEstrada(xx + 8, yy + 7, 28) || Object.values(DEST).some(d => Math.hypot(d.x - xx, d.y - yy) < 40 || Math.hypot(d.bx - xx, d.by - yy) < 34) || REF.some(r => Math.hypot(r.x - xx, r.y - yy) < 32) || Math.hypot(CASA.x - xx, CASA.y - 24 - yy) < 34 || Math.hypot(SANTA.x + 20 - xx, SANTA.y + 10 - yy) < 34 || noRio(xx + 8, yy + 7)) continue;
    if (pazos.some(p => xx > p.x - 18 && xx < p.x + p.w + 4 && yy > p.y - 16 && yy < p.y + p.h + 4)) continue;
    if (rnd(i + 2) < .82) casas.push({x: xx, y: yy, w: 14 + (rnd(i + 3) * 4 | 0), h: 12, cor: ['#e8603a', '#d84a3a', '#f08a4a', '#c8503a'][i % 4]});
  } });
  /* ---- obxectos con corpo: edificios e árbores (estáticos) e cousas que se poden empurrar ---- */
  const OBX = [], LAB = [];
  const caixa = o => (OBX.push({solid: true, ...o}), OBX[OBX.length - 1]);
  const arbore = (x, y, k = 'arbore') => OBX.push({k: k === 'platano' ? 'arbore' : k, x, y, r: 3.2, solid: true, pin: k === 'pin', platano: k === 'platano'});
  const terra = (x, y) => { if (!eMar(x, y)) return [x, y]; for (let r = 4; r < 60; r += 4) for (let q = 0; q < 6.28; q += .4){ const xx = x + Math.cos(q) * r, yy = y + Math.sin(q) * r; if (!eMar(xx, yy) && !eMar(xx + 6, yy) && !eMar(xx - 6, yy)) return [Math.round(xx), Math.round(yy)]; } return [x, y]; };
  casas.forEach((h, i) => caixa({k: 'casa', x: h.x, y: h.y, w: h.w, d: h.h, h: 9 + (i % 3) * 2, cor: h.cor}));
  pazos.forEach(p => caixa({k: 'pazo_' + p.id, x: p.x, y: p.y, w: p.w, d: p.h, h: 15, src: p}));
  for (const [k, d] of Object.entries(DEST)){
    const {bx: x, by: y} = d;
    if (d.tipo === 'trivi') caixa({k: 'trivi', x: x - 14, y: y - 10, w: 28, d: 20, h: 27});
    else if (d.tipo === 'bar') caixa({k: 'bar', x: x - 10, y: y - 7, w: 20, d: 13, h: 11});
    else if (d.tipo === 'torre'){ caixa({k: 'sadurnino', x: x - 6, y: y - 5, w: 12, d: 10, h: 24}); OBX.push({k: 'pasarela', x: x + 6, y: y - 2.5, w: 22, d: 5, h: 1, solid: false}); }
    else if (d.tipo === 'paseo'){ for (let j = 0; j < 6; j++){ arbore(x - 10, y - 6 + j * 8, 'platano'); arbore(x + 6, y - 6 + j * 8, 'platano'); } caixa({k: 'estatua', x: x - 3, y: y + 12, w: 4, d: 4, h: 9});
      for (let j = 0; j < 5; j++){ OBX.push({k: 'farola', x: x - 4, y: y - 4 + j * 9, solid: false}); if (j % 2) OBX.push({k: 'banco', x: x + 1, y: y - 2 + j * 9, solid: false}); } }
  }
  caixa({k: 'ruinas', x: SANTA.x, y: SANTA.y, w: 34, d: 18, h: 6}); OBX.push({k: 'cemiterio', x: SANTA.x - 2, y: SANTA.y + 20, w: 40, d: 7, solid: false});
  caixa({k: 'mercado', x: PRAZA.bx - 15, y: PRAZA.by - 9, w: 30, d: 18, h: 11});
  caixa({k: 'casa', x: CASA.x - 15, y: CASA.y - 34, w: 30, d: 22, h: 14, cor: '#e8603a'});
  LAB.push({t: 'Santa Mariña Dozo', x: SANTA.x + 16, y: SANTA.y + 11, z: 26, s: 7}, {t: 'Casa de Pita', x: CASA.x, y: CASA.y - 23, z: 26, s: 7});
  const REFP = {};
  for (const r of REF){
    const [x, y] = ['xufre', 'portovg', 'arnelas', 'santome'].includes(r.k) ? [r.x, r.y] : terra(r.x, r.y); REFP[r.k] = [x, y];
    let z = 16;
    if (r.k === 'faro'){ caixa({k: 'faro', x: x - 7, y: y - 5, w: 14, d: 10, h: 7}); z = 34; }
    else if (r.k === 'carreiron'){ for (const [dx, dy] of [[-14, -6], [-6, -10], [4, -6], [12, -10], [-10, 4], [0, 2], [10, 4], [-2, 12], [-18, 6], [16, 2]]) arbore(x + dx, y + dy, 'pin'); OBX.push({k: 'garza', x: x + 20, y: y + 8, solid: false}); z = 22;
      { const [cx, cy] = terra(x + 26, y - 14); caixa({k: 'chiringuito', x: cx - 8, y: cy - 6, w: 16, d: 11, h: 9}); OBX.push({k: 'parasol', x: cx + 13, y: cy + 4, cor: '#ffd23a', solid: false}); OBX.push({k: 'parasol', x: cx - 12, y: cy + 8, cor: '#e0443a', solid: false}); LAB.push({t: 'Chiringuito do Carreirón', x: cx, y: cy, z: 22, s: 6}); } }
    else if (r.k === 'cuadrante'){ caixa({k: 'cuadrante', x: x - 11, y: y - 7, w: 22, d: 14, h: 13}); z = 26; }
    else if (r.k === 'calogo'){ caixa({k: 'torre', x: x - 5, y: y - 5, w: 10, d: 10, h: 30}); z = 42; }
    else if (r.k === 'pastora'){ caixa({k: 'capela', x: x - 8, y: y - 6, w: 16, d: 11, h: 11}); caixa({k: 'cruceiro', x: x + 13, y: y + 8, w: 3, d: 3, h: 12}); caixa({k: 'varanda', x: x - 16, y: y + 14, w: 22, d: 1.5, h: 4});
      for (const [dx, dy] of [[-20, -6], [18, -8], [-16, 6], [20, 4], [-4, -18], [8, -16]]) arbore(x + dx, y + dy, 'pin'); z = 30; }
    else if (r.k === 'colexio'){ caixa({k: 'colexio', x: x - 14, y: y - 8, w: 28, d: 12, h: 14}); caixa({k: 'canastra', x: x + 2, y: y + 14, w: 2, d: 2, h: 11}); z = 26; }
    else if (r.k === 'gardaria'){ caixa({k: 'gardaria', x: x - 11, y: y - 6, w: 22, d: 11, h: 8}); OBX.push({k: 'tobogan', x: x + 14, y: y + 8, solid: false}); OBX.push({k: 'randeeira', x: x - 6, y: y + 12, solid: false}); z = 20; }
    else if (r.k === 'castrelo'){ caixa({k: 'casapedra', x: x - 13, y: y - 9, w: 26, d: 15, h: 15}); caixa({k: 'bodega', x: x + 16, y: y - 6, w: 16, d: 12, h: 8});
      for (const [dx, dy] of [[-22, 12], [-12, 16], [-2, 18], [8, 17], [-26, 2]]) OBX.push({k: 'limoeiro', x: x + dx, y: y + dy, r: 3.2, solid: true}); z = 28;
      LAB.push({t: 'CASTRELO', x: x + 10, y: y + 40, z: 0, s: 11, grande: true}); }
    else if (r.k === 'praza'){ z = 24; }
    else if (r.k === 'bieito'){ caixa({k: 'igrexa', x: x - 8, y: y - 7, w: 16, d: 14, h: 14}); z = 36; }
    else if (r.k === 'castro'){ for (const dx of [-8, 0, 8]) caixa({k: 'choza', x: x + dx - 2, y: y - 4 + Math.abs(dx) / 3, w: 4, d: 4, h: 4}); arbore(x - 15, y + 2, 'pin'); arbore(x + 15, y + 3, 'pin'); z = 20; }
    else if (r.k === 'vistaalegre'){ caixa({k: 'pazo2', x: x - 14, y: y - 7, w: 30, d: 15, h: 15}); caixa({k: 'torre', x: x - 24, y: y - 8, w: 9, d: 9, h: 26}); z = 34; }
    else if (r.k === 'portovg'){ caixa({k: 'grua', x: x + 16, y: y - 6, w: 3, d: 3, h: 30}); caixa({k: 'contedorP', x: x - 30, y: y - 6, w: 10, d: 6, h: 7, cor: '#c8503a'}); caixa({k: 'contedorP', x: x - 30, y: y + 1, w: 10, d: 6, h: 7, cor: '#2a70c0'}); z = 36; }
    else if (r.k === 'santome'){ for (const [dx, dy, c] of [[-30, -6, '#e0443a'], [-26, 4, '#2a70c0'], [-34, 12, '#3fae4a'], [-22, 14, '#ffd23a']]) OBX.push({k: 'dorna', x: x + dx, y: y + dy, cor: c, solid: false});
      for (const [dx, dy, c] of [[10, -14, '#f4f0e6'], [16, -4, '#ffd8a8'], [12, 8, '#d8ecf8']]){ const [hx, hy] = terra(x + dx, y + dy); caixa({k: 'casamar', x: hx - 5, y: hy - 4, w: 10, d: 8, h: 8, cor: c}); } z = 14; }
    else if (r.k === 'codax'){ caixa({k: 'adega', x: x - 14, y: y - 7, w: 28, d: 13, h: 9}); for (let j = 0; j < 4; j++) OBX.push({k: 'barrica', x: x - 12 + j * 4.5, y: y + 10, solid: false}); z = 22; }
    else if (r.k === 'lobeira'){ caixa({k: 'cruzLob', x: x - 2, y: y - 2, w: 4, d: 4, h: 30}); caixa({k: 'mirador', x: x + 6, y: y - 4, w: 12, d: 9, h: 6});
      for (const [dx, dy] of [[-26, -10], [-20, 8], [-30, 2], [22, -14], [26, 10], [16, 20], [-12, 22], [4, -24], [-8, -22], [30, -2]]) arbore(x + dx, y + dy, 'pin'); z = 44; }
    else if (r.k === 'arnelas'){ OBX.push({k: 'ponteVella', x: x - 4, y: y - 13, w: 8, d: 26, h: 5, solid: false}); z = 14; }
    else if (r.k === 'xulian'){ caixa({k: 'xulian', x: x - 9, y: y - 6, w: 18, d: 12, h: 11}); caixa({k: 'cruceiro', x: x + 13, y: y + 9, w: 3, d: 3, h: 12}); z = 34; }
    else if (r.k === 'toxa'){ caixa({k: 'cunchas', x: x - 6, y: y - 4, w: 12, d: 8, h: 8}); for (const [dx, dy] of [[-14, -6], [14, -4], [-10, 10], [12, 10]]) arbore(x + dx, y + dy, 'pin'); z = 26; }
    else if (r.k === 'compostela'){ for (const [dx, c] of [[-8, '#e0443a'], [2, '#ffd23a'], [11, '#2a70c0']]) OBX.push({k: 'parasol', x: x + dx, y: y - 2, cor: c, solid: false}); }
    LAB.push({t: r.nome, x, y, z, s: 6});
  }
  /* viñas en emparrado: fileiras baixas en anacos (non se poden cruzar coa furgoneta) */
  for (const [vx, vy, vw, vh] of vinas) for (let y = vy + 6; y < vy + vh - 2; y += 9){
    let x0 = null; for (let x = vx; x <= vx + vw; x += 2){ const ok = x < vx + vw && !naEstrada(x, y + 1.5, 26) && !eMar(x, y) && !noRio(x, y);
      if (ok && x0 === null) x0 = x; if ((!ok || x - x0 >= 24) && x0 !== null){ if (x - x0 >= 6) caixa({k: 'vina', x: x0, y, w: x - x0, d: 3, h: 4}); x0 = ok ? x : null; } } }
  /* árbores soltas polo campo */
  for (let i = 0, n = 0; i < 900 && n < 150; i++){
    const x = 20 + rnd(i * 11 + 5) * (MW - 40), y = 20 + rnd(i * 11 + 6) * (MH - 40);
    if (eMar(x, y) || preMar(x, y, 2) || naEstrada(x, y, 26) || [[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9]].some(([a, b]) => noRio(x + a, y + b)) || enPonte(x, y)) continue;
    if (Object.values(DEST).some(d => Math.hypot(d.x - x, d.y - y) < 36) || Math.hypot(CASA.x - x, CASA.y - y) < 40) continue;
    if (OBX.some(o => o.r ? Math.hypot(o.x - x, o.y - y) < 10 : x > o.x - 8 && x < o.x + o.w + 8 && y > o.y - 8 && y < o.y + o.d + 8)) continue;
    if (vinas.some(([vx, vy, vw, vh]) => x > vx - 6 && x < vx + vw + 6 && y > vy - 6 && y < vy + vh + 6)) continue;
    if (n % 9 === 4 && !ZONAS.some(([zx, zy, zw, zh]) => x > zx && x < zx + zw && y > zy && y < zy + zh)){ const lx = rnd(i + 3) < .5; caixa({k: 'horreo', x: x - (lx ? 6 : 2.5), y: y - (lx ? 2.5 : 6), w: lx ? 12 : 5, d: lx ? 5 : 12, h: 9}); n++; continue; }
    arbore(x, y, rnd(i) < .45 ? 'pin' : 'arbore'); n++;
  }
  /* cousas que se poden empurrar coa furgoneta: contedores, conos e caixas de peixe */
  const PROPS = [];
  const TIPO = {contedor: {r: 4.2, m: 2.2, h: 8}, cono: {r: 2.4, m: .35, h: 6}, caixa: {r: 3, m: .7, h: 4}};
  const prop = (k, x, y, cor) => { if (eMar(x, y)) return; PROPS.push({k, x, y, vx: 0, vy: 0, ang: rnd(x * 7 + y) * 6, va: 0, fora: 0, cor, ...TIPO[k]}); };
  { let n = 0; ESTRADAS.forEach((e, ei) => e.forEach((p, i) => { if (!i) return; const [ax, ay] = e[i - 1], l = Math.hypot(p[0] - ax, p[1] - ay);
      for (let s = 20; s < l; s += 46){ const k = s / l, x = ax + (p[0] - ax) * k, y = ay + (p[1] - ay) * k, nx = -(p[1] - ay) / l, ny = (p[0] - ax) / l, lado = (ei + i + s) % 2 ? 1 : -1;
        if (!ZONAS.some(([zx, zy, zw, zh]) => x > zx && x < zx + zw && y > zy && y < zy + zh) || n > 26) continue;
        const px = x + nx * 24 * lado, py = y + ny * 24 * lado;
        if (preMar(px, py, 1) || OBX.some(o => o.r ? Math.hypot(o.x - px, o.y - py) < 9 : px > o.x - 6 && px < o.x + o.w + 6 && py > o.y - 6 && py < o.y + o.d + 6) || Object.values(DEST).some(d => Math.hypot(d.x - px, d.y - py) < 24)) continue;
        prop('contedor', px, py, ['#3a8a3a', '#e8b32a', '#2a70c0'][n % 3]); n++; } })); }
  for (const [x, y] of [[594, 870], [598, 876], [602, 882], [520, 395], [526, 389], [532, 383], [512, 540], [518, 546]]) prop('cono', x, y);
  for (const k of ['xufre', 'portovg']){ const [x, y] = REFP[k]; for (let j = 0; j < 5; j++) prop('caixa', x - 8 + j * 4, y - 8 - (j % 2) * 4, j % 2 ? '#2a70c0' : '#f2f2f2'); }

  /* nada sólido pode invadir a calzada: as árbores quítanse e os edificios apártanse cara a fóra */
  { const MARXE = 22, segs = []; ESTRADAS.forEach(e => e.forEach((p, k) => { if (k) segs.push([e[k - 1], p]); })); segs.push([PONTE[0], PONTE[1]]);
    const perto = (x, y) => { let m = 1e9, sg = null; for (const [a, b] of segs){ const d = distSeg(x, y, a, b); if (d < m){ m = d; sg = [a, b]; } } return [m, sg]; };
    for (let i = OBX.length - 1; i >= 0; i--){ const o = OBX[i]; if (!o.solid) continue;
      if (o.r !== undefined){ if (perto(o.x, o.y)[0] < MARXE + o.r) OBX.splice(i, 1); continue; }
      for (let it = 0; it < 30; it++){
        let pior = null; for (let u = 0; u <= 4; u++) for (let v = 0; v <= 4; v++){ const px = o.x + o.w * u / 4, py = o.y + o.d * v / 4, [d, sg] = perto(px, py); if (d < MARXE && (!pior || d < pior[0])) pior = [d, sg, px, py]; }
        if (!pior) break;
        const [d, [[ax, ay], [bx, by]], px, py] = pior, l = Math.hypot(bx - ax, by - ay) || 1; let nx = -(by - ay) / l, ny = (bx - ax) / l;
        if ((px - ax) * nx + (py - ay) * ny < 0){ nx = -nx; ny = -ny; }
        const mv = MARXE - d + 1; o.x += nx * mv; o.y += ny * mv; if (o.src){ o.src.x = o.x; o.src.y = o.y; }
      } } }
  for (let cy = 0; cy < GH; cy++) for (let cx = 0; cx < GW; cx++){
    const x = cx * CEL + CEL / 2, y = cy * CEL + CEL / 2; let t = 0;
    if (enPonte(x, y)) t = 6; else if (eMar(x, y)) t = 2; else if (naEstrada(x, y)) t = 1; else if (noRio(x, y)) t = 2;
    else if (preMar(x, y)) t = 3;
    else if (vinas.some(([vx, vy, vw, vh]) => x > vx && x < vx + vw && y > vy && y < vy + vh)) t = 5;
    TER[cy * GW + cx] = t;
  }
  /* as pegadas dos edificios e das árbores fan de obstáculo tamén para o GPS */
  for (const o of OBX){ if (!o.solid) continue;
    const x0 = o.r ? o.x - o.r : o.x, y0 = o.r ? o.y - o.r : o.y, x1 = o.r ? o.x + o.r : o.x + o.w, y1 = o.r ? o.y + o.r : o.y + o.d;
    for (let cy = Math.floor(y0 / CEL); cy <= Math.floor((y1 - .01) / CEL); cy++) for (let cx = Math.floor(x0 / CEL); cx <= Math.floor((x1 - .01) / CEL); cx++){
      if (cx < 0 || cy < 0 || cx >= GW || cy >= GH) continue; const i = cy * GW + cx;
      const ccx = cx * CEL + CEL / 2, ccy = cy * CEL + CEL / 2;
      if (o.r && Math.hypot(ccx - o.x, ccy - o.y) > o.r + 1.5) continue;
      if (TER[i] !== 1 && TER[i] !== 6) TER[i] = 5; } }
  const terreo = (x, y) => x < 4 || y < 4 || x > MW - 4 || y > MH - 4 ? 5 : TER[Math.floor(y / CEL) * GW + Math.floor(x / CEL)];
  const VEL = [.5, 1, 0, .62, .42, .5, 1];
  /* reixa de baldes (64 px) para buscar só os obxectos próximos */
  const BK = 64, BW = Math.ceil(MW / BK), BH = Math.ceil(MH / BK), BALDE = Array.from({length: BW * BH}, () => []);
  for (const o of OBX){ const x0 = o.w !== undefined ? o.x : o.x - 4, y0 = o.w !== undefined ? o.y : o.y - 4, x1 = o.w !== undefined ? o.x + o.w : o.x + 4, y1 = o.w !== undefined ? o.y + o.d : o.y + 4;
    for (let j = Math.max(0, Math.floor(y0 / BK)); j <= Math.min(BH - 1, Math.floor(y1 / BK)); j++) for (let i = Math.max(0, Math.floor(x0 / BK)); i <= Math.min(BW - 1, Math.floor(x1 / BK)); i++) BALDE[j * BW + i].push(o); }
  const preto = (x, y, r = 12) => { const out = new Set(); for (let j = Math.max(0, Math.floor((y - r) / BK)); j <= Math.min(BH - 1, Math.floor((y + r) / BK)); j++) for (let i = Math.max(0, Math.floor((x - r) / BK)); i <= Math.min(BW - 1, Math.floor((x + r) / BK)); i++) for (const o of BALDE[j * BW + i]) out.add(o); return out; };
  /* ---- vida no contorno: barcos na ría, mariscadoras nas praias, poda nas viñas ---- */
  const todoMar = (x, y, d) => { const i = Math.floor(x / CEL), j = Math.floor(y / CEL); for (let a = -d; a <= d; a++) for (let b = -d; b <= d; b++) if (!marCel(i + a, j + b)) return false; return true; };
  const augaLibre = (x, y) => todoMar(x, y, 1) && !enPonte(x, y);
  const liñaAuga = (x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6); for (let k = 1; k <= n; k++) if (!augaLibre(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n)) return false; return true; };
  const BARCOS = [];
  for (let i = 0, n = 0; i < 400 && n < 16; i++){ const x = 40 + rnd(i * 13 + 1) * (MW - 80), y = 30 + rnd(i * 13 + 2) * (MH - 60); if (!augaLibre(x, y) || !todoMar(x, y, 3)) continue;
    const k = ['dorna', 'pesqueiro', 'dorna', 'bateeiro'][n % 4];
    BARCOS.push({k, x, y, ang: rnd(i) * 6.28, v: k === 'dorna' ? 10 : 16 + rnd(i + 5) * 8, tx: x, ty: y, cor: ['#e0443a', '#2a70c0', '#3fae4a', '#ffd23a'][n % 4], t: rnd(i) * 9}); n++; }
  const MARISC = [];
  { const areas = []; for (let j = 0; j < GH; j += 2) for (let i = 0; i < GW; i += 2){ const x = i * CEL + 3, y = j * CEL + 3; if (TER[j * GW + i] === 3 && !naEstrada(x, y, 26) && preMar(x, y, 1)) areas.push([x, y]); }
    for (let k = 0; k < 9 && areas.length; k++){ const [cx, cy] = areas[Math.floor(rnd(k * 17 + 3) * areas.length)];
      for (let j = 0; j < 3; j++){ const x = cx + (rnd(k * 5 + j) - .5) * 14, y = cy + (rnd(k * 5 + j + 9) - .5) * 14; if (eMar(x, y)) continue; MARISC.push({x, y, hx: x, hy: y, t: rnd(k + j) * 6, dx: 0, dy: 0, cor: ['#2a70c0', '#e0443a', '#3fae4a'][j % 3]}); } } }
  const VENDIM = [];
  vinas.forEach(([vx, vy, vw, vh], a) => { for (let j = 0; j < 3; j++){ const fila = 1 + Math.floor(rnd(a * 7 + j) * Math.max(1, (vh - 12) / 9)), y = vy + 6 + fila * 9 - 3, x = vx + 8 + rnd(a * 3 + j) * (vw - 16);
    if (naEstrada(x, y, 24)) continue; VENDIM.push({x, y, x0: vx + 4, x1: vx + vw - 4, dir: j % 2 ? 1 : -1, t: rnd(a + j * 3) * 5, colle: 0, cor: ['#e8603a', '#3a78c8', '#ffd23a'][j], cesta: j !== 1}); } });
  const TRACTOR = (() => { const [vx, vy, vw, vh] = vinas[0]; return {ruta: [[vx - 8, vy - 8], [vx + vw + 8, vy - 8], [vx + vw + 8, vy + vh + 8], [vx - 8, vy + vh + 8]], s: 0, x: vx, y: vy, ang: 0}; })();
  const lonTr = TRACTOR.ruta.reduce((a, p, i, r) => a + Math.hypot(r[(i + 1) % 4][0] - p[0], r[(i + 1) % 4][1] - p[1]), 0);


  /* ---- sprites ---- */
  const saco = () => spr('saco', () => mk(9, 10, R => { R(0, 2, 9, 8, '#eef8ff'); R(1, 3, 3, 6, '#ffffff'); R(0, 5, 9, 2, '#5fb8ff'); R(3, 0, 3, 2, '#c8dcf0'); }));

  /* ---- chan pintado unha vez (vista cenital; logo dóbrase en isométrico ao debuxar) ---- */
  function mapa(){
    if (SP.mapa) return SP.mapa;
    const c = document.createElement('canvas'); c.width = MW * 2; c.height = MH * 2; const m = c.getContext('2d'); m.scale(2, 2);
    const F = (x, y, w, h, col) => { m.fillStyle = col; m.fillRect(x, y, w, h); };
    F(0, 0, MW, MH, '#8acb6a');
    /* leiras e prados de cores distintas, coma o mosaico do Salnés visto de arriba */
    for (let i = 0; i < 150; i++){ const x = rnd(i * 13 + 3) * MW, y = rnd(i * 13 + 7) * MH, w = 30 + rnd(i * 13 + 11) * 70, h = 24 + rnd(i * 13 + 5) * 50, tipo = i % 5;
      const col = ['#9ad878', '#7cbc5c', '#b8d880', '#c8b47a', '#86c466'][tipo]; F(x, y, w, h, col);
      if (tipo === 3){ for (let yy = y + 3; yy < y + h; yy += 4) F(x, yy, w, 1, '#a8925a'); }          // terra arada
      else if (tipo === 2){ for (let xx = x + 2; xx < x + w; xx += 6) F(xx, y, 2, h, '#c8e490'); }     // prado segado
      else if (tipo === 4){ for (let k = 0; k < w * h / 120; k++) F(x + rnd(i + k * 3) * w, y + rnd(i + k * 5) * h, 2, 2, '#6aa84a'); }
      F(x, y + h - 1, w, 1.5, '#5a9a42'); F(x + w - 1, y, 1.5, h, '#5a9a42'); }
    for (let i = 0; i < 1400; i++) F(rnd(i) * MW, rnd(i + 9) * MH, 3, 2, i % 3 === 0 ? '#7aba5a' : i % 3 === 1 ? '#9ad87a' : '#86c86a');
    for (let i = 0; i < 260; i++){ const x = rnd(i * 7 + 1) * MW, y = rnd(i * 7 + 2) * MH; F(x, y, 1.5, 1.5, ['#ffffff', '#ffe066', '#ff9ac0', '#c8a8ff'][i % 4]); }
    /* viñas de albariño (emparrado baixo) */
    for (const [vx, vy, vw, vh] of vinas){ F(vx, vy, vw, vh, '#b89a6a'); for (let y = vy + 4; y < vy + vh; y += 9) F(vx, y, vw, 1, '#a88a5a'); }
    m.strokeStyle = '#7a5a34'; m.lineWidth = .7; for (const [vx, vy, vw, vh] of vinas) for (let k = 0; k < vw * vh / 900; k++){ const x = vx + 6 + rnd(vx + k * 7) * (vw - 12), y = vy + 4 + Math.floor(rnd(vy + k * 5) * (vh - 8) / 9) * 9 + 4.5; m.beginPath(); for (let q = 0; q < 6; q++){ const a = rnd(x + q) * 3; m.moveTo(x - 3 * Math.cos(a), y - 1.5 * Math.sin(a)); m.lineTo(x + 3 * Math.cos(a), y + 1.5 * Math.sin(a)); } m.stroke(); }
    /* mar, praias e illa */
    for (let j = 0; j < MGH; j++) for (let i = 0; i < MGW; i++){ const x = i * CEL, y = j * CEL;
      if (marCel(i, j)) F(x, y, CEL, CEL, [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const ii = i + a, jj = j + b; return ii >= 0 && jj >= 0 && ii < MGW && jj < MGH && !marCel(ii, jj); }) ? '#7cc8f0' : '#4aa0e0');
      else if (preMar(x + 3, y + 3, 1)) F(x, y, CEL, CEL, '#f2dca0'); }
    m.lineJoin = m.lineCap = 'round'; for (const [w, col] of [[14, '#7cc8f0'], [10, '#4aa0e0']]){ m.strokeStyle = col; m.lineWidth = w; m.beginPath(); RIO.forEach(([x, y], i) => i ? m.lineTo(x, y) : m.moveTo(x, y)); m.stroke(); }
    for (let i = 0; i < 260; i++){ const x = rnd(i * 3) * MW, y = rnd(i * 3 + 1) * MH; if (eMar(x, y) && eMar(x + 8, y)) F(x, y, 6, 1, '#8ad0f8'); }
    /* auga máis fonda lonxe da costa e escuma na beira */
    for (let j = 0; j < MGH; j++) for (let i = 0; i < MGW; i++){ if (!marCel(i, j)) continue; let lonxe = true; for (let a = -3; a <= 3 && lonxe; a++) for (let b = -3; b <= 3; b++) if (!marCel(i + a, j + b) && i + a >= 0 && j + b >= 0 && i + a < MGW && j + b < MGH){ lonxe = false; break; } if (lonxe) F(i * CEL, j * CEL, CEL, CEL, 'rgba(30,90,170,.22)'); }
    for (let j = 0; j < MGH; j++) for (let i = 0; i < MGW; i++){ if (!marCel(i, j)) continue; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const ii = i + a, jj = j + b; return ii >= 0 && jj >= 0 && ii < MGW && jj < MGH && !marCel(ii, jj); }) && (i * 7 + j * 3) % 3) F(i * CEL + 1, j * CEL + 2, 3, 1.2, '#e8f6ff'); }
    /* bateas na ría */
    for (let i = 0; i < 26; i++){ const x = 360 + rnd(i * 5) * 560, y = 20 + rnd(i * 5 + 2) * 860; if (!eMar(x, y) || !eMar(x + 20, y + 14) || !eMar(x - 12, y) || Math.abs(y - 538) < 30) continue; F(x, y, 20, 14, '#6a4a2a'); for (let k = 0; k < 4; k++) F(x + 2 + k * 5, y + 2, 1, 10, '#a8805a'); }
    /* xardíns dos pazos e paseo da Calzada */
    for (const p of pazos){
      if (p.id === 'fef'){   /* praza de Fefiñáns: lousas de granito diante do pazo e da igrexa de San Bieito */
        const px = p.x - 8, py = p.y + p.h - 2, pw = p.w + 52, ph = 22; F(px, py, pw, ph, '#d8ccb0');
        for (let yy = py; yy < py + ph; yy += 4) F(px, yy, pw, .6, '#bcae92'); for (let yy = py, f = 0; yy < py + ph; yy += 4, f++) for (let xx = px + (f % 2) * 3; xx < px + pw; xx += 6) F(xx, yy, .6, 4, '#c4b69a');
        F(px, py, pw, 1, '#a89a80'); F(p.x - 10, p.y - 8, p.w + 20, p.h + 6, '#6ab85a'); continue; }
      F(p.x - 10, p.y - 8, p.w + 20, p.h + 18, '#6ab85a'); for (let x = p.x - 10; x < p.x + p.w + 10; x += 6) F(x, p.y + p.h + 7, 5, 3, '#3a8a3a'); F(p.x + p.w / 2 - 3, p.y + p.h, 6, 10, '#e8d8b0'); }
    { const d = DEST.calzada; F(d.bx - 6, d.by - 8, 10, 46, '#e8d8b0'); }
    { const d = DEST.torre, x = d.bx, y = d.by;   /* illote da Figueira: areal e penedos arredor da torre, e bancos de marisqueo coa marea baixa */
      for (const [a, b, rx, ry, col] of [[x - 8, y + 16, 22, 10, 'rgba(232,212,150,.55)'], [x + 2, y - 14, 16, 7, 'rgba(232,212,150,.45)']]){ m.fillStyle = col; m.beginPath(); m.ellipse(a, b, rx, ry, .3, 0, 7); m.fill(); }
      m.fillStyle = '#ead6a0'; m.beginPath(); m.ellipse(x, y, 13, 11, 0, 0, 7); m.fill();
      for (let k = 0; k < 16; k++){ const a = k / 16 * 6.28, rr = 8 + rnd(k + 40) * 4; m.fillStyle = k % 3 ? '#8a847a' : '#a8a296'; m.beginPath(); m.ellipse(x + Math.cos(a) * rr, y + Math.sin(a) * rr * .85, 2.4 + rnd(k) * 1.6, 1.8 + rnd(k + 3) * 1.2, a, 0, 7); m.fill(); }
      for (let k = 0; k < 10; k++) F(x - 11 + rnd(k * 9) * 22, y - 10 + rnd(k * 9 + 1) * 20, 1.5, 1, '#3a6a3a');
      F(x + 6, y - 2.5, 22, 5, '#b8ac94'); F(x + 6, y - 2.5, 22, .8, '#8a7e68'); F(x + 6, y + 1.7, 22, .8, '#8a7e68'); for (let k = 0; k < 22; k += 3) F(x + 6 + k, y - 1.7, .5, 3.4, '#a89c84'); }
    { F(SANTA.x - 5, SANTA.y - 4, 50, 34, '#b8d890'); F(SANTA.x - 5, SANTA.y - 4, 50, 1, '#a8a08a'); F(SANTA.x - 5, SANTA.y + 29, 50, 1, '#a8a08a'); F(SANTA.x - 5, SANTA.y - 4, 1, 34, '#a8a08a'); F(SANTA.x + 44, SANTA.y - 4, 1, 34, '#a8a08a');
      for (let k = 0; k < 9; k++){ F(SANTA.x + 2 + k * 4, SANTA.y + 22, 2.5, 4, '#d8d4cc'); F(SANTA.x + 2 + k * 4, SANTA.y + 22, 2.5, .8, '#f4f2ee'); } }
    /* outeiros e peiraos das referencias */
    for (const r of REF){ const [x, y] = REFP[r.k];
      if (r.k === 'colexio'){ F(x - 16, y + 6, 26, 16, '#e0703a'); m.strokeStyle = '#ffffff'; m.lineWidth = .8; m.strokeRect(x - 14, y + 8, 22, 12); F(x - 3, y + 8, .8, 12, '#ffffff'); F(x - 18, y + 4, 34, 1.5, '#4a4a52'); }
      else if (r.k === 'gardaria'){ F(x - 14, y + 5, 30, 14, '#f2dca0'); for (let k = 0; k < 30; k += 3) F(x - 14 + k, y + 19, 1.5, 1.5, '#e0443a'); }
      else if (r.k === 'castrelo'){ F(x - 30, y - 12, 66, 36, '#7ab85a'); for (let k = 0; k < 66; k += 5) F(x - 30 + k, y + 24, 4, 2, '#3a8a3a'); F(x + 14, y + 6, 20, 10, '#c8b898'); }
      if (r.k === 'pastora'){ for (const [rr, col] of [[38, '#5a9a3a'], [28, '#6aa84a'], [16, '#7ab85a']]){ m.fillStyle = col; m.beginPath(); m.arc(x, y, rr, 0, 7); m.fill(); } F(x - 18, y + 10, 26, 10, '#d8c8a0'); }
      else if (r.k === 'castro'){ for (const [rr, col] of [[22, '#6aa84a'], [14, '#7ab85a']]){ m.fillStyle = col; m.beginPath(); m.arc(x, y, rr, 0, 7); m.fill(); } }
      else if (r.k === 'xufre' || r.k === 'portovg'){ F(x - 14, y - 2, 28, 5, '#a89a84'); F(x - 14, y - 2, 28, 1, '#c8bca8');
        for (const [dx, cc] of [[-10, '#e0443a'], [0, '#2a70c0'], [10, '#3fae4a']]){ F(x + dx - 3, y + 6, 7, 4, '#4a2c20'); F(x + dx - 2, y + 6, 5, 3, cc); } }
      else if (r.k === 'compostela'){ F(x - 6, y + 2, 6, 2, '#e85a8a'); F(x + 6, y + 3, 6, 2, '#5fb8ff'); }
      else if (r.k === 'faro'){ F(x - 7, y - 6, 14, 12, '#a8a8a8'); }
      else if (r.k === 'santome'){   /* peirao de pedra cara ao mar e rampla das dornas */
        F(x - 22, y - 3, 22, 6, '#a89a84'); F(x - 22, y - 3, 22, 1, '#c8bca8'); F(x - 22, y + 2, 22, 1, '#8a7e68'); for (let k = 0; k < 22; k += 4) F(x - 22 + k, y - 2, .6, 4, '#968a74');
        F(x - 26, y - 5, 5, 10, '#a89a84'); F(x - 6, y + 6, 10, 10, '#c8b890'); }
      else if (r.k === 'lobeira'){   /* o monte: curvas de nivel, rochas de granito e o camiño en zigzag ata a cruz */
        for (const [rr, col] of [[46, '#6aa84a'], [36, '#5e9c42'], [26, '#548e3c'], [16, '#6a9a4a'], [8, '#a8a088']]){ m.fillStyle = col; m.beginPath(); m.ellipse(x, y, rr * 1.1, rr, 0, 0, 7); m.fill(); }
        for (let k = 0; k < 14; k++){ const a = rnd(k * 3 + 70) * 6.28, rr = 10 + rnd(k * 3 + 71) * 30; m.fillStyle = '#b8b0a0'; m.beginPath(); m.ellipse(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 2.2, 1.6, a, 0, 7); m.fill(); }
        m.strokeStyle = '#d8c8a0'; m.lineWidth = 2; m.beginPath(); m.moveTo(x - 6, y + 46); for (let k = 0; k < 6; k++) m.lineTo(x + (k % 2 ? 16 : -16) * (1 - k / 7), y + 40 - k * 7); m.lineTo(x, y + 2); m.stroke(); }
      else if (r.k === 'codax'){ F(x - 18, y - 10, 36, 30, '#c8c0b0'); F(x - 18, y + 12, 36, 8, '#8a8a92'); for (let k = 0; k < 36; k += 5) F(x - 18 + k, y + 12, 3, 8, '#9a9aa2'); }
      else if (r.k === 'arnelas'){ F(x - 4, y - 13, 8, 26, '#b8ac94'); F(x - 4, y - 13, .8, 26, '#8a7e68'); F(x + 3.2, y - 13, .8, 26, '#8a7e68'); F(x - 12, y - 16, 24, 4, '#c8b898'); F(x - 12, y + 12, 24, 4, '#c8b898'); }
      else if (r.k === 'xulian'){ F(x - 16, y + 6, 28, 10, '#d8ccb0'); for (let k = 0; k < 28; k += 4) F(x - 16 + k, y + 6, .6, 10, '#c4b69a'); }
      else if (r.k === 'toxa'){ F(x - 10, y + 4, 20, 8, '#d8ccb0'); } }
    /* estradas */
    m.lineJoin = m.lineCap = 'round';
    /* asfalto con gran: un padrón de puntos claros e escuros */
    const gran = document.createElement('canvas'); gran.width = gran.height = 24; { const q = gran.getContext('2d'); q.fillStyle = '#76767f'; q.fillRect(0, 0, 24, 24); for (let i = 0; i < 60; i++){ q.fillStyle = i % 3 ? '#6c6c75' : '#84848d'; q.fillRect(rnd(i * 3 + 500) * 24 | 0, rnd(i * 3 + 501) * 24 | 0, 1, 1); } }
    const asf = m.createPattern(gran, 'repeat');
    for (const [w, col] of [[36, '#4a4a52'], [33, '#e8e4dc'], [30, '#7a7a84'], [27, '#f2ece0'], [25.5, asf]]){ m.strokeStyle = col; m.lineWidth = w; for (const e of ESTRADAS){ m.beginPath(); e.forEach(([x, y], i) => i ? m.lineTo(x, y) : m.moveTo(x, y)); m.stroke(); } }
    m.strokeStyle = '#f2ece0'; m.lineWidth = 1.5; m.setLineDash([6, 8]); for (const e of ESTRADAS){ m.beginPath(); e.forEach(([x, y], i) => i ? m.lineTo(x, y) : m.moveTo(x, y)); m.stroke(); } m.setLineDash([]);
    /* ponte da Illa: piares na auga e taboleiro */
    { const [ax, ay] = PONTE[0], [bx, by] = PONTE[PONTE.length - 1], n = 20;
      for (let i = 1; i < n; i++){ const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n; if (eMar(x, y)) F(x - 2, y + 19, 4, 5, 'rgba(20,40,80,.35)'); }
      m.strokeStyle = '#4a4a52'; m.lineWidth = 40; m.beginPath(); PONTE.forEach(([x, y], i) => i ? m.lineTo(x, y) : m.moveTo(x, y)); m.stroke(); m.strokeStyle = '#7a7a84'; m.lineWidth = 36; m.beginPath(); PONTE.forEach(([x, y], i) => i ? m.lineTo(x, y) : m.moveTo(x, y)); m.stroke();
      m.strokeStyle = '#f2ece0'; m.lineWidth = 1.5; m.setLineDash([6, 8]); m.beginPath(); PONTE.forEach(([x, y], i) => i ? m.lineTo(x, y) : m.moveTo(x, y)); m.stroke(); m.setLineDash([]); }
    /* sombras dos edificios no chan (o sol vén do oeste) */
    for (const o of OBX){ if (!o.solid) continue;
      if (o.r){ m.fillStyle = 'rgba(30,50,20,.28)'; m.beginPath(); m.ellipse(o.x + 3, o.y + 2, 5, 3.5, 0, 0, 7); m.fill(); }
      else { const s = Math.min(14, o.h * .45); m.fillStyle = 'rgba(30,40,20,.26)'; m.beginPath(); m.moveTo(o.x + o.w, o.y); m.lineTo(o.x + o.w + s, o.y + s * .6); m.lineTo(o.x + o.w + s, o.y + o.d + s * .6); m.lineTo(o.x + s, o.y + o.d + s * .6); m.lineTo(o.x, o.y + o.d); m.lineTo(o.x + o.w, o.y + o.d); m.closePath(); m.fill(); } }
    SP.mapa = c; return c;
  }
  LAB.push(...[['CAMBADOS', 760, 900], ['VILANOVA DE AROUSA', 600, 370], ['A ILLA DE AROUSA', 260, 300], ['VILAGARCÍA', 1000, 210], ['RÍA DE AROUSA', 420, 160], ['BAIÓN', 1250, 440], ['RIBADUMIA', 994, 740], ['río Umia', 774, 676]].map(([t, x, y]) => ({t, x, y, z: 0, s: 11, grande: true})));
  for (const [k, d] of Object.entries(DEST)) if (!N.entregas.includes(k) && d.tipo !== 'pazo') LAB.push({t: d.nome, x: d.bx, y: d.by, z: 28, s: 6});

  /* ---- estado ---- */
  const S = {charcos: [], patinan: 0, t: 0, xeo: 100, pts: 0, golpes: 0, fin: false, temblor: 0, entregas: F5 ? [{...META5, feito: false}] : N.entregas.map(k => ({k, ...DEST[k], feito: false})), voos: [], golpeT: 0, saudos: {},
    aten: 100, dorme: false, rebuscaT: 0, bolsas: N.bolsas, bolsoT: 0, tirado: [], rasto: [], rastoD: 0, bocexo: false};
  const van = F5 ? {x: PRAZA.x, y: PRAZA.y, ang: Math.PI * .96, v: 0, ix: 0, iy: 0} : {x: CASA.x, y: CASA.y, ang: -Math.PI / 2, v: 0, ix: 0, iy: 0};
  /* fase 5: a patrulla vai polo mesmo camiño ca o coche de Aurita (segue o seu rastro) */
  const patr = {x: PRAZA.x - 4, y: PRAZA.y - 30, ang: Math.PI, d: 0, paraT: N.saida || 0, sirena: false};
  if (F5){ S.rasto.push({x: patr.x, y: patr.y, d: 0}); S.rastoD = Math.hypot(van.x - patr.x, van.y - patr.y); S.rasto.push({x: van.x, y: van.y, d: S.rastoD}); }
  const enRasto = d => { const A = S.rasto; let lo = 0, hi = A.length - 1; while (hi - lo > 1){ const m = (lo + hi) >> 1; if (A[m].d <= d) lo = m; else hi = m; } const a = A[lo], b = A[hi], k = b.d > a.d ? Math.max(0, Math.min(1, (d - a.d) / (b.d - a.d))) : 0; return [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, Math.atan2(b.x - a.x, -(b.y - a.y))]; };
  const ROTAS = F5 ? [
    {quen: 'guillermo', cor: '#9a9ea8', furg: true, ruta: ESTRADAS[6].concat(ESTRADAS[7].slice(1))},
    {quen: 'veronica', cor: '#e6d3a3', ruta: ESTRADAS[0]},
    {quen: 'outro', cor: '#5fb8ff', ruta: ESTRADAS[8].slice().reverse()},
    {quen: 'outro2', cor: '#e0443a', ruta: ESTRADAS[2].concat(ESTRADAS[3].slice(1))},
  ].slice(0, N.coches) : [
    {quen: 'veronica', cor: '#e6d3a3', ruta: ESTRADAS[0]},
    {quen: 'aurita', cor: '#1e1e26', ruta: ESTRADAS[2].concat(ESTRADAS[3].slice(1))},
    {quen: 'outro', cor: '#5fb8ff', ruta: ESTRADAS[4]},
    {quen: 'outro2', cor: '#5cc28a', ruta: ESTRADAS[1].concat(ESTRADAS[7].slice(1))},
  ].slice(0, N.coches);
  const coches = ROTAS.map((r, i) => { const lonx = r.ruta.reduce((a, p, j) => j ? a + Math.hypot(p[0] - r.ruta[j - 1][0], p[1] - r.ruta[j - 1][1]) : 0, 0); return {...r, lonx, s: lonx * (.25 + i * .2), dir: i % 2 ? -1 : 1, x: 0, y: 0, ang: 0}; });
  const ponCoche = c => {
    let s = c.s; for (let j = 1; j < c.ruta.length; j++){ const [ax, ay] = c.ruta[j - 1], [bx, by] = c.ruta[j], l = Math.hypot(bx - ax, by - ay);
      if (s <= l){ const k = s / l, nx = -(by - ay) / l, ny = (bx - ax) / l, lado = 8 * c.dir; c.x = ax + (bx - ax) * k + nx * lado; c.y = ay + (by - ay) * k + ny * lado; c.ang = Math.atan2(bx - ax, -(by - ay)) + (c.dir < 0 ? Math.PI : 0); return; } s -= l; }
  };
  coches.forEach(ponCoche);
  if (window.__debug) window['__f' + (F5 ? 5 : 4)] = window.__f4 = {S, van, patr, coches, DEST, terreo, OBX, PROPS, BARCOS, MARISC, VENDIM};

  let avisoT = 0;
  function aviso(t, cls = '', dur = 2){ const a = $h('h-aviso'); a.textContent = t; a.className = 'aviso on ' + cls; avisoT = dur; }
  function hud(){
    if (F5){
      const a = $h('h-aten'); a.style.width = Math.max(0, S.aten) + '%'; a.style.background = S.dorme ? '#7a6a9a' : S.aten > 45 ? '#3fae4a' : S.aten > 20 ? '#e8b32a' : '#e0443a';
      const gap = S.rastoD - patr.d, q = patr.perdida ? 100 : Math.max(0, Math.min(100, gap / N.despiste * 100)), b = $h('h-pol');
      b.style.width = q + '%'; b.style.background = patr.perdida ? '#3fae4a' : q < 25 ? '#e0443a' : q < 60 ? '#e8b32a' : '#5fb8ff';
      $h('h-polt').textContent = patr.perdida ? 'Despistada!' : 'Despistar';
      $h('h-bol').textContent = S.bolsas; return;
    }
    $h('h-ent').textContent = S.entregas.filter(e => e.feito).length + '/' + S.entregas.length;
    const x = $h('h-xeo'); x.style.width = Math.max(0, S.xeo) + '%'; x.style.background = S.xeo > 40 ? '#5fb8ff' : S.xeo > 18 ? '#e8b32a' : '#e0443a';
    $h('h-pts').textContent = S.pts;
  }

  /* ---- globos redondos nunha esquina ---- */
  const capaG = document.createElement('div'); capaG.className = 'globos3';
  const lenzo = cont.querySelector('.lenzo'); lenzo.appendChild(capaG);
  let globoA = null;
  const urlsCara = (id, ex, pose) => [0, 1, 2, 3].map(f => NPR.cara(id, ex, f, pose).toDataURL());
  function globo(imgs, txt, dur = 2, cls = 'm1'){
    if (globoA){ globoA.el.remove(); clearInterval(globoA.iv); }
    const el = document.createElement('div'); el.className = `globo g4 con-texto anima ${cls}`;   /* globo compacto na esquina de arriba, que non tapa o mapa */
    el.innerHTML = `<span class="pezas">${imgs.map(f => `<img class="px" src="${f[0]}" alt="">`).join('')}</span><b class="dito">${txt}</b>`;
    capaG.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
    const ims = [...el.querySelectorAll('img')]; let fi = 0;
    const iv = setInterval(() => { fi++; ims.forEach((im, i) => { if (imgs[i].length > 1) im.src = imgs[i][fi % imgs[i].length]; }); }, 160);
    globoA = {el, iv, t: dur};
  }

  /* ---- GPS: mapa de distancias por estrada ata cada entrega (Dijkstra sobre as casas do terreo) ---- */
  const CUSTO = [2.2, 1, 0, 1.7, 2.8, 0, 1];
  function campo(e){
    if (e.campo) return e.campo;
    const n = GW * GH, d = new Float64Array(n).fill(1e9), h = [], push = (v, i) => { h.push([v, i]); let k = h.length - 1; while (k){ const p = (k - 1) >> 1; if (h[p][0] <= h[k][0]) break; [h[p], h[k]] = [h[k], h[p]]; k = p; } };
    const pop = () => { const top = h[0], last = h.pop(); if (h.length){ h[0] = last; let k = 0; for (;;){ const l = 2 * k + 1, r = l + 1; let m = k; if (l < h.length && h[l][0] < h[m][0]) m = l; if (r < h.length && h[r][0] < h[m][0]) m = r; if (m === k) break; [h[m], h[k]] = [h[k], h[m]]; k = m; } } return top; };
    const i0 = Math.floor(e.y / CEL) * GW + Math.floor(e.x / CEL); d[i0] = 0; push(0, i0);
    while (h.length){
      const [v, i] = pop(); if (v > d[i]) continue; const x = i % GW, y = (i / GW) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){
        if (!dx && !dy) continue; const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= GW || yy >= GH) continue;
        const j = yy * GW + xx, c = CUSTO[TER[j]]; if (!c) continue;
        if (dx && dy && (!CUSTO[TER[y * GW + xx]] || !CUSTO[TER[yy * GW + x]])) continue;   // sen cortar esquinas de mar
        const nv = v + c * (dx && dy ? 1.414 : 1); if (nv < d[j]){ d[j] = nv; push(nv, j); }
      }
    }
    return (e.campo = d);
  }
  /* camiño desde un punto: bota abaixo polo campo de distancias */
  function camino(e, x, y, max = 260){
    const d = campo(e); let cx = Math.floor(x / CEL), cy = Math.floor(y / CEL), i = cy * GW + cx;
    if (d[i] >= 1e9){ let mel = 1e9; for (let r = 1; r < 4 && mel >= 1e9; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ const xx = cx + dx, yy = cy + dy; if (xx < 0 || yy < 0 || xx >= GW || yy >= GH) continue; const j = yy * GW + xx; if (d[j] < mel){ mel = d[j]; i = j; } } }
    const P = [[x, y]]; let lonx = 0;
    for (let k = 0; k < max && d[i] > 0; k++){
      const ix = i % GW, iy = (i / GW) | 0; let mj = i;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){ const xx = ix + dx, yy = iy + dy; if (xx < 0 || yy < 0 || xx >= GW || yy >= GH) continue; const j = yy * GW + xx; if (d[j] < d[mj]) mj = j; }
      if (mj === i) break; i = mj; const p = [(i % GW) * CEL + CEL / 2, ((i / GW) | 0) * CEL + CEL / 2]; lonx += Math.hypot(p[0] - P[P.length - 1][0], p[1] - P[P.length - 1][1]); P.push(p);
    }
    P.push([e.x, e.y]); return {P, lonx, custo: d[i]};
  }
  const GPS = {e: null, P: [], dir: 0, lonx: 0, t: 0};
  function gps(){
    const pend = S.entregas.filter(e => !e.feito); if (!pend.length){ GPS.e = null; return; }
    const ix = Math.floor(van.y / CEL) * GW + Math.floor(van.x / CEL);
    pend.sort((a, b) => campo(a)[ix] - campo(b)[ix]);
    const e = pend[0], c = camino(e, van.x, van.y);
    GPS.e = e; GPS.P = c.P; GPS.lonx = c.lonx;
    /* apunta ao punto máis afastado do camiño (ata 6 casas) que se vexa en liña recta sen mar nin edificios */
    const libre = (p) => { const n = Math.ceil(Math.hypot(p[0] - van.x, p[1] - van.y) / 2); for (let k = 1; k <= n; k++){ const t = terreo(van.x + (p[0] - van.x) * k / n, van.y + (p[1] - van.y) * k / n); if (t === 2 || t === 5) return false; } return true; };
    let q = c.P[Math.min(c.P.length - 1, 1)];
    for (let k = 2; k < Math.min(c.P.length, 7); k++){ if (libre(c.P[k])) q = c.P[k]; else break; }
    GPS.dir = Math.atan2(q[0] - van.x, -(q[1] - van.y));
  }
  const difA = (a, b) => { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };
  if (window.__debug){ window.__f4.GPS = GPS; window.__f4.campo = campo; window.__f4.GW = GW; window.__f4.mapa = mapa; }
  const AXUDA = {facil: .45, normal: .32, dificil: .2}[api.nivel] ?? .32;   // canto "imán" ten o GPS sobre o volante: só endereita un pouco se apuntas case pola estrada

  /* ---- volante: arrastra o dedo cara a onde queres ir; a marca vermella apunta alí ---- */
  const ctl = {dir: null, acel: 0};
  if (window.__debug) window.__f4.ctl = ctl;
  const vol = cont.querySelector('.volante'), volSvg = vol.querySelector('svg');
  let vId = null, mId = null, volVisto = van.ang;
  const dirDe = (e, el, ox, oy) => { const r = el.getBoundingClientRect(); const x = e.clientX - (r.left + (ox ?? r.width / 2)), y = e.clientY - (r.top + (oy ?? r.height / 2)); return Math.hypot(x, y) < 10 ? null : scr2mundo(x, y); };
  /* acelerador progresivo: canto máis lonxe do centro do volante, máis rápido; preto do centro vai amodiño, para manobrar */
  const forza = (e, el) => { const r = el.getBoundingClientRect(), d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)); return Math.max(.38, Math.min(1, (d - 8) / (r.width * .36))); };
  vol.addEventListener('pointerdown', e => { e.preventDefault(); vId = e.pointerId; vol.setPointerCapture(vId); vol.classList.add('on'); ctl.dir = dirDe(e, vol) ?? van.ang; ctl.acel = forza(e, vol); });
  vol.addEventListener('pointermove', e => { if (e.pointerId === vId){ const d = dirDe(e, vol); if (d !== null) ctl.dir = d; ctl.acel = forza(e, vol); } });
  const volFin = e => { if (e.pointerId !== vId) return; vId = null; vol.classList.remove('on'); ctl.acel = 0; ctl.dir = null; };
  vol.addEventListener('pointerup', volFin); vol.addEventListener('pointercancel', volFin);
  /* tamén se pode conducir tocando o mapa: a furgoneta vai cara ao dedo */
  const canvasEl = cont.querySelector('canvas');
  /* a furgoneta xa non está sempre no centro (a cámara mira cara adiante), así que o dedo mídese desde onde está ela */
  const vanPant = () => [S.vsx ?? VW / 2, S.vsy ?? VH * .6];
  const dirMapa = e => { const r = canvasEl.getBoundingClientRect(), k = r.width / VW, [vx, vy] = vanPant(); return dirDe(e, canvasEl, vx * k, vy * k); };
  const forzaMapa = e => { const r = canvasEl.getBoundingClientRect(), k = r.width / VW, [vx, vy] = vanPant(); return Math.max(.4, Math.min(1, Math.hypot(e.clientX - r.left - vx * k, e.clientY - r.top - vy * k) / (70 * k))); };
  canvasEl.addEventListener('pointerdown', e => { e.preventDefault(); mId = e.pointerId; canvasEl.setPointerCapture(mId); ctl.dir = dirMapa(e) ?? van.ang; ctl.acel = forzaMapa(e); });
  canvasEl.addEventListener('pointermove', e => { if (e.pointerId === mId){ const d = dirMapa(e); if (d !== null) ctl.dir = d; ctl.acel = forzaMapa(e); } });
  const mapaFin = e => { if (e.pointerId !== mId) return; mId = null; ctl.acel = 0; ctl.dir = null; };
  canvasEl.addEventListener('pointerup', mapaFin); canvasEl.addEventListener('pointercancel', mapaFin);
  /* fase 5: botóns de Aurita (bolsazo) e de Patrucha (bota roupa e bolsas á patrulla) */
  function bolsazo(){
    if (!F5 || S.fin || S.bolsoT > 0) return; S.bolsoT = .8;
    const durmía = S.dorme; S.aten = 100; S.dorme = false; S.bocexo = false; S.zasT = .5;
    globo([urlsCara('aurita', 'berro', 'bolsoArriba'), urlsCara('moncha', durmía ? 'susto' : 'enfado')], durmía ? ['Moncha! Esperta!', 'Ao volante non se dorme!', 'Que nos matas!'][S.golpes % 3] : 'Moncha, ollo á estrada!', 1.5, 'm2');
    if (!durmía && S.aten > 80) aviso('Zas! Moncha xa estaba esperta…', '', 1.2);
    hud();
  }
  function roupa(){
    if (!F5 || S.fin) return;
    if (S.bolsas <= 0){ aviso('Patrucha xa non ten máis roupa que botar!', 'mal', 1.4); return; }
    if (S.rebuscaT > 0){ if (!S.saudos.rebusca){ S.saudos.rebusca = 1; aviso('Patrucha está rebuscando nas bolsas… agarda un pouco', '', 1.4); } return; }
    S.bolsas--; S.rebuscaT = N.rebusca; const fx = Math.sin(van.ang), fy = -Math.cos(van.ang), k = S.bolsas % 4;
    const [qx, qy] = enRasto(Math.max(0, S.rastoD - 16)), ft = .59; S.tirado.push({x: van.x, y: van.y, z: 10, vz: 30, vx: (qx - van.x) / ft, vy: (qy - van.y) / ft, k: ['blusa', 'bolsa', 'saia', 'bolsa'][k], cor: ['#e0457a', '#f2f2f2', '#2a70c0', '#ffd23a'][k], ang: Math.random() * 6});
    globo([urlsCara('patrucha', 'risa')], ['Toma, a miña blusa!', 'Aí vai a bolsa das compras!', 'Que se me caeu a saia!', 'Isto para o señor garda!'][k], 1.3, 'm3');
    hud();
  }
  if (F5){
    const bB = $h('b-bolso'), bR = $h('b-roupa');
    bB.addEventListener('pointerdown', e => { e.preventDefault(); bolsazo(); });
    bR.addEventListener('pointerdown', e => { e.preventDefault(); roupa(); });
  }
  const teclas = {};
  const kd = e => { if (e.key.startsWith('Arrow')){ e.preventDefault(); teclas[e.key] = e.type === 'keydown'; }
    if (F5 && e.type === 'keydown' && !e.repeat){ if (e.key === 'b' || e.key === 'B' || e.key === ' '){ e.preventDefault(); bolsazo(); } if (e.key === 'r' || e.key === 'R' || e.key === 'Enter'){ e.preventDefault(); roupa(); } } };
  addEventListener('keydown', kd); addEventListener('keyup', kd);

  /* ---- encaixar ---- */
  const pant = cont.querySelector('.pantalla');
  const encaixar = () => {
    if (!document.body.classList.contains('xogando')){ lenzo.style.width = lenzo.style.height = ''; if (VW !== VW0){ VW = VW0; cv.width = VW * 2; cv.style.aspectRatio = VW + '/' + VH; } return; }
    const w = pant.clientWidth, h = pant.clientHeight; if (!w || !h) return;
    const nv = Math.round(Math.max(VW0, Math.min(620, VH * w / h)));
    if (nv !== VW){ VW = nv; cv.width = VW * 2; cv.style.aspectRatio = VW + '/' + VH; }
    const lw = Math.min(w, h * VW / VH); lenzo.style.width = Math.floor(lw) + 'px'; lenzo.style.height = Math.floor(lw * VH / VW) + 'px';
  };
  const roP = new ResizeObserver(encaixar); roP.observe(pant); addEventListener('resize', encaixar); encaixar();
  let pausa = false; const vis = () => { pausa = document.hidden; }; document.addEventListener('visibilitychange', vis);

  const FRASES = ['Xeo fresquiño!', 'Aquí tes o xeo!', 'Para o albariño, ben frío!', 'Xeo para o marisco!', 'Veña, que vou con présa!'];
  function actualizar(dt){
    S.t += dt;
    if (!F5){ S.xeo -= dt * 100 / N.tempo; if (S.xeo <= 0){ S.xeo = 0; hud(); return rematar(false); }
      /* o xeo que se derrite pinga da furgoneta: canto máis tarda, máis auga deixa na estrada */
      const derr = 1 - S.xeo / 100; S.pingaT = (S.pingaT || 0) - dt * (Math.abs(van.v) > 12 ? 1 : .3);
      if (derr > .12 && S.pingaT <= 0){ S.pingaT = 2.6 - derr * 2; S.charcos.push({x: van.x - Math.sin(van.ang) * 9 + (Math.random() - .5) * 3, y: van.y + Math.cos(van.ang) * 9 + (Math.random() - .5) * 3, r: 3 + derr * 5 + Math.random() * 2, t: 0}); if (S.charcos.length > 40) S.charcos.shift(); }
      for (const ch of S.charcos) ch.t += dt; S.charcos = S.charcos.filter(ch => ch.t < 32);
      if (derr > .35 && !S.saudos.pinga){ S.saudos.pinga = 1; aviso('O xeo derrétese e pinga: os coches de detrás poden patinar!', 'mal', 2.4); } }
    if (S.golpeT > 0) S.golpeT -= dt;
    /* po que levantan as rodas cando a furgoneta vai rápida ou xira forte */
    { S.po = (S.po || []).filter(q => (q.t += dt) < .8); S.poT = (S.poT || 0) - dt;
      if (S.poT <= 0 && Math.abs(van.v) > 22){ S.poT = Math.abs(van.w || 0) > 1.5 ? .03 : .07; const bx = van.x - Math.sin(van.ang) * 11, by = van.y + Math.cos(van.ang) * 11; for (const l of [-4, 4]) S.po.push({x: bx + Math.cos(van.ang) * l + (Math.random() - .5) * 2, y: by + Math.sin(van.ang) * l + (Math.random() - .5) * 2, t: 0}); } }
    if (F5){
      /* Moncha vaise despistando; se chega a cero, durmese ao volante */
      if (S.bolsoT > 0) S.bolsoT -= dt; if (S.zasT > 0) S.zasT -= dt;
      if (S.rebuscaT > 0){ S.rebuscaT -= dt; const b = $h('b-roupa'); b.classList.toggle('espera', S.rebuscaT > 0 || S.bolsas <= 0); b.style.setProperty('--carga', Math.round((1 - Math.max(0, S.rebuscaT) / N.rebusca) * 100) + '%'); }
      if (!S.dorme){ S.aten -= dt * 100 / N.sono;
        if (S.aten < 28 && !S.bocexo){ S.bocexo = true; globo([urlsCara('moncha', 'aburrido')], 'Uaaah… que soniño…', 1.4, 'm3'); aviso('Moncha bocexa: dálle co bolso antes de que durma!', 'mal', 1.8); }
        if (S.aten <= 0){ S.aten = 0; S.dorme = true; aviso('Moncha durmiuse ao volante! Bolsazo!', 'mal', 2.2); globo([urlsCara('patrucha', 'susto')], 'Aurita, que se nos dorme!', 1.6, 'm2'); } }
      /* a patrulla: sae da praza e segue o rastro do coche */
      if (patr.paraT > 0){ patr.paraT -= dt; if (patr.paraT <= 0 && !patr.sirena){ patr.sirena = true; aviso('Ninoninooo! A patrulla vai detrás das centolas!', 'mal', 2.2); globo([urlsCara('policia', 'enfado')], 'Alto aí! Esas centolas son pequenas!', 1.8, 'm2'); } }
      else if (!patr.perdida) patr.d = Math.min(S.rastoD, patr.d + N.vPol * dt);
      if (!patr.perdida){ const [x, y, a] = enRasto(patr.d); patr.x = x; patr.y = y; if (Math.abs(difA(a, patr.ang)) < 3) patr.ang += difA(a, patr.ang) * Math.min(1, dt * 8);
        if (S.rastoD - patr.d > N.despiste){ patr.perdida = true; patr.paraT = 0; S.pts += 150; aviso('Despistastes a patrulla! Agora, a Castrelo!', 'ben', 2.4); globo([urlsCara('policia', 'aburrido')], 'Por onde foron estas señoras?!', 1.8, 'm3'); hud(); } }
      /* a roupa que bota Patrucha: voa un pouco, cae e queda na estrada; se a patrulla a pisa, para */
      for (const o of S.tirado){ if (o.z > 0 || o.vz > 0){ o.vz -= 160 * dt; o.z = Math.max(0, o.z + o.vz * dt); o.x += o.vx * dt; o.y += o.vy * dt; if (!o.z) { o.vx = o.vy = 0; o.vz = 0; } } }   // cae no camiño que acaba de facer o coche
      for (let i = S.tirado.length - 1; i >= 0; i--){ const o = S.tirado[i]; if (patr.paraT > 0 || o.z > 2) continue;
        if (Math.hypot(o.x - patr.x, o.y - patr.y) < 12){ S.tirado.splice(i, 1); patr.paraT = N.cego; S.pts += 40; patr.cego = o;
          aviso(o.k === 'bolsa' ? 'A patrulla tropezou coa bolsa da compra!' : 'A roupa tapoulle o parabrisas á patrulla!', 'ben', 1.6);
          globo([urlsCara('policia', 'susto')], o.k === 'bolsa' ? 'Pero que é isto?!' : 'Non vexo nada!', 1.4, 'm3'); } }
      const gap = patr.perdida ? 1e9 : S.rastoD - patr.d;
      if (gap < 13 && S.t > (N.saida || 0)){ hud(); return rematar(false); }
      if (gap < 60 && patr.paraT <= 0 && !S.saudos.preto){ S.saudos.preto = 1; globo([urlsCara('aurita', 'berro', 'bolsoArriba')], 'Patrucha! Bótalle algo!', 1.5, 'm2'); }
      if (gap > 150) S.saudos.preto = 0;
    }
    /* GPS (cada poucos fotogramas) */
    GPS.t -= dt; if (GPS.t <= 0){ gps(); GPS.t = .12; }
    /* condución: a furgoneta vira cara á dirección pedida; o GPS axuda a seguir a estrada */
    let obx = ctl.dir, ac = ctl.acel;
    const kx = (teclas.ArrowRight ? 1 : 0) - (teclas.ArrowLeft ? 1 : 0), ky = (teclas.ArrowDown ? 1 : 0) - (teclas.ArrowUp ? 1 : 0);
    if (kx || ky){ obx = scr2mundo(kx, ky); ac = 1; }
    if (F5 && S.dorme){ obx = van.ang + Math.sin(S.t * 1.3) * .9; ac = .55; }   // durmida: o coche vai á súa bola
    if (obx !== null && GPS.e && !(F5 && S.dorme)){ const df = difA(GPS.dir, obx); if (Math.abs(df) < AXUDA) obx += df * .6 * (1 - Math.abs(df) / AXUDA); }   /* axuda suave: o que manda é o volante */
    /* dirección con inercia: o xiro entra e sae suave (sen tremer ao apuntar), e parada vira menos que en marcha */
    { const dA = obx === null ? 0 : difA(obx, van.ang), wmax = 4.4 * (.4 + .6 * Math.min(1, Math.abs(van.v) / 28)), wo = Math.max(-wmax, Math.min(wmax, dA * 7));
      van.w = (van.w || 0) + (wo - (van.w || 0)) * Math.min(1, dt * 11);
      const pa = van.w * dt; if (obx !== null && Math.abs(pa) >= Math.abs(dA)){ van.ang = obx; van.w *= .5; } else van.ang += pa; }
    const xiroF = obx === null ? 0 : Math.min(1, Math.abs(difA(obx, van.ang)) / 1.6);
    /* o volante amosa cara a onde vas */
    volVisto += difA(obx ?? van.ang, volVisto) * Math.min(1, dt * 12);
    volSvg.style.transform = `rotate(${mundo2scr(volVisto).toFixed(3)}rad)`;
    const tf = VEL[terreo(van.x, van.y)] || .5;
    if (ac > 0){ const vobx = N.vmax * ac * tf * (1 - .45 * xiroF); van.v += Math.sign(vobx - van.v) * Math.min(Math.abs(vobx - van.v), (van.v < vobx ? 80 : 150) * dt); }
    else van.v -= Math.sign(van.v) * Math.min(Math.abs(van.v), 120 * dt);
    /* física: velocidade da furgoneta = avance + empurróns que leve */
    const fx = Math.sin(van.ang), fy = -Math.cos(van.ang);
    let vx = fx * van.v + van.ix, vy = fy * van.v + van.iy;
    let nx = van.x + vx * dt, ny = van.y + vy * dt;
    const marB = q => q === 2;
    if (marB(terreo(nx, ny))){
      /* esvara pola beira da ría en vez de quedar trabada */
      if (!marB(terreo(nx, van.y))){ ny = van.y; vy *= -.2; } else if (!marB(terreo(van.x, ny))){ nx = van.x; vx *= -.2; } else { nx = van.x; ny = van.y; vx *= -.3; vy *= -.3; }
      if (!S.saudos.mar){ S.saudos.mar = 1; aviso('Ollo, que aí é a ría!', 'mal', 1.4); }
    }
    van.x = nx; van.y = ny;
    if (F5){ const u = S.rasto[S.rasto.length - 1], l = Math.hypot(van.x - u.x, van.y - u.y); if (l > 3){ S.rastoD += l; S.rasto.push({x: van.x, y: van.y, d: S.rastoD}); } }
    /* choques con edificios e árbores: sae para fóra e rebota segundo o ángulo */
    for (const o of preto(van.x, van.y)){ if (!o.solid) continue; const s = sai(van.x, van.y, 6, o); if (!s) continue;
      van.x += s.nx * s.pen; van.y += s.ny * s.pen; const vn = vx * s.nx + vy * s.ny;
      if (vn < 0){ vx -= 1.35 * vn * s.nx; vy -= 1.35 * vn * s.ny; vx *= .82; vy *= .82;
        if (vn < -38){ S.temblor = Math.min(1, -vn / 90); if (S.golpeT <= 0){ S.golpeT = .9; S.xeo -= 1; if (F5) S.golpes++; hud(); }
          if (!S.saudos.muro){ S.saudos.muro = 1; globo([urlsCara(F5 ? 'moncha' : 'guillermo', 'susto')], o.r ? 'Ai, a árbore!' : F5 ? 'Uiii, a parede!' : 'Que me levo a casa!', 1.6, 'm2'); } } } }
    /* empurrar contedores, conos e caixas (choque elástico con masas) */
    const MV = 5;
    for (const p of PROPS){ if (p.fora) continue; const dx = p.x - van.x, dy = p.y - van.y, dd = Math.hypot(dx, dy), mn = p.r + 6.5; if (dd >= mn || !dd) continue;
      const n1 = dx / dd, n2 = dy / dd, pen = mn - dd, tot = MV + p.m;
      van.x -= n1 * pen * p.m / tot; van.y -= n2 * pen * p.m / tot; p.x += n1 * pen * MV / tot; p.y += n2 * pen * MV / tot;
      const rel = (vx - p.vx) * n1 + (vy - p.vy) * n2;
      if (rel > 0){ const j = 1.5 * rel / (1 / MV + 1 / p.m); vx -= j / MV * n1; vy -= j / MV * n2; p.vx += j / p.m * n1; p.vy += j / p.m * n2; p.va += (Math.random() - .5) * rel * .4;
        if (rel > 30 && !S.saudos[p.k]){ S.saudos[p.k] = 1; aviso(p.k === 'contedor' ? 'Ups! Levaches un contedor por diante' : p.k === 'cono' ? 'Coidado cos conos!' : 'As caixas do peixe!', 'mal', 1.4); } } }
    /* volve partir a velocidade en avance (ao longo do morro) e empurrón lateral, que se amortece */
    van.v = vx * fx + vy * fy; van.ix = vx - fx * van.v; van.iy = vy - fy * van.v;
    const am = Math.exp(-7 * dt); van.ix *= am; van.iy *= am;
    if (S.temblor > 0) S.temblor = Math.max(0, S.temblor - dt * 3);
    /* os obxectos soltos: rozamento, choques entre eles e contra os muros; se caen á ría, plof */
    const roz = Math.exp(-3.2 * dt);
    for (const p of PROPS){ if (p.fora){ p.fora += dt; continue; }
      p.quedo = Math.abs(p.vx) + Math.abs(p.vy) < .3; if (p.quedo) continue;
      p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= roz; p.vy *= roz; p.ang += p.va * dt; p.va *= roz;
      for (const o of preto(p.x, p.y)){ if (!o.solid) continue; const s = sai(p.x, p.y, p.r, o); if (!s) continue; p.x += s.nx * s.pen; p.y += s.ny * s.pen; const vn = p.vx * s.nx + p.vy * s.ny; if (vn < 0){ p.vx -= 1.5 * vn * s.nx; p.vy -= 1.5 * vn * s.ny; p.va += vn * .1; } }
      if (eMar(p.x, p.y)){ p.fora = .001; if (!S.saudos.plof){ S.saudos.plof = 1; aviso('Plof! Ao mar!', '', 1.2); } } }
    for (let i = 0; i < PROPS.length; i++) for (let j = i + 1; j < PROPS.length; j++){ const a = PROPS[i], b = PROPS[j]; if (a.fora || b.fora || (a.quedo && b.quedo)) continue;
      const dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy), mn = a.r + b.r; if (dd >= mn || !dd) continue;
      const n1 = dx / dd, n2 = dy / dd, pen = mn - dd, tot = a.m + b.m; a.x -= n1 * pen * b.m / tot; a.y -= n2 * pen * b.m / tot; b.x += n1 * pen * a.m / tot; b.y += n2 * pen * a.m / tot;
      const rel = (a.vx - b.vx) * n1 + (a.vy - b.vy) * n2; if (rel > 0){ const jj = 1.6 * rel / (1 / a.m + 1 / b.m); a.vx -= jj / a.m * n1; a.vy -= jj / a.m * n2; b.vx += jj / b.m * n1; b.vy += jj / b.m * n2; } }
    /* coches de Verónica, Aurita e Moncha... polas estradas */
    for (const c of coches){
      c.s += c.dir * N.vCoche * dt * (c.patina > 0 ? .55 : 1); if (c.s > c.lonx){ c.s = c.lonx; c.dir = -1; } if (c.s < 0){ c.s = 0; c.dir = 1; }
      ponCoche(c);
      /* se pisa un charco de auga do xeo, patina: colea, vai de lado e perde velocidade */
      if (!F5 && !(c.patina > 0)) for (const ch of S.charcos) if (Math.hypot(c.x - ch.x, c.y - ch.y) < ch.r + 4){ c.patina = 1.4; c.pdx = Math.random() < .5 ? -1 : 1; S.patinan++;
        if (!S.saudos['pat' + c.quen]){ S.saudos['pat' + c.quen] = 1; if (c.quen === 'aurita') globo([urlsCara('aurita', 'susto', 'bolsoArriba')], 'Ai! Que esvarón, Guillermo!', 2, 'm2'); else if (c.quen.startsWith('veronica')) globo([urlsCara('veronica', 'susto')], 'Uiii! Isto está mollado!', 2, 'm3'); }
        aviso('Un coche patinou na auga do xeo!', '', 1.4); break; }
      if (c.patina > 0){ c.patina -= dt; const k = Math.max(0, c.patina) / 1.4, ex = Math.sin((1 - k) * Math.PI) * 7 * c.pdx;
        c.x += Math.cos(c.ang) * ex; c.y += Math.sin(c.ang) * ex; c.ang += Math.sin(S.t * 11) * .75 * k + c.pdx * .5 * Math.sin((1 - k) * Math.PI); }
      for (const p of PROPS){ if (p.fora) continue; const dx = p.x - c.x, dy = p.y - c.y, dd = Math.hypot(dx, dy); if (dd < p.r + 6 && dd){ p.x = c.x + dx / dd * (p.r + 6); p.y = c.y + dy / dd * (p.r + 6); p.vx += dx / dd * N.vCoche * .9; p.vy += dy / dd * N.vCoche * .9; p.va += 4; } }
      const dx = van.x - c.x, dy = van.y - c.y, d = Math.hypot(dx, dy);
      if (d < 15 && d){
        /* o coche é moito máis pesado ca un empurrón: a furgoneta sae despedida cara a fóra */
        van.x = c.x + dx / d * 15; van.y = c.y + dy / d * 15;
        if (S.golpeT <= 0){
          S.golpeT = 1.6; S.golpes++; S.xeo -= 4; S.temblor = 1; van.v *= .25; van.ix += dx / d * 90; van.iy += dy / d * 90; hud();
          if (F5){ globo(c.quen === 'guillermo' ? [urlsCara('guillermo', 'berro')] : c.quen === 'veronica' ? [urlsCara('veronica', 'susto')] : [urlsCara('aurita', 'berro', 'bolsoArriba')], c.quen === 'guillermo' ? 'Aurita! Que me levas a furgoneta!' : c.quen === 'veronica' ? 'Avoa! Que vou tarde!' : 'Moncha, que nos mata!', 2, 'm2'); aviso('Pum! Coidado coas centolas!', 'mal', 1.4); }
          else if (c.quen === 'aurita') globo([urlsCara('aurita', 'berro', 'bolsoArriba')], 'Pola dereita, Guillermo!', 2, 'm2');
          else if (c.quen.startsWith('veronica')) globo([urlsCara('veronica', 'susto')], 'Ai, que vou tarde!', 2, 'm3');
          else globo([urlsCara('guillermo', 'berro')], 'Onde vaaaas!', 2, 'm2');
          aviso('Pum! Perdes un pouco de xeo', 'mal', 1.4);
        }
      } else if (d < 60 && !S.saudos[c.quen]){
        S.saudos[c.quen] = 1;
        if (F5){ if (c.quen === 'guillermo') globo([urlsCara('guillermo', 'risa')], 'Ola, Aurita! Que levades aí?', 2.2); else if (c.quen === 'veronica') globo([urlsCara('veronica', 'nervioso')], 'Ola, avoa! Vou tarde, vou tarde!', 2.2); }
        else if (c.quen === 'aurita') globo([urlsCara('aurita', 'chisca')], 'Adeus, Guillermo! Imos á praza!', 2.2);
        else if (c.quen.startsWith('veronica')) globo([urlsCara('veronica', 'nervioso')], 'Ola! Non me pares, que vou tarde!', 2.2);
      }
    }
    /* vida: barcos, mariscadoras, podadores e o tractor */
    for (const b of BARCOS){ b.t += dt;
      if (Math.hypot(b.tx - b.x, b.ty - b.y) < 12 || b.t > 40){ b.t = 0; for (let k = 0; k < 12; k++){ const a = Math.random() * 6.28, r = 50 + Math.random() * 140, tx = b.x + Math.cos(a) * r, ty = b.y + Math.sin(a) * r; if (tx > 10 && ty > 10 && tx < MW - 10 && ty < MH - 10 && liñaAuga(b.x, b.y, tx, ty)){ b.tx = tx; b.ty = ty; break; } } }
      const obx = Math.atan2(b.tx - b.x, -(b.ty - b.y)); b.ang += Math.sign(difA(obx, b.ang)) * Math.min(Math.abs(difA(obx, b.ang)), .9 * dt);
      const nx = b.x + Math.sin(b.ang) * b.v * dt, ny = b.y - Math.cos(b.ang) * b.v * dt; if (augaLibre(nx, ny)){ b.x = nx; b.y = ny; } else { b.tx = b.x; b.ty = b.y; b.ang += 2 * dt; } }
    for (const p of MARISC){ p.t += dt; if (Math.random() < dt * .3){ const a = Math.random() * 6.28; p.dx = Math.cos(a) * 3; p.dy = Math.sin(a) * 3; }
      const nx = p.x + p.dx * dt, ny = p.y + p.dy * dt; if (!eMar(nx, ny) && Math.hypot(nx - p.hx, ny - p.hy) < 12) { p.x = nx; p.y = ny; } }
    for (const p of VENDIM){ p.t += dt; if (p.colle > 0) p.colle -= dt; else { p.x += p.dir * 5 * dt; if (Math.random() < dt * .5) p.colle = 1.5 + Math.random() * 2; if (p.x < p.x0 || p.x > p.x1) p.dir *= -1; } }
    { TRACTOR.s = (TRACTOR.s + 14 * dt) % lonTr; let s2 = TRACTOR.s; for (let i = 0; i < 4; i++){ const [ax, ay] = TRACTOR.ruta[i], [bx, by] = TRACTOR.ruta[(i + 1) % 4], l = Math.hypot(bx - ax, by - ay); if (s2 <= l){ TRACTOR.x = ax + (bx - ax) * s2 / l; TRACTOR.y = ay + (by - ay) * s2 / l; TRACTOR.ang = Math.atan2(bx - ax, -(by - ay)); break; } s2 -= l; } }
    /* a xente non se deixa atropelar: a furgoneta rebota e eles berran */
    for (const p of [...MARISC, ...VENDIM, TRACTOR]){ const r = p === TRACTOR ? 8 : 3, s = sai(van.x, van.y, 6, {x: p.x, y: p.y, r}); if (!s) continue;
      van.x += s.nx * s.pen; van.y += s.ny * s.pen; const vn = Math.sin(van.ang) * van.v * s.nx - Math.cos(van.ang) * van.v * s.ny; if (vn < 0){ van.v *= -.3; van.ix += s.nx * 30; van.iy += s.ny * 30; }
      if (!S.saudos.xente || S.t - S.saudos.xente > 6){ S.saudos.xente = S.t; aviso(p === TRACTOR ? 'Ollo co tractor das varas!' : MARISC.includes(p) ? 'Ei! Que estamos mariscando!' : 'Ei! Que estamos podando!', 'mal', 1.4); } }
    /* entregas */
    if (F5){ const e = S.entregas[0]; if (!e.feito && Math.hypot(e.x - van.x, e.y - van.y) < 26){
      if (!patr.perdida){ if (!S.saudos.porta || S.t - S.saudos.porta > 4){ S.saudos.porta = S.t; aviso('Coa patrulla detrás non podemos entrar! Dá unha volta para despistala', 'mal', 2.2); globo([urlsCara('aurita', 'berro', 'bolsoArriba')], 'Aquí non! Que nos ven!', 1.6, 'm2'); } }
      else { e.feito = true; S.fin = 'case'; globo([urlsCara('aurita', 'risa'), urlsCara('patrucha', 'risa'), urlsCara('moncha', 'risa')], 'Centolas para a cea!', 1.8); aviso('Chegastes a Castrelo coas centolas!', 'ben', 2); setTimeout(() => rematar(true), 1400); } } }
    for (const e of (F5 ? [] : S.entregas)) if (!e.feito && Math.hypot(e.x - van.x, e.y - van.y) < 26 && Math.abs(van.v) < 70){
      e.feito = true; const n = S.entregas.filter(q => q.feito).length;
      S.pts += 150 + Math.round(S.xeo * 2); S.voos.push({x0: van.x, y0: van.y, x1: e.bx, y1: e.by + 10, t: 0});
      globo([urlsCara('guillermo', 'risa'), [saco().toDataURL()]], e.k === 'trivi' ? 'Xeo para a cea de NoiteBoa!' : e.k === 'torre' ? 'Ata a torre chega o xeo!' : FRASES[(n - 1) % FRASES.length], 1.8);
      aviso(`Entregado no ${e.nome}! (${n}/${S.entregas.length})`, 'ben', 1.8); hud();
      if (n === S.entregas.length){ setTimeout(() => rematar(true), 1400); S.fin = 'case'; }
    }
    for (const v of S.voos) v.t += dt * 1.8; S.voos = S.voos.filter(v => v.t < 1);
    if (globoA){ globoA.t -= dt; if (globoA.t <= 0){ const ga = globoA; ga.el.classList.remove('on'); clearInterval(ga.iv); setTimeout(() => ga.el.remove(), 250); globoA = null; } }
    if (avisoT > 0){ avisoT -= dt; if (avisoT <= 0) $h('h-aviso').className = 'aviso'; }
    if ((S.t * 4 | 0) !== ((S.t - dt) * 4 | 0)) hud();
  }

  const sai = (x, y, r, o) => {
    if (o.r !== undefined){ const dx = x - o.x, dy = y - o.y; if (Math.abs(dx) > r + o.r || Math.abs(dy) > r + o.r) return null; const d = Math.hypot(dx, dy), m = r + o.r; if (d >= m) return null; return d ? {nx: dx / d, ny: dy / d, pen: m - d} : {nx: 1, ny: 0, pen: m}; }
    if (x < o.x - r || x > o.x + o.w + r || y < o.y - r || y > o.y + o.d + r) return null;
    const cx = Math.max(o.x, Math.min(x, o.x + o.w)), cy = Math.max(o.y, Math.min(y, o.y + o.d)), dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
    if (d >= r) return null; if (d > 0) return {nx: dx / d, ny: dy / d, pen: r - d};
    const l = x - o.x, rr = o.x + o.w - x, tp = y - o.y, bt = o.y + o.d - y, m = Math.min(l, rr, tp, bt);
    return m === l ? {nx: -1, ny: 0, pen: l + r} : m === rr ? {nx: 1, ny: 0, pen: rr + r} : m === tp ? {nx: 0, ny: -1, pen: tp + r} : {nx: 0, ny: 1, pen: bt + r};
  };
  /* ---- vista isométrica: o chan dóbrase cunha transformación afín e o resto ponse de pé ---- */
  const C = 1.08;   /* un pouco máis preto: a furgoneta vese mellor e é máis doado apuntar */
  let OX = 0, OY = 0;
  const SX = (x, y) => (x - y) * C + OX, SY = (x, y, z = 0) => (x + y) * C / 2 + OY - z * C;
  const mundo2scr = th => { const dx = Math.sin(th), dy = -Math.cos(th); return Math.atan2(C * (dx - dy), -(C / 2) * (dx + dy)); };   // rumbo no mundo → ángulo na pantalla (0 = arriba)
  const scr2mundo = (sx, sy) => { const wx = (sx / C + 2 * sy / C) / 2, wy = (2 * sy / C - sx / C) / 2; return Math.atan2(wx, -wy); };
  const LIN = '#3a2418';
  function pol(P, col, liña = true){ g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = col; g.fill(); if (liña){ g.strokeStyle = LIN; g.lineWidth = .6; g.stroke(); } }
  /* prisma recto sobre unha pegada rectangular (x, y, w, d) de altura h, desde a cota z */
  function prisma(x, y, w, d, h, top, esq, der, z = 0){
    const P = (a, b, zz) => [SX(a, b), SY(a, b, zz)];
    pol([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], esq);
    pol([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], der);
    pol([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], top);
  }
  /* tellado a dúas augas co cumio ao longo do lado máis longo */
  function tellado(x, y, w, d, z, alt, cor){
    const P = (a, b, zz) => [SX(a, b), SY(a, b, zz)], esc = NPR.esc(cor, .22), cla = NPR.cla(cor, .18);
    if (w >= d){ const m = y + d / 2;
      pol([P(x, y, z), P(x + w, y, z), P(x + w, m, z + alt), P(x, m, z + alt)], esc);
      pol([P(x + w, y, z), P(x + w, y + d, z), P(x + w, m, z + alt)], NPR.esc('#f0e2c8', .12));
      pol([P(x, y + d, z), P(x + w, y + d, z), P(x + w, m, z + alt), P(x, m, z + alt)], cla);
    } else { const m = x + w / 2;
      pol([P(x, y, z), P(x, y + d, z), P(m, y + d, z + alt), P(m, y, z + alt)], esc);
      pol([P(x, y + d, z), P(x + w, y + d, z), P(m, y + d, z + alt)], NPR.esc('#f0e2c8', .05));
      pol([P(x + w, y, z), P(x + w, y + d, z), P(m, y + d, z + alt), P(m, y, z + alt)], cla); }
  }
  /* tellado de catro augas en punta (torres) */
  function piramide(x, y, w, d, z, alt, cor){
    const P = (a, b, zz) => [SX(a, b), SY(a, b, zz)], c = P(x + w / 2, y + d / 2, z + alt);
    pol([P(x, y + d, z), P(x + w, y + d, z), c], NPR.cla(cor, .12)); pol([P(x + w, y, z), P(x + w, y + d, z), c], NPR.esc(cor, .2));
  }
  /* fiestras nunha fachada: cara de y+d (esq) ou de x+w (der) */
  function fiestras(x, y, w, d, cara, z, n, cor = '#3a4a62', alto = 3, ancho = 2){
    for (let k = 0; k < n; k++){ const f = (k + .5) / n;
      const [a, b] = cara === 'esq' ? [x + w * f, y + d] : [x + w, y + d * f];
      R(SX(a, b) - ancho / 2, SY(a, b, z) - alto, ancho, alto, cor); }
  }
  /* prisma orientado (vehículos, contedores): centro, rumbo e medidas */
  function prismaRot(cx, cy, ang, L, W, h, z, top, lado, fronte, tras){
    const fx = Math.sin(ang), fy = -Math.cos(ang), rx = Math.cos(ang), ry = Math.sin(ang);
    const K = [[L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2], [-L / 2, -W / 2]].map(([a, b]) => [cx + fx * a + rx * b, cy + fy * a + ry * b]);
    const cara = [fronte, lado, tras, lado];
    for (let i = 0; i < 4; i++){ const [ax, ay] = K[i], [bx, by] = K[(i + 1) % 4], nx = by - ay, ny = -(bx - ax);
      if (nx + ny <= 0) continue;   // só as caras que miran cara a nós
      pol([[SX(ax, ay), SY(ax, ay, z)], [SX(bx, by), SY(bx, by, z)], [SX(bx, by), SY(bx, by, z + h)], [SX(ax, ay), SY(ax, ay, z + h)]], cara[i]); }
    if (top) pol(K.map(([a, b]) => [SX(a, b), SY(a, b, z + h)]), top);
    return K;
  }
  const PEDRA = ['#e0d4bc', '#c8b898', '#a89878'];
  function pintaObx(o, t){
    const {x, y, w, d, h} = o;
    switch (o.k){
      case 'casa': prisma(x, y, w, d, h, '#f4ead2', '#f0e2c8', '#d8c8a8'); tellado(x, y, w, d, h, 5, o.cor);
        { const fx = x + w * .35, fy = y + d; R(SX(fx, fy) - 1, SY(fx, fy, 3) - 3, 2, 3, '#6a4a2a'); } break;
      case 'pazo': prisma(x, y, w, d, h, ...PEDRA); tellado(x, y, w, d, h, 6, '#b8604a');
        for (const [tx, ty] of [[x - 3, y + d - 6], [x + w - 6, y + d - 6]]){ prisma(tx, ty, 9, 9, h + 9, ...PEDRA); }
        for (let k = 1; k < 6; k++){ const px = x + w * k / 6; R(SX(px, y + d) - 1, SY(px, y + d, h * .55) - 2, 2, 3, '#4a4a52'); }
        break;
      case 'pazo_fef': {   /* Fefiñáns: pazo en L coa gran torre do homenaxe na esquina e balcóns de pedra */
        prisma(x, y, w, 18, h, ...PEDRA); tellado(x, y, w, 18, h, 6, '#b8604a'); fiestras(x, y, w, 18, 'esq', h * .55, 7);
        prisma(x + w - 18, y + 18, 18, d - 18, h, ...PEDRA); tellado(x + w - 18, y + 18, 18, d - 18, h, 6, '#b8604a'); fiestras(x + w - 18, y + 18, 18, d - 18, 'esq', h * .55, 2);
        prisma(x - 2, y + d - 16, 16, 16, h + 16, ...PEDRA); for (let k = 0; k < 4; k++){ const a = x - 2 + k * 4.6; prisma(a, y + d - 2, 2, 2, 3, ...PEDRA, h + 16); prisma(x + 12, y + d - 16 + k * 4.6, 2, 2, 3, ...PEDRA, h + 16); }
        prisma(x + 1, y + d - .5, 10, 2, 1, '#c8b898', '#a89878', '#8a7a64', h + 2); fiestras(x - 2, y + d - 16, 16, 16, 'esq', h + 10, 2, '#3a4a62', 4, 3); fiestras(x - 2, y + d - 16, 16, 16, 'der', h + 10, 2, '#3a4a62', 4, 3);
        R(SX(x + w * .55, y + 18) - 2, SY(x + w * .55, y + 18, 6) - 6, 4, 6, '#5a3a22');
        /* o arco de Fefiñáns: paso cuberto sobre a rúa que une o pazo coa igrexa de San Bieito */
        prisma(x + w, y + d - 9, 14, 6, 5, ...PEDRA, 7); prisma(x + w, y + d - 9.6, 14, .6, 1.6, ...PEDRA, 12); prisma(x + w, y + d - 3.6, 14, .6, 1.6, ...PEDRA, 12);
        for (const a of [x + w, x + w + 12]) prisma(a, y + d - 9, 2, 6, 7, ...PEDRA);
        { const cx = SX(x + w + 7, y + d - 3), cy = SY(x + w + 7, y + d - 3, 0); g.fillStyle = '#4a3a2c'; g.beginPath(); g.moveTo(cx - 5, cy + 2.5); g.lineTo(cx - 5, cy - 3); g.quadraticCurveTo(cx, cy - 9.5, cx + 5, cy - 5.5); g.lineTo(cx + 5, cy); g.closePath(); g.fill(); }
        for (let k = 0; k < 4; k++){ const cx = SX(x + 2 + k * 7, y + d), cy = SY(x + 2 + k * 7, y + d, h * .55); R(cx - .3, cy - 4.5, .6, 4.5, '#5a5a62'); }   // balcóns de ferro
        { const cx = SX(x + 5, y + d - 8), cy = SY(x + 5, y + d - 8, h + 12); R(cx - 2, cy - 2, 4, 3, '#c8b898'); R(cx - 1, cy - 1, 2, 1, '#a07a40'); }   // escudo na torre
        break; }
      case 'pazo_baion': {   /* Baión: casa grande con torre alta de tellado en punta e capela, entre viñedos */
        prisma(x, y + 6, w, 22, h, ...PEDRA); tellado(x, y + 6, w, 22, h, 6, '#c0684a'); fiestras(x, y + 6, w, 22, 'esq', h * .6, 8);
        prisma(x + w - 14, y - 4, 14, 14, h + 18, ...PEDRA); piramide(x + w - 14, y - 4, 14, 14, h + 18, 8, '#c0684a'); fiestras(x + w - 14, y - 4, 14, 14, 'der', h + 12, 2, '#3a4a62', 4, 3);
        prisma(x + 2, y + 28, 12, 8, 10, '#f0e8d8', '#f0e8d8', '#d8ccb8'); tellado(x + 2, y + 28, 12, 8, 10, 4, '#c0684a'); { const cx = SX(x + 8, y + 36), cy = SY(x + 8, y + 36, 15); R(cx - .5, cy - 5, 1, 5, LIN); R(cx - 2, cy - 4, 4, 1, LIN); } break; }
      case 'pazo_rubians': {   /* Rubiáns: pazo con torre cadrada ameada e capela do xardín */
        prisma(x + 4, y, w - 4, 24, h, ...PEDRA); tellado(x + 4, y, w - 4, 24, h, 6, '#b8604a'); fiestras(x + 4, y, w - 4, 24, 'esq', h * .6, 7);
        prisma(x - 2, y + 10, 15, 15, h + 13, ...PEDRA); for (const [a, b] of [[x - 2, y + 10], [x + 11, y + 10], [x - 2, y + 23], [x + 11, y + 23]]) prisma(a, b, 2, 2, 3, ...PEDRA, h + 13);
        fiestras(x - 2, y + 10, 15, 15, 'esq', h + 8, 2, '#3a4a62', 4, 3);
        prisma(x + w - 14, y + 27, 12, 8, 9, '#f0e8d8', '#f0e8d8', '#d8ccb8'); tellado(x + w - 14, y + 27, 12, 8, 9, 4, '#b8604a'); break; }
      case 'mercado': {   /* praza de abastos de Cambados: nave de pedra con tellado a dúas augas, toldos de cores e caixas de marisco á porta */
        prisma(x, y, w, d, h, ...PEDRA); tellado(x, y, w, d, h, 7, '#b8604a'); fiestras(x, y, w, d, 'esq', h * .6, 5, '#3a4a62', 4, 2.5);
        for (let k = 0; k < 4; k++){ const a = x + 3 + k * (w - 6) / 4; prisma(a, y + d, (w - 6) / 4 - 1, 3, 1, k % 2 ? '#ffffff' : '#e0443a', k % 2 ? '#e8e8e8' : '#c0302a', k % 2 ? '#d8d8d8' : '#a8282a', 6); }
        for (let k = 0; k < 3; k++) prisma(x + 6 + k * 7, y + d + 5, 5, 3, 2.5, '#5fb8ff', '#3a8ad0', '#2a70b0');
        break; }
      case 'trivi': {   /* Trivi: o edificio do piso, con balcón corrido e o rótulo azul baixo o balcón */
        prisma(x, y, w, d, h, '#f4ead2', '#f4ead2', '#d8ccb0'); prisma(x, y, w, d, 1.5, '#a8a8a8', '#9a9aa2', '#8a8a92', h);
        fiestras(x, y, w, d, 'esq', h - 3, 5, '#3a4a62', 4, 2.5); fiestras(x, y, w, d, 'der', h - 3, 3, '#3a4a62', 4, 2.5); fiestras(x, y, w, d, 'der', h - 12, 3, '#3a4a62', 4, 2.5);
        prisma(x + 1, y + d, w - 2, 3, 1, '#d8ccb0', '#a89878', '#a89878', 14);
        for (let k = 0; k <= 6; k++){ const a = x + 1 + (w - 2) * k / 6; R(SX(a, y + d + 3) - .3, SY(a, y + d + 3, 18) , .7, 3, LIN); }
        { const P = (a, b, zz) => [SX(a, b), SY(a, b, zz)], a1 = P(x + 2, y + d + 3, 18), b1 = P(x + w - 2, y + d + 3, 18); g.strokeStyle = LIN; g.lineWidth = .7; g.beginPath(); g.moveTo(...a1); g.lineTo(...b1); g.stroke(); }
        { const a = [SX(x + 4, y + d), SY(x + 4, y + d, 12)], b = [SX(x + w - 4, y + d), SY(x + w - 4, y + d, 12)];
          pol([a, b, [b[0], b[1] - 5], [a[0], a[1] - 5]], '#1f4fa8');
          g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 2.5); g.transform(1, (b[1] - a[1]) / (b[0] - a[0]), 0, 1, 0, 0);
          g.font = 'bold 4.5px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd23a'; g.fillText('TRIVI', 0, .3); g.restore(); g.textBaseline = 'alphabetic'; }
        R(SX(x + w * .2, y + d) - 1.5, SY(x + w * .2, y + d, 0) - 7, 3, 7, '#6a4a2a'); break; }
      case 'ruinas': {   /* Santa Mariña Dozo: nave sen teito, muros baixos e os arcos ollivais de pé */
        prisma(x, y, w, 2, h, ...PEDRA); prisma(x, y, 2, d, h, ...PEDRA); prisma(x, y + d - 2, w, 2, h, ...PEDRA);
        prisma(x + w - 7, y + 2, 7, d - 4, h + 9, ...PEDRA); tellado(x + w - 7, y + 2, 7, d - 4, h + 9, 4, '#9a8c74');   /* cabeceira, a única parte con teito de pedra */
        { const cx = SX(x + w - 3.5, y + d / 2), cy = SY(x + w - 3.5, y + d / 2, h + 13); R(cx - .4, cy - 3.5, .8, 3.5, '#a89878'); R(cx - 1.4, cy - 2.6, 2.8, .8, '#a89878'); }
        R(SX(x + w - 7, y + d / 2) - 1, SY(x + w - 7, y + d / 2, h + 3) - 3, 2, 3, '#3a2a22');
        for (let k = 0; k < 4; k++){ const ax = x + 4 + k * 7;
          prisma(ax, y + 1, 2, 2, 14, ...PEDRA); prisma(ax, y + d - 3, 2, 2, 14, ...PEDRA);
          const p1 = [SX(ax + 1, y + 2), SY(ax + 1, y + 2, 14)], p2 = [SX(ax + 1, y + d - 2), SY(ax + 1, y + d - 2, 14)], pc = [SX(ax + 1, y + d / 2), SY(ax + 1, y + d / 2, 22)];
          g.strokeStyle = LIN; g.lineWidth = 2.6; g.beginPath(); g.moveTo(...p1); g.quadraticCurveTo(p1[0] + (pc[0] - p1[0]) * .3, pc[1], ...pc); g.quadraticCurveTo(p2[0] + (pc[0] - p2[0]) * .3, pc[1], ...p2); g.stroke();
          g.strokeStyle = '#d8ccb4'; g.lineWidth = 1.6; g.stroke(); }
        break; }
      case 'faro': {   /* Punta Cabalo: casiña branca do fareiro coa torre cadrada no medio */
        prisma(x, y, w, d, h, '#ffffff', '#f4f4f0', '#d8d8d4'); prisma(x, y, w, d, 1, '#c8c8c4', '#b8b8b4', '#a8a8a4', h);
        fiestras(x, y, w, d, 'esq', h - 2, 3, '#3a4a62', 3, 2); fiestras(x, y, w, d, 'der', h - 2, 2, '#3a4a62', 3, 2);
        prisma(x + 4.5, y + 2.5, 5, 5, 11, '#ffffff', '#f4f4f0', '#d8d8d4', h + 1); prisma(x + 4, y + 2, 6, 6, 1, '#a8a8a4', '#a8a8a4', '#8a8a86', h + 12);
        prisma(x + 5, y + 3, 4, 4, 3.5, '#ffd23a', '#ffe680', '#e8b32a', h + 13); piramide(x + 5, y + 3, 4, 4, h + 16.5, 2.5, '#5a7a6a');
        if ((t * 1.5 | 0) % 2){ g.fillStyle = 'rgba(255,230,120,.35)'; const lx = SX(x + 7, y + 5), ly = SY(x + 7, y + 5, h + 15); g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx - 44, ly - 16); g.lineTo(lx - 44, ly + 6); g.fill(); }
        break; }
      case 'cuadrante': prisma(x, y, w, d, h, ...PEDRA); tellado(x, y, w, d, h, 5, '#a05030'); fiestras(x, y, w, d, 'esq', h * .75, 4, '#3a4a62', 3, 2);
        for (let k = 0; k < 4; k++) prisma(x + 3 + k * 2, y + d, 2, 3, (k + 1) * 1.6, ...PEDRA);   /* patín, a escaleira de fóra */
        prisma(x + 11, y + d, 4, 3, 6.4, ...PEDRA); break;
      case 'capela': prisma(x, y, w, d, h, '#f4f0e6', '#f4f0e6', '#d8d0c0'); tellado(x, y, w, d, h, 5, '#a05030');
        prisma(x + w - 1, y + d / 2 - 3, 2, 6, 9, ...PEDRA, h); R(SX(x + w, y + d / 2) - 1, SY(x + w, y + d / 2, h + 7) - 2, 2, 3, '#4a3a2a');   /* espadana coa campá */
        R(SX(x + w, y + d / 2) - 1.5, SY(x + w, y + d / 2, 0) - 6, 3, 6, '#6a4a2a'); break;
      case 'cemiterio': for (let k = 0; k < 8; k++){ const cx = SX(x + 3 + k * 4.6, y + 3), cy = SY(x + 3 + k * 4.6, y + 3, 0); R(cx - .4, cy - 4, .8, 4, '#c8c4bc'); R(cx - 1.4, cy - 3.2, 2.8, .8, '#c8c4bc'); if (k % 3 === 1) R(cx + 1, cy - 1.2, 1.2, 1.2, ['#e0443a', '#ffd23a', '#e85a8a'][k % 3]); } break;
      case 'cruceiro': prisma(x - 1, y - 1, 5, 5, 2, ...PEDRA); prisma(x + .5, y + .5, 2, 2, h - 2, ...PEDRA, 2); { const cx = SX(x + 1.5, y + 1.5), cy = SY(x + 1.5, y + 1.5, h - 2); R(cx - 3, cy - 1, 6, 1.6, '#a89878'); R(cx - .8, cy - 4, 1.6, 5, '#a89878'); } break;
      case 'varanda': prisma(x, y, w, d, h, '#8a6a4a', '#6a4a2a', '#5a3a22'); break;
      case 'colexio': prisma(x, y, w, d, h, '#f0e2c0', '#f0e2c0', '#d8c8a0'); prisma(x, y, w, d, 1.2, '#b8b8b8', '#a8a8a8', '#98989a', h);
        fiestras(x, y, w, d, 'esq', h - 2.5, 8, '#3a78c8', 3, 2); fiestras(x, y, w, d, 'esq', h - 8.5, 8, '#3a78c8', 3, 2); fiestras(x, y, w, d, 'der', h - 2.5, 3, '#3a78c8', 3, 2);
        { const cx = SX(x + 2, y + 2), cy = SY(x + 2, y + 2, h); R(cx, cy - 10, .8, 10, LIN); R(cx + .8, cy - 10, 5, 3, '#3a78c8'); R(cx + .8, cy - 7, 5, 1, '#ffffff'); } break;
      case 'canastra': prisma(x, y, w, d, h, '#4a4a52', '#4a4a52', '#3a3a42'); prisma(x - 1, y - 3, 4, 1, 4, '#ffffff', '#ffffff', '#d8d8d8', h); { const cx = SX(x + 1, y - 4), cy = SY(x + 1, y - 4, h); g.strokeStyle = '#e0602a'; g.lineWidth = .8; g.beginPath(); g.ellipse(cx, cy, 2.2, 1, 0, 0, 7); g.stroke(); } break;
      case 'gardaria': prisma(x, y, w, d, h, '#ffffff', '#fff6e0', '#e8dcc0');
        for (let k = 0; k < 6; k++){ const a = x + k * w / 6; R(SX(a + w / 12, y + d) - 1.5, SY(a + w / 12, y + d, 3) - 3, 3, 3, ['#e0443a', '#ffd23a', '#3a78c8', '#3fae4a', '#e85a8a', '#ff8a2a'][k]); }
        prisma(x, y, w, d, 1.6, '#3fae4a', '#3a9a42', '#2a7a32', h); fiestras(x, y, w, d, 'der', h - 2, 2, '#3a78c8', 3, 2); break;
      case 'tobogan': { const sx = SX(x, y), sy = SY(x, y); R(sx - 4, sy - 8, 1, 8, '#3a78c8'); R(sx - 2, sy - 8, 1, 8, '#3a78c8'); g.strokeStyle = '#ffd23a'; g.lineWidth = 2; g.beginPath(); g.moveTo(sx - 2, sy - 8); g.lineTo(sx + 5, sy - 1); g.stroke(); break; }
      case 'randeeira': { const sx = SX(x, y), sy = SY(x, y), sw = Math.sin(t * 3) * 1.5; R(sx - 5, sy - 9, 1, 9, '#e0443a'); R(sx + 5, sy - 9, 1, 9, '#e0443a'); R(sx - 5, sy - 9, 11, 1, '#e0443a'); R(sx - 2 + sw, sy - 3, 4, 1, '#6a4a2a'); g.strokeStyle = LIN; g.lineWidth = .4; g.beginPath(); g.moveTo(sx - 1, sy - 9); g.lineTo(sx - 1 + sw, sy - 3); g.moveTo(sx + 1, sy - 9); g.lineTo(sx + 1 + sw, sy - 3); g.stroke(); break; }
      case 'casapedra': prisma(x, y, w, d, h, ...PEDRA); tellado(x, y, w, d, h, 6, '#b8503a'); fiestras(x, y, w, d, 'esq', h * .8, 4, '#2a3a52', 3, 2.4); fiestras(x, y, w, d, 'der', h * .8, 2, '#2a3a52', 3, 2.4);
        for (let k = 0; k < 4; k++) prisma(x + 2 + k * 2.2, y + d, 2.2, 3, (k + 1) * 1.8, ...PEDRA); prisma(x + 11, y + d, 4, 3, 7.2, ...PEDRA);
        R(SX(x + w * .7, y + d) - 1.5, SY(x + w * .7, y + d, 0) - 6, 3, 6, '#5a3a22'); break;
      case 'bodega': prisma(x, y, w, d, h, ...PEDRA); tellado(x, y, w, d, h, 4, '#b8503a');
        { const cx = SX(x + w / 2, y + d), cy = SY(x + w / 2, y + d, 0); g.fillStyle = '#5a3a22'; g.beginPath(); g.moveTo(cx - 3, cy); g.lineTo(cx - 3, cy - 4); g.quadraticCurveTo(cx, cy - 8, cx + 3, cy - 4); g.lineTo(cx + 3, cy); g.fill(); R(cx + 5, cy - 5, 3, 3, '#c49a58'); } break;
      case 'limoeiro': { const sx = SX(x, y), sy = SY(x, y); R(sx - 1, sy - 5, 2, 5, '#6a4a2a'); g.fillStyle = '#2f7a32'; g.beginPath(); g.ellipse(sx, sy - 8, 5, 4.5, 0, 0, 7); g.fill(); g.fillStyle = '#4aa04a'; g.beginPath(); g.ellipse(sx - 1, sy - 9.5, 3, 2.4, 0, 0, 7); g.fill();
        for (const [a, b] of [[-3, -8], [2, -10], [3, -6], [-1, -5], [0, -11]]) R(sx + a, sy + b, 1.4, 1.4, '#ffe03a'); break; }
      case 'horreo': {   /* hórreo de pedra sobre pés, co tellado e as cruces nos extremos */
        const lx = w > d; for (const [a, b] of [[x + 1, y + 1], [x + w - 2.5, y + 1], [x + 1, y + d - 2.5], [x + w - 2.5, y + d - 2.5]])
          prisma(a, b, 1.5, 1.5, 3, ...PEDRA);
        prisma(x - .5, y - .5, w + 1, d + 1, .8, '#c8b898', '#a89878', '#8a7a64', 3);
        prisma(x, y, w, d, 4.2, '#d8ccb4', '#c8b898', '#a89878', 3.8); tellado(x - .5, y - .5, w + 1, d + 1, 8, 2.5, '#b8503a');
        { const [a, b] = lx ? [x + w, y + d / 2] : [x + w / 2, y + d]; const cx = SX(a, b), cy = SY(a, b, 10.5); R(cx - .4, cy - 3, .8, 3, '#a89878'); R(cx - 1.2, cy - 2.2, 2.4, .7, '#a89878'); } break; }
      case 'vina': {   /* emparrado en inverno: postes de pedra, arames e cepas espidas sen follas */
        for (let a = x + 1 + ((y | 0) % 2) * 8; a < x + w; a += 16){ prisma(a, y + .8, 1.1, 1.1, h + 4, '#d8d0c0', '#b8b0a0', '#98907e'); }
        const P = (a, b, zz) => [SX(a, b), SY(a, b, zz)], p0 = P(x, y + 1.3, h + 4), p1 = P(x + w, y + 1.3, h + 4);
        g.strokeStyle = 'rgba(80,80,90,.8)'; g.lineWidth = .4; g.beginPath(); g.moveTo(...p0); g.lineTo(...p1); g.stroke();
        g.strokeStyle = '#6a4a2a'; g.lineWidth = .9; g.beginPath();
        for (let a = x + 5; a < x + w - 1; a += 8){ const [bx, by] = P(a, y + 1.3, 0), [tx, ty] = P(a, y + 1.3, h + 2.5); g.moveTo(bx, by); g.quadraticCurveTo(bx + 1.5, (by + ty) / 2, tx, ty);
          g.moveTo(tx, ty); g.lineTo(tx - 3, ty + 1.2); g.moveTo(tx, ty); g.lineTo(tx + 2.5, ty - 1.6); g.moveTo(tx - 1.5, ty + .6); g.lineTo(tx - 2.5, ty - 1.5); }
        g.stroke(); break; }
      case 'chiringuito': {   /* chiringuito de madeira co tellado de palla e o mostrador */
        prisma(x, y, w, d, h, '#c49a58', '#b8864a', '#9a6a3a'); tellado(x - 1.5, y - 1.5, w + 3, d + 3, h, 4, '#e0c070');
        prisma(x + 2, y + d, w - 4, 2.5, 4, '#9a6a3a', '#8a5a30', '#6a4a2a');
        for (let k = 0; k < 4; k++){ const a = x + 3 + k * (w - 6) / 3; R(SX(a, y + d) - .8, SY(a, y + d, 7) - 2, 1.6, 2, ['#e0443a', '#3fae4a', '#ffd23a', '#3a78c8'][k]); }
        { const sx = SX(x + w, y + d / 2), sy = SY(x + w, y + d / 2, h - 3); g.save(); g.translate(sx - 2, sy); g.font = 'bold 4px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#5a3a22'; g.fillText('BAR', 0, 0); g.restore(); }
        break; }
        if ((x | 0) % 3 === 0) for (let a = x + 2; a < x + w - 1; a += 5){ R(SX(a, y + d) - .8, SY(a, y + d, 2.5) - 1, 1.6, 1.8, '#6a2a6a'); } break;
      case 'pazo2': prisma(x, y, w, d, h, ...PEDRA); tellado(x, y, w, d, h, 5, '#b8604a'); break;
      case 'bar': prisma(x, y, w, d, h, '#fff0d8', '#fff0d8', '#e0d0b8');
        for (let k = 0; k < 5; k++){ const a = x + k * w / 5, b = x + (k + 1) * w / 5; pol([[SX(a, y + d), SY(a, y + d, h - 2)], [SX(b, y + d), SY(b, y + d, h - 2)], [SX(b, y + d + 4), SY(b, y + d + 4, h - 5)], [SX(a, y + d + 4), SY(a, y + d + 4, h - 5)]], k % 2 ? '#ffffff' : '#e0443a', false); }
        prisma(x, y, w, d, 1, '#c8b8a0', '#c8b8a0', '#a89878', h); break;
      case 'torre': prisma(x, y, w, d, h, ...PEDRA);
        for (let zz = 3; zz < h; zz += 3){ g.strokeStyle = 'rgba(90,76,58,.3)'; g.lineWidth = .3; g.beginPath(); g.moveTo(SX(x, y + d), SY(x, y + d, zz)); g.lineTo(SX(x + w, y + d), SY(x + w, y + d, zz)); g.lineTo(SX(x + w, y), SY(x + w, y, zz)); g.stroke(); }
        prisma(x - .6, y - .6, w + 1.2, d + 1.2, 1.2, '#c8b898', '#a89878', '#8a7a64', h);   // cornixa con canzorros
        for (let k = 0; k < 4; k++) for (const [a, b] of [[x - .6 + k * (w - .6) / 3, y + d - 1.4], [x + w - 1.4, y - .6 + k * (d - .6) / 3]]) prisma(a, b, 1.8, 1.8, 2.4, ...PEDRA, h + 1.2);   // ameas
        fiestras(x, y, w, d, 'esq', h * .72, 1, '#2a2a32', 3, 1.4); fiestras(x, y, w, d, 'der', h * .72, 1, '#2a2a32', 3, 1.4); fiestras(x, y, w, d, 'der', h * .42, 1, '#2a2a32', 2.4, 1);
        { const cx = SX(x + w / 2, y + d), cy = SY(x + w / 2, y + d, 0); g.fillStyle = '#4a3020'; g.beginPath(); g.moveTo(cx - 1.6, cy); g.lineTo(cx - 1.6, cy - 4); g.quadraticCurveTo(cx, cy - 6, cx + 1.6, cy - 4.4); g.lineTo(cx + 1.6, cy); g.closePath(); g.fill(); } break;
      case 'sadurnino': {   /* Torre de San Sadurniño: só queda unha esquina, dous medios muros de cachotería en ángulo enriba dos penedos */
        const PD = ['#c8bca4', '#ada088', '#8e826c'];
        for (const [a, b, ww, dd, hh] of [[x - 1, y + 6, 5, 4, 2.2], [x + 3, y + 7, 6, 4, 1.6], [x + 8, y + 3, 5, 6, 2.6], [x - 2, y - 1, 4, 5, 1.8], [x + 4, y - 2, 6, 4, 1.4]]) prisma(a, b, ww, dd, hh, '#a8a296', '#8a847a', '#6e695f');
        const z0 = 2;   // muro ao longo de x (cara ao mar) e muro ao longo de y, coa parte de arriba esborrallada
        [24, 23, 20, 16, 11, 7, 4].forEach((hh, k) => prisma(x + k * 1.8, y, 1.8, 2.8, hh, ...PD, z0));
        [24, 21, 17, 12, 8, 5].forEach((hh, k) => prisma(x, y + 2.8 + k * 1.5, 2.8, 1.5, hh, ...PD, z0));
        for (let zz = z0 + 2; zz < z0 + 18; zz += 2.2){ const a = [SX(x, y + 2.8), SY(x, y + 2.8, zz)], b = [SX(x + 8, y + 2.8), SY(x + 8, y + 2.8, zz)]; g.strokeStyle = 'rgba(70,60,48,.35)'; g.lineWidth = .3; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }
        R(SX(x + 3.5, y + 2.8) - .5, SY(x + 3.5, y + 2.8, z0 + 13) - 3, 1, 3, '#3a2a22'); R(SX(x + 2.8, y + 5) - .5, SY(x + 2.8, y + 5, z0 + 14) - 3, 1, 3, '#3a2a22'); R(SX(x + 2, y + 2.8) - .6, SY(x + 2, y + 2.8, z0) - 4, 1.2, 4, '#3a2a22');   // seteiras
        for (const [a, b] of [[x + 7, y + 4], [x + 3, y + 6]]){ const cx = SX(a, b), cy = SY(a, b, z0); R(cx - 1, cy - 1, 2, 1, '#6a9a4a'); }   // herba entre as pedras
        break; }
      case 'pasarela': prisma(x, y, w, d, 1.2, '#c8bca8', '#a89a84', '#8a7e68'); prisma(x, y, w, .6, 2.2, '#b8ac94', '#a89a84', '#8a7e68', 1.2); prisma(x, y + d - .6, w, .6, 2.2, '#b8ac94', '#a89a84', '#8a7e68', 1.2); break;
      case 'igrexa': prisma(x, y, w, d, h, ...PEDRA); tellado(x, y, w, d, h, 4, '#a89878');
        for (const ty of [y + d - 5, y]){ prisma(x - 2, ty, 5, 5, h + 10, ...PEDRA); prisma(x - 2.5, ty - .5, 6, 6, 1, '#b8a888', '#a89878', '#8a7a64', h + 10); prisma(x - 1, ty + 1, 3, 3, 3, ...PEDRA, h + 11); piramide(x - 1, ty + 1, 3, 3, h + 14, 3, '#a89878');
          R(SX(x - 2, ty + 2.5) - .7, SY(x - 2, ty + 2.5, h + 5) - 2, 1.4, 2.6, '#3a2a22'); }
        { const cx = SX(x, y + d / 2), cy = SY(x, y + d / 2, 0); g.fillStyle = '#4a3020'; g.beginPath(); g.moveTo(cx - 2, cy + 1); g.lineTo(cx - 2, cy - 4); g.quadraticCurveTo(cx, cy - 7, cx + 2, cy - 5); g.lineTo(cx + 2, cy); g.closePath(); g.fill();
          g.strokeStyle = '#8a7a64'; g.lineWidth = .6; g.beginPath(); g.ellipse(cx, cy - 9.5, 1.6, 1.6, 0, 0, 7); g.stroke(); const ct = SY(x, y + d / 2, h + 4); R(cx - .3, ct - 4, .6, 3.2, '#8a7a64'); R(cx - 1.2, ct - 3.2, 2.4, .6, '#8a7a64'); }
        break;
      case 'estatua': prisma(x, y, w, d, 3, ...PEDRA); prisma(x + 1, y + 1, 2, 2, h - 3, '#6a6a74', '#5a5a64', '#4a4a52', 3); break;
      case 'choza': prisma(x, y, w, d, h, ...PEDRA); tellado(x, y, w, d, h, 3, '#c8a050'); break;
      case 'grua': prisma(x, y, w, d, h, '#e8b32a', '#e8b32a', '#c8932a');
        { const a = [SX(x + 1, y + 1), SY(x + 1, y + 1, h)], b = [SX(x - 22, y + 1), SY(x - 22, y + 1, h)]; g.strokeStyle = '#c8932a'; g.lineWidth = 2; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.strokeStyle = LIN; g.lineWidth = .5; g.beginPath(); g.moveTo(b[0] + 6, b[1] + 1); g.lineTo(b[0] + 6, b[1] + 14); g.stroke(); } break;
      case 'contedorP': prisma(x, y, w, d, h, NPR.cla(o.cor, .2), o.cor, NPR.esc(o.cor, .25)); break;
      case 'casamar': prisma(x, y, w, d, h, o.cor, o.cor, NPR.esc(o.cor, .14)); tellado(x, y, w, d, h, 3.5, '#c8503a'); fiestras(x, y, w, d, 'esq', h - 3, 2, '#2a5a8a', 2.6, 1.6);
        { const cx = SX(x + w * .7, y + d), cy = SY(x + w * .7, y + d, 0); R(cx - 1, cy - 4.5, 2, 4.5, ['#2a70c0', '#3fae4a', '#e0443a'][(x | 0) % 3]); } break;
      case 'dorna': { const sx = SX(x, y), sy = SY(x, y); g.fillStyle = 'rgba(20,40,80,.3)'; g.beginPath(); g.ellipse(sx, sy + 1, 6, 2, 0, 0, 7); g.fill();
        g.fillStyle = '#3a2418'; g.beginPath(); g.moveTo(sx - 6.5, sy - 2.5); g.quadraticCurveTo(sx, sy + 2.5, sx + 6.5, sy - 3.5); g.lineTo(sx + 5, sy - 1); g.quadraticCurveTo(sx, sy + 1.5, sx - 5, sy - .6); g.fill();
        g.fillStyle = o.cor; g.beginPath(); g.moveTo(sx - 6, sy - 2.6); g.quadraticCurveTo(sx, sy + 1.6, sx + 6, sy - 3.4); g.lineTo(sx + 5.4, sy - 2.4); g.quadraticCurveTo(sx, sy + .6, sx - 5.4, sy - 1.8); g.fill(); R(sx - 3, sy - 2, 6, .8, '#f4f0e6'); break; }
      case 'adega': {   /* adega moderna de albariño: nave longa de pedra e madeira, cuberta plana verde e barricas á porta */
        prisma(x, y, w, d, h, '#e8e0d0', '#d8ccb4', '#b8ac94'); prisma(x, y, w, d, 1, '#5a7a4a', '#4a6a3a', '#3a5a2a', h);
        for (let k = 0; k < 6; k++){ const a = x + 2 + k * (w - 4) / 6; prisma(a, y + d, (w - 4) / 6 - 1.2, .4, h - 2, '#8a5a34', '#6a4a2a', '#5a3a22', 1); }
        prisma(x + w * .35, y + d, w * .3, .5, 4, '#3a2a22', '#3a2a22', '#2a1a12', h - 4.5);
        { const a = [SX(x + w * .35, y + d), SY(x + w * .35, y + d, h - 2.5)], b = [SX(x + w * .65, y + d), SY(x + w * .65, y + d, h - 2.5)]; g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.transform(1, (b[1] - a[1]) / (b[0] - a[0]), 0, 1, 0, 0); g.font = 'bold 2.6px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffe9a8'; g.fillText('ADEGA', 0, 0); g.restore(); g.textBaseline = 'alphabetic'; }
        break; }
      case 'barrica': { const sx = SX(x, y), sy = SY(x, y); g.fillStyle = '#7a4a26'; g.beginPath(); g.ellipse(sx, sy - 2.2, 2, 2.6, 0, 0, 7); g.fill(); R(sx - 2, sy - 3.4, 4, .6, '#3a2a22'); R(sx - 2, sy - 1.4, 4, .6, '#3a2a22'); R(sx - .8, sy - 4.4, 1.2, .8, '#a8784a'); break; }
      case 'cruzLob': prisma(x - 2, y - 2, w + 4, d + 4, 3, ...PEDRA); prisma(x - 1, y - 1, w + 2, d + 2, 2, ...PEDRA, 3); prisma(x + 1, y + 1, w - 2, d - 2, h - 5, '#e0d8c8', '#c8bca4', '#a89c84', 5);
        { const cx = SX(x + w / 2, y + d / 2), cy = SY(x + w / 2, y + d / 2, h - 6); pol([[cx - 6, cy - 1.2], [cx + 6, cy - 1.2], [cx + 6, cy + 1.2], [cx - 6, cy + 1.2]], '#e0d8c8'); } break;
      case 'mirador': prisma(x, y, w, d, h - 1, '#8a6a4a', '#6a4a2a', '#5a3a22'); prisma(x, y, w, d, .8, '#c49a58', '#a8804a', '#8a6a3a', h - 1);
        for (let k = 0; k <= 4; k++){ prisma(x + k * (w - .6) / 4, y + d - .6, .6, .6, 3, '#6a4a2a', '#5a3a22', '#4a2a1a', h - .2); prisma(x + w - .6, y + k * (d - .6) / 4, .6, .6, 3, '#6a4a2a', '#5a3a22', '#4a2a1a', h - .2); }
        prisma(x, y + d - .6, w, .6, .6, '#8a6a4a', '#6a4a2a', '#5a3a22', h + 2.2); prisma(x + w - .6, y, .6, d, .6, '#8a6a4a', '#6a4a2a', '#5a3a22', h + 2.2);
        for (let k = 0; k < 5; k++) prisma(x - 3 - k * 1.6, y + d / 2 - 1.5, 1.6, 3, (h - 1) * (1 - (k + 1) / 6), '#a89878', '#8a7a64', '#6a5a48'); break;
      case 'ponteVella': {   /* Ponte Arnelas: ponte de pedra de lombo de asno con arcos de medio punto sobre o Umia */
        const zs = [3.2, 4.4, 5.2, 4.4, 3.2], n = zs.length, sd = d / n;
        for (let k = 0; k < n; k++){ prisma(x, y + k * sd, w, sd + .05, 1.4, '#c8bca8', '#b0a48c', '#968a74', zs[k]); prisma(x - .5, y + k * sd, .6, sd + .05, 1.6, '#b8ac94', '#a89a84', '#8a7e68', zs[k] + 1.4); prisma(x + w - .1, y + k * sd, .6, sd + .05, 1.6, '#b8ac94', '#a89a84', '#8a7e68', zs[k] + 1.4); }
        for (let k = 1; k < n; k++) prisma(x, y + k * sd - 1, w, 2, Math.min(zs[k - 1], zs[k]), ...PEDRA);
        for (let k = 0; k < n; k++){ const cx = SX(x + w, y + (k + .5) * sd), cy = SY(x + w, y + (k + .5) * sd, 0), rr = sd * .42; g.fillStyle = 'rgba(30,50,80,.55)'; g.beginPath(); g.ellipse(cx, cy, rr * .9, rr * Math.min(1.6, zs[k] / 3), 0, Math.PI, 0); g.fill(); }
        break; }
      case 'xulian': {   /* San Xulián da Illa: igrexa neoclásica branca con cantos de pedra e torre do campanario na fachada */
        prisma(x, y, w, d, h, '#f4f0e6', '#f4f0e6', '#d8d0c0'); tellado(x, y, w, d, h, 4, '#b8604a');
        for (const [a, b] of [[x, y + d - 1], [x + w - 1, y + d - 1], [x + w - 1, y]]) prisma(a, b, 1, 1, h, '#c8b898', '#b8a888', '#a89878');
        prisma(x - 5, y + d / 2 - 3, 6, 6, h + 7, '#f4f0e6', '#f4f0e6', '#d8d0c0'); prisma(x - 5.5, y + d / 2 - 3.5, 7, 7, 1, '#c8b898', '#b8a888', '#a89878', h + 7);
        prisma(x - 4, y + d / 2 - 2, 4, 4, 4, '#f4f0e6', '#f4f0e6', '#d8d0c0', h + 8); piramide(x - 4, y + d / 2 - 2, 4, 4, h + 12, 3.5, '#a89878');
        R(SX(x - 5, y + d / 2) - .8, SY(x - 5, y + d / 2, h + 9) - 2.6, 1.6, 3, '#3a2a22'); R(SX(x + 1, y + d / 2 + 3) - .8, SY(x + 1, y + d / 2 + 3, h + 9) - 2.6, 1.6, 3, '#3a2a22');
        { const cx = SX(x - 5, y + d / 2), cy = SY(x - 5, y + d / 2, 0); g.fillStyle = '#5a3a22'; g.beginPath(); g.moveTo(cx - 1.6, cy); g.lineTo(cx - 1.6, cy - 4); g.quadraticCurveTo(cx, cy - 5.6, cx + 1.6, cy - 4); g.lineTo(cx + 1.6, cy); g.fill(); }
        fiestras(x, y, w, d, 'esq', h * .7, 3, '#4a6a8a', 3, 1.6); break; }
      case 'cunchas': {   /* capela das Cunchas: as paredes van forradas de cunchas de vieira */
        prisma(x, y, w, d, h, '#f4ead8', '#ecdcc4', '#d4c0a4'); tellado(x, y, w, d, h, 3.5, '#e8d8c0');
        for (let zz = 1.2; zz < h; zz += 1.6) for (let a = .8; a < w; a += 1.6){ const cx = SX(x + a, y + d), cy = SY(x + a, y + d, zz); R(cx - .5, cy - .5, 1, 1, (a * 3 + zz * 5 | 0) % 3 ? '#fff8ee' : '#e8c8a8'); }
        for (let zz = 1.2; zz < h; zz += 1.6) for (let b = .8; b < d; b += 1.6){ const cx = SX(x + w, y + b), cy = SY(x + w, y + b, zz); R(cx - .5, cy - .5, 1, 1, (b * 3 + zz * 5 | 0) % 3 ? '#f0e4d0' : '#d8b898'); }
        prisma(x - 2, y + d / 2 - 2, 3, 4, h + 6, '#f4ead8', '#ecdcc4', '#d4c0a4'); piramide(x - 2, y + d / 2 - 2, 3, 4, h + 6, 3, '#e8d8c0');
        R(SX(x - 2, y + d / 2) - .6, SY(x - 2, y + d / 2, h + 3) - 2, 1.2, 2.4, '#3a2a22');
        { const cx = SX(x - 2, y + d / 2), cy = SY(x - 2, y + d / 2, h + 9); R(cx - .3, cy - 3, .6, 3, '#c8b898'); R(cx - 1, cy - 2.2, 2, .6, '#c8b898'); } break; }
      case 'farola': { const sx = SX(x, y), sy = SY(x, y); R(sx - .4, sy - 9, .8, 9, '#2a2a32'); R(sx - 1.4, sy - 10.5, 2.8, 1.8, '#2a2a32'); R(sx - 1, sy - 10.1, 2, 1, '#ffe9a0'); break; }
      case 'banco': { const sx = SX(x, y), sy = SY(x, y); R(sx - 3, sy - 2.6, 6, 1, '#8a5a34'); R(sx - 3, sy - 4.4, 6, .8, '#8a5a34'); R(sx - 2.6, sy - 1.6, .6, 1.6, '#2a2a32'); R(sx + 2, sy - 1.6, .6, 1.6, '#2a2a32'); break; }
      case 'arbore': case 'pin': {
        const sx = SX(x, y), sy = SY(x, y);
        R(sx - 1, sy - 6, 2, 6, '#6a4a2a');
        if (o.platano){ R(sx - 1, sy - 10, 2, 10, '#9a8a74'); R(sx - .4, sy - 10, .8, 10, '#b8a890'); g.strokeStyle = '#8a7a64'; g.lineWidth = 1; g.beginPath(); for (const [a, b] of [[-4, -14], [-1, -16], [3, -15], [5, -12]]){ g.moveTo(sx, sy - 9); g.lineTo(sx + a, sy + b); } g.stroke(); for (const [a, b] of [[-4, -14], [-1, -16], [3, -15], [5, -12]]) R(sx + a - 1, sy + b - 1, 2, 2, '#a89878'); break; }
        if (o.pin){ for (const [yy, ww, col] of [[-8, 9, '#1f5a2a'], [-12, 7, '#2f7a32'], [-15, 4, '#3a8a3a']]){ g.fillStyle = col; g.beginPath(); g.moveTo(sx - ww / 2, sy + yy + 3); g.lineTo(sx + ww / 2, sy + yy + 3); g.lineTo(sx, sy + yy - 3); g.closePath(); g.fill(); } }
        else { g.fillStyle = '#2f7a32'; g.beginPath(); g.ellipse(sx, sy - 9, 5.5, 5, 0, 0, 7); g.fill(); g.fillStyle = '#4aa04a'; g.beginPath(); g.ellipse(sx - 1.5, sy - 10.5, 3, 2.6, 0, 0, 7); g.fill(); }
        break; }
      case 'garza': { const sx = SX(x, y), sy = SY(x, y); R(sx, sy - 6, 1, 6, '#6a6a74'); R(sx - 2, sy - 9, 5, 3, '#d8d8e0'); R(sx + 2, sy - 11, 1, 3, '#d8d8e0'); R(sx + 3, sy - 11, 2, 1, '#e8b32a'); break; }
      case 'parasol': { const sx = SX(x, y), sy = SY(x, y); R(sx - .5, sy - 8, 1, 8, '#6a4a2a'); g.fillStyle = o.cor; g.beginPath(); g.ellipse(sx, sy - 8, 5, 2.5, 0, Math.PI, 0); g.fill(); break; }
    }
  }
  function pintaProp(p, t){
    if (p.fora){ if (p.fora < .7){ const k = p.fora / .7; g.strokeStyle = `rgba(255,255,255,${1 - k})`; g.lineWidth = 1; g.beginPath(); g.ellipse(SX(p.x, p.y), SY(p.x, p.y), 3 + k * 8, (3 + k * 8) / 2, 0, 0, 7); g.stroke(); } return; }
    if (p.k === 'contedor') prismaRot(p.x, p.y, p.ang, 8, 6, p.h, 0, NPR.cla(p.cor, .2), p.cor, NPR.esc(p.cor, .2), NPR.esc(p.cor, .3));
    else if (p.k === 'caixa') prismaRot(p.x, p.y, p.ang, 6, 4, p.h, 0, p.cor, NPR.esc(p.cor, .15), NPR.esc(p.cor, .3), NPR.esc(p.cor, .3));
    else { const sx = SX(p.x, p.y), sy = SY(p.x, p.y), inc = Math.max(-1, Math.min(1, p.va / 8)) * .6;   // cono: inclínase se vai rodando
      g.save(); g.translate(sx, sy); g.rotate(inc); g.fillStyle = '#ff7a1a'; g.beginPath(); g.moveTo(-3, 0); g.lineTo(3, 0); g.lineTo(0, -7); g.closePath(); g.fill(); g.strokeStyle = LIN; g.lineWidth = .5; g.stroke(); R(-1.6, -4, 3.2, 1.2, '#ffffff'); g.restore(); }
  }
  function pintaVeh(v, cor, furg, t){
    const L = furg ? 22 : 18, W = furg ? 12 : 10;
    if (furg){
      /* furgoneta de Guillermo: chasis, caixa de carga con franxa azul e rótulo, cabina con cristais, capó, rodas e luces */
      const fx = Math.sin(v.ang), fy = -Math.cos(v.ang), rx = Math.cos(v.ang), ry = Math.sin(v.ang);
      const en = (a, b) => [v.x + fx * a + rx * b, v.y + fy * a + ry * b];
      const G = '#a4a8b2', Gc = '#c8ccd4', Ge = '#7e828c', VID = '#8fb8e0', VIDe = '#5a7a9a';
      /* rodas */
      for (const [a, b] of [[7, -6.2], [7, 6.2], [-7, -6.2], [-7, 6.2]]){ const [x, y] = en(a, b); g.fillStyle = '#1e1e22'; g.beginPath(); g.ellipse(SX(x, y), SY(x, y, 1.6), 2.4, 1.8, 0, 0, 7); g.fill(); g.fillStyle = '#8a8a92'; g.beginPath(); g.ellipse(SX(x, y), SY(x, y, 1.6), 1, .8, 0, 0, 7); g.fill(); }
      const off = (a, L2, W2, h2, z2, top, lado, fr, tr) => { const [x, y] = en(a, 0); return prismaRot(x, y, v.ang, L2, W2, h2, z2, top, lado, fr, tr); };
      off(0, 23, 12, 2.2, 1.2, '#4a4a52', '#3a3a42', '#3a3a42', '#3a3a42');                      // chasis e parachoques
      const K = off(-3, 15, 12, 10, 3.2, Gc, G, G, Ge);                                           // caixa de carga
      off(-3, 15.1, 12.1, 1.6, 7.2, null, '#2a70c0', '#2a70c0', '#2a5aa0');                  // franxa azul
      off(6.5, 6, 12, 3.6, 3.2, Gc, G, G, G);                                                      // cabina, parte baixa
      off(6.2, 5.4, 11.6, 4.2, 6.8, VID, VID, VIDe, VID);                                          // cristais
      off(6.2, 5.6, 11.8, .9, 11, Gc, G, G, G);                                                    // teito da cabina
      off(10.3, 2.6, 12, 3.4, 3.2, Gc, G, Ge, G);                                                  // capó
      /* faros e pilotos */
      for (const b of [-4.5, 4.5]){ const [x, y] = en(11.7, b); R(SX(x, y) - 1, SY(x, y, 5.2) - 1, 2, 1.6, '#fff6b0'); const [x2, y2] = en(-10.6, b); R(SX(x2, y2) - 1, SY(x2, y2, 6) - 1, 2, 2, '#e03030'); }
      /* espellos */
      for (const b of [-6.8, 6.8]){ const [x, y] = en(8.4, b); R(SX(x, y) - .8, SY(x, y, 8) - 1, 1.6, 1.8, '#3a3a42'); }
      /* rótulo "XEO" no lado da caixa que se ve */
      for (const [i, j] of [[1, 2], [3, 0]]){ const [ax, ay] = K[i], [bx, by] = K[j]; if ((by - ay) + -(bx - ax) <= 0) continue;
        let p0 = [SX(ax, ay), SY(ax, ay, 9.6)], p1 = [SX(bx, by), SY(bx, by, 9.6)]; if (p1[0] < p0[0]) [p0, p1] = [p1, p0]; const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy);
        if (l < 6) continue; g.save(); g.setTransform(2 * dx / l, 2 * dy / l, 0, 2, (p0[0] + dx / 2) * 2, (p0[1] + dy / 2) * 2);
        g.font = 'bold 4px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2a5aa0'; g.fillText('XEO', 0, 0); g.restore(); g.textBaseline = 'alphabetic'; }
      /* sacos de xeo no teito */
      const fal = S.entregas.filter(e => !e.feito).length;
      for (let i = 0; i < Math.min(fal, 4); i++){ const [x, y] = en(-7 + (i >> 1) * 6, i % 2 ? 2.6 : -2.6); prismaRot(x, y, v.ang, 4.6, 4, 2.4, 13.2, '#ffffff', '#dceefc', '#c8dcf0', '#c8dcf0'); R(SX(x, y) - 1.5, SY(x, y, 15.6) - .5, 3, 1, '#5fb8ff'); }
    } else {
      prismaRot(v.x, v.y, v.ang, L, W, 5, 1.5, NPR.cla(cor, .15), cor, NPR.esc(cor, .1), NPR.esc(cor, .3));
      prismaRot(v.x - Math.sin(v.ang) * 1.5, v.y + Math.cos(v.ang) * 1.5, v.ang, 9, 8, 4, 6.5, NPR.cla(cor, .2), '#2b3a55', '#7fa8d8', '#2b3a55');
    }
  }
  function pintaSinal(e, t){
    const sx = SX(e.x, e.y), sy = SY(e.x, e.y), up = Math.sin(t * 4) * 2;
    if (e.feito){ R(sx - 5, sy - 24, 10, 10, '#4a2c20'); R(sx - 4, sy - 23, 8, 8, '#3fae4a'); R(sx - 2, sy - 20, 2, 2, '#fff'); R(sx, sy - 21, 2, 3, '#fff'); return; }
    R(sx - 1, sy - 26, 2, 26, '#4a2c20'); R(sx - 8, sy - 38 + up, 16, 14, '#4a2c20'); R(sx - 7, sy - 37 + up, 14, 12, '#eef8ff'); R(sx - 7, sy - 33 + up, 14, 3, '#5fb8ff');
    g.font = 'bold 8px sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#ffffff'; g.strokeText(e.nome, sx, sy - 42 + up); g.fillStyle = '#2a1a12'; g.fillText(e.nome, sx, sy - 42 + up); g.textAlign = 'left';
  }

  function pintaBarco(b, t){
    const fx = Math.sin(b.ang), fy = -Math.cos(b.ang), bal = Math.sin(t * 2 + b.x) * .6;
    if (b.k === 'dorna'){   /* dorna: barquiña de madeira coa vela latina */
      prismaRot(b.x, b.y, b.ang, 12, 5, 2.4, bal, '#c49a58', '#8a5a30', '#6a4a2a', '#6a4a2a');
      const mx = b.x + fx * 2, my = b.y + fy * 2, px = SX(mx, my), py = SY(mx, my, 2);
      R(px - .4, py - 13, .8, 13, '#5a3a22'); g.fillStyle = '#f4ead2'; g.beginPath(); g.moveTo(px, py - 13); g.lineTo(px + 7 * (fx > 0 ? 1 : -1) * .9, py - 3); g.lineTo(px - 1, py - 2); g.closePath(); g.fill(); g.strokeStyle = LIN; g.lineWidth = .5; g.stroke();
    } else {   /* pesqueiro e bateeiro: casco pintado e cabina */
      const L = b.k === 'bateeiro' ? 18 : 15, W = b.k === 'bateeiro' ? 7 : 6;
      prismaRot(b.x, b.y, b.ang, L, W, 3.5, bal, '#f4f4f0', b.cor, NPR.esc(b.cor, .15), NPR.esc(b.cor, .3));
      prismaRot(b.x - fx * 2, b.y - fy * 2, b.ang, 5, 4, 4, 3.5 + bal, '#ffffff', '#f0f0f0', '#7fa8d8', '#d8d8d8');
      if (b.k === 'bateeiro'){ const cx = SX(b.x + fx * 5, b.y + fy * 5), cy = SY(b.x + fx * 5, b.y + fy * 5, 3.5); R(cx - .5, cy - 10, 1, 10, '#e8b32a'); g.strokeStyle = '#e8b32a'; g.lineWidth = .8; g.beginPath(); g.moveTo(cx, cy - 10); g.lineTo(cx + 6, cy - 6); g.stroke(); }
      else { const cx = SX(b.x - fx * 2, b.y - fy * 2), cy = SY(b.x - fx * 2, b.y - fy * 2, 7.5); R(cx - .4, cy - 6, .8, 6, '#4a4a52'); }
    }
  }
  function persoa(sx, sy, roupa, pel, cabeza, dobrada, fr){
    /* figuriña de 8 px: pernas, corpo, cabeza con pano ou sombreiro */
    R(sx - 1.5, sy - 3, 1.2, 3, '#3a3a42'); R(sx + .3, sy - 3, 1.2, 3, '#3a3a42');
    if (dobrada){ R(sx - 2, sy - 6, 5, 3, roupa); R(sx + 1.5 + fr * .5, sy - 7.5, 3, 3, pel); R(sx + 1.2 + fr * .5, sy - 8.2, 3.6, 1.4, cabeza); }
    else { R(sx - 2, sy - 7, 4, 4, roupa); R(sx - 1.5, sy - 10, 3, 3, pel); R(sx - 2, sy - 10.8, 4, 1.4, cabeza); }
  }
  function pintaMarisc(p, t){
    const sx = SX(p.x, p.y), sy = SY(p.x, p.y), fr = Math.sin(t * 5 + p.hx) > 0 ? 1 : 0;
    R(sx - 5, sy - 2.5, 2.4, 2.5, '#e8b32a'); R(sx - 5, sy - 2.5, 2.4, .6, '#c8932a');          /* balde */
    persoa(sx, sy, p.cor, '#f0c8a0', '#e85a8a', true, fr);
    g.strokeStyle = '#8a6a4a'; g.lineWidth = .7; g.beginPath(); g.moveTo(sx + 3, sy - 6.5); g.lineTo(sx + 6 + fr, sy - .5); g.stroke();   /* angazo */
    R(sx + 4.5 + fr, sy - 1, 3, .8, '#6a6a74');
  }
  function pintaVendim(p, t){
    /* poda e parreado: uns cortan as varas coa tesoira, outros amarran a cepa ao arame do emparrado */
    const sx = SX(p.x, p.y), sy = SY(p.x, p.y), fr = p.colle > 0 ? (Math.sin(t * 7) > 0 ? 1 : 0) : (Math.sin(t * 6) > 0 ? 1 : 0);
    persoa(sx, sy, p.cor, '#f0c8a0', p.cesta ? '#3a3a42' : '#c8302a', false, fr);
    if (p.cesta){ /* podando: brazo arriba coa tesoira, que abre e pecha */
      if (p.colle > 0){ R(sx + 2, sy - 10 - fr, 1, 4, '#f0c8a0'); R(sx + 2.5, sy - 12 - fr, 1.6, 1.2, '#c8302a'); R(sx + 3 + fr, sy - 13 - fr, 1, 1.2, '#8a8a92'); } }
    else { /* parreando: brazos arriba atando cun vimbio ao arame */
      if (p.colle > 0){ R(sx - 2.5, sy - 11 - fr, 1, 4, '#f0c8a0'); R(sx + 1.5, sy - 11 + fr, 1, 4, '#f0c8a0'); R(sx - 2, sy - 12, 4, .7, '#c8a050'); } }
  }
  function pintaTractor(o, t){
    const fx = Math.sin(o.ang), fy = -Math.cos(o.ang);
    prismaRot(o.x - fx * 11, o.y - fy * 11, o.ang, 10, 8, 3, 1.5, '#a8804a', '#8a6a3a', '#8a6a3a', '#8a6a3a');      /* remolque */
    for (let k = 0; k < 6; k++){ const a = -14 + (k % 3) * 2.5, b = (k < 3 ? -1.5 : 1.5); const cx = o.x + fx * a + Math.cos(o.ang) * b, cy = o.y + fy * a + Math.sin(o.ang) * b; R(SX(cx, cy) - 2, SY(cx, cy, 5) - 1.5, 4, .8, '#6a4a2a'); R(SX(cx, cy) - 1.5, SY(cx, cy, 5.6) - 1.5, 3, .8, '#8a6a3a'); }
    for (const [a, b, r] of [[-3, -4.5, 2.6], [-3, 4.5, 2.6], [4, -4, 1.6], [4, 4, 1.6]]){ const cx = o.x + fx * a + Math.cos(o.ang) * b, cy = o.y + fy * a + Math.sin(o.ang) * b; g.fillStyle = '#1e1e22'; g.beginPath(); g.ellipse(SX(cx, cy), SY(cx, cy, r), r * .9, r, 0, 0, 7); g.fill(); }
    prismaRot(o.x, o.y, o.ang, 10, 6, 4, 2, '#4aa04a', '#3a8a3a', '#3a8a3a', '#2a6a2a');
    prismaRot(o.x - fx * 2, o.y - fy * 2, o.ang, 4, 5, 5, 6, '#e8e8e8', '#7fa8d8', '#7fa8d8', '#7fa8d8');
  }
  function debuxar(t){
    g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false;
    g.lineJoin = 'round'; g.fillStyle = '#4aa0e0'; g.fillRect(0, 0, VW, VH);
    const tr = S.temblor > 0 ? (Math.random() - .5) * S.temblor * 6 : 0;
    /* cámara suave que mira un pouco cara a onde vai a furgoneta */
    { const la = Math.max(-10, Math.min(46, van.v * .55)), tx = van.x + Math.sin(van.ang) * la, ty = van.y - Math.cos(van.ang) * la;
      if (S.camX === undefined){ S.camX = tx; S.camY = ty; } const kc = Math.min(1, (S.dtC || .016) * 3.2); S.camX += (tx - S.camX) * kc; S.camY += (ty - S.camY) * kc; }
    OX = VW / 2 - (S.camX - S.camY) * C + tr; OY = VH * .6 - (S.camX + S.camY) * C / 2;
    S.vsx = OX + (van.x - van.y) * C; S.vsy = OY + (van.x + van.y) * C / 2;
    /* chan dobrado en isométrico */
    g.setTransform(2 * C, C, -2 * C, C, 2 * OX, 2 * OY);
    { const cs = [[0, 0], [VW, 0], [0, VH], [VW, VH]].map(([sx, sy]) => { const a = (sx - OX) / C, b = 2 * (sy - OY) / C; return [(a + b) / 2, (b - a) / 2]; });
      const x0 = Math.max(0, Math.floor(Math.min(...cs.map(c => c[0])) - 2)), x1 = Math.min(MW, Math.ceil(Math.max(...cs.map(c => c[0])) + 2)), y0 = Math.max(0, Math.floor(Math.min(...cs.map(c => c[1])) - 2)), y1 = Math.min(MH, Math.ceil(Math.max(...cs.map(c => c[1])) + 2));
      if (x1 > x0 && y1 > y0) g.drawImage(mapa(), x0 * 2, y0 * 2, (x1 - x0) * 2, (y1 - y0) * 2, x0, y0, x1 - x0, y1 - y0); }
    /* brillos que escintilan na auga e sombras de nubes que pasan */
    { const cs = [[0, 0], [VW, 0], [0, VH], [VW, VH]].map(([sx, sy]) => { const a = (sx - OX) / C, b = 2 * (sy - OY) / C; return [(a + b) / 2, (b - a) / 2]; });
      const xa = Math.max(0, Math.min(...cs.map(c => c[0]))), xb = Math.min(MW, Math.max(...cs.map(c => c[0]))), ya = Math.max(0, Math.min(...cs.map(c => c[1]))), yb = Math.min(MH, Math.max(...cs.map(c => c[1])));
      for (let y = Math.floor(ya / 22) * 22; y < yb; y += 22) for (let x = Math.floor(xa / 22) * 22; x < xb; x += 22){ const h = rnd(x * .37 + y * 1.13), xx = x + h * 18, yy = y + rnd(x + y * 3) * 18; if (!eMar(xx, yy)) continue;
        const a = Math.sin(t * (1.5 + h) + h * 40); if (a > .55){ g.fillStyle = `rgba(255,255,255,${(a - .55) * 1.8})`; g.fillRect(xx, yy, 5, 1); g.fillRect(xx + 1.5, yy - 1, 2, 3); } else if (a < -.7){ g.fillStyle = 'rgba(200,235,255,.4)'; g.fillRect(xx, yy, 7, .8); } }
      for (let i = 0; i < 4; i++){ const cx = ((t * 6 + i * 410) % (MW + 400)) - 200, cy = (i * 337 + 140) % MH; if (cx < xa - 160 || cx > xb + 160 || cy < ya - 120 || cy > yb + 120) continue; g.fillStyle = 'rgba(20,40,60,.09)'; g.beginPath(); g.ellipse(cx, cy, 110, 60, .4, 0, 7); g.ellipse(cx + 60, cy + 20, 70, 44, .4, 0, 7); g.fill(); } }
    /* no chan: aros das entregas, puntos do GPS e sombras móbiles */
    for (const e of S.entregas){ if (e.feito) continue; g.fillStyle = 'rgba(95,184,255,.35)'; g.beginPath(); g.arc(e.x, e.y, 22 + Math.sin(t * 5) * 2, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.2; g.stroke(); }
    if (GPS.e && GPS.P.length > 1){
      const fase = (t * 30) % 12; let acc = 0;
      for (let j = 1; j < GPS.P.length; j++){
        const [ax, ay] = GPS.P[j - 1], [bx, by] = GPS.P[j], l = Math.hypot(bx - ax, by - ay);
        for (let u = (12 - (acc + 12 - fase) % 12) % 12; u < l; u += 12){ const px = ax + (bx - ax) * u / l, py = ay + (by - ay) * u / l; g.fillStyle = '#4a2c20'; g.fillRect(px - 2.5, py - 2.5, 5, 5); g.fillStyle = '#ffd23a'; g.fillRect(px - 1.5, py - 1.5, 3, 3); }
        acc += l;
      }
    }
    for (const b of BARCOS){ const fx = Math.sin(b.ang), fy = -Math.cos(b.ang); for (let k = 1; k <= 4; k++){ const ph = ((t * 2 + k * .25) % 1); g.strokeStyle = `rgba(255,255,255,${.55 - k * .11})`; g.lineWidth = 1; g.beginPath(); g.ellipse(b.x - fx * (6 + k * 5), b.y - fy * (6 + k * 5), 2 + k * 1.6 + ph, 1 + k * .8, b.ang + Math.PI / 2, 0, 7); g.stroke(); } }
    for (const p of MARISC){ g.fillStyle = 'rgba(120,90,50,.35)'; g.beginPath(); g.ellipse(p.hx, p.hy, 8, 6, 0, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(20,30,20,.3)';
    for (const v of F5 ? [van, ...(patr.perdida ? [] : [patr]), ...coches] : [van, ...coches]){ g.save(); g.translate(v.x + 2, v.y + 2); g.rotate(v.ang); g.fillRect(-6, -11, 12, 22); g.restore(); }
    for (const p of PROPS) if (!p.fora){ g.beginPath(); g.ellipse(p.x + 1.5, p.y + 1.5, p.r, p.r * .8, 0, 0, 7); g.fill(); }
    /* a furgoneta: aro amarelo no chan para vela sempre, marcas das rodas e po que levanta ao acelerar */
    { const pu = .5 + .5 * Math.sin(t * 5); g.strokeStyle = `rgba(255,214,60,${.55 + pu * .3})`; g.lineWidth = 1.6; g.beginPath(); g.arc(van.x, van.y, 15 + pu * 2, 0, 7); g.stroke();
      g.fillStyle = 'rgba(255,214,60,.13)'; g.beginPath(); g.arc(van.x, van.y, 15 + pu * 2, 0, 7); g.fill();
      for (const q of S.po || []){ const e = q.t / .8; g.fillStyle = `rgba(220,205,170,${.45 * (1 - e)})`; g.beginPath(); g.arc(q.x, q.y, 2 + e * 5, 0, 7); g.fill(); } }
    for (const v of S.voos){ const x = v.x0 + (v.x1 - v.x0) * v.t, y = v.y0 + (v.y1 - v.y0) * v.t; g.beginPath(); g.ellipse(x, y, 3, 2, 0, 0, 7); g.fill(); }
    /* a roupa no chan (fase 5) */
    for (const o of S.tirado){ g.save(); g.translate(o.x, o.y); g.rotate(o.ang); g.fillStyle = 'rgba(20,30,20,.25)'; g.fillRect(-3, -2.5 + o.z * .3, 7, 5); if (!o.z){ g.fillStyle = '#3a2418'; g.fillRect(-4, -3, 8, 6); g.fillStyle = o.cor; g.fillRect(-3.5, -2.5, 7, 5); if (o.k === 'bolsa'){ g.fillStyle = '#3fae4a'; g.fillRect(-1, -3.5, 2, 1.5); } else { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-3.5, -2.5, 7, 1); } } g.restore(); }
    g.setTransform(2, 0, 0, 2, 0, 0);
    /* obxectos de pé, ordenados por profundidade */
    /* charcos do xeo derretido, no chan */
    for (const ch of S.charcos){ const sx = SX(ch.x, ch.y), sy = SY(ch.x, ch.y, 0); if (sx < -20 || sx > VW + 20 || sy < -20 || sy > VH + 20) continue; const a = Math.min(1, ch.t * 3) * Math.min(1, (32 - ch.t) / 6);
      g.globalAlpha = a; g.fillStyle = 'rgba(120,170,210,.55)'; g.beginPath(); g.ellipse(sx, sy, ch.r * 1.1, ch.r * .55, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(230,245,255,.6)'; g.beginPath(); g.ellipse(sx - ch.r * .3, sy - ch.r * .15, ch.r * .35, ch.r * .12, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    const L = [], dentro = (x, y, mz = 60) => { const sx = SX(x, y), sy = SY(x, y); return sx > -50 && sx < VW + 50 && sy > -20 && sy < VH + mz; };
    const vis = new Set(); { const cs = [[-50, -20], [VW + 50, -20], [-50, VH + 60], [VW + 50, VH + 60]].map(([sx, sy]) => { const a = (sx - OX) / C, b = 2 * (sy - OY) / C; return [(a + b) / 2, (b - a) / 2]; });
      const xs = cs.map(c => c[0]), ys = cs.map(c => c[1]); for (let j = Math.max(0, Math.floor(Math.min(...ys) / BK)); j <= Math.min(BH - 1, Math.floor(Math.max(...ys) / BK)); j++) for (let i = Math.max(0, Math.floor(Math.min(...xs) / BK)); i <= Math.min(BW - 1, Math.floor(Math.max(...xs) / BK)); i++) for (const o of BALDE[j * BW + i]) vis.add(o); }
    for (const o of vis){ const cx = o.r !== undefined || o.w === undefined ? o.x : o.x + o.w / 2, cy = o.r !== undefined || o.w === undefined ? o.y : o.y + o.d / 2; if (dentro(cx, cy)) L.push([cx + cy + (o.w ? (o.w + o.d) / 4 : 0), 0, o]); }
    for (const p of PROPS) if (dentro(p.x, p.y)) L.push([p.x + p.y, 1, p]);
    for (const c of coches) if (dentro(c.x, c.y)) L.push([c.x + c.y, 2, c]);
    L.push([van.x + van.y, 3, van]);
    if (F5){ if (!patr.perdida && dentro(patr.x, patr.y)) L.push([patr.x + patr.y, 10, patr]); for (const o of S.tirado) if (o.z > 0 && dentro(o.x, o.y)) L.push([o.x + o.y + 2, 11, o]); }
    for (const e of S.entregas) if (dentro(e.x, e.y)) L.push([e.x + e.y + 1, 4, e]);
    for (const b of BARCOS) if (dentro(b.x, b.y)) L.push([b.x + b.y, 6, b]);
    for (const p of MARISC) if (dentro(p.x, p.y)) L.push([p.x + p.y, 7, p]);
    for (const p of VENDIM) if (dentro(p.x, p.y)) L.push([p.x + p.y + 1.6, 8, p]);
    if (dentro(TRACTOR.x, TRACTOR.y)) L.push([TRACTOR.x + TRACTOR.y, 9, TRACTOR]);
    for (const v of S.voos){ const x = v.x0 + (v.x1 - v.x0) * v.t, y = v.y0 + (v.y1 - v.y0) * v.t; L.push([x + y + 30, 5, {x, y, z: Math.sin(v.t * Math.PI) * 30}]); }
    L.sort((a, b) => a[0] - b[0]);
    for (const [, k, o] of L){
      if (k === 0) pintaObx(o, t);
      else if (k === 1) pintaProp(o, t);
      else if (k === 2) pintaVeh(o, o.cor, !!o.furg, t);
      else if (k === 3){ if (!(S.golpeT > 1.2 && (t * 20 | 0) % 2)){ pintaVeh(van, F5 ? '#26262e' : '#9a9ea8', !F5, t);
        if (F5){ const sx = SX(van.x, van.y), sy = SY(van.x, van.y, 12);
          if (S.dorme){ g.font = 'bold 8px sans-serif'; g.lineWidth = 2.5; g.strokeStyle = '#fff'; for (let i = 0; i < 3; i++){ const ph = (t * .8 + i / 3) % 1; g.globalAlpha = 1 - ph; g.strokeText('z', sx + 4 + ph * 8, sy - ph * 16); g.fillStyle = '#4a3a8a'; g.fillText('z', sx + 4 + ph * 8, sy - ph * 16); } g.globalAlpha = 1; }
          if (S.zasT > 0){ g.font = 'bold 9px sans-serif'; g.lineWidth = 3; g.strokeStyle = '#fff'; g.fillStyle = '#e0443a'; g.textAlign = 'center'; g.strokeText('ZAS!', sx, sy - 8 - (0.5 - S.zasT) * 16); g.fillText('ZAS!', sx, sy - 8 - (0.5 - S.zasT) * 16); g.textAlign = 'left'; } } } }
      else if (k === 10){ pintaVeh(o, '#f4f4f6', false, t); const sx = SX(o.x, o.y), sy = SY(o.x, o.y, 11), on = (t * 6 | 0) % 2;
        R(sx - 4, sy - 1, 4, 2.4, on && o.paraT <= 0 ? '#3a7aff' : '#1a3a8a'); R(sx, sy - 1, 4, 2.4, !on && o.paraT <= 0 ? '#ff3a3a' : '#8a1a1a');
        { const fx = Math.sin(o.ang), fy = -Math.cos(o.ang); for (let k2 = -1; k2 <= 1; k2 += 2){ const x = o.x + fx * k2 * 5, y = o.y + fy * k2 * 5; R(SX(x, y) - 1, SY(x, y, 6) - .6, 2, 1.2, '#2a50c0'); } }
        if (o.paraT > 0 && o.cego){ g.save(); g.translate(sx, sy - 2); g.fillStyle = '#3a2418'; g.fillRect(-5, -4, 10, 6); g.fillStyle = o.cego.cor; g.fillRect(-4.5, -3.5, 9, 5); g.restore(); g.font = 'bold 8px sans-serif'; g.textAlign = 'center'; g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.strokeText('?!', sx, sy - 9); g.fillStyle = '#2a50c0'; g.fillText('?!', sx, sy - 9); g.textAlign = 'left'; } }
      else if (k === 11){ const sx = SX(o.x, o.y), sy = SY(o.x, o.y, o.z); R(sx - 4, sy - 3, 8, 6, '#3a2418'); R(sx - 3.5, sy - 2.5, 7, 5, o.cor); }
      else if (k === 4) pintaSinal(o, t);
      else if (k === 5){ const s = saco(); g.drawImage(s, SX(o.x, o.y) - s.w2 / 2, SY(o.x, o.y, o.z) - s.h2, s.w2, s.h2); }
      else if (k === 6) pintaBarco(o, t);
      else if (k === 7) pintaMarisc(o, t);
      else if (k === 8) pintaVendim(o, t);
      else pintaTractor(o, t);
    }
    /* nomes dos sitios */
    g.textAlign = 'center';
    /* os nomes non se pisan: se un tapa a outro, súbese un pouco ou non se pon */
    const ocup = [];
    for (const e of S.entregas){ if (e.feito) continue; const sx = SX(e.x, e.y), sy = SY(e.x, e.y); ocup.push([sx - 30, sy - 50, sx + 30, sy - 22]); }
    for (const l of [...LAB].sort((a, b) => (b.grande ? 1 : 0) - (a.grande ? 1 : 0))){ const sx = SX(l.x, l.y); let sy = SY(l.x, l.y, l.z) - 3; if (sx < -80 || sx > VW + 80 || sy < -10 || sy > VH + 10) continue;
      g.font = `bold ${l.s}px sans-serif`; const w = g.measureText(l.t).width / 2 + 2, h = l.s;
      let ok = false; for (let k = 0; k < 3 && !ok; k++){ const bx = [sx - w, sy - h, sx + w, sy + 2]; if (!ocup.some(o => bx[0] < o[2] && bx[2] > o[0] && bx[1] < o[3] && bx[3] > o[1])){ ok = true; ocup.push(bx); } else sy -= h + 2; }
      if (!ok && !l.grande) continue;
      g.lineWidth = l.grande ? 3 : 2; g.strokeStyle = 'rgba(255,255,255,.92)'; g.fillStyle = l.grande ? '#4a2c20' : '#3a2a22'; g.strokeText(l.t, sx, sy); g.fillText(l.t, sx, sy); }
    g.textAlign = 'left';
    /* marca sobre a furgoneta (sempre por riba de todo, por se a tapa un edificio) */
    { const bo = Math.sin(t * 4) * 2, x = S.vsx, y = S.vsy - 30 + bo; g.fillStyle = '#4a2c20'; g.beginPath(); g.moveTo(x - 6, y - 5); g.lineTo(x + 6, y - 5); g.lineTo(x, y + 3); g.closePath(); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(x - 4, y - 4); g.lineTo(x + 4, y - 4); g.lineTo(x, y + 1); g.closePath(); g.fill(); }
    /* gaivotas que cruzan o ceo */
    g.strokeStyle = 'rgba(60,70,80,.75)'; g.lineWidth = 1; for (let i = 0; i < 3; i++){ const bx = ((t * (16 + i * 5) + i * 130) % (VW + 60)) - 30, by = 40 + i * 46 + Math.sin(t * 1.3 + i) * 8, a = (t * 5 + i) % 2 < 1 ? 2.5 : .5; g.beginPath(); g.moveTo(bx - 5, by - a); g.quadraticCurveTo(bx - 2, by - a - 1, bx, by); g.quadraticCurveTo(bx + 2, by - a - 1, bx + 5, by - a); g.stroke(); }
    { const vi = g.createRadialGradient(VW / 2, VH * .58, Math.min(VW, VH) * .4, VW / 2, VH * .58, Math.max(VW, VH) * .8); vi.addColorStop(0, 'rgba(255,240,200,0)'); vi.addColorStop(1, 'rgba(30,40,30,.2)'); g.fillStyle = vi; g.fillRect(0, 0, VW, VH); }
    /* frecha cara á entrega, se está fóra da pantalla */
    const pend = GPS.e ? [GPS.e] : S.entregas.filter(e => !e.feito);
    for (const e of pend.slice(0, 1)){
      const sx = SX(e.x, e.y), sy = SY(e.x, e.y);
      if (sx > 10 && sx < VW - 10 && sy > 30 && sy < VH - 10) continue;
      const a = Math.atan2(sy - S.vsy, sx - S.vsx);
      const k = Math.min((VW / 2 - 18) / Math.abs(Math.cos(a) || 1e-6), (VH / 2 - 24) / Math.abs(Math.sin(a) || 1e-6)), qx = VW / 2 + Math.cos(a) * k, qy = VH / 2 + 6 + Math.sin(a) * k;
      g.save(); g.translate(Math.max(14, Math.min(VW - 14, qx)), Math.max(26, Math.min(VH - 14, qy))); g.rotate(a);
      g.fillStyle = '#4a2c20'; g.beginPath(); g.moveTo(12, 0); g.lineTo(-7, -9); g.lineTo(-7, 9); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(9, 0); g.lineTo(-5, -6); g.lineTo(-5, 6); g.fill(); g.restore();
    }
    /* brúxula (xirada coma o mapa isométrico): a agulla sinala o camiño, a marca azul cara a onde vai a furgoneta */
    if (pend.length){
      const e = GPS.e || pend[0], cx = VW - 32, cy = VH - 34, r = 25, km = (GPS.e ? GPS.lonx : Math.hypot(e.x - van.x, e.y - van.y)) / 82;
      const an = mundo2scr(GPS.e ? GPS.dir : Math.atan2(e.x - van.x, -(e.y - van.y))) - Math.PI / 2;
      g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(cx + 1, cy + 3, r + 4, 0, 7); g.fill();
      g.fillStyle = '#4a2c20'; g.beginPath(); g.arc(cx, cy, r + 4, 0, 7); g.fill();
      g.fillStyle = '#c49a58'; g.beginPath(); g.arc(cx, cy, r + 2, 0, 7); g.fill();
      g.fillStyle = '#fff6e0'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
      g.strokeStyle = '#d8c4a0'; g.lineWidth = 1;
      for (let k = 0; k < 8; k++){ const q = mundo2scr(k * Math.PI / 4) - Math.PI / 2, l = k % 2 ? 3 : 5; g.beginPath(); g.moveTo(cx + Math.cos(q) * (r - 1), cy + Math.sin(q) * (r - 1)); g.lineTo(cx + Math.cos(q) * (r - 1 - l), cy + Math.sin(q) * (r - 1 - l)); g.stroke(); }
      g.font = 'bold 7px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const [l, q0] of [['N', 0], ['L', Math.PI / 2], ['S', Math.PI], ['O', -Math.PI / 2]]){ const q = mundo2scr(q0) - Math.PI / 2; g.fillStyle = l === 'N' ? '#c8302a' : '#4a2c20'; g.fillText(l, cx + Math.cos(q) * (r - 10), cy + Math.sin(q) * (r - 10)); }
      { const q = mundo2scr(van.ang) - Math.PI / 2; g.save(); g.translate(cx + Math.cos(q) * (r - 1), cy + Math.sin(q) * (r - 1)); g.rotate(q); g.fillStyle = '#2a70c0'; g.beginPath(); g.moveTo(4, 0); g.lineTo(-3, -3.5); g.lineTo(-3, 3.5); g.fill(); g.restore(); }
      const tremor = Math.sin(t * 9) * .04;
      g.save(); g.translate(cx, cy); g.rotate(an + tremor);
      g.fillStyle = '#4a2c20'; g.beginPath(); g.moveTo(r - 3, 0); g.lineTo(0, -5); g.lineTo(-r + 8, 0); g.lineTo(0, 5); g.fill();
      g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(r - 5, 0); g.lineTo(0, -3.4); g.lineTo(0, 3.4); g.fill();
      g.fillStyle = '#a8b0bc'; g.beginPath(); g.moveTo(-r + 10, 0); g.lineTo(0, -3.4); g.lineTo(0, 3.4); g.fill();
      g.restore();
      g.fillStyle = '#4a2c20'; g.beginPath(); g.arc(cx, cy, 3, 0, 7); g.fill(); g.fillStyle = '#5fb8ff'; g.beginPath(); g.arc(cx, cy, 1.8, 0, 7); g.fill();
      const txt = `${e.nome} · ${km < 1 ? Math.round(km * 1000 / 10) * 10 + ' m' : km.toFixed(1).replace('.', ',') + ' km'}`;
      g.font = 'bold 8px sans-serif'; const w = g.measureText(txt).width + 10, tx = Math.min(VW - 4 - w / 2, cx), ty = cy - r - 12;
      g.fillStyle = '#4a2c20'; g.fillRect(tx - w / 2 - 1, ty - 7, w + 2, 14); g.fillStyle = '#ffd23a'; g.fillRect(tx - w / 2, ty - 6, w, 12);
      g.fillStyle = '#2a1a12'; g.fillText(txt, tx, ty + .5); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    }
    if (!F5 && S.xeo < 20 && (t * 3 | 0) % 2){ g.fillStyle = 'rgba(224,68,58,.18)'; g.fillRect(0, 0, VW, VH); }
    if (F5 && !patr.perdida && patr.paraT <= 0 && S.rastoD - patr.d < 70 && (t * 4 | 0) % 2){ g.fillStyle = (t * 8 | 0) % 2 ? 'rgba(58,122,255,.14)' : 'rgba(255,58,58,.14)'; g.fillRect(0, 0, VW, VH); }
    if (F5 && S.dorme){ g.fillStyle = 'rgba(40,30,80,.16)'; g.fillRect(0, 0, VW, VH); }
  }

  function rematar(ok){
    if (S.fin === true) return; S.fin = true;
    setTimeout(() => {
      limpar();
      if (F5){
        if (!ok){ api.fin({ok: false, titulo: 'A patrulla pillou as centolas!', detalle: ['Patrucha tiña que botarlles máis roupa…', `Golpes: ${S.golpes}`]}); return; }
        const puntos = Math.round(600 + S.pts + S.bolsas * 50 + Math.max(0, 140 - S.t) * 4 - S.golpes * 30);
        api.fin({ok: true, puntos: Math.max(0, puntos), titulo: 'As centolas chegaron a Castrelo!', detalle: [`Tempo: ${Math.round(S.t)} s`, `Roupa que lle quedou a Patrucha: ${S.bolsas}`, `Golpes: ${S.golpes}`]});
        return;
      }
      const feitas = S.entregas.filter(e => e.feito).length;
      if (!ok){ api.fin({ok: false, titulo: 'O xeo derreteuse!', detalle: [`Entregas: ${feitas} de ${S.entregas.length}`, `Golpes: ${S.golpes}`]}); return; }
      const puntos = Math.round(S.pts + 300 + S.xeo * 4 - S.golpes * 40);
      api.fin({ok: true, puntos: Math.max(0, puntos), titulo: 'Guillermo repartiu todo o xeo a tempo!',
        detalle: [`Entregas: ${feitas} de ${S.entregas.length}`, `Xeo que sobrou: ${Math.round(S.xeo)} %`, `Golpes: ${S.golpes}`, `Coches que patinaron: ${S.patinan}`]});
    }, ok ? 200 : 900);
  }
  let run = true, raf = 0, last = 0;
  function loop(t){
    if (!run) return;
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0); last = t;
    S.dtC = dt; const q0 = performance.now(); if (!pausa && !S.fin) actualizar(dt); const q1 = performance.now();
    debuxar(t / 1000); if (window.__debug){ const T = window.__tp || (window.__tp = {a: 0, d: 0, n: 0}); T.a += q1 - q0; T.d += performance.now() - q1; T.n++; }
    raf = requestAnimationFrame(loop);
  }
  function limpar(){
    run = false; cancelAnimationFrame(raf); roP.disconnect(); removeEventListener('resize', encaixar); removeEventListener('keydown', kd); removeEventListener('keyup', kd);
    document.removeEventListener('visibilitychange', vis); if (globoA) clearInterval(globoA.iv); capaG.remove();
  }
  aviso(F5 ? 'Despista a patrulla botándolle roupa e logo leva as centolas a Castrelo!' : 'Arrastra o dedo cara a onde queres ir e segue os puntos amarelos!', '', 3.2);
  hud();
  raf = requestAnimationFrame(loop);
  return {stop: limpar};
};
NP.xogos[4] = XOGO(false);   // (o modo F5 deste motor xa non se usa: a fase 5 vai en js/fase5.js)
NP.xogos[4].axuda = 'Conducir é moi doado: <b>arrastra o dedo polo volante cara a onde queres ir</b> (tal e como o ves na pantalla, en vista isométrica) e a marca vermella apunta alí; a furgoneta vira e avanza mentres tes o dedo posto e frea cando o levantas. <b>Canto máis lonxe do centro do volante poñas o dedo, máis rápido vai</b>; preto do centro vai amodiño, para manobrar. O aro amarelo e a frecha sinalan sempre onde está a furgoneta. Tamén podes <b>tocar o mapa</b>: a furgoneta vai cara ao teu dedo (no ordenador, coas frechas). Segue a <b>liña de puntos amarelos</b>: é o GPS, que leva pola estrada á entrega máis próxima; se apuntas máis ou menos cara alí, a furgoneta colle soa o camiño. A <b>brúxula</b> da esquina sinala tamén por onde ir e canto falta. Abonda con pasar amodiño por enriba do <b>saco azul</b>. O xeo vaise derretendo: se a barra chega a cero, perdes. Ollo cos coches de Verónica e de Aurita: se chocas, perdes xeo. As casas e as árbores son de verdade (se as golpeas, rebotas) e os contedores, os conos e as caixas do peixe pódense empurrar… ata a ría!';
NP.xogos[4].niveis = {facil: 'Catro entregas en Cambados e na Illa, pouco tráfico', normal: 'Seis entregas (tamén o Saratoga e Baión) e máis tráfico', dificil: 'Nove entregas, ata Rubiáns, e coches rápidos'};
}

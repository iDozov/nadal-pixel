/* Fase 5 — Aurita: as centolas da praza.
   Vista desde o capó do coche negro de Aurita (estrada en pseudo-3D, á maneira dos xogos de carreiras clásicos).
   Parte 1 (ida de Orégano, pasando por Castrelo e a ponte do Umia, á praza de abastos de Cambados): espabilar a Moncha, berrarlle aos tolos que adiantan pola dereita
   e axudar a Patrucha a meter no bolso todo o que precisa.
   Parte 2 (volta a Orégano coas centolas e unha lagosta, que está en veda): a patrulla vai detrás e elas nin se enteran;
   Patrucha "fai sitio no bolso" e vai botando trastes pola ventá. */
{
const NIV5 = {
  facil:  {len1: 1250, len2: 1500, decae: 12, sustos: 4, tolo: 6.5, onc: 3.2, cousas: 5, vida: 7.5, vpol: 2.6, alcance: 75, empurre: 38, bolso: 5, mira: .8},
  normal: {len1: 1400, len2: 1700, decae: 9, sustos: 3, tolo: 5.2, onc: 2.6, cousas: 7, vida: 6, vpol: 3.6, alcance: 60, empurre: 32, bolso: 3, mira: .6},
  dificil:{len1: 1550, len2: 1900, decae: 7, sustos: 3, tolo: 4.2, onc: 2.1, cousas: 9, vida: 5, vpol: 4.6, alcance: 50, empurre: 28, bolso: 2, mira: .48},
};
const SEG = 200, RW = 2000, CAMH = 1000, DPROF = .84, PZ = CAMH * DPROF, DRAW = 170, VCRU = 5400;   // PZ: a cámara vai un pouco por detrás e por riba do capó   // VCRU: o paso tranquilo de Moncha (26 segmentos por segundo)
const COUSAS = [   // o que Patrucha ten que levar no bolso para ir á praza
  {k: 'carteira', n: 'a carteira'}, {k: 'lentes', n: 'as lentes'}, {k: 'chaves', n: 'as chaves'}, {k: 'pano', n: 'o pano'},
  {k: 'movil', n: 'o móbil'}, {k: 'lista', n: 'a lista da compra'}, {k: 'caramelos', n: 'os caramelos de menta'},
  {k: 'paraugas', n: 'o paraugas'}, {k: 'batom', n: 'o lapis de beizos'}, {k: 'abanico', n: 'o abanico'},
];
const TRASTES = [   // o que Patrucha bota pola ventá na volta (ela só quere facer sitio no bolso)
  {k: 'bragas', n: 'Unhas bragas de domingo', cor: '#ff8ac0'}, {k: 'sosten', n: 'O sostén de encaixe', cor: '#e8303a'},
  {k: 'faixa', n: 'A faixa de Moncha', cor: '#f2c8a8'}, {k: 'calzons', n: 'Uns calzóns do home', cor: '#5fb8ff'},
  {k: 'tostadora', n: 'A tostadora', cor: '#c8ccd4'}, {k: 'secador', n: 'O secador do pelo', cor: '#e0457a'},
  {k: 'batidora', n: 'A batidora', cor: '#f2f2f2'}, {k: 'maquillaxe', n: 'O set de maquillaxe', cor: '#8a4ac8'},
  {k: 'bastón', n: 'Un bastón de recambio', cor: '#8f5428'}, {k: 'andador', n: 'O andador!', cor: '#9a9ea8'},
  {k: 'mando', n: 'O mando da tele', cor: '#2a2a30'}, {k: 'rulos', n: 'Os rulos', cor: '#ffd23a'},
  {k: 'dentadura', n: 'A dentadura de reserva', cor: '#fff4dc'}, {k: 'pota', n: 'A pota exprés', cor: '#b8bcc4'},
  {k: 'zapatillas', n: 'As zapatillas de casa', cor: '#c23a44'}, {k: 'transistor', n: 'O transistor', cor: '#3a8a4a'},
  {k: 'ferro', n: 'O ferro de pasar', cor: '#5a8ad0'}, {k: 'bata', n: 'A bata de flores', cor: '#ff9a3a'},
];
const PEONS = [['isidro'], ['isa', 'sofia'], ['iris', 'leo'], ['alfonso'], ['adrian'], ['aurea'], ['sofia'], ['isa'], ['iris']];
const SAUDO = {isidro: 'Ola, Aurita!', isa: 'Aurita! A onde ides?', sofia: 'Ola, Aurita!!', iris: 'Bo día, Aurita!', leo: 'Ola! Ola!', alfonso: 'Que tal, Aurita?', adrian: 'Aurita! Están todos tolos!', aurea: 'Logo vémonos na cea!'};
/* Aurita non é de saudar: respostas á súa maneira */
const RESPOSTA = [['Pero quen saudaba?', 'susto'], ['Debe ter libre para andar a estas horas de paseo', 'enfado'], ['Vouna chamar para recargar o móbil', 'risa']];
const RISA_P = ['Fóra, que isto pesa!', 'Para que quero eu isto?', 'Xa non o preciso!', 'Aire!', 'Isto estorba!', 'Que sitio fai!'];
const BERROS = ['Vas coma un tolo!', 'Que hai liña continua, animal!', 'A ver se te matas, fillo!', 'Isto non é a Fórmula 1!', 'Burro!', 'Que hai xente maior!', 'Frea, desgraciado!', 'Vaia carnet de touciño!'];
const POL_DI = {bragas: 'Unhas bragas?!', sosten: 'Un sostén?!', faixa: 'Unha faixa?!', calzons: 'Uns calzóns?!', tostadora: 'Unha tostadora?!', secador: 'Un secador?!',
  batidora: 'Unha batidora?!', maquillaxe: 'Pintalabios no parabrisas!', 'bastón': 'Un bastón?!', andador: 'UN ANDADOR?!', mando: 'O mando da tele?!', rulos: 'Rulos?!',
  dentadura: 'Unha dentadura?!', pota: 'Unha pota?!', zapatillas: 'Zapatillas?!', transistor: 'Un transistor?!', ferro: 'Un ferro?!', bata: 'Non vexo nada!'};

/* centola: carapucho redondo e espiñento, patas longas e finas e dúas pinzas pequenas */
function centolaD(fr){
  return NPR.mk(30, 20, R => {
    const c = '#d8572a', cl = '#f08a4a', cd = '#a83a1a', pa = '#c84a22', pd = '#8a2a12';
    /* patas: catro por lado, en tres tramos, que se moven */
    for (let i = 0; i < 4; i++){ const y = 8 + i * 2.2 | 0, a = (i + fr) % 2;
      R(4 - i, y - 1 + a, 5, 1, pa); R(1 - i % 2, y + a, 2, 4 - a, pa); R(0, y + 3, 1, 2, pd);
      R(21 + i, y - 1 + a, 5, 1, pa); R(27 + i % 2, y + a, 2, 4 - a, pa); R(29, y + 3, 1, 2, pd); }
    /* pinzas por diante */ R(10, 2 + fr, 2, 4, pa); R(9, 1 + fr, 3, 2, cl); R(18, 2 + fr, 2, 4, pa); R(18, 1 + fr, 3, 2, cl);
    /* carapucho en forma de pera, con sombra e luz */
    for (let y = 4; y < 17; y++){ const w = Math.round(Math.sin((y - 3) / 14 * Math.PI) * 7 + (y > 10 ? 1 : 0)); R(15 - w, y, w * 2, 1, y < 8 ? cl : y > 13 ? cd : c); R(15 - w, y, 2, 1, cd); R(13 + w, y, 2, 1, cd); }
    R(12, 6, 3, 2, '#ffb07a'); R(11, 8, 2, 1, '#ffb07a');
    /* espiñas: puntos claros e bultos no bordo */
    for (const [x, y] of [[13, 9], [17, 8], [15, 11], [11, 12], [19, 12], [14, 14], [17, 14], [10, 10], [20, 10], [16, 5]]) R(x, y, 1, 1, '#ffc89a');
    for (const [x, y] of [[8, 9], [22, 9], [8, 13], [22, 13], [10, 16], [20, 16]]) R(x, y, 1, 1, c);
    /* ollos */ R(13, 3, 1, 2, '#2a1a12'); R(17, 3, 1, 2, '#2a1a12'); R(13, 3, 1, 1, '#ffffff'); R(17, 3, 1, 1, '#ffffff');
  });
}
/* lagosta (en veda!): vista de lado, cabeza á esquerda, antenas longuísimas, cola segmentada e abano */
function lagostaD(fr){
  return NPR.mk(44, 16, R => {
    const c = '#9a3a26', cl = '#d06a3a', cd = '#5e1e14', pa = '#b8562e', pd = '#6a2a14', an = '#c8743e';
    /* antenas: dúas, longas e cara adiante, que abanean */
    for (let x = 0; x < 13; x++){ const y = 3 + Math.round((13 - x) * (fr ? .12 : -.05)); R(x, y, 1, 1, an); R(x + 1, y + 2 + (x % 3 === 0 ? 1 : 0), 1, 1, an); }
    /* patas finas debaixo */ for (let i = 0; i < 4; i++){ const x = 15 + i * 3, a = (i + fr) % 2; R(x, 11, 1, 2 + a, pa); R(x - 1 + a, 13 + a, 2, 1, pd); }
    /* cefalotórax con espiñas */
    for (let x = 12; x < 25; x++){ const h = x < 15 ? x - 9 : 6; R(x, 10 - h, 1, h + 1, c); R(x, 10 - h, 1, 1, cl); R(x, 10, 1, 1, cd); }
    for (const x of [14, 17, 20, 23]) R(x, 3, 1, 1, '#f0b080'); R(13, 6, 1, 1, '#1a0e08'); R(13, 5, 1, 1, '#ffffff');
    /* abdome en cinco segmentos e abano da cola */
    for (let i = 0; i < 5; i++){ const x = 25 + i * 3, h = 5 - (i > 2 ? 1 : 0); R(x, 10 - h, 3, h + 1, i % 2 ? c : cl); R(x, 10 - h, 3, 1, '#e88a54'); R(x + 2, 10 - h, 1, h + 1, cd); R(x + 1, 8, 1, 1, '#f0d0a0'); }
    R(40, 6, 3, 2, cl); R(41, 4, 3, 3, c); R(41, 8, 3, 3, c); R(43, 5, 1, 5, cd);
  });
}
NP.xogos[5] = function(cont, api){
  const N = NIV5[api.nivel] || NIV5.normal;
  let VW = 240, VH = 420, STRIP = 186;   // a pantalla vai partida: arriba a estrada desde o capó, abaixo elas tres
  cont.innerHTML = `
    <div class="hud hud5b">
      <div class="xeo"><small id="h-parte">Ida á praza</small><span class="barra"><i id="h-prog"></i></span></div>
      <div><small id="h-rl">Reloxo</small><b id="h-rel">12:10</b></div>
      <div><small>Sustos</small><b id="h-sus" class="sus5"></b></div>
    </div>
    <div class="faixa2"><div class="aviso" id="h-aviso" aria-live="polite"></div></div>
    <div class="pantalla"><div class="lenzo"><canvas width="${VW * 2}" height="${VH * 2}" style="aspect-ratio:${VW}/${VH}" aria-label="A estrada vista desde o capó do coche de Aurita"></canvas><div class="falas5"></div></div></div>
    <div class="mando1 mando5">
      <button class="b5 az" id="b-mon" aria-label="Moncha: bolsazo para espabilala (botón azul, tecla Z)"><img alt="" src="${NPR.cara('moncha', 'aburrido', 0).toDataURL()}"><span>Moncha!<i class="tecla">Z</i></span></button>
      <button class="b5" id="b-lan" aria-label="Patrucha: o bolso"><img alt="" src="${NPR.cara('patrucha', 'risa', 0).toDataURL()}"><span><b id="b-lan-t" style="font:inherit">Bolso 0/${N.cousas}</b><i class="tecla">C</i></span></button>
      <button class="b5 ve" id="b-ber" aria-label="Aurita: berrarlle aos que adiantan (botón vermello, tecla X)"><img alt="" src="${NPR.cara('aurita', 'enfado', 0).toDataURL()}"><span>Berrar!</span></button>
    </div>`;
  const cv = cont.querySelector('canvas'), g = cv.getContext('2d');
  const $h = id => cont.querySelector('#' + id);
  const lenzo = cont.querySelector('.lenzo'), falas = cont.querySelector('.falas5'), pant = cont.querySelector('.pantalla');
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const poly = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  const mk = NPR.mk, SP = {}, spr = (k, f) => SP[k] || (SP[k] = f());
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const CARA = {}, cara = (id, ex, pose) => CARA[id + ex + (pose || '')] || (CARA[id + ex + (pose || '')] = NPR.cara(id, ex, 0, pose));

  /* ================= sprites do escenario (pixel art) ================= */
  const S_ = {
    casa: () => mk(44, 38, R => { R(0, 14, 44, 24, '#f4efe4'); R(0, 14, 44, 2, '#ffffff'); R(40, 14, 4, 24, '#d8d0c0');
      R(-1, 6, 46, 9, '#d8603a'); R(2, 2, 40, 5, '#e8784a'); R(0, 13, 44, 2, '#a8402a');
      R(5, 19, 8, 7, '#3a4a62'); R(5, 19, 8, 2, '#8ab8e0'); R(31, 19, 8, 7, '#3a4a62'); R(31, 19, 8, 2, '#8ab8e0'); R(18, 24, 8, 14, '#6b3a1e'); R(24, 31, 1, 2, '#f2c14e');
      R(4, 26, 10, 2, '#3a8a4a'); R(30, 26, 10, 2, '#e0443a'); }),
    casa2: () => mk(40, 44, R => { R(0, 12, 40, 32, '#b8b0a4'); for (let y = 14; y < 44; y += 5) for (let x = (y % 2) * 4; x < 40; x += 9) R(x, y, 8, 4, '#c8c0b4');
      R(-1, 4, 42, 9, '#c8503a'); R(2, 0, 36, 5, '#d8603a'); R(6, 18, 8, 8, '#2a3a52'); R(26, 18, 8, 8, '#2a3a52'); R(6, 17, 8, 1, '#fff'); R(26, 17, 8, 1, '#fff');
      R(15, 30, 10, 14, '#4a7ac0'); R(24, 36, 1, 2, '#f2c14e'); R(4, 27, 32, 2, '#8a8478'); R(4, 27, 32, 1, '#e8e0d0'); }),
    horreo: () => mk(40, 30, R => { for (const x of [4, 18, 32]){ R(x, 18, 4, 12, '#9a948a'); R(x - 2, 17, 8, 2, '#b8b2a8'); }
      R(0, 6, 40, 12, '#c8c2b8'); for (let x = 2; x < 38; x += 4) R(x, 8, 2, 8, '#8a847a'); R(-2, 2, 44, 5, '#d8603a'); R(0, 0, 40, 3, '#e8784a'); R(18, -6, 3, 7, '#b8b2a8'); R(16, -4, 7, 2, '#b8b2a8'); }),
    cruceiro: () => mk(12, 40, R => { R(1, 34, 10, 6, '#a8a29a'); R(4, 6, 4, 29, '#b8b2a8'); R(0, 9, 12, 3, '#b8b2a8'); R(4, 0, 4, 7, '#c8c2b8'); R(5, 6, 2, 28, '#d0cac0'); }),
    parra: () => mk(46, 22, R => { for (const x of [0, 22, 44]) R(x, 4, 2, 18, '#8a847a'); R(0, 4, 46, 1, '#6a645a');
      for (let x = 2; x < 44; x += 3) { R(x, 5, 2, 2 + (x * 7 % 3), '#5a3a22'); } R(0, 3, 46, 1, '#7a5a3a'); }),
    eucalipto: () => mk(20, 58, R => { R(9, 22, 3, 36, '#e8dcc8'); R(10, 22, 1, 36, '#b8a890'); for (const [x, y, w, h] of [[2, 0, 16, 10], [0, 8, 20, 10], [3, 16, 14, 8], [5, 24, 10, 6]]){ R(x, y, w, h, '#5a8a5a'); R(x + 1, y, w - 4, 3, '#7aa874'); } }),
    pineiro: () => mk(24, 42, R => { R(11, 28, 3, 14, '#6b3a1e'); for (let i = 0; i < 4; i++){ R(6 - i * 2, 4 + i * 7, 12 + i * 4, 8, '#2e6a3a'); R(8 - i * 2, 4 + i * 7, 6 + i * 2, 2, '#4a8a4a'); } R(10, 0, 4, 5, '#2e6a3a'); }),
    muro: () => mk(44, 8, R => { R(0, 0, 44, 8, '#a8a29a'); for (let x = 0; x < 44; x += 7) R(x + (x % 2) * 2, 1, 6, 3, '#c0bab0'); R(0, 7, 44, 1, '#7a746a'); }),
    farol: () => mk(10, 38, R => { R(4, 6, 2, 32, '#3a3a42'); R(2, 0, 6, 6, '#3a3a42'); R(3, 1, 4, 4, '#ffe08a'); R(2, 36, 6, 2, '#2a2a30'); }),
    sinalCambados: () => mk(40, 30, (R, gg) => { R(18, 14, 3, 16, '#8a8a92'); R(0, 0, 40, 15, '#ffffff'); R(1, 1, 38, 13, '#2a50c0'); gg.fillStyle = '#fff'; gg.font = 'bold 7px sans-serif'; gg.fillText('CAMBADOS', 3, 11); }),
    sinalCastrelo: () => mk(40, 30, (R, gg) => { R(18, 14, 3, 16, '#8a8a92'); R(0, 0, 40, 15, '#ffffff'); R(1, 1, 38, 13, '#2a50c0'); gg.fillStyle = '#fff'; gg.font = 'bold 7px sans-serif'; gg.fillText('CASTRELO', 4, 11); }),
    sinalPraza: () => mk(40, 30, (R, gg) => { R(18, 14, 3, 16, '#8a8a92'); R(0, 0, 40, 15, '#ffffff'); R(1, 1, 38, 13, '#3a8a4a'); gg.fillStyle = '#fff'; gg.font = 'bold 6px sans-serif'; gg.fillText('PRAZA ABASTOS', 2, 10); }),
    batea: () => mk(44, 10, R => { R(0, 4, 44, 4, '#5a4a3a'); for (let x = 1; x < 44; x += 4) R(x, 0, 1, 5, '#3a3028'); R(0, 8, 44, 2, '#3a6aa0'); }),
    barco: () => mk(30, 18, R => { R(2, 10, 26, 6, '#e0443a'); R(4, 14, 22, 2, '#a8282a'); R(10, 3, 9, 7, '#f4f4f6'); R(12, 4, 3, 3, '#3a4a62'); R(14, 0, 1, 3, '#3a3a42'); }),
    torre: () => mk(30, 52, R => { R(4, 10, 22, 42, '#b8b0a4'); for (let y = 12; y < 52; y += 6) R(4 + (y % 4), y, 18, 2, '#a8a094'); R(2, 6, 4, 6, '#b8b0a4'); R(12, 4, 6, 8, '#b8b0a4'); R(24, 2, 4, 10, '#b8b0a4'); R(12, 24, 6, 9, '#3a3028'); R(0, 50, 30, 2, '#8a847a'); }),
    centola0: () => centolaD(0), centola1: () => centolaD(1), lagosta0: () => lagostaD(0), lagosta1: () => lagostaD(1),
    mercado: () => mk(90, 50, (R, gg) => { R(0, 16, 90, 34, '#d8d0c0'); for (let x = 4; x < 90; x += 14){ R(x, 26, 10, 24, '#5a4a3a'); R(x, 26, 10, 3, '#8a7a6a'); }
      R(-2, 8, 94, 9, '#b8604a'); R(2, 4, 86, 5, '#c8705a'); R(20, 18, 50, 7, '#ffffff'); gg.fillStyle = '#2a50c0'; gg.font = 'bold 6px sans-serif'; gg.fillText('PRAZA DE ABASTOS', 22, 24);
      for (let x = 2; x < 88; x += 8) R(x, 44, 6, 6, ['#5fb8ff', '#e0443a', '#f2c14e'][x % 3]);
      R(0, 16, 90, 1, '#efe8da'); for (let x = 0; x < 90; x += 6) R(x, 13, 3, 3, '#9a4a3a'); R(0, 49, 90, 1, '#a89c8a');
      for (let x = 6; x < 90; x += 14){ R(x + 1, 30, 3, 6, '#7a6a5a'); R(x + 6, 33, 3, 8, '#6a5a4a'); } }),
    igrexa: () => mk(56, 56, R => { R(4, 22, 48, 34, '#b8b0a4'); for (let y = 24; y < 56; y += 5) for (let x = 4 + (y % 2) * 4; x < 52; x += 9) R(x, y, 8, 4, '#c8c0b4');
      R(2, 16, 52, 7, '#8a847a'); R(20, 0, 16, 22, '#c0b8ac'); R(24, 4, 8, 9, '#3a3028'); R(27, 6, 2, 5, '#c9a24a'); R(26, -6, 4, 7, '#b8b2a8'); R(24, -4, 8, 2, '#b8b2a8');
      R(22, 36, 12, 20, '#5a3a22'); R(27, 36, 2, 20, '#3a2418'); R(8, 30, 6, 10, '#3a4a62'); R(42, 30, 6, 10, '#3a4a62'); }),
    caseta: () => mk(30, 30, R => { for (const x of [3, 25]) R(x, 18, 2, 12, '#6b4a2e'); R(0, 6, 30, 13, '#a8743e'); for (let x = 1; x < 30; x += 4) R(x, 7, 1, 11, '#8f5c2e'); R(-2, 2, 34, 5, '#6b4a2e'); R(6, 10, 18, 3, '#2a1a12'); }),
    garza: () => mk(14, 18, R => { R(6, 10, 2, 8, '#c8c8c8'); R(3, 5, 8, 6, '#e8ecf0'); R(8, 1, 2, 5, '#e8ecf0'); R(9, 0, 4, 2, '#f2c14e'); R(3, 7, 5, 2, '#b8c0c8'); }),
    sinalLourido: () => mk(40, 30, (R, gg) => { R(18, 14, 3, 16, '#8a8a92'); R(0, 0, 40, 15, '#ffffff'); R(1, 1, 38, 13, '#2a50c0'); gg.fillStyle = '#fff'; gg.font = 'bold 7px sans-serif'; gg.fillText('ORÉGANO', 6, 11); }),
    sinalUmia: () => mk(40, 30, (R, gg) => { R(18, 14, 3, 16, '#8a8a92'); R(0, 0, 40, 15, '#ffffff'); R(1, 1, 38, 13, '#c88a2a'); gg.fillStyle = '#fff'; gg.font = 'bold 7px sans-serif'; gg.fillText('RÍO UMIA', 4, 11); }),
    casaAurita: () => mk(48, 44, R => { R(0, 14, 48, 30, '#f4efe4'); R(44, 14, 4, 30, '#d8d0c0'); R(-1, 6, 50, 9, '#d8603a'); R(2, 2, 44, 5, '#e8784a'); R(0, 13, 48, 2, '#a8402a');
      R(5, 19, 9, 8, '#3a4a62'); R(5, 19, 9, 2, '#8ab8e0'); R(34, 19, 9, 8, '#3a4a62'); R(34, 19, 9, 2, '#8ab8e0'); R(19, 26, 10, 18, '#3a8a4a'); R(27, 34, 1, 2, '#f2c14e');
      for (const x of [4, 33]){ R(x, 27, 11, 3, '#8f5428'); R(x + 1, 25, 2, 2, '#e0443a'); R(x + 5, 25, 2, 2, '#ffd23a'); R(x + 8, 25, 2, 2, '#e0457a'); }
      R(16, 8, 16, 5, '#fff4dc'); R(17, 9, 14, 3, '#e0443a'); }),
    contedor: () => mk(18, 16, R => { R(0, 3, 18, 13, '#3a8a4a'); R(0, 0, 18, 4, '#2e6a3a'); R(2, 15, 3, 2, '#2a2a30'); R(13, 15, 3, 2, '#2a2a30'); }),
    palleiro: () => mk(16, 20, R => { R(7, 0, 2, 20, '#6b3a1e'); for (let i = 0; i < 4; i++) R(2 + i, 6 + i * 3, 12 - i * 2, 3, '#e8c060'); }),
    vaca: () => mk(26, 16, R => { R(2, 4, 20, 8, '#f4f4f0'); R(6, 5, 6, 4, '#3a3028'); R(14, 7, 5, 3, '#3a3028'); R(20, 2, 6, 6, '#f4f4f0'); R(23, 3, 2, 2, '#3a3028'); for (const x of [3, 8, 15, 19]) R(x, 12, 2, 4, '#e8e0d4'); }),
  };
  const ONDE = {igrexa: 2.2, caseta: 1.2, garza: .35, sinalLourido: 1.1, sinalUmia: 1.1, casaAurita: 1.9, casa: 1.5, casa2: 1.4, horreo: 1.3, cruceiro: .4, parra: 1.6, eucalipto: 1.0, pineiro: 1.0, muro: 1.7, farol: .45, sinalCambados: 1.1, sinalCastrelo: 1.1, sinalPraza: 1.1,
    batea: 2.4, barco: 1.3, torre: 1.5, mercado: 3.4, contedor: .6, palleiro: .55, vaca: .9};   // ancho no mundo (en anchos de medio carril)

  /* coches: por detrás (os que imos vendo diante) e de fronte (os que veñen e os do espello) */
  const cocheTras = cor => spr('ct' + cor, () => mk(34, 22, R => { R(2, 8, 30, 10, cor); R(5, 2, 24, 7, NPR.esc(cor, .15)); R(7, 3, 20, 5, '#3a4a5a'); R(8, 3, 6, 2, '#8aa8c8');
    R(2, 10, 5, 3, '#e0302a'); R(27, 10, 5, 3, '#e0302a'); R(12, 13, 10, 3, '#f2f2f2'); R(2, 17, 30, 2, '#2a2a30'); R(3, 18, 6, 4, '#1a1a1e'); R(25, 18, 6, 4, '#1a1a1e'); R(2, 8, 30, 1, NPR.cla(cor, .3)); }));
  const cocheFronte = cor => spr('cf' + cor, () => mk(34, 22, R => { R(2, 8, 30, 10, cor); R(5, 2, 24, 7, NPR.esc(cor, .1)); R(7, 3, 20, 5, '#4a5a6a'); R(16, 3, 9, 2, '#9ab8d8');
    R(3, 10, 6, 3, '#fff6c8'); R(25, 10, 6, 3, '#fff6c8'); R(11, 11, 12, 4, '#3a3a42'); R(2, 17, 30, 2, '#2a2a30'); R(3, 18, 6, 4, '#1a1a1e'); R(25, 18, 6, 4, '#1a1a1e'); }));
  const furgaTras = () => spr('fgt', () => mk(34, 28, R => { R(2, 2, 30, 22, '#9a9ea8'); R(2, 2, 30, 2, '#c8ccd4'); R(16, 3, 1, 20, '#7a7e88'); R(5, 5, 9, 6, '#3a4a5a'); R(19, 5, 9, 6, '#3a4a5a');
    R(2, 18, 4, 3, '#e0302a'); R(28, 18, 4, 3, '#e0302a'); R(8, 14, 18, 4, '#5fb8ff'); R(2, 23, 30, 2, '#2a2a30'); R(3, 24, 6, 4, '#1a1a1e'); R(25, 24, 6, 4, '#1a1a1e'); }));
  const furgaFronte = () => spr('fgf', () => mk(34, 28, R => { R(2, 2, 30, 22, '#9a9ea8'); R(4, 3, 26, 9, '#4a5a6a'); R(14, 4, 9, 3, '#9ab8d8'); R(3, 15, 6, 3, '#fff6c8'); R(25, 15, 6, 3, '#fff6c8'); R(11, 16, 12, 4, '#3a3a42'); R(2, 23, 30, 2, '#2a2a30'); R(3, 24, 6, 4, '#1a1a1e'); R(25, 24, 6, 4, '#1a1a1e'); }));
  const policiaS = (on, fronte) => spr('pol' + on + fronte, () => mk(34, 24, R => { R(2, 10, 30, 10, '#f4f4f6'); R(2, 14, 30, 3, '#2a50c0'); R(5, 4, 24, 7, '#e8e8ec'); R(7, 5, 20, 5, fronte ? '#4a5a6a' : '#3a4a5a');
    R(10, 1, 7, 3, on ? '#3a7aff' : '#1a3a8a'); R(17, 1, 7, 3, on ? '#8a1a1a' : '#ff3a3a'); R(2, 19, 30, 2, '#2a2a30'); R(3, 20, 6, 4, '#1a1a1e'); R(25, 20, 6, 4, '#1a1a1e');
    if (fronte){ R(3, 11, 6, 3, '#fff6c8'); R(25, 11, 6, 3, '#fff6c8'); } else { R(2, 11, 5, 3, '#e0302a'); R(27, 11, 5, 3, '#e0302a'); } }));
  const COR_TOLO = ['#e0302a', '#ffd23a', '#5fd8ff', '#ff7a2a', '#9a4ae8', '#f4f4f6'], COR_ONC = ['#5a8ad0', '#3a8a4a', '#c8c0a8', '#8a2a2a', '#e6d3a3', '#6a6a74'];

  /* iconas das cousas do bolso e dos trastes (pixel art 14×14) */
  const icona = k => spr('ic' + k, () => mk(14, 14, R => {
    const D = {
      carteira: () => { R(1, 4, 12, 8, '#8f5428'); R(1, 4, 12, 2, '#b87a44'); R(9, 7, 4, 3, '#f2c14e'); },
      lentes: () => { R(1, 5, 5, 4, '#3a2a22'); R(8, 5, 5, 4, '#3a2a22'); R(2, 6, 3, 2, '#bfe0ff'); R(9, 6, 3, 2, '#bfe0ff'); R(6, 6, 2, 1, '#3a2a22'); },
      chaves: () => { R(2, 2, 5, 5, '#f2c14e'); R(3, 3, 3, 3, '#fff4dc'); R(6, 6, 6, 2, '#f2c14e'); R(10, 8, 2, 3, '#f2c14e'); R(8, 8, 1, 2, '#f2c14e'); },
      pano: () => { R(2, 2, 10, 10, '#ffffff'); R(2, 2, 10, 2, '#5fb8ff'); R(2, 10, 10, 2, '#5fb8ff'); R(4, 5, 6, 1, '#e0457a'); },
      movil: () => { R(4, 1, 6, 12, '#2a2a30'); R(5, 2, 4, 8, '#5fd8ff'); R(6, 11, 2, 1, '#9a9ea8'); },
      lista: () => { R(3, 1, 8, 12, '#fff4dc'); for (let y = 3; y < 12; y += 2) R(4, y, 6, 1, '#5a6aa0'); },
      caramelos: () => { R(2, 5, 10, 5, '#7ae08a'); R(0, 6, 2, 3, '#7ae08a'); R(12, 6, 2, 3, '#7ae08a'); R(4, 6, 6, 1, '#fff'); },
      paraugas: () => { R(1, 3, 12, 4, '#e0443a'); R(3, 1, 8, 2, '#e0443a'); R(6, 7, 2, 6, '#3a2a22'); R(4, 12, 2, 1, '#3a2a22'); },
      batom: () => { R(5, 6, 4, 7, '#f2c14e'); R(5, 2, 4, 4, '#e0305a'); R(6, 1, 2, 1, '#e0305a'); },
      abanico: () => { R(1, 3, 12, 3, '#c23a44'); R(3, 6, 8, 3, '#e0443a'); R(5, 9, 4, 3, '#8f5428'); R(2, 3, 1, 3, '#f2c14e'); R(7, 3, 1, 6, '#f2c14e'); R(11, 3, 1, 3, '#f2c14e'); },
      bragas: () => { R(1, 3, 12, 4, '#ff8ac0'); R(3, 7, 8, 3, '#ff8ac0'); R(5, 10, 4, 2, '#ff8ac0'); R(1, 3, 12, 1, '#fff'); },
      sosten: () => { R(1, 4, 5, 5, '#e8303a'); R(8, 4, 5, 5, '#e8303a'); R(6, 6, 2, 1, '#e8303a'); R(0, 6, 1, 2, '#e8303a'); R(13, 6, 1, 2, '#e8303a'); R(2, 2, 1, 2, '#e8303a'); R(11, 2, 1, 2, '#e8303a'); },
      faixa: () => { R(2, 2, 10, 10, '#f2c8a8'); for (let y = 3; y < 12; y += 2) R(2, y, 10, 1, '#e0a888'); },
      calzons: () => { R(1, 3, 12, 5, '#5fb8ff'); R(1, 8, 5, 4, '#5fb8ff'); R(8, 8, 5, 4, '#5fb8ff'); R(1, 3, 12, 1, '#fff'); for (let x = 2; x < 12; x += 3) R(x, 5, 1, 1, '#e0443a'); },
      tostadora: () => { R(1, 4, 12, 9, '#c8ccd4'); R(3, 2, 3, 3, '#e8c060'); R(8, 2, 3, 3, '#e8c060'); R(11, 7, 2, 2, '#2a2a30'); },
      secador: () => { R(1, 3, 9, 5, '#e0457a'); R(10, 4, 3, 3, '#3a3a42'); R(4, 8, 3, 5, '#e0457a'); },
      batidora: () => { R(4, 1, 6, 7, '#f2f2f2'); R(6, 8, 2, 5, '#9a9ea8'); R(5, 12, 4, 1, '#9a9ea8'); R(5, 3, 4, 1, '#5fb8ff'); },
      maquillaxe: () => { R(1, 3, 12, 9, '#8a4ac8'); R(2, 4, 3, 3, '#ff8ac0'); R(6, 4, 3, 3, '#5fd8ff'); R(10, 4, 2, 3, '#f2c14e'); R(2, 8, 10, 3, '#f4d0b0'); },
      'bastón': () => { R(6, 3, 2, 11, '#8f5428'); R(3, 1, 5, 2, '#8f5428'); R(3, 2, 2, 2, '#8f5428'); },
      andador: () => { R(2, 2, 10, 2, '#9a9ea8'); R(2, 2, 2, 11, '#9a9ea8'); R(10, 2, 2, 11, '#9a9ea8'); R(2, 7, 10, 1, '#9a9ea8'); R(1, 12, 3, 2, '#2a2a30'); R(10, 12, 3, 2, '#2a2a30'); },
      mando: () => { R(4, 1, 6, 12, '#2a2a30'); R(5, 2, 2, 2, '#e0443a'); for (let y = 5; y < 12; y += 2) R(5, y, 4, 1, '#9a9ea8'); },
      rulos: () => { R(1, 4, 4, 6, '#ffd23a'); R(5, 3, 4, 7, '#ff8ac0'); R(9, 4, 4, 6, '#5fb8ff'); },
      dentadura: () => { R(1, 4, 12, 3, '#e0305a'); R(2, 6, 10, 2, '#fff4dc'); R(1, 8, 12, 3, '#e0305a'); R(2, 8, 10, 1, '#fff4dc'); },
      pota: () => { R(2, 5, 10, 7, '#b8bcc4'); R(1, 4, 12, 2, '#9a9ea8'); R(6, 2, 2, 2, '#3a3a42'); R(12, 7, 2, 2, '#3a3a42'); },
      zapatillas: () => { R(1, 6, 6, 5, '#c23a44'); R(7, 7, 6, 5, '#c23a44'); R(1, 6, 6, 1, '#fff'); R(7, 7, 6, 1, '#fff'); },
      transistor: () => { R(1, 4, 12, 8, '#3a8a4a'); R(2, 5, 5, 6, '#2a2a30'); R(9, 5, 3, 2, '#f2c14e'); R(9, 1, 1, 4, '#9a9ea8'); },
      ferro: () => { R(2, 6, 11, 5, '#5a8ad0'); R(1, 9, 12, 2, '#d8d8de'); R(5, 3, 6, 3, '#3a3a42'); },
      bata: () => { R(2, 1, 10, 12, '#ff9a3a'); R(4, 3, 2, 2, '#ffe08a'); R(8, 6, 2, 2, '#ffe08a'); R(4, 9, 2, 2, '#ffe08a'); R(6, 1, 2, 12, '#e87a2a'); },
    };
    (D[k] || D.pano)();
  }));

  /* ================= pista ================= */
  let segs = [], LONX = 0, pista = 1;
  function construir(parte){
    segs = []; pista = parte;
    const lastY = () => segs.length ? segs[segs.length - 1].p2.y : 0;
    const seg = (curve, y, esc) => { const n = segs.length; segs.push({i: n, p1: {y: lastY(), z: n * SEG}, p2: {y, z: (n + 1) * SEG}, curve, esc, spr: [], mar: esc === 'costa' ? (parte === 1 ? -1 : 1) : 0}); };
    const ease = (a, b, p) => a + (b - a) * Math.pow(p, 2), easeIO = (a, b, p) => a + (b - a) * ((-Math.cos(p * Math.PI) / 2) + .5);
    const tramo = (n, curve, alto, esc) => { const y0 = lastY(), y1 = y0 + alto * SEG, e = n * .25 | 0, h = n * .5 | 0, l = n - e - h, tot = n;
      for (let i = 0; i < e; i++) seg(ease(0, curve, i / e), easeIO(y0, y1, i / tot), esc);
      for (let i = 0; i < h; i++) seg(curve, easeIO(y0, y1, (e + i) / tot), esc);
      for (let i = 0; i < l; i++) seg(ease(curve, 0, i / l), easeIO(y0, y1, (e + h + i) / tot), esc); };
    const L = parte === 1 ? N.len1 : N.len2;
    /* Ida: Orégano (casa de Aurita) → Castrelo → ponte sobre o Umia → viñas → Santo Tomé, á beira da ría (torre de San Sadurniño) → Cambados → praza de abastos.
       A volta, ao revés: desde a praza ata Orégano, pasando a ponte para entrar en Castrelo. */
    const plan = [['lourido', .1, [[0, 0], [2, 3], [-2, -1]]], ['aldea', .13, [[-3, 2], [0, 0], [3, -2]]], ['ponte', .07, [[0, 0]]], ['vinas', .17, [[3, 5], [-3, -3], [1, 0]]],
      ['costa', .23, [[-2, 0], [3, 2], [0, -3], [-3, 0]]], ['vila', .22, [[2, 1], [-3, 0], [0, -1], [3, 0]]], ['praza', .08, [[0, 0], [-1, 0]]]];
    const orde = parte === 1 ? plan : plan.slice().reverse().map(([e, f, c]) => [e, f, c.map(([cv, h]) => [-cv, -h])]);
    for (const [esc, f, cs] of orde){ const n = Math.round(L * f / cs.length); for (const [c, h] of cs) tramo(n, c, h * 12, esc); }
    LONX = segs.length * SEG;
    for (const s of segs){ s.acera = s.esc === 'vila' || s.esc === 'praza' || s.esc === 'aldea' || s.esc === 'costa'; if (s.esc === 'ponte') s.mar = 2; }
    /* obxectos á beira: sempre fóra da estrada e da acera, contando co seu ancho */
    const fora = (s, k) => (s.acera ? 1.66 : s.esc === 'ponte' ? 1.6 : 1.24) + ONDE[k] * .45;
    segs.forEach((s, i) => {
      const r = rnd(i * 3.1 + parte * 17), r2 = rnd(i * 5.7 + parte), lado = r2 < .5 ? -1 : 1;
      const pon = (k, of) => { const m = fora(s, k); s.spr.push({k, of: Math.sign(of || 1) * Math.max(Math.abs(of), m)}); };
      if (s.acera && i % 6 === 0){ for (const k of [-1, 1]) if (!(s.mar && s.mar === k && s.esc === 'costa' && i % 12)) pon('farol', k); }   // farolas na beira de fóra da acera
      if (s.esc === 'lourido'){ if (i % 9 === 0) pon(r < .45 ? 'casa' : r < .75 ? 'horreo' : 'casa2', lado * (2 + r)); if (i % 7 === 3) pon('parra', -lado * 2); if (i % 13 === 4) pon(r < .4 ? 'cruceiro' : r < .7 ? 'palleiro' : 'pineiro', -lado * 2.4); if (i % 6 === 0) pon('muro', lado * 2.2); if (i % 29 === 7) pon('vaca', -lado * 3); }
      else if (s.esc === 'aldea'){ if (i % 6 === 0) pon(r < .55 ? 'casa' : 'casa2', lado * 2.2); if (i % 6 === 3) pon(r2 < .5 ? 'casa2' : 'horreo', -lado * 2.3); if (i % 17 === 5) pon('cruceiro', lado * 1.8); }
      else if (s.esc === 'ponte'){ if (i % 9 === 0) pon('garza', lado * (2.4 + r * 3)); if (i % 23 === 4) pon('caseta', lado * 5); if (i % 15 === 0) pon('batea', -lado * (8 + r * 4)); }
      else if (s.esc === 'vinas'){ if (i % 4 === 0){ pon('parra', -1.9 - r * .4); pon('parra', 1.9 + r * .4); } if (i % 6 === 2){ pon('parra', -3); pon('parra', 3); } if (i % 23 === 0) pon(r < .5 ? 'casa2' : 'horreo', lado * 3.8); if (i % 11 === 5) pon('eucalipto', lado * 4.6); }
      else if (s.esc === 'costa'){ const ml = s.mar; if (i % 7 === 0) pon(r < .5 ? 'pineiro' : 'eucalipto', -ml * (2 + r * 1.5)); if (i % 11 === 3) pon('casa', -ml * (2.6 + r)); if (i % 19 === 0) pon(r < .6 ? 'batea' : 'barco', ml * (5 + r * 5)); }
      else if (s.esc === 'vila'){ if (i % 4 === 0) pon(r < .5 ? 'casa2' : 'casa', -2.4); if (i % 4 === 2) pon(r2 < .5 ? 'casa2' : 'casa', 2.4); if (i % 29 === 9) pon('contedor', lado * 2); }
      else if (s.esc === 'praza'){ if (i % 5 === 0) pon('casa2', -lado * 2.4); }
    });
    /* letreiros e monumentos, nos seus sitios */
    const primeiro = (esc, fr = 0) => { const a = segs.filter(s => s.esc === esc); return a[Math.min(a.length - 1, Math.floor(a.length * fr))]; };
    const marca = (s, k, of) => { if (s){ const m = fora(s, k); s.spr.push({k, of: Math.sign(of) * Math.max(Math.abs(of), m)}); } };
    if (parte === 1){ marca(segs[4], 'casaAurita', 2.4); marca(primeiro('aldea', .05), 'sinalCastrelo', 1); marca(primeiro('aldea', .5), 'igrexa', -2.5); marca(primeiro('ponte', .02), 'sinalUmia', 1);
      marca(primeiro('costa', .55), 'torre', -6); marca(primeiro('vila', .02), 'sinalCambados', 1); marca(primeiro('praza', .1), 'sinalPraza', 1); marca(segs[segs.length - 8], 'mercado', 2.6); }
    else { marca(segs[2], 'mercado', -2.6); marca(primeiro('costa', .45), 'torre', 6); marca(primeiro('ponte', .02), 'sinalUmia', 1); marca(primeiro('aldea', .05), 'sinalCastrelo', 1);
      marca(primeiro('aldea', .5), 'igrexa', 2.5); marca(primeiro('lourido', .1), 'sinalLourido', 1); marca(segs[segs.length - 10], 'casaAurita', 2.4); }
  }

  /* ================= estado ================= */
  const S = {t: 0, fin: false, parte: 1, pos: 0, x: .42, v: VCRU, aten: 100, distr: null, drift: 0, sustos: 0, shake: 0, sustoT: 0,
    reloxo: 12 * 60 + 10, famVisto: {}, aExT: 0, polT: 3, peons: [], peonT: 4, vistos: [], pts: 0, berros: 0, perdidos: 0, cousas: [], bolso: [], pend: COUSAS.slice(0, N.cousas).map(c => c.k), spawnT: 2, voltas: 0,
    lag: {on: false, k: 0, n: 0, prox: 0}, coches: [], toloT: 3, oncT: 1.5, transT: 0, pol: {gap: 115, on: false, freaT: 0, saidaT: 4.5, visto: false}, voos: [], trastes: 0, extra: [], lista: [], lanT: 0, acertos: 0, bg: 0, ruido: 0};
  construir(1);
  if (window.__debug) window.__f5 = {S, N, get segs(){ return segs; }, berrar, bolsazo, lanzar, tocar: (x, y) => tocar(x, y)};

  /* ================= falas (globos encima de cada persoa) ================= */
  const FALA = {};
  /* cada persoa fala dunha en vez: o que responde a unha acción do xogador (prio 2-3) pasa por diante;
     o resto agarda a que remate o globo anterior, e o que non importa (prio 0) pérdese se está ocupada.
     O globo dura polo menos o que leva lelo. */
  function fala(quen, txt, dur = 1.8, cls = '', prio = 1){
    let el = FALA[quen]; if (!el){ el = document.createElement('div'); el.className = 'fala5 ' + quen; falas.appendChild(el); FALA[quen] = el; el._t = 0; el._p = 0; }
    if (el._t > .4 && (el._p || 0) > prio){ if (prio >= 1) el._q = [txt, dur, cls, prio]; return; }
    if (el._t > .4 && prio <= 0) return;
    if (window.__debug) (window.__falaLog = window.__falaLog || []).push([S.t, quen, txt, el._t > 0 ? +el._t.toFixed(2) : 0, el._p, prio]);
    el.textContent = txt; el.className = 'fala5 on ' + quen + ' ' + cls; el._t = Math.max(dur, 1.1 + txt.length * .05); el._p = prio;
  }
  const libre = quen => !FALA[quen] || FALA[quen]._t <= 0;
  /* o globo de Patrucha (no medio) nunca pisa os de Moncha e Aurita: se chocan, sobe por riba deles */
  function separa5(){
    const p = FALA.patrucha; if (!p) return; p.style.transition = 'opacity .15s';
    if (!p.classList.contains('on')){ if (p._sube){ p._sube = 0; p.style.bottom = ''; } return; }
    const r = p.getBoundingClientRect(), fondo = r.bottom + (p._sube || 0); let sube = 0;
    for (const q of ['moncha', 'aurita']){ const el = FALA[q]; if (!el || !el.classList.contains('on')) continue; const o = el.getBoundingClientRect();
      if (r.left < o.right + 4 && r.right > o.left - 4 && fondo + 4 > o.top) sube = Math.max(sube, fondo - o.top + 6); }
    sube = Math.round(sube);
    if (Math.abs(sube - (p._sube || 0)) > 1){ p._sube = sube; p.style.bottom = sube ? `calc(var(--strip) + ${44 + sube}px)` : ''; }
  }
  let avisoT = 0;
  function aviso(t, cls = '', dur = 2){ const a = $h('h-aviso'); a.textContent = t; a.className = 'aviso on ' + cls; avisoT = dur; }

  /* ================= accións ================= */
  function bolsazo(){
    if (S.fin || S.transT > 0) return;
    const durmia = S.aten < 30; S.aten = 100; S.distr = null; S.zasT = .45; S.drift = 0;
    fala('aurita', durmia ? ['Moncha! Ollo á estrada!', 'Esperta, muller!', 'Que nos matas!', 'As mans no volante!'][(S.t * 3 | 0) % 4] : 'Moncha, atenta!', 1.4, 'berro', durmia ? 2 : 1);
    fala('moncha', durmia ? ['Ai! Que susto!', 'Si, si, xa vou!', 'Non durmía, eh!'][(S.t * 3 | 0) % 3] : 'Ai! Xa estaba atenta!', 1.2, '', durmia ? 2 : 0);
    if (durmia) S.pts += 10;
    botons();
  }
  /* xanela para berrar: dende que o tolo está ao lado ata que se mete diante */
  const enXanela = c => { const dz = c.z - S.pos; return dz > -4 * SEG && dz < 18 * SEG; };
  function berrar(){
    if (S.fin || S.transT > 0) return;
    if (S.lag && S.lag.on){ S.lag.on = false; S.lag.k = 0; S.lag.prox = S.t + 12 + rnd(S.t) * 6; S.pts += 40; fala('aurita', ['Vale, vale… xa a gardo!', 'Que xente máis envexosa…', 'Bueno, bueno, para dentro.'][S.lag.n % 3], 1.6, '', 2); fala('patrucha', 'Aurita, mete iso para dentro!', 1.4, '', 0); botons(); return; }
    const c = S.coches.find(c => c.tipo === 'tolo' && !c.berrado && enXanela(c));
    if (c){ c.berrado = true; c.berroT = 1.2; S.berros++; S.pts += 40 + Math.min(40, S.berros * 4); fala('aurita', BERROS[S.berros % BERROS.length], 1.5, 'berro', 3); if (S.berros % 3 === 0) fala('patrucha', 'Ben dito, Aurita!', 1.2, '', 0); }
    else { fala('aurita', ['Hoxe todo o mundo vai con présa!', 'Ai, estes mozos…', 'Onde vai esa xente?'][(S.t * 2 | 0) % 3], 1.2, '', 0); }
    botons();
  }
  function lanzar(){
    if (S.fin || S.transT > 0 || S.parte !== 2) return;
    if (S.trastes <= 0){ fala('patrucha', 'Xa non me queda nada no bolso!', 1.4); return; }
    if (S.lanT > 0) return; S.lanT = .55;
    S.trastes--; const tr = S.lista.pop() || TRASTES[(S.t * 7.3 + S.trastes * 5) % TRASTES.length | 0];
    S.voos.push({tr, t: 0}); fala('patrucha', tr.n + '? ' + RISA_P[S.trastes % RISA_P.length], 1.6, '', 2);
    botons();
  }
  const bMon = $h('b-mon'), bBer = $h('b-ber'), bLan = $h('b-lan');
  for (const [b, f] of [[bMon, bolsazo], [bBer, berrar], [bLan, () => S.parte === 2 ? lanzar() : aviso('Toca as cousas que voan polo coche para metelas no bolso de Patrucha', '', 2)]])
    b.addEventListener('pointerdown', e => { e.preventDefault(); f(); });
  /* mandos unificados: azul (Z / Intro) = Moncha!; vermello (X / Espazo) = Aurita; C = Patrucha. Tamén valen as letras e as frechas de antes */
  const kd = e => { if (e.repeat) return; const k = e.key.toLowerCase();
    if (k === 'z' || k === 'enter' || k === 'm' || k === 'arrowleft'){ e.preventDefault(); bolsazo(); }
    else if (k === 'x' || k === ' ' || k === 'b' || k === 'arrowright'){ e.preventDefault(); berrar(); }
    else if (k === 'c' || k === 'l' || k === 'arrowup'){ e.preventDefault(); if (S.parte === 2) lanzar(); } };
  addEventListener('keydown', kd);
  function botons(){
    $h('b-lan-t').textContent = S.parte === 1 ? `Bolso ${S.bolso.length}/${N.cousas} +${S.extra.length}` : S.trastes > 0 ? `Lanzar! (${S.trastes})` : 'Baleiro';
    bLan.classList.toggle('espera', S.parte === 2 && (S.trastes <= 0 || S.lanT > 0));
    $h('b-ber').querySelector('span').innerHTML = (S.lag && S.lag.on ? 'Garda iso!' : 'Berrar!') + '<i class="tecla">X</i>'; $h('b-ber').classList.toggle('urxe', !!(S.lag && S.lag.on));
  }

  /* toques no lenzo: as cousas que voan na cabina, e as caras como atallos dos botóns */
  function tocar(x, y){
    if (S.fin) return;
    const cy0 = VH - STRIP;
    if (S.parte === 1){ let mel = null, md = 24; for (const c of S.cousas){ if (c.ok) continue; const d = Math.hypot(c.x - x, c.y - y); if (d < md){ md = d; mel = c; } }
      if (mel && mel.tr){ mel.ok = true; mel.t = 0; S.pts += 10; if (S.extra.length % 3 === 0) fala('patrucha', [mel.tr.n + '! Para o bolso, por se acaso.', 'Isto tamén vén connosco!', 'Nunca se sabe cando fai falta ' + mel.tr.n.toLowerCase() + '!'][S.extra.length % 3], 1.4, '', 0); return; }
      if (mel){ mel.ok = true; mel.t = 0; S.pts += 25; fala('patrucha', ['Ai, ' + nomeCousa(mel.k) + '! Grazas!', 'Isto ao bolso!', 'Mira ti onde estaba ' + nomeCousa(mel.k) + '!'][S.bolso.length % 3], 1.4, '', 1); return; } }
    if (y > cy0){ if (x < VW * .36) return bolsazo(); if (x > VW * .64) return berrar(); if (S.parte === 2) return lanzar(); }
  }
  const nomeCousa = k => (COUSAS.find(c => c.k === k) || {}).n || k;
  cv.addEventListener('pointerdown', e => { e.preventDefault(); const r = cv.getBoundingClientRect(); tocar((e.clientX - r.left) / r.width * VW, (e.clientY - r.top) / r.height * VH); });

  /* ================= actualizar ================= */
  const segDe = z => segs[Math.floor(z / SEG) % segs.length];
  function actualizar(dt){
    S.t += dt; if (S.zasT > 0) S.zasT -= dt; if (S.aExT > 0) S.aExT -= dt; if (S.lanT > 0){ S.lanT -= dt; if (S.lanT <= 0) botons(); }
    for (const q in FALA){ const el = FALA[q]; if (el._t > 0){ el._t -= dt; if (el._t <= 0){ el.classList.remove('on'); el._p = 0; if (el._q){ const [a, b, c, d] = el._q; el._q = null; fala(q, a, b, c, d); } } } }
    if (avisoT > 0){ avisoT -= dt; if (avisoT <= 0) $h('h-aviso').className = 'aviso'; }
    if (S.transT > 0){ S.transT -= dt; if (S.transT <= 0) comezarVolta(); return; }

    /* velocidade: Moncha vai tranquila; na cuneta e despois dun susto, máis amodo */
    const fora = Math.abs(S.x) > 1.05;   // (nas aceras e na ponte non se chega: o bordo para o coche)
    const obx = S.sustoT > 0 ? VCRU * .3 : fora ? VCRU * .7 : VCRU;
    S.v += (obx - S.v) * Math.min(1, dt * (S.v > obx ? 3 : .8));
    if (S.sustoT > 0) S.sustoT -= dt;
    const sg = segDe(S.pos), pct = S.v / 12000;
    S.pos += S.v * dt; S.bg += sg.curve * pct * dt * 2;
    S.reloxo += dt / 1.55 * (S.parte === 1 ? 1 : .8);

    /* Moncha despístase pouco a pouco */
    S.aten = Math.max(0, S.aten - dt * 100 / N.decae);
    if (S.aten < 32 && !S.distr){ S.distr = ['sono', 'movil', 'mar', 'conversa'][(S.t * 13 | 0) % 4]; S.drift = ((S.t * 31 | 0) % 2 ? 1 : -1) * (.25 + rnd(S.t) * .25);
      fala('moncha', {sono: 'Uaaah… que soniño…', movil: 'A ver quen me escribe…', mar: 'Ai, que bonito está o mar!', conversa: 'E logo, Patrucha, e a túa irmá?'}[S.distr], 2);
      if (!S.avisouMoncha){ S.avisouMoncha = true; aviso('Moncha despístase! Toca «Moncha!» ou a súa cara para espabilala', 'mal', 2.4); } }
    /* dirección: atenta, Moncha corrixe e volve ao seu carril; despistada, o coche vaise co forte das curvas */
    const centrif = sg.curve * pct * pct * dt * 2 * .32;
    if (S.aten >= 32){ S.x += (.42 - S.x) * Math.min(1, dt * 1.6); }
    else { const k = 1 + (32 - S.aten) / 16; S.x -= centrif * 1.3; S.x += S.drift * k * dt; }
    if (fora){ S.shake = Math.max(S.shake, .35); S.ruido += dt; if (S.ruido > .5 && !S.avisoCuneta){ S.avisoCuneta = true; fala('patrucha', 'Ai, ai, que imos á cuneta!', 1.4); } } else { S.ruido = 0; S.avisoCuneta = false; }
    if (sg.acera || sg.esc === 'ponte'){ const lim = .95; if (Math.abs(S.x) > lim){ S.x = Math.sign(S.x) * lim; S.shake = Math.max(S.shake, .6); if (S.aten < 32) susto(sg.esc === 'ponte' ? 'Ai! O peitoril da ponte!' : 'Ai! O bordo da acera!'); } }
    else if (Math.abs(S.x) > 1.55) susto(S.x > 0 ? 'Ai, ai, ai! A cuneta!' : 'Uiii! O contrario!');
    if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 1.2);

    /* tráfico */
    S.toloT -= dt; S.oncT -= dt;
    const adiantando = S.coches.some(c => (c.tipo === 'tolo' || c.tipo === 'familia') && c.z - S.pos < 30 * SEG) || S.t - (S.ultimoSaudo || -9) < 2.5 || S.transT > 0;
    if (S.toloT <= 0 && S.pos < LONX - 50 * SEG && !adiantando){ S.toloT = N.tolo * (.75 + rnd(S.t * 3) * .5);
      /* de cando en vez quen adianta é da familia: Verónica (coche champán) ou Guillermo (furgoneta gris) */
      const fam = !S.famVisto[S.parte] && S.pos > LONX * (S.parte === 1 ? .3 : .25) ? (S.parte === 1 ? 'veronica' : 'guillermo') : !S.famVisto['x' + S.parte] && S.pos > LONX * .65 ? (S.parte === 1 ? 'guillermo' : 'veronica') : null;
      if (fam){ S.famVisto[S.famVisto[S.parte] ? 'x' + S.parte : S.parte] = 1; S.coches.push({tipo: 'familia', quen: fam, z: S.pos - 40 * SEG, x: -.42, v: VCRU * 1.3, cor: fam === 'veronica' ? '#e6d3a3' : '#9a9ea8', furg: fam === 'guillermo'}); }
      else S.coches.push({tipo: 'tolo', z: S.pos - 40 * SEG, x: -.42, v: VCRU * (1.35 + rnd(S.t * 2) * .15), cor: COR_TOLO[(S.t * 7 | 0) % COR_TOLO.length]});
      S.oncT = Math.max(S.oncT, 3);   // mentres adiantan polo carril contrario, non vén ninguén de fronte
    }
    if (S.oncT <= 0 && S.pos < LONX - 60 * SEG && !adiantando){ S.oncT = N.onc * (.6 + rnd(S.t * 5) * .8); S.coches.push({tipo: 'onc', z: S.pos + DRAW * SEG, x: -.45, v: -VCRU * (.8 + rnd(S.t * 9) * .4), cor: COR_ONC[(S.t * 11 | 0) % COR_ONC.length]}); }
    for (const c of S.coches){ c.z += c.v * dt; if (c.berroT > 0) c.berroT -= dt;
      if (c.tipo === 'tolo' || c.tipo === 'familia'){ const dz = c.z - S.pos;
        if (!c.pitou && dz > -26 * SEG){ c.pitou = true; S.piiT = 1.4; }
        if (dz > 16 * SEG) c.x += (.45 - c.x) * Math.min(1, dt * 1.5);   // xa adiantou: volve ao carril da dereita
        if (c.tipo === 'tolo' && !c.berrado && !c.perdido && dz > 18 * SEG){ c.perdido = true; S.perdidos++; fala('aurita', ['Xa se foi… e nin lle berrei!', 'Mecachis, escapouse!', 'Ese escapou!'][S.perdidos % 3], 1.3, '', 0); }
        if (c.tipo === 'familia' && !c.dito && dz > -1 * SEG){ c.dito = true; S.pts += 30;
          if (c.quen === 'veronica'){ const k = (S.t * 7 | 0) % 2; fala('aurita', k ? 'Esa non é Verónica?' : 'Debe ir tarde e vaille berrar o amo…', 2.6, '', 2); S.aEx = k ? 'susto' : 'risa'; S.aExT = 2.6; }
          else { const k = (S.t * 7 | 0) % 2; fala('aurita', k ? 'Anda sempre con présa! Pero nesta vida hai que traballar!' : 'Na terra daquel home, o que non traballa non come!', 3, '', 2); S.aEx = 'risa'; S.aExT = 3; } }
        if (Math.abs(dz) < SEG * 1.2 && S.x < .05 && Math.abs(S.x - c.x) < .4 && !c.roce){ c.roce = true; S.x = .4; susto(c.tipo === 'familia' ? 'Ai! Case nos dá!' : 'Que nos leva por diante o tolo ese!'); } }
      else if (c.tipo === 'onc'){ const dz = c.z - S.pos; if (Math.abs(dz) < SEG * 1.3 && S.x < .1 && Math.abs(S.x - c.x) < .55 && !c.roce){ c.roce = true; S.x = .35; susto('PIIIIII! Que vén un coche!'); } } }
    S.coches = S.coches.filter(c => c.z > S.pos - 60 * SEG && c.z < S.pos + (DRAW + 10) * SEG);
    if (S.piiT > 0) S.piiT -= dt;
    { const ag = S.coches.some(c => c.tipo === 'tolo' && !c.berrado && enXanela(c)); if (ag !== S.agora){ S.agora = ag; bBer.classList.toggle('agora', ag); } }

    /* a familia pasea polas aceras e saúda a Aurita (Verónica e Guillermo van conducindo) */
    S.peonT -= dt;
    if (S.peonT <= 0){ S.peonT = 5 + rnd(S.t * 3) * 4; const z = S.pos + (55 + rnd(S.t) * 25) * SEG, sz = segDe(Math.min(z, LONX - SEG));
      if (sz && sz.acera && z < LONX - 20 * SEG){ const libres = PEONS.filter(p => !S.vistos.includes(p[0])); const q = (libres.length ? libres : PEONS)[(S.t * 13 | 0) % (libres.length || PEONS.length)];
        S.vistos.push(q[0]); if (S.vistos.length > 5) S.vistos.shift(); const lado = rnd(S.t * 7) < .6 ? 1 : -1, dir = rnd(S.t * 9) < .5 ? 1 : -1;
        q.forEach((id, k) => S.peons.push({id, z: z + k * 70, of: lado * (1.3 + k * .14), dir, v: 260 + rnd(S.t + k) * 80, t0: rnd(S.t * k + 1) * 3, lider: k === 0})); } }
    for (const p of S.peons){ p.z += p.dir * p.v * dt; const dz = p.z - S.pos;
      const ocupada = !libre('aurita') || S.coches.some(c => (c.tipo === 'tolo' || c.tipo === 'familia') && c.z - S.pos > -30 * SEG && c.z - S.pos < 16 * SEG);
      if (p.lider && !p.dito && dz < 22 * SEG && dz > 3 * SEG && (!ocupada || dz < 6 * SEG)){ p.dito = true; p.globoT = 2.6; S.ultimoSaudo = S.t; p.txt = SAUDO[p.id] || 'Ola, Aurita!'; S.pts += 10; S.respT = .8; S.respA = p.id; }
      if (p.globoT > 0) p.globoT -= dt; }
    S.peons = S.peons.filter(p => p.z > S.pos - 5 * SEG && p.z < S.pos + (DRAW + 30) * SEG);
    if (S.respT > 0){ S.respT -= dt; if (S.respT <= 0){ S.respN = (S.respN || 0) + 1; const f = RESPOSTA[S.respN % RESPOSTA.length]; fala('aurita', f[0], 2.2, '', 0); S.aEx = f[1]; S.aExT = 2.2; } }

    if (S.parte === 1) cabina(dt);
    else policia(dt);

    /* chegada */
    if (S.pos >= LONX - 6 * SEG){
      if (S.parte === 1){
        if (S.bolso.length < N.cousas){ // dan outra volta buscando aparcamento ata que Patrucha ten todo
          S.pos -= 160 * SEG; S.voltas++; aviso('Patrucha aínda non ten todo no bolso! Outra volta buscando aparcamento…', 'mal', 2.4); fala('patrucha', 'Agarda, que non atopo ' + nomeCousa(S.pend[0] || S.cousas.find(c => !c.ok)?.k || 'carteira') + '!', 1.8);
          S.cousas.forEach(c => { if (!c.ok) c.t = Math.min(c.t, 1); });
        } else { chegadaPraza(); }
      } else { S.fin = 'case'; aviso('Chegastes a Orégano coas centolas!', 'ben', 2.4); fala('aurita', 'Centolas para a cea!', 2); fala('patrucha', 'E que tranquiliño foi todo!', 2); setTimeout(() => rematar(true), 1600); }
    }
    if (S.parte === 1 && S.reloxo >= 13 * 60){ aviso('Pecharon a praza! Sen centolas…', 'mal', 3); return rematar(false, 'praza'); }
    hud();
  }
  function susto(txt){
    if (S.sustoT > 0) return;
    S.sustos++; S.sustoT = 1.4; S.shake = 1; S.pts -= 60; S.x = Math.sign(S.x || 1) * Math.min(.9, Math.abs(S.x)); if (S.x < 0) S.x = .3; S.aten = Math.max(S.aten, 70); S.distr = null; S.drift = 0;
    fala('moncha', ['Ai, mi madriña!', 'Uiii, que susto!', 'Non foi culpa miña!'][S.sustos % 3], 1.5, '', 3); fala('aurita', txt, 1.5, 'berro', 3);
    if (S.parte === 2){ S.pol.gap -= 18; }
    if (S.sustos >= N.sustos){ aviso('Moncha meteu o coche na cuneta…', 'mal', 3); rematar(false, 'cuneta'); }
  }

  /* parte 1: as cousas do bolso voan pola cabina co movemento do coche */
  function cabina(dt){
    const cy0 = VH - STRIP, x0 = 14, x1 = VW - 14, y0 = cy0 + 12, y1 = VH - 14, sg = segDe(S.pos);
    S.spawnT -= dt;
    const activas = S.cousas.filter(c => !c.ok).length;
    /* ademais do que precisa para a praza, do bolso de Patrucha saen voando moitos trastes: os que se recollen gárdanse para botarllos á patrulla na volta */
    const reqAct = S.cousas.filter(c => !c.ok && !c.tr).length;
    if (S.spawnT <= 0 && activas < 3 && S.pos < LONX - 14 * SEG){
      const req = S.pend.length && reqAct < 2 && (reqAct === 0 || rnd(S.t * 11) < .5);
      S.spawnT = (req ? 1.3 : .9) + rnd(S.t * 7) * 1.1; const xx = x0 + 10 + rnd(S.t) * (x1 - x0 - 20), vx = (rnd(S.t * 3) - .5) * 60;
      if (req) S.cousas.push({k: S.pend.shift(), x: xx, y: y0 + 4, vx, vy: -40, t: N.vida, ok: false});
      else { const tr = TRASTES[(S.t * 13.7 + S.extra.length * 7) % TRASTES.length | 0]; S.cousas.push({k: tr.k, tr, x: xx, y: y0 + 4, vx: vx * 1.2, vy: -60, t: N.vida * .85, ok: false}); }
      if (S.bolso.length === 0 && !S.avisouBolso){ S.avisouBolso = true; aviso('Toca as cousas que voan pola cabina para metelas no bolso de Patrucha!', '', 2.6); } }
    for (const c of S.cousas){
      if (c.ok){ c.t += dt; const bx = BOLSO.x, by = BOLSO.y; c.x += (bx - c.x) * Math.min(1, dt * 8); c.y += (by - c.y) * Math.min(1, dt * 8); if (c.t > .35 && !c.feito){ c.feito = true; if (c.tr){ S.extra.push(c.tr); botons(); continue; } S.bolso.push(c.k); botons(); if (S.bolso.length === N.cousas){ aviso('Patrucha xa ten todo no bolso!', 'ben', 2); fala('patrucha', 'Xa está todo! Que ben!', 1.6); } } continue; }
      c.t -= dt; c.vy += 140 * dt; c.vx += -sg.curve * 14 * dt + (Math.abs(S.x) > 1.05 ? (rnd(S.t * 50) - .5) * 400 * dt : 0) + S.shake * (rnd(S.t * 30) - .5) * 300 * dt;
      c.x += c.vx * dt; c.y += c.vy * dt;
      if (c.x < x0){ c.x = x0; c.vx = Math.abs(c.vx) * .7; } if (c.x > x1){ c.x = x1; c.vx = -Math.abs(c.vx) * .7; }
      if (c.y > y1){ c.y = y1; c.vy = -Math.abs(c.vy) * .72 - 20; c.vx *= .9; } if (c.y < y0){ c.y = y0; c.vy = Math.abs(c.vy) * .5; }
      if (c.t <= 0){ c.fora = true; if (!c.tr){ S.pend.push(c.k); fala('patrucha', 'Ai! Caeu debaixo do asento ' + nomeCousa(c.k) + '!', 1.4); } }
    }
    S.cousas = S.cousas.filter(c => !c.fora && !(c.ok && c.t > .4));
  }
  function chegadaPraza(){
    S.transT = 3.6; S.coches = []; S.cousas = []; S.v = 0;
    aviso('Praza de abastos! Centolas mercadas… e unha lagosta (shhh, que está en veda)', 'ben', 3.4);
    fala('aurita', 'Que centolas máis boas!', 2.2); fala('patrucha', 'E baratiñas!', 2.2); fala('moncha', 'Ninguén se vai decatar da lagosta…', 2.2);
    S.pts += Math.max(0, Math.round(13 * 60 - S.reloxo)) * 12;
  }
  function comezarVolta(){
    S.lag.prox = S.t + 10 + Math.random() * 4; S.parte = 2; construir(2); S.pos = 0; S.v = VCRU * .4; S.x = .42; S.aten = 100; S.distr = null; S.coches = []; S.toloT = 4; S.oncT = 2; S.pol.saidaT = 4.5;
    /* o que se recolleu na ida é o que Patrucha pode botar agora (máis uns poucos que xa levaba) */
    S.lista = S.extra.slice(); for (let i = 0; i < N.bolso; i++) S.lista.unshift(TRASTES[(i * 5 + 3) % TRASTES.length]); S.trastes = S.lista.length;
    fala('patrucha', `Levo ${S.trastes} trastes no bolso, por se fan falta!`, 2.2, '', 1);
    $h('h-parte').textContent = 'Volta a Orégano'; $h('h-rl').textContent = 'Policía';
    aviso('De volta a Orégano… mira polo espello!', '', 2.6); botons();
  }
  /* parte 2: a patrulla vai detrás (elas non se enteran); Patrucha bota trastes pola ventá */
  function policia(dt){
    const P = S.pol;
    if (P.saidaT > 0){ P.saidaT -= dt; if (P.saidaT <= 0){ P.on = true; aviso('Ninoninooo! A patrulla vai detrás… e elas nin se decatan!', 'mal', 2.8); fala('policia', '¡Esa langosta está en veda!', 2.2); } return; }
    if (P.freaT > 0) P.freaT -= dt; else P.gap -= N.vpol * dt * (1 + Math.sin(S.t * .7) * .3);
    /* a patrulla vai facendo eses detrás delas: os trastes só lle dan se está do lado da ventá de Patrucha (a marca do espello) */
    P.lx = .78 * Math.sin(S.t * .95) + .26 * Math.sin(S.t * 2.3 + 1);
    { const ok = P.gap < N.alcance && Math.abs(P.lx - .5) < N.mira; if (ok !== S.apunta){ S.apunta = ok; bLan.classList.toggle('agora', ok && S.trastes > 0); } }
    /* Aurita, orgullosa, quere ensinar a lagosta pola ventá: se a saca de todo coa patrulla preto, párannas */
    const L = S.lag;
    if (!L.on && S.t >= L.prox){ L.on = true; L.k = 0; fala('aurita', ['Mirade que lagosta! Que a vexa todo Cambados!', 'Vou ensinarlla aos do coche de atrás!', 'Unha lagosta así non se ve todos os días!'][L.n++ % 3], 2.2, '', 3); aviso('Aurita está sacando a lagosta pola ventá! Toca a Aurita para que a garde', 'mal', 2.4); botons(); }
    if (L.on){ L.k += dt / ({facil: 3.6, normal: 2.8, dificil: 2.1}[api.nivel] || 2.8);
      if (L.k >= 1){ L.on = false; L.k = 0; L.prox = S.t + 13 + rnd(S.t) * 6; botons();
        if (P.gap < 75){ fala('policia', '¡Esa langosta! ¡Alto ahora mismo!', 2); aviso('A patrulla viu a lagosta pola ventá e mandounas parar!', 'mal', 3); return rematar(false, 'lagosta'); }
        P.gap -= 45; fala('policia', '¿Eso era una langosta?! ¡Acelera!', 1.8); aviso('A patrulla viu a lagosta e achégase!', 'mal', 2); } }
    S.polT -= dt; if (S.polT <= 0 && P.gap < 120 && !(FALA.policia && FALA.policia._t > 0)){ S.polT = 3.5 + rnd(S.t) * 2.5;
      fala('policia', ['¡Alto a la policía!', '¡Deténganse, señoras!', '¡Párense ahí!', '¡Documentación, por favor!', '¡Alto! ¡Esa langosta es ilegal!', '¡Arrimen el coche a la derecha!', '¡Señora, que le estamos llamando!', '¡Alto en nombre de la ley!'][(S.t * 5 | 0) % 8], 2); }
    if (P.gap < 70 && !P.avisou){ P.avisou = true; aviso('A patrulla está preto! Toca «Lanzar!» para que Patrucha bote trastes pola ventá', 'mal', 2.6); }
    for (const v of S.voos){ v.t += dt / .75;
      if (v.t >= 1 && !v.feito){ v.feito = true;
        if (P.gap < N.alcance && Math.abs(P.lx - .5) >= N.mira){ S.fallos = (S.fallos || 0) + 1; P.fallo = v.tr; P.falloT = 1; fala('policia', ['¡Ja! ¡Por los pelos!', '¡Fallaste, señora!', '¡Uy, casi!'][S.fallos % 3], 1.4); fala('patrucha', 'Ai! Esquivouno!', 1.2, '', 1); }
        else if (P.gap < N.alcance){ P.gap += N.empurre * (1 + rnd(S.t) * .4); P.freaT = 1.2; S.acertos++; S.pts += 50; P.cego = v.tr; P.cegoT = 1.2; fala('policia', POL_DI[v.tr.k] || 'Que é isto?!', 1.6);
          if (S.acertos % 3 === 1) fala('aurita', 'Que barullo fai ese coche de atrás!', 1.4); }
        else { if (!S.saudos_lonxe){ S.saudos_lonxe = 1; aviso('Moi lonxe! Bota as cousas cando a patrulla se vexa grande no espello', '', 2.2); } } } }
    S.voos = S.voos.filter(v => v.t < 1.4);
    if (P.cegoT > 0) P.cegoT -= dt; if (P.falloT > 0) P.falloT -= dt;
    if (P.gap <= 0){ aviso('A patrulla pillounas coa lagosta!', 'mal', 3); return rematar(false, 'pol'); }
  }

  function hud(){
    const p = Math.min(100, S.pos / LONX * 100), b = $h('h-prog'); b.style.width = p + '%'; b.style.background = S.parte === 1 ? '#5fb8ff' : '#3fae4a';
    if (S.parte === 1){ const m = Math.floor(S.reloxo), hh = Math.floor(m / 60), mm = m % 60; $h('h-rel').textContent = `${hh}:${String(mm).padStart(2, '0')}`; $h('h-rel').className = S.reloxo > 12 * 60 + 54 ? 'mal5' : ''; }
    else { const P = S.pol; $h('h-rel').textContent = P.on ? Math.max(0, Math.round(P.gap)) + ' m' : '—'; $h('h-rel').className = P.on && P.gap < 50 ? 'mal5' : ''; }
    $h('h-sus').textContent = '♥'.repeat(Math.max(0, N.sustos - S.sustos)) + '♡'.repeat(Math.min(N.sustos, S.sustos));
  }

  /* ================= debuxar ================= */
  function proxecta(p, camX, camY, camZ, W, H, hor){ const cx = (p.x || 0) - camX, cy = p.y - camY, cz = p.z - camZ, sc = DPROF / cz; return {X: W / 2 + sc * cx * W / 2, Y: Math.round(hor - sc * cy * H / 2), W: sc * RW * W / 2, sc}; }
  const BOLSO = {x: 120, y: 300};
  const CORPO = {};
  function corpo(id, ex, pose){ const k = id + (ex || '') + (pose || ''); if (CORPO[k]) return CORPO[k];
    const sp = NPR.sprite(id, 0, ex, 0, pose), m = NPR.medidas(id), y0 = Math.max(0, m.y0 - 2), y1 = Math.min(sp.height, m.yL + 3);
    return CORPO[k] = NPR.recorta(sp, 0, y0, sp.width, y1 - y0); }
  function pintaCabina(t, cy0){
    const CAB = VH - cy0;
    /* interior: teito, cristal de atrás, asentos beixes */
    { const tg = g.createLinearGradient(0, cy0, 0, cy0 + CAB); tg.addColorStop(0, '#e6d8bc'); tg.addColorStop(.5, '#d2c2a2'); tg.addColorStop(1, '#a8987a'); g.fillStyle = tg; g.fillRect(0, cy0, VW, CAB); } R(0, cy0, VW, 4, '#1a120e');
    for (let x = 4; x < VW; x += 9) R(x, cy0 + 4, .6, 3, 'rgba(120,100,70,.25)');   /* teito de tea picada */
    poly([[VW * .18, cy0 + 6], [VW * .82, cy0 + 6], [VW * .74, cy0 + CAB * .3], [VW * .26, cy0 + CAB * .3]], '#9ac8e8');
    /* pola xanela de atrás vese a estrada que fica atrás: árbores e postes que se afastan */
    g.save(); g.beginPath(); g.moveTo(VW * .18, cy0 + 6); g.lineTo(VW * .82, cy0 + 6); g.lineTo(VW * .74, cy0 + CAB * .3); g.lineTo(VW * .26, cy0 + CAB * .3); g.closePath(); g.clip();
    { const wy = cy0 + CAB * .19, wy1 = cy0 + CAB * .3; R(0, wy, VW, wy1 - wy, '#7ab06a'); poly([[VW * .46, wy], [VW * .54, wy], [VW * .7, wy1], [VW * .3, wy1]], '#7a7a82');
      for (let i = 0; i < 4; i++){ const ph = ((S.pos / 1800 + i / 4) % 1), sc2 = 1 - ph, k2 = i % 2 ? 1 : -1, xx = VW / 2 + k2 * (VW * .12 + sc2 * VW * .22), yy = wy + sc2 * (wy1 - wy), hh = 3 + sc2 * 12;
        g.fillStyle = '#3a7a3a'; g.beginPath(); g.arc(xx, yy - hh, hh * .45, 0, 7); g.fill(); R(xx - .5, yy - hh * .6, 1.5, hh * .6, '#6a4a2a'); }
      if (S.parte === 2 && S.pol.on){ const k3 = Math.max(0, Math.min(1, 1 - S.pol.gap / 150)), pw2 = 8 + k3 * 22, on = (t * 6 | 0) % 2; g.drawImage(policiaS(on, true), VW / 2 + (S.pol.lx || 0) * VW * .08 - pw2 / 2, wy1 - pw2 * .55 - (1 - k3) * 6, pw2, pw2 * 24 / 34); } }
    g.restore();
    R(VW * .24, cy0 + CAB * .3, VW * .52, 3, '#8a7a5a');
    const ar = Math.sin(t * .6) * 2; for (let i = 0; i < 3; i++) R(VW * .3 + ((i * 60 + S.pos / 200 * 3) % (VW * .4)), cy0 + 10 + i * 4, 10, 1.5, 'rgba(255,255,255,.5)');
    /* fiestras laterais: a paisaxe pasa ao lado (en sentidos contrarios en cada lado), e debaixo os paneis das portas */
    for (const k of [-1, 1]){ const x0 = k < 0 ? 0 : VW * .9, w = VW * .1, y0 = cy0 + 6, y1 = cy0 + CAB * .42, sg = segDe(S.pos), mar = sg.mar === k || sg.esc === 'ponte';
      g.save(); g.beginPath(); g.rect(x0, y0, w, y1 - y0); g.clip();
      R(x0, y0, w, (y1 - y0) * .5, '#a8d4f0'); R(x0, y0 + (y1 - y0) * .5, w, (y1 - y0) * .5, mar ? '#3a8ad0' : '#5aa04a');
      for (let i = 0; i < 3; i++){ const ph = ((S.pos / 900 * k + i / 3) % 1 + 1) % 1, yy = y0 + ph * (y1 - y0) * 1.3 - 10; if (!mar){ g.fillStyle = '#3a7a3a'; g.beginPath(); g.arc(x0 + w / 2 + (i % 2 ? 3 : -3), yy, 6, 0, 7); g.fill(); R(x0 + w / 2 - .5, yy, 1.5, 10, '#6a4a2a'); } else { R(x0 + 2, yy, w - 4, .8, 'rgba(255,255,255,.6)'); } }
      g.fillStyle = 'rgba(255,255,255,.15)'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + w * .6, y0); g.lineTo(x0, y0 + 20); g.fill(); g.restore();
      R(x0, y0 - 2, w, 2, '#2a1e18'); R(x0 + (k < 0 ? w - 3 : 0), y0, 3, y1 - y0, '#2a1e18');
      const dg = g.createLinearGradient(0, y1, 0, VH); dg.addColorStop(0, '#5a4636'); dg.addColorStop(1, '#3a2a20'); g.fillStyle = dg; g.fillRect(x0, y1, w, VH - y1);
      R(x0 + 3, y1 + 10, w - 6, 2, '#7a6450'); R(x0 + (k < 0 ? 4 : w - 12), y1 + 20, 8, 3, '#c8ccd4'); R(x0 + 3, y1 + 34, w - 6, 14, '#4a382a'); R(x0 + 3, y1 + 34, w - 6, 1.4, '#6a5440'); }
    R(VW * .12, cy0 + CAB * .28, VW * .76, CAB * .5, '#b8a888');                            // asento de atrás
    for (let x = VW * .14; x < VW * .86; x += 12) R(x, cy0 + CAB * .3, 1, CAB * .46, '#a89878');
    /* tea de cadros do asento (a de toda a vida) e funda de ganchillo no medio */
    for (let x = VW * .12; x < VW * .88; x += 8) R(x, cy0 + CAB * .28, 1.6, CAB * .5, 'rgba(140,60,50,.16)');
    for (let y = cy0 + CAB * .28; y < cy0 + CAB * .78; y += 8) R(VW * .12, y, VW * .76, 1.6, 'rgba(60,90,60,.14)');
    R(VW * .12, cy0 + CAB * .28, VW * .76, 2, 'rgba(255,255,255,.25)');
    /* bandexa de atrás: caixa de panos con funda de ganchillo e o can que move a cabeza */
    { const sy = cy0 + CAB * .3, bx = VW * .3, cv2 = segDe(S.pos).curve || 0;
      R(bx - 10, sy - 7, 20, 8, '#f4ecdc'); for (let x = bx - 10; x < bx + 10; x += 2) R(x, sy - 8 + (x / 2 % 2), 1.4, 1.4, '#fffaf0'); R(bx - 3, sy - 10, 6, 3, '#ffffff');
      const dx = VW * .66, nod = Math.sin(t * 7) * (1.2 + S.shake * 3) + cv2 * -2; R(dx - 5, sy - 6, 10, 6, '#c89a5a'); R(dx - 4, sy - 2, 2, 2, '#8a6a3a'); R(dx + 2, sy - 2, 2, 2, '#8a6a3a');
      g.save(); g.translate(dx, sy - 7); g.rotate(nod * .08); R(-4, -6 + nod * .3, 8, 7, '#d8aa6a'); R(-5, -6 + nod * .3, 2, 5, '#8a5a2a'); R(3, -6 + nod * .3, 2, 5, '#8a5a2a'); R(-2, -3 + nod * .3, 1, 1, '#1a120e'); R(1, -3 + nod * .3, 1, 1, '#1a120e'); R(-1, -1 + nod * .3, 2, 1.2, '#3a2418'); g.restore(); }
    for (let y = cy0 + CAB * .34; y < cy0 + CAB * .76; y += 8) R(VW * .12, y, VW * .76, 1, '#c8b898');
    /* teito: parasoles e luz de lectura */ R(VW * .12, cy0 + 4, VW * .22, 4, '#c8b898'); R(VW * .66, cy0 + 4, VW * .22, 4, '#c8b898'); R(VW * .47, cy0 + 4, VW * .06, 3, '#f8f0d8');
    /* escala enteira: cada pixel do sprite son varios pixeles reais da pantalla */
    const big = corpo('moncha'), hc = big.height, sF = Math.max(2, Math.min(Math.floor(CAB * 2 * .66 / hc), Math.floor(VW * .95 / big.width))), sP = Math.max(2, sF - 2);
    /* pestanexo: tapa os ollos (no recorte de corpo()) cunha liña de pálpebra */
    const pisca = (id, cx, yTop, sc) => { const m = NPR.medidas(id), im = corpo(id), oy = Math.min(2, m.y0), ey = 15 + oy, sk = m.t.skin; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const X = Math.round(cx * 2 - im.width * sc / 2), Y = Math.round(yTop * 2);
      for (const ox of [11, 20]){ g.fillStyle = sk; g.fillRect(X + ox * sc, Y + ey * sc, 3 * sc, 4 * sc); g.fillStyle = '#1d1410'; g.fillRect(X + ox * sc, Y + (ey + 2) * sc, 3 * sc, sc); } g.restore(); };
    const pintaPx = (img, cx, yTop, sc) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; const w = img.width * sc, h = img.height * sc; g.drawImage(img, Math.round(cx * 2 - w / 2), Math.round(yTop * 2), w, h); g.restore(); return [w / 2, h / 2]; };
    /* cinto de seguridade cruzado: do ombreiro de fóra á cadeira de dentro */
    const cinto = (cx, yTop, w, h, k) => { const x0 = cx + k * w * .36, y0 = yTop + h * .66, x1 = cx - k * w * .08, y1 = yTop + h * 1.04; g.strokeStyle = '#3a3a44'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = '#5a5a68'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 + .8, y0); g.lineTo(x1 + .8, y1); g.stroke(); R(x0 - 2 * k - 1.5, y0 - 2, 3, 3, '#c8ccd4'); };
    /* Patrucha, no medio do asento de atrás */
    const pEx = S.parte === 2 && S.lanT > 0 ? 'risa' : FALA.patrucha && FALA.patrucha._t > 0 ? 'risa' : undefined;
    if (S.parte === 2){ /* caixa de porexán coas centolas no asento, ao lado de Patrucha: algunha asoma as patas */
      const bw = 34, bh = 16, bxc = VW * .76, byc = cy0 + CAB * .28 - bh + 4;   /* enriba do respaldo, que se vexa por riba de Aurita */ R(bxc - bw / 2 - 1, byc - 1, bw + 2, bh + 2, '#8a8a92'); R(bxc - bw / 2, byc, bw, bh, '#f4f4f0'); R(bxc - bw / 2, byc, bw, 2, '#ffffff'); R(bxc - bw / 2 + 2, byc + bh - 3, bw - 4, 1, '#d8d8d0');
      for (let i = 0; i < 2; i++){ const ci = spr('centola' + ((t * 5 + i) | 0) % 2, S_['centola' + ((t * 5 + i) | 0) % 2]), ast = Math.max(0, Math.sin(t * 1.3 + i * 2.4)) * 7; g.save(); g.beginPath(); g.rect(bxc - bw / 2, byc - 20, bw, 20.5); g.clip(); g.drawImage(ci, bxc - 14 + i * 14 - 10, byc - ast - 2, 22, 22 * ci.height / ci.width); g.restore(); }
      { const li = spr('lagosta' + ((t * 3) | 0) % 2, S_['lagosta' + ((t * 3) | 0) % 2]), lw = 30, lh = lw * li.height / li.width, la = Math.max(0, Math.sin(t * .9 + 1)) * 5;   /* a lagosta asoma pola esquina, coas antenas fóra */
        g.save(); g.beginPath(); g.rect(bxc - bw / 2 - 30, byc - 24, bw + 30, 24.5); g.clip(); g.translate(bxc - bw / 2 - 2, byc + 5 - la); g.rotate(-.12); g.drawImage(li, 0, -lh, lw, lh); g.restore(); }
      R(bxc - bw / 2 - 2, byc - 1, bw + 4, 2, '#d8d8d0'); g.font = 'bold 6px sans-serif'; g.fillStyle = '#3a6ac8'; g.textAlign = 'center'; g.fillText('PEIXE', bxc, byc + 10); g.textAlign = 'left'; }
    const [, phP] = pintaPx(corpo('patrucha', pEx), VW / 2, cy0 + CAB * .2 + Math.sin(t * 3) * .5, sP);
    /* o bolso de Patrucha, no colo */
    BOLSO.x = VW / 2; BOLSO.y = cy0 + CAB * .2 + phP * .95;
    { const bx = BOLSO.x, by = BOLSO.y, w = 30, h = 20; R(bx - w / 2 - 1, by - h / 2 - 1, w + 2, h + 2, '#2a1a12'); R(bx - w / 2, by - h / 2, w, h, S.parte === 1 ? '#8a4ac8' : '#6a3aa0'); R(bx - w / 2, by - h / 2, w, 3, '#a86ae0');
      R(bx - 10, by - h / 2 - 8, 2, 8, '#2a1a12'); R(bx + 8, by - h / 2 - 8, 2, 8, '#2a1a12'); R(bx - 10, by - h / 2 - 8, 20, 2, '#2a1a12'); R(bx - 2, by - 2, 4, 3, '#f2c14e');
      /* o bolso vaise enchendo: asoman os trastes recollidos */
      const vis2 = S.parte === 1 ? S.extra : S.lista; for (let i = 0; i < Math.min(4, vis2.length); i++){ const tr = vis2[vis2.length - 1 - i]; pintaPx(icona(tr.k), bx - 10 + i * 7, by - h / 2 - 9 - (i % 2) * 3 + Math.sin(t * 3 + i) * .8, 1); }
      if (vis2.length > 4){ g.font = 'bold 7px sans-serif'; g.textAlign = 'center'; g.lineWidth = 2.5; g.strokeStyle = '#2a1a12'; g.fillStyle = '#fff'; g.strokeText('+' + vis2.length, bx + w / 2 + 4, by - h / 2); g.fillText('+' + vis2.length, bx + w / 2 + 4, by - h / 2); g.textAlign = 'left'; } }
    /* Moncha ao volante (esquerda) */
    const mEx = S.sustoT > 0 ? 'susto' : S.aten < 32 ? (S.distr === 'sono' ? 'aburrido' : S.distr === 'conversa' ? 'risa' : S.distr === 'mar' ? 'risa' : 'normal') : undefined;
    const mx = VW * .27 + (S.aten < 32 && S.distr === 'conversa' ? 4 : 0), my = cy0 + CAB * .34 + (S.aten < 32 && S.distr === 'sono' ? 3 + Math.sin(t * 2) * 1.5 : 0);
    R(mx - 22, my - 6, 44, 10, '#4a4a56'); R(mx - 20, my - 5, 40, 2, '#6a6a76');
    const [mW, mH] = pintaPx(corpo('moncha', mEx), mx, my + Math.round(Math.sin(t * 1.8) * .6), sF); cinto(mx, my, mW, mH, -1); if (!mEx && ((t + .4) % 4.1) < .13) pisca('moncha', mx, my + Math.round(Math.sin(t * 1.8) * .6), sF);
    if (S.aten < 32){ g.font = 'bold 12px sans-serif'; g.lineWidth = 3; g.strokeStyle = '#fff';
      if (S.distr === 'sono'){ for (let i = 0; i < 3; i++){ const ph = (t * .7 + i / 3) % 1; g.globalAlpha = 1 - ph; g.fillStyle = '#4a3a8a'; g.strokeText('z', mx + 22 + ph * 12, my + 6 - ph * 18); g.fillText('z', mx + 22 + ph * 12, my + 6 - ph * 18); } g.globalAlpha = 1; }
      else if (S.distr === 'movil'){ R(mx + 14, my + 22, 9, 14, '#2a2a30'); R(mx + 15, my + 23, 7, 10, (t * 3 | 0) % 2 ? '#5fd8ff' : '#7ae08a'); }
      else if (S.distr === 'mar'){ g.fillStyle = '#e0457a'; g.strokeText('♥', mx - 26, my + 4 - Math.sin(t * 3) * 3); g.fillText('♥', mx - 26, my + 4 - Math.sin(t * 3) * 3); }
      else { g.fillStyle = '#2a1a12'; g.strokeText('bla bla', mx + 8, my - 2); g.fillText('bla bla', mx + 8, my - 2); } }
    /* Aurita de copiloto (dereita), co bolso */
    const aEx = S.zasT > 0 ? 'berro' : S.aExT > 0 ? S.aEx : FALA.aurita && FALA.aurita._t > 0 && FALA.aurita.classList.contains('berro') ? 'enfado' : undefined;
    { const ay2 = cy0 + CAB * .34 + Math.round(Math.sin(t * 1.6 + 1) * .6); R(VW * .73 - 22, ay2 - 6, 44, 10, '#4a4a56'); R(VW * .73 - 20, ay2 - 5, 40, 2, '#6a6a76');
      { const [aW, aH] = pintaPx(corpo('aurita', S.lag.on ? 'risa' : aEx, S.zasT > 0 || S.lag.on ? 'bolsoArriba' : undefined), VW * .73, ay2, sF); cinto(VW * .73, ay2, aW, aH, 1); } if (!aEx && ((t + 2.2) % 3.7) < .13) pisca('aurita', VW * .73, ay2, sF);
      if (S.lag.on){ const li = spr('lagosta' + ((t * 4) | 0) % 2, S_['lagosta' + ((t * 4) | 0) % 2]), k = S.lag.k, lw = 60, lh = lw * li.height / li.width;   /* a lagosta, cada vez máis fóra da ventá */
        g.save(); g.translate(VW * .86 + k * 22, ay2 + 6 - k * 22); g.rotate(-.5 + Math.sin(t * 6) * .08); g.drawImage(li, -lw / 2, -lh / 2, lw, lh); g.restore();
        R(VW * .6, ay2 - 22, VW * .32, 5, 'rgba(0,0,0,.45)'); R(VW * .6 + 1, ay2 - 21, (VW * .32 - 2) * k, 3, k > .7 ? '#ff4a3a' : '#ffb03a'); } }
    /* salpicadeiro e volante por diante */
    const dy = VH - CAB * .2; poly([[0, dy + 8], [VW * .12, dy], [VW * .88, dy], [VW, dy + 8], [VW, VH], [0, VH]], '#2a2a32'); R(0, dy + 2, VW, 2, '#4a4a56');
    { const wx = VW * .27, wy = dy - 2, rx = VW * .15, ry = 9; g.strokeStyle = '#1a1a1e'; g.lineWidth = 6; g.beginPath(); g.ellipse(wx, wy, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
      g.strokeStyle = '#4a4a56'; g.lineWidth = 3; g.beginPath(); g.ellipse(wx, wy, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); }
    R(VW * .6, dy + 8, VW * .26, 12, '#3a3a46'); R(VW * .62, dy + 10, VW * .22, 8, '#22222a');   // porta luvas
    { const vx = VW * .44, vy = dy + 12, vr = 9, an = Math.PI * (1.15 + Math.min(1, S.v / (VCRU * 1.6)) * .7); g.fillStyle = '#14141a'; g.beginPath(); g.arc(vx, vy, vr + 2, Math.PI, 0); g.fill(); g.fillStyle = '#e8e4d8'; g.beginPath(); g.arc(vx, vy, vr, Math.PI, 0); g.fill();
      for (let i = 0; i <= 6; i++){ const a = Math.PI * (1.08 + i * .14); R(vx + Math.cos(a) * (vr - 2) - .5, vy + Math.sin(a) * (vr - 2) - .5, 1, 1, '#2a2a32'); }
      g.strokeStyle = '#e0443a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(vx, vy); g.lineTo(vx + Math.cos(an) * (vr - 1), vy + Math.sin(an) * (vr - 1)); g.stroke(); R(vx - 1, vy - 1, 2, 2, '#2a2a32');
      /* radio co dial que corre */ R(VW * .52, dy + 4, VW * .07, 6, '#14141a'); R(VW * .52 + 1 + ((t * 6 | 0) % 8), dy + 6, 2, 2, '#5af08a'); }
    /* letreiros e barra de atención de Moncha sobre o salpicadeiro */
    g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff4dc';
    g.fillText('Moncha', VW * .2, VH - 6); g.fillText('Aurita', VW * .8, VH - 6); g.fillText(S.parte === 1 ? `Bolso ${S.bolso.length}/${N.cousas} · Trastes ${S.extra.length}` : `Trastes ${S.trastes}`, VW / 2, VH - 6); g.textAlign = 'left';
    { const bw = VW * .26, bx = VW * .07, by = VH - 24; R(bx, by, bw, 7, '#1a120e'); R(bx + 1, by + 1, (bw - 2) * S.aten / 100, 5, S.aten > 50 ? '#3fae4a' : S.aten > 32 ? '#e8b32a' : '#e0443a'); }
    if (S.aten < 32 && (t * 4 | 0) % 2){ g.strokeStyle = '#e0443a'; g.lineWidth = 2; g.strokeRect(2, cy0 + 6, VW * .5 - 4, CAB - 10); }
    /* luz do sol que entra pola fiestra e corre polo interior coas curvas */
    { const lx = ((S.bg * 40 + t * 4) % (VW * 1.6) + VW * 1.6) % (VW * 1.6) - VW * .3; g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createLinearGradient(lx - 30, 0, lx + 30, 0); lg.addColorStop(0, 'rgba(255,230,170,0)'); lg.addColorStop(.5, 'rgba(255,230,170,.1)'); lg.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = lg;
      g.beginPath(); g.moveTo(lx - 20, cy0); g.lineTo(lx + 30, cy0); g.lineTo(lx + 60, VH); g.lineTo(lx + 10, VH); g.fill(); g.restore();
      const vg = g.createRadialGradient(VW / 2, cy0 + CAB * .5, CAB * .3, VW / 2, cy0 + CAB * .5, CAB * .9); vg.addColorStop(0, 'rgba(30,20,10,0)'); vg.addColorStop(1, 'rgba(30,20,10,.25)'); g.fillStyle = vg; g.fillRect(0, cy0, VW, CAB); }
    /* as cousas que voan pola cabina */
    for (const c of S.cousas){ if (!c.ok && c.t < 1.5 && (t * 8 | 0) % 2) continue; const sc = c.ok ? Math.max(1, Math.round(3 - c.t * 6)) : 3, w = 14 * sc / 2;
      if (!c.ok){ g.fillStyle = c.tr ? 'rgba(236,224,255,.85)' : 'rgba(255,244,220,.85)'; g.beginPath(); g.arc(c.x, c.y, w * .72 + 2, 0, 7); g.fill(); g.strokeStyle = c.tr ? '#8a4ac8' : '#e8b32a'; g.lineWidth = 1.5; g.stroke(); }
      pintaPx(icona(c.k), c.x, c.y - w / 2, sc); }
  }
  function debuxar(t){
    g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false;
    const RY = VH - STRIP, HOR = Math.round(RY * .42);
    const sx = S.shake > 0 ? (rnd(t * 60) - .5) * 4 * S.shake : 0, sy = S.shake > 0 ? (rnd(t * 70) - .5) * 3 * S.shake : 0;
    g.save(); g.beginPath(); g.rect(0, 0, VW, RY); g.clip(); g.translate(sx, sy);
    /* ceo, nubes e montes ao fondo */
    const sg0p = segDe(S.pos);
    const ceo = g.createLinearGradient(0, 0, 0, HOR); ceo.addColorStop(0, '#5aa8e6'); ceo.addColorStop(.75, '#c8e4f8'); ceo.addColorStop(1, '#f4ead8');   /* mediodía de decembro: o sol vai baixo e o horizonte quenta un pouco */ g.fillStyle = ceo; g.fillRect(-4, -4, VW + 8, HOR + 8);
    { const sx2 = VW * .8 - S.bg * 4 % 40, sy2 = HOR * .28, sg2 = g.createRadialGradient(sx2, sy2, 3, sx2, sy2, 34); sg2.addColorStop(0, 'rgba(255,250,210,.9)'); sg2.addColorStop(1, 'rgba(255,250,210,0)'); g.fillStyle = sg2; g.fillRect(sx2 - 40, sy2 - 40, 80, 80);
      g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(sx2, sy2, 7, 0, 7); g.fill(); }
    for (let i = 0; i < 5; i++){ const x = ((i * 97 - S.bg * 30 - t * 3) % (VW + 80) + VW + 80) % (VW + 80) - 40, y = 10 + (i * 37) % 40, sc = .8 + (i % 3) * .2;
      g.fillStyle = '#e4f0fa'; g.beginPath(); g.ellipse(x + 17 * sc, y + 5, 18 * sc, 4, 0, 0, 7); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x + 10 * sc, y + 2, 9 * sc, 5, 0, 0, 7); g.ellipse(x + 21 * sc, y, 11 * sc, 6.5, 0, 0, 7); g.ellipse(x + 30 * sc, y + 3, 7 * sc, 4, 0, 0, 7); g.fill(); }
    if (sg0p.esc === 'costa' || sg0p.esc === 'ponte' || sg0p.mar){ g.strokeStyle = '#3a4a5a'; g.lineWidth = 1; for (let i = 0; i < 3; i++){ const bx = ((t * 14 + i * 70) % (VW + 40)) - 20, by = 22 + i * 9 + Math.sin(t * 2 + i) * 3, a = (t * 6 + i) % 2 < 1 ? 2 : 0;
      g.beginPath(); g.moveTo(bx - 4, by - a); g.lineTo(bx, by); g.lineTo(bx + 4, by - a); g.stroke(); } }
    const monte = (off, cor, alt, n) => { g.fillStyle = cor; g.beginPath(); g.moveTo(-4, HOR + 2); for (let x = -4; x <= VW + 4; x += 6){ const u = (x + off) * n; g.lineTo(x, HOR - alt * (.55 + .45 * Math.sin(u * .021) * Math.sin(u * .013 + 1))); } g.lineTo(VW + 4, HOR + 2); g.fill(); };
    monte(S.bg * 30, '#b8d0d8', 32, .7); monte(S.bg * 60, '#9ac0a8', 26, 1); monte(S.bg * 110, '#6a9a6a', 14, 1.6);
    { const ha = g.createLinearGradient(0, HOR - 14, 0, HOR + 2); ha.addColorStop(0, 'rgba(230,242,250,0)'); ha.addColorStop(1, 'rgba(230,242,250,.5)'); g.fillStyle = ha; g.fillRect(0, HOR - 14, VW, 16); }
    const sg0 = segDe(S.pos); if (sg0.mar){ R(sg0.mar < 0 ? -4 : VW / 2, HOR - 2, VW / 2 + 4, 4, '#3a8ad0'); }

    /* estrada */
    const base = Math.floor(S.pos / SEG), bp = (S.pos % SEG) / SEG, camX = S.x * RW, camY = CAMH + (segs[base % segs.length].p1.y + (segs[base % segs.length].p2.y - segs[base % segs.length].p1.y) * bp), camZ = S.pos - PZ;
    let x = 0, dx = -(segs[base % segs.length].curve * bp), maxy = RY;
    const vis = [];
    for (let n = 0; n < DRAW; n++){
      const i = base + n; if (i >= segs.length) break; const s = segs[i];
      const p1 = proxecta({x: -x, y: s.p1.y, z: s.p1.z}, camX, camY, camZ, VW, RY, HOR), p2 = proxecta({x: -x - dx, y: s.p2.y, z: s.p2.z}, camX, camY, camZ, VW, RY, HOR);
      x += dx; dx += s.curve; s.clip = maxy; s.P = p1;
      if (s.p1.z - camZ <= PZ * .5 || p2.Y >= p1.Y || p2.Y >= maxy) { vis.push(s); continue; }
      s.P2 = p2; const alt = (i / 3 | 0) % 2, herba = s.esc === 'ponte' ? (alt ? '#3a8ad0' : '#3482c8') : s.esc === 'vila' || s.esc === 'praza' ? (alt ? '#b8b0a4' : '#a8a094') : alt ? '#5aa04a' : '#4e9440';
      g.fillStyle = herba; g.fillRect(0, p2.Y, VW, p1.Y - p2.Y);
      if (s.esc === 'vinas'){ for (const k of [-1, 1]) poly([[p1.X + k * p1.W * 1.45, p1.Y], [p1.X + k * p1.W * 4, p1.Y], [p2.X + k * p2.W * 4, p2.Y], [p2.X + k * p2.W * 1.45, p2.Y]], alt ? '#8a6a3a' : '#7a5a32'); }
      if (s.mar === 1 || s.mar === -1){ const k = s.mar; poly([[p1.X + k * p1.W * 1.25, p1.Y], [k < 0 ? 0 : VW, p1.Y], [k < 0 ? 0 : VW, p2.Y], [p2.X + k * p2.W * 1.25, p2.Y]], alt ? '#e8d8a8' : '#dccb98');
        poly([[p1.X + k * p1.W * 1.6, p1.Y], [k < 0 ? -4 : VW + 4, p1.Y], [k < 0 ? -4 : VW + 4, p2.Y], [p2.X + k * p2.W * 1.6, p2.Y]], alt ? '#3a8ad0' : '#3482c8'); }
      const rb1 = p1.W / 7, rb2 = p2.W / 7;
      if (s.acera){ for (const k of [-1, 1]){ poly([[p1.X + k * p1.W * 1.08, p1.Y], [p1.X + k * p1.W * 1.62, p1.Y], [p2.X + k * p2.W * 1.62, p2.Y], [p2.X + k * p2.W * 1.08, p2.Y]], alt ? '#dcd8d0' : '#cfcac0');
        poly([[p1.X + k * p1.W * 1.58, p1.Y], [p1.X + k * p1.W * 1.62, p1.Y], [p2.X + k * p2.W * 1.62, p2.Y], [p2.X + k * p2.W * 1.58, p2.Y]], '#a8a49c'); } }
      if (s.esc === 'ponte'){ for (const k of [-1, 1]) poly([[p1.X + k * p1.W * 1.06, p1.Y], [p1.X + k * p1.W * 1.3, p1.Y], [p2.X + k * p2.W * 1.3, p2.Y], [p2.X + k * p2.W * 1.06, p2.Y]], alt ? '#b8b2a8' : '#a8a298'); }
      poly([[p1.X - p1.W - rb1, p1.Y], [p1.X + p1.W + rb1, p1.Y], [p2.X + p2.W + rb2, p2.Y], [p2.X - p2.W - rb2, p2.Y]], s.acera ? (alt ? '#f0f0ec' : '#9a9a9e') : s.esc === 'ponte' ? '#c8c2b8' : alt ? '#f4f4f0' : '#c8302a');
      poly([[p1.X - p1.W, p1.Y], [p1.X + p1.W, p1.Y], [p2.X + p2.W, p2.Y], [p2.X - p2.W, p2.Y]], alt ? '#6a6a72' : '#646470');
      if (alt){ const l1 = p1.W / 40, l2 = p2.W / 40; poly([[p1.X - l1, p1.Y], [p1.X + l1, p1.Y], [p2.X + l2, p2.Y], [p2.X - l2, p2.Y]], '#f4f4f0'); }
      /* liñas continuas dos bordos e parches de asfalto */
      for (const k of [-1, 1]){ const a1 = p1.X + k * p1.W * .9, a2 = p2.X + k * p2.W * .9, l1 = p1.W / 60, l2 = p2.W / 60; poly([[a1 - l1, p1.Y], [a1 + l1, p1.Y], [a2 + l2, p2.Y], [a2 - l2, p2.Y]], 'rgba(244,244,240,.85)'); }
      if (rnd(i * 1.7) < .18){ const u = rnd(i * 2.3) * 1.2 - .6, pw = .14 + rnd(i * 3.1) * .1; poly([[p1.X + (u - pw) * p1.W, p1.Y], [p1.X + (u + pw) * p1.W, p1.Y], [p2.X + (u + pw) * p2.W, p2.Y], [p2.X + (u - pw) * p2.W, p2.Y]], 'rgba(40,40,48,.18)'); }
      if ((s.mar === 1 || s.mar === -1 || s.esc === 'ponte') && p1.Y - p2.Y > .5){ for (let q = 0; q < 2; q++){ const ph = rnd(i * 7 + q * 13), on = Math.sin(t * 4 + i + q * 2) > .55; if (!on) continue; const k = s.mar || (q ? 1 : -1), xx = p1.X + k * p1.W * (1.8 + ph * 4); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(xx, p1.Y - 1, Math.max(1, p1.W * .06), 1); } }
      maxy = p2.Y; vis.push(s);
    }
    /* calima suave cara ao horizonte */
    { const hz = g.createLinearGradient(0, HOR - 4, 0, HOR + (RY - HOR) * .22); hz.addColorStop(0, 'rgba(232,240,246,.55)'); hz.addColorStop(1, 'rgba(232,240,246,0)'); g.fillStyle = hz; g.fillRect(0, HOR - 4, VW, (RY - HOR) * .22 + 4); }
    /* obxectos e coches, de lonxe a preto */
    const debuxa = (img, X, Y, w, clip) => { if (w < .6) return; const h = w * img.height / img.width; if (Y - h > clip) return; g.save(); g.beginPath(); g.rect(-10, -10, VW + 20, clip + 10); g.clip(); g.drawImage(img, Math.round(X - w / 2), Math.round(Y - h), Math.round(w), Math.round(h)); g.restore(); };
    const globosRua = [];
    for (let n = vis.length - 1; n >= 1; n--){
      const s = vis[n]; if (!s.P) continue;
      if (s.esc === 'ponte' && s.P2 && s.P2.Y < s.P.Y){ const a = s.P, b = s.P2;   // peitoril de pedra da ponte do Umia
        for (const k of [-1, 1]){ const xa = a.X + k * a.W * 1.24, xb = b.X + k * b.W * 1.24, ha = a.W * .2, hb = b.W * .2;
          poly([[xa, a.Y], [xa, a.Y - ha], [xb, b.Y - hb], [xb, b.Y]], (s.i % 2) ? '#c8c2b8' : '#b8b2a8'); R(Math.min(xa, xb) - .5, a.Y - ha - 1, Math.abs(xb - xa) + 1, 1.5, '#e0dad0'); } }
      for (const o of s.spr){ const img = spr(o.k, S_[o.k]), w = ONDE[o.k] * s.P.W * .9; debuxa(img, s.P.X + o.of * s.P.W, s.P.Y, w, s.clip); }
      /* arcos de luces de Nadal que cruzan a rúa nas vilas */
      if ((s.esc === 'vila' || s.esc === 'praza' || s.esc === 'aldea') && s.i % 18 === 9 && s.P.W > 2){ const P1 = s.P, xa = P1.X - P1.W * 1.5, xb = P1.X + P1.W * 1.5, hh = P1.W * 1.05, yt = P1.Y - hh;
        if (yt < s.clip){ g.save(); g.beginPath(); g.rect(-10, -10, VW + 20, s.clip + 10); g.clip(); const lw = Math.max(.6, P1.W * .025);
          g.strokeStyle = '#3a3a42'; g.lineWidth = lw * 1.6; g.beginPath(); g.moveTo(xa, P1.Y); g.lineTo(xa, yt); g.moveTo(xb, P1.Y); g.lineTo(xb, yt); g.stroke();
          g.strokeStyle = '#2a6a3a'; g.lineWidth = lw; g.beginPath(); g.moveTo(xa, yt); g.quadraticCurveTo(P1.X, yt + hh * .28, xb, yt); g.stroke();
          const n = 14; for (let k = 0; k <= n; k++){ const u = k / n, lx = xa + (xb - xa) * u, ly = yt + hh * .28 * 2 * u * (1 - u) * 2 * .5 * 2, on = ((t * 3 | 0) + k + s.i) % 3; g.fillStyle = on ? ['#ff4a3a', '#ffd34d', '#5fd8ff', '#7ae08a'][k % 4] : '#556'; g.beginPath(); g.arc(lx, ly, Math.max(.7, lw * 1.4), 0, 7); g.fill(); }
          const st = Math.max(1.4, P1.W * .09), sy3 = yt + hh * .14 - st * .2; g.fillStyle = '#ffe27a'; g.beginPath(); for (let k = 0; k < 10; k++){ const a = k / 10 * 6.283 - Math.PI / 2, r = k % 2 ? st * .45 : st; g.lineTo(P1.X + Math.cos(a) * r, sy3 + Math.sin(a) * r); } g.fill();
          g.fillStyle = 'rgba(255,230,140,.25)'; g.beginPath(); g.arc(P1.X, sy3, st * 2, 0, 7); g.fill(); g.restore(); } }
      for (const p of S.peons){ if (Math.floor(p.z / SEG) !== s.i) continue; const fr = [0, 1, 0, 2][((t + p.t0) * 6 | 0) % 4], img = NPR.sprite(p.id, fr, p.globoT > 0 ? 'risa' : undefined, 0, p.globoT > 0 && p.lider ? 'saudo' : undefined) , w = s.P.W * .36 * NPR.kw(p.id), X = s.P.X + p.of * s.P.W;
        debuxa(img, X, s.P.Y, w, s.clip);
        if (p.globoT > 0 && w > 4) globosRua.push([p.txt, X, s.P.Y - w * img.height / img.width]); }
      for (const c of S.coches){ if (Math.floor(c.z / SEG) !== s.i) continue; const img = c.tipo === 'onc' ? cocheFronte(c.cor) : c.furg ? furgaTras() : cocheTras(c.cor), w = s.P.W * (c.furg ? .7 : .62), X = s.P.X + c.x * s.P.W;
        if (s.P.Y < s.clip + 2 && w > 2){ g.fillStyle = 'rgba(20,20,30,.3)'; g.beginPath(); g.ellipse(X, s.P.Y, w * .58, Math.max(.6, w * .07), 0, 0, 7); g.fill(); }
        debuxa(img, X, s.P.Y, w, s.clip);
        if (c.tipo === 'tolo' && !c.berrado && enXanela(c)){ const h = w * img.height / img.width, on = (t * 6 | 0) % 2;   // este é o momento de berrar
          g.strokeStyle = on ? '#ffd23a' : '#e0443a'; g.lineWidth = 3; g.beginPath(); g.ellipse(X, s.P.Y - h / 2, w * .75, h * .95, 0, 0, 7); g.stroke();
          g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#fff'; g.fillStyle = '#e0443a'; const ty = Math.max(16, s.P.Y - h * 1.9);
          const tx = Math.max(38, Math.min(VW - 38, X)); g.strokeText('BÉRRALLE!', tx, ty); g.fillText('BÉRRALLE!', tx, ty); g.textAlign = 'left'; }
        if (c.berrado && c.berroT > 0){ const h = w * img.height / img.width; g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#fff'; g.fillStyle = '#3fae4a'; g.strokeText('Toma!', X, s.P.Y - h * 1.6); g.fillText('Toma!', X, s.P.Y - h * 1.6); g.textAlign = 'left'; } }
    }
    /* os saúdos da xente, por riba de todo o da estrada */
    for (const [txt, X, Y] of globosRua){ g.font = 'bold 10px sans-serif'; const tw = g.measureText(txt).width, bx = Math.max(4, Math.min(VW - tw - 12, X - tw / 2 - 4)), by = Math.max(46, Y - 20);
      R(bx - 1, by - 1, tw + 10, 17, '#3a2418'); R(bx, by, tw + 8, 15, '#fff'); poly([[Math.max(bx + 4, Math.min(bx + tw, X - 3)), by + 15], [Math.max(bx + 10, Math.min(bx + tw + 6, X + 3)), by + 15], [X, Math.min(Y - 2, by + 22)]], '#fff'); g.fillStyle = '#2a1a12'; g.fillText(txt, bx + 4, by + 11); }
    g.restore();

    /* capó do coche negro de Aurita */
    g.save(); g.translate(sx * .5, sy * .5);
    const hy = RY - 30, cx = VW / 2 + (S.x - .42) * -6;
    poly([[cx - VW * .52, RY + 2], [cx - VW * .34, hy + 6], [cx - VW * .18, hy], [cx + VW * .18, hy], [cx + VW * .34, hy + 6], [cx + VW * .52, RY + 2]], '#1c1c22');
    poly([[cx - VW * .3, hy + 7], [cx - VW * .16, hy + 2], [cx + VW * .16, hy + 2], [cx + VW * .3, hy + 7], [cx + VW * .2, hy + 9], [cx - VW * .2, hy + 9]], '#3a3a46');
    poly([[cx - VW * .12, hy + 3], [cx + VW * .12, hy + 3], [cx + VW * .08, hy + 5], [cx - VW * .08, hy + 5]], '#5a5a6a');
    R(cx - 2, hy - 4, 4, 5, '#c8ccd4'); R(cx - 1, hy - 6, 2, 3, '#e8ecf4');
    /* reflexos do ceo no capó negro, que corren coa velocidade */
    g.save(); g.beginPath(); g.moveTo(cx - VW * .52, RY + 2); g.lineTo(cx - VW * .34, hy + 6); g.lineTo(cx - VW * .18, hy); g.lineTo(cx + VW * .18, hy); g.lineTo(cx + VW * .34, hy + 6); g.lineTo(cx + VW * .52, RY + 2); g.closePath(); g.clip();
    for (let i = 0; i < 3; i++){ const ph = ((S.pos / 2600 + i / 3) % 1), xx = cx - VW * .4 + ph * VW * .8; g.fillStyle = 'rgba(160,200,240,.18)'; g.beginPath(); g.moveTo(xx, hy); g.lineTo(xx + 10, hy); g.lineTo(xx + 26, RY); g.lineTo(xx + 12, RY); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(cx - VW * .18, hy, VW * .36, 1.5); g.restore();
    R(cx - VW * .45, RY - 6, VW * .9, 6, '#101014');
    /* escintila do sol no capó, que corre coas curvas */
    { const gx = cx + Math.sin(S.bg * 2 + t * .3) * VW * .15, gy = hy + 3, a = .5 + .4 * Math.sin(t * 3); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,250,220,${a * .6})`; g.fillRect(gx - 6, gy, 12, .8); g.fillRect(gx - .4, gy - 4, .8, 8.8); g.fillStyle = `rgba(255,250,220,${a * .25})`; g.beginPath(); g.arc(gx, gy, 4, 0, 7); g.fill(); g.restore(); }
    /* limpaparabrisas */ g.strokeStyle = '#0a0a0e'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - VW * .34, RY - 5); g.lineTo(cx - VW * .06, RY - 9); g.moveTo(cx + VW * .06, RY - 5); g.lineTo(cx + VW * .32, RY - 9); g.stroke();
    g.restore();

    /* espello retrovisor: o que vén por detrás */
    const mw = Math.min(118, VW * .5), mh = 32, mx = VW / 2 - mw / 2, my = 5;
    R(mx - 3, my - 3, mw + 6, mh + 6, '#1c1c22'); g.save(); g.beginPath(); g.rect(mx, my, mw, mh); g.clip();
    R(mx, my, mw, mh * .45, '#a8d4f0'); R(mx, my + mh * .45, mw, mh * .55, '#5aa04a');
    poly([[mx + mw * .42, my + mh * .45], [mx + mw * .58, my + mh * .45], [mx + mw * .95, my + mh], [mx + mw * .05, my + mh]], '#6a6a72');
    for (const c of S.coches){ if (c.tipo !== 'tolo' && c.tipo !== 'familia') continue; const dz = S.pos - c.z; if (dz < 0 || dz > 40 * SEG) continue; const k = 1 - dz / (40 * SEG), w = 8 + k * 30, im = c.furg ? furgaFronte() : cocheFronte(c.cor);
      g.drawImage(im, mx + mw * (.5 - .3 * k) - w / 2, my + mh * .45 + k * mh * .45 - w * .3, w, w * im.height / im.width); }   // veñen polo carril da esquerda
    const P = S.pol;
    if (S.parte === 2 && P.on){ const k = Math.max(0, Math.min(1, 1 - P.gap / 150)), w = 7 + k * 40, on = (t * 6 | 0) % 2;
      const lxM = P.lx || 0, px = mx + mw / 2 + lxM * mw * .2 * (.4 + .6 * k), py = my + mh * .45 + k * mh * .4;
      /* marca de onde caen os trastes: verde se a patrulla está alí e ao alcance */
      if (P.gap < N.alcance * 1.4){ const tx = mx + mw / 2 + .5 * mw * .2 * (.4 + .6 * k), ok = S.apunta, ty = py + w * .3; g.strokeStyle = ok ? '#5af08a' : 'rgba(255,214,60,.8)'; g.lineWidth = 1.2; g.setLineDash([2, 2]); g.beginPath(); g.ellipse(tx, ty, 9 + k * 6, 2.5 + k * 1.5, 0, 0, 7); g.stroke(); g.setLineDash([]); }
      g.drawImage(policiaS(on, true), px - w / 2, py - w * .32, w, w * 24 / 34);
      if (P.falloT > 0 && P.fallo){ const im = icona(P.fallo.k), q = 1 - P.falloT; g.globalAlpha = P.falloT; g.drawImage(im, px + mw * .12 + q * 10, py + q * 6, 7, 7); g.globalAlpha = 1; }
      if (P.cegoT > 0 && P.cego){ const im = icona(P.cego.k), w2 = w * .55; g.drawImage(im, px - w2 / 2, py - w * .3, w2, w2); }
      for (const v of S.voos){ const q = Math.min(1, v.t), w3 = 12 - q * 8, vx = mx + mw * (.75 - .25 * q) + q * .5 * mw * .2 * (.4 + .6 * k), vy = my + mh - q * mh * (.55 - .1 * k) - Math.sin(q * Math.PI) * 10; g.drawImage(icona(v.tr.k), vx - w3 / 2, vy - w3 / 2, w3, w3); }
      if (on && P.gap < 90){ g.fillStyle = 'rgba(58,122,255,.18)'; g.fillRect(mx, my, mw, mh); } }
    g.restore();
    R(mx - 3, my - 3, mw + 6, 2, '#3a3a46');
    { const rf = g.createLinearGradient(mx, my, mx + mw, my + mh); rf.addColorStop(0, 'rgba(255,255,255,.16)'); rf.addColorStop(.4, 'rgba(255,255,255,0)'); g.fillStyle = rf; g.fillRect(mx, my, mw, mh); }
    R(VW / 2 - 3, my + mh + 3, 6, 4, '#1c1c22');
    /* espumillón de Nadal enriba do espello */
    for (let x = mx - 4, i = 0; x < mx + mw + 4; x += 3, i++){ const y = my - 4 + Math.sin(i * .9 + t * 2) * .8; g.fillStyle = i % 2 ? '#e8303a' : '#f2c14e'; g.fillRect(x, y, 2.4, 2.4); if ((i + (t * 4 | 0)) % 7 === 0){ g.fillStyle = '#fff'; g.fillRect(x + .6, y + .6, 1, 1); } }
    /* ambientador de piñeiro colgado do espello, que abanea coas curvas */
    { const ax = VW / 2 + 1, ay = my + mh + 6, ang = Math.sin(t * 2.3) * .2 + (segDe(S.pos).curve || 0) * -.8, L2 = 16;
      const ex = ax + Math.sin(ang) * L2, ey = ay + Math.cos(ang) * L2; g.strokeStyle = '#e8e0d0'; g.lineWidth = 1; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ex, ey); g.stroke();
      g.save(); g.translate(ex, ey); g.rotate(-ang); g.fillStyle = '#2a8a3a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(6, 8); g.lineTo(3, 8); g.lineTo(7, 14); g.lineTo(-7, 14); g.lineTo(-3, 8); g.lineTo(-6, 8); g.closePath(); g.fill(); R(-1, 14, 2, 3, '#6a4a2a'); R(-2, 4, 1, 1, '#5ac06a'); R(2, 10, 1.2, 1.2, '#e8303a'); R(-4, 12, 1.2, 1.2, '#ffd34d'); g.fillStyle = '#ffe27a'; g.fillRect(-1, -2, 2, 2); g.restore(); }
    if (S.piiT > 0 && (t * 8 | 0) % 2){ g.font = 'bold 9px sans-serif'; g.fillStyle = '#e0443a'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.textAlign = 'left'; g.strokeText('◂ PIIII!', 4, 50); g.fillText('◂ PIIII!', 4, 50); }
    if (S.parte === 2 && P.on && P.gap < 60 && (t * 4 | 0) % 2){ g.fillStyle = (t * 8 | 0) % 2 ? 'rgba(58,122,255,.12)' : 'rgba(255,58,58,.12)'; g.fillRect(0, 0, VW, RY); }

    /* cabina (metade de abaixo): Patrucha detrás co bolso, Moncha ao volante e Aurita de copiloto, debuxadas a tamaño grande e sen esvaer o pixel */
    pintaCabina(t, RY);
    separa5();
    /* transición na praza */
    if (S.transT > 0){ const ap = Math.min(1, (3.6 - S.transT) * 3, S.transT * 3);
      g.globalAlpha = ap; g.fillStyle = 'rgba(29,42,58,.78)'; g.fillRect(0, 0, VW, RY);
      const im = spr('mercado', S_.mercado), w = Math.min(VW * .7, 160), mh = w * im.height / im.width, my0 = RY * .05; g.drawImage(im, VW / 2 - w / 2, my0, w, mh);
      /* o posto: mesa con xeo, letreiro e as centolas mexendo as patas */
      const tw = Math.min(VW * .9, 210), tx = VW / 2 - tw / 2, ty = my0 + mh + 6, th = 30;
      R(tx - 2, ty - 2, tw + 4, th + 16, '#3a2418'); R(tx, ty, tw, th, '#e8f4fa');
      for (let i = 0; i < 40; i++){ const xx = tx + ((i * 37) % tw), yy = ty + ((i * 13) % (th - 2)); R(xx, yy, 3, 2, i % 2 ? '#ffffff' : '#cce4f0'); }
      R(tx, ty + th, tw, 12, '#4a8ac8'); for (let x = tx + 4; x < tx + tw; x += 10) R(x, ty + th + 2, 5, 8, '#3a7ab8');
      const n = Math.max(3, Math.floor(tw / 46));
      for (let i = 0; i < n; i++){ const ci = spr('centola' + ((t * 4 + i) | 0) % 2, S_['centola' + ((t * 4 + i) | 0) % 2]), cw = 40, ch2 = cw * ci.height / ci.width;
        const cx2 = tx + (i + .5) * tw / n + Math.sin(t * 2 + i) * 1.5, cy2 = ty + th * .55 - ch2 / 2 + (i % 2) * 3;
        g.fillStyle = 'rgba(40,70,90,.25)'; g.beginPath(); g.ellipse(cx2, cy2 + ch2 * .85, cw * .4, 3, 0, 0, 7); g.fill();
        g.save(); g.translate(cx2, cy2 + ch2 / 2); g.rotate(Math.sin(t * 1.7 + i * 2) * .06 + (i % 2 ? .12 : -.1)); g.drawImage(ci, -cw / 2, -ch2 / 2, cw, ch2); g.restore(); }
      { const li = spr('lagosta' + ((t * 3) | 0) % 2, S_['lagosta' + ((t * 3) | 0) % 2]), lw = 50, lh = lw * li.height / li.width, bx2 = tx + 4, by2 = ty + th + 22;   /* a lagosta, agochada nun caldeiro baixo a mesa */
        g.save(); g.translate(bx2 + 2, by2 + 6); g.rotate(-.18 + Math.sin(t * 2) * .04); g.drawImage(li, 0, -lh, lw, lh); g.restore(); R(bx2 + 4, by2 - 2, 34, 12, '#5a6a78'); R(bx2 + 4, by2 - 2, 34, 2, '#8a9aa8'); R(bx2 + 4, by2 + 4, 34, 1, '#4a5a68');   /* a lagosta métese no caldeiro */
        R(bx2 + 42, by2 - 8, 26, 10, '#fff8e0'); R(bx2 + 42, by2 - 8, 26, 1, '#3a2418'); g.font = 'bold 6px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#c8302a'; g.fillText('shhh!', bx2 + 55, by2 - 1.5); g.textAlign = 'left'; }
      /* letreiro de prezo, que abanea */
      g.save(); g.translate(tx + tw - 30, ty - 4); g.rotate(Math.sin(t * 2) * .05); R(-26, -16, 52, 18, '#3a2418'); R(-25, -15, 50, 16, '#fff8e0'); R(-1, -22, 2, 6, '#3a2418');
      g.font = 'bold 8px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#c8302a'; g.fillText('CENTOLAS', 0, -8); g.fillStyle = '#2a1a12'; g.font = 'bold 6px sans-serif'; g.fillText('do día', 0, -1); g.restore(); g.textAlign = 'left';
      /* burbullas e gotas de auga */
      for (let i = 0; i < 6; i++){ const ph = (t * .8 + i / 6) % 1; R(tx + (i * 53) % tw, ty + th - ph * 30, 2, 2, `rgba(255,255,255,${1 - ph})`); }
      g.globalAlpha = 1; }
  }

  /* ================= encaixar, bucle e final ================= */
  const encaixar = () => {
    if (!document.body.classList.contains('xogando')){ lenzo.style.width = lenzo.style.height = ''; return; }
    const w = pant.clientWidth, h = pant.clientHeight; if (!w || !h) return;
    const nvh = Math.round(Math.max(380, Math.min(600, 240 * h / w))), nvw = Math.round(Math.max(232, Math.min(520, nvh * w / h)));
    if (nvw !== VW || nvh !== VH){ VW = nvw; VH = nvh; STRIP = Math.round(VH * .46); cv.width = VW * 2; cv.height = VH * 2; cv.style.aspectRatio = VW + '/' + VH; }
    const lw = Math.min(w, h * VW / VH); lenzo.style.width = Math.floor(lw) + 'px'; lenzo.style.height = Math.floor(lw * VH / VW) + 'px';
    falas.style.setProperty('--strip', (STRIP / VH * 100) + '%');
  };
  const roP = new ResizeObserver(encaixar); roP.observe(pant); addEventListener('resize', encaixar); encaixar();
  let pausa = false; const vis = () => { pausa = document.hidden; }; document.addEventListener('visibilitychange', vis);
  function rematar(ok, por){
    if (S.fin === true) return; S.fin = true;
    setTimeout(() => {
      limpar();
      if (!ok){ api.fin({ok: false, titulo: {praza: 'Pecharon a praza de abastos!', cuneta: 'Moncha meteu o coche na cuneta!', pol: 'A patrulla pillou a lagosta!', lagosta: 'Aurita ensinoulles a lagosta… e a patrulla mandounas parar!'}[por] || 'Ai, ai, ai…',
        detalle: por === 'lagosta' ? ['Cando Aurita saque a lagosta, tócaa para que a garde', `Trastes que acertaron: ${S.acertos}`] : por === 'pol' ? ['Patrucha tiña que botarlles máis trastes…', `Trastes que acertaron: ${S.acertos}`] : [`Sustos: ${S.sustos}`, `Cousas no bolso: ${S.bolso.length} de ${N.cousas}`]}); return; }
      const puntos = Math.round(400 + S.pts + S.trastes * 20 + Math.max(0, S.pol.gap) * 2 - S.voltas * 80);
      api.fin({ok: true, puntos: Math.max(0, puntos), titulo: 'As centolas chegaron a Orégano!', detalle: [`Berros aos tolos: ${S.berros}`, `Trastes que lle acertaron á patrulla: ${S.acertos}`, `Sustos: ${S.sustos}`]});
    }, ok ? 300 : 1100);
  }
  let run = true, raf = 0, last = 0;
  function loop(t){
    if (!run) return;
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0); last = t;
    if (!pausa && !S.fin) actualizar(dt); else if (S.fin === 'case'){ S.pos += S.v * dt * .4; }
    debuxar(t / 1000);
    raf = requestAnimationFrame(loop);
  }
  function limpar(){ run = false; cancelAnimationFrame(raf); roP.disconnect(); removeEventListener('resize', encaixar); removeEventListener('keydown', kd); document.removeEventListener('visibilitychange', vis); falas.remove(); }
  aviso('Ida á praza: vixía a Moncha, bérralle aos tolos que adiantan e axuda a Patrucha co bolso', '', 3.4);
  hud(); botons();
  raf = requestAnimationFrame(loop);
  return {stop: limpar};
};
NP.xogos[5].axuda = 'Vai en dúas partes, mirando a estrada desde o capó do coche negro de Aurita. <b>Ida desde a casa de Aurita, en Orégano, á praza de abastos de Cambados</b> (por Castrelo, a ponte do Umia, as viñas e Santo Tomé): Moncha conduce, pero despístase (durme, mira o móbil, o mar…) e o coche vaise cara á cuneta: toca <b>«Moncha!»</b> (ou a súa cara) para que Aurita a espabile. Vades polo carril da dereita e os tolos adiantan pola esquerda: primeiro vense no espello e fan <b>PIIII!</b>; cando pasan ao lado sae <b>«BÉRRALLE!»</b> enriba do coche e o botón <b>«Berrar!»</b> ponse vermello: tócao nese momento. Ás veces quen adianta é Verónica ou Guillermo… e Aurita ten algo que dicir. E as cousas que Patrucha precisa voan pola cabina: <b>tócaas</b> para metelas no bolso antes de que pechen a praza ás 13:00. Ademais, do bolso de Patrucha saen voando moitos <b>trastes</b> (cun aro morado): recolle todos os que poidas, porque son os que Patrucha poderá botarlle á patrulla na volta. <b>Volta a Orégano:</b> levan unha lagosta en veda e unha patrulla vai detrás, pero elas nin se enteran. E ollo con Aurita: de cando en vez quere ensinar a lagosta pola ventá. <b>Tócaa</b> (botón «Garda iso!») para que a garde: se a saca de todo coa patrulla preto, mándanas parar. Cando a patrulla se vexa grande no espello, toca <b>«Lanzar!»</b>: Patrucha "fai sitio no bolso" e bota pola ventá bragas, tostadoras, andadores… A patrulla vai facendo eses: os trastes caen na <b>marca do espello</b>, así que lanza cando a patrulla estea enriba dela (a marca e o botón ponse verdes); se non, esquívaos. Se acerta, a patrulla queda atrás. No ordenador: Z (Moncha, botón azul), X (Aurita, botón vermello) e C (Patrucha).';
NP.xogos[5].niveis = {facil: 'Moncha aguanta bastante, cinco cousas no bolso e a patrulla vai amodo', normal: 'Sete cousas no bolso, máis tolos na estrada e a patrulla máis rápida', dificil: 'Nove cousas, Moncha despístase axiña e a patrulla vai que voa'};
}

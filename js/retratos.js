/* Nadal Pixel — retratos pixel 24x24 da familia, estilo anime */
window.NPR = {};
{
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const esc = (c, t = .18) => mix(c, '#000000', t), cla = (c, t = .25) => mix(c, '#ffffff', t);

/* Trazos de cada familiar (segundo as fotos). fr = lonxitude do flequillo en cada columna 6..17 */
const T = {
  veronica: {skin:'#f6d2b4', hair:'#4a2c1c', ollo:'#6b4028', pelo:'longo', fr:[3,4,4,3,2,1,0,1,2,3,4,3], lentes:{c:'#2a1c18', forma:'redonda'}, labios:'#c23a44', aros:'#e5b53a', muller:true, roupa:'#6b4a3a', roupaDet:'motas', detCor:'#c9a46a', colo:'v', colar:'#e5b53a'},
  alfonso:  {skin:'#f0c4a0', hair:'#2b2320', lado:'#6e6762', ollo:'#4a3020', pelo:'degradado', fr:[1,2,1,1,0,0,0,0,1,1,2,1], cara:'redonda', roupa:'#a4b3a6', colo:'polo'},
  atenea:   {skin:'#f8d8bf', hair:'#2a1a12', ollo:'#3a2418', pelo:'bebe', fr:[2,3,3,2,3,4,3,2,3,3,2,2], cara:'bebe', roupa:'#f6f3ee', roupaDet:'encaixe', detCor:'#dcd6cb', colo:'redondo'},
  guillermo:{skin:'#ebbc98', hair:'#8f8a86', lado:'#aaa5a0', ollo:'#4a3a2c', pelo:'gris', fr:[2,3,2,2,1,1,1,2,2,2,3,2], lentes:{c:'#4a4440', forma:'rect'}, rugas:true, roupa:'#7c7f86', colo:'traxe', camisa:'#f2f2f2'},
  aurita:   {skin:'#eebf9c', hair:'#3a3533', hl:'#8a8480', ollo:'#4a3020', pelo:'rizo', fr:[2,3,2,3,2,2,2,3,2,3,2,3], aros:'#e5b53a', rugas:true, muller:true, roupa:'#5a2632', roupaDet:'motas', detCor:'#d98a9a', colo:'v'},
  sofia:    {skin:'#f7d4b8', hair:'#4a2e1c', hl:'#7a5236', ollo:'#5a3420', pelo:'melena', fr:[4,4,4,3,3,2,2,1,1,0,1,2], aparato:true, muller:true, cara:'neno', roupa:'#9a6e74', colo:'redondo', colar:'#d9d9d9'},
  iris:     {skin:'#f2c9a6', hair:'#1e1410', hl:'#4a3a34', ollo:'#3a2418', pelo:'recollido', fr:[1,2,1,0,0,0,0,0,0,1,2,1], lentes:{c:'#2a2220', forma:'rect'}, labios:'#c23a44', aros:'#e5b53a', muller:true, roupa:'#f4f1ea', roupaDet:'encaixe', detCor:'#dcd6cb', colo:'v'},
  isa:      {skin:'#f5cfb0', hair:'#5a3322', hl:'#8a5a40', ollo:'#5a3420', pelo:'longoRaia', fr:[2,3,3,2,1,0,0,1,2,3,3,2], labios:'#b8343c', muller:true, roupa:'#5a2a35', colo:'v'},
  isidro:   {skin:'#f2c6a2', hair:'#2e2018', hl:'#5a4436', ollo:'#4a3020', pelo:'revolto', fr:[2,3,1,2,3,1,2,3,1,2,3,2], lentes:{c:'#3a2c26', forma:'rect'}, barba:'#5a4a40', barbaGris:'#9a928c', brinco:'#c9c9c9', roupa:'#8f9273', colo:'redondo'},
  adrian:   {skin:'#f2c4a0', hair:'#1e1410', hl:'#4a3a34', ollo:'#3a2418', pelo:'tupe', fr:[1,2,1,0,0,0,0,0,0,1,2,1], roupa:'#1f2747', colo:'traxe', camisa:'#f4f4f4'},
  aurea:    {skin:'#f2c8a6', hair:'#c49a5e', hl:'#ecd29e', ollo:'#5a4028', pelo:'loura', fr:[3,4,4,3,2,1,2,3,2,2,3,3], lentes:{c:'#c9a0b4', forma:'redonda'}, muller:true, roupa:'#26305a', roupaDet:'raias', detCor:'#f2f2f2', colo:'v', colar:'#efe9dc'},
  leo:      {skin:'#f6d0b0', hair:'#5a3a24', hl:'#8a6040', ollo:'#4a2c1c', pelo:'rizosNeno', fr:[3,2,4,3,2,4,3,2,4,3,2,3], cara:'neno', roupa:'#f2efe8', colo:'camisa'},
};

function debuxar(g, t){
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const P = (x, y, c) => R(x, y, 1, 1, c);
  const H = t.hair, Hd = esc(H, .25), Hl = t.hl || cla(H, .3), S = t.skin, SW = mix(S, '#c25a48', .5), Sd = mix(S, SW, .28), Sdd = mix(S, SW, .55);
  const bebe = t.cara === 'bebe', neno = t.cara === 'neno' || bebe, redonda = t.cara === 'redonda' || neno;
  const LIN = '#1d1410';

  /* pelo de atrás */
  if (t.pelo === 'longo' || t.pelo === 'longoRaia'){ R(5, 4, 14, 18, Hd); R(4, 8, 16, 13, Hd); }
  if (t.pelo === 'melena'){ R(5, 4, 14, 13, Hd); R(4, 7, 16, 9, Hd); }
  if (t.pelo === 'loura'){ R(5, 3, 14, 13, Hd); R(4, 6, 16, 8, Hd); }
  if (t.pelo === 'recollido'){ R(18, 9, 2, 8, Hd); R(19, 12, 1, 7, H); P(19, 13, Hl); }

  /* roupa e ombros */
  const C = t.roupa;
  R(6, 19, 12, 1, C); R(4, 20, 16, 1, C); R(3, 21, 18, 3, C); R(2, 22, 20, 2, C);
  R(3, 21, 1, 3, esc(C, .12)); R(20, 21, 1, 3, esc(C, .12));
  if (t.roupaDet === 'motas') for (let y = 20; y < 24; y++) for (let x = 3; x < 21; x++) if ((x * 3 + y * 5) % 7 === 0) P(x, y, t.detCor);
  if (t.roupaDet === 'encaixe') for (let x = 4; x < 20; x += 2) P(x + (x % 4 ? 0 : 1), 22, t.detCor);
  if (t.roupaDet === 'raias'){ R(4, 21, 4, 1, t.detCor); R(16, 21, 4, 1, t.detCor); }
  R(10, 16, 4, 4, Sd);
  switch (t.colo){
    case 'v': R(10, 19, 4, 1, Sd); R(11, 20, 2, 1, Sd); break;
    case 'redondo': R(9, 19, 6, 1, esc(C, .15)); break;
    case 'polo': R(8, 19, 3, 2, cla(C, .2)); R(13, 19, 3, 2, cla(C, .2)); R(11, 20, 2, 2, esc(C, .1)); P(12, 21, cla(C, .4)); break;
    case 'traxe': R(10, 19, 4, 3, t.camisa); R(9, 19, 1, 3, esc(C, .2)); R(14, 19, 1, 3, esc(C, .2)); R(11, 22, 2, 2, t.camisa); break;
    case 'camisa': R(8, 19, 3, 2, '#ffffff'); R(13, 19, 3, 2, '#ffffff'); R(11, 20, 2, 4, esc(C, .06)); break;
  }
  if (t.colar){ P(9, 19, t.colar); P(14, 19, t.colar); P(10, 20, t.colar); P(13, 20, t.colar); P(11, 21, t.colar); P(12, 21, t.colar); }

  /* cara anime: ancha arriba, queixo en punta */
  R(6, 5, 12, 9, S); R(7, 4, 10, 1, S);
  if (redonda){ R(6, 14, 12, 1, S); R(7, 15, 10, 1, S); R(8, 16, 8, 1, S); R(10, 17, 4, 1, S); }
  else { R(6, 14, 12, 1, S); R(7, 15, 10, 1, S); R(8, 16, 8, 1, S); R(10, 17, 4, 1, S); P(6, 14, Sd); P(17, 14, Sd); R(7, 15, 1, 1, Sd); R(16, 15, 1, 1, Sd); R(9, 17, 1, 1, Sd); R(14, 17, 1, 1, Sd); }
  if (bebe){ R(5, 8, 1, 6, S); R(18, 8, 1, 6, S); }
  R(5, 10, 1, 3, Sd); R(18, 10, 1, 3, Sd);
  R(10, 17, 4, 1, Sd); R(11, 18, 2, 1, Sd);

  /* cellas */
  const ce = esc(H, .2);
  if (neno){ P(9, 7, ce); P(14, 7, ce); }
  else if (!t.lentes){ R(8, 8, 3, 1, ce); R(13, 8, 3, 1, ce); } else { R(8, 7, 3, 1, ce); R(13, 7, 3, 1, ce); }

  /* ollos grandes con brillo */
  const ir = t.ollo, irD = esc(ir, .35), irL = cla(ir, .35);
  for (const ox of [8, 13]){
    R(ox, 10, 3, 1, LIN);
    R(ox, 11, 3, 2, ir); P(ox + 1, 12, irL); R(ox + 1, 11, 1, 1, irD); P(ox + 2, 12, irD);
    P(ox, 11, '#ffffff');
    if (bebe || neno){ P(ox + 2, 12, '#ffffff'); R(ox, 9, 3, 1, LIN); }
  }
  if (t.muller){ P(7, 10, LIN); P(7, 9, LIN); P(16, 10, LIN); P(16, 9, LIN); }
  if (t.rugas){ R(8, 13, 3, 1, Sd); R(13, 13, 3, 1, Sd); }
  /* nariz e meixelas */
  P(12, 13, Sdd);
  const bl = mix(S, '#f0707a', .5);
  if (bebe || neno){ R(6, 14, 2, 1, bl); R(16, 14, 2, 1, bl); } else if (!t.lentes){ R(7, 13, 1, 1, bl); R(16, 13, 1, 1, bl); R(7, 14, 1, 1, bl); R(16, 14, 1, 1, bl); } else { P(7, 14, bl); P(16, 14, bl); }
  /* boca */
  if (neno){ R(11, 15, 2, 1, '#8a2a30'); P(11, 16, '#e07a80'); P(12, 16, '#e07a80'); P(10, 14, '#8a2a30'); P(13, 14, '#8a2a30'); if (t.aparato){ R(11, 15, 2, 1, '#c8d0da'); } }
  else {
    const lab = t.labios || '#9b4040';
    P(10, 14, mix(S, SW, 0.72)); R(11, 15, 2, 1, lab); P(13, 14, mix(S, SW, 0.72));
    if (t.labios) R(11, 16, 2, 1, esc(lab, .15));
  }
  if (t.rugas){ P(9, 15, Sd); P(14, 15, Sd); }

  /* barba */
  if (t.barba){
    const b = t.barba, bg = t.barbaGris;
    R(6, 12, 1, 3, b); R(17, 12, 1, 3, b); R(7, 14, 1, 2, b); R(16, 14, 1, 2, b); R(8, 15, 2, 2, b); R(14, 15, 2, 2, b);
    R(9, 16, 6, 2, b); R(10, 18, 4, 1, b); R(10, 14, 4, 1, b); P(10, 15, b); P(13, 15, b);
    R(11, 15, 2, 1, '#9b4040'); R(11, 16, 2, 1, b);
    for (const [x, y] of [[6, 13], [16, 15], [9, 17], [13, 18], [15, 16], [8, 16], [12, 17], [10, 14]]) P(x, y, bg);
  }

  /* pelo de diante */
  const fr = (y0 = 5) => t.fr.forEach((n, i) => { if (n) R(6 + i, y0, 1, n, H); if (n > 1) P(6 + i, y0 + n - 1, esc(H, .1)); });
  const brillo = (y = 3) => { R(8, y, 3, 1, Hl); R(14, y, 2, 1, Hl); P(7, y + 1, Hl); P(16, y + 1, Hl); };
  switch (t.pelo){
    case 'longo':
      R(7, 2, 10, 1, H); R(6, 3, 12, 2, H); R(5, 4, 14, 1, H); fr();
      R(5, 5, 2, 13, H); R(17, 5, 2, 13, H); R(4, 11, 1, 10, H); R(19, 11, 1, 10, H); P(6, 18, H); P(17, 18, H);
      brillo(); P(5, 12, Hl); P(18, 14, Hl); break;
    case 'longoRaia':
      R(7, 2, 10, 1, H); R(6, 3, 12, 2, H); R(5, 4, 14, 1, H); fr(); R(11, 2, 2, 3, mix(S, SW, 0.12));
      R(5, 5, 2, 14, H); R(17, 5, 2, 14, H); R(4, 10, 1, 11, H); R(19, 10, 1, 11, H);
      R(8, 3, 2, 1, Hl); R(14, 3, 2, 1, Hl); P(5, 13, Hl); P(18, 12, Hl); break;
    case 'melena':
      R(7, 1, 10, 1, H); R(5, 2, 14, 3, H); R(4, 4, 16, 1, H); fr();
      R(4, 5, 3, 11, H); R(17, 5, 3, 11, H); R(3, 14, 2, 2, H); R(19, 14, 2, 2, H);
      brillo(2); P(5, 10, Hl); P(18, 10, Hl); break;
    case 'loura':
      R(7, 1, 10, 1, H); R(5, 2, 14, 3, H); R(4, 4, 16, 1, H); fr();
      R(4, 5, 3, 9, H); R(17, 5, 3, 9, H); R(3, 12, 2, 2, H); R(19, 12, 2, 2, H);
      brillo(2); R(9, 2, 4, 1, Hl); P(5, 8, Hl); P(18, 9, Hl); break;
    case 'recollido':
      R(7, 2, 10, 1, H); R(6, 3, 12, 2, H); R(5, 4, 14, 1, H); fr();
      R(5, 5, 2, 6, H); R(17, 5, 2, 6, H); R(10, 0, 4, 2, H); P(11, 0, Hl);
      brillo(); break;
    case 'revolto':
      R(6, 1, 12, 1, H); R(4, 2, 16, 3, H); R(4, 5, 2, 7, H); R(18, 5, 2, 7, H); fr();
      for (const [x, y] of [[5, 0], [8, 0], [12, 0], [16, 0], [3, 3], [20, 3], [3, 7], [20, 7]]) R(x, y, 2, 1, H);
      brillo(2); P(4, 8, Hl); break;
    case 'degradado':
      R(7, 2, 10, 1, H); R(6, 3, 12, 2, H); fr();
      R(5, 5, 1, 6, t.lado); R(18, 5, 1, 6, t.lado); R(6, 5, 1, 4, t.lado); R(17, 5, 1, 4, t.lado);
      R(9, 2, 3, 1, Hl); P(14, 3, Hl); break;
    case 'tupe':
      R(8, 0, 7, 1, H); R(7, 1, 10, 2, H); R(6, 3, 12, 2, H); fr();
      R(5, 5, 1, 5, H); R(18, 5, 1, 5, H); R(9, 0, 3, 1, Hl); R(13, 1, 2, 1, Hl); break;
    case 'gris':
      R(7, 1, 10, 1, H); R(5, 2, 14, 3, H); fr();
      R(5, 5, 1, 7, t.lado); R(18, 5, 1, 7, t.lado); R(4, 4, 1, 5, t.lado); R(19, 4, 1, 5, t.lado);
      brillo(2); break;
    case 'rizo':
      R(6, 1, 12, 4, H); R(4, 2, 16, 3, H); fr(); R(4, 5, 2, 8, H); R(18, 5, 2, 8, H);
      for (const [x, y] of [[5, 0], [8, 0], [11, 0], [14, 0], [17, 0], [3, 3], [19, 3], [3, 7], [19, 7], [3, 11], [19, 11]]) R(x, y, 2, 1, H);
      for (const [x, y] of [[6, 2], [9, 1], [12, 2], [15, 1], [17, 3], [5, 6], [18, 6], [8, 4], [13, 4], [4, 10], [19, 10]]) P(x, y, t.hl); break;
    case 'rizosNeno':
      R(6, 1, 12, 4, H); R(4, 3, 16, 2, H); fr(); R(4, 5, 2, 5, H); R(18, 5, 2, 5, H);
      for (const [x, y] of [[5, 1], [8, 0], [11, 0], [14, 0], [17, 1], [3, 4], [19, 4]]) R(x, y, 2, 1, H);
      for (const [x, y] of [[7, 2], [10, 1], [13, 2], [16, 3], [8, 4], [12, 4], [5, 7], [18, 6]]) P(x, y, t.hl); break;
    case 'bebe':
      R(7, 2, 10, 1, H); R(6, 3, 12, 2, H); R(5, 4, 14, 1, H); fr(); R(5, 5, 1, 4, H); R(18, 5, 1, 4, H);
      P(12, 1, H); P(13, 0, H); brillo(); break;
  }

  /* lentes: aro superior marcado, inferior suave, para non tapar os ollos */
  if (t.lentes){
    const c = t.lentes.c, c2 = mix(c, S, .55);
    if (t.lentes.forma === 'rect'){
      R(7, 9, 4, 1, c); R(13, 9, 4, 1, c); R(7, 10, 1, 3, c2); R(16, 10, 1, 3, c2);
      R(11, 10, 2, 1, c); R(7, 13, 4, 1, c2); R(13, 13, 4, 1, c2); P(11, 11, c2); P(12, 11, c2);
      P(6, 10, c); P(17, 10, c);
    } else {
      R(8, 9, 3, 1, c); R(13, 9, 3, 1, c); P(7, 10, c); P(16, 10, c); R(7, 11, 1, 2, c2); R(16, 11, 1, 2, c2);
      R(11, 10, 2, 1, c); R(8, 13, 3, 1, c2); R(13, 13, 3, 1, c2); P(11, 11, c2); P(12, 11, c2);
      P(6, 10, c); P(17, 10, c);
    }
  }
  /* pendentes */
  if (t.aros){ P(5, 13, t.aros); P(4, 14, t.aros); P(5, 15, t.aros); P(18, 13, t.aros); P(19, 14, t.aros); P(18, 15, t.aros); }
  if (t.brinco){ for (const x of [5, 18]){ P(x, 13, t.brinco); P(x, 14, t.brinco); } }   // dous brincos
}
NPR.T = T;
NPR.TAM = 24;
NPR.debuxar = (g, id) => debuxar(g, T[id]);
}

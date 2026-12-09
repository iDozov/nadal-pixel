/* Nadal Pixel — animacións curtas das personaxes para o calendario (saúdo, chiscar e unha propia de cada quen) */
window.NPA = {};
{
const W = 34, H = 50, cache = {};
const esc = (c, k) => NPR.esc(c, k), cla = (c, k) => NPR.cla(c, k);

/* un fotograma: sprite base (con pose e expresión), transformado, e por riba unha capa de extras con contorno propio */
function fot(id, o = {}){
  const base = NPR.sprite(id, o.paso || 0, o.expr, o.fr || 0, o.pose);
  const c = NPR.hdCanvas(W, H);
  const g = c.getContext('2d');
  const sx = o.sx == null ? 1 : o.sx, flip = o.flip ? -1 : 1;
  g.save(); g.translate(17 + (o.dx || 0), o.dy || 0); g.scale(sx * flip, 1); g.drawImage(base, -17, 0, W, H); g.restore();
  if (o.extra){
    const e = document.createElement('canvas'); e.width = W; e.height = H;
    const ge = e.getContext('2d');
    const R = (x, y, w, h, col) => { ge.fillStyle = col; ge.fillRect(Math.round(x) + 1 + (o.dx || 0), Math.round(y) + 1 + (o.dy || 0), w, h); };
    const L = (x0, y0, x1, y1, w, col) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) R(x0 + (x1 - x0) * i / n - (w >> 1), y0 + (y1 - y0) * i / n - (w >> 1), w, w, col); };
    o.extra(R, L, NPR.medidas(id));
    g.save(); g.translate(17, 0); g.scale(sx * flip, 1); g.drawImage(o.semContorno ? e : NPR.contorno(e), -17, 0, W, H); g.restore();
  }
  return c;
}
/* brazo dende o ombro ata a man pasando polo cóbado; manga longa ou curta segundo a roupa */
function brazo(L, R, m, pts, man = true){
  const t = m.t, C = t.top, S = t.skin, longa = t.manga !== 'curta' || t.kimono;
  for (let i = 0; i < pts.length - 1; i++){ const [a, b] = [pts[i], pts[i + 1]]; L(a[0], a[1], b[0], b[1], t.kimono ? 4 : 3, i === 0 || longa ? C : S); }
  if (man){ const [x, y] = pts[pts.length - 1]; R(x - 1, y - 1, 3, 3, S); }
}
const ombroD = m => [25, m.yT + 2], ombroE = m => [7, m.yT + 2];

/* ---- animacións xerais ---- */
function saudo(id){
  const fr = [];
  for (let k = 0; k < 6; k++) fr.push({c: fot(id, {pose: 'sinD', extra: (R, L, m) => {
    const d = k % 2, [ox, oy] = ombroD(m);
    brazo(L, R, m, [[ox, oy], [ox + 4, oy + 3], [ox + 4 + d, oy - 3]], false);
    R(ox + 3 + d, oy - 6, 3, 3, m.t.skin); R(ox + 3 + d, oy - 7, 1, 1, m.t.skin); R(ox + 5 + d, oy - 7, 1, 1, m.t.skin);   // man pequena aberta
  }}), ms: 200});
  return fr;
}
function chisca(id){ return [{c: fot(id), ms: 250}, {c: fot(id, {expr: 'chisca'}), ms: 650}, {c: fot(id), ms: 250}]; }

/* ---- animacións propias ---- */
const encolle = id => [0, 1, 1, 0].map((u, k) => ({c: fot(id, {pose: 'sinD sinE', extra: (R, L, m) => {
    const d = u ? 2 : 0;
    brazo(L, R, m, [ombroE(m), [6, m.yT + 6], [1, m.yT + 4 - d]], false); brazo(L, R, m, [ombroD(m), [26, m.yT + 6], [31, m.yT + 4 - d]], false);
    R(-1, m.yT + 2 - d, 3, 2, m.t.skin); R(30, m.yT + 2 - d, 3, 2, m.t.skin);                       // palmas para arriba
    if (u){ R(26, m.y0 + 1, 3, 1, '#ffffff'); R(28, m.y0 + 2, 1, 2, '#ffffff'); R(27, m.y0 + 4, 1, 1, '#ffffff'); R(27, m.y0 + 6, 1, 1, '#ffffff'); }   // ?
  }}), ms: k === 1 || k === 2 ? 420 : 220}));
const PROPIAS = {
  veronica: () => [0, 1, 2, 3, 0, 1].map(k => ({c: fot('veronica', {pose: 'sinE', expr: 'nervioso', fr: k, extra: (R, L, m) => {
    const [ox, oy] = ombroE(m);
    brazo(L, R, m, [[ox, oy], [ox + 1, oy + 6], [ox + 8, oy + 4]]);
    R(ox + 5, oy + 3, 3, 3, '#f2c14e'); R(ox + 6, oy + 4, 1, 1, '#ffffff');                  // reloxo no pulso
    if (k % 2){ R(29, m.y0 + 6, 3, 1, '#ffffff'); R(30, m.y0 + 3, 1, 2, '#ffffff'); }          // tic, tac
  }}), ms: 260})),
  alfonso: () => encolle('alfonso'),
  atenea: () => [0, 2, 0, 2, 0].map(u => ({c: fot('atenea', {pose: 'sinD sinE', extra: (R, L, m) => {
    const y = m.yT - 3 - u, b = '#b07840', bc = '#d8a870';
    R(12, y, 3, 3, b); R(19, y, 3, 3, b); R(13, y + 1, 8, 7, b); R(15, y + 4, 4, 3, bc); R(15, y + 3, 1, 1, '#2a1a12'); R(18, y + 3, 1, 1, '#2a1a12'); R(16, y + 5, 2, 1, '#5a3020');   // cabeza do osiño
    R(12, y + 8, 10, 7, b); R(14, y + 9, 6, 5, bc); R(17, y + 8, 2, 2, '#e8303a');                // corpo e lazo
    brazo(L, R, m, [ombroE(m), [9, m.yT + 6], [12, y + 10]]); brazo(L, R, m, [ombroD(m), [24, m.yT + 6], [21, y + 10]]);
  }}), ms: 300})),
  guillermo: () => {
    const saco = (R, x, y) => { R(x, y + 2, 7, 7, '#e8f4ff'); R(x + 1, y + 3, 2, 5, '#ffffff'); R(x, y + 5, 7, 2, '#5fb8ff'); R(x + 2, y, 3, 2, '#c8dcf0'); };
    const f = (k) => fot('guillermo', {pose: k < 4 ? 'sinD' : undefined, expr: k === 2 ? 'berro' : undefined, fr: 1, extra: (R, L, m) => {
      const [ox, oy] = ombroD(m);
      if (k === 0){ brazo(L, R, m, [[ox, oy], [ox + 2, oy + 9]]); saco(R, ox - 1, oy + 9); }
      if (k === 1){ brazo(L, R, m, [[ox, oy], [ox + 3, oy - 5], [ox + 2, oy - 12]]); saco(R, ox - 2, oy - 20); }
      if (k === 2){ brazo(L, R, m, [[ox, oy], [ox + 4, oy - 6], [ox + 6, oy - 11]]); saco(R, 26, m.y0 - 1); R(22, m.y0 + 2, 3, 1, '#ffffff'); R(23, m.y0 + 5, 2, 1, '#ffffff'); }
      if (k === 3){ brazo(L, R, m, [[ox, oy], [ox + 4, oy - 6], [ox + 6, oy - 11]]); R(28, m.y0 - 1, 2, 1, '#ffffff'); R(30, m.y0 + 1, 2, 1, '#ffffff'); }
    }});
    return [{c: f(0), ms: 380}, {c: f(1), ms: 380}, {c: f(2), ms: 260}, {c: f(3), ms: 420}, {c: fot('guillermo'), ms: 200}];
  },
  aurita: () => {
    const papel = (R, y, h) => { R(0, y, 9, h, '#ffffff'); if (h > 4){ R(1, y + 1, 3, 3, '#c8a080'); R(5, y + 1, 3, 1, '#9aa0ac'); R(5, y + 3, 3, 1, '#9aa0ac'); R(0, y, 9, 1, '#d8dce8'); } };
    return [
      {c: fot('aurita', {pose: 'bolsoArriba'}), ms: 420},
      {c: fot('aurita', {pose: 'bolsoArriba', extra: (R, L, m) => papel(R, m.yT - 8, 3)}), ms: 320},
      {c: fot('aurita', {pose: 'bolsoArriba', extra: (R, L, m) => papel(R, m.yT - 14, 7)}), ms: 420},
      {c: fot('aurita', {pose: 'bolsoArriba', expr: 'chisca', extra: (R, L, m) => papel(R, m.yT - 15, 7)}), ms: 650},
      {c: fot('aurita'), ms: 200},
    ];
  },
  sofia: () => {
    const garda = (R, L, m) => { brazo(L, R, m, [ombroE(m), [8, m.yT + 6], [13, m.yT + 3]]); brazo(L, R, m, [ombroD(m), [24, m.yT + 6], [20, m.yT + 2]]); };
    const patada = (R, L, m) => { garda(R, L, m); L(20, m.yL + 1, 29, m.yL - 7, 5, m.t.baixo); R(28, m.yL - 12, 5, 4, m.t.zap); };
    return [
      {c: fot('sofia', {pose: 'sinD sinE', extra: garda}), ms: 300},
      {c: fot('sofia', {pose: 'sinD sinE sinPD', expr: 'berro', extra: patada}), ms: 360},
      {c: fot('sofia', {pose: 'sinD sinE', extra: garda}), ms: 260},
      {c: fot('sofia', {pose: 'sinD sinE sinPD', expr: 'berro', fr: 1, extra: patada}), ms: 360},
      {c: fot('sofia', {pose: 'sinD sinE', extra: garda}), ms: 300},
    ];
  },
  iris: () => [0, 1, 2, 3, 4].map(k => ({c: fot('iris', {pose: 'sinD', extra: (R, L, m) => {
    const [ox, oy] = ombroD(m);
    R(17, oy - 2, 5, 7, '#2a2a30'); R(18, oy - 1, 3, 2, '#e84aa8'); R(18, oy + 1, 3, 2, '#f2a040'); R(19, oy + 3, 1, 1, '#ffffff');   // instagram
    brazo(L, R, m, [[ox, oy], [ox, oy + 6], [ox - 5, oy + 3]]);
    const cor = (x, y) => { R(x, y, 1, 1, '#e8303a'); R(x + 2, y, 1, 1, '#e8303a'); R(x, y + 1, 3, 1, '#e8303a'); R(x + 1, y + 2, 1, 1, '#e8303a'); };
    if (k > 0) cor(27, m.y0 + 12 - k * 3); if (k > 2) cor(29, m.y0 + 14 - (k - 2) * 3);
  }}), ms: 300})),
  isa: () => {
    /* Isa disfrázase de ninja de branco (cun fume de «puf!») e volve á súa roupa */
    const B = '#f6f8ff', B2 = '#d6def6', B3 = '#c4cdea', OU = '#f2c14e', VE = '#e8303a';
    const ninja = (R, L, m, pose) => {
      const y0 = m.y0, yT = m.yT, yL = m.yL, yZ = m.yZ, mb = Object.assign({}, m, {t: Object.assign({}, m.t, {top: B, manga: 'longa'})});
      /* pernas e pés */
      R(9, yL, 6, yZ - yL - 1, B); R(17, yL, 6, yZ - yL - 1, B); R(14, yL, 1, yZ - yL - 2, B3); R(10, yL + 1, 1, yZ - yL - 3, '#ffffff');
      R(8, yZ - 2, 7, 3, B2); R(17, yZ - 2, 7, 3, B2);
      for (const x of [9, 17]) for (const dy of [5, 3]) R(x, yZ - dy, 6, 1, B3);
      /* casaca cruzada axustada ao corpo */
      R(9, yT, 14, yL - yT + 1, B); R(10, yT + 1, 2, yL - yT - 2, '#ffffff'); R(21, yT + 1, 2, yL - yT - 1, B2);
      L(10, yT, 16, yT + 8, 1, OU); L(22, yT, 16, yT + 8, 1, OU); R(15, yT, 2, 2, '#2a4a9a');
      R(11, yT + 4, 1, 3, OU); R(10, yT + 5, 3, 1, OU); R(11, yT + 5, 1, 1, '#fff6c0');
      R(9, yL - 4, 14, 1, OU); R(9, yL - 3, 14, 2, '#1a1a22'); R(9, yL - 1, 14, 1, OU); R(15, yL - 4, 3, 4, '#2a2a32');
      R(14, yL, 2, 4, VE); R(17, yL, 2, 3, '#c8202a'); R(14, yL + 4, 2, 1, OU);
      /* capucha axustada á cabeza e máscara: só se ven os ollos */
      R(8, y0 + 3, 16, 10, B); R(7, y0 + 5, 18, 8, B); R(6, y0 + 8, 20, 5, B); R(10, y0 + 2, 12, 1, B);         // capucha (parte de arriba)
      R(5, y0 + 13, 4, 6, B); R(23, y0 + 13, 4, 6, B); R(5, y0 + 13, 1, 6, B2); R(26, y0 + 13, 1, 6, B2);       // lados, tapan as orellas
      R(6, y0 + 19, 20, 3, B); R(7, y0 + 22, 18, 1, B); R(8, y0 + 23, 16, 1, B2); R(6, y0 + 8, 1, 11, B2); R(25, y0 + 8, 1, 11, B2);   // máscara
      R(13, y0 + 23, 6, 2, B2);                                                            // pescozo envolto, sen capa
      R(11, y0 + 3, 4, 2, '#ffffff');
      R(8, y0 + 12, 16, 1, OU); R(8, y0 + 18, 16, 1, OU);                                   // ribete da fenda dos ollos
      R(9, y0 + 20, 1, 2, B3); R(22, y0 + 20, 1, 2, B3); R(15, y0 + 19, 2, 1, B3);           // pregues da máscara
      R(6, y0 + 6, 20, 2, VE); R(6, y0 + 6, 20, 1, '#ff5a5a'); R(15, y0 + 6, 2, 2, '#4ac0ff'); R(15, y0 + 6, 1, 1, '#e8fbff');
      R(26, y0 + 6, 2, 3, '#c8202a'); R(28, y0 + 8, 3, 2, VE); R(30, y0 + 10, 2, 3, VE); R(28, y0 + 4, 3, 2, VE);
      /* brazos */
      if (pose === 0){ brazo(L, R, mb, [ombroE(m), [8, yT + 7], [14, yT + 4]]); brazo(L, R, mb, [ombroD(m), [24, yT + 7], [18, yT + 4]]); R(15, yT + 1, 2, 3, m.t.skin); R(12, yT + 4, 1, 3, OU); R(19, yT + 4, 1, 3, OU); }
      else { brazo(L, R, mb, [ombroE(m), [4, yT + 5], [2, yT + 1]]); brazo(L, R, mb, [ombroD(m), [27, yT - 2], [27, y0 + 10]]); R(26, y0 + 4, 2, 5, m.t.skin); R(1, yT + 2, 3, 1, OU); R(26, y0 + 11, 3, 1, OU); }
    };
    const NIN = () => { if (!NPR.T.isaNinxa) NPR.T.isaNinxa = Object.assign({}, NPR.T.isa, {pelo: 'bebe', hair: '#e8ecf8', top: B, baixo: B, zap: B2, colo: 'barco', labios: null}); return 'isaNinxa'; };
    const brillo = c => { const q = c.getContext('2d'); for (const [x, y, col] of [[3, 8, OU], [30, 22, '#9ae8ff'], [5, 30, '#ffffff'], [29, 4, '#fff6c0']]){ q.fillStyle = col; q.fillRect(x, y - 1, 1, 3); q.fillRect(x - 1, y, 3, 1); } return c; };
    const fume = (R, m, k) => { for (let i = 0; i < 14; i++){ const a = i / 14 * 6.28 + k, r = 9 + (i % 3) * 3 + k * 2; const x = 16 + Math.cos(a) * r, y = m.yT + Math.sin(a) * r * 1.3; R(x - 2, y - 2, 5, 5, i % 3 ? '#e8e8f0' : '#c8c8d8'); } };
    return [
      {c: fot('isa', {expr: 'chisca'}), ms: 380},
      {c: fot('isa', {extra: (R, L, m) => fume(R, m, 0), semContorno: true}), ms: 130},
      {c: fot(NIN(), {pose: 'sinD sinE', extra: (R, L, m) => { ninja(R, L, m, 0); fume(R, m, 1); }}), ms: 130},
      {c: fot(NIN(), {pose: 'sinD sinE', extra: (R, L, m) => ninja(R, L, m, 0)}), ms: 520},
      {c: fot(NIN(), {pose: 'sinD sinE', paso: 1, extra: (R, L, m) => ninja(R, L, m, 1)}), ms: 560},
      {c: brillo(fot(NIN(), {pose: 'sinD sinE', paso: 1, extra: (R, L, m) => ninja(R, L, m, 1)})), ms: 260},
      {c: fot(NIN(), {pose: 'sinD sinE', extra: (R, L, m) => ninja(R, L, m, 0)}), ms: 380},
      {c: fot('isa', {extra: (R, L, m) => fume(R, m, 1), semContorno: true}), ms: 140},
      {c: fot('isa', {expr: 'chisca'}), ms: 420},
    ];
  },
  isidro: () => [0, 1, 0, 1, 0, 1].map(k => ({c: fot('isidro', {pose: 'sinD sinE', dx: k ? 1 : -1, extra: (R, L, m) => {
    const [dx0, dy0] = ombroD(m), [ex0, ey0] = ombroE(m);
    const up = (o, s) => [[o[0], o[1]], [o[0] + 4 * s, o[1]], [o[0] + 4 * s, o[1] - 6]], dn = (o, s) => [[o[0], o[1]], [o[0] + 4 * s, o[1]], [o[0] + 4 * s, o[1] + 6]];
    brazo(L, R, m, k ? up([dx0, dy0], 1) : dn([dx0, dy0], 1), false); brazo(L, R, m, k ? dn([ex0, ey0], -1) : up([ex0, ey0], -1), false);
    const pD = k ? [dx0 + 2, dy0 - 8] : [dx0 + 4, dy0 + 6], pE = k ? [ex0 - 6, ey0 + 6] : [ex0 - 6, ey0 - 8];
    R(pD[0], pD[1], 4, 2, m.t.skin); R(pE[0], pE[1], 4, 2, m.t.skin);                              // mans planas, estilo exipcio
  }}), ms: 260})),
  adrian: () => [0, 1, 2, 3, 0, 1].map(k => ({c: fot('adrian', {pose: 'sinD', expr: k > 1 ? 'chisca' : undefined, extra: (R, L, m) => {
    const [ox, oy] = ombroD(m);
    brazo(L, R, m, [[ox, oy], [ox + 4, oy - 2], [ox + 2, m.y0 + 15]], false);
    R(ox, m.y0 + 14, 3, 3, m.t.skin); R(ox, m.y0 + 12, 1, 2, m.t.skin);                            // dedo na tempa
    const a = k * Math.PI / 2, cx = 30, cy = m.y0 + 7;
    for (let i = 0; i < 3; i++){ const b = a + i * 2.1; R(cx + Math.cos(b) * 2.5, cy + Math.sin(b) * 2.5, 1, 1, i ? '#ffd34d' : '#ffffff'); }
  }}), ms: 220})),
  aurea: () => [[1, -1], [0, 0], [2, 1], [0, 0], [1, -1], [2, 1]].map(([p, dx], k) => ({c: fot('aurea', {paso: p, dx, extra: (R, L, m) => {
    const nota = (x, y, c) => { R(x, y, 1, 5, c); R(x - 2, y + 4, 2, 2, c); R(x + 1, y, 2, 1, c); };
    nota(k % 2 ? 28 : 3, m.y0 + 4 - (k % 3), '#ffd34d'); if (k > 2) nota(k % 2 ? 4 : 29, m.y0 + 8, '#ffffff');
  }}), ms: 240})),
  leo: () => [10, 14, 19, 19, 14, 10, 10].map((cx, k) => ({c: fot('leo', {pose: 'sinD', expr: k === 3 ? 'chisca' : undefined, extra: (R, L, m) => {
    const cy = m.y0 + 16, an = '#8a5a2a';
    brazo(L, R, m, [ombroD(m), [27, m.yT + 6], [cx + 6, cy + 9]], false);
    L(cx + 3, cy + 3, cx + 6, cy + 8, 2, '#5a3a1e');                                           // mango da lupa
    R(cx - 4, cy - 3, 8, 7, an); R(cx - 3, cy - 4, 6, 9, an);                                   // aro
    R(cx - 3, cy - 2, 6, 5, '#d8f0ff'); R(cx - 2, cy - 3, 4, 7, '#d8f0ff');                    // cristal
    R(cx - 2, cy - 1, 4, 3, '#ffffff'); R(cx - 1, cy - 1, 2, 3, '#4a2c1c'); R(cx - 1, cy - 1, 1, 1, '#ffffff');   // ollo grande a través da lupa
    R(cx + 5, cy + 7, 3, 3, m.t.skin);                                                          // man
  }}), ms: k === 3 ? 500 : 280})),
};

/* poses para usar dentro das fases (canvas listos, en caché) */
const POSES = {
  aplauso: (id, k) => fot(id, {pose: 'sinD sinE', expr: k % 2 ? 'risa' : undefined, extra: (R, L, m) => {
    const d = k % 2 ? 0 : 3;
    brazo(L, R, m, [ombroE(m), [9, m.yT + 6], [14 - d, m.yT + 3]]); brazo(L, R, m, [ombroD(m), [23, m.yT + 6], [18 + d, m.yT + 3]]);
    if (!d){ R(14, m.yT - 2, 1, 2, '#ffffff'); R(18, m.yT - 2, 1, 2, '#ffffff'); }
  }}),
  malabares: (id, k) => fot(id, {pose: 'sinD sinE', expr: 'risa', fr: k, extra: (R, L, m) => {
    const d = k % 2;
    brazo(L, R, m, [ombroE(m), [5, m.yT + 1], [6 + d, m.yT - 4]]); brazo(L, R, m, [ombroD(m), [27, m.yT + 1], [26 - d, m.yT - 4]]);
  }}),
  le: (id, k) => {
    const m = NPR.medidas(id), base = fot(id, {pose: 'sinD sinE', expr: 'chisca', fr: 0, extra: (R, L, mm) => {
      R(11, mm.yT + 1, 11, 7, '#2f6ae8'); R(12, mm.yT + 2, 4, 5, '#ffffff'); R(17, mm.yT + 2, 4, 5, '#ffffff'); R(16, mm.yT + 1, 1, 7, '#1a3a90');   // libro aberto
      if (k % 2) R(17, mm.yT + 2, 2, 5, '#e8e8f0');
      brazo(L, R, mm, [ombroE(mm), [8, mm.yT + 6], [11, mm.yT + 5]]); brazo(L, R, mm, [ombroD(mm), [24, mm.yT + 6], [21, mm.yT + 5]]);
    }});
    /* sentado no chan: recórtanse as pernas e saen cara adiante */
    const c = document.createElement('canvas'); c.width = 34; c.height = 50; const g = c.getContext('2d');
    const corte = m.yL + 1, baixa = m.yZ - m.yL + 1;
    g.drawImage(base, 0, 0, 34, corte, 0, baixa, 34, corte);
    const e = document.createElement('canvas'); e.width = 34; e.height = 50; const ge = e.getContext('2d');
    ge.fillStyle = m.t.baixo; ge.fillRect(9, corte + baixa - 3, 16, 4); ge.fillStyle = m.t.zap; ge.fillRect(24, corte + baixa - 4, 4, 4); ge.fillRect(5, corte + baixa - 4, 4, 4);
    g.drawImage(NPR.contorno(e), 0, 0);
    return c;
  },
  baile: (id, k) => fot(id, {pose: 'sinD sinE', expr: 'risa', fr: k, paso: k % 2 ? 1 : 2, dx: k % 2 ? -1 : 1, extra: (R, L, m) => {
    const a = k % 2;
    brazo(L, R, m, [ombroE(m), [4, m.yT + (a ? -2 : 6)], [3, m.yT + (a ? -6 : 9)]]);
    brazo(L, R, m, [ombroD(m), [28, m.yT + (a ? 6 : -2)], [29, m.yT + (a ? 9 : -6)]]);
  }}),
  costas: (id, k) => fot(id, {pose: 'sinD sinE', paso: k % 2 ? 1 : 2, extra: (R, L, m) => {
    const t = m.t, H = t.hair, a = k % 2;
    R(10, m.yT, 13, m.th, t.top); R(11, m.yT + 1, 11, 2, NPR.cla(t.top, .2));                            // costas do vestido (sen a letra)
    R(7, m.y0 + 7, 18, 12, H); R(6, m.y0 + 9, 20, 8, H); R(9, m.y0 + 6, 14, 1, H); R(15, m.y0 + 3, 3, 4, H);   // nuca e moñiño
    R(8, m.y0 + 19, 16, 4, t.skin); R(5, m.y0 + 13, 2, 4, t.skin); R(25, m.y0 + 13, 2, 4, t.skin);             // pescozo e orellas
    brazo(L, R, m, [ombroE(m), [7, m.yT - 3 - a * 2], [8, m.yT - 7 - a * 3]]); brazo(L, R, m, [ombroD(m), [25, m.yT - 5 + a * 2], [24, m.yT - 9 + a * 3]]);
  }}),
  equilibrio: (id, k) => fot(id, {pose: 'sinD sinE' + (k > 1 ? ' sinPD' : ''), expr: 'risa', fr: k, extra: (R, L, m) => {
    const a = k % 2;
    brazo(L, R, m, [ombroE(m), [2, m.yT + 1 - a], [-1, m.yT - 2 + a]]); brazo(L, R, m, [ombroD(m), [30, m.yT + 1 + a], [33, m.yT - 2 - a]]);
    if (k > 1){ L(19, m.yL + 1, 26, m.yL - 2, 4, m.t.skin); R(25, m.yL - 4, 4, 3, m.t.zap); }           // unha perna no aire
  }}),
  gabea: (id, k) => fot(id, {pose: 'sinD sinE', paso: k % 2 ? 1 : 2, extra: (R, L, m) => {
    const a = k % 2;
    brazo(L, R, m, [ombroE(m), [7, m.yT - 3 - a * 2], [8, m.yT - 7 - a * 3]]); brazo(L, R, m, [ombroD(m), [25, m.yT - 5 + a * 2], [24, m.yT - 9 + a * 3]]);
  }}),
};
const pcache = {};
NPA.pose = (id, nome, k = 0) => { const kk = id + nome + k; return pcache[kk] || (pcache[kk] = POSES[nome](id, k)); };

/* fotogramas listos para unha imaxe: [{url, ms}] */
NPA.anim = (id, tipo) => {
  const k = id + tipo; if (cache[k]) return cache[k];
  const fr = tipo === 'propia' && PROPIAS[id] ? PROPIAS[id]() : tipo === 'chisca' ? chisca(id) : saudo(id);
  return cache[k] = fr.map(f => ({url: f.c.toDataURL(), ms: f.ms}));
};
NPA.ten = id => !!PROPIAS[id];
}

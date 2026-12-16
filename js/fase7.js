/* Fase 7 — Iris: a mensaxe para AGUADE.
   Combinar tres no móbil de Iris: cada combinación escribe un anaco da mensaxe.
   Atenea e Leo, en vez de merendar, fan trasnadas que caen no taboleiro: iogur (cobre pezas),
   ceras (bloquean pezas), galletas (hai que baixalas) e o dedo de Atenea (baralla un anaco).
   Especiais: 4 en fila = «Shhh!» (borra a fila ou a columna), L ou T = merenda (estoupido 3×3 e os nenos calman),
   5 en fila = «Enviar» (borra todas as pezas dunha cor). A batería baixa en cada xogada. */
{
/* a felicitación de Nadal de AGUADE, partida en máis ou menos anacos segundo o nivel */
const FRASES = {
  facil:  ['A asociación AGUADE deséxalle a todas as súas socias', 'un feliz Nadal e un próspero ano novo 2027', 'cheo de felicidade, saúde e marisco de calidade!'],
  normal: ['A asociación AGUADE deséxalle', 'a todas as súas socias un feliz Nadal', 'e un próspero ano novo 2027', 'cheo de felicidade, saúde', 'e marisco de calidade!'],
  dificil:['Boas tardes, socias!', 'A asociación AGUADE deséxalle', 'a todas as súas socias un feliz Nadal', 'e un próspero ano novo 2027', 'cheo de felicidade, saúde', 'e marisco de calidade!', 'Unha aperta, Iris'],
};
const NIV7 = {
  facil:  {bat: 46, msx: 9, quen: ['alfonso', 'aurea', 'xefe'], tipos: 5, cada: 6, dobre: 0, trasnadas: ['iogur', 'cera'], nIog: 2, nCera: 2, calma: 4},
  normal: {bat: 40, msx: 6, quen: ['alfonso', 'aurea', 'veronica', 'xefe', 'guillermo'], tipos: 6, cada: 4, dobre: 0, trasnadas: ['iogur', 'cera', 'galleta', 'iogur'], nIog: 3, nCera: 2, calma: 4},
  dificil:{bat: 44, msx: 5, quen: ['alfonso', 'aurea', 'veronica', 'xefe', 'guillermo', 'isa'], tipos: 6, cada: 3, dobre: .3, trasnadas: ['iogur', 'cera', 'galleta', 'dedo', 'iogur'], nIog: 3, nCera: 3, calma: 3},
};
const COLS = 9, FILAS = 8;
const DI = {
  iogur: {quen: 'atenea', iris: ['Atenea, o iogur non se bota!', 'Atenea, a miniña!', 'Ese iogur é para comer!'], neno: ['Bbbbb!', 'Ta-ta!', 'Iaiaiá!']},
  cera:  {quen: 'leo', iris: ['Leo! Iso non!', 'Leo, o móbil non se pinta!', 'Leo, as ceras no papel!'], neno: ['Estou debuxando!', 'Mira, mamá!', 'É un dinosauro!']},
  galleta:{quen: 'atenea', iris: ['As galletas non voan!', 'Atenea, deixa as galletas!'], neno: ['Ñam!', 'Ta-ta!']},
  dedo:  {quen: 'atenea', iris: ['Atenea, non toques o móbil!', 'Iso non é un xoguete!'], neno: ['Eu! Eu!', 'Bbbbb!']},
};
/* WhatsApps que lle chegan a Iris mentres escribe: tapan o de arriba do taboleiro e cada un trae a súa lea */
const MSX = {
  alfonso:  {nome: 'Alfonso', txt: 'Iris, chego máis tarde do que dixen… unha horiña ou así', iris: 'Alfonso! Outra vez tarde?', ef: 'trasnada', efTxt: 'Os nenos decátanse… trasnada xa!'},
  aurea:    {nome: 'Áurea', txt: 'Podes vir a Trivi a axudarme a montar todo o da cea? Isto é un caos!', iris: 'Agora non podo, Áurea!', ef: 'bat', efTxt: 'Iris mándalle un audio: −2 de batería'},
  veronica: {nome: 'Vero', txt: 'Teño que ir a Pontevedra a recoller a Adri. Chegamos xusto para a cea!', iris: 'Vale, Vero!… Ai! Escribín no chat que non era!', ef: 'lixo', efTxt: 'Iris respondeu no chat equivocado: hai que borralo'},
  xefe:     {nome: 'O xefe', txt: 'Iris, mandaches xa a felicitación de Nadal ás socias? Que xa son horas!', iris: 'Xa vai, xefe, xa vai!', ef: 'bloq', efTxt: 'O xefe non deixa pechar a mensaxe tan axiña'},
  guillermo:{nome: 'Guillermo', txt: 'Levo o xeo a Trivi. Alguén me abre a porta?', iris: 'Eu non podo, Guillermo!', ef: '', efTxt: ''},
  isa:      {nome: 'Isa', txt: 'A maleta de Sofía xa está feita! Vémonos na cea', iris: 'Que ben, Isa!', ef: '', efTxt: ''},
};
/* as socias responden a cada anaco segundo o que di (inventadas) */
const SOCIAS = [['Carme', '#c8502a'], ['Pili', '#2a7ac8'], ['Marisa', '#8a3ab8'], ['Lola', '#2a9a5a'], ['Chelo', '#c8902a']];
const RESPOSTA_A = [[/Boas tardes/, 'Boas tardes, Iris! 👋'], [/deséxalle$/, '😊😊'], [/feliz Nadal/, 'Feliz Nadal para ti tamén! 🎄'], [/2027/, 'Que veña cargadiño de cousas boas! ✨'],
  [/saúde/, 'O máis importante, a saúde! 🙏'], [/marisco/, 'E que non falte a centola! 🦀'], [/aperta/, 'Outra moi grande para ti, Iris! 🤗'], [/AGUADE/, 'Que ilusión! 💚']];
const LIXO = ['jjjkkç', 'ççççñ', 'aaaaaa', 'bbbbb', 'ñññkk', 'tttttt'];

NP.xogos[7] = function(cont, api){
  const N = NIV7[api.nivel] || NIV7.normal;
  /* modo «Sen tempo»: sen batería; as fichas van caendo desde arriba e pérdese cando xa non caben */
  const ST = api.modo === 'sentempo', MELLOR_ST = 'np-f7-sentempo-' + api.nivel;
  let VW = 300, H = 520;
  cont.innerHTML = `
    <div class="hud hud3 hud7">
      <div><small>Mensaxe</small><b id="h-frase">—</b></div>
      <div><small>Batería</small><b id="h-bat">—</b></div>
      <div><small>Puntos</small><b id="h-pts">0</b></div>
    </div>
    <div class="faixa2 f2iso"><div class="aviso" id="h-aviso" aria-live="polite"></div></div>
    <div class="pantalla"><div class="lenzo"><canvas width="${VW * 2}" height="${H * 2}" style="aspect-ratio:${VW}/${H}" aria-label="O móbil de Iris: arrastra unha peza cara a unha veciña para facer filas de tres iguais"></canvas><div class="falas6"></div></div></div>`;
  const cv = cont.querySelector('canvas'), g = cv.getContext('2d'), lenzo = cont.querySelector('.lenzo'), pant = cont.querySelector('.pantalla'), falas = cont.querySelector('.falas6');
  const $h = id => cont.querySelector('#' + id);
  const mk = NPR.mk, cla = NPR.cla, esc = NPR.esc;
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const RR = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const rnd = n => Math.random() * n | 0;

  /* ================= sprites das pezas (14×14 con contorno) ================= */
  const forma = (test, c) => mk(14, 14, R2 => {
    for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++){
      const nx = (x + .5 - 7) / 7, ny = (y + .5 - 7) / 7; if (!test(nx, ny)) continue;
      const v = nx * .6 + ny * .7; R2(x, y, 1, 1, v < -.55 ? cla(c, .4) : v < -.15 ? cla(c, .15) : v > .7 ? esc(c, .32) : v > .3 ? esc(c, .15) : c);
    }
  });
  /* ---- as iconas do taboleiro: 16×16, catro fotogramas de animación cada unha ---- */
  const elip = (R2, cx, cy, rx, ry, fn) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++){ const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry, d = nx * nx + ny * ny; if (d <= 1){ const c = fn(nx, ny, d); if (c) R2(x, y, 1, 1, c); } } };
  const ton3 = (c, nx, ny) => { const v = nx * .55 + ny * .75; return v < -.5 ? cla(c, .35) : v < -.15 ? cla(c, .12) : v > .65 ? esc(c, .3) : v > .3 ? esc(c, .14) : c; };
  const ICONAS = {
    moeda: {cor: '#e8b830', d: fr => mk(16, 16, R2 => { /* moeda de 1 €: aro dourado e centro prateado, xirando */
      const w = [1, .7, .28, .7][fr];
      elip(R2, 8, 8, 7.5 * w + .3, 7.5, (nx, ny, d) => w < .4 ? (nx < 0 ? '#f8d868' : '#b8862a') : d > .48 ? ton3('#e8b830', nx, ny) : ton3('#c8ccd4', nx, ny));
      if (w > .5){ const k = w; R2(Math.round(8 - k), 4, Math.max(1, Math.round(2 * k)), 8, '#8a7a5a'); R2(Math.round(7 - k), 5, 1, 1, '#8a7a5a'); R2(Math.round(8 - 2 * k), 11, Math.max(2, Math.round(4 * k)), 1, '#8a7a5a');
        for (let i = 0; i < 8; i++){ const a = i / 8 * 6.283; R2(Math.round(8 + Math.cos(a) * 6.3 * k), Math.round(8 + Math.sin(a) * 6.3), 1, 1, '#fff0a0'); } }
      R2(Math.round(8 - 4 * w), 2, Math.max(1, Math.round(2 * w)), 1, '#ffffff'); })},
    necora: {cor: '#d8302a', d: fr => mk(16, 16, R2 => { /* nécora: carapucho pardo azulado, patas vermellas, pinzas que abren e pechan */
      const ab = fr % 2, pa = '#e8402a', pd = '#9a1a12';
      for (let i = 0; i < 3; i++){ const y = 8 + i * 2, a = (i + fr) % 2; R2(1, y + a, 3, 1, pa); R2(0, y + 1 + a, 1, 2, pd); R2(12, y + a, 3, 1, pa); R2(15, y + 1 + a, 1, 2, pd); }
      R2(3, 4, 2, 3, pa); R2(11, 4, 2, 3, pa);
      R2(1, 1 + ab, 3, 3, '#e8603a'); R2(1 - ab, 0, 2, 2, '#f07a4a'); R2(3, 0 + ab, 1, 2, '#e8603a');
      R2(12, 1 + ab, 3, 3, '#e8603a'); R2(14 + ab, 0, 2, 2, '#f07a4a'); R2(12, 0 + ab, 1, 2, '#e8603a');
      elip(R2, 8, 9, 5.6, 4.4, (nx, ny) => ton3('#d8302a', nx, ny));
      R2(4, 7, 8, 1, '#f06a4a'); for (const x of [5, 7, 9, 11]) R2(x, 6, 1, 1, '#ff9a7a'); for (const [x, y] of [[6, 9], [9, 10], [11, 8]]) R2(x, y, 1, 1, '#a81a18');
      R2(6, 5, 1, 2, '#1a1a22'); R2(10, 5, 1, 2, '#1a1a22'); R2(6, 5, 1, 1, '#ffffff'); R2(10, 5, 1, 1, '#ffffff'); R2(7, 11, 3, 1, '#7a1410'); })},
    chave: {cor: '#d8a83a', d: fr => mk(16, 16, R2 => { /* chave da casa con chaveiro vermello; un brillo percorre a chave */
      const b = '#d8a83a', bl = '#f8d878', bd = '#9a6a1a';
      elip(R2, 6, 5, 4.2, 4.2, (nx, ny, d) => d < .2 ? null : ton3(b, nx, ny));
      R2(8, 7, 2, 1, b); for (let i = 0; i < 7; i++){ R2(8 + i, 8 + i, 2, 1, i % 2 ? b : bl); R2(9 + i, 8 + i, 1, 1, bd); }
      R2(11, 12, 2, 1, bd); R2(10, 13, 1, 2, b); R2(13, 14, 1, 2, b); R2(12, 15, 2, 1, bd);
      R2(1, 8, 3, 4, '#e0302a'); R2(1, 8, 3, 1, '#ff6a5a'); R2(2, 7, 1, 1, '#c8c8d0');
      const gx = [3, 7, 11, 14][fr], gy = [2, 6, 11, 14][fr]; R2(gx, gy, 1, 1, '#ffffff'); })},
    lapis: {cor: '#3aa04a', d: fr => mk(16, 16, R2 => { /* lapis de cores de Leo, en diagonal, deixando un trazo */
      const c = '#3aa04a', cd = '#2a7a34', cl = '#6ad07a';
      for (let i = 0; i < 9; i++){ R2(2 + i, 11 - i, 3, 3, c); R2(2 + i, 13 - i, 1, 1, cd); R2(4 + i, 11 - i, 1, 1, cl); }
      R2(1, 12, 2, 2, '#f8a0b0'); R2(1, 13, 1, 1, '#d87080'); R2(2, 11, 1, 1, '#c8c8d0');
      R2(11, 2, 3, 3, '#f4d0a0'); R2(12, 1, 2, 2, '#f4d0a0'); R2(14, 0, 2, 2, c); R2(13, 3, 1, 1, '#d8a870');
      const L2 = fr + 1; for (let i = 0; i < L2; i++) R2(15 - i * 2, 4 + (i % 2), 1, 1, cl); })},
    biberon: {cor: '#f05a9a', d: fr => mk(16, 16, R2 => { /* biberón de Atenea co leite e burbullas que soben */
      R2(6, 0, 4, 1, '#f2c8a0'); R2(5, 1, 6, 2, '#e8b888'); R2(6, 1, 2, 1, '#fadcb8');
      R2(3, 3, 10, 2, '#f05a9a'); R2(3, 3, 10, 1, '#ff9ac8');
      for (let y = 5; y < 16; y++){ const w = y > 13 ? 4 : 5; R2(8 - w, y, w * 2, 1, y < 8 ? '#e8f2fa' : '#fffbf0'); R2(8 - w, y, 1, 1, '#c8d8e8'); R2(7 + w, y, 1, 1, '#a8b8c8'); }
      R2(5, 8, 6, 1, '#f4ecd8'); for (const y of [9, 11, 13]) R2(11, y, 1, 1, '#f05a9a'); R2(5, 6, 1, 6, '#ffffff');
      R2(6 + (fr % 2) * 2, 14 - fr * 1.5 | 0, 1, 1, '#ffffff'); R2(8, 12 - fr, 1, 1, '#ffffff'); })},
    camara: {cor: '#3a6ab8', d: fr => mk(16, 16, R2 => { /* cámara de fotos xenérica: corpo gris, obxectivo azul e flash que escintila */
      R2(5, 2, 5, 2, '#5a5e6a'); R2(5, 2, 5, 1, '#7a7e8a'); R2(1, 4, 14, 10, '#4a4e5a'); R2(1, 4, 14, 1, '#6a6e7a'); R2(1, 13, 14, 1, '#2e3038'); R2(1, 6, 14, 1, '#c8a24a');
      elip(R2, 8, 9, 4.2, 4.2, (nx, ny, d) => d > .8 ? '#2a2c34' : d > .55 ? '#8a8e9a' : nx + ny < -.4 ? '#9ad0ff' : '#2a5a9a'); R2(6, 7, 1.4, 1.4, '#ffffff');
      R2(12, 5, 2, 1, fr === 1 || fr === 2 ? '#fff6c0' : '#d8d8e0'); R2(2, 5, 1, 1, '#e8303a');
      if (fr === 1 || fr === 2){ R2(11, 1, 4, 1, '#fff6c0'); R2(13, 0, 1, 3, '#fff6c0'); } })},
    chat: {cor: '#2ec25a', d: fr => mk(16, 16, R2 => { /* globo de mensaxe verde con puntos de "escribindo" */
      elip(R2, 8, 7.5, 7.4, 6.8, (nx, ny) => ton3('#2ec25a', nx, ny));
      R2(2, 12, 3, 3, '#2ec25a'); R2(1, 14, 2, 2, '#2ec25a'); R2(1, 15, 1, 1, '#1a9a40');
      for (let i = 0; i < 3; i++){ const up = (fr === i) ? 1 : 0; R2(4 + i * 3, 7 - up, 2, 2, '#ffffff'); } R2(4, 3, 3, 1, '#7ae89a'); })},
    coche: {cor: '#2f6ae8', d: fr => mk(16, 16, R2 => { /* coche de xoguete azul: rodas que xiran e un chimpiño */
      const b = fr === 1 ? 1 : 0, c = '#2f6ae8';
      R2(4, 4 + b, 8, 4, c); R2(5, 5 + b, 3, 2, '#b8e0ff'); R2(9, 5 + b, 2, 2, '#b8e0ff'); R2(4, 4 + b, 8, 1, '#6a9aff');
      R2(1, 8 + b, 14, 4, c); R2(1, 8 + b, 14, 1, '#6a9aff'); R2(1, 11 + b, 14, 1, '#1a4ab8'); R2(14, 9 + b, 1, 1, '#ffe66a'); R2(1, 9 + b, 1, 1, '#ff5a4a'); R2(7, 9 + b, 2, 1, '#ffffff');
      for (const wx of [4, 12]){ elip(R2, wx, 12.5, 2.4, 2.4, (nx, ny, d) => d < .3 ? '#c8c8d0' : '#1a1a22'); const a = fr * 1.571; R2(Math.round(wx + Math.cos(a) * 1.2 - .5), Math.round(12.5 + Math.sin(a) * 1.2 - .5), 1, 1, '#8a8a92'); }
      R2(7, 2 + b, 2, 2, '#f6c21c'); R2(6, 2 + b, 4, 1, '#f6c21c'); R2(7, 3 + b, 2, 1, '#c8961a'); })},
    panal: {cor: '#7ab8e8', d: fr => mk(16, 16, R2 => { /* pañal con lapelas azuis e estampado; as lapelas abanean */
      const w = '#bfe2fa', s2 = '#9ccff0';
      for (let y = 3; y < 15; y++){ const h2 = y < 7 ? 7 : Math.max(3, 7 - (y - 6) * .6); R2(Math.round(8 - h2), y, Math.round(h2 * 2), 1, y > 11 ? s2 : w); R2(Math.round(8 - h2), y, 1, 1, '#e0f2ff'); R2(Math.round(7 + h2), y, 1, 1, '#7ab0d8'); }
      R2(1, 3, 14, 2, '#ffd0e0'); R2(1, 3, 14, 1, '#ffe8f0');
      const a = fr % 2; R2(0, 4 + a, 2, 3, '#f6c21c'); R2(14, 4 + (1 - a), 2, 3, '#f6c21c');
      for (const [x, y, c] of [[5, 8, '#ffffff'], [10, 7, '#ffffff'], [7, 11, '#ff8ab0'], [11, 10, '#ffffff'], [4, 6, '#ff8ab0']]) R2(x, y, 1, 1, c); })},
    vino: {cor: '#a8203a', d: fr => mk(16, 16, R2 => { /* copa de viño tinto que se move ao abanear */
      elip(R2, 8, 5, 5.2, 5, (nx, ny) => ny < -.1 ? (Math.abs(nx) > .82 ? '#c8d8e8' : null) : null);
      const sl = [0, 1, 0, -1][fr];
      elip(R2, 8, 5, 5.2, 5, (nx, ny) => { const lim = -.05 + nx * sl * .25; return ny >= lim ? ton3('#a8203a', nx, ny) : Math.abs(nx) > .85 ? '#d8e4f0' : null; });
      R2(4, 5 + (sl < 0 ? 1 : 0), 3, 1, '#d84a5a'); R2(9, 5 + (sl > 0 ? 1 : 0), 3, 1, '#d84a5a');
      R2(4, 2, 1, 3, '#ffffff'); R2(7, 10, 2, 4, '#d8e4f0'); R2(7, 10, 1, 4, '#ffffff'); R2(4, 14, 8, 2, '#c8d8e8'); R2(4, 14, 8, 1, '#ffffff'); })},
    gorro: {cor: '#d8283a', d: fr => mk(16, 16, R2 => { /* gorro de Nadal co pompón que bota */
      const c = '#d8283a', cd = '#a81828', cl = '#f0505a', py = [0, 1, 2, 1][fr];
      for (let y = 2; y < 12; y++){ const x0 = 3 + Math.round((12 - y) * .25), x1 = 12 - Math.round((12 - y) * .55); R2(x0, y, x1 - x0, 1, c); R2(x0, y, 1, 1, cl); R2(x1 - 1, y, 1, 1, cd); }
      R2(9, 2, 3, 2, c); R2(11, 3, 2, 2, c); R2(12, 4 + py * .5 | 0, 1, 2, cd);
      elip(R2, 13, 5 + py, 2.3, 2.3, (nx, ny) => ny < -.2 && nx < .2 ? '#ffffff' : '#e8e8f0');
      R2(1, 11, 14, 4, '#f4f4fa'); R2(1, 11, 14, 1, '#ffffff'); R2(1, 14, 14, 1, '#d0d0dc'); for (const x of [3, 7, 11]) R2(x, 12 + (x % 2), 2, 1, '#dcdce8'); R2(1, 12, 1, 2, '#e0e0ea'); R2(14, 12, 1, 2, '#c8c8d4'); })},
  };
  const NOMES = Object.keys(ICONAS);
  const icos = NOMES.slice().sort(() => Math.random() - .5).slice(0, N.tipos);   /* cada partida leva unha mestura distinta */   /* cada partida leva unha mestura distinta */
  const corT = t => t === 8 ? '#ffd23a' : (ICONAS[icos[t]] || {}).cor || '#ffe680';
  const ESP = {
    bomba: () => mk(14, 14, R2 => { /* bocadillo */ R2(1, 3, 12, 3, '#e8b060'); R2(2, 2, 10, 1, '#f4cc80'); R2(1, 6, 12, 2, '#5cc04a'); R2(2, 7, 2, 1, '#3a9a3a'); R2(8, 7, 2, 1, '#3a9a3a');
      R2(1, 8, 12, 2, '#e8503a'); R2(4, 8, 2, 1, '#ff8a6a'); R2(1, 10, 12, 3, '#d89a50'); R2(2, 12, 10, 1, '#b07a3a'); R2(3, 3, 1, 1, '#fff0c0'); R2(7, 4, 1, 1, '#fff0c0'); R2(10, 3, 1, 1, '#fff0c0'); }),
    enviar: () => mk(14, 14, R2 => { /* botón de enviar: círculo verde con frecha */ for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++){ const d = Math.hypot(x + .5 - 7, y + .5 - 7); if (d <= 7) R2(x, y, 1, 1, d < 4 && x < 7 && y < 7 ? '#5ad86a' : '#2aa84a'); }
      R2(3, 4, 2, 6, '#ffffff'); R2(5, 5, 2, 4, '#ffffff'); R2(7, 6, 2, 2, '#ffffff'); R2(9, 6, 2, 2, '#ffffff'); R2(5, 7, 5, 1, '#ffffff'); }),
    galleta: () => { const s = forma((x, y) => x * x + y * y < .92, '#c88a4a'); const q = s.getContext('2d'); q.fillStyle = '#4a2a1a'; for (const [x, y] of [[4, 4], [9, 5], [6, 8], [10, 10], [4, 10], [7, 3]]) q.fillRect(x, y, 2, 2); q.fillStyle = '#e8b878'; q.fillRect(3, 3, 1, 1); return s; },
  };
  const SP = {}, spr = (k, f) => SP[k] || (SP[k] = f());
  const suave = f => () => NPR.x2(NPR.x2(f()));
  const FICHA = {moeda: '#2a4ab8', necora: '#1aa89a', chave: '#7a3ac8', lapis: '#f6c21c', biberon: '#f05a9a', camara: '#3a6ab8', chat: '#22b04e', coche: '#e8303a', panal: '#f08a2a', vino: '#8a5a32', gorro: '#2a3448'};
  function ficha(f, col, nome){ return () => { const ic = f(), c = document.createElement('canvas'); c.width = c.height = 88; const q = c.getContext('2d'); q.imageSmoothingEnabled = false;
    q.fillStyle = 'rgba(70,45,20,.35)'; q.beginPath(); q.roundRect(5, 9, 78, 76, 18); q.fill();
    if (col){ const gr = q.createLinearGradient(0, 4, 0, 80); gr.addColorStop(0, cla(col, .32)); gr.addColorStop(.55, col); gr.addColorStop(1, esc(col, .22)); q.fillStyle = gr; q.beginPath(); q.roundRect(4, 4, 80, 76, 18); q.fill();
      q.strokeStyle = esc(col, .5); q.lineWidth = 4; q.stroke(); q.fillStyle = 'rgba(255,255,255,.3)'; q.beginPath(); q.roundRect(12, 9, 64, 16, 8); q.fill();
      q.drawImage(ic, 8, 6, 72, 72); }
    else { q.drawImage(ic, 0, 0, 88, 88); }
    return c; }; }   /* escalado de pixel art en dous pasos: bordos máis limpos sen perder o estilo */
  /* comodín arco da vella (só en «Batería infinita»): vale por calquera cor */
  const comodinS = () => spr('comodin', () => { const c = document.createElement('canvas'); c.width = c.height = 88; const q = c.getContext('2d');
    q.fillStyle = 'rgba(70,45,20,.35)'; q.beginPath(); q.roundRect(5, 9, 78, 76, 18); q.fill();
    const gr = q.createConicGradient ? q.createConicGradient(0, 44, 42) : null; if (gr){ ['#ff4a4a', '#ffb02a', '#ffe23a', '#5ad86a', '#3aa8ff', '#a86aff', '#ff4a4a'].forEach((k, i) => gr.addColorStop(i / 6, k)); q.fillStyle = gr; } else q.fillStyle = '#ffb02a';
    q.beginPath(); q.roundRect(4, 4, 80, 76, 18); q.fill(); q.strokeStyle = 'rgba(255,255,255,.8)'; q.lineWidth = 4; q.stroke();
    q.fillStyle = '#ffffff'; q.beginPath(); for (let k = 0; k < 10; k++){ const r = k % 2 ? 13 : 30, a = k * Math.PI / 5 - Math.PI / 2; q.lineTo(44 + Math.cos(a) * r, 42 + Math.sin(a) * r); } q.closePath(); q.fill();
    q.fillStyle = '#ffd23a'; q.beginPath(); for (let k = 0; k < 10; k++){ const r = k % 2 ? 8 : 20, a = k * Math.PI / 5 - Math.PI / 2; q.lineTo(44 + Math.cos(a) * r, 42 + Math.sin(a) * r); } q.closePath(); q.fill();
    q.fillStyle = 'rgba(255,255,255,.35)'; q.beginPath(); q.roundRect(12, 9, 64, 14, 7); q.fill(); return c; });
  /* agasallo (só en «Batería infinita»): se chega á fila de abaixo, ábrese e dá un comodín */
  const agasalloS = () => spr('agasallo', () => { const c = document.createElement('canvas'); c.width = c.height = 88; const q = c.getContext('2d');
    q.fillStyle = 'rgba(70,45,20,.35)'; q.beginPath(); q.roundRect(10, 22, 70, 62, 10); q.fill();
    const gr = q.createLinearGradient(0, 20, 0, 80); gr.addColorStop(0, '#ff5a5a'); gr.addColorStop(1, '#b8202a'); q.fillStyle = gr; q.beginPath(); q.roundRect(10, 26, 68, 54, 8); q.fill();
    q.fillStyle = '#d8303a'; q.beginPath(); q.roundRect(6, 20, 76, 16, 6); q.fill(); q.fillStyle = '#ffd23a'; q.fillRect(38, 20, 12, 60); q.fillRect(6, 25, 76, 7);
    q.fillStyle = '#ffd23a'; q.beginPath(); q.ellipse(32, 14, 12, 8, -.5, 0, 7); q.ellipse(56, 14, 12, 8, .5, 0, 7); q.fill(); q.fillStyle = '#e8a020'; q.beginPath(); q.arc(44, 18, 5, 0, 7); q.fill();
    q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(14, 40, 20, 4); return c; });
  const pezaS = (t, fr = 0) => t === -2 ? agasalloS() : t === 8 ? comodinS() : t === 6 ? spr('bomba', suave(ESP.bomba)) : t === 7 ? spr('enviar', suave(ESP.enviar)) : t === -1 ? spr('galleta', suave(ESP.galleta)) : spr(icos[t] + fr, suave(() => ICONAS[icos[t]].d(fr)));

  /* ================= estado ================= */
  const S = {t: 0, fase: 'libre', tf: 0, bat: N.bat, pts: 0, fi: 0, pos: 0, lixo: '', enviadas: [], chat: [], respQ: [], vale: false, conta: N.cada, calma: 0, combo: 0, sel: null, troca: null, idle: 0, pista: null,
    anim: null, voos: [], parts: [], flot: [], fin: false, caT: 3.5, caidas: 0, roldas: 0, perigo: false, com: {abanear: 1, aviao: 0, arbore: 0, merenda: 0}, aviaoT: 0, racha: 0, festaT: 0, nivelST: 1, proxC: null, prox: null, notif: null, msxC: 3, lidos: 0, msxOrde: [], especiais: 0, galletas: 0, trasnadas: 0, frenadas: 0, sacude: 0};
  const frases = FRASES[api.nivel] || FRASES.normal;
  let grade = [];
  const nova = (t) => ({t, sp: null, cub: 0, cera: false, x: 0, y: 0, morre: 0, nace: 0});
  const xusto = (p) => p && p.t >= 0 && p.t < 6 && !p.cub;
  function enche(){
    grade = [];
    for (let r = 0; r < FILAS; r++){ grade.push([]); for (let c = 0; c < COLS; c++){
      let t, n = 0; do { t = rnd(N.tipos); n++; } while (n < 30 && ((c > 1 && grade[r][c - 1].t === t && grade[r][c - 2].t === t) || (r > 1 && grade[r - 1][c].t === t && grade[r - 2][c].t === t)));
      const p = nova(t); p.x = c; p.y = r - FILAS - 1 - (FILAS - r) * .4; grade[r].push(p); } }
    if (ST){ for (let r = 0; r < FILAS - 5; r++) for (let c = 0; c < COLS; c++) grade[r][c] = null; return; }   /* sen tempo: comeza só coas catro filas de abaixo */
    if (!busca()) baralla();
  }
  const en = (r, c) => r >= 0 && r < FILAS && c >= 0 && c < COLS;
  const movible = p => p && !p.cub && !p.cera && !p.morre;

  /* ---- combinacións ---- */
  /* «Batería infinita»: ademais de filas e columnas valen as diagonais de tres («Escaleira!») e os cadrados de 2×2 («Aperta!»), e o comodín arco da vella vale por calquera cor */
  const tiras = () => ST ? tirasST() : tirasC();
  const wild = p => p && p.t === 8 && !p.cub && !p.morre;
  function tirasST(){
    const L2 = [], ok = (r, c) => en(r, c) && (wild(grade[r][c]) || xusto(grade[r][c]));
    for (const [dr, dc, d] of [[0, 1, 'h'], [1, 0, 'v'], [1, 1, 'd'], [1, -1, 'd']]) for (let r = 0; r < FILAS; r++) for (let c = 0; c < COLS; c++){
      if (!ok(r, c)) continue; let tg = null, k = 0; const cel = [];
      while (ok(r + dr * k, c + dc * k)){ const p = grade[r + dr * k][c + dc * k]; if (!wild(p)){ if (tg === null) tg = p.t; else if (p.t !== tg) break; } cel.push([r + dr * k, c + dc * k]); k++; }
      if (cel.length < 3 || tg === null) continue;
      const pr = r - dr, pc = c - dc; if (ok(pr, pc) && (wild(grade[pr][pc]) || grade[pr][pc].t === tg)) continue;   /* só desde o comezo da tira */
      L2.push({d, t: tg, cel}); }
    for (let r = 0; r < FILAS - 1; r++) for (let c = 0; c < COLS - 1; c++){ const q = [[r, c], [r, c + 1], [r + 1, c], [r + 1, c + 1]]; if (!q.every(([a, b]) => ok(a, b))) continue;
      const ts = q.map(([a, b]) => grade[a][b]).filter(p => !wild(p)).map(p => p.t); if (!ts.length || ts.some(x => x !== ts[0])) continue; L2.push({d: 'q', t: ts[0], cel: q}); }
    return L2;
  }
  function tirasC(){
    const L = [];
    for (let r = 0; r < FILAS; r++) for (let c = 0; c < COLS;){ const p = grade[r][c]; let k = c + 1; if (xusto(p)) while (k < COLS && xusto(grade[r][k]) && grade[r][k].t === p.t) k++; if (xusto(p) && k - c >= 3) L.push({d: 'h', t: p.t, cel: Array.from({length: k - c}, (_, i) => [r, c + i])}); c = k; }
    for (let c = 0; c < COLS; c++) for (let r = 0; r < FILAS;){ const p = grade[r][c]; let k = r + 1; if (xusto(p)) while (k < FILAS && xusto(grade[k][c]) && grade[k][c].t === p.t) k++; if (xusto(p) && k - r >= 3) L.push({d: 'v', t: p.t, cel: Array.from({length: k - r}, (_, i) => [r + i, c])}); r = k; }
    return L;
  }
  /* hai xogada posible? devolve a primeira que atopa */
  function busca(){
    for (let r = 0; r < FILAS; r++) for (let c = 0; c < COLS; c++) for (const [dr, dc] of [[0, 1], [1, 0]]){
      const r2 = r + dr, c2 = c + dc; if (!en(r2, c2)) continue; const a = grade[r][c], b = grade[r2][c2];
      if (!movible(a) || !movible(b)) continue;
      if ((a.t >= 6 && a.t !== 8) || (b.t >= 6 && b.t !== 8)) return [[r, c], [r2, c2]];
      grade[r][c] = b; grade[r2][c2] = a; const ok = tiras().length > 0; grade[r][c] = a; grade[r2][c2] = b;
      if (ok) return [[r, c], [r2, c2]];
    }
    return null;
  }
  function baralla(){
    const cel = []; for (let r = 0; r < FILAS; r++) for (let c = 0; c < COLS; c++){ const p = grade[r][c]; if (p && p.t >= 0 && p.t < 6 && !p.sp) cel.push(p); }
    for (let n = 0; n < 60; n++){
      for (const p of cel) p.t = rnd(N.tipos);
      if (!tiras().length && busca()) return;
    }
  }

  /* ---- unha xogada ---- */
  function pedeTroca(a, b){
    if (S.fase !== 'libre' || S.fin) return;
    if (S.notif && (a[0] < 3 || b[0] < 3)){ aviso('Primeiro pecha o WhatsApp (tócao)', '', 1.6); return; }
    const pa = grade[a[0]][a[1]], pb = grade[b[0]][b[1]];
    /* «Batería infinita»: unha ficha pódese mover a un oco baleiro ao seu carón (e cae) */
    if (ST && (!pa) !== (!pb)){ const p = pa || pb; if (!movible(p)) return; grade[a[0]][a[1]] = pb; grade[b[0]][b[1]] = pa; S.troca = {a, b, oco: true}; S.fase = 'troca'; S.tf = .14; S.sel = null; S.idle = 0; S.pista = null; return; }
    if (!pa || !pb) return;
    for (const p of [pa, pb]){ if (p.cub){ aviso('Esa peza está cuberta de iogur: fai unha combinación ao seu carón', 'mal', 2.2); S.sacude = .3; return; }
      if (p.cera){ aviso('Esa peza está riscada coas ceras de Leo: non se move, pero si se pode combinar', 'mal', 2.4); S.sacude = .3; return; } }
    grade[a[0]][a[1]] = pb; grade[b[0]][b[1]] = pa;
    S.troca = {a, b}; S.fase = 'troca'; S.tf = .17; S.sel = null; S.idle = 0; S.pista = null;
  }
  function trocaFeita(){
    if (S.troca.oco){ S.troca = null; S.combo = 0; caer(); return; }
    const {a, b} = S.troca, pa = grade[b[0]][b[1]], pb = grade[a[0]][a[1]];   // pa estaba en a e agora en b
    let limpa = null;
    if ((pa.t >= 6 && pa.t !== 8) || (pb.t >= 6 && pb.t !== 8)) limpa = combinaEspecial(pa, b, pb, a);
    else {
      const L = tiras();
      if (!L.length){ grade[a[0]][a[1]] = pa; grade[b[0]][b[1]] = pb; S.fase = 'volta'; S.tf = .17; S.troca = null; if (ST && S.racha) { S.racha = 0; } return; }
      limpa = resolve(L, [a, b]);
    }
    if (!ST) S.bat--; S.combo = 0; S.troca = null;
    if (ST && S.festaT <= 0){ S.racha++; if (S.racha >= 6) festa(); else if (S.racha >= 3) S.flot.push({x: L.bx + L.cs * COLS - 24, y: L.by + 14, txt: `Racha ${S.racha}/6`, t: .9, t0: .9, cor: '#ff9a3a'}); }
    aplicaLimpa(limpa);
  }
  /* troca cun especial sen cor (bocadillo ou enviar) */
  function combinaEspecial(pa, posA, pb, posB){
    const set = new Map(), engade = (r, c) => { if (en(r, c) && grade[r][c]) set.set(r * COLS + c, [r, c]); };
    const env = pa.t === 7 ? [pa, posA, pb] : pb.t === 7 ? [pb, posB, pa] : null;
    if (env){
      const [e, pe, outro] = env; engade(pe[0], pe[1]);
      if (outro.t >= 6){ for (let r = 0; r < FILAS; r++) for (let c = 0; c < COLS; c++) engade(r, c); fala('iris', 'Enviar a todo o mundo!', 1.6); }
      else { const t = outro.t; for (let r = 0; r < FILAS; r++) for (let c = 0; c < COLS; c++){ const p = grade[r][c]; if (p && p.t === t) engade(r, c); } }
      raio(pe); return set;
    }
    /* bocadillo: estoupido arredor e merenda para os nenos */
    const bo = pa.t === 6 ? posA : posB, dobre = pa.t === 6 && pb.t === 6, rad = dobre ? 2 : 1;
    for (let r = bo[0] - rad; r <= bo[0] + rad; r++) for (let c = bo[1] - rad; c <= bo[1] + rad; c++) engade(r, c);
    if (dobre) engade(posA[0], posA[1]), engade(posB[0], posB[1]);
    merenda(); return set;
  }
  /* das tiras, crea especiais e devolve o que hai que borrar */
  function resolve(L, pivos){
    const set = new Map(), novas = [];
    const ponE = (cel, t, sp) => { /* elixe a cela do especial: a que se moveu, se está na tira */
      let o = cel.find(([r, c]) => pivos && pivos.some(([pr, pc]) => pr === r && pc === c));
      if (!o || grade[o[0]][o[1]].sp) o = cel.find(([r, c]) => !grade[r][c].sp && !novas.some(n => n.r === r && n.c === c)) || null;
      if (!o) return; novas.push({r: o[0], c: o[1], t, sp});
    };
    const conta = new Map(); for (const tr of L) for (const [r, c] of tr.cel){ const k = r * COLS + c; if (tr.d === 'h' || tr.d === 'v') conta.set(k, (conta.get(k) || 0) + 1); set.set(k, [r, c]); }
    const feitas = new Set();
    for (const tr of L) if (tr.cel.length >= 5){ ponE(tr.cel, 7, 'enviar'); feitas.add(tr); }
    for (const [k, n] of conta) if (n > 1){ const r = Math.floor(k / COLS), c = k % COLS; if (!novas.some(q => q.r === r && q.c === c) && !grade[r][c].sp){ novas.push({r, c, t: 6, sp: 'bomba'}); for (const tr of L) if (tr.cel.some(([a, b]) => a === r && b === c)) feitas.add(tr); } }
    for (const tr of L) if (!feitas.has(tr) && tr.cel.length === 4 && (tr.d === 'h' || tr.d === 'v')) ponE(tr.cel, tr.t, tr.d);
    if (ST) for (const tr of L) if (tr.d === 'q' || tr.d === 'd'){ const [r, c] = tr.cel[1], [fx, fy] = celXY(r, c); S.pts += tr.d === 'q' ? 40 : 25;
      S.flot.push({x: fx + L.cs / 2, y: fy, txt: tr.d === 'q' ? 'Aperta! 🤗' : 'Escaleira!', t: 1, t0: 1, big: true, cor: tr.d === 'q' ? '#ff7ab0' : '#ffd23a'});
      for (const [a, b] of tr.cel) chispas(a, b, tr.d === 'q' ? '#ff7ab0' : '#ffd23a', 6);
      if (tr.d === 'q') for (let i = 0; i < 5; i++) S.parts.push({x: c + .5 + (Math.random() - .5), y: r + 1, vx: (Math.random() - .5) * 2, vy: -3 - Math.random() * 2, t: 1, t0: 1, cor: '#ff5a8a', cora: true}); }
    for (const q of novas){ set.delete(q.r * COLS + q.c); const p = grade[q.r][q.c]; p.t = q.t; p.sp = q.sp; p.nace = .35; p.cera = false; S.especiais++;
      fala('iris', q.sp === 'enviar' ? 'Iso! Botón de enviar!' : q.sp === 'bomba' ? 'Un bocadillo para a merenda!' : 'Shhh!', 1.2); }
    if (S.combo >= 1 && !novas.length && L.length) fala('iris', ['Ben!', 'Moi ben!', 'Iso vai!', 'Que rapidez!'][Math.min(3, S.combo - 1)], .9);
    return set;
  }
  /* borra (con especiais en cadea), limpa obstáculos e conta letras */
  function aplicaLimpa(set){
    const fila = [...set.values()], vistos = new Set(set.keys());
    const engade = (r, c) => { const k = r * COLS + c; if (!en(r, c) || vistos.has(k) || !grade[r][c] || grade[r][c].nace) return; vistos.add(k); set.set(k, [r, c]); fila.push([r, c]); };
    while (fila.length){
      const [r, c] = fila.shift(), p = grade[r][c]; if (!p || !p.sp || p.cub) continue;
      if (p.sp === 'h') { for (let k = 0; k < COLS; k++) engade(r, k); raia(r, null); }
      else if (p.sp === 'v') { for (let k = 0; k < FILAS; k++) engade(k, c); raia(null, c); }
      else if (p.sp === 'bomba'){ for (let a = r - 1; a <= r + 1; a++) for (let b = c - 1; b <= c + 1; b++) engade(a, b); merenda(); }
      else if (p.sp === 'enviar'){ const cores = new Set(); for (const L of grade) for (const q of L) if (q && q.t >= 0 && q.t < 6) cores.add(q.t); const t = [...cores][rnd(cores.size)];
        for (let a = 0; a < FILAS; a++) for (let b = 0; b < COLS; b++) if (grade[a][b] && grade[a][b].t === t) engade(a, b); raio([r, c]); }
    }
    let letras = 0, n = 0, sx = 0, sy = 0;
    for (const [r, c] of set.values()){
      const p = grade[r][c]; if (!p) continue;
      if (p.cub){ p.cub = 0; letras += 2; chispas(r, c, '#ffffff', 6); continue; }
      if (p.cera){ letras += 2; }
      if (p.t === -1){ letras += 2; S.galletas++; }
      if (ST && p.t === -2) abreAgasallo(r, c);
      if (ST && S.festaT > 0) S.pts += 10;
      p.morre = .2; letras++; n++;
      /* o que está ao carón: o iogur sae */
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const q = en(r + dr, c + dc) && grade[r + dr][c + dc]; if (q && q.cub && !set.has((r + dr) * COLS + c + dc)){ q.cub = 0; letras += 2; chispas(r + dr, c + dc, '#ffffff', 5); } }
      chispas(r, c, p.t >= 0 && p.t < 6 ? corT(p.t) : '#ffe680', 4); S.parts.push({x: c + .5, y: r + .5, vx: 0, vy: 0, t: .35, t0: .35, cor: p.t >= 0 && p.t < 6 ? corT(p.t) : '#e8a020', anel: true}); sx += c; sy += r;
    }
    if (n){ const [fx, fy] = celXY(sy / n, sx / n); S.flot.push({x: fx + L.cs / 2, y: fy + L.cs / 2, txt: '+' + (letras + Math.floor(S.combo * 1.5)), t: .9, t0: .9});
      if (S.combo >= 1) S.flot.push({x: L.bx + L.cs * COLS / 2, y: L.by + L.cs * FILAS * .45, txt: ['', 'Dobre!', 'Triplo!', 'Incrible!', 'Imparable!'][Math.min(4, S.combo)] || 'Imparable!', t: 1.1, t0: 1.1, big: true, cor: '#7af0a0'}); }
    S.pts += n * 10 * (1 + S.combo * .5);
    escribe(letras + Math.floor(S.combo * 1.5));
    S.combo++;
    S.fase = 'limpa'; S.tf = .22;
  }
  function caer(){
    for (let r = 0; r < FILAS; r++) for (let c = 0; c < COLS; c++) if (grade[r][c] && grade[r][c].morre) grade[r][c] = null;
    for (let c = 0; c < COLS; c++){
      let w = FILAS - 1;
      for (let r = FILAS - 1; r >= 0; r--) if (grade[r][c]){ const p = grade[r][c]; grade[r][c] = null; grade[w][c] = p; w--; }
      if (!ST) for (let r = w, k = 0; r >= 0; r--, k++){ const p = nova(rnd(N.tipos)); p.x = c; p.y = -1 - k - .3; grade[r][c] = p; }
    }
    S.fase = 'cae';
  }
  const quieto = () => { for (let r = 0; r < FILAS; r++) for (let c = 0; c < COLS; c++){ const p = grade[r][c]; if (p && (Math.abs(p.y - r) > .02 || Math.abs(p.x - c) > .02)) return false; } return true; };
  function asentado(){
    /* «Batería infinita»: os agasallos que chegan abaixo ábrense */
    if (ST){ const ab = []; for (let c = 0; c < COLS; c++){ const p = grade[FILAS - 1][c]; if (p && p.t === -2 && !p.morre) ab.push(c); }
      if (ab.length){ for (const c of ab){ grade[FILAS - 1][c].morre = .25; abreAgasallo(FILAS - 1, c); } S.fase = 'limpa'; S.tf = .3; return; } }
    /* as galletas que chegan abaixo: Atenea cómeas */
    const abaixo = []; for (let c = 0; c < COLS; c++){ const p = grade[FILAS - 1][c]; if (p && p.t === -1) abaixo.push([FILAS - 1, c]); }
    if (abaixo.length){ for (const [r, c] of abaixo){ grade[r][c].morre = .2; S.galletas++; chispas(r, c, '#e8b878', 8); } escribe(abaixo.length * 3); S.pts += 40 * abaixo.length; fala('atenea', 'Ñam!', 1); S.fase = 'limpa'; S.tf = .22; return; }
    const L = tiras();
    if (L.length){ aplicaLimpa(resolve(L, null)); return; }
    finXogada();
  }
  /* o que escribe Iris ao final e o que lle responden dependen de como foi a tarde */
  const posdata = () => S.trasnadas >= 4 ? 'P.D.: Perdoade se chega algo raro, que Atenea e Leo andan revoltísimos 😅' : S.bat / N.bat <= .25 ? 'P.D.: Escribo co móbil no 5 % de batería! 🔋' : S.vale ? 'P.D.: O de «vale bicos» non era para vós 🙈' : '';
  const finais = () => { const r = [];
    if (S.trasnadas >= 4) r.push('Jajaja, dálles un bico aos peques! 😂'); else if (S.vale) r.push('Vale bicos tamén para ti, Iris! 😘'); else r.push('Moitas grazas, Iris! ❤️');
    if (S.bat / N.bat <= .25) r.push('Pon o móbil a cargar, muller! 🔌'); else if (S.especiais >= 4) r.push('Que rápida, presidenta! ⚡'); else r.push('Bo Nadal a todas! 🎉');
    r.push(frases.some(f => /marisco/.test(f)) ? 'Marisco de calidade, coma sempre en Cambados 🦀' : '😍😍😍'); return r; };
  function finXogada(){
    S.combo = 0;
    if (!ST && S.fi >= frases.length){ S.fase = 'fin'; setTimeout(() => rematar(true), 3600); return; }
    if (!ST && S.bat <= 0){ S.fase = 'fin'; aviso('O móbil quedou sen batería!', 'mal', 3); fala('iris', 'Nooon! Apagouse!', 2); setTimeout(() => rematar(false), 1500); return; }
    if (!ST && S.bat === Math.ceil(N.bat * .2)){ aviso('Batería baixa! Quedan ' + S.bat + ' xogadas', 'mal', 2.4); }
    const xog = S.ultimaFoiXogada; S.ultimaFoiXogada = false;
    if (xog){ if (S.calma > 0){ S.calma--; if (!S.calma) fala('iris', 'Rematou a merenda… ollo!', 1.4); } else S.conta--; }
    if (xog && !S.notif && --S.msxC <= 0){ S.msxC = N.msx + rnd(2); chegaMsx(); }
    if (S.conta <= 0 && !S.calma){ S.conta = N.cada; trasnada(); return; }
    if (!ST && !busca()){ aviso('Non quedan xogadas: Iris abanea o móbil', '', 2); baralla(); }
    if (ST){ const cheas = grade.flat().filter(Boolean).length;
      if (cheas >= FILAS * COLS && !busca()){ perder(); return; }
      const p2 = cheas >= FILAS * COLS * .82; if (p2 && !S.perigo){ aviso('Perigo! O móbil está case cheo de fichas', 'mal', 2.2); fala('iris', 'Ai, que non me cabe!', 1.4); } S.perigo = p2; }
    S.fase = 'libre';
  }

  /* ---- modo sen tempo: caen fichas novas desde arriba; se o taboleiro se enche, acabouse ---- */
  const intervalo = () => Math.max(1.1, 3.2 * Math.pow(.97, S.caidas)) * (api.nivel === 'facil' ? 1.3 : api.nivel === 'dificil' ? .85 : 1);
  function soltar(){
    S.caidas++; const n = Math.min(5, 2 + (S.caidas > 8) + (S.caidas > 20) + (S.caidas > 40));
    S.caT = intervalo();
    /* caen nas columnas que aínda teñen sitio (máis nas máis baleiras); só se perde cando o taboleiro enteiro está cheo */
    const ocos = c => grade.filter(L2 => !L2[c]).length, libres2 = Array.from({length: COLS}, (_, c) => c).filter(c => !grade[0][c]);
    if (!libres2.length){ perder(); return; }
    let cols = (S.proxC || []).filter(c => libres2.includes(c)); if (cols.length < Math.min(n, libres2.length)) cols = libres2.map(c => [c, Math.random() * (1 + ocos(c))]).sort((a, b) => b[1] - a[1]).slice(0, n).map(q => q[0]);
    S.proxC = null;
    for (const c of cols){
      let w = FILAS - 1; while (w >= 0 && grade[w][c]) w--;
      const p = nova(rnd(N.tipos)), u = Math.random(); p.x = c; p.y = -1.3; grade[w][c] = p;
      /* co tempo tamén caen comodíns e especiais */
      if (S.caidas > 8 && u < .05) p.t = -2;
      else if (S.caidas > 4 && u < .12) p.t = 8;
      else if (S.caidas > 10 && u < .13) p.sp = Math.random() < .5 ? 'h' : 'v';
      else if (S.caidas > 18 && u < .16){ p.t = 6; p.sp = 'bomba'; }
    }
    S.pista = null; S.sel = null; S.fase = 'cae';
    if (S.caidas % 12 === 0) gana('abanear'); if (S.caidas % 20 === 0) gana('aviao');
    /* cada 15 tandas, novo nivel: cae todo máis rápido pero gañas un comodín ao chou */
    const nv = 1 + Math.floor(S.caidas / 15); if (nv > S.nivelST){ S.nivelST = nv; S.nivelT = 1.6; aviso(`Nivel ${nv}! Agora caen máis rápido`, 'mal', 2); setTimeout(() => { if (!S.fin) gana(['arbore', 'merenda', 'abanear', 'aviao'][nv % 4]); }, 2000); }
  }
  /* prevé onde vai caer a seguinte tanda, para debuxar as fichas pantasma */
  function prever(){ const n = Math.min(5, 2 + (S.caidas + 1 > 8) + (S.caidas + 1 > 20) + (S.caidas + 1 > 40)), ocos = c => grade.filter(L2 => !L2[c]).length;
    S.proxC = Array.from({length: COLS}, (_, c) => c).filter(c => !grade[0][c]).map(c => [c, Math.random() * (1 + ocos(c))]).sort((a, b) => b[1] - a[1]).slice(0, n).map(q => q[0]); }
  function festa(){ S.festaT = 10; S.racha = 0; aviso('🎉 FESTA DE NADAL! Puntos dobres e as fichas caen máis amodo', 'ben', 2.4); fala('iris', 'Festa!', 1.2); setTimeout(() => fala('leo', 'Bieeen!', 1), 300); S.sacude = .3;
    S.flot.push({x: L.bx + L.cs * COLS / 2, y: L.by + L.cs * FILAS * .4, txt: 'FESTA!', t: 1.4, t0: 1.4, big: true, cor: '#ff7ad0'}); }
  function abreAgasallo(r, c){ const k = ['arbore', 'merenda', 'abanear', 'aviao'][Math.random() * 4 | 0], [fx, fy] = celXY(r, c);
    for (let i = 0; i < 16; i++){ const a = i / 16 * 6.283; S.parts.push({x: c + .5, y: r + .5, vx: Math.cos(a) * 4, vy: Math.sin(a) * 4 - 2, t: 1, t0: 1, cor: ['#ffd23a', '#ff5a5a', '#ffffff'][i % 3]}); }
    S.flot.push({x: fx + L.cs / 2, y: fy, txt: '🎁 ' + COM[k].ic, t: 1.3, t0: 1.3, big: true, cor: '#ffd23a'}); S.pts += 60; fala('leo', 'Un agasallo!', 1.2); setTimeout(() => gana(k), 300); }
  /* comodíns que se gañan ao avanzar: abanear o móbil (nivela as columnas) e o modo avión (non entra nada uns segundos) */
  const COM = {abanear: {ic: '📳', nome: 'Abanear', max: 3}, aviao: {ic: '✈️', nome: 'Modo avión', max: 2}, arbore: {ic: '🎄', nome: 'Árbore', max: 2}, merenda: {ic: '🍪', nome: 'Merenda de Leo', max: 2}};
  function gana(k){ if (S.com[k] >= COM[k].max) return; S.com[k]++; aviso(`Novo comodín: ${COM[k].ic} ${COM[k].nome}! Tócao arriba no móbil cando o precises`, 'ben', 2.4);
    const b = (L.comBtn || []).find(q => q.k === k); S.flot.push({x: b ? b.x : L.bx + 20, y: b ? b.y + 14 : L.by - 20, txt: '+1 ' + COM[k].ic, t: 1.2, t0: 1.2, big: true, cor: '#7af0a0'}); }
  function usaCom(k){
    if (!S.com[k] || S.fase !== 'libre' || S.fin) return; S.com[k]--;
    if (k === 'abanear'){ /* Iris abanea o móbil: as fichas das columnas altas saltan ás máis baixas */
      for (let n = 0; n < 80; n++){ const hs2 = Array.from({length: COLS}, (_, c) => grade.filter(L2 => L2[c]).length); let A = 0, B = 0; for (let c = 1; c < COLS; c++){ if (hs2[c] > hs2[A]) A = c; if (hs2[c] < hs2[B]) B = c; }
        if (hs2[A] - hs2[B] <= 1) break; const ra = FILAS - hs2[A], p = grade[ra][A]; if (!movible(p)) break; grade[ra][A] = null; grade[FILAS - 1 - hs2[B]][B] = p; p.vy = -6; }
      S.sacude = .8; fala('iris', 'Abanea, abanea!', 1.4); setTimeout(() => fala('leo', 'Terremotooo!', 1.2), 400); S.pista = null; S.sel = null; S.fase = 'cae'; }
    else if (k === 'aviao'){ S.aviaoT = 12; fala('iris', 'Modo avión: que non entre nada!', 1.6); aviso('✈️ Modo avión: 12 segundos sen caer fichas', 'ben', 2); }
    else if (k === 'arbore'){ /* a árbore de Nadal leva todas as fichas da cor que máis hai, cun raio de luces */
      const cont = {}; for (const L2 of grade) for (const p of L2) if (xusto(p)) cont[p.t] = (cont[p.t] || 0) + 1; const tt2 = +Object.keys(cont).sort((a, b) => cont[b] - cont[a])[0]; if (isNaN(tt2)){ S.com[k]++; return; }
      const set = new Map(); grade.forEach((L2, r) => L2.forEach((p, c) => { if (p && p.t === tt2 && !p.cub) set.set(r * COLS + c, [r, c]); })); fala('iris', 'Árbore máxica!', 1.4); aviso('🎄 A árbore leva todas as fichas desa cor', 'ben', 1.8);
      raio([FILAS - 1, COLS / 2 | 0]); S.pista = null; S.sel = null; aplicaLimpa(set); }
    else { /* Leo merenda: come a fila de abaixo enteira, migalla a migalla */
      const set = new Map(); for (let c = 0; c < COLS; c++) if (grade[FILAS - 1][c]) set.set((FILAS - 1) * COLS + c, [FILAS - 1, c]); fala('leo', 'Ñam, ñam, ñam!', 1.4); aviso('🍪 Leo merenda a fila de abaixo', 'ben', 1.8);
      for (let c = 0; c < COLS; c++) for (let i = 0; i < 3; i++) S.parts.push({x: c + .5, y: FILAS - .4, vx: (Math.random() - .5) * 3, vy: -2 - Math.random() * 3, t: .9, t0: .9, cor: ['#c88a4a', '#e8b878', '#8a5a2a'][i]});
      S.pista = null; S.sel = null; aplicaLimpa(set); }
  }
  function perder(){
    S.fase = 'fin'; S.cheo = -2; S.sacude = .6; aviso('O móbil encheuse de fichas! Xa non cabe ningunha máis', 'mal', 3); fala('iris', 'Non me cabe nada máis!', 2); setTimeout(() => fala('leo', 'Ala, mamá!', 1.4), 600);
    setTimeout(() => rematar(false), 2200);
  }

  /* ---- WhatsApps doutras persoas ---- */
  function chegaMsx(){
    if (!S.msxOrde.length) S.msxOrde = N.quen.slice().sort(() => Math.random() - .5);
    const id = S.msxOrde.shift(), m = MSX[id];
    S.notif = {id, m, t: 0, dur: 8, bloq: m.ef === 'bloq' ? 2.6 : .5}; S.lidos++; S.sacude = .35;
    setTimeout(() => fala('iris', m.iris, 2), 700);
    if (m.ef === 'trasnada' && !S.calma) S.conta = Math.min(S.conta, 1);
    if (m.ef === 'bat' && ST){ S.caT = Math.min(S.caT, .4); setTimeout(() => { if (!S.fin) aviso('Iris mándalle un audio a Áurea… e mentres, caen máis fichas!', 'mal', 2.4); }, 400); }
    else if (m.ef === 'bat'){ const q = api.nivel === 'facil' ? 1 : 2; S.bat = Math.max(1, S.bat - q); hud(); }
    if (m.ef === 'lixo'){ S.lixo += ' vale bicos'; S.vale = true; hud(); }
    if (m.efTxt && !(ST && m.ef === 'bat')) setTimeout(() => { if (!S.fin) aviso(m.efTxt, m.ef === 'bloq' ? '' : 'mal', 2.4); }, 400);
  }
  const NOT = {};
  const notifRect = () => { const n = S.notif; if (!n) return null; const a = Math.min(1, n.t / .25, Math.max(0, (n.dur - n.t) / .25)), h = L.cs * 2.6; return {x: L.bx - 2, y: L.by + 2 - (1 - a) * (h + 10), w: L.cs * COLS + 4, h}; };
  const pechaNotif = () => { if (S.notif && S.notif.t < S.notif.dur - .25) S.notif.t = S.notif.dur - .25; };

  /* ---- a mensaxe ---- */
  function escribe(n){
    while (n > 0 && S.lixo.length){ S.lixo = S.lixo.slice(0, -1); n--; }
    while (n > 0 && S.fi < frases.length){
      const f = frases[S.fi], k = Math.min(n, f.length - S.pos); S.pos += k; n -= k;
      if (S.pos >= f.length){ S.enviadas.push(f); S.chat.push({txt: f}); S.fi++; S.pos = 0; S.pts += 100; S.envT = 1.2;
        { const r = RESPOSTA_A.find(([re]) => re.test(f)); if (r && S.fi < frases.length) S.respQ.push({t: 1.6, txt: r[1], quen: SOCIAS[(S.fi * 3) % SOCIAS.length]}); }
        if (S.fi >= frases.length){ const ps = posdata(); if (ps) S.chat.push({txt: ps}); finais().forEach((txt, i) => S.respQ.push({t: 1.2 + i * .7, txt, quen: SOCIAS[(i + 1) % SOCIAS.length]})); }
        if (S.fi < frases.length) { aviso('Mensaxe enviada ✓✓ Imos coa seguinte!', 'ben', 1.8); fala('iris', ['Unha menos!', 'Enviada!', 'Seguimos!', 'Xa queda menos!'][rnd(4)], 1.2); }
        else { aviso('Mensaxe completa enviada a AGUADE ✓✓', 'ben', 3); fala('iris', 'Feito! E sen que me pintasen a cara!', 2.2); }
        if (ST && S.fi >= frases.length){ S.fi = 0; S.roldas++; S.pts += 300; gana('abanear'); if (S.roldas % 2 === 0) gana('aviao'); setTimeout(() => { if (!S.fin){ aviso(`Felicitación completa (${S.roldas})! Agora outra para as socias novas…`, 'ben', 2.6); fala('iris', 'E agora a das socias novas!', 1.6); } }, 2600); } }
    }
    hud();
  }

  /* ---- trasnadas de Atenea e Leo ---- */
  function trasnada(){
    const tipos = N.trasnadas, t1 = S.prox || tipos[rnd(tipos.length)], lista = [t1]; S.prox = tipos[rnd(tipos.length)];
    if (Math.random() < N.dobre){ const t2 = DI[t1].quen === 'leo' ? 'iogur' : 'cera'; lista.push(t2); }
    S.fase = 'trasnada'; S.anim = {lista, t: 0, dur: 1.3}; S.trasnadas++;
    const d = DI[lista[0]]; fala(d.quen, d.neno[rnd(d.neno.length)], 1.4); setTimeout(() => fala('iris', d.iris[rnd(d.iris.length)], 1.8), 350);
    if (lista[1]){ const d2 = DI[lista[1]]; setTimeout(() => fala(d2.quen, d2.neno[rnd(d2.neno.length)], 1.3), 500); }
    for (const tipo of lista) lanza(tipo);
  }
  const libres = () => { const L = []; for (let r = 0; r < FILAS; r++) for (let c = 0; c < COLS; c++){ const p = grade[r][c]; if (p && p.t >= 0 && p.t < 6 && !p.sp && !p.cub && !p.cera) L.push([r, c]); } return L.sort(() => Math.random() - .5); };
  function lanza(tipo){
    const de = tipo === 'cera' ? NENO.leo() : NENO.atenea();
    if (tipo === 'iogur') libres().slice(0, N.nIog).forEach(([r, c], i) => S.voos.push({x0: de[0], y0: de[1], r, c, t: -i * .12, dur: .7, cor: '#f8f4ec', fin: () => { const p = grade[r][c]; if (p && !p.sp) { p.cub = 1; chispas(r, c, '#ffffff', 6); } }}));
    if (tipo === 'cera') libres().slice(0, N.nCera).forEach(([r, c], i) => S.voos.push({x0: de[0], y0: de[1], r, c, t: -i * .15, dur: .6, cor: ['#e8303a', '#2f7ae8', '#3aa04a'][i % 3], fin: () => { const p = grade[r][c]; if (p && !p.sp) { p.cera = true; chispas(r, c, '#ffd23a', 4); } }}));
    if (tipo === 'galleta'){ const cs = Array.from({length: COLS}, (_, i) => i).sort(() => Math.random() - .5).slice(0, api.nivel === 'dificil' ? 2 : 1);
      cs.forEach((c, i) => S.voos.push({x0: de[0], y0: de[1], r: 0, c, t: -i * .15, dur: .7, img: 'galleta', fin: () => { const p = grade[0][c]; if (p && !p.sp){ p.t = -1; p.cub = 0; p.cera = false; } }})); }
    if (tipo === 'dedo'){ const r0 = 1 + rnd(FILAS - 4), c0 = rnd(COLS - 2); S.dedo = {r0, c0, t: 0};
      S.voos.push({x0: de[0], y0: de[1], r: r0 + 1, c: c0 + 1, t: 0, dur: .8, img: 'man', fin: () => { const L = []; for (let r = r0; r < r0 + 3; r++) for (let c = c0; c < c0 + 3; c++){ const p = grade[r][c]; if (p && p.t >= 0 && p.t < 6 && !p.sp) L.push(p); }
        const ts = L.map(p => p.t).sort(() => Math.random() - .5); L.forEach((p, i) => { p.t = ts[i]; p.nace = .3; }); S.lixo += LIXO[rnd(LIXO.length)]; hud(); }}); }
  }
  function merenda(){ S.calma = N.calma + 1; S.conta = N.cada; S.frenadas++; setTimeout(() => { fala('leo', 'Ñam ñam!', 1.3); fala('atenea', 'Ñaaam!', 1.3); }, 200); fala('iris', 'Merenda! A comer caladiños', 1.6); }

  /* ---- efectos ---- */
  const raias = [];
  const raia = (r, c) => raias.push({r, c, t: .35});
  const raio = (pos) => raias.push({e: pos, t: .45});
  function chispas(r, c, cor, n){ for (let i = 0; i < n; i++){ const a = Math.random() * 7, v = 1.5 + Math.random() * 2.5; S.parts.push({x: c + .5, y: r + .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, t: .5 + Math.random() * .3, t0: .8, cor}); } }

  /* ================= falas e avisos ================= */
  const FALA = {};
  function fala(quen, txt, dur = 2){
    let el = FALA[quen]; if (!el){ el = document.createElement('div'); el.className = 'fala6 fala7 ' + quen; falas.appendChild(el); FALA[quen] = el; }
    el.textContent = txt; el.classList.add('on'); el._t = Math.max(dur, 1.1 + txt.length * .05);
  }
  let avisoT = 0;
  function aviso(t, cls = '', dur = 2.2){ const a = $h('h-aviso'); a.textContent = t; a.className = 'aviso on ' + cls; avisoT = dur; }
  function hud(){
    if (ST){ $h('h-frase').textContent = S.enviadas.length; const b = $h('h-bat'); b.textContent = '∞ · N' + S.nivelST; b.className = ''; }
    else { $h('h-frase').textContent = Math.min(S.fi + 1, frases.length) + '/' + frases.length;
    const pc = Math.max(0, Math.ceil(S.bat / N.bat * 100)), b = $h('h-bat'); b.textContent = pc + '%'; b.className = pc <= 20 ? 'pasado' : pc <= 40 ? 'xusto' : ''; }
    $h('h-pts').textContent = Math.round(S.pts);
  }

  /* ================= disposición ================= */
  const L = {};
  function dispon(){
    const ancho = VW / H > .95;
    if (ancho){
      const cs = Math.floor(Math.min((H - 96) / FILAS, (VW * .62 - 16) / COLS));
      L.cs = cs; L.pw = cs * COLS + 12; L.ph = H - 12; L.px = VW - L.pw - 8; L.py = 6;
      L.sc = {x: 6, y: 6, w: L.px - 14, h: H - 12};
    } else {
      /* o móbil leva o que precisa (taboleiro e un chat de tres globos) e o resto da altura é para a cociña */
      const cs = Math.floor(Math.min((VW - 24) / COLS, (H - 110 - 112) / FILAS)), chatH = Math.max(64, Math.min(90, H * .13));
      L.cs = cs; L.pw = cs * COLS + 12; L.px = Math.round((VW - L.pw) / 2); L.ph = Math.round(cs * FILAS + 6 + 36 + chatH + 4); L.py = H - 4 - L.ph;
      L.sc = {x: 4, y: 4, w: VW - 8, h: L.py - 8};
    }
    L.bx = L.px + 6; L.by = L.py + L.ph - 6 - L.cs * FILAS;
    L.chat = {x: L.px + 6, y: L.py + 30, w: L.pw - 12, h: L.by - L.py - 36};
  }
  const NENO = {
    leo: () => (L.cab && L.cab.leo) || [L.sc.x + L.sc.w * .66, L.sc.y + L.sc.h * .45],
    atenea: () => (L.cab && L.cab.atenea) || [L.sc.x + L.sc.w * .44, L.sc.y + L.sc.h * .5],
    iris: () => (L.cab && L.cab.iris) || [L.sc.x + L.sc.w * .16, L.sc.y + L.sc.h * .25],
  };
  const celXY = (r, c) => [L.bx + c * L.cs, L.by + r * L.cs];
  const aCela = (x, y) => { const c = Math.floor((x - L.bx) / L.cs), r = Math.floor((y - L.by) / L.cs); return en(r, c) ? [r, c] : null; };

  /* ================= entrada ================= */
  let tocou = null;
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * VW, (e.clientY - r.top) / r.height * H]; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); const [x, y] = pos(e);
    const nr = notifRect(); if (nr && x >= nr.x && x <= nr.x + nr.w && y >= nr.y && y <= nr.y + nr.h){ if (S.notif.t >= S.notif.bloq) pechaNotif(); else aviso('O xefe quere resposta! Agarda un pouco…', '', 1.4); tocou = null; return; }
    if (ST) for (const b of L.comBtn || []) if (Math.hypot(x - b.x, y - b.y) < b.r + 3){ if (S.com[b.k]) usaCom(b.k); else aviso(`Aínda non tes ${COM[b.k].nome}: gáñase ao avanzar`, '', 1.6); tocou = null; return; }
    const cel = aCela(x, y); if (!cel) { S.sel = null; return; }
    if (S.sel && Math.abs(S.sel[0] - cel[0]) + Math.abs(S.sel[1] - cel[1]) === 1){ pedeTroca(S.sel, cel); tocou = null; return; }
    S.sel = cel; tocou = {cel, x, y}; try { cv.setPointerCapture(e.pointerId); } catch(_){} });
  cv.addEventListener('pointermove', e => { if (!tocou) return; const [x, y] = pos(e), dx = x - tocou.x, dy = y - tocou.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > L.cs * .4){ const [r, c] = tocou.cel, d = Math.abs(dx) > Math.abs(dy) ? [r, c + Math.sign(dx)] : [r + Math.sign(dy), c]; tocou = null; if (en(d[0], d[1])) pedeTroca([r, c], d); } });
  const solta = () => { tocou = null; };
  cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', solta);

  /* ================= actualizar ================= */
  function actualizar(dt){
    S.t += dt; if (S.fin) return;
    for (const L2 of grade) for (const p of L2) if (p){ if (p.morre) p.morre = Math.max(.001, p.morre - dt); if (p.nace) p.nace = Math.max(0, p.nace - dt); }
    /* posicións: as pezas caen con aceleración e deslízanse nas trocas */
    for (let r = 0; r < FILAS; r++) for (let c = 0; c < COLS; c++){ const p = grade[r][c]; if (!p) continue;
      const vx = S.fase === 'troca' || S.fase === 'volta' ? 6.5 : 9;
      p.x += Math.sign(c - p.x) * Math.min(Math.abs(c - p.x), vx * dt);
      if (p.aterra > 0) p.aterra -= dt; if (p.y < r){ p.vy = Math.min(16, (p.vy || 4) + 40 * dt); p.y = Math.min(r, p.y + p.vy * dt); if (p.y >= r){ if (p.vy > 6) p.aterra = .14; p.vy = 0; } } else { p.y += Math.sign(r - p.y) * Math.min(Math.abs(r - p.y), vx * dt); p.vy = 0; } }
    if (S.tf > 0) S.tf -= dt;
    if (S.fase === 'troca' && S.tf <= 0) { S.ultimaFoiXogada = true; trocaFeita(); }
    else if (S.fase === 'volta' && S.tf <= 0) { S.fase = 'libre'; S.ultimaFoiXogada = false; }
    else if (S.fase === 'limpa' && S.tf <= 0) caer();
    else if (S.fase === 'cae' && quieto()) asentado();
    else if (S.fase === 'trasnada'){ S.anim.t += dt; if (S.anim.t > S.anim.dur && !S.voos.length){ S.anim = null; S.fase = 'cae'; } }
    else if (S.fase === 'inicio' && quieto()) S.fase = 'libre';
    /* voos das trasnadas */
    for (const v of S.voos){ v.t += dt; if (v.t >= v.dur && !v.feito){ v.feito = true; v.fin(); } }
    S.voos = S.voos.filter(v => !v.feito);
    for (const q of S.parts){ q.t -= dt; if (q.anel) continue; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.cora ? -1 : 9) * dt; }
    S.parts = S.parts.filter(q => q.t > 0);
    for (const f of S.flot) f.t -= dt; S.flot = S.flot.filter(f => f.t > 0);
    for (const q of raias) q.t -= dt; for (let i = raias.length - 1; i >= 0; i--) if (raias[i].t <= 0) raias.splice(i, 1);
    if (S.notif){ S.notif.t += dt; if (S.notif.t >= S.notif.dur) S.notif = null; }
    for (const q of S.respQ){ q.t -= dt; if (q.t <= 0 && !q.feito){ q.feito = true; S.chat.push({txt: q.txt, quen: q.quen, en: true}); S.envT = 1.2; } } S.respQ = S.respQ.filter(q => !q.feito);
    if (S.sacude > 0) S.sacude -= dt; if (S.envT > 0) S.envT -= dt;
    if (S.fase === 'libre'){ S.idle += dt; if (S.idle > 6 && !S.pista) S.pista = busca(); }
    if (ST && S.festaT > 0){ S.festaT -= dt; if (Math.random() < .5) S.parts.push({x: Math.random() * COLS, y: -.3, vx: (Math.random() - .5) * 1.5, vy: 1 + Math.random() * 2, t: 1.6, t0: 1.6, cor: ['#ff4a4a', '#ffd23a', '#5ad86a', '#3aa8ff', '#ff7ad0'][Math.random() * 5 | 0], confe: true}); if (S.festaT <= 0){ S.racha = 0; aviso('Rematou a festa! Volve facer racha para outra', '', 1.8); } }
    if (ST && S.aviaoT > 0) S.aviaoT -= dt;
    else if (ST && S.fase === 'libre' && !S.fin){ if (!S.proxC) prever(); S.caT -= dt * (S.festaT > 0 ? .5 : 1); if (S.caT <= 0) soltar(); }
    if (ST && S.nivelT > 0) S.nivelT -= dt;
    if (avisoT > 0){ avisoT -= dt; if (avisoT <= 0) $h('h-aviso').classList.remove('on'); }
    for (const el of Object.values(FALA)) if (el._t > -1){ el._t -= dt; if (el._t <= 0) el.classList.remove('on'); }
  }

  /* ================= debuxar ================= */
  /* personaxe con respiración, pestanexo e espello */
  function pers(id, x, chan, k, o = {}){
    const im = NPR.sprite(id, o.paso || 0, o.expr, o.fr || 0, o.pose), kk = k * NPR.kh(id), w = im.width * kk, h = im.height * kk;
    const X = Math.round(x - w / 2), Y = Math.round(chan - h - (o.bob || 0));
    g.save(); if (o.flip){ g.translate(Math.round(x), 0); g.scale(-1, 1); g.translate(-Math.round(x), 0); }
    if (o.inclina){ g.translate(x, chan); g.rotate(o.inclina); g.translate(-x, -chan); }
    g.drawImage(im, X, Y, Math.round(w), Math.round(h));
    if (o.pisca && !o.expr){ const m = NPR.medidas(id), ey = m.y0 + 15; g.fillStyle = m.t.skin;
      for (const ox of [11, 20]){ g.fillRect(X + ox * kk, Y + ey * kk, 3 * kk, 4 * kk); g.fillStyle = '#1d1410'; g.fillRect(X + ox * kk, Y + (ey + 2) * kk, 3 * kk, kk); g.fillStyle = m.t.skin; } }
    g.restore();
    return {X, Y, kk, w, h, m: NPR.medidas(id)};
  }
  const pisca = (t, of) => ((t + of) % 3.9) < .13;
  function cociña(t){
    const {x, y, w, h} = L.sc, k = Math.min(h / 82, w / 150), chan = y + h - 3;
    g.save(); g.beginPath(); g.roundRect(x, y, w, h, 8); g.clip();
    /* parede con raias suaves */
    R(x, y, w, h, '#f6e6c8'); for (let xx = x + 3; xx < x + w; xx += 10 * k) R(xx, y, 1, h * .48, '#f0dcba');
    /* azulexos con brillo */
    const az = 7 * k;
    for (let yy = y + h * .48, i = 0; yy < chan - 4; yy += az, i++) for (let xx = x - (i % 2) * az / 2, j = 0; xx < x + w; xx += az, j++){ R(xx, yy, az - 1, az - 1, (i + j) % 3 ? '#e4eef4' : '#d4e4ee'); R(xx + 1, yy + 1, az * .35, 1, '#ffffff'); }
    R(x, y + h * .48 - 2, w, 3, '#c8b898'); R(x, y + h * .48 - 2, w, 1, '#e8d8b8');
    /* xanela ao serán: nubes que pasan e estrelas */
    const wx = x + w * .78, wy = y + h * .08, ww = w * .17, wh = h * .34;
    const gr = g.createLinearGradient(0, wy, 0, wy + wh); gr.addColorStop(0, '#2a4a9a'); gr.addColorStop(.6, '#7a7ac0'); gr.addColorStop(1, '#f2a87a'); g.fillStyle = gr; g.fillRect(wx, wy, ww, wh);
    g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip();
    for (let i = 0; i < 4; i++){ if (((t * 1.5 | 0) + i) % 5) R(wx + ((i * 37) % 100) / 100 * ww, wy + ((i * 23) % 40) / 100 * wh, 1, 1, '#fff6c8'); }
    for (let i = 0; i < 2; i++){ const cx = wx + ((t * 3 + i * 40) % (ww + 30)) - 15, cy = wy + wh * (.45 + i * .18); g.fillStyle = 'rgba(255,214,200,.75)'; g.beginPath(); g.ellipse(cx, cy, 7 * k * .6, 2.2 * k * .6, 0, 0, 7); g.ellipse(cx + 3 * k, cy - 1.5 * k, 4 * k * .6, 2 * k * .6, 0, 0, 7); g.fill(); }
    g.restore();
    R(wx - 2, wy - 2, ww + 4, 3, '#8a5a3a'); R(wx - 2, wy + wh - 1, ww + 4, 3, '#8a5a3a'); R(wx - 2, wy, 3, wh, '#8a5a3a'); R(wx + ww - 1, wy, 3, wh, '#8a5a3a');
    R(wx + ww / 2 - 1, wy, 2, wh, '#8a5a3a'); R(wx, wy + wh / 2 - 1, ww, 2, '#8a5a3a'); R(wx - 4, wy + wh + 1, ww + 8, 2, '#c8b898');
    /* cortinas que abanean un pouco */ const cb = Math.sin(t * 1.3) * 1.2;
    g.fillStyle = '#e8925a'; g.beginPath(); g.moveTo(wx - 4, wy - 4); g.lineTo(wx + ww * .22 + cb, wy - 4); g.quadraticCurveTo(wx + ww * .08 + cb, wy + wh * .5, wx + ww * .14 + cb * 1.5, wy + wh + 2); g.lineTo(wx - 4, wy + wh + 2); g.fill();
    g.beginPath(); g.moveTo(wx + ww + 4, wy - 4); g.lineTo(wx + ww * .78 + cb, wy - 4); g.quadraticCurveTo(wx + ww * .92 + cb, wy + wh * .5, wx + ww * .86 + cb * 1.5, wy + wh + 2); g.lineTo(wx + ww + 4, wy + wh + 2); g.fill();
    R(wx - 6, wy - 5, ww + 12, 2, '#6a4a2a');
    /* orballo de Cambados: chuvia fina pola xanela e pingas que escorregan polo cristal */
    g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip(); g.strokeStyle = 'rgba(200,220,255,.55)'; g.lineWidth = 1;
    for (let i = 0; i < 12; i++){ const fx = wx + ((i * 47) % ww), fy = wy + ((t * 60 + i * 37) % (wh + 10)) - 6; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx - 1.5, fy + 5); g.stroke(); }
    for (let i = 0; i < 4; i++){ const fx = wx + 3 + ((i * 31) % (ww - 6)), fy = wy + ((t * (4 + i * 2) + i * 19) % wh); R(fx, fy, 1.5, 2, 'rgba(230,240,255,.85)'); R(fx, fy - 4, .6, 4, 'rgba(230,240,255,.35)'); }
    g.restore();
    /* grilanda de Nadal ao longo da parede, con luces que escintilan */
    { const gy = y + 3; g.strokeStyle = '#2a7a3a'; g.lineWidth = 2.2 * Math.max(1, k * .7); g.beginPath();
      for (let xx = x - 4; xx <= x + w + 4; xx += 3){ const yy = gy + Math.abs(Math.sin((xx - x) / (w / 5) * Math.PI)) * 7 * k; xx === x - 4 ? g.moveTo(xx, yy) : g.lineTo(xx, yy); } g.stroke();
      const LC = ['#ff4a3a', '#ffd34d', '#5fd8ff', '#7af07a', '#ff7ad0'];
      for (let i = 0; i < 16; i++){ const xx = x + (i + .5) * w / 16, yy = gy + Math.abs(Math.sin((xx - x) / (w / 5) * Math.PI)) * 7 * k + 2, on = ((t * 2.5 | 0) + i) % 3;
        if (on){ g.fillStyle = LC[i % 5]; g.beginPath(); g.arc(xx, yy, 1.6 * Math.max(1, k * .6), 0, 7); g.fill(); g.fillStyle = 'rgba(255,240,200,.25)'; g.beginPath(); g.arc(xx, yy, 4 * Math.max(1, k * .6), 0, 7); g.fill(); } else R(xx - 1, yy - 1, 2, 2, '#6a5a4a'); } }
    /* estante con botes, un dinosauro de xoguete e unha vela */
    { const ex = x + w * .04, ey = y + h * .36, ew = w * .2; R(ex, ey, ew, 2.5 * k, '#9a6a3a'); R(ex, ey + 2.5 * k, ew, 1, '#6a4a2a'); R(ex + 2, ey + 2.5 * k, 2, 4 * k, '#8a5a2a'); R(ex + ew - 4, ey + 2.5 * k, 2, 4 * k, '#8a5a2a');
      const bote = (bx, bw, bh, c) => { R(bx, ey - bh, bw, bh, 'rgba(255,255,255,.55)'); R(bx + 1, ey - bh * .7, bw - 2, bh * .7 - 1, c); R(bx - .5, ey - bh - 2, bw + 1, 2, '#c8302a'); R(bx + 1, ey - bh + 1, 1, bh - 3, 'rgba(255,255,255,.8)'); };
      bote(ex + 3, 5 * k, 8 * k, '#e8b060'); bote(ex + 4 + 6 * k, 4.5 * k, 6 * k, '#8a4a2a');
      const dx2 = ex + ew * .7, cab = Math.sin(t * 1.6) * .8; R(dx2, ey - 4 * k, 6 * k, 3 * k, '#5ac06a'); R(dx2 + 4.5 * k, ey - 7 * k + cab, 3 * k, 3 * k, '#5ac06a'); R(dx2 + 6.2 * k, ey - 6.4 * k + cab, .8 * k, .8 * k, '#1a1a1a'); R(dx2 - 2 * k, ey - 3 * k, 2.5 * k, 1.5 * k, '#5ac06a'); R(dx2 + 1 * k, ey - 1.2 * k, 1.2 * k, 1.2 * k, '#3a9a4a'); R(dx2 + 4 * k, ey - 1.2 * k, 1.2 * k, 1.2 * k, '#3a9a4a');
      const vx = ex + ew - 6 * k; R(vx, ey - 6 * k, 2.4 * k, 6 * k, '#f4f0e0'); const fl = Math.sin(t * 9) * .4 * k; g.fillStyle = '#ffb030'; g.beginPath(); g.ellipse(vx + 1.2 * k + fl, ey - 7.6 * k, .9 * k, 1.6 * k, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,220,120,.25)'; g.beginPath(); g.arc(vx + 1.2 * k, ey - 7.6 * k, 4 * k, 0, 7); g.fill(); }
    /* reloxo con agullas que andan */
    const rx = x + w * .3, ry = y + h * .2, rr = 6 * k; g.fillStyle = '#5a3a22'; g.beginPath(); g.arc(rx, ry, rr + 1.5, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(rx, ry, rr, 0, 7); g.fill();
    for (let i = 0; i < 12; i++){ const a = i / 12 * 6.283; R(rx + Math.cos(a) * rr * .8 - .5, ry + Math.sin(a) * rr * .8 - .5, 1, 1, '#8a7a6a'); }
    const mins = 10 + (N.bat - S.bat) * 49 / N.bat, am = mins / 60 * 6.283 - 1.571, ah = (6 + mins / 60) / 12 * 6.283 - 1.571, as = (t | 0) / 60 * 6.283 - 1.571;
    g.strokeStyle = '#2a1a12'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + Math.cos(ah) * rr * .5, ry + Math.sin(ah) * rr * .5); g.moveTo(rx, ry); g.lineTo(rx + Math.cos(am) * rr * .78, ry + Math.sin(am) * rr * .78); g.stroke();
    g.strokeStyle = '#e8303a'; g.lineWidth = .7; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + Math.cos(as) * rr * .85, ry + Math.sin(as) * rr * .85); g.stroke();
    /* debuxo de Leo pegado na parede cun cacho de cinta */
    const dx0 = x + w * .52, dy0 = y + h * .1, dw = 13 * k, dh = 10 * k, inc = Math.sin(t * .9) * .04;
    g.save(); g.translate(dx0 + dw / 2, dy0); g.rotate(inc); R(-dw / 2, 0, dw, dh, '#ffffff'); R(-dw / 2 + 1, dh * .7, dw - 2, dh * .3 - 1, '#7ad868'); R(-dw * .3, dh * .25, dw * .3, dh * .3, '#f6c21c'); R(dw * .05, dh * .35, dw * .3, dh * .35, '#e8303a'); R(dw * .1, dh * .2, dw * .2, dh * .15, '#e8303a'); R(-2, -1.5, 4, 2.5, 'rgba(255,240,200,.85)'); g.restore();
    /* lámpada colgada que abanea, coa súa luz */
    const lx0 = x + w * .5, lbal = Math.sin(t * 1.1) * .08, lcy = y + h * .3;
    { const lpx = lx0 + Math.sin(lbal) * (lcy - y), lpy = y + Math.cos(lbal) * (lcy - y);
      const lg = g.createRadialGradient(lpx, lpy + 6 * k, 2, lpx, lpy + 30 * k, 50 * k); lg.addColorStop(0, 'rgba(255,224,150,.32)'); lg.addColorStop(1, 'rgba(255,224,150,0)'); g.fillStyle = lg; g.fillRect(x, y, w, h);
      g.strokeStyle = '#5a4a3a'; g.lineWidth = 1; g.beginPath(); g.moveTo(lx0, y); g.lineTo(lpx, lpy); g.stroke();
      g.fillStyle = '#3a8a6a'; g.beginPath(); g.moveTo(lpx - 2 * k, lpy); g.lineTo(lpx + 2 * k, lpy); g.lineTo(lpx + 7 * k, lpy + 5 * k); g.lineTo(lpx - 7 * k, lpy + 5 * k); g.closePath(); g.fill();
      R(lpx - 7 * k, lpy + 4 * k, 14 * k, 1.2 * k, '#2a6a4a'); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(lpx, lpy + 5.2 * k, 2 * k, 0, 3.14); g.fill(); }
    /* arbore de Nadal pequena no recuncho, coas súas luces */
    { const tx = x + w * .93, tb = chan - 2, th = 40 * k, tw2 = 20 * k;
      R(tx - 4 * k, tb - 6 * k, 8 * k, 6 * k, '#c8302a'); R(tx - 4 * k, tb - 6 * k, 8 * k, 1.2 * k, '#e8604a'); R(tx - 1.5 * k, tb - 9 * k, 3 * k, 3 * k, '#6a4a2a');
      for (let i = 0; i < 3; i++){ const y0 = tb - 9 * k - (i + 1) * th / 3.4, w0 = tw2 * (1 - i * .25); g.fillStyle = i % 2 ? '#2a8a4a' : '#22783e'; g.beginPath(); g.moveTo(tx, y0 - th * .2); g.lineTo(tx + w0 / 2, y0 + th / 3.4); g.lineTo(tx - w0 / 2, y0 + th / 3.4); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(tx, y0 - th * .2); g.lineTo(tx - w0 / 2, y0 + th / 3.4); g.lineTo(tx - w0 / 4, y0 + th / 3.4); g.closePath(); g.fill(); }
      const LC = ['#ff4a3a', '#ffd34d', '#5fd8ff', '#ff7ad0']; for (let i = 0; i < 9; i++){ const fy = .2 + (i * .37) % .75, fx = (((i * .61) % 1) - .5) * fy; if (((t * 3 | 0) + i) % 3) { g.fillStyle = LC[i % 4]; g.beginPath(); g.arc(tx + fx * tw2 * .9, tb - 9 * k - th * (1 - fy) - th * .05, 1.3 * Math.max(1, k * .6), 0, 7); g.fill(); } }
      const ey2 = tb - 9 * k - th * 1.05, br = (t * 2 | 0) % 2; g.fillStyle = br ? '#fff2a0' : '#f2c14e'; g.beginPath(); for (let i = 0; i < 10; i++){ const a = i / 10 * 6.283 - 1.571, r2 = (i % 2 ? 1.6 : 3.8) * k * .8; i ? g.lineTo(tx + Math.cos(a) * r2, ey2 + Math.sin(a) * r2) : g.moveTo(tx + Math.cos(a) * r2, ey2 + Math.sin(a) * r2); } g.closePath(); g.fill(); }
    /* chan de madeira */
    R(x, chan - 3, w, 6, '#b8865a'); R(x, chan - 3, w, 1, '#d8a878'); for (let xx = x + 5; xx < x + w; xx += 16 * k) R(xx, chan - 2, 1, 5, '#9a6a42');
    const sombra = (cx, rx2) => { g.fillStyle = 'rgba(70,40,20,.22)'; g.beginPath(); g.ellipse(cx, chan, rx2, 2.2 * k * .7, 0, 0, 7); g.fill(); };
    const trasQuen = q => S.anim && S.anim.lista.some(l => DI[l].quen === q);
    const avisa = q => !S.calma && !S.anim && S.conta === 1 && S.prox && DI[S.prox].quen === q && S.fase !== 'fin';
    L.cab = {};
    /* ---- Iris ---- */
    { const ix = x + w * .16, enviou = S.envT > 0 || (S.fase === 'fin' && S.fi >= frases.length), baixa = S.bat / N.bat <= .2;
      const o = {k, pisca: pisca(t, .3), bob: (t * 1.1 | 0) % 2 ? Math.round(k * .5) : 0};
      if (S.anim){ o.expr = 'berro'; o.fr = (t * 6 | 0) % 4; o.pose = 'brazoArriba'; o.bob = Math.abs(Math.sin(t * 14)) * k; }
      else if (enviou){ o.expr = 'risa'; o.fr = (t * 6 | 0) % 4; o.pose = 'victoria'; o.bob = Math.abs(Math.sin(t * 9)) * 2 * k; }
      else if (baixa){ o.expr = 'nervioso'; o.fr = (t * 5 | 0) % 4; }
      sombra(ix, 11 * k); const P = pers('iris', ix, chan, k * 1.08, o);
      L.cab.iris = [ix, P.Y + 1];
      if (!o.pose){ /* o móbil na man, coa pantalla acesa e o polgar teclexando */
        const kk = P.kk, px2 = P.X + 23 * kk, py2 = P.Y + (P.m.yL - 7) * kk;
        R(px2, py2, 5 * kk, 7 * kk, '#22222a'); R(px2 + .6 * kk, py2 + .6 * kk, 3.8 * kk, 5.4 * kk, '#9ae8d8'); R(px2 + .6 * kk, py2 + .6 * kk, 3.8 * kk, 1.2 * kk, '#1f6a5a');
        if (S.fase === 'libre' || S.fase === 'troca'){ const ph = (t * 7 | 0) % 3; R(px2 + (1 + ph) * kk, py2 + (3 + (ph % 2)) * kk, 1.4 * kk, 1.4 * kk, NPR.T.iris.skin); }
        g.fillStyle = 'rgba(154,232,216,.25)'; g.beginPath(); g.arc(px2 + 2.5 * kk, py2 + 2 * kk, 6 * kk, 0, 7); g.fill(); } }
    /* ---- trona de Atenea ---- */
    { const ax = x + w * .44, tro = chan - 20 * k, tras = trasQuen('atenea');
      sombra(ax, 13 * k);
      R(ax - 10 * k, tro - 26 * k, 20 * k, 26 * k, '#f2a8c0'); R(ax - 9 * k, tro - 25 * k, 18 * k, 3 * k, '#ffd0e0'); R(ax + 7 * k, tro - 24 * k, 2 * k, 22 * k, '#e090aa');
      for (let i = 0; i < 3; i++) R(ax - 6 * k + i * 5 * k, tro - 20 * k, 2 * k, 2 * k, '#ffffff');
      const o = {k: k * 1.1, pisca: pisca(t, 1.7), bob: Math.abs(Math.sin(t * (tras ? 12 : 3))) * (tras ? 2.5 : 1.2) * k};
      if (tras){ o.expr = 'risa'; o.fr = (t * 8 | 0) % 4; o.pose = 'brazoArriba'; }
      else if (S.calma){ o.expr = (t * 3 | 0) % 2 ? 'risa' : undefined; o.fr = (t * 6 | 0) % 2; }
      else if (avisa('atenea')){ o.expr = 'chisca'; }
      else if ((t % 7) > 5.6){ o.pose = 'saudo'; o.fr = (t * 6 | 0) % 2; o.expr = 'risa'; }
      const P = pers('atenea', ax, tro + 4 * k, o.k, o); L.cab.atenea = [ax, P.Y + 1];
      R(ax - 13 * k, tro - 2 * k, 26 * k, 4 * k, '#ffffff'); R(ax - 13 * k, tro + 2 * k, 26 * k, 1 * k, '#d8c8d0'); R(ax - 13 * k, tro - 2 * k, 26 * k, 1, '#ffffff');
      R(ax - 9 * k, tro + 2 * k, 2 * k, chan - tro - 2 * k, '#e8e0e4'); R(ax + 7 * k, tro + 2 * k, 2 * k, chan - tro - 2 * k, '#d8d0d4'); R(ax - 11 * k, chan - 2 * k, 22 * k, 1.5 * k, '#d8d0d4');
      /* iogur e culler: a culler vai á boca cando merenda */
      if (!tras){ R(ax - 4 * k, tro - 5 * k, 6 * k, 3 * k, '#f8f4ec'); R(ax - 3.5 * k, tro - 6 * k, 5 * k, 1.4 * k, '#ff9ac0'); }
      if (S.calma){ const up = (t * 3 | 0) % 2; R(ax + 3 * k, tro - (up ? 12 : 5) * k, 1.2 * k, 6 * k, '#c8c8d0'); R(ax + 2.4 * k, tro - (up ? 13 : 6) * k, 2.4 * k, 1.6 * k, '#f8f4ec'); }
      if (avisa('atenea') && (t * 4 | 0) % 2){ g.font = `900 ${Math.round(10 * k)}px "Baloo 2", system-ui`; g.fillStyle = '#e8303a'; g.textAlign = 'center'; g.fillText('!', ax + 9 * k, P.Y + 2 * k); g.textAlign = 'left'; } }
    /* ---- Leo na mesa ---- */
    { const lx = x + w * .66, tras = trasQuen('leo'), mt = chan - 24 * k;
      sombra(lx, 24 * k);
      /* cadeira (respaldo detrás de Leo) */ R(lx - 8 * k, mt - 16 * k, 16 * k, 3 * k, '#a8743a'); R(lx - 8 * k, mt - 16 * k, 2 * k, 16 * k, '#8a5a2a'); R(lx + 6 * k, mt - 16 * k, 2 * k, 16 * k, '#8a5a2a');
      const mira = ((t + 2) % 9) > 7.2;
      const o = {k: k * 1.08, pisca: pisca(t, 2.6), flip: mira, bob: Math.abs(Math.sin(t * (tras ? 14 : 2.2))) * (tras ? 2 : .8) * k, inclina: tras ? 0 : Math.sin(t * 1.4) * .025};
      if (tras){ o.expr = 'risa'; o.fr = (t * 8 | 0) % 4; o.pose = 'brazoArriba'; }
      else if (S.calma){ o.expr = (t * 3 | 0) % 2 ? 'risa' : undefined; o.fr = (t * 6 | 0) % 2; o.pose = 'brazoArriba'; }
      else if (avisa('leo')) o.expr = 'chisca';
      const P = pers('leo', lx, chan - 8 * k, o.k, o); L.cab.leo = [lx, P.Y + 1];
      if (tras){ /* a cera vai e vén */ const a = Math.sin(t * 22) * 2 * k; g.save(); g.translate(lx + 9 * k + a, P.Y + 10 * k); g.rotate(.5 + Math.sin(t * 22) * .3); R(-1 * k, -4 * k, 2 * k, 7 * k, '#2f7ae8'); R(-1 * k, -5 * k, 2 * k, 1.4 * k, '#a8c8ff'); g.restore(); }
      if (S.calma){ /* o bocadillo vai á boca */ const up = (t * 3 | 0) % 2; R(lx + 5 * k, P.Y + (up ? 14 : 18) * k, 8 * k, 3 * k, '#e8b060'); R(lx + 5 * k, P.Y + (up ? 15.5 : 19.5) * k, 8 * k, 1 * k, '#5cc04a'); }
      R(lx - 22 * k, mt, 44 * k, 4 * k, '#c88a4a'); R(lx - 22 * k, mt, 44 * k, 1.2 * k, '#e8b070'); R(lx - 22 * k, mt + 4 * k, 44 * k, 1.5 * k, '#8a5a2a');
      for (let i = 0; i < 4; i++) R(lx - 18 * k + i * 11 * k, mt + 1.6 * k, 6 * k, .6 * k, '#b07a40');
      R(lx - 19 * k, mt + 5 * k, 3 * k, chan - mt - 5 * k, '#9a6a3a'); R(lx + 16 * k, mt + 5 * k, 3 * k, chan - mt - 5 * k, '#8a5a2a');
      /* merenda: prato, vaso de zume, mazá e unha cunca que fumega */
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(lx - 9 * k, mt, 7 * k, 2 * k, 0, 0, 7); g.fill(); g.fillStyle = '#e8e0d8'; g.beginPath(); g.ellipse(lx - 9 * k, mt + .4 * k, 4.5 * k, 1.1 * k, 0, 0, 7); g.fill();
      if (!S.calma){ R(lx - 13 * k, mt - 3 * k, 8 * k, 2.5 * k, '#e8b060'); R(lx - 13 * k, mt - 1.5 * k, 8 * k, 1 * k, '#5cc04a'); R(lx - 12 * k, mt - 3 * k, 2 * k, .8 * k, '#f4cc80'); }
      R(lx + 4 * k, mt - 6 * k, 4 * k, 6 * k, 'rgba(255,255,255,.7)'); R(lx + 4.5 * k, mt - 4 * k + Math.sin(t * 2) * .3 * k, 3 * k, 4 * k, '#f8a830'); R(lx + 4.5 * k, mt - 5.5 * k, 1, 4 * k, 'rgba(255,255,255,.9)');
      g.fillStyle = '#e8303a'; g.beginPath(); g.arc(lx + 13 * k, mt - 2.5 * k, 2.6 * k, 0, 7); g.fill(); R(lx + 12 * k, mt - 4 * k, 1, 1, '#ff9a9a'); R(lx + 13 * k, mt - 6 * k, 1, 2 * k, '#5a3a22'); R(lx + 13.6 * k, mt - 6 * k, 1.6 * k, 1, '#4cb84a');
      R(lx - 21 * k, mt - 5 * k, 5 * k, 5 * k, '#4a78d8'); R(lx - 16 * k, mt - 4 * k, 1.5 * k, 3 * k, '#4a78d8'); R(lx - 21 * k, mt - 5 * k, 5 * k, 1, '#7aa0f0');
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1; for (let i = 0; i < 2; i++){ const fx = lx - 19.5 * k + i * 2 * k, ph = (t * 1.5 + i * .5) % 1; g.globalAlpha = 1 - ph; g.beginPath(); g.moveTo(fx, mt - 6 * k - ph * 8 * k); g.quadraticCurveTo(fx + 1.5 * k, mt - 8 * k - ph * 8 * k, fx, mt - 10 * k - ph * 8 * k); g.stroke(); } g.globalAlpha = 1;
      if (avisa('leo') && (t * 4 | 0) % 2){ g.font = `900 ${Math.round(10 * k)}px "Baloo 2", system-ui`; g.fillStyle = '#e8303a'; g.textAlign = 'center'; g.fillText('!', lx + 10 * k, P.Y + 2 * k); g.textAlign = 'left'; } }
    /* contador da seguinte trasnada, coa cara de quen a vai facer */
    if (!S.fin && S.fase !== 'fin'){
      const prox = S.conta, ix2 = x + w - 4, iy2 = y + h - 4, fs = Math.round(9 * Math.min(1.4, Math.max(1, k * .8)));
      g.font = `800 ${fs}px "Baloo 2", system-ui, sans-serif`; g.textAlign = 'right'; g.textBaseline = 'bottom';
      const txt = S.calma ? `Merendando: ${S.calma - (S.calma > N.calma ? 1 : 0)}` : `Trasnada en ${prox}`, tw = g.measureText(txt).width, quen = S.prox ? DI[S.prox].quen : 'atenea', fx = ix2 - tw - 10 - (S.calma ? 0 : fs + 4);
      const lat = !S.calma && prox <= 1 ? 1 + Math.abs(Math.sin(t * 8)) * .08 : 1;
      g.save(); g.translate(ix2, iy2); g.scale(lat, lat); g.translate(-ix2, -iy2);
      RR(fx, iy2 - fs - 6, ix2 - fx, fs + 5, 5, S.calma ? '#2a7a34' : prox <= 1 ? '#c8303a' : '#20306a'); g.fillStyle = '#fff4dc'; g.fillText(txt, ix2 - 5, iy2 - 2);
      if (!S.calma){ const cr = NPR.cara(quen), cs2 = fs + 3; g.drawImage(cr, fx + 2, iy2 - fs - 5, cs2 * 34 / 28, cs2); }
      g.restore(); g.textAlign = 'left';
    }
    g.restore();
    g.strokeStyle = '#4a2c20'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(x, y, w, h, 8); g.stroke();
  }
  function quebra(txt, max){ const pal = txt.split(' '), L2 = []; let l = ''; for (const p of pal){ const n = l ? l + ' ' + p : p; if (g.measureText(n).width > max && l){ L2.push(l); l = p; } else l = n; } if (l) L2.push(l); return L2; }
  function mobil(t){
    const {px, py, pw, ph} = L;
    const sx = S.sacude > 0 ? Math.sin(t * 80) * 2 : 0;
    g.save(); g.translate(sx, 0);
    R(px - 5, py + 40, 3, 18, '#2a2a34'); R(px - 5, py + 64, 3, 12, '#2a2a34'); R(px + pw + 2, py + 52, 3, 24, '#2a2a34');
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.roundRect(px - 1, py + 2, pw + 8, ph + 6, 14); g.fill();
    RR(px - 3, py - 3, pw + 6, ph + 6, 14, '#1e1e26'); RR(px - 1, py - 1, pw + 2, ph + 2, 12, '#3a3a46'); R(px + 8, py - 2, pw - 16, 1, '#5a5a68');
    RR(px, py, pw, ph, 10, '#ece4d8');
    /* barra de estado e cabeceira do grupo */
    g.save(); g.beginPath(); g.roundRect(px, py, pw, ph, 10); g.clip();
    { const hg = g.createLinearGradient(0, py, 0, py + 28); hg.addColorStop(0, '#24786a'); hg.addColorStop(1, '#1a5e50'); g.fillStyle = hg; g.fillRect(px, py, pw, 28); }
    RR(px + pw / 2 - 14, py + 1, 28, 6, 3, '#101016'); g.fillStyle = '#2a3a5a'; g.beginPath(); g.arc(px + pw / 2 + 8, py + 4, 1.6, 0, 7); g.fill();
    g.font = '700 8px "Atkinson Hyperlegible", system-ui, sans-serif'; g.fillStyle = '#d8f0e8'; g.textBaseline = 'top';
    g.fillText('18:' + String(10 + Math.min(49, Math.floor((N.bat - S.bat) * 49 / N.bat))).padStart(2, '0'), px + 8, py + 2);
    const pc = Math.max(0, S.bat / N.bat), bx2 = px + pw - 26; R(bx2, py + 3, 16, 7, '#d8f0e8'); R(bx2 + 16, py + 5, 2, 3, '#d8f0e8'); R(bx2 + 1, py + 4, 14, 5, '#1f6a5a');
    R(bx2 + 1, py + 4, Math.max(1, Math.round(14 * pc)), 5, pc <= .2 ? ((t * 3 | 0) % 2 ? '#ff5a4a' : '#ffb0a0') : pc <= .4 ? '#ffd23a' : '#7af0a0');
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(px + 15, py + 19, 6.5, 0, 7); g.fill(); g.fillStyle = '#2f7ae8'; g.beginPath(); g.arc(px + 15, py + 19, 4.5, 0, 7); g.fill(); R(px + 14, py + 15, 2, 2, '#d0ecff');
    g.font = '800 10px "Baloo 2", system-ui, sans-serif'; g.fillStyle = '#ffffff'; g.fillText('AGUADE', px + 25, py + 12);
    g.font = '600 7px "Atkinson Hyperlegible", system-ui, sans-serif'; g.fillStyle = '#bfe8dc'; g.fillText(S.fase === 'libre' || S.fase === 'troca' ? 'Iris está escribindo…' : 'grupo', px + 25, py + 21);
    /* chat: as dúas últimas enviadas e o que se está escribindo */
    const ch = L.chat; R(ch.x - 6, ch.y - 2, ch.w + 12, ch.h + 4, '#e4dccc');
    for (let yy = ch.y, j = 0; yy < ch.y + ch.h; yy += 12, j++) for (let xx = ch.x + (j % 2) * 8, i = 0; xx < ch.x + ch.w; xx += 16, i++){
      const k = (i * 7 + j * 3) % 5, c3 = '#d6cebe';   /* fondo do chat con motivos de Nadal: estreliñas, arbores, bolas e caramelos */
      if (k === 0){ R(xx, yy + 1, 3, 1, c3); R(xx + 1, yy, 1, 3, c3); } else if (k === 1){ R(xx + 1, yy, 1, 1, c3); R(xx, yy + 1, 3, 1, c3); R(xx - .5, yy + 2, 4, 1, c3); R(xx + 1, yy + 3, 1, 1, c3); }
      else if (k === 2){ R(xx + 1, yy, 1, 1, c3); R(xx, yy + 1, 3, 2, c3); } else if (k === 3){ R(xx, yy, 2, 1, c3); R(xx + 2, yy + 1, 1, 3, c3); } }
    const fs = Math.max(8, Math.min(10, L.cs * .26));
    g.font = `700 ${fs}px "Atkinson Hyperlegible", system-ui, sans-serif`; g.textBaseline = 'top';
    const lh = fs + 2;
    /* caixa de escribir */
    const f = frases[S.fi] || '', escrito = f.slice(0, S.pos), cur = (t * 2 | 0) % 2 ? '|' : ' ';
    const lin = quebra(escrito + S.lixo + cur, ch.w - 20), ih = Math.min(3, Math.max(1, lin.length)) * lh + 6, iy = ch.y + ch.h - ih;
    RR(ch.x, iy, ch.w - 16, ih, 8, '#ffffff');
    const vis = lin.slice(-3); let yy = iy + 3;
    for (const l of vis){ let xx = ch.x + 5;
      if (S.lixo && l === vis[vis.length - 1]){ const i = l.lastIndexOf(S.lixo); if (i >= 0){ g.fillStyle = '#2a1a12'; g.fillText(l.slice(0, i), xx, yy); xx += g.measureText(l.slice(0, i)).width; g.fillStyle = '#d0302a'; g.fillText(S.lixo, xx, yy); xx += g.measureText(S.lixo).width; g.fillStyle = '#2a1a12'; g.fillText(l.slice(i + S.lixo.length), xx, yy); yy += lh; continue; } }
      g.fillStyle = !escrito && !S.lixo ? '#a89888' : '#2a1a12'; g.fillText(!escrito && !S.lixo && S.fi < frases.length ? 'Mensaxe…' : l, xx, yy); yy += lh; }
    g.fillStyle = '#2aa84a'; g.beginPath(); g.arc(ch.x + ch.w - 7, iy + ih - 7, 7, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(ch.x + ch.w - 10, iy + ih - 11); g.lineTo(ch.x + ch.w - 3, iy + ih - 7); g.lineTo(ch.x + ch.w - 10, iy + ih - 3); g.lineTo(ch.x + ch.w - 8.5, iy + ih - 7); g.closePath(); g.fill();
    /* globos enviados (de abaixo cara arriba) */
    let by = iy - 3;
    for (let i = S.chat.length - 1; i >= 0 && by > ch.y + 4; i--){
      const m = S.chat[i], cab = m.en ? lh : 0, L3 = quebra(m.txt, ch.w * .78 - 10), bh = L3.length * lh + 12 + cab, bw = Math.min(ch.w * .82, Math.max(...L3.map(l => g.measureText(l).width)) + 14, m.en ? 50 : 0);
      const bx3 = m.en ? ch.x : ch.x + ch.w - bw; by -= bh + 3; if (by < ch.y - 2) break;
      const nov = i === S.chat.length - 1 && S.envT > 0 ? Math.min(1, (1.2 - S.envT) * 5) : 1;
      g.globalAlpha = nov; const sube = (1 - nov) * 10; by += sube;
      if (m.en){ RR(bx3, by, bw, bh, 7, '#ffffff'); R(bx3 - 2, by + bh - 6, 6, 4, '#ffffff'); g.fillStyle = m.quen[1]; g.font = `900 ${fs - 1}px "Atkinson Hyperlegible", system-ui, sans-serif`; g.fillText(m.quen[0], bx3 + 6, by + 4); g.font = `700 ${fs}px "Atkinson Hyperlegible", system-ui, sans-serif`;
        g.fillStyle = '#20301a'; L3.forEach((l, j) => g.fillText(l, bx3 + 6, by + 4 + cab + j * lh)); }
      else { RR(bx3, by, bw, bh, 7, '#d6f5c4'); R(bx3 + bw - 4, by + bh - 6, 6, 4, '#d6f5c4');
        g.fillStyle = '#20301a'; L3.forEach((l, j) => g.fillText(l, bx3 + 6, by + 4 + j * lh));
        g.font = '700 7px "Atkinson Hyperlegible", system-ui, sans-serif'; g.fillStyle = '#3a9ae8'; g.fillText('✓✓', bx3 + bw - 15, by + bh - 9); g.font = `700 ${fs}px "Atkinson Hyperlegible", system-ui, sans-serif`; }
      g.globalAlpha = 1; by -= sube;
    }
    if (!S.enviadas.length && by > ch.y + 10){ g.fillStyle = '#8a7a68'; g.font = '700 8px "Atkinson Hyperlegible", system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(`Faltan ${frases.length} mensaxes por enviar`, ch.x + ch.w / 2, ch.y + 4); g.textAlign = 'left'; }
    /* botóns dos comodíns (só en «Batería infinita»), no alto do chat */
    if (ST){ L.comBtn = []; let bx4 = px + pw * .44; for (const k of ['abanear', 'aviao', 'arbore', 'merenda']){ const n = S.com[k], r4 = 9, by4 = py + 18, on = n > 0, pul = on && S.fase === 'libre' ? 1 + .06 * Math.sin(t * 5) : 1;
        L.comBtn.push({k, x: bx4, y: by4, r: r4}); g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.arc(bx4, by4 + 1.5, r4 * pul, 0, 7); g.fill();
        g.fillStyle = on ? ({abanear: '#ffd23a', aviao: '#7ac8ff', arbore: '#7ad88a', merenda: '#f0b878'})[k] : '#cfc6b6'; g.beginPath(); g.arc(bx4, by4, r4 * pul, 0, 7); g.fill(); g.strokeStyle = on ? '#ffffff' : '#b8ae9c'; g.lineWidth = 1.5; g.stroke();
        g.globalAlpha = on ? 1 : .45; g.font = `${Math.round(11 * pul)}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(COM[k].ic, bx4, by4 + .5); g.globalAlpha = 1;
        g.fillStyle = on ? '#e8303a' : '#9a907e'; g.beginPath(); g.arc(bx4 + 8, by4 - 7, 4.6, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.font = '900 7px system-ui'; g.fillText(n, bx4 + 8, by4 - 6.6); g.textBaseline = 'top'; g.textAlign = 'left'; bx4 += 24; } }
    /* taboleiro */
    const cs = L.cs, bw2 = cs * COLS, bh2 = cs * FILAS;
    RR(L.bx - 4, L.by - 4, bw2 + 8, bh2 + 8, 9, '#8a6a4a'); RR(L.bx - 3, L.by - 3, bw2 + 6, bh2 + 6, 8, '#c8a87a');
    { const fg = g.createLinearGradient(0, L.by, 0, L.by + bh2); fg.addColorStop(0, '#fbf5e8'); fg.addColorStop(1, '#efe2c8'); g.fillStyle = fg; g.fillRect(L.bx, L.by, bw2, bh2); }
    for (let r = 0; r < FILAS; r++) for (let c = 0; c < COLS; c++){ const xx = L.bx + c * cs, yy = L.by + r * cs;
      /* casiñas redondeadas con relevo: luz arriba, sombra abaixo */
      RR(xx + 1.5, yy + 1.5, cs - 3, cs - 3, cs * .18, (r + c) % 2 ? 'rgba(214,186,140,.34)' : 'rgba(255,255,255,.55)');
      RR(xx + 1.5, yy + cs - 3.5, cs - 3, 2, 1, 'rgba(150,110,60,.18)'); RR(xx + 3, yy + 2, cs - 6, 1.4, 1, 'rgba(255,255,255,.6)'); }
    /* grilanda de Nadal no marco do taboleiro, con luces que pestanexan */
    { g.strokeStyle = '#2a6a3a'; g.lineWidth = 2.2; g.beginPath(); for (let x = L.bx - 4; x <= L.bx + bw2 + 4; x += 3) g.lineTo(x, L.by - 4 + Math.abs(Math.sin((x - L.bx) / (cs * .9))) * 3); g.stroke();
      for (let x = L.bx + cs * .45, i = 0; x < L.bx + bw2; x += cs * .9, i++){ const y = L.by - 2 + Math.abs(Math.sin((x - L.bx) / (cs * .9))) * 3, on = ((t * 2.4 | 0) + i) % 3; g.fillStyle = on ? ['#ff4a3a', '#ffd34d', '#5fd8ff', '#ff7ad0', '#7ae08a'][i % 5] : '#8a8a90'; g.beginPath(); g.ellipse(x, y, 1.6, 2.2, 0, 0, 7); g.fill(); if (on){ g.fillStyle = 'rgba(255,240,190,.35)'; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); } }
      for (const sx4 of [L.bx - 5, L.bx + bw2 + 5]){ g.fillStyle = '#e8303a'; g.beginPath(); g.arc(sx4, L.by - 3, 3, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(sx4 - 1.5, L.by - 5, 1.4, 1.4); } }
    /* sen tempo: as columnas case cheas avisan en vermello e unha barriña indica cando cae a seguinte tanda */
    if (ST){ for (let c = 0; c < COLS; c++){ const h2 = grade.filter(L2 => L2[c]).length; if (h2 >= FILAS || S.cheo === -2){ const a = (S.cheo === -2 ? .4 : .2) + .15 * Math.sin(t * 8); g.fillStyle = `rgba(255,60,60,${a})`; g.beginPath(); g.roundRect(L.bx + c * cs + 1, L.by + 1, cs - 2, cs * 1.4, 4); g.fill(); } }
      const tot = S.caidas ? intervalo() : 3.5, q = S.aviaoT > 0 ? S.aviaoT / 12 : Math.max(0, Math.min(1, S.caT / tot));
      RR(L.bx + 2, L.by + 1.5, bw2 - 4, 3, 1.5, 'rgba(90,60,30,.25)'); RR(L.bx + 2, L.by + 1.5, Math.max(3, (bw2 - 4) * q), 3, 1.5, S.aviaoT > 0 ? '#5ab0ff' : q < .3 ? '#ff6a4a' : '#5ac86a');
      if (S.aviaoT > 0){ const ax = L.bx + ((t * .35) % 1) * (bw2 + 40) - 20, ay = L.by + bh2 * .18 + Math.sin(t * 3) * 4; g.globalAlpha = .85; g.font = '16px system-ui'; g.textAlign = 'center'; g.fillText('✈️', ax, ay); g.fillStyle = 'rgba(255,255,255,.6)'; for (let k = 1; k < 6; k++) g.fillRect(ax - 10 - k * 6, ay + 6, 3, 1.2); g.globalAlpha = 1; g.textAlign = 'left'; }
      /* fichas pantasma onde vai caer a seguinte tanda */
      if (S.proxC && q < .6 && !(S.aviaoT > 0)) for (const c of S.proxC){ const hh = grade.filter(L2 => L2[c]).length; if (hh >= FILAS) continue; const r = FILAS - 1 - hh, a = (.6 - q) / .6 * (.45 + .25 * Math.sin(t * 9));
        g.globalAlpha = a; g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; g.setLineDash([3, 2]); g.beginPath(); g.roundRect(L.bx + c * cs + 3, L.by + r * cs + 3, cs - 6, cs - 6, 6); g.stroke(); g.setLineDash([]);
        g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(L.bx + c * cs + cs / 2 - 4, L.by + r * cs + cs * .38); g.lineTo(L.bx + c * cs + cs / 2 + 4, L.by + r * cs + cs * .38); g.lineTo(L.bx + c * cs + cs / 2, L.by + r * cs + cs * .62); g.fill(); g.globalAlpha = 1; }
      /* festa: marco co arco da vella que xira; perigo: latexo vermello */
      if (S.festaT > 0){ const gr2 = g.createConicGradient ? g.createConicGradient(t * 3, L.bx + bw2 / 2, L.by + bh2 / 2) : null; if (gr2){ ['#ff4a4a', '#ffb02a', '#ffe23a', '#5ad86a', '#3aa8ff', '#a86aff', '#ff4a4a'].forEach((k, i) => gr2.addColorStop(i / 6, k)); g.strokeStyle = gr2; } else g.strokeStyle = '#ff7ad0';
        g.lineWidth = 3.5; g.beginPath(); g.roundRect(L.bx - 2, L.by - 2, bw2 + 4, bh2 + 4, 8); g.stroke(); g.fillStyle = '#ffffff'; g.font = '900 9px system-ui'; g.textAlign = 'right'; g.fillText(`FESTA ×2 · ${Math.ceil(S.festaT)}`, L.bx + bw2 - 3, L.by + 6); g.textAlign = 'left'; }
      else if (S.racha > 0){ for (let k = 0; k < 6; k++){ g.fillStyle = k < S.racha ? '#ff9a3a' : 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(L.bx + bw2 - 6 - k * 7, L.by + 9, 2.4, 0, 7); g.fill(); } }
      if (S.perigo && S.festaT <= 0){ const a = .18 + .14 * Math.max(0, Math.sin(t * 7)); g.strokeStyle = `rgba(255,40,40,${a * 2})`; g.lineWidth = 4; g.beginPath(); g.roundRect(L.bx - 2, L.by - 2, bw2 + 4, bh2 + 4, 8); g.stroke(); }
      if (S.nivelT > 0){ const k = S.nivelT / 1.6, sc = 1 + (1 - k) * .3; g.globalAlpha = Math.min(1, k * 2); g.save(); g.translate(L.bx + bw2 / 2, L.by + bh2 * .45); g.scale(sc, sc); g.fillStyle = 'rgba(42,26,18,.75)'; g.beginPath(); g.roundRect(-60, -16, 120, 32, 10); g.fill();
        g.fillStyle = '#ffd23a'; g.font = '900 18px "Baloo 2", system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`NIVEL ${S.nivelST} 🔥`, 0, 1); g.restore(); g.globalAlpha = 1; g.textAlign = 'left'; g.textBaseline = 'top'; }
      if (q < .3 && S.fase === 'libre' && !(S.aviaoT > 0)){ g.fillStyle = 'rgba(255,255,255,.7)'; for (let c = 0; c < COLS; c++) if ((c + (t * 6 | 0)) % 3 === 0){ g.beginPath(); g.moveTo(L.bx + c * cs + cs / 2 - 3, L.by + 3); g.lineTo(L.bx + c * cs + cs / 2 + 3, L.by + 3); g.lineTo(L.bx + c * cs + cs / 2, L.by + 7); g.fill(); } } }
    /* reflexo suave que percorre o cristal */
    { const ph2 = (t * .12) % 1.6 - .3, rx2 = L.bx + ph2 * bw2; g.save(); g.beginPath(); g.rect(L.bx, L.by, bw2, bh2); g.clip(); g.fillStyle = 'rgba(255,255,255,.05)'; g.beginPath(); g.moveTo(rx2, L.by); g.lineTo(rx2 + 26, L.by); g.lineTo(rx2 - 30, L.by + bh2); g.lineTo(rx2 - 56, L.by + bh2); g.fill(); g.restore(); }
    g.save(); g.beginPath(); g.rect(L.bx, L.by, bw2, bh2); g.clip();
    if (S.sel){ const [r, c] = S.sel; R(L.bx + c * cs, L.by + r * cs, cs, cs, 'rgba(255,190,40,.4)'); }
    const pista = S.pista && (t * 2.5 | 0) % 2 ? S.pista : null;
    for (let r = 0; r < FILAS; r++) for (let c = 0; c < COLS; c++){
      const p = grade[r][c]; if (!p) continue;
      let sc = 1; if (p.morre) sc = p.morre / .2; if (p.nace) sc = 1 + Math.sin((.35 - p.nace) / .35 * Math.PI) * .35;
      if (pista && pista.some(([a, b]) => a === r && b === c)) sc *= 1.12;
      const sel = S.sel && S.sel[0] === r && S.sel[1] === c, ph = t + r * .37 + c * .61, quieta = S.fase === 'libre' && !p.morre;
      let sx2 = 1, sy2 = 1, rot = 0, dy = 0;
      if (p.aterra > 0){ const a = p.aterra / .14; sx2 = 1 + a * .14; sy2 = 1 - a * .16; dy = a * cs * .06; }
      if (quieta && !p.cub && !p.cera){
        const nm = icos[p.t], ci = (ph * .45) % 3.2, enRafaga = ci < .9;
        if (nm === 'chave') rot = Math.sin(ph * 2) * .12;
        else if (nm === 'gorro' || nm === 'panal') rot = Math.sin(ph * 1.7) * .07;
        else if (nm === 'coche' && enRafaga) dy -= Math.abs(Math.sin(ci * 7)) * cs * .04;
        else if (nm === 'vino') rot = Math.sin(ph * 1.5) * .06;
        else if (nm === 'necora' && enRafaga) sx2 *= 1 + Math.sin(ci * 14) * .04;
        else if (nm === 'chat' && enRafaga) { sx2 *= 1 + Math.abs(Math.sin(ci * 6)) * .05; sy2 = sx2; }
        else if (nm === 'lapis') rot = Math.sin(ph * 2.6) * .08;
        else if (p.t >= 6) rot = Math.sin(ph * 2) * .08;
        p.fr = enRafaga || nm === 'moeda' && ci < 1.6 ? ((ph * 9) | 0) % 4 : 0;
      }
      if (sel){ const b = 1 + Math.abs(Math.sin(t * 7)) * .1; sx2 *= b; sy2 *= b; }
      const im = pezaS(p.t, quieta && !p.cub && !p.cera ? p.fr || 0 : 0), m = cs * .05, s = (cs - 2 * m) * sc, cx = L.bx + p.x * cs + cs / 2, cy = L.by + p.y * cs + cs / 2 + dy;
      if (p.t >= 6){ const gl = .22 + Math.sin(t * 4) * .08; g.fillStyle = `rgba(255,240,160,${gl})`; g.beginPath(); g.arc(cx, cy, cs * .52, 0, 7); g.fill();
        g.strokeStyle = 'rgba(255,248,200,.6)'; g.lineWidth = 1.2; for (let i = 0; i < 4; i++){ const a = t * 1.5 + i * 1.571; g.beginPath(); g.moveTo(cx + Math.cos(a) * cs * .3, cy + Math.sin(a) * cs * .3); g.lineTo(cx + Math.cos(a) * cs * .48, cy + Math.sin(a) * cs * .48); g.stroke(); } }
      if (sel){ g.strokeStyle = '#e8900a'; g.lineWidth = 2.5; g.beginPath(); g.roundRect(L.bx + c * cs + 2, L.by + r * cs + 2, cs - 4, cs - 4, 6); g.stroke(); }
      if (!p.morre){ g.fillStyle = 'rgba(110,70,30,.2)'; g.beginPath(); g.ellipse(cx, cy + s * .42 - dy * .5, s * .34 * sx2, s * .09, 0, 0, 7); g.fill(); }
      g.save(); g.translate(cx, cy + s / 2); g.rotate(rot); g.scale(sx2, sy2); g.drawImage(im, Math.round(-s / 2), Math.round(-s), Math.round(s), Math.round(s)); g.restore();
      /* brillos propios: a estrela escintila, a gota reflicte, o globo escribe */
      if (quieta && !p.cub){
        const nm = icos[p.t];
        if ((nm === 'moeda' || nm === 'vino' || nm === 'camara') && ((ph * 1.3) % 3) < .25){ const a = ((ph * 1.3) % 3) / .25, sx3 = cx + s * .26, sy3 = cy - s * .3; g.fillStyle = `rgba(255,255,255,${1 - Math.abs(a - .5) * 2})`; R(sx3 - .5, sy3 - 3, 1.2, 6, g.fillStyle); R(sx3 - 3, sy3 - .5, 6, 1.2, g.fillStyle); }
        if (nm === 'necora' && ((ph * .7) % 4) < .5){ const a = ((ph * .7) % 4) / .5; g.fillStyle = `rgba(200,235,255,${.8 - a * .6})`; g.beginPath(); g.arc(cx + s * .1, cy - s * .35 - a * s * .3, 1.6 + a, 0, 7); g.fill(); }
      }
      if (p.sp === 'h' || p.sp === 'v'){ const br = (t * 6 | 0) % 2 ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.7)';
        for (const o of [-.22, 0, .22]){ if (p.sp === 'h') R(cx - s / 2, cy + o * s - 1, s, 2, br); else R(cx + o * s - 1, cy - s / 2, 2, s, br); }
        g.font = `800 ${Math.round(cs * .22)}px "Baloo 2", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#20306a'; g.fillText('Shhh', cx, cy + s * .42); g.textAlign = 'left'; g.textBaseline = 'top'; }
      if (p.cera){ g.strokeStyle = ['#e8303a', '#2f7ae8', '#3aa04a'][(r + c) % 3]; g.lineWidth = Math.max(2, cs * .09); g.lineCap = 'round'; g.beginPath();
        for (let i = 0; i <= 5; i++){ const xx = cx - s * .42 + i * s * .17, yy = cy + (i % 2 ? -1 : 1) * s * .3; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); g.lineCap = 'butt'; }
      if (p.cub){ g.fillStyle = 'rgba(250,246,238,.95)'; g.strokeStyle = '#c8a8a0'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, cy - cs * .04, cs * .44, cs * .36, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(250,246,238,.95)';
        for (const [dx, h2] of [[-.25, .3], [.05, .42], [.3, .26]]){ R(cx + dx * cs - cs * .06, cy, cs * .12, cs * h2, 'rgba(250,246,238,.93)'); g.beginPath(); g.arc(cx + dx * cs, cy + cs * h2, cs * .06, 0, 7); g.fill(); }
        R(cx - cs * .2, cy - cs * .22, cs * .14, cs * .06, '#ffffff'); g.fillStyle = 'rgba(255,154,192,.6)'; g.beginPath(); g.arc(cx + cs * .12, cy - cs * .1, cs * .07, 0, 7); g.fill(); }
    }
    for (const q of raias){ const a = Math.max(0, Math.min(1, q.t / .35)); g.globalAlpha = Math.min(1, a);
      if (q.e){ const [r, c] = q.e, cx = L.bx + (c + .5) * cs, cy = L.by + (r + .5) * cs; g.strokeStyle = '#7af0a0'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, (1 - a) * cs * 5 + cs * .3, 0, 7); g.stroke(); }
      else if (q.r != null) R(L.bx, L.by + q.r * cs + cs * .35, bw2, cs * .3, '#ffffff'); else R(L.bx + q.c * cs + cs * .35, L.by, cs * .3, bh2, '#ffffff'); }
    g.globalAlpha = 1;
    for (const q of S.parts){ const a = Math.max(0, q.t / q.t0); g.globalAlpha = a;
      if (q.anel){ g.strokeStyle = q.cor; g.lineWidth = 2 * a + .5; g.beginPath(); g.arc(L.bx + q.x * cs, L.by + q.y * cs, cs * (.2 + (1 - a) * .45), 0, 7); g.stroke(); }
      else if (q.cora){ const x = L.bx + q.x * cs, y = L.by + q.y * cs, z = 2.4 + a; g.fillStyle = q.cor; g.beginPath(); g.arc(x - z * .5, y, z * .6, 0, 7); g.arc(x + z * .5, y, z * .6, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - z * 1.1, y + .3); g.lineTo(x, y + z * 1.4); g.lineTo(x + z * 1.1, y + .3); g.fill(); }
      else { const z = 2 + a * 1.5; R(L.bx + q.x * cs - z / 2, L.by + q.y * cs - z / 2, z, z, q.cor); } } g.globalAlpha = 1;
    /* frecha da pista entre as dúas pezas */
    if (S.pista && S.fase === 'libre'){ const [[r1, c1], [r2, c2]] = S.pista, mx = L.bx + ((c1 + c2) / 2 + .5) * cs, my = L.by + ((r1 + r2) / 2 + .5) * cs, o = Math.sin(t * 8) * 2;
      g.fillStyle = '#ffe680'; g.strokeStyle = '#4a2c20'; g.lineWidth = 1.5; g.beginPath();
      if (r1 === r2){ g.moveTo(mx - 6 + o, my - 5); g.lineTo(mx + 6 + o, my); g.lineTo(mx - 6 + o, my + 5); } else { g.moveTo(mx - 5, my - 6 + o); g.lineTo(mx, my + 6 + o); g.lineTo(mx + 5, my - 6 + o); }
      g.closePath(); g.fill(); g.stroke(); }
    /* puntos que soben e o aviso de encadeamento */
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const f of S.flot){ const a = Math.min(1, f.t / .4), up = (1 - f.t / f.t0) * cs * .9; g.globalAlpha = a; g.font = `900 ${Math.round(f.big ? cs * .55 : cs * .32)}px "Baloo 2", system-ui, sans-serif`;
      g.lineWidth = 3; g.strokeStyle = '#2a1a3a'; g.strokeText(f.txt, f.x, f.y - up); g.fillStyle = f.cor || '#fff4a0'; g.fillText(f.txt, f.x, f.y - up); }
    g.globalAlpha = 1; g.textAlign = 'left'; g.textBaseline = 'top';
    g.restore();
    /* notificación de WhatsApp que tapa as filas de arriba */
    const nr = notifRect();
    if (nr){ const n = S.notif, m = n.m;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.roundRect(nr.x + 1, nr.y + 3, nr.w, nr.h, 10); g.fill();
      RR(nr.x, nr.y, nr.w, nr.h, 10, '#fbfaf6'); RR(nr.x, nr.y, nr.w, 13, 10, '#e8f6ec'); R(nr.x, nr.y + 8, nr.w, 5, '#e8f6ec');
      g.fillStyle = '#2ec25a'; g.beginPath(); g.arc(nr.x + 9, nr.y + 6.5, 3.5, 0, 7); g.fill(); R(nr.x + 7.5, nr.y + 5.5, 3, 2, '#ffffff');
      g.font = '700 7px "Atkinson Hyperlegible", system-ui, sans-serif'; g.fillStyle = '#3a6a4a'; g.textBaseline = 'top'; g.fillText('MENSAXE NOVA · agora', nr.x + 16, nr.y + 3);
      const av = Math.min(26, nr.h - 22), ax = nr.x + 6, ay = nr.y + 16;
      g.save(); g.beginPath(); g.arc(ax + av / 2, ay + av / 2, av / 2, 0, 7); g.clip(); R(ax, ay, av, av, '#cfe8f8');
      if (n.id === 'xefe'){ R(ax + av * .22, ay + av * .45, av * .56, av * .36, '#6a4a2a'); R(ax + av * .38, ay + av * .35, av * .24, av * .12, '#4a3020'); R(ax + av * .22, ay + av * .58, av * .56, av * .05, '#c9a24a'); }
      else { const cr = NPR.cara(n.id); g.drawImage(cr, ax - av * .12, ay + av * .02, av * 1.24, av * 1.24 * 28 / 34); }
      g.restore(); g.strokeStyle = '#2ec25a'; g.lineWidth = 1.5; g.beginPath(); g.arc(ax + av / 2, ay + av / 2, av / 2, 0, 7); g.stroke();
      const tx = ax + av + 6, tw = nr.w - (tx - nr.x) - 6;
      g.font = '800 10px "Baloo 2", system-ui, sans-serif'; g.fillStyle = '#1a2a1e'; g.fillText(m.nome, tx, ay - 2);
      const fs2 = Math.max(8, Math.min(9.5, L.cs * .3)); g.font = `700 ${fs2}px "Atkinson Hyperlegible", system-ui, sans-serif`; g.fillStyle = '#2a3a2e';
      quebra(m.txt, tw).slice(0, Math.max(2, Math.floor((nr.h - 30) / (fs2 + 1.5)))).forEach((l, i) => g.fillText(l, tx, ay + 10 + i * (fs2 + 1.5)));
      g.font = '700 7px "Atkinson Hyperlegible", system-ui, sans-serif'; g.textAlign = 'right'; g.fillStyle = n.t < n.bloq ? '#c8302a' : '#5a8a6a';
      g.fillText(n.t < n.bloq ? 'Agarda…' : 'Toca para pechar', nr.x + nr.w - 8, nr.y + nr.h - 10); g.textAlign = 'left';
      R(nr.x + 10, nr.y + nr.h - 3, (nr.w - 20) * (1 - n.t / n.dur), 1.5, '#2ec25a'); }
    /* número de mensaxes sen ler na cabeceira */
    if (S.lidos){ g.fillStyle = '#ff5a4a'; g.beginPath(); g.arc(px + pw - 40, py + 19, 5.5, 0, 7); g.fill(); g.font = '800 8px "Baloo 2", system-ui'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(S.lidos), px + pw - 40, py + 19.5); g.textAlign = 'left'; g.textBaseline = 'top'; }
    g.restore(); g.restore();
  }
  function voos(t){
    for (const v of S.voos){ if (v.t < 0) continue; const q = Math.min(1, v.t / v.dur), [x1, y1] = celXY(v.r, v.c), tx = x1 + L.cs / 2, ty = y1 + L.cs / 2;
      const x = v.x0 + (tx - v.x0) * q, y = v.y0 + (ty - v.y0) * q - Math.sin(q * Math.PI) * 40;
      if (v.img === 'galleta'){ const im = pezaS(-1), s = L.cs * .7; g.save(); g.translate(x, y); g.rotate(q * 9); g.drawImage(im, -s / 2, -s / 2, s, s); g.restore(); }
      else if (v.img === 'man'){ /* a man de Atenea que baralla */ const s = L.cs * 1.1, yy = y + Math.sin(t * 20) * 2; R(x - s * .3, yy - s * .15, s * .6, s * .5, '#f9dac2'); for (let i = 0; i < 4; i++) R(x - s * .3 + i * s * .16, yy - s * .4, s * .12, s * .3, '#f9dac2'); R(x - s * .45, yy, s * .18, s * .25, '#f9dac2'); g.strokeStyle = '#c8907a'; g.lineWidth = 1; g.strokeRect(x - s * .3, yy - s * .15, s * .6, s * .5); }
      else if (v.cor === '#f8f4ec'){ /* pinga de iogur con rastro */
        for (let i = 1; i <= 4; i++){ const q2 = Math.max(0, q - i * .05), x2 = v.x0 + (tx - v.x0) * q2, y2 = v.y0 + (ty - v.y0) * q2 - Math.sin(q2 * Math.PI) * 40; g.fillStyle = `rgba(248,244,236,${.6 - i * .12})`; g.beginPath(); g.arc(x2, y2, L.cs * (.14 - i * .02), 0, 7); g.fill(); }
        g.fillStyle = v.cor; g.beginPath(); g.ellipse(x, y, L.cs * .2, L.cs * .16, q * 3, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - 2, y - 2, L.cs * .07, 0, 7); g.fill(); g.fillStyle = '#ff9ac0'; g.beginPath(); g.arc(x + 2, y + 1, L.cs * .04, 0, 7); g.fill(); }
      else { /* cera que xira no aire */ g.save(); g.translate(x, y); g.rotate(q * 12); R(-L.cs * .07, -L.cs * .22, L.cs * .14, L.cs * .44, v.cor); R(-L.cs * .07, -L.cs * .22, L.cs * .14, L.cs * .08, '#ffffff'); R(-L.cs * .07, L.cs * .12, L.cs * .14, L.cs * .04, 'rgba(0,0,0,.3)'); g.restore(); }
    }
  }
  function debuxar(t){
    g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false;
    R(0, 0, VW, H, '#5a9a4a');
    for (let y = 0; y < H; y += 12) for (let x = ((y / 12) % 2) * 12; x < VW; x += 24) R(x, y, 12, 12, '#64a654');
    cociña(t); mobil(t); voos(t);
    /* globos sobre as cabezas */
    const pon = (q, x, y) => { const el = FALA[q]; if (el){ const cw = lenzo.clientWidth || 300, bw = el.offsetWidth / 2 + 4; el.style.left = Math.max(bw, Math.min(cw - bw, x / VW * cw)) + 'px'; el.style.top = Math.max(9, y / H * 100) + '%'; } };
    const [ix, iy] = NENO.iris(), [ax, ay] = NENO.atenea(), [lx, ly] = NENO.leo();
    pon('iris', ix + 10, iy); pon('atenea', ax, ay); pon('leo', lx, ly);
    separa();
  }

  /* os globos visibles non se pisan: o que choca sobe por enriba do outro (ou vai ao lado se non hai sitio) */
  function separa(){
    const cw = lenzo.clientWidth || 300, ch = lenzo.clientHeight || 500;
    const act = Object.values(FALA).filter(el => el.classList.contains('on') || el._t > -.25).map(el => ({el, w: el.offsetWidth, h: el.offsetHeight, x: parseFloat(el.style.left) || 0, y: (parseFloat(el.style.top) || 0) / 100 * ch}));
    act.sort((a, b) => b.y - a.y);
    const feitos = [];
    for (const b of act){
      for (let it = 0; it < 6; it++){
        const choca = feitos.find(a => Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 3 && Math.abs((a.y - a.h / 2) - (b.y - b.h / 2)) < (a.h + b.h) / 2 + 2);
        if (!choca) break;
        const ny = choca.y - choca.h - 3;
        if (ny - b.h > 2) b.y = ny;
        else { b.x = b.x < choca.x ? choca.x - (choca.w + b.w) / 2 - 4 : choca.x + (choca.w + b.w) / 2 + 4; b.x = Math.max(b.w / 2 + 4, Math.min(cw - b.w / 2 - 4, b.x)); }
      }
      b.el.style.left = b.x + 'px'; b.el.style.top = Math.max(b.h + 2, b.y) / ch * 100 + '%'; feitos.push(b);
    }
  }
  /* ================= encaixar, bucle e final ================= */
  const encaixar = () => {
    let w = pant.clientWidth, h = pant.clientHeight;
    if (!document.body.classList.contains('xogando') || !w || !h){ w = 300; h = 520; }
    let nw, nh;
    if (w / h > 1){ nh = 380; nw = Math.round(Math.max(420, Math.min(820, nh * w / h))); }
    else { nw = 300; nh = Math.round(Math.max(470, Math.min(640, nw * h / w))); }
    if (nw !== VW || nh !== H){ VW = nw; H = nh; cv.width = VW * 2; cv.height = H * 2; cv.style.aspectRatio = VW + '/' + H; }
    dispon();
    if (document.body.classList.contains('xogando') && pant.clientWidth){ const lw = Math.min(pant.clientWidth, pant.clientHeight * VW / H); lenzo.style.width = Math.floor(lw) + 'px'; lenzo.style.height = Math.floor(lw * H / VW) + 'px'; }
    else lenzo.style.width = lenzo.style.height = '';
  };
  const roP = new ResizeObserver(encaixar); roP.observe(pant); addEventListener('resize', encaixar); encaixar();
  let pausa = false; const vis = () => { pausa = document.hidden; }; document.addEventListener('visibilitychange', vis);
  function rematar(ok){
    if (S.fin) return; S.fin = true; limpar();
    if (ST){ const pts = Math.round(S.pts); let mel = 0; try { mel = +localStorage.getItem(MELLOR_ST) || 0; } catch (e){} const nova2 = pts > mel; if (nova2) try { localStorage.setItem(MELLOR_ST, pts); } catch (e){}
      api.fin({ok: false, titulo: 'O móbil encheuse de fichas!', detalle: [`Puntos: ${pts}`, `Mensaxes enviadas: ${S.enviadas.length}` + (S.roldas ? ` (${S.roldas} felicitación${S.roldas > 1 ? 's' : ''} completa${S.roldas > 1 ? 's' : ''})` : ''), `Caídas de fichas aguantadas: ${S.caidas}`, nova2 ? 'Nova mellor marca neste dispositivo! 🏆' : `Mellor marca neste dispositivo: ${mel}`, 'Modo batería infinita: non conta para o marcador familiar']}); return; }
    if (!ok){ api.fin({ok: false, titulo: 'O móbil de Iris apagouse!', detalle: [`Mensaxes enviadas: ${S.enviadas.length} de ${frases.length}`, `Trasnadas de Atenea e Leo: ${S.trasnadas}`, 'Proba outra vez: os bocadillos calman aos nenos!']}); return; }
    const puntos = Math.round(300 + S.pts + S.bat * 25 + S.especiais * 15 + S.frenadas * 30);
    api.fin({ok: true, puntos, respostas: finais(), posdata: posdata(), titulo: 'A mensaxe chegou a AGUADE!', detalle: [`Mensaxes enviadas: ${frases.length} ✓✓`, `Batería que sobrou: ${Math.ceil(S.bat / N.bat * 100)} %`, `Especiais: ${S.especiais} · Merendas: ${S.frenadas}`, `Trasnadas de Atenea e Leo: ${S.trasnadas}`]});
  }
  let run = true, raf = 0, last = 0;
  function loop(ts){
    if (!run) return;
    const dt = Math.min(.05, last ? (ts - last) / 1000 : 0); last = ts;
    if (!pausa) actualizar(dt);
    try { debuxar(ts / 1000); } catch (e){ console.error(e); }
    raf = requestAnimationFrame(loop);
  }
  function limpar(){ run = false; cancelAnimationFrame(raf); roP.disconnect(); removeEventListener('resize', encaixar); document.removeEventListener('visibilitychange', vis); }
  enche(); S.fase = 'inicio';
  if (window.__debug) window.__f7 = {S, get grade(){ return grade; }, busca, pedeTroca, usaCom: k => usaCom(k), tiras: () => tiras(), frases, N, L, pecha: pechaNotif, icos};
  aviso(ST ? 'Batería infinita: fai filas de tres antes de que o móbil se encha de fichas!' : 'Fai filas de tres iguais para escribir a mensaxe!', '', 3.2);
  setTimeout(() => fala('iris', 'A ver se mando isto antes de que…', 1.8), 900);
  setTimeout(() => fala('leo', 'Mamá, mira!', 1.2), 2600);
  if (ST){ $h('h-frase').previousElementSibling.textContent = 'Enviadas'; $h('h-bat').previousElementSibling.textContent = 'Batería'; }
  hud(); raf = requestAnimationFrame(loop);
  return {stop: limpar};
};
NP.xogos[7].modos = [{id: 'normal', nome: 'Mensaxe', txt: 'coa batería'}, {id: 'sentempo', nome: 'Batería infinita', txt: 'ata que se encha'}];
NP.xogos[7].axudaModos = {sentempo: '<b>Modo batería infinita:</b> sen batería nin final. O taboleiro comeza medio baleiro e as fichas van caendo desde arriba, cada vez máis axiña. Fai filas de tres para ir baleirándoo e escribindo felicitacións unha tras outra; se o taboleiro se enche de todo, pérdese. <b>Axudas:</b> podes mover unha ficha a un oco baleiro ao seu carón; valen tamén as <b>diagonais de tres</b> («Escaleira!») e os <b>cadrados de 2×2</b> («Aperta!»); van caendo <b>comodíns arco da vella</b> que valen por calquera cor e fichas especiais; e gañas comodíns para tocar arriba no móbil: <b>📳 Abanear</b> (as fichas das columnas altas pasan ás baixas) <b>✈️ Modo avión</b> (12 segundos sen caer nada), <b>🎄 Árbore</b> (leva todas as fichas da cor que máis hai) e <b>🍪 Merenda de Leo</b> (come a fila de abaixo). <b>Racha:</b> seis xogadas seguidas que fagan grupo montan unha <b>Festa de Nadal</b> (10 s con puntos dobres e caída máis lenta). Os <b>🎁 agasallos</b> que caen ábrense se os baixas ata a fila de abaixo (ou se estoupan) e dan un comodín. Cada 15 tandas sobes de <b>nivel</b>: cae todo máis rápido, pero gañas un comodín. As caixas brancas discontinuas avisan de onde vai caer a seguinte tanda. Non conta para o marcador familiar, pero gárdase a túa mellor marca.'};
NP.xogos[7].axuda = 'Iris ten que mandarlles ás socias de AGUADE a felicitación de Nadal. Pero Atenea e Leo, en vez de merendar, fan trasnadas. <b>Arrastra unha peza</b> cara a unha veciña (ou toca unha e despois a do lado) para facer <b>filas de tres ou máis iguais</b>: moedas de euro, nécoras, a chave da casa, os lapis de Leo, o biberón, pañais, coches de xoguete, copas de viño, gorros de Nadal… (cada partida trae unha mestura distinta). Cada combinación escribe un anaco da mensaxe e, cando se completa unha frase, envíase. Con <b>4 en fila</b> sae un «Shhh!» que borra a fila ou a columna; cunha <b>L ou unha T</b> sae un bocadillo: tócao cunha veciña e estoupa arredor, e os nenos merendan tranquilos unhas xogadas; con <b>5 en fila</b> sae o botón de enviar, que borra todas as pezas da cor coa que o troques. As trasnadas: o <b>iogur</b> de Atenea cobre pezas (limpa facendo combinacións ao carón), as <b>ceras</b> de Leo riscan pezas (non se moven, pero combínanse), as <b>galletas</b> hai que baixalas ata abaixo e o <b>dedo de Atenea</b> baralla un anaco. E chegan <b>WhatsApps</b> que tapan a parte de arriba do taboleiro: tócaos para pechalos. Alfonso chega tarde (e os nenos aproveitan), Áurea pide axuda en Trivi (Iris mándalle un audio e gasta batería), Vero vai a Pontevedra a por Adri (e Iris respóndelle no chat equivocado) e o xefe pregunta se xa saíu a felicitación (e non deixa pechalo tan axiña). Cada xogada gasta batería: hai que enviar todo antes de que se apague!';
NP.xogos[7].niveis = {facil: 'Tres mensaxes, poucas trasnadas e poucos WhatsApps', normal: 'Cinco mensaxes, con iogur, ceras, galletas e máis WhatsApps', dificil: 'Sete mensaxes, o dedo de Atenea e WhatsApps a cada pouco'};
}

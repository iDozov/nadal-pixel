/* Fase 12 — Leo: «Atopareite!»
   En Trivi, Papá Noel chega durante a cea e deixa os agasallos (sen abrir, cada un coa etiqueta do seu nome) esparexidos
   por toda a casa. Leo, co seu pixama de reno, ten que atopalos e levalos debaixo da árbore da sala antes de que remate
   a cea. De cando en vez chámano para comer: ou volve á súa cadeira, ou agóchase ata que se esquecen del.
   Piso de Trivi (segundo o plano de Isidro): recibidor e corredor; sala (coa árbore e a cea), cociña, baño 1 e 2,
   cuarto de Iris (1), cuarto de convidados (2), cuarto de Verónica (3) e cuarto de Áurea coa galería acristalada (4).
   Vista lateral a escala, coma na Fase 11. Papá Noel nunca se ve. */
{
const NIV12 = {
  facil:   {agas: 6,  dur: 330, chama: [40, 55], aviso: 12, brillo: 3, bib: 2},
  normal:  {agas: 9,  dur: 300, chama: [32, 45], aviso: 10, brillo: 5, bib: 1},
  dificil: {agas: 12, dur: 270, chama: [26, 38], aviso: 8,  brillo: 8, bib: 1},
};
const FY = 176, WH = 200, ALTO = 84;
const QUEN = ['aurita', 'guillermo', 'aurea', 'isidro', 'isa', 'sofia', 'veronica', 'adrian', 'iris', 'alfonso', 'atenea', 'leo'];
const NOMES = {aurita: 'Aurita', guillermo: 'Guillermo', aurea: 'Áurea', isidro: 'Isidro', isa: 'Isa', sofia: 'Sofía', veronica: 'Verónica', adrian: 'Adrián', iris: 'Iris', alfonso: 'Alfonso', atenea: 'Atenea', leo: 'Leo'};
const PAPEIS = [['#c8302a', '#f2d060'], ['#2a7a3a', '#f4f0e8'], ['#2a5ab8', '#e8c050'], ['#e8c050', '#c8302a'], ['#8a3a9a', '#f4f0e8'], ['#f4f0e8', '#c8302a'], ['#1e8a8a', '#f2d060'], ['#e86a8a', '#ffffff']];
const DESCUBRE = ['un calcetín desparellado', 'o mando da tele', 'un chupete de Atenea', 'un polvorón esmagado', 'unha zapatilla', 'pelusas…', 'unha moeda de 2 céntimos', 'un coche de xoguete', 'unha pinza da roupa', 'nada de nada'];
/* os cuartos: ancho, porta e escondites (x, nome, y onde vai o agasallo, tipo de escondite) */
const CUARTOS = {
  corredor: {n: 'Corredor', w: 1060, esc: [{x: 245, n: 'o aparador', y: 126}, {x: 690, n: 'a planta', y: 170}, {x: 948, n: 'o zapateiro', y: 168}, {x: 990, n: 'os abrigos', y: 118, alto: true}]},
  sala:     {n: 'Sala', w: 540, porta: 30, esc: [{x: 96, n: 'a vitrina', y: 160}, {x: 250, n: 'debaixo da mesa', y: 172, baixo: true}, {x: 428, n: 'o sofá', y: 150}, {x: 524, n: 'a cortina', y: 166}]},
  cocina:   {n: 'Cociña', w: 340, porta: 30, esc: [{x: 96, n: 'o armario verde', y: 150}, {x: 168, n: 'detrás da neveira', y: 170}, {x: 250, n: 'debaixo da mesa', y: 172, baixo: true}, {x: 316, n: 'o caixón grande', y: 156}]},
  bano1:    {n: 'Baño 1', w: 250, porta: 30, esc: [{x: 86, n: 'o moble do lavabo', y: 160}, {x: 152, n: 'a bañeira', y: 150}, {x: 226, n: 'o cesto da roupa', y: 158}]},
  hab1:     {n: 'Cuarto de Iris', w: 300, porta: 30, esc: [{x: 92, n: 'a cuna de viaxe', y: 152}, {x: 170, n: 'debaixo da cama', y: 172, baixo: true}, {x: 232, n: 'a mesiña', y: 158}, {x: 280, n: 'o armario', y: 150}]},
  hab2:     {n: 'Cuarto de convidados', w: 290, porta: 30, esc: [{x: 90, n: 'as caixas', y: 150}, {x: 170, n: 'o sofá cama', y: 156}, {x: 262, n: 'o armario', y: 150}]},
  bano2:    {n: 'Baño 2', w: 220, porta: 30, esc: [{x: 84, n: 'o armariño', y: 160}, {x: 160, n: 'a ducha', y: 166}]},
  hab3:     {n: 'Cuarto de Verónica', w: 320, porta: 30, esc: [{x: 96, n: 'o escritorio', y: 158}, {x: 180, n: 'debaixo da cama', y: 172, baixo: true}, {x: 290, n: 'o armario', y: 150}]},
  hab4:     {n: 'Cuarto de Áurea', w: 420, porta: 30, esc: [{x: 92, n: 'o armario', y: 150}, {x: 186, n: 'debaixo da cama', y: 172, baixo: true}, {x: 262, n: 'a cómoda', y: 150}, {x: 350, n: 'as plantas da galería', y: 168}, {x: 396, n: 'a máquina de coser', y: 156}]},
};
/* portas do corredor (de esquerda a dereita, coma no plano) */
const PORTAS = [{x: 66, a: 'bano2', r: 'BAÑO 2'}, {x: 160, a: 'hab3', r: 'VERO'}, {x: 330, a: 'hab4', r: 'ÁUREA'}, {x: 426, a: 'hab2', r: 'CONVIDADOS'}, {x: 522, a: 'hab1', r: 'IRIS'}, {x: 618, a: 'bano1', r: 'BAÑO 1'}, {x: 760, a: 'sala', r: 'SALA'}, {x: 856, a: 'cocina', r: 'COCIÑA'}];
const PSALA = 760;
const ORDE = ['sala', 'cocina', 'bano1', 'hab1', 'hab2', 'hab4', 'hab3', 'bano2', 'corredor'];
const ARBORE = 486, CADEIRA = 120;

NP.xogos[12] = function(cont, api){
  const N = NP.marxe(NIV12[api.nivel] || NIV12.normal, api, (k, n) => ({dur: n.dur * k}));
  const W0 = 320, H0 = 280; let W = W0, H = H0;
  cont.innerHTML = `
    <div class="hud hud11 hud12"><div><small>Cea</small><b id="h-cea">Entrantes</b></div><div><small>Agasallos</small><b id="h-ag">0</b></div><div><small>Puntos</small><b id="h-pts">0</b></div></div>
    <div class="pantalla"><div class="lenzo"><canvas width="${W * 3}" height="${H * 3}" style="aspect-ratio:${W}/${H}" aria-label="O piso de Trivi"></canvas></div></div>
    <div class="pad8 arcade">
      <div class="dpad" aria-label="Mando de dirección"><i class="u"></i><i class="r"></i><i class="d"></i><i class="l"></i><span class="c"></span></div>
      <div class="botons8">
        <button class="b8 az" aria-label="Acción"><span></span><small><b id="l-az">BUSCAR</b><i class="tecla">Z</i></small></button>
        <button class="b8 ve" aria-label="Agocharse (manter premido)"><span></span><small><b id="l-ve">AGOCHARSE</b><i class="tecla">X</i></small></button>
      </div>
    </div>`;
  const cv = cont.querySelector('canvas'), lenzo = cont.querySelector('.lenzo'), pant = cont.querySelector('.pantalla');
  const g = cv.getContext('2d'), $h = id => cont.querySelector('#' + id);
  const rnd = n => Math.random() * n | 0, ch = a => a[rnd(a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- reparto dos agasallos ---------- */
  const F5 = api.feita ? api.feita(5) : false, F9 = api.feita ? api.feita(9) : false;   /* sorpresas na casa: a lagosta da praza e a galiña da bodega */
  const todos = []; for (const [k, c] of Object.entries(CUARTOS)) c.esc.forEach((e, i) => todos.push({cuarto: k, i, ...e, mirado: false, ag: null, broma: ch(DESCUBRE)}));
  const quen = shuffle(QUEN.slice()).slice(0, N.agas);
  /* polo menos un agasallo fóra do corredor e da sala, e repartidos por cuartos distintos se se pode */
  const libres = shuffle(todos.slice()).sort((a, b) => (a.cuarto === 'corredor') - (b.cuarto === 'corredor'));
  const usados = {}; const elixe = () => { let e = libres.find(x => !x.ag && !usados[x.cuarto]); if (!e){ for (const k in usados) usados[k] = 0; e = libres.find(x => !x.ag); } usados[e.cuarto] = 1; return e; };
  const AG = quen.map((id, i) => { const e = elixe(), [c1, c2] = PAPEIS[i % PAPEIS.length]; const a = {id, c1, c2, tam: ch([0, 0, 1, 1, 2]), estado: 'agochado', esc: e, cuarto: e.cuarto, x: e.x, y: e.y}; e.ag = a; return a; });
  shuffle(todos.filter(e => !e.ag && e.cuarto !== 'sala')).slice(0, N.bib).forEach(e => { e.bib = true; });
  const S = {t: 0, maxia: [], po: [], pegadas: [], rastro: null, renos: null, arbFlash: -9, trastos: [], ate: null, abreE: new Map(), pasos: [], cuarto: 'corredor', x: 960, dir: -1, vx: 0, anda: 0, man: null, pts: 0, arbore: [], voos: [], faiscas: [], globos: [], avisos: [], fade: 0, cara: null,
    chamada: null, proxCham: N.chama[0] + 8, agochado: null, comendo: 0, fin: false, busca: null, jojo: 0, pop: []};
  const restan = c => AG.filter(a => a.cuarto === c && a.estado !== 'arbore' && a !== S.man && a !== S.man2).length;
  const cheas = () => !!S.man && (S.man.tam === 2 || !!S.man2);   /* dous pequenos, ou un grande */
  const naArbore = () => AG.filter(a => a.estado === 'arbore').length;
  const etapa = () => { const k = S.t / N.dur; return k < .45 ? 'Entrantes' : k < .8 ? 'Principais' : 'Sobremesa'; };

  /* ---------- entrada ---------- */
  const inp = {dx: 0, kx: 0, ver: false, kver: false};
  const dpad = cont.querySelector('.dpad'), bA = cont.querySelector('.b8.az'), bV = cont.querySelector('.b8.ve');
  const dir = e => { const r = dpad.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
    if (dy < -.25 && Math.abs(dx) < .25){ if (!inp.up){ inp.up = true; accion(true); } inp.dx = 0; } else { inp.up = false; inp.dx = Math.abs(dx) < .1 ? 0 : Math.sign(dx); }
    dpad.className = 'dpad' + (inp.dx < 0 ? ' l' : inp.dx > 0 ? ' r' : inp.up ? ' u' : ''); };
  let dpId = null;
  dpad.addEventListener('pointerdown', e => { e.preventDefault(); dpId = e.pointerId; try { dpad.setPointerCapture(e.pointerId); } catch (_){} dir(e); });
  dpad.addEventListener('pointermove', e => { if (e.pointerId === dpId) dir(e); });
  const soltaD = e => { if (e.pointerId !== dpId) return; dpId = null; inp.dx = 0; inp.up = false; dpad.className = 'dpad'; };
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) dpad.addEventListener(ev, soltaD);
  bA.addEventListener('pointerdown', e => { e.preventDefault(); bA.classList.add('on'); accion(); });
  bV.addEventListener('pointerdown', e => { e.preventDefault(); bV.classList.add('on'); inp.ver = true; });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']){ bA.addEventListener(ev, () => bA.classList.remove('on')); bV.addEventListener(ev, () => { bV.classList.remove('on'); inp.ver = false; }); }
  for (const b of [bA, bV]) b.addEventListener('contextmenu', e => e.preventDefault());
  const KEYS = {}, tecla = (e, on) => { const k = e.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'a', 'd'].includes(k)){ KEYS[k] = on; e.preventDefault(); }
    if ((k === 'arrowup' || k === 'w') && on && !e.repeat){ accion(true); e.preventDefault(); }
    if (k === 'x' || k === ' ' || k === 'k'){ inp.kver = on; e.preventDefault(); }
    if (on && !e.repeat && (k === 'z' || k === 'enter' || k === 'j')){ accion(); e.preventDefault(); }
    inp.kx = (KEYS.arrowright || KEYS.d ? 1 : 0) - (KEYS.arrowleft || KEYS.a ? 1 : 0); };
  const kd = e => tecla(e, true), ku = e => tecla(e, false); addEventListener('keydown', kd); addEventListener('keyup', ku);

  const aviso = (txt, c = '', d = 2.2) => { NP.son && NP.son.aviso(c); S.avisos = [{txt, c, t: d}]; };
  const fala = (quen, txt, d = 2.4) => { NP.son && NP.son.fala(); S.globos = S.globos.filter(b => b.quen !== quen); S.globos.push({quen, txt, t: d}); };
  const pop = (txt, x, c = '#fff27a') => (NP.son && NP.son.fx('moeda'), S.pop.push({txt, x, y: FY - 80, t: 1.3, c, cuarto: S.cuarto}));
  const man = () => { const a = ALTO * NPR.kh('leo'); return [S.x + (S.vx ? S.dir * a * .18 : 0), FY - a * .3]; };
  const voar = (it, de, a, fin, alto = 16) => { it.voo = true; S.voos.push({it, de, a, t: 0, d: .36, alto, fin, cuarto: S.cuarto}); };

  /* ---------- que hai ao lado de Leo ---------- */
  const C = () => CUARTOS[S.cuarto];
  function perto(){
    const c = C(); let best = null, bd = 20;
    bd = 26; if (S.cuarto === 'corredor') for (const p of PORTAS){ const d = Math.abs(S.x - p.x); if (d < bd){ bd = d; best = {tipo: 'porta', p}; } }
    else if (Math.abs(S.x - c.porta) < 26){ bd = Math.abs(S.x - c.porta); best = {tipo: 'saida'}; }
    if (S.cuarto === 'sala'){ if (Math.abs(S.x - ARBORE) < 22) return {tipo: 'arbore'}; if (Math.abs(S.x - CADEIRA) < 14) return {tipo: 'cadeira'}; }
    for (const a of AG) if (a.estado === 'chan' && a.cuarto === S.cuarto && Math.abs(S.x - a.x) < 14) return {tipo: 'chan', a};
    c.esc.forEach((e, i) => { const d = Math.abs(S.x - e.x); if (d < bd + 2){ bd = d; best = {tipo: 'esc', e: todos.find(t => t.cuarto === S.cuarto && t.i === i)}; } });
    return best;
  }
  function plan(subir){
    const p = perto(), m = S.man;
    if (S.comendo > 0 || S.fade > 0 || S.busca) return {lbl: '—'};
    if (!p) return {lbl: '—', msg: m ? 'Leva o agasallo á árbore da sala.' : ''};
    if (p.tipo === 'porta') return {lbl: 'ENTRAR', fn: () => entra(p.p.a, CUARTOS[p.p.a].porta + 18)};
    if (p.tipo === 'saida') return {lbl: 'SAÍR', fn: () => { const pt = PORTAS.find(q => q.a === S.cuarto); entra('corredor', pt.x); }};
    if (subir) return {lbl: '—'};
    if (p.tipo === 'arbore'){ if (!m) return {lbl: '—', msg: naArbore() ? `Xa hai ${naArbore()} agasallos debaixo da árbore.` : 'Aquí van os agasallos que atopes.'};
      return {lbl: 'DEIXAR', fn: () => { const lev = [S.man2, S.man].filter(Boolean); S.man = S.man2 = null;
        lev.forEach((a, j) => { a.estado = 'arbore'; const i = S.arbore.length; S.arbore.push(a); const [hx, hy] = man(); voar(a, [hx, hy - j * 10], pilaXY(i), () => { a.bote = S.t; comproba(); }, 16 + j * 8); });
        S.arbFlash = S.t; S.maxia.push({x: ARBORE, y: FY - 106, r: 4, vr: 90, t: .8, c: '#ffe27a', cuarto: 'sala'});
        S.pts += 100 * lev.length; pop('+' + 100 * lev.length, ARBORE); aviso(lev.length > 1 ? `Dous agasallos debaixo da árbore! (${naArbore()}/${AG.length})` : `O agasallo de ${NOMES[lev[0].id]}, debaixo da árbore! (${naArbore()}/${AG.length})`, 'ben'); hud(); }}; }
    if (p.tipo === 'cadeira'){ if (!S.chamada) return {lbl: '—', msg: 'A túa cadeira. Agora non che chaman.'};
      return {lbl: 'COMER', fn: () => { S.comendo = 2.4; S.dir = 1; fala(S.chamada.quen, ch(['Así me gusta!', 'Muy ben, Leo!', 'Come un pouquiño, cariño.']), 2); S.chamada = null; S.pts += 20; pop('+20', CADEIRA); }}; }
    if (p.tipo === 'chan'){ if (cheas() || (m && p.a.tam === 2)) return {lbl: '—', msg: 'Non podes con máis! Leva primeiro o que tes á árbore.'}; return {lbl: 'COLLER', fn: () => { const a = p.a; a.estado = 'man'; a.vy = null; if (S.man) S.man2 = a; else S.man = a; voar(a, [a.x, a.yf != null ? a.yf : FY - 2], 'man'); }}; }
    if (p.tipo === 'esc'){ const e = p.e;
      if (e.mirado && !e.ag) return {lbl: '—', msg: `Xa miraches ${e.n}.`};
      if (cheas()) return {lbl: '—', msg: 'Tes as mans cheas: leva primeiro os agasallos á árbore!'};
      return {lbl: 'BUSCAR', fn: () => { S.busca = {e, t: 0}; S.abreE.set(e, S.t); }}; }
    return {lbl: '—'};
  }
  function accion(subir){ if (S.fin) return; const r = plan(subir); if (r.fn) r.fn(); else if (r.msg && !subir) aviso(r.msg, '', 1.8); }
  const a_grande = a => a.tam === 2;
  function entra(cuarto, x){ S.fade = .35; S.cara = {cuarto, x}; }
  const pilaXY = i => [ARBORE - 22 + (i % 5) * 11 + (Math.floor(i / 5) % 2) * 5, 172 - Math.floor(i / 5) * 9];
  function remataBusca(){
    const e = S.busca.e; S.busca = null; e.mirado = true; S.abreE.set(e, S.t);
    if (e.ag && e.ag.estado === 'agochado' && S.man && a_grande(e.ag)){ const a = e.ag; e.ag = null; a.estado = 'chan'; a.cuarto = S.cuarto; a.x = e.x; a.yf = e.y - 6; a.vy = -90; a.vx = (S.x < e.x ? 1 : -1) * 30;
      aviso(`Un agasallo grande para ${NOMES[a.id]}… pero xa levas outro! Quédache no chan.`, '', 2.6); fala('leo', 'Uf, non podo con todo!', 1.6); S.pts += 50; pop('+50', e.x); hud(); return; }
    if (e.ag && e.ag.estado === 'agochado'){ const a = e.ag; e.ag = null; a.estado = 'man'; if (S.man) S.man2 = a; else S.man = a; voar(a, [e.x, e.y], 'man', null, 40); S.voos[S.voos.length - 1].d = .7; S.voos[S.voos.length - 1].maxica = true;
      S.maxia.push({x: e.x, y: e.y - 8, r: 2, vr: 70, t: .6, c: '#ffe27a', cuarto: S.cuarto}, {x: e.x, y: e.y - 8, r: 1, vr: 45, t: .8, c: '#ffffff', cuarto: S.cuarto});
      for (let i = 0; i < 14; i++) S.faiscas.push({x: e.x, y: e.y - 6, vx: (Math.random() - .5) * 60, vy: -30 - Math.random() * 40, t: .7, c: ch(['#ffe27a', '#ffffff', a.c1])});
      S.pts += 50; pop('+50', e.x); aviso(`Un agasallo para ${NOMES[a.id]}!${a.tam === 2 ? ' Que grande, pesa moito!' : ''}`, 'ben', 2.4); fala('leo', ch(['Atopeino!', 'Bieeen!', 'Papá Noel estivo aquí!']), 1.6); }
    else if (e.bib){ e.bib = false; aviso('Un biberón de Superatenea! Atenea vén correndo coma un foguete!', 'ben', 2.6); fala('leo', 'ATENEAAA! Axúdame!', 1.8);
      S.trastos.push({x: e.x, y: e.y - 8, vx: (S.x < e.x ? -1 : 1) * 30, vy: -110, t: 2.2, tipo: 'bib', cuarto: S.cuarto, rot: 0}); setTimeout12(1.1, superAtenea); }
    else if (e.n === 'a bañeira' && F5 && !S.viuLagosta){ e.ag = null; S.viuLagosta = true; S.pts += 30; pop('+30', e.x);
      aviso('Unha lagosta viva na bañeira! E fálalle a Leo: «Shhh! Non fagas ruído, que non me atope Aurita!»', 'ben', 3.8); fala('leo', 'Unha lagosta que fala?!', 2.2);
      S.trastos.push({x: e.x, y: e.y - 10, vx: 14, vy: -70, t: 3.8, tipo: 'lagosta', cuarto: S.cuarto, rot: 0}); }
    else if (/armario/.test(e.n) && F9 && !S.viuGalina){ e.ag = null; S.viuGalina = true; S.pts += 30; pop('+30', e.x);
      aviso('Cocoroco! Unha galiña no armario! Colouse no coche de Isidro na bodega de Aurita…', 'ben', 3.4); fala('leo', 'Unha galiñaaa!', 1.8);
      S.trastos.push({x: e.x, y: e.y - 14, vx: (S.x < e.x ? 1 : -1) * 70, vy: -150, t: 4, tipo: 'galina', cuarto: S.cuarto, rot: 0});
      for (let i = 0; i < 10; i++) S.faiscas.push({x: e.x + rnd(10) - 5, y: e.y - 10, vx: (Math.random() - .5) * 60, vy: -40 - Math.random() * 30, t: 1.2, c: 'rgba(245,240,230,.95)'}); }
    else { e.ag = null; aviso(`${e.n[0].toUpperCase() + e.n.slice(1)}: ${e.broma}.`, '', 1.8); fala('leo', ch(['Aquí non…', 'Nada!', 'Hmmm…']), 1.4);
      if (!e.broma.startsWith('nada') && !e.broma.startsWith('pelusas')) S.trastos.push({x: e.x, y: e.y - 8, vx: (Math.random() - .5) * 70, vy: -100 - Math.random() * 40, t: 2.4, tipo: DESCUBRE.indexOf(e.broma), cuarto: S.cuarto, rot: 0});
      else for (let i = 0; i < 6; i++) S.faiscas.push({x: e.x + rnd(10) - 5, y: e.y - 4, vx: (Math.random() - .5) * 30, vy: -10, t: 1, c: 'rgba(180,170,160,.8)'}); }
    hud();
  }
  const T12 = []; const setTimeout12 = (t, f) => T12.push({t, f});
  /* ---------- Superatenea: aparece coma un foguete e leva un agasallo correndo á árbore ---------- */
  function superAtenea(){
    const c = C(), de = S.cuarto === 'corredor' ? PSALA : c.porta;
    S.ate = {x: de, fase: 'entra', ag: null, t: 0, dir: Math.sign(S.x - de) || 1}; S.ateSala = true;
    for (let i = 0; i < 10; i++) S.faiscas.push({x: de, y: FY - 10, vx: (Math.random() - .5) * 80, vy: -40 - Math.random() * 40, t: .6, c: '#ffb020'});
  }
  function ateActualiza(dt){
    const A = S.ate; if (!A) return; A.t += dt;
    const sai = S.cuarto === 'sala' ? ARBORE : S.cuarto === 'corredor' ? PSALA : C().porta;
    const alvo = A.fase === 'entra' ? S.x : sai, d = alvo - A.x; A.dir = Math.sign(d) || A.dir;
    A.x += Math.sign(d) * Math.min(Math.abs(d), 300 * dt);
    if (Math.random() < dt * 60) S.faiscas.push({x: A.x - A.dir * 8, y: FY - 6 - rnd(10), vx: -A.dir * (40 + rnd(40)), vy: -rnd(20), t: .45, c: ch(['#ffb020', '#ff6a2a', '#ffe27a', '#ffffff'])});
    if (A.fase === 'entra' && Math.abs(d) < 4){
      if (S.man){ A.ag = S.man2 || S.man; if (S.man2) S.man2 = null; else S.man = null; fala('leo', 'Moitas grazas, Atenea!', 1.8); }
      else { const cand = AG.filter(a => a.estado === 'agochado'), a = cand.find(o => o.cuarto === S.cuarto) || cand[0];
        if (a){ const e = todos.find(t => t.ag === a); if (e){ e.ag = null; e.mirado = true; } A.ag = a; a.estado = 'atenea'; fala('leo', 'Atopou un ela soa!', 1.8); } }
      A.fase = 'sae'; fala('atenea', 'Fiuuuum!', 1.2);
      if (!A.ag){ A.fase = 'sae'; }
    }
    if (A.fase === 'sae' && Math.abs(d) < 4){
      const a = A.ag; S.ate = null;
      if (a){ a.estado = 'arbore'; const i = S.arbore.length; S.arbore.push(a); a.bote = S.t; S.pts += 100; aviso(`Superatenea levou o agasallo de ${NOMES[a.id]} á árbore!`, 'ben', 2.6); comproba(); hud(); }
    }
  }
  function comproba(){ if (AG.every(a => a.estado === 'arbore' && !a.voo)) rematar(true); }

  /* ---------- chamadas para comer ---------- */
  function chama(){ const q = ch(['iris', 'alfonso', 'aurea', 'isa']); S.chamada = {quen: q, t: N.aviso}; aviso(`${NOMES[q]}: «Leo, ven comer!»`, 'mal', 2.6); fala(q, 'Leo, ven comer!', 2.6); }
  function pillado(){ S.pillados = (S.pillados || 0) + 1;
    const q = S.chamada.quen; S.chamada = null;
    [S.man, S.man2].filter(Boolean).forEach((a, j) => { a.estado = 'chan'; a.cuarto = S.cuarto; const [hx, hy] = man(); a.x = hx; a.yf = hy + 4 - j * 10; a.vy = -70 - j * 30; a.vx = -S.dir * (40 + j * 30); }); S.man = S.man2 = null;
    aviso(`${NOMES[q]} atopoute e levoute á mesa!${S.cuarto !== 'sala' ? ' O agasallo quedou no chan.' : ''}`, 'mal', 2.8);
    S.fade = .35; S.cara = {cuarto: 'sala', x: CADEIRA, pillado: q};
  }

  /* ---------- a guía ---------- */
  function guia(){
    if (S.chamada) return {txt: S.cuarto === 'sala' ? 'Chámante! Senta na túa cadeira (azul) ou agóchate nun moble (manter vermello).' : 'Chámante para comer! Volve á sala ou agóchate nun moble (manter vermello).', k: S.cuarto === 'sala' ? CADEIRA : S.cuarto === 'corredor' ? PSALA : C().porta, urxe: true};
    if (S.man && !cheas() && restan(S.cuarto) > 0 && S.cuarto !== 'sala') return {txt: `Levas o agasallo de ${NOMES[S.man.id]}. Aínda colle outro pequeno: busca aquí ou lévao á árbore.`, k: null};
    if (S.man) return {txt: S.man2 ? `Leva os agasallos de ${NOMES[S.man.id]} e ${NOMES[S.man2.id]} á árbore da sala.` : `Leva o agasallo de ${NOMES[S.man.id]} á árbore da sala.`, k: S.cuarto === 'sala' ? ARBORE : S.cuarto === 'corredor' ? PSALA : C().porta};
    const solo = AG.find(a => a.estado === 'chan' && a.cuarto === S.cuarto); if (solo) return {txt: `O agasallo de ${NOMES[solo.id]} está no chan: cólleo.`, k: solo.x};
    if (S.cuarto === 'corredor'){ const r = restan('corredor'); return {txt: r ? 'Neste corredor tamén hai algo agochado… ou entra nun cuarto.' : 'Entra nun cuarto (azul na porta) e busca nos mobles.', k: null}; }
    const r = restan(S.cuarto); if (r) return {txt: `Aquí hai ${r === 1 ? 'un agasallo agochado' : r + ' agasallos agochados'}: busca nos mobles (azul).`, k: null};
    return {txt: 'Aquí xa non queda nada. Proba noutro cuarto!', k: C().porta};
  }

  /* ---------- actualizar ---------- */
  function actualizar(dt){
    if (S.fin) return;
    S.t += dt;
    if (S.fade > 0){ S.fade -= dt; if (S.fade <= .17 && S.cara){ const c = S.cara; S.cara = null; S.cuarto = c.cuarto; S.x = c.x; camX = -1; S.agochado = null;
      if (c.pillado){ S.comendo = 3.4; S.dir = 1; fala(c.pillado, ch(['Aquí estás! A comer!', 'Onde andabas, rapaz?', 'Senta, que se enfría!']), 2.4); } } }
    const ix = S.comendo > 0 || S.busca || S.fade > 0 ? 0 : (inp.dx || inp.kx);
    const ver = inp.ver || inp.kver;
    /* agocharse: mantendo o vermello onde hai un moble */
    const p = perto();
    if (ver && !ix && !S.comendo && p && p.tipo === 'esc'){ if (!S.agochado){ S.agochado = {e: p.e, t: 0}; } S.agochado.t += dt; } else S.agochado = null;
    S.corre = ix ? (S.corre || 0) + dt : 0;
    const vel = (S.man && (S.man.tam === 2 || S.man2) ? 78 : 104) * (S.corre > .7 ? 1.3 : 1);   /* mantendo a frecha, corre */
    { const obx = S.agochado ? 0 : ix * vel; S.vx = Math.abs(obx - S.vx) < 2 ? obx : lerp(S.vx, obx, Math.min(1, dt * (obx ? 10 : 16))); } if (ix) S.dir = ix;   /* acelera e frea con suavidade */
    S.x = clamp(S.x + S.vx * dt, 14, C().w - 12); S.anda = Math.abs(S.vx) > 6 && !S.agochado ? S.anda + dt * 11 * Math.min(1.3, Math.abs(S.vx) / 104) : 0;
    if (S.comendo > 0) S.comendo -= dt;
    if (S.busca){ S.busca.t += dt; if (S.busca.t > .7) remataBusca(); }
    /* chamadas */
    if (!S.chamada && S.comendo <= 0){ S.proxCham -= dt; if (S.proxCham <= 0){ chama(); S.proxCham = N.chama[0] + Math.random() * (N.chama[1] - N.chama[0]); } }
    if (S.chamada){ S.chamada.t -= dt;
      if (S.chamada.t <= 0){ if (S.agochado){ const q = S.chamada.quen; S.chamada = null; S.pts += 30; pop('+30', S.x); aviso(`${NOMES[q]}: «Onde se metería ese neno?» Non te viu!`, 'ben', 2.6); } else pillado(); }
      else if (S.chamada.t < N.aviso / 2 && !S.chamada.re){ S.chamada.re = true; fala(S.chamada.quen, 'LEO! Que vou eu!', 2); aviso(`${NOMES[S.chamada.quen]} vai buscarte!`, 'mal', 1.8); } }
    /* Papá Noel nunca se ve, pero óese */
    /* a maxia de Papá Noel: rastros de po de estrelas, renos que cruzan a lúa e pegadas que brillan */
    S.rastroT = (S.rastroT == null ? 9 : S.rastroT) - dt;
    if (S.rastroT <= 0 && !S.rastro){ S.rastroT = 16 + Math.random() * 12; S.rastro = {cuarto: S.cuarto, t: 0, y: 40 + rnd(60), dir: Math.random() < .5 ? 1 : -1, d: 2.2}; aviso(ch(['Tilín, tilín… algo máxico pasou por aquí!', 'Un rastro de po de estrelas!', 'Shhh… era Papá Noel?']), '', 2); }
    if (S.rastro){ S.rastro.t += dt; if (S.rastro.t > S.rastro.d || S.rastro.cuarto !== S.cuarto) S.rastro = null; }
    S.renosT = (S.renosT == null ? 5 : S.renosT) - dt; if (S.renosT <= 0){ S.renosT = 10 + Math.random() * 10; if ((C().fiestras || []).length) S.renos = {cuarto: S.cuarto, t: 0, f: ch(C().fiestras)}; }
    if (S.renos){ S.renos.t += dt; if (S.renos.t > 2.4 || S.renos.cuarto !== S.cuarto) S.renos = null; }
    if (S.cuarto === 'corredor'){ S.pegT = (S.pegT || 0) - dt; if (S.pegT <= 0){ S.pegT = 14; const dest = PORTAS.filter(p => restan(p.a) > 0); if (dest.length){ const p = ch(dest), x0 = clamp(S.x + (p.x > S.x ? 30 : -30), 20, CUARTOS.corredor.w - 20); const n = Math.max(2, Math.floor(Math.abs(p.x - x0) / 14));
      for (let i = 0; i <= n; i++) S.pegadas.push({x: lerp(x0, p.x, i / n), lado: i % 2, t: 7 + i * .12, d: i * .12, dir: Math.sign(p.x - x0)}); } } }
    for (const q of S.pegadas){ q.t -= dt; q.d -= dt; } S.pegadas = S.pegadas.filter(q => q.t > 0);
    if (Math.random() < dt * 8) S.po.push({x: Math.random(), y: 20 + Math.random() * 140, vx: (Math.random() - .5) * 4, vy: -2 - Math.random() * 4, t: 3 + Math.random() * 3, f: Math.random() * 6});
    for (const q of S.po){ q.t -= dt; q.y += q.vy * dt; q.x += q.vx * dt / 400; } S.po = S.po.filter(q => q.t > 0);
    for (const q of S.maxia){ q.t -= dt; q.r += q.vr * dt; } S.maxia = S.maxia.filter(q => q.t > 0);
    S.jojo -= dt; if (S.jojo <= 0){ S.jojo = 28 + Math.random() * 20; if (S.t > 10) aviso(ch(['Tilín, tilín… un cascabel lonxe!', 'Jo, jo, jo… (moi baixiño)', 'Algo pasou correndo polo corredor…']), '', 2); }
    for (const e of T12) e.t -= dt; for (const e of T12.filter(e => e.t <= 0)){ T12.splice(T12.indexOf(e), 1); e.f(); }
    ateActualiza(dt);
    /* física: os agasallos que caen ao chan e os trastos que saen dos escondites */
    for (const a of AG) if (a.estado === 'chan' && a.vy != null){ a.vy += 420 * dt; a.yf += a.vy * dt; a.x = clamp(a.x + a.vx * dt, 14, CUARTOS[a.cuarto].w - 14); if (a.yf >= FY){ a.yf = FY; if (Math.abs(a.vy) < 40){ a.vy = null; a.vx = 0; } else { a.vy = -a.vy * .38; a.vx *= .6; } } }
    for (const o of S.trastos){ o.t -= dt; o.vy += 420 * dt; o.y += o.vy * dt; o.x = clamp(o.x + o.vx * dt, 10, CUARTOS[o.cuarto].w - 10); o.rot += o.vx * dt * .1; if (o.y >= FY - 1){ o.y = FY - 1; o.vy = Math.abs(o.vy) < 40 ? 0 : -o.vy * .35; o.vx *= .7; } } S.trastos = S.trastos.filter(o => o.t > 0);
    if (S.anda && Math.floor(S.anda / Math.PI) !== S.pasoN){ S.pasoN = Math.floor(S.anda / Math.PI); for (let i = 0; i < 2; i++) S.faiscas.push({x: S.x - S.dir * 5, y: FY, vx: -S.dir * 12 + (Math.random() - .5) * 10, vy: -8, t: .35, c: 'rgba(200,190,170,.6)'}); }
    for (const v of S.voos){ v.t += dt; if (v.t >= v.d){ v.it.voo = false; v.it.bote = S.t; if (v.fin) v.fin(); } } S.voos = S.voos.filter(v => v.t < v.d);
    for (const f of S.faiscas){ f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 160 * dt; } S.faiscas = S.faiscas.filter(f => f.t > 0);
    for (const b of S.globos) b.t -= dt; S.globos = S.globos.filter(b => b.t > 0);
    for (const a of S.avisos) a.t -= dt; S.avisos = S.avisos.filter(a => a.t > 0);
    for (const q of S.pop){ q.t -= dt; q.y -= dt * 18; } S.pop = S.pop.filter(q => q.t > 0);
    /* brillo dos escondites con agasallo (a pista) */
    if (Math.random() < dt / N.brillo){ const cand = todos.filter(e => e.cuarto === S.cuarto && e.ag && e.ag.estado === 'agochado'); if (cand.length){ const e = ch(cand); for (let i = 0; i < 5; i++) S.faiscas.push({x: e.x + rnd(16) - 8, y: e.y - 6 - rnd(10), vx: 0, vy: -8, t: .8, c: '#ffe27a', est: true}); } }
    if (S.t >= N.dur) return rematar(false);
    hud();
  }

  /* ---------- fondos dos cuartos (prerenderizados) ---------- */
  const BS = 3, FONDOS = {};
  function fondo(k){
    if (FONDOS[k]) return FONDOS[k];
    const c = CUARTOS[k], cv2 = document.createElement('canvas'); cv2.width = c.w * BS; cv2.height = WH * BS; const q = cv2.getContext('2d'); q.scale(BS, BS);
    const R = (x, y, w, h, col) => { q.fillStyle = col; q.fillRect(x, y, w, h); };
    const lg = (x0, y0, x1, y1, st) => { const gr = q.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, col]) => gr.addColorStop(o, col)); return gr; };
    const rg = (x, y, r0, r1, st) => { const gr = q.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([o, col]) => gr.addColorStop(o, col)); return gr; };
    const rr = (x, y, w, h, r, col, s, lw = .6) => { q.beginPath(); q.roundRect(x, y, w, h, r); if (col){ q.fillStyle = col; q.fill(); } if (s){ q.strokeStyle = s; q.lineWidth = lw; q.stroke(); } };
    const sombra = (x, w) => { q.fillStyle = 'rgba(40,24,12,.2)'; q.beginPath(); q.ellipse(x + w / 2, FY + 1.5, w / 2 + 3, 3, 0, 0, 7); q.fill(); };
    const parede = (col, col2) => { R(0, 0, c.w, FY, col); for (let x = 0; x < c.w; x += 26){ R(x, 8, 13, FY - 8, col2); for (let y = 20; y < FY - 8; y += 18) R(x + 6, y, 1.4, 1.4, 'rgba(160,130,90,.18)'); }
      R(0, 0, c.w, 8, '#e2dacb'); R(0, 8, c.w, 3, '#f4ecdc'); R(0, 11, c.w, 1, 'rgba(0,0,0,.12)'); R(0, 7, c.w, 1, 'rgba(0,0,0,.1)'); };   /* papel pintado con motivo e moldura do teito */
    const chan = tipo => { if (tipo === 'parque'){ q.fillStyle = lg(0, FY, 0, WH, [[0, '#ae5630'], [1, '#7a3416']]); q.fillRect(0, FY, c.w, WH - FY); for (let x = 0; x < c.w; x += 14) R(x, FY + ((x / 14) % 2 ? 0 : 8), .6, 12, 'rgba(0,0,0,.22)'); R(0, FY + 8, c.w, .5, 'rgba(0,0,0,.2)'); }
      else { q.fillStyle = lg(0, FY, 0, WH, [[0, '#d2cabc'], [1, '#a89e8c']]); q.fillRect(0, FY, c.w, WH - FY); for (let x = 0; x < c.w; x += 16) R(x, FY, .6, WH - FY, 'rgba(0,0,0,.12)'); }
      R(0, FY - 5, c.w, 5, '#e8dcc0'); R(0, FY - 5, c.w, 1, '#fff6e4'); R(0, FY - 1, c.w, 1, 'rgba(0,0,0,.12)'); R(0, FY, c.w, 1.4, 'rgba(0,0,0,.25)'); };
    const porta = x => { const w = 50, x0 = x - w / 2, top = 48;
      q.fillStyle = lg(0, top, 0, FY, [[0, '#3a2c20'], [1, '#1a120c']]); q.fillRect(x0, top, w, FY - top);
      q.fillStyle = 'rgba(255,220,150,.16)'; q.beginPath(); q.moveTo(x0 + 2, FY); q.lineTo(x0 + w - 2, FY); q.lineTo(x + 12, top + 4); q.lineTo(x - 12, top + 4); q.fill();   /* luz que sae do cuarto */
      R(x0 - 5, top - 6, w + 10, 6, '#6a4026'); R(x0 - 5, top - 6, w + 10, 1.4, '#8a5a36'); R(x0 - 5, top, 5, FY - top, '#6a4026'); R(x0 + w, top, 5, FY - top, '#6a4026'); R(x0 - 5, top, 1.2, FY - top, '#8a5a36'); R(x0 + w + 3.6, top, 1.2, FY - top, '#4a2a16');
      /* folla da porta, aberta contra a parede, con dous paneis e pomo */
      q.fillStyle = lg(x0 + w + 5, 0, x0 + w + 17, 0, [[0, '#9a6a40'], [1, '#6a4026']]); q.beginPath(); q.moveTo(x0 + w + 5, top); q.lineTo(x0 + w + 17, top + 6); q.lineTo(x0 + w + 17, FY - 3); q.lineTo(x0 + w + 5, FY); q.fill();
      q.strokeStyle = 'rgba(40,20,10,.45)'; q.lineWidth = .6; q.strokeRect(x0 + w + 8, top + 14, 6, 40); q.strokeRect(x0 + w + 8, top + 62, 6, 50); R(x0 + w + 14, 112, 2, 4, '#e8c060');
      q.fillStyle = 'rgba(40,24,12,.15)'; q.fillRect(x0 + w + 17, top + 6, 4, FY - top - 8); };
    const fiestra = (x, w, y = 40, h = 64) => { (c.fiestras = c.fiestras || []).push([x + 4, y + 4, w - 8, h - 8]); q.fillStyle = 'rgba(170,190,255,.10)'; q.beginPath(); q.moveTo(x + 4, FY); q.lineTo(x + w - 4, FY); q.lineTo(x + w + 26, WH); q.lineTo(x + 30, WH); q.fill(); rr(x, y, w, h, 1, '#f4f2ee', '#b8b8b2', 1.2); q.fillStyle = lg(0, y, 0, y + h, [[0, '#0e1a3a'], [1, '#2a3a6a']]); q.fillRect(x + 4, y + 4, w - 8, h - 8); for (let i = 0; i < 6; i++) R(x + 6 + (i * 19) % (w - 12), y + 7 + (i * 13) % (h - 20), .8, .8, '#fff8d0'); R(x + w / 2 - .8, y + 4, 1.6, h - 8, '#e8e6e0'); };
    const cama = (x, w, colcha, col2) => { rr(x, 112, 6, 64, 1, '#6a4428', '#3a2414', .6); R(x + 6, 140, w - 6, 8, '#f4f0e8'); q.fillStyle = colcha; q.beginPath(); q.roundRect(x + 4, 134, w - 2, 20, 3); q.fill(); for (let xx = x + 10; xx < x + w; xx += 10) R(xx, 136, 1.4, 16, col2);
      rr(x + 8, 128, 18, 8, 3, '#ffffff', '#ddd', .4); R(x + 4, 154, w - 2, 4, '#5a3a22'); R(x + 6, 158, 3, 18, '#4a2a18'); R(x + w - 6, 158, 3, 18, '#4a2a18'); q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(x + 9, 158, w - 15, 18); };
    const armario = (x, w, col = '#e8dcc4', h = 120) => { rr(x, FY - h, w, h, 1, col, '#a89878', .7); R(x + w / 2 - .4, FY - h + 4, .8, h - 8, '#a89878'); R(x + w / 2 - 4, FY - h / 2, 2, 6, '#8a7a5a'); R(x + w / 2 + 2, FY - h / 2, 2, 6, '#8a7a5a'); sombra(x, w); };
    const lampada = x => { q.fillStyle = rg(x, FY + 4, 2, 50, [[0, 'rgba(255,230,170,.22)'], [1, 'rgba(255,230,170,0)']]); q.beginPath(); q.ellipse(x, FY + 6, 50, 9, 0, 0, 7); q.fill(); R(x, 8, 1.4, 10, '#888'); q.fillStyle = '#f4ecd8'; q.beginPath(); q.moveTo(x - 9, 26); q.lineTo(x + 10, 26); q.lineTo(x + 6, 18); q.lineTo(x - 5, 18); q.fill(); q.fillStyle = rg(x, 30, 3, 130, [[0, 'rgba(255,230,170,.25)'], [1, 'rgba(255,230,170,0)']]); q.fillRect(x - 140, 8, 280, FY); };
    const alfombra = (x, w, c1, c2) => { rr(x, FY + 2, w, 13, 3, c1, 'rgba(0,0,0,.25)', .6); for (let xx = x + 4; xx < x + w - 4; xx += 6) R(xx, FY + 8, 3, 1.4, c2); R(x + 2, FY + 3.4, w - 4, .8, c2); R(x + 2, FY + 12.4, w - 4, .8, c2); };
    const cortinas = (x, w, y, h, col, col2) => { for (let i = 0; i < 6; i++){ R(x - 8 + i * 2.4, y - 4, 2.4, h + 10, i % 2 ? col : col2); R(x + w + 8 - (i + 1) * 2.4, y - 4, 2.4, h + 10, i % 2 ? col : col2); } R(x - 10, y - 6, w + 20, 2.4, '#8a6a44'); };
    const andel = (x, y, w, libros) => { R(x, y, w, 2.4, '#8a5a34'); for (let i = 0; i < libros; i++){ const hh = 7 + (i * 7) % 4; R(x + 2 + i * 3.4, y - hh, 2.8, hh, ['#c8302a', '#2a5ab8', '#e8c050', '#2a7a3a', '#8a3a9a', '#e86a3a'][i % 6]); } };
    const cadro = (x, y, w, h, c1, c2) => { rr(x, y, w, h, 1, '#e8d8a8', '#a88a4a', 1); R(x + 2.5, y + 2.5, w - 5, h - 5, lg(0, y, 0, y + h, [[0, c1], [1, c2]])); };
    const mesiña = (x, col = '#8a5a34') => { rr(x - 9, 142, 18, 34, 1, col, '#3a2414', .6); R(x - 7, 152, 14, 1, 'rgba(0,0,0,.3)'); R(x - 1, 157, 2, 2, '#e8c060'); q.fillStyle = '#f4ecd8'; q.beginPath(); q.moveTo(x - 6, 130); q.lineTo(x + 6, 130); q.lineTo(x + 4, 122); q.lineTo(x - 4, 122); q.fill(); R(x - .6, 130, 1.2, 12, '#c8a860'); };
    switch (k){
      case 'corredor': {
        parede('#efe5d0', '#ebe0c8'); R(0, 106, c.w, 3, '#c8a878'); R(0, 106, c.w, .8, '#e0c498'); for (let y = 112; y < FY - 4; y += 8) R(0, y, c.w, .5, 'rgba(120,90,60,.1)');   /* friso de madeira */
        for (const p of PORTAS) porta(p.x);
        rr(218, 128, 56, 48, 1, lg(218, 0, 274, 0, [[0, '#9a6a40'], [1, '#7a4a28']]), '#4a2a18', .7); R(220, 128, 52, 2, '#b07a48'); R(220, 142, 52, 1, 'rgba(0,0,0,.3)'); R(220, 158, 52, 1, 'rgba(0,0,0,.3)'); for (const x of [234, 258]){ R(x, 135, 2, 2, '#e8c060'); R(x, 150, 2, 2, '#e8c060'); R(x, 166, 2, 2, '#e8c060'); } sombra(218, 56);   /* aparador */
        q.fillStyle = '#e8d8b0'; q.fillRect(228, 116, 6, 12); q.fillStyle = '#f4ecd8'; q.beginPath(); q.moveTo(224, 116); q.lineTo(238, 116); q.lineTo(235, 108); q.lineTo(227, 108); q.fill(); q.fillStyle = '#c84a3a'; q.fillRect(246, 120, 10, 8); q.fillStyle = '#2a7a3a'; q.fillRect(260, 118, 8, 10);
        rr(222, 58, 46, 36, 1, '#e8d8a8', '#a88a4a', 1.2); R(226, 62, 38, 28, lg(0, 62, 0, 90, [[0, '#8ab8d8'], [1, '#e8d0a0']])); q.fillStyle = '#5a8a4a'; q.beginPath(); q.moveTo(226, 90); q.lineTo(240, 74); q.lineTo(252, 90); q.fill();
        rr(678, 152, 24, 24, 2, '#b86a3a', '#6a3a1a', .6); R(678, 152, 24, 3, '#c87a4a'); for (let k2 = 0; k2 < 11; k2++){ q.fillStyle = k2 % 2 ? '#2a7a3a' : '#3a8a4a'; q.beginPath(); q.ellipse(690 + Math.cos(k2 * 1.3) * 9, 136 - k2 * 2.4, 4, 9, Math.cos(k2), 0, 7); q.fill(); }   /* planta */
        rr(930, 146, 36, 30, 1, '#f2ead8', '#b8a888', .7); R(932, 160, 32, 1, 'rgba(0,0,0,.2)'); R(936, 140, 9, 6, '#3a3a40'); R(950, 141, 10, 5, '#8a2a2a'); R(946, 152, 4, 2, '#a89a7a');   /* zapateiro */
        R(990, 64, 2.4, 112, '#5a3420'); R(978, 64, 26, 3, '#5a3420'); R(984, 174, 14, 2, '#5a3420'); for (const [x, col] of [[981, '#2a3a5a'], [991, '#7a2a2a'], [1001, '#4a4a4a']]){ q.fillStyle = col; q.beginPath(); q.moveTo(x - 5, 68); q.lineTo(x + 5, 68); q.lineTo(x + 8, 124); q.lineTo(x - 8, 124); q.fill(); q.fillStyle = 'rgba(255,255,255,.1)'; q.fillRect(x - 4, 70, 2, 50); }   /* perchero con abrigos */
        rr(1012, 48, 46, FY - 48, 1, lg(1012, 0, 1058, 0, [[0, '#7a4a2a'], [1, '#5a3418']]), '#3a2010', 1); for (const y of [58, 112]) rr(1018, y, 34, 46, 1, null, '#3a2010', .7); R(1050, 112, 3, 3, '#e8c060');   /* porta da rúa */
        q.strokeStyle = '#2a6a3a'; q.lineWidth = 4; q.beginPath(); q.arc(1035, 82, 9, 0, 7); q.stroke(); for (let k2 = 0; k2 < 7; k2++){ q.fillStyle = '#d8303a'; q.beginPath(); q.arc(1035 + Math.cos(k2) * 9, 82 + Math.sin(k2) * 9, 1.2, 0, 7); q.fill(); }
        for (const x of [110, 380, 570, 810]) lampada(x); chan('madeira'); break; }
      case 'sala': {
        parede('#ece0c8', '#e6dac0'); for (let x = 0; x < c.w; x += 3){ R(x, 12 + Math.sin(x / 26 * Math.PI) ** 2 * 7, 3, 3, (x / 3) % 2 ? '#2a6a3a' : '#3a8a4a'); }
        porta(c.porta); rr(70, 56, 54, FY - 56, 1, '#f8f6f0', '#c8c4b8', .8); for (let k2 = 0; k2 < 2; k2++) R(74, 60 + k2 * 28, 46, 25, 'rgba(214,232,238,.8)'); rr(74, 118, 46, 54, 1, '#f2eee4', '#c8c4b8', .5); sombra(70, 54);
        rr(150, 54, 46, 28, 1.5, '#1a1a1e', '#000', .6); cadro(220, 50, 30, 24, '#9ac0d8', '#e8d0a0');
        R(500, 8, 40, FY - 8, '#1a2448'); for (let x = 500; x < c.w; x += 5) if (x < 508 || x > 528) R(x, 10, 5, FY - 10, (x / 5) % 2 ? '#e4d8c0' : '#d2c4aa');
        cadro(330, 52, 30, 22, '#e8c8a0', '#a8c8e8'); lampada(250); chan('parque'); rr(140, FY + 2, 220, 14, 2, '#8a2a2a', '#5a1414', .6); break; }
      case 'cocina': {
        R(0, 0, c.w, FY, '#f3ecdc'); for (let y = 8; y < FY; y += 10) for (let x = 0; x < c.w; x += 10){ q.fillStyle = lg(x, y, x + 10, y + 10, [[0, '#fffdf6'], [1, '#f1e9d6']]); q.fillRect(x + .4, y + .4, 9.2, 9.2); } R(0, 0, c.w, 8, '#e6dfd0');
        porta(c.porta); rr(66, 20, 62, FY - 20, 1, lg(66, 0, 128, 0, [[0, '#86a698'], [1, '#6e8e80']]), '#4a6a5c', .8); for (const x of [69, 98]){ rr(x, 23, 27, 46, 1, '#8aaa9c', '#5a7a6c', .6); rr(x, 72, 27, FY - 76, 1, '#8aaa9c', '#5a7a6c', .6); }
        rr(134, 60, 30, FY - 60, 3, lg(134, 0, 164, 0, [[0, '#ffffff'], [1, '#cfcfca']]), '#9a9a96', .7); R(134, 100, 30, 1.4, '#b8b8b4'); sombra(134, 30);
        fiestra(190, 70, 38, 60); R(280, 118, 60, 3, '#bfae8c'); R(280, 121, 60, FY - 121, '#f2ead8'); rr(292, 128, 40, 40, 1, '#f6f0e2', '#c8b898', .5); R(308, 146, 8, 1.4, '#a89a7a');
        R(214, 128, 76, 4, '#ffffff'); R(218, 132, 3, 44, '#a8845a'); R(282, 132, 3, 44, '#a8845a'); q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(221, 140, 61, 36);
        lampada(240); chan('baldosa'); break; }
      case 'bano1': case 'bano2': {
        R(0, 0, c.w, FY, '#e8f0f2'); for (let y = 8; y < FY; y += 8) for (let x = 0; x < c.w; x += 8) R(x + .4, y + .4, 7.2, 7.2, y > 100 ? '#c8dce4' : '#f2f6f8'); R(0, 0, c.w, 8, '#e2e6e8');
        porta(c.porta);
        rr(64, 132, 44, 44, 1, '#f4f0e8', '#b8b0a0', .6); R(84, 140, 2, 8, '#a89a7a'); rr(66, 122, 40, 10, 3, '#ffffff', '#c8c8c8', .5); R(84, 112, 2, 10, '#c8ccd0'); rr(70, 60, 32, 44, 1, 'rgba(200,230,240,.9)', '#a8b0b8', 1);   /* lavabo e espello */
        if (k === 'bano1'){ rr(124, 140, 64, 36, 4, '#ffffff', '#c8c8c8', .7); R(126, 92, 60, 2, '#c8ccd0'); for (let x = 128; x < 160; x += 4) R(x, 94, 4, 50, x % 8 ? '#9ad0e0' : '#b8e0ec');
          rr(204, 144, 16, 32, 2, '#ffffff', '#c8c8c8', .5); rr(202, 136, 20, 10, 4, '#ffffff', '#c8c8c8', .5); rr(214, 150, 22, 26, 3, '#c8a878', '#8a6a44', .6); for (let y = 152; y < 174; y += 3) R(215, y, 20, .6, 'rgba(0,0,0,.15)'); }
        else { rr(134, 70, 50, 106, 1, 'rgba(210,235,245,.6)', '#a8b8c0', 1); R(158, 70, 1, 106, 'rgba(160,180,190,.8)'); R(150, 60, 18, 4, '#c8ccd0'); rr(190, 144, 16, 32, 2, '#ffffff', '#c8c8c8', .5); }
        lampada(c.w / 2); chan('baldosa'); break; }
      case 'hab1': {
        parede('#e8eef4', '#e2e8f0'); porta(c.porta); fiestra(120, 70); R(120, 104, 70, 3, '#e8e6e0');
        rr(70, 132, 44, 44, 2, null, '#7a8a9a', 1.2); q.fillStyle = 'rgba(200,220,240,.5)'; q.fillRect(71, 133, 42, 43); for (let x = 74; x < 112; x += 6) R(x, 132, .8, 44, '#7a8a9a'); R(70, 166, 44, 10, '#f0e8f4');   /* cuna de viaxe de Atenea */
        cama(130, 86, '#e8a8c0', '#f2c8d8'); mesiña(232); armario(262, 36, '#f4f0e8'); cadro(212, 50, 22, 18, '#f2c8d8', '#a8d0e8'); lampada(180); chan('parque'); break; }
      case 'hab2': {
        parede('#efe6d6', '#e9dfcc'); porta(c.porta); fiestra(118, 60);
        for (const [x, y, w, h] of [[66, 148, 30, 28], [72, 124, 24, 24], [98, 156, 22, 20]]){ rr(x, y, w, h, 1, '#c89a5a', '#8a6a3a', .6); R(x, y + h / 2 - .5, w, 1, 'rgba(0,0,0,.15)'); R(x + w / 2 - 2, y, 4, h, 'rgba(255,255,255,.18)'); }   /* caixas */
        rr(132, 132, 76, 26, 4, '#6a7a8a', '#3a4a5a', .7); rr(132, 150, 76, 16, 3, '#7a8a9a', '#3a4a5a', .6); R(136, 166, 3, 10, '#2a2a2a'); R(200, 166, 3, 10, '#2a2a2a');   /* sofá cama */
        armario(240, 44, '#d8c8a8'); lampada(150); chan('parque'); break; }
      case 'hab3': {
        parede('#f2eadc', '#ece2d0'); porta(c.porta); fiestra(180, 60);
        R(74, 130, 46, 4, '#f4f0e8'); R(76, 134, 3, 42, '#c8c0b0'); R(114, 134, 3, 42, '#c8c0b0'); rr(96, 110, 16, 18, 1, '#2a2a30', '#111', .5); R(98, 112, 12, 12, '#4a6a9a'); rr(78, 118, 10, 12, 1, '#c84a7a'); rr(82, 146, 18, 6, 2, '#d8d0c0');   /* escritorio */
        cama(132, 92, '#6a9ac8', '#8ab8e0'); armario(268, 44, '#f4f0e8', 124); cadro(150, 50, 26, 20, '#f2c8a0', '#a8c8e8'); lampada(170); chan('parque'); break; }
      case 'hab4': {
        parede('#f0e6d4', '#eadfca'); porta(c.porta); armario(70, 44, '#e8dcc4', 126);
        cama(150, 96, '#f4f0e8', '#d8d0c0'); R(154, 136, 92, 3, '#c8a060');
        rr(246, 128, 34, 48, 1, '#8a5a34', '#4a2a18', .7); for (const y of [138, 150, 162]) R(248, y, 30, 1, 'rgba(0,0,0,.3)'); rr(252, 100, 22, 26, 1, 'rgba(210,230,240,.9)', '#a88a4a', 1);   /* cómoda e espello */
        cadro(180, 50, 34, 24, '#e8c8a0', '#a8c8e8');
        /* a galería acristalada (ao fondo, á dereita) */
        R(310, 8, 110, FY - 8, '#1a2448'); for (let i = 0; i < 9; i++) R(314 + (i * 23) % 100, 16 + (i * 17) % 60, .8, .8, '#fff8d0');
        for (let x = 310; x <= 420; x += 22) R(x, 8, 2.4, FY - 8, '#f4f2ee'); R(310, 96, 110, 2.4, '#f4f2ee'); R(310, 8, 110, 3, '#f4f2ee');
        for (const x of [334, 352, 368]){ rr(x - 6, 152, 12, 14, 1, '#b86a3a', '#6a3a1a', .5); for (let k2 = 0; k2 < 5; k2++){ q.fillStyle = '#3a8a4a'; q.beginPath(); q.ellipse(x + Math.cos(k2 * 1.3) * 5, 146 - k2 * 2, 2.6, 6, Math.cos(k2), 0, 7); q.fill(); } R(x - 7, 166, 14, 10, '#c8b898'); }
        rr(384, 140, 30, 4, 1, '#6a4428'); R(386, 144, 3, 32, '#3a2a1a'); R(408, 144, 3, 32, '#3a2a1a'); q.strokeStyle = '#3a2a1a'; q.lineWidth = .8; for (let k2 = 0; k2 < 5; k2++){ q.beginPath(); q.moveTo(388 + k2 * 5, 166); q.lineTo(390 + k2 * 5, 176); q.stroke(); }
        rr(388, 126, 20, 14, 2, '#2a2a2a', '#111', .5); R(392, 130, 12, 4, '#c8a050');   /* máquina de coser antiga */
        lampada(200); chan('parque'); break; }
    }
    /* detalles de cada cuarto */
    switch (k){
      case 'corredor': alfombra(30, 900, '#7a2a2a', '#e8c060'); for (const [x, y, c1, c2] of [[104, 62, '#e8c8a0', '#a8c8e8'], [372, 58, '#c8d8a0', '#e8a888'], [466, 64, '#a8c0e8', '#f2d8a8'], [560, 58, '#f2c8d8', '#c8e0f0'], [800, 60, '#e8d0a0', '#a8c0d8']]){ rr(x, y, 20, 24, 1, '#f4ecd8', '#8a6a3a', 1); R(x + 3, y + 3, 14, 18, lg(0, y, 0, y + 24, [[0, c1], [1, c2]])); } break;
      case 'sala': R(150, 84, 46, 2, '#2a2a30'); break;
      case 'hab1': alfombra(118, 110, '#f2c8d8', '#ffffff'); cortinas(120, 70, 40, 64, '#f2d8e0', '#e8c8d4'); q.fillStyle = '#e8303a'; q.beginPath(); q.arc(108, 170, 5, 0, 7); q.fill(); q.fillStyle = '#ffffff'; q.fillRect(104, 169, 8, 1.4); for (const [x, c1] of [[200, '#2a7ac8'], [206, '#e8c050'], [203, '#3a9a4a']]) R(x, x === 203 ? 166 : 170, 5, 5, c1); andel(200, 96, 40, 9); break;
      case 'hab2': cortinas(118, 60, 40, 64, '#c8b898', '#b8a888'); alfombra(130, 90, '#5a6a7a', '#c8c0b0'); andel(66, 96, 44, 10); q.strokeStyle = '#3a3a40'; q.lineWidth = 1.2; q.beginPath(); q.arc(232, 168, 7, 0, 7); q.stroke(); break;
      case 'hab3': cortinas(180, 60, 40, 64, '#a8c8e8', '#98b8d8'); alfombra(140, 100, '#6a9ac8', '#f4f0e8'); andel(70, 96, 50, 12); rr(232, 56, 24, 32, 1, '#f2e8d8', '#a8a090', .6); R(235, 60, 18, 14, '#e86a8a'); R(235, 76, 18, 2, '#3a3a40'); R(235, 80, 12, 2, '#3a3a40');
        for (const [x, c1] of [[248, '#e86a8a'], [256, '#f4f0e8']]){ q.fillStyle = c1; q.beginPath(); q.ellipse(x, 174, 5, 2, 0, 0, 7); q.fill(); } break;
      case 'hab4': alfombra(150, 110, '#c8a060', '#8a5a34'); andel(118, 96, 30, 7); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(256, 104, 3, 18); for (const [x, c1] of [[160, '#c84a7a'], [168, '#c84a7a']]){ q.fillStyle = c1; q.beginPath(); q.ellipse(x, 174, 4, 2, 0, 0, 7); q.fill(); } break;
      case 'bano1': case 'bano2': R(c.w - 40, 70, 3, 40, '#c8ccd0'); for (let i = 0; i < 2; i++) rr(c.w - 46 + i * 9, 74, 8, 28, 1, i ? '#f2a8a8' : '#a8d0f0', null); q.fillStyle = 'rgba(255,255,255,.45)'; q.fillRect(74, 64, 3, 30); rr(48, 174, 30, 3, 1, '#7ab8d8'); break;
      case 'cocina': for (const [x, c1] of [[222, '#e8303a'], [232, '#f2a030'], [242, '#e8c050']]){ q.fillStyle = c1; q.beginPath(); q.arc(x, 124, 3, 0, 7); q.fill(); } break;
    }
    /* sombra suave nas esquinas */
    const vg = q.createLinearGradient(0, 0, 0, FY); vg.addColorStop(0, 'rgba(30,20,10,.12)'); vg.addColorStop(.25, 'rgba(30,20,10,0)'); q.fillStyle = vg; q.fillRect(0, 0, c.w, FY);
    if (k === 'sala') c.fiestras = [[500, 10, 40, 90]]; if (k === 'hab4') c.fiestras = [[312, 10, 108, 84]];
    return FONDOS[k] = cv2;
  }

  for (const k of Object.keys(CUARTOS)) fondo(k);   /* prepara todos os cuartos (e as súas fiestras) de antemán */
  /* ---------- debuxos dinámicos ---------- */
  /* os mobles ábrense cando Leo busca: portas, colchas, cortinas… */
  function abrirMoble(e, tt){
    const t0 = S.abreE.get(e); if (t0 == null) return; const dt = S.t - t0, k = clamp(dt / .18, 0, 1) * clamp((1.5 - dt) / .3, 0, 1); if (k <= 0){ if (dt > 1.5) S.abreE.delete(e); return; }
    const n = e.n, x = e.x, y = e.y;
    if (/armario|vitrina|aparador|zapateiro|moble|cómoda|caixón|escritorio|armariño|máquina/.test(n)){ const w = 22, h = 26; g.fillStyle = '#2a1e16'; g.fillRect(x - w / 2, y - h, w, h); g.fillStyle = 'rgba(255,230,170,.15)'; g.fillRect(x - w / 2 + 2, y - h + 2, w - 4, 3);
      const ww = (w / 2) * (1 - k * .75); g.fillStyle = '#d8bc90'; g.strokeStyle = '#8a6a44'; g.lineWidth = .5;
      g.fillRect(x - w / 2 - (w / 2 - ww), y - h, ww, h); g.strokeRect(x - w / 2 - (w / 2 - ww), y - h, ww, h); g.fillRect(x + w / 2, y - h, ww, h); g.strokeRect(x + w / 2, y - h, ww, h); }
    else if (/cama|sofá/.test(n)){ g.fillStyle = n.includes('sofá') ? '#c4c4c4' : 'rgba(240,220,230,.95)'; g.save(); g.translate(x - 20, y - (n.includes('sofá') ? 22 : 18)); g.rotate(-k * .35); g.fillRect(0, 0, 40, 4); g.restore(); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x - 20, y - 14, 40, 14); }
    else if (/bañeira|ducha|cortina/.test(n)){ g.fillStyle = n === 'a cortina' ? '#d2c4aa' : '#9ad0e0'; for (let i = 0; i < 4; i++) g.fillRect(x - 14 - k * 10 + i * 3, y - 70, 3, 70); }
    else if (/caixas|cesto|planta|abrigos|cuna|mesa|neveira/.test(n)){ g.save(); g.translate(x, y); g.rotate(Math.sin(tt * 26) * .08 * k); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(-12, -14, 24, 14); g.restore(); }
  }
  function trasto(o){ const x = o.x, y = o.y; g.save(); g.translate(x, y); g.rotate(o.rot);
    switch (o.tipo){
      case 'lagosta': { g.rotate(-o.rot); g.scale(1.4, 1.4); const m = Math.sin(S.t * 14) * .25; g.scale(o.vx < 0 ? -1 : 1, 1); g.fillStyle = '#c8302a';
        g.beginPath(); g.ellipse(0, -3, 7, 2.6, 0, 0, 7); g.fill(); for (let i = 0; i < 3; i++){ g.beginPath(); g.ellipse(-7 - i * 2.4, -3 + i * .4, 1.8, 2 - i * .3, 0, 0, 7); g.fill(); } g.beginPath(); g.moveTo(-13, -3); g.lineTo(-16, -6); g.lineTo(-16, 0); g.fill();
        g.save(); g.translate(6, -4); g.rotate(-.5 + m); g.fillRect(0, -.6, 5, 1.2); g.beginPath(); g.ellipse(6.5, 0, 2.6, 1.6, 0, 0, 7); g.fill(); g.restore(); g.save(); g.translate(6, -2); g.rotate(.3 - m); g.fillRect(0, -.6, 5, 1.2); g.beginPath(); g.ellipse(6.5, 0, 2.6, 1.6, 0, 0, 7); g.fill(); g.restore();
        g.strokeStyle = '#a82020'; g.lineWidth = .5; g.beginPath(); g.moveTo(7, -5); g.quadraticCurveTo(14, -12, 18, -9 + m * 4); g.moveTo(7, -5); g.quadraticCurveTo(12, -13, 16, -13 - m * 4); g.stroke(); for (let i = 0; i < 4; i++){ g.beginPath(); g.moveTo(-2 + i * 2.4, -1); g.lineTo(-3 + i * 2.4 + Math.sin(S.t * 20 + i) , 1.4); g.stroke(); }
        g.fillStyle = '#111'; g.beginPath(); g.arc(6, -5.4, .7, 0, 7); g.fill(); break; }
      case 'galina': { g.rotate(-o.rot); g.scale(1.3, 1.3); const p2 = Math.sin(S.t * 18), ab = Math.abs(Math.sin(S.t * 9)); g.scale(o.vx < 0 ? -1 : 1, 1);
        g.strokeStyle = '#e8a020'; g.lineWidth = .8; g.beginPath(); g.moveTo(-1, -3); g.lineTo(-1 + p2 * 1.6, 0); g.moveTo(1.4, -3); g.lineTo(1.4 - p2 * 1.6, 0); g.stroke();
        g.fillStyle = '#f6f2ea'; g.beginPath(); g.ellipse(0, -6, 5, 3.6, -.1, 0, 7); g.fill(); g.beginPath(); g.moveTo(-4, -7); g.lineTo(-7, -10); g.lineTo(-5, -5); g.fill();
        g.save(); g.translate(-.5, -7); g.rotate(-.6 - ab * .5); g.fillStyle = '#e4ddd0'; g.beginPath(); g.ellipse(0, 0, 3, 1.6, 0, 0, 7); g.fill(); g.restore();
        g.fillStyle = '#f6f2ea'; g.beginPath(); g.arc(4, -9.4, 2.2, 0, 7); g.fill(); g.fillStyle = '#d8302a'; g.beginPath(); g.arc(3.6, -11.8, 1, 0, 7); g.arc(4.6, -11.6, .9, 0, 7); g.fill(); g.fillRect(4.6, -8.6, .9, 1.6);
        g.fillStyle = '#e8a020'; g.beginPath(); g.moveTo(6, -9.6); g.lineTo(8, -9); g.lineTo(6, -8.4); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(4.8, -9.8, .45, 0, 7); g.fill();
        for (let i = 0; i < 3; i++){ g.fillStyle = 'rgba(240,236,228,.8)'; g.fillRect(-6 - i * 3 - (S.t * 30 % 3), -8 + Math.sin(S.t * 7 + i) * 3, 1.2, .6); } break; }
      case 'bib': g.fillStyle = 'rgba(240,250,255,.95)'; g.fillRect(-2.4, -8, 4.8, 8); g.fillStyle = '#f2a8c8'; g.fillRect(-2.6, -9.6, 5.2, 2); g.fillStyle = '#f8d0a0'; g.beginPath(); g.ellipse(0, -11, 1.6, 2, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(-1.8, -6, 3.6, 4); break;
      case 0: g.fillStyle = '#c8302a'; g.fillRect(-2, -8, 4, 6); g.fillRect(-2, -3, 6, 3); g.fillStyle = '#fff'; g.fillRect(-2, -8, 4, 1.4); break;
      case 1: g.fillStyle = '#2a2a30'; g.fillRect(-1.6, -9, 3.2, 9); g.fillStyle = '#c8302a'; g.fillRect(-.8, -8, 1.6, 1.2); break;
      case 2: g.fillStyle = '#f2a8c8'; g.beginPath(); g.arc(0, -3, 2.4, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(-.8, -6.6, 1.6, 2); break;
      case 3: g.fillStyle = '#e8c890'; g.beginPath(); g.ellipse(0, -1.6, 3, 1.6, 0, 0, 7); g.fill(); break;
      case 4: g.fillStyle = '#5a7ab8'; g.beginPath(); g.ellipse(0, -1.6, 4, 2, 0, 0, 7); g.fill(); break;
      case 6: g.fillStyle = '#c8a050'; g.beginPath(); g.arc(0, -1.6, 1.6, 0, 7); g.fill(); break;
      case 7: g.fillStyle = '#2a7ac8'; g.fillRect(-4, -4, 8, 3); g.fillStyle = '#222'; g.beginPath(); g.arc(-2.4, -.8, 1, 0, 7); g.arc(2.4, -.8, 1, 0, 7); g.fill(); break;
      default: g.fillStyle = '#e8c060'; g.fillRect(-1, -6, 2, 6);
    } g.restore(); }
  function agasallo(a, x, y, s = 1){
    const w = [10, 13, 17][a.tam] * s, h = [8, 10, 13][a.tam] * s;
    if (a.bote && S.t - a.bote < .25) y -= Math.sin((S.t - a.bote) / .25 * Math.PI) * 2.4;
    g.fillStyle = a.c1; g.fillRect(x - w / 2, y - h, w, h); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(x - w / 2, y - h, w, 1.4);
    g.fillStyle = a.c2; g.fillRect(x - 1, y - h, 2, h); g.fillRect(x - w / 2, y - h / 2 - 1, w, 2);
    g.beginPath(); g.ellipse(x - 2.4, y - h - 1.6, 2.4, 1.6, -.5, 0, 7); g.ellipse(x + 2.4, y - h - 1.6, 2.4, 1.6, .5, 0, 7); g.fill();
    g.fillStyle = '#fffaf0'; g.fillRect(x + w / 2 - 4, y - h + 1, 3.4, 2.4);
  }
  function pinta(id, x, yp, o = {}){
    const alto = ALTO * NPR.kh(id) * (o.esc || 1), sp = (o.nadal ? NPR.nadal : NPR.sprite)(id, 0, o.expr, o.fr || 0, o.pose);
    if (o.sombra !== false){ g.fillStyle = 'rgba(40,20,10,.25)'; g.beginPath(); g.ellipse(x, yp, alto * .16, 2.4, 0, 0, 7); g.fill(); }
    g.imageSmoothingEnabled = false; NPR.pon(g, sp, x, yp, alto, o.flip); g.imageSmoothingEnabled = true;
  }
  const MESA_X = 252, MW = 226, SENTADOS = [['aurita', 152], ['guillermo', 174], ['aurea', 196], ['isidro', 218], ['isa', 240], ['sofia', 260], ['atenea', 278], ['iris', 296], ['alfonso', 318], ['veronica', 340], ['adrian', 360]];
  function salaDinamica(tt){
    /* árbore, cos agasallos debaixo */
    const ax = ARBORE, ay = FY; g.fillStyle = '#c8302a'; g.fillRect(ax - 7, ay - 11, 14, 11); g.fillStyle = '#5a3a20'; g.fillRect(ax - 1.5, ay - 15, 3, 5);
    for (let k = 0; k < 5; k++){ const w = 28 - k * 5.4, y = ay - 15 - k * 18; g.fillStyle = k % 2 ? '#1e6a2e' : '#2a7a3a'; g.beginPath(); g.moveTo(ax - w, y); g.lineTo(ax, y - 25); g.lineTo(ax + w, y); g.closePath(); g.fill(); }
    for (let k = 0; k < 16; k++){ const by = ay - 22 - k * 6, bx = ax + Math.sin(k * 2.3) * (22 - k * 1.3); g.fillStyle = k % 3 ? '#e8c050' : '#c8ccd4'; g.beginPath(); g.arc(bx, by, 2.2, 0, 7); g.fill();
      { const lx = ax + Math.cos(k * 1.7) * (20 - k * 1.1), ly = by - 3, c = ['#ff5a4a', '#ffd23a', '#5ab8ff', '#7aff8a', '#ff9ad8'][k % 5]; g.globalAlpha = .3 + .7 * Math.max(0, Math.sin(tt * 3 + k * 1.7)); const gr = g.createRadialGradient(lx, ly, .3, lx, ly, 3.6); gr.addColorStop(0, c + 'bb'); gr.addColorStop(1, c + '00'); g.fillStyle = gr; g.fillRect(lx - 4, ly - 4, 8, 8); g.fillStyle = c; g.beginPath(); g.arc(lx, ly, 1, 0, 7); g.fill(); g.globalAlpha = 1; } }
    { const gr = g.createRadialGradient(ax, ay + 4, 2, ax, ay + 4, 60); gr.addColorStop(0, `rgba(255,200,120,${.2 + .05 * Math.sin(tt * 3)})`); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(ax - 60, ay - 40, 120, 60); }   /* o brillo da árbore no chan */
    g.fillStyle = '#ffe27a'; g.beginPath(); for (let k = 0; k < 10; k++){ const r = k % 2 ? 2.2 : 5.4, a = k * Math.PI / 5 - Math.PI / 2; g.lineTo(ax + Math.cos(a) * r, ay - 106 + Math.sin(a) * r); } g.fill();
    { const fl = clamp(1 - (S.t - S.arbFlash) / 1.2, 0, 1), gl = .25 + .1 * Math.sin(tt * 2) + fl * .6; const gr = g.createRadialGradient(ax, ay - 106, 1, ax, ay - 106, 14 + fl * 30); gr.addColorStop(0, `rgba(255,236,150,${gl})`); gr.addColorStop(1, 'rgba(255,236,150,0)'); g.fillStyle = gr; g.fillRect(ax - 50, ay - 160, 100, 100);
      if (fl > 0) for (let k = 0; k < 8; k++){ const an = k * Math.PI / 4 + tt, r = 8 + (1 - fl) * 30; g.fillStyle = `rgba(255,240,180,${fl})`; g.beginPath(); g.arc(ax + Math.cos(an) * r, ay - 106 + Math.sin(an) * r, 1.4, 0, 7); g.fill(); } }
    if (S.arbore.length){ const gr = g.createRadialGradient(ax, FY - 6, 2, ax, FY - 6, 34); gr.addColorStop(0, `rgba(255,220,140,${.18 + .06 * Math.sin(tt * 3)})`); gr.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = gr; g.fillRect(ax - 40, FY - 40, 80, 50); }
    S.arbore.forEach((a, i) => { if (!a.voo){ const [x, y] = pilaXY(i); agasallo(a, x, y + Math.sin(tt * 2.4 + i) * .4); } });
    /* sofá */
    { const sx = 394, sw = 70; g.fillStyle = '#a8a8a8'; g.beginPath(); g.roundRect(sx, 124, sw, 24, 5); g.fill(); g.fillStyle = '#c4c4c4'; g.beginPath(); g.roundRect(sx - 2, 148, sw + 4, 14, 4); g.fill(); g.fillStyle = '#a0a0a0'; g.fillRect(sx - 2, 160, sw + 4, 5); g.fillStyle = '#3a2a24'; g.fillRect(sx + 2, 165, 3, 11); g.fillRect(sx + sw - 5, 165, 3, 11);
      for (const x of [sx + 6, sx + 28, sx + 50]){ g.fillStyle = x === sx + 28 ? '#6a9a5a' : '#f4f4f0'; g.beginPath(); g.roundRect(x, 130, 14, 14, 3); g.fill(); } }
    /* a familia á mesa, coa roupa de Nadal; detrás e diante */
    const chamaQuen = S.chamada && S.chamada.quen;
    for (const [id, x] of SENTADOS) if (!(id === 'atenea' && S.ate)) pinta(id, x + Math.sin(tt * 1.3 + x) * .5, (id === 'atenea' ? 146 : 152) - Math.max(0, Math.sin(tt * 2.2 + x * .7)) * 1.4, {nadal: true, esc: .9, fr: Math.floor(tt * 2 + x) % 4, sombra: false, expr: id === chamaQuen ? 'berro' : S.globos.some(b => b.quen === id) ? 'risa' : null});
    const mw = MW, mx = MESA_X; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(mx - mw / 2 - 3, 127); g.lineTo(mx + mw / 2 + 3, 127); g.lineTo(mx + mw / 2 + 6, 150); g.lineTo(mx - mw / 2 - 6, 150); g.fill(); g.strokeStyle = '#e4e0d4'; g.lineWidth = .5; g.stroke();
    g.fillStyle = '#e8e2d0'; g.fillRect(mx - mw / 2 + 6, 150, 4, 26); g.fillRect(mx + mw / 2 - 10, 150, 4, 26);
    const k = S.t / N.dur;   /* o que hai na mesa vai cambiando coa cea */
    for (let i = 0; i < 9; i++){ const x = mx - 96 + i * 24; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 127, 8, 2, 0, 0, 7); g.fill(); g.strokeStyle = '#4a6ab8'; g.lineWidth = .5; g.stroke();
      g.fillStyle = k < .45 ? ['#ff8a6a', '#e8c040', '#8a8a86', '#f2a860', '#d8907a', '#e8b870'][i % 6] : k < .8 ? (i % 2 ? '#f2ead8' : '#a8602a') : (i % 2 ? '#f2c050' : '#e8b860'); g.beginPath(); g.ellipse(x, 125.6, 5, 1.8, 0, 0, 7); g.fill(); }
    for (const a of [-50, 50]){ g.fillStyle = '#d8c070'; g.fillRect(mx + a - .6, 118, 1.2, 9); g.fillStyle = '#fffaf0'; g.fillRect(mx + a - .9, 113, 1.8, 5); g.fillStyle = '#ffb020'; g.beginPath(); g.ellipse(mx + a, 111, 1, 2 * (1 + Math.sin(tt * 14 + a) * .2), 0, 0, 7); g.fill(); }
    /* a cadeira de Leo */
    g.fillStyle = '#f2ead6'; g.beginPath(); g.roundRect(CADEIRA - 8, 120, 6, 30, 2); g.fill(); g.beginPath(); g.roundRect(CADEIRA - 8, 146, 18, 5, 2); g.fill(); g.fillStyle = '#c8b898'; g.fillRect(CADEIRA - 6, 151, 2, 25); g.fillRect(CADEIRA + 6, 151, 2, 25);
  }
  function globo(txt, x, y, vw, ocup){ g.font = 'bold 7px "Atkinson Hyperlegible", system-ui'; const ls = quebra(txt, 100), w = Math.max(...ls.map(l => g.measureText(l).width)) + 10, h = ls.length * 9 + 5; const bx = clamp(x - w / 2, camX + 2, camX + vw - w - 2), y0 = y; y = Math.max(y - h, 4);
    /* que os globos non se tapen: se chocan cun xa colocado, sobe */
    for (let n = 0; n < 8; n++){ const r = ocup.find(r => bx < r.x + r.w + 2 && bx + w + 2 > r.x && y < r.y + r.h + 3 && y + h + 3 > r.y); if (!r) break; y = r.y - h - 4; }
    ocup.push({x: bx, y, w, h, ls, ax: x, ay: y0}); }
  function debuxaGlobos(ocup){
    for (const r of ocup) if (r.ay - r.h - r.y > 2){ g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(clamp(r.ax, r.x + 4, r.x + r.w - 4), r.y + r.h); g.lineTo(r.ax, r.ay - 2); g.stroke(); }
    for (const r of ocup){ const {x: bx, y, w, h, ls} = r; g.font = 'bold 7px "Atkinson Hyperlegible", system-ui';
      g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(bx, y, w, h, 4); g.fill(); const tx = clamp(r.ax, bx + 4, bx + w - 4); g.beginPath(); g.moveTo(tx - 3, y + h); g.lineTo(tx + 3, y + h); g.lineTo(tx, y + h + 4); g.fill(); g.strokeStyle = 'rgba(60,40,20,.5)'; g.lineWidth = .5; g.beginPath(); g.roundRect(bx, y, w, h, 4); g.stroke();
      g.fillStyle = '#2a1a10'; g.textAlign = 'left'; g.textBaseline = 'top'; ls.forEach((l, i) => g.fillText(l, bx + 5, y + 3 + i * 9)); g.textBaseline = 'alphabetic'; } }
  function quebra(txt, w){ const ps = txt.split(' '), out = []; let l = ''; for (const p of ps){ const t = l ? l + ' ' + p : p; if (g.measureText(t).width > w && l){ out.push(l); l = p; } else l = t; } if (l) out.push(l); return out; }
  function rotulo(txt, x, y, guia){ g.font = '800 5px "Baloo 2", system-ui'; const w = g.measureText(txt).width + 6; g.fillStyle = guia ? '#ffd23a' : 'rgba(60,36,20,.82)'; g.beginPath(); g.roundRect(x - w / 2, y - 4, w, 8, 2); g.fill();
    g.fillStyle = guia ? '#3a1a08' : '#f8ecd4'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x, y + .4); }

  let camX = -1; const TOP = 30, BAIXO = 26;
  function debuxar(tt){
    const esc = Math.min((H - TOP - BAIXO) / WH, W / 165), vw = W / esc, oy = H - BAIXO - WH * esc, c = C(), G = guia();
    const alvo = clamp(S.x - vw / 2, 0, Math.max(0, c.w - vw)); camX = camX < 0 ? alvo : clamp(lerp(camX, alvo, .14), 0, Math.max(0, c.w - vw));
    const off = c.w < vw ? (vw - c.w) / 2 : 0;
    g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); g.imageSmoothingEnabled = true;
    g.fillStyle = '#1a120c'; g.fillRect(0, 0, W, H);
    g.save(); g.translate(off * esc, oy); g.scale(esc, esc); g.translate(-camX, 0);
    g.drawImage(fondo(S.cuarto), camX * BS, 0, Math.min(vw, c.w) * BS, WH * BS, camX, 0, Math.min(vw, c.w), WH);
    if (S.cuarto === 'corredor' || S.cuarto === 'sala'){ for (let x = Math.floor(camX / 3) * 3; x < camX + vw && x < c.w; x += 3){ const y = 13 + Math.sin(x / 26 * Math.PI) ** 2 * 7; g.fillStyle = (x / 3) % 2 ? '#2a6a3a' : '#3a8a4a'; g.fillRect(x, y, 3, 3);
        if (x % 18 === 0){ g.fillStyle = ['#ff5a4a', '#ffd23a', '#5ab8ff', '#7aff8a'][(x / 18) % 4] ; g.globalAlpha = .45 + .55 * Math.max(0, Math.sin(tt * 3 + x * .3)); g.beginPath(); g.arc(x + 1.5, y + 4, 1.3, 0, 7); g.fill(); g.globalAlpha = 1; } } }   /* grilanda con luces */
    if (S.cuarto === 'corredor') for (let k2 = 0; k2 < 10; k2++){ const an = k2 / 10 * Math.PI * 2 + .3, c = ['#ff5a4a', '#ffd23a', '#5ab8ff', '#ffffff'][k2 % 4]; g.globalAlpha = .3 + .7 * Math.max(0, Math.sin(tt * 3.4 + k2 * 1.9)); g.fillStyle = c; g.beginPath(); g.arc(1035 + Math.cos(an) * 10.5, 82 + Math.sin(an) * 10.5, .9, 0, 7); g.fill(); g.globalAlpha = 1; }   /* luces na coroa da porta */
    /* escondites: o que se está remexendo abanea; os xa mirados, cun visto */
    for (const e of todos.filter(t => t.cuarto === S.cuarto)){
      if (e.ag && e.ag.estado === 'agochado'){ const dd = Math.abs(S.x - e.x), k = clamp(1 - dd / 90, 0, 1); if (k > 0){ const gr = g.createRadialGradient(e.x, e.y - 8, 1, e.x, e.y - 8, 10 + k * 14); gr.addColorStop(0, `rgba(255,230,140,${(.12 + .22 * k) * (.7 + .3 * Math.sin(tt * 4))})`); gr.addColorStop(1, 'rgba(255,230,140,0)'); g.fillStyle = gr; g.fillRect(e.x - 30, e.y - 38, 60, 60); } }
      abrirMoble(e, tt);
      if (S.busca && S.busca.e === e){ g.save(); g.translate(e.x, e.y); g.rotate(Math.sin(tt * 40) * .05); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-12, -16, 24, 18); g.restore();
        for (let i = 0; i < 2; i++) S.faiscas.push({x: e.x + rnd(20) - 10, y: e.y - rnd(14), vx: (Math.random() - .5) * 40, vy: -20, t: .3, c: '#e8e0d0'}); }
      if (!e.mirado && !(S.busca && S.busca.e === e)){ const pr = Math.abs(S.x - e.x) < 40, bob = Math.sin(tt * 3 + e.x) * 1.2; g.globalAlpha = pr ? .95 : .55; g.fillStyle = '#fff8e0'; g.beginPath(); g.arc(e.x + 10, e.y - 18 + bob, 3.4, 0, 7); g.fill(); g.strokeStyle = '#8a6a3a'; g.lineWidth = .5; g.stroke();
        g.fillStyle = '#6a4a1a'; g.font = '900 5px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', e.x + 10, e.y - 17.8 + bob); g.textBaseline = 'alphabetic'; g.globalAlpha = 1; }
      if (e.mirado){ g.fillStyle = 'rgba(90,200,110,.85)'; g.beginPath(); g.arc(e.x + 10, e.y - 18, 2.6, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = .7; g.beginPath(); g.moveTo(e.x + 8.8, e.y - 18); g.lineTo(e.x + 9.8, e.y - 17); g.lineTo(e.x + 11.4, e.y - 19.2); g.stroke(); }
      if (e.baixo && e.ag && e.ag.estado === 'agochado' && Math.sin(tt * 2 + e.x) > .96){ g.fillStyle = e.ag.c1; g.fillRect(e.x - 4, e.y - 2, 3, 2); }   /* asoma un pico de papel */
    }
    if (S.cuarto === 'sala') salaDinamica(tt);
    /* agasallos no chan */
    for (const a of AG) if (a.estado === 'chan' && a.cuarto === S.cuarto && !a.voo) agasallo(a, a.x, a.yf != null ? a.yf : FY);
    for (const o of S.trastos) if (o.cuarto === S.cuarto){ g.globalAlpha = Math.min(1, o.t * 2); trasto(o); g.globalAlpha = 1; }
    /* rótulos das portas e do que hai preto */
    if (S.cuarto === 'corredor') for (const p of PORTAS){ const n = restan(p.a); rotulo(p.r, p.x, 34, typeof G.k === 'number' && Math.abs(G.k - p.x) < 2); if (n === 0 && p.a !== 'sala'){ g.fillStyle = '#5ad06a'; g.beginPath(); g.arc(p.x + 14, 34, 2.6, 0, 7); g.fill(); } }
    else rotulo('SAÍR', c.porta, 34, typeof G.k === 'number' && Math.abs(G.k - c.porta) < 2);
    if (S.cuarto === 'sala'){ rotulo('ÁRBORE', ARBORE, 58, G.k === ARBORE); rotulo('A TÚA CADEIRA', CADEIRA, 104, G.k === CADEIRA); }
    const pp = perto(); if (pp && pp.tipo === 'esc' && !S.busca) rotulo(pp.e.n.toUpperCase(), pp.e.x, pp.e.y - 26, false);
    /* Leo */
    const a = ALTO * NPR.kh('leo'), ag = S.agochado && S.agochado.t > .15;
    if (S.cuarto !== 'sala' || S.comendo <= 0){
      if (ag){ const e = S.agochado.e; g.globalAlpha = .35; pinta('leo', S.x, FY + 2, {nadal: true, expr: 'chisca', fr: 1, flip: S.dir < 0}); g.globalAlpha = 1; g.fillStyle = 'rgba(30,20,10,.5)'; g.font = '800 6px system-ui'; g.textAlign = 'center'; g.fillText('shhh…', e.x, FY - a - 4); }
      else { const bob = S.anda ? Math.abs(Math.sin(S.anda)) * 2 : 0, xa = S.busca ? Math.sin(tt * 30) * 1.4 : 0; g.save(); g.translate(S.x + xa, FY + 2); g.rotate(S.anda ? Math.sin(S.anda) * .06 + (S.man && S.man.tam === 2 ? Math.sin(S.anda * .5) * .04 : 0) : 0); if (S.busca && S.busca.e.baixo) g.scale(1.06, .86);
        pinta('leo', 0, -bob, {nadal: true, flip: S.dir < 0, expr: S.chamada ? 'susto' : S.busca ? 'nervioso' : S.man ? 'risa' : null, fr: Math.floor(tt * 3) % 4, pose: S.man && S.man.tam === 2 ? 'brazoArriba' : S.busca ? 'mansCabeza' : null}); g.restore(); }
      if (S.man && !S.man.voo && !ag){ const [hx, hy] = man(); agasallo(S.man, hx, hy + 4); if (S.man2 && !S.man2.voo){ const hm = [10, 13, 17][S.man.tam] * .7; agasallo(S.man2, hx + Math.sin(tt * 6) * .6, hy + 4 - hm); } }
    } else { /* comendo na súa cadeira */ pinta('leo', CADEIRA + 2, 147 + a * .24, {nadal: true, expr: 'risa', fr: Math.floor(tt * 4) % 4, sombra: false}); g.fillStyle = '#f2ead6'; g.fillRect(CADEIRA - 8, 146, 18, 5); }
    /* fiestras: estrelas que escintilan e, ás veces, os renos de Papá Noel cruzando o ceo */
    for (const [fx, fy, fw, fh] of (c.fiestras || [])){ g.save(); g.beginPath(); g.rect(fx, fy, fw, fh); g.clip();
      for (let i = 0; i < 8; i++){ const sx = fx + ((i * 47 + 13) % fw), sy = fy + ((i * 29 + 7) % Math.max(10, fh - 10)), k = Math.max(0, Math.sin(tt * (1.5 + i * .3) + i * 2)); g.fillStyle = `rgba(255,250,210,${k})`; g.fillRect(sx - .5, sy - .5, 1, 1); if (k > .9){ g.fillRect(sx - 2, sy - .25, 4, .5); g.fillRect(sx - .25, sy - 2, .5, 4); } }
      { const eh0 = fh * .38; for (let b = 0; b * 22 < fw; b++){ const bx = fx + b * 22 - 4, bh = eh0 * (.7 + ((b * 37 + fx) % 10) / 22), by = fy + fh - bh; g.fillStyle = b % 2 ? '#141a34' : '#11162c'; g.fillRect(bx, by, 20, bh);
          for (let r = 0; r * 7 + 4 < bh; r++) for (let q = 0; q < 3; q++){ const on = ((b * 13 + r * 7 + q * 5 + fx) % 9) > 3; g.fillStyle = on ? '#f8d088' : '#1c2440'; g.fillRect(bx + 2 + q * 6, by + 4 + r * 7, 3, 3); }
          for (let i = 0; i < 8; i++){ g.fillStyle = ['#ff5a4a', '#ffd23a', '#5ab8ff', '#7aff8a'][i % 4]; g.globalAlpha = .3 + .7 * Math.max(0, Math.sin(tt * 3 + i * 1.3 + b * 2)); g.fillRect(bx + 1 + i * 2.4, by + 2 + Math.sin(i) * .5, 1, 1); } g.globalAlpha = 1; } }   /* os edificios de enfronte, con luces de Nadal */
        g.fillStyle = S.cuarto === 'hab4' ? '#f4f2ee' : '#e8e6e0'; if (S.cuarto === 'hab4'){ for (let x = 310; x <= 420; x += 22) g.fillRect(x, 8, 2.4, FY - 8); g.fillRect(310, 96, 110, 2.4); } else if (S.cuarto !== 'sala') g.fillRect(fx + fw / 2 - .8, fy, 1.6, fh);   /* os marcos, por diante */
      if (S.renos && S.renos.f[0] === fx){ const k = S.renos.t / 2.4, rx = fx - 30 + k * (fw + 60), ry = fy + fh * .35 - Math.sin(k * Math.PI) * 8; g.fillStyle = 'rgba(20,16,30,.9)';
        for (let r = 0; r < 3; r++){ const xx = rx - r * 9, yy = ry + Math.sin(tt * 10 + r) * .8; g.fillRect(xx - 3, yy - 1, 6, 2.4); g.fillRect(xx + 2, yy - 3, 1.4, 2.4); g.fillRect(xx + 3, yy - 4, 2, 1); g.fillRect(xx - 3, yy + 1.4, .8, 1.6 + Math.sin(tt * 12 + r)); g.fillRect(xx + 2, yy + 1.4, .8, 1.6 - Math.sin(tt * 12 + r)); }
        g.fillRect(rx - 34, ry - 1, 9, 3); g.fillRect(rx - 35, ry - 3, 2, 3); g.strokeStyle = 'rgba(20,16,30,.8)'; g.lineWidth = .4; g.beginPath(); g.moveTo(rx - 25, ry); g.lineTo(rx - 21, ry); g.stroke();
        for (let i = 0; i < 6; i++){ g.fillStyle = `rgba(255,240,180,${.8 - i * .13})`; g.fillRect(rx - 36 - i * 4, ry + 1 + Math.sin(i + tt * 5) * .8, 1.2, 1.2); } }
      g.restore(); }
    /* po máxico flotando no aire */
    for (const q of S.po){ const x = camX + q.x * Math.min(vw, c.w), al = Math.min(1, q.t / 1.5) * (.35 + .35 * Math.sin(tt * 3 + q.f)); g.fillStyle = `rgba(255,236,170,${al})`; g.fillRect(x, q.y, .9, .9); }
    /* pegadas de bota que brillan no corredor, ata a porta dun cuarto con agasallos */
    for (const q of S.pegadas){ if (S.cuarto !== 'corredor' || q.d > 0) continue; const al = Math.min(1, q.t / 2) * .8; g.fillStyle = `rgba(255,220,120,${al * .35})`; g.beginPath(); g.ellipse(q.x, FY + 5 + q.lado * 4, 5, 2.2, 0, 0, 7); g.fill(); g.fillStyle = `rgba(255,240,180,${al})`; g.beginPath(); g.ellipse(q.x, FY + 5 + q.lado * 4, 3, 1.3, 0, 0, 7); g.fill(); g.fillRect(q.x + q.dir * 3, FY + 4.4 + q.lado * 4, 1.4, 1.4); }
    /* rastro de po de estrelas: Papá Noel acaba de pasar… */
    if (S.rastro){ const R2 = S.rastro, k = R2.t / R2.d, x0 = R2.dir > 0 ? camX - 20 : camX + vw + 20, x = x0 + R2.dir * k * (vw + 40), y = R2.y + Math.sin(k * 9) * 6;
      for (let i = 0; i < 24; i++){ const xx = x - R2.dir * i * 5, yy = R2.y + Math.sin((k - i * .012) * 9) * 6, al = (1 - i / 24) * .9; g.fillStyle = i % 3 ? `rgba(255,236,150,${al})` : `rgba(255,255,255,${al})`; const r = (1 - i / 24) * 2.2 + .4; g.beginPath(); for (let j = 0; j < 8; j++){ const an = j * Math.PI / 4 + tt * 4, rr2 = j % 2 ? r * .4 : r; g.lineTo(xx + Math.cos(an) * rr2, yy + Math.sin(an) * rr2); } g.fill(); }
      g.fillStyle = '#ffe27a'; g.font = '800 6px "Baloo 2", system-ui'; g.textAlign = 'center'; g.globalAlpha = Math.sin(k * Math.PI); g.fillText('tilín, tilín…', x, y - 8); g.globalAlpha = 1; }
    for (const q of S.maxia){ if (q.cuarto !== S.cuarto) continue; g.strokeStyle = q.c; g.globalAlpha = clamp(q.t * 2, 0, 1); g.lineWidth = 1.2; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.stroke(); for (let i = 0; i < 6; i++){ const an = i * Math.PI / 3 + tt * 2; g.fillStyle = q.c; g.fillRect(q.x + Math.cos(an) * q.r - .8, q.y + Math.sin(an) * q.r - .8, 1.6, 1.6); } g.globalAlpha = 1; }
    /* Superatenea */
    if (S.ate){ const A = S.ate, ak = ALTO * NPR.kh('atenea'); g.save(); g.translate(A.x, FY + 2); g.rotate(A.dir * .28);
      for (let i = 1; i < 5; i++){ g.strokeStyle = `rgba(255,255,255,${.5 - i * .1})`; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-A.dir * (8 + i * 7), -ak * .3 - i * 3); g.lineTo(-A.dir * (22 + i * 9), -ak * .3 - i * 3); g.stroke(); }
      g.fillStyle = 'rgba(255,140,40,.85)'; g.beginPath(); g.ellipse(-A.dir * 12, -ak * .25, 8 + Math.random() * 3, 3, 0, 0, 7); g.fill(); g.fillStyle = '#ffe27a'; g.beginPath(); g.ellipse(-A.dir * 9, -ak * .25, 4, 1.6, 0, 0, 7); g.fill();
      pinta('atenea', 0, 0, {nadal: true, flip: A.dir < 0, expr: 'risa', fr: 2, pose: 'victoria', sombra: false}); g.restore();
      g.fillStyle = 'rgba(40,20,10,.25)'; g.beginPath(); g.ellipse(A.x, FY + 2, 7, 2, 0, 0, 7); g.fill();
      if (A.ag) agasallo(A.ag, A.x + A.dir * 6, FY - ak * .55);
      g.font = '900 8px "Baloo 2", system-ui'; g.textAlign = 'center'; g.lineWidth = 2.4; g.strokeStyle = '#2a1408'; g.strokeText('SUPERATENEA!', A.x, FY - ak - 6); g.fillStyle = '#ffd23a'; g.fillText('SUPERATENEA!', A.x, FY - ak - 6); }
    /* voos e faíscas */
    for (const v of S.voos){ if (v.cuarto !== S.cuarto) continue; const k = v.t / v.d, de = v.de === 'man' ? man() : v.de, ate = v.a === 'man' ? man() : v.a; const x = lerp(de[0], ate[0], k), y = lerp(de[1], ate[1], k) - Math.sin(k * Math.PI) * v.alto; const kk = v.it.voo; v.it.voo = false; if (v.maxica){ const gr = g.createRadialGradient(x, y, 1, x, y, 14); gr.addColorStop(0, 'rgba(255,236,150,.55)'); gr.addColorStop(1, 'rgba(255,236,150,0)'); g.fillStyle = gr; g.fillRect(x - 14, y - 14, 28, 28); if (Math.random() < .6) S.faiscas.push({x, y: y - 4, vx: (Math.random() - .5) * 20, vy: 10, t: .5, c: '#ffe27a', est: true}); } agasallo(v.it, x, y + 4); v.it.voo = kk; }
    for (const f of S.faiscas){ g.fillStyle = f.c; if (f.est){ g.globalAlpha = Math.min(1, f.t * 2); g.beginPath(); for (let i = 0; i < 8; i++){ const r = i % 2 ? .6 : 2, an = i * Math.PI / 4; g.lineTo(f.x + Math.cos(an) * r, f.y + Math.sin(an) * r); } g.fill(); g.globalAlpha = 1; } else g.fillRect(f.x - .6, f.y - .6, 1.2, 1.2); }
    if (typeof G.k === 'number'){ const bob = Math.sin(tt * 6) * 2.4; g.fillStyle = G.urxe ? '#ff5a3a' : '#ffd23a'; g.strokeStyle = '#3a1a08'; g.lineWidth = .8; g.beginPath(); g.moveTo(G.k - 5, FY + 12 + bob); g.lineTo(G.k + 5, FY + 12 + bob); g.lineTo(G.k, FY + 5 + bob); g.closePath(); g.fill(); g.stroke(); }
    for (const q of S.pop){ if (q.cuarto !== S.cuarto) continue; g.globalAlpha = Math.min(1, q.t * 2); g.font = '900 9px "Baloo 2", system-ui'; g.textAlign = 'center'; g.lineWidth = 2.4; g.strokeStyle = '#2a1408'; g.strokeText(q.txt, q.x, q.y); g.fillStyle = q.c; g.fillText(q.txt, q.x, q.y); g.globalAlpha = 1; }
    const ocup = [];
    for (const b of S.globos){ let x, y; if (b.quen === 'leo'){ x = S.x; y = FY - a - 4; } else { if (S.cuarto !== 'sala') continue; const s2 = SENTADOS.find(o => o[0] === b.quen); if (!s2) continue; x = s2[1]; y = (b.quen === 'atenea' ? 146 : 152) - ALTO * NPR.kh(b.quen) * .9 - 14; } globo(b.txt, x, y, vw, ocup); }
    debuxaGlobos(ocup);
    /* escuridade suave nos cuartos con pouca luz (a luz vén da porta) */
    if (!['sala', 'cocina', 'corredor'].includes(S.cuarto)){ const gr = g.createRadialGradient(c.porta, 110, 20, c.porta, 110, 260); gr.addColorStop(0, 'rgba(10,8,30,0)'); gr.addColorStop(1, 'rgba(10,8,30,.28)'); g.fillStyle = gr; g.fillRect(0, 0, c.w, WH); }
    g.restore();
    /* ===== arriba: o mapa do piso (cada cuarto cun visto cando xa non queda nada) ===== */
    g.fillStyle = '#2a1a10'; g.fillRect(0, 0, W, TOP); g.fillStyle = '#4a2e1c'; g.fillRect(0, TOP - 2, W, 2);
    const CH = ['sala', 'cocina', 'bano1', 'hab1', 'hab2', 'hab4', 'hab3', 'bano2', 'corredor'], AB = {sala: 'Sala', cocina: 'Cociña', bano1: 'Baño 1', hab1: 'Iris', hab2: 'Convid.', hab4: 'Áurea', hab3: 'Vero', bano2: 'Baño 2', corredor: 'Corred.'};
    const cw = (W - 8) / CH.length; CH.forEach((k2, i) => { const x = 4 + i * cw, aqui = k2 === S.cuarto, r = restan(k2), feito = r === 0 && todos.filter(t => t.cuarto === k2).every(t => t.mirado || !t.ag);
      g.fillStyle = aqui ? '#7a5a1a' : feito ? '#2e5a34' : '#3a2a1e'; g.beginPath(); g.roundRect(x + 1, 3, cw - 2, TOP - 8, 3); g.fill(); if (aqui){ g.strokeStyle = '#ffd23a'; g.lineWidth = 1.2; g.stroke(); }
      g.font = `800 ${cw < 34 ? 5.6 : 6.5}px "Baloo 2", system-ui`; g.fillStyle = '#f8ecd4'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(AB[k2], x + cw / 2, 11);
      if (feito){ g.fillStyle = '#9aff9a'; g.fillText('✓', x + cw / 2, 19.5); } else { const es = todos.filter(t => t.cuarto === k2); g.fillStyle = 'rgba(255,255,255,.55)'; g.font = `800 5.4px "Baloo 2", system-ui`; g.fillText(`${es.filter(t => t.mirado).length}/${es.length}`, x + cw / 2, 19.5); } });
    /* barra da cea: entrantes → principais → sobremesa */
    const kc = clamp(S.t / N.dur, 0, 1); g.fillStyle = '#1a1008'; g.fillRect(0, TOP - 2, W, 3); g.fillStyle = kc > .8 ? '#ff6a4a' : '#ffd23a'; g.fillRect(0, TOP - 2, W * kc, 3);
    /* chamada: conta atrás */
    if (S.chamada){ const k3 = S.chamada.t / N.aviso; g.fillStyle = 'rgba(160,30,30,.92)'; g.beginPath(); g.roundRect(W / 2 - 62, TOP + 4, 124, 16, 8); g.fill(); g.fillStyle = '#ffb8a8'; g.fillRect(W / 2 - 58, TOP + 15, 116 * k3, 2.4);
      g.font = 'bold 8px "Atkinson Hyperlegible", system-ui'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`${NOMES[S.chamada.quen]}: «Leo, ven comer!»`, W / 2, TOP + 10); }
    for (const a2 of S.avisos){ g.globalAlpha = Math.min(1, a2.t * 2.5); g.font = 'bold 10px "Atkinson Hyperlegible", system-ui'; const lines = quebra(a2.txt, W - 40), bh = lines.length * 12 + 7, tw = Math.min(W - 16, Math.max(...lines.map(l => g.measureText(l).width)) + 16);
      const y = H - BAIXO - bh - 6; g.fillStyle = a2.c === 'mal' ? 'rgba(170,32,32,.94)' : a2.c === 'ben' ? 'rgba(30,110,50,.94)' : 'rgba(30,22,16,.9)'; g.beginPath(); g.roundRect(W / 2 - tw / 2, y, tw, bh, 6); g.fill();
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, W / 2, y + 9.5 + i * 12)); g.globalAlpha = 1; }
    g.fillStyle = G.urxe ? '#7a1a14' : '#1e3a24'; g.fillRect(0, H - BAIXO, W, BAIXO); g.fillStyle = G.urxe ? '#ff6a4a' : '#ffd23a'; g.fillRect(0, H - BAIXO, W, 2);
    g.font = '900 9px "Baloo 2", system-ui'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = G.urxe ? '#ffb8a8' : '#ffd23a'; g.fillText('AGORA', 8, H - BAIXO / 2 + 1);
    g.font = 'bold 9.5px "Atkinson Hyperlegible", system-ui'; g.fillStyle = '#fff'; const gl = quebra(G.txt, W - 56).slice(0, 2); gl.forEach((l, i) => g.fillText(l, 46, H - BAIXO / 2 + 1 + (i - (gl.length - 1) / 2) * 10.5));
    if (S.fade > 0){ const k = 1 - Math.abs(S.fade - .175) / .175, esc2 = Math.min((H - TOP - BAIXO) / WH, W / 165), cx = (S.x - camX + (c.w < W / esc2 ? (W / esc2 - c.w) / 2 : 0)) * esc2, cy = H - BAIXO - (WH - FY + 34) * esc2, rmax = Math.hypot(W, H);
      g.save(); g.fillStyle = '#0e0a18'; const ri = Math.max(0, rmax * (1 - k)); g.beginPath(); g.rect(0, 0, W, H); g.moveTo(cx + ri, cy); g.arc(cx, cy, ri, 0, Math.PI * 2, true); g.closePath(); g.fill('evenodd');
      for (let i = 0; i < 14; i++){ const an = i / 14 * Math.PI * 2 + tt * 3, r = rmax * (1 - k); g.fillStyle = i % 2 ? '#ffe27a' : '#ffffff'; g.globalAlpha = k; g.fillRect(cx + Math.cos(an) * r - 1, cy + Math.sin(an) * r - 1, 2, 2); } g.restore(); }
    /* botóns */
    const pl = plan(); if (pl.lbl !== S.lblA){ S.lblA = pl.lbl; $h('l-az').textContent = pl.lbl; bA.classList.toggle('apagado', pl.lbl === '—'); }
    const pv = perto(), lv = pv && pv.tipo === 'esc' && !S.comendo ? 'AGOCHARSE' : '—';
    if (lv !== S.lblV){ S.lblV = lv; $h('l-ve').textContent = lv; bV.classList.toggle('apagado', lv === '—'); }
    bV.classList.toggle('guia', !!S.chamada && lv !== '—'); bA.classList.toggle('guia', pl.lbl === 'COMER' || (!!pl.fn && pl.lbl === 'DEIXAR'));
  }
  function hud(){ if (S.fin || !$h('h-cea')) return; $h('h-cea').textContent = etapa(); $h('h-ag').textContent = `${naArbore()}/${AG.length}`; $h('h-pts').textContent = Math.round(S.pts); }

  const encaixar = () => {
    if (!document.body.classList.contains('xogando')){ lenzo.style.width = lenzo.style.height = ''; return; }
    const w = pant.clientWidth, h = pant.clientHeight; if (!w || !h) return;
    let nw = W0, nh = H0; if (w / h > W0 / H0) nw = Math.round(Math.min(640, H0 * w / h)); else nh = Math.round(Math.max(250, Math.min(470, W0 * h / w)));
    if (nw !== W || nh !== H){ W = nw; H = nh; cv.width = W * 3; cv.height = H * 3; cv.style.aspectRatio = W + '/' + H; }
    const lw = Math.min(w, h * W / H); lenzo.style.width = Math.floor(lw) + 'px'; lenzo.style.height = Math.floor(lw * H / W) + 'px';
  };
  const roP = new ResizeObserver(encaixar); roP.observe(pant); addEventListener('resize', encaixar); encaixar();
  let pausa = false; const vis = () => { pausa = document.hidden; }; document.addEventListener('visibilitychange', vis);

  function rematar(ok){
    if (S.fin) return; S.fin = true; limpar();
    if (!ok){ const falta = AG.filter(a => a.estado !== 'arbore').map(a => NOMES[a.id]);
      api.fin({ok: false, titulo: 'Xa chegou a sobremesa!', detalle: [`Agasallos debaixo da árbore: ${naArbore()} de ${AG.length}`, `Faltaban os de: ${falta.join(', ')}`, 'Truco: fíxate no mapa de arriba (✓ = cuarto rematado) e nas escintilas dos mobles.']}); return; }
    const sobra = Math.max(0, N.dur - S.t), puntos = Math.round(S.pts + sobra * 3);
    api.fin({ok: true, med: [!S.pillados, sobra >= 60], puntos, titulo: 'Todos os agasallos debaixo da árbore!', detalle: [`Agasallos: ${AG.length} (${AG.map(a => NOMES[a.id]).join(', ')})`, `Cea: chegaches antes da ${etapa().toLowerCase() === 'sobremesa' ? 'fin da sobremesa' : 'sobremesa'}`, `Tempo de sobra: ${Math.round(sobra)} s (+${Math.round(sobra * 3)})`, 'Papá Noel? Ninguén o viu… coma sempre!']});
  }
  let run = true, raf = 0, last = 0;
  function loop(ts){ if (!run) return; const dt = Math.min(.05, last ? (ts - last) / 1000 : 0); last = ts;
    try { if (!pausa) actualizar(dt); if (run) debuxar(ts / 1000); } catch (e){ console.error(e); } raf = NP.cadro(loop); }
  function limpar(){ run = false; cancelAnimationFrame(raf); roP.disconnect(); removeEventListener('resize', encaixar); removeEventListener('keydown', kd); removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', vis); }
  if (window.__debug) window.__f12 = {S, AG, todos, superAtenea, CUARTOS, PORTAS, accion, actualizar, guia, plan, N, inp, get perto(){ return perto(); }};
  aviso('Papá Noel pasou durante a cea! Atopa todos os agasallos antes da sobremesa.', '', 3.6);
  fala('leo', 'Atopareite, Papá Noel!', 2.6);
  hud(); raf = NP.cadro(loop);
  return {stop: limpar};
};
NP.xogos[12].axuda = '<b>Obxectivo:</b> levar todos os agasallos á árbore da sala antes da sobremesa.<br><b>Como:</b> achégate aos mobles e preme o azul para buscar (as escintilas dan pistas). Nunha porta, o azul ou a frecha arriba entra ou sae.<br><b>Ollo:</b> se te chaman para comer, volve á túa cadeira ou agóchate mantendo o vermello.<br><b>Teclado:</b> frechas, Z (azul) e X (vermello).';
}

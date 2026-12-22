/* Fase 11 — Áurea: «Este ano, un picoteo» (con ironía: sempre fai moitísimos variados)
   Trivi, de 20:20 á hora da cea. Áurea, soa na cociña, prepara os entrantes e ponos todos á vez na mesa de Nadal;
   os dous principais (bacalao e cordeiro) están no forno e quedan para o final. Mentres, vai chegando a familia:
   Verónica e Adrián; Sofía con Isa; Isidro coa avoa Aurita (Isidro pon limón nas ostras, zamburiñas e ameixas);
   Iris e Alfonso con Atenea e Leo (os peques xa coa roupa de Nadal); e por último Guillermo, que trae o xeo e abre as ostras.
   Vista lateral a escala (1,6 m ≈ 100 px): cociña · vestíbulo · salón. Unha guía sempre visible di o seguinte paso e
   unha frecha sinala onde ir. Os obxectos voan das mans aos mobles e viceversa; as portas ábrense ao usalas.
   Mandos: frechas; azul (Z) = a acción que indica o botón; vermello (X, manter) = cortar na táboa ou acender as velas. */
{
const NIV11 = {
  facil:   {pratos: 4, dur: 340, coc: 1.25, porta: 22},
  normal:  {pratos: 6, dur: 310, coc: 1,    porta: 16},
  dificil: {pratos: 8, dur: 290, coc: .85,  porta: 12},
};
/* os entrantes posibles (cada ano son outros): de onde se collen e que pasos levan antes de emplatar */
const PRATOS = {
  tosta:     {n: 'Tostas de ovo de codorniz', c: 'as tostas',      src: 'despensa', p: ['tixola', 'taboa']},
  pionono:   {n: 'Pionono',                  c: 'o pionono',     src: 'despensa', p: ['taboa']},
  melon:     {n: 'Melón con xamón',          c: 'o melón',       src: 'neveira',  p: ['taboa']},
  gambas:    {n: 'Cóctel de gambas',         c: 'as gambas',      src: 'neveira',  p: ['pota', 'taboa']},
  salpicon:  {n: 'Salpicón de marisco',      c: 'o salpicón',    src: 'neveira',  p: ['taboa']},
  vieiras:   {n: 'Vieiras ao forno',         c: 'as vieiras',     src: 'neveira',  p: ['forno']},
  ameixas:   {n: 'Ameixas á mariñeira',      c: 'as ameixas',     src: 'neveira',  p: ['pota'], limon: true},
  zamburinas:{n: 'Zamburiñas á prancha',     c: 'as zamburiñas',  src: 'neveira',  p: ['tixola'], limon: true},
  macedonia: {n: 'Macedonia na piña',        c: 'a macedonia',   src: 'despensa', p: ['taboa']},
  centolas:  {n: 'Centolas e lagosta',       c: 'as centolas',    src: 'neveira',  p: []},
  ostras:    {n: 'Ostras',                   c: 'as ostras',      src: 'neveira',  p: ['guillermo'], limon: true},
};
const POOL = ['tosta', 'pionono', 'melon', 'gambas', 'salpicon', 'vieiras', 'ameixas', 'zamburinas', 'macedonia'];
const NOMEPOSTO = {despensa: 'o armario verde', neveira: 'a neveira', taboa: 'a táboa', pota: 'a pota', tixola: 'a tixola', forno: 'o forno', guillermo: 'Guillermo', repouso: 'a mesa da cociña', emplatar: 'a encimeira de emplatar', porteiro: 'o porteiro', vitrina: 'a vitrina', mesa: 'a mesa de Nadal'};
const ROTULO = {despensa: 'ARMARIO', neveira: 'NEVEIRA', taboa: 'TÁBOA', pota: 'POTA', tixola: 'TIXOLA', forno: 'FORNO', repouso: 'MESA COCIÑA', emplatar: 'EMPLATAR', porteiro: 'PORTEIRO', vitrina: 'VITRINA', mesa: 'MESA DE NADAL'};
/* tempos de cociñado (s): listo despois de «ok», queimado despois de «queima» */
const COC = {pota: {ok: 6, queima: 16}, tixola: {ok: 4.5, queima: 12}, forno: {ok: 8, queima: 20}};
/* a mesa de Nadal, por orde */
const MESA = [['mantel', 'o mantel branco'], ['pratos', 'os pratos brancos'], ['centro', 'o centro de piñas'], ['candelabros', 'os candelabros']];
/* mundo: 1 m ≈ 62 px; chan en FY; teito en 8 (2,7 m) */
const WW = 1120, FY = 176, WH = 200, ALTO = 84;
const POS = {despensa: 38, neveira: 99, taboa: 182, pota: 250, tixola: 296, forno: 352, repouso: 432, emplatar: 516, porta: 568, porteiro: 606, entrada: 662, vitrina: 735, mesa: 850, sofa: 1000};
/* onde descansan as cousas en cada moble (para os voos) */
const SITIO = {despensa: [38, 120], neveira: [99, 112], taboa: [182, 117], pota: [250, 104], tixola: [296, 116], forno: [352, 108], repouso: [432, 128], emplatar: [516, 118], vitrina: [735, 120], lixo: [386, 158]};

NP.xogos[11] = function(cont, api){
  const N = NP.marxe(NIV11[api.nivel] || NIV11.normal, api, (k, n) => ({dur: n.dur * k, porta: n.porta * k}));
  /* ligazóns coas outras fases */
  const F5 = api.feita ? api.feita(5) : false, F4 = api.feita ? api.feita(4) : false, F9 = api.feita ? api.feita(9) : false;
  let TARTA = false; try { TARTA = localStorage.getItem('np-f10-tarta') === '1'; } catch (_){}
  const W0 = 320, H0 = 280; let W = W0, H = H0;
  cont.innerHTML = `
    <div class="hud hud11"><div><small>Hora</small><b id="h-hora">20:20</b></div><div><small>Na mesa</small><b id="h-pr">0</b></div><div><small>Puntos</small><b id="h-pts">0</b></div></div>
    <div class="pantalla"><div class="lenzo"><canvas width="${W * 3}" height="${H * 3}" style="aspect-ratio:${W}/${H}" aria-label="A cociña e o salón de Trivi"></canvas></div></div>
    <div class="pad8 arcade">
      <div class="dpad" aria-label="Mando de dirección"><i class="u"></i><i class="r"></i><i class="d"></i><i class="l"></i><span class="c"></span></div>
      <div class="botons8">
        <button class="b8 az" aria-label="Acción"><span></span><small><b id="l-az">COLLER</b><i class="tecla">Z</i></small></button>
        <button class="b8 ve" aria-label="Traballar (manter premido)"><span></span><small><b id="l-ve">CORTAR</b><i class="tecla">X</i></small></button>
      </div>
    </div>`;
  const cv = cont.querySelector('canvas'), lenzo = cont.querySelector('.lenzo'), pant = cont.querySelector('.pantalla');
  const g = cv.getContext('2d');
  const $h = id => cont.querySelector('#' + id);
  const rnd = n => Math.random() * n | 0, ch = a => a[rnd(a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- o menú deste ano ---------- */
  const MENU = shuffle(POOL.slice()).slice(0, N.pratos);
  if (F5) MENU.push('centolas');
  MENU.push('ostras');
  const PRINC = [{id: 'bacalao', n: 'o bacalao', ok: N.dur * .4, fora: false},
                 {id: 'cordeiro', n: 'o cordeiro', ok: N.dur * .52, fora: false}];
  PRINC.forEach(q => q.queima = q.ok + 60 * N.coc + 25);
  /* chegadas (fracción da duración) */
  const CHEGAN = [
    {k: .26, quen: ['veronica', 'adrian'], di: TARTA ? ['adrian', 'Boas! Traemos a tarta de améndoa da Montse!'] : ['veronica', 'Ola, mamá! Que cheiriño!']},
    {k: .37, quen: ['isa', 'sofia'], di: ['sofia', 'Ola! Que ben cheira!']},
    {k: .47, quen: ['isidro', 'aurita'], di: F9 ? ['isidro', 'Traio limóns da bodega! Pásame o marisco.'] : ['isidro', 'Na bodega non había limóns… mala sorte!']},
    {k: .57, quen: ['alfonso', 'iris', 'leo', 'atenea'], di: ['alfonso', 'Perdoade o atraso! Os peques xa veñen vestidos!']},
    {k: .67, quen: ['guillermo'], di: F4 ? ['guillermo', 'Traio o xeo! E agora abro as ostras.'] : ['guillermo', 'Non me quedou xeo… pero abro as ostras!']},
  ];
  const S = {t: 0, x: POS.repouso + 40, dir: -1, vx: 0, anda: 0, man: null, pts: 0, mesa: 0, velas: 0, enMesa: [], limons: 0, xeo: F4 ? 'pendente' : 'non',
    postos: {taboa: null, pota: null, tixola: null, forno: null, guillermo: null}, parque: [], traballa: 0, porta: null, chegou: 0, xente: [], globos: [],
    avisos: [], fum: [], voos: [], temp: [], asentos: [], bebida: 0, abre: {}, fin: false, esperaPorta: 0, pop: [], erros: 0, faiscas: []};
  const hora = () => { const m = 20 * 60 + 20 + S.t / N.dur * 60; return `${Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, '0')}`; };
  const naMesa = id => S.enMesa.some(o => o.id === id);
  const nome = id => PRATOS[id] ? PRATOS[id].n : id;
  const nc = id => PRATOS[id] ? PRATOS[id].c : id;
  const pasos = id => ['src', ...PRATOS[id].p, 'emplatar', 'mesa'];

  /* ---------- entrada: mando e botóns ---------- */
  const inp = {dx: 0, kx: 0, ver: false, kver: false};
  const dpad = cont.querySelector('.dpad'), bA = cont.querySelector('.b8.az'), bV = cont.querySelector('.b8.ve');
  const dir = e => { const r = dpad.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5; inp.dx = Math.abs(dx) < .1 ? 0 : Math.sign(dx); dpad.className = 'dpad' + (inp.dx < 0 ? ' l' : inp.dx > 0 ? ' r' : ''); };
  let dpId = null;
  dpad.addEventListener('pointerdown', e => { e.preventDefault(); dpId = e.pointerId; try { dpad.setPointerCapture(e.pointerId); } catch (_){} dir(e); });
  dpad.addEventListener('pointermove', e => { if (e.pointerId === dpId) dir(e); });
  const soltaD = e => { if (e.pointerId !== dpId) return; dpId = null; inp.dx = 0; dpad.className = 'dpad'; };
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) dpad.addEventListener(ev, soltaD);
  bA.addEventListener('pointerdown', e => { e.preventDefault(); bA.classList.add('on'); accion(); });
  bV.addEventListener('pointerdown', e => { e.preventDefault(); bV.classList.add('on'); inp.ver = true; });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']){ bA.addEventListener(ev, () => bA.classList.remove('on')); bV.addEventListener(ev, () => { bV.classList.remove('on'); inp.ver = false; }); }
  for (const b of [bA, bV]) b.addEventListener('contextmenu', e => e.preventDefault());
  const KEYS = {}, tecla = (e, on) => { const k = e.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'a', 'd'].includes(k)){ KEYS[k] = on; e.preventDefault(); }
    if (k === 'x' || k === ' ' || k === 'k'){ inp.kver = on; e.preventDefault(); }
    if (on && !e.repeat && (k === 'z' || k === 'enter' || k === 'j')){ accion(); e.preventDefault(); }
    inp.kx = (KEYS.arrowright || KEYS.d ? 1 : 0) - (KEYS.arrowleft || KEYS.a ? 1 : 0); };
  const kd = e => tecla(e, true), ku = e => tecla(e, false); addEventListener('keydown', kd); addEventListener('keyup', ku);

  /* ---------- avisos, globos e puntos ---------- */
  const aviso = (txt, c = '', d = 2.2) => { NP.son && NP.son.aviso(c); S.avisos = [{txt, c, t: d}]; };
  const fala = (quen, txt, d = 2.6) => { NP.son && NP.son.fala(); S.globos = S.globos.filter(b => b.quen !== quen); S.globos.push({quen, txt, t: d}); };
  const pop = (txt, x, y = FY - 96, c = '#fff27a') => (NP.son && NP.son.fx('moeda'), S.pop.push({txt, x, y, t: 1.3, c}));
  const abre = (k, d = .9) => { S.abre[k] = {t0: S.t, d}; };

  /* ---------- física dos obxectos: voos en arco entre as mans e os mobles ---------- */
  const man = () => { const a = ALTO * NPR.kh('aurea'); return S.vx ? [S.x + S.dir * a * .2, FY - a * .3] : [S.x, FY - a * .25]; };
  const voar = (it, de, a, fin, alto = 18) => { it.voo = true; S.voos.push({it, de, a, t: 0, d: .34, alto, fin}); };
  const pon = (it, xy, fin) => voar(it, 'man', xy, fin);       /* das mans a un sitio */
  const colle = (it, xy) => { S.man = it; voar(it, xy, 'man'); };   /* dun sitio ás mans */

  /* ---------- que fai o botón azul onde está Áurea ---------- */
  const seguinte = it => PRATOS[it.id].p[it.feitos] || null;
  const listo = (k, ps) => k === 'taboa' ? ps.t >= 1 : ps.t >= COC[k].ok * N.coc;
  const perto = () => { let best = null, bd = 26;
    for (const k of ['despensa', 'neveira', 'taboa', 'pota', 'tixola', 'forno', 'repouso', 'emplatar', 'porteiro', 'vitrina']){ const d = Math.abs(S.x - POS[k]); if (d < bd){ bd = d; best = k; } }
    if (S.isidro && Math.abs(S.x - POS.porta) < 18) best = 'isidro';
    if (Math.abs(S.x - POS.mesa) < 80) best = 'mesa';
    return best; };
  function plan(){
    const p = perto(), m = S.man;
    const no = (lbl, msg) => ({lbl, msg});
    if (!p) return no(m ? 'LEVAR' : '—', m ? 'Aquí non hai onde deixalo.' : 'Achégate a un moble.');
    if (p === 'despensa' || p === 'neveira'){
      if (m) return no('—', 'Tes as mans ocupadas.');
      const pend = MENU.filter(id => PRATOS[id].src === p && !naMesa(id) && !enXogo(id) && !(id === 'ostras' && S.chegou < 5));
      if (!pend.length) return no('—', p === 'neveira' ? (MENU.includes('ostras') && !naMesa('ostras') && !enXogo('ostras') ? 'As ostras, cando chegue Guillermo, que as abre el.' : 'Da neveira xa está todo fóra.') : 'Do armario xa está todo fóra.');
      /* primeiro o que poida ir xa ao seu sitio */
      const id = pend.find(i => { const s = PRATOS[i].p[0]; return !s || s === 'guillermo' || !S.postos[s]; }) || pend[0];
      return {lbl: 'COLLER', fn: () => { abre(p); const it = {tipo: 'prato', id, feitos: 0, emplatado: false, limon: false}; colle(it, SITIO[p]);
        aviso(`${nome(id)}: ${PRATOS[id].p.length ? 'agora ' + AO[PRATOS[id].p[0]] : 'xa cocidas por Aurita, a emplatar'}.`, '', 2); }};
    }
    if (p === 'taboa' || p === 'pota' || p === 'tixola' || p === 'forno'){
      const ps = S.postos[p];
      if (p === 'forno' && !m){ const pr = PRINC.find(q => !q.fora && S.t >= q.ok); if (pr) return {lbl: 'SACAR', fn: () => { abre('forno'); pr.fora = true; colle({tipo: 'principal', i: PRINC.indexOf(pr)}, SITIO.forno); aviso(`Fóra ${pr.n}! Á mesa da cociña, a repousar.`, 'ben'); }}; }
      if (m){
        if (m.tipo !== 'prato') return no('—', 'Iso non vai aí.');
        if (m.emplatado || seguinte(m) !== p) return no('—', seguinte(m) ? `${nome(m.id)}: vai ${AO[seguinte(m)]}.` : `${nome(m.id)}: xa está, a emplatar!`);
        if (ps){ if (ps.it.voo) return no('—', '');
          if (listo(p, ps)) return {lbl: 'CAMBIAR', fn: () => { const sae = ps.it; sae.feitos++; S.postos[p] = {it: m, t: 0}; S.man = null; pon(m, SITIO[p]); colle(sae, SITIO[p]); if (p === 'forno') abre('forno'); aviso(`${nome(sae.id)} fóra e ${nc(m.id)} dentro.`, 'ben', 1.8); }};
          return no('—', `${p === 'taboa' ? 'A táboa' : p === 'forno' ? 'O forno' : 'A ' + p} está ocupada. Agarda ou fai outra cousa.`); }
        return {lbl: p === 'taboa' ? 'DEIXAR' : 'METER', fn: () => { S.postos[p] = {it: m, t: 0}; S.man = null; if (p === 'forno') abre('forno'); pon(m, SITIO[p]); if (p === 'taboa') aviso('Mantén o vermello para cortar e montar.', '', 2); }};
      }
      if (!ps) return no('—', p === 'forno' && PRINC.some(q => !q.fora) ? 'Os principais aínda se están facendo.' : 'Aquí non hai nada.');
      if (ps.it.voo) return no('—', '');
      if (!listo(p, ps)) return no('—', p === 'taboa' ? 'Mantén o vermello para cortar.' : 'Aínda non está!');
      return {lbl: 'COLLER', fn: () => { ps.it.feitos++; S.postos[p] = null; if (p === 'forno') abre('forno'); colle(ps.it, SITIO[p]); const nx = seguinte(ps.it); aviso(`${nome(ps.it.id)}: ${nx ? 'agora ' + AO[nx] : 'listo, a emplatar'}.`, 'ben', 1.8); }};
    }
    if (p === 'repouso'){
      if (m && m.tipo === 'principal') return {lbl: 'DEIXAR', fn: () => { const q = PRINC[m.i]; S.man = null; pon(m, [POS.repouso - 14 + m.i * 26, 128], () => { q.repousa = true; comproba(); }); S.pts += 150; pop('+150', POS.repouso); aviso(`${q.n[2].toUpperCase() + q.n.slice(3)} tapado, repousando: para o final!`, 'ben'); comproba(); }};
      if (S.guille){
        if (m && m.tipo === 'prato' && seguinte(m) === 'guillermo'){ if (S.postos.guillermo) return no('—', 'Guillermo xa está abrindo ostras.'); return {lbl: 'DAR', fn: () => { S.postos.guillermo = {it: m, t: 0}; S.man = null; pon(m, [POS.repouso + 14, 128]); fala('guillermo', 'Déixame a min, que teño práctica!'); }}; }
        if (!m && S.postos.guillermo){ const pg = S.postos.guillermo; if (pg.t < 8 * N.coc) return no('—', 'Guillermo aínda está abrindo as ostras.'); return {lbl: 'COLLER', fn: () => { pg.it.feitos++; S.postos.guillermo = null; colle(pg.it, [POS.repouso + 14, 128]); aviso('Ostras abertas! A emplatar.', 'ben'); }}; }
        if (!m && S.xeo === 'guillermo') return {lbl: 'COLLER', fn: () => { S.xeo = 'mans'; colle({tipo: 'xeo'}, [POS.repouso + 30, 126]); aviso('O xeo: á cubiteira da mesa de Nadal!'); }};
      }
      return no('—', m ? 'Aquí só repousan os principais.' : 'Aquí repousan os principais.');
    }
    if (p === 'emplatar'){
      if (m && m.tipo === 'prato' && !m.emplatado && !seguinte(m)) return {lbl: 'EMPLATAR', fn: () => { m.emplatado = true; m.bote = S.t; S.pts += 30; pop('+30', POS.emplatar); for (let i = 0; i < 6; i++) S.faiscas.push({x: man()[0], y: man()[1] - 4, vx: (Math.random() - .5) * 40, vy: -20 - Math.random() * 30, t: .6});
        aviso(PRATOS[m.id].limon && S.isidro && F9 ? `${nome(m.id)} emplatado. Pásallo a Isidro para o limón!` : `${nome(m.id)} emplatado: á mesa de Nadal!`, 'ben'); }};
      if (m && m.tipo !== 'principal' && S.parque.length < 3) return {lbl: 'DEIXAR', fn: () => { const i = S.parque.length; S.parque.push(m); S.man = null; pon(m, [slotP(i), 118]); aviso('Deixado na encimeira. Recólleo cando queiras.', '', 1.6); }};
      if (!m && S.parque.some(i => !i.res)) return {lbl: 'COLLER', fn: () => { let j = S.parque.length - 1; while (S.parque[j].res) j--; const it = S.parque.splice(j, 1)[0]; colle(it, [slotP(j), 118]); }};
      return no('—', m ? 'A encimeira está chea.' : 'Aquí emplátanse os pratos.');
    }
    if (p === 'isidro'){
      if (!m || m.tipo !== 'prato' || !m.emplatado) return {lbl: 'FALAR', fn: () => fala('isidro', F9 ? 'Pásame o marisco xa emplatado e póñolle limón!' : 'Non teño limóns, Áurea…')};
      if (!F9) return {lbl: 'FALAR', fn: () => fala('isidro', 'Non teño limóns…')};
      if (!PRATOS[m.id].limon) return {lbl: 'LIMÓN', fn: () => fala('isidro', ch(['Isto non leva limón!', 'Limón aí? Nin de broma!', 'Iso vai así, sen limón.']))};
      if (m.limon) return no('—', 'Xa leva limón.');
      return {lbl: 'LIMÓN', fn: () => { m.limon = true; m.bote = S.t; S.limons++; S.pts += 40; pop('+40', POS.porta); fala('isidro', ch(['Unhas gotiñas de limón!', 'Agora si!', 'Limón da bodega de Castrelo!']));
        for (let i = 0; i < 8; i++) S.faiscas.push({x: man()[0], y: man()[1] - 8, vx: (Math.random() - .5) * 30, vy: -Math.random() * 20, t: .5, c: '#ffe24a'}); }};
    }
    if (p === 'porteiro') return S.porta ? {lbl: 'ABRIR', fn: abrePorta} : no('—', 'Agora non chama ninguén.');
    if (p === 'vitrina'){
      if (m) return no('—', 'Tes as mans ocupadas.');
      if (S.mesa >= MESA.length) return no('—', 'A mesa xa está posta.');
      if (S.levaMesa) return no('—', '');
      const prox = MESA[S.mesa]; return {lbl: 'COLLER', fn: () => { abre('vitrina'); S.levaMesa = true; colle({tipo: 'mesa', id: prox[0]}, SITIO.vitrina); aviso(`Leva ${prox[1]} á mesa.`); }};
    }
    if (p === 'mesa'){
      if (!m) return no(S.mesa >= MESA.length && S.velas < 1 ? '—' : '—', S.mesa >= MESA.length && S.velas < 1 ? 'Mantén o vermello para acender as velas.' : S.mesa < MESA.length ? `Falta ${MESA[S.mesa][1]}: está na vitrina.` : 'Que bonita está a mesa!');
      if (m.tipo === 'mesa') return {lbl: 'POÑER', fn: () => { S.man = null; pon(m, [POS.mesa, 126], () => { S.mesa++; S.levaMesa = false; comproba(); }); S.pts += 30; pop('+30', POS.mesa); aviso(S.mesa + 1 >= MESA.length ? 'Agora acende as velas (mantén o vermello).' : `Feito! Agora ${MESA[S.mesa + 1][1]}.`, 'ben'); }};
      if (m.tipo === 'xeo') return {lbl: 'POÑER', fn: () => { S.man = null; pon(m, [POS.mesa + 62, 120], () => { S.xeo = 'feito'; }); S.pts += 60; pop('+60', POS.mesa); aviso('Xeo na cubiteira: viño fresco e para os cócteles!', 'ben'); }};
      if (m.tipo === 'principal') return no('—', 'Os principais quedan para o final: a repousar na cociña.');
      if (m.tipo === 'prato'){
        if (S.mesa < 1) return no('—', 'Primeiro hai que poñer o mantel (na vitrina).');
        if (!m.emplatado) return no('—', `${nome(m.id)}: hai que emplatalo antes.`);
        return {lbl: 'POÑER', fn: () => { const o = {id: m.id, limon: m.limon, voo: true}, i = S.enMesa.length; S.enMesa.push(o); S.man = null; voar(o, man(), mesaSlot(i), () => { o.voo = false; o.bote = S.t; comproba(); }); S.pts += 100; pop('+100', POS.mesa); hud();
          aviso(`${nome(m.id)} na mesa! (${S.enMesa.length}/${MENU.length})`, 'ben'); }};
      }
    }
    return no('—', '');
  }
  function accion(){ if (S.fin) return; const r = plan(); if (r.fn) r.fn(); else if (r.msg) aviso(r.msg, '', 1.8); }
  const slotP = i => POS.emplatar - 20 + i * 15;
  const enXogo = id => (S.man && S.man.id === id) || S.xente.some(q => q.leva && q.leva.id === id) || S.parque.some(i => i.id === id) || Object.values(S.postos).some(p => p && p.it.id === id);
  const mesaSlot = i => { const col = i % 6, fila = Math.floor(i / 6); return [POS.mesa - 58 + col * 23 + (fila ? 11 : 0), 126 - fila * 3]; };

  /* ---------- a guía: o seguinte paso, sempre á vista ---------- */
  function guia(){
    const m = S.man;
    if (S.porta) return {txt: 'Chaman! Vai ao porteiro e abre.', k: 'porteiro', urxe: true};
    for (const k of ['pota', 'tixola', 'forno']){ const ps = S.postos[k]; if (!ps || ps.it.voo || ps.t <= COC[k].queima * N.coc - 5) continue;
      if (!m || (m.tipo === 'prato' && seguinte(m) === k)) return {txt: `Que se queima: recolle ${nc(ps.it.id)} ${DA[k]}!`, k, urxe: true};
      if (m.tipo !== 'principal' && S.parque.length < 3) return {txt: `Que se queima ${DA[k].replace(/^d(o|a) /, '$1 ')}! Deixa o que levas na encimeira e corre.`, k: 'emplatar', urxe: true}; }
    const pr = PRINC.find(q => !q.fora && S.t >= q.ok);
    if (pr && !m) return {txt: `Ding! Saca ${pr.n} do forno.`, k: 'forno', urxe: S.t > pr.queima - 15};
    if (m){
      if (m.tipo === 'principal') return {txt: `Deixa ${PRINC[m.i].n} na mesa da cociña, a repousar.`, k: 'repouso'};
      if (m.tipo === 'xeo') return {txt: 'Leva o xeo á cubiteira da mesa de Nadal.', k: 'mesa'};
      if (m.tipo === 'mesa') return {txt: `Pon ${MESA[S.mesa][1]} na mesa de Nadal.`, k: 'mesa'};
      const nx = seguinte(m);
      if (pr) { /* hai un principal agardando: primeiro despexar as mans */ }
      if (nx === 'guillermo') return S.guille ? {txt: 'Dálle as ostras a Guillermo para que as abra.', k: 'repouso'} : {txt: 'As ostras ábreas Guillermo: déixaas na encimeira ata que chegue.', k: 'emplatar'};
      if (nx){ const ps = S.postos[nx]; if (ps && !listo(nx, ps)) return {txt: `${cap(NOMEPOSTO[nx].replace(/^(o|a) /, '$1 '))} está ocupad${nx === 'forno' ? 'o' : 'a'}: deixa ${nc(m.id)} na encimeira mentres.`, k: 'emplatar'};
        return {txt: `${cap(nc(m.id))}: ${nx === 'taboa' ? 'á táboa, a cortar e montar' : nx === 'forno' ? 'ao forno' : nx === 'pota' ? 'á pota, a cocer' : 'á tixola'}.`, k: nx}; }
      if (!m.emplatado) return {txt: `${cap(nc(m.id))}: a emplatar nunha bandexa de vichy.`, k: 'emplatar'};
      if (PRATOS[m.id].limon && S.isidro && F9 && !m.limon) return {txt: `Pásalle ${nc(m.id)} a Isidro, que lles pon limón.`, k: 'isidro'};
      if (S.mesa < 1) return {txt: 'Antes de levar pratos, pon o mantel: deixa isto na encimeira.', k: 'emplatar'};
      if (levador() && S.parque.length < 3) return {txt: `Deixa ${nc(m.id)} na encimeira e ${NOMES[levador().id]} encárgase de levar o prato á mesa.`, k: 'emplatar'};
      return {txt: `Leva ${nc(m.id)} á mesa de Nadal.`, k: 'mesa'};
    }
    if (pr) return {txt: `Ding! Saca ${pr.n} do forno.`, k: 'forno'};
    if (S.mesa < 1 && !S.levaMesa && !axMesa()) return {txt: 'Primeiro, o mantel: cólleo na vitrina do salón.', k: 'vitrina'};
    for (const k of ['pota', 'tixola', 'forno', 'taboa']){ const ps = S.postos[k]; if (ps && !ps.it.voo && listo(k, ps)) return {txt: `Listo: recolle ${nc(ps.it.id)} ${DA[k]}.`, k}; }
    if (S.postos.guillermo && S.postos.guillermo.t >= 8 * N.coc) return {txt: 'Guillermo xa abriu as ostras: recólleas.', k: 'repouso'};
    if (S.xeo === 'guillermo') return {txt: 'Colle o xeo que trouxo Guillermo.', k: 'repouso'};
    const parq = S.parque.filter(i => !i.res && !(i.emplatado && levador())); if (parq.length){ const it = parq[parq.length - 1]; const nx = it.tipo === 'prato' ? seguinte(it) : null;
      if (it.tipo !== 'prato' || !nx || (nx === 'guillermo' && S.guille) || (nx !== 'guillermo' && !S.postos[nx]) || (it.emplatado && S.mesa >= 1)) return {txt: `Recolle ${it.tipo === 'prato' ? nc(it.id) : 'o que deixaches'} da encimeira.`, k: 'emplatar'}; }
    const pend = MENU.filter(id => !naMesa(id) && !enXogo(id) && !(id === 'ostras' && S.chegou < 5));
    const libre = pend.find(i => { const s = PRATOS[i].p[0]; return !s || !S.postos[s]; });
    if (libre) return {txt: `Colle ${nc(libre)} ${PRATOS[libre].src === 'neveira' ? 'da neveira' : 'do armario verde'}.`, k: PRATOS[libre].src};
    for (const k of ['taboa']){ const ps = S.postos[k]; if (ps && !listo(k, ps)) return {txt: 'Na táboa: mantén o vermello para cortar e montar.', k}; }
    if (S.mesa < MESA.length && !S.levaMesa && !axMesa()) return {txt: `Pon a mesa: colle ${MESA[S.mesa][1]} na vitrina.`, k: 'vitrina'};
    if (S.mesa < MESA.length && axMesa()) return {txt: 'Adrián está poñendo a mesa. Agarda polos principais e por Guillermo.', k: null};
    if (S.mesa >= MESA.length && S.velas < 1) return {txt: 'Acende as velas: mantén o vermello na mesa.', k: 'mesa'};
    const cocendo = ['pota', 'tixola', 'forno'].find(k => S.postos[k]);
    if (cocendo) return {txt: `Agarda a que estea ${nc(S.postos[cocendo].it.id)}…`, k: cocendo};
    if (MENU.includes('ostras') && !naMesa('ostras') && S.chegou < 5) return {txt: 'Só faltan as ostras: agarda por Guillermo, que as abre.', k: 'porteiro'};
    if (S.postos.guillermo) return {txt: 'Guillermo está abrindo as ostras: agarda un pouco.', k: 'repouso'};
    if (PRINC.some(q => !q.fora)) return {txt: 'Só faltan os principais: agarda o «Ding!» do forno.', k: 'forno'};
    return {txt: 'Xa case está!', k: null};
  }
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const setTimeoutXogo = (t, f) => S.temp.push({t, f});
  const AO = {taboa: 'á táboa', pota: 'á pota', tixola: 'á tixola', forno: 'ao forno', guillermo: 'a Guillermo'};
  const DA = {forno: 'do forno', taboa: 'da táboa', pota: 'da pota', tixola: 'da tixola'};

  /* ---------- chegadas ---------- */
  const NOMES = {veronica: 'Verónica', adrian: 'Adrián', isa: 'Isa', sofia: 'Sofía', isidro: 'Isidro', aurita: 'Aurita', alfonso: 'Alfonso', iris: 'Iris', leo: 'Leo', atenea: 'Atenea', guillermo: 'Guillermo'};
  /* ---------- a familia: cada quen fai o seu (pregunta se axuda, axuda de verdade, ordena a mesa ou senta no sofá) ---------- */
  const ROL = {adrian: 'mesa', veronica: 'bebida', isa: 'peques', sofia: 'levar', aurita: 'cabeceira', alfonso: 'sofa', iris: 'peques', leo: 'xogar', atenea: 'sofa', isidro: 'limon', guillermo: 'ostras'};
  const PREGUNTA = {
    veronica: ['Mamá, dixeches que ías facer un picoteo! Menuda liada! Vou ir poñendo a bebida.', 'Vai atendendo á xente que chega!'],
    sofia: ['Tía Áurea, levo os pratos á mesa?', 'Vale! Colle os que deixei na encimeira.'],
    aurita: ['Sempre cincuenta diferentes!', 'Senta na cabeceira, mamá!'],
    iris: ['Mamá, que fago?', 'Nada, muller, atende aos peques, que han andar eléctricos!'],
  };
  const ASENTOS = [946, 972, 998, 1024];
  const CABE = POS.mesa - 92;   /* a cabeceira da mesa de Nadal, onde senta Aurita */
  const BEBIDAS = [{id: 'vino', de: 'neveira', dx: -44, di: 'O albariño, ben fresquiño!'}, {id: 'auga', de: 'neveira', dx: 40, di: 'Auga e refrescos para os peques.'}, {id: 'copas', de: 'vitrina', dx: 0, di: 'E as copas!'}];
  const levador = () => S.xente.find(q => q.rol === 'levar' && q.t >= q.d);
  const axMesa = () => S.xente.some(q => q.rol === 'mesa' && q.t >= q.d);
  const vai = (q, x, fin, fila = 1) => { if (q.asento != null){ S.asentos[q.asento] = null; q.asento = null; } q.sentado = false; q.alvo = clamp(x, 20, WW - 20); q.fin = fin || null; q.fila = 1; q.filaAlvo = fila; };
  const espera = (q, a, b) => { q.espera = a + Math.random() * (b - a); };
  const baseY = q => lerp(FY + 2, 150, q.prof || 0), escQ = q => lerp(1, .86, q.prof || 0);
  const mansDe = q => { const a = ALTO * NPR.kh(q.id) * escQ(q); return [q.x + (q.anda ? q.dir * a * .2 : 0), baseY(q) - 2 - a * .27]; };
  function sentar(q){ const libre = ASENTOS.findIndex((x, i) => !S.asentos[i]); if (libre < 0) return pasear(q); S.asentos[libre] = q.id;
    vai(q, ASENTOS[libre], () => { q.sentado = true; q.asento = libre; S.asentos[libre] = q.id; espera(q, 12, 22); }); S.asentos[libre] = q.id; }
  function pasear(q){ const sitios = [1062, 900, 940, 800, 1000]; vai(q, ch(sitios), () => espera(q, 3, 6)); }
  function ordenar(q){ vai(q, POS.mesa - 60 + Math.random() * 120, () => { q.ordena = 2.2; S.ordenT = S.t; if (Math.random() < .5) fala(q.id, ch(['Así queda máis bonito!', 'Isto aquí, e isto alí…', 'Que mesa máis chula!', 'Collen todos os pratos?']), 2.2); espera(q, 4, 8); }, 0); }
  function pensar(q){
    const r = q.rol;
    if (r === 'limon' || r === 'ostras'){ /* Isidro na porta da cociña; Guillermo na mesa da cociña ata que acaba co seu */
      if (r === 'limon' && (naMesa('ostras') || !F9)){ S.isidro = false; return Math.random() < .5 ? ordenar(q) : sentar(q); }
      if (r === 'ostras' && naMesa('ostras') && S.xeo !== 'guillermo') return ordenar(q);
      return espera(q, 2, 3); }
    if (r === 'mesa'){
      if (S.mesa < MESA.length && !S.levaMesa){ S.levaMesa = true; return vai(q, POS.vitrina + 6, () => { abre('vitrina'); q.leva = {tipo: 'mesa', id: MESA[S.mesa][0]};
        vai(q, POS.mesa - 44, () => { const it = q.leva; q.leva = null; voar(it, mansDe(q), [POS.mesa, 126], () => { S.mesa++; S.levaMesa = false; S.pts += 30; pop('+30', POS.mesa); comproba(); });
          fala('adrian', ch(['Listo!', 'Isto vai aquí.', 'Mesa de Nadal en marcha!']), 1.6); espera(q, .6, 1); }, 0); }); }
      if (S.mesa >= MESA.length && S.velas < 1 && !q.velas){ q.velas = true; return vai(q, POS.mesa - 28, () => { q.acende = true; fala('adrian', 'Acendo as velas!', 1.8); }, 0); }
      return Math.random() < .5 ? ordenar(q) : sentar(q); }
    if (r === 'levar'){
      const it = S.parque.find(i => i.emplatado && !i.res && !i.voo);
      if (it){ it.res = q.id; return vai(q, POS.emplatar + 14, () => { const j = S.parque.indexOf(it); if (j < 0){ espera(q, .5, 1); return; } S.parque.splice(j, 1); it.res = null; q.leva = it; it.bote = S.t;
        const aMesa = () => vai(q, POS.mesa - 50 + Math.random() * 100, () => { q.leva = null; const o = {id: it.id, limon: it.limon, voo: true}, i = S.enMesa.length; S.enMesa.push(o); voar(o, mansDe(q), mesaSlot(i), () => { o.voo = false; o.bote = S.t; comproba(); });
          S.pts += 100; pop('+100', POS.mesa); hud(); fala(q.id, ch([`${cap(nc(it.id))} na mesa!`, 'Que boa pinta!', 'Xa está!']), 1.8); espera(q, .5, 1.2); }, 0);
        if (PRATOS[it.id].limon && S.isidro && F9 && !it.limon) vai(q, POS.porta + 16, () => { it.limon = true; it.bote = S.t; S.limons++; S.pts += 40; pop('+40', POS.porta); fala('isidro', 'Limón para iso!', 1.6); aMesa(); });
        else aMesa(); }); }
      if (q.id === 'sofia' && Math.random() < .5) return vai(q, 1062, () => { fala('sofia', ch(['Que bonita a árbore!', 'Cantos agasallos haberá?']), 2); espera(q, 3, 5); });
      return Math.random() < .6 ? ordenar(q) : vai(q, 590 + Math.random() * 30, () => espera(q, 2, 4)); }
    if (r === 'ordenar') return Math.random() < .7 ? ordenar(q) : sentar(q);
    if (r === 'bebida'){
      if (S.bebida < BEBIDAS.length && S.mesa >= 1){ const b = BEBIDAS[S.bebida], de = b.de === 'neveira' ? POS.neveira + 22 : POS.vitrina + 8;
        return vai(q, de, () => { abre(b.de); q.leva = {tipo: 'beb', id: b.id}; vai(q, POS.mesa + 30 - Math.random() * 60, () => { const it = q.leva; q.leva = null; voar(it, mansDe(q), [POS.mesa + b.dx, 124], () => { S.bebida++; });
          fala('veronica', b.di, 1.8); espera(q, .5, 1); }, 0); }); }
      return Math.random() < .6 ? ordenar(q) : sentar(q); }
    if (r === 'cabeceira'){ if (!q.cab){ q.cab = true; return vai(q, CABE, () => { q.sentado = 'cadeira'; q.dir = 1; espera(q, 25, 40); }); }
      q.cab = false; return Math.random() < .5 ? vai(q, 1060, () => { fala('aurita', ch(['Que árbore máis bonita!', 'Hai que ver, que ben está todo!']), 2.2); espera(q, 3, 5); }) : sentar(q); }
    if (r === 'sofa') return Math.random() < .8 ? sentar(q) : pasear(q);
    if (r === 'peques' && q.id === 'isa'){ const ps = S.xente.filter(o => o.id === 'leo' || o.id === 'atenea'); if (ps.length){ const p = ch(ps); return vai(q, p.x + (Math.random() < .5 ? -18 : 18), () => { if (Math.random() < .6) fala('isa', ch(p.id === 'leo' ? ['A que te pillo, Leo!', 'Imos contar as bolas da árbore?', 'Leo, choca esa!'] : ['Ai, que riquiña, Atenea!', 'Cucú… tras!', 'Onde está Atenea?']), 2.2); q.ordena = 1.2; espera(q, 2, 4); }); } return pasear(q); }
    if (r === 'peques'){ const leo = S.xente.find(o => o.id === 'leo'); if (leo && Math.random() < .5) return vai(q, leo.x + 18, () => { fala('iris', ch(['Leo, non toques a árbore!', 'Leo, ven sentar!', 'Coidado cos pratos!']), 2); espera(q, 3, 6); });
      return Math.random() < .5 ? sentar(q) : ordenar(q); }
    if (r === 'xogar'){ const x = ch([1060, 1050, 960, 1000, 780]); return vai(q, x, () => { if (Math.random() < .4) fala('leo', ch(['Cando vén Papá Noel?', 'Mira a estrela!', 'Teño fame!', 'Que brilla!']), 2); espera(q, 1.5, 4); }); }
    espera(q, 3, 5);
  }
  function abrePorta(){
    const c = CHEGAN[S.porta.i]; S.porta = null; S.chegou++; abre('entrada', 3.2);
    const pts = Math.max(0, 50 - Math.round(S.esperaPorta * 3)); S.pts += pts; if (pts) pop('+' + pts, POS.porteiro);
    c.quen.forEach((id, j) => { const q = {id, x: POS.entrada, alvo: POS.entrada, fila: 1, t: 0, d: .5 + j * .45, dir: -1, rol: ROL[id], espera: 0}; S.xente.push(q);
      if (id === 'isidro') vai(q, POS.porta + 2, () => { q.dir = -1; espera(q, 2, 3); });
      else if (id === 'guillermo') vai(q, POS.repouso + 2, () => { q.dir = -1; espera(q, 2, 3); }, 0);
      else if (PREGUNTA[id]) vai(q, S.x < 690 ? clamp(S.x + 30, 590, 660) : S.x + 30, () => { fala(id, PREGUNTA[id][0], 3.2); q.dir = -1; q.espera = 4; setTimeoutXogo(1.8, () => fala('aurea', PREGUNTA[id][1], 2.8)); });
      else espera(q, j * .3, j * .3 + .1); });
    const ver = S.xente.find(o => o.id === 'veronica' && o.t >= o.d && !o.leva);
    if (ver && !c.quen.includes('veronica')){ vai(ver, POS.entrada - 26, () => { ver.dir = 1; fala('veronica', ch(['Pasade, pasade!', 'Ola! Deixade os abrigos aí.', 'Benvidos! Que xa case está!']), 2.4); espera(ver, 2.5, 3.5); }); }
    fala(c.di[0], c.di[1], 3.2); aviso(`Chegan ${c.quen.map(q => NOMES[q]).join(', ').replace(/, ([^,]*)$/, ' e $1')}!`, 'ben');
    if (c.quen.includes('isidro')) S.isidroT = S.t + 2;
    if (c.quen.includes('guillermo')) S.guilleT = S.t + 2.2;
    hud();
  }

  /* ---------- actualizar ---------- */
  function comproba(){
    const todos = MENU.every(id => S.enMesa.some(o => o.id === id && !o.voo));
    if (todos && S.mesa >= MESA.length && S.velas >= 1 && S.chegou >= CHEGAN.length && PRINC.every(q => q.repousa)) rematar(true);
  }
  function actualizar(dt){
    if (S.fin) return;
    S.t += dt;
    const ix = inp.dx || inp.kx; S.vx = ix * 132; if (ix) S.dir = ix;
    S.x = clamp(S.x + S.vx * dt, 18, WW - 20); S.anda = ix ? S.anda + dt * 10 : 0;
    /* traballar: cortar e montar na táboa, ou acender as velas */
    const ver = inp.ver || inp.kver, p = perto();
    if (ver && p === 'taboa' && S.postos.taboa && !S.postos.taboa.it.voo && S.postos.taboa.t < 1){ S.postos.taboa.t = Math.min(1, S.postos.taboa.t + dt / (1.6 * N.coc)); S.traballa = .15; S.dir = 1;
      if (Math.random() < dt * 14) S.faiscas.push({x: SITIO.taboa[0] + rnd(12) - 6, y: 114, vx: (Math.random() - .5) * 30, vy: -20 - Math.random() * 20, t: .4, c: '#f2e8c8'});
      if (S.postos.taboa.t >= 1) aviso('Listo! Recólleo co azul.', 'ben', 1.4); }
    else if (ver && p === 'mesa' && S.mesa >= MESA.length && S.velas < 1){ S.velas = Math.min(1, S.velas + dt / 1.1); S.traballa = .15; if (S.velas >= 1){ S.pts += 30; pop('+30', POS.mesa); aviso('Velas acesas! Que bonita a mesa de Nadal!', 'ben'); comproba(); } }
    if (S.traballa > 0) S.traballa -= dt;
    /* cociñado */
    for (const k of ['pota', 'tixola', 'forno']){ const ps = S.postos[k]; if (!ps || ps.it.voo) continue; ps.t += dt; const ok = COC[k].ok * N.coc, qm = COC[k].queima * N.coc;
      if (ps.t >= ok && !ps.ding){ ps.ding = true; aviso(`Ding! ${cap(nc(ps.it.id))}: listo.`, 'ben', 1.6); }
      if (ps.t >= qm){ S.postos[k] = null; S.erros++; S.pts = Math.max(0, S.pts - 40); const q = {tipo: 'prato', id: ps.it.id, feitos: 0, queimado: true}; voar(q, SITIO[k], SITIO.lixo, () => { S.lixoT = S.t; }, 26);
        aviso(`Queimóuselle ${nc(ps.it.id)}! Ao lixo, e outra vez desde o principio.`, 'mal', 2.8); for (let i = 0; i < 8; i++) S.fum.push({x: SITIO[k][0] + rnd(10) - 5, y: SITIO[k][1] - 8, t: 1.6 + i * .2, n: true}); }
      else if (ps.t > ok * .6 && Math.random() < dt * (ps.t > qm - 4 ? 9 : 4)) S.fum.push({x: SITIO[k][0] + rnd(10) - 5, y: SITIO[k][1] - (k === 'forno' ? 34 : 10), t: 1.3, n: ps.t > qm - 4}); }
    if (S.postos.guillermo && !S.postos.guillermo.it.voo) S.postos.guillermo.t += dt;
    /* os principais no forno */
    for (const q of PRINC){ if (q.fora) continue;
      if (S.t >= q.ok && !q.ding){ q.ding = true; aviso(`Ding! ${cap(q.n)} xa está: sácao do forno!`, 'ben', 3); }
      if (S.t >= q.queima) return rematar(false, 'queima', q);
      if (S.t > q.ok && Math.random() < dt * (S.t > q.queima - 15 ? 8 : 2)) S.fum.push({x: POS.forno + rnd(16) - 8, y: 76, t: 1.3, n: S.t > q.queima - 15}); }
    if (S.isidroT && S.t >= S.isidroT){ S.isidroT = 0; S.isidro = true; }
    if (S.guilleT && S.t >= S.guilleT){ S.guilleT = 0; S.guille = true; if (F4) S.xeo = 'guillermo'; }
    /* porteiro */
    const prox = CHEGAN[S.chegou];
    if (!S.porta && prox && S.t >= prox.k * N.dur){ S.porta = {i: S.chegou, t: 0}; S.esperaPorta = 0; aviso('Ding-dong! Chaman ao porteiro!', 'mal', 2.2); }
    if (S.porta){ S.porta.t += dt; S.esperaPorta += dt; if (S.esperaPorta > N.porta && !S.porta.re){ S.porta.re = true; aviso('Ding-dong, ding-dong! Seguen chamando!', 'mal', 2); } }
    /* xente que entra pola porta e vai ao seu sitio */
    for (const q of S.xente){ q.t += dt; if (q.t < q.d) continue; const d = q.alvo - q.x, vel = q.id === 'leo' ? 78 : q.id === 'aurita' ? 40 : q.id === 'atenea' ? 34 : 56;
      if (Math.abs(d) > 1){ q.x += Math.sign(d) * Math.min(Math.abs(d), vel * dt); q.anda = (q.anda || 0) + dt * 9; q.dir = Math.sign(d); }
      else { q.anda = 0; if (q.filaAlvo != null){ q.fila = q.filaAlvo; q.filaAlvo = null; } if (q.fin){ const f = q.fin; q.fin = null; f(); } else if (q.acende){ S.velas = Math.min(1, S.velas + dt / 1.6); if (S.velas >= 1){ q.acende = false; S.pts += 30; pop('+30', POS.mesa); aviso('Adrián acendeu as velas!', 'ben'); comproba(); espera(q, 2, 3); } }
        else if ((q.espera -= dt) <= 0) pensar(q); }
      q.prof = (q.prof || 0) + ((q.fila === 0 ? 1 : 0) - (q.prof || 0)) * Math.min(1, dt * 6);
      if (q.ordena > 0) q.ordena -= dt; }
    for (const e of S.temp) e.t -= dt; for (const e of S.temp.filter(e => e.t <= 0)) e.f(); S.temp = S.temp.filter(e => e.t > 0);
    /* voos dos obxectos */
    for (const v of S.voos){ v.t += dt; if (v.t >= v.d){ v.it.voo = false; v.it.bote = S.t; if (v.fin) v.fin(); } } S.voos = S.voos.filter(v => v.t < v.d);
    for (const b of S.globos) b.t -= dt; S.globos = S.globos.filter(b => b.t > 0);
    for (const a of S.avisos) a.t -= dt; S.avisos = S.avisos.filter(a => a.t > 0);
    for (const f of S.fum){ f.t -= dt; f.y -= dt * 16; f.x += Math.sin(f.t * 3) * dt * 6; } S.fum = S.fum.filter(f => f.t > 0);
    for (const f of S.faiscas){ f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 160 * dt; } S.faiscas = S.faiscas.filter(f => f.t > 0);
    for (const q of S.pop){ q.t -= dt; q.y -= dt * 18; } S.pop = S.pop.filter(q => q.t > 0);
    /* comentarios de Áurea */
    S.comT = (S.comT || 9) - dt; if (S.comT <= 0){ S.comT = 16 + rnd(8); if (!S.globos.some(b => b.quen === 'aurea')) fala('aurea', ch(['Este ano, un picoteo… e xa!', 'Ai, que non chego!', 'Un pouquiño de cada cousa e listo.', 'Que non falte de nada!', 'Sinxeliño, sinxeliño…']), 2.4); }
    if (S.t >= N.dur) return rematar(false, 'hora');
    hud();
  }

  /* ---------- debuxo: fondo estático (cociña, vestíbulo e salón), a escala ---------- */
  const BS = 3, bg = document.createElement('canvas'); bg.width = WW * BS; bg.height = WH * BS;
  (function fondo(){
    const q = bg.getContext('2d'); q.scale(BS, BS);
    const R = (x, y, w, h, c) => { q.fillStyle = c; q.fillRect(x, y, w, h); };
    const lg = (x0, y0, x1, y1, st) => { const gr = q.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
    const rg = (x, y, r0, r1, st) => { const gr = q.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
    const rr = (x, y, w, h, r, c, s, lw = .6) => { q.beginPath(); q.roundRect(x, y, w, h, r); if (c){ q.fillStyle = c; q.fill(); } if (s){ q.strokeStyle = s; q.lineWidth = lw; q.stroke(); } };
    const sombra = (x, w, y = FY) => { q.fillStyle = 'rgba(60,40,20,.18)'; q.beginPath(); q.ellipse(x + w / 2, y + 1.5, w / 2 + 3, 3, 0, 0, 7); q.fill(); };
    /* ===== COCIÑA (0..552): azulexos crema brillantes, cadrados, con algún decorado ===== */
    R(0, 0, 552, FY, '#f3ecdc');
    for (let y = 8; y < FY; y += 10) for (let x = 0; x < 552; x += 10){ q.fillStyle = lg(x, y, x + 10, y + 10, [[0, '#fffdf6'], [1, (x + y) % 30 ? '#f1e9d6' : '#ece2cc']]); q.fillRect(x + .4, y + .4, 9.2, 9.2); }
    for (const [x, y] of [[230, 98], [200, 18], [420, 68], [450, 88], [290, 18], [130, 78]]){ R(x + .4, y + .4, 9.2, 9.2, '#f8f0de'); q.fillStyle = '#5a8ab0'; q.beginPath(); q.moveTo(x + 5, y + 1.6); q.lineTo(x + 8.4, y + 5); q.lineTo(x + 5, y + 8.4); q.lineTo(x + 1.6, y + 5); q.closePath(); q.fill(); q.fillStyle = '#f8f0de'; q.fillRect(x + 4, y + 4, 2, 2); }
    R(0, 0, 1120, 8, '#e6dfd0'); R(0, 7, 1120, 1, 'rgba(0,0,0,.14)');
    /* armarios empotrados altos verde salvia con molduras (o armario da despensa) */
    rr(4, 20, 70, FY - 20, 1, lg(4, 0, 74, 0, [[0, '#86a698'], [1, '#6e8e80']]), '#4a6a5c', .8);
    for (const x of [7, 40]){ rr(x, 23, 31, 46, 1, '#8aaa9c', '#5a7a6c', .6); rr(x + 4, 27, 23, 38, 1, null, '#5a7a6c', .6); rr(x, 72, 31, FY - 76, 1, '#8aaa9c', '#5a7a6c', .6); rr(x + 4, 77, 23, FY - 86, 1, null, '#5a7a6c', .6); }
    R(35, 104, 1.6, 9, '#c8b088'); R(41, 104, 1.6, 9, '#c8b088'); sombra(4, 70);
    /* neveira branca (1,85 m) */
    rr(78, 60, 42, FY - 60, 3, lg(78, 0, 120, 0, [[0, '#ffffff'], [.8, '#e8e8e4'], [1, '#cfcfca']]), '#9a9a96', .7); R(78, 100, 42, 1.4, '#b8b8b4'); R(113, 68, 2, 24, '#a8a8a4'); R(113, 108, 2, 28, '#a8a8a4');
    R(84, 66, 12, 8, '#e8f0f8'); R(85, 67, 10, 2, '#5a8ac8'); R(85, 70, 6, 1, '#c8302a'); sombra(78, 42);   /* imán e debuxo dos netos */
    /* encimeira baixa (0,9 m) con caixóns e zócalo */
    R(124, 118, 202, 3, '#bfae8c'); R(124, 121, 202, 3, '#d8c8a8'); R(124, 124, 202, FY - 128, '#f2ead8'); R(124, FY - 4, 202, 4, '#c8b898');
    for (let x = 127; x < 322; x += 39){ rr(x, 127, 36, 20, 1, '#f6f0e2', '#c8b898', .5); rr(x, 150, 36, 21, 1, '#f6f0e2', '#c8b898', .5); R(x + 15, 136, 6, 1.4, '#a89a7a'); R(x + 15, 159, 6, 1.4, '#a89a7a'); }
    /* fiestra con persiana medio baixada: fóra é noite (20:20 de decembro) */
    rr(140, 40, 82, 62, 1, '#f4f2ee', '#b8b8b2', 1.4);
    q.fillStyle = lg(0, 44, 0, 98, [[0, '#0e1a3a'], [1, '#2a3a6a']]); q.fillRect(144, 44, 74, 54);
    for (let i = 0; i < 14; i++){ R(144 + (i * 37) % 74, 46 + (i * 23) % 22, .8, .8, '#fff8d0'); }
    for (const [x, w, h] of [[146, 16, 30], [164, 20, 22], [186, 14, 34], [202, 16, 26]]){ R(x, 98 - h, w, h, '#1a2240'); for (let yy = 98 - h + 3; yy < 96; yy += 6) for (let xx = x + 2; xx < x + w - 2; xx += 5) if ((xx * 7 + yy) % 3) R(xx, yy, 2.4, 2.6, '#ffd27a'); }
    R(144, 44, 74, 22, '#d4d0c6'); for (let y = 45; y < 66; y += 2.6) R(144, y, 74, .8, '#bcb8ae'); R(144, 66, 74, 2, '#a8a49a'); R(180, 66, 1.6, 32, '#d8dcdc'); R(140, 100, 82, 3, '#e8e6e0');
    /* pequena tele na encimeira e frascos */
    rr(128, 102, 20, 15, 1.5, '#2a2a30', '#111', .5); R(130, 104, 16, 10, lg(0, 104, 0, 114, [[0, '#4a6a9a'], [1, '#2a3a5a']])); R(136, 117, 4, 1.4, '#2a2a30');
    for (const [x, c] of [[154, '#e8c070'], [160, '#c84a3a'], [166, '#7ab06a']]){ rr(x, 109, 5, 9, 1, 'rgba(230,240,240,.8)', '#9aa', .4); R(x + .8, 112, 3.4, 5.4, c); R(x, 108, 5, 1.6, '#8a6a4a'); }
    /* placa, extractor de aceiro e chemineа */
    R(228, 116, 90, 2.4, '#2a2a30');
    q.fillStyle = lg(0, 52, 0, 76, [[0, '#e2e4e6'], [1, '#9a9ca0']]); q.beginPath(); q.moveTo(232, 76); q.lineTo(314, 76); q.lineTo(306, 56); q.lineTo(240, 56); q.closePath(); q.fill(); R(262, 8, 22, 48, lg(262, 0, 284, 0, [[0, '#cfd1d3'], [1, '#a8aaae']])); R(232, 76, 82, 2.4, '#6a6c70');
    R(244, 77.4, 6, 1.4, '#fff8d0'); R(296, 77.4, 6, 1.4, '#fff8d0');
    /* columna do forno (2,1 m): forno á altura do peito e caixóns */
    rr(326, 44, 52, FY - 44, 1, '#ece6d6', '#b8a888', .6); rr(330, 50, 44, 18, 1, '#f2ead8', '#c8b898', .5);
    rr(330, 72, 44, 44, 2, '#2a2a2e', '#111', .6); R(332, 74, 40, 5, '#3a3a40'); R(336, 75.6, 2, 2, '#e8303a'); R(364, 75.6, 3, 2, '#5ad06a'); R(342, 75.6, 14, 2, '#7ad0ff');
    rr(330, 120, 44, 52, 1, '#f2ead8', '#c8b898', .5); R(348, 126, 8, 1.4, '#a89a7a'); sombra(326, 52);
    /* cubo do lixo de pedal */
    rr(380, 154, 13, 22, 2, lg(380, 0, 393, 0, [[0, '#d8dadc'], [1, '#9a9ca0']]), '#7a7c80', .5); R(379, 153, 15, 2.4, '#8a8c90'); R(383, 175, 6, 1.4, '#5a5c60');
    /* radiador branco detrás da mesa da cociña */
    for (let x = 400; x < 466; x += 4.4) rr(x, 132, 3.6, 30, 1.2, '#f6f6f4', '#c8c8c4', .4);
    /* armario de parede con portas de cristal e marco de madeira (cuncas) */
    rr(480, 34, 70, 44, 1, '#c8a070', '#8a6a3a', .8); for (const x of [484, 517]){ R(x, 38, 29, 36, 'rgba(214,232,238,.9)'); R(x, 55, 29, 1.2, '#c8a070');
      for (let k = 0; k < 4; k++){ const c = ['#ffffff', '#9ad0c0', '#f2e2c8', '#e8a8a8'][(k + x) % 4]; rr(x + 2 + k * 7, 46, 5, 7, 1, c, 'rgba(0,0,0,.2)', .3); rr(x + 2 + k * 7, 64, 5, 8, 1, c, 'rgba(0,0,0,.2)', .3); } R(x + 1, 42, 27, .6, 'rgba(255,255,255,.7)'); }
    /* encimeira de emplatar (con pila de bandexas de vichy) */
    R(484, 118, 66, 3, '#bfae8c'); R(484, 121, 66, 3, '#d8c8a8'); R(484, 124, 66, FY - 128, '#f2ead8'); R(484, FY - 4, 66, 4, '#c8b898'); rr(487, 128, 29, 42, 1, '#f6f0e2', '#c8b898', .5); rr(519, 128, 28, 42, 1, '#f6f0e2', '#c8b898', .5); R(513, 146, 1.4, 6, '#a89a7a'); R(522, 146, 1.4, 6, '#a89a7a');
    for (let k = 0; k < 4; k++){ const y = 116 - k * 1.6; rr(536, y, 12, 2, .6, '#ffffff', '#4a6ab8', .4); for (let x = 537; x < 547; x += 1.6) R(x, y + .4, .8, .8, '#6a8ad8'); }
    /* lámpada de teito da cociña e o seu cono de luz */
    R(300, 8, 2, 8, '#8a8a8a'); q.fillStyle = '#f4f2ea'; q.beginPath(); q.ellipse(301, 18, 20, 3.4, 0, 0, 7); q.fill(); R(286, 14, 30, 4, '#e8e4d8');
    q.fillStyle = rg(300, 40, 4, 190, [[0, 'rgba(255,236,190,.22)'], [1, 'rgba(255,236,190,0)']]); q.fillRect(80, 8, 460, FY);
    /* ===== VESTÍBULO (552..690) ===== */
    R(552, 0, 138, FY, '#eee5d2'); for (let y = 108; y < FY; y += 8) R(552, y, 138, .5, 'rgba(120,90,60,.12)'); R(552, 104, 138, 3, '#c8a878');   /* friso de madeira */
    R(552, 44, 4, FY - 44, '#6a3e24'); R(580, 44, 4, FY - 44, '#6a3e24'); R(552, 40, 32, 5, '#6a3e24');   /* oco da porta da cociña (2,1 m) */
    rr(596, 82, 18, 26, 1.5, '#f4f2ee', '#b8b6b0', .6); rr(599, 85, 12, 13, 1, '#1e2a3a'); R(600, 86, 10, 3, '#3a5a8a'); R(601, 101, 8, 3, '#c8c8c4'); R(603, 104.5, 4, 1, '#888');   /* porteiro automático (1,5 m) */
    rr(640, 44, 46, FY - 44, 1, lg(640, 0, 686, 0, [[0, '#7a4a2a'], [1, '#5a3418']]), '#3a2010', 1); for (const y of [52, 110]) rr(646, y, 34, 50, 1, null, '#3a2010', .7); R(678, 114, 3, 3, '#e8c060'); R(636, 40, 54, 5, '#6a3e24');   /* porta de entrada */
    q.strokeStyle = '#2a6a3a'; q.lineWidth = 4; q.beginPath(); q.arc(663, 78, 9, 0, 7); q.stroke(); q.strokeStyle = '#3a8a4a'; q.lineWidth = 2; q.beginPath(); q.arc(663, 78, 9, 0, 7); q.stroke(); for (let k = 0; k < 7; k++){ q.fillStyle = '#d8303a'; q.beginPath(); q.arc(663 + Math.cos(k) * 9, 78 + Math.sin(k) * 9, 1.2, 0, 7); q.fill(); } q.fillStyle = '#d8303a'; q.beginPath(); q.moveTo(660, 88); q.lineTo(666, 88); q.lineTo(663, 94); q.fill();   /* coroa de Nadal */
    rr(612, 52, 18, 22, 1, '#c8a878', '#8a6a3a', .6); R(614, 54, 14, 18, lg(0, 54, 0, 72, [[0, '#9ac0d8'], [1, '#d8c8a0']]));   /* cadro */
    R(560, FY, 130, 0, '#000');
    /* ===== SALÓN (690..1120): paredes crema, porta acristalada, chan de parqué avermellado ===== */
    R(690, 0, 430, FY, '#ece0c8');
    R(690, 44, 5, FY - 44, '#5a3420'); R(690, 40, 14, 5, '#5a3420');   /* marco escuro da porta */
    q.fillStyle = 'rgba(0,0,0,.05)'; for (let x = 700; x < 1120; x += 40) q.fillRect(x, 8, 20, FY - 8);
    /* cortina beis ata o chan, cun oco á noite */
    R(1046, 8, 74, FY - 8, '#1a2448'); for (let i = 0; i < 8; i++) R(1050 + i * 9, 20 + (i * 17) % 40, .8, .8, '#fff8d0');
    for (let x = 1036; x < 1120; x += 5) R(x, 10, 5, FY - 10, (x / 5) % 2 ? '#e4d8c0' : '#d2c4aa'); R(1068, 10, 18, FY - 10, '#1a2448'); for (let i = 0; i < 4; i++) R(1070 + i * 4, 30 + i * 13, .8, .8, '#fff8d0');
    R(1062, 10, 6, FY - 10, '#cbbca0'); R(1086, 10, 6, FY - 10, '#cbbca0'); R(1030, 7, 90, 3, '#a89878');
    /* vitrina branca con cristalería (1,9 m) */
    rr(704, 56, 62, FY - 56, 1, '#f8f6f0', '#c8c4b8', .8); for (let k = 0; k < 2; k++){ R(708, 60 + k * 28, 54, 25, 'rgba(214,232,238,.8)'); R(708, 84 + k * 28, 54, 1.4, '#e8e4d8');
      for (let j = 0; j < 5; j++){ q.strokeStyle = 'rgba(110,130,150,.85)'; q.lineWidth = .6; const cx = 714 + j * 11, by = 83 + k * 28; q.beginPath(); q.moveTo(cx, by); q.lineTo(cx, by - 6); q.moveTo(cx - 3, by - 12); q.quadraticCurveTo(cx, by - 5, cx + 3, by - 12); q.moveTo(cx - 3, by); q.lineTo(cx + 3, by); q.stroke(); } }
    rr(708, 118, 54, 54, 1, '#f2eee4', '#c8c4b8', .5); R(733, 140, 4, 1.4, '#a8a498'); sombra(704, 62);
    /* tele na parede e cadro xenérico */
    rr(790, 58, 52, 30, 1.5, '#1a1a1e', '#000', .6); R(792, 60, 48, 26, lg(0, 60, 0, 86, [[0, '#2a3040'], [1, '#14161c']])); R(796, 62, 20, 3, 'rgba(255,255,255,.08)');
    rr(902, 52, 30, 24, 1, '#e8d8a8', '#a88a4a', 1.2); R(905, 55, 24, 18, lg(0, 55, 0, 73, [[0, '#9ac0d8'], [1, '#e8d0a0']])); q.fillStyle = '#5a8a4a'; q.beginPath(); q.moveTo(905, 73); q.lineTo(914, 62); q.lineTo(922, 73); q.fill();
    /* grilanda de Nadal co seu brillo ao longo do teito do salón */
    for (let x = 700; x < 1110; x += 3){ const y = 12 + Math.sin((x - 700) / 26 * Math.PI) ** 2 * 7; R(x, y, 3, 3, (x / 3) % 2 ? '#2a6a3a' : '#3a8a4a'); }
    /* candeeiro de pé prateado e outro con pantalla branca */
    R(1028, 70, 1.6, 106, '#b8bcc0'); q.fillStyle = '#c8ccd0'; q.beginPath(); q.moveTo(1020, 70); q.lineTo(1036, 70); q.lineTo(1028, 80); q.fill(); R(1024, 174, 10, 2, '#9a9ea2');
    q.fillStyle = rg(1028, 76, 2, 70, [[0, 'rgba(255,236,190,.35)'], [1, 'rgba(255,236,190,0)']]); q.fillRect(960, 6, 140, 140);
    /* ===== chans ===== */
    q.fillStyle = lg(0, FY, 0, WH, [[0, '#cfc6b4'], [1, '#a89c88']]); q.fillRect(0, FY, 552, WH - FY); for (let x = 0; x < 552; x += 20){ R(x, FY, .6, WH - FY, 'rgba(0,0,0,.12)'); } R(0, FY + 11, 552, .5, 'rgba(0,0,0,.1)');
    q.fillStyle = lg(0, FY, 0, WH, [[0, '#c8a070'], [1, '#a87a4a']]); q.fillRect(552, FY, 138, WH - FY);
    q.fillStyle = lg(0, FY, 0, WH, [[0, '#ae5630'], [1, '#7a3416']]); q.fillRect(690, FY, 430, WH - FY); for (let x = 690; x < 1120; x += 14) R(x, FY + ((x / 14) % 2 ? 0 : 8), .6, 12, 'rgba(0,0,0,.22)'); R(690, FY + 8, 430, .5, 'rgba(0,0,0,.2)');
    R(0, FY, 1120, 1.4, 'rgba(0,0,0,.25)'); R(690, FY - 4, 430, 4, '#d8c8a8'); R(552, FY - 4, 138, 4, '#d8c8a8');
    /* alfombra do salón baixo a mesa */
    rr(778, FY + 2, 144, 14, 2, '#8a2a2a', '#5a1414', .6); for (let x = 784; x < 916; x += 8) R(x, FY + 8, 4, 1.4, '#e8c060');
  })();

  /* ---------- pratos (iconas) ---------- */
  function iconPrato(id, x, y, s = 1, estado = 'feito'){
    const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(x + a * s, y + b * s, w * s, h * s); }, C = (a, b, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x + a * s, y + b * s, r * s, 0, 7); g.fill(); };
    const E = (a, b, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x + a * s, y + b * s, rx * s, ry * s, 0, 0, 7); g.fill(); };
    if (estado === 'queimado'){ E(0, -2, 6, 3, '#2a2420'); C(-2, -3, 1.4, '#14100c'); C(2, -2.4, 1.2, '#3a2a20'); return; }
    const cru = estado === 'cru';
    switch (id){
      case 'tosta': for (const a of [-5.5, .5]){ R(a, -2.4, 5, 3, cru ? '#e8d0a0' : '#c8904a'); R(a, -2.4, 5, .8, cru ? '#f2e0b8' : '#e0a860'); if (!cru){ C(a + 2.5, -3.2, 1.7, '#ffffff'); C(a + 2.5, -3.2, .8, '#ffb020'); } } break;
      case 'pionono': E(0, -2, 6, 3, '#e8b870'); g.strokeStyle = '#a86a30'; g.lineWidth = .5 * s; g.beginPath(); g.arc(x - 3 * s, y - 2 * s, 1.6 * s, 0, 5); g.stroke(); if (!cru) for (const a of [-2, 1, 4]) R(a, -5, 1, 1, '#ffffff'); break;
      case 'melon': if (cru){ E(0, -2.6, 5, 4, '#9ac86a'); for (const a of [-3, 0, 3]) R(a, -6, .5, 7, '#6a9a4a'); } else for (const a of [-5, -1, 3]){ E(a + 1, -2, 2.4, 1.4, '#f2a860'); R(a, -4.4, 3, 1.2, '#c8303a'); } break;
      case 'gambas': if (!cru){ R(-3, -6.5, 6, 6.5, 'rgba(220,240,255,.85)'); R(-.6, 0, 1.2, 1.6, '#e0eef8'); R(-2.4, -3, 4.8, 2.6, '#f2a8a0'); } for (const a of [-2, 0, 2]) C(a, cru ? -1.6 : -5, 1.2, cru ? '#b8b0b0' : '#ff8a6a'); break;
      case 'salpicon': E(0, -1, 6, 3, '#ffffff'); for (const [a, c] of [[-3, '#ff8a6a'], [-1, '#e8d050'], [1, '#c8302a'], [3, '#7ac05a']]) C(a, -2, 1, cru ? '#c8c0b8' : c); break;
      case 'vieiras': for (const a of [-3.5, 3.5]){ E(a, -2, 3, 2.4, cru ? '#e8dcc8' : '#f2d8a8'); C(a, -2, 1.3, cru ? '#f2e8d8' : '#e8a04a'); } break;
      case 'ameixas': if (!cru) E(0, -1, 6, 2.4, '#e8c870'); for (const a of [-3, 0, 3]) E(a, -2.6, 2, 1.4, cru ? '#8a7a68' : '#e8d8b8'); break;
      case 'zamburinas': for (const a of [-4, 0, 4]){ E(a, -2, 2.2, 1.8, '#d8907a'); C(a, -2.2, .8, cru ? '#f2e8d8' : '#f8d090'); } break;
      case 'macedonia': E(0, -1.5, 6, 2.6, '#e8c040'); for (const [a, c] of [[-3, '#3a2a6a'], [-1, '#c8304a'], [1, '#7ac05a'], [3, '#f2a030']]) C(a, -3, 1, cru ? '#d8c890' : c); R(4, -6, 1, 3, '#4a8a3a'); break;
      case 'centolas': E(0, -2, 5, 3.2, '#d8482a'); for (const a of [-1, 1]){ g.strokeStyle = '#c8301a'; g.lineWidth = .8 * s; g.beginPath(); g.moveTo(x + a * 4 * s, y - 2 * s); g.lineTo(x + a * 7 * s, y - 5 * s); g.stroke(); } R(-1, -3.4, 2, 1, '#ff9a7a'); break;
      case 'ostras': for (const a of [-4, 0, 4]){ E(a, -2, 2.6, 1.7, '#8a8a86'); if (!cru){ E(a, -2.3, 1.6, 1, '#e8e4d8'); C(a + .4, -2.4, .5, '#c8c0a8'); } } break;
      case 'bacalao': E(0, -2, 7, 3, '#4a3a2a'); E(0, -3, 5, 1.8, '#f2ead8'); break;
      case 'cordeiro': E(0, -2, 7, 3, '#4a3a2a'); E(0, -3, 5, 2, '#a8602a'); C(-3, -4, .8, '#e8c070'); break;
    }
  }
  function bandexa(x, y, s = 1){ g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(x - 9 * s, y - 1 * s, 18 * s, 3 * s, 1 * s); g.fill(); g.strokeStyle = '#4a6ab8'; g.lineWidth = .5; g.stroke(); g.fillStyle = '#6a8ad8'; for (let k = -8; k < 8; k += 2) g.fillRect(x + k * s, y - .4 * s, s, s); }
  function obxecto(it, x, y){
    if (!it) return;
    if (it.bote && S.t - it.bote < .25) y -= Math.sin((S.t - it.bote) / .25 * Math.PI) * 2.4;   /* botiño ao pousar */
    if (it.tipo === 'prato'){
      if (it.queimado){ g.fillStyle = '#d8d8d4'; g.beginPath(); g.ellipse(x, y + 1, 8, 2, 0, 0, 7); g.fill(); iconPrato(it.id, x, y, 1, 'queimado'); return; }
      if (it.emplatado){ bandexa(x, y + 1); iconPrato(it.id, x, y, 1); if (it.limon) for (const a of [-5, 4]){ g.fillStyle = '#ffe24a'; g.beginPath(); g.arc(x + a, y - 4.4, 1.5, 0, 7); g.fill(); g.fillStyle = '#c8b020'; g.fillRect(x + a - .3, y - 5.6, .6, 2.4); } }
      else { g.fillStyle = PRATOS[it.id].src === 'neveira' && it.feitos === 0 ? '#e8eef4' : '#ffffff'; g.beginPath(); g.ellipse(x, y + 1, 8, 2.2, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = .4; g.stroke(); iconPrato(it.id, x, y, 1, it.feitos < PRATOS[it.id].p.length ? 'cru' : 'feito'); } }
    else if (it.tipo === 'principal'){ g.fillStyle = '#b8b8bc'; g.beginPath(); g.roundRect(x - 10, y - 4, 20, 6, 2); g.fill(); g.fillStyle = '#d8d8dc'; g.fillRect(x - 12, y - 3, 3, 2); g.fillRect(x + 9, y - 3, 3, 2); iconPrato(PRINC[it.i].id, x, y, .95);
      g.fillStyle = 'rgba(255,255,255,.45)'; for (let k = 0; k < 2; k++){ g.beginPath(); g.arc(x - 3 + k * 6, y - 8 - (S.t * 8 + k * 4) % 6, 1.4, 0, 7); g.fill(); } }
    else if (it.tipo === 'xeo'){ g.fillStyle = 'rgba(230,244,255,.95)'; g.beginPath(); g.roundRect(x - 7, y - 9, 14, 11, 3); g.fill(); g.strokeStyle = '#5a8ab8'; g.lineWidth = .6; g.stroke(); for (const [a, b] of [[-3, -5], [1, -6], [-1, -2], [3, -3]]){ g.fillStyle = '#ffffff'; g.fillRect(x + a, y + b, 2.4, 2.4); } }
    else if (it.tipo === 'mesa') mesaItem(it.id, x, y);
    else if (it.tipo === 'beb') bebItem(it.id, x, y);
  }
  function bebItem(id, x, y){
    if (id === 'vino') for (const a of [-3, 3]){ g.fillStyle = '#2a5a3a'; g.fillRect(x + a - 1.6, y - 10, 3.2, 10); g.fillRect(x + a - .7, y - 14, 1.4, 4); g.fillStyle = '#f2ead0'; g.fillRect(x + a - 1.6, y - 6, 3.2, 3); }
    else if (id === 'auga'){ g.fillStyle = 'rgba(180,220,255,.85)'; g.fillRect(x - 5, y - 11, 3.4, 11); g.fillRect(x - 4.2, y - 13, 1.8, 2); g.fillStyle = '#c8302a'; g.fillRect(x + 1, y - 7, 3, 7); g.fillStyle = '#e8a020'; g.fillRect(x + 4.6, y - 7, 3, 7); }
    else if (id === 'copas') for (const a of [-4, 0, 4]){ g.strokeStyle = 'rgba(140,160,180,.95)'; g.lineWidth = .6; g.beginPath(); g.moveTo(x + a - 1.4, y - 7); g.quadraticCurveTo(x + a, y - 3, x + a + 1.4, y - 7); g.moveTo(x + a, y - 4); g.lineTo(x + a, y); g.moveTo(x + a - 1.2, y); g.lineTo(x + a + 1.2, y); g.stroke(); }
  }
  function mesaItem(id, x, y){
    if (id === 'mantel'){ g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(x - 8, y - 6, 16, 7, 1.5); g.fill(); g.strokeStyle = '#d8d4c8'; g.lineWidth = .5; g.stroke(); g.fillStyle = '#e8e4d8'; g.fillRect(x - 8, y - 3, 16, .6); }
    else if (id === 'pratos'){ for (let k = 0; k < 5; k++){ g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y - k * 1.4, 7, 1.6, 0, 0, 7); g.fill(); g.strokeStyle = '#c8c4b8'; g.lineWidth = .4; g.stroke(); } }
    else if (id === 'centro'){ g.fillStyle = '#3a7a3a'; g.beginPath(); g.ellipse(x, y - 2, 9, 3, 0, 0, 7); g.fill(); for (const a of [-7, -3, 3, 7]){ g.fillStyle = '#2a6a3a'; g.beginPath(); g.ellipse(x + a, y - 3, 2.4, 1, a / 4, 0, 7); g.fill(); } for (const a of [-4, 0, 4]){ g.fillStyle = '#8a5a2a'; g.beginPath(); g.ellipse(x + a, y - 4, 1.7, 2.3, 0, 0, 7); g.fill(); g.fillStyle = '#6a3a1a'; g.fillRect(x + a - 1, y - 4.6, 2, .5); g.fillRect(x + a - 1, y - 3.2, 2, .5); } g.fillStyle = '#c8302a'; g.beginPath(); g.arc(x + 2, y - 1.6, 1, 0, 7); g.arc(x - 2, y - 1.2, 1, 0, 7); g.fill(); }
    else if (id === 'candelabros'){ for (const a of [-5, 5]){ g.fillStyle = '#d8c070'; g.fillRect(x + a - .6, y - 9, 1.2, 9); g.fillRect(x + a - 2.4, y - 1, 4.8, 1.2); g.fillStyle = '#fffaf0'; g.fillRect(x + a - .9, y - 14, 1.8, 5); } }
  }

  /* ---------- personaxes ---------- */
  function pinta(id, x, yp, o = {}){
    const k = NPR.kh(id), alto = ALTO * k * (o.esc || 1);
    let sp;
    if (o.perfil) sp = NPR.perfil(id, {k: o.paso || 0, expr: o.expr, chave: 'f11'});
    else sp = (o.nadal ? NPR.nadal : NPR.sprite)(id, 0, o.expr, o.fr || 0, o.pose);
    if (o.sombra !== false){ g.fillStyle = 'rgba(40,20,10,.25)'; g.beginPath(); g.ellipse(x, yp, alto * .16, 2.4, 0, 0, 7); g.fill(); }
    g.imageSmoothingEnabled = false; NPR.pon(g, sp, x, yp, alto, o.flip); g.imageSmoothingEnabled = true;
  }

  /* ---------- debuxar ---------- */
  let camX = POS.repouso - 120;
  const TOP = 34, BAIXO = 26;
  function debuxar(tt){
    const esc = Math.min((H - TOP - BAIXO) / WH, W / 165), vw = W / esc, oy = H - BAIXO - WH * esc;
    const G = guia();
    camX = clamp(lerp(camX, S.x - vw / 2, .12), 0, WW - vw);
    g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); g.imageSmoothingEnabled = true;
    g.fillStyle = '#e6dfd0'; g.fillRect(0, 0, W, H);
    g.save(); g.translate(0, oy); g.scale(esc, esc); g.translate(-camX, 0);
    g.drawImage(bg, camX * BS, 0, vw * BS + BS, WH * BS, camX, 0, vw + 1, WH);
    const ab = k => { const a = S.abre[k]; if (!a) return 0; const e = S.t - a.t0; return clamp(e / .15, 0, 1) * clamp((a.d - e) / .2, 0, 1); };
    /* portas que se abren: armario, neveira, vitrina e porta da rúa */
    { const a = ab('despensa'); if (a){ g.fillStyle = '#3a2a1a'; g.fillRect(40, 72, 31, FY - 76); g.fillStyle = '#c8b888'; for (let y = 84; y < FY - 8; y += 22) g.fillRect(42, y, 27, 1.6); for (const [x, y, c] of [[46, 82, '#e8c070'], [56, 80, '#c84a3a'], [48, 104, '#e8d8a8'], [60, 102, '#f2a030']]){ g.fillStyle = c; g.fillRect(x, y, 6, 3.4); }
      g.fillStyle = '#8aaa9c'; g.fillRect(71, 72, 31 * (1 - a) + 4 * a, FY - 76); g.strokeStyle = '#5a7a6c'; g.lineWidth = .6; g.strokeRect(71, 72, 31 * (1 - a) + 4 * a, FY - 76); } }
    { const a = ab('neveira'); if (a){ g.fillStyle = '#eef6fa'; g.fillRect(80, 102, 38, FY - 104); g.fillStyle = 'rgba(255,255,230,.7)'; g.fillRect(80, 102, 38, 3); for (let y = 118; y < FY - 6; y += 16){ g.fillStyle = 'rgba(160,200,220,.7)'; g.fillRect(81, y, 36, 1); }
      for (const [x, y, c] of [[84, 114, '#ff8a6a'], [96, 112, '#e8e0d0'], [106, 115, '#9ac86a'], [86, 130, '#d8907a'], [100, 129, '#8a8a86']]){ g.fillStyle = c; g.beginPath(); g.ellipse(x + 3, y + 2, 3.4, 2, 0, 0, 7); g.fill(); }
      g.fillStyle = '#f4f4f0'; g.fillRect(120, 101, 38 * (1 - a) + 5 * a, FY - 102); g.strokeStyle = '#9a9a96'; g.strokeRect(120, 101, 38 * (1 - a) + 5 * a, FY - 102); g.fillStyle = 'rgba(255,255,230,.25)'; g.beginPath(); g.moveTo(118, 104); g.lineTo(150, FY); g.lineTo(118, FY); g.fill(); } }
    { const a = ab('vitrina'); if (a){ g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(708, 118, 54, 54); g.fillStyle = '#ffffff'; g.fillRect(712, 128, 46, 3); g.fillRect(712, 150, 46, 3); g.fillStyle = '#f2eee4'; g.fillRect(762, 118, 20 * (1 - a) + 3 * a, 54); g.strokeStyle = '#c8c4b8'; g.strokeRect(762, 118, 20 * (1 - a) + 3 * a, 54); } }
    { const a = ab('entrada'); if (a){ g.fillStyle = '#2a2420'; g.fillRect(640, 44, 46, FY - 44); g.fillStyle = 'rgba(255,220,150,.25)'; g.fillRect(642, 46, 42, FY - 46); const w = 46 * (1 - a) + 5 * a; g.fillStyle = '#6a3e22'; g.fillRect(640, 44, w, FY - 44); g.strokeStyle = '#3a2010'; g.strokeRect(640, 44, w, FY - 44); } }
    /* ambiente de Nadal animado: luces que pestanexan na grilanda do salón e noutra nova na cociña, e a noite que escintila pola fiestra */
    { const x0 = Math.max(0, camX - 10), x1 = Math.min(WW, camX + vw + 10), on = (i, k = 0) => ((tt * 2.4 | 0) + i + k) % 3, cores = ['#ff4a3a', '#ffd34d', '#5fd8ff', '#ff7ad0', '#7ae08a'];
      if (x0 < 552){ g.strokeStyle = '#2a6a3a'; g.lineWidth = 1.6; g.beginPath(); for (let x = Math.max(80, x0); x <= Math.min(548, x1); x += 3) g.lineTo(x, 11 + Math.sin((x - 80) / 30 * Math.PI) ** 2 * 6); g.stroke(); }
      for (let x = Math.ceil(x0 / 15) * 15, i = x / 15 | 0; x < x1; x += 15, i++){ if (x < 86 || (x > 548 && x < 702) || x > 1108) continue; const y = x < 552 ? 12 + Math.sin((x - 80) / 30 * Math.PI) ** 2 * 6 : 14 + Math.sin((x - 700) / 26 * Math.PI) ** 2 * 7, o = on(i);
        g.fillStyle = o ? cores[i % 5] : '#7a7a80'; g.beginPath(); g.ellipse(x, y + 2.4, 1.3, 1.8, 0, 0, 7); g.fill(); if (o){ g.fillStyle = 'rgba(255,240,190,.3)'; g.beginPath(); g.arc(x, y + 2.4, 4, 0, 7); g.fill(); } }
      if (x0 < 222 && x1 > 140){ for (let i = 0; i < 7; i++){ const a = Math.max(0, Math.sin(tt * 1.7 + i * 2.1)); if (a > .5){ g.fillStyle = `rgba(255,248,210,${a})`; g.fillRect(146 + (i * 29) % 70, 69 + (i * 13) % 8, .9, .9); } }
        for (let i = 0; i < 6; i++){ const on2 = ((tt * 2 | 0) + i) % 3; g.fillStyle = on2 ? cores[i % 5] : '#3a3a50'; g.fillRect(147 + i * 12, 96 - (i % 2) * 2, 1.4, 1.4); } }
      /* o forno aceso brilla por dentro */
      const pf = S.postos.forno; if (pf && !pf.it.voo && x0 < 380 && x1 > 326){ const a = .25 + .12 * Math.sin(tt * 5); g.fillStyle = `rgba(255,140,40,${a})`; g.fillRect(333, 80, 38, 32); g.fillStyle = `rgba(255,190,90,${a * .4})`; g.beginPath(); g.ellipse(352, FY + 2, 26, 4, 0, 0, 7); g.fill(); } }
    /* rótulos dos mobles e o destino da guía */
    for (const k of Object.keys(ROTULO)){ const x = POS[k], y = {mesa: 96, porteiro: 74, vitrina: 46, despensa: 14, neveira: 52, forno: 38, repouso: 106, emplatar: 104, taboa: 96, pota: 93, tixola: 93}[k];
      if (x < camX - 40 || x > camX + vw + 40) continue; const es = G.k === k || (G.k === 'isidro' && false); rotulo(ROTULO[k], x, y, es, k === perto()); }
    if (S.isidro) rotulo(F9 ? 'ISIDRO · LIMÓN' : 'ISIDRO', POS.porta, 34, G.k === 'isidro', perto() === 'isidro');
    if (G.k){ const tx = G.k === 'isidro' ? POS.porta : POS[G.k], bob = Math.sin(tt * 6) * 2.4;
      g.fillStyle = G.urxe ? '#ff5a3a' : '#ffd23a'; g.strokeStyle = '#3a1a08'; g.lineWidth = .8; g.beginPath(); g.moveTo(tx - 5, FY + 12 + bob); g.lineTo(tx + 5, FY + 12 + bob); g.lineTo(tx, FY + 5 + bob); g.closePath(); g.fill(); g.stroke(); }
    /* estados dos postos: pota, tixola, forno e táboa */
    const lume = (x, on, quei) => { if (!on) return; for (let k = -3; k <= 3; k++){ g.fillStyle = quei ? 'rgba(255,90,40,.95)' : 'rgba(80,140,255,.85)'; g.beginPath(); g.ellipse(x + k * 2.6, 115.2, .9, .8 + Math.abs(Math.sin(tt * 14 + k)) * 1.2, 0, 0, 7); g.fill(); } };
    { const k = 'pota', ps = S.postos[k], x = POS[k], vis = ps && !ps.it.voo; lume(x, vis, vis && ps.t > COC[k].queima * N.coc - 4);
      g.fillStyle = '#5a5c64'; g.fillRect(x - 15, 103, 3, 2); g.fillRect(x + 12, 103, 3, 2); g.fillStyle = '#a8aab2'; g.beginPath(); g.roundRect(x - 12, 100, 24, 15, 2); g.fill(); g.fillStyle = '#8a8c94'; g.fillRect(x - 12, 112, 24, 3); g.fillStyle = '#c8cad2'; g.fillRect(x - 10, 102, 3, 9);
      if (vis){ g.fillStyle = '#c8dce8'; g.fillRect(x - 11, 100, 22, 2); iconPrato(ps.it.id, x, 101, .8, ps.t > COC.pota.ok * N.coc ? 'feito' : 'cru'); if (ps.t > 1) for (let b = 0; b < 3; b++){ g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - 6 + b * 6, 99 - ((tt * 3 + b * .4) % 1) * 3, .8, 0, 7); g.fill(); } } }
    { const k = 'tixola', ps = S.postos[k], x = POS[k], vis = ps && !ps.it.voo; lume(x, vis, vis && ps.t > COC[k].queima * N.coc - 4);
      g.fillStyle = '#2a2a30'; g.beginPath(); g.ellipse(x, 114, 12, 2.6, 0, 0, 7); g.fill(); g.fillStyle = '#3a3a42'; g.beginPath(); g.ellipse(x, 113.2, 10.4, 1.8, 0, 0, 7); g.fill(); g.fillStyle = '#1a1a1e'; g.fillRect(x + 11, 113, 13, 1.8);
      if (vis){ iconPrato(ps.it.id, x, 114, .8, ps.t > COC.tixola.ok * N.coc ? 'feito' : 'cru'); if (ps.t > .6 && Math.random() < .5) S.faiscas.push({x: x + rnd(14) - 7, y: 111, vx: (Math.random() - .5) * 20, vy: -24, t: .25, c: '#fff4c0'}); } }
    { const ps = S.postos.forno, vis = ps && !ps.it.voo, lit = vis || PRINC.some(q => !q.fora); const a = ab('forno');
      g.fillStyle = lit ? 'rgba(255,140,40,.35)' : 'rgba(0,0,0,0)'; g.fillRect(334, 82, 36, 30);
      PRINC.forEach((q, i) => { if (q.fora) return; iconPrato(q.id, 344 + i * 16, 108, .75, S.t > q.queima - 15 ? 'feito' : S.t >= q.ok ? 'feito' : 'cru'); });
      if (vis) iconPrato(ps.it.id, 352, 100, .75, ps.t > COC.forno.ok * N.coc ? 'feito' : 'cru');
      if (a){ g.fillStyle = '#2a2a2e'; g.fillRect(330, 112, 44, 4 + a * 18); g.fillStyle = 'rgba(40,40,46,.6)'; g.fillRect(332, 114, 40, 2 + a * 14); }
      else { g.fillStyle = 'rgba(30,20,14,.45)'; g.fillRect(334, 82, 36, 30); g.strokeStyle = '#555'; g.lineWidth = .6; g.strokeRect(334, 82, 36, 30); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(336, 84, 10, 2); } }
    { const ps = S.postos.taboa, vis = ps && !ps.it.voo; g.fillStyle = '#c8945a'; g.beginPath(); g.roundRect(POS.taboa - 15, 115.6, 30, 3.4, 1.4); g.fill(); g.fillStyle = '#a87440'; g.fillRect(POS.taboa - 15, 118, 30, 1);
      if (vis) iconPrato(ps.it.id, POS.taboa - 2, 116, .9, ps.t >= 1 ? 'feito' : 'cru'); g.fillStyle = '#c8ccd0'; g.fillRect(POS.taboa + 8, 113.8, 9, 1.4); g.fillStyle = '#3a2a1a'; g.fillRect(POS.taboa + 15, 113.6, 4, 1.8); }
    /* barras de cociñado (sempre enriba, ben visibles) */
    for (const k of ['taboa', 'pota', 'tixola', 'forno']){ const ps = S.postos[k]; if (!ps || ps.it.voo) continue; const y = k === 'forno' ? 64 : 80;
      if (k === 'taboa'){ if (ps.t < 1) barra(POS[k], y, ps.t, 0, false); else tick(POS[k], y); }
      else barra(POS[k], y, ps.t / (COC[k].ok * N.coc), ps.t / (COC[k].queima * N.coc), true); }
    /* que hai en cada posto, nun globiño enriba (Áurea tápao ao traballar) */
    for (const k of ['taboa', 'pota', 'tixola', 'forno']){ const ps = S.postos[k]; if (!ps || ps.it.voo) continue; const y = k === 'forno' ? 64 : 80, bx = POS[k] - 22;
      g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(bx, y + 2.5, 7, 0, 7); g.fill(); g.strokeStyle = 'rgba(60,40,20,.5)'; g.lineWidth = .5; g.stroke();
      iconPrato(ps.it.id, bx, y + 4.5, .7, k === 'taboa' ? (ps.t >= 1 ? 'feito' : 'cru') : ps.t > COC[k].ok * N.coc ? 'feito' : 'cru'); }
    PRINC.forEach((q, i) => { if (q.fora) return; const k = clamp(S.t / q.ok, 0, 1), qk = S.t >= q.ok ? (S.t - q.ok) / (q.queima - q.ok) : 0; barra(POS.forno - 12 + i * 24, 56, k, qk, true, q.id === 'bacalao' ? 'B' : 'C'); });
    /* o lixo: tapa que se abre cando cae algo queimado */
    if (S.lixoT && S.t - S.lixoT < .6){ g.fillStyle = '#8a8c90'; g.save(); g.translate(380, 153); g.rotate(-.8); g.fillRect(0, -2.4, 15, 2.4); g.restore(); }
    /* encimeira de emplatar: o que se deixou */
    S.parque.forEach((it, i) => { if (!it.voo) obxecto(it, slotP(i), 118); });
    /* xente detrás das mesas: Guillermo na cociña, a familia no salón */
    const xs = S.xente.filter(q => q.t >= q.d).sort((a, b) => a.fila - b.fila || a.x - b.x);
    const pintaX = q => { const enMov = q.anda > 0, esc2 = escQ(q), a = ALTO * NPR.kh(q.id);
      const yy = q.sentado ? 147 + a * .24 : baseY(q);
      const nadal = q.id === 'leo' || q.id === 'atenea';
      if (enMov && !nadal) pinta(q.id, q.x, yy, {perfil: true, paso: Math.floor(q.anda) % 4, flip: q.dir < 0, esc: esc2});
      else { const ord = q.ordena > 0; pinta(q.id, q.x + (ord ? Math.sin(tt * 5) * 3 : 0) + (enMov ? Math.sin(q.anda * 3) * .6 : 0), yy - (enMov ? Math.abs(Math.sin(q.anda * 2)) * 1.6 : 0), {expr: S.globos.some(b => b.quen === q.id) ? 'risa' : null, fr: Math.floor(tt * 2 + q.x) % 4, nadal, esc: esc2,
        pose: (q.id === 'guillermo' && S.postos.guillermo) || ord ? 'brazoArriba' : q.acende ? 'saudo' : null, sombra: !q.sentado}); }
      if (q.leva){ const [hx, hy] = mansDe(q); obxecto(q.leva, hx, hy - (enMov ? Math.abs(Math.sin(q.anda * 2)) * 1.2 : 0)); }
      if (q.acende){ g.fillStyle = '#ffb020'; g.beginPath(); g.arc(q.x + 8, FY - a * .5, 1.4, 0, 7); g.fill(); } };
    for (const q of xs) if (q.x < 700) pintaX(q);
    /* a mesa da cociña (diante de Guillermo) */
    { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(392, 128); g.lineTo(472, 128); g.lineTo(475, 148); g.lineTo(389, 148); g.fill(); g.strokeStyle = '#e8e4d8'; g.lineWidth = .5; g.stroke();
      for (let x = 396; x < 470; x += 8){ g.fillStyle = '#e88aa0'; g.beginPath(); g.arc(x, 144, 1, 0, 7); g.fill(); g.fillStyle = '#7ab06a'; g.fillRect(x + 1.4, 143.4, 1.6, .8); }
      g.fillStyle = '#a8845a'; g.fillRect(395, 148, 3, 28); g.fillRect(466, 148, 3, 28);
      for (const cx of [384, 482]){ g.strokeStyle = '#8a6a44'; g.lineWidth = 1.3; g.beginPath(); g.arc(cx, 121, 8, Math.PI, 0); g.stroke(); for (let kk = -2; kk <= 2; kk++){ g.beginPath(); g.moveTo(cx + kk * 3.2, 121 - Math.sqrt(64 - (kk * 3.2) ** 2) * .9); g.lineTo(cx + kk * 3.2, 146); g.stroke(); } g.fillStyle = '#9a7a50'; g.fillRect(cx - 9, 145, 18, 3); g.fillStyle = '#8a6a44'; g.fillRect(cx - 8, 148, 2, 28); g.fillRect(cx + 6, 148, 2, 28); }
      PRINC.forEach((q, i) => { if (!q.repousa) return; const x = POS.repouso - 14 + i * 26; g.fillStyle = '#c8c8cc'; g.beginPath(); g.roundRect(x - 10, 122, 20, 6, 2); g.fill(); g.fillStyle = lerpC(i); g.beginPath(); g.ellipse(x, 122, 9, 5, 0, Math.PI, 0); g.fill(); g.fillStyle = '#8a8a90'; g.fillRect(x - 1, 116, 2, 2); });
      const pg = S.postos.guillermo; if (pg && !pg.it.voo){ const k = Math.min(1, pg.t / (8 * N.coc)); iconPrato('ostras', POS.repouso + 14, 127, 1, k >= 1 ? 'feito' : 'cru'); if (k < 1){ barra(POS.repouso + 14, 104, k, 0, false); if (Math.random() < .2) S.faiscas.push({x: POS.repouso + 14, y: 124, vx: (Math.random() - .5) * 30, vy: -30, t: .3, c: '#c8c0a8'}); } else tick(POS.repouso + 14, 104); }
      if (S.xeo === 'guillermo') obxecto({tipo: 'xeo'}, POS.repouso + 32, 127); }
    /* a mesa de Nadal do salón */
    const mx = POS.mesa, mw = 150;
    for (let k = 0; k < 4; k++){ const cx = mx - 57 + k * 38; g.fillStyle = '#f2ead6'; g.beginPath(); g.roundRect(cx - 7, 108, 14, 22, 3); g.fill(); g.strokeStyle = '#c8b898'; g.lineWidth = .6; g.stroke(); }
    /* sofá gris en L con coxíns de follas: respaldo, quen está sentado e, por diante, o asento */
    { const sx = 932, sw = 108; g.fillStyle = '#a8a8a8'; g.beginPath(); g.roundRect(sx - 4, 124, sw + 8, 24, 5); g.fill(); g.fillStyle = '#b8b8b8'; g.fillRect(sx - 4, 124, sw + 8, 3);
      for (const [x, c] of [[sx + 4, 'f'], [sx + 24, 'v'], [sx + 46, 'f'], [sx + 68, 'f'], [sx + 88, 'v']]){ g.fillStyle = c === 'v' ? '#6a9a5a' : '#f4f4f0'; g.beginPath(); g.roundRect(x, 130, 15, 14, 3); g.fill(); if (c === 'f'){ g.fillStyle = '#2a6a4a'; for (const [a, b] of [[4, 4], [10, 7], [6, 10]]){ g.beginPath(); g.ellipse(x + a, 130 + b, 2.4, 1.2, a, 0, 7); g.fill(); } } } }
    for (const q of xs) if (q.sentado === true) pintaX(q);
    { const sx = 932, sw = 108; g.fillStyle = '#c4c4c4'; g.beginPath(); g.roundRect(sx - 6, 148, sw + 12, 14, 4); g.fill(); g.fillStyle = '#d0d0d0'; g.fillRect(sx - 4, 148, sw + 8, 2); g.fillStyle = '#a0a0a0'; g.fillRect(sx - 6, 160, sw + 12, 5);
      g.fillStyle = '#b4b4b4'; g.beginPath(); g.roundRect(sx - 10, 136, 8, 28, 3); g.fill(); g.beginPath(); g.roundRect(sx + sw + 2, 136, 8, 28, 3); g.fill();
      g.fillStyle = '#3a2a24'; g.fillRect(sx, 165, 3, 11); g.fillRect(sx + sw - 3, 165, 3, 11); }
    for (const q of xs) if (q.x >= 700 && !q.sentado) pintaX(q);
    /* a cadeira da cabeceira (Aurita) */
    { const cx = CABE; g.fillStyle = '#e8dcc0'; g.beginPath(); g.roundRect(cx - 12, 110, 6, 40, 2); g.fill(); g.strokeStyle = '#c8b898'; g.lineWidth = .5; g.stroke();
      for (const q of xs) if (q.sentado === 'cadeira') pintaX(q);
      g.fillStyle = '#f2ead6'; g.beginPath(); g.roundRect(cx - 12, 146, 22, 5, 2); g.fill(); g.stroke(); g.fillStyle = '#c8b898'; g.fillRect(cx - 10, 151, 2, 25); g.fillRect(cx + 6, 151, 2, 25); }
    g.fillStyle = '#f4f0e8'; g.fillRect(mx - mw / 2, 128, mw, 4);
    if (S.mesa >= 1){ g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(mx - mw / 2 - 3, 127); g.lineTo(mx + mw / 2 + 3, 127); g.lineTo(mx + mw / 2 + 6, 150); g.lineTo(mx - mw / 2 - 6, 150); g.fill(); g.strokeStyle = '#e4e0d4'; g.lineWidth = .5; g.stroke(); for (let x = mx - mw / 2; x < mx + mw / 2; x += 10){ g.fillStyle = 'rgba(0,0,0,.04)'; g.fillRect(x, 131, 5, 19); } }
    else { g.fillStyle = '#e8e2d0'; g.fillRect(mx - mw / 2, 131, mw, 3); }
    g.fillStyle = '#e8e2d0'; g.fillRect(mx - mw / 2 + 6, S.mesa >= 1 ? 150 : 134, 4, S.mesa >= 1 ? 26 : 42); g.fillRect(mx + mw / 2 - 10, S.mesa >= 1 ? 150 : 134, 4, S.mesa >= 1 ? 26 : 42);
    if (S.mesa >= 2) for (let k = 0; k < 6; k++){ g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(mx - 62 + k * 25, 127.6, 6, 1.4, 0, 0, 7); g.fill(); g.strokeStyle = '#c8c4b8'; g.lineWidth = .4; g.stroke(); }
    if (S.mesa >= 3) mesaItem('centro', mx, 127);
    if (S.mesa >= 4){ mesaItem('candelabros', mx - 28, 127); mesaItem('candelabros', mx + 28, 127);
      for (const a of [-33, -23, 23, 33]){ const on = S.velas >= 1 || (S.velas > 0 && Math.abs(a) > 28 - S.velas * 10); if (!on) continue; const fl = 1 + Math.sin(tt * 14 + a) * .2; g.fillStyle = 'rgba(255,200,80,.3)'; g.beginPath(); g.arc(mx + a, 111, 6, 0, 7); g.fill(); g.fillStyle = '#ffb020'; g.beginPath(); g.ellipse(mx + a, 111.5, 1.1, 2 * fl, 0, 0, 7); g.fill(); g.fillStyle = '#fff4c0'; g.beginPath(); g.ellipse(mx + a, 112, .5, 1, 0, 0, 7); g.fill(); }
      if (S.velas > 0 && S.velas < 1){ g.fillStyle = '#ffb020'; g.beginPath(); g.arc(man()[0] + 6, man()[1] - 6, 1.4, 0, 7); g.fill(); } }
    S.enMesa.forEach((o, i) => { if (o.voo) return; const [x, y] = mesaSlot(i); obxecto({tipo: 'prato', id: o.id, emplatado: true, limon: o.limon, bote: o.bote}, x, y); });
    if (S.bebida >= 1) bebItem('vino', mx - 44, 126); if (S.bebida >= 2) bebItem('auga', mx + 40, 126);
    if (S.bebida >= 3) for (let k = 0; k < 6; k++){ const x = mx - 56 + k * 25; g.strokeStyle = 'rgba(140,160,180,.9)'; g.lineWidth = .5; g.beginPath(); g.moveTo(x - 1.3, 119); g.quadraticCurveTo(x, 123, x + 1.3, 119); g.moveTo(x, 122); g.lineTo(x, 126); g.stroke(); }
    if (S.xeo === 'feito'){ const x = mx + 62; g.fillStyle = '#c8ccd0'; g.beginPath(); g.roundRect(x - 5, 112, 10, 12, 2); g.fill(); g.fillStyle = '#e8f4ff'; g.fillRect(x - 4, 112, 8, 3); g.fillStyle = '#2a5a3a'; g.fillRect(x - 1.4, 102, 3, 11); g.fillStyle = '#e8c060'; g.fillRect(x - 1.4, 100, 3, 2); }
    /* árbore de Nadal (1,9 m) con bolas douradas e prateadas, luces e estrela */
    { const ax = 1078, ay = FY; g.fillStyle = '#c8302a'; g.fillRect(ax - 7, ay - 11, 14, 11); g.fillStyle = '#a82020'; g.fillRect(ax - 7, ay - 11, 14, 2); g.fillStyle = '#5a3a20'; g.fillRect(ax - 1.5, ay - 15, 3, 5);
      for (let k = 0; k < 5; k++){ const w = 28 - k * 5.4, y = ay - 15 - k * 18; g.fillStyle = k % 2 ? '#1e6a2e' : '#2a7a3a'; g.beginPath(); g.moveTo(ax - w, y); g.lineTo(ax, y - 25); g.lineTo(ax + w, y); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.moveTo(ax, y - 25); g.lineTo(ax + w, y); g.lineTo(ax + w * .3, y); g.fill(); }
      for (let k = 0; k < 16; k++){ const by = ay - 22 - k * 6, bx = ax + Math.sin(k * 2.3) * (22 - k * 1.3); g.fillStyle = k % 3 ? '#e8c050' : '#c8ccd4'; g.beginPath(); g.arc(bx, by, 2.2, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(bx - 1, by - 1.2, .8, .8);
        g.fillStyle = `rgba(255,240,170,${.4 + .6 * Math.max(0, Math.sin(tt * 3 + k * 1.7))})`; g.beginPath(); g.arc(ax + Math.cos(k * 1.7) * (20 - k * 1.1), by - 3, 1, 0, 7); g.fill(); }
      g.fillStyle = '#ffe27a'; g.beginPath(); for (let k = 0; k < 10; k++){ const r = k % 2 ? 2.2 : 5.4, a = k * Math.PI / 5 - Math.PI / 2; g.lineTo(ax + Math.cos(a) * r, ay - 106 + Math.sin(a) * r); } g.fill();
      g.fillStyle = `rgba(255,230,140,${.15 + .1 * Math.sin(tt * 2)})`; g.beginPath(); g.arc(ax, ay - 106, 12, 0, 7); g.fill(); }
    /* porteiro: luz que pisca cando chaman */
    if (S.porta && Math.floor(tt * 4) % 2){ g.fillStyle = 'rgba(255,90,60,.5)'; g.beginPath(); g.arc(605, 92, 10, 0, 7); g.fill(); g.fillStyle = '#ff5a3a'; g.fillRect(600, 86, 10, 3); }
    /* Isidro cos limóns na porta da cociña */
    if (S.isidro && F9){ g.fillStyle = '#ffe24a'; for (const a of [-3, 2]){ g.beginPath(); g.ellipse(POS.porta + 8 + a, FY - 46, 2.2, 1.6, 0, 0, 7); g.fill(); } }
    /* Áurea */
    const a = ALTO * NPR.kh('aurea');
    const sp = S.vx ? {perfil: true, paso: Math.floor(S.anda) % 4, flip: S.dir < 0} : {expr: S.traballa > 0 ? 'nervioso' : null, fr: Math.floor(tt * 3) % 4};
    pinta('aurea', S.x, FY + 2, sp);
    if (S.traballa > 0 && perto() === 'taboa'){ g.strokeStyle = '#d8dce0'; g.lineWidth = 1.4; const k2 = Math.abs(Math.sin(tt * 26)); g.beginPath(); g.moveTo(SITIO.taboa[0] + 4, 108 + k2 * 6); g.lineTo(SITIO.taboa[0] + 12, 106 + k2 * 6); g.stroke(); }
    if (S.man && !S.man.voo){ const [hx, hy] = man(); obxecto(S.man, hx, hy + (S.vx ? Math.abs(Math.sin(S.anda * Math.PI / 2)) * -1 : 0)); }
    /* obxectos voando */
    for (const v of S.voos){ const k = v.t / v.d, de = v.de === 'man' ? man() : v.de, ate = v.a === 'man' ? man() : v.a; const x = lerp(de[0], ate[0], k), y = lerp(de[1], ate[1], k) - Math.sin(k * Math.PI) * v.alto;
      g.fillStyle = 'rgba(40,20,10,.15)'; g.beginPath(); g.ellipse(x, Math.max(y + 6, lerp(de[1], ate[1], k) + 4), 5, 1.2, 0, 0, 7); g.fill();
      if (v.it.tipo === 'prato' && v.it.id && S.enMesa.includes(v.it)) obxecto({tipo: 'prato', id: v.it.id, emplatado: true, limon: v.it.limon}, x, y); else { const keep = v.it.voo; v.it.voo = false; obxecto(v.it, x, y); v.it.voo = keep; } }
    /* fume, vapor e faíscas */
    for (const f of S.fum){ g.fillStyle = f.n ? `rgba(70,64,60,${Math.min(.6, f.t * .4)})` : `rgba(255,255,255,${Math.min(.5, f.t * .4)})`; g.beginPath(); g.arc(f.x, f.y, 3 + (1.6 - f.t) * 3, 0, 7); g.fill(); }
    for (const f of S.faiscas){ g.fillStyle = f.c || '#fff27a'; g.fillRect(f.x - .6, f.y - .6, 1.2, 1.2); }
    for (const q of S.pop){ g.globalAlpha = Math.min(1, q.t * 2); g.font = '900 9px "Baloo 2", system-ui'; g.textAlign = 'center'; g.lineWidth = 2.4; g.strokeStyle = '#2a1408'; g.strokeText(q.txt, q.x, q.y); g.fillStyle = q.c; g.fillText(q.txt, q.x, q.y); g.globalAlpha = 1; }
    /* globos de diálogo */
    const ocup = [];
    for (const b of S.globos){ const p = b.quen === 'aurea' ? {x: S.x, id: 'aurea'} : S.xente.find(q => q.id === b.quen && q.t >= q.d); if (!p) continue; globo(b.txt, p.x, (p.sentado ? 147 + ALTO * NPR.kh(p.id) * .24 : p.id === 'aurea' ? FY + 2 : baseY(p)) - ALTO * NPR.kh(p.id) * (p.id === 'aurea' ? 1 : escQ(p)) - 6, vw, ocup); }
    debuxaGlobos(ocup);
    g.restore();
    /* ===== comanda (arriba): cada entrante cos seus pasos ===== */
    g.fillStyle = '#2a1a10'; g.fillRect(0, 0, W, TOP); g.fillStyle = '#4a2e1c'; g.fillRect(0, TOP - 2, W, 2);
    const n = MENU.length, cw = Math.min(36, (W - 8) / n), x0 = (W - cw * n) / 2;
    MENU.forEach((id, i) => { const x = x0 + i * cw + cw / 2, ok = naMesa(id), lev = S.man && S.man.id === id;
      g.fillStyle = ok ? '#2e6a3a' : lev ? '#7a5a1a' : enXogo(id) ? '#4a3a2a' : '#3a2a1e'; g.beginPath(); g.roundRect(x - cw / 2 + 1, 3, cw - 2, TOP - 7, 4); g.fill();
      if (lev){ g.strokeStyle = '#ffd23a'; g.lineWidth = 1.2; g.stroke(); }
      iconPrato(id, x, 15, Math.min(1.1, cw / 24)); if (PRATOS[id].limon){ g.fillStyle = '#ffe24a'; g.beginPath(); g.arc(x + cw / 2 - 5, 7.5, 1.8, 0, 7); g.fill(); }
      /* pasos: puntiños */
      const ps = pasos(id), feito = pasoFeito(id), dw = Math.min(4, (cw - 6) / ps.length);
      ps.forEach((_, j) => { g.fillStyle = j < feito ? '#7aff8a' : j === feito && (lev || enXogo(id)) ? '#ffd23a' : 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(x - (ps.length - 1) * dw / 2 + j * dw, 25, Math.min(1.4, dw * .38), 0, 7); g.fill(); });
      if (ok){ g.strokeStyle = '#9aff9a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + cw / 2 - 9, 9); g.lineTo(x + cw / 2 - 7, 11); g.lineTo(x + cw / 2 - 3, 6); g.stroke(); } });
    /* fóra da pantalla: onde está o destino e o que pide atención */
    const sx = x => (x - camX) * esc, alerta = [];
    if (G.k){ const tx = G.k === 'isidro' ? POS.porta : POS[G.k]; alerta.push([tx, G.urxe ? '#ff5a3a' : '#ffd23a', true]); }
    if (S.porta) alerta.push([POS.porteiro, '#ff5a3a']);
    for (const [x, c, gu] of alerta){ const p = sx(x); if (p > 14 && p < W - 14) continue; const ex = p < 14 ? 14 : W - 14, yy = oy + (gu ? 60 : 90) * esc, d = p < 14 ? -1 : 1, bob = Math.sin(tt * 6) * 2;
      g.fillStyle = c; g.strokeStyle = '#2a1408'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(ex + d * (10 + bob), yy); g.lineTo(ex - d * 2 + d * bob, yy - 9); g.lineTo(ex - d * 2 + d * bob, yy + 9); g.closePath(); g.fill(); g.stroke(); }
    /* avisos (enriba da guía) */
    for (const a2 of S.avisos){ g.globalAlpha = Math.min(1, a2.t * 2.5); g.font = 'bold 10px "Atkinson Hyperlegible", system-ui'; const lines = quebra(a2.txt, W - 40), bh = lines.length * 12 + 7, tw = Math.min(W - 16, Math.max(...lines.map(l => g.measureText(l).width)) + 16);
      const y = H - BAIXO - bh - 6; g.fillStyle = a2.c === 'mal' ? 'rgba(170,32,32,.94)' : a2.c === 'ben' ? 'rgba(30,110,50,.94)' : 'rgba(30,22,16,.9)'; g.beginPath(); g.roundRect(W / 2 - tw / 2, y, tw, bh, 6); g.fill();
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, W / 2, y + 9.5 + i * 12)); g.globalAlpha = 1; }
    /* a guía: o seguinte paso */
    g.fillStyle = G.urxe ? '#7a1a14' : '#1e3a24'; g.fillRect(0, H - BAIXO, W, BAIXO); g.fillStyle = G.urxe ? '#ff6a4a' : '#ffd23a'; g.fillRect(0, H - BAIXO, W, 2);
    g.font = '900 9px "Baloo 2", system-ui'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = G.urxe ? '#ffb8a8' : '#ffd23a'; g.fillText('AGORA', 8, H - BAIXO / 2 + 1);
    g.font = 'bold 11px "Atkinson Hyperlegible", system-ui'; g.fillStyle = '#fff'; const gl = quebra(G.txt, W - 56); if (gl.length > 1){ g.font = 'bold 9.5px "Atkinson Hyperlegible", system-ui'; } const gl2 = quebra(G.txt, W - 56).slice(0, 2); gl2.forEach((l, i) => g.fillText(l, 46, H - BAIXO / 2 + 1 + (i - (gl2.length - 1) / 2) * 10.5));
    /* etiquetas dos botóns */
    const pl = plan(); if (pl.lbl !== S.lblA){ S.lblA = pl.lbl; $h('l-az').textContent = pl.lbl; bA.classList.toggle('apagado', pl.lbl === '—'); }
    const pv = perto(), lv = pv === 'taboa' && S.postos.taboa && S.postos.taboa.t < 1 ? 'CORTAR' : pv === 'mesa' && S.mesa >= MESA.length && S.velas < 1 ? 'ACENDER' : '—';
    if (lv !== S.lblV){ S.lblV = lv; $h('l-ve').textContent = lv; bV.classList.toggle('apagado', lv === '—'); bV.classList.toggle('guia', lv !== '—'); }
    bA.classList.toggle('guia', !!pl.fn && (G.k === pv || (G.k === 'isidro' && pv === 'isidro')));
  }
  const lerpC = i => i ? '#e0e0e6' : '#ececf0';
  const pasoFeito = id => { if (naMesa(id)) return pasos(id).length; const it = S.man && S.man.id === id ? S.man : S.parque.find(x => x.id === id) || (S.xente.find(q => q.leva && q.leva.id === id) || {}).leva || (Object.values(S.postos).find(p => p && p.it.id === id) || {}).it;
    if (!it) return 0; return 1 + it.feitos + (it.emplatado ? 1 : 0); };
  function quebra(txt, w){ const ps = txt.split(' '), out = []; let l = ''; for (const p of ps){ const t = l ? l + ' ' + p : p; if (g.measureText(t).width > w && l){ out.push(l); l = p; } else l = t; } if (l) out.push(l); return out; }
  function rotulo(txt, x, y, guia, cerca){
    g.font = '800 5px "Baloo 2", system-ui'; const w = g.measureText(txt).width + 6;
    g.fillStyle = guia ? '#ffd23a' : cerca ? '#fff4d0' : 'rgba(60,36,20,.78)'; g.beginPath(); g.roundRect(x - w / 2, y - 4, w, 8, 2); g.fill();
    if (guia){ g.strokeStyle = '#3a1a08'; g.lineWidth = .6; g.stroke(); }
    g.fillStyle = guia || cerca ? '#3a1a08' : '#f8ecd4'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x, y + .4); }
  function barra(x, y, k, q, coc, l){ g.fillStyle = 'rgba(20,10,4,.75)'; g.beginPath(); g.roundRect(x - 12, y, 24, 5, 2.5); g.fill();
    const lis = k >= 1, cor = q > .75 ? '#ff4a3a' : lis ? '#5ad06a' : '#ffc83a'; g.fillStyle = cor; g.beginPath(); g.roundRect(x - 11, y + 1, 22 * Math.min(1, lis && coc ? 1 - q * .0 : k), 3, 1.5); g.fill();
    if (lis && coc && q > 0){ g.fillStyle = 'rgba(255,74,58,.9)'; g.fillRect(x - 11, y + 1, 22 * Math.min(1, q), 3); }
    if (l){ g.fillStyle = '#fff'; g.font = '800 4px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l, x - 15, y + 2.6); }
    if (lis && coc) tick(x + 15, y + 2.5, q > .75); }
  function tick(x, y, mal){ g.fillStyle = mal ? '#ff4a3a' : '#5ad06a'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = .8; g.beginPath(); if (mal){ g.moveTo(x, y - 1.6); g.lineTo(x, y + .4); g.moveTo(x, y + 1.2); g.lineTo(x, y + 1.6); } else { g.moveTo(x - 1.4, y); g.lineTo(x - .3, y + 1.1); g.lineTo(x + 1.5, y - 1.2); } g.stroke(); }
  function globo(txt, x, y, vw, ocup){ g.font = 'bold 7px "Atkinson Hyperlegible", system-ui'; const ls = quebra(txt, 100), w = Math.max(...ls.map(l => g.measureText(l).width)) + 10, h = ls.length * 9 + 5; const bx = clamp(x - w / 2, camX + 2, camX + vw - w - 2), y0 = y; y = Math.max(y - h, 4);
    /* que os globos non se tapen: se chocan cun xa colocado, sobe */
    for (let n = 0; n < 8; n++){ const r = ocup.find(r => bx < r.x + r.w + 2 && bx + w + 2 > r.x && y < r.y + r.h + 3 && y + h + 3 > r.y); if (!r) break; y = r.y - h - 4; }
    ocup.push({x: bx, y, w, h, ls, ax: x, ay: y0}); }
  function debuxaGlobos(ocup){
    for (const r of ocup) if (r.ay - r.h - r.y > 2){ g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(clamp(r.ax, r.x + 4, r.x + r.w - 4), r.y + r.h); g.lineTo(r.ax, r.ay - 2); g.stroke(); }
    for (const r of ocup){ const {x: bx, y, w, h, ls} = r; g.font = 'bold 7px "Atkinson Hyperlegible", system-ui';
      g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(bx, y, w, h, 4); g.fill(); const tx = clamp(r.ax, bx + 4, bx + w - 4); g.beginPath(); g.moveTo(tx - 3, y + h); g.lineTo(tx + 3, y + h); g.lineTo(tx, y + h + 4); g.fill(); g.strokeStyle = 'rgba(60,40,20,.5)'; g.lineWidth = .5; g.beginPath(); g.roundRect(bx, y, w, h, 4); g.stroke();
      g.fillStyle = '#2a1a10'; g.textAlign = 'left'; g.textBaseline = 'top'; ls.forEach((l, i) => g.fillText(l, bx + 5, y + 3 + i * 9)); g.textBaseline = 'alphabetic'; } }
  function hud(){ if (S.fin || !$h('h-hora')) return; $h('h-hora').textContent = hora(); $h('h-pr').textContent = `${S.enMesa.length}/${MENU.length}`; $h('h-pts').textContent = Math.round(S.pts); }

  /* ---------- tamaño do lenzo ---------- */
  const encaixar = () => {
    if (!document.body.classList.contains('xogando')){ lenzo.style.width = lenzo.style.height = ''; return; }
    const w = pant.clientWidth, h = pant.clientHeight; if (!w || !h) return;
    let nw = W0, nh = H0; if (w / h > W0 / H0) nw = Math.round(Math.min(640, H0 * w / h)); else nh = Math.round(Math.max(250, Math.min(470, W0 * h / w)));
    if (nw !== W || nh !== H){ W = nw; H = nh; cv.width = W * 3; cv.height = H * 3; cv.style.aspectRatio = W + '/' + H; }
    const lw = Math.min(w, h * W / H); lenzo.style.width = Math.floor(lw) + 'px'; lenzo.style.height = Math.floor(lw * H / W) + 'px';
  };
  const roP = new ResizeObserver(encaixar); roP.observe(pant); addEventListener('resize', encaixar); encaixar();
  let pausa = false; const vis = () => { pausa = document.hidden; }; document.addEventListener('visibilitychange', vis);

  function rematar(ok, por, q){
    if (S.fin) return; S.fin = true; limpar();
    if (!ok){
      const falta = MENU.filter(id => !naMesa(id)).map(nome);
      api.fin({ok: false, titulo: por === 'queima' ? `Queimóuselle ${q.n}!` : 'Xa son as 21:20 e a cea non está!', detalle: por === 'queima'
        ? ['Os principais están no forno desde o principio: cando soe o «Ding!», sácaos e lévaos á mesa da cociña.', 'Fíxate nas barras enriba do forno (B e C).']
        : [`Pratos na mesa: ${S.enMesa.length} de ${MENU.length}`, falta.length ? `Faltaban: ${falta.join(', ')}` : 'Faltaba rematar a mesa ou os principais.', 'Truco: deixa algo cocendo mentres cortas outra cousa na táboa, e segue a liña «AGORA».']});
      return;
    }
    const sobra = Math.max(0, N.dur - S.t), puntos = Math.round(S.pts + sobra * 3 + (S.erros ? 0 : 200));
    const det = [`Entrantes na mesa: ${S.enMesa.length} (${MENU.map(nome).join(', ')})`, 'Principais para o final: bacalao ao forno e cordeiro asado', `Tempo de sobra: ${Math.round(sobra)} s (+${Math.round(sobra * 3)})`,
      S.erros ? `Pratos queimados: ${S.erros}` : 'Sen queimar nada! (+200)', F9 ? `Limón de Isidro: ${S.limons} pratos` : 'Sen limóns da bodega (Fase 9)', F4 ? (S.xeo === 'feito' ? 'Xeo na cubiteira grazas a Guillermo' : 'O xeo de Guillermo quedou sen poñer') : 'Sen xeo (Fase 4)',
      F5 ? 'Con centolas e lagosta de Aurita' : 'Sen centolas nin lagosta (Fase 5)', TARTA ? 'De sobremesa: tarta de améndoa da Montse' : 'De sobremesa: flan e xeado (nunca faltan)'];
    const tarde = 20 * 60 + 20 + S.t / N.dur * 60 > 21 * 60;   /* a das «21:00 en punto»… */
    det.push(tarde ? `Á mesa ás ${hora()}. Aurita: «Pobre de quen chegue tarde… dixo ela!»` : `Á mesa ás ${hora()}: en punto, coma prometeu Áurea!`);
    api.fin({ok: true, med: [!S.erros, sobra >= 30], puntos, tarta: TARTA, tarde, titulo: 'Á mesa! Este ano, «un picoteo»…', detalle: det});
  }
  let run = true, raf = 0, last = 0;
  function loop(ts){
    if (!run) return;
    const dt = Math.min(.05, last ? (ts - last) / 1000 : 0); last = ts;
    try { if (!pausa) actualizar(dt); if (run) debuxar(ts / 1000); } catch (e){ console.error(e); }
    raf = NP.cadro(loop);
  }
  function limpar(){ run = false; cancelAnimationFrame(raf); roP.disconnect(); removeEventListener('resize', encaixar); removeEventListener('keydown', kd); removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', vis); }
  if (window.__debug) window.__f11 = {S, MENU, PRINC, CHEGAN, POS, accion, actualizar, guia, plan, N, inp, debuxar, get perto(){ return perto(); }};
  aviso('Este ano, un picoteo! Segue a liña «AGORA» de abaixo.', '', 3.6);
  fala('aurea', 'A ver… un picoteo sinxeliño.', 3);
  hud();
  raf = NP.cadro(loop);
  return {stop: limpar};
};
NP.xogos[11].axuda = '<b>Obxectivo:</b> levar todos os entrantes á mesa de Nadal e sacar os principais do forno a tempo.<br><b>Como:</b> segue a liña AGORA de abaixo e a frecha amarela. O botón azul fai o que pon nel (coller, meter, emplatar…) e o vermello, mantido, corta e acende as velas.<br><b>Ollo:</b> as barras avisan antes de que algo se queime, e o mantel vai primeiro.<br><b>Teclado:</b> frechas, Z (azul) e X (vermello).';
}

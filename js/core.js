/* Nadal Pixel — núcleo: familia, fases, rutas, marcador */
window.NP = { xogos: {} };
{
const FAM = [
  {id:'veronica', nome:'Verónica', fase:1,  xoga:true},
  {id:'alfonso',  nome:'Alfonso',  fase:2,  xoga:true},
  {id:'atenea',   nome:'Atenea',   fase:3,  xoga:false},
  {id:'guillermo',nome:'Guillermo',fase:4,  xoga:true},
  {id:'aurita',   nome:'Aurita',   fase:5,  xoga:false},
  {id:'sofia',    nome:'Sofía',    fase:6,  xoga:true},
  {id:'iris',     nome:'Iris',     fase:7,  xoga:true},
  {id:'isa',      nome:'Isa',      fase:8,  xoga:true},
  {id:'isidro',   nome:'Isidro',   fase:9,  xoga:true},
  {id:'adrian',   nome:'Adrián',   fase:10, xoga:true},
  {id:'aurea',    nome:'Áurea',    fase:11, xoga:true},
  {id:'leo',      nome:'Leo',      fase:12, xoga:false},
];
const FASES = [
  {n:1,  titulo:'O longo camiño ao traballo', tipo:'Condución con sentidiño', listo:true,
   historia:'O despertador quedou sen pilas! Verónica sae apurada cun café e unha tostada e arranca o coche. Sae ás 7:40 e ten que chegar ao traballo en Caldas de Reis antes das 8:00… pero hai radares, obras na estrada e algún radar móbil agochado e, se pasas do límite, multa!'},
  {n:2,  titulo:'Sairemos da casa?', tipo:'Xestión de tarefas', listo:true,
   historia:'Alfonso adoita marchar moi cedo a traballar e é o bisavó Guillermo quen leva os peques, pero hoxe tócalle a el! Ten que vestir a Atenea e darlle o almorzo a Leo para saír ás 8:30 e deixalos no cole e na gardería antes das 9:00. Atenea prefire gabear polos mobles e Leo só quere xogar cos coches ou saltar no sofá. Iris está en videoconferencia coa Xunta e non pode axudar!'},
  {n:3,  titulo:'A pequena evasión', tipo:'Labirinto', listo:true,
   historia:'Na gardería só hai unha profe e a rapazada está revolta. Atenea ten que esquivar aos outros bebés para conseguir o seu peluche, a merenda e a roupa para saír ao xardín.'},
  {n:4,  titulo:'Reparto a tempo', tipo:'Reparto contra reloxo', listo:true,
   historia:'Guillermo, ademais da gasolineira, reparte xeo. Hoxe todos os locais de Cambados, da Illa de Arousa e dos pazos do Salnés queren sacos. Chegará a tempo á cea?'},
  {n:5,  titulo:'Tres na carretera', tipo:'Copiloto en dúas partes', listo:true,
   historia:'Aurita, Moncha e Patrucha saen de Orégano, onde vive Aurita, cara á praza de abastos de Cambados a mercar centolas para a cea (e, de paso, unha lagosta). Moncha conduce o coche negro de Moncha, pero despístase con calquera cousa; Aurita vai de copiloto berrándolle a todo o que as adianta, e Patrucha non atopa nada no seu bolso. E na volta, pasando a ponte para entrar en Castrelo… a lagosta está en veda e unha patrulla vai detrás delas, pero elas nin se enteran!'},
  {n:6,  titulo:'Queda sitio na maleta?', tipo:'Ordenar o cuarto', listo:true,
   historia:'Sofía vai durmir á casa da tía Áurea: mamá está a piques de volver e, en canto chegue, marchan. Isidro xa vén buscala ao cuarto. Pero no seu cuarto pasa algo raro: a roupa cobra vida e foxe, os peluches agóchanse e os libros saen voando do andel! Sofía ten que meter na maleta a roupa, un peluche e un libro antes de que Isidro entre pola porta.'},
  {n:7,  titulo:'O WhatsApp do Nadal', tipo:'Combinar tres', listo:true,
   historia:'Iris recolle a Atenea e a Leo e, mentres merendan na cociña, ten que mandarlles ás socias de AGUADE a felicitación de Nadal por WhatsApp. Pero eles prefiren facer trasnadas: Atenea bota o iogur e as galletas enriba do móbil e Leo píntao coas ceras. E non paran de chegarlle mensaxes da familia… e do xefe! A batería está a piques de acabarse!'},
  {n:8,  titulo:'With the music, with the lights!', tipo:'Recreativa polas luces', listo:true,
   historia:'Isa mercou un libro moi chulo en Libros para Soñar, na Porta do Sol, e volve á casa, na Travesía. O coche está no garaxe e Isidro e Sofía agárdana no portal. Pero Vigo está ateigado: luces de Nadal, familias disfrazadas, colas no Recorte Inglés e xente por todas partes. Subirá pola Gran Vía ou por Urzaiz, pasando por Vialia a polo gofre sen glute de Bico de Xeado, ao pé da noria? Coma nunha máquina recreativa: pide paso, salta patinetes e inchables, cura costas coa superfisio… e, se enches a barra, vólvete ninja branca!'},
  {n:9,  titulo:'Ao lado da columna', tipo:'Seguir instrucións', listo:true,
   historia:'Isidro baixa á bodega de Castrelo a por limóns para o marisco. Desde a escaleira, Aurita dille que están «no capacho ao lado da columna»… pero arredor da columna hai un fato de capachos negros! Hai que entender as súas indicacións (que ás veces son desde onde está ela) e atopar os limóns antes de que remate de baixar. E ollo, que nalgún capacho hai unha galiña!'},
  {n:10, titulo:'Manda quen conduce', tipo:'O copiloto perfecto', listo:true,
   historia:'Verónica recolle a Adrián na estación de buses de Pontevedra e van a Cambados para a cea. Adrián leva o móbil: ten que avisar dos radares, seguir o GPS, aguantar os WhatsApps da familia e manter tranquila a Verónica… porque, no coche, manda quen conduce!'},
  {n:11, titulo:'Este ano, un picoteo', tipo:'Cociña caótica', listo:true,
   historia:'«Este ano, un picoteo», di Áurea… e logo saca entrantes para un regimento! Soa na cociña de Trivi, ten que preparalos todos e levalos á mesa de Nadal á vez, coidar que non se queimen os dous principais do forno e abrir a porta á familia, que vai chegando. Isidro pon o limón no marisco e Guillermo abre as ostras.'},
  {n:12, titulo:'Atopareite!', tipo:'Busca', listo:true,
   historia:'En Trivi, Papá Noel chega durante a cea… e este ano deixou os agasallos agochados por toda a casa! Leo, co seu pixama de reno, quere pillalo in fraganti. Non o vai ver (iso é imposible!), pero ten que atopar todos os agasallos e levalos debaixo da árbore antes de que chegue a sobremesa. E cando o chamen para comer… a cadeira ou un bo escondite!'},
];
const XOGADORES = FAM.filter(f => f.xoga);
const NIVEIS = [
  {id: 'facil',   nome: 'Fácil',   mult: 1,   txt: 'Máis tempo e máis axudas'},
  {id: 'normal',  nome: 'Normal',  mult: 1.5, txt: 'O reto tal e como foi pensado'},
  {id: 'dificil', nome: 'Difícil', mult: 2,   txt: 'Menos marxe e máis complicacións'},
];
const byId = Object.fromEntries(FAM.map(f => [f.id, f]));
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LS = {
  get(k, d){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
};
const st = { nivel: LS.get('np-nivel', 'normal'), xogador: LS.get('np-xogador', null), local: LS.get('np-local', {}), marcador: {}, biLocal: LS.get('np-bi', {}), db: null, dbEstado: 'cargando', vista: '', xogo: null };
if (st.xogador && !byId[st.xogador]?.xoga) st.xogador = null;

const cara = id => `<img class="px cara" src="${NPR.url(id, 'cara')}" alt="">`;
const corpo = (id, cls = '') => `<img class="px corpo ${cls}" src="${NPR.url(id)}" style="--kx:${NPR.kw(id)};--ky:${NPR.kh(id)}" alt="">`;

/* ---------- Progreso e marcador ---------- */
function fasesDe(id){
  const r = {};
  const loc = st.local[id] || {}; for (const k in loc) r[k] = loc[k];
  const rem = st.marcador[id]?.fases || {};
  for (const k in rem) if (rem[k] && rem[k].p != null && (!r[k] || rem[k].p > r[k].p)) r[k] = rem[k];
  return r;
}
/* ---------- Ovo de Pascua: coroa de «Batería infinita» (fase 7) ----------
   A mellor marca de cada xogador gárdase no marcador familiar dentro de fases.f7.bi (as regras de Firestore só deixan as claves f1…f12),
   cos puntos xa multiplicados polo nivel (Fácil ×1, Normal ×1,5, Difícil ×2). Quen ten a maior leva a coroa na portada. */
function biDe(id){ const a = (st.biLocal || {})[id], b = st.marcador[id]?.fases?.f7?.bi; return !a ? (b || null) : !b ? a : (b.p > a.p ? b : a); }
function coroaBI(){ let m = null; for (const x of XOGADORES){ const r = biDe(x.id); if (r && r.p > 0 && (!m || r.p > m.r.p || (r.p === m.r.p && (r.t || 0) < (m.r.t || 0)))) m = {id: x.id, r}; } return m; }
async function gardarBI(puntos, nivel){
  const id = st.xogador; if (!id || !(puntos > 0)) return null;
  const rex = {p: puntos, n: nivel, t: Date.now()}, antes = biDe(id), lider0 = coroaBI();
  if (antes && antes.p >= puntos) return {nova: false, mellor: antes.p, coroa: lider0 && lider0.id === id};
  st.biLocal = Object.assign({}, st.biLocal, {[id]: rex}); LS.set('np-bi', st.biLocal);
  if (st.db){ const cur = st.marcador[id]?.fases || {};
    try { await st.db.doc('marcador/' + id).set({fases: Object.assign({}, cur, {f7: Object.assign({}, cur.f7, {bi: rex})})}); } catch (e){} }
  const l = coroaBI(); return {nova: true, mellor: puntos, coroa: l && l.id === id, nova_coroa: l && l.id === id && (!lider0 || lider0.id !== id)};
}
/* ---------- Sorpresa final: cada personaxe supera a súa fase en normal ou difícil; as de Atenea, Aurita e Leo (que non xogan) valen con calquera da familia ---------- */
const ok12 = r => !!(r && (r.nm || r.n === 'normal' || r.n === 'dificil'));
function sorpresa(){
  const fases = FASES.map(f => { const fam = FAM.find(x => x.fase === f.n), quen = fam.xoga ? [fam] : XOGADORES;
    const por = quen.filter(x => ok12(fasesDe(x.id)['f' + f.n])), mellor = por.map(x => ({x, p: fasesDe(x.id)['f' + f.n].p})).sort((a, b) => b.p - a.p)[0];
    return {n: f.n, titulo: f.titulo, id: fam.id, nome: fam.nome, xoga: fam.xoga, ok: por.length > 0, facil: !por.length && quen.some(x => fasesDe(x.id)['f' + f.n]), dificil: por.some(x => fasesDe(x.id)['f' + f.n].n === 'dificil'), por: por.map(x => x.nome), p: mellor ? mellor.p : 0}; });
  const n = fases.filter(f => f.ok).length;
  return {fases, n, todas: n === fases.length, total: fases.reduce((a, f) => a + f.p, 0)};
}
/* VISTA PREVIA TEMPORAL: mentres sexa true, a sorpresa final pódese ver aínda que non estea desbloqueada (poñer a false antes do 24) */
const SORP_PREVIA = true;
function verSorpresa(){ const S = sorpresa(), pc = Math.round(S.n / 12 * 100);
  const estado = f => f.ok ? `<em class="ok">✓ ${f.xoga ? 'Superada' : 'Por ' + esc(f.por[0]) + (f.por.length > 1 ? ' +' + (f.por.length - 1) : '')}</em><i>${f.dificil ? 'Difícil' : 'Normal'} · ${f.p} pts</i>`
    : f.facil ? `<em class="medio">Só en Fácil</em><i>falta en Normal</i>` : `<em>Falta</em><i>${f.xoga ? 'xoga ' + esc(f.nome) : 'pode xogala calquera'}</i>`;
  return `<section class="panel sorp ${S.todas ? 'aberta' : ''}" id="sorpresa-final">
    <div class="sorp-cab"><span class="sorp-ico">${S.todas ? '✨' : '🔒'}</span><div><h2>${S.todas ? 'Sorpresa final desbloqueada!' : 'Sorpresa final'}</h2>
      <p>${S.todas ? 'Toda a familia superou a súa proba. Xa podedes vela!' : 'Ábrese cando cada personaxe supera a súa fase en Normal ou Difícil. As de Atenea, Aurita e Leo pode superalas calquera da familia.'}</p></div></div>
    <div class="sorp-barra" role="progressbar" aria-valuemin="0" aria-valuemax="12" aria-valuenow="${S.n}"><span style="width:${pc}%"></span><b>${S.n} de 12 superadas</b></div>
    <ol class="sorp-g">${S.fases.map(f => `<li class="${f.ok ? 'ok' : f.facil ? 'medio' : ''}"><span class="sorp-n">${f.n}</span>${cara(f.id)}<b>${esc(f.nome)}</b><small>${esc(f.titulo)}</small>${estado(f)}</li>`).join('')}</ol>
    ${window.NPI && (S.todas || SORP_PREVIA) ? `<div class="botons"><a class="boton ${S.todas ? '' : 'sec'}" href="#sorpresa">${S.todas ? '▶ Ver a sorpresa final' : '👀 Vista previa (temporal)'}</a></div>` : ''}
  </section>`;
}
function totais(id){ const f = fasesDe(id); let p = 0, n = 0; for (const k in f){ p += f[k].p || 0; n++; } return {p, n, f}; }
async function gardar(n, puntos, nivel){
  const id = st.xogador; if (!id) return 'sen-xogador';
  const k = 'f' + n;
  const prev = fasesDe(id)[k]?.p || 0, nm = nivel !== 'facil' || ok12(fasesDe(id)[k]);   /* nm: superada algunha vez en normal ou difícil (para a sorpresa final) */
  st.local[id] = st.local[id] || {};
  if (!st.local[id][k] || puntos > st.local[id][k].p) st.local[id][k] = {p: puntos, t: Date.now(), n: nivel, nm};
  else if (nm && !st.local[id][k].nm) st.local[id][k].nm = true;
  LS.set('np-local', st.local);
  if (!st.db) return puntos > prev ? 'local-mellor' : 'local';
  const cur = st.marcador[id]?.fases || {};
  if (cur[k] && cur[k].p >= puntos){
    if (nm && !ok12(cur[k])){ try { await st.db.doc('marcador/' + id).set({fases: Object.assign({}, cur, {[k]: Object.assign({}, cur[k], {nm: true})})}); } catch (e){} }
    return 'sen-mellora'; }
  const fases = Object.assign({}, cur, {[k]: Object.assign({}, cur[k], {p: puntos, t: Date.now(), n: nivel, nm})});
  try { await st.db.doc('marcador/' + id).set({fases}); return 'gardado'; }
  catch(e){ return e?.code === 'invalid_argument' ? 'sen-permiso' : 'erro'; }
}
async function iniciarDb(){
  /* Versión pública (GitHub Pages): marcador en Firebase. Dentro de Claude: marcador de Claude. */
  const fb = window.NP_FB ? await window.NP_FB : null;
  if (!fb){
    let tries = 0;
    while (!window.claude?.use && tries < 20){ await new Promise(r => setTimeout(r, 150)); tries++; }
    if (!window.claude?.use){ st.dbEstado = 'non'; pintar(); return; }
  }
  try {
    const db = fb || await window.claude.use('db');
    if (!db){ st.dbEstado = 'non'; pintar(); return; }
    st.db = db;
    const tm = setTimeout(() => { if (st.dbEstado === 'cargando'){ st.dbEstado = 'lento'; pintar(); if (db.proba) db.proba().then(r => { if (st.dbEstado === 'lento' && r !== 'ok'){ st.dbDetalle = r; pintar(); } }); } }, 10000);
    db.collection('marcador').onSnapshot(s => {
      const m = {}; s.docs.forEach(d => { if (byId[d.id]) m[d.id] = d.data(); });
      st.marcador = m;
      if (!s.metadata.fromCache){ clearTimeout(tm); st.dbEstado = 'ok'; }
      pintar();
    }, e => { clearTimeout(tm); st.dbEstado = 'erro'; st.dbDetalle = (e?.code || '') + ' ' + (e?.message || ''); pintar(); });
  } catch(e){ st.dbEstado = 'non'; pintar(); }
}
const notaDb = () => ({
  ok: 'Marcador familiar en directo.',
  cargando: 'Conectando co marcador familiar…',
  lento: 'O marcador familiar está tardando; os teus puntos gárdanse neste dispositivo.',
  non: 'O marcador familiar non está dispoñible nesta vista: os puntos gárdanse só neste dispositivo.',
  erro: 'Non se puido ler o marcador familiar; os puntos gárdanse neste dispositivo.',
}[st.dbEstado] || '') + (st.dbDetalle && st.dbEstado !== 'ok' ? ' [Detalle: ' + st.dbDetalle + ']' : '');

/* ---------- Engadir o xogo á pantalla de inicio (só na versión pública) ---------- */
const publico = /\.github\.io$/.test(location.hostname);
const xaInstalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const podeInstalar = () => publico && !xaInstalado();
let avisoInstalar = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); avisoInstalar = e; });
addEventListener('appinstalled', () => { avisoInstalar = null; if (st.vista === '') pintar(); });
if (publico && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
async function instalar(){
  if (avisoInstalar){ const e = avisoInstalar; avisoInstalar = null; e.prompt(); try { await e.userChoice; } catch(_){} return; }
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  const pasos = ios
    ? ['Toca o botón <b>Compartir</b> (o cadro coa frecha cara arriba), abaixo ou arriba da pantalla.', 'Baixa na lista e toca <b>Engadir á pantalla de inicio</b> (en castelán, <i>Añadir a pantalla de inicio</i>).', 'Toca <b>Engadir</b>, arriba á dereita.']
    : android
    ? ['Toca o menú <b>⋮</b> do navegador, arriba á dereita.', 'Toca <b>Engadir á pantalla de inicio</b> ou <b>Instalar aplicación</b> (en castelán, <i>Añadir a pantalla de inicio</i>).', 'Confirma con <b>Engadir</b> ou <b>Instalar</b>.']
    : ['Na barra de enderezos, preme a icona de <b>instalar</b> (unha pantalla cunha frecha), á dereita.', 'Se non a ves, abre o menú do navegador e busca <b>Instalar Nadal Pixel</b> ou <b>Engadir ao escritorio</b>.'];
  const d = document.createElement('div'); d.className = 'modal';
  d.innerHTML = `<div class="panel caixa" role="dialog" aria-modal="true" aria-labelledby="it"><h2 id="it" class="tabua">Nadal Pixel na pantalla de inicio</h2>
    <div class="inst"><img src="icona-192.png" alt=""><p>Así terás o xogo coma unha app, coa súa icona, e abrirase sen a barra do navegador.</p></div>
    <ol class="pasos">${pasos.map(p => `<li>${p}</li>`).join('')}</ol>
    <button class="boton" id="ipech">Entendido</button></div>`;
  document.body.appendChild(d);
  const pechar = () => d.remove();
  d.querySelector('#ipech').onclick = pechar; d.onclick = e => { if (e.target === d) pechar(); };
  d.querySelector('#ipech').focus();
}

/* ---------- Escoller xogador ---------- */
function escoller(despois){
  const d = document.createElement('div'); d.className = 'modal';
  d.innerHTML = `<div class="panel caixa" role="dialog" aria-modal="true" aria-labelledby="mt"><h2 id="mt" class="tabua">Quen xoga?</h2>
    <p>Escolle o teu nome. Lembrarémolo neste dispositivo.</p>
    <div class="xog">${XOGADORES.map(x => `<button data-id="${x.id}" class="${x.id === st.xogador ? 'sel' : ''}">${corpo(x.id)}<span>${esc(x.nome)}</span></button>`).join('')}</div>
    <button class="boton sec pechar">Pechar</button></div>`;
  d.addEventListener('click', e => {
    const b = e.target.closest('button[data-id]');
    if (b){ st.xogador = b.dataset.id; LS.set('np-xogador', st.xogador); d.remove(); pintar(); despois && despois(); return; }
    if (e.target === d || e.target.closest('.pechar')) d.remove();
  });
  document.body.appendChild(d);
  d.querySelector('button[data-id]').focus();
}

/* ---------- Vistas ---------- */
function chipXogador(){
  return st.xogador
    ? `<button class="chip" id="cambiar">${cara(st.xogador)}<span>Xogas como <b>${esc(byId[st.xogador].nome)}</b></span><u>cambiar</u></button>`
    : `<button class="chip" id="cambiar"><span>Quen xoga? <b>Escolle o teu nome</b></span></button>`;
}
function barra(volver){
  return `<nav class="barra-sup band">${volver ? '<a class="boton mini" href="#">◀ Calendario</a>' : '<span></span>'}${chipXogador()}</nav>`;
}
function verInicio(){
  const meu = st.xogador ? totais(st.xogador) : null;
  const feitas = n => XOGADORES.filter(x => fasesDe(x.id)['f' + n]).length;
  $('#app').innerHTML = `
  <header class="cab">
    <canvas id="escena" class="px" aria-label="A familia chegando a Trivi na Noiteboa"></canvas>
    <div class="titulo"><h1>Nadal Pixel</h1></div>
  </header>
  ${barra(false).replace('<span></span>', window.NPI ? '<a class="boton mini intro-bt" href="#intro">▶ Ver a intro</a>' : '<span></span>')}
  <main class="band">
    <section class="panel intro">
      <p>A familia cea en Trivi pero, antes diso, teñen que superar as probas que se lle presentan nesta xornada de NoiteBoa. Se cada xogador supera a súa fase coa súa personaxe, haberá unha sorpresa final!</p>
      ${meu ? `<p class="prog"><span class="tabua">${meu.n}/12 probas</span><span class="tabua ouro">${meu.p} pts</span></p>` : ''}
    </section>
    <h2 class="tabua sec-tit">O calendario do día</h2>
    <ol class="cal">${FASES.map(f => {
      const fam = FAM.find(x => x.fase === f.n);
      const miña = st.xogador && fasesDe(st.xogador)['f' + f.n];
      const c = feitas(f.n);
      return `<li><a class="panel porta ${miña ? 'feita' : ''} ${f.listo ? '' : 'obras'}" href="#fase-${f.n}">
        <span class="num">${f.n}</span>${miña ? '<span class="estrela" aria-label="Superada">★</span>' : ''}
        <span class="xan" style="background-image:url(${NPF.url(f.n)})">${corpo(fam.id)}</span>
        <span class="quen tabua">${esc(fam.nome)}</span><span class="tit">${esc(f.titulo)}</span>
        <span class="est">${miña ? `Superada · ${miña.p} pts` : f.listo ? (c ? `${c} na familia superárona` : 'Por estrear') : 'En obras'}</span></a></li>`;
    }).join('')}</ol>
    ${verSorpresa()}
    <p class="nota">Se tes un QR, dalle lectura co móbil e levarate á túa fase. Se superas a túa fase coa túa personaxe, desbloqueas a sorpresa final!</p>
    <div class="botons"><a class="boton" href="#marcador">Ver o marcador familiar</a>${podeInstalar() ? '<button class="boton sec" id="instalar">Engadir á pantalla de inicio</button>' : ''}</div>
  </main>`;
  $('#cambiar').onclick = () => escoller();
  if ($('#instalar')) $('#instalar').onclick = instalar;
  if ($('.intro-bt')) $('.intro-bt').onclick = () => NPI.prearmar();
  /* a primeira vez que se abre o xogo vese a intro */
  if (window.NPI && !LS.get('np-intro-vista', false)){ LS.set('np-intro-vista', true); setTimeout(() => { if (st.vista === 'inicio') location.hash = 'intro'; }, 600); }
  NPE.coroa = (coroaBI() || {}).id || null;
  NPE.montar($('#escena'));
  saudos();
}
/* figura grande das instrucións: fai a súa animación de cando en vez (sobre todo a propia) */
function animaFicha(img, id){
  if (!img || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const orixe = img.src;
  const ciclo = (primeira) => setTimeout(() => {
    if (!img.isConnected) return;
    const r = Math.random(), tipo = primeira || r < .6 ? 'propia' : r < .82 ? 'saudo' : 'chisca', fr = NPA.anim(id, tipo); let n = 0;
    const anda = () => { if (!img.isConnected) return; if (n >= fr.length){ img.src = orixe; ciclo(); return; } img.src = fr[n].url; setTimeout(anda, fr[n].ms); n++; };
    anda();
  }, primeira ? 700 : 2200 + Math.random() * 2500);
  ciclo(true);
}
/* no calendario, de cando en vez alguén saúda (ao chou, para que non se repita) */
let saudoT = 0;
function saudos(){
  clearTimeout(saudoT);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const tic = () => {
    const imgs = [...document.querySelectorAll('.cal .xan .corpo')];
    if (!imgs.length) return;
    const quen = imgs.filter(i => !i.dataset.saudo).sort(() => Math.random() - .5).slice(0, Math.random() < .3 ? 2 : 1);
    quen.forEach(img => {
      const id = img.closest('a').getAttribute('href').replace('#fase-', ''), fam = FAM.find(x => x.fase === +id), orixe = img.src;
      const r = Math.random(), tipo = r < .5 ? 'propia' : r < .78 ? 'saudo' : 'chisca';
      const fr = NPA.anim(fam.id, tipo);
      img.dataset.saudo = 1; let n = 0;
      const anda = () => { if (!img.isConnected) return; if (n >= fr.length){ img.src = orixe; delete img.dataset.saudo; return; } img.src = fr[n].url; setTimeout(anda, fr[n].ms); n++; };
      anda();
    });
    saudoT = setTimeout(tic, 1200 + Math.random() * 2600);
  };
  saudoT = setTimeout(tic, 800);
}
function verMarcador(){
  const filas = XOGADORES.map(x => ({x, ...totais(x.id)})).sort((a, b) => b.p - a.p || b.n - a.n);
  $('#app').innerHTML = `${barra(true)}
  <main class="band">
    <h1 class="tabua sec-tit">Marcador familiar</h1>
    <p class="nota">${esc(notaDb())}</p>
    <div class="panel taboa"><table class="marc"><thead><tr><th class="n">#</th><th>Xogador</th><th>Probas</th><th class="n">Puntos</th></tr></thead><tbody>
    ${filas.map((r, i) => `<tr class="${r.x.id === st.xogador ? 'eu' : ''}"><td class="n">${i < 3 && r.p ? `<span class="medalla m${i}">${i + 1}</span>` : i + 1}</td>
      <td><span class="nom">${cara(r.x.id)}${esc(r.x.nome)}</span></td>
      <td><span class="pts">${FASES.map(f => `<i class="${r.f['f' + f.n] ? 'si' : ''}" title="Fase ${f.n}"></i>`).join('')}</span> <small>${r.n}/12</small></td>
      <td class="n"><b>${r.p}</b></td></tr>`).join('')}
    </tbody></table></div>
    <p class="nota">Atenea, Leo e Aurita teñen a súa proba, pero quen as xoga é o resto da familia.</p>
  </main>`;
  $('#cambiar').onclick = () => escoller();
}
function verFase(n){
  const f = FASES[n - 1]; if (!f){ location.hash = ''; return; }
  const fam = FAM.find(x => x.fase === n);
  const miña = st.xogador && fasesDe(st.xogador)['f' + n];
  $('#app').innerHTML = `${barra(true)}
  <main class="band fase">
    <aside class="panel ficha">
      <div class="cena" style="background-image:url(${NPF.url(n)})" aria-hidden="true"></div>
      <p class="num tabua">Proba ${n} · ${esc(f.tipo)}</p>
      <h1>${esc(f.titulo)}</h1>
      <p class="quen">${cara(fam.id)} A proba de ${esc(fam.nome)}</p>
      <p>${esc(f.historia)}</p>
      ${miña ? `<p class="mellor">A túa mellor marca: <b>${miña.p} puntos</b></p>` : ''}
    </aside>
    <div class="marco"><button class="sair" id="sair" aria-label="Saír do xogo">✕ Saír</button><button class="son-bt" id="son-bt" type="button" aria-label="Son acendido ou apagado">${!NP.son || NP.son.activo() ? '🔊' : '🔇'}</button><div id="xogo" class="xogo"></div></div>
  </main>`;
  $('#cambiar').onclick = () => escoller();
  $('#son-bt').onclick = e => { const on = NP.son ? NP.son.alternar() : false; e.currentTarget.textContent = on ? '🔊' : '🔇'; };
  intro(n);
}
/* modos de xogo opcionais dunha fase (p. ex. «Sen tempo» na 7): o xogo declara .modos e o escollido gárdase */
function modoDe(n){ const x = NP.xogos[n], ms = x && x.modos; if (!ms) return ''; const v = LS.get('np-modo-' + n); return ms.some(m => m.id === v) ? v : ms[0].id; }
function vistaDe(n){ const v = LS.get('np-vista-' + n); return v === '2d' ? '2d' : '3d'; }
function intro(n){
  const f = FASES[n - 1], fam = FAM.find(x => x.fase === n), el = $('#xogo');
  if (!f.listo || !NP.xogos[n]){
    el.innerHTML = `<div class="tela"><div class="escenario" style="background-image:url(${NPF.url(n)})">${corpo(fam.id, 'gran')}<img class="obras" src="${NPF.obras()}" alt=""></div><h2>En obras</h2><p>Esta proba está en construción. Volve pronto!</p><a class="boton" href="#">Ao calendario</a></div>`;
    animaFicha(el.querySelector('.corpo'), fam.id);
    return;
  }
  const dobre = !!(NP.xogos2d && NP.xogos2d[n]);   // fases que se poden xogar en 2D ou en 3D (perspectiva isométrica)
  const xg = () => vistaDe(n) === '2d' && dobre ? NP.xogos2d[n] : NP.xogos[n];
  const nv0 = () => NIVEIS.find(v => v.id === st.nivel) || NIVEIS[1];
  const nv = () => { const v = nv0(); return Object.assign({}, v, {txt: (xg().niveis || {})[v.id] || v.txt}); };
  const modos = NP.xogos[n].modos, axTxt = () => (xg().axuda || '') + (modos && (NP.xogos[n].axudaModos || {})[modoDe(n)] ? '<br><br>' + NP.xogos[n].axudaModos[modoDe(n)] : '');
  el.innerHTML = `<div class="tela"><div class="escenario" style="background-image:url(${NPF.url(n)})">${corpo(fam.id, 'gran')}</div><h2>${esc(f.titulo)}</h2>
    <div class="dialogo"><p id="axuda-txt">${axTxt()}</p></div>
    ${modos ? `<fieldset class="niveis vistas"><legend>Modo</legend>
      ${modos.map(m => `<label><input type="radio" name="modo" value="${m.id}" ${modoDe(n) === m.id ? 'checked' : ''}><span>${esc(m.nome)}<small>${esc(m.txt)}</small></span></label>`).join('')}
    </fieldset>` : ''}
    ${dobre ? `<fieldset class="niveis vistas"><legend>Vista</legend>
      ${[['2d', '2D', 'de fronte'], ['3d', '3D', 'en perspectiva']].map(([id, nome, txt]) => `<label><input type="radio" name="vista" value="${id}" ${vistaDe(n) === id ? 'checked' : ''}><span>${nome}<small>${txt}</small></span></label>`).join('')}
    </fieldset>` : ''}
    <fieldset class="niveis"><legend>Dificultade</legend>
      ${NIVEIS.map(v => `<label><input type="radio" name="nivel" value="${v.id}" ${v.id === st.nivel ? 'checked' : ''}><span>${v.nome}<small>×${String(v.mult).replace('.', ',')}</small></span></label>`).join('')}
    </fieldset>
    <p class="peq" id="nivel-txt">${esc(nv().txt)} · os puntos multiplícanse por ${String(nv().mult).replace('.', ',')}</p>
    <button class="boton" id="comezar">Comezar ▶</button></div>`;
  el.querySelectorAll('input[name=vista]').forEach(r => r.onchange = () => { LS.set('np-vista-' + n, r.value); $('#axuda-txt').innerHTML = xg().axuda || ''; $('#nivel-txt').textContent = `${nv().txt} · os puntos multiplícanse por ${String(nv().mult).replace('.', ',')}`; });
  el.querySelectorAll('input[name=modo]').forEach(r => r.onchange = () => { LS.set('np-modo-' + n, r.value); $('#axuda-txt').innerHTML = axTxt(); });
  el.querySelectorAll('input[name=nivel]').forEach(r => r.onchange = () => { st.nivel = r.value; LS.set('np-nivel', st.nivel); $('#nivel-txt').textContent = `${nv().txt} · os puntos multiplícanse por ${String(nv().mult).replace('.', ',')}`; });
  $('#comezar').onclick = () => {
    if (!st.xogador){ escoller(() => intro(n)); return; }
    comezar(n);
  };
  $('#comezar').focus();
  animaFicha(el.querySelector('.tela .escenario > .corpo'), fam.id);
}
/* instalada na pantalla de inicio: xa ocupa toda a pantalla, e así o navegador non amosa o aviso de «saír da pantalla completa» */
const instalada = () => { try { return matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true; } catch(e){ return false; } };
function modoXogo(on){
  document.body.classList.toggle('xogando', on);
  const m = document.querySelector('.marco'); let pediu = false;
  if (on){
    if (!instalada() && !document.fullscreenElement) try { const r = m && m.requestFullscreen ? m.requestFullscreen({navigationUI: 'hide'}) : null; if (r){ pediu = true; if (r.catch) r.catch(() => {}); } } catch(e){}
    try { screen.orientation && screen.orientation.lock && screen.orientation.lock('portrait').catch(() => {}); } catch(e){}
  } else if (document.fullscreenElement){ try { document.exitFullscreen().catch(() => {}); } catch(e){} }
  dispatchEvent(new Event('resize'));
  return pediu;
}
function comezar(n){
  const el = $('#xogo');
  if (NP.son){ NP.son.desbloquear(); NP.son.parar(); }
  const pediu = !document.body.classList.contains('xogando') && modoXogo(true);
  let espera = null;
  $('#sair').onclick = () => { if (NP.son) NP.son.parar(); if (espera){ clearInterval(espera); espera = null; } if (st.xogo){ st.xogo.stop(); st.xogo = null; } modoXogo(false); intro(n); };
  /* ao entrar en pantalla completa, o navegador amosa uns segundos o seu aviso para saír (non se pode quitar):
     facemos unha conta atrás curta para que desapareza antes de que comece a fase */
  if (pediu){ let k = 3; const fam0 = FAM.find(x => x.fase === n);
    el.innerHTML = `<div class="conta-fs"><p>${esc(fam0 ? fam0.nome : '')}, preparad${fam0 && ['veronica', 'atenea', 'aurita', 'sofia', 'iris', 'isa', 'aurea'].includes(fam0.id) ? 'a' : 'o'}?</p><b>${k}</b></div>`;
    if (NP.son) NP.son.fx('conta'); espera = setInterval(() => { k--; const b = el.querySelector('.conta-fs b'); if (k > 0){ if (b) b.textContent = k; if (NP.son) NP.son.fx('conta'); return; } clearInterval(espera); espera = null; if (document.body.classList.contains('xogando')) arranca(n, el); }, 700);
    return; }
  arranca(n, el);
}
function arranca(n, el){
  if (NP.son){ NP.son.fx('vai'); NP.son.musica(n); }
  const nivel = NIVEIS.find(v => v.id === st.nivel) || NIVEIS[1];
  st.xogo = (vistaDe(n) === '2d' && NP.xogos2d && NP.xogos2d[n] ? NP.xogos2d[n] : NP.xogos[n])(el, {
    nivel: nivel.id, modo: modoDe(n),
    xogador: st.xogador, nome: (FAM.find(x => x.id === st.xogador) || {}).nome, superada: !!(st.xogador && fasesDe(st.xogador)['f' + n]),
    /* para as ligazóns entre fases: se algún familiar xa superou a fase m */
    feita: m => XOGADORES.some(x => fasesDe(x.id)['f' + m]),
    fin: async res => {
      st.xogo = null;
      if (NP.son){ NP.son.parar(); NP.son.fx(res.ok ? 'vitoria' : 'derrota'); }
      if (res.ok && NP.final && !st.sinFinal){ try { await NP.final(el, n, res); } catch (e){ console.error(e); } }
      let msg = '';
      if (res.bi != null && n === 7){
        const pts = Math.round(res.bi * nivel.mult), r = await gardarBI(pts, nivel.id);
        if (r){ res.detalle = (res.detalle || []).concat([`Marca da familia (Nivel ${nivel.nome}, × ${String(nivel.mult).replace('.', ',')}): ${pts}`, r.nova_coroa ? '👑 Tes a mellor marca da familia: levas a coroa na portada!' : r.coroa ? '👑 Segues coa coroa da portada!' : r.nova ? 'Nova mellor marca túa!' : `A túa mellor marca: ${r.mellor}`]); }
        else if (!st.xogador) res.detalle = (res.detalle || []).concat(['Elixe quen xoga na portada para optar á coroa 👑']);
      }
      if (res.ok){
        res.base = res.puntos; res.puntos = Math.round(res.puntos * nivel.mult);
        res.detalle = [`Nivel ${nivel.nome}: ${res.base} × ${String(nivel.mult).replace('.', ',')}`].concat(res.detalle || []);
        const antes = sorpresa().todas;
        const r = await gardar(n, res.puntos, nivel.id);
        res.desbloquea = !antes && sorpresa().todas;
        msg = { gardado: 'Gardado no marcador familiar.', 'sen-mellora': 'Non superaches a túa mellor marca.', 'sen-permiso': 'Gardado neste dispositivo (sen permiso para escribir no marcador familiar).', erro: 'Gardado neste dispositivo; o marcador familiar non respondeu.', local: 'Gardado neste dispositivo.', 'local-mellor': 'Gardado neste dispositivo.' }[r] || '';
      }
      const fam = FAM.find(x => x.fase === n);
      el.innerHTML = `<div class="tela">${res.ok ? '<p class="selo">Superada!</p>' : '<p class="selo mal">Ai, ai, ai…</p>'}
        ${res.extra ? '' : `<div class="escenario" style="background-image:url(${NPF.url(n)})">${corpo(res.quen || fam.id, 'gran' + (res.ok ? ' salta' : ''))}</div>`}
        ${res.extra || ''}
        <div class="dialogo"><h2>${esc(res.titulo)}</h2>
        ${res.ok ? `<p class="grande">${res.puntos} pts</p>` : ''}
        <ul class="det">${(res.detalle || []).map(d => `<li>${esc(d)}</li>`).join('')}</ul></div>
        ${msg ? `<p class="peq">${esc(msg)}</p>` : ''}
        <div class="botons"><button class="boton" id="outra">Volver tentar</button><a class="boton sec" href="#">Ao calendario</a></div></div>`;
      $('#outra').onclick = () => comezar(n);
      $('#outra').focus();
      if (res.desbloquea && window.NPI){ el.querySelector('.botons').insertAdjacentHTML('afterbegin', '<a class="boton ouro" href="#sorpresa" id="ver-sorp">✨ Sorpresa final desbloqueada!</a>'); $('#ver-sorp').onclick = () => NPI.prearmar(); setTimeout(() => { if (st.vista === 'fase' + n && !st.xogo) location.hash = 'sorpresa'; }, 3500); }
    }
  });
  /* a franxa dos avisos non queda baleira: entre aviso e aviso lembra o obxectivo da fase */
  const fx = el.querySelector('.faixa2'), ax = ((vistaDe(n) === '2d' && NP.xogos2d && NP.xogos2d[n]) || {}).axuda || (NP.xogos[n] || {}).axuda || '';
  const ob = /Obxectivo:<\/b>\s*([^<]+)/.exec(ax);
  if (fx && ob) { const t = ob[1].trim().replace(/\.$/, ''); fx.dataset.obx = '🎯 ' + t[0].toUpperCase() + t.slice(1); }
}
function pintar(){
  if (document.querySelector('.modal')) return;
  if (st.vista === 'inicio') verInicio();
  else if (st.vista === 'marcador') verMarcador();
  else if (st.vista.startsWith('fase') && !st.xogo){
    const chip = document.querySelector('#cambiar');
    if (chip){ chip.outerHTML = chipXogador(); $('#cambiar').onclick = () => escoller(); }
  }
}
function ruta(){
  if (NP.son) NP.son.parar();
  if (st.xogo){ st.xogo.stop(); st.xogo = null; }
  if (document.body.classList.contains('xogando')) modoXogo(false);
  const h = location.hash.slice(1);
  if (window.NPI && NPI.aberta() && h !== 'intro') NPI.pechar(true);
  const m = /^fase-(\d{1,2})$/.exec(h);
  window.scrollTo(0, 0);
  if (m){ st.vista = 'fase' + m[1]; verFase(+m[1]); }
  else if (h === 'marcador'){ st.vista = 'marcador'; verMarcador(); }
  else if (h === 'sorpresa' && window.NPI && (sorpresa().todas || SORP_PREVIA)){ st.vista = 'inicio'; verInicio(); NPI.abrir(() => { location.hash = ''; }, 'final', sorpresa()); }
  else if (h === 'intro' && window.NPI){ st.vista = 'inicio'; verInicio(); NPI.abrir(() => { location.hash = ''; }); }
  else { st.vista = 'inicio'; verInicio(); }
}
/* nos momentos libres, deixa xa feitos os sprites da familia: así as fases non dan tirón ao empezar */
function prequentar(){
  if (!window.NPR || !NPR.T) return;
  const L = []; for (const id of Object.keys(NPR.T)) if (!/_xn$/.test(id)) L.push(() => NPR.sprite(id, 0), () => NPR.sprite(id, 1), () => NPR.cara(id));
  const ric = window.requestIdleCallback || (f => setTimeout(() => f({timeRemaining: () => 8}), 60));
  const paso = d => { while (L.length && d.timeRemaining() > 3){ try { L.shift()(); } catch (e){ } } if (L.length) ric(paso, {timeout: 1500}); };
  ric(paso, {timeout: 1500});
}
NP.iniciar = () => { addEventListener('hashchange', ruta); ruta(); iniciarDb(); setTimeout(prequentar, 1200); };
NP.FAM = FAM; NP.FASES = FASES;
}

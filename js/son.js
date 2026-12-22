/* Nadal Pixel — o son do xogo: música e efectos xerados no navegador (Web Audio), sen ficheiros nin temas con dereitos.
   Cada fase ten o seu tema orixinal segundo o estilo de xogo; ademais hai efectos comúns (avisos, puntos, conta atrás,
   vitoria, derrota) e un motor para as fases de conducir. NP.son.alternar() acende ou apaga todo (gárdase no dispositivo). */
(() => {
  const LS_K = 'np-son';
  let on = true; try { on = localStorage.getItem(LS_K) !== '0'; } catch (e){}
  let ac = null, mast, mus, fxb, rev, ruidoB = null, timer = null, tema = null, tSeg = 0, paso = 0, motor = null, falaT = 0, numTema = 0;

  /* ---------- motor de audio ---------- */
  let enPausa = false;
  function ini(){
    if (ac){ if (ac.state === 'suspended' && !enPausa) ac.resume(); return true; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
    try { ac = new C(); } catch (e){ return false; }
    grafo();
    document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (on && !enPausa) ac.resume(); });
    return true;
  }
  function grafo(){
    mast = ac.createGain(); mast.gain.value = on ? .85 : 0;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; mast.connect(comp); comp.connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = .42; mus.connect(mast);
    fxb = ac.createGain(); fxb.gain.value = .75; fxb.connect(mast);
    /* reverberación curta (sala) feita con ruído que se apaga */
    rev = ac.createConvolver(); const len = ac.sampleRate * 1.4, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++){ const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    rev.buffer = ir; const rg = ac.createGain(); rg.gain.value = .22; rev.connect(rg); rg.connect(mast);
    ruidoB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const nd = ruidoB.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  }
  const mf = m => 440 * Math.pow(2, (m - 69) / 12);
  /* unha nota xenérica: oscilador(es) + filtro + envolvente */
  function osc(t, f, d, o = {}){
    const dest = o.dest || mus, v = o.v ?? .1, a = o.a ?? .005, r = o.r ?? .08, tipos = o.tipos || [o.tipo || 'square'], det = o.det || 0;
    const g = ac.createGain(); let saida = g;
    if (o.lp){ const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(o.lp, t); if (o.lpF) fl.frequency.exponentialRampToValueAtTime(o.lpF, t + d); fl.Q.value = o.q || .7; g.connect(fl); saida = fl; }
    saida.connect(dest); if (o.rev) { const rs = ac.createGain(); rs.gain.value = o.rev; saida.connect(rs); rs.connect(rev); }
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a);
    if (o.dec){ g.gain.exponentialRampToValueAtTime(Math.max(.0001, v * (o.sus ?? .0001)), t + a + o.dec); if ((o.sus ?? 0) > .001) g.gain.setValueAtTime(v * o.sus, t + d); }
    else g.gain.setValueAtTime(v, t + d);
    g.gain.exponentialRampToValueAtTime(.0001, t + d + r);
    tipos.forEach((tp, i) => { const x = ac.createOscillator(); x.type = tp; x.frequency.setValueAtTime(f * (o.mult ? o.mult[i] : 1), t);
      if (o.glide) x.frequency.exponentialRampToValueAtTime(Math.max(20, f * o.glide), t + d);
      x.detune.value = (i - (tipos.length - 1) / 2) * det;
      if (o.vib){ const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.vib; lg.gain.value = f * .006; l.connect(lg); lg.connect(x.frequency); l.start(t); l.stop(t + d + r + .05); }
      let xs = x; if (o.trem){ const tg = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.trem; lg.gain.value = .35; tg.gain.value = .65; l.connect(lg); lg.connect(tg.gain); x.connect(tg); xs = tg; l.start(t); l.stop(t + d + r + .05); }
      if (o.part){ const pg = ac.createGain(); pg.gain.value = i ? o.part : 1; xs.connect(pg); pg.connect(g); } else xs.connect(g);
      x.start(t); x.stop(t + d + r + .05); });
  }
  function ruido(t, d, o = {}){
    const s = ac.createBufferSource(); s.buffer = ruidoB; s.loop = true; const fl = ac.createBiquadFilter(); fl.type = o.tipo || 'highpass'; fl.frequency.setValueAtTime(o.f || 6000, t); if (o.fF) fl.frequency.exponentialRampToValueAtTime(o.fF, t + d); fl.Q.value = o.q || .8;
    const g = ac.createGain(), v = o.v ?? .1; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.a || .002)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(fl); fl.connect(g); g.connect(o.dest || mus); if (o.rev){ const rs = ac.createGain(); rs.gain.value = o.rev; g.connect(rs); rs.connect(rev); } s.start(t, Math.random() * .5); s.stop(t + d + .05);
  }
  /* ---------- batería e instrumentos ---------- */
  const BAT = {
    k: (t, v = 1) => { osc(t, 150, .12, {tipo: 'sine', v: .55 * v, a: .002, glide: .3, r: .06}); },
    s: (t, v = 1) => { ruido(t, .16, {tipo: 'bandpass', f: 1800, v: .2 * v, q: .6}); osc(t, 190, .06, {tipo: 'triangle', v: .12 * v, r: .04}); },
    c: (t, v = 1) => { for (let i = 0; i < 3; i++) ruido(t + i * .011, .12, {tipo: 'bandpass', f: 1500, v: .16 * v, q: 1.2}); },
    h: (t, v = 1) => ruido(t, .04, {f: 8000, v: .07 * v}),
    o: (t, v = 1) => ruido(t, .22, {f: 7000, v: .06 * v}),
    t: (t, v = 1) => osc(t, 1700, .02, {tipo: 'sine', v: .12 * v, r: .03}),          /* bloque de madeira: tic */
    T: (t, v = 1) => osc(t, 1250, .02, {tipo: 'sine', v: .12 * v, r: .03}),          /* tac */
    x: (t, v = 1) => { ruido(t, .09, {f: 7500, v: .05 * v}); osc(t, 2637 + Math.random() * 60, .05, {tipo: 'sine', v: .03 * v, r: .08}); osc(t + .01, 3136, .05, {tipo: 'sine', v: .025 * v, r: .08}); }, /* cascabeis */
    m: (t, v = 1) => ruido(t, .07, {f: 5000, v: .05 * v, tipo: 'bandpass', q: 1.5})   /* maraca/shaker */
  };
  const INST = {
    synth:   (t, f, d, v) => osc(t, f, d, {tipos: ['square', 'sawtooth'], det: 9, v: .055 * v, lp: 2600, lpF: 1400, a: .01, r: .12, rev: .2}),
    marimba: (t, f, d, v) => osc(t, f, .18, {tipos: ['sine', 'sine'], mult: [1, 4], part: .25, v: .16 * v, a: .002, dec: .2, r: .05, rev: .15}),
    celesta: (t, f, d, v) => osc(t, f * 2, .5, {tipos: ['sine', 'sine'], mult: [1, 3], part: .18, v: .1 * v, a: .002, dec: .5, r: .2, rev: .35}),
    caixamus:(t, f, d, v) => osc(t, f * 2, .4, {tipos: ['sine', 'triangle'], mult: [1, 2], part: .3, v: .09 * v, a: .002, dec: .4, r: .15, rev: .4}),
    twang:   (t, f, d, v) => osc(t, f, d, {tipo: 'sawtooth', v: .07 * v, lp: 3000, lpF: 900, a: .004, trem: 7, r: .15, rev: .45}),
    pizz:    (t, f, d, v) => osc(t, f, .16, {tipo: 'triangle', v: .16 * v, a: .002, dec: .16, lp: 2200, r: .04, rev: .2}),
    acordeon:(t, f, d, v) => osc(t, f, d, {tipos: ['square', 'square'], det: 14, v: .045 * v, lp: 2400, a: .02, vib: 5.5, r: .06}),
    lead:    (t, f, d, v) => osc(t, f, d, {tipo: 'square', v: .05 * v, lp: 3400, a: .008, vib: 5, r: .08, rev: .15}),
    suave:   (t, f, d, v) => osc(t, f, d, {tipos: ['triangle', 'sine'], mult: [1, 2], part: .3, v: .09 * v, a: .06, r: .3, rev: .5}),
    campa:   (t, f, d, v) => osc(t, f * 2, .9, {tipos: ['sine', 'sine'], mult: [1, 2.76], part: .3, v: .07 * v, a: .002, dec: .9, r: .3, rev: .6})
  };
  const BAIXO = {
    saw:   (t, f, d) => osc(t, f, d, {tipo: 'sawtooth', v: .12, lp: 700, lpF: 300, a: .004, r: .05}),
    sine:  (t, f, d) => osc(t, f, d, {tipo: 'sine', v: .3, a: .01, r: .06}),
    pluck: (t, f, d) => osc(t, f, .22, {tipo: 'triangle', v: .25, a: .002, dec: .22, r: .05}),
    tuba:  (t, f, d) => osc(t, f, Math.min(d, .2), {tipo: 'square', v: .09, lp: 500, a: .01, r: .06}),
    drone: (t, f, d) => osc(t, f, d, {tipos: ['sawtooth', 'sawtooth'], det: 8, v: .06, lp: 380, a: .4, r: .6})
  };
  const PAD = (t, fs, d, v = 1) => fs.forEach(f => osc(t, f, d, {tipos: ['sawtooth', 'sawtooth'], det: 12, v: .022 * v, lp: 1100, a: .25, r: .5, rev: .4}));

  /* ---------- os temas de cada fase (melodías orixinais) ----------
     escalas: graos 1..7; acordes: un por compás (grao); baixo: r raíz, t terceira, f quinta, s sexta, o oitava, '.' nada;
     melodía: un elemento por corcheas: número = grao (0 ou negativos baixan oitava), '_' mantén, '-' silencio. */
  const MAI = [0, 2, 4, 5, 7, 9, 11], MEN = [0, 2, 3, 5, 7, 8, 10], HAR = [0, 2, 3, 5, 7, 8, 11], DOR = [0, 2, 3, 5, 7, 9, 10];
  const TEMAS = {
    1: {nome: 'Estrada ao amencer', bpm: 128, raiz: 62, esc: MAI, acordes: [1, 5, 6, 4], baixo: ['saw', 'r.r.o.r.r.r.o.r.'], pad: .8, arp: 'pizz',
        bat: {k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.', o: '..............x.'},
        mel: ['synth', '5 _ 3 5 6 _ 5 3 | 5 _ 2 _ 3 _ - - | 6 _ 8 6 5 _ 3 5 | 4 _ 3 2 1 _ - -']},
    2: {nome: 'Que chega a hora!', bpm: 140, raiz: 65, esc: MAI, acordes: [1, 6, 2, 5], baixo: ['tuba', 'r...f...r...f...'], stab: '..x...x...x...x.',
        bat: {k: 'x.......x.......', s: '....x.......x...', t: 'x...x...x...x...', T: '..x...x...x...x.'},
        mel: ['marimba', '1 3 5 8 7 _ 5 - | 6 _ 8 6 5 3 1 - | 2 4 6 8 7 6 4 2 | 5 _ 7 5 2 _ - -']},
    3: {nome: 'Gatiñando', bpm: 120, raiz: 60, esc: MAI, acordes: [1, 4, 5, 1], baixo: ['sine', 'r..r..r.r..r..r.'],
        bat: {k: 'x.......x.......', m: '.x.x.x.x.x.x.x.x'},
        mel: ['caixamus', '5 3 1 3 5 _ 8 _ | 6 _ 4 6 8 _ 6 _ | 5 _ 7 5 2 4 7 _ | 8 _ 5 3 1 _ - -']},
    4: {nome: 'Reparto de xeo', bpm: 150, raiz: 55, esc: MAI, acordes: [1, 4, 1, 5], swing: .62, baixo: ['pluck', 'r.t.f.s.o.s.f.t.'],
        bat: {k: 'x.......x.......', s: 'x.x.x.x.x.x.x.x.'}, sV: .35,
        mel: ['twang', '1 _ 3 4 5 _ 5 - | 6 _ 5 4 3 _ 1 - | 1 _ 3 5 8 _ 7 6 | 5 _ 4 2 1 _ - -']},
    5: {nome: 'Tres na carretera', bpm: 160, raiz: 64, esc: MEN, acordes: [1, 1, 6, 5], baixo: ['saw', 'r.rrr.r.r.rrr.o.'],
        bat: {k: 'x...x...x...x...', s: '....x.......x...', m: '.x.x.x.x.x.x.x.x'},
        mel: ['twang', '1 _ 1 3 5 _ 4 3 | 1 _ 1 3 5 _ 6 5 | 6 _ 6 5 4 3 4 _ | 5 _ 4 2 0 _ - -']},
    6: {nome: 'A maleta a escondidas', vol: 1.5, bpm: 110, raiz: 57, esc: HAR, acordes: [1, 4, 5, 1], baixo: ['pluck', 'r...f...r...f...'],
        bat: {t: 'x.......x.......', T: '....x.......x...', k: 'x...............'},
        mel: ['pizz', '1 - 3 - 5 - 4 3 | 4 - 6 - 8 - 7 6 | 5 - 7 - 9 - 8 7 | 8 _ 5 _ 1 - - -']},
    7: {nome: 'Mensaxes de Nadal', bpm: 112, raiz: 70, esc: MAI, acordes: [1, 3, 4, 5], baixo: ['sine', 'r.....r.f.....f.'], pad: .8, arp: 'celesta',
        bat: {k: 'x.......x.......', c: '....x.......x...', m: '..x...x...x...x.'},
        mel: ['celesta', '3 _ 5 _ 8 _ 7 5 | 3 _ 5 _ 7 _ 5 _ | 4 _ 6 _ 8 _ 9 8 | 7 _ 5 _ 2 _ - -']},
    8: {nome: 'Rúas de Vigo', bpm: 150, raiz: 57, esc: HAR, acordes: [1, 6, 4, 5], swing: .58, baixo: ['pluck', 'r.f.o.f.r.f.o.f.'], stab: '..x...x...x...x.',
        bat: {k: 'x...x...x...x...', s: '....x.......x...', h: 'x.xxx.xxx.xxx.xx'},
        mel: ['lead', '5 _ 5 6 5 3 1 _ | 6 _ 6 8 6 5 3 _ | 4 _ 4 6 4 3 2 _ | 7 _ 9 7 5 _ - -']},
    9: {nome: 'Na bodega', vol: 2, bpm: 80, raiz: 50, esc: DOR, acordes: [1, 1, 6, 5], baixo: ['drone', 'r...............'], pad: .6,
        bat: {k: 'x..x............'}, kV: .5, pingas: true,
        mel: ['campa', '1 _ _ _ - - 2 3 | 1 _ _ _ - - - - | 6 _ _ 5 _ _ 3 _ | 5 _ _ _ - - - -']},
    10: {nome: 'Estrada de noite', bpm: 100, raiz: 54, esc: MEN, acordes: [1, 6, 3, 7], baixo: ['saw', 'r.r.r.r.o.r.r.r.'], pad: 1, arp: 'pizz',
        bat: {k: 'x.......x.......', s: '....x.......x...', h: '..x...x...x...x.'},
        mel: ['suave', '5 _ _ 4 3 _ 1 _ | 3 _ _ 4 5 _ 3 _ | 5 _ _ 6 7 _ 5 _ | 4 _ _ 3 2 _ - -']},
    11: {nome: 'Picoteo a toda présa', bpm: 170, raiz: 62, esc: MAI, acordes: [1, 5, 4, 5], baixo: ['tuba', 'r...f...r...f...'], stab: '..x...x...x...x.',
        bat: {k: 'x...x...x...x...', s: '..x...x...x...x.'}, sV: .5,
        mel: ['acordeon', '3 4 5 3 8 _ 5 _ | 2 3 4 2 7 _ 5 _ | 4 5 6 4 8 _ 6 _ | 5 4 3 2 1 _ - -']},
    12: {nome: 'De puntillas', vol: 1.7, bpm: 96, raiz: 64, esc: MAI, acordes: [1, 4, 1, 5], baixo: ['pluck', 'r.......f.......'],
        bat: {x: 'x.x.x.x.x.x.x.x.', k: 'x.......x.......'}, kV: .4,
        mel: ['celesta', '1 - 3 - 5 - 3 - | 4 - 6 - 8 - 6 - | 5 - 3 - 1 - 3 - | 2 _ 5 _ 7 _ - -']}
  };
  /* preparar as melodías en pasos de semicorchea */
  for (const T of Object.values(TEMAS)){
    const toks = T.mel[1].replace(/\|/g, ' ').trim().split(/\s+/), ev = [];
    toks.forEach((tk, i) => { if (tk === '_'){ if (ev.length && ev[ev.length - 1].fin === i) ev[ev.length - 1].fin = i + 1; return; } if (tk === '-') return; ev.push({ini: i, fin: i + 1, g: +tk}); });
    T.notas = ev; T.pasos = toks.length * 2; T.inst = T.mel[0];
  }
  const grao = (T, g) => { const o = Math.floor((g - 1) / 7), i = ((g - 1) % 7 + 7) % 7; return T.raiz + o * 12 + T.esc[i]; };
  function tocarPaso(T, p, t){
    const sp = 60 / T.bpm / 4, bar = Math.floor(p / 16) % T.acordes.length, s = p % 16, ac0 = T.acordes[bar];
    const triada = [ac0, ac0 + 2, ac0 + 4].map(g => grao(T, g));
    /* batería */
    for (const [k, pat] of Object.entries(T.bat || {})) if (pat[s] === 'x') BAT[k](t, k === 's' ? (T.sV ?? 1) : k === 'k' ? (T.kV ?? 1) : 1);
    /* baixo */
    const bc = T.baixo[1][s]; if (bc && bc !== '.'){ const m = {r: 0, t: 2, f: 4, s: 5, o: 7}[bc] ?? 0; BAIXO[T.baixo[0]](t, mf(grao(T, ac0 + m) - 24), sp * 1.7); }
    /* pad no primeiro paso de cada compás */
    if (s === 0 && T.pad) PAD(t, triada.map(m => mf(m - 12)), sp * 15.5, T.pad);
    /* golpes de acorde */
    if (T.stab && T.stab[s] === 'x') triada.forEach(m => osc(t, mf(m - 12), sp * .8, {tipo: 'triangle', v: .04, a: .004, r: .05}));
    /* arpexo */
    if (T.arp && s % 2 === 0){ const m = triada[(s / 2) % 3] + (s >= 8 ? 12 : 0); INST[T.arp](t, mf(m), sp * 1.5, .45); }
    /* melodía */
    const pm = p % T.pasos;
    for (const n of T.notas) if (n.ini * 2 === pm) INST[T.inst](t, mf(grao(T, n.g)), (n.fin - n.ini) * sp * 2 * .95, 1);
    /* a bodega: pingas de auga ao azar */
    if (T.pingas && s % 4 === 0 && Math.random() < .18){ const f = 1400 + Math.random() * 1600; osc(t + Math.random() * sp * 2, f, .05, {tipo: 'sine', v: .07, a: .001, glide: .45, r: .12, rev: .7, dest: mus}); }
  }
  function programar(){
    if (!tema || !ac) return;
    const sp = 60 / tema.bpm / 4;
    while (tSeg < ac.currentTime + .15){
      const sw = tema.swing && paso % 2 ? (tema.swing - .5) * 2 * sp : 0;
      try { tocarPaso(tema, paso, tSeg + sw); } catch (e){}
      tSeg += sp; paso++;
    }
  }
  function pararMusica(){ if (timer){ clearInterval(timer); timer = null; } tema = null; }
  function pararMotor(){ if (motor){ try { motor.g.gain.setTargetAtTime(.0001, ac.currentTime, .1); const m = motor; setTimeout(() => { try { m.o1.stop(); m.o2.stop(); m.n.stop(); } catch (e){} }, 400); } catch (e){} motor = null; } }

  /* ---------- efectos ---------- */
  const FX = {
    ben:   t => { osc(t, mf(84), .08, {tipo: 'square', v: .06, dest: fxb, lp: 4000, r: .05}); osc(t + .08, mf(91), .14, {tipo: 'square', v: .06, dest: fxb, lp: 4000, r: .1, rev: .3}); },
    mal:   t => { osc(t, 220, .12, {tipo: 'sawtooth', v: .07, dest: fxb, lp: 1200, r: .04}); osc(t + .12, 160, .22, {tipo: 'sawtooth', v: .07, dest: fxb, lp: 900, r: .08, glide: .8}); },
    info:  t => osc(t, mf(79), .07, {tipo: 'triangle', v: .07, dest: fxb, r: .08, rev: .2}),
    moeda: t => { osc(t, mf(88), .05, {tipo: 'square', v: .05, dest: fxb, r: .03}); osc(t + .05, mf(93), .16, {tipo: 'square', v: .05, dest: fxb, r: .12}); },
    fala:  t => osc(t, 500 + Math.random() * 300, .04, {tipo: 'triangle', v: .045, dest: fxb, r: .03, glide: 1.25}),
    click: t => osc(t, 1300, .015, {tipo: 'sine', v: .06, dest: fxb, r: .02}),
    conta: t => osc(t, 880, .12, {tipo: 'square', v: .06, dest: fxb, lp: 3000, r: .06}),
    vai:   t => { osc(t, 1320, .3, {tipo: 'square', v: .07, dest: fxb, lp: 3500, r: .15, rev: .3}); },
    vitoria: t => { [72, 76, 79, 84].forEach((m, i) => osc(t + i * .11, mf(m), .1, {tipo: 'square', v: .06, dest: fxb, lp: 3500, r: .05}));
      [72, 76, 79, 84].forEach(m => osc(t + .48, mf(m), .7, {tipos: ['square', 'sawtooth'], det: 8, v: .03, dest: fxb, lp: 3000, r: .5, rev: .4}));
      for (let i = 0; i < 8; i++) BAT.x(t + .48 + i * .09, .9); },
    derrota: t => { [67, 66, 65].forEach((m, i) => osc(t + i * .28, mf(m), .24, {tipo: 'sawtooth', v: .06, dest: fxb, lp: 900, vib: 5, r: .06}));
      osc(t + .84, mf(64), .8, {tipo: 'sawtooth', v: .06, dest: fxb, lp: 800, vib: 6, r: .3, glide: .94}); },
    salto: t => osc(t, 300, .14, {tipo: 'square', v: .05, dest: fxb, glide: 2.6, lp: 2500, r: .04}),
    golpe: t => { BAT.k(t, 1.2); ruido(t, .18, {tipo: 'lowpass', f: 700, v: .25, dest: fxb}); },
    whoosh: t => ruido(t, .35, {tipo: 'bandpass', f: 600, fF: 3000, v: .15, q: 1.5, dest: fxb}),
    maxia: t => { for (let i = 0; i < 6; i++) osc(t + i * .05, mf(84 + [0, 4, 7, 12, 16, 19][i]), .3, {tipo: 'sine', v: .04, dest: fxb, r: .2, rev: .6}); }
  };
  /* vibración nos momentos importantes (só en móbiles que a admiten, p. ex. Android); vai co mesmo botón ca o son */
  const VIB = {ben: 25, mal: [50, 40, 50], golpe: 70, vitoria: [60, 50, 60, 50, 160], derrota: [200], vai: 40};
  let ultVib = 0;
  function vibra(k){ if (!on || !VIB[k] || !navigator.vibrate) return; const a = performance.now(); if (a - ultVib < 250 && k !== 'vitoria' && k !== 'derrota') return; ultVib = a; try { navigator.vibrate(VIB[k]); } catch (e){} }
  function fx(k){ vibra(k); if (!on || !ac || !FX[k]) return; try { FX[k](ac.currentTime + .005); } catch (e){} }

  NP.son = {
    /* chamar desde un xesto da persoa (un toque) para que o navegador deixe soar o audio */
    desbloquear(){ ini(); },
    musica(n){ if (!ini()) return; pararMusica(); const T = TEMAS[n]; if (!T) return; tema = T; numTema = n; paso = 0; tSeg = ac.currentTime + .08; programar(); timer = setInterval(programar, 30);
      mus.gain.cancelScheduledValues(ac.currentTime); mus.gain.setValueAtTime(.0001, ac.currentTime); mus.gain.linearRampToValueAtTime(.42 * (T.vol || 1), ac.currentTime + .8); },
    /* pausa do xogo: conxela música, motor e efectos tal como están */
    pausa(v){ enPausa = v; if (ac) try { v ? ac.suspend() : on && ac.resume(); } catch (e){} },
    parar(){ pararMusica(); pararMotor(); },
    fx,
    aviso(cls){ fx(cls === 'ben' ? 'ben' : cls === 'mal' ? 'mal' : 'info'); },
    fala(){ if (!ac) return; const t = ac.currentTime; if (t - falaT < .35) return; falaT = t; fx('fala'); },
    /* motor dos coches: k = velocidade de 0 a 1 (chamar en cada fotograma) */
    motor(k, suave){ if (!on || !ac) return; k = Math.max(0, Math.min(1, k || 0));
      if (!motor){ const g = ac.createGain(); g.gain.value = .0001; const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 500; g.connect(fl); fl.connect(fxb);
        const o1 = ac.createOscillator(), o2 = ac.createOscillator(); o1.type = 'sawtooth'; o2.type = 'square'; const g2 = ac.createGain(); g2.gain.value = .5; o1.connect(g); o2.connect(g2); g2.connect(g);
        const n = ac.createBufferSource(); n.buffer = ruidoB; n.loop = true; const nf = ac.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 400; const ng = ac.createGain(); ng.gain.value = .25; n.connect(nf); nf.connect(ng); ng.connect(g);
        o1.start(); o2.start(); n.start(); motor = {g, fl, o1, o2, n}; }
      const t = ac.currentTime, f = 38 + k * 70; motor.o1.frequency.setTargetAtTime(f, t, .08); motor.o2.frequency.setTargetAtTime(f * .5, t, .08); motor.fl.frequency.setTargetAtTime(300 + k * 700, t, .1);
      motor.g.gain.setTargetAtTime((suave ? .05 : .09) * (.35 + k * .65), t, .1); },
    /* cadeas e combos: unha escala que sobe co combo */
    combo(n){ if (!on || !ac) return; const t = ac.currentTime + .005, m = 76 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][Math.min(9, n | 0)]; osc(t, mf(m), .1, {tipo: 'square', v: .05, dest: fxb, lp: 4000, r: .06}); osc(t + .06, mf(m + 7), .16, {tipo: 'sine', v: .06, dest: fxb, r: .2, rev: .4}); },
    activo: () => on,
    alternar(){ on = !on; try { localStorage.setItem(LS_K, on ? '1' : '0'); } catch (e){} if (on) ini(); if (ac){ mast.gain.setTargetAtTime(on ? .85 : 0, ac.currentTime, .05); if (!on) pararMotor(); } return on; },
    temas: TEMAS,
    /* para probar: xera sen conexión uns segundos dun tema (devolve un AudioBuffer) */
    async render(n, seg = 10){ const gard = {ac, mast, mus, fxb, rev, ruidoB, tema, tSeg, paso};
      ac = new OfflineAudioContext(2, Math.ceil(44100 * seg), 44100); grafo(); mast.gain.value = .85; tema = TEMAS[n]; mus.gain.value = .42 * (tema.vol || 1); paso = 0; tSeg = .05;
      const sp = 60 / tema.bpm / 4; while (tSeg < seg - .5){ const sw = tema.swing && paso % 2 ? (tema.swing - .5) * 2 * sp : 0; tocarPaso(tema, paso, tSeg + sw); tSeg += sp; paso++; }
      const ctx = ac; Object.assign(window, {}); ({ac, mast, mus, fxb, rev, ruidoB, tema, tSeg, paso} = gard); return await ctx.startRendering(); }
  };
  /* un clic suave nos botóns mentres se xoga */
  document.addEventListener('pointerdown', e => { if (document.body.classList.contains('xogando') && e.target.closest && e.target.closest('button') && !e.target.closest('#son-bt')) fx('click'); }, true);
})();

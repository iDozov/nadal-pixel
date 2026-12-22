/* Nadal Pixel — marcador familiar en Firebase (Firestore).
   Só se usa na versión pública (GitHub Pages). Dentro de Claude segue o marcador de Claude.
   Ofrece a mesma interface mínima que usa core.js: collection('marcador').onSnapshot(...) e doc('marcador/<id>').set(...). */
window.NP_FB = (async () => {
  const publico = /\.github\.io$/.test(location.hostname) || /[?&]fb=1\b/.test(location.search);
  if (!publico) return null;
  const V = '13.4.0', B = `https://www.gstatic.com/firebasejs/${V}/`;
  const [{initializeApp}, F] = await Promise.all([import(B + 'firebase-app.js'), import(B + 'firebase-firestore.js')]);
  const app = initializeApp({
    apiKey: 'AIzaSyDH2QOrGI6ciLIkiT6fvVnDe_47qNrmEFM',
    authDomain: 'nadal-pixel.firebaseapp.com',
    projectId: 'nadal-pixel',
    storageBucket: 'nadal-pixel.firebasestorage.app',
    messagingSenderId: '171912829582',
    appId: '1:171912829582:web:0b9285c60630abc1ad47df'
  });
  const fs = F.getFirestore(app);
  const erro = e => { const x = new Error(e?.message || 'erro'); x.code = e?.code === 'permission-denied' ? 'invalid_argument' : (e?.code || 'erro'); return x; };
  /* diagnóstico: unha lectura directa ao servidor para coñecer o erro exacto se o marcador non responde */
  const proba = () => Promise.race([
    F.getDocsFromServer(F.collection(fs, 'marcador')).then(() => 'ok', e => (e?.code || 'erro') + ': ' + (e?.message || '')),
    new Promise(r => setTimeout(() => r('sen resposta do servidor en 15 s'), 15000))
  ]);
  return {
    proba,
    collection: nome => ({
      onSnapshot: (cb, cbErro) => F.onSnapshot(F.collection(fs, nome),
        s => cb({docs: s.docs.map(d => ({id: d.id, data: () => d.data()})), metadata: {fromCache: s.metadata.fromCache}}),
        e => cbErro && cbErro(erro(e)))
    }),
    doc: ruta => ({
      set: async datos => { try { await F.setDoc(F.doc(fs, ruta), datos, {merge: true});   /* merge: nunca borra as fases gardadas desde outro móbil */ } catch(e){ throw erro(e); } }
    })
  };
})().catch(e => { console.warn('Firebase non dispoñible', e); return null; });

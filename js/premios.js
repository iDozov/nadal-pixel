/* Nadal Pixel — medallas de cada fase e diploma final */
{
/* Dúas propias de cada fase (márcaas a fase en res.med) e unha terceira, igual para todas: superala en Difícil. */
const M = {
  1: [['🚓', 'Sen multas'], ['🚗', 'Sen choques']],
  2: [['🤫', 'Sen molestar a Iris'], ['⏰', 'Saír con 5 minutos de marxe']],
  3: [['😴', 'Durmir 3 bebés'], ['🍼', 'Sen perder ningún chupete']],
  4: [['🚚', 'Sen golpes'], ['🧊', 'Que sobre un cuarto do xeo']],
  5: [['😌', 'Sen ningún susto'], ['🎯', 'Acertarlle 4 veces á patrulla']],
  6: [['📚', 'Gardar 3 cousas no seu sitio'], ['⏱️', 'Que sobren 20 segundos']],
  7: [['🔋', 'Que sobre un cuarto da batería'], ['✨', 'Facer 4 fichas especiais']],
  8: [['📖', 'O libro ao 70 % ou máis'], ['💆', 'Endereitar a 2 avós']],
  9: [['🍋', 'Sen capachos equivocados'], ['🧠', 'Sen pedir pistas extra']],
  10: [['📡', 'Sen multas'], ['🥧', 'Levar a tarta']],
  11: [['👩‍🍳', 'Sen queimar nada'], ['⏱️', 'Que sobre medio minuto']],
  12: [['🙈', 'Que non te pillen'], ['⏱️', 'Que sobre un minuto']],
};
NP.medallas = n => [...(M[n] || []), ['🔥', 'Superala en Difícil']];
NP.contaMed = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1);

/* ---------- Diploma: unha imaxe vertical (1080×1500) feita no propio móbil ---------- */
const W = 1080, H = 1500, TIT = "'Baloo 2',system-ui,sans-serif", TXT = "'Atkinson Hyperlegible',system-ui,sans-serif";
async function imaxe(src){ const i = new Image(); i.src = src; await i.decode(); return i; }
async function debuxar(D, conLogo){
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  /* marco de madeira e pergamiño */
  g.fillStyle = '#4a2c20'; g.fillRect(0, 0, W, H);
  for (let x = 8; x < W - 8; x += 26){ g.fillStyle = (x / 26 | 0) % 2 ? '#b8703a' : '#a9642f'; g.fillRect(x, 8, Math.min(24, W - 8 - x), H - 16); }
  g.fillStyle = '#4a2c20'; g.fillRect(36, 36, W - 72, H - 72);
  const pg = g.createLinearGradient(0, 0, 0, H); pg.addColorStop(0, '#fff8e2'); pg.addColorStop(1, '#f1d9a6'); g.fillStyle = pg; g.fillRect(44, 44, W - 88, H - 88);
  g.strokeStyle = '#d8a23a'; g.lineWidth = 4; g.strokeRect(62, 62, W - 124, H - 124);
  /* grilanda de luces */
  const y = t => 84 + Math.abs(Math.sin(t * Math.PI * 4)) * 34, C = ['#e0443a', '#ffd23a', '#3e9a52', '#3d7ad8', '#ff8ab0'];
  g.strokeStyle = '#2e6a34'; g.lineWidth = 8; g.beginPath(); for (let t = 0; t <= 1; t += .005) g[t ? 'lineTo' : 'moveTo'](66 + t * (W - 132), y(t)); g.stroke();
  for (let i = 0; i <= 32; i++){ const t = i / 32, x = 66 + t * (W - 132); g.globalAlpha = .3; g.fillStyle = C[i % 5]; g.beginPath(); g.arc(x, y(t) + 12, 17, 0, 7); g.fill(); g.globalAlpha = 1; g.fillRect(x - 6, y(t) + 4, 12, 16); g.fillStyle = '#fff'; g.fillRect(x - 3, y(t) + 7, 3, 4); }
  const T = (s, x, yy, f, cor, max) => { g.font = f; g.fillStyle = cor; g.textAlign = 'center'; g.fillText(s, x, yy, max); };
  let y0 = 150;
  if (conLogo) try { const l = await imaxe('img/logo-pixel.png'), h = 150, w = l.width * h / l.height; g.imageSmoothingEnabled = false; g.drawImage(l, (W - w) / 2, y0, w, h); } catch (e){ conLogo = false; }
  if (!conLogo) T('Nadal Pixel', W / 2, y0 + 100, `800 92px ${TIT}`, '#b8302a');
  T('Diploma da NoiteBoa', W / 2, 372, `800 72px ${TIT}`, '#4a2c20', 940);
  T(D.todas ? 'A familia enteira superou as 12 probas e chegou á cea de Trivi' : `Van ${D.n} das 12 probas superadas`, W / 2, 420, `400 32px ${TXT}`, '#6a4a30', 940);
  /* as doce personaxes, coa súa proba */
  g.imageSmoothingEnabled = false;
  D.fases.forEach((f, i) => { const cx = 188 + i % 4 * 234.6, cy = 452 + (i / 4 | 0) * 268;
    g.fillStyle = f.ok ? '#ffe9a8' : '#e6d6b4'; g.strokeStyle = f.ok ? '#d8a23a' : '#b8a27a'; g.lineWidth = 5; g.beginPath(); g.roundRect(cx - 107, cy, 214, 252, 14); g.fill(); g.stroke();
    const s = NPR.sprite(f.id), h = 150, w = s.width * h / s.height; g.save(); if (!f.ok){ g.globalAlpha = .35; } g.drawImage(s, cx - w / 2, cy + 6, w, h); g.restore();
    T(f.nome, cx, cy + 184, `800 32px ${TIT}`, '#4a2c20', 210);
    T(f.ok ? `${f.p} puntos` : 'Falta a súa proba', cx, cy + 212, `700 24px ${TXT}`, f.ok ? '#2e6a34' : '#8a7450', 210);
    for (let k = 0; k < 3; k++){ const mx = cx - 34 + k * 34, ten = f.med >> k & 1; g.beginPath(); g.arc(mx, cy + 232, 11, 0, 7); g.fillStyle = ten ? '#ffc83a' : 'rgba(90,60,30,.16)'; g.fill(); if (ten){ g.strokeStyle = '#a8701a'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#fff3b8'; g.fillRect(mx - 5, cy + 226, 4, 4); } }
  });
  /* totais */
  const col = (x, a, b) => { T(a, x, 1328, `800 66px ${TIT}`, '#b8302a', 290); T(b, x, 1362, `700 26px ${TXT}`, '#6a4a30', 290); };
  col(220, String(D.total), 'puntos da familia'); col(540, `${D.med}/36`, 'medallas'); col(860, D.top ? String(D.top.p) : '—', D.top ? `puntos de ${D.top.nome}, quen máis` : 'sen puntos aínda');
  T('Cambados, 24 de decembro de 2026 · Bo Nadal, familia!', W / 2, 1412, `700 28px ${TXT}`, '#4a2c20', 920);
  return c;
}
NP.diploma = async D => {
  try { await Promise.race([Promise.all([document.fonts.load(`800 60px 'Baloo 2'`), document.fonts.load(`700 30px 'Atkinson Hyperlegible'`), document.fonts.load(`400 30px 'Atkinson Hyperlegible'`)]), new Promise(r => setTimeout(r, 2500))]); } catch (e){}
  const blob = c => new Promise((r, x) => { try { c.toBlob(b => b ? r(b) : x(new Error('sen imaxe')), 'image/png'); } catch (e){ x(e); } });
  try { return await blob(await debuxar(D, true)); } catch (e){ return blob(await debuxar(D, false)); }
};
}

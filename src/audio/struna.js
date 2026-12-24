// Soustava 200 – brnknutí na strunu (P17, 3.2): Karplusův–Strongův model. Krátký šum obíhá ve smyčce dlouhé jeden kmit, při každém
// oběhu se trochu vyhladí, a tak zní jako struna, která dozvívá. Místo brnknutí vynechá některé vyšší tóny (hřeben), tři
// rezonance přidají dřevo. Čistá funkce bez Web Audio: stejná v aplikaci i ve zkoušce (tools/test/t_struna_zvuk.mjs).
export function strunaVlna(sr, f, doba = 3.4, misto = 0.27, sem = 7) {
  const n = Math.round(sr * doba),
    y = new Float32Array(n),
    P = sr / f - 0.5 /* průměr dvou vzorků zdrží o půl vzorku */,
    L = Math.floor(P),
    z = P - L,
    x = new Float32Array(L + 2);
  let s = sem * 7919 + 13,
    lp = 0;
  const nah = () => ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1;
  for (let i = 0; i < L; i++) x[i] = lp = lp * 0.55 + nah() * 0.45;
  const h = Math.max(1, Math.round(misto * L)),
    utlum = Math.pow(0.001, 1 / (f * doba * 1.15)); /* o 60 dB za dobu znění */
  for (let i = 0; i < n; i++) {
    const b = i < L ? x[i] - (i >= h ? 0.85 * x[i - h] : 0) : 0,
      a0 = i - L >= 0 ? y[i - L] : 0,
      a1 = i - L - 1 >= 0 ? y[i - L - 1] : 0,
      a2 = i - L - 2 >= 0 ? y[i - L - 2] : 0,
      p0 = a0 * (1 - z) + a1 * z,
      p1 = a1 * (1 - z) + a2 * z;
    y[i] = b + utlum * 0.5 * (p0 + p1);
  }
  /* tělo kytary: tři úzké rezonance přimíchané k tónu */
  const o = new Float32Array(n);
  for (const [fr, q, v] of [
    [104, 12, 0.05],
    [212, 14, 0.045],
    [415, 16, 0.03],
  ]) {
    const w = (2 * Math.PI * fr) / sr,
      r = Math.exp(-w / (2 * q)),
      c = 2 * r * Math.cos(w);
    let u = 0,
      d = 0;
    for (let i = 0; i < n; i++) {
      const e = y[i] * v + c * u - r * r * d;
      d = u;
      u = e;
      o[i] += e;
    }
  }
  let m = 1e-9;
  for (let i = 0; i < n; i++) ((o[i] += y[i]), (m = Math.max(m, Math.abs(o[i]))));
  const kon = Math.round(sr * 0.25);
  for (let i = 0; i < n; i++) o[i] *= (0.9 / m) * Math.min(1, i / 24) * Math.min(1, (n - 1 - i) / kon);
  return o;
}
/* do Web Audio: hotové vlny se drží podle kmitočtu */
const MEZ = new Map();
export function brnkni(ctx, ven, f, sila = 1) {
  const k = f + '|' + ctx.sampleRate;
  if (!MEZ.has(k)) {
    const v = strunaVlna(ctx.sampleRate, f),
      b = ctx.createBuffer(1, v.length, ctx.sampleRate);
    b.getChannelData(0).set(v);
    MEZ.set(k, b);
  }
  const s = ctx.createBufferSource(),
    g = ctx.createGain();
  s.buffer = MEZ.get(k);
  g.gain.value = 0.42 * sila;
  s.connect(g);
  g.connect(ven);
  s.start();
  return s;
}

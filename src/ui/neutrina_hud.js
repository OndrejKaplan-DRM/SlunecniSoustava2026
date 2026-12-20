// Soustava 200 – přístroje příběhu P02 Slunce o půlnoci (3.1): hledáček s čítačem nocí a teček (F-NEU-01), snímek Slunce
// složený z teček (F-NEU-05), přepínač tří druhů neutrin (F-NEU-06), odhad „kolik nádrž za den zachytí“ a popisky
// ilustrace. Prvky mají třídu .pb (v příběhu jsou vidět jen ony). Snímek je spočítaný: 22 neutrin ze Slunce za den
// (Super-Kamiokande IV), jen v noci (51,7 % doby), směr každého rozmazaný Gaussem 20° (rozlišení asi 25° u elektronu
// 10 MeV plus úhel rozptylu); falešné tečky (radioaktivita, kosmické záření) rovnoměrně, na dvě pravé jedna – odhad.
const CSS = `
#ne-hled { inset: calc(9vh + 14px) 6vw calc(9vh + 74px) 6vw; }
#ne-hled i { position: absolute; width: 46px; height: 46px; border: 0 solid rgba(255, 246, 226, 0.8); }
#ne-hled i:nth-child(1) { left: 0; top: 0; border-width: 2px 0 0 2px; } #ne-hled i:nth-child(2) { right: 0; top: 0; border-width: 2px 2px 0 0; }
#ne-hled i:nth-child(3) { left: 0; bottom: 0; border-width: 0 0 2px 2px; } #ne-hled i:nth-child(4) { right: 0; bottom: 0; border-width: 0 2px 2px 0; }
#ne-hled .kr { position: absolute; left: 50%; top: 50%; width: 22px; height: 22px; margin: -11px 0 0 -11px; }
#ne-hled .kr::before, #ne-hled .kr::after { content: ''; position: absolute; background: rgba(255, 246, 226, 0.7); }
#ne-hled .kr::before { left: 10px; top: 0; width: 2px; height: 22px; } #ne-hled .kr::after { top: 10px; left: 0; height: 2px; width: 22px; }
#ne-hled .cit { position: absolute; left: 14px; bottom: 12px; font-size: 15px; letter-spacing: 0.03em; opacity: 0; transition: opacity 0.5s; }
#ne-hled .cit.on { opacity: 0.92; } #ne-hled .cit b { font-weight: 650; font-variant-numeric: tabular-nums; }
#ne-hled .sip { position: absolute; left: 50%; bottom: 16px; transform: translateX(-50%); text-align: center; font-size: 16px; opacity: 0; transition: opacity 0.5s; }
#ne-hled .sip.on { opacity: 1; animation: neSip 1.3s ease-in-out infinite; } #ne-hled .sip b { display: block; font-size: 30px; line-height: 1; }
@keyframes neSip { 50% { transform: translate(-50%, 8px); } }
#ne-cvak { inset: 0; background: #fff; z-index: 61; transition: opacity 0.55s; }
#ne-foto { right: calc(6vw + 62px); bottom: calc(9vh + 132px); width: 168px; padding: 6px 6px 22px; background: #f4efe4; border-radius: 3px; box-shadow: 0 6px 22px rgba(0,0,0,0.55); transform: rotate(-3deg); color: #2c2418; text-shadow: none; font-size: 11.5px; text-align: center; }
#ne-foto canvas { display: block; width: 100%; height: auto; background: #000; }
#ne-sn { left: 50%; top: calc(9vh + 24px); transform: translateX(-50%); display: flex; gap: 22px; align-items: flex-start; }
#ne-sn .k { text-align: center; } #ne-sn canvas { display: block; border-radius: 4px; box-shadow: 0 0 0 1px rgba(255,240,210,0.25); background: #000; }
#ne-sn .k small { display: block; margin-top: 6px; font-size: 14px; opacity: 0.88; } #ne-sn .k:nth-child(2) { display: none; } #ne-sn.dva .k:nth-child(2) { display: block; }
#ne-sn .pop { display: none; margin-top: 8px; font-size: 16px; font-weight: 600; letter-spacing: 0.02em; } #ne-sn.popisek .pop { display: block; }
#ne-sn.tisk canvas { box-shadow: 0 0 0 9px #f4efe4, 0 0 0 10px #d8cfbf, 0 10px 32px rgba(0,0,0,0.6); }
#ne-sn .dn { display: none; width: min(420px, 80vw); margin: 10px auto 0; } #ne-sn .dn.on { display: block; }
#ne-sn .dn .r { display: flex; align-items: center; gap: 10px; margin: 5px 0; font-size: 15px; } #ne-sn .dn .r span { width: 62px; text-align: left; }
#ne-sn .dn .r i { flex: 1; height: 12px; border-radius: 6px; background: rgba(255,255,255,0.12); overflow: hidden; } #ne-sn .dn .r i u { display: block; height: 100%; background: linear-gradient(90deg, #f6c66a, #fff1c8); }
#ne-sn .dn .r b { width: 58px; text-align: right; font-variant-numeric: tabular-nums; }
#ne-dr { left: 50%; transform: translateX(-50%); bottom: calc(9vh + 92px); text-align: center; }
#ne-dr.on { pointer-events: auto; } #ne-dr .od { display: flex; gap: 10px; justify-content: center; }
#ne-dr button { min-width: 150px; padding: 11px 16px 12px; border-radius: 15px; border: 1px solid rgba(190, 226, 255, 0.55); background: rgba(6, 16, 28, 0.66); color: #eef6ff; font-size: 16px; font-weight: 600; transition: background 0.2s, transform 0.2s, box-shadow 0.3s; }
#ne-dr button.ma { background: rgba(70, 150, 230, 0.9); } #ne-dr button.chci { box-shadow: 0 0 0 3px rgba(150, 210, 255, 0.85); animation: neChci 1.1s ease-in-out infinite; }
@keyframes neChci { 50% { transform: translateY(-3px); } }
#ne-dr .ba { margin: 12px auto 0; width: min(470px, 86vw); height: 14px; border-radius: 7px; background: rgba(255,255,255,0.13); overflow: hidden; } #ne-dr .ba u { display: block; height: 100%; width: 0; background: linear-gradient(90deg, #7cc0ff, #e6f4ff); transition: width 0.9s; }
#ne-dr .po { margin-top: 6px; font-size: 14px; opacity: 0.9; }
#ne-od { left: 50%; bottom: calc(9vh + 92px); transform: translateX(-50%); text-align: center; }
#ne-od.on { pointer-events: auto; } #ne-od .od { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
#ne-od button { min-width: 132px; padding: 12px 16px 13px; border-radius: 16px; border: 1px solid rgba(255, 236, 190, 0.55); background: rgba(22, 12, 4, 0.62); color: #fff4dc; font-size: 18px; font-weight: 600; }
#ne-od button:hover, #ne-od button:focus-visible { background: rgba(214, 130, 24, 0.85); outline: none; }
#ne-od.vybrano button { opacity: 0.25; pointer-events: none; } #ne-od.vybrano button.ja { opacity: 1; background: rgba(226, 142, 30, 0.95); }
#ne-od .vy { margin-top: 10px; font-size: 18px; font-weight: 600; min-height: 24px; }
#ne-ilu { right: calc(6vw + 12px); top: calc(9vh + 26px); font-size: 13px; letter-spacing: 0.08em; text-transform: uppercase; opacity: 0; }
#ne-ilu.on { opacity: 0.7; }
#ne-mi { left: calc(6vw + 18px); top: calc(9vh + 30px); } #ne-mi b { display: block; font-size: clamp(20px, 2.1vw, 30px); font-weight: 650; } #ne-mi small { font-size: 14px; opacity: 0.85; }
.ne-st { position: fixed; left: 0; top: 0; z-index: 57; font-size: 13.5px; white-space: nowrap; transform: translate(-50%, -140%); color: #f2f6ff; text-shadow: 0 1px 3px #000, 0 0 10px #000; transition: opacity 0.5s; opacity: 0; pointer-events: none; }
.ne-st.on { opacity: 0.95; }
`;
const ZA_DEN = 65443 / 2970 /* SK-IV: neutrin ze Slunce za den */,
  NOC = 1536 / 2970 /* podíl doby, kdy je v Kamioce Slunce pod obzorem (živá doba noc / celkem, SK-IV) */,
  ZA_NOC = ZA_DEN * NOC,
  SIG = 20 /* rozmazání směru, ° */,
  POLE = 60 /* snímek ±60° kolem Slunce */,
  FAL = 0.5 /* falešných teček na jednu pravou v poli snímku (odhad) */,
  OCEK = 5.25 / 2.336 /* kolikrát víc teček mělo být (SNO: všechny druhy / Super-K) */,
  /* podíl elektronových změřil SNO (2013); zbytek je napůl mionových a tauonových – zjednodušení: úhel směšování θ23 je
     blízko 45° a přesně se zatím měří (sin²θ23 asi 0,47 až 0,57, T2K, NOvA, globální fity) */
  DRUHY = [0.317, 0.3415, 0.3415],
  MAX_NOCI = 500;

function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}
/* body snímku (ve stupních od Slunce): pravé (Gauss) a falešné (rovnoměrně) – spočítané jednou */
function body() {
  const r = rng(20271221),
    g = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r()),
    n = Math.ceil(MAX_NOCI * ZA_NOC * OCEK),
    nf = Math.ceil(MAX_NOCI * ZA_NOC * FAL),
    P = new Float32Array(n * 2),
    F = new Float32Array(nf * 2);
  for (let k = 0; k < n; k++) {
    let x, y;
    do {
      x = g() * SIG;
      y = g() * SIG;
    } while (Math.abs(x) > POLE || Math.abs(y) > POLE);
    P[k * 2] = x;
    P[k * 2 + 1] = y;
  }
  for (let k = 0; k < nf; k++) {
    F[k * 2] = (r() * 2 - 1) * POLE;
    F[k * 2 + 1] = (r() * 2 - 1) * POLE;
  }
  return { P, F };
}
const hladce = (u) => u * u * (3 - 2 * u);
const tis = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');

export function createNeutrinaHud(S, ilu) {
  if (!document.getElementById('ne-css')) {
    const st = document.createElement('style');
    st.id = 'ne-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const el = (id, tag = 'div') => {
    const x = document.createElement(tag);
    x.id = id;
    x.className = 'pb';
    document.body.appendChild(x);
    return x;
  };
  const mk = (rod, tag, cls, txt) => {
    const x = document.createElement(tag);
    if (cls) x.className = cls;
    if (txt) x.textContent = txt;
    rod.appendChild(x);
    return x;
  };
  /* hledáček */
  const hled = el('ne-hled');
  for (let k = 0; k < 4; k++) mk(hled, 'i');
  mk(hled, 'div', 'kr');
  const cit = mk(hled, 'div', 'cit'),
    sip = mk(hled, 'div', 'sip');
  const cvak = el('ne-cvak'),
    foto = el('ne-foto'),
    fotoC = mk(foto, 'canvas'),
    fotoT = mk(foto, 'div', '', '');
  fotoC.width = 312;
  fotoC.height = 234;
  /* snímek */
  const sn = el('ne-sn'),
    k1 = mk(sn, 'div', 'k'),
    c1 = mk(k1, 'canvas'),
    l1 = mk(k1, 'small'),
    k2 = mk(sn, 'div', 'k'),
    c2 = mk(k2, 'canvas'),
    l2 = mk(k2, 'small', '', 'jak měl vypadat'),
    pop = mk(k1, 'div', 'pop', 'Slunce o půlnoci · expozice 500 nocí · foceno skrz podlahu'),
    /* noc × den pod snímkem (patří k němu, nesmí ho překrýt) */
    dn = mk(k1, 'div', 'dn');
  const dr = el('ne-dr'),
    od = el('ne-od'),
    ilT = el('ne-ilu'),
    mi = el('ne-mi');
  ilT.textContent = 'ilustrace';
  /* stav */
  const N = {
    nNoci: 0,
    a: 0,
    b: 0,
    t0: 0,
    za: 0,
    sila: 1 /* kolik teček očekávaného snímku (slábnutí: 1 → 1/OCEK) */,
    silaA: 1,
    silaB: 1,
    silaT: 0,
    falDo: 0 /* do kdy zvýraznit falešné */,
    meritkoOn: false,
    nDruhu: 0 /* kolik druhů zapnuto (0 = snímek Super-K) */,
    zmena: true,
    tip: -1,
  };
  let B = null,
    strana = 0,
    ceka = null;
  const velikost = () => {
    const s = Math.round(Math.min(innerHeight * 0.5, innerWidth * (sn.classList.contains('dva') ? 0.34 : 0.44), 520));
    if (s !== strana) {
      strana = s;
      const pr = Math.min(2, devicePixelRatio || 1);
      for (const c of [c1, c2]) {
        c.width = c.height = Math.round(s * pr);
        c.style.width = c.style.height = s + 'px';
      }
      N.zmena = true;
    }
  };
  /* nakreslit snímek: nNoci, násobek pravých teček, jas */
  function kresli(c, noci, nasob, sila, falesne) {
    B = B || body();
    const x = c.getContext('2d'),
      W = c.width,
      h = W / 2,
      kk = h / POLE,
      r = Math.max(1, W / 300);
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = '#000';
    x.fillRect(0, 0, W, W);
    x.globalCompositeOperation = 'lighter';
    const np = Math.min(B.P.length / 2, Math.floor(noci * ZA_NOC * nasob)),
      nf = Math.min(B.F.length / 2, Math.floor(noci * ZA_NOC * FAL));
    x.fillStyle = `rgba(255, 234, 196, ${(0.5 * sila).toFixed(3)})`;
    for (let k = 0; k < np; k++) x.fillRect(h + B.P[k * 2] * kk - r, h - B.P[k * 2 + 1] * kk - r, 2 * r, 2 * r);
    x.fillStyle = falesne ? 'rgba(110, 180, 255, 0.85)' : 'rgba(255, 234, 196, 0.5)';
    for (let k = 0; k < nf; k++) x.fillRect(h + B.F[k * 2] * kk - r, h - B.F[k * 2 + 1] * kk - r, 2 * r, 2 * r);
    return np + nf;
  }
  function meritko(c) {
    const x = c.getContext('2d'),
      W = c.width,
      h = W / 2,
      rs = Math.max(1.5, (0.2666 / POLE) * h);
    x.globalCompositeOperation = 'source-over';
    x.strokeStyle = '#9fd4ff';
    x.lineWidth = Math.max(1.5, W / 340);
    x.beginPath();
    x.arc(h, h, rs + 1, 0, 2 * Math.PI);
    x.stroke();
    x.beginPath();
    x.moveTo(h + rs + 4, h - rs - 4);
    x.lineTo(h + W * 0.17, h - W * 0.17);
    x.stroke();
    x.fillStyle = '#d8eeff';
    x.font = `${Math.round(W / 26)}px sans-serif`;
    x.fillText('skutečné Slunce', h + W * 0.175, h - W * 0.18);
  }
  N.krok = (now) => {
    const nc = N.za > 0 ? N.a + (N.b - N.a) * hladce(Math.min(1, (now - N.t0) / N.za)) : N.b,
      /* noci rostou logaritmicky (první noc je vidět, pět set nocí proletí) */
      noci =
        N.za > 0
          ? Math.exp(
              Math.log(N.a + 1) + (Math.log(N.b + 1) - Math.log(N.a + 1)) * hladce(Math.min(1, (now - N.t0) / N.za))
            ) - 1
          : nc,
      sila = N.silaT > 0 ? N.silaA + (N.silaB - N.silaA) * hladce(Math.min(1, (now - N.silaT) / 2600)) : N.silaB,
      fal = now < N.falDo;
    if (sn.classList.contains('on')) {
      velikost();
      if (N.zmena || Math.abs(noci - N.nNoci) > 1e-3 || sila !== N.sila || fal !== N.fal) {
        N.nNoci = noci;
        N.sila = sila;
        N.fal = fal;
        N.zmena = false;
        const zl = N.nDruhu ? DRUHY.slice(0, N.nDruhu).reduce((a, b) => a + b, 0) * OCEK : 1;
        const n = kresli(c1, noci, zl, 1, fal);
        if (N.meritkoOn) meritko(c1);
        if (sn.classList.contains('dva')) kresli(c2, noci, OCEK * sila, 1, false);
        cit.textContent = '';
        mk(cit, 'span', '', 'noci ');
        mk(cit, 'b', '', tis(noci));
        mk(cit, 'span', '', ' · tečky ');
        mk(cit, 'b', '', tis(n));
      }
    }
    /* popisky ilustrace podle polohy bodů na obrazovce */
    const I = ilu && ilu();
    for (const s of stitky)
      if (s.on) {
        const p = I && I.naObrazovce(s.bod());
        s.e.classList.toggle('on', !!p);
        if (p) s.e.style.transform = `translate(${p[0]}px, ${p[1]}px) translate(-50%, -140%)`;
      } else s.e.classList.remove('on');
  };
  /* ---- hledáček ---- */
  N.hledacek = (on) => {
    hled.classList.toggle('on', !!on);
    if (!on) {
      sip.classList.remove('on');
      cit.classList.remove('on');
    }
  };
  N.hledacekOn = () => hled.classList.contains('on');
  N.sipka = (txt) => {
    sip.textContent = '';
    if (!txt) return sip.classList.remove('on');
    mk(sip, 'b', '', '↓');
    mk(sip, 'span', '', txt);
    sip.classList.add('on');
  };
  N.cvak = (rychle) => {
    sip.classList.remove('on');
    if (!rychle) {
      cvak.style.transition = 'none';
      cvak.style.opacity = '0.92';
      cvak.classList.add('on');
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          cvak.style.transition = '';
          cvak.style.opacity = '';
          cvak.classList.remove('on');
        })
      );
    }
    N.foto('cerna');
  };
  N.foto = (co) => {
    const x = fotoC.getContext('2d');
    if (!co) return foto.classList.remove('on');
    x.fillStyle = '#000';
    x.fillRect(0, 0, fotoC.width, fotoC.height);
    fotoT.textContent = co === 'cerna' ? 'půlnoc, skrz podlahu' : 'Slunce o půlnoci';
    foto.classList.add('on');
  };
  /* ---- snímek z teček ---- */
  N.snimek = (on) => {
    sn.classList.toggle('on', !!on);
    cit.classList.toggle('on', !!on);
    if (!on) sn.classList.remove('dva', 'popisek', 'tisk');
    l1.textContent = 'neutrina ze Slunce, ±60°';
    N.zmena = true;
  };
  N.noci = (n, za = 0) => {
    N.a = N.za > 0 ? N.nNoci : N.b;
    N.b = n;
    N.t0 = performance.now();
    N.za = za;
    N.zmena = true;
  };
  N.falesne = () => {
    N.falDo = performance.now() + 3200;
    N.zmena = true;
  };
  N.meritkoSlunce = (on) => {
    N.meritkoOn = on;
    N.zmena = true;
  };
  N.ocekavani = (on) => {
    sn.classList.toggle('dva', !!on);
    l1.textContent = on ? 'změřeno' : 'neutrina ze Slunce, ±60°';
    N.zmena = true;
  };
  N.slabne = (na, rychle) => {
    N.silaA = N.sila;
    N.silaB = na;
    N.silaT = rychle ? 0 : performance.now();
    l2.textContent = na < 1 ? 'kdyby jádro hřálo méně' : 'jak měl vypadat';
    N.zmena = true;
  };
  N.OCEK = OCEK;
  N.popisek = (on) => sn.classList.toggle('popisek', !!on);
  N.snimekVidet = () => sn.classList.contains('on');
  N.tisk = (on) => sn.classList.toggle('tisk', !!on);
  N.nocDen = (on) => {
    dn.textContent = '';
    dn.classList.toggle('on', !!on);
    if (!on) return;
    for (const [t, v] of [
      ['v noci', 103.2],
      ['ve dne', 100],
    ]) {
      const r = mk(dn, 'div', 'r');
      mk(r, 'span', '', t);
      mk(mk(r, 'i'), 'u').style.width = (v / 1.05).toFixed(1) + '%';
      mk(r, 'b', '', v === 100 ? '100 %' : '103 %');
    }
  };
  /* ---- přepínač tří druhů ---- */
  const JM = ['elektronová', 'mionová', 'tauonová'];
  N.druhy = (k, cekat) => {
    dr.textContent = '';
    if (k === 0) {
      N.nDruhu = 0;
      N.zmena = true;
      return Promise.resolve(dr.classList.remove('on'));
    }
    const o = mk(dr, 'div', 'od'),
      ba = mk(mk(dr, 'div', 'ba'), 'u'),
      po = mk(dr, 'div', 'po');
    const nastav = (n) => {
      N.nDruhu = n;
      N.zmena = true;
      [...o.children].forEach((b, i) => b.classList.toggle('ma', i < n));
      const p = DRUHY.slice(0, n).reduce((a, b) => a + b, 0);
      ba.style.width = (p * 100).toFixed(1) + '%';
      if (N.onDruhy) N.onDruhy(n, p);
      po.textContent =
        n === 3
          ? 'všechny tři druhy: 100 % (SNO, 2002)'
          : n === 1
            ? `jen elektronová: ${Math.round(p * 100)} % (SNO)`
            : `${Math.round(p * 100)} % (mionová a tauonová napůl – přesné dělení se zatím měří)`;
    };
    JM.forEach((t, i) => {
      const b = mk(o, 'button', '', t);
      b.type = 'button';
      b.onclick = () => ceka && ceka.k === i + 1 && ceka.hotovo();
    });
    dr.classList.add('on');
    nastav(Math.max(0, k - 1));
    if (!cekat) return Promise.resolve(nastav(k));
    o.children[k - 1].classList.add('chci');
    return new Promise((ok) => {
      const t = setTimeout(() => ceka && ceka.hotovo(), 14000);
      ceka = {
        k,
        hotovo() {
          clearTimeout(t);
          ceka = null;
          o.children[k - 1].classList.remove('chci');
          nastav(k);
          ok();
        },
      };
    });
  };
  /* ---- odhad: kolik nádrž za den zachytí ---- */
  const MOZ = ['milion', 'tisíc', 'sto', 'dvacet'];
  N.odhad = (rychle) => {
    od.textContent = '';
    od.classList.remove('vybrano');
    const o = mk(od, 'div', 'od'),
      vy = mk(od, 'div', 'vy');
    MOZ.forEach((t, i) => {
      const b = mk(o, 'button', '', t);
      b.type = 'button';
      b.onclick = () => ceka && ceka.odhad && ceka.hotovo(i);
    });
    od.classList.add('on');
    if (rychle) return Promise.resolve();
    return new Promise((ok) => {
      const t = setTimeout(() => ceka && ceka.hotovo(-1), 20000);
      ceka = {
        odhad: true,
        hotovo(i) {
          clearTimeout(t);
          ceka = null;
          N.tip = i;
          if (i >= 0) {
            od.classList.add('vybrano');
            o.children[i].classList.add('ja');
            vy.textContent = 'tvůj tip: ' + MOZ[i];
          }
          ok();
        },
      };
    });
  };
  N.odhadVysledek = () => {
    const vy = od.querySelector('.vy');
    if (!od.classList.contains('on')) N.odhad(true);
    const v = od.querySelector('.vy');
    v.textContent = (N.tip >= 0 ? 'tvůj tip: ' + MOZ[N.tip] + ' · ' : '') + 'skutečnost: asi 22 za den';
    return vy;
  };
  N.odhadZavri = () => {
    if (ceka && ceka.odhad) ceka.hotovo(-1);
    od.classList.remove('on');
  };
  N.ceka = () => !!ceka;
  N.preskoc = () => ceka && ceka.hotovo(-1);
  /* ---- popisky ilustrace a místa ---- */
  const stitky = [];
  N.stitek = (txt, bod) => {
    const e = document.createElement('div');
    e.className = 'pb ne-st';
    e.textContent = txt;
    document.body.appendChild(e);
    const s = { e, bod, on: true };
    stitky.push(s);
    return s;
  };
  N.stitkyPryc = () => {
    for (const s of stitky.splice(0)) s.e.remove();
  };
  N.ilustrace = (on) => ilT.classList.toggle('on', !!on);
  N.misto = (nadpis, pod) => {
    mi.textContent = '';
    if (!nadpis) return mi.classList.remove('on');
    mk(mi, 'b', '', nadpis);
    mk(mi, 'small', '', pod || '');
    mi.classList.add('on');
    clearTimeout(N.tMi);
    N.tMi = setTimeout(() => mi.classList.remove('on'), 7000);
  };
  N.cisto = () => {
    if (ceka) ceka.hotovo(-1);
    N.hledacek(false);
    N.snimek(false);
    N.foto(null);
    N.nocDen(false);
    N.druhy(0);
    N.odhadZavri();
    N.ilustrace(false);
    N.misto(null);
    N.stitkyPryc();
    N.meritkoOn = false;
    N.silaA = N.silaB = N.sila = 1;
    N.silaT = 0;
    N.a = N.b = N.nNoci = 0;
    N.za = 0;
    N.tip = -1;
  };
  return N;
}

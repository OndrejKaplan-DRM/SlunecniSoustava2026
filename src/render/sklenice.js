// Soustava 200 – litr středu Slunce (3.1, F-SLU-07). Obyčejná zavařovačka na kuchyňské váze v bílém světle jádra: světlo
// svítí ze všech stran stejně, proto tu nic nevrhá stín a tvary drží jen obrys (sklo, smalt). Hodnoty ukazují přístroje
// v rozhraní (ui/pribehy/pribeh_hud.js, ui/nitro.js), tady se jen hýbe ručička váhy, hladina a deska. Vlastní kresba z kódu.
import * as THREE from 'three';
import { prednacti } from './pribehy/obrazky.js';

const hl = (u) => u * u * (3 - 2 * u),
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const VS = /* glsl */ `varying vec3 vN; varying vec3 vV; varying vec2 vUv; varying vec3 vO;
void main(){ vUv = uv; vO = position; vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }`;
const NO = /* glsl */ `float h31(vec3 p){ p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
/* 3.2: předměty stojí v pomyslném světlém ateliéru – odráží se v nich okno se čtyřmi tabulkami vlevo, svislý pruh světla vpravo
   a stůl pod nimi. Odraz se počítá z normály, takže smalt, sklo i kov působí jako skutečné, bez mapy okolí a bez zpomalení */
const ATELIER = /* glsl */ `
float okno(vec3 r){ vec2 p = r.xy / max(0.22, r.z + 0.55) - vec2(-0.50, 0.55), q = abs(p); float o = smoothstep(0.34, 0.31, q.x) * smoothstep(0.40, 0.37, q.y); return o * smoothstep(0.010, 0.030, q.x) * smoothstep(0.010, 0.030, q.y - 0.02); }
float pruh(vec3 r){ float x = r.x / max(0.2, r.z + 0.6); return smoothstep(0.10, 0.04, abs(x - 0.92)) * smoothstep(-0.55, -0.2, r.y) * smoothstep(0.95, 0.6, r.y); }
`;
/* smalt, kov, papír: barva, obrysy ztmavené, odlesk ateliéru; uKov 0–1 */
const FS_M = /* glsl */ `uniform vec3 uC; uniform float uKov; uniform float uA; uniform sampler2D tT; uniform float uTx; varying vec3 vN; varying vec3 vV; varying vec2 vUv; varying vec3 vO; ${ATELIER}
void main(){ vec3 n = normalize(gl_FrontFacing ? vN : -vN); float f = max(dot(n, vV), 0.0), o = pow(1.0 - f, 2.6); vec3 c = uC; float a = uA;
  if (uTx > 0.5) { vec4 t = texture2D(tT, vUv); c = mix(c, t.rgb, t.a); }
  vec3 r = reflect(-vV, n); float w = okno(r), p = pruh(r), dif = 0.62 + 0.30 * n.y + 0.22 * max(0.0, -n.x * 0.6 + n.z * 0.4);
  vec3 smalt = c * dif * (1.0 - 0.45 * o); smalt += (0.05 + 0.60 * o) * vec3(0.92, 0.95, 1.0) * smoothstep(-0.3, 0.9, r.y); smalt += vec3(1.0) * (w * (0.34 + 0.4 * o) + p * 0.22) * (1.0 - uTx);
  float pas = 0.5 + 0.5 * sin(r.y * 5.2 + r.x * 1.6); vec3 kov = c * (0.30 + 0.85 * pas * pas + 0.35 * smoothstep(0.1, 0.8, r.y)) + vec3(1.0, 0.96, 0.88) * (w * 0.75 + p * 0.55); kov *= 1.0 - 0.35 * o;
  gl_FragColor = vec4(mix(smalt, kov, uKov), a); }`;
/* sklo: skoro neviditelné uprostřed, na okraji zelenošedé s dvojitou hranou tloušťky, okno a pruh v odlesku */
const FS_S = /* glsl */ `uniform float uA; uniform float uPln; varying vec3 vN; varying vec3 vV; varying vec3 vO; ${ATELIER}
void main(){ vec3 n = normalize(gl_FrontFacing ? vN : -vN); float f = max(dot(n, vV), 0.0), o = pow(1.0 - f, 3.0);
  vec3 r = reflect(-vV, n); float w = okno(r), p = pruh(r), hr = smoothstep(0.40, 0.34, f) * smoothstep(0.20, 0.30, f);
  if (!gl_FrontFacing) { w = 0.0; p *= 0.4; }
  vec3 c = mix(vec3(0.70, 0.82, 0.82), vec3(0.13, 0.25, 0.27), o); c = mix(c, vec3(0.86, 0.95, 0.95), hr * 0.8); float l = clamp(w * 0.62 + p * 0.55, 0.0, 1.0); c = mix(c, vec3(1.0), l);
  gl_FragColor = vec4(c, clamp(0.05 + 0.86 * o + 0.16 * hr + l * (0.85 - 0.25 * uPln), 0.0, 1.0) * uA); }`;
const FS_P = /* glsl */ `uniform float uT; uniform float uA; uniform float uHl; varying vec3 vN; varying vec3 vV; varying vec3 vO; ${NO}
void main(){ if (vO.y > uHl) discard; vec3 n = normalize(gl_FrontFacing ? vN : -vN); float f = max(dot(n, vV), 0.0);
  vec3 q = vO * 3.6 + vec3(20.0, 30.0 - uT * 0.30, 20.0 + uT * 0.11); float a = n3(q + 1.5 * n3(q * 0.9 + uT * 0.19)), b = n3(q * 2.6 + 3.1), v = 1.0 - abs(2.0 * a - 1.0);
  vec3 c = mix(vec3(0.98, 0.47, 0.03), vec3(1.0, 0.70, 0.12), smoothstep(0.15, 0.62, a * 0.7 + b * 0.3)); c = mix(c, vec3(1.0, 0.93, 0.62), smoothstep(0.80, 0.99, v) * (0.45 + 0.55 * b)); c = mix(c, vec3(1.0, 0.88, 0.45), 0.55 * pow(f, 3.0)); c = mix(c, vec3(0.93, 0.36, 0.02), pow(1.0 - f, 2.6) * 0.8);
  float kr = smoothstep(0.03, 0.0, uHl - vO.y); c = mix(c, vec3(1.0, 0.95, 0.7), kr * 0.8); gl_FragColor = vec4(c, uA); }`;
const FS_Z = /* glsl */ `varying vec2 vUv; uniform float uA; uniform vec3 uC; void main(){ vec2 q = vUv * 2.0 - 1.0; float r = dot(q, q); gl_FragColor = vec4(uC, exp(-r * 4.0) * smoothstep(1.0, 0.5, r) * uA); }`;

const platno = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 4;
  return t;
};
const pismo = (px, tuc = 700) => `${tuc} ${px}px "S200 Ikony", "Baloo 2", system-ui, sans-serif`;

export function createSklenice() {
  const scena = new THREE.Scene(),
    kam = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
  kam.position.set(0, 0.42, 6.2);
  kam.lookAt(0, 0.2, 0);
  const mat = (fs, u, x) =>
    new THREE.ShaderMaterial(
      Object.assign(
        {
          uniforms: Object.assign({ uA: { value: 1 } }, u),
          vertexShader: VS,
          fragmentShader: fs,
          transparent: true,
          side: THREE.DoubleSide,
        },
        x || {}
      )
    );
  const M = (c, kov = 0, t = null) =>
    mat(FS_M, {
      uC: { value: new THREE.Color(c).convertLinearToSRGB() },
      uKov: { value: kov },
      tT: { value: t },
      uTx: { value: t ? 1 : 0 },
    });
  const lathe = (P, n = 64) =>
    new THREE.LatheGeometry(
      P.map(([x, y]) => new THREE.Vector2(x, y)),
      n
    );
  const pridej = (kam2, g, m, x = 0, y = 0, z = 0, ro = 0) => {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.renderOrder = ro;
    kam2.add(o);
    return o;
  };
  /* ---- sklenice: vnější sklo, obsah, víčko, štítek ---- */
  const PROF = [
    [0.0, 0.0],
    [0.36, 0.0],
    [0.425, 0.03],
    [0.445, 0.09],
    [0.445, 0.86],
    [0.43, 0.95],
    [0.365, 1.04],
    [0.345, 1.08],
    [0.345, 1.17],
  ];
  const gSklo = lathe(PROF, 72),
    gObsah = lathe(PROF.map(([x, y]) => [Math.max(0, x - 0.03), 0.03 + y * 0.96]).concat([[0, 1.15]]), 56),
    gVicko = lathe(
      [
        [0.0, 1.245],
        [0.34, 1.245],
        [0.372, 1.225],
        [0.376, 1.1],
        [0.366, 1.085],
        [0.35, 1.085],
      ],
      72
    ),
    gStitek = new THREE.CylinderGeometry(0.449, 0.449, 0.4, 40, 1, true, -0.78, 1.56);
  const stitek = (radky) =>
    platno(512, 270, (g, w, h) => {
      g.fillStyle = '#f7f1de';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#3d6b4a';
      g.lineWidth = 9;
      g.strokeRect(14, 14, w - 28, h - 28);
      g.textAlign = 'center';
      for (const [t, px, y, b, sk] of radky) {
        g.fillStyle = b;
        g.font = pismo(px, 700);
        const sir = g.measureText(t).width;
        if (sir > w - 84)
          g.font = pismo((px * (w - 84)) / sir, 700); /* 3.2: delší nápis se zmenší, ať nepřeteče rámeček */
        g.fillText(t, w / 2, y);
        if (sk) {
          const q = g.measureText(t).width / 2 + 12;
          g.strokeStyle = '#b3261e';
          g.lineWidth = 8;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(w / 2 - q, y - px * 0.2);
          g.lineTo(w / 2 + q, y - px * 0.42);
          g.stroke();
        }
      }
    });
  const T1 = stitek([
      ['OKURKY', 92, 135, '#2f6b3f'],
      ['1 litr', 60, 215, '#3a3a3a'],
    ]),
    T2 = stitek([
      ['OKURKY', 58, 92, '#2f6b3f', 1],
      ['střed Slunce', 76, 168, '#8a3b00'],
      ['1 litr', 54, 226, '#3a3a3a'],
    ]),
    T3 = stitek([
      ['člověk', 84, 135, '#0d4a78'],
      ['1 litr', 60, 215, '#3a3a3a'],
    ]);
  function sklenka(tex, lid) {
    const g = new THREE.Group(),
      sk = mat(FS_S, { uPln: { value: 0 } }, { depthWrite: false }),
      ob = mat(FS_P, { uT: { value: 0 }, uHl: { value: -1 } }, { depthWrite: false, side: THREE.FrontSide }),
      vi = M('#c9a24a', 1),
      st = M('#f7f1de', 0, tex);
    const zar = mat(
      FS_Z,
      { uC: { value: new THREE.Vector3(1.0, 0.66, 0.16) } },
      { depthWrite: false, depthTest: false }
    );
    const oz = pridej(g, new THREE.PlaneGeometry(3.0, 3.0), zar, 0, 0.58, -0.2, 1);
    const mo = pridej(g, gObsah, ob, 0, 0, 0, 2);
    let pos = null;
    if (lid === 'clovek') {
      /* skleněná postava s teplem uvnitř (3.2, tools/ilustrace/predmety.py) */
      const t = new THREE.Texture();
      t.colorSpace = THREE.NoColorSpace;
      prednacti('p01_clovek').then(([im]) => im && ((t.image = im), (t.needsUpdate = true)));
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(0.5, 1.0),
        new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })
      );
      m.position.set(0, 0.53, 0);
      m.renderOrder = 2;
      g.add(m);
      pos = m;
    }
    const ms = pridej(g, gSklo, sk, 0, 0, 0, 4),
      mv = pridej(g, gVicko, vi, 0, 0, 0, 3),
      me = pridej(g, gStitek, st, 0, lid === 'clovek' ? 0.0 : 0.44, 0, 5);
    if (lid === 'clovek') me.visible = false;
    scena.add(g);
    return { g, sk, ob, vi, st, zar, oz, mo, ms, mv, me, pos };
  }
  const J = sklenka(T1);
  let C = null; /* druhá sklenice (člověk) až při srovnání */

  /* ---- kuchyňská váha ---- */
  const cif = platno(512, 512, (g, w) => {
    const c = w / 2;
    g.fillStyle = '#fffdf4';
    g.beginPath();
    g.arc(c, c, c - 4, 0, 7);
    g.fill();
    g.strokeStyle = '#9c2b20';
    g.lineWidth = 12;
    g.beginPath();
    g.arc(c, c, c - 14, 0, 7);
    g.stroke();
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2 - Math.PI / 2,
        d = i % 5 === 0 ? 46 : 24;
      g.strokeStyle = '#2a2320';
      g.lineWidth = i % 5 === 0 ? 8 : 4;
      g.beginPath();
      g.moveTo(c + Math.cos(a) * (c - 32), c + Math.sin(a) * (c - 32));
      g.lineTo(c + Math.cos(a) * (c - 32 - d), c + Math.sin(a) * (c - 32 - d));
      g.stroke();
    }
    g.fillStyle = '#2a2320';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      g.font = pismo(42, 700);
      g.fillText(String(i * 20), c + Math.cos(a) * (c - 116), c + Math.sin(a) * (c - 116) + 4);
    }
    g.font = pismo(36, 600);
    g.fillText('kg', c, c + 74);
  });
  const telo = new THREE.Shape();
  telo.moveTo(-0.62, -0.95);
  telo.lineTo(0.62, -0.95);
  telo.quadraticCurveTo(0.7, -0.95, 0.69, -0.86);
  telo.lineTo(0.5, -0.13);
  telo.quadraticCurveTo(0.48, -0.06, 0.4, -0.06);
  telo.lineTo(-0.4, -0.06);
  telo.quadraticCurveTo(-0.48, -0.06, -0.5, -0.13);
  telo.lineTo(-0.69, -0.86);
  telo.quadraticCurveTo(-0.7, -0.95, -0.62, -0.95);
  const gT = new THREE.ExtrudeGeometry(telo, {
    depth: 0.62,
    bevelEnabled: true,
    bevelSize: 0.035,
    bevelThickness: 0.035,
    bevelSegments: 4,
    curveSegments: 16,
  });
  gT.translate(0, 0, -0.31);
  const gC = new THREE.CircleGeometry(0.335, 56),
    gN = new THREE.CylinderGeometry(0.1, 0.12, 0.12, 24),
    gD = lathe(
      [
        [0, 0.03],
        [0.5, 0.03],
        [0.6, 0.085],
        [0.615, 0.1],
        [0.6, 0.075],
        [0.5, 0.005],
        [0, 0.005],
      ],
      64
    ),
    rucT = new THREE.Shape();
  rucT.moveTo(-0.014, -0.07);
  rucT.lineTo(0.014, -0.07);
  rucT.lineTo(0.005, 0.27);
  rucT.lineTo(-0.005, 0.27);
  const gR = new THREE.ShapeGeometry(rucT),
    gS = new THREE.CircleGeometry(0.028, 24);
  function vahaZ(barva) {
    const V = new THREE.Group(),
      mT = M(barva),
      mD = M('#f2ead6'),
      mC = M('#fffdf4', 0, cif),
      mR = M('#1f1a18'),
      mK = M('#d9d4c8', 1);
    pridej(V, gT, mT, 0, 0, 0, 1);
    pridej(V, gC, mC, 0, -0.52, 0.352, 2);
    const deska = new THREE.Group();
    pridej(deska, gN, mK, 0, -0.02, 0, 1);
    pridej(deska, gD, mD, 0, 0.02, 0, 1);
    V.add(deska);
    const ruc = pridej(V, gR, mR, 0, -0.52, 0.362, 3);
    pridej(V, gS, mR, 0, -0.52, 0.364, 4);
    scena.add(V);
    return { V, deska, ruc, mats: [mT, mD, mC, mR, mK] };
  }
  const A = vahaZ('#c8452f');
  let B = null;

  const D = {
    on: false,
    t: 0,
    vaha: 0 /* kg na ručičce */,
    vCil: 0,
    hl: 0,
    hlCil: 0,
    prijezd: 0,
    pCil: 1,
    srov: 0,
    sCil: 0,
    vic: 1,
    vicCil: 1,
    a: 0,
    aCil: 1,
    r: [0.11, 0.2],
    rC: [0.11, 0.2],
  };
  const KOTVY = { vicko: [0, 1.15], cifernik: [0, -0.52], stred: [0, 0.55], druha: [1.55, 0.55] };
  const v3 = new THREE.Vector3();
  let W0 = 1,
    H0 = 1,
    tPopis = null;
  const S = {
    vytahni(rychle) {
      D.on = true;
      D.pCil = D.aCil = 1;
      D.vCil = D.vaha = 0.4;
      if (rychle) D.prijezd = D.a = 1;
      J.st.uniforms.tT.value = T1;
      D.vlastni = false;
    },
    napln(rychle) {
      D.hlCil = 1;
      if (rychle) D.hl = 1;
      D.vicCil = 0;
      D.vicT = rychle ? -9 : D.t;
      if (rychle) D.vic = 1;
      if (!D.vlastni) J.st.uniforms.tT.value = T2;
    },
    /* vlastní štítek: odkud litr je */
    popis(text) {
      if (tPopis) tPopis.dispose(); /* vlastní štítek je vždy jen jeden, jinak by po každém nabrání zůstala textura */
      tPopis = J.st.uniforms.tT.value = stitek([
        ['OKURKY', 52, 84, '#2f6b3f', 1],
        [text, text.length > 16 ? 48 : 70, 160, '#8a3b00'],
        ['1 litr', 50, 224, '#3a3a3a'],
      ]);
      D.vlastni = true;
    },
    vaha(kg, rychle) {
      D.vCil = kg;
      if (rychle) D.vaha = kg;
    },
    srovnani(on, rychle) {
      if (on && !C) {
        C = sklenka(T3, 'clovek');
        C.ob.uniforms.uHl.value = -1;
        C.zar.uniforms.uC.value.set(0.35, 0.68, 0.95);
        B = vahaZ('#3f7fa8');
      }
      D.sCil = on ? 1 : 0;
      if (rychle) D.srov = D.sCil;
    },
    zhasni() {
      D.aCil = 0;
    },
    /* volné pásmo obrazu: podíl výšky nahoře a dole, který patří titulkům, posuvníku nebo panelu */
    ram(a, b, rychle) {
      D.rC = [a, b];
      if (rychle) D.r = [a, b];
    },
    vypni() {
      Object.assign(D, {
        on: false,
        prijezd: 0,
        hl: 0,
        hlCil: 0,
        vaha: 0,
        vCil: 0,
        srov: 0,
        sCil: 0,
        a: 0,
        aCil: 1,
        vic: 1,
        r: [0.11, 0.2],
        rC: [0.11, 0.2],
      });
    },
    viditelna: () => D.on,
    zahrej: (renderer) => renderer.compile(scena, kam),
    stav: () => ({ on: D.on, hl: D.hl, vaha: D.vaha, srov: D.srov }),
    /* kolik bodů CSS má jednotka scény ve vzdálenosti sklenice */
    bodu: () => H0 / (2 * Math.tan((kam.fov * Math.PI) / 360) * Math.max(0.1, kam.position.z)),
    /* poloha kotvy na obrazovce v bodech CSS (pro popisky přístrojů) */
    kotva(jm) {
      const k = KOTVY[jm] || KOTVY.stred;
      v3.set(k[0] + (jm === 'druha' ? 0 : scena.position.x), k[1], 0.4);
      if (jm === 'druha') v3.x = (C ? C.g.position.x : 1.5) + scena.position.x;
      v3.project(kam);
      return [((v3.x + 1) / 2) * W0, ((1 - v3.y) / 2) * H0];
    },
    kresli(renderer, W, H, dt) {
      W0 = W;
      H0 = H;
      D.t += dt;
      const s = (a, b, r) => a + (b - a) * Math.min(1, dt * r);
      D.prijezd = Math.min(1, D.prijezd + dt / 1.5);
      D.a = s(D.a, D.aCil, 3.2);
      if (D.aCil === 0 && D.a < 0.02) return S.vypni();
      D.hl = s(D.hl, D.hlCil, 1.9);
      D.srov = s(D.srov, D.sCil, 2.2);
      D.r = D.r.map((x, k) => s(x, D.rC[k], 3));
      /* ručička jde pružně k hodnotě (jedna otáčka = 160 kg) */
      D.vr = (D.vr || 0) + ((D.vCil - D.vaha) * 16 - (D.vr || 0) * 5.2) * dt;
      D.vaha += D.vr * dt;
      if (D.vicCil === 0 && D.t - D.vicT > 1.15) D.vicCil = 1;
      D.vic = s(D.vic, D.vicCil, D.vicCil ? 9 : 6);
      const p = hl(D.prijezd),
        asp = W / H,
        uz = asp < 1 ? 1.75 : 1;
      kam.aspect = asp;
      kam.fov = 30 * uz;
      /* sklenice s váhou (výška 2,26) a popisek nad víčkem se vejdou do volného pásma obrazu */
      const tg = Math.tan((kam.fov * Math.PI) / 360),
        hv = 2.8 / Math.max(0.2, 1 - D.r[0] - D.r[1]),
        vz = Math.max(hv / (2 * tg), asp < 1 ? 3.9 / (2 * tg * asp) : 0),
        /* na výšku zbývá místo: sklenice jde níž, ať popisek nad víčkem nespadne pod horní černý pruh */
        zb = Math.max(0, (1 - D.r[0] - D.r[1]) * 2 * tg * vz - 2.8),
        str = 1.72 - (0.5 - D.r[0]) * 2 * tg * vz + zb * 0.42;
      kam.position.set(0, str + 0.15, vz);
      kam.lookAt(0, str, 0);
      kam.updateMatrixWorld();
      kam.updateProjectionMatrix();
      const dx = -0.86 * hl(clamp(D.srov)) * (asp < 1 ? 0.8 : 1);
      scena.position.x = dx;
      J.g.position.set((1 - p) * 3.4, 0.115 + (1 - p) * 1.35 + Math.sin(D.t * 1.3) * 0.012 * (1 - p), (1 - p) * 1.5);
      J.g.rotation.set((1 - p) * -0.5, (1 - p) * -2.4 + 0.05 * Math.sin(D.t * 0.5), (1 - p) * -0.55);
      const st = clamp(D.vaha / 154);
      A.deska.position.y = -0.05 * st;
      J.g.position.y -= 0.05 * st;
      A.V.position.y = -0.9 * (1 - hl(clamp(D.prijezd * 1.6)));
      A.ruc.rotation.z = -(D.vaha / 160) * Math.PI * 2;
      const a = D.a;
      for (const m of A.mats) m.uniforms.uA.value = a * hl(clamp(D.prijezd * 1.8));
      for (const q of C ? [J, C] : [J]) {
        const k = q === C ? a * D.srov : a;
        for (const m of [q.sk, q.ob, q.vi, q.st]) m.uniforms.uA.value = k;
        q.ob.uniforms.uT.value = D.t;
      }
      J.ob.uniforms.uHl.value = D.hl < 0.01 ? -1 : 0.03 + 1.09 * D.hl;
      J.mo.visible = D.hl > 0.01;
      J.sk.uniforms.uPln.value = D.hl;
      J.zar.uniforms.uA.value = 0.85 * D.hl * a * (0.92 + 0.08 * Math.sin(D.t * 5));
      const zv = 1 - D.vic;
      J.mv.position.set(0.55 * zv, 0.42 * zv, 0);
      J.mv.rotation.z = -0.9 * zv;
      if (C) {
        C.g.visible = D.srov > 0.01;
        const x = 1.72 + (1 - hl(clamp(D.srov))) * 1.2;
        C.g.position.set(x, 0.115, 0);
        B.V.visible = C.g.visible;
        B.V.position.set(x, 0, 0);
        B.ruc.rotation.z = (-1 / 160) * Math.PI * 2; /* litr člověka váží asi 1 kg */
        for (const m of B.mats) m.uniforms.uA.value = a * D.srov;
        C.pos.material.opacity = a * D.srov;
        C.mo.visible = false;
        C.zar.uniforms.uA.value = 0.5 * D.srov * a;
      }
      renderer.render(scena, kam);
    },
  };
  return S;
}

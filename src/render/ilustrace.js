// Soustava 200 – ilustrace přes celý obraz (3.1, příběh P02): průhledná Země s cestou neutrina a Sluncem v neutrinech
// (ilu_zeme.js) a detektory Super-Kamiokande a SNO (ilu_detektor.js). Engine ji kreslí po světě (průhledně, při prolínání)
// nebo místo něj (když zakrývá vše). Kamera ilustrace má tři polohy: „oko“ (živě podle pohledu z povrchu – posluchač se
// může rozhlížet), „výřez“ (stranou od roviny pozorovatel–střed Země–Slunce, cesta neutrina je vidět jako čára) a „slunce“
// (u Slunce, při přeletu se vzdálenost mění logaritmicky). Hodnoty se mění plynule (anim), vše jde i skokem (rychle).
// Mimo příběh (karta Země, „volná“ průhledná Země) jde kamera přesně za kamerou aplikace a ilustrace jen překryje kotouč Země.
import * as THREE from 'three';
import { SUN, EARTH, P, basis } from '../core/sim.js';
import { ZEME_FS, enuOsy, bodEnu, MISTA, MISTA_R } from './ilu_zeme.js';
import { DET_FS } from './ilu_detektor.js';

const QVS = /* glsl */ `varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const R = 6371,
  RS = 696000;
const hladce = (u) => u * u * u * (u * (6 * u - 15) + 10);

/* plynulá hodnota: v(now) jde z a do b za ms */
function anim(v) {
  const x = { a: v, b: v, t0: 0, za: 0 };
  x.na = (b, za = 0) => {
    x.a = x.v(performance.now());
    x.b = b;
    x.t0 = performance.now();
    x.za = za;
  };
  x.v = (now) => (x.za <= 0 ? x.b : x.a + (x.b - x.a) * hladce(Math.min(1, (now - x.t0) / x.za)));
  x.hned = (b) => ((x.a = x.b = b), (x.za = 0));
  x.bezi = (now) => x.za > 0 && now - x.t0 < x.za;
  return x;
}

export function createIlustrace(S) {
  const renderer = S.renderer,
    cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const v3 = (x = 0, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) });
  const ZU = {
      uCam: v3(),
      uM: { value: new THREE.Matrix3() },
      uTan: { value: new THREE.Vector2(1, 1) },
      tMap: { value: null },
      uS: v3(0, 0, -1),
      uL1: v3(),
      uL2: v3(),
      uE: v3(1, 0, 0),
      uN: v3(0, 1, 0),
      uU: v3(0, 0, 1),
    },
    DU = {
      uCam: v3(),
      uM: { value: new THREE.Matrix3() },
      uTan: { value: new THREE.Vector2(1, 1) },
      uV: v3(),
      uD: v3(0, 1, 0),
    };
  for (const k of [
    'uMix',
    'uKos',
    'uCesta',
    'uMista',
    'uSl',
    'uSlR',
    'uFoto',
    'uTy',
    'uMap',
    'uBliz',
    'uLh',
    'uLv',
    'uSunD',
    'uDel',
    'uPov',
  ])
    ZU[k] = { value: 0 };
  for (const k of ['uDruh', 'uSv', 'uBl', 'uKr', 'uT', 'uMix']) DU[k] = { value: 0 };
  const scena = (fs, u) => {
    const s = new THREE.Scene(),
      m = new THREE.Mesh(
        tri,
        new THREE.ShaderMaterial({
          uniforms: u,
          vertexShader: QVS,
          fragmentShader: fs,
          depthTest: false,
          depthWrite: false,
          transparent: true,
        })
      );
    m.frustumCulled = false;
    s.add(m);
    return s;
  };
  const sZ = scena(ZEME_FS, ZU),
    sD = scena(DET_FS, DU);

  /* stav: druh scény, hodnoty a kamera */
  const I = {
    druh: null /* 'zeme' | 'sk' | 'sno' */,
    mix: anim(0),
    kos: anim(0),
    cesta: anim(0),
    mista: anim(0),
    sl: anim(0),
    slr: anim(0.1),
    foto: anim(0),
    ty: anim(0),
    pov: anim(0),
    sv: anim(1),
    blesk: -1e9 /* čas záblesku (ms) */,
    kam: null /* { a: {p, q, fov}, b: 'oko' | {p, q, fov}, t0, za, log } */,
    geo: null,
  };
  const tmpQ = new THREE.Quaternion(),
    tmpM = new THREE.Matrix4(),
    X = new THREE.Vector3(),
    Y = new THREE.Vector3(),
    Z = new THREE.Vector3();
  /* báze kamery z polohy, cíle a směru „nahoru“ */
  function pohled(p, cil, nahoru, fov) {
    Z.set(p[0] - cil[0], p[1] - cil[1], p[2] - cil[2]).normalize();
    X.set(nahoru[0], nahoru[1], nahoru[2]).cross(Z).normalize();
    Y.crossVectors(Z, X);
    tmpM.makeBasis(X, Y, Z);
    return { p: p.slice(), q: new THREE.Quaternion().setFromRotationMatrix(tmpM), fov };
  }
  /* geometrie scény Země z místa pozorovatele: osy, směr ke Slunci, vzdálenost, výstupní bod */
  function geometrie() {
    const q = S.surf;
    if (!q) return null;
    const os = enuOsy(q.lat, q.lon),
      sd = S.surfDir(SUN),
      ce = Math.cos(sd.el),
      s = [ce * Math.sin(sd.az), ce * Math.cos(sd.az), Math.sin(sd.el)],
      D = Math.hypot(P[EARTH * 3] - P[SUN * 3], P[EARTH * 3 + 1] - P[SUN * 3 + 1], P[EARTH * 3 + 2] - P[SUN * 3 + 2]);
    /* cesta Zemí: od pozorovatele ke Slunci; mimo Zemi až po výstupní bod (pod obzorem) */
    const pruchod = s[2] < 0 ? -2 * R * s[2] : 0;
    return { os, s, D, pruchod, lat: q.lat, lon: q.lon };
  }
  /* volná průhledná Země (karta Země): soustava = soustava Země (x k nultému poledníku, z k severnímu pólu), kamera
     = kamera aplikace; počítá se každý snímek, Země se otáčí a kamera létá */
  const m9 = new Array(9);
  const tel = (v) => [
    v[0] * m9[0] + v[1] * m9[1] + v[2] * m9[2],
    v[0] * m9[3] + v[1] * m9[4] + v[2] * m9[5],
    v[0] * m9[6] + v[1] * m9[7] + v[2] * m9[8],
  ];
  const OS_ZEME = { e: [1, 0, 0], n: [0, 1, 0], u: [0, 0, 1] };
  function geoVolna() {
    basis(EARTH, S.jd, m9);
    const ds = [P[SUN * 3] - P[EARTH * 3], P[SUN * 3 + 1] - P[EARTH * 3 + 1], P[SUN * 3 + 2] - P[EARTH * 3 + 2]],
      D = Math.hypot(ds[0], ds[1], ds[2]),
      s = tel(ds).map((x) => x / D);
    return { os: OS_ZEME, s, D, pruchod: 0, lat: 90, lon: 0 };
  }
  function kamVolna() {
    const v = S.camVec(),
      C = S.camPos,
      p = tel([C[0] - P[EARTH * 3], C[1] - P[EARTH * 3 + 1], C[2] - P[EARTH * 3 + 2]]),
      x = tel([v.right.x, v.right.y, v.right.z]),
      y = tel([v.up.x, v.up.y, v.up.z]),
      z = tel([-v.fwd.x, -v.fwd.y, -v.fwd.z]);
    X.set(x[0], x[1], x[2]).normalize();
    Y.set(y[0], y[1], y[2]).normalize();
    Z.set(z[0], z[1], z[2]).normalize();
    tmpM.makeBasis(X, Y, Z);
    return {
      p,
      q: new THREE.Quaternion().setFromRotationMatrix(tmpM),
      fov: (2 * Math.atan(v.H / 2 / v.F) * 180) / Math.PI,
    };
  }
  /* kamera „oko“: přesně pohled z povrchu (azimut, výška, zorné pole) */
  function oko() {
    const q = S.surf,
      el = q.el,
      ce = Math.cos(el),
      f = [ce * Math.sin(q.az), ce * Math.cos(q.az), Math.sin(el)],
      p = [0, 0, R + 0.0017];
    return pohled(p, [p[0] + f[0], p[1] + f[1], p[2] + f[2]], [0, 0, 1], q.fovNow || q.fov || 60);
  }
  /* kamera „výřez“: kolmo k rovině pozorovatel–střed–Slunce, ať je cesta neutrina čára přes celou Zemi */
  function vyrez(g) {
    const s = g.s;
    let n = [0 * s[2] - 1 * s[1], 1 * s[0] - 0 * s[2], 0];
    const l = Math.hypot(n[0], n[1], n[2]);
    n = l < 1e-3 ? [1, 0, 0] : [n[0] / l, n[1] / l, n[2] / l];
    const X2 = [s[0] * g.pruchod, s[1] * g.pruchod, R + s[2] * g.pruchod],
      cil = [X2[0] * 0.35, X2[1] * 0.35, R * 0.2 + X2[2] * 0.35],
      p = [cil[0] + n[0] * R * 3.4, cil[1] + n[1] * R * 3.4, cil[2] + n[2] * R * 3.4 + R * 0.5];
    return pohled(p, cil, [0, 0, 1], 42);
  }
  /* kamera „slunce“: kousek před Sluncem na cestě neutrina, dívá se na Slunce */
  function uSlunce(g) {
    const S0 = [g.s[0] * g.D, g.s[1] * g.D, R + g.s[2] * g.D],
      k = RS * 4.2,
      p = [S0[0] - g.s[0] * k, S0[1] - g.s[1] * k, S0[2] - g.s[2] * k + RS * 0.6];
    return pohled(p, S0, [0, 0, 1], 46);
  }
  function kameraNyni(now) {
    const K = I.kam;
    if (!K) return oko();
    const b = K.b === 'oko' ? oko() : K.b,
      u = Math.min(1, (now - K.t0) / K.za),
      e = hladce(u);
    if (u >= 1) return b;
    const a = K.a,
      q = new THREE.Quaternion().copy(a.q).slerp(b.q, e);
    let p;
    if (K.log) {
      /* přelet ke Slunci: vzdálenost od cíle logaritmicky, směr od cíle po kouli */
      const c = K.log,
        va = new THREE.Vector3(a.p[0] - c[0], a.p[1] - c[1], a.p[2] - c[2]),
        vb = new THREE.Vector3(b.p[0] - c[0], b.p[1] - c[1], b.p[2] - c[2]),
        la = va.length(),
        lb = vb.length(),
        w = va.normalize().lerp(vb.normalize(), e).normalize(),
        l = Math.exp(Math.log(la) + (Math.log(lb) - Math.log(la)) * e);
      p = [c[0] + w.x * l, c[1] + w.y * l, c[2] + w.z * l];
    } else p = a.p.map((x, i) => x + (b.p[i] - x) * e);
    return { p, q, fov: a.fov + (b.fov - a.fov) * e };
  }
  /* přejezd kamery: 'oko', 'vyrez', 'slunce' */
  I.kamera = (kam, za = 0) => {
    const g = I.geo || (I.geo = geometrie()),
      now = performance.now(),
      a = kameraNyni(now),
      b = kam === 'oko' ? 'oko' : kam === 'vyrez' ? vyrez(g) : uSlunce(g);
    I.kam = {
      a,
      b,
      t0: now,
      za: Math.max(1, za),
      log: kam === 'slunce' ? [g.s[0] * g.D, g.s[1] * g.D, R + g.s[2] * g.D] : null,
    };
  };
  /* ---- veřejné ovládání ---- */
  I.zeme = (rychle) => {
    if (I.volna) {
      /* příběh přebírá ilustraci z karty Země */
      I.volna = false;
      I.druh = null;
    }
    if (I.druh !== 'zeme') {
      I.druh = 'zeme';
      I.geo = geometrie();
      I.kam = null;
      for (const k of ['kos', 'cesta', 'mista', 'sl', 'foto', 'ty', 'pov']) I[k].na(0);
      I.slr.na(0.1);
    }
    I.mix.na(1, rychle ? 0 : 2600);
    S.wake();
  };
  I.detektor = (druh, rychle) => {
    const now = performance.now();
    I.volna = false;
    /* prolnutí: předchozí scéna se kreslí pod novou, dokud nová nenaběhne */
    if (I.druh && I.druh !== druh && !rychle && I.mix.v(now) > 0.99) {
      I.pred = I.druh;
      I.predDo = now + 1500;
      I.predKam = I.druh === 'zeme' ? kameraNyni(now) : null;
      I.mix.hned(0);
    }
    I.druh = druh;
    I.mix.na(1, rychle ? 0 : 1400);
    I.sv.na(1);
    I.blesk = -1e9;
    S.wake();
  };
  I.zablesk = () => {
    I.blesk = performance.now();
    S.wake();
  };
  I.vypni = (rychle) => {
    if (!I.druh) return;
    I.mix.na(0, rychle ? 0 : 1300);
    I.pred = null;
    if (rychle) {
      I.druh = null;
      I.volna = false;
    }
    S.wake();
  };
  /* kamera nad místem na Zemi (zeměpisná šířka a délka, výška v km), přelet logaritmicky podle vzdálenosti od místa */
  I.nadMistem = (lat, lon, vys, za = 0) => {
    const g = I.geo || (I.geo = geometrie()),
      c = bodEnu(g.os, lat, lon, R),
      p = bodEnu(g.os, lat - 9, lon, R + vys),
      nh = bodEnu(g.os, 90, 0, 1),
      now = performance.now();
    I.kam = { a: kameraNyni(now), b: pohled(p, c, nh, 44), t0: now, za: Math.max(1, za), log: c };
  };
  /* karta Země: průhledná Země přes skutečnou Zemi (plášť, jádra, dvě místa u dna pláště) */
  I.volnaZeme = (on, rychle) => {
    if (!on) {
      /* stmívání spustit jen jednou (opakované volání by ho pokaždé začalo znovu a nikdy by nedoběhlo) */
      if (I.volna && (rychle || I.mix.b !== 0)) I.vypni(rychle);
      return;
    }
    I.volna = true;
    I.druh = 'zeme';
    I.kam = null;
    I.pred = null;
    for (const k of ['kos', 'cesta', 'sl', 'foto', 'ty', 'pov']) I[k].hned(0);
    I.mista.hned(1);
    I.mix.na(1, rychle ? 0 : 900);
    S.wake();
  };
  I.on = () => !!I.druh;
  I.kryje = () => {
    const now = performance.now();
    if (I.pred && now < I.predDo) return true;
    return I.mix.v(now) >= 0.999 && (I.druh !== 'zeme' || I.kos.v(now) >= 0.999);
  };
  I.bezPopisku = () => !I.volna && I.mix.v(performance.now()) > 0.4;
  /* kde je bod scény Země na obrazovce (pro popisky v HUD): [x, y] nebo null */
  I.naObrazovce = (bod) => {
    if (I.druh !== 'zeme' || !I.posledni) return null;
    const k = I.posledni,
      v = new THREE.Vector3(bod[0] - k.p[0], bod[1] - k.p[1], bod[2] - k.p[2]).applyQuaternion(k.q.clone().invert());
    if (v.z >= 0) return null;
    const t = Math.tan((k.fov * Math.PI) / 360),
      x = v.x / -v.z / (t * (innerWidth / innerHeight)),
      y = v.y / -v.z / t;
    return Math.abs(x) > 1.2 || Math.abs(y) > 1.2 ? null : [((x + 1) / 2) * innerWidth, ((1 - y) / 2) * innerHeight];
  };
  I.body = () => {
    const g = I.geo;
    if (!g) return {};
    const O = [0, 0, R];
    return {
      ty: O,
      vystup: [g.s[0] * g.pruchod, g.s[1] * g.pruchod, R + g.s[2] * g.pruchod],
      jadro: [0, 0, 0],
      mista: MISTA.map(([la, lo]) => bodEnu(g.os, la, lo, MISTA_R.r)),
    };
  };
  function kresli(druh, mix, now, W, H) {
    const k =
      druh === 'zeme' && I.volna
        ? kamVolna()
        : druh === 'zeme'
          ? druh === I.druh
            ? kameraNyni(now)
            : I.predKam || kameraNyni(now)
          : detKamera(druh);
    if (druh === I.druh && druh === 'zeme') I.posledni = k;
    const U = druh === 'zeme' ? ZU : DU,
      t = Math.tan((k.fov * Math.PI) / 360);
    tmpM.makeRotationFromQuaternion(k.q);
    U.uM.value.setFromMatrix4(tmpM);
    U.uTan.value.set((t * W) / H, t);
    U.uCam.value.set(k.p[0], k.p[1], k.p[2]);
    U.uMix.value = mix;
    if (druh === 'zeme') {
      const g = I.volna ? geoVolna() : I.geo || (I.geo = geometrie());
      if (!g) return;
      ZU.uS.value.set(g.s[0], g.s[1], g.s[2]);
      ZU.uSunD.value = g.D;
      ZU.uDel.value = g.pruchod + R * 3.2;
      ZU.uE.value.set(...g.os.e);
      ZU.uN.value.set(...g.os.n);
      ZU.uU.value.set(...g.os.u);
      const m = MISTA.map(([la, lo]) => bodEnu(g.os, la, lo, MISTA_R.r));
      ZU.uL1.value.set(...m[0]);
      ZU.uL2.value.set(...m[1]);
      ZU.uLh.value = MISTA_R.h;
      ZU.uLv.value = MISTA_R.v;
      for (const [u, x] of [
        ['uKos', 'kos'],
        ['uCesta', 'cesta'],
        ['uMista', 'mista'],
        ['uSl', 'sl'],
        ['uSlR', 'slr'],
        ['uFoto', 'foto'],
        ['uTy', 'ty'],
        ['uPov', 'pov'],
      ])
        ZU[u].value = I[x].v(now);
      const v = Math.hypot(k.p[0], k.p[1], k.p[2]) - R;
      ZU.uBliz.value = Math.max(0, Math.min(1, (v - 40) / 2500));
      const mt = S.R && S.R[EARTH] && S.R[EARTH].U && S.R[EARTH].U.tMap.value;
      ZU.tMap.value = mt || null;
      ZU.uMap.value = mt ? 1 : 0;
    } else {
      DU.uDruh.value = druh === 'sno' ? 1 : 0;
      DU.uSv.value = druh === I.druh ? I.sv.v(now) : 1;
      const tb = (now - I.blesk) / 1000;
      DU.uBl.value = druh === I.druh && tb >= 0 ? Math.exp(-tb / 0.45) : 0;
      DU.uKr.value = druh === I.druh && tb >= 0 ? Math.exp(-tb / 1.4) : 0;
      DU.uT.value = (now / 1000) % 1000;
    }
    renderer.render(druh === 'zeme' ? sZ : sD, cam);
  }
  I.render = (W, H, dt, now, sam) => {
    if (!I.druh) return;
    const mix = I.mix.v(now);
    if (mix <= 0.001 && I.mix.b === 0) {
      I.druh = I.pred = null;
      I.volna = false;
      return;
    }
    const ac = renderer.autoClear;
    renderer.autoClear = false;
    if (sam) renderer.clear();
    if (I.pred && now < I.predDo) kresli(I.pred, 1, now, W, H);
    else I.pred = null;
    kresli(I.druh, mix, now, W, H);
    renderer.autoClear = ac;
    S.wake();
  };
  /* kamera detektorů: Super-K zevnitř u dna, dívá se přes nádrž ke stěně a stropu; SNO zevnitř kostry na kouli */
  function detKamera(druh) {
    return druh === 'sno'
      ? pohled([0.6, -7.7, 0.9], [0, 0, -0.2], [0, 0, 1], 78)
      : pohled([0, -11, -9], [0, 10, 3], [0, 0, 1], 70);
  }
  /* záblesk: místo srážky před kamerou, elektron letí ke vzdálené stěně (kroužek je vidět celý) */
  DU.uV.value.set(0.5, 6.0, -3.0);
  DU.uD.value.set(0.1, 1, 0.35).normalize();
  return I;
}

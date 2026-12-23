// Soustava 200 – tráva kolem chodce na Zemi (3.1): opravdová stébla (geometrie, ne obrázek) do 36 m. Trsy jsou v buňkách
// 3 × 3 m ukotvených v místě (stejná buňka = stejné trsy i po přestavbě). Dál od chodce jsou řidší a stébla širší (aspoň
// bod obrazu), u hranice se zmenší do země – nic neproblikne. Barva z půdy pod trsem, výška a hustota podle podnebí
// (Köppen) a období, jen tam, kde mapa ukazuje louku nebo les. Proti nízkému Slunci stébla prosvítají (krajina.js patch).
import * as THREE from 'three';
import { mestoDc } from './budovy.js';
import { hS } from './kameny.js';
import { fbm } from './teren.js';

const TAU = Math.PI * 2,
  C = 3 /* strana buňky (m) */,
  NS = 8 /* výseče kolem chodce: mimo záběr se nekreslí */,
  KROK = 4 /* po kolika metrech chůze se trsy doplní */,
  LOD = [
    { R: 12, hust: 11, st: 15, seg: 2, sir: 0.0046, rad: 0.95, p0: 7, p1: 12, pk: 0.5 },
    { R: 42, hust: 3.4, st: 13, seg: 1, sir: 0.0075, rad: 1.7, p0: 14, p1: 42, pk: 0.45 },
  ];

/* výška (m) a hustota porostu podle podnebí; 0 = bez trávy */
export function porost(kg, zima) {
  const z = zima ? 0.5 : 1;
  if (kg === 1 || kg === 2) return [0.24, 0.4];
  if (kg === 3) return [0.55, 0.75];
  if (kg === 4 || kg === 5) return [0, 0];
  if (kg === 6 || kg === 7) return [0.26 * z, 0.5];
  if (kg >= 8 && kg <= 10) return [0.26 * z, 0.8];
  if (kg === 29) return [0.09, 0.6];
  if (kg === 30) return [0, 0];
  return [0.3 * z, 1];
}

/* trs stébel: střednice ve vrcholech, šířka a ohyb až ve shaderu (stéblo se natáčí ke kameře a v dálce se rozšíří) */
function trs(L, seed) {
  const pos = [],
    col = [],
    st = [],
    nor = [],
    ix = [];
  for (let b = 0; b < L.st; b++) {
    const h = (q) => hS(b, q, seed),
      a = ((b + h(0)) / L.st) * TAU,
      r = L.rad * Math.sqrt(h(1)),
      bx = r * Math.cos(a),
      bz = r * Math.sin(a),
      la = a + (h(2) - 0.5) * 2.4 /* ohýbá se přibližně ven z trsu */,
      kl = b % 9 === 4 /* vyšší stéblo s klasem */,
      ln = kl ? 0.1 + 0.16 * h(3) : 0.14 + 0.55 * h(3) * h(3),
      hb = kl ? 1.25 + 0.4 * h(4) : 0.45 + 0.55 * h(4),
      w = L.sir * (kl ? 0.62 : 0.75 + 0.6 * h(5)),
      ton = 0.8 + 0.4 * h(6),
      zl = kl || h(7) < 0.07 /* suché stéblo a klasy do žluta */,
      fa = h(8) * TAU,
      n0 = pos.length / 3;
    const bod = (t, s) => {
      pos.push(bx + Math.cos(la) * ln * t * t, hb * (t - 0.18 * ln * t * t), bz + Math.sin(la) * ln * t * t);
      nor.push(0, 1, 0);
      const k = ton * (0.34 + 0.94 * Math.pow(t, 0.75));
      col.push(k * (zl ? 1 + 0.55 * t : 1 + 0.14 * t), k * (zl ? 1 + 0.06 * t : 1), k * (zl ? 1 + 0.15 * t : 0.92));
      st.push(s * w, t, fa, la + Math.PI / 2);
    };
    if (L.seg > 1) {
      bod(0, -1);
      bod(0, 1);
      bod(kl ? 0.78 : 0.52, kl ? -2.1 : -0.85);
      bod(kl ? 0.78 : 0.52, kl ? 2.1 : 0.85);
      bod(1, 0);
      ix.push(n0, n0 + 1, n0 + 2, n0 + 2, n0 + 1, n0 + 3, n0 + 2, n0 + 3, n0 + 4);
    } else {
      bod(0, -1);
      bod(0, 1);
      bod(1, 0);
      ix.push(n0, n0 + 1, n0 + 2);
    }
  }
  const g = new THREE.BufferGeometry(),
    A = (n, d, k) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(d), k));
  A('position', pos, 3);
  A('normal', nor, 3);
  A('color', col, 3);
  A('aSt', st, 4);
  g.setIndex(ix);
  return g;
}

/* shader stébel navěšený na společnou úpravu materiálů krajiny (opar, expozice, stíny, protisvětlo) */
function travaPatch(mat, L, uT) {
  const ob = mat.onBeforeCompile,
    key = mat.customProgramCacheKey();
  mat.customProgramCacheKey = () => key + 'trava' + L.seg;
  const f = (x) => x.toFixed(4);
  mat.onBeforeCompile = (sh, r) => {
    ob(sh, r);
    sh.uniforms.uTr = uT;
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec4 aSt;\nattribute vec2 aTr;\nuniform float uTr;\nvarying float vSt;'
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
  vec3 gO = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vec2 gD = gO.xz - cameraPosition.xz; float gd = length(gD);
  /* trsy s vyšším pořadím mizí dřív (řidší porost v dálce), u hranice se zmenší všechny */
  float gp = mix(1.0, ${f(L.pk)}, smoothstep(${f(L.p0)}, ${f(L.p1)}, gd)),
    gg = clamp((gp - aTr.x) / 0.16, 0.0, 1.0) * (1.0 - smoothstep(${f(L.R * 0.74)}, ${f(L.R * 0.98)}, gd));
  /* v dálce se stébla barvou i prosvítáním vyrovnají půdě pod sebou – hranice porostu pak není vidět */
  float gz = smoothstep(13.0, 38.0, gd);
  vSt = mix(aSt.y, 0.53, gz);
  vColor.rgb = mix(vColor.rgb, instanceColor.rgb, gz * 0.85);
  transformed *= vec3(mix(0.5, 1.0, gg), gg, mix(0.5, 1.0, gg));`
      )
      .replace(
        '#include <project_vertex>',
        `vec4 gP = instanceMatrix * vec4(transformed, 1.0);
  vec2 gs = normalize(vec2(-gD.y, gD.x) + 1e-5), gw = vec2(cos(aSt.w), sin(aSt.w));
  gs = normalize(mix(gw, gs * (dot(gs, gw) < 0.0 ? -1.0 : 1.0), 0.7));
  gP.xz += gs * aSt.x * max(1.0, gd * 0.16) * gg;
  /* vítr: pomalé vlny přes louku a drobné chvění stébel */
  float gf = dot(gO.xz, vec2(0.23, 0.31)) - uTr * 1.25;
  gP.xz += vec2(0.85, 0.52) * ((sin(gf) * 0.6 + sin(gf * 2.7 + aSt.z + uTr * 1.9) * 0.28 + 0.3) * aSt.y * aSt.y * aTr.y * 0.17);
  vec4 mvPosition = modelViewMatrix * gP;
  gl_Position = projectionMatrix * mvPosition;`
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vSt;')
      /* obě strany stébla mají normálu půdy (nahoru) – bez otáčení podle strany plochy, jinak by polovina zčernala */
      .replace(
        '#include <normal_fragment_begin>',
        'float faceDirection = 1.0;\n  vec3 normal = normalize(vNormal);\n  vec3 nonPerturbedNormal = normal;'
      );
  };
  return mat;
}

/* patch = úprava materiálu z krajina.js (opar, expozice, protisvětlo) */
export function createTrava(patch) {
  const uT = { value: 0 },
    stat = { n: 0, ms: 0, mx: 0, staveb: 0 };
  let sady = null,
    cx = 1e9,
    cz = 1e9,
    lt = -1,
    sc = null,
    job = null; /* rozpracovaná stavba: po kouscích mezi snímky, stará tráva zatím zůstává */
  const m4 = new THREE.Matrix4(),
    qt = new THREE.Quaternion(),
    ps = new THREE.Vector3(),
    sk = new THREE.Vector3(),
    osa = new THREE.Vector3(0, 1, 0);
  function vyrob() {
    sady = LOD.map((L, l) => {
      const g0 = trs(L, 31 + l),
        m0 = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }),
        mat = travaPatch(patch(Object.assign(m0, { defines: { TRAVA: 1 } }), false), L, uT),
        /* nejvýš tolik trsů na výseč: plocha výseče × hustota × podíl, s rezervou na shluky */
        cap = Math.ceil(((Math.PI * L.R * L.R) / NS) * L.hust * (0.5 + 0.5 * L.pk) * 1.25) + 60;
      return Array.from({ length: NS }, (_, s) => {
        const g = new THREE.BufferGeometry();
        for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]);
        g.setIndex(g0.index);
        const aTr = new THREE.InstancedBufferAttribute(new Float32Array(cap * 2), 2);
        g.setAttribute('aTr', aTr);
        const im = new THREE.InstancedMesh(g, mat, cap);
        im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
        im.count = 0;
        im.castShadow = false;
        im.receiveShadow = true;
        im.frustumCulled = true;
        im.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1);
        im.userData = { cap, aTr, base: new Float32Array(cap * 3), xz: new Float32Array(cap * 2), s, L, trava: 1 };
        return im;
      });
    });
  }
  /* doplnit trsy kolem bodu (x, z); po několika buňkách vrací řízení. Pole se plní hned, do grafiky jdou až na konci. */
  function* postav(o, ter, x0, z0, lite) {
    const P = porost(o.kg, o.snih > 0 || o.zima),
      b = [0, 0, 0, 0, 0, 0],
      poc = sady.map((s) => s.map(() => 0));
    let n = 0,
      bu = 0;
    if (P[0] > 0)
      for (let l = 0; l < 2; l++) {
        const L = LOD[l],
          R = L.R * (lite ? 0.62 : 1),
          hu = L.hust * P[1] * (lite ? 0.6 : 1) * C * C,
          i0 = Math.floor((x0 - R) / C),
          i1 = Math.floor((x0 + R) / C),
          j0 = Math.floor((z0 - R) / C),
          j1 = Math.floor((z0 + R) / C);
        for (let i = i0; i <= i1; i++)
          for (let j = j0; j <= j1; j++) {
            const mx = (i + 0.5) * C,
              mz = (j + 0.5) * C;
            if (Math.hypot(mx - x0, mz - z0) > R + 2.2) continue;
            if (o.mesto && mestoDc(o.mesto, mx, mz) < 0.98) continue;
            if (o.nechat && o.nechat(mx, mz) === 0) continue;
            if (++bu % 10 === 0) yield;
            /* vyšší a hustší ostrůvky, mezi nimi sešlapaná místa */
            const f = fbm(mx / 13, mz / 13, o.seed + 301, 2),
              hp = Math.max(0.45, 0.95 + 0.9 * f),
              cnt = Math.floor(hu * Math.max(0.25, Math.min(1.25, 0.95 + 0.8 * f)) + hS(i, j, o.seed + 302 + l));
            for (let m = 0; m < cnt; m++) {
              const h = (q) => hS(i * 128 + m, j, o.seed + 310 + l * 40 + q * 7),
                x = (i + h(0)) * C,
                z = (j + h(1)) * C,
                dx = x - x0,
                dz = z - z0,
                d = Math.hypot(dx, dz);
              if (d > R) continue;
              /* pořadí trsu: v dálce zůstanou jen nízká (shader je odstupňuje podle skutečné vzdálenosti kamery) */
              const po = h(2),
                t = Math.max(0, Math.min(1, (d - KROK - L.p0) / (L.p1 - L.p0))),
                pm = 1 + (L.pk - 1) * t * t * (3 - 2 * t);
              if (po > pm) continue;
              ter.trsAt(x - ter.cx, z + ter.cy, b);
              if (b[1] !== 2) continue;
              /* sněhová skvrna nebo holá zem: bez trávy */
              if (b[2] > 0.3 && b[4] > 0.3) continue;
              const s = Math.min(NS - 1, Math.floor(((Math.atan2(dz, dx) + TAU) % TAU) / (TAU / NS))),
                im = sady[l][s],
                ud = im.userData;
              if (poc[l][s] >= ud.cap) continue;
              const k = poc[l][s]++,
                H = P[0] * hp * (0.72 + 0.56 * h(3)),
                v = 0.86 + 0.3 * h(4),
                su = h(5) * h(5) * 0.22;
              qt.setFromAxisAngle(osa, h(6) * TAU);
              ps.set(x, b[0] - 0.01, z);
              sk.set(H, H, H);
              m4.compose(ps, qt, sk);
              im.setMatrixAt(k, m4);
              ud.aTr.array[k * 2] = po;
              ud.aTr.array[k * 2 + 1] = H;
              ud.xz[k * 2] = x;
              ud.xz[k * 2 + 1] = z;
              ud.base[k * 3] = b[2] * v * (1 + su * 1.6);
              ud.base[k * 3 + 1] = b[3] * v * (1 + su * 0.35);
              ud.base[k * 3 + 2] = b[4] * v;
              const w = 0.12 + 0.88 * b[5],
                a = im.instanceColor.array;
              for (let q = 0; q < 3; q++) a[k * 3 + q] = ud.base[k * 3 + q] * w;
              n++;
            }
          }
      }
    const yS = ter.gridY(x0 - ter.cx, z0 + ter.cy);
    sady.forEach((sada, l) =>
      sada.forEach((im, s) => {
        im.count = poc[l][s];
        im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = im.userData.aTr.needsUpdate = true;
        im.visible = im.count > 0;
        /* koule kolem výseče 45°: dotýká se vrcholu u chodce i krajních bodů oblouku */
        const r = 0.5412 * im.userData.L.R,
          a = ((im.userData.s + 0.5) * TAU) / NS;
        im.boundingSphere.center.set(x0 + r * Math.cos(a), yS, z0 + r * Math.sin(a));
        im.boundingSphere.radius = r + 3;
      })
    );
    stat.n = n;
    stat.staveb = (stat.staveb || 0) + 1;
  }
  /* pracovat nejvýš ms milisekund; stat.ms = čas celé stavby, stat.mx = nejdelší kousek */
  function pracuj(ms) {
    const t0 = performance.now();
    let dt = 0;
    while (job) {
      const h = job.it.next().done;
      dt = performance.now() - t0;
      if (h) {
        stat.ms = Math.round((job.t + dt) * 10) / 10;
        stat.mx = Math.round(Math.max(job.mx, dt) * 10) / 10;
        job = null;
      } else if (dt > ms) {
        job.t += dt;
        job.mx = Math.max(job.mx, dt);
        return;
      }
    }
  }
  return {
    stat: () => ({
      ...stat,
      vid: sady ? sady.flat().filter((m) => m.visible).length : 0,
      vrch: sady
        ? sady.flat().reduce((s, m) => s + (m.visible ? m.count * m.geometry.attributes.position.count : 0), 0)
        : 0,
    }),
    /* zkoušky: posazení trsů na viditelné mřížce, nebo seznam jejich míst */
    kontrola(ter, mista) {
      const out = [];
      let n = 0,
        mx = 0;
      for (const im of sady ? sady.flat() : [])
        for (let k = 0; k < im.count; k++) {
          const x = im.userData.xz[k * 2],
            z = im.userData.xz[k * 2 + 1];
          n++;
          mx = Math.max(mx, Math.abs(im.instanceMatrix.array[k * 16 + 13] + 0.01 - ter.gridY(x - ter.cx, z + ter.cy)));
          if (mista) out.push([x.toFixed(3), z.toFixed(3)]);
        }
      return mista ? out : { n, mx };
    },
    /* nová krajina (nebo její konec): trsy se postaví při nejbližším snímku */
    nova(scena) {
      sc = scena;
      cx = cz = 1e9;
      lt = -1;
      job = null;
      stat.n = 0;
    },
    /* po přestavbě mřížky kolem chodce: trsy hned usadit na novou plochu, doplnit je pak po kouscích */
    usad(ter) {
      job = null;
      cx = cz = 1e8;
      for (const im of sady ? sady.flat() : []) {
        const a = im.instanceMatrix.array,
          xz = im.userData.xz;
        for (let k = 0; k < im.count; k++)
          a[k * 16 + 13] = ter.gridY(xz[k * 2] - ter.cx, xz[k * 2 + 1] + ter.cy) - 0.01;
        im.instanceMatrix.needsUpdate = true;
      }
    },
    /* každý snímek na povrchu: chodec (x, z), výška kamery nad zemí; na jiných tělesech a z výšky nic */
    kolem(o, ter, x, z, vys, lite, cas) {
      const ma = sc && o && o.id === 'earth' && ter && !ter.deck && ter.trsAt && vys < 60;
      if (!ma) {
        if (sady) for (const sada of sady) for (const im of sada) im.visible = false;
        cx = cz = 1e9;
        job = null;
        return;
      }
      uT.value = cas % 5000;
      if (!sady) vyrob();
      if (sady[0][0].parent !== sc) for (const sada of sady) for (const im of sada) sc.add(im);
      if (job) return pracuj(2);
      const L = lite ? 1 : 0;
      if (Math.hypot(x - cx, z - cz) < KROK && lt === L) return;
      /* poprvé na místě (a po změně kvality) najednou, při chůzi po kouscích */
      const naraz = cx > 5e8 || lt !== L;
      cx = x;
      cz = z;
      lt = L;
      job = { it: postav(o, ter, x, z, lite), t: 0, mx: 0 };
      pracuj(naraz ? 1e9 : 2);
    },
    /* zkoušky: rozpracovanou stavbu dokončit hned */
    dokonci: () => pracuj(1e9),
    /* stín terénu se přepočítal (Slunce se pohnulo) */
    stin(ter) {
      if (!sady || !ter || !ter.visAt || job) return; /* rozpracovaná stavba si stín vezme sama */
      for (const sada of sady)
        for (const im of sada) {
          const a = im.instanceColor.array,
            { base, xz } = im.userData;
          for (let k = 0; k < im.count; k++) {
            const w = 0.12 + 0.88 * ter.visAt(xz[k * 2] - ter.cx, xz[k * 2 + 1] + ter.cy);
            for (let q = 0; q < 3; q++) a[k * 3 + q] = base[k * 3 + q] * w;
          }
          im.instanceColor.needsUpdate = true;
        }
    },
  };
}

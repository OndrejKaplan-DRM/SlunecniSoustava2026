// Soustava 200 – stromy u chodce jako skutečné sítě (3.2). Do 30 m od očí se obrázek stromu (stromy.js) vymění za síť téhož stromu:
// stejný tvar, natočení, výška i barva, takže výměna není vidět, ale koruna má hloubku a listí hrany. Sítě a textury vyrábí
// tools/krajina/stromy/blizke.mjs (EZ-Tree, MIT; palma vlastní). Úsporná verze a telefon zůstávají u obrázků.
import * as THREE from 'three';
import { AS } from '../core/asset.js';
import { FA, LAMPY } from './fasady.js';
import D3 from '../data/stromy3d.js';

const DOSAH = 30,
  NEJVYS = 18 /* sítí jednoho druhu naráz (asi 13 tisíc trojúhelníků na strom) */,
  Q = 1 / 16384;
/* má druh a varianta z atlasu svou síť? */
export const maSit = (id, varianta) => !!D3[id] && D3[id].v === varianta;

let zdroj = null;
function nacti() {
  if (zdroj) return zdroj;
  const L = new THREE.TextureLoader(),
    tex = (jm, opak) =>
      L.loadAsync(AS('krajina/' + jm)).then((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        t.wrapS = t.wrapT = opak ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
        return t;
      });
  zdroj = Promise.all([
    fetch(AS('krajina/stromy3d.bin')).then((r) => {
      if (!r.ok) throw new Error('http');
      return r.arrayBuffer();
    }),
    tex('strom_dub_kura.webp', true),
    tex('strom_dub_list.webp', false),
    tex('strom_palma_kura.webp', true),
    tex('strom_palma_list.webp', false),
  ]).then(([b, dk, dl, pk, pl]) => ({
    dub: [sit(b, D3.dub.kmen, dk), listi(b, D3.dub.list, dl)],
    dub_z: [sit(b, D3.dub_z.kmen, dk)],
    palma: [sit(b, D3.palma.kmen, pk), { ...sit(b, D3.palma.listy, pl), list: 1 }],
  }));
  zdroj.catch(() => (zdroj = null));
  return zdroj;
}
/* obecná síť: poloha v jednotkách výšky stromu, normála, uv; zastínění kůry 0,85 jako na fotkách atlasu */
function sit(B, d, map) {
  const g = new THREE.BufferGeometry(),
    p = new Int16Array(B, d.p, d.nv * 3),
    u = new Int16Array(B, d.u, d.nv * 2);
  g.setAttribute(
    'position',
    new THREE.BufferAttribute(
      Float32Array.from(p, (v) => v * Q),
      3
    )
  );
  g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(B, d.n, d.nv * 3), 3, true));
  g.setAttribute(
    'uv',
    new THREE.BufferAttribute(
      Float32Array.from(u, (v) => (v / 32767) * d.us),
      2
    )
  );
  g.setAttribute('aAo', new THREE.BufferAttribute(new Float32Array(d.nv).fill(0.85), 1));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(B, d.i, d.ni), 1));
  return { g, map, tint: d.tint, list: 0 };
}
/* listí: čtverce; normála zakulacená do koule koruny a zastínění uvnitř koruny stejně jako v bake_main.js */
function listi(B, d, map) {
  const nv = d.n * 4,
    p = new Int16Array(B, d.o, nv * 3),
    P = Float32Array.from(p, (v) => v * Q),
    N = new Float32Array(nv * 3),
    U = new Float32Array(nv * 2),
    A = new Float32Array(nv),
    I = new Uint16Array(d.n * 6),
    lo = [9, 9, 9],
    hi = [-9, -9, -9];
  for (let i = 0; i < P.length; i++) {
    lo[i % 3] = Math.min(lo[i % 3], P[i]);
    hi[i % 3] = Math.max(hi[i % 3], P[i]);
  }
  const C = lo.map((v, k) => (v + hi[k]) / 2),
    R = lo.map((v, k) => (hi[k] - v) / 2);
  for (let k = 0; k < d.n; k++) {
    const o = k * 12,
      e = [0, 1, 2].map((q) => P[o + 3 + q] - P[o + q]),
      f = [0, 1, 2].map((q) => P[o + 9 + q] - P[o + q]),
      m = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]],
      l = Math.hypot(...m) || 1;
    for (let j = 0; j < 4; j++) {
      const i = k * 4 + j,
        q = [0, 1, 2].map((a) => (P[i * 3 + a] - C[a]) / R[a]),
        r = Math.hypot(...q) || 1,
        kn = [q[0] / r, q[1] / r + 0.15, q[2] / r],
        lk = Math.hypot(...kn),
        n = [0, 1, 2].map((a) => (0.28 * m[a]) / l + (0.72 * kn[a]) / lk),
        ln = Math.hypot(...n) || 1,
        t = Math.max(0, Math.min(1, (r - 0.25) / 0.7));
      N.set([n[0] / ln, n[1] / ln, n[2] / ln], i * 3);
      U.set([d.uv[j * 2], d.uv[j * 2 + 1]], i * 2);
      A[i] = 0.58 + 0.42 * t * t * (3 - 2 * t);
    }
    for (let j = 0; j < 6; j++) I[k * 6 + j] = k * 4 + d.I[j];
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  g.setAttribute('aAo', new THREE.BufferAttribute(A, 1));
  g.setIndex(new THREE.BufferAttribute(I, 1));
  return { g, map, tint: d.tint, list: 1 };
}

/* materiál po obecné úpravě krajiny (patch): zastínění, podzim, sníh, světlo lamp; list má jednu normálu z obou stran */
export function strom3dPatch(mat) {
  const ob = mat.onBeforeCompile,
    key = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '',
    { podzim, snih } = mat.userData.strom3d;
  mat.customProgramCacheKey = () => key + 'strom3d';
  mat.onBeforeCompile = (sh, r) => {
    if (ob) ob(sh, r);
    Object.assign(sh.uniforms, { uMe: FA.uMe, uVec: FA.uVec, uPodzim: { value: podzim }, uSnih: { value: snih } });
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute float aAo, aRn; varying float vAo; flat varying float vRn; varying vec2 vVy;'
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n  vAo = aAo; vRn = aRn; vVy = vec2(position.y, (mat3(instanceMatrix) * normal).y / max(length(instanceMatrix[0].xyz), 1e-4));'
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform vec4 uMe; uniform float uVec, uPodzim, uSnih; varying float vAo; flat varying float vRn; varying vec2 vVy;' +
          LAMPY
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
  #ifdef LISTI
  if (uPodzim > 0.5) {
    float gr = smoothstep(0.0, 0.05, diffuseColor.g - max(diffuseColor.r, diffuseColor.b) * 0.92), l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.62, 0.22, 0.04), vec3(0.85, 0.62, 0.1), vRn) * l * 2.4, gr * 0.85);
  }
  #endif
  diffuseColor.rgb = mix(diffuseColor.rgb * vAo, vec3(0.82), smoothstep(0.15, 0.6, vVy.y) * uSnih * 0.75);`
      )
      .replace(
        '#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\n  #ifdef LISTI\n  normal = normalize(vNormal); nonPerturbedNormal = normal;\n  #endif'
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n  if (uVec > 0.2) totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.63, 0.32) * sqrt(lampy(vWp.xz)) * 0.7 * (1.0 - 0.75 * smoothstep(0.35, 0.9, vVy.x));'
      )
      .replace(
        '#include <tonemapping_fragment>',
        '#ifdef ALPHA_TO_COVERAGE\n  gl_FragColor.rgb *= gl_FragColor.a;\n#endif\n#include <tonemapping_fragment>'
      );
  };
  return mat;
}

/**
 * im = instance obrázků stromů z buildStromy; im.userData.blizke = [[pořadí, x, y, z, výška, natočení, náhoda, druh]] stromů,
 * které mají síť. pridat(mesh) přidá síť do krajiny. Vrací podle(x, z): vymění stromy kolem chodce, true = něco se změnilo.
 */
export function createBlizke(im, pridat) {
  const sez = im.userData.blizke || [],
    M = im.instanceMatrix.array,
    druhy = new Set(sez.map((s) => s[7])),
    m4 = new THREE.Matrix4(),
    p = new THREE.Vector3(),
    q = new THREE.Quaternion(),
    sc = new THREE.Vector3(),
    osa = new THREE.Vector3(0, 1, 0),
    barva = new THREE.Color();
  let site = null,
    posl = null,
    venku = new Map(); /* pořadí obrázku → jeho původní měřítko */
  const podle = (x, z, znovu) => {
    if (!sez.length || (!znovu && posl && Math.hypot(x - posl[0], z - posl[1]) < 3)) return false;
    posl = [x, z];
    if (!site) return false;
    const pocet = {},
      ted = new Map();
    for (const s of sez
      .map((s) => [Math.hypot(s[1] - x, s[3] - z), s])
      .filter((s) => s[0] < DOSAH)
      .sort((a, b) => a[0] - b[0])) {
      const [n, sx, sy, sz, H, rot, rn, id] = s[1],
        k = pocet[id] || 0;
      if (k >= NEJVYS) continue;
      pocet[id] = k + 1;
      m4.compose(p.set(sx, sy, sz), q.setFromAxisAngle(osa, rot), sc.set(H, H, H));
      im.getColorAt(n, barva);
      for (const w of site[id]) {
        w.setMatrixAt(k, m4);
        w.setColorAt(k, barva);
        w.geometry.attributes.aRn.array[k] = rn;
      }
      ted.set(n, venku.get(n) || [M[n * 16], M[n * 16 + 5]]);
    }
    /* obrázky vyměněných stromů schovat (měřítko 0), vrácených obnovit */
    for (const [n, [a, b]] of venku)
      if (!ted.has(n)) {
        M[n * 16] = a;
        M[n * 16 + 5] = b;
      }
    for (const n of ted.keys()) M[n * 16] = M[n * 16 + 5] = 0;
    venku = ted;
    im.instanceMatrix.needsUpdate = true;
    for (const id in site)
      for (const w of site[id]) {
        w.count = pocet[id] || 0;
        w.instanceMatrix.needsUpdate = true;
        w.geometry.attributes.aRn.needsUpdate = true;
        if (w.instanceColor) w.instanceColor.needsUpdate = true;
      }
    return true;
  };
  if (sez.length)
    nacti()
      .then((Z) => {
        site = {};
        for (const id of druhy)
          site[id] = Z[id].map(({ g, map, tint, list }) => {
            const mat = new THREE.MeshLambertMaterial({
                map,
                color: new THREE.Color().setRGB(...tint),
                side: list ? THREE.DoubleSide : THREE.FrontSide,
                alphaTest: list ? 0.4 : 0,
                alphaToCoverage: !!list,
              }),
              /* vlastní geometrie kvůli atributu instancí; data polohy a normál se sdílejí */
              gi = new THREE.BufferGeometry();
            for (const a in g.attributes) gi.setAttribute(a, g.attributes[a]);
            gi.setIndex(g.index);
            gi.setAttribute('aRn', new THREE.InstancedBufferAttribute(new Float32Array(NEJVYS), 1));
            mat.shadowSide = THREE.DoubleSide;
            mat.defines = list ? { STROM: 1, LISTI: 1 } : {};
            mat.userData.strom3d = im.material.userData.strom;
            const w = new THREE.InstancedMesh(gi, mat, NEJVYS);
            w.setColorAt(0, new THREE.Color(1, 1, 1));
            w.count = 0;
            w.castShadow = w.receiveShadow = true;
            pridat(w);
            return w;
          });
        if (posl) podle(...posl, true);
      })
      .catch(() => {});
  return { podle, stav: () => ({ mist: sez.length, siti: venku.size, nacteno: !!site }) };
}

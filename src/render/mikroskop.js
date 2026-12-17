// Soustava 200 – mikroskop (3.1, F-SLU-09): protony ve středu Slunce. Let a odpuzování počítá malá simulace (síla ~1/r²,
// zkrácené meze), jeden záblesk fúze je předepsaný. Velikosti, barvy a hustota jsou ilustrace; skutečné protony by v tomhle
// měřítku byly od sebe tisíce průměrů daleko a čekání na srážku trvá v průměru miliardy let (počítadlo v rozhraní).
import * as THREE from 'three';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  hl = (u) => u * u * (3 - 2 * u);
/* koule jako otočená destička: aP = střed a poloměr, aQ = druh (0 proton, 1 neutron, 2 elektron), jas, vzruch, náhoda */
const VS = /* glsl */ `attribute vec4 aP; attribute vec4 aQ; varying vec2 vQ; varying vec4 vD; varying float vZ;
void main(){ vQ = position.xy * 2.2; vD = aQ; vec4 p = viewMatrix * vec4(aP.xyz, 1.0); vZ = -p.z; p.xy += position.xy * aP.w * 2.2; gl_Position = projectionMatrix * p; }`;
const FS = /* glsl */ `varying vec2 vQ; varying vec4 vD; varying float vZ; uniform float uT; uniform float uA;
void main(){ float r = length(vQ); float ml = exp(-max(0.0, vZ - 7.0) * 0.16); vec3 ja = vD.x < 0.5 ? vec3(1.0, 0.52, 0.16) : vD.x < 1.5 ? vec3(0.62, 0.72, 0.86) : vec3(0.35, 0.62, 1.0);
  if (vD.x > 1.5) { gl_FragColor = vec4(ja * exp(-r * r * 3.2) * vD.y * ml * uA, 0.0); return; }
  float a = 0.0; vec3 c = vec3(0.0);
  if (r < 1.0) { float z = sqrt(1.0 - r * r); vec3 n = vec3(vQ, z); float o = pow(1.0 - z, 1.6);
    float t = uT * 1.3 + vD.w * 40.0; vec3 k1 = 0.46 * vec3(cos(t), sin(t), 0.25), k2 = 0.46 * vec3(cos(t + 2.1), sin(t + 2.1), -0.1), k3 = 0.46 * vec3(cos(t + 4.2), sin(t + 4.2), 0.1);   // tři kvarky jen naznačené
    float q = exp(-dot(n.xy - k1.xy, n.xy - k1.xy) * 13.0) + exp(-dot(n.xy - k2.xy, n.xy - k2.xy) * 13.0) + exp(-dot(n.xy - k3.xy, n.xy - k3.xy) * 13.0);
    c = ja * (0.34 + 0.30 * z) + ja * o * 1.25 + mix(ja, vec3(1.0, 0.95, 0.8), 0.7) * q * 0.55 + vec3(1.0) * pow(max(dot(n, normalize(vec3(-0.4, 0.6, 0.7))), 0.0), 26.0) * 0.35; a = 1.0; }
  float g = exp(-(r - 1.0) * 3.4) * step(1.0, r) * smoothstep(2.2, 1.3, r) * (0.42 + 1.4 * vD.z);
  c = c * a + ja * g; gl_FragColor = vec4(c * vD.y * ml * uA, a * uA * min(1.0, ml * 1.3) * min(1.0, vD.y * 1.6)); }`;
/* vlnění silového pole mezi odpuzujícími se protony, záblesk, první foton, odlétající neutrino */
const FS_P = /* glsl */ `varying vec2 vUv; uniform vec2 uAs; uniform vec2 uA1; uniform vec2 uB1; uniform float uPole; uniform float uT; uniform float uBl; uniform float uZr; uniform vec2 uS; uniform float uNe; uniform vec2 uNp; uniform float uA;
void main(){ vec2 q = (vUv * 2.0 - 1.0) * uAs; vec3 c = vec3(0.0);
  if (uPole > 0.003) { vec2 m = 0.5 * (uA1 + uB1), d = uB1 - uA1; float l = max(length(d), 1e-3); d /= l; vec2 p = q - m; float x = dot(p, d), y = dot(p, vec2(-d.y, d.x)), w = l * 0.30;
    float v = sin((abs(x) - 0.0) / max(w, 0.02) * 9.0 + uT * 9.0) * 0.5 + 0.5; c += vec3(0.45, 0.70, 1.0) * v * exp(-x * x / (w * w) * 1.3 - y * y / (l * l) * 1.1) * uPole * 0.85; }
  float r = length(q - uS);
  if (uBl > 0.002) { c += vec3(1.0, 0.95, 0.85) * uBl * (1.6 * exp(-r * r * 1.4) + 0.55); float a = atan(q.y - uS.y, q.x - uS.x); c += vec3(1.0, 0.9, 0.7) * uBl * pow(abs(cos(a * 3.0 + 0.6)), 24.0) * exp(-r * 1.4); }
  if (uZr > 0.002) { float a = atan(q.y - uS.y, q.x - uS.x); c += uZr * (vec3(1.0, 0.92, 0.70) * exp(-r * r * 420.0) * 3.0 + vec3(1.0, 0.70, 0.22) * exp(-r * r * 26.0) * 0.75 + vec3(1.0, 0.62, 0.18) * exp(-r * 3.6) * 0.30 + vec3(1.0, 0.85, 0.5) * pow(abs(cos(a * 2.0)), 46.0) * exp(-r * 4.6) * 0.8); }
  if (uNe > 0.002) { vec2 p = q - uNp; float y = p.y * 0.94 - p.x * 0.34, x = p.x * 0.94 + p.y * 0.34; c += vec3(0.70, 0.95, 1.0) * uNe * (exp(-dot(p, p) * 900.0) * 2.0 + exp(-y * y * 2600.0) * smoothstep(0.0, -0.02, x) * exp(x * 1.6) * 0.8); }
  gl_FragColor = vec4(c * uA, 1.0); }`;
const FS_T = /* glsl */ `varying vec2 vUv; uniform vec2 uAs; uniform float uA; void main(){ vec2 q = (vUv * 2.0 - 1.0) * uAs; float r = length(q); vec3 c = mix(vec3(0.030, 0.034, 0.085), vec3(0.004, 0.005, 0.016), smoothstep(0.0, 1.7, r)); gl_FragColor = vec4(c, uA); }`;

export function createMikroskop() {
  const N = 34 /* jádra */,
    E = 90 /* elektrony */,
    M = N + E,
    BOX = 5.2;
  const scena = new THREE.Scene(),
    kam = new THREE.PerspectiveCamera(42, 1, 0.1, 60),
    sP = new THREE.Scene(),
    sT = new THREE.Scene(),
    cO = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  kam.position.set(0, 0, 9);
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const P = new Float32Array(M * 4),
    Q = new Float32Array(M * 4),
    V = new Float32Array(M * 3);
  const aP = new THREE.InstancedBufferAttribute(new Float32Array(M * 4), 4),
    aQ = new THREE.InstancedBufferAttribute(new Float32Array(M * 4), 4);
  g.setAttribute('aP', aP);
  g.setAttribute('aQ', aQ);
  g.instanceCount = M;
  const U = { uT: { value: 0 }, uA: { value: 1 } };
  const mesh = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: U,
      vertexShader: VS,
      fragmentShader: FS,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
    })
  );
  mesh.frustumCulled = false;
  scena.add(mesh);
  const UP = {
    uAs: { value: new THREE.Vector2(1, 1) },
    uA1: { value: new THREE.Vector2() },
    uB1: { value: new THREE.Vector2() },
    uPole: { value: 0 },
    uT: U.uT,
    uBl: { value: 0 },
    uZr: { value: 0 },
    uS: { value: new THREE.Vector2() },
    uNe: { value: 0 },
    uNp: { value: new THREE.Vector2() },
    uA: U.uA,
  };
  const q2 = (fs, u, x) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial(
        Object.assign(
          {
            uniforms: u,
            vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
            fragmentShader: fs,
            transparent: true,
            depthTest: false,
            depthWrite: false,
          },
          x || {}
        )
      )
    );
    m.frustumCulled = false;
    return m;
  };
  sP.add(q2(FS_P, UP, { blending: THREE.AdditiveBlending }));
  sT.add(q2(FS_T, { uAs: UP.uAs, uA: U.uA }));
  let sd = 77;
  const rnd = () => ((sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0), sd / 4294967296);
  const D = {
    rezim: 'volne',
    t: 0,
    cas: 0,
    kus: 0,
    bl: 0,
    zr: 0,
    zrC: 0,
    ne: 0,
    rych: 1,
    rychC: 1,
    pole: 0,
    ost: 1,
    ostC: 1,
  };
  for (let i = 0; i < M; i++) {
    const e = i >= N;
    P[4 * i] = (rnd() * 2 - 1) * BOX * 1.5;
    P[4 * i + 1] = (rnd() * 2 - 1) * BOX * 0.9;
    P[4 * i + 2] = (rnd() * 2 - 1) * BOX - 1;
    P[4 * i + 3] = e ? 0.035 + 0.03 * rnd() : 0.26;
    const s = e ? 5.5 : 1.9;
    for (let k = 0; k < 3; k++) V[3 * i + k] = (rnd() * 2 - 1) * s;
    Q.set([e ? 2 : 0, e ? 0.8 : 1, 0, rnd()], 4 * i);
  }
  /* předepsané setkání dvojice: u = −1 … 1 (0 = nejblíž), jiný úhel pro každý pokus */
  const DV = [
    { th: 0.25, b: 0.16, d0: 4.6, od: 0.95 },
    { th: -0.55, b: 0.05, d0: 4.6, od: -0.45 },
    { th: 2.65, b: 0.1, d0: 4.6, od: 0.62 },
  ];
  const PER = 3.1;
  function dvojice(u, k, spoj) {
    const o = DV[k % 3],
      ct = Math.cos(o.th),
      st = Math.sin(o.th);
    let l, a;
    if (spoj) {
      l = Math.max(0.2, 2.3 * Math.max(0, -u) ** 1.35 + 0.2);
      a = 0;
    } else {
      l = 0.46 + 2.1 * Math.pow(Math.abs(u), 1.28); /* zpomalí, zaváhá, odrazí se */
      a = o.od * hl(clamp((u + 0.22) / 0.5)) * 1.35;
    }
    const c2 = Math.cos(a),
      s2 = Math.sin(a),
      x = l * ct,
      y = l * st + o.b * (1 - Math.min(1, Math.abs(u)));
    return [x * c2 - y * s2, x * s2 + y * c2, l];
  }
  const O = {
    /* volne | dvojice | cekej | fuze | foton */
    nastav(m, rychle) {
      D.rezim = m;
      D.cas = 0;
      D.zrC = m === 'foton' ? 1 : 0;
      D.rychC = m === 'cekej' ? 5 : m === 'volne' ? 1 : 0.45;
      D.ostC = m === 'dvojice' || m === 'fuze' || m === 'foton' ? 0.16 : 1;
      D.rozpad = m === 'fuze' ? 0 : -1;
      if (rychle) {
        D.rych = D.rychC;
        D.ost = D.ostC;
        D.zr = D.zrC;
        if (m === 'fuze') D.cas = 4;
      }
    },
    zahrej: (renderer) => (renderer.compile(sT, cO), renderer.compile(scena, kam), renderer.compile(sP, cO)),
    stav: () => ({ rezim: D.rezim, cas: D.cas, bl: D.bl, zr: D.zr }),
    vypni() {
      Object.assign(D, { rezim: 'volne', zr: 0, zrC: 0, bl: 0, ne: 0, pole: 0, ost: 1, ostC: 1, rych: 1, rychC: 1 });
    },
    kresli(renderer, W, H, dt, now, sila) {
      dt = Math.min(dt, 0.05);
      D.t += dt;
      D.cas += dt;
      D.rych += (D.rychC - D.rych) * Math.min(1, dt * 1.8);
      D.ost += (D.ostC - D.ost) * Math.min(1, dt * 2.2);
      D.zr += (D.zrC - D.zr) * Math.min(1, dt * 1.6);
      const m = D.rezim,
        h = dt * D.rych,
        par = m === 'dvojice' || m === 'fuze' || m === 'foton';
      /* ostatní částice: volný let, odpuzování, návrat z druhé strany */
      for (let i = par ? 3 : 0; i < N; i++) {
        const a = 4 * i,
          v = 3 * i;
        let vz = 0;
        for (let j = par ? 3 : 0; j < N; j++) {
          if (j === i) continue;
          const dx = P[a] - P[4 * j],
            dy = P[a + 1] - P[4 * j + 1],
            dz = P[a + 2] - P[4 * j + 2],
            r2 = dx * dx + dy * dy + dz * dz;
          if (r2 > 5) continue;
          const f = (1.5 / (r2 + 0.12)) * h;
          V[v] += dx * f;
          V[v + 1] += dy * f;
          V[v + 2] += dz * f;
          if (r2 < 1.1) vz = Math.max(vz, 1 - r2 / 1.1);
        }
        const s = Math.hypot(V[v], V[v + 1], V[v + 2]),
          c = s > 3.4 ? 3.4 / s : s < 1.2 ? 1.2 / Math.max(s, 0.1) : 1;
        for (let k = 0; k < 3; k++) {
          V[v + k] *= 1 + (c - 1) * 0.15;
          P[a + k] += V[v + k] * h;
        }
        Q[a + 2] += (vz - Q[a + 2]) * Math.min(1, dt * 6);
        Q[a + 1] = D.ost;
        P[a + 3] = 0.26;
      }
      for (let i = N; i < M; i++) {
        for (let k = 0; k < 3; k++) P[4 * i + k] += V[3 * i + k] * h * 0.8;
        Q[4 * i + 1] = 0.8 * (0.35 + 0.65 * D.ost);
      }
      const bx = BOX * Math.max(1.1, (W / H) * 0.86),
        B = [bx, BOX * 0.8, BOX * 0.9];
      for (let i = par ? 3 : 0; i < M; i++)
        for (let k = 0; k < 3; k++) {
          const x = P[4 * i + k] - (k === 2 ? -1 : 0);
          if (x > B[k]) P[4 * i + k] -= 2 * B[k];
          else if (x < -B[k]) P[4 * i + k] += 2 * B[k];
        }
      /* dvojice v popředí */
      let poleC = 0;
      const zP = 3.4;
      if (par) {
        let x = 0,
          y = 0,
          l = 9,
          t3 = 0,
          spoj = false;
        if (m === 'dvojice') {
          const k = Math.floor(D.cas / PER),
            u = ((D.cas % PER) / PER) * 2 - 1;
          [x, y, l] = dvojice(u * 1.35, k, false);
          poleC = clamp(1.25 - l) * 1.1;
        } else {
          /* fúze: 0–0,55 s sblížení, záblesk, neutrino odletí, po 1 s třetí proton, vznik fotonu */
          const u = m === 'foton' ? 9 : D.cas;
          spoj = u > 0.5;
          [x, y, l] = spoj ? [0.2, 0.055, 0.2] : dvojice(-1.2 * (1 - u / 0.5), 0, true);
          if (spoj && !D.bylo) {
            D.bylo = true;
            if (u < 3) D.bl = 1.15;
            D.ne = u < 3 ? 1 : 0;
            D.neT = 0;
          }
          t3 = clamp((u - 1.05) / 0.55);
          if (t3 >= 1 && !D.bylo3) {
            D.bylo3 = true;
            if (u < 3) D.bl = Math.max(D.bl, 0.6);
            D.zrC = 1;
          }
        }
        if (m !== 'fuze' && m !== 'foton') D.bylo = D.bylo3 = false;
        const R = 0.46;
        P.set([x, y, zP, R, -x, -y, zP, R], 0);
        Q.set([0, 1, poleC, 0.1, spoj ? 1 : 0, 1, poleC, 0.6], 0);
        if (spoj) {
          const e = hl(t3),
            w = 0.5 + D.t * 0.8;
          P.set([3.6 * (1 - e) + 0.16 * Math.cos(w), -2.2 * (1 - e) - 0.24, zP + 0.02, R], 8);
          Q.set([0, t3 > 0 || m === 'foton' ? 1 : 0, 0, 0.35], 8);
        } else {
          Q[9] = 0;
        }
        /* promítnutí dvojice do obrazu pro kreslení pole a fotonu */
        const f = 1 / Math.tan((kam.fov * Math.PI) / 360) / (9 - zP);
        UP.uA1.value.set(x * f, y * f);
        UP.uB1.value.set(-x * f, -y * f);
        UP.uS.value.set(0, 0);
        if (D.zr > 0.01 && spoj) UP.uS.value.set(0.34 * hl(clamp(D.zr * 1.2)), 0.3 * hl(clamp(D.zr * 1.2)));
      } else {
        D.bylo = D.bylo3 = false;
        for (let i = 0; i < 3; i++) P[4 * i + 3] = 0.26;
      }
      D.pole += (poleC - D.pole) * Math.min(1, dt * 9);
      D.bl *= Math.exp(-dt * 2.4);
      D.neT = (D.neT || 0) + dt;
      UP.uNp.value.set(-D.neT * 3.4 * 0.94, -D.neT * 3.4 * -0.34);
      UP.uNp.value.x *= -1;
      UP.uNp.value.y *= 1;
      UP.uNe.value = D.ne * (D.neT < 1.3 ? 1 : 0);
      UP.uPole.value = D.pole;
      UP.uBl.value = D.bl;
      UP.uZr.value = D.zr * (0.92 + 0.08 * Math.sin(D.t * 7));
      /* kreslí se odzadu: nejdřív elektrony a jádra, dvojice v popředí nakonec */
      for (let i = 0, j = 4 * (M - 1); i < 4 * M; i += 4, j -= 4)
        for (let k = 0; k < 4; k++) {
          aP.array[j + k] = P[i + k];
          aQ.array[j + k] = Q[i + k];
        }
      aP.needsUpdate = aQ.needsUpdate = true;
      U.uT.value = D.t;
      U.uA.value = sila;
      kam.aspect = W / H;
      kam.updateProjectionMatrix();
      kam.position.x = Math.sin(D.t * 0.13) * 0.18;
      UP.uAs.value.set(W / H, 1);
      renderer.render(sT, cO);
      renderer.render(scena, kam);
      renderer.render(sP, cO);
    },
  };
  return O;
}

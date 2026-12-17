// Soustava 200 – řez Sluncem (3.1, F-SLU-03). Výseč (jako dílek pomeranče) vyříznutá z kotouče: vnější slupka se otevře
// nejvíc, zářivá zóna pod ní méně, jádro zůstane celé. Slupku vyřezává shader Slunce (uRez v SUN_FS), tady jsou stěny řezu,
// povrch zářivé zóny, jádro a jeho záře. Hranice vrstev 0,713 a 0,25 poloměru podle Modelu S; barvy jsou ilustrace
// (čím světlejší, tím teplejší), skutečné světlo v jádru je rentgenové.
import * as THREE from 'three';

export const R_KONV = 0.713,
  R_JADRO = 0.25;

const ZAKLAD = /* glsl */ `
#include <common>
#include <logdepthbuf_pars_fragment>
uniform float uT; uniform float uOp; uniform vec3 uZv3;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn2(vec2 x){ vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ return 0.55 * vn2(p) + 0.28 * vn2(p * 2.13 + 7.1) + 0.17 * vn2(p * 4.31 + 3.7); }
vec3 ven(vec3 c){ return 1.0 - exp(-c * 1.15); }
`;
const VS = /* glsl */ `
#include <common>
#include <logdepthbuf_pars_vertex>
uniform float uUhel; varying vec2 vQ; varying vec3 vN; varying vec3 vP;
void main(){ vQ = position.xz; vec3 p = vec3(position.x * cos(uUhel), position.x * sin(uUhel), position.z);
  vN = normalize(mat3(modelMatrix) * vec3(-sin(uUhel), cos(uUhel), 0.0)); vP = (modelMatrix * vec4(p, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  #include <logdepthbuf_vertex>
}`;
const VS_K = /* glsl */ `
#include <common>
#include <logdepthbuf_pars_vertex>
varying vec3 vO; varying vec3 vN; varying vec3 vP;
void main(){ vO = position; vN = normalize(mat3(modelMatrix) * position); vP = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  #include <logdepthbuf_vertex>
}`;
/* konvektivní zóna: teplota ze spočítaného proudění (nitro_proud.js), třikrát dokola po obvodu, navíc jemná kresba */
const FS_KONV = /* glsl */ `
precision highp sampler3D;
${ZAKLAD}
varying vec2 vQ; varying vec3 vN; varying vec3 vP; uniform float uStr; uniform sampler3D tKo; uniform float uCas;
void main(){
  #include <logdepthbuf_fragment>
  float r = length(vQ), th = atan(vQ.y, vQ.x), v = clamp((r - ${R_KONV}) / (1.0 - ${R_KONV}), 0.0, 1.0);
  float x = (uStr > 0.5 ? -th : th) * 0.15915494 * 3.0 + 0.25 + uStr * 0.37;
  float T = texture(tKo, vec3(x, v * 0.994 + 0.003, uCas)).r, js = fb(vec2(x * 170.0, v * 15.0 - uT * 0.35 * sign(T - 0.5))) - 0.5;
  float t = (T - 0.5) * 1.75 + 0.36 + js * 0.10;
  t += 0.30 * smoothstep(0.06, 0.0, v) + 0.45 * smoothstep(0.975, 1.0, v);
  vec3 c = mix(vec3(0.050, 0.004, 0.0008), vec3(0.50, 0.075, 0.006), smoothstep(-0.25, 0.24, t));
  c = mix(c, vec3(1.02, 0.285, 0.030), smoothstep(0.18, 0.50, t)); c = mix(c, vec3(2.1, 1.10, 0.33), smoothstep(0.46, 0.92, t));
  c *= 1.0 + 1.0 * uZv3.x - 0.55 * max(uZv3.y, uZv3.z);
  gl_FragColor = vec4(ven(c) * uOp, 1.0);
  #include <colorspace_fragment>
}`;
/* zářivá zóna: klid, plynulý přechod, jen jiskření světla, které se odráží od částice k částici */
const FS_ZAR = /* glsl */ `
${ZAKLAD}
varying vec2 vQ; varying vec3 vN; varying vec3 vP;
void main(){
  #include <logdepthbuf_fragment>
  float r = length(vQ), u = clamp((r - ${R_JADRO}) / (${R_KONV} - ${R_JADRO}), 0.0, 1.0);
  vec3 c = mix(vec3(1.70, 0.86, 0.25), vec3(0.58, 0.135, 0.016), pow(u, 0.55));
  float g = 0.0; for (int k = 0; k < 2; k++) { float s = k == 0 ? 54.0 : 118.0; vec2 i = floor(vQ * s), f = fract(vQ * s) - 0.5; float h = h21(i + float(k) * 31.0);
    float tw = pow(max(0.0, sin(uT * (1.1 + 2.4 * h) + h * 40.0)), 30.0); vec2 o = (vec2(h21(i + 3.1), h21(i + 8.7)) - 0.5) * 0.7; float dd = dot(f - o, f - o);
    g += tw * (exp(-dd * 150.0) + 0.16 * exp(-dd * 16.0)) * (k == 0 ? 1.0 : 0.75); }
  c += vec3(1.9, 1.35, 0.7) * g * (1.1 - 0.5 * u);
  c *= 0.94 + 0.12 * fb(vQ * 7.0);
  c *= 1.0 - 0.45 * smoothstep(0.010, 0.0, ${R_KONV} - r);               // tenká linka na hranici vrstev
  c *= 1.0 + 0.7 * uZv3.y - 0.45 * max(uZv3.x, uZv3.z);
  gl_FragColor = vec4(ven(c) * uOp, 1.0);
  #include <colorspace_fragment>
}`;
/* povrch zářivé zóny (koule 0,713 R) s vlastní, užší výsečí */
const FS_KOULE = /* glsl */ `
${ZAKLAD}
varying vec3 vO; varying vec3 vN; varying vec3 vP; uniform vec2 uV;
void main(){
  #include <logdepthbuf_fragment>
  float d = abs(mod(atan(vO.y, vO.x) - uV.x + PI, 2.0 * PI) - PI); if (d < uV.y) discard;
  float mu = max(dot(normalize(vN), normalize(-vP)), 0.0);
  float n = vn2(vO.xy * 9.0 + uT * 0.05) * 0.5 + vn2(vO.yz * 14.0 - uT * 0.04) * 0.5;
  vec3 c = vec3(0.70, 0.185, 0.024) * (0.72 + 0.40 * n) * (0.42 + 0.72 * mu);
  c *= 1.0 + 0.7 * uZv3.y - 0.45 * max(uZv3.x, uZv3.z);
  gl_FragColor = vec4(ven(c) * uOp, 1.0);
  #include <colorspace_fragment>
}`;
const FS_JADRO = /* glsl */ `
${ZAKLAD}
varying vec3 vO; varying vec3 vN; varying vec3 vP;
void main(){
  #include <logdepthbuf_fragment>
  float mu = max(dot(normalize(vN), normalize(-vP)), 0.0);
  vec3 o = normalize(vO); float n = fb(o.xy * 7.0 + uT * 0.10) * 0.5 + fb(o.zy * 9.0 - uT * 0.13) * 0.5, m = fb(o.yz * 17.0 + vec2(uT * 0.22, 0.0));
  float j = 0.55 * n + 0.45 * m; vec3 c = mix(vec3(0.95, 0.36, 0.065), vec3(1.75, 1.02, 0.36), pow(mu, 0.8)) * (0.42 + 1.15 * j);
  c = mix(c, vec3(3.0, 2.5, 1.7), smoothstep(0.50, 0.74, j) * 0.75);
  vec2 q = vec2(atan(o.y, o.x) * 9.0, o.z * 24.0), i = floor(q), f = fract(q) - 0.5; float h = h21(i), tw = pow(max(0.0, sin(uT * (1.5 + 2.5 * h) + h * 50.0)), 40.0);
  c += vec3(6.0, 5.4, 4.2) * tw * exp(-dot(f, f) * 42.0) * smoothstep(0.05, 0.4, mu);      // jiskry: fúze (jen znázornění)
  c *= 1.0 + 0.5 * uZv3.z - 0.40 * max(uZv3.x, uZv3.y);
  gl_FragColor = vec4(1.0 - exp(-c * 0.95), 1.0);
  #include <colorspace_fragment>
}`;
const VS_ZARE = /* glsl */ `
#include <common>
#include <logdepthbuf_pars_vertex>
uniform float uS; varying vec2 vQ;
void main(){ vQ = position.xy; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); mv.xy += position.xy * uS; gl_Position = projectionMatrix * mv;
  #include <logdepthbuf_vertex>
}`;
const FS_ZARE = /* glsl */ `
#include <common>
#include <logdepthbuf_pars_fragment>
varying vec2 vQ; uniform float uI;
void main(){
  #include <logdepthbuf_fragment>
  float r = length(vQ); if (r > 1.0) discard; float k = 1.0 - r;
  float a = 0.12 * exp(-r * r * 16.0) + 0.075 * exp(-r * r * 3.2);
  gl_FragColor = vec4(vec3(1.0, 0.74, 0.40) * a * k * uI, 1.0);
  #include <colorspace_fragment>
}`;

/* půlměsícová (půlkruhová) stěna řezu mezi poloměry r1 a r2, x = vzdálenost od osy, z = podél osy */
function stena(r1, r2, nt = 96, nr = 10) {
  const g = new THREE.BufferGeometry(),
    p = [],
    ix = [];
  for (let i = 0; i <= nt; i++) {
    const t = -Math.PI / 2 + (Math.PI * i) / nt;
    for (let j = 0; j <= nr; j++) {
      const r = r1 + ((r2 - r1) * j) / nr;
      p.push(Math.cos(t) * r, 0, Math.sin(t) * r);
    }
  }
  for (let i = 0; i < nt; i++)
    for (let j = 0; j < nr; j++) {
      const a = i * (nr + 1) + j,
        b = a + nr + 1;
      ix.push(a, b, a + 1, a + 1, b, b + 1);
    }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  return g;
}

export function createRez(tKo) {
  const G = new THREE.Group();
  G.matrixAutoUpdate = true;
  G.visible = false;
  const uT = { value: 0 },
    uCas = { value: 0 },
    uOp = { value: 1 },
    uZv3 = { value: new THREE.Vector3() },
    uV = { value: new THREE.Vector2(0, 0) };
  const mat = (vs, fs, u, x) =>
    new THREE.ShaderMaterial(
      Object.assign(
        { uniforms: Object.assign({ uT, uOp, uZv3 }, u), vertexShader: vs, fragmentShader: fs, side: THREE.DoubleSide },
        x || {}
      )
    );
  const gK = stena(R_KONV, 0.9995),
    gZ = stena(R_JADRO * 0.96, R_KONV, 96, 8);
  const uh = [0, 1].map(() => ({ value: 0 })),
    uh2 = [0, 1].map(() => ({ value: 0 }));
  const deti = [];
  const pridej = (g, m) => {
    const o = new THREE.Mesh(g, m);
    o.frustumCulled = false;
    G.add(o);
    deti.push(o);
    return o;
  };
  for (let s = 0; s < 2; s++) {
    pridej(gK, mat(VS, FS_KONV, { uUhel: uh[s], uStr: { value: s }, tKo: { value: tKo }, uCas }));
    pridej(gZ, mat(VS, FS_ZAR, { uUhel: uh2[s] }));
  }
  const koule = pridej(
    new THREE.SphereGeometry(R_KONV, 96, 64),
    mat(VS_K, FS_KOULE, { uV }, { side: THREE.FrontSide })
  );
  koule.rotation.x = 0;
  pridej(new THREE.SphereGeometry(R_JADRO, 64, 40), mat(VS_K, FS_JADRO, {}, { side: THREE.FrontSide }));
  const uI = { value: 0 },
    uS = { value: 1 };
  const zare = pridej(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: { uI, uS },
      vertexShader: VS_ZARE,
      fragmentShader: FS_ZARE,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    })
  );
  zare.renderOrder = 5;
  return {
    group: G,
    /* a0 = azimut středu výseče (soustava tělesa), o = otevření 0–1, zv = [konvekce, záření, jádro] zvýraznění 0–1, Rkm,
       cas = místo ve smyčce proudění 0–1 */
    set(a0, o, t, zv, Rkm, cas) {
      G.visible = o > 0.002;
      if (!G.visible) return;
      const a = 1.02 * o,
        b = 0.66 * Math.max(0, Math.min(1, (o - 0.35) / 0.65));
      uh[0].value = a0 - a;
      uh[1].value = a0 + a;
      uh2[0].value = a0 - b;
      uh2[1].value = a0 + b;
      uV.value.set(a0, b);
      uT.value = t;
      uCas.value = cas;
      uZv3.value.set(zv[0], zv[1], zv[2]);
      uI.value = 1.1 * Math.max(0, Math.min(1, (o - 0.3) / 0.7));
      uS.value = Rkm * 0.95;
      return a;
    },
  };
}

// Soustava 200 – dokončení obrazu z povrchu (3.3): zastínění koutů (AO) z hloubky, přízemní mlha s paprsky Slunce, záře jasných míst
// (bloom), hloubka ostrosti a tónová křivka. Vstupem je krajina nakreslená do vlastního cíle: lineární jas scény (může být větší než 1),
// krytí a logaritmická hloubka. Průchody běží v polovičním a čtvrtinovém rozlišení, každý jde vypnout (S.efekty) a dražší z nich běží
// jen v nejvyšší kvalitě. Přehled principů, cena a měření: docs/KRAJINA.md 18.
import * as THREE from 'three';
import { TONE, TON } from './tonovani.js';

const VS = `in vec3 position; out vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const HLOUBKA = `
uniform sampler2D tD;
uniform vec2 uTan;
uniform float uLF;
float wD(vec2 uv){ return exp2(texture(tD, uv).r * uLF) - 1.0; }
vec3 bod(vec2 uv, float w){ return vec3((uv * 2.0 - 1.0) * uTan * w, -w); }
/* bod plochy přesně ve středu bodu hloubky (při polovičním rozlišení leží střed na hranici dvou bodů a výběr by kolísal) */
vec4 bodT(vec2 uv){ ivec2 n = textureSize(tD, 0), p = clamp(ivec2(floor(uv * vec2(n))), ivec2(0), n - 1);
  float w = exp2(texelFetch(tD, p, 0).r * uLF) - 1.0; return vec4(bod((vec2(p) + 0.5) / vec2(n), w), w); }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }`;
/* zastínění okolím: kolem bodu se ve spirále podívá na sousedy; kdo vyčnívá nad jeho tečnou rovinu, ubírá mu oblohu. Poloměr je v metrech
   (u nohou půl metru, s dálkou roste), takže zastíní styk kamene se zemí i patu domu. */
const AO_FS = `precision highp float;
precision highp sampler2D;
in vec2 vUv; out vec4 oC;
uniform vec2 uPx;
uniform float uR, uSil;
${HLOUBKA}
const int N = 10;
void main(){
  vec2 uv0 = vUv + uPx * 0.25;
  vec4 P4 = bodT(uv0);
  float w = P4.w;
  if (w > 1500.0) { oC = vec4(1.0, w, 0.0, 1.0); return; }
  vec3 P = P4.xyz;
  vec2 ex = vec2(uPx.x, 0.0), ey = vec2(0.0, uPx.y);
  vec4 Pl = bodT(uv0 - ex), Pr = bodT(uv0 + ex), Pb = bodT(uv0 - ey), Pt = bodT(uv0 + ey);
  /* u kraje obrazu by soused byl tentýž bod: vzít druhého */
  vec3 dx = (abs(Pr.w - w) < abs(w - Pl.w) || uv0.x < uPx.x * 2.0) && uv0.x < 1.0 - uPx.x * 2.0 ? Pr.xyz - P : P - Pl.xyz;
  vec3 dy = (abs(Pt.w - w) < abs(w - Pb.w) || uv0.y < uPx.y * 2.0) && uv0.y < 1.0 - uPx.y * 2.0 ? Pt.xyz - P : P - Pb.xyz;
  vec3 N0 = normalize(cross(dx, dy));
  float R = uR * (1.0 + 0.05 * w), rp = min(0.5 * R / (w * uTan.y), 0.11), ph = ign(gl_FragCoord.xy) * 6.2831853, asp = uTan.y / uTan.x, s = 0.0, R2 = R * R;
  for (int i = 0; i < N; i++) {
    float t = (float(i) + 0.5) / float(N), a = ph + float(i) * 2.3999632 * 1.7;
    vec2 uv = vUv + vec2(cos(a) * asp, sin(a)) * rp * t;
    if (uv.x <= 0.0 || uv.x >= 1.0 || uv.y <= 0.0 || uv.y >= 1.0) continue;
    vec3 v = bodT(uv).xyz - P;
    float d2 = dot(v, v), f = max(0.0, 1.0 - d2 / R2);
    s += f * f * max(0.0, dot(v, N0) / sqrt(d2 + 1e-6) - 0.06 - 0.0012 * w);
  }
  float ao = clamp(1.0 - uSil * s / float(N), 0.0, 1.0);
  oC = vec4(mix(ao, 1.0, smoothstep(500.0, 1500.0, w)), w, 0.0, 1.0);
}`;
/* rozmazání jen po téže ploše: soused s jinou hloubkou nepřispěje, jinak by stín z kamene přetekl na obzor */
const AOB_FS = `precision highp float;
precision highp sampler2D;
in vec2 vUv; out vec4 oC;
uniform sampler2D tA;
uniform vec2 uPx;
void main(){
  vec2 c = texture(tA, vUv).rg;
  float s = 0.0, n = 0.0;
  for (int j = -2; j < 2; j++) for (int i = -2; i < 2; i++) {
    vec2 q = texture(tA, vUv + (vec2(float(i), float(j)) + 0.5) * uPx).rg;
    float k = max(0.0, 1.0 - abs(q.g - c.g) / (0.03 * c.g + 0.05));
    s += q.r * k; n += k;
  }
  oC = vec4(n > 0.01 ? s / n : c.r, c.g, 0.0, 1.0);
}`;
/* přízemní mlha: krátký pochod po paprsku pohledu vrstvou, jejíž hustota ubývá s výškou a převaluje se podle šumu. Světlo Slunce v ní
   rozptýlené dopředu se násobí tím, kolik oblohy je vidět na cestě ke Slunci v obraze – za stromy a kopci tak vzniknou paprsky. */
const MLHA_FS = `precision highp float;
precision highp sampler2D;
in vec2 vUv; out vec4 oC;
uniform sampler2D tSum;
uniform vec3 uRtW, uUpW, uFwW, uOko, uSl, uBS, uBO;
uniform vec2 uSUv;
uniform float uHus, uVrs, uZem, uCas, uSVid, uPap, uDos;
${HLOUBKA}
const int N = 12;
float hust(vec3 p){
  float h = max(0.0, p.y - uZem);
  vec2 q = p.xz / 130.0 + vec2(uCas * 0.006, uCas * 0.002);
  float n = texture(tSum, q).g * 0.65 + texture(tSum, q * 3.1 - vec2(uCas * 0.011, 0.0)).b * 0.35;
  return exp(-h / uVrs) * smoothstep(0.25, 0.75, n + 0.20 - 0.10 * h / uVrs);
}
void main(){
  float w = wD(vUv);
  vec3 r = uFwW + (vUv.x * 2.0 - 1.0) * uTan.x * uRtW + (vUv.y * 2.0 - 1.0) * uTan.y * uUpW;
  float L = length(r);
  vec3 d = r / L;
  /* úsek paprsku uvnitř vrstvy (shora vstoupí až u jejího vršku, nahoru z ní vyjde) */
  float vrch = uZem + 5.0 * uVrs, zac = 0.0, kon = w * L;
  if (uOko.y > vrch) { zac = d.y < -1e-4 ? (uOko.y - vrch) / -d.y : 1e9; }
  else if (d.y > 1e-4) kon = min(kon, (vrch - uOko.y) / d.y);
  kon = min(kon - zac, uDos);
  /* paprsky: průměr viditelné oblohy na úsečce k Slunci v obraze */
  float vid = 1.0;
  if (uSVid > 0.0) {
    vec2 st = (uSUv - vUv) / 18.0; float o = 0.0, k = 1.0, ks = 0.0; vec2 u = vUv + st * ign(gl_FragCoord.xy);
    for (int i = 0; i < 18; i++) { float uvn = step(0.0, u.x) * step(u.x, 1.0) * step(0.0, u.y) * step(u.y, 1.0); o += k * mix(1.0, step(0.9999, texture(tD, u).r), uvn); ks += k; k *= 0.94; u += st; }
    vid = mix(1.0, o / ks, uSVid);
  }
  float mu = dot(d, uSl), hg = 0.12 + 0.88 * pow(max(mu, 0.0), 5.0) + 1.6 * pow(max(mu, 0.0), 40.0);
  float T = 1.0, od = 0.0, j = ign(gl_FragCoord.xy + 7.0);
  vec3 S = vec3(0.0);
  if (uHus > 0.0 && kon > 0.0) for (int i = 0; i < N; i++) {
    float a = (float(i) + j) / float(N), b = zac + a * a * kon, du = 2.0 * a * kon / float(N);
    float k = uHus * hust(uOko + d * b) * du, t = exp(-k);
    S += T * (1.0 - t) * (uBS * hg * vid + uBO);
    T *= t;
  }
  /* i bez mlhy: slabý prach ve vzduchu, ve kterém jsou paprsky vidět jen tam, kde jim něco stojí v cestě */
  float pr = uPap * pow(max(mu, 0.0), 6.0) * (vid - 0.0) * smoothstep(0.98, 0.35, vid) * smoothstep(0.02, 0.25, vid);
  oC = vec4(S + uBS * pr, T);
}`;
/* bloom: jasná místa krajiny (zář nad 1: okna v noci, odlesky, láva) a dvě kola zmenšení a rozmazání */
const JAS_FS = `precision highp float;
precision highp sampler2D;
in vec2 vUv; out vec4 oC;
uniform sampler2D tC;
uniform vec2 uPx;
uniform float uPrah;
void main(){
  vec3 s = vec3(0.0);
  for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
    vec3 c = texture(tC, vUv + (vec2(float(i), float(j)) * 2.0 - 1.0) * uPx).rgb;
    float m = max(max(c.r, c.g), c.b);
    s += c * smoothstep(uPrah, uPrah * 1.9, m) * min(1.0, 5.0 / max(m, 1e-4));
  }
  oC = vec4(s * 0.25, 1.0);
}`;
const ROZ_FS = `precision highp float;
precision highp sampler2D;
in vec2 vUv; out vec4 oC;
uniform sampler2D tC;
uniform vec2 uSm;
void main(){
  vec3 s = texture(tC, vUv).rgb * 0.227;
  s += (texture(tC, vUv + uSm * 1.3846).rgb + texture(tC, vUv - uSm * 1.3846).rgb) * 0.3162;
  s += (texture(tC, vUv + uSm * 3.2308).rgb + texture(tC, vUv - uSm * 3.2308).rgb) * 0.0703;
  oC = vec4(s, 1.0);
}`;
/* závěr: hloubka ostrosti (viz 3.0b), zastínění, mlha, tónová křivka, položení přes oblohu a záře */
const KON_FS = `precision highp float;
precision highp sampler2D;
in vec2 vUv; out vec4 oC;
uniform sampler2D tC, tP, tAO, tM, tB1, tB2;
uniform vec2 uPx, uPx2;
uniform float uF, uKn, uDn, uKf, uDf, uMx, uAoK, uMlK, uBlK, uDofK;
${HLOUBKA}
${TONE}
float coc(float d){
  float n = uKn * max(0.0, uDn / max(d, 0.01) - 1.0), f = uKf * smoothstep(uDf, uDf * 5.0, d);
  return min(uMx, n + f) * uDofK;
}
vec3 enc(vec3 c){ c = max(c, vec3(0.0)); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }
vec3 dec(vec3 c){ return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c)); }
void main(){
  vec4 c0 = texture(tC, vUv);
  float w = wD(vUv), r0 = coc(w);
  /* jas nad 6 by při průměrování sousedů přebil celé okolí (zubaté odlesky) */
  c0.rgb *= min(1.0, 6.0 / max(max(c0.r, max(c0.g, c0.b)), 1e-4));
  vec4 acc = c0;
  float wS = 1.0;
  if (r0 > 0.6) {
    for (int k = 1; k < 17; k++) {
      float t = float(k) / 16.0, rr = sqrt(t) * r0, a = float(k) * 2.39996;
      vec2 uv = vUv + vec2(cos(a), sin(a)) * rr * uPx;
      float rk = coc(wD(uv)), v = clamp(rk - rr + 1.0, 0.0, 1.0);
      vec4 q = texture(tC, uv);
      q.rgb *= min(1.0, 6.0 / max(max(q.r, max(q.g, q.b)), 1e-4));
      acc += q * v;
      wS += v;
    }
  }
  acc /= wS;
  vec3 c = acc.a > 1e-4 ? acc.rgb / acc.a : vec3(0.0);
  float a = min(1.0, acc.a / 0.86);
  if (uAoK > 0.0 && a > 0.0) {
    /* poloviční rozlišení: ze čtyř sousedů jen ti ve stejné hloubce */
    vec2 st = vUv / uPx2 - 0.5, f = fract(st), b = (floor(st) + 0.5) * uPx2;
    float s = 0.0, n = 0.0;
    for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
      vec2 q = texture(tAO, b + vec2(float(i), float(j)) * uPx2).rg;
      float k = (i == 0 ? 1.0 - f.x : f.x) * (j == 0 ? 1.0 - f.y : f.y) * max(0.002, 1.0 - abs(q.g - w) / (0.04 * w + 0.06));
      s += q.r * k; n += k;
    }
    float ao = s / max(n, 1e-4), l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    /* zastínění bere světlo oblohy, ne přímé Slunce: jasně osvětlená plocha ztmavne jen málo; tmavý kout dostane barvu okolí */
    ao = mix(ao, 1.0, 0.62 * smoothstep(0.05, 0.45, l));
    c *= mix(vec3(1.0), pow(vec3(ao), vec3(1.0, 1.04, 1.08)), uAoK);
  }
  vec3 p = texture(tP, vUv).rgb;
  vec4 m = uMlK > 0.0 ? texture(tM, vUv) : vec4(0.0, 0.0, 0.0, 1.0);
  c = c * m.a + m.rgb;
  vec3 o = p;
  if (m.a < 0.9999 || dot(m.rgb, vec3(1.0)) > 1e-5) o = enc(min(dec(p) * m.a + kTone(m.rgb), vec3(1.0)));
  o = mix(o, enc(kTone(c)), a);
  if (uBlK > 0.0) { vec3 b = (texture(tB1, vUv).rgb * 0.55 + texture(tB2, vUv).rgb * 0.45) * uBlK; b = enc(b / (1.0 + b)); o = o + b * (1.0 - o); }
  oC = vec4(o, 1.0);
}`;

export function createObraz(renderer) {
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const orth = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    sc = new THREE.Scene(),
    pl = new THREE.Mesh(tri, null);
  pl.frustumCulled = false;
  sc.add(pl);
  const latka = (fs, un) =>
    new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: VS,
      fragmentShader: fs,
      uniforms: un,
      depthTest: false,
      depthWrite: false,
      blending: THREE.NoBlending,
    });
  const f = (v = 0) => ({ value: v }),
    v2 = () => ({ value: new THREE.Vector2() }),
    v3 = () => ({ value: new THREE.Vector3() }),
    tx = () => ({ value: null });
  /* společné: hloubka a rozměr obrazu */
  const H = { tD: tx(), uTan: v2(), uLF: f(18) };
  const ao = latka(AO_FS, { ...H, uPx: v2(), uR: f(0.5), uSil: f(2.6) }),
    aob = latka(AOB_FS, { tA: tx(), uPx: v2() }),
    mlha = latka(MLHA_FS, {
      ...H,
      tSum: tx(),
      uRtW: v3(),
      uUpW: v3(),
      uFwW: v3(),
      uOko: v3(),
      uSl: v3(),
      uBS: v3(),
      uBO: v3(),
      uSUv: v2(),
      uHus: f(),
      uVrs: f(6),
      uZem: f(),
      uCas: f(),
      uSVid: f(),
      uPap: f(),
      uDos: f(900),
    }),
    jas = latka(JAS_FS, { tC: tx(), uPx: v2(), uPrah: f(1) }),
    roz = latka(ROZ_FS, { tC: tx(), uSm: v2() }),
    kon = latka(KON_FS, {
      ...H,
      ...TON,
      tC: tx(),
      tP: tx(),
      tAO: tx(),
      tM: tx(),
      tB1: tx(),
      tB2: tx(),
      uPx: v2(),
      uPx2: v2(),
      uF: f(20),
      uKn: f(2.5),
      uDn: f(5),
      uKf: f(1.4),
      uDf: f(600),
      uMx: f(9),
      uDofK: f(1),
      uAoK: f(),
      uMlK: f(),
      uBlK: f(),
    });
  let W = 0,
    HH = 0,
    C = null;
  const cil = (w, h, typ = THREE.HalfFloatType, o = {}) =>
    new THREE.WebGLRenderTarget(Math.max(2, w), Math.max(2, h), {
      type: typ,
      depthBuffer: false,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      ...o,
    });
  function rozmery(w, h) {
    if (C && W === w && HH === h) return;
    uklid();
    W = w;
    HH = h;
    const h2 = [Math.ceil(w / 2), Math.ceil(h / 2)],
      h4 = [Math.ceil(w / 4), Math.ceil(h / 4)],
      h8 = [Math.ceil(w / 8), Math.ceil(h / 8)];
    C = {
      /* obloha a vesmír složené dřív, než se přes ně položí krajina */
      poz: cil(w, h, THREE.UnsignedByteType),
      kraj: new THREE.WebGLRenderTarget(w, h, {
        type: THREE.HalfFloatType,
        samples: 4,
        depthTexture: new THREE.DepthTexture(w, h, THREE.FloatType),
      }),
      ao: cil(...h2, THREE.HalfFloatType, {
        format: THREE.RGFormat,
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
      }),
      aob: cil(...h2, THREE.HalfFloatType, {
        format: THREE.RGFormat,
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
      }),
      mlha: cil(...h4),
      b1: cil(...h4),
      b1b: cil(...h4),
      b2: cil(...h8),
      b2b: cil(...h8),
    };
  }
  function uklid() {
    if (!C) return;
    for (const c of Object.values(C)) {
      if (c.depthTexture) c.depthTexture.dispose();
      c.dispose();
    }
    C = null;
  }
  function kresli(m, kam) {
    pl.material = m;
    renderer.setRenderTarget(kam);
    renderer.render(sc, orth);
  }
  /** Dokončí obraz na obrazovku. o = { poz: obloha a vesmír, tan:[x,y], far, dof:{…}, ao, mlha:{…}|null, bloom, prah } */
  function dokonci(o) {
    const D = C.kraj.depthTexture;
    H.tD.value = D;
    H.uTan.value.set(o.tan[0], o.tan[1]);
    H.uLF.value = Math.log2(o.far + 1);
    const K = kon.uniforms;
    if (o.ao > 0) {
      ao.uniforms.uPx.value.set(1 / W, 1 / HH);
      kresli(ao, C.ao);
      aob.uniforms.tA.value = C.ao.texture;
      aob.uniforms.uPx.value.set(1 / C.ao.width, 1 / C.ao.height);
      kresli(aob, C.aob);
      K.tAO.value = C.aob.texture;
      K.uPx2.value.set(1 / C.ao.width, 1 / C.ao.height);
    }
    K.uAoK.value = o.ao;
    if (o.mlha) {
      const u = mlha.uniforms,
        m = o.mlha;
      for (const k in m) if (u[k]) u[k].value && u[k].value.copy ? u[k].value.copy(m[k]) : (u[k].value = m[k]);
      kresli(mlha, C.mlha);
      K.tM.value = C.mlha.texture;
    }
    K.uMlK.value = o.mlha ? 1 : 0;
    if (o.bloom > 0) {
      jas.uniforms.tC.value = C.kraj.texture;
      jas.uniforms.uPx.value.set(1 / W, 1 / HH);
      jas.uniforms.uPrah.value = o.prah || 1;
      kresli(jas, C.b1);
      const rozmaz = (a, b, z) => {
        roz.uniforms.tC.value = z.texture;
        roz.uniforms.uSm.value.set(1 / a.width, 0);
        kresli(roz, b);
        roz.uniforms.tC.value = b.texture;
        roz.uniforms.uSm.value.set(0, 1 / a.height);
        kresli(roz, a);
      };
      rozmaz(C.b1, C.b1b, C.b1);
      rozmaz(C.b2, C.b2b, C.b1);
      rozmaz(C.b2, C.b2b, C.b2);
      K.tB1.value = C.b1.texture;
      K.tB2.value = C.b2.texture;
    }
    K.uBlK.value = o.bloom;
    K.tC.value = C.kraj.texture;
    K.tP.value = o.poz;
    K.uPx.value.set(1 / W, 1 / HH);
    for (const k in o.dof) K[k].value = o.dof[k];
    kresli(kon, null);
  }
  return { rozmery, dokonci, uklid, cile: () => C, ao: ao.uniforms };
}

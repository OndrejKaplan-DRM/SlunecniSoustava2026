// Oblačná moře obřích planet z pohledu nad mraky (verze 3.2; dřív zvlněná mřížka se šumem, která vypadala jako sádrové duny).
// Tvar a světlo oblaků počítá předem tools/ilustrace/oblaka/oblaka.c (paprsky objemem, metoda „Nubis“) do panoramat kolem
// místa 1,5 km nad vršky: světlo Slunce v pěti výškách nad obzorem, výhled na oblohu, barva vrstvy, dálka a krytí. Tady se
// z nich každý snímek složí obraz: barvy planety × skutečné světlo Slunce a oblohy + vzduch mezi okem a oblakem.
//  • Panoráma je natočené podle Slunce (azimut 0 = Slunce), mezi dvěma sousedními výškami Slunce se plynule prolíná.
//  • Pohyb: bod moře se najde průsečíkem paprsku s koulí oblačné hladiny a posouvá se po větru ve dvou střídajících se
//    fázích, v každém místě jindy, takže prolnutí není vidět. Věže a obzor stojí (jsou stovky kilometrů daleko).
//  • Sestup z výšky: tentýž průsečík platí i pro oči výš, jen se bod hledá v panoramatu z 1,5 km; drobná kresba se objeví až
//    níž, z výšky by byla radiálně rozmazaná.
//  • Řasy (vlákna ledu vysoko nad mořem, nápadné na Neptunu) jsou zvláštní dlaždice v rovině nad hlavou.
import * as THREE from 'three';
import { AS } from '../core/asset.js';
import MORE from '../data/more.json';

const H0 = 1500 /* m, výška očí, pro kterou jsou panoramata */,
  VYSKY = [0.6, 4, 12, 30, 78] /* °, výšky Slunce jednotlivých rovin světla */,
  DAL_VEZE = 170e3 /* m, typická dálka věží (posun při sestupu) */,
  KV = 832 / 1536; /* podíl výšky panoramatu, pro který je uložené krytí */

/* p = barvy (lineární): propady, střed, vršky; cir = krytí řas, zc = jejich výška (km). Barvy podle snímků: Jupiter Juno
   (PIA21972), Saturn Cassini (PIA11141), Uran a Neptun podle Irwina a kol. (2024): Uran světle modrozelený, Neptun o něco modřejší –
   proti skutečnosti je Neptun sytější, ať se obě planety dají rozeznat (stejně jako na mapě v aplikaci). */
const TELESA = {
  jupiter: { pan: 'jupiter', p: [0.36, 0.15, 0.055, 0.8, 0.52, 0.3, 0.96, 0.91, 0.83], cir: 0.3, zc: 45 },
  saturn: { pan: 'saturn', p: [0.46, 0.31, 0.13, 0.78, 0.61, 0.36, 0.95, 0.87, 0.68], cir: 0.34, zc: 60 },
  uranus: { pan: 'uranus', p: [0.2, 0.44, 0.5, 0.42, 0.7, 0.75, 0.8, 0.93, 0.95], cir: 0.22, zc: 45 },
  neptune: { pan: 'neptune', p: [0.04, 0.15, 0.42, 0.14, 0.37, 0.74, 0.8, 0.9, 1], cir: 0.72, zc: 42 },
  /* nad oblaky Venuše a nad oparem Titanu: hladká vrstva bez věží, tvary Uranu */
  venus: { pan: 'uranus', p: [0.72, 0.56, 0.31, 0.9, 0.8, 0.56, 0.97, 0.93, 0.8], cir: 0.12, zc: 8 },
  titan: { pan: 'uranus', p: [0.5, 0.26, 0.07, 0.7, 0.41, 0.14, 0.82, 0.56, 0.26], cir: 0, zc: 40 },
};

const FS = (TONE) => `
varying vec2 vN;
uniform vec3 uRt, uUp, uFw, uS, uExt, uNG, uSl, uSv, uNb, uP0, uP1, uP2;
uniform vec2 uTan, uRes, uVitr;
uniform float uExpS, uFogOn, uNight, uHsc, uPol, uVys, uAzS, uCas, uTp, uMix, uDen, uJem, uPrum, uCir, uZc;
uniform sampler2D uSkyL, tL0, tL1, tK, tV, tRp, tRv;
const float DVE_PI = 6.28318531;
${TONE}
/* azimut od Slunce a výška nad obzorem (rad) → místo v panoramatu (rozvrh řádků jako v oblaka.c) */
vec2 naMape(float az, float el){
  float e = degrees(el), v = e > -12.0 ? 0.48 * (30.0 - e) / 42.0 : 0.48 + 0.52 * (sqrt(45.5 * 45.5 - 130.0 * (e + 12.0)) - 45.5) / 65.0;
  return vec2(az / DVE_PI, v);
}
/* bod moře (m od místa pod očima) → místo v panoramatu */
vec2 bodMore(vec2 p){
  float g = clamp(length(p), 1.0, 0.985 * sqrt(2.0 * ${H0}.0 * uPol));
  return naMape(atan(p.x, p.y) - uAzS, -atan(${H0}.0 / g + g / (2.0 * uPol)));
}
vec2 zlom(vec2 g){ return vec2(g.x - floor(g.x + 0.5), g.y); } /* švem azimutu ±180° derivace neskáče */
float svetlo(vec2 uv, vec2 gx, vec2 gy){
  float a = textureGrad(tL0, uv, gx, gy).r, b = textureGrad(tL1, uv, gx, gy).r;
  return mix(a * a, b * b, uMix) * 1.6;
}
vec3 vlastnosti(vec2 uv){ /* výhled na oblohu, barva, dálka */
  float y = clamp(uv.y, 0.001, 0.999) / 3.0;
  return vec3(textureLod(tV, vec2(uv.x, y), 0.0).r, textureLod(tV, vec2(uv.x, y + 1.0 / 3.0), 0.0).r, textureLod(tV, vec2(uv.x, y + 2.0 / 3.0), 0.0).r);
}
vec3 barva(float c){ return mix(mix(uP0, uP1, clamp(c * 2.0, 0.0, 1.0)), uP2, clamp(c * 2.0 - 1.0, 0.0, 1.0)); }
/* vzduch mezi okem a oblakem: dk = dálka (km), y = o kolik je místo výš než oči (km) */
vec3 vzduch(vec3 c, float dk, float y, vec3 Lh, float sz){
  float hustota = y > 0.2 ? uHsc * (1.0 - exp(-y / uHsc)) / y : 1.0;
  vec3 T = exp(-uExt * dk * hustota), Tc = exp(-uExt * uHsc / max(sz, 0.02));
  c = kTone(c);
  float lc = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(c, lc * vec3(0.86, 0.95, 1.12), uNight * 0.8); /* v noci barvy blednou */
  return c * T + Lh * min(vec3(1.0), (1.0 - T) / (1.0 - Tc)) * uFogOn;
}
void main(){
  vec3 d = normalize(uFw + vN.x * uTan.x * uRt + vN.y * uTan.y * uUp), Lh = kTone(texture2D(uSkyL, gl_FragCoord.xy / uRes).rgb * uExpS) + uNG * 1.2;
  float hz = max(length(d.xy), 1e-5), H = uVys, az = atan(d.x, d.y), el = asin(clamp(d.z, -1.0, 1.0));
  /* kde paprsek protne hladinu moře (koule) */
  float sd = -d.z, q = sd * sd - 2.0 * H * hz * hz / uPol;
  bool more = sd > 0.0 && q > 0.0;
  vec2 P = d.xy * (2.0 * H / (max(sd, 1e-4) + sqrt(max(q, 0.0))));
  float j = 0.5 * sin(P.x * 6.1e-4 + 1.7 * sin(P.y * 4.3e-4)) + 0.5 * sin(P.y * 7.7e-4 + 1.3 * sin(P.x * 2.9e-4)),
    f0 = fract(uCas / uTp + 0.3 * j), f1 = fract(f0 + 0.5), w = abs(2.0 * f0 - 1.0);
  vec2 uv0 = bodMore(P - uVitr * (f0 - 0.5) * uTp), uv1 = bodMore(P - uVitr * (f1 - 0.5) * uTp);
  /* věže: jako obraz v dálce 170 km; při sestupu z výšky leží níž */
  float elV = atan(d.z / hz + (H - ${H0}.0) / ${DAL_VEZE}.0), dip = sqrt(2.0 * ${H0}.0 / uPol);
  vec2 uvV = naMape(az - uAzS, elV);
  /* řasy: rovina vysoko nad mořem */
  vec2 Q = d.xy * (2.0 * uZc / (max(d.z, 0.003) + sqrt(d.z * d.z + 2.0 * uZc * hz * hz / uPol))) + uVitr * uCas * 6.0;
  Q = vec2(Q.x * 0.878 - Q.y * 0.479, Q.x * 0.479 + Q.y * 0.878);
  vec2 r1 = Q / vec2(3.6e6, 1.4e6), r2 = Q / vec2(2.2e6, 8.0e5) + vec2(0.3, 0.0), r3 = Q / vec2(6.2e5, 2.3e5) + vec2(0.0, 0.4);
  vec2 g0x = zlom(dFdx(uv0)), g0y = zlom(dFdy(uv0)), g1x = zlom(dFdx(uv1)), g1y = zlom(dFdy(uv1)), gVx = zlom(dFdx(uvV)), gVy = zlom(dFdy(uvV)),
    a1x = dFdx(r1), a1y = dFdy(r1), a2x = dFdx(r2), a2y = dFdy(r2), a3x = dFdx(r3), a3y = dFdy(r3);
  vec3 c = vec3(0.0);
  float a = 0.0;
  if (uCir > 0.0 && d.z > 0.003 && H < 30000.0) {
    float pas = textureGrad(tRp, r1, a1x, a1y).r, v = 0.62 * textureGrad(tRv, r2, a2x, a2y).r + 0.45 * textureGrad(tRv, r3, a3x, a3y).r,
      tau = smoothstep(0.78 - 0.5 * uCir, 1.25 - 0.45 * uCir, pas) * v * v * 1.6 * uCir / max(d.z + 0.05, 0.08),
      k = (1.0 - exp(-tau)) * 0.94 * smoothstep(0.004, 0.08, d.z), mu = max(dot(d, uS), 0.0);
    vec3 r = uP2 * (uSv * (0.55 + 0.55 * pow(mu, 6.0) + 0.1 * mu * mu) * (0.8 + 0.25 * exp(-tau)) + uNb);
    r = vzduch(r, 0.001 * uZc / max(d.z, 0.05), 0.001 * uZc, Lh, d.z);
    c = r * k; a = k;
  }
  if (more) {
    float w0 = 1.0 - w, nr = inversesqrt(w0 * w0 + w * w),
      L = mix(svetlo(uv0, g0x, g0y), svetlo(uv1, g1x, g1y), w0 > 0.999 ? 0.0 : w),
      Lm = mix(svetlo(uv0, g0x * 12.0 + vec2(0.0015, 0.0), g0y * 12.0 + vec2(0.0, 0.006)), svetlo(uv1, g1x * 12.0 + vec2(0.0015, 0.0), g1y * 12.0 + vec2(0.0, 0.006)), w);
    vec3 m = mix(vlastnosti(uv0), vlastnosti(uv1), w);
    L = max(0.0, Lm + (L - Lm) * nr); /* prolnutí dvou fází nesmí ubrat kresbu */
    L = mix(uPrum, L, uJem) * uDen;
    vec3 r = barva(mix(0.55, m.y, uJem)) * (L * uSl + mix(0.97, m.x, uJem) * uNb);
    c = vzduch(r, 0.06 * exp2(13.4 * m.z) * H / ${H0}.0, 0.0, Lh, 0.0); a = 1.0;
  }
  if (elV > -dip && uvV.y > 0.0 && uvV.y < ${KV.toFixed(6)}) {
    float k = textureGrad(tK, vec2(uvV.x, uvV.y / ${KV.toFixed(6)}), vec2(gVx.x, gVx.y / ${KV.toFixed(6)}), vec2(gVy.x, gVy.y / ${KV.toFixed(6)})).r;
    if (k > 0.004) {
      vec3 m = vlastnosti(uvV);
      float dk = 0.06 * exp2(13.4 * m.z), y = max(0.0, dk * (tan(elV) + dk * 500.0 / uPol));
      vec3 r = barva(m.y) * (svetlo(uvV, gVx, gVy) * uDen * mix(uSl, uSv, clamp(y * 1000.0 / uZc, 0.0, 1.0)) + m.x * uNb);
      r = vzduch(r, dk, y, Lh, max(d.z, 0.0));
      c = mix(c, r, k); a = mix(a, 1.0, k);
    }
  }
  if (a < 0.003) discard;
  gl_FragColor = vec4(c / a, 1.0);
  #include <colorspace_fragment>
  /* zrno pod prahem viditelnosti: bez pruhů v plynulých přechodech */
  gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 200.0;
  gl_FragColor = vec4(gl_FragColor.rgb * a, a);
}`;

/* U = společné uniformy krajiny, sky = uniformy oblohy (směry kamery a Slunce), maly = poloviční textury (telefon, úsporná třída) */
export function createOblaka({ renderer, U, sky, TONE, tri, wake }) {
  const prazdna = new THREE.DataTexture(new Uint8Array([0]), 1, 1, THREE.RedFormat);
  prazdna.needsUpdate = true;
  const v3 = () => ({ value: new THREE.Vector3() }),
    u = {
      uRt: sky.uRt,
      uUp: sky.uUp,
      uFw: sky.uFw,
      uTan: sky.uTan,
      uS: sky.uS,
      uSkyL: U.uSkyL,
      uRes: U.uRes,
      uExpS: U.uExpS,
      uExt: U.uExt,
      uHsc: U.uHsc,
      uFogOn: U.uFogOn,
      uNG: U.uNG,
      uNight: U.uNight,
      uSl: v3(),
      uSv: v3(),
      uNb: v3(),
      uP0: v3(),
      uP1: v3(),
      uP2: v3(),
      uVitr: { value: new THREE.Vector2(12, 0) },
    };
  for (const k of ['uPol', 'uVys', 'uAzS', 'uCas', 'uMix', 'uDen', 'uJem', 'uPrum', 'uCir', 'uZc']) u[k] = { value: 0 };
  u.uTp = { value: 16 };
  for (const k of ['tL0', 'tL1', 'tK', 'tV', 'tRp', 'tRv']) u[k] = { value: prazdna };
  const mat = new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader: 'varying vec2 vN; void main(){ vN = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: FS(TONE),
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
    }),
    mesh = new THREE.Mesh(tri, mat);
  mesh.frustumCulled = false;
  mesh.visible = false;
  /* textury jedné planety: cesta → { t, stav: 0 stahuje se, 1 v grafice, −1 nejde } */
  let pan = null,
    maly = false,
    tex = new Map();
  const cesta = (co) => `krajina/more_${pan}_${maly ? 'm' : ''}${co}.webp`;
  function nacti(p, zmenseniny) {
    let z = tex.get(p);
    if (z) return z.pr;
    const moje = tex;
    z = { t: null, stav: 0, pr: null };
    tex.set(p, z);
    z.pr = fetch(AS(p))
      .then((r) => {
        if (!r.ok) throw new Error('http ' + r.status);
        return r.blob();
      })
      .then((b) => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))
      .then((bm) => {
        if (tex !== moje) return bm.close(); /* mezitím jiná planeta nebo vzlet */
        const t = new THREE.Texture(bm);
        t.flipY = false;
        t.format = THREE.RedFormat;
        t.internalFormat = 'R8';
        t.colorSpace = THREE.NoColorSpace;
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = /rasy/.test(p) ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
        t.generateMipmaps = !!zmenseniny;
        t.minFilter = zmenseniny ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
        t.anisotropy = zmenseniny ? 4 : 1;
        t.needsUpdate = true;
        renderer.initTexture(t);
        bm.close(); /* v grafice už je; obraz v paměti by zabral 37 MB */
        z.t = t;
        z.stav = 1;
        wake();
      })
      .catch(() => {
        z.stav = -1;
      });
    return z.pr;
  }
  function uklid() {
    for (const z of tex.values()) if (z.t) z.t.dispose();
    tex = new Map();
    pan = null;
    mesh.visible = false;
    for (const k of ['tL0', 'tL1', 'tK', 'tV', 'tRp', 'tRv']) u[k].value = prazdna;
  }
  renderer.domElement.addEventListener('webglcontextrestored', uklid);
  /* dvě sousední roviny světla a jejich poměr */
  function roviny(vyska) {
    let n = 0;
    while (n < 3 && vyska > VYSKY[n + 1]) n++;
    return [n, Math.max(0, Math.min(1, (vyska - VYSKY[n]) / (VYSKY[n + 1] - VYSKY[n])))];
  }
  /* co je pro výšku Slunce (°) potřeba; slib se splní, až je v grafice všechno */
  function priprav(id, vyska, usporna) {
    const T = TELESA[id];
    if (!T || !MORE[T.pan]) return Promise.resolve();
    const m = usporna || renderer.capabilities.maxTextureSize < 6144;
    if (T.pan !== pan || m !== maly) {
      uklid();
      pan = T.pan;
      maly = m;
    }
    const [n] = roviny(vyska),
      p = [nacti(cesta('k'), true), nacti(cesta('v')), nacti(cesta(n), true), nacti(cesta(n + 1), true)];
    if (T.cir) p.push(nacti('krajina/rasy_p.webp', true), nacti('krajina/rasy_v.webp', true));
    return Promise.all(p);
  }
  const hotova = (p) => {
    const z = tex.get(p);
    return z && z.stav === 1 ? z.t : null;
  };
  return {
    mesh,
    umi: (id) => !!(TELESA[id] && MORE[TELESA[id].pan]),
    priprav,
    uklid,
    hotovo: () => mesh.visible,
    /* obzor podle věží: výška (rad) v azimutu az (rad od severu), azS = azimut Slunce */
    obzor: (az, azS) => {
      const a = ((((az - azS) * 180) / Math.PI) % 360) + 360;
      return (MORE[pan].obz[Math.floor(a) % 360] * Math.PI) / 180;
    },
    /* za snímek: o = { id, R (m), vys (m nad vršky), vyska Slunce (°), azS (rad), sl, sv, nb = světlo Slunce u moře a ve výšce řas
       a světlo oblohy (už dělené π), vitr (±1), usporna } */
    nastav(o) {
      const T = TELESA[o.id],
        [n, k] = roviny(o.vyska);
      priprav(o.id, o.vyska, o.usporna);
      const a = hotova(cesta(n)),
        b = hotova(cesta(n + 1)),
        K = hotova(cesta('k')),
        V = hotova(cesta('v')),
        Rp = hotova('krajina/rasy_p.webp'),
        Rv = hotova('krajina/rasy_v.webp');
      mesh.visible = !!((a || b) && K && V);
      if (!mesh.visible) return false;
      u.tL0.value = a || b;
      u.tL1.value = b || a;
      u.tK.value = K;
      u.tV.value = V;
      if (Rp && Rv) {
        u.tRp.value = Rp;
        u.tRv.value = Rv;
      }
      u.uCir.value = Rp && Rv ? T.cir : 0;
      u.uZc.value = T.zc * 1000;
      u.uMix.value = k;
      const s = Math.max(0, Math.min(1, (o.vyska + 1.3) / 1.9));
      u.uDen.value = s * s * (3 - 2 * s);
      const L = MORE[pan].L;
      u.uPrum.value = L[n] + (L[n + 1] - L[n]) * k;
      const j = Math.max(0, Math.min(1, (22000 - (o.vys - H0)) / 17000));
      u.uJem.value = j * j * (3 - 2 * j);
      u.uPol.value = o.R;
      u.uVys.value = o.vys;
      u.uAzS.value = o.azS;
      u.uCas.value = (performance.now() / 1000) % 7200;
      u.uVitr.value.set(12 * (o.vitr < 0 ? -1 : 1), 0);
      u.uSl.value.fromArray(o.sl);
      u.uSv.value.fromArray(o.sv);
      u.uNb.value.fromArray(o.nb);
      u.uP0.value.fromArray(T.p, 0);
      u.uP1.value.fromArray(T.p, 3);
      u.uP2.value.fromArray(T.p, 6);
      return true;
    },
    stav: () => ({
      pan,
      maly,
      textury: [...tex].map(([p, z]) => [p.split('/').pop(), z.stav]),
      videt: mesh.visible,
    }),
  };
}

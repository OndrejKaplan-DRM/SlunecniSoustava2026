// Soustava 200 – panorama okna (3.2): skutečná krajina kolem dokola (dist/obr/pano_*.webp, obloha je průhledná) a za ní obloha
// spočítaná pro místo a čas: 7 000 hvězd z katalogu Yale, Mléčná dráha a světlo vesnice nad obzorem. Kreslí se do skrytého
// plátna WebGL a scéna si ho bere jako obrázek; kamera (azimut, výška, zorné pole) se smí otáčet, i pod obzor.
import { STAR_N, STAR_POS, STAR_MAG, STAR_TK } from '../../data/stardata.js';
import { AS } from '../../core/asset.js';
import { obr } from './obrazky.js';

const DEG = Math.PI / 180;
const dec64 = (s, T) => new T(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer);

/* otočení z rovníkové soustavy J2000 do místní (východ, sever, nahoru); řádky matice. jd = světový čas, precese IAU 1976 */
export function natoceni(jd, sirka, delka) {
  const T = (jd - 2451545) / 36525,
    as = DEG / 3600,
    zeta = (2306.2181 * T + 0.30188 * T * T) * as,
    z = (2306.2181 * T + 1.09468 * T * T) * as,
    th = (2004.3109 * T - 0.42665 * T * T) * as,
    lst = ((280.46061837 + 360.98564736629 * (jd - 2451545) + delka) % 360) * DEG,
    f = sirka * DEG,
    [cz, sz, ct, st, cx, sx] = [Math.cos(z), Math.sin(z), Math.cos(th), Math.sin(th), Math.cos(zeta), Math.sin(zeta)],
    P = [
      [cz * ct * cx - sz * sx, -cz * ct * sx - sz * cx, -cz * st],
      [sz * ct * cx + cz * sx, -sz * ct * sx + cz * cx, -sz * st],
      [st * cx, -st * sx, ct],
    ],
    L = [
      [-Math.sin(lst), Math.cos(lst), 0],
      [-Math.sin(f) * Math.cos(lst), -Math.sin(f) * Math.sin(lst), Math.cos(f)],
      [Math.cos(f) * Math.cos(lst), Math.cos(f) * Math.sin(lst), Math.sin(f)],
    ];
  return L.map((r) => [0, 1, 2].map((j) => r[0] * P[0][j] + r[1] * P[1][j] + r[2] * P[2][j]));
}
/* barva hvězdy podle teploty (K), 0–1 */
function barva(K) {
  const t = K / 100,
    m = (x) => Math.min(1, Math.max(0, x));
  return [
    t <= 66 ? 1 : m(1.292936 * (t - 60) ** -0.1332),
    t <= 66 ? m(0.39008 * Math.log(t) - 0.63184) : m(1.129891 * (t - 60) ** -0.0755),
    t >= 66 ? 1 : t <= 19 ? 0 : m(0.5432 * Math.log(t - 10) - 1.19625),
  ];
}

const VS_PLOCHA = `attribute vec2 a; varying vec2 v; void main(){ v = a; gl_Position = vec4(a, 0.0, 1.0); }`;
const SMER = `precision highp float; varying vec2 v; uniform vec2 uR; uniform float uF; uniform vec3 uX, uY, uZ;
vec3 smer(){ return normalize(uZ * uF + uX * v.x * uR.x * 0.5 + uY * v.y * uR.y * 0.5); }`;
/* obloha: tma s modrým nádechem, k obzoru světlejší, teplá záře nad vesnicí, Mléčná dráha z mapy aplikace */
const FS_NEBE = `${SMER}
uniform sampler2D tM; uniform mat3 uE; uniform float uM; uniform vec2 uV; uniform float uJ;
float sum(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){ vec3 d = smer(); float h = max(d.z, -0.02);
  vec3 c = mix(vec3(0.022, 0.036, 0.080), vec3(0.0048, 0.0085, 0.026), smoothstep(0.0, 0.60, h));
  c += vec3(0.003, 0.011, 0.012) * exp(-pow((h - 0.15) / 0.12, 2.0));
  float a = atan(d.x, d.y) - uV.x; a = atan(sin(a), cos(a));
  c += uV.y * vec3(0.120, 0.074, 0.040) * exp(-a * a * 0.9) * exp(-h * 6.0);
  vec3 e = d * uE; /* transponovaná: místní → J2000 */
  float ra = atan(e.y, e.x), ua = fract(0.25 - ra * 0.15915494);
  float de = asin(clamp(e.z, -1.0, 1.0));
  vec2 p = vec2(ua, de * 0.31830989 + 0.5), q = vec2(2.2 / 2048.0, 2.2 / 1024.0);
  vec3 m = vec3(0.0); /* vyhlazená, ať není vidět mřížka mapy */
  for (int i = 0; i < 9; i++) m += texture2D(tM, p + q * vec2(mod(float(i), 3.0) - 1.0, floor(float(i) / 3.0) - 1.0)).rgb / 9.0;
  m = max(m - 0.05, 0.0); c += m * m * uM * vec3(0.82, 0.92, 1.12) * smoothstep(0.02, 0.35, h);
  c *= uJ; c = 1.055 * pow(max(c, 0.0), vec3(0.41667)) - 0.055 * step(0.0031308, c);
  gl_FragColor = vec4(c + (sum(gl_FragCoord.xy) - 0.5) / 255.0, 1.0); }`;
const FS_ZEM = `${SMER}
uniform sampler2D tP; uniform float uP, uV0, uJ, uH;
void main(){ vec3 d = smer(); float a = atan(d.x, d.y) * 0.15915494 + uP, el = asin(clamp(d.z, -1.0, 1.0));
  float y = (uV0 - el) / (uV0 + 1.5707963);
  if (y < 0.0) discard;
  vec4 c = texture2D(tP, vec2(fract(a), y));
  vec3 b = pow(c.rgb, vec3(uH)) * uJ;
  gl_FragColor = vec4(b * c.a, c.a); }`;
const VS_HV = `attribute vec3 a; attribute vec4 b; uniform mat3 uL; uniform vec3 uX, uY, uZ; uniform vec2 uR; uniform float uF, uT, uG, uD;
varying vec3 vC; varying float vB;
void main(){ vec3 d = uL * a; float z = dot(d, uZ);
  gl_Position = vec4(dot(d, uX) * uF * 2.0 / uR.x, dot(d, uY) * uF * 2.0 / uR.y, 0.0, z); if (z <= 0.02) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  float vzd = 1.0 / (max(d.z, 0.0) + 0.035), ext = pow(10.0, -0.4 * 0.19 * min(vzd, 26.0));
  float bl = 1.0 + 0.34 * sin(uT * (7.0 + 9.0 * fract(a.x * 91.7)) + a.y * 700.0) * sin(uT * 3.1 + a.z * 911.0) * clamp(vzd * 0.22, 0.2, 1.0);
  float I = pow(10.0, -0.4 * (b.x - 1.0) * 0.74) * ext * bl * uG, L = log(1.0 + I * 6.0) / 2.302585;
  vB = smoothstep(0.55, 1.5, L); float s = dot(b.yzw, vec3(0.3333));
  vC = max(mix(vec3(s), b.yzw, 1.5), 0.0) * clamp(0.16 + 0.95 * L, 0.0, 1.35);
  gl_PointSize = (1.9 + 3.1 * L + 15.0 * vB) * uD; if (d.z < -0.02) gl_PointSize = 0.0; }`;
const FS_HV = `precision highp float; varying vec3 vC; varying float vB;
void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float r = length(q), s = 1.0 + 3.4 * vB;
  float j = exp(-r * r * 3.4 * s * s), h = vB * (0.26 * exp(-r * 5.0) + 0.10 * exp(-r * 2.3));
  float a = (j + h) * (1.0 - smoothstep(0.78, 1.0, r));
  gl_FragColor = vec4(mix(vC, vec3(dot(vC, vec3(0.3333)) * 1.25), j * 0.4) * a, 0.0); }`;

/* p: { obraz, horni (° horní okraj panoramatu), posun (° panoramatu proti skutečnému azimutu), jd, sirka, delka, vesnice (° az.) } */
export function createPanorama(p) {
  const cv = document.createElement('canvas'),
    gl = cv.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: true }),
    M = natoceni(p.jd, p.sirka, p.delka),
    E = [M[0][0], M[1][0], M[2][0], M[0][1], M[1][1], M[2][1], M[0][2], M[1][2], M[2][2]]; /* po sloupcích */
  const kam = { az: 200 * DEG, el: 0.4, fov: 62 * DEG };
  const P = { cv, kam, jas: 1, zem: 1, gama: 1, mlecna: 1, hvezdy: 1, W: 0, H: 0, F: 1, ok: false };
  let X = [1, 0, 0],
    Y = [0, 0, 1],
    Z = [0, 1, 0];
  const baze = () => {
    const [sa, ca, se, ce] = [Math.sin(kam.az), Math.cos(kam.az), Math.sin(kam.el), Math.cos(kam.el)];
    X = [ca, -sa, 0];
    Y = [-sa * se, -ca * se, ce];
    Z = [sa * ce, ca * ce, se];
  };
  /* směr (azimut, výška ve °) → bod obrazu, nebo null za zády */
  P.bod = (az, el) => {
    const [a, e] = [az * DEG, el * DEG],
      d = [Math.sin(a) * Math.cos(e), Math.cos(a) * Math.cos(e), Math.sin(e)],
      s = (u) => d[0] * u[0] + d[1] * u[1] + d[2] * u[2],
      z = s(Z);
    return z > 0.05 ? [P.W / 2 + (P.F * s(X)) / z, P.H / 2 - (P.F * s(Y)) / z] : null;
  };
  /* bod v prostoru kolem pozorovatele [na východ, na sever, nahoru] v metrech → [x, y, hloubka] (hloubka < 0 = za zády) */
  P.bod3 = (v) => {
    const s = (u) => v[0] * u[0] + v[1] * u[1] + v[2] * u[2],
      z = s(Z),
      q = P.F / Math.max(z, 0.02);
    return [P.W / 2 + s(X) * q, P.H / 2 - s(Y) * q, z];
  };
  /* místní směr hvězdy (rektascenze, deklinace J2000 ve °) → [azimut, výška] ve ° */
  P.kde = (ra, de) => {
    const [r, d] = [ra * DEG, de * DEG],
      v = [Math.cos(d) * Math.cos(r), Math.cos(d) * Math.sin(r), Math.sin(d)],
      o = M.map((q) => q[0] * v[0] + q[1] * v[1] + q[2] * v[2]);
    return [((Math.atan2(o[0], o[1]) / DEG) % 360) + (o[0] < 0 ? 360 : 0), Math.asin(o[2]) / DEG];
  };
  if (!gl) return ((P.kresli = () => null), (P.konec = () => {}), P);
  const sh = (t, s) => {
      const q = gl.createShader(t);
      gl.shaderSource(q, s);
      gl.compileShader(q);
      if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) console.error('panorama: ' + gl.getShaderInfoLog(q));
      return q;
    },
    prog = (vs, fs) => {
      const q = gl.createProgram(),
        u = {};
      gl.attachShader(q, sh(gl.VERTEX_SHADER, vs));
      gl.attachShader(q, sh(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(q);
      for (let i = gl.getProgramParameter(q, gl.ACTIVE_UNIFORMS); i--;) {
        const n = gl.getActiveUniform(q, i).name;
        u[n] = gl.getUniformLocation(q, n);
      }
      return { q, u, a: gl.getAttribLocation(q, 'a'), b: gl.getAttribLocation(q, 'b') };
    },
    buf = (d) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
      return b;
    },
    tex = (im, format, otoc) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, otoc);
      gl.texImage2D(gl.TEXTURE_2D, 0, format, format, gl.UNSIGNED_BYTE, im);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    },
    nebe = prog(VS_PLOCHA, FS_NEBE),
    zem = prog(VS_PLOCHA, FS_ZEM),
    hv = prog(VS_HV, FS_HV),
    plocha = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  let tP = null,
    tM = null;
  const hvezdy = (() => {
    const pos = dec64(STAR_POS, Float32Array),
      mag = dec64(STAR_MAG, Uint8Array),
      tk = dec64(STAR_TK, Uint8Array),
      A = new Float32Array(STAR_N * 7);
    for (let i = 0; i < STAR_N; i++) {
      const r = pos[i * 2] * DEG,
        d = pos[i * 2 + 1] * DEG;
      A.set([Math.cos(d) * Math.cos(r), Math.cos(d) * Math.sin(r), Math.sin(d), mag[i] / 30 - 2], i * 7);
      A.set(barva(2000 * 20 ** (tk[i] / 255)), i * 7 + 4);
    }
    return buf(A);
  })();
  const mm = new Image();
  mm.onload = () => (tM = tex(mm, gl.RGB, true));
  mm.src = AS('maps/milkyway.webp');
  const spolecne = (q) => {
    gl.useProgram(q.q);
    gl.uniform2f(q.u.uR, cv.width, cv.height);
    gl.uniform1f(q.u.uF, cv.height / 2 / Math.tan(kam.fov / 2));
    gl.uniform3fv(q.u.uX, X);
    gl.uniform3fv(q.u.uY, Y);
    gl.uniform3fv(q.u.uZ, Z);
  };
  const ctverec = (q) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, plocha);
    gl.enableVertexAttribArray(q.a);
    gl.vertexAttribPointer(q.a, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  /* vykreslí pohled o velikosti W × H bodů CSS; vrací plátno, nebo null, dokud není krajina načtená;
     vyrez = [x0, y0, x1, y1] počítá jen tuhle část (okno ve zdi), zbytek plátna neplatí */
  P.kresli = (W, H, t, k = 1, vyrez = null) => {
    P.W = W;
    P.H = H;
    P.F = H / 2 / Math.tan(kam.fov / 2);
    baze();
    const im = obr(p.obraz);
    if (!tP && im) tP = tex(im, gl.RGBA, false);
    P.ok = !!tP;
    if (!tP) return null;
    const [w, h] = [Math.round(W * k), Math.round(H * k)];
    if (cv.width !== w || cv.height !== h) ((cv.width = w), (cv.height = h));
    gl.viewport(0, 0, w, h);
    if (vyrez) {
      const [x0, y0, x1, y1] = vyrez;
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(
        Math.floor(x0 * k),
        Math.floor(h - y1 * k),
        Math.ceil((x1 - x0) * k) + 1,
        Math.ceil((y1 - y0) * k) + 1
      );
    } else gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    spolecne(nebe);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tM || tP);
    gl.uniform1i(nebe.u.tM, 0);
    gl.uniformMatrix3fv(nebe.u.uE, false, E);
    gl.uniform1f(nebe.u.uM, tM ? 0.2 * P.mlecna : 0);
    gl.uniform2f(nebe.u.uV, (p.vesnice || 0) * DEG, p.vesnice === undefined ? 0 : 1);
    gl.uniform1f(nebe.u.uJ, P.jas);
    ctverec(nebe);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    spolecne(hv);
    gl.uniformMatrix3fv(hv.u.uL, false, E);
    gl.uniform1f(hv.u.uT, t % 1000);
    gl.uniform1f(hv.u.uG, 1.9 * P.hvezdy);
    gl.uniform1f(hv.u.uD, k * Math.max(1.1, Math.min(1.9, H / 640)));
    gl.bindBuffer(gl.ARRAY_BUFFER, hvezdy);
    gl.enableVertexAttribArray(hv.a);
    gl.vertexAttribPointer(hv.a, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(hv.b);
    gl.vertexAttribPointer(hv.b, 4, gl.FLOAT, false, 28, 12);
    gl.drawArrays(gl.POINTS, 0, STAR_N);
    gl.disableVertexAttribArray(hv.b);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    spolecne(zem);
    gl.bindTexture(gl.TEXTURE_2D, tP);
    gl.uniform1i(zem.u.tP, 0);
    gl.uniform1f(zem.u.uP, p.posun / 360 + 0.5);
    gl.uniform1f(zem.u.uV0, p.horni * DEG);
    gl.uniform1f(zem.u.uJ, P.jas * P.zem);
    gl.uniform1f(zem.u.uH, P.gama);
    ctverec(zem);
    return cv;
  };
  P.konec = () => {
    const e = gl.getExtension('WEBGL_lose_context');
    if (e) e.loseContext();
    cv.width = cv.height = 1;
  };
  return P;
}

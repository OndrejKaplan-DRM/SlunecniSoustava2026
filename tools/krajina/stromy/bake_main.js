// Soustava 200 – pečení stromů do atlasu (3.0b). Běží v prohlížeči (tools/krajina/stromy/bake.mjs ho spouští v Chromiu bez displeje).
// Stromy generuje EZ-Tree (Daniel Greenheck, MIT, npm @dgreenheck/ez-tree 1.1.0), palmu vlastní generátor níže.
// Každá varianta stromu se vyfotí z 8 stran pravoúhlou kamerou: barva (s jemným zastíněním uvnitř koruny) a normála
// (u listí „zakulacená“ do koule koruny, aby se koruna na slunci stínovala jako celek). Výstup jde zpět do Node jako PNG.
import * as THREE from 'three';
import { Tree, TreePreset } from '@dgreenheck/ez-tree';

const VIEWS = 8,
  PW = 768,
  PH = 768;
const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(PW, PH, false);
renderer.setClearColor(0x000000, 0);
document.body.appendChild(renderer.domElement);

/* ---------- palma (vlastní generátor): zahnutý kmen s prstenci, 12–16 listů zpeřených do oblouku ---------- */
function rng(s) {
  let a = s >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function listTex() {
  /* zpeřený list: střední žebro a lístky do stran (alfa), světlejší konce */
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 512;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 128, 512);
  for (let k = 0; k < 46; k++) {
    const y = 10 + k * 10.8,
      L = 58 * Math.sin(Math.PI * Math.min(1, (y + 30) / 520)) + 4;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(64, y);
      g.quadraticCurveTo(64 + s * L * 0.5, y + 3, 64 + s * L, y + 16);
      g.quadraticCurveTo(64 + s * L * 0.55, y + 9, 64, y + 6);
      g.closePath();
      const v = 0.78 + 0.22 * Math.sin(k * 1.7 + s);
      g.fillStyle = `rgb(${Math.round(70 * v)},${Math.round(118 * v)},${Math.round(38 * v)})`;
      g.fill();
    }
  }
  g.strokeStyle = 'rgb(120,120,60)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(64, 0);
  g.lineTo(64, 512);
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function kmenTex() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 256;
  const g = c.getContext('2d');
  for (let y = 0; y < 256; y++) {
    const r = (y % 9) / 9,
      v = 0.62 + 0.25 * Math.sin(r * Math.PI) + 0.08 * Math.sin(y * 0.7);
    g.fillStyle = `rgb(${Math.round(118 * v)},${Math.round(100 * v)},${Math.round(80 * v)})`;
    g.fillRect(0, y, 64, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const LIST = listTex(),
  KMEN = kmenTex();
function palma(seed) {
  const R = rng(seed * 7919 + 13),
    grp = new THREE.Group(),
    H = 11 + 5 * R(),
    lean = 0.12 + 0.18 * R(),
    az = R() * Math.PI * 2;
  const pts = [];
  for (let k = 0; k <= 12; k++) {
    const t = k / 12,
      off = lean * H * t * t;
    pts.push(new THREE.Vector3(Math.cos(az) * off, H * t, Math.sin(az) * off));
  }
  const crv = new THREE.CatmullRomCurve3(pts);
  const tube = new THREE.TubeGeometry(crv, 40, 0.22, 8, false);
  /* kmen se k zemi rozšiřuje */
  const p = tube.attributes.position;
  for (let j = 0; j < p.count; j++) {
    const y = p.getY(j),
      t = Math.max(0, Math.min(1, y / H)),
      c = crv.getPoint(t),
      f = 1 + 0.9 * Math.pow(1 - t, 6);
    p.setXYZ(j, c.x + (p.getX(j) - c.x) * f, y, c.z + (p.getZ(j) - c.z) * f);
  }
  tube.computeVertexNormals();
  const uv = tube.attributes.uv;
  for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j), uv.getY(j) * 0 + uv.getX(j) * 14);
  const kmen = new THREE.Mesh(tube, new THREE.MeshBasicMaterial({ map: KMEN, color: 0xffffff }));
  kmen.userData.bark = true;
  grp.add(kmen);
  const top = crv.getPoint(1),
    N = 18 + Math.floor(R() * 5);
  const pos = [],
    uvs = [],
    idx = [];
  let base = 0;
  for (let f = 0; f < N; f++) {
    const fa = (f / N) * Math.PI * 2 + R() * 0.3,
      up = 0.75 - 1.5 * R() * (f % 3 === 0 ? 0.45 : 1),
      len = 5.2 + 1.8 * R(),
      droop = 0.8 + 0.9 * R(),
      wid = 2.1 + 0.6 * R(),
      dir = new THREE.Vector3(Math.cos(fa), 0, Math.sin(fa)),
      side = new THREE.Vector3(-dir.z, 0, dir.x),
      seg = 14;
    for (let s = 0; s <= seg; s++) {
      const t = s / seg,
        x = len * t,
        y = Math.sin(up) * len * t - droop * len * 0.35 * t * t,
        w = wid * Math.sin(Math.PI * Math.min(1, 0.15 + t)) * 0.5,
        tw = 0.5 * t; /* lístky se ke konci stáčejí dolů */
      const c = top.clone().addScaledVector(dir, x * Math.cos(up * 0.5)).add(new THREE.Vector3(0, y, 0));
      for (const sg of [-1, 1]) {
        const q = c.clone().addScaledVector(side, sg * w).add(new THREE.Vector3(0, -Math.abs(sg * w) * tw, 0));
        pos.push(q.x, q.y, q.z);
        uvs.push(sg < 0 ? 0 : 1, 1 - t);
      }
    }
    for (let s = 0; s < seg; s++) {
      const a = base + s * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    base += (seg + 1) * 2;
  }
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  lg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  lg.setIndex(idx);
  lg.computeVertexNormals();
  const listy = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ map: LIST, side: THREE.DoubleSide, alphaTest: 0.5 }));
  listy.userData.leaves = true;
  grp.add(listy);
  return grp;
}

/* ---------- druhy: předvolba EZ-Tree + úpravy; výška v metrech pro aplikaci ---------- */
const P = (n) => structuredClone(TreePreset[n]);
const DRUHY = [
  { id: 'smrk', h: [22, 34], n: 3, o: (s) => {
      const o = P('Pine Large');
      o.leaves.tint = 0x9fb59a;
      return o;
    } },
  { id: 'borovice', h: [15, 26], n: 3, o: () => P('Pine Medium') },
  { id: 'dub', h: [16, 26], n: 3, o: (s) => P(s % 2 ? 'Oak Medium' : 'Oak Large') },
  { id: 'jasan', h: [18, 28], n: 2, o: () => P('Ash Large') },
  /* bříza: kmen a tvar osiky, listí zelené (list osiky v EZ-Tree je podzimní žlutý) */
  { id: 'briza', h: [14, 22], n: 2, o: () => {
      const o = P('Aspen Large');
      o.leaves.type = 'ash';
      o.leaves.tint = 0xe2f5c8;
      o.leaves.size *= 0.8;
      return o;
    } },
  { id: 'briza_p', h: [14, 22], n: 1, o: () => P('Aspen Large') },
  { id: 'ker', h: [1.6, 3.4], n: 3, o: (s) => {
      const o = P(['Bush 1', 'Bush 2', 'Bush 3'][s % 3]);
      if (o.leaves.type === 'aspen') o.leaves.type = 'oak';
      return o;
    } },
  { id: 'tropicky', h: [24, 40], n: 3, o: (s) => {
      const o = P(s % 2 ? 'Ash Large' : 'Oak Large');
      o.leaves.tint = 0x7fd06a;
      o.leaves.size *= 1.15;
      o.leaves.count = Math.round(o.leaves.count * 1.3);
      return o;
    } },
  /* akácie savany: plochý deštník – strom se po vygenerování zploští (měřítko 1,45 : 0,6) */
  { id: 'akacie', h: [6, 11], n: 2, sk: [1.45, 0.6], o: (s) => {
      const o = P(s % 2 ? 'Oak Medium' : 'Ash Medium');
      o.leaves.size *= 0.7;
      o.leaves.count = Math.round(o.leaves.count * 1.4);
      o.leaves.tint = 0xc9d08a;
      return o;
    } },
  { id: 'palma', h: [12, 20], n: 3, palma: true },
  /* zima: listnáče bez listí */
  { id: 'dub_z', zima: true, h: [16, 26], n: 2, o: (s) => {
      const o = P(s % 2 ? 'Oak Medium' : 'Oak Large');
      o.leaves.count = 0;
      return o;
    } },
  { id: 'jasan_z', zima: true, h: [18, 28], n: 1, o: () => {
      const o = P('Ash Large');
      o.leaves.count = 0;
      return o;
    } },
  { id: 'briza_z', zima: true, h: [14, 22], n: 2, o: () => {
      const o = P('Aspen Large');
      o.leaves.count = 0;
      return o;
    } },
];

/* materiály pro dvě fotky: barva (s jemným zastíněním uvnitř koruny) a normála */
const VS = `varying vec3 vP; varying vec3 vN; varying vec2 vUv; uniform mat3 uvTransform;
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal);
  vUv = (uvTransform * vec3(uv, 1.0)).xy; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FS = `uniform sampler2D map; uniform vec3 tint; uniform float aTest, leaf, pass, premul; uniform vec3 C, Rc;
varying vec3 vP; varying vec3 vN; varying vec2 vUv;
void main(){ vec4 c = texture2D(map, vUv); if (premul > 0.5 && c.a > 0.0) c.rgb /= c.a; if (c.a < aTest) discard;
  vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
  vec3 q = (vP - C) / Rc; float r = length(q);
  if (leaf > 0.5) n = normalize(mix(n, normalize(q + vec3(0.0, 0.15, 0.0)), 0.72));
  if (pass < 0.5) {
    float ao = leaf > 0.5 ? mix(0.58, 1.0, smoothstep(0.25, 0.95, r)) : 0.85;
    gl_FragColor = vec4(c.rgb * tint * ao, 1.0);
    #include <colorspace_fragment>
  } else {
    vec3 v = normalize((viewMatrix * vec4(n, 0.0)).xyz);
    gl_FragColor = vec4(v * 0.5 + 0.5, 1.0);
  }
}`;
function mat(src, leaf, C, Rc) {
  if (src.map) src.map.updateMatrix();
  const m = new THREE.ShaderMaterial({
    vertexShader: VS,
    fragmentShader: FS,
    side: THREE.DoubleSide,
    uniforms: {
      map: { value: src.map },
      uvTransform: { value: src.map ? src.map.matrix : new THREE.Matrix3() },
      tint: { value: new THREE.Color(src.color || 0xffffff) },
      aTest: { value: leaf ? Math.max(0.35, src.alphaTest || 0.5) : 0.0 },
      leaf: { value: leaf ? 1 : 0 },
      pass: { value: 0 },
      premul: { value: src.map && src.map.premultiplyAlpha ? 1 : 0 },
      C: { value: C },
      Rc: { value: Rc },
    },
  });
  return m;
}
function texReady(o) {
  let ok = true;
  o.traverse((m) => {
    if (m.material && m.material.map) {
      const im = m.material.map.image;
      if (!im || (im.complete === false) || (im.width === 0 && !(im instanceof HTMLCanvasElement))) ok = false;
    }
  });
  return ok;
}
async function postav(d, s) {
  let obj;
  if (d.palma) obj = palma(s + 1);
  else {
    const t = new Tree();
    const o = d.o(s);
    o.seed = 1000 + s * 7717 + d.id.length * 31;
    t.loadFromJson(o);
    /* zima: listnáč bez listí (EZ-Tree dává list na konec každé větve i při počtu 0) */
    if (d.zima) t.remove(t.leavesMesh);
    if (d.sk) t.scale.set(d.sk[0], d.sk[1], d.sk[0]);
    obj = t;
  }
  for (let k = 0; k < 200 && !texReady(obj); k++) await new Promise((r) => setTimeout(r, 30));
  /* koruna: obal listí (u stromů bez listí obal větví nad třetinou výšky) */
  const box = new THREE.Box3().setFromObject(obj),
    lb = new THREE.Box3();
  obj.traverse((m) => {
    if (m.isMesh && (m === obj.leavesMesh || m.userData.leaves) && m.parent && m.geometry.attributes.position.count) lb.expandByObject(m);
  });
  if (lb.isEmpty()) lb.copy(box).min.y = box.min.y + (box.max.y - box.min.y) * 0.33;
  const C = lb.getCenter(new THREE.Vector3()),
    Rc = lb.getSize(new THREE.Vector3()).multiplyScalar(0.5).max(new THREE.Vector3(0.5, 0.5, 0.5));
  const mats = [];
  obj.traverse((m) => {
    if (!m.isMesh || !m.material) return;
    const leaf = m === obj.leavesMesh || !!m.userData.leaves;
    if (!m.geometry.attributes.position || !m.geometry.attributes.position.count) return;
    const mm = mat(m.material, leaf, C, Rc);
    m.material = mm;
    mats.push(mm);
  });
  /* vodorovný poloměr od osy kmene (aby se při otáčení nic neořízlo) */
  let rMax = 0;
  const v = new THREE.Vector3();
  obj.updateMatrixWorld(true);
  obj.traverse((m) => {
    if (!m.isMesh) return;
    const p = m.geometry.attributes.position;
    for (let j = 0; j < p.count; j += 3) {
      v.fromBufferAttribute(p, j).applyMatrix4(m.matrixWorld);
      rMax = Math.max(rMax, Math.hypot(v.x, v.z));
    }
  });
  return { obj, mats, H: box.max.y - Math.min(0, box.min.y), y0: Math.min(0, box.min.y), rMax };
}

const SEZNAM = [];
for (let i = 0; i < DRUHY.length; i++) for (let s = 0; s < DRUHY[i].n; s++) SEZNAM.push([i, s]);
window.seznam = () => SEZNAM.map(([i, s]) => DRUHY[i].id + ':' + s);
/* jedna varianta: 8 pohledů × (barva, normála) jako PNG */
window.pecJeden = async (k) => {
  const [i, s] = SEZNAM[k],
    d = DRUHY[i];
  const scene = new THREE.Scene();
  const t = await postav(d, s);
  scene.add(t.obj);
  /* čtvercový rámeček, základ kmene dole, malá rezerva */
  const w = Math.max(2 * t.rMax * 1.04, t.H * 1.03),
    h = w,
    cam = new THREE.OrthographicCamera(-w / 2, w / 2, h - 0.01 * h + t.y0, t.y0 - 0.01 * h, 0.1, 1000);
  const views = [];
  for (let v = 0; v < VIEWS; v++) {
    const a = (v / VIEWS) * Math.PI * 2;
    cam.position.set(Math.sin(a) * 400, 0, Math.cos(a) * 400);
    cam.up.set(0, 1, 0);
    cam.lookAt(0, 0, 0);
    cam.updateMatrixWorld(true);
    const pair = [];
    for (const pass of [0, 1]) {
      for (const m of t.mats) m.uniforms.pass.value = pass;
      renderer.outputColorSpace = pass ? THREE.LinearSRGBColorSpace : THREE.SRGBColorSpace;
      renderer.render(scene, cam);
      pair.push(renderer.domElement.toDataURL('image/png'));
    }
    views.push(pair);
  }
  t.obj.traverse((m) => m.geometry && m.geometry.dispose());
  /* výška koruny nad zemí v jednotkách stromu: dolní okraj rámečku je y0 − 0,01 h */
  return { id: d.id, var: s, hMin: d.h[0], hMax: d.h[1], w, h, H: t.H, y0: t.y0 - 0.01 * h, views };
};
/* 3.2: skutečná síť stromu pro stromy u chodce (blizke.mjs): trojúhelníky kmene a listí v souřadnicích rámečku impostoru,
   normály listí zakulacené a zastínění uvnitř koruny stejně jako na fotkách atlasu, textury kůry a listů */
window.sitJeden = async (id, s) => {
  const d = DRUHY.find((q) => q.id === id),
    t = await postav(d, s),
    casti = [];
  t.obj.updateMatrixWorld(true);
  t.obj.traverse((m) => {
    if (!m.isMesh || !m.material.uniforms || !m.geometry.attributes.position.count) return;
    const g = m.geometry,
      u = m.material.uniforms,
      list = u.leaf.value > 0.5,
      nm = new THREE.Matrix3().getNormalMatrix(m.matrixWorld),
      P = [],
      N = [],
      U = [],
      A = [],
      v = new THREE.Vector3(),
      n = new THREE.Vector3(),
      q = new THREE.Vector3(),
      w = new THREE.Vector2();
    for (let j = 0; j < g.attributes.position.count; j++) {
      v.fromBufferAttribute(g.attributes.position, j).applyMatrix4(m.matrixWorld);
      n.fromBufferAttribute(g.attributes.normal, j).applyMatrix3(nm).normalize();
      w.fromBufferAttribute(g.attributes.uv, j).applyMatrix3(u.uvTransform.value);
      q.copy(v).sub(u.C.value).divide(u.Rc.value);
      const r = q.length(),
        k = Math.max(0, Math.min(1, (r - 0.25) / 0.7));
      if (list) n.lerp(q.normalize().add(new THREE.Vector3(0, 0.15, 0)).normalize(), 0.72).normalize();
      P.push(v.x, v.y - t.y0, v.z);
      N.push(n.x, n.y, n.z);
      U.push(w.x, w.y);
      A.push(list ? 0.58 + 0.42 * k * k * (3 - 2 * k) : 0.85);
    }
    const im = u.map.value.image,
      c = document.createElement('canvas');
    c.width = im.width;
    c.height = im.height;
    c.getContext('2d').drawImage(im, 0, 0);
    casti.push({
      list,
      P,
      N,
      U,
      A,
      I: g.index ? Array.from(g.index.array) : P.map((_, j) => j).slice(0, P.length / 3),
      tint: u.tint.value.toArray(),
      tex: c.toDataURL('image/png'),
      wrap: [im.width, im.height],
    });
  });
  return { H: t.H, rMax: t.rMax, casti };
};
window.__pripraveno = true;

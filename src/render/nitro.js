// Soustava 200 – nitro Slunce (3.1): řídicí modul řezu (nitro_rez.js), pohledu zevnitř (nitro_objem.js), zlaté niti
// (nitro_nit.js), sklenice na váze (sklenice.js) a mikroskopu (mikroskop.js). Drží stav, přechody a pořadí kreslení.
// Engine volá každý snímek slunce() (výřez a chvění na kotouči) a frame(); když je kamera uvnitř, místo scény kreslí render().
// Ovládají ho příběhy (ui/pribehy/pribeh_akce.js) a panel „Nitro Slunce“ (ui/nitro.js); bez nich nestojí nic (nic se nevytváří).
import * as THREE from 'three';
import { createRez } from './nitro_rez.js';
import { createProud, createVaric } from './nitro_proud.js';
import { createObjem } from './nitro_objem.js';
import { createNit } from './nitro_nit.js';
import { createSklenice } from './sklenice.js';
import { createMikroskop } from './mikroskop.js';

const hl = (u) => u * u * (3 - 2 * u),
  clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  K = 40; /* kolik jednotek scény má poloměr Slunce (jen kvůli rychlosti pohybu kolem plynu) */

export function createNitro(S, renderer) {
  const N = {};
  /* ---- řez a zvon na kotouči ---- */
  let rez = null,
    proud = null,
    varic = null;
  const P = () => proud || ((proud = createProud(() => S.wake())), proud.nacti(), proud);
  const R = { o: 0, nuz: 0, t0: 0, smer: 0, a0: 0, u0: 0 },
    Z = { s: 0, cil: 0, t: 0 },
    VR = { v: [0, 0, 0], cil: [0, 0, 0], plan: null };
  const T_NUZ = 1.5,
    T_OTEV = 2.9,
    T_ZAV = 1.4;
  N.rez = (on, rychle) => {
    R.smer = on ? 1 : -1;
    R.t0 = performance.now();
    R.u0 = R.o;
    if (on && R.o < 0.01) {
      const ll = S.subPoint(0);
      R.a0 = (ll[1] * Math.PI) / 180 + 0.24; /* výseč míří ke kameře, trochu bokem, ať jsou vidět obě stěny */
    }
    if (rychle) {
      R.o = on ? 1 : 0;
      R.nuz = on ? 1 : 0;
      R.smer = 0;
    }
    S.wake();
  };
  N.zvon = (on, rychle) => {
    if (on && !Z.cil) Z.t = 0;
    Z.cil = on ? 1 : 0;
    if (rychle) Z.s = Z.cil;
    S.wake();
  };
  /* zvýraznit vrstvu: 0 nic, 1 konvektivní, 2 zářivá, 3 jádro; postupne(true) = po sobě během věty */
  N.vrstva = (k) => {
    VR.plan = null;
    VR.cil = [k === 1, k === 2, k === 3].map(Number);
    S.wake();
  };
  N.vrstvy = (casy) => {
    VR.plan = casy ? { t0: performance.now(), casy } : null;
    if (!casy) VR.cil = [0, 0, 0];
    S.wake();
  };
  N.ktera = () => (VR.cil[0] ? 1 : VR.cil[1] ? 2 : VR.cil[2] ? 3 : 0);
  /* volá engine při kreslení Slunce: mesh = koule Slunce (jednotková, škálovaná), U = její uniformy */
  N.slunce = (mesh, U, dt, now, Rkm) => {
    const t = now / 1000;
    if (R.smer > 0) {
      const u = (now - R.t0) / 1000;
      R.nuz = clamp(u / T_NUZ);
      R.o = Math.max(R.u0, hl(clamp((u - T_NUZ * 0.92) / T_OTEV)));
      if (R.o >= 1) R.smer = 0;
      S.wake();
    } else if (R.smer < 0) {
      R.o = R.u0 * (1 - hl(clamp((now - R.t0) / 1000 / T_ZAV)));
      R.nuz = 0;
      if (R.o <= 0.001) {
        R.o = 0;
        R.smer = 0;
      }
      S.wake();
    }
    if (VR.plan) {
      const u = now - VR.plan.t0,
        c = VR.plan.casy;
      VR.cil = [0, 1, 2].map((k) => (u >= c[k] && (k === 2 || u < c[k + 1]) ? 1 : 0));
    }
    let hyb = 0;
    for (let k = 0; k < 3; k++) {
      const d = VR.cil[k] - VR.v[k];
      VR.v[k] += d * Math.min(1, dt * 5);
      hyb += Math.abs(d);
    }
    if (R.o > 0 && !rez) rez = createRez(P().tex);
    if (rez && !rez.group.parent) mesh.add(rez.group);
    if (R.smer > 0) P(); /* zatímco jede nůž, proudění se načte */
    if (R.o > 0) proud.bez(dt);
    const a = rez ? rez.set(R.a0, R.o, t % 1000, VR.v, Rkm, proud.cas) : 0;
    U.uRez.value.set(R.a0, R.o > 0.002 ? a : 0, R.nuz, 0.55 * R.o);
    if (Math.abs(Z.cil - Z.s) > 0.002) Z.s += (Z.cil - Z.s) * Math.min(1, dt * 1.6);
    else Z.s = Z.cil;
    Z.t += dt;
    U.uZv.value.set(Z.s, Z.t, Z.s * 0.022, 0);
    if (R.o > 0 || Z.s > 0 || hyb > 0.01) S.wake(); /* stěny řezu se vaří i v klidu */
  };
  N.zareK = () => 1 - 0.72 * R.o; /* vnější záře přes otevřený řez slaběji */
  N.rezStav = () => ({ o: R.o, a0: R.a0, zvon: Z.s, cil: R.smer ? R.smer > 0 : R.o > 0.5 });

  /* ---- uvnitř ---- */
  const I = {
    on: false,
    r: 1,
    r0: 1,
    r1: 1,
    t0: 0,
    T: 1,
    bl: 0 /* přesvětlení při průletu povrchem */,
    blCil: 0,
    yaw: 0,
    pitch: -0.5,
    yawC: 0,
    pitchC: -0.5,
    tk: 0 /* čas proudění */,
    z: 0,
    tma: 0,
    tmaCil: 0,
    rezim: 'plyn' /* plyn | mikro */,
  };
  let objem = null,
    nit = null,
    skl = null,
    mik = null;
  const kamera = new THREE.PerspectiveCamera(50, 1, 0.02, 200);
  /* příprava dopředu po kouscích (šum pro pohled zevnitř, rozběh konvekce); příběh ji volá během prvních scén */
  N.priprav = (ms = 0) => {
    P();
    if (!varic) ((varic = createVaric(() => S.wake())), varic.nacti());
    if (!objem) objem = createObjem(renderer, varic.tex);
    return (
      (objem.pripraveno || (ms > 0 && objem.krokPripravy(ms))) && proud.stav !== 'nacita' && varic.stav !== 'nacita'
    );
  };
  N.proud = () => proud;
  /* zahřátí po krocích (jeden krok na zavolání, vrací true, až je hotovo): textura proudění na grafiku, šum a překlad shaderů
     řezu, vnitřku, niti, sklenice a mikroskopu – bez toho by první řez nebo ponor na chvíli zastavil obraz */
  const KR = [
    () => N.priprav(8),
    () => (renderer.initTexture(proud.tex), true),
    () => (renderer.initTexture(varic.tex), true),
    () => (!rez && (rez = createRez(proud.tex)), true),
    () => (renderer.compile(rez.group, HS.k || kamera, HS.s), true),
    () => (objem.zahrej(), true),
    () => (N.nit().zahrej(renderer), true),
    () => (N.sklenice().zahrej(renderer), true),
    () => (N.mikro().zahrej(renderer), true),
  ];
  const HS = { s: null, k: null };
  N.scena = (s, k) => Object.assign(HS, { s, k });
  let kr = 0;
  N.zahrej = () => {
    if (kr < KR.length && KR[kr]()) kr++;
    return kr >= KR.length;
  };
  N.uvnitr = () => I.on;
  N.stav = () => ({ on: I.on, r: I.r, cil: I.r1, rezim: I.rezim, tma: I.tma, bl: I.bl, o: R.o, zvon: Z.s });
  N.nit = () => nit || (nit = createNit());
  N.sklenice = () => skl || (skl = createSklenice());
  N.mikro = () => mik || (mik = createMikroskop());
  N.ma = () => ({ nit: !!nit, sklenice: !!skl, mikro: !!mik });
  /* přesun do hloubky r (0 střed – 1 povrch) za ms; je-li kamera venku, projde povrchem s oslněním */
  N.ponor = (r, ms = 4000, rychle = false) => {
    N.priprav();
    if (!I.on) {
      I.on = true;
      I.r = I.r0 = 1.0;
      I.bl = rychle ? 0 : 1;
      I.pitch = I.pitchC = -0.62;
      I.yaw = I.yawC = 0;
      S.bus.emit('nitro', true);
    }
    I.blCil = 0;
    I.r0 = rychle ? r : I.r;
    I.r1 = r;
    I.t0 = performance.now();
    I.T = rychle ? 1 : Math.max(1, ms);
    if (rychle) I.r = r;
    S.wake();
  };
  N.ven = () => {
    if (!I.on) return;
    I.on = false;
    I.rezim = 'plyn';
    I.tma = I.tmaCil = 0;
    if (objem) objem.zahod();
    if (nit) nit.vypni();
    if (skl) skl.vypni();
    if (mik) mik.vypni();
    S.bus.emit('nitro', false);
    S.wake();
  };
  N.oslni = (v, cil = 0) => {
    I.bl = v;
    I.blCil = cil;
    S.wake();
  };
  N.rezim = (m, rychle) => {
    I.rezim = m;
    I.tmaCil = m === 'mikro' ? 1 : 0;
    if (rychle) I.tma = I.tmaCil;
    S.wake();
  };
  /* vstup uživatele uvnitř: rozhlížení tahem, kolečko = hloubka */
  N.toc = (dx, dy) => {
    I.yawC -= dx * 0.0032;
    I.pitchC = clamp(I.pitchC + dy * 0.0032, -1.45, 1.45);
    S.wake();
  };
  N.hloub = (k) => {
    if (I.rezim !== 'plyn' || !N.volne) return;
    N.ponor(clamp(I.r1 + (k < 1 ? -0.045 : 0.045), 0, 0.995), 700);
  };
  N.volne = false; /* true = hloubku mění i uživatel (panel nástroje) */
  N.pohled = () => ({ yaw: I.yawC, pitch: I.pitchC }); /* 3.1 F-PRU-01: kam se uvnitř díváme (návrat po zkoušení) */
  N.mir = (yaw, pitch, rychle) => {
    if (yaw !== null) I.yawC = yaw;
    if (pitch !== null) I.pitchC = pitch;
    if (rychle) {
      I.yaw = I.yawC;
      I.pitch = I.pitchC;
    }
    S.wake();
  };
  const M4 = new THREE.Matrix4(),
    ex = new THREE.Vector3(),
    ey = new THREE.Vector3(),
    ez = new THREE.Vector3(),
    Zv = new THREE.Vector3(0, 0, 1);
  N.kamera = kamera;
  /* bod před kamerou ve vzdálenosti d (do strany x, nahoru y) */
  N.smer = (x, y) => {
    const v = new THREE.Vector3(x, y, 0.15 * Math.sin(x * 9 + y * 7)).normalize().transformDirection(M4);
    return [v.x, v.y, v.z];
  };
  N.pred = (d, x = 0, y = 0) => new THREE.Vector3(x, y, -d).applyMatrix4(M4);
  /* totéž pro směr, kam se kamera teprve otáčí (N.mir) – jinak by nit začala tam, kam se díváme teď, a zůstala u okraje */
  N.predCil = (d, x = 0, y = 0) => {
    const c = Math.cos(I.pitchC),
      z = new THREE.Vector3(-c * Math.cos(I.yawC), -c * Math.sin(I.yawC), -Math.sin(I.pitchC)),
      a = new THREE.Vector3().crossVectors(Zv, z).normalize(),
      b = new THREE.Vector3().crossVectors(z, a);
    return new THREE.Vector3().addScaledVector(a, x).addScaledVector(b, y).addScaledVector(z, -d);
  };
  N.render = (W, H, dt, now) => {
    const t = now / 1000,
      u = clamp((now - I.t0) / I.T),
      r = I.r0 + (I.r1 - I.r0) * hl(u),
      dr = r - I.r;
    I.r = r;
    I.z += dr * K;
    I.bl += (I.blCil - I.bl) * Math.min(1, dt * 1.15);
    I.tma += (I.tmaCil - I.tma) * Math.min(1, dt * 2.6);
    I.yaw += (I.yawC - I.yaw) * Math.min(1, dt * 5);
    I.pitch += (I.pitchC - I.pitch) * Math.min(1, dt * 5);
    I.tk += dt;
    const cp = Math.cos(I.pitch),
      hou = Math.sin(t * 0.31) * 0.012;
    ez.set(-cp * Math.cos(I.yaw + hou), -cp * Math.sin(I.yaw + hou), -Math.sin(I.pitch + hou * 0.7)); /* dozadu */
    ex.crossVectors(Zv, ez).normalize();
    ey.crossVectors(ez, ex);
    M4.makeBasis(ex, ey, ez);
    kamera.matrixAutoUpdate = false;
    kamera.matrix.copy(M4);
    kamera.matrixWorld.copy(M4);
    kamera.matrixWorldInverse.copy(M4).invert();
    kamera.aspect = W / H;
    kamera.fov = 50;
    kamera.updateProjectionMatrix();
    const o = objem,
      tan = Math.tan((50 * Math.PI) / 360);
    o.U.uM.value.setFromMatrix4(M4);
    o.U.uTan.value.set((tan * W) / H, tan);
    o.U.uR.value = r;
    o.U.uZ.value = I.z;
    o.U.uT.value = t % 64;
    o.U.uTk.value = I.tk;
    o.U.uPos.value.set(1.1 + 0.021 * I.tk, 0.7 + 0.013 * I.tk);
    o.V.uT.value = t % 64;
    o.V.uBl.value = clamp(I.bl);
    o.V.uTma.value = I.tma;
    /* oko se přizpůsobí: nahoře víc expozice, u středu méně, ale střed zůstane nejjasnější */
    o.V.uExp.value = 0.72 + 0.34 * clamp((r - 0.2) / 0.6);
    o.kresli(W, H, S.quality);
    const ac = renderer.autoClear;
    renderer.autoClear = false;
    renderer.clearDepth();
    if (I.rezim === 'plyn')
      o.jiskry(
        kamera,
        I.z,
        (dr * K) / Math.max(dt, 0.008),
        (0.25 + 0.75 * clamp((0.74 - r) / 0.04)) * clamp((r - 0.14) / 0.25) * (1 - I.tma)
      );
    if (nit) nit.ink(clamp((0.36 - r) / 0.14));
    if (nit && nit.viditelna()) nit.kresli(renderer, kamera, W, H, dt, now);
    if (mik && I.rezim === 'mikro') mik.kresli(renderer, W, H, dt, now, I.tma);
    if (skl && skl.viditelna()) skl.kresli(renderer, W, H, dt, now);
    renderer.autoClear = ac;
    S.wake();
  };
  return N;
}

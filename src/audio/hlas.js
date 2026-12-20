// Soustava 200 – hlas průvodkyně (3.0). Výpravy a tutoriál mluví z nahrávek vo/<klíč>.mp3 (namluvené předem nástrojem
// tools/vo/namluv.py: Pocket TTS Czech + hlas se souhlasem, viz CREDITS.md). Kde nahrávka chybí, mluví hlas prohlížeče
// (česky, přednostně ženský), a když žádný není, běží jen titulky s dobou na přečtení. Nic se nestahuje z internetu.
import { AS } from '../core/asset.js';
import { klic, mluvene, dobaCteni, vety } from '../core/rec.js';

const ZENSKE = /vlasta|zuzana|iveta|jana|eva|female|žena|zena|google čeština|google cestina/i;

export function createHlas(A) {
  const H = { index: null, zdroj: 'auto' /* auto | prohlizec | titulky */, posledni: null };
  let el = null,
    cekam = null;
  const urls = new Map();
  H.nacti = () =>
    cekam ||
    (cekam = fetch(AS('vo/index.json'))
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}))
      .then((j) => ((H.index = j || {}), (H.pocet = Object.keys(H.index).length), H.index)));
  const url = (h) => {
    if (!urls.has(h))
      urls.set(
        h,
        fetch(AS('vo/' + h + '.mp3'))
          .then((r) => (r.ok ? r.blob() : Promise.reject(new Error('nenalezeno'))))
          .then((b) => URL.createObjectURL(b))
      );
    return urls.get(h);
  };
  /* údaje o replice: klíč, délka a začátky vět (z indexu nahrávek), jinak odhad */
  H.info = (t, s) => {
    const m = mluvene(s || t),
      h = klic(m),
      z = H.index && H.index[h];
    return { h, m, ms: z ? z.ms : dobaCteni(m), v: z ? z.v : null, nahrano: !!z };
  };
  /* předem stáhnout nahrávky několika dalších replik (aby mezi větami nebylo ticho) */
  H.predem = (seznam) => {
    for (const [t, s] of seznam) {
      const i = H.info(t, s);
      if (i.nahrano) url(i.h).catch(() => {});
    }
  };
  function prvek() {
    if (el) return el;
    el = new Audio();
    el.preload = 'auto';
    try {
      const bus = A.voiceBus();
      if (bus) A.ctx.createMediaElementSource(el).connect(bus);
    } catch (e) {
      el.volume = A.vvol;
    }
    return el;
  }
  let hlasy = null;
  function hlasProhlizece() {
    if (!('speechSynthesis' in window)) return null;
    if (!hlasy || !hlasy.length) hlasy = speechSynthesis.getVoices();
    const cs = hlasy.filter((v) => /^cs/i.test(v.lang));
    return cs.find((v) => ZENSKE.test(v.name)) || cs[0] || null;
  }
  if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => (hlasy = speechSynthesis.getVoices());
  H.popisZdroje = () => {
    const n = H.index ? Object.keys(H.index).length : 0;
    const v = hlasProhlizece();
    return n ? 'nahraný hlas průvodkyně' : v ? 'hlas prohlížeče: ' + v.name : 'jen titulky';
  };

  /* Řekne repliku. Vrací ovladač { hotovo (Promise: 'konec' | 'stop'), stop(), pauza(), pokracuj(), ms }.
     onVeta(i) se volá na začátku každé věty (titulky po větách). */
  H.rekni = (t, s, onVeta) => {
    const i = H.info(t, s),
      n = vety(i.m).length;
    let stav = 'hraje',
      konec,
      casovac = 0,
      t0 = performance.now(),
      uplynulo = 0,
      vetaT = [];
    const hotovo = new Promise((res) => (konec = res));
    const dokonci = (d) => {
      if (stav === 'konec') return;
      /* kolik nahrávky opravdu dohrálo (zkoušky): 1 = celá */
      if (ovl.zdroj === 'nahravka' && el && el.duration) ovl.dohrano = el.ended ? 1 : el.currentTime / el.duration;
      stav = 'konec';
      clearTimeout(casovac);
      vetaT.forEach(clearTimeout);
      A.duck(false);
      konec(d);
    };
    const ovl = {
      hotovo,
      ms: i.ms,
      info: i,
      stop() {
        if (el && ovl.zdroj === 'nahravka') el.pause();
        if (ovl.zdroj === 'prohlizec') speechSynthesis.cancel();
        dokonci('stop');
      },
      pauza() {
        if (stav !== 'hraje') return;
        stav = 'pauza';
        uplynulo += performance.now() - t0;
        clearTimeout(casovac);
        vetaT.forEach(clearTimeout);
        if (ovl.zdroj === 'nahravka' && el) el.pause();
        if (ovl.zdroj === 'prohlizec') speechSynthesis.pause();
        A.duck(false);
      },
      pokracuj() {
        if (stav !== 'pauza') return;
        stav = 'hraje';
        t0 = performance.now();
        A.duck(true);
        if (ovl.zdroj === 'nahravka' && el) {
          el.play().catch(() => {});
          casovac = setTimeout(pojistka, Math.max(0, i.ms - uplynulo) + 4000);
        } else if (ovl.zdroj === 'prohlizec') speechSynthesis.resume();
        else {
          casovac = setTimeout(() => dokonci('konec'), Math.max(200, i.ms - uplynulo));
          titulky(i.ms, null, uplynulo);
        }
      },
      zdroj: 'titulky',
    };
    const titulky = (delka, starty, uz = 0) => {
      /* časování titulků po větách: poměrně k délce vět (bez nahrávky); uz = kolik ms už uběhlo (po pauze) */
      const vs = vety(i.m);
      let acc = 0;
      const celk = vs.reduce((x, v) => x + v.length, 0) || 1;
      vetaT.forEach(clearTimeout);
      vetaT = [];
      vs.forEach((v, k) => {
        const zac = (starty ? starty[k] : (acc / celk) * delka) - uz;
        acc += v.length;
        if (onVeta && zac >= -50) vetaT.push(setTimeout(() => stav === 'hraje' && onVeta(k, n), Math.max(0, zac)));
      });
    };
    /* pojistka konce nahrávky: když přehrávač pořád hraje a posouvá se (pomalý stroj začal hrát pozdě), počká na zbytek;
       když stojí, replika skončí, ať příběh nezamrzne */
    let poloha = -1,
      cekal = 0;
    const pojistka = () => {
      if (stav !== 'hraje') return;
      const e = el;
      if (e && !e.ended && !e.error) {
        /* nahrávka ještě nezačala (přetížený stroj ji načte pozdě): počkat, nejvýš třikrát po 1,5 s */
        if ((!e.duration || e.readyState < 3) && cekal++ < 3) {
          casovac = setTimeout(pojistka, 1500);
          return;
        }
        if (!e.paused && e.duration && e.currentTime < e.duration - 0.05 && e.currentTime > poloha + 0.01) {
          poloha = e.currentTime;
          casovac = setTimeout(pojistka, Math.max(500, (e.duration - e.currentTime) * 1000 + 1500));
          return;
        }
      }
      dokonci('konec');
    };
    A.duck(true);
    const zkusProhlizec = () => {
      const v = H.zdroj !== 'titulky' && !(H.index && H.pocet > 0) && hlasProhlizece();
      if (!v) {
        ovl.zdroj = 'titulky';
        titulky(i.ms, null);
        casovac = setTimeout(() => dokonci('konec'), i.ms);
        return;
      }
      ovl.zdroj = 'prohlizec';
      const u = new SpeechSynthesisUtterance(i.m);
      u.voice = v;
      u.lang = v.lang;
      u.rate = 1.0;
      u.volume = Math.min(1, A.on ? A.vvol : 0);
      let k = 0;
      u.onboundary = (e) => {
        if (e.name === 'sentence' && onVeta) onVeta(k++, n);
      };
      u.onend = () => dokonci('konec');
      u.onerror = () => dokonci('konec');
      if (onVeta) onVeta(k++, n);
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    };
    if (i.nahrano && H.zdroj === 'auto') {
      ovl.zdroj = 'nahravka';
      url(i.h)
        .then((u) => {
          if (stav === 'konec') return;
          const e = prvek();
          e.onended = () => dokonci('konec');
          e.onerror = () => dokonci('konec');
          e.src = u;
          e.currentTime = 0;
          const p = e.play();
          if (p && p.catch) p.catch(() => (stav === 'hraje' ? zkusProhlizec() : 0));
          /* titulky po větách podle skutečné polohy přehrávání (přežijí i pauzu) */
          let vk = -1;
          const starty = i.v || [0];
          e.ontimeupdate = () => {
            const ms = e.currentTime * 1000;
            let k = 0;
            while (k + 1 < starty.length && ms >= starty[k + 1] - 60) k++;
            if (k !== vk && stav !== 'konec') {
              vk = k;
              if (onVeta) onVeta(k, n);
            }
          };
          if (onVeta) {
            vk = 0;
            onVeta(0, n);
          }
          /* pojistka: kdyby přehrávač nedal vědět o konci (viz pojistka níže – hrající nahrávku nikdy neutne) */
          casovac = setTimeout(pojistka, i.ms + 4000);
        })
        .catch(() => (stav !== 'konec' ? zkusProhlizec() : 0));
    } else zkusProhlizec();
    H.posledni = ovl;
    return ovl;
  };
  H.stop = () => H.posledni && H.posledni.stop();
  /* 3.1 F-PRU-01 „Počkám na tebe“: hlas se během ms ztlumí a replika se pak zastaví (ne useknutím uprostřed slova).
     Titulky a hlas prohlížeče se zastaví hned. Hlasitost sběrnice se po zastavení vrátí. */
  /* Vrací Promise, která se splní po zastavení: další replika smí začít až potom (sdílený přehrávač by jinak
     zastavila stará replika). */
  H.ztlum = (ms = 600, o = H.posledni) => {
    if (!o) return Promise.resolve();
    const bus = o.zdroj === 'nahravka' && A.ctx && A.voiceBus ? A.voiceBus() : null;
    if (!bus) {
      o.stop();
      return Promise.resolve();
    }
    const g = bus.gain,
      t = A.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0, t + ms / 1000);
    return new Promise((done) =>
      setTimeout(() => {
        o.stop();
        const t2 = A.ctx.currentTime;
        g.cancelScheduledValues(t2);
        g.setValueAtTime(A.on ? A.vvol : 0, t2);
        done();
      }, ms)
    );
  };
  return H;
}

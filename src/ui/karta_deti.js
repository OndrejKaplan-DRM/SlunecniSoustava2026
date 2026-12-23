// Dlaždice dětské karty tělesa (verze 3.2, dřív uvnitř ui.js): krátké věty s jedním číslem, zaokrouhleným tak, aby ho šlo říct
// nahlas. Čistá funkce bez DOM – všech 201 těles hlídá tools/test/t_fakta.mjs.
import { asi, delka, skok } from '../data/zajimavosti.js';
import { nadOblaky, pocet, HOD, DEN, ROK, MIN, SEK } from '../data/cesky.js';
import { velkyJako } from '../data/velikosti.js';

/* doba cesty v hodinách → celé hodiny, dny nebo roky */
const cesta = (h) =>
  h < 48
    ? pocet(Math.max(1, Math.round(h)), HOD)
    : h < 24 * 700
      ? pocet(Math.round(h / 24), DEN)
      : pocet(h / 8766, ROK);
const cas = (s) => (s < 90 ? pocet(s, SEK) : s < 5400 ? pocet(s / 60, MIN) : pocet(s / 3600, HOD));

/**
 * o = { id, g (m/s²), vesc (m/s), R (km), rok (oběh kolem Slunce v pozemských letech, nebo null), km (vzdálenost od Země teď),
 *   prumer (text průměru), den (sluneční den ve dnech, nebo null), sklon (sklon osy ve stupních), vzduch, nitro (věty ze
 *   slozeni.js), prstence (bool) } → [[ikona, html], …]
 */
export function dlazdice(o) {
  const zeme = o.id === 'earth',
    slunce = o.id === 'sun',
    mraky = slunce || nadOblaky(o.id),
    d = [];
  if (zeme) {
    d.push(['🔄', 'I když stojíš, letíš! Země tě kolem Slunce veze rychlostí <b>107\u00a0000\u00a0km/h</b>.']);
    d.push(['🎂', 'Rok trvá <b>365 dní a skoro 6 hodin</b>. Proto má každý čtvrtý rok o den víc.']);
  } else {
    if (mraky) {
      const cm = 490.33 / o.g; /* skok jako na Zemi: 50 cm × poměr tíží */
      d.push(['🦘', `Kdyby tu byla zem, vyskočil bys ${cm < 48 ? 'jen ' : ''}<b>${asi(cm)}\u00a0cm</b> vysoko.`]);
    } else if (o.g) {
      const s = skok(o.g, o.R * 1000);
      if (!s || s.h > 20 * o.R * 1000) d.push(['🚀', 'Stačí pořádně vyskočit a <b>odletíš do vesmíru</b>.']);
      else
        d.push([
          '🦘',
          `Vyskočil bys <b>${delka(s.h)}</b> vysoko${s.t > 90 ? ` a dolů by ses vrátil až za <b>${cas(s.t)}</b>` : ''}.`,
        ]);
    }
    if (o.g > 0.02) d.push(['⚖', `Kdo má doma 20 kg, tomu tady váha ukáže <b>${vaha((20 * o.g) / 9.80665)}</b>.`]);
    if (o.rok)
      d.push([
        '🎂',
        o.rok > 8
          ? `Rok tu trvá <b>${pocet(o.rok, ['', 'pozemské roky', 'pozemských let', 'pozemského roku'])}</b>. Osmiletý by neoslavil ani první narozeniny.`
          : o.rok > 1.02
            ? `Rok tu trvá <b>${pocet(o.rok, ['pozemský rok', 'pozemské roky', 'pozemských let', 'pozemského roku'])}</b>. Osmiletý by tu měl teprve <b>${Math.floor(8 / o.rok)}. narozeniny</b>.`
            : o.rok > 0.98
              ? 'Rok tu trvá <b>skoro stejně dlouho jako u nás</b>.'
              : `Osmiletý by tu slavil už <b>${Math.floor(8 / o.rok)}. narozeniny</b>.`,
      ]);
    /* letadlo 900 km/h; sonda 58 000 km/h = New Horizons při odletu od Země */
    d.push(['✈', `Letadlem ze Země bys sem letěl <b>${cesta(o.km / 900)}</b>.`]);
    d.push([
      '🚀',
      `Rychlou sondou bys sem letěl <b>${cesta(o.km / 58000)}</b>, světlo to zvládne za <b>${cas(o.km / 299792.458)}</b>.`,
    ]);
  }
  d.push(['📏', `Průměr <b>${o.prumer}</b>${zeme ? '' : `, ${velkyJako(o.R * 2)}`}.`]);
  if (o.vzduch) d.push([slunce ? '🔥' : '🌬', o.vzduch]);
  if (o.nitro) d.push([slunce ? '⚛' : mraky ? '🌊' : '🪨', o.nitro]);
  if (o.prstence)
    d.push([
      '💍',
      'Kolem planety jsou <b>prstence</b> – ten „věneček“. <button class="mini" data-a="ring">Co to je?</button>',
    ]);
  if (zeme) d.push(['🌗', 'Den trvá <b>24 hodin</b>.']);
  else if (o.den && isFinite(o.den)) {
    const t = Math.abs(o.den);
    d.push([
      '🌗',
      `Od poledne do poledne tu uplyne <b>${t < 2 ? cas(t * 86400) : pocet(t, DEN)}</b>.${o.sklon > 150 ? ' A Slunce tu vychází na západě!' : ''}`,
    ]);
  }
  return d;
}
const vaha = (kg) => (kg >= 1 ? `${asi(kg)}\u00a0kg` : `${asi(kg * 1000)}\u00a0g`);

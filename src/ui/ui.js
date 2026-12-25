// Soustava 200 – ovládání, panely, deník astronoma (hra).
import { B, N, P, idx, par, kids, root, SUN, EARTH, MOON, AU, period, semi, shape, objem, jdNow } from '../core/sim.js';
import { factsOf } from '../data/facts.js';
import { slozeniOf } from '../data/slozeni.js';
import { PRSTENCE } from '../data/prstence.js';
import { drawBall, ballSize, loadMap } from '../render/ball.js';
import { pairView, kolik } from './porovnani.js';
import { dlazdice } from './karta_deti.js';
import { velkyJako, velikostVeta } from '../data/velikosti.js';
import { solarDay, obliquity } from '../core/misto.js';
import { tvar, nadOblaky, GEN, DEN, ROK } from '../data/cesky.js';
import { skok, delka, doba } from '../data/zajimavosti.js';
import { RATE_LABEL } from '../render/engine.js';
import { createPruhledna } from '../render/pruhledna_zeme.js';
import { createTutorial } from './tutorial.js';
import CAT from '../data/cat.json';
import { createPreload } from '../core/preload.js';
import { detectDevice } from '../core/device.js';

const $ = (s) => document.querySelector(s),
  el = (t, c, h) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (h !== undefined) e.innerHTML = h;
    return e;
  };
const SUNN = ['bílé světlo', 'H-alfa', 'EUV 304 Å', 'koronograf', 'neutrina'];
const nf = (x, d = 0) => x.toLocaleString('cs-CZ', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const sig = (x) => (x >= 100 ? nf(x) : x >= 10 ? nf(x, 1) : x >= 1 ? nf(x, 2) : nf(x, 3));
const TYPE = {
  star: 'hvězda',
  planet: 'planeta',
  dwarf: 'trpasličí planeta',
  moon: 'měsíc',
  asteroid: 'planetka',
  comet: 'kometa',
  tno: 'těleso za Neptunem',
  centaur: 'kentaur',
  interstellar: 'mezihvězdný návštěvník',
};
const GROUPS = [
  ['star', 'Slunce'],
  ['planet', 'Planety'],
  ['dwarf', 'Trpasličí planety'],
  ['moon', 'Měsíce'],
  ['asteroid', 'Planetky'],
  ['comet', 'Komety'],
  ['tno', 'Za Neptunem'],
  ['centaur', 'Kentauři'],
  ['interstellar', 'Od jiných hvězd'],
];
export const fmtDist = (km) =>
  km < 1
    ? nf(km * 1000) + ' m'
    : km < 1e4
      ? sig(km) + ' km'
      : km < 1e6
        ? nf(Math.round(km)) + ' km'
        : km < 0.02 * AU
          ? sig(km / 1e6) + ' mil. km'
          : sig(km / 1e6) + ' mil. km (' + sig(km / AU) + ' AU)';
/* 3.2: číslo se neodlomí od jednotky (55,3 cm, 30 kg, 89,3 let) */
export const pevne = (t) =>
  String(t)
    .replace(
      /(\d) (?=(?:cm|mm|m|km|kg|g|let|roku|roky|rok|dní|dny|dne|dnů|hodin|hodiny|h|min|s|mil\.|mld\.|AU|%|°C|hPa|barů|Pa|W|tis\.)(?![a-záčďéěíňóřšťúůýž]))/g,
      '$1\u00a0'
    )
    /* i mezera mezi tisíci: „2 890“ se nesmí zlomit; letopočet před číslem („v roce 2010 150 m“) zůstává zvlášť */
    .replace(/(\d) (?=\d{3}(?!\d))/g, (m, d, i, c) => (/\d{4}$/.test(c.slice(0, i + 1)) ? m : d + '\u00a0'));
// krátká vzdálenost do řádku údajů: Měsíc v kilometrech (0,002 AU nikomu nic neřekne), planety v AU
const kratka = (km) => (km < 0.02 * AU ? nf(Math.round(km / 1000)) + '\u00a0tis.\u00a0km' : sig(km / AU) + '\u00a0AU');
// délka v lidských jednotkách: 0,018 m → 1,8 cm
const fmtLen = (m) =>
  m < 0.01 ? sig(m * 1000) + ' mm' : m < 1 ? sig(m * 100) + ' cm' : m < 1000 ? sig(m) + ' m' : sig(m / 1000) + ' km';
const fmtLight = (km) => {
  const s = km / 299792.458;
  return s < 1
    ? nf(s * 1000) + ' ms'
    : s < 90
      ? nf(s, 1) + ' s'
      : s < 5400
        ? nf(s / 60, 1) + ' min'
        : s < 172800
          ? nf(s / 3600, 1) + ' h'
          : nf(s / 86400, 1) + ' dne';
};
const fmtPer = (d) => {
  if (!isFinite(d)) return 'nevrátí se';
  /* do dvou dnů na minuty („23 h 56 min“), jak to uvádějí tabulky */
  const m = Math.round(d * 1440);
  if (d < 2) return m < 120 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
  if (d >= 365.25 * 2000) return nf(Math.round(d / 365.25 / 100) * 100) + ' let';
  const den = d < 800,
    r = d / 365.25,
    n = den ? Math.round(d * 10) / 10 : +r.toPrecision(3);
  return `${nf(n, 2)} ${tvar(n, den ? DEN : ROK)}`;
};
/* tíže do řádku údajů; skok = výška, kam by dolétl skok, který na Zemi měří 50 cm (skok() počítá i s úbytkem tíže) */
function radekTize(b, i) {
  const gz = b.g / 9.80665,
    s = skok(b.g, b.R * 1000);
  if (!s || s.h > 20 * b.R * 1000) return `skoro žádná <small>(odrazem bys odletěl)</small>`;
  if (i === EARTH) return `1 g <small>(9,8 m/s²)</small>`;
  const kolik = gz >= 0.01 ? `${nf(gz, gz < 1 ? 2 : 1)} g` : `${nf(+(1 / gz).toPrecision(2))}× menší než na Zemi`;
  return i === SUN || nadOblaky(b.id)
    ? `${kolik} <small>(${nf(b.g, 1)} m/s²)</small>`
    : `${kolik} <small>(skok ${delka(s.h)} vysoko${s.t > 90 ? `, dolů za ${doba(s.t)}` : ''})</small>`;
}
const ICOLS = CAT.iconCols || 16,
  FRAC = { saturn: 0.42, uranus: 0.42, chariklo: 0.42, haumea: 0.42 };
// ikona = výřez z atlasu podobizen. Průměr kotouče roste s logaritmem poloměru: t = (log10 R + 1) / 6,84, průměr = base · (0,16 + 0,84 · t^2,2)
// → Slunce 1,00 · Jupiter 0,76 · Saturn 0,74 · Uran 0,66 · Země 0,55 · Mars 0,50 · Merkur 0,48 · Měsíc 0,45 · Ceres 0,37 · balvan 0,16.
// Buňka s prstenci je širší (kotouč v ní zabírá 42 %), aby kotouč Saturnu zůstal ve správném poměru k Jupiteru.
export const icoDia = (b, base) =>
  base * (0.16 + 0.84 * Math.pow(Math.min(1, Math.max(0, (Math.log10(b.R) + 1) / 6.84)), 2.2));
const ico = (i, base, fit) => {
  const b = B[i],
    comet = b.type === 'comet' || b.coma,
    /* prstence Uranu stojí svisle a sahaly by do jména pod ikonou */
    sz = Math.round((comet ? base * 0.72 : icoDia(b, base) / (FRAC[b.id] || 0.94)) * (b.id === 'uranus' ? 0.84 : 1));
  return `<i class="ic" style="width:${sz}px;height:${sz}px;${fit && sz > fit ? `margin:${-Math.ceil((sz - fit) / 2)}px 0;` : ''}background-size:${ICOLS * sz}px auto;background-position:-${(i % ICOLS) * sz}px -${Math.floor(i / ICOLS) * sz}px"></i>`;
};
const icoD = (i, dia) => {
  const b = B[i],
    sz = Math.max(2, Math.round(b.type === 'comet' ? dia * 2.4 : dia / (FRAC[b.id] || 0.94)));
  return `<i class="ic" style="width:${sz}px;height:${sz}px;background-size:${ICOLS * sz}px auto;background-position:-${(i % ICOLS) * sz}px -${Math.floor(i / ICOLS) * sz}px"></i>`;
};
const U = (y, m, d, h = 12, mi = 0) => Date.UTC(y, m - 1, d, h, mi) / 86400000 + 2440587.5;
// stroj času: [popis, juliánské datum, těleso, výška v poloměrech]
const ORB_LAB = [
  'vypnuté',
  'jen planety (1/5)',
  'planety, velké měsíce a blízká tělesa (2/5)',
  'i trpasličí planety a střední měsíce (3/5)',
  'i malé měsíce a planetky poblíž (4/5)',
  'všech těles (5/5)',
];
const EVENTS = [
  ['Úplné zatmění Slunce nad Španělskem (12. 8. 2026)', U(2026, 8, 12, 18, 0), 'earth', 4.5],
  ['Úplné zatmění Slunce nad Egyptem (2. 8. 2027)', U(2027, 8, 2, 10, 7), 'earth', 4.5],
  ['Apollo 11 přistává na Měsíci (20. 7. 1969)', U(1969, 7, 20, 20, 17), 'moon', 3.2],
  ['Halleyova kometa u Slunce (9. 2. 1986)', U(1986, 2, 9), 'halley', 2e6],
  ['Halleyova kometa se vrací (28. 7. 2061)', U(2061, 7, 28), 'halley', 2e6],
  ['New Horizons u Pluta (14. 7. 2015)', U(2015, 7, 14, 11, 49), 'pluto', 3.4],
  ['Voyager 2 u Neptunu (25. 8. 1989)', U(1989, 8, 25, 4, 0), 'neptune', 3.4],
  ['ʻOumuamua nejblíž Slunci (9. 9. 2017)', U(2017, 9, 9), 'oumuamua', 30],
  ['Kometa Hale-Bopp v plné kráse (1. 4. 1997)', U(1997, 4, 1), 'hale_bopp', 1.5e6],
  ['Kometa Ikeya-Seki těsně u Slunce (21. 10. 1965)', U(1965, 10, 21, 4, 0), 'ikeya_seki', 3e6],
  ['Duende míjí Zemi (15. 2. 2013)', U(2013, 2, 15, 19, 25), 'duende', 40],
  ['Apophis prolétá kolem Země (13. 4. 2029)', U(2029, 4, 13, 21, 46), 'apophis', 40],
  ['Galileo objevuje měsíce Jupiteru (7. 1. 1610)', U(1610, 1, 7, 18, 0), 'jupiter', 30],
].filter((e) => idx.has(e[2]));
const FUN = {
  sun: 'Do Slunce by se vešlo 1,3 milionu Zemí. A přesto je to jen středně velká hvězda!',
  mercury: 'Na Merkuru trvá jeden den déle než jeden rok. Slunce tam umí na obloze couvat.',
  venus: 'Na Venuši prší kyselina sírová, ale kapky se vypaří dřív, než dopadnou.',
  earth: 'Země je jediné místo ve vesmíru, o kterém víme, že tam roste čokoláda.',
  moon: 'Stopy astronautů na Měsíci vydrží miliony let. Nefouká tam vítr, který by je smazal.',
  mars: 'Na Marsu je západ Slunce modrý a obloha ve dne žlutohnědá jako karamel. Skoro naopak než u nás!',
  jupiter: 'Velká rudá skvrna je bouře, která zuří déle než 190 let. Vešla by se do ní celá Země.',
  saturn: 'Saturn je tak lehký, že by plaval ve vodě. Jen sehnat tak velkou vanu…',
  uranus: 'Uran se kutálí po své dráze jako míč. Léto na pólu tam trvá 21 let.',
  neptune: 'Na Neptunu fouká vítr rychlostí až 2 000 km/h. Rychleji, než u nás letí zvuk!',
  pluto: 'Pluto má srdce z dusíkového ledu. Od kraje ke kraji měří jako z Prahy do Atén.',
  io: 'Io je samá sopka. Činných jich tam je přes 400!',
  europa: 'Pod ledem Europy je nejspíš víc vody než ve všech pozemských oceánech dohromady.',
  titan: 'Na Titanu bys s křídly na rukou létal jako pták. Vzduch je tam hustý a tíže malá.',
  enceladus: 'Enceladus stříká do vesmíru gejzíry vody. Ty bílé čáry u jižního pólu jsou ony!',
  mimas: 'Tohle není vesmírná stanice. Je to měsíc. I když ten kráter vypadá podezřele…',
  halley: 'Halleyovu kometu vidí člověk nejvýš dvakrát za život. Příště přiletí v roce 2061.',
  oumuamua: 'ʻOumuamua přiletěla od jiné hvězdy a letí tak rychle, že ji Slunce neudrží.',
  ceres: 'Ceres má na povrchu bílé skvrny ze soli. Dřív si lidé mysleli, že to jsou světla.',
  phobos: 'Phobos obíhá Mars rychleji, než se Mars točí. Vychází proto na západě!',
  ganymede: 'Ganymed je větší než planeta Merkur. Kdyby obíhal Slunce, byla by to planeta.',
  triton: 'Triton obíhá pozpátku. Nejspíš ho Neptun kdysi dávno ukradl.',
  charon: 'Charon a Pluto se na sebe pořád dívají stejnou stranou. Jako tanečníci.',
  '67p': 'Na téhle kometě přistál robot Philae. Odrazil se a skákal skoro dvě hodiny.',
  vesta: 'Kousky Vesty občas spadnou na Zemi jako meteority. Můžeš si je prohlédnout v muzeu.',
};
const MISSIONS = [
  ['sun', 'Najdi hvězdu, kolem které všechno obíhá.'],
  ['moon', 'Jediné cizí těleso, po kterém se prošli lidé.'],
  ['mars', 'Červená planeta s nejvyšší sopkou Sluneční soustavy.'],
  ['saturn', 'Která planeta má nejkrásnější prstence?'],
  ['jupiter', 'Největší planeta. Má Velkou rudou skvrnu.'],
  ['venus', 'Nejteplejší planeta, celá zahalená v mracích.'],
  ['mercury', 'Nejmenší planeta, nejblíž Slunci.'],
  ['io', 'Měsíc, na kterém pořád soptí sopky. Obíhá kolem největší planety.'],
  ['europa', 'Pod ledem tohoto Jupiterova měsíce se skrývá oceán.'],
  ['titan', 'Jediný měsíc s hustou oranžovou atmosférou a jezery.'],
  ['pluto', 'Trpasličí planeta s velkým světlým srdcem.'],
  ['halley', 'Kometa, která se vrací každých 76 let.'],
  ['phobos', 'Měsíc Marsu, který vypadá jako brambora a pomalu padá k planetě.'],
  ['enceladus', 'Malý bílý měsíc Saturnu, ze kterého tryskají gejzíry.'],
  ['ganymede', 'Největší měsíc celé Sluneční soustavy.'],
  ['ceres', 'Největší těleso v pásu planetek mezi Marsem a Jupiterem.'],
  ['oumuamua', 'První známý návštěvník od jiné hvězdy. Objevili ho v roce 2017.'],
  ['bennu', 'Planetka, ze které sonda OSIRIS-REx přivezla vzorek na Zemi.'],
  ['triton', 'Velký měsíc Neptunu, který obíhá pozpátku.'],
  ['miranda', 'Měsíc Uranu, který vypadá jako poslepovaný z kousků.'],
  ['iapetus', 'Měsíc Saturnu: jedna půlka tmavá, druhá bílá.'],
  ['mimas', 'Měsíc s obřím kráterem – vypadá jako Hvězda smrti.'],
  ['charon', 'Velký souputník Pluta.'],
  ['67p', 'Kometa ve tvaru gumové kachničky. Přistál na ní modul Philae.'],
  ['vesta', 'Jasná planetka s obřím kráterem na jižním pólu. Navštívila ji sonda Dawn.'],
  ['uranus', 'Planeta, která se po své dráze kutálí naležato.'],
  ['neptune', 'Nejvzdálenější planeta – modrá a větrná.'],
  ['eros', 'První planetka, na které přistála sonda.'],
  ['dimorphos', 'Měsíček planetky, do kterého schválně narazila sonda DART.'],
  ['arrokoth', 'Nejvzdálenější těleso navštívené sondou. Vypadá jako sněhulák.'],
  ['sedna', 'Jedno z nejvzdálenějších těles – jeden oběh mu trvá přes 11 000 let.'],
  ['hyperion', 'Měsíc Saturnu podobný mořské houbě.'],
  ['borisov', 'Kometa, která přiletěla od jiné hvězdy.'],
  ['atlas3i', 'Nejrychlejší návštěvník od jiné hvězdy.'],
  ['deimos', 'Menší ze dvou měsíců Marsu.'],
  ['callisto', 'Jupiterův měsíc s nejvíc krátery ze všech.'],
].filter((m) => idx.has(m[0]));
const RANKS = [
  [0, 'Zvědavec'],
  [80, 'Pozorovatel'],
  [250, 'Kadet'],
  [600, 'Navigátor'],
  [1200, 'Kapitán'],
  [2500, 'Admirál'],
  [5000, 'Vesmírný profesor'],
];
const PTS = {
  star: 10,
  planet: 10,
  dwarf: 15,
  moon: 10,
  asteroid: 15,
  comet: 20,
  tno: 20,
  centaur: 20,
  interstellar: 30,
};

// Poznámka na kartě u těles, kde mapa není úplná nebo ukazuje něco jiného než pohled okem – aby prázdná místa nevypadala jako chyba.
const COVER = {
  saturn:
    'Mapa z Cassini (2011) s pásem velké bouře; rovníkový pás a póly zakrývaly prstence a stín – jsou doplněné hladce. Kontrast je zesílený.',
  venus: 'Z dálky oblačnost; zblízka radarová mapa povrchu (Magellan), barvy jsou dodané uměle.',
  pluto: 'Jižní třetinu žádná sonda neviděla – je vyplněná hladce, bez kresby.',
  charon: 'Jih žádná sonda neviděla – je vyplněný hladce. Odvrácená strana je vyfocená jen z dálky.',
  triton: 'Voyager 2 vyfotil jen asi 60 % povrchu; zbytek je vyplněný hladce.',
  europa: 'Mapa je složená ze snímků různé ostrosti; okolí jižního pólu chybí.',
  ganymede: 'Okolí pólů je vyfocené jen zhruba.',
  callisto: 'Okolí pólů je vyfocené jen zhruba.',
  mercury: 'Okolí pólů leží ve stínu, mapa tam končí.',
  miranda: 'Voyager 2 (1986) viděl jen jižní polokouli; sever byl ve tmě.',
  ariel: 'Voyager 2 (1986) viděl jen jižní polokouli; sever byl ve tmě.',
  umbriel: 'Voyager 2 (1986) viděl jen jižní polokouli; sever byl ve tmě.',
  titania: 'Voyager 2 (1986) viděl jen jižní polokouli; sever byl ve tmě.',
  oberon: 'Voyager 2 (1986) viděl jen jižní polokouli; sever byl ve tmě.',
};
export function createUI(S, A) {
  // pořadí pro Tab: Slunce, planety se svými měsíci, trpasličí planety, planetky, kentauři, TNO, komety, mezihvězdné
  const order = [],
    helio = (t) =>
      B.map((b, i) => i)
        .filter((i) => par[i] === SUN && B[i].type === t)
        .sort((a, b) =>
          t === 'asteroid' || t === 'comet' ? B[b].fame - B[a].fame || B[b].R - B[a].R : semi[a] - semi[b]
        );
  const withKids = (i) => {
    order.push(i);
    for (const k of [...kids[i]].sort((a, b) => semi[a] - semi[b])) withKids(k);
  };
  order.push(SUN);
  for (const t of ['planet', 'dwarf', 'asteroid', 'centaur', 'tno', 'comet', 'interstellar'])
    for (const i of helio(t)) withKids(i);
  const planets = helio('planet'),
    numKey = [SUN, ...planets, idx.get('pluto')];

  // ---------- hra ----------
  let G = {
    pts: 0,
    seen: {},
    done: {},
    cur: null,
    hint: false,
    quiz: { ok: 0, n: 0, streak: 0 },
    help: false,
    kid: false,
  };
  const K = () => G.kid;
  try {
    const s = JSON.parse(localStorage.getItem('s200') || 'null');
    if (s && s.seen) G = Object.assign(G, s);
  } catch (e) {
    /* bez úložiště */
  }
  try {
    if (localStorage.getItem('s200of') === '0') S.orbFade = false; /* 1.9: volba „dráhy jako celá čára“ */
  } catch (e) {
    /* bez úložiště */
  }
  const save = () => {
    try {
      localStorage.setItem('s200', JSON.stringify(G));
    } catch (e) {
      /* nic */
    }
  };
  const rank = () => {
    let r = RANKS[0],
      nx = null;
    for (const x of RANKS) {
      if (G.pts >= x[0]) r = x;
      else {
        nx = x;
        break;
      }
    }
    return [r, nx];
  };
  let toastT = 0;
  const toast = (h, ms = 3800) => {
    const t = $('#toast');
    t.innerHTML = h;
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('on'), ms);
  };
  const addPts = (n) => {
    const r0 = rank()[0];
    G.pts += n;
    const r1 = rank()[0];
    if (r1 !== r0)
      setTimeout(() => {
        toast(`🎖 Nová hodnost: <b>${r1[1]}</b>`);
        A.play('rank');
        if (api.X) api.X.burst(K());
      }, 1800);
  };
  function nextMission() {
    const left = MISSIONS.filter((m) => !G.done[m[0]]);
    G.cur = left.length ? left[Math.floor(Math.random() * Math.min(left.length, 6))][0] : null;
    G.hint = false;
    save();
    drawGame();
    drawMission();
  }
  // oslava: běžný objev a hádanka jen zlatý kroužek; konfety až za něco vzácného (nová hodnost, celá skupina těles, každá 10. hádanka)
  function visit(i) {
    const b = B[i];
    let msg = '',
      big = false;
    if (!G.seen[b.id]) {
      G.seen[b.id] = 1;
      const p = PTS[b.type] + (b.R < 1 ? 10 : 0);
      addPts(p);
      msg = K() ? `✨ Nový objev: <b>${b.cs}</b>! +${p} bodů` : `✨ Nový objev: <b>${b.cs}</b> +${p} b.`;
      A.play('stamp');
      const grp = B.filter((x) => x.type === b.type);
      if (grp.length > 1 && grp.every((x) => G.seen[x.id])) {
        big = true;
        const gn = GROUPS.find((g) => g[0] === b.type)[1];
        setTimeout(() => {
          toast(`🏅 ${gn}: navštívena všechna tělesa (${grp.length}). +100 b.`);
          A.play('rank');
        }, 3000);
        addPts(100);
      }
    }
    if (G.cur === b.id && !G.done[b.id]) {
      G.done[b.id] = 1;
      addPts(50);
      const nd = Object.keys(G.done).length;
      if (nd % 10 === 0 || nd === MISSIONS.length) big = true;
      msg = K() ? `🎯 Správně, je to <b>${b.cs}</b>. +50 bodů` : `🎯 Hádanka vyřešena: <b>${b.cs}</b> +50 b.`;
      setTimeout(() => A.play('mission'), 500);
      setTimeout(nextMission, 2500);
    }
    if (msg) {
      toast(msg);
      save();
      drawGame();
      if (S.sel === i) drawCard(i);
      markSeen();
      if (api.X) api.X.burst(big && K());
    }
  }
  S.on.visit = (i) => {
    if (!G.seen[B[i].id] || (G.cur === B[i].id && !G.done[B[i].id])) visit(i);
  };
  function drawMission() {
    const m = MISSIONS.find((x) => x[0] === G.cur),
      e = $('#mission');
    if (!m) {
      e.innerHTML = G.cur === null && Object.keys(G.done).length ? '🏆 Všechny hádanky vyřešeny!' : '';
      e.style.display = e.innerHTML ? '' : 'none';
      return;
    }
    const b = B[idx.get(m[0])],
      hint = G.hint
        ? ` <i>Nápověda: ${TYPE[b.type]}${par[idx.get(m[0])] > 0 ? ' ' + (GEN[b.parent] || '') : ''}, začíná na „${b.cs[0]}“.</i>`
        : '';
    e.style.display = '';
    S.bus.emit('mission');
    e.innerHTML = `<span>🎯 <b>${K() ? 'Úkol pro tebe:' : 'Hádanka:'}</b> ${m[1]}${hint}</span> <button data-a="hint" title="Nápověda">?</button><button data-a="skip" title="Jiná hádanka">↻</button>`;
  }
  $('#mission').addEventListener('click', (e) => {
    const a = (e.target.closest('[data-a]') || e.target).dataset.a;
    if (a === 'hint') {
      G.hint = true;
      drawMission();
      A.play('hint');
    }
    if (a === 'skip') {
      nextMission();
      A.play('skip');
    }
  });
  function drawGame() {
    const [r, nx] = rank(),
      seen = Object.keys(G.seen).length;
    $('#score').innerHTML = `⭐ ${nf(G.pts)}`;
    let h = `<h3>Deník astronoma</h3><div class="rank"><b>${r[1]}</b> · ${nf(G.pts)} bodů${nx ? ` <small>(do hodnosti ${nx[1]} zbývá ${nf(nx[0] - G.pts)})</small>` : ''}</div><div class="bar"><i style="width:${nx ? Math.min(100, ((G.pts - r[0]) / (nx[0] - r[0])) * 100) : 100}%"></i></div>`;
    h += `<p>Navštívená tělesa: <b>${seen} / ${N}</b>. Těleso navštívíš tak, že k němu doletíš (dvojklik nebo Enter).</p><div class="cats">`;
    for (const [t, name] of GROUPS) {
      const all = B.filter((b) => b.type === t),
        s = all.filter((b) => G.seen[b.id]).length;
      h += `<div><span>${name}</span><div class="bar"><i style="width:${(s / all.length) * 100}%"></i></div><em>${s}/${all.length}</em></div>`;
    }
    h += `</div><p>Hádanky: <b>${Object.keys(G.done).length} / ${MISSIONS.length}</b> · Kvíz: <b>${G.quiz.ok}</b> správně z ${G.quiz.n}</p><div class="row"><button data-a="quiz" class="pri">Kvíz: otázka za 10 b.</button><button data-a="reset">Začít znovu</button></div><div id="quiz"></div>`;
    $('#game').innerHTML = h;
  }
  function quiz() {
    const q = $('#quiz'),
      rnd = (a) => a[Math.floor(Math.random() * a.length)],
      kind = Math.floor(Math.random() * 3);
    let text, opts, ok;
    if (kind === 0) {
      let a, b;
      do {
        a = rnd(B);
        b = rnd(B);
      } while (a === b || Math.max(a.R, b.R) / Math.min(a.R, b.R) < 1.4 || a.fame + b.fame < 5);
      text = 'Které těleso je větší?';
      opts = [a.cs, b.cs];
      ok = a.R > b.R ? 0 : 1;
    } else if (kind === 1) {
      const moons = B.filter((b) => b.type === 'moon' && b.fame >= 2),
        m = rnd(moons),
        ps = ['earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']
          .filter((p) => p !== m.parent)
          .sort(() => Math.random() - 0.5)
          .slice(0, 3);
      opts = [m.parent, ...ps].sort(() => Math.random() - 0.5);
      ok = opts.indexOf(m.parent);
      opts = opts.map((p) => B[idx.get(p)].cs);
      text = `Kolem čeho obíhá měsíc <b>${m.cs}</b>?`;
    } else {
      const c = rnd(B.filter((b) => b.fame >= 3 && b.type !== 'star')),
        ts = ['planeta', 'měsíc', 'planetka', 'kometa', 'trpasličí planeta'],
        right = c.type === 'tno' || c.type === 'centaur' || c.type === 'interstellar' ? null : TYPE[c.type];
      if (!right) return quiz();
      opts = [
        right,
        ...ts
          .filter((t) => t !== right)
          .sort(() => Math.random() - 0.5)
          .slice(0, 2),
      ].sort(() => Math.random() - 0.5);
      ok = opts.indexOf(right);
      text = `Co je <b>${c.cs}</b>?`;
    }
    q.innerHTML = `<div class="q">${text}</div>` + opts.map((o, k) => `<button data-q="${k}">${o}</button>`).join('');
    q.onclick = (e) => {
      const k = e.target.dataset.q;
      if (k === undefined) return;
      G.quiz.n++;
      const good = +k === ok;
      A.play(good ? (G.quiz.streak >= 4 ? 'quiz_ok3' : G.quiz.streak >= 1 ? 'quiz_ok2' : 'quiz_ok') : 'quiz_bad');
      if (good) {
        G.quiz.ok++;
        G.quiz.streak++;
        addPts(10 + Math.min(10, (G.quiz.streak - 1) * 2));
      } else G.quiz.streak = 0;
      [...q.querySelectorAll('button')].forEach((b, j) => {
        b.disabled = true;
        if (j === ok) b.classList.add('ok');
        else if (j === +k) b.classList.add('bad');
      });
      q.onclick = null;
      save();
      const m = el(
        'div',
        'res',
        good
          ? `Správně! +${10 + Math.min(10, (G.quiz.streak - 1) * 2)} b.${G.quiz.streak > 1 ? ' Série ' + G.quiz.streak + '.' : ''}`
          : 'Tentokrát ne.'
      );
      q.appendChild(m);
      const nx = el('button', 'pri', 'Další otázka');
      nx.onclick = () => {
        drawGame();
        quiz();
      };
      q.appendChild(nx);
      $('#score').innerHTML = `⭐ ${nf(G.pts)}`;
    };
  }
  $('#game').addEventListener('click', (ev) => {
    const e = { target: ev.target.closest('[data-a]') || ev.target },
      a = e.target.dataset.a;
    if (a === 'quiz') quiz();
    if (a === 'reset') {
      if (e.target.dataset.sure) {
        G = {
          pts: 0,
          seen: {},
          done: {},
          cur: null,
          hint: false,
          quiz: { ok: 0, n: 0, streak: 0 },
          help: true,
          kid: G.kid,
        };
        save();
        nextMission();
        markSeen();
      } else {
        e.target.dataset.sure = 1;
        e.target.textContent = 'Opravdu smazat deník?';
      }
    }
  });

  // ---------- karta tělesa ----------
  // počet známých měsíců: Jupiter a Saturn podle Minor Planet Center (stav k dubnu 2026), Uran včetně S/2025 U1; čísla dál rostou
  const MOONS = {
    mercury: 0,
    venus: 0,
    earth: 1,
    mars: 2,
    jupiter: 115,
    saturn: 292,
    uranus: 29,
    neptune: 16,
    pluto: 5,
    eris: 1,
    haumea: 2,
    makemake: 1,
  };
  let factsOpen = false;
  function drawCard(i) {
    drawCardRaw(i);
    S.bus.emit('card', i);
  }
  function drawCardRaw(i) {
    const b = B[i],
      p = par[i],
      D = b.R * 2,
      inf = S.info(i),
      rows = [];
    const sub = b.type === 'moon' ? `měsíc ${GEN[b.parent] || B[p].cs}` : TYPE[b.type];
    const kid0 =
      b.kid ||
      (b.type === 'moon'
        ? `${b.cs} je měsíc ${GEN[b.parent] || B[p].cs}. ${velikostVeta(D)}`
        : b.type === 'comet'
          ? `${b.cs} je kometa – špinavá ledová koule. U Slunce jí naroste ohon.`
          : `${b.cs} je ${TYPE[b.type]}. ${velikostVeta(D)}`);
    /* kometa daleko od Slunce nemá ohon (v modelu od 3,6 au) – ať to nevypadá jako chyba */
    const kid =
      kid0 +
      ((b.type === 'comet' || b.coma) && inf.sun > 3.6 * AU
        ? ' Teď je daleko od Slunce, zmrzlá a bez ohonu. Stroj času (🕰) ji ukáže u Slunce.'
        : '');
    rows.push([
      'Průměr',
      (b.abc && Math.max(...b.abc) / Math.min(...b.abc) > 1.15
        ? b.abc.map((x) => sig(x * 2)).join(' × ') + ' km'
        : fmtDist(D)) + (b.kid && i !== EARTH ? ` <small>(${velkyJako(D)})</small>` : ''),
    ]);
    if (i !== SUN) rows.push(['Od Slunce teď', `<span id="c-sun">${fmtDist(inf.sun)}</span>`]);
    if (i !== EARTH)
      rows.push(
        ['Od Země teď', `<span id="c-earth">${fmtDist(inf.earth)}</span>`],
        ['Světlo k Zemi letí', `<span id="c-light">${fmtLight(inf.earth)}</span>`]
      );
    if (p > 0) rows.push([i === MOON ? 'Průměrně' : `Od ${GEN[b.parent] || B[p].cs}`, fmtDist(semi[i])]);
    if (i !== SUN) rows.push(['Jeden oběh', fmtPer(period[i])]);
    if (b.rot) rows.push(['Otočka', fmtPer(Math.abs(b.rot) / 24) + (b.rot < 0 ? ' (pozpátku)' : '')]);
    if (b.g) rows.push(['Tíže', radekTize(b, i)]);
    if (PRSTENCE[b.id])
      rows.push([
        'Prstence',
        `${PRSTENCE[b.id].kratce} <button class="mini" data-a="ring" title="Co jsou ty „věnečky“ kolem planety?">💍 co to je?</button>`,
      ]);
    if (MOONS[b.id] !== undefined) {
      const m = MOONS[b.id],
        inm = kids[i].size !== undefined ? kids[i].size : kids[i].length;
      rows.push([
        'Měsíce',
        m === 0
          ? 'žádné'
          : `<b>${m}</b> ${m === 1 ? 'známý' : m < 5 ? 'známé' : 'známých'}${m > 4 ? ' <small>(stav k dubnu 2026)</small>' : ''}${inm && inm < m ? ` <small>· v modelu ${inm}</small>` : ''}`,
      ]);
    }
    /* 2.1: atmosféra a složení (data/slozeni.js); podrobně v Superkartě */
    const slz = slozeniOf(b);
    if (!slz.atm.zadna) rows.push(['Atmosféra', slz.atm.adult]);
    else if (b.type === 'planet' || b.type === 'moon' || b.type === 'dwarf') rows.push(['Atmosféra', 'žádná']);
    if (slz.nitro && slz.nitro.adult) rows.push(['Složení', slz.nitro.adult]);
    if (b.disc) rows.push(['Objev', `${b.disc[0]}${b.disc[1] ? ', ' + b.disc[1] : ''}`]);
    if (b.missions) rows.push(['Sondy', b.missions]);
    const seen = G.seen[b.id],
      SUNF = [
        'Bílé světlo: fotosféra. Zblízka je vidět granulace – vršky stoupajícího horkého plynu, každé zrno velké asi jako Česko až Francie. Skvrny mají tmavé jádro (umbru) a vláknitý lem (penumbru).',
        'H-alfa (656 nm): chromosféra – tmavá vlákna (filamenty), světlé plochy kolem skvrn a protuberance nad okrajem. Skutečné snímky sítě GONG z jedné otočky v srpnu 2024.',
        'EUV 304 Å: vrstva nad chromosférou, asi 50 000 °C. Září aktivní oblasti, oblouky plazmatu podél magnetického pole a protuberance nad okrajem. Barva je dohodnutá – tohle světlo oko nevidí. Skutečné snímky sondy SDO z jedné otočky v srpnu 2024.',
        'Koronograf: kotouč je zakrytý, jako když Slunce při úplném zatmění schová Měsíc. Vynikne korona – řídký plyn horký přes milion stupňů, který magnetické pole češe do paprsků. Růžové výběžky na okraji jsou protuberance. Tvar korony je ilustrace.',
        K()
          ? 'Neutrina: tak by Slunce viděl detektor neutrin. Svítí jen jeho střed – tam se spojují atomová jádra a neutrina vznikají. Je to ilustrace: opravdový snímek z neutrin je mnohem rozmazanější.'
          : 'Neutrina: Slunce tak, jak by ho „viděl“ detektor neutrin. Svítí jen střed, kde se spojují atomová jádra – asi desetina poloměru Slunce. Ilustrace podle modelu Slunce: skutečný snímek z neutrin (Super-Kamiokande) je rozmazaný na desítky stupňů.',
      ];
    /* 3.1 (P02): u filtru neutrina tři druhy – kolik Slunce svítí, když detektor vidí jen některé (elektronová 0,317 podle SNO) */
    const nd = S.neuDruhy || 3,
      neuRow =
        S.sunMode === 4
          ? `<span class="neud">${['elektronová', '+ mionová', '+ tauonová'].map((t, k) => `<button data-a="neudruh" data-k="${k + 1}" class="mini${k < nd ? ' on' : ''}">${t}</button>`).join(' ')} <small>${[32, 66, 100][nd - 1]} % ${nd === 3 ? '– všechny tři druhy (SNO, 2002)' : nd === 1 ? '– jen elektronová (SNO)' : '– mionová a tauonová napůl, přesné dělení se zatím měří'}</small></span>`
          : '';
    const sunBox =
      i === SUN
        ? `<div class="sunf"><button data-a="nitro" class="pri" title="Rozkrojit Slunce, ponořit se do něj a nabrat litr jeho středu">🔪 ${K() ? 'Rozkrojit Slunce' : 'Nitro: řez, ponor, vzorek'}</button> <button data-a="sunf" class="pri">🔆 Filtr: ${SUNN[S.sunMode]} (V)</button><p>${SUNF[S.sunMode]} ${S.sunMode === 4 ? neuRow : '<small>Skvrny a erupce jsou ilustrace: poloha podle aktivních oblastí snímku SDO, ne dnešní stav.</small>'}</p><p class="sunw">${K() ? '⚪ <b>Víš, že Slunce je bílé?</b> Z vesmíru svítí čistě bíle, protože v jeho světle jsou všechny barvy duhy dohromady. Žluté ho vidíme jen ze Země: vzduch rozhází modré světlo po celé obloze (proto je nebe modré) a k nám od Slunce dojde víc žluté. Při západu letí světlo vzduchem nejdelší cestou, a tak je Slunce oranžové až červené.' : '⚪ <b>Skutečná barva Slunce je bílá.</b> Vyzařuje všechny barvy viditelného světla v podobné míře, takže mimo atmosféru se jeví jako bílé. Ze Země vypadá nažloutle, protože vzduch rozptyluje krátké vlnové délky (modrou) do všech směrů – Rayleighův rozptyl, proto je obloha modrá – a v přímém svazku jich ubude. U obzoru prochází světlo delší dráhou vzduchem, proto je Slunce oranžové až červené. Žlutooranžový odstín v tomto modelu je zavedená kreslířská konvence, ne skutečná barva.'}</p></div>`
        : '';
    /* 3.1 (P02): průhledná Země na kartě Země (ilustrace přes skutečnou Zemi, render/pruhledna_zeme.js) */
    const prOn = !!(S.pruhledna && S.pruhledna.zapnuta),
      earthBox =
        i === EARTH
          ? `<div class="sunf"><button data-a="pruhledna" class="pri${prOn ? ' on' : ''}" title="Ilustrace: Země jako ze skla – plášť, jádro a dvě tmavá místa u dna pláště">🫧 ${prOn ? (K() ? 'Zase neprůhledná' : 'Zpět: neprůhledná Země') : 'Průhledná Země'}</button>${
              prOn
                ? `<p>${
                    K()
                      ? 'Země je teď jako ze skla. Uvnitř je kamenný plášť a jádro ze železa – venku tekuté, uprostřed pevné. Ta dvě tmavá místa jsou obrovské oblasti hluboko pod Afrikou a pod Tichým oceánem.'
                      : 'Ilustrace podle modelu PREM: kamenný plášť, vnější jádro z tekutého železa (od hloubky 2 890 km) a pevné vnitřní jádro (od 5 150 km). Dvě tmavá místa u dna pláště pod Afrikou a Tichým oceánem jsou rozlehlé oblasti, kde se zemětřesné vlny šíří pomaleji (Garnero a McNamara 2008).'
                  }</p>`
                : ''
            }</div>`
          : '';
    const fx = factsOf(b, { moons: MOONS[b.id], sunAU: inf.sun / AU, isSun: i === SUN }),
      ib = fx.length
        ? `<button class="ib${factsOpen ? ' on' : ''}" data-a="facts" title="Další zajímavosti" aria-label="Další zajímavosti">i</button>`
        : '',
      fbox =
        fx.length && factsOpen
          ? `<div class="facts"><h4>💡 ${K() ? 'Věděl jsi, že…' : 'Zajímavosti'}</h4><ul>${fx.map((f) => `<li>${f}</li>`).join('')}</ul></div>`
          : '';
    if (K()) {
      /* dětská karta: tykání, velké dlaždice se zajímavostmi (karta_deti.js) */
      const tiles = dlazdice({
        id: b.id,
        g: b.g,
        vesc: b.vesc,
        R: b.R,
        rok: par[i] === SUN && isFinite(period[i]) ? period[i] / 365.25 : null,
        km: inf.earth,
        prumer: fmtDist(D).replace(/ \(.*/, ''),
        den: i === SUN ? null : solarDay(i),
        sklon: obliquity(i, S.jd),
        vzduch: !slz.atm.zadna && slz.atm.kid,
        nitro: slz.vlastni && slz.nitro && slz.nitro.kid,
        prstence: !!PRSTENCE[b.id],
      });
      $('#card').innerHTML =
        `<div class="hd"><div class="ball">${ico(i, 56)}</div><div><h2>${b.cs}</h2><div class="sub">${sub}</div></div>${ib}<div class="stamp ${seen ? 'on' : ''}">${seen ? '✓' : '?'}</div></div>
        <p class="kid">${pevne(kid)}</p><div class="tiles">${tiles.map((t) => `<div><span>${t[0]}</span><p>${pevne(t[1])}</p></div>`).join('')}</div>${b.adult ? `<p class="adult"><b>Pro zvídavé:</b> ${pevne(b.adult)}</p>` : ''}${b.missions ? `<p class="adult">🛰 <b>Byly tu sondy:</b> ${b.missions}</p>` : ''}${fbox}${sunBox}${earthBox}
        <p class="src">${b.mk === 'foto' ? '📷 Tak to tam opravdu vypadá – fotily to sondy.' : i === SUN ? '' : '🎨 Zblízka to nikdo nevyfotil, povrch je namalovaný.'}</p>
        <div class="row">${S.focus === i ? `<button data-a="close" class="pri">🔍 Blíž</button><button data-a="far">🔭 Dál</button>` : `<button data-a="go" class="pri">🚀 Leť tam!</button>`}${i === SUN ? '' : surfBtn(i)}${p > 0 ? `<button data-a="parent">↑ ${B[p].cs}</button>` : ''}</div>`;
      cardExtra(i);
      drawSub();
      return;
    }
    $('#card').innerHTML =
      `<div class="hd"><div class="ball">${ico(i, 46)}</div><div><h2>${b.cs}</h2><div class="sub">${sub}${b.name !== b.cs && !/[()]/.test(b.name) ? ' · ' + b.name.replace('`', 'ʻ') : ''}</div></div>${ib}<div class="stamp ${seen ? 'on' : ''}" title="${seen ? 'Navštíveno' : 'Ještě nenavštíveno'}">${seen ? '✓' : '?'}</div></div>
      <p class="kid">${pevne(kid)}</p><table>${rows.map((r) => `<tr><th>${r[0]}</th><td>${pevne(r[1])}</td></tr>`).join('')}</table>${b.adult ? `<p class="adult">${pevne(b.adult)}</p>` : ''}${fbox}
      ${sunBox}${earthBox}<p class="src">${b.mk === 'foto' ? '📷 Povrch: skutečné snímky ze sond.' : i === SUN ? '' : '🎨 Povrch: ilustrace – zblízka ho zatím nikdo nevyfotil celý.'}${b.src === 'pamet' ? ' Dráha jen přibližná.' : ''}${COVER[b.id] ? '<br>🗺 ' + COVER[b.id] : ''}<br>${A.note(i)}</p>
      <div class="row">${S.focus === i ? `<button data-a="close" class="pri">Přiblížit</button><button data-a="far">Oddálit</button>` : `<button data-a="go" class="pri">Leť tam ⏎</button>`}${i === SUN ? '' : surfBtn(i)}${p > 0 ? `<button data-a="parent">↑ ${B[p].cs}</button>` : ''}</div>`;
    cardExtra(i);
    drawSub();
  }
  /* 2.3: vysvětlení prstenců (dětské rozhraní jednodušeji) v okénku s křížkem */
  const rip = el('div', 'panel');
  rip.id = 'ringinfo';
  document.body.appendChild(rip);
  rip.addEventListener('click', (e) => {
    if (e.target.closest('[data-x]')) rip.classList.remove('on');
  });
  function ringInfo(i) {
    const r = PRSTENCE[B[i].id];
    if (!r) return;
    rip.innerHTML = `<button data-x title="Zavřít">✕</button><div class="ri-h">💍 ${r.nazev}</div><p>${K() ? r.kid : r.adult}</p>${K() ? '' : `<p class="ri-s">${r.kid}</p>`}`;
    rip.classList.add('on');
    A.play('panel_open');
  }
  // „Kam dál?“ – tři nenavštívená tělesa: nejdřív ze stejné soustavy, pak nejbližší
  function nextUp(i) {
    const r = root[i],
      fam = [r, ...kids[r]].filter((j) => j !== i && j !== SUN && !G.seen[B[j].id]).sort((a, b) => B[b].R - B[a].R),
      d = (j) => Math.hypot(S.info(j).sun - S.info(i).sun) + (root[j] === r ? 0 : 1e9);
    const rest = B.map((b, j) => j)
      .filter((j) => j !== i && !G.seen[B[j].id] && fam.indexOf(j) < 0 && par[j] === SUN)
      .sort((a, b) => Math.abs(S.info(a).sun - S.info(i).sun) - Math.abs(S.info(b).sun - S.info(i).sun));
    return [...fam.slice(0, 2), ...rest].slice(0, 3);
  }
  function cardExtra(i) {
    const c = $('#card'),
      nx = S.focus === i ? nextUp(i) : [],
      e = el('div', 'more');
    e.innerHTML =
      `<div class="row"><button data-a="cmp" title="Porovnat velikost">⚖ ${K() ? 'Jak je to velké?' : 'Porovnat'}</button><button data-a="pin" title="Měřit vzdálenost odsud (Shift+D)">📏 ${api.X && api.X.ruler === i ? 'Zrušit měření' : 'Měřit odsud'}</button>${i === SUN || S.focus !== i ? '' : `<button data-a="gridb" class="${api.povrch && api.povrch.info.guides().body ? 'sel' : ''}" title="Mřížka zeměpisných šířek a délek na povrchu: rovník, nultý poledník, póly, místo, kde je Slunce v nadhlavníku">🌐 Mřížka</button>`}</div>` +
      (nx.length
        ? `<div class="next"><span>${K() ? '🧭 Kam poletíme dál?' : 'Kam dál:'}</span>${nx.map((j) => `<button class="it chip" data-i="${j}"><b>${ico(j, 30)}</b><span>${B[j].cs}</span></button>`).join('')}</div>`
        : '');
    c.appendChild(e);
  }
  /* 2.2: tlačítko přistání v kartě ukazuje stav: Přistát → (míření) Přistát sem → (na povrchu) Vzlétnout */
  function surfBtn(i) {
    const pk = api.povrch && api.povrch.pickState(),
      on = S.surf && S.surf.i === i,
      aim = pk && pk.i === i && pk.phase === 'vyber',
      busy = pk && pk.i === i && (pk.phase === 'let' || pk.phase === 'sestup'),
      gas = /^(jupiter|saturn|uranus|neptune)$/.test(B[i].id);
    const [ic, t, ti] = on
      ? ['🚀', 'Vzlétnout', 'Vzlétnout zpátky do vesmíru (Esc)']
      : busy
        ? pk.phase === 'sestup'
          ? ['🛬', K() ? 'Přistáváme…' : 'Přistávám…', 'Sestup na vybrané místo']
          : ['🎯', K() ? 'Letíme…' : 'Letím nad těleso…', 'Let nad těleso, potom vybereš místo zaměřovacím křížkem']
        : aim
          ? ['✅', K() ? 'Přistát tady' : 'Přistát sem', 'Přistát na místě pod zaměřovacím křížkem (Enter, dvojklik)']
          : [
              gas ? '☁' : '🛬',
              gas ? 'Na mraky' : 'Přistát',
              'Přistát na povrchu a rozhlédnout se: krajina, obloha, Slunce a hvězdy odtud. Místo vybereš zaměřovacím křížkem (klik = přistání), blízko u tělesa dvojklikem na místo, nebo kolečkem blíž a blíž.',
            ];
    return `<button data-a="surf" class="landb${aim || busy ? ' aim' : ''}${on ? ' up' : ''}" title="${ti}"${busy ? ' disabled' : ''}>${ic} ${t}</button>`;
  }
  $('#card').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (chip) return S.flyTo(+chip.dataset.i);
    const a = (e.target.closest('[data-a]') || e.target).dataset.a,
      i = S.sel;
    if (a === 'sunf') return act.sunf();
    /* 3.1 (P02): druhy neutrin u filtru neutrina, průhledná Země na kartě Země */
    if (a === 'neudruh') {
      S.neuDruhy = +e.target.closest('[data-a]').dataset.k;
      drawCard(i);
      return S.wake();
    }
    if (a === 'pruhledna') return act.pruhledna();
    if (a === 'facts') {
      factsOpen = !factsOpen;
      drawCard(i);
      if (factsOpen) {
        const f = $('#card .facts');
        if (f && f.scrollIntoView) f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      return;
    }
    if (a === 'cmp') return act.cmp();
    /* 2.2: tlačítko v kartě dřív nic nedělalo (chyběla obsluha); teď spustí výběr místa přistání se zaměřovacím křížkem */
    if (a === 'surf') {
      if (S.surf) return api.povrch.exit();
      const pk = api.povrch.pickState();
      return pk && pk.i === i && pk.phase === 'vyber' ? api.povrch.land() : api.povrch.pick(i);
    }
    if (a === 'gridb') {
      const on = api.povrch.info.bodyGrid();
      A.play('a_tick');
      toast(
        on
          ? 'Mřížka na povrchu: žlutě rovník, modře nultý poledník, tyrkysově osa otáčení. ☀ je místo, kde je Slunce právě v nadhlavníku.'
          : 'Mřížka na povrchu vypnutá.'
      );
      return drawCard(i);
    }
    if (a === 'pin') {
      api.X.ruler = api.X.ruler === i ? -1 : i;
      A.play('ruler');
      toast(api.X.ruler < 0 ? 'Měření zrušeno.' : `📏 Měřím od tělesa ${B[i].cs}. Vyber klikem jiné těleso.`);
      return drawCard(i);
    }
    if (a === 'ring') return ringInfo(i);
    if (a === 'go') S.flyTo(i);
    if (a === 'close') S.flyTo(i, { alt: shape[i].rmax * 0.6 });
    if (a === 'far')
      S.flyTo(i, {
        alt: Math.max(shape[i].rmax * 60, semi[[...kids[i]].sort((x, y) => semi[y] - semi[x])[0]] * 2.2 || 0),
      });
    if (a === 'parent') S.flyTo(par[i]);
  });
  let cmpFor = -1;
  S.on.select = (i) => {
    if ($('#cmp').classList.contains('on') && i !== cmpFor) toggle('#cmp', false);
    drawCard(i);
    document.querySelectorAll('.it.sel').forEach((e) => e.classList.remove('sel'));
    document.querySelectorAll(`.it[data-i="${i}"]`).forEach((e) => e.classList.add('sel'));
  };
  S.on.focus = (i) => {
    drawCard(S.sel);
    drawSub();
  };
  S.on.arrive = (i) => {
    drawCard(S.sel);
    A.play('arrive');
    if (K() && api.X) api.X.burst(false); /* 1.6: kružnice od tělesa při každém příletu v dětském rozhraní */
    if (api.onArrive) api.onArrive(i);
    const from = flyFrom;
    flyFrom = -1;
    if (!(from >= 0 && from !== i && hop(from, i))) guide(i);
    try {
      history.replaceState(null, '', '#' + B[i].id.replace(/_/g, '-'));
    } catch (e) {
      /* nic */
    }
  };
  let flyFrom = -1;
  S.on.fly = (j) => {
    A.play(j === S.focus ? 'closeup' : 'launch');
    if (j !== S.focus && flyFrom < 0) flyFrom = S.focus;
  };
  S.on.flare = () => A.play('flare', 1, 0.7);

  // ---------- lišta ikon ----------
  const dockIds = [SUN, ...planets, idx.get('moon'), idx.get('pluto'), idx.get('ceres'), idx.get('halley')];
  const icon = (i, small) =>
    `<button class="it ${small ? 'sm' : ''}" data-i="${i}" title="${B[i].cs}"><b>${ico(i, small ? 34 : 46, small ? 34 : 48)}</b><span>${B[i].id === 'halley' ? 'Halley' : B[i].cs.replace(/^Kometa /, '')}</span></button>`;
  $('#dock').innerHTML =
    dockIds.map((i) => icon(i)).join('') +
    `<button class="it all" data-a="list" title="Všechna tělesa (B)"><b><i class="menu">☰</i></b><span>Všechna</span></button>`;
  function drawSub() {
    const r = root[S.focus],
      all = r === SUN ? [] : [r, ...[...kids[r]].sort((a, b) => semi[a] - semi[b])],
      /* dětské rozhraní: jen známé a větší měsíce (a ten, u kterého právě jsme); ostatní zůstávají v seznamu Všechna */
      ks = K()
        ? all.filter(
            (j) => j === r || j === S.focus || j === S.sel || B[j].fame >= 4 || B[j].R >= 200 || B[j].mk === 'foto'
          )
        : all;
    const e = $('#sub');
    if (ks.length < 2) {
      e.style.display = 'none';
      return;
    }
    e.style.display = '';
    e.innerHTML = ks.map((i) => icon(i, true)).join('');
    e.querySelectorAll(`.it[data-i="${S.sel}"]`).forEach((x) => x.classList.add('sel'));
    markSeen();
    /* vybraný měsíc zůstane na očích */
    const v = e.querySelector('.it.sel');
    if (v) e.scrollLeft = Math.max(0, v.offsetLeft - e.offsetLeft - e.clientWidth / 2 + v.offsetWidth / 2);
    okraje(e);
  }
  function markSeen() {
    document.querySelectorAll('.it[data-i]').forEach((e) => e.classList.toggle('seen', !!G.seen[B[+e.dataset.i].id]));
  }
  const goBtn = (e) => {
    const t = e.target.closest('.it');
    if (!t) return;
    if (t.dataset.a === 'list') return act.list();
    S.flyTo(+t.dataset.i);
  };
  $('#dock').addEventListener('click', goBtn);
  $('#sub').addEventListener('click', goBtn);
  /* kde lišta pokračuje za okraj, tam se rozplyne (třídy vl, vp) */
  const okraje = (e) => {
    const d = typeof e === 'string' ? $(e) : e;
    d.classList.toggle('vl', d.scrollLeft > 6);
    d.classList.toggle('vp', d.scrollLeft + d.clientWidth < d.scrollWidth - 6);
  };
  for (const id of ['#dock', '#sub']) {
    $(id).addEventListener('scroll', () => okraje(id), { passive: true });
    new ResizeObserver(() => okraje(id)).observe($(id));
    $(id).addEventListener(
      'wheel',
      (e) => {
        const d = $(id);
        if (d.scrollWidth > d.clientWidth + 1 && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          d.scrollLeft += e.deltaY;
          e.preventDefault();
        }
      },
      { passive: false }
    ); // kolečko posouvá dlouhou lištu do stran
  }

  // ---------- seznam všech těles ----------
  function drawList(f = '') {
    f = f.trim().toLowerCase();
    let h = '';
    for (const [t, name] of GROUPS) {
      const xs = order.filter(
        (i) => B[i].type === t && (!f || B[i].cs.toLowerCase().includes(f) || B[i].name.toLowerCase().includes(f))
      );
      if (!xs.length) continue;
      h +=
        `<h4>${name} <small>${xs.length}</small></h4>` +
        xs
          .map(
            (i) =>
              `<button class="it li ${G.seen[B[i].id] ? 'seen' : ''}" data-i="${i}"><b>${ico(i, 28, 26)}</b><span>${B[i].cs}${B[i].type === 'moon' ? ` <small>${B[par[i]].cs}</small>` : ''}</span></button>`
          )
          .join('');
    }
    $('#items').innerHTML = h || '<p>Nic nenalezeno.</p>';
  }
  $('#items').addEventListener('click', goBtn);
  $('#search').addEventListener('input', (e) => {
    drawList(e.target.value);
    const v = e.target.value.trim().toLowerCase(),
      egg = {
        tesla: '🚗 Starman v červeném Roadsteru tu někde krouží kolem Slunce, ale do dvoustovky se nevešel.',
        plochá: '🌍 Zkus si Zemi otočit myší. Je kulatá, slibuju.',
        placata: '🌍 Zkus si Zemi otočit myší. Je kulatá, slibuju.',
        nibiru: '🪐 Nibiru neexistuje. Zato Sedna ano a je skoro stejně tajemná.',
        vulkan:
          '🖖 Planetu Vulkán hledali astronomové 50 let u Merkuru. Pak přišel Einstein a ukázal, že není potřeba.',
        'hvězda smrti': '🌑 To není měsíc… počkat, je. Jmenuje se Mimas.',
      }[v];
    if (egg) {
      toast(egg);
      A.play('egg');
    }
  });

  // ---------- čas ----------
  const MES = [
    'ledna',
    'února',
    'března',
    'dubna',
    'května',
    'června',
    'července',
    'srpna',
    'září',
    'října',
    'listopadu',
    'prosince',
  ];
  function fmtDate(jd) {
    const ms = (jd - 2440587.5) * 86400000;
    if (Math.abs(ms) > 8e15) return 'rok ' + nf(Math.round(2000 + (jd - 2451545) / 365.25));
    const d = new Date(ms),
      y = d.getFullYear();
    return `${d.getDate()}. ${MES[d.getMonth()]} ${y <= 0 ? 1 - y + ' př. n. l.' : y} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
  function drawTime() {
    $('#date').textContent = fmtDate(S.jd);
    const a = Math.abs(S.rateIdx);
    $('#rate').textContent = S.paused ? 'čas stojí' : (S.rateIdx < 0 ? '◀ zpět: ' : '') + RATE_LABEL[a - 1];
    $('#b-play').textContent = S.paused ? '▶' : '⏸';
  }
  const faster = (d) => {
    let r = S.rateIdx + d;
    if (r === 0) r += d;
    const was = S.rateIdx;
    S.rateIdx = Math.max(-10, Math.min(10, r));
    S.paused = false;
    drawTime();
    S.wake();
    A.play(S.rateIdx < 0 && was > 0 ? 'reverse' : 'rate' + Math.abs(S.rateIdx));
  };
  const timeAct = (a) => {
    if (a === 'slow') faster(-1);
    if (a === 'fast') faster(1);
    if (a === 'play') {
      S.paused = !S.paused;
      drawTime();
      S.wake();
      A.play(S.paused ? 'pause' : 'play');
    }
    if (a === 'now') {
      S.jd = Date.now() / 86400000 + 2440587.5;
      S.rateIdx = 1;
      S.paused = false;
      drawTime();
      S.wake();
      A.play('now');
    }
  };
  $('#time').addEventListener('click', (e) => {
    const a = (e.target.closest('[data-a]') || e.target).dataset.a;
    if (a === 'tm') act.tm();
    else timeAct(a);
  });

  // ---------- HUD ----------
  S.on.hud = () => {
    drawTime();
    {
      const c = $('#sunchip'),
        on = S.focus === SUN && !S.cam.fly;
      c.classList.toggle('on', on);
      if (on && document.body.classList.contains('mob')) {
        /* telefon: karta leží dole, štítek filtru se postaví nad ni */
        const k = $('#card').getBoundingClientRect();
        c.style.bottom = k.height ? `${Math.round(innerHeight - k.top + 9)}px` : '';
      } else c.style.bottom = '';
      if (on) c.lastChild.textContent = ' Filtr: ' + SUNN[S.sunMode] + ' → ' + SUNN[(S.sunMode + 1) % SUNN.length];
    }
    const inf = S.info(S.focus),
      b = B[S.focus];
    $('#alt').innerHTML =
      `<b>${b.cs}</b><br><span>${K() ? 'jsi ' : 'výška '}${fmtDist(inf.alt).replace(/ \(.*/, '')}${K() ? ' nad povrchem' : ''}</span><br><span class="hw">${K() ? (S.focus === EARTH ? '☀ od Slunce ' + fmtDist(inf.sun).replace(/ \(.*/, '') : '🌍 od Země ' + fmtDist(inf.earth).replace(/ \(.*/, '')) : (S.focus === SUN ? '' : '☀\u00a0' + kratka(inf.sun)) + (S.focus === SUN || S.focus === EARTH ? '' : ' · ') + (S.focus === EARTH ? '' : '🌍\u00a0' + kratka(inf.earth))}</span>`;
    let km = inf.kmPerPx * 120,
      p = Math.pow(10, Math.floor(Math.log10(km))),
      n = km / p >= 5 ? 5 : km / p >= 2 ? 2 : 1;
    const w = (n * p) / inf.kmPerPx;
    $('#scale i').style.width = w + 'px';
    $('#scale span').textContent =
      fmtDist(n * p).replace(/ \(.*/, '') + (n * p > 0.05 * AU ? ` = ${sig((n * p) / AU)} AU` : '');
    const s = S.info(S.sel),
      q = (id, t) => {
        const e = document.getElementById(id);
        if (e) e.textContent = t;
      };
    q('c-sun', fmtDist(s.sun));
    q('c-earth', fmtDist(s.earth));
    q('c-light', fmtLight(s.earth));
  };

  // ---------- přepínače ----------
  const POPS = ['#help', '#gamebox', '#list', '#album', '#tm', '#cmp', '#dev', '#more', '#zv', '#uk', '#sk'],
    PSND = {},
    UI3 = ['orbit_off', 'orbit_on', 'orbit_all'],
    ui2 = (v) => A.play(v ? 'orbit_on' : 'orbit_off');
  const toggle = (sel, on) => {
    const e = $(sel);
    const was = e.classList.contains('on'),
      v = on === undefined ? !was : on;
    if (v !== was) A.play(v ? PSND[sel] || 'panel_open' : 'panel_close');
    if (v)
      for (const o of POPS)
        if (o !== sel && $(o).classList.contains('on')) {
          $(o).classList.remove('on');
          S.bus.emit('panel', o, false);
        }
    e.classList.toggle('on', v);
    if (v !== was) S.bus.emit('panel', sel, v);
    if (sel === '#list' && v) {
      drawList($('#search').value);
    }
    if (sel === '#gamebox' && v) drawGame();
    return v;
  };
  const setBtn = () => {
    $('#b-orb').dataset.m = S.orbMode === 0 ? 0 : S.orbMode > 3 ? 2 : 1;
    $('#b-orb').style.setProperty('--lv', S.orbMode);
    $('#b-lab').dataset.m = S.labMode;
    $('#b-lock').dataset.m = S.lock ? 1 : 0;
    $('#b-con').dataset.m = S.conMode > 1 ? 2 : S.conMode;
    $('#b-con').style.setProperty('--lv', S.conMode);
    $('#b-star').dataset.m = S.starNames ? 2 : 0;
    $('#b-snd').dataset.m = A.on ? 1 : 0;
    $('#b-snd').firstChild.textContent = A.on ? '🔊' : '🔇';
    $('#b-mode').innerHTML = K() ? '🎓 <span>Dospělé</span>' : '🧒 <span>Dětské</span>';
    $('#gam').value = S.gamma;
    $('#b-orb').title = 'Dráhy: ' + ORB_LAB[S.orbMode] + ' (O)';
    $('#b-lab').title = 'Popisky: ' + ['vypnuté', 'hlavní', 'všechny'][S.labMode] + ' (L)';
  };
  const act = {
    orb() {
      S.orbMode = (S.orbMode + 1) % (K() ? 3 : 6); /* dětské rozhraní: jen vypnuto a dva stupně */
      A.play(['orbit_off', 'orbit_on', 'orbit_on', 'orbit_on', 'orbit_all', 'orbit_all'][S.orbMode]);
      toast('Dráhy: ' + ORB_LAB[S.orbMode]);
    },
    surf() {
      /* 1.10: pohled z povrchu vybraného tělesa (u Slunce z tělesa, u kterého právě jsme; jinak ze Země) */
      if (!api.povrch) return;
      if (S.surf) return api.povrch.exit();
      const pk = api.povrch.pickState();
      if (pk && pk.phase === 'vyber') return api.povrch.land();
      if (pk && (pk.phase === 'let' || pk.phase === 'sestup')) return; /* právě se letí nebo přistává */
      api.povrch.pick(S.sel !== SUN ? S.sel : S.focus !== SUN ? S.focus : EARTH);
    },
    orbfade() {
      S.orbFade = !S.orbFade;
      ui2(S.orbFade);
      try {
        localStorage.setItem('s200of', S.orbFade ? '1' : '0');
      } catch (e) {
        /* soukromý režim */
      }
      if (S.orbFade && S.orbMode === 0) S.orbMode = 2;
      toast(
        S.orbFade
          ? 'Dráhy jako stopa: čára je nejjasnější těsně za tělesem a slábne dozadu. Těleso tedy letí od slabého konce k jasnému.'
          : 'Dráhy jako rovnoměrná čára po celém oběhu.'
      );
    },
    belts() {
      /* 2.1: nenápadné (výchozí) → výrazné → vypnuté */
      S.belts.lvl = S.belts.lvl === 1 ? 2 : S.belts.lvl === 2 ? 0 : 1;
      ui2(S.belts.on);
      toast(
        S.belts.lvl === 1
          ? 'Pásy planetek: nenápadné. Tečky jsou ilustrace – ve skutečnosti bys z přehledu soustavy neviděl žádnou planetku (Ceres by odsud měla asi 11 mag, oko končí u 6 mag).'
          : S.belts.lvl === 2
            ? 'Pásy planetek: výrazné (ilustrace, ať je dobře vidět tvar pásu a Kirkwoodovy mezery).'
            : 'Pásy planetek vypnuté.'
      );
      S.wake();
    },
    lab() {
      S.labMode = (S.labMode + 1) % (K() ? 2 : 3);
      A.play(S.labMode ? 'labels_on' : 'labels_off');
      toast('Popisky: ' + ['vypnuté', 'hlavní', 'všechny'][S.labMode]);
    },
    lock() {
      S.lock = !S.lock;
      ui2(S.lock);
      toast(S.lock ? 'Kamera se otáčí s tělesem (stojíš nad jedním místem).' : 'Kamera stojí vůči hvězdám.');
    },
    gam() {
      const g = S.gamma < 0.2 ? 0.45 : S.gamma < 0.7 ? 1 : 0;
      S.setGamma(g);
      A.play(UI3[g === 0 ? 0 : g < 0.7 ? 1 : 2]);
      toast(
        [
          'Přisvětlení vypnuto – skutečný kontrast.',
          'Přisvětlení: noční strany jsou trochu vidět.',
          'Přisvětlení naplno: vidíš i neosvětlené strany.',
        ][g === 0 ? 0 : g < 0.7 ? 1 : 2]
      );
    },
    help() {
      toggle('#help');
    },
    game() {
      toggle('#gamebox');
    },
    list() {
      toggle('#list');
    },
    home() {
      S.home();
      A.play('orbit_all');
    },
    con(v) {
      S.conMode = typeof v === 'number' ? v : (S.conMode + (act.back ? 3 : 1)) % 4;
      A.play(UI3[Math.min(2, S.conMode)]);
      toast(
        'Souhvězdí: ' +
          (K()
            ? ['schovaná', 'jemné čáry a hvězdičky', 'zářící hvězdy', 'zářící hvězdy a jména']
            : ['vypnutá', 'náznak (1/3)', 'naplno (2/3)', 'naplno se jmény (3/3)'])[S.conMode]
      );
    },
    stars() {
      S.starNames = !S.starNames;
      ui2(S.starNames);
      toast(S.starNames ? 'Jména nejjasnějších hvězd zapnuta.' : 'Jména hvězd vypnuta.');
    },
    snd() {
      A.unlock();
      A.setOn(!A.on);
      if (A.on) A.play('orbit_on');
      toast(A.on ? `Zvuk zapnut (${A.count} zvuků).` : 'Zvuk vypnut.');
    },
    more() {
      toggle('#more');
      /* 3.1: oddíl bez viditelné položky (dětské rozhraní) neukazovat ani nadpisem */
      document
        .querySelectorAll('#more .sek')
        .forEach((x) =>
          x.classList.toggle(
            'prazdna',
            ![...x.querySelectorAll('button')].some((b) => getComputedStyle(b).display !== 'none')
          )
        );
    },
    /* 2.5: poslední položka ☰ – zapnout / vypnout Screenshoter (src/ui/nahravani.js) */
    scrsh() {
      S.bus.emit('screenshoter');
    },
    mini() {
      api.X.mini = !api.X.mini;
      $('#mini').style.display = api.X.mini ? '' : 'none';
      api.X.drawMini();
      ui2(api.X.mini);
    },
    album() {
      if (toggle('#album')) drawAlbum();
    },
    uk() {
      if (!S.F.on('ukazy')) return;
      toggle('#uk');
    },
    tm() {
      if (K()) return; /* 1.6: Stroj času jen v rozhraní pro dospělé */
      if (toggle('#tm'))
        $('#tm-list').innerHTML =
          `<button data-e="-1" class="pri">⟲ Zpět do současnosti</button>` +
          /* 3.2: časová osa – od nejstarší události, mezi minulostí a budoucností dnešek */
          EVENTS.map((e, k) => [e[1], k, e[0].match(/^(.*) \((.*?(\d{4}))\)$/)])
            .sort((a, b) => a[0] - b[0])
            .map(
              ([jd, k, m], n, a) =>
                `${n && a[n - 1][0] < jdNow() && jd >= jdNow() ? '<p class="ted">dnes</p>' : ''}<button data-e="${k}"><b>${m[3]}</b><span>${m[1]}<small>${m[2]}</small></span></button>`
            )
            .join('');
    },
    cmp() {
      cmpFor = S.sel;
      toggle('#cmp', true); /* nejdřív ukázat: skryté okno nemá šířku a kotouče by se nezmenšily, aby se vešly */
      drawCmp(S.sel);
      A.play('compare');
    },
    ruler() {
      api.X.ruler = api.X.ruler === S.sel ? -1 : S.sel;
      A.play('ruler');
      toast(api.X.ruler < 0 ? 'Měření zrušeno.' : `📏 Měřím od tělesa ${B[S.sel].cs}. Vyber klikem jiné těleso.`);
      drawCard(S.sel);
    },
    grid() {
      api.X.grid = !api.X.grid;
      ui2(api.X.grid);
      toast(api.X.grid ? 'Osa rotace, rovník a poledníky zapnuty.' : 'Osa a souřadnicová síť vypnuty.');
    },
    real() {
      S.realBright = !S.realBright;
      ui2(S.realBright);
      toast(
        S.realBright
          ? '🔦 Reálný jas: expozice jako u Země. U Jupiteru je 27× méně světla, u Neptunu 900×.'
          : 'Automatická expozice: každé těleso je vidět dobře.'
      );
    },
    cine() {
      const on = document.body.classList.toggle('cine');
      A.play('shutter');
      if (on)
        toast(
          document.body.classList.contains('touch') || document.body.classList.contains('mob')
            ? '🎬 Kino: rozhraní skryto. Vrátíš ho tlačítkem ✕ vpravo nahoře.'
            : '🎬 Kino: rozhraní skryto. Vrátí ho klávesa I, Esc nebo tlačítko ✕ vpravo nahoře. Y spustí pomalé otáčení.'
        );
    },
    autorot() {
      S.autoRot = !S.autoRot;
      ui2(S.autoRot);
      toast(S.autoRot ? '🔄 Pomalé otáčení kolem tělesa.' : 'Otáčení zastaveno.');
    },
    music() {
      A.unlock();
      A.setMusic(!A.music);
      G.music = A.music;
      save();
      ui2(A.music);
      toast(
        A.music
          ? '🎵 Hudba zapnuta: skladby podle toho, kde zrovna jsi. Mezi skladbami je chvíle ticha.'
          : 'Hudba vypnuta.'
      );
    },
    disco() {
      S.disco = !S.disco;
      S.orbMode = S.disco ? 5 : 2;
      A.play('disco');
      toast(S.disco ? '🪩 Disko ve Sluneční soustavě! (Stejný kód ho zase vypne.)' : 'Disko skončilo.');
    },
    dev() {
      if (toggle('#dev')) {
        A.play('secret');
        drawDev();
      }
    },
    mode() {
      setMode(!G.kid);
    },
    nitro() {
      POPS.forEach((s) => toggle(s, false));
      if (document.body.classList.contains('cine')) act.cine();
      if (api.nitro) api.nitro.otevri();
    },
    vypravy() {
      POPS.forEach((s) => toggle(s, false));
      if (document.body.classList.contains('cine')) act.cine();
      if (api.vyprava) api.vyprava.otevri();
    },
    tut() {
      POPS.forEach((s) => toggle(s, false));
      if (document.body.classList.contains('cine')) act.cine();
      tut.start();
    },
    /* 3.1 (P02): průhledná Země přes skutečnou Zemi; vypne se po odletu jinam nebo po přistání */
    pruhledna() {
      const I = S.pruhledna || (S.pruhledna = createPruhledna(S)),
        on = !I.zapnuta;
      if (on && S.focus !== EARTH) S.flyTo(EARTH);
      I.zapni(on);
      A.play('click');
      if (S.sel === EARTH) drawCard(EARTH);
    },
    sunf() {
      S.setSunMode((S.sunMode + 1) % SUNN.length);
      A.play(['sun_white', 'sun_halpha', 'sun_euv', 'sun_white', 'sun_euv'][S.sunMode]);
      if (S.sel === SUN) drawCard(SUN);
      if (S.focus !== SUN) toast('Filtr Slunce: ' + SUNN[S.sunMode]);
    },
    full() {
      A.play('orbit_on');
      try {
        (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(
          () => toast('Celou obrazovku tady prohlížeč nepovolil.')
        );
      } catch (e) {
        toast('Celou obrazovku tady prohlížeč nepovolil.');
      }
    },
  };
  $('#tools').addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t) return;
    A.unlock();
    act.back = e.shiftKey;
    if (act[t.dataset.a]) {
      if (
        [
          'help',
          'game',
          'list',
          'home',
          'full',
          'orb',
          'lab',
          'lock',
          'con',
          'stars',
          'snd',
          'mode',
          'more',
          'gam',
        ].indexOf(t.dataset.a) < 0
      )
        A.play('click');
      act[t.dataset.a]();
    }
    act.back = false;
    setBtn();
    S.wake();
  });
  $('#gam').addEventListener('input', (e) => {
    S.setGamma(+e.target.value);
  });
  const volUI = () => {
    for (const [id, v] of [
      ['#vol2', A.vol],
      ['#mvol', A.mvol],
    ]) {
      const e = $(id);
      if (e && document.activeElement !== e) e.value = v;
    }
    $('#vol2n').textContent = A.vol < 0.01 ? 'vypnuto' : Math.round(A.vol * 100) + ' %';
    $('#mvoln').textContent = A.mvol < 0.01 ? 'vypnuto' : Math.round(A.mvol * 100) + ' %';
  };
  $('#vol2').addEventListener('input', (e) => {
    A.unlock();
    A.setVol(+e.target.value);
    volUI();
  });
  $('#mvol').addEventListener('input', (e) => {
    A.unlock();
    A.setMVol(+e.target.value);
    if (+e.target.value > 0.01 && !A.music) {
      A.setMusic(true);
      G.music = true;
      save();
    }
    volUI();
  });
  $('#vol2').addEventListener('change', () => A.play('click'));
  document.querySelectorAll('[data-close]').forEach((b) =>
    b.addEventListener('click', () => {
      toggle(b.dataset.close, false);
      if (b.dataset.close === '#help') {
        G.help = true;
        save();
      }
    })
  );

  function setMode(k) {
    A.kidMood = k;
    S.kid = k;
    G.kid = k;
    save();
    document.body.classList.toggle('kid', k);
    if (k) {
      /* dětské rozhraní je štíhlejší: méně drah a popisků, bez odborných nástrojů */
      S.orbMode = Math.min(S.orbMode, 2);
      S.labMode = Math.min(S.labMode, 1);
      if (api.X) {
        api.X.ruler = -1;
        api.X.grid = false;
      }
      S.realBright = false;
    }
    if (k && $('#tm').classList.contains('on')) toggle('#tm', false);
    S.bus.emit('mode', k);
    $('#top h1').innerHTML = k ? '🚀 Vesmírná výprava <small>200</small>' : 'Sluneční soustava <small>200</small>';
    A.play(k ? 'mode_kid' : 'mode_adult');
    refresh();
    toast(k ? '🧒 Dětské rozhraní. Ahoj, kapitáne!' : '🎓 Rozhraní pro dospělé.');
  }
  function refresh() {
    setBtn();
    drawTime();
    drawCard(S.sel);
    drawMission();
    drawGame();
    markSeen();
  }
  // zvuky rozhraní: klik na tlačítko bez vlastního zvuku, přejetí přes ikonu
  document.addEventListener(
    'click',
    (e) => {
      A.unlock();
      const b = e.target.closest('button');
      if (b && !b.closest('#tools') && !b.closest('#time') && !b.dataset.q)
        A.play(b.classList.contains('it') ? 'click2' : 'click');
    },
    true
  );
  let hov = null;
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('.it');
    if (t && t !== hov) A.play('hover');
    hov = t;
  });
  // ---------- myš, dotyk ----------
  const cv = $('#gl'),
    ptr = new Map();
  let moved = 0,
    pinch = 0,
    lastTap = 0,
    lastTapI = -2;
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('pointerdown', (e) => {
    A.unlock();
    if (tut.running() && e.isTrusted) tut.stop();
    cv.setPointerCapture(e.pointerId);
    ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button });
    moved = 0;
    if (ptr.size === 2) {
      const [a, b] = [...ptr.values()];
      pinch = Math.hypot(a.x - b.x, a.y - b.y);
    }
    S.wake();
  });
  cv.addEventListener('pointermove', (e) => {
    S.mouse = [e.clientX, e.clientY]; /* 2.3: kam míří myš (přistání pod kurzorem, křížek u myši) */
    const p = ptr.get(e.pointerId);
    if (!p) {
      const h = S.pick(e.clientX, e.clientY);
      if (h !== S.hover) {
        S.hover = h;
        cv.style.cursor = h >= 0 ? 'pointer' : 'grab';
        S.wake();
      }
      return;
    }
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    if (ptr.size === 2) {
      const [a, b] = [...ptr.values()],
        d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch > 0) S.zoom(pinch / d);
      pinch = d;
      return;
    }
    if (moved < 4) return;
    cv.style.cursor = 'grabbing';
    if (p.b === 2 || e.shiftKey) S.look(dx, -dy);
    else if (p.b === 1) S.zoom(Math.exp(dy * 0.01));
    else S.rotate(dx, dy);
  });
  const upH = (e) => {
    const p = ptr.get(e.pointerId);
    ptr.delete(e.pointerId);
    if (S.trans) return; /* 2.4: během přistání a vzletu se na kliknutí nereaguje */
    pinch = 0;
    cv.style.cursor = 'grab';
    if (!p || moved >= 5 || p.b !== 0) return;
    /* 2.3: při výběru místa přistání je klik na těleso přistáním přesně tam */
    if (api.povrch && api.povrch.pickClick(e.clientX, e.clientY)) {
      lastTap = 0;
      return;
    }
    /* 2.3: klik na popisek prstenců vysvětlí, co ty „věnečky“ jsou */
    {
      const ri = api.X ? api.X.pickRing(e.clientX, e.clientY) : -1;
      if (ri >= 0) {
        lastTap = 0;
        return ringInfo(ri);
      }
    }
    const i = S.pick(e.clientX, e.clientY),
      now = performance.now();
    if (i >= 0) S.bus.emit('tap', i, e.timeStamp); /* počítá si je Superkarta (pětiklik na těleso) */
    if (now - lastTap < 380 && i === lastTapI) {
      if (S.surf) {
        /* 2.4: na povrchu dvojklik na těleso na obloze jen ukáže a sleduje (podruhé = vzlet a let); na zem nic */
        if (i >= 0 && i !== S.surf.i) S.flyTo(i);
      } else if (i >= 0) {
        /* 2.3: dvojklik – daleko: přiblížit; blízko u tělesa: přistát na místě dvojkliku (hrubé místo; přesné dává křížek) */
        if (i === S.focus && S.nearBody(i) && i !== SUN && api.povrch && api.povrch.landAt(i, e.clientX, e.clientY));
        else if (i === S.focus) S.flyTo(i, { alt: shape[i].rmax * 0.6 });
        else S.flyTo(i);
      }
      lastTap = 0;
      return;
    }
    lastTap = now;
    lastTapI = i;
    if (i >= 0) {
      S.select(i);
      A.play('select');
    } else {
      const pr = api.X && api.X.pickProbe(e.clientX, e.clientY);
      if (pr) {
        toast(`🛰 <b>${pr.name}</b>: ${pr.info}`);
        A.play('probe');
      }
    }
  };
  cv.addEventListener('pointerup', upH);
  cv.addEventListener('pointercancel', upH);
  let zt = 0;
  cv.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const k = e.deltaMode === 1 ? 33 : 1;
      if (performance.now() - zt > 90) {
        zt = performance.now();
        A.play(e.deltaY < 0 ? 'zoom_in' : 'zoom_out');
      }
      S.zoom(Math.exp(Math.max(-240, Math.min(240, e.deltaY * k)) * 0.0022));
    },
    { passive: false }
  );

  // ---------- klávesnice ----------
  const keys = new Set();
  /* 3.1: panel Nitro Slunce; vrací true, když klávesa patří panelu */
  const nitroKlavesa = (e) => {
    const n = api.nitro;
    if (!n || !n.otevreno()) return false;
    if (e.code === 'Escape') {
      e.preventDefault();
      n.zpet();
      return true;
    }
    if (!n.stav().uvnitr) return false;
    if (e.target && e.target.type === 'range') return true; /* posuvník hloubky si šipky řídí sám */
    if (e.ctrlKey || e.altKey || e.metaKey || /^(F\d+|Tab|Enter|Space|Control|Alt|Shift|Meta)/.test(e.code))
      return false;
    const d = { ArrowDown: -0.03, ArrowUp: 0.03, PageDown: -0.1, PageUp: 0.1 }[e.code];
    if (d) {
      e.preventDefault();
      n.hloubka(d);
    }
    return true; /* uvnitř Slunce nedávají zkratky aplikace (dráhy, seznam…) smysl */
  };
  window.addEventListener('keydown', (e) => {
    if (nitroKlavesa(e)) return;
    if (e.target.tagName === 'INPUT' && e.target.type !== 'range') {
      if (e.key === 'Escape') {
        e.target.blur();
        toggle('#list', false);
      }
      if (e.key === 'Enter') {
        const f = $('#items .it');
        if (f) {
          S.flyTo(+f.dataset.i);
          e.target.blur();
          toggle('#list', false);
        }
      }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    S.wake();
    A.unlock();
    if (tut.running()) {
      if (k === 'Escape' || e.isTrusted) {
        e.preventDefault();
        tut.stop();
      }
      return;
    }
    if ($('#splash').classList.contains('on')) {
      /* 2.3: Enter (mezerník, Esc) = Spustit, U = ukázka ovládání */
      if (k === 'Enter' || k === ' ' || k === 'Escape') {
        e.preventDefault();
        $('#sp-go').click();
      } else if ((k === 'u' || k === 'U') && $('#sp-tut').offsetParent) $('#sp-tut').click();
      return;
    }
    seq.push(e.key);
    if (seq.length > 10) seq.shift();
    if (seq.join(',') === 'ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,b,a') {
      act.disco();
      return;
    }
    if (seq.slice(-2).join('') === '42' && performance.now() - t42 < 900) {
      A.play('egg');
      toast('🐬 42 – odpověď na základní otázku života, vesmíru a vůbec. Otázku ale pořád neznáme.');
    }
    t42 = performance.now();
    if (k === '`' || k === ';' || k === '°') {
      act.dev();
      return;
    }
    if (k === '/') {
      e.preventDefault();
      toggle('#list', true);
      setTimeout(() => $('#search').focus(), 30);
      return;
    }
    if (e.shiftKey && { g: 'real', a: 'grid', d: 'ruler', t: 'tm' }[k]) {
      e.preventDefault();
      act[{ g: 'real', a: 'grid', d: 'ruler', t: 'tm' }[k]]();
      setBtn();
      return;
    }
    if (k === 'Tab') {
      e.preventDefault();
      A.play(e.shiftKey ? 'tab_prev' : 'tab_next');
      const at = order.indexOf(cur());
      S.flyTo(order[(at + (e.shiftKey ? -1 : 1) + order.length) % order.length]);
      return;
    }
    if (k >= '0' && k <= '9') {
      A.play('key');
      const base = numKey[+k],
        c = cur();
      if (root[c] === base && base !== SUN && kids[base].length) {
        const ring = [base, ...[...kids[base]].sort((a, b) => semi[a] - semi[b])];
        S.flyTo(ring[(ring.indexOf(c) + 1) % ring.length]);
      } else S.flyTo(base);
      return;
    }
    if (k === ' ') {
      e.preventDefault();
      timeAct('play');
      return;
    }
    if (k === 'Enter') {
      A.play('enter');
      const i = S.sel;
      if (i !== S.focus) S.flyTo(i);
      else S.flyTo(i, { alt: S.cam.altT > shape[i].rmax * 1.5 ? shape[i].rmax * 0.5 : shape[i].rmax * 3.4 });
      return;
    }
    if (k === 'Escape') {
      POPS.forEach((s) => toggle(s, false));
      if (document.body.classList.contains('cine')) act.cine();
      return;
    }
    if (k === 'Backspace' || k === 'p') {
      const p = par[cur()];
      A.play(p >= 0 ? 'back' : 'error');
      if (p >= 0) S.flyTo(p);
      return;
    }
    const map = {
      o: 'orb',
      l: 'lab',
      r: 'lock',
      g: 'gam',
      h: 'help',
      '?': 'help',
      j: 'game',
      b: 'list',
      f: 'full',
      Home: 'home',
      m: 'music',
      i: 'cine',
      y: 'autorot',
      z: 'album',
      u: 'con',
      n: 'stars',
      k: 'mode',
      v: 'sunf',
      x: 'snd',
    };
    if (map[k]) {
      e.preventDefault();
      act[map[k]]();
      setBtn();
      if (k === 'b' && $('#list').classList.contains('on')) setTimeout(() => $('#search').focus(), 30);
      return;
    }
    if (k === '.' || k === '>') return faster(1);
    if (k === ',' || k === '<') return faster(-1);
    if (k === 't') {
      timeAct('now');
      return;
    }
    if (k === 'c') {
      S.resetLook();
      return;
    }
    if (
      [
        'ArrowLeft',
        'ArrowRight',
        'ArrowUp',
        'ArrowDown',
        'PageUp',
        'PageDown',
        'a',
        'd',
        'w',
        's',
        'q',
        'e',
        '+',
        '-',
        '=',
      ].includes(k)
    ) {
      e.preventDefault();
      keys.add(k);
    }
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
  });
  window.addEventListener('blur', () => keys.clear());
  const seq = [];
  let t42 = 0;
  const cur = () => (S.cam.fly && S.cam.fly.to !== undefined ? S.cam.fly.to : S.focus);
  /* držené klávesy a pomalé otáčení: volá hlavní smyčka enginu jednou za snímek */
  /* meze modelu: polohy jsou ověřené proti JPL DE422 pro roky −1000 až 3000; mimo ně jednou taktně upozorníme a nic neomezujeme */
  let outRange = false;
  /* 3.1 (P02): průhledná Země z karty platí jen u Země – po odletu jinam, přistání nebo začátku příběhu se vypne */
  S.ticks.push(() => {
    const I = S.pruhledna;
    const pb = document.body.classList.contains('pribeh');
    if (I && I.zapnuta && !S.cam.fly && (S.focus !== EARTH || S.surf || pb)) {
      I.zapni(false, pb);
      if (S.sel === EARTH) drawCard(EARTH);
    }
  });
  S.ticks.push(() => {
    const y = 2000 + (S.jd - 2451545) / 365.25,
      o = y < -1000 || y > 3000;
    if (o && !outRange)
      toast(
        K()
          ? 'Tak daleko v čase už planety jen odhadujeme. Leť klidně dál!'
          : 'Mimo roky 1000 př. n. l. až 3000 n. l. jsou polohy těles jen přibližné – model je ověřený pro toto období.',
        7000
      );
    if (o !== outRange) document.body.classList.toggle('oor', o);
    outRange = o;
  });
  S.ticks.push((dt) => {
    if (S.autoRot && !S.cam.fly && !S.surf) S.rotate(-38 * dt, 0);
    if (!keys.size) return;
    const v = 520 * dt,
      has = (...a) => a.some((x) => keys.has(x));
    let dx = 0,
      dy = 0;
    if (has('ArrowLeft', 'a')) dx += v;
    if (has('ArrowRight', 'd')) dx -= v;
    if (has('ArrowUp', 'w')) dy += v;
    if (has('ArrowDown', 's')) dy -= v;
    if (dx || dy) S.rotate(dx, dy);
    if (has('q', '+', '=', 'PageUp')) S.zoom(Math.exp(-dt * 1.6));
    if (has('e', '-', 'PageDown')) S.zoom(Math.exp(dt * 1.6));
  });

  // ---------- iterace 3: album, stroj času, porovnání, průvodce, tajné menu, UFO ----------
  function drawAlbum() {
    const seen = Object.keys(G.seen).length;
    $('#album-in').innerHTML =
      `<h3>${K() ? '🗂 Tvoje album nálepek' : '🗂 Atlas těles'} <small>${seen} / ${N}</small></h3>` +
      GROUPS.map(([t, name]) => {
        const xs = order.filter((i) => B[i].type === t);
        return (
          `<h4>${name}</h4><div class="grid">` +
          xs
            .map(
              (i) =>
                `<button class="st ${G.seen[B[i].id] ? 'on' : ''}" data-i="${i}" title="${G.seen[B[i].id] || !K() ? B[i].cs : '???'}"><b>${ico(i, 40, 44)}</b><span>${G.seen[B[i].id] || !K() ? B[i].cs : '?'}</span></button>`
            )
            .join('') +
          '</div>'
        );
      }).join('');
  }
  $('#album').addEventListener('click', (e) => {
    const t = e.target.closest('.st');
    if (t) {
      toggle('#album', false);
      S.flyTo(+t.dataset.i);
    }
  });
  $('#tm').addEventListener('click', (e) => {
    const k = e.target.dataset.e;
    if (k === undefined) return;
    toggle('#tm', false);
    A.play('timewarp');
    S.rateIdx = 1;
    S.paused = false;
    if (+k < 0) {
      S.jd = Date.now() / 86400000 + 2440587.5;
      drawTime();
      return;
    }
    const ev = EVENTS[+k],
      i = idx.get(ev[2]);
    S.jd = ev[1];
    drawTime();
    setTimeout(() => S.flyTo(i, { alt: ev[3] > 1000 ? ev[3] : shape[i].rmax * ev[3] }), 60);
    toast('🕰 ' + ev[0]);
  });
  // porovnání velikostí: kotouče se kreslí ze skutečných map (ball.js), ne zvětšením malé ikony. Řazeno od nejmenšího, měřítko se přizpůsobí šířce okna.
  /* 2.1: vedle „sousedů“ (tělesa podobné velikosti) jde vybrat jedno těleso k porovnání ve skutečném poměru s plynulým
     měřítkem (ui/porovnani.js) – třeba Slunce vedle Země, kde je Země u celého Slunce jen tečka. */
  let cmpWith = -1,
    cmpPV = null;
  const CMPW = ['sun', 'jupiter', 'earth', 'moon'];
  function drawCmp(i) {
    if (cmpPV) {
      cmpPV.stop();
      cmpPV = null;
    }
    const wj = cmpWith >= 0 && cmpWith !== i ? cmpWith : -1,
      chips =
        `<div class="cmp-with"><span>${K() ? 'Postav vedle:' : 'Vedle sebe:'}</span><button data-w="-1" class="${wj < 0 ? 'sel' : ''}">${K() ? 'podobně velká' : 'sousedé'}</button>` +
        CMPW.map((n) => idx.get(n))
          .filter((j) => j !== i)
          .map((j) => `<button data-w="${j}" class="${wj === j ? 'sel' : ''}">${ico(j, 20)} ${B[j].cs}</button>`)
          .join('') +
        `</div>`;
    if (wj >= 0) {
      $('#cmp-in').innerHTML =
        `<h3>⚖ ${B[i].cs} a ${B[wj].cs}: ${K() ? 'jak jsou velké?' : 'porovnání ve skutečném poměru'}</h3>${chips}<div class="pv"></div>`;
      cmpPV = pairView($('#cmp-in .pv'), i, wj, { kid: K() });
      return;
    }
    const b = B[i],
      lad = [
        'duende',
        'bennu',
        'phobos',
        'vesta',
        'ceres',
        'moon',
        'mercury',
        'mars',
        'earth',
        'neptune',
        'saturn',
        'jupiter',
        'sun',
      ]
        .map((n) => idx.get(n))
        .filter((j) => j !== i),
      sm = lad.filter((j) => B[j].R < b.R).pop(),
      lg = lad.find((j) => B[j].R > b.R);
    const set = [...new Set([sm, i, lg, EARTH].filter((j) => j !== undefined))].sort((x, y) => B[x].R - B[y].R);
    /* telefon na výšku: do řady se vejdou tři kotouče, čtvrtý (nejmenší) má vlastní tlačítko nahoře */
    if (innerWidth < 520 && set.length > 3) set.splice(set[0] === i ? 1 : 0, 1);
    const sir = (j) => Math.max((D * B[j].R) / mx < 3 ? 86 : 66, ballSize(B[j], (D * B[j].R) / mx).w);
    const mx = B[set[set.length - 1]].R,
      r = b.R / B[EARTH].R,
      gap = 16;
    const avail = Math.max(250, Math.min(760, innerWidth * 0.92, innerWidth - 12) - 40);
    let D = Math.max(90, Math.min(240, innerHeight * 0.36));
    for (let it = 0; it < 5; it++) {
      const tot = set.reduce((s, j) => s + sir(j), 0) + gap * (set.length - 1);
      if (tot <= avail) break;
      D *= Math.max(0.4, (avail / tot) * 0.97);
    }
    const slozit = () =>
      ($('#cmp-in').innerHTML =
        `<h3>⚖ ${b.cs}: ${K() ? 'jak je to velké?' : 'porovnání velikosti'}</h3>${chips}<div class="cmp" style="gap:${gap}px">` +
        set
          .map((j) => {
            const dia = (D * B[j].R) / mx;
            return `<div class="${j === i ? 'me' : ''}"><b>${dia >= 3 ? `<canvas data-b="${j}" data-d="${dia}" style="width:${ballSize(B[j], dia).w}px"></canvas>` : '<i class="dot"></i>'}</b><span>${B[j].cs}</span><small>${fmtDist(B[j].R * 2).replace(/ \(.*/, '')}${dia < 3 ? ' · menší než tečka' : ''}</small></div>`;
          })
          .join('') +
        `</div><p>${i === EARTH ? 'Do Slunce by se vedle sebe vešlo 109 Zemí.' : r >= 1 ? `${b.cs} má průměr <b>${sig(r)}×</b> větší než Země${r > 2 ? ` a vešlo by se do něj asi <b>${kolik(objem(i) / objem(EARTH))}</b> Zemí` : ''}.` : `Země má průměr <b>${sig(1 / r)}×</b> větší. Dovnitř Země by se vešlo asi <b>${kolik(objem(EARTH) / objem(i))}</b> takových těles.`} Kotouče jsou ve skutečném poměru${set.some((j) => B[j].id === 'saturn') ? ' (u Saturnu se počítá koule, prstence jsou navíc)' : ''}.</p>`);
    slozit();
    /* popisky bývají širší než kotouče: kotouče se zmenší, až se řada vejde celá (na telefonu bylo Slunce uříznuté) */
    for (let it = 0, c; it < 5 && D > 60 && (c = $('#cmp-in .cmp')).scrollWidth > c.clientWidth + 1; it++) {
      D *= Math.max(0.7, Math.min(0.97, 1 - (c.scrollWidth - c.clientWidth) / D));
      slozit();
    }
    $('#cmp-in')
      .querySelectorAll('canvas')
      .forEach((cv) => {
        const j = +cv.dataset.b,
          dia = +cv.dataset.d;
        drawBall(cv, B[j], j, dia, null);
        loadMap(B[j].id).then((m) => {
          if (m && cv.isConnected) drawBall(cv, B[j], j, dia, m);
        });
      });
  }
  $('#cmp-in').addEventListener('click', (e) => {
    const w = e.target.closest('button[data-w]');
    if (!w) return;
    cmpWith = +w.dataset.w;
    A.play('a_tick');
    drawCmp(cmpFor);
  });
  /* 3.3: grafické principy krajiny jdou v tajném menu vypínat po jednom (srovnání vzhledu a ceny na skutečném počítači) */
  const EFEKTY = {
    kresba: 'Kresba povrchů',
    normaly: 'Reliéf povrchů',
    drsnost: 'Drsnost a lesk',
    okraj: 'Odraz na okrajích',
    uvnitr: 'Světlo uvnitř ledu',
    kouty: 'Stín v koutech',
    stiny: 'Měkké stíny',
    mlha: 'Mlha a paprsky',
    bloom: 'Záře světel',
    aces: 'Filmový tón ACES',
    odraz: 'Odraz ve vodě',
    kaustiky: 'Světlo na dně',
    relief: 'Hory planet z dálky',
  };
  function drawDev() {
    $('#dev-in').innerHTML =
      `<h3>🛠 Tajné menu</h3><p>${nf(S.fps)} snímků/s · kvalita ${S.quality}/2 · zvuků ${A.count}</p><div class="row"><button data-d="q-">Kvalita −</button><button data-d="q+">Kvalita +</button><button data-d="disco">🪩 Disko</button><button data-d="real">🔦 Reálný jas</button><button data-d="all">Odemknout všechna razítka</button><button data-d="ufo">🛸 Zavolat talíř</button><button data-d="nahr">📷 Nahrávání testu</button></div><h4>Obraz krajiny (jen při pohledu z povrchu, kvalita 2)</h4><div class="row">${Object.entries(
        EFEKTY
      )
        .map(
          ([k, t]) =>
            `<button data-d="ef-${k}" class="${S.efekty && S.efekty[k] ? 'pri' : ''}">${S.efekty && S.efekty[k] ? '✓ ' : ''}${t}</button>`
        )
        .join(
          ''
        )}</div><p>Skok na datum: <input id="dev-date" type="date" min="1600-01-01" max="2200-12-31"> <button data-d="go">Skoč</button></p><h4>Vývojářský režim</h4><p><button data-d="dev" class="${S.F.dev ? 'pri' : ''}">${S.F.dev ? '✓ Zapnutý – vypnout' : 'Zapnout'}</button> <button data-d="sk">🃏 Superkarta vybraného tělesa</button></p><table class="flags">${S.F.list()
        .map(
          (f) =>
            `<tr><td>${f.on ? '●' : '○'}</td><td>${f.popis}</td><td>${{ vse: 'všichni', dospeli: 'jen dospělí', dev: 'jen ?dev', vyp: 'vypnuto' }[f.stav]}</td></tr>`
        )
        .join(
          ''
        )}</table><p><small>Totéž z adresy: <b>?dev</b> zapne, <b>?dev=0</b> vypne, <b>?dev=superkarta</b> zapne jen vyjmenované. Stav funkcí se mění v souboru src/core/flags.js.</small></p><p><small>Další tajemství: zkus kód ↑↑↓↓←→←→BA, napiš 42, do hledání zadej „tesla“, „nibiru“ nebo „vulkan“, sedmkrát klikni na nadpis.</small></p>`;
  }
  $('#dev').addEventListener('click', (e) => {
    const d = e.target.dataset.d;
    if (!d) return;
    if (d === 'q-') S.quality = Math.max(0, S.quality - 1);
    if (d === 'q+') S.quality = Math.min(2, S.quality + 1);
    if (d.startsWith('ef-') && S.efekty) {
      const k = d.slice(3);
      S.efekty[k] = S.efekty[k] ? 0 : 1;
      S.wake();
    }
    if (d === 'disco') act.disco();
    if (d === 'real') act.real();
    if (d === 'dev') {
      S.F.setDev(!S.F.dev);
      toast(S.F.dev ? '🛠 Vývojářský režim zapnut: ukazují se i rozpracované funkce.' : 'Vývojářský režim vypnut.');
    }
    if (d === 'sk') {
      if (!S.F.on('superkarta')) toast('Superkarta je jen ve vývojářském režimu.');
      else return void S200.sk.open(S.sel);
    }
    if (d === 'nahr') {
      toggle('#dev', false);
      S.bus.emit('nahravani');
      return;
    }
    if (d === 'ufo') {
      toggle('#dev', false);
      ufo();
    }
    if (d === 'all') {
      B.forEach((b) => {
        G.seen[b.id] = 1;
      });
      save();
      markSeen();
      drawGame();
      toast('Všechna razítka odemčena. Podvodníčku!');
    }
    if (d === 'go') {
      const v = $('#dev-date').value;
      if (v) {
        S.jd = new Date(v + 'T12:00:00Z').getTime() / 86400000 + 2440587.5;
        drawTime();
        A.play('timewarp');
      }
    }
    drawDev();
    S.wake();
  });
  document.addEventListener(
    'pointerdown',
    (e) => {
      if ($('#more').classList.contains('on') && !e.target.closest('#more') && !e.target.closest('[data-a="more"]'))
        toggle('#more', false);
    },
    true
  );
  /* 1.8a: okna nezůstávají viset, když se pozornost přesune jinam.
     – přelet k tělesu (ikona v liště, dvojklik, číslo, položka seznamu) zavře okna, která zakrývají pohled:
       nápovědu, porovnání, Stroj času, seznam úkazů, album a nabídku ☰; na telefonu i seznam těles a deník (zabírají celou obrazovku);
     – tah nebo klik do vesmíru zavře okna uprostřed (nápověda, porovnání).
     Boční okna na počítači (seznam těles, deník) zůstávají: slouží k prohlížení a pohled nezakrývají. Ukázka si okna řídí sama. */
  const SWEEP = ['#help', '#cmp', '#tm', '#uk', '#album', '#more', '#dev'],
    sweep = (sels) => {
      if (tut.running()) return;
      for (const s of sels) if ($(s).classList.contains('on')) toggle(s, false);
    };
  S.bus.on('fly', () => sweep(document.body.classList.contains('mob') ? [...SWEEP, '#list', '#gamebox'] : SWEEP));
  /* 2.2: stav přistání (přistání, míření, vzlet – i kolečkem) hned v kartě a v nabídce ☰, ať tlačítko nenabízí starý stav */
  const surfMenu = () => {
    const b = $('#more [data-a="surf"]'),
      t = $('#b-surf');
    if (!b) return;
    const pk = api.povrch && api.povrch.pickState(),
      busy = pk && (pk.phase === 'let' || pk.phase === 'sestup');
    if (t) {
      const [ic, tx, cl] = S.surf
        ? ['🚀', 'Vzlétnout', 'up']
        : pk && pk.phase === 'vyber'
          ? ['✅', 'Přistát sem', 'aim']
          : busy
            ? [pk.phase === 'sestup' ? '🛬' : '🎯', pk.phase === 'sestup' ? 'Přistávám…' : 'Letím…', 'aim']
            : ['🛬', 'Přistát', ''];
      t.innerHTML = `${ic} <span>${tx}</span>`;
      t.className = cl;
      t.title = S.surf
        ? 'Vzlétnout zpátky do vesmíru (Esc, nebo kolečkem ven)'
        : pk && pk.phase === 'vyber'
          ? 'Přistát na místě pod zaměřovacím křížkem (Enter, dvojklik)'
          : 'Přistát na povrchu vybraného tělesa: krajina, obloha, Slunce a hvězdy odtud (nebo kolečkem blíž a blíž)';
    }
    b.textContent = S.surf
      ? '🚀 Vzlétnout z povrchu'
      : pk && pk.phase === 'vyber'
        ? '✅ Přistát pod křížkem'
        : busy
          ? pk.phase === 'sestup'
            ? '🛬 Přistávám…'
            : '🎯 Letím nad těleso…'
          : '🛬 Přistát na povrchu';
  };
  const surfSync = () => {
    if (S.sel >= 0) drawCardRaw(S.sel);
    surfMenu();
  };
  S.bus.on('surf', surfSync);
  S.bus.on('surfPick', surfSync);
  cv.addEventListener('pointerdown', (e) => {
    if (e.isTrusted)
      sweep(document.body.classList.contains('mob') ? [...SWEEP, '#list', '#gamebox'] : ['#help', '#cmp', '#dev']);
  });
  $('#more').addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t || !act[t.dataset.a]) return;
    toggle('#more', false);
    act[t.dataset.a]();
    setBtn();
    S.wake();
  });
  let gt = 0;
  function guide(i) {
    const g = $('#guide');
    if (!K() || tut.running()) {
      g.classList.remove('on');
      return;
    }
    const b = B[i],
      inf = S.info(i),
      car = inf.earth / 130 / 8766;
    const txt =
      FUN[b.id] ||
      (b.type === 'comet'
        ? `${b.cs} je špinavá sněhová koule. Až přiletí blíž ke Slunci, naroste jí ohon dlouhý miliony kilometrů.`
        : b.type === 'moon'
          ? `${b.cs} obíhá kolem ${GEN[b.parent] || B[par[i]].cs} jednou za ${fmtPer(period[i])}.`
          : `Autem po dálnici bys sem ze Země jel ${car > 2 ? sig(car) + ' let' : nf(car * 365) + ' dní'}. Bez přestávky na svačinu!`);
    $('#guide p').textContent = txt;
    g.classList.add('on');
    A.play('guide');
    clearTimeout(gt);
    gt = setTimeout(() => g.classList.remove('on'), document.body.classList.contains('mob') ? 6500 : 11000);
  }
  $('#guide').addEventListener('click', () => $('#guide').classList.remove('on'));
  // létající talíř: občas po dlouhém skoku připomene, jak daleko to bylo (světlo, letadlo). Dospělé rozhraní: totéž krátkou zprávou, vzácněji.
  let ufoT = -1e9,
    hopN = 0,
    lastHop = null;
  function hop(a, b, force) {
    const km = Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]);
    lastHop = [a, b];
    if (tut.running() || document.hidden) return false;
    if (!force) {
      if (km < 299792.458 * 60) return false;
      hopN++;
      const now = performance.now();
      if (now - ufoT < (K() ? 100000 : 240000) || hopN % (K() ? 3 : 6) !== 1) return false;
      ufoT = now;
    }
    const h = km / 900,
      plane = h < 48 ? nf(h, 0) + ' hodin' : h < 24 * 700 ? nf(h / 24, 0) + ' dní' : sig(h / 8766) + ' let',
      d = fmtDist(km).replace(/ \(.*/, '');
    if (!K()) {
      toast(
        `💡 ${B[a].cs} → ${B[b].cs}: ${d}. Světlo tu cestu letí <b>${fmtLight(km)}</b>, dopravní letadlo by letělo ${plane}.`
      );
      return true;
    }
    const u = $('#ufo');
    u.querySelector('p').innerHTML =
      `Právě jsi přeskočil <b>${d}</b>. I světlo tu cestu letí <b>${fmtLight(km)}</b> a letadlo by letělo <b>${plane}</b>!`;
    u.style.top = 14 + Math.random() * 10 + '%';
    u.classList.remove('fly');
    void u.offsetWidth;
    u.classList.add('fly');
    A.play('ufo', 1, 0.3);
    return true;
  }
  $('#ufo').addEventListener('animationend', (e) => {
    if (e.target.id === 'ufo') $('#ufo').classList.remove('fly');
  });
  const ufo = () => {
    const l = lastHop || [EARTH, idx.get('neptune')];
    hop(l[0], l[1], true);
  };
  let tc = 0,
    tct = 0;
  $('#top h1').addEventListener('click', () => {
    const n = performance.now();
    tc = n - tct < 600 ? tc + 1 : 1;
    tct = n;
    if (tc >= 7) {
      tc = 0;
      A.play('egg');
      toast('💛 Vyrobila Kristína pro Ondru, Olivera a Sophii. Ať vás vesmír baví!');
      if (api.X) api.X.burst(true);
    }
  });
  // ---------- start ----------
  const api = {
    cmp: { with: (j) => ((cmpWith = j), drawCmp(cmpFor)), view: () => cmpPV },
    toast,
    toggle,
    refresh: () => setBtn(),
    G: () => G,
    order,
    kid: K,
    setMode,
    act: (n) => {
      act[n]();
      setBtn();
      S.wake();
    },
    time: timeAct,
    refresh,
    pops: POPS /* moduly s vlastními okny (obloha.js) se sem zapisují, aby se okna zavírala navzájem a na Esc */,
    closePops: () => POPS.forEach((s) => toggle(s, false)),
    actions: act /* a sem přidávají akce pro položky nabídky ☰ */,
  };
  const tut = createTutorial(S, A, api);
  S.tut = tut; /* 3.0: odklad oken (src/ui/odklad.js) se během ukázky nezasouvá */
  api.tut = tut;
  document.body.classList.toggle('kid', G.kid);
  if (G.kid) $('#top h1').innerHTML = '🚀 Vesmírná výprava <small>200</small>';
  drawGame();
  setBtn();
  drawTime();
  if (!G.cur) nextMission();
  else drawMission();
  markSeen();
  volUI();
  $('#sndn').textContent = A.count;
  const sp = $('#splash'),
    spMode = () => {
      $('#sp-adult').classList.toggle('sel', !spWant);
      $('#sp-kid').classList.toggle('sel', spWant);
    };
  /* 1.6: úvod má vždy stejný (dospělý) vzhled; volba rozhraní se jen označí a použije se až při startu */
  let spWant = G.kid;
  spMode();
  $('#sp-adult').onclick = () => {
    A.unlock();
    spWant = false;
    spMode();
  };
  $('#sp-kid').onclick = () => {
    A.unlock();
    spWant = true;
    spMode();
  };
  $('#sp-fs').onclick = () => act.full();
  /* Přednačtení: tělesa z dolní lišty (tam uživatel i ukázka míří nejdřív), jejich mapy, shadery a první zvuky.
     Lišta má pevný seznam úloh, takže necouvá; co přibude později, běží „v klidu“ mimo lištu (viz core/preload.js). */
  /* Chytré načítání (verze 1.4): povinná vrstva jako dosud, k ní podle třídy zařízení a změřené rychlosti bonus –
     podrobné mapy těles, na která se chodí nejčastěji. Rozpočty a třídy: src/core/device.js.
     Čas: cíl 6 s; po 10 s se bonus už nezačíná (dožene se v klidu po startu); start po kliknutí čeká nejdéle 9 s.
     Lišta necouvá: bonus má svůj díl v součtu předem, a když se vynechá, započte se jako hotový. */
  const PL = createPreload(),
    sndIds = A.firstSounds(),
    DV = detectDevice(S.renderer, S.quality),
    /* 1.8m: pořadí podle toho, kam uživatel míří nejčastěji (Ondřej: Země, Měsíc, Mars; Slunce je procedurální – stačí shadery) */
    BONUS = ['earth', 'moon', 'mars', 'jupiter', 'saturn'].map((id) => idx.get(id)).slice(0, DV.bonus),
    plT0 = performance.now(),
    plLog = [],
    st = { ms: [], bonus: [], skip: [], why: '' },
    SOFT = 10000;
  api.device = DV;
  S.rozpocet = DV.rozpocet; /* MB map v grafice; nad ním engine pouští mapy těles, na která se nedíváš */
  S.hiTab = DV.trida !== 'usporna'; /* tablet a dotyková tabule s dostatkem paměti smí podrobné mapy */
  /* úroveň 2 (dlaždice 16k/8k zblízka): počet míst v atlasu podle třídy – úsporná nic, běžná 8 (32 MB), výkonná 16 (64 MB) */
  S.granMaly = DV.trida === 'usporna'; /* 3.2: zrna Slunce v polovičním rozlišení */
  if (S.l2) S.l2.slots = { usporna: 0, bezna: 12, bohata: 24 }[DV.trida] ?? 12;
  api.loadStat = st;
  const timed = (fn) => () => {
    const t = performance.now();
    return Promise.resolve(fn()).then(() => st.ms.push(performance.now() - t));
  };
  for (const i of dockIds)
    PL.add(
      B[i].cs,
      i === SUN || i === EARTH || i === idx.get('moon') ? 3 : 2,
      timed(() => S.warmTex(i)),
      0
    );
  PL.add('zvuky', 3, () => A.prefetch(sndIds), 0, 6000);
  PL.add('shadery', 12, () => S.warmGPU(), 1, 15000);
  /* bonus jde po jednom (rozbalení velké mapy je náročné); každá mapa se nejdřív zeptá, zda na ni zbývá čas a rozpočet */
  const bonusOk = () => {
    const el = performance.now() - plT0;
    /* měřítkem rychlosti je, za jak dlouho zařízení zvládlo povinnou vrstvu: běžné zařízení začíná další podrobnou mapu
       jen do 6. sekundy, výkonné do 10. */
    if (el > (DV.trida === 'bezna' ? 6000 : SOFT)) return 'došel čas';
    if (S.texMem() + 45 > DV.rozpocet) return 'rozpočet paměti';
    return '';
  };
  let chain = Promise.resolve();
  for (const i of BONUS)
    PL.add(
      'podrobná mapa: ' + B[i].cs,
      3,
      () =>
        (chain = chain.then(async () => {
          const why = bonusOk();
          if (why) {
            st.skip.push(i);
            st.why = why;
            return;
          }
          if (await S.warmHi(i)) st.bonus.push(i);
        })),
      2,
      9000
    );
  const names = (a) => a.map((i) => B[i].cs).join(', ');
  PL.onProgress((p, label, ok) => {
    const sec = (performance.now() - plT0) / 1000,
      mem = S.texMem();
    if (label) plLog.push(`${String(Math.round(sec * 1000)).padStart(5)} ms  ${String(p).padStart(3)} %  ${label}`);
    /* malá konzole pro každého: co teče do grafické paměti, jak rychle a co je v plánu */
    $('#sp-con').innerHTML =
      `mapy v grafické paměti asi <b>${nf(mem)} z ${DV.rozpocet} MB</b>${sec > 0.3 ? ` · ${nf(mem / sec, 1)} MB/s` : ''}${label && !ok ? ' · ' + label : ''}<br>` +
      `zařízení: <b>${DV.nazev}</b>${DV.rucne ? ' (ruční volba)' : ''} · ${DV.jadra || '?'} ${DV.jadra === 1 ? 'jádro' : DV.jadra > 1 && DV.jadra < 5 ? 'jádra' : 'jader'} · paměť ${DV.pametTxt}<br>` +
      (ok
        ? `hotovo za ${nf(sec, 1)} s · ` +
          (st.bonus.length ? `podrobně předem: ${names(st.bonus)}` : 'podrobné mapy se načtou až při přiblížení') +
          (st.skip.length ? ` · později v klidu: ${names(st.skip)} (${st.why})` : '')
        : BONUS.length
          ? `plán: 13 těles, zvuky, shadery a podrobně ${names(BONUS)}`
          : 'plán: 13 těles, zvuky a shadery; podrobné mapy až při přiblížení');
    if (ok || label)
      $('#sp-log').textContent =
        `grafika: ${DV.gpu || 'neznámá'} · textura do ${DV.tex} px\n` +
        plLog.slice(-8).join('\n') +
        (ok
          ? `\nhotovo za ${sec.toFixed(1)} s · průměr malé mapy ${st.ms.length ? Math.round(st.ms.reduce((x, y) => x + y, 0) / st.ms.length) : 0} ms`
          : '');
    const el = $('#sp-load');
    el.querySelector('i').style.width = p + '%';
    el.querySelector('b').textContent = ok ? '✓' : p + ' %';
    el.querySelector('em').textContent = ok ? 'připraveno' : 'připravuji vesmír';
    el.classList.toggle('ok', ok);
    /* co se nestihlo kvůli času, dožene se po startu ve chvíli klidu (ne za letu a ne při ukázce) */
    if (ok && st.skip.length && st.why === 'došel čas') {
      for (const i of st.skip.splice(0))
        PL.add(
          'později: ' + B[i].cs,
          0,
          async () => {
            for (let k = 0; k < 90; k++) {
              if (!sp.classList.contains('on') && !S.flying() && !document.body.classList.contains('tutoring')) break;
              await new Promise((r) => setTimeout(r, 1000));
            }
            if (S.texMem() + 45 <= DV.rozpocet && (await S.warmHi(i))) st.bonus.push(i);
          },
          0,
          120000
        );
    }
  });
  setTimeout(() => PL.run(), 60);
  api.preload = PL;
  /* 1.8m: webová verze si v klidu po startu stáhne dlaždice úrovně 2 pro Zemi, Měsíc a Mars (jen soubory do mezipaměti) */
  if (S.l2)
    setTimeout(() => {
      api.l2pre = S.l2.prefetch(
        ['earth', 'moon', 'mars'],
        () =>
          !sp.classList.contains('on') &&
          !S.flying() &&
          !document.body.classList.contains('tutoring') &&
          !document.hidden
      );
    }, 20000);
  /* Start počká na dokončení přípravy (nejdéle 9 s), aby ukázka neškobrtla o první překlad shaderu. */
  /* Úvod je čistý: jen Země, která se pomalu otáčí; rozhraní se rozsvítí až po startu. */
  document.body.classList.add('spl');
  document.body.classList.remove('kid');
  S.ticks.push((dt) => {
    if (sp.classList.contains('on') && !S.cam.fly) {
      S.rotate(-5 * dt, 0);
      S.wake();
    }
  });
  let going = false;
  const begin = (btn, fn) => {
    if (going) return;
    going = true;
    A.unlock();
    A.decodeAhead(sndIds);
    btn.classList.add('wait');
    PL.whenReady().then(() => {
      btn.classList.remove('wait');
      going = false;
      sp.classList.remove('on');
      document.body.classList.remove('spl');
      if (spWant !== G.kid) setMode(spWant);
      else document.body.classList.toggle('kid', G.kid);
      fn();
    });
  };
  $('#sp-tut').onclick = () => begin($('#sp-tut'), () => tut.start());
  /* 3.0: Výpravy vesmírem – výběr namluvené prohlídky hned z úvodní obrazovky */
  if ($('#sp-vy')) $('#sp-vy').onclick = () => begin($('#sp-vy'), () => api.vyprava && api.vyprava.otevri());
  $('#sp-go').onclick = () => begin($('#sp-go'), () => A.play('orbit_on'));
  /* 3.2: plakáty příběhů přímo na úvodní obrazovce počítače */
  setTimeout(() => api.vyprava && api.vyprava.rada($('#sp-pb'), (b, id) => begin(b, () => api.vyprava.spust(id))), 0);
  $('#help [data-a="tut"]').onclick = () => act.tut();
  A.kidMood = G.kid;
  S.kid = G.kid;
  $('#sunchip').onclick = () => {
    act.sunf();
    setBtn();
  };
  const startMusic = () => {
    if (G.music === undefined ? true : G.music) A.setMusic(true);
  };
  $('#cineoff').onclick = () => act.cine();
  $('#sp-tut').addEventListener('click', () => PL.whenReady().then(startMusic));
  if ($('#sp-vy')) $('#sp-vy').addEventListener('click', () => PL.whenReady().then(startMusic));
  $('#sp-go').addEventListener('click', () => PL.whenReady().then(startMusic));
  {
    const h = (location.hash || '').slice(1).replace(/-/g, '_');
    if (idx.has(h)) setTimeout(() => S.jump(idx.get(h)), 50);
  }
  return api;
}

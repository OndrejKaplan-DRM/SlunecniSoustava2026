// Předvolby pohledu z povrchu (verze 2.2): atmosféra a krajina každého typu tělesa.
// Atmosféra = parametry výpočtu rozptylu světla (Rayleigh + Mie, render/atmo.js a krajina.js) v jednotkách km⁻¹:
//   bR – Rayleighův rozptyl u povrchu (R, G, B), hR – výšková škála, bM / aM – rozptyl a pohlcování prachu či oparu, hM, g – asymetrie
//   rozptylu dopředu (po barvách), oz – pohlcování ozonem (Země), top – výška horní hranice (km), ab – pohlcování plynem (metan),
//   psi – tabulka vícenásobného rozptylu (Země).
// Hodnoty: Země podle Bruneton & Neyret 2008 (Rayleigh, Mie, ozon); Mars, Titan a obři odhad z hustoty atmosféry u povrchu
// (tlak, teplota, molekula) a optické tloušťky prachu či oparu – zdroje a výpočet v docs/KRAJINA.md. Jsou to ilustrace postavené
// na fyzice, ne měření jasu oblohy.
// Krajina: typ povrchu a jeho reliéf (m), krátery, kameny, mlha (dohlednost v km), co je za obzorem.

/* Země: čistý vzduch podle Brunetona & Neyreta 2008 (molekuly, prach, ozon), km⁻¹.
   3.2: tři barevné kanály jsou proložené spektrálním výpočtem (35 vlnových délek, vícenásobný rozptyl, sRGB, bílá = Slunce nad
   atmosférou; tools/krajina/obloha/spektrum.mjs): průměrná odchylka barev i jasu 2 % pro Slunce od 60° do −6°. Dřívější hodnoty
   (vlnové délky 680, 550 a 440 nm, jeden rozptyl) dávaly soumrak hnědofialový a nadhlavník růžový. Ozon pohlcuje hlavně oranžovou –
   dělá dvě třetiny modré barvy nadhlavníku při západu Slunce (Hulburt 1953, Lange a kol. 2023).
   gain: výpočet je pro velmi čistý vzduch, běžný vzduch s prachem dává oblohu proti osvětlené zemi asi 2× jasnější; refr: lom (Země = 1) */
const ZEME = {
  top: 100,
  bR: [7.03e-3, 14.2e-3, 32e-3],
  hR: 8,
  bM: [3.996e-3, 3.996e-3, 3.996e-3],
  aM: [0.444e-3, 0.444e-3, 0.444e-3],
  hM: 1.2,
  g: [0.8, 0.8, 0.8],
  oz: [2.49e-3, 1.737e-3, 0.013e-3],
  psi: 'earth',
  gain: 1.9,
  sat: 1,
  refr: 1,
  ms: 0,
};

export const ATM = {
  earth: ZEME,
  /* Mars: CO₂ 6,4 hPa při 210 K → hustota 0,86 % pozemské, průřez CO₂ 2,4× vzduchu; prach τ ≈ 0,5, pohlcuje modrou,
     rozptyluje silně dopředu (modrá ještě víc → modrý západ Slunce) */
  mars: {
    top: 80,
    bR: [0.12e-3, 0.28e-3, 0.68e-3],
    hR: 11.1,
    bM: [0.043, 0.0335, 0.0225],
    aM: [0.002, 0.0115, 0.0225],
    hM: 11,
    /* modrou rozptyluje prach víc dopředu než červenou (Ehlers a kol. 2014). 3.2: asymetrie podle barev snímku PIA19400: u Slunce je
       poměr modré k červené asi 1,9, deset stupňů od něj 1,25; dřívější [0,6 0,72 0,88] dávalo kolem Slunce duhové kruhy */
    g: [0.6, 0.66, 0.78],
    /* barva záře kolem nízkého Slunce a zeslabení expozice při pohledu proti němu [u obzoru, vysoko] (jinak modrá záře zbělí) */
    aur: [0.74, 0.87, 1],
    proti: [2.6, 2],
    gain: 1.4,
    refr: 0.02,
    /* prach s τ ≈ 0,5 a albedem 0,9 rozptyluje světlo mnohokrát: obloha je jasnější a rovnoměrnější, než dá jednonásobný rozptyl */
    ms: 1.6,
  },
  /* Titan: N₂ 1,5 baru při 94 K (4,5× hustota vzduchu), výšková škála 20 km; oranžový opar τ ≈ 4 (červená) až 10 (modrá) */
  titan: {
    top: 500,
    bR: [0.026, 0.061, 0.149],
    hR: 20,
    bM: [0.06, 0.05, 0.03],
    aM: [0.007, 0.03, 0.12],
    hM: 60,
    g: [0.6, 0.6, 0.6],
    refr: 4,
  },
  /* obři: pozorovatel nad oblačností u tlaku asi 1 bar. Plyn: H₂ (Rayleighův rozptyl u 1 baru svisle τ ≈ 0,1–0,3), k tomu opar
     a u Uranu a Neptunu metan, který pohlcuje červenou. 3.2: vr = podíl rozptýleného světla, který se dalšími rozptyly vrátí
     do paprsku (atmo.js) – bez něj byl obzor Uranu a Neptunu zelený, protože modrá se na dlouhé dráze jen ztrácela. Barvy
     laděné vzorníkem: Uran bledě modrozelený, Neptun blankytný, Jupiter modrý a u obzoru bílý, Saturn dole zlatavý, výš šedomodrý.
     Západ na Uranu podle simulace NASA (G. Villanueva 2020): sytě azurový, výš královsky modrý, s náznakem tyrkysové; Neptun
     v ní není, má stejný ráz (odhad).
     Zelená je u Jupiteru a Saturnu ubraná, aby přechod z modré do žluté nešel přes zelenou (jednonásobný rozptyl to dělá,
     skutečná obloha ne). */
  jupiter: {
    top: 300,
    bR: [2.9e-3, 5e-3, 12.5e-3],
    hR: 24,
    bM: [0.0032, 0.0025, 0.0021],
    aM: [0, 0.0006, 0.001],
    hM: 30,
    g: [0.7, 0.7, 0.7],
    vr: 0.72,
    refr: 0.7,
    gain: 1.3,
  },
  saturn: {
    top: 400,
    bR: [2.2e-3, 3.2e-3, 6e-3],
    hR: 48,
    bM: [0.0038, 0.0029, 0.0019],
    aM: [0, 0.0006, 0.0014],
    hM: 60,
    g: [0.7, 0.7, 0.7],
    vr: 0.75,
    refr: 0.6,
    gain: 1.3,
  },
  uranus: {
    top: 300,
    bR: [2.4e-3, 5.4e-3, 10.5e-3],
    hR: 28,
    bM: [0.004, 0.0043, 0.0046],
    aM: [0, 0, 0],
    hM: 30,
    g: [0.7, 0.7, 0.7],
    ab: [0.0026, 0.00095, 0.00025],
    vr: 0.86,
    dif: 1,
    refr: 0.7,
    gain: 1.3,
  },
  neptune: {
    top: 300,
    bR: [2.8e-3, 7e-3, 17e-3],
    hR: 20,
    bM: [0.0024, 0.0026, 0.0028],
    aM: [0, 0, 0],
    hM: 20,
    g: [0.7, 0.7, 0.7],
    ab: [0.0085, 0.0026, 0.0003],
    vr: 0.8,
    dif: 1,
    refr: 0.7,
    gain: 1.3,
  },
  /* Pluto: N₂ asi 1 Pa, vrstvy modrého oparu (New Horizons) – obloha černá, nad obzorem slabý modrý pás */
  pluto: {
    top: 250,
    bR: [0, 0, 0],
    hR: 20,
    bM: [0.00018, 0.00028, 0.0005],
    aM: [0, 0, 0],
    hM: 45,
    g: [0.65, 0.65, 0.65],
  },
  /* Triton: N₂ asi 1,4 Pa, opar slabší než na Plutu */
  triton: {
    top: 100,
    bR: [0, 0, 0],
    hR: 15,
    bM: [0.00006, 0.0001, 0.00016],
    aM: [0, 0, 0],
    hM: 20,
    g: [0.65, 0.65, 0.65],
  },
};
/* nad oblaky Venuše (asi 70 km, 0,03 baru CO₂) a nad oparem Titanu: řídký plyn a horní opar – množství je odhad.
   Horní opar Venuše tvoří hlavně kapky o poloměru 0,1–0,3 µm (Venus Express, Wilquet a kol. 2009): rozptylují modrou víc než
   červenou, obloha je proto tmavě modrá, ne šedá */
export const ATM_NAD = {
  venus: {
    top: 40,
    bR: [0.5e-3, 1.2e-3, 2.9e-3],
    hR: 5.5,
    bM: [0.0022, 0.0034, 0.0056],
    aM: [0.0002, 0.0002, 0.0002],
    hM: 5,
    g: [0.6, 0.62, 0.64],
    vr: 0.5,
    gain: 1,
  },
  titan: {
    top: 300,
    bR: [0.0002, 0.0005, 0.0012],
    hR: 40,
    bM: [0.0004, 0.0006, 0.001],
    aM: [0.0001, 0.0002, 0.0005],
    hM: 40,
    g: [0.65, 0.65, 0.65],
  },
};
/* zatažená obloha (Venuše pod mraky): světlo jen rozptýlené, barva podle snímků Veněry 13 a 14, podíl slunečního světla na povrchu */
export const OVERCAST = {
  /* Venuše: na povrch dopadne 2–3 % slunečního světla (Veněra 13, 14; Moroz 1983), barvu dělá CO₂ (pohltí modrou) */
  venus: { col: [1.0, 0.6, 0.27], podil: 0.03, vis: 8, glow: 0.25 },
  /* Titan: na povrch dopadne asi 10 % světla, které na Titan dopadá (Huygens DISR, Tomasko 2005); Slunce je jen světlejší skvrna */
  titan: { col: [1.0, 0.62, 0.3], podil: 0.1, vis: 5, glow: 0.6 },
};
/* obři bez pevného povrchu: pod pozorovatelem oblačné moře */
export const OBRI = new Set(['jupiter', 'saturn', 'uranus', 'neptune']);

/* krajina: typ, reliéf (m) – far: vzdálené kopce, mid: zvlnění, near: drobný; krátery (hustota 0–1), kameny (hustota, max. velikost m),
   tón (násobí barvu mapy), mlha (dohlednost km, 0 = bez vzduchu) */
/* ls: podíl stínování podle Lommela a Seeligera (prachový regolit bez vzduchu: Měsíc, Merkur, planetky = 1; led méně;
   Země, Venuše, Titan, oblaka = 0 → Lambertova plocha) */
const T = {
  /* Měsíc: na snímcích z Apolla jsou kameny hlavně drobné, balvany jen ojediněle (u čerstvých kráterů) */
  regolit: { typ: 'regolit', ls: 1, far: 900, mid: 14, near: 0.5, krat: 1, kam: 0.22, kamMax: 0.8, mlha: 0 },
  /* Merkur: alb = geometrické albedo (NASA NSSDCA Mercury Fact Sheet: 0,142, Měsíc 0,12); katalog má 0,06, tedy blízko Bondovu 0,068,
     a zem vycházela 4,5× tmavší než na Měsíci */
  merkur: { typ: 'regolit', ls: 1, alb: 0.142, far: 1100, mid: 50, near: 0.7, krat: 1, kam: 0.3, kamMax: 1.1, mlha: 0 },
  /* Mars: barevné mapy jsou kvůli vzhledu přesycené, na snímcích vozítek je půda hnědožlutá (sat; 3.0b: 0,62 → 0,8, Ondřej 17. 12.:
     obraz byl vyšisovaný – na snímcích Curiosity s vyváženou bílou je půda sytě hnědá) */
  mars: { typ: 'mars', ls: 0.35, far: 700, mid: 12, near: 0.3, krat: 0.35, kam: 0.8, kamMax: 0.55, mlha: 45, sat: 0.8 },
  zeme: { typ: 'zeme', far: 180, mid: 18, near: 0.15, krat: 0, kam: 0.03, kamMax: 0.6, mlha: 60, stromy: 1 },
  /* Venuše: na snímcích Venery 13 a 14 ploché desky skal skoro všude, mezi nimi jemná půda (3.0b: desek víc, kam 0,4 → 2) */
  venuse: { typ: 'venuse', far: 300, mid: 8, near: 0.25, krat: 0.05, kam: 2, kamMax: 0.6, mlha: 8 },
  /* Titan u Huygensu: rovina s oblázky z vodního ledu 1–15 cm (Tomasko a kol. 2005) */
  titan: { typ: 'titan', far: 150, mid: 6, near: 0.08, krat: 0, kam: 1.4, kamMax: 0.2, mlha: 6 },
  duny: { typ: 'duny', far: 150, mid: 6, near: 0.1, krat: 0, kam: 0.05, kamMax: 0.2, mlha: 6, duny: 1 },
  led: { typ: 'led', ls: 0.15, far: 500, mid: 20, near: 0.3, krat: 0.5, kam: 0.2, kamMax: 0.8, mlha: 0, hrebeny: 0 },
  europa: { typ: 'led', ls: 0.4, far: 250, mid: 30, near: 0.4, krat: 0.08, kam: 0.4, kamMax: 1.0, mlha: 0, hrebeny: 1 },
  /* Kallisto: nejhustěji zkráterovaný povrch ze všech, tmavá prašná kůra (Galileo) */
  kallisto: { typ: 'led', puda: 'regolit', ls: 0.9, far: 500, mid: 20, near: 0.5, krat: 1, kam: 0.45, kamMax: 1.1, mlha: 0 },
  io: { typ: 'sira', ls: 0.5, far: 900, mid: 32, near: 0.45, krat: 0.02, kam: 0.3, kamMax: 0.8, mlha: 0, oblak: 1 },
  /* Pluto: dusíkové pláně (Sputnik Planitia) a hory z vodního ledu vysoké až 3–5 km (New Horizons) */
  pluto: { typ: 'led', ls: 0, far: 2200, mid: 25, near: 0.3, krat: 0.15, kam: 0.2, kamMax: 0.9, mlha: 0 },
  maly: { typ: 'regolit', ls: 1, far: 0, mid: 0, near: 0.5, krat: 1, kam: 1.6, kamMax: 3, mlha: 0, maly: 1 },
  kometa: { typ: 'kometa', ls: 1, far: 0, mid: 0, near: 1, krat: 0.3, kam: 1.2, kamMax: 4, mlha: 0, maly: 1 },
  mraky: { typ: 'mraky', mlha: 120 },
};
export const KR = T;
const BY = {
  earth: T.zeme,
  moon: T.regolit,
  mercury: T.merkur,
  mars: T.mars,
  venus: T.venuse,
  titan: T.titan,
  europa: T.europa,
  io: T.io,
  pluto: T.pluto,
  triton: T.led,
  charon: T.led,
  ganymede: T.led,
  callisto: T.kallisto,
  enceladus: T.europa,
  jupiter: T.mraky,
  saturn: T.mraky,
  uranus: T.mraky,
  neptune: T.mraky,
};
/* typ krajiny podle tělesa: pojmenované, jinak podle druhu a velikosti */
export function krajinaOf(b) {
  if (BY[b.id]) return BY[b.id];
  if (b.type === 'comet') return T.kometa;
  if (b.R < 300) return T.maly;
  if ((b.type === 'tno' || b.type === 'dwarf' || b.type === 'moon') && (b.albedo || 0.2) > 0.3) return T.led;
  return T.regolit;
}
/* Titan: v rovníkovém pásu (±30°) písečné duny (Belet, Shangri-La), jinde oblázková pláň jako u Huygensu */
export function krajinaMista(b, lat, mapLum) {
  const k = krajinaOf(b);
  /* duny jsou na mapách Cassini tmavé (Shangri-La, Belet); světlé oblasti jsou pláně jako u Huygensu */
  if (b.id === 'titan' && Math.abs(lat) < 30 && mapLum !== undefined && mapLum < 0.35) return T.duny;
  return k;
}

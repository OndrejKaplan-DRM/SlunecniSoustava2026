// Zajímavosti po přistání (verze 2.3). Po dosednutí se ukáže několik vět o tom, co je na tomto místě jiné než na Zemi.
// Přednost mají věci, které „prodají“ mimozemské přistání (zatažená obloha, modrý západ Slunce na Marsu, Slunce jako hvězda,
// planeta nad hlavou, měsíce na obloze, polární záře, odraz do vesmíru na malém tělese); teplota, tlak, složení vzduchu, tíže
// a úniková rychlost jsou v jednom řádku pod nimi „do zásoby“.
// Prameny: tíže a úniková rychlost z katalogu aplikace (NASA NSSDCA, JPL SSD), tlak, teplota a plyny z data/slozeni.js
// (NASA NSSDCA Fact Sheets), větry obřích planet a Marsu z NSSDCA Fact Sheets (staženo 25. 11. 2026), věže v oblacích Jupiteru
// PIA21647 (Juno), polární záře Země kolem geomagnetického pólu WMM2025. Úhlové velikosti a výšky nad obzorem počítá aplikace
// z poloh těles v okamžiku přistání. Z paměti (neověřeno ve zdrojích repa): výdrž sond Veněra na povrchu (Veněra 13 asi 127 min),
// jezera metanu a etanu na Titanu (Cassini), Jupiterova polární záře jako nejsilnější ve Sluneční soustavě.

import { nadOblaky } from './cesky.js';

/* čísla bez nul na konci (3 m, ne 3,0 m); pro děti zaokrouhlená na dvě platné číslice */
const cz = (v, d = 0) => v.toLocaleString('cs-CZ', { maximumFractionDigits: d });
const sig = (v) => cz(v, v >= 100 ? 0 : v >= 1 ? 1 : 2);
export const asi = (v) => (v < 10 ? cz(v, 1) : v < 100 ? cz(v) : cz(+v.toPrecision(2)));
export const delka = (m) => (m >= 1000 ? `${cz(m / 1000, 1)} km` : m >= 1 ? `${asi(m)} m` : `${cz(m * 100)} cm`);
/* vzdálenost obzoru na hladké kouli pro oči 1,7 m nad zemí */
const obzor = (Rkm) => Math.sqrt(2 * Rkm * 1000 * 1.7);
/* úhel jako text: stupně, nebo úhlové minuty a vteřiny */
const ang = (deg) => (deg >= 1 ? `${sig(deg)}°` : deg >= 1 / 60 ? `${cz(deg * 60, deg * 60 >= 10 ? 0 : 1)}′` : `${cz(deg * 3600, 0)}″`);

/* větry (NSSDCA Fact Sheets): rychlost v m/s a kde */
export const VITR = {
  jupiter: { max: 150, kde: 'do 30° od rovníku až 150 m/s (540 km/h), dál od rovníku do 40 m/s' },
  saturn: { max: 400, kde: 'do 30° od rovníku až 400 m/s (1 440 km/h), dál od rovníku do 150 m/s' },
  uranus: { max: 250, kde: 'až 250 m/s (900 km/h)' },
  neptune: { max: 580, kde: 'až 580 m/s (2 088 km/h), nejrychlejší ve Sluneční soustavě' },
  mars: { max: 30, kde: 'běžně 2–10 m/s, při prachové bouři 17–30 m/s (měření landerů Viking)' },
  venus: { max: 1, kde: 'u povrchu jen 0,3–1 m/s, ale vzduch je 65× hustší než u nás' },
  earth: { max: 100, kde: 'do 100 m/s' },
};

/* 2.4: Slunce odsud – vždy zvláštní řádek (Ondřej: „kolikrát průměr, kolikrát plocha, kolikrát víc W/m²“, pro všechna tělesa).
   Jas povrchu Slunce je všude stejný, takže světla a tepla je přesně tolikrát víc, kolikrát větší plochu kotouč na obloze má
   (osvětlení ~ prostorový úhel kotouče). Sluneční konstanta 1 361 W/m² a úhlový průměr 1 919″ = 0,533° ve vzdálenosti 1 AU:
   NASA NSSDCA Earth a Sun Fact Sheet; W/m² planet z NSSDCA souhlasí s 1 361 / d² (Merkur 9 082,7, Pluto 0,873). Podíl světla,
   který projde oblaky Venuše (asi 2–3 %) a oparem Titanu (asi 10 %): data/krajiny.js (Veněra 13, 14; Huygens DISR). */
export const SOL = 1361;
const angS = (d) => (d >= 1 ? `${sig(d)}°` : d >= 0.1 ? `${cz(d, 2)}°` : ang(d));
export function slunce(c) {
  if (!c.sunDeg) return '';
  const r = c.sunDeg / 0.533,
    W = SOL * c.sunE,
    Wt = W >= 100 ? cz(W, 0) : W >= 10 ? cz(W, 1) : cz(W, 2),
    rng =
      c.sunRange && c.sunRange[1] / c.sunRange[0] > 1.08
        ? ` (během oběhu ${c.sunRange.map((v) => (v >= 100 ? cz(v, 0) : v >= 10 ? cz(v, 1) : cz(v, 2))).join('–')} W/m²)`
        : '',
    pod = c.opaque && c.podil ? ` Na povrch pod oblaky z toho projde jen asi ${cz(c.podil * 100)} %.` : '';
  if (c.id === 'earth')
    return c.kid
      ? `☀ Slunce a Měsíc vypadají na obloze stejně velké. Proto umí Měsíc Slunce přesně zakrýt.`
      : `☀ Slunce tu na obloze měří ${angS(c.sunDeg)}, skoro přesně jako Měsíc, a proto vídáme úplná zatmění. Nad ovzduší teď dopadá ${Wt} W/m². Ve střední vzdálenosti Země je to 1 361 W/m² a říká se tomu sluneční konstanta.`;
  if (c.kid) {
    if (c.opaque) return `☀ Slunce svítí až nad mraky. Tady dole je jako ${c.id === 'titan' ? 'po západu Slunce' : 'za zamračeného dne'}.`;
    if (r > 1.05) return `☀ Slunce je odsud ${asi(r)}× větší než doma a hřeje ${asi(r * r)}× víc!`;
    if (r < 0.06) return `☀ Slunce je odsud už jen oslnivá hvězda. Hřeje asi ${asi(1 / (r * r))}× míň než doma.`;
    if (r < 0.95) return `☀ Slunce je odsud ${asi(1 / r)}× menší než doma a hřeje ${asi(1 / (r * r))}× míň.`;
    return `☀ Slunce je odsud stejně velké jako doma.`;
  }
  const big = r > 1.05,
    small = r < 0.95,
    k = big ? r : 1 / r,
    a = k * k;
  return (
    `☀ Slunce odsud měří ${angS(c.sunDeg)}` +
    (big || small
      ? ` – průměr ${sig(k)}× ${big ? 'větší' : 'menší'} než ze Země, plocha ${a >= 100 ? cz(a, 0) : sig(a)}× ${big ? 'větší' : 'menší'}. Přesně tolikrát ${big ? 'víc' : 'míň'} sem dopadá světla a tepla: ${Wt} W/m²${rng}, na Zemi 1 361.`
      : `, stejně jako ze Země. Dopadá sem ${Wt} W/m²${rng}.`) +
    (c.sunDeg < 0.2 && !c.opaque ? ` V širokém záběru je to jen tečka, ${c.dotyk ? 'dvěma prsty' : 'kolečkem'} ji přiblížíš.` : '') +
    pod
  );
}

/* skok jako na Zemi (50 cm, odraz 3,13 m/s): výška a doba letu z pohybu po přímce v ubývající tíži (ne jen v²/2g – na malém
   tělese skok trvá desítky minut a tíže cestou slábne). null = odrazem se odtud odletí do vesmíru. */
const ODRAZ = Math.sqrt(2 * 9.80665 * 0.5);
export function skok(g, Rm) {
  const GM = g * Rm * Rm,
    e = GM / Rm - (ODRAZ * ODRAZ) / 2;
  if (e <= 0) return null;
  const a = GM / (2 * e),
    E = Math.acos(1 - Rm / a);
  return { h: 2 * a - Rm, t: 2 * Math.sqrt((a * a * a) / GM) * (Math.PI - (E - Math.sin(E))) };
}
export const doba = (t) => (t < 90 ? `${cz(t, t < 10 ? 1 : 0)} s` : t < 5400 ? `${cz(t / 60)} min` : `${cz(t / 3600, 1)} h`);

/* k čemu přirovnat vítr obrů: závodní auto asi 370 km/h, dopravní letadlo asi 900 km/h */
const VITR_DETI = {
  jupiter: 'rychleji než závodní auto',
  saturn: 'rychleji než dopravní letadlo',
  uranus: 'stejně rychle jako dopravní letadlo',
  neptune: 'dvakrát rychleji než dopravní letadlo',
};
/* teplota a vzduch pro děti; každé číslo musí být i v data/slozeni.js (hlídá t_fakta) */
export const DETI = {
  mercury: { t: 've dne 430 °C, v noci −180 °C', v: 'skoro žádný' },
  venus: { t: '464 °C', v: 'hustý a žhavý, nedá se dýchat' },
  earth: { t: 'průměrně 15 °C', v: 'dýchá se tu skvěle' },
  moon: { t: 've dne +120 °C, v noci −180 °C', v: 'skoro žádný' },
  mars: { t: 'průměrně −60 °C', v: 'řídký, nedá se dýchat' },
  jupiter: { t: '−108 °C', v: 'vodík a helium, nedá se dýchat' },
  saturn: { t: '−139 °C', v: 'vodík a helium, nedá se dýchat' },
  uranus: { t: '−197 °C', v: 'vodík a helium, nedá se dýchat' },
  neptune: { t: '−201 °C', v: 'vodík a helium, nedá se dýchat' },
  pluto: { t: 'mráz přes −233 °C', v: 'skoro žádný' },
  io: { t: 'mráz −160 °C, láva přes 1 300 °C', v: 'skoro žádný a páchne sírou' },
  titan: { t: '−179 °C', v: 'hustý, ale bez kyslíku' },
  triton: { t: '−235 °C', v: 'skoro žádný' },
};

/* ovzduší slovy: značky (Na, He) četly se jako česká slova („Na nejvíc“) */
const CHEM = { 'CO₂': 'oxid uhličitý' };
const plyn = (t) => t.split(', ').map((x) => CHEM[x] || x.replace(/ [A-Z]\S*$/, '')).join(', ');
const strih = (t) => t.replace(/(;|, | \(| u povrchu).*$/, '').replace(',0 %', ' %');
const smes = (g) => {
  const s = g.filter((p) => /%/.test(p[1])).slice(0, 2);
  return s.length && /%/.test(g[0][1]) ? s.map((p) => `${plyn(p[0])} ${strih(p[1])}`).join(', ') : `hlavně ${plyn(g[0][0])}`;
};
function ovzdusi(c) {
  const a = c.atm || { zadna: true },
    g = a.plyny || [];
  if (a.zadna) return ['Ovzduší', 'žádné'];
  if (!g.length) return ['Ovzduší', 'nejspíš žádné'];
  if (/^koma/.test(a.druh)) return c.sunE < 1 / 9 ? ['Ovzduší', 'teď žádné, koma vzniká až blízko Slunce'] : ['Koma', smes(g)];
  if (/^gejzíry/.test(a.druh)) return ['Gejzíry', smes(g.slice(0, 1))];
  if (/^exosféra/.test(a.druh)) return ['Ovzduší', `jen stopy (${g.slice(0, 2).map((p) => plyn(p[0])).join(', ')})`];
  if (/^občasná/.test(a.druh)) return ['Ovzduší', a.druh];
  return ['Ovzduší', smes(g)];
}

/**
 * c = { id, cs, kid, kde („na Marsu“), R (km), g (m/s²), vesc (m/s), atm ({ druh, tlak, teplota, plyny, zadna }), vzduch (nebe
 *   svítí), sunDeg (úhlový průměr Slunce °), sunE (osvětlení vůči Zemi), sunEl (výška Slunce °), opaque (zatažená obloha),
 *   parent ({ cs, deg, el, sync }), earth ({ el, deg } – z Měsíce), moons ([{ cs, deg, el }] nad obzorem),
 *   geomag (geomagnetická šířka °, jen Země), lat, relH (m nad okolím), prst (oblouk prstenců Saturnu, krajina.prstence()) }
 * Vrací { nadpis, top: [tři věty s nejvyšší předností], sun, udaje: [[popisek, hodnota], …] }.
 */
export function zajimavosti(c) {
  const k = c.kid,
    L = [];
  const add = (p, deti, dospeli) => L.push({ p, t: k ? deti : dospeli });
  const gz = c.g / 9.80665,
    deck = nadOblaky(c.id);
  /* --- co nejvíc „prodá“ místo --- */
  if (deck) {
    add(
      98,
      `☁ Tady není žádná zem! Pod tebou jsou mraky a pod nimi plyn, čím dál hustší a teplejší.`,
      `☁ Pevný povrch tu není, vznášíš se 1,5 km nad vrcholky oblaků. Plyn pod nimi houstne a otepluje se, až přejde ${
        c.id === 'jupiter' || c.id === 'saturn' ? 'v tekutý kovový vodík' : 'v horký hustý „oceán“ vody, čpavku a metanu (model nitra)'
      }.`
    );
    add(90, `💨 Mraky tu letí ${VITR_DETI[c.id]}: až ${cz(VITR[c.id].max * 3.6)} km/h!`, `💨 Větry: ${VITR[c.id].kde}.`);
  }
  if (c.id === 'jupiter')
    add(
      80,
      `⛈ Občas z mraků vyroste bouřkový mrak vysoký jako pět Mount Everestů nad sebou.`,
      `⛈ Bílé věže nad oblaky jsou bouřkové mraky. Sonda Juno je vyfotila asi 50 km široké a 50 km vysoké, i se stínem na oblacích pod nimi.`
    );
  if (c.prst) {
    const p = c.prst,
      noc = c.sunEl < -6;
    if (!p.pas)
      add(
        91,
        `🪐 Prstence odsud nevidíš, schovaly se za obzor. Zkus to blíž k rovníku!`,
        `🪐 Prstence odsud nejsou vidět. Leží v rovině rovníku a z takhle vysoké šířky jsou celé pod obzorem.`
      );
    else if (p.pas.do - p.pas.od < 4 || p.pas.do > 90)
      add(
        97,
        `🪐 Prstence máš přímo nad hlavou, ale z boku. Vidíš z nich jen úzký proužek.`,
        `🪐 Jsi skoro v rovině prstenců, a tak je vidíš z boku: jen úzký proužek nad hlavou.`
      );
    else if (p.lic)
      add(
        97,
        `🪐 Podívej nahoru: přes celé nebe se klene oblouk prstenců!${noc ? ' V noci svítí místo Měsíce.' : ''}`,
        `🪐 Přes oblohu se klene oblouk prstenců, sahá od ${cz(p.pas.od)}° do ${cz(p.pas.do)}° nad obzor. ${
          noc && p.uplnku > 3
            ? `Mraky pod tebou teď osvětluje asi ${asi(p.uplnku)}× víc než u nás Měsíc v úplňku.`
            : 'Vidíš jeho osvětlenou stranu, v noci tu svítí místo Měsíce.'
        }`
      );
    else
      add(
        97,
        `🪐 Nad tebou jsou prstence, ale ze stinné strany. Slunce svítí na tu druhou, proto jsou tak tmavé.`,
        `🪐 Prstence jsou nad obzorem, ale vidíš jejich neosvětlenou stranu: Slunce na ně teď svítí ${p.B < 0 ? 'z jihu' : 'ze severu'}. Světlo jimi jen prosvítá, nejvíc v řídkých místech.`
      );
    if (p.slunce < 0.85 && c.sunEl > 0)
      add(
        96,
        `🪐 Slunce teď svítí skrz prstence! Proto je tu šero i ve dne.`,
        `🪐 Slunce teď svítí skrz prstence. Propustí jen ${cz(Math.max(3, p.slunce * 100))} % světla, takže je tu šero i ve dne.`
      );
  }
  if (c.opaque)
    add(
      96,
      `🌫 Nebe je tu pořád zatažené. Slunce ani hvězdy odsud nikdy neuvidíš.`,
      `🌫 Obloha je zatažená a neprůhledná. Slunce ani hvězdy odsud nejsou nikdy vidět, jen rozptýlené světlo.`
    );
  if (c.id === 'mars') {
    if (c.sunEl > -4 && c.sunEl < 12)
      add(
        93,
        `🌅 Slunce tu zapadá do modra! Dělá to jemný prach ve vzduchu.`,
        `🌅 Slunce u obzoru je obklopené modrou září: jemný prach rozptyluje modré světlo dopředu (snímky Curiosity, PIA19400).`
      );
    else
      add(
        78,
        `🟠 Obloha je ve dne žlutohnědá jako karamel, barví ji prach. Při západu Slunce zmodrá.`,
        `🟠 Obloha je ve dne žlutohnědá, protože ji barví prach. Kolem zapadajícího Slunce naopak zmodrá.`
      );
    if (c.relH > 15000)
      add(
        95,
        `🏔 Stojíš na nejvyšší sopce Sluneční soustavy, ${cz(c.relH / 1000)} km nad krajinou! Je tak široká a mírná, že to skoro nepoznáš.`,
        `🏔 Olympus Mons: jsi asi ${cz(c.relH / 1000)} km nad okolní planinou, a přece to tu vypadá skoro jako rovina. Svahy klesají jen o pár stupňů a úpatí sopky je až za obzorem.`
      );
  }
  if (c.id === 'titan') {
    add(
      85,
      `🌊 V jezerech tu není voda, ale tekutý metan. A místo vody tu metan i prší.`,
      `🌊 Metan tu dělá to, co na Zemi voda: mraky, déšť, řeky i jezera.`
    );
    add(
      84,
      `🎈 Vzduch je tak hustý a ty tak lehký, že s křídly na rukou bys tu létal jako pták!`,
      `🎈 Vzduch je hustší než na Zemi a tíže sedmkrát menší. Člověk s křídly by tu mohl létat vlastní silou.`
    );
  }
  if (c.id === 'io')
    add(
      89,
      `🌋 Jsi na nejsopečnějším místě Sluneční soustavy: Io má asi 400 činných sopek!`,
      `🌋 Asi 400 činných sopek, víc než na kterémkoli jiném známém tělese. Teplo jim dodává Jupiter, který Io při každém oběhu hněte.`
    );
  if (c.id === 'europa')
    add(
      88,
      `🌊 Hluboko pod ledem, na kterém stojíš, je oceán. Je v něm víc vody než ve všech mořích Země!`,
      `🌊 Pod nohama máš led silný asi 15 až 25 km a pod ním slaný oceán, asi dvakrát víc vody než ve všech oceánech Země.`
    );
  if (c.id === 'enceladus' && c.lat < -60)
    add(
      95,
      `💧 Tady z prasklin v ledu stříká voda rovnou do vesmíru!`,
      `💧 Jsi u trhlin, ze kterých tryská do vesmíru voda z oceánu pod ledem, asi 200 kg za sekundu.`
    );
  if (c.parent) {
    const q = c.parent,
      x = q.deg / 0.52;
    if (q.el > 0 && q.deg > 0.6)
      add(
        q.deg > 5 ? 94 : 86,
        `🪐 Na obloze visí ${q.cs}, ${asi(x)}× větší než Měsíc u nás!${q.sync ? ' A pořád stojí na stejném místě.' : ''}`,
        `🪐 ${q.cs} má na obloze ${ang(q.deg)}, to je ${asi(x)}× víc než Měsíc ze Země.${q.sync ? ' Měsíc k planetě míří stále stejnou stranou, a planeta proto stojí na obloze pořád na jednom místě.' : ''}`
      );
    else if (q.sync && q.el < -1)
      add(
        82,
        `🙈 ${q.cs} odsud nikdy neuvidíš. Jsi na odvrácené straně měsíce.`,
        `🙈 ${q.cs} odsud nikdy neuvidíš: jsi na odvrácené straně měsíce, který k planetě míří stále stejnou stranou.`
      );
  }
  if (c.earth) {
    if (c.earth.el > 0)
      add(
        92,
        `🌍 Na obloze visí Země, ${asi(c.earth.deg / 0.52)}× větší než Měsíc u nás! Pořád stojí na stejném místě, jen se točí.`,
        `🌍 Země tu stojí na obloze skoro stále na jednom místě a měří ${ang(c.earth.deg)}, ${asi(c.earth.deg / 0.52)}× víc než Měsíc od nás. Jen se otáčí a mění fáze.`
      );
    else
      add(
        90,
        `🙈 Zemi odsud nikdy neuvidíš. Jsi na odvrácené straně Měsíce.`,
        `🙈 Zemi odsud nikdy neuvidíš: jsi na odvrácené straně Měsíce a Země tu stojí stále pod obzorem.`
      );
  }
  const n = c.moons ? c.moons.length : 0;
  if (n === 1 && c.moons[0].cs === 'Měsíc')
    add(70, `🌙 Podívej, nad obzorem je zrovna Měsíc!`, `🌙 Měsíc je teď nad obzorem a měří ${angS(c.moons[0].deg)}.`);
  else if (n) {
    const kolik = n === 1 ? 'je teď měsíc' : n < 5 ? `jsou teď ${n} měsíce` : `je teď ${n} měsíců`,
      jmena = (f) =>
        c.moons
          .slice(0, 4)
          .map(f)
          .join(', ') + (n > 4 ? ' a další' : '');
    add(
      70 + Math.min(12, n * 3),
      `🌙 Nad obzorem ${kolik}: ${jmena((m) => m.cs)}.`,
      `🌙 Nad obzorem ${kolik}: ${jmena((m) => `${m.cs} (${ang(m.deg)})`)}.`
    );
  }
  if (c.geomag !== undefined && Math.abs(c.geomag) > 58 && Math.abs(c.geomag) < 80)
    add(
      88,
      `💚 Jsi v kraji polárních září! Za jasných nocí tu po nebi tančí zelené a červené závoje.`,
      `💚 Jsi v pásu polárních září (geomagnetická šířka ${cz(Math.abs(c.geomag))}°). Za jasných nocí tu svítí zelené a červené závoje.`
    );
  if ((c.id === 'jupiter' || c.id === 'saturn') && Math.abs(c.lat) > 60)
    add(
      86,
      `💜 Nad pólem svítí obrovská polární záře. Lidské oko ji ale skoro nevidí, svítí hlavně ultrafialově.`,
      `💜 Nad pólem je ovál polární záře${c.id === 'jupiter' ? ', nejsilnější ve Sluneční soustavě' : ''}. Svítí hlavně v ultrafialovém a infračerveném světle.`
    );
  if (c.id === 'venus')
    add(
      91,
      `🔥 Je tu 464 °C, tady by se roztavilo i olovo! Sonda Veněra vydržela jen asi dvě hodiny.`,
      `🔥 Ve dne i v noci 464 °C a tlak 92 barů, jako 900 m pod hladinou moře. Sondy Veněra tu vydržely nejdéle asi dvě hodiny.`
    );
  if (c.id === 'pluto' || c.id === 'triton')
    add(
      68,
      `🌌 Obloha je i ve dne skoro černá. Jen dole u obzoru svítí tenký ${c.id === 'pluto' ? 'modrý ' : ''}závoj.`,
      `🌌 Obloha je i v poledne skoro černá, na modrou je vzduch moc řídký. Jen u obzoru svítí tenký ${c.id === 'pluto' ? 'modrý ' : ''}opar.`
    );
  else if (!c.vzduch)
    add(
      c.id === 'moon' || c.id === 'mercury' ? 72 : 60,
      `🌌 Obloha je černá i ve dne. Není tu vzduch, který by světlo rozptýlil.`,
      `🌌 Obloha je černá i v poledne: bez vzduchu se světlo nerozptyluje a stíny jsou ostré a černé.`
    );
  if (c.id === 'earth') {
    /* soumrak: stín Země a Venušin pás proti Slunci; modrá hodina z ozonu (Hulburt 1953; Lange a kol. 2023, ACP 23, 14829) */
    if (c.sunEl < 0.5 && c.sunEl > -5)
      add(
        96,
        `🌅 Otoč se ke Slunci zády. Vidíš nízko tmavě modrý pruh? To je stín celé Země!`,
        `🌅 Otoč se ke Slunci zády: šedomodrý pruh nízko nad obzorem je stín Země, který padá do vzduchu. Růžový pás nad ním se jmenuje Venušin pás.`
      );
    if (c.sunEl < -1 && c.sunEl > -9)
      add(
        93,
        `🎨 Je modrá hodina. Barvu obloze teď dělá hlavně ozon, ten plyn, který nás chrání před spálením od Slunce.`,
        `🎨 Je modrá hodina. Nadhlavník teď barví hlavně ozon: šikmé světlo jím letí dlouho a ozon z něj ubere oranžovou.`
      );
    /* obvodová rychlost podle zeměpisné šířky (elipsoid WGS84, hvězdný den 86 164 s); dráhová rychlost 29,78 km/s (NSSDCA) */
    const f = (c.lat * Math.PI) / 180,
      v = ((2 * Math.PI * 6378.137 * Math.cos(f)) / Math.sqrt(1 - 0.00669438 * Math.sin(f) ** 2) / 86164) * 3600,
      vt = cz(+v.toPrecision(3));
    if (v > 100)
      add(
        62,
        `🔄 I když stojíš, letíš! Země tě tu veze rychlostí ${vt} km/h${v > 950 ? ', rychleji než dopravní letadlo' : ''}.`,
        `🔄 I když stojíš, letíš: Země tě tu unáší k východu rychlostí ${vt} km/h a kolem Slunce s tebou letí asi 107 000 km/h.`
      );
  }
  /* tíže a obzor: co by člověk poznal hned po prvním kroku */
  if (!deck && c.R && gz < 0.5) {
    const s = skok(c.g, c.R * 1000);
    if (!s || s.h > 20 * c.R * 1000)
      add(
        97,
        `🚀 Stačí pořádně vyskočit a odletíš do vesmíru. Zpátky už nespadneš!`,
        `🚀 Úniková rychlost je jen ${sig(c.vesc)} m/s. Stačí pořádně vyskočit a odletíš do vesmíru nadobro.`
      );
    else
      add(
        s.h > 200 ? 97 : 66,
        s.h > 200
          ? `🦘 Tady skoro nic neváží! Vyskočíš ${delka(s.h)} vysoko a dolů se vrátíš až za ${doba(s.t)}.`
          : `🦘 Jsi tu ${asi(1 / gz)}× lehčí než doma. Vyskočíš ${delka(s.h)} vysoko!`,
        `🦘 Skok, který na Zemi měří 50 cm a trvá 0,6 s, tu dosáhne ${delka(s.h)} a trvá ${doba(s.t)}.`
      );
    if (c.R < 2600 && !c.opaque)
      add(
        c.R < 50 ? 71 : 64,
        `📏 Tenhle svět je maličký: obzor máš jen ${delka(obzor(c.R))} daleko. Doma ho máš skoro 5 km daleko.`,
        `📏 Obzor je na rovině jen ${delka(obzor(c.R))} daleko, na Zemi 4,7 km. Čím menší svět, tím rychleji se povrch zakřivuje.`
      );
  }
  if (gz > 1.5)
    add(74, `🏋 Všechno je tu ${asi(gz)}× těžší než doma. I ty!`, `🏋 Do nohou by tě tlačila ${sig(gz)}× větší síla než na Zemi.`);
  L.sort((a, b) => b.p - a.p);
  /* --- čísla „do zásoby“ --- */
  const u = [];
  if (k) {
    const d = DETI[c.id] || {},
      vaha = 20 * gz;
    if (d.t) u.push(['Teplota', d.t]);
    u.push(['Vzduch', d.v || (!c.atm || c.atm.zadna ? 'není tu žádný' : /^koma/.test(c.atm.druh) ? 'jen trocha páry z ledu' : 'skoro žádný')]);
    if (c.g && c.id !== 'earth')
      u.push(['Váha', `místo 20 kg ukáže ${vaha >= 1 ? `${asi(vaha)} kg` : vaha >= 0.001 ? `${asi(vaha * 1000)} g` : 'míň než gram'}`]);
  } else {
    if (c.atm && c.atm.teplota) u.push(['Teplota', c.atm.teplota.replace(/\s*\(.*$/, '').replace(';', ',')]);
    if (c.atm && c.atm.tlak && !deck && !/^exosféra/.test(c.atm.druh)) u.push(['Tlak', strih(c.atm.tlak)]);
    u.push(ovzdusi(c));
    if (c.g) u.push(['Tíže', gz >= 0.01 ? `${sig(gz)} g (${sig(c.g)} m/s²)` : `${cz(+(1 / gz).toPrecision(2))}× menší než na Zemi`]);
    if (c.vesc) u.push(['Úniková rychlost', c.vesc >= 1000 ? `${sig(c.vesc / 1000)} km/s` : `${sig(c.vesc)} m/s`]);
  }
  return {
    nadpis: k
      ? c.id === 'earth'
        ? 'Jsi doma, na Zemi!'
        : `${deck ? 'Vznášíš se' : 'Jsi'} ${c.kde}!`
      : c.id === 'earth'
        ? 'Země: podle ní měříme ostatní světy'
        : `${c.cs}: co je tu jinak než na Zemi`,
    top: L.slice(0, 3).map((x) => x.t),
    sun: slunce(c),
    udaje: u,
  };
}

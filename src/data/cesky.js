// České tvary pro texty skládané programem (verze 3.2): počty se správným slovem („1 den, 3 dny, 5 dní, 1,5 dne“) a kde
// člověk stojí: „na Marsu“, „na měsíci Io“, „nad oblaky Jupiteru“, „na Halleyově kometě“. Dřív stálo
// v rozhraní „na tělese Mars“. Vlastní tvary mají jen jména, která se běžně skloňují; ostatní tělesa nesou jméno v 1. pádě
// za druhem („na planetce Ryugu“), takže není třeba skloňovat cizí jména.

/** Počet se správným tvarem slova; tvary = [1, 2–4, 5 a víc, desetinné číslo]. Od 10 výš na tři platné číslice. */
export function pocet(v, tvary) {
  const n = v < 10 ? Math.round(v * 10) / 10 : Math.round(+v.toPrecision(3));
  return `${n.toLocaleString('cs-CZ')}\u00a0${tvar(n, tvary)}`;
}
export const tvar = (n, t) => (!Number.isInteger(n) ? t[3] : n === 1 ? t[0] : n > 1 && n < 5 ? t[1] : t[2]);
/* čtvrtý pád (trvá, uplyne, za …) */
export const HOD = ['hodinu', 'hodiny', 'hodin', 'hodiny'],
  DEN = ['den', 'dny', 'dní', 'dne'],
  ROK = ['rok', 'roky', 'let', 'roku'],
  MIN = ['minutu', 'minuty', 'minut', 'minuty'],
  SEK = ['sekundu', 'sekundy', 'sekund', 'sekundy'];

const TVAR = {
  mercury: 'na Merkuru',
  venus: 'na Venuši',
  earth: 'na Zemi',
  moon: 'na Měsíci',
  mars: 'na Marsu',
  jupiter: 'nad oblaky Jupiteru',
  saturn: 'nad oblaky Saturnu',
  uranus: 'nad oblaky Uranu',
  neptune: 'nad oblaky Neptunu',
  pluto: 'na Plutu',
  halley: 'na Halleyově kometě',
  west: 'na Westově kometě',
  mcnaught: 'na McNaughtově kometě',
  bennett: 'na Bennettově kometě',
  '2p_encke': 'na Enckeově kometě',
  kirch_great_comet_of_1680: 'na Velké kometě z roku 1680',
  oumuamua: 'na mezihvězdném tělese ʻOumuamua',
  borisov: 'na mezihvězdné kometě 2I/Borisov',
  atlas3i: 'na mezihvězdné kometě 3I/ATLAS',
};
const DRUH = { moon: 'na měsíci', dwarf: 'na trpasličí planetě', comet: 'na kometě' };

/** „na Marsu“, „na měsíci Io“ … pro těleso b z katalogu */
export function kde(b) {
  return TVAR[b.id] || `${DRUH[b.type] || 'na planetce'} ${b.cs.replace(/^Kometa /, '').replace(/\s*\(.*\)$/, '')}`;
}
/** Plynní a ledoví obři: povrch tu není, pozorovatel se vznáší nad oblaky. */
export const nadOblaky = (id) => /^(jupiter|saturn|uranus|neptune)$/.test(id);
/** „Stojíš na Marsu“, „Vznášíš se nad oblaky Jupiteru“ */
export const stojis = (b) => `${nadOblaky(b.id) ? 'Vznášíš se' : 'Stojíš'} ${kde(b)}`;

/** 2. pád těles, kolem kterých něco obíhá: „měsíc Marsu“, „obíhá kolem Jupiteru“ */
export const GEN = {
  mars: 'Marsu',
  jupiter: 'Jupiteru',
  saturn: 'Saturnu',
  uranus: 'Uranu',
  neptune: 'Neptunu',
  earth: 'Země',
  pluto: 'Pluta',
  eris: 'Eris',
  haumea: 'Haumey',
  quaoar: 'Quaoaru',
  orcus: 'Orku',
  ida: 'planetky Ida',
  didymos: 'planetky Didymos',
};

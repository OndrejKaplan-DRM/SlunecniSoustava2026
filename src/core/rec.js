// Soustava 200 – řeč (3.0): klíč namluvené repliky a převod psaného textu na mluvený.
// Stejné funkce používá aplikace (hledá soubor vo/<klíč>.mp3) i nástroj tools/vo/vypis.mjs (vypíše texty k namluvení),
// takže se klíče nemůžou rozejít. Klíč = FNV-1a 32 bitů z mluveného textu (šestnáctkově, 8 znaků).

export function klic(s) {
  let h = 0x811c9dc5;
  for (let k = 0; k < s.length; k++) {
    h ^= s.charCodeAt(k);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/* Psaný text → mluvený. Výpravy se píšou rovnou „k vyslovení“ (čísla slovy), tady se jen uklidí znaky, které by hlas
   přečetl špatně nebo vůbec: emoji, šipky, závorky, uvozovky, klávesové zkratky. Na zbytek je v replice pole `s`. */
const ZNAKY = [
  [/☰/g, 'tři čárky'],
  [/[⏪⏩⏸▶◀⏯⌂⛶✕×✓✔]/g, ' '],
  [/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, ' '],
  [/\s*[–—]\s*/g, ', '],
  [/[„“”"»«]/g, ''],
  [/\s*\(([^)]*)\)/g, ', $1,'],
  [/\s*→\s*/g, ', potom '],
  [/\bTab\b/g, 'tabulátor'],
  [/\bEsc\b/g, 'escape'],
  [/\bShift\b/g, 'šift'],
  [/\bAU\b/g, 'astronomických jednotek'],
  [/\bkm\/h\b/g, 'kilometrů za hodinu'],
  [/\bkm\/s\b/g, 'kilometrů za sekundu'],
  [/°C\b/g, ' stupňů Celsia'],
  /* 3.0b: výslovnost cizích jmen a zkratek, které by hlas přečetl po písmenech nebo česky špatně (jen slova, která v hotových
     nahrávkách ještě nejsou – jinak by se změnil klíč a nahrávka by se nenašla) */
  [/\bDeep Space Network\b/g, 'Dýp Spejs Netvork'],
  [/\bEvent Horizon Telescope\b/g, 'Ivent Horajzn Teleskoup'],
  [/\bSMACS\b/g, 'Smeks'],
  [/\bCOBE\b/g, 'Kóbí'],
  [/\bWMAP\b/g, 'Dablju Map'],
  [/\bMAVEN\b/g, 'Mejven'],
  [/\bNew Jersey\b/g, 'Nju Džersí'],
  [/\bChristiaan Huygens\b/g, 'Kristián Hojgens'],
  [/\bUrbain Le Verrier\b/g, 'Urbén Le Verjé'],
  [/\bReinhard Genzel\b/g, 'Rajnhard Gencl'],
  [/\bAndrea Ghez\b/g, 'Andrea Gez'],
  [/\bClipper\b/g, 'Klipr'],
  [/\bStephen Hawking\b/g, 'Stýven Hóking'],
  [/\bPerseverance\b/g, 'Persevírens'],
  /* 3.1: P14 Slza (20. 12. 2026) */
  [/\bCleeves/g, 'Klívs'] /* Cleevesová → Klívsová (\b za „á“ v JS nefunguje) */,
  [/\bLUCA\b/g, 'Lúka'] /* P15: poslední společný předek všeho živého */,
  [/\bVirchow\b/g, 'Virchov'] /* P15 */,
  /* 3.1: P16 Kulička na Václaváku (22. 12. 2026): jména fyziků a místa pokusu, česky jako v hodinách fyziky */
  [/\bJ\. J\. Thomson/g, 'Džej Džej Tomson'],
  [/\bThomson/g, 'Tomson'],
  [/\bRutherford/g, 'Radrford'] /* Rutherforda → Radrforda */,
  [/\bGeiger/g, 'Gajgr'] /* Geigerovi → Gajgrovi, Geigerův → Gajgrův */,
  [/\bManchester\b/g, 'Mančestr'],
  /* 3.2: P17 Elektron není kulička (24. 12. 2026): otec a syn Thomsonovi */
  [/\bJoseph John\b/g, 'Džouzef Džon'],
  [/\bGeorge\b/g, 'Džordž'],
  [/\s{2,}/g, ' '],
  [/\s+([,.!?;:])/g, '$1'],
  [/,\s*,/g, ','],
  [/,([.!?])/g, '$1'],
];

export function mluvene(t) {
  let s = String(t);
  for (const [re, za] of ZNAKY) s = s.replace(re, za);
  return s.replace(/^[\s,]+|[\s,]+$/g, '').trim();
}

/* doba čtení bez nahrávky (titulky nebo hlas prohlížeče): asi 14 znaků za sekundu, aspoň 1,6 s */
/* 3.1: odhad podle změřených 487 nahrávek hlasu Katy (chyba mediánu do 4 %): 77,5 ms na znak + 351 ms na větu − 287 ms */
export const dobaCteni = (t) => {
  const s = String(t).trim(),
    v = (s.match(/[.!?…](?=\s|$)/g) || ['.']).length;
  return Math.max(1300, Math.round(77.5 * s.length + 351 * v - 287));
};

/* Rozdělení na věty – STEJNÉ jako v tools/vo/namluv.py (věty se namlouvají zvlášť a index zná jejich začátky v ms) */
export function vety(t) {
  const out = [];
  for (const v of String(t)
    .replace(/\s+/g, ' ')
    .trim()
    .split(/(?<=[.!?…])\s+(?=[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ„"(0-9])/)) {
    if (v.split(' ').length > 34)
      out.push(
        ...v
          .split(/(?<=[;:])\s+|\s+–\s+/)
          .map((x) => x.trim())
          .filter(Boolean)
      );
    else if (v) out.push(v);
  }
  return out;
}

// Soustava 200 – Příběhy (3.1): vyprávěné díly průvodce. Přehled a pravidla série: docs/pribehy/SERIE.md.
// Díl s polem `bloky` jde pustit; díl bez něj se ve výběru ukáže jen jménem mezi chystanými. Scénář ke schválení
// je v poli `scenar` (zkouška textu a čísel ano, akce a hlas ne).
import p01 from './p01_slunce.js';
import p02 from './p02_pulnoc.js';
import p14 from './p14_slza.js';
import p15 from './p15_bunka.js';
import p16 from './p16_kulicka.js';
import p17 from './p17_elektron.js'; /* hratelný s tichými titulky, namluvení čeká na souhlas */

export const PRIBEHY = [
  p01,
  p02,
  { id: 'p03', nazev: 'Noc, kdy přibyl Měsíc', otazka: 'Z čeho je Měsíc?', pro: 'vsichni' },
  { id: 'p04', nazev: 'Jiskřička', otazka: 'Kudy ven ze Slunce?', pro: 'deti' },
  p14,
  p15,
  p16,
  p17,
];
export const pribeh = (id) => PRIBEHY.find((p) => p.id === String(id).toLowerCase()) || null;

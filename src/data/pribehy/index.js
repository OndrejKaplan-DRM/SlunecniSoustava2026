// Soustava 200 – Příběhy (3.1): vyprávěné díly průvodce. Přehled a pravidla série: docs/pribehy/SERIE.md.
// Díl s polem `bloky` jde pustit; díl bez něj se ve výběru ukáže jen jménem mezi chystanými.
import p01 from './p01_ohen.js';

export const PRIBEHY = [
  p01,
  { id: 'p02', nazev: 'Bratr, který nečekal', otazka: 'Dá se vyfotit Slunce o půlnoci?', pro: 'znalci' },
  { id: 'p03', nazev: 'Noc, kdy přibyl Měsíc', otazka: 'Z čeho je Měsíc?', pro: 'vsichni' },
  { id: 'p04', nazev: 'Jiskřička', otazka: 'Kudy ven ze Slunce?', pro: 'deti' },
];
export const pribeh = (id) => PRIBEHY.find((p) => p.id === String(id).toLowerCase()) || null;

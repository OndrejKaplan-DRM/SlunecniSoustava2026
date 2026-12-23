// Přirovnání velikosti těles (verze 3.2). Do 3.1 stálo u všeho mezi 80 a 600 km „jako Česká republika“, i u stokilometrové
// planetky. Teď vzdušné vzdálenosti z Prahy (po hlavní kružnici ze zeměpisných souřadnic měst): Plzeň 84 km, České Budějovice 124,
// Brno 186, Ostrava 278, Benátky 540, Paříž 882, Kyjev 1 143, Atény 1 535, Madrid 1 772, Lisabon 2 243, Káhira 2 635, Kanárské
// ostrovy 3 508; Česko od západu na východ 493 km. Meze jsou zhruba uprostřed mezi sousedními stupni.
const cz = (v) => v.toLocaleString('cs-CZ', { maximumFractionDigits: 1 });
const STUPNE = [
  [0.06, 'jako velký dům'],
  [0.12, 'jako fotbalové hřiště'],
  [0.26, 'jako dvě fotbalová hřiště'],
  [0.42, 'jako Eiffelova věž'],
  [1, 'jako velký kopec'],
  [3, 'jako městečko'],
  [8, 'jako město'],
  [20, 'jako velké město'],
  [38, 'jako celá Praha'],
  [66, 'jako Praha i s okolím'],
  [105, 'jako z Prahy do Plzně'],
  [155, 'jako z Prahy do Českých Budějovic'],
  [230, 'jako z Prahy do Brna'],
  [370, 'jako z Prahy do Ostravy'],
  [510, 'jako celé Česko od západu na východ'],
  [700, 'jako z Prahy do Benátek'],
  [1010, 'jako z Prahy do Paříže'],
  [1330, 'jako z Prahy do Kyjeva'],
  [1650, 'jako z Prahy do Atén'],
  [2000, 'jako z Prahy do Madridu'],
  [2430, 'jako z Prahy do Lisabonu'],
  [3000, 'jako z Prahy do Káhiry'],
  [4200, 'jako z Prahy na Kanárské ostrovy'],
  [6000, 'jako celá Evropa od Lisabonu po Ural'],
  [9000, 'asi jako půl Země'],
  [12600, 'skoro jako Země'],
  [14000, 'jako Země'],
];
/** „jako z Prahy do Brna“ pro průměr D v km */
export const velkyJako = (D) => (STUPNE.find((x) => D < x[0]) || [0, `${cz(D / 12742)}× větší než Země`])[1];
/** celá věta: „Od kraje ke kraji je to jako z Prahy do Brna.“ */
export const velikostVeta = (D) => {
  const t = velkyJako(D);
  return /z Prahy|Česko|Evropa/.test(t) ? `Od kraje ke kraji je to ${t}.` : `Velikostí ${t}.`;
};

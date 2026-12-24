// Soustava 200 – karoserie zaparkovaných aut (3.2): délka, šířka, výška a výška spodní hrany oken v metrech, r = podíl v ulicích.
// Rozměry odpovídají sítím v dist/krajina/auta.bin (Barrandov, MIT; tools/krajina/auta.py). Bez závislostí, čte ho i zkouška v Node.
export const VOZY = [
  { id: 'hatch', L: 4.1, W: 1.78, H: 1.46, b: 1.01, r: 0.34 },
  { id: 'kombi', L: 4.69, W: 1.83, H: 1.47, b: 1.0, r: 0.24 },
  { id: 'suv', L: 4.46, W: 1.86, H: 1.645, b: 1.13, r: 0.2 },
  { id: 'sedan', L: 4.69, W: 1.83, H: 1.47, b: 1.0, r: 0.15 },
  { id: 'van', L: 5.5, W: 2.02, H: 2.42, b: 1.25, r: 0.07 },
];
/* náhodné číslo 0–1 → pořadí karoserie */
export const vuz = (r) => {
  let k = 0;
  while (k < VOZY.length - 1 && (r -= VOZY[k].r) > 0) k++;
  return k;
};

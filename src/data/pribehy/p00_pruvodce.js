// Průvodce (3.1): představení Kristíny, F-PRU-02 (bible série, oddíl 2). Text C vybral a schválil Ondřej 20. 12. 2026
// ve 22:39 („Představení Kristíny … --> C“), k namluvení spolu s P14 ve 23:48. Není to díl – v seznamu Průvodce se neukazuje;
// tools/vo/vypis.mjs ho vypíše pod jménem p00. Text už neměnit: změna = nový klíč nahrávky a nové kredity.
const R = (t, a, x) => Object.assign({ t }, a ? { a } : {}, x || {});

export default {
  id: 'p00',
  nazev: 'Průvodce – představení',
  scenar: [
    {
      id: 'p00.predstaveni',
      nazev: 'Představení',
      r: [R('Jsem Kristína. Provedu tě vesmírem od nejmenších částeček až po jeho okraj. Kdykoli si něco zkus, já počkám.')],
    },
  ],
};

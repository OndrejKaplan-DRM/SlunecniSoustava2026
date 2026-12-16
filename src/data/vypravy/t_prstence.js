// Téma 3: Prstence – z čeho jsou, jak staré jsou, prstence ostatních obrů a malých těles, Rocheova mez.
const R = (t, a, x) => Object.assign({ t }, a ? { a } : {}, x || {});

export default {
  id: 'prstence',
  nazev: 'Prstence: led, prach a čas',
  pro: 'vsichni',
  popis: 'Z čeho jsou prstence, jak tenké jsou, proč se neslepí v měsíc, jestli je měli dinosauři nad hlavou a kdo všechno je má.',
  bezJadra: ['saturn'],
  uvody: [
    {
      z: ['nasa_saturn'],
      r: [
        R('Když lidé poprvé uviděli Saturn dalekohledem, nevěděli, na co se dívají.', 'skok:saturn,r=14|cas:1|drahy:0|popisky:0|toc:on'),
        R('Galileo Galilei si v roce tisíc šest set deset myslel, že má Saturn po stranách dvě velké koule, jako by měl uši.'),
        R('Teprve o necelé půlstoletí později pochopil Christiaan Huygens, že kolem planety je tenký plochý prstenec. Dnes víme, že prstence mají všichni čtyři obři, a dokonce i některá malá tělesa.'),
      ],
    },
    {
      z: ['nasa_saturn'],
      r: [
        R('Představ si talíř široký skoro tři sta tisíc kilometrů a tenký jako dům.', 'skok:saturn,r=6|cas:1|drahy:0|popisky:0|uhel:30,8'),
        R('Kdyby se po něm dalo chodit, propadli bychom: není pevný. Je to nespočet kousků ledu a každý krouží po své vlastní dráze.'),
        R('Dnes se podíváme, z čeho prstence jsou, jak vznikají a proč možná jednou zmizí.'),
      ],
    },
  ],
  hloubky: [
    {
      id: 'prstence.slozeni',
      nazev: 'Z čeho jsou prstence',
      kotva: 'saturn',
      z: ['nasa_saturn'],
      r: [
        R('Saturnovy prstence jsou z vodního ledu s příměsí prachu. Kousky mají velikost od zrnek písku až po balvany velké jako dům.', 'let:saturn,r=3.2|uhel:15,12'),
        R('Každý kousek obíhá Saturn sám, jako malinký měsíc. Ty bližší letí rychleji, vzdálenější pomaleji.'),
        R('Vypadají jako jeden celek, ale jsou rozdělené do tisíců jemných pruhů. Největší mezera, Cassiniho dělení, je široká skoro jako Atlantský oceán.'),
        R('Mnohé mezery udržují malé měsíce, takzvaní pastýři. Svou gravitací drží okraje prstenců ostré jako nůž.'),
      ],
    },
    {
      id: 'prstence.stari',
      nazev: 'Jak staré jsou prstence?',
      kotva: 'saturn',
      z: ['iess_prstence', 'hyodo2025', 'nasa_cassini', 'nasa_prsi'],
      r: [
        R('Jedna z velkých otázek zní: jsou prstence stejně staré jako Saturn, nebo vznikly mnohem později?', 'let:saturn,r=4|uhel:-20,20'),
        R('Sonda Cassini v roce dva tisíce sedmnáct na konci své mise dvaadvacetkrát proletěla mezerou mezi planetou a prstenci a změřila jejich hmotnost.'),
        R('Prstence vyšly překvapivě lehké a čisté, skoro bez tmavého prachu, který by se na nich za miliardy let usadil. Podle toho by mohly být staré jen desítky až stovky milionů let.'),
        R('Pak by se mohlo stát, že dinosauři měli nad hlavou Saturn úplně bez prstenců. Jiní vědci ale ukazují, že staré prstence se mohou samy udržovat čisté. Spor zatím rozhodnutý není.'),
        R('Jisté je jedno: prstence pomalu prší do Saturnu. Za pár set milionů let mohou úplně zmizet.'),
      ],
    },
    {
      id: 'prstence.obri',
      nazev: 'Prstence mají všichni obři',
      kotva: 'uran',
      z: ['nasa_voyager1', 'nasa_uran', 'nasa_neptun', 'webb_uran', 'webb_neptun'],
      r: [
        R('Saturn není jediný. Jupiter má slabé prstence z prachu, které objevil Voyager jedna v roce tisíc devět set sedmdesát devět.', 'let:uranus,r=5|toc:on'),
        R('Uranovy tmavé prstence našli astronomové v roce tisíc devět set sedmdesát sedm, když planeta přecházela před hvězdou a ta před ní i za ní několikrát blikla.'),
        R('A Neptun má prstenec s podivnými oblouky, kde je prachu víc. Dostaly jména podle hesla Francouzské revoluce: Svoboda, Rovnost, Bratrství.'),
        R('Dnes vidí Webbův dalekohled prstence Uranu i Neptunu tak ostře jako nikdo před ním.'),
      ],
    },
    {
      id: 'prstence.mali',
      nazev: 'Prstence kolem malých těles',
      kotva: 'kuiper',
      z: ['eso_chariklo', 'ortiz2017', 'morgado2023'],
      r: [
        R('A teď to největší překvapení. Prstence mohou mít i malá tělesa.', 'let:pluto,r=30|toc:on'),
        R('V roce dva tisíce čtrnáct je astronomové objevili kolem planetky Chariklo, široké jen asi dvě stě padesát kilometrů.'),
        R('Potom kolem trpasličí planety Haumea za Neptunem. A v roce dva tisíce dvacet tři u tělesa jménem Quaoar, kde prstenec leží tak daleko, že by se podle učebnic měl dávno slepit v měsíc.'),
        R('Jak je to možné, zatím nikdo neví. Učebnice se možná budou muset přepsat.'),
      ],
    },
    {
      id: 'prstence.roche',
      nazev: 'Proč se prstenec neslepí v měsíc',
      kotva: 'mars',
      z: ['nasa_phobos', 'nasa_saturn'],
      r: [
        R('Proč se kousky prstenců nespojí ve velký měsíc? Kvůli slapovým silám.', 'let:saturn,r=3|uhel:40,6'),
        R('Blízko planety táhne gravitace bližší stranu každého shluku silněji než tu vzdálenější. Ten rozdíl shluk roztrhá dřív, než se stihne zpevnit.'),
        R('Hranice, pod kterou se to děje, se jmenuje Rocheova mez. Většina prstenců leží uvnitř ní a většina velkých měsíců venku.'),
        R('Až se jednou Marsův měsíc Phobos přiblíží příliš, slapy ho nejspíš roztrhají. Mars pak bude mít na nějakou dobu vlastní prstenec.', 'let:mars,r=4'),
      ],
    },
  ],
  u: {
    jupiter: 'Jupiter má prstence z jemného prachu. Vyráží ho drobné meteority, které dopadají na jeho malé vnitřní měsíce.',
    uran: 'Uranovy prstence jsou úzké a tmavé skoro jako uhlí.',
    mars: 'Mars dnes prstence nemá. Za desítky milionů let je ale mít může, až slapy roztrhají jeho měsíc Phobos.',
  },
  zu: { jupiter: ['nasa_jupiter'], uran: ['nasa_uran'], mars: ['nasa_phobos'] },
  kviz: [
    { q: 'Z čeho jsou hlavně Saturnovy prstence?', a: ['Z vodního ledu', 'Z plynu', 'Ze sopečného popela'], ok: 0, vysv: 'Prstence tvoří kousky vodního ledu s trochou prachu, od zrnek až po balvany.', z: ['nasa_saturn'] },
    { q: 'Jak tlusté jsou hlavní Saturnovy prstence?', a: ['Většinou kolem deseti metrů', 'Asi sto kilometrů', 'Tisíce kilometrů'], ok: 0, vysv: 'Jsou široké skoro tři sta tisíc kilometrů, ale tlusté většinou jen kolem deseti metrů.', z: ['nasa_saturn'] },
    { q: 'Která z těchto planet nemá prstence?', a: ['Uran', 'Neptun', 'Mars'], ok: 2, vysv: 'Prstence mají všichni čtyři obři. Mars zatím ne, ale jednou možná bude.', z: ['nasa_phobos'] },
    { q: 'Proč se prstence neslepí ve velký měsíc?', a: ['Brání tomu slapové síly planety', 'Kousky jsou moc studené', 'Slunce je odfoukne'], ok: 0, vysv: 'Blízko planety slapy roztrhají každý větší shluk. Té hranici se říká Rocheova mez.', z: ['nasa_saturn'] },
  ],
  finale: [
    {
      z: ['iess_prstence'],
      r: [
        R('Prstence vypadají věčně, ale možná jsou jen krátkou kapitolou v dějinách Saturnu.', 'let:saturn,r=8|uhel:30,15|toc:on'),
        R('Máme štěstí, že žijeme právě teď, kdy je můžeme obdivovat. Díky za společný let.'),
      ],
    },
    {
      z: ['morgado2023'],
      r: [
        R('Led, prach, pastýřské měsíce a slapové síly. Z toho všeho vznikají nejkrásnější útvary Sluneční soustavy.', 'let:saturn,r=7|uhel:-30,10|toc:on'),
        R('A podle nejnovějších objevů je mohou mít i nenápadná malá tělesa daleko za Neptunem. Na shledanou u další výpravy.'),
      ],
    },
  ],
  zaver: 'Prstence jsou z ledu, tenké jako dům a možná mladší než dinosauři.',
};

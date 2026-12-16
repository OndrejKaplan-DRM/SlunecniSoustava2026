// Téma 4: Ohnivé a ledové měsíce – sopky na Io, oceán Europy, gejzíry Enceladu, metanová jezera Titanu, ledové sopky.
const R = (t, a, x) => Object.assign({ t }, a ? { a } : {}, x || {});

export default {
  id: 'mesice',
  nazev: 'Ohnivé a ledové měsíce',
  pro: 'vsichni',
  popis: 'Měsíce, kde soptí sopky, tryskají gejzíry vody a prší metan. A oceány ukryté pod ledem, kde by mohl existovat život.',
  uvody: [
    {
      z: ['nasa_io', 'nasa_enceladus'],
      r: [
        R('Když se řekne měsíc, většina lidí si představí ten náš: šedý, tichý a skoro beze změn.', 'skok:moon,r=5|cas:1|drahy:0|popisky:0|toc:on'),
        R('Jenže ve Sluneční soustavě krouží měsíce, kde soptí stovky sopek, a jiné, kde z ledu tryskají gejzíry vody.'),
        R('Dnes se podíváme na ty nejživější světy, které obíhají kolem planet.', 'let:jupiter,r=40'),
      ],
    },
    {
      z: ['nasa_europa'],
      r: [
        R('Kde ve Sluneční soustavě je nejvíc vody? Možná tě to překvapí, ale nejspíš ne na Zemi.', 'skok:europa,r=6|cas:1|drahy:0|popisky:0|toc:on'),
        R('Pod ledovou krustou Jupiterova měsíce Europa se skrývá oceán, ve kterém je nejspíš víc vody než ve všech pozemských mořích dohromady.'),
        R('A to je jen začátek dnešního putování mezi měsíci.'),
      ],
    },
  ],
  hloubky: [
    {
      id: 'mesice.io',
      nazev: 'Io, svět sopek',
      kotva: 'jupiter',
      z: ['nasa_io'],
      r: [
        R('Io je nejsopečnatější svět Sluneční soustavy. Má stovky činných sopek a některé chrlí lávu do výšky desítek kilometrů.', 'let:io,r=4|toc:on'),
        R('Odkud bere tolik tepla? Io obíhá blízko obřího Jupiteru a sousední měsíce ho svou gravitací pravidelně postrkují.'),
        R('Jupiter pak Io při každém oběhu hněte a natahuje jako těsto, až se jeho nitro zahřívá a taví.'),
        R('Na povrchu jsou dokonce jezera roztavené lávy. A když se postavíš na Io, visí nad tebou Jupiter, skoro čtyřicetkrát větší než náš Měsíc v úplňku.', 'pristat:io,8,15,pohled=jupiter', { ceka: true, n: { t: 'Rozhlédni se z povrchu Io', a: 'pristat:io,8,15,pohled=jupiter' } }),
        R('Sopky na Io poprvé zahlédl Voyager jedna v roce tisíc devět set sedmdesát devět. Lidé tehdy poprvé viděli sopku, která chrlí lávu jinde než na Zemi.', 'vzlet'),
      ],
    },
    {
      id: 'mesice.europa',
      nazev: 'Oceán pod ledem',
      kotva: 'jupiter',
      z: ['nasa_europa', 'nasa_clipper'],
      r: [
        R('Europa vypadá jako kulečníková koule popraskaná po celém povrchu.', 'let:europa,r=4|toc:on'),
        R('Pod ledovou krustou silnou nejspíš desítky kilometrů se ale skrývá slaný oceán, ve kterém je víc vody než ve všech mořích na Zemi.'),
        R('Kde je voda, teplo a minerály, mohl by existovat i život. Proto k Europě letí sonda Europa Clipper. Odstartovala v říjnu dva tisíce dvacet čtyři a k Jupiteru má doletět v dubnu dva tisíce třicet.'),
        R('Na Europě nepřistane. Prozkoumá ji při desítkách těsných průletů a zjistí, jestli má její oceán to, co život potřebuje.'),
      ],
    },
    {
      id: 'mesice.enceladus',
      nazev: 'Gejzíry Enceladu',
      kotva: 'saturn',
      z: ['nasa_enceladus'],
      r: [
        R('Enceladus je malý ledový měsíc Saturnu, široký jen asi pět set kilometrů. Patří k nejbělejším tělesům Sluneční soustavy, protože jeho čerstvý led odráží skoro všechno světlo.', 'let:enceladus,r=4|toc:on'),
        R('Z trhlin u jeho jižního pólu tryskají do vesmíru gejzíry vodní páry a ledových krystalků. Z toho materiálu vzniká celý jeden Saturnův prstenec, prstenec E.'),
        R('Sonda Cassini těmi gejzíry proletěla a ochutnala je. Našla v nich sůl, organické látky a stopy horkých pramenů na dně oceánu.'),
        R('Enceladus tak sám chrlí svůj oceán do vesmíru, kde ho můžeme sbírat. Jako by nám nabízel vzorky.'),
      ],
    },
    {
      id: 'mesice.titan',
      nazev: 'Titan, svět metanových jezer',
      kotva: 'saturn',
      z: ['nasa_titan', 'nasa_titan_fakta', 'nasa_dragonfly', 'esa_huygens'],
      r: [
        R('Titan je jediný měsíc s hustou atmosférou. Je hlavně z dusíku, stejně jako ta naše.', 'let:titan,r=4|toc:on'),
        R('Je tam ale taková zima, kolem mínus sto osmdesáti stupňů, že roli vody hraje metan. Z mraků prší, teče v řekách a plní jezera a moře.'),
        R('Titan je kromě Země jediné místo, kde známe na povrchu stojící kapalinu. Největší moře, Kraken Mare, je větší než Kaspické moře.'),
        R('V lednu dva tisíce pět na Titanu přistálo evropské pouzdro Huygens. Je to dodnes nejvzdálenější místo, kde lidmi vyrobená sonda dosedla na povrch.'),
        R('A v roce dva tisíce dvacet osm má odstartovat dron Dragonfly. U Titanu má být koncem roku dva tisíce třicet čtyři a bude tam létat z místa na místo.'),
      ],
    },
    {
      id: 'mesice.kryo',
      nazev: 'Ledové sopky',
      kotva: 'neptun',
      z: ['nasa_triton', 'nasa_ceres', 'kieffer2006'],
      r: [
        R('Ne všechny sopky chrlí roztavený kámen. Na ledových světech vybuchují ledové sopky, kterým se říká kryovulkány. Místo lávy z nich vytéká voda, čpavek nebo dusík.', 'let:triton,r=4|toc:on'),
        R('Na Neptunově měsíci Tritonu viděl Voyager dva gejzíry, které vyfukují dusík do výšky osmi kilometrů.'),
        R('Na trpasličí planetě Ceres v pásu planetek stojí osamělá hora Ahuna Mons. Nejspíš je to ledová sopka ze slané vody.'),
        R('A gejzíry jsou dokonce i na Marsu. Když na jaře začne svítit Slunce na jižní polární čepičku, zmrzlý oxid uhličitý se pod ledem mění v plyn a trhlinami vystřelí ven, i s tmavým prachem.'),
      ],
    },
  ],
  u: {
    zeme: 'Na Zemi teče láva teplá přes tisíc stupňů. Na Io je některá nejspíš ještě žhavější.',
    neptun: 'Neptunův měsíc Triton je jedno z mála míst, kde jsme činnou sopečnou činnost viděli přímo, kamerou Voyageru dva.',
  },
  zu: { zeme: ['nasa_io'], neptun: ['nasa_triton'] },
  kviz: [
    { q: 'Který svět má nejvíc činných sopek?', a: ['Země', 'Jupiterův měsíc Io', 'Venuše'], ok: 1, vysv: 'Io má stovky činných sopek. Nitro mu zahřívá hnětení Jupiterovou gravitací.', z: ['nasa_io'] },
    { q: 'Co tryská z gejzírů Enceladu?', a: ['Láva', 'Vodní pára a led', 'Oxid uhličitý'], ok: 1, vysv: 'Gejzíry Enceladu chrlí vodní páru a ledové krystalky z oceánu pod krustou.', z: ['nasa_enceladus'] },
    { q: 'Čím prší na Titanu?', a: ['Vodou', 'Metanem', 'Kyselinou sírovou'], ok: 1, vysv: 'Na Titanu je tak chladno, že roli vody hraje metan. Kyselina sírová tvoří mraky na Venuši.', z: ['nasa_titan_fakta'] },
    { q: 'Kam letí sonda Europa Clipper?', a: ['K Jupiterovu měsíci Europa', 'K Saturnovu měsíci Titan', 'Na Mars'], ok: 0, vysv: 'Europa Clipper doletí k Jupiteru v roce dva tisíce třicet a prozkoumá oceán Europy.', z: ['nasa_clipper'] },
  ],
  finale: [
    {
      z: ['nasa_europa'],
      r: [
        R('Měsíce Sluneční soustavy nejsou mrtvé kameny. Některé soptí, jiné ukrývají oceány a další mají vlastní počasí.', 'let:jupiter,r=25|toc:on'),
        R('Možná právě na jednom z nich jednou najdeme život. Díky za společnou cestu.'),
      ],
    },
    {
      z: ['nasa_dragonfly'],
      r: [
        R('Sopky z lávy, sopky z ledu, metanové deště a oceány pod krustou.', 'let:saturn,r=20|toc:on'),
        R('Kdo ví, co ještě objeví sondy, které k těm měsícům právě letí. Na shledanou u další výpravy.'),
      ],
    },
  ],
  zaver: 'Měsíce Sluneční soustavy soptí, gejzírují a ukrývají oceány.',
};

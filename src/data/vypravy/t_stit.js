// Téma 6: Neviditelný štít – magnetické pole a magnetosféra, sluneční vítr, polární záře a jejich „svatozáře“, Mars bez štítu.
const R = (t, a, x) => Object.assign({ t }, a ? { a } : {}, x || {});

export default {
  id: 'stit',
  nazev: 'Neviditelný štít',
  pro: 'vsichni',
  popis: 'Co je magnetosféra a proč nás chrání, odkud se berou polární záře a co jsou ty zářící věnečky kolem pólů planet.',
  uvody: [
    {
      z: ['nasa_magnetosfera'],
      r: [
        R('Kolem Země je štít, který nevidíme, neslyšíme ani necítíme. A přesto bez něj možná bychom tu vůbec nebyli.', 'skok:earth,r=12|cas:1|drahy:0|popisky:0|toc:on'),
        R('Je to magnetické pole naší planety. Vzniká hluboko pod našima nohama a sahá daleko do vesmíru.'),
        R('Dnes se podíváme, co ten štít dělá, jak vypadá a co se stane, když ho planeta ztratí.'),
      ],
    },
    {
      z: ['spaceplace_zare', 'nasa_bour2024'],
      r: [
        R('V květnu dva tisíce dvacet čtyři se nad Evropou rozzářila obloha. Polární záře byla vidět i tam, kde ji lidé nikdy předtím neviděli, například u nás v Česku.', 'skok:earth,r=6|cas:1|drahy:0|popisky:0|toc:on'),
        R('Způsobila to nejsilnější sluneční bouře za dvacet let.'),
        R('Dnes zjistíme, proč obloha svítí, proč má zelenou a rudou barvu a proč to celé souvisí s horkým železem v nitru Země.'),
      ],
    },
  ],
  hloubky: [
    {
      id: 'stit.dynamo',
      nazev: 'Dynamo pod našima nohama',
      kotva: 'zeme',
      z: ['nasa_zeme', 'nasa_magnetosfera'],
      r: [
        R('Uprostřed Země je jádro ze železa a niklu. Vnitřní jádro je pevné, ale kolem něj je vnější jádro, oceán roztaveného kovu.', 'let:earth,r=3|toc:on'),
        R('Ten tekutý kov se pomalu převaluje a Země se přitom otáčí. Pohyb vodivé kapaliny vyrábí elektrické proudy a ty vyrábějí magnetické pole. Říká se tomu geodynamo.'),
        R('Pole sahá daleko do vesmíru. Na straně ke Slunci ho tlačí sluneční vítr k Zemi, na odvrácené straně se táhne v dlouhém ohonu jako u komety.'),
        R('Celé té obrovské magnetické bublině se říká magnetosféra. Chrání nás před nabitými částicemi ze Slunce i z hlubokého vesmíru.'),
      ],
    },
    {
      id: 'stit.zare',
      nazev: 'Proč svítí polární záře',
      kotva: 'zeme',
      z: ['spaceplace_zare', 'nasa_zare', 'nasa_bour2024'],
      r: [
        R('Ze Slunce neustále proudí sluneční vítr, proud nabitých částic. Magnetosféra ho většinou odkloní kolem Země.', 'let:earth,r=4|uhel:0,60'),
        R('Část částic ale pole navede podél siločar k pólům. Tam narazí do vzduchu ve výšce zhruba sto až tři sta kilometrů a rozzáří ho, podobně jako v zářivce.'),
        R('Barva prozrazuje, co svítí. Kyslík září zeleně a ve větších výškách rudě, dusík modře a fialově.'),
        R('Když Slunce vychrlí obzvlášť silný oblak částic, záře se rozšíří daleko na jih. Tak to bylo i v květnu dva tisíce dvacet čtyři.'),
      ],
    },
    {
      id: 'stit.svatozar',
      nazev: 'Zářící věnečky kolem pólů',
      kotva: 'jupiter',
      z: ['spaceplace_zare', 'nasa_jupiter'],
      r: [
        R('Možná jsi na fotkách z vesmíru viděl kolem pólů planet zářící prstence, jako svatozář. Co to je?', 'let:earth,r=4|uhel:0,85', {
          s: 'Na fotkách z vesmíru bývají kolem pólů planet vidět zářící prstence, jako svatozář. Co to je?',
          t: 'Na fotkách z vesmíru bývají kolem pólů planet vidět zářící prstence, jako svatozář. Co to je?',
        }),
        R('Jsou to polární záře viděné shora. Netvoří se přímo nad pólem, ale v pásu kolem něj, který se jmenuje oválný prstenec polárních září.'),
        R('Jupiter má takové věnce také, a mnohem mohutnější. Hubbleův dalekohled je fotografuje v ultrafialovém světle.', 'let:jupiter,r=3|uhel:0,80'),
        R('A v Jupiterově záři je vidět i zvláštní bod: místo, kde se do atmosféry Jupiteru napojuje proud částic od sopečného měsíce Io.'),
        R('Někdy se svatozáří nazývá i tenký světlý lem atmosféry na okraji planety, když ji fotografujeme proti Slunci. To je jen světlo rozptýlené ve vzduchu na okraji koule.'),
      ],
    },
    {
      id: 'stit.mars',
      nazev: 'Planeta, která přišla o štít',
      kotva: 'mars',
      z: ['nasa_mars', 'nasa_maven'],
      r: [
        R('Mars kdysi míval globální magnetické pole. Některé horniny v jeho kůře jsou dodnes zmagnetované, jako otisk pole z doby před čtyřmi miliardami let.', 'let:mars,r=3|toc:on'),
        R('Pak jeho nitro vychladlo a dynamo se zastavilo. Sluneční vítr od té doby naráží rovnou do jeho atmosféry a kousek po kousku ji odnáší.'),
        R('Sonda MAVEN tento únik měří přímo na oběžné dráze. Mars, který kdysi míval řeky a jezera, je dnes studená poušť s velice řídkým vzduchem.'),
        R('Ale pozor, příběh není tak jednoduchý. Venuše vlastní magnetické pole nemá, a přesto má atmosféru stokrát hustší než Země. Štít pomáhá, ale není jediné, co rozhoduje.', 'let:venus,r=4'),
      ],
    },
    {
      id: 'stit.pasy',
      nazev: 'Pasti na částice',
      kotva: 'zeme',
      z: ['nasa_explorer1', 'nasa_magnetosfera'],
      r: [
        R('Magnetické pole Země nejen odklání částice, ale také je chytá do pastí.', 'let:earth,r=6|uhel:30,15'),
        R('Kolem Země jsou dva prstence uvězněných nabitých částic. Objevila je první americká družice Explorer jedna v roce tisíc devět set padesát osm a jmenují se Van Allenovy pásy.'),
        R('Kosmické lodě jimi musí proletět rychle, protože záření v nich je nebezpečné pro přístroje i pro lidi.'),
        R('Mezinárodní vesmírná stanice létá pod nimi, ve výšce asi čtyř set kilometrů, kde je ještě chrání magnetosféra.'),
      ],
    },
  ],
  u: {
    merkur: 'Merkur má slabé magnetické pole, asi setinu pozemského.',
    venuse: 'Venuše vlastní magnetické pole nemá. Kolem ní se ale tvoří slabá bublina, kterou vytváří sám sluneční vítr ve styku s její atmosférou.',
    jupiter: 'Magnetosféra Jupiteru je největší útvar ve Sluneční soustavě. Jeho ohon sahá až za dráhu Saturnu.',
    saturn: 'I Saturn má polární záře, které se mění podle toho, jak silně fouká sluneční vítr.',
  },
  zu: { merkur: ['nasa_merkur'], venuse: ['nasa_venuse'], jupiter: ['nasa_jupiter'], saturn: ['nasa_saturn'] },
  kviz: [
    { q: 'Co vyrábí magnetické pole Země?', a: ['Proudění tekutého kovu v jádře', 'Měsíc', 'Sluneční vítr'], ok: 0, vysv: 'Vnější jádro Země je roztavené železo a nikl. Jeho proudění vyrábí magnetické pole.', z: ['nasa_zeme'] },
    { q: 'Jakou barvou září kyslík v polární záři?', a: ['Zeleně a rudě', 'Jen modře', 'Žlutě'], ok: 0, vysv: 'Kyslík září zeleně a ve větších výškách rudě. Dusík přidává modrou a fialovou.', z: ['spaceplace_zare'] },
    { q: 'Proč přišel Mars o velkou část atmosféry?', a: ['Vyhaslo jeho magnetické pole a sluneční vítr ji odnáší', 'Spadla na povrch jako sníh', 'Odsál ji Jupiter'], ok: 0, vysv: 'Bez globálního magnetického pole naráží sluneční vítr přímo do atmosféry Marsu a postupně ji odnáší.', z: ['nasa_maven'] },
    { q: 'Co jsou zářící věnce kolem pólů planet na fotkách z vesmíru?', a: ['Polární záře viděné shora', 'Prstence z ledu', 'Odraz Slunce'], ok: 0, vysv: 'Polární záře se tvoří v pásu kolem magnetického pólu. Shora vypadá jako zářící věnec.', z: ['spaceplace_zare'] },
  ],
  finale: [
    {
      z: ['nasa_magnetosfera'],
      r: [
        R('Magnetické pole je neviditelný štít, který vyrábí roztavené železo hluboko pod námi.', 'let:earth,r=6|toc:on'),
        R('Chrání naši atmosféru i nás. A když se do něj opře silná sluneční bouře, odmění nás polární září. Díky za společnou cestu.'),
      ],
    },
    {
      z: ['nasa_maven'],
      r: [
        R('Země si svůj štít udržela, Mars o něj přišel. Jeden je dnes modrý a živý, druhý rudý a suchý.', 'let:earth,r=7|toc:on'),
        R('Až uvidíš polární záři, vzpomeň si, že vidíš boj Slunce s magnetickým polem naší planety. Na shledanou u další výpravy.'),
      ],
    },
  ],
  zaver: 'Magnetické pole je neviditelný štít, který chrání vzduch i život na Zemi.',
};

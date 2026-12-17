// Téma 8: Nejvzdálenější posli lidstva – Voyager 1 a 2: velká cesta, bledě modrá tečka, signál, zlatá deska, hranice soustavy.
// Vzdálenosti k 17. 12. 2026 z JPL Horizons (Voyager 1: 172,7 AU od Slunce, 173,5 AU od Země, světlo 24,0 h; Voyager 2: 144,7 AU, 20,2 h).
const R = (t, a, x) => Object.assign({ t }, a ? { a } : {}, x || {});

export default {
  id: 'voyager',
  nazev: 'Nejvzdálenější posli lidstva',
  pro: 'vsichni',
  popis: 'Cesta sond Voyager kolem obřích planet až do mezihvězdného prostoru: bledě modrá tečka, zlatá deska a signál, který letí přes den.',
  uvody: [
    {
      z: ['nasa_voyager1', 'nasa_voyager2'],
      r: [
        R('Právě teď, zatímco posloucháš, letí hvězdným prostorem dva stroje vyrobené na Zemi.', 'skok:neptune,r=400|cas:1|drahy:2|popisky:0|toc:on'),
        R('Odstartovaly v roce tisíc devět set sedmdesát sedm a dodnes posílají zprávy domů. Jsou to sondy Voyager jedna a Voyager dva.'),
        R('Dnes se vydáme po jejich stopách, až na samý okraj Sluneční soustavy.', 'let:jupiter,r=30'),
      ],
    },
    {
      z: ['horizons_voyager', 'nasa_voyager1'],
      r: [
        R('Kam nejdál se člověk dostal? Lidé osobně jen na Měsíc. Naše stroje ale doletěly mnohem dál.', 'skok:moon,r=8|cas:1|drahy:2|popisky:0|toc:on'),
        R('Voyager jedna je dnes od Země dál než jeden světelný den. Jeho signál k nám letí přes čtyřiadvacet hodin.'),
        R('Jak se tam dostal a co nám odtamtud říká? Pojďme to zjistit.', 'let:jupiter,r=30'),
      ],
    },
  ],
  hloubky: [
    {
      id: 'voyager.cesta',
      nazev: 'Velká cesta',
      kotva: 'jupiter',
      z: ['nasa_voyager2', 'nasa_voyager1'],
      r: [
        R('Koncem sedmdesátých let se obří planety seřadily tak, jak se to stává zhruba jednou za sto sedmdesát šest let.', 'let:jupiter,r=60|drahy:3'),
        R('Sonda mohla využít gravitaci jedné planety, aby ji vymrštila k další, jako kulečníková koule od mantinelu.'),
        R('Voyager dva toho využil naplno. Navštívil Jupiter, Saturn, Uran i Neptun a dodnes je jedinou sondou, která byla u Uranu a Neptunu.'),
        R('Voyager jedna letěl kratší cestou kolem Jupiteru a Saturnu. Cestou objevily sopky na Io, prstence Jupiteru a později i gejzíry na Tritonu.'),
      ],
    },
    {
      id: 'voyager.tecka',
      nazev: 'Bledě modrá tečka',
      kotva: 'konec',
      z: ['nasa_tecka', 'nasa_voyager_faq'],
      r: [
        R('Na Valentýna roku tisíc devět set devadesát se Voyager jedna naposledy ohlédl. Ze vzdálenosti šesti miliard kilometrů vyfotil Zemi.', 'skok:sun,r=8000|uhel:200,10|drahy:3|foto:tecka'),
        R('Na snímku je Země jen nepatrná tečka v paprsku rozptýleného slunečního světla.'),
        R('Astronom Carl Sagan, který si ten snímek vyžádal, pak napsal, že na tom smítku žil každý, koho kdy kdo z nás miloval, každý král i každé dítě.'),
        R('Hned potom kamery Voyageru navždy vypnuli, aby šetřily energii pro přístroje, které měly měřit mezihvězdný prostor.', 'foto:zavri'),
      ],
    },
    {
      id: 'voyager.signal',
      nazev: 'Telefon na konec světa',
      kotva: 'konec',
      z: ['nasa_voyager_fs', 'horizons_voyager', 'nasa_voyager_faq'],
      r: [
        R('Voyager vysílá zhruba dvacetiwattovým vysílačem, jako slabá žárovka.', 'skok:sun,r=6000|uhel:260,20|drahy:2'),
        R('Než jeho signál doletí k Zemi, je tak slabý, že ho zachytí jen obří antény sítě Deep Space Network v Kalifornii, ve Španělsku a v Austrálii.'),
        R('Když dnes pošleme Voyageru jedna povel, jeho odpověď k nám dorazí až za dva dny: den tam a den zpátky.'),
        R('A čas běží. Radioizotopové zdroje sond dávají každý rok o čtyři watty méně, inženýři postupně vypínají přístroje i topení. Spojení s nimi nejspíš vydrží zhruba do roku dva tisíce třicet šest.'),
      ],
    },
    {
      id: 'voyager.deska',
      nazev: 'Zlatá deska',
      kotva: 'konec',
      z: ['nasa_zlata_deska'],
      r: [
        R('Obě sondy vezou pozlacenou měděnou desku, gramofonovou desku pro případné mimozemšťany.', 'skok:neptune,r=900|toc:on'),
        R('Je na ní pozdrav v padesáti pěti jazycích, hudba z různých kultur a dob, sto patnáct obrázků a zvuky Země: příboj, vítr, hrom, ptáci i velryby.'),
        R('Na obalu je návod, jak desku přehrát, a mapa, podle které by šlo zjistit, odkud sondy přiletěly.'),
        R('Je to láhev se vzkazem hozená do kosmického oceánu. Možná ji nikdy nikdo nenajde. Ale vypovídá o nás víc než mnoho knih.'),
      ],
    },
    {
      id: 'voyager.hranice',
      nazev: 'Kde končí Sluneční soustava',
      kotva: 'konec',
      z: ['nasa_voyager1', 'nasa_voyager2', 'nasa_ss_facts', 'nasa_voyager_faq'],
      r: [
        R('Sluneční vítr vyfukuje kolem Slunce obří bublinu, heliosféru. Její okraj překročil Voyager jedna v srpnu dva tisíce dvanáct a Voyager dva v listopadu dva tisíce osmnáct.', 'skok:sun,r=40000|uhel:250,25|drahy:1'),
        R('Od té doby jsou v mezihvězdném prostoru. Z dosahu Slunce ale ještě neodletěly. Daleko za nimi leží Oortův oblak ledových těles, který sahá možná až do vzdálenosti jednoho a půl světelného roku.'),
        R('Za zhruba třicet osm tisíc let se Voyager jedna přiblíží k nenápadné hvězdě v souhvězdí Malé medvědice. I tehdy ale bude od ní dál než jeden a půl světelného roku.'),
        R('Hvězdy jsou tak daleko, že i nejrychlejší stroje, jaké jsme kdy postavili, k nim letí desítky tisíc let.'),
      ],
    },
  ],
  u: {
    jupiter: 'Voyagery proletěly kolem Jupiteru v roce tisíc devět set sedmdesát devět.',
    saturn: 'K Saturnu dorazil Voyager jedna v roce tisíc devět set osmdesát a Voyager dva o rok později.',
    uran: 'Voyager dva proletěl kolem Uranu v lednu tisíc devět set osmdesát šest.',
    neptun: 'Neptun byl v roce tisíc devět set osmdesát devět poslední planetou, kterou Voyager dva navštívil.',
  },
  zu: { jupiter: ['nasa_voyager1'], saturn: ['nasa_voyager1', 'nasa_voyager2'], uran: ['nasa_voyager2'], neptun: ['nasa_voyager2'] },
  kviz: [
    { q: 'Kdy odstartovaly sondy Voyager?', a: ['V roce tisíc devět set sedmdesát sedm', 'V roce dva tisíce', 'V roce tisíc devět set šedesát devět'], ok: 0, vysv: 'Oba Voyagery odstartovaly v létě tisíc devět set sedmdesát sedm a letí dodnes.', z: ['nasa_voyager1'] },
    { q: 'Která sonda jako jediná navštívila Uran a Neptun?', a: ['Voyager dva', 'Cassini', 'New Horizons'], ok: 0, vysv: 'Voyager dva je dodnes jedinou sondou, která byla u Uranu i u Neptunu.', z: ['nasa_voyager2'] },
    { q: 'Jak dlouho letí signál od Voyageru jedna k Zemi?', a: ['Asi minutu', 'Asi hodinu', 'Přes den'], ok: 2, vysv: 'Voyager jedna je dál než jeden světelný den, takže jeho signál k nám letí přes čtyřiadvacet hodin.', z: ['horizons_voyager'] },
    { q: 'Co je na Zlaté desce Voyagerů?', a: ['Pozdravy, hudba a zvuky Země', 'Plány sondy', 'Fotky astronautů'], ok: 0, vysv: 'Deska nese pozdravy v padesáti pěti jazycích, hudbu, obrázky a zvuky Země.', z: ['nasa_zlata_deska'] },
  ],
  finale: [
    {
      z: ['nasa_voyager1'],
      r: [
        R('Dvě malé sondy, starší než většina lidí, kteří je dnes řídí, pořád letí a pořád posílají zprávy.', 'skok:sun,r=3000|uhel:220,15|drahy:2'),
        R('Až se jednou odmlčí, poletí dál jako tiší poslové s naší deskou. Díky za cestu na konec Sluneční soustavy.'),
      ],
    },
    {
      z: ['nasa_tecka'],
      r: [
        R('Bledě modrá tečka, zlatá deska a signál, který letí celý den.', 'let:earth,r=6|toc:on'),
        R('Voyagery nám ukázaly, jak malí jsme, a zároveň jak daleko přesto dokážeme dosáhnout. Na shledanou u další výpravy.'),
      ],
    },
  ],
  zaver: 'Voyager 1 je dnes dál než jeden světelný den a pořád volá domů.',
};

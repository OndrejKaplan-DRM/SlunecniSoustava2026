// Téma 2: Jak to všechno začalo – zhroucení oblaku, disk, sněžná čára a dva druhy planet, Theia a Měsíc, voda, výlet o 4 miliardy let.
// Hypotézy jsou v textu výslovně označené (nejspíš, možná, zatím nevíme).
const R = (t, a, x) => Object.assign({ t }, a ? { a } : {}, x || {});

export default {
  id: 'vznik',
  nazev: 'Jak to všechno začalo',
  pro: 'vsichni',
  popis: 'Jak se z oblaku prachu stalo Slunce a planety, proč jsou planety dvojího druhu, jak vznikl Měsíc a odkud se vzala voda.',
  uvody: [
    {
      z: ['spaceplace_vznik'],
      r: [
        R('Před čtyřmi a půl miliardami let tu nebylo nic z toho, co znáš. Žádné Slunce, žádná Země, žádný Měsíc.', 'skok:sun,r=900|cas:1|drahy:2|popisky:0|uhel:40,35'),
        R('Jen obrovský studený oblak plynu a prachu.'),
        R('Dnes se vrátíme do té doby a podíváme se, jak se z oblaku stala naše Sluneční soustava. Některé věci víme jistě, jiné jsou zatím jen dobré odhady. Vždycky ti řeknu, co je co.'),
      ],
    },
    {
      z: ['kruijer2017'],
      r: [
        R('Co myslíš, jak dlouho trvá postavit planetu?', 'skok:jupiter,r=12|cas:1|drahy:2|popisky:0|toc:on'),
        R('Odpověď tě možná překvapí. Jádro Jupiteru bylo nejspíš hotové dřív, než se vůbec začala slepovat Země.'),
        R('Pojďme se podívat, jak se z oblaku prachu staví celé světy.', 'let:sun,r=40'),
      ],
    },
  ],
  hloubky: [
    {
      id: 'vznik.mlhovina',
      nazev: 'Oblak, který se zhroutil',
      kotva: 'slunce',
      z: ['spaceplace_vznik', 'connelly2012', 'alma_hltau'],
      r: [
        R('Všechno začalo v oblaku chladného plynu a prachu, v dávné mlhovině.', 'let:sun,r=60|toc:on'),
        R('Možná do něj narazila tlaková vlna z vybuchlé hvězdy, a oblak se začal hroutit vlastní vahou.'),
        R('Jak se smršťoval, točil se čím dál rychleji, podobně jako krasobruslařka, když přitáhne paže. Uprostřed vznikla horká koule, budoucí Slunce, a kolem ní plochý disk.'),
        R('Slunce spolklo přes devadesát devět procent veškerého materiálu. Z toho, co zbylo v disku, vzniklo všechno ostatní: planety, měsíce, planetky i komety.', 'drahy:4'),
        R('Nejstarší pevné kousky z té doby máme dodnes. Jsou to drobná zrnka v meteoritech, stará čtyři miliardy a pět set šedesát sedm milionů let.'),
        R('A podobné disky dnes vidíme kolem mladých hvězd v jiných částech Galaxie. Dalekohledy v nich pozorují i mezery, které si tam nejspíš vyhloubily rodící se planety.', 'drahy:2'),
      ],
    },
    {
      id: 'vznik.snezna',
      nazev: 'Proč jsou planety dvojího druhu',
      kotva: 'pas',
      z: ['spaceplace_vznik', 'nasa_ss_facts'],
      r: [
        R('Podívej se, jak jsou planety rozdělené. Blízko Slunce čtyři malé kamenné, daleko čtyři obři z plynu a ledu. Proč zrovna tak?', 'let:sun,r=1500|uhel:20,60|drahy:3|popisky:1'),
        R('V mladém disku bylo blízko Slunce takové horko, že se tam udržely jen kovy a horniny.'),
        R('Dál od Slunce, zhruba tam, kde je dnes pás planetek, byla ale taková zima, že mohl zmrznout i vodní led. Tomu místu se říká sněžná čára.'),
        R('Za ní bylo pevného materiálu mnohem víc. Zárodky planet tam rychle vyrostly tak velké, že začaly k sobě strhávat i okolní plyn. Tak vznikli obři.'),
        R('Malé kamenné planety blízko Slunce rostly mnohem pomaleji. Slepovaly se ze srážek kamenných těles desítky milionů let.', 'popisky:0'),
      ],
    },
    {
      id: 'vznik.theia',
      nazev: 'Srážka, ze které vznikl Měsíc',
      kotva: 'mesic',
      z: ['nasa_mesic'],
      r: [
        R('Mladá Země neměla Měsíc. Pak do ní nejspíš narazilo těleso velké asi jako Mars. Vědci mu říkají Theia.', 'let:earth,r=30'),
        R('Srážka roztavila povrch obou těles a do vesmíru vymrštila obrovské množství žhavého materiálu. Z něj se slepil Měsíc.', 'let:moon,r=5'),
        R('Napovídá tomu i to, že horniny, které přivezli astronauti Apolla, jsou svým složením nápadně podobné zemskému plášti.'),
        R('Mladý Měsíc byl zpočátku celý roztavený. Podle NASA trvalo zhruba sto milionů let, než ten oceán magmatu ztuhl.'),
        R('A byl mnohem blíž než dnes. Na obloze mladé Země vypadal mnohem větší a jeho slapy zvedaly obrovský příliv.'),
      ],
    },
    {
      id: 'vznik.voda',
      nazev: 'Odkud se vzala voda?',
      kotva: 'zeme',
      z: ['esa_rosetta_voda', 'piani2020'],
      r: [
        R('Země vznikla blízko Slunce, kde bylo na led příliš teplo. Odkud se tedy vzaly oceány?', 'let:earth,r=3|toc:on'),
        R('Nejčastější odpověď zní: vodu přinesly planetky ze vzdálenějších částí soustavy, kde se led udržel. Voda v některých meteoritech má totiž podobné složení jako voda v našich oceánech.'),
        R('Komety byly dlouho hlavním podezřelým. Jenže u většiny změřených komet, třeba u komety, kterou zkoumala sonda Rosetta, se složení vody od té pozemské liší.'),
        R('A možná část vody měla Země už od začátku, uzavřenou v horninách, ze kterých vyrostla. Celý příběh zatím uzavřený není.'),
      ],
    },
    {
      id: 'vznik.pout',
      nazev: 'Výlet o čtyři miliardy let zpátky',
      kotva: 'mars',
      z: ['nasa_mars', 'gough1981', 'nasa_mesic', 'iess_prstence', 'nasa_kyslik'],
      r: [
        R('Teď si představ, že bychom se vrátili o čtyři miliardy let. Co bychom viděli jinak?', 'let:mars,r=3|toc:on'),
        R('Slunce by svítilo asi o čtvrtinu slaběji než dnes. Přesto po Marsu nejspíš tekly řeky a v kráterech stála jezera, protože měl hustší atmosféru.'),
        R('Na Zemi by se nedalo dýchat. Kyslík se v atmosféře začal hromadit až o mnoho set milionů let později, díky drobným sinicím v oceánech.', 'let:earth,r=4'),
        R('Měsíc by visel na obloze blíž a větší a dny by byly kratší, protože se Země točila rychleji.'),
        R('Do planet by pořád narážely zbytky ze stavby soustavy. Krátery na Měsíci nám o tom vyprávějí dodnes.'),
        R('A Saturn? Pokud jsou jeho prstence opravdu mladé, ještě by je neměl.', 'let:saturn,r=6'),
      ],
    },
  ],
  u: {
    merkur: 'Merkur má na svou velikost obrovské železné jádro. Možná kdysi přišel o velkou část pláště při dávné srážce.',
    venuse: 'Venuše možná kdysi měla oceány. Slunce ale pomalu sílilo, voda se odpařila a unikla do vesmíru. Jistě to zatím nevíme.',
    jupiter: 'Jupiter je nejspíš nejstarší planeta. Jeho jádro mohlo vyrůst už během prvního milionu let.',
    neptun: 'Uran a Neptun možná vznikly blíž ke Slunci a teprve později se odstěhovaly ven. Je to zatím hypotéza, ale vysvětluje několik záhad.',
  },
  zu: { merkur: ['messenger_jadro'], venuse: ['nasa_venuse'], jupiter: ['kruijer2017'], neptun: ['nice2005'] },
  kviz: [
    { q: 'Kolik let je Sluneční soustavě?', a: ['Asi šest tisíc', 'Asi čtyři a půl miliardy', 'Asi čtrnáct miliard'], ok: 1, vysv: 'Nejstarší zrnka v meteoritech jsou stará čtyři a půl miliardy let. Čtrnáct miliard let je zhruba stáří celého vesmíru.', z: ['connelly2012'] },
    { q: 'Proč jsou planety blízko Slunce kamenné?', a: ['Bylo tam moc horko na led a plyn', 'Slunce k sobě přitáhlo kamení', 'Obři kamení odfoukli dovnitř'], ok: 0, vysv: 'V horké části disku se udržely jen kovy a horniny. Led a plyn přežily až dál od Slunce, kde vyrostli obři.', z: ['spaceplace_vznik'] },
    { q: 'Jak nejspíš vznikl náš Měsíc?', a: ['Ze srážky Země s velkým tělesem', 'Země ho cestou zachytila', 'Odtrhl se od rychle rotující Země'], ok: 0, vysv: 'Nejvíc důkazů mluví pro obří srážku s tělesem velikosti Marsu. Říkáme mu Theia.', z: ['nasa_mesic'] },
    { q: 'Odkud se nejspíš vzala voda v pozemských oceánech?', a: ['Hlavně z planetek', 'Jen z komet', 'Ze Slunce'], ok: 0, vysv: 'Voda v některých meteoritech má podobné složení jako ta pozemská. Komety přispěly nejspíš jen menší částí.', z: ['esa_rosetta_voda'] },
  ],
  finale: [
    {
      z: ['spaceplace_vznik'],
      r: [
        R('Až budeš příště držet v ruce kámen, vzpomeň si, že jeho atomy byly kdysi součástí oblaku, ze kterého se zrodilo Slunce.', 'let:earth,r=5|toc:on'),
        R('Sluneční soustava je stará, ale pořád se mění. A spoustu otázek o jejím dětství ještě nikdo nezodpověděl. Možná na některou odpovíš právě ty.'),
      ],
    },
    {
      z: ['spaceplace_vznik'],
      r: [
        R('Z oblaku prachu vzniklo Slunce, kamenné planety, obři i Měsíc. Trvalo to desítky milionů let.', 'let:sun,r=400|toc:on|drahy:2'),
        R('A skoro každá planeta si z té doby nese nějakou jizvu. Díky za společný výlet do minulosti.'),
      ],
    },
  ],
  zaver: 'Ze stejného oblaku vzniklo Slunce, Země i atomy v tvém těle.',
};

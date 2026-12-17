// Téma 1: Hvězda jménem Slunce – nitro, pouť fotonu, skvrny a erupce, filtry, život a smrt hvězdy, barva Slunce.
const R = (t, a, x) => Object.assign({ t }, a ? { a } : {}, x || {});

export default {
  id: 'slunce',
  nazev: 'Hvězda jménem Slunce',
  pro: 'vsichni',
  popis: 'Jak Slunce svítí, proč je jeho povrch chladnější než koróna, kolik let putuje světlo z jádra a co se Slunci stane za pět miliard let.',
  bezJadra: ['slunce'],
  uvody: [
    {
      z: ['nasa_slunce'],
      r: [
        R('Ahoj, jsem tvoje průvodkyně. Dnes poletíme za nejobyčejnější a zároveň nejdůležitější hvězdou, jakou známe.', 'skok:earth,r=3|cas:1|drahy:0|popisky:0'),
        R('Ráno vychází, večer zapadá a bereme ji jako samozřejmost. Jenže světlo, které ti teď svítí do očí, má za sebou cestu mnohem delší, než si většina lidí myslí.'),
        R('Pojďme ji projít celou, od jádra Slunce až k tobě.', 'let:sun,r=6'),
      ],
    },
    {
      z: ['nasa_slunce'],
      r: [
        R('Představ si kouli žhavého plynu, do které by se vešlo přes milion Zemí.', 'skok:sun,r=9|cas:1|drahy:0|popisky:0|toc:on'),
        R('Na povrchu má pět a půl tisíce stupňů, ale řídký plyn nad ním, koróna, má přes milion. Proč je to tak, zatím nikdo přesně neví.'),
        R('Dnes se na tu záhadnou hvězdu podíváme zblízka, v různých filtrech a nakonec i z povrchu Země při západu.', 'vys:5'),
      ],
    },
  ],
  hloubky: [
    {
      id: 'slunce.foton',
      nazev: 'Pouť fotonu',
      kotva: 'slunce',
      z: ['nasa_slunce', 'nssdc_slunce'],
      r: [
        R('Vezmi si jeden jediný foton, kousíček světla. Narodí se v jádru Slunce, kde je teplota patnáct milionů stupňů a hmota je hustší než olovo.', 'let:sun,r=3|filtr:0'),
        R('Hned narazí do nejbližší částice a odrazí se náhodným směrem. Pak znovu, a znovu. Je to jako probíjet se nekonečným davem lidí se zavázanýma očima.'),
        R('Podle NASA trvá světelné energii zhruba sto sedmdesát tisíc let, než se z jádra takhle prodere až k vrstvě, kde ji převezme vřící plyn a vynese ji na povrch.'),
        R('Energie, která tě dnes hřeje na tváři, se tedy v jádru Slunce uvolnila v době, kdy po Evropě chodili mamuti.'),
        R('A teprve pak přijde ta krátká část cesty: z povrchu k Zemi doletí světlo za pouhých osm minut a dvacet sekund.', 'let:earth,r=40'),
      ],
    },
    {
      id: 'slunce.skvrny',
      nazev: 'Skvrny, protuberance a erupce',
      kotva: 'slunce',
      z: ['nasa_slunce', 'nasa_max2024', 'silso'],
      r: [
        R('Podívej se na tmavé skvrny na povrchu. Nejsou to díry, jsou to místa, kde silné magnetické pole brzdí přísun tepla zevnitř.', 'let:sun,r=2.2|filtr:0|cas:5'),
        R('Skvrna je o tisíc až dva tisíce stupňů chladnější než okolí, proto se zdá tmavá. Kdyby ale jedna samotná visela na noční obloze, zářila by jasněji než úplněk.'),
        R('Počet skvrn kolísá v jedenáctiletém cyklu. Vrcholu toho současného dosáhlo Slunce na přelomu let dva tisíce dvacet čtyři a dva tisíce dvacet pět.'),
        R('Nejvíc skvrn za celý cyklus napočítali astronomové v srpnu dva tisíce dvacet čtyři. Vrátím teď čas právě tam a přiblížím největší skupinu.', 'datum:2024-08-08|cas:stop|skvrna:0,r=0.6'),
        R('Tmavý střed skvrny se jmenuje umbra a světlejší vláknitý lem kolem ní penumbra. Největší skvrny bývají větší než celá Země.', 'vys:0.25'),
        R('Teď přepnu filtr na vodíkovou čáru H alfa. Na okraji Slunce uvidíš protuberance: obří smyčky plazmatu, které drží magnetické pole.', 'filtr:1|vys:1.4'),
        R('Když se takové pole náhle přepojí, vzplane erupce. Je to nejmohutnější výbuch ve Sluneční soustavě, s energií miliard vodíkových bomb.', 'filtr:2', { po: 'filtr:0|cas:ted' }),
      ],
    },
    {
      id: 'slunce.filtry',
      nazev: 'Slunce v jiném světle',
      kotva: 'slunce',
      z: ['nasa_slunce', 'parker_2024'],
      r: [
        R('V obyčejném světle vidíme fotosféru, viditelný povrch Slunce s teplotou kolem pěti a půl tisíce stupňů.', 'let:sun,r=4|filtr:0'),
        R('Ve filtru H alfa se ukáže vrstva nad ní, chromosféra, s protuberancemi na okraji.', 'filtr:1'),
        R('A v extrémně krátkém ultrafialovém světle vystoupí koróna: řídký plyn rozpálený na milion i víc stupňů, propletený magnetickými smyčkami.', 'filtr:2'),
        R('Proč je koróna víc než stokrát žhavější než povrch pod ní, je jedna z velkých záhad astronomie. Proto k ní NASA poslala sondu Parker Solar Probe.'),
        R('Na Štědrý den roku dva tisíce dvacet čtyři prolétla jen šest milionů kilometrů nad povrchem Slunce rychlostí sedm set tisíc kilometrů za hodinu. Rychleji se ještě žádný lidský výrobek nepohyboval.', null, {
          s: 'Na Štědrý den roku dva tisíce dvacet čtyři prolétla jen šest milionů kilometrů nad povrchem Slunce rychlostí skoro sedm set tisíc kilometrů za hodinu. Rychleji se ještě žádný lidský výrobek nepohyboval.',
          t: 'Na Štědrý den roku dva tisíce dvacet čtyři prolétla jen šest milionů kilometrů nad povrchem Slunce rychlostí skoro sedm set tisíc kilometrů za hodinu. Rychleji se ještě žádný lidský výrobek nepohyboval.',
        }),
        R('Pro představu: tou rychlostí by se z Prahy do Brna dalo doletět za necelou sekundu.', 'filtr:0'),
      ],
    },
    {
      id: 'slunce.zivot',
      nazev: 'Život a smrt hvězdy',
      kotva: 'slunce',
      z: ['nasa_slunce', 'gough1981'],
      r: [
        R('Slunce vzniklo před čtyřmi a půl miliardami let z oblaku plynu a prachu, který se zhroutil vlastní vahou.', 'let:sun,r=8|toc:on'),
        R('Od té doby pomalu sílí. Dnes svítí asi o třetinu silněji než v době, kdy na Zemi vznikal život.'),
        R('A za zhruba pět miliard let se v jádru dojde vodík. Slunce se nafoukne v rudého obra a pohltí Merkur, Venuši a možná i Zemi.', 'vys:14'),
        R('Na výbuch supernovy ale nemá dost hmoty. Odhodí své vnější vrstvy do vesmíru jako zářící mlhovinu a zbude z něj bílý trpaslík, žhavá hvězda velká zhruba jako Země.'),
        R('Ten bude miliardy let pomalu chladnout. A ještě jedna věc: skoro všechny těžší atomy v tvém těle, třeba uhlík, kyslík nebo železo, kdysi vznikly v nitru jiných, dávno zaniklých hvězd.'),
      ],
    },
    {
      id: 'slunce.barva',
      nazev: 'Proč je Slunce žluté, když je bílé',
      kotva: 'zeme',
      z: ['nasa_slunce', 'nasa_obloha'],
      r: [
        /* 3.0b: nejdřív z oběžné dráhy bílé Slunce za okrajem Země, po druhé větě trvale žluté a přistání v Praze */
        R('Teď ti ukážu jednu věc, kterou zná každý, a přitom ji vysvětlí málokdo. Přistaneme v Praze, chvíli před západem Slunce.', 'let:earth,r=4|strana:155|bila:1'),
        R('Z vesmíru je Slunce bílé, protože vysílá všechny barvy najednou. Když ale jeho světlo prochází vzduchem, modrou část rozptylují molekuly dusíku a kyslíku do všech stran.', '', { po: 'bila:0|pristat:earth,50.09,14.42,slunce=8,zapad,pohled=sun' }),
        R('Proto je obloha modrá a Slunce v poledne trochu nažloutlé. A teď, nízko nad obzorem, prochází jeho světlo mnohem silnější vrstvou vzduchu.', 'cas:3'),
        R('Modrá a zelená se cestou rozptýlí skoro celá, zbude oranžová a rudá. Západ Slunce je vlastně obloha, ze které někde jinde, daleko na západě, vzniká modré poledne.'),
        R('Na Marsu je to obráceně: přes den je obloha nažloutlá od prachu, ale kolem zapadajícího Slunce se rozzáří namodralá záře. Jemný prach tam totiž rozptyluje světlo jinak než náš vzduch.', 'vzlet'),
      ],
    },
  ],
  u: {
    merkur: 'Z Merkuru je Slunce na obloze dvakrát až třikrát větší než od nás a svítí až desetkrát silněji.',
    mars: 'Z Marsu je Slunce menší: jeho kotouček má jen asi dvě třetiny velikosti, na kterou jsme zvyklí ze Země.',
    jupiter: 'U Jupiteru je sluneční světlo už sedmadvacetkrát slabší než u nás.',
    neptun: 'Z Neptunu je Slunce už jen oslnivá hvězda, kotouček třicetkrát menší, než vidíme my.',
  },
  zu: { merkur: ['nssdc_fs'], mars: ['nssdc_fs'], jupiter: ['nssdc_fs'], neptun: ['nssdc_fs'] },
  kviz: [
    { q: 'Jak dlouho letí sluneční světlo k Zemi?', a: ['Asi osm sekund', 'Asi osm minut', 'Asi osm hodin'], ok: 1, vysv: 'Světlo urazí sto padesát milionů kilometrů za zhruba osm minut a dvacet sekund.', z: ['nasa_slunce'] },
    { q: 'Proč jsou sluneční skvrny tmavé?', a: ['Jsou chladnější než okolí', 'Jsou to díry do nitra Slunce', 'Zakrývá je oblak prachu'], ok: 0, vysv: 'Magnetické pole tam brzdí přísun tepla, takže skvrna je o tisíc až dva tisíce stupňů chladnější než okolí.', z: ['nasa_slunce'] },
    { q: 'Čím jednou skončí naše Slunce?', a: ['Výbuchem supernovy', 'Jako bílý trpaslík', 'Jako černá díra'], ok: 1, vysv: 'Na supernovu nemá Slunce dost hmoty. Nafoukne se v rudého obra, odhodí obal a zbude z něj bílý trpaslík.', z: ['nasa_slunce'] },
    { q: 'Jak dlouho se energie prodírá z jádra Slunce k jeho povrchu?', a: ['Osm minut', 'Asi rok', 'Desítky tisíc let i víc'], ok: 2, vysv: 'Podle NASA zhruba sto sedmdesát tisíc let, protože záření se v hustém nitru neustále odráží.', z: ['nasa_slunce'] },
  ],
  finale: [
    {
      z: ['nasa_slunce'],
      r: [
        R('Tak to je naše Slunce: obyčejná hvězda, která už čtyři a půl miliardy let svítí, ohřívá oceány a pohání vítr i rostliny.', 'let:sun,r=7|filtr:0|toc:on'),
        R('Až dnes večer uvidíš západ, vzpomeň si, že ta oranžová barva je vlastně světlo, ze kterého vzduch cestou vybral modrou a rozházel ji po obloze.'),
        R('Díky za společnou cestu. Brzy zase na viděnou.'),
      ],
    },
    {
      z: ['nasa_slunce'],
      r: [
        R('Každé ráno nás vítá hvězda, ve které se slučují atomy, a světlo, které ji opouští, je starší než lidské dějiny.', 'let:sun,r=7|filtr:0|toc:on'),
        R('Slunce ještě dlouho vydrží. Do té doby nám bude svítit a my se můžeme dívat, jak se na něm rodí a mizí skvrny.'),
        R('Děkuju, že jsi letěl se mnou, a na shledanou u další výpravy.', null, { s: 'Děkuju za pozornost a na shledanou u další výpravy.', t: 'Děkuju za pozornost a na shledanou u další výpravy.' }),
      ],
    },
  ],
  zaver: 'Slunce je obyčejná hvězda, a přesto jediná, bez které bychom tu nebyli.',
};

// Téma 5: Do nitra obrů – sestup do Jupiteru, kovový vodík, rozmazané jádro, ledoví obři, diamantový déšť (hypotéza), má Neptun povrch?
const R = (t, a, x) => Object.assign({ t }, a ? { a } : {}, x || {});

export default {
  id: 'obri',
  nazev: 'Do nitra obrů',
  pro: 'vsichni',
  popis: 'Co bychom zažili při sestupu do Jupiteru, proč obři nemají povrch, co je kovový vodík, a jestli v Neptunu prší diamanty.',
  uvody: [
    {
      z: ['nasa_jupiter_fakta'],
      r: [
        R('Na Jupiteru se nedá přistát. Nemá pevný povrch, na který by šlo postavit nohu.', 'skok:jupiter,r=3|cas:5|drahy:0|popisky:0|toc:on'),
        R('Kdybychom do něj vletěli, padali bychom hustšími a hustšími mraky, až by se plyn kolem nás nepozorovaně změnil v kapalinu.'),
        R('Dnes se pokusíme nahlédnout dovnitř, tam, kam žádná sonda nikdy nedoletěla.'),
      ],
    },
    {
      z: ['nasa_neptun_fakta'],
      r: [
        R('Má Neptun pevný povrch? A co bychom našli v jeho středu?', 'skok:neptune,r=4|cas:5|drahy:0|popisky:0|toc:on'),
        R('Na tyhle otázky nelze odpovědět pohledem. Obří planety jsou zahalené mraky a my jejich nitro poznáváme jen nepřímo, z gravitace, magnetického pole a z pokusů v laboratořích.'),
        R('Pojďme se na ty obry podívat zevnitř.'),
      ],
    },
  ],
  hloubky: [
    {
      id: 'obri.sestup',
      nazev: 'Sestup do Jupiteru',
      kotva: 'jupiter',
      z: ['nasa_jupiter_fakta', 'nasa_galileo_sonda'],
      r: [
        R('Představ si, že se spouštíme do Jupiteru. Nahoře jsou mraky z čpavkových krystalků, bílé a béžové pruhy, které vidíme dalekohledem.', 'let:jupiter,r=1.6|toc:on'),
        R('Hlouběji jsou mraky z jiných látek a tlak rychle roste. V roce tisíc devět set devadesát pět se sem spustilo pouzdro sondy Galileo. Vydrželo vysílat necelou hodinu, než ho rozdrtil tlak a horko.'),
        R('Ještě hlouběji je plyn tak stlačený, že se z něj stává kapalina. Žádná hladina tu ale není, jen plynulý přechod, jako když se mlha pomalu mění v moře.'),
        R('Zhruba v polovině cesty ke středu je tlak tak obrovský, že z atomů vodíku jsou vymačkané elektrony. Vodík se chová jako tekutý kov a vede elektrický proud.'),
        R('Právě tenhle točící se kovový oceán vyrábí obří magnetické pole Jupiteru.'),
      ],
    },
    {
      id: 'obri.jadro',
      nazev: 'Rozmazané jádro',
      kotva: 'jupiter',
      z: ['wahl2017', 'nasa_juno'],
      r: [
        R('Dlouho se myslelo, že uprostřed Jupiteru je malé pevné jádro z kamene a ledu, jako pecka v třešni.', 'let:jupiter,r=5|toc:on'),
        R('Sonda Juno, která krouží kolem Jupiteru od roku dva tisíce šestnáct, ale změřila jeho gravitaci velice přesně. A ukázalo se něco jiného.'),
        R('Jádro je nejspíš rozmazané: těžké prvky se mísí s vodíkem a heliem do velké vzdálenosti od středu. Žádná ostrá hranice tam není.'),
        R('Jak takové jádro vzniklo, zatím nevíme. Možná do mladého Jupiteru kdysi narazilo velké těleso a jeho nitro promíchalo.'),
      ],
    },
    {
      id: 'obri.ledovi',
      nazev: 'Ledoví obři',
      kotva: 'uran',
      z: ['nasa_neptun_fakta', 'nasa_uran'],
      r: [
        R('Uran a Neptun jsou jiní než Jupiter a Saturn. Astronomové jim říkají ledoví obři.', 'let:neptune,r=4|toc:on'),
        R('Většinu jejich hmotnosti netvoří vodík, ale horká hustá kapalina z vody, metanu a čpavku. Ten led jsou tedy vlastně látky, které by na Zemi byly ledem, tady jsou ale horké a stlačené.'),
        R('Pevný povrch Neptun nemá. Jeho atmosféra jde hluboko dolů a plynule se mísí s tou kapalinou.'),
        R('Úplně uprostřed je podle NASA pevné jádro z kamene a ledu, zhruba tak hmotné jako celá Země.'),
      ],
    },
    {
      id: 'obri.diamanty',
      nazev: 'Prší v Neptunu diamanty?',
      kotva: 'neptun',
      z: ['kraus2017', 'nasa_neptun_fakta'],
      r: [
        R('Teď jedna z nejpodivuhodnějších hypotéz astronomie. Hluboko v Uranu a Neptunu by mohly pršet diamanty.', 'let:neptune,r=3|toc:on'),
        R('Metan obsahuje uhlík. Pod obrovským tlakem by se z něj mohl uvolnit a slisovat do krystalků diamantu, které by pomalu klesaly dolů k jádru.'),
        R('V roce dva tisíce sedmnáct vědci tenhle tlak na okamžik napodobili v laboratoři silnými lasery a malinké diamanty skutečně vznikly.'),
        R('Jestli opravdu prší i v Neptunu, nevíme. Ale představa diamantového deště v temné modré hlubině je docela úžasná.'),
      ],
    },
    {
      id: 'obri.bour',
      nazev: 'Bouře, které nekončí',
      kotva: 'saturn',
      z: ['nasa_jupiter', 'nasa_saturn', 'nasa_neptun'],
      r: [
        R('Obři mají nejdivočejší počasí ve Sluneční soustavě. Nemají totiž povrch, který by vítr brzdil.', 'let:saturn,r=4|uhel:0,70|toc:on'),
        R('Na severním pólu Saturnu se točí obří šestiúhelník z mraků. Každá jeho strana je delší než průměr Země.'),
        R('Velká rudá skvrna na Jupiteru je bouře, kterou lidé sledují nejméně sto padesát let.', 'let:jupiter,r=3|nad:jupiter,-21.4,-89.3,r=2.6,den'),
        R('A na Neptunu, přestože je od Slunce tak daleko, foukají nejrychlejší větry ze všech planet, přes dva tisíce kilometrů za hodinu. Odkud berou tolik energie, je stále záhadou.', 'let:neptune,r=4'),
      ],
    },
  ],
  u: {
    zeme: 'Země má pevné jádro ze železa a niklu. U obřích planet nic tak ostrého nejspíš není.',
    jupiter: 'Do Jupiteru by se vešlo asi tisíc Zemí.',
    saturn: 'Saturn je ze všech planet nejřidší. Jeho průměrná hustota je menší než hustota vody.',
  },
  zu: { zeme: ['nasa_zeme'], jupiter: ['nasa_jupiter_fakta'], saturn: ['nasa_saturn'] },
  kviz: [
    { q: 'Má Jupiter pevný povrch?', a: ['Ano, kamenný', 'Ne, plyn plynule přechází v kapalinu', 'Ano, ledový'], ok: 1, vysv: 'Jupiter nemá žádný povrch. Plyn se s hloubkou stlačuje, až se z něj plynule stane kapalina.', z: ['nasa_jupiter_fakta'] },
    { q: 'Co vyrábí obří magnetické pole Jupiteru?', a: ['Kovový vodík v jeho nitru', 'Jeho měsíce', 'Sluneční vítr'], ok: 0, vysv: 'Hluboko v Jupiteru se vodík chová jako tekutý kov a jeho proudění vyrábí magnetické pole.', z: ['nasa_jupiter_fakta'] },
    { q: 'Proč se Uranu a Neptunu říká ledoví obři?', a: ['Jsou celí zmrzlí', 'Většinu tvoří voda, metan a čpavek', 'Mají ledové prstence'], ok: 1, vysv: 'Většinu jejich hmotnosti tvoří horká hustá kapalina z vody, metanu a čpavku. Ledem by tyto látky byly na Zemi.', z: ['nasa_neptun_fakta'] },
    { q: 'Co vědci vytvořili v laboratoři, aby ověřili déšť v Neptunu?', a: ['Malinké diamanty', 'Kapky metanu', 'Kousky železa'], ok: 0, vysv: 'Silnými lasery na okamžik napodobili tlak v nitru ledových obrů a vznikly drobné diamanty.', z: ['kraus2017'] },
  ],
  finale: [
    {
      z: ['nasa_juno'],
      r: [
        R('Obři jsou světy bez povrchu, s kovovými oceány, rozmazanými jádry a možná i diamantovým deštěm.', 'let:jupiter,r=8|toc:on'),
        R('Většinu z toho jsme se dozvěděli jen nepřímo, z gravitace a pokusů. Kdo ví, co ještě ukáže další sonda. Díky za společný sestup.'),
      ],
    },
    {
      z: ['nasa_neptun_fakta'],
      r: [
        R('Neptun nemá pevný povrch a v jeho středu je kamenné jádro hmotné jako Země. Jupiter má místo povrchu oceán kovového vodíku.', 'let:neptune,r=7|toc:on'),
        R('Je to svět tak cizí, že ho můžeme poznávat jen fyzikou. Na shledanou u další výpravy.'),
      ],
    },
  ],
  zaver: 'Obři nemají povrch; uvnitř je kovový vodík, horký led a možná diamantový déšť.',
};

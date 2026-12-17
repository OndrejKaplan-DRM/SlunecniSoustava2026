// Téma 10: Srdce Galaxie – co je černá díra, Sagittarius A*, hvězda S2 a Nobelova cena 2020, pád do černé díry, světlo v pasti.
// Čísla: Sgr A* asi 4 miliony Sluncí a 27 000 světelných let (ESO eso2208), S2 v květnu 2018 skoro 3 % rychlosti světla (ESO eso1825).
// Schwarzschildův poloměr Země 8,9 mm, Slunce 2,95 km (r = 2GM/c², počítáno z konstant v katalogu).
const R = (t, a, x) => Object.assign({ t }, a ? { a } : {}, x || {});

export default {
  id: 'cernadira',
  nazev: 'Srdce Galaxie',
  pro: 'vsichni',
  popis: 'Co je černá díra, jak jsme vyfotili tu uprostřed naší Galaxie, co by se stalo při pádu dovnitř a co o černých dírách zatím nevíme.',
  uvody: [
    {
      z: ['eso_sgra'],
      r: [
        R('Uprostřed naší Galaxie, dvacet sedm tisíc světelných let od nás, je místo, odkud nevede cesta zpátky.', 'skok:sun,r=3000|uhel:273,6|souhvezdi:1|drahy:0|popisky:0'),
        R('Je tam černá díra, čtyři milionkrát hmotnější než Slunce. Leží v souhvězdí Střelce a astronomové jí říkají Sagittarius A s hvězdičkou.'),
        R('Dnes se k ní vydáme, aspoň v myšlenkách. A podíváme se, co by se stalo, kdybychom se k ní přiblížili příliš.'),
      ],
    },
    {
      z: ['nasa_cerne_diry'],
      r: [
        R('Co kdybychom vzali celou Zemi, se všemi horami a oceány, a stlačili ji do kuličky velké jako skleněná kulička na hraní?', 'skok:earth,r=4|cas:1|drahy:0|popisky:0|toc:on'),
        R('Z takové kuličky by neuniklo ani světlo. Země by se stala černou dírou.'),
        R('Dnes zjistíme, co přesně černá díra je, kde je ta nejbližší obří a co se děje na jejím okraji.'),
      ],
    },
  ],
  hloubky: [
    {
      id: 'cd.co',
      nazev: 'Co je černá díra',
      kotva: 'konec',
      z: ['nasa_cerne_diry', 'nssdc_fs'],
      r: [
        R('Když vyhodíš kámen, spadne zpátky. Kdybys ho ale hodil rychlostí přes jedenáct kilometrů za sekundu, Zemi by navždy unikl. Tomu se říká úniková rychlost.', 'skok:earth,r=6|toc:on', {
          s: 'Vyhozený kámen spadne zpátky. Kdyby ale letěl rychlostí přes jedenáct kilometrů za sekundu, Zemi by navždy unikl. Tomu se říká úniková rychlost.',
          t: 'Vyhozený kámen spadne zpátky. Kdyby ale letěl rychlostí přes jedenáct kilometrů za sekundu, Zemi by navždy unikl. Tomu se říká úniková rychlost.',
        }),
        R('Čím je těleso hmotnější a menší, tím vyšší je úniková rychlost. Černá díra je tak hustá, že by únikovou rychlost potřebovala vyšší než rychlost světla. A nic ve vesmíru rychleji neletí.'),
        R('Hranice, odkud už nic neunikne, se jmenuje horizont událostí. Není to žádný povrch. Je to jen místo v prostoru, za kterým už každá cesta vede jen dovnitř.'),
        R('Naše Slunce by se muselo stlačit do koule o průměru asi šesti kilometrů. Na to ale nemá dost hmoty, a tak se černou dírou nikdy nestane.'),
      ],
    },
    {
      id: 'cd.sgra',
      nazev: 'Sagittarius A hvězdička',
      kotva: 'konec',
      z: ['eso_sgra', 'eso_s2', 'eso_s2b', 'nobel2020'],
      r: [
        R('Jak víme, že uprostřed Galaxie je černá díra, když ji nevidíme? Podle hvězd, které kolem ní krouží.', 'skok:sun,r=3000|uhel:273,6|souhvezdi:1'),
        R('Astronomové desítky let sledovali hvězdu jménem S dva. Oběhne neviditelné centrum za šestnáct let a v nejbližším bodě se řítí rychlostí skoro tří procent rychlosti světla.'),
        R('Z její dráhy vyplývá, že v tom malém prostoru je schovaná hmota čtyř milionů Sluncí. Nic jiného než černá díra by tam nemohlo být.'),
        R('Za tento objev dostali v roce dva tisíce dvacet Reinhard Genzel a Andrea Ghez Nobelovu cenu za fyziku.'),
        R('A v květnu dva tisíce dvacet dva ukázal dalekohled Event Horizon Telescope první obrázek jejího stínu: zářící prstýnek světla ohnutého gravitací. Na naší obloze je tak malý jako kobliha položená na Měsíci.', 'foto:sgra'),
      ],
    },
    {
      id: 'cd.pad',
      nazev: 'Co by se stalo při pádu',
      kotva: 'konec',
      z: ['nasa_cerne_diry', 'eso_sgra'],
      r: [
        R('Představ si, že padáš k černé díře. Co zažiješ, záleží hlavně na její velikosti.', 'skok:sun,r=3000|uhel:273,6'),
        R('U malé černé díry, hmotné jako pár Sluncí, by tě gravitace táhla za nohy mnohem silněji než za hlavu. Ještě před horizontem by tě protáhla jako špagetu. Fyzikové tomu opravdu říkají špagetizace.'),
        R('U obří černé díry, jako je ta v srdci Galaxie, je to jinak. Rozdíl mezi hlavou a nohama by byl tak malý, že bys horizontem proletěl, aniž bys v tu chvíli cokoli ucítil.', null, {
          s: 'U obří černé díry, jako je ta v srdci Galaxie, je to jinak. Rozdíl mezi hlavou a nohama by byl tak malý, že by se horizont dal proletět, aniž by člověk v tu chvíli cokoli ucítil.',
          t: 'U obří černé díry, jako je ta v srdci Galaxie, je to jinak. Rozdíl mezi hlavou a nohama by byl tak malý, že by se horizont dal proletět, aniž by člověk v tu chvíli cokoli ucítil.',
        }),
        R('Přátelé, kteří by zůstali daleko, by ale viděli něco podivného: tvůj pád by se jim zdál čím dál pomalejší a tvůj obraz čím dál rudější a slabší, až by úplně zmizel.'),
        R('A uvnitř? Všechny cesty by vedly ke středu. Co se děje úplně uprostřed, zatím nevíme. Tam naše fyzika přestává platit.'),
      ],
    },
    {
      id: 'cd.svetlo',
      nazev: 'Světlo v pasti',
      kotva: 'konec',
      z: ['eso_sgra', 'nasa_cerne_diry', 'stiny_prehled'],
      r: [
        R('Černá díra ohýbá i světlo. Hvězdy za ní vidíme posunuté a roztažené do oblouků, jako přes zakřivenou čočku.', 'skok:sun,r=3000|uhel:273,6'),
        R('Kousek nad horizontem je místo, kde může světlo kroužit kolem díry dokola, jako po kruhové dráze. A díky tomu ohybu se nám stín černé díry zdá zhruba dvaapůlkrát větší, než je samotný horizont.'),
        R('Kolem mnoha černých děr víří disk horkého plynu. Září v mnoha druzích světla, až po rentgenové paprsky. A díra ohýbá jeho světlo tak, že vidíme i zadní stranu disku: jako by se ovíjela kolem díry nahoru i dolů.'),
        R('Přesně tohle ohnuté světlo zachytil Event Horizon Telescope. Nejdřív v roce dva tisíce devatenáct u obří černé díry v galaxii M osmdesát sedm, potom i u té naší.'),
      ],
    },
    {
      id: 'cd.vyparovani',
      nazev: 'Co nevíme',
      kotva: 'konec',
      z: ['nasa_cerne_diry', 'hawking1974'],
      r: [
        R('O černých dírách víme hodně, ale ne všechno.', 'skok:sun,r=3000|uhel:273,6'),
        R('Stephen Hawking v roce tisíc devět set sedmdesát čtyři spočítal, že by černé díry měly velice slabě zářit a nesmírně pomalu se vypařovat. Toto záření ale zatím nikdo nezměřil.'),
        R('Velké černé díry by se vypařovaly mnohem déle, než je současné stáří vesmíru. Je to tedy spíš otázka pro vzdálenou budoucnost.'),
        R('A co se děje se vším, co spadne dovnitř? Ztrácí se ta informace navždy, nebo se nějak vrací? O tom se fyzikové přou dodnes. Odpověď nejspíš přinese až teorie, která spojí gravitaci s kvantovou fyzikou.'),
      ],
    },
  ],
  u: {
    slunce: 'Kdyby se Slunce náhle změnilo v černou díru stejné hmotnosti, planety by kolem něj obíhaly dál stejně. Jen by byla tma a zima.',
    zeme: 'Kdybychom Zemi stlačili do kuličky o průměru necelé dva centimetry, stala by se černou dírou.',
  },
  zu: { slunce: ['nasa_cerne_diry'], zeme: ['nasa_cerne_diry'] },
  kviz: [
    { q: 'Co nemůže uniknout z černé díry?', a: ['Ani světlo', 'Jen kameny', 'Jen zvuk'], ok: 0, vysv: 'Za horizontem událostí by k úniku nestačila ani rychlost světla.', z: ['nasa_cerne_diry'] },
    { q: 'Jak hmotná je černá díra uprostřed naší Galaxie?', a: ['Jako Slunce', 'Asi jako čtyři miliony Sluncí', 'Jako celá Galaxie'], ok: 1, vysv: 'Sagittarius A s hvězdičkou je asi čtyři milionkrát hmotnější než Slunce.', z: ['eso_sgra'] },
    { q: 'Stane se jednou naše Slunce černou dírou?', a: ['Ano, za pět miliard let', 'Ne, nemá dost hmoty', 'Už jí je'], ok: 1, vysv: 'Slunce za zhruba pět miliard let skončí jako bílý trpaslík. Na černou díru nemá dost hmoty.', z: ['nasa_slunce'] },
    { q: 'Jak velká by byla Země, kdyby se stala černou dírou?', a: ['Jako skleněná kulička', 'Jako Měsíc', 'Jako fotbalové hřiště'], ok: 0, vysv: 'Země by se musela stlačit do kuličky o průměru necelé dva centimetry.', z: ['nasa_cerne_diry'] },
  ],
  finale: [
    {
      z: ['eso_sgra'],
      r: [
        R('Černé díry jsou místa, kde gravitace vítězí nade vším, i nad světlem.', 'skok:sun,r=3000|uhel:273,6|souhvezdi:1'),
        R('Ta naše leží daleko, v souhvězdí Střelce, a nám nijak nehrozí. Ale díky ní víme, že Einstein měl pravdu i tam, kde je gravitace nejsilnější. Díky za společný let k okraji horizontu.'),
      ],
    },
    {
      z: ['nobel2020'],
      r: [
        R('Hvězdy, které kolem ní krouží, prstýnek ohnutého světla a horizont, za kterým končí naše vědění.', 'skok:sun,r=3000|uhel:273,6|souhvezdi:1'),
        R('Až se příště v létě podíváš na souhvězdí Střelce, vzpomeň si, co se skrývá za jeho hvězdami. Na shledanou u další výpravy.'),
      ],
    },
  ],
  zaver: 'Uprostřed Galaxie je černá díra čtyř milionů Sluncí; vidíme jen její stín.',
};

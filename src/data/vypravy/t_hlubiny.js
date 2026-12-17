// Téma 11: Nejhlubší pohled – dívat se daleko je dívat se do minulosti, Hubbleova hluboká pole, Webbův dalekohled
// v infračerveném světle, reliktní záření (Penzias a Wilson) a jeho mapy (COBE, WMAP, Planck), stáří vesmíru.
// Čísla: NASA Hubble Deep Fields (1995: 10 dní, ~3 000 galaxií, 1/13 průměru úplňku; 2004: 10 000; XDF 5 500 galaxií, až 13,2 mld. let),
// NASA Webb (start 25. 12. 2021, L2 1,5 mil. km, zrcadlo ~6,5 m; první hluboké pole SMACS 0723, 2022), nobelprize.org 1978,
// ESA Planck (nejstarší světlo z doby 380 000 let po vzniku, stáří 13,82 mld. let), NASA WMAP (2,7251 K proti 2,7249 K).
// Pohled na Hubbleovo ultrahluboké pole (Pec, RA 3 h 32 min, dekl. −27,8°): ekliptikální délka 41,2°, šířka −45,2° → yaw 139°, pitch 45°.
const R = (t, a, x) => Object.assign({ t }, a ? { a } : {}, x || {});
const POLE = 'skok:sun,r=3000|uhel:139,45|souhvezdi:1|drahy:0|popisky:0';

export default {
  id: 'hlubiny',
  nazev: 'Nejhlubší pohled',
  pro: 'vsichni',
  popis: 'Proč je pohled do dálky pohledem do minulosti, co ukázala hluboká pole Hubbleova a Webbova dalekohledu a jak jsme zaslechli ozvěnu vzniku vesmíru.',
  uvody: [
    {
      z: ['nasa_deep_fields'],
      r: [
        R('V roce tisíc devět set devadesát pět namířili astronomové Hubbleův dalekohled na kousek oblohy, kde nebylo vidět skoro nic.', POLE),
        R('Byl tak malý, že by se do průměru úplňku vešel třináctkrát. Dalekohled se do té temnoty díval deset dní.'),
        R('A temnota se zaplnila tisíci galaxiemi. Dnes se vydáme tam, kam až lidské oko kdy dohlédlo.'),
      ],
    },
    {
      z: ['nasa_slunce'],
      r: [
        R('Víš, že se právě teď díváš do minulosti? Každé světlo, které ti dopadá do očí, potřebovalo na cestu nějaký čas.', 'skok:sun,r=40|drahy:1|popisky:1'),
        R('Slunce vidíme takové, jaké bylo před osmi minutami. A čím dál se díváme, tím starší světlo zachytíme.'),
        R('Dnes poletíme pro to nejstarší světlo, jaké lze vůbec spatřit.'),
      ],
    },
  ],
  hloubky: [
    {
      id: 'hv.cas',
      nazev: 'Dálka je minulost',
      kotva: 'konec',
      z: ['nasa_m31', 'nasa_slunce'],
      r: [
        R('Světlo je nejrychlejší věc ve vesmíru, ale i ono potřebuje čas. Z Měsíce k nám letí něco přes sekundu, ze Slunce osm minut.', 'skok:sun,r=3000|souhvezdi:1|drahy:0|popisky:0'),
        R('Galaxie v Andromedě je od nás dva a půl milionu světelných let. Když se na ni podíváš, vidíš světlo, které k nám letělo dva a půl milionu let.'),
        R('Astronomové jsou tak trochu cestovatelé časem. Čím vzdálenější galaxii pozorují, tím mladší vesmír vidí.'),
      ],
    },
    {
      id: 'hv.hubble',
      nazev: 'Hubbleova hluboká pole',
      kotva: 'konec',
      z: ['nasa_deep_fields', 'nasa_hubble'],
      r: [
        R('Hubbleův dalekohled obíhá Zemi od roku tisíc devět set devadesát. Nad zemským vzduchem mu obraz nerozmazává atmosféra.', POLE),
        R('Po prvním hlubokém poli přišlo v roce dva tisíce čtyři ultrahluboké pole. Na jediném snímku bylo deset tisíc galaxií.'),
        R('A pak astronomové složili dohromady deset let pozorování jednoho místa. Vzniklo extrémně hluboké pole s pěti a půl tisíci galaxiemi.', 'foto:xdf'),
        R('Některé z nich vidíme takové, jaké byly před třinácti miliardami let. Skoro každá tečka na tom snímku je celá galaxie s miliardami hvězd.'),
      ],
    },
    {
      id: 'hv.webb',
      nazev: 'Webb a infračervené světlo',
      kotva: 'konec',
      z: ['nasa_webb', 'nasa_webb_zrcadlo', 'nasa_webb_rany', 'nasa_webb_pole'],
      r: [
        R('Vesmír se rozpíná. A spolu s ním se natahuje i světlo, které jím putuje. Světlo nejstarších galaxií se cestou natáhlo z viditelného až do infračerveného.', POLE),
        R('Proto lidé postavili Webbův vesmírný dalekohled. Má zlaté zrcadlo o průměru asi šesti a půl metru a vidí právě v infračerveném světle.'),
        R('Odstartoval na Boží hod vánoční roku dva tisíce dvacet jedna a pracuje půldruhého milionu kilometrů od Země, v místě, kterému se říká L dva.'),
        R('Jeho první hluboké pole ukázalo kupu galaxií SMACS nula sedm dva tři. Její gravitace ohýbá světlo galaxií za ní do oblouků, jako obří čočka.', 'foto:webb_pole'),
        R('Webb už našel galaxie, které existovaly jen asi dvě stě osmdesát milionů let po vzniku vesmíru.'),
      ],
    },
    {
      id: 'hv.sum',
      nazev: 'Šum, který nešel odstranit',
      kotva: 'konec',
      z: ['nobel1978', 'nobel1978_rychle'],
      r: [
        R('Arno Penzias a Robert Wilson chtěli v New Jersey poslouchat vesmír velkou rohovou anténou. Jenže jim ho rušil podivný šum.', 'skok:sun,r=3000|souhvezdi:0|drahy:0|popisky:0'),
        R('Rok hledali, odkud se bere. Podezírali rádia z okolních měst i holuby, kteří v anténě hnízdili.'),
        R('Šum ale nezmizel. Přicházel ze všech směrů stejně. Byla to ozvěna vzniku vesmíru: reliktní záření, které zbylo z doby, kdy byl vesmír mladý a horký.'),
        R('Za ten objev dostali v roce tisíc devět set sedmdesát osm Nobelovu cenu za fyziku.'),
      ],
    },
    {
      id: 'hv.mapa',
      nazev: 'Mapa nejstaršího světla',
      kotva: 'konec',
      z: ['esa_planck', 'nasa_wmap_cmb'],
      r: [
        R('Reliktní záření je nejstarší světlo, jaké můžeme vidět. Vyrazilo na cestu, když bylo vesmíru teprve tři sta osmdesát tisíc let.', 'skok:sun,r=3000|souhvezdi:0|drahy:0|popisky:0'),
        R('Družice COBE, WMAP a Planck ho zmapovaly po celé obloze. Má teplotu necelé tři stupně nad absolutní nulou a skoro všude je stejné.', 'foto:wmap'),
        R('Skoro, ale ne úplně. Na jednom místě oblohy má dvě celé sedm dva pět jedna kelvinu, jinde dvě celé sedm dva čtyři devět.'),
        R('Z těch nepatrných rozdílů se později vyvinuly galaxie. A z mapy družice Planck vychází stáří vesmíru na třináct celých osm miliardy let.'),
      ],
    },
  ],
  u: {
    zeme: 'Nad námi krouží Hubbleův dalekohled. Od roku tisíc devět set devadesát pozoruje vesmír bez rozmazání zemským vzduchem.',
    mesic: 'Měsíc vidíme takový, jaký byl před něco přes sekundou. Tak dlouho k nám letí jeho světlo.',
    neptun: 'Sluneční světlo sem letí přes čtyři hodiny. Kdybychom odsud vyslali zprávu domů, šla by stejně dlouho.',
  },
  zu: { zeme: ['nasa_hubble'], mesic: ['nssdc_mesic'], neptun: ['nssdc_fs'] },
  kviz: [
    { q: 'Proč je pohled do dálky zároveň pohledem do minulosti?', a: ['Světlo potřebuje na cestu čas', 'Dalekohledy mají zpoždění', 'Hvězdy stárnou rychleji'], ok: 0, vysv: 'Světlo vzdálené galaxie k nám letí miliony až miliardy let, takže ji vidíme takovou, jaká byla, když světlo vyrazilo.', z: ['nasa_m31'] },
    { q: 'Kolik galaxií je na Hubbleově extrémně hlubokém poli?', a: ['Asi pět set', 'Asi pět a půl tisíce', 'Asi pět milionů'], ok: 1, vysv: 'Na extrémně hlubokém poli je asi pět a půl tisíce galaxií, i když zabírá jen nepatrný kousek oblohy.', z: ['nasa_deep_fields'] },
    { q: 'Co objevili Arno Penzias a Robert Wilson?', a: ['Reliktní záření', 'Černou díru', 'Planetu u jiné hvězdy'], ok: 0, vysv: 'Šum v jejich anténě byla ozvěna vzniku vesmíru: reliktní mikrovlnné záření. Dostali za to Nobelovu cenu.', z: ['nobel1978'] },
    { q: 'Proč Webbův dalekohled pozoruje v infračerveném světle?', a: ['Protože je levnější', 'Protože světlo nejstarších galaxií se cestou natáhlo do infračerveného', 'Protože ve vesmíru jiné světlo není'], ok: 1, vysv: 'Vesmír se rozpíná a natahuje i světlo, takže světlo prvních galaxií k nám dorazí jako infračervené.', z: ['nasa_webb_rany'] },
  ],
  finale: [
    {
      z: ['nasa_deep_fields'],
      r: [
        R('Kousek oblohy, do kterého by se průměr úplňku vešel třináctkrát, a v něm tisíce galaxií.', POLE),
        R('Vesmír je starší, větší a plnější, než si kdo před sto lety dokázal představit. A pořád v něm hledáme to nejstarší světlo. Díky za společný pohled.'),
      ],
    },
    {
      z: ['esa_planck'],
      r: [
        R('Od světla Měsíce staré jednu sekundu až po světlo staré skoro čtrnáct miliard let.', POLE),
        R('Až se příště podíváš na noční oblohu, vzpomeň si, že každá hvězda ti posílá zprávu z minulosti. Na shledanou u další výpravy.'),
      ],
    },
  ],
  zaver: 'Dálka je minulost: hluboká pole ukazují galaxie z doby, kdy byl vesmír mladý.',
};

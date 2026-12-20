// Příběh P02 – Slunce o půlnoci (detektivka s neutriny). Stav: SCÉNÁŘ SCHVÁLENÝ 20. 12. 2026 i k namluvení (Ondřej ve 20:05:
// „Schvaluji scenar P02 namluvit taky dik“), namluvený týž večer (63/63). Akce: hledáček, průhledná Země, detektory,
// snímek z teček, druhy a odhad jsou v src/ui/pribeh_neutrina.js (přístroje v neutrina_hud.js, ilustrace v src/render/ilustrace.js).
// Text replik už neměnit – změna = nový klíč a nové kredity; akce v poli `a` a výchozí stavy kapitol (`od`) se měnit smí.
// Čitelně: npm run scenar.
// Slovník dílu (pravidla v docs/NARATIVNI_DILY.md §2): neutrino (žádné „bratr“, „posel“), druh neutrina (ne „chuť“),
// detektor = nádrž v Japonsku a koule v Kanadě, snímek = fotka složená z teček. Čísla hlídá tools/test/t_pribehy.mjs.
const R = (t, a, x) => Object.assign({ t }, a ? { a } : {}, x || {});

/* zimní slunovrat 2027, totéž okno v Českém ráji jako v P01; o půlnoci je Slunce 62,9° pod obzorem (dolní kulminace) */
const OKNO = 'pristat:earth,50.52,15.22,hned,slunce=-62.9,od=2027-12-21,az=200,el=25,fov=62';

export default {
  id: 'p02',
  nazev: 'Slunce o půlnoci',
  podtitul: 'Detektivka o neutrinech, která chyběla',
  otazka: 'Dá se vyfotit Slunce o půlnoci?',
  pro: 'vsichni',
  namluveno: '20. 12. 2026, ElevenLabs Katy v4, 63 replik, 1 992 kreditů (GitHub Actions, běh 50667936201)',
  nastroje: ['hledacek', 'zeme', 'neutrina', 'detektor', 'snimek', 'druhy'],
  profil: { telesa: ['earth', 'sun'], ukaz: ['hledacek', 'snimek', 'druhy'] },
  zaver: 'Neutrinový pohled na Slunce najdeš mezi filtry Slunce, průhlednou Zemi na kartě Země.',
  poznamky: [
    '**Co je ilustrace (řekne se nahlas):** průhledná Země a barvy uvnitř ní, čára cesty neutrina, „neutrinový pohled“ na Slunce. ' +
      'Snímek z teček je **spočítaný**: počet teček, jejich rozmazání a falešné tečky odpovídají měření Super-Kamiokande, polohy jednotlivých teček jsou náhodné.',
    '**Proti schválené kostře:** (1) Fowler v roce 1972 nenapsal „buď neutrina, nebo zhasíná Slunce“ – navrhl, že se jádro Slunce nedávno promíchalo ' +
      'a na čas hřeje méně (Nature 238, 24). Neutrina jako druhý podezřelý jsou Pontecorvo 1967. Detektivka tak má dva skutečné detektivy. ' +
      '(2) Přidaný tip „kolik neutrin nádrž za den zachytí“ (funkce F-SLU-06 z P01). (3) „Expozice pět set nocí“ místo „dní“: snímek o půlnoci skládá jen noční tečky. ' +
      '(4) Fotíme silná neutrina z bóru 8 (jedno z dvanácti tisíc), ne to z P01 – na ta slabá žádný směrový detektor nestačí.',
    '**Pro znalce:** Super-K měří rozptyl na elektronech: na elektronová neutrina je asi šestkrát citlivější než na ostatní, proto „vidí hlavně ten jeden druh“. ' +
      'Necelá polovina: 2,34 proti 5,05 (model BP2000, tehdejší očekávání) nebo proti 5,25 × 10⁶ cm⁻² s⁻¹ (všechny druhy, SNO). ' +
      'SNO měřil elektronová zvlášť (0,317 celku) a všechny tři dohromady; mionová a tauonová od sebe nerozliší. Přepínač dělí zbytek napůl: ' +
      'úhel směšování θ23 je blízko 45° a přesně se zatím měří (sin²θ23 asi 0,47 až 0,57). ' +
      'Noc × den: −3,2 ± 1,1 ± 0,5 % (SK I–IV, 2014), samotná fáze SK-IV −2,6 ± 1,1 ± 0,3 % (2024) – „asi o tři procenta“, zatím ale pod hranicí objevu (2014: 2,7σ).',
  ],
  bloky: [
    {
      id: 'p02.pulnoc',
      od: OKNO + '|hodiny:0,skryt',
      nazev: 'Půlnoc u okna',
      cil: 'Otevřít otázku, dát posluchači do ruky fotoaparát a nechat ho prohrát první pokus: snímek je černý.',
      z: ['neutrina_tok'],
      fn: ['F-NEU-01'],
      r: [
        R('Je půlnoc. Nejdelší noc v roce, venku leží sníh a svítí hvězdy.', OKNO, {
          o: 'Stejné okno a stromy jako v P01, ale zima: sníh, hvězdy, tma.',
        }),
        R('Vezmi si fotoaparát. Úkol na dnešní noc: vyfotit Slunce.', 'hledacek:1', {
          o: 'Kolem obrazu rámeček hledáčku. Dole dvě čísla: noci 0, tečky 0.',
        }),
        R('Kde vlastně teď je? Zkus ho najít.', 'hledacek:hledej', {
          ceka: 1,
          o: 'Posluchač otáčí hledáčkem po obloze (myší, prstem, šipkami). Slunce nikde.',
        }),
        R('Na obloze ho nenajdeš. Slunce je teď pod tebou, šedesát tři stupňů pod obzorem.', 'hledacek:sipka', {
          o: 'U okraje hledáčku šipka dolů a údaj −63°.',
        }),
        R('Namiř dolů. Skrz podlahu.', 'hledacek:dolu', { ceka: 1, o: 'Hledáček sjede pod obzor, do sněhu.' }),
        R('Cvak.', 'hledacek:cvak', { pauza: 1200, o: 'Záblesk spouště. V rohu se objeví hotový snímek: celý černý.' }),
        R('Snímek je černý. Světlo ze Slunce celou Zemí neprojde.'),
        R('Jiná částice ze Slunce ale projde. Neutrino.'),
      ],
    },
    {
      id: 'p02.zeme',
      od: OKNO + '|hledacek:1|hledacek:dolu|hledacek:cvak',
      nazev: 'Skrz Zemi',
      cil: 'Ukázat, kudy neutrino letí, a vysvětlit, proč nebudeme fotit to slabé z P01, ale silná z bóru 8. Nabít Čechovovu pušku: dvě tmavá místa.',
      z: ['prem1981', 'garnero2008', 'yuan2023', 'giunti2003', 'neutrina_tok', 'b16_ssm'],
      fn: ['F-NEU-02', 'F-NEU-03'],
      r: [
        R('Neutrino skoro s ničím nereaguje. Celou Zemí proletí, jako by tu nebyla.'),
        R('Země teď na chvíli zprůhlední. Je to jen ilustrace, aby bylo vidět dovnitř.', 'zeme:pruhledna', {
          o: 'Sníh a krajina zprůhlední. Pod nohama kamenný plášť, uprostřed jádro, nápis „ilustrace“.',
        }),
        R(
          'Neutrina od Slunce vlétají do Země uprostřed Tichého oceánu. Proletí kamenným pláštěm, vnějším jádrem z tekutého železa a znovu pláštěm, až k tobě.',
          'zeme:cesta',
          { o: 'Tenká světlá čára od Slunce přes Tichý oceán, plášť a vnější jádro až k posluchači.' }
        ),
        R('Je to jedenáct tisíc kilometrů a neutrino je urazí za necelé čtyři setiny vteřiny.'),
        R('Hluboko v plášti si všimni dvou tmavých míst. Ještě se k nim vrátíme.', 'zeme:mista', {
          o: 'Dvě rozlehlé tmavé oblasti u dna pláště (pod Afrikou a pod Tichým oceánem) krátce zesílí.',
        }),
        R('A daleko za Zemí je Slunce. V neutrinech je z něj vidět jen střed.', 'neutrina:pohled', {
          o: 'Za průhlednou Zemí místo kotouče Slunce jen malá svítící koule – oblast, kde neutrina vznikají.',
        }),
        R('Vznikají tam, kde se spojují atomová jádra. Většina z nich má ale tak málo energie, že z nich snímek nesložíš.'),
        R('Fotit budeme jen ta silná. Je jich asi jedno z dvanácti tisíc a vznikají jen v samém středu Slunce.', 'neutrina:silna', {
          o: 'Svítící koule se zmenší na jasné jádro v jejím středu.',
        }),
      ],
    },
    {
      id: 'p02.detektor',
      /* konec minulé kapitoly: průhledná Země, kamera u Slunce v neutrinech */
      od: OKNO + '|zeme:pruhledna|zeme:cesta|zeme:mista|neutrina:pohled|neutrina:silna',
      nazev: 'Nádrž pod horou',
      cil: 'Velký detektor a jeho poměr: miliarda miliard neutrin za vteřinu, dvacet dva zachycená za den. Posluchač tipuje.',
      z: ['icrr_sk', 'superk_detektor', 'superk_nim2003', 'superk_sk4', 'neutrina_tok'],
      fn: ['F-NEU-04', 'F-SLU-06'],
      r: [
        R('Jenže neutrino proletí i fotoaparátem. Potřebujeme větší.', 'zeme:japonsko', {
          o: 'Let nad zimním Japonskem k zasněžené hoře.',
        }),
        R('Japonsko, kilometr pod horou. V dole tu stojí nádrž s padesáti tisíci tunami čisté vody.', 'detektor:sk', {
          o: 'Podzemní sál, válcová nádrž vysoká přes čtyřicet metrů.',
        }),
        R('Na jejích stěnách je přes jedenáct tisíc čidel. Ve tmě čekají na záblesk.', 'detektor:uvnitr', {
          o: 'Pohled dovnitř: stěny posázené kopulemi čidel, tma.',
        }),
        R('Každou vteřinu nádrží proletí asi miliarda miliard neutrin ze Slunce.'),
        R('Kolik z nich nádrž za den zachytí? Zkus to odhadnout.', 'odhad:den', {
          ceka: 1,
          o: 'Čtyři možnosti: milion, tisíc, sto, dvacet.',
        }),
        R('Skoro všechna proletí bez povšimnutí. Jen občas se jedno srazí s elektronem ve vodě.'),
        R('Elektron vyletí rychleji, než se ve vodě šíří světlo, a vyšle kužel slabého modrého světla.', 'detektor:zablesk', {
          o: 'Krátký modrý kužel, na stěně se rozsvítí kroužek čidel.',
        }),
        R('Na stěně se z něj rozsvítí kroužek. Podle něj se dá poznat, odkud neutrino zhruba přiletělo.'),
        R('Takových záblesků od Slunce zachytí asi dvacet dva. Za celý den.', 'odhad:vysledek'),
      ],
    },
    {
      id: 'p02.expozice',
      od: 'detektor:uvnitr',
      nazev: 'Pět set nocí',
      cil: 'Snímek vzniká před očima z jednotlivých neutrin. Poctivě: falešné tečky a rozmazání.',
      z: ['superk_sk4', 'superk_detektor', 'apod_neutrina'],
      fn: ['F-NEU-05', 'F-NEU-01'],
      r: [
        R('Ta nádrž je teď tvůj fotoaparát. Každé zachycené neutrino přidá do snímku jednu tečku.', 'snimek:start', {
          o: 'Hledáček míří dolů skrz dno nádrže. Čítač: noci, tečky.',
        }),
        R('Fotíme jen v noci, když je Slunce pod obzorem. Chceme přece Slunce o půlnoci.'),
        R('První noc. Pár teček, nic víc.', 'snimek:noci=1'),
        R('Po měsíci tečky houstnou.', 'snimek:noci=30'),
        R(
          'Tečky rozházené po celém snímku jsou falešné. Mají je na svědomí radioaktivita a kosmické záření, které proniká i pod horu.',
          'snimek:falesne',
          { o: 'Falešné tečky krátce zablikají jinou barvou.' }
        ),
        R('Pět set nocí.', 'snimek:noci=500', { pauza: 1800, o: 'Čítač letí, z teček se vynoří skvrna.' }),
        R('A je tu. Slunce o půlnoci, složené z neutrin.'),
        R('Je rozmazané. Detektor pozná směr každého neutrina jen s přesností asi pětadvaceti stupňů.', 'snimek:meritko', {
          o: 'Pro srovnání malý kroužek velikosti skutečného Slunce na obloze.',
        }),
        R('Proto je ta skvrna mnohem větší než Slunce na obloze. Ale je to ono, snímek Slunce skrz celou Zemi.'),
      ],
    },
    {
      id: 'p02.nesedi',
      od: 'detektor:uvnitr|snimek:start|snimek:noci=500|snimek:meritko',
      nazev: 'Něco nesedí',
      cil: 'Zvrat: neutrin je necelá polovina, a to od prvního měření.',
      z: ['b16_ssm', 'superk_sk4', 'davis1968'],
      fn: ['F-NEU-05'],
      r: [
        R('Jenže něco nesedí.', '', { pauza: 900 }),
        R('Kolik neutrin má ze Slunce přilétat, fyzici spočítali z modelu Slunce. Na snímku jich je necelá polovina.', 'snimek:ocekavani', {
          o: 'Vedle snímku jeho dvojník, jak měl podle výpočtu vypadat: víc než dvakrát jasnější.',
        }),
        R('A chyba fotky to není. Neutrina ze Slunce chybějí od roku 1968, kdy je začali chytat v dole v Jižní Dakotě.'),
        R('Ať je potom lidé chytali jakkoli, vždycky jich bylo méně, než mělo být.'),
      ],
    },
    {
      id: 'p02.podezreli',
      od: 'detektor:uvnitr|snimek:start|snimek:noci=500|snimek:ocekavani',
      nazev: 'Dva podezřelí',
      cil: 'Detektivka: nesprávný podezřelý (Slunce) a ten pravý (neutrina), oba se jménem a rokem.',
      z: ['fowler1972', 'fowler1978', 'dilke_gough1972', 'stix2003', 'pontecorvo1967'],
      fn: ['F-NEU-05'],
      r: [
        R('Kdo za to může? Podezřelí jsou dva: Slunce, nebo neutrina.'),
        R('Fyzik William Fowler v roce 1972 podezíral Slunce. Navrhl, že se jeho jádro možná nedávno promíchalo a na čas hřeje méně.', 'snimek:slabne', {
          o: 'Slunce v hledáčku pomalu slábne.',
        }),
        R('Dva jiní astronomové dokonce tvrdili, že se to stává každých pár set milionů let. A že by to vysvětlilo i doby ledové.'),
        R('Světlo by nás nevarovalo. I kdyby jádro hřálo méně, povrch by svítil stejně ještě miliony let.'),
        R('Druhým podezřelým jsou neutrina. Fyzik Bruno Pontecorvo napsal už v roce 1967, že se cestou mohou měnit na jiný druh.', 'snimek:0'),
        R('Detektor by pak zachytil jen polovinu. Napsal to dřív, než kdokoli neutrina ze Slunce změřil.'),
        R('Kdo z nich má pravdu?', '', { pauza: 1200 }),
      ],
    },
    {
      id: 'p02.kanada',
      od: 'detektor:sno',
      nazev: 'Koule v Kanadě',
      cil: 'Vyvrcholení: posluchač sám přepíná druhy neutrin a Slunce se rozsvítí naplno.',
      z: ['mcdonald2015', 'sno_nim2000', 'sno2002', 'sno2013', 'nobel2015', 'superk_detektor'],
      fn: ['F-NEU-04', 'F-NEU-06'],
      r: [
        R('Rozhodne Kanada. Dva kilometry pod zemí, v dole na nikl, stojí koule s tisícem tun těžké vody.', 'detektor:sno', {
          o: 'Podzemní sál, průhledná koule obklopená čidly.',
        }),
        R('Neutrina jsou totiž tří druhů. Slunce vyrábí jen jeden z nich, elektronová neutrina.'),
        R('Japonská nádrž vidí hlavně tenhle jeden druh. Kanadská koule zachytí stejně dobře všechny tři.'),
        R('Zkus to. Přepni na první druh.', 'druhy:1', { ceka: 1, o: 'Přepínač tří druhů neutrin. Na snímku Slunce jen elektronová.' }),
        R('Elektronová neutrina. Slunce svítí jen na třetinu.'),
        R('Přidej druhý druh.', 'druhy:2', { ceka: 1 }),
        R('A třetí.', 'druhy:3', { ceka: 1, pauza: 1200, o: 'Slunce se rozsvítí naplno.' }),
        R('Žádné neutrino nechybělo. Neutrina se cestou ze Slunce jen změnila na druhy, které starší detektory skoro neviděly.'),
        R('Slunci nic není. Svítí, jak má.'),
        R('Bylo to v roce 2002. Za objev, že se neutrina mění, dostali v roce 2015 Nobelovu cenu fyzici z japonského i z kanadského detektoru.'),
      ],
    },
    {
      id: 'p02.snimek',
      od: OKNO + '|hledacek:1|snimek:hotovy',
      nazev: 'Snímek o půlnoci',
      cil: 'Zavřít otázku ze začátku, přidat překvapení noc × den a vystřelit Čechovovu pušku (dvě tmavá místa) jako háček na P03.',
      z: ['superk_dn2014', 'superk_sk4', 'yuan2023'],
      fn: ['F-NEU-05', 'F-NEU-02'],
      r: [
        R('A jsme zpátky u okna. Snímek je hotový.', OKNO + '|snimek:hotovy', { o: 'Zimní okno, v rámečku hotová fotka.' }),
        R('Slunce o půlnoci. Expozice pět set nocí. Foceno skrz podlahu.', 'snimek:popisek', { o: 'Popisek pod fotkou, stejná slova.' }),
        R('A ještě jedna drobnost. V noci svítí tohle Slunce asi o tři procenta jasněji než ve dne.', 'snimek:noc_den'),
        R('Cestou Zemí se totiž část neutrin změní zpátky na elektronová. A ta detektor vidí nejlépe.'),
        R('Slunce tedy svítí i o půlnoci. Jen zespodu a dokonce o kousek víc.'),
        R('A ta dvě tmavá místa hluboko v Zemi? Možná jsou to zbytky cizí planety, která do Země kdysi narazila.', 'zeme:mista', {
          o: 'Země na chvíli znovu zprůhlední, zvýrazní se obě tmavá místa.',
        }),
        R('Při té srážce nejspíš vznikl Měsíc. Ale to je jiný příběh.', 'zeme:0'),
        R('Neutrinový pohled na Slunce ti tu nechám, najdeš ho mezi filtry Slunce. A průhlednou Zemi na kartě Země.'),
      ],
    },
  ],
};

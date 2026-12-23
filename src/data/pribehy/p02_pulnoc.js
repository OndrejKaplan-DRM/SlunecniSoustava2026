// Příběh P02 – Slunce o půlnoci (detektivka s neutriny). Stav: SCÉNÁŘ SCHVÁLENÝ 20. 12. 2026 i k namluvení (Ondřej ve 20:05:
// „Schvaluji scenar P02 namluvit taky dik“), namluvený týž večer (63/63). Od 3.2 běží v celoobrazových scénách (src/render/neu_*.js):
// jména akcí = jména scén, seznam fází v src/ui/pribehy/pribeh_neutrina.js, přístroje (hledáček, odhad, přepínač) v neutrina_hud.js.
// Okno: zimní slunovrat 21. 12. 2027, Český ráj 50,52° s. š., 15,22° v. d.; o půlnoci je Slunce 62,9° pod obzorem (JPL Horizons).
// Text replik už neměnit – změna = nový klíč a nové kredity; akce v poli `a` a výchozí stavy kapitol (`od`) se měnit smí.
// Čitelně: npm run scenar.
// Slovník dílu (pravidla v docs/NARATIVNI_DILY.md §2): neutrino (žádné „bratr“, „posel“), druh neutrina (ne „chuť“),
// detektor = nádrž v Japonsku a koule v Kanadě, snímek = fotka složená z teček. Čísla hlídá tools/test/t_pribehy.mjs.
const R = (t, a, x) => Object.assign({ t }, a ? { a } : {}, x || {});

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
    '**Co je ilustrace (řekne se nahlas):** průhledná Země a barvy uvnitř ní, čára cesty neutrina, „neutrinový pohled“ na Slunce, barvy druhů neutrin. ' +
      'Krajina v okně je skutečné panorama (Poly Haven, přesvícené na noc), hvězdy nad ní jsou spočítané, Slunce je snímek sondy NASA/SDO. ' +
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
      od: 'noc:noc|hodiny:0,skryt',
      nazev: 'Půlnoc u okna',
      cil: 'Otevřít otázku, dát posluchači do ruky fotoaparát a nechat ho prohrát první pokus: snímek je černý.',
      z: ["neutrina_tok"],
      fn: ["F-NEU-01"],
      r: [
        R('Je půlnoc. Nejdelší noc v roce, venku leží sníh a svítí hvězdy.', 'noc:noc', { o: 'Zimní údolí o půlnoci: sníh, svítící okna vesnice, Orion a Mléčná dráha tam, kde opravdu budou 21. 12. 2027. Přeletí meteor.' }),
        R('Vezmi si fotoaparát. Úkol na dnešní noc: vyfotit Slunce.', 'noc:foto', { o: 'Kolem obrazu hledáček fotoaparátu.' }),
        R('Kde vlastně teď je? Zkus ho najít.', 'noc:hledej', { ceka: 1, o: 'Posluchač otáčí hledáčkem po obloze (myší, prstem). Slunce nikde.' }),
        R('Na obloze ho nenajdeš. Slunce je teď pod tebou, šedesát tři stupňů pod obzorem.', 'noc:sipka', { o: 'Dole v hledáčku šipka a „Slunce je 63° pod obzorem“.' }),
        R('Namiř dolů. Skrz podlahu.', 'noc:dolu', { ceka: 1, o: 'Hledáček sjede pod obzor, do sněhu.' }),
        R('Cvak.', 'noc:cvak', { pauza: 1200, o: 'Záblesk spouště, z fotoaparátu vyjede papírová fotografie.' }),
        R('Snímek je černý. Světlo ze Slunce celou Zemí neprojde.', 'noc:cerny', { o: 'Fotka se přiblíží: celá černá.' }),
        R('Jiná částice ze Slunce ale projde. Neutrino.', 'noc:neutrino', { o: 'Ze sněhu vyletí jiskra a zmizí v obloze. Pak druhá a třetí. Nápis „neutrino“.' }),
      ],
    },
    {
      id: 'p02.zeme',
      od: 'noc:neutrino',
      nazev: 'Skrz Zemi',
      cil: 'Ukázat, kudy neutrino letí, a vysvětlit, proč nebudeme fotit to slabé z P01, ale silná z bóru 8. Nabít Čechovovu pušku: dvě tmavá místa.',
      z: ["prem1981","garnero2008","yuan2023","giunti2003","neutrina_tok","b16_ssm"],
      fn: ["F-NEU-02","F-NEU-03"],
      r: [
        R('Neutrino skoro s ničím nereaguje. Celou Zemí proletí, jako by tu nebyla.', 'noc:proud', { o: 'Fotka odjede. Ze sněhu stoupá hustý proud neutrin a projde vším až ke hvězdám.' }),
        R('Země teď na chvíli zprůhlední. Je to jen ilustrace, aby bylo vidět dovnitř.', 'zeme:pruhledna', { o: 'Země v řezu, vrstvy ve skutečných poloměrech, nápis „ilustrace“.' }),
        R('Neutrina od Slunce vlétají do Země uprostřed Tichého oceánu. Proletí kamenným pláštěm, vnějším jádrem z tekutého železa a znovu pláštěm, až k tobě.', 'zeme:cesta', { o: 'Čára od Slunce přes Tichý oceán, plášť a tekuté železo až k posluchači; jména míst přibývají, jak je hlas říká.' }),
        R('Je to jedenáct tisíc kilometrů a neutrino je urazí za necelé čtyři setiny vteřiny.', 'zeme:cas', { o: 'Celá cesta a dvě čísla: 11 000 km a 0,038 vteřiny.' }),
        R('Hluboko v plášti si všimni dvou tmavých míst. Ještě se k nim vrátíme.', 'zeme:mista', { o: 'Dvě tmavé oblasti u dna pláště zesílí: pod Afrikou a pod Tichým oceánem.' }),
        R('A daleko za Zemí je Slunce. V neutrinech je z něj vidět jen střed.', 'zeme:pohled', { o: 'Skutečný dnešní snímek Slunce (NASA/SDO). Povrch zprůhlední a zůstane jen zářící střed.' }),
        R('Vznikají tam, kde se spojují atomová jádra. Většina z nich má ale tak málo energie, že z nich snímek nesložíš.', 'zeme:spojeni', { o: 'Dvě jádra vodíku se spojí a odletí neutrino.' }),
        R('Fotit budeme jen ta silná. Je jich asi jedno z dvanácti tisíc a vznikají jen v samém středu Slunce.', 'zeme:silna', { o: 'Zářící střed se stáhne na malé jasné jádro: silná neutrina, jedno z dvanácti tisíc.' }),
      ],
    },
    {
      id: 'p02.detektor',
      od: 'zeme:silna',
      nazev: 'Nádrž pod horou',
      cil: 'Velký detektor a jeho poměr: miliarda miliard neutrin za vteřinu, dvacet dva zachycená za den. Posluchač tipuje.',
      z: ["icrr_sk","superk_detektor","superk_nim2003","superk_sk4","neutrina_tok"],
      fn: ["F-NEU-04","F-SLU-06"],
      r: [
        R('Jenže neutrino proletí i fotoaparátem. Potřebujeme větší.', 'noc:skrz', { o: 'Zpátky u okna: neutrina letí skrz hledáček, jako by tam nebyl.' }),
        R('Japonsko, kilometr pod horou. V dole tu stojí nádrž s padesáti tisíci tunami čisté vody.', 'nadrz:hora', { o: 'Hora Ikenojama v řezu podle výškových dat, nádrž ve skutečné velikosti kilometr pod vrcholem. Kamera vjede dovnitř: osvětlená nádrž a dva lidé ve člunu.' }),
        R('Na jejích stěnách je přes jedenáct tisíc čidel. Ve tmě čekají na záblesk.', 'nadrz:cidla', { o: 'Stěny posázené čidly. Pak někdo zhasne.' }),
        R('Každou vteřinu nádrží proletí asi miliarda miliard neutrin ze Slunce.', 'nadrz:proud', { o: 'Tmavou nádrží zespodu proudí neutrina. Přes obraz číslo s osmnácti nulami.' }),
        R('Kolik z nich nádrž za den zachytí? Zkus to odhadnout.', 'nadrz:tip|odhad:den', { ceka: 1, o: 'Čtyři možnosti: milion, tisíc, sto, dvacet.' }),
        R('Skoro všechna proletí bez povšimnutí. Jen občas se jedno srazí s elektronem ve vodě.', 'nadrz:mijeni', { o: 'Neutrina proletují, až se jedno srazí s elektronem: jiskra.' }),
        R('Elektron vyletí rychleji, než se ve vodě šíří světlo, a vyšle kužel slabého modrého světla.', 'nadrz:zablesk', { o: 'Modrý kužel světla roste a na stěně rozsvítí ta čidla, na která opravdu dopadne.' }),
        R('Na stěně se z něj rozsvítí kroužek. Podle něj se dá poznat, odkud neutrino zhruba přiletělo.', 'nadrz:krouzek', { o: 'Zůstane kroužek svítících čidel. Jeho osa ukáže zpátky, odkud neutrino přiletělo.' }),
        R('Takových záblesků od Slunce zachytí asi dvacet dva. Za celý den.', 'nadrz:pocet|odhad:vysledek', { o: 'Den zrychlený na pár vteřin: dvacet dva kroužků, počítadlo, tip posluchače vedle výsledku.' }),
      ],
    },
    {
      id: 'p02.expozice',
      od: 'nadrz:pocet',
      nazev: 'Pět set nocí',
      cil: 'Snímek vzniká před očima z jednotlivých neutrin. Poctivě: falešné tečky a rozmazání.',
      z: ["superk_sk4","superk_detektor","apod_neutrina"],
      fn: ["F-NEU-05","F-NEU-01"],
      r: [
        R('Ta nádrž je teď tvůj fotoaparát. Každé zachycené neutrino přidá do snímku jednu tečku.', 'snimek:start', { o: 'Prázdný snímek v hledáčku uvnitř nádrže. Kroužek na stěně se stáhne do jedné tečky.' }),
        R('Fotíme jen v noci, když je Slunce pod obzorem. Chceme přece Slunce o půlnoci.', 'snimek:noc', { o: 'Slunce obíhá obzor: ve dne se čeká, v noci se fotí.' }),
        R('První noc. Pár teček, nic víc.', 'snimek:n1', { o: 'Šestnáct teček. Počítadlo nocí a pět set prázdných políček, první svítí.' }),
        R('Po měsíci tečky houstnou.', 'snimek:n30', { o: 'Tečky přibývají jedna za druhou.' }),
        R('Tečky rozházené po celém snímku jsou falešné. Mají je na svědomí radioaktivita a kosmické záření, které proniká i pod horu.', 'snimek:falesne', { o: 'Falešné tečky zmodrají po celém snímku.' }),
        R('Pět set nocí.', 'snimek:n500', { pauza: 1800, o: 'Noci letí, z teček se vynoří zářící skvrna.' }),
        R('A je tu. Slunce o půlnoci, složené z neutrin.', 'snimek:je', { o: 'Nápis „Slunce o půlnoci“.' }),
        R('Je rozmazané. Detektor pozná směr každého neutrina jen s přesností asi pětadvaceti stupňů.', 'snimek:meritko', { o: 'Kroužek přesnosti 25° a v něm bílá tečka: skutečná velikost Slunce na obloze.' }),
        R('Proto je ta skvrna mnohem větší než Slunce na obloze. Ale je to ono, snímek Slunce skrz celou Zemi.'),
      ],
    },
    {
      id: 'p02.nesedi',
      od: 'snimek:meritko',
      nazev: 'Něco nesedí',
      cil: 'Zvrat: neutrin je necelá polovina, a to od prvního měření.',
      z: ["b16_ssm","superk_sk4","davis1968"],
      fn: ["F-NEU-05"],
      r: [
        R('Jenže něco nesedí.', 'snimek:nesedi', { pauza: 900, o: 'Snímek se promění v papírovou fotku.' }),
        R('Kolik neutrin má ze Slunce přilétat, fyzici spočítali z modelu Slunce. Na snímku jich je necelá polovina.', 'snimek:ocekavani', { o: 'Vedle ní druhá: tak měl snímek vypadat podle výpočtu. 45 %.' }),
        R('A chyba fotky to není. Neutrina ze Slunce chybějí od roku 1968, kdy je začali chytat v dole v Jižní Dakotě.', 'snimek:homestake', { o: 'Důl Homestake, 1968: nádrž první pasti na neutrina.' }),
        R('Ať je potom lidé chytali jakkoli, vždycky jich bylo méně, než mělo být.', 'snimek:pocty', { o: 'Čtyři detektory, čtyři slunce naplněná jen zčásti: třetina, polovina, něco přes polovinu, necelá polovina.' }),
      ],
    },
    {
      id: 'p02.podezreli',
      od: 'snimek:pocty',
      nazev: 'Dva podezřelí',
      cil: 'Detektivka: nesprávný podezřelý (Slunce) a ten pravý (neutrina), oba se jménem a rokem.',
      z: ["fowler1972","fowler1978","dilke_gough1972","stix2003","pontecorvo1967"],
      fn: ["F-NEU-05"],
      r: [
        R('Kdo za to může? Podezřelí jsou dva: Slunce, nebo neutrina.', 'nastenka:1', { o: 'Korková nástěnka: uprostřed snímek, od něj červená nit ke dvěma fotkám, Slunce a neutrino. Lístek „Kdo za to může?“.' }),
        R('Fyzik William Fowler v roce 1972 podezíral Slunce. Navrhl, že se jeho jádro možná nedávno promíchalo a na čas hřeje méně.', 'nastenka:slunce', { o: 'Na lístku jméno a rok. Slunce se otevře, jádro se promíchá a pohasne.' }),
        R('Dva jiní astronomové dokonce tvrdili, že se to stává každých pár set milionů let. A že by to vysvětlilo i doby ledové.', 'nastenka:led', { o: 'Na fotce zamrzne Země.' }),
        R('Světlo by nás nevarovalo. I kdyby jádro hřálo méně, povrch by svítil stejně ještě miliony let.', 'nastenka:svetlo', { o: 'Světlo se prodírá od pohaslého jádra k povrchu, který svítí dál.' }),
        R('Druhým podezřelým jsou neutrina. Fyzik Bruno Pontecorvo napsal už v roce 1967, že se cestou mohou měnit na jiný druh.', 'nastenka:neutrina', { o: 'Druhá fotka: neutrino letí od Slunce a cestou mění barvu.' }),
        R('Detektor by pak zachytil jen polovinu. Napsal to dřív, než kdokoli neutrina ze Slunce změřil.', 'nastenka:polovina', { o: 'Do detektoru přilétají dva druhy, zableskne se jen jeden.' }),
        R('Kdo z nich má pravdu?', 'nastenka:kdo', { pauza: 1200, o: 'Celá nástěnka a dva otazníky.' }),
      ],
    },
    {
      id: 'p02.kanada',
      od: 'nastenka:kdo',
      nazev: 'Koule v Kanadě',
      cil: 'Vyvrcholení: posluchač sám přepíná druhy neutrin a Slunce se rozsvítí naplno.',
      z: ["mcdonald2015","sno_nim2000","sno2002","sno2013","nobel2015","superk_detektor"],
      fn: ["F-NEU-04","F-NEU-06"],
      r: [
        R('Rozhodne Kanada. Dva kilometry pod zemí, v dole na nikl, stojí koule s tisícem tun těžké vody.', 'koule:1', { o: 'Koule SNO v kleci s čidly dva kilometry pod zemí, 12 metrů napříč.' }),
        R('Neutrina jsou totiž tří druhů. Slunce vyrábí jen jeden z nich, elektronová neutrina.', 'koule:tri', { o: 'Tři barevná světla se jmény. Slunce posílá jen první z nich.' }),
        R('Japonská nádrž vidí hlavně tenhle jeden druh. Kanadská koule zachytí stejně dobře všechny tři.', 'koule:srovnani', { o: 'Japonsko a Kanada vedle sebe: vlevo se zableskne skoro jen jeden druh, vpravo všechny tři.' }),
        R('Zkus to. Přepni na první druh.', 'druhy:1', { ceka: 1, o: 'Přepínač tří druhů neutrin. V kouli se rozsvítí Slunce na třetinu.' }),
        R('Elektronová neutrina. Slunce svítí jen na třetinu.'),
        R('Přidej druhý druh.', 'druhy:2', { ceka: 1, o: 'Dvě třetiny.' }),
        R('A třetí.', 'druhy:3', { ceka: 1, pauza: 1200, o: 'Slunce se rozsvítí naplno, prstenec kolem koule je celý.' }),
        R('Žádné neutrino nechybělo. Neutrina se cestou ze Slunce jen změnila na druhy, které starší detektory skoro neviděly.', 'koule:zmena', { o: 'Z jádra Slunce letí jeden druh, cestou ven se dvě třetiny přebarví. Neubylo ani jedno.' }),
        R('Slunci nic není. Svítí, jak má.', 'koule:slunce', { o: 'Skutečný snímek Slunce přes celý obraz.' }),
        R('Bylo to v roce 2002. Za objev, že se neutrina mění, dostali v roce 2015 Nobelovu cenu fyzici z japonského i z kanadského detektoru.', 'koule:nobel', { o: 'Rok 2002. Potom oba detektory a jména: Takaaki Kajita, Arthur B. McDonald, Nobelova cena 2015.' }),
      ],
    },
    {
      id: 'p02.snimek',
      od: 'koule:nobel',
      nazev: 'Snímek o půlnoci',
      cil: 'Zavřít otázku ze začátku, přidat překvapení noc × den a vystřelit Čechovovu pušku (dvě tmavá místa) jako háček na P03.',
      z: ["superk_dn2014","superk_sk4","yuan2023"],
      fn: ["F-NEU-05","F-NEU-02"],
      r: [
        R('A jsme zpátky u okna. Snímek je hotový.', 'noc:hotovy', { o: 'Zimní okno, do obrazu přijede hotová fotka.' }),
        R('Slunce o půlnoci. Expozice pět set nocí. Foceno skrz podlahu.', 'noc:popisek', { o: 'Popisek pod fotkou: Slunce o půlnoci, 500 nocí, skrz podlahu.' }),
        R('A ještě jedna drobnost. V noci svítí tohle Slunce asi o tři procenta jasněji než ve dne.', 'noc:nocden', { o: 'Dvě fotky, v noci a ve dne: +3 %.' }),
        R('Cestou Zemí se totiž část neutrin změní zpátky na elektronová. A ta detektor vidí nejlépe.', 'zeme:premena', { o: 'Neutrina uvnitř Země mění barvu zpátky na elektronová.' }),
        R('Slunce tedy svítí i o půlnoci. Jen zespodu a dokonce o kousek víc.', 'noc:svit', { o: 'Krajina, kterou zespodu prosvěcuje proud neutrin.' }),
        R('A ta dvě tmavá místa hluboko v Zemi? Možná jsou to zbytky cizí planety, která do Země kdysi narazila.', 'zeme:mista2', { o: 'Obě tmavá místa a obrys cizí planety velké jako Mars.' }),
        R('Při té srážce nejspíš vznikl Měsíc. Ale to je jiný příběh.', 'zeme:srazka', { o: 'Srážka obou světů, potom Měsíc.' }),
        R('Neutrinový pohled na Slunce ti tu nechám, najdeš ho mezi filtry Slunce. A průhlednou Zemi na kartě Země.', 'noc:konec', { o: 'Zimní nebe, poslední neutrina a meteor.' }),
      ],
    },
  ],
};

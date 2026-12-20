# Slunce o půlnoci (příběh P02): odkud jsou čísla a co je ilustrace (verze 3.1)

## Data
| Co | Pramen | Kde v aplikaci |
|---|---|---|
| Stavba Země: vnější jádro z tekutého železa do 3 480 km od středu, vnitřní pevné do 1 221,5 km | **PREM**, Dziewonski a Anderson 1981, PEPI 25, 297 | průhledná Země (`src/render/ilu_zeme.js`) |
| Dvě rozlehlé oblasti u dna pláště pod Afrikou a Tichým oceánem; africká sahá asi 1 000 km nad jádro, tichomořská nejméně 400–500 km, dohromady skoro polovina povrchu jádra | Garnero a McNamara 2008, Science 320, 626 | tmavá místa v plášti |
| Ta místa jako možné zbytky planety, jejíž srážka se Zemí dala vzniknout Měsíci | Yuan a kol. 2023, Nature 623, 95 (hypotéza) | závěr příběhu |
| Kde ve Slunci vznikají neutrina; silná z bóru 8 jen v samém středu | Giunti a Laveder 2003; standardní modely Slunce B16 (Vinyoles a kol. 2017, ApJ 835, 202) | Slunce v neutrinech |
| Super-Kamiokande: nádrž 39,3 × 41,4 m, vnitřní část 33,8 m v průměru a 36,2 m vysoká, 11 146 čidel o průměru 50 cm, 1 000 m pod horou Ikeno (36,4° s. š., 137,3° v. d.) | Fukuda a kol. 2003, NIM A 501, 418; ICRR Tokio | nádrž (`src/render/ilu_detektor.js`), popisek Kamioka |
| SNO: akrylová koule 12 m s 1 000 t těžké vody, 9 456 čidel o průměru 20 cm s koncentrátory na kostře o průměru 17,8 m, 2 092 m pod zemí u Sudbury | Boger a kol. 2000, NIM A 449, 172; SNO 2013, Phys. Rev. C 88, 025501 | koule v Kanadě |
| 65 443 neutrin ze Slunce za 2 970 dní (asi 22 za den); 1 536 dní z toho v noci | Super-Kamiokande IV 2024, Phys. Rev. D 109, 092001 | počet teček na snímku (11,4 za noc) |
| Směr elektronu s přesností asi 25° | Hosaka a kol. 2006, Phys. Rev. D 73, 112001 | rozmazání teček: Gauss 20° v každé ose (průměrná odchylka 25°) |
| Kolik neutrin mělo přiletět: necelá polovina | Super-K 2,336 proti 5,25 × 10⁶ cm⁻² s⁻¹ všech druhů (SNO 2013) | snímek „jak měl vypadat“ (2,25× víc teček) |
| Elektronových je 0,317 celku | SNO 2013 | přepínač druhů, první stupeň |
| V noci o 3,2 ± 1,1 ± 0,5 % víc než ve dne | Renshaw a kol. 2014, Phys. Rev. Lett. 112, 091805 | sloupce noc × den |

Všechna čísla, která průvodkyně v P02 říká, přepočítává zkouška `npm run test:pribehy` (13 tvrzení s mezemi).

## Co je ilustrace
- **Průhledná Země** a barvy uvnitř ní. Záře vrstev roste s délkou paprsku uvnitř vrstvy; skutečná Země je neprůhledná
  a neutrina nesvítí.
- **Tmavá místa v plášti** mají tvar zploštělého elipsoidu 6 000 × 1 000 km se středem pod jižní Afrikou (15° j. š., 20° v. d.)
  a pod jižním Pacifikem (10° j. š., 165° z. d.). Skutečné oblasti jsou nepravidelné a tichomořská je nižší.
- **Čára cesty neutrina** od Slunce Zemí až k posluchači. Směr je skutečný: Slunce je o půlnoci zimního slunovratu v Českém
  ráji 62,9° pod obzorem, čára prochází vnějším jádrem.
- **Slunce v neutrinech:** záře o šířce 0,1 poloměru Slunce (všechna neutrina) a 0,045 (silná z bóru 8) podle rozložení vzniku
  v modelech Slunce; obrys fotosféry je jen pro orientaci.
- **Nádrž a koule:** čidla v pravidelné mřížce podle rozměrů z článků; kužel modrého světla a kroužek na stěně jsou kreslené
  (úhel kužele 42° ve vodě je skutečný, kroužek je přehnaně jasný a trvá déle).
- **Snímek z teček je spočítaný, ne vyfocený:** počet teček za noc, rozmazání a poměr k očekávání podle měření; polohy
  jednotlivých teček jsou náhodné. Falešné tečky (radioaktivita, kosmické záření) jsou odhad: na dvě pravé jedna v poli ±60°.
- **Slábnutí očekávaného snímku** (podezřelý Slunce): kdyby jádro hřálo méně, ubylo by teček na snímku „jak měl vypadat“.
- **Přepínač druhů:** elektronová změřil SNO; zbytek přepínač dělí napůl mezi mionová a tauonová – zjednodušení, úhel
  směšování θ23 je blízko 45° a přesně se zatím měří (sin²θ23 asi 0,47 až 0,57). Jas koule podle zapnutých druhů je ilustrace.
- **Odhad** „kolik neutrin nádrž za den zachytí“: volby milion, tisíc, sto, dvacet; správně je asi 22.

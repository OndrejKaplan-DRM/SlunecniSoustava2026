# Slza stará 13,8 miliardy let (příběh P14): odkud jsou čísla a co je ilustrace (verze 3.2)

## Data
| Co | Pramen | Kde v aplikaci |
|---|---|---|
| Stáří vesmíru 13,787 miliardy let | Planck Collaboration 2020, A&A 641, A6 | kalendář vesmíru: 1 den = 37,77 milionu let, 1 vteřina = 437 let |
| Kosmický kalendář (dějiny vesmíru jako jeden rok) | Sagan 1977, The Dragons of Eden; přepočteno na 13,787 miliardy let | kalendář vesmíru v horním pruhu |
| Lidé jako my asi 300 tisíc let | Hublin a kol. 2017, Nature 546, 289 (Džebel Irhúd) | 11,4 minuty před půlnocí (lupa posledního dne) |
| Písmo asi před 5 200 lety | obecně uváděné datum prvních zápisů v Mezopotámii | posledních 12 vteřin roku |
| Země 4,54 miliardy let, Slunce 4,567 miliardy let | obecně přijímaná stáří (meteority, horniny) | 2. září |
| Teplota v prvních minutách: T = √(0,74 / t) MeV do 4 s, √(1,32 / t) MeV potom (1 MeV = 1,16 · 10¹⁰ K) | vztah teploty a času v raném vesmíru (učebnice kosmologie, záření s neutriny před a po zániku párů elektron–pozitron) | teploměr a hodiny pece; „šestsetkrát žhavější než střed Slunce“ po 1 s, miliarda stupňů po 3 minutách |
| Po 20 minutách asi 75 % vodíku a 25 % helia podle hmotnosti, stopa lithia | standardní model prvotní nukleosyntézy, Yp ≈ 0,245 | výsledek pece |
| Prvotní deuterium 2,527 · 10⁻⁵ (asi 25 na milion vodíků) | Cooke, Pettini a Steidel 2018, ApJ 855, 102 | levá miska (1 těžký vodík na 40 000) |
| Deuterium vzniká jen ve Velkém třesku, hvězdy ho jen spalují | Epstein, Lattimer a Schramm 1976, Nature 263, 198 | kapitola Otisk |
| Deuterium v oceánské vodě 155,76 na milion (asi 1 z 6 420), tj. 6,16 × víc než z pece | Hagemann, Nief a Roth 1970, Tellus 22, 712 | pravá miska (6 těžkých vodíků na 40 000), lupa na slzu |
| 30–50 % vody v oceánech je z ledu mezihvězdného mračna, starší než Slunce | Cleeves a kol. 2014, Science 345, 1590 | mračno s ledem, kalendář 1. září |
| Mračna mezi hvězdami kolem 10 K (−263 °C) | typická teplota hustých molekulových mračen | teploměr mračna „−260 °C“ |
| Kyslík v galaxii JADES-GS-z14-0, kterou vidíme asi 300 milionů let po Velkém třesku | ESO 20. 3. 2025 (eso2507), měření ALMA | značka „kyslík v galaxii“ 8. ledna |
| Hvězda 20 hmotností Slunce žije asi 9–10 milionů let | Ekström a kol. 2012, A&A 537, A146 | hvězda v řezu |
| Hmotné hvězdy vyvrhnou kyslík hlavně při výbuchu | Woosley a Weaver 1995, ApJS 101, 181 | výbuch hvězdy, tabulka původu |
| Asi 117 miliard kdy narozených lidí | Population Reference Bureau 2022 | počítadlo cizích slz |
| Vody na Zemi 1,386 · 10²¹ kg | USGS Water Science School | počítadlo cizích slz |
| Slzy: v oku asi 6 µl, bazální tvorba řádově 1 µl za minutu | Mishima a kol. 1966, Invest. Ophthalmol. 5, 264 | počítadlo cizích slz |
| Voda pobude ve vzduchu v průměru 8–10 dní | van der Ent a Tuinenburg 2017, HESS 21, 779 | závěr „asi devět dní“ |

Všechna čísla, která průvodkyně v P14 říká, přepočítává zkouška `npm run test:pribehy` (blok CISLA3, 20 tvrzení s mezemi).

## Odhad
- **Cizí slzy:** 117 miliard lidí × průměrně 25 let života × asi 2 ml slz denně = asi 2 · 10¹² kg slz; děleno vodou Země
  1,386 · 10²¹ kg = 1,5 · 10⁻⁹. Kapka 10 µl má asi 10²¹ atomů → asi 1,5 bilionu atomů, které už byly ve slze někoho jiného
  (rozpětí 0,35–3,2 bilionu podle předpokladů). Předpokládá se dokonalé promíchání; počítají se atomy, ne molekuly.
  Průvodkyně to říká jako odhad a počítadlo má štítek „odhad“.

## Co je ilustrace (verze 3.2)
Původ a licence každého obrazu jsou v `ILUSTRACE.md`, v aplikaci pod 📚 u kapitoly.
- **Zimní okno a slza na skle:** krajina je skutečné panorama, slza je vykreslená v Blenderu s toutéž krajinou kolem, proto se v ní
  láme vzhůru nohama jako ve skutečné kapce.
- **Uvnitř slzy:** molekuly vody se skutečným úhlem H–O–H 104,45° a van der Waalsovými poloměry, rozestupy jen pro oko; deuterium
  světle modře.
- **Pole 6 400 vodíků a miska se 40 000 kuličkami:** kuliček je opravdu tolik, kolik říká popisek (nasypal je výpočet `tools/ilustrace/misky/nasyp.c`);
  1 a 6 modrých ze 40 000 je skutečný poměr (6,16).
- **Rok vesmíru:** devět z dvanácti oken jsou skutečné snímky. Září (Země s prvním mořem), říjen (sinice) a listopad (buňka
  s jádrem) jsou vlastní obrazy z příběhu P15.
- **Pec prvních minut:** 84 protonů a 12 neutronů (poměr 7 : 1 při vzniku deuteria); teplota a čas jsou spočítané, barvy žáru
  a pohyb částic jen pro oko, skvrny v žáru jsou ze skutečné mapy reliktního záření.
- **Hvězda v řezu:** slupky schematicky, ne v měřítku. **Galaxie s kyslíkem, hvězda WR 124 a zbytek hvězdy Cassiopeia A** jsou
  snímky Webbova dalekohledu a soustavy ALMA. Světlo, které se z uzlíků sesype do slzy, je obraz.
- **Mračno Chamaeleon I a mladá hvězda HL Tauri** jsou skutečné snímky; zrnko prachu, na kterém roste led, je vlastní model
  zvětšený mnohokrát.
- **Koloběh vody:** čtyři skutečná místa z panoramat. Lidé na břehu jsou postavy ze stínohry, světla ve vlnách jejich slzy.
- **Čtyři stáří:** světla ze slzy míří na svá místa v kalendáři vesmíru, jejich dráha nic neměří.

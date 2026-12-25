# Dvanáct principů na povrchu těles – měření 25. 12. 2026 (verze 3.3)

Nástroj `tools/test/principy.mjs`: kolik procent bodů obrazu se změní, když se princip vypne (týž okamžik a pohled, 640 × 360, kvalita 2;
bod se počítá, když se tři barvy dohromady změní o víc než 15 stupňů). Scéna při měření stojí a snímky se kreslí na povel; na začátku
i na konci řádku se srovnají dva stejné snímky a řádek platí, jen když se neliší. Dvojice obrazů dělá `tools/test/principy_prehled.mjs`.

- **Číslo** = princip je na tělese vidět; velikost závisí na záběru.
- **·** = princip na tělese platí, ale v tomto pohledu není co ukázat (pod 0,05 % obrazu).
- **×** = princip tam nemá fyzikální smysl a aplikace ho tam nedělá.
- **opar** = stálá součást atmosféry (Venuše, Titan), vypínač mlhy ho nevypíná.

| Místo | Procedural Noise | Normal Mapping | Roughness Map | Ambient Occlusion | Soft Shadows | Subsurface Scattering | Planar Reflection | Water Caustics | Fresnel Rim | Volumetric Fog | Emissive Bloom | ACES Tone Mapping |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Země – pláž | 1,8 | 1,5 | · | · | · | · | 0,25 | · | 3 | · | · | 24,5 |
| Země – mělčina | 0,51 | 0,3 | · | · | · | · | 0,83 | 7,5 | 1,2 | · | · | 28,3 |
| Země – les ráno | · | · | · | 1,3 | 2,8 | · | · | · | · | 12,5 | · | 16 |
| Země – město večer | · | · | · | 0,08 | · | · | · | · | · | · | · | 35,8 |
| Merkur | 11,4 | 11,3 | 0,2 | 0,12 | 0,07 | × | × | × | · | × | · | 31,2 |
| Venuše | 26,2 | 2 | · | 0,34 | × | × | × | × | 40,9 | opar | · | 59,5 |
| Měsíc | 2,3 | 2,3 | 0,24 | 0,07 | 0,15 | × | × | × | · | × | · | 26,9 |
| Mars | 0,63 | 0,56 | 1 | · | · | × | × | × | 1,4 | 2,8 | · | 11,9 |
| Phobos | 3,5 | 3,3 | 1,4 | 0,64 | 0,5 | × | × | × | · | × | · | 26,4 |
| Ceres | 8,1 | 8,1 | 0,1 | 0,1 | 0,16 | × | × | × | · | × | · | 12,9 |
| Io – pláň | 9,4 | 7,9 | 15,5 | 0,06 | 0,16 | 1,1 | × | × | · | × | · | 37,8 |
| Io – Loki v noci | · | · | · | · | · | · | × | × | 0,31 | × | 10,6 | 1,5 |
| Europa | · | · | 9,4 | · | · | · | × | × | · | × | · | 0,96 |
| Ganymedes | 6,7 | 6 | 9,9 | · | 0,18 | 25,3 | × | × | 0,14 | × | · | 9 |
| Kallisto | 0,53 | 0,21 | 8,9 | · | · | 0,62 | × | × | · | × | 1 | 2,3 |
| Titan – Huygens | 1,9 | · | · | 1,5 | × | · | · | × | 27,8 | opar | · | 44,8 |
| Titan – Ligeia | 8,2 | · | · | 0,08 | × | · | 1,1 | × | 23,3 | opar | · | 24,5 |
| Enceladus | 5,4 | 2,9 | 10,3 | · | 0,08 | 7 | × | × | · | × | 0,19 | 45,3 |
| Triton | 9,3 | 5 | 13,4 | 0,1 | 0,07 | 36,4 | × | × | · | × | · | 25 |
| Pluto | 4,2 | 1,4 | 15,8 | · | · | 7,5 | × | × | · | × | · | 25,5 |
| 67P | 11,2 | 11,1 | 1,5 | 0,08 | 0,35 | × | × | × | 0,07 | × | · | 1,7 |

## Proč někde princip není

| Princip | Kde chybí | Důvod |
|---|---|---|
| Soft Directional Shadows | Venuše, Titan | Slunce je za mraky a oparem, světlo jde ze všech stran a ostrý ani měkký stín nevznikne |
| Subsurface Scattering | Merkur, Měsíc, Mars, Phobos, Ceres, 67P | prach a kámen světlo skoro nepropustí; platí v ledu, sněhu, listí a v jinovatce oxidu siřičitého na Io |
| Planar Reflection | vše mimo Zemi a Titan | jinde není kapalina na povrchu; láva na Io má na hladině matnou kůru |
| Water Caustics | vše mimo Zemi | potřebují průzračnou vodu a přímé Slunce; na Titanu je světlo rozptýlené |
| Volumetric Fog | tělesa bez vzduchu | mlha a paprsky potřebují vzduch nebo prach v něm |
| Emissive Bloom | vidět jen u zdrojů světla | láva, kotouč Slunce, okna a lampy; na osvětlené půdě není co by zářilo |

Měkké stíny se srovnávají s dřívějšími stíny (stejně ostrý okraj všude), ne s obrazem bez stínů, proto jsou čísla malá.

Řádky z ranního měření před opravou reliéfu (odpoledne neopakované): Země – město večer, Pluto, 67P.

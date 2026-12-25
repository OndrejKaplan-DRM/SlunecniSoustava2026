// Moře z metanu na Titanu a lávová jezera na Io (3.3): střed, poloosy a natočení náhradní elipsy, na jejímž okraji se přistává.
// Středy a délky: IAU Gazetteer of Planetary Nomenclature (planetarynames.wr.usgs.gov, čteno 25. 12. 2026: Kraken Mare 68,0° s. š.,
// 310,0° z. d., 1 170 km, rozsah šířek 55–81°; Ligeia Mare 79,7° / 247,9°, 500 km; Punga Mare 85,1° / 339,7°, 380 km; Ontario Lacus
// −72,0° / 183,0°, 235 km). Loki Patera asi 200 km (Mura a kol. 2024, Communications Earth & Environment 5). Kratší poloosy a natočení
// jsou odhad z plochy a z radarových map, tvar břehu je náhodný; rozměry jezera u sopky Pele z paměti – neověřeno.
// [název, šířka °, východní délka °, delší poloosa km, kratší poloosa km, natočení delší osy od severu k východu °]
export const JEZERA = {
  titan: [
    ['Kraken Mare', 68, 50, 585, 270, 12],
    ['Ligeia Mare', 79.7, 112.1, 250, 160, 60],
    ['Punga Mare', 85.1, 20.3, 190, 100, 80],
    ['Ontario Lacus', -72, 177, 117, 40, 35],
  ],
  io: [
    ['Loki Patera', 12.6, 51.1, 101, 96, 20],
    ['Pele', -18.7, 104.7, 15, 10, 70],
  ],
};
/* čím je jezero vyplněné (render/breh.js VODY) a z čeho je břeh; barvy odhad: Titan podle snímku sondy Huygens (hnědé organické
   látky na ledu), Io ztuhlá láva se sirnými usazeninami */
export const BREHY = {
  titan: {
    voda: 'metan',
    pisek: [0.17, 0.125, 0.075],
    skala: [0.25, 0.195, 0.13],
    oblazky: 0.65,
    clen: 0.72,
    jezero: false,
  },
  io: {
    voda: 'lava',
    pisek: [0.085, 0.074, 0.06],
    skala: [0.2, 0.165, 0.1],
    oblazky: 0.9,
    clen: 0.35,
    jezero: true,
    vrstva: 'cedic',
  },
};

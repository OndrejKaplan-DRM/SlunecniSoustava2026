// Soustava 200 – fotky Výprav vesmírem (3.0): veřejné snímky NASA (a partnerů) z images.nasa.gov, zmenšené na 960 px (WebP).
// Původ každé fotky: zdroje/vypravy_foto.json a CREDITS.md. src() vrací cestu přes AS (verze na flashku má soubory vložené).
import { AS } from '../../core/asset.js';

const F = (f, t, z) => ({ src: () => AS('vypravy/foto/' + f + '.webp'), t, z });

export const FOTO = {
  tecka: F('tecka', 'Bledě modrá tečka: Země ze vzdálenosti šesti miliard kilometrů (Voyager 1, 14. 2. 1990; nové zpracování 2020)', 'Foto: NASA/JPL-Caltech (PIA23645)'),
  xdf: F('xdf', 'Hubbleovo extrémně hluboké pole: skoro každá tečka je galaxie', 'Foto: NASA/GSFC (GSFC_20171208_Archive_e001651)'),
  webb_pole: F('webb_pole', 'První hluboké pole Webbova dalekohledu (kupa SMACS 0723, 2022)', 'Foto: NASA ESA CSA STScI (webb_first_deep_field)'),
  wmap: F('wmap', 'Reliktní záření ve třech generacích: COBE, WMAP a Planck', 'Foto: NASA/JPL-Caltech/ESA (PIA16874)'),
  krab: F('krab', 'Krabí mlhovina, pozůstatek supernovy z roku 1054', 'Foto: NASA/ESA/JPL/Arizona State Univ. (PIA03606)'),
  enceladus_gejzir: F('enceladus_gejzir', 'Gejzíry Enceladu proti Slunci (Cassini, 2005)', 'Foto: NASA/JPL/Space Science Institute (PIA07758)'),
  io_tvashtar: F('io_tvashtar', 'Io se sopečným oblakem sopky Tvashtar nahoře (New Horizons, 2007)', 'Foto: NASA/Johns Hopkins University Applied Physics Laboratory/Southwest Research Institute (PIA10249)'),
  titan_jezera: F('titan_jezera', 'Pobřeží moře Kraken Mare na Titanu v radaru sondy Cassini', 'Foto: NASA/JPL-Caltech/ASI (PIA19051)'),
  zare_iss: F('zare_iss', 'Polární záře z Mezinárodní vesmírné stanice', 'Foto: NASA/JSC (iss023e058455)'),
  jupiter_zare: F('jupiter_zare', 'Polární záře Jupiteru v ultrafialovém světle (Hubble, 2016)', 'Foto: NASA/GSFC (hubble-captures-vivid-auroras-in-jupiters-atmosphere_28000029525_o)'),
  phobos_zatmeni: F('phobos_zatmeni', 'Phobos přechází přes Slunce, jak ho vyfotilo vozítko Perseverance (2022)', 'Foto: NASA/JPL-Caltech/ASU/MSSS/SSI (PIA25179)'),
  sgra: F('sgra', 'První snímek černé díry v srdci naší Galaxie, Sagittarius A* (Event Horizon Telescope, 2022)', 'Foto: EHT Collaboration (ESO, eso2208-eht-mwa, CC BY 4.0)'),
  slunce_vlny: F('slunce_vlny', 'Slunce ve dvou vlnových délkách ultrafialového světla (SDO): chromosféra a koróna', 'Foto: NASA/GSFC/Solar Dynamics Observatory (PIA20214)'),
};

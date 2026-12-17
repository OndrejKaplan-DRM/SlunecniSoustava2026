// Soustava 200 – témata Výprav vesmírem (3.0). 25 míst; díl c má téma TEMATA[(c − 1) mod 25] a variantu ⌊(c − 1) / 25⌋.
// Prázdné místo (null) = téma se teprve píše; jeho čtyři díly jsou ve výběru „připravuje se“.
import slunce from './t_slunce.js';
import vznik from './t_vznik.js';
import prstence from './t_prstence.js';
import mesice from './t_mesice.js';
import obri from './t_obri.js';
import stit from './t_stit.js';
import voyager from './t_voyager.js';
import cernadira from './t_cernadira.js';
import hlubiny from './t_hlubiny.js';

export const TEMATA = [
  slunce, // 001, 026, 051, 076
  vznik, // 002, 027, 052, 077
  prstence, // 003, 028, 053, 078
  mesice, // 004, 029, 054, 079
  obri, // 005, 030, 055, 080
  stit, // 006, 031, 056, 081
  null, // 007 Výprava do středu světů (průřezy)
  voyager, // 008, 033, 058, 083
  null, // 009 Nebe z jiných světů (souhvězdí, Proxima)
  cernadira, // 010, 035, 060, 085
  hlubiny, // 011, 036, 061, 086
  null, // 012 Hvězdy, které vybuchly (supernovy)
  null, // 013 Tanec stínů (zatmění)
  null, // 014 Na hraně rychlosti světla
  null, // 015 Kde všude je voda
  null, // 016 Hledání života
  null, // 017 Západy Slunce na jiných světech
  null, // 018 Tuláci Sluneční soustavy (komety, planetky)
  null, // 019 Měsíc, náš souputník
  null, // 020 Rudá planeta
  null, // 021 Peklo pod mraky (Venuše)
  null, // 022 Ledoví obři
  null, // 023 Na kraji soustavy (Pluto, Kuiperův pás)
  null, // 024 Jak velký je vesmír
  null, // 025 Procházky po povrchu (přistání a výhledy)
];

// Soustava 200 – stínohra (3.1, F-SLU-10): dějiny lidí jako stíny na stěně z ohně, zatímco světlo bloudí Sluncem.
// Všechny postavy jsou vlastní kresba z kódu (papírové loutky na tyčkách), žádný cizí obrázek. Věstonická venuše je volná
// silueta podle fotografie originálu (Moravské zemské muzeum), Galileo promítá obraz Slunce na papír (tak kreslil skvrny roku 1612;
// do Slunce se dalekohledem nikdy nedívá přímo).
const CSS = `
#pb-stin { inset: 0; width: 100%; height: 100%; z-index: 55; mix-blend-mode: multiply; opacity: 0; transition: opacity 1.1s; }
#pb-stin.on { opacity: 0.93; }
#pb-stin .s { fill: #2b0c02; stroke: #2b0c02; stroke-width: 0; }
#pb-stin .c { fill: none; stroke: #2b0c02; stroke-linecap: round; stroke-linejoin: round; }
#pb-stin .svet .s { fill: #ffc873; } #pb-stin .svet .c { stroke: #ffc873; } #pb-stin .svet .tyc { display: none; } #pb-stin .o { fill: none; stroke: #ffc873; stroke-linecap: round; } #pb-stin .p { fill: #ffc873; stroke: none; }
#pb-stin .scena { animation: pbPrijd 1.5s cubic-bezier(.2,.8,.3,1) both; transform-origin: 800px 900px; }
@keyframes pbPrijd { from { transform: translateY(150px) rotate(-1.6deg); } }
@keyframes pbNoha { from { transform: rotate(13deg); } to { transform: rotate(-13deg); } }
@keyframes pbHoup { from { transform: translateY(0); } to { transform: translateY(-5px); } }
@keyframes pbRuka { from { transform: rotate(-5deg); } to { transform: rotate(7deg); } }
@keyframes pbJde { from { transform: translateX(0); } to { transform: translateX(var(--jde, 60px)); } }
#pb-stin .na { animation: pbNoha 0.95s ease-in-out infinite alternate; } #pb-stin .nb { animation: pbNoha 0.95s ease-in-out infinite alternate-reverse; }
#pb-stin .houp { animation: pbHoup 0.95s ease-in-out infinite alternate; } #pb-stin .ruka { animation: pbRuka 1.7s ease-in-out infinite alternate; }
@keyframes pbPrsty { from { transform: rotate(1.4deg) translate(5px, 2px); } to { transform: rotate(-1.2deg) translate(-3px, -2px); } } #pb-stin .prsty { animation: pbPrsty 1.9s ease-in-out infinite alternate; }
#pb-stin .jde { animation: pbJde 9s linear both; }
@media (prefers-reduced-motion: reduce) { #pb-stin * { animation: none !important; } }
`;
const bod = (x, y, uh, l) => [x + Math.sin((uh * Math.PI) / 180) * l, y + Math.cos((uh * Math.PI) / 180) * l];
/* končetina: kloub (x, y), úhly od svislice (° dopředu), délky, šířka */
const kon = (x, y, a, b, l1, l2, w, tr = '') => {
  const [p, q] = bod(x, y, a, l1),
    [r, s] = bod(p, q, b, l2);
  return `<path class="c ${tr}" style="transform-origin:${x}px ${y}px" stroke-width="${w}" d="M${x} ${y}L${p.toFixed(1)} ${q.toFixed(1)}L${r.toFixed(1)} ${s.toFixed(1)}"/>`;
};
/* postava vysoká 100 jednotek, stojí v počátku; o = { n: [[kyčel, koleno], …], r: [[rameno, loket], …], naklon, sirka, hlava, chuze } */
function postava(x, y, h, smer, o = {}) {
  const w = o.sirka || 1,
    n = o.n || [
      [14, 4],
      [-14, -22],
    ],
    r = o.r || [
      [22, 34],
      [-18, 4],
    ],
    k = o.naklon || 0;
  const sh = [Math.sin((k * Math.PI) / 180) * 32, -48 - Math.cos((k * Math.PI) / 180) * 32],
    hl = [sh[0] + Math.sin((k * Math.PI) / 180) * 13, sh[1] - 13];
  return `<g transform="translate(${x} ${y}) scale(${(h / 100) * smer} ${h / 100})"><path class="c tyc" stroke-width="1.6" opacity=".55" d="M0 -40V70"/><g class="${o.chuze ? 'houp' : ''}">
${kon(0, -48, n[1][0], n[1][1], 25, 23, 9.5 * w, o.chuze ? 'nb' : '')}${kon(0, -48, n[0][0], n[0][1], 25, 23, 10 * w, o.chuze ? 'na' : '')}
${kon(sh[0], sh[1] + 4, r[1][0], r[1][1], 17, 17, 7 * w, o.ruka ? 'ruka' : '')}
<path class="c" stroke-width="${19 * w}" d="M0 ${-50}L${(sh[0] * 0.86).toFixed(1)} ${(sh[1] + 7).toFixed(1)}"/>${o.telo || ''}
<ellipse class="s" cx="${hl[0].toFixed(1)}" cy="${hl[1].toFixed(1)}" rx="${7 * (o.hl || 1)}" ry="${8.4 * (o.hl || 1)}"/>${o.hlava ? `<g transform="translate(${hl[0].toFixed(1)} ${hl[1].toFixed(1)})">${o.hlava}</g>` : ''}
${kon(sh[0], sh[1] + 4, r[0][0], r[0][1], 17, 17, 7.4 * w, o.ruka ? 'ruka' : '')}${o.navic || ''}</g></g>`;
}
const ostep = (x, y, uh, l) => {
  const [a, b] = bod(x, y, uh, -l * 0.62),
    [c, d] = bod(x, y, uh, l * 0.38),
    [e, f] = bod(x, y, uh, -l * 0.74);
  return `<path class="c" stroke-width="2.6" d="M${a} ${b}L${c} ${d}"/><path class="c" stroke-width="5.5" d="M${a} ${b}L${e} ${f}"/>`;
};
const zem = (d) => `<path class="s" d="${d}"/>`;
const MAMUT = `<path class="s" d="M470 380H428L426 306C398 320 350 324 302 312L298 380H252L246 306C230 302 214 292 205 280L204 380H160L156 266C140 252 128 234 122 214C112 238 104 264 100 292C97 322 92 345 78 360C66 372 46 366 52 352C64 344 70 320 72 290C74 250 78 214 84 186C80 148 96 104 132 90C152 82 176 86 190 102C206 78 236 68 266 80C322 100 402 122 452 170C486 202 492 252 490 300L488 380Z"/>
<path class="c" stroke-width="12" d="M108 206C74 262 28 274 10 226"/><path class="c" stroke-width="9" d="M486 212C506 240 506 262 498 290"/><path class="c" stroke-width="7" d="M206 290l6 30l10 -24l8 32l12 -26l10 34l14 -30l12 30l12 -30l14 32l12 -32l12 30l14 -32l12 26l14 -30l10 24l12 -34"/><circle class="p" cx="116" cy="158" r="4.5"/><path class="o" stroke-width="3" d="M160 128c24 4 34 26 26 52"/>`;
/* Věstonická venuše: vlastní kresba podle fotografie originálu (hlava přechází v krk, šikmé štěrbiny očí, rýha na bocích);
   výška 334 jednotek = 11 cm, ruce jsou ve stejném měřítku (dlaň se zápěstím asi 18 cm) */
const VENUSE = `<path class="s" d="M0 -165C14 -165 22 -157 23 -143C23.500 -130 21 -118 20.500 -107C21 -102 30 -101.500 38 -101C45 -100.500 49.500 -97 50.500 -88C53.500 -70 53.500 -50 51.500 -34C50.500 -26 49.500 -21 51 -15C60 -7 65.500 8 65.500 24C65.500 36 62.500 43 58 48C55 57 48 77 42 97C36 117 31 139 27 157C24 165 13 169 6.500 165C3.500 162 2.600 156 2.600 146L1.600 78H-1.600L-2.600 146C-2.600 156 -3.500 162 -6.500 165C-13 169 -24 165 -27 157C-31 139 -36 117 -42 97C-48 77 -55 57 -58 48C-62.500 43 -65.500 36 -65.500 24C-65.500 8 -60 -7 -51 -15C-49.500 -21 -50.500 -26 -51.500 -34C-53.500 -50 -53.500 -70 -50.500 -88C-49.500 -97 -45 -100.500 -38 -101C-30 -101.500 -21 -102 -20.500 -107C-21 -118 -23.500 -130 -23 -143C-22 -157 -14 -165 0 -165Z"/><path class="o" stroke-width="3" d="M-16.500 -133L-4 -141.500M16.500 -133L4 -141.500M-35 -46C-41 -14 -35 6 -21.500 6.500C-9 7 -3.500 -8 -2.500 -36M35 -46C41 -14 35 6 21.500 6.500C9 7 3.500 -8 2.500 -36M-56 49C-30 56 30 56 56 49"/><ellipse class="p" cx="0" cy="35" rx="5" ry="2.300"/>`;
/* ruka s předloktím zprava: palec nahoře, čtyři prsty drží sošku */
const DLAN = `<path class="s" d="M262 118C300 96 350 120 396 176C430 218 452 262 486 300L800 520V760L600 620C540 560 470 470 420 424C372 396 320 372 288 330C262 290 246 150 262 118Z"/><path class="c" stroke-width="47" d="M318 168C276 96 208 8 150 -40C128 -58 104 -70 79 -70"/><path class="c" stroke-width="58" d="M322 176C296 130 266 88 236 50"/><path class="c" stroke-width="42" d="M300 190C240 132 178 78 124 46C112 39 99 35 88 35"/><path class="c" stroke-width="50" d="M306 196C270 160 232 124 196 96"/><path class="c" stroke-width="42" d="M300 246C236 200 168 146 112 117C100 110 88 105 76 105"/><path class="c" stroke-width="50" d="M306 250C266 222 226 190 188 162"/><path class="c" stroke-width="40" d="M306 300C246 268 176 218 118 189C104 182 88 177 72 177"/><path class="c" stroke-width="48" d="M312 304C272 282 230 254 190 228"/><path class="c" stroke-width="34" d="M322 350C268 334 208 300 160 268C146 259 128 250 110 248"/><path class="c" stroke-width="42" d="M326 352C290 342 252 324 216 302"/>`;
const palma = (x, y, s) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path class="c" stroke-width="11" d="M0 0C10 -70 4 -120 22 -190"/><path class="c" stroke-width="12" d="M22 -190C-10 -224 -54 -218 -78 -184M22 -190C4 -240 -34 -256 -62 -246M22 -190C30 -244 66 -262 96 -248M22 -190C56 -224 104 -214 122 -178M22 -190C50 -196 84 -176 92 -144M22 -190C-4 -190 -32 -170 -38 -138"/></g>`;
const TELES = `<g transform="translate(905 430) rotate(-27)"><rect class="s" x="-190" y="-13" width="250" height="26" rx="5"/><rect class="s" x="56" y="-19" width="150" height="38" rx="6"/><rect class="s" x="-214" y="-8" width="28" height="16" rx="3"/></g><path class="c" stroke-width="11" d="M890 440L836 742M890 440L952 742M890 440L894 742"/>`;

export const SCENY = {
  /* před 160 000 lety: doba ledová, neandertálec a mamut */
  neandertalec: () =>
    zem('M0 900V770C180 742 330 786 520 764S900 736 1120 760S1450 742 1600 766V900Z') +
    `<g class="jde" style="--jde:-70px"><g transform="translate(900 392)">${MAMUT}</g></g><g class="jde" style="--jde:90px">${postava(
      430,
      776,
      300,
      1,
      {
        chuze: 1,
        sirka: 1.3,
        naklon: 9,
        hl: 1.12,
        r: [
          [64, 112],
          [-26, 10],
        ],
        telo: '<path class="s" d="M-15 -82C-22 -66 -20 -46 -17 -34L-8 -41L0 -33L8 -41L17 -34C21 -50 20 -70 15 -84Z"/>',
        hlava: '<path class="s" d="M-9 -3C-12 -15 8 -17 10 -5C13 -1 10 8 5 12C-3 12 -9 8 -9 -3Z"/>',
        navic: ostep(34, -79, 74, 104),
      }
    )}</g>`,
  /* před 45 000 lety: lidé našeho druhu v Evropě */
  lide: () =>
    zem('M0 900V792C260 752 520 800 800 772S1340 786 1600 750V900Z') +
    `<g class="jde" style="--jde:110px">${postava(360, 792, 210, 1, {
      chuze: 1,
      r: [
        [40, 70],
        [-20, 0],
      ],
      telo: '<path class="s" d="M-11 -82L-16 -34L14 -34L11 -82Z"/>',
      hlava: '<path class="s" d="M2 -9C-11 -10 -11 6 -14 21L-5 23L3 8Z"/>',
      navic: '<ellipse class="s" cx="-13" cy="-70" rx="9" ry="14"/>',
    })}${postava(560, 788, 136, 1, {
      chuze: 1,
      hl: 1.25,
      r: [
        [58, 120],
        [-30, -8],
      ],
    })}${postava(760, 786, 250, 1, {
      chuze: 1,
      r: [
        [70, 120],
        [-24, 6],
      ],
      naklon: 5,
      navic: ostep(33, -80, 12, 118),
    })}${postava(985, 784, 238, 1, {
      chuze: 1,
      naklon: 4,
      r: [
        [96, 150],
        [-22, 2],
      ],
      telo: '<path class="s" d="M-10 -82L-14 -40L12 -40L10 -82Z"/>',
      navic:
        '<path class="c" stroke-width="3.4" d="M26 -70L40 -98"/><path class="s" d="M40 -98c-9 -8 -4 -18 1 -25c2 8 9 12 6 21z"/>',
    })}</g>`,
  /* před 29 000 lety: Věstonická venuše */
  venuse: () =>
    `<g transform="translate(800 440) scale(1.2)"><g>${VENUSE}</g><g class="prsty" style="transform-origin:560px 330px">${DLAN}</g><g transform="scale(-1 1)"><g class="prsty" style="transform-origin:560px 330px;animation-delay:-.9s">${DLAN}</g></g></g>`,
  /* před 4 500 lety: Gíza */
  pyramidy: () =>
    `<path class="s" opacity=".72" d="M980 780L1230 452L1480 780Z"/><path class="s" opacity=".86" d="M430 790L800 300L1170 790Z"/><path class="s" opacity=".6" d="M250 786L440 536L630 786Z"/><path class="o" stroke-width="3" opacity=".7" d="M800 300L868 790"/>` +
    zem('M0 900V800C300 776 620 806 900 790S1400 800 1600 778V900Z') +
    palma(190, 812, 1.28) +
    palma(1440, 806, 1.02) +
    /* stavitelé s kvádrem: prořezaní světle do tmavé pyramidy, nad řádkem titulku */
    `<g class="jde svet" style="--jde:80px"><g transform="translate(96 -66)"><rect class="s" x="430" y="724" width="116" height="66" rx="4"/><path class="c" stroke-width="9" d="M412 800H566"/><path class="c" stroke-width="4" d="M560 776L900 742"/>${postava(
      690,
      806,
      132,
      1,
      {
        naklon: 26,
        n: [
          [34, 14],
          [-34, -44],
        ],
        r: [
          [34, 60],
          [20, 50],
        ],
      }
    )}${postava(770, 806, 132, 1, {
      naklon: 28,
      n: [
        [28, 6],
        [-38, -46],
      ],
      r: [
        [34, 60],
        [20, 50],
      ],
    })}${postava(850, 806, 132, 1, {
      naklon: 26,
      n: [
        [36, 14],
        [-30, -42],
      ],
      r: [
        [34, 60],
        [20, 50],
      ],
    })}</g></g>`,
  /* před 400 lety: Galileo promítá Slunce na papír */
  galileo: () =>
    zem('M0 900V748H1600V900Z') +
    `<path class="c" stroke-width="15" d="M1180 748V610M1290 748V610M1400 748V610M1510 748V610M1130 606H1600"/>${TELES}<path class="s" d="M486 742L520 742L566 604L650 742L686 742L596 560L632 534L622 518L560 552Z" opacity=".9"/><g transform="translate(596 566) rotate(-27)"><rect class="s" x="-10" y="-92" width="13" height="184" rx="3"/><ellipse class="p" cx="10" cy="0" rx="9" ry="52"/><circle class="s" cx="10" cy="-14" r="4"/><circle class="s" cx="11" cy="12" r="5.5"/></g><path class="p" opacity=".5" d="M706 530L610 520L628 620Z"/>` +
    postava(352, 750, 372, 1, {
      naklon: 7,
      n: [
        [4, 2],
        [-6, -8],
      ],
      r: [
        [62, 84],
        [48, 96],
      ],
      ruka: 1,
      telo: '<path class="s" d="M-12 -84C-22 -56 -25 -24 -27 -1H25C23 -26 20 -56 14 -86Z"/>',
      hlava:
        '<path class="s" d="M-8 2C-9 16 4 24 10 13L9 -1Z"/><path class="s" d="M-12 -5C-13 -16 12 -17 12 -5Z"/><path class="c" stroke-width="3.4" d="M-13 -4H13"/>',
    }),
  /* před chvílí: narodíš se ty */
  dite: () =>
    zem('M0 900V780C240 742 560 720 800 728S1360 742 1600 786V900Z') +
    postava(720, 740, 400, 1, {
      n: [
        [6, 2],
        [-9, -12],
      ],
      r: [
        [128, 168],
        [150, 176],
      ],
      telo: '<path class="s" d="M-10 -84C-14 -62 -14 -44 -12 -34H12C13 -48 14 -66 10 -84Z"/>',
      hlava: '<path class="s" d="M2 -9C-11 -10 -10 6 -13 22L-3 25L4 8Z"/>',
    }) +
    `<g class="prsty" style="transform-origin:800px 330px"><g transform="translate(808 250) rotate(6) scale(1.12)"><ellipse class="s" cx="0" cy="0" rx="33" ry="46"/><circle class="s" cx="6" cy="-66" r="31"/><path class="c" stroke-width="18" d="M-22 -20L-50 -34M24 -22L54 -40M-14 36L-30 58M16 36L32 60"/></g></g>`,
};

export function createStinohra() {
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.id = 'pb-stin';
  s.setAttribute('class', 'pb');
  s.setAttribute('viewBox', '0 0 1600 900');
  s.setAttribute('preserveAspectRatio', 'xMidYMax slice');
  document.body.appendChild(s);
  let t = 0,
    je = null;
  const O = {
    ukaz(jm, rychle) {
      clearTimeout(t);
      if (!jm || jm === '0') {
        s.classList.remove('on');
        document.body.classList.remove('pb-stin');
        je = null;
        t = setTimeout(() => (s.innerHTML = ''), rychle ? 0 : 1200);
        return;
      }
      if (!SCENY[jm]) throw new Error('stínohra: neznámý obraz ' + jm);
      const vloz = () => {
        je = jm;
        /* měkký okraj stínu: rozmazání jen jednou přes celou scénu */
        s.innerHTML = `<defs><filter id="pbst" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.2"/></filter></defs><g class="scena"><g filter="url(#pbst)">${SCENY[jm]()}</g></g>`;
        s.classList.add('on');
        document.body.classList.add('pb-stin'); /* titulek leží na tmavé zemi stínohry */
      };
      if (je && !rychle) {
        s.classList.remove('on');
        t = setTimeout(vloz, 620);
      } else vloz();
    },
    stav: () => je,
    prvek: s,
  };
  return O;
}

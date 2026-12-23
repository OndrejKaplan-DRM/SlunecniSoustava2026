// Soustava 200 – kde na obrazovce právě leží okna rozhraní (karta, seznam, lišty, minimapa, údaje vlevo dole): kreslicí vrstvy se jim
// jmény těles a objektů vyhýbají. Obdélníky [vlevo, nahoře, vpravo, dole] se čtou z DOM nejvýš dvakrát za sekundu, ne v každém snímku.
let okna = [],
  kdy = -1e9;
export function oknaRozhrani() {
  const t = performance.now();
  if (t - kdy < 450) return okna;
  kdy = t;
  okna = [];
  for (const el of document.querySelectorAll('.panel, #mini, #hud')) {
    if (!el.clientWidth || !el.clientHeight) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || +cs.opacity < 0.05) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 4 && r.height > 4) okna.push([r.left - 4, r.top - 4, r.right + 4, r.bottom + 4]);
  }
  return okna;
}

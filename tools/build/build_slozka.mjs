// 2.5: verze ve SLOŽCE na disk – dist/ → <cíl>/SlunecniSoustava200_v<verze>/ (index.html, app.js, data/…, Screenshots/, NAVOD.txt).
// Spouští se dvojklikem na index.html (file://), bez serveru a bez internetu, stejně jako verze v jednom souboru.
//
// Proč ne prostě kopie dist/: Chrome stránce otevřené ze souboru nedovolí fetch() sousedních souborů a obrázek ze souboru
// „znečistí“ plátno (WebGL ani getImageData ho nepřečtou). Proto jsou mapy, hudba a zvuky obalené jako skripty
// data/<cesta>.js → S200_A(cesta, typ, base64) a načtou se, až je aplikace chce (rychlejší start a menší paměť než
// soubor 357 MB). Zavaděč v index.html:
//   • window.S200_ASSETS vrátí pro obalenou cestu ji samotnou (src/core/asset.js ani kontroly „soubor na flashku má / nemá
//     dlaždice“ v l2.js a engine.js se nemění),
//   • fetch(cesta) vrátí Response s blobem, img.src = cesta dostane blob: URL (stejný původ → WebGL ho přečte).
// 2.6 (Screenshoter 0.3.0 kreslí stránku přes SVG foreignObject a obrázek ze souboru do snímku nedostane): ikony (icons.webp) jsou
// vložené v index.html jako data URL; fotografie objektů (sky/) jsou taky obalené a <img> z innerHTML dostane blob (pozorovatel
// změn DOM; S200_ASSETS pro ně vrací průhledný 1×1 obrázek s cestou za „#“, ať se nic nenačítá naprázdno); pozadí v atributu
// style (Mléčná dráha) dostane data URL. Složka Screenshots/ je připravená pro snímky (☰ → 📷 Zapnout Screenshoter → poprvé
// vybrat složku aplikace).
//
// Použití: node tools/build/build_slozka.mjs [cílová složka, výchozí /tmp/S200_slozka] [--bez-l2]
import fs from 'fs';
import path from 'path';

const arg = process.argv.slice(2),
  cil = arg.find((a) => !a.startsWith('--')) || '/tmp/S200_slozka',
  bezL2 = arg.includes('--bez-l2');
let html = fs.readFileSync('dist/index.html', 'utf8');
const ver = (/<div class="ver">Verze ([0-9][0-9a-z.]*)/.exec(html) || [])[1];
if (!ver) throw new Error('verze v dist/index.html nenalezena');
const jmeno = 'SlunecniSoustava200_v' + ver.replace(/\./g, '_'),
  out = path.join(cil, jmeno);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const MIME = { '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.json': 'application/json', '.png': 'image/png' };
/* tatáž data jako build_offline.mjs --hi (bez fotografií objektů – ty jsou soubory) */
const obal = [];
const ls = (d) => (fs.existsSync('dist/' + d) ? fs.readdirSync('dist/' + d) : []);
for (const f of ls('maps')) if (f.endsWith('.webp')) obal.push('maps/' + f);
for (const f of ls('maps/dem')) if (f.endsWith('.webp')) obal.push('maps/dem/' + f);
for (const f of ls('maps/hi')) if (f.endsWith('.webp')) obal.push('maps/hi/' + f);
if (!bezL2)
  for (const d of ls('maps/l2'))
    for (const f of ls('maps/l2/' + d)) if (f.endsWith('.webp')) obal.push(`maps/l2/${d}/${f}`);
for (const f of ls('music')) if (MIME[path.extname(f)]) obal.push('music/' + f);
for (const f of ls('sky')) if (f.endsWith('.webp')) obal.push('sky/' + f);
/* 3.0: výpravy – nahrávky průvodkyně (vo/) a fotky (vypravy/foto/) */
for (const f of ls('vo')) if (/\.(mp3|json)$/.test(f)) obal.push('vo/' + f);
for (const f of ls('vypravy/foto')) if (f.endsWith('.webp')) obal.push('vypravy/foto/' + f);
/* 3.0b: atlas stromů krajiny Země */
for (const f of ls('krajina')) if (/\.(webp|png)$/.test(f)) obal.push('krajina/' + f);
/* 3.1: proudění ve vařící vrstvě Slunce */
for (const f of ls('nitro')) if (f.endsWith('.webp')) obal.push('nitro/' + f);
const used = new Set(
  (fs.readFileSync('src/audio/audio.js', 'utf8').match(/'z\d{3}'/g) || []).map((s) => s.slice(1, -1))
);
for (const z of used) obal.push(`zvuky/${z}.mp3`);

let bajtu = 0;
for (const p of obal) {
  const f = path.join(out, 'data', p + '.js');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const b64 = fs.readFileSync('dist/' + p).toString('base64');
  fs.writeFileSync(f, `S200_A(${JSON.stringify(p)},${JSON.stringify(MIME[path.extname(p)])},"${b64}");\n`);
  bajtu += b64.length;
}

/* obyčejné soubory (jen se zobrazují) */
const kopie = (p) => {
  fs.mkdirSync(path.dirname(path.join(out, p)), { recursive: true });
  fs.copyFileSync('dist/' + p, path.join(out, p));
};
for (const p of ['icon.svg', 'icon-180.png', 'maps/milkyway.webp', 'fonts/OFL.txt'])
  if (fs.existsSync('dist/' + p)) kopie(p);
for (const f of ls('sky')) if (!f.endsWith('.webp')) kopie('sky/' + f);
for (const f of ls('pribehy')) kopie('pribehy/' + f); /* 3.1: obrázky příběhů jsou jen pozadí dlaždic */
fs.copyFileSync('dist/app.js', path.join(out, 'app.js'));

/* zavaděč: nejdřív index obalených cest, pak S200_ASSETS, fetch a img.src */
const ZAVADEC = `<script>/* 2.5–2.6: verze ve složce (tools/build/build_slozka.mjs) – data se načítají z data/<cesta>.js, až jsou potřeba */
(function(){
var P=Object.create(null);${JSON.stringify(obal)}.forEach(function(p){P[p]=1;});
window.S200_SLOZKA={nacteno:function(){return Object.keys(M)}};
var PH='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7#';
window.S200_ASSETS=new Proxy({},{get:function(o,p){return P[p]?(/^sky\\//.test(p)?PH+p:p):undefined},has:function(o,p){return !!P[p]}});
var M=Object.create(null),U=Object.create(null),W=Object.create(null);
window.S200_A=function(p,t,b){var w=W[p];delete W[p];if(w)fetch('data:'+t+';base64,'+b).then(function(r){return r.blob()}).then(w.ok,w.no);};
function blob(p){return M[p]||(M[p]=new Promise(function(ok,no){W[p]={ok:ok,no:no};var s=document.createElement('script');
s.src='data/'+p+'.js';s.onload=function(){s.remove()};s.onerror=function(){s.remove();delete W[p];delete M[p];no(new Error('chybí soubor data/'+p+'.js'))};
document.head.appendChild(s);}))}
function burl(p){return U[p]||(U[p]=blob(p).then(function(b){return URL.createObjectURL(b)}))}
function klic(u){if(typeof u!=='string')return null;if(u.indexOf(PH)===0)u=u.slice(PH.length);u=u.replace(/^\\.\\//,'');return P[u]?u:null}
var Q=Object.create(null);function durl(p){return Q[p]||(Q[p]=blob(p).then(function(b){return new Promise(function(ok){var r=new FileReader();r.onload=function(){ok(r.result)};r.readAsDataURL(b)})}))}
var f0=window.fetch.bind(window);
window.fetch=function(u,o){var p=klic(u);if(!p)return f0(u,o);
return blob(p).then(function(b){return new Response(b,{status:200,headers:{'content-type':b.type}})},function(){return new Response(null,{status:404})})};
var D=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
Object.defineProperty(HTMLImageElement.prototype,'src',{configurable:true,enumerable:D.enumerable,get:D.get,set:function(v){var p=klic(v);
if(!p)return D.set.call(this,v);var im=this;im.__s200=v;burl(p).then(function(b){if(im.__s200===v)D.set.call(im,b)},function(){D.set.call(im,v)})}});
/* 2.6: <img> a pozadí z innerHTML (setter se nevolá) – pozorovatel změn DOM */
function img(el){var v=el.getAttribute('src');if(v&&klic(v))el.src=v}
function sty(el){var v=el.getAttribute('style');if(!v||v.indexOf('url(')<0)return;v.replace(/url\\(["']?([^"')]+)["']?\\)/g,function(m,u){var p=klic(u);if(p)durl(p).then(function(d){el.style.backgroundImage='url("'+d+'")'});return m})}
function pro(n){if(n.nodeType!==1)return;if(n.tagName==='IMG')img(n);if(n.hasAttribute('style'))sty(n);var a=n.querySelectorAll('img[src],[style*="url("]');for(var i=0;i<a.length;i++){if(a[i].tagName==='IMG')img(a[i]);if(a[i].hasAttribute('style'))sty(a[i])}}
new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];if(m.type==='childList'){for(var j=0;j<m.addedNodes.length;j++)pro(m.addedNodes[j])}else if(m.attributeName==='src'&&m.target.tagName==='IMG')img(m.target);else if(m.attributeName==='style')sty(m.target)}}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src','style']});
})();</script>
`;

if (
  !html.includes('url(fonts/baloo2.woff2)') ||
  !html.includes('url(icons.webp)') ||
  !html.includes('<script src="app.js"></script>') ||
  !html.includes('<body>')
)
  throw new Error('index.html má jinou podobu, než čekám');
html = html
  /* písmo vložené (Chrome písma ze souboru vedle stránky nenačte – CORS) */
  .replace(
    'url(fonts/baloo2.woff2)',
    `url(data:font/woff2;base64,${fs.readFileSync('dist/fonts/baloo2.woff2').toString('base64')})`
  )
  .replace(
    'url(fonts/ikony.woff2)',
    `url(data:font/woff2;base64,${fs.readFileSync('dist/fonts/ikony.woff2').toString('base64')})`
  )
  /* ikony (sprite) vložené – Screenshoter do snímku nedostane obrázek ze souboru */
  .replace('url(icons.webp)', `url(data:image/webp;base64,${fs.readFileSync('dist/icons.webp').toString('base64')})`)
  .replace(/<meta property="og:(url|image)[^>]*>\n/g, '')
  .replace('<body>', '<body class="offline slozka">')
  .replace('</style>', '#zvb { display: none !important; }\n</style>')
  .replace('<script src="app.js"></script>', () => ZAVADEC + '<script src="app.js"></script>');
fs.writeFileSync(path.join(out, 'index.html'), html);

/* složka pro snímky a návod */
fs.mkdirSync(path.join(out, 'Screenshots'), { recursive: true });
const NL = '\r\n'; /* Poznámkový blok ve Windows */
fs.writeFileSync(
  path.join(out, 'Screenshots', 'CTI_ME.txt'),
  [
    'Sem ukládá Screenshoter snímky obrazovky ze Sluneční soustavy 200 (každá relace ve vlastní podsložce RRRR-MM-DD_HH-MM_S200).',
    '',
    'Zapnout: ☰ (vpravo nahoře) → poslední položka „📷 Zapnout Screenshoter“. Poprvé se otevře výběr složky: zvol složku',
    'Sluneční soustavy 200 (tu s index.html), Chrome se zeptá, jestli smí upravovat soubory → Povolit. Příště stačí jedno „Povolit“.',
    'Snímek: samotný pravý Ctrl (cvakne a okraj problikne). Dvakrát rychle za sebou = série (snímek + 3s klip WebM).',
    '',
    'Pozor: až budeš složku aplikace nahrazovat novější verzí, tuto složku Screenshots si nejdřív přesuň jinam.',
  ].join(NL) + NL
);
fs.writeFileSync(
  path.join(out, 'NAVOD.txt'),
  [
    `SLUNEČNÍ SOUSTAVA 200, verze ${ver} – verze ve složce (bez instalace, bez internetu)`,
    '',
    'INSTALACE',
    '1. Zip rozbal (pravým tlačítkem → Extrahovat vše…), třeba do Dokumentů. Vznikne tato složka.',
    '2. Dvojklik na index.html. Doporučený prohlížeč: Google Chrome. Otevře-li se jiný prohlížeč:',
    '   pravým na index.html → Otevřít v programu → Google Chrome.',
    '3. Mapy, hudba, zvuky a fotky jsou v podsložce data/ a načítají se, až jsou potřeba. Nic z ní nemaž ani nepřesouvej.',
    '',
    'SCREENSHOTER 0.3 (snímky obrazovky pro testování)',
    '4. ☰ vpravo nahoře → úplně poslední položka „📷 Zapnout Screenshoter“. Hned nahrává (tři tóny).',
    '5. Poprvé se otevře výběr složky: zvol TUTO složku (tu s index.html) → Chrome se zeptá, jestli smí upravovat',
    '   soubory → Povolit. Snímky půjdou do Screenshots/ (najde ji nebo vytvoří). Příště stačí v tomtéž kliknutí',
    '   jedno „Povolit“ (případně „Povolit při každé návštěvě“).',
    '6. Spusť hlasovku ve WhatsAppu (telefon do 1 m od notebooku, zvuk notebooku nahlas) a komentuj, co vidíš.',
    '7. Snímek = samotný pravý Ctrl (stisknout a pustit). Cvakne závěrka a okraj obrazovky problikne.',
    '   Dvakrát rychle za sebou = série: snímek + 3s videoklip (na animace).',
    '   Chybu řekni jednou větou hned u cvaknutí. Ikona foťáku vpravo dole: podržením otevřeš panel (Zabalit relaci).',
    '8. Na konci: ☰ → „📷 Vypnout Screenshoter“. Pošli AI složku relace ze Screenshots/ (zazipovanou) a hlasovky',
    '   z WhatsAppu tak, jak jsou.',
    '',
    'Pozor: až budeš tuto složku nahrazovat novější verzí, složku Screenshots si nejdřív přesuň jinam.',
    '',
    'Autor a zadání: Ondřej Kaplan. Zdroje a licence: nápověda v aplikaci (?) a github.com/OndrejKaplan-DRM/SlunecniSoustava2026.',
  ].join(NL) + NL
);

let n = 0,
  vel = 0;
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f);
    else {
      n++;
      vel += fs.statSync(f).size;
    }
  }
})(out);
console.log(
  out,
  `${(vel / 1048576).toFixed(1)} MB, ${n} souborů; obalených dat ${obal.length} (${(bajtu / 1048576).toFixed(1)} MB base64), zvuků ${used.size}`
);

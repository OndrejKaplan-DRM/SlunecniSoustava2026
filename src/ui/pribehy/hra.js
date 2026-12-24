// Soustava 200 – chvíle, kdy si posluchač zkouší sám (3.2, P16 a P17): příběh počká, dokud scéna neohlásí hotovo, nebo dokud
// se ms milisekund nic neděje. Scéna má naTap(f): při každém ťuknutí zavolá f(kolikáté); po konci dostane naTap(null).
export function createHra(scena) {
  const H = {
    ceka: null,
    /* kdyz(n, hotovo) = co po n-tém ťuknutí; bez(s) = posluchač nic neudělal, scéna to dokončí sama; ms2 = limit po prvním ťuknutí */
    cekej(ms, kdyz, bez, ms2 = ms) {
      document.body.classList.add('pb-hra');
      return new Promise((ok) => {
        let t = 0,
          sahl = false;
        const hotovo = () => {
            /* opožděné volání z minulé hry (víc rychlých ťuknutí) nesmí ukončit tu další: příběh by zamrzl */
            if (H.ceka !== hotovo) return;
            clearTimeout(t);
            H.ceka = null;
            document.body.classList.remove('pb-hra');
            const s = scena();
            if (s && s.naTap) s.naTap(null);
            if (!sahl && bez && s) bez(s);
            ok();
          },
          znovu = () => {
            clearTimeout(t);
            t = setTimeout(hotovo, sahl ? ms2 : ms);
          };
        H.ceka = hotovo;
        znovu();
        const s = scena();
        if (s && s.naTap)
          s.naTap((n) => {
            sahl = true;
            znovu();
            kdyz(n, hotovo);
          });
      });
    },
    hotovo: () => H.ceka && H.ceka(),
  };
  return H;
}

// Soustava 200 – zvuk Slunce (3.1, F-SLU-02): vlastní kmity Slunce změřené sítí BiSON (Broomhall a kol. 2009, MNRAS 396, L100;
// kmitočty v µHz, stupeň 0–2, řád 14–27) zrychlené 100 000×, takže 3 mHz zní jako 300 Hz. Skládá se ze sinusů přímo
// v prohlížeči, žádná nahrávka. K tomu tichý hukot vařící vrstvy, který pod ní zmizí.
const F0 = [
    2093.535, 2228.774, 2362.823, 2496.226, 2629.724, 2764.211, 2899.101, 3033.845, 3168.726, 3303.652, 3439.152,
    3575.083, 3710.938, 3847.25,
  ],
  F1 = [
    2156.812, 2292.032, 2425.65, 2559.235, 2693.437, 2828.258, 2963.447, 3098.287, 3233.321, 3368.689, 3504.397,
    3640.791, 3777.436, 3913.995,
  ],
  F2 = [
    2217.698, 2352.28, 2485.948, 2619.761, 2754.551, 2889.708, 3024.839, 3159.997, 3295.275, 3431.006, 3567.248,
    3703.388, 3840.118, 3977.388,
  ];
export const KMITY = [F0, F1, F2];
/* síla kmitu: zvonovitá obálka kolem 3,1 mHz, dipólové kmity nejsilnější */
export const sila = (f, l) => Math.exp(-0.5 * ((f - 3100) / 330) ** 2) * [1, 1.35, 0.8][l];

export function createZvon(A) {
  let uzel = null,
    huk = null;
  const bus = () => {
    try {
      return A.voiceBus();
    } catch (e) {
      return null;
    }
  };
  return {
    hraj(hlas = 0.5) {
      this.stop(0.05);
      const b = bus(),
        x = A.ctx;
      if (!b || !x) return;
      const g = x.createGain(),
        t = x.currentTime;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(hlas, t + 1.6);
      g.connect(b);
      const osc = [];
      KMITY.forEach((F, l) =>
        F.forEach((f, n) => {
          const a = sila(f, l) * 0.05;
          if (a < 0.002) return;
          const o = x.createOscillator(),
            k = x.createGain(),
            lfo = x.createOscillator(),
            lg = x.createGain();
          o.frequency.value = f * 0.1; /* µHz × 1e-6 × 1e5 */
          k.gain.value = a;
          lfo.frequency.value =
            0.11 + (0.23 * ((n * 7 + l * 3) % 11)) / 11; /* kmity vznikají a tlumí se (skutečně během dnů) */
          lg.gain.value = a * 0.7;
          lfo.connect(lg).connect(k.gain);
          o.connect(k).connect(g);
          o.start(t);
          lfo.start(t);
          osc.push(o, lfo);
        })
      );
      uzel = { g, osc };
    },
    stop(za = 1.2) {
      if (!uzel || !A.ctx) return;
      const { g, osc } = uzel,
        t = A.ctx.currentTime;
      g.gain.cancelScheduledValues(t);
      g.gain.setTargetAtTime(0.0001, t, za / 3);
      osc.forEach((o) => o.stop(t + za + 0.3));
      setTimeout(() => g.disconnect(), (za + 0.6) * 1000);
      uzel = null;
    },
    /* hukot vařící vrstvy: v = 0–1 */
    hukot(v) {
      if (!A.ctx || A.ctx.state !== 'running') return;
      const x = A.ctx;
      if (!huk) {
        if (v < 0.01) return;
        const b = bus();
        if (!b) return;
        const n = x.sampleRate * 3,
          bf = x.createBuffer(1, n, x.sampleRate),
          d = bf.getChannelData(0);
        let s = 0;
        for (let i = 0; i < n; i++) {
          s = s * 0.985 + (Math.random() * 2 - 1) * 0.12;
          d[i] = s;
        }
        for (let i = 0; i < 4000; i++) d[i] = (d[i] * i) / 4000 + (d[n - 4000 + i] * (4000 - i)) / 4000;
        const z = x.createBufferSource();
        z.buffer = bf;
        z.loop = true;
        z.loopEnd = (n - 4000) / x.sampleRate;
        const f = x.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 190;
        const g = x.createGain();
        g.gain.value = 0;
        z.connect(f).connect(g).connect(b);
        z.start();
        huk = { z, g, f };
      }
      huk.g.gain.setTargetAtTime(v * 0.34, x.currentTime, 0.4);
      huk.f.frequency.setTargetAtTime(120 + 150 * v, x.currentTime, 0.5);
      if (v < 0.005 && !huk.konec) huk.konec = setTimeout(() => (huk.z.stop(), huk.g.disconnect(), (huk = null)), 2600);
      else if (v >= 0.005 && huk.konec) huk.konec = clearTimeout(huk.konec);
    },
    stav: () => ({ zvon: !!uzel, hukot: !!huk }),
  };
}

/* Písečné duny (3.2): buněčný automat podle B. T. Wernera (1995), Eolian dunes: Computer simulations and attractor
   interpretation, Geology 23(12), 1107–1110. Vítr odebírá náhodné „destičky“ písku, nese je po skocích L polí a ukládá je
   (v závětří vždy, na písku s pravděpodobností ps, na holé zemi pns); svahy strmější než úhel sypání se sesypou.
   Vítr nad hřbety zrychluje a nese písek dál: L = L0 + C1 (h − h̄) + C2 (h − h̄)² podle H. Momijiho a kol. (2000), Earth Surf.
   Process. Landforms 25, 905–918 – bez toho jsou návětrné svahy moc strmé. Pole je periodické, takže výsledek navazuje.
   gcc -O3 -march=native duny.c -o /tmp/duny/duny -lm && /tmp/duny/duny <výstup.raw> <N> <iterace> <průměrná výška> <semínko>
   Výstup: N × N float32 = výška v násobku rozteče polí. Zpracování: tools/krajina/duny.py. */
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
static int N, *h;
static uint64_t s0, s1;
static inline uint64_t rn(void) { uint64_t a = s0, b = s1; s0 = b; a ^= a << 23; s1 = a ^ b ^ (a >> 17) ^ (b >> 26); return s1 + b; }
static inline double ru(void) { return (rn() >> 11) * (1.0 / 9007199254740992.0); }
#define W(a) (((a) + 4 * N) % N)
#define H(x, y) h[W(y) * N + W(x)]
static const double DES = 1.0 / 3.0; /* tloušťka destičky v roztečích */
static double wx, wy; /* směr větru (jednotkový) */
/* závětří: proti větru stojí něco, co svírá s vodorovnou víc než 15° */
static int stin(int x, int y) {
  const double t = tan(15 * M_PI / 180) / DES;
  int h0 = H(x, y);
  for (int i = 1; i < 90; i++) {
    int d = H((int)lround(x - wx * i), (int)lround(y - wy * i)) - h0;
    if (d >= t * i) return 1;
    if (t * i > 140) break;
  }
  return 0;
}
static const int DX[8] = {1, -1, 0, 0, 1, 1, -1, -1}, DY[8] = {0, 0, 1, -1, 1, -1, 1, -1};
/* úhel sypání: rozdíl sousedů nejvýš 2 destičky (33,7°), po úhlopříčce 3 */
static void pridej(int x, int y) {
  for (;;) {
    int b = -1, bd = 0, o = rn() & 7;
    for (int k = 0; k < 8; k++) {
      int j = (k + o) & 7, d = H(x, y) + 1 - H(x + DX[j], y + DY[j]), m = j < 4 ? 2 : 3;
      if (d > m && d - m > bd) bd = d - m, b = j;
    }
    if (b < 0) break;
    x = W(x + DX[b]); y = W(y + DY[b]);
  }
  H(x, y)++;
}
static void uber(int x, int y) {
  for (;;) {
    int b = -1, bd = 0, o = rn() & 7;
    for (int k = 0; k < 8; k++) {
      int j = (k + o) & 7, d = H(x + DX[j], y + DY[j]) - (H(x, y) - 1), m = j < 4 ? 2 : 3;
      if (d > m && d - m > bd) bd = d - m, b = j;
    }
    if (b < 0) break;
    x = W(x + DX[b]); y = W(y + DY[b]);
  }
  H(x, y)--;
}
int main(int c, char **v) {
  N = atoi(v[2]);
  int it = atoi(v[3]);
  double pr = atof(v[4]);
  s0 = 88172645463325252ULL ^ (uint64_t)atoi(v[5]) * 0x9E3779B97F4A7C15ULL; s1 = 0x2545F4914F6CDD1DULL ^ s0;
  double rozptyl = c > 6 ? atof(v[6]) : 25; /* kolísání směru větru ± stupňů */
  h = calloc((size_t)N * N, sizeof(int));
  for (int i = 0; i < N * N; i++) h[i] = (int)(pr / DES + 4 * (ru() - 0.5));
  const double L0 = 5, C1 = c > 7 ? atof(v[7]) : 0.4, C2 = 0.002, hp = pr / DES;
  for (int k = 0; k < it; k++) {
    double a = (k % 3 - 1) * rozptyl * M_PI / 180; /* tři větry se střídají: vlevo, rovně, vpravo */
    wx = cos(a); wy = sin(a);
    for (long q = 0; q < (long)N * N; q++) {
      int x = rn() % N, y = rn() % N;
      if (H(x, y) <= 0 || stin(x, y)) continue;
      uber(x, y);
      double fx = x, fy = y, q1 = H(x, y) - hp, L = L0 + C1 * q1 + C2 * q1 * q1;
      if (L < 1) L = 1;
      for (int s = 0; s < 200; s++) {
        fx += wx * L + (ru() - 0.5); fy += wy * L + (ru() - 0.5);
        int nx = W((int)lround(fx)), ny = W((int)lround(fy));
        if (stin(nx, ny) || ru() < (H(nx, ny) > 0 ? 0.6 : 0.4)) { pridej(nx, ny); break; }
        if (s == 199) pridej(nx, ny);
      }
    }
    if (k % 100 == 99) { double m = 0; for (int i = 0; i < N * N; i++) if (h[i] > m) m = h[i]; fprintf(stderr, "%d max %.1f\n", k + 1, m * DES); }
  }
  FILE *f = fopen(v[1], "wb");
  float *o = malloc(sizeof(float) * N * N);
  for (int i = 0; i < N * N; i++) o[i] = (float)(h[i] * DES);
  fwrite(o, 4, (size_t)N * N, f); fclose(f);
  return 0;
}

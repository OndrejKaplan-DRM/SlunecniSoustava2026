/* Nasypané kuličky v misce (P14, „asi jeden ze čtyřiceti tisíc“): opravdu 40 000 stejných koulí spadne do válcové nádoby a usadí se.
 * Polohová dynamika: v každém kroku tíže a potom několik kol odstraňování překryvů, sousedé přes buněčnou mřížku. Jednotka = poloměr
 * kuličky.
 * gcc -O3 -march=native -ffast-math nasyp.c -o /tmp/nasyp -lm && /tmp/nasyp <výstup.raw> [kuliček 40000] [poloměr nádoby 100] [zárodek 7]
 * Výstup: x, y, z po 4 bajtech (float32) pro každou kuličku; vypíše největší překryv a výšku hladiny. */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef float F;
static unsigned long long s_ = 88172645463325252ULL;
static double nah(void) { s_ ^= s_ << 13; s_ ^= s_ >> 7; s_ ^= s_ << 17; return (double)(s_ >> 11) / 9007199254740992.0; }
int main(int c, char **v) {
  int n = c > 2 ? atoi(v[2]) : 40000;
  F R = c > 3 ? atof(v[3]) : 100;
  if (c > 4) s_ ^= 1000003ULL * atoi(v[4]);
  for (int i = 0; i < 50; i++) nah();
  F(*p)[3] = malloc(n * 12), (*q)[3] = malloc(n * 12), H = 46;
  for (int i = 0; i < n; i++) { double a = 6.283185307 * nah(), r = (R - 1.5) * sqrt(nah()); p[i][0] = r * cos(a); p[i][1] = r * sin(a); p[i][2] = 1 + (H - 2) * nah(); }
  memcpy(q, p, n * 12);
  const F B = 2.0f; const int gx = (int)(2 * R / B) + 3, gz = (int)(H / B) + 6;
  int *hl = malloc(sizeof(int) * gx * gx * gz), *dal = malloc(sizeof(int) * n);
#define BUN(i) (((int)((p[i][0] + R) / B) + 1) + gx * ((int)((p[i][1] + R) / B) + 1) + gx * gx * ((int)(p[i][2] / B) + 1))
  int KROKU = 900;
  for (int k = 0; k < KROKU; k++) {
    F tl = k < KROKU * 0.8 ? 0.90f : 0.55f; /* tlumení: ke konci se vše uklidní */
    for (int i = 0; i < n; i++) for (int d = 0; d < 3; d++) { F x = p[i][d], w = (x - q[i][d]) * tl; w = w > 0.45f ? 0.45f : w < -0.45f ? -0.45f : w; q[i][d] = x; p[i][d] = x + w - (d == 2 ? 0.010f : 0); }
    memset(hl, -1, sizeof(int) * gx * gx * gz);
    for (int i = 0; i < n; i++) { if (p[i][2] < 1) p[i][2] = 1; int b = BUN(i); dal[i] = hl[b]; hl[b] = i; }
    int kol = k < KROKU * 0.8 ? 4 : 9;
    for (int o = 0; o < kol; o++) for (int i = 0; i < n; i++) {
      int ix = (int)((p[i][0] + R) / B) + 1, iy = (int)((p[i][1] + R) / B) + 1, iz = (int)(p[i][2] / B) + 1;
      for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) for (int e = -1; e <= 1; e++) {
        int X = ix + a, Y = iy + b, Z = iz + e; if (X < 0 || Y < 0 || Z < 0 || X >= gx || Y >= gx || Z >= gz) continue;
        for (int j = hl[X + gx * Y + gx * gx * Z]; j >= 0; j = dal[j]) if (j > i) {
          F dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], dz = p[i][2] - p[j][2], r2 = dx * dx + dy * dy + dz * dz;
          if (r2 < 4 && r2 > 1e-8f) { F r = sqrtf(r2), f = 0.5f * (2 - r) / r; p[i][0] += dx * f; p[i][1] += dy * f; p[i][2] += dz * f; p[j][0] -= dx * f; p[j][1] -= dy * f; p[j][2] -= dz * f; }
        }
      }
      F r = sqrtf(p[i][0] * p[i][0] + p[i][1] * p[i][1]); if (r > R - 1) { p[i][0] *= (R - 1) / r; p[i][1] *= (R - 1) / r; } if (p[i][2] < 1) p[i][2] = 1;
    }
  }
  /* kontrola: největší překryv a výška */
  F mp = 0, mz = 0; double sp = 0; long ks = 0;
  memset(hl, -1, sizeof(int) * gx * gx * gz); for (int i = 0; i < n; i++) { int b = BUN(i); dal[i] = hl[b]; hl[b] = i; if (p[i][2] > mz) mz = p[i][2]; }
  for (int i = 0; i < n; i++) { int ix = (int)((p[i][0] + R) / B) + 1, iy = (int)((p[i][1] + R) / B) + 1, iz = (int)(p[i][2] / B) + 1;
    for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) for (int e = -1; e <= 1; e++) { int X = ix + a, Y = iy + b, Z = iz + e; if (X < 0 || Y < 0 || Z < 0 || X >= gx || Y >= gx || Z >= gz) continue;
      for (int j = hl[X + gx * Y + gx * gx * Z]; j >= 0; j = dal[j]) if (j > i) { F dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], dz = p[i][2] - p[j][2], r = sqrtf(dx * dx + dy * dy + dz * dz); if (r < 2) { F o = 2 - r; if (o > mp) mp = o; sp += o; ks++; } } } }
  FILE *f = fopen(v[1], "wb"); fwrite(p, 12, n, f); fclose(f);
  printf("%d kuliček, největší překryv %.3f r, průměrný %.4f r (%ld dotyků), nejvyšší střed %.1f r\n", n, mp, ks ? sp / ks : 0, ks, mz);
  return 0;
}

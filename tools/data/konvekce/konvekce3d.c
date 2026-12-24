/* Vroucí vrstva Slunce ve 3D pro pohled zevnitř (ilustrace): Rayleighova–Bénardova konvekce, vrstva hřátá zdola a chlazená shora.
 *
 * Boussinesqova aproximace, volné okraje, Pr = 1, vodorovně periodická čtvercová vrstva 4 × 4 × 1. Rychlosti na střídané síti,
 * tlak z Poissonovy rovnice (FFT ve vodorovných směrech, trojdiagonální soustavy svisle), přenos třetího řádu proti proudu, v čase
 * Adams–Bashforth 2. Jednotky: výška vrstvy a rychlost volného pádu. Není to výpočet pro skutečné Slunce (tam je vrstva stlačitelná
 * a Ra o mnoho řádů větší).
 *
 * gcc -O3 -march=native -ffast-math -fopenmp konvekce3d.c -o konvekce3d -lm && ./konvekce3d <předpona výstupu> <Ra> <čas konce> <od kdy ukládat> <po kolika>
 * Výstup: <předpona>_NN.raw, teplota NZ × N × N po 8 bitech (0 = strop, 255 = dno, 128 = střed). */
#include <math.h>
#include <omp.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef float F;
enum { N = 256, NZ = 64 };
#define DX (4.f / N)
#define DZ (1.f / NZ)
#define I(k, j, i) (((size_t)(k) * N + (j)) * N + (i))
static F *u, *v, *w, *T, *Nu, *Nv, *Nw, *Nt, *Ou, *Ov, *Ow, *Ot, *pr; /* w má NZ+1 vrstev */
static F tc[N], ts[N]; static int rev[N];
static void fft_init(void) { int lg = 0; while ((1 << lg) < N) lg++; for (int len = 2, o = 0; len <= N; len <<= 1) { for (int k = 0; k < len / 2; k++) { tc[o + k] = cos(2 * M_PI * k / len); ts[o + k] = sin(2 * M_PI * k / len); } o += len / 2; } for (int i = 0; i < N; i++) { int r = 0; for (int b = 0; b < lg; b++) if (i >> b & 1) r |= 1 << (lg - 1 - b); rev[i] = r; } }
/* FFT přes první rozměr pro B sloupců najednou (aby se vektorizovala) */
enum { B = 16 };
static void fftB(F (*re)[B], F (*im)[B], int inv) {
  F sg = inv ? 1.f : -1.f;
  for (int i = 0; i < N; i++) { int j = rev[i]; if (j > i) for (int b = 0; b < B; b++) { F a = re[i][b]; re[i][b] = re[j][b]; re[j][b] = a; a = im[i][b]; im[i][b] = im[j][b]; im[j][b] = a; } }
  for (int len = 2, o = 0; len <= N; len <<= 1) { int h = len / 2; for (int i = 0; i < N; i += len) for (int k = 0; k < h; k++) { F wr = tc[o + k], wi = sg * ts[o + k]; F *ar = re[i + k], *ai = im[i + k], *br = re[i + k + h], *bi = im[i + k + h]; for (int b = 0; b < B; b++) { F xr = br[b] * wr - bi[b] * wi, xi = br[b] * wi + bi[b] * wr; br[b] = ar[b] - xr; bi[b] = ai[b] - xi; ar[b] += xr; ai[b] += xi; } } o += h; }
}
static F *cr, *ci;
static void fft2(int inv) { /* 2D FFT všech vrstev v cr, ci */
#pragma omp parallel for schedule(static)
  for (int k = 0; k < NZ; k++) { F(*re)[B] = aligned_alloc(64, sizeof(F) * N * B), (*im)[B] = aligned_alloc(64, sizeof(F) * N * B);
    for (int j = 0; j < N; j += B) { for (int i = 0; i < N; i++) for (int b = 0; b < B; b++) { re[i][b] = cr[I(k, j + b, i)]; im[i][b] = ci[I(k, j + b, i)]; } fftB(re, im, inv); for (int i = 0; i < N; i++) for (int b = 0; b < B; b++) { cr[I(k, j + b, i)] = re[i][b]; ci[I(k, j + b, i)] = im[i][b]; } }
    for (int i = 0; i < N; i += B) { for (int j = 0; j < N; j++) for (int b = 0; b < B; b++) { re[j][b] = cr[I(k, j, i + b)]; im[j][b] = ci[I(k, j, i + b)]; } fftB(re, im, inv); for (int j = 0; j < N; j++) for (int b = 0; b < B; b++) { cr[I(k, j, i + b)] = re[j][b]; ci[I(k, j, i + b)] = im[j][b]; } }
    free(re); free(im); }
}
static void tlak(F dt) {
#pragma omp parallel for
  for (int k = 0; k < NZ; k++) for (int j = 0; j < N; j++) for (int i = 0; i < N; i++) { int i1 = (i + 1) & (N - 1), j1 = (j + 1) & (N - 1); cr[I(k, j, i)] = ((u[I(k, j, i1)] - u[I(k, j, i)]) / DX + (v[I(k, j1, i)] - v[I(k, j, i)]) / DX + (w[I(k + 1, j, i)] - w[I(k, j, i)]) / DZ) / dt; ci[I(k, j, i)] = 0; }
  fft2(0);
#pragma omp parallel for
  for (int j = 0; j < N; j++) for (int i = 0; i < N; i++) { double kx = 2 * (cos(2 * M_PI * i / N) - 1) / (DX * DX), ky = 2 * (cos(2 * M_PI * j / N) - 1) / (DX * DX), l = kx + ky, a = 1. / (DZ * DZ), c[NZ], dr[NZ], di[NZ];
    if (i == 0 && j == 0) { for (int k = 0; k < NZ; k++) cr[I(k, 0, 0)] = ci[I(k, 0, 0)] = 0; continue; }
    for (int k = 0; k < NZ; k++) { double b = l - a * ((k > 0) + (k < NZ - 1)), m = k ? b - a * c[k - 1] : b; c[k] = a / m; dr[k] = (cr[I(k, j, i)] - (k ? a * dr[k - 1] : 0)) / m; di[k] = (ci[I(k, j, i)] - (k ? a * di[k - 1] : 0)) / m; }
    for (int k = NZ - 2; k >= 0; k--) { dr[k] -= c[k] * dr[k + 1]; di[k] -= c[k] * di[k + 1]; }
    for (int k = 0; k < NZ; k++) { cr[I(k, j, i)] = dr[k] / (N * N); ci[I(k, j, i)] = di[k] / (N * N); } }
  fft2(1);
#pragma omp parallel for
  for (int k = 0; k < NZ; k++) for (int j = 0; j < N; j++) for (int i = 0; i < N; i++) { int i0 = (i - 1) & (N - 1), j0 = (j - 1) & (N - 1); F p = cr[I(k, j, i)]; u[I(k, j, i)] -= dt * (p - cr[I(k, j, i0)]) / DX; v[I(k, j, i)] -= dt * (p - cr[I(k, j0, i)]) / DX; if (k) w[I(k, j, i)] -= dt * (p - cr[I(k - 1, j, i)]) / DZ; }
  /* vodorovný průměr: svislý vítr musí být nula (střední vztlak drží tlak), vodorovný se odebírá, aby se nerozběhl proud dokola */
#pragma omp parallel for
  for (int k = 0; k < NZ; k++) { F *f[3] = {u + (size_t)k * N * N, v + (size_t)k * N * N, w + (size_t)k * N * N}; for (int q = 0; q < 3; q++) { double m = 0; for (int i = 0; i < N * N; i++) m += f[q][i]; F r = m / (N * N); for (int i = 0; i < N * N; i++) f[q][i] -= r; } }
}
/* tok veličiny přes stěnu: třetí řád proti proudu */
static inline F st(F a, F qmm, F qm, F q0, F qp) { return a > 0 ? a * (-qmm + 5 * qm + 2 * q0) / 6 : a * (2 * qm + 5 * q0 - qp) / 6; }
static void prenos(F *q, F *Nq, int dr, F nu, F sil) { /* dr: 0 = střed (T), 1 = u, 2 = v, 3 = w */
  int k0 = dr == 3 ? 1 : 0, k1 = NZ;
#pragma omp parallel for schedule(static)
  for (int k = k0; k < k1; k++) for (int j = 0; j < N; j++) { int j0 = (j - 1) & (N - 1), j1 = (j + 1) & (N - 1), jm = (j - 2) & (N - 1), jp = (j + 2) & (N - 1);
    for (int i = 0; i < N; i++) { int i0 = (i - 1) & (N - 1), i1 = (i + 1) & (N - 1), im = (i - 2) & (N - 1), ip = (i + 2) & (N - 1); F ul, ur, vl, vr, wd, wn;
      if (dr == 0) { ul = u[I(k, j, i)]; ur = u[I(k, j, i1)]; vl = v[I(k, j, i)]; vr = v[I(k, j1, i)]; wd = w[I(k, j, i)]; wn = w[I(k + 1, j, i)]; }
      else if (dr == 1) { ul = .5f * (u[I(k, j, i0)] + u[I(k, j, i)]); ur = .5f * (u[I(k, j, i)] + u[I(k, j, i1)]); vl = .5f * (v[I(k, j, i0)] + v[I(k, j, i)]); vr = .5f * (v[I(k, j1, i0)] + v[I(k, j1, i)]); wd = .5f * (w[I(k, j, i0)] + w[I(k, j, i)]); wn = .5f * (w[I(k + 1, j, i0)] + w[I(k + 1, j, i)]); }
      else if (dr == 2) { ul = .5f * (u[I(k, j0, i)] + u[I(k, j, i)]); ur = .5f * (u[I(k, j0, i1)] + u[I(k, j, i1)]); vl = .5f * (v[I(k, j0, i)] + v[I(k, j, i)]); vr = .5f * (v[I(k, j, i)] + v[I(k, j1, i)]); wd = .5f * (w[I(k, j0, i)] + w[I(k, j, i)]); wn = .5f * (w[I(k + 1, j0, i)] + w[I(k + 1, j, i)]); }
      else { ul = .5f * (u[I(k - 1, j, i)] + u[I(k, j, i)]); ur = .5f * (u[I(k - 1, j, i1)] + u[I(k, j, i1)]); vl = .5f * (v[I(k - 1, j, i)] + v[I(k, j, i)]); vr = .5f * (v[I(k - 1, j1, i)] + v[I(k, j1, i)]); wd = .5f * (w[I(k - 1, j, i)] + w[I(k, j, i)]); wn = .5f * (w[I(k, j, i)] + w[I(k + 1, j, i)]); }
      F c = q[I(k, j, i)], qd, qn, qdd, qnn;
      if (dr == 0) { qd = k > 0 ? q[I(k - 1, j, i)] : 1.f - c; qn = k < NZ - 1 ? q[I(k + 1, j, i)] : -1.f - c; qdd = k > 1 ? q[I(k - 2, j, i)] : qd; qnn = k < NZ - 2 ? q[I(k + 2, j, i)] : qn; }
      else if (dr == 3) { qd = q[I(k - 1, j, i)]; qn = q[I(k + 1, j, i)]; qdd = k > 1 ? q[I(k - 2, j, i)] : -c; qnn = k < NZ - 1 ? q[I(k + 2, j, i)] : -c; }
      else { qd = k > 0 ? q[I(k - 1, j, i)] : c; qn = k < NZ - 1 ? q[I(k + 1, j, i)] : c; qdd = k > 1 ? q[I(k - 2, j, i)] : qd; qnn = k < NZ - 2 ? q[I(k + 2, j, i)] : qn; }
      F a = st(ur, q[I(k, j, i0)], c, q[I(k, j, i1)], q[I(k, j, ip)]) - st(ul, q[I(k, j, im)], q[I(k, j, i0)], c, q[I(k, j, i1)]) + st(vr, q[I(k, j0, i)], c, q[I(k, j1, i)], q[I(k, jp, i)]) - st(vl, q[I(k, jm, i)], q[I(k, j0, i)], c, q[I(k, j1, i)]);
      F b = st(wn, qd, c, qn, qnn) - st(wd, qdd, qd, c, qn);
      F L = (q[I(k, j, i0)] + q[I(k, j, i1)] + q[I(k, j0, i)] + q[I(k, j1, i)] - 4 * c) / (DX * DX) + (qd + qn - 2 * c) / (DZ * DZ);
      Nq[I(k, j, i)] = -a / DX - b / DZ + nu * L + (dr == 3 ? sil * .5f * (T[I(k - 1, j, i)] + T[I(k, j, i)]) : 0); } }
}
static void uloz(const char *pf, int n) { char f[300]; snprintf(f, 300, "%s_%02d.raw", pf, n); FILE *o = fopen(f, "wb"); unsigned char *b = malloc(N * N); for (int k = 0; k < NZ; k++) { for (int i = 0; i < N * N; i++) { F t = T[(size_t)k * N * N + i] + .5f; b[i] = t <= 0 ? 0 : t >= 1 ? 255 : (int)(t * 255 + .5f); } fwrite(b, 1, N * N, o); } fclose(o); free(b); }
int main(int argc, char **a) {
  (void)argc; float Ra = atof(a[2]), konec = atof(a[3]), od = atof(a[4]), po = atof(a[5]), nu = 1 / sqrtf(Ra); size_t n = (size_t)(NZ + 1) * N * N; F **V[] = {&u, &v, &w, &T, &Nu, &Nv, &Nw, &Nt, &Ou, &Ov, &Ow, &Ot, &pr, &cr, &ci}; for (int i = 0; i < 15; i++) { *V[i] = aligned_alloc(64, n * sizeof(F)); memset(*V[i], 0, n * sizeof(F)); }
  fft_init(); unsigned s = 12345; for (int k = 0; k < NZ; k++) { float z = (k + .5f) / NZ, zk = z < .06f ? .5f - z / .12f : z > .94f ? -.5f + (1 - z) / .12f : 0; for (int j = 0; j < N; j++) for (int i = 0; i < N; i++) { s = s * 1664525u + 1013904223u; T[I(k, j, i)] = zk + .06f * ((s >> 8) / 16777216.f - .5f); } }
  float t = 0, dto = 0; int kr = 0, ul = 0; double w0 = omp_get_wtime();
  while (t < konec) {
    float m = 0;
#pragma omp parallel for reduction(max : m)
    for (size_t i = 0; i < n; i++) m = fmaxf(m, fabsf(u[i]) + fabsf(v[i]) + fabsf(w[i]));
    float dt = fminf(0.02f, 0.5f * DX / fmaxf(m, .1f)); dt = fminf(dt, 0.12f * DX * DX / nu);
    prenos(T, Nt, 0, nu, 0); prenos(u, Nu, 1, nu, 0); prenos(v, Nv, 2, nu, 0); prenos(w, Nw, 3, nu, 1);
    float r = dto ? dt / dto : 0, c1 = 1 + r / 2, c2 = -r / 2;
#pragma omp parallel for
    for (size_t i = 0; i < (size_t)NZ * N * N; i++) { T[i] += dt * (c1 * Nt[i] + c2 * Ot[i]); u[i] += dt * (c1 * Nu[i] + c2 * Ou[i]); v[i] += dt * (c1 * Nv[i] + c2 * Ov[i]); if (i >= (size_t)N * N) w[i] += dt * (c1 * Nw[i] + c2 * Ow[i]); }
    F *x; x = Ot; Ot = Nt; Nt = x; x = Ou; Ou = Nu; Nu = x; x = Ov; Ov = Nv; Nv = x; x = Ow; Ow = Nw; Nw = x;
    tlak(dt); t += dt; dto = dt;
    if (t >= od + ul * po) uloz(a[1], ul++);
    if (++kr % 50 == 0) { double nus = 0; for (int i = 0; i < N * N; i++) nus += (.5 - T[i]) * 2 * NZ; fprintf(stderr, "krok %d t %.2f dt %.4f max %.2f Nu %.1f uloženo %d, %.0f s\n", kr, t, dt, m, nus / (N * N), ul, omp_get_wtime() - w0); }
  }
  fprintf(stderr, "HOTOVO %d\n", ul); return 0;
}

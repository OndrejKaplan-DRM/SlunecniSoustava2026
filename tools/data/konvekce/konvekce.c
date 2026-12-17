/* Proudění ve vařící vrstvě (ilustrace pro řez Sluncem a pohled zevnitř): Rayleighova–Bénardova konvekce ve 2D.
 *
 * Vrstva tekutiny hřátá zdola a chlazená shora, Boussinesqova aproximace, volné okraje, Pr = 1, Ra = 2e8, vodorovně
 * periodická (délka 6,4 násobku výšky). Vířivost a proudová funkce, Poissonova rovnice přes FFT a trojdiagonální soustavy,
 * přenos schématem třetího řádu proti proudu, v čase Adams–Bashforth 2. Nejdelší vodorovné vlny jsou slabě brzděné, aby se
 * proudění neusadilo do několika velkých válců. Není to výpočet pro skutečné Slunce: tam je vrstva stlačitelná a Ra o mnoho
 * řádů větší; v aplikaci je to vždy označené jako ilustrace.
 *
 * gcc -O3 -march=native -ffast-math -fopenmp konvekce.c -o konvekce -lm && ./konvekce <výstup.raw> <snímků>
 * Výstup: snímky 1024 × 160 × 8 bitů (teplota 0–1 → 0–255, řádek 0 = dno). Dál zpracuje balit.py. */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <omp.h>
typedef float F;
static const double RA = 2e8, PR = 1.0, L = 6.4;
static int nx, nz; static double dx, dz, dt;
static F *w, *T, *psi, *Nw, *Nt, *Ow, *Ot; /* (nz+1) × nx */
#define A(f, j, i) (f)[(size_t)(j) * nx + (i)]
/* komplexní FFT (mocnina 2), hotové otáčivé činitele */
static F *tc, *ts; static int *rev;
static void fft_init(int n) { tc = realloc(tc, n * sizeof(F)); ts = realloc(ts, n * sizeof(F)); rev = realloc(rev, n * sizeof(int)); int lg = 0; while ((1 << lg) < n) lg++;
  for (int len = 2, o = 0; len <= n; len <<= 1) { for (int k = 0; k < len / 2; k++) { tc[o + k] = cos(2 * M_PI * k / len); ts[o + k] = sin(2 * M_PI * k / len); } o += len / 2; }
  for (int i = 0; i < n; i++) { int r = 0; for (int b = 0; b < lg; b++) if (i >> b & 1) r |= 1 << (lg - 1 - b); rev[i] = r; } }
static void fft(F *re, F *im, int n, int inv) { F sg = inv ? 1.f : -1.f;
  for (int i = 0; i < n; i++) { int j = rev[i]; if (j > i) { F a = re[i]; re[i] = re[j]; re[j] = a; a = im[i]; im[i] = im[j]; im[j] = a; } }
  for (int len = 2, o = 0; len <= n; len <<= 1) { int h = len / 2; const F *c = tc + o, *s = ts + o;
    for (int i = 0; i < n; i += len) { F *ar = re + i, *ai = im + i, *br = ar + h, *bi = ai + h;
      for (int k = 0; k < h; k++) { F wr = c[k], wi = sg * s[k], xr = br[k] * wr - bi[k] * wi, xi = br[k] * wi + bi[k] * wr; br[k] = ar[k] - xr; bi[k] = ai[k] - xi; ar[k] += xr; ai[k] += xi; } }
    o += h; } }
static F *Cr, *Ci; /* spektrum: (nz-1) × (nx/2+1) */
static void poisson(void) { /* ∇²ψ = ω; zároveň vyhodí střední vítr a přibrzdí nejdelší vlny */
  int m = nz - 1, K = nx / 2 + 1;
#pragma omp parallel
  { F *re = aligned_alloc(64, nx * sizeof(F)), *im = aligned_alloc(64, nx * sizeof(F));
#pragma omp for
    for (int j = 0; j < m; j += 2) { int q = j + 1 < m; memcpy(re, &A(w, j + 1, 0), nx * sizeof(F)); if (q) memcpy(im, &A(w, j + 2, 0), nx * sizeof(F)); else memset(im, 0, nx * sizeof(F));
      fft(re, im, nx, 0); F *ar = Cr + (size_t)j * K, *ai = Ci + (size_t)j * K, *br = ar + K, *bi = ai + K;
      for (int k = 0; k < K; k++) { int l = (nx - k) % nx; ar[k] = .5f * (re[k] + re[l]); ai[k] = .5f * (im[k] - im[l]); if (q) { br[k] = .5f * (im[k] + im[l]); bi[k] = -.5f * (re[k] - re[l]); } } }
#pragma omp for
    for (int k0 = 0; k0 < K; k0 += 32) { int k1 = k0 + 32 < K ? k0 + 32 : K; static __thread F cp[4096][32]; double iz2 = 1 / (dz * dz); F b[32];
      for (int k = k0; k < k1; k++) { double kk = 2 * sin(M_PI * k / nx) / dx; b[k - k0] = -2 * iz2 - kk * kk; }
      for (int j = 0; j < m; j++) { F *r = Cr + (size_t)j * K, *s = Ci + (size_t)j * K; for (int k = k0; k < k1; k++) { int q = k - k0; F d = j ? 1.f / (b[q] - (F)iz2 * cp[j - 1][q]) : 1.f / b[q]; cp[j][q] = (F)iz2 * d;
          r[k] = (r[k] - (j ? (F)iz2 * r[k - K] : 0)) * d; s[k] = (s[k] - (j ? (F)iz2 * s[k - K] : 0)) * d; } }
      for (int j = m - 2; j >= 0; j--) { F *r = Cr + (size_t)j * K, *s = Ci + (size_t)j * K; for (int k = k0; k < k1; k++) { r[k] -= cp[j][k - k0] * r[k + K]; s[k] -= cp[j][k - k0] * s[k + K]; } } }
#pragma omp for
    for (int j = 0; j < m; j += 2) { int q = j + 1 < m; F *ar = Cr + (size_t)j * K, *ai = Ci + (size_t)j * K, *br = ar + K, *bi = ai + K; F z = 1.f / nx; ar[0] = ai[0] = 0; if (q) br[0] = bi[0] = 0;
      for (int k = 0; k < K; k++) { F p = q ? br[k] : 0, o = q ? bi[k] : 0; int l = (nx - k) % nx; re[k] = (ar[k] - o) * z; im[k] = (ai[k] + p) * z; re[l] = (ar[k] + o) * z; im[l] = (-ai[k] + p) * z; }
      fft(re, im, nx, 1); memcpy(&A(psi, j + 1, 0), re, nx * sizeof(F)); if (q) memcpy(&A(psi, j + 2, 0), im, nx * sizeof(F)); }
    free(re); free(im); } }
static F vmax;
static void prava(void) { F ih = 1 / (12 * dx), iz = 1 / (12 * dz), nu = sqrt(PR / RA), ka = 1 / sqrt(PR * RA), lx = 1 / (dx * dx), lz = 1 / (dz * dz), cx = 1 / (2 * dx), cz = 1 / (2 * dz); F vm = 0;
#pragma omp parallel for reduction(max : vm)
  for (int j = 1; j < nz; j++) { static __thread F R[5][2][8200]; /* pět řádků s okraji: [řádek][w,T][x+3] */
    for (int q = -2; q <= 2; q++) { int jj = j + q, zr = 0; if (jj < 0) { jj = -jj; zr = 1; } else if (jj > nz) { jj = 2 * nz - jj; zr = 2; }
      F *a = R[q + 2][0] + 3, *b = R[q + 2][1] + 3; const F *W = &A(w, jj, 0), *Q = &A(T, jj, 0);
      if (!zr) { memcpy(a, W, nx * sizeof(F)); memcpy(b, Q, nx * sizeof(F)); } else for (int i = 0; i < nx; i++) { a[i] = -W[i]; b[i] = (zr == 1 ? 2.f : 0.f) - Q[i]; }
      for (int e = 1; e <= 3; e++) { a[-e] = a[nx - e]; a[nx + e - 1] = a[e - 1]; b[-e] = b[nx - e]; b[nx + e - 1] = b[e - 1]; } }
    const F *pu = &A(psi, j + 1, 0), *pd = &A(psi, j - 1, 0), *pc = &A(psi, j, 0); F *nw = &A(Nw, j, 0), *nt = &A(Nt, j, 0);
    for (int s = 0; s < 2; s++) { const F *a = R[0][s] + 3, *b = R[1][s] + 3, *c = R[2][s] + 3, *d = R[3][s] + 3, *e = R[4][s] + 3, *t = R[2][1] + 3; F *o = s ? nt : nw, di = s ? ka : nu;
      for (int i = 0; i < nx; i++) { int l = i ? i - 1 : nx - 1, r = i < nx - 1 ? i + 1 : 0; F u = -(pu[i] - pd[i]) * cz, v = (pc[r] - pc[l]) * cx;
        F fx = u * (c[i - 2] - 8 * c[i - 1] + 8 * c[i + 1] - c[i + 2]) * ih + fabsf(u) * (c[i - 2] - 4 * c[i - 1] + 6 * c[i] - 4 * c[i + 1] + c[i + 2]) * ih;
        F fz = v * (a[i] - 8 * b[i] + 8 * d[i] - e[i]) * iz + fabsf(v) * (a[i] - 4 * b[i] + 6 * c[i] - 4 * d[i] + e[i]) * iz;
        o[i] = -fx - fz + di * ((c[i - 1] - 2 * c[i] + c[i + 1]) * lx + (b[i] - 2 * c[i] + d[i]) * lz) + (s ? 0.f : (t[i + 1] - t[i - 1]) * cx);
        F m = fabsf(u) > fabsf(v) ? fabsf(u) : fabsf(v); if (m > vm) vm = m; } } }
  vmax = vm; }
static int prvni = 1;
static void krok(void) { poisson(); prava(); F a = prvni ? dt : 1.5 * dt, b = prvni ? 0 : -0.5 * dt; prvni = 0; F br = 0.45 * dt;
#pragma omp parallel for
  for (int j = 1; j < nz; j++) { F *W = &A(w, j, 0), *Q = &A(T, j, 0); const F *n = &A(Nw, j, 0), *o = &A(Ow, j, 0), *p = &A(Nt, j, 0), *q = &A(Ot, j, 0); double s0 = 0, c[4] = {0}, d[4] = {0};
    for (int i = 0; i < nx; i++) { W[i] += a * n[i] + b * o[i]; Q[i] += a * p[i] + b * q[i]; s0 += W[i]; }
    for (int k = 1; k <= 3; k++) for (int i = 0; i < nx; i++) { double f = 2 * M_PI * k * i / nx; c[k] += W[i] * cos(f); d[k] += W[i] * sin(f); }
    s0 /= nx; for (int i = 0; i < nx; i++) { F z = s0; for (int k = 1; k <= 3; k++) { double f = 2 * M_PI * k * i / nx; z += br * 2 / nx * (c[k] * cos(f) + d[k] * sin(f)); } W[i] -= z; } }
  F *t = Nw; Nw = Ow; Ow = t; t = Nt; Nt = Ot; Ot = t; }
static void sit(int X, int Z, double d) { nx = X; nz = Z; dx = L / nx; dz = 1.0 / nz; dt = d; size_t n = (size_t)(nz + 1) * nx; F **v[] = {&w, &T, &psi, &Nw, &Nt, &Ow, &Ot}; for (int i = 0; i < 7; i++) *v[i] = calloc(n, sizeof(F));
  Cr = calloc((size_t)nz * (nx / 2 + 1), sizeof(F)); Ci = calloc((size_t)nz * (nx / 2 + 1), sizeof(F)); fft_init(nx); prvni = 1; }
int main(int ac, char **av) { int sn = ac > 2 ? atoi(av[2]) : 188; double DT = 0.028; sit(1024, 160, 0.0028); srand(3);
  for (int j = 0; j <= nz; j++) for (int i = 0; i < nx; i++) { double z = (double)j / nz, s = 0; A(T, j, i) = 1 - z + (j && j < nz ? 0.04 * (rand() / (double)RAND_MAX - 0.5) : 0) + s; }
  for (int i = 0; i < 12000; i++) { krok(); if (i % 2000 == 0) { printf("hrubě %d vmax %.3f\n", i, vmax); fflush(stdout); } if (!(vmax < 20)) return puts("nestabilní"), 1; }
  F *ow = w, *oT = T; int X = nx, Z = nz; sit(2048, 320, 0.0014); /* jemnější síť, dvojnásobná */
  for (int j = 0; j <= nz; j++) for (int i = 0; i < nx; i++) { int a = j / 2, b = (j + 1) / 2, c = i / 2, d = ((i + 1) / 2) % X; A(w, j, i) = .25f * (ow[a * X + c] + ow[a * X + d] + ow[b * X + c] + ow[b * X + d]); A(T, j, i) = .25f * (oT[a * X + c] + oT[a * X + d] + oT[b * X + c] + oT[b * X + d]); }
  (void)Z; for (int i = 0; i < 2200; i++) { krok(); if (i % 500 == 0) { printf("jemně %d vmax %.3f\n", i, vmax); fflush(stdout); } }
  FILE *f = fopen(av[1], "wb"); int n = (int)lround(DT / dt); unsigned char r[1024];
  for (int s = 0; s < sn; s++) { for (int i = 0; i < n; i++) krok();
    for (int j = 0; j < 160; j++) { for (int i = 0; i < 1024; i++) { float v = 0; for (int a = 0; a < 2; a++) for (int b = 0; b < 2; b++) v += .5f * (A(T, 2 * j + a, 2 * i + b) + A(T, 2 * j + a + 1, 2 * i + b)); v *= 0.25f * 255; r[i] = v < 0 ? 0 : v > 255 ? 255 : (unsigned char)(v + .5f); } fwrite(r, 1, 1024, f); }
    if (s % 20 == 0) { printf("snímek %d vmax %.3f\n", s, vmax); fflush(stdout); } }
  fclose(f); puts("hotovo"); return 0; }

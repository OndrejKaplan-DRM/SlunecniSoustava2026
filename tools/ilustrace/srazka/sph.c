// Srážka mladé Země s tělesem velikosti Marsu (Theia) – malá simulace metodou SPH s vlastní gravitací pro obraz v P15 a P02.
// gcc -O3 -march=native -ffast-math -fopenmp sph.c -o sph -lm
// ./sph klid <N> <hmotnost v M_Z> <výstup>          těleso samo v klidu (železné jádro 30 %, kamenný plášť) se usadí do rovnováhy
// ./sph srazka <zeme> <theia> <složka> <hodin>      srážka: parabolická dráha, dopad 45°, rychlost úniková (Canup a Asphaug 2001)
// Jednotky: 1e6 m, 1e24 kg, 1e3 s (rychlost km/s, energie MJ/kg, tlak 1e12 Pa, hustota 1e6 kg/m3). Stavová rovnice: Tillotson
// (žula a železo podle Benze a kol. 1986, zaokrouhleno). Částice je kus asi 3e20 kg; na obraz to stačí, na vědu ne.
#include <math.h>
#include <omp.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define G 66.74f
#define RZ 6.371f
#define MZ 5.972f
#define NC 128
typedef struct { float x, y, z, vx, vy, vz, m, u, x0, y0, z0; int t; /* 0 plášť Země, 1 jádro Země, 2 plášť Theie, 3 jádro Theie */ } P;
static int N;
static P *p;
static float *h, *rho, *Pr, *cs, *ax, *ay, *az, *du, *px, *py, *pz, *pm;
static int *cell, *start, *ord;
static const float S = 1.7f; /* hrana buňky mřížky */
/* Tillotson: {rho0, E0, Eiv, Ecv, a, b, A, B, alfa, beta} */
static const float T[2][10] = {{0.00268f, 16.f, 3.5f, 18.f, 0.5f, 1.3f, 0.018f, 0.018f, 5, 5}, {0.0078f, 9.5f, 2.4f, 8.67f, 0.5f, 1.5f, 0.128f, 0.105f, 5, 5}};
static void stav(int zel, float r, float u, float *pr, float *c) {
  const float *q = T[zel];
  float e = r / q[0], mu = e - 1, w = u / (q[1] * e * e) + 1, Pc = (q[4] + q[5] / w) * r * u + q[6] * mu + q[7] * mu * mu, P_ = Pc;
  if (e < 1 && u > q[2]) {
    float k = 1 / e - 1, Pe = q[4] * r * u + (q[5] * r * u / w + q[6] * mu * expf(-q[9] * k)) * expf(-q[8] * k * k);
    P_ = u >= q[3] ? Pe : ((u - q[2]) * Pe + (q[3] - u) * Pc) / (q[3] - q[2]);
  }
  if (P_ < 0) P_ = 0; /* roztržený materiál nedrží */
  *pr = P_;
  *c = sqrtf(fmaxf(0.25f, (q[6] + 2 * q[7] * fmaxf(0, mu)) / q[0] * fminf(1.f, e * e) + 0.6f * u + 1.3f * P_ / r));
}
static void mrizka(void) {
  memset(start, 0, sizeof(int) * (NC * NC * NC + 1));
  for (int i = 0; i < N; i++) {
    int a = (int)floorf(p[i].x / S) + NC / 2, b = (int)floorf(p[i].y / S) + NC / 2, c = (int)floorf(p[i].z / S) + NC / 2;
    cell[i] = (a < 1 || b < 1 || c < 1 || a > NC - 2 || b > NC - 2 || c > NC - 2) ? -1 : (a * NC + b) * NC + c;
    if (cell[i] >= 0) start[cell[i] + 1]++;
  }
  for (int i = 0; i < NC * NC * NC; i++) start[i + 1] += start[i];
  int *w = malloc(sizeof(int) * NC * NC * NC);
  memcpy(w, start, sizeof(int) * NC * NC * NC);
  for (int i = 0; i < N; i++) if (cell[i] >= 0) ord[w[cell[i]]++] = i;
  free(w);
}
#define SOUSEDE(i, ...) if (cell[i] >= 0) { int c0 = cell[i]; for (int A_ = -1; A_ <= 1; A_++) for (int B_ = -1; B_ <= 1; B_++) { int q0 = c0 + (A_ * NC + B_) * NC - 1; for (int k = start[q0]; k < start[q0 + 3]; k++) { int j = ord[k]; __VA_ARGS__ } } }
static void hustota(void) {
#pragma omp parallel for schedule(dynamic, 64)
  for (int i = 0; i < N; i++) {
    for (int it = 0; it < 3; it++) {
      float H = h[i], r = 0; int n = 0;
      SOUSEDE(i, {
        float dx = p[i].x - p[j].x, dy = p[i].y - p[j].y, dz = p[i].z - p[j].z, d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < H * H) { float q = sqrtf(d2) / H, k_ = 1 - q; k_ *= k_; r += p[j].m * k_ * k_ * (4 * q + 1); n++; }
      })
      rho[i] = fmaxf(1e-7f, r * 21.f / (2 * (float)M_PI * H * H * H) );
      float f = cbrtf(58.f / fmaxf(1, n)), nh = fminf(S * 0.98f, H * (0.5f + 0.5f * f));
      if (fabsf(nh / H - 1) < 0.03f) break;
      h[i] = nh;
    }
    stav(p[i].t & 1, rho[i], p[i].u, &Pr[i], &cs[i]);
  }
}
static float sily(void) {
  float dt = 1;
  for (int i = 0; i < N; i++) (px[i] = p[i].x, py[i] = p[i].y, pz[i] = p[i].z, pm[i] = p[i].m);
#pragma omp parallel for schedule(dynamic, 64) reduction(min : dt)
  for (int i = 0; i < N; i++) {
    float X = px[i], Y = py[i], Z = pz[i], gx = 0, gy = 0, gz = 0;
#pragma omp simd reduction(+ : gx, gy, gz)
    for (int j = 0; j < N; j++) {
      float dx = px[j] - X, dy = py[j] - Y, dz = pz[j] - Z, r2 = dx * dx + dy * dy + dz * dz + 0.03f, w = 1 / sqrtf(r2), w3 = pm[j] * w * w * w;
      gx += dx * w3; gy += dy * w3; gz += dz * w3;
    }
    gx *= G; gy *= G; gz *= G;
    float e = 0, vs = cs[i], Pi = Pr[i] / (rho[i] * rho[i]);
    SOUSEDE(i, {
      if (j == i) continue;
      float dx = X - p[j].x, dy = Y - p[j].y, dz = Z - p[j].z, H = 0.5f * (h[i] + h[j]), d2 = dx * dx + dy * dy + dz * dz;
      if (d2 >= H * H || d2 == 0) continue;
      float d = sqrtf(d2), q = d / H, k_ = 1 - q, dW = -20 * q * k_ * k_ * k_ * 21.f / (2 * (float)M_PI * H * H * H * H) / d;
      float vx = p[i].vx - p[j].vx, vy = p[i].vy - p[j].vy, vz = p[i].vz - p[j].vz, vr = vx * dx + vy * dy + vz * dz, Q = 0;
      if (vr < 0) { float mu = 0.5f * H * vr / (d2 + 0.0025f * H * H), c = 0.5f * (cs[i] + cs[j]), r = 0.5f * (rho[i] + rho[j]); Q = (-1.5f * c * mu + 3.f * mu * mu) / r; vs = fmaxf(vs, c - 2 * mu); }
      float f = p[j].m * (Pi + Pr[j] / (rho[j] * rho[j]) + Q) * dW;
      gx -= f * dx; gy -= f * dy; gz -= f * dz; e += 0.5f * f * vr;
    })
    ax[i] = gx; ay[i] = gy; az[i] = gz; du[i] = e;
    dt = fminf(dt, 0.22f * h[i] / vs);
  }
  return dt;
}
static void pamet(int n) {
  p = calloc(n, sizeof(P));
  float **f[] = {&h, &rho, &Pr, &cs, &ax, &ay, &az, &du, &px, &py, &pz, &pm};
  for (int i = 0; i < 12; i++) *f[i] = aligned_alloc(64, ((n * 4 + 63) / 64 + 1) * 64);
  cell = malloc(n * 4); ord = malloc(n * 4); start = malloc((NC * NC * NC + 1) * 4);
}
static float krok(float tlum) {
  static int prvni = 1; static float dt;
  if (prvni) { mrizka(); hustota(); dt = sily(); prvni = 0; }
  float D = dt;
#pragma omp parallel for
  for (int i = 0; i < N; i++) {
    p[i].vx += 0.5f * D * ax[i]; p[i].vy += 0.5f * D * ay[i]; p[i].vz += 0.5f * D * az[i];
    p[i].u = fmaxf(0.1f, p[i].u + 0.5f * D * du[i]);
    p[i].x += D * p[i].vx; p[i].y += D * p[i].vy; p[i].z += D * p[i].vz;
  }
  mrizka(); hustota(); dt = sily();
#pragma omp parallel for
  for (int i = 0; i < N; i++) {
    p[i].vx = (p[i].vx + 0.5f * D * ax[i]) * tlum; p[i].vy = (p[i].vy + 0.5f * D * ay[i]) * tlum; p[i].vz = (p[i].vz + 0.5f * D * az[i]) * tlum;
    p[i].u = fmaxf(0.1f, p[i].u + 0.5f * D * du[i]);
  }
  return D;
}
static void uloz(const char *f) { FILE *o = fopen(f, "wb"); fwrite(&N, 4, 1, o); fwrite(p, sizeof(P), N, o); fwrite(rho, 4, N, o); fwrite(h, 4, N, o); fclose(o); }
static P *nacti(const char *f, int *n) { FILE *o = fopen(f, "rb"); if (fread(n, 4, 1, o) != 1) exit(1); P *q = malloc(sizeof(P) * *n); if (fread(q, sizeof(P), *n, o) != (size_t)*n) exit(1); fclose(o); return q; }
static float polomer(P *q, int n) { /* 98. percentil vzdálenosti */
  float *d = malloc(4 * n); for (int i = 0; i < n; i++) d[i] = sqrtf(q[i].x * q[i].x + q[i].y * q[i].y + q[i].z * q[i].z);
  int c = 0; float r = 0; for (r = 0.2f; r < 12; r += 0.02f) { c = 0; for (int i = 0; i < n; i++) c += d[i] < r; if (c >= n * 0.985) break; } free(d); return r; }
int main(int argc, char **argv) {
  if (!strcmp(argv[1], "klid")) {
    N = atoi(argv[2]); float M = atof(argv[3]) * MZ, R = RZ * powf(M / MZ, 0.29f), jadro = 0.53f; pamet(N);
    /* slupky s Fibonacciho rozmístěním; hustota jádra 2,1krát vyšší než pláště */
    int n = 0, sl = (int)roundf(powf(N * 0.26f, 1.f / 3)); float Vj = jadro * jadro * jadro, cj = 2.1f * Vj / (2.1f * Vj + 1 - Vj), prev = 0;
    for (int s = 1; s <= sl; s++) {
      float r1 = (float)s / sl, m1 = r1 < jadro ? cj * powf(r1 / jadro, 3) : cj + (1 - cj) * (r1 * r1 * r1 - Vj) / (1 - Vj); int k = s == sl ? N - n : (int)roundf((m1 - prev) * N); prev = m1;
      float r = (r1 - 0.5f / sl) * R, f0 = s * 1.7f;
      for (int i = 0; i < k && n < N; i++, n++) { float z = 1 - (2 * i + 1.f) / k, w = sqrtf(1 - z * z), f = i * 2.39996323f + f0; P *q = p + n; q->x = r * w * cosf(f); q->y = r * w * sinf(f); q->z = r * z; if (s & 1) { float t_ = q->z; q->z = q->x; q->x = t_; } q->m = M / N; q->t = r1 - 0.5f / sl < jadro; q->u = q->t ? 1.6f : 1.2f; h[n] = 2.4f * R / cbrtf(N); }
    }
    float t = 0; for (int i = 0; t < 9.f; i++) { t += krok(t < 6 ? 0.985f : 0.93f); for (int k = 0; k < N; k++) p[k].u = fminf(p[k].u, 2.4f); if (i % 100 == 0) fprintf(stderr, "t %.2f R %.3f R_Z\n", t, polomer(p, N) / RZ); }
    for (int i = 0; i < N; i++) (p[i].x0 = p[i].x, p[i].y0 = p[i].y, p[i].z0 = p[i].z);
    fprintf(stderr, "HOTOVO R %.3f R_Z\n", polomer(p, N) / RZ); uloz(argv[4]);
  } else {
    int a, b; P *A = nacti(argv[2], &a), *B = nacti(argv[3], &b); N = a + b; pamet(N);
    float Ma = 0, Mb = 0; for (int i = 0; i < a; i++) Ma += A[i].m; for (int i = 0; i < b; i++) Mb += B[i].m;
    float Ra = polomer(A, a), Rb = polomer(B, b), K = Ra + Rb, M = Ma + Mb, vi = sqrtf(2 * G * M / K), L = 0.72f * vi * K, D = 2.6f * K, v = sqrtf(2 * G * M / D), vt = L / D, vr = -sqrtf(v * v - vt * vt);
    fprintf(stderr, "Země %.2f M_Z R %.2f, Theia %.2f M_Z R %.2f, dopad %.1f km/s\n", Ma / MZ, Ra / RZ, Mb / MZ, Rb / RZ, vi);
    for (int i = 0; i < N; i++) { int t = i >= a; p[i] = t ? B[i - a] : A[i]; float k = t ? Ma / M : -Mb / M; p[i].t = (p[i].t & 1) + 2 * t; p[i].x += k * D; p[i].vx = k * vr; p[i].vy = k * vt; p[i].vz = 0; h[i] = 2.4f * Ra / cbrtf(a); }
    float konec = atof(argv[5]) * 3.6f, t = 0, dal = 0; int s = 0, i = 0; char f[300]; double w0 = omp_get_wtime();
    while (t < konec) { if (t >= dal) { snprintf(f, 300, "%s/s%04d.bin", argv[4], s++); uloz(f); dal += 0.18f; } t += krok(1); if (++i % 200 == 0) fprintf(stderr, "krok %d t %.2f h, snímků %d, %.0f s\n", i, t / 3.6f, s, omp_get_wtime() - w0); }
    fprintf(stderr, "HOTOVO %d snímků\n", s);
  }
}

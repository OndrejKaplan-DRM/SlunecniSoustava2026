// Obraz simulace srážky (sph.c): z polohy částic spočítá pro každý bod obrazu řez hustotou podél pohledu a složí ho zepředu dozadu.
// Pevná hmota je neprůhledná, řídká pára prosvítá, osamělé částice se kreslí jako sprška kapek. Povrch si nese kresbu z obrázků
// obou těles (souřadnice bodu před srážkou), zahřátý povrch svítí podle nárůstu vnitřní energie.
// gcc -O3 -march=native -ffast-math -fopenmp obraz.c -o obraz -lm
// ./obraz <složka se snímky> <zeme.raw> <theia.raw> <plán.txt> <výstup>   raw: int š, v, potom š×v×4 bajty RGBA; kotouč tělesa přes celou šířku
// plán.txt: na řádku  číslo čas[h] střed_x střed_y bodů_na_jednotku šířka výška
#include <math.h>
#include <omp.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef struct { float x, y, z, vx, vy, vz, m, u, x0, y0, z0; int t; } P;
typedef struct { int n; P *p; float *rho, *h; } Sn;
typedef struct { int w, h; unsigned char *d; } Im;
typedef struct { float x, y, z, h, T, s, X, Y, Z, th, vol, rr; } C;
#define KROK 0.18f
static Sn nacti(const char *d, int k) {
  char f[400]; snprintf(f, 400, "%s/s%04d.bin", d, k); FILE *o = fopen(f, "rb"); Sn s = {0}; if (!o) return s;
  if (fread(&s.n, 4, 1, o) != 1) exit(1);
  s.p = malloc(sizeof(P) * s.n); s.rho = malloc(4 * s.n); s.h = malloc(4 * s.n);
  if (fread(s.p, sizeof(P), s.n, o) != (size_t)s.n || fread(s.rho, 4, s.n, o) != (size_t)s.n || fread(s.h, 4, s.n, o) != (size_t)s.n) exit(1);
  fclose(o); return s;
}
static void pust(Sn *s) { free(s->p); free(s->rho); free(s->h); }
static Im obrazek(const char *f) { Im i; FILE *o = fopen(f, "rb"); if (!o || fread(&i, 4, 2, o) != 2) exit(1); i.d = malloc(i.w * i.h * 4); if (fread(i.d, 4, i.w * i.h, o) != (size_t)(i.w * i.h)) exit(1); fclose(o); return i; }
static float lin[256];
static void vzorek(const Im *i, float x, float y, float *c) { /* x, y v poloměrech tělesa, y nahoru */
  float r = sqrtf(x * x + y * y); if (r > 0.93f) (x *= 0.93f / r, y *= 0.93f / r);
  float a = (x * 0.5f + 0.5f) * (i->w - 1.01f), b = (0.5f - y * 0.5f) * (i->h - 1.01f); int A = (int)a, B = (int)b; float p = a - A, q = b - B;
  for (int k = 0; k < 3; k++) {
    const unsigned char *d = i->d + 4 * (B * i->w + A) + k;
    c[k] = (lin[d[0]] * (1 - p) + lin[d[4]] * p) * (1 - q) + (lin[d[4 * i->w]] * (1 - p) + lin[d[4 * i->w + 4]] * p) * q;
  }
}
static inline float hs(int x, int y, int z) { unsigned n = x * 73856093u ^ y * 19349663u ^ z * 83492791u; n = (n ^ (n >> 13)) * 1274126177u; return ((n ^ (n >> 16)) & 0xffffff) / 16777216.f; }
static float sum(float x, float y, float z) {
  int i = (int)floorf(x), j = (int)floorf(y), k = (int)floorf(z); float a = x - i, b = y - j, c = z - k; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
#define L(p, q, t) ((p) + ((q) - (p)) * (t))
  return L(L(L(hs(i, j, k), hs(i + 1, j, k), a), L(hs(i, j + 1, k), hs(i + 1, j + 1, k), a), b), L(L(hs(i, j, k + 1), hs(i + 1, j, k + 1), a), L(hs(i, j + 1, k + 1), hs(i + 1, j + 1, k + 1), a), b), c);
}
static float fbm(float x, float y, float z) { float s = 0, a = 0.5f; for (int i = 0; i < 5; i++) { s += a * sum(x, y, z); x = x * 2.03f + 7.1f; y = y * 2.03f + 3.7f; z = z * 2.03f + 1.3f; a *= 0.5f; } return s / 0.97f; }
static inline float ss(float a, float b, float x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
/* žár: barva v lineárním světle podle teploty */
static void zar(float T, float *c) {
  static const float K[7][4] = {{700, 0.004f, 0.0005f, 0.0002f}, {1150, 0.16f, 0.012f, 0.002f}, {1700, 0.85f, 0.105f, 0.012f}, {2400, 1.9f, 0.46f, 0.06f}, {3200, 3.1f, 1.35f, 0.34f}, {4300, 4.6f, 3.1f, 1.45f}, {6500, 7.f, 6.f, 4.6f}};
  int i = 0; T = T < 700 ? 700 : T > 6499 ? 6499 : T; while (T >= K[i + 1][0]) i++;
  float u = (T - K[i][0]) / (K[i + 1][0] - K[i][0]); for (int k = 0; k < 3; k++) c[k] = K[i][k + 1] + (K[i + 1][k + 1] - K[i][k + 1]) * u;
}
static int por(const void *a, const void *b) { float x = ((const C *)a)->z, y = ((const C *)b)->z; return x < y ? 1 : x > y ? -1 : 0; }
int main(int argc, char **argv) {
  for (int i = 0; i < 256; i++) { float s = i / 255.f; lin[i] = s <= 0.04045f ? s / 12.92f : powf((s + 0.055f) / 1.055f, 2.4f); }
  Im I[2] = {obrazek(argv[2]), obrazek(argv[3])};
  const float nk = 0.56f /* sklon pohledu k rovině dráhy, 32° */, cn = cosf(nk), sn = sinf(nk);
  Sn z0 = nacti(argv[1], 0); int N = z0.n; float RB[2] = {0, 0};
  { /* poloměry těles v klidu: 98,5 % částic */
    for (int b = 0; b < 2; b++) { int n = 0; for (int i = 0; i < N; i++) n += z0.p[i].t / 2 == b; for (float r = 1; r < 9; r += 0.02f) { int c = 0; for (int i = 0; i < N; i++) c += z0.p[i].t / 2 == b && z0.p[i].x0 * z0.p[i].x0 + z0.p[i].y0 * z0.p[i].y0 + z0.p[i].z0 * z0.p[i].z0 < r * r; if (c >= 0.985 * n) { RB[b] = r + 0.12f; break; } } }
    fprintf(stderr, "částic %d, poloměry %.2f %.2f\n", N, RB[0], RB[1]);
  }
  C *c = malloc(sizeof(C) * N); FILE *pl = fopen(argv[4], "r"); char rad[300]; int cis, W, H; float cas, sx, sy, mer;
  while (fgets(rad, 300, pl)) {
    if (sscanf(rad, "%d %f %f %f %f %d %d", &cis, &cas, &sx, &sy, &mer, &W, &H) != 7) continue;
    float tk = cas * 3.6f / KROK; int k = (int)tk; float f = tk - k; Sn a = nacti(argv[1], k), b = nacti(argv[1], k + 1); if (!b.n) { fprintf(stderr, "chybí snímek %d\n", k + 1); return 1; }
    for (int i = 0; i < N; i++) { /* poloha mezi snímky: Hermitova křivka ze známých rychlostí */
      P *p = a.p + i, *q = b.p + i; float f2 = f * f, f3 = f2 * f, h0 = 2 * f3 - 3 * f2 + 1, h1 = f3 - 2 * f2 + f, h2 = -2 * f3 + 3 * f2, h3 = f3 - f2;
      float x = h0 * p->x + h1 * KROK * p->vx + h2 * q->x + h3 * KROK * q->vx, y = h0 * p->y + h1 * KROK * p->vy + h2 * q->y + h3 * KROK * q->vy, z = h0 * p->z + h1 * KROK * p->vz + h2 * q->z + h3 * KROK * q->vz;
      C *o = c + i; int th = p->t / 2, zel = p->t & 1; float r0 = zel ? 0.0078f : 0.00268f, u = p->u * (1 - f) + q->u * f, ro = a.rho[i] * (1 - f) + b.rho[i] * f, hh = a.h[i] * (1 - f) + b.h[i] * f;
      o->x = x; o->y = y * cn - z * sn; o->z = y * sn + z * cn; o->vol = p->m / r0; float d0 = cbrtf(o->vol); o->rr = ro / r0;
      o->h = fminf(fmaxf(hh, d0 * 1.12f), d0 * 1.75f); { float du = fmaxf(0, u - z0.p[i].u); o->T = 760 + 3300 * (1 - expf(-du * 0.17f)); }
      o->X = p->x0 / RB[th]; o->Y = (p->y0 * cn - p->z0 * sn) / RB[th]; o->Z = (p->y0 * sn + p->z0 * cn) / RB[th]; o->th = th; o->s = o->vol / (3.14159265f * o->h * o->h * o->h);
    }
    qsort(c, N, sizeof(C), por);
    /* seznam částic pro každý bod */
    unsigned *zac = calloc(W * H + 1, 4); int *lis = 0; unsigned cel = 0;
    for (int pr = 0; pr < 2; pr++) {
      for (int i = 0; i < N; i++) {
        float R = 2 * c[i].h * mer, X = W * 0.5f + (c[i].x - sx) * mer, Y = H * 0.5f - (c[i].y - sy) * mer; int x0 = fmaxf(0, ceilf(X - R)), x1 = fminf(W - 1, floorf(X + R)), y0 = fmaxf(0, ceilf(Y - R)), y1 = fminf(H - 1, floorf(Y + R));
        for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) { float dx = x - X, dy = y - Y; if (dx * dx + dy * dy < R * R) { if (!pr) zac[y * W + x + 1]++; else lis[zac[y * W + x]++] = i; } }
      }
      if (!pr) { for (int i = 0; i < W * H; i++) zac[i + 1] += zac[i]; cel = zac[W * H]; lis = malloc(4 * (cel + 1)); } else { for (int i = W * H; i > 0; i--) zac[i] = zac[i - 1]; zac[0] = 0; }
    }
    float *o = calloc(W * H, 16), *hl = malloc(4 * W * H);
#pragma omp parallel for schedule(dynamic, 4)
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
      int q = y * W + x, n0 = zac[q], n1 = zac[q + 1]; float prop = 1, C3[3] = {0, 0, 0}; hl[q] = -1e9f; if (n0 == n1) continue;
      float px = (x - W * 0.5f) / mer + sx, py = (H * 0.5f - y) / mer + sy, z = -1e9f; for (int i = n0; i < n1; i++) z = fmaxf(z, c[lis[i]].z + 2 * c[lis[i]].h);
      const float dz = 0.09f; int od = n0;
      while (prop > 0.012f && od < n1) {
        float s = 0, T = 0, X = 0, Y = 0, Z = 0, th = 0, r2 = 0, gx = 0, gy = 0, gz = 0, dal = -1e9f;
        while (od < n1 && c[lis[od]].z < z - 1e8f) od++;
        for (int i = od; i < n1; i++) {
          C *e = c + lis[i]; if (e->z + 1.9f < z) { dal = fmaxf(dal, e->z + 2 * e->h); break; }
          float dx = px - e->x, dy = py - e->y, d_ = z - e->z, d2 = dx * dx + dy * dy + d_ * d_, ih = 1 / e->h, r = d2 * ih * ih; if (r >= 4) { if (d_ > 0) dal = fmaxf(dal, e->z + 2 * e->h); else if (i == od && e->z - 2 * e->h > z) od++; continue; }
          r = sqrtf(r); float w = r < 1 ? 1 - 1.5f * r * r + 0.75f * r * r * r : 0.25f * (2 - r) * (2 - r) * (2 - r), g = r < 1 ? -3 + 2.25f * r : -0.75f * (2 - r) * (2 - r) / fmaxf(r, 1e-3f); w *= e->s; g *= e->s * ih * ih;
          s += w; T += w * e->T; X += w * e->X; Y += w * e->Y; Z += w * e->Z; th += w * e->th; r2 += w * (e->X * e->X + e->Y * e->Y + e->Z * e->Z); gx += g * dx; gy += g * dy; gz += g * d_;
        }
        if (s < 1e-4f) { if (dal < -1e8f || dal >= z) z -= dz; else z = fminf(z - dz, dal); if (dal < -1e8f && z < c[lis[n1 - 1]].z - 2) break; continue; }
        float is = 1 / s; T *= is; X *= is; Y *= is; Z *= is; th *= is; r2 = fmaxf(0, r2 * is - X * X - Y * Y - Z * Z);
        float pev = ss(0.26f, 0.56f, s), tau = (17 * pev + 0.22f * s) * dz, al = 1 - expf(-tau), E[3], t1[3], t2[3];
        if (al > 0.002f) {
          float n1_ = fbm(X * 5 + th * 9, Y * 5, Z * 5), n2 = fbm(X * 17 + 4, Y * 17 + th * 5, Z * 17), zil = 1 - fabsf(2 * n1_ - 1), mix = ss(0.02f, 0.16f, r2);
          /* roztavený povrch: tmavší kry a světlejší žíly mezi nimi */
          float Te = T * (0.8f + 0.34f * zil * zil + 0.2f * (n2 - 0.5f)) * (1 + 0.1f * mix); zar(Te, E);
          float ig = 1 / sqrtf(gx * gx + gy * gy + gz * gz + 1e-9f), nx = -gx * ig, ny = -gy * ig, nz = -gz * ig, sv = fmaxf(0, -0.52f * nx + 0.5f * ny + 0.69f * nz), kraj = 1 - fmaxf(0, nz); (void)kraj;
          if (pev > 0.01f) {
            vzorek(&I[0], X, Y, t1); vzorek(&I[1], X, Y, t2); float zh = ss(980, 1750, T) * (1 - 0.0f * mix), st = 0.55f + 0.45f * ss(-0.1f, 0.6f, nz);
            for (int i = 0; i < 3; i++) { float tx = (t1[i] * (1 - th) + t2[i] * th); static const float ho[3] = {0.075f, 0.055f, 0.045f}; tx = tx * (1 - mix) + ho[i] * mix * (0.3f + sv * 1.2f); E[i] = tx * (1 - zh) * (0.72f + 0.28f * st) + E[i] * (zh * (0.62f + 0.38f * fmaxf(0, nz)) + (1 - zh) * 0.35f * ss(900, 1300, T)) + ho[i] * 0.35f * sv * zh; }
          }
          for (int i = 0; i < 3; i++) C3[i] += prop * al * E[i] * (pev > 0.01f ? 1 : 0.85f);
          if (prop > 0.5f && prop * (1 - al) <= 0.5f) hl[q] = z;
          prop *= 1 - al;
        }
        z -= dz;
      }
      for (int i = 0; i < 3; i++) o[4 * q + i] = C3[i]; o[4 * q + 3] = 1 - prop;
    }
    /* sprška kapek místo osamělých částic; blízko Země je z nich spíš žhavá pára než kapky */
    float zx = 0, zy = 0, zz = 0; { double a1 = 0, a2 = 0, a3 = 0; int m = 0; for (int i = 0; i < N; i++) if (b.p[i].t == 1) { const P *p = a.p + i, *q = b.p + i; a1 += p->x * (1 - f) + q->x * f; a2 += p->y * (1 - f) + q->y * f; a3 += p->z * (1 - f) + q->z * f; m++; } zx = a1 / m; float Yy = a2 / m, Zz = a3 / m; zy = Yy * cn - Zz * sn; zz = Yy * sn + Zz * cn; }
    for (int i = 0; i < N; i++) {
      C *e = c + i; float v = 1 - ss(0.2f, 0.5f, e->rr); if (v < 0.02f) continue;
      float od = sqrtf((e->x - zx) * (e->x - zx) + (e->y - zy) * (e->y - zy) + (e->z - zz) * (e->z - zz)) / RB[0]; v *= 0.12f + 0.88f * ss(1.12f, 1.75f, od); float siroko = 1.15f + 1.7f * (1 - ss(0.01f, 0.16f, e->rr));
      int id = (int)((e->X * 7919 + e->Y * 104729 + e->Z * 1299709) * 1000); float E[3];
      for (int j = 0; j < 9; j++) {
        float a1 = hs(id, j, 1) * 2 - 1, a2 = hs(id, j, 2) * 6.2831853f, r = cbrtf(hs(id, j, 3)) * e->h * siroko, w = sqrtf(1 - a1 * a1), vel = 0.045f + 0.13f * powf(hs(id, j, 4), 4);
        float X = W * 0.5f + (e->x + r * w * cosf(a2) - sx) * mer, Y = H * 0.5f - (e->y + r * w * sinf(a2) - sy) * mer, Z = e->z + r * a1, R = fmaxf(0.62f, vel * mer);
        if (X < 2 || Y < 2 || X > W - 3 || Y > H - 3) continue;
        if (Z < hl[(int)(Y + 0.5f) * W + (int)(X + 0.5f)] - 0.25f) continue;
        zar(fmaxf(1500, e->T * (0.85f + 0.4f * hs(id, j, 5))), E); float jas = v * fminf(1, vel * mer / 0.62f) * 0.85f;
        for (int yy = (int)(Y - 2 * R); yy <= Y + 2 * R + 1; yy++) for (int xx = (int)(X - 2 * R); xx <= X + 2 * R + 1; xx++) { if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; float d = ((xx - X) * (xx - X) + (yy - Y) * (yy - Y)) / (R * R), al = jas * expf(-d * 1.6f); if (al < 0.01f) continue; float *t = o + 4 * (yy * W + xx); for (int q = 0; q < 3; q++) t[q] = t[q] * (1 - al) + E[q] * al; t[3] += (1 - t[3]) * al; }
      }
    }
    char fn[400]; snprintf(fn, 400, "%s/f%03d.raw", argv[5], cis); FILE *vy = fopen(fn, "wb"); int wh[2] = {W, H}; fwrite(wh, 4, 2, vy); fwrite(o, 16, W * H, vy); fclose(vy);
    fprintf(stderr, "%d (%.2f h) dvojic %.1f M\n", cis, cas, cel / 1e6); free(o); free(hl); free(zac); free(lis); pust(&a); pust(&b);
  }
  return 0;
}

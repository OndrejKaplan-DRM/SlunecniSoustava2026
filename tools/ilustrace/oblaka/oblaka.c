// Panoráma oblačného moře obří planety (verze 3.2). Paprsky jdou objemem oblaku: hustota = vzdálenost od plochy (moře kup
// a věží) zmenšená o kupole buněčného šumu v osmi velikostech (tvar květáku), světlo Slunce s přiblížením mnohonásobného
// rozptylu (řada mocnin podle Wrenningeho), světlo oblohy podle zastínění. Metoda: A. Schneider, „Nubis“ (Guerrilla Games,
// 2015–2023); kód vlastní. Měřítka podle Juno (PIA21647, PIA24303): bouřkové věže asi 50 km, mezi nimi hlubší barevné vrstvy.
// gcc -O3 -march=native -ffast-math -fopenmp oblaka.c -o oblaka -lm
// ./oblaka <planeta 0–3> <šířka> <výška> <výstup> [az0 az1 el0 el1]   → 4 bajtové float roviny: alfa, obloha, barva, dálka, 5× Slunce
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { float x, y, z; } v3;
#define PI 3.14159265f
#define NS 5
static const float SUN_EL[NS] = {0.6f, 4.f, 12.f, 30.f, 78.f};
static inline float clampf(float x, float a, float b) { return x < a ? a : x > b ? b : x; }
static inline float sst(float a, float b, float x) { x = clampf((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
static inline float mixf(float a, float b, float t) { return a + (b - a) * t; }

/* ---------- planety ---------- */
typedef struct {
  float R;            /* poloměr, m */
  float h0;           /* oči nad průměrnými vršky, m */
  float ampL[3];      /* velké vlnění: 90, 30, 11 km */
  float ampD;         /* podíl velikosti kupy na její výšce */
  float lamMax;       /* největší kupa, m */
  float str;          /* protažení podél větru */
  float soft;         /* měkkost okraje, m */
  float sig;          /* zeslabení na metr */
  float hladka;       /* 0 = všude kupy, 1 = skoro hladko */
  int vezi;
  float cir;          /* řasy nad mořem (krytí) */
  unsigned seed;
} Pl;
static const Pl PL[4] = {
  {71492e3f, 1500, {420, 260, 150}, 0.30f, 5200, 1.25f, 24, 1 / 50.f, 0.15f, 7, 0.22f, 11},
  {60268e3f, 1500, {420, 260, 140}, 0.17f, 6400, 2.4f, 60, 1 / 80.f, 0.50f, 2, 0.30f, 23},
  {25559e3f, 1500, {300, 200, 100}, 0.10f, 6000, 2.2f, 90, 1 / 110.f, 0.75f, 0, 0.18f, 37},
  {24764e3f, 1500, {380, 240, 120}, 0.13f, 5600, 3.0f, 70, 1 / 100.f, 0.6f, 0, 0.62f, 41},
};
static Pl P;

/* ---------- šum ---------- */
#define NV 128
static float *W3, *W3b; /* kupole: 1 − (F1)², dvě různé dlaždice */
#define N2 1024
static float *G2[4], *GH[2]; /* GH = hladký šum (3 oktávy) pro barvu */
static uint32_t rs = 1;
static float rnd(void) { rs ^= rs << 13; rs ^= rs >> 17; rs ^= rs << 5; return (rs >> 8) * (1.f / 16777216.f); }
static void worley(float *d, int cells) {
  int n = cells * cells * cells;
  v3 *c = malloc(sizeof(v3) * n);
  for (int i = 0; i < n; i++) c[i] = (v3){rnd(), rnd(), rnd()};
  float cs = (float)cells / NV;
#pragma omp parallel for
  for (int z = 0; z < NV; z++)
    for (int y = 0; y < NV; y++)
      for (int x = 0; x < NV; x++) {
        float px = x * cs, py = y * cs, pz = z * cs, m = 9;
        int ix = px, iy = py, iz = pz;
        for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
          int cx = ix + i, cy = iy + j, cz = iz + k;
          v3 q = c[((cz + cells) % cells * cells + (cy + cells) % cells) * cells + (cx + cells) % cells];
          float dx = cx + q.x - px, dy = cy + q.y - py, dz = cz + q.z - pz, dd = dx * dx + dy * dy + dz * dz;
          if (dd < m) m = dd;
        }
        d[(z * NV + y) * NV + x] = sqrtf(fmaxf(0, 1 - m / 0.92f));
      }
  free(c);
}
static inline float tri(const float *t, float x, float y, float z) {
  x = x * NV + 1024 * NV; y = y * NV + 1024 * NV; z = z * NV + 1024 * NV;
  int ix = (int)x, iy = (int)y, iz = (int)z;
  float fx = x - ix, fy = y - iy, fz = z - iz;
  int x0 = ix & 127, x1 = (ix + 1) & 127, y0 = (iy & 127) << 7, y1 = ((iy + 1) & 127) << 7, z0 = (iz & 127) << 14, z1 = ((iz + 1) & 127) << 14;
  float a = t[z0 + y0 + x0] + (t[z0 + y0 + x1] - t[z0 + y0 + x0]) * fx, b = t[z0 + y1 + x0] + (t[z0 + y1 + x1] - t[z0 + y1 + x0]) * fx,
        c = t[z1 + y0 + x0] + (t[z1 + y0 + x1] - t[z1 + y0 + x0]) * fx, d = t[z1 + y1 + x0] + (t[z1 + y1 + x1] - t[z1 + y1 + x0]) * fx;
  a += (b - a) * fy; c += (d - c) * fy;
  return a + (c - a) * fz;
}
/* dlaždice 2D šumu se spojitým okrajem (gradientní, 6 oktáv od 4 buněk) */
static void gen2(float *d, int okt) {
  memset(d, 0, sizeof(float) * N2 * N2);
  float amp = 1, sum = 0;
  for (int o = 0, c = 4; o < okt; o++, c *= 2) {
    float *g = malloc(sizeof(float) * 2 * c * c);
    for (int i = 0; i < c * c; i++) { float a = rnd() * 2 * PI; g[2 * i] = cosf(a); g[2 * i + 1] = sinf(a); }
#pragma omp parallel for
    for (int y = 0; y < N2; y++)
      for (int x = 0; x < N2; x++) {
        float px = (float)x * c / N2, py = (float)y * c / N2;
        int ix = px, iy = py; float fx = px - ix, fy = py - iy;
        float u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10), r[4];
        for (int k = 0; k < 4; k++) { int a = k & 1, b = k >> 1, i = ((iy + b) % c) * c + (ix + a) % c; r[k] = g[2 * i] * (fx - a) + g[2 * i + 1] * (fy - b); }
        d[y * N2 + x] += amp * mixf(mixf(r[0], r[1], u), mixf(r[2], r[3], u), v) * 1.5f;
      }
    free(g); sum += amp; amp *= 0.52f;
  }
}
static inline float bi(const float *t, float x, float y) {
  x = x * N2 + 256 * N2; y = y * N2 + 256 * N2;
  int ix = (int)x, iy = (int)y; float fx = x - ix, fy = y - iy;
  int x0 = ix & (N2 - 1), x1 = (ix + 1) & (N2 - 1), y0 = (iy & (N2 - 1)) * N2, y1 = ((iy + 1) & (N2 - 1)) * N2;
  float a = t[y0 + x0] + (t[y0 + x1] - t[y0 + x0]) * fx, b = t[y1 + x0] + (t[y1 + x1] - t[y1 + x0]) * fx;
  return a + (b - a) * fy;
}

/* ---------- věže ---------- */
#define MAXV 12
#define KOUL 44
typedef struct { v3 c; float rb, h, ob; int n; v3 k[KOUL]; float r[KOUL], pl[KOUL]; } Vez; /* pl = zploštění (kovadlina) */
static Vez VZ[MAXV];
static void vez(int j, float az, float dal, float rb, float h, float naklon, float kovadlina) {
  Vez *v = &VZ[j];
  v->c = (v3){dal * sinf(az), dal * cosf(az), -dal * dal / (2 * P.R) - P.h0};
  v->rb = rb; v->h = h; v->n = KOUL;
  float aw = rnd() * 2 * PI, sx = cosf(aw), sy = sinf(aw), ob = 0;
  int nk = kovadlina > 0 ? KOUL * 3 / 5 : KOUL;
  for (int i = 0; i < KOUL; i++) {
    float a = rnd() * 2 * PI, rr, off, zz, vit, s;
    v->pl[i] = 1;
    if (i < nk) { /* pata a kmen: balony přes sebe, nahoru se zužují a každé patro je trochu jinak široké */
      s = (i + 0.5f) / nk;
      float w = 1.0f - 0.50f * powf(s, 0.7f) + 0.13f * sinf(s * 11 + aw);
      rr = rb * w * (0.24f + 0.34f * rnd()); off = rb * w * 0.95f * sqrtf(rnd()); zz = s * h * (kovadlina > 0 ? 0.86f : 0.95f) * (1 - 0.35f * (off / (rb * w)) * (off / (rb * w)));
      vit = naklon * h * s * s;
    } else { /* kovadlina: plochý list rozfoukaný po větru, koule přes sebe, ke konci tenčí */
      s = (i - nk + 0.5f) / (KOUL - nk);
      rr = rb * (0.62f - 0.30f * s) * (0.85f + 0.3f * rnd()); off = rb * 0.42f * sqrtf(rnd()); zz = h * (0.93f + 0.03f * s);
      vit = naklon * h * 0.9f + (s * 1.25f - 0.2f) * rb * kovadlina; v->pl[i] = 2.1f;
    }
    v->k[i] = (v3){v->c.x + cosf(a) * off + sx * vit, v->c.y + sinf(a) * off + sy * vit, v->c.z + zz - rr * 0.3f};
    v->r[i] = rr;
    float q = sqrtf(powf(v->k[i].x - v->c.x, 2) + powf(v->k[i].y - v->c.y, 2) + powf(v->k[i].z - v->c.z - h * 0.45f, 2)) + rr;
    if (q > ob) ob = q;
  }
  v->ob = ob;
}
static inline float smin(float a, float b, float k) { float h = fmaxf(k - fabsf(a - b), 0) / k; return fminf(a, b) - h * h * k * 0.25f; }

/* ---------- tvar ---------- */
#define OKT 8
static float LAM[OKT], AMP[OKT], SUMA, MAXD;
#define VEZAM 1.6f
static float sirokyKryt(float x, float y) { /* 0 = hladká vrstva, 1 = bublající kupy */
  float q = bi(G2[2], x / 260e3f + 0.13f, y / 150e3f + 0.4f);
  return sst(-0.35f + P.hladka * 0.7f, 0.25f + P.hladka * 0.7f, q);
}
static float moreH(float x, float y, float lod) {
  float wx = bi(G2[0], x / 210e3f, y / 210e3f) * 26e3f, wy = bi(G2[1], x / 210e3f + 0.5f, y / 210e3f) * 26e3f;
  float X = (x + wx) / P.str, Y = y + wy;
  float h = P.ampL[0] * bi(G2[0], X / 360e3f, Y / 360e3f + 0.3f) + P.ampL[1] * bi(G2[1], X / 120e3f, Y / 120e3f);
  if (lod < 6000) h += P.ampL[2] * bi(G2[3], X / 44e3f, Y / 44e3f);
  h *= 1.6f;
  for (int j = 0; j < P.vezi; j++) { /* k patě věže se moře zvedá */
    float dx = x - VZ[j].c.x, dy = y - VZ[j].c.y, r2 = (dx * dx + dy * dy) / (VZ[j].rb * VZ[j].rb * 3.2f);
    if (r2 < 9) h += VZ[j].h * 0.10f * expf(-r2) + VZ[j].h * 0.07f * expf(-r2 * 5);
  }
  return h;
}
/* vzdálenost od povrchu oblaku (záporná uvnitř); lod = nejmenší kupa, která se počítá, v metrech */
static float sdf(v3 p, float lod, int svetlo, float *vyska, float *veze) {
  float s2 = p.x * p.x + p.y * p.y, alt = p.z + s2 / (2 * P.R);
  float d = 1e9, dv = 1e9, kl = 1 - 0.75f * sst(50e3f, 190e3f, sqrtf(s2));
  d = alt + P.h0 + SUMA * 0.62f * kl - (alt < 12000 ? moreH(p.x, p.y, lod) * kl * sst(12000, 5000, alt) : 0);
  if (vyska) *vyska = d;
  for (int j = 0; j < P.vezi; j++) {
    Vez *v = &VZ[j];
    float dx = p.x - v->c.x, dy = p.y - v->c.y, dz = p.z - v->c.z - v->h * 0.45f, q = sqrtf(dx * dx + dy * dy + dz * dz) - v->ob;
    if (q > MAXD + 1500) { dv = fminf(dv, q); continue; }
    float e = 1e9;
    for (int i = 0; i < v->n; i++) {
      float ax = p.x - v->k[i].x, ay = p.y - v->k[i].y, az = p.z - v->k[i].z;
      az *= v->pl[i];
      e = smin(e, (sqrtf(ax * ax + ay * ay + az * az) - v->r[i]) * (v->pl[i] > 1 ? 0.62f : 1), v->rb * 0.14f);
    }
    dv = fminf(dv, e);
  }
  /* kv = 0 moře, 1 věž; přechod plynulý ve všem, co se mezi nimi liší (jinak u paty věže zůstane talíř) */
  float kv = dv < d + 3200 ? sst(3200, -7000, dv - d) : 0;
  if (veze) *veze = kv;
  if (kv > 0) d = smin(d, dv, 3200);
  float am = mixf(1, VEZAM, kv), zmen = kv * (SUMA + AMP[0]) * VEZAM * 0.42f; /* kupy věž nafukují: o průměr zmenšit */
  if (d > MAXD + 300 + lod * 3) return svetlo ? 1e6f : d - MAXD; /* daleko od oblaku: jen dolní odhad vzdálenosti (pro krok), ne tvar */
  float kryt = mixf(mixf(0.18f, 1, sirokyKryt(p.x, p.y)), 1, kv), D = 0;
  /* prostor kup je pokroucený proudem, aby nestály v řadách */
  float qx = bi(G2[1], p.x / 60e3f, p.y / 60e3f + 0.2f) * 3400, qy = bi(G2[2], p.x / 60e3f + 0.7f, p.y / 60e3f) * 3400;
  float X = (p.x + qx) / P.str, Y = p.y + qy, Z = p.z;
  for (int i = kv > 0 ? 0 : 1; i < OKT; i++) {
    if (LAM[i] < lod * 1.4f) break;
    float f = 1 / (LAM[i] * 8), c = 0.8f, s = 0.6f; /* dlaždice má 8 buněk */
    float u = (i & 1) ? X * c - Y * s : X, v = (i & 1) ? X * s + Y * c : Y;
    float w = tri((i & 1) ? W3b : W3, u * f + 0.31f * i, v * f + 0.17f * i, Z * f + 0.53f * i);
    float vah = sst(lod * 1.4f, lod * 2.4f, LAM[i]);
    D += AMP[i] * w * vah * (i == 0 ? kv : i == 1 ? kryt : kryt * 0.55f + 0.45f);
  }
  return d + zmen - D * am * mixf(kl, 1, kv);
}
static inline float hustota(float sd, float soft) { return clampf(0.5f - sd / soft, 0, 1); }

/* ---------- světlo ---------- */
#define KROKU 9
static float tauSlunce(v3 p, v3 l, float soft0) {
  float t = 0, s = 45, tau = 0;
  for (int i = 0; i < KROKU; i++) {
    float m = t + s * 0.5f;
    v3 q = {p.x + l.x * m, p.y + l.y * m, p.z + l.z * m};
    float d = sdf(q, s * 0.7f, 1, 0, 0);
    tau += hustota(d, fmaxf(soft0, s * 0.8f)) * s;
    t += s; s *= 1.95f;
    if (tau * P.sig > 420) break;
  }
  return tau * P.sig;
}
static inline float hg(float c, float g) { float k = 1 + g * g - 2 * g * c; return (1 - g * g) / (4 * PI * k * sqrtf(k)); }
static float rozptyl(float tau, float cosv) {
  float a = 1, b = 1, g = 1, L = 0;
  for (int n = 0; n < 9; n++) {
    float ph = 0.78f * hg(cosv, 0.82f * g) + 0.22f * hg(cosv, -0.25f * g);
    L += b * ph * expf(-tau * a);
    a *= 0.42f; b *= 0.62f; g *= 0.55f;
  }
  return L * 4 * PI * 0.40f;
}
static float obloha(v3 p, float soft0) { /* kolik oblohy je z místa vidět: svisle a do čtyř stran šikmo */
  static const float DX[5] = {0, 0.77f, -0.77f, 0.05f, -0.05f}, DY[5] = {0, 0.05f, -0.05f, 0.77f, -0.77f}, DZ[5] = {1, 0.64f, 0.64f, 0.64f, 0.64f};
  float A = 0;
  for (int k = 0; k < 5; k++) {
    float t = 0, s = 90, tau = 0;
    for (int i = 0; i < 5; i++) {
      float m = t + s * 0.5f;
      v3 q = {p.x + DX[k] * m, p.y + DY[k] * m, p.z + DZ[k] * m};
      tau += hustota(sdf(q, s * 0.8f, 1, 0, 0), fmaxf(soft0, s)) * s;
      t += s; s *= 2.4f;
    }
    float x = tau * P.sig;
    A += (k ? 0.17f : 0.32f) * (0.5f * expf(-x * 0.12f) + 0.3f * expf(-x * 0.02f) + 0.2f * expf(-x * 0.004f));
  }
  return A;
}
/* barva: 0 = hluboká zbarvená vrstva, 1 = bílé vršky; vzor nesený proudem (pruhy a víry) */
static float barvaVzor(float x, float y) {
  float a = x / 420e3f, b = y / 420e3f;
  for (int i = 0; i < 3; i++) {
    float f = 1.0f * (1 << i), k = 0.10f / (1 << i);
    float u = bi(GH[0], a * f + 0.1f * i, b * f), v = bi(GH[1], a * f, b * f + 0.23f * i);
    a += k * v; b -= k * u;
  }
  return 0.55f * sinf(b * 34 + 4 * bi(GH[1], a * 1.2f, b * 2.2f)) + 0.8f * bi(GH[0], a * 2, b * 6);
}

int main(int argc, char **argv) {
  int pl = atoi(argv[1]), W = atoi(argv[2]), H = atoi(argv[3]);
  P = PL[pl]; rs = 7919u * P.seed + 13;
  float az0 = 0, az1 = 360, el0 = 30, el1 = -90; int lin = 0;
  if (argc > 8) { az0 = atof(argv[5]); az1 = atof(argv[6]); el0 = atof(argv[8]); el1 = atof(argv[7]); lin = 1; }
  W3 = malloc(4 * NV * NV * NV); W3b = malloc(4 * NV * NV * NV); worley(W3, 8); worley(W3b, 8);
  for (int i = 0; i < 4; i++) { G2[i] = malloc(4 * N2 * N2); gen2(G2[i], 7); }
  for (int i = 0; i < 2; i++) { GH[i] = malloc(4 * N2 * N2); gen2(GH[i], 3); }
  /* oktáva 0 (dvojnásobná kupa) jen na věžích */
  float l = P.lamMax * 2.1f; SUMA = 0;
  for (int i = 0; i < OKT; i++) { LAM[i] = l; AMP[i] = l * P.ampD * (i == 0 ? 0.8f : 1); if (i) SUMA += AMP[i]; l *= i == 0 ? 1 / 2.1f : 0.43f; }
  MAXD = (SUMA + AMP[0]) * VEZAM;
  if (pl == 0) {
    vez(0, 0.62f, 88e3f, 8.5e3f, 22e3f, 0.14f, 0); vez(1, 1.12f, 150e3f, 13e3f, 38e3f, 0.10f, 2.6f); vez(2, 2.3f, 118e3f, 10e3f, 24e3f, 0.2f, 0);
    vez(3, 3.35f, 205e3f, 17e3f, 47e3f, 0.08f, 3.0f); vez(4, 4.15f, 92e3f, 7.5e3f, 17e3f, 0.22f, 0); vez(5, 5.0f, 172e3f, 14e3f, 36e3f, 0.12f, 2.4f);
    vez(6, 5.75f, 128e3f, 10e3f, 28e3f, 0.15f, 1.8f);
  } else if (pl == 1) { vez(0, 1.3f, 190e3f, 17e3f, 30e3f, 0.1f, 2.8f); vez(1, 4.4f, 160e3f, 12e3f, 20e3f, 0.14f, 0); }
  int NP = 4 + NS;
  float *out = calloc((size_t)W * H * NP, 4);
  int hotovo = 0;
#pragma omp parallel for schedule(dynamic, 4)
  for (int j = 0; j < H; j++) {
    float el;
    if (lin) el = el0 + (el1 - el0) * (j + 0.5f) / H;
    else { /* 42° kolem obzoru stejnoměrně v 48 % výšky, zbytek dolů */
      float v = (j + 0.5f) / H;
      if (v < 0.48f) el = 30 - 42 * v / 0.48f;
      else { float s = (v - 0.48f) / 0.52f, a = 42 / 0.48f * 0.52f; el = -12 - a * s - (78 - a) * s * s; }
    }
    float ce = cosf(el * PI / 180), se = sinf(el * PI / 180), pix = (az1 - az0) / W * PI / 180; /* úhel bodu */
    for (int i = 0; i < W; i++) {
      float az = (az0 + (az1 - az0) * (i + 0.5f) / W) * PI / 180;
      v3 d = {ce * sinf(az), ce * cosf(az), se};
      float T = 1, t = 60, L[NS] = {0}, A = 0, C = 0, D = 0, S = 0;
      uint32_t hs = (uint32_t)(i * 73856093u ^ j * 19349663u); hs ^= hs >> 13; hs *= 1274126177u; hs ^= hs >> 16;
      float jit = (hs & 1023) / 1023.f;
      int prvni = 1;
      for (int k = 0; k < 1100 && T > 0.012f; k++) {
        if (t > 620e3f) break;
        float foot = t * pix, lod = fmaxf(12, foot * 0.9f), soft = fmaxf(P.soft, foot * 1.3f);
        v3 p = {d.x * t, d.y * t, d.z * t};
        float alt = p.z + (p.x * p.x + p.y * p.y) / (2 * P.R);
        if (se > 0 && alt > 62e3f) break;
        float vy, vz, sd = sdf(p, lod, 0, &vy, &vz);
        if (sd > soft * 0.5f) { t += fmaxf((sd - soft * 0.5f) * 0.5f, fmaxf(9, foot * 0.7f)) * (prvni ? 0.75f + 0.25f * jit : 1); continue; }
        prvni = 0;
        float ds = fmaxf(P.soft * 0.42f, foot * 0.8f), rho = hustota(sd, soft), sg = P.sig * fminf(1, 60 / (foot * 1.2f + 1) + 0.35f), dT = expf(-rho * sg * ds), w = T * (1 - dT);
        if (w > 0.004f) {
          v3 q = p, N;
          { /* normála plochy (gradient vzdálenosti): osvětlená strana není placatá, každý balon má světlo a stín */
            float e = fmaxf(26, foot * 1.1f), l0 = fmaxf(12, foot * 0.8f), a0 = sdf(p, l0, 0, 0, 0);
            v3 px = p, py = p, pz = p; px.x += e; py.y += e; pz.z += e;
            N = (v3){sdf(px, l0, 0, 0, 0) - a0, sdf(py, l0, 0, 0, 0) - a0, sdf(pz, l0, 0, 0, 0) - a0};
            float nl = 1 / (sqrtf(N.x * N.x + N.y * N.y + N.z * N.z) + 1e-6f); N.x *= nl; N.y *= nl; N.z *= nl;
          }
          for (int n = 0; n < NS; n++) {
            float se1 = SUN_EL[n] * PI / 180;
            v3 s = {0, cosf(se1), sinf(se1)}; /* Slunce v azimutu 0 */
            /* Slunce u obzoru: zakřivení – paprsek se od místa zvedá */
            float lam = clampf((N.x * s.x + N.y * s.y + N.z * s.z + 0.30f) / 1.30f, 0, 1);
            L[n] += w * rozptyl(tauSlunce(q, s, soft), d.x * s.x + d.y * s.y + d.z * s.z) * (0.34f + 0.92f * lam);
          }
          A += w * obloha(q, soft) * (0.78f + 0.22f * N.z);
          /* vršky kup bílé, prohlubně zbarvené; vzor velkých proudů; věže celé bílé */
          float c = 0.5f + 0.34f * barvaVzor(p.x, p.y) + 0.5f * clampf((vy - SUMA * 0.52f) / (SUMA * 0.45f), -0.9f, 0.7f);
          c = mixf(clampf(c, 0, 1), 1, sst(SUMA * 1.0f, SUMA * 1.7f, vy) * 0.95f);
          C += w * c;
          D += w * log2f(t / 60); S += w;
        }
        T *= dT; t += ds;
      }
      float *o = out + ((size_t)j * W + i);
      size_t N = (size_t)W * H;
      float al = 1 - T; if (T < 0.013f) al = 1;
      float in = S > 1e-5f ? 1 / S : 0;
      o[0] = al; o[N] = A * in; o[2 * N] = C * in; o[3 * N] = D * in / 13.4f;
      for (int n = 0; n < NS; n++) o[(4 + n) * N] = L[n] * in;
    }
#pragma omp atomic
    hotovo++;
    if (hotovo % (H / 8 + 1) == 0) { fprintf(stderr, "%d/%d ", hotovo, H); fflush(stderr); }
  }
  FILE *f = fopen(argv[4], "wb"); fwrite(out, 4, (size_t)W * H * NP, f); fclose(f);
  fprintf(stderr, "hotovo\n");
  return 0;
}

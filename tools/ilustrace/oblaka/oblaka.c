// Panoráma oblačného moře obří planety (verze 3.2). Paprsky jdou objemem oblaku: hustota = vzdálenost od plochy (moře kup
// a věží) zmenšená o kupole buněčného šumu v osmi velikostech (tvar květáku), světlo Slunce s přiblížením mnohonásobného
// rozptylu (řada mocnin podle Wrenningeho), světlo oblohy podle zastínění. Metoda: A. Schneider, „Nubis“ (Guerrilla Games,
// 2015–2023); kód vlastní. Měřítka podle Juno (PIA21647, PIA24303): bouřkové věže asi 50 km, mezi nimi hlubší barevné vrstvy.
// gcc -O3 -march=native -ffast-math -fopenmp oblaka.c -o oblaka -lm
// ./oblaka <planeta 0–3> <šířka> <výška> <výstup> [az0 az1 el0 el1]   → 4bajtové float roviny: alfa, obloha, barva, dálka, 5× Slunce
// ./oblaka <planeta 0–3> <šířka> <výška> <výstup> v                    → totéž z výšky 8 km, jen dolů (sestup na planetu)
// ./oblaka 3 2048 1024 <výstup> r                                    → dlaždice řas: pásy, vlákna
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
  int vezi;           /* 1 = stojí tu bouřkové věže */
  unsigned seed;
} Pl;
static const Pl PL[4] = {
  {71492e3f, 1500, {420, 260, 150}, 0.30f, 5200, 1.25f, 24, 1 / 50.f, 0.15f, 1, 11},
  {60268e3f, 1500, {420, 260, 140}, 0.17f, 6400, 2.4f, 60, 1 / 80.f, 0.50f, 1, 23},
  {25559e3f, 1500, {300, 200, 100}, 0.10f, 6000, 2.2f, 90, 1 / 110.f, 0.75f, 0, 37},
  {24764e3f, 1500, {380, 240, 120}, 0.13f, 5600, 3.0f, 70, 1 / 100.f, 0.6f, 0, 41},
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
/* Bouřková věž není hřib: je to hora z několika buněk různě starých a různě vysokých, nejvyšší z nich se nahoře rozlévá do
   tenké ploché kovadliny táhnoucí se po větru a její kupole ji o kus prorůstá. */
#define MAXV 14
#define KOUL 64
#define KOVN 5 /* z toho hrdlo pod kovadlinou */
typedef struct { v3 c; float rb, h, ob, kov, sx, sy, vit; int n, nk; v3 k[KOUL]; float r[KOUL], pl[KOUL]; } Vez; /* od nk dál zploštělé hrdlo (pl) */
static Vez VZ[MAXV];
static int NVEZ;
static void vez(float az, float dal, float rb, float h, float naklon, float kovadlina, int bunek) {
  Vez *v = &VZ[NVEZ++];
  v->c = (v3){dal * sinf(az), dal * cosf(az), -dal * dal / (2 * P.R) - P.h0};
  v->rb = rb; v->h = h; v->n = 0;
  float aw = -0.62f + 0.4f * (rnd() - 0.5f), sx = cosf(aw), sy = sinf(aw), ob = 0; /* vítr ve výšce je pro všechny věže skoro stejný */
  int kmen = KOUL - KOVN, hlavni = bunek > 1 ? kmen * 4 / 10 : kmen;
  for (int b = 0; b < bunek; b++) {
    float a = aw + PI + (b - 0.5f * bunek) * 1.15f + (rnd() - 0.5f), od = b ? rb * (0.85f + 0.55f * rnd()) : 0; /* mladší buňky vyrůstají na návětrné straně */
    float R = b ? rb * (0.45f + 0.28f * rnd()) : rb, Hb = b ? h * (0.28f + 0.42f * rnd()) : h * (kovadlina > 0 ? 1.04f : 1);
    float bx = cosf(a) * od, by = sinf(a) * od;
    int n = b == 0 ? hlavni : (kmen - hlavni) / (bunek - 1);
    for (int i = 0; i < n && v->n < kmen; i++) {
      float s = (i + 0.5f) / n, u = rnd() * 2 * PI, w = 1.06f - 0.56f * powf(s, 1.15f) + 0.09f * sinf(s * 9 + a);
      float rr = R * w * (0.30f + 0.30f * rnd()) * (1 - 0.15f * s), off = R * w * 0.80f * sqrtf(rnd());
      float zz = s * (Hb - rr * 0.8f), vit = naklon * h * s * s * (Hb / h);
      int k = v->n++;
      v->k[k] = (v3){v->c.x + bx + cosf(u) * off + sx * vit, v->c.y + by + sinf(u) * off + sy * vit, v->c.z + zz};
      v->r[k] = rr; v->pl[k] = 1;
    }
  }
  v->nk = v->n;
  v->kov = kovadlina; v->sx = sx; v->sy = sy; v->vit = naklon * h * 0.85f;
  for (int i = 0; kovadlina > 0 && i < KOVN; i++) { /* hrdlo: věž se nahoře trychtýřovitě rozšiřuje do kovadliny */
    float rr = rb * (0.66f + 0.10f * i), vit = v->vit + rb * 0.10f * i; int k = v->n++;
    v->k[k] = (v3){v->c.x + sx * vit, v->c.y + sy * vit, v->c.z + h * (0.74f + 0.036f * i)};
    v->r[k] = rr; v->pl[k] = 1.6f + 1.0f * i;
  }
  for (int k = 0; k < v->n; k++) {
    float q = sqrtf(powf(v->k[k].x - v->c.x, 2) + powf(v->k[k].y - v->c.y, 2) + powf(v->k[k].z - v->c.z - h * 0.45f, 2)) + v->r[k];
    if (q > ob) ob = q;
  }
  if (kovadlina > 0) ob = fmaxf(ob, rb * (0.95f + 1.95f * kovadlina));
  v->ob = ob;
}
static inline float smin(float a, float b, float k) { float h = fmaxf(k - fabsf(a - b), 0) / k; return fminf(a, b) - h * h * k * 0.25f; }

/* ---------- tvar ---------- */
#define OKT 8
static float LAM[OKT], AMP[OKT], SUMA, MAXD, VEZAM; /* VEZAM = kolikrát jsou kupy na věži vyšší než v moři */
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
  for (int j = 0; j < NVEZ; j++) { /* k patě věže se moře zvedá */
    float dx = x - VZ[j].c.x, dy = y - VZ[j].c.y, r2 = (dx * dx + dy * dy) / (VZ[j].rb * VZ[j].rb * 3.2f);
    if (r2 < 9) h += VZ[j].h * 0.10f * expf(-r2) + VZ[j].h * 0.07f * expf(-r2 * 5);
  }
  return h;
}
/* Kovadlina (incus): vršek rovný jako stůl, spodek se od věže zvedá do klínu a u věže z něj visí laloky. V půdorysu vějíř, který
   se po větru rozšiřuje; skládá se z pruhů a každý končí jinde, takže okraj nemá hranu. Vrací odhad vzdálenosti, *hus = podíl
   hustoty (led je řidší než kupy a k okraji řídne, až prosvítá nebe). */
static float kovadlina(const Vez *v, v3 p, float *hus) {
  float X = p.x - v->c.x, Y = p.y - v->c.y, al = X * v->sx + Y * v->sy - v->vit, bl = -X * v->sy + Y * v->sx;
  float s = al / (v->rb * (0.70f + 1.55f * v->kov)), sp = clampf(s, 0, 1.3f), n = bl / (v->rb * (1.15f + 0.46f * v->kov * sst(0, 1.1f, sp)));
  float p1 = bi(G2[2], s * 0.10f + 0.3f, n * 0.42f + 0.11f), p2 = bi(G2[3], s * 0.24f + 0.7f, n * 1.6f + 0.4f);
  float a = fminf(al, 0) / (v->rb * 1.05f); /* proti větru se list uzavírá obloukem */
  float qk = (0.98f + 0.42f * p1 + 0.16f * p2 - 0.38f * n * n - s) / 0.45f, qb = (1 - sqrtf(a * a + n * n) + 0.25f * p1 + 0.10f * p2) / 0.45f, q = fminf(qk, qb);
  float q1 = clampf(q, 0, 1), T = q > 0 ? v->h * mixf(0.155f, 0.030f, powf(sp, 0.65f)) * powf(q1, 0.6f) * fmaxf(0.25f, 0.85f + 0.55f * p1 + 0.30f * p2) : v->h * 0.05f * q;
  float zt = v->c.z + v->h * (0.985f - 0.015f * sp) + 400 * p1, hor = p.z - zt, dol = zt - T - p.z;
  if (dol > -5000 && dol < 5000 && q > 0) dol -= v->h * 0.040f * q1 * (1 - 0.75f * fminf(sp, 1)) * (tri(W3b, X / 46e3f, Y / 46e3f, 0.3f) - 0.35f);
  float ap = al - v->rb * 0.7f, jadro = expf(-(ap * ap * 0.42f + bl * bl) / (v->rb * v->rb * 2.6f)); /* nad věží a kus po větru je list ještě hustý mrak */
  *hus = mixf((0.030f + 0.24f * q1 * (1 - 0.75f * fminf(sp, 1))) * clampf(0.75f + 0.9f * p1 + 0.7f * p2, 0.25f, 1.4f), 1, jadro * q1);
  return fmaxf(hor, dol) * 0.6f;
}
static __thread float HUS = 1; /* hustota místa z posledního volání sdf: kovadlina je z ledu a řidší než kupy */
/* vzdálenost od povrchu oblaku (záporná uvnitř); lod = nejmenší kupa, která se počítá, v metrech */
static float sdf(v3 p, float lod, int svetlo, float *vyska, float *veze) {
  float s2 = p.x * p.x + p.y * p.y, alt = p.z + s2 / (2 * P.R);
  float d = 1e9, dv = 1e9, kl = 1 - 0.75f * sst(50e3f, 190e3f, sqrtf(s2));
  d = alt + P.h0 + SUMA * 0.62f * kl - (alt < 12000 ? moreH(p.x, p.y, lod) * kl * sst(12000, 5000, alt) : 0);
  if (vyska) *vyska = d;
  float kd = 0, hu = 1; /* kd: 1 = kovadlina, hladká a vláknitá, bez velkých kup; hu = podíl hustoty */
  HUS = 1;
  for (int j = 0; j < NVEZ; j++) {
    Vez *v = &VZ[j];
    float dx = p.x - v->c.x, dy = p.y - v->c.y, dz = p.z - v->c.z - v->h * 0.45f, q = sqrtf(dx * dx + dy * dy + dz * dz) - v->ob;
    if (q > MAXD + 1500) { dv = fminf(dv, q); continue; }
    float e = 1e9, ek = 1e9, kj = 0, hj = 1;
    for (int i = 0; i < v->nk; i++) {
      float ax = p.x - v->k[i].x, ay = p.y - v->k[i].y, az = p.z - v->k[i].z;
      e = smin(e, sqrtf(ax * ax + ay * ay + az * az) - v->r[i], v->rb * 0.10f);
    }
    for (int i = v->nk; i < v->n; i++) { /* zploštělý elipsoid (I. Quilez: k0 (k0 − 1) / k1) */
      float ir = 1 / v->r[i], pl = v->pl[i], ax = (p.x - v->k[i].x) * ir, ay = (p.y - v->k[i].y) * ir, az = (p.z - v->k[i].z) * ir * pl;
      float k0 = sqrtf(ax * ax + ay * ay + az * az), k1 = sqrtf(ax * ax + ay * ay + az * az * pl * pl) * ir;
      ek = smin(ek, k0 < 0.02f ? -v->r[i] / pl : k0 * (k0 - 1) / k1, v->rb * 0.22f);
    }
    if (ek < 1e8) e = smin(e, ek, v->rb * 0.16f);
    if (v->kov > 0) {
      float q, dk = kovadlina(v, p, &q);
      kj = sst(-600, 1600, e - dk);
      hj = mixf(1, q, kj);
      e = smin(e, dk, 1400);
    }
    if (e < dv) { dv = e; kd = kj; hu = hj; }
  }
  /* kv = 0 moře, 1 věž; přechod plynulý ve všem, co se mezi nimi liší (jinak u paty věže zůstane talíř) */
  float kv = dv < d + 3200 ? sst(3200, -7000, dv - d) : 0;
  if (veze) *veze = 0;
  if (kv > 0) d = smin(d, dv, 3200);
  float am = mixf(1, VEZAM, kv) * (1 - 0.86f * kd * kv), zmen = kv * (SUMA + AMP[0]) * VEZAM * 0.42f * (1 - 0.94f * kd);
  if (d > MAXD + 300 + lod * 3) return svetlo ? 1e6f : d - MAXD; /* daleko od oblaku: jen dolní odhad vzdálenosti (pro krok), ne tvar */
  if (veze) *veze = kd * kv;
  HUS = mixf(1, hu, kv);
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
    D += AMP[i] * w * vah * (i == 0 ? kv * (1 - 0.8f * kd) : i == 1 ? kryt : kryt * 0.55f + 0.45f);
  }
  return d + zmen - D * am * mixf(kl, 1, kv);
}
static inline float hustota(float sd, float soft) { return clampf(0.5f - sd / soft, 0, 1) * HUS; }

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

/* Dlaždice řas (bílé pruhy metanového ledu na Neptunu, PIA00058) – ve všech směrech periodická. Do panoramatu nepatří: řasy
   jsou vysoko nad mořem, táhnou se i nad hlavou a pohybují se jinak než moře, proto je skládá až aplikace.
   Rovina 0 = kde řasy jsou (široké pásy), 1 = vlákna. Souřadnice 0–1, celočíselné násobky drží návaznost okrajů. */
static void rasy(float *o, int W, int H) {
#pragma omp parallel for
  for (int j = 0; j < H; j++)
    for (int i = 0; i < W; i++) {
      float x = (i + 0.5f) / W, y = (j + 0.5f) / H;
      float X = x + 0.035f * bi(GH[1], x, y), Y = y + 0.050f * bi(GH[0], x, y) + 0.004f * bi(GH[1], x * 4, y * 3);
      float pas = bi(GH[1], X, Y * 3 + 0.2f) + 0.5f * bi(GH[0], X * 2, Y * 7 + 0.4f), v = 0;
      for (int k = 0; k < 4; k++) { int f = 1 << k; v += (0.5f + 0.95f * bi(GH[k & 1], X * f + 0.37f * k, Y * 8 * f + 0.3f * k)) / (1 + 0.9f * k); }
      v += 0.10f * bi(G2[2], X * 6, Y * 40);
      o[j * W + i] = clampf(0.5f + 0.5f * pas, 0, 1); o[(size_t)W * H + j * W + i] = clampf(v / 2.0f * 1.05f, 0, 1);
    }
}
int main(int argc, char **argv) {
  int pl = atoi(argv[1]), W = atoi(argv[2]), H = atoi(argv[3]);
  P = PL[pl]; rs = 7919u * P.seed + 13;
  float az0 = 0, az1 = 360, el0 = 30, el1 = -90; int lin = 0, vyska = argc == 6 && argv[5][0] == 'v';
  if (vyska) { P.h0 = 8000; P.vezi = 0; } /* věže přidá aplikace z prvního panoramatu */
  if (argc > 8) { az0 = atof(argv[5]); az1 = atof(argv[6]); el0 = atof(argv[8]); el1 = atof(argv[7]); lin = 1; }
  W3 = malloc(4 * NV * NV * NV); W3b = malloc(4 * NV * NV * NV); worley(W3, 8); worley(W3b, 8);
  for (int i = 0; i < 4; i++) { G2[i] = malloc(4 * N2 * N2); gen2(G2[i], 7); }
  for (int i = 0; i < 2; i++) { GH[i] = malloc(4 * N2 * N2); gen2(GH[i], 3); }
  if (argc == 6 && argv[5][0] == 'r') { /* oblaka 3 2048 1024 rasy.raw r */
    float *o = malloc((size_t)W * H * 8); rasy(o, W, H);
    FILE *f = fopen(argv[4], "wb"); fwrite(o, 4, (size_t)W * H * 2, f); fclose(f); return 0;
  }
  /* oktáva 0 (dvojnásobná kupa) jen na věžích */
  float l = P.lamMax * 2.1f; SUMA = 0;
  for (int i = 0; i < OKT; i++) { LAM[i] = l; AMP[i] = l * P.ampD * (i == 0 ? 0.8f : 1); if (i) SUMA += AMP[i]; l *= i == 0 ? 1 / 2.1f : 0.43f; }
  VEZAM = 1.6f * 0.30f / P.ampD;
  MAXD = (SUMA + AMP[0]) * (P.vezi ? VEZAM : 1);
  /* azimuty od Slunce: po přistání se kamera dívá ke Slunci, hlavní bouře stojí napravo od něj */
  if (pl == 0 && P.vezi) {
    vez(0.62f, 150e3f, 15e3f, 38e3f, 0.10f, 3.3f, 5); vez(1.42f, 98e3f, 8e3f, 17e3f, 0.14f, 0, 4); vez(1.98f, 250e3f, 13e3f, 27e3f, 0.1f, 0, 3);
    vez(2.62f, 190e3f, 15e3f, 27e3f, 0.1f, 0, 5); vez(2.97f, 300e3f, 16e3f, 24e3f, 0.1f, 0, 4); vez(3.85f, 118e3f, 9e3f, 19e3f, 0.18f, 0, 4);
    vez(4.55f, 330e3f, 22e3f, 36e3f, 0.08f, 2.4f, 5); vez(5.22f, 165e3f, 15e3f, 29e3f, 0.12f, 0, 5); vez(5.90f, 240e3f, 12e3f, 22e3f, 0.12f, 0, 4);
  } else if (pl == 1 && P.vezi) { vez(0.62f, 200e3f, 17e3f, 31e3f, 0.1f, 3.0f, 5); vez(4.4f, 260e3f, 15e3f, 20e3f, 0.12f, 0, 4); }
  int NP = 4 + NS;
  float *out = calloc((size_t)W * H * NP, 4);
  int hotovo = 0;
  /* pod −12° je moře blízko a jeho nejmenší kupy mají přes deset bodů: stačí každý druhý bod a řádek, zbytek se dopočítá */
  int J2 = lin || vyska || H < 1000 ? H : H * 25 / 48 / 2 * 2;
#pragma omp parallel for schedule(dynamic, 4)
  for (int j = 0; j < H; j++) {
    int kr = j >= J2 ? 2 : 1;
    if (kr == 2 && (j & 1)) continue;
    float el;
    if (lin) el = el0 + (el1 - el0) * (j + 0.5f) / H;
    else if (vyska) { float s = (j + 0.5f) / H; el = -0.5f - 30 * s - 59.5f * s * s; }
    else { /* 42° kolem obzoru stejnoměrně v 48 % výšky, zbytek dolů */
      float v = (j + 0.5f * kr) / H;
      if (v < 0.48f) el = 30 - 42 * v / 0.48f;
      else { float s = (v - 0.48f) / 0.52f, a = 42 / 0.48f * 0.52f; el = -12 - a * s - (78 - a) * s * s; }
    }
    float ce = cosf(el * PI / 180), se = sinf(el * PI / 180), pix = (az1 - az0) / W * PI / 180; /* úhel bodu (i při dvojnásobném kroku, ať na rozhraní není šev) */
    for (int i = 0; i < W; i += kr) {
      float az = (az0 + (az1 - az0) * (i + 0.5f * kr) / W) * PI / 180;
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
        if (vz > 0) soft = mixf(soft, fmaxf(soft, 1500), vz); /* kovadlina se k okraji rozplývá */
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
  if (J2 < H) {
#pragma omp parallel for
    for (int n = 0; n < NP; n++) { /* dvojnásobné zvětšení spodní části (bilineárně, dokola navazuje) */
      float *o = out + (size_t)n * W * H, *t = malloc(sizeof(float) * (size_t)W * (H - J2));
      for (int j = J2; j < H; j++)
        for (int i = 0; i < W; i++) {
          float y = (j - J2 + 0.5f) / 2 - 0.5f, x = (i + 0.5f) / 2 - 0.5f;
          int y0 = floorf(y), x0 = floorf(x), hh = (H - J2) / 2, ww = W / 2;
          float fy = y - y0, fx = x - x0;
          int ya = y0 < 0 ? 0 : y0, yb = y0 + 1 >= hh ? hh - 1 : y0 + 1, xa = (x0 + ww) % ww, xb = (x0 + 1) % ww;
          float *A = o + (size_t)(J2 + 2 * ya) * W, *B = o + (size_t)(J2 + 2 * yb) * W;
          t[(size_t)(j - J2) * W + i] = mixf(mixf(A[2 * xa], A[2 * xb], fx), mixf(B[2 * xa], B[2 * xb], fx), fy);
        }
      memcpy(o + (size_t)J2 * W, t, sizeof(float) * (size_t)W * (H - J2));
      free(t);
    }
  }
  FILE *f = fopen(argv[4], "wb"); fwrite(out, 4, (size_t)W * H * NP, f); fclose(f);
  fprintf(stderr, "hotovo\n");
  return 0;
}

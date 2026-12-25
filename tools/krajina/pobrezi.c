// Soustava 200 – vzdálenost od břehu (pobrezi.py): každá úsečka pobřeží zapíše do uzlů mřížky v okolí R metrů svou vzdálenost,
// zůstane nejmenší. Mřížka je válcová (sloupce délka, řádky šířka od severu), vzdálenost v metrech podle šířky uzlu.
#include <math.h>
#include <stdlib.h>
#define RZ 6371008.8
static const double DG = 3.14159265358979323846 / 180.0;
/* seg: n × [lon1, lat1, lon2, lat2] ve stupních; d: W × H, na začátku velká čísla; typ: 1 = jezero (zapíše se do t u nejbližšího břehu) */
void vzdal(const double *seg, const unsigned char *typ, long n, int W, int H, double R, float *d, unsigned char *t) {
  const double dl = 360.0 / W, df = 180.0 / H, my = RZ * DG;
  for (long s = 0; s < n; s++) {
    const double x1 = seg[s * 4], y1 = seg[s * 4 + 1], x2 = seg[s * 4 + 2], y2 = seg[s * 4 + 3];
    const double lo = fmin(y1, y2) - R / my, hi = fmax(y1, y2) + R / my;
    int j0 = (int)ceil((90.0 - hi) / df - 0.5), j1 = (int)floor((90.0 - lo) / df - 0.5);
    if (j0 < 0) j0 = 0;
    if (j1 > H - 1) j1 = H - 1;
    for (int j = j0; j <= j1; j++) {
      const double la = 90.0 - (j + 0.5) * df, mx = my * fmax(1e-3, cos(la * DG));
      const double a = fmin(x1, x2) - R / mx, b = fmax(x1, x2) + R / mx;
      const int i0 = (int)ceil((a + 180.0) / dl - 0.5), i1 = (int)floor((b + 180.0) / dl - 0.5);
      const double ux = (x2 - x1) * mx, uy = (y2 - y1) * my, l2 = ux * ux + uy * uy;
      for (int i = i0; i <= i1; i++) {
        const double lon = -180.0 + (i + 0.5) * dl, px = (lon - x1) * mx, py = (la - y1) * my;
        double k = l2 > 0 ? (px * ux + py * uy) / l2 : 0;
        k = k < 0 ? 0 : k > 1 ? 1 : k;
        const double ex = px - k * ux, ey = py - k * uy, e = sqrt(ex * ex + ey * ey);
        const long q = (long)j * W + ((i % W) + W) % W;
        if (e < d[q]) {
          d[q] = (float)e;
          t[q] = typ[s];
        }
      }
    }
  }
}

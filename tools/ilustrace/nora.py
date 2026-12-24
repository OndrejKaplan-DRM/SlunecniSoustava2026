"""„Přežije i tvůj předek.“ pro P15 (3.2): cynodont v noře na konci permu, venku rudé světlo a popel. Čtvercový obraz v Cycles,
hlavní děj je uprostřed, takže stačí pro počítač i pro telefon na výšku.
python3 -I tools/ilustrace/nora.py <výstup.png> [šířka] [vzorků]
python3 tools/ilustrace/uloz.py <výstup.png> p15_nora 1800 84
Cynodonti se v norách schovávali: Thrinaxodon v zasypané noře ze začátku triasu, Fernandez a kol. 2013, PLoS ONE 8, e64978. Tělo je upravený model
Street Rat (Sean Buckley, Poly Haven, CC0): bez ušních boltců (savci je mají až mnohem později), s kratším a silnějším ocasem.
Srst je domněnka, barvu nikdo nezná. Hlína Red Dirt Mud 01 (Rob Tuytel, Poly Haven, CC0), kořínky skript. Jednotka = 1 m."""
import math
import os
import sys

import cv2
import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'postavy'))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import konec_kridy as KK  # noqa: E402  (srst, načítání modelů)

TEX = os.environ.get('NTEX', '/tmp/hl/pm/tex')
DELKA, VYCHOD = 0.36, 1.05  # délka trupu s hlavou v m, vzdálenost východu z nory


def osa(y):
    """střed nory: ke kameře klesá a mírně se stáčí"""
    y = np.asarray(y, float)
    return 0.05 * np.sin(1.7 * y) - 0.02, 0.10 * np.clip(y, -2, 3) + 0.03 * np.sin(2.3 * y)


class Nora(KK.Scena):
    def __init__(self):
        import blender_ruce as B
        import bpy

        self.bpy, self.B = bpy, B
        B.cisto()
        self.r = np.random.default_rng(12)

    def tunel(self):
        """hrubě vyhrabaná chodba: průřez širší než vysoký, stopy po drápech, hrudky"""
        n, s = 620, 520
        y = np.linspace(-0.95, VYCHOD, n)
        f = np.linspace(0, 2 * math.pi, s, endpoint=False)
        d = cv2.imread(TEX + '/disp.jpg', 0).astype(np.float32) / 255
        d = cv2.GaussianBlur(d, (0, 0), 1.6) - d.mean()
        h, w = d.shape
        Y, F_ = np.meshgrid(y, f, indexing='ij')
        ob = 0.21 * F_ / (2 * math.pi) * 2 * math.pi
        u, v = (ob / 0.62) % 1, (Y / 0.62) % 1
        D = cv2.remap(np.tile(d, (2, 2)), (u * w).astype(np.float32), (v * h).astype(np.float32), cv2.INTER_LINEAR)
        r = self.r
        S = np.zeros_like(Y)
        for _ in range(26):
            a, b = r.uniform(3, 22), r.integers(1, 7)
            S += (0.055 / a**0.7) * np.sin(a * Y + b * F_ + r.uniform(0, 6.3))
        # rýhy po drápech ve směru chodby
        R = np.zeros_like(Y)
        for _ in range(70):
            y0, f0, l = r.uniform(-0.9, VYCHOD), r.uniform(0, 2 * math.pi), r.uniform(0.05, 0.16)
            for k in range(4):
                e = (((F_ - f0 - 0.055 * k + math.pi) % (2 * math.pi)) - math.pi) + 0.35 * (Y - y0)
                R -= 0.0045 * np.exp(-((e / 0.014) ** 2) - ((Y - y0) / l) ** 4)
        ust = np.clip((Y - VYCHOD + 0.22) / 0.22, 0, 1)
        a, b = 0.215 + 0.09 * ust, 0.165 + 0.06 * ust
        P = 1 + S * 1.1
        cx, cz = osa(Y)
        X = cx + (a * P + D * 0.05 + R) * np.cos(F_)
        Z = cz + 0.115 + (b * P + D * 0.05 + R) * np.sin(F_)
        Z = np.where(np.sin(F_) < -0.35, np.maximum(Z, cz - 0.022 + 0.035 * D + 0.012 * S), Z)  # ušlapané dno
        V = np.stack([X, Y, Z], -1).reshape(-1, 3)
        i = np.arange(n * s).reshape(n, s)
        i2 = np.roll(i, -1, 1)
        F = np.stack([i[:-1], i[1:], i2[1:], i2[:-1]], -1).reshape(-1, 4)
        me = self.bpy.data.meshes.new('tunel')
        me.vertices.add(len(V)), me.vertices.foreach_set('co', V.astype(np.float32).ravel())
        me.loops.add(F.size), me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel())
        me.polygons.add(len(F)), me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, dtype=np.int32))
        me.update()
        me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
        uv = me.uv_layers.new(name='UV')
        U = np.stack([0.21 * F_ / 0.62, Y / 0.62], -1).reshape(-1, 2)
        L = F.ravel()
        q = U[L].reshape(-1, 4, 2)
        # poslední sloupec obvodu navazuje na první
        sv = q[..., 0].max(1) - q[..., 0].min(1) > 1
        q[sv] = np.where(q[sv] < 0.2, q[sv] + [0.21 * 2 * math.pi / 0.62, 0], q[sv])
        uv.data.foreach_set('uv', q.astype(np.float32).ravel())
        o = self.bpy.data.objects.new('tunel', me)
        self.B.sc.collection.objects.link(o)
        m = self.bpy.data.materials.new('hlina')
        m.use_nodes = True
        n_, l = m.node_tree.nodes, m.node_tree.links
        b_ = self.bsdf(m)
        t, hs = n_.new('ShaderNodeTexImage'), n_.new('ShaderNodeHueSaturation')
        t.image = self.bpy.data.images.load(TEX + '/diff.jpg')
        hs.inputs['Saturation'].default_value, hs.inputs['Value'].default_value = 0.75, 0.42
        l.new(t.outputs[0], hs.inputs['Color'])
        l.new(hs.outputs[0], b_.inputs['Base Color'])
        b_.inputs['Roughness'].default_value, b_.inputs['Specular IOR Level'].default_value = 0.85, 0.2
        me.materials.append(m)
        self.tu = o
        return o

    def koreny(self):
        """tenké kořínky, které visí ze stropu a ze stěn"""
        r = np.random.default_rng(5)
        cu = self.bpy.data.curves.new('koreny', 'CURVE')
        cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = '3D', 1.0, 2, True
        for _ in range(64):
            y, f = r.uniform(-0.75, VYCHOD - 0.05), r.uniform(0.18, 0.82) * math.pi
            cx, cz = osa(y)
            p = np.array([cx + 0.22 * math.cos(f), y, cz + 0.115 + 0.175 * math.sin(f)])
            sm = np.array([-0.5 * math.cos(f), r.normal(0, 0.5), -1.0])
            l, n = r.uniform(0.03, 0.15), 9
            s = cu.splines.new('BEZIER')
            s.bezier_points.add(n - 1)
            pol = r.uniform(0.0006, 0.0022)
            for i, b in enumerate(s.bezier_points):
                b.co = p
                b.handle_left_type = b.handle_right_type = 'AUTO'
                b.radius = pol * (1 - 0.8 * i / n)
                sm = sm / np.linalg.norm(sm) + r.normal(0, 0.42, 3) + (0, 0, -0.12)
                p = p + sm / np.linalg.norm(sm) * l / n
        o = self.bpy.data.objects.new('koreny', cu)
        self.B.sc.collection.objects.link(o)
        m = self.bpy.data.materials.new('koren')
        m.use_nodes = True
        b = self.bsdf(m)
        b.inputs['Base Color'].default_value, b.inputs['Roughness'].default_value = (0.13, 0.075, 0.042, 1), 0.7
        cu.materials.append(m)

    def cynodont(self):
        from mathutils import Matrix

        o = self.polyhaven('street_rat')
        v = np.array([tuple(q.co) for q in o.data.vertices])
        # ušní boltce pryč: stáhnout k lebce
        for sx in (-1, 1):
            u = (v[:, 0] * sx > 0) & (v[:, 1] < -0.0115) & (v[:, 1] > -0.027) & (v[:, 2] > 0.0225)
            st = np.array([sx * 0.0052, -0.0186, 0.0222])
            k = np.clip((v[:, 2] - 0.0225) / 0.004, 0, 1)[:, None]
            v = np.where(u[:, None], st + (v - st) * (1 - 0.86 * k), v)
        # ocas silnější a kratší, tělo nižší a delší, čenich delší
        t = np.clip((v[:, 1] - 0.034) / (v[:, 1].max() - 0.034), 0, 1)
        x0 = v[t > 0.02][:, 0].mean()
        zs = np.interp(t, (0, 0.3, 1), (0.0155, 0.0105, 0.0060))
        k = 1 + 1.9 * np.clip(t / 0.12, 0, 1) * (1 - 0.75 * t)
        v[:, 0] = np.where(t > 0, x0 + (v[:, 0] - x0) * k, v[:, 0])
        v[:, 2] = np.where(t > 0, zs + (v[:, 2] - zs) * k, v[:, 2])
        v[:, 1] -= t * 0.50 * (v[:, 1].max() - 0.034)
        v[:, 1] += np.where(v[:, 1] < -0.030, 0.35 * (v[:, 1] + 0.030), 0)
        v[:, 2] *= np.interp(v[:, 1], (-0.03, 0.0, 0.03), (1.0, 0.90, 0.92))
        o.data.vertices.foreach_set('co', v.astype(np.float32).ravel())
        o.data.update()
        v0 = v.copy()
        y = 0.30
        cx, cz = osa(y)
        uh = 9
        # hledí ven (+Y) a trochu doprava; model míří čenichem k −Y
        M = Matrix.Translation((cx - 0.045, y, cz - 0.016)) @ Matrix.Rotation(math.radians(180 - 62), 4, 'Z') @ Matrix.Scale(DELKA / 0.077, 4)
        srst = self.srst(o, M, uh, 78000)
        for u_ in srst.data.materials[0].node_tree.nodes:  # světlejší než savec z konce křídy, jinak v noře splyne s hlínou
            if u_.type == 'MAP_RANGE':
                u_.inputs['To Min'].default_value, u_.inputs['To Max'].default_value = 0.20, 0.72
        o.data.vertices.foreach_set('co', self.hlava(v, uh).astype(np.float32).ravel())
        o.data.transform(M)
        for m in o.data.materials:
            e = self.bsdf(m)
            for l in list(e.inputs['Roughness'].links) + list(e.inputs['Metallic'].links):
                m.node_tree.links.remove(l)
            e.inputs['Roughness'].default_value, e.inputs['Metallic'].default_value = 0.6, 0
            e.inputs['Specular IOR Level'].default_value = 0.2
        m = self.bpy.data.materials.new('oko')
        m.use_nodes = True
        e = self.bsdf(m)
        e.inputs['Base Color'].default_value, e.inputs['Roughness'].default_value = (0.006, 0.004, 0.004, 1), 0.05
        o.data.materials.append(m)
        w = v0[np.array([q.vertices[0] for q in o.data.polygons])]
        oko = np.min([np.linalg.norm(w - np.array([sx * 0.0043, -0.0296, 0.0178]), axis=1) for sx in (-1, 1)], 0) < 0.0019
        ix = np.zeros(len(oko), np.int32)
        ix[oko] = len(o.data.materials) - 1
        o.data.polygons.foreach_set('material_index', ix)
        self.c = [o, srst]

    def venku(self):
        """rudé nebe za východem: přechod a kouř, před ním ohořelé kmeny"""
        n = 512
        r = np.random.default_rng(9)
        y, x = np.mgrid[0:n, 0:n].astype(np.float32) / n
        s = np.zeros((n, n), np.float32)
        for k in range(5):
            q = 3 * 2**k
            s += cv2.resize(r.random((q, q)).astype(np.float32), (n, n), interpolation=cv2.INTER_CUBIC) * 0.55**k
        s = (s - s.min()) / np.ptp(s)
        z = np.clip(1.25 - 1.15 * (1 - y) + 0.55 * (s - 0.5), 0, 1.2)
        A = np.stack([0.05 + 0.14 * z**3, 0.09 + 0.62 * z**2.2, 0.32 + 1.0 * z**1.2], -1)
        for _ in range(9):
            a, w, l = r.uniform(0.05, 0.95), r.uniform(0.004, 0.012), r.uniform(0.35, 0.85)
            naklon = r.normal(0, 0.05)
            dx = np.abs(x - a - naklon * (1 - y))
            K = np.clip((w * (0.4 + 0.6 * y) - dx) / 0.003, 0, 1) * np.clip((y - (1 - l)) / 0.02, 0, 1)
            A = A * (1 - 0.80 * K[..., None])
        A = cv2.GaussianBlur(A, (0, 0), 1.6)
        f = '/tmp/hl/pm/venku.png'
        cv2.imwrite(f, (np.clip(A, 0, 1) * 255).astype(np.uint8))
        bpy = self.bpy
        me = bpy.data.meshes.new('venku')
        cx, cz = osa(VYCHOD)
        a = 1.5
        me.from_pydata([(cx - a, VYCHOD + 1.4, cz - 0.55 * a), (cx + a, VYCHOD + 1.4, cz - 0.55 * a), (cx + a, VYCHOD + 1.4, cz + 1.45 * a), (cx - a, VYCHOD + 1.4, cz + 1.45 * a)], [], [(0, 1, 2, 3)])
        uv = me.uv_layers.new(name='UV')
        uv.data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1])
        o = bpy.data.objects.new('venku', me)
        self.B.sc.collection.objects.link(o)
        m = bpy.data.materials.new('venku')
        m.use_nodes = True
        nn, l = m.node_tree.nodes, m.node_tree.links
        e, t = nn.new('ShaderNodeEmission'), nn.new('ShaderNodeTexImage')
        t.image = bpy.data.images.load(f)
        l.new(t.outputs[0], e.inputs['Color'])
        e.inputs['Strength'].default_value = 0.62
        l.new(e.outputs[0], next(q for q in nn if q.type == 'OUTPUT_MATERIAL').inputs['Surface'])
        me.materials.append(m)
        o.visible_diffuse = o.visible_glossy = False

    def vykresli(self, out, W, vz):
        s = self.B.svetlo
        cx, cz = osa(VYCHOD)
        s('AREA', (cx + 0.10, VYCHOD + 0.55, cz + 0.50), (-0.03, 0.25, 0.10), 95, (1.0, 0.44, 0.20), 0.42)
        s('AREA', (cx - 0.35, VYCHOD + 0.5, cz + 0.15), (0.0, 0.3, 0.08), 34, (1.0, 0.36, 0.16), 0.4)
        s('AREA', (0.10, -0.55, 0.20), (0.0, 0.3, 0.06), 4.2, (0.46, 0.68, 1.0), 0.22)
        # odraz od stěny nory jen na zvíře: srst je tmavá a bez něj by zbyla jen silueta
        sb = self.bpy.data.collections.new('jen_zvire')
        for o in self.c:
            sb.objects.link(o)
        for p, cil, e, b, v in (((0.20, -0.02, 0.20), (0.0, 0.27, 0.07), 2.6, (0.72, 0.84, 1.0), 0.14), ((-0.10, -0.10, 0.26), (-0.04, 0.24, 0.06), 1.5, (1.0, 0.62, 0.42), 0.12)):
            o = s('AREA', p, cil, e, b, v)
            o.light_linking.receiver_collection = sb
            o.light_linking.blocker_collection = sb  # stěna nory mu nestíní
        kx, kz = osa(-0.62)
        self.B.kamera((kx + 0.015, -0.62, kz + 0.13), (0.0, 0.42, osa(0.42)[1] + 0.075), 41, 2.8, 0.92)
        if os.environ.get('VYREZ'):  # zkouška detailu: u0,v0,u1,v1 (v shora)
            a, b, c, d = map(float, os.environ['VYREZ'].split(','))
            r = self.B.sc.render
            r.use_border = r.use_crop_to_border = True
            r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = a, c, 1 - d, 1 - b
        self.B.rendruj(out, W, W, vz, (0.10, 0.05, 0.04), 0.05, pruhledne=False, expozice=0.35, look='AgX - Medium High Contrast')


if __name__ == '__main__':
    a = sys.argv
    if len(a) < 2:
        sys.exit(__doc__)
    S = Nora()
    S.tunel()
    S.koreny()
    S.venku()
    S.cynodont()
    S.vykresli(a[1], int(a[2]) if len(a) > 2 else 1800, int(a[3]) if len(a) > 3 else 64)

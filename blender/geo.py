"""2D plan geometry and mesh helpers. No booleans: every plan is resolved
with a constrained Delaunay arrangement, so walls come out watertight."""
import math
from mathutils import Vector, Matrix
from mathutils.geometry import delaunay_2d_cdt

SEG = 120 # segments in a full circle


def rect(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


def arc(cx, cy, r, a0, a1, seg=SEG):
    n = max(2, round(abs(a1 - a0) / 360 * seg))
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)),
             cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def circle(cx, cy, r, seg=SEG):
    return arc(cx, cy, r, 0, 360, seg)[:-1]


def inside(p, poly):
    x, y = p
    hit = False
    for i in range(len(poly)):
        x0, y0 = poly[i - 1]
        x1, y1 = poly[i]
        if (y0 > y) != (y1 > y) and x < (x1 - x0) * (y - y0) / (y1 - y0) + x0:
            hit = not hit
    return hit


def arrange(polys):
    """Overlay polygons. Returns verts and counter-clockwise triangles."""
    vs, fs = [], []
    for p in polys:
        fs.append(list(range(len(vs), len(vs) + len(p))))
        vs += [Vector((round(q[0], 4), round(q[1], 4))) for q in p]
    v, _, f, *_ = delaunay_2d_cdt(vs, [], fs, 0, 1e-3)
    tris = []
    for t in f:
        a, b, c = (v[i] for i in t)
        area = (b - a).cross(c - a)
        if abs(area) > 1e-6:
            tris.append(tuple(t) if area > 0 else (t[0], t[2], t[1]))
    return [tuple(q) for q in v], tris


def centroid(v, t):
    return (sum(v[i][0] for i in t) / 3, sum(v[i][1] for i in t) / 3)


def outline(plus, minus=()):
    """Boundary loops of union(plus) - union(minus), interior on the left."""
    v, tris = arrange(list(plus) + list(minus))
    edges = set()
    for t in tris:
        c = centroid(v, t)
        if any(inside(c, p) for p in plus) and not any(inside(c, m) for m in minus):
            edges |= {(t[0], t[1]), (t[1], t[2]), (t[2], t[0])}
    nxt = {a: b for a, b in edges if (b, a) not in edges}
    loops = []
    while nxt:
        s = next(iter(nxt))
        loop, k = [], s
        while k in nxt:
            loop.append(v[k])
            k = nxt.pop(k)
        loops.append(simplify(loop))
    return loops


def simplify(loop):
    """Drop points that sit on a straight run."""
    out, n = [], len(loop)
    for i in range(n):
        a, b, c = (Vector(loop[(i + d) % n]) for d in (-1, 0, 1))
        if abs((b - a).normalized().cross((c - b).normalized())) > 1e-3:
            out.append(loop[i])
    return out


def inset(loop, d):
    """Mitred inset of a counter-clockwise loop."""
    out, n = [], len(loop)
    for i in range(n):
        a, b, c = (Vector(loop[(i + k) % n]) for k in (-1, 0, 1))
        u, w = (b - a).normalized(), (c - b).normalized()
        nu, nw = Vector((-u.y, u.x)), Vector((-w.y, w.x))
        m = (nu + nw).normalized()
        out.append(tuple(b + m * (d / m.dot(nu))))
    return out


class Mesh:
    """Collects closed shells. Shells never share vertices, so each keeps its own outline."""

    def __init__(self):
        self.v, self.f = [], []

    def add(self, v, f, m=None):
        o = len(self.v)
        self.v += [tuple(m @ Vector((*p, 0) if len(p) == 2 else p)) if m else tuple(p) for p in v]
        self.f += [tuple(i + o for i in q) for q in f]
        return self

    def prism(self, poly, z0, h, m=None):
        n = len(poly)
        v = [(x, y, z0) for x, y in poly] + [(x, y, z0 + h) for x, y in poly]
        f = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))]
        f += [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
        return self.add(v, f, m)

    def box(self, cx, cy, z0, w, d, h, rot=0, m=None):
        r = Matrix.Translation((cx, cy, 0)) @ Matrix.Rotation(math.radians(rot), 4, 'Z')
        return self.prism(rect(-w / 2, -d / 2, w / 2, d / 2), z0, h, m @ r if m else r)

    def cyl(self, cx, cy, z0, r, h, seg=28, r2=None, m=None):
        r2 = r if r2 is None else r2
        n = seg
        v = [(x, y, z0) for x, y in circle(cx, cy, r, n)] + [(x, y, z0 + h) for x, y in circle(cx, cy, r2, n)]
        f = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))]
        f += [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)]
        return self.add(v, f, m)

    def ribbon(self, path, w, z0, h):
        """Flat cable following a polyline."""
        L, R, n = [], [], len(path)
        for i in range(n):
            u = (Vector(path[min(n - 1, i + 1)]) - Vector(path[max(0, i - 1)])).normalized()
            p, k = Vector(path[i]), Vector((-u.y, u.x)) * w / 2
            L.append(tuple(p + k))
            R.append(tuple(p - k))
        v = [(x, y, z0) for x, y in R + L] + [(x, y, z0 + h) for x, y in R + L]
        t, f = 2 * n, []
        for i in range(n - 1):
            f += [(i + t, i + 1 + t, i + 1 + n + t, i + n + t), (i, i + n, i + 1 + n, i + 1),
                  (i, i + 1, i + 1 + t, i + t), (i + 1 + n, i + n, i + n + t, i + 1 + n + t)]
        f += [(n, 0, t, n + t), (n - 1, 2 * n - 1, 2 * n - 1 + t, n - 1 + t)]
        return self.add(v, f)

    def walls(self, solid, doors, H, hd):
        """solid(p) says whether a plan point is wall; doors are plan quads cut up to hd."""
        v2, tris = arrange(solid.loops + doors)
        kind, owner, idx, v, f = {}, {}, {}, [], []
        for t in tris:
            c = centroid(v2, t)
            if solid(c):
                kind[t] = 'D' if any(inside(c, d) for d in doors) else 'W'
        for t in kind:
            for e in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
                owner[e] = kind[t]

        def vid(i, z):
            if (i, z) not in idx:
                idx[i, z] = len(v)
                v.append((*v2[i], z))
            return idx[i, z]

        for t, k in kind.items():
            f.append(tuple(vid(i, H) for i in t))
            if k == 'D':
                f.append(tuple(vid(i, hd) for i in reversed(t)))
        full = [(0, hd), (hd, H)] if doors else [(0, H)]
        for (a, b), k in owner.items():
            o = owner.get((b, a))
            if o is None:
                spans = full if k == 'W' else [(hd, H)]
            elif k == 'W' and o == 'D':
                spans = [(0, hd)]
            else:
                continue
            for z0, z1 in spans:
                f.append((vid(a, z0), vid(b, z0), vid(b, z1), vid(a, z1)))
        return self.add(v, f)

    def flat(self, keep, loops, z=0):
        v2, tris = arrange(loops)
        t = [q for q in tris if keep(centroid(v2, q))]
        used = sorted({i for q in t for i in q})
        m = {i: k for k, i in enumerate(used)}
        return self.add([(*v2[i], z) for i in used], [tuple(m[i] for i in q) for q in t])

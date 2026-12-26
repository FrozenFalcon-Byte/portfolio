# Furniture. Runs inside build.py. Coordinates are letter-local.
# *_prop_* is static; *_move_* has its origin on the pivot.
X = {r['id']: r['x'] for r in ROOMS}
def prop(room, name, m): emit(f'room_{room}_prop_{name}', m, off=X[room])
def move(room, name, m, pivot): emit(f'room_{room}_move_{name}', m, pivot, off=X[room])
def place(x, y, z=0, rot=0, axis='Z'):
    return Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, axis)
def bez(a, b, c, d, n=14):
    return [tuple((1-t)**3*a[j] + 3*(1-t)**2*t*b[j] + 3*(1-t)*t*t*c[j] + t**3*d[j] for j in (0, 1))
            for t in (i / n for i in range(n + 1))]

# 1 ---- agent systems: four robots around the table, their graph on top of it
TOP = 1.15
bots, graph = Mesh(), Mesh()
for i, a in enumerate((35, 145, 215, 325)):
    ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
    m = place(5 + ca * 3.15, 5 + sa * 3.15, 0, a + 90)       # local +y looks at the table
    bots.cyl(0, 0, 0, .52, .22, 24, m=m)
    bots.box(0, 0, .22, .92, .66, .86, m=m)
    bots.box(0, 0, 1.16, .66, .56, .5, m=m)
    bots.cyl(0, 0, 1.66, .045, .3, 8, m=m).cyl(0, 0, 1.96, .11, .1, 12, m=m)
    bots.box(0, .29, 1.3, .5, .03, .22, m=m)                 # visor and eyes
    bots.box(-.11, .31, 1.36, .08, .02, .1, m=m).box(.11, .31, 1.36, .08, .02, .1, m=m)
    graph.cyl(5 + ca * 1.25, 5 + sa * 1.25, TOP, .24, .12, 20)
    graph.box(5 + ca * .67, 5 + sa * .67, TOP, .62, .07, .05, rot=a)
    arm = Mesh().box(.62, .42, .84, .2, 1.0, .16, m=m).box(.62, 1.0, .78, .3, .16, .28, m=m)
    move(1, f'arm_{i+1}', arm, m @ Vector((.62, 0, .92)))
graph.cyl(5, 5, TOP, .36, .2, 24)
prop(1, 'robots', bots)
prop(1, 'graph', graph)
move(1, 'message', Mesh().box(5, 5, TOP + .2, .34, .34, .3), (5, 5, TOP + .2))

# 2 ---- retrieval: shelves, a ladder, one book pulled out
sh, slot = Mesh(), None
def shelf(x, y0, y1, face, gap=None):
    """Bookcase against a side wall; face is +1 when it looks right. Returns the empty slot."""
    out = None
    sh.box(x - face * .3, (y0 + y1) / 2, 0, .12, y1 - y0, 2.3)
    for y in (y0 + .06, y1 - .06):
        sh.box(x + face * .05, y, 0, .58, .12, 2.3)
    sh.box(x + face * .05, (y0 + y1) / 2, 0, .58, y1 - y0 - .24, 1.25)
    y, k = y0 + .16, 0
    while y < y1 - .36:
        w = (.2, .28, .17, .24)[k % 4]
        if k == gap:
            out = (x + face * .02, y + w / 2, w)
        else:
            sh.box(x + face * .02, y + w / 2, 1.25, .46, w - .02, (.72, .9, .62, .82, .7)[k % 5])
        y += w
        k += 1
    return out
bx, by, bw = shelf(.78, 5.7, 9.3, 1, gap=5)
shelf(S - .78, 5.7, 9.3, -1)
shelf(.78, -.2, 3.3, 1)
prop(2, 'shelves', sh)
move(2, 'book', Mesh().box(bx, by, 1.25, .46, bw - .02, .86), (bx, by, 1.25))
lm = place(2.3, 7.5, 0, 20, 'Y')                             # leans on the right-hand case
lad = Mesh()
for s in (-.36, .36):
    lad.box(0, s, 0, .1, .1, 2.7, m=lm)
for z in (.45, .9, 1.35, 1.8, 2.25):
    lad.box(0, 0, z, .08, .62, .08, m=lm)
move(2, 'ladder', lad, (2.3, 7.5, 0))
rd = Mesh().box(-.7, -3.6, .7, 1.5, 1.0, .12).box(-1.3, -3.6, 0, .12, .8, .7).box(-.1, -3.6, 0, .12, .8, .7)
rd.box(-.94, -3.6, .82, .46, .62, .07).box(-.46, -3.6, .82, .46, .62, .07)
rd.cyl(1.0, -3.6, 0, .34, .55, 20)
prop(2, 'reading', rd)
dx, dy, _ = DOT
emit('room_2_dot_prop_stack', Mesh().cyl(dx, dy, 0, .85, .7, 32).box(dx, dy, .7, .8, .56, .16, 14)
     .box(dx, dy, .86, .72, .5, .14, -9).box(dx, dy, 1.0, .6, .44, .16, 24), off=X[2])

# 3 ---- MCP: servers with sockets, plugs on cables; the dot holds the approver
srv, cab = Mesh(), Mesh()
for i, y in enumerate((8.6, 7.0, 1.9)):
    srv.box(3.25, y, 0, 1.0, 1.1, 1.15)
    srv.box(2.72, y - .24, .62, .06, .16, .16).box(2.72, y + .24, .62, .06, .16, .16)
    srv.cyl(3.25, y, 1.15, .2, .08, 18)
    px = 1.85
    plug = Mesh().box(px, y, .48, .55, .72, .44).box(px - .37, y, .58, .2, .3, .24)
    plug.box(px + .4, y - .24, .64, .26, .1, .12).box(px + .4, y + .24, .64, .26, .1, .12)
    move(3, f'plug_{i+1}', plug, (px, y, .6))
cab.ribbon(bez((1.95, 8.6), (.4, 8.6), (.8, 7.9), (.8, 6.9)) + bez((.8, 6.9), (.8, 5.5), (.95, 4), (.95, 2.9))[1:], .13, 0, .1)
cab.ribbon(bez((1.95, 7.0), (1.05, 7.0), (1.1, 6.6), (1.1, 6.1)) + bez((1.1, 6.1), (1.1, 5), (1.3, 4), (1.3, 2.9))[1:], .13, 0, .1)
cab.ribbon(bez((1.95, 1.9), (1.0, 1.9), (1.65, 2.2), (1.65, 2.9)), .13, 0, .1)
cab.box(1.3, 3.15, 0, 1.15, .5, .5)
prop(3, 'servers', srv)
prop(3, 'cables', cab)
body = [(dx - .28 + x, dy + .75 + y) for x, y in arc(0, 0, .27, 90, 270, 24)] + \
       [(dx + .28 + x, dy + .75 + y) for x, y in arc(0, 0, .27, -90, 90, 24)]
emit('room_3_dot_prop_person', Mesh().prism(body, 0, 1.1).cyl(dx, dy + .75, 1.18, .25, .42, 22)
     .box(dx - .42, dy + .33, .86, .16, .62, .15), off=X[3])
sx, sy = dx + .32, dy - .35
emit('room_3_dot_prop_desk', Mesh().box(dx, sy, 0, 2.1, .85, .72).box(sx, sy, .72, .62, .56, .04), off=X[3])
emit('room_3_dot_move_stamp', Mesh().box(sx, sy, .78, .44, .34, .16).cyl(sx, sy, .94, .08, .34, 12)
     .cyl(sx, sy, 1.28, .16, .14, 16), (sx, sy, .78), off=X[3])

# 4 ---- full-stack: a screen on every desk
ds = Mesh()
def desk(k, x, y):
    m = place(x, y)
    ds.box(0, 0, .76, 1.9, .95, .12, m=m).box(-.86, 0, 0, .12, .8, .76, m=m).box(.86, 0, 0, .12, .8, .76, m=m)
    ds.box(0, -.24, .88, .8, .24, .05, m=m).box(0, .18, .88, .4, .26, .05, m=m)
    ds.cyl(0, -.95, 0, .33, .5, 20, m=m)
    s = Mesh().box(0, .18, .93, .12, .08, .19, m=m).box(0, .18, 1.12, 1.3, .1, .82, m=m)
    for u, z, w, h in ((0, 1.8, 1.14, .06), (-.4, 1.24, .3, .46), (.2, 1.5, .66, .2), (.2, 1.24, .66, .14)):
        s.box(u, .115, z, w, .03, h, m=m)
    move(4, f'screen_{k}', s, m @ Vector((0, .18, .93)))
desk(1, 1.95, 8.7)
desk(2, 1.9, 2.2)
desk(3, 6.4, 8.55)
desk(4, 9.1, 2.7)
prop(4, 'desks', ds)

# 5 ---- cloud: racks in the stem, containers in the limbs
rk = Mesh()
for x in (1.05, 2.1, 3.15):
    rk.box(x, 13.1, 0, .98, 1.0, 2.5)
    for z in (.3, .75, 1.2, 1.65, 2.1):
        if not (x == 2.1 and z == 1.2):
            rk.box(x, 12.58, z, .8, .04, .26)
rk.box(.95, 9.3, 0, .98, 2.2, 1.9)
for y in (8.65, 9.3, 9.95):
    rk.box(1.46, y, .3, .04, .5, 1.3)
prop(5, 'racks', rk)
move(5, 'drawer', Mesh().box(2.1, 12.36, 1.2, .8, .46, .26), (2.1, 12.58, 1.2))
for i, (x, z) in enumerate(((1.05, 2.1), (3.15, 2.1), (2.1, 1.65), (1.05, .75), (3.15, .75))):
    move(5, f'light_{i+1}', Mesh().box(x + .26, 12.54, z + .07, .14, .06, .12), (x + .26, 12.54, z + .13))
def container(m, x, y, z, rot, L=2.5, lid=True):
    t = place(x, y, z, rot)
    m.box(0, 0, 0, L, 1.1, 1.05, m=t)
    for i in range(6):
        for s in (-.57, .57):
            m.box(-L / 2 + (i + .5) * L / 6, s, .14, .16, .04, .78, m=t)
        if lid:
            m.box(-L / 2 + (i + .5) * L / 6, 0, 1.05, .1, .86, .03, m=t)
    for s in (-.26, .26):
        m.box(-L / 2 - .02, s, .1, .04, .44, .85, m=t)
    return m
AR = 51.3
cn = container(Mesh(), 7.05, 7.2, 0, AR, lid=False)
container(cn, 8.0, 2.35, 0, -AR, 2.3)
container(cn, 1.95, 1.8, 0, 90, 2.0)
prop(5, 'containers', cn)
move(5, 'container', container(Mesh(), 7.05, 7.2, 1.06, AR), (7.05, 7.2, 1.06))

# 6 ---- research: a bar chart that is also a staircase, a paper on an easel
for i, h in enumerate((.4, .85, 1.35, 1.9, 2.5, 3.1)):
    y = 2.1 + i * 1.32
    move(6, f'bar_{i+1}', Mesh().box(8.55, y, 0, 1.5, 1.28, h), (8.55, y, 0))
lm = place(1.95, 6.1, 0, -14, 'X')
prop(6, 'easel', Mesh().box(-.5, 0, 0, .1, .1, 2.6, m=lm).box(.5, 0, 0, .1, .1, 2.6, m=lm).box(0, -.12, .72, 1.3, .14, .1, m=lm))
pa = Mesh().box(0, -.1, .84, 1.35, .06, 1.75, m=lm)
for u, z, w, h in ((0, 2.28, .8, .12), (0, 2.06, 1, .035), (0, 1.94, 1, .035), (0, 1.82, 1, .035), (-.27, 1.02, .46, .62),
                   (.28, 1.56, .46, .035), (.28, 1.4, .46, .035), (.28, 1.24, .46, .035), (.28, 1.08, .46, .035)):
    pa.box(u, -.145, z, w, .03, h, m=lm)
move(6, 'paper', pa, lm @ Vector((0, -.05, .8)))
pl = Mesh()
for x, y, h in ((4.2, -4.4, .5), (5.2, -3.4, .9), (6.3, -4.1, .7), (7.5, -3.2, 1.2)):
    pl.cyl(x, y, 0, .3, h, 20)
pl.cyl(4.6, 1.9, 0, .4, .55, 22)
prop(6, 'points', pl)

# 7 ---- say hello: laptop on the round desk, letterbox in the stem
prop(7, 'laptop', Mesh().box(5, 4.65, TOP, 1.7, 1.1, .1).box(5, 4.85, TOP + .1, 1.4, .45, .03)
     .box(5, 4.3, TOP + .1, .5, .28, .03).cyl(6.3, 5.5, TOP, .22, .36, 18))
lm = place(5, 5.22, TOP + .1, -18, 'X')
lid = Mesh().box(0, 0, 0, 1.7, .08, 1.15, m=lm).box(0, -.05, .12, 1.48, .02, .9, m=lm)
lid.box(-.22, -.07, .62, .1, .02, .18, m=lm).box(.22, -.07, .62, .1, .02, .18, m=lm).box(0, -.07, .34, .5, .02, .08, m=lm)
move(7, 'lid', lid, (5, 5.22, TOP + .1))
prop(7, 'chair', Mesh().cyl(5, 2.05, 0, .42, .6, 24).box(5, 1.6, .6, .8, .1, .75))
lx, ly = 9.2, 7.0
prof = [(-.45, 0), (.45, 0), (.45, .55)] + arc(0, .55, .45, 0, 180, 24)[1:]
lb = Mesh().box(lx, ly, 0, .22, .22, 1.2).prism(prof, 0, 1.5, m=place(lx, ly + .75, 1.2, 90, 'X'))
lb.box(lx, ly - .765, 1.62, .56, .03, .12)
prop(7, 'letterbox', lb)
move(7, 'flag', Mesh().box(lx + .5, ly + .1, 1.55, .07, .12, .85).box(lx + .5, ly - .24, 2.1, .07, .56, .3), (lx + .5, ly + .1, 1.6))
move(7, 'letter', Mesh().box(lx, ly - 1.5, 1.64, .5, .4, .07), (lx, ly - 1.5, 1.64))
prop(7, 'pot', Mesh().cyl(1.75, 7.0, 0, .3, .5, 22, r2=.4))

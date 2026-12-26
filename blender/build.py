"""Builds public/models/ajinkya.glb and ajinkya.json.
Run from anywhere:  blender -b -P blender/build.py [-- --blend]
Units: x-height is 10. Plan is XY, Z is up (three.js gets x, z, -y)."""
import bpy, json, math, os, subprocess, sys
from mathutils import Matrix, Vector
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True
from geo import *

OUT = os.path.join(HERE, '..', 'public', 'models')
H, T, HD, DW = 3.8, 0.42, 2.1, 1.5      # wall height, thickness, door height, door width
S, DESC = 4.4, -5.8                     # stem width, descender

bpy.ops.wm.read_factory_settings(use_empty=True)
objects = []


def emit(name, mesh, pivot=(0, 0, 0), off=0):
    p = Vector(pivot)
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(Vector(v) - p) for v in mesh.v], [], mesh.f)
    me.validate()
    me.update()
    ob = bpy.data.objects.new(name, me)
    ob.location = p + Vector((off, 0, 0))
    bpy.context.collection.objects.link(ob)
    objects.append(ob)


# ---------------------------------------------------------------- letters
def L_a():
    return [circle(5, 5, 5), rect(7.5, 0, 11, 10)], []

def L_j():
    y = DESC + S
    return [rect(0, y, S, 10), [(0, y)] + arc(0, y, S, -90, 0), rect(-3.2, DESC, 0, y)], []

def L_i():
    return [rect(0, 0, S, 10)], []

def L_n():
    out = [(0, 0), (11, 0)] + arc(5.5, 4.5, 5.5, 0, 90) + [(0, 10)]
    hole = [(3.8, -1), (7.2, -1)] + arc(5.5, 4.5, 1.7, 0, 180)
    return [out], [hole]

def L_k():
    arm = [(1, 3), (6, 3), (11.6, 10), (6.6, 10)]
    leg = [(6.9, 0), (11.9, 0), (7.1, 6), (2.1, 6)]
    return [rect(0, 0, 4.2, 14.5), arm, leg], []

def L_y():
    y, x = DESC + S, 11 - S
    cup = [(0, 10)] + arc(5.5, 5.5, 5.5, 180, 270) + [(11, 0), (11, 10)]
    hole = [(3.8, 11)] + arc(5.5, 5.5, 1.7, 180, 360) + [(7.2, 11)]
    foot = [(x, y)] + arc(x, y, S, -90, 0) + [(11, 1), (7.2, 1), (7.2, y)]
    return [cup, foot, rect(2.4, DESC, x, y)], [hole]

DOT = (2.2, 13.8, 2.45)
# x offset, then doors as (x, y, angle of the way through)
ROOMS = [
    dict(id=1, ch='a', label='Agent systems', fn=L_a, x=0, color='lime', counter=(5, 5, 1.85),
         doors=[(5, 0, 90), (11, 4.5, 0)]),
    dict(id=2, ch='j', label='Retrieval & RAG', fn=L_j, x=12.3, color='sky', dot=DOT,
         doors=[(0, 4.5, 0), (S, 4.5, 0), (-3.2, -3.6, 0), (2.2, 10, 90)]),
    dict(id=3, ch='i', label='MCP servers', fn=L_i, x=18.0, color='coral', dot=DOT,
         doors=[(0, 4.5, 0), (S, 4.5, 0), (2.2, 10, 90), (2.2, 0, 90)]),
    dict(id=4, ch='n', label='Full-stack apps', fn=L_n, x=23.7, color='paleLime',
         doors=[(0, 4.5, 0), (11, 4.5, 0), (3.8, 2, 0), (9.1, 0, 90)]),
    dict(id=5, ch='k', label='Cloud & DevOps', fn=L_k, x=36.0, color='amber',
         doors=[(0, 4.5, 0), (10, 8, -38.7), (9.4, 0, 90)]),
    dict(id=6, ch='y', label='ML research', fn=L_y, x=49.2, color='sage',
         doors=[(0, 8, 0), (11, 5, 0), (2.4, -3.6, 0)]),
    dict(id=7, ch='a', label='Say hello', fn=L_a, x=61.5, color='coral', counter=(5, 5, 1.85),
         doors=[(0, 5, 0), (11, 3, 0), (4, 0, 90)]),
]
# room names live in the site's copy; the ones above are only a fallback
try:
    site = 'file://' + os.path.abspath(os.path.join(HERE, '..', 'src', 'content', 'site.js'))
    names = json.loads(subprocess.check_output(
        ['node', '--input-type=module', '-e', f'import{{ROOMS}}from{json.dumps(site)};console.log(JSON.stringify(ROOMS))'],
        stderr=subprocess.DEVNULL))
    for r, n in zip(ROOMS, names):
        r['label'] = n['title']
except Exception as e:
    print('WARN labels: using fallback', e)


def door_poly(x, y, ang, w=DW, d=1.9):
    c, s = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    return [(x + c * u - s * v, y + s * u + c * v)
            for u, v in ((-d / 2, -w / 2), (d / 2, -w / 2), (d / 2, w / 2), (-d / 2, w / 2))]


def shell(name, outer, doors, off, table=None, h=H, hd=HD):
    inner = inset(outer, T)
    def solid(p):
        return inside(p, outer) and not inside(p, inner)
    solid.loops = [outer, inner]
    emit(f'{name}_walls', Mesh().walls(solid, doors, h, hd), off=off)
    # the floor reaches the outer face inside doorways
    def keep(p):
        return (inside(p, inner) and not (table and inside(p, table))) or \
               (inside(p, outer) and any(inside(p, d) for d in doors))
    emit(f'{name}_floor', Mesh().flat(keep, [outer, inner] + doors + ([table] if table else [])), off=off)


world = []
for r in ROOMS:
    loops = outline(*r['fn']())
    assert len(loops) == 1, (r['ch'], len(loops))
    r['outer'] = loops[0]
    world.append([(x + r['x'], y) for x, y in loops[0]])
    if r.get('dot'):
        world.append(circle(r['dot'][0] + r['x'], *r['dot'][1:], 56))

for r in ROOMS:
    n, c = f"room_{r['id']}", r.get('counter')
    shell(n, r['outer'], [door_poly(*d) for d in r['doors']], r['x'], circle(*c, 56) if c else None)
    if c:   # the counter of the a is a round table
        emit(f'{n}_prop_counter', Mesh().cyl(*c[:2], 0, c[2], 1.15, 56), off=r['x'])
    if r.get('dot'):
        dx, dy, dr = r['dot']
        shell(f'{n}_dot', circle(dx, dy, dr, 56), [door_poly(dx, dy - dr, 90)], r['x'], h=2.3, hd=1.5)   # lower, so you can see who is in


# low walkways tie the letters into one building
def link(name, x0, y0, x1, y1, horizontal=True, h=0.8, t=0.24):
    strips = ([rect(x0, y0, x1, y0 + t), rect(x0, y1 - t, x1, y1)] if horizontal
              else [rect(x0, y0, x0 + t, y1), rect(x1 - t, y0, x1, y1)])
    near = [s for s in world if min(q[0] for q in s) < x1 and max(q[0] for q in s) > x0]
    def solid(p):
        return any(inside(p, s) for s in strips) and not any(inside(p, s) for s in near)
    solid.loops = strips + near
    emit(name, Mesh().walls(solid, [], h, h))

link('room_1_link_east', 10.8, 3.4, 12.5, 5.6)
link('room_2_link_east', 16.5, 3.4, 18.2, 5.6)
link('room_3_link_east', 22.2, 3.4, 23.9, 5.6)
link('room_4_link_east', 34.5, 3.4, 36.2, 5.6)
link('room_5_link_east', 44.0, 6.9, 49.4, 9.1)
link('room_6_link_east', 60.0, 3.9, 62.2, 6.1)
link('room_2_link_dot', 13.4, 9.8, 15.6, 11.8, False)
link('room_3_link_dot', 19.1, 9.8, 21.3, 11.8, False)

exec(compile(open(os.path.join(HERE, 'props.py')).read(), 'props.py', 'exec'))

# ---------------------------------------------------------------- export
os.makedirs(OUT, exist_ok=True)
glb = os.path.join(OUT, 'ajinkya.glb')
bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', export_normals=False,
                          export_texcoords=False, export_materials='NONE', export_animations=False,
                          export_yup=True, export_apply=True)

# suggested camera per room: azimuth and elevation in degrees
VIEW = {1: (-26, 54), 2: (-32, 56), 3: (32, 58), 4: (18, 54), 5: (-24, 56), 6: (26, 54), 7: (-22, 54)}
rooms = []
for r in ROOMS:
    pts = list(r['outer']) + (circle(*r['dot']) if r.get('dot') else [])
    xs, ys = [p[0] + r['x'] for p in pts], [p[1] for p in pts]
    az, el = VIEW[r['id']]
    rooms.append(dict(
        index=r['id'], letter=r['ch'], label=r['label'], color=r['color'],
        center=[round((min(xs) + max(xs)) / 2, 3), 0, round(-(min(ys) + max(ys)) / 2, 3)],
        bounds=dict(min=[round(min(xs), 3), 0, round(-max(ys), 3)], max=[round(max(xs), 3), H, round(-min(ys), 3)]),
        outline=[[round(p[0] + r['x'], 2), round(-p[1], 2)] for p in r['outer']],
        dot=[round(r['dot'][0] + r['x'], 3), round(-r['dot'][1], 3), r['dot'][2]] if r.get('dot') else None,
        camera=dict(azimuth=az, elevation=el)))
lo = [min(r['bounds']['min'][i] for r in rooms) for i in range(3)]
hi = [max(r['bounds']['max'][i] for r in rooms) for i in range(3)]
json.dump(dict(word='ajinkya', wallHeight=H, xHeight=10, bounds=dict(min=lo, max=hi), rooms=rooms),
          open(os.path.join(OUT, 'ajinkya.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
tri = sum(len(p.vertices) - 2 for o in objects for p in o.data.polygons)
print(f'OK nodes={len(objects)} tris={tri} glb={os.path.getsize(glb)/1024:.0f}KB')
if '--blend' in sys.argv:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'ajinkya.blend'), compress=True)

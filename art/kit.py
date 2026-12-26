"""Modelling, material and lighting kit shared by every Eewa sticker.

Shapes are baked in world space, so painted patterns and bevel widths stay the
same size however deeply a part is nested inside at().
"""
import math
import os
from contextlib import contextmanager

import bmesh
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Euler, Matrix, Vector

_stack = [Matrix.Identity(4)]
_mats = {}


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()
    del _stack[1:]


def _matrix(loc, rot, scale):
    if isinstance(scale, (int, float)):
        scale = (scale,) * 3
    turn = Euler([math.radians(a) for a in rot]).to_matrix().to_4x4()
    return Matrix.Translation(loc) @ turn @ Matrix.Diagonal((*scale, 1))


@contextmanager
def at(loc=(0, 0, 0), rot=(0, 0, 0), scale=1):
    _stack.append(_stack[-1] @ _matrix(loc, rot, scale))
    try:
        yield
    finally:
        _stack.pop()


def world(p):
    return _stack[-1] @ Vector(p)


# ---------------------------------------------------------------- materials


def lin(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)


def _principled(name, rough, coat, metal, sheen, sss, emit, color):
    m = bpy.data.materials.new(name)
    if m.node_tree is None:
        m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = .12
    b.inputs['Metallic'].default_value = metal
    b.inputs['Sheen Weight'].default_value = sheen
    b.inputs['Sheen Roughness'].default_value = .4
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Scale'].default_value = .12
    if color:
        b.inputs['Base Color'].default_value = lin(color)
        if emit:
            b.inputs['Emission Color'].default_value = lin(color)
            b.inputs['Emission Strength'].default_value = emit
    return m, nt, b


def mat(color, rough=.34, coat=.5, metal=0., sheen=0., sss=0., emit=0.):
    key = (color, rough, coat, metal, sheen, sss, emit)
    if key not in _mats:
        _mats[key] = _principled(color, rough, coat, metal, sheen, sss, emit, color)[0]
    return _mats[key]


class Sock:
    """Lets a painted pattern be written as ordinary arithmetic."""

    def __init__(self, nt, sock):
        self.nt, self.sock = nt, sock

    def op(self, name, *args):
        n = self.nt.nodes.new('ShaderNodeMath')
        n.operation = name
        for i, a in enumerate((self, *args)):
            if isinstance(a, Sock):
                self.nt.links.new(a.sock, n.inputs[i])
            else:
                n.inputs[i].default_value = a
        return Sock(self.nt, n.outputs[0])

    def __add__(self, o): return self.op('ADD', o)
    def __sub__(self, o): return self.op('SUBTRACT', o)
    def __mul__(self, o): return self.op('MULTIPLY', o)
    def __truediv__(self, o): return self.op('DIVIDE', o)
    def __pow__(self, o): return self.op('POWER', o)
    def __lt__(self, o): return self.op('LESS_THAN', o)
    def __gt__(self, o): return self.op('GREATER_THAN', o)
    def __and__(self, o): return self.op('MULTIPLY', o)
    def __or__(self, o): return self.op('MAXIMUM', o)
    def inv(self): return self.op('MULTIPLY', -1).op('ADD', 1)
    def abs(self): return self.op('ABSOLUTE')
    def sin(self): return self.op('SINE')
    def frac(self): return self.op('FRACT')
    def atan2(self, o): return self.op('ARCTAN2', o)


def paint(fn, base, rough=.34, coat=.5, sheen=0., metal=0., wobble=0., wobble_scale=3.):
    """fn(x, y, z) returns [(mask, colour), ...], later entries paint over earlier ones."""
    m, nt, b = _principled('paint', rough, coat, metal, sheen, 0, 0, None)
    tc = nt.nodes.new('ShaderNodeTexCoord')
    src = tc.outputs['Object']
    if wobble:
        noise = nt.nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value = wobble_scale
        nt.links.new(src, noise.inputs['Vector'])
        mixer = nt.nodes.new('ShaderNodeVectorMath')
        mixer.operation = 'MULTIPLY_ADD'
        nt.links.new(noise.outputs['Color'], mixer.inputs[0])
        mixer.inputs[1].default_value = (wobble,) * 3
        nt.links.new(src, mixer.inputs[2])
        shift = nt.nodes.new('ShaderNodeVectorMath')
        shift.operation = 'SUBTRACT'
        nt.links.new(mixer.outputs[0], shift.inputs[0])
        shift.inputs[1].default_value = (wobble / 2,) * 3
        src = shift.outputs[0]
    sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(src, sep.inputs[0])
    xyz = [Sock(nt, sep.outputs[i]) for i in range(3)]
    last = None
    for mask, colour in fn(*xyz):
        mx = nt.nodes.new('ShaderNodeMix')
        mx.data_type = 'RGBA'
        fac = next(i for i in mx.inputs if i.identifier == 'Factor_Float')
        a = next(i for i in mx.inputs if i.identifier == 'A_Color')
        c = next(i for i in mx.inputs if i.identifier == 'B_Color')
        out = next(o for o in mx.outputs if o.identifier == 'Result_Color')
        nt.links.new(mask.sock, fac)
        if last is None:
            a.default_value = lin(base)
        else:
            nt.links.new(last, a)
        c.default_value = lin(colour)
        last = out
    nt.links.new(last, b.inputs['Base Color'])
    return m


def spot(x, y, z, centre, radii):
    """Mask for an ellipsoid. centre is local to the current at()."""
    c = world(centre)
    if isinstance(radii, (int, float)):
        radii = (radii,) * 3
    return (((x - c.x) / radii[0]) ** 2 + ((y - c.y) / radii[1]) ** 2 + ((z - c.z) / radii[2]) ** 2) < 1


# ------------------------------------------------------------------- shapes


def _finish(bm, m, loc, rot, scale, smooth=True, bevel=0., segs=4, subsurf=0, name='part'):
    me = bpy.data.meshes.new(name)
    full = _stack[-1] @ _matrix(loc, rot, scale)
    bm.transform(full)
    if full.determinant() < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    if m:
        me.materials.append(m)
    if bevel:
        mod = ob.modifiers.new('bevel', 'BEVEL')
        mod.width, mod.segments, mod.limit_method = bevel, segs, 'ANGLE'
        mod.angle_limit = math.radians(35)
        ob.modifiers.new('wn', 'WEIGHTED_NORMAL').keep_sharp = False
    if subsurf:
        mod = ob.modifiers.new('sub', 'SUBSURF')
        mod.levels = mod.render_levels = subsurf
    return ob


def ball(loc, r, m, rot=(0, 0, 0), seg=56):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=1)
    return _finish(bm, m, loc, rot, r)


def box(loc, size, m, rot=(0, 0, 0), bevel=.06, segs=5):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    return _finish(bm, m, loc, rot, size, bevel=bevel, segs=segs)


def lathe(profile, m, loc=(0, 0, 0), rot=(0, 0, 0), scale=1, steps=72, sweep=360.):
    """profile: [(radius, z), ...] from bottom to top."""
    bm = bmesh.new()
    rings = []
    closed = abs(sweep) >= 360
    count = steps if closed else steps + 1
    for i in range(count):
        a = math.radians(sweep) * i / steps
        rings.append([bm.verts.new((r * math.cos(a), r * math.sin(a), z)) for r, z in profile])
    for i in range(steps):
        a, b = rings[i], rings[(i + 1) % count]
        for j in range(len(profile) - 1):
            bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _finish(bm, m, loc, rot, scale)


def gem(loc, points, colours, rot=(0, 0, 0), scale=1, bevel=.018):
    """A cut stone: flat facets in several shades, so it still reads as a diamond when it is small."""
    bm = bmesh.new()
    for p in points:
        bm.verts.new(p)
    bmesh.ops.convex_hull(bm, input=bm.verts)
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(1), verts=bm.verts, edges=bm.edges)
    ob = _finish(bm, None, loc, rot, scale, smooth=False, bevel=bevel, segs=2)
    for c in colours:
        ob.data.materials.append(mat(c, .08, 1))
    for f in ob.data.polygons:
        f.material_index = int(abs(f.normal.x * 5.1 + f.normal.y * 3.3 + f.normal.z * 2.3) * 4) % len(colours)
    return ob


def _arc(cx, cz, r, a0, a1, n=6):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)),
             cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def cyl(loc, r, h, m, rot=(0, 0, 0), r2=None, bevel=.04, scale=1, steps=72):
    """Upright cylinder or cone with rounded rims, centred on loc."""
    r2 = r if r2 is None else r2
    b1, b2 = min(bevel, r * .98), min(bevel, r2 * .98)
    prof = [(0, -h / 2)] + _arc(r - b1, -h / 2 + b1, b1, -90, 0) + _arc(r2 - b2, h / 2 - b2, b2, 0, 90) + [(0, h / 2)]
    ob = lathe(prof, m, loc, rot, scale, steps)
    ob.modifiers.new('wn', 'WEIGHTED_NORMAL').keep_sharp = False
    return ob


def ring(loc, R, r, m, rot=(0, 0, 0), scale=1, steps=72, sweep=360.):
    prof = [(R + r * math.cos(math.tau * i / 20), r * math.sin(math.tau * i / 20)) for i in range(21)]
    return lathe(prof, m, loc, rot, scale, steps, sweep)


def catmull(points, per=14, cyclic=False):
    p = [Vector(q) for q in points]
    out = []
    n = len(p)
    spans = n if cyclic else n - 1
    for i in range(spans):
        get = (lambda k: p[k % n]) if cyclic else (lambda k: p[max(0, min(n - 1, k))])
        a, b, c, d = get(i - 1), get(i), get(i + 1), get(i + 2)
        for j in range(per):
            t = j / per
            out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not cyclic:
        out.append(p[-1].copy())
    return out


def tube(points, r, m, cyclic=False, per=14, sides=24, flat=(1, 1), raw=False, round_ends=True):
    """Soft limb through points. r is one radius or a list, one per point."""
    path = [Vector(q) for q in points] if raw else catmull(points, per, cyclic)
    n = len(path)
    rs = r if isinstance(r, (list, tuple)) else [r] * len(points)
    if len(rs) != n:
        src = rs + ([rs[0]] if cyclic else [])
        rs = [src[min(int(k), len(src) - 1)] * (1 - k % 1) + src[min(int(k) + 1, len(src) - 1)] * (k % 1)
              for k in (i / max(1, n - (0 if cyclic else 1)) * (len(src) - 1) for i in range(n))]
    path = list(path)
    if round_ends and not cyclic:
        d0, d1 = (path[0] - path[1]).normalized(), (path[-1] - path[-2]).normalized()
        head = [(path[0] + d0 * rs[0] * math.sin(a), rs[0] * math.cos(a)) for a in (1.5, 1.2, .8, .4)]
        tail = [(path[-1] + d1 * rs[-1] * math.sin(a), rs[-1] * math.cos(a)) for a in (.4, .8, 1.2, 1.5)]
        path = [h[0] for h in head] + path + [t[0] for t in tail]
        rs = [h[1] for h in head] + rs + [t[1] for t in tail]
        n = len(path)
    bm = bmesh.new()
    rings = []
    up = Vector((0, 0, 1))
    first = (path[1] - path[0]).normalized()
    if abs(first.dot(up)) > .92:
        up = Vector((0, 1, 0))
    side = first.cross(up).normalized()
    for i in range(n):
        if cyclic:
            t = (path[(i + 1) % n] - path[i - 1]).normalized()
        else:
            t = (path[min(i + 1, n - 1)] - path[max(i - 1, 0)]).normalized()
        side = (side - t * side.dot(t)).normalized()
        nor = t.cross(side)
        rings.append([bm.verts.new(path[i] + (side * math.cos(math.tau * k / sides) * flat[0]
                                              + nor * math.sin(math.tau * k / sides) * flat[1]) * rs[i])
                      for k in range(sides)])
    for i in range(n if cyclic else n - 1):
        a, b = rings[i], rings[(i + 1) % n]
        for k in range(sides):
            bm.faces.new((a[k], a[(k + 1) % sides], b[(k + 1) % sides], b[k]))
    if not cyclic:
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _finish(bm, m, (0, 0, 0), (0, 0, 0), 1)


def prism(points, depth, m, loc=(0, 0, 0), rot=(0, 0, 0), scale=1, bevel=.03, segs=4):
    """Flat outline in x/z pushed back along y."""
    bm = bmesh.new()
    front = [bm.verts.new((x, -depth / 2, z)) for x, z in points]
    back = [bm.verts.new((x, depth / 2, z)) for x, z in points]
    bm.faces.new(front)
    bm.faces.new(list(reversed(back)))
    n = len(points)
    for i in range(n):
        bm.faces.new((front[i], back[i], back[(i + 1) % n], front[(i + 1) % n]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _finish(bm, m, loc, rot, scale, bevel=bevel, segs=segs)


def fuse(parts, m, voxel=.025, smooth=10, name='fused'):
    """Melts overlapping parts into one soft body, like pressed clay."""
    bm = bmesh.new()
    for ob in parts:
        bm.from_mesh(ob.data)
        bpy.data.objects.remove(ob)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.clear()
    me.materials.append(m)
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    r = ob.modifiers.new('remesh', 'REMESH')
    r.mode, r.voxel_size, r.use_smooth_shade = 'VOXEL', voxel, True
    s = ob.modifiers.new('smooth', 'SMOOTH')
    s.factor, s.iterations = .5, smooth
    return ob


def words(text, font, size, depth, m, loc=(0, 0, 0), rot=(0, 0, 0), bevel=.012):
    cu = bpy.data.curves.new('text', 'FONT')
    cu.body, cu.size, cu.extrude = text, size, depth / 2
    cu.align_x, cu.align_y = 'CENTER', 'CENTER'
    cu.bevel_depth, cu.bevel_resolution = bevel, 3
    cu.font = bpy.data.fonts.load(font, check_existing=True)
    ob = bpy.data.objects.new('text', cu)
    bpy.context.collection.objects.link(ob)
    dg = bpy.context.evaluated_depsgraph_get()
    bm = bmesh.new()
    bm.from_mesh(bpy.data.meshes.new_from_object(ob.evaluated_get(dg)))
    bpy.data.objects.remove(ob)
    out = _finish(bm, None, loc, (rot[0] + 90, rot[1], rot[2]), 1, smooth=False)
    out.data.materials.clear()
    out.data.materials.append(m)
    return out


# ------------------------------------------------------------ light, camera


def _light(name, where, target, size, power, colour):
    li = bpy.data.lights.new(name, 'AREA')
    li.shape, li.size, li.energy, li.color = 'DISK', size, power, colour
    ob = bpy.data.objects.new(name, li)
    ob.location = where
    ob.rotation_euler = (Vector(target) - Vector(where)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(ob)


def _points(limit=30000):
    dg = bpy.context.evaluated_depsgraph_get()
    pts = []
    for ob in list(bpy.context.scene.objects):
        if ob.type != 'MESH':
            continue
        ev = ob.evaluated_get(dg)
        me = ev.to_mesh()
        step = max(1, len(me.vertices) * len(bpy.context.scene.objects) // limit)
        pts += [ev.matrix_world @ me.vertices[i].co for i in range(0, len(me.vertices), step)]
        ev.to_mesh_clear()
    return pts


def _studio(c, R, a, samples, exposure=0.):
    """The same lamps for every picture. They stand still in front of the camera, whichever way it looks."""
    sc = bpy.context.scene
    turn = Matrix.Rotation(a, 3, 'Z')
    p = R * R
    for name, d, s, w, col in (
        ('key', (-1.5, -2.3, 2.5), 2.3, 118, (1, .975, .94)),
        ('fill', (2.7, -1.7, .5), 3.2, 46, (.93, .96, 1)),
        ('rimL', (-2.2, 2.0, 1.3), 1.7, 105, (1, 1, 1)),
        ('rimR', (2.3, 1.8, 1.8), 1.7, 120, (1, .99, .96)),
        ('top', (.2, -.2, 3.4), 2.0, 40, (1, 1, 1)),
        ('under', (0, -1.7, -2.6), 2.6, 16, (1, .97, .95)),
    ):
        _light(name, c + (turn @ Vector(d)) * R, c, s * R, w * p, col)
    w = bpy.data.worlds.new('w')
    if w.node_tree is None:
        w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs[0].default_value = (.86, .92, 1, 1)
    bg.inputs[1].default_value = .42
    sc.world = w

    sc.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'METAL'
    prefs.get_devices()
    for d in prefs.devices:
        d.use = d.type == 'METAL'
    sc.cycles.device = 'GPU'
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 6
    sc.cycles.sample_clamp_indirect = 4
    sc.render.film_transparent = True
    sc.view_settings.view_transform = 'Khronos PBR Neutral'
    sc.view_settings.look = 'None'
    sc.view_settings.exposure = exposure
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'


def shoot(path, size=1100, samples=96, az=-24., el=14., roll=0., far=7.5, exposure=0., keep=None):
    """Lights the model, frames it edge to edge and renders it on transparency.

    keep(p) picks the points that have to fit, for a close-up of one part.
    """
    sc = bpy.context.scene
    pts = [p for p in _points() if keep is None or keep(p)]
    lo = Vector([min(p[i] for p in pts) for i in range(3)])
    hi = Vector([max(p[i] for p in pts) for i in range(3)])
    c = (lo + hi) / 2
    R = max((p - c).length for p in pts)

    a, e = math.radians(az), math.radians(el)
    view = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    cam.location = c + view * R * far
    look = (-view).to_track_quat('-Z', 'Y')
    cam.rotation_euler = (look.to_matrix() @ Matrix.Rotation(math.radians(roll), 3, 'Z')).to_euler()
    bpy.context.collection.objects.link(cam)
    sc.camera = cam
    sc.render.resolution_x = sc.render.resolution_y = size
    cam.data.sensor_width = 36
    cam.data.lens = 120
    cam.data.clip_end = R * far * 4
    for _ in range(3):
        bpy.context.view_layer.update()
        uv = [world_to_camera_view(sc, cam, p) for p in pts]
        x0, x1 = min(p.x for p in uv), max(p.x for p in uv)
        y0, y1 = min(p.y for p in uv), max(p.y for p in uv)
        cam.data.shift_x += (x0 + x1) / 2 - .5
        cam.data.shift_y += (y0 + y1) / 2 - .5
        k = .93 / max(x1 - x0, y1 - y0)
        cam.data.lens *= k
        cam.data.shift_x *= k
        cam.data.shift_y *= k

    _studio(c, R, a, samples, exposure)
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)


def turntable(folder, turns, el, cell, size, samples=64):
    """One picture of the model for every angle in turns, all to the same scale.

    cell is how many units of the model fit across a picture. Returns where the
    spot on the ground under the middle of the model ends up, as a share of the
    picture from the top left.
    """
    sc = bpy.context.scene
    pts = _points()
    R = max((p - Vector((0, 0, 1))).length for p in pts)
    e = math.radians(el)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    cam.data.type, cam.data.ortho_scale, cam.data.clip_end = 'ORTHO', cell, R * 40
    bpy.context.collection.objects.link(cam)
    sc.camera = cam
    sc.render.resolution_x = sc.render.resolution_y = size
    lamps = None
    foot = None
    for i, turn in enumerate(turns):
        a = math.radians(turn)
        view = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
        cam.rotation_euler = (-view).to_track_quat('-Z', 'Y').to_euler()
        # The roof reaches further up the picture than the wheels reach down.
        aim_at = Vector((0, 0, 1)) + Vector((-math.sin(a), math.cos(a), 0)) * .16
        cam.location = aim_at + view * R * 10
        for ob in lamps or []:
            bpy.data.objects.remove(ob, do_unlink=True)
        before = set(bpy.data.objects)
        _studio(Vector((0, 0, 1)), R, a, samples)
        lamps = [ob for ob in bpy.data.objects if ob not in before]
        bpy.context.view_layer.update()
        if foot is None:
            uv = world_to_camera_view(sc, cam, Vector((0, 0, 0)))
            foot = (uv.x, 1 - uv.y)
        sc.render.filepath = os.path.join(folder, f'{i:02d}.png')
        bpy.ops.render.render(write_still=True)
    return foot


def decal(points, m, centre, radii, lift=.012, thick=.03, steps=16):
    """Outline in x/z wrapped onto the front of an ellipsoid (mouths, cheeks).

    Built as rings from the middle outwards, so the outline has to be one that
    every point can be reached from there in a straight line.
    """
    n = len(points)
    mx, mz = sum(p[0] for p in points) / n, sum(p[1] for p in points) / n
    cx, cy, cz = centre
    bm = bmesh.new()

    def on(x, z):
        k = 1 - ((x - cx) / radii[0]) ** 2 - ((z - cz) / radii[2]) ** 2
        return bm.verts.new((x, cy - radii[1] * math.sqrt(max(0, k)) - lift, z))

    mid = on(mx, mz)
    rows = [[on(mx + (x - mx) * i / steps, mz + (z - mz) * i / steps) for x, z in points] for i in range(1, steps + 1)]
    for k in range(n):
        bm.faces.new((mid, rows[0][k], rows[0][(k + 1) % n]))
        for a, b in zip(rows, rows[1:]):
            bm.faces.new((a[k], b[k], b[(k + 1) % n], a[(k + 1) % n]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if sum(f.normal.y for f in bm.faces) > 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    ob = _finish(bm, m, (0, 0, 0), (0, 0, 0), 1)
    s = ob.modifiers.new('solid', 'SOLIDIFY')
    s.thickness, s.offset = thick, -1
    return ob


def half_disc(cx, cz, w, h, dip=.16, n=28):
    """A grin: gently curved top edge, deep curved bottom."""
    top = [(cx - w + 2 * w * i / n, cz - dip * h * math.sin(math.pi * i / n)) for i in range(n + 1)]
    low = [(cx + w * math.cos(math.pi * i / n), cz - h * math.sin(math.pi * i / n) ** .8) for i in range(1, n)]
    return top + low


def oval(cx, cz, w, h, n=36):
    return [(cx + w * math.cos(math.tau * i / n), cz + h * math.sin(math.tau * i / n)) for i in range(n)]


def puff(loc, half, m, rot=(0, 0, 0), e=.34, e2=None, taper=0., lean=0., seg=88):
    """Soft bulging box. taper narrows the top, lean slides it along x."""
    e2 = e if e2 is None else e2
    bm = bmesh.new()

    def sp(v, p):
        return math.copysign(abs(v) ** p, v)
    rows = []
    rings_n = seg // 2
    for i in range(rings_n + 1):
        u = -math.pi / 2 + math.pi * i / rings_n
        z = sp(math.sin(u), e)
        k = 1 - taper * (z + 1) / 2
        row = []
        for j in range(seg):
            v = math.tau * j / seg
            c = sp(math.cos(u), e)
            row.append(bm.verts.new((half[0] * (c * sp(math.cos(v), e2) * k + lean * (z + 1) / 2),
                                     half[1] * c * sp(math.sin(v), e2) * k, half[2] * z)))
        rows.append(row)
    for i in range(rings_n):
        for j in range(seg):
            bm.faces.new((rows[i][j], rows[i][(j + 1) % seg], rows[i + 1][(j + 1) % seg], rows[i + 1][j]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _finish(bm, m, loc, rot, 1)


def rrect(w, h, r, n=8):
    pts = []
    for cx, cz, a in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        pts += [(cx + r * math.cos(math.radians(a + 90 * i / n)), cz + r * math.sin(math.radians(a + 90 * i / n))) for i in range(n + 1)]
    return pts


def star(n, r1, r2, turn=90.):
    return [((r1 if i % 2 == 0 else r2) * math.cos(math.radians(turn + 180 * i / n)),
             (r1 if i % 2 == 0 else r2) * math.sin(math.radians(turn + 180 * i / n))) for i in range(2 * n)]


def ngon(n, r, turn=0.):
    return [(r * math.cos(math.radians(turn + 360 * i / n)), r * math.sin(math.radians(turn + 360 * i / n))) for i in range(n)]


def aim(direction):
    """Rotation, in degrees, that turns +z to face direction."""
    q = Vector((0, 0, 1)).rotation_difference(Vector(direction).normalized())
    return tuple(math.degrees(a) for a in q.to_euler())

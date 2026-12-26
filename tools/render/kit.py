import bpy
import math
import random
import os
import sys
import numpy as np
from mathutils import Vector, Euler

S = os.environ.get('TRAINER_RENDER', os.path.abspath('render-work'))  # models, panoramas and results live here, see README.md
Q = float(os.environ.get('Q', '1'))  # scale: 0.3 preview
SPP = int(os.environ.get('SPP', '64'))
THREADS = int(os.environ.get('THREADS', '4'))  # processor cores, fewer when others need the computer


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    c = s.cycles
    c.device = 'CPU'
    c.samples = SPP
    c.use_denoising = True
    c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = 6
    c.diffuse_bounces = 3
    c.glossy_bounces = 3
    c.transmission_bounces = 6
    c.transparent_max_bounces = 16
    c.caustics_reflective = False
    c.caustics_refractive = False
    c.sample_clamp_indirect = 6
    s.render.threads_mode = 'FIXED'
    s.render.threads = THREADS
    s.render.use_persistent_data = True
    s.view_layers[0].use_pass_z = True
    s.render.image_settings.media_type = 'MULTI_LAYER_IMAGE' if hasattr(s.render.image_settings, 'media_type') else 'IMAGE'
    s.render.image_settings.file_format = 'OPEN_EXR_MULTILAYER'
    s.render.image_settings.color_depth = '32'
    s.world = bpy.data.worlds.new('w')
    s.world.use_nodes = True
    return s


def res(w, h):
    r = bpy.context.scene.render
    r.resolution_x = int(w * Q)
    r.resolution_y = int(h * Q)
    r.resolution_percentage = 100


def link(o):
    bpy.context.scene.collection.objects.link(o)
    return o


def mat(name, col=(0.8, 0.8, 0.8), rough=0.6, metal=0, emit=None, es=1, trans=0, alpha=1, noise=None, bump=0, spec=0.5):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = m.node_tree
    b = n.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Specular IOR Level'].default_value = spec
    if trans:
        b.inputs['Transmission Weight'].default_value = trans
    if emit:
        b.inputs['Emission Color'].default_value = (*emit, 1)
        b.inputs['Emission Strength'].default_value = es
    if noise:
        c2, scale, detail = noise
        t = n.nodes.new('ShaderNodeTexNoise')
        t.inputs['Scale'].default_value = scale
        t.inputs['Detail'].default_value = detail
        co = n.nodes.new('ShaderNodeTexCoord')
        n.links.new(co.outputs['Object'], t.inputs['Vector'])
        r = n.nodes.new('ShaderNodeValToRGB')
        r.color_ramp.elements[0].position = 0.35
        r.color_ramp.elements[1].position = 0.65
        r.color_ramp.elements[0].color = (*col, 1)
        r.color_ramp.elements[1].color = (*c2, 1)
        n.links.new(t.outputs['Fac'] if 'Fac' in t.outputs else t.outputs[0], r.inputs['Fac'])
        n.links.new(r.outputs['Color'], b.inputs['Base Color'])
        if bump:
            bp = n.nodes.new('ShaderNodeBump')
            bp.inputs['Strength'].default_value = bump
            n.links.new(t.outputs[0], bp.inputs['Height'])
            n.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def mesh(name, v, f, m=None, smooth=False, loc=(0, 0, 0)):
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    me.update()
    if m:
        me.materials.append(m)
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = link(bpy.data.objects.new(name, me))
    o.location = loc
    return o


def box(name, loc, size, m, rot=(0, 0, 0), bev=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = size
    o.data.materials.append(m)
    if bev:
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        b = o.modifiers.new('b', 'BEVEL')
        b.width = bev
        b.segments = 3
    return o


def cyl(name, loc, r, h, m, rot=(0, 0, 0), v=48, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=rot, vertices=v)
    else:
        bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=h, location=loc, rotation=rot, vertices=v)
    o = bpy.context.object
    o.name = name
    o.data.materials.append(m)
    for p in o.data.polygons:
        p.use_smooth = len(p.vertices) == 4
    return o


def ball(name, loc, r, m, sub=3):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, location=loc, subdivisions=sub)
    o = bpy.context.object
    o.name = name
    o.data.materials.append(m)
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def ground(size, m, n=120, amp=0, seed=0, z=0):
    rs = np.random.RandomState(seed)
    xs = np.linspace(-size / 2, size / 2, n)
    ph = rs.rand(8, 3) * 6.28
    fr = rs.rand(8, 2) * 0.35 + 0.02
    v = []
    for y in xs:
        for x in xs:
            v.append((x, y, z + amp * sum(math.sin(x * fr[k][0] + y * fr[k][1] * (1 if k % 2 else -1) + ph[k][0]) for k in range(8)) / 8))
    f = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(n - 1) for j in range(n - 1)]
    return mesh('ground', v, f, m, True)


def leafmat(name, c1, c2, tr=0.5):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = m.node_tree
    n.nodes.clear()
    o = n.nodes.new('ShaderNodeOutputMaterial')
    d = n.nodes.new('ShaderNodeBsdfDiffuse')
    t = n.nodes.new('ShaderNodeBsdfTranslucent')
    g = n.nodes.new('ShaderNodeBsdfGlossy')
    mx = n.nodes.new('ShaderNodeMixShader')
    mg = n.nodes.new('ShaderNodeMixShader')
    a = n.nodes.new('ShaderNodeAttribute')
    a.attribute_name = 'rnd'
    r = n.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].color = (*c1, 1)
    r.color_ramp.elements[1].color = (*c2, 1)
    n.links.new(a.outputs['Fac'], r.inputs['Fac'])
    n.links.new(r.outputs['Color'], d.inputs['Color'])
    n.links.new(r.outputs['Color'], t.inputs['Color'])
    mx.inputs[0].default_value = tr
    n.links.new(d.outputs[0], mx.inputs[1])
    n.links.new(t.outputs[0], mx.inputs[2])
    g.inputs['Roughness'].default_value = 0.25
    mg.inputs[0].default_value = 0.06
    n.links.new(mx.outputs[0], mg.inputs[1])
    n.links.new(g.outputs[0], mg.inputs[2])
    n.links.new(mg.outputs[0], o.inputs[0])
    return m


def quads(name, pts, size, m, seed=0, up=0):
    rs = np.random.RandomState(seed)
    v = []
    f = []
    rnd = []
    for p in pts:
        a = Vector(rs.normal(size=3)).normalized()
        b = a.cross(Vector(rs.normal(size=3))).normalized()
        s = size * rs.uniform(0.6, 1.3)
        if up:
            a = Vector((rs.normal() * 0.25, rs.normal() * 0.25, 1)).normalized()
            b = Vector((rs.normal(), rs.normal(), 0)).normalized() * 0.09
        i = len(v)
        P = Vector(p)
        if up:
            v += [P - b * s, P + b * s, P + a * s * rs.uniform(0.6, 1.2)]
            f.append((i, i + 1, i + 2))
        else:
            v += [P - a * s, P - b * s * 0.6, P + a * s, P + b * s * 0.6]
            f.append((i, i + 1, i + 2, i + 3))
        rnd += [rs.rand()] * (3 if up else 4)
    o = mesh(name, v, f, m)
    at = o.data.attributes.new('rnd', 'FLOAT', 'POINT')
    at.data.foreach_set('value', rnd)
    return o


def treemesh(name, lm, bm, h=6, r=2.2, n=9000, seed=0, leaf=0.11):
    rs = np.random.RandomState(seed)
    cl = []
    for k in range(9):
        a = rs.rand() * 6.28
        q = rs.rand() ** 0.5 * r * 0.65
        cl.append((math.cos(a) * q, math.sin(a) * q, h * 0.58 + rs.normal() * h * 0.17, r * rs.uniform(0.38, 0.62)))
    pts = []
    for i in range(n):
        c = cl[rs.randint(len(cl))]
        d = Vector(rs.normal(size=3)).normalized() * c[3] * rs.uniform(0.72, 1.02)
        pts.append((c[0] + d.x, c[1] + d.y, c[2] + d.z * 0.8))
    L = quads(name, pts, leaf, lm, seed)
    T = cyl(name + '_t', (0, 0, h * 0.27), 0.16 * h / 6, h * 0.6, bm, v=10, r2=0.07 * h / 6)
    return L, T


def inst(src, loc, rz=0, sc=1):
    out = []
    for o in src:
        c = link(o.copy())
        c.location = Vector(loc) + Vector((o.location.x * sc, o.location.y * sc, o.location.z * sc))
        c.rotation_euler = (0, 0, rz)
        c.scale = tuple(s * sc for s in o.scale)
        out.append(c)
    return out


def hide(objs):
    for o in objs:
        o.hide_render = True


def hdri(f, st=1, rot=0, cam=None):
    s = bpy.context.scene
    n = s.world.node_tree
    n.nodes.clear()
    out = n.nodes.new('ShaderNodeOutputWorld')
    bg = n.nodes.new('ShaderNodeBackground')
    e = n.nodes.new('ShaderNodeTexEnvironment')
    e.image = bpy.data.images.load(A + f)
    co = n.nodes.new('ShaderNodeTexCoord')
    mp = n.nodes.new('ShaderNodeMapping')
    mp.inputs['Rotation'].default_value = (0, 0, rot)
    n.links.new(co.outputs['Generated'], mp.inputs[0])
    n.links.new(mp.outputs[0], e.inputs[0])
    n.links.new(e.outputs[0], bg.inputs[0])
    bg.inputs[1].default_value = st
    n.links.new(bg.outputs[0], out.inputs[0])


def sky(elev, rot, st=1, sun=True, sunint=1, dust=1, cloud=0, cseed=0):
    s = bpy.context.scene
    n = s.world.node_tree
    n.nodes.clear()
    out = n.nodes.new('ShaderNodeOutputWorld')
    bg = n.nodes.new('ShaderNodeBackground')
    e = n.nodes.new('ShaderNodeTexSky')
    ty = [i.identifier for i in e.bl_rna.properties['sky_type'].enum_items]
    e.sky_type = 'MULTIPLE_SCATTERING' if 'MULTIPLE_SCATTERING' in ty else 'NISHITA'
    e.sun_elevation = math.radians(elev)
    e.sun_rotation = math.radians(rot)
    e.sun_disc = sun
    e.sun_intensity = sunint
    for k in ('aerosol_density', 'dust_density'):
        if hasattr(e, k):
            setattr(e, k, dust)
    bg.inputs[1].default_value = st
    src = e.outputs[0]
    if cloud:
        co = n.nodes.new('ShaderNodeTexCoord')
        mp = n.nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = (1, 1, 4.5)
        mp.inputs['Location'].default_value = (cseed, cseed * 0.7, 0)
        t = n.nodes.new('ShaderNodeTexNoise')
        t.inputs['Scale'].default_value = 2.2
        t.inputs['Detail'].default_value = 9
        t.inputs['Roughness'].default_value = 0.58
        r = n.nodes.new('ShaderNodeValToRGB')
        r.color_ramp.elements[0].position = 0.5
        r.color_ramp.elements[1].position = 0.72
        r.color_ramp.elements[1].color = (cloud, cloud, cloud, 1)
        mx = n.nodes.new('ShaderNodeMix')
        mx.data_type = 'RGBA'
        mx.blend_type = 'MIX'
        g = n.nodes.new('ShaderNodeMix')
        g.data_type = 'RGBA'
        g.blend_type = 'MULTIPLY'
        g.inputs[0].default_value = 1
        n.links.new(co.outputs['Generated'], mp.inputs[0])
        n.links.new(mp.outputs[0], t.inputs['Vector'])
        n.links.new(t.outputs[0], r.inputs[0])
        g.inputs[7].default_value = (1.9, 1.45, 1.35, 1)
        n.links.new(src, g.inputs[6])
        n.links.new(r.outputs[0], mx.inputs[0])
        n.links.new(src, mx.inputs[6])
        n.links.new(g.outputs[2], mx.inputs[7])
        src = mx.outputs[2]
    n.links.new(src, bg.inputs[0])
    n.links.new(bg.outputs[0], out.inputs[0])
    return e


def light(kind, loc, energy, col=(1, 1, 1), size=1, target=None, angle=None):
    l = bpy.data.lights.new('L', kind)
    l.energy = energy
    l.color = col
    if kind == 'AREA':
        l.size = size
    elif kind == 'SUN':
        l.angle = angle or 0.01
    else:
        l.shadow_soft_size = size
    o = link(bpy.data.objects.new('L', l))
    o.location = loc
    if target is not None:
        o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


def camera(loc, target, f, sw=23.3):
    c = bpy.data.cameras.new('C')
    c.sensor_width = sw
    c.lens = f
    c.clip_start = 0.01
    c.clip_end = 5000
    o = link(bpy.data.objects.new('C', c))
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = o
    bpy.context.view_layer.update()
    return o


def imp(path):
    b = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    return [o for o in bpy.data.objects if o not in b]


def solid(material, colour):
    """an "unlit" scan lets every ray except the camera's pass through it. For those it becomes plain fur, so that it throws a shadow"""
    n = material.node_tree
    for q in [q for q in n.nodes if q.type == 'BSDF_TRANSPARENT']:
        f = n.nodes.new('ShaderNodeBsdfDiffuse')
        f.inputs[0].default_value = (*colour, 1)
        for l in list(q.outputs[0].links):
            n.links.new(f.outputs[0], l.to_socket)


def place(objs, loc, h=None, rz=0, scale=None):
    """fit imported objects: height h, base at loc"""
    bpy.context.view_layer.update()
    ms = [o for o in objs if o.type == 'MESH' and not o.hide_render]
    pts = [o.matrix_world @ Vector(c) for o in ms for c in o.bound_box]
    lo = Vector([min(p[i] for p in pts) for i in range(3)])
    hi = Vector([max(p[i] for p in pts) for i in range(3)])
    k = scale or h / (hi.z - lo.z)
    e = link(bpy.data.objects.new('root', None))
    c = (lo + hi) / 2
    for o in objs:
        if o.parent is None and o is not e:
            o.parent = e
    e.scale = (k, k, k)
    e.rotation_euler = (0, 0, rz)
    off = Vector((-c.x * k, -c.y * k, -lo.z * k))
    off.rotate(Euler((0, 0, rz)))
    e.location = Vector(loc) + off
    bpy.context.view_layer.update()
    return e


def render(path, transparent=False):
    s = bpy.context.scene
    s.render.film_transparent = transparent
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)


def layers(name, groups):
    """groups: [(lname, set(objs))] first is background with everything else"""
    allm = [o for o in bpy.data.objects if o.type in ('MESH', 'CURVE')]
    fg = set(o for _, g in groups[1:] for o in g)
    for i, (ln, g) in enumerate(groups):
        for o in allm:
            o.visible_camera = (o in g) if i else (o not in fg)
        render(f'{OUT}{name}_{ln}.exr', i > 0)
        print('DONE', name, ln, flush=True)
    for o in allm:
        o.visible_camera = True


def uv(p):
    from bpy_extras.object_utils import world_to_camera_view as w

    c = w(bpy.context.scene, bpy.context.scene.camera, Vector(p))
    return round(c.x, 4), round(1 - c.y, 4), round(c.z, 3)

"""The product studio: one thing on a table, and pictures of every light alone. Light adds up, so the trainer mixes them: main light, card, second light and the light on the backdrop.
python tabletop.py <scene> [light ...]   blackcam, goldwatch or perfume. Lights: room, l00 to l71 (place, small or large), back, mask. Q=.3 SPP=24 for a preview."""

import scenes
from scenes import *

FULL = (0.5, 0.5, 1)
SIDE = -math.pi / 2  # the camera looks along x, and things are made to be seen along y


def grey(st):
    """an even, weak light from everywhere, instead of a panorama"""
    n = bpy.context.scene.world.node_tree
    n.nodes.clear()
    o = n.nodes.new('ShaderNodeOutputWorld')
    b = n.nodes.new('ShaderNodeBackground')
    b.inputs[1].default_value = st
    n.links.new(b.outputs[0], o.inputs[0])
    return b.inputs[1]


def begin(pitch, f0):
    scenes.world = lambda i, st: grey(st)
    start(None, 0, pitch, f0)


def sweep(m, h, far, r=0.35, w=5.0, near=-0.6, high=2.6):
    """a roll of paper: level on the table, then up behind it without an edge"""
    F, R = yawdir()
    line = [(near, 0), (far - r, 0)] + [(far - r + r * math.sin(a), r - r * math.cos(a)) for a in np.linspace(0, math.pi / 2, 24)[1:]] + [(far, high)]
    v = [tuple(F * y + R * x + np.array([0, 0, z - h])) for y, z in line for x in (-w / 2, w / 2)]
    return mesh('paper', v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(line) - 1)], m, True)


def lights(name, things, product, g, dist, up, back, wall):
    """every light alone. g: what the lamps point at, dist and up: how far away and how much higher they stand, back: the middle of the light on the backdrop, wall: how far away that is"""
    F, R = yawdir()
    room = bpy.context.scene.world.node_tree.nodes['Background'].inputs[1]
    d = bpy.data.lights.new('K', 'AREA')
    d.shape = 'DISK'
    d.spread = math.radians(110)  # a hood on the lamp, so that one from behind leaves the backdrop dark
    L = link(bpy.data.objects.new('K', d))
    L.visible_camera = False
    d.energy = 0
    if want('room'):
        out(name, 'room', 0, FULL, things)
    room.default_value = 0
    d.energy = 10
    for k in range(8):
        a = k * math.pi / 4
        for soft, size in ((0, 0.03), (1, 0.6)):
            if want('l%d%d' % (k, soft)):
                d.size = size
                L.location = Vector(np.array(g) + (-F * math.cos(a) + R * math.sin(a)) * dist + np.array([0, 0, up]))
                L.rotation_euler = (Vector(g) - L.location).to_track_quat('-Z', 'Y').to_euler()
                bpy.context.view_layer.update()
                out(name, 'l%d%d' % (k, soft), 0, FULL, things)
    d.energy = 0
    if want('back'):
        # a spot on the floor behind the thing: it reaches the paper only
        s = bpy.data.lights.new('B', 'SPOT')
        s.energy = 20
        s.shadow_soft_size = 0.05
        s.spot_size = math.radians(75)
        s.spot_blend = 1
        B = link(bpy.data.objects.new('B', s))
        B.visible_camera = False
        at = np.array(back)
        B.location = Vector(at - F * wall + np.array([0, 0, 0.02]))
        B.rotation_euler = (Vector(at) - B.location).to_track_quat('-Z', 'Y').to_euler()
        out(name, 'back', 0, FULL, things)
    if want('mask'):
        room.default_value = 1
        for o in things - product:
            o.is_holdout = True
        out(name, 'mask', 0, FULL, things, 810, 540)


def blackcam():
    """a black camera on dark paper: nothing separates the two but light"""
    begin(-11, 50)
    h = 0.175
    paper = sweep(mat('p', (0.05, 0.05, 0.052), 0.75), h, 1.6)
    p = onplane(0.56, 0.66, h)
    cam = stand(ph3('Camera_01', '4k'), p, 0.078, rz=0.32)
    a, b = bounds(cam)
    print('camera', a.round(3), b.round(3))
    g = np.array(p) + [0, 0, 0.04]
    sub('camera', g)
    F, R = yawdir()
    lights('blackcam', {paper} | cam, cam, g, 0.85, 0.5, F * 1.6 + np.array([0, 0, -h + 0.13]), 0.8)


def goldwatch():
    """a gold watch leaning on a stone: polished metal shows the lamp itself, and the engraving needs light from the side"""
    begin(-8, 50)
    h = 0.095
    paper = sweep(mat('p', (0.05, 0.065, 0.08), 0.8), h, 1.3)
    p = np.array(onplane(0.5, 0.41, h))
    F, R = yawdir()
    stone = box('stone', tuple(p + F * 0.036 + np.array([0, 0, 0.0225])), (0.115, 0.045, 0.045), texmat('st', 'slate_floor_03', 4), rot=(0, 0, SIDE + 0.12), bev=0.002)
    watch = ph3('pocket_watch', '4k')
    e = place(watch, (0, 0, 0), 0.080)
    e.rotation_euler = Euler((-0.30, 0, SIDE - 0.10))
    e.location = Vector(p)
    bpy.context.view_layer.update()
    w = meshes([e])
    low = min((o.matrix_world @ v.co).z for o in w for v in o.data.vertices)
    e.location.z += -h - low
    bpy.context.view_layer.update()
    a, b = bounds(w)
    print('watch', a.round(3), b.round(3))
    g = (a + b) / 2
    sub('watch', g)
    sub('stone', p + F * 0.012 + R * 0.055 + np.array([0, 0, 0.03]))
    lights('goldwatch', {paper, stone} | w, w, g, 0.6, 0.35, F * 1.3 + np.array([0, 0, -h + 0.15]), 0.6)


def clear(name, ior, col=(1, 1, 1), rough=0, shade=(0.8, 0.8, 0.8)):
    """glass or something liquid. A lamp shines through it as through coloured film, because light that is bent and gathered would give nothing but noise"""
    m = mat(name, col, rough, trans=1)
    n = m.node_tree
    b = n.nodes['Principled BSDF']
    b.inputs['IOR'].default_value = ior
    path, film, both = [n.nodes.new('ShaderNode' + k) for k in ('LightPath', 'BsdfTransparent', 'MixShader')]
    film.inputs[0].default_value = (*shade, 1)
    n.links.new(path.outputs['Is Shadow Ray'], both.inputs[0])
    n.links.new(b.outputs[0], both.inputs[1])
    n.links.new(film.outputs[0], both.inputs[2])
    n.links.new(both.outputs[0], n.nodes['Material Output'].inputs[0])
    return m


def perfume():
    """a bottle of thick glass on black acrylic: clear things show what is behind them, and their edges"""
    begin(-7.2, 50)
    c = bpy.context.scene.cycles
    c.max_bounces = 16
    c.transmission_bounces = 14
    c.glossy_bounces = 6
    h = 0.115
    F, R = yawdir()
    paper = sweep(mat('p', (0.24, 0.24, 0.24), 0.8), h + 0.01, 2.0)
    top = box('acrylic', tuple(F * 1.0 + np.array([0, 0, -h - 0.005])), (1.9, 3.6, 0.01), mat('a', (0.006, 0.006, 0.006), 0.03), bev=0.002)
    p = np.array(onplane(0.5, 0.56, h))
    turn = (0, 0, SIDE + 0.38)
    z = lambda q: tuple(p + np.array([0, 0, q]))
    block = lambda n, q, size, m, bev, seg=6: rounded(box(n, z(q), size, m, rot=turn, bev=bev), seg)
    glass = block('glass', 0.0402, (0.062, 0.036, 0.080), clear('glass', 1.5, shade=(0.93, 0.95, 0.95)), 0.004)
    liquid = block('liquid', 0.0380, (0.050, 0.024, 0.056), clear('liquid', 1.33 / 1.5, (1.0, 0.60, 0.30), shade=(1, 0.62, 0.32)), 0.004)
    air = block('air', 0.0705, (0.050, 0.024, 0.0089), clear('air', 1 / 1.5), 0.003)
    gold = mat('gold', (0.83, 0.58, 0.28), 0.2, 1)
    neck = cyl('neck', z(0.0845), 0.0095, 0.009, gold, v=96)
    cap = rounded(cyl('cap', z(0.1045), 0.0165, 0.031, mat('cap', (0.012, 0.012, 0.014), 0.12), v=128), 4, 0.0018)
    t = bpy.data.curves.new('label', 'FONT')
    t.body = 'SOLENNE'
    t.size = 0.0074
    t.space_character = 1.25
    t.align_x = 'CENTER'
    t.extrude = 0.00025
    t.materials.append(gold)
    name = link(bpy.data.objects.new('label', t))
    front = np.array([math.sin(turn[2]), -math.cos(turn[2]), 0])
    name.location = Vector(p + front * 0.0183 - np.array([-front[1], front[0], 0]) * 0.003 + np.array([0, 0, 0.036]))
    name.rotation_euler = (math.pi / 2, 0, turn[2])
    bottle = {glass, liquid, air, neck, cap, name}
    bpy.context.view_layer.update()
    g = p + np.array([0, 0, 0.05])
    sub('bottle', p + front * 0.018 + np.array([0, 0, 0.040]))
    sub('cap', p + np.array([0, 0, 0.104]))
    lights('perfume', {paper, top} | bottle, bottle, g, 0.75, 0.62, F * 2.0 + np.array([0, 0, -h + 0.16]), 1.0)


def rounded(o, seg, width=None):
    b = o.modifiers.get('b') or o.modifiers.new('b', 'BEVEL')
    b.segments = seg
    if width:
        b.width = width
    b.limit_method = 'ANGLE'
    for q in o.data.polygons:
        q.use_smooth = True
    n = o.modifiers.new('n', 'WEIGHTED_NORMAL')
    n.keep_sharp = True
    return o


if __name__ == '__main__':
    globals()[sys.argv[1]]()
    print('ALL DONE')

"""the stage of a theatre: an evenly lit panorama of the closed curtain, put into the dark and lit again by a spotlight"""

import kit
import scenes
from scenes import *

VIEW = ('theater_01', -2.1, 0, 35)  # a level camera, so the gold lines of the curtain stay level
RISE = 0.06
CURTAIN = 9.0  # metres from the camera
LIP = 7.5  # the front edge of the stage, read off against the curtain
FLOOR = 0.787  # the stage lies this far below the camera, which the lower edge of the curtain says
YAW = 3.4  # the plain red between two garlands: the face stands in front of it
STAND = 7.95
WHOLE = (0.339, 0.29)  # the part of the picture that the image model was given, half as wide as the whole: its upper left corner


def lamps(at, edge=True):
    """a follow spot from the balcony behind us, on the left, and a weaker lamp above the curtain that draws the edge of hair and shoulders (edge)"""
    d, r = np.array([1, 0, 0]), np.array([0, -1, 0])  # the way to the curtain, and to the right
    a = Vector(at) + Vector((0, 0, 1.0))
    s = kit.light('SPOT', a + Vector(-d * 10.5 - r * 4.2 + np.array([0, 0, 8.6])), 9000, (1, 0.9, 0.78), 0.07, a)
    s.data.spot_size = math.radians(10.2)
    s.data.spot_blend = 0.35
    if not edge:
        return
    b = kit.light('SPOT', a + Vector(d * 1.0 + r * 1.7 + np.array([0, 0, 3.6])), 700, (1, 0.9, 0.8), 0.12, a + Vector((0, 0, 0.3)))
    b.data.spot_size = math.radians(42)
    b.data.spot_blend = 0.6


def walls(m):
    """curtain, front and floor of the stage as plain surfaces"""
    for name, v in (
        ('curtain', [(CURTAIN, 12, -FLOOR), (CURTAIN, -12, -FLOOR), (CURTAIN, -12, 9), (CURTAIN, 12, 9)]),
        ('front', [(LIP, 12, -FLOOR - 2), (LIP, -12, -FLOOR - 2), (LIP, -12, -FLOOR), (LIP, 12, -FLOOR)]),
        ('floor', [(LIP, 12, -FLOOR), (LIP, -12, -FLOOR), (CURTAIN, -12, -FLOOR), (CURTAIN, 12, -FLOOR)]),
    ):
        mesh(name, v, [(0, 1, 2, 3)], m)


def listener(at, size, long, seed):
    """someone in the row in front of us, from behind and in the dark. The top of the head lies on at. long: hair down to the shoulders"""
    m = bpy.data.metaballs.new('head')
    m.resolution = m.render_resolution = 0.02
    m.threshold = 0.1
    r = np.random.default_rng(seed)

    def part(x, y, z, a, b, c):
        e = m.elements.new()
        e.type = 'ELLIPSOID'
        e.co = (x, y, z)
        e.radius = 1
        e.size_x, e.size_y, e.size_z = a / 0.73, b / 0.73, c / 0.73

    part(0, 0, -0.1, 0.092, 0.072, 0.092)
    part(0.03, 0, -0.155, 0.065, 0.054, 0.07)
    for s in (-1, 1):
        part(0.015, s * 0.076, -0.125, 0.016, 0.01, 0.028)
        part(0, s * 0.12, -0.335, 0.07, 0.1, 0.05)
        part(0, s * 0.185, -0.39, 0.07, 0.06, 0.07)
    part(0, 0, -0.24, 0.056, 0.055, 0.09)
    part(0, 0, -0.29, 0.06, 0.1, 0.05)
    part(0, 0, -0.56, 0.11, 0.2, 0.2)
    o = link(bpy.data.objects.new('head', m))
    bpy.context.view_layer.update()
    g = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    q = link(bpy.data.objects.new('listener', g))
    q.data.polygons.foreach_set('use_smooth', [True] * len(q.data.polygons))
    q.data.materials.clear()
    q.data.materials.append(mat('cloth', tuple(0.05 * r.uniform(0.5, 1.2, 3)), 0.8, spec=0.2))
    # hair: strands that leave the crown in every direction, lie on the head and then hang down
    n = 9000
    c, half = np.array([0, 0, -0.1]), np.array([0.096, 0.078, 0.098]) * (1.1 if long else 1)
    d = r.normal(size=(n * 3, 3))
    d /= np.linalg.norm(d, axis=1)[:, None]
    d = d[(d[:, 2] > -0.55 + 0.5 * (d[:, 0] > 0.2)) & (d[:, 0] < 0.75)][:n]
    crown = np.array([-0.45, 0.1, 0.9])
    lock = np.sin(d * 9 + r.uniform(0, 6, 3)).sum(1)  # neighbours fall alike
    k = 9
    length = (0.3 if long else 0.045) * r.uniform(0.75, 1.1, len(d)) * (1 + 0.12 * lock)
    P = np.empty((len(d), k, 3))
    P[:, 0] = c + d * half
    for i in range(1, k):
        u = (P[:, i - 1] - c) / half
        away = u - crown
        away /= np.linalg.norm(away, axis=1)[:, None]
        away[:, 2] -= 0.35 + (0.9 * i / k if long else 0.25)
        away[:, 1] += 0.18 * lock / 3
        if long:
            away[:, :2] *= np.clip(0.75 + 1.3 * u[:, 2:], 0.03, 1)
        N = u / np.linalg.norm(u, axis=1)[:, None]
        x = P[:, i - 1] + (away / np.linalg.norm(away, axis=1)[:, None] + N * (0.0 if long else 0.3)) * (length / (k - 1))[:, None]
        u = (x - c) / half
        u[:, 2] = np.maximum(u[:, 2], -0.35)  # below the ears it no longer follows the head
        f = np.linalg.norm(u, axis=1)
        low = 1.03 + 0.05 * r.uniform(size=len(d))
        flat = np.where((f < low) | (long & (u[:, 2] > -0.3)), low / f, 1)
        x[:, :2] = c[:2] + (x[:, :2] - c[:2]) * flat[:, None]
        x[:, 2] = np.where(u[:, 2] > 0, c[2] + (x[:, 2] - c[2]) * flat, x[:, 2])
        P[:, i] = x
    h = bpy.data.hair_curves.new('hair')
    h.add_curves([k] * len(d))
    h.attributes['position'].data.foreach_set('vector', P.reshape(-1).astype('f4'))
    w = h.attributes.new('radius', 'FLOAT', 'POINT')
    w.data.foreach_set('value', np.tile(np.linspace(0.0009, 0.0003, k), len(d)).astype('f4'))
    h.materials.append(mat('hair', tuple(0.035 * r.uniform(0.4, 1.4) * np.array([1, 0.72, 0.5])), 0.35, spec=0.6))
    h = link(bpy.data.objects.new('hair', h))
    a = r.uniform(-0.3, 0.3)
    for x in (q, h):
        x.scale = (size,) * 3
        x.location = at
        x.rotation_euler = (0, 0, a)
    return q, h


def cut(t):
    """the part of the panorama's view that a tile shows: its picture is cut from higher up"""
    u0, v0, u1, v1 = rect(t)
    return u0, v0 - RISE, u1, v1 - RISE


def distance(t, w, h):
    """1 / distance along the view for every pixel of a tile: curtain, floor of the stage, its front, and the pit before it"""
    x, y, z = pano.view(None, scenes.CAM.B, scenes.CAM.f0, w, h, cut(t), rays=True)
    q = x / CURTAIN
    floor = -z / FLOOR
    q = np.where(floor > q, np.minimum(floor, x / LIP), q)
    pit = -z / 2.3
    return np.maximum(q, pit).astype('f4'), (floor > x / LIP)


def relight(name, k, t, at):
    """the panorama, once its own light is divided out, under the lamps of the show"""
    for o in list(bpy.data.objects):
        if o.type != 'CAMERA':
            bpy.data.objects.remove(o)
    lamps(at, edge=False)
    walls(mat('white', (0.8, 0.8, 0.8), 1, spec=0))
    tilecam(t)
    res(W // 2, H // 2)
    f = f'{RS}{name}/light_{k}.exr'
    render(f, True)
    from pictures import load

    e, a, _ = load(f)
    w, h = int(W * Q), int(H * Q)
    e = cv2.GaussianBlur(cv2.resize(e, (w, h), interpolation=cv2.INTER_CUBIC), (0, 0), 2 * Q + 0.3)
    v = pano.view(pano.load(VIEW[0]), scenes.CAM.B, scenes.CAM.f0, w, h, cut(t), ss=2 if t[2] < 2 else 1)
    q, front = distance(t, w, h)
    rest = np.array([0.0175, 0.0155, 0.0175]) * np.where(front, 0.3, 1)[..., None]  # what is left of the light in the hall: 5 stops less than the lamp
    c = v * 0.41 * (np.maximum(e, 0) + rest)
    np.savez(f'{RS}{name}/bg_{k}.npz', c=c.astype('f4'), q=q, t=np.array(t))
    print('DONE', name, 'bg', k, flush=True)


def shadow(at):
    """what the lamp leaves out behind an outline, as people.layer() wants it. The outline stands on the stage like a figure of cardboard, which only the light sees"""

    def shade(a, t):
        h, w = a.shape
        light = []
        for body in (True, False):
            for o in list(bpy.data.objects):
                if o.type != 'CAMERA':
                    bpy.data.objects.remove(o)
            lamps(at, edge=False)
            walls(mat('white', (0.8, 0.8, 0.8), 1, spec=0))
            if body:
                im = bpy.data.images.new('outline', w, h, float_buffer=True)
                im.pixels.foreach_set(np.repeat(a[::-1, :, None], 4, -1).astype('f4').ravel())
                m = bpy.data.materials.new('outline')
                m.use_nodes = True
                n = m.node_tree.nodes
                n.clear()
                see, mix, clear, dark, out = [n.new('ShaderNode' + x) for x in ('TexImage', 'MixShader', 'BsdfTransparent', 'BsdfDiffuse', 'OutputMaterial')]
                see.image = im
                see.extension = 'CLIP'
                for x, y in ((see.outputs[0], mix.inputs[0]), (clear.outputs[0], mix.inputs[1]), (dark.outputs[0], mix.inputs[2]), (mix.outputs[0], out.inputs[0])):
                    m.node_tree.links.new(x, y)
                r = 0.5 / t[2]
                o = mesh('outline', [tuple(scenes.CAM.at(t[0] + x * r, t[1] + y * r, STAND)) for x, y in ((-1, 1), (1, 1), (1, -1), (-1, -1))], [(0, 1, 2, 3)], m)
                uv = o.data.uv_layers.new()
                for i, p in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
                    uv.data[i].uv = p
                o.visible_camera = o.visible_diffuse = False
            tilecam(t)
            res(W // 2, H // 2)
            f = f'{RS}singer/shade.exr'
            render(f, True)
            from pictures import load

            light.append(np.maximum(load(f)[0].mean(-1), 0))
        s = 1 - (light[0] + 0.02) / (light[1] + 0.02)
        return cv2.resize(np.clip(s * 1.03 - 0.02, 0, 0.93).astype('f4'), (w, h), interpolation=cv2.INTER_CUBIC).clip(0, 1)

    return shade


def singer():
    """a singer in front of the closed curtain, in the light of one spot. The hall is dark. The singer is a drawn picture, see people.py: it stands upright on the stage and throws its shadow like a body"""
    start(*VIEW, st=0, rise=RISE)
    a = math.radians(YAW)
    at = np.array([STAND, -math.tan(a) * STAND, -FLOOR])
    os.makedirs(RS + 'singer', exist_ok=True)
    if want('bg'):
        for k, t in enumerate([(0.5, 0.5, 1), (0.6, 0.5, 1.7)]):
            relight('singer', k, t, at)
        c = np.load(f'{RS}singer/bg_0.npz')['c']  # what people-draw.py starts from
        h, w = c.shape[:2]
        x, y = int(WHOLE[0] * w), int(WHOLE[1] * h)
        c = pano.tone(c * 0.4 / np.percentile(c.mean(-1), 99), 1)[y : y + h // 2, x : x + w // 2]
        os.makedirs(S + '/people', exist_ok=True)
        cv2.imwrite(S + '/people/singer-place.png', cv2.resize(c, (1248, 832), interpolation=cv2.INTER_CUBIC)[..., ::-1])
        start(*VIEW, st=0, rise=RISE)
    if want('crowd'):
        kit.light('AREA', (6.5, 0, 1.2), 7, (1, 0.8, 0.62), 2, (2, 0, -0.4))
        row = [(2.3, 0.58, -0.24, 1, 0), (2.25, 0.13, -0.27, 1.02, 1), (2.2, -0.66, -0.22, 1.03, 1)]
        heads = {o for i, (x, y, z, s, h) in enumerate(row) for o in listener((x, y, z), s, h, i)}
        for x, y, z, _, _ in row:
            print('head', scenes.CAM.uvz((x, y, z - 0.1)))
        out('singer', 'crowd', 0, (0.5, 0.5, 1), heads)
    if want('malik'):
        import people

        start(*VIEW, st=0, rise=RISE)
        d = np.load(f'{RS}singer/bg_0.npz')
        whole, eye = (WHOLE[0] + 0.25, WHOLE[1] + 0.25, 2), (0.582, 0.35)
        for name in ('malik', 'malikb', 'malikc'):
            close = [(name + '-close', (WHOLE[0] + 0.495 / 2, WHOLE[1] + 0.22 / 2, 5))]
            people.layer('singer', name, [(name, whole), (name, (0.589, 0.44, 3.4))], (d['c'], d['q']), STAND, eye, shade=shadow(at), close=close, gain=np.percentile(d['c'].mean(-1), 99) / 0.22)

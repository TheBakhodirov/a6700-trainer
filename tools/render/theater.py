"""the stage of a theatre: an evenly lit panorama of the closed curtain, put into the dark and lit again by a spotlight, with a chair, a ukulele and a microphone on it"""

import kit
import scenes
from scenes import *

VIEW = ('theater_01', -0.2, 0, 50)  # a level camera, so the gold lines of the curtain stay level
RISE = 0
CURTAIN = 9.0  # metres from the camera
LIP = 7.5  # the front edge of the stage, read off against the curtain
FLOOR = 0.787  # the stage lies this far below the camera, which the lower edge of the curtain says
STAND = 7.95


def lamps(at):
    """a follow spot from the balcony behind us, on the left, and a weaker lamp above the curtain that draws the edges"""
    d, r = np.array([1, 0, 0]), np.array([0, -1, 0])  # the way to the curtain, and to the right
    a = Vector(at) + Vector((0, -0.12, 0.8))
    s = kit.light('SPOT', a + Vector(-d * 10.5 - r * 4.2 + np.array([0, 0, 8.6])), 9000, (1, 0.9, 0.78), 0.07, a)
    s.data.spot_size = math.radians(8.6)
    s.data.spot_blend = 0.35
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


def relight(name, k, t, things):
    """the panorama, once its own light is divided out, under the lamps of the show. The things on the stage are not seen here, only their shadows"""
    for o in things:
        o.visible_camera = False
    tilecam(t)
    res(W // 2, H // 2)
    f = f'{RS}{name}/light_{k}.exr'
    render(f, True)
    for o in things:
        o.visible_camera = True
    from pictures import load

    e, a, _ = load(f)
    w, h = int(W * Q), int(H * Q)
    e = cv2.GaussianBlur(cv2.resize(e, (w, h), interpolation=cv2.INTER_CUBIC), (0, 0), 2 * Q + 0.3)
    v = pano.view(pano.load(VIEW[0]), scenes.CAM.B, scenes.CAM.f0, w, h, cut(t), ss=2 if t[2] < 2 else 1)
    v = cv2.medianBlur(v.astype('f4'), 5)  # dark specks in the red of the panorama
    q, front = distance(t, w, h)
    rest = np.array([0.011, 0.0095, 0.011]) * np.where(front, 0.3, 1)[..., None]  # what is left of the light in the hall: more than 5 stops less than the lamp
    c = v * 0.27 * (np.maximum(e, 0) + rest)
    np.savez(f'{RS}{name}/bg_{k}.npz', c=c.astype('f4'), q=q, t=np.array(t))
    print('DONE', name, 'bg', k, flush=True)


def microphone(p, h):
    """a microphone on a straight stand, its head h above the floor"""
    x, y, z = p
    black = mat('black', (0.006, 0.006, 0.006), 0.45, spec=0.25)
    steel = mat('steel', (0.75, 0.75, 0.77), 0.28, metal=1)
    lean = math.radians(24)  # it points up at a singer who sits
    way = Vector((-math.sin(lean), 0, math.cos(lean)))
    top = Vector((x, y, z + h))
    joint = top - way * 0.19
    parts = [
        cyl('foot', (x, y, z + 0.012), 0.13, 0.024, black, v=96),
        cyl('pole', (x, y, z + (joint.z - z) / 2), 0.0095, joint.z - z, steel),
        cyl('grip', (x, y, z + 0.78), 0.015, 0.09, black),
    ]
    turn = (0, -lean, 0)
    parts += [
        cyl('clip', joint + way * 0.03, 0.0165, 0.05, black, rot=turn),
        cyl('body', joint + way * 0.085, 0.0115, 0.16, black, rot=turn, r2=0.0185),
        cyl('ring', joint + way * 0.166, 0.0255, 0.008, steel, rot=turn),
    ]
    grille = ball('grille', joint + way * 0.187, 0.0255, steel, sub=4)
    wire = grille.modifiers.new('wire', 'WIREFRAME')
    wire.thickness = 0.0008
    return set(parts) | {grille, ball('foam', joint + way * 0.187, 0.0235, black, sub=4)}


def ukulele():
    """a ukulele on a chair and a microphone, in front of the closed curtain, in the light of one spot. The hall is dark, and the show has not begun"""
    start(*VIEW, st=0, rise=RISE)
    at = np.array([STAND, -0.42, -FLOOR])
    lamps(at)
    chair = stand(ph3('bar_chair_round_01', '4k'), at, 0.78, rz=0)
    a, b = bounds(chair)
    print('chair', a.round(3), b.round(3))
    x = STAND - 0.06
    seat = bpy.context.scene.ray_cast(bpy.context.evaluated_depsgraph_get(), Vector((x, at[1], b[2] + 0.5)), Vector((0, 0, -1)))[1].z
    print('seat', round(seat + FLOOR, 3))
    o = ph3('Ukulele_01', '4k')
    e = place(o, (0, 0, 0), 0.527, rz=-math.pi / 2)
    g = link(bpy.data.objects.new('turn', None))
    e.parent = g
    g.location = (x, at[1], seat)
    g.rotation_euler = (0, math.radians(14), 0)
    g.rotation_euler.rotate_axis('X', math.radians(-7))
    bpy.context.view_layer.update()
    uke = meshes([g])
    a, b = bounds(uke)
    print('ukulele', a.round(3), b.round(3))
    scenes.sub('ukulele', (a + b) / 2)
    mic = microphone((STAND - 0.12, at[1] - 0.42, -FLOOR), 1.38)
    scenes.sub('mic', (STAND - 0.12, at[1] - 0.42, -FLOOR + 1.36))
    things = chair | uke | mic
    walls(mat('white', (0.8, 0.8, 0.8), 1, spec=0))
    if want('bg'):
        for k, t in enumerate([(0.5, 0.5, 1), (0.6, 0.5, 1.8)]):
            relight('ukulele', k, t, things)
    for o in bpy.data.objects:
        if o.type == 'LIGHT':
            o.data.energy *= 2.4  # wood and steel hold their own against the gold of the curtain
    if want('set'):  # the floor and the curtain throw the light of the lamp back at the things
        u, v, _ = scenes.SUBS['ukulele']
        whole = scenes.CAM.uvz((STAND, at[1] - 0.2, -FLOOR + 0.68))
        out('ukulele', 'set', 0, (whole[0], whole[1], 1.5), things)
        out('ukulele', 'set', 1, (0.595, 0.5, 2.2), things, 1950, 1300)

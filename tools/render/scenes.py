"""Realistic scenes: a real place (panorama) as backdrop, scanned objects in front, lit by the same panorama.
python scenes.py <scene> [layer ...]   Q=.4 for a preview. Pictures go to rs/<scene>/."""

import sys
import os
from kit import *
import pano
import depth
import falls as cascade
import harbour as quay
import ph
import cv2

RS = S + '/rs/'
G = S + '/obj/g/'
PH = S + '/ph/m/'
CR = S + '/obj/cherami.glb'
W, H = 1620, 1080
SNOW = (0.93, 0.95, 0.97)


class Cam:
    def __init__(s, yaw, pitch, f0, rise=0):
        s.B = [np.array(v) for v in pano.basis(yaw, pitch)]
        s.f0 = f0
        s.rise = rise  # the picture is a cut from higher up, by this part of its height: what a shift lens does

    def at(s, u, v, z):
        r, up, f = s.B
        return tuple(f * z + r * (u - 0.5) * 23.3 / s.f0 * z + up * (0.5 - v + s.rise) * 23.3 / 1.5 / s.f0 * z)

    def uvz(s, p):
        p = np.array(p)
        r, up, f = s.B
        z = p @ f
        return round(float(0.5 + (p @ r) / z * s.f0 / 23.3), 4), round(float(0.5 + s.rise - (p @ up) / z * s.f0 / 23.3 * 1.5), 4), round(float(z), 3)

    def ground(s, u, v, h):  # the point of the ground, h below the camera, seen at u,v
        d = np.array(s.at(u, v, 1))
        return tuple(d * (h / -d[2]))


def rect(t):
    x, y, z = t
    return (x - 0.5 / z, y - 0.5 / z, x + 0.5 / z, y + 0.5 / z)


def world(i, st=1, res='2k'):
    n = bpy.context.scene.world.node_tree
    n.nodes.clear()
    out = n.nodes.new('ShaderNodeOutputWorld')
    bg = n.nodes.new('ShaderNodeBackground')
    e = n.nodes.new('ShaderNodeTexEnvironment')
    e.image = bpy.data.images.load(S + f'/ph/h/{i}_{res}.hdr')
    n.links.new(e.outputs[0], bg.inputs[0])
    bg.inputs[1].default_value = st
    n.links.new(bg.outputs[0], out.inputs[0])


def start(i, yaw, pitch, f0, st=1, rise=0):
    global CAM
    s = reset()
    s.cycles.samples = SPP
    world(i, st)
    CAM = Cam(yaw, pitch, f0, rise)
    c = bpy.data.cameras.new('C')
    c.sensor_width = 23.3
    c.clip_start = 0.01
    o = link(bpy.data.objects.new('C', c))
    s.camera = o
    from mathutils import Matrix

    r, u, f = CAM.B
    o.matrix_world = Matrix(((r[0], u[0], -f[0], 0), (r[1], u[1], -f[1], 0), (r[2], u[2], -f[2], 0), (0, 0, 0, 1)))
    return s


def tilecam(t):
    c = bpy.context.scene.camera.data
    x, y, z = t
    c.lens = CAM.f0 * z
    c.shift_x = (x - 0.5) * z
    c.shift_y = (0.5 + CAM.rise - y) * z / 1.5


def catcher(z=None, size=8, loc=(0, 0), rz=0):
    bpy.ops.mesh.primitive_plane_add(size=size, location=(loc[0], loc[1], z))
    o = bpy.context.object
    o.is_shadow_catcher = True
    return o


def out(name, layer, k, t, objs, w=W, h=H):
    """render the objects of one layer for one tile. TILES=0 or TILES=0,2 leaves the others as they are"""
    if str(k) not in os.environ.get('TILES', str(k)).split(','):
        return
    for o in bpy.data.objects:
        if o.type in ('MESH', 'CURVE', 'CURVES'):
            o.visible_camera = o in objs
    tilecam(t)
    res(w, h)
    os.makedirs(RS + name, exist_ok=True)
    render(f'{RS}{name}/{layer}_{k}.exr', True)
    np.save(f'{RS}{name}/{layer}_{k}_t.npy', np.array(t))
    print('DONE', name, layer, k, flush=True)


def meshes(objs):
    return set(o for r in objs for o in ([r] + list(r.children_recursive)) if o.type in ('MESH', 'CURVE'))


def curve(x, y, n=48):
    """y as a rising function of x, from many pairs: the middle of each step, straight beyond the near end, level beyond the far end"""
    o = np.argsort(x)
    X = np.array([np.median(p) for p in np.array_split(x[o], n)])
    Y = np.maximum.accumulate([np.median(p) for p in np.array_split(y[o], n)])
    k = max(0, (Y[-1] - Y[-9]) / max(X[-1] - X[-9], 1e-6))
    return lambda d: np.interp(d, X, Y) + np.maximum(d - X[-1], 0) * k


def back(name, i, tiles, h, gnd, w=W, hh=H, ss=2, far=None, fix=None, anch=None, lane=None, rows=None, big='16k'):
    """photo tiles with metric distances: h = camera height, gnd = part of the first tile (u0,v0,u1,v1) that shows only level ground"""
    p = pano.load(i, big)
    os.makedirs(RS + name, exist_ok=True)
    first = None
    for k, t in enumerate(tiles):
        R = rect(t)
        v = pano.view(p, CAM.B, CAM.f0, int(w * Q), int(hh * Q), R, ss=ss if t[2] * CAM.f0 < 40 else 1)
        L = v @ np.array([0.2126, 0.7152, 0.0722], 'f4')
        rgb = pano.tone(v, 0.16 / np.exp(np.mean(np.log(np.clip(L, 1e-4, None)))))
        d = depth.est(rgb, int(os.environ.get('DS', '770')))
        if k == 0:
            r = pano.view(None, CAM.B, CAM.f0, d.shape[1], d.shape[0], R, rays=True)
            dn = -r[2]
            q = np.where(dn > 1e-3, dn / h, 0)
            HH, WW = d.shape
            a, b, c, e = gnd
            m = np.zeros(d.shape, bool)
            m[int(b * HH) : int(e * HH), int(a * WW) : int(c * WW)] = 1
            x, y = d[m], q[m]
            for _ in range(8):
                if len(x) < 60 or np.ptp(x) < 1e-6:
                    break
                A = np.polyfit(x, y, 1)
                er = np.abs(np.polyval(A, x) - y)
                g = er < max(np.percentile(er, 70), 1e-5)
                x, y = x[g], y[g]
            print(name, 'fit', A, 'err', float(er.mean()), 'range m', 1 / max(1e-3, float(np.polyval(A, np.percentile(d, 99.5)))))
            if far is not None:
                A = np.array([(np.polyval(A, np.percentile(d, 97)) - far) / (np.percentile(d, 97) - np.percentile(d, 1)), 0])
                A[1] = far - A[0] * np.percentile(d, 1)
            if anch:  # known distances instead of level ground: (u,v,z)
                P = [
                    (float(np.median(d[max(0, int(v_ * HH) - 3) : int(v_ * HH) + 4, max(0, int(u_ * WW) - 3) : int(u_ * WW) + 4])), 1 / z_)
                    for u_, v_, z_ in anch
                ]
                A = np.polyfit([p_[0] for p_ in P], [p_[1] for p_ in P], 1)
                print('  anchors', P, A)
            q = np.polyval(A, d)
            if lane:  # level ground up to the horizon: read the distances off along it
                u0, v0, u1, v1, wd = lane
                X, Y = np.meshgrid((np.arange(WW) + 0.5) / WW, (np.arange(HH) + 0.5) / HH)
                g = (Y > v0) & (Y < v1) & (np.abs(X - u0 - (Y - v0) / (v1 - v0) * (u1 - u0)) < 0.004 + wd * (Y - v0) / (v1 - v0))
                q = curve(d[g], (dn / h)[g])(d)
                print('  lane', g.sum(), 'far', 1 / q.min(), 'near', 1 / q.max(), 'err', float(np.abs(q - dn / h)[g].mean()))
        else:
            x0, y0, x1, y1 = [(R[j] - F[j % 2]) / (F[j % 2 + 2] - F[j % 2]) for j in range(4)]
            HH, WW = first.shape
            sub = cv2.resize(first[int(y0 * HH) : int(np.ceil(y1 * HH)), int(x0 * WW) : int(np.ceil(x1 * WW))], (d.shape[1], d.shape[0]))
            x, y = d.ravel()[::37].astype('f8'), sub.ravel()[::37].astype('f8')
            g = np.isfinite(x) & np.isfinite(y)
            x, y = x[g], y[g]
            print('  tile', k, len(x), float(np.ptp(x)), float(np.ptp(y)))
            for _ in range(6):
                if len(x) < 60 or np.ptp(x) < 1e-6:
                    break
                A = np.polyfit(x, y, 1)
                er = np.abs(np.polyval(A, x) - y)
                g = er <= np.percentile(er, 80)
                x, y = x[g], y[g]
            q = curve(x, y)(d) if lane else np.polyval(A, d)
            print('  tile', k, 'fit', A, 'err', float(er.mean()))
        if rows:  # the same row by row and for every tile, so that the far end of a long street does not melt into one distance
            u0, v0, u1, v1, wd = rows
            HH, WW = d.shape
            X, Y = np.meshgrid(R[0] + (np.arange(WW) + 0.5) / WW * (R[2] - R[0]), R[1] + (np.arange(HH) + 0.5) / HH * (R[3] - R[1]))
            w_ = (Y - v0) / (v1 - v0)
            g = (w_ > 0) & (w_ < 1) & (np.abs(X - u0 - w_ * (u1 - u0)) < 0.004 + wd * w_)
            true = -pano.view(None, CAM.B, CAM.f0, WW, HH, R, rays=True)[2] / h
            at = [i for i in range(HH) if g[i].sum() > 3]
            x = np.maximum.accumulate([np.median(d[i][g[i]]) for i in at])
            y = np.array([np.median(true[i][g[i]]) for i in at])
            m = max(3, len(at) // 8)
            q = np.interp(d, x, y) + np.maximum(d - x[-1], 0) * (y[-1] - y[-m]) / max(x[-1] - x[-m], 1e-6)
            print('  rows', len(at), 'far', 1 / q.min(), 'near', 1 / q.max(), 'err', float(np.abs(q - true)[g].mean()))
        q = np.maximum(q, 1e-4).astype('f4')
        if fix:
            q = fix(k, t, q, v)
        if k == 0:
            first = q
            F = R
        np.savez(f'{RS}{name}/bg_{k}.npz', c=v.astype('f4'), q=q, t=np.array(t))
        pano.show(v, f'{RS}{name}/bg_{k}.png')


def texmat(name, i, scale=1, rough=None, res='2k', box=0):
    f = ph.tex(i, res)
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = m.node_tree
    b = n.nodes['Principled BSDF']
    co = n.nodes.new('ShaderNodeTexCoord')
    mp = n.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (scale,) * 3 if np.isscalar(scale) else scale
    n.links.new(co.outputs['Object'], mp.inputs[0])

    def im(k, nc):
        e = n.nodes.new('ShaderNodeTexImage')
        e.image = bpy.data.images.load(f[k])
        e.projection = 'BOX'
        e.projection_blend = 0.2
        n.links.new(mp.outputs[0], e.inputs[0])
        if nc:
            e.image.colorspace_settings.name = 'Non-Color'
        return e.outputs[0]

    n.links.new(im('Diffuse', 0), b.inputs['Base Color'])
    if 'Rough' in f and rough is None:
        n.links.new(im('Rough', 1), b.inputs['Roughness'])
    elif rough is not None:
        b.inputs['Roughness'].default_value = rough
    if 'nor_gl' in f:
        nm = n.nodes.new('ShaderNodeNormalMap')
        nm.inputs['Strength'].default_value = 0.8
        n.links.new(im('nor_gl', 1), nm.inputs['Color'])
        n.links.new(nm.outputs[0], b.inputs['Normal'])
    return m


def ph3(i, r='2k'):
    return imp(ph.model(i, r if r in ph.files(i)['gltf'] else '1k'))


def cutbelow(objs, z):
    import bmesh

    for o in objs:
        if o.type != 'MESH':
            continue
        b = bmesh.new()
        b.from_mesh(o.data)
        M = o.matrix_world
        v = [x for x in b.verts if (M @ x.co).z < z]
        bmesh.ops.delete(b, geom=v, context='VERTS')
        b.to_mesh(o.data)
        b.free()


def frame(n):
    bpy.context.scene.frame_set(n)
    bpy.context.view_layer.update()


want = lambda l: len(sys.argv) < 3 or l in sys.argv[2:]


def onplane(u, z, h):
    r, up, f = CAM.B
    y = (-h - f[2] * z) / up[2]
    return tuple(f * z + r * (u - 0.5) * 23.3 / CAM.f0 * z + up * y)


def yawdir():
    f = CAM.B[2]
    n = math.hypot(f[0], f[1])
    return np.array([f[0] / n, f[1] / n, 0]), np.array([f[1] / n, -f[0] / n, 0])


def slab(m, h, near, far, w, th=0.045, side=0):
    """a table top: its upper face h below the camera, from near to far in front of it"""
    d, r = yawdir()
    c = d * (near + far) / 2 + r * side
    o = box('top', (c[0], c[1], -h - th / 2), (w, far - near, th), m, rot=(0, 0, math.atan2(-d[0], d[1])), bev=0.006)
    return o


def stand(o, p, h, rz=0, axis=2):
    """put loaded objects upright on point p, h high; rz=0 turns their own -y side towards the camera"""
    e = place(o, (0, 0, 0), h, rz=math.atan2(-p[0], p[1]) + rz) if h else place(o, (0, 0, 0), 1, rz=0)
    e.location = e.location + Vector(p)
    bpy.context.view_layer.update()
    return meshes([e])


def bounds(ms):
    pts = np.array([list(o.matrix_world @ Vector(q)) for o in ms for q in o.bound_box])
    return pts.min(0), pts.max(0)


SUBS = {}


def sub(k, p):
    SUBS[k] = CAM.uvz(p)
    print('SUB', k, SUBS[k], flush=True)


def flame(p, hh=0.032, col=(1, 0.42, 0.09), st=60):
    m = mat('fl', (0, 0, 0), emit=col, es=st)
    v = []
    f = []
    N = 12
    prof = [(0, 0), (0.35, 0.12), (0.5, 0.32), (0.42, 0.55), (0.22, 0.8), (0, 1)]
    for r, z in prof:
        v += [(math.cos(a * 2 * math.pi / N) * r * hh * 0.42, math.sin(a * 2 * math.pi / N) * r * hh * 0.42, z * hh) for a in range(N)]
    for i in range(len(prof) - 1):
        f += [(i * N + a, i * N + (a + 1) % N, (i + 1) * N + (a + 1) % N, (i + 1) * N + a) for a in range(N)]
    o = mesh('flame', v, f, m, True, tuple(p))
    l = bpy.data.lights.new('l', 'POINT')
    l.energy = 0.12 * st / 60
    l.color = (1, 0.55, 0.22)
    l.shadow_soft_size = 0.01
    q = link(bpy.data.objects.new('l', l))
    q.location = (p[0], p[1], p[2] + hh * 0.6)
    return o


def pick(glb, k):  # keep only one object of a file by name part
    o = imp(glb)
    for x in list(o):
        if x.type == 'MESH' and k not in x.name:
            bpy.data.objects.remove(x)
            o.remove(x)
    return o


def sm(name):
    return float(os.environ.get(name, '0'))


# ------------------------------------------------------------------ scenes
def lookout():
    start('cayley_lookout', 55, -2, 10)
    oz = 22.0
    OU, OV = 0.665, 0.688
    if want('bg'):
        back(
            'lookout',
            'cayley_lookout',
            [(0.5, 0.5, 1), (0.60, 0.62, 2.5), (OU, OV - 0.01, 6.5)],
            1.62,
            (0.30, 0.80, 0.98, 0.99),
            anch=[(0.5, 0.12, 1e4), (0.273, 0.62, 2.6)],
        )
    wood = texmat('bark', 'bark_brown_02', 1.4)
    face = math.atan2(-CAM.B[2][1], -CAM.B[2][0])
    p = np.array(CAM.at(OU, OV, oz))
    sub('owl', p + [0, 0, 0.36])

    def perch(glb, p, hh, cut, turn, ph_, r):
        o = imp(glb)
        e = place(o, (0, 0, 0), hh, rz=face + turn)
        cutbelow(o, cut)
        e.location = Vector(p - np.array([0, 0, cut])) + e.location
        bpy.context.view_layer.update()
        post = cyl('post', tuple(p + np.array([0, 0, -ph_ / 2 + 0.02])), r, ph_, wood, v=40)
        post.rotation_euler = (0.03, -0.04, 0.4)
        return meshes([e]) | {post}

    for i, turn in enumerate((0.6, -0.7)):
        n = 'owl' + ['', 'a'][i]
        if want('owl'):
            g = perch(G + '0e65de59.glb', p, 0.62, 0.115, turn, 2.6, 0.075)
            y = lambda dz: CAM.uvz(p + np.array([0, 0, dz]))[1]
            out('lookout', n, 0, (OU, 0.7135, 9.6), g)
            out('lookout', n, 1, (OU, y(0.18), 33), g, 2160, 1440)
            [bpy.data.objects.remove(o) for o in g]
    if want('raven'):
        p2 = np.array(CAM.at(0.50, 0.665, 28.0))
        sub('raven', p2 + [0, 0, 0.5])
        g = perch(G + 'ec9c0ac7.glb', p2, 0.70, 0.06, 1.3, 1.2, 0.08)
        out('lookout', 'raven', 0, (CAM.uvz(p2)[0], CAM.uvz(p2)[1], 14), g)
        out('lookout', 'raven', 1, (CAM.uvz(p2)[0], CAM.uvz(p2 + np.array([0, 0, 0.36]))[1], 42), g)


# The scan of Ella leans by 25 degrees. This way is down for her: at right angles to the plane through her paws and her tail.
ELLA_FLOOR = (-0.415, -0.013, -0.91)


def level(objs, down):
    """turns an imported scan until all its feet touch level ground"""
    turn = Vector(down).rotation_difference(Vector((0, 0, -1))).to_matrix().to_4x4()
    for o in objs:
        if o.parent is None:
            o.matrix_world = turn @ o.matrix_world
    bpy.context.view_layer.update()
    return objs


def lounge():
    start('lythwood_lounge', -125, -6, 10)
    h = 1.5
    if want('bg'):
        back('lounge', 'lythwood_lounge', [(0.5, 0.5, 1), (0.5, 0.52, 2.6)], h, (0.36, 0.78, 0.62, 0.99))
    if want('dog'):
        g = onplane(0.502, 2.79, h)
        c = catcher(-h, 5, g[:2])
        for i, turn in enumerate((2.2, 1.15)):
            o = level(imp(G + '1100336a.glb'), ELLA_FLOOR)
            e = place(o, (0, 0, 0), scale=0.74 / 3.76, rz=math.atan2(-g[1], -g[0]) + turn)
            m = meshes([e])
            for material in {sl.material for x in m for sl in x.material_slots}:
                solid(material, (0.5, 0.42, 0.3))
            a, b = bounds(m)
            points = lambda: np.array([list(x.matrix_world @ v.co) for x in m for v in x.data.vertices])
            sole = np.sort(points()[:, 2])[60]  # the paws themselves: the box around a turned scan reaches below them
            e.location = e.location + Vector(np.array(g) - [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, sole])
            bpy.context.view_layer.update()
            V = points()
            a, b = V.min(0), V.max(0)
            mid = (a + b) / 2
            hd = V[V[:, 2] > b[2] - 0.10].mean(0)
            sub('dog', hd)
            n = 'dog' + ['', 'a'][i]
            lean = Vector(ELLA_FLOOR).rotation_difference(Vector((0, 0, -1))) @ Vector((0, 0, 1))
            f = furry(m, up=tuple(e.matrix_world.to_3x3().normalized() @ lean), **ELLA)
            x, y, _ = CAM.uvz(mid)
            out('lounge', n, 0, (x, y, 2.4), f | {c})
            x, y, _ = CAM.uvz(mid + [0, 0, 0.12])
            out('lounge', n, 1, (x, y, 6), f | {c}, 2160, 1440)
            [bpy.data.objects.remove(q) for q in m]


def bedroom():
    """only the place: a level camera keeps the walls upright. In 24k, so that one can zoom in from 10 mm"""
    start('relax_inn_seaview_suite', 76, 0, 10)
    h = 1.5
    whole = []

    def outside(k, t, q, v):
        """the estimate takes the open door for a wall, so the balcony, the trees and the sea get their distances here"""
        if k == 2:
            return q  # the bed: no door in it
        H_, W_ = q.shape
        if k == 0:
            whole.append(q)
        else:  # back() has fitted this tile to distances that were already corrected, so fit it again to the first estimate
            x0, y0, x1, y1 = rect(t)
            part = whole[0][int(y0 * H_) : int(y1 * H_), max(0, int(x0 * W_)) : int(x1 * W_)]
            part = cv2.resize(part, (W_, H_))
            q = np.polyval(np.polyfit(q.ravel()[::37].astype('f8'), part.ravel()[::37].astype('f8'), 1), q)
        U, V = np.meshgrid(t[0] + ((np.arange(W_) + 0.5) / W_ - 0.5) / t[2], t[1] + ((np.arange(H_) + 0.5) / H_ - 0.5) / t[2])
        door = (U < 0.413) & (V > 0.367 + 0.125 * U) & (V < 0.985 - 0.4 * U)
        frame = (U > 0.246) & (U < 0.277)
        sky = np.percentile(q[(U < 0.24) & (V > 0.42) & (V < 0.5)], 20)
        rail = (U < 0.246) & (V > 0.55) & (q > sky + 0.022)  # its bars, seen against the trees
        floor = V > 0.81 - 0.3 * U
        ground = (V - 0.5) * 23.3 / 1.5 / CAM.f0 / h
        far = np.where(V > 0.53, 1 / 40, 1 / 2000)
        new = np.where(floor, ground, np.where(rail, 1 / 4.2, far))
        return np.where(door & ~frame, new, q).astype('f4')

    back(
        'bedroom',
        'relax_inn_seaview_suite',
        [(0.5, 0.5, 1), (0.26, 0.52, 2.1), (0.74, 0.6, 2.1)],
        h,
        (0.36, 0.86, 0.46, 0.99),
        w=2430,
        hh=1620,
        fix=outside,
        big='24k',
    )
    for n, u, v, z in (('bed', 0.655, 0.695, 0), ('lamp', 0.582, 0.575, 0), ('lantern', 0.496, 0.21, 0)):
        d = np.load(RS + 'bedroom/bg_0.npz')['q']
        print('SUB', n, u, v, round(1 / float(d[int(v * d.shape[0]), int(u * d.shape[1])]), 2))


def cafe():
    start('warm_restaurant_night', -105, -11, 24, st=1)
    h = 0.29
    if want('bg'):
        back('cafe', 'warm_restaurant_night', [(0.5, 0.5, 1), (0.5, 0.42, 2.4)], 1.45, (0.3, 0.75, 0.9, 0.99))
    top = slab(texmat('w', 'wood_table_worn', 1.6), h, 0.18, 1.62, 1.9)
    p = onplane(0.335, 0.865, h)
    cam = stand(ph3('Camera_01'), p, 0.095, rz=-0.45)
    sub('camera', np.array(p) + [0, 0, 0.055])
    p = onplane(0.70, 0.62, h)
    q = imp(PH + 'tea_set_01/tea_set_01.gltf')
    print([(o.name, [round(x, 2) for x in o.location]) for o in q if o.type == 'MESH'][:20])
    [bpy.data.objects.remove(o) for o in q]
    cup = cupset(p)
    sub('cup', np.array(p) + [0, 0, 0.05])
    p = onplane(0.77, 1.38, h)
    v = stand(ph3('ceramic_vase_01'), p, 0.20)
    fl = stand(imp(G + 'dce5bb1f.glb'), (p[0], p[1], p[2] + 0.10), 0.27)
    fl = fl | v
    sub('flowers', np.array(p) + [0, 0, 0.28])
    p = onplane(0.12, 1.45, h)
    w = cyl('wax', (p[0], p[1], p[2] + 0.05), 0.032, 0.10, mat('wax', (0.93, 0.86, 0.72), 0.45))
    fm = flame((p[0], p[1], p[2] + 0.105), 0.036)
    sub('candle', np.array(p) + [0, 0, 0.12])
    cn = {w, fm}
    if want('table'):
        out('cafe', 'table', 0, (0.5, 0.5, 1), {top} | cn)
    if want('table'):
        out('cafe', 'table', 1, (0.5, 0.6, 2.0), {top} | cn)
    if want('flowers'):
        out('cafe', 'flowers', 0, (0.5, 0.5, 1), fl)
        a, b = bounds(fl)
        u, v_, _ = CAM.uvz((a + b) / 2)
        out('cafe', 'flowers', 1, (min(u, 0.8), max(0.25, v_), 2.0), fl)
    if want('camera'):
        out('cafe', 'camera', 0, (0.5, 0.5, 1), cam)
        out('cafe', 'camera', 1, (0.36, 0.6, 2.6), cam)
    if want('cup'):
        out('cafe', 'cup', 0, (0.5, 0.5, 1), cup)
        out('cafe', 'cup', 1, (0.72, 0.74, 2.0), cup)


def furry(ms, **k):
    """the same animal with strands of fur, seen from the camera. Husky and Ella are scans of nearly the same size"""
    from fur import grow

    [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type == 'CURVES']  # of the last pose
    return set(ms) | {grow(ms, tuple(bpy.context.scene.camera.location), **k)}


HUSKY = dict(neck=(0.52, 0.62), eyes=(('mainMeshNode_Material_0_0', 54384), ('mainMeshNode_Material_0_0.003', 232)))
ELLA = dict(neck=(0.48, 0.60), dark=0.18, bare=0.002)


def cupset(p, rz=0.4, s=1.0):
    """one cup with its saucer from the scanned tea set, standing on p"""
    o = ph3('tea_set_01')
    ms = [x for x in o if x.type == 'MESH']
    bpy.context.view_layer.update()
    C = {x.name: np.array([list(x.matrix_world @ Vector(q)) for q in x.bound_box]).mean(0) for x in ms}
    cups = [x for x in ms if 'cup' in x.name.lower()]
    sau = [x for x in ms if 'plate' in x.name.lower() or 'saucer' in x.name.lower()]
    keep = set()
    c = cups[0]
    keep.add(c)
    sc = min(sau, key=lambda x: np.hypot(*(C[x.name] - C[c.name])[:2])) if sau else None
    e = bpy.data.objects.new('cup', None)
    link(e)
    for x, dz in ((c, 0.012), (sc, 0)):
        if x is None:
            continue
        keep.add(x)
        m = x.matrix_world.copy()
        x.parent = None
        b = np.array([list(m @ Vector(q)) for q in x.bound_box])
        from_ = (b.min(0) + b.max(0)) / 2
        m.translation = m.translation - Vector((from_[0], from_[1], b.min(0)[2] - dz))
        x.matrix_world = m
        x.parent = e
    for x in ms:
        if x not in keep:
            bpy.data.objects.remove(x)
    e.scale = (s,) * 3
    e.rotation_euler = (0, 0, rz)
    e.location = p
    bpy.context.view_layer.update()
    tea = cyl('tea', (p[0], p[1], p[2] + 0.05 * s), 0.033 * s, 0.001, mat('tea', (0.09, 0.03, 0.008), 0.05))
    return {x for x in keep} | {tea}


def twist(ms, c, ang, z0, z1, tilt=0):
    """turn a head: rotate the vertices above the neck around a vertical axis through c, softly between the heights z0 and z1"""
    ca = np.array(c)
    A = np.concatenate([np.array([list(o.matrix_world @ v.co) for v in o.data.vertices]) for o in ms if o.type == 'MESH'])
    e = A[A[:, 2] > z1 + (z1 - z0) * 0.35][:, :2] - ca[:2]
    f = np.argmax(np.hypot(e[:, 0], e[:, 1]))
    e = e[f] / np.hypot(*e[f])
    ND = np.array([e[0] * math.cos(ang) - e[1] * math.sin(ang), e[0] * math.sin(ang) + e[1] * math.cos(ang)])
    print('nose', ND)
    for o in ms:
        if o.type != 'MESH':
            continue
        M = np.array(o.matrix_world)
        I = np.linalg.inv(M)
        n = len(o.data.vertices)
        v = np.zeros(n * 3)
        o.data.vertices.foreach_get('co', v)
        v = v.reshape(-1, 3)
        w = v @ M[:3, :3].T + M[:3, 3]
        k = np.clip((w[:, 2] - z0) / (z1 - z0), 0, 1)
        k = k * k * (3 - 2 * k)
        a = k * ang
        d = w - ca
        x = d[:, 0] * np.cos(a) - d[:, 1] * np.sin(a)
        y = d[:, 0] * np.sin(a) + d[:, 1] * np.cos(a)
        w2 = np.stack([x + ca[0], y + ca[1], w[:, 2]], 1)
        if tilt:
            nd = ND
            pv = np.array([ca[0], ca[1], z0 + (z1 - z0) * 0.75])
            b = -k * tilt
            d = w2 - pv
            al = d[:, 0] * nd[0] + d[:, 1] * nd[1]
            al2 = al * np.cos(b) - d[:, 2] * np.sin(b)
            w2 = np.stack([w2[:, 0] + (al2 - al) * nd[0], w2[:, 1] + (al2 - al) * nd[1], pv[2] + al * np.sin(b) + d[:, 2] * np.cos(b)], 1)
        q = (w2 - M[:3, 3]) @ np.linalg.inv(M[:3, :3]).T
        o.data.vertices.foreach_set('co', q.reshape(-1))
        o.data.update()


def portrait():
    start('cloudy_vondelpark', 12, -7, 35)
    if want('bg'):
        back('portrait', 'cloudy_vondelpark', [(0.5, 0.5, 1), (0.5, 0.45, 2.2)], 1.6, (0.05, 0.8, 0.45, 0.99))
    p = CAM.at(0.55, 0.80, 1.83)
    h = -p[2]
    o = imp(G + '1100336a.glb')
    d, r = yawdir()
    e = place(o, (0, 0, 0), 0.74, rz=math.atan2(-p[0], p[1]) + sm('RZ') + 0.55)
    a, b = bounds(meshes([e]))
    hd = np.array([list(x.matrix_world @ v.co) for x in o if x.type == 'MESH' for v in x.data.vertices])
    top_ = hd[hd[:, 2] > 0.60].mean(0)
    print('head', top_)
    tgt = np.array(CAM.at(0.56, 0.36, 1.79))
    e.location = e.location + Vector(tgt - top_)
    bpy.context.view_layer.update()
    dog = meshes([e])
    z0 = bounds(dog)[0][2]
    print('dog bottom', z0)
    t = ph3('wooden_picnic_table')
    te = place(t, (0, 0, 0), 0.76, rz=math.atan2(d[1], d[0]))
    te.location = te.location + Vector((tgt[0], tgt[1], z0 - 0.76))
    bpy.context.view_layer.update()
    tb = meshes([te])
    a, b = bounds(tb)
    print('table', a, b)
    sub('head', tgt)
    if want('table'):
        out('portrait', 'table', 0, (0.5, 0.5, 1), tb)
    if want('dog'):
        f = furry(dog, **ELLA)
        out('portrait', 'dog', 0, (0.5, 0.5, 1), f)
        out('portrait', 'dog', 1, (0.56, 0.42, 2.1), f, 2160, 1440)
    if want('turn'):
        done = 0
        for nm, deg in (('dogb', float(os.environ.get('TW', '20'))), ('dogc', float(os.environ.get('TW', '20')) * 2)):
            twist(dog, (tgt[0], tgt[1], 0), math.radians(deg - done), z0 + 0.36, z0 + 0.56, math.radians(float(os.environ.get('TL', '13'))))
            done = deg
            bpy.context.view_layer.update()
            f = furry(dog, **ELLA)
            out('portrait', nm, 0, (0.5, 0.5, 1), f)
            out('portrait', nm, 1, (0.56, 0.42, 2.1), f, 2160, 1440)


def shown(name, mid):
    """what the image model starts from: the first tile of the empty place, with a tone curve. Returns how much brighter it was made for that"""
    import drawn

    d = np.load(f'{RS}{name}/bg_0.npz')
    c = d['dark'] if 'dark' in d else d['c']
    g = mid / np.exp(np.mean(np.log(np.clip(c @ np.array([0.2126, 0.7152, 0.0722], 'f4'), 1e-4, None))))
    path = f'{drawn.DRAWN}{name}-place.png'
    if not os.path.exists(path):  # the drawn pictures belong to this one
        os.makedirs(drawn.DRAWN, exist_ok=True)
        cv2.imwrite(path, cv2.resize(pano.tone(c, g), (1248, 832), interpolation=cv2.INTER_AREA)[..., ::-1])
    return float(g)


TABLE = (0.70, 0.33)  # its height and half its width, in m
STREET = (0.62, -0.24, 11)  # the lamp above this part of the street, just outside the picture. Like those of the cars, the shadows come towards us and a little to the right: where it is, and its distance


def cafe_parts(inside, stand, h):
    """table, chair and lantern as rods and discs, measured in the drawn picture of 1248 x 832 pixels. Returns those of the table and the chair, their feet, and those of the lantern"""
    x, y, z = stand
    spot = lambda u, v: inside(u / 1248, v / 832)
    foot = lambda u, v: np.array(CAM.ground(*spot(u, v), h))

    def upright(a, b):
        """a point of the picture on the wall that stands on the line from a to b"""
        n = np.cross(b - a, (0, 0, 1))

        def at(u, v):
            d = np.array(CAM.at(*spot(u, v), 1))
            return d * (a @ n) / (d @ n)

        return at

    stem = upright(np.array(stand), np.array(stand) + CAM.B[0])
    legs = [('rod', foot(u, v), stem(836, 655), 0.014) for u, v in ((755, 729), (829, 773), (897, 743), (881, 719))]
    table = [('disc', (x, y, z + TABLE[0]), TABLE[1]), ('rod', stem(837, 512), stem(836, 660), 0.028), ('rod', stem(800, 520), stem(828, 590), 0.01), ('rod', stem(872, 520), stem(844, 590), 0.01)]
    sides, ends = [], []
    for low, front, seat, up in (((962, 748), (1082, 722), (985, 605), (1085, 462)), ((895, 712), (1005, 698), (912, 590), (1002, 455))):
        a, b = foot(*low), foot(*front)
        at = upright(a, b)
        sides += [('rod', a, at(*up), 0.02), ('rod', b, at(*seat), 0.018)]
        ends.append(at)
    one, two = ends
    bars = [('rod', one(*a), two(*b), 0.017) for a, b in (((1080, 473), (1002, 463)), ((1075, 497), (995, 487)), ((1066, 526), (990, 515)))]
    seat = [('rod', one(975 + 15 * k, 598), two(902 + 19 * k, 581), 0.026) for k in range(6)]
    lamp = stem(843, 447)
    wide = 0.082
    post = lambda k: (lamp[0] + wide * math.cos(k), lamp[1] + wide * math.sin(k))
    lantern = [('rod', (*post(k), z + TABLE[0] + 0.02), (*post(k), lamp[2] + 0.08), 0.005) for k in np.arange(6) * math.pi / 3 + 0.35]
    lantern += [('disc', (lamp[0], lamp[1], lamp[2] + 0.085), 0.095), ('disc', (lamp[0], lamp[1], z + TABLE[0] + 0.03), 0.088)]
    return table + legs + sides + bars + seat, legs + sides, lantern


def candle(d, at, stand, parts, feet, lantern, colour=(1, 0.46, 0.13), power=8):
    """how many times as bright every pixel of a tile of the place gets from a candle at the point at. The table, the chair and the frame of the lantern throw their shadows in its light, and in that of the street lamp"""
    from shadows import near, reach

    H_, W_ = d['q'].shape
    h, w = H_ // 2, W_ // 2
    ray = np.stack(pano.view(None, CAM.B, CAM.f0, w, h, rect(d['t']), rays=True), -1)
    q = cv2.resize(d['q'], (w, h), interpolation=cv2.INTER_AREA)
    flat = np.maximum(ray[..., 2] / stand[2], 1e-4)  # 1 / distance of the level ground: exact, where the estimate says that there is ground
    q = np.where(np.abs(q / flat - 1) < 0.22, flat, q)
    p = (ray / q[..., None]).reshape(-1, 3)
    far = ((p - np.array(at, 'f4')) ** 2).sum(-1)
    lit, street, dark = [np.full(len(p), v, 'f4') for v in (1, 1, 0)]
    m = far < 14**2
    lit[m] = reach(p[m], at, (0.008, 0.008, 0.018), parts + lantern)
    lit = 0.05 + 0.95 * lit  # glass, table top and wall send a little of it round the corner
    m = far < 5**2
    street[m] = reach(p[m], CAM.at(*STREET), (0.12, 0.12, 0.12), parts + [('rod', (at[0], at[1], stand[2] + TABLE[0]), at + np.array([0, 0, 0.12]), 0.085)])
    dark[m] = near(p[m], feet)
    under = np.exp(-(((p[:, 2] - stand[2]) / 0.25) ** 2) - ((p[:, 0] - stand[0]) ** 2 + (p[:, 1] - stand[1]) ** 2) / 0.36**2)
    dim = (0.28 + 0.72 * street) * (1 - 0.3 * under) * (1 - 0.6 * dark)
    big = lambda v: cv2.resize(cv2.GaussianBlur(v.reshape(h, w), (0, 0), 0.7), (W_, H_), interpolation=cv2.INTER_LINEAR)
    return (big(dim)[..., None] + big(power / (far + 0.5) * lit * (1 - 0.5 * dark))[..., None] * np.array(colour, 'f4')).astype('f4')


def on_table(flame, stand, inside, lantern):
    """the lantern's own shadows on the table top, as dim for drawn.layer(): the foot of it, its frame in the candle light, and all of it in the light of the street lamp"""
    from shadows import reach

    def dim(t, w, h):
        ray = np.stack(pano.view(None, CAM.B, CAM.f0, w, h, rect(t), rays=True), -1)
        top = stand[2] + TABLE[0]
        k = top / np.minimum(ray[..., 2], -1e-4)
        p = (ray * k[..., None]).astype('f4')
        off = np.hypot(p[..., 0] - stand[0], p[..., 1] - stand[1])
        U, V = np.meshgrid(t[0] + ((np.arange(w) + 0.5) / w - 0.5) / t[2], t[1] + ((np.arange(h) + 0.5) / h - 0.5) / t[2])
        a, b = inside(808 / 1248, 0.5)[0], inside(878 / 1248, 0.5)[0]
        x = (U - (a + b) / 2) / ((b - a) / 2)
        foot = inside(0.5, 496 / 832)[1] + np.sqrt(np.clip(1 - x * x, 0, 1)) * (inside(0.5, 7 / 832)[1] - inside(0.5, 0)[1])
        m = (off < TABLE[1] * 0.97) & ~((np.abs(x) < 1) & (V < foot)) & (ray[..., 2] < 0)
        o = np.ones((h, w), 'f4')
        q = p[m]
        gap = np.hypot(q[:, 0] - flame[0], q[:, 1] - flame[1])
        body = [('rod', (flame[0], flame[1], top + 0.02), np.array(flame) + [0, 0, 0.12], 0.085)]
        o[m] = (0.45 + 0.55 * reach(q, flame, (0.008, 0.008, 0.018), lantern)) * (0.7 + 0.3 * reach(q, CAM.at(*STREET), (0.12, 0.12, 0.12), body)) * (1 - 0.55 * np.exp(-np.maximum(gap - 0.095, 0) / 0.02))
        return cv2.GaussianBlur(o, (0, 0), w * t[2] / 5000)

    return dim


def night():
    """a street after dark. The table with the lantern is drawn, see drawn.py, and made smaller here until it stands on the pavement. The street stays the panorama, and the candle shines on it"""
    import drawn

    start('cobblestone_street_night', 78, -1, 24, st=1)
    h = 1.6
    if want('bg'):
        back('night', 'cobblestone_street_night', [(0.5, 0.5, 1), (0.5, 0.5, 2.2), (0.7727, 0.62, 2.2)], h, (0.35, 0.75, 0.75, 0.99), w=2160, hh=1440, ss=1, big='24k')
    g = shown('night', 0.075)
    if want('lantern'):
        size, foot = 0.57, (0.85, 0.842)
        t = drawn.put((0.66, 0.88), foot, size)
        inside = lambda x, y: (t[0] + (x - 0.5) * size, t[1] + (y - 0.5) * size)
        stand = np.array(CAM.ground(*foot, h))
        lantern = inside(0.677, 0.56)
        flame = np.array(CAM.at(*inside(845 / 1248, 447 / 832), CAM.uvz(stand)[2]))
        sub('lantern', flame)
        parts, feet, frame = cafe_parts(inside, stand, h)
        for k in range(3):
            d = dict(np.load(f'{RS}night/bg_{k}.npz'))
            d.setdefault('dark', d['c'])  # without the candle, for the next time
            d['c'] = (d['dark'] * candle(d, flame, stand, parts, feet, frame)).astype('f4')
            np.savez(f'{RS}night/bg_{k}.npz', **d)
            if k == 0:
                place = d['dark'], d['q']
        close = 'cafe-walk-close', (*inside(0.53 + 0.5 / 2.6, 0.35 + 0.5 / 2.6), 2.6 / size)
        shade = drawn.shadow('cafe-walk', place[0] * g, t, most=0)
        drawn.layer('night', 'lantern', [('cafe-walk', t), close], place, SUBS['lantern'][2], lantern, body=0.4, shade=shade, close=[close], gain=1 / g, shine=3, alike=40, grow=1.4, dim=on_table(flame, stand, inside, frame))


def birthday():
    start('christmas_photo_studio_01', 35, -9, 30, st=1)
    h = 0.34
    if want('bg'):
        back('birthday', 'christmas_photo_studio_01', [(0.5, 0.5, 1), (0.55, 0.42, 2.2)], 1.5, (0.2, 0.8, 0.7, 0.99))
    top = slab(texmat('w', 'wood_table_001', 1.4), h, 0.2, 1.38, 1.7)
    p = onplane(0.31, 0.98, h)
    ck = stand(ph3('strawberry_chocolate_cake'), p, 0.085)
    rad = 0.10
    cand = set()
    cols = [(0.85, 0.2, 0.25), (0.95, 0.8, 0.3), (0.25, 0.5, 0.75), (0.9, 0.9, 0.88), (0.4, 0.65, 0.4)]
    for i in range(5):
        a = i * 2 * math.pi / 5 + 0.5
        x = np.array(p) + [math.cos(a) * 0.052, math.sin(a) * 0.052, 0.07]
        c = cyl('c', tuple(x + [0, 0, 0.033]), 0.0032, 0.075, mat('c', cols[i], 0.4), v=16)
        cand |= {c, flame(tuple(x + [0, 0, 0.073]), 0.022, st=70)}
    plate = cyl('plate', (p[0], p[1], p[2] + 0.004), 0.155, 0.008, mat('pl', (0.9, 0.89, 0.86), 0.15))
    sub('cake', np.array(p) + [0, 0, 0.045])
    sub('candles', np.array(p) + [0, 0, 0.155])
    g = CAM.at(0.60, 0.40, 1.645)
    T = imp(G + '6d523d60.glb')
    [
        setattr(n, 'image', bpy.data.images.load(S + '/bear.png'))
        for m in bpy.data.materials
        if m.node_tree
        for n in m.node_tree.nodes
        if n.type == 'TEX_IMAGE' and n.image and n.image.size[0] == 1024 and m.name.startswith('Material0')
    ]
    e = place(T, (0, 0, 0), 0.60, rz=math.atan2(-g[0], g[1]) + sm('RZ') + 4.0)
    e.location = e.location + Vector((g[0], g[1], g[2] - 0.46))
    bpy.context.view_layer.update()
    ted = meshes([e])
    sub('guest', g)
    print('ted', bounds(ted))
    q = onplane(0.83, 1.18, h)
    cu = cupset(q, rz=1.2)
    if want('guest'):
        out('birthday', 'guest', 0, (0.5, 0.5, 1), ted)
        out('birthday', 'guest', 1, (0.6, 0.44, 2.2), ted)
    if want('cake'):
        out('birthday', 'cake', 0, (0.5, 0.5, 1), {top, plate} | ck | cand | cu)
        out('birthday', 'cake', 1, (0.36, 0.68, 2.0), {top, plate} | ck | cand | cu)


def window():
    start('lythwood_room', 40, -7, 30, st=1)
    h = 0.33
    if want('bg'):
        back('window', 'lythwood_room', [(0.5, 0.5, 1), (0.5, 0.45, 2.0)], 1.5, (0.3, 0.7, 0.95, 0.99))
    top = slab(texmat('w', 'weathered_brown_planks', 1.5), h, 0.2, 1.5, 1.9)
    p = onplane(0.665, 1.03, h)
    pl = stand(ph3('potted_plant_02'), p, 0.42, rz=0.3)
    sub('plant', np.array(p) + [0, 0, 0.29])
    q = onplane(0.25, 0.93, h)
    cu = cupset(q, rz=2.2)
    sub('cup', np.array(q) + [0, 0, 0.045])
    if want('table'):
        out('window', 'table', 0, (0.5, 0.5, 1), {top})
    if want('plant'):
        out('window', 'plant', 0, (0.5, 0.5, 1), pl)
        out('window', 'plant', 1, (0.64, 0.42, 2.0), pl)
    if want('cup'):
        out('window', 'cup', 0, (0.5, 0.5, 1), cu)
        out('window', 'cup', 1, (0.27, 0.72, 2.2), cu)


def living():
    """only the place, by day: the other half of the room in lounge(). A level camera keeps the walls upright"""
    start('lythwood_lounge', 48, 0, 10)
    # what one sees through the doors and through the window on the left: left, top, right, bottom
    panes = ((0.4868, 0.438, 0.5645, 0.605), (0.5745, 0.434, 0.6012, 0.62), (0.6108, 0.438, 0.6688, 0.605), (0.0197, 0.323, 0.06, 0.637), (0.0097, 0.658, 0.06, 0.713))
    whole = []

    def outside(k, t, q, v):
        """the estimate takes the glass for a wall, so the garden gets its distance here"""
        h, w = q.shape
        if k == 0:
            whole.append(q)
        else:  # back() has fitted this tile to distances that were already corrected, so fit it again to the first estimate
            x0, y0, x1, y1 = rect(t)
            part = cv2.resize(whole[0][int(y0 * h) : int(y1 * h), int(x0 * w) : int(x1 * w)], (w, h))
            x, y = q.ravel()[::37].astype('f8'), part.ravel()[::37].astype('f8')
            for _ in range(6):
                A = np.polyfit(x, y, 1)
                e = np.abs(np.polyval(A, x) - y)
                x, y = x[e <= np.percentile(e, 85)], y[e <= np.percentile(e, 85)]
            q = np.polyval(A, q)
        U, V = np.meshgrid(t[0] + ((np.arange(w) + 0.5) / w - 0.5) / t[2], t[1] + ((np.arange(h) + 0.5) / h - 0.5) / t[2])
        glass = sum((U > a) & (U < c) & (V > b) & (V < d) for a, b, c, d in panes) > 0
        curtain = (U > 0.0567 - 0.0197 * (V - 0.32)) & (U < 0.2)
        chair = (U > 0.45) & (U < 0.53) & (V > 0.553) & ((q > 1 / 6.35) | (U < 0.525))
        far = np.clip((V - 0.5) * 23.3 / 1.5 / CAM.f0 / 1.7, 1 / 60, 1)  # the lawn, a little lower than the floor
        return np.where(glass & ~curtain & ~chair, far, q).astype('f4')

    back('living', 'lythwood_lounge', [(0.5, 0.5, 1), (0.286, 0.58, 1.75), (0.5, 0.58, 1.75), (0.714, 0.58, 1.75)], 1.5, (0.36, 0.86, 0.66, 0.99), w=2430, hh=1620, fix=outside)
    d = np.load(RS + 'living/bg_0.npz')
    q, light = d['q'], d['c'] @ np.array([0.2126, 0.7152, 0.0722], 'f4')
    for n, u, v in (('sofa', 0.262, 0.64), ('cushion', 0.33, 0.622), ('chairs', 0.88, 0.585), ('chess', 0.749, 0.612), ('garden', 0.64, 0.57), ('couch', 0.76, 0.75), ('lamp', 0.625, 0.375)):
        j, i = int(v * q.shape[0]), int(u * q.shape[1])
        print('SUB', n, u, v, 'z', round(1 / float(q[j, i]), 2), 'light', float(np.log2(light[j - 12 : j + 13, i - 12 : i + 13].mean())))


def drift(p, size=5, amp=0.012, seed=3):
    """trodden snow as a shadow catcher: slightly uneven, so that paws sink into it with a ragged edge"""
    n = 420
    rs = np.random.RandomState(seed)
    z = sum(a * (lambda x: x / x.std())(cv2.GaussianBlur(rs.randn(n, n), (0, 0), s)) for a, s in ((0.25, 1.2), (0.5, 3), (0.6, 9)))
    m = mat('drift', SNOW, 1, spec=0)
    x = np.linspace(-size / 2, size / 2, n)
    v = [(p[0] + x[j], p[1] + x[i], p[2] + amp * z[i, j]) for i in range(n) for j in range(n)]
    o = mesh('drift', v, [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(n - 1) for j in range(n - 1)], m, True)
    o.is_shadow_catcher = True
    return o


def pads(ms, every=0.0075, r=0.0062, seed=5):
    """snow lying on a small tree: soft ridges along the upper side of its twigs, melted into one surface"""
    rs = np.random.RandomState(seed)
    P = []
    for o in ms:
        n = len(o.data.polygons)
        c = np.empty(n * 3)
        o.data.polygons.foreach_get('center', c)
        M = np.array(o.matrix_world)
        P.append(c.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3])
    P = np.concatenate(P)
    P = P[P[:, 2] > P[:, 2].max() - 0.45]
    # needles stand around their twig, so the middle of a small cube full of them lies on the twig
    _, k, n = np.unique(np.round(P / every).astype(int), axis=0, return_inverse=True, return_counts=True)
    k = k.ravel()
    C = np.stack([np.bincount(k, P[:, i]) / n for i in range(3)], 1)[n > np.percentile(n, 60)]
    top = {}
    for q in C:  # snow falls from above: in every column only the highest place, or two when there is room between them
        key = tuple(np.round(q / [every, every, 0.09]).astype(int))
        if key not in top or q[2] > top[key][2]:
            top[key] = q
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1)
    s = bpy.context.object
    sv = np.array([list(x.co) for x in s.data.vertices])
    sf = np.array([tuple(p.vertices) for p in s.data.polygons])
    bpy.data.objects.remove(s)
    v = []
    f = []
    for i, q in enumerate(top.values()):
        lump = 0.5 + 0.5 * math.sin(q[0] * 75 + q[1] * 55 + q[2] * 45)  # thick here, thin there
        if lump < 0.18:
            continue
        g = r * (0.6 + 0.8 * lump) * rs.uniform(0.85, 1.15)
        v.append(sv * [g, g, g * 0.75] + q + [0, 0, g * 0.45])
        f.append(sf + len(sv) * len(f))
    m = mat('pads', SNOW, 0.9, spec=0.2)
    n = m.node_tree
    t = n.nodes.new('ShaderNodeBsdfTranslucent')  # light passes through thin snow, so its shadow side is not grey
    t.inputs[0].default_value = (*SNOW, 1)
    x = n.nodes.new('ShaderNodeMixShader')
    x.inputs[0].default_value = 0.45
    n.links.new(n.nodes['Principled BSDF'].outputs[0], x.inputs[1])
    n.links.new(t.outputs[0], x.inputs[2])
    n.links.new(x.outputs[0], next(q for q in n.nodes if q.type == 'OUTPUT_MATERIAL').inputs[0])
    o = mesh('pads', np.concatenate(v).tolist(), np.concatenate(f).tolist(), m, True)
    d = o.modifiers.new('r', 'REMESH')
    d.mode = 'VOXEL'
    d.voxel_size = 0.0014
    d.use_smooth_shade = True
    d = o.modifiers.new('s', 'SMOOTH')
    d.iterations = 5
    x = bpy.data.textures.new('crumbs', 'CLOUDS')
    x.noise_scale = 0.007
    x.noise_depth = 3
    d = o.modifiers.new('d', 'DISPLACE')
    d.texture = x
    d.texture_coords = 'GLOBAL'
    d.strength = 0.0045
    print('pads', len(f), 'of', len(top))
    return o


def snow():
    """Tibu on a trodden path in the snow, seen from the height of his eyes, so that the forest stands behind his head"""
    from husky import husky

    view = ('snowy_forest_path_01', -30.5, -4.5, 35)
    start(*view)
    h = 0.62
    p = onplane(0.30, 3.2, h)
    if want('bg'):
        back('snow', view[0], [(0.5, 0.5, 1), (0.42, 0.42, 2.2)], h, (0.2, 0.55, 0.55, 0.99), lane=(0.245, 0.31, 0.33, 0.99, 0.08))
    if want('near'):  # the tip of a small fir that stands deep in the snow
        o = ph3('fir_sapling')
        q = [x for x in o if x.type == 'MESH' and x.name.startswith('fir_sapling_b')]
        [bpy.data.objects.remove(x) for x in o if x not in q]
        n = CAM.at(0.91, 0.64, 1.05)
        f = stand(q, (n[0], n[1], n[2] - 0.95), 0.95)
        out('snow', 'near', 0, (0.5, 0.5, 1), f | {pads(f)})
        start(*view)
    if want('dog'):
        m = husky((p[0], p[1], p[2] - 0.02), math.atan2(-p[0], p[1]) + math.pi + 3.65, lit=True)
        c = drift(p, 3)
        V = np.array([list(x.matrix_world @ v.co) for x in m for v in x.data.vertices])
        z0 = V[:, 2].min()
        hd = V[V[:, 2] > z0 + 0.6].mean(0)
        done = 0
        for n, deg in (('dog', 32), ('dogb', 16), ('dogc', 0)):  # from the forest to us. The last pose is the look: the trainer counts on that order
            twist(m, (hd[0], hd[1], 0), math.radians(deg - done), z0 + 0.42, z0 + 0.57, 0 if done else math.radians(14))
            done = deg
            bpy.context.view_layer.update()
            f = furry(m, **HUSKY)
            for k, t in enumerate([(0.5, 0.5, 1), (0.33, 0.375, 2.6)]):
                out('snow', n, k, t, f | {c})


def bike():
    """a courier rides past, across the picture, on a street in Rome. The street lies level in the picture, so he keeps his distance while the trainer moves him along"""
    from cyclist import cyclist

    view = ('vatican_road', -31, -11, 18)
    start(*view)
    h = 2.5  # the panorama stood on steps: the wheels of the grey car, 2.39 m apart, give its height above the road
    p = CAM.ground(0.302, 0.787, h)

    def finish(k, t, q, v):
        # the ground can be read off as far as 25 m. The houses behind it begin at about 40 m
        q = q - np.clip((1 / 22 - q) / (1 / 22 - 1 / 25.3), 0, 1).astype('f4') * (1 / 25.3 - 1 / 40)
        # number plates are nobody's business
        for x, y, w, e in ((0.071, 0.586, 0.017, 0.016), (0.873, 0.5845, 0.021, 0.017)):
            x, y = [int(((a - b) * t[2] + 0.5) * n) for a, b, n in ((x, t[0], v.shape[1]), (y, t[1], v.shape[0]))]
            w, e = int(w * t[2] * v.shape[1]), int(e * t[2] * v.shape[0])
            if x > w and y > e and x < v.shape[1] - w and y < v.shape[0] - e:
                part = v[y - e : y + e, x - w : x + w]
                part[:] = cv2.GaussianBlur(part, (0, 0), w * 0.16)
        return q

    if want('bg'):
        back('bike', view[0], [(0.5, 0.5, 1), (0.362, 0.63, 1.9)], h, (0.1, 0.7, 0.9, 0.99), lane=(0.235, 0.37, 0.235, 0.99, 0.02), fix=finish)
    if not (want('cyclist') or want('wheels') or want('shadow')):
        return
    bike_, spokes, rounds, axles = cyclist(p, yawdir()[1])
    ground_ = catcher(-h, 7, p[:2])
    for w in axles:  # for wheels in src/content/scenes.js
        c, a, b = [np.array(CAM.uvz(q)[:2]) for q in w]
        print('WHEEL', [round(float(x), 4) for x in (*c, *(a - c), *(b - c))])
    sub('hub', axles[0][0])
    whole, close_, upper = (0.5, 0.5, 1), (0.305, 0.63, 2.75), (0.32, 0.555, 4.8)
    if want('shadow'):
        out('bike', 'shadow', 0, (0.32, 0.685, 1.6), {ground_})
    bpy.data.objects.remove(ground_)
    if want('wheels'):  # without the bike: a brake leaves a black spot on the tyre, and that would turn with the wheel
        for o in bike_:
            o.hide_render = True
        for k, t in enumerate([whole, close_]):
            out('bike', 'wheels', k, t, spokes | rounds)
        for o in bike_:
            o.hide_render = False
    if want('cyclist'):
        for o in rounds:  # tyres and hubs hide the far side of the frame, and are drawn by the layer below
            o.is_holdout = True
        for k, t in enumerate([whole, close_, upper]):
            out('bike', 'cyclist', k, t, bike_ | rounds)


def stars():
    """the Milky Way over a rocky hill in Namaqualand. The sky is cut off along the horizon, because it turns while the land stands still"""
    from skyline import calm_sky, cut, heal

    view = ('rogland_clear_night', 18, 30, 10)
    start(*view)
    h = 0.8  # a low tripod: the panorama stood at about twice that, so everything comes nearer by half
    if want('bg'):
        back('stars', view[0], [(0.5, 0.5, 1)], h, (0.3, 0.955, 0.72, 0.995))
        far = np.load(RS + 'stars/bg_0.npz')['q']
        p = pano.load(view[0])
        # two satellites and a meteor
        lines = [(0.022, 0.5, 0.036, 0.537), (0.586, 0.7115, 0.6045, 0.7205), (0.549, 0.746, 0.5615, 0.734), (0.602, 0.7905, 0.6185, 0.7775)]
        half = lambda x: cv2.resize(x, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)

        def look(t, w=W * 2):  # twice as fine as the picture will be
            return pano.view(p, CAM.B, CAM.f0, w, w * 2 // 3, rect(t), ss=2 if t[2] > 5 else 1)

        def land(k, t, v):
            sky, ground_, a = cut(v)
            a = half(a)
            y, x = np.mgrid[0 : a.shape[0], 0 : a.shape[1]].astype('f4') + 0.5
            u, v_ = (x / a.shape[1] - 0.5) / t[2] + t[0], (y / a.shape[0] - 0.5) / t[2] + t[1]
            q = cv2.remap(far, u * far.shape[1] - 0.5, v_ * far.shape[0] - 0.5, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            np.savez(f'{RS}stars/land_{k}.npz', c=half(ground_) * a[..., None], a=a, q=np.maximum(q, 1 / 400), t=np.array(t))
            return sky

        whole = (0.5, 0.5, 1)
        v = look(whole)
        sky = [(whole, 0.1, land(0, whole, heal(v, [np.array(l) * (W * 2, H * 2, W * 2, H * 2) for l in lines], 9)))]
        t = (0.5, 0.772, 2.2)
        land(1, t, look(t))
        sky += [(t, n, look(t, w)) for t, n, w in (((0.47, 0.31, 2), 0.14, W * 2), ((0.6026, 0.2561, 9), 0.1, W))]
        for k, (t, noise, v) in enumerate(sky):
            v = calm_sky(half(v), noise)
            np.savez(f'{RS}stars/bg_{k}.npz', c=v, q=np.full(v.shape[:2], 1 / 9000, 'f4'), t=np.array(t))
    if want('tree'):
        d, r = yawdir()
        p = d * 1.5 + r * 1.32 - np.array([0, 0, h])
        tree = stand(ph3('quiver_tree_01'), p, 2.72, rz=sm('RZ'))
        lo, hi = bounds(tree)
        sub('crown', (p[0], p[1], hi[2] - 0.35))
        sub('top', (p[0], p[1], hi[2]))
        sub('trunk', (p[0], p[1], 0.2))
        for k, t in enumerate([(0.5, 0.5, 1), (0.78, 0.6, 2.2)]):
            out('stars', 'tree', k, t, tree)


def gull(phase, p, yaw, span=1.35, pitch=12, bank=0):
    """the scanned gull at one moment (0..1) of a wing beat. Its nose points along yaw (0 = away from the camera, pi/2 = to the right)"""
    o = imp(G + 'f3fa166f.glb')
    bpy.context.view_layer.update()
    f = 2 * math.pi * phase
    d1 = math.radians(-24 + 30 * math.cos(f))
    d2 = math.radians(-6 + 26 * math.cos(f - 0.9))
    ms = [x for x in o if x.type == 'MESH']
    ss = lambda x, l, h: (lambda q: q * q * (3 - 2 * q))(np.clip((x - l) / (h - l), 0, 1))
    for x in ms:
        n = len(x.data.vertices)
        v = np.empty(n * 3, 'f4')
        x.data.vertices.foreach_get('co', v)
        M = np.array(x.matrix_world)
        P = np.c_[v.reshape(-1, 3), np.ones(n)] @ M.T
        P = P[:, :3]
        if 'feet' in x.name:
            t_ = math.radians(62)
            y, z = P[:, 1] - 0.3, P[:, 2] + 2.5
            P[:, 1] = 0.6 + y * math.cos(t_) - z * math.sin(t_)
            P[:, 2] = -2.7 + (y * math.sin(t_) + z * math.cos(t_)) * 0.9
        elif 'wing' in x.name or 'feeather' in x.name:
            s = np.sign(P[:, 0])
            r = np.abs(P[:, 0])
            z = P[:, 2].copy()
            w2 = ss(r, 6, 9) * d2
            X, Z = r - 7, z - 3.2
            r2 = np.where(r > 6, 7 + X * np.cos(w2) - Z * np.sin(w2), r)
            z2 = np.where(r > 6, 3.2 + X * np.sin(w2) + Z * np.cos(w2), z)
            w1 = ss(r, 1.0, 3.2) * d1
            X, Z = r2 - 1.3, z2 - 0.2
            r3 = 1.3 + X * np.cos(w1) - Z * np.sin(w1)
            z3 = 0.2 + X * np.sin(w1) + Z * np.cos(w1)
            k = r > 1.0
            P[k, 0] = (s * r3)[k]
            P[k, 2] = z3[k]
        x.parent = None
        x.matrix_world = __import__('mathutils').Matrix.Identity(4)
        x.data.vertices.foreach_set('co', P.astype('f4').ravel())
        x.data.update()
        for q in x.data.polygons:
            q.use_smooth = True
    e = link(bpy.data.objects.new('gull', None))
    [setattr(x, 'parent', e) for x in ms]
    d, r = yawdir()
    k = span / 29.6
    e.scale = (k,) * 3
    h = d * math.cos(yaw) + r * math.sin(yaw)
    e.rotation_mode = 'XYZ'
    e.rotation_euler = (math.radians(pitch), math.radians(bank), math.atan2(h[0], -h[1]))
    e.location = (0, 0, 0)
    bpy.context.view_layer.update()
    eye = np.array(e.matrix_world @ Vector((0.5, -4.85, 0.6)))
    e.location = Vector(np.array(p) - eye)
    bpy.context.view_layer.update()
    return set(ms)


def fox():
    start('simons_town_harbour', 75, 4, 50, st=1)
    y = math.radians(68)
    if want('bg'):
        back(
            'fox',
            'simons_town_harbour',
            [(0.5, 0.5, 1), (0.58, 0.5, 2.0)],
            3.0,
            (0.3, 0.7, 0.93, 0.99),
            anch=[(0.5, 0.06, 1e4), (0.1, 0.95, 42)],
        )
    p = np.array(CAM.at(0.70, 0.42, 7.9))
    sub('gull', p)
    if want('gull'):
        for i, ph_ in enumerate(eval(os.environ.get('PH', '(.08,.62,.36)'))):
            g = gull(ph_, p, y)
            out('fox', 'gull%s' % ('' if i == 0 else 'abcdef'[i]), 0, (0.5, 0.5, 1), g)
            out('fox', 'gull%s' % ('' if i == 0 else 'abcdef'[i]), 1, (0.62, 0.44, 2.2), g, 2160, 1440)
            [bpy.data.objects.remove(o) for o in g]
    if want('near'):
        n = CAM.at(0.15, 1.0, 1.8)
        lb = ph3('lifebuoy')
        e = place(lb, (0, 0, 0), 0.52, rz=math.atan2(-n[0], n[1]) + 0.25)
        a_, b_ = bounds(meshes([e]))
        e.location = e.location + Vector(np.array(n) - (a_ + b_) / 2)
        bpy.context.view_layer.update()
        out('fox', 'near', 0, (0.5, 0.5, 1), meshes([e]))


def flaps():
    """sprites for the game: eight moments of the wing beat from the side and from the front, lit by the harbour"""
    for v, y in (('side', math.pi / 2), ('front', math.pi * 0.93)):
        for i in range(8):
            start('simons_town_harbour', 215, 2, 50)
            p = np.array(CAM.at(0.5, 0.5, 3.7))
            g = gull(i / 8, p, y, pitch=10 if v == 'side' else 4)
            a_, b_ = bounds(g)
            c = (a_ + b_) / 2
            out(
                'flaps',
                v + str(i),
                0,
                (CAM.uvz(p)[0] - (0.03 if v == 'side' else 0), 0.42 if v == 'side' else 0.5, 1.12 if v == 'side' else 1.18),
                g,
                480,
                360,
            )


def sea():
    start('lake_pier', 35, -2, 24, st=1)
    if want('bg'):
        back('sea', 'lake_pier', [(0.5, 0.5, 1)], 2.6, (0.55, 0.8, 0.75, 0.99))


def harbour():
    folder = RS + 'harbour/'
    os.makedirs(folder, exist_ok=True)
    if want('bg'):
        quay.place(folder, depth.est)
    if not want('rail'):
        return
    start('golden_bay', quay.YAW, 0, quay.F0, rise=quay.RISE)
    at = lambda x, y: CAM.ground(x / quay.W, y / quay.H, quay.TOP)
    p = np.array(at(1000, 3350))
    along = np.array(at(1960, quay.edge(1960))) - np.array(at(0, quay.edge(0)))
    turn = math.atan2(along[1], along[0])
    # binoculars, put down on their large ends
    o = ph3('vintage_binocular')
    e = place(o, (0, 0, 0), 0.062)
    e.rotation_euler = (math.radians(90), 0, 0)
    bpy.context.view_layer.update()
    g = link(bpy.data.objects.new('turn', None))
    e.parent = g
    g.rotation_euler = (0, 0, turn + float(os.environ.get('RZ', '0.8')))
    bpy.context.view_layer.update()
    ms = meshes([g])
    a, b = bounds(ms)
    g.location = Vector((p[0] - (a[0] + b[0]) / 2, p[1] - (a[1] + b[1]) / 2, p[2] - a[2]))
    bpy.context.view_layer.update()
    a, b = bounds(ms)
    print('binoculars', (b - a).round(3))
    sub('glass', (a + b) / 2)
    # only the upper side of the rail takes their shadow
    c = mesh('top', [at(-900, quay.edge(-900)), at(2300, quay.edge(2300)), at(1500, 2905 + 0.655 * 1500), at(-900, 2905 - 0.655 * 900)], [(0, 1, 2, 3)])
    c.is_shadow_catcher = True
    from pictures import load

    for k, t in enumerate(quay.RAIL):
        out('harbour', 'glass', k, t[:3], ms | {c}, t[3], t[3] * 2 // 3)
    quay.join(folder, load)


def wet(o, dark, rough):
    """a darker and smoother surface: stones and plants in the spray of a waterfall"""
    for l in o.material_slots:
        if l.material.get('wet'):  # shared by several objects
            continue
        l.material['wet'] = 1
        n = l.material.node_tree
        b = next(v for v in n.nodes if v.type == 'BSDF_PRINCIPLED')
        c = b.inputs['Base Color']
        if c.is_linked:
            m = n.nodes.new('ShaderNodeMix')
            m.data_type = 'RGBA'
            m.blend_type = 'MULTIPLY'
            m.inputs[0].default_value = 1
            m.inputs[7].default_value = (dark, dark, dark, 1) if np.isscalar(dark) else (*dark, 1)
            n.links.new(c.links[0].from_socket, m.inputs[6])
            n.links.new(m.outputs[2], c)
        if rough is not None:
            for k in list(b.inputs['Roughness'].links):
                n.links.remove(k)
            b.inputs['Roughness'].default_value = rough


def studio(name):
    """the painter's studio: a view of the panorama with distances taken from the sizes of things, because nothing in it shows level ground"""
    lower = -CAM.rise
    w, h = int(2160 * Q), int(1440 * Q)
    v = pano.view(pano.load('artist_workshop'), CAM.B, CAM.f0, w, h, (0, lower, 1, 1 + lower), ss=1)
    L = v @ np.array([0.2126, 0.7152, 0.0722], 'f4')
    d = depth.est(pano.tone(v, 0.17 / np.exp(np.mean(np.log(np.clip(L, 1e-4, None))))), 770)
    known = [(0.49, 0.62, 1.9), (0.76, 0.12, 3.6), (0.05, 0.4, 3.4)]  # the big frame, and two pictures on the wall
    at = [(float(np.median(d[int(y * h) - 4 : int(y * h) + 5, int(x * w) - 4 : int(x * w) + 5])), 1 / z) for x, y, z in known]
    A = np.polyfit(*zip(*at), 1)
    print('distances', [(k[2], round(1 / float(np.polyval(A, a)), 2)) for k, (a, _) in zip(known, at)])
    # the workbench hides everything nearer than its far end
    q = np.clip(np.polyval(A, d), 0.2, 1 / 2.45).astype('f4')
    os.makedirs(RS + name, exist_ok=True)
    np.savez(f'{RS}{name}/bg_0.npz', c=v, q=q, t=np.array((0.5, 0.5, 1)))


def lion():
    """a bronze lion's head on the workbench of a painter, in the light of a window on the left"""
    start('artist_workshop', 136, 0, 24, rise=-0.1)  # a level camera, so the frames on the wall stay upright
    if want('bg'):
        studio('lion')
    h = 0.4
    top = slab(texmat('w', 'weathered_brown_planks', 1.2), h, 0.6, 2.4, 3.6)
    p = onplane(0.45, 1.4, h)  # it looks to the left, so there is room on that side
    head = stand(ph3('lion_head', '4k'), p, 0.436, rz=-0.68)
    q = onplane(0.8, 1.9, h)
    horse = stand(ph3('horse_statue_01', '4k'), q, 0.22, rz=0.3)
    for n, o in (('lion', head), ('horse', horse)):
        a, b = bounds(o)
        sub(n, (a + b) / 2)
    if want('bench'):
        out('lion', 'bench', 0, (0.5, 0.5, 1), {top})
        out('lion', 'bench', 1, (0.5, 0.8, 1.9), {top})
    if want('horse'):
        out('lion', 'horse', 0, (0.5, 0.5, 1), horse)
        u, v, _ = SUBS['horse']
        out('lion', 'horse', 1, (u, v, 3.8), horse)
    if want('lion'):
        out('lion', 'lion', 0, (0.5, 0.5, 1), head)
        u, v, _ = SUBS['lion']
        out('lion', 'lion', 1, (u, v, 1.75), head)
        out('lion', 'lion', 2, (0.46, 0.53, 3.3), head, 1800, 1200)  # around the frame that a portrait lens begins with


def ukulele():
    """a ukulele on a stage, under a spotlight"""
    from theater import ukulele

    ukulele()


def falls():
    """a waterfall in the shade, seen over a mossy stone with a fern"""
    folder = RS + 'falls/'
    os.makedirs(folder, exist_ok=True)
    if want('bg'):
        cascade.place(folder, depth.est)
    if not want('near'):
        return
    start('blue_grotto', cascade.YAW, 0, cascade.F0, st=0.38, rise=cascade.RISE)
    from mathutils.bvhtree import BVHTree

    top = np.array(CAM.at(0.94, 0.865, 1.75))
    o = ph3('rock_moss_set_02')
    rock = next(v for v in o if v.name.endswith('rock13'))
    [bpy.data.objects.remove(v) for v in o if v != rock]
    rock.location = (0, 0, 0)
    e = place([rock], (0, 0, 0), 0.9, rz=0.6)
    a, b = bounds(meshes([e]))
    e.location = e.location + Vector((top[0] - (a[0] + b[0]) / 2, top[1] - (a[1] + b[1]) / 2, top[2] - b[2]))
    bpy.context.view_layer.update()
    wet(rock, (0.40, 0.40, 0.36), 0.5)
    ms = meshes([e])
    tree = BVHTree.FromObject(rock, bpy.context.evaluated_depsgraph_get())
    inv = rock.matrix_world.inverted()
    r, u, f = CAM.B
    # moss in cushions, thickest at the edges of the stone
    l = [v for v in ph3('moss_01') if v.type == 'MESH']
    [wet(v, (1.1, 1.25, 1.1), None) for v in l]
    rng = np.random.default_rng(3)
    middle = [(-0.12, 0.08, 0.13), (0.12, 0.1, 0.1), (0.05, -0.13, 0.12), (0.3, -0.05, 0.09), (-0.3, 0.0, 0.07), (0.38, 0.2, 0.14), (0.27, -0.3, 0.1), (-0.05, 0.3, 0.12)]
    for i in range(26000):
        x, y, wide = middle[i % len(middle)]
        a, d = rng.uniform(0, 2 * math.pi), wide * rng.uniform(0, 1) ** 0.6
        c = x + math.cos(a) * d * (1 + 0.3 * math.sin(3 * a + i % len(middle))), y + math.sin(a) * d
        p = top + np.array(r) * c[0] + np.array(f) * c[1]
        hit = tree.ray_cast(inv @ Vector((p[0], p[1], p[2] + 1)), (inv.to_3x3() @ Vector((0, 0, -1))).normalized())
        if not hit[0]:
            continue
        n = (rock.matrix_world.to_3x3() @ hit[1]).normalized()
        if n.z < 0.35:
            continue
        m = bpy.data.objects.new('tuft', l[i % len(l)].data)
        link(m)
        m.rotation_mode = 'QUATERNION'
        lean = (n + Vector(rng.normal(size=3) * 0.25)).normalized()
        m.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(lean) @ Euler((0, 0, rng.uniform(0, 6.3))).to_quaternion()
        m.scale = (rng.uniform(0.3, 0.6),) * 3
        m.location = rock.matrix_world @ hit[0] - n * 0.004
        ms.add(m)
    [v.hide_set(False) or setattr(v, 'location', (0, 0, -50)) for v in l]
    # the fern grows out of the crack behind the stone
    for part, side, deep, low, size, rz in (('fern_02_b', -0.04, 0.34, 0.13, 0.72, 0.4), ('fern_02_c', 0.42, 0.42, 0.1, 0.8, 1.9)):
        l = ph3('fern_02')
        k = next(v for v in l if v.name.startswith(part))
        [bpy.data.objects.remove(v) for v in l if v != k]
        k.location = (0, 0, 0)
        wet(k, (0.4, 0.5, 0.26), None)
        p = top + np.array(r) * side + np.array(f) * deep
        i = place([k], (0, 0, 0), None, rz=rz, scale=size)
        i.location = Vector(i.location) + Vector((p[0], p[1], p[2] - low))
        ms |= meshes([i])
    bpy.context.view_layer.update()
    sub('fern', p)
    for k, t in enumerate([(0.5, 0.5, 1), (0.8, 0.8, 2.5)]):
        out('falls', 'stone', k, t, ms)
    from pictures import load

    cascade.near(folder, load)


def walk():
    """portrait walk: the same framing of a marble bust from eight focal lengths; distance grows with the focal length"""
    FS = [float(x) for x in os.environ.get('FS', '16,24,35,50,85,135,200,300').split(',')]
    for i, f in enumerate(FS):
        z = 0.036 * f
        start('cloudy_vondelpark', 4, 1, f)
        if want('bg'):
            back('walk%d' % i, 'cloudy_vondelpark', [(0.5, 0.5, 1)], 1.6, (0.2, 0.8, 0.8, 0.99) if f < 40 else (0.2, 0.8, 0.7, 0.99))
        if want('bust'):
            g = np.array(CAM.at(0.47, 0.40, z))
            o = ph3('marble_bust_01')
            e = place(o, (0, 0, 0), 0.52, rz=math.atan2(-g[0], g[1]) + sm('RZ') + 0.35)
            e.location = e.location + Vector((g[0], g[1], g[2] - 0.40))
            bpy.context.view_layer.update()
            out('walk%d' % i, 'bust', 0, (0.5, 0.5, 1), meshes([e]))
            print('walk', i, f, z)


def close():
    """close-up table: 60 cm away, the frame is 233 mm wide at zoom 1"""
    start('photo_studio_loft_hall', -85, -34, 60, st=1)
    c = np.array(CAM.at(0.5, 0.5, 0.60))
    h = -c[2]
    top = slab(texmat('w', 'wood_table_worn', 2.6), h, -0.1, 2.4, 3.0, th=0.03)

    def at(u, z):
        return onplane(u, z, h)

    def flat(i, p, rz, s=1, tilt=0):
        o = ph3(i)
        e = place(o, (0, 0, 0), h=1, scale=s, rz=0)
        e.location = (0, 0, 0)
        e.rotation_euler = (-tilt, 0, math.atan2(-p[0], p[1]) + rz)
        bpy.context.view_layer.update()
        a, b = bounds(meshes([e]))
        e.location = e.location + Vector(np.array(p) - [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]])
        bpy.context.view_layer.update()
        m = meshes([e])
        a, b = bounds(m)
        print(i, (b - a).round(3))
        return m

    p = CAM.ground(0.5, 0.665, h)
    wa = flat('vintage_pocket_watch', p, 0.12, tilt=0.75)
    sh = flat('lambis_shell', CAM.ground(0.60, 0.30, h), 0.6, 0.8)
    co = flat('seadogs_compass', CAM.ground(0.86, 0.47, h), 0.4, 0.8)
    f = CAM.ground(0.17, 0.06, h)
    fl = stand(imp(G + 'dce5bb1f.glb'), (f[0], f[1], f[2] - 0.10), 0.30)
    ot = sh | co | fl
    sub('watch', np.array(p) + [0, 0, 0.028])
    if want('table'):
        [out('close', 'table', k, t_, {top} | ot) for k, t_ in enumerate([(0.5, 0.5, 1), (0.5, 0.5, 2.6), (0.5, 0.5, 6.8)])]
    if want('watch'):
        [out('close', 'watch', k, t_, wa) for k, t_ in enumerate([(0.5, 0.5, 1), (0.5, 0.5, 2.6), (0.5, 0.5, 6.8)])]


def light():
    """the bust under one lamp: eight positions around it, a small hard lamp and a large soft one"""
    start('photo_studio_loft_hall', 0, 0, 60, st=0.004)
    g = np.array(CAM.at(0.5, 0.5, 1.75))
    o = ph3('marble_bust_01')
    e = place(o, (0, 0, 0), 0.52, rz=math.atan2(-g[0], g[1]) + sm('RZ') + 0.12)
    e.location = e.location + Vector((g[0], g[1], g[2] - 0.27))
    bpy.context.view_layer.update()
    m = meshes([e])
    r, u, f = CAM.B
    d = bpy.data.lights.new('K', 'AREA')
    d.shape = 'DISK'
    L = link(bpy.data.objects.new('K', d))
    for k in [int(x) for x in os.environ.get('KS', '0,1,2,3,4,5,6,7').split(',')]:
        a = k * math.pi / 4
        p = g + (-f * math.cos(a) + r * math.sin(a)) * 1.55 + u * (0.62 if k not in (0,) else 0.5)
        for s, z in ((0, 1.25), (1, 0.05)):
            d.size = z
            d.energy = 60
            L.location = Vector(p)
            L.rotation_euler = (Vector(g + u * 0.05) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
            bpy.context.view_layer.update()
            out('light', 'l%d%d' % (k, s), 0, (0.5, 0.36, 1.75), m, 480, 480)


def time():
    """one view by the sea at five times of the day, lit by a computed sky"""
    n0 = os.environ.get('KS', '0,1,2,3,4')
    for i in [int(x) for x in n0.split(',')]:
        el, az, lamp = [(62, 115, 0), (27, 80, 0), (8, 48, 0.02), (1.2, 16, 0.35), (-4.5, 14, 0.09)][i]
        start('lake_pier', 0, -1.5, 24)
        h = 1.55
        n = bpy.context.scene.world.node_tree
        n.nodes.clear()
        o = n.nodes.new('ShaderNodeOutputWorld')
        bg = n.nodes.new('ShaderNodeBackground')
        sk = n.nodes.new('ShaderNodeTexSky')
        print([x.identifier for x in sk.bl_rna.properties['sky_type'].enum_items])
        sk.sky_type = 'MULTIPLE_SCATTERING'
        sk.sun_elevation = math.radians(el)
        sk.sun_rotation = math.radians(float(os.environ.get('AZ0', '90')) + az)
        sk.sun_size = math.radians(0.8)
        sk.altitude = 5
        for a, v in (('aerosol_density', 1.4), ('air_density', 1.1), ('ozone_density', 1.6)):
            if hasattr(sk, a):
                setattr(sk, a, v)
        n.links.new(sk.outputs[0], bg.inputs[0])
        bg.inputs[1].default_value = 0.1
        n.links.new(bg.outputs[0], o.inputs[0])
        r, u, f = CAM.B
        F, R = yawdir()
        deck = slab(texmat('dk', 'weathered_brown_planks', 0.62), h, 0.4, 7.2, 9, th=0.12)
        w = bpy.data.materials.new('sea')
        w.use_nodes = True
        b = w.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = (0.004, 0.03, 0.045, 1)
        b.inputs['Roughness'].default_value = 0.09
        b.inputs['IOR'].default_value = 1.33
        tc = w.node_tree.nodes.new('ShaderNodeTexCoord')
        mp = w.node_tree.nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = (1.4, 0.55, 1)
        no = w.node_tree.nodes.new('ShaderNodeTexNoise')
        no.inputs['Scale'].default_value = 0.75
        no.inputs['Detail'].default_value = 9
        no.inputs['Roughness'].default_value = 0.62
        bu = w.node_tree.nodes.new('ShaderNodeBump')
        bu.inputs['Strength'].default_value = 0.55
        bu.inputs['Distance'].default_value = 0.6
        k = w.node_tree.links
        k.new(tc.outputs['Object'], mp.inputs[0])
        k.new(mp.outputs[0], no.inputs[0])
        k.new(no.outputs[0], bu.inputs['Height'])
        k.new(bu.outputs[0], b.inputs['Normal'])
        bpy.ops.mesh.primitive_plane_add(size=1, location=(F[0] * 3000, F[1] * 3000, -h - 1.4))
        sea = bpy.context.object
        sea.data.transform(__import__('mathutils').Matrix.Scale(8000, 4))
        sea.data.materials.append(w)
        hills = []
        for j, (D, H0, al, seed) in enumerate(((5200, 330, 0.42, 3), (3100, 210, 0.70, 8))):
            rg = np.random.default_rng(seed)
            x = np.linspace(-1, 1, 260)
            y = sum(rg.uniform(0.4, 1) / q**1.15 * np.sin(x * q * 4.2 + rg.uniform(0, 6)) for q in (1, 2, 3, 5, 9, 17, 33, 60))
            y = (y - y.min()) / (y.max() - y.min())
            y = y * np.clip((0.95 - np.abs(x - (-0.42 if j else 0.1)) * (1.5 if j else 1.02)) * 1.6, 0, 1)
            V = []
            Fc = []
            for q, (a, c) in enumerate(zip(x, y)):
                P = F * D + R * a * D * 1.1
                V += [(P[0], P[1], -h - 4), (P[0], P[1], -h + H0 * c)]
            for q in range(259):
                Fc.append((2 * q, 2 * q + 2, 2 * q + 3, 2 * q + 1))
            me = bpy.data.meshes.new('hill')
            me.from_pydata(V, [], Fc)
            mt = bpy.data.materials.new('hill')
            mt.use_nodes = True
            T = mt.node_tree
            b = T.nodes['Principled BSDF']
            b.inputs['Base Color'].default_value = (0.05, 0.06, 0.035, 1)
            b.inputs['Roughness'].default_value = 1
            b.inputs['Alpha'].default_value = al
            me.materials.append(mt)
            hills.append(link(bpy.data.objects.new('hill', me)))
        p = onplane(0.27, 4.3, h)
        bar = stand(ph3('wine_barrel_01'), p, 0.92, rz=0.4)
        q = (p[0], p[1], p[2] + 0.92)
        lan = stand(ph3('wooden_lantern_01'), q, 0.46, rz=0.5)
        p2 = onplane(0.47, 3.7, h)
        lb = ph3('lifebuoy')
        e = place(lb, (0, 0, 0), 0.62, rz=math.atan2(-p2[0], p2[1]) + 0.45)
        a_, b_ = bounds(meshes([e]))
        e.location = e.location + Vector((p2[0] - (a_[0] + b_[0]) / 2, p2[1] - (a_[1] + b_[1]) / 2, p2[2] - a_[2]))
        bpy.context.view_layer.update()
        tb = stand(ph3('wooden_picnic_table'), onplane(0.84, 6.0, h), 0.78, rz=0.5)
        for l in [x for x in bpy.data.lights]:
            l.energy = 0
        if lamp:
            d = bpy.data.lights.new('fl', 'POINT')
            d.energy = lamp * 60
            d.color = (1, 0.55, 0.22)
            d.shadow_soft_size = 0.03
            L = link(bpy.data.objects.new('fl', d))
            L.location = (q[0], q[1], q[2] + 0.2)
        obs = set(o for o in bpy.data.objects if o.type in ('MESH', 'CURVE'))
        bpy.context.scene.camera.data.clip_end = 30000
        tilecam((0.5, 0.5, 1))
        res(960, 640)
        os.makedirs(RS + 'time', exist_ok=True)
        render(f'{RS}time/t{i}_0.exr', False)
        print('DONE time', i)


def pg():
    """the gull for the framing game, lit from the direction where it flies in that wide picture"""
    start('simons_town_harbour', -20, 8, 50)
    p = np.array(CAM.at(0.5, 0.5, 4.6))
    g = gull(0.10, p, math.radians(74), pitch=10, bank=0.12)
    out('pg', 'g', 0, (0.5, 0.5, 1.15), g, 900, 600)


def bloom():
    """a fritillary on a thistle in the sun. At zoom 1 the picture is 233 mm wide at the butterfly, a tenth of life size, and at zoom 10 it is life size"""
    import butterfly as wings

    view = ('meadow_2', -112, -8, 35)
    start(*view)
    if want('bg'):
        back('bloom', view[0], [(0.5, 0.5, 1)], 0.5, (0.1, 0.55, 0.9, 0.99), lane=(0.5, 0.42, 0.5, 0.99, 0.1))
    d = -yawdir()[0]
    show = lambda deg: math.atan2(d[1], d[0]) - math.radians(deg)  # turns the side of a scan that looks in this direction to the camera
    top = CAM.at(0.49, 0.47, 0.35)
    head = (-1.13, -0.3, 3.45)  # the flower in front, in the scan's own units
    t = wings.thistle(show(135))
    wings.put(t, head, top)
    b = wings.butterfly(show(19))
    wings.put(b, (0, 3, -8), top)
    flower, fly = meshes([t]), meshes([b])
    wings.crumbs(flower)
    # behind it: a second thistle, tall grass and a few dandelions
    second = wings.thistle(show(250))
    wings.put(second, head, CAM.at(0.80, 0.36, 0.50))
    more = meshes([second])
    for name, u, v, z, k, turn in (
        ('tall_a', 0.30, 0.20, 0.55, 1.0, 0.3),
        ('tall_b', 0.62, 0.17, 0.62, 1.1, 1.8),
        ('tall_c', 0.08, 0.28, 0.48, 1.1, 2.6),
        ('tall_a', 0.93, 0.22, 0.75, 1.2, 4.0),
        ('tall_b', 0.16, 0.25, 0.85, 1.2, 5.2),
        ('tall_c', 0.58, 0.30, 0.90, 1.4, 0.9),
        ('mid_a', 0.40, 0.72, 0.52, 1.0, 0.5),
        ('mid_b', 0.70, 0.75, 0.60, 1.0, 2.5),
        ('mid_a', 0.05, 0.62, 0.62, 1.2, 1.5),
        ('mid_b', 0.95, 0.66, 0.70, 1.2, 3.5),
    ):
        more |= wings.tuft('grass_medium_01', name, CAM.at(u, v, z), k, turn)
    for name, u, v, z, turn in (('a', 0.23, 0.52, 0.80, 0.0), ('b', 0.90, 0.50, 1.1, 2.0), ('a', 0.60, 0.50, 1.3, 4.0)):
        more |= wings.tuft('dandelion_01', name, CAM.at(u, v, z), 1.3, turn)
    blade = wings.tuft('grass_medium_01', 'tall_b', CAM.at(0.10, 0.42, 0.26), 0.8, 1.0)
    if want('near'):
        out('bloom', 'near', 0, (0.5, 0.5, 1), blade, 810, 540)
    if want('behind'):  # always out of focus, so it needs no more
        out('bloom', 'behind', 0, (0.5, 0.5, 1), more, 1080, 720)
    # Close up, the focus lies in the middle of the flower. One picture of it would show thin sharp lines where a near petal ends in front of a far one,
    # because the distances between them pass through the focus. So the close tile holds only what is behind the butterfly, and `front` the petals before it.
    lens, plane = bpy.context.scene.camera.data, 0.3525
    whole = lens.clip_start, lens.clip_end
    if want('flower'):
        [out('bloom', 'flower', k, a, flower) for k, a in enumerate([(0.5, 0.5, 1), (0.52, 0.5, 1.9)])]
        lens.clip_start = plane
        out('bloom', 'flower', 2, (0.475, 0.475, 4.5), flower)
        lens.clip_start = whole[0]
    if want('front'):
        for o in fly:
            o.is_holdout = True
        lens.clip_end = plane
        out('bloom', 'front', 0, (0.475, 0.475, 4.5), fly | flower)
        lens.clip_end = whole[1]
        for o in fly:
            o.is_holdout = False
    for k, n in enumerate(('fly', 'flyb')):
        wings.fold(b, 12 * k)
        if want(n):
            out('bloom', n, 0, (0.475, 0.41, 2.6), fly, 810, 540)
            out('bloom', n, 1, (0.473, 0.413, 7.5), fly)


def honey(p, r=0.036, h=0.085):
    """a jar of honey that light shines through. The glass is only its gloss, because small lamps through real glass would give nothing but noise"""
    m = mat('honey', (0.88, 0.29, 0.02), 0.04)
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Subsurface Weight'].default_value = 1
    b.inputs['Subsurface Radius'].default_value = (1, 0.55, 0.12)
    b.inputs['Subsurface Scale'].default_value = 0.022
    b.inputs['Coat Weight'].default_value = 1
    b.inputs['Coat Roughness'].default_value = 0.02
    N = 96
    prof = [(0, 0), (0.86, 0), (0.95, 0.02), (1, 0.06), (1, 0.74), (0.97, 0.80), (0.88, 0.86), (0.80, 0.89), (0.80, 0.93), (0, 0.93)]
    v = [(math.cos(a * 2 * math.pi / N) * q * r, math.sin(a * 2 * math.pi / N) * q * r, z * h) for q, z in prof for a in range(N)]
    f = [(i * N + a, i * N + (a + 1) % N, (i + 1) * N + (a + 1) % N, (i + 1) * N + a) for i in range(len(prof) - 1) for a in range(N)]
    jar = mesh('honey', v, f, m, True, tuple(p))
    lid = cyl('lid', (p[0], p[1], p[2] + h * 0.99), r * 0.90, h * 0.15, mat('lid', (0.75, 0.52, 0.22), 0.32, 1), v=96)
    e = lid.modifiers.new('b', 'BEVEL')
    e.width = 0.002
    e.segments = 3
    return {jar, lid}


def breakfast():
    """breakfast under one lamp: eight positions around it, a small bare lamp and a large soft one, and the weak light of the room alone.
    Light adds up, so the trainer mixes these pictures: room + lamp + a white card opposite the lamp"""
    s = start('photo_studio_loft_hall', 0, -15.5, 50, st=1)
    h = 0.27
    top = slab(texmat('w', 'wood_table_worn', 1.6), h, 0.2, 1.75, 2.4)
    F, R = yawdir()
    wall = box('wall', tuple(F * 1.95 + np.array([0, 0, 0.3])), (5, 0.05, 3), texmat('wl', 'painted_plaster_wall', 0.8), rot=(0, 0, math.atan2(-F[0], F[1])))
    p = onplane(0.40, 0.80, h)
    board = stand(ph3('wooden_cutting_board'), p, 0.022, rz=0.25)
    a, b = bounds(board)
    print('board', (b - a).round(3))
    q = np.array(onplane(0.38, 0.79, h)) + [0, 0, float(b[2] + h) - 0.003]
    bread = stand(ph3('croissant'), q, 0.055, rz=0.3)
    a, b = bounds(bread)
    print('bread', (b - a).round(3))
    j = onplane(0.705, 0.84, h)
    jar = honey(j)
    v = onplane(0.60, 1.08, h)
    pot = stand(ph3('brass_pot_01'), v, 0.112, rz=0.4)
    sub('bread', q + [0, 0, 0.035])
    sub('honey', np.array(j) + [0, 0, 0.045])
    sub('pot', np.array(v) + [0, 0, 0.06])
    things = {top, wall} | board | bread | jar | pot
    g = np.array(onplane(0.52, 0.86, h)) + [0, 0, 0.03]
    d = bpy.data.lights.new('K', 'AREA')
    d.shape = 'DISK'
    L = link(bpy.data.objects.new('K', d))
    L.visible_camera = False
    bg = bpy.context.scene.world.node_tree.nodes['Background'].inputs[1]
    if want('room'):
        d.energy = 0
        out('breakfast', 'room', 0, (0.5, 0.5, 1), things)
    bg.default_value = 0
    d.energy = 10
    for k in range(8):
        a = k * math.pi / 4
        for soft, z in ((0, 0.03), (1, 0.6)):
            if want('l%d%d' % (k, soft)):
                d.size = z
                L.location = Vector(g + (-F * math.cos(a) + R * math.sin(a)) * 0.85 + np.array([0, 0, 0.5]))
                L.rotation_euler = (Vector(g) - L.location).to_track_quat('-Z', 'Y').to_euler()
                bpy.context.view_layer.update()
                out('breakfast', 'l%d%d' % (k, soft), 0, (0.5, 0.5, 1), things)


HOURS = {'camp': ('kiara_8_sunset', 0.0), 'campnoon': ('kiara_5_noon', -73.4), 'campblue': ('kiara_9_dusk', 0.4)}  # and how far each panorama is turned against the first

GLOW = {'camp': 5, 'campnoon': 5, 'campblue': 90}  # the flame against the light of each panorama, which has its own scale


def camp(name='camp'):
    """one place at three times of the day, from the same tripod: a crate on the rock with a lantern, a suitcase and a hat"""
    i, turn = HOURS[name]
    start(i, -69 + turn, -7, 24)
    h = 1.25
    if want('bg'):
        back(name, i, [(0.5, 0.5, 1)], h, (0.45, 0.8, 0.95, 0.99), 2430, 1620)
    ground = lambda u, z: onplane(u, z, h)
    p = ground(0.68, 3.3)
    crate = stand(ph3('wooden_crate_01'), p, 0.36, rz=-0.55)
    a, b = bounds(crate)
    print('crate', (b - a).round(3))
    top = float(b[2])
    F, R = yawdir()
    q = np.array([p[0], p[1], top]) - R * 0.16
    lamp = stand(ph3('Lantern_01'), q, 0.36, rz=0.5)
    glass = bpy.data.materials['Lantern_01_glass'].node_tree  # the scan's glass lets no light through
    clear, shine, both = [glass.nodes.new('ShaderNode' + k) for k in ('BsdfTransparent', 'BsdfGlossy', 'MixShader')]
    clear.inputs[0].default_value = (1, 0.96, 0.9, 1)
    shine.inputs['Roughness'].default_value = 0.05
    both.inputs[0].default_value = 0.07
    glass.links.new(clear.outputs[0], both.inputs[1])
    glass.links.new(shine.outputs[0], both.inputs[2])
    glass.links.new(both.outputs[0], glass.nodes['Material Output'].inputs[0])
    fire = flame((q[0], q[1], top + 0.085), 0.056, st=GLOW[name])
    for l in bpy.data.lights:
        l.energy = GLOW[name] * (0.9 if name == 'campblue' else 0.06)  # after sunset the flame lights the things around it
    sub('lantern', q + [0, 0, 0.16])
    hat = stand(ph3('fishermans_hat'), np.array([p[0], p[1], top]) + R * 0.2, 0.12, rz=0.6)
    case = stand(pick(ph.model('vintage_suitcase'), 'case_02'), ground(0.875, 3.1), 0.42, rz=0.5)
    sub('hat', np.array([p[0], p[1], top + 0.06]) + R * 0.2)
    things = crate | lamp | {fire} | hat | case
    c = catcher(-h, 9, (p[0], p[1]))
    if want('things'):
        out(name, 'things', 0, (0.5, 0.5, 1), things | {c})
        out(name, 'things', 1, (0.74, 0.74, 2.0), things | {c})


def campnoon():
    camp('campnoon')


def campblue():
    camp('campblue')


if __name__ == '__main__':
    globals()[sys.argv[1]]()
    print('ALL DONE')

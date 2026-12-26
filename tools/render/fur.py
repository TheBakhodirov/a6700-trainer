"""Real strands of fur on a scanned animal. A scan is a smooth skin with a picture of fur on it, and that looks out of focus however sharp the photo is.
grow() plants hairs on the side the camera sees and gives each the colour of the scan at its root. Call it again after the head was turned."""

import bpy
import numpy as np
from mathutils import kdtree


def surface(o):
    """the triangles of a mesh in the world: corners, their picture places, smooth normals, and the picture itself"""
    me = o.data
    me.calc_loop_triangles()
    n = len(me.loop_triangles)
    t = np.empty(n * 3, 'i4')
    me.loop_triangles.foreach_get('vertices', t)
    t = t.reshape(-1, 3)
    c = np.empty(n * 3, 'i4')
    me.loop_triangles.foreach_get('loops', c)
    c = c.reshape(-1, 3)
    v = np.empty(len(me.vertices) * 3, 'f4')
    me.vertices.foreach_get('co', v)
    M = np.array(o.matrix_world)
    v = v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]
    uv = np.empty(len(me.loops) * 2, 'f4')
    me.uv_layers.active.data.foreach_get('uv', uv)
    uv = uv.reshape(-1, 2)
    N = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    vn = np.zeros_like(v)
    for i in range(3):
        np.add.at(vn, t[:, i], N)
    vn /= np.maximum(np.linalg.norm(vn, axis=1), 1e-12)[:, None]
    A = np.linalg.norm(N, axis=1)
    im = next(q for q in me.materials[0].node_tree.nodes if q.type == 'TEX_IMAGE').image
    w, h = im.size
    px = np.empty(w * h * 4, 'f4')
    im.pixels.foreach_get(px)
    return dict(t=t, c=c, v=v, uv=uv, vn=vn, A=A, N=N / np.maximum(A, 1e-12)[:, None], px=px.reshape(h, w, 4)[..., :3])


unit = lambda d: d / np.maximum(np.linalg.norm(d, axis=1), 1e-9)[:, None]


def grow(ms, eye, neck, body=0.030, face=0.012, paw=0.007, legs=(0.12, 0.34), count=2200000, dark=0.10, bare=0.005, thick=0.00022, seed=1, eyes=(), lid=0.0102, up=(0, 0, 1)):
    """ms: the meshes of the animal. eye: where the camera stands. neck: heights between which the long fur of the body becomes the short fur of the face, in m above its feet.
    body, face, paw: lengths in m. legs: heights between which the short fur of the paws becomes that of the body. dark: what is darker than this on the head is an eye, the nose or a lip, and stays bare, with a rim of bare (m).
    eyes: (mesh, vertex) in the middle of each eye. Nothing grows within lid (m) of it.
    up: the way in which neck is measured, for a scan that was turned after its numbers were found"""
    rng = np.random.default_rng(seed)
    F = [surface(o) for o in ms if o.type == 'MESH' and len(o.data.polygons)]
    z0 = min(f['v'][:, 2].min() for f in F)
    P = []
    for f in F:  # only the side that the camera can see, and a little around the edge
        to = unit(f['v'][f['t'][:, 0]] - np.array(eye))
        P.append(f['A'] * ((f['N'] * to).sum(1) < 0.35))
    whole = sum(p.sum() for p in P)
    R, NN, C = [], [], []
    for f, p in zip(F, P):
        k = int(count * p.sum() / whole)
        if not k:
            continue
        i = rng.choice(len(p), k, p=p / p.sum())
        w = rng.dirichlet((1, 1, 1), k)[..., None]
        u = (f['uv'][f['c'][i]] * w).sum(1) % 1
        h, b = f['px'].shape[:2]
        R.append((f['v'][f['t'][i]] * w).sum(1))
        NN.append((f['vn'][f['t'][i]] * w).sum(1))
        C.append(f['px'][np.minimum((u[:, 1] * h).astype(int), h - 1), np.minimum((u[:, 0] * b).astype(int), b - 1)])
    r, n, col = np.concatenate(R), unit(np.concatenate(NN)), np.concatenate(C)
    z = r @ np.array(up, 'f4') - min((f['v'] @ np.array(up, 'f4')).min() for f in F)
    head = np.clip((z - neck[0]) / (neck[1] - neck[0]), 0, 1)
    red = col[:, 0] > col[:, 1] * 1.45  # a tongue
    grey = col.mean(1)
    seen = np.zeros(len(r), bool)
    for name, i in eyes:
        o = bpy.data.objects[name]
        seen |= np.linalg.norm(r - np.array(o.matrix_world @ o.data.vertices[i].co), axis=1) < lid
    sure = seen | ((z > neck[0]) & ((grey < dark * 0.7) | red))
    skin = sure | ((z > neck[0]) & (grey < dark * rng.uniform(0.7, 1.3, len(r))))  # the fur begins gradually, not at a line
    spots = r[sure][:: max(1, sure.sum() // 40000)]
    tree = kdtree.KDTree(len(spots))
    for i, q in enumerate(spots):
        tree.insert(q, i)
    tree.balance()
    far = np.full(len(r), 1.0)
    away = np.zeros_like(r)
    if len(spots):
        for i in np.where(z > neck[0])[0]:
            q, _, d = tree.find(r[i])
            far[i] = d
            away[i] = r[i] - np.array(q)
    ok = ~skin & (far > bare)
    r, n, col, head, far, away = (q[ok] for q in (r, n, col, head, far, away))
    low = np.clip((r[:, 2] - z0 - legs[0]) / (legs[1] - legs[0]), 0, 1)
    L = ((paw + (body - paw) * low) * (1 - head) + face * head) * (0.2 + 0.8 * np.clip((far - bare) / 0.035, 0, 1)) * rng.uniform(0.6, 1.2, len(r))
    nose = spots.mean(0) if len(spots) else r.mean(0)
    # on the body it hangs, on the head it lies away from the nose, and beside an eye away from the eye
    lay = unit(r - nose) * head[:, None] + np.array([0, 0, -1.0]) * (1 - head)[:, None]
    lay += unit(away) * (1.6 * np.clip(1 - far / 0.02, 0, 1))[:, None] + rng.normal(0, 0.16, r.shape)
    lay = unit(lay - n * (lay * n).sum(1)[:, None])
    k = len(r)
    pts = np.stack([r - n * 0.001, r + (n * 0.42 + lay * 0.35) * L[:, None], r + (n * 0.55 + lay * 0.85) * L[:, None]], 1)
    cu = bpy.data.hair_curves.new('fur')
    cu.add_curves([3] * k)
    cu.position_data.foreach_set('vector', pts.astype('f4').ravel())
    cu.attributes.new('radius', 'FLOAT', 'POINT').data.foreach_set('value', np.tile(np.array([thick, thick * 0.8, thick * 0.2], 'f4'), k))
    g = col * rng.uniform(0.78, 1.2, (k, 1))
    g = np.where(g <= 0.04045, g / 12.92, ((g + 0.055) / 1.055) ** 2.4)
    cu.attributes.new('tint', 'FLOAT_COLOR', 'CURVE').data.foreach_set('color', np.c_[g, np.ones(k)].astype('f4').ravel())
    m = bpy.data.materials.new('fur')
    m.use_nodes = True
    t = m.node_tree
    b = t.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = 0.6
    b.inputs['Specular IOR Level'].default_value = 0.3
    a = t.nodes.new('ShaderNodeAttribute')
    a.attribute_name = 'tint'
    t.links.new(a.outputs['Color'], b.inputs['Base Color'])
    cu.materials.append(m)
    o = bpy.data.objects.new('fur', cu)
    bpy.context.scene.collection.objects.link(o)
    print('hairs', k, 'bare', int(skin.sum()))
    return o

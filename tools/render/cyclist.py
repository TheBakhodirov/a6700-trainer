"""the cyclist: a scan of a courier on a racing bike, without the street he was scanned on. His wheels come as things of their own, so that the trainer can turn them"""

from scenes import *

RADIUS = 0.336  # of a racing wheel with its tyre, in m. It sets the scale of the whole scan
# How far the things that turn reach to the right and to the left of the middle of the wheel, at some distances from its axle (parts of its radius).
# The spokes form two cones. Fork, stays and gears stand further out and stay with the bike: when he rolls, the gears do not turn.
REACH = (0, 0.07, 0.09, 0.13, 0.2, 0.3, 0.5, 0.7, 1.03)
WHEELS = (  # front, back: right side, left side, and the half (in degrees) in which nothing of the frame has grown together with the tyre
    ((0.044, 0.044, 0.047, 0.047, 0.0405, 0.036, 0.0265, 0.018, 0.0148), (0.034, 0.034, 0.034, 0.034, 0.031, 0.027, 0.021, 0.0148, 0.0148), 285),
    ((0.0235, 0.0235, 0.0235, 0.0235, 0.0235, 0.021, 0.0165, 0.0148, 0.0148), (0.041, 0.041, 0.041, 0.041, 0.038, 0.031, 0.022, 0.0148, 0.0148), 75),
)


def points(x):
    v = np.empty(len(x.data.vertices) * 3, 'f4')
    x.data.vertices.foreach_get('co', v)
    return v.reshape(-1, 3).astype('f8')


def corners(x):
    f = np.empty(len(x.data.loops), 'i4')
    x.data.loops.foreach_get('vertex_index', f)
    return f.reshape(-1, 3)  # glTF knows only triangles


def without(x, cut):
    """the object without the triangles in cut"""
    import bmesh

    b = bmesh.new()
    b.from_mesh(x.data)
    b.faces.ensure_lookup_table()
    bmesh.ops.delete(b, geom=[b.faces[i] for i in np.where(cut)[0]], context='FACES')
    b.to_mesh(x.data)
    b.free()
    return x


def measure(q):
    """axle and radius of a wheel, and the plane it lies in (across as a function of along and up), from the points around it: (across, along, up)"""
    c = np.array([(q[:, i].min() + q[:, i].max()) / 2 for i in (1, 2)])
    R = np.ptp(q[:, 1]) / 2
    for turn in range(12):
        d = q[:, 1:] - c
        r = np.hypot(*d.T)
        part = ((np.arctan2(d[:, 1], d[:, 0]) / 2 / np.pi + 0.5) * 72).astype(int) % 72
        edge = []
        for i in range(72):
            m = (part == i) & (r > R * 0.9) & (r < R * 1.05)
            if m.sum() > 6:
                edge.append(q[m][np.argsort(-r[m])[:6]].mean(0))
        edge = np.array(edge)
        far = np.hypot(*(edge[:, 1:] - c).T)
        if turn > 3:  # brakes and frame touch the tyre in some places
            edge = edge[np.abs(far - np.median(far)) < 0.006]
        s = np.linalg.lstsq(np.c_[2 * edge[:, 1:], np.ones(len(edge))], (edge[:, 1:] ** 2).sum(1), rcond=None)[0]
        c = s[:2]
        R = math.sqrt(s[2] + c @ c)
    r = np.hypot(*(q[:, 1:] - c).T)
    tyre = q[(r > R * 0.86) & (r < R * 0.99)]
    A = np.c_[tyre[:, 1:] - c, np.ones(len(tyre))]
    e = np.abs(tyre[:, 0] - np.median(tyre[:, 0]))
    for _ in range(8):
        w = np.linalg.lstsq(A[e < 0.02], tyre[e < 0.02][:, 0], rcond=None)[0]
        e = np.abs(tyre[:, 0] - A @ w)
    return c, R, w


def matt(m):
    """the scan has no measured gloss, and its cloth would shine like plastic"""
    n = m.node_tree
    b = next(q for q in n.nodes if q.type == 'BSDF_PRINCIPLED')
    for k, v in (('Metallic', 0), ('Roughness', 0.75), ('Specular IOR Level', 0.25)):
        for l in list(b.inputs[k].links):
            n.links.remove(l)
        b.inputs[k].default_value = v
    colour = next(l for l in n.links if l.to_socket == b.inputs['Base Color'])
    h = n.nodes.new('ShaderNodeHueSaturation')  # the light of a grey day is still in the picture and takes some colour away
    h.inputs['Saturation'].default_value = 1.06
    n.links.new(colour.from_socket, h.inputs['Color'])
    n.links.new(h.outputs[0], b.inputs['Base Color'])


def cyclist(p, way):
    """rider and wheels on the point p of the road, riding towards way (a direction).
    Returns (rider with his bike, spokes, the round parts of the wheels, [(axle, forward, up) of each wheel])"""
    from mathutils import Matrix

    ms = []
    for x in imp(G + 'd2aebe86.glb'):
        if x.type != 'MESH':
            continue
        M = x.matrix_world.copy()
        x.parent = None
        x.data.transform(M)
        x.matrix_world = Matrix.Identity(4)
        if x.name.startswith('Object_2'):
            bpy.data.objects.remove(x)  # the street
        else:
            ms.append(x)
    P = [points(x) for x in ms]
    A = np.concatenate(P)
    low = A[A[:, 2] < A[:, 2].min() + 0.65]
    fit = [measure(low[low[:, 1] > low[:, 1].max() - 0.66]), measure(low[low[:, 1] < low[:, 1].min() + 0.66])]
    spokes = []
    rounds = []
    for x, v in zip(list(ms), P):
        f = corners(x)
        gone = np.zeros(len(f), bool)
        for (c, R, w), (right, left, start_) in zip(fit, WHEELS):
            d = v[:, 1:] - c
            r = np.hypot(*d.T) / R
            a = v[:, 0] - np.c_[d, np.ones(len(d))] @ w
            on = ((r < 1.03) & (a < np.interp(r, REACH, right)) & (-a < np.interp(r, REACH, left)))[f].all(1)
            gone |= on
            m = v[f].mean(1)
            far = np.hypot(*(m[:, 1:] - c).T) / R
            rim = far > 0.815
            hub = far < 0.13
            deg = np.degrees(np.arctan2(m[:, 2] - c[1], m[:, 1] - c[0])) - start_
            axis = Vector((1, -w[0], -w[1])).normalized()
            o = Vector((w[2], *c))
            for part, keep, more in ((spokes, on & ~rim & ~hub, 15), (rounds, on & rim, 3), (rounds, on & hub, 0)):  # a little more than half, so that no gap is left
                y = x.copy()
                y.data = x.data.copy()
                link(y)
                without(y, ~(keep & ((deg + more) % 360 < 180 + 2 * more)))
                z = y.copy()  # the clean half, turned by half a circle, is the other half
                z.data = y.data.copy()
                link(z)
                z.data.transform(Matrix.Translation(o) @ Matrix.Rotation(math.pi, 4, axis) @ Matrix.Translation(-o))
                part += [y, z]
        without(x, gone)
    matt(ms[0].material_slots[0].material)
    steel = mat('steel', (0.2, 0.19, 0.18), 0.45, 0.6)
    caps = []
    for i, side in ((0, 0.044), (0, -0.034), (1, -0.041)):  # the hubs are cut off at the fork: close them
        c, R, w = fit[i]
        axis = Vector((1, -w[0], -w[1])).normalized()
        o = Vector((w[2], *c)) + axis * (side + math.copysign(0.003, side))
        q = cyl('cap', (0, 0, 0), 0.013, 0.007, steel)
        q.data.transform(Matrix.Translation(o) @ axis.to_track_quat('Z', 'Y').to_matrix().to_4x4())
        caps.append(q)
    ms += caps
    # upright on both wheels, at its real size, along the way
    k = RADIUS / np.mean([R for _, R, _ in fit])
    low = [np.array([w[2], c[0], c[1] - R]) for c, R, w in fit]
    tip = math.atan2(low[0][2] - low[1][2], low[0][1] - low[1][1])
    turn = Matrix.Rotation(math.atan2(way[1], way[0]) - math.pi / 2, 4, 'Z') @ Matrix.Rotation(-tip, 4, 'X') @ Matrix.Scale(k, 4)
    M = Matrix.Translation(Vector(p) - turn @ Vector((low[0] + low[1]) / 2)) @ turn
    for x in ms + spokes + rounds:
        x.matrix_world = M
    bpy.context.view_layer.update()
    axles = []
    for c, R, w in fit:
        o = np.array([w[2], *c])
        axles.append([np.array(M @ Vector(q)) for q in (o, o + R * np.array([w[0], 1, 0]), o + R * np.array([w[1], 0, 1]))])
    return set(ms), set(spokes), set(rounds), axles

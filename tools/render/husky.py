"""the husky for the living-room scene: a scan of a real dog, without the disc it sat on"""

from scenes import *


def components(n, a, b):
    l = np.arange(n)
    while True:
        m = np.minimum(l[a], l[b])
        k = l.copy()
        np.minimum.at(k, l[a], m)
        np.minimum.at(k, l[b], m)
        np.minimum.at(k, a, m)
        np.minimum.at(k, b, m)
        while (k[k] != k).any():
            k = k[k]
        if (k == l).all():
            return l
        l = k


def fur(m):
    """the scan carries its own light in the picture; in other light it needs real fur, with a trace of relief from the picture"""
    n = m.node_tree
    t = next(q for q in n.nodes if q.type == 'TEX_IMAGE')
    for q in [q for q in n.nodes if q.type not in ('TEX_IMAGE', 'OUTPUT_MATERIAL')]:
        n.nodes.remove(q)
    b = n.nodes.new('ShaderNodeBsdfPrincipled')
    b.inputs['Roughness'].default_value = 0.8
    b.inputs['Specular IOR Level'].default_value = 0.25
    u = n.nodes.new('ShaderNodeBump')
    u.inputs['Strength'].default_value = 0.35
    u.inputs['Distance'].default_value = 0.004
    # the picture of the scan is small. Fine strands, longer than wide, give the fur the structure that a close view needs
    g = n.nodes.new('ShaderNodeTexCoord')
    y = n.nodes.new('ShaderNodeMapping')
    y.inputs['Scale'].default_value = (1, 0.22, 1)  # the scan stands along its own y
    n.links.new(g.outputs['Object'], y.inputs[0])
    w = n.nodes.new('ShaderNodeTexNoise')
    w.inputs['Scale'].default_value = 45
    w.inputs['Detail'].default_value = 4
    w.inputs['Roughness'].default_value = 0.65
    w.inputs['Distortion'].default_value = 0.6
    n.links.new(y.outputs[0], w.inputs['Vector'])
    f = n.nodes.new('ShaderNodeMapRange')
    f.inputs['From Min'].default_value = 0.25
    f.inputs['From Max'].default_value = 0.75
    f.inputs['To Min'].default_value = 0.72
    f.inputs['To Max'].default_value = 1.2
    n.links.new(w.outputs[0], f.inputs['Value'])
    v = n.nodes.new('ShaderNodeVectorMath')
    v.operation = 'SCALE'
    n.links.new(t.outputs[0], v.inputs[0])
    n.links.new(f.outputs[0], v.inputs['Scale'])
    n.links.new(v.outputs[0], b.inputs['Base Color'])
    n.links.new(v.outputs[0], u.inputs['Height'])
    n.links.new(u.outputs[0], b.inputs['Normal'])
    n.links.new(b.outputs[0], next(q for q in n.nodes if q.type == 'OUTPUT_MATERIAL').inputs[0])


def husky(p, rz, height=0.78, lit=False):
    o = imp(G + 'dddedb7d.glb')
    bpy.context.view_layer.update()
    ms = [x for x in o if x.type == 'MESH']
    import bmesh

    Ps = []
    Es = []
    off = 0
    at = []
    for x in ms:
        n = len(x.data.vertices)
        v = np.empty(n * 3, 'f4')
        x.data.vertices.foreach_get('co', v)
        P = (np.c_[v.reshape(-1, 3), np.ones(n)] @ np.array(x.matrix_world).T)[:, :3]
        e = np.empty(len(x.data.edges) * 2, 'i4')
        x.data.edges.foreach_get('vertices', e)
        Ps.append(P)
        Es.append(e.reshape(-1, 2) + off)
        at.append((off, off + n))
        off += n
    P = np.concatenate(Ps)
    E = np.concatenate(Es)
    lo, hi = P.min(0), P.max(0)
    H = hi[2] - lo[2]
    # the disc: its top is flat, so fit a plane to the lowest dense band away from the dog
    r = np.hypot(P[:, 0] - (lo[0] + hi[0]) / 2, P[:, 1] - (lo[1] + hi[1]) / 2)
    R = (hi[0] - lo[0]) / 2
    rim = (r > R * 0.55) & (P[:, 2] < lo[2] + H * 0.12)
    A = np.c_[P[rim][:, :2], np.ones(rim.sum())]
    w, *_ = np.linalg.lstsq(A, P[rim][:, 2], rcond=None)
    for _ in range(4):
        er = P[rim][:, 2] - A @ w
        g = er > np.percentile(er, 40)
        w, *_ = np.linalg.lstsq(A[g], P[rim][g][:, 2], rcond=None)
    up = P[:, 2] - np.c_[P[:, :2], np.ones(len(P))] @ w
    print('disc', w, 'spread', np.percentile(up[rim], [1, 50, 99]), 'H', H, 'R', R)
    keep = up > H * 0.012
    key = np.round(P / (H * 1e-5)).astype('i8')
    _, inv = np.unique(key, axis=0, return_inverse=True)
    inv = inv.ravel()
    E = E[keep[E].all(1)]
    n = inv.max() + 1
    lab = components(n, inv[E[:, 0]], inv[E[:, 1]])[inv]
    cnt = np.bincount(lab[keep])
    big = cnt.argmax()
    keep &= lab == big
    print('parts', np.sort(cnt)[-5:], 'kept', keep.sum())
    for x, (i, j) in zip(ms, at):
        b = bmesh.new()
        b.from_mesh(x.data)
        b.verts.ensure_lookup_table()
        bmesh.ops.delete(b, geom=[b.verts[k] for k in np.where(~keep[i:j])[0]], context='VERTS')
        b.to_mesh(x.data)
        b.free()
    for x in list(ms):
        if not len(x.data.vertices):
            o.remove(x)
            bpy.data.objects.remove(x)
    bpy.context.view_layer.update()
    # the scan is "unlit": Blender lets every ray except the camera's pass through it. For those it becomes plain fur, so that it throws a shadow
    for x in ms:
        for sl in x.material_slots:
            if lit:
                fur(sl.material)
                continue
            n = sl.material.node_tree
            for q in [q for q in n.nodes if q.type == 'BSDF_TRANSPARENT']:
                f = n.nodes.new('ShaderNodeBsdfDiffuse')
                f.inputs[0].default_value = (0.42, 0.41, 0.40, 1)
                for l in list(q.outputs[0].links):
                    s_ = l.to_socket
                    n.links.new(f.outputs[0], s_)
            print('nodes', [(q.type) for q in n.nodes])
    e = place(o, (0, 0, 0), height, rz=rz)
    m = meshes([e])
    a, b_ = bounds(m)
    e.location = e.location + Vector(np.array(p) - [(a[0] + b_[0]) / 2, (a[1] + b_[1]) / 2, a[2]])
    bpy.context.view_layer.update()
    return m

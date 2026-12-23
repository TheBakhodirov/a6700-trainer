"""the butterfly and the thistle for the meadow: two scans in life size, made to take the light of the place"""

from scenes import *


EYE = (2.42, 0.39, 5.09)  # in the scan's own millimetres


def lit(m, rough=0.6, through=0.25, grain=None, gloss=0.25, shape=None, wet=None):
    """a surface that takes light, and lets a part of it through, like petals, leaves and wings.
    grain (size, strength): a fine pattern where the picture of the scan has no more detail. shape: a picture that is black where there is nothing. wet (point, radius): shines there, like an eye"""
    n = m.node_tree
    t = next(q for q in n.nodes if q.type == 'TEX_IMAGE' and not ('_nor' in q.image.name or '_arm' in q.image.name or '_rough' in q.image.name))
    for q in [q for q in n.nodes if q.type not in ('TEX_IMAGE', 'OUTPUT_MATERIAL')]:
        n.nodes.remove(q)
    colour = t.outputs[0]
    b = n.nodes.new('ShaderNodeBsdfPrincipled')
    b.inputs['Roughness'].default_value = rough
    b.inputs['Specular IOR Level'].default_value = gloss
    if grain:
        size, strength = grain
        g = n.nodes.new('ShaderNodeTexCoord')
        w = n.nodes.new('ShaderNodeTexVoronoi')
        w.inputs['Scale'].default_value = 1 / size
        n.links.new(g.outputs['Object'], w.inputs['Vector'])
        f = n.nodes.new('ShaderNodeMapRange')
        f.inputs['From Max'].default_value = 0.75
        f.inputs['To Min'].default_value = 1 + strength
        f.inputs['To Max'].default_value = 1 - strength
        n.links.new(w.outputs['Distance'], f.inputs['Value'])
        v = n.nodes.new('ShaderNodeVectorMath')
        v.operation = 'SCALE'
        n.links.new(colour, v.inputs[0])
        n.links.new(f.outputs[0], v.inputs['Scale'])
        colour = v.outputs[0]
    n.links.new(colour, b.inputs['Base Color'])
    if wet:
        g = n.nodes.new('ShaderNodeTexCoord')
        w = n.nodes.new('ShaderNodeVectorMath')
        w.operation = 'DISTANCE'
        w.inputs[1].default_value = wet[0]
        n.links.new(g.outputs['Object'], w.inputs[0])
        for name, here in (('Roughness', 0.32), ('Specular IOR Level', 0.45)):
            f = n.nodes.new('ShaderNodeMapRange')
            f.inputs['From Min'].default_value = wet[1] * 0.85
            f.inputs['From Max'].default_value = wet[1]
            f.inputs['To Min'].default_value = here
            f.inputs['To Max'].default_value = b.inputs[name].default_value
            n.links.new(w.outputs['Value'], f.inputs['Value'])
            n.links.new(f.outputs[0], b.inputs[name])
    s = n.nodes.new('ShaderNodeBsdfTranslucent')
    n.links.new(colour, s.inputs[0])
    x = n.nodes.new('ShaderNodeMixShader')
    x.inputs[0].default_value = through
    n.links.new(b.outputs[0], x.inputs[1])
    n.links.new(s.outputs[0], x.inputs[2])
    end = x.outputs[0]
    if shape:
        a = n.nodes.new('ShaderNodeTexImage')
        a.image = bpy.data.images.load(shape)
        a.image.colorspace_settings.name = 'Non-Color'
        y = n.nodes.new('ShaderNodeMixShader')
        n.links.new(a.outputs[0], y.inputs[0])
        n.links.new(n.nodes.new('ShaderNodeBsdfTransparent').outputs[0], y.inputs[1])
        n.links.new(end, y.inputs[2])
        end = y.outputs[0]
    n.links.new(end, next(q for q in n.nodes if q.type == 'OUTPUT_MATERIAL').inputs[0])


def scan(uid, turn, size, material):
    """size: metres for one unit"""
    o = imp(G + uid + '.glb')
    for x in list(o):
        if x.type == 'MESH' and len(x.data.polygons) < 50:  # a stray cube
            bpy.data.objects.remove(x)
            o.remove(x)
    done = set()
    for x in o:
        if x.type == 'MESH':
            for s in x.material_slots:
                if s.material.name not in done:
                    done.add(s.material.name)
                    material(s.material)
    bpy.context.view_layer.update()
    e = link(bpy.data.objects.new('root', None))
    for x in o:
        if x.parent is None:
            x.parent = e
    e.scale = (size,) * 3
    e.rotation_euler = (0, 0, turn)
    bpy.context.view_layer.update()
    return e


def crumbs(ms, least=60):
    """leaves out what floats beside a scan: parts with only a few points"""
    import bmesh
    from husky import components

    P, E, at = [], [], []
    n = 0
    for o in ms:
        c = np.empty(len(o.data.vertices) * 3)
        o.data.vertices.foreach_get('co', c)
        e = np.empty(len(o.data.edges) * 2, int)
        o.data.edges.foreach_get('vertices', e)
        M = np.array(o.matrix_world)
        P.append(c.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3])
        E.append(e.reshape(-1, 2) + n)
        at.append((n, n + len(P[-1])))
        n += len(P[-1])
    _, one = np.unique(np.round(np.concatenate(P) * 1e6).astype(int), axis=0, return_inverse=True)  # the file has every point several times
    one = one.ravel()
    E = one[np.concatenate(E)]
    part = components(one.max() + 1, E[:, 0], E[:, 1])
    small = (np.bincount(part)[part] < least)[one]
    print('crumbs', small.sum(), 'of', n)
    for o, (i, j) in zip(ms, at):
        b = bmesh.new()
        b.from_mesh(o.data)
        b.verts.ensure_lookup_table()
        bmesh.ops.delete(b, geom=[b.verts[k] for k in np.where(small[i:j])[0]], context='VERTS')
        b.to_mesh(o.data)
        b.free()


def thistle(turn, size=0.02):
    return scan('c0828887', turn, size, lambda m: lit(m, 0.55, 0.3))


def butterfly(turn, size=0.001):
    # the scales of a wing are about 0.1 mm long
    return scan('20a41658', turn, size, lambda m: lit(m, 0.75, 0.22, (0.06, 0.07), 0.2, wet=(EYE, 0.85)))


def tuft(model, name, tip, k=1, turn=0):
    """one plant of a Poly Haven set, k times as large, with its highest point at tip"""
    o = ph3(model, '1k')
    a = [x for x in o if x.type == 'MESH' and name + '_LOD' in x.name]
    for q in {q.material for x in a for q in x.material_slots}:
        lit(q, 0.5, 0.35, shape=ph.tex(model, '1k').get('Alpha'))
    for x in o:
        if x not in a:
            bpy.data.objects.remove(x)
    e = place(a, (0, 0, 0), 1, scale=k, rz=turn)
    m = meshes([e])
    P = np.array([list(x.matrix_world @ v.co) for x in m for v in x.data.vertices])
    e.location = e.location + Vector(tip) - Vector(P[P[:, 2].argmax()])
    bpy.context.view_layer.update()
    return m


def put(e, own, p, tilt=(0, 0)):
    """moves a scan so that its own point lies on p. tilt: nose down and to the side, in degrees, around that point"""
    e.rotation_mode = 'XYZ'
    R = e.matrix_world.to_3x3().normalized()
    from mathutils import Matrix

    R = R @ Matrix.Rotation(math.radians(tilt[0]), 3, 'X') @ Matrix.Rotation(math.radians(tilt[1]), 3, 'Y')
    k = e.scale[0]
    e.matrix_world = Matrix.Translation(Vector(p) - R @ (Vector(own) * k)) @ R.to_4x4() @ Matrix.Scale(k, 4)
    bpy.context.view_layer.update()


def fold(e, deg):
    """raises both wings of the butterfly by this angle, around its back. Head, legs and antennae stay as they are"""
    M = np.array(e.matrix_world)
    x0, z0 = -1.2, -5.7
    a = math.radians(deg)
    for o in meshes([e]):
        T = np.linalg.inv(M) @ np.array(o.matrix_world)
        n = len(o.data.vertices)
        c = np.empty(n * 3)
        o.data.vertices.foreach_get('co', c)
        P = c.reshape(-1, 3) @ T[:3, :3].T + T[:3, 3]
        x, z = P[:, 0] - x0, P[:, 2] - z0
        r = np.hypot(x, z)
        w = np.clip((r - 1.6) / 2.2, 0, 1)
        w = w * w * (3 - 2 * w)
        w[(P[:, 1] > 3) & (P[:, 2] < np.where(P[:, 1] > 3.5, 0, -4.5))] = 0  # head and antennae
        w[(z < -1) & (np.abs(x) < 2.6)] = 0  # legs
        b = a * w * np.sign(x)
        P[:, 0], P[:, 2] = x0 + x * np.cos(b) - z * np.sin(b), z0 + x * np.sin(b) + z * np.cos(b)
        I = np.linalg.inv(T)
        o.data.vertices.foreach_set('co', (P @ I[:3, :3].T + I[:3, 3]).ravel())
        o.data.update()
    bpy.context.view_layer.update()

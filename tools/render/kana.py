"""the person in the market and on the stage: a scan with a skeleton. One file walks, another one talks with both hands, so that every pose is a real one"""

from scenes import *
from mathutils import Matrix

WALK = 30.4  # frames of the walk: two steps, then it begins again
STRIDE = 1.624  # metres forward in that time
EYE = 910  # the point of the body that is the right eye


TALK = '0cb49eca'  # the file that talks


def kana(f, look=(0, 0), stand=False, scan='f4656527'):
    """the body at frame f of the walk (or of another scan), 1.62 m tall, on z=0 and coming along -y. look: head to the left and down, in degrees. stand: both feet on the ground"""
    s = bpy.context.scene
    s.render.fps = 24  # before loading: the file counts in seconds
    o = imp(f'{G}{scan}.glb')
    arm = next(x for x in o if x.type == 'ARMATURE')
    body = next(x for x in o if x.type == 'MESH' and x.parent)
    legs = ('LeftUpLeg_', 'LeftLeg_', 'LeftFoot_', 'LeftToeBase_')

    def at(f):
        s.frame_set(int(f), subframe=f - int(f))
        bpy.context.view_layer.update()
        return {b.name: b.matrix_basis.copy() for b in arm.pose.bones}

    under = at(17.1) if stand else {}  # the left foot carries the weight
    keep = at(f)
    arm.animation_data_clear()
    for b in arm.pose.bones:
        b.matrix_basis = (under if stand and any(':' + x in b.name for x in legs) else keep)[b.name]
    bpy.context.view_layer.update()
    for part, share in (('Spine2', 0.2), ('Neck', 0.3), ('Head', 0.5)):
        b = next(x for x in arm.pose.bones if f':{part}_' in x.name)
        turn(arm, b, 'Z', math.radians(look[0] * share))
        turn(arm, b, 'X', math.radians(look[1] * share))
    d = body.evaluated_get(bpy.context.evaluated_depsgraph_get())
    m = bpy.data.meshes.new_from_object(d)
    m.transform(d.matrix_world)
    m.transform(Matrix.Scale(0.01, 4))  # the file is in centimetres
    q = link(bpy.data.objects.new('kana', m))
    for x in o:
        bpy.data.objects.remove(x)
    for p in m.materials:
        b = p.node_tree.nodes['Principled BSDF']
        b.inputs['Roughness'].default_value = 0.72  # cloth and skin, not plastic
        b.inputs['Specular IOR Level'].default_value = 0.22
        for t in p.node_tree.nodes:
            if t.type == 'TEX_IMAGE':
                t.interpolation = 'Cubic'
    return q


def turn(arm, b, axis, a):
    """turn a bone around an axis of the world through its joint"""
    w = arm.matrix_world @ b.matrix
    p = w.translation.copy()
    b.matrix = arm.matrix_world.inverted() @ Matrix.Translation(p) @ Matrix.Rotation(a, 4, axis) @ Matrix.Translation(-p) @ w
    bpy.context.view_layer.update()


def points(q):
    v = np.empty(len(q.data.vertices) * 3)
    q.data.vertices.foreach_get('co', v)
    M = np.array(q.matrix_world)
    return v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]

import sys, json, struct, time
from lib import *
import rooms, outside
from PIL import Image as PI
from dn import denoise

SIZE = dict(lift=512, panel0=768, panel1=768, panel2=768, clouds=512, shell=1024, ground=1536)
name = sys.argv[1]; spp = int(sys.argv[2]) if len(sys.argv) > 2 else 96
size = int(os.environ.get('SZ', 0)) or SIZE.get(name, 1024)
sc = reset(); k = Kit()
(rooms.ROOMS.get(name) or outside.SETS[name])(k)
ob = k.build(name); me = ob.data
mat = material(); me.materials.append(mat)
bpy.context.view_layer.objects.active = ob; ob.select_set(True)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=2.2 / size, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
bpy.ops.object.mode_set(mode='OBJECT')
img = bpy.data.images.new('bake', size, size, float_buffer=True, alpha=False)
tn = mat.node_tree.nodes.new('ShaderNodeTexImage'); tn.image = img; mat.node_tree.nodes.active = tn
sc.cycles.samples = spp; sc.cycles.max_bounces = 6; sc.cycles.diffuse_bounces = 4
sc.render.bake.use_pass_direct = True; sc.render.bake.use_pass_indirect = True; sc.render.bake.use_pass_color = False
sc.render.bake.margin = 6; sc.render.bake.margin_type = 'EXTEND'

for night in (0, 1):
    t = time.time()
    (rooms.lights_room if name in rooms.ROOMS else outside.lights_out)(name, night)
    mat.node_tree.nodes['gain'].inputs[1].default_value = 3.0 if night else .25
    bpy.ops.object.bake(type='DIFFUSE')
    px = np.empty(size * size * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(size, size, 4)[::-1, :, :3]
    raw = px; px = np.maximum(denoise(px), 0)
    enc = np.sqrt(np.clip(px / 2.0, 0, 1))
    im = PI.fromarray((enc * 255 + .5).astype(np.uint8))
    im.save(f'{OUT}/{name}_{"night" if night else "day"}.png')
    print(name, night, 'mean', px[px.sum(2) > 0].mean().round(3), 'p99', np.percentile(px, 99).round(2), round(time.time() - t, 1), 's', flush=True)

me.calc_loop_triangles()
nt = len(me.loop_triangles)
tl = np.empty(nt * 3, np.int32); me.loop_triangles.foreach_get('loops', tl)
tp = np.empty(nt, np.int32); me.loop_triangles.foreach_get('polygon_index', tp)
lv = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', lv)
co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
nr = np.empty(len(me.loops) * 3, np.float32); me.corner_normals.foreach_get('vector', nr); nr = nr.reshape(-1, 3)
uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
cl = np.empty(len(me.loops) * 4, np.float32); me.color_attributes['Col'].data.foreach_get('color', cl); cl = cl.reshape(-1, 4)
pt = np.empty(len(me.polygons), np.int32); me.attributes['part'].data.foreach_get('value', pt)
tri_part = pt[tp]
yup = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1)
enc = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055)
buf = b''; views, accs, meshes, nodes = [], [], [], []
def acc(a, ct, ty, norm=False, mm=False):
    global buf
    while len(buf) % 4: buf += b'\0'
    views.append(dict(buffer=0, byteOffset=len(buf), byteLength=a.nbytes, target=34962)); buf += a.tobytes()
    d = dict(bufferView=len(views) - 1, componentType=ct, count=len(a), type=ty)
    if norm: d['normalized'] = True
    if mm: d['min'] = a.min(0).tolist(); d['max'] = a.max(0).tolist()
    accs.append(d); return len(accs) - 1
for i, pn in enumerate(k.names):
    sel = np.where(tri_part == i)[0]
    if not len(sel): continue
    lo = tl.reshape(-1, 3)[sel].ravel()
    piv = np.array(k.pivots[pn], np.float32)
    P = yup(co[lv[lo]] - piv).astype(np.float32); Nn = yup(nr[lo]).astype(np.float32)
    U = uv[lo].copy()
    if pn.startswith(('tex_', 'label_')):
        q = P - P.min(0); ext = np.maximum(P.max(0) - P.min(0), 1e-6)
        ax = 0 if ext[0] >= ext[2] else 2
        U = np.stack([q[:, 0] / ext[0], q[:, 1] / ext[1]], 1)
    U[:, 1] = 1 - U[:, 1]
    C = np.concatenate([enc(cl[lo, :3]), np.clip(cl[lo, 3:], 0, 1)], 1); C = (np.clip(C, 0, 1) * 255 + .5).astype(np.uint8)
    at = dict(POSITION=acc(P, 5126, 'VEC3', mm=True), NORMAL=acc(Nn, 5126, 'VEC3'), TEXCOORD_0=acc(U.astype(np.float32), 5126, 'VEC2'), COLOR_0=acc(C, 5121, 'VEC4', True))
    meshes.append(dict(name=pn, primitives=[dict(attributes=at)]))
    nodes.append(dict(name=pn, mesh=len(meshes) - 1, translation=yup(piv[None])[0].tolist(), extras=dict(pivot=yup(piv[None])[0].tolist())))
while len(buf) % 4: buf += b'\0'
g = dict(asset=dict(version='2.0', generator='skyt block'), scene=0, scenes=[dict(nodes=list(range(len(nodes))))], nodes=nodes, meshes=meshes, accessors=accs, bufferViews=views, buffers=[dict(byteLength=len(buf))])
js = json.dumps(g).encode(); js += b' ' * (-len(js) % 4)
with open(f'{OUT}/{name}.glb', 'wb') as f:
    f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(buf))); f.write(struct.pack('<II', len(js), 0x4E4F534A) + js); f.write(struct.pack('<II', len(buf), 0x004E4942) + buf)
print(name, 'tris', nt, 'glb', round((len(buf)) / 1e6, 2), 'MB', flush=True)

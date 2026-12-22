import bpy, bmesh, math, os, random
import numpy as np
from mathutils import Matrix, Vector, Euler

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
os.makedirs(OUT, exist_ok=True)

def srgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c)

class Kit:
    """Collects primitives into one mesh. Every face carries a part id, a colour and an emission flag."""
    def __init__(self):
        self.verts, self.faces, self.cols, self.emis, self.parts, self.smooth = [], [], [], [], [], []
        self.names = ['static']
        self.pivots = {'static': (0, 0, 0)}
        self.cur = 0; self.under = 1.5
        self.xf = [Matrix.Identity(4)]

    def part(self, name, pivot=(0, 0, 0)):
        if name not in self.names:
            self.names.append(name)
            p = self.xf[-1] @ Vector(pivot)
            self.pivots[name] = tuple(p)
        self.cur = self.names.index(name)
        return self

    def static(self):
        self.cur = 0
        return self

    def push(self, loc=(0, 0, 0), rot=(0, 0, 0), s=1):
        m = Matrix.Translation(loc) @ Euler([math.radians(a) for a in rot]).to_matrix().to_4x4() @ Matrix.Scale(s, 4)
        self.xf.append(self.xf[-1] @ m)
        return self

    def pop(self):
        self.xf.pop()
        return self

    def add_bm(self, bm, color, loc=(0, 0, 0), rot=(0, 0, 0), emit=0.0, smooth=True, cull=True, colfn=None):
        m = self.xf[-1] @ Matrix.Translation(loc) @ Euler([math.radians(a) for a in rot]).to_matrix().to_4x4()
        bm.normal_update()
        base = len(self.verts)
        bm.verts.index_update()
        world = [m @ v.co for v in bm.verts]
        self.verts += [tuple(v) for v in world]
        nm = m.to_3x3()
        c = srgb(color) if isinstance(color, str) else color
        for f in bm.faces:
            n = (nm @ f.normal).normalized()
            if cull and self.cur == 0 and (n.y > 0.75 or (n.z < -0.9 and self.under and (m @ f.calc_center_median()).z < self.under)):
                continue
            self.faces.append([base + v.index for v in f.verts])
            self.cols.append([colfn(world[v.index], (nm @ v.normal).normalized()) for v in f.verts] if colfn else c)
            self.emis.append(emit)
            self.parts.append(self.cur)
            self.smooth.append(smooth)
        bm.free()
        return self

    def box(self, size, loc=(0, 0, 0), color='#ffffff', r=0.04, rot=(0, 0, 0), emit=0.0, seg=2, cull=True):
        """loc is the centre of the bottom face."""
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1)
        bmesh.ops.scale(bm, vec=size, verts=bm.verts)
        bmesh.ops.translate(bm, vec=(0, 0, size[2] / 2), verts=bm.verts)
        r = min(r, min(size) * 0.49)
        if r > 0.002:
            bmesh.ops.bevel(bm, geom=bm.edges[:], offset=r, segments=seg, profile=0.5, affect='EDGES', clamp_overlap=True)
        return self.add_bm(bm, color, loc, rot, emit, cull=cull)

    def cyl(self, r, h, loc=(0, 0, 0), color='#ffffff', r2=None, seg=24, rot=(0, 0, 0), bev=0.02, emit=0.0, cull=True):
        bm = bmesh.new()
        r2 = r if r2 is None else r2
        bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=max(r2, 1e-4), depth=h)
        bmesh.ops.translate(bm, vec=(0, 0, h / 2), verts=bm.verts)
        if bev > 0.002 and r2 > 0.01:
            es = [e for e in bm.edges if len(e.link_faces) == 2 and any(len(f.verts) > 4 for f in e.link_faces)]
            bmesh.ops.bevel(bm, geom=es, offset=min(bev, h * .45, r * .45, r2 * .45), segments=2, profile=0.5, affect='EDGES', clamp_overlap=True)
        return self.add_bm(bm, color, loc, rot, emit, cull=cull)

    def ball(self, r, loc=(0, 0, 0), color='#ffffff', scale=(1, 1, 1), rot=(0, 0, 0), sub=3, emit=0.0, colfn=None, cull=False):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
        bmesh.ops.scale(bm, vec=scale, verts=bm.verts)
        return self.add_bm(bm, color, loc, rot, emit, cull=cull, colfn=colfn)

    def tube(self, pts, r=0.03, color='#ffffff', seg=8, emit=0.0, cull=False):
        """Round pipe along a polyline."""
        P = [Vector(p) for p in pts]
        bm = bmesh.new()
        rings = []
        up = Vector((0.123, 0.93, 0.21)).normalized()
        for i, p in enumerate(P):
            d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
            a = d.cross(up).normalized()
            b = d.cross(a).normalized()
            rings.append([bm.verts.new(p + (a * math.cos(t) + b * math.sin(t)) * r) for t in [2 * math.pi * k / seg for k in range(seg)]])
        for A, B in zip(rings, rings[1:]):
            for k in range(seg):
                bm.faces.new((A[k], A[(k + 1) % seg], B[(k + 1) % seg], B[k]))
        bm.faces.new(rings[0]); bm.faces.new(list(reversed(rings[-1])))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        return self.add_bm(bm, color, cull=cull, emit=emit)

    def quad(self, w, h, loc=(0, 0, 0), color='#ffffff', rot=(0, 0, 0), emit=0.0):
        """Faces -Y (the viewer), centred on loc."""
        bm = bmesh.new()
        v = [bm.verts.new(p) for p in ((-w/2, 0, -h/2), (w/2, 0, -h/2), (w/2, 0, h/2), (-w/2, 0, h/2))]
        bm.faces.new(v)
        return self.add_bm(bm, color, loc, rot, emit, smooth=False, cull=False)

    def flat(self, w, h, loc, color, rz=0):
        return self.quad(w, h, loc, color, (-90, 0, rz))

    def grid(self, nx, ny, w, h, z, colfn):
        bm = bmesh.new()
        V = [[bm.verts.new((-w/2 + w*i/nx, -h/2 + h*j/ny, z)) for i in range(nx + 1)] for j in range(ny + 1)]
        for j in range(ny):
            for i in range(nx): bm.faces.new((V[j][i], V[j][i+1], V[j+1][i+1], V[j+1][i]))
        m = self.xf[-1]; base = len(self.verts)
        bm.verts.index_update(); self.verts += [tuple(m @ v.co) for v in bm.verts]
        for q, f in enumerate(bm.faces):
            self.faces.append([base + v.index for v in f.verts]); self.cols.append(srgb(colfn(q % nx, q // nx))); self.emis.append(0); self.parts.append(self.cur); self.smooth.append(False)
        bm.free(); return self

    def extrude(self, outline, depth, loc=(0, 0, 0), color='#ffffff', rot=(0, 0, 0), bev=0.02, holes=(), emit=0.0, cull=True, res=8):
        """Extrudes a closed XZ outline along Y using a filled 2D curve."""
        cu = bpy.data.curves.new('o', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
        cu.extrude = max(depth / 2 - bev, 0.001); cu.bevel_depth = bev; cu.bevel_resolution = 1; cu.offset = -bev
        for poly in [outline, *holes]:
            sp = cu.splines.new('POLY'); sp.points.add(len(poly) - 1)
            for q, (x, z) in zip(sp.points, poly): q.co = (x, z, 0, 1)
            sp.use_cyclic_u = True
        ob = bpy.data.objects.new('o', cu); bpy.context.scene.collection.objects.link(ob)
        bpy.context.view_layer.update()
        me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        bm = bmesh.new(); bm.from_mesh(me)
        bmesh.ops.rotate(bm, matrix=Euler((math.pi / 2, 0, 0)).to_matrix(), verts=bm.verts)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0005)
        bpy.data.objects.remove(ob); bpy.data.curves.remove(cu)
        return self.add_bm(bm, color, loc, rot, emit, smooth=False, cull=cull)

    def text(self, s, size, loc=(0, 0, 0), color='#ffffff', depth=0.05, font=None, bev=0.0, emit=0.0, rot=(0, 0, 0), align='CENTER', cull=True):
        cu = bpy.data.curves.new('t', 'FONT'); cu.body = s; cu.size = size; cu.extrude = max(depth / 2 - bev, 0.0005); cu.bevel_depth = bev; cu.align_x = align; cu.resolution_u = 3
        if font: cu.font = bpy.data.fonts.load(font, check_existing=True)
        ob = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(ob)
        bpy.context.view_layer.update()
        me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        bm = bmesh.new(); bm.from_mesh(me)
        bmesh.ops.rotate(bm, matrix=Euler((math.pi / 2, 0, 0)).to_matrix(), verts=bm.verts)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0003)
        bpy.data.objects.remove(ob); bpy.data.curves.remove(cu)
        return self.add_bm(bm, color, loc, rot, emit, smooth=False, cull=cull)

    def blob(self, balls, color='#ffffff', res=0.05, loc=(0, 0, 0), rot=(0, 0, 0), colfn=None, cull=False, decimate=None):
        """Metaball sculpt: balls = [(x,y,z,r,(sx,sy,sz),(rx,ry,rz))...]."""
        mb = bpy.data.metaballs.new('m'); mb.resolution = res; mb.render_resolution = res; mb.threshold = 0.6
        for b in balls:
            e = mb.elements.new(type='ELLIPSOID'); e.co = b[:3]; e.radius = b[3] * 1.55
            sc = b[4] if len(b) > 4 else (1, 1, 1)
            e.size_x, e.size_y, e.size_z = sc
            if len(b) > 5: e.rotation = Euler([math.radians(a) for a in b[5]]).to_quaternion()
        ob = bpy.data.objects.new('m%d' % random.randrange(1 << 30), mb); bpy.context.scene.collection.objects.link(ob)
        bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        bpy.data.objects.remove(ob); bpy.data.metaballs.remove(mb)
        if decimate:
            o2 = bpy.data.objects.new('d', me); bpy.context.scene.collection.objects.link(o2)
            md = o2.modifiers.new('d', 'DECIMATE'); md.ratio = decimate
            bpy.context.view_layer.update()
            me2 = bpy.data.meshes.new_from_object(o2.evaluated_get(bpy.context.evaluated_depsgraph_get()))
            bpy.data.objects.remove(o2); me = me2
        bm = bmesh.new(); bm.from_mesh(me)
        for _ in range(3): bmesh.ops.smooth_vert(bm, verts=bm.verts, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
        return self.add_bm(bm, color, loc, rot, cull=cull, colfn=colfn)

    def build(self, name):
        me = bpy.data.meshes.new(name)
        me.from_pydata(self.verts, [], self.faces)
        me.update()
        ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER')
        pa = me.attributes.new('part', 'INT', 'FACE')
        pa.data.foreach_set('value', self.parts)
        me.polygons.foreach_set('use_smooth', self.smooth)
        cols = np.zeros((len(me.loops), 4), np.float32)
        i = 0
        for f, c, e in zip(self.faces, self.cols, self.emis):
            n = len(f); cols[i:i+n, :3] = np.array(c, np.float32); cols[i:i+n, 3] = e; i += n
        ca.data.foreach_set('color', cols.ravel())
        ob = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(ob)
        bm = bmesh.new(); bm.from_mesh(me)
        used = [v for v in bm.verts if not v.link_faces]
        bmesh.ops.delete(bm, geom=used, context='VERTS')
        bm.to_mesh(me); bm.free()
        m = ob.modifiers.new('wn', 'WEIGHTED_NORMAL'); m.keep_sharp = False; m.weight = 80
        bpy.context.view_layer.objects.active = ob; ob.select_set(True)
        bpy.ops.object.modifier_apply(modifier='wn')
        ob.select_set(False)
        return ob

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
    sc.cycles.use_denoising = False
    sc.world = bpy.data.worlds.new('w')
    return sc

def material():
    """Diffuse from the colour attribute; alpha drives emission."""
    m = bpy.data.materials.new('paint'); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    att = nt.nodes.new('ShaderNodeVertexColor'); att.layer_name = 'Col'
    dif = nt.nodes.new('ShaderNodeBsdfDiffuse')
    em = nt.nodes.new('ShaderNodeEmission')
    mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = 1; mul.name = 'gain'
    add = nt.nodes.new('ShaderNodeAddShader')
    nt.links.new(att.outputs['Color'], dif.inputs['Color'])
    nt.links.new(att.outputs['Color'], em.inputs['Color'])
    nt.links.new(att.outputs['Alpha'], mul.inputs[0])
    nt.links.new(mul.outputs[0], em.inputs['Strength'])
    nt.links.new(dif.outputs[0], add.inputs[0]); nt.links.new(em.outputs[0], add.inputs[1])
    nt.links.new(add.outputs[0], out.inputs[0])
    return m

def sky(strength, color):
    w = bpy.context.scene.world; w.use_nodes = True
    bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
    bg.inputs[0].default_value = (*srgb(color), 1); bg.inputs[1].default_value = strength
    o = w.node_tree.nodes.get('World Output') or w.node_tree.nodes.new('ShaderNodeOutputWorld')
    w.node_tree.links.new(bg.outputs[0], o.inputs[0])

def sun(energy, color, rot, angle=3):
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = energy; l.color = srgb(color); l.angle = math.radians(angle)
    o = bpy.data.objects.new('sun', l); o.rotation_euler = [math.radians(a) for a in rot]
    bpy.context.scene.collection.objects.link(o); return o

def point(loc, energy, color='#ffd9a0', r=0.15):
    l = bpy.data.lights.new('p', 'POINT'); l.energy = energy; l.color = srgb(color); l.shadow_soft_size = r
    o = bpy.data.objects.new('p', l); o.location = loc
    bpy.context.scene.collection.objects.link(o); return o

def area(loc, energy, size, color='#ffd9a0', rot=(0, 0, 0)):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = energy; l.color = srgb(color); l.shape = 'RECTANGLE'; l.size, l.size_y = size
    o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]
    bpy.context.scene.collection.objects.link(o); return o

def clear_lights():
    for o in [o for o in bpy.data.objects if o.type == 'LIGHT']:
        bpy.data.objects.remove(o)

def preview(path, cam_loc, target, fov=24, res=(1000, 700), spp=24):
    sc = bpy.context.scene
    cd = bpy.data.cameras.new('c'); cd.angle = math.radians(fov)
    co = bpy.data.objects.new('c', cd); co.location = cam_loc
    co.rotation_euler = (Vector(target) - Vector(cam_loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.collection.objects.link(co); sc.camera = co
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.cycles.samples = spp; sc.cycles.use_denoising = True
    sc.view_settings.view_transform = 'Standard'
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    sc.cycles.use_denoising = False
    bpy.data.objects.remove(co)

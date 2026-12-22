import bpy, os, numpy as np
def denoise(px):
    """Shows the noisy image on a plane and lets Cycles' built-in Open Image Denoise clean the render."""
    h, w, _ = px.shape
    main = bpy.context.scene
    sc = bpy.data.scenes.new('dn'); sc.render.engine = 'CYCLES'; c = sc.cycles
    c.samples = 1; c.use_adaptive_sampling = False; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB'; c.pixel_filter_type = 'BOX'; c.filter_width = .01
    cd = bpy.data.cameras.new('dc'); cd.type = 'ORTHO'; cd.ortho_scale = 1
    cam = bpy.data.objects.new('dc', cd); cam.location = (.5, .5, 1); sc.collection.objects.link(cam); sc.camera = cam
    sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.resolution_percentage = 100
    im = bpy.data.images.new('dn_in', w, h, float_buffer=True); im.colorspace_settings.name = 'Non-Color'
    a = np.ones((h, w, 4), np.float32); a[..., :3] = px[::-1]; im.pixels.foreach_set(a.ravel()); im.update()
    me = bpy.data.meshes.new('p'); me.from_pydata([(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); uv.data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1])
    ob = bpy.data.objects.new('p', me); sc.collection.objects.link(ob)
    m = bpy.data.materials.new('dn'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; t.interpolation = 'Closest'
    e = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(t.outputs[0], e.inputs[0]); nt.links.new(e.outputs[0], o.inputs[0]); me.materials.append(m)
    q = '/tmp/dn_out_%d' % os.getpid()
    sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'; sc.render.filepath = q
    bpy.ops.render.render(write_still=True, scene=sc.name)
    r = bpy.data.images.load(q + '.exr'); r.colorspace_settings.name = 'Non-Color'
    b = np.empty(w * h * 4, np.float32); r.pixels.foreach_get(b); b = b.reshape(h, w, 4)[::-1, :, :3].copy()
    for x in (im, r): bpy.data.images.remove(x)
    bpy.data.objects.remove(ob); bpy.data.objects.remove(cam); bpy.data.scenes.remove(sc)
    return b

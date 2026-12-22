from lib import *
from rooms import F9, F7, plant, rnd
import sys
N = 9
TOP = N * 3
LID = "M98 14C78 0 53 -3 33 6C13 15 3 35 8 55C11 66 18 73 28 76C22 66 21 54 27 43C37 25 66 12 98 14Z"

def lid_pts(flip=False, s=.02, n=14):
    import re
    v = [float(x) for x in re.findall(r'-?\d+\.?\d*', LID)]
    p = (v[0], v[1]); v = v[2:]; out = []
    for i in range(0, len(v), 6):
        a, b, c = (v[i], v[i+1]), (v[i+2], v[i+3]), (v[i+4], v[i+5])
        for t in [q / n for q in range(n)]:
            u = 1 - t
            out.append(tuple(u**3*p[j] + 3*u*u*t*a[j] + 3*u*t*t*b[j] + t**3*c[j] for j in (0, 1)))
        p = c
    pts = [((x - 50) * s, (50 - y) * s) for x, y in out]
    if flip: pts = [(-x, -z) for x, z in pts]
    return pts

def shell(k):
    k.under = 0
    conc, conc2 = '#e4dfd3', '#d2ccbf'
    for i in range(N + 1):
        z = i * 3
        k.box((8.5, 5.0, .25), (0, 0, z - .25), conc, r=.02, seg=1)
    k.box((.25, 4.96, TOP), (-4.225, 0, 0), conc, r=0)
    k.box((.25, 4.96, TOP), (4.225, 0, 0), conc2, r=0)
    bands = ['#f7b49a', '#fbe08a', '#bfe0a9', '#a9d3f2', '#c9bff5']
    for i in range(N * 3):
        c = bands[(i // 2) % 5]
        k.box((.03, 1.2, .96), (-4.36, -1.7 + ((i * 7) % 4) * 1.15, i + .02), c, r=0)
    for i in range(N):
        k.box((.05, .8, 1.1), (-4.37, 1.6, i * 3 + 1.0), '#5d7fb0', r=.01); k.box((.06, .96, .08), (-4.38, 1.6, i * 3 + .92), '#ffffff', r=.01)
    k.box((1.75, .12, TOP), (5.2, .55, 0), '#4b4f63', r=0)
    k.box((.2, 1.9, TOP), (6.15, -.4, 0), conc, r=.02, seg=1)
    for x in (4.45, 5.95): k.box((.1, .1, TOP + .2), (x, -1.3, 0), '#ffffff', r=.02)
    for x in (4.75, 5.65): k.box((.06, .06, TOP), (x, .4, 0), '#9aa0b5', r=0)
    for i in range(N + 1): k.box((1.7, .14, .16), (5.2, -1.3, i * 3 - .2), '#ffffff', r=.02); k.box((1.6, 1.5, .06), (5.2, -.4, i * 3 - .1), '#5e6279', r=0) if i == 0 else None
    for i in range(N): k.text(str(i), 1.5, (5.2, .47, i * 3 + .85), ['#f7b49a', '#fbe08a', '#bfe0a9', '#a9d3f2', '#c9bff5'][i % 5], .02, F9)

def lift(k):
    k.under = 0
    k.box((1.36, 1.3, .1), (0, 0, 0), '#3a3d4a', r=.02); k.box((1.36, 1.3, .1), (0, 0, 2.3), '#ffffff', r=.03)
    k.box((1.3, .06, 2.2), (0, .6, .1), '#ffd9a0', r=0); k.box((.06, 1.2, 2.2), (-.64, 0, .1), '#ffffff', r=.01); k.box((.06, 1.2, 2.2), (.64, 0, .1), '#ffffff', r=.01)
    k.box((1.0, .03, .9), (0, .56, 1.05), '#cfe8f5', r=.01); k.box((1.2, .06, .06), (0, .5, .95), '#4f39f6', r=.02)
    k.box((.9, .8, .04), (0, 0, 2.26), '#fff4d8', r=.01, emit=1, cull=False)
    k.box((.16, .04, .5), (.52, -.55, 1.0), '#c9cbd6', r=.01)
    for q in range(4): k.ball(.026, (.52, -.575, 1.1 + q * .1), '#ff7a59', sub=1, emit=1)
    for x in (-.35, .35): k.tube([(x, .1, 2.4), (x, .1, 3.0)], .02, '#1c1d2e')
    k.box((.9, .3, .12), (0, .1, 2.4), '#ff7a59', r=.03)
    k.part('door_l', (-.33, -.64, .1)); k.box((.64, .04, 2.16), (-.33, -.64, .1), '#dfe2ea', r=.01); k.box((.3, .05, 1.3), (-.33, -.65, .6), '#a9d3f2', r=.02)
    k.part('door_r', (.33, -.64, .1)); k.box((.64, .04, 2.16), (.33, -.64, .1), '#dfe2ea', r=.01); k.box((.3, .05, 1.3), (.33, -.65, .6), '#a9d3f2', r=.02); k.static()

def roof(k):
    k.box((8.5, 5.0, .06), (0, 0, 0), '#6f7488', r=0)
    for y in (-2.4,): k.box((8.5, .2, .5), (0, y, 0), '#f4f1ea', r=.03)
    for x in (-4.15, 4.15): k.box((.2, 4.58, .5), (x, 0, 0), '#f4f1ea', r=0)
    k.box((8.5, .2, .5), (0, 2.4, 0), '#f4f1ea', r=.03)
    k.box((8.62, .32, .07), (0, -2.4, .5), '#ff7a59', r=.02)
    for x in (-4.15, 4.15): k.box((.32, 4.46, .07), (x, 0, .5), '#ff7a59', r=0)
    cu = bpy.data.fonts.load(F9, check_existing=True)
    H = 3.3
    def wid(ch):
        c = bpy.data.curves.new('t', 'FONT'); c.body = ch; c.size = H; c.font = cu; o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update()
        bb = [Vector(b) for b in o.bound_box]; r = (min(b.x for b in bb), max(b.x for b in bb), max(b.y for b in bb)); bpy.data.objects.remove(o); return r
    ws = [wid(c) for c in 'SKYT']; gap = [.12, -.02, -.12]; tot = sum(w[1] - w[0] for w in ws) + sum(gap); x = -tot / 2
    print('letters width', tot, 'cap', ws[1][2], flush=True)
    z = .75
    for i, ch in enumerate('SKYT'):
        w = ws[i]; cx = x + (w[1] - w[0]) / 2
        k.part(f'letter_{i}', (cx, -1.35, z))
        for d, c, dep, e in ((0, '#4f39f6', .5, 0), (-.27, '#ffffff', .05, 1)):
            k.text(ch, H, (x - w[0], -1.35 + d, z), c, dep, F9, align='LEFT', emit=e, bev=.015 if d == 0 else 0)
        x += w[1] - w[0] + (gap[i] if i < 3 else 0)
    k.static()
    for i in range(9): k.box((.09, .09, .72), (-4 + i, -1.35, .05), '#8b8fa8', r=0); k.tube([(-4 + i, -1.3, .1), (-4 + min(i + 1, 8), -1.3, .72)], .025, '#8b8fa8', seg=5)
    k.box((8.3, .14, .08), (0, -1.35, .68), '#8b8fa8', r=.01)
    k.box((2.0, 2.2, 1.7), (5.2, .1, 0), '#ff7a59', r=.03); k.box((2.2, 2.4, .12), (5.2, .1, 1.7), '#f4f1ea', r=.03); k.box((.7, .05, 1.2), (5.5, -1.02, .1), '#c9442a', r=.02); k.box((.5, .05, .3), (4.7, -1.02, 1.05), '#c9442a', r=.01)
    for q in range(3): k.box((.44, .06, .03), (4.7, -1.04, 1.11 + q * .08), '#8c2a14', r=0)
    for x in (4.75, 5.65): k.box((.1, .1, .5), (x, -.3, 1.8), '#8b8fa8', r=0)
    k.push((5.2, -.42, 3.42)); k.cyl(1.32, .3, (0, .15, 0), '#1a1740', rot=(90, 0, 0), seg=64, bev=.05); k.cyl(1.36, .12, (0, .12, 0), '#4f39f6', rot=(90, 0, 0), seg=64, bev=.03)
    for f in (False, True): k.extrude(lid_pts(f, .0212), .1, (0, -.18, 0), '#ffffff', bev=.012, emit=1)
    k.part('iris', (0, -.16, 0)); k.cyl(.44, .14, (0, -.13, 0), '#4f39f6', rot=(90, 0, 0), seg=48, bev=.05, emit=1); k.cyl(.13, .03, (-.14, -.26, .16), '#ffffff', rot=(90, 0, 0), seg=28, bev=.008, emit=1); k.static(); k.pop()
    k.push((-3.3, 1.2, .06)); k.tube([(0, 0, 0), (0, 0, 3.9)], .035, '#8b8fa8'); [k.tube([(-.5 + q * .06, 0, 3.0 + q * .22), (.5 - q * .06, 0, 3.0 + q * .22)], .02, '#c9cbd6', seg=5) for q in range(5)]; k.pop()
    k.push((3.3, 1.5, .06)); k.tube([(0, 0, 0), (0, 0, 4.6)], .035, '#8b8fa8'); [k.tube([(-.42, 0, 3.4 + q * .25), (.42, 0, 3.4 + q * .25)], .018, '#c9cbd6', seg=5) for q in range(4)]; k.ball(.07, (0, 0, 4.65), '#ff3b3b', emit=1, sub=2); k.pop()
    def dish(n, x, y, s, a):
        k.push((x, y, .55), (0, 0, a), s); k.tube([(0, 0, 0), (0, 0, .5)], .04, '#8b8fa8'); k.part(n, (0, 0, .5))
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=20, radius=.8)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > -.5], context='VERTS'); bmesh.ops.translate(bm, vec=(0, 0, .5), verts=bm.verts)
        g = bm.faces[:]; bmesh.ops.solidify(bm, geom=g, thickness=.03); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        k.add_bm(bm, '#ffffff', (0, 0, .6), (65, 0, 0), cull=False); k.tube([(0, 0, .35), (0, -.52, .82)], .018, '#8b8fa8'); k.ball(.06, (0, -.52, .82), '#ff7a59', sub=2); k.static(); k.pop()
    dish('dish_0', -4.0, -2.3, .85, -28); dish('dish_1', 4.1, -2.25, .7, 20)
    for x, y in ((-1.8, 1.6), (.2, 1.8), (1.6, 1.3)): k.cyl(.2, .6, (x, y, .06), '#c9cbd6'); k.cyl(.3, .16, (x, y, .72), '#c9cbd6', r2=.1)
    for i, (x, y, z, a) in enumerate(((-2.9, -2.42, .57, 30), (-2.35, -2.4, .57, -50), (2.6, -2.42, .57, 60), (1.2, -2.4, .57, -30), (4.7, -.3, 4.86, -20))): pigeon(k, i, (x, y, z), a)

def pigeon(k, i, loc, a, s=1.25):
    k.push(loc, (0, 0, a), s); k.part(f'pigeon_{i}', (0, 0, 0))
    k.ball(.12, (0, 0, .15), '#8b9ac0', (.85, 1.35, .9), rot=(-14, 0, 0), sub=2); k.ball(.075, (0, -.12, .25), '#4c8a7c', (.9, .9, 1.3), sub=2); k.ball(.066, (0, -.15, .33), '#6f7ea8', sub=2)
    k.cyl(.02, .06, (0, -.2, .325), '#f6c945', r2=.003, rot=(100, 0, 0), bev=0, seg=6); k.box((.1, .16, .02), (0, .2, .12), '#5a688f', r=.008, rot=(-14, 0, 0))
    for s2 in (-1, 1): k.ball(.013, (s2 * .055, -.175, .345), '#ff7a59', sub=1); k.cyl(.008, .06, (s2 * .035, 0, 0), '#ff7a59', bev=0, seg=5)
    for n, s2 in (('l', -1), ('r', 1)): k.part(f'wing_{i}_{n}', (s2 * .08, 0, .2)); k.ball(.11, (s2 * .1, .04, .17), '#6f7ea8', (.28, 1.25, .75), sub=2)
    k.static(); k.pop()

def panel(k, v):
    k.under = .5
    paint = '#efc9b4'
    W, H, T = 2.07, 2.98, .2
    def wall(rects):
        k.part('paint')
        xs = sorted({-W/2, W/2, *[a for r in rects for a in (r[0], r[2])]}); zs = sorted({.0, H, *[a for r in rects for a in (r[1], r[3])]})
        for a, b in zip(xs, xs[1:]):
            for c, d in zip(zs, zs[1:]):
                mx, mz = (a + b) / 2, (c + d) / 2
                if any(r[0] < mx < r[2] and r[1] < mz < r[3] for r in rects): continue
                k.box((b - a, T, d - c), (mx, 0, c), paint, r=0)
        k.static()
        k.box((W, T - .02, .02), (0, 0, 0), '#b9b4a8', r=0); k.box((.025, T + .01, H), (-W/2 + .0125, 0, 0), '#b9b4a8', r=0); k.box((.025, T + .01, H), (W/2 - .0125, 0, 0), '#b9b4a8', r=0)
    def window(x0, z0, x1, z1, mull=1):
        w, h = x1 - x0, z1 - z0; cx = (x0 + x1) / 2
        k.part('glass'); k.quad(w, h, (cx, .03, z0 + h / 2)); k.static()
        for a, b, c, d in ((x0 + .07, z0, x1 - .07, z0 + .07), (x0 + .07, z1 - .07, x1 - .07, z1), (x0, z0, x0 + .07, z1), (x1 - .07, z0, x1, z1)): k.box((c - a, .1, d - b), ((a + c) / 2, 0, b), '#ffffff', r=.01, seg=1)
        for q in range(mull): k.box((.08, .09, h - .14), (x0 + w * (q + 1) / (mull + 1), 0, z0 + .07), '#ffffff', r=.01, seg=1)
    if v == 0:
        wall([(-.72, .95, .72, 2.35)]); window(-.72, .95, .72, 2.35); k.box((1.6, .2, .06), (0, -.16, .9), '#ffffff', r=.015)
    elif v == 1:
        wall([(-.72, .95, .72, 2.35)]); window(-.72, .95, .72, 2.35); k.box((1.6, .2, .06), (0, -.16, .9), '#ffffff', r=.015); k.box((1.2, .22, .2), (0, -.24, .96), '#c9643a', r=.03)
        for q in range(9): k.ball(.1, (-.5 + q * .125, -.25, 1.2 + .04 * (q % 2)), '#3f9b5b', sub=1); k.ball(.055, (-.5 + q * .125, -.33, 1.26 + .05 * (q % 3)), ['#e85d9c', '#ff7a59', '#ffffff'][q % 3], sub=1)
        k.part('glass'); k.static()
    else:
        wall([(-.78, .12, .02, 2.35), (.14, .95, .8, 2.35)]); window(-.78, .12, .02, 2.35, 0); window(.14, .95, .8, 2.35, 0)
        k.box((2.0, .85, .12), (0, -.5, .0), '#e4dfd3', r=.02)
        for x in (-.95, .95): k.box((.05, .8, .95), (x, -.5, .12), '#ffffff', r=.01)
        k.part('paint'); k.box((1.86, .05, .78), (0, -.9, .2), paint, r=.02); k.static(); k.box((2.0, .09, .07), (0, -.9, 1.04), '#ffffff', r=.02)
        for q in range(5): k.ball(.09, (.35 + q * .11, -.62, 1.15 + .05 * (q % 2)), '#5bb870', sub=1)
        k.box((.6, .24, .2), (.55, -.62, .95), '#c9643a', r=.03)

def dog(k, loc, rot, s=1.35):
    k.push(loc, rot, s)
    inv = k.xf[-1].inverted()
    TAN, BLK, CRM, DK = [srgb(c) for c in ('#e0a05c', '#2a2320', '#f3cf9d', '#b8763c')]
    def body(c, n):
        p = inv @ c
        if p.z > .42 and p.y > .1 + .12 * math.sin(p.z * 9) - (.12 if p.z > .9 else 0) and p.z < 1.32: return BLK
        if p.y < -.12 and .55 < p.z < 1.18 and abs(p.x) < .17: return CRM
        return TAN
    k.blob([(0, -.02, .86, .33, (1, .95, 1.15)), (0, .16, .6, .36, (1.02, 1, 1)), (0, .3, .36, .34, (1.08, 1, .85)), (-.27, .2, .27, .26, (.7, 1.25, .95)), (.27, .2, .27, .26, (.7, 1.25, .95)), (0, -.05, 1.16, .23, (1, 1, 1.15)),
            (-.15, -.2, .55, .12, (1, 1, 1.9)), (.15, -.2, .55, .12, (1, 1, 1.9)), (-.15, -.21, .24, .105, (1, 1, 2.1)), (.15, -.21, .24, .105, (1, 1, 2.1)),
            (-.15, -.29, .075, .1, (1, 1.45, .75)), (.15, -.29, .075, .1, (1, 1.45, .75)), (-.33, -.1, .075, .1, (1, 1.75, .75)), (.33, -.1, .075, .1, (1, 1.75, .75))], '#e0a05c', .045, colfn=body)
    k.part('dog_tail', (0, .52, .16))
    k.blob([(.08 + .13 * q, .56 + .02 * q - .012 * q * q, .13 + .012 * q * q, .11 - .008 * abs(q - 2), (1.4, .9, .9)) for q in range(6)], colfn=lambda c, n: BLK if (inv @ c).z > .17 or (inv @ c).x > .6 else DK, res=.045)
    k.part('dog_head', (0, -.04, 1.26))
    def head(c, n):
        p = inv @ c
        if p.y < -.37: return BLK
        if p.y < -.26 and p.z < 1.52: return BLK if p.z > 1.36 else TAN
        if p.z > 1.66 or p.y > .1: return DK
        return TAN
    k.blob([(0, -.08, 1.5, .27, (1.02, 1, .95)), (-.13, -.16, 1.42, .16), (.13, -.16, 1.42, .16), (0, -.34, 1.4, .135, (1.05, 1.5, .85)), (0, -.45, 1.4, .11, (1.05, 1.1, .85)), (0, .02, 1.3, .2)], colfn=head, res=.04)
    k.ball(.055, (0, -.575, 1.45), '#0e0c0c', (1.25, .8, .8), sub=2); k.box((.11, .16, .03), (.0, -.5, 1.265), '#ff7f96', r=.014, rot=(38, 0, 0))
    for x in (-1, 1):
        k.ball(.04, (x * .125, -.305, 1.555), '#160f0c', sub=2); k.ball(.013, (x * .125 - .012, -.342, 1.572), '#ffffff', sub=1, emit=1)
        k.part(f'dog_ear_{"l" if x < 0 else "r"}', (x * .16, 0, 1.64)); k.push((x * .165, -.02, 1.6), (6, x * 10, x * -14)); k.cyl(.125, .36, (0, 0, 0), '#2a2320', r2=.012, seg=14, bev=0); k.cyl(.08, .27, (0, -.052, .01), '#d99a86', r2=.008, seg=10, bev=0); k.pop(); k.part('dog_head')
    k.part('dog_collar', (0, 0, 1.2)); k.cyl(.245, .075, (0, -.05, 1.2), '#4f39f6', seg=28, bev=.02, rot=(-8, 0, 0)); k.cyl(.055, .02, (0, -.295, 1.17), '#f6c945', rot=(90, 0, 0), bev=.005)
    k.static().pop()

def tree(k, x, y, s=1, c=('#5bb870', '#3f9b5b', '#7ccf7f'), n=0):
    k.push((x, y, 0), s=s); k.tube([(0, 0, 0), (.04, 0, .8), (0, 0, 1.6), (.05, 0, 2.3)], .13, '#7c4a26', seg=10); k.tube([(0, 0, 1.4), (-.5, .05, 2.2)], .06, '#7c4a26'); k.part(f'crown_{n}', (0, 0, 1.6))
    k.blob([(0, 0, 3.0, .85), (-.75, .1, 2.55, .65), (.7, -.1, 2.6, .68), (.1, -.35, 2.45, .6), (-.3, -.2, 3.45, .55), (.4, .1, 3.4, .5)], res=.16, colfn=lambda p, n: srgb(c[2] if n.z > .45 else c[0] if n.z > -.25 else c[1])); k.static(); k.pop()

def ground(k):
    k.under = 1.2
    k.box((31, 15.5, .3), (-3.0, -3.6, -.3), '#8fcf7a', r=.14, seg=3); k.box((30.7, 15.2, .8), (-3.0, -3.6, -1.08), '#9c6a44', r=.1); k.box((30.3, 14.8, .5), (-3.0, -3.6, -1.55), '#7c4f33', r=.1)
    k.box((17.5, 1.7, .05), (3.0, -4.6, 0), '#e4dfd3', r=.02); k.box((2.2, 3.0, .055), (7.6, -3.2, 0), '#e4dfd3', r=.02)
    k.box((5.2, 1.7, .052), (-8.2, -4.75, 0), '#e4dfd3', r=.02, rot=(0, 0, 3))
    for i in range(20): k.flat(.03, 1.7, (-5.4 + i * .86, -4.6, .054), '#c9c2b4')
    k.box((8.8, .9, .12), (0, -3.05, 0), '#7a5236', r=.03)
    for i in range(24): k.ball(.26, (-4.1 + i * .36, -3.05 + .12 * math.sin(i * 2), .18), ['#3f9b5b', '#5bb870', '#4aa866'][i % 3], (1, 1, .8), sub=2); (k.ball(.07, (-4.1 + i * .36, -3.28, .36), ['#ff7a59', '#f6c945', '#e85d9c', '#ffffff'][i % 4], sub=1) if i % 2 else None)
    k.push((-12.1, -.9, 0))
    for x in (-1.5, 1.5): k.tube([(x, -.55, 0), (x, 0, 2.3)], .06, '#3e7a58'); k.tube([(x, .55, 0), (x, 0, 2.3)], .06, '#3e7a58')
    k.tube([(-1.75, 0, 2.3), (1.75, 0, 2.3)], .06, '#3e7a58'); k.tube([(-1.5, -.28, 1.2), (1.5, -.28, 1.2)], .045, '#3e7a58')
    k.part('carpet', (0, 0, 2.36)); k.box((1.7, .05, 1.75), (.1, -.12, .66), '#d9432a', r=.02); k.box((1.7, .2, .05), (.1, -.03, 2.36), '#d9432a', r=.02); k.box((1.45, .055, 1.5), (.1, -.125, .78), '#f4e3c8', r=.01); k.box((1.2, .06, 1.25), (.1, -.13, .9), '#2a63a8', r=.01); k.box((.5, .065, .5), (-.077, -.135, 1.35), '#f6c945', r=.01, rot=(0, 45, 0)); [k.box((.03, .03, .1), (-.72 + q * .1, -.12, .57), '#f4e3c8', r=0) for q in range(17)]; k.static(); k.pop()
    k.push((-7.3, -.7, 0), (0, 0, 4)); [k.box((2.3, .15, .06), (0, -.18 + q * .18, .52), '#ff7a59', r=.02) for q in range(3)]; [k.box((2.3, .06, .15), (0, .3, .72 + q * .2), '#ff7a59', r=.02) for q in range(2)]; [k.box((.1, .55, .52), (x, 0, 0), '#4b4f63', r=.02) for x in (-.9, .9)]; [k.box((.08, .07, .55), (x, .35, .5), '#4b4f63', r=.02) for x in (-.9, .9)]; k.pop()
    tree(k, -14.8, .6, 1.25, n=0); tree(k, -9.7, 1.8, 1.4, ('#7ccf7f', '#4aa866', '#a4e08c'), n=1); tree(k, -5.9, 1.6, 1.0, n=2); tree(k, 11.1, .8, 1.15, ('#7ccf7f', '#4aa866', '#a4e08c'), n=3)
    dog(k, (-9.0, -3.1, 0), (0, 0, 22))
    k.part('dog_ball', (-7.55, -3.9, .05)); k.ball(.2, (-7.55, -3.9, .2), '#ff7a59'); k.static()
    for x, y in ((-6.0, -3.6), (3.4, -5.9), (-15.2, -4.0)):
        k.cyl(.14, .1, (x, y, 0), '#4b4f63'); k.tube([(x, y, 0), (x, y, 3.2), (x + .06, y, 3.36), (x + .2, y, 3.42), (x + .5, y, 3.42)], .05, '#4b4f63'); k.box((.55, .24, .1), (x + .62, y, 3.36), '#4b4f63', r=.04); k.box((.42, .16, .04), (x + .62, y, 3.335), '#fff0c8', r=.01, emit=1, cull=False)
    for i in range(60):
        x, y = rnd.uniform(-17.5, 11.5), rnd.uniform(-10.4, 3.2)
        if y > -5.8 and y < -2.4 and x > -10 or (-4.8 < x < 10.5 and y > -3): continue
        for q in range(3): k.cyl(.035, rnd.uniform(.12, .24), (x + q * .07, y, 0), '#5bb870', r2=.004, bev=0, seg=5, rot=(rnd.uniform(-14, 14), rnd.uniform(-14, 14), 0))
        if i % 3 == 0: k.ball(.05, (x + .1, y - .05, .24), ['#ffffff', '#f6c945', '#e85d9c'][i % 9 // 3], sub=1)
    k.push((8.05, 0, 0))
    k.box((3.5, 3.2, 3.15), (0, .25, 0), '#fbe08a', r=.03); k.box((3.6, 3.3, .5), (0, .25, 0), '#c9bff5', r=.02); k.box((3.9, 4.1, .2), (0, -.35, 3.15), '#ff7a59', r=.05); k.box((3.7, 3.7, .06), (0, -.3, 3.35), '#f4f1ea', r=.01)
    k.box((1.9, .1, 2.65), (-.6, -1.38, .06), '#ffffff', r=.03)
    for x in (-1.05, -.15): k.box((.8, .08, 2.45), (x, -1.44, .1), '#4f39f6', r=.03); k.box((.52, .1, 1.35), (x, -1.45, .85), '#ffd9a0', r=.03, emit=.6); k.box((.52, .1, .34), (x, -1.45, .32), '#3a28c8', r=.02)
    for x in (-.72, -.48): k.tube([(x, -1.5, .9), (x, -1.58, .95), (x, -1.58, 1.65), (x, -1.5, 1.7)], .03, '#f6c945')
    k.box((2.4, 1.3, .1), (-.6, -2.0, 0), '#d2ccbf', r=.02); k.box((1.5, .7, .03), (-.6, -2.1, .1), '#7c4a26', r=.01)
    k.box((.5, .12, .16), (-.6, -1.7, 2.92), '#fff0c8', r=.04, emit=1)
    k.push((1.02, -1.42, 0)); k.box((1.02, .14, 1.86), (0, 0, .78), '#2a2b40', r=.07, seg=3); k.box((.92, .05, 1.76), (0, -.07, .83), '#c9cbd6', r=.05, seg=3)
    k.cyl(.27, .05, (0, -.1, 2.24), '#1a1740', rot=(90, 0, 0), seg=40, bev=.01)
    for f in (False, True): k.extrude(lid_pts(f, .0043, 8), .03, (0, -.165, 2.24), '#ffffff', bev=.003)
    k.part('eye2', (0, -.16, 2.24)); k.cyl(.09, .035, (0, -.155, 2.24), '#4f39f6', rot=(90, 0, 0), seg=28, bev=.01, emit=1); k.cyl(.026, .01, (-.03, -.188, 2.27), '#ffffff', rot=(90, 0, 0), bev=0, seg=14, emit=1); k.static()
    for q in range(4): k.box((.34, .02, .022), (.0, -.1, 1.83 + q * .045), '#4b4f63', r=.004)
    for q in range(4):
        z = 1.58 - q * .195; k.part(f'btn_{q}', (.0, -.1, z)); k.box((.78, .07, .155), (0, -.11, z), ['#ff7a59', '#4f39f6', '#2a2b40', '#1f9d55'][q], r=.03, seg=3); k.part(f'tex_btn{q}', (0, -.11, z)); k.quad(.68, .115, (0, -.148, z + .078)); k.static()
    k.pop()
    k.box((.7, .5, 1.0), (2.35, -1.2, 0), '#3e7a58', r=.05); k.box((.76, .56, .1), (2.35, -1.2, 1.0), '#2f5f45', r=.03)
    for x in (-2.05,): k.ball(.55, (x, -1.75, .35), '#3f9b5b', (1, .9, .95)); k.ball(.4, (x + .45, -2.0, .25), '#5bb870')
    k.ball(.5, (3.2, -1.9, .3), '#4aa866'); k.pop()

def clouds(k):
    k.under = 0
    for i in range(3):
        k.part(f'cloud_{i}', (i * 8, 0, 0)); sh = [[(0, 0, .5, .9), (-1.1, 0, .25, .65), (1.0, 0, .35, .75), (1.9, 0, .1, .45), (-1.9, 0, .05, .4), (.3, 0, .95, .6)], [(0, 0, .4, .8), (1.0, 0, .2, .6), (-.9, 0, .2, .55), (.35, 0, .8, .5)], [(0, 0, .3, .6), (-.9, 0, .2, .5), (.9, 0, .25, .5), (1.7, 0, .05, .38), (-.35, 0, .65, .42)]][i]
        k.push((i * 8, 0, 0)); k.blob([(x, y, z, r, (1, .8, .85)) for x, y, z, r in sh] + [(0, 0, 0, .6, (2.6 - i * .5, .7, .45))], '#ffffff', .13); k.pop()
    k.static()

SETS = dict(shell=shell, lift=lift, roof=roof, panel0=lambda k: panel(k, 0), panel1=lambda k: panel(k, 1), panel2=lambda k: panel(k, 2), ground=ground, clouds=clouds)

def lights_out(name, night):
    clear_lights()
    if not night:
        sky(.78, '#cfe4ff'); sun(2.55, '#fff0d2', (50, 0, 32), 2); return
    sky(.34, '#5468c8'); sun(.34, '#a9b8ff', (55, 0, -40), 6)
    if name == 'roof': area((0, -1.95, 2.0), 60, (8, 2), '#cfc8ff', (-90, 0, 0)); point((-3, -3.5, 1.5), 20, '#8f80ff'); area((5.2, -1.4, 3.2), 24, (2, 2), '#8f80ff', (90, 0, 0))
    if name == 'lift': area((0, 0, 2.2), 26, (.8, .7), '#ffd9a0')
    if name == 'ground':
        for x, y in ((-6.0, -3.6), (3.4, -5.9), (-15.2, -4.0)): point((x + .62, y, 3.2), 130, '#ffc98a', .15)
        area((7.45, -1.9, 2.85), 40, (1.4, .4), '#ffd9a0'); area((7.45, -2.0, 1.4), 14, (1.4, 1.4), '#ffd9a0', (90, 0, 0)); point((-9.2, -5.6, 2.4), 46, '#ffd9b0', .5)
    if name == 'shell': [area((5.2, -.6, i * 3 + 2.7), 6, (1.2, .8), '#ffd9a0') for i in range(9)]

if __name__ == '__main__':
    cams = dict(roof=((-4, -19, 1.2), (.8, 0, 2.4), 30), shell=((-7, -34, 24), (1, 0, 20), 30), lift=((-2, -8, 1.6), (0, 0, 1.4), 26), panel0=((-2, -8, 2), (0, 0, 1.5), 26), panel1=((-2, -8, 2), (0, 0, 1.5), 26), panel2=((-2, -8, 2), (0, 0, 1.5), 26), ground=((-9, -26, 6), (-3, -2, 1.5), 42), clouds=((8, -30, 1), (8, 0, .5), 40), dog=((-9.4, -14, 2.6), (-9.2, -3, 1.1), 26), door=((7, -13, 2.6), (8, -1, 1.6), 24))
    for name in sys.argv[1:]:
        base = 'ground' if name in ('dog', 'door') else name
        sc = reset(); k = Kit(); SETS[base](k); ob = k.build(name); ob.data.materials.append(material()); print(name, len(ob.data.polygons), flush=True)
        lights_out(base, 0); c = cams[name]; preview(f'{OUT}/pv_{name}_0.png', c[0], c[1], c[2], (760, 460), 10)

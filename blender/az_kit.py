# AZHAR : kit modulaire Blender « médina, palais, sanctuaire, falaises ».
# Pisé aux arêtes adoucies, acrotères arrondis, bandeaux, socles chanfreinés, bouts de poutres, chéneaux,
# portes à arc outrepassé (écoinçons en zellige, vantail clouté), fenêtres en retrait (volets, grille, treillis),
# moucharabieh en encorbellement, corniches taillées d'escalade, merlons, caisses cerclées, jarres, planches,
# colonnes (base, fût, chapiteau cubique), coupoles patinées, lanternes de laiton, braseros, portail, tour de bois.
# Repère Blender : X = long du mur, -Y = extérieur (devient +Z dans le jeu), Z = hauteur ; façade à Y = 0.
# Rien ne passe derrière la façade (Y > 0) : le corps du bâtiment reste plein, les retraits se lisent par les tableaux.
# Matières (remplacées par nom dans le jeu, textures projetées en coordonnées monde) :
# az_pise, az_pierre, az_bois, az_zellige, az_fer, az_laiton, az_vitre, az_ombre, az_cuivre, az_terre, az_treillis, az_lueur.
import bpy, bmesh, math, os
from mathutils import Vector, Matrix

OUT = '/home/claude/azkit/az_kit.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(n, c, r=.8, m=0.):
    x = bpy.data.materials.new(n); x.use_nodes = True; b = x.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m; return x
M = {k: mat(k, c, r, m) for k, c, r, m in [
    ('az_pise', (.8, .65, .5), .92, 0), ('az_pierre', (.85, .78, .66), .85, 0), ('az_bois', (.45, .3, .18), .8, 0), ('az_zellige', (.3, .5, .5), .35, 0),
    ('az_fer', (.08, .07, .06), .55, .8), ('az_laiton', (.7, .52, .28), .4, .85), ('az_vitre', (.03, .04, .05), .1, .2), ('az_ombre', (.02, .015, .01), .9, 0),
    ('az_cuivre', (.25, .45, .42), .6, .3), ('az_terre', (.6, .3, .17), .85, 0), ('az_treillis', (.4, .26, .15), .8, 0), ('az_lueur', (1, .7, .35), .5, 0)]}

def racine(nom):
    o = bpy.data.objects.new(nom, None); bpy.context.collection.objects.link(o); return o

def lie(root, bm, m, bv=0., seg=1, ang=40):
    me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(o); o.data.materials.append(M[m]); o.parent = root
    if bv > 0:
        md = o.modifiers.new('b', 'BEVEL'); md.width = bv; md.segments = seg; md.limit_method = 'ANGLE'; md.angle_limit = math.radians(ang)
        bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.modifier_apply(modifier='b'); o.select_set(False)
    for p in o.data.polygons: p.use_smooth = False
    return o

def boite(root, m, x0, x1, y0, y1, z0, z1, bv=0., seg=1, rot=None, cent=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.)
    for v in bm.verts: v.co = Vector(((x0 + x1) / 2 + v.co.x * (x1 - x0), (y0 + y1) / 2 + v.co.y * (y1 - y0), (z0 + z1) / 2 + v.co.z * (z1 - z0)))
    if rot: bmesh.ops.rotate(bm, verts=bm.verts, cent=Vector(cent or ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)), matrix=rot)
    return lie(root, bm, m, bv, seg)

def extrude(root, m, pts, a0, a1, axe, bv=0., seg=1):
    """polygone 2D extrudé : axe 'x' -> pts (y, z) ; 'y' -> pts (x, z) ; 'z' -> pts (x, y)"""
    def P(u, v, w):
        return (w, u, v) if axe == 'x' else (u, w, v) if axe == 'y' else (u, v, w)
    bm = bmesh.new(); a = [bm.verts.new(P(u, v, a0)) for u, v in pts]; b = [bm.verts.new(P(u, v, a1)) for u, v in pts]; n = len(pts)
    f0 = bm.faces.new(a[::-1]); f1 = bm.faces.new(b)
    for i in range(n): j = (i + 1) % n; bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if n > 4 and bv <= 0: bmesh.ops.triangulate(bm, faces=[f0, f1], quad_method='BEAUTY', ngon_method='EAR_CLIP')  # faces concaves (arcs) : découpe sûre
    return lie(root, bm, m, bv, seg)

def tour(root, m, prof, seg=16, cap=True):
    """révolution autour de Z d'un profil [(r, z)]"""
    bm = bmesh.new(); vs = [bm.verts.new((max(r, 1e-4), 0, z)) for r, z in prof]
    es = [bm.edges.new((vs[i], vs[i + 1])) for i in range(len(vs) - 1)]
    bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1), steps=seg, angle=2 * math.pi, use_duplicate=False)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return lie(root, bm, m)

def cyl(root, m, r1, r2, z0, z1, seg=12, x=0, y=0, rot=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r1, radius2=r2, depth=z1 - z0)
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0, 0, (z0 + z1) / 2))
    if rot: bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=rot)
    bmesh.ops.translate(bm, verts=bm.verts, vec=(x, y, 0))
    return lie(root, bm, m)

def arc(cx, cz, r, a0, a1, n=14):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cz + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]

def fer_a_cheval(w, zc, r):
    """arc outrepassé d'ouverture w (demi-largeur) : angles de départ et arrivée"""
    dz = math.sqrt(max(r * r - w * w, 0)); a = math.degrees(math.atan2(-dz, -w)) % 360; return zc - dz, a, 180 - a  # z de naissance, angle gauche (~200°), angle droit (~-20°)

def baie(root, w, zc, r, z0, y0, y1, m, top=0):
    """panneau plein qui épouse une ouverture en fer à cheval : rectangle jusqu'à la naissance puis arc"""
    zn, aL, _ = fer_a_cheval(w, zc, r); aR = 180 - aL  # aL ~ 203°, aR ~ -23° (337°)
    pts = [(-w, z0), (w, z0), (w, zn)] + arc(0, zc, r, aR, aL, 12)[1:-1] + [(-w, zn)]
    return extrude(root, m, pts, y0, y1, 'y')

def ecoincon(root, w, zc, r, zt, y0, y1, m, F=None):
    """plaque entre l'arc et le linteau ; le bord extérieur F (> r) laisse le fer à cheval déborder sans se recouper"""
    F = F or r + .04; zn, aL, _ = fer_a_cheval(w, zc, r); aR = 180 - aL
    pts = [(-F, zn), (-w, zn)] + list(reversed(arc(0, zc, r, aR, aL, 12)))[1:-1] + [(w, zn), (F, zn), (F, zt), (-F, zt)]
    return extrude(root, m, pts, y0, y1, 'y')

def anneau(root, w, zc, r, e, y0, y1, m):
    zn, aL, _ = fer_a_cheval(w, zc, r); aR = 180 - aL
    o = arc(0, zc, r + e, aR, aL, 12); i = arc(0, zc, r, aR, aL, 12)
    bm = bmesh.new(); A = [bm.verts.new((x, y0, z)) for x, z in o]; I = [bm.verts.new((x, y0, z)) for x, z in i]
    A2 = [bm.verts.new((x, y1, z)) for x, z in o]; I2 = [bm.verts.new((x, y1, z)) for x, z in i]
    for k in range(len(o) - 1):
        bm.faces.new((A[k], A[k + 1], I[k + 1], I[k])); bm.faces.new((A2[k], I2[k], I2[k + 1], A2[k + 1]))
        bm.faces.new((A[k], A2[k], A2[k + 1], A[k + 1])); bm.faces.new((I[k], I[k + 1], I2[k + 1], I2[k]))
    bm.faces.new((A[0], I[0], I2[0], A2[0])); bm.faces.new((A[-1], A2[-1], I2[-1], I[-1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return lie(root, bm, m)

# ---------------- pisé : arêtes, acrotère, bandeau, socle ----------------
r = racine('angle')  # chaîne d'angle adoucie 0,36 × 0,36, hauteur 1 (mise à l'échelle)
rr = .12; sq = []; A = .15
for cx, cy, a0 in [(A - rr, A - rr, 0), (-A + rr, A - rr, 90), (-A + rr, -A + rr, 180), (A - rr, -A + rr, 270)]: sq += arc(cx, cy, rr, a0, a0 + 90, 5)
extrude(r, 'az_pise', sq, 0, 1, 'z')
r = racine('angle_t'); boite(r, 'az_pise', -.15, .15, -.15, .15, -.02, .1, bv=.06, seg=2)

r = racine('coiffe')  # section unité, sommet arrondi : acrotères, chaperons, merlons
extrude(r, 'az_pise', [(-.5, 0), (.5, 0), (.5, .5)] + arc(0, .5, .5, 0, 180, 10)[1:-1] + [(-.5, .5)], -.5, .5, 'x')
# (l'arc unité monte à 1 : mis à l'échelle de la hauteur réelle, il devient une ellipse douce)

r = racine('bandeau'); extrude(r, 'az_pise', [(0, 0), (-.1, 0)] + arc(-.1, .07, .07, 270, 450, 6)[1:-1] + [(-.1, .14), (0, .14)], -.5, .5, 'x')
r = racine('socle'); extrude(r, 'az_pierre', [(0, 0), (-.16, 0), (-.16, .4), (-.07, .5), (0, .5)], -.5, .5, 'x', bv=.012)
r = racine('corniche'); extrude(r, 'az_pierre', [(0, -.45), (0, 0), (-.46, 0), (-.46, -.08), (-.38, -.1), (-.32, -.15), (-.26, -.23), (-.18, -.3), (-.1, -.36), (-.04, -.42)], -.5, .5, 'x', bv=.01)

# ---------------- bois : poutres, chéneaux, planches ----------------
r = racine('poutre'); cyl(r, 'az_bois', .085, .08, 0, .34, seg=9, rot=Matrix.Rotation(math.pi / 2, 3, 'X')); boite(r, 'az_bois', -.07, .07, -.36, -.3, -.06, .06, bv=.02)
r = racine('cheneau'); t = Matrix.Rotation(-.14, 3, 'X')
boite(r, 'az_bois', -.09, .09, -.8, .02, -.06, -.03, rot=t, cent=(0, 0, 0)); boite(r, 'az_bois', -.09, -.06, -.8, .02, -.06, .05, rot=t, cent=(0, 0, 0)); boite(r, 'az_bois', .06, .09, -.8, .02, -.06, .05, rot=t, cent=(0, 0, 0))
boite(r, 'az_bois', -.11, .11, -.2, -.12, -.2, -.05, bv=.01)
r = racine('planche'); boite(r, 'az_bois', -.125, .125, -.5, .5, 0, .07)
r = racine('longeron'); boite(r, 'az_bois', -.5, .5, -.5, .5, 0, 1, bv=.02)

# ---------------- porte à arc outrepassé 1,72 × 2,58 ----------------
r = racine('porte'); W2 = .6; ZC, RA = 1.66, .66
boite(r, 'az_pierre', -.86, -W2, -.16, 0, 0, 2.58, bv=.015); boite(r, 'az_pierre', W2, .86, -.16, 0, 0, 2.58, bv=.015)
boite(r, 'az_pierre', -.86, .86, -.17, 0, 2.42, 2.58, bv=.015)
ecoincon(r, W2, ZC, RA + .08, 2.42, -.11, 0, 'az_zellige', .84)
anneau(r, W2, ZC, RA, .08, -.16, 0, 'az_pierre')
baie(r, W2, ZC, RA, 0, -.05, -.01, 'az_bois')
for z in (.35, 1.05, 1.6): boite(r, 'az_fer', -W2 + .02, W2 - .02, -.065, -.045, z, z + .07)
for i in range(4):
    for j in range(5):
        x = -.39 + i * .26; z = .22 + j * .34
        boite(r, 'az_fer', x - .02, x + .02, -.07, -.05, z - .02, z + .02)  # clous
boite(r, 'az_bois', -.005, .005, -.056, -.045, 0, 2.2)  # joint des deux vantaux
boite(r, 'az_fer', .16, .24, -.09, -.05, 1.1, 1.18, bv=.02)  # heurtoir

# ---------------- fenêtre 1,5 × 1,5 (volets ouverts) ----------------
r = racine('fenetre'); W2, ZC, RA = .5, .98, .52
boite(r, 'az_pise', -.66, -W2, -.1, 0, 0, 1.56, bv=.02); boite(r, 'az_pise', W2, .66, -.1, 0, 0, 1.56, bv=.02)
boite(r, 'az_pise', -.66, .66, -.1, 0, -.06, .06, bv=.02)
ecoincon(r, W2, ZC, RA, 1.56, -.1, 0, 'az_pise', .64)
baie(r, W2, ZC, RA, .02, -.03, -.015, 'az_vitre', 0)
boite(r, 'az_bois', -.02, .02, -.045, -.02, .02, 1.5); boite(r, 'az_bois', -W2, W2, -.045, -.02, .62, .66)
for s in (-1, 1):
    x0, x1 = (-1.02, -.7) if s < 0 else (.7, 1.02)
    boite(r, 'az_bois', x0, x1, -.05, -.01, .04, 1.3, bv=.01)
    for k in range(4): z = .2 + k * .27; boite(r, 'az_bois', x0 + .03, x1 - .03, -.06, -.045, z, z + .06)

# ---------------- petite fenêtre grillagée 1,1 × 1,6 ----------------
r = racine('fenetre_h'); W2, ZC, RA = .36, 1.2, .4
boite(r, 'az_pise', -.55, -W2, -.09, 0, 0, 1.62, bv=.02); boite(r, 'az_pise', W2, .55, -.09, 0, 0, 1.62, bv=.02)
boite(r, 'az_pierre', -.58, .58, -.14, 0, -.05, .06, bv=.02)
ecoincon(r, W2, ZC, RA, 1.62, -.09, 0, 'az_pise', .53)
baie(r, W2, ZC, RA, .06, -.03, -.015, 'az_vitre', 0)
for x in (-.2, 0, .2): boite(r, 'az_fer', x - .012, x + .012, -.085, -.06, .06, 1.42)
for z in (.5, 1.0): boite(r, 'az_fer', -W2, W2, -.085, -.06, z - .012, z + .012)

# ---------------- baie à treillis (moucharabieh plat) 1,8 × 2,4 ----------------
r = racine('fenetre_m'); W2, ZC, RA = .72, 1.62, .74
boite(r, 'az_pierre', -.9, -W2, -.12, 0, 0, 2.4, bv=.02); boite(r, 'az_pierre', W2, .9, -.12, 0, 0, 2.4, bv=.02)
boite(r, 'az_pierre', -.9, .9, -.12, 0, 0, .1, bv=.02)
ecoincon(r, W2, ZC, RA, 2.4, -.12, 0, 'az_pierre', .88)
baie(r, W2, ZC, RA, .1, -.012, -.004, 'az_ombre', 0)
baie(r, W2, ZC, RA, .1, -.07, -.05, 'az_treillis', 0)

# ---------------- moucharabieh en encorbellement 1,5 × 1,9 × 0,62 ----------------
r = racine('moucha'); D = .62
boite(r, 'az_bois', -.82, .82, -D - .04, 0, -.14, 0, bv=.015)
for x in (-.6, .6): extrude(r, 'az_bois', [(0, -.14), (-.5, -.14), (0, -.62)], x - .05, x + .05, 'x', bv=.01)
boite(r, 'az_ombre', -.75, .75, -.02, -.005, 0, 1.9)
boite(r, 'az_treillis', -.74, .74, -D, -D + .03, 0, 1.9); boite(r, 'az_treillis', -.78, -.75, -D, 0, 0, 1.9); boite(r, 'az_treillis', .75, .78, -D, 0, 0, 1.9)
for x in (-.78, .72):
    boite(r, 'az_bois', x, x + .06, -D - .02, -D + .04, 0, 1.9, bv=.01)
boite(r, 'az_bois', -.8, .8, -D - .03, -D + .04, .92, .98); boite(r, 'az_bois', -.8, .8, -D - .03, -D + .05, 0, .06)
boite(r, 'az_bois', -.9, .9, -D - .12, 0, 1.9, 2.0, bv=.015)
extrude(r, 'az_bois', [(0, 2.0), (-D - .12, 2.0), (-D - .16, 1.97), (0, 2.22)], -.92, .92, 'x', bv=.01)

# ---------------- corniche taillée d'escalade (sommet à 0, profondeur 0,24) ----------------
r = racine('prise'); extrude(r, 'az_pierre', [(0, -.16), (-.19, -.16), (-.235, -.12), (-.245, -.04), (-.225, 0), (0, 0)], -.5, .5, 'x', bv=.012)

# ---------------- caisse cerclée, jarre ----------------
r = racine('caisse'); boite(r, 'az_bois', -.47, .47, -.47, .47, .02, .98, bv=.02)
for sx in (-1, 1):
    for sy in (-1, 1): boite(r, 'az_bois', sx * .5 - .06, sx * .5 + .06, sy * .5 - .06, sy * .5 + .06, 0, 1, bv=.015)
for z in (.2, .78):
    boite(r, 'az_fer', -.505, .505, -.505, .505, z, z + .04)
for s in (-1, 1):
    boite(r, 'az_bois', -.44, .44, s * .485 - .015, s * .485 + .015, .46, .54); boite(r, 'az_bois', s * .485 - .015, s * .485 + .015, -.44, .44, .46, .54)
r = racine('jarre'); tour(r, 'az_terre', [(0, 0), (.15, 0), (.17, .04), (.28, .18), (.32, .32), (.3, .44), (.24, .56), (.15, .64), (.13, .68), (.17, .72), (.17, .76), (.13, .76), (.12, .7)], seg=12)
cyl(r, 'az_ombre', .12, .12, .70, .705, seg=12)
for s in (-1, 1):
    boite(r, 'az_terre', s * .26 - .02, s * .26 + .02, -.025, .025, .46, .62, rot=Matrix.Rotation(s * .35, 3, 'Y'))  # anses

# ---------------- colonne : base, fût (hauteur 1), chapiteau ; rayon unité ----------------
r = racine('colonne_b'); boite(r, 'az_pierre', -1.3, 1.3, -1.3, 1.3, 0, .18, bv=.03); tour(r, 'az_pierre', [(0, .18), (1.18, .18), (1.2, .22), (1.1, .3), (1.0, .3), (0, .3)], seg=16)
r = racine('colonne_f'); tour(r, 'az_pierre', [(0, 0), (1, 0), (.97, .5), (.9, 1), (0, 1)], seg=16)
r = racine('colonne_c'); tour(r, 'az_pierre', [(0, 0), (1.0, 0), (1.06, .03), (1.0, .07), (.95, .07), (0, .07)], seg=16)
tour(r, 'az_pierre', [(0, .07), (.95, .07), (1.1, .25), (1.32, .42), (0, .42)], seg=4)
boite(r, 'az_pierre', -1.35, 1.35, -1.35, 1.35, .42, .56, bv=.025)

# ---------------- coupoles (tambour, côtes, épi) rayon unité ----------------
def coupole(nom, md):
    r = racine(nom)
    tour(r, 'az_pise', [(0, 0), (1.08, 0), (1.08, .06), (1.04, .1), (1.04, .45), (0, .45)], seg=24)
    tour(r, 'az_zellige', [(1.045, .26), (1.05, .26), (1.05, .36), (1.045, .36)], seg=24)
    tour(r, md, [(0, .45), (1.02, .45), (1.05, .63), (.98, .9), (.8, 1.2), (.52, 1.45), (.22, 1.62), (0, 1.73)], seg=24)
    for k in range(8):
        a = k * math.pi / 4; pts = [(1.06, .5), (1.0, .9), (.82, 1.2), (.54, 1.45), (.24, 1.62)]
        bm = bmesh.new(); prev = None
        for i in range(len(pts) - 1):
            (r0, z0), (r1, z1) = pts[i], pts[i + 1]
            for (ra, za), (rb, zb) in [((r0, z0), (r1, z1))]:
                vs = [bm.verts.new((ra * math.cos(a) + dx * math.sin(a), ra * math.sin(a) - dx * math.cos(a), za + dz)) for dx, dz in [(-.025, 0), (.025, 0)]] + \
                     [bm.verts.new((rb * math.cos(a) + dx * math.sin(a), rb * math.sin(a) - dx * math.cos(a), zb + dz)) for dx, dz in [(.025, 0), (-.025, 0)]]
                bm.faces.new(vs)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); o = lie(r, bm, md)
        sol = o.modifiers.new('s', 'SOLIDIFY'); sol.thickness = .03; bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.modifier_apply(modifier='s'); o.select_set(False)
    tour(r, 'az_laiton', [(0, 1.7), (.06, 1.7), (.07, 1.76), (.04, 1.8), (.09, 1.88), (.07, 1.96), (.03, 1.99), (.025, 2.15), (0, 2.25)], seg=10)
coupole('coupole_v', 'az_cuivre'); coupole('coupole_b', 'az_pise')

# ---------------- lanterne de laiton (origine = point d'accroche du modèle d'origine) ----------------
r = racine('lanterne')
cyl(r, 'az_lueur', .095, .095, -.26, .02, seg=8)
cyl(r, 'az_laiton', .14, .03, .02, .16, seg=8); cyl(r, 'az_laiton', .12, .12, .0, .03, seg=8)
cyl(r, 'az_laiton', .06, .11, -.3, -.26, seg=8)
for k in range(8):
    a = k * math.pi / 4; x, y = .1 * math.cos(a), .1 * math.sin(a); boite(r, 'az_laiton', x - .009, x + .009, y - .009, y + .009, -.27, .01)
tour(r, 'az_laiton', [(0, .16), (.025, .16), (.02, .22), (0, .24)], seg=6)

# ---------------- brasero (k = 1) ----------------
r = racine('brasero'); tour(r, 'az_laiton', [(0, .08), (.16, .08), (.3, .17), (.42, .3), (.45, .33), (.4, .33), (.28, .22), (0, .2)], seg=16)
for k in range(3):
    a = k * 2 * math.pi / 3; boite(r, 'az_fer', -.025, .025, .22, .26, 0, .22, rot=Matrix.Rotation(a, 3, 'Z'), cent=(0, 0, 0))
cyl(r, 'az_fer', .2, .2, .06, .09, seg=12)
tour(r, 'az_ombre', [(0, .2), (.28, .22), (.36, .28), (0, .28)], seg=12)

# ---------------- portail et tour de bois (ajustés à la boîte) ----------------
r = racine('portail'); boite(r, 'az_bois', -.5, .5, -.45, .45, 0, 1, bv=.01)
for i in range(1, 9): x = -.5 + i / 9; boite(r, 'az_ombre', x - .003, x + .003, -.46, .46, .01, .99)
for z in (.1, .37, .63, .9): boite(r, 'az_fer', -.49, .49, -.5, .5, z - .025, z + .025)
for i in range(12):
    for z in (.1, .37, .63, .9): x = -.45 + i * .082; boite(r, 'az_fer', x - .008, x + .008, -.51, .51, z - .008, z + .008)
r = racine('tourbois'); boite(r, 'az_bois', -.47, .47, -.47, .47, 0, 1)
for k in range(1, 12): z = k / 12; boite(r, 'az_ombre', -.48, .48, -.48, .48, z - .004, z + .004)
for sx in (-1, 1):
    for sy in (-1, 1): boite(r, 'az_bois', sx * .5 - .05, sx * .5 + .05, sy * .5 - .05, sy * .5 + .05, 0, 1.04, bv=.01)
for s in (-1, 1):
    for rot in (.7, -.7):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.)
        for v in bm.verts: v.co = Vector((v.co.x * .05, s * .51 + v.co.y * .04, .5 + v.co.z * 1.35))
        bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, s * .51, .5), matrix=Matrix.Rotation(rot, 3, 'Y')); lie(r, bm, 'az_bois')
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.)
        for v in bm.verts: v.co = Vector((s * .51 + v.co.x * .04, v.co.y * .05, .5 + v.co.z * 1.35))
        bmesh.ops.rotate(bm, verts=bm.verts, cent=(s * .51, 0, .5), matrix=Matrix.Rotation(rot, 3, 'X')); lie(r, bm, 'az_bois')

bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_apply=True, export_yup=True, export_texcoords=False, export_normals=True)
print('OK', OUT, sum(len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'))

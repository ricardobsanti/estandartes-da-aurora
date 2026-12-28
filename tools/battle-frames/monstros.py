# Monstros comuns dos Capítulos I e II, repintados com o mesmo kit dos chefes: Cascudo da Maré, Mariposa, Ninho de Coral,
# Larva, Espinheiro, Esporeira, Eco e Sentinela Rúnica. Mesmo desenho e mesmas cores de sempre; mais volume e mais quadros.
# python monstros.py            → grava assets/monstro-*.png e imprime as medidas
# python monstros.py prova.png nome:clip:quadro,… colunas zoom
import math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from pintura import *
import ermitao as kit
import ceifeira as base
import regente as reg

W, H, AX, AY = 230, 210, 115, 172
SCALE = .5
# Cada bicho no tamanho que a sala comporta: nenhum pode cobrir a Aurora.
ESC = dict(cascudo=.42, mariposa=.41, ninho=.44, larva=.38, espinheiro=.42, esporeira=.46)
S, C, PI = math.sin, math.cos, math.pi
_g = nd.gaussian_filter(np.random.default_rng(5).standard_normal((H * 2, W * 2)), 1.9)
_g = _g / _g.std() * .06
grain = lambda dx, dy: np.roll(_g, (int(round(dy)), int(round(dx))), (0, 1))[:H, :W]
ell = lambda x, y, rx, ry, a=0., n=20: place([(C(v) * rx, S(v) * ry) for v in np.linspace(0, 2 * PI, n, endpoint=False)], x, y, a)
lerp = lambda a, b, k: a + (b - a) * k
dark = lambda T, k=.68: [tuple(int(v * k) for v in c) for c in T]


def fat(t, q, c, m=None):
    """Traço de dois pontos: sobrevive à redução."""
    q = np.asarray(q, float)
    for d in ((0, 0), (1, 0), (0, 1), (1, 1)):
        t.line(q + d, c, m)


def gema(t, x, y, r, L, on=1.):
    t.flat([(x, y - r * 1.3 - 2), (x + r + 2, y), (x, y + r * 1.3 + 2), (x - r - 2, y)], L[0], INK)
    t.flat([(x, y - r * 1.3), (x + r, y), (x, y + r * 1.3), (x - r, y)], L[1 if on < .6 else 2])
    t.flat([(x, y - r * 1.3), (x, y), (x - r, y)], L[2 if on < .6 else 3])
    if on > .3:
        t.flat([(x, y - r * .6), (x + r * .5, y), (x, y + r * .6), (x - r * .5, y)], L[4])


# ---------- Cascudo ----------
CASCO = ramp('0e2430 1a4450 2e6e76 4f9c98 86c8b4 cdeed2')
PINCA = ramp('3a1420 7a2c2a c0522e ec8a48 ffc27a ffe8b8')
OURO = ramp('4a2e24 96683a d8a45a ffe0a0')
RUNA = ramp('134e58 2a9ca0 74e6d6 d8fff0 ffffff')


def garra(t, x, y, a, op, T, big, flip=1):
    """Pinça: palma gorda e dois dedos serrilhados."""
    P = lambda q: place([(u * big, v * big * flip) for u, v in q], x, y, a)
    k = op * 26
    t.blob(place([(u * big, v * big * flip) for u, v in ((4, 4), (16, 7), (30, 6), (36, 2), (24, 1), (12, 0))], x, y, a + k * .6 * flip), dark(T, .85), 5, bias=.02)
    t.blob(spline(P([(-7, -5), (4, -11), (16, -10), (18, -2), (14, 6), (2, 9), (-7, 5)]), 4), T, 8, bias=.04)
    q = place([(u * big, v * big * flip) for u, v in ((6, -10), (18, -14), (32, -10), (39, -1), (28, -3), (16, -2))], x, y, a - k * flip)
    m = t.blob(q, T, 6, bias=.05)
    for u in (20, 27):
        c = place([(u * big, -3 * big * flip)], x, y, a - k * flip)[0]
        t.dots([c, (c[0] + 1, c[1])], T[5])
    c = P([(3, -4)])[0]
    t.dots([c, (c[0] + 1, c[1]), (c[0], c[1] + 1), (c[0] + 1, c[1] + 1)], T[5])


def cascudo(o):
    o = dict(dict(b=0., step=None, r=(41, -15, -6.), op=.2, l=(33, -20, -4.), lop=.1, lid=0, tilt=0., tuck=0., spin=None, crack=0, eye=0., flat=0., dead=0), **o)
    t = Tela(W, H, AX, AY)
    if o['spin'] is not None:                                  # enrolado: a carapaça vira bola e as placas giram
        x, y, R = 0, -33, 33
        m = t.blob(ell(x, y, R, R), CASCO, 20, tex=grain(0, 0))
        for i in range(6):
            a = o['spin'] + i * PI / 3
            q = [(x + C(a + k * .9) * R * k, y + S(a + k * .9) * R * k) for k in np.linspace(.18, 1, 9)]
            fat(t, q, CASCO[0], m)
            fat(t, np.array(q) + (2, 1), CASCO[4 if S(a) < .1 else 3], m)
            c = (x + C(a + 1.25) * R * .82, y + S(a + 1.25) * R * .82)
            t.blob(ell(*c, 4.4, 4.4), OURO, 3, bias=.1)
        t.blob(ell(x, y, 9, 9), OURO, 6, bias=.05)
        gema(t, x, y, 4, RUNA)
        for v in np.arange(o['spin'], o['spin'] + 6.2, .9):
            t.line([(x + C(v) * (R - 1), y + S(v) * (R - 1)), (x + C(v + .4) * (R - 1), y + S(v + .4) * (R - 1))], CASCO[5 if S(v) < -.3 else 2], m)
        return t.image()
    k = o['tuck']
    y0 = -o['b'] - 9 * (1 - k) + 12 * k + o['flat'] * 1.6
    # Patas: quatro de cada lado, passo alternado.
    for far in (1, 0):
        for i in range(4):
            bx = -30 + i * 17 + (6 if far else 0)
            ph = 0 if o['step'] is None else o['step'] + i * PI * .5 + far * PI
            st = o['step'] is not None
            fx = bx + (i - 1.5) * 13 + (9 * C(ph) if st else 0)
            fy = (-4 if far else 3) - (max(0, S(ph)) * 9 if st else 0)
            hip = (bx, -20 + y0)
            fx, fy = lerp(fx, bx * .8, k), lerp(fy, -6, k)
            kn = ((hip[0] + fx) / 2 + (i - 1.5) * 8, min(hip[1], fy) - 1 + 8 * k + o['flat'])
            T = dark(PINCA, .6) if far else PINCA[:5]
            t.tube([hip, kn], 6.4, 5.2, T, smooth=False, bias=.04)
            t.tube([kn, (fx, fy)], 5.2, 1.8, T, smooth=False, bias=.04)
    x, y, a = o['l']
    if k < .7:
        t.tube([(18, -24 + y0), ((18 + x) / 2 + 3, (-24 + y) / 2 + y0 + 3), (x, y + y0)], 4.4, 4, dark(PINCA, .66), smooth=True)
        garra(t, x, y + y0, a, o['lop'], dark(PINCA, .72), .74)
    # Ventre e cabeça.
    t.blob(spline([(-34, -22 + y0), (0, -28 + y0), (34, -24 + y0), (30, -12 + y0), (4, -7 + y0), (-28, -11 + y0)], 5), PINCA[:5], 9, bias=-.1)
    if k < .8:
        for s, ex in ((0, 33), (1, 42)):                       # olhos em hastes
            ey = -46 + y0 + 14 * k + o['eye'] + s * 3
            t.tube([(ex - 8, -24 + y0), (ex, ey)], 3.4, 2.8, PINCA if s else dark(PINCA, .75), smooth=False)
            t.blob(ell(ex + 1, ey - 2, 6, 6.4), ramp('7a4020 e8b050 fff0b4 ffffff') if not o['lid'] else PINCA[:4], 4, bias=.05)
            if not o['lid']:
                t.flat([(ex + 1, ey - 5), (ex + 5, ey - 5), (ex + 5, ey + 1), (ex + 1, ey + 1)], INK)
            elif o['lid'] == 2:
                t.line([(ex - 2, ey - 4), (ex + 4, ey + 1)], INK)
                t.line([(ex + 4, ey - 4), (ex - 2, ey + 1)], INK)
    # Carapaça: cúpula em três placas, aro de latão, cracas e runa.
    P = lambda q: place(q, -5, -24 + y0, o['tilt'])
    m = t.blob(spline(P([(-43, 6), (-42, -12), (-28, -33), (-4, -42), (20, -35), (35, -16), (37, 4), (18, 10), (-24, 11)]), 6), CASCO, 21, bias=.02, tex=grain(0, y0))
    for q in ([(-38, -14), (-14, -23), (14, -21), (34, -12)], [(-30, -29), (-8, -35), (18, -32)]):
        q = spline(P(q), 7, False)
        fat(t, q + (0, 1), CASCO[0], m)
        t.line(q + (0, 3), CASCO[4], m)
        t.line(q + (0, 4), CASCO[4], m)
    for q in ([(-20, -22), (-22, -8), (-18, 4)], [(8, -22), (9, -8), (6, 6)], [(-2, -35), (-3, -24)]):
        fat(t, P(q), CASCO[1], m)
    q = spline(P([(-43, 4), (-22, 9), (4, 10), (24, 7), (37, 1)]), 6, False)
    for d, c in ((-3, 0), (-2, 1), (-1, 2), (0, 3), (1, 2), (2, 1)):
        t.line(q + (0, d), OURO[c], m | nd.binary_dilation(m, iterations=2))
    for u, v, r in ((-32, -4, 4), (-26, 1, 3.2), (-35, 2, 2.6)):   # cracas
        c = P([(u, v)])[0]
        t.blob(ell(*c, r, r), ramp('5a6a70 a8b4a8 e8eedc'), 3)
        t.set(*c, INK)
    c = P([(-6, -15)])[0]
    gema(t, *c, 5.2, RUNA, .2 if o['dead'] else 1.)
    if o['crack']:
        fat(t, P([(14, -36), (10, -26), (18, -18), (12, -8), (20, 2)]), INK, m)
        fat(t, P([(18, -18), (28, -14)]), INK, m)
    if k < .7:
        x, y, a = o['r']
        sh = (27, -21 + y0)
        t.tube([sh, ((sh[0] + x) / 2 + 4, (sh[1] + y + y0) / 2 + 6), (x, y + y0)], 6, 5, PINCA)
        garra(t, x, y + y0, a, o['op'], PINCA, 1.08)
    return t.image()


def cascudo_clips():
    c = {}
    osc = lambda n, f: [f(i / n * 2 * PI) for i in range(n)]
    c['idle'] = osc(8, lambda a: dict(b=1.6 * S(a), r=(38, -30 + 2 * S(a - .7), -12 + 4 * S(a - .7)), l=(30, -26 + 2 * S(a - 1.4), -4 + 4 * S(a - 1.4)), op=.2 + .18 * max(0, S(a)), lop=.1 + .2 * max(0, S(a - 2)), eye=1.2 * S(a - 1)))
    c['walk'] = osc(8, lambda a: dict(b=1.8 * abs(S(a)), step=a, tilt=1.6 * S(a), r=(39 + 2 * S(a), -31, -10 + 4 * S(a)), l=(31 - 2 * S(a), -27, -6), op=.25, eye=S(2 * a)))
    R = dict(r=(26, -62, -62.), op=1., l=(26, -36, -30.), lop=.6, tilt=-9., b=3.)
    Z = dict(r=(52, -22, 8.), op=0., l=(40, -22, 0.), lop=0., tilt=6., b=-2.)
    I = dict(b=0., r=(41, -15, -6.), op=.2, l=(33, -20, -4.), lop=.1, tilt=0.)
    m = lambda a, b, k: {q: tuple(lerp(u, v, k) for u, v in zip(a[q], b[q])) if isinstance(a[q], tuple) else lerp(a[q], b[q], k) for q in a}
    c['raise'] = [m(I, R, k) for k in (.3, .75, 1.05, 1.)]
    c['snap'] = [m(R, Z, .55), Z, dict(Z, op=.05)]
    c['recover'] = [m(Z, I, k) for k in (.3, .7, 1)]
    c['tuck'] = [dict(tuck=k, b=0., r=(38 - 14 * k, -30 + 8 * k, -12 + 40 * k), l=(30 - 12 * k, -26 + 6 * k, 20 * k), lid=1 if k > .5 else 0) for k in (.25, .55, .85, 1.)]
    c['roll'] = [dict(spin=i / 8 * PI / 3 * 2) for i in range(8)]
    c['dizzy'] = osc(6, lambda a: dict(b=-3., tilt=5 * S(a), lid=2, eye=2 * S(2 * a), r=(42, -14 + 2 * S(a), 24.), op=.6, l=(32, -14, 20.), lop=.5, flat=2.))
    c['broken'] = [dict(b=-2., tilt=-8., lid=2, crack=1, r=(30, -40, -50.), op=.9, flat=2.), dict(b=-3., tilt=-4., lid=2, crack=1, r=(38, -24, 10.), op=.7, flat=3.)]
    c['dying'] = [dict(b=2., tilt=-14., lid=2, crack=1, r=(26, -52, -70.), op=1.), dict(b=-4., tilt=-6., lid=2, crack=1, flat=3., r=(36, -26, 10.), op=.8), dict(b=-9., tilt=4., lid=1, crack=1, flat=5., r=(44, -8, 26.), op=.5, l=(34, -8, 20.), dead=1), dict(b=-11., tilt=6., lid=1, crack=1, flat=6., r=(46, -4, 30.), op=.45, l=(36, -5, 24.), dead=1)]
    return c


# ---------- Mariposa ----------
ASA = ramp('1c1430 38285c 5e4690 8a6ab8 b99ad4 e6d2ee')
ASA2 = ramp('24122e 542a54 8c4878 bc6c94 e4a4b4 f8dcd8')
PELO = ramp('2a2030 5e4c5e 9c8890 ccbcb0 f0e6d2 fffaf0')
AMBAR = ramp('7a3010 e07a20 ffc050 fff0b0 ffffff')


def asa(t, x, y, s, op, up, T2, tele, seed):
    """Asa de cá ou de lá: a de cima larga com ocelo, a de baixo em cauda. `op` 0–1 abre; `up` levanta."""
    w = .28 + .72 * op
    P = lambda q: place([(s * u * w, v) for u, v in q], x, y, -s * up)
    low = P([(2, 2), (18, 4), (38, 14), (44, 30), (34, 44), (24, 38), (17, 47), (9, 30), (2, 14)])
    m = t.blob(spline(low, 5), ASA2, 12, bias=-.03 if s > 0 else .02)
    for q in ([(4, 6), (20, 18), (34, 40)], [(4, 8), (12, 24), (17, 44)], [(6, 5), (28, 14), (41, 26)]):
        fat(t, P(q), ASA2[1], m)
    c = P([(29, 28)])[0]
    t.flat(ell(*c, 5.5 * w, 6), ASA2[4], ASA2[0])
    t.flat(ell(*c, 2.6 * w, 3), AMBAR[1])
    top = P([(1, 0), (10, -16), (32, -36), (56, -44), (62, -34), (56, -14), (46, 4), (24, 12), (4, 8)])
    m = t.blob(spline(top, 5), ASA, 14, bias=-.03 if s > 0 else .03)
    for q in ([(4, -2), (26, -20), (56, -40)], [(4, 0), (30, -10), (58, -24)], [(4, 2), (28, 2), (48, -2)]):
        fat(t, P(q), ASA[1], m)
    e = spline(P([(56, -44), (60, -33), (54, -14), (45, 3)]), 7, False)
    fat(t, e - (s * 4 * w, 0), ASA[4], m)
    fat(t, e - (s * 7 * w, 0), ASA[1], m)
    for i in range(1, len(e), 4):
        t.dots([e[i] - (s * 2, 0), e[i] - (s * 2, 1)], ASA2[4])
    c = P([(34, -17)])[0]                                      # ocelo: acende antes do mergulho
    for r, col in ((9.5, INK), (8.4, ASA2[4]), (6, ASA[0]), (4.4, AMBAR[2 if tele else 1]), (2.2, AMBAR[4 if tele else 3])):
        t.flat(ell(*c, max(2, r * w), r), col)


def mariposa(o):
    o = dict(dict(op=1., up=0., tele=0, dy=0., lean=0., legs=0., ant=0., dead=0), **o)
    t = Tela(W, H, AX, AY)
    x, y = o['lean'], -46 - o['dy']
    for s in (1, -1):
        asa(t, x + s * 5, y - 2, s, max(0, min(1, o['op'])), o['up'], None, o['tele'], s)
    for s in (-1, 1):                                           # antenas de pluma
        q = spline([(x + s * 4, y - 20), (x + s * 13, y - 36 + 2 * S(o['ant'])), (x + s * 27, y - 46 + 3 * S(o['ant'] - .8))], 9, False)
        for i in range(3, len(q), 3):
            for d in (-1, 1):
                t.line([q[i], (q[i][0] + s * 1 + d * 5, q[i][1] - 3 - d * 2)], PELO[2 if d > 0 else 3])
        fat(t, q, PELO[4])
    for s in (-1, 1):                                           # patinhas
        for i in range(3):
            a = (x + s * 6, y + 4 + i * 5)
            t.tube([a, (a[0] + s * (7 - o['legs'] * 3), a[1] + 5), (a[0] + s * (5 + 4 * o['legs']), a[1] + 13 + 6 * o['legs'])], 1.8, 1., PELO[:4])
    m = t.blob(spline([(x - 9, y + 4), (x + 9, y + 4), (x + 8, y + 22), (x + 2, y + 38), (x - 2, y + 38), (x - 8, y + 22)], 5), PELO, 9, bias=-.05)
    for i in range(4):
        fat(t, [(x - 8, y + 11 + i * 7), (x, y + 13 + i * 7), (x + 8, y + 11 + i * 7)], ASA[1], m)
    t.blob(spline([(x - 13, y - 6), (x - 7, y - 15), (x + 7, y - 15), (x + 13, y - 6), (x + 11, y + 6), (x + 5, y + 12), (x, y + 8), (x - 5, y + 12), (x - 11, y + 6)], 5), PELO, 8, bias=.06)
    for i in range(7):                                          # gola felpuda
        a = PI * (.06 + .88 * i / 6)
        c = (x + C(a) * 12, y - 2 + S(a) * 10)
        t.blob([(c[0] - 4, c[1] - 4), (c[0] + 4, c[1] - 4), (c[0] + C(a) * 4, c[1] + 6)], PELO[1:], 3, bias=.04)
    t.blob(spline([(x - 9, y - 12), (x - 6, y - 23), (x + 6, y - 23), (x + 9, y - 12), (x, y - 5)], 5), ASA, 7, bias=.04)
    for s in (-1, 1):
        e = (x + s * 5.5, y - 13)
        t.blob(ell(*e, 4.8, 5.2), AMBAR[:4] if not o['dead'] else ASA[:4], 4, bias=.12 + .15 * o['tele'])
        if o['dead']:
            t.line([(e[0] - 2, e[1] - 2), (e[0] + 2, e[1] + 2)], INK)
        else:
            t.dots([(e[0] - 2, e[1] - 2), (e[0] - 1, e[1] - 2), (e[0] - 2, e[1] - 1)], AMBAR[4])
    return t.image()


def mariposa_clips():
    c = {}
    c['flap'] = [dict(op=.62 + .38 * C(a), up=24 * S(a), dy=2.4 * S(a - .6), ant=a) for a in (i / 8 * 2 * PI for i in range(8))]
    c['tele'] = [dict(op=.8 - .1 * i, up=30 + 6 * i, tele=1, dy=2 + i * 1.5, ant=i, legs=.3 * i) for i in range(4)]
    c['dive'] = [dict(op=.36 + .08 * (i % 2), up=-30 - 5 * (i % 2), tele=1, lean=6, legs=1., ant=i * 2, dy=-2) for i in range(4)]
    c['dying'] = [dict(op=1, up=30, dead=1, dy=4), dict(op=.6, up=-14, dead=1, dy=-14, lean=3), dict(op=.9, up=-40, dead=1, dy=-32, lean=5, legs=.6), dict(op=.95, up=-52, dead=1, dy=-40, lean=6, legs=.8)]
    return c


# ---------- Ninho ----------
CORAL = ramp('2c1030 642046 a83c66 dc6c86 f6a8a4 ffdccc')
SACO = ramp('2a0f34 5a1e50 96386e c86288 ec9ca4 ffd8cc')
PEDRA = ramp('14202c 263a48 40606a 6c8f90 a4bfb4')


def ramo(t, x, y, a, L, r, d, w, T, seed):
    """Galho de coral que se divide, com pontas claras."""
    q = math.radians(a + 3 * S(w - seed))
    e = (x + C(q) * L, y + S(q) * L)
    t.tube([(x, y), ((x + e[0]) / 2 + 2 * S(seed * 3), (y + e[1]) / 2), e], r, r * .78, T, bias=.04)
    if d:
        for s, k in ((-1, .74), (.1, .9), (1, .62)):
            ramo(t, *e, a + s * (26 + 10 * rnd(seed, d)), L * k, r * .74, d - 1, w, T, seed + s)
    else:
        t.blob(ell(e[0], e[1], r * 1.15, r * 1.15), T[2:], 3, bias=.14)


def ninho(o):
    o = dict(dict(sw=0., op=0., w=0., fall=0., lit=1.), **o)
    t = Tela(W, H, AX, AY)
    f, sw = o['fall'], o['sw']
    t.blob(spline([(-46, -4), (-30, -13), (0, -16), (32, -13), (47, -3), (34, 6), (0, 9), (-34, 6)], 5), PEDRA, 9, tex=grain(0, 0))
    for x, y, a, L, s in ((-24, -10, -128, 22, 1), (26, -10, -52, 22, 2), (-12, -14, -104, 26, 3), (14, -14, -78, 26, 4)):
        ramo(t, x, y, a - (a + 90) * -f * 1.6, L * (1 - .4 * f) * 1.1, 7, 1, o['w'], dark(CORAL, .72)[:5], s)
    rx, ry = 27 + 4 * sw - 2 * f, (31 + 4 * sw) * (1 - .58 * f)
    cy = -12 - ry * .86
    m = t.blob(spline([(-rx * .8, cy + ry * .8), (-rx, cy + ry * .1), (-rx * .8, cy - ry * .6), (-rx * .38, cy - ry), (rx * .38, cy - ry), (rx * .8, cy - ry * .6), (rx, cy + ry * .1), (rx * .8, cy + ry * .8), (0, cy + ry)], 6), SACO, 17, bias=.02, tex=grain(3, 9) * .7)
    for i, (u, v) in enumerate(((-.5, -.2), (.3, -.35), (-.1, .15), (.55, .2), (-.55, .4), (.15, .55))):   # ovos que brilham sob a pele
        c = (u * rx, cy + v * ry)
        r = 5.2 + 1.2 * S(o['w'] - i) + sw
        t.flat(ell(*c, r + 1.5, r + 1.5), SACO[1])
        t.blob(ell(*c, r, r), SACO[2:] if o['lit'] > .3 else SACO[:4], 4, bias=.06 + .1 * sw * (o['lit'] > .3), ink=None)
        if o['lit'] > .3:
            t.dots([(c[0] - 2, c[1] - 2), (c[0] - 1, c[1] - 2), (c[0] - 2, c[1] - 1)], SACO[5])
    for q in ([(-.9, .3), (-.3, .05), (.1, -.4)], [(.85, 0), (.35, .1), (.1, .8)], [(-.35, .9), (-.3, .5), (-.75, .1)]):
        t.line(spline([(u * rx, cy + v * ry) for u, v in q], 6, False), SACO[1], m)
    my, mw = cy - ry * .96, rx * (.46 + .12 * o['op'])           # boca
    t.blob(ell(0, my, mw + 5, 7 + 3 * o['op']), CORAL, 5, bias=.06)
    t.flat(ell(0, my, mw, 4 + 3 * o['op']), (28, 8, 30), CORAL[1])
    if o['op'] > .1 and o['lit'] > .3:
        t.flat(ell(0, my + 1, mw * .74, 2.6 + 2.4 * o['op']), AMBAR[1])
        t.flat(ell(0, my + 1, mw * .44, 1.4 + 1.4 * o['op']), AMBAR[3])
    for i in range(6):
        a = PI * i / 5
        c = (C(a) * mw, my + S(a) * (4 + 3 * o['op']))
        t.flat([(c[0] - 2.4, c[1]), (c[0] + 2.4, c[1]), (c[0] - C(a) * 3, c[1] - 5)], CORAL[5], CORAL[0])
    for x, y, a, L, s in ((-36, -3, -118, 21, 5), (37, -3, -62, 20, 6), (-22, 3, -142, 13, 7), (25, 3, -36, 13, 8)):
        ramo(t, x, y, a - (a + 90) * -f * 1.4, L * (1 - .3 * f) * 1.1, 7, 1, o['w'], CORAL, s)
    return t.image()


def ninho_clips():
    c = {'idle': [dict(sw=.25 + .25 * S(a), w=a) for a in (i / 10 * 2 * PI for i in range(10))]}
    c['pulse'] = [dict(sw=k, op=p, w=i * .8) for i, (k, p) in enumerate(((.1, 0), (.7, .1), (.3, .2), (1.1, .4), (.7, .6), (1.6, .9), (1.9, 1.), (.2, 1.)))]
    c['dying'] = [dict(sw=2.2, op=1., w=1.), dict(sw=.6, op=1., w=2., fall=.3, lit=0.), dict(sw=0., op=.7, w=3., fall=.7, lit=0.), dict(sw=0., op=.5, w=3.4, fall=.95, lit=0.), dict(sw=0., op=.5, w=3.6, fall=1., lit=0.)]
    return c


# ---------- Larva ----------
def larva(o):
    o = dict(dict(a=0., amp=1., rear=0., st=0., dead=0), **o)
    t = Tela(W, H, AX, AY)
    n = 7
    pts = []
    for i in range(n):
        u = i / (n - 1)
        x = -30 + u * (54 + o['st'] * 16) - (o['rear'] * 10 if i > 3 else 0)
        y = -9 - max(0, S(o['a'] - u * 4.6)) * 7 * o['amp'] - (max(0, u - .4) ** 1.25 * 62 * o['rear'])
        pts.append((x, y + (3 if o['dead'] else 0)))
    for i, (x, y) in enumerate(pts[:-1]):
        for s in (0, 1):
            t.tube([(x, y + 5), (x + 2 + 2 * S(o['a'] - i), min(1, y + 13))], 2.2, 1.1, CORAL[1:4], smooth=False)
    t.tube([pts[0], (pts[0][0] - 8, pts[0][1] - 5), (pts[0][0] - 13, pts[0][1] - 13)], 2.8, 1., CORAL)
    for i, (x, y) in enumerate(pts):
        r = (6.2, 7.6, 8.6, 9, 9, 9, 10.4)[i]
        m = t.blob(ell(x, y, r, r * .96), SACO if i % 2 else CORAL, 7, bias=.05)
        if i < n - 1:
            t.dots([(x - 1, y - r + 3), (x, y - r + 3), (x - 1, y - r + 4), (x, y - r + 4)], SACO[5])
            t.tube([(x - 1, y - r + 1), (x - 3, y - r - 5)], 1.8, .8, CORAL[3:], smooth=False)
    x, y = pts[-1]
    for s in (0, 1):
        t.tube([(x + 2 - s * 5, y - 8), (x + 5 - s * 6, y - 16), (x + 10 - s * 8, y - 19)], 1.6, 1.2, CORAL[2:])
    if o['dead']:
        t.line([(x + 1, y - 4), (x + 6, y + 1)], INK)
        t.line([(x + 6, y - 4), (x + 1, y + 1)], INK)
    else:
        t.blob(ell(x + 4, y - 2, 3.8, 4.4), AMBAR[:4], 3, bias=.1)
        t.dots([(x + 5, y - 2), (x + 5, y - 1), (x + 6, y - 2), (x + 6, y - 1)], INK)
    k = 1 if o['rear'] or o['st'] > .3 else 0
    t.tube([(x + 6, y + 5), (x + 13, y + 4 - 3 * k), (x + 13, y + 8 - 3 * k)], 2.4, 1., PELO[2:])
    t.tube([(x + 3, y + 7), (x + 9, y + 9 + 2 * k), (x + 12, y + 8 + 3 * k)], 2.4, 1., PELO[2:])
    im = t.image()
    im = im.resize((round(W * 1.3), round(H * 1.3)), 0)
    x0, y0 = round(AX * 1.3) - AX, round(AY * 1.3) - AY
    return im.crop((x0, y0, x0 + W, y0 + H))


def larva_clips():
    c = {'crawl': [dict(a=i / 8 * 2 * PI) for i in range(8)]}
    c['rear'] = [dict(a=1., amp=.4, rear=k) for k in (.4, .8, 1.)]
    c['lunge'] = [dict(a=2., amp=.2, rear=.3, st=.8), dict(a=2., amp=.1, st=1.1)]
    c['dying'] = [dict(a=1., amp=1.4, st=-.2, dead=1), dict(a=2.2, amp=.5, st=-.5, dead=1), dict(a=2.2, amp=.1, st=-.7, dead=1)]
    return c


# ---------- Espinheiro ----------
FOLHA = ramp('10241f 1f4434 356b45 5c9354 93bf66 d4e892')
CASCA = ramp('1c1420 3c2626 6a4430 96693f c4955a efcd8e')
SEIVA = ramp('3a5a14 86b428 d0ec60 faffb4 ffffff')
SEIVA2 = ramp('7a3c0c e08420 ffc850 fff4b0 ffffff')


def espinheiro(o):
    o = dict(dict(step=None, body=(0, -38), pitch=0., jaw=.25, hot=0, sp=1., tail=0., w=0., flat=0., dead=0, ft=(0, 0, 0, 0)), **o)
    t = Tela(W, H, AX, AY)
    bx, by = o['body']
    a = o['pitch']
    P = lambda q: place(q, bx, by, a)
    L = SEIVA2 if o['hot'] else SEIVA
    st = o['step']

    def pata(hx, fx, far, ph, i):
        T = dark(CASCA, .62) if far else CASCA
        h = P([(hx, 8)])[0]
        x = fx + o['ft'][i] + (11 * C(st + ph) if st is not None else 0)
        y = (-4 if far else 1) - (max(0, S(st + ph)) * 10 if st is not None else 0)
        k = ((h[0] + x) / 2 + (-6 if hx < 0 else 7), (h[1] + y) / 2 - 5)
        t.tube([tuple(h), k], 12, 8, T, smooth=False, bias=.02)
        t.tube([k, (x, y - 3)], 8, 5.6, T, smooth=False, bias=.02)
        t.blob([(x - 8, y - 7), (x + 6, y - 8), (x + 14, y - 2), (x + 13, y + 1), (x - 9, y + 1)], T, 4, bias=.04)
        for u in (3, 8):
            t.set(x + u, y, T[-1])
        if not far:
            fat(t, [(h[0] - 2, h[1] + 4), (k[0] - 1, k[1])], CASCA[1])
            c = ((h[0] + k[0]) / 2, (h[1] + k[1]) / 2)
            reg.leaf(t, c[0], c[1] - 4, 120 if hx < 0 else 60, 13, 5, FOLHA)

    pata(-20, -28, True, PI, 0)
    pata(22, 28, True, 0, 1)
    # Cauda de espinhos.
    q = P([(-30, 0), (-44, -2 + 5 * o['tail']), (-56, -12 + 9 * o['tail']), (-66, -14 + 16 * o['tail'])])
    t.tube(q, 7, 2, FOLHA)
    for i, (c, d) in enumerate(((q[1], -110), (q[2], -130), (q[1], 70), (q[3], 180))):
        reg.leaf(t, c[0], c[1], d, 13, 4, CASCA[2:], rib=False)
    # Tronco de sarça e a carapaça de folhas espinhentas.
    t.blob(spline(P([(-34, 2), (-24, -16), (6, -22), (30, -14), (34, 6), (16, 17), (-18, 16)]), 5), dark(FOLHA, .8), 14, tex=grain(bx, by))
    for q in ([(-28, 6), (-6, 2), (20, 10)], [(-22, 12), (4, 10), (26, 2)]):
        t.tube(P(q), 3, 2, CASCA[1:])
    rows = (((-30, -6, -150, 26), (-14, -12, -128, 30), (4, -14, -104, 30), (20, -12, -76, 26)), ((-24, 0, -160, 26), (-8, -5, -138, 32), (9, -7, -112, 32), (24, -4, -84, 24)), ((-14, 6, -170, 24), (2, 3, -150, 28), (17, 2, -126, 24)))
    for r, row in enumerate(rows):
        for i, (u, v, d, l) in enumerate(row):
            c = P([(u, v)])[0]
            d = d + a + 3 * S(o['w'] - i * .8 - r) + (1 - o['sp']) * -22
            l = l * (.8 + .22 * o['sp'])
            reg.leaf(t, c[0], c[1], d, l, 9.5, FOLHA, bias=.03 * r)
            e = (c[0] + C(math.radians(d)) * l, c[1] + S(math.radians(d)) * l)
            t.flat([(e[0] - 2, e[1] - 1), (e[0] + 1, e[1] + 2), (e[0] + C(math.radians(d)) * 8, e[1] + S(math.radians(d)) * 8)], CASCA[5], INK)
    # Cabeça: anel de casca com a boca de seiva.
    hx, hy = P([(38, 0)])[0]
    Q = lambda q: place(q, hx, hy, a * 1.3)
    j = o['jaw'] * 13
    for d, l in ((-160, 20), (-128, 24), (-98, 22), (150, 16)):
        c = Q([(-6, -4)])[0]
        reg.leaf(t, *c, d + a, l, 6.5, FOLHA, rib=False)
    t.blob(spline(Q([(-14, 4), (-6, 6 + j), (10, 8 + j), (20, 5 + j), (14, 14 + j), (-4, 17 + j * .8), (-14, 12)]), 4), CASCA, 7, bias=-.02)
    t.flat(Q([(-8, 0), (18, -1), (19, 5 + j), (4, 9 + j), (-8, 7)]), (22, 10, 16))
    if not o['dead']:
        t.flat(Q([(-6, 2), (12, 1), (12, 4 + j * .7), (-4, 5 + j * .5)]), L[1])
        t.flat(Q([(-5, 3), (7, 2), (6, 3 + j * .5), (-4, 4 + j * .3)]), L[2])
    t.blob(spline(Q([(-16, -2), (-10, -15), (4, -19), (17, -13), (24, -4), (21, 3), (8, 1), (-6, 3), (-15, 6)]), 5), CASCA, 9, bias=.04)
    for u in (0, 8, 16):
        t.flat(Q([(u - 2.6, 1), (u + 2.6, 1), (u + 1, 7)]), CASCA[5], INK)
        t.flat(Q([(u - 1.6, 7 + j), (u + 3, 6 + j), (u, 1 + j)]), CASCA[5], INK)
    for q in ([(-12, -4), (-2, -9), (10, -8)], [(-6, -14), (4, -15)]):
        t.line(Q(q), CASCA[1])
    if o['dead']:
        fat(t, Q([(5, -8), (12, -5)]), INK)
    else:
        t.flat(Q([(3, -10), (13, -7), (13, -3), (6, -4)]), INK)
        t.flat(Q([(5, -8), (12, -6), (11, -4), (7, -5)]), L[2])
        t.set(*Q([(9, -6)])[0], L[4])
    pata(-22, -34, False, 0, 2)
    pata(20, 22, False, PI, 3)
    return t.image()


def espinheiro_clips():
    c = {'idle': [dict(body=(0, -38 + 1.4 * S(a)), jaw=.2 + .12 * S(a), tail=.4 * S(a - 1), w=a) for a in (i / 8 * 2 * PI for i in range(8))]}
    c['walk'] = [dict(step=a, body=(2, -38 + 2 * C(2 * a)), pitch=2.4 * S(2 * a), jaw=.3, tail=.6 * S(a), w=a) for a in (i / 8 * 2 * PI for i in range(8))]
    c['windup'] = [dict(body=(-4 * k, -38 + 8 * k), pitch=-7 * k, jaw=.3 + .7 * k, hot=int(k > .4), sp=1 + .7 * k, tail=-1.2 * k, w=i, ft=(-3, 2, -4, 3)) for i, k in enumerate((.35, .75, 1., 1.08, 1.))]
    c['lunge'] = [dict(body=(12, -44), pitch=-6., jaw=1.2, hot=1, sp=.2, tail=.6, w=1., ft=(-14, 16, -16, 18)), dict(body=(16, -40), pitch=6., jaw=1., hot=1, sp=0., tail=.9, w=2., ft=(-12, 20, -14, 22)), dict(body=(14, -36), pitch=8., jaw=.1, hot=1, sp=.2, tail=.4, w=3., ft=(-6, 12, -8, 12))]
    c['recover'] = [dict(body=(8 * k, -38 + 9 * k), pitch=6 * k, jaw=.4 * k + .2, sp=1 - .5 * k, tail=.5 * k, w=i) for i, k in enumerate((1., .9, .6, .25, 0.))]
    c['stagger'] = [dict(body=(-6, -36), pitch=-12., jaw=.9, sp=.3, tail=1., w=1., ft=(-4, -8, -4, -6)), dict(body=(-4, -35), pitch=-6., jaw=.6, sp=.5, tail=.6, w=2.)]
    c['dying'] = [dict(body=(-6, -38), pitch=-16., jaw=1., sp=.3, tail=1., dead=1), dict(body=(-2, -26), pitch=4., jaw=.7, sp=0., tail=.6, dead=1, ft=(-10, 8, -10, 10)), dict(body=(0, -17), pitch=8., jaw=.5, sp=-.6, tail=.9, dead=1, ft=(-16, 14, -18, 18)), dict(body=(0, -14), pitch=9., jaw=.45, sp=-.9, tail=1., dead=1, ft=(-18, 16, -20, 20))]
    return c


# ---------- Esporeira ----------
CHAPEU = ramp('2c1030 5c2350 9c4274 cf6f94 f0a8ac ffdcd0')


def esporeira(o):
    o = dict(dict(b=0., sq=0., open=0., arm=0., step=None, w=0., tilt=0., lean=0., hot=0., dead=0, puff=0.), **o)
    t = Tela(W, H, AX, AY)
    ln, b = o['lean'], o['b']
    top = -44 - b + 9 * o['sq']
    for far, x0, x1, ph in ((1, 7, 13, PI), (0, -7, -12, 0)):    # pés de raiz
        st = o['step']
        x = x1 + (8 * C(st + ph) if st is not None else 0)
        y = (-3 if far else 1) - (max(0, S(st + ph)) * 8 if st is not None else 0)
        T = dark(CASCA, .7) if far else CASCA
        t.tube([(x0 + ln * .3, -20 + 5 * o['sq']), ((x0 + x) / 2 - 3, -10), (x, y - 3)], 7, 5, T)
        for u in (-7, 0, 8):
            t.tube([(x, y - 4), (x + u, y - 1), (x + u * 1.5, y + 1)], 3, 1, T)
    m = t.blob(spline([(-13 + ln, top), (13 + ln, top), (16 + ln * .6, -28 + 4 * o['sq']), (12, -14), (0, -10), (-12, -14), (-16 + ln * .6, -28 + 4 * o['sq'])], 5), ramp('123030 246054 3f9276 78c49a bce8bc eefade'), 11, tex=grain(0, top) * .6)
    for q in ([(-8 + ln, top + 6), (-10 + ln * .6, -26), (-6, -14)], [(6 + ln, top + 4), (8 + ln * .5, -24), (5, -13)]):
        t.line(q, (36, 96, 84), m)
    for s in (1, -1):                                             # braços de folha
        an = o['arm'] * 46 + 4 * S(o['w'] + s)
        x, y = ln * .8 + s * 14, top + 17
        T = FOLHA if s < 0 else dark(FOLHA, .84)
        for d, l in ((44, 27), (18, 33), (-8, 28)):
            a = d - an
            reg.leaf(t, x, y, a if s > 0 else 180 - a, l, 6.6, T)
    P = lambda q: place(q, ln * 1.2, top, o['tilt'])
    k = o['open']
    # Lamelas: a boca acesa por baixo do chapéu.
    t.blob(spline(P([(-37, -3), (0, 2), (37, -3), (27, 10 + 4 * k), (0, 15 + 6 * k), (-27, 10 + 4 * k)]), 5), CHAPEU[:3], 8, bias=-.05)
    for i in range(-5, 6):
        q = P([(i * 6.4, -1), (i * 4.4, 11 + 5 * k - abs(i) * .9)])
        fat(t, q, CHAPEU[0] if i % 2 else (AMBAR[1 if k < .5 else 2] if not o['dead'] else CHAPEU[2]))
    if not o['dead']:
        for s in (-1, 1):                                         # olhos sob a aba
            c = P([(s * 9 + 2, 7 + 3 * k)])[0]
            t.flat(ell(*c, 4.6, 3.8 + k), INK)
            t.flat(ell(*c, 3.2, 2.6 + k), AMBAR[2 if k < .6 else 3])
            t.dots([c, (c[0] - 1, c[1])], AMBAR[4])
    m = t.blob(spline(P([(-41, -1), (-39, -14 - 2 * k), (-24, -30 - 5 * k), (0, -37 - 7 * k), (24, -30 - 5 * k), (39, -14 - 2 * k), (41, -1), (20, 3), (-20, 3)]), 6), CHAPEU, 19, bias=.03, tex=grain(4, top))
    for i, (u, v, r) in enumerate(((-22, -17, 5.4), (-4, -28, 6.4), (15, -20, 5), (28, -9, 3.6), (-31, -7, 3.4), (3, -13, 4.4))):
        c = P([(u, v - 4 * k)])[0]
        t.flat(ell(*c, r + 1.4, r * .8 + 1.4), CHAPEU[1], None)
        t.blob(ell(*c, r, r * .8), CHAPEU[3:] if not o['hot'] else AMBAR[1:], 4, bias=.12, ink=None)
    e = spline(P([(-41, -2), (-20, 3), (0, 4), (20, 3), (41, -2)]), 7, False)
    fat(t, e - (0, 2), CHAPEU[4], m)
    c = P([(-3, -37 - 7 * k)])[0]
    t.tube([tuple(c), (c[0] - 4, c[1] - 6), (c[0] - 10, c[1] - 7 + 2 * S(o['w']))], 3, 1.2, FOLHA)
    for i in range(int(o['puff'] * 14)):                          # esporos que escapam
        a = rnd(i, 3) * 2 * PI
        r = 26 + 26 * rnd(i, 7) * o['puff']
        q = P([(C(a) * r, -30 + S(a) * r * .6)])[0]
        t.blob(ell(*q, 2.6, 2.6), AMBAR[1:4], 2, bias=.1)
    return t.image()


def esporeira_clips():
    cy = lambda n: (i / n * 2 * PI for i in range(n))
    c = {'idle': [dict(b=1.6 * S(a), w=a, arm=.12 * S(a - 1), tilt=1.4 * S(a - .6), open=.08) for a in cy(8)]}
    c['walk'] = [dict(b=1.8 * abs(S(a)), step=a, w=a, arm=.3 * S(a), tilt=3.4 * S(a), lean=1.5 * S(a)) for a in cy(8)]
    c['telegraph'] = [dict(sq=k, open=k, arm=-.4 * k, w=i, hot=int(k > .7), tilt=-3 * k) for i, k in enumerate((.25, .5, .75, .95, 1.1, 1.))]
    c['recover'] = [dict(b=7., open=1.3, arm=1., tilt=4., puff=.6, w=1.), dict(b=4., open=.8, arm=.8, tilt=3., puff=1., w=2.), dict(b=0., sq=.3, open=.3, arm=.4, w=3.), dict(w=4., open=.1)]
    c['dying'] = [dict(b=4., tilt=16., lean=-4., arm=1.1, dead=1, open=.8), dict(sq=.9, tilt=22., lean=5., arm=.4, dead=1, open=.4, puff=.4), dict(sq=2.3, tilt=30., lean=10., arm=-.8, dead=1, puff=.9), dict(sq=2.7, tilt=33., lean=12., arm=-1.1, dead=1, puff=1.)]
    return c


# ---------- Eco ----------
VEU = ramp('160c26 2c1746 4c2a72 74469c a474c4 dcb8ea')
OSSO = ramp('4a3a40 94806c d2c096 f6ecc8 ffffff')
FOGO = ramp('0c4650 1c8e8a 4ce0c0 b8ffe6 ffffff')


def eco(o):
    o = dict(dict(w=0., b=0., open=0., tilt=0., lean=0., hot=0., eye=1., curl=0., wide=1., gone=0.), **o)
    t = Tela(W, H, AX, AY)
    x, y = o['lean'], -50 - o['b']
    w = o['w']
    P = lambda q: place(q, x, y, o['tilt'])
    for i, u in enumerate((-15, 0, 15)):                          # línguas de fogo-fátuo embaixo
        L = (20, 27, 20)[i] * (1 - o['gone'])
        if L < 5:
            continue
        q = P([(u, 18), (u * 1.1 + 3 * S(w - i), 18 + L * .5), (u * .8 - o['lean'] * .8 + 6 * S(w - 1 - i), 18 + L)])
        t.tube(q, 5.6, 1.2, FOGO[:4], bias=.05)
        t.tube(np.asarray(q) * 1. + (0, -3), 2.6, .8, FOGO[2:], ink=None)
    n = 9
    for lay, (R0, T, sh) in enumerate(((36, VEU[:5], 0), (30, VEU, .5), (22, VEU[1:], 0))):      # manto de pétalas em três camadas
        for i in range(n - lay * 2):
            k = (i + .5) / (n - lay * 2)
            a = 90 + (k - .5) * (196 + 60 * o['open']) * o['wide'] + 4 * S(w - i * .7 - lay)
            l = R0 * (1 + .34 * o['open'] - .1 * abs(k - .5)) + 2 * S(w - i)
            c = P([(C(math.radians(a)) * 5, -2 + lay * 1.5 + S(math.radians(a)) * 4)])[0]
            reg.leaf(t, *c, a + o['tilt'], l, 8.4 - lay, T, bias=.02 * lay)
            if o['hot'] and lay == 1:
                e = (c[0] + C(math.radians(a + o['tilt'])) * (l - 2), c[1] + S(math.radians(a + o['tilt'])) * (l - 2))
                t.flat(ell(*e, 2.6, 2.6), AMBAR[2], AMBAR[0])
    # Capuz com o gancho enrolado.
    t.blob(spline(P([(-19, -4), (-17, -20), (-8, -31), (5, -33), (16, -23), (20, -6), (10, 2), (-10, 2)]), 5), VEU, 11, bias=.04)
    g = [(1, -31), (4, -42), (13 + 2 * o['curl'], -48 + 2 * S(w)), (20, -42), (16, -37)]
    t.tube(P(g), 5, 1.6, VEU)
    fat(t, P([(-10, -26), (-3, -30), (6, -30)]), VEU[4])
    # Máscara de osso: chifres curtos, olhos fundos e uma rachadura.
    for s in (-1, 1):
        t.tube(P([(s * 12, -14), (s * 22, -20), (s * 26, -31)]), 4.4, 1, OSSO, bias=.03)
    m = t.blob(spline(P([(-16, -14), (-6, -17), (0, -13), (6, -17), (16, -14), (15, -2), (8, 7), (0, 14), (-8, 7), (-15, -2)]), 5), OSSO, 9, bias=.06)
    for s in (-1, 1):
        t.flat(P([(s * 13, -9), (s * 3, -4), (s * 4, 1), (s * 11, 1)]), (20, 8, 24))
        if o['eye'] > .3:
            t.flat(P([(s * 11, -6), (s * 4, -3), (s * 5, 0), (s * 10, 0)]), AMBAR[2 if o['hot'] else 1])
            c = P([(s * 7, -2)])[0]
            t.dots([c, (c[0] + 1, c[1]), (c[0], c[1] - 1)], AMBAR[4 if o['hot'] else 3])
    fat(t, P([(-2, 6), (0, 8), (2, 6)]), OSSO[0], m)
    t.line(P([(7, -16), (5, -10), (8, -7)]), OSSO[0], m)
    t.line(P([(8, -16), (6, -10), (9, -7)]), OSSO[0], m)
    fat(t, P([(-1, -12), (0, -2)]), OSSO[4], m)
    if o['hot']:                                                   # brasas em volta antes do bote
        for i in range(8):
            a = i / 8 * 2 * PI + w * .5
            c = (x + C(a) * 46, y - 4 + S(a) * 36)
            t.flat([(c[0] - S(a) * 2.6, c[1] + C(a) * 2.6), (c[0] + C(a) * 7, c[1] + S(a) * 7), (c[0] + S(a) * 2.6, c[1] - C(a) * 2.6), (c[0] - C(a) * 3, c[1] - S(a) * 3)], AMBAR[2], AMBAR[0])
            t.set(*c, AMBAR[4])
    return t.image()


def eco_clips():
    c = {'float': [dict(w=a, b=3.4 * S(a), tilt=2 * S(a - .8), curl=S(a)) for a in (i / 10 * 2 * PI for i in range(10))]}
    c['windup'] = [dict(w=i * .9, b=-6 * k, open=k, hot=int(k > .3), lean=-7 * k, tilt=-9 * k) for i, k in enumerate((.25, .55, .85, 1.05, 1., 1.05))]
    c['lunge'] = [dict(w=1., b=6., open=-.3, lean=12, tilt=22., hot=1, wide=.7), dict(w=2., b=4., open=-.35, lean=15, tilt=26., hot=1, wide=.62)]
    c['recover'] = [dict(w=i * .8, b=-5 * k, open=.25 * k, lean=6 * k, tilt=9 * k) for i, k in enumerate((1.2, .9, .5, .1))]
    c['stagger'] = [dict(w=1., b=2., open=.4, lean=-9, tilt=-20., eye=0.), dict(w=2., b=0., open=.2, lean=-6, tilt=-12., eye=0.)]
    c['dying'] = [dict(w=1., b=4., open=.7, lean=-6, tilt=-22., eye=0.), dict(w=2., b=-8., open=.2, tilt=-8., eye=0., gone=.4, wide=.8), dict(w=3., b=-22., open=-.2, tilt=14., eye=0., gone=.8, wide=.6), dict(w=3.4, b=-30., open=-.3, tilt=24., eye=0., gone=1., wide=.5)]
    return c


# ---------- Sentinela ----------
ROCHA = ramp('121c2a 243444 41586a 6b8890 9db4ac d6e2c8')
BRONZE = ramp('402c28 80603c c09a58 f8dc9c')


def bloco(t, q, dx, dy, a, bias=0., runes=(), lit=1., moss=0):
    q = place(q, dx, dy, a)
    m = t.blob(q, ROCHA, 6, bias=bias, tex=grain(dx, dy) * 1.2)
    for r in runes:
        s = place(r, dx, dy, a)
        for d in ((-1, 0), (2, 0), (0, 2)):
            t.line(s + d, RUNA[0], m)
        for d in ((0, 0), (1, 0)):
            t.line(s + d, RUNA[1 if lit < .6 else 2 if lit < 1.2 else 3], m)
    for i in range(moss):
        c = place([(-14 + i * 9, min(v for _, v in [(0, -8)]) - 0)], dx, dy, a)[0]
        t.blob([(c[0] - 5, c[1] + 1), (c[0], c[1] - 3), (c[0] + 6, c[1] + 1), (c[0] + 3, c[1] + 6), (c[0], c[1] + 2), (c[0] - 3, c[1] + 5)], FOLHA[1:5], 3)
    return m


def sentinela(o):
    o = dict(dict(w=0., b=0., sp=0., pw=0., rc=0., fall=0., on=1.), **o)
    t = Tela(W, H, AX, AY)
    f, w, sp = o['fall'], o['w'], o['sp']
    lit = (.5 + o['pw'] * 1.2) if o['on'] else 0.
    bloco(t, [(-29, -4), (-22, -13), (22, -13), (29, -4), (27, 5), (-27, 5)], 0, -4, 0, -.04, ([(-14, -2), (-8, -7), (-2, -2)], [(4, -6), (10, -1), (16, -6)]), lit, 2)
    fat(t, [(-26, -2), (0, 1), (26, -2)], BRONZE[1])
    if not f and o['on']:                                          # fio de luz que segura as pedras no ar
        for i in range(9):
            y = -20 - i * 7
            x = 3 * S(w * 2 - i * .8)
            t.flat([(x - 2, y), (x, y - 3), (x + 2, y), (x, y + 3)], RUNA[1 + (i % 2)])
    by = -o['b'] - 5 * o['pw']
    y = lerp(-27 + by * .4, -13, f)
    bloco(t, [(-17, -9), (-10, -13), (12, -12), (18, -7), (16, 8), (4, 13), (-13, 10)], 0 - o['rc'] * 3 + 10 * f, y, 3 * S(w - 1) + 38 * f, 0., (), lit)
    cx, cy = -o['rc'] * 6, lerp(-56 + by, -16, f)
    r = 11 + 3.5 * o['pw']
    if not o['on']:
        r = 9
    for s in (1, -1):
        dx = s * (24 + 7 * sp + 9 * f)
        yy = lerp(cy + 1 + 2 * S(w - s), -10, f)
        g = [(-9, -13), (4, -17), (11, -8), (11, 9), (3, 17), (-8, 12)]
        bloco(t, [(u * s, v) for u, v in g], cx + dx, yy, s * (6 * sp + 62 * f) + 2 * S(w - s), -.06 if s > 0 else .03, ([(s * 2, -9), (s * 5, -2), (s * 1, 3), (s * 4, 9)],), lit)
    # O cristal no meio do anel de bronze.
    t.blob(ell(cx, cy, r + 9, r + 10), BRONZE, 5, bias=-.05)
    t.flat(ell(cx, cy, r + 4, r + 5), (12, 20, 32), BRONZE[0])
    for i in range(6):
        a = i / 6 * 2 * PI + w * .5
        t.flat(ell(cx + C(a) * (r + 7), cy + S(a) * (r + 7.6), 2.4, 2.4), BRONZE[3], BRONZE[0])
    gema(t, cx, cy, r, RUNA if o['pw'] < .75 else [RUNA[1], *AMBAR[1:]], 1. if o['on'] else 0.)
    ty = lerp(cy - 31 - 3 * sp, -31, f)
    bloco(t, [(-25, 6), (-22, -5), (-13, -14), (10, -15), (22, -6), (25, 6), (10, 10), (-10, 10)], cx * .8 - 16 * f, ty, 2 * S(w - .5) - 24 * f, .03, ([(-6, -8), (0, -3), (6, -8)], [(0, -3), (0, 5)]), lit, 3)
    if o['pw'] > .4:
        for i in range(7):
            a = i / 7 * 2 * PI + w * 1.6
            q = (cx + C(a) * (34 - 12 * o['pw']), cy + S(a) * (28 - 9 * o['pw']))
            t.flat([(q[0] - 2.4, q[1]), (q[0], q[1] - 3), (q[0] + 2.4, q[1]), (q[0], q[1] + 3)], AMBAR[3], AMBAR[1])
    return t.image()


def sentinela_clips():
    c = {'idle': [dict(w=a, b=2.4 * S(a)) for a in (i / 10 * 2 * PI for i in range(10))]}
    c['telegraph'] = [dict(w=i * .5, pw=k, sp=k) for i, k in enumerate((.2, .45, .7, .9, 1.05, 1.))]
    c['recover'] = [dict(w=1., pw=.9, sp=1.8, rc=1.), dict(w=1.6, pw=.4, sp=1.1, rc=.6), dict(w=2.2, pw=.1, sp=.5, rc=.2), dict(w=2.8)]
    c['dying'] = [dict(w=1., pw=1.2, sp=2.4), dict(w=2., sp=1.4, on=0., fall=.35), dict(w=3., sp=.6, on=0., fall=.8), dict(w=3.2, sp=.4, on=0., fall=1.)]
    return c


TIPOS = {k: (globals()[k], globals()[k + '_clips']) for k in ('cascudo', 'mariposa', 'ninho', 'larva', 'espinheiro', 'esporeira', 'eco', 'sentinela')}


def quadro(o):
    nome, p = o
    return kit.menor(TIPOS[nome][0](p), ESC.get(nome, SCALE))


if __name__ == '__main__':
    base.quadro, base.AX, base.AY, base.SCALE = quadro, AX, AY, SCALE
    here = os.path.dirname(os.path.abspath(__file__))
    if len(sys.argv) > 2:
        import vigia
        allc = {f'{n}/{k}': [(n, o) for o in v] for n, (_, f) in TIPOS.items() for k, v in f().items()}
        vigia.prova(sys.argv, allc, quadro)
    else:
        for n in ([sys.argv[1]] if len(sys.argv) > 1 else TIPOS):
            print('#' + n)
            base.SCALE = ESC.get(n, SCALE)
            base.build(os.path.join(here, f'../../dist/isometrico/assets/monstro-{n}.png'), {k: [(n, o) for o in v] for k, v in TIPOS[n][1]().items()}, 12)

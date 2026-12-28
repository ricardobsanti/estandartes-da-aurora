# Velho Guardião: o gigante de madeira e pedra que segura a ponte da floresta. O mesmo corpo curvado, a tora na mão e a
# pedra com runa no ombro, repintado com o kit e com muito mais quadros. Olha para a direita.
import math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from pintura import *
import ermitao as kit
import ceifeira as base
import regente as reg

W, H, AX, AY = 360, 290, 170, 252
SCALE = .48
BARK = ramp('1e1418 3a241e 5e3c2a 88583a b8834c e6bc7c')
FAR = ramp('1a1218 2e1e1e 482f26 684632 8a6240')
MOSS = ramp('16201c 2a3822 4a5a2a 747e36 a4a650 d8d28a')
STONE = ramp('1c2028 343c46 566068 808c8c b0b8ac dee2cc')
RUNE = ramp('16505e 2e9aac 7ce4e0 e8ffff')
WOOD = ramp('4a2c1c 7e5230 b8844a e6be7c fbe4b0')
EYE = ramp('8a3c10 f09a30 ffe08a ffffe6')
REST = dict(hip=(-8, -58), chest=(10, -106), head=(48, -118), tilt=0., jaw=0., eye=2, F=(-30, 0), B=(34, -6), ft=0., bt=0.,
            hr=(-64, -26), er=(-66, -76), hl=(76, -20), el=(72, -72), club=28., wind=0., lit=1., gl=.2, gr=0., dizzy=0, moss=1., cb=1.)
_r = np.random.default_rng(3)
GRAO = nd.gaussian_filter(_r.standard_normal((H * 2, W * 2)), 2.2)
GRAO = GRAO / GRAO.std() * .06


def grain(dx, dy):
    return np.roll(GRAO, (int(round(dy)), int(round(dx))), (0, 1))[:H, :W]


def sp(c, pts):
    return spline([(c[0] + x, c[1] + y) for x, y in pts], 5)


def log(t, pts, r0, r1, T, seed, tuft=True):
    """Membro de casca: massa com veios fundos ao longo, nós e tufos de musgo por cima."""
    m = t.tube(pts, r0, r1, T, bias=.02)
    p = spline(pts, 8, False)
    d = np.gradient(p, axis=0)
    n = np.stack([-d[:, 1], d[:, 0]], 1) / (np.hypot(d[:, 0], d[:, 1])[:, None] + 1e-6)
    r = np.linspace(r0, r1, len(p))[:, None]
    for k, c, a, b in ((-.52, -2, .1, .8), (-.12, 1, .05, .95), (-.06, 1, .3, .8), (.36, 1, .15, .9), (.7, 0, .1, .95)):
        j = p + n * r * k * (1 + .22 * np.sin(np.arange(len(p)) * .7 + seed + k * 9))[:, None]
        t.line(j[int(len(p) * a):max(2, int(len(p) * b))], T[c], m)
    if tuft:
        for i in range(1, len(p) - 3, 5):
            if rnd(seed, i) > .38:
                q = p[i] + n[i] * r[i] * (.8 if n[i][1] < 0 else -.8)
                moss(t, q[0], q[1], 7 + rnd(seed, i, 2) * 5, seed + i)
    return m


def moss(t, x, y, w, seed, hang=True):
    """Tufo de musgo: crista clara e franja que pende."""
    pts = [(x - w, y + 2), (x - w * .6, y - 4), (x, y - 5.5), (x + w * .6, y - 4), (x + w, y + 2)]
    for i in range(5):
        u = 1 - i / 4
        pts.append((x - w + 2 * w * u, y + 3 + (3 + 6 * rnd(seed, i) if i % 2 else 1)))
    t.blob(pts, MOSS[:5], 4, bias=.06)


def foot(t, a, b, T, far, turn):
    """Perna curta e grossa, joelheira de pedra e pé de raízes."""
    k = ((a[0] + b[0]) / 2 + 13, (a[1] + b[1]) / 2 - 3)
    log(t, [a, k, (b[0], b[1] - 12)], 17, 11, T, 4 + far, not far)
    q = [(-16, -15), (6, -16), (19, -8), (25, -2), (24, 2), (-17, 2)]
    m = t.blob(place(q, b[0], b[1], turn), T, 7, bias=.03)
    for i in range(3):
        u = 2 + i * 6.5
        c = place([(u + 1, -5), (u + 4, 1)], b[0], b[1], turn)
        t.line(c, T[0], m)
        t.line(c + (1, 0), T[-1 if not far else 3], m)
    if not far:
        t.blob(place([(-10, -9), (0, -13), (10, -8), (11, 3), (3, 10), (-8, 7)], k[0] + 2, k[1] - 1), STONE, 6, tex=grain(*k), bias=.02)
        moss(t, k[0], k[1] - 11, 8, 3)


def fist(t, x, y, a, T, far, grip):
    """Mão de raiz grossa. `grip` = dedos fechados na tora; senão, apoiada nos nós dos dedos."""
    P = lambda q: place(q, x, y, a)
    if grip:
        t.blob(spline(P([(-12, -10), (4, -14), (14, -6), (13, 8), (2, 14), (-11, 9)]), 4), T, 7, bias=.02)
        for i in range(4):
            u = -10 + i * 7
            t.blob(P([(u - 3, -3), (u + 3, -4), (u + 4, 8), (u + 1, 13), (u - 3, 11)]), T[1:], 3.4, bias=.05)
        return
    t.blob(spline(P([(-13, -14), (6, -16), (16, -6), (15, 6), (-12, 7)]), 4), T, 8, bias=.02)
    for i in range(4):
        u = -11 + i * 8
        t.blob(P([(u - 4, -3), (u + 3, -5), (u + 6, 5), (u + 6, 13), (u - 2, 14), (u - 5, 5)]), T[1:] if not far else T, 4, bias=.05)
        t.set(*P([(u - 1, -2)])[0], T[-1])


def tora(t, x, y, a, o):
    """A tora: casca grossa, anéis claros na ponta, cipó e um cogumelo."""
    P = lambda q: place(q, x, y, a)
    m = t.blob(P([(-24, -7), (20, -10), (58, -17), (64, -14), (64, 14), (58, 17), (20, 10), (-24, 7)]), BARK, 12, bias=.02)
    for v, c in ((-7, 4), (-2, 1), (4, 1), (9, 0)):
        t.line(P([(-20, v * .6), (16, v * .85), (34, v * 1.25), (56, v * 1.3)]), BARK[c], m)
    for u in (30, 44):
        t.line(P([(u, -13), (u + 3, -4), (u, 5), (u + 3, 13)]), BARK[1], m)
    e = [(63 + math.cos(v) * 6.5, math.sin(v) * 15.5) for v in np.arange(0, 6.28, .35)]
    t.flat(P(e), WOOD[2], INK)
    for k, c in ((.86, 3), (.66, 2), (.5, 1), (.36, 3), (.16, 0)):
        t.flat(P([(63 + math.cos(v) * 6.5 * k, math.sin(v) * 15.5 * k) for v in np.arange(0, 6.28, .4)]), WOOD[c])
    t.line(P([(66, -8), (68, 0), (66, 7)]), WOOD[4])
    for u in (-4, 14):                                        # cipó enrolado
        q = P([(u, -9.5), (u + 5, 0), (u + 2, 10)])
        t.line(q, MOSS[0], m)
        t.line(q + (1, 0), MOSS[3], m)
        t.line(q + (2, 0), MOSS[4], m)
    c = P([(38, -15)])[0]
    moss(t, c[0], c[1], 9, 8)


def head(t, o):
    x, y = o['head']
    P = lambda q: place(q, x, y, o['tilt'])
    w = o['wind']
    # Juba de raízes e galhos quebrados na nuca.
    for i, (u, v, a, L, r) in enumerate(((-12, -14, -150, 34, 6), (-6, -20, -118, 32, 5.4), (4, -22, -84, 27, 5), (-15, -4, -174, 34, 6), (12, -19, -52, 20, 4.4))):
        c = P([(u, v)])[0]
        q = math.radians(a + o['tilt'] + 2.5 * math.sin(w - i))
        t.tube([tuple(c), (c[0] + math.cos(q) * L * .5, c[1] + math.sin(q) * L * .5 - 2), (c[0] + math.cos(q + .22) * L, c[1] + math.sin(q + .22) * L)], r, 1.4, BARK[1:], bias=.02)
        e = (c[0] + math.cos(q + .1) * L * .72, c[1] + math.sin(q + .1) * L * .72)
        if i % 2 == 0:
            for d in (-34, 30):
                reg.leaf(t, e[0], e[1], a + d, 13, 5, MOSS)
    # Barba de raízes por baixo do queixo.
    j = o['jaw'] * 8
    for i, (u, L) in enumerate(((-6, 22), (1, 30), (8, 33), (15, 27), (21, 18))):
        c = P([(u, 12 + j)])[0]
        t.tube([tuple(c), (c[0] + 1 + 2 * math.sin(w - i * .7), c[1] + L * .55), (c[0] - 2 + 4 * math.sin(w - .8 - i * .7), c[1] + L)], 4.2, 1.2, BARK if i % 2 else BARK[1:])
    # Crânio: testa pesada, maçã do rosto e queixo.
    t.blob(spline(P([(-16, -8), (-10, -21), (6, -25), (20, -19), (24, -8), (22, 6), (14, 16), (-4, 15), (-15, 6)]), 5), BARK, 12, bias=.03)
    if j > 1.5:                                                # boca aberta no urro
        t.flat(P([(4, 7), (22, 6), (21, 12 + j), (6, 14 + j)]), (24, 10, 14), INK)
        t.flat(P([(8, 9 + j), (19, 8 + j), (18, 12 + j), (9, 13 + j)]), RUNE[1] if o['lit'] > .5 else BARK[1])
        for u in (8, 13, 18):
            t.flat(P([(u - 2, 7), (u + 2, 7), (u, 12)]), WOOD[4])
    t.blob(P([(2, 8 + j), (22, 6 + j), (24, 13 + j), (14, 20 + j), (3, 18 + j)]), BARK, 6, bias=.02)      # mandíbula
    if j <= 1.5:
        t.line(P([(6, 8), (13, 9), (22, 6)]), BARK[0])
        for u in (9, 18):
            t.flat(P([(u - 2, 9), (u + 2, 8), (u + .5, 3)]), WOOD[4], INK)
    m = t.blob(P([(12, -9), (20, -8), (27, 0), (24, 6), (14, 5)]), BARK[1:], 5, bias=.05)                   # nariz
    t.line(P([(15, 3), (22, 4)]), BARK[1], m)
    t.flat(P([(-3, -10), (10, -8), (11, -1), (3, 1), (-3, -3)]), (22, 12, 16))                                # órbitas
    t.flat(P([(17, -10), (24, -9), (24, -3), (18, -3)]), (22, 12, 16))
    if o['dizzy']:
        for u in (3, 20):
            t.line(P([(u - 3, -8), (u + 2, -3)]), EYE[1])
            t.line(P([(u + 2, -8), (u - 3, -3)]), EYE[1])
    elif o['eye'] and o['lit'] > .4:
        k = 1 if o['eye'] > 2 else 0
        t.flat(P([(1, -7 - k), (9, -5), (8, -2 + k), (3, -2 + k)]), EYE[1])
        t.flat(P([(4, -6), (8, -5), (7, -3), (5, -3)]), EYE[2])
        t.set(*P([(6, -5)])[0], EYE[3])
        t.flat(P([(18, -7), (23, -8 - k), (23, -4 + k), (19, -3)]), EYE[1])
        t.set(*P([(21, -6)])[0], EYE[2])
        t.set(*P([(22, -6)])[0], EYE[3])
    b = t.blob(P([(-9, -13), (4, -18), (14, -12), (25, -14), (27, -9), (15, -7), (4, -10), (-7, -7)]), BARK[1:], 4, bias=.06)   # sobrancelha
    t.line(P([(-6, -13), (4, -16), (13, -11), (24, -13)]), BARK[5], b)
    for q in ([(-10, -3), (-6, 6), (0, 11)], [(-13, 0), (-10, 8)], [(-4, -21), (0, -17), (8, -19)]):
        t.line(P(q), BARK[1])
    moss(t, *P([(-2, -24)])[0], 11, 5)


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    hip, ch = o['hip'], o['chest']
    mid = ((hip[0] + ch[0]) / 2, (hip[1] + ch[1]) / 2)
    dead = o['lit'] < .4
    rune = RUNE if not dead else STONE[1:5]
    # Braço e perna do lado de lá.
    sh2 = (ch[0] + 32, ch[1] - 4)
    log(t, [sh2, ((sh2[0] + o['el'][0]) / 2 + 4, (sh2[1] + o['el'][1]) / 2), o['el']], 21, 18, FAR, 11)
    log(t, [o['el'], ((o['el'][0] + o['hl'][0]) / 2 + 4, (o['el'][1] + o['hl'][1]) / 2), o['hl']], 19, 16, FAR, 12, False)
    for d in (-24, 8, 40):
        reg.leaf(t, o['el'][0] - 2, o['el'][1] - 6, -110 + d, 17, 6, MOSS[:5])
    fist(t, *o['hl'], o['gl'] * 40, FAR, True, False)
    t.blob(sp(sh2, [(-14, -12), (0, -20), (16, -14), (20, 0), (10, 12), (-10, 10)]), STONE[:5], 8, tex=grain(*sh2), bias=-.04)
    moss(t, sh2[0] + 3, sh2[1] - 17, 13, 21)
    foot(t, (hip[0] + 16, hip[1] + 6), o['B'], FAR, True, o['bt'])
    # Tronco curvado: costas largas, barriga de raízes trançadas.
    body = [(hip[0] - 25, hip[1] + 14), (hip[0] - 36, hip[1] - 12), (ch[0] - 60, ch[1] - 6), (ch[0] - 46, ch[1] - 40), (ch[0] - 8, ch[1] - 51), (ch[0] + 28, ch[1] - 32), (ch[0] + 38, ch[1] - 2), (ch[0] + 26, ch[1] + 26), (hip[0] + 32, hip[1] - 4), (hip[0] + 22, hip[1] + 16)]
    m = t.blob(spline(body, 6), BARK, 22, bias=.0, tex=grain(*ch) * 1.2)
    for i in range(7):                                         # raízes que cruzam o peito
        k = i / 6
        a = (ch[0] - 34 + 62 * k, ch[1] - 24 + 10 * abs(k - .5))
        c = (hip[0] - 18 + 38 * k, hip[1] + 6)
        b = ((a[0] + c[0]) / 2 + 9 * math.sin(i * 2.1), (a[1] + c[1]) / 2 + 3)
        t.tube([a, b, c], 5 - abs(k - .4) * 2, 3, BARK if i % 2 else BARK[1:], bias=-.02)
    # Brasa rúnica no meio do peito, entre as raízes.
    c = (ch[0] + 12, ch[1] + 14)
    t.flat([(c[0] - 8, c[1]), (c[0], c[1] - 12), (c[0] + 8, c[1] - 1), (c[0] + 1, c[1] + 12)], rune[0], INK)
    t.flat([(c[0] - 5, c[1]), (c[0], c[1] - 8), (c[0] + 5, c[1] - 1), (c[0] + 1, c[1] + 8)], rune[1])
    t.flat([(c[0] - 2, c[1]), (c[0], c[1] - 5), (c[0] + 3, c[1] - 1), (c[0] + 1, c[1] + 4)], rune[2])
    foot(t, (hip[0] - 8, hip[1] + 8), o['F'], BARK, False, o['ft'])
    for i, (u, v) in enumerate(((-16, 10), (-4, 14), (8, 13), (19, 9))):       # tanga de musgo
        moss(t, hip[0] + u, hip[1] + v - 4, 11, 40 + i)
    # Costas: manto de musgo, folhas e lascas de rocha.
    for i in range(9):
        k = i / 8
        x, y = ch[0] - 57 + 85 * k, ch[1] - 10 - 42 * math.sin(.35 + k * 2.3)
        moss(t, x, y, 13, 60 + i)
        if i % 2:
            for d in (-26, 18):
                reg.leaf(t, x, y - 4, -96 + (k - .5) * 50 + d + 3 * math.sin(o['wind'] - i), 17, 6.4, MOSS)
    head(t, o)
    # Ombro de cá: a pedra com a runa.
    sh = (ch[0] - 30, ch[1] - 8)
    er, hr = o['er'], o['hr']
    club_front = o['cb'] > .5
    if not club_front:
        tora(t, *hr, o['club'], o)
    log(t, [sh, ((sh[0] + er[0]) / 2 - 5, (sh[1] + er[1]) / 2), er], 23, 20, BARK, 1)
    log(t, [er, ((er[0] + hr[0]) / 2 - 3, (er[1] + hr[1]) / 2), hr], 21, 16, BARK, 2)
    for d in (-30, 4, 36):
        reg.leaf(t, er[0] - 2, er[1] - 8, -120 + d, 19, 7, MOSS)
    if club_front:
        tora(t, *hr, o['club'], o)
    fist(t, *hr, o['club'] - 90 if abs(o['club']) < 400 else 0, BARK, False, True)
    s = t.blob(sp(sh, [(-27, -11), (-14, -29), (11, -29), (28, -13), (28, 8), (11, 21), (-15, 19), (-28, 7)]), STONE, 12, tex=grain(*sh), bias=.03)
    t.line([(sh[0] - 17, sh[1] - 16), (sh[0] - 9, sh[1] - 8), (sh[0] - 13, sh[1] + 2)], STONE[1], s)
    t.line([(sh[0] + 14, sh[1] - 18), (sh[0] + 19, sh[1] - 6), (sh[0] + 15, sh[1] + 6)], STONE[1], s)
    for q in ([(-4, -15), (-4, 9)], [(-4, -10), (6, -4), (-4, 2)], [(8, -12), (8, 8)]):
        q = [(sh[0] + a, sh[1] + b) for a, b in q]
        for d in ((1, 0), (0, 1), (-1, 0), (2, 0)):
            t.line([(a + d[0], b + d[1]) for a, b in q], rune[0], s)
        for d in ((0, 0), (1, 0)):
            t.line([(a + d[0], b + d[1]) for a, b in q], rune[2 if o['lit'] < 1.3 else 3], s)
    moss(t, sh[0] - 5, sh[1] - 23, 15, 33)
    moss(t, sh[0] + 14, sh[1] - 18, 10, 34)
    return t.image()


CUT = ('eye', 'dizzy', 'cb')
mix = lambda a, b, k, ease=True: {q: ({**REST, **b}[q] if k > .5 else v) if q in CUT else reg.mixv(v, {**REST, **b}[q], k * k * (3 - 2 * k) if ease else k) for q, v in {**REST, **a}.items()}


def tween(*ks):
    return [mix(a, b, k) for a, b, n in ks for k in ((i + 1) / n for i in range(n))]


def add(o, **d):
    o = {**REST, **o}
    return {**o, **{k: reg.addv(o[k], v) for k, v in d.items()}}


COCK = dict(hip=(-12, -56), chest=(0, -104), head=(36, -122), tilt=-8., hr=(-88, -62), er=(-74, -92), club=150., el=(66, -70), hl=(70, -18))
HIGH = dict(hip=(-10, -64), chest=(-6, -120), head=(28, -142), tilt=-16., jaw=1., eye=3, hr=(-46, -196), er=(-62, -156), club=-128., cb=0, el=(58, -92), hl=(82, -74), gl=-.6, lit=1.4)
BLOW = dict(hip=(2, -50), chest=(32, -84), head=(76, -88), tilt=18., jaw=.7, eye=3, hr=(66, -40), er=(18, -76), club=30., el=(80, -54), hl=(66, -12), F=(-34, 0), B=(40, -5), lit=1.4)
STUCK = dict(BLOW, chest=(28, -80), head=(72, -82), tilt=22., jaw=.3, hr=(64, -34), er=(14, -70), club=27., eye=2, lit=1.)
DIZZY = dict(hip=(-10, -54), chest=(-2, -98), head=(32, -104), tilt=20., dizzy=1, eye=0, hr=(-72, -22), er=(-72, -70), club=34., el=(60, -64), hl=(78, -20))
KNEE = dict(hip=(-6, -34), chest=(16, -72), head=(56, -70), tilt=28., eye=0, lit=.6, hr=(-58, -14), er=(-54, -52), club=12., el=(70, -44), hl=(84, -14))
FALL = dict(hip=(-8, -24), chest=(26, -40), head=(72, -26), tilt=52., eye=0, lit=0., jaw=.4, hr=(-52, -12), er=(-36, -34), club=4., el=(70, -30), hl=(98, -12), F=(-44, 0), B=(20, -3))


def clips():
    c = {'idle': []}
    N = 10
    for i in range(N):
        a = i / N * 2 * math.pi
        s = lambda ph, k: k * math.sin(a - ph)
        o = add(REST, chest=(s(.2, .8), s(0, 2.6)), hip=(0, s(0, 1.)), head=(s(.6, 1.4), s(.5, 3.4)), tilt=s(.9, 2.4), er=(s(.4, -1), s(.3, 2.4)), hr=(0, s(.5, 1.6)), club=s(.8, 1.4), el=(s(.4, 1), s(.3, 2.2)), lit=s(0, .1))
        o['wind'] = a
        c['idle'].append(o)
    c['walk'] = []
    N = 12
    for i in range(N):
        a = i / N * 2 * math.pi
        o = add(REST, hip=(0, 2.4 * math.cos(2 * a)), chest=(6 + 1.5 * math.sin(2 * a), 4 + 3 * math.cos(2 * a - .5)), head=(8 + 2 * math.sin(2 * a), 6 + 3.4 * math.cos(2 * a - 1)), tilt=5 + 2.4 * math.sin(2 * a - 1))
        step = lambda ph, L, up: (L * math.cos(a + ph), -max(0, math.sin(a + ph)) * up)
        f, b = step(0, 22, 13), step(math.pi, 22, 13)
        o['F'], o['B'] = (REST['F'][0] + 4 + f[0], REST['F'][1] + f[1]), (REST['B'][0] - 2 + b[0], REST['B'][1] + b[1])
        o['ft'], o['bt'] = -14 * max(0, math.sin(a)), -14 * max(0, math.sin(a + math.pi))
        h, l = step(math.pi, 13, 7), step(0, 15, 12)
        o['hr'] = (REST['hr'][0] + 4 + h[0], REST['hr'][1] - 4 + h[1])
        o['er'] = (REST['er'][0] + 6 + h[0] * .5, REST['er'][1] + 2 + h[1] * .5)
        o['hl'] = (REST['hl'][0] + 2 + l[0], REST['hl'][1] + l[1])
        o['el'] = (REST['el'][0] + 4 + l[0] * .5, REST['el'][1] + 2 + l[1] * .5)
        o['club'] += 5 * math.sin(a)
        o['wind'] = a
        c['walk'].append(o)
    live = lambda seq: [{**o, 'wind': i * .8} for i, o in enumerate(seq)]
    c['windup'] = live(tween((REST, COCK, 4), (COCK, HIGH, 4)) + [add(HIGH, head=(d, 0), hr=(d, e), jaw=.1 * abs(d)) for d, e in ((0, 0), (1.5, -1.5), (-1, 1), (1, -1))])
    c['lunge'] = live([{**mix(HIGH, BLOW, .45), 'hr': (28, -170), 'er': (-14, -138), 'club': -62., 'cb': 1}, {**mix(HIGH, BLOW, .8), 'hr': (62, -104), 'er': (14, -104), 'club': -12.}, BLOW, add(BLOW, chest=(-2, 3), head=(-2, 4), hr=(0, 5), club=4.), STUCK])
    c['recover'] = live([STUCK, add(STUCK, chest=(-1, -1), head=(-1, -2)), STUCK, add(STUCK, chest=(-4, -2), head=(-5, -4), er=(-3, -3))] + tween((STUCK, add(REST, hr=(6, -10), club=-6.), 5)) + [REST])
    c['stagger'] = live([add(DIZZY, head=(d, 0), chest=(d * .5, 0), tilt=d * 2) for d in (0, 3, 1, -3)])
    c['dying'] = live([add(DIZZY, chest=(-6, -2), head=(-8, -4), tilt=-26.)] + tween((DIZZY, KNEE, 4)) + [add(KNEE, chest=(0, 3), head=(0, 4))] + tween((KNEE, FALL, 3)) + [add(FALL, chest=(0, 3), head=(0, 3)), FALL])
    return c


def quadro(o):
    return kit.menor(draw(o), SCALE)


if __name__ == '__main__':
    base.quadro, base.AX, base.AY, base.SCALE = quadro, AX, AY, SCALE
    here = os.path.dirname(os.path.abspath(__file__))
    if len(sys.argv) > 1:
        import vigia
        vigia.prova(sys.argv, clips(), quadro)
    else:
        base.build(os.path.join(here, '../../dist/isometrico/assets/guardiao.png'), clips(), 12)

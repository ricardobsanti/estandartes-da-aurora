# Regente das Raízes: o jardineiro-rei que virou jardim. Mesma figura de sempre (elmo-botão, galhada, ombros de folha,
# relicário aceso no peito, pernas de raiz), repintada com o kit. Fases: verde, em flor, outono em brasa.
import math, os, sys
import numpy as np
from PIL import Image
from pintura import *
import ermitao as kit
import ceifeira as base

W, H, AX, AY = 320, 270, 160, 244
SCALE = .48
BARK = ramp('1a1420 33232c 54393a 7a5444 a47a56 d2ac7c')
FASE = [
    dict(folha=ramp('0f2428 1c4240 32685a 549678 8cc898 d2f0b8'), fundo=ramp('0c1a22 14302f 1f4a44 34705f'), casca=BARK, flor=ramp('244a40 4a8a68 84c890 c8f0b4 ffffe0'),
         lit=ramp('0e4a40 1f8c6c 5ad8a0 c0ffd2 ffffff'), gold=ramp('4a3020 8c6236 c89a50 f4d890')),
    dict(folha=ramp('24122e 44204c 723668 a85a88 dc92ae ffd2d4'), fundo=ramp('180c22 2c1636 4a2452 6e3a70'), casca=ramp('1a1222 35202e 58343e 80504a aa765c d8a886'), flor=ramp('5a1c4c b04480 f088b0 ffc8d4 fff6ee'),
         lit=ramp('581a54 b03c90 f07cc0 ffd0ea ffffff'), gold=ramp('4a2430 8c4e4a cc8a68 fcd0a0')),
    dict(folha=ramp('2a1018 541c20 8c3428 c45c34 f09a4c ffdc92'), fundo=ramp('1c0a14 36121c 581e24 802e2a'), casca=ramp('18101a 30202a 503034 76483c a06a4a d49c68'), flor=ramp('6a2414 c0561c f49a34 ffd878 fff8d8'),
         lit=ramp('701c10 d05018 ff9a34 ffe08a ffffff'), gold=ramp('4a2418 924c24 d8863a ffd07c')),
]
GLASS = ramp('16323e 2c5c66 5a98a0 a8dcd8 ecfffa')
REST = dict(n=0, sway=0., bob=0., chest=(0, -84), neck=(0, -114), head=(0, -132), tilt=0., open=.35, lit=1., eye=2, wind=0.,
            L=((-58, -78), (-64, -34)), R=((58, -80), (62, -36)), lo=.3, ro=.3, hornl=0., hornr=0., bloom=1., dig=0., wilt=0., orb=0., mant=1.)


def rot(x, y, a):
    c, d = math.cos(a), math.sin(a)
    return x * c - y * d, x * d + y * c


def leaf(t, x, y, ang, L, w, T, ink=INK, bias=0., rib=True):
    """Folha: lâmina de bico com nervura e o lado de baixo na sombra."""
    out = [(k * L, -w * math.sin(min(1, k * 1.06) ** .8 * math.pi) ** .8) for k in np.linspace(0, 1, 8)]
    pts = place(out + [(a, -b * .92) for a, b in out[::-1]], x, y, ang)
    m = t.blob(pts, T, max(3, w * .8), bias=bias, ink=ink)
    if rib and L > 11:
        q = place([(2, 0), (L * .82, 0)], x, y, ang)
        t.line(q, T[1], m)
    return m


def bark(t, pts, r0, r1, T, seed=0, moss=None):
    """Raiz ou galho: tira que afina, com veios ao longo e nós."""
    p = spline(pts, 8, False)
    m = t.tube(pts, r0, r1, T)
    d = np.gradient(p, axis=0)
    n = np.stack([-d[:, 1], d[:, 0]], 1) / (np.hypot(d[:, 0], d[:, 1])[:, None] + 1e-6)
    r = np.linspace(r0, r1, len(p))[:, None]
    if r0 > 4:
        for k, c in ((-.38, 4), (.22, 1), (.6, 0)):
            j = p + n * r * k * (1 + .25 * np.sin(np.arange(len(p)) * .5 + seed + k * 9))[:, None]
            a, b = int(len(p) * (.05 + .1 * abs(k))), int(len(p) * (.95 - .15 * abs(k)))
            t.line(j[a:b], T[c], m)
    if moss:
        for i in range(2, len(p) - 4, 6):
            if rnd(seed, i) > .45:
                c = p[i] - n[i] * r[i] * .7 if n[i][1] > 0 else p[i] + n[i] * r[i] * .7
                t.flat([(c[0] - 4, c[1] - 1), (c[0], c[1] - 3), (c[0] + 4, c[1] - 1), (c[0] + 2, c[1] + 2), (c[0] - 2, c[1] + 3)], moss[2 + i % 2])
    return p


def blossom(t, x, y, r, p, o, seed=0, a0=0.):
    """Flor aberta: cinco pétalas e o miolo aceso."""
    k = o['bloom']
    if k < .12:
        return
    F = p['flor']
    for i in range(5):
        a = a0 + i * 72 + 18
        leaf(t, x, y, a, r * (1.1 if i % 2 else 1) * k, r * .46 * k, F[:4] if math.sin(math.radians(a)) > .2 else F, rib=False, bias=.06)
    t.flat([(x + math.cos(v) * r * .3, y + math.sin(v) * r * .3) for v in np.arange(0, 6.28, .8)], p['lit'][3 if o['lit'] > .3 else 0], p['lit'][1])
    t.set(x - 1, y - 1, p['lit'][4 if o['lit'] > .3 else 1])


def legs(t, p, o, hip):
    C = p['casca']
    M = p['folha']
    s = o['dig']
    for i, (x0, pts, r0, r1) in enumerate((
            (-10, [(-26, -30), (-40, -14), (-62 - s * 4, -5), (-84 - s * 8, -1)], 9, 2), (12, [(28, -32), (44, -16), (66 + s * 4, -8), (88 + s * 8, -4)], 9, 2),
            (-4, [(-10, -26), (-18, -10), (-34, 2), (-52, 6)], 9, 2), (8, [(14, -26), (24, -10), (42, 0), (58, 5)], 8, 2),
            (-14, [(-30, -34), (-46, -22), (-52, -8), (-46, 2)], 7, 2), (14, [(32, -36), (50, -26), (58, -12), (54, 0)], 7, 2), (0, [(0, -28), (4, -12), (-4, 0), (-14, 9)], 10, 2.4), (3, [(6, -24), (14, -8), (20, 4), (32, 9)], 7, 2))):
        q = [(hip[0] + x0, hip[1] - 4)] + [(a * 1. + hip[0] * (.6 - j * .18), b) for j, (a, b) in enumerate(pts)]
        bark(t, q, r0, r1, C if x0 < 9 else [C[0], C[1], C[2], C[3], C[3], C[4]], i, M if i < 6 else None)
        a, b = q[-1], q[-2]
        for d in (-.5, .6):                                  # radículas
            u = math.atan2(a[1] - b[1], a[0] - b[0]) + d
            t.tube([b, (b[0] + math.cos(u) * 9, b[1] + math.sin(u) * 6), (b[0] + math.cos(u) * 15, b[1] + math.sin(u) * 7 + 2)], 1.6, .9, C[1:4], ink=None)


def mantle(t, p, o, cx, cy):
    """Manto de folhas largas nas costas: três fileiras, da de trás para a da frente."""
    w = o['wind']
    G = p['fundo']
    for s in (-1, 1):
        for j, (n, r, L, wd) in enumerate(((5, 30, 50, 12), (4, 20, 42, 12))):
            for i in range(n):
                k = i / (n - 1)
                a = 90 - s * (6 + 62 * k * o['mant']) + 2.4 * math.sin(w - k * 2 - j)
                x, y = cx + s * (6 + r * k), cy - 22 + 14 * k * (1 - k) - 8 * k
                leaf(t, x, y, a, L * (1.18 - .3 * k), wd, G + [p['folha'][2 + (s < 0)]], bias=-.06 if s > 0 else 0)


def shoulder(t, s, x, y, p, o):
    """Ombreira de folhas em escama, com flores nas fases de flor."""
    F = p['folha']
    w = o['wind']
    G = F if s < 0 else F[:5]
    for i, (a, L, wd, dx, dy) in enumerate(((118, 34, 10, -4, 4), (84, 38, 11, 3, 4), (54, 36, 11, 9, 1), (28, 32, 10, 12, -4), (104, 26, 9, -5, -3), (66, 28, 10, 4, -4), (30, 25, 9, 9, -8), (-4, 22, 8, 9, -12), (78, 17, 8, -4, -10), (24, 17, 7, 3, -13))):
        a = a - o['wilt'] * 14 + 2 * math.sin(w - i * .5)
        leaf(t, x + s * dx, y + dy, a if s > 0 else 180 - a, L, wd, G, bias=.02 * (i // 4))
    if o['n']:
        blossom(t, x - s * 2, y - 14, 11, p, o, 1, 20 * s)
        if o['n'] == 1:
            blossom(t, x + s * 18, y + 6, 8, p, o, 2, 50)


def hand(t, x, y, a, op, p, s, o, big=1.):
    """Mão de raiz: palma nodosa e dedos longos em dois gomos; `op` abre as garras."""
    C = p['casca'] if s < 0 else p['casca'][:5]
    for i in range(4):
        u = a + math.radians((i - 1.5) * (13 + 26 * op)) * s
        L = (22, 27, 26, 20)[i] * big
        k = (x + math.cos(u) * L * .5, y + math.sin(u) * L * .5)
        v = u + s * (.95 - 1.15 * op) * (1 if i < 3 else .6)
        e = (k[0] + math.cos(v) * L * .62, k[1] + math.sin(v) * L * .62)
        t.tube([(x, y), k, e], 4.4 * big, 1.2, C)
        t.dots([(round(k[0]) - 1, round(k[1]) - 1), (round(k[0]), round(k[1]) - 1)], p['casca'][5])
    u = a - s * 1.25
    t.tube([(x, y), (x + math.cos(u) * 9, y + math.sin(u) * 9), (x + math.cos(u + s * .7) * 18, y + math.sin(u + s * .7) * 18)], 4 * big, 1.4, C)
    t.blob([(x + math.cos(v) * 8 * big, y + math.sin(v) * 7.4 * big) for v in np.arange(0, 6.28, .5)], C, 6, bias=.04)


def arm(t, s, sh, A, op, p, o):
    e, h = A
    T = p['casca'] if s < 0 else p['casca'][:5]
    bark(t, [sh, ((sh[0] + e[0]) / 2 + s * 5, (sh[1] + e[1]) / 2 - 2), e], 9, 8, T, 3)
    bark(t, [e, ((e[0] + h[0]) / 2 + s * 4, (e[1] + h[1]) / 2), h], 9.5, 6.5, T, 5 + s, p['folha'])
    # Trepadeira em volta do antebraço e folhas no cotovelo.
    for k in (.3, .62):
        x, y = e[0] + (h[0] - e[0]) * k + s * 3, e[1] + (h[1] - e[1]) * k
        d = math.atan2(h[1] - e[1], h[0] - e[0]) + math.pi / 2
        c, q = math.cos(d) * 9, math.sin(d) * 9
        t.line([(x - c, y - q), (x + c + 2, y + q + 3)], p['folha'][1])
        t.line([(x - c, y - q - 1), (x + c + 2, y + q + 2)], p['folha'][4 if s < 0 else 3])
    d = math.degrees(math.atan2(h[1] - e[1], h[0] - e[0]))
    for a in (150, 196, 230):
        leaf(t, e[0] + s * 2, e[1], d + (a if s > 0 else -a), 19, 6.5, p['folha'] if s < 0 else p['folha'][:5])
    hand(t, h[0], h[1], math.atan2(h[1] - e[1], h[0] - e[0]), op, p, s, o, 1.08)


def chest(t, p, o, cx, cy, hip):
    """Tronco de raízes trançadas em volta do relicário: o frasco com a semente acesa."""
    C = p['casca']
    m = t.blob(spline([(cx - 33, cy - 24), (cx - 14, cy - 34), (cx + 14, cy - 34), (cx + 33, cy - 24), (cx + 35, cy - 4), (cx + 23, cy + 20), (hip[0] + 17, hip[1] + 4), (hip[0], hip[1] + 10), (hip[0] - 17, hip[1] + 4), (cx - 23, cy + 20), (cx - 35, cy - 4)], 5), C[:5], 14, bias=-.12)
    op = o['open']
    # Vão do peito.
    v = [(cx + x, cy + y) for x, y in ((0, -25), (14 + 5 * op, -16), (18 + 6 * op, 0), (12 + 4 * op, 16), (0, 26), (-12 - 4 * op, 16), (-18 - 6 * op, 0), (-14 - 5 * op, -16))]
    t.flat(v, (12, 16, 26), INK)
    on = o['lit'] > .3
    L = p['lit'] if on else [(20, 24, 34)] * 5
    for r, c in ((1., 0), (.8, 0), (.62, 1)):
        t.flat([(cx + (a - cx) * r, cy + (b - cy) * r) for a, b in v], tuple(int(q * (.55 if r == 1. else .8 if c == 0 else 1)) for q in L[c]))
    # Frasco de vidro com a semente.
    r = 9.5 + 2.6 * op
    fr = spline([(cx - 4, cy - 19), (cx + 4, cy - 19), (cx + 5, cy - 12), (cx + r, cy - 2), (cx + r - 1, cy + 10), (cx, cy + 16), (cx - r + 1, cy + 10), (cx - r, cy - 2), (cx - 5, cy - 12)], 5)
    g = t.flat(fr, L[1], GLASS[1])
    h = 1 + .25 * op
    t.flat([(cx, cy - 11 * h), (cx + 6 * h, cy), (cx, cy + 10 * h), (cx - 6 * h, cy)], L[2])
    t.flat([(cx, cy - 8 * h), (cx + 4 * h, cy), (cx, cy + 7 * h), (cx - 4 * h, cy)], L[3])
    t.flat([(cx - 1, cy - 5), (cx + 2, cy), (cx - 1, cy + 4), (cx - 3, cy)], L[4])
    t.line([(cx - r + 3, cy + 6), (cx - r + 3, cy - 1), (cx - 4, cy - 10)], GLASS[4] if on else GLASS[2], g)
    t.flat([(cx - 5, cy - 22), (cx + 5, cy - 22), (cx + 5, cy - 18), (cx - 5, cy - 18)], p['gold'][2], INK)
    t.line([(cx - 5, cy - 22), (cx + 5, cy - 22)], p['gold'][3])
    # Raízes que cruzam o peito como costelas.
    for s in (-1, 1):
        T = C if s < 0 else C[:5]
        ed = 13 + 7 * op
        for y0, y1, y2, r in ((-26, -24, -20, 5.4), (-12, -13, -8, 5.2), (3, 3, 4, 5), (17, 15, 13, 4.6)):
            q = [(cx + s * 35, cy + y0), (cx + s * (ed + 13), cy + y1 - 3), (cx + s * (ed + 2), cy + y2)]
            t.tube(q, r, 1.8, T, bias=.03)
            t.line([(q[0][0], q[0][1] - 2), (q[1][0], q[1][1] - 2)], T[-1])
        bark(t, [(cx + s * 30, cy - 28), (cx + s * 36, cy - 4), (cx + s * 24, cy + 20), (hip[0] + s * 8, hip[1] + 6)], 6.4, 4, T, 2 + s, p['folha'] if s < 0 else None)
    for x, y, a, L in ((-16, 26, 120, 18), (16, 26, 60, 18), (-6, 30, 104, 22), (7, 30, 76, 22), (0, 27, 90, 26)):   # tanga de folhas
        leaf(t, cx * .4 + hip[0] * .6 + x, cy + y - 2, a + 2 * math.sin(o['wind'] - x), L, 8, p['folha'] if x < 2 else p['folha'][:5])


def antler(t, s, x, y, a, p, o):
    n = o['n']
    C = p['casca']
    P = lambda q: place([(s * u, v) for u, v in q], x, y, a * s)
    main = P([(8, -12), (20, -26), (34, -30), (46, -44), (50, -60 - 4 * n)])
    p2 = P([(22, -27), (26, -40), (22, -54 - 3 * n)])
    p3 = P([(38, -35), (52, -36), (64, -46)])
    p4 = P([(14, -20), (14, -31), (9, -40)])
    for q, r in ((p4, 2.8), (p2, 3.2), (p3, 3.), (main, 4.6)):
        t.tube(q, r, 1.1, C[1:] if s < 0 else C[1:5], bias=.05)
    w = o['wind']
    F = p['folha'] if s < 0 else p['folha'][:5]
    for i, (q, k) in enumerate(((main[4], -72), (main[3], -8), (p2[2], -100), (p3[2], -34), (main[3], -120), (p3[1], 40), (p4[2], -110), (main[2], 60), (p2[1], -160))):
        k = k + 5 * math.sin(w - i * .8) + o['wilt'] * 30
        leaf(t, q[0], q[1], k if s > 0 else 180 - k, (15, 14, 14, 15, 12, 12, 11, 12, 10)[i] * (1 if o['wilt'] < .8 else .7), 5.6, F)
    if n:
        for q, r in ((main[4], 9), (p3[2], 7.5), (p2[2], 7)):
            blossom(t, q[0], q[1] + 1, r, p, o, 3, 30 * s)


def head(t, p, o):
    x, y = o['head']
    a = o['tilt']
    n = o['n']
    C, F = p['casca'], p['folha']
    P = lambda q: place(q, x, y, a)
    antler(t, 1, x, y, a + o['hornr'], p, o)
    antler(t, -1, x, y, -(a) + o['hornl'], p, o)
    for s in (1, -1):                                         # juba de folhas
        for i, (u, v, k, L) in enumerate(((14, 4, 24, 24), (12, 10, 50, 26), (8, 14, 72, 24))):
            c = P([(s * u, v)])[0]
            k = k + 3 * math.sin(o['wind'] - i)
            leaf(t, c[0], c[1], a + (k if s > 0 else 180 - k), L, 7.5, F if s < 0 else F[:5])
    # Rosto de casca: máscara com cavidade funda e barba de raízes.
    for u, L in ((-9, 20), (9, 19), (-4, 27), (5, 26), (0, 31)):
        q = P([(u, 10), (u * 1.1 + 2 * math.sin(o['wind'] - u), 10 + L * .5), (u * .7 + 3 * math.sin(o['wind'] - 1 - u), 10 + L)])
        t.tube(q, 3.6, 1.1, C[1:] if u < 3 else C[1:5])
    m = t.blob(spline(P([(-17, -8), (-10, -18), (10, -18), (17, -8), (17, 4), (11, 14), (0, 19), (-11, 14), (-17, 4)]), 5), C, 9, bias=.04)
    t.flat(P([(-14, -5), (-4, -3), (0, 0), (4, -3), (14, -5), (13, 3), (7, 7), (0, 5), (-7, 7), (-13, 3)]), (14, 13, 24))
    for q in ([(-15, -7), (-5, -5), (0, -1), (5, -5), (15, -7)],):
        t.line(P(q), C[5], m)
        t.line(P(q) - (0, 1), C[4], m)
    t.line(P([(-1, 0), (-2, 8), (1, 9)]), C[5], m)
    t.line(P([(-8, 11), (-3, 12), (2, 11), (7, 12)]), C[0], m)   # boca
    if o['open'] > .92:
        t.flat(P([(-7, 11), (0, 10), (7, 11), (3, 15), (-3, 15)]), p['lit'][1] if o['lit'] > .3 else C[0], C[0])
    for q in ([(-14, 5), (-10, 10)], [(13, 4), (10, 11)], [(-12, -12), (-9, -15)]):
        t.line(P(q), C[1], m)
    if o['eye'] and o['lit'] > .3:
        L = p['lit']
        for s in (-1, 1):
            t.flat(P([(s * 12, -2 - (2 if o['eye'] > 2 else 0)), (s * 4, 1), (s * 6, 4), (s * 11, 3)]), L[2])
            t.line(P([(s * 11, 0), (s * 6, 2)]), L[4])
            t.line(P([(s * 10, 2), (s * 7, 3)]), L[3])
    # Elmo-botão: sépalas fechadas em ponta, mais abertas a cada fase.
    sp = (0., 9., 17.)[n]
    c = P([(0, -9)])[0]
    for i, (k, L, w) in enumerate(((-90 - 48 - sp, 23, 8), (-90 + 48 + sp, 23, 8), (-90 - 26 - sp * .6, 31, 9), (-90 + 26 + sp * .6, 31, 9))):
        leaf(t, c[0], c[1], a + k, L, w, F if i % 2 == 0 else F[:5], bias=.03)
    if n:
        leaf(t, c[0], c[1] - 3, a - 90, 34, 6, p['flor'], bias=.1)
    leaf(t, c[0], c[1] + 2, a - 90, 32 if not n else 22, 9.5, F, bias=.06)
    q = P([(-17, -8), (-9, -12), (0, -8), (9, -12), (17, -8), (16, -4), (8, -7), (0, -3), (-8, -7), (-16, -4)])
    m = t.flat(q, p['gold'][2], INK)                          # diadema
    t.line(q[:5], p['gold'][3], m)
    g = P([(0, -7)])[0]
    t.flat([(g[0], g[1] - 5), (g[0] + 4, g[1]), (g[0], g[1] + 5), (g[0] - 4, g[1])], p['lit'][2 if o['lit'] > .3 else 0], p['gold'][0])
    t.dots([(g[0] - 1, g[1] - 1), (g[0], g[1] - 1)], p['lit'][4 if o['lit'] > .3 else 1])


def draw(o):
    o = {**REST, **o}
    p = FASE[o['n']]
    if o['lit'] < .3:                                         # murcho: folhas sem cor
        gris = lambda T: [tuple(int(v * .62 + sum(c) / 3 * .3) for v in c) for c in T]
        p = {**p, 'folha': gris(p['folha']), 'fundo': gris(p['fundo']), 'flor': gris(p['flor'])}
    t = Tela(W, H, AX, AY)
    b, sw = o['bob'], o['sway']
    cx, cy = o['chest'][0] + sw, o['chest'][1] - b
    hip = (sw * .4 + o['chest'][0] * .4, -44 - b * .5 + max(0, (cy + 84) * .45))
    o['head'] = (o['head'][0] + sw * 1.5, o['head'][1] - b * 1.3)
    mantle(t, p, o, cx, cy)
    legs(t, p, o, hip)
    arm(t, 1, (cx + 34, cy - 22), o['R'], o['ro'], p, o)
    arm(t, -1, (cx - 34, cy - 22), o['L'], o['lo'], p, o)
    chest(t, p, o, cx, cy, hip)
    shoulder(t, 1, cx + 35, cy - 24, p, o)
    shoulder(t, -1, cx - 35, cy - 24, p, o)
    head(t, p, o)
    if o['orb'] > .05:                                        # semente de vidro crescendo entre as garras
        e, h = o['L']
        a = math.atan2(h[1] - e[1], h[0] - e[0])
        c = (h[0] + math.cos(a) * 21, h[1] + math.sin(a) * 21)
        r = 13 * o['orb']
        for k, i in ((1., 1), (.8, 2), (.55, 3), (.3, 4)):
            t.flat([(c[0], c[1] - r * k * 1.25), (c[0] + r * k * .8, c[1] - r * k * .2), (c[0] + r * k * .5, c[1] + r * k), (c[0] - r * k * .5, c[1] + r * k), (c[0] - r * k * .8, c[1] - r * k * .2)], p['lit'][i], INK if i == 1 else None)
    return t.image()


CUT = ('eye', 'n')


def mixv(v, w, k):
    return tuple(mixv(p, q, k) for p, q in zip(v, w)) if isinstance(v, tuple) else v + (w - v) * k


def mix(a, b, k, ease=True):
    if ease:
        k = k * k * (3 - 2 * k)
    A, B = {**REST, **a}, {**REST, **b}
    return {q: (B[q] if k > .5 else v) if q in CUT else mixv(v, B[q], k) for q, v in A.items()}


def tween(*ks):
    return [mix(a, b, k) for a, b, n in ks for k in ((i + 1) / n for i in range(n))]


def addv(v, w):
    return tuple(addv(p, q) for p, q in zip(v, w)) if isinstance(v, tuple) else v + w


def add(o, **d):
    o = {**REST, **o}
    return {**o, **{k: addv(o[k], v) for k, v in d.items()}}


AIM = dict(L=((-62, -112), (-92, -132)), lo=.75, R=((56, -76), (54, -34)), sway=4., tilt=-7., head=(-3, -132), open=.6, orb=1.)
FIRE = dict(AIM, L=((-64, -100), (-102, -96)), lo=1., sway=-7., tilt=-12., head=(-7, -129), orb=0.)
UP = dict(L=((-64, -122), (-60, -168)), R=((64, -122), (60, -168)), lo=1., ro=1., open=1., bob=7., tilt=0., head=(0, -135), eye=3, mant=1.25, hornl=7., hornr=7.)
DOWN = dict(L=((-60, -58), (-50, -18)), R=((60, -58), (50, -18)), lo=.7, ro=.7, chest=(0, -70), neck=(0, -98), head=(0, -109), open=1., eye=3, dig=1., mant=1.35, hornl=-5., hornr=-5.)
CURL = dict(L=((-52, -74), (-20, -66)), R=((52, -74), (20, -66)), lo=0., ro=0., chest=(0, -74), head=(0, -108), open=0., eye=0, mant=.6, hornl=-9., hornr=-9., bloom=.2, wilt=.5)
BURST = dict(L=((-70, -110), (-108, -132)), R=((70, -110), (108, -132)), lo=1., ro=1., bob=9., open=1., eye=3, head=(0, -138), mant=1.5, hornl=10., hornr=10., bloom=1.25)


def clips(n):
    B = dict(n=n, open=(.3, .5, .8)[n], wilt=(0., 0., .4)[n], mant=(1., 1.05, 1.2)[n])
    at = lambda **k: {**REST, **B, **k}
    c = {'idle': []}
    N = 10
    for i in range(N):
        a = i / N * 2 * math.pi
        s = lambda ph, k: k * math.sin(a - ph)
        o = add(at(), sway=s(.4, 2.2 + n * .5), bob=s(0, 1.8), tilt=s(1, 2.2), open=s(0, .1), hornl=s(1.3, 1.6), hornr=s(1.6, 1.6), L=((s(.6, 1.6), s(.6, 1.6)), (s(1.2, 3), s(1.1, 2.6))), R=((s(.8, 1.6), s(.9, 1.6)), (s(1.4, 3), s(1.4, 2.6))), lo=s(1.6, .14), ro=s(2, .14))
        o['wind'] = a
        c['idle'].append(o)
    live = lambda seq: [{**o, 'wind': i * .7, 'n': n} for i, o in enumerate(seq)]
    r = at()
    A, F, U, D = (at(**k) for k in (AIM, FIRE, UP, DOWN))
    A0 = {**A, 'orb': 0., 'lo': .1, 'L': ((-60, -96), (-78, -62))}
    c['aim'] = live(tween((r, A0, 2)) + [{**mix(A0, A, .6), 'orb': .2}] + [{**A, 'orb': q} for q in (.45, .75, 1.)])
    c['fire'] = live([F, add(F, sway=2., L=((2, 0), (4, 3)))] + tween((F, r, 3)))
    K = {**at(**CURL), 'eye': 2, 'bloom': 1.}
    c['cast'] = live(tween((r, K, 2), (K, U, 4)))
    c['hold'] = live([add(U, sway=d, L=((0, 0), (d, e)), R=((0, 0), (d, -e)), open=.1 * (i % 2)) for i, (d, e) in enumerate(((0, 0), (1.5, -1.5), (0, 1), (-1.5, -1)))])
    c['slam'] = live([mix(U, D, .55), add(D, chest=(0, 4), head=(0, 6)), D])
    c['back'] = live(tween((D, r, 4)))
    c['hurt'] = live([add(r, sway=6., tilt=10., hornl=8., hornr=-6., L=((5, -4), (10, -8)), R=((6, 2), (10, 6)), lo=.5, ro=.5, open=.2)])
    if n:
        K, X = at(**CURL), at(**BURST)
        c['shift'] = live([K, add(K, chest=(0, 3), head=(0, 4))] + tween((K, X, 2)) + [add(X, L=((0, 0), (-4, 3)), R=((0, 0), (4, 3)))] + tween((X, r, 4)))
    if n == 2:
        S1 = at(sway=4., tilt=14., L=((-52, -76), (-26, -88)), lo=.2, R=((60, -68), (60, -28)), open=1., eye=0, wilt=.6, lit=1.)
        off = dict(lit=0., eye=0)
        S2 = at(**off, chest=(-2, -56), head=(-6, -84), tilt=-20., L=((-60, -44), (-72, -10)), R=((58, -46), (66, -10)), wilt=1.4, mant=1.4, bloom=.6, open=.6, hornl=-14., hornr=8.)
        S3 = at(**off, chest=(-6, -42), head=(-18, -54), tilt=-46., L=((-64, -26), (-86, -4)), R=((56, -30), (78, -4)), wilt=2., mant=1.7, bloom=.3, open=.4, hornl=-20., hornr=12., dig=1.)
        c['dying'] = live(tween((r, S1, 3)) + [add(S1, sway=2.)] + tween((S1, S2, 3), (S2, S3, 3)) + [add(S3, head=(0, 2))])
    return c


def quadro(o):
    return kit.menor(draw(o), SCALE)


if __name__ == '__main__':
    base.quadro, base.AX, base.AY, base.SCALE = quadro, AX, AY, SCALE
    here = os.path.dirname(os.path.abspath(__file__))
    allc = {f'{k}{n + 1}': v for n in range(3) for k, v in clips(n).items()}
    if len(sys.argv) > 1:
        import vigia
        vigia.prova(sys.argv, allc, quadro)
    else:
        base.build(os.path.join(here, '../../dist/isometrico/assets/regente.png'), allc, 12)

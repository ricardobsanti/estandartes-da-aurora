# Vigia do Selo: a armadura vazia que guarda o Santuário. Mesma figura de sempre (elmo coroado, coração em losango,
# manoplas soltas no ar), repintada peça por peça com o kit do Ermitão. As três fases são o mesmo corpo se abrindo:
# inteiro, partido pela luz, em brasa.
import math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from pintura import *
import ermitao as kit
import ceifeira as base

W, H, AX, AY = 300, 262, 150, 236
SCALE = .5
SEAL = [
    dict(rock=ramp('0e1a2a 1b3245 2d5162 47787f 78a99c b4d6bd'), gold=ramp('3f2c28 81603a c4964c ffdc90 fff6d2'),
         lit=ramp('124a4c 268a84 56d2c0 aefff0 ffffff'), cloth=ramp('0c1426 152242 213a5e 35567c 5a84a0')),
    dict(rock=ramp('17132c 2d284e 4a4472 6e6690 a18eb2 d8c4dc'), gold=ramp('3e2238 7c4a66 ba8698 f6d0c0 fff2e8'),
         lit=ramp('34206a 7048c4 b286fc e8ccff ffffff'), cloth=ramp('120c28 241848 3a2a6a 58448c 8468b4')),
    dict(rock=ramp('1c1024 381e32 5c3444 864e52 b87a70 ecb89c'), gold=ramp('54201e a24630 e6844a ffc684 fff2d0'),
         lit=ramp('6c1438 cc3a58 ff8068 ffcc98 ffffff'), cloth=ramp('1c0a1c 3a1428 5c2034 8a3440 c05a50')),
]
REST = dict(bob=0., tilt=0., gap=0., heart=1., lit=1., L=(-60, -66), R=(60, -66), la=0., ra=0., lopen=0, ropen=0,
            pl=(-43, -104), pr=(43, -104), pt=0., head=(0, -126), wind=0., flare=1., halo=0., spread=1., eye=2, sink=0., crown=(0, 0, 0.), orb=0., tail=0.)
rng = np.random.default_rng(7)
GRAO = nd.gaussian_filter(rng.standard_normal((H * 2, W * 2)), 2.6)
GRAO = GRAO / GRAO.std() * .055


def grain(dx, dy):
    return np.roll(GRAO, (int(round(dy)), int(round(dx))), (0, 1))[:H, :W]


def mir(pts, s):
    return [(x * s, y) for x, y in pts]


def rock(t, pts, x, y, a, p, r=6., bias=0., tones=None):
    """Placa de pedra talhada: chanfro claro em cima, face lisa com grão e sombra na borda de baixo."""
    q = place(pts, x, y, a)
    return t.blob(q, tones or p['rock'], r, bias=bias, tex=grain(x, y))


def trim(t, pts, x, y, a, p, w=1.7, m=None, k=(1, 2, 3)):
    """Friso de metal: sombra embaixo, corpo e um fio de brilho."""
    q = place(pts, x, y, a)
    for d in ((0, 2), (1, 2)):
        t.line(q + d, p['gold'][0], m)
    for d in ((0, 0), (1, 0), (0, 1), (1, 1)):
        t.line(q + d, p['gold'][k[1] if d[1] == 0 else k[0]], m)
    n = max(2, len(q) // 2 + 1)
    t.line(q[:n], p['gold'][k[2]], m)


def glow(t, pts, x, y, a, p, m=None, hot=3):
    q = place(pts, x, y, a)
    for d in ((2, 0), (-1, 0), (0, 2), (0, -1)):
        t.line(q + d, p['lit'][0], m)
    for d in ((0, 0), (1, 0), (0, 1)):
        t.line(q + d, p['lit'][hot], m)


RUNES = [[(-3, -4), (0, -7), (3, -4), (0, 0), (0, 6)], [(-3, 6), (-3, -5), (3, 0), (-3, 2)], [(0, -7), (0, 6), (4, 2), (-4, -3)], [(-3, -6), (3, -2), (-3, 2), (3, 6)]]


def rune(t, i, x, y, p, lit, m):
    c = p['lit'][3 if lit else 1]
    q = [(x + a, y + b) for a, b in RUNES[i % 4]]
    t.line([(a + 1, b) for a, b in q], p['rock'][0] if not lit else p['lit'][1], m)
    t.line(q, c, m)


def gem(t, x, y, r, h, p, on=1.):
    """Losango lapidado: quatro facetas e um brilho."""
    L = p['lit'] if on > .3 else [p['rock'][0], p['rock'][1], p['rock'][2], p['rock'][3], p['rock'][4]]
    k = 1 if on < 1.25 else 2
    t.flat([(x, y - h - 4), (x + r + 4, y), (x, y + h + 4), (x - r - 4, y)], p['gold'][1], INK)
    t.line([(x - r - 3, y), (x, y - h - 3), (x + r + 2, y - 1)], p['gold'][3])
    t.line([(x - r - 2, y), (x, y - h - 2), (x + r + 1, y - 1)], p['gold'][2])
    t.flat([(x, y - h), (x + r, y), (x, y + h), (x - r, y)], L[0])
    a = max(2, r * .42)
    t.flat([(x, y - h), (x, y - a), (x - a, y), (x - r, y)], L[min(4, 1 + k)])
    t.flat([(x, y - h), (x + r, y), (x + a, y), (x, y - a)], L[k])
    t.flat([(x - r, y), (x - a, y), (x, y + a), (x, y + h)], L[k])
    t.flat([(x + r, y), (x + a, y), (x, y + a), (x, y + h)], L[max(0, k - 1)])
    t.flat([(x, y - a - 1), (x + a + 1, y), (x, y + a + 1), (x - a - 1, y)], L[min(4, 2 + k)])
    if on > .3:
        t.flat([(x - 3, y - 4), (x, y - 5), (x - 1, y), (x - 4, y)], L[4])


def halo(t, x, y, p, o, n):
    """O disco do selo atrás do elmo: inteiro na primeira fase, partido em arcos nas outras."""
    r0, r1, seg = 40, 47, 8 if n == 0 else 4 if n == 1 else 3
    push = 0 if n == 0 else 3 + o['gap'] * .5
    for i in range(seg):
        a0 = i / seg * 360 + o['halo']
        a1 = a0 + 360 / seg - (0 if n == 0 else 26 if n == 1 else 44)
        mid = math.radians((a0 + a1) / 2)
        cx, cy = x + math.cos(mid) * push, y + math.sin(mid) * push
        q = [math.radians(a) for a in np.linspace(a0, a1 + (1 if n == 0 else 0), 8)]
        out, inn = [(cx + math.cos(v) * r1, cy + math.sin(v) * r1) for v in q], [(cx + math.cos(v) * r0, cy + math.sin(v) * r0) for v in q]
        t.flat(out + inn[::-1], p['gold'][1], INK)
        t.line([(cx + math.cos(v) * (r1 - 1.6), cy + math.sin(v) * (r1 - 1.6)) for v in q], p['gold'][3 if math.sin(mid) < -.2 else 2])
        t.line([(cx + math.cos(v) * (r1 - 2.6), cy + math.sin(v) * (r1 - 2.6)) for v in q], p['gold'][2])
        for v in (q[2], q[5]):                              # entalhes de medida
            t.line([(cx + math.cos(v) * r0, cy + math.sin(v) * r0), (cx + math.cos(v) * (r1 - 2), cy + math.sin(v) * (r1 - 2))], p['gold'][0])
        s = 9 if n == 0 else 13 if n == 1 else 21           # pontas do disco
        v = q[0] if n == 0 else mid
        c, d = math.cos(v), math.sin(v)
        b = [(cx + c * r1 - d * 4, cy + d * r1 + c * 4), (cx + c * (r1 + s), cy + d * (r1 + s)), (cx + c * r1 + d * 4, cy + d * r1 - c * 4)]
        t.flat(b, p['gold'][2], INK)
        t.line([b[0], b[1]], p['gold'][3])
        t.line([(cx + c * (r1 - 3), cy + d * (r1 - 3)), (cx + c * (r1 + s - 4), cy + d * (r1 + s - 4))], p['lit'][2 if o['lit'] > .3 else 0])


def mantle(t, p, o, cy):
    """Manto rasgado: dobras largas, bainha de metal e pontas que ondulam."""
    w, f = o['wind'], o['flare']
    for s in (-1, 1):
        n = 5
        top = [(s * 2, cy - 104), (s * 34, cy - 110)]
        edge = [(s * (46 + 8 * f + 2 * math.sin(w)), cy - 78), (s * (52 + 14 * f + 4 * math.sin(w - .8)), cy - 48)]
        hem = []
        for i in range(n):
            k = i / (n - 1)
            x = s * ((56 + 16 * f) * (1 - k) + 6 * k + 4 * math.sin(w - 1.5 - k * 2))
            y = cy - 16 - 6 * k + 5 * math.sin(w * 1. - 1.8 - k * 2.4)
            hem += [(x, y + (9 if i % 2 == 0 else 3)), (x - s * 6, y - 9)]
        m = t.blob(top + edge + hem + [(s * 2, cy - 30)], p['cloth'][:4], 11, bias=-.1 if s > 0 else 0.)
        for j in range(3):                                  # dobras
            k = .25 + j * .24
            q = [(s * (30 * (1 - k) + 6), cy - 92), (s * (44 * (1 - k) + 10 + 3 * math.sin(w - j)), cy - 56), (s * ((56 + 14 * f) * (1 - k) + 5 + 4 * math.sin(w - 1.4 - j)), cy - 20)]
            q = spline(q, 6, False)
            t.line(q, p['cloth'][0], m)
            t.line(q + (1, 0), p['cloth'][0], m)
            t.line(q - (2, 0), p['cloth'][3 if s < 0 else 2], m)
        for a, b in zip(hem, hem[1:]):
            t.line([(a[0], a[1] - 3), (b[0], b[1] - 3)], p['gold'][1 if s > 0 else 2], m)


def pauldron(t, s, x, y, p, o, n):
    a = o['pt'] * s
    if n == 2:                                              # asas de pedra em brasa
        for k, (dx, dy, L, an) in enumerate(((2, -8, 40, -64), (10, -2, 36, -30), (12, 8, 26, 2))):
            q = math.radians(an)
            c, d = math.cos(q), math.sin(q)
            pts = [(dx - d * 8, dy + c * 8), (dx + c * L * .55 - d * 7, dy + d * L * .55 + c * 7), (dx + c * L, dy + d * L), (dx + c * L * .45 + d * 5, dy + d * L * .45 - c * 5), (dx + d * 7, dy - c * 7)]
            m = rock(t, mir(pts, s), x, y, a, p, 5)
            glow(t, mir([(dx + c * L * .2, dy + d * L * .2), (dx + c * L * .85, dy + d * L * .85)], s), x, y, a, p, m, 2)
    if n == 1:
        for dx, dy, h in ((-2, -18, 22), (12, -14, 17), (22, -5, 12)):
            m = rock(t, mir([(dx - 5, dy + 8), (dx - 3, dy - h * .5), (dx + 3, dy - h), (dx + 6, dy + 8)], s), x, y, a, p, 4)
            t.line(place(mir([(dx - 2, dy + 2), (dx + 2, dy - h + 4)], s), x, y, a), p['lit'][2], m)
    # Três lâminas sobrepostas, da de baixo para a de cima.
    for i, (w, h, dy, dx) in enumerate(((20, 13, 13, 3), (23, 14, 5, 2), (24, 17, -5, 0))):
        pts = [(-w * .72, dy - h * .45), (-w * .3, dy - h * .95), (w * .35, dy - h * .8), (w * .92 + dx, dy - h * .1), (w * .86 + dx, dy + h * .5), (w * .2, dy + h * .72), (-w * .62, dy + h * .5)]
        m = rock(t, mir(pts, s), x, y, a, p, 6, bias=.02 * i - (.06 if s > 0 else 0))
        trim(t, mir([(-w * .62, dy + h * .3), (w * .2, dy + h * .52), (w * .84 + dx, dy + h * .3)], s), x, y, a, p, m=m)
    c = place(mir([(1, -9)], s), x, y, a)[0]
    t.blob(place([(math.cos(v) * 5.4, math.sin(v) * 5.4) for v in np.arange(0, 6.28, .5)], *c), p['gold'][1:], 4, bias=.05)
    t.flat([(c[0] - 2, c[1] - 2), (c[0] + 2, c[1] - 2), (c[0] + 2, c[1] + 2), (c[0] - 2, c[1] + 2)], p['lit'][3 if o['lit'] > .3 else 0])


def gauntlet(t, s, x, y, a, opened, p, o, n):
    """Manopla: punho de placa com friso e runa, dedos articulados; aberta, mostra a palma acesa."""
    F = lambda pts: mir(pts, s)
    if opened:                                              # palma virada para a frente, dedos em leque
        for i, (an, L) in enumerate(((-150, 17), (-118, 24), (-92, 26), (-66, 24), (-36, 19))):
            q = math.radians(an)
            c, d = math.cos(q), math.sin(q)
            b = (c * 9, d * 9 - 3)
            j = (b[0] + c * L * .55, b[1] + d * L * .55)
            e = (j[0] + c * L * .42, j[1] + d * L * .42 - 2)
            t.tube(place(F([b, j]), x, y, a), 4.6, 4., p['rock'], smooth=False)
            t.tube(place(F([j, e]), x, y, a), 4., 1.8, p['rock'][1:], smooth=False)
            w = place(F([j]), x, y, a)[0]
            t.dots([(w[0], w[1]), (w[0] + 1, w[1]), (w[0], w[1] + 1), (w[0] + 1, w[1] + 1)], p['gold'][3])
        m = rock(t, F([(-12, -9), (-5, -14), (7, -14), (13, -7), (11, 6), (-9, 6)]), x, y, a, p, 6)
        c = place(F([(0, -5)]), x, y, a)[0]
        t.flat([(c[0] - 6, c[1]), (c[0], c[1] - 6), (c[0] + 6, c[1]), (c[0], c[1] + 6)], p['lit'][2], p['lit'][1])
        t.flat([(c[0] - 3, c[1]), (c[0], c[1] - 3), (c[0] + 3, c[1]), (c[0], c[1] + 3)], p['lit'][4])
    else:
        m = rock(t, F([(-13, 4), (-14, 17), (-8, 24), (8, 24), (14, 16), (13, 3)]), x, y, a, p, 7, bias=-.04)
        for i in range(4):                                  # nós dos dedos
            u = -11.5 + i * 7.6
            rock(t, F([(u - 3.4, 13), (u + 3.4, 13), (u + 3.6, 22), (u + 1.6, 27), (u - 2.4, 27), (u - 3.8, 21)]), x, y, a, p, 4, bias=.05)
            w = place(F([(u, 14)]), x, y, a)[0]
            t.dots([(w[0], w[1]), (w[0] + 1, w[1]), (w[0], w[1] + 1), (w[0] + 1, w[1] + 1)], p['gold'][2 + (i < 2)])
        rock(t, F([(-16, 9), (-11, 5), (-7, 12), (-9, 20), (-14, 19)]), x, y, a, p, 4, bias=.05)
    # Punho largo.
    m = rock(t, F([(-13, 6), (-17, -12), (-9, -17), (9, -17), (17, -12), (13, 6), (0, 10)]) if not opened else F([(-11, 5), (-15, 22), (-6, 27), (6, 27), (15, 22), (11, 5), (0, 2)]), x, y, a, p, 7)
    if opened:
        trim(t, F([(-14, 19), (-6, 23), (6, 23), (14, 19)]), x, y, a, p, m=m)
        trim(t, F([(-10, 8), (0, 6), (10, 8)]), x, y, a, p, m=m)
    else:
        trim(t, F([(-15, -9), (-8, -13), (8, -13), (15, -9)]), x, y, a, p, m=m)
        trim(t, F([(-12, 3), (0, 6), (12, 3)]), x, y, a, p, m=m)
        c = place(F([(0, -4)]), x, y, a)[0]
        rune(t, 0 if s < 0 else 2, c[0], c[1], p, o['lit'] > .3, m)
    if n and s * (1 if opened else -1) > -2 and (n == 2 or s < 0):   # rachaduras acesas
        glow(t, F([(-12, -13), (-8, -6), (-13, 0)] if not opened else [(8, 9), (5, 15), (9, 21)]), x, y, a, p, m, 2)


def links(t, a, b, p, o):
    """Elos de luz que prendem a manopla à ombreira."""
    if o['lit'] < .3:
        return
    for i in range(1, 5):
        k = i / 5
        x, y = a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + math.sin(k * math.pi) * 5
        r = 3.4 if i % 2 else 2.4
        t.flat([(x, y - r - 1), (x + r, y), (x, y + r + 1), (x - r, y)], p['lit'][2 if i % 2 else 1], INK)
        t.set(x, y - 1, p['lit'][4])
        t.set(x, y, p['lit'][3])


def torso(t, p, o, cy, n):
    g = o['gap']
    # Saiote: placas pontudas penduradas; partido, viram lascas que flutuam.
    for i, (x, w, y0, y1) in enumerate(((-24, 12, -48, -22), (24, 12, -48, -22), (-13, 13, -46, -10), (13, 13, -46, -10), (0, 14, -50, 2))):
        s = -1 if x < 0 else 1 if x > 0 else 0
        dx = s * g * .9 + (o['tail'] * 1.6 if i > 1 else o['tail'])
        dy = (g * (.5 + .25 * (i % 2)) + 1.6 * math.sin(o['wind'] - i)) if n else 0
        an = s * (2 + g * .8)
        pts = [(-w, y0), (w, y0), (w * .92, (y0 + y1) / 2), (0, y1), (-w * .92, (y0 + y1) / 2)]
        m = rock(t, pts, x + dx, cy + dy, an, p, 7, bias=-.05 if s > 0 else 0)
        trim(t, [(-w * .8, (y0 + y1) / 2 - 1), (0, y1 - 5), (w * .8, (y0 + y1) / 2 - 1)], x + dx, cy + dy, an, p, m=m)
        if i == 4:
            rune(t, 3, x + dx, cy + dy - 30, p, o['lit'] > .3, m)
    # A luz do selo que aparece por dentro quando o corpo se abre.
    if g > .5:
        for r, c in ((1., 0), (.78, 1), (.5, 2), (.25, 3)):
            t.flat([(-(12 + g * 2.2) * r, cy - 84), (0, cy - 84 - 34 * r), ((12 + g * 2.2) * r, cy - 84), (0, cy - 84 + 38 * r)], p['lit'][c] if o['lit'] > .3 else p['cloth'][c > 1])
    for s in (-1, 1):
        dx, an = s * g, s * g * .7
        F = lambda pts: mir(pts, s)
        dark = -.09 if s > 0 else .02
        # Costelas em três faixas, da de baixo para a de cima.
        for i, (y, w0, w1) in enumerate(((-46, 25, 21), (-56, 30, 26), (-66, 34, 31))):
            m = rock(t, F([(0, y - 5), (w0, y - 9), (w0 + 1, y - 2), (w1, y + 5), (0, y + 9)]), dx, cy, an, p, 5, bias=dark)
            trim(t, F([(1, y + 5), (w1 * .6, y + 4), (w1, y + 1)]), dx, cy, an, p, m=m)
        # Peitoral: uma placa grande de cada lado, com quina em cima.
        m = rock(t, F([(0, -112), (14, -115), (31, -111), (39, -101), (38, -84), (33, -72), (18, -66), (0, -64)]), dx, cy, an, p, 11, bias=dark + .02)
        trim(t, F([(35, -99), (33, -84), (28, -74), (16, -69), (2, -67)]), dx, cy, an, p, m=m)
        trim(t, F([(33, -103), (22, -103), (13, -95)]), dx, cy, an, p, m=m)
        t.line(place(F([(36, -98), (36, -86), (32, -75)]), dx, cy, an), p['rock'][4 if s < 0 else 3], m)
        for q in ((26, -95), (28, -80), (12, -73)):         # rebites
            c = place(F([q]), dx, cy, an)[0]
            t.dots([(c[0], c[1]), (c[0] + 1, c[1]), (c[0], c[1] + 1), (c[0] + 1, c[1] + 1)], p['gold'][3])
            t.dots([(c[0] + 1, c[1] + 2), (c[0], c[1] + 2)], p['rock'][0])
        if n:
            glow(t, F([(21, -112), (25, -102), (20, -94), (26, -84), (22, -72)] if s < 0 else [(38, -92), (29, -90), (25, -80), (18, -74)]), dx, cy, an, p, m, 2)
            if n == 2:
                glow(t, F([(36, -88), (26, -84)] if s < 0 else [(16, -112), (22, -102), (29, -90)]), dx, cy, an, p, m, 3)
        # Musgo de maré e desgaste na pedra inteira (some no calor da fúria).
        if n < 2:
            c = place(F([(24, -112), (30, -110), (20, -113), (34, -106), (27, -111), (17, -114)]), dx, cy, an)
            for i, (x, y) in enumerate(c):
                if i < (6 if s < 0 else 3):
                    t.flat([(x - 2, y - 1), (x + 3, y - 1), (x + 2, y + 2 + i % 3), (x - 1, y + 3)], ((58, 104, 84), (84, 140, 100))[i % 2] if n == 0 else p['rock'][4])
    # Cinto.
    m = rock(t, [(-22 - g, -46), (0, -42), (22 + g, -46), (21 + g, -36), (0, -31), (-21 - g, -36)], 0, cy, 0, p, 5, bias=-.02)
    trim(t, [(-20 - g, -43), (0, -39), (20 + g, -43)], 0, cy, 0, p, m=m)
    gem(t, 0, cy - 38, 5, 6, p, o['lit'])
    # Coração.
    h = o['heart']
    k = (1., 1.18, 1.36)[n] * h
    gem(t, 0, cy - 86, 11.5 * k, 14 * k, p, o['lit'] * (1.4 if h > 1.12 else 1))
    # Gorjal.
    m = rock(t, [(-22, -119), (-9, -122), (9, -122), (22, -119), (18, -108), (0, -101), (-18, -108)], 0, cy, 0, p, 6)
    trim(t, [(-17, -112), (0, -105), (17, -112)], 0, cy, 0, p, m=m)


def head(t, p, o, cy, n):
    x, y = o['head'][0], o['head'][1] + cy
    a = o['tilt']
    P = lambda q: place(q, x, y, a)
    # Elmo: calota, viseira funda, bochechas e nasal dourado.
    m = rock(t, [(-19, -12), (-13, -21), (0, -24), (13, -21), (19, -12), (20, 1), (16, 12), (7, 21), (0, 24), (-7, 21), (-16, 12), (-20, 1)], x, y, a, p, 10, bias=.03)
    v = t.flat(P([(-15, -6), (-6, -7), (0, -3), (6, -7), (15, -6), (15, 2), (9, 8), (3, 8), (2, 17), (-2, 17), (-3, 8), (-9, 8), (-15, 2)]), (9, 11, 22))
    t.line(P([(-15, 2), (-9, 8), (-3, 8), (-2, 17)]), p['rock'][4], m)
    t.line(P([(3, 8), (9, 8), (15, 2)]), p['rock'][3], m)
    if o['eye'] and o['lit'] > .3:                           # olhos: fenda acesa, mais aberta na fúria
        wide = n == 2 or o['eye'] > 2
        for s in (-1, 1):
            q = [(s * 13, -3 - (2 if wide else 0)), (s * 4, 1), (s * 5, 4), (s * 11, 2 if not wide else 3)]
            t.flat(P(q), p['lit'][2])
            t.line(P([(s * 12, -1), (s * 5, 2)]), p['lit'][4])
            t.line(P([(s * 11, 1), (s * 6, 3)]), p['lit'][3])
    for s in (-1, 1):
        q = P([(s * 16, 3), (s * 9, 11), (s * 5, 19)])
        t.line(q, p['rock'][0], m)
        c = P([(s * 11, 14)])[0]
        t.dots([c, (c[0] + 1, c[1]), (c[0], c[1] + 1)], p['gold'][2])
    trim(t, [(-18, -9), (-7, -11), (0, -7), (7, -11), (18, -9)], x, y, a, p, m=m)
    q = P([(-2, -22), (2, -22), (3, -4), (0, 6), (-3, -4)])
    t.flat(q, p['gold'][2], INK)
    t.line([q[0] + (1, 0), q[4] + (1, 0)], p['gold'][3])
    if n:
        glow(t, [(-14, -20), (-10, -14), (-13, -9)] if n == 1 else [(-14, -20), (-9, -14), (-13, -8), (-17, 3), (-12, 9)], x, y, a, p, m, 3)
    # Coroa: pontas facetadas saindo de um aro com pedras.
    cx, cw, ca = o['crown']
    tall = (1., 1.2, 1.34)[n]
    C = lambda q: place(q, x + cx, y + cw, a + ca)
    pts = ((-17, 13, -5), (-9, 15, -2.4), (9, 15, 2.4), (17, 13, 5), (0, 23, 0))
    for bx, h, lean in pts:
        h, lean = h * tall, lean * (1 + n * .7)
        w = 5.4 if bx else 6.6
        t.flat(C([(bx - w, -18), (bx - w * .7 + lean * .6, -18 - h * .55), (bx + lean, -18 - h - 4), (bx + w * .7 + lean * .6, -18 - h * .55), (bx + w, -18)]), p['gold'][1], INK)
        t.flat(C([(bx - w + 1, -18), (bx - w * .6 + lean * .6, -18 - h * .55), (bx + lean, -18 - h - 2), (bx + lean * .3, -18)]), p['gold'][2])
        t.line(C([(bx - w + 1, -19), (bx - w * .6 + lean * .6, -18 - h * .55), (bx + lean, -18 - h - 2)]), p['gold'][3])
        t.line(C([(bx - w + 2, -19), (bx - w * .6 + 1 + lean * .6, -18 - h * .55), (bx + lean, -18 - h)]), p['gold'][3])
    m = t.flat(C([(-21, -24), (-10, -27), (0, -28), (10, -27), (21, -24), (20, -14), (10, -17), (0, -18), (-10, -17), (-20, -14)]), p['gold'][2], INK)
    t.line(C([(-20, -23), (-10, -26), (0, -27), (10, -26), (20, -23)]), p['gold'][3], m)
    t.line(C([(-20, -22), (-10, -25), (0, -26), (10, -25)]), p['gold'][4], m)
    t.line(C([(-19, -15), (-10, -18), (0, -19), (10, -18), (19, -15)]), p['gold'][0], m)
    t.line(C([(-19, -16), (-10, -19), (0, -20), (10, -19), (19, -16)]), p['gold'][1], m)
    for bx, r in ((-13, 2.6), (13, 2.6), (0, 4)):
        c = C([(bx, -22.5 + abs(bx) * .12)])[0]
        t.flat([(c[0], c[1] - r - 1), (c[0] + r, c[1]), (c[0], c[1] + r + 1), (c[0] - r, c[1])], p['lit'][2 if o['lit'] > .3 else 0], p['gold'][0])
        if o['lit'] > .3:
            t.dots([(c[0] - 1, c[1] - 1), (c[0], c[1] - 1), (c[0] - 1, c[1])], p['lit'][4])


def draw(o):
    n = o['n']
    o = {**REST, **o}
    p = SEAL[n]
    t = Tela(W, H, AX, AY)
    cy = -10 - o['bob'] + o['sink'] - (0, 3, 6)[n]
    hx, hy = o['head'][0], o['head'][1] + cy
    if o['spread'] > .4:
        halo(t, hx, hy - 4, p, o, n)
    mantle(t, p, o, cy)
    gx = (0, 4, 7)[n]
    pl, pr = (o['pl'][0] - o['gap'] - gx * .4, o['pl'][1] + cy), (o['pr'][0] + o['gap'] + gx * .4, o['pr'][1] + cy)
    L, R = (o['L'][0] - gx, o['L'][1] - o['bob']), (o['R'][0] + gx, o['R'][1] - o['bob'])
    links(t, pr, R, p, o)
    links(t, pl, L, p, o)
    torso(t, p, o, cy, n)
    head(t, p, o, cy, n)
    pauldron(t, 1, *pr, p, o, n)
    pauldron(t, -1, *pl, p, o, n)
    gauntlet(t, 1, *R, o['ra'], o['ropen'], p, o, n)
    gauntlet(t, -1, *L, o['la'], o['lopen'], p, o, n)
    if o['orb'] > .05:                                       # a runa que ele vai disparar cresce na palma
        c = place([(0, -14)], *L, o['la'])[0]
        r = 13 * o['orb']
        for k, i in ((1., 1), (.8, 2), (.55, 3), (.3, 4)):
            t.flat([(c[0] + math.cos(v) * r * k, c[1] + math.sin(v) * r * k) for v in np.arange(0, 6.28, .4)], p['lit'][i], p['lit'][0] if i == 1 else None)
    return t.image()


CUT = ('lopen', 'ropen', 'eye', 'n')


def mix(a, b, k, ease=True):
    if ease:
        k = k * k * (3 - 2 * k)
    A, B, out = {**REST, **a}, {**REST, **b}, {}
    for key, v in A.items():
        w = B[key]
        out[key] = tuple(p + (q - p) * k for p, q in zip(v, w)) if isinstance(v, tuple) else (w if k > .5 else v) if key in CUT else v + (w - v) * k
    return out


def tween(*ks):
    return [mix(a, b, k) for a, b, n in ks for k in ((i + 1) / n for i in range(n))]


def add(o, **d):
    o = {**REST, **o}
    return {**o, **{k: tuple(p + q for p, q in zip(o[k], v)) if isinstance(v, tuple) else o[k] + v for k, v in d.items()}}


AIM = dict(L=(-70, -92), la=-14., lopen=1, R=(56, -72), ra=8., tilt=-5., head=(-4, -126), pl=(-46, -110), flare=1.3, orb=1., heart=1.1)
FIRE = dict(AIM, L=(-58, -96), la=16., orb=0., tilt=4., head=(3, -127), pl=(-41, -111), flare=1.7)
UP = dict(L=(-50, -152), R=(50, -152), la=172., ra=-172., pl=(-45, -117), pr=(45, -117), pt=-16., heart=1.3, bob=9., flare=1.8, tilt=0., head=(0, -128), eye=3)
DOWN = dict(L=(-52, -26), R=(52, -26), la=6., ra=-6., pl=(-42, -92), pr=(42, -92), pt=12., heart=1.35, bob=-4., flare=2.4, head=(0, -118), eye=3)
CURL = dict(L=(-24, -84), R=(24, -84), la=-62., ra=62., pl=(-34, -100), pr=(34, -100), pt=10., heart=.8, flare=.3, head=(0, -117), eye=0, bob=-2.)
BURST = dict(L=(-84, -118), R=(84, -118), la=120., ra=-120., pl=(-56, -116), pr=(56, -116), pt=-20., heart=1.5, flare=2.6, head=(0, -134), eye=3, bob=8.)


def clips(n):
    G = (0., 2., 4.5)[n]
    B = dict(n=n, gap=G)
    at = lambda **k: {**REST, **B, **k}
    c = {}
    N = 10
    c['idle'] = []
    for i in range(N):
        a = i / N * 2 * math.pi
        s = lambda ph, k: k * math.sin(a - ph)
        o = add(at(), bob=s(0, 2.2 + n * .6), head=(0, s(.5, -1.2)), pl=(s(1, 1.), s(.7, -1.8)), pr=(s(1, -1.), s(.7, -1.8)), L=(s(1.6, 1.8), s(1.3, -3.4)), R=(s(1.6, -1.8), s(1.7, -3.4)), la=s(1.8, 4), ra=s(2, -4),
                gap=s(.4, .7) if n else 0, heart=s(0, .05))
        o['wind'] = a
        o['halo'] = (45, 90, 60)[n] * i / N
        c['idle'].append(o)
    live = lambda seq: [{**o, 'wind': i * .7, 'halo': 4 * i, 'n': n} for i, o in enumerate(seq)]
    r = at()
    A, F, U, D = (at(**k) for k in (AIM, FIRE, UP, DOWN))
    A0 = {**A, 'orb': 0., 'lopen': 0, 'la': -30., 'L': (-66, -80)}
    c['aim'] = live(tween((r, A0, 2), (A, {**A, 'orb': 1.}, 1)) + [{**A, 'orb': q} for q in (.35, .7, 1.)])
    c['aim'][2]['orb'] = .15
    c['fire'] = live([F, add(F, L=(3, 2))] + tween((F, r, 3)))
    c['cast'] = live(tween((r, at(**CURL, ) | dict(eye=2), 2), (at(**CURL) | dict(eye=2), U, 4)))
    c['hold'] = live([add(U, L=(d, e), R=(-d, e), heart=.12 * (i % 2)) for i, (d, e) in enumerate(((0, 0), (1.5, -1.5), (0, 1), (-1.5, -1)))])
    c['slam'] = live([mix(U, D, .55), {**D, 'L': (-52, -22), 'R': (52, -22)}, D])
    c['slamL'] = live([mix({**D, 'L': (-54, -140), 'la': 160.}, D, q) for q in (.2, .8, 1)])
    c['back'] = live(tween((D, r, 4)))
    c['hurt'] = live([add(r, head=(4, 2), tilt=9., pl=(4, 3), pr=(5, -1), L=(8, -5), R=(9, 4), heart=-.15, gap=2.5 if n else 0)])
    if n:
        K, X = at(**CURL), at(**BURST)
        K['gap'], X['gap'] = 0., 13. + n * 2
        c['shift'] = live([K, add(K, L=(2, 1), R=(-2, 1), bob=-2.)] + tween((K, X, 2)) + [add(X, L=(-3, -2), R=(3, -2), gap=2.)] + tween((X, r, 4)))
    if n == 2:
        off = dict(lit=0., eye=0, heart=.9)
        S1 = at(head=(3, -120), tilt=12., L=(-62, -50), R=(66, -46), la=20., ra=-24., gap=8., pl=(-46, -96), pr=(47, -94), bob=-3., eye=0, heart=1.2)
        S2 = at(**off, head=(6, -84), tilt=34., L=(-66, -26), R=(70, -24), la=60., ra=-70., gap=16., pl=(-58, -54), pr=(58, -50), pt=34., bob=-4., sink=26., flare=1.2, spread=0., crown=(6, 4, 14.))
        S3 = at(**off, head=(12, -52), tilt=72., L=(-72, -20), R=(76, -18), la=88., ra=-92., gap=23., pl=(-66, -34), pr=(64, -32), pt=52., bob=-4., sink=34., flare=.7, spread=0., crown=(26, -14, 40.))
        c['dying'] = live(tween((r, S1, 3)) + [add(S1, L=(2, -1), R=(-2, 1), heart=.2)] + tween((S1, S2, 3), (S2, S3, 3)) + [add(S3, head=(1, 2), sink=2.)])
    return c


def quadro(o):
    return kit.menor(draw(o), SCALE)


def prova(argv, allc, quadro):
    """Prova rápida: arquivo, clip:quadro,…, colunas, ampliação."""
    from concurrent.futures import ProcessPoolExecutor
    L = [allc[k][i] for k, i in ((a, int(b)) for a, b in (q.split(':') for q in argv[2].split(',')))]
    with ProcessPoolExecutor(6) as ex:
        ims = list(ex.map(quadro, L))
    w, h = ims[0].size
    cols = int(argv[3])
    f = Image.new('RGBA', (w * cols, h * -(-len(ims) // cols)), (22, 34, 48, 255))
    for i, im in enumerate(ims):
        f.alpha_composite(im, (i % cols * w, i // cols * h))
    z = int(argv[4])
    f.resize((f.width * z, f.height * z), 0).save(argv[1])


if __name__ == '__main__':
    base.quadro, base.AX, base.AY, base.SCALE = quadro, AX, AY, SCALE
    here = os.path.dirname(os.path.abspath(__file__))
    allc = {f'{k}{n + 1}': v for n in range(3) for k, v in clips(n).items()}
    if len(sys.argv) > 1:
        prova(sys.argv, allc, quadro)
    else:
        base.build(os.path.join(here, '../../dist/isometrico/assets/vigia.png'), allc, 12)

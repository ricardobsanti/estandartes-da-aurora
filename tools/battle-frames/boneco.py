# Boneco Esquecido: criatura da Montanha do Silêncio. As crianças da vila o fizeram na véspera da nevasca, com balde, cachecol e uma
# luva só. Quando cai, desmonta-se e se refaz; perto do fogo, não. Olha para a direita.
#   python boneco.py            → dist/isometrico/assets/boneco.png
#   python boneco.py prova.png  → folha de prova das poses
import math, os, sys
import numpy as np
from pintura import *
import ermitao as kit

W, H, AX, AY = 190, 190, 92, 160
SCALE = .48
NEVE = ramp('141d34 24365a 3e5c80 688da8 9cc0cc cfe6e8 f6fffa')
LONGE = ramp('101830 1c2b4a 32496a 4e7090 7698ac')
BALDE = ramp('0e121c 232a38 424c5c 6c7888 9caab2 ccd6d4')
LA = ramp('2a0e18 561a26 8c2c34 b8483e dc7a58')
PAU = ramp('140e12 2e2020 503a30 7a5c46')
CARVAO = (10, 10, 18)
OLHO = ramp('1f5a8c 6cc8f0 f0ffff')
CENOURA = ramp('4a2016 8c4420 c8703a eca45c')
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=20: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
REST = dict(y=0., lean=0., sq=1., hx=0., hy=0., ht=0., b0=(26, -30), b1=(-24, -32), ph=0., luz=1., dizzy=0, cabeca=1., monte=0., bola=0., pe=0.)


def esfera(t, x, y, rx, ry, seed, T=NEVE, w=0.):
    P = [(x + cos(e) * rx * (1 + .035 * sin(e * 5 + seed)), y + sin(e) * ry * (1 + .035 * cos(e * 4 + seed))) for e in np.linspace(0, 2 * pi, 24, endpoint=False)]
    m = t.blob(P, T, rx * .72)
    for i in range(5):                                            # marcas das mãos que alisaram a neve
        a = seed + i * 1.9
        c = (x + cos(a) * rx * .5, y + sin(a) * ry * .45)
        t.line([(c[0] - 3, c[1]), (c[0] + 2, c[1] + 1)], T[2 + i % 2], m)
    for i in range(3):                                            # gravetos e terra que vieram junto
        c = (x + (rnd(i, seed) - .5) * rx * 1.3, y + rnd(i, seed, 2) * ry * .7)
        t.dots([c, (c[0] + 1, c[1])], PAU[1])
    return m


def braco(t, a, b, luva, tras=False):
    T = PAU[:3] if tras else PAU
    j = ((a[0] + b[0]) / 2 + 2, (a[1] + b[1]) / 2 - 4)
    t.tube([a, j, b], 2.8, 1.8, T)
    d = math.atan2(b[1] - j[1], b[0] - j[0])
    if luva:
        t.blob(place([(-3, -4), (6, -5), (11, -1), (7, 5), (-3, 4)], *b, math.degrees(d)), LA[1:], 5)
        t.blob(place([(1, -4), (5, -10), (8, -8), (6, -3)], *b, math.degrees(d)), LA[1:4], 3)
        t.blob(place([(-6, -5), (-2, -5), (-2, 5), (-6, 5)], *b, math.degrees(d)), NEVE[3:], 3)
    else:
        for u in (-.7, 0, .6):
            t.tube([b, (b[0] + cos(d + u) * 9, b[1] + sin(d + u) * 9)], 1.7, 1.1, T, smooth=False)


def cabeca(t, x, y, a, o):
    P = lambda q: place(q, x, y, a)
    m = esfera(t, x, y, 18, 16.5, 5)
    # cova dos olhos funda: a luz fria mora lá dentro
    for u, r in ((3, 4.2), (12, 3.8)):
        t.flat(P(place(ell(r, r + .8, 14), u, -3)), CARVAO, NEVE[2])
        c = P([(u + .6, -3)])[0]
        if o['dizzy']:
            t.line(P([(u - 2, -5), (u + 2, -1)]), NEVE[4])
            t.line(P([(u - 2, -1), (u + 2, -5)]), NEVE[4])
        elif o['luz'] > .2:
            t.dots([c, c + (1, 0), c + (0, 1), c + (1, 1)], OLHO[1])
            t.dots([c + (0, 0)], OLHO[2])
    t.blob(P([(8, 1), (28, 5), (8, 6)]), CENOURA, 3)
    for i in range(5):                                            # boca de carvão, torta
        t.flat(P(place(ell(1.6, 1.5, 8), 0 + i * 3.6, 9 + (0, 1.6, 2, 1.2, -.6)[i])), CARVAO)
    # balde amassado, com alça e neve no fundo
    t.blob(P([(-18, -9), (15, -14), (10, -36), (-13, -32)]), BALDE, 11)
    t.line(P([(-17, -14), (14, -19)]), BALDE[1])
    t.line(P([(-15, -26), (11, -31)]), BALDE[1])
    t.line(P([(-9, -30), (-12, -14)]), BALDE[5])
    t.blob(P([(-20, -7), (17, -13), (17, -9), (-19, -3)]), BALDE[1:], 3)
    t.blob(P([(-14, -31), (-6, -38), (5, -39), (11, -35), (2, -32)]), NEVE[2:], 5)
    t.line(spline(P([(-18, -10), (-27, -20), (-20, -31)]), 5, False), BALDE[3])
    return m


def cachecol(t, x, y, a, o):
    P = lambda q: place(q, x, y, a)
    w = o['ph'] * 2 * pi
    m = t.blob(P([(-17, -4), (0, -1), (17, -5), (18, 2), (0, 7), (-18, 4)]), LA, 5)
    for u in (-12, -4, 4, 12):
        t.line(P([(u, -2), (u - 1, 5)]), LA[1], m)
    q = [P([(-13, 2)])[0], P([(-22, 9 + 2 * sin(w))])[0], P([(-30, 17 + 4 * sin(w - .7))])[0], P([(-39, 19 + 6 * sin(w - 1.4))])[0]]
    m = t.tube(q, 5.4, 4.2, LA)
    e = q[-1]
    for i in (-3, 0, 3):
        t.line([(e[0], e[1] + i), (e[0] - 6, e[1] + i * 1.3 + sin(w - 2) * 2)], LA[3])


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    y0, sq, a = -o['y'], o['sq'], o['lean']
    if o['monte'] > .5:                                           # desmontado: torrões, o balde virado, o cachecol e dois olhos
        for i, (x, y, r) in enumerate(((-26, -6, 15), (22, -7, 17), (-2, -11, 19), (-40, -2, 8), (42, -2, 8), (8, -2, 11))):
            esfera(t, x, y, r * 1.12, r * .8, i, NEVE)
        t.blob(place([(-15, -12), (15, -12), (11, 12), (-11, 12)], 34, -20, 104), BALDE, 11)
        t.flat(place(ell(3.6, 14), 23, -17, 14), BALDE[0], BALDE[4])
        t.tube([(-36, -10), (-22, -19), (-4, -20), (10, -12)], 4.6, 4, LA)
        t.tube([(-14, -18), (-20, -38), (-15, -50)], 2.4, 1.4, PAU)
        if o['luz'] > .2:
            for x in (-6, 4):
                t.flat(place(ell(3.4, 3.4, 12), x, -9), CARVAO)
                t.dots([(x, -9), (x + 1, -9), (x, -8), (x + 1, -8)], OLHO[1])
        return t.image()
    P = lambda q: place(q, 0, y0, a)
    base = P([(0, -20 * sq)])[0]
    meio = P([(1 + .1 * a, -48 * sq)])[0]
    topo = P([(3 + .2 * a, -72 * sq)])[0]
    braco(t, tuple(meio + (-8, -4)), tuple(np.array(o['b1']) + (0, -28) + (0, y0)), False, True)
    esfera(t, base[0], base[1], 28 + 3 * (1 - sq) * 8, 23 * sq, 1)
    for i in range(3):                                            # neve que fica pelo chão quando ele arrasta
        t.blob(place(ell(6 - i, 3, 12), -22 - i * 9 * (1 if o['pe'] else .3), y0 * .2 - 1), NEVE[3:], 3)
    m = esfera(t, meio[0], meio[1], 21, 18 * sq, 3)
    for v in (-6, 3, 12):
        t.flat(place(ell(1.9, 2, 8), meio[0] + 9, meio[1] + v - 2), CARVAO)
    if o['cabeca'] > .5:
        h = topo + (o['hx'], o['hy'] - 12)
        cachecol(t, topo[0], topo[1] + 6, a, o)
        cabeca(t, h[0], h[1], a + o['ht'], o)
    else:
        cachecol(t, topo[0], topo[1] + 6, a, o)
        t.flat(place(ell(9, 3.4), topo[0], topo[1] + 3), NEVE[2])
    braco(t, tuple(meio + (10, -3)), tuple(np.array(o['b0']) + (0, -28) + (0, y0)), True)
    if o['bola']:
        x, y = np.array(o['b0']) + (9, -36) + (0, y0)
        esfera(t, x, y, 8, 7.6, 2)
    return t.image()


def mix(a, b, k):
    A, B = {**REST, **a}, {**REST, **b}
    f = lambda u, v: tuple(x + (y - x) * k for x, y in zip(u, v)) if isinstance(u, tuple) else u + (v - u) * k
    return {q: (B[q] if k > .5 else v) if q in ('dizzy', 'cabeca', 'monte', 'bola') else f(v, B[q]) for q, v in A.items()}


tween = lambda *ks: [mix(a, b, (i + 1) / n) for a, b, n in ks for i in range(n)]
ARMA = dict(lean=-12, b0=(-22, -52), b1=(-30, -20), bola=1, ht=-6)
JOGA = dict(lean=14, b0=(44, -26), b1=(-28, -44), ht=8)
TIRA = dict(lean=-6, b0=(16, -62), b1=(-10, -62), hy=-9, ht=-10)
SEM = dict(lean=12, cabeca=0., b0=(42, -40), b1=(-24, -30))
BRACOS = dict(b0=(22, -66), b1=(-26, -64), hy=-8, ht=0, sq=1.05)
TONTO = dict(lean=8, dizzy=1, hx=5, ht=22, b0=(30, -10), b1=(-26, -8))
MONTE = dict(monte=1.)


def clips():
    P = lambda q, n: [dict(v, ph=(i / n) % 1) for i, v in enumerate(q)]
    S = lambda i, n: sin(i / n * 2 * pi)
    c = {}
    c['idle'] = P([dict(sq=1 + .025 * S(i, 8), ht=4 * S(i + 1, 8), hx=1.5 * S(i, 8), b0=(26, -30 + 3 * S(i, 8)), b1=(-24, -32 - 3 * S(i, 8))) for i in range(8)], 8)
    c['walk'] = P([dict(y=6 * abs(S(i, 8)), lean=5 + 9 * S(i, 8), sq=.94 + .08 * abs(S(i, 8)), ht=-8 * S(i, 8), pe=1., b0=(28, -36 + 9 * S(i, 8)), b1=(-24, -36 - 9 * S(i, 8))) for i in range(8)], 8)
    c['windup'] = P(tween(({}, ARMA, 4)) + [ARMA, dict(ARMA, lean=-15)], 6)
    c['lunge'] = P([mix(ARMA, JOGA, .6), JOGA, dict(JOGA, lean=17), JOGA], 4)
    c['recover'] = P(tween((JOGA, {}, 6)), 6)
    c['tira'] = P(tween(({}, TIRA, 4)) + [dict(TIRA, hy=-16), SEM], 6)
    c['sem'] = P([dict(SEM, lean=6 + 5 * S(i, 6), b0=(34, -36 + 8 * S(i, 6)), b1=(-26, -34 - 8 * S(i, 6))) for i in range(6)], 6)
    c['volta'] = P(tween((dict(BRACOS, hy=-14), {}, 5)), 5)
    c['desfaz'] = P(tween((TONTO, dict(TONTO, sq=.5, hy=16, lean=20), 3)) + [dict(MONTE)], 4)
    c['monte'] = P([dict(MONTE) for i in range(4)], 4)
    c['refaz'] = P([dict(MONTE)] + tween((dict(sq=.45, hy=14, ht=30, b0=(30, 6), b1=(-28, 6)), BRACOS, 4), (BRACOS, {}, 2)), 7)
    c['stagger'] = P([dict(TONTO, lean=8 * S(i, 6), hx=6 * S(i + 1, 6)) for i in range(6)], 6)
    c['dying'] = P(tween((TONTO, dict(TONTO, sq=.5, hy=16, lean=20), 3)) + [MONTE, MONTE, dict(MONTE, luz=0.)], 6)
    return c


def quadro(o):
    return kit.menor(draw(o), SCALE)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    if len(sys.argv) > 1:
        c = clips()
        prova(sys.argv[1], [REST, c['walk'][2], c['walk'][6], ARMA, JOGA, TIRA, SEM, BRACOS, c['desfaz'][2], MONTE, TONTO, dict(MONTE, luz=0.)], quadro, 6, 3, (24, 34, 50, 255))
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/boneco.png'), clips(), quadro, 12, (W, AX, AY, SCALE))

# Lebre-Nevasca: criatura da Montanha do Silêncio. Corre por baixo da neve e só aparece no salto. O pelo é de geada, as costas têm
# sincelos em leque e os olhos guardam a cor do último pôr do sol que ela viu. Olha para a direita.
#   python lebre.py            → dist/isometrico/assets/lebre.png
#   python lebre.py prova.png  → folha de prova das poses
import math, os, sys
import numpy as np
from pintura import *
import ermitao as kit

W, H, AX, AY = 230, 230, 112, 176
SCALE = .41
PELO = ramp('1c2844 34486e 5c789c 8eaec6 c2d8e4 f0faff')
LONGE = ramp('16203a 26385a 42597e 64809e')
GELO = ramp('123058 24669a 4aa4cc 9ce0f0 f0ffff')
NEVE = ramp('263a5c 3e5e82 6488a4 94b6c4 c4dde0 eef8f6')
OLHO = ramp('8a2c14 f08a2c ffe08a')
ROSA = ramp('3a2440 6e4664 a87890')
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=22: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
# corpo: ang gira tudo; est estica; ore orelhas; pf/pt patas da frente e de trás; mon = altura do monte de neve; fora = quanto do corpo aparece
REST = dict(y=0., ang=0., est=1., cab=0., ore=0., pf=(0, 0), pt=(0, 0), mon=0., fora=1., tre=0., morto=0., tonto=0., esp=1., ph=0.)


def corpo(t, o):
    w = o['ph'] * 2 * pi
    e = o['est']
    P = lambda q: place(np.array(q, float) * (e, 1 / e ** .5), 0, -26 - o['y'], o['ang'])
    pf, pt = o['pf'], o['pt']
    # patas de lá
    t.tube(P([(18, 6), (24 + pf[0], 16 + pf[1] * .5), (28 + pf[0], 25 + pf[1])]), 5, 3.4, LONGE)
    t.tube(P([(-20, 4), (-12 + pt[0], 18 + pt[1] * .6), (-24 + pt[0], 23 + pt[1]), (-6 + pt[0], 26 + pt[1])]), 7, 3.4, LONGE)
    # rabo e sincelos das costas, de trás para a frente
    t.blob(P(place(ell(8, 7), -39, -8)), PELO[2:], 6)
    for i in range(7):
        u = i / 6
        x, y = -32 + 46 * u, -20 - 11 * sin(pi * (.15 + .75 * u))
        L = (17 + 11 * sin(pi * u) + 3 * rnd(i, 3)) * o['esp']
        a = -122 - 16 * (1 - u) + 6 * sin(w + i)
        t.blob(P(place([(0, -4), (L, 0), (0, 4)], x, y, a)), GELO[1:], 4, bias=.03)
        t.line(P(place([(2, -1), (L * .8, 0)], x, y, a)), GELO[4])
    # orelhas compridas, de ponta escura
    c = P([(31 + o['cab'] * .3, -24 + o['cab'])])[0]
    for k, d in ((LONGE, 9), (PELO, 0)):
        a = -152 + o['ore'] + d + 5 * sin(w + d)
        q = place([(0, -4), (16, -7), (36, -5), (49, 1), (34, 5), (14, 5)], c[0] - 5, c[1] - 7, a + o['ang'])
        m = t.blob(spline(q, 5), k if d else k[1:], 6)
        if not d:
            t.line(place([(6, 0), (34, 0)], c[0] - 5, c[1] - 7, a + o['ang']), ROSA[1], m)
        t.put(t.mask(place([(38, -7), (53, 1), (36, 8)], c[0] - 5, c[1] - 7, a + o['ang'])) & m, LONGE[0])
    # tronco
    m = t.blob(spline(P([(-36, -4), (-32, -22), (-12, -30), (12, -26), (27, -16), (28, 2), (14, 11), (-10, 12), (-30, 10)]), 5), PELO, 19, bias=-.03)
    for i in range(8):
        x, y = -28 + 7 * i, -14 + 8 * rnd(i, 5)
        t.line(P([(x, y), (x - 6, y + 4)]), PELO[2 if i % 2 else 5], m)
    # coxa e patas de cá
    t.blob(spline(P([(-32, -8), (-16, -17), (-3, -5), (-8, 11), (-26, 12)]), 5), PELO[1:], 12)
    t.tube(P([(-14, 8), (-8 + pt[0], 19 + pt[1] * .6), (-20 + pt[0], 24 + pt[1]), (4 + pt[0], 26 + pt[1])]), 7, 4, PELO[1:])
    t.tube(P([(20, 4), (22 + pf[0], 16 + pf[1] * .5), (30 + pf[0], 25 + pf[1])]), 6, 4, PELO[1:])
    # peito felpudo
    t.blob(P([(17, -18), (31, -12), (30, -2), (34, 5), (24, 5), (22, 12), (15, 4), (9, 3)]), PELO[3:], 8)
    # cabeça
    K = lambda q: place(q, *c, o['ang'] + o['cab'] * 1.6)
    m = t.blob(spline(K([(-14, -4), (-7, -14), (6, -14), (18, -5), (23, 3), (15, 10), (0, 12), (-12, 7)]), 5), PELO[1:], 11, bias=.02)
    t.flat(K([(20, 0), (25, 1), (22, 5)]), ROSA[0])
    for s in (2, 5):
        t.line(K([(16, s), (29, s + 4 + s)]), PELO[4])
    if o['morto']:
        t.line(K([(3, -3), (10, -1)]), INK)
        t.line(K([(3, 0), (10, -4)]), INK)
    else:
        t.flat(K(place(ell(5.4, 4.4), 6, -3)), INK)
        t.flat(K(place(ell(3.8, 3, 14), 6.4, -3)), OLHO[1] if not o['tonto'] else OLHO[0])
        t.dots(K([(7, -4), (8, -4), (7, -3)]), OLHO[2])
        t.line(K([(-1, -10), (12, -7)]), PELO[0], m)
    t.line(K([(18, 7), (10, 9)]), PELO[1], m)
    t.flat(K([(18, 6), (21, 6), (20, 13)]), GELO[4], GELO[0])                   # dentes de gelo
    t.flat(K([(14, 7), (17, 7), (16, 13)]), GELO[3], GELO[0])


def monte(t, o, frente):
    """Neve revolvida em volta dela: atrás e na frente do corpo."""
    h = o['mon']
    if h <= 0:
        return
    w = o['ph'] * 2 * pi
    j = o['tre'] * sin(w * 3)
    if not frente:
        for i in range(5):                                            # rastro de terra levantada
            x = -26 - i * 15
            r = (12 - i * 1.6) * h
            t.blob(spline([(x - 11, 3), (x - 4, -r * (.7 + .3 * rnd(i, 2))), (x + 6, -r * .8), (x + 12, 3), (x, 6)], 4), NEVE[1:5], 7, ink=NEVE[0])
        return
    q = [(-36, 6), (-30 + j, -10 * h), (-15 + j, -25 * h), (4 + j, -30 * h), (20 + j, -21 * h), (33, -7 * h), (40, 6), (16, 13), (-14, 13)]
    m = t.blob(spline(q, 6), NEVE[1:], 17, bias=.02, ink=NEVE[0])
    for a, b in (((-20, -12), (2, -20)), ((2, -8), (22, -10)), ((-24, 2), (-2, -3))):
        t.line(spline([a, ((a[0] + b[0]) / 2, a[1] - 5 * h), b], 5, False), NEVE[2], m)
    for i in range(6):                                                # torrões que saltam
        k = (o['ph'] + rnd(i, 7)) % 1
        x = 30 * (rnd(i, 1) - .3) + 14 * k
        t.blob(place(ell(4 - 2 * k, 3.4 - 2 * k, 8), x, -24 * h - 26 * h * sin(pi * k) * rnd(i, 4)), NEVE[2:], 3, ink=NEVE[0])


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    monte(t, o, False)
    if o['fora'] >= 1:
        corpo(t, o)
    elif o['fora'] > 0:                                              # só o que passa da linha da neve
        u = Tela(W, H, AX, AY)
        corpo(u, {**o, 'y': o['y'] - (1 - o['fora']) * 62})
        m = u.a.copy()
        m[AY - 4:] = False
        t.rgb[m] = u.rgb[m]
        t.a |= m
    if o['fora'] <= .02 and o['mon'] > .4:                            # por baixo da neve, só as pontas de gelo
        for i in range(4):
            x = -14 + i * 9
            t.blob(place([(0, -4), (15 + 5 * sin(i * 2), 0), (0, 4)], x + o['tre'] * sin(o['ph'] * 6 * pi + i), -24 * o['mon'], -118), GELO[1:], 4)
    monte(t, o, True)
    return t.image()


def mix(a, b, k):
    A, B = {**REST, **a}, {**REST, **b}
    f = lambda u, v: tuple(x + (y - x) * k for x, y in zip(u, v)) if isinstance(u, tuple) else u + (v - u) * k
    return {q: (B[q] if k > .5 else v) if q in ('morto', 'tonto') else f(v, B[q]) for q, v in A.items()}


tween = lambda *ks: [mix(a, b, (i + 1) / n) for a, b, n in ks for i in range(n)]
COLHE = dict(ang=5, est=.86, y=-3, pf=(-6, 0), pt=(10, 0), ore=8)
VOA = dict(ang=-14, est=1.2, y=6, pf=(18, -14), pt=(-18, 0), ore=22, esp=1.15)
CAI = dict(ang=22, est=1.06, y=5, pf=(12, 0), pt=(-10, -12), ore=-18)
TONTA = dict(ang=-4, cab=4, ore=46, tonto=1., esp=.7)
MORTA = dict(ang=-168, y=-14, est=1.04, pf=(6, -10), pt=(-4, -8), ore=30, morto=1., esp=.35)
TOCA = dict(fora=0., mon=1.)


def clips():
    P = lambda q, n: [dict(v, ph=(i / n) % 1) for i, v in enumerate(q)]
    S = lambda i, n: sin(i / n * 2 * pi)
    c = {}
    c['idle'] = P([dict(y=-1 + .8 * S(i, 8), ore=5 * S(i, 8) + (14 if i == 5 else 0), cab=1.2 * S(i + 2, 8)) for i in range(8)], 8)
    c['walk'] = P([COLHE, mix(COLHE, VOA, .6), VOA, dict(VOA, ang=-4, y=10), mix(VOA, CAI, .6), CAI, mix(CAI, COLHE, .6), dict(COLHE, y=-4)], 8)
    c['mergulha'] = P([dict(ang=16, mon=.35, y=4, pf=(8, 0)), dict(ang=34, mon=.6, fora=.72), dict(ang=40, mon=.85, fora=.36), dict(TOCA, mon=.95)], 4)
    c['toca'] = P([dict(TOCA, mon=.92 + .1 * S(i, 8), tre=1.) for i in range(8)], 8)
    c['treme'] = P([dict(TOCA, mon=1.05 + .05 * i, tre=2.5 + i * .5) for i in range(5)] + [dict(mon=1.2, fora=.3, ang=-30, tre=3)], 6)
    c['salta'] = P([dict(ang=-34, est=1.18, mon=.9, y=12, fora=1., pf=(12, -10), pt=(-14, 6), ore=26), dict(VOA, ang=-24, mon=.3), VOA, dict(VOA, ang=2), dict(CAI, ang=14), dict(CAI, mon=.25)], 6)
    c['recover'] = P([dict(COLHE, mon=.4, ang=9), dict(COLHE, mon=.2)] + tween((COLHE, {}, 4)), 6)
    c['tonta'] = P([dict(TONTA, ang=-4 + 7 * S(i, 6), cab=4 + 3 * S(i + 1, 6), ore=46 + 12 * S(i, 6)) for i in range(6)], 6)
    c['stagger'] = P([dict(ang=-12 + 5 * S(i, 4), cab=-4, ore=36, est=.94) for i in range(4)], 4)
    c['dying'] = P(tween((dict(ang=-20, ore=36), MORTA, 5)) + [MORTA], 6)
    return c


def quadro(o):
    return kit.menor(draw(o), SCALE)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    if len(sys.argv) > 1:
        c = clips()
        prova(sys.argv[1], [c['idle'][0], c['walk'][0], c['walk'][2], c['walk'][5], c['mergulha'][1], c['mergulha'][2], c['toca'][2], c['treme'][5], c['salta'][0], c['salta'][2], c['salta'][4], c['recover'][0], c['tonta'][1], c['stagger'][1], c['dying'][2], MORTA], quadro, 4, 3, (24, 34, 50, 255))
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/lebre.png'), clips(), quadro, 12, (W, AX, AY, SCALE))

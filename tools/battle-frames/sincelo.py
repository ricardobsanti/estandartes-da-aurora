# Sincelo: criatura das minas. Um pingente de gelo que aprendeu a esperar: pende do teto por um fio, segue quem passa e cai de ponta.
# No chão, crava e se debate com as patinhas até se soltar. O ponto do quadro no chão é a ponta do gelo.
#   python sincelo.py            → dist/isometrico/assets/sincelo.png
#   python sincelo.py prova.png  → folha de prova das poses
import math, os, sys
import numpy as np
from pintura import *
import ermitao as kit

W, H, AX, AY = 230, 230, 115, 186
SCALE = .41
GELO = ramp('0e2244 1a4474 2e70a4 58a4cc 9cd8ea e8fbff')
CASCA = ramp('10142a 1f2748 34406c 506294 7c92ba')
OLHO = ramp('6a2414 e0782a ffc860 fff6c8')
NEVE = ramp('263a5c 3e5e82 6488a4 94b6c4 c4dde0 eef8f6')
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=22: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
# ang inclina em torno da ponta; pat abre as patas; olho: abertura; crava: quanto a ponta entra no chão; quebra parte o corpo
REST = dict(ang=0., pat=0., olho=1., crava=0., ph=0., quebra=0., est=1., mira=0.)


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    w = o['ph'] * 2 * pi
    e = o['est']
    y0 = 26 * o['crava']
    P = lambda q: place(np.array(q, float) * (1 / e ** .5, e) + (0, y0), 0, 0, o['ang'])
    if o['quebra'] >= 1:                                       # só cacos
        for i in range(9):
            x, y = (rnd(i, 1) - .5) * 92, 6 - rnd(i, 2) * 10
            t.blob(place([(-7, 4), (-2, -13 - 10 * rnd(i, 3)), (6, 4)], x, y, (rnd(i, 4) - .5) * 110), GELO[1:], 5)
        return t.image()
    # patas finas, três de cada lado, dobradas para cima
    for lado in (-1, 1):
        for i in range(3):
            a = o['pat']
            r = P([(lado * 15, -76 - i * 8)])[0]
            j = P([(lado * (30 + i * 5 + 8 * a), -92 - i * 11 + 6 * sin(w + i * 2 + lado) * a - 10 * a)])[0]
            f = P([(lado * (38 + i * 7 + 17 * a), -66 - i * 11 + 12 * sin(w + i * 2 + lado) * a + 12 * a)])[0]
            t.tube([tuple(r), tuple(j), tuple(f)], 4.4, 2.7, CASCA[1:], smooth=False)
    # corpo: a lâmina comprida, com duas menores ao lado
    for x, L, k in ((-14, 62, 9), (15, 54, 8)):
        t.blob(P([(x - k, -88), (x + k, -88), (x + k * .5, -88 + L * .55), (x * .55, -88 + L)]), GELO[:5], 6)
    m = t.blob(spline(P([(-19, -92), (19, -92), (16, -62), (9, -30), (1, 0), (-1, 0), (-9, -30), (-17, -62)]), 5), GELO[:5], 14, bias=-.02, ink=GELO[0])
    t.put(t.mask(P([(3, -90), (18, -90), (14, -58), (7, -28), (0, 0)])) & m, GELO[1])
    t.line(P([(3, -88), (3, -44), (0, -4)]), GELO[4], m)
    t.line(P([(-13, -84), (-11, -58), (-5, -28)]), GELO[5], m)
    for i in range(5):
        t.line(P([(-14 + i, -76 + i * 13), (-2, -70 + i * 13)]), GELO[2], m)
    # carapaça no alto, de onde sai o fio
    c = t.blob(spline(P([(-25, -84), (-27, -102), (-15, -118), (0, -123), (15, -118), (27, -102), (25, -84), (0, -78)]), 5), CASCA, 15, bias=.03)
    for x in (-13, 0, 13):
        t.line(spline(P([(x * .5, -120), (x * 1.2, -102), (x * 1.1, -82)]), 4, False), CASCA[1], c)
    for i, (x, a) in enumerate(((-20, -122), (-8, -102), (8, -80), (20, -58))):
        t.blob(place([(0, -3.6), (14 + 4 * rnd(i, 2), 0), (0, 3.6)], *P([(x, -110 + abs(x) * .5)])[0], a + o['ang']), GELO[1:], 3)
    # um olho só, no meio do gelo
    u = o['olho']
    x, y = P([(o['mira'], -68)])[0]
    t.flat(place(ell(10, 1.6 + 8 * u), x, y, o['ang']), GELO[0], GELO[4])
    if u > .15:
        t.flat(place(ell(7.4, 6.4 * u), x, y, o['ang']), OLHO[1])
        t.flat(place(ell(4.4, 4.4 * u, 14), x + o['mira'] * .3, y, o['ang']), OLHO[2])
        t.flat(place(ell(1.6, 3.6 * u, 10), x + o['mira'] * .4, y, o['ang']), INK)
        t.dots([(x - 3, y - 2), (x - 2, y - 2), (x - 3, y - 1)], OLHO[3])
    if o['quebra'] > 0:
        for q in ([(-15, -80), (-4, -62), (-9, -48), (3, -36)], [(14, -86), (6, -72), (10, -54)]):
            t.line(P(q), GELO[5], m)
    if o['crava'] > 0:                                         # a ponta fica dentro do chão; chão levantado em volta da ponta
        t.a[AY + 5:] = False
        for i in range(7):
            x = -30 + i * 10
            t.blob(place([(-7, 3), (-2, -9 - 9 * rnd(i, 6)), (6, 3)], x, 6 - abs(i - 3) * 1.2, (x * .9)), NEVE[1:5] if i % 2 else GELO[1:5], 5)
    return t.image()


def mix(a, b, k):
    A, B = {**REST, **a}, {**REST, **b}
    return {q: v + (B[q] - v) * k for q, v in A.items()}


tween = lambda *ks: [mix(a, b, (i + 1) / n) for a, b, n in ks for i in range(n)]
PRESO = dict(crava=1., pat=.7)


def clips():
    S = lambda i, n: sin(i / n * 2 * pi)
    P = lambda q: [dict(v, ph=(i / len(q)) % 1) for i, v in enumerate(q)]
    c = {}
    c['pende'] = P([dict(ang=2.6 * S(i, 8), pat=.12, mira=3 * S(i + 1, 8), olho=.1 if i == 6 else .9) for i in range(8)])
    c['treme'] = P([dict(ang=(-3, 3)[i % 2], pat=.3 + .1 * i, olho=1.1) for i in range(6)])
    c['cai'] = P([dict(pat=0., est=1.1, olho=.7), dict(pat=0., est=1.18, olho=.6)])
    c['preso'] = P([dict(PRESO, ang=13 * S(i, 8), pat=.8 + .2 * S(i * 2, 8), mira=4 * S(i, 8), est=1 + .03 * S(2 * i, 8)) for i in range(8)])
    c['sobe'] = P(tween((PRESO, dict(crava=.3, pat=1., est=1.08), 2), (dict(pat=1., est=1.08), dict(pat=.2), 3)))
    c['idle'] = c['pende'][:1]
    c['stagger'] = P([dict(PRESO, ang=(-9, 9)[i % 2], olho=.3) for i in range(2)])
    c['dying'] = P([dict(PRESO, quebra=.5, olho=.6), dict(PRESO, quebra=.8, olho=.25, ang=8), dict(quebra=1.), dict(quebra=1.)])
    return c


def quadro(o):
    return kit.menor(draw(o), SCALE)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    c = clips()
    if len(sys.argv) > 1:
        prova(sys.argv[1], [c['pende'][0], c['pende'][2], c['treme'][4], c['cai'][1], c['preso'][0], c['preso'][2], c['sobe'][1], c['sobe'][3], c['dying'][0], c['dying'][2]], quadro, 5, 3, (24, 28, 48, 255))
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/sincelo.png'), c, quadro, 12, (W, AX, AY, SCALE))

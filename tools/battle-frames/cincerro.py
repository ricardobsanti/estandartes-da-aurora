# Cincerro: bicho comum da Aldeia Afogada. Uma rã miúda que achou um sino de gado no fundo da água e fez dele a sua casa:
# só se veem as pernas compridas, o badalo e dois olhos miúdos no escuro. Olha para a direita, como os monstros comuns.
#   python cincerro.py            → dist/isometrico/assets/cincerro.png
#   python cincerro.py prova.png  → folha de prova das poses
import math, os, sys
import numpy as np
from pintura import *
import ermitao as kit

W, H, AX, AY = 170, 180, 85, 148
SCALE = .5
RA = ramp('0c1518 1a2e2e 2c4a44 456a56 6c8c66 a2b07c')
SINO = ramp('14181a 2a2c2a 4a4636 746644 a48c58 d4bc7e f4e4ac')
AZIN = ramp('183434 28524c 44786a 74a48c')
OURO = ramp('6a3a12 c07c1c f4c040 fff0a0')
CORDA = ramp('3a2a20 6a4e34 a07c50 d0ae78')
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=20: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
REST = dict(y=0., alto=1., lean=0., inclina=0., feet=0., ph=0., lid=0, dizzy=0, boca=0., toca=0., ar=0., morto=0.)


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    a = o['ph'] * 2 * pi
    base = -26 * o['alto'] - o['y']                              # altura da boca do sino
    chao = -o['y'] if o['ar'] > .4 else 0
    # pernas de rã: joelho alto para fora, pé comprido
    for x, f in ((-13, 0), (13, 0), (-17, 1), (17, 1)):
        if o['alto'] < .12:
            break
        T = RA[1:] if f else RA[:5]
        d = 1 if x > 0 else -1
        b = o['feet'] * d * (1 if f else -1)
        q = (x * .7, base + 2)
        if o['ar'] > .4:
            pe = (x * 1.2 - 8 * o['ar'], base + 24 + 12 * o['ar'] + (4 if f else 0))
            j = (x * 1.5 - 2, base + 13)
        else:
            pe = (x * 1.55 + b * 8, chao - max(0, b) * 7 + (1 if f else -4))
            j = (x * 2.1 + b * 3, base - 1 + 6 * (1 - o['alto']) + (0 if f else -2))
        t.tube([q, j, pe], 5.2 if f else 4.4, 2.6, T)
        for k in (-3, 0, 3):
            t.tube([pe, (pe[0] + 7, pe[1] + k * .5)], 1.8, 1.4, T, smooth=False)
    B = lambda p: place(p, 0, base, o['lean'] + o['inclina'])
    s = 1 - .05 * o['toca'] * sin(a * 4)
    # boca do sino: o escuro, e a cara lá dentro
    t.flat(B(ell(29, 9.5, 30)), SINO[0], INK)
    corpo = spline([(-30, 0), (-24, -20), (-20, -46), (-12, -57), (0, -60), (12, -57), (20, -46), (24, -20), (30, 0), (16, 6.5), (0, 8), (-16, 6.5)], 6)
    m = t.blob(B([(x * s, y) for x, y in corpo]), SINO[1:], 21, bias=-.06)
    # azinhavre que escorreu, a rachadura e os frisos fundidos
    for yy, xx in zip(*np.nonzero(m)):
        X, Y = xx - t.ox, yy - t.oy - base
        k = sin(X * .23 + 1) + .7 * sin(X * .51 + 3)
        if Y > -52 + 16 * k and rnd(X // 2, Y // 3) < .32 + .25 * k and k > .1:
            v = int(t.rgb[yy, xx].sum())
            t.rgb[yy, xx] = AZIN[min(3, v // 150)]
    for y, w in ((-3, 29), (-9, 27), (-44, 20)):
        L = [(x, y + 7.5 * (1 - (x / w) ** 2) * (1 if y > -20 else .5)) for x in np.linspace(-w, w, 24)]
        t.line(B(L), SINO[1], m)
        t.line(B([(x, v - 1) for x, v in L]), SINO[5], m)
    t.line(B([(-8, -40), (-5, -33), (-10, -27), (-6, -20)]), SINO[0], m)
    t.tube(B([(-7, -56), (-7, -67), (0, -71), (7, -67), (7, -56)]), 2.8, 2.8, SINO[1:])
    w = 5 * sin(a) + o['lean'] * .3
    x, y = B([(5, -66)])[0]
    t.tube([(x, y), (x - 8 - w * .4, y + 6), (x - 15 - w, y + 16)], 2.4, 1.6, CORDA)
    for k in (-3, 0, 3):
        t.line([(x - 15 - w, y + 16), (x - 17 - w + k, y + 22)], CORDA[2])
    # A borda está lascada na frente: lá dentro é escuro, e do escuro saem dois olhos miúdos e o badalo.
    vao = [(-6, 8), (-8, -2), (-3, -6), (-5, -13), (2, -15), (5, -21), (12, -17), (19, -18), (21, -9), (26, -5), (27, 2), (16, 6.5)]
    k = t.flat(B(vao), SINO[0], SINO[1])
    t.line(B([(-7, 6), (-9, -2), (-4, -6), (-6, -13), (2, -16), (5, -22), (12, -18)]), SINO[6], m | k)
    if not o['morto']:
        for i, ex in enumerate((3, 15)):
            u, v = B([(ex, -5 - i)])[0]
            if o['dizzy']:
                t.flat(place(ell(4, 4, 14), u, v), OURO[1], OURO[0])
                t.flat(place(ell(2, 2, 10), u, v), SINO[0])
            elif o['lid']:
                t.flat(place(ell(4, 1.4, 12), u, v + 1), OURO[1])
            else:
                t.flat(place(ell(4.2, 4.6, 14), u, v), OURO[1], OURO[0])
                t.flat(place(ell(3, 3.4, 14), u, v), OURO[2])
                t.flat(place(ell(1.1, 3.2, 10), u + .8, v), SINO[0])
                t.dots([(u - 2, v - 2), (u - 1, v - 2)], OURO[3])
    # o badalo, que balança de um lado para o outro
    z = 26 * o['boca'] * sin(a * 3) + (7 if o['boca'] < .1 else 0)
    P = lambda q: place(q, *B([(8, -2)])[0], z)
    if o['alto'] > .12:
        t.tube([tuple(p) for p in P([(0, 0), (0, 9)])], 1.8, 1.8, SINO[2:5], smooth=False)
        t.blob(P(place(ell(4.8, 5, 14), 0, 13)), SINO[2:], 5)
    return t.image()


def mix(a, b, k):
    A, B = {**REST, **a}, {**REST, **b}
    return {key: (B[key] if k > .5 else v) if key in ('lid', 'dizzy') else v + (B[key] - v) * k for key, v in A.items()}


tween = lambda *ks: [mix(a, b, (i + 1) / n) for a, b, n in ks for i in range(n)]
AGACHA = dict(alto=.45, lean=-9, inclina=-4)
SALTO = dict(alto=1.1, lean=24, ar=1., boca=.8, inclina=6)
BATE = dict(alto=.4, lean=12, boca=.2)
FECHA = dict(alto=0., lean=0, inclina=0)
TOCA = dict(alto=1.1, lean=-12, inclina=-10, boca=1., toca=1.)
TONTO = dict(alto=.7, lean=9, dizzy=1, boca=.5)
MORTO = dict(alto=.05, lean=78, morto=1., lid=1)


def clips():
    P = lambda q, n, k=1.: [dict(v, ph=(i / n * k) % 1) for i, v in enumerate(q)]
    c = {}
    c['idle'] = P([mix(REST, dict(alto=.84, lean=2), .5 - .5 * cos(i / 8 * 2 * pi)) for i in range(8)], 8)
    c['idle'][5]['lid'] = 1
    c['walk'] = P([dict(y=11 * abs(sin(i / 8 * 2 * pi)), ar=.8 * abs(sin(i / 8 * 2 * pi)), feet=cos(i / 8 * 2 * pi), alto=.72 + .3 * abs(sin(i / 8 * 2 * pi)), lean=5 + 7 * sin(i / 4 * 2 * pi)) for i in range(8)], 8)
    c['windup'] = P(tween((REST, AGACHA, 4)) + [AGACHA, dict(AGACHA, alto=.36)], 6)
    c['lunge'] = P([mix(AGACHA, SALTO, .7), SALTO, dict(SALTO, lean=32), dict(SALTO, lean=28)], 4)
    c['recover'] = P([BATE] + tween((BATE, REST, 5)), 6)
    c['toca'] = P(tween((REST, AGACHA, 2), (AGACHA, TOCA, 2)) + [dict(TOCA, lean=v) for v in (10, -12, 9, -8)], 8)
    c['fecha'] = P(tween((REST, FECHA, 4)) + [FECHA, dict(FECHA, lean=7), dict(FECHA, lean=-6), dict(FECHA, lean=3)], 8)
    c['stagger'] = P([dict(TONTO, lean=9 + 8 * sin(i / 6 * 2 * pi)) for i in range(6)], 6)
    c['dying'] = P(tween((TONTO, dict(TONTO, lean=40, alto=.4), 2), (dict(TONTO, lean=40, alto=.4), MORTO, 3)) + [dict(MORTO, lean=84)], 6)
    return c


def quadro(o):
    return kit.menor(draw(o), SCALE)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    if len(sys.argv) > 1:
        c = clips()
        prova(sys.argv[1], [REST, c['walk'][2], c['walk'][5], c['windup'][5], c['lunge'][1], c['recover'][0], c['toca'][4], c['toca'][5], c['fecha'][5], TONTO, c['dying'][2], MORTO], quadro, 6, 4)
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/cincerro.png'), clips(), quadro, 12, (W, AX, AY, SCALE))

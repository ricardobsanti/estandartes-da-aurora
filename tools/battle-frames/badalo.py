# Badalo: criatura do Mosteiro do Silêncio. Um sino que caiu da torre e anda aos saltos sobre o próprio badalo. O bronze rachado não sente a
# espada; tombado, mostra o que mora dentro. Olha para a direita.
#   python badalo.py            → dist/isometrico/assets/badalo.png
#   python badalo.py prova.png  → folha de prova das poses
import math, os, sys
import numpy as np
from pintura import *
import ermitao as kit

W, H, AX, AY = 210, 200, 104, 158
SCALE = .40
BRONZE = ramp('2a1e2c 4c3636 70503e 9a6e42 cc9c58 f0d08c')
VERDE = ramp('12302e 25564c 468472 7cb89c')
DENTRO = ramp('05040c 120e1e 221a32 382a48')
LUZ = ramp('1c3c6c 3e86c4 8ad4f4 eafcff')
NEVE = ramp('3e5e82 6488a4 94b6c4 c4dde0 eef8f6')
CORDA = ramp('3a2a2c 6a5046 a08464 d4bc8c')
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=24: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
# rot: graus de inclinação (negativo tomba para a esquerda e abre a boca para a direita); sobe: altura do corpo sobre o badalo
# boca: quanto da boca se vê; olho: 0 fechado, 1 aberto; bad: balanço do badalo; tine: tremor
REST = dict(rot=0., sobe=6., boca=0., olho=1., bad=0., x=0., laco=0., rasga=0.)


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    r, s = o['rot'], o['sobe']
    ox, oy = o['x'], -s
    Q = lambda q: place(q, ox, oy, r)
    R = 38
    b = o['boca']
    # badalo: a perna em que ele salta
    p0 = Q([(0, -30)])[0]
    p1 = Q([(o['bad'], 8 + 16 * b)])[0] if b > .25 else (ox + o['bad'] * .4, 0)
    fora = b > .25
    if not fora:
        t.tube([tuple(p0), tuple(p1)], 4.6, 4.2, BRONZE[1:5], smooth=False)
        t.blob(np.array(ell(9.5, 7.6, 18)) + (p1[0], p1[1] - 3), BRONZE[1:], 7)
    # laço de corda rompida no alto
    t.tube([tuple(v) for v in Q([(0, -76), (-6 + o['laco'], -92), (-17 + o['laco'] * 1.6, -98), (-25 + o['laco'] * 2, -91)])], 3.6, 2, CORDA)
    # coroa
    for x in (-8, 8):
        t.tube([tuple(v) for v in Q([(x * .4, -72), (x * 1.5, -84), (x * .3, -88)])], 4, 3.4, BRONZE[1:5])
    # corpo: ombro redondo, cintura e saia aberta
    q = [(-R, 0), (-R + 3, -10), (-27, -26), (-23, -48), (-20, -62), (-11, -73), (0, -76), (11, -73), (20, -62), (23, -48), (27, -26), (R - 3, -10), (R, 0)]
    base = [(cos(e) * R, sin(e) * (11 + 3 * b)) for e in np.linspace(0, pi, 12)][1:-1]
    m = t.blob(spline(Q(q + base), 5), BRONZE[:5], 30, bias=-.03)
    arco = lambda y, w, c, k=9: t.line(spline(Q([(-w, y), (-w * .5, y + k * .8), (0, y + k), (w * .5, y + k * .8), (w, y)]), 6, False), BRONZE[c], m)
    for y, w, c in ((-60, 21, 1), (-57, 21, 4), (-22, 29, 1), (-19, 29, 4), (-15, 31, 1), (-4, 36, 1), (-1, 37, 4)):
        arco(y, w, c)
    for i in range(7):                                                       # letras gastas na faixa
        x = -20 + i * 6.6
        t.line(Q([(x, -47 + 5 * cos(x / 24)), (x + 2 * rnd(i, 4), -40 + 5 * cos(x / 24))]), BRONZE[1 if i % 3 else 5], m)
    t.line(spline(Q([(-19, -60), (-22, -40), (-28, -18)]), 6, False), BRONZE[5], m)   # brilho da quina
    for i in range(16):                                                      # zinabre escorrido
        x = -26 + 52 * rnd(i, 1)
        y = -54 + 44 * rnd(i, 2)
        l = 4 + 9 * rnd(i, 3)
        if rnd(i, 6) > .35:
            t.line(Q([(x, y), (x + .5, y + l)]), VERDE[1 + i % 3], m)
    # rachadura por onde a luz espia
    c = [(12, -58), (7, -46), (14, -36), (6, -24), (13, -10), (9, 6)]
    t.line(Q(c), DENTRO[0], m)
    t.line([(x + 1, y) for x, y in Q(c)], DENTRO[0], m)
    if o['olho'] > 0:
        g = o['olho']
        t.flat(Q(place(ell(6.4, 6.4 * g, 16), 11, -34)), DENTRO[0], BRONZE[1])
        t.flat(Q(place(ell(4, 4.4 * g, 14), 11.6, -34)), LUZ[1])
        t.flat(Q(place(ell(2, 2.6 * g, 10), 12.2, -34.4)), LUZ[3])
    else:
        t.line(Q([(5, -34), (11, -32), (17, -34)]), DENTRO[0], m)
    # neve que ficou no ombro
    t.blob(spline(Q([(-19, -63), (-11, -74), (0, -78), (9, -75), (6, -69), (-2, -71), (-8, -65), (-14, -61)]), 5), NEVE[1:], 5, ink=NEVE[0])
    if fora:                                                                 # boca virada para fora: o oco, o badalo e a luz
        ry = 8 + 22 * b
        f = [(cos(e) * R, sin(e) * ry + 1) for e in np.linspace(0, 2 * pi, 30, endpoint=False)]
        t.blob(Q(f), BRONZE[1:], 5)
        d = t.flat(Q([(x * .86, (y - 1) * .82 + 1) for x, y in f]), DENTRO[1], BRONZE[0])
        t.flat(Q([(x * .6, (y - 1) * .56 - 1) for x, y in f]), DENTRO[0])
        t.flat(Q(place(ell(11, 6 + 5 * b, 18), 2, 0)), LUZ[0])
        t.flat(Q(place(ell(7, 4 + 4 * b, 16), 2, 0)), LUZ[1])
        t.flat(Q(place(ell(3.4, 2.4 + 2 * b, 12), 2, 0)), LUZ[3])
        a, z = Q([(-4, -4)])[0], Q([(-14 + o['bad'], 16 + 16 * b)])[0]
        t.tube([tuple(a), tuple(z)], 4, 4.2, BRONZE[1:5], smooth=False)
        t.blob(np.array(ell(9, 8, 16)) + z, BRONZE[1:], 7)
    return t.image()


def mix(a, b, k):
    A, B = {**REST, **a}, {**REST, **b}
    return {q: v + (B[q] - v) * k for q, v in A.items()}


suave = lambda k: k * k * (3 - 2 * k)
tween = lambda *ks: [mix(a, b, suave((i + 1) / n)) for a, b, n in ks for i in range(n)]
PREPARA = dict(sobe=1, rot=-9, olho=.55, laco=-4)
VOA = dict(sobe=20, rot=13, laco=6)
BATE = dict(sobe=0, rot=3, olho=.3, laco=-6)
TOMBO = dict(rot=-66, sobe=17, boca=.9, x=8, olho=1, laco=3)
FIM = dict(rot=-88, sobe=25, boca=.35, x=6, olho=0)


def clips():
    S = lambda i, n: sin(i / n * 2 * pi)
    c = {}
    c['idle'] = [dict(rot=3 * S(i, 10), sobe=6 + 1.2 * S(2 * i, 10), laco=2 * S(i + 2, 10), olho=.1 if i == 7 else 1) for i in range(10)]
    c['agacha'] = tween(({}, PREPARA, 6))
    c['salta'] = tween((PREPARA, dict(sobe=22, rot=-14, laco=-5), 2), (dict(sobe=22, rot=-14, laco=-5), VOA, 5), (VOA, dict(sobe=14, rot=6, laco=7), 2))
    c['tomba'] = tween((BATE, dict(rot=-40, sobe=9, boca=.4, x=4), 3), (dict(rot=-40, sobe=9, boca=.4, x=4), dict(TOMBO, rot=-74), 3), (dict(TOMBO, rot=-74), TOMBO, 2)) + [dict(TOMBO, rot=-66 + 3 * S(i, 8), bad=6 * S(i, 8), boca=.9 + .06 * S(i, 8)) for i in range(8)]
    c['levanta'] = tween((TOMBO, dict(rot=-30, sobe=10, boca=.3, x=3), 3), (dict(rot=-30, sobe=8, boca=.2), dict(rot=12, sobe=7), 3), (dict(rot=12, sobe=7), {}, 2))
    c['stagger'] = [dict(rot=-14 + 9 * S(i, 6), olho=.4, laco=5 * S(i + 1, 6)) for i in range(6)]
    c['dying'] = tween(({}, dict(rot=-50, sobe=12, boca=.4, x=4, olho=.4), 3), (dict(rot=-50, sobe=12, boca=.4, x=4, olho=.4), FIM, 4)) + [dict(FIM, rot=-85)]
    return c


def quadro(o):
    return kit.menor(draw(o), SCALE)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    c = clips()
    if len(sys.argv) > 1:
        prova(sys.argv[1], [c['idle'][0], c['idle'][7], c['agacha'][5], c['salta'][2], c['salta'][6], c['tomba'][2], c['tomba'][5], c['tomba'][9], c['levanta'][3], c['stagger'][1], c['dying'][2], c['dying'][7]], quadro, 6, 4, (24, 28, 48, 255))
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/badalo.png'), c, quadro, 12, (W, AX, AY, SCALE))

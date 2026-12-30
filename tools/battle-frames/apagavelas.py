# Apaga-Velas: criatura da Montanha do Silêncio. Era quem apagava os lampiões da vila ao amanhecer; o amanhecer não veio, e ele
# continua a ronda. A cabeça é o cone de abafar velas, o corpo é pano e fumaça. Rouba a chama e a guarda no cone. Olha para a direita.
#   python apagavelas.py            → dist/isometrico/assets/apagavelas.png
#   python apagavelas.py prova.png  → folha de prova das poses
import math, os, sys
import numpy as np
from pintura import *
import ermitao as kit

W, H, AX, AY = 200, 230, 92, 200
SCALE = .46
PANO = ramp('0c1020 18203a 28345a 3e4e7c 5e74a0 8ea8c4')
FORRO = ramp('080a14 10142a 1a2140')
LATAO = ramp('120e16 2e2426 5c4636 947248 c8a468 f0d898')
OSSO = ramp('26283c 4c566c 7e8ea0 b4c4c8 e6f0e8')
CERA = ramp('3c4460 7c8ca4 c0d0d4 f4fbf4')
FRIA = ramp('1a4a80 3aa0dc a0e8ff ffffff')
FOGO = ramp('8a3c14 e08a2c ffc860 fff2c0')
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=20: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
REST = dict(y=0., lean=0., ct=8., cx=0., cy=0., vara=(34, -44), va=-62., m1=(18, -52), abre=.3, ph=0., fogo=0., morto=0., dizzy=0, some=0.)


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    w = o['ph'] * 2 * pi
    y0 = -12 - o['y'] - 2.5 * sin(w)
    P = lambda q: place(q, 0, y0, o['lean'])
    # vara comprida com o abafador na ponta, atrás do corpo
    mao = np.array(o['vara'], float) + (0, y0)
    V = lambda q: place(q, *mao, o['va'])
    # manto: cai reto dos ombros e se desfaz em tiras
    B = [(-15, -92), (0, -99), (13, -92), (19, -66), (22, -34)]
    n = 9
    for i in range(n):
        u = 1 - i / (n - 1)
        x = -27 + 52 * u
        k = i % 2
        B.append((x + 5 * sin(w - i * .8) - o['lean'] * .35, (-2 if k else -20) + 7 * rnd(i, 4) - 4 * abs(u - .5)))
    B += [(-25, -36), (-21, -66)]
    m = t.blob(spline(P(B), 5), PANO, 17, bias=-.02)
    for x0, x1, c in ((-9, -17, 1), (-3, -7, 4), (4, 3, 1), (10, 14, 1), (12, 17, 4)):
        t.line(spline(P([(x0, -84), ((x0 + x1) / 2 + 2 * sin(w), -52), (x1 + 4 * sin(w - 1), -14)]), 6, False), PANO[c], m)
    # fumaça que escapa por baixo
    for i in range(12):
        k = (o['ph'] + i / 12) % 1
        c = P([(-18 + 36 * rnd(i, 2) + 5 * sin(k * 6 + i), -8 + 18 * k)])[0]
        if k < .8:
            t.flat(place(ell(3.4 * (1 - k) + 1, 2.4 * (1 - k) + .8, 10), *c), PANO[2 if i % 2 else 1])
    # molho de velas apagadas na cintura
    for i, (x, l) in enumerate(((-9, 15), (-3, 20), (3, 13))):
        s = 6 * sin(w - i)
        q = place([(0, 0), (0, l)], *P([(x, -50)])[0], s + o['lean'] * -.5)
        t.tube(q, 2.4, 2.6, CERA, smooth=False)
        t.dots([q[1] + (0, 2), q[1] + (0, 3)], INK)
    t.tube(P([(-20, -54), (0, -50), (20, -56)]), 2.6, 2.6, LATAO[:4])
    # braço de lá segura a vela fria; braço de cá, a vara
    m1 = np.array(o['m1'], float) + (0, y0)
    t.tube([P([(4, -84)])[0], (m1 + P([(10, -70)])[0]) / 2 + (2, 7), m1], 6, 3.6, PANO[:4])
    t.tube([tuple(p) for p in V([(-30, 0), (38, 0)])], 2, 2, LATAO, smooth=False)
    t.blob(V([(36, -4), (44, -9), (47, 9), (36, 4)]), LATAO[1:], 5)       # abafador miúdo
    t.line(V([(37, 0), (45, 0)]), LATAO[5])
    ombro = P([(-9, -86)])[0]
    t.tube([ombro, (ombro + mao) / 2 + (-3, 9), mao], 7, 4, PANO)
    t.blob(place(ell(4.6, 4, 12), *mao), OSSO, 4)
    for i in range(3):
        t.line([tuple(mao + (-1 + i * 2, -1)), tuple(mao + (1 + i * 2, 4))], OSSO[1])
    # gola alta e a cabeça: o cone de latão, com duas frestas
    t.blob(spline(P([(-17, -90), (-8, -103), (8, -103), (17, -91), (8, -84), (-8, -84)]), 5), PANO[1:], 7)
    cx, cy = P([(1 + o['cx'], -101 + o['cy'])])[0]
    C = lambda q: place(q, cx, cy, o['ct'] + o['lean'] * .5)
    t.flat(C(place(ell(20, 6.4, 24), 0, 0)), FORRO[1], INK)
    on = o['fogo'] > .3
    if not o['morto']:
        E = FOGO if on else FRIA
        for u in (-5, 5):
            c = C([(u + 2, 0)])[0]
            t.flat(place(ell(3.2, 2.4, 12), *c), E[1])
            t.dots([c, c + (1, 0)], E[3] if not o['dizzy'] else E[0])
    q = spline([(-22, -1), (-15, -17), (-8, -36), (-3, -52), (3, -52), (8, -36), (15, -17), (22, -1), (12, 4.5), (0, 6.4), (-12, 4.5)], 5)
    ab = 13 * o['abre']
    q = [(x, y - ab) for x, y in q]
    m = t.blob(C(q), LATAO, 14, bias=-.02)
    for y, r in ((-3, 20), (-13, 16), (-34, 9)):
        t.line(C([(x, y - ab + 5 * (1 - (x / r) ** 2)) for x in np.linspace(-r, r, 16)]), LATAO[1 if y != -3 else 5], m)
    for i in range(4):                                             # frestas por onde se vê a chama roubada
        u = -9 + i * 6
        t.flat(C([(u - 1, -20 - ab), (u + 1, -20 - ab), (u * .8 + .8, -29 - ab), (u * .8 - .8, -29 - ab)]), FOGO[2 if on and i % 2 else 1] if on else INK)
    t.blob(C(place(ell(4, 4, 12), 0, -55 - ab)), LATAO[1:], 4)
    t.tube(C([(-2, -56 - ab), (-13, -62 - ab), (-16, -51 - ab)]), 2, 2, LATAO[:5])
    if ab > 3 and not o['morto']:                                  # o cone aberto mostra a goela de fogo ou de frio
        E = FOGO if on else FRIA
        t.flat(C([(-13, -3), (13, -3), (9, -ab), (-9, -ab)]), E[0])
        for i in range(5):
            u = -8 + i * 4
            t.flat(C([(u - 3, -1), (u + 3, -1), (u + sin(w * 2 + i) * 2, -4 - 9 * o['abre'] * (1 - abs(i - 2) * .2))]), E[1 + i % 2])
        t.flat(C([(-4, -1), (4, -1), (0, -8)]), E[3])
    # vela na mão de lá
    t.tube([tuple(m1 + (0, 2)), tuple(m1 + (0, -13))], 3, 2.8, CERA, smooth=False)
    t.blob(place(ell(4, 3.4, 12), *m1), OSSO, 4)
    if not o['morto']:
        s = 1.4 * sin(w * 3)
        t.flat([tuple(m1 + (-2.6, -14)), tuple(m1 + (2.6, -14)), tuple(m1 + (s, -23))], FRIA[1])
        t.dots([m1 + (0, -15), m1 + (0, -16), m1 + (0, -17)], FRIA[3])
    return t.image()


def mix(a, b, k):
    A, B = {**REST, **a}, {**REST, **b}
    f = lambda u, v: tuple(x + (y - x) * k for x, y in zip(u, v)) if isinstance(u, tuple) else u + (v - u) * k
    return {q: (B[q] if k > .5 else v) if q in ('dizzy', 'morto', 'fogo') else f(v, B[q]) for q, v in A.items()}


tween = lambda *ks: [mix(a, b, (i + 1) / n) for a, b, n in ks for i in range(n)]
ERGUE = dict(lean=-10, vara=(6, -92), va=-104., ct=-4, m1=(20, -44))
DESCE = dict(lean=22, vara=(40, -50), va=24., ct=22, m1=(-14, -44))
ABRE = dict(lean=-8, abre=1., ct=-14, vara=(-16, -46), va=-96., m1=(34, -78))
SOPRA = dict(lean=14, abre=.8, ct=24, vara=(-12, -50), va=-110., m1=(-6, -50))
TONTO = dict(lean=-9, ct=-26, dizzy=1, vara=(30, -30), va=-20.)
CAI = dict(lean=-46, y=-8, ct=-70, cx=-8, cy=26, morto=1., vara=(26, -8), va=6., m1=(-20, -20))


def clips():
    P = lambda q, n: [dict(v, ph=(i / n) % 1) for i, v in enumerate(q)]
    S = lambda i, n: sin(i / n * 2 * pi)
    c = {}
    for suf, fg in (('', 0.), ('F', 1.)):                          # F: com a chama roubada dentro do cone
        c['idle' + suf] = P([dict(fogo=fg, ct=8 + 4 * S(i, 8), vara=(34, -44 + 2 * S(i, 8))) for i in range(8)], 8)
        c['walk' + suf] = P([dict(fogo=fg, lean=9 + 3 * S(i, 8), ct=14 + 5 * S(i, 8), vara=(32, -46 + 3 * S(i, 8)), va=-54 + 5 * S(i, 8)) for i in range(8)], 8)
    c['windup'] = P(tween(({}, ERGUE, 4)) + [ERGUE, dict(ERGUE, lean=-13)], 6)
    c['lunge'] = P([mix(ERGUE, DESCE, .6), DESCE, dict(DESCE, lean=26), DESCE], 4)
    c['recover'] = P(tween((DESCE, {}, 6)), 6)
    c['abre'] = P(tween(({}, ABRE, 5)) + [dict(ABRE, lean=-10)], 6)
    c['sopra'] = P(tween((ABRE, SOPRA, 2)) + [dict(SOPRA, lean=17), SOPRA] + tween((SOPRA, {}, 3)), 7)
    c['stagger'] = P([dict(TONTO, ct=-26 + 14 * S(i, 6), lean=-9 + 6 * S(i, 6)) for i in range(6)], 6)
    c['dying'] = P(tween((TONTO, CAI, 5)) + [CAI], 6)
    return c


def quadro(o):
    return kit.menor(draw(o), SCALE)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    if len(sys.argv) > 1:
        c = clips()
        prova(sys.argv[1], [REST, dict(fogo=1.), c['walk'][2], c['walkF'][5], ERGUE, DESCE, ABRE, dict(ABRE, fogo=1.), SOPRA, TONTO, c['dying'][2], CAI], quadro, 6, 3, (24, 34, 50, 255))
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/apagavelas.png'), clips(), quadro, 12, (W, AX, AY, SCALE))

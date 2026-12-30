# Noviço Oco: criatura do Mosteiro do Silêncio. Um hábito que continuou andando depois que o dono parou: capuz vazio com uma luzinha fria,
# mangas sem mãos e uma sineta que rouba a voz de quem a ouve. Ferido, cai no chão como pano e se ergue noutro lugar. Olha para a direita.
#   python novico.py            → dist/isometrico/assets/novico.png
#   python novico.py prova.png  → folha de prova das poses
import math, os, sys
import numpy as np
from pintura import *
import ermitao as kit

W, H, AX, AY = 230, 270, 108, 228
SCALE = .40
PANO = ramp('120f1e 221d34 352f4e 4c466a 6a6488 948eae')
DENTRO = ramp('06060e 0e0d1a 1a182c 28243e')
CORDA = ramp('3a2a2c 6a5046 a08464 d4bc8c')
BRONZE = ramp('2a1a18 5a3a26 94683a c89a52 f0d490 fff6d0')
LUZ = ramp('1c3c6c 3e86c4 8ad4f4 eafcff')
GELO = ramp('123058 24669a 4aa4cc 9ce0f0 f0ffff')
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=24: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
# sino: 0 pendurado à frente, 1 erguido acima do capuz; bal: ângulo da sineta; alto: 1 em pé, 0 pano no chão; abre: mangas abertas; luz: brilho
REST = dict(lean=0., sino=0., bal=0., alto=1., ph=0., cab=0., arr=0., abre=0., luz=1., x=0.)


def sineta(t, x, y, a, tam=1.):
    """Sineta de mão: cabo de madeira, saia de bronze e o badalo aparecendo."""
    P = lambda q: place([(u * tam, v * tam) for u, v in q], x, y, a)
    t.tube([tuple(v) for v in P([(0, -4), (0, 9)])], 3.4, 2.8, CORDA, smooth=False)
    m = t.blob(spline(P([(-5, 8), (-7, 15), (-12, 25), (-14, 31), (0, 35), (14, 31), (12, 25), (7, 15), (5, 8), (0, 6)]), 5), BRONZE[1:], 10)
    t.line(spline(P([(-12, 27), (0, 30), (12, 27)]), 5, False), BRONZE[1], m)
    t.line(P([(-5, 12), (-8, 24)]), BRONZE[5], m)
    t.flat(P(ell(3.2, 3.6, 12) + np.array((0, 36))), BRONZE[1], BRONZE[0])


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    w = o['ph'] * 2 * pi
    k = o['alto']
    J = lambda x, y: (x * (1 + (1 - k) * .55) + o['x'] + (o['lean'] * (-y / 150) ** 1.3 * 60 if y < 0 else 0), y * k)
    a = o['arr']
    if k < .22:                                                              # pano no chão, com o capuz por cima e a sineta caída ao lado
        m = t.blob(spline([(-50, 4), (-38, -10), (-14, -20 - 20 * k), (16, -17 - 20 * k), (40, -8), (52, 5), (22, 14), (-24, 14)], 6), PANO, 15)
        for q in ([(-34, 0), (-12, -9), (10, -4)], [(-6, 8), (16, 0), (36, 3)], [(-20, -13), (2, -6), (22, -12)]):
            t.line(spline(q, 5, False), PANO[1], m)
        t.line(spline([(-30, -4), (-12, -13), (8, -9)], 5, False), PANO[4], m)
        t.blob(spline(place([(-16, 5), (-15, -9), (0, -16), (15, -8), (16, 5), (0, 10)], 14, -10, 14), 5), PANO, 9)
        t.flat(spline(place([(-3, 4), (-3, -6), (6, -9), (13, -3), (12, 5)], 16, -9, 14), 5), DENTRO[0], PANO[0])
        sineta(t, 42, 4, 104, .8)
        return t.image()
    # manga de trás
    A = np.array(J(-10, -112))
    if o['abre'] > 0:
        f = np.array(J(-54, -96 - 30 * o['abre'])) * o['abre'] + np.array(J(-20, -70)) * (1 - o['abre'])
    else:
        f = np.array(J(-14, -66 + 2 * sin(w)))
    manga(t, A, f, PANO[:4])
    # barra de trás e hábito
    B = [J(-12, -96), J(-32 - a * .4, -54), J(-42 - a * .8, -18), J(-50 - a * 1.2, 2 + 2 * sin(w)), J(-28 - a * .6, 7), J(-6, 4), J(10, -40)]
    t.blob(spline(B, 6), PANO[:4], 16)
    e = [J(-10, -134), J(-26, -114), J(-29, -74), J(-34 - a * .25, -30), J(-40 - a * .5, 0), J(-28, 6 + 2 * sin(w)), J(-14, 0 + 2 * sin(w + 1)), J(0, 7 + 2 * sin(w + 2)), J(14, 1 + 2 * sin(w + 3)), J(31, 5), J(26, -30), J(23, -74), J(21, -112), J(9, -133)]
    m = t.blob(spline(e, 6), PANO, 22, bias=-.02)
    for x0, x1, c in ((-18, -29, 1), (-7, -12, 1), (4, 5, 1), (13, 21, 1), (-12, -20, 4), (0, -3, 4), (9, 13, 3)):
        t.line(spline([J(x0, -72), J((x0 + x1) / 2 - 1, -40), J(x1 + 1.5 * sin(w + x0), 0)], 6, False), PANO[c], m)
    # por baixo da barra não há pés: só o escuro e um fio de geada
    for i in range(6):
        x = -30 + i * 11
        L = 7 + 6 * rnd(i, 5)
        t.blob([J(x - 3, 5), J(x, 5 + L * .4), J(x + 3, 5), J(x, -L * .7)], GELO[1:4], 3, ink=GELO[0])
    # corda na cintura, com as pontas soltas
    m2 = t.blob(spline([J(-29, -78), J(-4, -71), J(23, -78), J(22, -71), J(-4, -63), J(-29, -70)], 5), CORDA, 4)
    for i in range(7):
        t.line([J(-26 + i * 7, -75), J(-23 + i * 7, -69)], CORDA[0], m2)
    t.tube([J(6, -68), J(8 + 3 * sin(w), -46), J(6 + 5 * sin(w + .6), -28)], 2.6, 1.8, CORDA, smooth=False)
    # ombreira do hábito
    t.blob(spline([J(-22, -118), J(-6, -130), J(14, -128), J(24, -112), J(22, -98), J(2, -90), J(-22, -98)], 6), PANO, 12, bias=.02)
    # capuz: comprido atrás, vazio por dentro
    hx, hy = J(4, -146)
    c = o['cab']
    H_ = lambda q: place(q, hx, hy, c + o['lean'] * 16)
    t.blob(spline(H_([(-18, 22), (-26, 6), (-30, -10), (-22, -26), (-4, -34), (14, -28), (23, -11), (23, 7), (16, 24), (-2, 28)]), 6), PANO, 17, bias=.02)
    f = t.flat(spline(H_([(-2, 21), (-8, 3), (-2, -16), (10, -20), (20, -8), (20, 8), (13, 22)]), 6), DENTRO[0], PANO[1])
    t.line(spline(H_([(-9, 3), (-3, -17), (10, -22), (21, -9)]), 6, False), PANO[5])
    t.blob(spline(H_([(1, 18), (-3, 4), (1, -9), (6, -12)] + [(4, 2), (6, 18)]), 5), DENTRO[1:], 6, ink=None)
    if o['luz'] > 0:                                                         # a luzinha que ficou no lugar do rosto
        r = 2.2 + 2.4 * o['luz']
        t.flat(H_(np.array(ell(r + 2.2, r + 2.8, 14)) + (10, -1)), LUZ[0])
        t.flat(H_(np.array(ell(r, r + .6, 14)) + (10, -1)), LUZ[1 if o['luz'] < .5 else 2])
        t.flat(H_(np.array(ell(r * .45, r * .5, 10)) + (9.5, -1.6)), LUZ[3])
    # manga da frente e a sineta
    u = o['sino']
    A = np.array(J(12, -110))
    baixo, alto = np.array(J(47, -84)), np.array(J(56, -182))
    meio = np.array(J(76, -138))
    f = (1 - u) ** 2 * baixo + 2 * u * (1 - u) * meio + u * u * alto
    manga(t, A, f, PANO)
    sineta(t, f[0] + 2, f[1], o['bal'] - 14 * (1 - u))
    return t.image()


def manga(t, a, b, T):
    """Manga larga que cai da boca: sem mão dentro."""
    a, b = np.array(a, float), np.array(b, float)
    d = b - a
    L = np.hypot(*d) or 1
    d = d / L
    n = np.array((-d[1], d[0]))
    if n[1] < 0:
        n = -n
    q = [a - n * 9, a + d * L * .5 - n * 8, b - n * 6, b + d * 5 + n * 2, b + n * 22 - d * 2, b + n * 26 - d * 12, a + d * L * .4 + n * 14, a + n * 10]
    m = t.blob(spline([tuple(v) for v in q], 6), T, 11)
    t.line(spline([tuple(a + d * L * .3 + n * 6), tuple(b + n * 12 - d * 12)], 5, False), T[1], m)
    t.flat(spline([tuple(b - n * 4 + d * 1), tuple(b + d * 5 + n * 3), tuple(b + n * 19 - d * 1), tuple(b + n * 9 - d * 4)], 5), DENTRO[0], T[1])


def mix(a, b, k):
    A, B = {**REST, **a}, {**REST, **b}
    return {q: v + (B[q] - v) * k for q, v in A.items()}


suave = lambda k: k * k * (3 - 2 * k)
tween = lambda *ks: [mix(a, b, suave((i + 1) / n)) for a, b, n in ks for i in range(n)]
ANDA = dict(lean=.14, arr=14)
ARMA = dict(lean=-.16, sino=.62, bal=-46, arr=4, abre=.3, cab=-6)
BOTE = dict(lean=.4, sino=.2, bal=62, arr=26, abre=.7, cab=8)
ALTO = dict(lean=-.08, sino=1., bal=0, abre=1., cab=-10, luz=1.4)
TONTO = dict(lean=-.24, sino=.25, bal=-30, cab=-20, abre=.5, luz=.4)
CHAO = dict(alto=.1)


def clips():
    S = lambda i, n: sin(i / n * 2 * pi)
    P = lambda q: [dict(v, ph=(i / len(q)) % 1) for i, v in enumerate(q)]
    c = {}
    c['idle'] = P([dict(lean=.014 * S(i, 10), cab=2 * S(i + 1, 10), bal=5 * S(i + 2, 10), alto=1 + .01 * S(i, 10)) for i in range(10)])
    c['walk'] = P([dict(ANDA, lean=.14 + .03 * S(i, 10), arr=14 + 7 * S(i + 2, 10), cab=3 * S(i, 10), bal=16 * S(i, 10), alto=.985 + .02 * S(2 * i, 10)) for i in range(10)])
    c['windup'] = P(tween((ANDA, ARMA, 8)))
    c['lunge'] = P([mix(ARMA, BOTE, .5), mix(ARMA, BOTE, .85), BOTE, dict(BOTE, lean=.44, bal=70), dict(BOTE, lean=.42)])
    c['recover'] = P(tween((BOTE, dict(lean=.2, bal=-20, arr=8), 4), (dict(lean=.2, bal=-20, arr=8), {}, 5)))
    c['ergue'] = P(tween((ANDA, ALTO, 6)) + [dict(ALTO, bal=34 * S(i, 4), cab=-10 + 3 * S(i, 4)) for i in range(1, 7)])
    c['desaba'] = P(tween((TONTO, dict(TONTO, alto=.62, lean=.1, luz=0), 3), (dict(alto=.62, lean=.1, luz=0, abre=.5), CHAO, 4)))
    c['surge'] = P([dict(alto=.12)] + tween((dict(alto=.24, luz=0, lean=-.1), dict(alto=.8, luz=.3, cab=12, abre=.4), 5), (dict(alto=.8, luz=.3, cab=12, abre=.4), dict(alto=1.03, cab=-4), 3)))
    c['stagger'] = P([dict(TONTO, lean=-.24 + .06 * S(i, 7), cab=-20 + 7 * S(i, 7), bal=-30 + 40 * S(i, 7)) for i in range(7)])
    c['dying'] = P(tween((TONTO, dict(TONTO, alto=.7, luz=.2), 3), (dict(TONTO, alto=.7, luz=.2), dict(CHAO, luz=0), 5)))
    return c


def quadro(o):
    return kit.menor(draw(o), SCALE)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    c = clips()
    if len(sys.argv) > 1:
        prova(sys.argv[1], [c['idle'][0], c['walk'][0], c['walk'][5], c['windup'][7], c['lunge'][2], c['recover'][3], c['ergue'][5], c['ergue'][7], c['desaba'][2], c['desaba'][6], c['surge'][2], c['surge'][5], c['stagger'][1], c['dying'][3]], quadro, 7, 3, (24, 28, 48, 255))
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/novico.png'), c, quadro, 12, (W, AX, AY, SCALE))

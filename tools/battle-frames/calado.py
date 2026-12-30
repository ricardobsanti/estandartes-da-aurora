# Calado: criatura das minas da Montanha do Silêncio. Gente que ninguém mais chama: um manto de gelo e pó, o rosto liso, as mãos sobre a
# boca. Só anda no escuro; a luz o vira em pedra. Olha para a direita.
#   python calado.py            → dist/isometrico/assets/calado.png
#   python calado.py prova.png  → folha de prova das poses
import math, os, sys
import numpy as np
from pintura import *
import ermitao as kit

W, H, AX, AY = 230, 260, 112, 222
SCALE = .40
MANTO = ramp('0c1024 191f3e 2a335c 435080 6676a4 94a6c6')
FUNDO = ramp('080a18 11152c 1c2344 2c3560')
PELE = ramp('2c3454 56628a 8a9aba bccbdc eaf4f6')
GELO = ramp('123058 24669a 4aa4cc 9ce0f0 f0ffff')
ROCHA = ramp('14161f 262a36 3c4250 5a6270 7e8894 a8b0b4')
BOCA = ramp('05060e 1a2c5c 4a8ad0 bfeaff')
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=24: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
# lean inclina; mao: 0 na boca, 1 abertas para a frente; boca: abertura; alto encolhe; ph balança a barra; rocha vira pedra
REST = dict(lean=0., mao=0., boca=0., alto=1., ph=0., rocha=0., cab=0., arr=0., cai=0., x=0.)


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    r = o['rocha'] > .5
    M, F_, P, G = (ROCHA, ROCHA[:4], ROCHA[2:] + [ROCHA[5]], ROCHA[1:]) if r else (MANTO, FUNDO, PELE, GELO)
    w = o['ph'] * 2 * pi
    k = o['alto']
    s = 0 if r else 1
    # eixo do corpo: do chão ao pescoço, com inclinação
    J = lambda x, y: (x + o['x'] + o['lean'] * (-y / 150) ** 1.3 * 60 if y < 0 else x + o['x'], y * k)
    # barra de trás, que arrasta
    a = o['arr']
    B = [J(-14, -96), J(-34 - a * .4, -54), J(-46 - a * .8, -18), J(-60 - a * 1.2, 3 + s * 2 * sin(w)), J(-34 - a * .6, 8), J(-8, 4), J(10, -40)]
    t.blob(spline(B, 6), F_, 18)
    # manto
    e = [J(-9, -132), J(-27, -112), J(-33, -72), J(-37 - a * .25, -30), J(-42 - a * .5, 3), J(-26, 9 + s * 1.5 * sin(w)), J(-10, 5), J(6, 10 + s * 1.5 * sin(w + 2)), J(20, 5), J(33, 7), J(27, -30), J(24, -74), J(21, -110), J(9, -131)]
    m = t.blob(spline(e, 6), M, 24, bias=-.02)
    for x0, x1, c in ((-20, -32, 1), (-9, -14, 1), (3, 4, 1), (14, 20, 1), (-14, -22, 3), (-3, -4, 4), (9, 12, 3)):       # dobras
        t.line(spline([J(x0, -104), J((x0 + x1) / 2 - 1, -58), J(x1 + s * 1.5 * sin(w + x0), 2)], 6, False), M[c], m)
    # barra coberta de geada, que ele junta por onde passa
    for i in range(9):
        x = -40 + i * 9
        L = 11 + 9 * rnd(i, 3)
        q = [J(x - 4.4, 9 - abs(i - 4) * .5), J(x - 1, 6 - L), J(x + 4.4, 9 - abs(i - 4) * .5)]
        t.blob(q, G[1:4] if i % 2 else G[:4], 4, ink=G[0])
    # sincelos nos ombros
    for i, (x, y, L, an) in enumerate(((-24, -110, 18, -128), (-15, -122, 24, -112), (-30, -96, 13, -146), (12, -122, 13, -70))):
        q = place([(0, -4), (L, 0), (0, 4)], *J(x, y), an)
        t.blob(q, G[1:], 4)
    # capuz
    hx, hy = J(3, -146)
    c = o['cab']
    H_ = lambda q: place(q, hx, hy, c + o['lean'] * 16)
    t.blob(spline(H_([(-20, 22), (-27, 2), (-22, -20), (-6, -31), (12, -27), (21, -10), (21, 8), (15, 24), (-2, 28)]), 6), M, 17, bias=.02)
    t.blob(spline(H_([(-2, 20), (-7, 2), (-1, -16), (10, -18), (19, -7), (19, 8), (13, 21)]), 6), F_[:2], 9, ink=M[0])
    # rosto liso, sem olhos: só duas sombras onde eles estariam
    f = t.blob(spline(H_([(2, 15), (-1, 0), (4, -13), (12, -14), (18, -4), (18, 7), (13, 17), (7, 20)]), 6), P, 9, bias=.03, ink=F_[0])
    t.line(spline(H_([(4, -3), (8, -1), (11, -3)]), 4, False), P[1], f)
    t.line(spline(H_([(14, -3), (16, -2), (18, -3)]), 4, False), P[1], f)
    t.line(H_([(13, -2), (15, 5), (13, 6)]), P[2], f)
    if r:
        t.line(spline(H_([(0, -12), (7, -2), (4, 9), (10, 18)]), 4, False), ROCHA[1], f)
    if o['boca'] > 0:                                                       # a voz que ficou presa
        b = o['boca']
        t.flat(H_(place(ell(4.4, 3 + 7 * b), 11, 11 + 2 * b)), BOCA[0], P[0])
        t.flat(H_(place(ell(2.6, 1 + 4.5 * b, 14), 11.4, 11.5 + 2 * b)), BOCA[2] if not r else ROCHA[0])
        if not r:
            t.flat(H_(place(ell(1.4, 2.4 * b, 10), 11.6, 11.5 + 2 * b)), BOCA[3])
    # braços e mãos compridas
    u = o['mao']
    for lado, (sx, sy) in enumerate(((13, -108), (-7, -106))):
        A = np.array(J(sx, sy))
        fim = H_([(12 + lado * 1.5, 11 + lado * 2)])[0] * (1 - u) + np.array(J(66 - lado * 9, -116 + lado * 24)) * u
        cot = (A + fim) / 2 + np.array((9 - 5 * lado, 21 - 9 * u))
        t.tube([tuple(A), tuple(cot), tuple(fim * .82 + cot * .18)], 9.5, 6.4, M if lado else M[:5])
        d = math.degrees(math.atan2(fim[1] - cot[1], fim[0] - cot[0]))
        if u < .5:                                                          # espalmada sobre a boca
            for j in range(4):
                q = place([(-5, 0), (9 - j * .8, 0)], fim[0] - 3 + j * .8, fim[1] - 5 + j * 3.4, -14 - lado * 10)
                t.tube([tuple(v) for v in q], 2.3, 1.7, P[1:], smooth=False)
        else:
            for j in range(4):
                an = d - 33 + j * 22
                q = place([(-3, 0), (10, -1.5), (19, 2.5)], fim[0], fim[1], an)
                t.tube([tuple(v) for v in q], 3.3, 2.1, P[1:], ink=F_[1])
            t.blob(place(ell(5, 5, 12), *fim), P[1:], 5)
    if r:                                                                    # trincas na pedra
        for q in ([(-22, -98), (-12, -82), (-18, -66)], [(10, -74), (2, -58), (8, -38), (2, -26)], [(-26, -40), (-16, -28), (-20, -12)]):
            t.line([J(*v) for v in q], ROCHA[0], m)
            t.line([(J(*v)[0] + 1, J(*v)[1]) for v in q], ROCHA[4], m)
    return t.image()


def mix(a, b, k):
    A, B = {**REST, **a}, {**REST, **b}
    return {q: v + (B[q] - v) * k for q, v in A.items()}


tween = lambda *ks: [mix(a, b, (i + 1) / n) for a, b, n in ks for i in range(n)]
ANDA = dict(lean=.16, arr=16)
ARMA = dict(lean=-.16, mao=.55, boca=.7, cab=-8)
BOTE = dict(lean=.42, mao=1., boca=1., arr=26, cab=6)
SOLTA = dict(lean=.24, mao=.7, boca=.3, arr=10)
TONTO = dict(lean=-.24, mao=.7, boca=.5, cab=-16)
FIM = dict(alto=.42, lean=.3, mao=0., cab=26)


def clips():
    S = lambda i, n: sin(i / n * 2 * pi)
    P = lambda q: [dict(v, ph=(i / len(q)) % 1) for i, v in enumerate(q)]
    c = {}
    c['idle'] = P([dict(lean=.012 * S(i, 8), cab=1.6 * S(i + 1, 8), alto=1 + .008 * S(i, 8)) for i in range(8)])
    c['walk'] = P([dict(ANDA, lean=.16 + .03 * S(i, 8), arr=16 + 6 * S(i + 2, 8), cab=3 * S(i, 8), alto=.985 + .012 * S(2 * i, 8)) for i in range(8)])
    c['windup'] = P(tween((ANDA, ARMA, 6)))
    c['lunge'] = P([mix(ARMA, BOTE, .6), BOTE, dict(BOTE, lean=.46), dict(BOTE, lean=.43)])
    c['recover'] = P(tween((BOTE, SOLTA, 2), (SOLTA, {}, 4)))
    c['pedra'] = [dict(rocha=1.), dict(ANDA, rocha=1.), dict(ARMA, rocha=1.), dict(BOTE, rocha=1.)]
    c['desperta'] = P([dict(rocha=1., x=1), dict(rocha=1., x=-1), dict(rocha=1., x=1), dict(cab=8), dict(cab=-5), {}])
    c['stagger'] = P([dict(TONTO, lean=-.24 + .05 * S(i, 6), cab=-16 + 5 * S(i, 6)) for i in range(6)])
    c['dying'] = P(tween((TONTO, dict(lean=.1, mao=.3, boca=.4, alto=.8), 2), (dict(lean=.1, mao=.3, alto=.8), FIM, 4)))
    return c


def quadro(o):
    return kit.menor(draw(o), SCALE)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    c = clips()
    if len(sys.argv) > 1:
        prova(sys.argv[1], [c['idle'][0], c['walk'][0], c['walk'][3], c['windup'][5], c['lunge'][1], c['recover'][2], *c['pedra'], c['desperta'][3], c['stagger'][1], c['dying'][2], c['dying'][5]], quadro, 7, 3, (24, 28, 48, 255))
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/calado.png'), c, quadro, 12, (W, AX, AY, SCALE))

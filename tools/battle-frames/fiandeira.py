# Fiandeira: um carretel de madeira que os mineiros deixaram cair e a Aranha-Cristal adotou. Anda sobre quatro agulhas, usa um dedal de
# capuz, com um olho só, e carrega a tesoura aberta. O fio dela é o mesmo do ninho. Olha para a direita.
#   python fiandeira.py            → dist/isometrico/assets/fiandeira.png
#   python fiandeira.py prova.png  → folha de prova das poses
import math, os, sys
import numpy as np
from pintura import *
import ermitao as kit

W, H, AX, AY = 250, 230, 112, 196
SCALE = .40
MADEIRA = ramp('1e1018 43222a 743c34 a8653f d49a58 f0cc86')
FIO = ramp('181240 3e2c84 6c4cc4 a284f0 d8c6ff ffffff')
PRATA = ramp('10162c 2e3a5c 5c6c90 98a8c0 d0dce4 ffffff')
OSSO = ramp('241c2c 5a4c58 988878 ccbe9c f4ecc8')
OLHO = ramp('3a1408 b4501c ffa83c ffe894 ffffff')
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=28: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
# lean inclina o corpo; y sobe; abre: abertura da tesoura; braco: 0 junto ao corpo, 1 estendido; cab: dedal; olho; ph: passo; anda: 0/1;
# solta: fio frouxo; desfaz: o fio cai do carretel; tomba gira tudo
REST = dict(lean=0., y=0., abre=16., braco=0., cab=0., olho=1., ph=0., anda=0., alt=0., solta=0., desfaz=0., tomba=0., mira=0.)


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    w = o['ph'] * 2 * pi
    a = o['lean'] + o['tomba']
    cx, cy = 0, -74 - o['y'] + o['tomba'] * .34
    J = lambda q: place(q, cx, cy, a)
    P = lambda x, y: J([(x, y)])[0]
    # pernas: agulhas finas com um joelho
    pes = [(-46, 0, .0), (-20, 7, .5), (22, 7, .25), (48, 1, .75)]
    def perna(i, tras):
        x, y, f = pes[i]
        s = sin(w + f * 2 * pi)
        px = x + o['anda'] * 13 * s
        py = y - o['anda'] * 13 * max(0, cos(w + f * 2 * pi)) - (18 if o['tomba'] > 40 else 0)
        q = P((-20, -8, 8, 20)[i], 24)
        jo = ((q[0] * .45 + px * .55) + (-11 if x < 0 else 11), (q[1] + py) / 2 - 17)
        R = OSSO[:4] if tras else OSSO
        t.tube([q, jo], 4.4, 3.6, R)
        t.tube([jo, (px, py)], 3.6, 1.2, R)
        t.flat(place(ell(3.4, 3.4, 10), *jo), FIO[2], FIO[0])
    perna(1, True); perna(3, True)
    # braço de trás, com o fio que ela puxa
    k = o['braco']
    m1 = P(-22 - 8 * o['alt'], 8 - 20 * o['alt'])
    t.tube([P(-14, -18), P(-32, -12 - 12 * o['alt']), m1], 4.6, 3, OSSO[:4])
    # carretel: disco de baixo, novelo, disco de cima
    disco = lambda yy, rx, ry, e: (J([(x, y + yy + e) for x, y in ell(rx, ry)]), J([(x, y + yy) for x, y in ell(rx, ry)]))
    b0, b1 = disco(25, 39, 11, 8)
    t.blob(b0, MADEIRA[:5], 10); t.blob(b1, MADEIRA[1:], 9, bias=.04)
    d = o['desfaz']
    r = 27 * (1 - .52 * d)
    corpo = J([(-r * .86, -24), (-r, -10), (-r * 1.05, 4), (-r * .92, 22), (-r * .3, 27), (r * .3, 27), (r * .92, 22), (r * 1.05, 4), (r, -10), (r * .86, -24)])
    m = t.blob(spline(corpo, 5), FIO[:5], 24, bias=-.04)
    for i in range(7):                                                      # as voltas do fio
        y = -19 + i * 7.2
        q = [(-r * 1.02, y + 3.2), (-r * .4, y + 6), (r * .4, y + 4.6), (r * 1.02, y - .6)]
        t.line(spline(J(q), 5, False), FIO[1], m)
        t.line(spline(J([(u, v + 2.6) for u, v in q]), 5, False), FIO[4], m)
    for i in range(3):                                                      # brilho que corre por dentro
        u = (o['ph'] + i / 3) % 1
        t.flat(place(ell(3.2, 1.8, 10), *P(-r * .7 + u * r * 1.4, -14 + i * 14)), FIO[5])
    if d > 0:                                                               # o novelo escorre pelo chão
        for i in range(5):
            q = [P(-20 + i * 9, 24), (-34 + i * 17 + 8 * sin(i), -14 + 12 * d), (-52 + i * 27, 4 + 5 * sin(i * 2)), (-40 + i * 24, 9)]
            t.tube(spline(q, 6, False), 2.6, 1.6, FIO[1:], smooth=False)
    c0, c1 = disco(-31, 36, 10, 7)
    t.blob(c0, MADEIRA[:5], 9); t.blob(c1, MADEIRA[1:], 8, bias=.05)
    t.line(J(ell(20, 5.4)), MADEIRA[2], None)
    # dedal: a cabeça
    hx, hy = P(3, -47)
    h = a * .5 + o['cab']
    Hh = lambda q: place(q, hx, hy, h)
    t.blob(spline(Hh([(-21, 14), (-20, -6), (-15, -25), (-2, -33), (11, -27), (18, -8), (21, 13), (10, 19), (-9, 20)]), 6), PRATA, 15, bias=.02)
    f = t.blob(spline(Hh([(-23, 15), (-21, 9), (0, 14), (21, 8), (24, 13), (12, 21), (-10, 22)]), 5), PRATA[1:], 5)
    for i in range(4):                                                      # covinhas do dedal
        for j in range(5):
            x, y = -14 + j * 6.4 + (i % 2) * 3, -22 + i * 6
            if abs(x) < 9 + i * 2.6 and not (0 < x < 18 and -14 < y < 6):
                t.flat(Hh(place(ell(1.6, 1.6, 8), x, y)), PRATA[1])
    t.flat(Hh(place(ell(9.6, 9 * max(.16, o['olho'])), 8, -3)), PRATA[0], PRATA[0])
    if o['olho'] > .3:
        t.blob(Hh(place(ell(7.4, 7 * o['olho']), 8.6, -3)), OLHO[:4], 5, bias=.08)
        t.flat(Hh(place(ell(2., 5 * o['olho'], 12), 11 + 1.5 * o['mira'], -3)), PRATA[0])
        t.flat(Hh(place(ell(1.7, 1.7, 8), 6.4, -6)), OLHO[4])
    else:
        t.line(Hh([(0, -4), (8, -1), (16, -4)]), OLHO[2], None)
    # laço de fio, no alto do dedal
    for s in (-1, 1):
        q = [(0, -32), (s * 8, -42 - 2 * sin(w)), (s * 17, -39), (s * 13, -31), (2 * s, -31)]
        t.blob(spline(Hh(q), 5), FIO[1:], 4)
    perna(0, False); perna(2, False)
    # tesoura, na mão da frente
    mx, my = P(30 + 38 * k, 4 - 8 * k - 26 * o['alt'])
    t.tube([P(15, -16), P(34 + 6 * k, -20 - 10 * o['alt'] + 10 * k), (mx, my)], 5.2, 3.4, OSSO)
    g = a + o['mira'] * 6 - 62 * o['alt'] * (1 - k) + 24 * (1 - k)
    for s in (-1, 1):
        L = place([(-2, -3.4), (22, -4.4 - s), (47, .6), (23, 4), (-2, 3)], mx, my, g + s * o['abre'] / 2)
        t.blob(L, PRATA[1:] if s > 0 else PRATA[:5], 5, bias=.05)
        anel = place(place(ell(7.6, 5.6, 16), -13, s * 6), mx, my, g - s * o['abre'] / 2)
        t.blob(anel, FIO[1:5], 4)
        t.flat(place(place(ell(3.6, 2.4, 12), -13, s * 6), mx, my, g - s * o['abre'] / 2), FIO[0])
    t.flat(place(ell(3, 3, 10), mx, my), OLHO[2], PRATA[0])
    return t.image()


def mix(a, b, k):
    A, B = {**REST, **a}, {**REST, **b}
    return {q: v + (B[q] - v) * k for q, v in A.items()}


tween = lambda *ks: [mix(a, b, (i + 1) / n) for a, b, n in ks for i in range(n)]
ANDA = dict(lean=7, anda=1., abre=22, braco=.15)
ARMA = dict(lean=-15, alt=1., abre=52, cab=-6, mira=1.)
CORTA = dict(lean=17, braco=1., abre=3, y=-6, cab=6, mira=1.)
LANCA = dict(lean=12, braco=.95, abre=30, alt=.3, mira=1.)
PUXA = dict(lean=-13, braco=.7, abre=8, alt=.2, y=-5, mira=1.)
TONTA = dict(lean=-15, olho=.2, cab=-16, abre=44, alt=.2)
FIM = dict(lean=0, tomba=72, desfaz=1., olho=.2, abre=60, braco=.6, y=-34)


def clips():
    S = lambda i, n: sin(i / n * 2 * pi)
    P = lambda q: [dict(v, ph=(i / len(q)) % 1) for i, v in enumerate(q)]
    c = {}
    c['idle'] = P([dict(lean=1.6 * S(i, 8), y=2 * S(i + 2, 8), cab=4 * S(i + 1, 8), abre=16 + (12 if i in (3, 4) else 0), olho=.2 if i == 6 else 1.) for i in range(8)])
    c['walk'] = P([dict(ANDA, y=4 * abs(S(i, 8)), lean=7 + 3 * S(2 * i, 8), cab=-3 * S(i, 8)) for i in range(8)])
    c['windup'] = P(tween((ANDA, ARMA, 6)))
    c['lunge'] = P([mix(ARMA, CORTA, .6), CORTA, dict(CORTA, lean=19), dict(CORTA, abre=8)])
    c['recover'] = P(tween((CORTA, dict(lean=5, braco=.4, abre=24), 2), (dict(lean=5, braco=.4, abre=24), {}, 4)))
    c['joga'] = P(tween(({}, dict(lean=-11, alt=.7, abre=18, mira=1.), 3), (dict(lean=-11, alt=.7, abre=18, mira=1.), LANCA, 2)))
    c['puxa'] = P([dict(PUXA, lean=-13 + 3 * S(i, 4), y=-5 + 2 * S(i, 4)) for i in range(4)])
    c['stagger'] = P([dict(TONTA, lean=-15 + 6 * S(i, 6), cab=-16 + 8 * S(i, 6)) for i in range(6)])
    c['dying'] = P(tween((TONTA, dict(TONTA, lean=0, tomba=34, desfaz=.4, y=-14), 2), (dict(TONTA, lean=0, tomba=34, desfaz=.4, y=-14), FIM, 4)))
    return c


def quadro(o):
    return kit.menor(draw(o), SCALE)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    c = clips()
    if len(sys.argv) > 1:
        prova(sys.argv[1], [c['idle'][0], c['walk'][1], c['walk'][5], c['windup'][5], c['lunge'][1], c['recover'][2], c['joga'][2], c['joga'][4], c['puxa'][0], c['stagger'][1], c['dying'][1], c['dying'][3], c['dying'][5], c['idle'][6]], quadro, 7, 3, (24, 28, 48, 255))
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/fiandeira.png'), c, quadro, 12, (W, AX, AY, SCALE))

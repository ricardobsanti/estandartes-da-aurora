# Coruja-Muda: criatura da Livraria das Duas Horas. Penas cor de papel velho, com linhas de escrita, e uma fita de encadernar amarrada no bico:
# é por isso que ninguém a ouve. Os olhos são dois mostradores parados nas duas horas. Olha para a direita.
#   python coruja.py            → dist/isometrico/assets/coruja.png
#   python coruja.py prova.png  → folha de prova das poses
import math, os, sys
import numpy as np
from pintura import *
import ermitao as kit

W, H, AX, AY = 300, 260, 150, 218
SCALE = .34
PENA = ramp('1c1822 342c36 54464a 7c6860 a68e78 ccb898 ece0c0')
ESCURA = ramp('16121e 2c2432 4a3c4a 68545a 8a7270')
CARA = ramp('5c4a48 9a8470 d0bc9c f0e6cc fffaec')
OLHO = ramp('3a1c10 a0561c f0a83c ffe08c fffbe0')
FITA = ramp('3c0e1c 7c1c30 b83a48 e8786c')
GARRA = ramp('1c1a24 4a4450 8c8078')
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=24: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
# asa: -1 embaixo … 1 em cima; abre: 0 fechada, 1 aberta; tilt: corpo deitado (graus); y: altura; olho: abertura; gira: cabeça; pe: garras à frente
REST = dict(asa=0., abre=0., tilt=0., y=0., x=0., olho=1., gira=0., pe=0., ph=0., amassa=0., tonto=0.)


def asa(t, o, frente):
    """Asa em três fileiras; as penas longas abrem em leque, com a ponta para trás."""
    T = PENA if frente else ESCURA
    a, k = o['asa'], o['abre']
    sx, sy = (-12, -64) if frente else (16, -66)
    J = lambda q: place(q, o['x'], o['y'], 0)
    base = np.array(place([(sx, sy + 40)], 0, -40, o['tilt'])[0])
    if k < .12:                                                              # recolhida: uma folha dobrada ao lado do corpo
        if frente:
            m = t.blob(spline(J(place([(8, -28), (-14, -22), (-30, 6), (-38, 36), (-20, 30), (-2, 18), (10, -4)], base[0], base[1] + 8, o['tilt'])), 6), T, 12)
            for i in range(4):
                t.line(spline(J(place([(0 - i * 5, -14 + i * 8), (-12 - i * 4, 4 + i * 6), (-24 - i * 2, 16 + i * 5)], base[0], base[1] + 8, o['tilt'])), 4, False), T[1 if i % 2 else 5], m)
        return
    lado = -1 if frente else 1
    L = 92 * (.55 + .45 * k)
    ang = -10 - 62 * a                                                       # 1: bem no alto; -1: varrendo o chão
    n = 9
    for i in range(n):                                                       # penas longas
        u = i / (n - 1)
        g = math.radians(180 + (ang * -1) * (1 - .25 * u) - 62 * u * k * (1 if a > -.4 else .8)) if frente else math.radians(-ang * -1 * (1 - .25 * u) + 62 * u * k * -1 * (1 if a > -.4 else .8) + 0)
        l = L * (1 - .52 * u ** 1.4)
        r0 = base + np.array((lado * 5 * u * 3, 7 * u))
        p = r0 + np.array((cos(g) * l, sin(g) * l * .92))
        d = (p - r0) / (np.hypot(*(p - r0)) or 1)
        q = np.array((-d[1], d[0]))
        w = 9 - 2 * u
        P = [r0 - q * w * .5, r0 + d * l * .5 - q * w, p - d * 6 - q * w * .8, p, p - d * 5 + q * w * .7, r0 + d * l * .5 + q * w, r0 + q * w * .5]
        m = t.blob(spline(J([tuple(v) for v in P]), 5), T, 6, bias=.05 - .1 * u)
        t.line(J([tuple(r0 + d * l * .2), tuple(p - d * 5)]), T[1], m)
        for s in (.45, .62, .78):                                            # barras escuras: linhas de um texto
            c = r0 + d * l * s
            t.line(J([tuple(c - q * w * .7), tuple(c + q * w * .6)]), T[1 if s != .62 else 2], m)
    g = math.radians(180 + ang * -1 - 8) if frente else math.radians(ang + 8)
    e = np.array((cos(g), sin(g) * .92))
    q = np.array((-e[1], e[0])) * (1 if frente else -1)
    P = [base - q * 10, base + e * L * .36 - q * 11, base + e * L * .58 - q * 4, base + e * L * .5 + q * 9, base + e * L * .2 + q * 16, base + q * 13]
    m = t.blob(spline(J([tuple(v) for v in P]), 6), T, 10, bias=.08)
    for i in range(5):
        c = base + e * L * (.12 + i * .09)
        t.line(spline(J([tuple(c - q * 5), tuple(c + e * 3), tuple(c + q * 7)]), 4, False), T[4 if i % 2 else 2], m)


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    f = 1 - .3 * o['amassa']
    C = lambda q: place([(x * (2 - f), y * f) for x, y in place(q, 0, -40, o['tilt'])], o['x'], o['y'])
    asa(t, o, False)
    # rabo: um leque curto, como as folhas de um livro
    for i in range(4):
        m = t.blob(spline(C([(-10 + i * 3, 26), (-34 + i * 4, 40 + i * 4), (-42 + i * 8, 52 + i * 3), (-28 + i * 6, 52 + i), (0 + i * 2, 32)]), 5), ESCURA if i % 2 else PENA[:5], 6)
    # pés
    for s in (-1, 1):
        x = 6 * s
        if o['pe'] > .3:
            a = C([(x, 26)])[0]
            b = C([(x + 26 * o['pe'], 40 - 4 * s)])[0]
            t.tube([a, b], 4.4, 3, PENA[2:5], smooth=False)
            for j in (-1, 0, 1):
                t.line([b, (b[0] + 9, b[1] + 5 * j + 2)], GARRA[2])
                t.line([(b[0] + 1, b[1] + 1), (b[0] + 9, b[1] + 5 * j + 3)], GARRA[0])
        elif o['y'] > -8:
            a = C([(x, 30)])[0]
            t.tube([a, (a[0] + 1, o['y'] - 1)], 4, 3.2, PENA[2:5], smooth=False)
            for j in (-1, 0, 1):
                t.line([(a[0] + 1, o['y'] - 2), (a[0] + 5 + 3 * j, o['y'] + 2 - abs(j))], GARRA[1 if j else 2])
    # corpo: gota, peito claro com linhas de escrita
    m = t.blob(spline(C([(-2, -34), (-27, -20), (-34, 6), (-25, 30), (0, 39), (24, 30), (32, 6), (26, -20)]), 6), PENA, 20)
    b = t.blob(spline(C([(6, -22), (-12, 0), (-10, 22), (6, 34), (21, 26), (28, 6), (22, -14)]), 6), PENA[2:], 13, bias=.06, ink=None)
    for j in range(5):
        y = -8 + j * 8
        for i in range(3):
            if rnd(i, j, 4) > .22:
                x = -7 + i * 10 + (j % 2) * 3
                t.line(C([(x, y), (x + 2.5, y + 2), (x + 5, y)]), PENA[1], b)
    asa(t, o, True)
    # cabeça: disco claro com dois mostradores
    g = o['gira']
    hx, hy = C([(7, -35)])[0]
    K = lambda q: place([(x * (1 - abs(g) * .22) + g * 6 * (1 - (x / 34) ** 2), y) for x, y in q], hx, hy, o['tilt'] * .35 + 10 * o['tonto'] * sin(o['ph'] * 6.28))
    t.blob(spline(K([(-27, 18), (-36, 2), (-35, -14), (-36, -29), (-22, -26), (-2, -29), (18, -26), (32, -30), (32, -14), (33, 2), (25, 18), (0, 27)]), 6), PENA, 18, bias=.02)
    for s in (-1, 1):
        t.line(K([(s * 16, -23), (s * 30 - (3 if s < 0 else 0), -28)]), PENA[5])
    m = t.blob(spline(K([(0, 22), (-16, 20), (-30, 5), (-27, -14), (-11, -20), (0, -11), (12, -20), (27, -14), (30, 5), (17, 20)]), 6), CARA, 15, bias=.1, ink=PENA[1])
    for i in range(13):                                                      # raios do disco
        a = pi * (.1 + i / 12 * 1.8) + pi / 2
        t.line(K([(cos(a) * 20, sin(a) * 15 + 1), (cos(a) * 26, sin(a) * 18 + 1)]), CARA[1], m)
    for s in (-1, 1):
        c = K([(s * 13 + 1, 0)])[0]
        ab = o['olho']
        if o['tonto']:
            for u in range(14):
                a = u * .8 + o['ph'] * 6
                r = 1 + u * .6
                t.blob([(c[0] + cos(a) * r - 1, c[1] + sin(a) * r - 1), (c[0] + cos(a) * r + 1.4, c[1] + sin(a) * r - 1), (c[0] + cos(a) * r + 1.4, c[1] + sin(a) * r + 1.4), (c[0] + cos(a) * r - 1, c[1] + sin(a) * r + 1.4)], OLHO[:2], 1, ink=None)
            continue
        if ab < .25:
            t.line(spline([(c[0] - 7, c[1]), (c[0], c[1] + 3), (c[0] + 7, c[1])], 4, False), PENA[1])
            continue
        r = 8.6
        t.flat([(c[0] + x, c[1] + y * ab) for x, y in ell(r + 1.8, r + 1.8)], PENA[0])
        t.flat([(c[0] + x, c[1] + y * ab) for x, y in ell(r, r)], OLHO[2])
        t.flat([(c[0] + x - .8, c[1] - 1 + y * ab) for x, y in ell(r - 2.6, r - 2.8)], OLHO[3])
        for u in range(12):                                                  # marcas das horas
            a = u / 12 * 2 * pi
            if ab > .7:
                t.set(c[0] + cos(a) * (r - 1.4), c[1] + sin(a) * (r - 1.4), OLHO[0])
        t.line([c, (c[0], c[1] - 6 * ab)], OLHO[0])                          # ponteiros: duas horas
        t.line([(c[0] + 1, c[1]), (c[0] + 1, c[1] - 5 * ab)], OLHO[0])
        t.line([c, (c[0] + 4.4, c[1] - 2.6 * ab)], OLHO[0])
        t.set(c[0] - 4, c[1] - 4 * ab, OLHO[4])
        t.set(c[0] - 3, c[1] - 4 * ab, OLHO[4])
        t.line(K([(s * 4 + 1, -10 + 4 * (1 - ab)), (s * 23 + 1, -14 + 3 * (1 - ab))]), PENA[1])
    # bico amarrado
    t.blob(K([(-3, 4), (5, 4), (3, 13), (1, 15), (-1, 13)]), GARRA[:], 3)
    t.blob(spline(K([(-15, 13), (0, 9), (16, 13), (16, 16), (0, 13), (-15, 16)]), 4), FITA, 3)
    w = o['ph'] * 2 * pi
    for s, l in ((-1, 15), (1, 19)):
        t.tube(K([(1, 12), (1 + s * 5, 18), (2 + s * 9 + 2 * sin(w + s), 12 + l)]), 2.4, 1.6, FITA, smooth=False)
    t.blob(K([(-3, 9), (4, 9), (4, 14), (-3, 14)]), FITA[1:], 2)
    return t.image()


def mix(a, b, k):
    A, B = {**REST, **a}, {**REST, **b}
    return {q: v + (B[q] - v) * k for q, v in A.items()}


suave = lambda k: k * k * (3 - 2 * k)
tween = lambda *ks: [mix(a, b, suave((i + 1) / n)) for a, b, n in ks for i in range(n)]
VOO = dict(abre=1., y=-26, tilt=18.)
MIRA = dict(abre=1., asa=.85, y=-28, tilt=-14., olho=1.15)
BOTE = dict(abre=.8, asa=.55, y=-14, tilt=42., pe=1., olho=1.1)
CHAO = dict(amassa=.5, olho=.55, abre=.3, asa=-.8)


def clips():
    S = lambda i, n: sin(i / n * 2 * pi)
    P = lambda q: [dict(v, ph=(i / len(q)) % 1) for i, v in enumerate(q)]
    c = {}
    c['idle'] = P([dict(amassa=.06 + .06 * S(i, 12), gira=[0, 0, 0, .3, .7, 1, 1, .8, .4, 0, 0, 0][i], olho=1 if i != 9 else .1) for i in range(12)])
    c['voa'] = P([dict(VOO, asa=.92 * cos(i / 12 * 2 * pi), y=-26 + 7 * S(i, 12), abre=1 - .22 * max(0, -sin(i / 12 * 2 * pi + .4)), tilt=18 + 3 * S(i, 12)) for i in range(12)])
    c['mira'] = P(tween((dict(VOO, asa=.2), MIRA, 5)) + [dict(MIRA, asa=.85 - .3 * abs(S(i, 6)), y=-28 + 2 * S(i, 6)) for i in range(5)])
    c['rasante'] = P(tween((MIRA, BOTE, 3)) + [dict(BOTE, asa=.55 + .06 * S(i, 3)) for i in range(3)] + tween((BOTE, dict(abre=1., asa=.9, y=-6, tilt=-10., pe=.6), 3)))
    c['pousa'] = P(tween((dict(abre=1., asa=.9, y=-6, tilt=-10., pe=.6), dict(CHAO, amassa=.8, abre=.7, asa=-.2), 3), (dict(CHAO, amassa=.8, abre=.7, asa=-.2), CHAO, 3)))
    c['chao'] = P([dict(CHAO, amassa=.45 + .14 * S(i, 8), asa=-.8 + .08 * S(i, 8), olho=.55 + .1 * S(i, 8)) for i in range(8)])
    c['levanta'] = P(tween((CHAO, dict(amassa=.9, abre=.8, asa=.8), 3), (dict(amassa=.9, abre=.8, asa=.8), dict(abre=1., asa=-.7, y=-14), 2), (dict(abre=1., asa=-.7, y=-14), dict(VOO, asa=.9), 3)))
    c['stagger'] = P([dict(tonto=1, amassa=.4, abre=.5, asa=-.4 + .35 * S(i, 8), tilt=-8 + 6 * S(i, 8)) for i in range(8)])
    c['dying'] = P(tween((dict(tonto=1, abre=.6, asa=.3, tilt=-14), dict(olho=.1, abre=.9, asa=.2, tilt=-50, y=2, amassa=.2), 4), (dict(olho=.1, abre=.9, asa=.2, tilt=-50, y=2, amassa=.2), dict(olho=.1, abre=1., asa=-.55, tilt=-78, y=16, amassa=.5), 5)))
    return c


def quadro(o):
    return kit.menor(draw(o), SCALE)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    c = clips()
    if len(sys.argv) > 1:
        prova(sys.argv[1], [c['idle'][0], c['idle'][5], c['voa'][0], c['voa'][3], c['voa'][6], c['voa'][9], c['mira'][6], c['rasante'][3], c['pousa'][1], c['chao'][0], c['levanta'][2], c['levanta'][4], c['stagger'][1], c['dying'][3], c['dying'][8]], quadro, 5, 3, (24, 28, 48, 255))
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/coruja.png'), c, quadro, 12, (W, AX, AY, SCALE))

# Carneiro-Avalanche: mini-chefe da Vila Soterrada (Capítulo IV). A neve que caiu sobre a vila nunca mais saiu do lombo dele, e o que
# ela arrancou continua preso na lã: uma lanterna acesa no chifre e uma tabuleta de rua. Pintado de perfil, olhando para a direita, e
# espelhado na folha, porque os mini-chefes olham para a esquerda.
#   python carneiro.py            → dist/isometrico/assets/carneiro.png
#   python carneiro.py prova.png  → folha de prova das poses
import math, os, sys
import numpy as np
from PIL import Image
from pintura import *
import ermitao as kit
from cerval import ik

W, H, AX, AY = 330, 290, 158, 246
EK = .46
LA = ramp('121a30 1f2d4a 32496b 50708f 7d9fb2 b2cfd6 e4f3f2')
LAF = ramp('0e1426 18233c 263957 3a5676 58788f')
PELE = ramp('0d0c16 1b1826 2d2839 463f52 686074 948c98')
GELO = ramp('0d1f40 1a4272 2c70a6 55a8d0 9fdcec f2fdff')
CASCO = ramp('0c0e18 1c2030 343c50 5a667c 8e9cac')
MAD = ramp('1a1216 34242a 57403a 846450 b0906c')
FERRO = ramp('0e1018 232836 454e60 77849a')
LUZ = ramp('8a3c14 e08a2c ffc860 fff2c0')
FURIA = ramp('1a4a80 2f9ce0 8ce0ff ffffff')
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=22: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
REST = dict(ch=(34, -74), hp=(-40, -70), head=(80, -90), tilt=14., f0=(48, 0), f1=(28, -6), b0=(-46, 0), b1=(-26, -6), puff=1., jaw=0.,
            lid=0., fury=0, dizzy=0, ph=0., swing=0., luz=1., neve=0., bola=0., gira=0., pende=1., solta=0.)


def perna(t, a, b, T, tras):
    """Pata curta e grossa: a lã cobre o alto, embaixo é pele escura e casco de pedra."""
    w = (b[0] - 1, b[1] - 9)
    k = ik(a, w, 27, 27, 1 if tras else -1)
    t.tube([a, ((a[0] + k[0]) / 2, (a[1] + k[1]) / 2), k], 12, 7, T)
    t.tube([k, w], 6.4, 5, T, smooth=False)
    t.blob([(w[0] - 7, w[1] - 4), (w[0] + 7, w[1] - 4), (w[0] + 8, w[1] + 3), (w[0], w[1] + 5), (w[0] - 8, w[1] + 3)], LA[2:6], 4)   # tufo no tornozelo
    c = t.blob([(b[0] - 7, b[1] - 8), (b[0] + 5, b[1] - 8), (b[0] + 9, b[1]), (b[0] - 7, b[1])], CASCO, 4)
    t.line([(b[0] + 1, b[1] - 7), (b[0] + 2, b[1])], CASCO[0], c)


def floco(t, x, y, r, T, seed, a=0., bias=0.):
    """Mecha redonda de lã: uma onda por dentro e a neve presa por cima."""
    P = [(x + cos(e) * r * (1 + .1 * sin(e * 3 + seed)), y + sin(e) * r * .92 * (1 + .1 * cos(e * 4 + seed * 2))) for e in np.linspace(0, 2 * pi, 18, endpoint=False)]
    m = t.blob(P, T, r * .8, bias=bias, ink=T[0])
    L = [(x + cos(e) * r * k + a, y + sin(e) * r * k * .8) for e, k in ((2.6 + seed, .62), (3.7 + seed, .5), (4.9 + seed, .38), (6.2 + seed, .2))]
    t.line(spline(L, 5, False), T[1], m)


def chifre(t, x, y, tilt, longe, s=1.):
    """Espiral de gelo: nasce na testa, sobe, dá a volta por trás da orelha, passa por baixo e aponta para a frente."""
    G = GELO[:4] if longe else GELO
    N = 60
    P = []
    for e in np.linspace(0, 1, N):
        an = math.radians(-48 - 455 * e)
        r = (31 - 20.5 * e ** .85) * s
        P.append((cos(an) * r - 24 * s, sin(an) * r + 17 * s))
    P = place(P, x, y, tilt)
    d = np.gradient(P, axis=0)
    n = np.stack([-d[:, 1], d[:, 0]], 1) / (np.hypot(d[:, 0], d[:, 1])[:, None] + 1e-6)
    r = np.array([(9.6 * (1 - e) ** .8 + 1.5) * s for e in np.linspace(0, 1, N)])[:, None]
    for i0, i1 in ((38, N), (18, 40), (0, 20)):                    # da ponta para a base: cada trecho cobre a emenda do anterior
        k = slice(i0, i1)
        m = t.blob(np.concatenate([P[k] + n[k] * r[k], (P[k] - n[k] * r[k])[::-1]]), G, 8 * s, bias=.02, ink=GELO[0])
        for i in range(i0 + 1, i1 - 1, 3):                         # anéis de crescimento, curtos, só na metade de fora
            f = -1 if n[i] @ (P[i] - P.mean(0)) < 0 else 1
            t.line([tuple(P[i] + f * n[i] * r[i]), tuple(P[i] + f * n[i] * r[i] * -.15 + d[i] * .7)], G[1], m)
        if not longe:
            for i in range(i0 + 2, i1 - 1):
                c = P[i] + (-.30, -.52) * r[i]
                if i % 3:
                    t.set(*c, G[5 if i < 30 else 4])
    return P


def lanterna(t, x, y, o):
    a = o['swing']
    P = lambda q: place(q, x, y, a)
    t.line([tuple(p) for p in P([(0, 0), (0, 9)])], FERRO[2])
    if y + 34 > 4:
        return
    on = o['luz'] > .3
    t.blob(P([(-6, 9), (6, 9), (8, 14), (-8, 14)]), FERRO, 3)
    m = t.flat(P([(-6, 14), (6, 14), (7, 27), (-7, 27)]), LUZ[1] if on else FERRO[1], INK)
    if on:
        t.flat(P([(-3, 17), (3, 17), (4, 26), (-4, 26)]), LUZ[2])
        t.flat(P([(-1, 19), (2, 19), (2, 25), (-1, 25)]), LUZ[3])
    t.line(P([(0, 14), (0, 27)]), FERRO[1], None if not on else m & (t.rgb[..., 0] < 250))
    t.blob(P([(-8, 27), (8, 27), (7, 31), (-7, 31)]), FERRO, 3)


def cabeca(t, o):
    x, y = o['head']
    a = o['tilt']
    P = lambda q: place(q, x, y, a, 1.24)
    chifre(t, *P([(4, -12)])[0], a * .7 - 6, True, .95)
    t.blob(P([(-6, -4), (-24, -4), (-34, 4), (-24, 8), (-6, 6)]), PELE[:5], 4)                  # orelha de lá, caída
    j = o['jaw']
    if j > .05:
        t.blob(P([(4, 12), (26, 22 + 4 * j), (22, 28 + 9 * j), (4, 22 + 5 * j)]), PELE[:4], 5)
        t.flat(P([(8, 15), (27, 21), (23, 24 + 6 * j)]), (52, 20, 34))
        t.line(P([(14, 24 + 5 * j), (21, 25 + 6 * j)]), LA[5])
    m = t.blob(spline(P([(-16, -10), (-2, -17), (12, -12), (26, 4), (33, 17), (28, 25), (15, 24), (0, 19), (-14, 12)]), 5), PELE, 10, bias=.09)
    t.line(spline(P([(-2, -14), (11, -9), (24, 6), (31, 17)]), 5, False), PELE[5], m)            # luar no perfil
    t.line(P([(15, 22), (24, 21), (30, 22)]), PELE[0], m)
    t.dots(P([(29, 16), (30, 17), (28, 17)]), PELE[0])
    for q in ([(4, 10), (12, 15), (20, 16)], [(-8, 3), (0, 9)]):                                 # rugas
        t.line(P(q), PELE[1], m)
    # olho: brasa fria, sem pupila; em fúria, transborda
    e = P([(7, -1)])[0]
    if o['dizzy']:
        t.line(P([(3, -4), (11, 2)]), LA[5], m)
        t.line(P([(3, 2), (11, -4)]), LA[5], m)
    elif o['lid'] > .6:
        t.line(P([(2, -1), (7, 2), (12, 1)]), PELE[0], m)
        t.line(P([(2, 0), (7, 3), (12, 2)]), PELE[4], m)
    else:
        t.flat(P([(1, -5), (12, -3), (13, 3), (4, 4)]), PELE[0])
        t.flat(P([(2, -3 + 2 * o['lid']), (11, -2 + 2 * o['lid']), (11, 2), (5, 3)]), FURIA[1 if not o['fury'] else 2])
        t.flat(P([(5, -1), (10, -1), (9, 2), (6, 2)]), FURIA[3])
        if o['fury']:
            for i in range(9):
                k = i / 9
                t.set(e[0] - 4 - k * 17, e[1] - 4 - 6 * k + 2 * sin(k * 8 + o['ph'] * 6.28), FURIA[2 if k < .4 else 1])
    t.line(P([(0, -8), (13, -5)]), PELE[0])                                                      # testa carregada
    # topete de lã e neve entre os chifres
    for i, (u, v, r) in enumerate(((-14, -13, 10), (-4, -20, 9.5), (6, -16, 7))):
        floco(t, *P([(u, v)])[0], r, LA, i + 3)
    # barbicha de sincelos
    for i in range(4):
        u = 2 + i * 5
        L = (17, 23, 16, 9)[i]
        q = P([(u - 2.6, 19), (u + 2.6, 20)])
        t.flat([tuple(q[0]), tuple(q[1]), ((q[0][0] + q[1][0]) / 2 + 1.5 * sin(o['ph'] * 6.28 + i), q[1][1] + L)], GELO[3], GELO[0])
        t.line([(q[0][0] + 1.5, q[0][1] + 2), ((q[0][0] + q[1][0]) / 2, q[1][1] + L - 5)], GELO[5])
    h = chifre(t, *P([(-6, -10)])[0], a * .7, False)
    if o['pende'] > .5:
        lanterna(t, h[27][0], h[27][1] + 8, o)


def corpo(t, o):
    ch, hp = np.array(o['ch'], float), np.array(o['hp'], float)
    p, w = o['puff'], o['ph'] * 2 * pi
    eixo = lambda k: hp + (ch - hp) * k
    d = (ch - hp) / np.hypot(*(ch - hp))
    n = np.array([d[1], -d[0]])                                   # para cima do dorso
    if n[1] > 0:
        n = -n
    Q = lambda k, h: tuple(eixo(k) + n * h * p)
    t.blob(spline([Q(-.36, 4), Q(-.3, 34), (Q(.1, 46)), Q(.72, 60), Q(1.12, 48), Q(1.32, 14), Q(1.26, -22), Q(.7, -32), Q(.1, -31), Q(-.3, -22)], 6), LA[:5], 26)
    # sincelos na barriga
    for i in range(9):
        x, y = Q(-.12 + i * .15, -29)
        L = 8 + 13 * rnd(i, 5)
        t.flat([(x - 3, y - 2), (x + 3, y - 2), (x + sin(w + i) * 1.4, y + L)], GELO[2 + i % 2], GELO[0])
        t.line([(x - 1, y), (x, y + L - 5)], GELO[4])
    fila = [(-22, 9, 9.5, LA[:5], -.06), (-8, 9, 11.5, LA[:6], -.05), (8, 9, 12.5, LA[:6], 0.), (24, 9, 12.5, LA, .0), (38, 7, 12, LA, .07)]
    for j, (h, q, r, T, b) in enumerate(fila):
        for i in range(q):
            L = (.62, .74, .77, .68, .5)[j]
            k = .5 - L + 2 * L * (i + (j % 2) * .3) / (q - .7) + .03 * sin(i * 2.3 + j)
            curva = (15 * math.exp(-((k - .84) / .34) ** 2) * max(0, h + 8) / 46 - 34 * abs(k - .56) ** 2.6 * (1.5 if h > 0 else -.45))
            f = 1 + .05 * sin(w - i * .9 - j)
            x, y = Q(k, (h + curva) * f)
            sk = o['solta'] * sin(w * 2 + i * 1.7) * 5
            floco(t, x + sk, y, r * p * (.82 + .42 * rnd(i, j)) * (1.12 if o['solta'] else 1), T, i * 1.3 + j, bias=b)
    # a tabuleta da rua que veio junto
    if o['neve'] < .6:
        x, y = Q(.12, 27)
        S = lambda q: place(q, x, y, -18 + 3 * sin(w))
        t.tube([tuple(v) for v in S([(2, 22), (0, -22)])], 2.6, 2.6, MAD, smooth=False)
        m = t.blob(S([(-24, -30), (18, -30), (27, -22), (18, -14), (-24, -14)]), MAD[1:], 5)
        for u in (-17, -9, -1, 7):
            t.line(S([(u, -25), (u + 4, -25)]), MAD[0], m)
        t.line(S([(-17, -20), (6, -20)]), MAD[0], m)
        for i in range(4):
            floco(t, *S([(-18 + i * 11, -31)])[0], 5 - i % 2, LA[2:], i)
        floco(t, *S([(0, 17)])[0], 12, LA, 2, bias=.04)
        floco(t, *S([(-15, 22)])[0], 11, LA, 4, bias=.02)
        floco(t, *S([(15, 20)])[0], 11, LA, 5, bias=.02)
    return Q


def monte(t, k, o):
    """Neve que o cobre enquanto dorme: placas empilhadas pelo vento, com a beira quebrada e o escuro da lã por baixo."""
    def placa(cx, y, w, h, seed, T, b=0.):
        A = [(cx - w, y)]
        for i in range(1, 9):
            u = i / 9
            A.append((cx - w + 2 * w * u, y - h * sin(pi * u) ** .62 * (.9 + .2 * rnd(i, seed))))
        A.append((cx + w, y))
        for i in range(9, 0, -1):                                  # a beira de baixo cai em línguas
            u = i / 10
            A.append((cx - w + 2 * w * u, y + 3 + (9 if i % 2 else 2) * (.5 + rnd(i, seed, 3))))
        return t.blob(spline([(x, v * k) for x, v in A], 5), T, 15, bias=b, ink=LA[0])
    placa(4, -6, 116, 40, 1, LA[1:6], -.06)
    placa(-28, -22, 84, 38, 2, LA[1:], -.03)
    placa(26, -40, 72, 34, 3, LA[1:], .02)
    m = placa(6, -58, 50, 26, 4, LA[2:], .04)
    for i in range(16):                                            # torrões que rolaram
        x = -108 + 216 * rnd(i, 7)
        r = 3 + 5 * rnd(i, 8)
        t.blob(place(ell(r * 1.3, r, 12), x, (6 - 3 * rnd(i, 9))), LA[2:], r, ink=LA[0])
    return m


def bola(t, o):
    """Enrolado em neve: rola inteiro. gira, em graus."""
    r = 62 * o['bola'] + 14
    g = o['gira']
    c = (0, -r + 2)
    m = t.blob(spline([(c[0] + cos(e) * r * (1 + .035 * sin(e * 5 + g * .017)), c[1] + sin(e) * r * (1 + .03 * cos(e * 4))) for e in np.linspace(0, 2 * pi, 22, endpoint=False)], 4), LA, r * .7, bias=.02)
    R = lambda a, k: (c[0] + cos(math.radians(a + g)) * r * k, c[1] + sin(math.radians(a + g)) * r * k)
    for i in range(5):                                            # voltas de neve compactada
        t.line(spline([R(i * 72 + v * 26, .3 + v * .15) for v in range(5)], 5, False), LA[2 + i % 2], m)
    for i in range(16):
        a, k = i * 137.5, .28 + .6 * ((i * .618) % 1)
        t.dots([R(a, k), R(a + 2, k)], LA[6 if i % 3 else 1])
    for a, k in ((20, .62), (200, .7)):                            # a ponta dos chifres aparece na neve
        x, y = R(a, k)
        P = place([(-9, 6), (0, -13), (9, 6)], x, y, a + g + 90)
        t.blob(P, GELO[1:], 5, ink=GELO[0])
    S = lambda q: place(q, *R(110, .66), g + 110)
    t.blob(S([(-15, -5), (13, -5), (18, 0), (13, 5), (-15, 5)]), MAD[1:], 4)
    x, y = R(290, .6)
    t.flat(place(ell(6, 6, 12), x, y), LUZ[1], FERRO[0])
    t.flat(place(ell(3, 3, 10), x, y), LUZ[3])
    for i in range(7):
        a = 25 + i * 21
        t.blob(place(ell(8, 6, 12), cos(math.radians(a)) * r, c[1] + sin(math.radians(a)) * r - 1), LA[1:6], 5)


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    if o['bola'] > .55:
        bola(t, o)
        return t.image()
    ch, hp = o['ch'], o['hp']
    if o['neve'] < .7:
        perna(t, (ch[0] + 2, ch[1] + 20), o['f1'], PELE[:4], False)
        perna(t, (hp[0] + 6, hp[1] + 20), o['b1'], PELE[:4], True)
        perna(t, (hp[0] - 4, hp[1] + 20), o['b0'], PELE, True)
        perna(t, (ch[0] + 12, ch[1] + 20), o['f0'], PELE, False)
    # rabo curto
    floco(t, hp[0] - 25, hp[1] - 9 + 2 * sin(o['ph'] * 6.28), 10, LA[:5], 1)
    corpo(t, o)
    if o['bola'] > 0:                                             # começo do enrolar: a neve sobe pelo corpo
        monte(t, .5 + o['bola'], o)
    if o['neve'] > 0:
        monte(t, o['neve'], o)
    # pescoço e gola de lã
    hd = o['head']
    for k, r in ((.0, 20), (.35, 18), (.68, 15)):
        x, y = ch[0] + 22 + (hd[0] - 12 - ch[0] - 22) * k, ch[1] - 6 + (hd[1] + 4 - ch[1] + 6) * k
        floco(t, x, y, r * o['puff'], LA, k * 9, bias=.02)
    cabeca(t, o)
    if o['neve'] > .5:                                            # dormindo, só o focinho e o chifre ficam de fora
        for i, (x, y, r) in enumerate(((44, -14, 17), (64, -6, 13), (88, -3, 13), (112, 0, 9), (24, -8, 15))):
            t.blob(place(ell(r * 1.25, r * .8), x, y), LA[2:], r * .7, bias=.03, ink=LA[1])
    return t.image()


def mixv(a, b, k):
    return tuple(x + (y - x) * k for x, y in zip(a, b)) if isinstance(a, tuple) else a + (b - a) * k


def mix(a, b, k, suave=True):
    k = k * k * (3 - 2 * k) if suave else k
    A, B = {**REST, **a}, {**REST, **b}
    return {q: (B[q] if k > .5 else v) if q in ('fury', 'dizzy', 'pende') else mixv(v, B[q], k) for q, v in A.items()}


tween = lambda *ks: [mix(a, b, (i + 1) / n) for a, b, n in ks for i in range(n)]


def add(o, **d):
    o = {**REST, **o}
    return {**o, **{k: (tuple(x + y for x, y in zip(o[k], v)) if isinstance(v, tuple) else o[k] + v) for k, v in d.items()}}


def loop(n, amp=1., **base):
    out = []
    for i in range(n):
        a = i / n * 2 * pi
        out.append(add(base, ch=(0, 1.8 * amp * sin(a)), hp=(0, 1.3 * amp * sin(a - .5)), head=(1.2 * amp * sin(a - .8), 2.6 * amp * sin(a - .7)), tilt=2 * amp * sin(a - 1), swing=8 * amp * sin(a - 1.4), puff=.012 * amp * sin(a), ph=i / n))
    return out


SLEEP = dict(ch=(30, -34), hp=(-40, -32), head=(86, -22), tilt=16., neve=1., lid=1., f0=(56, 0), f1=(40, -2), b0=(-30, 0), b1=(-20, -2), swing=0.)
LOW = dict(ch=(32, -62), hp=(-42, -72), head=(84, -56), tilt=44., f0=(38, 0), f1=(22, -6))
PAW = dict(LOW, f0=(58, -14))
BUTT = dict(ch=(40, -72), hp=(-38, -74), head=(98, -72), tilt=52., f0=(26, -4), f1=(52, 0), b0=(-66, 0), b1=(-54, -6), swing=-40.)
TOSS = dict(ch=(34, -82), hp=(-40, -64), head=(82, -124), tilt=-34., jaw=.5, f0=(52, -6), swing=46.)
REAR = dict(ch=(12, -108), hp=(-36, -62), head=(44, -146), tilt=-22., jaw=.8, f0=(60, -66), f1=(44, -52), b0=(-42, 0), b1=(-18, -5), swing=30.)
STOMP = dict(ch=(38, -62), hp=(-42, -78), head=(88, -70), tilt=30., f0=(56, 0), f1=(40, -4), puff=1.05, swing=-30.)
SHAKE = dict(ch=(32, -70), hp=(-40, -68), head=(76, -78), tilt=28., puff=1.1, solta=1., lid=.4)
BELLOW = dict(ch=(32, -80), hp=(-40, -68), head=(76, -122), tilt=-40., jaw=1., swing=14.)
TUCK = dict(ch=(22, -46), hp=(-28, -44), head=(56, -44), tilt=70., bola=.5, lid=1., f0=(34, 0), f1=(24, -2), b0=(-26, 0), b1=(-16, -2))
DIZZY = dict(ch=(32, -62), hp=(-42, -58), head=(82, -58), tilt=30., dizzy=1, jaw=.4, f0=(60, 0), f1=(26, -4), b0=(-58, 0), b1=(-22, -4))
HURT = dict(ch=(26, -76), hp=(-44, -66), head=(62, -108), tilt=-16., lid=1., jaw=.6, swing=40.)
FALL = dict(ch=(30, -36), hp=(-40, -34), head=(92, -18), tilt=22., lid=1., luz=0., f0=(66, 0), f1=(52, -3), b0=(-20, 0), b1=(-10, -3), swing=0., puff=.94)


def corre(n):
    out = []
    for i in range(n):
        a = i / n * 2 * pi
        o = add(LOW, ch=(2, 5 * cos(a)), hp=(0, 5 * cos(a + 1.8)), head=(4, 5 * cos(a - .4)), swing=26 * sin(a), ph=i / n)
        for k, ph, x in (('f0', 0, 46), ('f1', .7, 34), ('b0', 3.0, -44), ('b1', 3.7, -32)):
            q = a + ph
            o[k] = (x + 30 * cos(q), -max(0, sin(q)) * 22)
        out.append(o)
    return out


def clips():
    c = {}
    c['sleep'] = [add(SLEEP, neve=.022 * sin(i / 8 * 2 * pi), ph=i / 8) for i in range(8)]
    c['wake'] = tween((SLEEP, dict(SLEEP, neve=.86, lid=.3, head=(86, -40)), 3), (dict(SLEEP, neve=.6, lid=0., head=(84, -64)), dict(SHAKE, neve=0.), 3), (SHAKE, BELLOW, 3), (BELLOW, {}, 3))
    c['idle'] = loop(12)
    c['idle'][8] = dict(c['idle'][8], lid=1.)
    c['fury'] = loop(10, 1.7, fury=1, puff=1.05)
    c['paw'] = tween(({}, LOW, 3), (LOW, PAW, 1), (PAW, LOW, 1), (LOW, PAW, 1), (PAW, LOW, 1))
    c['run'] = corre(8)
    c['butt'] = [mix(LOW, BUTT, .7), BUTT, add(BUTT, head=(3, 2))]
    c['toss'] = tween((BUTT, TOSS, 2)) + [TOSS] + tween((TOSS, {}, 3))
    c['rear'] = tween(({}, LOW, 1), (LOW, REAR, 4)) + [add(REAR, head=(1, -2), f0=(2, -4))]
    c['stomp'] = [mix(REAR, STOMP, .6), STOMP, add(STOMP, ch=(0, 4), head=(2, 6))] + tween((STOMP, {}, 3))
    c['shake'] = [add(SHAKE, head=(5 * sin(i / 6 * 2 * pi), 3 * cos(i / 6 * 2 * pi)), tilt=13 * sin(i / 6 * 2 * pi), swing=50 * sin(i / 6 * 2 * pi), ph=i / 6) for i in range(6)]
    c['cast'] = tween(({}, LOW, 2), (LOW, BELLOW, 3))
    c['casting'] = loop(8, .8, **BELLOW)
    c['tuck'] = tween(({}, TUCK, 5))
    c['ball'] = [dict(bola=1., gira=i * 45.) for i in range(8)]
    c['open'] = tween((TUCK, SHAKE, 3), (SHAKE, {}, 3))
    c['stagger'] = loop(8, 1.7, **DIZZY)
    c['hurt'] = [HURT]
    c['dying'] = tween((DIZZY, TOSS, 3), (TOSS, dict(LOW, lid=1.), 3), (dict(LOW, lid=1.), FALL, 3)) + [add(FALL, head=(1, 2))]
    for k in c:
        for i, q in enumerate(c[k]):
            if not q.get('ph'):
                q['ph'] = (i * .17) % 1
    return c


def quadro(o):
    return kit.menor(draw(o), EK).transpose(Image.FLIP_LEFT_RIGHT)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    if len(sys.argv) > 1:
        c = clips()
        prova(sys.argv[1], [SLEEP, {}, dict(fury=1, puff=1.05), PAW, c['run'][1], c['run'][4], BUTT, TOSS, REAR, STOMP, SHAKE, BELLOW, TUCK, dict(bola=1., gira=20.), DIZZY, FALL], quadro, 4, 2, (24, 34, 50, 255))
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/carneiro.png'), clips(), quadro, 12, (W, AX, AY, EK), vira=True)

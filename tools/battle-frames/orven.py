# Orven, o Regente Vazio: chefe final (Capítulo V). Capuz violeta, cabelo de prata, manto em farrapos e uma coroa que é só o aro. Na segunda
# parte da luta o capuz se esvazia; na terceira ele é um homem de joelhos em volta de uma vela. Pintado olhando para a direita.
#   python orven.py            → dist/isometrico/assets/orven.png
#   python orven.py prova.png  → folha de prova das poses
import math, os, sys
import numpy as np
from pintura import *
import ermitao as kit
from cerval import ik

W, H, AX, AY = 640, 560, 300, 490
EK = .42
MANTO = ramp('0e0a1e 1c1338 302054 4c3280 7850b4 ac84e0')
FORRO = ramp('06040e 0c0818 161026 221836')
TUNICA = ramp('100e1e 1e1a34 302a4e 484070 6a6094')
PRATA = ramp('3a3658 6a668c a09cc0 d0cce4 f4f2ff')
PELE = ramp('3a2a4a 624a6a 947490 c4a4b0 e8d0d0 fff0ea')
OURO = ramp('3c2414 744c22 b0823a e0b860 fae8a4 fffdea')
VAZIO = ramp('030208 080614 120e26')
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=24: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
# m0/m1: mão de trás e da frente; a0/a1: para onde apontam. dedos: 1 abertos, 0 fechados. coroa: 1 na cabeça; cx/cy: deslocada. rach: rachada.
# vazio: o rosto some e o manto vira fumaça. boca: aberta. arr: manto arrastado para trás. abre: manto aberto pelos braços.
REST = dict(lean=0., alto=1., x=0., cab=0., m0=(-34, -112), m1=(44, -118), a0=70., a1=20., dedos=.3, dedos0=.3, coroa=1., cx=0., cy=0., cg=0., rach=0., vazio=0., boca=0., arr=0., abre=0., capuz=1., ph=0., joe=0., olho=1., curva=0., mj=0.)


def risco(t, pts, c, r=1.3, clip=None):
    p = np.array(pts, float)
    d = np.gradient(p, axis=0)
    n = np.stack([-d[:, 1], d[:, 0]], 1) / (np.hypot(d[:, 0], d[:, 1])[:, None] + 1e-6) * r
    m = t.mask(np.concatenate([p + n, (p - n)[::-1]]))
    t.put(m if clip is None else m & clip, c)


def mao(t, p, a, k, s=1., T=PELE, aneis=True):
    """Mão comprida de dedos separados; k abre os dedos."""
    P = lambda q: place(q, p[0], p[1], a, s)
    leque = [(-38, 20), (-13, 26), (10, 26), (34, 21)]
    pol = math.radians(-64 - 12 * k)
    t.tube(P([(1, -4), (9 * cos(pol), 11 * sin(pol)), (17 * cos(pol) + 3, 19 * sin(pol))]), 4., 2.8, T)
    for i, (g, l) in enumerate(leque):
        e = math.radians(g * (.25 + .85 * k) + 4)
        dobra = (1 - k) * 15
        a1, b1 = (l * .55 * cos(e), l * .55 * sin(e) + i * 2.4 - 3), (l * cos(e) - dobra * .5, l * sin(e) + i * 2.4 - 3 + dobra)
        t.tube(P([(3, i * 3.2 - 5), a1, b1]), 3.9, 2.7, T)
        t.dots(P([b1, (b1[0] + 1, b1[1])]), T[-1])
        if aneis and i in (1, 2):
            q = P([(l * .34 * cos(e), l * .34 * sin(e) + i * 2.6 - 4)])[0]
            t.blob(place(ell(3.4, 4.6, 12), q[0], q[1], a + g), OURO[1:], 4)
    t.blob(spline(P([(-9, -6), (1, -8), (7, -5), (7, 5), (0, 8), (-9, 6)]), 5), T, 8)


def braco(t, a, b, s, T, ang, w):
    """Manga larga e rasgada; o braço some dentro dela."""
    q = max(56., math.hypot(b[0] - a[0], b[1] - a[1]) / 1.93)                  # a manga estica junto: a mão nunca se solta do braço
    e = ik(np.array(a, float), np.array(b, float), q, q, s)
    e = np.asarray(e[0] if isinstance(e, tuple) and len(np.shape(e[0])) else e, float)
    b = np.array(b, float)
    d = b - e
    d = d / (np.hypot(*d) or 1)
    n = np.array((-d[1], d[0]))
    if n[1] < 0:
        n = -n
    t.tube([tuple(b - d * 26), tuple(b - d * 4)], 5.4, 4.2, PELE[:4], smooth=False)
    q = b - d * 17
    up = np.array(a, float)
    corpo = [tuple(up - n * 13 - d * 4), tuple(e - n * 11), tuple(q - n * 9), tuple(q + d * 4 + n * 2), tuple(q + n * 15 - d * 3)]
    cai = 34 + 5 * sin(w)                                                       # a manga pende abaixo do pulso, em pontas
    for i in range(5):
        g = 1 - i / 4
        z = q * g + e * (1 - g)
        corpo.append(tuple(z + n * 12 + np.array((sin(w + i) * 2, cai * (.55 + .5 * (i % 2)) * (1 - i * .13)))))
    corpo += [tuple(e + n * 16), tuple(up + n * 15)]
    t.tube([tuple(up), tuple(e), tuple(b - d * 20)], 15, 10, T)                 # o braço por dentro da manga, sempre preso ao ombro
    m = t.blob(spline(corpo, 4), T, 15)
    risco(t, [tuple(q - n * 8), tuple(q + d * 3 + n * 2), tuple(q + n * 14)], MANTO[5], 1.3)
    for i in range(2):
        risco(t, spline([tuple(e + n * (3 + 7 * i)), tuple((e + q) / 2 + n * (9 + 6 * i)), tuple(q + n * (8 + 5 * i) + np.array((0, 14)))], 5, False), MANTO[1 if i else 4], 1.2, m)


def coroa(t, o, hx, hy, frente):
    if o['coroa'] < .5:
        return
    x, y, g = hx - 4 + o['cx'], hy - 52 + o['cy'], o['cab'] * .5 - 7 + o['cg']
    arco = np.linspace(0, pi, 21) if frente else np.linspace(pi, 2 * pi, 21)
    pts = [(cos(e) * 41, sin(e) * 11) for e in arco]
    if o['rach'] > .3 and frente:                                              # racha: falta um pedaço do aro
        for a, b in ((0, 8), (11, 21)):
            t.tube(place(pts[a:b], x, y + (0 if a else 2 * o['rach']), g + (0 if a else 3)), 3.4, 3.4, OURO, smooth=False)
        return
    t.tube(place(pts, x, y, g), 3.4, 3.4, OURO[:5] if not frente else OURO, smooth=False)
    if frente:
        t.line(place([(cos(e) * 41, sin(e) * 11 - 1.6) for e in np.linspace(.5, 2.4, 14)], x, y, g), OURO[5])


def cabeca(t, o, hx, hy):
    a, w, V = o['cab'] + o['lean'] * 16, o['ph'] * 2 * pi, o['vazio']
    P = lambda q: place(q, hx, hy, a, 1.)
    # capuz: ponta alta para trás, beira rasgada
    m = t.blob(spline(P([(-10, -46), (-25, -33), (-35, -8), (-36, 22), (-24, 42), (8, 43), (26, 34), (31, 10), (27, -14), (15, -34), (2, -45)]), 6), MANTO, 24)
    risco(t, spline(P([(-12, -40), (-26, -20), (-30, 8), (-25, 34)]), 6, False), MANTO[4], 1.5, m)
    risco(t, spline(P([(-3, -42), (-14, -18), (-18, 12), (-12, 38)]), 6, False), MANTO[1], 1.5, m)
    dentro = spline(P([(4, -32), (-9, -16), (-12, 10), (-6, 30), (10, 36), (23, 26), (27, 6), (22, -14), (13, -28)]), 6)
    t.flat(dentro, FORRO[0])
    clip = t.mask(dentro)
    if V < .6:
        r = t.blob(spline(P([(0, -12), (-3, 6), (2, 20), (11, 28), (19, 20), (23, 4), (20, -12)]), 6), PELE[:5], 15, ink=None) & clip
        t.put(t.mask(spline(P([(-9, -30), (-5, 4), (8, -2), (15, 3), (25, -3), (26, -30)]), 4)) & clip, FORRO[1])     # sombra do capuz sobre os olhos
        t.line(P([(15, 6), (18, 12), (14, 13)]), PELE[1], clip)
        if o['boca'] > .3:
            t.flat(place(ell(3.4, 2 + 4 * o['boca'], 10), *P([(12, 20)])[0]), FORRO[0])
        else:
            risco(t, P([(8, 19.4), (12, 18.6), (17, 19.6)]), PELE[0], 1.2)
    else:                                                                       # ninguém: um céu fundo dentro do capuz
        t.put(clip, VAZIO[0])
        for i in range(16):
            x, y = -8 + 32 * rnd(i, 3), -26 + 56 * rnd(i, 7)
            q = P([(x, y + 2 * sin(w + i))])[0]
            if rnd(i, int(o['ph'] * 5)) > .25:
                t.dots([q] + ([(q[0] + 1, q[1])] if i % 3 == 0 else []), MANTO[5] if i % 3 else PRATA[4])
        t.put(t.mask(spline(P([(-4, 14), (4, 6 + 3 * sin(w)), (14, 13), (24, 8), (26, 34), (-6, 34)]), 5)) & clip, VAZIO[2])
    # cabelo comprido que sai do capuz dos dois lados do rosto
    fios = ((-9, 6, -11, 30, -15, 62, 4.4), (-7, 12, -7, 34, -6, 72, 3.8), (26, 8, 27, 30, 23, 58, 3.6), (24, 14, 25, 30, 30, 66, 3.))
    for i, (x0, y0, x1, y1, x2, y2, r) in enumerate(fios):
        s = sin(w + i * 1.1) * 2.6
        t.tube(P([(x0, y0), (x1, y1), (x2 + s - o['arr'] * .3, y2 * (1 - .25 * V)), (x2 + s * 1.8 + (4 if i % 2 else -4) - o['arr'] * .5, (y2 + 13) * (1 - .25 * V))]), r, 1., PRATA[1:] if i % 2 else PRATA[:4])
    risco(t, spline(P([(4, -34), (-10, -17), (-13.4, 10), (-7, 31), (9, 37.6)]), 6, False), MANTO[5], 1.4)
    risco(t, spline(P([(9, 37.6), (24, 28), (28.4, 6), (23, -15), (13, -29)]), 6, False), MANTO[3], 1.3)
    if o['olho'] > .4:
        for x, l, g in ((3.6, 9.4, 1), (18.6, 8.2, -1)):                        # dois rasgos brancos, sempre por cima do cabelo
            q = [(x - l, -1 - g * 2.4), (x - 1, -6.6), (x + l, -1 + g * 2.4), (x, 4.6)]
            t.flat(spline(P(q), 4), MANTO[3])
            t.flat(spline(P([(x + (a - x) * .74, -1 + (b + 1) * .74) for a, b in q]), 4), (255, 255, 255))


def saia(t, o, J, w):
    """O manto: não chega a tocar o chão e termina em línguas de pano."""
    V, ab, ar = o['vazio'], o['abre'], o['arr']
    def B(u, v):
        larg = 27 + (52 + 24 * ab) * v ** .9 + 5 * sin(v * 5 + w) * v
        q = J(u * larg, -176 + 166 * v)
        return q[0] - ar * v ** 1.7 + 3 * v * sin(w + v * 4 + u * 2), q[1]
    n = 15
    barra = []
    for i in range(n * 2 + 1):
        u = 1 - 2 * i / (n * 2)
        l = (.05 + .13 * rnd(i, 4)) if i % 2 else -.05 - .14 * rnd(i, 9) - .16 * V * rnd(i, 2)
        x, y = B(u * (1.04 if i % 2 else .98), 1. + l)
        barra.append((x - (ar * .12 if i % 2 else 0) + (3 * sin(w * 1 + i) if i % 2 else 0), min(4, y)))
    corpo = [B(-1, v) for v in np.linspace(0, .94, 9)] + barra[::-1] + [B(1, v) for v in np.linspace(.94, 0, 9)]
    m = t.blob(corpo, MANTO[:5], 34, bias=-.05)
    abre = [B(.12, .02), B(-.06 - .16 * ab, .5), B(-.22 - .2 * ab, 1.0), B(.1, .93), B(.34, 1.0), B(.58 + .16 * ab, .97), B(.4 + .1 * ab, .5), B(.34, .02)]
    z = t.mask(spline(abre, 5)) & m                                              # a túnica aparece na abertura da frente
    t.put(z, TUNICA[0])
    for i, (u, c) in enumerate(((-.02, 2), (.1, 1), (.22, 3), (.34, 2), (.44, 1))):
        risco(t, [B(u * (.7 + .6 * v), v) for v in np.linspace(.04, .98, 9)], TUNICA[c], 2.6 if i % 2 else 2., z)
    for v in (.3, .33):
        risco(t, [B(u, v + .02 * sin(u * 3)) for u in np.linspace(-.05, .5, 7)], OURO[2 if v < .32 else 1], 1.2, z)
    for (u0, u1, c, r) in ((-.05, -.26, 5, 1.7), (.4, .66, 4, 1.5)):               # as duas beiras acesas
        risco(t, [B(u0 + (u1 - u0) * v - .1 * ab * v, v) for v in np.linspace(.02, 1., 10)], MANTO[c], r, m)
    for i, u in enumerate((-.86, -.62, -.4, .74, .9)):                          # pregas
        risco(t, [B(u * (.8 + .22 * v), v) for v in np.linspace(.1, .98, 9)], MANTO[1 if i % 2 else 4], 1.5, m)
        risco(t, [B(u * (.8 + .22 * v) + .07, v) for v in np.linspace(.3, .98, 8)], MANTO[0], 1.4, m)
    for i in range(9):                                                          # rasgos de luz, como raios no pano
        u, v = -.9 + 1.7 * rnd(i, 5), .4 + .45 * rnd(i, 6)
        if -.3 < u < .55:
            continue
        x, y = B(u, v)
        risco(t, [(x, y), (x + 5, y + 9), (x + 2, y + 15), (x + 8, y + 25)], MANTO[5], 1.2, m)
    if V > .05:
        for i in range(int(26 * V)):                                            # o pano se solta em fumaça
            u, v = -1 + 2 * rnd(i, 11), .55 + .5 * rnd(i, 12)
            x, y = B(u, v)
            s = 2.4 + 5 * rnd(i, 13)
            t.flat(place(ell(s * 1.3, s, 9), x - 9 * rnd(i, 14) * sin(w + i), min(2, y + 6 * sin(w + i * 2))), MANTO[1 if i % 3 else 3])


def ombros(t, J, w, ab):
    m = t.blob(spline([J(-8, -196), J(-27, -186), J(-41 - 4 * ab, -166), J(-47 - 7 * ab, -138), J(-36, -131), J(-27, -142), J(-14, -133), J(-3, -146), J(9, -136), J(20, -146), J(31, -134), J(42 + 6 * ab, -142), J(37 + 4 * ab, -168), J(26, -186), J(10, -195)], 5), MANTO, 22)
    risco(t, spline([J(-26, -183), J(-37, -164), J(-41, -142)], 6, False), MANTO[5], 1.4, m)
    for x0, x1 in ((-14, -21), (16, 25)):
        risco(t, spline([J(x0, -188), J(x1, -164), J(x1 + (3 if x1 > 0 else -2), -140)], 6, False), MANTO[1], 1.5, m)
    risco(t, [J(-18, -170), J(-22, -160), J(-17, -154), J(-22, -141)], MANTO[5], 1.2, m)
    risco(t, [J(28, -172), J(31, -162), J(27, -154), J(31, -143)], MANTO[4], 1.2, m)
    p = J(3, -160)
    t.blob(place(ell(7.6, 8.2, 14), *p), OURO, 7)                                # broche: um aro vazio, igual à coroa
    t.flat(place(ell(3.4, 3.8, 12), *p), FORRO[0])


def em_pe(t, o):
    k, w = o['alto'], o['ph'] * 2 * pi
    J = lambda x, y: (x * (1 + (1 - k) * .35) + o['x'] + o['lean'] * (max(0, -y) / 170) ** 1.4 * 80, y * k)
    A0, A1 = J(-22, -170), J(24, -168)
    m0, m1 = J(*o['m0']), J(*o['m1'])
    hx, hy = J(6, -212)
    braco(t, A0, m0, 1 if m0[1] > A0[1] + 6 else -1, MANTO[:4], o['a0'], w)
    mao(t, m0, o['a0'], o['dedos0'], 1., PELE[:5], False)
    saia(t, o, J, w)
    t.blob(spline([J(-13, -182), J(0, -172), J(17, -181), J(19, -196), J(-11, -197)], 5), TUNICA, 8)
    ombros(t, J, w, o['abre'])
    coroa(t, o, hx, hy, False)
    cabeca(t, o, hx, hy)
    coroa(t, o, hx, hy, True)
    braco(t, A1, m1, 1, MANTO[:5], o['a1'], w + 1)
    mao(t, m1, o['a1'], o['dedos'], 1.12)


def ajoelhado(t, o):
    """De joelhos, dobrado em volta da vela (que o jogo desenha em 58, -8)."""
    w, c, e = o['ph'] * 2 * pi, o['curva'], o['mj']
    r = sin(w) * 1.6
    # manto derramado no chão
    m = t.blob(spline([(-86, 2), (-74, -14), (-58, -30), (-50, -62), (-30, -88), (0, -92), (20, -70), (28, -40), (30, -18), (40, -4), (24, 5), (6, 2), (-14, 7), (-34, 3), (-56, 8), (-70, 3)], 6), MANTO, 34, bias=-.04)
    for a, b, d in (((-34, -84), (-54, -46), (-72, -8)), ((-18, -80), (-34, -40), (-42, -2)), ((0, -76), (-8, -36), (-16, 2)), ((14, -62), (12, -30), (8, 0))):
        risco(t, spline([a, b, d], 7, False), MANTO[1], 1.7, m)
        risco(t, spline([(a[0] - 5, a[1] + 2), (b[0] - 5, b[1]), (d[0] - 5, d[1])], 7, False), MANTO[4], 1.2, m)
    risco(t, spline([(-84, 1), (-60, -28), (-50, -62), (-30, -87)], 7, False), MANTO[5], 1.4, m)
    # tronco curvado para a frente
    ox, oy = 8 + 10 * c, -92 + 12 * c + r
    m = t.blob(spline([(-34, -76), (-32, -100), (-14, -122 + 8 * c + r), (8 + 6 * c, -124 + 14 * c + r), (26 + 6 * c, -104 + 10 * c + r), (28, -78), (18, -58), (-14, -56)], 6), MANTO, 24)
    risco(t, spline([(-31, -80), (-29, -101), (-12, -120 + 8 * c + r)], 6, False), MANTO[5], 1.5, m)
    risco(t, spline([(-14, -112 + 6 * c), (-18, -88), (-10, -62)], 6, False), MANTO[1], 1.6, m)
    # capuz caído nas costas
    t.blob(spline([(-28, -98 + 6 * c), (-30, -116 + 8 * c + r), (-14, -128 + 10 * c + r), (2, -122 + 12 * c + r), (-4, -108 + 8 * c), (-16, -98 + 6 * c)], 5), MANTO[:4], 11)
    # braço de trás: em concha por trás da chama
    mx = 62 + 4 * e
    t.tube([(4, -98 + 10 * c + r), (34, -72 + 6 * c), (mx - 8, -40)], 11, 7, MANTO[:4])
    mao(t, (mx, -34), 96, .5, .86, PELE[:5], False)
    # cabeça descoberta, cabelo de prata caindo para a frente
    hx, hy, a = 28 + 12 * c, -126 + 26 * c + r, 26 + 20 * c + o['cab']
    P = lambda q: place(q, hx, hy, a, 1.)
    for i in range(4):
        t.tube(P([(-12 + i * 3, -14), (-24 + i * 4, 6), (-26 + i * 6 + r, 36), (-20 + i * 7 + 2 * sin(w + i), 58 - i * 4)]), 6.4, 1.6, PRATA[:4])
    t.tube([(8 + 6 * c, -112 + 14 * c + r), tuple(P([(-3, 12)])[0])], 9, 8, PELE[:4], smooth=False)
    m = t.blob(spline(P([(-9, -16), (-8, 6), (-1, 17), (9, 21), (17, 13), (18, -2), (15, -16), (2, -22)]), 6), PELE, 16)
    # olhos humanos: baixos sobre a chama ou erguidos
    if o['olho'] > .7:
        for x in (4.6, 15):
            t.flat(place(ell(4.2, 3.8, 10), *P([(x, .6)])[0]), (250, 246, 250))
            t.flat(place(ell(2.6, 3.4, 10), *P([(x + 1, .8)])[0]), MANTO[2])
            risco(t, P([(x - 5, -2.4), (x, -4.4), (x + 4.6, -2.6)]), PRATA[0], 1.4)
    else:
        for x in (4.6, 15):
            risco(t, P([(x - 4.6, 1), (x - .6, 3.4), (x + 4, 1.4)]), PRATA[0], 1.6)
    risco(t, P([(1, -8), (6, -9.4), (9, -8)]), PRATA[1], 1.4)
    risco(t, P([(12, -8.4), (16, -8.6)]), PRATA[1], 1.4)
    t.line(P([(11, 3), (13, 8), (10, 9)]), PELE[1])
    if o['boca'] > .3:
        t.flat(place(ell(3.4, 2 + 3.4 * o['boca'], 10), *P([(9, 15)])[0]), PELE[0])
    else:
        risco(t, P([(6, 14.6), (9, 13.8), (12.6, 14.6)]), PELE[1], 1.2)
    # franja e mechas
    t.blob(spline(P([(-14, -8), (-16, -22), (-4, -31), (12, -29), (20, -17), (19, -6), (14, -14), (10, -7), (5, -15), (0, -5), (-4, -13), (-8, 2)]), 5), PRATA, 13)
    risco(t, spline(P([(-9, -22), (2, -27), (13, -22)]), 5, False), PRATA[4], 1.4)
    for x0, x1, l, q in ((-9, -13, 42, 4.6), (17, 19, 30, 3.4)):
        t.tube(P([(x0, -10), (x1, 8), (x1 + 1 + r, l * .7), (x1 + 6 + 2 * r, l)]), q, 1.2, PRATA[1:])
    # braço da frente: normalmente em concha; em mj, erguido contra ela
    if e > .02:
        b = (62 + 42 * e, -34 - 58 * e)
        t.tube([(18, -96 + 12 * c + r), (46 + 6 * e, -66 - 4 * e), (b[0] - 12, b[1] + 5)], 12, 8, MANTO)
        mao(t, b, 60 - 74 * e, .3 + .6 * e, 1.)
    else:
        t.tube([(16, -94 + 12 * c + r), (38, -50), (50, -22)], 12, 8, MANTO)
        mao(t, (54, -13), 22, .55, .92)
    for x, y in ((46, -30), (40, -44)):
        risco(t, [(x - 6, y - 4), (x + 1, y + 6)], MANTO[5], 1.1)


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    (ajoelhado if o['joe'] > .5 else em_pe)(t, o)
    return t.image()


mixv = lambda a, b, k: tuple(x + (y - x) * k for x, y in zip(a, b)) if isinstance(a, tuple) else a + (b - a) * k


def mix(a, b, k):
    A, B = {**REST, **a}, {**REST, **b}
    return {q: (B[q] if k > .5 else v) if q in ('coroa', 'joe', 'olho') else mixv(v, B[q], k) for q, v in A.items()}


suave = lambda k: k * k * (3 - 2 * k)
tween = lambda *ks: [mix(a, b, suave((i + 1) / n)) for a, b, n in ks for i in range(n)]


def add(o, **d):
    o = {**REST, **o}
    return {**o, **{k: (tuple(x + y for x, y in zip(o[k], v)) if isinstance(v, tuple) else o[k] + v) for k, v in d.items()}}


def loop(n, amp=1., **base):
    out = []
    for i in range(n):
        a = i / n * 2 * pi
        out.append(add(base, alto=.008 * amp * sin(a), lean=.014 * amp * sin(a - .6), cab=2. * amp * sin(a - .9), m0=(2 * amp * sin(a - .4), 3 * amp * sin(a - .3)), m1=(1.6 * amp * sin(a - .5), 2.8 * amp * sin(a - .4)), cy=2.4 * sin(a - 1.2), arr=3 * amp * sin(a), ph=i / n))
    return out


SONO = dict(lean=.05, cab=20., m0=(-22, -104), m1=(26, -102), a0=80., a1=70., dedos=.1, olho=0., cy=3.)
CHAMA = dict(lean=-.08, cab=-8., m0=(-44, -98), m1=(66, -214), a1=-64., dedos=1., abre=.5, arr=6.)
ORDENA = dict(lean=.2, cab=6., m0=(-54, -128), m1=(100, -146), a1=8., dedos=1., abre=.6, arr=20.)
ESTENDE = dict(lean=.24, cab=8., m0=(-46, -112), m1=(106, -158), a1=-4., dedos=1., arr=22., abre=.2)
APERTA = dict(ESTENDE, dedos=0., m1=(96, -152), a1=6., lean=.18)
ARMA = dict(lean=-.16, cab=-10., m0=(-40, -110), m1=(2, -236), a1=-110., dedos=.6, arr=-6., coroa=0.)
LANCA = dict(lean=.26, cab=8., m0=(-50, -120), m1=(100, -166), a1=-10., dedos=1., arr=20., coroa=0.)
PEGA = dict(lean=0., cab=-6., m1=(62, -196), a1=-50., dedos=.8, coroa=0.)
MOSTRA = dict(lean=-.06, cab=-12., m0=(-84, -186), m1=(92, -186), a0=214., a1=-34., dedos=1., dedos0=1., abre=1.)
SOLTA = dict(lean=.18, cab=12., m0=(-10, -128), m1=(62, -126), a0=20., a1=30., dedos=.2, dedos0=.2, arr=16.)
TONTA = dict(lean=-.18, cab=-20., m0=(-50, -96), m1=(40, -92), a0=100., a1=60., dedos=.4, cg=14., cy=-3.)
RACHA = dict(lean=-.04, cab=14., m0=(-26, -214), m1=(46, -214), a0=-60., a1=-125., dedos=.8, dedos0=.8, boca=1., rach=1., vazio=0.)
CAI = dict(lean=.16, cab=26., m0=(-20, -84), m1=(50, -78), a0=80., a1=60., coroa=0., alto=.72, olho=0.)
JOE = dict(joe=1., curva=.6, olho=.5, coroa=0.)
VZ = dict(vazio=1.)


def clips():
    c = {}
    S = lambda i, n, f=0: sin(i / n * 2 * pi + f)
    c['sleep'] = loop(12, .6, **SONO)
    c['wake'] = tween((SONO, dict(SONO, cab=2., olho=1.), 5), (dict(SONO, cab=2., olho=1.), dict(cab=-8., lean=-.06, m0=(-58, -130), m1=(66, -140), a0=170., a1=-10., dedos=1., dedos0=1., abre=.7), 6), (dict(cab=-8., lean=-.06, m0=(-58, -130), m1=(66, -140), a0=170., a1=-10., dedos=1., dedos0=1., abre=.7), {}, 4))
    c['idle'] = loop(14)
    c['fury'] = loop(14, 1.8, vazio=1., m0=(-48, -122), m1=(54, -128), dedos=.8, dedos0=.8, abre=.4)
    c['chama'] = tween(({}, CHAMA, 7))
    c['comanda'] = loop(12, 1.5, **CHAMA)
    c['ordena'] = [mix(CHAMA, ORDENA, .4), mix(CHAMA, ORDENA, .85), ORDENA, add(ORDENA, lean=.03), ORDENA, add(ORDENA, lean=-.02)]
    c['recolhe'] = tween((ORDENA, {}, 6))
    c['estende'] = tween(({}, dict(lean=-.1, m1=(20, -138), dedos=.1, arr=-4.), 3), (dict(lean=-.1, m1=(20, -138), dedos=.1, arr=-4.), ESTENDE, 5))
    c['aperta'] = tween((ESTENDE, APERTA, 5)) + [add(APERTA, m1=(1.5, 0)), add(APERTA, m1=(-1.5, 1))]
    c['arma'] = tween(({}, ARMA, 6))
    c['lanca'] = [mix(ARMA, LANCA, .5), LANCA, add(LANCA, lean=.03), LANCA, mix(LANCA, PEGA, .5), PEGA]
    c['pega'] = [add(PEGA, lean=-.06), dict(PEGA, coroa=1., cy=-10.)] + tween((dict(PEGA, coroa=1., cy=-6.), {}, 4))
    c['abre'] = tween(({}, MOSTRA, 8))
    c['mostra'] = loop(12, 1.8, **MOSTRA)
    c['solta'] = tween((MOSTRA, add(MOSTRA, m0=(-8, -22), m1=(8, -22), alto=.04), 4), (add(MOSTRA, m0=(-8, -22), m1=(8, -22), alto=.04), SOLTA, 3)) + [SOLTA, add(SOLTA, lean=.02)]
    c['stagger'] = loop(10, 2., **TONTA)
    c['hurt'] = [add(TONTA, lean=.08, cab=8, cg=-6.)]
    corpo = [q for q in c if q not in ('sleep', 'wake', 'idle', 'fury')]
    for k in corpo:                                                             # os mesmos gestos com o capuz vazio
        if k not in ('chama', 'comanda'):
            c[k + 'V'] = [dict(q, vazio=1.) for q in c[k]]
    c['racha'] = tween((VZ, dict(RACHA, vazio=1.), 5)) + [add(dict(RACHA, vazio=1.), cab=3 * S(i, 6), lean=.02 * S(i, 6, 1)) for i in range(6)]
    solta = dict(RACHA, coroa=0., boca=1., vazio=0.)
    c['cai'] = tween((solta, dict(solta, cab=-10., m0=(-46, -130), m1=(52, -136), boca=.6), 4), (dict(solta, cab=-10., m0=(-46, -130), m1=(52, -136), boca=.6), CAI, 6)) + tween((dict(JOE, curva=0., cab=-10., olho=1.), dict(JOE, curva=.1, cab=-6., olho=1.), 4), (dict(JOE, curva=.1, cab=-6., olho=1.), JOE, 8))
    c['joelho'] = [dict(JOE, curva=.6 + .03 * S(i, 14), ph=i / 14) for i in range(14)]
    c['treme'] = tween((JOE, dict(JOE, mj=1., curva=.1, cab=-14., olho=1.), 7)) + [dict(JOE, mj=1. - .04 * (i % 2), curva=.1, cab=-14., olho=1., ph=i * .3) for i in range(3)] + tween((dict(JOE, mj=1., curva=.1, cab=-14., olho=1.), JOE, 6))
    c['grita'] = tween((JOE, dict(JOE, mj=1., curva=-.2, cab=-24., olho=1., boca=1.), 4)) + [dict(JOE, mj=1. - .1 * (i % 2), curva=-.2, cab=-24. + 3 * (i % 2), olho=1., boca=1., ph=i * .23) for i in range(7)]
    c['encolhe'] = [dict(JOE, curva=1., cab=6.)]
    c['olha'] = tween((JOE, dict(JOE, curva=.3, cab=-10., olho=1.), 8), (dict(JOE, curva=.3, cab=-10., olho=1.), dict(JOE, curva=.2, cab=-16., olho=1., boca=.5), 4))
    for k in c:
        for i, q in enumerate(c[k]):
            if not q.get('ph'):
                q['ph'] = (i * .13) % 1
    return c


def quadro(o):
    return kit.menor(draw(o), EK).transpose(Image.FLIP_LEFT_RIGHT)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    if len(sys.argv) > 1:
        c = clips()
        prova(sys.argv[1], [SONO, {}, c['fury'][3], CHAMA, ORDENA, ESTENDE, APERTA, ARMA, LANCA, MOSTRA, SOLTA, TONTA, dict(RACHA, vazio=1.), CAI, JOE, c['treme'][7], c['grita'][6], c['olha'][-1]], quadro, 6, int(sys.argv[2]) if len(sys.argv) > 2 else 2, (24, 26, 40, 255))
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/orven.png'), clips(), quadro, 14, (W, AX, AY, EK), vira=True)

# A Tecelã do Esquecimento: segunda mini-chefe do Labirinto (Capítulo V). Remendava as roupas da vila; pediram que desmanchasse uma lembrança
# só, e ela nunca mais achou a ponta do fio. A saia é o tear: arcos, urdidura e um pano que não termina. Pintada olhando para a direita.
#   python tecela.py            → dist/isometrico/assets/tecela.png
#   python tecela.py prova.png  → folha de prova das poses
import math, os, sys
import numpy as np
from pintura import *
import ermitao as kit
from cerval import ik

W, H, AX, AY = 660, 520, 330, 440
EK = .42
ANIL = ramp('070812 0f1428 182040 263460 3e5080 6880a8 a4bcd4')
MALVA = ramp('180c1c 321a36 543056 7c4c78 a8749c d0a4c0')
OSSO = ramp('3a3440 6a6068 9c9088 c8bca4 e8dec4 fffaea')
PORC = ramp('6c6478 9c94a4 c8c0c4 e8e2dc fdfaf2')
MAD = ramp('160f12 2e2224 4e3a36 745848 9c7c60 c4a480')
LATAO = ramp('22140e 4a2c1a 7a5228 ac7f3a d8ae5c f4dc98')
PRATA = ramp('1a1e30 3c4660 74849c b4c4d0 f0f8fa')
NOVELO = ramp('140e20 2c1f40 4a3868 705894 9c84bc c8b8dc')
ELOS = [ramp('8c2c18 e0702c ffbc50'), ramp('1c4878 4c98cc a8e4f4'), ramp('1c5a48 4cac80 b4f0cc'), ramp('4c3418 a07838 e0c078')]
LUZ = ramp('6c3cb0 b48cf4 f4e8ff')
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=24: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
# m0/m1: mão de trás e da frente. lanc: lançadeira na mão da frente. ag: agulhas entre os dedos. pano: mortalha aberta entre as mãos.
# olho: pontos desfeitos, olhos abertos. solto: novelo se soltando. desf: a saia se desfia. arr: saia arrastada para trás.
REST = dict(lean=0., alto=1., x=0., cab=0., m0=(-44, -104), m1=(50, -112), a1=0., lanc=1., ag=0., pano=0., olho=0., solto=0., desf=0., arr=0., ph=0., tonto=0.)


def risco(t, pts, c, r=1.3, clip=None):
    """Traço grosso o bastante para sobreviver à redução."""
    p = np.array(pts, float)
    d = np.gradient(p, axis=0)
    n = np.stack([-d[:, 1], d[:, 0]], 1) / (np.hypot(d[:, 0], d[:, 1])[:, None] + 1e-6) * r
    m = t.mask(np.concatenate([p + n, (p - n)[::-1]]))
    t.put(m if clip is None else m & clip, c)


def braco(t, a, b, T, s):
    e = ik(np.array(a, float), np.array(b, float), 46, 48, s)
    e = np.asarray(e[0] if isinstance(e, tuple) and len(np.shape(e[0])) else e, float)
    b = np.array(b, float)
    d = b - e
    d = d / (np.hypot(*d) or 1)
    n = np.array((-d[1], d[0]))
    t.tube([tuple(a), tuple((np.array(a) + e) / 2), tuple(e), tuple(b - d * 12)], 10, 6, T)
    q = b - d * 15                                                             # manga aberta em sino, com renda na beira
    m = t.blob(spline([tuple(q - n * 6 - d * 12), tuple(q - n * 12 + d * 5), tuple(q + d * 9), tuple(q + n * 17 + d * 3), tuple(q + n * 9 - d * 13)], 5), T, 9)
    t.line(spline([tuple(q - n * 11 + d * 4), tuple(q + d * 8), tuple(q + n * 16 + d * 2)], 5, False), OSSO[4])
    t.line([tuple(q - n * 4 - d * 6), tuple(q + n * 9 + d * 1)], T[1], m)


def mao(t, p, a, o, frente):
    """Mão comprida, com um dedal em cada dedo."""
    P = lambda q: place(q, p[0], p[1], a)
    dedos = ((-16, 11), (-3, 15), (10, 14), (24, 10))
    if o['ag'] > .05:                                                          # agulhas de tricô presas entre os dedos
        for g, l in ((-24, 46), (-6, 52), (12, 50), (30, 44)):
            c, s = cos(math.radians(g)), sin(math.radians(g))
            t.tube(P([(4 * c, 4 * s), (l * o['ag'] * c, l * o['ag'] * s)]), 1.9, .9, PRATA[1:], smooth=False)
    for g, l in dedos:
        c, s = cos(math.radians(g)), sin(math.radians(g))
        t.tube(P([(2, s * 7), (l * .6 * c, l * .6 * s + s * 4), (l * c + 3, l * s + 3)]), 2.7, 1.8, PORC, ink=INK)
        t.dots(P([(l * c + 2, l * s + 2), (l * c + 3, l * s + 3)]), PRATA[4])
    t.blob(spline(P([(-7, -6), (3, -7), (8, -2), (7, 5), (-3, 7), (-8, 3)]), 5), PORC, 7)


def lancadeira(t, p, a, k=1.):
    P = lambda q: place(q, p[0], p[1], a, k)
    m = t.blob(spline(P([(-27, 0), (-14, -8), (0, -10), (14, -8), (27, 0), (14, 8), (0, 10), (-14, 8)]), 5), MAD, 9)
    t.blob(P([(-11, -4), (11, -4), (11, 5), (-11, 5)]), MAD[:3], 4)
    for i in range(7):
        t.line(P([(-9 + i * 3, -4), (-8 + i * 3, 4)]), NOVELO[4 if i % 2 else 5])
    t.dots(P([(-26, 0), (-25, 0), (26, 0), (25, 0)]), LATAO[5])
    t.line(P([(-17, -5), (-4, -8), (10, -7)]), MAD[5], m)


def saia(t, o, J):
    w, a, df = o['ph'] * 2 * pi, o['arr'], o['desf']
    larg = lambda v: 15 + 68 * math.sin(min(1., v) * 1.32) ** 1.15               # v: 0 na cintura, 1 na barra
    def B(u, v):
        q = J(u * larg(v), -112 + 112 * v)
        return (q[0] - a * v ** 2 * .9 + 3 * v * sin(w + v * 3 + u), q[1] + 13 * v * (1 - u * u) + 1.5 * v * sin(w + u * 4))
    # pés do tear, por baixo da barra
    for u in (-.72, .1, .8):
        p, q = B(u, .8), B(u, 1.)
        t.tube([p, (q[0], q[1] + 9)], 4, 3, MAD[:5], smooth=False)
        t.blob(place(ell(7, 3.6, 12), q[0], q[1] + 9), MAD, 4)
    us, corpo = np.linspace(-1, 1, 17), None
    fim = 1. - .6 * df
    if df < .97:
        borda = [B(-1, v) for v in np.linspace(0, fim, 9)] + [B(u, fim - (.05 + .05 * rnd(i, 5)) * (i % 2)) for i, u in enumerate(us)] + [B(1, v) for v in np.linspace(fim, 0, 9)]
        corpo = t.blob(borda, ANIL[:6], 30, bias=-.03)
    clip = corpo if corpo is not None else np.zeros_like(t.a)
    # faixas tecidas: cada uma é um trecho de lembrança
    faixas = ((.15, .2, MALVA[3]), (.215, .225, OSSO[3]), (.33, .345, OSSO[2]), (.345, .37, MALVA[2]), (.76, .785, OSSO[3]), (.8, .86, MALVA[3]), (.875, .885, OSSO[2]))
    for v0, v1, c in ((.02, .05, ANIL[4]), *faixas):
        for v in np.arange(v0, v1, .011):
            t.line([B(u, v) for u in us], c, clip)
    for i in range(30):                                                        # ponto cruzado
        u = -1 + 2 * (i + .5) / 30
        for v, c in ((.175, OSSO[4]), (.83, OSSO[4])):
            x, y = B(u, v + (.012 if i % 2 else -.012))
            if abs(u) < .95 and v < fim:
                t.flat([(x - 1.6, y - 1.6), (x + 1.6, y - 1.6), (x + 1.6, y + 1.6), (x - 1.6, y + 1.6)], c)
    # figuras sem rosto na faixa larga: a casa, a mãe, a menina, o homem que vai embora
    if df < .25:
        for u, h, c in ((-.7, 17, OSSO[3]), (-.36, 23, OSSO[4]), (-.12, 15, MALVA[5]), (.5, 25, OSSO[3])):
            x, y = B(u, .72)
            t.flat([(x - 6, y), (x - 3.4, y - h * .62), (x + 3.4, y - h * .62), (x + 6, y)], c)
            t.flat(place(ell(4.2, 4.6, 10), x, y - h * .84), c)
        x, y = B(.16, .72)
        t.flat([(x - 9, y), (x - 9, y - 13), (x, y - 22), (x + 9, y - 13), (x + 9, y)], MALVA[4])
        t.flat([(x - 2.6, y - 5), (x - 2.6, y - 11), (x + 2.6, y - 11), (x + 2.6, y - 5)], LATAO[5])
    for u in (-.8, -.45, .3, .68):                                              # pregas
        risco(t, [B(u * (.7 + .3 * v), v) for v in np.linspace(.05, min(fim, .5), 9)], ANIL[1], 1.5, clip)
        risco(t, [B(u * (.7 + .3 * v) + .05, v) for v in np.linspace(.05, min(fim, .5), 9)], ANIL[5], 1.1, clip)
    t.line([B(-.86, v) for v in np.linspace(.12, fim * .95, 9)], ANIL[6], clip)
    # urdidura à mostra: fios soltos da barra até o chão, mais longos quando ela se desfia
    for i in range(23):
        u = -.96 + 1.92 * i / 22
        p, q = B(u, fim - .04), B(u, 1.02 + .05 * rnd(i, 8))
        t.line([p, ((p[0] + q[0]) / 2 + 2 * sin(w + i), (p[1] + q[1]) / 2), q], OSSO[2 + i % 3])
    for v in (.4, .68, .97):                                                   # arcos de madeira do tear
        if v > fim - .1 or v > .9:
            t.tube([B(u, v) for u in np.linspace(-1, 1, 9)], 2.2, 2.2, MAD[1:])


def cabeca(t, o, hx, hy):
    a = o['cab'] + o['lean'] * 18
    P = lambda q: place(q, hx, hy, a, 1.)
    w, S = o['ph'] * 2 * pi, o['solto']
    # fios do novelo que caem pelas costas
    for i in range(5 + int(6 * S)):
        l = 34 + 13 * (i % 3) + 34 * S
        x = -14 - 3.4 * (i % 5)
        t.tube(P([(x + 8, -20), (x - 6 - 8 * S, -4 + 2 * sin(w + i)), (x - 5 - 22 * S * (1 + .3 * sin(i)), l * .55), (x - 9 - 30 * S + 5 * sin(w + i * 1.3), l)]), 2.6, 1.2, NOVELO[1 + i % 2:5 + i % 2])
    # agulhas cruzadas por trás do penteado
    for x0, y0, x1, y1 in ((-36, -44, 20, -20), (27, -58, -20, -22)):
        t.tube(P([(x0, y0), (x1, y1)]), 2.2, 1.2, PRATA, smooth=False)
        t.blob(place(ell(4.6, 4.6, 12), *P([(x0, y0)])[0]), LATAO, 5)
    m = t.blob(spline(P([(-22, -6), (-30, -22), (-24, -40), (-8, -49), (9, -46), (20, -34), (19, -18), (8, -8)]), 6), NOVELO, 19)
    for i, (x0, y0, x1, y1, x2, y2) in enumerate(((-28, -20, -14, -40, 8, -44), (-24, -12, -8, -32, 17, -34), (-28, -30, -10, -26, 18, -20), (-10, -48, -20, -28, -16, -8), (6, -46, -4, -28, -2, -12), (16, -38, 4, -24, 6, -10), (-26, -34, -18, -18, -20, -8))):
        risco(t, spline(P([(x0, y0), (x1, y1), (x2, y2)]), 7, False), NOVELO[(5, 1, 4, 1, 5, 1, 2)[i]], 1.5, m)
    # carretel no alto, como uma coroa
    c = P([(-7, -50)])[0]
    Q = lambda q: place(q, c[0], c[1], a - 14)
    t.blob(Q([(-9, 2), (9, 2), (9, -15), (-9, -15)]), OSSO[1:], 7)
    for y in (-2, -6, -10):
        t.line(Q([(-9, y), (9, y - 1.5)]), OSSO[1])
    for y in (4, -17):
        t.blob(Q([(-13, y + 2.6), (13, y + 2.6), (13, y - 2.6), (-13, y - 2.6)]), MAD, 4)
    # rosto de porcelana
    for x0, y0, x1, y1 in ((-14, 14, -10, -8), (16, 12, 18, -8)):                  # mechas dos dois lados do rosto
        t.tube(P([(x1, y1 - 12), (x1 + (2 if x1 > 0 else -3), y1 + 4), (x0, y0 + 2 * sin(w))]), 3.4, 1.4, NOVELO[1:])
    m = t.blob(spline(P([(-9, -22), (5, -25), (16, -17), (18, -4), (13, 9), (6, 16), (-3, 11), (-10, -2)]), 6), PORC, 15, bias=-.02)
    t.line(spline(P([(-10, -20), (5, -25), (17, -17)]), 5, False), NOVELO[2])
    for x in (.5, 12.5):                                                          # pontos que fecham os olhos, ou os olhos por baixo
        if o['tonto']:
            t.line(P([(x - 4, -6), (x + 3, 1)]), MALVA[1])
            t.line(P([(x - 4, 1), (x + 3, -6)]), MALVA[1])
        elif o['olho'] > .5:
            t.flat(spline(P([(x - 6, -2), (x - .5, -8), (x + 5, -2), (x - .5, 3.4)]), 4), MALVA[0])
            t.flat(place(ell(2.9, 3.2, 10), *P([(x, -2)])[0]), LUZ[1])
            t.dots(P([(x, -2), (x + .8, -3)]), LUZ[2])
        else:
            risco(t, P([(x - 5.4, -4.4), (x - 2, -2), (x + 1.6, -2), (x + 4.6, -4.4)]), MALVA[0], 1.5)
            for i in (-3.4, 2.4):
                risco(t, P([(x + i, -5), (x + i + .6, 1.6)]), MALVA[1], 1.1)
    for i in range(4):                                                         # boca costurada
        pass
    risco(t, P([(3, 8.6), (7, 9), (11, 8)]), MALVA[1], 1.2)
    for x in (4.4, 9.6):
        risco(t, P([(x, 6.6), (x + .4, 11)]), MALVA[1], 1.)
    t.line(P([(7, -1), (9.5, 3), (7, 4)]), PORC[1])
    risco(t, spline(P([(-1.4, 0), (-2.4, 5), (-1, 11)]), 4, False), NOVELO[4], 1.1, m)          # fio que escorre como lágrima
    # véu curto preso no penteado
    for i in range(6):
        risco(t, spline(P([(-12 + i * 5.4, -27 - 1.2 * i), (-13 + i * 6.2, -18), (-14 + i * 6.8, -13 - (i % 2) * 3)]), 4, False), NOVELO[3], .9, m)


def mortalha(t, m0, m1, k, w):
    """Pano estendido entre as mãos: rostos em branco bordados, lado a lado."""
    a, b = np.array(m0, float), np.array(m1, float)
    L = 96 * k
    q = lambda u, v: tuple(a + (b - a) * u + np.array((4 * sin(w + u * 7 + v * 3) * v, 9 * sin(pi * u) + v * (L + 7 * sin(w + u * 9)))))
    m = t.blob([q(u, 0) for u in np.linspace(0, 1, 13)] + [q(u, 1 - .07 * (i % 2)) for i, u in enumerate(np.linspace(1, 0, 17))], NOVELO[:4], 16, bias=.05)
    for i in range(9):
        g = [q(.05 + i * .112 + .012 * sin(w + i + v * 4), v) for v in np.linspace(.03, .97, 9)]
        risco(t, g, NOVELO[1], 2.6, m)
        risco(t, [(x + 4, y) for x, y in g], NOVELO[4], 1.4, m)
    for v in (.1, .9):
        risco(t, [q(u, v) for u in np.linspace(0, 1, 17)], OSSO[3], 1.5, m)
    if k > .4:
        for i, u in enumerate((.15, .38, .62, .85)):
            x, y = q(u, .47 + .08 * (i % 2))
            t.flat(place(ell(7, 9.4, 14), x, y), OSSO[3], NOVELO[0])
            t.flat(place(ell(5, 7, 14), x - 1, y - 1), OSSO[4])
            risco(t, [(x - 4, y - 2), (x + 3, y - 3)], OSSO[2], 1.2)
            t.line([(x - 4, y + 13), (x + 5, y + 12)], OSSO[2], m)


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    k, w = o['alto'], o['ph'] * 2 * pi
    J = lambda x, y: (x * (1 + (1 - k) * .3) + o['x'] + o['lean'] * (max(0, -y) / 150) ** 1.4 * 78, y * k)
    A0, A1 = J(-15, -148), J(15, -147)
    m0, m1 = J(*o['m0']), J(*o['m1'])
    braco(t, A0, m0, ANIL[:5], 1)
    mao(t, m0, -160 + o['cab'] * .2 if o['m0'][0] < -30 else 10, o, False)
    saia(t, o, J)
    # corpete de barbatanas
    m = t.blob(spline([J(-14, -158), J(-19, -146), J(-13, -124), J(-14, -100), J(0, -92), J(14, -100), J(12, -124), J(18, -146), J(12, -158)], 6), ANIL, 14)
    z = t.blob(spline([J(-15, -112), J(0, -106), J(15, -112), J(22, -94), J(9, -84), J(1, -90), J(-10, -83), J(-23, -93)], 5), ANIL[1:], 8)
    t.line(spline([J(-22, -93), J(-10, -84), J(1, -91), J(9, -85), J(21, -94)], 5, False), OSSO[3])
    for x in (-7, 6):
        t.line(spline([J(x * 1.4, -152), J(x, -124), J(x * 1.2, -100)], 5, False), ANIL[1], m)
    for i in range(6):                                                        # cordão do corpete
        y = -146 + i * 8
        t.line([J(-3.4, y), J(4.4, y + 6)], OSSO[4], m)
        t.line([J(4.4, y), J(-3.4, y + 6)], OSSO[3], m)
    # almofada de alfinetes na cintura
    p = J(-15, -100)
    t.blob(spline([(p[0] + a, p[1] + b) for a, b in ell(9, 7.4, 12)], 3), MALVA, 7)
    for i, (x, y) in enumerate(((-6, -9), (-1, -12), (4, -9), (-10, -4))):
        t.line([(p[0] + x * .5, p[1] + y * .4), (p[0] + x, p[1] + y)], PRATA[3])
        t.dots([(p[0] + x, p[1] + y - 1), (p[0] + x + 1, p[1] + y - 1)], ELOS[i][2])
    hx, hy = J(4, -183)
    t.tube([J(0, -152), (hx - 1, hy + 14)], 6, 5, PORC[:4], smooth=False)
    for i, (l, c) in enumerate(((25, OSSO[1:]), (19, OSSO[2:]))):              # gola de renda
        z = t.blob(spline([J(-l, -153 - i * 4), J(-l * .7, -160 - i * 3), J(0, -157 - i * 3), J(l * .7, -161 - i * 3), J(l, -154 - i * 4), J(l * .6, -147 - i * 3), J(0, -143 - i * 4), J(-l * .6, -146 - i * 3)], 4), c, 6)
        for j in range(7):
            t.line([J(-l * .8 + j * l * .27, -150 - i * 4), J(-l * .7 + j * l * .23, -156 - i * 4)], OSSO[1], z)
    if o['pano'] > .05:
        mortalha(t, m0, m1, o['pano'], w)
    cabeca(t, o, hx, hy)
    braco(t, A1, m1, ANIL, 1)
    if o['lanc'] > .5:
        d = place([(10, 2)], m1[0], m1[1], o['a1'])[0]
        lancadeira(t, d, o['a1'] - 24)
    mao(t, m1, o['a1'], o, True)
    return t.image()


mixv = lambda a, b, k: tuple(x + (y - x) * k for x, y in zip(a, b)) if isinstance(a, tuple) else a + (b - a) * k


def mix(a, b, k):
    A, B = {**REST, **a}, {**REST, **b}
    return {q: (B[q] if k > .5 else v) if q in ('tonto', 'lanc', 'olho') else mixv(v, B[q], k) for q, v in A.items()}


suave = lambda k: k * k * (3 - 2 * k)
tween = lambda *ks: [mix(a, b, suave((i + 1) / n)) for a, b, n in ks for i in range(n)]


def add(o, **d):
    o = {**REST, **o}
    return {**o, **{k: (tuple(x + y for x, y in zip(o[k], v)) if isinstance(v, tuple) else o[k] + v) for k, v in d.items()}}


def loop(n, amp=1., **base):
    out = []
    for i in range(n):
        a = i / n * 2 * pi
        out.append(add(base, alto=.01 * amp * sin(a), lean=.018 * amp * sin(a - .6), cab=2.6 * amp * sin(a - .9), m0=(2 * amp * sin(a - .4), 3 * amp * sin(a - .3)), m1=(1.6 * amp * sin(a - .5), 2.6 * amp * sin(a - .4)), a1=3 * amp * sin(a - .8), arr=3 * amp * sin(a), ph=i / n))
    return out


SONO = dict(lean=.12, cab=24., m0=(-14, -98), m1=(24, -96), a1=20., alto=.95)
PRONTA = dict(lean=-.16, cab=-8., m0=(-52, -120), m1=(-26, -164), a1=-150., arr=-6.)
LANCA = dict(lean=.3, cab=8., m0=(-50, -118), m1=(92, -140), a1=-4., lanc=0., arr=14.)
PEGA = dict(lean=.04, cab=-4., m0=(-46, -108), m1=(76, -146), a1=-30., lanc=0.)
ALTO = dict(lean=-.12, cab=-14., m0=(-64, -206), m1=(70, -208), a1=-64., lanc=0., ag=1.)
CRAVA = dict(lean=.26, cab=12., m0=(28, -134), m1=(88, -118), a1=20., lanc=0., ag=1., arr=16.)
TECE_A = dict(lean=.08, cab=10., m0=(-8, -128), m1=(54, -152), a1=-20., lanc=1.)
TECE_B = dict(lean=.08, cab=4., m0=(-34, -156), m1=(30, -122), a1=26., lanc=1.)
ABRE = dict(lean=-.08, cab=-10., m0=(-84, -178), m1=(88, -178), a1=-30., lanc=0., pano=1., olho=1., solto=.5)
FECHA = dict(lean=.3, cab=14., m0=(44, -150), m1=(82, -132), a1=10., lanc=0., pano=.35, olho=1., solto=.7, arr=18.)
FURIA = dict(olho=1., solto=1., cab=-6., m0=(-58, -132), m1=(60, -136), a1=-20.)
TONTA = dict(lean=-.16, cab=-20., tonto=1, m0=(-48, -88), m1=(34, -86), a1=40., lanc=0., solto=.4)
FIM_A = dict(lean=.1, cab=20., m0=(-20, -96), m1=(28, -100), a1=30., lanc=0., solto=.6, desf=.35, alto=.9)
FIM_B = dict(FIM_A, desf=1., alto=.74, cab=-4., lean=0., solto=.2, m0=(4, -110), m1=(20, -112))


def clips():
    c = {}
    S = lambda i, n, f=0: sin(i / n * 2 * pi + f)
    c['sleep'] = [add(SONO, alto=.008 * S(i, 10), cab=1.8 * S(i, 10, -.6), ph=i / 10) for i in range(10)]
    c['wake'] = tween((SONO, dict(SONO, cab=6.), 4), (dict(SONO, cab=6.), dict(cab=-14., lean=-.1, m0=(-60, -128), m1=(62, -132), a1=-30.), 6), (dict(cab=-14., lean=-.1, m0=(-60, -128), m1=(62, -132), a1=-30.), {}, 4))
    c['idle'] = loop(14)
    c['fury'] = loop(12, 1.8, **FURIA)
    c['walk'] = [add(dict(lean=.12, cab=4., arr=12.), alto=.012 * S(2 * i, 10), m0=(-6 * S(i, 10), 0), m1=(6 * S(i, 10), 0), arr=4 * S(i, 10), ph=i / 10) for i in range(10)]
    c['arma'] = tween(({}, PRONTA, 6)) + [add(PRONTA, lean=-.03)]
    c['lanca'] = [mix(PRONTA, LANCA, .5), LANCA, add(LANCA, lean=.03), LANCA, mix(LANCA, PEGA, .5), PEGA]
    c['pega'] = [add(PEGA, lean=-.08, m1=(-8, -4), lanc=1.), add(PEGA, lean=-.05, lanc=1.)] + tween((dict(PEGA, lanc=1.), {}, 4))
    c['ergue'] = tween(({}, ALTO, 7)) + [add(ALTO, cab=-2.)]
    c['crava'] = [mix(ALTO, CRAVA, .5), CRAVA, add(CRAVA, lean=.03), CRAVA, mix(CRAVA, ALTO, .5), mix(CRAVA, ALTO, .9)]
    c['desce'] = tween((ALTO, {}, 6))
    c['tece'] = [dict(mix(TECE_A, TECE_B, .5 + .5 * S(i, 12)), ph=i / 12) for i in range(12)]
    c['abre'] = tween(({}, ABRE, 9))
    c['mostra'] = loop(12, 1.4, **ABRE)
    c['fecha'] = [mix(ABRE, FECHA, .4), mix(ABRE, FECHA, .85), FECHA, add(FECHA, lean=.03), FECHA] + tween((FECHA, dict(olho=1.), 5))
    c['stagger'] = loop(10, 2.2, **TONTA)
    c['hurt'] = [add(TONTA, tonto=0, lean=-.05, cab=-6)]
    c['dying'] = tween((TONTA, FIM_A, 6), (dict(FIM_A, tonto=0), FIM_B, 9)) + [FIM_B]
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
        prova(sys.argv[1], [SONO, {}, c['fury'][3], c['walk'][3], PRONTA, LANCA, PEGA, ALTO, CRAVA, TECE_A, TECE_B, ABRE, FECHA, TONTA, FIM_A, FIM_B], quadro, 6, 1, (24, 30, 46, 255))
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/tecela.png'), clips(), quadro, 12, (W, AX, AY, EK), vira=True)

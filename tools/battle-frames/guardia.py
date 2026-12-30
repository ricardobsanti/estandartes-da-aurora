# A Guardiã da Geleira, chefe do Capítulo IV: uma mulher de gelo que prometeu guardar a porta. O manto nasce do chão, o véu é neve soprada, a coroa
# são pingentes, e no peito ainda arde a lamparina que ela trouxe quando era gente. Dorme de olhos fechados; acorda aos poucos, fase a fase.
#   python guardia.py            → dist/isometrico/assets/guardia.png
#   python guardia.py prova.png  → folha de prova
import math, os, sys
import numpy as np
from pintura import *
import ermitao as kit

W, H, AX, AY = 420, 380, 205, 318
EK = .44
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=24: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
suave = lambda k: k * k * (3 - 2 * k)
lerp = lambda a, b, k: a + (b - a) * k

# manto, véu e fio de luz de cada fase: azul adormecido, violeta desperto, gelo rachado sobre brasa
FASES = [
    dict(manto=ramp('0c1636 1c3464 2e5c94 4c8cbc 84bcd8 c0e4f0 f4ffff'), fundo=ramp('0a1230 142650 24447c 3c6ca4'), veu=ramp('1a3060 34588c 5c8cb8 94c0dc d0ecf4'), risco=ramp('2c80c4 84d8f8 f0ffff')),
    dict(manto=ramp('140e38 2c2468 4c4498 7470c4 a8a4e0 d8d4f4 fcf8ff'), fundo=ramp('100a2c 201a50 38307c 5850a8'), veu=ramp('281c5c 4c3c90 7868bc aca0e0 e0d8f8'), risco=ramp('6c4cc8 b8a0ff f8f0ff')),
    dict(manto=ramp('10102c 24284c 404c78 6c7ca4 a0b4cc d4e4ec ffffff'), fundo=ramp('0c0c20 1c1c3c 302c58 4c4478'), veu=ramp('2c2448 544870 84789c b8b0c4 ece8ec'), risco=ramp('b8482c f8a04c fff0b8')),
]
PELE = ramp('4c6490 88a8c8 bcd8e8 e4f4f8 ffffff')
CABELO = ramp('283c70 4c70a4 84acd0 bcdcec f0fcff')
COROA = ramp('1c3c78 3c7cb8 7cc0e4 c4ecf8 ffffff')
OURO = ramp('3c2414 7c4c24 b88438 e8c064 fff0b0')
CHAMA = ramp('a83c1c f0842c ffc85c fff4b8 ffffff')
CASCA = ramp('183c74 2c6cac 54a4d4 90d4ec d0f4fc ffffff')
REST = dict(ph=0., fase=0, x=0., m0=(44, -104), m1=(-26, -96), a0=60., a1=70., cab=0., olho=0., veu=0., lean=0., fundo=0., luz=.6, boca=0., quebra=0., garra=0., presa=0., agacha=0.)


def braco(t, a, b, T, L, larga=1.):
    """Manga longa e aberta: do ombro ao punho, com a ponta caída como gelo que escorre."""
    a, b = np.array(a, float), np.array(b, float)
    d = b - a
    c = np.hypot(*d) or 1
    d = d / c
    n = np.array((-d[1], d[0]))
    if n[1] < 0:
        n = -n
    cai = np.array((0., 1.))
    q = [a - n * 11, a + d * c * .5 - n * 10, b - n * 7, b + d * 3 + n * 4, b + n * 12 + cai * 26 * larga - d * 2, b + n * 10 + cai * 48 * larga - d * 12, a + d * c * .66 + n * 16 + cai * 16 * larga, a + d * c * .35 + n * 15, a + n * 12]
    m = t.blob(spline([tuple(v) for v in q], 6), T, 13)
    for k, s in ((.3, 6), (.55, 10)):
        t.line(spline([tuple(a + d * c * k), tuple(a + d * c * (k + .25) + n * s), tuple(b + n * 6 + cai * 34 * larga - d * 9)], 5, False), T[1], m)
    t.line(spline([tuple(a - n * 7 + d * 4), tuple(b - n * 5 - d * 4)], 4, False), T[-1], m)
    t.line([tuple(b - n * 6), tuple(b + n * 12 + cai * 25 * larga - d * 3)], OURO[3], m)


def mao(t, p, a, garra=0.):
    P = lambda q: [tuple(v) for v in place(q, p[0], p[1], a)]
    for i, s in enumerate((-9, -3, 3, 8)):
        g = s * (1.1 + garra)
        t.tube(P([(3, s * .6), (13 + 4 * garra, g * .8), (22 + 11 * garra - abs(s) * .5, g * .7)]), 3.1, 1.2, PELE)
    t.blob(spline(P([(-6, -6), (4, -7), (9, 0), (4, 7), (-6, 6)]), 5), PELE, 6)


def coroa(t, K, w, C):
    for s, l, a in ((-15, 30, -34), (-9, 44, -20), (0, 58, -4), (9, 46, 12), (15, 31, 27)):
        b = math.radians(a)
        d = (sin(b), -cos(b))
        n = (d[1], -d[0])
        o = (s, -13 + abs(s) * .25)
        P = [(o[0] - n[0] * 4.4, o[1] - n[1] * 4.4), (o[0] + d[0] * l * .4 - n[0] * 4.8, o[1] + d[1] * l * .4 - n[1] * 4.8), (o[0] + d[0] * l, o[1] + d[1] * l), (o[0] + d[0] * l * .4 + n[0] * 4.8, o[1] + d[1] * l * .4 + n[1] * 4.8), (o[0] + n[0] * 4.4, o[1] + n[1] * 4.4)]
        m = t.blob([tuple(v) for v in K(P)], C, 5, bias=.05)
        t.line([tuple(v) for v in K([(o[0] + d[0] * 4, o[1] + d[1] * 4), (o[0] + d[0] * l * .85, o[1] + d[1] * l * .85)])], C[4], m)
    t.blob(spline([tuple(v) for v in K([(-19, -8), (-10, -15), (2, -17), (13, -14), (18, -7), (12, -9), (0, -11), (-11, -9)])], 4), OURO, 4)
    t.flat([tuple(v) for v in K([(1, -19), (5, -14), (1, -9), (-3, -14)])], CHAMA[2], OURO[0])


def guardia(o):
    F = FASES[int(o['fase'])]
    T, V, R = F['manto'], F['veu'], F['risco']
    t = Tela(W, H, AX, AY)
    w = o['ph'] * 2 * pi
    x0, desce = o['x'], o['fundo'] * 262
    br = 1.6 * sin(w)
    ag = o['agacha']
    Q = lambda q: [tuple(v) for v in np.asarray(place(q, x0, desce, 0))]       # pontos presos ao chão
    G = lambda q: Q([(x * (1 + .2 * ag * min(1, max(0, -y / 60))), y * (1 - .42 * ag)) for x, y in q])   # a saia, que se dobra quando ela se agacha
    # tronco inclina a partir da cintura
    B = lambda q: Q([tuple(v) for v in np.asarray(place([(x, y + 104) for x, y in q], 0, -104 * (1 - .42 * ag) + br, o['lean']))])
    cx, cy = B([(7, -184)])[0]
    v = o['veu']
    # ---- véu: atrás de tudo, uma cortina de neve que nunca para
    for camada, T_ in ((0, V[:4]), (1, V)):                                  # fechado: uma capa às costas
        esq, dirr = [], []
        for i in range(9):
            u = i / 8
            onda = sin(w - u * 5 + camada * 1.4)
            esq.append((-17 - (18 + 28 * camada) * u + onda * (3 + 9 * u) - 10 * (1 - camada), -196 + 192 * u))
            dirr.append((20 + 20 * u + sin(w - u * 5 + 2 + camada) * (2 + 5 * u), -192 + 188 * u))
        P = B([(0, -208)] + esq[:4]) + G(esq[4:]) + G([(-24, 2), (20, 2)]) + G(dirr[4:][::-1]) + B(dirr[:4][::-1])
        m = t.blob(spline(P, 4), T_, 20, bias=-.05 + .06 * camada)
    if v > .02:                                                              # aberto: fitas compridas que o vento dela arrasta para os lados
        for j, (s, a, l, g) in enumerate(((-1, 62, 150, 11), (1, 60, 146, 11), (-1, 34, 166, 13), (1, 32, 162, 13), (-1, 6, 170, 13), (1, 4, 166, 13), (-1, -22, 150, 11), (1, -24, 146, 11), (-1, -46, 118, 8), (1, -48, 114, 8))):
            L, T_ = [], V[1:] + [V[-1]] if j % 4 < 2 else V
            for i in range(9):
                u = i / 8
                b_ = math.radians(a * v + 82 * (1 - v)) + .3 * u
                r = l * u * (.55 + .45 * v)
                on = sin(w - u * 6.4 + j * .9) * (3 + 15 * u) * (.4 + .6 * v)
                L.append((4 + s * (10 + cos(b_) * r) - s * sin(b_) * on * .5, -178 + sin(b_) * r + cos(b_) * on))
            e = np.array(spline(B(L), 5, False), float)
            d = np.gradient(e, axis=0)
            n = np.stack([-d[:, 1], d[:, 0]], 1) / (np.hypot(d[:, 0], d[:, 1])[:, None] + 1e-6)
            u = np.linspace(0, 1, len(e))
            z = np.interp(u, (0, .2, .6, .9, 1), (4, g * 1.1, g * 1.5, g * 1.1, .5))[:, None]
            m = t.blob([tuple(q) for q in e + n * z] + [tuple(q) for q in (e - n * z)[::-1]], T_, 9)
            t.line([tuple(q) for q in (e - n * z * .3)[3:-4]], T_[-1], m)
            t.line([tuple(q) for q in (e + n * z * .45)[4:-8]], T_[1], m)
    # ---- braço de trás
    s0 = B([(24, -146)])[0]
    m0 = Q([o['m0']])[0]
    mao(t, m0, o['a0'], o['garra'])
    braco(t, s0, m0, F['fundo'] + [T[4]], 60)
    # ---- manto: um sino de gelo em facetas
    corpo = B([(-14, -158), (-29, -150), (-27, -128), (-19, -108)]) + G([(-25, -84), (-39, -46), (-57, -12), (-66, 3), (-30, 9), (4, 10), (36, 8), (64, 2), (55, -14), (39, -48), (27, -84)]) + B([(22, -108), (29, -130), (30, -150), (18, -158)])
    m = t.blob(spline(corpo, 5), T, 26, bias=.02)
    for i, x in enumerate((-46, -28, -9, 12, 32, 48)):                       # pregas fundas com um fio de luz ao lado
        q = spline(B([(x * .34, -112)]) + G([(x * .55, -78), (x * .85 + 2 * sin(w + i), -38), (x * 1.12, 3)]), 5, False)
        t.line(q, T[1], m)
        t.line([(a + 2.6, b) for a, b in q], T[5 if i < 4 else 4], m)
    # pano da frente, bordado de ouro e com um risco de gelo no meio
    m2 = t.blob(spline(B([(-9, -112), (13, -112)]) + G([(18, -70), (23, -30), (27, 6), (4, 14), (-17, 7), (-14, -30), (-11, -70)]), 4), F['fundo'], 12)
    for s, q in ((-1, [(-9, -108), (-11, -70), (-14, -30), (-17, 5)]), (1, [(13, -108), (18, -70), (23, -30), (27, 4)])):
        t.line(spline(G(q), 4, False), OURO[3], None)
    for i, y in enumerate((-84, -58, -31, -5)):
        z = 6 + i * 1.3
        t.flat(G([(4, y - z), (4 + z * .8, y), (4, y + z), (4 - z * .8, y)]), R[0])
        t.flat(G([(4, y - z * .5), (4 + z * .4, y), (4, y + z * .5), (4 - z * .4, y)]), R[1 + (i + int(o['ph'] * 4)) % 2])
    # cinto e busto
    t.blob(spline(B([(-20, -114), (0, -109), (24, -114), (23, -106), (0, -101), (-20, -106)]), 4), OURO, 4)
    mb = t.blob(spline(B([(-27, -152), (-12, -160), (8, -158), (28, -152), (27, -132), (18, -114), (2, -110), (-15, -114), (-26, -132)]), 5), T, 15, bias=.06)
    for a, b in (((-24, -146), (-8, -118)), ((27, -146), (12, -118)), ((-16, -154), (-2, -124)), ((20, -154), (8, -124))):
        t.line(B([a, b]), T[2], mb)
    # gola de pontas, como um floco
    for i, a in enumerate((-64, -40, 34, 58)):
        d = (sin(math.radians(a)), -cos(math.radians(a)))
        o_ = (-18 + i * 4 if i < 2 else 14 + (i - 2) * 6, -152)
        t.blob(B([(o_[0] - d[1] * 5, o_[1] + d[0] * 5), (o_[0] + d[0] * 30, o_[1] + d[1] * 30), (o_[0] + d[1] * 5, o_[1] - d[0] * 5)]), COROA, 4)
    # ---- a lamparina no peito
    k = o['luz']
    lx, ly = B([(3, -136)])[0]
    t.flat([(lx + a, ly + b) for a, b in ell(11, 13)], T[0], T[0])
    t.flat([(lx + a, ly + b) for a, b in ell(8.6, 10.4)], CHAMA[0])
    t.flat([(lx + a, ly + 1 + b) for a, b in ell(5 + 2.4 * k, 6 + 3 * k)], CHAMA[1 if k < .4 else 2])
    f = 1 + .22 * sin(w * 3)
    t.flat([(lx - 3, ly + 5), (lx - 3.4, ly - 1), (lx + sin(w * 2), ly - 7 * f), (lx + 3.4, ly - 1), (lx + 3, ly + 5)], CHAMA[3 if k < .8 else 4])
    for u in (-7, 0, 7):
        t.line([(lx + u * .75, ly - 12), (lx + u, ly), (lx + u * .75, ly + 12)], OURO[1])
    t.line([(lx - 7, ly - 12), (lx + 7, ly - 12)], OURO[3])
    t.line([(lx - 7, ly + 12), (lx + 7, ly + 12)], OURO[3])
    # rachas: crescem com a fase, e na última o calor escapa por elas
    rachas = [[(-16, -132), (-24, -120), (-18, -108)], [(20, -140), (26, -128)]] if o['fase'] >= 1 else []
    if o['fase'] >= 2:
        rachas += [[(-8, -126), (-22, -96), (-18, -70), (-34, -40), (-30, -14)], [(12, -124), (24, -92), (20, -66), (38, -34), (34, -8)], [(-18, -70), (-30, -62)], [(20, -66), (30, -56)]]
    if o['quebra']:
        rachas += [[(3, -120), (-6, -90), (8, -60), (-4, -30), (6, 4)], [(-6, -90), (-36, -78)], [(8, -60), (40, -66)], [(-4, -30), (-46, -20)], [(0, -160), (-10, -172)]]
    for q in rachas:
        q = B(q) if q[0][1] < -118 and q[-1][1] < -104 else G(q)
        t.tube(q, 2.6, 1.4, [R[0], R[1], R[2]], ink=T[0])
    # ---- cabeça
    K = lambda q: np.asarray(place([(x * 1.17, y * 1.17 - 3) for x, y in q], cx, cy, o['cab'] + o['lean'] * .4))
    t.tube([tuple(p) for p in np.vstack([K([(-3, 12)]), np.array(B([(1, -156)]))])], 7, 8, PELE[:4])
    for s, q in ((0, [(-12, -8), (-23, 8), (-27, 34), (-23 + 3 * sin(w), 62), (-15 + 4 * sin(w), 82), (-13, 58), (-13, 30), (-8, 12)]),):
        t.blob(spline([tuple(p) for p in K(q)], 5), CABELO, 8)
    coroa(t, K, w, COROA)
    mc = t.blob(spline([tuple(p) for p in K([(-14, -4), (-10, -14), (3, -17), (14, -11), (16, 1), (13, 11), (6, 19), (-2, 16), (-11, 8)])], 6), PELE, 12, bias=.14)
    # franja repartida e mechas da frente
    t.blob(spline([tuple(p) for p in K([(4, -16), (-9, -15), (-17, -4), (-17, 14), (-20, 34 + 2 * sin(w)), (-12, 24), (-10, 6), (-5, -5)])], 5), CABELO, 7, bias=.06)
    t.blob(spline([tuple(p) for p in K([(2, -16), (13, -14), (19, -3), (18, 14), (20, 32 + 2 * sin(w + 1)), (15, 20), (14, 2), (9, -7)])], 5), CABELO, 6, bias=.06)
    ab = o['olho']
    for x, l in ((-3, 3.4), (9, 3)):
        if ab < .25:                                                         # dorme
            t.tube([tuple(p) for p in K([(x - l, 0), (x, 1.6), (x + l, 0)])], 1.3, 1.3, [CABELO[0]] * 3, ink=None)
        else:
            t.flat([tuple(p) for p in K([(x + a, 1 + b * ab) for a, b in ell(l, 3.8)])], R[1], CABELO[0])
            t.flat([tuple(p) for p in K([(x + a, 1 + b * ab) for a, b in ell(l * .5, 2.2)])], R[2])
            t.line([tuple(p) for p in K([(x - l - .5, -3.4 * ab), (x + l + .5, -3 * ab)])], CABELO[0])
    if o['boca'] > .3:
        t.flat([tuple(p) for p in K([(3.4 + a, 11 + b) for a, b in ell(2.6, 1.4 + 3 * o['boca'])])], (44, 52, 100))
    else:
        t.tube([tuple(p) for p in K([(.6, 10.4), (3.4, 11), (6.4, 10.4)])], 1.2, 1.2, [PELE[0]] * 3, ink=None)
    if o['fase'] >= 2 or o['quebra']:                                        # a lágrima de gelo derrete
        t.line([tuple(p) for p in K([(-4, 4), (-5, 9), (-4, 13)])], R[1], mc)
    # ---- braço da frente
    s1 = B([(-25, -146)])[0]
    m1 = Q([o['m1']])[0]
    mao(t, m1, o['a1'], o['garra'])
    braco(t, s1, m1, T, 60)
    # ---- o que está abaixo do chão não se vê; em volta dela o gelo se ergue
    chao = AY + 8
    if o['fundo'] > .01:
        t.a[chao:] = False
    N = ramp('1c3c70 3468a0 60a0c8 a0d0e4 e0f8fc') if o['fase'] != 1 else ramp('2a2464 4c4498 7c74c4 b4ace4 eae4fc')
    if o['fundo'] < .97:
        q = 1 - o['fundo'] * .35
        for i, (x, l, a) in enumerate(((-70, 26, -26), (-52, 17, -12), (68, 24, 25), (52, 15, 12), (-34, 13, -8), (32, 12, 9), (-60, 12, -40), (60, 12, 42))):
            b = math.radians(a)
            x = x * q
            y = 7 - abs(x) * .05 + (5 if i > 3 else 0)
            t.blob([(x0 + x - 7, y), (x0 + x - 3 + sin(b) * l * .5, y - cos(b) * l * .6), (x0 + x + sin(b) * l, y - cos(b) * l), (x0 + x + 5 + sin(b) * l * .4, y - cos(b) * l * .5), (x0 + x + 8, y)], N, 6)
    if o['presa']:                                                           # a mão afundou no gelo: pontas fecham-se em volta dela
        px = o['m1'][0] + x0
        for x, l in ((-17, 20), (-7, 13), (8, 15), (19, 22)):
            t.blob([(px + x - 6, 9), (px + x * .8, 9 - l), (px + x + 6, 9)], N, 5)
    return t.image()


def casca(o):
    """A casca que a veste: lâminas de gelo cruzadas, com um respiro para o rosto."""
    t = Tela(W, H, AX, AY)
    k = o['casca']
    for i, (x, y, l, a, g) in enumerate(((-52, 8, 118, -9, 15), (50, 8, 112, 10, 15), (-30, 11, 142, 7, 15), (30, 11, 136, -8, 14), (0, 13, 104, 2, 17), (-66, 11, 70, -22, 12), (66, 11, 66, 23, 12), (-15, 15, 72, -14, 12), (18, 15, 66, 15, 12))):
        l *= min(1, max(0, k * 1.5 - i * .055))
        if l < 6:
            continue
        b = math.radians(a)
        d = (sin(b), -cos(b))
        n = (-d[1], d[0])
        P = lambda u, v: (x + d[0] * l * u + n[0] * v, y + d[1] * l * u + n[1] * v)
        m = t.blob([P(0, -g), P(.72, -g * .9), P(1, -g * .1), P(.8, g * .8), P(0, g)], CASCA, 9, bias=.04)
        t.line([P(.04, -g * .2), P(.98, -g * .1)], CASCA[5], m)
        t.line([P(.1, g * .4), P(.78, g * .4)], CASCA[2], m)
        t.line([P(.3, -g * .8), P(.45, -g * .2)], CASCA[4], m)
    return t.image()


def mix(a, b, k):
    return {q: (tuple(np.array(a[q]) + (np.array(b[q]) - np.array(a[q])) * k) if isinstance(a[q], tuple) else a[q] + (b[q] - a[q]) * k) for q in a}


def clips():
    c = {}
    tw = lambda *ks: [mix(a, b, suave((i + 1) / n)) for a, b, n in ks for i in range(n)]
    P = lambda q, v=1: [dict(z, ph=(i / len(q) * v) % 1) for i, z in enumerate(q)]
    for f in range(3):
        n = str(f + 1)
        ol = (0., .8, 1.)[f]
        O = lambda **k: {**REST, 'fase': f, 'olho': ol, 'luz': (.5, .7, 1.)[f], **k}
        S = lambda i, m: sin(i / m * 2 * pi)
        r = O()
        if f == 1:
            r = O(m0=(52, -112), m1=(-46, -108), a0=40., a1=130.)
        if f == 2:
            r = O(m0=(58, -122), m1=(-54, -118), a0=20., a1=155., garra=.4, cab=-3.)
        c['idle' + n] = P([dict(r, cab=r['cab'] + 1.6 * S(i, 12), m0=(r['m0'][0], r['m0'][1] + 2 * S(i, 12)), m1=(r['m1'][0], r['m1'][1] - 2 * S(i, 12))) for i in range(12)])
        alto = dict(r, m1=(-52, -238), a1=-80., cab=-8., lean=-3., garra=.7, luz=1., olho=max(ol, .6))
        c['planca' + n] = P(tw((r, alto, 8)) + [dict(alto, m1=(-52 + (-1) ** i, -240)) for i in range(2)])
        baixa = dict(r, m1=(-78, -150), a1=170., cab=5., lean=4., garra=1., luz=1., olho=max(ol, .6))
        c['lanca' + n] = P(tw((alto, baixa, 3), (baixa, alto, 4)))
        ergue = dict(r, m1=(-68, -196), a1=-120., m0=(60, -128), lean=-7., cab=-6., garra=1., olho=max(ol, .7), luz=1.)
        crava = dict(r, m1=(-68, -8), a1=95., m0=(56, -46), agacha=1., lean=-14., cab=-4., garra=.6, presa=1., olho=max(ol, .4), luz=.8)
        c['pfenda' + n] = P(tw((r, ergue, 7)) + [dict(ergue, m1=(-68 + (-1) ** i, -198)) for i in range(2)] + [dict(mix(ergue, crava, .6), presa=0.)])
        c['presa' + n] = P([dict(crava, lean=-14. + 2.4 * S(i, 10), cab=-4. + 5 * S(i, 5), m0=(58 + 4 * S(i, 5), -48), luz=.75 + .25 * S(i, 5)) for i in range(10)], 1)
        afd = dict(r, m0=(20, -150), m1=(-16, -146), a0=-70., a1=-100., olho=0., cab=7.)
        c['afunda' + n] = P(tw((r, afd, 4), (afd, dict(afd, fundo=1.), 8)))
        c['emerge' + n] = P(tw((dict(afd, fundo=1.), dict(r, fundo=0., m0=(74, -168), m1=(-70, -164), a0=-30., a1=-150., garra=.8, veu=.35, cab=-6.), 8), (dict(r, m0=(74, -168), m1=(-70, -164), a0=-30., a1=-150., garra=.8, veu=.35, cab=-6.), r, 5)))
        c['hurt' + n] = [dict(r, cab=-9., lean=-4.)]
        if f:
            abre = dict(r, m0=(104, -158), m1=(-100, -154), a0=-12., a1=-168., veu=1., cab=-5., garra=.7, boca=1., luz=1., olho=1.)
            c['pveu' + n] = P(tw((r, dict(r, m0=(18, -146), m1=(-12, -142), a0=-60., a1=-110., cab=7., olho=.1), 5), (dict(r, m0=(18, -146), m1=(-12, -142), a0=-60., a1=-110., cab=7., olho=.1), abre, 6)))
            c['veu' + n] = P([dict(abre, veu=1. + .08 * S(i, 10), m0=(104, -158 + 4 * S(i, 10)), m1=(-100, -154 - 4 * S(i, 10))) for i in range(10)])
            c['fveu' + n] = P(tw((abre, r, 7)))
            ant = O(fase=f - 1, olho=(0., .8)[f - 1], luz=.5)
            dor = dict(ant, m0=(24, -152), m1=(-18, -150), a0=-110., a1=-70., cab=12., lean=6., luz=1., quebra=1., olho=.0)
            solta = dict(r, m0=(88, -190), m1=(-84, -188), a0=-50., a1=-130., veu=.75, cab=-10., boca=1., garra=1., olho=1., luz=1.)
            c['muda' + n] = P(tw((ant, dor, 6)) + [dict(dor, x=1.5 * (-1) ** i) for i in range(4)] + tw((dict(dor, fase=f, quebra=0.), solta, 4)) + [dict(solta, veu=.75 + .06 * (-1) ** i) for i in range(3)] + tw((solta, r, 5)), 2)
        if f == 2:
            sopro = dict(r, m0=(34, -142), m1=(-10, -166), a0=-20., a1=-40., cab=6., lean=4., boca=.0, luz=.3)
            c['pfrio3'] = P(tw((r, dict(sopro, cab=-9., lean=-4.), 6), (dict(sopro, cab=-9., lean=-4.), dict(sopro, boca=1.), 4)))
            braz = dict(r, m0=(74, -204), m1=(-70, -202), a0=-58., a1=-122., cab=-12., boca=.7, luz=.12, veu=.4, garra=.8)
            c['frio3'] = P(tw((dict(sopro, boca=1.), braz, 4)) + [dict(braz, veu=.4 + .05 * S(i, 10), x=.8 * (-1) ** i) for i in range(10)], 1)
            c['ffrio3'] = P(tw((braz, dict(r, m0=(60, -92), m1=(-56, -88), a0=70., a1=110., lean=5., cab=10.), 4), (dict(r, m0=(60, -92), m1=(-56, -88), a0=70., a1=110., lean=5., cab=10.), r, 5)))
            fim0 = dict(r, m0=(64, -96), m1=(-60, -92), a0=80., a1=100., lean=-9., cab=-14., quebra=1., luz=1., boca=.6)
            fim1 = dict(r, m0=(14, -134), m1=(-8, -132), a0=-140., a1=-40., lean=0., cab=8., quebra=1., luz=1., olho=0.)
            c['dying'] = P(tw((r, fim0, 4)) + [dict(fim0, x=1.5 * (-1) ** i) for i in range(3)] + tw((fim0, fim1, 7), (fim1, dict(fim1, cab=12.), 4)))
    c['casca'] = [dict(casca=(i + 1) / 7) for i in range(7)]
    return c


def quadro(o):
    return kit.menor(casca(o) if 'casca' in o else guardia(o), EK)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    c = clips()
    if len(sys.argv) > 2:
        prova(sys.argv[1], [q for k in sys.argv[2].split(',') for q in c[k][::max(1, len(c[k]) // int(sys.argv[3]))]], quadro, 8)
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/guardia.png'), c, quadro, 14, (W, AX, AY, EK))

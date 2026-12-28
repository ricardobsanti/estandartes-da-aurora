# Peças da Clareira dos Carvalhos (Capítulo III): o carvalho tombado que serve de ponte, os tocos cortados, o poleiro da
# Mãe-da-Lua, o carvalho velho e o que ficou no chão. Madeira fria de noite; só a lua e as lanternas têm cor.
#   python mata.py            → dist/isometrico/assets/mata.png e dist/isometrico/grove-atlas.js
#   python mata.py prova.png  → folha de prova
import json, math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from pintura import *
import ermitao as kit

EK = .56
CASCA = ramp('14161f 23242e 363640 50504f 706c62 948c78 bcb296')
CERNE = ramp('1c1a20 32292c 4e3c36 6e5442 8e7052 b09068 d0b48a')
MUSGO = ramp('13231f 1f3a30 33573c 52794a 7c9c58 b4c47c')
FOLHA = ramp('0f1d20 17302d 234840 366456 54866a 86ac80')
LUAR = ramp('2a3c4c 4c6c7c 84a8ac c0dcd0 f4fbe8')
COGU = ramp('2c3848 5c7480 9cb8b4 d8e8d8 fcfff0')
FERRO = ramp('151a26 2c3644 4c5a68 7c8c94 b4c0bc')
sin, cos, rad = math.sin, math.cos, math.radians
ell = lambda rx, ry, n=30: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * math.pi, n, endpoint=False)]


def ruga(t, m, T, seed, passo=6, claro=None):
    """Casca: veios verticais quebrados, com a beira clara de um lado."""
    ys, xs = np.nonzero(m)
    if not len(xs):
        return
    for x in range(xs.min(), xs.max() + 1):
        for y in range(ys.min(), ys.max() + 1):
            if not m[y, x]:
                continue
            k = x + 3.2 * sin(y * .07 + seed) + 1.6 * sin(y * .19 + x * .05)
            c = int(k // passo)
            f = k - c * passo
            if f < 1.7 and rnd(c, (y + c * 7) // 17, seed) > .22:
                t.rgb[y, x] = T[0] if f < 1 else T[1]
            elif f < 2.9 and rnd(c, (y + c * 7) // 17, seed) > .4:
                t.rgb[y, x] = np.minimum(255, t.rgb[y, x] * 1.22 + 4)


def musgo(t, x, y, r, seed, T=MUSGO):
    for i in range(int(r)):
        a, d = rnd(i, seed) * 6.28, rnd(i, seed, 2) ** .6 * r
        t.blob(place(ell(3.6 + 2 * rnd(i, seed, 4), 2.8, 9), x + cos(a) * d, y + sin(a) * d * .5), T[1:] if i % 3 else T[2:], 3, ink=T[0])


def fiapo(t, x, y, L, seed, T=MUSGO):
    """Barba-de-velho pendurada."""
    u = x
    for i in range(int(L)):
        u += (rnd(i // 4, seed) - .5) * .8
        t.set(u, y + i, T[3 if i % 5 < 2 else 2])
        if i % 4 == 1:
            t.set(u + (1 if i % 8 < 4 else -1), y + i, T[4 if i % 3 else 2])


def cogumelo(t, x, y, r, h, T=COGU):
    t.tube([(x + 1, y), (x, y - h * .6), (x, y - h)], r * .3, r * .24, T[1:4])
    t.blob(place(spline([(-r, 1), (-r * .8, -r * .6), (0, -r * .95), (r * .8, -r * .6), (r, 1), (0, r * .3)], 5), x, y - h), T, r * .8, bias=.06)


# ---------- Carvalho tombado ----------
# As paredes do tronco são pintadas de frente e assentadas coluna a coluna no chão isométrico, como as paredes das salas.
LARG, ALT = 286, 92                       # medidas finais, em pontos do jogo


def fundo():
    """Lado de lá: por dentro da casca, com a borda de cima quebrada e a lua batendo nela."""
    w, h = int(LARG / EK), int(ALT / EK)
    t = Tela(w, h, 0, h - 8)
    top = lambda x: max(5, 104 + 13 * sin(x * .021 + 1) + 7 * sin(x * .063) + 9 * rnd(int(x // 13), 1) - (46 * max(0, 1 - abs(x - 176) / 34)) - (34 * max(0, 1 - abs(x - 392) / 26)) - 62 * max(0, 1 - x / 42) - 40 * max(0, 1 - (w - x) / 34))
    xs = np.arange(0, w, 3)
    fora = [(x + 7, -top(x) - 8) for x in xs] + [(w, 0), (0, 0)]
    m = t.blob(fora, CASCA[1:], 7, bias=.0)
    ruga(t, m, CASCA, 2)
    m = t.blob([(x, -top(x)) for x in xs] + [(w, 4), (0, 4)], CERNE[1:5], 46, bias=-.05)
    M = np.array(CERNE)
    ys, cx = np.nonzero(m)
    for y, x in zip(ys, cx):                                     # veio ao comprido, mais escuro no fundo da curva
        z = max(0, (h - 8 - y) / max(6, top(x)))
        g = sin(y * .55 + 1.6 * sin(x * .017 + y * .05) + 2 * sin(x * .006)) + .5 * rnd(x // 21, y // 3)
        k = .9 + 3.1 * z ** 1.3 + .8 * g
        if z > .93:
            k += 1.2
        k = max(0, min(6, int(k)))
        t.rgb[y, x] = M[k]
        if g > 1.28 or g < -.9 and rnd(x // 30, y // 2) > .5:
            t.rgb[y, x] = M[max(0, k - 2)]
    for x in range(26, w - 20, 44):                              # anéis de fungo e nós
        if rnd(x, 4) > .45:
            y = -28 - 44 * rnd(x, 6)
            for r in (9, 6, 3):
                t.line(place(ell(r * 1.5, r), x, y), CERNE[0 if r != 6 else 2], m)
    for x in xs[1:]:                                             # borda viva: a luz da lua corre pelo lascado
        a, b = (x - 3, -top(x - 3)), (x, -top(x))
        t.line([a, b], CERNE[6])
        t.line([(a[0], a[1] + 1), (b[0], b[1] + 1)], CERNE[5], m)
        if rnd(x, 9) > .72:
            t.line([b, (x - 2, -top(x) + 9 + 12 * rnd(x, 3))], CERNE[1], m)
    for x, r in ((68, 13), (128, 11), (222, 15), (300, 12), (352, 9), (446, 13)):
        musgo(t, x, -top(x) - 3, r, x)
        for i in range(5):
            fiapo(t, x - r + i * r * .5, -top(x) + 1, 10 + 34 * rnd(x, i), x + i)
    for x, y, r in ((96, -30, 8), (108, -40, 6), (103, -20, 5), (262, -34, 9), (276, -46, 6), (270, -22, 6), (414, -30, 7), (424, -40, 5)):   # prateleiras de cogumelo
        t.blob(place(spline([(-r * 1.3, 0), (-r * .6, -r * .5), (r * .7, -r * .5), (r * 1.3, 0), (0, r * .45)], 5), x, y), COGU, r * .6, bias=.02)
    return kit.menor(t.image(), EK)


def frente():
    """Lado de cá: a beira baixa da casca e, sobre a ravina, a barriga do tronco com raízes e barba-de-velho."""
    w, h = int(LARG / EK), int(ALT / EK)
    zero = 40
    t = Tela(w, h, 0, zero)
    r0, r1 = (430 - 300) * 2 / 3 / EK - 8, (566 - 300) * 2 / 3 / EK + 8          # trecho da ravina, na mesma escala
    top = lambda x: 15 + 4 * sin(x * .037 + 2) + 4 * rnd(int(x // 11), 5) + 9 * max(0, 1 - abs(x - 250) / 40)
    def pe(x):
        k = max(0, min(1, (x - r0) / 26, (r1 - x) / 26))
        return 8 + 3 * rnd(int(x // 15), 8) + 48 * math.sin(k * math.pi / 2)
    xs = np.arange(0, w, 3)
    m = t.blob([(x, -top(x)) for x in xs] + [(x, pe(x)) for x in xs[::-1]], CASCA[1:6], 26, bias=-.06, light=(-.2, -.95))
    ys, cx = np.nonzero(m)
    for y, x in zip(ys, cx):                                     # veios ao comprido e sombra na barriga
        v = max(0, (y - zero + top(x)) / (top(x) + pe(x)))
        g = sin(y * .62 + 2 * sin(x * .021 + y * .04)) + .7 * rnd(x // 17, y // 4)
        k = 4.6 - 4.4 * v ** 1.1 + .9 * g
        k = max(0, min(5, int(k)))
        t.rgb[y, x] = CASCA[k]
        if g < -.8:
            t.rgb[y, x] = CASCA[max(0, k - 2)]
    for x in xs[1:]:
        t.line([(x - 3, -top(x - 3)), (x, -top(x))], CERNE[6])
        t.line([(x - 3, -top(x - 3) + 1), (x, -top(x) + 1)], CERNE[4], m)
        t.line([(x - 3, -top(x - 3) + 3), (x, -top(x) + 3)], CERNE[2], m)
    for x, r in ((30, 9), (150, 14), (188, 10), (318, 14), (372, 9), (470, 11)):
        musgo(t, x, -top(x) + 3, r, x + 5)
    for i in range(26):
        x = r0 + 14 + rnd(i, 31) * (r1 - r0 - 28)
        fiapo(t, x, pe(x) - 6, 8 + 24 * rnd(i, 33), i)
    for x, d in ((r0 + 40, -18), (r0 + 88, 16), (r1 - 44, 12)):  # raízes finas que pendem no vão
        t.tube([(x, pe(x) - 8), (x + d * .5, pe(x) + 8), (x + d, pe(x) + 26)], 3.4, 1, CASCA[1:5])
    return kit.menor(t.image(), EK)


def raizame():
    """A boca do tronco: o disco de raízes arrancado do chão, alto do lado de lá e baixo do lado de cá."""
    t = Tela(300, 330, 150, 232)
    Q = lambda y, z: (-y * 1.19, y * .6 - z * 1.0)               # plano da boca: y do chão e altura
    R0, zc = 46, 40
    ang = [(a, L, i) for i, (a, L) in enumerate(((172, 92), (156, 118), (141, 96), (126, 136), (112, 104), (99, 128), (87, 92), (74, 108), (60, 70), (190, 74), (206, 58)))]
    for a, L, i in ang:                                          # raízes em leque; as da frente ficam rentes ao chão
        b = rad(a)
        p = [(cos(b) * (R0 - 6) * -1, zc + sin(b) * (R0 - 6))]
        for j in range(1, 5):
            k = j / 4
            w = b + .22 * sin(i * 2.1 + j * 1.3)
            d = R0 - 6 + (L - R0 + 20) * k
            p.append((-cos(w) * d, max(-6 + 4 * rnd(i, j), zc + sin(w) * d)))
        t.tube([Q(*q) for q in p], 11 - (i % 3) * 1.6, 1.6, CASCA[1:6], bias=.0)
        for s in (-1, 1):                                        # radículas
            y, z = p[2]
            t.tube([Q(y, z), Q(y - cos(b + s * .7) * 14, z + sin(b + s * .7) * 14), Q(y - cos(b + s * .9) * 30, z + sin(b + s * .9) * 26)], 3.4, .8, CASCA[1:5])
    # Aro lascado: a grossura da madeira em volta da passagem.
    out, inn = [], []
    for a in np.linspace(28, 208, 40):
        r = 9 * rnd(int(a // 6), 3)
        b = rad(a)
        out.append(Q(-cos(b) * (R0 + 5 + r), max(-4, zc + sin(b) * (R0 + 3 + r))))
        inn.append(Q(-cos(b) * (R0 - 11), max(-4, zc + sin(b) * (R0 - 11))))
    m = t.blob(out + inn[::-1], CERNE[1:], 9, bias=.02)
    for k in (.25, .5, .75):
        t.line([(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k) for p, q in zip(out, inn)], CERNE[2], m)
    for i in range(0, 40, 5):
        t.line([out[i], inn[i]], CERNE[1], m)
    for i in (6, 13, 20, 27, 34):
        musgo(t, out[i][0], out[i][1], 9, i)
        fiapo(t, inn[i][0], inn[i][1], 8 + 14 * rnd(i, 3), i)
    return kit.menor(t.image(), EK)


# ---------- Tocos ----------
def base(t, r, h, seed, raizes=7):
    """Toco: raízes que agarram o chão, casca em volta e o corte por cima."""
    for i in range(raizes):
        a = i / raizes * 2 * math.pi + seed
        if sin(a) < -.75:
            continue
        x, y = cos(a) * r, sin(a) * r * .5
        L = r * (.55 + .45 * rnd(i, seed))
        t.tube([(x * .7, y * .7 - h * .3), (x + cos(a) * L * .35, y + sin(a) * L * .2 - 5), (x + cos(a) * L, y + sin(a) * L * .5 + 3)], r * .24, 2, CASCA[1:6], bias=-.02)
    corpo = [(-r * 1.08, 0), (-r * .93, -h * .5), (-r * .95, -h), (r * .95, -h), (r * .93, -h * .5), (r * 1.08, 0), (r * .76, r * .4), (0, r * .54), (-r * .76, r * .4)]
    m = t.blob(corpo, CASCA[1:6], r * .62, bias=-.08)
    ruga(t, m, CASCA, seed + 1, 7)
    return m


def aneis(t, x, y, rx, ry, seed, T=CERNE):
    m = t.blob(place(ell(rx, ry), x, y), T[4:], rx, bias=.1)
    ys, xs = np.nonzero(m)
    for py, px in zip(ys, xs):
        u, v = (px - t.ox - x) / rx, (py - t.oy - y) / ry
        a, d = math.atan2(v, u), math.hypot(u, v) * (1 + .05 * sin(3 * math.atan2(v, u) + seed))
        k = 5 if (d * 7.5) % 1 > .34 else 3
        if d > .93:
            k = 2
        elif abs(((a * 9 / 6.283 + seed) % 1) - .5) < .02 + .03 * rnd(int(a * 9 / 6.283 + 20), seed) and d > .3:
            k = 2
        elif u + v < -.5 and k == 5:
            k = 6
        t.rgb[py, px] = T[k]
    return m


def toco(k):
    t = Tela(190, 170, 95, 122)
    r, h = ((40, 34), (32, 25), (46, 42), (36, 30))[k]
    base(t, r, h, k * 1.7 + .4)
    aneis(t, 0, -h, r * .95, r * .5, k)
    if k == 0:                                                   # broto novo: um deles não desistiu
        t.tube([(8, -h - 4), (10, -h - 18), (6, -h - 30)], 2, 1.2, MUSGO[2:])
        for x, y, a in ((6, -h - 30, -100), (7, -h - 26, -30), (9, -h - 20, -160), (9, -h - 14, -10)):
            t.blob(place(spline([(0, -1), (7, -5), (14, 0), (7, 5), (0, 1)], 4), x, y, a), MUSGO[2:], 4, bias=.08)
    if k == 1:
        musgo(t, -14, -h + 2, 13, 3)
        for x, y, q in ((16, 14, 6), (26, 8, 5), (21, 18, 4)):
            cogumelo(t, x, y, q, q * 1.5)
    if k == 2:                                                   # o machado esquecido
        t.tube([(2, -h - 6), (22, -h - 38), (38, -h - 60)], 3.4, 3, CERNE[2:6], smooth=False)
        t.blob([(-8, -h - 5), (-2, -h - 20), (9, -h - 23), (13, -h - 14), (6, -h - 3)], FERRO, 5, bias=.05)
        t.line([(-8, -h - 5), (-2, -h - 20)], FERRO[4])
        t.line([(-14, -h - 1), (8, -h - 1)], CERNE[0])
    if k == 3:                                                   # lanterna que alguém ainda acende
        t.blob([(-8, -h - 18), (8, -h - 18), (9, -h - 3), (-9, -h - 3)], ramp('6a3a1c d08a34 ffd070 fff4c0'), 8, bias=.15)
        for x in (-9, 0, 9):
            t.line([(x, -h - 18), (x, -h - 2)], FERRO[1])
        t.blob([(-11, -h - 18), (11, -h - 18), (4, -h - 26), (-4, -h - 26)], FERRO, 4)
        t.blob([(-11, -h - 3), (11, -h - 3), (10, -h + 1), (-10, -h + 1)], FERRO, 3)
        t.line(place(ell(5, 6, 14), 0, -h - 30), FERRO[2])
    return kit.menor(t.image(), EK)


def poleiro():
    """O toco alto da arena: o raio o quebrou, e as garras gastaram a beira. É daqui que ela canta."""
    t = Tela(210, 220, 105, 164)
    r, h = 40, 62
    base(t, r, h, 2.3, 9)
    for i, (x, L) in enumerate(((-34, 10), (-26, 19), (22, 26), (30, 38), (36, 20))):    # lascas atrás do corte
        t.blob([(x - 6, -h + 2), (x - 1, -h - L), (x + 6, -h + 3)], CERNE[1:6], 5, bias=.0)
    aneis(t, 0, -h, r * .95, r * .5, 5)
    for i in range(5):                                           # marcas de garra
        x = -30 + i * 9
        t.line([(x, -h + 13 + abs(i - 2)), (x - 2, -h + 26 + 6 * rnd(i, 3))], CERNE[5])
        t.line([(x + 1, -h + 13 + abs(i - 2)), (x - 1, -h + 26 + 6 * rnd(i, 3))], CASCA[0])
    t.line([(9, -h + 18), (4, -h + 34), (12, -h + 46), (6, 4)], CASCA[0])
    musgo(t, 30, -14, 13, 6)
    musgo(t, -32, 2, 11, 9)
    return kit.menor(t.image(), EK)


def tora(k):
    """Tronco cortado, deitado ao longo de um dos eixos do chão."""
    t = Tela(230, 170, 115, 105)
    d = 1 if k == 0 else -1
    a, b = (-62, -31 * d), (58, 29 * d)
    r = 19
    n = (-9 * d, -17)
    m = t.blob([(a[0], a[1] - r * 2), (b[0], b[1] - r * 2), (b[0] + 8, b[1] - r), (b[0], b[1] + 2), (a[0], a[1] + 2), (a[0] - 8, a[1] - r)], CASCA[1:6], 17, bias=-.02)
    for i in range(18):
        u = rnd(i, k) * .86
        v = 4 + 30 * rnd(i, k, 3)
        x, y = a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - v
        L = 10 + 20 * rnd(i, 7)
        t.line([(x, y), (x + L, y + L * .5 * d)], CASCA[0 if i % 3 else 5], m)
    aneis(t, b[0] + 2, b[1] - r + 1, 12, r, k + 2)
    musgo(t, -24, -12 * d - r * 2 + 3, 13, k)
    if k:
        for x, y, q in ((-30, 22, 6), (-20, 27, 5)):
            cogumelo(t, x, y - 10, q, q * 1.4)
    return kit.menor(t.image(), EK)


def anel(k):
    """Tufo do círculo de cogumelos."""
    t = Tela(80, 60, 40, 42)
    for i, (x, y, r) in enumerate((((-10, 2, 6), (2, 5, 8), (12, 0, 5)), ((-6, 3, 8), (8, 5, 6)), ((-12, 4, 5), (-3, 0, 6), (6, 4, 7), (15, 2, 4)))[k]):
        cogumelo(t, x, y, r, r * 1.5 + rnd(i, k) * 4)
    for i in range(6):
        x = -18 + i * 7
        t.line([(x, 8), (x + (i % 3 - 1) * 2, 1)], MUSGO[3 if i % 2 else 2])
    return kit.menor(t.image(), EK)


def pedra(k):
    t = Tela(110, 90, 55, 60)
    f = (((-30, 6), (-26, -16), (-6, -28), (18, -22), (30, -4), (24, 12), (-8, 18)), ((-20, 6), (-18, -10), (-2, -18), (14, -12), (20, 4), (4, 12)), ((-36, 8), (-34, -8), (-14, -20), (4, -14), (22, -18), (36, -2), (30, 12), (0, 18)))[k]
    m = t.blob(f, FERRO, 15, bias=-.1)
    for i in range(5):
        x, y = -20 + 40 * rnd(i, k), -16 + 24 * rnd(i, k, 2)
        t.line([(x, y), (x + 7, y + 4), (x + 5, y + 9)], FERRO[0 if i % 2 else 3], m)
    musgo(t, f[2][0], f[2][1] + 4, 12, k + 40)
    return kit.menor(t.image(), EK)


def penas(k):
    """Penas caídas no chão."""
    t = Tela(80, 50, 40, 28)
    for i, (x, y, a) in enumerate((((-8, 0, 20), (8, 6, 165)), ((0, 0, -25),), ((-10, 4, 60), (4, -4, 190), (12, 6, 10)))[k]):
        f = [(-14, -1), (-4, -4), (8, -3.6), (14, 0), (6, 3.4), (-6, 3)]
        m = t.blob(place(spline(f, 4), x, y, a), CASCA[2:], 4, bias=.08)
        t.line(place([(-14, 0), (12, 0)], x, y, a), CASCA[6], m)
        for u in (-5, 1, 7):
            t.line(place([(u, -3), (u + 2, 3)], x, y, a), CASCA[1], m)
    return kit.menor(t.image(), EK)


def carvalho():
    """O carvalho velho: o único que ficou de pé. Tronco oco, raízes largas e a copa que pega a lua por cima."""
    t = Tela(380, 400, 190, 330)
    for i, (a, L) in enumerate(((170, 96), (150, 84), (122, 70), (92, 60), (62, 74), (34, 88), (12, 96))):
        b = rad(a)
        t.tube([(cos(b) * 26, -52), (cos(b) * 44, sin(b) * 14 - 20), (cos(b) * L * .8, sin(b) * L * .34 - 4), (cos(b) * L, sin(b) * L * .42 + 4)], 17, 3, CASCA[1:6], bias=-.04)
    m = t.blob(spline([(-52, 8), (-42, -40), (-38, -100), (-50, -160), (-30, -200), (30, -200), (44, -150), (36, -96), (42, -40), (54, 8), (20, 20), (-20, 20)], 6), CASCA[1:6], 30, bias=-.06)
    ruga(t, m, CASCA, 5, 8)
    for p, r0, r1 in ((((-34, -150), (-74, -196), (-112, -214)), 15, 6), (((30, -150), (66, -188), (110, -200)), 14, 6), (((0, -180), (-10, -230), (-30, -268)), 13, 5), (((14, -184), (40, -232), (64, -260)), 11, 5)):
        t.tube(p, r0, r1, CASCA[1:6], bias=-.04)
    oco = t.blob(spline([(-20, -28), (-24, -62), (-10, -92), (10, -88), (20, -58), (16, -26), (-2, -18)], 6), CERNE[:2], 20, bias=-.3, ink=CERNE[4])
    t.line([(-19, -30), (-23, -62), (-10, -91)], CERNE[5], oco)
    # Copa em três camadas: escura atrás, clara no alto onde a lua bate.
    nuv = []
    for i in range(46):
        a, d = rnd(i, 60) * 6.283, rnd(i, 61) ** .5
        nuv.append((cos(a) * d * 146, -238 + sin(a) * d * 66 - 10, 20 + 14 * rnd(i, 62), i))
    for x, y, r, i in sorted(nuv, key=lambda n: -n[1]):
        alto = (-(y + 178)) / 130
        T = FOLHA[:4] if alto < .25 else FOLHA[:5] if alto < .62 else FOLHA[1:]
        g = [(cos(e) * r * (1 + .16 * sin(e * 5 + i)), sin(e) * r * .78 * (1 + .14 * sin(e * 7 + i * 2))) for e in np.linspace(0, 6.283, 34, endpoint=False)]
        q = t.blob(place(g, x, y), T, r * .8, bias=-.1, ink=FOLHA[0])
        for j in range(int(r * .9)):
            u, v = x + (rnd(j, i) - .5) * r * 1.7, y + (rnd(j, i, 3) - .5) * r * 1.3
            c = T[min(len(T) - 1, (3 if v < y - r * .12 else 1) + (j % 2))]
            t.dots([p for p in ((u, v), (u + 1, v), (u + 2, v + 1), (u - 1, v + 1)) if q[int(min(t.h - 1, max(0, round(p[1]) + t.oy))), int(min(t.w - 1, max(0, round(p[0]) + t.ox)))]], c)
    for i in range(16):
        x = -120 + i * 16
        fiapo(t, x, -186 + 14 * sin(i * 1.9) - 16 * (abs(i - 7.5) > 5), 16 + 44 * rnd(i, 70), i + 70)
    musgo(t, -36, -30, 16, 71)
    musgo(t, 38, -8, 15, 72)
    return kit.menor(t.image(), EK)


# ---------- Folha ----------
FATIA = 12


def assenta(im, zero, vai):
    """Põe a parede pintada de frente no eixo x do chão: cada coluna desce meio ponto."""
    a = np.asarray(im)
    out = []
    for c in range(0, a.shape[1], FATIA):
        p = a[:, c:c + FATIA]
        s = np.zeros((a.shape[0] + FATIA // 2 + 1, p.shape[1], 4), np.uint8)
        for u in range(p.shape[1]):
            s[u // 2:u // 2 + a.shape[0], u] = p[:, u]
        out.append((Image.fromarray(s), 0, zero))
    return out


def trabalho(j):
    f, a, ax, ay = j
    if f == 'fundo':
        im = fundo()
        return assenta(im, im.height - round(8 * EK), 1)
    if f == 'frente':
        return assenta(frente(), round(40 * EK), 1)
    return [(globals()[f](*a), round(ax * EK), round(ay * EK))]


def lista():
    return dict(fundo=[('fundo', (), 0, 0)], frente=[('frente', (), 0, 0)], raizame=[('raizame', (), 150, 232)], toco=[('toco', (k,), 95, 122) for k in range(4)], poleiro=[('poleiro', (), 105, 164)],
                tora=[('tora', (k,), 115, 105) for k in range(2)], anel=[('anel', (k,), 40, 42) for k in range(3)], pedra=[('pedra', (k,), 55, 60) for k in range(3)], penas=[('penas', (k,), 40, 28) for k in range(3)],
                carvalho=[('carvalho', (), 190, 330)])


def main():
    from concurrent.futures import ProcessPoolExecutor
    J = lista()
    with ProcessPoolExecutor(6) as ex:
        res = iter(list(ex.map(trabalho, [j for k in J for j in J[k]])))
    itens, pos = [], {}
    for k in J:
        fr = [q for _ in J[k] for q in next(res)]
        pos[k] = [None] * len(fr)
        for n, (im, ax, ay) in enumerate(fr):
            x0, y0, x1, y1 = im.getchannel('A').getbbox()
            itens.append((y1 - y0, im.crop((x0, y0, x1, y1)), k, n, x0 - ax, y0 - ay))
    itens.sort(key=lambda t: -t[0])
    W, x, y, alt, put = 1024, 0, 0, 0, []
    for h, im, k, n, dx, dy in itens:
        if x + im.width > W:
            x, y, alt = 0, y + alt + 1, 0
        put.append((x, y, im))
        pos[k][n] = [x, y, im.width, h, dx, dy]
        x += im.width + 1
        alt = max(alt, h)
    s = Image.new('RGBA', (W, y + alt))
    for px, py, im in put:
        s.paste(im, (px, py))
    if len(sys.argv) > 1:
        f = Image.new('RGBA', s.size, (30, 34, 50, 255))
        f.alpha_composite(s)
        f.save(sys.argv[1])
        return
    here = os.path.dirname(os.path.abspath(__file__))
    q = s.convert('RGB').quantize(250, dither=0)
    out = Image.fromarray(np.where(np.asarray(s)[..., 3] > 0, np.asarray(q) + 1, 0).astype(np.uint8), 'P')
    out.putpalette([0, 0, 0] + q.getpalette()[:750])
    p = os.path.join(here, '../../dist/isometrico/assets/mata.png')
    out.save(p, transparency=0, optimize=True)
    with open(os.path.join(here, '../../dist/isometrico/grove-atlas.js'), 'w', encoding='utf8', newline='\n') as o:
        o.write('/* Gerado por tools/battle-frames/mata.py: peças da Clareira dos Carvalhos em assets/mata.png.\n * Quadro: [x, y, largura, altura, dx, dy], com dx e dy contados a partir do ponto da peça no chão. */\n(function(root){\n  root.AuroraGroveAtlas=')
        o.write(json.dumps(pos, separators=(',', ':'), default=int))
        o.write(";\n})(typeof window==='undefined'?globalThis:window);\n")
    print(s.size, os.path.getsize(p) // 1024, 'KB')


if __name__ == '__main__':
    main()

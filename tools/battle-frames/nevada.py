# Peças da Vila Soterrada (Capítulo IV): casas engolidas pela neve, pinheiros, braseiros, a fonte quente e as lembranças presas no gelo.
# Um tom só, azul de noite; a cor quente é das chamas, que são desenhadas ao vivo por snowbound-art.js.
#   python nevada.py            → dist/isometrico/assets/nevada.png e dist/isometrico/snowbound-atlas.js
#   python nevada.py prova.png  → folha de prova
import sys
import aldeia as A
from aldeia import *

NEVE = ramp('16223c 263a5c 3e5e82 6488a4 94b6c4 c4dde0 eef8f6')
SOMBRA = ramp('121b32 1c2b4a 2c4466 46668a 6c90a8')
PEDRA = A.PEDRA = ramp('0f1524 1b2438 2b384f 42526a 5f7286 8496a2 b0c0c4')
MADEIRA = A.MADEIRA = ramp('0e0d16 1c1a28 30293a 4a3c48 6a5658 8c7670 b8a494')
PINHO = ramp('08121e 0f2030 183446 24505c 38706e 5c9486')
GELO = ramp('0e2244 1a4474 2e70a4 58a4cc 9cd8ea e8fbff')
FERRO = ramp('0b0d18 191e2e 2c3548 48566c 6e8094 a0b0ba')
PANO = ramp('2a1020 521c2c 84303a b0524a d48a68')
A.MUSGO = SOMBRA + [SOMBRA[-1]]
LUZ = ramp('5a2c1a a85a1e e09a3a ffd070 fff4c0')
sub = np.subtract


def neve(t, pts, r=7, T=None, bias=.04, desce=5, seed=0):
    """Camada de neve: contorno redondo por cima e línguas por baixo. pts: linha de cima, da esquerda para a direita."""
    p = np.array(pts, float)
    baixo = []
    n = max(4, int(np.hypot(*(p[-1] - p[0])) / 9))
    q = spline(p, 8, False)
    for i in range(n + 1):
        k = min(len(q) - 1, int(i / n * (len(q) - 1)))
        baixo.append((q[k][0], q[k][1] + r * 1.1 + (desce * (1.1 if i % 2 else .2) * (.6 + .8 * rnd(i, seed)))))
    return t.blob(np.concatenate([q - (0, r * .5), spline(baixo[::-1], 4, False)]), T or NEVE[1:], r, bias=bias, ink=NEVE[0])


def monte(t, x, y, w, h, seed, T=None):
    A_ = [(x - w, y)] + [(x - w + 2 * w * i / 8, y - h * sin(pi * i / 8) ** .7 * (.85 + .3 * rnd(i, seed))) for i in range(1, 8)] + [(x + w, y), (x + w * .5, y + h * .3), (x, y + h * .42), (x - w * .5, y + h * .3)]
    m = t.blob(spline(A_, 5), T or NEVE[1:], max(7, h * .8), bias=.0, ink=NEVE[0])
    for i in range(3):
        a = x - w * .5 + w * .5 * i
        t.line(spline([(a - w * .2, y - h * (.2 + .1 * i)), (a, y - h * (.3 + .1 * i)), (a + w * .22, y - h * .2)], 5, False), NEVE[2], m)
    return m


def sincelos(t, a, b, n, seed, L=14):
    for i in range(n):
        u = (i + .5 * rnd(i, seed)) / n
        x, y = a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u
        l = L * (.35 + .8 * rnd(i, seed, 2))
        t.flat([(x - 2, y - 1), (x + 2, y - 1), (x, y + l)], GELO[3], GELO[0])
        t.set(x - 1, y + 1, GELO[5])


def casa(k):
    """0: enterrada até a janela, ainda acesa; 1: só o telhado de fora; 2: tombada, com a parede aberta."""
    A_, B, Z, R = ((48, 38, 40, 40), (56, 42, 3, 42), (42, 36, 20, 34))[k]
    t = Tela(440, 400, 220, 270)
    s = sub
    sob = 8
    if Z > 4:
        quad(t, I(-A_, B, Z), s(I(A_, B, Z), I(-A_, B, Z)), s(I(-A_, B, 0), I(-A_, B, Z)), tabuas(3 + k, .2))
        quad(t, I(A_, B, Z), s(I(A_, -B, Z), I(A_, B, Z)), s(I(A_, B, 0), I(A_, B, Z)), tabuas(8 + k, -.8))
    g = [I(A_, B, Z), I(A_, -B, Z), I(A_, 0, Z + R)]
    m = t.mask(g)
    t.ink(m)
    f = tabuas(12 + k, -.8)
    for y, x in zip(*np.nonzero(m)):
        t.rgb[y, x] = f((x - t.ox) * 1.1, 0, x, y)
        t.a[y, x] = True
    V = np.array(s(I(1, 0), I(0, 0))) / np.hypot(*s(I(1, 0), I(0, 0)))
    U = np.array(s(I(0, -1), I(0, 0))) / np.hypot(*s(I(0, -1), I(0, 0)))
    if k == 0:
        janela(t, I(-28, B, 16), V, (0, 1), 2, acesa=True, w=24, h=24)
        janela(t, I(12, B, 16), V, (0, 1), 5, acesa=True, w=24, h=24)
    janela(t, I(A_, 8, Z + R * .3), U, (0, 1), k, acesa=k == 1, w=15, h=17)
    if k == 2:                                                    # rombo na parede: dentro, só neve
        o = np.array(I(-14, B, 0))
        t.flat([tuple(o + V * a + (0, b)) for a, b in ((0, 0), (4, -22), (14, -26), (22, -17), (34, -23), (40, 0))], (8, 11, 22), INK)
        monte(t, *(o + V * 20 + (0, 2)), 18, 13, 3)
    # telhado: a neve cobre quase tudo e deixa ver a ponta das telhas no beiral
    a = quad(t, I(-A_ - sob, 0, Z + R + 2), s(I(A_ + sob, 0), I(-A_ - sob, 0)), s(I(0, B + sob, Z - R * sob / B), I(0, 0, Z + R)), telhas(k + 2, -.6))
    c0, c1 = np.array(I(-A_ - sob, 0, Z + R + 2)), np.array(I(A_ + sob, 0, Z + R + 2))
    dv = np.array(s(I(0, B + sob, Z - R * sob / B), I(0, 0, Z + R)))
    for q, r, sd in ((.74, 12, 5), (.42, 15, 7), (.08, 13, 9)):   # três placas, da de baixo para a do alto
        p0, p1 = c0 + dv * q, c1 + dv * q
        falha = k == 2 and q > .6
        L = [tuple(p0 + (p1 - p0) * u + (0, 2.5 * sin(u * 9 + sd))) for u in np.linspace(.0, .52 if falha else 1, 9)]
        neve(t, L, r, desce=10, seed=sd, bias=.0 if q > .1 else .07)
    p0, p1 = c1, np.array(I(A_ + sob, B + sob, Z - R * sob / B))
    t.tube([tuple(p0), tuple(p1)], 3.2, 3.2, MADEIRA[2:6], smooth=False)
    p2 = np.array(I(A_ + sob, -B - sob, Z - R * sob / B))
    t.tube([tuple(p0), tuple(p2)], 3.2, 3.2, MADEIRA[1:5], smooth=False)
    neve(t, [tuple(p0 + (p2 - p0) * u) for u in (0, .33, .66, 1)], 6, desce=6, seed=3)
    neve(t, [tuple(p0 + (p1 - p0) * u) for u in (.04, .4, .8, 1)], 5, desce=5, seed=8)
    e0, e1 = np.array(I(-A_ - sob, B + sob, Z - R * sob / B)), p1
    sincelos(t, tuple(e0 + (0, 3)), tuple(e1 + (0, 3)), 15, k, 17)
    # chaminé
    x, y = I(-A_ * .42, -6, Z + R)
    t.blob([(x - 9, y + 12), (x - 9, y - 27), (x + 9, y - 27), (x + 9, y + 12)], PEDRA[1:6], 9)
    for j in range(5):
        t.line([(x - 9, y - 20 + j * 8), (x + 9, y - 18 + j * 8)], PEDRA[1])
    neve(t, [(x - 12, y - 28), (x, y - 33), (x + 12, y - 28)], 6, desce=4, seed=k)
    # a neve do chão sobe pelas paredes
    for i, (u, w, h) in enumerate(((-A_, 40, 24), (-A_ * .3, 46, 17), (A_ * .45, 42, 19), (A_ + 6, 34, 26))):
        monte(t, *I(u, B + 7, 0), w, h * (1.2 if k == 1 else .85), i + k * 5)
    for i, (v, w, h) in enumerate(((B * .4, 36, 22), (-B * .5, 38, 27))):
        monte(t, *I(A_ + 7, v, 0), w, h * (1.15 if k == 1 else .85), i + 9)
    return kit.menor(t.image(), EK)


def pinheiro(k):
    """Pinheiro com a neve sentada em cada andar de galhos."""
    t = Tela(260, 420, 130, 376)
    Hh, n, w = ((300, 8, 76), (232, 7, 62), (168, 5, 50))[k]
    t.tube([(0, 4), (2, -60), (0, -Hh * .8)], 11, 4, MADEIRA[:5], smooth=False)
    for j in range(n):
        u = j / (n - 1)
        y = -34 - (Hh - 62) * u
        r = w * (1 - u) ** .86 + 9
        h = 40 + 14 * (1 - u)
        pts = [(0, y - h)]
        m = 9
        for i in range(m):
            v = i / (m - 1)
            x = r * (1 - 2 * v)
            pts.append((x * (1.06 if i % 2 == 0 else .86), y + (8 if i % 2 == 0 else -4) - 9 * abs(1 - 2 * v) + 4 * rnd(i, j, k)))
        b = t.blob(pts, PINHO[:5], r * .55, bias=-.05, ink=PINHO[0])
        for i in range(int(r / 3)):
            x = (rnd(i, j, 3) - .5) * r * 1.7
            t.line([(x, y - 4 - 6 * rnd(i, j)), (x * 1.08, y + 4)], PINHO[1 + i % 4], b)
        # neve no ombro de cada andar, mais cheia do lado do vento
        L = [(-r * .92, y - 3), (-r * .52, y - h * .44), (-r * .1, y - h * .76), (r * .16, y - h * .6), (r * .5, y - h * .28)]
        neve(t, L, 7.5 - 2 * u, desce=9, seed=j * 3 + k, bias=.03)
    t.blob([(-4, -Hh + 6), (0, -Hh - 22), (4, -Hh + 6)], NEVE[2:], 4)
    monte(t, 0, 7, 40, 14, k)
    return kit.menor(t.image(), EK)


def lembranca(k):
    """Bloco de gelo com uma lembrança dentro: a menina da pipa (0), a cadeira de balanço (1), o cão que espera (2)."""
    t = Tela(190, 260, 95, 214)
    P = ([(-46, 4), (-52, -58), (-36, -112), (-10, -150), (22, -128), (44, -84), (48, -22), (40, 8), (4, 18)], [(-50, 4), (-54, -46), (-30, -98), (6, -116), (38, -94), (52, -40), (46, 6), (4, 18)], [(-44, 5), (-48, -40), (-24, -84), (10, -94), (36, -66), (46, -26), (40, 8), (2, 17)])[k]
    m = t.blob(P, GELO[:5], 24, bias=-.1, ink=GELO[0])
    alto = -min(p[1] for p in P)
    S = lambda q, c: t.put(t.mask(q) & m, c)
    esc, meio = (12, 26, 54), (22, 52, 92)
    halo = place(ell(27, alto * .36), 0, -alto * .42)
    S(halo, GELO[2])
    S(place(ell(20, alto * .29), 0, -alto * .4), GELO[3])
    if k == 0:                                                    # menina, cachecol ao vento e o fio da pipa
        S([(-9, -14), (9, -14), (6, -46), (-5, -46)], esc)
        S(place(ell(7, 7.5), 0, -54), esc)
        S([(-7, -14), (-3, -14), (-3, -4), (-7, -4)], esc)
        S([(3, -14), (7, -14), (7, -4), (3, -4)], esc)
        for v in range(3):
            t.line([(-4, -46 + v), (-18, -41 + v), (-26, -47 + v)], PANO[2], m)
            t.line([(4, -42 + v), (14, -62 + v)], esc, m)
        t.line([(14, -62), (10, -86), (16, -104)], GELO[5], m)
        S([(8, -108), (17, -121), (25, -106), (15, -94)], PANO[3])
        t.line([(17, -121), (15, -94)], PANO[1], m)
    elif k == 1:                                                  # cadeira vazia, com a manta no encosto
        for q in ([(-20, -10), (-10, -4), (8, -4), (20, -11)], [(-12, -8), (-14, -60)], [(-13, -30), (13, -28)], [(12, -8), (13, -29)], [(-14, -44), (8, -42)]):
            for v in (0, 1, 2):
                t.line([(a, b + v) for a, b in q], esc, m)
        for u in (-11, -7, -3):
            t.line([(u, -58), (u + 1, -30)], esc, m)
        S([(-19, -60), (-5, -62), (-3, -36), (-17, -32)], PANO[2])
        t.line([(-17, -50), (-4, -52)], PANO[4], m)
        t.line([(-16, -42), (-4, -44)], PANO[1], m)
    else:                                                         # cão sentado, olhando para cima
        S([(-13, -6), (13, -6), (12, -26), (5, -42), (-4, -42), (-12, -24)], esc)
        S(place(ell(8, 7), 5, -48), esc)
        S([(9, -53), (20, -55), (18, -47), (9, -46)], esc)
        S([(-2, -52), (0, -63), (5, -54)], esc)
        S([(-12, -9), (-24, -17), (-22, -20), (-9, -14)], esc)
        t.line([(-1, -41), (10, -40)], PANO[3], m)
        t.line([(-1, -40), (10, -39)], PANO[2], m)
    # facetas e brilhos do gelo por cima
    for a, b, c in (((-46, -40), (-30, -108), 4), ((-30, -108), (-12, -146), 5), ((30, -112), (42, -70), 2), ((-40, -8), (-34, -52), 3), ((24, 4), (38, -34), 1), ((-20, 8), (-28, -30), 1)):
        t.line([a, b], GELO[c], m)
        t.line([(a[0] + 1, a[1]), (b[0] + 1, b[1])], GELO[c], m)
    for i in range(14):
        x, y = (rnd(i, k) - .5) * 80, -8 - (alto - 20) * rnd(i, k, 2)
        t.dots([(x, y)] if not m[int(y + t.oy), int(x + t.ox)] else [], GELO[4])
        if m[int(y + t.oy), int(x + t.ox)]:
            t.dots([(x, y), (x + 1, y)], GELO[4 + i % 2])
    p = [P[1], P[2], P[3]] if k != 1 else [P[2], P[3], P[4]]
    neve(t, [(a * .96, b + 3) for a, b in p], 7, desce=7, seed=k)
    for x, w, h in ((-32, 24, 13), (28, 26, 12), (0, 30, 9)):
        monte(t, x, 13 - abs(x) * .12, w, h, x + 40)
    return kit.menor(t.image(), EK)


def casulo():
    """Gelo que guarda o baú."""
    t = Tela(170, 160, 85, 118)
    P = [(-48, 6), (-52, -30), (-34, -66), (-8, -82), (20, -72), (46, -42), (50, 2), (30, 17), (-22, 18)]
    m = t.blob(P, GELO[1:5], 22, bias=-.06, ink=GELO[0])
    S = lambda q, c: t.put(t.mask(q) & m, c)
    S([(-28, -4), (0, 9), (28, -5), (28, -30), (0, -18), (-28, -30)], (20, 40, 74))
    S([(-28, -30), (0, -18), (28, -30), (24, -42), (-2, -50), (-26, -42)], (32, 60, 98))
    S([(-3, -22), (4, -22), (4, -10), (-3, -10)], LUZ[2])
    for a, b, c in (((-44, -26), (-30, -62), 4), ((-30, -62), (-8, -78), 5), ((24, -66), (42, -38), 3), ((-34, 4), (-40, -22), 2), ((30, 8), (40, -24), 1), ((-4, -46), (8, -72), 4)):
        t.line([a, b], GELO[c], m)
        t.line([(a[0] + 1, a[1]), (b[0] + 1, b[1])], GELO[c], m)
    for x in (-34, 0, 34):
        monte(t, x, 17 - abs(x) * .2, 24, 9, x + 50)
    return kit.menor(t.image(), EK)


def braseiro():
    """Pilar baixo com bacia de ferro; a chama e as brasas são desenhadas ao vivo."""
    t = Tela(120, 150, 60, 118)
    monte(t, 0, 8, 34, 11, 3)
    t.blob([(-17, 5), (-14, -8), (-9, -40), (9, -40), (14, -8), (17, 5), (0, 12)], PEDRA[1:6], 12)
    for y in (-12, -25):
        t.line([(-13, y), (0, y + 4), (13, y)], PEDRA[1])
    t.line([(-7, -36), (-10, -2)], PEDRA[5])
    t.blob([(-24, -58), (24, -58), (17, -42), (8, -37), (-8, -37), (-17, -42)], FERRO[1:], 9)
    t.blob(place(ell(25, 8.5, 26), 0, -58), FERRO[2:], 5)
    m = t.flat(place(ell(20, 6, 24), 0, -57), (9, 11, 20))
    for i in range(9):
        t.flat(place(ell(3.6, 2.4, 10), -14 + 28 * rnd(i, 2), -57 + 5 * (rnd(i, 3) - .5)), (24, 26, 38))
    for x in (-23, 23):
        t.blob([(x - 3, -57), (x - 2, -68), (x + 2, -68), (x + 3, -57)], FERRO[2:], 3)
    monte(t, -14, 9, 15, 7, 8)
    return kit.menor(t.image(), EK)


def fonte():
    """Fonte quente: a cabeça de carneiro entalhada na rocha por onde a água sai fumegando."""
    t = Tela(230, 260, 115, 200)
    t.blob(spline([(-72, 10), (-76, -50), (-52, -112), (-14, -146), (26, -132), (60, -92), (74, -30), (66, 14), (0, 30)], 6), PEDRA[:6], 34)
    for q in ([(-60, -30), (-40, -60), (-34, -100)], [(50, -10), (40, -50), (48, -84)], [(-20, -134), (-6, -110)]):
        t.line(spline(q, 5, False), PEDRA[1])
    for s in (-1, 1):                                             # chifres em caracol
        q = [(s * 9, -86), (s * 28, -98), (s * 45, -82), (s * 42, -60), (s * 27, -56), (s * 25, -68)]
        t.tube(q, 9, 3.4, PEDRA[2:])
    t.blob(spline([(-17, -88), (17, -88), (15, -62), (10, -40), (0, -34), (-10, -40), (-15, -62)], 5), PEDRA[2:], 13, bias=.04)
    for s in (-1, 1):
        t.flat([(s * 5, -70), (s * 13, -74), (s * 12, -66)], INK)
    t.flat(place(ell(7, 5, 14), 0, -42), (10, 14, 26), PEDRA[1])
    t.blob([(-46, -8), (46, -8), (40, 18), (0, 30), (-40, 18)], PEDRA[1:6], 12)
    t.blob(place(ell(46, 15, 30), 0, -8), PEDRA[3:], 7)
    t.flat(place(ell(38, 11, 28), 0, -7), GELO[2], PEDRA[0])
    t.flat(place(ell(28, 7, 24), -2, -7), GELO[3])
    neve(t, [(-70, -58), (-50, -108), (-14, -143), (24, -130)], 9, desce=12, seed=4)
    neve(t, [(30, -124), (56, -90), (70, -44)], 7, desce=8, seed=6)
    monte(t, -62, 16, 26, 14, 2)
    monte(t, 64, 18, 26, 13, 5)
    return kit.menor(t.image(), EK)


def poste():
    t = Tela(110, 220, 48, 186)
    monte(t, 0, 6, 26, 10, 4)
    t.tube([(0, 6), (1, -70), (-1, -138)], 5.6, 4.4, MADEIRA[1:6], smooth=False)
    t.tube([(-2, -130), (18, -139), (28, -134)], 3, 2.4, MADEIRA[2:], smooth=False)
    t.line([(27, -132), (27, -124)], FERRO[3])
    t.flat([(18, -122), (36, -122), (38, -98), (16, -98)], LUZ[1], INK)
    t.flat([(21, -119), (33, -119), (34, -101), (20, -101)], LUZ[2])
    t.flat(place(ell(3.6, 6.4, 14), 27, -109), LUZ[4])
    t.blob([(14, -122), (27, -131), (40, -122)], FERRO[1:5], 4)
    t.blob([(15, -99), (39, -99), (36, -94), (18, -94)], FERRO[1:5], 4)
    neve(t, [(-8, -139), (2, -143), (20, -143)], 5, desce=4, seed=2)
    neve(t, [(15, -125), (27, -133), (39, -125)], 4, desce=3, seed=3)
    return kit.menor(t.image(), EK)


def treno():
    t = Tela(200, 130, 100, 84)
    C = lambda q: place(q, 0, 0, 27)
    for d in (15, -15):
        t.tube([tuple(p) for p in C([(-58, d), (30, d), (58, d - 2)])] + [tuple(C([(64, d)])[0] + (4, -18))], 3, 2.4, FERRO[2:], smooth=True)
    for x in (-42, 0, 36):
        t.tube([tuple(C([(x, 15)])[0]), tuple(C([(x, 15)])[0] + (0, -16))], 2.4, 2.4, MADEIRA[2:], smooth=False)
    for i in range(5):
        y = -16 + i * 8
        t.blob(C([(-54, y - 3), (46, y - 3), (46, y + 3.4), (-54, y + 3.4)]) + (0, -18), MADEIRA[2:], 4)
    t.blob(C([(-40, -13), (4, -14), (6, 12), (-38, 13)]) + (0, -24), PANO[:4], 9)
    neve(t, [tuple(p) for p in C([(-50, -12), (-18, -15), (14, -8)]) + (0, -30)], 7, desce=8, seed=5)
    monte(t, *C([(-62, 10)])[0], 24, 13, 6)
    return kit.menor(t.image(), EK)


def cerca(k):
    t = Tela(200, 160, 100, 112)
    a, b = np.array((-56, -28 if k == 0 else 28)), np.array((56, 28 if k == 0 else -28))
    for h in (16, 34):
        t.tube([tuple(a + (0, -h)), tuple((a + b) / 2 + (0, -h + 4 * (h > 20))), tuple(b + (0, -h + (9 if h > 20 else 0)))], 3, 3, MADEIRA[1:6], smooth=False)
    for i, u in enumerate((0, .34, .68, 1)):
        p = a + (b - a) * u
        t.tube([tuple(p + (0, 4)), tuple(p + (1.5 * (i % 2), -48 + 5 * rnd(i, k)))], 4.4, 4, MADEIRA[1:6], smooth=False)
        neve(t, [tuple(p + (-6, -48)), tuple(p + (0, -52)), tuple(p + (6, -48))], 4, desce=2, seed=i)
        monte(t, *(p + (0, 5)), 17, 8, i + k)
    return kit.menor(t.image(), EK)


def varal():
    """Roupa que congelou no varal, dura como tábua."""
    t = Tela(240, 200, 120, 136)
    a, b = np.array((-78., -39.)), np.array((78., 39.))
    for p in (a, b):
        t.tube([tuple(p + (0, 4)), tuple(p + (0, -80))], 4.4, 3.6, MADEIRA[1:6], smooth=False)
        monte(t, *(p + (0, 5)), 20, 9, p[0])
    t.line([tuple(a + (b - a) * u + (0, -76 + 11 * sin(pi * u))) for u in np.linspace(0, 1, 14)], MADEIRA[5])
    for i, (u, w, h, T) in enumerate(((.17, 22, 42, SOMBRA[1:]), (.42, 26, 34, PANO[1:]), (.68, 18, 46, SOMBRA[1:]), (.86, 14, 24, PEDRA[1:]))):
        c = a + (b - a) * u + (0, -76 + 11 * sin(pi * u))
        q = [(-w / 2, -w / 4), (w / 2, w / 4), (w / 2 + 3, h + w / 4), (w * .1, h - 3), (-w / 2 - 1, h - w / 4)]
        m = t.blob([tuple(c + p) for p in q], T, 9)
        t.line([tuple(c + (-w * .2, 2)), tuple(c + (-w * .2, h - 6))], T[0], m)
        sincelos(t, tuple(c + (-w / 2, h - w / 4)), tuple(c + (w / 2, h + w / 4 - 2)), 4, i, 10)
    return kit.menor(t.image(), EK)


def rocha(k):
    t = Tela(180, 150, 90, 110)
    P = ([(-52, 6), (-56, -30), (-26, -62), (12, -70), (46, -40), (56, 2), (24, 17), (-20, 18)], [(-34, 5), (-36, -20), (-12, -38), (20, -32), (38, -8), (30, 10), (-4, 14)], [(-22, 4), (-22, -13), (-4, -23), (17, -17), (23, 3), (0, 9)])[k]
    m = t.blob(P, PEDRA[:6], 20)
    s = (1, .62, .4)[k]
    t.line([(-20 * s, -50 * s), (-8 * s, -20 * s), (-14 * s, 10 * s)], PEDRA[1], m)
    t.line([(20 * s, -56 * s), (28 * s, -24 * s), (22 * s, 6 * s)], PEDRA[1], m)
    neve(t, [(P[1][0] * 1.0, P[1][1] + 4), P[2], P[3], (P[4][0] * .96, P[4][1])], 9 * s + 2, desce=10 * s, seed=k)
    monte(t, -30 * s, 12 * s + 3, 26 * s, 13 * s, k)
    monte(t, 30 * s, 13 * s + 2, 26 * s, 12 * s, k + 3)
    return kit.menor(t.image(), EK)


def pilar(k):
    """Guarda da ponte: pilar com um carneiro de pedra; o segundo perdeu a cabeça."""
    t = Tela(130, 210, 65, 170)
    t.blob([(-26, 5), (-26, -14), (0, -26), (26, -14), (26, 5), (0, 17)], PEDRA[1:5], 11)
    t.blob([(-19, -8), (-17, -64), (0, -72), (17, -64), (19, -8), (0, 2)], PEDRA[1:6], 13)
    t.line([(0, -62), (0, 0)], PEDRA[1])
    for y in (-24, -42):
        t.line([(-18, y), (0, y + 9), (18, y)], PEDRA[1])
    t.blob([(-23, -62), (0, -74), (23, -62), (23, -54), (0, -43), (-23, -54)], PEDRA[2:], 7)
    t.blob(spline([(-18, -64), (-17, -88), (0, -96), (16, -86), (18, -64), (0, -57)], 5), PEDRA[2:], 11)
    if k == 0:
        t.blob([(-6, -92), (9, -94), (17, -78), (10, -72), (-2, -76)], PEDRA[2:], 7)
        t.tube([(-2, -92), (-14, -104), (-24, -92), (-18, -80), (-10, -84)], 6, 2.4, PEDRA[2:])
        t.set(8, -84, INK)
        neve(t, [(-20, -100), (-4, -101), (10, -94)], 5, desce=4, seed=1)
    else:
        t.blob(place(ell(8, 5, 12), 2, -94), PEDRA[4:], 5)
        neve(t, [(-15, -86), (0, -97), (14, -86)], 5, desce=4, seed=2)
    neve(t, [(-24, -60), (-18, -66)], 4, desce=5, seed=3)
    monte(t, -18, 11, 22, 10, k)
    monte(t, 20, 12, 20, 9, k + 2)
    return kit.menor(t.image(), EK)


def trabalho(j):
    f, a, ax, ay = j
    return (globals()[f](*a), round(ax * EK), round(ay * EK))


def lista():
    n = lambda f, k, ax, ay: [(f, (i,), ax, ay) for i in range(k)]
    um = lambda f, ax, ay: [(f, (), ax, ay)]
    return dict(casa=n('casa', 3, 220, 270), pinheiro=n('pinheiro', 3, 130, 376), lembranca=n('lembranca', 3, 95, 214), casulo=um('casulo', 85, 118), braseiro=um('braseiro', 60, 118), fonte=um('fonte', 115, 200),
                poste=um('poste', 48, 186), treno=um('treno', 100, 84), cerca=n('cerca', 2, 100, 112), varal=um('varal', 120, 136), rocha=n('rocha', 3, 90, 110), pilar=n('pilar', 2, 65, 170))


if __name__ == '__main__':
    A.lista, A.trabalho = lista, trabalho
    A.main('nevada.png', 'snowbound-atlas.js', 'AuroraSnowboundAtlas', 'peças da Vila Soterrada', 'nevada.py')

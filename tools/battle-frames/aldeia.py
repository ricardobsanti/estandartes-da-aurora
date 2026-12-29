# Peças da Aldeia Afogada (Capítulo III): casas que a água subiu para dentro, a torre sem sino, o que sobrou da capela, barcos,
# lápides, salgueiros e taboas. Um tom só, verde-água escuro; cor de verdade, só a das velas que alguém ainda acende.
#   python aldeia.py            → dist/isometrico/assets/aldeia.png e dist/isometrico/hamlet-atlas.js
#   python aldeia.py prova.png  → folha de prova
import json, math, os, sys
import numpy as np
from PIL import Image
from pintura import *
import ermitao as kit

EK = .56
PEDRA = ramp('10191f 1c2a30 2c3e44 42585a 60786f 86998a b4be a6'.replace(' a6', 'a6'))
TELHA = ramp('10161e 1c2630 2b3946 3f505a 586c6c 7a8c82 a4b09c')
MADEIRA = ramp('120f14 221d20 382f2e 544740 74645a 968674 bcae94')
MUSGO = ramp('12241e 1f3a2a 34552f 55753a 86994c b4bc6c')
CAL = ramp('1a2226 2c3a3c 465856 687c72 909e8c b8c0a8')
CERA = ramp('6a5a48 a89474 dccca0 fff6d8')
LUZ = ramp('5a2c1a a85a1e e09a3a ffd070 fff4c0')
FOLHA = ramp('0b181a 13282a 1f3e39 31573f 4c7050 768e60')
CORDA = ramp('3a2a20 6a4e34 a07c50 d0ae78')
AGUA = (14, 32, 38)
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=30: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
cl = lambda v, a, b: max(a, min(b, v))


def I(x, y, z=0):
    """Ponto do mundo (chão x, y e altura z em pontos do jogo) para a tela grande da pintura."""
    return ((x - y) * 2 / 3 / EK, ((x + y) / 3 - z) / EK)


def quad(t, o, u, v, fn, dentro=None):
    """Face reta: canto o e as arestas u e v, em pontos da tela; fn(s, r, px, py) devolve a cor, com s e r em pontos ao longo das arestas."""
    o, u, v = (np.array(k, float) for k in (o, u, v))
    m = t.mask([o, o + u, o + u + v, o + v])
    t.a |= m
    t.ink(m)
    inv = np.linalg.inv(np.stack([u, v], 1))
    lu, lv = np.hypot(*u), np.hypot(*v)
    for y, x in zip(*np.nonzero(m)):
        s, r = inv @ (np.array([x - t.ox + .5, y - t.oy + .5]) - o)
        if dentro and not dentro(s, r):
            t.a[y, x] = False
            continue
        c = fn(s * lu, r * lv, x, y)
        if c is None:
            t.a[y, x] = False
        else:
            t.rgb[y, x] = c
    return m


def limo(t, m, n, seed, comp=10):
    """Limo e fios de alga pendurados de uma linha da peça."""
    ys, xs = np.nonzero(m)
    if not len(xs):
        return
    for i in range(n):
        k = int(rnd(i, seed) * len(xs))
        x, y = xs[k] - t.ox, ys[k] - t.oy
        l = 3 + comp * rnd(i, seed, 3)
        t.line([(x, y), (x + 1.5 * sin(i), y + l * .5), (x, y + l)], MUSGO[1 + i % 3], m)
        t.dots([(x + 1, y), (x - 1, y + 1)], MUSGO[2 + i % 3])


def telhas(seed, tom=0, furo=None):
    def fn(s, r, x, y):
        j = int(r // 9)
        a = r - j * 9
        i = int((s + j % 2 * 6 + 600) // 12)
        b = (s + j % 2 * 6 + 600) % 12
        if furo and furo(s, r):
            return MADEIRA[1] if (s + 400) % 26 < 5 or (r + 3) % 30 < 4 else (10, 14, 20)
        if a < 1.6 or b < 1.3:
            return TELHA[0]
        k = 2 + tom + (rnd(i, j, seed) - .5) * 1.8 + (1.1 if a > 6.6 else 0) + (.4 if b < 4 else 0)
        if rnd(i // 2, j // 2, seed + 5) > .7 and rnd(x // 2, y // 2, seed) > .34:
            return MUSGO[int(cl(k + .4, 0, 4))]
        return TELHA[int(cl(k, 0, 6))]
    return fn


def tabuas(seed, tom=0, passo=11, mancha=0):
    """Parede de tábuas em pé; mancha: altura, a partir do pé, que a água deixou escura."""
    def fn(s, r, x, y):
        i = int((s + 500) // passo)
        b = (s + 500) % passo
        if b < 1.5:
            return MADEIRA[0]
        k = 2.6 + tom + (rnd(i, seed) - .5) * 1.4 + (.7 if b < 3 else 0) - (.8 if rnd(i, int((r + 20 * rnd(i, 4)) // 5), seed) > .8 else 0)
        if mancha and r > mancha:
            k -= 1.2
            if rnd(x // 2, y // 3, seed) > .62:
                return MUSGO[int(cl(k + .6, 0, 3))]
        return MADEIRA[int(cl(k, 0, 6))]
    return fn


def pedras(seed, tom=0, w=17, h=10, mancha=0):
    def fn(s, r, x, y):
        j = int((r + 400) // h)
        a = (r + 400) % h
        i = int((s + j % 2 * w / 2 + 900) // w)
        b = (s + j % 2 * w / 2 + 900) % w
        if a < 1.5 or b < 1.5:
            return PEDRA[0] if tom < 1 else PEDRA[1]
        k = 2.6 + tom + (rnd(i, j, seed) - .5) * 1.7 + (.7 if a < 3 or b < 3 else 0) - (.7 if rnd(x // 2, y // 2, seed) > .86 else 0)
        if mancha and r > mancha + 6 * sin(s * .12 + seed):
            if rnd(x // 2, y // 3, seed + 1) > .5:
                return MUSGO[int(cl(k - .9, 0, 3))]
            k -= .9
        elif rnd(i // 2, j // 2, seed + 7) > .78 and rnd(x // 2, y // 2, seed + 3) > .4:
            return MUSGO[int(cl(k - .2, 0, 4))]
        return PEDRA[int(cl(k, 0, 6))]
    return fn


def janela(t, c, u, v, seed, acesa=False, w=15, h=20):
    """Janela numa parede: c é o canto de baixo; u, v os vetores unitários da parede."""
    u, v = np.array(u, float), np.array(v, float)
    P = lambda a, b: tuple(np.array(c, float) + u * a + v * b)
    t.flat([P(-2, 2), P(w + 2, 2), P(w + 2, -h - 2), P(-2, -h - 2)], MADEIRA[4], INK)
    m = t.flat([P(0, 0), P(w, 0), P(w, -h), P(0, -h)], LUZ[2] if acesa else (12, 18, 24))
    if acesa:
        t.put(t.mask([P(3, 0), P(w - 3, 0), P(w - 5, -h * .7), P(5, -h * .7)]), LUZ[3])
    t.line([P(w / 2, 0), P(w / 2, -h)], MADEIRA[1], m)
    t.line([P(0, -h * .5), P(w, -h * .5)], MADEIRA[1], m)
    t.line([P(-3, 3), P(w + 3, 3)], MADEIRA[5])


def reflexo_pe(t, pts, n, seed):
    """Franja molhada no pé da peça, onde ela encontra a água."""
    p = np.array(pts, float)
    for i in range(n):
        a = rnd(i, seed) * (len(p) - 1)
        k = int(a)
        q = p[k] + (p[k + 1] - p[k]) * (a - k)
        l = 3 + 6 * rnd(i, seed, 2)
        t.line([(q[0] - l, q[1] + 1), (q[0] + l, q[1] + 1)], AGUA if i % 3 else MUSGO[2])


# ---------- Casas ----------
def casa(k):
    """0: a que ainda está de pé, na margem; 1 e 2: afundadas até o beiral, só com o telhado para fora."""
    A, B, Z, R = ((50, 38, 44, 40), (62, 44, 7, 44), (48, 40, 3, 36))[k]      # meia largura em x e em y, altura da parede e do telhado
    t = Tela(420, 400, 210, 260)
    sob = 7                                                      # beiral
    pe = [I(-A, B), I(A, B), I(A, -B)]
    s = np.subtract
    q0 = I(-A, B, 0)
    if Z > 1:
        quad(t, I(-A, B, Z), s(I(A, B, Z), I(-A, B, Z)), s(I(-A, B, 0), I(-A, B, Z)), tabuas(3 + k, .3, mancha=(38 if k == 0 else 1)))
        quad(t, I(A, B, Z), s(I(A, -B, Z), I(A, B, Z)), s(I(A, B, 0), I(A, B, Z)), tabuas(8 + k, -.7, mancha=(38 if k == 0 else 1)))
    # empena: a parede triangular do lado leste
    g = [I(A, B, Z), I(A, -B, Z), I(A, 0, Z + R)]
    m = t.mask(g)
    t.ink(m)
    f = tabuas(12 + k, -.7)
    for y, x in zip(*np.nonzero(m)):
        t.rgb[y, x] = f((x - t.ox) * 1.1, 0, x, y)
        t.a[y, x] = True
    U = np.array(s(I(0, -1), I(0, 0)))
    U = U / np.hypot(*U)
    c = I(A, 7, Z + R * .34)
    janela(t, c, U, (0, 1), k, acesa=k == 1, w=14, h=17)
    # água do telhado de cá
    furo = {0: None, 1: (lambda a, r: ((a - 66) / 26) ** 2 + ((r - 40) / 17) ** 2 < 1 + .3 * sin(a * .4)), 2: (lambda a, r: r < 36 + 9 * sin(a * .13) + 5 * sin(a * .31) and a > 74)}[k]
    a = quad(t, I(-A - sob, 0, Z + R + 2), s(I(A + sob, 0), I(-A - sob, 0)), s(I(0, B + sob, Z - R * sob / B), I(0, 0, Z + R)), telhas(k + 2, .3 - .4 * (k == 2), furo))
    limo(t, a, 26, k, 9)
    # cumeeira
    r0, r1 = I(-A - sob, 0, Z + R + 2), I(A + sob, 0, Z + R + 2)
    n = 15
    for i in range(n):
        if k == 2 and i > 8:
            continue
        x, y = r0[0] + (r1[0] - r0[0]) * (i + .5) / n, r0[1] + (r1[1] - r0[1]) * (i + .5) / n
        t.blob(place([(-7, 3), (-6, -4), (6, -4), (7, 3)], x, y, 26), TELHA[2:], 5, bias=.05)
    # beiral do lado da empena
    for y0 in (B + sob, -B - sob):
        p0, p1 = I(A + sob, 0, Z + R + 1), I(A + sob, y0, Z - R * sob / B)
        t.tube([p0, p1], 3.2, 3.2, MADEIRA[2:6], smooth=False)
    if k == 0:                                                   # porta entreaberta, degrau, e a corda de estender
        V = np.array(s(I(1, 0), I(0, 0)))
        V = V / np.hypot(*V)
        o = np.array(I(-8, B, 0))
        P = lambda a, b: tuple(o + V * a + (0, b))
        t.flat([P(-3, 0), P(27, 0), P(27, -53), P(-3, -53)], MADEIRA[4], INK)
        t.flat([P(0, 0), P(24, 0), P(24, -50), P(0, -50)], (10, 14, 20))
        t.blob([P(0, 0), P(9, 8), P(9, -44), P(0, -50)], MADEIRA[1:5], 8)
        t.blob([P(-6, 2), P(30, 2), P(26, 13), P(-10, 13)], PEDRA[2:], 6)
        janela(t, P(-46, -22), V, (0, 1), 4, w=17, h=18)
        t.blob([I(A - 26, -14, Z + R + 30), I(A - 12, -14, Z + R + 30), I(A - 12, -14, Z + R - 12), I(A - 26, -14, Z + R - 12)], PEDRA[1:5], 9)
    else:                                                        # objetos que ficaram no telhado
        x, y = I(-A * .5, B * .4, Z + R * .62)
        if k == 1:
            t.blob(place([(-8, 0), (-7, -22), (7, -22), (8, 0)], x, y), PEDRA[1:5], 7)
            t.flat(place(ell(6, 2.6), x, y - 22), (10, 14, 20), INK)
        reflexo_pe(t, [I(-A - 4, B + 6), I(A + 4, B + 6), I(A + 4, -B - 4)], 46, k)
    for i in range(18):
        a = rnd(i, k, 31) * 2
        p = np.array(pe[int(a)]) + (np.array(pe[int(a) + 1]) - pe[int(a)]) * (a % 1)
        for j in (-2, 0, 2):
            t.line([(p[0] + j, p[1] + 3), (p[0] + j * 1.8, p[1] - 3 - 9 * rnd(i, j + 5))], FOLHA[1 + (i + j) % 4])
    return kit.menor(t.image(), EK)


def torre():
    """Campanário: ficou no lugar do sino um vão, e a corda cortada."""
    t = Tela(300, 470, 150, 400)
    A, H, V = 25, 116, 40
    s = np.subtract
    quad(t, I(-A, A, H), s(I(A, A), I(-A, A)), (0, H / EK), pedras(2, .5, mancha=140))
    quad(t, I(A, A, H), s(I(A, -A), I(A, A)), (0, H / EK), pedras(5, -.8, mancha=140))
    ux = np.array(s(I(1, 0), I(0, 0))) / np.hypot(*s(I(1, 0), I(0, 0)))
    uy = np.array(s(I(0, -1), I(0, 0))) / np.hypot(*s(I(0, -1), I(0, 0)))
    def arco(o, u, w, h, c, borda):
        o = np.array(o, float)
        L = [(0, 0), (w, 0), (w, -h * .6)] + [(w / 2 + cos(e) * w / 2, -h * .6 - sin(e) * h * .4) for e in np.linspace(0, pi, 9)] + [(0, -h * .6)]
        Q = lambda k: [tuple(o + u * (w / 2 + (a - w / 2) * k) + (0, b * k - (k - 1) * 2)) for a, b in L]
        t.flat(Q(1.26), borda, INK)
        return t.flat(Q(1), c)
    # friso e o vão do sino
    for z in (H - V - 8, H - 3):
        for o, u, T in ((I(-A, A, z), ux, PEDRA[5]), (I(A, A, z), uy, PEDRA[3])):
            o = np.array(o)
            L = 2 * A * math.hypot(2 / 3, 1 / 3) / EK
            t.flat([tuple(o - u * 3), tuple(o + u * (L + 3)), tuple(o + u * (L + 3) + (0, 7)), tuple(o - u * 3 + (0, 7))], T, INK)
    ceu = (30, 58, 62)
    arco(I(-A + 14, A, H - V + 2), ux, 30, 52, ceu, PEDRA[4])
    arco(I(A, A - 14, H - V + 2), uy, 30, 52, (18, 34, 42), PEDRA[2])
    # trave e corda
    x, y = I(-A + 25, A, H - 9)
    t.tube([(x - 15, y - 7), (x + 18, y + 9)], 3, 3, MADEIRA[2:], smooth=False)
    t.tube([(x + 2, y + 2), (x + 4, y + 16), (x + 1, y + 30)], 2, 1.6, CORDA)
    for k in (-3, 0, 3):
        t.line([(x + 1, y + 30), (x + 1 + k, y + 37)], CORDA[2])
    # porta engolida pela água
    arco(I(-A + 15, A, 0), ux, 28, 44, (10, 14, 20), PEDRA[3])
    # telhado em ponta, com um rombo
    ap = I(0, 0, H + 52)
    e = A + 6
    for a, b, T, seed in ((I(-e, e, H), I(e, e, H), .4, 3), (I(e, e, H), I(e, -e, H), -.9, 7)):
        a, b = np.array(a), np.array(b)
        m = t.mask([a, b, ap])
        t.ink(m)
        f = telhas(seed, T)
        d = (b - a) / np.hypot(*(b - a))
        for yy, xx in zip(*np.nonzero(m)):
            p = np.array([xx - t.ox, yy - t.oy]) - a
            c = f(p @ d, (yy - t.oy) - ap[1], xx, yy)
            if T > 0 and ((p @ d - 34) / 13) ** 2 + (((yy - t.oy) - ap[1] - 66) / 16) ** 2 < 1 + .4 * sin(xx * .5):
                c = MADEIRA[1] if (xx + yy) % 13 < 4 else (10, 14, 20)
            t.rgb[yy, xx] = c
            t.a[yy, xx] = True
        limo(t, m, 10, seed, 9)
    t.line([ap, (ap[0], ap[1] - 24)], MADEIRA[3])
    t.line([(ap[0] + 1, ap[1]), (ap[0] + 1, ap[1] - 24)], INK)
    t.line([(ap[0] - 7, ap[1] - 15), (ap[0] + 8, ap[1] - 17)], MADEIRA[4])
    # hera
    for i in range(34):
        z = 6 + 74 * rnd(i, 41) ** 1.4
        lado = i % 3
        x, y = I(-A + 2 * A * rnd(i, 42) ** 2.2, A, z) if lado else I(A, A - 2 * A * rnd(i, 42), z * .7)
        t.blob(place(ell(5, 4, 12), x, y), FOLHA[1:5] if lado else FOLHA[:4], 4, ink=FOLHA[0], bias=.1 * (rnd(i, 43) - .5))
    reflexo_pe(t, [I(-A - 3, A + 4), I(A + 3, A + 4), I(A + 3, -A - 3)], 40, 3)
    return kit.menor(t.image(), EK)


def capela():
    """O que restou da frente da capela: parede com a rosácea quebrada e a porta. Corre ao longo de x."""
    t = Tela(520, 400, 230, 250)
    A, E = 104, 8
    s = np.subtract
    ux = np.array(s(I(1, 0), I(0, 0))) / np.hypot(*s(I(1, 0), I(0, 0)))
    L = 2 * A * math.hypot(2 / 3, 1 / 3) / EK
    alto = lambda a: (62 + 50 * max(0, 1 - abs(a - L * .5) / (L * .3)) - 26 * (a > L * .76) - 14 * (a < L * .13) + 9 * rnd(int(a // 17), 3) + 5 * rnd(int(a // 8), 9)) / EK
    o = np.array(I(-A, E))
    rc, rr = np.array([L * .5, 112]), 25
    pw, ph = 36, 74
    f = pedras(4, .4, 19, 11, 0)
    esp = np.array(s(I(0, -2 * E), I(0, 0)))                     # espessura, vista por cima
    pts = [(a, alto(a)) for a in np.arange(0, L + 1, 2)]
    t.blob([tuple(o + ux * a + (0, -h)) for a, h in pts] + [tuple(o + ux * a + (0, -h) + esp) for a, h in pts[::-1]], PEDRA[4:], 6, bias=.1)
    m = t.mask([tuple(o + ux * a + (0, -h)) for a, h in pts] + [tuple(o + ux * L), tuple(o)])
    t.ink(m)
    for y, x in zip(*np.nonzero(m)):
        px, py = x - t.ox - o[0], y - t.oy - o[1]
        a = px / ux[0]
        z = -(py - a * ux[1])
        d = math.hypot(a - rc[0], z - rc[1])
        pd = abs(a - L * .5)
        porta = pd < pw / 2 if z < ph - 18 else math.hypot(pd, (z - ph + 18) * .9) < pw / 2
        moldura = (pd < pw / 2 + 7 if z < ph - 18 else math.hypot(pd, (z - ph + 18) * .9) < pw / 2 + 7)
        if porta:
            t.a[y, x] = False
            continue
        if d < rr - 5:                                           # rosácea: raios de pedra e cacos presos
            an = (math.atan2(z - rc[1], a - rc[0]) + 2 * pi) % (2 * pi)
            q = an / (2 * pi) * 8
            if d < 6 or abs(q - round(q)) * d < 2.6 or abs(d - 13) < 1.4:
                t.rgb[y, x] = PEDRA[5 if d < 4 else 4]
            elif rnd(int(q), int(d > 13), 5) > .56:
                t.rgb[y, x] = ((34, 74, 78), (60, 104, 92), (96, 72, 44))[int(rnd(int(q), int(d > 13), 8) * 3)]
            else:
                t.a[y, x] = False
                continue
        elif d < rr:
            t.rgb[y, x] = PEDRA[6] if d > rr - 2 and z > rc[1] else PEDRA[1 if d < rr - 4 else 4]
        elif moldura:
            t.rgb[y, x] = PEDRA[1] if int((z + pd * .4) // 9) % 2 == 0 and (z + pd * .4) % 9 < 1.6 else PEDRA[5 if a < L * .5 else 4]
        else:
            c = f(a, 200 - z, x, y)
            if z < 13:
                c = PEDRA[3 if rnd(x // 3, y // 3) > .3 else 2] if z < 11.5 else PEDRA[5]
            if z < 34 + 9 * sin(a * .07) and rnd(x // 2, y // 3, 6) > .52:
                c = MUSGO[1 + int(2 * rnd(x // 3, y // 3, 2))]
            t.rgb[y, x] = c
        t.a[y, x] = True
    # contrafortes nas pontas
    for a, h in ((6, 48), (L - 10, 34)):
        p = o + ux * a
        t.blob([tuple(p + (-9, 6)), tuple(p + (-8, -h / EK)), tuple(p + (0, -h / EK - 8)), tuple(p + (9, -h / EK + 6)), tuple(p + (11, 14)), tuple(p + (0, 12))], PEDRA[1:6], 10)
    for i in range(60):                                          # hera que desce do alto
        a = L * rnd(i, 61)
        z = alto(a) * (1 - .5 * rnd(i, 62) ** 2) - 3
        if abs(a - L * .5) < 34:
            continue
        t.blob(place(ell(5, 4, 12), *(o + ux * a + (0, -z))), FOLHA[1:5], 4, ink=FOLHA[0], bias=.12 * (rnd(i, 63) - .5))
    return kit.menor(t.image(), EK)


# ---------- Miudezas ----------
def lapide(k):
    t = Tela(110, 130, 55, 96)
    t.blob(place(ell(25, 10), 2, 0), MUSGO[:3], 8, bias=-.1)
    a = (-7, 5, -3)[k]
    if k == 2:                                                   # cruz
        t.blob(place([(-6, 3), (-5, -30), (-18, -30), (-18, -41), (-5, -41), (-5, -58), (6, -58), (6, -41), (19, -41), (19, -30), (6, -30), (7, 3)], 0, 0, a), PEDRA[1:], 6)
    else:
        w, h = ((17, 48), (20, 34))[k]
        L = [(-w, 3), (-w, -h * .62)] + [(-cos(e) * w, -h * .62 - sin(e) * h * .38) for e in np.linspace(0, pi, 12)] + [(w, -h * .62), (w, 3)]
        t.blob(place([(x + 6, y - 3) for x, y in L], 0, 0, a), PEDRA[:4], 6)
        m = t.blob(place(L, 0, 0, a), PEDRA[1:], 9)
        for i in range(3):
            y = -h * .66 + i * 8
            t.line(place([(-w * .5, y), (w * (.5 - .3 * (i == 2)), y)], 0, 0, a), PEDRA[1], m)
        limo(t, m, 9, k, 9)
    for i in range(12):
        x = -24 + i * 4.2
        t.line([(x, 5), (x + 2 * sin(i), -4 - 9 * rnd(i, k))], FOLHA[1 + i % 4])
    if k == 0:                                                   # vela no pé
        t.blob([(23, 5), (23, -6), (30, -6), (30, 5)], CERA, 4)
    return kit.menor(t.image(), EK)


def barco(k):
    """Bote amarrado (0, ao longo de x) e o que afundou de popa (1)."""
    t = Tela(280, 220, 140, 120)
    a = 27
    C = lambda p: place(p, 0, 0, a)
    s = .9 if k else 1
    L = 84 * s
    borda = lambda f, y, q: [(cos(e) * L * (1 if abs(cos(e)) < .9 else 1.05), sin(e) * 25 * s * q + y) for e in np.linspace(*f, 24)]
    fora = C(borda((0, pi), 0, 1)) + (0, 17)
    if k:
        t.blob(np.concatenate([C([(-L * .9, 0), (-L * .4, -13), (L * .2, -20), (L * .62, -15), (L * 1.02, -4)]) + (4, -16), C([(L * .8, 9), (L * .2, 21), (-L * .5, 14)]) + (0, 8)]), MADEIRA[1:6], 12, bias=-.05)
        t.flat(C(place(ell(L * .62, 11), L * .22, -4)) + (2, -5), AGUA, MADEIRA[0])
        for x in (-8, 24, 52):
            t.tube([tuple(p) for p in C([(x, -15), (x + 3, 8)]) + (2, -4)], 3.6, 3.6, MADEIRA[2:], smooth=False)
        t.line(C([(-L * .9, 0), (-L * .4, -13), (L * .2, -20), (L * .62, -15), (L * 1.02, -4)]) + (4, -16), MADEIRA[5])
        reflexo_pe(t, C([(-L, 4), (-L * .4, 20), (L * .3, 24), (L, 6)]) + (0, 8), 30, 4)
        return kit.menor(t.image(), EK)
    m = t.blob(np.concatenate([C(borda((0, pi), 0, 1)), (C(borda((0, pi), 0, .8)) + (0, 19))[::-1]]), MADEIRA[1:6], 10)
    t.blob(C(borda((0, 2 * pi), 0, 1)), MADEIRA[3:], 5)
    d = t.flat(C([(x * .9, y * .8) for x, y in borda((0, 2 * pi), 0, 1)]), MADEIRA[1])
    for i in range(-3, 4):
        t.line(C([(-L * .86, i * 5), (L * .86, i * 5)]), MADEIRA[0], d)
    for x in (-38, 4, 44):
        t.blob(C([(x - 5, -20), (x + 6, -20), (x + 6, 20), (x - 5, 20)]), MADEIRA[2:6], 5)
    t.tube([tuple(p) for p in C([(-62, 13), (0, -9), (70, -24)])], 2.4, 2, MADEIRA[3:], smooth=False)
    t.blob(place(ell(12, 6, 16), *C([(76, -26)])[0], 14), MADEIRA[3:], 5)
    t.blob([(-30, -6), (-30, -22), (-14, -24), (-12, -7), (-20, -2)], CORDA, 7)
    return kit.menor(t.image(), EK)


def estaca(k):
    """Estaca de atracar; a segunda segura um lampião que ainda queima."""
    t = Tela(110, 190, 55, 152)
    h = (46, 104, 62)[k]
    t.tube([(0, 6), (1, -h * .5), (-2 + k, -h)], 7, 6, MADEIRA[1:6], smooth=False)
    t.blob(place(ell(6, 3, 14), -2 + k, -h), MADEIRA[4:], 4)
    for y in (-h * .55, -h * .55 + 5, -h * .55 + 10):
        t.line([(-7, y), (0, y + 3), (7, y)], CORDA[2])
        t.line([(-7, y + 1), (0, y + 4), (7, y + 1)], CORDA[0])
    if k == 1:
        t.tube([(-1, -h + 6), (16, -h + 1), (25, -h + 3)], 2.6, 2, MADEIRA[2:], smooth=False)
        t.line([(24, -h + 4), (24, -h + 12)], CORDA[1])
        t.flat([(16, -h + 14), (32, -h + 14), (34, -h + 36), (14, -h + 36)], LUZ[1], INK)
        t.flat([(19, -h + 17), (29, -h + 17), (30, -h + 33), (18, -h + 33)], LUZ[2])
        t.flat(place(ell(3.4, 6, 14), 24, -h + 27), LUZ[4])
        t.blob([(13, -h + 14), (24, -h + 7), (35, -h + 14)], MADEIRA[1:5], 4)
        t.blob([(13, -h + 35), (35, -h + 35), (33, -h + 40), (15, -h + 40)], MADEIRA[1:5], 4)
    limo(t, t.mask([(-7, 4), (-7, -16), (7, -16), (7, 4)]), 8, k, 7)
    return kit.menor(t.image(), EK)


def taboa(k):
    t = Tela(130, 170, 65, 138)
    n = (15, 22, 11)[k]
    for i in range(n):
        x = (rnd(i, k) - .5) * (52, 78, 30)[k]
        y = (rnd(i, k, 2) - .5) * 14
        h = 34 + 60 * rnd(i, k, 3)
        d = (x * .22) + 8 * (rnd(i, k, 4) - .5)
        t.tube([(x, y), (x + d * .4, y - h * .55), (x + d, y - h)], 2, .9, FOLHA[1:5] if i % 3 else FOLHA[2:], ink=None)
        if i % 3 == 0:
            t.tube([(x + d * .8, y - h * .8), (x + d, y - h - 4)], 3.8, 3.2, CORDA[:3], smooth=False)
            t.line([(x + d, y - h - 6), (x + d + 1, y - h - 14)], FOLHA[4])
        else:
            t.tube([(x, y), (x + d * 1.4, y - h * .4), (x + d * 2.6, y - h * .62)], 1.8, .7, FOLHA[:4], ink=None)
    return kit.menor(t.image(), EK)


def salgueiro(k):
    """Salgueiro-chorão: tronco torto e a cortina de folhas que quase toca o chão."""
    t = Tela(330, 400, 165, 350)
    s = (1, .84)[k]
    T = MADEIRA[1:6]
    for i, a in enumerate((165, 130, 60, 15)):
        b = math.radians(a)
        t.tube([(cos(b) * 12, -12), (cos(b) * 28, sin(b) * 8 - 2), (cos(b) * 46, sin(b) * 17 + 2)], 9, 2, T)
    d = 1 if k else -1
    fios = lambda n, seed, F, y0, w, l: [cortina(t, i, n, seed, F, y0 * s, w * s, l * s) for i in range(n)]
    fios(30, 5, FOLHA[:3], -222, 122, 150)
    t.tube([(0, 6), (6 * d, -60 * s), (-7 * d, -130 * s), (12 * d, -200 * s)], 21 * s, 12 * s, T, bias=.02)
    for x, y, w in ((-80, -218, 10), (70, -224, 11), (24, -258, 9)):
        t.tube([(0, -150 * s), (x * .5 * s, (y + 10) * s), (x * s, y * s)], w * s, 3, T)
    for x, y, r in ((-62, -236, 44), (54, -244, 48), (0, -270, 50), (-100, -210, 28), (98, -212, 30)):
        t.blob(place([(cos(e) * r * (1 + .08 * sin(e * 7 + r)), sin(e) * r * .62 * (1 + .08 * sin(e * 9))) for e in np.linspace(0, 2 * pi, 40, endpoint=False)], x * s, y * s), FOLHA[1:5], r * .6, bias=-.06, ink=FOLHA[0])
    for i in range(210):                                         # folhas miúdas, para a copa não ser uma bola lisa
        b, r = rnd(i, 51) * 2 * pi, rnd(i, 52) ** .5
        x, y = cos(b) * r * 132, -238 + sin(b) * r * 50 - 22 * (1 - r)
        xi, yi = int(x * s) + t.ox, int(y * s) + t.oy
        if 0 <= xi < t.w and 0 <= yi < t.h and t.a[yi, xi]:
            t.blob(place([(-6, -1), (0, -3.4), (6, 0), (0, 3)], x * s, y * s, 60 + 50 * rnd(i, 53)), FOLHA[(1 if sin(b) > .2 else 2):(4 if sin(b) > .2 else 6)], 4, ink=None, bias=.1 * (rnd(i, 54) - .3))
    fios(46, 9, FOLHA[1:5], -236, 128, 134)
    return kit.menor(t.image(), EK)


def cortina(t, i, n, seed, F, y0, w, l):
    u = (i + rnd(i, seed)) / n * 2 - 1
    x = u * w
    y = y0 + 34 * u * u
    L = l * (.55 + .45 * rnd(i, seed, 2)) * (1.12 - .25 * abs(u))
    if abs(x) < 30 and seed == 9:
        L *= .5
    p = spline([(x, y), (x * 1.05, y + L * .4), (x * 1.07 + 3 * sin(i), y + L * .75), (x * 1.06 + 5 * sin(i * 1.7), y + L)], 9, False)
    for j, (a, b) in enumerate(p[::2]):
        c = F[min(len(F) - 1, int(len(F) * (rnd(i, seed, 7) * .6 + .4 * (1 - j / len(p) * 2))))]
        t.flat(place([(-2.6, -3), (2.2, -3), (2.8, 4), (-1.8, 5)], a, b), c)
    t.line([(a, b) for a, b in p[-5:]], F[-1])


def banco(k):
    """Banco da capela: inteiro (0), virado (1)."""
    t = Tela(190, 150, 95, 90)
    a, b = (-54, -27), (50, 25)
    lado = lambda p, dx, dy: (p[0] + dx, p[1] + dy)
    if k == 0:
        t.blob([lado(a, 14, -44), lado(b, 14, -44), lado(b, 14, -20), lado(a, 14, -20)], MADEIRA[2:6], 9)
        t.blob([lado(a, 14, -24), lado(b, 14, -24), lado(b, -8, -13), lado(a, -8, -13)], MADEIRA[3:], 7)
        t.blob([lado(a, -8, -13), lado(b, -8, -13), lado(b, -8, -8), lado(a, -8, -8)], MADEIRA[1:4], 4)
        for p in (a, b):
            t.blob([lado(p, -10, 3), lado(p, -10, -18), lado(p, 12, -48), lado(p, 18, -46), lado(p, 18, -8)], MADEIRA[2:6], 5)
    else:
        t.blob([lado(a, -14, -8), lado(b, -14, -8), lado(b, 12, -20), lado(a, 12, -20)], MADEIRA[2:6], 9)
        t.blob([lado(a, -14, -8), lado(b, -14, -8), lado(b, -14, -1), lado(a, -14, -1)], MADEIRA[1:4], 4)
        for p in (a, b):
            t.blob([lado(p, -16, 2), lado(p, 6, -10), lado(p, 6, -34), lado(p, -2, -32), lado(p, -16, -10)], MADEIRA[2:6], 5)
    limo(t, t.a.copy(), 12, k, 7)
    return kit.menor(t.image(), EK)


def coluna(k):
    """Coluna partida da nave: de pé pela metade (0) e um tambor caído (1)."""
    t = Tela(140, 210, 70, 172)
    if k:
        t.blob([(-34, -28), (24, -8), (24, 14), (-34, -4)], PEDRA[1:6], 14)
        m = t.blob(place(ell(11, 14), 24, 3, -14), PEDRA[3:], 9)
        t.line(place(ell(6, 8), 24, 3, -14), PEDRA[2], m)
        limo(t, t.a.copy(), 14, 4, 9)
        return kit.menor(t.image(), EK)
    t.blob([(-28, 4), (-28, -10), (28, -10), (28, 4), (0, 17)], PEDRA[1:6], 10)
    t.blob(place(ell(25, 10), 0, -12), PEDRA[3:], 8)
    topo = [(18, -92), (9, -104), (2, -97), (-6, -112), (-13, -106), (-18, -116)]
    m = t.blob([(-18, -12), (18, -12)] + topo, PEDRA[1:], 15)
    for x in (-10, -2, 7, 14):
        t.line([(x, -16), (x, -90)], PEDRA[1 if x < 5 else 0], m)
        t.line([(x - 1, -16), (x - 1, -90)], PEDRA[5 if x < 0 else 3], m)
    for i in range(16):
        t.blob(place(ell(5, 4, 12), -16 + 32 * rnd(i, 3), -18 - 60 * rnd(i, 4) ** 1.6), FOLHA[1:5], 4, ink=FOLHA[0])
    return kit.menor(t.image(), EK)


def rede():
    """Rede de pesca posta para secar, que nunca mais foi recolhida."""
    t = Tela(230, 200, 115, 130)
    a, b = (-72, -30), (70, 30)
    for i in range(1, 22):
        u = i / 22
        x, y = a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u
        v = sin(u * pi) * 22
        L = 50 + 11 * sin(u * 9) - v * .3
        t.line([(x, y - 78 + v), (x + 3 * sin(i), y - 78 + v + L)], CORDA[1 + (i % 2)])
        for j in range(5):
            w = y - 72 + v + L * j / 5
            t.line([(x - 4, w), (x + 3, w + 5)], CORDA[1 + (i + j) % 2])
    p = [(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 78 + sin(u * pi) * 22) for u in np.linspace(0, 1, 16)]
    t.line(p, CORDA[3])
    for i in range(2, 15, 3):
        t.blob(place(ell(4, 3.4, 12), *p[i]), MADEIRA[3:], 4)
    for q in (a, b):
        t.tube([(q[0], q[1] + 4), (q[0] + 2, q[1] - 45), (q[0], q[1] - 88)], 4.4, 3.4, MADEIRA[1:6], smooth=False)
    return kit.menor(t.image(), EK)


def velas(k):
    """Velas acesas no chão da capela, umas já no fim."""
    t = Tela(100, 80, 50, 54)
    for x, y, h in (((-16, 2, 16), (-3, -4, 24), (9, 4, 11), (21, -1, 18)), ((-8, 0, 12), (6, 3, 19)))[k]:
        t.blob(place(ell(8, 3.4, 14), x, y + 1), CERA[:3], 4)
        t.blob([(x - 4, y), (x - 4, y - h), (x + 4, y - h), (x + 4, y)], CERA, 4)
        t.dots([(x - 3, y - h + j) for j in range(1, 7)], CERA[3])
        t.line([(x, y - h), (x, y - h - 3)], INK)
    return kit.menor(t.image(), EK)


# ---------- Folha ----------
def trabalho(j):
    f, a, ax, ay = j
    return (globals()[f](*a), round(ax * EK), round(ay * EK))


def lista():
    n = lambda f, k, ax, ay: [(f, (i,), ax, ay) for i in range(k)]
    return dict(casa=n('casa', 3, 210, 260), torre=[('torre', (), 150, 400)], capela=[('capela', (), 230, 250)], lapide=n('lapide', 3, 55, 96), barco=n('barco', 2, 140, 120), estaca=n('estaca', 3, 55, 152),
                taboa=n('taboa', 3, 65, 138), salgueiro=n('salgueiro', 2, 165, 350), banco=n('banco', 2, 95, 90), coluna=n('coluna', 2, 70, 172), rede=[('rede', (), 115, 130)], velas=n('velas', 2, 50, 54))


def main(png='aldeia.png', atlas='hamlet-atlas.js', nome='AuroraHamletAtlas', oque='peças da Aldeia Afogada', eu='aldeia.py'):
    from concurrent.futures import ProcessPoolExecutor
    J = lista()
    with ProcessPoolExecutor(6) as ex:
        res = iter(list(ex.map(trabalho, [j for k in J for j in J[k]])))
    itens, pos = [], {}
    for k in J:
        pos[k] = []
        for n in range(len(J[k])):
            im, ax, ay = next(res)
            x0, y0, x1, y1 = im.getchannel('A').getbbox()
            if x0 == 0 or y0 == 0 or x1 == im.width or y1 == im.height:
                print('encosta na borda:', k, n, (x0, y0, x1, y1), im.size)
            itens.append((y1 - y0, im.crop((x0, y0, x1, y1)), k, n, x0 - ax, y0 - ay))
            pos[k].append(None)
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
        f = Image.new('RGBA', s.size, (30, 44, 50, 255))
        f.alpha_composite(s)
        f.resize((f.width * 2, f.height * 2), 0).save(sys.argv[1])
        return
    here = os.path.dirname(os.path.abspath(__file__))
    q = s.convert('RGB').quantize(250, dither=0)
    out = Image.fromarray(np.where(np.asarray(s)[..., 3] > 0, np.asarray(q) + 1, 0).astype(np.uint8), 'P')
    out.putpalette([0, 0, 0] + q.getpalette()[:750])
    p = os.path.join(here, '../../dist/isometrico/assets/' + png)
    out.save(p, transparency=0, optimize=True)
    with open(os.path.join(here, '../../dist/isometrico/' + atlas), 'w', encoding='utf8', newline='\n') as o:
        o.write(f'/* Gerado por tools/battle-frames/{eu}: {oque} em assets/{png}.\n * Quadro: [x, y, largura, altura, dx, dy], com dx e dy contados a partir do ponto da peça no chão. */\n(function(root){{\n  root.{nome}=')
        o.write(json.dumps(pos, separators=(',', ':'), default=int))
        o.write(";\n})(typeof window==='undefined'?globalThis:window);\n")
    print(s.size, os.path.getsize(p) // 1024, 'KB', {k: len(v) for k, v in pos.items()})


if __name__ == '__main__':
    main()

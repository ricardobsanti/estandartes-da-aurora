# Peças da Galeria das Vinhas (Capítulo II): parreiras, tonéis, prensa, garrafões, mesa de prova, cestos e cascas vazias.
# Pintadas com o mesmo kit das criaturas, em vinho escuro: quem brilha é o que ficou dentro do vidro.
#   python adega.py            → dist/isometrico/assets/adega.png e dist/isometrico/cellar-atlas.js
#   python adega.py prova.png  → folha de prova
import json, math, os, sys
import numpy as np
from PIL import Image
from pintura import *
import ermitao as kit
import caracol as S

EK = .56
OAK = ramp('1a1018 33202a 523538 754e44 9c7054 c49a70')
IRONS = ramp('12121e 26283a 444a5c 6e7886 a4b0b4')
STONE = ramp('17131f 2c2636 484054 6a6076 8e8494 b8aeb4')
LEAF = ramp('141f26 20352f 335040 4c7150 74965e a8bc7c')
WINE = ramp('240c20 4a1636 7c264a b04a60 e08c80')
GRAPE = ramp('1c1030 3c1e4c 643a70 9464a0 c8a0cc')
AMBER = ramp('4a2220 8e4a2a d08a3c ffcc6c fff4c4')
CLOTH = ramp('3a2834 66485a 9a7c84 ccb4ac ece0d0')
circ = lambda r, n=40, k=1.: [(math.cos(e) * r, math.sin(e) * r * k) for e in np.linspace(0, 2 * math.pi, n, endpoint=False)]


def P(u, v, z=0.):
    return u - v, (u + v) / 2 - z


def deitado(t, u0, v0, z0, R, D, seed, axis, marca=True):
    """Tonel deitado: fatias de trás para a frente, com a barriga das aduelas, arcos de ferro e o tampo entalhado."""
    F = (lambda a, d, z: P(u0 + a, v0 + d, z)) if axis == 'y' else (lambda a, d, z: P(u0 + d, v0 + a, z))
    n = int(R * 7.4)
    corpo = np.zeros_like(t.a)
    for j in range(int(D * 2) + 1):
        d = -D / 2 + j / 2
        k = d / (D / 2)
        r = R * (1.13 - .13 * k * k)
        hoop = min(abs(abs(k) - .9), abs(abs(k) - .5)) * D / 2
        for i in range(n):
            a = i / n * 2 * math.pi
            x, y = F(math.cos(a) * r, d, z0 + math.sin(a) * r)
            st = a / (2 * math.pi) * 26
            f = st - math.floor(st)
            up, side = math.sin(a), math.cos(a) * (-1 if axis == 'y' else -1)
            L = .42 + .5 * up + (.16 if axis == 'y' else -.12) * side + .1 * (rnd(math.floor(st), seed) - .5)
            if hoop < 2.6:
                c = IRONS[max(0, min(4, int(L * 4.4 + (.7 if hoop < 1 else 0))))]
            else:
                c = OAK[0] if f < .14 else OAK[max(0, min(5, int(L * 5 + (.5 if rnd(math.floor(st), j // 9, seed) > .7 else 0))))]
            px, py = int(round(x)) + t.ox, int(round(y)) + t.oy
            if 0 <= px < t.w and 0 <= py < t.h:
                t.rgb[py, px], t.a[py, px], corpo[py, px] = c, True, True
    t.ink(nd.binary_closing(corpo))
    ring = lambda r: [F(math.cos(a) * r, D / 2, z0 + math.sin(a) * r) for a in np.arange(0, 6.29, .1)]
    t.flat(ring(R), IRONS[2 if axis == 'y' else 1], INK)
    t.flat(ring(R - 2.4), OAK[1], None)
    b = 1 if axis == 'y' else 0
    m = t.flat(ring(R - 5), OAK[2 + b], OAK[0])
    for q in np.arange(-R, R, R / 4.2):                      # tábuas do tampo
        t.line([F(q, D / 2, z0 - R), F(q, D / 2, z0 + R)], OAK[1 + b], m)
        t.line([F(q + 1.4, D / 2, z0 - R), F(q + 1.4, D / 2, z0 + R)], OAK[3 + b], m)
    for z in (-.42, .42):
        t.flat([F(-R, D / 2, z0 + z * R + 3), F(R, D / 2, z0 + z * R + 3), F(R, D / 2, z0 + z * R - 3), F(-R, D / 2, z0 + z * R - 3)], OAK[2 + b]) if False else None
    if marca:                                                # cacho entalhado e dourado
        for i, (a, z) in enumerate(((-6, 5), (0, 5), (6, 5), (-3, 0), (3, 0), (0, -5))):
            x, y = F(a * R / 34, D / 2, z0 + z * R / 34 + 2)
            t.blob(place(circ(3.1 * R / 34, 14), x, y), AMBER[:3], 3, ink=OAK[0])
        x, y = F(0, D / 2, z0 + 12 * R / 34)
        S.leaf(t, x, y, -90, 7 * R / 34)
    x, y = F(0, D / 2, z0 - R * .66)                         # torneira
    s = -1 if axis == 'y' else 1
    t.tube([(x, y), (x + s * 7, y + 3)], 2.6, 2.4, AMBER[:4])
    t.tube([(x + s * 7, y), (x + s * 7, y + 8)], 1.8, 1.8, AMBER[:4])


def tonel(axis):
    """Tonel grande no berço de madeira."""
    t = Tela(300, 270, 150, 190)
    R, D = 44, 88
    q = (lambda a, d, z=0: P(a, d, z)) if axis == 'y' else (lambda a, d, z=0: P(d, a, z))
    for d in (-28, 30):
        t.blob([q(-40, d - 6), q(40, d - 6), q(40, d + 6), q(-40, d + 6)], OAK[:3], 5)
        t.flat([q(-40, d + 6, 14), q(40, d + 6, 14), q(40, d + 6), q(-40, d + 6)], OAK[2 if axis == 'y' else 1], INK)
    deitado(t, 0, 0, R + 8, R, D, 3 if axis == 'y' else 7, axis)
    return kit.menor(t.image(), EK)


def pilha():
    """Três barris deitados, um por cima dos outros."""
    t = Tela(260, 220, 130, 160)
    deitado(t, -23, 0, 21, 21, 54, 11, 'y', False)
    deitado(t, 23, 0, 21, 21, 54, 12, 'y', False)
    deitado(t, 0, 0, 58, 21, 54, 13, 'y', False)
    return kit.menor(t.image(), EK)


def barril(cheio):
    """Barril em pé; aberto, mostra o vinho escuro."""
    t = Tela(110, 130, 55, 104)
    Hh = 62
    pts = [(-23, -6), (-28, -Hh / 2), (-23, -Hh)] + [(math.cos(a) * 23, -Hh - math.sin(a) * 11) for a in np.linspace(math.pi, 0, 9)] + [(28, -Hh / 2), (23, -6)] + [(math.cos(a) * 23, -6 + math.sin(a) * 11) for a in np.linspace(0, math.pi, 9)]
    m = t.blob(pts, OAK[:5], 17, bias=-.02)
    for i in range(-4, 5):
        x = 23 * math.sin(i * .36)
        t.line(spline([(x, -Hh + 9), (x * 1.22, -Hh / 2 + 9), (x, 4)], 8, False), OAK[0], m)
    for z in (12, 24, 44, 55):
        r = 23 + 5 * math.sin(z / Hh * math.pi)
        arc = [(math.sin(a) * r, -z + math.cos(a) * 10) for a in np.linspace(-1.57, 1.57, 14)]
        for k in range(3):
            t.line([(x, y + k) for x, y in arc], IRONS[(3, 2, 1)[k]], m)
    t.blob(place(circ(23, 30, .48), 0, -Hh), OAK[2:], 6, bias=.05)
    if cheio:
        t.flat(place(circ(19, 30, .46), 0, -Hh), WINE[0], OAK[1])
        t.flat(place(circ(16, 30, .4), 0, -Hh + 2), WINE[1])
        t.line([(-9, -Hh + 1), (-1, -Hh - 1)], WINE[4])
        t.line([(3, -Hh + 4), (8, -Hh + 3)], WINE[3])
    else:
        for x in (-12, -4, 4, 12):
            t.line([(x, -Hh - 9), (x, -Hh + 9)], OAK[2])
    return kit.menor(t.image(), EK)


def garrafao(k):
    """Garrafão de vidro no cesto de vime, com o mosto aceso por dentro."""
    t = Tela(120, 150, 60, 124)
    T = [AMBER, ramp('3c0f2e 74203f b23a52 ea7268 ffc0a0'), ramp('2c1440 582a70 8c50a4 c490d8 f4e0ff')][k]
    G = ramp('1c2434 3c5060 6e929a a8d0cc e4fff4')
    g = spline([(-31, -26), (-30, -44), (-18, -66), (-8, -78), (-7, -92), (7, -92), (8, -78), (18, -66), (30, -44), (31, -26), (22, -6), (-22, -6)], 6)
    m = t.blob(g, G[:3], 16, bias=-.1)
    f = t.mask(spline([(-28, -28), (-27, -44), (-20, -54), (0, -50), (20, -55), (27, -44), (28, -28), (20, -8), (-20, -8)], 6))
    ys, xs = np.nonzero(f)
    for y, x in zip(ys, xs):
        d = math.hypot(x - t.ox + 3, (y - t.oy + 34) * 1.15)
        n = rnd((x) // 4, (y) // 4, k)
        t.rgb[y, x] = T[4 if d < 6 else 3 if d < 13 + 3 * n else 2 if d < 22 + 4 * n else 1]
    t.line(spline([(-27, -46), (-17, -64), (-7, -77)], 8, False), G[4], m)
    t.line(spline([(-26, -45), (-16, -63), (-6, -76)], 8, False), G[4], m)
    t.line([(18, -58), (24, -46)], G[3], m)
    t.blob([(-9, -98), (9, -98), (9, -90), (-9, -90)], G[1:], 4)
    t.blob([(-6, -108), (6, -108), (5, -97), (-5, -97)], ramp('4a3028 7a5236 a87c50 d0a878'), 4)
    # Vime trançado, até a metade.
    w = t.blob(spline([(-32, -30), (0, -20), (32, -30), (27, -4), (0, 8), (-27, -4)], 6), OAK[1:5], 12)
    for r in range(8):
        for i in range(-9, 10):
            x, y = i * 3.6 + (r % 2) * 1.8, -24 + r * 4 + 6 - abs(i) * .7
            for a, c in ((0, OAK[4]), (1, OAK[4]), (2, OAK[1])):
                px, py = int(round(x + a)) + t.ox, int(round(y)) + t.oy
                if w[py, px]:
                    t.rgb[py, px] = c
    t.line(spline([(-32, -30), (0, -20), (32, -30)], 10, False), OAK[5])
    t.line(spline([(-32, -29), (0, -19), (32, -29)], 10, False), OAK[1])
    return kit.menor(t.image(), EK)


def parreira(sw, seed):
    """Fileira de videiras na espaldeira, ao longo de x: mourões, arames, troncos retorcidos, folhas e cachos."""
    t = Tela(290, 250, 145, 170)
    A = 68
    at = lambda u, z, v=0.: P(u, v, z)
    for u in (-A, 0, A):
        x, y = at(u, 0)
        t.tube([(x, y + 1), (x, y - 86)], 3.6, 3, OAK[:5], smooth=False)
    for z in (40, 62, 82):
        t.line([at(-A, z), at(A, z)], IRONS[2])
    r = lambda *k: rnd(*k, seed)
    B = ramp('1a1018 35232a 57403c 7e6250')
    for i in range(4):
        u = -A + 18 + i * 34
        x0, y0 = at(u, 0)
        a, b = r(i) * 8 - 4, r(i, 2) * 8 - 4
        t.tube([(x0, y0 + 2), (x0 + a, y0 - 18), (x0 + b, y0 - 36), at(u + a, 56)], 4.4, 2.6, B)
        for s in (-1, 1):
            t.tube([at(u + a, 54), at(u + a + s * 10, 64), at(u + a + s * 22, 62)], 2.4, 1.4, B)
    itens = []
    for i in range(44):
        u, z = -A - 2 + (i + r(i, 5)) * (2 * A + 4) / 44, 44 + 46 * r(i, 6) ** .8
        itens.append((r(i, 7), u, z, i))
    for q, u, z, i in sorted(itens):
        if r(math.floor(u / 12), 9) < .16:                    # falhas: folhas comidas
            continue
        x, y = at(u, z)
        k = (z - 40) / 50
        ang = 200 * r(i, 8) - 100 + sw * (5 + 5 * r(i, 3)) + 90
        s = 7.4 + 3.4 * r(i, 4)
        pts = []
        for j in range(21):
            a = j / 20 * 2 * math.pi
            pts.append((math.cos(a) * s * (.6 + .4 * abs(math.cos(a * 2.5))), math.sin(a) * s * .85 * (.6 + .4 * abs(math.cos(a * 2.5)))))
        m = t.blob(place(pts, x + sw * k * 1.8, y, ang), LEAF[(0 if q < .3 else 1):(4 if q < .3 else 6)], s * .75, bias=.03 + .05 * k)
        t.line(place([(-s * .5, 0), (s * .7, 0)], x + sw * k * 1.8, y, ang), LEAF[1], m)
    for i in range(6):                                       # cachos
        u = -A + 10 + i * 25 + 6 * r(i, 12)
        x, y = at(u, 44 + 10 * r(i, 11))
        for j, (dx, dy) in enumerate(((-5, 0), (1, -1), (7, 1), (-3, 5), (4, 6), (0, 10), (4, 12), (2, 17))):
            t.blob(place(circ(3.7, 12), x + dx + sw * dy * .09, y + dy), GRAPE[1:], 3.4, bias=.08)
    return kit.menor(t.image(), EK)


def prensa():
    """Prensa de vinho: bacia de pedra, cesto de ripas, dois esteios, viga e o fuso com a alavanca."""
    t = Tela(300, 320, 150, 250)
    t.blob(place(circ(72, 40, .5), 0, 8), STONE[:4], 12)
    t.blob([(-72, -8)] + [(math.cos(a) * 72, 8 + math.sin(a) * 36) for a in np.linspace(math.pi, 0, 20)] + [(72, -8)] + [(math.cos(a) * 72, -8 + math.sin(a) * 36) for a in np.linspace(0, math.pi, 20)], STONE[:5], 16, bias=-.05)
    t.flat(place(circ(72, 44, .5), 0, -8), STONE[4], INK)
    t.flat(place(circ(63, 44, .48), 0, -7), WINE[0], STONE[1])
    t.flat(place(circ(58, 44, .44), 0, -5), WINE[1])
    for i in range(14):
        a = i * 2.4
        t.line([(math.cos(a) * 52 - 4, -5 + math.sin(a) * 21), (math.cos(a) * 52 + 3, -5 + math.sin(a) * 21)], WINE[3 if i % 3 else 4])
    for s in (-1, 1):                                        # esteios (o de trás antes)
        x, y = P(0, -s * 56) if s > 0 else (0, 0)
    bx, by = P(0, -54)
    t.blob([(bx - 8, by + 4), (bx + 8, by + 4), (bx + 8, by - 158), (bx - 8, by - 158)], OAK[:4], 7)
    # Cesto.
    rx, z0, z1 = 40, -10, -70
    pts = [(-rx, z0)] + [(math.cos(a) * rx, z0 + math.sin(a) * 19) for a in np.linspace(math.pi, 0, 14)] + [(rx, z1)] + [(math.cos(a) * rx, z1 - math.sin(a) * 19) for a in np.linspace(0, math.pi, 14)]
    m = t.blob(pts, OAK[1:5], 20, bias=-.02)
    for i in range(-8, 9):
        x = rx * math.sin(i * .19)
        dy = 19 * math.cos(i * .19)
        t.line([(x, z1 + dy), (x, z0 + dy)], OAK[0], m)
        t.line([(x + 1, z1 + dy), (x + 1, z0 + dy)], WINE[1], m)
    for z in (-18, -40, -62):
        for k, c in ((0, IRONS[3]), (1, IRONS[2]), (2, IRONS[1]), (3, INK)):
            t.line([(math.sin(a) * rx, z + k + math.cos(a) * 19) for a in np.linspace(-1.57, 1.57, 18)], c, m)
    t.flat(place(circ(rx, 34, .48), 0, z1), OAK[4], INK)
    t.flat(place(circ(rx - 5, 34, .46), 0, z1 + 1), GRAPE[0], None)
    for i in range(46):
        a, r = rnd(i, 1) * 6.28, rnd(i, 2) ** .5 * (rx - 9)
        t.blob(place(circ(3.6, 10), math.cos(a) * r, z1 + 1 + math.sin(a) * r * .46), GRAPE[1:4], 3, bias=.05)
    t.blob(place(circ(24, 30, .46), 0, z1 - 5), OAK[1:], 7, bias=.03)
    t.blob(place(circ(14, 24, .46), 0, z1 - 12), OAK[1:], 5, bias=.03)
    fx, fy = 0, z1 - 14
    t.tube([(fx, fy), (fx, fy - 90)], 6, 6, IRONS[1:], smooth=False)
    for i in range(15):
        t.line([(fx - 6, fy - 5 - i * 6), (fx + 6, fy - 8 - i * 6)], IRONS[0])
    ax, ay = P(0, 54)
    t.blob([(ax - 9, ay + 4), (ax + 9, ay + 4), (ax + 9, ay - 158), (ax - 9, ay - 158)], OAK[1:5], 7)
    t.line([(ax - 4, ay), (ax - 4, ay - 154)], OAK[4])
    A, C = P(0, 72, 146), P(0, -72, 146)                     # viga
    t.flat([(A[0], A[1] - 13), (C[0], C[1] - 13), (C[0], C[1] + 8), (A[0], A[1] + 8)], OAK[2], INK)
    t.flat([(A[0], A[1] - 13), (C[0], C[1] - 13), (C[0] + 9, C[1] - 8), (A[0] + 9, A[1] - 8)], OAK[4], None)
    t.line([A, C], OAK[1])
    t.line([(A[0], A[1] + 4), (C[0], C[1] + 4)], OAK[1])
    for f in (.12, .5, .88):
        x, y = A[0] + (C[0] - A[0]) * f, A[1] + (C[1] - A[1]) * f
        t.flat([(x - 5, y - 11), (x + 5, y - 16), (x + 5, y + 7), (x - 5, y + 12)], IRONS[2], INK)
        t.dots([(x, y - 6), (x, y + 5)], IRONS[4])
    t.tube([(fx, fy - 74), (fx, fy - 104)], 6, 6, IRONS[1:], smooth=False)
    t.tube([(fx - 48, fy - 78), (fx + 50, fy - 116)], 4, 4, OAK[1:], smooth=False)   # alavanca
    for x, y in ((fx - 48, fy - 78), (fx + 50, fy - 116)):
        t.blob(place(circ(6, 14), x, y), IRONS[1:], 5)
    t.tube([(-58, 18), (-78, 28)], 6, 5, STONE[1:], smooth=False)   # bica
    return kit.menor(t.image(), EK)


def mesa():
    """Mesa de prova: garrafas, taças, livro de safras e uma vela."""
    t = Tela(240, 210, 120, 160)
    A, B = 70, 30
    for u, v in ((-A + 6, B - 4), (A - 6, B - 4), (A - 6, -B + 6)):
        x, y = P(u, v)
        t.flat([(x - 5, y - 44), (x + 5, y - 44), (x + 4, y), (x - 4, y)], OAK[1], INK)
    m = t.flat([P(-A, -B, 46), P(A, -B, 46), P(A, B, 46), P(-A, B, 46)], OAK[3], INK)
    for v in (-15, 0, 15):
        t.line([P(-A, v, 46), P(A, v, 46)], OAK[2], m)
    t.flat([P(-A, B, 46), P(A, B, 46), P(A, B, 38), P(-A, B, 38)], OAK[2], INK)
    t.line([P(-A, B, 46), P(A, B, 46)], OAK[5])
    t.flat([P(A, B, 46), P(A, -B, 46), P(A, -B, 38), P(A, B, 38)], OAK[1], INK)
    t.flat([P(-20, -14, 47), P(14, -14, 47), P(14, 14, 47), P(-20, 14, 47)], CLOTH[1], INK)
    t.flat([P(-17, -11, 49), P(11, -11, 49), P(11, 11, 49), P(-17, 11, 49)], CLOTH[4])
    t.line([P(-3, -11, 49), P(-3, 11, 49)], CLOTH[2])
    for k in range(4):
        t.line([P(-14, -7 + k * 4, 49), P(-6, -7 + k * 4, 49)], CLOTH[2])
        t.line([P(1, -7 + k * 4, 49), P(8, -7 + k * 4, 49)], CLOTH[2])
    def garrafa(u, v, T, h=30):
        x, y = P(u, v, 46)
        t.blob(spline([(x - 6, y), (x - 6, y - h * .55), (x - 2.4, y - h * .78), (x - 2.4, y - h), (x + 2.4, y - h), (x + 2.4, y - h * .78), (x + 6, y - h * .55), (x + 6, y), (x, y + 2)], 3), T, 5, bias=.05)
        t.line([(x - 3, y - h * .5), (x - 3, y - 5)], T[-1])
        t.flat([(x - 3, y - h - 3), (x + 3, y - h - 3), (x + 3, y - h), (x - 3, y - h)], OAK[4], INK)
    G1, G2 = ramp('141f26 20352f 3c6450 84b090'), ramp('240c20 4a1636 7c264a d07078')
    garrafa(-58, -14, G1)
    garrafa(-46, -20, G2, 34)
    garrafa(-52, 8, G1, 28)
    garrafa(34, -18, G2)
    for u, v in ((30, 12), (48, 2)):                         # taças
        x, y = P(u, v, 46)
        t.flat(place(circ(5, 14, .5), x, y), CLOTH[3], INK)
        t.line([(x, y), (x, y - 9)], CLOTH[4])
        t.blob(spline([(x - 6, y - 19), (x + 6, y - 19), (x + 4, y - 11), (x, y - 8), (x - 4, y - 11)], 4), WINE[1:], 5, bias=.08)
    x, y = P(58, -16, 46)
    t.flat([(x - 6, y - 3), (x + 6, y - 3), (x + 5, y + 2), (x - 5, y + 2)], AMBER[1], INK)
    t.flat([(x - 3, y - 20), (x + 3, y - 20), (x + 3, y - 3), (x - 3, y - 3)], CLOTH[4], INK)
    t.blob(spline([(x - 3, y - 23), (x, y - 33), (x + 3, y - 23), (x, y - 20)], 4), AMBER[2:], 3, ink=None, bias=.2)
    return kit.menor(t.image(), EK)


def cesto():
    """Cesto de colheita cheio de uvas."""
    t = Tela(110, 100, 55, 76)
    t.blob(spline([(-28, -22), (0, -12), (28, -22), (22, 2), (0, 11), (-22, 2)], 6), OAK[1:], 11)
    for r in range(6):
        for i in range(-7, 8):
            x, y = i * 3.8 + (r % 2) * 1.9, -13 + r * 4 - abs(i) * .7
            if abs(x) < 26 - r * 1.4:
                t.dots([(x, y), (x + 1, y)], OAK[5])
                t.dots([(x + 2, y)], OAK[0])
    t.flat(place(circ(28, 30, .44), 0, -24), OAK[4], INK)
    for i in range(34):
        a, r = rnd(i, 4) * 6.28, rnd(i, 5) ** .5 * 23
        t.blob(place(circ(4.4, 12), math.cos(a) * r, -28 + math.sin(a) * r * .42 - 5 * (1 - r / 23)), GRAPE[1:], 4, bias=.06)
    S.leaf(t, 14, -34, -30, 9)
    S.leaf(t, -12, -36, -140, 8)
    return kit.menor(t.image(), EK)


def cascas(k):
    """Cascas vazias, sem luz: o que sobrou dos caracóis menores."""
    ims = [S.quadro(dict(S.casca(rot=r), lit=0., crack=k % 2, door=0., mini=1)) for r in ((-.4, 2.2)[k], 1.2)]
    out = Image.new('RGBA', (90, 60))
    a = ims[0].crop(ims[0].getchannel('A').getbbox())
    b = ims[1].crop(ims[1].getchannel('A').getbbox())
    b = kit.menor(b, .62)
    out.alpha_composite(b, (50, 50 - b.height))
    out.alpha_composite(a, (14, 54 - a.height))
    return out


def moita(k):
    """Folhas de videira caídas, com um cacho."""
    t = Tela(110, 80, 55, 60)
    for i in range(9):
        a = rnd(i, k) * 6.28
        r = 10 + 24 * rnd(i, k, 2)
        S.leaf(t, math.cos(a) * r, math.sin(a) * r * .5 - 3, math.degrees(a), 7 + 3 * rnd(i, k, 3))
    for dx, dy in ((-4, 0), (3, -1), (0, 4), (6, 4), (3, 8)):
        t.blob(place(circ(3.4, 12), dx + k * 5 - 8, dy - 4), GRAPE[1:], 3, bias=.06)
    return kit.menor(t.image(), EK)


SW = [0, .7, 1, .7, 0, -.7, -1, -.7]


def trabalho(j):
    f, a, ax, ay, k = j
    return globals()[f](*a), round(ax * k), round(ay * k)


def lista():
    J = {'parreira%d' % s: [('parreira', (v, s + 1), 145, 170, EK) for v in SW] for s in (0, 1)}
    J.update(tonel=[('tonel', (a,), 150, 190, EK) for a in 'yx'], pilha=[('pilha', (), 130, 160, EK)], barril=[('barril', (c,), 55, 104, EK) for c in (True, False)],
             garrafao=[('garrafao', (k,), 60, 124, EK) for k in range(3)], prensa=[('prensa', (), 150, 250, EK)], mesa=[('mesa', (), 120, 160, EK)], cesto=[('cesto', (), 55, 76, EK)],
             cascas=[('cascas', (k,), 45, 48, 1) for k in (0, 1)], moita=[('moita', (k,), 55, 60, EK) for k in range(4)])
    return J


def main():
    from concurrent.futures import ProcessPoolExecutor
    J = lista()
    with ProcessPoolExecutor(6) as ex:
        res = iter(list(ex.map(trabalho, [j for k in J for j in J[k]])))
    itens, pos = [], {}
    for k in J:
        pos[k] = [None] * len(J[k])
        for n in range(len(J[k])):
            im, ax, ay = next(res)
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
        f = Image.new('RGBA', s.size, (34, 24, 40, 255))
        f.alpha_composite(s)
        f.save(sys.argv[1])
        return
    here = os.path.dirname(os.path.abspath(__file__))
    q = s.convert('RGB').quantize(250, dither=0)
    out = Image.fromarray(np.where(np.asarray(s)[..., 3] > 0, np.asarray(q) + 1, 0).astype(np.uint8), 'P')
    out.putpalette([0, 0, 0] + q.getpalette()[:750])
    p = os.path.join(here, '../../dist/isometrico/assets/adega.png')
    out.save(p, transparency=0, optimize=True)
    with open(os.path.join(here, '../../dist/isometrico/cellar-atlas.js'), 'w', encoding='utf8', newline='\n') as o:
        o.write('/* Gerado por tools/battle-frames/adega.py: peças da Galeria das Vinhas em assets/adega.png.\n * Quadro: [x, y, largura, altura, dx, dy], com dx e dy contados a partir do ponto da peça no chão. */\n(function(root){\n  root.AuroraCellarAtlas=')
        o.write(json.dumps(pos, separators=(',', ':'), default=int))
        o.write(";\n})(typeof window==='undefined'?globalThis:window);\n")
    print(s.size, os.path.getsize(p) // 1024, 'KB')


if __name__ == '__main__':
    main()

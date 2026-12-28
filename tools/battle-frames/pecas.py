# Peças das salas pequenas dos Capítulos I e II, pintadas com o mesmo kit das salas grandes: flores de vidro, canteiros
# de pólen, cogumelos, vasos, redomas, coral, obelisco, túmulo, braseiro, borboletas e o fogo de todas as chamas.
#   python pecas.py            → dist/isometrico/assets/pecas.png e dist/isometrico/pecas-atlas.js
#   python pecas.py prova.png  → folha de prova
import json, math, os, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from pintura import *
import ermitao as kit
import ceifeira as C
from orquidario import frond

EK = .5
TAU = math.pi * 2
LEAF = ramp('0c1f22 163833 22543f 387a50 62a062 a2c67c')
STONE = ramp('141c28 26323f 3b4b56 566a70 7a8f8e a8b8ac')
VIOLA = ramp('17162a 2a2a48 424468 62658a 888cac b4b6cc')      # pedra do obelisco
MARM = ramp('16202c 2a3a46 42565e 607678 869a94 b4c0b0')
SOIL = ramp('17131c 2a2028 40303a 584448')
CLAY = ramp('2a1420 54262c 86443a b46a50 d8966c f4c89a')
BRONZE = ramp('1c1420 3c2628 6a4232 98663e c89654 f0cc84')
CREAM = ramp('4a3c46 86747a c0ae9e e8dcc0 fff6dc')
MOSS = ramp('1a382e 2c5a40 4c8252 7aa866')
COR = {
    'teal': ramp('10292e 1c5250 367f74 60b094 98d8b2 e0f8d2'),
    'gold': ramp('2c2018 5a4422 92743a c6a250 ecd088 fff4ca'),
    'violet': ramp('28122c 52244a 86406e b86894 e09cbc fadce0'),
}
FLOR = [ramp(s) for s in ('2a1024 5c1f44 963a68 c8648e ec9cb4 ffdcdc', '2c1c14 64401c a06c2c d89c44 f4cc7c fff2c4', '141a38 283664 465c9e 7490d0 acc4ee e6f2ff',
                          '1e1436 402a6a 6a4aa0 9a78cc c8aaee f0e2ff', '10282c 1e504e 38807a 62b4a0 a0e0c0 ecffe8', '2c1418 6a2a22 aa4c34 dc7c50 f8b484 ffe6c0')]
circ = lambda rx, ry=None, n=22: [(math.cos(e) * rx, math.sin(e) * (ry or rx)) for e in np.linspace(0, TAU, n, endpoint=False)]
P = lambda u, v, z=0.: (u - v, (u + v) / 2 - z)


def bloco(t, a, b, z0, z1, T, topo=4, frente=3, lado=1, idade=0):
    """Caixa isométrica centrada: meia-largura a, meia-profundidade b. Manchas de idade nas faces."""
    m = t.flat([P(-a, b, z1), P(a, b, z1), P(a, b, z0), P(-a, b, z0)], T[frente], INK)
    n = t.flat([P(a, b, z1), P(a, -b, z1), P(a, -b, z0), P(a, b, z0)], T[lado], INK)
    c = t.flat([P(-a, -b, z1), P(a, -b, z1), P(a, b, z1), P(-a, b, z1)], T[topo], INK)
    for f, i in ((m, frente), (n, lado), (c, topo)):
        for y, x in zip(*np.nonzero(f)):
            q = rnd((x + 2 * y) // 9, (y - x // 3) // 6, i + idade)
            if q > .8:
                t.rgb[y, x] = T[i - 1]
            elif q < .08:
                t.rgb[y, x] = T[min(len(T) - 1, i + 1)]
    t.line([P(-a, b, z1), P(a, b, z1)], T[min(len(T) - 1, topo + 1)])
    t.line([P(a, b, z1), P(a, -b, z1)], T[topo])
    return m, n, c


def musgo(t, pts, seed, n=5, r=5):
    """Almofadas de musgo presas aos cantos da pedra."""
    for i, (x, y) in enumerate(pts):
        for j in range(n):
            a = rnd(i, j, seed) * TAU
            t.blob(place(circ(r * (.5 + .5 * rnd(j, i, seed + 1)), r * .5), x + math.cos(a) * r * 1.4, y + math.sin(a) * r * .6), MOSS, 4, ink=None, bias=.05)


def hera(t, x, y, dx, dy, n, seed):
    for j in range(n):
        k = j / max(1, n - 1)
        px, py = x + dx * k + math.sin(j * 1.4 + seed) * 4, y + dy * k
        C.petal(t, px, py, 30 + 120 * (j % 2), 9 - 2 * k, 4.4, LEAF[1:] + [LEAF[5]], None, 0, j + seed)


# ---------- Flores de vidro ----------
def tulipa(t, x, y, s, T, tilt):
    """Cálice de seis pétalas; a luz mora no fundo do copo."""
    for a, L, W in ((-128, 21, 8), (-52, 21, 8)):
        C.petal(t, x, y, a + tilt, L * s, W * s, T[:5], None, 0, a)
    t.blob(place(circ(6 * s, 8 * s), x, y - 13 * s, tilt), T[3:], 5, ink=None, bias=.12)
    for a, L, W in ((-112, 25, 8.5), (-68, 25, 8.5)):
        C.petal(t, x, y, a + tilt, L * s, W * s, T, None, 0, a)
    C.petal(t, x, y + 1, -90 + tilt, 22 * s, 9.5 * s, T[1:], None, 0, 3)
    t.blob(place(circ(5.5 * s, 4 * s), x, y + 1), LEAF[1:5], 4)
    for a in (-150, -30):
        C.petal(t, x, y + 2, a + tilt, 9 * s, 3.4 * s, LEAF[1:] + [LEAF[5]], None, 0, a)


def flor(cor, big, pose):
    t = Tela(160, 170, 80, 156)
    T, w = COR[cor], pose / 6 * TAU
    H = [(-20, 58, -20, .8), (18, 66, 20, .84), (-6, 92, -8, .94), (10, 84, 12, .8), (26, 40, 32, .66)] if big else [(-13, 46, -18, .74), (12, 56, 16, .8), (0, 72, -2, .86)]
    for i, a in enumerate((-168, -12, -146, -34)):           # folhas de trás
        C.petal(t, a / 90 * -4, -2, a + math.sin(w + i) * 1.6, (44 if big else 34) + 5 * (i % 2), 8, LEAF + [LEAF[5]], None, 0, i)
    for i, (x, h, lean, s) in enumerate(H):
        b = lean + math.sin(w + i * 1.1) * 3.4
        t.tube([(x * .4, 0), (x * .7 + b * .1, -h * .5), (x * .4 + b, -h)], 3, 1.9, LEAF[1:])
        k = .52
        C.petal(t, x * .66 + b * .12, -h * k, (-150 if i % 2 else -30) + math.sin(w + i) * 3, 20, 5.4, LEAF[1:] + [LEAF[5]], None, 0, i)
        tulipa(t, x * .4 + b, -h, s, T, (lean * .5) + math.sin(w + i * 1.1) * 3)
    for i, a in enumerate((-128, -52, -100)):                # folhas da frente
        C.petal(t, a / 90 * -3 - 3, 2, a + math.sin(w + i + 2) * 1.4, 24, 6.5, LEAF + [LEAF[5]], None, 0, i + 5)
    return kit.menor(t.image(), EK), 80 * EK, 156 * EK


def canteiro(big):
    """Vaso de pedra baixo, com friso e musgo; a planta entra por cima."""
    a, b = (22, 18) if big else (16.5, 13)
    t = Tela(110, 90, 55, 56)
    bloco(t, a, b, 0, 5, STONE, 3, 2, 1)
    bloco(t, a - 2.5, b - 2.5, 5, 15, STONE, 5, 3, 2, 3)
    q = a - 5.5, b - 5.5
    t.flat([P(-q[0], -q[1], 15), P(q[0], -q[1], 15), P(q[0], q[1], 15), P(-q[0], q[1], 15)], SOIL[1], STONE[1])
    for i in range(30):
        u, v = (rnd(i, 2) - .5) * 2 * q[0] * .9, (rnd(i, 5) - .5) * 2 * q[1] * .9
        t.dots([P(u, v, 15)], SOIL[3 if i % 3 else 0])
    for i in range(3):
        u = -a * .6 + i * a * .6
        t.line([P(u, b - 2.5, 12), P(u + 3, b - 2.5, 10), P(u, b - 2.5, 8)], STONE[1])
    musgo(t, [P(-a, b, 3), P(a - 4, b, 4), P(a, -b + 4, 3)], 3, 4, 4.4)
    return kit.menor(t.image(), EK), 55 * EK, 56 * EK


def polen(stage, pose):
    """Flor de pólen: do botão fechado (0) à estrela aberta com o miolo aceso (5)."""
    t = Tela(150, 120, 75, 108)
    k, w, T = stage / 5, pose / 4 * TAU, COR['violet']
    for i, a in enumerate((-165, -15, -140, -40, -112, -68)):
        C.petal(t, 0, 0, a + math.sin(w + i) * 1.5, 38 - 3 * i, 7.5, LEAF + [LEAF[5]], None, 0, i)
    for i, (x, h, s) in enumerate(((-34, 34, .92), (34, 30, .92), (0, 50, 1.12))):
        b = math.sin(w + i * 1.7) * 3
        t.tube([(x * .3, 0), (x * .75, -h * .4), (x + b, -h)], 3.4, 2.6, LEAF[1:])
        cx, cy = x + b, -h
        ab = 14 + 64 * k                                      # quanto as pétalas se afastam do eixo
        for j, d in enumerate((-1, 1, -.62, .62)):
            C.petal(t, cx, cy, -90 + d * ab * 1.25, (22 + 5 * k) * s, (6 + 2.5 * k) * s, T[:5], None, 0, j)
        t.blob(place(circ((3 + 6 * k) * s, (4 + 2 * k) * s), cx, cy - (8 - 3 * k) * s), FLOR[1][2:] if k > .3 else T[2:5], 4, bias=.05 + .1 * k)
        for j, d in enumerate((-.92, .92, 0)):
            q = -90 + d * ab * 1.9 if d else 90
            if d == 0 and k < .5:
                q, L = -90, 20
            else:
                L = 21 - 5 * k * (d == 0)
            C.petal(t, cx, cy + (0 if q < 0 else 1), q, L * s, (6 + 2 * k) * s, T, None, 0, j + 4)
        if k > .5:
            t.dots([(cx - 3, cy - 6 * s), (cx, cy - 8 * s), (cx + 3, cy - 6 * s), (cx + 1, cy - 5 * s)], (255, 250, 214))
        t.blob(place(circ(5 * s, 3.4 * s), cx, cy + 3), LEAF[1:5], 4)
    return kit.menor(t.image(), EK), 75 * EK, 108 * EK


# ---------- Vasos, cogumelos e redomas ----------
def cogumelos(shape, c):
    t = Tela(110, 100, 55, 84)
    T = FLOR[c]
    G = [[(-27, -4, 24, 11), (24, -6, 30, 12), (-5, -2, 48, 17), (13, 5, 16, 8), (-18, 6, 12, 7)], [(-20, -5, 36, 14), (25, -3, 20, 10), (6, -3, 30, 13), (-31, 4, 13, 7), (15, 7, 11, 6), (-4, 7, 17, 8)]][shape]
    for i, (x, y, h, r) in enumerate(G):
        b = x * .12
        t.tube([(x, y), (x + b * .3, y - h * .5), (x + b, y - h)], r * .26 + 1, r * .2 + .8, CREAM)
        cx, cy = x + b, y - h
        t.blob(place(circ(r * .86, r * .3), cx, cy + 1), T[:3], 4)                                  # lamelas
        for a in range(-3, 4):
            t.line([(cx + a * r * .22, cy + 2), (cx + a * r * .1, cy + r * .22)], T[0])
        cap = [(math.cos(e) * r, -math.sin(e) * r * .82) for e in np.linspace(0, math.pi, 16)] + [(-r * .96, r * .16), (0, r * .3), (r * .96, r * .16)]
        t.blob(place(cap, cx, cy, b), T, r * .75, bias=.03)
        for j in range(int(r / 3)):
            a, d = -math.pi * (.2 + .6 * rnd(j, i, c)), r * (.3 + .45 * rnd(i, j, 4))
            t.blob(place(circ(1.7, 1.2, 8), cx + math.cos(a) * d, cy + math.sin(a) * d * .8), [T[5]], 2, ink=None)
    for i, a in enumerate((-160, -20, -130)):
        C.petal(t, (i - 1) * 8, 6, a, 15, 4, LEAF + [LEAF[5]], None, 0, i)
    return kit.menor(t.image(), EK), 55 * EK, 84 * EK


def flor_simples(t, x, y, r, T, n=5, rot=0):
    for i in range(n):
        C.petal(t, x, y, rot + i * 360 / n, r, r * .42, T, None, 0, i)
    t.blob(place(circ(r * .3, r * .28, 12), x, y), FLOR[1][3:], 3, bias=.05)


def vaso(kind, c):
    t = Tela(120, 150, 60, 128)
    T, y0 = FLOR[c], -25
    if kind == 0:                                            # samambaia
        for i, a in enumerate((-172, -8, -152, -28, -128, -52, -104, -76)):
            frond(t, 0, y0, a, 40 + 6 * (i % 3), 7, .9 if a > -90 else -.9, LEAF, .03 * (i > 3))
    elif kind == 1:                                          # três flores de haste
        for i, (x, h) in enumerate(((-17, 40), (17, 36), (0, 62))):
            t.tube([(x * .2, y0), (x * .5, y0 - h * .5), (x, y0 - h)], 2.2, 1.6, LEAF[1:])
            C.petal(t, x * .4, y0 - h * .35, -150 if i % 2 else -30, 17, 5, LEAF + [LEAF[5]], None, 0, i)
            flor_simples(t, x, y0 - h, 13, T, 5, -90 + i * 20)
        for a in (-155, -25):
            C.petal(t, 0, y0, a, 24, 6.5, LEAF + [LEAF[5]], None, 0, a)
    elif kind == 2:                                          # cacto em flor
        for x, y, w, h in ((-17, -16, 7, 13), (17, -20, 7, 15), (0, 0, 14, 44)):
            cap = [(-w, 0), (-w * 1.05, -h * .6), (-w * .6, -h), (w * .6, -h), (w * 1.05, -h * .6), (w, 0)]
            m = t.blob(place(spline(cap, 6), x, y0 + y), LEAF, w * .9, bias=-.02)
            for k in (-.5, 0, .5):
                t.line([(x + k * w * 1.2, y0 + y - 2), (x + k * w * 1.1, y0 + y - h + 4)], LEAF[1], m)
            for i in range(int(h / 5)):
                t.dots([(x + ((i % 3) - 1) * w * .55, y0 + y - 4 - i * 5)], CREAM[4])
        flor_simples(t, 1, y0 - 46, 11, T, 6, -90)
    elif kind == 3:                                          # buquê misturado
        for i in range(9):
            x, h = (i - 4) * 7 + 3 * rnd(i, 2), 20 + 26 * rnd(i, 4)
            t.tube([(x * .25, y0), (x, y0 - h)], 1.8, 1.4, LEAF[1:4])
        for i, a in enumerate((-160, -20, -125, -55)):
            C.petal(t, 0, y0, a, 25, 6, LEAF + [LEAF[5]], None, 0, i)
        for i in range(9):
            x, h = (i - 4) * 7 + 3 * rnd(i, 2), 20 + 26 * rnd(i, 4)
            flor_simples(t, x, y0 - h, 7.5, FLOR[(i + c) % 6], 5, i * 31)
    else:                                                    # arbusto redondo
        for i in range(26):
            a, r = i * 2.4, math.sqrt(i / 26) * 25
            x, y = math.cos(a) * r, y0 - 22 + math.sin(a) * r * .85
            C.petal(t, x, y, -90 + math.cos(a) * 60, 13, 6, LEAF[(0 if y > y0 - 16 else 1):] + [LEAF[5]], None, 0, i)
        for i in range(6):
            a = i * 1.05 + .4
            flor_simples(t, math.cos(a) * 15, y0 - 24 + math.sin(a) * 13, 6.5, T, 5, i * 40)
    # Vaso de barro com friso.
    t.blob(spline([(-17, y0 + 3), (-14, -8), (-9, 0), (0, 3), (9, 0), (14, -8), (17, y0 + 3), (0, y0 + 9)], 6), CLAY, 11, bias=-.02)
    t.line(spline([(-14.5, -12), (0, -7), (14.5, -12)], 8, False), CLAY[1])
    t.line(spline([(-15, -14), (0, -9), (15, -14)], 8, False), CLAY[5])
    t.blob([(math.cos(e) * 20, y0 + math.sin(e) * 7 + (4 if math.sin(e) > 0 else 0)) for e in np.linspace(0, TAU, 30)], CLAY[1:], 5, bias=.04)
    t.blob([(math.cos(e) * 15, y0 - 1 + math.sin(e) * 4.4) for e in np.linspace(0, TAU, 26)], SOIL, 6, ink=CLAY[1])
    if kind != 2:
        for i, a in enumerate((-158, -22, -100)):
            C.petal(t, (i - 1) * 3, y0, a, 15, 4.6, LEAF[1:] + [LEAF[5], LEAF[5]], None, 0, i + 9)
    return kit.menor(t.image(), EK), 60 * EK, 128 * EK


def redoma(c):
    t = Tela(80, 110, 40, 92)
    t.blob(spline([(-24, -4), (0, -14), (24, -4), (24, 3), (0, 12), (-24, 3)], 6), BRONZE, 8, bias=-.04)
    t.blob(spline([(-19, -8), (0, -15), (19, -8), (0, 1)], 6), SOIL, 7, ink=BRONZE[1])
    for i, a in enumerate((-155, -25, -120, -60)):
        C.petal(t, 0, -8, a, 20, 5, LEAF + [LEAF[5]], None, 0, i)
    t.tube([(0, -8), (-2, -26), (1, -42)], 2, 1.6, LEAF[1:])
    flor_simples(t, 1, -44, 13, FLOR[c], 6, -90)
    GL = ramp('2a5a68 5aa0a8 a4dcd8 ecfffa')
    arc = spline([(-20, -8), (-21, -40), (-14, -62), (0, -70), (14, -62), (21, -40), (20, -8)], 10, False)
    for d in ((0, 0), (1, 0), (0, 1)):
        t.line(arc + d, GL[1])
    t.line(arc[4:30], GL[2])
    for f in (.78, .72):
        t.line([(p[0] * f, p[1] * .95 - 3) for p in arc[8:22]], GL[3])
    t.line([(p[0] * .8, p[1] * .95 - 3) for p in arc[44:52]], GL[2])
    t.blob(place(circ(4, 4.6, 14), 0, -75), BRONZE[1:], 4, bias=.05)
    return kit.menor(t.image(), EK), 40 * EK, 92 * EK


def florzinha(big, c):
    t = Tela(40, 40, 20, 20)
    flor_simples(t, 0, 0, 12 if big else 7.5, FLOR[c], 5, -90 + c * 17)
    return kit.menor(t.image(), EK), 20 * EK, 20 * EK


# ---------- Coral ----------
def coral(big, pose):
    t = Tela(150, 130, 75, 112)
    w, s = pose / 6 * TAU, 1. if big else .72
    PK, TL = ramp('260f28 561c46 903260 cc5c84 f094a8 ffd8d0'), ramp('10262e 1a4c50 2e7c78 58b09c 96dcbc e2fce0')

    def ramo(x, y, a, L, r, T, d, i):
        a2 = a + math.sin(w + i * .9 + d) * 4
        ex, ey = x + math.cos(math.radians(a2)) * L, y + math.sin(math.radians(a2)) * L
        m = (x + ex) / 2 + math.sin(i * 2.3) * 3, (y + ey) / 2
        t.tube([(x, y), m, (ex, ey)], r, r * .66, T[:5])
        if d == 0:
            t.blob(place(circ(r * 1.05, r * 1.05, 12), ex, ey), T[3:], 3, bias=.05)
            return
        for j, q in enumerate((-30, 24) if d % 2 else (-20, 34)):
            ramo(ex, ey, a2 + q, L * .72, r * .72, T, d - 1, i * 2 + j + 1)
    for i, (x, a, L, T) in enumerate(((-22, -116, 26, TL), (24, -62, 24, TL), (-12, -100, 34, PK), (14, -76, 32, PK), (0, -90, 26, PK))):
        ramo(x * s, 0, a, L * s, 4.6 * s, T, 2, i + 1)
    for i in range(6):                                       # pedra da base com conchinhas
        x = (i - 2.5) * 11 * s
        t.blob(place(circ(8 * s, 5 * s), x, 2 + (i % 2) * 3), STONE[:5], 5)
    t.blob(place(circ(4, 3, 12), -16 * s, 1), CREAM[1:], 3)
    return kit.menor(t.image(), EK), 75 * EK, 112 * EK


# ---------- Pedra ----------
def obelisco():
    t = Tela(90, 190, 45, 166)
    T = VIOLA
    bloco(t, 15, 15, 0, 7, T, 3, 2, 1)
    bloco(t, 13, 13, 7, 13, T, 4, 3, 2, 2)
    m, n, _ = bloco(t, 10, 10, 13, 112, T, 4, 3, 1, 5)
    for a, b, k in ((-10, 10, 0),):
        t.line([P(-10, 10, 14), P(-10, 10, 111)], T[5])
        t.line([P(10, 10, 14), P(10, 10, 111)], T[4])
    for z in (22, 100):                                      # cintas de latão
        for d in (0, 1, 2):
            t.line([P(-10, 10, z + d), P(10, 10, z + d)], BRONZE[4 - d], m)
            t.line([P(10, 10, z + d), P(10, -10, z + d)], BRONZE[2 - (d > 0)], n)
    q = lambda u, z: P(u, 10, z)                              # nicho do sinal
    t.flat([q(-6, 88), q(0, 94), q(6, 88), q(6, 40), q(-6, 40)], T[0], T[1])
    t.line([q(-6, 40), q(6, 40), q(6, 88)], T[5])
    for a, b in (((0, 84), (0, 46)), ((-4, 70), (4, 70)), ((-3, 58), (0, 52)), ((3, 58), (0, 52)), ((-3, 80), (0, 84)), ((3, 80), (0, 84))):
        t.line([q(*a), q(*b)], (150, 116, 206))
    for i in range(4):                                       # rachaduras
        z, u = 26 + rnd(i, 3) * 70, 4 + rnd(i, 8) * 8
        t.line([P(10, 10 - u, z), P(10, 8 - u, z - 6), P(10, 11 - u, z - 12)], T[0], n)
    top = P(0, 0, 134)
    t.flat([P(-10, 10, 112), P(10, 10, 112), top], T[4], INK)
    t.flat([P(10, 10, 112), P(10, -10, 112), top], T[2], INK)
    t.line([P(10, 10, 112), top], T[5])
    t.blob(place(circ(3, 4, 12), top[0], top[1]), [(150, 116, 206), (206, 176, 246), (244, 232, 255)], 3)
    musgo(t, [P(-14, 15, 2), P(13, 15, 3)], 6, 4, 4)
    hera(t, *P(-8, 10, 12), 4, -34, 7, 2)
    return kit.menor(t.image(), EK), 45 * EK, 166 * EK


def tumulo():
    """Túmulo de um arquivista: arcos cegos na lateral, laje com moldura e o leitor deitado em relevo."""
    t = Tela(150, 130, 75, 88)
    T = MARM
    bloco(t, 31, 16.5, 0, 5, T, 3, 2, 1)
    m, n, _ = bloco(t, 28, 13.5, 5, 33, T, 4, 3, 2, 4)
    for i in range(5):                                       # arcos cegos
        u = -28 + 5.6 + i * 11.2
        arc = [P(u - 3.8, 13.5, 8), P(u - 3.8, 13.5, 23), P(u - 2, 13.5, 27), P(u, 13.5, 28.5), P(u + 2, 13.5, 27), P(u + 3.8, 13.5, 23), P(u + 3.8, 13.5, 8)]
        t.flat(arc, T[1], T[4])
        t.line([P(u + 3.8, 13.5, 8), P(u + 3.8, 13.5, 23)], T[5])
        t.line([P(u, 13.5, 12), P(u, 13.5, 22)], T[2])
    for i in range(2):
        v = -7 + i * 14
        t.flat([P(28, v + 4, 9), P(28, v + 4, 24), P(28, v, 28), P(28, v - 4, 24), P(28, v - 4, 9)], T[0], T[3])
    bloco(t, 32, 17.5, 33, 41, T, 4, 3, 2, 7)
    z = 41
    fr = lambda a, b: [P(-a, -b, z), P(a, -b, z), P(a, b, z), P(-a, b, z), P(-a, -b, z)]
    t.line(fr(28.5, 14), T[2])
    t.line(fr(27.5, 13), T[5])
    c = lambda u, v, h=0: P(u, v, z + h)                      # figura deitada: manto, mãos sobre um livro, capuz
    t.blob(spline([c(-22, 0, 3), c(-14, -6, 5), c(8, -7, 6), c(23, -5, 3), c(24, 5, 1), c(8, 7, 3), c(-14, 6, 3)], 6), T[1:], 8, bias=.04)
    for v in (-3, 1, 4):
        t.line([c(2, v, 5), c(22, v * 1.1, 3)], T[2])
    t.blob(place(circ(7.5, 5.4), *c(-19, 0, 6)), T[1:], 6, bias=.08)
    t.blob(place(circ(4, 3), c(-19, 0, 6)[0] + 1, c(-19, 0, 6)[1] + 1), T[2:], 4, ink=T[1], bias=.08)
    t.flat([c(-9, -4, 8), c(-1, -4, 8), c(-1, 4, 8), c(-9, 4, 8)], BRONZE[3], INK)
    t.line([c(-5, -4, 8), c(-5, 4, 8)], BRONZE[5])
    for i in range(3):
        a = rnd(i, 4) * 40 - 20
        t.line([P(a, 13.5, 32), P(a + 3, 13.5, 26), P(a + 1, 13.5, 21)], T[1], m)
    musgo(t, [P(-30, 16, 2), P(28, 16.5, 3), P(-31, 17, 36)], 9, 4, 4.4)
    hera(t, *P(24, 17, 40), 5, 24, 6, 3)
    return kit.menor(t.image(), EK), 75 * EK, 88 * EK


def braseiro(aceso, frente=False):
    """Braseiro de bronze sobre pé de pedra. A frente da borda é um quadro à parte: a chama nasce por dentro."""
    t = Tela(80, 110, 40, 84)
    e = lambda rx, ry, y, a=0., b=TAU, n=30: [(math.cos(q) * rx, y + math.sin(q) * ry) for q in np.linspace(a, b, n)]
    y1 = -62
    if frente:
        t.blob(e(21, 10, y1, 0, math.pi) + e(16.5, 6.8, y1, math.pi, 0), BRONZE[1:], 4, bias=.05)
        t.line(e(20, 9, y1 - 1, .5, 2.6), BRONZE[5])
        for q in (.45, 1.1, 1.57, 2.04, 2.7):
            t.blob(place(circ(2, 1.8, 10), math.cos(q) * 19, y1 + math.sin(q) * 8.6), BRONZE[3:], 2, bias=.05)
        return kit.menor(t.image(), EK), 40 * EK, 84 * EK
    t.blob(e(21, 10.5, -1), STONE, 9, bias=-.06)
    t.blob(e(20, 10, -6), STONE, 9, bias=.02)
    t.blob(e(13, 6.5, -11), BRONZE, 7)
    t.blob([(-7, -12), (-5, -26), (-5, -40), (-9, -47), (9, -47), (5, -40), (5, -26), (7, -12), (0, -8)], STONE, 6, bias=.02)
    for y in (-26, -38):
        t.blob(e(6.6, 3.2, y), BRONZE[1:], 4)
    t.blob(spline([(-21, y1), (-18, y1 + 8), (-9, y1 + 17), (0, y1 + 20), (9, y1 + 17), (18, y1 + 8), (21, y1), (0, y1 + 3)], 6), BRONZE, 11, bias=-.02)
    for q in range(-2, 3):
        t.line([(q * 7.6, y1 + 9), (q * 4, y1 + 17)], BRONZE[1])
    t.blob(e(21, 10, y1), BRONZE, 4, bias=.02)
    t.blob(e(17, 7, y1), ramp('140e16 2a1820 401f22'), 6, ink=BRONZE[1])
    for i in range(16):
        q, r = i * 2.4, math.sqrt(i / 16)
        x, y = math.cos(q) * r * 14, y1 + 1 + math.sin(q) * r * 5
        T = ramp('5a1c1c b03e22 f08a38 ffd878') if aceso and i % 3 else ramp('1c161c 342a30 4c4046')
        t.blob(place(circ(3, 2.4, 9), x, y), T, 3, ink=None)
    return kit.menor(t.image(), EK), 40 * EK, 84 * EK


# ---------- Fogo ----------
FOGO = ramp('6a1e20 b83a22 ea7430 ffb04a ffe08a fffbe0')


def fogo(w, h, n, k, seed):
    """Quadro k de n de uma chama w por h: ruído que sobe e se repete, recortado em línguas de tons chapados."""
    r = np.random.default_rng(seed)
    N = 64
    base = [nd.gaussian_filter(r.random((N, N)), s, mode='wrap') for s in (3.2, 1.7)]
    base = [(b - b.min()) / (b.max() - b.min()) for b in base]
    out = np.zeros((h, w, 4), np.uint8)
    esc = 30 / h
    for y in range(h):
        v = (h - 1 - y) / (h - 1)                             # 0 na base, 1 na ponta
        for x in range(w):
            sobe = y * esc * 1.2 + k * N / n
            c = math.sin(k / n * TAU + v * 4.2) * .16 * v + math.sin(2 * k / n * TAU + v * 7) * .07 * v
            u = (x + .5) / w * 2 - 1 - c
            m = base[0][int(sobe) % N, int(x * esc * 1.5) % N] * .62 + base[1][int(sobe * 1.0) % N, int(x * esc * 2.3 + 20) % N] * .38
            larg = (.42 + .56 * min(1, v * 5)) * (1 - v) ** .62 if v > .1 else .62 + v * 2
            d = 1 - abs(u) / max(.05, larg)
            q = d * (1.06 - v * .5) + (m - .52) * (.55 + 1.5 * v)
            if q < .1:
                continue
            t = 0 if q < .2 else 1 if q < .36 else 2 if q < .54 else 3 if q < .74 else 4 if q < .95 else 5
            if v < .1:
                t = min(5, t + 1)
            out[y, x] = (*FOGO[t], 255)
    a = out[..., 3] > 0                                        # ponto solto não conta como fagulha
    viz = nd.convolve(a.astype(int), np.ones((3, 3)), mode='constant')
    out[a & (viz < 3)] = 0
    return Image.fromarray(out), w / 2, h - 1


# ---------- Borboletas ----------
ASA = [
    ['.oo.....oo.', 'oabo...obao', 'oacbo.obcao', '.oabcocbao.', '..oabdbao..', '..obbdbbo..', '.obco.ocbo.', '..oo...oo..'],
    ['..oo...oo..', '.oabo.obao.', '.oacbobcao.', '..oabdbao..', '...obdbo...', '..obbdbbo..', '..oco.oco..', '...o...o...'],
    ['....o.o....', '...oao.oa..'.replace('oa..', 'ao..')[:11], '...obobo...', '...obdbo...', '....bdb....', '...obdbo...', '....o.o....', '...........'],
    ['...........', '..oo...oo..', '.oacbobcao.', '.oabbdbbao.', '..oobdboo..', '..obbdbbo..', '..oco.oco..', '...o...o...'],
]


def borboleta(c, k):
    T = FLOR[c]
    cor = {'o': T[0], 'a': T[4], 'b': T[3], 'c': T[5], 'd': (32, 20, 34)}
    im = Image.new('RGBA', (11, 8))
    for y, l in enumerate(ASA[k]):
        for x, q in enumerate(l):
            if q in cor:
                im.putpixel((x, y), (*cor[q], 255))
    return im, 5, 7


def faz(a):
    return globals()[a[0]](*a[1:])


def main():
    J = {}
    for c in COR:
        for b in (0, 1):
            J[f'flor-{c}-{b}'] = [('flor', c, b, p) for p in range(6)]
    J['canteiro'] = [('canteiro', b) for b in (0, 1)]
    J['polen'] = [('polen', s, p) for s in range(6) for p in range(4)]
    J['cogumelo'] = [('cogumelos', s, c) for c in range(6) for s in (0, 1)]
    J['vaso'] = [('vaso', k, c) for k in range(5) for c in range(6)]
    J['redoma'] = [('redoma', c) for c in range(6)]
    J['florzinha'] = [('florzinha', b, c) for b in (0, 1) for c in range(6)]
    for b in (0, 1):
        J[f'coral-{b}'] = [('coral', b, p) for p in range(6)]
    J['obelisco'], J['tumulo'] = [('obelisco',)], [('tumulo',)]
    J['braseiro'] = [('braseiro', False), ('braseiro', True), ('braseiro', True, True)]
    J['fogo'] = [('fogo', 18, 27, 14, k, 5) for k in range(14)]
    J['vela'] = [('fogo', 5, 10, 10, k, 9) for k in range(10)]
    J['borboleta'] = [('borboleta', c, k) for c in range(6) for k in range(4)]
    todos = [a for l in J.values() for a in l]
    with ProcessPoolExecutor(4) as ex:
        res = list(ex.map(faz, todos, chunksize=3))
    itens, pos, i = [], {}, 0
    for k, l in J.items():
        pos[k] = [None] * len(l)
        for n in range(len(l)):
            im, ax, ay = res[i]
            i += 1
            x0, y0, x1, y1 = im.getchannel('A').getbbox()
            itens.append((y1 - y0, im.crop((x0, y0, x1, y1)), k, n, round(x0 - ax), round(y0 - ay)))
    itens.sort(key=lambda t: -t[0])
    W, x, y, alt = 1024, 0, 0, 0
    put = []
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
        f = Image.new('RGBA', s.size, (22, 34, 44, 255))
        f.alpha_composite(s)
        f.resize((s.width * 2, s.height * 2), 0).save(sys.argv[1])
        print(s.size)
        return
    here = os.path.dirname(os.path.abspath(__file__))
    q = s.convert('RGB').quantize(250, dither=0)
    a = np.asarray(s)[..., 3] > 0
    out = Image.fromarray(np.where(a, np.asarray(q) + 1, 0).astype(np.uint8), 'P')
    out.putpalette([0, 0, 0] + q.getpalette()[:750])
    p = os.path.join(here, '../../dist/isometrico/assets/pecas.png')
    out.save(p, transparency=0, optimize=True)
    with open(os.path.join(here, '../../dist/isometrico/pecas-atlas.js'), 'w', encoding='utf8', newline='\n') as o:
        o.write('/* Gerado por tools/battle-frames/pecas.py: peças das salas pequenas em assets/pecas.png.\n * Quadro: [x, y, largura, altura, dx, dy], com dx e dy contados a partir do ponto da peça no chão. */\n(function(root){\n  root.AuroraPecasAtlas=')
        o.write(json.dumps(pos, separators=(',', ':'), default=int))
        o.write(";\n})(typeof window==='undefined'?globalThis:window);\n")
    print(s.size, os.path.getsize(p) // 1024, 'KB')


if __name__ == '__main__':
    main()

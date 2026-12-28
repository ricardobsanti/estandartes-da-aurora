# Peças da Carvoaria Velha (Capítulo III): fornos de barro, pilhas de lenha, a carroça e os sacos que ficaram para trás, e a
# mata queimada em volta. Um tom só, de carvão e cinza; quem tem cor é a brasa que sobrou.
#   python carvoaria.py            → dist/isometrico/assets/carvoaria.png e dist/isometrico/kiln-atlas.js
#   python carvoaria.py prova.png  → folha de prova
import json, math, os, sys
import numpy as np
from PIL import Image
from pintura import *
import ermitao as kit

EK = .56
CARVAO = ramp('100e16 1b1922 2c2830 433c42 60554f 857668 b09e84')
BARRO = ramp('17121a 2a1f24 433030 60463c 80604c a48464 c8ac84')
LENHA = ramp('18141b 2c232a 48383a 66504a 88705c b09674 d2bc94')
CINZA = ramp('201e27 34323b 504e54 72706e 9a9890 c4c0b2')
BRASA = ramp('4a1016 8c2018 d2461c f68a2c ffc858 fff2b4')
PANO = ramp('1f1a20 383033 584b46 7a695a a08c72 c8b492')
FERRO = ramp('151a22 2a323a 48525a 727c80 a8aca4')
BROTO = ramp('1c3024 2f5434 54823f 8cb458 cfe08c')
sin, cos, rad, pi = math.sin, math.cos, math.radians, math.pi
ell = lambda rx, ry, n=30: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
cl = lambda v, a, b: max(a, min(b, v))


def rachas(t, m, seed, q=.5, passo=7):
    """Rachaduras de tronco queimado: vêm de baixo, em placas quadradas, com brasa no fundo de algumas."""
    ys, xs = np.nonzero(m)
    if not len(xs):
        return
    y0, y1 = ys.min(), ys.max()
    for y, x in zip(ys, xs):
        k = x + 2.6 * sin(y * .09 + seed)
        c = int(k // passo)
        f = k - c * passo
        l = int((y + c * 5 + seed * 3) // 11)
        g = (y + c * 5 + seed * 3) % 11
        if f < 1.5 or g < 1.3:
            a = (y - y0) / max(1, y1 - y0)
            quente = rnd(c, l, seed) < q * a ** 1.6
            t.rgb[y, x] = BRASA[1 + int(3 * rnd(c, l, seed + 4)) if f < 1.5 else 1] if quente else CARVAO[0]
        elif f < 2.6 and rnd(c, l, seed + 2) > .4:
            t.rgb[y, x] = np.minimum(255, t.rgb[y, x] * 1.25 + 5)


def brasas(t, x, y, rx, ry, n, seed, quente=1.):
    """Monte de carvões acesos, do escuro da beira ao claro do meio."""
    L = []
    for i in range(n):
        a, d = rnd(i, seed) * 6.283, rnd(i, seed, 2) ** .6
        L.append((x + cos(a) * d * rx, y + sin(a) * d * ry, d, i))
    for u, v, d, i in sorted(L, key=lambda q: q[1]):
        r = 3 + 2.6 * rnd(i, seed, 4)
        k = quente * (1.15 - d) + .3 * rnd(i, seed, 6)
        T = CARVAO[1:6] if k < .42 else [BRASA[0], BRASA[1], BRASA[2]] if k < .7 else BRASA[1:5] if k < 1 else BRASA[2:]
        t.blob(place([(-1, -.5), (-.3, -1), (.8, -.7), (1, .3), (.2, .9), (-.9, .6)], u, v, rnd(i, seed, 7) * 90, r), T, r, ink=BRASA[0] if k >= .42 else CARVAO[0])


# ---------- Forno ----------
def forno(k):
    """Rabo-quente: cúpula de tijolo rebocada de barro, com a boca virada para o corredor. 0 frio, 1 ainda aceso, 2 desabado."""
    t = Tela(290, 260, 145, 190)
    RX, RY, HT = 104, 50, 128
    # Saia de barro e cinza em volta.
    t.blob([(cos(e) * (RX + 9 + 4 * sin(e * 5 + k)), sin(e) * (RY + 7 + 3 * sin(e * 7 + k))) for e in np.linspace(0, 6.283, 60)], CINZA[:4], 8, bias=-.12, ink=CARVAO[0])
    top = lambda x: HT * math.sqrt(max(0, 1 - (x / RX) ** 2)) ** .82
    corte = (lambda x: 74 + 13 * sin(x * .06 + 1) + 12 * rnd(int((x + 200) // 13), 4) - 22 * max(0, 1 - abs(x + 20) / 40)) if k == 2 else (lambda x: 999)
    m = t.mask([(x, -min(top(x), corte(x))) for x in np.arange(-RX, RX + 1, 2)] + [(cos(e) * RX, sin(e) * RY) for e in np.linspace(0, pi, 40)])
    if k == 2:                                                   # por dentro: escuro, com a parede de lá aparecendo
        t.blob([(cos(e) * (RX - 14), sin(e) * 24 - 66) for e in np.linspace(0, 6.283, 40)], BARRO[:3], 20, bias=-.1)
    t.ink(m)
    M = np.array(BARRO)
    for y, x in zip(*np.nonzero(m)):
        X, Y = x - t.ox, y - t.oy
        w = X / RX
        c = math.sqrt(max(0, 1 - w * w))
        h = (c * RY * .86 - Y)                                   # altura na casca, contada pela curva da base
        hh = h / (HT + RY * .8)
        fi = math.asin(cl(w / max(.2, math.sqrt(max(.04, 1 - hh * hh * .9))), -1, 1))
        fila = int(h // 9)
        lon = fi * (62 - 24 * hh) + (fila % 2) * 7
        col = int((lon + 300) // 14)
        a, b = h - fila * 9, (lon + 300) % 14
        lit = .5 - w * .42 + hh * .36
        reboco = rnd(int(X // 19) + 20, int(h // 15), k + 7) + .3 * sin(X * .07 + h * .05 + k)
        q = .5 + lit * 4.6
        if reboco > .5:                                          # barro liso, trincado
            q += .35 + .5 * (rnd(int(X // 3) + 90, int(Y // 3) + 90, 5) - .5)
        else:
            q += (rnd(col, fila, k) - .5) * 1.3
            if a < 1.7 or b < 1.5:
                q = .9 + lit * 1.4
        fuligem = max(0, 1 - math.hypot((X + 40) / 44, (Y + 58) / 46)) * 3 + max(0, hh - .8) * 9
        t.rgb[y, x] = M[int(cl(q - fuligem, 0, 6))]
        t.a[y, x] = True
    # Boca: arco baixo, inclinado com a parede do forno.
    bx, by = -42, 32
    boca = [(-27, 4), (-27, -26), (-20, -43), (-6, -52), (9, -47), (20, -33), (24, -14), (25, 14)]
    fora = [(-35, 2), (-35, -29), (-25, -51), (-6, -62), (14, -56), (28, -37), (33, -14), (34, 19)]
    a = t.blob(place(fora, bx, by), BARRO[1:6], 9, bias=.0)
    for i in range(1, 12):
        e = rad(180 + i * 15)
        t.line([(bx + cos(e) * 22 - 2, by - 22 + sin(e) * 27), (bx + cos(e) * 36 - 2, by - 22 + sin(e) * 42)], BARRO[0], a)
    d = t.flat(place(boca, bx, by), CARVAO[0], BARRO[0])
    if k == 1:
        for r, c in ((1., BRASA[0]), (.78, BRASA[1]), (.52, BRASA[2])):
            t.put(t.mask([(bx + cos(e) * 24 * r, by + 4 + sin(e) * 40 * r) for e in np.linspace(0, 6.283, 30)]) & d, c)
        brasas(t, bx - 2, by + 6, 21, 9, 46, 3, 1.1)
        brasas(t, bx - 12, by + 20, 18, 7, 16, 8, .55)
    else:
        brasas(t, bx - 4, by + 9, 22, 8, 30, 5 + k, .12)
    for x, y in ((38, -14), (66, -8), (12, -62), (52, -52)) if k != 2 else ((38, -14), (66, -8)):    # suspiros
        t.flat(place(ell(5, 4.4, 12), x, y), CARVAO[0], BARRO[1])
        t.line([(x - 4, y + 5), (x + 4, y + 5)], BRASA[1] if k == 1 else BARRO[4])
    if k != 2:
        t.blob(place(ell(15, 7), -2, -HT + 5), BARRO[1:5], 6)
        t.flat(place(ell(9, 3.6), -2, -HT + 4), BRASA[1] if k == 1 else CARVAO[0], INK)
    else:                                                        # tijolos caídos
        for x in np.arange(-RX + 20, RX - 18, 6):
            t.line([(x, -min(top(x), corte(x))), (x + 6, -min(top(x + 6), corte(x + 6)))], BARRO[5])
        for i in range(17):
            x, y = -76 + 150 * rnd(i, 71), 42 + 22 * rnd(i, 72) - 10 * abs(i - 8) / 8
            t.blob(place([(-7, -3), (5, -6), (8, 1), (-4, 5)], x, y, 40 * rnd(i, 73) - 20), BARRO[1:6], 4, bias=.04 * (i % 3))
    return kit.menor(t.image(), EK)


# ---------- Lenha ----------
def tora_disco(t, x, y, r, i, queimada=False):
    T = CARVAO if queimada else LENHA
    m = t.blob(place([(cos(e) * r * (1 + .07 * sin(e * 3 + i)), sin(e) * r) for e in np.linspace(0, 6.283, 18, endpoint=False)], x, y), T[3:6] if not queimada else T[2:5], r, bias=.12)
    t.line(place(ell(r * .62, r * .62, 14), x, y), T[3 if not queimada else 1], m)
    t.line([(x, y), (x + cos(i * 2.4) * r, y + sin(i * 2.4) * r)], T[2 if not queimada else 0], m)
    t.dots([(x, y), (x + 1, y)], T[1])


def pilha(L, filas=3, fundo=26, seed=1, estaca=9):
    """Lenha empilhada, pintada de frente: topos das toras na face e o comprimento delas por cima, subindo a 45 graus."""
    r = 9.4
    w, dep = int(L / EK), fundo * 2 / 3 / EK
    t = Tela(w, 150, 0, 138)
    n = int((w - dep) // (2 * r))
    alto = lambda i: filas - (1 if rnd(i // 3, seed, 9) > .74 else 0) + (1 if rnd(i // 4, seed, 8) > .8 else 0)
    toras = [(r + i * 2 * r + (r if j % 2 else 0) + 1.6 * (rnd(i, j, seed) - .5), -r * .8 - j * r * 1.72, r * (.88 + .2 * rnd(i, j, seed + 3)), i * 7 + j, rnd(i, j, seed + 5) > .8) for j in range(filas + 1) for i in range(n) if j < alto(i)]
    for x, y, q, i, c in toras:
        T = CARVAO if c else LENHA
        a = q * .7
        t.blob([(x - a, y - a), (x - a + dep, y - a - dep), (x + dep + a * .6, y - dep - a * .2), (x + a + dep, y + a - dep), (x + a, y + a)], T[1:5], q, bias=-.02)
        for k in range(3):
            u, b = 4 + dep * .75 * rnd(i, k), (rnd(i, k, 2) - .5) * q
            t.line([(x + u - b, y - u - b), (x + u + 7 - b, y - u - 7 - b)], T[1])
    for x, y, q, i, c in sorted(toras, key=lambda v: -v[1]):
        tora_disco(t, x, y, q, i, c)
    for x in np.arange(5, w - dep, 2 * r * estaca):              # estacas que seguram a pilha
        t.tube([(x, 5), (x + 1, -40), (x - 1, -filas * r * 1.75 - 16)], 3.6, 2.6, CARVAO[1:6])
    for i in range(int(L / 9)):                                  # cascas e cinza no pé
        x = rnd(i, seed, 21) * w
        t.line([(x, 5 + 2 * rnd(i, 3)), (x + 5, 6)], CINZA[1 + i % 3])
    return t.image()


def lenha(k):
    """Pilha solta, ao longo de x (0) ou de y (1)."""
    im = pilha(84, 4, 28, 5 + k, 7)
    a = np.asarray(kit.menor(im, EK))
    s = np.zeros((a.shape[0] + a.shape[1] // 2 + 1, a.shape[1], 4), np.uint8)
    for u in range(a.shape[1]):
        s[u // 2:u // 2 + a.shape[0], u] = a[:, u]
    if k:
        s = s[:, ::-1]
        e = s[..., :3].astype(float) * (.86, .84, .9)
        s = np.dstack([e.astype(np.uint8), s[..., 3]])
    return Image.fromarray(s)


# ---------- Mata queimada ----------
def tronco(k):
    """Árvore que ficou de pé depois do fogo: só o carvão do tronco e uns braços."""
    t = Tela(190, 330, 95, 296)
    r, h = ((21, 226), (26, 168), (17, 252), (24, 96))[k]
    for i, a in enumerate((168, 140, 100, 62, 30, 8)):
        b = rad(a)
        L = r * (1.7 + .7 * rnd(i, k))
        t.tube([(cos(b) * r * .5, -22), (cos(b) * r, sin(b) * 8 - 8), (cos(b) * L, sin(b) * L * .42 + 3)], r * .34, 1.6, CARVAO[1:6])
    lean = (7, -9, -5, 4)[k]
    topo = [(lean - r * .5, -h + 12), (lean - r * .3, -h - 14), (lean - r * .05, -h + 2), (lean + r * .16, -h - 26), (lean + r * .34, -h - 2), (lean + r * .56, -h + 10)]
    m = t.blob([(-r, 4), (-r * .82, -30), (-r * .7 + lean * .5, -h * .5)] + topo + [(r * .72 + lean * .5, -h * .5), (r * .84, -30), (r, 4), (0, 11)], CARVAO[1:6], r * .8, bias=-.05)
    rachas(t, m, k + 2, .62)
    if k < 3:
        for i, (z, d, L) in enumerate(((.62, -1, 44), (.74, 1, 50), (.5, 1, 30), (.86, -1, 34))[:4 - (k == 1)]):
            x, y = lean * z + d * r * .4, -h * z
            t.tube([(x, y), (x + d * L * .5, y - L * .34), (x + d * L * .8, y - L * .95)], 5.4 - i * .5, 1.2, CARVAO[1:5])
            t.tube([(x + d * L * .5, y - L * .34), (x + d * L * .98, y - L * .46)], 2.6, .8, CARVAO[1:5])
    t.line([topo[1], topo[0]], CARVAO[6])
    t.line([topo[3], topo[2]], CARVAO[6])
    return kit.menor(t.image(), EK)


def toco(k):
    t = Tela(150, 120, 75, 82)
    r, h = ((32, 26), (25, 38))[k]
    for i in range(7):
        a = i / 7 * 6.283 + k
        if sin(a) > -.7:
            t.tube([(cos(a) * r * .7, sin(a) * r * .3 - h * .3), (cos(a) * r * 1.2, sin(a) * r * .6 - 3), (cos(a) * r * 1.6, sin(a) * r * .8 + 3)], r * .22, 1.8, CARVAO[1:6])
    topo = [(-r * .92, -h), (-r * .6, -h - 9), (-r * .3, -h - 1), (0, -h - 13), (r * .35, -h - 2), (r * .62, -h - 10), (r * .92, -h)]
    m = t.blob([(-r, 0)] + topo + [(r, 0), (r * .7, r * .4), (0, r * .52), (-r * .7, r * .4)], CARVAO[1:6], r * .6, bias=-.04)
    rachas(t, m, k + 5, .75)
    brasas(t, 0, -h + 1, r * .56, 5, 16, k + 3, .72)
    return kit.menor(t.image(), EK)


def caida(k):
    """Tronco caído, ainda com brasa por baixo."""
    t = Tela(250, 180, 125, 104)
    d = 1 if k == 0 else -1
    a, b, r = (-74, -37 * d), (72, 36 * d), 17
    for i, (u, L) in enumerate(((.3, 34), (.55, 44), (.78, 26))):
        x, y = a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - r * 1.8
        t.tube([(x, y), (x + 9 * (i - 1), y - L * .6), (x + 16 * (i - 1) + 6, y - L)], 4.6, 1.2, CARVAO[1:5])
    m = t.blob([(a[0], a[1] - r * 2), (b[0], b[1] - r * 2), (b[0] + 7, b[1] - r), (b[0], b[1] + 2), (a[0], a[1] + 2), (a[0] - 7, a[1] - r)], CARVAO[1:6], 15, bias=-.02)
    for y, x in zip(*np.nonzero(m)):
        X, Y = x - t.ox, y - t.oy
        v = (Y - X * .5 * d + r * 2) / (2 * r)
        f = (X + 3 * sin(v * 5)) % 13
        g = (v * 34 + 4 * int((X + 200) // 13)) % 9
        if f < 1.5 or g < 1.3:
            q = rnd(int((X + 200) // 13), int(v * 4), k) < .75 * v
            t.rgb[y, x] = BRASA[1 + int(2.6 * rnd(int(X // 4) + 60, int(v * 6)))] if q else CARVAO[0]
    tora_disco(t, b[0] + 2, b[1] - r + 1, r * .86, k, True)
    return kit.menor(t.image(), EK)


# ---------- O que ficou para trás ----------
def carroca():
    """A carroça do carvoeiro, tombada para trás, com a carga pela metade."""
    t = Tela(260, 200, 130, 128)
    def roda(x, y, r=31):
        m = t.blob(place(ell(r * .62, r, 40), x, y), LENHA[1:5], 5)
        d = t.mask(place(ell(r * .62 - 6, r - 8, 40), x, y))
        t.rgb[d] = CARVAO[1]
        t.line(place(ell(r * .62 - 6, r - 8, 40), x, y), INK)
        for i in range(8):
            e = i * pi / 4 + .2
            t.line([(x, y), (x + cos(e) * (r * .62 - 5), y + sin(e) * (r - 7))], LENHA[4])
            t.line([(x + 1, y), (x + 1 + cos(e) * (r * .62 - 5), y + sin(e) * (r - 7))], LENHA[2])
        t.blob(place(ell(5, 6, 14), x, y), FERRO, 5)
        return m
    roda(44, -46)
    t.tube([(-58, -12), (-92, 8), (-118, 24)], 3.4, 2.6, LENHA[1:6], smooth=False)
    t.tube([(-34, -2), (-68, 18), (-94, 34)], 3.4, 2.6, LENHA[1:6], smooth=False)
    # Caixa: fundo, carga de carvão e as tábuas de cá.
    t.blob([(-62, -46), (22, -88), (76, -62), (-8, -18)], LENHA[:3], 20, bias=-.2)
    for i in range(70):
        u, v = rnd(i, 1), rnd(i, 2)
        x, y = -44 + 74 * u + 34 * v, -46 - 36 * u + 20 * v - 13 * sin(u * pi) * sin(v * pi)
        q = 4 + 3 * rnd(i, 3)
        t.blob(place([(-1, -.4), (-.2, -1), (.9, -.6), (.9, .5), (-.4, .9)], x, y, 90 * rnd(i, 4), q), CARVAO[1:6], q, bias=.02 + .1 * (rnd(i, 5) > .7))
    f = t.blob([(-62, -48), (-8, -20), (-8, 8), (-62, -20)], LENHA[1:6], 12, bias=.0)
    g = t.blob([(-8, -20), (76, -64), (76, -36), (-8, 8)], LENHA[1:5], 12, bias=-.05)
    for k in (9, 18):
        t.line([(-62, -48 + k), (-8, -20 + k)], LENHA[0], f)
        t.line([(-8, -20 + k), (76, -64 + k)], LENHA[0], g)
    for x, y in ((-60, -46), (-10, -20), (74, -62)):
        t.blob([(x - 3, y - 7), (x + 3, y - 7), (x + 3, y + 27), (x - 3, y + 27)], LENHA[2:], 4)
    roda(-2, -14, 34)
    return kit.menor(t.image(), EK)


def sacos(k):
    t = Tela(150, 130, 75, 92)
    for i, (x, y, r, a) in enumerate((((-26, -4, 24, -6), (24, 2, 23, 8), (2, 14, 25, 0)), ((-4, 2, 25, 4), (30, 12, 21, 60)))[k]):
        m = t.blob(place(spline([(-r, 0), (-r * .92, -r * .8), (-r * .5, -r * 1.35), (-r * .22, -r * 1.55), (r * .2, -r * 1.55), (r * .5, -r * 1.3), (r * .95, -r * .8), (r, 0), (r * .5, r * .3), (-r * .5, r * .3)], 5), x, y, a), PANO, r * .8, bias=-.06)
        for j in range(4):
            u = (-.6 + .4 * j) * r
            t.line(place([(u * .5, -r * 1.3), (u, -r * .5), (u * 1.1, 0)], x, y, a), PANO[1], m)
        t.blob(place([(-r * .3, -r * 1.5), (-r * .4, -r * 1.86), (0, -r * 1.7), (r * .4, -r * 1.9), (r * .28, -r * 1.5)], x, y, a), PANO[1:5], 4)
        t.line(place([(-r * .32, -r * 1.48), (r * .3, -r * 1.48)], x, y, a), LENHA[5])
        t.line(place([(-r * .5, -r * .1), (r * .6, -r * .16)], x, y, a), CARVAO[1], m)
    if k:
        for i in range(12):
            t.blob(place([(-1, -.4), (0, -1), (1, -.3), (.6, .8), (-.7, .7)], 34 + 26 * rnd(i, 1), 16 + 14 * rnd(i, 2), 90 * rnd(i, 3), 3.4 + 2 * rnd(i, 4)), CARVAO[1:6], 4)
    return kit.menor(t.image(), EK)


def monte(k):
    """Monte de carvão pronto; o segundo pegou fogo de novo por dentro."""
    t = Tela(180, 130, 90, 92)
    L = []
    for i in range(150):
        a, d = rnd(i, k, 1) * 6.283, rnd(i, k, 2) ** .55
        x, y = cos(a) * d * 62, sin(a) * d * 29
        L.append((x, y - 52 * (1 - d) ** .9, d, i, y))
    for x, y, d, i, _ in sorted(L, key=lambda q: q[4]):
        r = 5.4 + 3.4 * rnd(i, 5)
        q = (1 - d) * 1.1 + .5 * rnd(i, 6) - .55
        T = BRASA[1:5] if k and q > .34 else [BRASA[0], BRASA[1], CARVAO[4]] if k and q > .1 else CARVAO[1:7]
        t.blob(place([(-1, -.4), (-.2, -1), (.9, -.6), (1, .4), (-.3, .9)], x, y, 90 * rnd(i, 7), r), T, r, bias=.02 if x < 0 else -.08)
    return kit.menor(t.image(), EK)


def pa():
    """Pá fincada, com o chapéu de quem não voltou."""
    t = Tela(80, 170, 40, 146)
    t.tube([(4, -4), (0, -60), (-5, -112)], 3, 2.6, LENHA[2:], smooth=False)
    t.blob([(-6, 4), (-7, -14), (4, -20), (15, -14), (14, 4), (4, 9)], FERRO, 7)
    t.blob(place(ell(22, 8), -5, -108, -8), PANO[1:5], 6)
    t.blob(place(spline([(-12, 0), (-11, -12), (-3, -17), (8, -15), (12, -4), (11, 1)], 5), -5, -110, -8), PANO[1:6], 9)
    t.line(place([(-12, -2), (11, -2)], -5, -110, -8), BRASA[1])
    return kit.menor(t.image(), EK)


def galhada():
    """Crânio de cervo na cinza."""
    t = Tela(130, 110, 65, 74)
    O = ramp('3c3436 6a5e54 988a74 c8bc9c f0e8cc')
    for d in (-1, 1):
        t.tube([(d * 8, -22), (d * 24, -36), (d * 30, -58)], 3, 1.2, O[:4])
        t.tube([(d * 20, -33), (d * 38, -38), (d * 48, -54)], 2.4, 1, O[:4])
        t.tube([(d * 26, -44), (d * 16, -56)], 1.8, .8, O[:4])
    t.blob(spline([(-13, -26), (0, -30), (13, -26), (12, -12), (6, 8), (0, 13), (-6, 8), (-12, -12)], 5), O, 9, bias=.03)
    for d in (-1, 1):
        t.flat(place(ell(3.6, 4.4, 12), d * 7, -14), CARVAO[0])
    t.dots([(-2, 5), (2, 5), (-2, 6), (2, 6)], CARVAO[0])
    for i in range(12):
        t.line([(-34 + i * 6, 9 + 4 * sin(i)), (-27 + i * 6, 10 + 4 * sin(i))], CINZA[2 + i % 3])
    return kit.menor(t.image(), EK)


def broto():
    """O primeiro verde depois do fogo."""
    t = Tela(60, 60, 30, 44)
    t.blob(place(ell(17, 7), 0, 3), CARVAO[1:5], 6)
    t.tube([(0, 2), (2, -12), (-1, -24)], 1.8, 1.2, BROTO[1:])
    for x, y, a in ((-1, -23, -120), (0, -22, -40), (2, -13, -15), (1, -11, -165)):
        t.blob(place(spline([(0, -1), (6, -5), (13, 0), (6, 4), (0, 1)], 4), x, y, a), BROTO, 4, bias=.1)
    return kit.menor(t.image(), EK)


# ---------- Folha ----------
FATIA = 12
PILHA = 274                                                      # comprimento da pilha grande, em pontos do jogo


def assenta(im, zero):
    a, out = np.asarray(im), []
    for c in range(0, a.shape[1], FATIA):
        p = a[:, c:c + FATIA]
        s = np.zeros((a.shape[0] + FATIA // 2 + 1, p.shape[1], 4), np.uint8)
        for u in range(p.shape[1]):
            s[u // 2:u // 2 + a.shape[0], u] = p[:, u]
        out.append((Image.fromarray(s), 0, zero))
    return out


def trabalho(j):
    f, a, ax, ay = j
    if f == 'pilha':
        return assenta(kit.menor(pilha(PILHA), EK), round(138 * EK))
    return [(globals()[f](*a), round(ax * EK), round(ay * EK))]


def lista():
    n = lambda f, k, ax, ay: [(f, (i,), ax, ay) for i in range(k)]
    return dict(forno=n('forno', 3, 145, 190), pilha=[('pilha', (), 0, 0)], lenha=[('lenha', (0,), 0, 138), ('lenha', (1,), 84 / EK, 138)], tronco=n('tronco', 4, 95, 296), toco=n('toco', 2, 75, 82), caida=n('caida', 2, 125, 104),
                carroca=[('carroca', (), 130, 128)], sacos=n('sacos', 2, 75, 92), monte=n('monte', 2, 90, 92), pa=[('pa', (), 40, 146)], galhada=[('galhada', (), 65, 74)], broto=[('broto', (), 30, 44)])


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
            if not im.getchannel('A').getbbox():
                continue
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
        f = Image.new('RGBA', s.size, (52, 46, 50, 255))
        f.alpha_composite(s)
        f.resize((f.width * 2, f.height * 2), 0).save(sys.argv[1])
        return
    here = os.path.dirname(os.path.abspath(__file__))
    q = s.convert('RGB').quantize(250, dither=0)
    out = Image.fromarray(np.where(np.asarray(s)[..., 3] > 0, np.asarray(q) + 1, 0).astype(np.uint8), 'P')
    out.putpalette([0, 0, 0] + q.getpalette()[:750])
    p = os.path.join(here, '../../dist/isometrico/assets/carvoaria.png')
    out.save(p, transparency=0, optimize=True)
    with open(os.path.join(here, '../../dist/isometrico/kiln-atlas.js'), 'w', encoding='utf8', newline='\n') as o:
        o.write('/* Gerado por tools/battle-frames/carvoaria.py: peças da Carvoaria Velha em assets/carvoaria.png.\n * Quadro: [x, y, largura, altura, dx, dy], com dx e dy contados a partir do ponto da peça no chão. */\n(function(root){\n  root.AuroraKilnAtlas=')
        o.write(json.dumps(pos, separators=(',', ':'), default=int))
        o.write(";\n})(typeof window==='undefined'?globalThis:window);\n")
    print(s.size, os.path.getsize(p) // 1024, 'KB', {k: len(v) for k, v in pos.items()})


if __name__ == '__main__':
    main()

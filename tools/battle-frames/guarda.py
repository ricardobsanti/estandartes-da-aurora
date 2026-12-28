# Peças da Antessala do Regente (Capítulo II): a guarda dos jardineiros em pedestais, estandartes, roseirais, mesa de
# guerra, cavalete de lanças, bonecos de treino e o túmulo do comandante. Aço escuro; só a rosa tem cor.
#   python guarda.py            → dist/isometrico/assets/guarda.png e dist/isometrico/guard-atlas.js
#   python guarda.py prova.png  → folha de prova
import json, math, os, sys
import numpy as np
from PIL import Image
from pintura import *
import ermitao as kit
import cavaleiro as K
from cavaleiro import STEEL, FAR, GOLD, ROOT, LEAF, leaf, raiz

EK = .56
OAK = ramp('16121e 2a2130 45333e 634a4e 866660 ac8a76')
STONE = ramp('141a28 263044 3c485e 57657a 7a8896 a6b2b6')
CLOTH = ramp('220a1a 45122a 701f36 98343e bc5a50')
LINEN = ramp('38303c 645664 948692 c2b4b0 e6dace')
WAX = ramp('6a5648 a89078 dcc8a4 fff0cc')
FIRE = ramp('b0401c f08a34 ffd070 fff6d0')
STRAW = ramp('2c2028 54402e 846640 b0905a d8bc80')
ROSE = ramp('300a1c 5c152a 902838 b84a4a d08470 e8c0a8')      # rosas do cenário: um tom abaixo das do cavaleiro
rose = lambda t, x, y, r, k=1., T=ROSE: K.rose(t, x, y, r, k, T)
circ = lambda r, n=40, k=1.: [(math.cos(e) * r, math.sin(e) * r * k) for e in np.linspace(0, 2 * math.pi, n, endpoint=False)]


def P(u, v, z=0.):
    return u - v, (u + v) / 2 - z


def bloco(t, u0, v0, u1, v1, z0, z1, T, topo=4, frente=3, lado=1, risca=None):
    """Caixa isométrica com quina clara; risca(face, k) decide a cor de cada faixa."""
    m = t.flat([P(u0, v1, z1), P(u1, v1, z1), P(u1, v1, z0), P(u0, v1, z0)], T[frente], INK)
    n = t.flat([P(u1, v1, z1), P(u1, v0, z1), P(u1, v0, z0), P(u1, v1, z0)], T[lado], INK)
    c = t.flat([P(u0, v0, z1), P(u1, v0, z1), P(u1, v1, z1), P(u0, v1, z1)], T[topo], INK)
    if T is STONE:                                           # manchas de idade em cada face
        for f, i in ((m, frente), (n, lado), (c, topo)):
            for y, x in zip(*np.nonzero(f)):
                q = rnd((x + 2 * y) // 9, (y - x // 3) // 5, i)
                if q > .8:
                    t.rgb[y, x] = T[i - 1]
                elif q < .07:
                    t.rgb[y, x] = T[min(len(T) - 1, i + 1)]
    t.line([P(u0, v1, z1), P(u1, v1, z1)], T[min(len(T) - 1, topo + 1)])
    t.line([P(u1, v1, z1), P(u1, v0, z1)], T[topo])
    return m, n, c


def cola(base, im, x, y, ax, ay):
    base.alpha_composite(im, (round(x - ax * EK), round(y - ay * EK)))


def vela(t, x, y, h, seed=0):
    t.blob([(x - 3, y - h), (x + 3, y - h), (x + 3.4, y), (x - 3.4, y)], WAX, 3, bias=.04)
    t.line([(x + 2, y - h), (x + 2, y - h * .4)], WAX[1])


# ---------- Armaduras ----------
POSE = [
    dict(K.STATUE, dust=.8),
    dict(K.STATUE, dust=.6, head=(-1, -134), tilt=24., hand=(-31, -74), rose=.0),
    dict(K.STATUE, dust=.7, head=(-8, -131), tilt=2., chest=(0, -101), rose=.7),
    dict(K.STATUE, dust=.7, mini=1, rose=0., hand=(-33, -74), head=(-3, -128), chest=(2, -96), hip=(3, -65), lance=-91.),
]


def armadura(k):
    """Armadura vazia no pedestal. A roseira entrou por baixo; em algumas já abriu flor."""
    t = Tela(240, 330, 120, 280)
    bloco(t, -42, -42, 42, 42, 0, 9, STONE, 3, 2, 1)
    m, n, c = bloco(t, -35, -35, 35, 35, 9, 30, STONE, 4, 3, 2)
    for z in (13, 25):
        t.line([P(-35, 35, z), P(35, 35, z)], STONE[1], m)
        t.line([P(35, 35, z), P(35, -35, z)], STONE[0], n)
    q = t.flat([P(-20, 35, 23), P(20, 35, 23), P(20, 35, 15), P(-20, 35, 15)], GOLD[1], INK)   # placa com o nome gasto
    for i in range(4):
        t.line([P(-15 + i * 8, 35, 19), P(-11 + i * 8, 35, 19)], GOLD[3 if i != k else 0], q)
    for i in range(3):                                       # pedra lascada
        a = rnd(k, i) * 60 - 30
        t.line([P(a, 35, 30), P(a + 4, 35, 24), P(a - 1, 35, 18)], STONE[1], m)
    base = kit.menor(t.image(), EK)
    if k == 4:                                               # pedestal sem dono: só a roseira pisada
        f = Tela(240, 330, 120, 280)
        p = raiz(f, [(-26, 12), (-14, -26), (8, -30), (26, -22), (40, 2)], 3.4, 1.3, 9, ROOT, 7)
        for j in range(3, len(p) - 1, 4):
            leaf(f, *p[j], -90 + (70 if j % 2 else -80), 11)
        for x, y in ((-10, -36), (6, -24), (16, -38), (-2, -16)):
            f.flat([(x - 4, y), (x, y - 3), (x + 4, y), (x, y + 3)], ROSE[3])
        base.alpha_composite(kit.menor(f.image(), EK))
        return base
    a = np.asarray(K.quadro(POSE[k])).copy()                 # um tom abaixo do cavaleiro de verdade
    a[..., :3] = (a[..., :3] * np.array([.74, .78, .84])).astype(np.uint8)
    fig = Image.fromarray(a)
    base.alpha_composite(fig, (round((120 - K.AX) * EK), round((280 - 32 - K.AY) * EK)))
    # Roseira que sobe pelo pedestal, por cima do conjunto.
    f = Tela(240, 330, 120, 280)
    for i in range(3 + k % 2):
        s = -1 if i % 2 else 1
        x, y = s * (30 + 12 * rnd(i, k)), 10 + 6 * rnd(i, k, 1)
        alto = (60 + 60 * rnd(i, k, 3)) * (1 if k else .7)
        pts = [(x, y), (x - s * 8, y - alto * .3), (x + s * 5, y - alto * .62), (x - s * 14, y - alto)]
        p = raiz(f, pts, 3.4, 1.3, i + k, ROOT, 7)
        for j in range(4, len(p) - 1, 5):
            leaf(f, *p[j], -90 + (70 if j % 2 else -80) + 20 * rnd(j, i), 11)
        if (i + k) % 2 or k == 2:
            rose(f, *p[-1], 7.5)
    base.alpha_composite(kit.menor(f.image(), EK))
    return base


# ---------- Estandartes ----------
def pendao(sw, k):
    """Estandarte da guarda no mastro: pano comprido e rasgado, com a rosa bordada em ouro."""
    t = Tela(150, 330, 75, 300)
    for r, y in ((24, 6), (18, 0)):
        t.blob([(-r, y - 6)] + [(math.cos(a) * r, y + math.sin(a) * r * .5) for a in np.linspace(math.pi, 0, 14)] + [(r, y - 6)] + [(math.cos(a) * r, y - 6 - math.sin(a) * r * .5) for a in np.linspace(0, math.pi, 14)], STEEL[:5], 7)
    t.tube([(0, 0), (0, -262)], 3.6, 3, OAK[1:], smooth=False)
    t.tube([(-40, -246), (40, -246)], 3, 3, GOLD, smooth=False)
    for x in (-40, 40):
        t.blob(place(circ(4.6, 12), x, -246), GOLD, 4, bias=.06)
    t.blob([(-7, -258), (0, -288), (7, -258), (0, -252)], STEEL[1:], 6, bias=.05)
    t.blob(place(circ(5, 12), 0, -256), GOLD, 4, bias=.06)
    L, half = 158 - 18 * k, 33
    T = CLOTH if k == 0 else ramp('10182c 1c2a48 304468 4c668a 7c96ac')
    onda = lambda u, v: math.sin(v * 3.1 + sw + u * 1.4) * 9 * v
    borda = lambda u: L * (.86 + .14 * abs(math.sin(u * 2.2 + k)) - .16 * (rnd(int((u + 1) * 5), k) > .62))
    for x in range(-half, half + 1):
        u = x / half
        for y in range(int(borda(u))):
            v = y / L
            if rnd(int((x + 40) / 5), int(y / 7), k + 3) > .965 and v > .35:                  # furos de traça
                continue
            f = math.sin(v * 3.1 + sw + u * 4.2 + .6) + .45 * math.sin(u * 7 + v * 2 + sw * .5)
            c = 2 + (1 if f > .75 else -1 if f < -.55 else 0)
            e = min(half - abs(x), borda(u) - y)
            rr, aa = math.hypot(x, (y - 62) * .96), math.atan2(y - 62, x)
            col = T[c]
            if e < 5 and e > 2:
                col = GOLD[2 if c > 1 else 1]
            elif rr < 21:
                p = 12 + 8 * abs(math.cos(aa * 2.5 + .4))
                if rr < 5:
                    col = GOLD[3]
                elif rr < p:
                    col = GOLD[2 if (rr % 7) > 1.6 else 0]
                    if c == 1:
                        col = GOLD[1]
            elif abs(x) < 2 and 84 < y < 122 or (abs(abs(x) - (y - 92) * .55) < 1.6 and 92 < y < 112):
                col = GOLD[1 if c < 2 else 2]
            if e < 1.5:
                col = T[0]
            t.set(x + onda(u, v), -243 + y + 2.5 * math.sin(u * 2 + sw) * v, col)
    t.ink(t.a & (np.arange(t.h)[:, None] > 60) & (np.arange(t.h)[:, None] < 225))
    p = raiz(t, [(12, 8), (-9, -30), (9, -70), (-6, -112 - 30 * k)], 3.2, 1.2, 4 + k, ROOT, 7)
    for j in range(3, len(p) - 1, 5):
        leaf(t, *p[j], -90 + (75 if j % 2 else -80), 11)
    rose(t, *p[-1], 7)
    rose(t, *p[9], 6)
    return kit.menor(t.image(), EK)


# ---------- Roseiras ----------
def roseiral(sw, k):
    """Moita de roseira: hastes grossas com espinhos, folhagem escura e poucas rosas abertas."""
    t = Tela(210, 190, 105, 150)
    t.flat(place(circ(66, 40, .36), 0, 4), (10, 13, 24))
    H = []
    for i in range(9):
        a = (i - 4) / 4
        L = 82 + 28 * rnd(i, k) - 24 * abs(a)
        x, y = a * 38, -4 + 6 * (i % 2)
        s = sw * (1 + rnd(i, 3))
        H.append((i, [(x, y), (x + a * 14 + s, y - L * .36), (x + a * 26 - 6 * math.sin(i) + s * 2.4, y - L * .7), (x + a * 40 + s * 4, y - L * .92 + 12 * abs(a))]))
    massa = [(-56, 0), (-60, -34), (-40, -66), (-8, -84), (26, -78), (52, -46), (58, -8), (30, 8), (-28, 8)]
    m = t.blob(spline([(x + sw * .02 * -y, y) for x, y in massa], 5), LEAF[:3], 26, bias=-.05)
    ys, xs = np.nonzero(m)
    for y, x in zip(ys, xs):
        n = rnd((x + y // 3) // 6, (y - x // 4) // 5, k)
        if n > .7:
            t.rgb[y, x] = LEAF[2]
        elif n < .24:
            t.rgb[y, x] = LEAF[0]
    for i, pts in H:
        p = raiz(t, pts, 3.6, 1.3, i, ROOT if i % 2 else ROOT[:4], 7)
        for j in range(4, len(p) - 1, 3):
            leaf(t, *p[j], -90 + (62 if j % 2 else -70) + 40 * rnd(i, j, k), 11 + 5 * rnd(i, j))
    for n, (i, j) in enumerate(((1, -1), (4, -1), (6, -5), (3, 11), (7, -1), (5, 8))[k:5 + k]):
        p = spline(H[i][1], 8, False)[j]
        for a in (-150, -30, 80):
            leaf(t, *p, a + i * 9, 11)
        rose(t, *p, (9, 10.5, 7.5, 8, 7, 7)[n])
    return kit.menor(t.image(), EK)


def rasteira(k):
    """Ramo baixo caído no chão, com uma ou duas rosas."""
    t = Tela(130, 80, 65, 50)
    pts = [[(-44, 8), (-16, -6), (12, 6), (44, -6)], [(-40, -8), (-12, 6), (14, -8), (38, 8)], [(-30, 4), (-6, -10), (16, -2), (34, 10)]][k]
    p = raiz(t, pts, 3.2, 1.2, k, ROOT, 6)
    for j in range(2, len(p) - 1, 3):
        leaf(t, *p[j], (-60 if j % 2 else 70) + 50 * rnd(j, k), 11)
    rose(t, *p[len(p) // 2 + 2], 7)
    if k != 1:
        rose(t, *p[-1], 5.4)
    return kit.menor(t.image(), EK)


def no(f):
    """Nó de raízes que furou o piso: o botão do meio respira luz (f de 0 a 7)."""
    t = Tela(240, 210, 120, 150)
    g = .5 - .5 * math.cos(f / 8 * 2 * math.pi)
    for i in range(16):                                      # lajes erguidas em volta
        a = i / 16 * 2 * math.pi + .2
        r = 74 + 14 * rnd(i, 2)
        x, y = math.cos(a) * r, math.sin(a) * r * .5
        t.blob(place([(-11, -5), (4, -9), (12, -2), (8, 6), (-8, 6)], x, y, 30 * rnd(i, 5) - 15, .8 + .5 * rnd(i, 7)), STONE[:5], 5)
    t.flat(place(circ(66, 40, .48), 0, 0), (9, 10, 20), INK)
    for i, (x0, y0, x1, y1, z) in enumerate(((-58, -10, 40, -22, 78), (56, -8, -30, 4, 92), (-40, 18, 52, 12, 58), (20, 26, -54, 8, 44), (-10, -26, 16, 24, 66))):
        raiz(t, [(x0, y0), (x0 * .7, y0 - z * .7), ((x0 + x1) / 2, min(y0, y1) - z), (x1 * .7, y1 - z * .55), (x1, y1)], 9 - i * .7, 5, i, ROOT[:4] if i % 2 else ROOT, 6)
    B = [ROSE[1], ROSE[2], ROSE[3], ROSE[4], ROSE[5]]
    r = 17 + 2.5 * g
    t.blob(spline([(0, -58 - r * 1.3), (r * .8, -54 - r * .2), (r * .6, -44 + r * .4), (0, -40 + r * .5), (-r * .6, -44 + r * .4), (-r * .8, -54 - r * .2)], 6), B, 13, bias=-.1 + .3 * g)
    for s in (-1, 1):
        t.line(spline([(s * 2, -60 - r), (s * r * .5, -54), (s * 3, -40)], 7, False), ROSE[1])
        leaf(t, s * 6, -36, -90 + s * 62, 20)
        leaf(t, s * 3, -34, -90 + s * 105, 17)
    for i, (x, y, q) in enumerate(((-44, -48, 6), (38, -62, 7), (50, -26, 5.4), (-26, 4, 6.4))):
        rose(t, x, y, q)
    for i in range(9):
        leaf(t, -60 + 120 * rnd(i, 4), -44 * rnd(i, 6) + 14, 360 * rnd(i, 8), 12)
    return kit.menor(t.image(), EK)


# ---------- Móveis ----------
def mesa():
    """Mesa de guerra: o mapa dos jardins com peões de ferro, um elmo servindo de peso e duas velas."""
    t = Tela(280, 230, 140, 170)
    A, B = 80, 40
    for u, v in ((-A + 8, B - 6), (A - 8, B - 6), (A - 8, -B + 8)):
        x, y = P(u, v)
        t.blob([(x - 7, y - 46), (x + 7, y - 46), (x + 5, y - 30), (x + 7, y - 4), (x - 7, y - 4), (x - 5, y - 30)], OAK[:5], 6)
    bloco(t, -A, -B, A, B, 44, 54, OAK, 3, 2, 1)
    m = t.flat([P(-A + 4, -B + 4, 54), P(A - 4, -B + 4, 54), P(A - 4, B - 4, 54), P(-A + 4, B - 4, 54)], OAK[3])
    for v in (-20, 0, 20):
        t.line([P(-A, v, 54), P(A, v, 54)], OAK[2], m)
    c = t.flat([P(-62, -28, 55), P(48, -32, 55), P(52, 26, 55), P(20, 31, 55), P(-58, 27, 55)], LINEN[3], INK)
    t.line([P(-62, -28, 55), P(48, -32, 55)], LINEN[4], c)
    ink = LINEN[1]
    for q in ([(-50, -18), (-20, -18), (-20, 4), (-50, 4)], [(-20, -8), (8, -8)], [(8, -22), (36, -22), (36, 2), (8, 2), (8, -22)], [(-36, 4), (-36, 18), (0, 18), (0, 2)], [(20, 2), (20, 18), (42, 18)]):
        t.line([P(u, v, 55) for u, v in q], ink, c)
    t.line([P(u, v, 55) for u, v in ((-44, -8), (-26, 0), (-6, -8), (12, 4), (26, -8))], ROSE[2], c)
    for u, v, T in ((-44, -10, STEEL), (-28, 10, STEEL), (-8, -4, STEEL), (14, 10, STEEL), (28, -12, ROSE[1:]), (36, -2, ROSE[1:])):   # peões
        x, y = P(u, v, 55)
        t.flat(place(circ(5.4, 14, .5), x, y), T[1], INK)
        t.blob([(x - 4, y - 1), (x - 1.6, y - 9), (x - 3, y - 13), (x, y - 18), (x + 3, y - 13), (x + 1.6, y - 9), (x + 4, y - 1)], T, 4, bias=.08)
    x, y = P(-66, 12, 56)                                    # elmo de peso
    t.blob(spline([(x - 13, y), (x - 13, y - 14), (x, y - 24), (x + 12, y - 15), (x + 13, y), (x, y + 5)], 5), STEEL, 9, bias=.03)
    t.flat([(x - 14, y - 9), (x + 2, y - 10), (x + 2, y - 7), (x - 14, y - 6)], INK)
    t.line([(x + 2, y - 23), (x + 5, y - 10), (x + 3, y + 3)], GOLD[2])
    for u, v, h in ((62, -20, 20), (66, -6, 13)):
        x, y = P(u, v, 55)
        t.flat(place(circ(7, 14, .5), x, y + 1), GOLD[1], INK)
        vela(t, x, y, h)
        t.blob(spline([(x - 3, y - h - 3), (x, y - h - 14), (x + 3, y - h - 3), (x, y - h)], 4), FIRE, 3, ink=None, bias=.2)
    return kit.menor(t.image(), EK)


def cavalete():
    """Cavalete de lanças: seis hastes em pé, um escudo encostado e uma roseira que sobe pela ponta."""
    t = Tela(250, 300, 125, 250)
    U = 66
    for u in (-U, U):
        x, y = P(u, 0)
        t.blob([(x - 6, y + 8), (x + 6, y + 8), (x + 5, y - 104), (x - 5, y - 104)], OAK[:5], 6)
        a, b = P(u, -26), P(u, 26)
        t.tube([a, b], 5, 5, OAK[1:], smooth=False)
    for z in (30, 92):
        a, b = P(-U, 0, z), P(U, 0, z)
        t.flat([(a[0], a[1] - 6), (b[0], b[1] - 6), (b[0], b[1] + 5), (a[0], a[1] + 5)], OAK[2], INK)
        t.line([(a[0], a[1] - 6), (b[0], b[1] - 6)], OAK[4])
    for i in range(6):
        if i == 3:                                           # falta uma: é a que ele leva
            continue
        u = -50 + i * 20
        x, y = P(u, 8, 8)
        lean = (i % 2 - .5) * 3
        alto = 172 - 10 * (i % 3)
        t.tube([(x, y), (x + lean, y - alto)], 2.6, 2.4, ROOT[1:], smooth=False)
        q = (x + lean, y - alto)
        t.blob([(q[0] - 6, q[1] + 4), (q[0], q[1] - 3), (q[0] + 6, q[1] + 4), (q[0], q[1] + 9)], GOLD, 4, bias=.05)
        t.blob([(q[0] - 5, q[1]), (q[0] - 3, q[1] - 20), (q[0], q[1] - 40), (q[0] + 3, q[1] - 20), (q[0] + 5, q[1])], STEEL[1:], 5, bias=.04)
        t.line([(q[0], q[1] - 1), (q[0], q[1] - 34)], STEEL[1])
    x, y = P(34, 26, 2)                                      # escudo encostado
    e = t.blob(spline([(x - 24, y - 62), (x, y - 70), (x + 24, y - 58), (x + 22, y - 24), (x + 2, y), (x - 20, y - 28)], 6), STEEL, 13, bias=-.02)
    i_ = t.blob(spline([(x - 17, y - 55), (x, y - 61), (x + 17, y - 52), (x + 15, y - 26), (x + 1, y - 9), (x - 14, y - 30)], 6), CLOTH, 13, ink=GOLD[2], bias=.02)
    for a in range(5):
        t.blob(place(circ(5, 12), x + math.cos(a * 1.257) * 6, y - 37 + math.sin(a * 1.257) * 6), GOLD, 4, ink=GOLD[0])
    t.dots([(x, y - 37), (x + 1, y - 37), (x, y - 36)], GOLD[3])
    p = raiz(t, [(-60, 2), (-74, -34), (-56, -72), (-64, -112), (-44, -140)], 4, 1.4, 6, ROOT, 7)
    for j in range(3, len(p) - 1, 4):
        leaf(t, *p[j], -90 + (72 if j % 2 else -76), 12)
    rose(t, *p[-1], 9)
    rose(t, *p[15], 7)
    return kit.menor(t.image(), EK)


def boneco():
    """Boneco de treino: palha amarrada num esteio, com um escudo gasto e uma lança atravessada."""
    t = Tela(150, 210, 75, 180)
    t.tube([P(-26, 0), P(26, 0)], 5, 5, OAK[1:], smooth=False)
    t.tube([P(0, -26), P(0, 26)], 5, 5, OAK[1:], smooth=False)
    t.tube([(0, 0), (0, -60)], 5, 5, OAK[1:], smooth=False)
    t.tube([(-44, -104), (44, -96)], 5, 5, OAK[1:], smooth=False)
    m = t.blob(spline([(-20, -118), (0, -124), (20, -116), (22, -80), (14, -50), (-12, -50), (-22, -82)], 6), STRAW, 16, bias=-.02)
    for i in range(60):
        x, y = -20 + 40 * rnd(i, 1), -118 + 66 * rnd(i, 2)
        t.line([(x, y), (x + 3 * (rnd(i, 3) - .5), y + 8)], STRAW[1 if i % 3 else 4], m)
    for y in (-100, -66):
        t.line([(-24, y), (0, y + 5), (24, y)], ROOT[1], m)
        t.line([(-24, y + 1), (0, y + 6), (24, y + 1)], ROOT[3], m)
    h = t.blob(spline([(-13, -134), (0, -148), (13, -134), (10, -122), (-10, -122)], 6), STRAW, 10)
    t.line([(-6, -136), (-2, -132)], STRAW[0]); t.line([(-2, -136), (-6, -132)], STRAW[0])
    t.line([(3, -136), (7, -132)], STRAW[0]); t.line([(7, -136), (3, -132)], STRAW[0])
    t.blob(spline([(-16, -138), (-10, -150), (0, -155), (11, -150), (16, -138), (0, -134)], 5), STEEL, 7, bias=.02)
    for s in (-1, 1):
        for i in range(5):
            t.line([(s * 42, -100), (s * (48 + i), -106 + i * 4)], STRAW[3 if i % 2 else 2])
    e = t.blob(place(circ(19, 26), 14, -76), OAK[1:], 12, bias=.02)
    t.line(place(circ(17, 26), 14, -76), STEEL[3])
    t.blob(place(circ(6, 14), 14, -76), STEEL[1:], 5, bias=.05)
    for a, b in ((2, -86), (24, -68), (18, -90)):
        t.line([(a, b), (a + 6, b + 7)], OAK[0], e)
    K.lanca(t, -8, -92, -38, dict(K.REST, mini=1, lit=0.))
    return kit.menor(t.image(), EK)


def tumulo():
    """Túmulo do comandante: figura de pedra deitada com a lança no peito, sob uma roseira que nunca seca."""
    t = Tela(330, 260, 165, 185)
    A, B = 96, 44
    bloco(t, -A - 8, -B - 8, A + 8, B + 8, 0, 9, STONE, 3, 2, 1)
    m, n, c = bloco(t, -A, -B, A, B, 9, 46, STONE, 3, 2, 1)
    for i in range(5):                                       # arcos cegos na frente
        u = -A + 12 + i * 36
        q = t.flat([P(u, B, 14), P(u, B, 32), P(u + 6, B, 39), P(u + 16, B, 41), P(u + 26, B, 39), P(u + 31, B, 32), P(u + 31, B, 14)], STONE[1], STONE[0])
        x, y = P(u + 16, B, 26)
        if i == 2:
            rose(t, x, y, 7, T=GOLD[:1] + GOLD[:2] + GOLD[2:] + GOLD[3:] + GOLD[3:])
        else:
            t.blob([(x - 4, y + 7), (x - 3, y - 6), (x, y - 11), (x + 3, y - 6), (x + 4, y + 7)], STONE[1:], 4, bias=-.02)
    for v in (-22, 22):
        q = t.flat([P(A, v + 16, 14), P(A, v + 16, 32), P(A, v, 39), P(A, v - 16, 32), P(A, v - 16, 14)], STONE[0], None)
    bloco(t, -A - 5, -B - 5, A + 5, B + 5, 46, 53, STONE, 4, 3, 2)
    z = 54
    # Figura deitada, cabeça ao fundo e pés para a frente: eixo x ao longo do corpo, y para baixo na tela.
    E = lambda pts, dx=0, dy=0: place([(x + dx, y + dy) for x, y in pts], *P(0, 0, z + 8), 26.6)
    t.blob(E([(-100, -10), (-72, -18), (-66, 12), (-92, 18)]), LINEN[:4], 8)                  # almofada
    for dy, T in ((-7, STONE[1:5]), (5, STONE[1:])):         # pernas
        t.blob(E(spline([(14, dy - 7), (48, dy - 6), (78, dy - 5), (80, dy + 5), (46, dy + 7), (14, dy + 8)], 5)), T, 8)
        t.blob(E(spline([(42, dy - 6), (52, dy - 7), (55, dy + 4), (44, dy + 6)], 5)), T, 5, bias=.06)
        t.blob(E(spline([(76, dy - 9), (86, dy - 13), (91, dy - 2), (84, dy + 7), (75, dy + 6)], 5)), T, 5, bias=.04)
    b = t.blob(E(spline([(-52, -17), (-22, -20), (4, -13), (24, -15), (26, 14), (4, 13), (-22, 20), (-52, 16)], 6)), STONE[1:], 14)
    t.line(E(spline([(4, -13), (1, 0), (4, 13)], 7, False)), STONE[0], b)
    t.line(E([(7, 0), (25, 0)]), STONE[2], b)
    for s_ in (-1, 1):                                       # ombros
        t.blob(E(spline([(-60, s_ * 15 - 7), (-44, s_ * 15 - 9), (-38, s_ * 15 + 4), (-52, s_ * 15 + 8)], 5)), STONE[1:], 6, bias=.04)
    m = t.blob(E(spline([(-86, -11), (-68, -13), (-58, 0), (-68, 13), (-86, 11), (-92, 0)], 6)), STONE[2:], 11, bias=.03)    # elmo
    t.line(E([(-74, -11), (-70, 0), (-74, 11)]), STONE[0], m)
    t.line(E([(-73, -11), (-69, 0), (-73, 11)]), STONE[0], m)
    t.line(E([(-90, 0), (-60, 0)]), STONE[5], m)
    t.tube(E([(-60, 1), (70, 1)]), 2.4, 2.4, STEEL[1:5], smooth=False)                        # a lança, sobre o corpo
    t.blob(E([(-58, -4), (-84, 1), (-58, 6)]), STEEL[1:], 5)
    for dx, q in ((-27, -6), (-15, 4)):                      # mãos cruzadas
        t.blob(E(spline([(dx - 7, q - 6), (dx + 6, q - 6), (dx + 8, q + 4), (dx - 5, q + 6)], 4)), STONE[2:], 5, bias=.04)
    p = raiz(t, [P(-A - 6, 4), P(-A - 4, -6, 44), P(-A + 20, -34, 82), P(-30, -44, 70), P(16, -44, 58)], 5, 1.6, 3, ROOT, 7)
    for j in range(3, len(p) - 1, 3):
        leaf(t, *p[j], -90 + (72 if j % 2 else -76) + 30 * rnd(j), 13)
    for j, r in ((9, 7), (17, 10), (23, 8), (-1, 7)):
        rose(t, *p[j], r)
    for x, y in ((-6, -9), (18, 9), (36, -7), (-34, 12)):    # pétalas caídas
        c_ = E([(x, y)])[0]
        t.flat([(c_[0] - 4, c_[1]), (c_[0], c_[1] - 3), (c_[0] + 4, c_[1]), (c_[0], c_[1] + 3)], ROSE[3])
    for i, (u, v) in enumerate(((-A + 6, B - 2), (-A + 18, B - 1), (A - 14, B - 2), (A - 4, B - 14), (A - 26, B - 1))):          # velas na beira
        x, y = P(u, v, 53)
        h = 9 + 7 * rnd(i, 3)
        vela(t, x, y, h)
        t.blob(spline([(x - 3, y - h - 3), (x, y - h - 13), (x + 3, y - h - 3), (x, y - h)], 4), FIRE, 3, ink=None, bias=.2)
    return kit.menor(t.image(), EK)


def sucata(k):
    """Peças caídas no chão: elmo com rosa, peitoral e escudo partido."""
    t = Tela(110, 90, 55, 62)
    if k == 0:
        t.blob(spline([(-19, 2), (-20, -14), (-8, -26), (8, -26), (19, -14), (19, 4), (6, 10), (-10, 9)], 5), STEEL, 13)
        t.flat([(-22, -8), (0, -11), (6, -9), (6, -5), (0, -6), (-22, -3)], INK)
        t.line(spline([(4, -26), (10, -12), (7, 8)], 6, False), GOLD[2])
        for a in (-140, -60, 10):
            leaf(t, -6, -8, a, 14)
        rose(t, -7, -9, 8.5)
    elif k == 1:
        t.blob(spline([(-28, 0), (-20, -18), (0, -24), (22, -16), (28, 0), (14, 10), (-14, 10)], 5), STEEL, 14, bias=-.02)
        t.line(spline([(-24, -4), (0, -12), (24, -3)], 7, False), GOLD[2])
        t.line([(2, -22), (-3, -10), (4, 0), (0, 9)], INK)
        p = raiz(t, [(-34, 10), (-14, 2), (4, -8), (22, 6), (38, 4)], 3, 1.2, 2, ROOT, 6)
        for j in range(3, len(p), 5):
            leaf(t, *p[j], -80 + 40 * (j % 3), 11)
    else:
        e = t.blob(spline([(-30, -2), (-14, -16), (12, -18), (30, -4), (22, 8), (-4, 14), (-24, 8)], 6), STEEL, 10)
        t.blob(spline([(-21, -2), (-10, -11), (9, -13), (21, -3), (15, 4), (-3, 8), (-16, 5)], 6), CLOTH, 10, ink=GOLD[2])
        t.line([(-6, -17), (2, -6), (-3, 2), (6, 13)], INK)
        t.line([(-5, -17), (3, -6), (-2, 2), (7, 13)], STEEL[1])
        rose(t, 0, -2, 6, T=GOLD[:1] + GOLD[:2] + GOLD[2:] + GOLD[3:] + GOLD[3:])
    return kit.menor(t.image(), EK)


def candelabro(k):
    """Candelabro de ferro com sete velas; a chama vem do jogo."""
    t = Tela(120, 230, 60, 200)
    for a in (-1, 0, 1):
        t.tube([(0, -18), (a * 16, -6), (a * 26, 6 - abs(a) * 4)], 4, 3, STEEL[:5])
    t.tube([(0, -10), (0, -128)], 3.4, 3, STEEL[:5], smooth=False)
    for z in (40, 84):
        t.blob(place(circ(5.4, 12), 0, -z), GOLD, 4, bias=.04)
    for a in (-3, -2, -1, 1, 2, 3):
        x = a * 13
        t.tube([(0, -98), (x * .7, -100), (x, -118 - 6 * (3 - abs(a)))], 2.6, 2.2, STEEL[:5])
    for a in range(-3, 4):
        x, y = a * 13, -120 - 6 * (3 - abs(a)) - (4 if a == 0 else 0)
        t.blob([(x - 6, y), (x + 6, y), (x + 3, y + 5), (x - 3, y + 5)], GOLD, 3)
        vela(t, x, y, 11 + 5 * rnd(a, k))
    return kit.menor(t.image(), EK)


SW = [0, .7, 1, .7, 0, -.7, -1, -.7]


def trabalho(j):
    f, a, ax, ay = j
    return globals()[f](*a), round(ax * EK), round(ay * EK)


def lista():
    J = {'armadura': [('armadura', (k,), 120, 280) for k in range(5)]}
    J.update({'pendao%d' % k: [('pendao', (i / 8 * 2 * math.pi, k), 75, 300) for i in range(8)] for k in (0, 1)})
    J.update({'roseiral%d' % k: [('roseiral', (v, k), 105, 150) for v in SW] for k in (0, 1)})
    J.update(rasteira=[('rasteira', (k,), 65, 50) for k in range(3)], no=[('no', (f,), 120, 150) for f in range(8)], mesa=[('mesa', (), 140, 170)], cavalete=[('cavalete', (), 125, 250)],
             boneco=[('boneco', (), 75, 180)], tumulo=[('tumulo', (), 165, 185)], sucata=[('sucata', (k,), 55, 62) for k in range(3)], candelabro=[('candelabro', (0,), 60, 200)])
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
        f = Image.new('RGBA', s.size, (30, 34, 50, 255))
        f.alpha_composite(s)
        f.save(sys.argv[1])
        return
    here = os.path.dirname(os.path.abspath(__file__))
    q = s.convert('RGB').quantize(250, dither=0)
    out = Image.fromarray(np.where(np.asarray(s)[..., 3] > 0, np.asarray(q) + 1, 0).astype(np.uint8), 'P')
    out.putpalette([0, 0, 0] + q.getpalette()[:750])
    p = os.path.join(here, '../../dist/isometrico/assets/guarda.png')
    out.save(p, transparency=0, optimize=True)
    with open(os.path.join(here, '../../dist/isometrico/guard-atlas.js'), 'w', encoding='utf8', newline='\n') as o:
        o.write('/* Gerado por tools/battle-frames/guarda.py: peças da Antessala do Regente em assets/guarda.png.\n * Quadro: [x, y, largura, altura, dx, dy], com dx e dy contados a partir do ponto da peça no chão. */\n(function(root){\n  root.AuroraGuardAtlas=')
        o.write(json.dumps(pos, separators=(',', ':'), default=int))
        o.write(";\n})(typeof window==='undefined'?globalThis:window);\n")
    print(s.size, os.path.getsize(p) // 1024, 'KB')


if __name__ == '__main__':
    main()

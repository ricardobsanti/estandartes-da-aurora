# Peças do Grande Orquidário (Capítulo II): samambaias-gigantes, canteiros, redomas, a Jardineira de pedra, a bancada
# de enxertia, orquídeas e ninfeias. Pintadas com o mesmo kit das criaturas, em verde de noite: quem brilha é a flor.
#   python orquidario.py            → dist/isometrico/assets/orquidario.png e dist/isometrico/palm-atlas.js
#   python orquidario.py prova.png  → folha de prova ampliada
import json, math, os, sys
import numpy as np
from PIL import Image
from pintura import *
import ermitao as kit
import ceifeira as C

FERN = ramp('0b1c20 14323000 1d4a3c 2f6a4a 4f8f5a 86b46e'.replace('14323000', '143230'))
TRUNK = ramp('140f1c 2a2130 443440 5f4a4c 7e6658')
STONE = ramp('131d26 263a42 3e565a 5e7a78 86a29a b6ccbc')
BRICK = ramp('1c1420 33232e 4e3440 6a4850 8a6460')
SOIL = ramp('120e18 221a24 33262c')
WOOD = ramp('1a1218 34242a 543a36 785444 a07a58')
BRASS = ramp('2c1c24 6a4630 a87840 e0b060 ffe4a0')
GL = ramp('12303a 1f5a62 4a9c9c 9adcd0 e0fff2')
DUSK = {'rosa': ramp('240f28 4a1c42 7a3664 a85e86 cc90a4 e6bcc0 f6dcd4'), 'jade': ramp('10262a 1e4a46 3a7864 68a486 9ccaa0 cce6bc eef8dc'), 'lilas': ramp('1a1438 32265e 554290 7e68b8 a896d8 d0c4f0 f0eafc')}
EK = .56


def frond(t, x, y, ang, L, W, bend, tones, light=0.):
    """Folha de samambaia: nervura arqueada e folíolos em serra dos dois lados."""
    a, px, py = math.radians(ang), x, y
    sp = [(px, py)]
    n = max(8, int(L / 5))
    for i in range(n):
        a += bend / n
        px += math.cos(a) * L / n
        py += math.sin(a) * L / n
        sp.append((px, py))
    p = np.array(sp)
    d = np.gradient(p, axis=0)
    d /= np.hypot(d[:, 0], d[:, 1])[:, None] + 1e-6
    nn = np.stack([-d[:, 1], d[:, 0]], 1)
    up, dn = [], []
    for i in range(len(p)):
        k = i / (len(p) - 1)
        w = W * math.sin(min(1, .12 + k * .88) * math.pi) ** .7
        for h, back in ((.35, .0), (1., 4.)):
            up.append(p[i] + nn[i] * w * h + d[i] * back)
            dn.append(p[i] - nn[i] * w * h + d[i] * back)
    m = t.blob(up + dn[::-1], tones, W * .8, bias=light)
    t.line(p, tones[-1], m)
    for i in range(2, len(p) - 1, 2):
        t.line([p[i], p[i] + nn[i] * W * .7 + d[i] * 3], tones[1], m)
        t.line([p[i], p[i] - nn[i] * W * .7 + d[i] * 3], tones[1], m)
    return p


def feto(sw=0., seed=0, H=150):
    """Samambaia-gigante: tronco escamoso e copa aberta; de noite, só a borda de cima pega luz."""
    t = Tela(320, 300, 160, 276)
    top = (10 + seed * 4, -H)
    for i, a in enumerate((-172, -8, -150, -30)):
        frond(t, top[0], top[1] + 6, a + sw * 1.4 * (1 if i % 2 else -1), 92, 13, (-1.15 if a < -90 else 1.15), FERN[:4], -.08)
    p = [(0, 0), (4 + seed * 2, -H * .5), top]
    m = t.tube(p, 12, 8, TRUNK, bias=-.04)
    for i in range(0, int(H), 7):
        c = spline(p, 20, False)[int(i / H * 39)]
        t.line([(c[0] - 11, c[1] - 2), (c[0], c[1] + 3), (c[0] + 11, c[1] - 2)], TRUNK[0], m)
    for i, dx in enumerate((-16, -8, 6, 15)):               # raízes
        t.tube([(dx * .4, -8), (dx, 2 + i % 2 * 3)], 5, 2.4, TRUNK[:4])
    for i, a in enumerate((-196, 14, -128, -50, -108, -72, -164, -14)):
        s = 1 if a > -90 else -1
        frond(t, top[0], top[1], a + sw * (2.2 if i % 2 else -2.2), 74 + 12 * rnd(i, seed), 14.5, 1.35 * s + (.0 if i < 6 else .5 * s), FERN, .02 + .05 * (i > 3))
    for i in range(3):                                       # brotos enrolados
        x, y = top[0] - 6 + i * 6, top[1] - 6
        t.tube([(x, y), (x + 2, y - 12), (x + 7 - i * 5, y - 16), (x + 4 - i * 3, y - 11)], 2.6, 2, FERN[2:])
    return kit.menor(t.image(), EK)


def orquidea(cor='rosa', sw=0., s=.8, broto=False):
    """A mesma flor em que a Ceifeira se disfarça, com vida de planta: menor, na cor da noite."""
    t = Tela(180, 170, 90, 146)
    T = DUSK[cor]
    q = lambda v: v * s
    neck = (q(sw * 1.6), q(-60))
    for dx in (-4, 5):
        t.tube([(q(dx), 0), (q(dx * .5 + sw * .6), q(-30)), neck], 3.4 * s, 2.4 * s, C.LEAFY[:4])
    for a, L in ((-160, 46), (-20, 46), (-134, 34), (-46, 32)):
        C.petal(t, 0, -1, a, q(L), q(8), C.LEAFY + [C.LEAFY[4]], None, 0, L)
    if broto:
        for a in (-104, -76, -90):
            C.petal(t, *neck, a + sw, q(30), q(10), T, None, 0, a)
        return kit.menor(t.image(), EK)
    for a, L, w in ((-90, 52, 18), (-162, 50, 18), (-18, 50, 18), (126, 42, 15), (54, 42, 15)):
        C.petal(t, *neck, a + sw * 1.8, q(L), q(w), T, None, 0, a)
    x, y = neck
    t.blob(spline([(x - q(7), y + q(3)), (x, y - q(3)), (x + q(7), y + q(3)), (x + q(5), y + q(16)), (x, y + q(20)), (x - q(5), y + q(16))], 5), T[1:6], 5, bias=-.04)
    t.blob(spline([(x - q(5), y - q(4)), (x, y - q(9)), (x + q(5), y - q(4)), (x, y + q(4))], 5), BRASS[1:], 4, bias=.02)
    return kit.menor(t.image(), EK)


def moita(seed):
    """Folhagem baixa de canteiro."""
    t = Tela(110, 90, 55, 78)
    for i, a in enumerate((-168, -12, -146, -34, -118, -62, -90)):
        if (i + seed) % 3 == 0:
            C.petal(t, 0, 0, a, 36 + 8 * rnd(i, seed), 8, FERN + [FERN[5]], None, 0, i + seed)
        else:
            frond(t, 0, 0, a, 40 + 10 * rnd(i, seed), 7.5, (.8 if a > -90 else -.8), FERN, .02)
    return kit.menor(t.image(), EK)


def cola(base, im, x, y, ax, ay):
    base.alpha_composite(im, (int(round(x - ax * EK)), int(round(y - ay * EK))))


def caixa(w, d, h, seed, cheio):
    """Canteiro alto de tijolo (medidas do mundo), com borda de pedra, terra e plantas em ordem de profundidade."""
    K = 2 / 3
    W, D = round(w * K), round(d * K)
    cw, ch = W + D + 60, (W + D) // 2 + h + 84
    t = Tela(cw, ch, 0, 0)
    ox, oy = 30 + D, 80                                      # canto de trás do tampo

    def P(u, v, z=0):
        return ox + u - v, oy + (u + v) / 2 + z
    top = [P(0, 0), P(W, 0), P(W, D), P(0, D)]
    for u in range(W):                                       # frente comprida
        x, y = P(u, D)
        for z in range(h):
            row = z // 5
            k = 2 + (rnd((u + row % 2 * 5) // 10, row, seed) > .6)
            if z % 5 == 0 or (u + row % 2 * 5) % 10 == 0:
                k = 0
            elif z % 5 == 1:
                k += 1
            t.set(x, math.floor(y) + z, BRICK[k] if z < h - 1 else INK)
    for v in range(D):                                       # lado direito, na sombra
        x, y = P(W, D - v)
        for z in range(h):
            row = z // 5
            t.set(x, math.floor(y) + z, INK if z == h - 1 else BRICK[0 if z % 5 == 0 or (v + row % 2 * 5) % 10 == 0 else 1])
    t.flat(top, STONE[3], INK)
    q = lambda a: [P(a, a), P(W - a, a), P(W - a, D - a), P(a, D - a)]
    t.line([P(0, D), P(0, 0), P(W, 0)], STONE[4])
    t.line([P(0, D), P(W, D)], STONE[5])
    m = t.flat(q(3), SOIL[1], STONE[1])
    for i in range(int(W * D / 8)):
        x, y = P(4 + rnd(i, seed) * (W - 8), 4 + rnd(i, seed, 2) * (D - 8))
        t.dots([(x, y)], SOIL[2 if i % 3 else 0])
    im = t.image()
    itens = []
    n = max(2, round(W / 15))
    for i in range(n):
        for j in range(2):
            u, v = (i + .5 + (j * .4 - .2)) * W / n, D * (.28 + .44 * j)
            itens.append((u + v, u, v, i, j))
    for _s, u, v, i, j in sorted(itens):
        x, y = P(u, v)
        k = rnd(i, j, seed)
        if k < cheio:
            cola(im, orquidea(('rosa', 'jade', 'lilas')[(i + j + seed) % 3], 0, .5 + .14 * rnd(i, seed, 7), k < .12), x, y + 1, 90, 146)
        else:
            cola(im, moita(i * 3 + j + seed), x, y + 2, 55, 78)
    c = P(W / 2, D / 2, h)
    return im, round(c[0]), round(c[1])


def redoma(k):
    """Redoma de latão e vidro com uma muda que brilha sozinha."""
    t = Tela(110, 170, 55, 150)
    t.blob(spline([(-26, -4), (0, -14), (26, -4), (26, 4), (0, 14), (-26, 4)], 6), BRASS, 8, bias=-.05)
    t.blob(spline([(-22, -10), (0, -18), (22, -10), (20, -4), (0, 4), (-20, -4)], 6), SOIL + [WOOD[2]], 7)
    for i, a in enumerate((-150, -30, -120, -60)):
        frond(t, 0, -10, a, 30 + 5 * i, 6, .7 if a > -90 else -.7, FERN[1:], .1)
    t.tube([(0, -10), (-3 + k * 3, -44), (2 - k * 3, -70)], 2.6, 1.8, C.LEAFY[1:])
    x, y = 2 - k * 3, -74
    for a in range(0, 360, 60):
        C.petal(t, x, y, a + k * 20, 17, 7, (C.JEWEL[2] if k else C.JEWEL[1])[1:] + [(255, 255, 255)], None, 0, a)
    t.blob(place([(math.cos(e) * 5, math.sin(e) * 5) for e in np.arange(0, 6.28, .5)], x, y), [(255, 236, 160), (255, 255, 240)], 4)
    # Vidro: só a borda, dois reflexos e as nervuras de latão.
    arc = spline([(-22, -10), (-24, -60), (-16, -98), (0, -112), (16, -98), (24, -60), (22, -10)], 10, False)
    for d in ((0, 0), (1, 0), (0, 1)):
        t.line(arc + d, GL[3])
    t.line([(p[0] * .82, p[1] * .94 - 4) for p in arc[6:24]], GL[4])
    t.line([(p[0] * .8 + 1, p[1] * .94 - 4) for p in arc[8:16]], GL[4])
    t.line([(0, -112), (0, -96)], BRASS[3])
    t.blob(place([(math.cos(e) * 5, math.sin(e) * 6) for e in np.arange(0, 6.28, .5)], 0, -118), BRASS[1:], 5)
    return kit.menor(t.image(), EK)


def jardineira():
    """A Jardineira: estátua de pedra com capuz de folhas, coberta de hera, que verte água do cântaro."""
    t = Tela(180, 260, 90, 236)
    t.blob(spline([(-40, -8), (0, -26), (40, -8), (40, 6), (0, 24), (-40, 6)], 6), STONE, 9, bias=-.03)
    t.blob(spline([(-30, -20), (0, -34), (30, -20), (30, -10), (0, 4), (-30, -10)], 6), STONE, 9)
    t.blob(spline([(-20, -14), (-24, -50), (-17, -92), (-14, -124), (0, -132), (15, -124), (18, -92), (25, -50), (22, -14), (0, -6)], 6), STONE, 13)
    for i, (a, b) in enumerate(((-14, -10), (-6, -4), (3, 3), (11, 13))):
        t.line(spline([(a * .6, -96), (a, -60), (b * 1.35, -12)], 9, False), STONE[1 if i % 2 else 2])
    t.tube([(13, -116), (26, -98), (6, -84)], 7, 5, STONE)
    t.tube([(-12, -116), (-30, -104), (-38, -88)], 7, 5, STONE, bias=.05)
    # Cântaro inclinado.
    t.blob(place(spline([(-9, -18), (9, -18), (13, 0), (9, 15), (0, 19), (-9, 15), (-13, 0)], 5), -40, -84, -128), STONE[1:], 8, bias=.03)
    t.blob(place([(-9, -24), (9, -24), (8, -16), (-8, -16)], -40, -84, -128), STONE[2:], 4)
    t.blob(spline([(-13, -140), (-11, -158), (0, -166), (12, -158), (13, -140), (6, -128), (-6, -128)], 6), STONE, 9, bias=.02)
    t.blob(spline([(-9, -146), (-6, -152), (4, -152), (6, -142), (0, -132), (-7, -136)], 5), STONE[2:], 6, bias=.02)
    t.line([(-6, -145), (-3, -144)], STONE[0])
    t.line([(1, -144), (4, -145)], STONE[0])
    t.line([(-4, -138), (0, -138)], STONE[1])
    for a, L in ((-160, 24), (-130, 24), (-100, 24), (-70, 24), (-40, 24), (-15, 22)):   # capuz de folhas
        C.petal(t, 0, -152, a, L, 7, STONE + [STONE[5]], None, 0, a)
    for i in range(3):                                       # hera
        x, y = (-16, 10, 20)[i], (-20, -14, -30)[i]
        for j in range(int(9 + 5 * i)):
            x += math.sin(j * 1.3 + i) * 3
            y -= 7
            C.petal(t, x, y, -150 + 110 * (j % 2), 9, 4, FERN[1:] + [FERN[5], FERN[5]], None, 0, j)
    return kit.menor(t.image(), EK)


def bancada():
    """Bancada de enxertia: tampo de madeira, vasos, tesoura de poda e um lampião aceso."""
    t = Tela(230, 190, 115, 150)
    P = lambda u, v, z=0: (u - v, (u + v) / 2 - z)
    A, B = 74, 30
    for u, v in ((-A + 6, B - 4), (A - 6, B - 4), (A - 6, -B + 6)):
        x, y = P(u, v)
        t.flat([(x - 4, y - 46), (x + 4, y - 46), (x + 4, y), (x - 4, y)], WOOD[1], INK)
    t.flat([P(-A + 8, B - 6, 14), P(A - 8, B - 6, 14), P(A - 8, B - 6, 8), P(-A + 8, B - 6, 8)], WOOD[2], INK)
    m = t.flat([P(-A, -B, 48), P(A, -B, 48), P(A, B, 48), P(-A, B, 48)], WOOD[3], INK)
    for v in (-16, -2, 13):
        t.line([P(-A, v, 48), P(A, v, 48)], WOOD[2], m)
    t.flat([P(-A, B, 48), P(A, B, 48), P(A, B, 40), P(-A, B, 40)], WOOD[2], INK)
    t.line([P(-A, B, 48), P(A, B, 48)], WOOD[4])
    t.flat([P(A, B, 48), P(A, -B, 48), P(A, -B, 40), P(A, B, 40)], WOOD[1], INK)
    im = t.image()
    base = kit.menor(im, EK)
    big = Image.new('RGBA', (base.width, base.height + 30))
    big.paste(base, (0, 30))

    def at(u, v):
        x, y = P(u, v, 48)
        return (x + 115) * EK, (y + 150) * EK + 30
    for u, v, c, s in ((-54, -8, 'jade', .46), (-24, 6, 'lilas', .5), (46, -8, 'rosa', .44)):
        x, y = at(u, v)
        v_ = Tela(60, 60, 30, 46)
        v_.blob(spline([(-13, -20), (13, -20), (9, 2), (0, 5), (-9, 2)], 5), BRICK[1:], 7, bias=.06)
        v_.blob(spline([(-15, -25), (15, -25), (14, -18), (0, -14), (-14, -18)], 4), BRICK[1:], 4, bias=.1)
        vs = kit.menor(v_.image(), EK)
        big.alpha_composite(vs, (round(x - 30 * EK), round(y - 46 * EK)))
        cola(big, orquidea(c, 0, s), x, y - 11, 90, 146)
    x, y = at(12, 4)
    l_ = Tela(60, 90, 30, 74)
    l_.flat([(-9, 0), (9, 0), (7, -5), (-7, -5)], BRASS[2], INK)
    l_.flat([(-7, -6), (7, -6), (8, -26), (-8, -26)], (255, 176, 84), INK)
    l_.flat([(-4, -8), (4, -8), (4, -23), (-4, -23)], (255, 240, 180))
    l_.flat([(-10, -26), (10, -26), (4, -35), (-4, -35)], BRASS[2], INK)
    l_.line(spline([(-5, -36), (0, -46), (5, -36)], 6, False), BRASS[3])
    ls = kit.menor(l_.image(), EK)
    big.alpha_composite(ls, (round(x - 30 * EK), round(y - 74 * EK)))
    return big


def ninfeia(k, flor):
    """Vitória-régia: prato largo de borda erguida, com nervuras; algumas com flor."""
    t = Tela(190, 120, 95, 64)
    rx, ry = 62 - k * 14, 30 - k * 7
    el = lambda a, b, dy=0: [(math.cos(e) * a, math.sin(e) * b + dy) for e in np.arange(0, 6.28, .16)]
    t.flat(el(rx + 3, ry + 3, 4), (8, 22, 30))
    t.flat(el(rx, ry, 2), FERN[1], INK)
    t.flat(el(rx, ry), FERN[4])
    m = t.flat(el(rx - 3, ry - 3, 1), FERN[2])
    m2 = t.flat(el(rx - 5, ry - 5, 2), FERN[3])
    for i in range(14):
        a = i / 14 * 6.283 + k
        t.line([(0, 1), (math.cos(a) * rx, math.sin(a) * ry + 1)], FERN[2], m2)
    for i in range(24):
        a, r = rnd(i, k) * 6.283, rnd(i, k, 2) ** .5
        t.dots([(math.cos(a) * rx * r * .8, math.sin(a) * ry * r * .8 + 1)], FERN[4 if i % 3 else 5])
    t.flat([(0, 1), (rx + 6, ry * .35), (rx + 2, ry * .75)], (12, 42, 50), None)
    if flor:
        for a in (-168, -12, -140, -40, -112, -68, -90):
            C.petal(t, -8, -4, a, 25, 7.5, DUSK['rosa' if k else 'lilas'][1:] + [(255, 250, 240)], None, 0, a)
        t.blob(place([(math.cos(e) * 5, math.sin(e) * 4) for e in np.arange(0, 6.28, .5)], -8, -8), BRASS[2:], 4)
    return kit.menor(t.image(), EK)


SW = [0, 1.4, 2, 1.4, 0, -1.4, -2, -1.4]


def trabalho(j):
    f, a, ax, ay = j
    im = globals()[f](*a)
    return im, round(ax * EK), round(ay * EK)


def lista():
    J = {}
    for s in range(2):
        J['feto%d' % s] = [('feto', (v, s, 150 - s * 26), 160, 276) for v in SW]
    for c in DUSK:
        J['orq_' + c] = [('orquidea', (c, v, .92), 90, 146) for v in SW]
    J['redoma'] = [('redoma', (k,), 55, 150) for k in (0, 1)]
    J['jardineira'] = [('jardineira', (), 90, 236)]
    J['ninfeia'] = [('ninfeia', (k, f), 95, 64) for k, f in ((0, False), (0, True), (1, False), (1, True), (2, False))]
    J['moita'] = [('moita', (k,), 55, 78) for k in range(4)]
    return J


def main():
    from concurrent.futures import ProcessPoolExecutor
    J = lista()
    flat = [j for k in J for j in J[k]]
    with ProcessPoolExecutor(6) as ex:
        res = list(ex.map(trabalho, flat, chunksize=2))
        b1, b2, b3 = ex.submit(caixa, 126, 34, 17, 3, .55), ex.submit(caixa, 90, 34, 17, 8, .5), ex.submit(bancada)
        extra = {'canteiro0': [b1.result()], 'canteiro1': [b2.result()], 'bancada': [(b3.result(), round(115 * EK), round(150 * EK) + 30)]}
    S, i = {}, 0
    for k in J:
        S[k] = res[i:i + len(J[k])]
        i += len(J[k])
    S.update(extra)
    itens, pos = [], {}
    for k, fr in S.items():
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
        f = Image.new('RGBA', s.size, (22, 44, 44, 255))
        f.alpha_composite(s)
        f.save(sys.argv[1])
        return
    here = os.path.dirname(os.path.abspath(__file__))
    q = s.convert('RGB').quantize(250, dither=0)
    a = np.asarray(s)[..., 3] > 0
    out = Image.fromarray(np.where(a, np.asarray(q) + 1, 0).astype(np.uint8), 'P')
    out.putpalette([0, 0, 0] + q.getpalette()[:750])
    p = os.path.join(here, '../../dist/isometrico/assets/orquidario.png')
    out.save(p, transparency=0, optimize=True)
    with open(os.path.join(here, '../../dist/isometrico/palm-atlas.js'), 'w', encoding='utf8', newline='\n') as o:
        o.write('/* Gerado por tools/battle-frames/orquidario.py: peças do Grande Orquidário em assets/orquidario.png.\n * Quadro: [x, y, largura, altura, dx, dy], com dx e dy contados a partir do ponto da peça no chão. */\n(function(root){\n  root.AuroraPalmAtlas=')
        o.write(json.dumps(pos, separators=(',', ':'), default=int))
        o.write(";\n})(typeof window==='undefined'?globalThis:window);\n")
    print(s.size, os.path.getsize(p) // 1024, 'KB')


if __name__ == '__main__':
    main()

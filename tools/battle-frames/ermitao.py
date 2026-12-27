# Ermitão do Arquivo: velho caranguejo-eremita que carrega uma concha espiral escavada como biblioteca.
# Desenhado de frente para a esquerda, no ponto de vista das salas. Cada quadro é repintado.
import math, os, sys
import numpy as np
from PIL import Image
from pintura import *

W, H, AX, AY = 212, 192, 128, 172
OX, OY = 24, 30          # folga da tela: o campanário passa do alto e a pinça avança para a esquerda

CLAY = ramp('2c1230 501a3e 84294c b53f50 dc624e f4935f ffc88c')
CLAW = ramp('32142f 5e1f40 96304a c64a4e e8724f fba566 ffdca0')
BACKC = ramp('1e1028 38183a 54213f 76304a 9a4450')
IVORY = ramp('5c4a5c 968074 ccb898 f1e4c0 fffbe6')
STONE = ramp('1b2634 2b3a48 3f525e 566b74 71878c 93a5a2 bfc8bd')
SHELL = ramp('2b2440 46375a 6b5570 957a82 bf9f90 dfc6a4 f4e6c2 fffbe8')
BAND = ramp('1c2c48 254a60 32707a 4f9a92 86c4ac c4ead0')
ROOF = ramp('172036 22304e 31456a 456188 6384a6 92b2c4')
MOSS = ramp('1f4438 2f5a45 4f8a5c 7db06a b4d684')
BEARD = ramp('24404a 3d6a68 6a9c88 a2cba6 d8ecc4 fbffe6')
WOOD = ramp('2c1c20 4a3028 6a4634 93684a c39460')
GOLD = ramp('4a2c22 8a5a30 c08a42 f0bf76 fce3a6')
IRON = ramp('141c2a 2c3a4a 53677a 8ea3ae c9d8da')
CAVE = (20, 23, 38)
BOOKS = [ramp(s) for s in ('5a2230 a64b40 dc8060', '24406a 4f74a3 8fb8dc', '34522e 6f9146 b4cc72', '6e4a22 c79b4c f2d68c', '3c2c58 73609a b09cd2', '1e4a50 4b8f8a 94d0c0')]
GLOW = [ramp(s) for s in ('d9683e ffb45c fff0b8', '4a86d8 9fd0ff f0fbff', '86c24f d2f08a fbffd8', 'e8a63a ffe07a fffbe0', '9a72dc d8bcff fbf0ff', '3fb8a8 a8f2e0 f2fffa')]


# Espiras da concha, de baixo para cima: centro, raios.
WH = [(120, 87, 52, 33), (127, 54, 37, 23), (133, 32, 25, 16), (138, 17, 14, 10)]


def whorl(t, cx, cy, rx, ry, i, o):
    """Uma volta da concha: volume em tons inteiros, estrias de crescimento, faixa azul com cravos de ouro."""
    xs, ys = np.meshgrid(np.arange(-rx - 1, rx + 2), np.arange(-ry - 1, ry + 2))
    u, v = xs / rx, ys / ry
    m = np.abs(u) ** 2.2 + np.abs(v) ** 2.5 <= 1
    M = np.zeros((t.h, t.w), bool)
    yy, xx = ys + int(round(cy)) + t.oy, xs + int(round(cx)) + t.ox
    ok = m & (yy >= 0) & (yy < t.h) & (xx >= 0) & (xx < t.w)
    M[yy[ok], xx[ok]] = True
    t.ink(M)
    for x, y, a, b, px, py in zip(u[ok], v[ok], xs[ok], ys[ok], xx[ok], yy[ok]):
        lon = math.asin(max(-1, min(1, x)))
        z = math.sqrt(max(0, 1 - min(1, x * x + y * y)))
        lit = -x * .72 - y * .5 + z * .5
        rib = (lon * (7 - i) + y * 1.5 + rnd(i) * 3) / math.pi * 1.6
        fr = rib - math.floor(rib)
        k = 2.5 + lit * 4.1 - (.9 if fr > .8 else 0)
        # Sombra da dobra: a volta de cima mergulha atrás da de baixo.
        fold = y + .1 * x * x - (.62 if i == 0 else .22)
        if fold > 0:
            k -= 1.2 + min(2.4, fold * 7)
        if y < -.72:
            k += .8
        curve = y - (.14 if i == 0 else -.34) - .16 * x * x
        if abs(curve) < (.15 if i == 0 else .13):                            # faixa pintada
            e = abs(curve) > (.115 if i == 0 else .085)
            c = GOLD[max(0, min(4, int(k * .55)))] if e else BAND[max(0, min(5, int(k * .72)))]
        else:
            c = SHELL[max(0, min(7, int(k)))]
        t.rgb[py, px] = c
        t.a[py, px] = True
    return M


def alcove(t, cx, cy, o):
    """Arco escavado na concha, com prateleiras curvas e tomos acorrentados."""
    g = o['glow']
    for x in range(-20, 21):
        for y in range(-25, 24):
            top = -21 + (abs(x) / 17) ** 2.4 * 13
            bend = (x + 6) ** 2 / 95.
            a = abs(x)
            if a > 19 or y < top - 3 or y > 20 - bend * .5:
                continue
            X, Y = cx + x, cy + y
            if a > 16 or y < top or y > 17 - bend * .5:
                e = a == 19 or y < top - 2 or y > 19 - bend * .5
                seam = (y + 40) % 7 == 0 if a > 15 else (x + 40) % 6 == 0
                t.set(X, Y, INK if e else GOLD[0] if seam else GOLD[(4 if x < -6 or y < top else 3 if x < 8 else 2)])
                continue
            if a > 15 or y < top + 2:
                t.set(X, Y, (30, 22, 42)); continue
            c = (120, 66, 92) if g else CAVE
            for i, base in enumerate((-6, 5, 16)):
                yy = base - round(bend) - y
                if yy == 0:
                    c = WOOD[4 if x < 4 else 3]; break
                if yy == -1 and i < 2:
                    c = WOOD[1]; break
                if 0 < yy < 11:
                    b = (x + 40 + i * 2) // 3
                    h = 6 + int(rnd(b, i, 1) * 4)
                    if rnd(b, i, 9) > .9 or yy > h:
                        break
                    pal = (GLOW if g else BOOKS)[int(rnd(b, i, 7) * 6)]
                    q = (x + 40 + i * 2) % 3
                    c = (GOLD[3] if not g else (255, 250, 220)) if yy in (2, h - 2) else pal[2 if q == 0 else 1 if q == 1 else 0]
                    break
            t.set(X, Y, c)


def window(t, cx, cy, r, sq, o, k=0):
    """Janela redonda de vitral, com aro de ouro."""
    on = o['glow']
    pal = ramp('ff9c4a ffd070 fff4c0') if on or k else ramp('2c7a88 58c0c0 b8f4e4')
    for x in range(-r - 2, r + 3):
        for y in range(-r - 2, r + 3):
            d = math.hypot(x / sq, y)
            if d > r + 1.6:
                continue
            c = INK if d > r + .8 else GOLD[4 if x + y < -2 else 2] if d > r - .9 else INK if (x == 0 or y == 0) and r > 4 else pal[2 if x + y < -r * .4 else 1 if x + y < r * .5 else 0]
            t.set(cx + x, cy + y, c)


def spire(t, o, x, y):
    # Campanário no topo da espiral: colunas, sino e chapéu de ardósia.
    t.blob(spline([(x - 10, y + 2), (x, y - 3), (x + 10, y + 2), (x + 9, y + 7), (x, y + 10), (x - 9, y + 7)], 4), SHELL[1:7], 4)
    for px, k in ((-8, 5), (6, 3)):
        t.flat([(x + px, y - 12), (x + px + 2, y - 12), (x + px + 2, y + 3), (x + px, y + 3)], SHELL[k], INK)
    sw = o['swing']
    t.blob(spline(place([(-2, 0), (2, 0), (3, 5), (5, 8), (-5, 8), (-3, 5)], x, y - 10, -sw * 9), 4), GOLD, 3)
    q = place([(0, 10)], x, y - 10, -sw * 14)[0]
    t.dots([q, q + (0, 1)], GOLD[1])
    # Chapéu torto, de telhas, como a ponta de um caracol.
    hat = spline([(x - 12, y - 10), (x - 5, y - 15), (x, y - 22), (x + 6, y - 29), (x + 9, y - 28), (x + 8, y - 21), (x + 9, y - 14), (x + 12, y - 9), (x, y - 6)], 5)
    m = t.blob(hat, ROOF, 7, bias=.05)
    for k in range(4):
        t.line(spline([(x - 11 + k * 3, y - 11 - k * 4), (x + 1 + k, y - 7 - k * 5), (x + 12, y - 10 - k * 4)], 4, False), ROOF[0], m)
    t.dots([(x + 8, y - 31), (x + 8, y - 30), (x + 7, y - 30), (x + 9, y - 30)], GOLD[4])


def shell(t, o):
    dx, dy = o['tx'], o['ty'] + o['bob']
    lean = o['swing'] * .5
    spire(t, o, 139 + dx + round(lean * 2), 10 + dy)
    for i in range(3, -1, -1):
        cx, cy, rx, ry = WH[i]
        x, y = cx + dx + round(lean * i * .6), cy + dy
        whorl(t, x, y, rx, ry, i, o)
        # Coroa de espinhos no ombro da espira.
        if i < 3:
            for k, u in enumerate((-.8, .7) if i else (-.86, .8)):
                bx, by = x + u * rx, y - ry * (1 - abs(u) ** 2.2) ** .42 + 3 + i * .4
                l = (9, 7, 5)[i] * (1 - .25 * abs(u))
                t.blob([(bx - 3.4 + i * .5, by + 2), (bx + u * 6 - .5, by - l), (bx + 3.4 - i * .5, by + 2)], SHELL[2:], 2.4, bias=.06 - u * .15)
        if i == 2:
            window(t, x - 5, y - 3, 3, .9, o, 1)
        if i == 1:
            window(t, x + 1, y - 7, 5, .95, o, 1)
    x, y = WH[0][0] + dx, WH[0][1] + dy
    alcove(t, x - 6, y + 2, o)
    window(t, x + 30, y - 2, 9, .72, o)
    ivy(t, x, y)
    for lx, ly, s, k, m in ((x - 38, y - 30, -1, 9, o['mouth']), (x + 44, y - 27, 1, 7, 1 - o['mouth'])):
        t.line([(lx - 9 * s, ly + 5), (lx, ly - 2), (lx + 7 * s, ly - 3), (lx + 8 * s, ly)], INK)
        t.line([(lx - 9 * s, ly + 4), (lx, ly - 3), (lx + 7 * s, ly - 4), (lx + 8 * s, ly)], IRON[3])
        lantern(t, lx + 8 * s, ly, o['swing'] * k, m)


def ivy(t, x, y):
    # Musgo deitado nas dobras da concha e ramos caindo.
    for i, (cx, cy, rx, ry) in enumerate(WH[:3]):
        X, Y = x + cx - WH[0][0], y + cy - WH[0][1]
        for n in range(14 - i * 5):
            u = rnd(n, i, 1) * 1.7 - .85
            if rnd(math.floor(u * 6), i, 4) < .42:
                continue
            yy = Y - ry * (1 - abs(u) ** 2.2) ** .42 + rnd(n, 2) * 5
            t.dots([(X + u * rx, yy), (X + u * rx + 1, yy)], MOSS[2 + int(rnd(n, 3) * 3)])
            t.set(X + u * rx + 1, yy + 1, MOSS[1])
    for ux, n in ((-40, 20), (43, 24)):
        dx = 0
        yb = y - 33 * (1 - abs(ux / 51) ** 2.2) ** .42 + 4
        for k in range(n):
            dx += (rnd(ux, k) > .72) - (rnd(ux, k, 2) > .72)
            px, py = x + ux + dx, yb + k
            t.set(px, py, MOSS[1])
            if k % 3 == 0:
                s = 1 if k % 2 else -1
                t.dots([(px + s, py), (px + 2 * s, py), (px + s, py + 1)], MOSS[3 if ux < 0 else 2])
                t.set(px + s, py - 1, MOSS[4 if ux < 0 else 3])
                t.set(px + 2 * s, py + 1, MOSS[0])


def chain(t, a, b, sag, n):
    pts = [(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n + sag * 4 * (k / n) * (1 - k / n)) for k in range(n + 1)]
    for i in range(n):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        d = math.degrees(math.atan2(y1 - y0, x1 - x0))
        ring = [(-3.4, 0), (-2, -1.9), (2, -1.9), (3.4, 0), (2, 1.9), (-2, 1.9)] if i % 2 == 0 else [(-3, -.8), (3, -.8), (3, .8), (-3, .8)]
        m = t.flat(place(ring, mx, my, d), IRON[2], INK)
        q = place([(-1.6, -1.2), (.4, -1.4)], mx, my, d)
        t.dots(q, IRON[4])
        if i % 2 == 0:
            t.dots(place([(-.6, .2), (.6, .2)], mx, my, d), INK)


def lantern(t, x, y, deg, k=0):
    p = lambda pts: place(pts, x, y, deg)
    t.line(p([(0, 0), (0, 5)]), IRON[3])
    t.flat(p([(-4, 8), (0, 4), (4, 8)]), GOLD[2], INK)
    t.flat(p([(-3.5, 8), (3.5, 8), (3.5, 16), (-3.5, 16)]), (255, 190, 92), INK)
    t.flat(p([(-1.5, 9 + k), (1.5, 9 + k), (1.5, 15), (-1.5, 15)]), (255, 236, 160))
    t.dots(p([(0, 11 + k), (0, 12)]), (255, 255, 236))
    t.flat(p([(-4.5, 16), (4.5, 16), (4.5, 18), (-4.5, 18)]), GOLD[3], INK)


def leg(t, x, y, kx, ky, fx, fy, far):
    """Pata: coxa grossa até o joelho alto, canela com anéis e ponta de marfim no chão."""
    a, b = (BACKC, BACKC) if far else (CLAY, CLAW)
    mx, my = kx * .36 + fx * .64, ky * .36 + fy * .64
    t.tube([(mx, my), ((mx + fx) / 2 + (1.5 if fx > x else -1.5), (my + fy) / 2), (fx, fy)], 2.8, .5, IVORY if not far else ramp('3c2f42 6a5862 94836f'))
    t.tube([(kx, ky), (mx, my)], 4, 3, b)
    t.tube([(x, y), (kx, ky)], 4.6, 4.2, a)
    t.blob(place([(math.cos(i) * 4.6, math.sin(i) * 4.2) for i in np.arange(0, 6.28, .6)], kx, ky), a, 4)
    if not far:
        s = 1 if kx > x else -1
        t.blob([(kx - 2.5, ky - 3), (kx + 2 * s, ky - 10), (kx + 2.5, ky - 2)], IVORY, 2)
        n = np.array([-(my - ky), mx - kx]) / (math.hypot(mx - kx, my - ky) + 1e-6)
        for q in (.45, .8):
            c = np.array([kx + (mx - kx) * q, ky + (my - ky) * q])
            t.line([c - n * 3, c + n * 3], b[1])
            t.line([c - n * 3 + (0, 1), c + n * 1 + (0, 1)], b[5])


def claw(t, x, y, deg, gap, s, far=False, tones=None, right=False):
    """Pinça virada para a esquerda: palma, dedo fixo embaixo e dedo móvel que abre gap graus."""
    c = tones or (BACKC + [CLAY[4]] if far else CLAW)
    P = lambda pts, d=0: place([(a if right else -a, b) for a, b in pts], x, y, -deg if right else deg, s)
    # Dedo fixo.
    t.blob(spline(P([(14, 1), (26, 7), (38, 8), (48, 3), (52, -3), (44, 0), (34, -1), (24, -5), (14, -6)]), 5), c, 6 * s, bias=-.04)
    # Dedo móvel: gira na dobradiça.
    g = math.radians(gap)
    hx, hy = 20, -8

    def Q(pts):
        out = []
        for a, b in pts:
            out.append((hx + a * math.cos(g) + b * math.sin(g), hy - a * math.sin(g) + b * math.cos(g)))
        return P(out)
    for i, (a, b) in enumerate(((9, 3.4), (16, 3.8), (23, 3))):
        t.flat(Q([(a - 2.4, b - 2), (a + 2.4, b - 2), (a, b + 2.8)]), IVORY[3 if not far else 1], INK)
    t.blob(spline(Q([(-4, 4), (-5, -5), (4, -12), (17, -13), (28, -7), (34, 4), (25, 1), (14, 2), (5, 5)]), 5), c, 6 * s)
    for i, (a, b) in enumerate(((28, -2.5), (35, -2), (42, -2.5))):
        t.flat(P([(a - 2.4, b + 2), (a + 2.4, b + 2), (a, b - 2.6)]), IVORY[4 if not far else 1], INK)
    # Pontas gastas, cor de marfim.
    for tip in (P([(41, 9), (54, 9), (56, -6), (44, -2)]), Q([(23, -12), (36, -8), (37, 7), (27, 3)])):
        k = t.mask(tip) & t.a
        lum = t.rgb[..., 0].astype(int)
        for lim, col in ((90, 0), (140, 1), (200, 2), (236, 3), (300, 4)):
            z = k & (lum < lim) & ~np.all(t.rgb == INK, -1)
            t.rgb[z] = IVORY[col]
            k &= ~z
    # Palma.
    m = t.blob(spline(P([(-3, 5), (-4, -5), (4, -14), (15, -17), (24, -13), (27, -4), (26, 6), (17, 12), (6, 11)]), 6), c, 11 * s)
    if not far:
        t.line(spline(P([(3, 8), (12, 9), (21, 5), (26, 7)]), 5, False), c[2], m)
        t.line(spline(P([(2, -9), (9, -13), (17, -13)]), 5, False), c[6], m)
        # Selo do Arquivo gravado a ouro na casca.
        if s > .8:
            for col, off in ((c[1], .9), (GOLD[3], 0)):
                t.line(P([(6, -3 + off), (10, -7 + off), (15, -7 + off), (19, -3 + off), (15, 2 + off), (10, 2 + off), (6, -3 + off)]), col, m)
                t.line(P([(12.5, -9 + off), (12.5, 4 + off)]), col, m)
            t.dots(P([(12, -3), (13, -3), (12, -2), (13, -2)]), GOLD[4])
        t.dots(P([(3, 2), (5, 5), (22, -8), (23, -2), (21, 2), (2, -3)]), c[2])
        t.dots(P([(4, 1), (21, -9), (22, -3), (1, -4)]), c[6])
        for a, b, d in ((3, -13, -1), (11, -17, 0), (19, -16, 1)):
            t.flat(P([(a - 2.6, b + 2), (a + 2.6, b + 2), (a + d, b - 5)]), IVORY[3], INK)
            t.dots(P([(a, b)]), IVORY[4])
    return m


REST = dict(bob=0, tx=0, ty=0, glow=0, fury=0, swing=0., eye=0, eyex=0, lid=0, dizzy=0, ant=0., mouth=0, step=0., stride=0,
            big=(35, 119, -6, 14), small=(92, 121, 14, 14), sleep=0, look=0)


def antenna(t, x, y, a, s):
    w = math.sin(a * 6.283 + (1.1 if s > 0 else 0)) * 3
    p = spline([(x, y), (x - 9 + 4 * s, y - 13 + w * .3), (x - 18 + 8 * s + w * .4, y - 27), (x - 32 + 14 * s + w, y - 33), (x - 43 + 16 * s + w * 1.5, y - 27 + w)], 9, False)
    t.line(p + (0, 1), INK)
    t.line(p + (1, 0), INK)
    t.line(p, CLAW[4])
    t.line(p[:14], CLAW[5])
    t.dots(p[::6], CLAW[6])


def tome(t, x, y, deg, o):
    """Tomo preso à pinça menor: capa azul, cantos de ouro, folhas claras."""
    p = lambda pts: place(pts, x, y, deg)
    t.flat(p([(-8, -10), (9, -10), (9, 10), (-8, 10)]), IVORY[2], INK)
    m = t.flat(p([(-8, -10), (6, -10), (6, 10), (-8, 10)]), BOOKS[1][1] if not o['glow'] else GLOW[1][1], INK)
    t.line(p([(-7, -9), (-7, 9)]), BOOKS[1][0], m)
    t.line(p([(-5, -9), (5, -9)]), BOOKS[1][2], m)
    for a, b in ((-4, -8), (4, -8), (-4, 8), (4, 8)):
        t.dots(p([(a, b), (a * .7, b)]), GOLD[3])
    t.flat(p([(0, -4), (4, 0), (0, 4), (-4, 0)]), GOLD[4 if o['glow'] else 3], INK)


def beard(t, x, y, o):
    """Barba de algas: mechas compridas que balançam em fases diferentes, claras no meio."""
    a = o['ant'] * 6.283
    L = [(-15, 14, 0), (15, 13, 0), (-10, 22, 1), (11, 20, 1), (-5, 28, 2), (6, 26, 2), (0, 32, 3)]
    for i, (dx, l, k) in enumerate(L):
        w = math.sin(a - i * .5) * 1.6 + o['swing'] * .8
        pts = [(x + dx * .75, y - 4), (x + dx * 1.05, y + l * .35), (x + dx * .85 + w * .6, y + l * .7), (x + dx * .5 + w * 1.6, y + l)]
        t.tube(pts, 5.2, .7, BEARD[k // 2:4 + k // 2 + (k > 1)], bias=.05)
        t.line(spline([(px - 1, py + 1) for px, py in pts[:3]], 6, False), BEARD[min(5, 3 + k // 2)])
    for i in range(7):
        t.dots([(x - 12 + i * 4, y + 6 + rnd(i, 5) * 9)], MOSS[4])


def face(t, x, y, o):
    """Rosto: placa da testa com chifres, sobrancelhas de musgo, olhos fundos e monóculo de latão."""
    dz, fu = o['dizzy'], o['fury']
    # Casco da cabeça.
    for hx, hy, dx in ((-17, -13, -7), (18, -12, 7), (0, -18, 0)):
        t.blob([(x + hx - 4, y + hy + 5), (x + hx + dx, y + hy - (10 if dx else 9)), (x + hx + 4, y + hy + 5)], IVORY, 3)
    m = t.blob(spline([(x - 24, y + 3), (x - 22, y - 10), (x - 11, y - 17), (x, y - 19), (x + 12, y - 17), (x + 22, y - 9), (x + 24, y + 4), (x + 17, y + 13), (x, y + 17), (x - 17, y + 13)], 6), CLAY, 13, bias=.05)
    # Placas da casca: vincos e pintas.
    for sx in (-1, 1):
        t.line(spline([(x + 3 * sx, y - 17), (x + 5 * sx, y - 11), (x + 3 * sx, y - 5)], 5, False), CLAY[2], m)
        t.line(spline([(x + 21 * sx, y + 2), (x + 16 * sx, y + 8), (x + 9 * sx, y + 9)], 5, False), CLAY[2], m)
        t.dots([(x + 19 * sx, y - 4), (x + 20 * sx, y - 1), (x + 9 * sx, y - 14), (x + 12 * sx, y - 13)], CLAY[6 if sx < 0 else 5])
    t.line([(x - 2, y - 15), (x + 1, y - 15)], CLAY[6], m)
    # Olhos: órbita escura, globo e pupila; pálpebra pesada de quem lê há séculos.
    for i, sx in enumerate((-1, 1)):
        ex, ey = round(x + 10 * sx + o['eyex']), math.floor(y - 3 + o['eye'] * .5 + .5)
        r = 7
        t.flat(place([(math.cos(q) * (r + 1), math.sin(q) * r) for q in np.arange(0, 6.28, .35)], ex, ey), CLAY[0], None)
        eye = ramp('b86a2c f2b84c ffe48e fffbe0') if not fu else ramp('9a1c30 ea4030 ff9a4a ffe8a0')
        g = t.blob(place([(math.cos(q) * 5.6, math.sin(q) * 5.4) for q in np.arange(0, 6.28, .4)], ex, ey), eye, 5, bias=.1)
        if dz:
            t.line([(ex - 3, ey - 3), (ex + 3, ey + 3)], INK, g); t.line([(ex + 3, ey - 3), (ex - 3, ey + 3)], INK, g)
        else:
            px, py = ex - 1.5, ey + 1 + o['look']
            t.flat([(px - 1.6, py - 3), (px + 1.6, py - 3), (px + 1.6, py + 3), (px - 1.6, py + 3)], INK)
            t.dots([(px - 1, py - 2), (px, py - 2), (px - 1, py - 1), (px + 3, py + 2)], (255, 255, 255))
        lid = 3.4 + o['lid'] * 1.4 + .8 * fu
        for yy in range(-7, 8):
            for xx in range(-7, 8):
                if xx * xx + yy * yy * 1.05 < 42 and yy < -6 + lid + (xx * sx * (-.55 if fu else .2 if dz else -.32)):
                    t.set(ex + xx, ey + yy, CLAY[4 if xx * 1 < 1 else 3])
                    if yy + 1 >= -6 + lid + (xx * sx * (-.55 if fu else .2 if dz else -.32)):
                        t.set(ex + xx, ey + yy + 1, INK)
        if o['lid'] > 3 and not dz:
            t.line([(ex - 5, ey + 1), (ex - 2, ey + 3), (ex + 2, ey + 3), (ex + 5, ey + 1)], INK)
        # Sobrancelha de alga.
        tilt = -4.5 if fu else (2.5 if dz else -2.2) + o['eye'] * .2
        by = ey - 8 - (0 if fu else 1)
        t.tube([(ex - 6 * sx, by - tilt * (.8 if tilt < 0 else .4)), (ex, by - 1), (ex + 8 * sx, by + tilt), (ex + 12 * sx, by + tilt + 4)], 2.6, .8, BEARD[1:], bias=.12)
        if i == 1:                                       # monóculo com correntinha
            for q in np.arange(0, 6.28, .09):
                a, b = math.cos(q), math.sin(q)
                t.set(ex + a * 8.4, ey + b * 8.2, INK)
                t.set(ex + a * 7.4, ey + b * 7.2, GOLD[4 if a + b < .1 else 3])
            for k in range(9):
                t.set(ex + 8 + math.sin(k * .5) * 2, ey + 4 + k * 1.6, GOLD[3 if k % 2 else 1])
    # Bigode: duas mechas que se abrem, e as peças da boca mexendo por baixo.
    mo = o['mouth']
    for sx in (-1, 1):
        t.tube([(x + 3 * sx, y + 11 + mo), (x + 5 * sx, y + 16 + mo)], 2.4, 1.6, CLAW)
    for sx in (-1, 1):
        t.tube([(x + 1 * sx, y + 7), (x + 9 * sx, y + 9), (x + 17 * sx, y + 13 - mo), (x + 23 * sx, y + 10 - mo * 2)], 3.6, .8, BEARD[1:], bias=.14)
    t.dots([(x - 1, y + 5), (x, y + 5), (x - 1, y + 4), (x, y + 4), (x + 1, y + 4)], CLAY[6])


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, OX, OY)
    b = o['bob']
    if o['sleep']:
        return asleep(t, o)
    st, sd = o['step'], o['stride']

    def foot(i, fx, fy):
        p = (st + i / 3) % 1
        return fx + math.cos(p * 6.283) * 5 * sd, fy - max(0, math.sin(p * 6.283)) * 5 * sd

    def legs(L, far, i0):
        for i, (x, y, kx, ky, fx, fy) in enumerate(L):
            ox = fx
            fx, fy = foot(i + i0, fx, fy)
            leg(t, x, y + b, kx + (fx - ox) * .4, ky + b, fx, fy, far)
    # Patas do lado de lá, arqueadas atrás da concha.
    legs(((150, 104, 172, 92, 180, 122), (146, 108, 166, 100, 174, 131)), True, 0)
    # Ventre à sombra da concha.
    t.blob(spline([(52, 112 + b), (70, 104 + b), (120, 102 + b), (154, 106 + b), (146, 122 + b), (110, 130 + b), (68, 128 + b)], 6), BACKC, 9)
    shell(t, o)
    x, y = WH[0][0] + o['tx'], WH[0][1] + o['ty'] + b
    # Patas da frente.
    legs(((146, 122, 160, 107, 169, 141), (124, 126, 139, 113, 146, 148), (62, 118, 40, 118, 33, 141), (102, 128, 111, 118, 115, 151)), False, 1.5)
    hx, hy = 62, 99 + b + round(o['eye'] * .5)
    for s in (1, -1):
        antenna(t, hx - 4 + 7 * s, hy - 14, o['ant'] + (.1 if s < 0 else 0), s)
    # Braço menor, com o tomo na pinça.
    sx, sy, sa, sg = o['small']
    t.tube([(80, 112 + b), ((80 + sx) / 2 + 2, max(sy, 112) + 5 + b), (sx + 1, sy + b)], 5.4, 5, CLAY)
    q = place([(29, -3)], sx, sy + b, -sa)[0]
    if not o['dizzy']:
        tome(t, q[0] + 3, q[1], -sa * .5 + 8, o)
    claw(t, sx, sy + b, sa, sg, .64, right=True)
    # Braço grande, atrás da barba.
    gx, gy, ga, gg = o['big']
    t.tube([(50, 112 + b), ((50 + gx) / 2 + 5, max(gy, 110) + 6 + b), (gx + 2, gy + b)], 7, 6.4, CLAY)
    beard(t, hx, hy + 14, o)
    face(t, hx, hy, o)
    claw(t, gx, gy + b, ga, gg, .98)
    t.blob(place([(-3, -9), (2, -10), (3, 9), (-2, 9)], gx + 3, gy + b, ga), GOLD, 4)
    return t.image()


def asleep(t, o):
    # Recolhido: a concha pousa no chão, a pinça grande fecha a porta e a barba escapa por baixo.
    o = {**o, 'ty': 20, 'bob': 0}
    for x, y, fx in ((132, 134, 146), (112, 138, 116), (152, 128, 166)):
        t.tube([(x, y), (fx, 146)], 4, 2, CLAW)
    shell(t, o)
    x, y = WH[0][0], WH[0][1] + 20
    chain(t, (x - 47, y + 10), (x + 4, y + 30), 6, 7)
    chain(t, (x + 4, y + 30), (x + 49, y + 9), 7, 7)
    beard(t, 86, 124, {**o, 'ant': o['swing'] * .1})
    claw(t, 92, 130 + (1 if o['mouth'] else 0), 6, 0, .98)
    return t.image()


def mix(a, b, k):
    k = k * k * (3 - 2 * k)
    out = {}
    for key, v in {**REST, **a}.items():
        w = {**REST, **b}[key]
        out[key] = tuple(p + (q - p) * k for p, q in zip(v, w)) if isinstance(v, tuple) else (w if key in ('sleep', 'glow', 'fury', 'mouth') and k > .5 else v if key in ('sleep', 'glow', 'fury', 'mouth') else v + (w - v) * k)
    out['bob'], out['ty'] = round(out['bob']), round(out['ty'])
    return out


def loop(n, **base):
    """Respiração: corpo, olhos, antenas, lampiões e boca em fases diferentes, em ciclo fechado."""
    out = []
    for i in range(n):
        a = i / n * 2 * math.pi
        big = base.get('big', REST['big'])
        small = base.get('small', REST['small'])
        out.append({**base, 'bob': round(1.2 * math.sin(a)) + base.get('bob', 0), 'eye': base.get('eye', 0) + round(1.3 * math.sin(a - .9)), 'ant': i / n, 'swing': math.sin(a - .6) * .8,
                    'mouth': 1 if i % 4 < 2 else 0, 'big': (big[0], big[1] + math.sin(a - .5) * 1.2, big[2] + math.sin(a - .4) * 2, big[3] + 4 * math.sin(a - 1)),
                    'small': (small[0], small[1] + math.sin(a + 1) * 1.2, small[2], small[3] + 5 * math.sin(a * 2)), 'lid': 6 if (i == n - 2 and not base.get('fury') and not base.get('dizzy')) else base.get('lid', 0)})
    return out


RAISE = dict(big=(34, 98, 52, 40), bob=-2, eye=-2, small=(93, 115, 34, 20), swing=-1)
SNAP = dict(big=(28, 124, -14, 0), bob=3, eye=2, small=(92, 123, 2, 4), swing=1.6, look=1)
HEAVE = dict(big=(36, 92, 66, 22), bob=-7, eye=-3, small=(93, 110, 48, 26), swing=-1.6)
SLAM = dict(big=(27, 130, -4, 6), bob=6, eye=4, small=(92, 126, -12, 20), swing=2.2, look=1)
CAST = dict(big=(36, 94, 60, 44), bob=-3, eye=-3, small=(94, 108, 56, 30), glow=1)
HOLD = dict(big=(34, 104, 30, 30), bob=-1, eye=-2, small=(94, 110, 46, 20), glow=1)
DIZZY = dict(big=(36, 130, -12, 26), bob=5, dizzy=1, small=(92, 128, -20, 26), look=1)
FALL = dict(big=(34, 133, -8, 4), bob=10, dizzy=1, small=(92, 130, -24, 2), ty=0, lid=3)


def tween(*ks):
    return [mix(a, b, k) for a, b, n in ks for k in ((i + 1) / n for i in range(n))]


def clips():
    c = {}
    c['sleep'] = [dict(sleep=1, swing=math.sin(i / 6 * 6.283) * .5, mouth=1 if i in (2, 3) else 0) for i in range(6)]
    c['wake'] = [dict(sleep=1, swing=1.2), dict(sleep=1, swing=-1.2, mouth=1), dict(sleep=1, swing=1.4)] + tween((FALL, {}, 4), ({}, RAISE, 2), (RAISE, {}, 2))
    c['idle'] = loop(10)
    c['fury'] = loop(8, fury=1, big=(34, 112, 12, 28), small=(93, 115, 28, 24))
    c['walk'] = [dict(step=i / 8, stride=1, bob=round(-abs(math.sin(i / 8 * 6.283)) * 2), swing=math.sin(i / 8 * 6.283) * 1.3, ant=i / 8, big=(36, 116, 2, 16 + 6 * (i % 2)), mouth=i % 2) for i in range(8)]
    c['raise'] = tween(({}, RAISE, 4))
    c['snap'] = tween((RAISE, SNAP, 2)) + tween((SNAP, {**SNAP, 'bob': 1, 'big': (38, 120, -10, 4)}, 1))
    c['heave'] = tween(({}, HEAVE, 5)) + [{**HEAVE, 'swing': 1.6}, {**HEAVE, 'bob': -8}]
    c['slam'] = tween((HEAVE, SLAM, 2)) + tween((SLAM, {**SLAM, 'swing': -1.6, 'bob': 4}, 1), (SLAM, {}, 2))
    c['cast'] = tween(({}, {**RAISE, 'bob': 2}, 2), (RAISE, CAST, 3))
    c['casting'] = loop(8, **HOLD)
    c['release'] = tween((HOLD, CAST, 2), (CAST, {**SNAP, 'glow': 1}, 2), ({**SNAP, 'glow': 1}, HOLD, 2))
    c['stagger'] = [{**d, 'eyex': round(2 * math.sin(i))} for i, d in enumerate(loop(6, **DIZZY))]
    c['hurt'] = [dict(bob=3, big=(38, 120, -20, 34), eye=5, eyex=5, lid=5, swing=2)]
    c['dying'] = tween((DIZZY, RAISE, 2), ({**RAISE, 'dizzy': 1}, FALL, 4)) + [FALL]
    return c


ESCALA = .54


def menor(im, k=ESCALA):
    """Folha menor sem borrar: cada ponto novo recebe a cor que domina a área que ele cobre, e o contorno é refeito."""
    a = np.asarray(im)
    n = 8
    big = np.asarray(im.resize((im.width * n, im.height * n), 0))
    w, h = round(im.width * k), round(im.height * k)
    st = n / k
    out = np.zeros((h, w, 4), np.uint8)
    for y in range(h):
        for x in range(w):
            b = big[int(y * st):int((y + 1) * st), int(x * st):int((x + 1) * st)].reshape(-1, 4)
            on = b[b[:, 3] > 0]
            if len(on) * 2 < len(b):
                continue
            key = on[:, 0].astype(int) << 16 | on[:, 1].astype(int) << 8 | on[:, 2]
            v, c = np.unique(key, return_counts=True)
            ink = INK[0] << 16 | INK[1] << 8 | INK[2]
            q = c * np.where(v == ink, 1.25, 1.)          # o traço de tinta não pode sumir
            m = int(v[q.argmax()])
            out[y, x] = (m >> 16, m >> 8 & 255, m & 255, 255)
    solid = out[..., 3] > 0
    grosso = nd.binary_opening(np.pad(solid, 2), np.ones((3, 3)))[2:-2, 2:-2]
    rim = grosso & ~nd.binary_erosion(solid)     # antenas e ganchos finos guardam a cor
    lum = out[..., :3].astype(int).sum(-1)
    out[rim & (lum < 560)] = (*INK, 255)                 # borda firme; luzes claras (lampiões, espinhos) ficam
    return Image.fromarray(out)


def quadro(o):
    return menor(draw(o))


def build(path, meta):
    global W, H, AX, AY
    from concurrent.futures import ProcessPoolExecutor
    c = clips()
    poses = [o for k in c for o in c[k]]
    with ProcessPoolExecutor(6) as ex:
        ims = list(ex.map(quadro, poses, chunksize=4))
    W, H, AX, AY = (round(v * ESCALA) for v in (W, H, AX, AY))
    cols = 10
    s = Image.new('RGBA', (cols * W, -(-len(ims) // cols) * H))
    for i, im in enumerate(ims):
        s.paste(im, (i % cols * W, i // cols * H))
    # Paleta única do bicho: poucos tons, arquivo pequeno.
    q = s.convert('RGB').quantize(250, dither=0)
    a = np.asarray(s)[..., 3] > 0
    idx = np.where(a, np.asarray(q) + 1, 0).astype(np.uint8)
    out = Image.fromarray(idx, 'P')
    out.putpalette([0, 0, 0] + q.getpalette()[:750])
    out.save(path, transparency=0, optimize=True)
    i, table = 0, {}
    for k in c:
        table[k] = [i, len(c[k])]
        i += len(c[k])
    print(len(ims), 'quadros', os.path.getsize(path) // 1024, 'KB')
    print(dict(w=W, h=H, cols=cols, ax=AX, ay=AY, clips=table))


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    build(os.path.join(here, '../../dist/isometrico/assets/ermitao.png'), None)

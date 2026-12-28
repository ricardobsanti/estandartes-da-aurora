# Serpente-Fornalha: a serpente de fogo que guarda a mata contra quem a queima. O corpo é carvão em placas, com a brasa correndo nas
# rachaduras, e tem olhos ao longo do dorso: a luz de tudo o que ela comeu no escuro. Mesmo kit de pintura 2D dos outros.
#   python fornalha.py            → dist/isometrico/assets/fornalha.png
#   python fornalha.py prova.png  → folha de prova
import math, os, sys
import numpy as np
from PIL import Image
from pintura import *
import ermitao as kit

W, H, OX, OY = 300, 306, 146, 246            # a âncora é o chão, no centro da rosca
EK = .56
CARVAO = ramp('100e16 1c1a24 2e2a34 463e46 665a5c 92827a c4b4a0')
CINZA = ramp('24222a 3a383e 56545a 78767a 9c9a9a c0beba dedcd4')
BRASA = ramp('4a1016 8c2018 d2461c f68a2c ffc858 fff2b4')
FOGO = ramp('7c1a18 c43a1a f0782a ffbe4c fff0ae')
OSSO = ramp('6a4a3c a88860 dcc894 fff6d4')
GOELA = ramp('5a1014 a82c18 f0702a ffc45c')
sin, cos, pi = math.sin, math.cos, math.pi

REST = dict(R=1., hz=1., rot=0., flow=0., tail=0., neck1=(30, -16, 56), neck2=(36, -4, 96), neck3=(8, 6, 122), head=(-26, 14, 112), pitch=-4., gap=8., eyes=1., heat=.5, flame=1.,
            wave=0., ash=0., fury=0, dizzy=0, lid=0., bulge=-1., tongue=0., low=0.)


def path3(o):
    """O corpo da ponta da cauda até a nuca: (x, fundo, altura). A rosca dá quase duas voltas e o pescoço sai de dentro dela."""
    a, R, out = o['wave'] * 2 * pi, o['R'], []
    k = o['tail']
    tip = [(104 * R + 8 * sin(a), 38 + 6 * cos(a), 1 + 4 * max(0, sin(a))), (92 * R, 46, 2)]
    if k:                                                        # a cauda se ergue e varre
        g = -.5 + 2.9 * k
        tip = [(cos(g) * 128, sin(g) * 104, 34 * sin(min(1, k * 1.5) * pi)), (cos(g + .16) * 98, sin(g + .16) * 78, 22 * sin(min(1, k * 1.4) * pi))]
    out += tip
    a0, turns = .28 * pi + o['rot'], 1.72
    for i in range(23):
        u = i / 22
        w = a0 + u * turns * 2 * pi * .98
        r = (66 - 25 * u) * R + 1.6 * sin(a + u * 9)
        out.append((cos(w) * r, sin(w) * r, (3 + 27 * u ** 1.3) * o['hz']))
    s = 1 - o['low']
    for n in ('neck1', 'neck2', 'neck3', 'head'):
        x, y, z = o[n]
        out.append((x, y, z * s + (30 if n != 'neck1' else 26) * o['low'] * .6))
    p = np.array(out, float)
    i = np.arange(len(p))
    f = np.linspace(0, len(p) - 1, 520)
    q = []
    for v in f:                                                  # Catmull-Rom em três eixos
        j = min(int(v), len(p) - 2)
        t = v - j
        A, B, C, D = p[max(0, j - 1)], p[j], p[j + 1], p[min(len(p) - 1, j + 2)]
        q.append(.5 * (2 * B + (C - A) * t + (2 * A - 5 * B + 4 * C - D) * t * t + (3 * B - A - 3 * C + D) * t ** 3))
    q = np.array(q)
    d = np.concatenate([[0], np.cumsum(np.sqrt((np.diff(q, axis=0) ** 2).sum(1)))])
    g = np.arange(0, d[-1], 1.7)
    return np.stack([np.interp(g, d, q[:, c]) for c in range(3)], 1), g


def lingua(t, x, y, h, w, lean, seed, ph, T=FOGO):
    """Labareda pintada: três manchas uma dentro da outra, com a ponta que balança em ciclo fechado."""
    if h < 5:
        return
    a = ph * 2 * pi + seed * 2.1
    dx = lean + 4 * sin(a)
    h = h * (1 + .16 * sin(a * 2 + seed))
    for k, c in ((1, T[1]), (.72, T[2]), (.44, T[3]), (.22, T[4])):
        hh, ww = h * k, w * (k ** .6)
        t.flat(spline([(x - ww, y), (x - ww * .8, y - hh * .38), (x - ww * .1 + dx * k * .5 - 2 * cos(a), y - hh * .66), (x + dx * k, y - hh), (x + ww * .5 + dx * k * .4 + 1.6 * cos(a), y - hh * .55), (x + ww, y - hh * .22), (x + ww * .8, y + 2), (x, y + 4)], 5), c, FOGO[0] if k == 1 else None)


def pele(o, u, v, lit, r, s):
    """Placas de carvão em fileiras desencontradas; no vão entre elas passa a brasa, que pulsa ao longo do corpo."""
    C = CARVAO
    lon = math.asin(max(-1, min(1, u))) * 11 + 60                # escamas em losango, com a ponta para a cauda
    A, B = v / 13.5 + lon / 10.5, v / 13.5 - lon / 10.5
    fila, col = math.floor(A), math.floor(B)
    A, B = A - fila, B - col
    borda = min(A, 1 - A, B, 1 - B) * 9.4 + .25
    a = 1 - (A + B) / 2
    quente = o['heat'] * (.72 + .5 * sin(v * .045 - o['flow'] * 2 * pi)) + .22 * (rnd(fila, col, 3) - .5)
    if o['bulge'] >= 0:
        quente += 1.3 * math.exp(-((v - o['bulge']) / 26) ** 2)
    quente *= 1 - o['ash']
    k = .7 + lit * 4.5 + (rnd(fila, col) - .5) * 1.1
    if borda < 1.25 and abs(u) < .93:
        if quente > .16:
            return BRASA[max(0, min(5, int(.3 + quente * 3.5 + (lit - .5) * .9)))]
        k -= 1.4
    elif borda < 2.5 and quente > .62 and abs(u) < .9:
        return BRASA[1 if quente > .85 else 0]
    elif a > .62 and borda > 2.2 and lit > .62:
        k += 1
    if u * o['_lado'] > .74 and quente > .3:                     # a barriga reflete a brasa do chão
        return BRASA[0 if lit < .5 else 1]
    c = np.array(C[max(0, min(6, int(k)))], float)
    if o['ash']:
        c = c * (1 - o['ash']) + np.array(CINZA[max(0, min(6, int(k + 1)))], float) * o['ash']
    return tuple(int(q) for q in c)


def olho(t, x, y, r, ab, o, M=None, ang=0.):
    """Olho do dorso: pálpebra de carvão, íris acesa e fenda."""
    if ab < .12:
        t.line(place([(-r, 0), (0, 1.4), (r, 0)], x, y, ang), BRASA[2 if o['heat'] > .3 else 1], M)
        return
    ry = r * .86 * ab
    t.flat(place([(cos(e) * (r + 1.6), sin(e) * (ry + 1.5)) for e in np.arange(0, 6.28, .4)], x, y, ang), CARVAO[0])
    T = ramp('b8341c ff8a2c ffd860 fffbd0') if o['fury'] else ramp('b8641c f0a83c ffe48a fffbe0')
    t.blob(place([(cos(e) * r, sin(e) * ry) for e in np.arange(0, 6.28, .4)], x, y, ang), T, r * .9, ink=None, bias=.2)
    if o['dizzy']:
        t.line([(x - 2, y - 2), (x + 2, y + 2)], INK)
        t.line([(x + 2, y - 2), (x - 2, y + 2)], INK)
        return
    t.flat([(x - 1.2, y - ry + 1), (x + .8, y - ry + 1), (x + .8, y + ry - .6), (x - 1.2, y + ry - .6)], INK)
    t.dots([(x - r * .5, y - ry * .5), (x - r * .5 + 1, y - ry * .5)], (255, 255, 255))


def corpo(t, o):
    q, s = path3(o)
    n, L = len(q), s[-1]
    p = np.stack([q[:, 0], q[:, 1] * .47 - q[:, 2]], 1)
    d = np.gradient(p, axis=0)
    ln = np.hypot(d[:, 0], d[:, 1]) + 1e-6
    nx, ny = -d[:, 1] / ln, d[:, 0] / ln
    de = L - s                                                   # distância até a cabeça: as marcas não escorregam
    r = np.minimum(2.4 + s * .118, 15.5) - 3.2 * np.clip((90 - de) / 60, 0, 1)
    if o['bulge'] >= 0:
        r = r + 5 * np.exp(-((de - o['bulge']) / 20) ** 2)
    # Crina de fogo: nasce no dorso do pescoço, atrás do corpo.
    ph = o['wave']
    if o['flame'] > .05:
        for j, i in enumerate(range(n - 4, max(0, n - 90), -8)):
            e = j / 11
            h = (15 + 25 * sin(min(1, .25 + e) * pi * .8)) * o['flame'] * (1 - o['low'] * .5) * (.8 + .4 * rnd(j, 5))
            lingua(t, p[i][0] + 9, p[i][1] - 1, h, 11, 9 + 5 * rnd(j, 2), j, ph)
        for j, i in enumerate(range(60, n - 96, 23)):            # e brota rala das placas da rosca
            if rnd(j, 11) > .34:
                lingua(t, p[i][0], p[i][1] - r[i] * .6, (9 + 13 * rnd(j, 7)) * o['flame'], 6.4, 3, j + 20, ph)
    ys, xs = np.mgrid[0:t.h, 0:t.w]
    X, Y = xs - t.ox, ys - t.oy
    best = np.full((t.h, t.w), -9e9)
    idx = np.full((t.h, t.w), -1)
    for i in range(n):
        x0, x1 = int(max(0, p[i][0] - r[i] - 1 + t.ox)), int(min(t.w, p[i][0] + r[i] + 2 + t.ox))
        y0, y1 = int(max(0, p[i][1] - r[i] - 1 + t.oy)), int(min(t.h, p[i][1] + r[i] + 2 + t.oy))
        if x1 <= x0 or y1 <= y0:
            continue
        a, b = X[y0:y1, x0:x1] - p[i][0], Y[y0:y1, x0:x1] - p[i][1]
        e = a * a + b * b
        key = np.where(e <= r[i] ** 2, q[i][1] + q[i][2] * .5 + 1.5 * np.sqrt(np.maximum(0, r[i] ** 2 - e)), -9e9)
        w = key > best[y0:y1, x0:x1]
        best[y0:y1, x0:x1][w] = key[w]
        idx[y0:y1, x0:x1][w] = i
    M = idx >= 0
    t.ink(M)
    yy, xx = np.nonzero(M)
    for y, x in zip(yy, xx):
        i = idx[y, x]
        a, b = (X[y, x] - p[i][0]) / r[i], (Y[y, x] - p[i][1]) / r[i]
        u = a * nx[i] + b * ny[i]
        z = math.sqrt(max(0, 1 - min(1, a * a + b * b)))
        lit = max(0, min(1, .16 + z * .5 - a * .22 - b * .42))
        o['_lado'] = 1 if ny[i] > 0 else -1
        t.rgb[y, x] = pele(o, u, de[i], lit, r[i], i)
        t.a[y, x] = True
    # Linha escura onde uma volta passa por cima da outra.
    for ax in (0, 1):
        dif = np.abs(np.diff(idx, axis=ax)) > 16
        A = [slice(None), slice(None)]
        A[ax] = slice(0, -1)
        B = [slice(None), slice(None)]
        B[ax] = slice(1, None)
        v = dif & M[tuple(A)] & M[tuple(B)]
        lo = v & (best[tuple(A)] < best[tuple(B)])
        hi = v & ~lo
        t.rgb[tuple(A)][lo] = INK
        t.rgb[tuple(B)][hi] = INK
    # Olhos do dorso: um a cada palmo, só onde a volta aparece de frente.
    N = int((L - 120) / 37)
    for j in range(N):
        i = int(np.argmin(np.abs(de - (46 + j * 37))))
        ab = max(0, min(1, o['eyes'] * 1.0 * N - j * (o['eyes'] < 1)))
        up = -.18 * r[i]
        x, y = p[i][0], p[i][1] + up
        px, py = int(round(x)) + t.ox, int(round(y)) + t.oy
        if 0 <= px < t.w and 0 <= py < t.h and abs(idx[py, px] - i) < 9 and r[i] > 9:
            pisca = .15 if o['eyes'] >= 1 and (int(o['wave'] * 10) + j * 3) % 10 == 0 and not o['fury'] else 1
            olho(t, x, y, 5.6 if j % 3 else 6.6, ab * pisca, o, M)
    return p


def cabeca(t, o):
    hx, hy, hz = o['head']
    s = 1 - o['low']
    X, Y = hx, hy * .47 - (hz * s + 18 * o['low'])
    G = 1.14
    pit = o['pitch']
    L = lambda pts, d=0.: place([(-a, -b) for a, b in pts], X, Y, pit + d, G)
    gap, piv = o['gap'], (-10, -5)

    def J(pts):
        g = math.radians(-gap)
        c, q = cos(g), sin(g)
        return L([(piv[0] + (a - piv[0]) * c - (b - piv[1]) * q, piv[1] + (a - piv[0]) * q + (b - piv[1]) * c) for a, b in pts])
    tom = lambda T: [tuple(int(a * (1 - o['ash']) + b * o['ash']) for a, b in zip(c, d)) for c, d in zip(T, CINZA)]
    C = tom(CARVAO)
    f = o['flame']
    if f > .05:                                                  # coroa de labaredas
        for j, (a, b, h, w, q) in enumerate(((-26, 6, 34, 11, 20), (-20, 14, 44, 13, 16), (-9, 18, 38, 11, 12), (2, 18, 24, 8, 8), (-30, -4, 24, 9, 18))):
            x, y = L([(a, b)])[0]
            lingua(t, x, y, h * f, w, q, j + 40, o['wave'])
    if gap > 5:                                                  # a garganta acesa
        t.flat(np.concatenate([L([(-10, -4), (10, -4), (30, -4), (42, -3)]), J([(38, -7), (14, -9), (-10, -9)])]), GOELA[0], INK)
        t.flat(np.concatenate([L([(-8, -4), (12, -4), (26, -4)]), J([(24, -8), (0, -8)])]), GOELA[1])
        t.flat(np.concatenate([L([(-8, -4), (8, -4)]), J([(8, -7), (-8, -7)])]), GOELA[2])
        if gap > 24:
            t.flat(np.concatenate([L([(-8, -5), (0, -5)]), J([(0, -6), (-8, -6)])]), GOELA[3])
            for k, (a, b, c) in enumerate(((-2, 24, 2), (2, 15, 3))):                 # o clarão que vem lá de dentro
                m = np.concatenate([L([(-8, -5), (a + b, -4.5)]), J([(a + b * .8, -7), (-8, -6)])])
                t.flat(m, GOELA[c])
    if o['tongue'] > .1:
        k = o['tongue']
        g = J([(14, -6), (30 + 10 * k, -3), (42 + 22 * k, -8 + 4 * sin(o['wave'] * 12.566)), (54 + 26 * k, -5)])
        t.line(spline(g, 5, False), FOGO[2])
        t.line(spline(g, 5, False) + (0, 1), FOGO[3])
        e = J([(42 + 22 * k, -8), (54 + 24 * k, -14)])
        t.line(e, FOGO[2])
    # Mandíbula larga, de víbora.
    t.blob(spline(J([(-24, -3), (-6, -4), (18, -4), (34, -3), (44, -4), (45, -9), (30, -13), (8, -16), (-14, -14)]), 5), C[:6], 8, bias=-.02)
    t.line(spline(J([(-14, -11), (8, -12.6), (30, -10), (40, -7.4)]), 5, False), BRASA[2 if o['heat'] > .3 and not o['ash'] else 0])
    if gap > 5:
        for a, h in ((14, 5), (22, 4), (30, 5), (37, 6)):
            t.flat(J([(a - 1.8, -5), (a + 1.8, -5), (a + .8, h - 4)]), OSSO[2], INK)
    # Crânio: triângulo baixo, com sobrancelha de carvão e dois chifres queimados.
    for a, b, c, d, r in ((-14, 14, -40, 26, 5), (-20, 8, -46, 10, 4.4)):
        t.tube(L([(a, b), ((a + c) / 2, (b + d) / 2 + 3), (c, d + 5)]), r, 1, C[1:6])
    t.blob(spline(L([(-30, -6), (-31, 6), (-20, 16), (-4, 20), (12, 17), (28, 11), (43, 7), (50, 2), (47, -4), (30, -4.5), (8, -5), (-14, -7)]), 6), C[:6], 14, bias=.0)
    if o['heat'] > .3 and not o['ash']:                          # brasa do beiço, da testa e das placas da cabeça
        for k, g in enumerate(([(-6, -3), (10, -2), (30, -1.6), (44, -.6)], [(-30, 3), (-20, 2), (-12, 4)], [(-16, 17), (-6, 13), (6, 16.5)], [(18, 13), (28, 8), (40, 6)])):
            t.line(spline(L(g), 5, False), BRASA[2 if k else 1])
    Q = BRASA[3 if o['heat'] > .55 else 2] if not o['ash'] and o['heat'] > .16 else C[0]
    for g in ([(-24, 8), (-14, 6), (-10, 12), (0, 14)], [(-28, -1), (-18, 0), (-14, 6)], [(20, 11), (26, 6), (36, 5)], [(-2, 19), (0, 14), (8, 12)], [(26, 6), (24, 0)]):
        t.line(L(g), Q)
    if gap > 5:
        for a, h, w in ((40, 15, 3), (30, 6, 1.9), (22, 5, 1.8), (14, 5, 1.8)):
            t.flat(L([(a - w, -3), (a + w, -3), (a + 2.4 if a == 40 else a, -3 - h)]), OSSO[3 if a == 40 else 2], INK)
    t.line(spline(L([(-12, -5), (8, -4), (30, -3.8), (48, -3)]), 6, False), INK)
    x, y = L([(42, 3)])[0]
    t.dots([(x, y), (x + 1, y)], INK)
    x, y = L([(9, 7)])[0]
    if o['lid'] >= 1:
        t.flat(place([(cos(e) * 8, sin(e) * 6) for e in np.arange(0, 6.28, .35)], x, y, pit), C[0])
        t.line(L([(1, 6), (9, 4.4), (17, 7)]), BRASA[3 if o['heat'] > .2 else 1] if not o['ash'] else C[3])
    else:
        olho(t, round(x), round(y), 7.4, 1 - o['lid'] * .7, {**o, 'ash': 0})
    t.tube(L([(-4, 16), (8, 15 - 2 * o['fury']), (21, 9.4 - 2 * o['fury'])]), 3.4, 1.6, C[2:], bias=.08)


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, OX, OY)
    corpo(t, o)
    cabeca(t, o)
    return t.image()


def mix(a, b, k):
    k = k * k * (3 - 2 * k)
    A, B, out = {**REST, **a}, {**REST, **b}, {}
    for key, v in A.items():
        w = B[key]
        out[key] = tuple(p + (q - p) * k for p, q in zip(v, w)) if isinstance(v, tuple) else (w if k > .5 else v) if key in ('fury', 'dizzy') else v + (w - v) * k
    return out


def tween(*ks):
    return [mix(a, b, k) for a, b, n in ks for k in ((i + 1) / n for i in range(n))]


def loop(n, amp=1., **base):
    """Balanço de cobra: a cabeça vai de lado, o pescoço atrasa, a rosca desliza e o fogo fecha o ciclo."""
    B, out = {**REST, **base}, []
    add = lambda p, x, y, z: (p[0] + x, p[1] + y, p[2] + z)
    for i in range(n):
        a = i / n * 2 * pi
        out.append({**base, 'wave': i / n, 'flow': i / n, 'rot': B['rot'] + .05 * amp * sin(a), 'head': add(B['head'], 6 * amp * sin(a), 0, 3 * amp * sin(2 * a - .8)), 'neck3': add(B['neck3'], 5 * amp * sin(a - .5), 0, 2 * amp * sin(2 * a - 1)),
                    'neck2': add(B['neck2'], 3 * amp * sin(a - 1.1), 0, 0), 'pitch': B['pitch'] + 3 * amp * sin(a - .9), 'gap': B['gap'] + 3 * sin(a), 'heat': B['heat'] + .08 * sin(a), 'tongue': B['tongue'] or max(0, sin(a * 2 - .6)) * (1 if i < n / 2 else 0)})
    return out


SLEEP = dict(R=.94, neck1=(20, -18, 40), neck2=(34, 8, 46), neck3=(14, 26, 48), head=(-20, 34, 47), pitch=-3, gap=0, eyes=0., heat=.12, flame=0., lid=1.)
RAISE = dict(neck1=(34, -18, 58), neck2=(58, -8, 92), neck3=(44, 0, 128), head=(10, 8, 134), pitch=16, gap=40, heat=.8, flame=1.35)
LUNGE = dict(neck1=(18, -8, 60), neck2=(0, 6, 88), neck3=(-34, 18, 78), head=(-76, 28, 52), pitch=-20, gap=54, heat=.9, flame=1.2)
BITE = dict(LUNGE, gap=4, head=(-80, 30, 44), pitch=-26)
SINK = dict(R=.8, hz=.45, low=.86, neck1=(20, -8, 30), neck2=(24, 6, 30), neck3=(8, 18, 28), head=(-20, 26, 24), pitch=-8, gap=4, heat=1.2, flame=1.6, eyes=1)
TAIL0 = dict(tail=.08, neck3=(16, 0, 116), head=(-14, 10, 116), rot=-.3, heat=.7)
TAIL1 = dict(tail=1., neck3=(-6, 6, 112), head=(-40, 14, 102), rot=.5, heat=.9, flame=1.3)
OPEN = dict(neck2=(34, -6, 102), neck3=(18, 2, 132), head=(-16, 10, 130), pitch=8, gap=6, heat=.95, flame=1.1, lid=0)
CAST = dict(neck1=(26, -18, 58), neck2=(44, -8, 98), neck3=(26, 0, 136), head=(-8, 8, 144), pitch=26, gap=30, heat=1.1, flame=1.7)
FLASH = dict(neck2=(24, 0, 92), neck3=(-8, 8, 108), head=(-46, 16, 98), pitch=-10, gap=48, heat=1.2, flame=1.8)
MAW = dict(neck1=(34, -18, 56), neck2=(54, -10, 88), neck3=(38, 0, 116), head=(2, 8, 116), pitch=4, gap=64, heat=.35, flame=.55)
GULP = dict(neck2=(40, -4, 96), neck3=(18, 4, 124), head=(-14, 12, 128), pitch=12, gap=2, heat=.6, flame=1.2)
DIZZY = dict(neck1=(26, -8, 46), neck2=(34, 8, 72), neck3=(4, 20, 78), head=(-30, 28, 60), pitch=-24, gap=22, heat=.25, flame=.4, dizzy=1)
HURT = dict(neck2=(50, -8, 92), neck3=(38, 0, 118), head=(12, 8, 114), pitch=22, gap=34, heat=.9, flame=.8, eyes=.4, lid=.8)
FALL = dict(neck1=(20, -4, 34), neck2=(8, 16, 40), neck3=(-24, 34, 30), head=(-58, 44, 14), pitch=-10, gap=10, heat=0, flame=0, eyes=0., lid=1., ash=1.)


def clips():
    c = {}
    c['sleep'] = [dict(SLEEP, wave=i / 8, flow=i / 8, R=.94 + .012 * sin(i / 8 * 6.283), heat=.16 + .12 * sin(i / 8 * 6.283)) for i in range(8)]
    c['wake'] = tween((SLEEP, dict(SLEEP, heat=.7, eyes=.5, lid=0, flame=.2), 4), (dict(SLEEP, heat=.7, eyes=.5, lid=0, flame=.2), RAISE, 5), (RAISE, {}, 3))
    c['idle'] = loop(12)
    c['fury'] = loop(10, 1.5, fury=1, heat=1.05, flame=1.7, gap=20, head=(-30, 14, 108), pitch=-8)
    c['sink'] = tween(({}, dict(OPEN, flame=1.5), 2), (dict(OPEN, flame=1.5), SINK, 4))
    c['raise'] = tween(({}, RAISE, 5))
    c['strike'] = tween((RAISE, LUNGE, 2), (LUNGE, BITE, 1), (BITE, {}, 4))
    c['tail'] = tween(({}, TAIL0, 2), (TAIL0, TAIL1, 5)) + [dict(TAIL1, tail=1.)] + tween((dict(TAIL1, tail=0.), {}, 2))
    c['open'] = [mix({}, dict(OPEN, eyes=e), k) for k, e in ((.35, .1), (.7, .3), (1, .5), (1, .75), (1, 1))]
    c['gaze'] = loop(8, .6, **OPEN)
    c['cast'] = tween(({}, CAST, 5))
    c['casting'] = loop(8, .8, **CAST)
    c['release'] = tween((CAST, FLASH, 3)) + [dict(FLASH, gap=42, wave=.4), dict(FLASH, gap=46, wave=.7)] + tween((FLASH, {}, 3))
    c['inhale'] = tween(({}, MAW, 5))
    c['maw'] = loop(8, .7, **MAW)
    c['gulp'] = [mix(MAW, GULP, .6), GULP] + [dict(GULP, bulge=b, heat=.6 + .05 * i, wave=i / 8) for i, b in enumerate((16, 60, 110, 170, 240, 320))] + [mix(GULP, {}, .6)]
    c['stagger'] = loop(8, 1.2, **DIZZY)
    c['hurt'] = [HURT]
    c['dying'] = tween((DIZZY, dict(RAISE, flame=.9, heat=1.2), 3), (dict(RAISE, flame=.9, heat=1.2), dict(FALL, ash=.5, heat=.5), 4), (dict(FALL, ash=.5, heat=.5), FALL, 3))
    for k in c:                                                  # o fogo nunca para entre um quadro e outro
        for i, q in enumerate(c[k]):
            if 'wave' not in q or not q['wave']:
                q['wave'] = (i * .17) % 1
    return c


def quadro(o):
    return kit.menor(draw(o), EK)


def testa(o):
    """Alto da cabeça no quadro reduzido, para a luz e para a marca de alvo."""
    o = {**REST, **o}
    x, y, z = o['head']
    return [round((OX + x) * EK), round((OY + y * .47 - z * (1 - o['low'])) * EK)]


def build(path, c, cols=12):
    from concurrent.futures import ProcessPoolExecutor
    poses = [o for k in c for o in c[k]]
    with ProcessPoolExecutor(6) as ex:
        ims = list(ex.map(quadro, poses, chunksize=4))
    w, h = ims[0].size
    s = Image.new('RGBA', (cols * w, -(-len(ims) // cols) * h))
    for i, im in enumerate(ims):
        s.paste(im, (i % cols * w, i // cols * h))
        b = im.getchannel('A').getbbox()
        if b[0] == 0 or b[1] == 0 or b[2] == w or b[3] == h:
            print('encosta na borda:', i, b)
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
    print(len(ims), 'quadros', os.path.getsize(path) // 1024, 'KB', 'âncora', round(OX * EK), round(OY * EK))
    print(str(dict(w=w, h=h, cols=cols, clips=table)).replace("'", ''))
    print('testa:', str([testa(o) for o in poses]).replace(' ', ''))


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    if len(sys.argv) > 1:
        from concurrent.futures import ProcessPoolExecutor
        L = [SLEEP, {}, RAISE, LUNGE, BITE, SINK, dict(TAIL1, tail=.55), OPEN, CAST, FLASH, MAW, dict(GULP, bulge=60), DIZZY, HURT, FALL, dict(fury=1, heat=1.05, flame=1.7, gap=20)]
        with ProcessPoolExecutor(6) as ex:
            ims = list(ex.map(quadro, [dict(o, wave=.3 + .1 * i % 1) for i, o in enumerate(L)]))
        w, h = ims[0].size
        f = Image.new('RGBA', (w * 4, h * 4), (40, 34, 38, 255))
        for i, im in enumerate(ims):
            f.alpha_composite(im, (i % 4 * w, i // 4 * h))
        f.resize((f.width * 2, f.height * 2), 0).save(sys.argv[1])
    else:
        build(os.path.join(here, '../../dist/isometrico/assets/fornalha.png'), clips())

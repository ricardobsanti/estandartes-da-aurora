# Moreia-Lanterna: a moreia da cisterna que engoliu o lampião do faroleiro. Sai do poço de corpo erguido,
# com a luz pendurada na testa. Mesmo kit de pintura 2D do Ermitão; cada quadro é repintado.
import math, os, sys
import numpy as np
from PIL import Image
from pintura import *
import ermitao as kit

W, H, AX, AY = 250, 250, 128, 224      # a âncora é a linha d'água, no centro do corpo
OX, OY = 30, 34
LW, LH, LX = 550, 300, 330              # folha do bote: o corpo atravessa a bacia por cima da mureta

SKIN = ramp('2a1a2c 57302f 8a5230 bd8038 e2ab4c f6d27a fff0b4')
BELLY = ramp('5c4250 927058 c8a878 ecd9a4 fff8dc')
SPOT = ramp('1e1428 38202e 552f30 70422f')
FIN = ramp('241a3c 43265a 6e3468 a04a6c d2706e f4a880')
MOUTH = ramp('2c0f24 5a1c38 96344a cc5c5e')
IVORY, GOLD, IRON = kit.IVORY, kit.GOLD, kit.IRON

REST = dict(base=(128, 214), mid=(150, 150), neck=(136, 92), head=(98, 74), pitch=-6., gap=12., stalk=0., light=0, fury=0, dizzy=0, lid=0,
            sink=0., wave=0., fin=0., eyex=0, puff=0.)


def resample(p, n=None, step=1.45):
    """Pontos à mesma distância uns dos outros ao longo da curva."""
    p = np.asarray(p, float)
    s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    q = np.linspace(0, s[-1], n or max(2, int(s[-1] / step)))
    return np.stack([np.interp(q, s, p[:, 0]), np.interp(q, s, p[:, 1])], 1)


def path(o):
    if 'way' in o:
        return resample(spline(o['way'], 26, False))
    a = o['wave'] * 6.283
    bx, by = o['base']
    mx, my = o['mid']
    nx, ny = o['neck']
    hx, hy = o['head']
    p = spline([(bx - 4, by + 40), (bx, by), (mx + math.sin(a) * 2.4, my), (nx + math.sin(a - 1.1) * 2, ny + math.cos(a) * .8), (hx + 10, hy + 1), (hx, hy)], 26, False)
    return p


def body(t, o):
    """Corpo: cada ponto sabe onde está no dorso, e por isso as manchas acompanham o movimento."""
    p = path(o)
    n = len(p)
    d = np.gradient(p, axis=0)
    ln = np.hypot(d[:, 0], d[:, 1]) + 1e-6
    nx, ny = -d[:, 1] / ln, d[:, 0] / ln               # normal: positiva para a direita/dorso de quem sobe
    s = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    k = np.linspace(0, 1, n)
    long = 'way' in o
    if long:                                            # medido a partir da cabeça: o corpo sai do poço, não estica
        s = s - s[-1] + LREST
        k = np.clip(s / LREST, 0, 1)
    r = 21 - 5.5 * k + 3.5 * np.sin(np.clip((k - .62) / .3, 0, 1) * math.pi) + o['puff'] * 5 * np.exp(-((k - .7) / .12) ** 2)
    # Nadadeira do dorso: membrana com raios, atrás do corpo.
    a = o['wave'] * 6.283
    top = []
    for i in (range((n - 8) % 3, n - 8, 3) if long else range(int(n * .22), n - 8, 3)):
        e = max(0, (s[i] / LREST - .22) / .74) if long else (i - n * .22) / (n * .78 - 8)
        h = (6 + 15 * max(0, math.sin(min(1, e * 1.25) * math.pi * .86)) ** .8) * (1 + .16 * math.sin(a * 2 + (i - n + 130 if long else i) * .22)) * (1 + .35 * o['fin'])
        top.append((i, h))
    out = [(p[i][0] + nx[i] * (r[i] + h * (1 if j % 2 else .72)), p[i][1] + ny[i] * (r[i] + h * (1 if j % 2 else .72)) + h * .28) for j, (i, h) in enumerate(top)]
    inn = [(p[i][0] + nx[i] * (r[i] - 4), p[i][1] + ny[i] * (r[i] - 4)) for i, h in top]
    if out:
        m = t.blob(out + inn[::-1], FIN[1:], 9, bias=.02)
        for j in range(1, len(out), 2):
            t.line([inn[j], out[j]], FIN[4], m)
            t.line([(inn[j][0], inn[j][1] + 1), (out[j][0], out[j][1] + 1)], FIN[0], m)
    ys, xs = np.mgrid[0:t.h, 0:t.w]
    X, Y = xs - t.ox, ys - t.oy
    dist = np.full((t.h, t.w), 9e9)
    idx = np.zeros((t.h, t.w), int)
    for i in range(0, n):
        q = np.hypot(X - p[i][0], Y - p[i][1]) / r[i]
        w = q < dist
        dist[w] = q[w]
        idx[w] = i
    M = dist <= 1
    t.ink(M)
    yy, xx = np.nonzero(M)
    for y, x in zip(yy, xx):
        i = idx[y, x]
        px, py = X[y, x] - p[i][0], Y[y, x] - p[i][1]
        u = (px * nx[i] + py * ny[i]) / r[i]           # -1 garganta, +1 dorso
        z = math.sqrt(max(0, 1 - min(1, u * u)))
        lit = z * .72 - (nx[i] * u) * .5 - (ny[i] * u) * .36
        lon = math.asin(max(-1, min(1, u)))
        v = s[i]
        if lon < -.42:                                    # garganta clara, com dobras
            f = (v / 8.5) % 1
            q = 1.2 + lit * 3.4 - (1.1 if f < .16 else 0) + (.4 if f > .8 else 0)
            c = BELLY[max(0, min(4, int(q)))]
        else:
            q = 1.6 + lit * 4.6
            c = SKIN[max(0, min(6, int(q)))]
            # Manchas de leopardo: células tortas, com miolo mais claro.
            best, second, who = 9, 9, 0
            gu, gv = lon * 15, v
            ci, cj = math.floor(gu / 11), math.floor(gv / 13)
            for a1 in (-1, 0, 1):
                for b1 in (-1, 0, 1):
                    cx = (ci + a1 + .2 + rnd(ci + a1, cj + b1, 3) * .6) * 11
                    cy = (cj + b1 + .2 + rnd(ci + a1, cj + b1, 4) * .6) * 13
                    e = math.hypot(gu - cx, (gv - cy) * .85) / (3.3 + rnd(ci + a1, cj + b1, 5) * 3.2)
                    if e < best:
                        best = e
            if best < 1 and lon > -.3:
                c = SPOT[max(0, min(3, int(lit * 3.6 + (.9 if best < .42 else 0))))]
            if lon > 1.02 and best >= 1:
                c = SKIN[max(0, min(6, int(q) - 1))]
        t.rgb[y, x] = c
        t.a[y, x] = True
    # Brilho molhado: fileira curta de pontos claros no dorso iluminado.
    for i in (range((n - 12) % 9, n - 12, 9) if long else range(int(n * .3), n - 12, 9)):
        x, y = p[i][0] - r[i] * .30, p[i][1] - r[i] * .1
        t.dots([(x, y), (x, y - 1)], SKIN[6])
    return p


def lampiao(t, x, y, deg, on, o):
    q = lambda pts: place(pts, x, y, deg)
    hot = ramp('ff9c3c ffc860 fff0a8 ffffee') if not o['fury'] else ramp('e83a3a ff7a4a ffc88a fff6dc')
    dim = ramp('8a5a30 d89a4a f8d684 fff4c4') if not o['fury'] else ramp('8a2430 d84a40 ff9a6a ffe0b0')
    g = hot if on else dim
    t.line(q([(0, -5), (0, 0)]), IRON[3])
    t.flat(q([(-9, 5), (-4, -1), (4, -1), (9, 5)]), GOLD[2], INK)
    t.line(q([(-6, 3), (-3, 0)]), GOLD[4])
    t.flat(q([(-7, 5), (7, 5), (8, 21), (-8, 21)]), g[0], INK)
    t.blob(spline(q([(0, 7), (5, 13), (4, 19), (-4, 19), (-5, 13)]), 4), g[1:], 4, ink=None, bias=.25)
    if on:
        t.flat(q([(-4, 8), (4, 8), (4, 19), (-4, 19)]), g[2])
        t.flat(q([(-2, 9), (2, 9), (2, 18), (-2, 18)]), g[3])
    for u in (-7, 0, 7) if not on else (-7, 7):
        t.line(q([(u, 5), (u * 1.1, 21)]), GOLD[1 if u > 0 else 3])
    t.flat(q([(-10, 21), (10, 21), (8, 25), (-8, 25)]), GOLD[3], INK)
    t.line(q([(-8, 22), (2, 22)]), GOLD[4])


def head(t, o):
    hx, hy = o['head']
    pit = o['pitch']
    L = lambda pts, d=0.: place([(-a, -b) for a, b in pts], hx, hy, pit + d)
    gap = o['gap']
    piv = (-6, -7)

    def J(pts):                                          # mandíbula: gira em torno da articulação
        g = math.radians(-gap)
        c, s = math.cos(g), math.sin(g)
        return L([(piv[0] + (a - piv[0]) * c - (b - piv[1]) * s, piv[1] + (a - piv[0]) * s + (b - piv[1]) * c) for a, b in pts])
    # Haste da isca, atrás da testa.
    st = o['stalk']
    root = L([(4, 17)])[0]
    sway = math.sin(o['wave'] * 6.283 - .8) * 2.4
    tip = (hx - 46 + st * 34 + sway, hy - 44 - st * 26)
    arc = spline([tuple(root), (root[0] + 5, root[1] - 24 - st * 10), (hx - 16 + st * 22, hy - 62 - st * 16), (tip[0] + 6, tip[1] - 10), tip], 12, False)
    # Boca por dentro.
    if gap > 3:
        t.flat(np.concatenate([L([(-8, -5), (10, -3), (36, -3), (42, -4)]), J([(38, -9), (14, -11), (-6, -11)])]), MOUTH[1], INK)
        t.flat(np.concatenate([L([(-6, -6), (4, -5)]), J([(4, -10), (-6, -10)])]), MOUTH[0])
    # Mandíbula.
    jaw = t.blob(spline(J([(-20, -5), (-8, -7), (10, -7), (28, -6), (41, -4), (44, -8), (36, -13), (18, -17), (0, -19), (-16, -17)]), 5), SKIN[:6], 8, bias=-.02)
    t.blob(spline(J([(-10, -14), (10, -13), (30, -10), (36, -12), (18, -16), (0, -18)]), 5), BELLY, 5, ink=None)
    if gap > 3:
        for a in (12, 19, 26, 33, 39):
            t.flat(J([(a - 2.3, -7), (a + 2.3, -7), (a + .8, -1.5 + (a > 30) * 1.4)]), IVORY[3 if a % 2 else 4], INK)
    # Crânio: testa alta e focinho comprido.
    skull = t.blob(spline(L([(-24, -12), (-26, 4), (-18, 16), (-4, 21), (10, 19), (22, 13), (36, 9), (46, 6), (50, 1), (46, -4), (32, -4), (12, -4), (-6, -6)]), 6), SKIN, 13, bias=.06)
    for a, b, r in ((-16, 9, 4), (-6, 15, 3.4), (-14, -2, 3.4), (4, 14, 2.6), (-22, 1, 3), (27, 6, 2.2), (36, 4, 1.8), (-4, 5, 2.4), (20, 1, 1.8), (31, 0, 1.5)):
        q = t.mask(place([(math.cos(e) * r * 1.2, math.sin(e) * r) for e in np.arange(0, 6.28, .5)], *L([(a, b)])[0], pit)) & skull
        t.put(q, SPOT[1 if b < 8 else 2])
    if gap > 3:
        for a in (8, 15, 22, 29, 36, 43):
            t.flat(L([(a - 2.4, -3), (a + 2.4, -3), (a + .4, -9 - (a > 35) * 2.4 - (a == 22))]), IVORY[4 if a % 2 else 3], INK)
    t.line(spline(L([(-7, -5), (10, -3.4), (32, -3.6), (46, -3.6)]), 6, False), INK)
    # Narina em tubo e guelra.
    t.tube(L([(43, 6), (47, 10), (50, 11)]), 2.2, 1.3, FIN[2:])
    g = L([(-27, -3)])[0]
    t.flat(place([(math.cos(e) * 4.4, math.sin(e) * 3) for e in np.arange(0, 6.28, .5)], g[0], g[1], pit + 60), INK)
    # Sobrancelha óssea e olho.
    ex, ey = L([(13, 9)])[0]
    ex, ey = round(ex) + o['eyex'], round(ey)
    t.flat(place([(math.cos(e) * 8.2, math.sin(e) * 7.4) for e in np.arange(0, 6.28, .35)], ex, ey), SPOT[0])
    eye = ramp('3f8a8c 8fdcc8 e6fff0 ffffff') if not o['fury'] else ramp('b01c34 ff5a3a ffc060 fff4c0')
    e = t.blob(place([(math.cos(q) * 6, math.sin(q) * 5.6) for q in np.arange(0, 6.28, .4)], ex, ey), eye, 5, bias=.12)
    if o['dizzy']:
        t.line([(ex - 3, ey - 3), (ex + 3, ey + 3)], INK, e)
        t.line([(ex + 3, ey - 3), (ex - 3, ey + 3)], INK, e)
    else:
        t.flat([(ex - 3, ey - 3), (ex, ey - 3), (ex, ey + 3), (ex - 3, ey + 3)], INK)
        t.dots([(ex - 3, ey - 3), (ex - 2, ey - 3), (ex - 3, ey - 2)], (255, 255, 255))
    if o['lid']:
        t.flat(L([(5, 9 + 7 - o['lid']), (21, 9 + 6 - o['lid']), (21, 18), (5, 18)]), SKIN[3])
    br = -3 if o['fury'] else 0
    t.tube(L([(2, 18), (11, 18 + br * .4), (22, 12 + br)]), 3, 1.6, SKIN[2:], bias=.12)
    # Haste e lampião por cima de tudo.
    for dx, dy, c in ((-1, 0, INK), (2, 0, INK), (0, -1, INK), (1, 2, INK), (0, 0, FIN[4]), (1, 0, FIN[4]), (0, 1, FIN[3]), (1, 1, FIN[3])):
        t.line(arc + (dx, dy), c)
    lampiao(t, tip[0], tip[1] + 5, sway * 3 + o['wave'] * 0, o['light'], o)
    return tip


def draw(o):
    o = {**REST, **o}
    t = Tela(LW, LH, LX, OY) if 'way' in o else Tela(W, H, OX, OY)
    k = o['sink'] * 176 + 18
    for key in ('base', 'mid', 'neck', 'head'):
        o[key] = (o[key][0] + 4, o[key][1] + k)
    if 'way' in o:
        o['way'] = [(x + 4, y + k) for x, y in o['way']]
    if o['sink'] < .97:
        body(t, o)
        head(t, o)
    # A água corta o corpo numa curva: o que está abaixo dela não aparece.
    ys, xs = np.mgrid[0:t.h, 0:t.w]
    c = (xs - t.ox - AX) / 34.
    lim = AY + 7 * np.sqrt(np.maximum(0, 1 - c * c)) * np.where(np.abs(c) < 1, 1, 0) - np.where(np.abs(c) < 1, 0, 0)
    if 'way' in o:                                       # mesma linha d'água da folha principal
        lim = np.minimum(lim, H - OY - 1)
    t.a &= ((ys - t.oy) <= lim) | (('way' in o) & (xs - t.ox < AX - 70))
    return t.image()


def mix(a, b, k):
    k = k * k * (3 - 2 * k)
    A, B, out = {**REST, **a}, {**REST, **b}, {}
    for key, v in A.items():
        w = B[key]
        out[key] = tuple(p + (q - p) * k for p, q in zip(v, w)) if isinstance(v, tuple) else (w if k > .5 else v) if key in ('light', 'fury', 'dizzy', 'eyex') else v + (w - v) * k
    return out


def spine(o):
    """A curva do corpo em doze pontos, para passar de uma pose a outra."""
    o = {**REST, **o}
    return resample(path(o), 12)


LREST = float(np.hypot(*np.diff(path(REST), axis=0).T).sum())


def lunge():
    """Bote: encolhe, lança-se em arco por cima da mureta, morde e recua. A cauda nunca sai do poço."""
    far = dict(head=(-261, 180), pitch=-34, gap=52, stalk=.35, fin=.6)
    half = dict(head=(-84, 62), pitch=-8, gap=54, stalk=.1, fin=1)
    coil = dict(RAISE, head=(132, 74), neck=(158, 104), mid=(144, 160), gap=30)
    C = resample(spline([(124, 254), (128, 214), (140, 150), (112, 84), (40, 40), (-60, 34), (-150, 72), (-212, 126), (-251, 172), (-261, 180)], 20, False), 12)
    B = resample(spline([(124, 254), (128, 214), (144, 150), (132, 90), (84, 52), (24, 38), (-34, 44), (-74, 59), (-84, 62)], 20, False), 12)
    A, R = spine(coil), spine(REST)
    keys = [(REST, R), (coil, A), (half, B), (far, C)]

    def at(u, **more):
        i = min(2, int(u))
        k = u - i
        (a, p), (b, q) = keys[i], keys[i + 1]
        o = {**mix(a, b, .5 - math.asin(1 - 2 * k) / math.pi if 0 < k < 1 else k), **more}   # mix suaviza; aqui o passo já vem pronto
        w = p + (q - p) * k
        w[-1] = o['head']
        o['way'] = [tuple(v) for v in w]
        return o
    out = [at(u, wave=i / 10) for i, u in enumerate((.12, .34, .58, .78, .92, 1.))]
    for i in range(4):                                       # tensão antes do golpe
        out.append(at(1. - .03 * (i % 2), wave=.6 + i / 10, gap=30 + 5 * i, fin=1))
    out += [at(u, wave=0) for u in (1.12, 1.4, 1.8, 2.2, 2.55, 2.82, 3.)]
    out += [at(3., gap=g, pitch=p) for g, p in ((14, -38), (4, -40), (4, -37), (9, -34))]
    out += [at(u, gap=8 + (4 if u < 1 else 0), wave=i / 11, pitch=REST['pitch'] - 6 * (u / 3)) for i, u in enumerate((2.93, 2.76, 2.5, 2.2, 1.88, 1.55, 1.25, .92, .6, .3, .1))]
    return out


def loop(n, amp=1., **base):
    """Balanço de quem flutua: corpo, cabeça, boca e isca em fases diferentes, em ciclo fechado."""
    B, out = {**REST, **base}, []
    for i in range(n):
        a = i / n * 2 * math.pi
        hx, hy = B['head']
        nx, ny = B['neck']
        out.append({**base, 'wave': i / n, 'head': (hx + 3.2 * amp * math.sin(a), hy + 2.6 * amp * math.sin(a * 1 - .9)), 'neck': (nx + 1.6 * amp * math.sin(a - .5), ny + 1.4 * amp * math.sin(a - .4)),
                    'pitch': B['pitch'] + 2.4 * amp * math.sin(a - 1.2), 'gap': B['gap'] + 4 * math.sin(a - .4), 'lid': 7 if i == n - 2 and not base.get('fury') and not base.get('dizzy') else 0, 'fin': .3 * math.sin(a)})
    return out


def tween(*ks):
    return [mix(a, b, k) for a, b, n in ks for k in ((i + 1) / n for i in range(n))]


UNDER = dict(sink=.66, stalk=1., pitch=8, gap=2, head=(118, 84))
DEEP = dict(sink=1., stalk=1., pitch=20, gap=2, head=(118, 84))
RAISE = dict(head=(126, 62), neck=(158, 96), mid=(146, 156), pitch=14, gap=46, stalk=.5, fin=1)
SNAP = dict(head=(62, 128), neck=(104, 104), mid=(146, 142), pitch=-26, gap=34, stalk=.1, fin=.4)
BITE = dict(SNAP, gap=4, head=(60, 134))
SPIT0 = dict(head=(120, 68), neck=(154, 98), pitch=8, gap=6, puff=1.4, stalk=.7)
SPIT = dict(head=(84, 82), neck=(130, 90), pitch=-4, gap=50, puff=0, stalk=.4, fin=1)
CAST = dict(head=(112, 66), neck=(148, 98), pitch=16, gap=10, stalk=1.05, light=1, fin=1)
HOLD = dict(head=(108, 72), neck=(146, 98), pitch=10, gap=16, stalk=.95, light=1)
FLASH = dict(head=(84, 86), neck=(132, 96), pitch=-8, gap=44, stalk=.75, light=1, fin=1)
DIZZY = dict(head=(92, 112), neck=(138, 112), mid=(152, 158), pitch=-24, gap=26, dizzy=1, stalk=-.1)
FALL = dict(head=(116, 122), neck=(134, 108), mid=(141, 160), pitch=-64, gap=12, dizzy=1, stalk=.8)       # tomba para dentro da boca do poço


def clips():
    c = {}
    c['sleep'] = [dict(UNDER, wave=i / 8, sink=.66 + .012 * math.sin(i / 8 * 6.283)) for i in range(8)]
    c['wake'] = tween((UNDER, DEEP, 2), (DEEP, RAISE, 5), (RAISE, {}, 3))
    c['idle'] = loop(10)
    c['fury'] = loop(8, 1.5, fury=1, head=(94, 78), gap=26, pitch=-8, fin=.6)
    c['raise'] = tween(({}, RAISE, 5))
    c['snap'] = tween((RAISE, SNAP, 2), (SNAP, BITE, 1), (BITE, {}, 3))
    c['spit'] = tween(({}, SPIT0, 4), (SPIT0, SPIT, 1)) + [dict(SPIT, gap=42)]
    c['cast'] = tween(({}, CAST, 5))
    c['casting'] = loop(8, **HOLD)
    c['release'] = tween((HOLD, CAST, 2), (CAST, FLASH, 2), (FLASH, HOLD, 2))
    c['stagger'] = [{**d, 'eyex': round(1.4 * math.sin(i))} for i, d in enumerate(loop(6, 1.3, **DIZZY))]
    c['hurt'] = [dict(head=(116, 70), neck=(152, 100), pitch=20, gap=30, lid=5, fin=1)]
    c['dying'] = tween((DIZZY, dict(RAISE, dizzy=1), 2), (dict(RAISE, dizzy=1), FALL, 2)) + [dict(FALL, sink=k) for k in (.16, .36, .58, .8)]
    return c


ESCALA = .56


def quadro(o):
    return kit.menor(draw(o), ESCALA)


def lampada(o):
    """Centro do lampião no quadro já reduzido (a luz do jogo sai dele). Mesma conta da haste em head()."""
    o = {**REST, **o}
    hx, hy, st = o['head'][0] + 4, o['head'][1] + o['sink'] * 176 + 18, o['stalk']
    sway = math.sin(o['wave'] * 6.283 - .8) * 2.4
    return [round(((LX if 'way' in o else OX) + hx - 46 + st * 34 + sway) * ESCALA), round((OY + hy - 44 - st * 26 + 18) * ESCALA)]


def build(path, c, cols=10):
    from concurrent.futures import ProcessPoolExecutor
    poses = [o for k in c for o in c[k]]
    with ProcessPoolExecutor(6) as ex:
        ims = list(ex.map(quadro, poses, chunksize=4))
    w, h = ims[0].size
    s = Image.new('RGBA', (cols * w, -(-len(ims) // cols) * h))
    for i, im in enumerate(ims):
        s.paste(im, (i % cols * w, i // cols * h))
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
    print(dict(w=w, h=h, cols=cols, clips=table))
    print('lamp:', str([lampada(o) for o in poses]).replace(' ', ''))


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    if len(sys.argv) > 1:                                  # prova rápida: poses principais numa folha ampliada
        L = [{}, RAISE, SNAP, BITE, SPIT0, SPIT, CAST, FLASH, DIZZY, FALL, UNDER, dict(fury=1, gap=26)]
        ims = [quadro(o) for o in L]
        w, h = ims[0].size
        f = Image.new('RGBA', (w * 4, h * 3), (24, 44, 56, 255))
        for i, im in enumerate(ims):
            f.alpha_composite(im, (i % 4 * w, i // 4 * h))
        f.resize((f.width * 3, f.height * 3), 0).save(sys.argv[1])
    else:
        out = os.path.join(here, '../../dist/isometrico/assets/')
        build(out + 'moreia.png', clips())
        build(out + 'moreia-bote.png', dict(bote=lunge()), 8)

# Orquídea Ceifeira: a louva-a-deus que dorme disfarçada de flor na rotunda da estufa. As asas são as pétalas:
# a mesma figura abre, levanta e vira bicho. Mesmo kit de pintura 2D do Ermitão e da Moreia; cada quadro é repintado.
import math, os, sys
import numpy as np
from PIL import Image
from pintura import *
import ermitao as kit
import moreia

W, H, AX, AY = 300, 250, 168, 214       # a âncora é o chão, embaixo do quadril
PETAL = ramp('30102e 64214c 9c4270 cf7898 ecaab6 fbd6d2 fff4ea')
BACKP = ramp('281030 4c1c48 7a3464 a85c84 cc8aa2 e6b4be')
BODY = ramp('2a2236 544a56 8a8076 c0b698 e6dfc0 fffbe8')
LEAFY = ramp('142c2c 28544a 47846a 83b88a c8e6b4')
GLASS = ramp('0e3444 1c6474 3aa2aa 86dcd2 d2fff0 ffffff')
JEWEL = [ramp(s) for s in ('8a2458 d8508a ff9cc0 ffe0ea', '8a5020 e09a3c ffd27a fff4cc', '1c6474 3ab0b0 92ecd8 eafff6', '4c2c84 8a60d0 c8a8ff f4eaff')]
SCALE = .56

# Asas [ângulo, comprimento, largura]: duas de trás, duas da frente; gola: duas pétalas no pescoço.
REST = dict(hip=(16, -50), neck=(-14, -100), head=(-26, -115), tilt=0., abd=(-14., 58., 26.),
            w0=(-46., 74., 15.), w1=(-30., 80., 17.), w2=(-18., 78., 17.), w3=(-2., 68., 15.), c0=(112., 24., 6.5), c1=(38., 26., 7.),
            a1=205., b1=72., a2=214., b2=64., f0=(-30, 4), f1=(46, 6), f2=(-12, -9), f3=(58, -8),
            ant=0., lid=0, fury=0, dizzy=0, vit=0, stem=0., eyex=0, up=0., lean=0.)


def petal(t, x, y, ang, L, Wd, tones, o, vit=0, seed=0, ink=INK):
    """Pétala: base fina, barriga larga, ponta em bico e beira levemente ondulada; nervuras do centro para fora."""
    if L < 5:
        return
    out = []
    for i in range(15):
        k = i / 14
        w = Wd * (math.sin(min(1, k * 1.02) ** .82 * math.pi) ** .72) * (.62 + .5 * k) * (1 + .06 * math.sin(i * 2.3 + seed))
        out.append((k * L, -w))
    back = [(a, -b * (1 + .05 * math.sin(i + seed))) for i, (a, b) in enumerate(out[::-1])]
    pts = place(out + back, x, y, ang)
    m = t.blob(pts, tones, max(5, Wd * .8), bias=.03, ink=ink)
    if not m.any():
        return
    ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    ys, xs = np.nonzero(m)
    X, Y = xs - t.ox - x, ys - t.oy - y
    U, V = (X * ca + Y * sa) / L, (-X * sa + Y * ca) / Wd
    if vit:                                              # vitral: poucos cacos grandes, de vinho na base a âmbar na ponta
        for yy, xx, u, v in zip(ys, xs, U, V):
            a, b = u * 4.1 + abs(v) * .7, (v + 1.2) * (1.05 + u * .7)
            row, col, fu, fv = math.floor(a), math.floor(b), a % 1, b % 1
            n = rnd(row, col, seed)
            p = JEWEL[1] if row >= 3 or (row == 2 and n > .55) else JEWEL[2] if n > .88 else JEWEL[0]
            q = 2 if fu + fv * .6 < .62 else 1
            c = p[3] if .24 < fu < .4 and .2 < fv < .62 else p[q]
            if row == 0:
                c = p[1] if q == 2 else p[0]
            if fu < .15 or fv < .13 or abs(v) < .06:
                c = (70, 24, 58)
            t.rgb[yy, xx] = c
        return
    for yy, xx, u, v in zip(ys, xs, U, V):               # nervuras largas e base cor de vinho
        r = v / max(.22, math.sin(min(1, max(.02, u)) ** .82 * math.pi) ** .72 * (.62 + .5 * u))
        if u < .15 + .05 * math.cos(v * 9):
            t.rgb[yy, xx] = tones[2]
        elif u < .27 + .06 * math.cos(v * 9):
            t.rgb[yy, xx] = tones[3]
        elif (abs(r) < .11 and u < .86) or (abs(abs(r) - .52) < .09 and u < .6):
            t.rgb[yy, xx] = tones[2 if abs(r) < .11 and u < .5 else 3]


def leg(t, a, b, l1, l2, side, far):
    """Perna de duas peças com joelho para cima e um lobo de pétala na coxa."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    d = min(l1 + l2 - 1, max(8, math.hypot(dx, dy)))
    g = math.atan2(dy, dx)
    k = math.acos(max(-1, min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))))
    q = g + k * (1 if side < 0 else -1)
    kn = (a[0] + math.cos(q) * l1, a[1] + math.sin(q) * l1)
    T = BACKP if far else PETAL
    B = BODY[:4] if far else BODY
    t.tube([a, kn], 3.4, 2.4, B, smooth=False)
    # Lobo: meia pétala na parte de baixo da coxa.
    s = 1 if side < 0 else -1
    nx, ny = -math.sin(q) * s, math.cos(q) * s
    if ny < 0:
        nx, ny = -nx, -ny
    P = lambda u, v: (a[0] + (kn[0] - a[0]) * u + nx * v, a[1] + (kn[1] - a[1]) * u + ny * v)
    t.blob(spline([P(.18, 0), P(.45, -4), P(.95, -3), P(.98, 5), P(.7, 13), P(.38, 10)], 5), T, 6, bias=.04)
    t.tube([kn, ((kn[0] * .4 + b[0] * .6) + s * 1.5, kn[1] * .4 + b[1] * .6), b], 2.3, 1.1, B[1:])
    t.flat([(b[0] - 5, b[1] - 1), (b[0] + 2, b[1] - 2), (b[0] + 3, b[1] + 1), (b[0] - 5, b[1] + 1)], B[2], INK)


def arm(t, sx, sy, a, b, far, o):
    """Braço raptorial: fêmur com espinhos e a foice de vidro, curva para a frente."""
    T = BACKP if far else PETAL
    ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
    wx, wy = sx + ca * 40, sy + sa * 40
    t.tube([(sx, sy), (sx + ca * 20 - sa * 2, sy + sa * 20 + ca * 2), (wx, wy)], 5.6, 4.2, T, bias=.05)
    for i in range(5):                                   # espinhos de dentro
        u = 10 + i * 6.5
        p = (sx + ca * u - sa * -5, sy + sa * u + ca * -5)
        t.flat([(p[0] - ca * 2, p[1] - sa * 2), (p[0] + ca * 2, p[1] + sa * 2), (p[0] + sa * 5, p[1] - ca * 5)], BODY[4 if i % 2 else 5], INK)
    # Foice: lâmina curva que engrossa no meio; fio claro na barriga, dorso escuro.
    L = 58
    out, inn = [], []
    for i in range(15):
        k = i / 14
        th = math.radians(b) + (k - .15) * .95             # vai se curvando para dentro
        if i == 0:
            x, y = wx, wy
        else:
            x, y = x + math.cos(th) * L / 14, y + math.sin(th) * L / 14
        w = 7.4 * math.sin(min(1, .16 + k * .84) * math.pi) ** .8 + 1.0 * (1 - k)
        nx, ny = -math.sin(th), math.cos(th)
        out.append((x + nx * w * 1., y + ny * w * 1.))
        inn.append((x - nx * w * .42, y - ny * w * .42))
    tones = GLASS if not far else GLASS[:5]
    m = t.blob(out + inn[::-1], tones[1:], 6, bias=-.02)
    t.line(out[1:-1], tones[-1], m)
    t.line([(p[0] * .55 + q[0] * .45, p[1] * .55 + q[1] * .45) for p, q in zip(out[2:-2], inn[2:-2])], tones[1], m)
    for i in (4, 7, 10):                                  # facetas do vidro
        t.line([out[i], inn[i + 1]], tones[3 if i != 7 else -1], m)
    t.blob(place([(math.cos(e) * 5, math.sin(e) * 5) for e in np.arange(0, 6.28, .5)], wx, wy), JEWEL[1] if not o['fury'] else JEWEL[0], 4, bias=.1)
    return x, y


def head(t, o):
    hx, hy = o['head']
    P = lambda pts: place(pts, hx, hy, o['tilt'])
    # Antenas: finas, para trás, com balanço.
    for s, r in ((-1, 0), (1, 1)):
        s0 = P([(s * 2.5 - 1, -8)])[0]
        sw = o['ant'] + r * .7
        arc = spline([tuple(s0), (s0[0] - 8 + r * 12 + 3 * math.sin(sw), s0[1] - 20), (s0[0] - 14 + r * 30 + 6 * math.sin(sw - .7), s0[1] - 32 - r * 2), (s0[0] - 26 + r * 50 + 8 * math.sin(sw - 1.3), s0[1] - 34 + r * 4)], 9, False)
        for d in ((-1, 0), (2, 0), (0, -1), (1, 2)):
            t.line(arc + d, INK)
        for d in ((0, 0), (1, 0), (0, 1), (1, 1)):
            t.line(arc + d, BODY[3 if d[1] else 4])
    t.blob(spline(P([(-3, -10), (-1, -19), (2, -24), (4, -18), (5, -9)]), 5), PETAL[2:], 4, bias=.02)       # crista
    t.blob(spline(P([(-13, -7), (-5, -11), (6, -11), (14, -8), (8, 2), (1, 12), (-4, 15), (-7, 12), (-9, 2)]), 5), BODY, 9, bias=.05)
    t.line(P([(-6, 9), (-2, 10)]), BODY[1])
    t.flat(P([(-7, 11), (-3, 11), (-5, 17)]), BODY[3], INK)                                                # mandíbula
    t.dots(P([(-1, -4), (0, -3), (-1, -2)]), JEWEL[1][2] if not o['fury'] else JEWEL[0][1])
    eye = ramp('5a2a10 c0702a ffbe5a fff0b0 ffffff') if not o['fury'] else ramp('5a0c20 c81c38 ff5a48 ffc890 ffffff')
    for ex, ey, rx, ry, d in ((12.5, -8, 5.4, 7.4, 34), (-12, -6, 6.6, 9, -30)):
        c = P([(ex, ey)])[0]
        m = t.blob(place([(math.cos(q) * rx, math.sin(q) * ry) for q in np.arange(0, 6.28, .35)], c[0], c[1], o['tilt'] + d), eye[:4], 5.4, bias=.05)
        if o['lid']:
            t.put(m, BODY[2])
            t.line(place([(-rx + 1, 1), (rx - 1, 1)], c[0], c[1], o['tilt'] + d), INK, m)
            continue
        if o['dizzy']:
            t.line([(c[0] - 3, c[1] - 3), (c[0] + 3, c[1] + 3)], INK, m)
            t.line([(c[0] + 3, c[1] - 3), (c[0] - 3, c[1] + 3)], INK, m)
            continue
        px, py = round(c[0]) - (3 if ex < 0 else 2) + o['eyex'], round(c[1]) + 1
        t.flat([(px - 1, py - 2), (px + 1, py - 2), (px + 1, py + 2), (px - 1, py + 2)], INK)
        t.dots([(px + 2, py - 4), (px + 3, py - 4), (px + 2, py - 3)], eye[4])


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    up, ln = o['up'], o['lean']
    mv = lambda p, k=1.: (p[0] + ln * k, p[1] - up)
    hip, neck = mv(o['hip'], .5), mv(o['neck'])
    o['head'] = mv(o['head'], 1.15)
    sh = (neck[0] + (hip[0] - neck[0]) * .2, neck[1] + (hip[1] - neck[1]) * .2)
    wb = (hip[0] + (neck[0] - hip[0]) * .16, hip[1] + (neck[1] - hip[1]) * .16)
    ft = {k: (o[k][0], o[k][1] - up * (1 if up > 3 else 0)) for k in ('f0', 'f1', 'f2', 'f3')}
    if o['stem']:                                         # disfarçada: caules e bulbos no lugar das pernas
        for dx, s in ((-9, 1), (7, -1), (0, .4)):
            t.tube([(dx * 1.6, 0), (dx + s * 3, -18), hip], 4.2, 3, LEAFY[:4])
        for a, L in ((-158, 40), (-24, 42), (-132, 30), (-46, 28)):
            petal(t, math.cos(math.radians(a)) * 5, -1, a, L, 7, LEAFY + [LEAFY[4]], o, 0, L)
    petal(t, *wb, *o['w0'], BACKP, o, o['vit'], 1)
    petal(t, *wb, *o['w1'], PETAL[:6] if not o['stem'] else PETAL, o, o['vit'], 2)
    if o['stem'] < .5:
        leg(t, hip, ft['f2'], 36, 40, -1, True)
        leg(t, hip, ft['f3'], 38, 42, 1, True)
    if o['stem'] < .5:
        arm(t, sh[0] + 4, sh[1] - 1, o['a2'], o['b2'], True, o)
        # Abdome em gomos, arqueado.
        a, L, cu = o['abd']
        pts = []
        x, y = hip
        for i in range(9):
            th = math.radians(a - cu * i / 8)
            pts.append((x, y))
            x, y = x + math.cos(th) * L / 8, y + math.sin(th) * L / 8
        p = spline(pts, 5, False)
        d = np.gradient(p, axis=0)
        n = np.stack([-d[:, 1], d[:, 0]], 1) / (np.hypot(d[:, 0], d[:, 1])[:, None] + 1e-6)
        r = (4 + 8.5 * np.sin(np.linspace(.12, .97, len(p)) * math.pi) ** .7)[:, None]
        m = t.blob(np.concatenate([p + n * r, (p - n * r)[::-1]]), PETAL, 9, bias=.02)
        for i in range(6, len(p) - 3, 6):
            t.line([p[i] + n[i] * r[i], p[i] + n[i] * r[i] * .2 + d[i] * 1.2, p[i] - n[i] * r[i]], PETAL[1], m)
    # Tórax comprido: placa de marfim com uma faixa verde.
    if o['stem'] < .5:
        m = t.tube([hip, ((hip[0] + neck[0]) / 2 + 3, (hip[1] + neck[1]) / 2 + 2), neck], 9.5, 6.2, BODY, bias=.03)
        t.line([(hip[0] - 1, hip[1]), ((hip[0] + neck[0]) / 2 + 2, (hip[1] + neck[1]) / 2 + 2), (neck[0], neck[1] + 3)], LEAFY[2], m)
        leg(t, hip, ft['f1'], 38, 44, 1, False)
    petal(t, *wb, *o['w2'], PETAL, o, o['vit'], 3)
    petal(t, *wb, *o['w3'], PETAL, o, o['vit'], 4)
    if o['stem'] < .5:
        leg(t, (hip[0] - 4, hip[1] + 1), ft['f0'], 38, 42, -1, False)
    petal(t, neck[0], neck[1] + 4, *o['c1'], PETAL, o, 0, 5)
    petal(t, neck[0], neck[1] + 4, *o['c0'], PETAL, o, 0, 6)
    if o['stem'] >= .5:                                   # o labelo da flor: as foices cruzadas e os olhos fechados
        for s in (1, -1):
            c = [(neck[0] + s * 1, neck[1] + 2), (neck[0] + s * 11, neck[1] + 10), (neck[0] + s * 9, neck[1] + 22), (neck[0] - s * 1, neck[1] + 30), (neck[0] - s * 1, neck[1] + 12)]
            m = t.blob(spline(c, 5), GLASS[1:], 5, bias=.02 if s < 0 else -.1)
        t.blob(spline([(neck[0] - 7, neck[1] - 6), (neck[0], neck[1] - 11), (neck[0] + 7, neck[1] - 6), (neck[0] + 5, neck[1] + 5), (neck[0], neck[1] + 9), (neck[0] - 5, neck[1] + 5)], 5), JEWEL[1], 6, bias=.06)
        for s in (-3, 3):
            t.line([(neck[0] + s - 1, neck[1]), (neck[0] + s + 1, neck[1])], JEWEL[1][0])
        return t.image()
    hx, hy = o['head']
    c = place([(0, 9)], hx, hy, o['tilt'])[0]
    t.tube([(neck[0] + 2, neck[1] + 5), ((neck[0] + c[0]) / 2 + 1, (neck[1] + c[1]) / 2 + 2), tuple(c)], 6, 4.4, BODY, bias=.02)
    head(t, o)
    arm(t, sh[0] - 3, sh[1] + 1, o['a1'], o['b1'], False, o)
    return t.image()


CUT = ('lid', 'fury', 'dizzy', 'vit', 'eyex')


def mix(a, b, k, ease=True):
    if ease:
        k = k * k * (3 - 2 * k)
    A, B, out = {**REST, **a}, {**REST, **b}, {}
    for key, v in A.items():
        w = B[key]
        out[key] = tuple(p + (q - p) * k for p, q in zip(v, w)) if isinstance(v, tuple) else (w if k > .5 else v) if key in CUT else v + (w - v) * k
    return out


def tween(*ks):
    return [mix(a, b, k) for a, b, n in ks for k in ((i + 1) / n for i in range(n))]


def turn(o, **d):
    """Soma aos valores da pose."""
    o = {**REST, **o}
    return {**o, **{k: tuple(p + q for p, q in zip(o[k], v)) if isinstance(v, tuple) else o[k] + v for k, v in d.items()}}


FLOWER = dict(stem=1., hip=(0, -34), neck=(0, -56), head=(0, -60), w0=(-90., 58., 21.), w1=(-162., 56., 20.), w2=(-18., 56., 20.), w3=(-234., 48., 17.), c0=(54., 46., 17.), c1=(-90., 6., 4.), lid=1)
BUD = dict(FLOWER, w0=(-90., 52., 15.), w1=(-118., 54., 14.), w2=(-62., 54., 14.), w3=(-102., 50., 14.), c0=(-78., 44., 13.))
CROUCH = dict(hip=(12, -34), neck=(-12, -69), head=(-24, -83), abd=(-6., 58., 34.), lid=1, a1=196., b1=88., a2=200., b2=84., w0=(-80., 60., 17.), w1=(-52., 66., 18.), w2=(-24., 66., 18.), w3=(4., 58., 16.))
OPEN = dict(hip=(14, -52), neck=(-10, -106), head=(-22, -123), tilt=8., abd=(-2., 54., 14.), w0=(-104., 82., 22.), w1=(-66., 86., 23.), w2=(-34., 82., 21.), w3=(6., 66., 18.), a1=226., b1=-70., a2=236., b2=-62., vit=1)
RAISE = dict(neck=(-4, -102), head=(-14, -119), tilt=10., a1=236., b1=-56., a2=212., b2=64., w0=(-64., 72., 17.), w1=(-44., 80., 18.), abd=(-8., 58., 30.), lean=6.)
CUT1 = dict(neck=(-26, -92), head=(-42, -103), tilt=-14., a1=158., b1=128., a2=236., b2=-50., w0=(-50., 76., 16.), w1=(-36., 82., 17.), w2=(-24., 80., 17.), abd=(-22., 58., 14.), lean=-8.)
CUT2 = dict(neck=(-28, -88), head=(-44, -99), tilt=-16., a1=150., b1=150., a2=160., b2=120., w0=(-60., 76., 18.), w1=(-42., 82., 18.), w2=(-28., 80., 18.), abd=(-26., 58., 10.), lean=-12.)
SQUAT = dict(hip=(16, -34), neck=(-10, -71), head=(-24, -85), tilt=-6., a1=200., b1=100., a2=206., b2=90., abd=(6., 56., 10.), w0=(-30., 74., 14.), w1=(-20., 80., 15.), w2=(-10., 78., 15.), w3=(4., 66., 14.))
FLY = dict(hip=(14, -56), neck=(-14, -104), head=(-26, -119), tilt=6., a1=240., b1=-50., a2=246., b2=-44., abd=(18., 56., 8.), w0=(-112., 84., 21.), w1=(-72., 88., 22.), w2=(-42., 84., 20.), w3=(-8., 70., 17.),
           f0=(-16, -12), f1=(38, -8), f2=(-4, -16), f3=(46, -14), up=8., vit=1)
DIVE = dict(FLY, neck=(-28, -92), head=(-44, -101), tilt=-20., a1=214., b1=-78., a2=222., b2=-70., w0=(-70., 84., 15.), w1=(-52., 88., 16.), w2=(-36., 84., 15.), w3=(-20., 70., 13.), abd=(-34., 56., 6.))
LAND = dict(hip=(14, -36), neck=(-22, -67), head=(-38, -75), tilt=-22., a1=150., b1=112., a2=156., b2=104., abd=(-30., 58., 4.), w0=(-84., 78., 19.), w1=(-58., 84., 20.), w2=(-36., 80., 19.), w3=(-6., 66., 16.))
DIZZY = dict(hip=(16, -40), neck=(-10, -75), head=(-24, -85), tilt=-26., dizzy=1, a1=162., b1=88., a2=166., b2=80., abd=(10., 56., 4.), w0=(-10., 66., 13.), w1=(4., 70., 14.), w2=(16., 68., 14.), w3=(26., 58., 13.), ant=1.)
DEAD = dict(DIZZY, hip=(16, -22), neck=(-14, -34), head=(-30, -34), tilt=-60., a1=172., b1=60., a2=176., b2=50., abd=(12., 54., -8.), w0=(-16., 60., 12.), w1=(0., 66., 13.), w2=(10., 64., 13.), w3=(20., 54., 12.))


def sway(n, base=None, amp=1.):
    """Respiração e balanço de louva-a-deus: o corpo oscila de lado, os pés ficam no lugar."""
    B, out = {**REST, **(base or {})}, []
    for i in range(n):
        a = i / n * 2 * math.pi
        s, c = math.sin(a), math.cos(a)
        o = turn(B, neck=(2.4 * amp * s, 1.2 * c), head=(3.6 * amp * math.sin(a - .4), 1.6 * math.cos(a - .5)), tilt=2.6 * amp * math.sin(a - .8), hip=(.9 * amp * s, .8 * c),
                 abd=(2.6 * math.sin(a - 1), 0, 3 * s), a1=2.5 * math.sin(a - .6), a2=2.5 * math.sin(a - 1.1), b1=3 * math.sin(a - 1), b2=3 * math.sin(a - 1.5),
                 w0=(2.6 * amp * math.sin(a - .7), 0, 0), w1=(2.2 * amp * math.sin(a - 1), 0, 0), w2=(1.8 * amp * math.sin(a - 1.3), 0, 0), w3=(2 * amp * math.sin(a - 1.6), 0, 0), c0=(3 * s, 0, 0), c1=(3 * c, 0, 0))
        o['ant'] = B['ant'] + a
        out.append(o)
    return out


def flower(n, base=FLOWER):
    out = []
    for i in range(n):
        a = i / n * 2 * math.pi
        g = lambda ph, k=2.2: (k * math.sin(a - ph), 1.2 * math.cos(a - ph), 0)
        out.append(turn(base, neck=(1.2 * math.sin(a), .8 * math.cos(a)), w0=g(0), w1=g(.8), w2=g(1.4), w3=g(2), c0=g(2.6)))
    return out


def walk(n):
    """Passo de louva-a-deus: pares cruzados, corpo rente e balanço para a frente e para trás."""
    out = []
    for i in range(n):
        a = i / n * 2 * math.pi
        o = turn(REST, hip=(0, 1.5 * math.cos(2 * a)), neck=(-5 + 1.6 * math.sin(a), 2 + 1.6 * math.cos(2 * a)), head=(-8 + 2 * math.sin(a), 3 + 1.8 * math.cos(2 * a - .6)), tilt=-5., abd=(-4 + 2 * math.sin(2 * a), 0, 0), w1=(2 * math.sin(2 * a), 0, 0), w2=(2 * math.sin(2 * a - .5), 0, 0))
        for k, ph in (('f0', 0), ('f3', 0), ('f1', math.pi), ('f2', math.pi)):
            q = a + ph
            o[k] = (REST[k][0] + 13 * math.cos(q), REST[k][1] - max(0, math.sin(q)) * 11)
        o['ant'] = a
        out.append(o)
    return out


def clips():
    c = {}
    c['sleep'] = flower(8)
    c['wake'] = tween((FLOWER, dict(FLOWER, w0=(-90., 62., 23.), w1=(-166., 60., 22.), w2=(-14., 60., 22.), w3=(-238., 52., 19.), c0=(58., 50., 19.)), 2),
                      (FLOWER, BUD, 3)) + [CROUCH] + tween((CROUCH, dict(OPEN, vit=0), 4), (OPEN, OPEN, 2), (OPEN, REST, 3))
    c['idle'] = sway(10)
    c['fury'] = sway(8, dict(fury=1, neck=(-20, -97), head=(-34, -110), tilt=-6., a1=214., b1=30., a2=224., b2=20., w0=(-66., 76., 18.), w1=(-46., 82., 19.), w2=(-28., 80., 18.), w3=(-6., 68., 16.)), 1.7)
    c['walk'] = walk(8)
    c['raise'] = tween((REST, RAISE, 5))
    c['cut1'] = tween((RAISE, CUT1, 2)) + [mix(CUT1, turn(CUT1, neck=(-2, 2), a1=-6.), 1)]
    c['cut2'] = tween((CUT1, CUT2, 2)) + tween((CUT2, turn(CUT2, neck=(-1, 2)), 2))
    c['back'] = tween((CUT2, REST, 4))
    c['squat'] = tween((REST, SQUAT, 4))
    c['fly'] = tween((SQUAT, FLY, 2)) + [turn(FLY, w0=(d, 0, 0), w1=(d * .8, 0, 0), w2=(d * .6, 0, 0), w3=(d * .4, 0, 0)) for d in (0, 16, 30, 14)]
    c['dive'] = tween((FLY, DIVE, 2))
    c['land'] = tween((DIVE, LAND, 1)) + [turn(LAND, hip=(0, 3), neck=(-2, 5), head=(-2, 6)), LAND] + tween((LAND, REST, 4))
    c['cast'] = tween((REST, SQUAT, 2), (SQUAT, OPEN, 3))
    c['casting'] = sway(8, OPEN, 1.2)
    c['release'] = tween((OPEN, turn(OPEN, w0=(-16., 6., 0), w1=(-12., 6., 0), w2=(-8., 6., 0), neck=(6, 2), head=(8, 2)), 2), (OPEN, dict(CUT2, vit=1), 2)) + [dict(CUT2, vit=1)] + tween((dict(CUT2, vit=1), OPEN, 2))
    c['fold'] = tween((REST, CROUCH, 3)) + tween((dict(BUD, w1=(-124., 50., 13.), w2=(-56., 50., 13.)), BUD, 2))
    c['bud'] = flower(6, BUD)
    c['bloom'] = tween((BUD, FLOWER, 3)) + [CROUCH] + tween((CROUCH, OPEN, 2), (OPEN, REST, 2))
    c['stagger'] = [{**d, 'eyex': round(1.4 * math.sin(i))} for i, d in enumerate(sway(6, DIZZY, 1.5))]
    c['hurt'] = [turn(REST, neck=(10, 2), head=(16, 2), hip=(3, 2), tilt=18., lid=1, a1=22., a2=18., b1=-34., b2=-30., w0=(-14., 0, 2.), w1=(-10., 0, 2.))]
    c['dying'] = tween((turn(REST, neck=(10, 2), head=(16, 2), tilt=18.), DIZZY, 3), (DIZZY, DEAD, 4)) + [turn(DEAD, head=(0, 1))]
    return c


def quadro(o):
    return kit.menor(draw(o), SCALE)


def build(path, c, cols=12):
    from concurrent.futures import ProcessPoolExecutor
    poses = [o for k in c for o in c[k]]
    with ProcessPoolExecutor(6) as ex:
        ims = list(ex.map(quadro, poses, chunksize=4))
    w, h = ims[0].size
    a = np.stack([np.asarray(i)[..., 3] for i in ims]).max(0) > 0      # recorta a margem que nenhum quadro usa
    ys, xs = np.nonzero(a.any(1))[0], np.nonzero(a.any(0))[0]
    x0, x1, y0, y1 = xs[0], xs[-1] + 1, ys[0], ys[-1] + 1
    ims = [i.crop((x0, y0, x1, y1)) for i in ims]
    w, h = ims[0].size
    s = Image.new('RGBA', (cols * w, -(-len(ims) // cols) * h))
    for i, im in enumerate(ims):
        s.paste(im, (i % cols * w, i // cols * h))
    q = s.convert('RGB').quantize(250, dither=0)
    a = np.asarray(s)[..., 3] > 0
    out = Image.fromarray(np.where(a, np.asarray(q) + 1, 0).astype(np.uint8), 'P')
    out.putpalette([0, 0, 0] + q.getpalette()[:750])
    out.save(path, transparency=0, optimize=True)
    i, table = 0, {}
    for k in c:
        table[k] = [i, len(c[k])]
        i += len(c[k])
    print(len(ims), 'quadros', os.path.getsize(path) // 1024, 'KB')
    print(dict(w=w, h=h, cols=cols, ax=round(AX * SCALE) - int(x0), ay=round(AY * SCALE) - int(y0), clips=table))


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    if len(sys.argv) > 1:                                  # prova rápida: poses principais numa folha ampliada
        L = [FLOWER, BUD, CROUCH, {}, OPEN, RAISE, CUT1, CUT2, SQUAT, FLY, DIVE, LAND, dict(fury=1), DIZZY, DEAD, walk(8)[2]]
        from concurrent.futures import ProcessPoolExecutor
        with ProcessPoolExecutor(6) as ex:
            ims = list(ex.map(quadro, L))
        w, h = ims[0].size
        f = Image.new('RGBA', (w * 4, h * 4), (20, 40, 40, 255))
        for i, im in enumerate(ims):
            f.alpha_composite(im, (i % 4 * w, i // 4 * h))
        f.resize((f.width * 2, f.height * 2), 0).save(sys.argv[1])
    else:
        build(os.path.join(here, '../../dist/isometrico/assets/ceifeira.png'), clips())

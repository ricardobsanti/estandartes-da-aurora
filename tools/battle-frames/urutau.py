# Mãe-da-Lua: o urutau da Clareira dos Carvalhos. Parada, é a ponta quebrada de um toco; acordada, abre olhos enormes,
# uma boca que não acaba e asas de casca. Mesmo kit de pintura 2D dos outros chefes; cada quadro é repintado.
#   python urutau.py            → dist/isometrico/assets/urutau.png
#   python urutau.py prova.png  → folha de prova das poses
import math, os, sys
import numpy as np
from PIL import Image
from pintura import *
import ermitao as kit

W, H, AX, AY = 420, 330, 210, 236        # a âncora é o pé, onde ela pousa
SCALE = .56
PENA = ramp('17161f 2c2831 4a4145 6e625e 988a7e c4b7a2 ece2cc')
FAR = ramp('12121b 211f29 37323a 524a4e 72675f')
PEITO = ramp('2c2831 4a4145 7a6c66 a89a8c d2c6b2 f4ecda')
MUSGO = ramp('1b2a26 2f4a38 4f7348 86a35c c2cf84')
OLHO = ramp('6a3410 c8781c ffbe34 ffe780 fffbe0')
BRASA = ramp('6a1418 c83a20 ff8430 ffd070 fffbe0')
BOCA = ramp('2c0a1c 64182e a83a4c dc7a78 f8c0ac')
BICO = ramp('201c26 4a4048 8a7c74 cfc0a4')
GARRA = ramp('1c1820 4a3c38 8c7460 d8c49c')
sin, cos, rad = math.sin, math.cos, math.radians
ell = lambda rx, ry, n=26: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * math.pi, n, endpoint=False)]

# spine: ângulo da coluna, do rabo para a cabeça (-90 é em pé). arm/hand/trail: ossos e leque da asa.
REST = dict(c=(4, -46), spine=-97., fat=1., long=1., head=(-6, -16), tilt=0., lid=.1, fury=0., mouth=0., tail=86., fan=8., look=0.,
            arm=80., hand=88., trail=80., reach=1., arm2=84., hand2=94., trail2=88., reach2=1., leg=0., legA=120., dizzy=0, puff=0., glow=0., dust=0.)
ANG = ('spine', 'tilt', 'tail', 'fan', 'arm', 'hand', 'trail', 'arm2', 'hand2', 'trail2', 'legA')


def pena(t, x, y, a, L, w, T, k=0, barras=True):
    """Uma pena comprida, com raque clara e faixas escuras de casca."""
    f = [(0, -w * .55), (L * .3, -w), (L * .72, -w * .92), (L * .94, -w * .5), (L, 0), (L * .93, w * .6), (L * .68, w), (L * .25, w * .85), (0, w * .5)]
    m = t.blob(place(spline(f, 4), x, y, a), T, w * 1.2, bias=-.02)
    c, s = cos(rad(a)), sin(rad(a))
    if barras:
        for i in range(1, int(L // 13) + 1):
            d = i * 13 - 4 + (k * 5) % 7
            if d < L - 5:
                t.line([(x + c * d + s * w, y + s * d - c * w), (x + c * (d + 2) - s * w, y + s * (d + 2) + c * w)], T[1], m)
    t.line([(x + c * 3, y + s * 3), (x + c * L * .86, y + s * L * .86)], T[-2], m)
    return m


def asa(t, sx, sy, arm, hand, trail, reach, T, far):
    """Braço, mão e leque: fechada, vira o manto da ave; aberta, as pontas se separam como dedos."""
    A, Hd = rad(arm), rad(hand)
    la, lh = 30 * (.55 + .45 * reach), 26 * (.45 + .55 * reach)
    ex, ey = sx + cos(A) * la, sy + sin(A) * la
    hx, hy = ex + cos(Hd) * lh, ey + sin(Hd) * lh
    sp = trail - hand
    aberta = min(1, abs(sp) / 60)
    n1, n2 = 7, 7
    for i in range(n2):                                          # secundárias, do corpo para fora
        k = i / (n2 - 1)
        x, y = sx + (ex - sx) * k, sy + (ey - sy) * k
        pena(t, x, y, trail + (1 - k) * 8 * aberta - (1 - aberta) * 3 * (k - .5), (52 + 10 * k) * (.82 + .18 * reach), 9.6, T, i + 1)
    for i in range(n1, -1, -1):                                  # primárias: da que encosta nas secundárias à da ponta
        k = i / n1                                               # 1 encosta nas secundárias
        x, y = hx + (ex - hx) * k, hy + (ey - hy) * k
        pena(t, x, y, hand + sp * k ** .9, (80 - 18 * k - 8 * (i == 0)) * (.74 + .26 * reach), 8.4 - 1.4 * (i == 0), T, i)
    # Coberteiras: três fileiras de escamas sobre os ossos, com pontas claras.
    U = T if far else PENA
    p = spline([(sx, sy), (ex, ey), (hx, hy), (hx + cos(Hd) * 12, hy + sin(Hd) * 12)], 6, False)
    dx, dy = cos(rad(trail)), sin(rad(trail))
    for row, (off, r) in enumerate(((17, 8.2), (8, 7.6))):
        for j in range(1, len(p) - 1, 2):
            x, y = p[j][0] + dx * off * (.6 + .4 * reach), p[j][1] + dy * off * (.6 + .4 * reach)
            t.blob(place(spline([(-r, -r * .7), (r * .4, -r * .8), (r * 1.2, 0), (r * .4, r * .8), (-r, r * .7)], 4), x, y, trail), U[1:], r, bias=.02 - .06 * (row == 0))
            if not far and (j + row) % 4 == 1:
                t.dots([(x + dx * r * .8, y + dy * r * .8), (x + dx * r * .5, y + dy * r * .5)], PENA[5])
    t.tube(p, 8.4, 4.2, U[1:] if not far else U, bias=.05)
    if not far:
        for j in range(2, len(p) - 5):                           # musgo rente ao osso, em fiapos
            if rnd(j, 11) > .45:
                x, y = p[j]
                t.line([(x - 3, y - 2 + 3 * rnd(j, 5)), (x + 3 * rnd(j, 3), y - 3 + 3 * rnd(j, 7))], MUSGO[2 + j % 3])
                t.dots([(x - 1, y)], MUSGO[1])


def rabo(t, x, y, a, fan):
    for i in (-2, 2, -1, 1, 0):
        pena(t, x, y, a + i * fan, 78 - 6 * abs(i), 8.6, PENA[:6] if i else PENA[1:], i + 2)


def pe(t, x, y, a, L, far=False):
    c, s = cos(rad(a)), sin(rad(a))
    fx, fy = x + c * L, y + s * L
    t.tube([(x, y), (x + c * L * .5 + 3, y + s * L * .5), (fx, fy)], 5.4, 3.2, FAR if far else PENA[1:6])
    for i, d in enumerate((-46, -12, 22, 130)):
        b = rad(a + d)
        k = 13 if d < 90 else 9
        q = [(fx, fy), (fx + cos(b) * k * .6, fy + sin(b) * k * .6), (fx + cos(b + .5) * k, fy + sin(b + .5) * k)]
        t.tube(q, 2.8, 1., GARRA[:3] if far else GARRA)


def tronco(t, o, cx, cy):
    """Corpo: gota alongada, riscos de casca e o peito claro com a meia-lua."""
    L, w = 40 * o['long'], 27 * o['fat'] + o['puff'] * 4
    A = o['spine']
    f = [(-L - 6, 0), (-L * .7, -w * .74), (-L * .1, -w), (L * .6, -w * .86), (L * 1.05, -w * .5), (L * 1.12, 0), (L * 1.02, w * .56), (L * .5, w * .92), (-L * .2, w), (-L * .75, w * .7)]
    m = t.blob(place(spline(f, 5), cx, cy, A), PENA[1:], 17, bias=-.03)
    q = lambda u, v: tuple(place([(u, v)], cx, cy, A)[0])
    # Peito (o lado da frente é o de v negativo quando ela está em pé e olha para a esquerda).
    g = [(-L * .5, -w * .62), (0, -w * .88), (L * .55, -w * .74), (L * .84, -w * .3), (L * .5, w * .06), (-L * .1, w * .1), (-L * .55, -w * .16)]
    t.blob(place(spline(g, 5), cx, cy, A), PEITO[1:], 12, bias=-.05, ink=None)
    for j in range(5):                                           # escamas do peito, cada fileira com a ponta clara
        for i in range(4):
            u, v = L * (.62 - j * .27), -w * (.82 - i * .27 - (j % 2) * .13)
            if v > w * .12:
                continue
            e = t.mask(place([(4, -4.4), (-3, -4.2), (-7.5, 0), (-3, 4.2), (4, 4.4)], *q(u, v), A)) & m
            t.put(e, PEITO[2 + (i + j) % 2])
            t.line([q(u - 2, v - 4.4), q(u - 7.5, v), q(u - 2, v + 4.4)], PEITO[1], m)
            t.line([q(u - 1, v - 2), q(u - 5, v)], PEITO[5 if i < 2 else 4], m)
    for i in range(30):                                          # veios de casca, compridos, com o brilho ao lado
        u, v = -L * 1.0 + rnd(i, 3) * L * 1.9, -w * .92 + rnd(i, 5) * w * 1.75
        h = 7 + 12 * rnd(i, 7)
        if -w * .7 < v < w * .1 and -L * .6 < u < L * .6 and i % 3:
            continue
        t.line([q(u, v), q(u - h * .5, v + 1.5), q(u - h, v)], PENA[1], m)
        t.line([q(u, v + 1.6), q(u - h * .6, v + 3)], PENA[4 + i % 2], m)
    for u, v, r in ((L * .1, w * .5, 5), (-L * .5, w * .1, 4)):  # nós da madeira
        t.blob(place(ell(r * 1.5, r), *q(u, v), A), PENA[:4], r, bias=-.12, ink=PENA[1])
    for r, c in ((9.5, PENA[6]), ):                              # meia-lua do peito
        lua = [(cos(e) * r, sin(e) * r) for e in np.linspace(-2.2, 2.2, 14)] + [(cos(e) * r * .82 - 4.2, sin(e) * r * .82) for e in np.linspace(2.0, -2.0, 12)]
        x, y = q(L * .32, -w * .42)
        lm = t.flat(place(lua, x, y, A + 90 + 20), c)
        if o['glow'] > .3:
            t.put(lm, OLHO[4])
    return m


def cabeca(t, o, x, y):
    """Larga e achatada, com dois galhinhos na testa. A boca rasga até atrás dos olhos."""
    a, op, w = o['tilt'], o['mouth'], 1 + o['puff'] * .06
    q = lambda u, v: tuple(place([(u, v)], x, y, a)[0])
    T = lambda pts: place(spline(pts, 5), x, y, a)
    # Galhinhos quebrados: por trás do contorno da cabeça.
    for u, v, b, L in ((9, -20, -64 + o['look'] * 4, 19), (-15, -19, -112 + o['look'] * 4, 15)):
        px, py = q(u, v)
        b = rad(b + a)
        tp = (px + cos(b) * L, py + sin(b) * L)
        t.tube([(px, py + 3), (px + cos(b) * L * .5 + 2, py + sin(b) * L * .5), tp], 5, 2.8, PENA[1:6])
        t.dots([tp, (tp[0] + 1, tp[1])], PENA[5])
        t.blob(place(ell(4.6, 3, 10), px + 1, py - 1, a), MUSGO[1:], 4)
    if op > .04:                                                 # queixo e goela, atrás do rosto
        d = 36 * op
        t.blob(T([(-34 * w, 0), (-34 * w, 9 + d * .5), (-27, 13 + d * .95), (-14, 15 + d * 1.1), (4, 14 + d * 1.04), (16, 11 + d * .8), (23 * w, 8 + d * .36), (24 * w, 0)]), PENA[1:6], 10, bias=-.08)
        t.blob(T([(-30 * w, 0), (-30 * w, 8 + d * .44), (-24, 9 + d * .82), (-13, 10 + d * .95), (3, 9 + d * .9), (13, 7 + d * .68), (19 * w, 6 + d * .28), (20 * w, 0)]), BOCA[:3], 15, bias=-.2, ink=BOCA[0])
        if op > .3:
            t.flat(T([(-20 * w, 2), (-18, 6 + d * .52), (-8, 7 + d * .66), (4, 6 + d * .58), (10 * w, 2)]), BOCA[0])
            for i in range(9):                                   # cerdas em volta da goela
                u = -27 + i * 5.6
                v = 10 + d * (.62 + .42 * sin((i + .6) / 9 * math.pi))
                t.line([q(u, v), q(u * .82 - 1, v - 5 - 3 * (i % 2))], BOCA[3] if i % 2 else BOCA[4])
    for i, (u, L) in enumerate(((-24, 9), (-17, 13), (-3, 10), (3, 15), (17, 10), (22, 7))):
        px, py = q(u, -15)
        b = rad(-92 + u * 1.1 + a + o['look'] * 2)
        t.tube([(px, py), (px + cos(b) * (L + 6), py + sin(b) * (L + 6))], 4.6, 1.2, PENA[1:5], smooth=False)
    f = [(-35 * w, 2), (-34 * w, -10), (-25, -20), (-9, -24), (9, -23), (22, -16), (27 * w, -3), (22 * w, 8), (6, 10 - 4 * op), (-12, 9 - 5 * op), (-28, 9 - 3 * op)]
    m = t.blob(T(f), PENA[1:], 15, bias=.0)
    for i in range(12):                                          # riscos de casca na testa
        u = -26 + i * 4.4
        t.line([q(u, -21 + abs(u) * .16), q(u + 2, -13 + rnd(i, 2) * 5)], PENA[2 if i % 2 else 5], m)
    t.blob(T([(2, -23), (10, -25), (19, -19), (24, -10), (17, -15), (9, -19)]), MUSGO, 5, bias=.02)
    # Olhos: o de trás é menor. A pálpebra desce como casca; fechada, sobra a fenda por onde ela enxerga.
    pal = BRASA if o['fury'] > .5 else OLHO
    for u, v, r in ((-23, -3, 9), (2, -3, 11.4)):
        ex, ey = q(u, v)
        o['lid'] > .92 or t.blob(place(ell(r + 2.6, r + 2.2), ex, ey, a), PENA[:3], 7, bias=-.1)
        if o['lid'] > .92:
            e = t.blob(place(spline([(-r - 3, 1), (-r * .4, -r * .8), (r * .6, -r * .7), (r + 3, 2), (r * .3, r * .8), (-r * .6, r * .7)], 4), ex, ey, a), PENA[1:6], 9, bias=-.02, ink=PENA[1])
            for i in range(4):
                t.line([q(u - r + i * 5, v - r * .5 + i % 2), q(u - r + i * 5 + 4, v - 1)], PENA[2 if i % 2 else 5], e)
            s0, s1 = q(u - r * .8, v + 2), q(u + r * .8, v + 2)
            t.line([s0, q(u, v + 3), s1], PENA[0], e)
            if o['glow'] > 0:
                t.line([q(u - r * .4, v + 2), q(u + r * .4, v + 2)], pal[2 + (o['glow'] > .6)], e)
            continue
        e = t.blob(place(ell(r, r), ex, ey, a), pal[1:], r * .95, bias=.12)
        if o['dizzy']:
            for i in range(20):
                b, rr = i * .62, r * (.9 - i * .042)
                t.set(ex + cos(b) * rr, ey + sin(b) * rr, PENA[0])
        else:
            pr = r * (.36 - .1 * (o['fury'] > .5))
            t.flat(place(ell(pr, pr * 1.25, 14), ex - (3.2 if u < -10 else 2.8) + o['look'] * .8, ey + 1.4), PENA[0])
            t.dots([(ex - r * .5, ey - r * .5), (ex - r * .5 + 1, ey - r * .5), (ex - r * .5, ey - r * .5 + 1), (ex + r * .4, ey + r * .45)], pal[4])
        if o['lid'] > .05:
            cut = [(-r - 3, -r - 3), (r + 3, -r - 3), (r + 3, -r + 2 * r * o['lid']), (0, -r + 2 * r * o['lid'] - 2), (-r - 3, -r + 2 * r * o['lid'])]
            k = t.mask(place(cut, ex, ey, a)) & e
            t.put(k, PENA[3])
            t.line(place([(-r, -r + 2 * r * o['lid']), (0, -r + 2 * r * o['lid'] - 2), (r, -r + 2 * r * o['lid'])], ex, ey, a), PENA[0], e)
        z, g = (1 if u > -10 else -1), 3 + 3.5 * o['fury']           # sobrancelha de casca, mais dura em fúria
        t.blob(T([(u - z * (r + 1), v - r * .5 + g * .55), (u - z * r * .3, v - r * .78 + g * .2), (u + z * (r + 3), v - r * .72 - 2), (u + z * (r + 5), v - r * 1.15 - 4), (u, v - r * 1.4), (u - z * (r + 2), v - r * 1.0 + g * .2)]), PENA[1:6], 5, bias=.02)
    # Bico curto de gancho e as cerdas em volta.
    t.blob(T([(-21, 0), (-15, -5), (-9, 0), (-11, 6), (-16, 12 + 3 * op), (-19, 6)]), BICO, 5, bias=.06)
    t.dots([q(-17, 1), q(-13, 1)], BICO[0])
    if op <= .04:
        t.line([q(-31, 5), q(-22, 8), q(-16, 7)], PENA[0], m)
        t.line([q(-12, 7), q(2, 9), q(20, 4)], PENA[0], m)
    for u, v, du, dv in ((-28, 7, -7, 4), (-24, 9, -4, 7), (13, 8, 6, 5), (18, 6, 8, 2)):
        t.line([q(u, v), q(u + du, v + dv)], PENA[4])


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    cx, cy = o['c']
    A = rad(o['spine'])
    ax, ay = cos(A), sin(A)
    L = 40 * o['long']
    sh = (cx + ax * L * .62, cy + ay * L * .62)
    asa(t, sh[0] - 7 * abs(ay) + 1, sh[1] - 2, o['arm2'], o['hand2'], o['trail2'], o['reach2'], FAR, True)
    rabo(t, cx - ax * L * .82, cy - ay * L * .82, o['tail'], o['fan'])
    if o['leg'] > .05:
        pe(t, cx - ax * 16 - 9, cy - ay * 16 + 4, o['legA'] + 10, 34 * o['leg'], True)
    tronco(t, o, cx, cy)
    if o['leg'] > .05:
        pe(t, cx - ax * 16 + 4, cy - ay * 16 + 8, o['legA'], 38 * o['leg'])
    else:                                                        # pousada: só os dedos na beira do toco
        for x in (-16, 0):
            for d in (-6, 0, 6):
                t.tube([(x + d * .5, -7), (x + d * .9, -1), (x + d - 1, 5)], 3.6, 1.6, GARRA)
    hx, hy = cx + ax * L * 1.02 + o['head'][0], cy + ay * L * 1.02 + o['head'][1] + 12
    aberta = abs(o['trail'] - o['hand']) > 34
    nx, ny = cx + ax * L * .7, cy + ay * L * .7
    gw = 21 + 3 * o['puff']
    n = t.blob(np.concatenate([place([(-gw * .3, -gw), (gw * .5, -gw * .9)], nx, ny, math.degrees(math.atan2(hy + 4 - ny, hx - nx))), place([(6, -gw), (16, 0), (6, gw)], hx, hy + 2, math.degrees(math.atan2(hy + 4 - ny, hx - nx))), place([(gw * .5, gw * .9), (-gw * .3, gw)], nx, ny, math.degrees(math.atan2(hy + 4 - ny, hx - nx)))]), PENA[1:], 14, bias=-.06)
    for i in range(16):
        k, e = rnd(i, 21), (rnd(i, 23) - .5) * 34
        x, y = nx + (hx - nx) * k - ay * e, ny + (hy - ny) * k + ax * e
        t.line([(x, y), (x - ax * 9, y - ay * 9)], PENA[1 if i % 2 else 5], n)
    if aberta:
        cabeca(t, o, hx, hy)
        asa(t, sh[0] + 9 * abs(ay), sh[1] + 3, o['arm'], o['hand'], o['trail'], o['reach'], PENA[:6], False)
    else:
        asa(t, sh[0] + 9 * abs(ay), sh[1] + 3, o['arm'], o['hand'], o['trail'], o['reach'], PENA[:6], False)
        cabeca(t, o, hx, hy)
    return t.image()


def mix(a, b, k, ease=True):
    A, B, out = {**REST, **a}, {**REST, **b}, {}
    e = k * k * (3 - 2 * k) if ease else k
    for key, v in A.items():
        w = B[key]
        out[key] = tuple(p + (q - p) * e for p, q in zip(v, w)) if isinstance(v, tuple) else (w if k > .5 else v) if key in ('dizzy',) else v + (w - v) * e
    return out


def tween(*ks):
    return [mix(a, b, (i + 1) / n) for a, b, n in ks for i in range(n)]


def turn(o, **d):
    o = {**REST, **o}
    return {**o, **{k: tuple(p + q for p, q in zip(o[k], v)) if isinstance(v, tuple) else o[k] + v for k, v in d.items()}}


# ---------- Poses ----------
TOCO = dict(c=(2, -50), spine=-93., fat=.8, long=1.16, head=(-1, -9), tilt=58., lid=1., tail=88., fan=3., arm=86., hand=89., trail=87., arm2=88., hand2=92., trail2=90., reach=.96, reach2=.96)
FURIA = dict(fury=1., puff=1.2, mouth=.6, head=(-10, -13), fan=13., arm=70., hand=76., trail=62., arm2=96., hand2=106., trail2=96., c=(3, -45))
ALTO = dict(c=(0, -52), spine=-70., tail=62., fan=15., head=(-15, -4), arm=-52., hand=-84., trail=2., reach=1.12, arm2=-128., hand2=-112., trail2=-190., reach2=1.05, leg=.75, legA=104.)
BAIXO = dict(ALTO, c=(0, -58), arm=20., hand=52., trail=88., arm2=160., hand2=128., trail2=92., leg=.7, tail=66.)
PLANA = dict(c=(2, -52), spine=-162., tail=14., fan=12., head=(-10, 2), tilt=-6., arm=-34., hand=-58., trail=14., reach=1.1, arm2=-128., hand2=-140., trail2=-206., reach2=1.06, leg=.35, legA=40.)
GARRAS = dict(c=(10, -58), spine=-58., tail=78., fan=19., head=(-22, 2), tilt=10., mouth=.7, fury=0., arm=-60., hand=-76., trail=16., reach=1.16, arm2=-122., hand2=-104., trail2=-196., reach2=1.1, leg=1.18, legA=150.)
TAPA0 = dict(c=(6, -52), spine=-84., tail=72., fan=16., head=(-12, -8), tilt=-10., mouth=.2, arm=-76., hand=-60., trail=20., reach=1.18, arm2=-130., hand2=-120., trail2=-190., leg=.5, legA=100.)
TAPA1 = dict(c=(0, -50), spine=-104., tail=60., fan=18., head=(-16, -4), tilt=6., mouth=.6, arm=150., hand=176., trail=104., reach=1.22, arm2=-150., hand2=-128., trail2=-200., leg=.5, legA=96.)
ENCOLHE = dict(c=(8, -34), spine=-80., fat=1.1, long=.86, head=(-14, -4), tilt=-8., lid=.3, arm=64., hand=70., trail=52., arm2=100., hand2=112., trail2=104., tail=70., puff=.6)
INSPIRA = dict(c=(7, -46), spine=-80., fat=1.12, head=(4, -14), tilt=22., lid=.55, puff=1.3, arm=74., hand=80., trail=66., arm2=92., hand2=104., trail2=98.)
CANTA = dict(c=(0, -47), spine=-106., fat=.98, head=(-14, -8), tilt=-10., mouth=1.05, puff=.8, arm=52., hand=58., trail=30., arm2=122., hand2=136., trail2=150., reach=1.04, reach2=1.02, fan=14., glow=1.)
CHAMA = dict(c=(2, -50), spine=-92., head=(-5, -15), tilt=0., mouth=.12, lid=0., glow=1., puff=.8, arm=-40., hand=-78., trail=26., reach=1.18, arm2=-140., hand2=-104., trail2=-208., reach2=1.14, fan=16., tail=88.)
SOLTA = dict(CHAMA, c=(-3, -46), spine=-108., head=(-14, -8), mouth=1.1, arm=6., hand=-14., trail=64., arm2=176., hand2=196., trail2=118., tilt=-8.)
TONTA = dict(c=(8, -38), spine=-68., fat=1.05, head=(-20, 10), tilt=-26., dizzy=1, mouth=.28, arm=58., hand=70., trail=24., arm2=128., hand2=132., trail2=112., reach=.98, tail=70., fan=17.)
MORTA = dict(c=(8, -22), spine=-24., fat=1.02, head=(-4, 14), tilt=24., lid=1., mouth=.18, arm=22., hand=16., trail=26., arm2=170., hand2=172., trail2=164., reach=1., tail=172., fan=10., leg=0.)


def respira(n, base=None, amp=1.):
    B, out = {**REST, **(base or {})}, []
    for i in range(n):
        a = i / n * 2 * math.pi
        s = sin(a)
        out.append(turn(B, c=(.3 * s * amp, -1.1 * s * amp), puff=.5 * s * amp, head=(1.2 * amp * sin(a - .7), -1.3 * amp * sin(a - .5)), tilt=2.6 * amp * sin(a - .9), tail=2 * amp * sin(a - 1.2),
                        arm=1.6 * amp * sin(a - .4), hand=2 * amp * sin(a - .9), trail=2.6 * amp * sin(a - 1.2), arm2=-1.6 * amp * sin(a - .4), hand2=-2 * amp * sin(a - .9), trail2=-2.6 * amp * sin(a - 1.2), look=1.2 * sin(a - .3)))
    return out


def voo(n, amp=1.):
    """Batida completa: desce depressa, sobe dobrando a mão; o corpo sobe quando a asa desce."""
    out = []
    for i in range(n):
        u = i / n
        k = .5 - .5 * cos(2 * math.pi * (u * 1.16 if u < .43 else .5 + (u - .43) * .877))
        o = mix(ALTO, BAIXO, k, False)
        sobe = max(0, sin(2 * math.pi * (u - .5)))
        out.append(turn(o, hand=26 * sobe, hand2=-26 * sobe, reach=-.16 * sobe, reach2=-.16 * sobe, c=(0, 5 * cos(2 * math.pi * u - .6) * amp), tilt=3 * sin(2 * math.pi * u)))
    return out


def clips():
    c = {}
    c['sleep'] = [turn(TOCO, glow=max(0, sin(i / 8 * 6.283)) * .9, puff=.16 * sin(i / 8 * 6.283), c=(0, -.7 * sin(i / 8 * 6.283))) for i in range(8)]
    ab = dict(TOCO, lid=.0, glow=1.)
    c['wake'] = tween((TOCO, ab, 3), (ab, dict(ENCOLHE, lid=0.), 3), (dict(ENCOLHE, lid=0.), dict(CHAMA, mouth=1.1), 3), (dict(CHAMA, mouth=1.1), {}, 3))
    c['idle'] = respira(10)
    c['idle'][7]['lid'] = 1.
    c['fury'] = respira(8, FURIA, 1.6)
    c['fly'] = voo(8)
    c['glide'] = [turn(PLANA, arm=3 * sin(i / 4 * 6.283), hand=4 * sin(i / 4 * 6.283 - .6), hand2=-4 * sin(i / 4 * 6.283 - .6), c=(0, sin(i / 4 * 6.283))) for i in range(4)]
    c['crouch'] = tween((REST, ENCOLHE, 4))
    c['claw'] = tween((PLANA, GARRAS, 3)) + [turn(GARRAS, c=(-3, 3), mouth=.25)]
    c['slap'] = tween((TAPA0, TAPA1, 3)) + [turn(TAPA1, arm=8, hand=10, trail=6)]
    c['hover'] = tween((GARRAS, TAPA0, 4))
    c['land'] = tween((ALTO, dict(BAIXO, leg=.2), 2), (dict(BAIXO, leg=.2), dict(ENCOLHE, lid=0.), 2), (dict(ENCOLHE, lid=0.), {}, 2))
    c['sing0'] = tween((REST, INSPIRA, 5))
    c['sing1'] = tween((INSPIRA, CANTA, 2)) + [turn(CANTA, mouth=d, head=(e, 0), tilt=e * 2, trail=e * 3, trail2=-e * 3) for d, e in ((-.12, 1), (.04, -1), (-.1, 1.4), (.02, -.6))]
    c['back'] = tween((CANTA, REST, 4))
    c['cast'] = tween((REST, dict(ENCOLHE, lid=1.), 2), (dict(ENCOLHE, lid=1.), CHAMA, 3))
    c['casting'] = [turn(o, arm=5 * sin(i / 8 * 6.283), arm2=-5 * sin(i / 8 * 6.283), hand=7 * sin(i / 8 * 6.283 - .7), hand2=-7 * sin(i / 8 * 6.283 - .7)) for i, o in enumerate(respira(8, CHAMA, 1.2))]
    c['release'] = tween((CHAMA, turn(CHAMA, arm=-14, arm2=14, puff=1), 1), (turn(CHAMA, arm=-14, arm2=14, puff=1), SOLTA, 2), (SOLTA, CHAMA, 3))
    c['freeze'] = tween((REST, ENCOLHE, 2), (dict(ENCOLHE, lid=.6), TOCO, 3))
    c['frozen'] = [turn(TOCO, glow=.5 + .5 * sin(i / 6 * 6.283), c=(.6 * (i % 2), 0)) for i in range(6)]
    grita = dict(CANTA, mouth=1.35, puff=1.8, arm=20., hand=10., trail=52., arm2=164., hand2=176., trail2=122., head=(-13, -13), tilt=-4.)
    c['echo'] = tween((ab, grita, 3)) + [turn(grita, mouth=d, head=(e, 0)) for d, e in ((-.1, 1.4), (.03, -1.2), (-.12, 1))]
    c['stagger'] = [turn(o, tilt=8 * sin(i / 6 * 6.283), head=(3 * sin(i / 6 * 6.283), 2 * cos(i / 6 * 6.283))) for i, o in enumerate(respira(6, TONTA, 1.4))]
    c['hurt'] = [turn(REST, c=(6, 2), head=(13, 5), tilt=20., lid=.75, mouth=.6, puff=1.4, arm=-26., hand=-36., trail=-44., arm2=24., hand2=30., trail2=34.)]
    c['dying'] = tween((dict(c['hurt'][0]), TONTA, 3), (TONTA, MORTA, 4), (MORTA, turn(MORTA, c=(0, 1)), 2))
    return c


def quadro(o):
    return kit.menor(draw(o), SCALE)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    if len(sys.argv) > 1:
        c = clips()
        prova(sys.argv[1], [TOCO, {}, c['fury'][2], ENCOLHE, ALTO, BAIXO, PLANA, GARRAS, TAPA0, TAPA1, INSPIRA, CANTA, CHAMA, SOLTA, c['echo'][3], TONTA, c['hurt'][0], MORTA], quadro, 6)
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/urutau.png'), clips(), quadro, 12, (W, AX, AY, SCALE))

# Sapo-Sineiro: mini-chefe da Aldeia Afogada (Capítulo III). Engoliu o sino da capela quando a água subiu; quando incha o papo,
# a pele fica fina e o bronze aparece aceso lá dentro. Mesmo kit de pintura 2D dos outros; olha para a esquerda.
#   python sineiro.py            → dist/isometrico/assets/sineiro.png
#   python sineiro.py prova.png  → folha de prova
import math, os, sys
import numpy as np
from scipy import ndimage as nd
from pintura import *
import ermitao as kit

W, H, OX, OY = 300, 292, 150, 206            # a âncora é o chão, no meio do corpo
EK = .56
PELE = ramp('0c1518 15252a 20383a 2f4f48 466a56 6c8864 a2aa7a')
FUNDO = ramp('0a1216 101e22 182c2e 223e3c 325248')
VENTRE = ramp('2a2a24 4c4632 766a46 a4925e ccb880 ece0ac')
PAPO = ramp('5a2c1a 94501f cc8430 f0b650 ffe08a fff8d0')
BRONZE = ramp('1a1a1c 38302a 5e4c34 8c7244 bca060 ecd894')
MUSGO = ramp('14261c 233f27 3c5c2e 607c3a 94a450')
CERA = ramp('6a5a48 a89474 dccca0 fff6d8')
CORDA = ramp('3a2a20 6a4e34 a07c50 d0ae78')
GOELA = ramp('240c14 4c1820 7c2c30 b05048')
OURO = ramp('6a3a12 c07c1c f4c040 fff0a0')
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=30: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]

REST = dict(ph=0., sq=1., x=0., y=0., lean=0., papo=.22, luz=.15, sino=0., gap=0., lid=.3, olhar=0., fury=0, dizzy=0, legs=0., braco=0., cinza=0., vela=1.)
_n = np.random.RandomState(4)
MANCHA = nd.gaussian_filter(_n.rand(H, W), 5)
MANCHA = (MANCHA - MANCHA.min()) / (MANCHA.max() - MANCHA.min())
VERRUGAS = [(_n.rand() * 150 - 62, -_n.rand() * 96 - 6, 1.8 + _n.rand() * 2.6) for _ in range(54)]


def sino(t, x, y, s, a, aceso, clip=None):
    """O sino visto pela pele: silhueta de bronze, boca acesa e o badalo. a: balanço em graus."""
    P = lambda p: place([(u * s, v * s) for u, v in p], x, y, a)
    corpo = spline([(-6, -22), (6, -22), (11, -14), (13, 2), (20, 13), (0, 17), (-20, 13), (-13, 2), (-11, -14)], 5)
    m = t.blob(P(corpo), BRONZE[:5] if aceso > .5 else BRONZE[:4], 10 * s, ink=BRONZE[0], bias=.05)
    t.line(P([(-12, -6), (12, -6)]), BRONZE[5 if aceso > .5 else 3], m)
    t.line(P([(-14, 6), (14, 6)]), BRONZE[1], m)
    t.flat(P(place(ell(16, 3.6, 18), 0, 13)), PAPO[5] if aceso > .6 else PAPO[3], BRONZE[0])
    b = place([(0, 13)], 0, 0, -a * .9)[0]
    t.flat(P(place(ell(4, 4, 10), b[0], b[1] + 5)), BRONZE[1], None)


def mao(t, x, y, d, T, s=1.):
    """Mão ou pé: três dedos com bolotas na ponta."""
    for k, l in ((-8, 9), (0, 12), (8, 9)):
        t.tube([(x, y - 3), (x + d * l * .6 * s, y + k * .32 - 1), (x + d * l * s, y + k * .45 + 1)], 3.4 * s, 2.3 * s, T, smooth=False)
        t.blob(place(ell(3.1 * s, 2.5 * s, 10), x + d * l * s, y + k * .45 + 1), T, 3)


def vela(t, x, y, h, ph, i, acesa):
    t.blob([(x - 4, y + 2), (x - 4, y - h), (x + 4, y - h), (x + 4, y + 2)], CERA, 4)
    t.dots([(x - 4, y - h + k) for k in range(2, 6 + i)] + [(x + 3, y - h + k) for k in range(1, 4)], CERA[3])
    t.dots([(x, y - h - 1), (x, y - h - 2)], INK)
    if acesa > .1:
        w = 2.4 * sin(ph * 2 * pi + i * 2)
        for k, c in ((1, PAPO[2]), (.7, PAPO[3]), (.42, PAPO[5])):
            t.flat(spline([(x - 3.6 * k, y - h - 4), (x - 2 * k + w * .3, y - h - 9 * acesa), (x + w * k, y - h - 4 - 13 * k * acesa), (x + 2.4 * k + w * .3, y - h - 8 * acesa), (x + 3.6 * k, y - h - 4), (x, y - h - 2)], 4), c)


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, OX, OY)
    a = o['ph'] * 2 * pi
    q = o['sq']
    up = 14 * o['legs']                                          # no ar o corpo se estica
    y0 = o['y']
    # corpo: alarga quando abaixa, inclina em volta das patas de trás
    def B(p):
        p = np.array([(x * (1 + (1 - q) * .32), y * q * (1 + .1 * o['legs'])) for x, y in p], float)
        return place(p, o['x'], y0, o['lean'])
    pele = [tuple(int(v) for v in c) for c in PELE]
    if o['fury']:
        pele = ramp('14141c 26222a 3e3438 5e4a42 86684c b89464 e6cc94')
    fundo = FUNDO if not o['fury'] else ramp('101018 1c1a22 2c262c 443834 5e4a42')
    if o['cinza']:
        pele = ramp('14181c 262c30 3c4446 586260 7a8478 a2a894 ccccb4')
        fundo = pele[:5]
    T = pele[1:]
    tex = (MANCHA - .5) * .55
    L = o['legs']
    # --- pernas de lá
    quad = B([(34, -34)])[0]
    if L > .3:
        p = [tuple(quad), (quad[0] + 34, quad[1] + 12), (quad[0] + 12 + 20 * L, quad[1] + 26 + 24 * L), (quad[0] + 40, quad[1] + 40 + 34 * L)]
        t.tube(p[:3], 15, 7, fundo)
        t.tube(p[2:], 6, 4, fundo)
        mao(t, p[3][0], p[3][1], 1, fundo)
    omb = B([(-52, -34)])[0]
    m = (omb[0] - 12 - 16 * o['braco'], (-2 if L < .3 else omb[1] + 30) + min(0, y0) * (L > .3) - 26 * o['braco'])
    t.tube([tuple(omb), (omb[0] - 13, omb[1] + 14), m], 9, 5.5, fundo)
    mao(t, m[0], m[1], -1, fundo, .95)
    # --- tronco
    corpo = B(spline([(-58, -26), (-58, -58), (-36, -86), (0, -99), (38, -92), (68, -68), (80, -34), (70, -8), (24, 0), (-34, 0)], 6))
    M = t.blob(corpo, T, 34, tex=tex, bias=-.04)
    barriga = B(spline([(-60, -24), (-40, -36), (-12, -30), (6, -12), (0, 0), (-40, 1)], 6))
    t.put(t.blob(barriga, VENTRE[:5] if not o['cinza'] else pele[2:6], 18, ink=None, bias=-.12) & ~M, pele[0])
    for i, (x, y, r) in enumerate(VERRUGAS):
        if y > -24 and x < 8:
            continue
        u, v = B([(x, y)])[0]
        xi, yi = int(round(u)) + OX, int(round(v)) + OY
        if 4 < xi < W - 4 and 4 < yi < H - 4 and M[yi - 3:yi + 4, xi - 3:xi + 4].all():
            t.blob(place(ell(r + 1, r, 10), u, v), T[1:], r + .6, ink=pele[1], bias=.05)
    # --- o que cresceu nas costas: limo, taboa e as velas que os devotos deixaram
    for i in range(30):
        x = -22 + 92 * i / 29
        topo = -99 + (max(0, x) / 78) ** 2.2 * 58 + (min(0, x) / 60) ** 2 * 34
        u, v = B([(x, topo)])[0]
        h = 6 + 9 * rnd(i, 3)
        t.blob(place(ell(6 + 3 * rnd(i, 5), h * .62, 12), u, v + 3), MUSGO[:4], 6, ink=MUSGO[0] if i % 2 else None, bias=-.05 + .1 * (rnd(i, 8) - .5))
        for j in range(3):
            if rnd(i, j, 4) > .45:
                l = 5 + 10 * rnd(i, j)
                w = 2 * sin(a + i * .6)
                t.line([(u - 4 + j * 4, v), (u - 4 + j * 4 + w * .5, v - l * .6), (u - 3 + j * 4 + w, v - l)], MUSGO[2 + (i + j) % 3])
        if i % 4 == 1:                                           # limo que escorre pelo lado
            t.tube([(u, v + 4), (u + 2, v + 14), (u + 1 + sin(a + i), v + 22 + 10 * rnd(i, 6))], 3, 1.4, MUSGO[:4], ink=None)
    for x, y, l, i in ((58, -76, 50, 0), (66, -66, 38, 1)):
        u, v = B([(x, y)])[0]
        w = 3 * sin(a + i)
        t.line([(u, v), (u + 4 + w * .4, v - l * .5), (u + 7 + w, v - l)], MUSGO[2])
        t.line([(u + 1, v), (u + 5 + w * .4, v - l * .5), (u + 8 + w, v - l)], MUSGO[1])
        t.tube([(u + 5 + w * .7, v - l * .72), (u + 7 + w, v - l - 3)], 3.6, 3, CORDA[:3], smooth=False)
    for i, (x, y, h) in enumerate(((12, -98, 15), (28, -95, 9), (42, -88, 12))):
        u, v = B([(x, y)])[0]
        vela(t, u, v + 1, h, o['ph'], i, o['vela'])
    # --- coxa e pé de cá
    coxa = B([(44, -28)])[0]
    if L > .3:
        p = [tuple(coxa), (coxa[0] + 32, coxa[1] + 14), (coxa[0] + 4 + 16 * L, coxa[1] + 34 + 20 * L), (coxa[0] + 34, coxa[1] + 52 + 32 * L)]
        t.tube(p[:3], 20, 9, T)
        t.tube(p[2:], 8, 5, T)
        mao(t, p[3][0], p[3][1], 1, T, 1.15)
    else:
        pe = (coxa[0] - 16, y0 * .2 + 1)
        t.tube([(coxa[0] + 28, coxa[1] + 19), (coxa[0] + 4, coxa[1] + 28), pe], 7.5, 6, T)
        mao(t, pe[0], pe[1], -1, T, 1.2)
        t.blob(place(spline([(-30, 8), (-24, -18), (0, -31), (26, -23), (35, 2), (22, 21), (-8, 23)], 6), coxa[0], coxa[1], o['lean'] * .5), T, 21, tex=tex, bias=.02)
        for i in range(7):
            u, v = coxa[0] - 14 + 36 * rnd(i, 21), coxa[1] - 18 + 28 * rnd(i, 22)
            t.blob(place(ell(3 + rnd(i, 23), 2.4, 10), u, v), T[1:], 3, ink=pele[1], bias=.06)
    # --- papo: pele esticada e o sino lá dentro
    p = max(0, o['papo'])
    c = B([(-52 - 10 * p, -35 - 9 * p)])[0]
    rx, ry = 25 + 33 * p, 15 + 30 * p
    if c[1] + ry > y0 - 1 and L < .3:
        c = (c[0], y0 - 1 - ry)
    luz = o['luz']
    TP = VENTRE[1:] if p < .45 or o['cinza'] else [VENTRE[1], VENTRE[2], PAPO[0], PAPO[1], PAPO[2]]
    if o['cinza']:
        TP = pele[2:]
    m = t.blob(place(ell(rx, ry, 44), c[0], c[1], o['lean'] * .5), TP, 12 + 12 * p, bias=-.02)
    if p > .4 and not o['cinza']:
        yy, xx = np.nonzero(m)
        d = np.hypot((xx - OX - c[0]) / rx, (yy - OY - c[1] - 2) / ry)
        k = (1 - d) * 3.4 + 2.6 * luz + (((xx & 1) * 2 + (yy & 1) * 3) % 4) / 5 - .7
        pal = np.array(PAPO, np.uint8)
        hot = d < .97
        t.rgb[yy[hot], xx[hot]] = pal[np.clip(k[hot], 0, 5).astype(int)]
        for i in range(9):                                       # veias na pele fina
            g = i / 9 * 2 * pi + .3
            t.line([(c[0] + cos(g + j * .07 * (1 if i % 2 else -1)) * rx * (1 - j * .1), c[1] + sin(g + j * .07) * ry * (1 - j * .1)) for j in range(1, 5)], PAPO[0 if luz < .5 else 1], m)
        s = .62 + .5 * p
        sino(t, c[0] + 2, c[1] + 1, s, o['sino'], luz)
        t.line([(c[0] - rx * .62, c[1] - ry * .5), (c[0] - rx * .4, c[1] - ry * .72), (c[0] - rx * .12, c[1] - ry * .82)], PAPO[5], m)
    # --- cabeça: a metade de cima gira na dobradiça da boca
    g = o['gap']
    dob = (4, -56)
    def C(pt, k=1.):
        v = place(np.array(pt, float) - dob, dob[0], dob[1], g * k)
        return B(v)
    if g > 3:                                                    # goela
        t.flat(np.concatenate([C([(-84, -58), (-60, -60), (-20, -60), (4, -56)]), B([(4, -50), (-24, -42), (-62, -40), (-82, -46)])]), GOELA[0], pele[0])
        t.blob(B(spline([(-74, -46), (-40, -50), (-8, -52), (-20, -43), (-54, -39)], 5)), GOELA[1:], 5, ink=None)
        x, y = B([(-34, -52)])[0]
        for r, k in ((9, 1), (6, 3), (3, 5)):
            t.flat(place(ell(r * 1.6, r * min(1, g / 26), 16), x, y - g * .2), PAPO[k if luz > .3 else max(0, k - 2)])
        t.tube(B([(-86, -46), (-60, -38), (-26, -40), (2, -52)]), 5, 4, VENTRE[1:] if not o['cinza'] else pele[2:])
    topo = spline([(-90, -57), (-91, -70), (-78, -84), (-56, -92), (-30, -96), (-4, -90), (10, -74), (6, -56), (-30, -55), (-66, -54)], 6)
    m = t.blob(C(topo), T, 20, tex=tex, bias=.05)
    boca = C([(-91, -55), (-82, -58.5), (-60, -60.5), (-34, -59.5), (-12, -56), (4, -50), (8, -45)])
    t.line(boca, pele[0], None)
    t.line(boca + (0, -1), pele[0], None)
    t.line(boca + (2, -3), T[4], m)
    t.dots([tuple(C([(-84, -72)])[0]), tuple(C([(-83, -72)])[0]), tuple(C([(-76, -75)])[0])], pele[0])
    for i in range(8):
        u, v = C([(-70 + 70 * rnd(i, 31), -64 - 20 * rnd(i, 32))])[0]
        t.blob(place(ell(2.6 + 1.4 * rnd(i, 33), 2.2, 10), u, v), T[1:], 3, ink=pele[1], bias=.08)
    # corda do sino, que sobrou para fora da boca
    if not o['cinza']:
        u, v = C([(-22, -57)], .4)[0]
        w = 4 * sin(a) + o['sino'] * .25
        fio = spline([(u, v), (u + 2 + w * .3, v + 12), (u - 1 + w * .7, v + 25), (u + w, v + 36)], 6, False)
        t.tube([tuple(k) for k in fio[::5]], 2.6, 2.4, CORDA)
        for i in range(0, len(fio) - 2, 3):
            t.line([fio[i] + (-2, 1), fio[i] + (2, -1)], CORDA[0])
        for k in (-3, 0, 3):
            t.line([fio[-1], fio[-1] + (k, 6)], CORDA[2])
    # olhos: duas cúpulas douradas no alto da cabeça
    for i, (x, y, r) in enumerate(((-66, -91, 10.5), (-26, -98, 13))):
        u, v = C([(x, y)])[0]
        t.blob(place(ell(r + 4, r + 2.5, 24), u, v + 2), T, r + 2, bias=.05)
        lid = o['lid']
        if o['dizzy']:
            t.blob(place(ell(r, r - 1, 22), u, v), VENTRE[2:], r)
            pts = [(u + cos(k * .7 + a) * k * .52, v + sin(k * .7 + a) * k * .46) for k in range(2, int(r * 1.7))]
            t.line(pts, INK)
            continue
        if lid >= 1:
            t.blob(place(ell(r + 1, r, 22), u, v), T, r, bias=-.02, ink=pele[1])
            t.line([(u - r, v + 3), (u - r * .4, v + 6), (u + r * .5, v + 6), (u + r, v + 2)], pele[0])
            continue
        m = t.blob(place(ell(r, r - .5, 24), u, v), OURO[1:] if o['fury'] or luz > .5 else OURO, r + 1, bias=.12, ink=pele[0])
        px = u - 1.5 + o['olhar'] * 3
        t.put(t.mask(place(ell(r * .66, 2.6 + 1.6 * o['fury'], 18), px, v + .5)) & m, INK)
        t.dots([(u - r * .45, v - r * .45), (u - r * .45 + 1, v - r * .45), (u - r * .45, v - r * .45 + 1)], (255, 255, 244))
        if lid > 0 or o['fury']:
            k = max(lid, .34 * o['fury'])
            z = (1 if i else -1) * (4 if o['fury'] else 2)            # a pálpebra pesa para o meio da testa
            corte = [(u - r - 3, v - r + 2 * r * k + z), (u + r + 3, v - r + 2 * r * k - z)]
            t.put(t.mask([(u - r - 3, v - r - 4), (u + r + 3, v - r - 4)] + corte[::-1]) & m, T[2])
            t.line(corte, pele[0], m)
            t.line([(p[0], p[1] - 2) for p in corte], T[3], m)
    # --- braço de cá
    omb = B([(-12, -34)])[0]
    e = o['braco']
    if L > .3:
        m = (omb[0] - 20, omb[1] + 34)
        t.tube([tuple(omb), (omb[0] + 6, omb[1] + 18), m], 12, 6.5, T)
    else:
        m = (omb[0] - 12 - 22 * e, y0 * .2 + 3 - 34 * e)
        t.tube([tuple(omb), (omb[0] + 11, omb[1] * .55 - 12 * e), m], 12.5, 7, T, bias=.03)
    mao(t, m[0], m[1], -1, T, 1.15)
    return t.image()


def mix(a, b, k):
    k = k * k * (3 - 2 * k)
    A, B = {**REST, **a}, {**REST, **b}
    return {key: (B[key] if k > .5 else v) if key in ('fury', 'dizzy') else v + (B[key] - v) * k for key, v in A.items()}


tween = lambda *ks: [mix(a, b, (i + 1) / n) for a, b, n in ks for i in range(n)]


def loop(n, amp=1., pulsa=0., **base):
    """Respiração de sapo: o corpo sobe e desce devagar e o papo treme depressa."""
    B, out = {**REST, **base}, []
    for i in range(n):
        a = i / n * 2 * pi
        out.append({**base, 'ph': i / n, 'sq': B['sq'] + .022 * amp * sin(a), 'papo': B['papo'] + pulsa * (.5 + .5 * sin(a * 3)), 'lean': B['lean'] + .8 * amp * sin(a - .7), 'sino': B['sino'] * cos(a) if B['sino'] else 0})
    return out


SLEEP = dict(sq=.8, papo=.1, luz=0., lid=1., vela=0., gap=0.)
CROUCH = dict(sq=.7, lean=3, papo=.1, luz=.2, olhar=-1)
LEAP = dict(sq=1.1, legs=1., lean=22, papo=.1, luz=.3, gap=4)
DROP = dict(sq=1.04, legs=1., lean=-14, papo=.3, luz=.7, gap=14)
LAND = dict(sq=.62, papo=.5, luz=1., lid=.5, sino=26)
FULL = dict(papo=1., luz=.75, sq=1.03, lean=5, lid=.35)
TOLL = dict(papo=.94, luz=1., sq=.96, lean=-3, sino=30, lid=.6)
OPENM = dict(gap=30, papo=.12, luz=.6, lean=-6, sq=1.03, braco=.25)
BACKM = dict(gap=6, papo=.45, luz=.4, lean=7, sq=.92)
CAST = dict(papo=.8, luz=.9, sq=1.1, lean=9, braco=.8, olhar=0)
STILL = dict(papo=1.04, luz=.5, sq=.88, lid=0., olhar=0)
DIZZY = dict(dizzy=1, papo=.16, luz=.1, sq=.86, lean=-4, gap=9, vela=.4)
HURT = dict(papo=.3, luz=.4, sq=.9, lean=9, lid=.8, gap=12, vela=.5)
FALL = dict(papo=.05, luz=0., sq=.56, lid=1., gap=5, cinza=0., vela=0., lean=-3)


def clips():
    c = {}
    c['sleep'] = loop(8, 1.2, **SLEEP)
    c['wake'] = tween((SLEEP, dict(SLEEP, sq=.86, lid=.6, vela=.3), 3), (dict(SLEEP, sq=.86, lid=.6, vela=.3), dict(FULL, lid=0), 4), (dict(FULL, lid=0), dict(TOLL, lid=.2), 2), (TOLL, {}, 3))
    c['idle'] = loop(12, 1., .1)
    c['idle'][8] = dict(c['idle'][8], lid=1.)
    c['fury'] = loop(10, 1.6, .16, fury=1, papo=.5, luz=.8, sino=14)
    c['crouch'] = tween(({}, CROUCH, 5))
    c['leap'] = [mix(CROUCH, LEAP, .6), LEAP, dict(LEAP, lean=16)]
    c['drop'] = [DROP, dict(DROP, lean=-18, gap=20)]
    c['land'] = [LAND, dict(LAND, sq=.7, sino=-22)] + tween((dict(LAND, sq=.7, sino=-22), {}, 4))
    c['croak'] = tween(({}, dict(sq=.9, papo=.05, lean=-3), 2), (dict(sq=.9, papo=.05, lean=-3), FULL, 5))
    c['toll'] = [TOLL, dict(TOLL, sino=-26, luz=.9), dict(TOLL, sino=18, luz=.8), dict(TOLL, sino=-10, luz=.7, papo=.9)]
    c['calm'] = tween((dict(TOLL, sino=0, luz=.6), {}, 5))
    c['back'] = tween(({}, BACKM, 4))
    c['lash'] = [mix(BACKM, OPENM, .7), OPENM, dict(OPENM, gap=26), dict(OPENM, gap=28, lean=-8)] + tween((OPENM, {}, 3))
    c['cast'] = tween(({}, CAST, 5))
    c['casting'] = loop(8, .8, **CAST, sino=16)
    c['still'] = loop(8, .4, **STILL)
    c['stagger'] = loop(8, 1.6, **DIZZY)
    c['hurt'] = [HURT]
    c['dying'] = tween((DIZZY, dict(FULL, luz=1., papo=1.1), 3), (dict(FULL, luz=1., papo=1.1), dict(FALL, luz=.4, papo=.4), 3), (dict(FALL, luz=.4, papo=.4), FALL, 2)) + [FALL, dict(FALL, cinza=1.)]
    for k in c:
        for i, q in enumerate(c[k]):
            if not q.get('ph'):
                q['ph'] = (i * .17) % 1
    return c


def quadro(o):
    return kit.menor(draw(o), EK)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    if len(sys.argv) > 1:
        prova(sys.argv[1], [SLEEP, {}, dict(fury=1, papo=.5, luz=.8, sino=14), CROUCH, LEAP, DROP, LAND, FULL, TOLL, BACKM, OPENM, CAST, STILL, DIZZY, HURT, dict(FALL, cinza=1.)], quadro, 4, 2)
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/sineiro.png'), clips(), quadro, 12, (W, OX, OY, EK))

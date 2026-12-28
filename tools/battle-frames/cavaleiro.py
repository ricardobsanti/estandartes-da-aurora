# Cavaleiro Roseira e os Escudeiros Vazios: armaduras da antiga guarda dos jardineiros, movidas pelas roseiras que
# cresceram dentro delas. As placas são de aço; nas juntas só há raiz. Mesmo kit de pintura 2D dos outros chefes.
#   python cavaleiro.py            → assets/cavaleiro.png e assets/escudeiro.png
#   python cavaleiro.py prova.png  → poses principais ampliadas
import math, os, sys
import numpy as np
from PIL import Image
from pintura import *
import ermitao as kit
import ceifeira as C

W, H, AX, AY = 380, 290, 215, 250
SCALE = .56
STEEL = ramp('151a2c 283149 45546e 6d7f94 a0b0b8 d8e0da')
FAR = ramp('12162a 1f2740 334059 4e5f78 74879a')
GOLD = ramp('3a2230 74463a b07e3e e8c270')
ROSE = ramp('3c0a20 74162f b32a42 e25858 ffa48c ffe0cc')
ROOT = ramp('1b1019 38232b 5c3d3c 86604e b08a68')
LEAF = ramp('15232a 24413a 3d6446 648a55 9cb872')
GLASS = ramp('3c1030 86244c d4506c ff9c98 ffe0d4 ffffff')
EMBER = ramp('6a1420 e04a2c ffb050 fff0b0')
circ = lambda rx, ry, n=24: [(math.cos(e) * rx, math.sin(e) * ry) for e in np.linspace(0, 2 * math.pi, n, endpoint=False)]

# Pontos contados do chão, embaixo do corpo; ele olha para a esquerda. lança: ângulo da ponta (180 = deitada para a frente).
REST = dict(hip=(4, -66), chest=(2, -101), head=(-5, -136), tilt=0., lean=0., ff=(-16, 0), fb=(20, -3), hand=(-37, -80), free=(20, -66), lance=-100., grip=0.,
            cape=0., sway=0., wind=0., lit=1., fury=0, dizzy=0, dust=0., rose=1., mini=0, drop=0., open=0.)


def leaf(t, x, y, a, L, tones=LEAF):
    m = t.blob(place([(0, 0), (L * .3, -L * .34), (L * .72, -L * .26), (L, 0), (L * .72, L * .26), (L * .3, L * .34)], x, y, a), tones[1:], L * .4, bias=.04)
    t.line(place([(L * .1, 0), (L * .85, 0)], x, y, a), tones[1], m)


def rose(t, x, y, r, k=1., T=ROSE):
    """Rosa aberta: pétalas de fora, miolo em caracol escuro e um brilho no alto."""
    if r < 3:
        return
    for i in range(5):
        a = i * 1.257 + .5
        t.blob(place(circ(r * .62, r * .56, 14), x + math.cos(a) * r * .5, y + math.sin(a) * r * .42), T[1:4 if i > 2 else 5], r * .5, bias=.02 if i in (0, 1, 4) else .08)
    m = t.blob(place(circ(r * .6, r * .54, 18), x, y - r * .08), T[2:], r * .5, bias=.02, ink=T[1])
    for q in np.arange(.4, 7.4, .24):
        s = r * .52 * q / 7.4
        t.set(x + math.cos(q) * s, y - r * .08 + math.sin(q) * s * .85, T[1 if q < 5.2 else 2])
    t.dots([(x - r * .3, y - r * .5), (x - r * .1, y - r * .56)], T[5])


def raiz(t, pts, r0, r1, seed, tones=ROOT, thorn=7):
    """Raiz torcida com espinhos dos dois lados."""
    p = spline(pts, 8, False)
    d = np.gradient(p, axis=0)
    n = np.stack([-d[:, 1], d[:, 0]], 1) / (np.hypot(d[:, 0], d[:, 1])[:, None] + 1e-6)
    r = np.linspace(r0, r1, len(p))
    for i in range(3, len(p) - 2, thorn):
        s = 1 if (i // thorn) % 2 else -1
        q = p[i] + n[i] * r[i] * s
        t.flat([q - d[i] * .4, q + d[i] * .5, q + n[i] * s * (3 + r[i] * .5) + d[i] * .3], tones[-1], INK)
    m = t.blob(np.concatenate([p + n * r[:, None], (p - n * r[:, None])[::-1]]), tones, max(r0, 1.8))
    for i in range(2, len(p) - 2, 5):
        t.line([p[i] - n[i] * r[i] * .7, p[min(i + 2, len(p) - 1)] + n[i] * r[i] * .6], tones[1], m)
    return p


def dobra(a, b, l1, l2, s):
    dx, dy = b[0] - a[0], b[1] - a[1]
    d = min(l1 + l2 - .5, max(abs(l1 - l2) + 1, math.hypot(dx, dy)))
    g = math.atan2(dy, dx)
    k = math.acos(max(-1, min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))))
    q = g + k * s
    kn = (a[0] + math.cos(q) * l1, min(-7, a[1] + math.sin(q) * l1))           # o joelho não passa do chão
    g2 = math.atan2(b[1] - kn[1], b[0] - kn[0])
    return kn, (kn[0] + math.cos(g2) * l2, kn[1] + math.sin(g2) * l2)


def placa(t, a, b, u0, u1, r0, r1, T, frio=True):
    """Tubo de aço que cobre um trecho do membro, com friso dourado nas duas bocas."""
    P = lambda u: (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)
    A, B = P(u0), P(u1)
    m = t.tube([A, B], r0, r1, T, smooth=False, bias=.03)
    if frio:
        L = math.hypot(B[0] - A[0], B[1] - A[1]) + 1e-6
        nx, ny = -(B[1] - A[1]) / L, (B[0] - A[0]) / L
        for (x, y), r in ((A, r0), (B, r1)):
            t.line([(x + nx * r, y + ny * r), (x - nx * r, y - ny * r)], GOLD[2 if T is STEEL else 1], m)
    return m


def perna(t, hip, foot, far, o):
    T = FAR if far else STEEL
    kn, an = dobra(hip, (foot[0] + 2, foot[1] - 7), 30, 29, 1)
    raiz(t, [hip, ((hip[0] + kn[0]) / 2 + 1, (hip[1] + kn[1]) / 2), kn, ((kn[0] + an[0]) / 2 - 1, (kn[1] + an[1]) / 2), an], 4.6, 3.4, 3, ROOT[:4], 9)
    placa(t, hip, kn, .16, .8, 9, 7.4, T)
    placa(t, kn, an, .24, .94, 7, 5.4, T)
    t.blob(place([(-8, -6), (0, -9), (7, -5), (7, 5), (-1, 8), (-9, 4), (-13, -1)], kn[0], kn[1]), T, 6, bias=.06)   # joelheira
    # Sapato de lâminas, com bico.
    m = t.blob(spline([(foot[0] + 9, foot[1] - 9), (foot[0] - 3, foot[1] - 10), (foot[0] - 13, foot[1] - 4), (foot[0] - 20, foot[1] + 1), (foot[0] - 5, foot[1] + 3), (foot[0] + 9, foot[1] + 2)], 4), T, 6, bias=.04)
    for x in (-10, -4, 2):
        t.line([(foot[0] + x, foot[1] - 9), (foot[0] + x - 2, foot[1] + 2)], T[1], m)


def braco(t, sh, hand, far, o, s=-1):
    T = FAR if far else STEEL
    el, wr = dobra(sh, hand, 25, 26, s)
    raiz(t, [sh, el, wr], 4., 3., 5, ROOT[:4], 9)
    placa(t, sh, el, .3, .82, 6.4, 5.6, T)
    placa(t, el, wr, .22, .84, 6.2, 5, T)
    t.blob(place([(-6, -5), (2, -7), (7, -1), (4, 6), (-4, 6), (-8, 1)], el[0], el[1]), T, 5, bias=.06)
    return el, wr


def punho(t, x, y, far=False):
    T = FAR if far else STEEL
    m = t.blob(place([(-6, -5), (1, -7), (7, -4), (7, 4), (0, 7), (-7, 4)], x, y), T, 5, bias=.08)
    for d in (-3, 0, 3):
        t.line([(x - 6, y + d), (x - 1, y + d)], T[1], m)


def lanca(t, x, y, a, o):
    """Lança: haste de raiz, copo de ferro em pétalas e a ponta comprida de vidro rubro."""
    mini = o['mini']
    P = lambda pts: place(pts, x, y, a)
    LB, LF, LT = (30, 26, 44) if mini else (48, 34, 74)
    g = o['grip']
    t.tube(P([(-LB + g, 0), (LF + g, 0)]), 3, 3, ROOT[1:], smooth=False)
    for i in range(4):
        q = P([(-LB + 8 + i * (LB / 4) + g, -3), (-LB + 12 + i * (LB / 4) + g, 3)])
        t.line(q, ROOT[1])
    t.blob(P(circ(4.4, 4.4, 12)) + np.array(place([(-LB + g, 0)], 0, 0, a)[0]), GOLD, 4, bias=.06)
    T = GLASS if o['lit'] > .3 else ramp('2a1a30 4c2c48 74485c 9c7480 c4a8a8 e0d0c8')
    B = LF + g
    tip = [(B, -5.4), (B + LT * .2, -7.4), (B + LT * .62, -4.6), (B + LT, 0), (B + LT * .62, 4.6), (B + LT * .2, 7.4), (B, 5.4)]
    m = t.blob(P(tip), T[1:5], 6, bias=.02)
    t.line(P([(B + 2, 0), (B + LT - 3, 0)]), T[5], m)
    t.line(P([(B + LT * .2, 6.4), (B + LT * .95, .8)]), T[1], m)
    for k in (.3, .52, .74):
        t.line(P([(B + LT * k, -6), (B + LT * (k + .07), 0), (B + LT * k, 6)]), T[1 if k != .52 else 4], m)
    for s in (-1, 1):                                                         # copo em pétalas
        t.blob(P([(B - 9, s * 2), (B - 5, s * 11), (B + 5, s * 13), (B + 2, s * 5), (B + 4, 0)]), STEEL, 5, bias=.05 if s < 0 else -.04)
    t.blob(P([(B - 11, -5), (B + 2, -5), (B + 5, 0), (B + 2, 5), (B - 11, 5)]), GOLD, 4, bias=.08)


def capa(t, o, sh):
    """Capa de roseira: raízes que descem dos ombros, com folhas, botões e rosas; o vento a puxa para trás."""
    if o['mini']:
        return
    s, w = o['sway'], o['wind']
    N = 7
    pontas = []
    for i in range(N):
        k = i / (N - 1)
        x0, y0 = sh[0] - 12 + 20 * k, sh[1] - 6 + 6 * k
        L = (98 - 14 * k) * (1 - .24 * o['drop'])
        a = math.radians(86 - 44 * k * (.75 + .25 * w) - 58 * w + 5 * math.sin(s + k * 2.1))
        pts = [(x0, y0)]
        for j in range(1, 6):
            u = j / 5
            q = a + math.sin(s * 1. + k * 3 - u * 2.4) * .16 * (1 + w) - .5 * u * (1 - w) * (k - .3) + .35 * w * u
            pts.append((pts[-1][0] + math.cos(q) * L / 5, min(-1, pts[-1][1] + math.sin(q) * L / 5)))
        pontas.append(pts)
    # Pano de folhagem escura entre as raízes: dá corpo à capa.
    fora = [pontas[0][j] for j in range(6)] + [pontas[i][5 if i % 2 else 4] for i in range(1, N)] + [pontas[-1][j] for j in range(5, -1, -1)]
    m = t.blob(fora, LEAF[:4], 18, bias=-.04)
    ys, xs = np.nonzero(m)
    for y, x in zip(ys, xs):
        n = rnd((x + y // 3) // 5, (y - x // 4) // 5)
        if n > .74:
            t.rgb[y, x] = LEAF[2 if n < .9 else 3]
        elif n < .2:
            t.rgb[y, x] = LEAF[0]
    for i, pts in enumerate(pontas):
        raiz(t, pts, 3.4, 1.3, i, ROOT[:4] if i % 2 else ROOT[1:], 8)
    r = lambda *k: rnd(*k, 7)
    for i, pts in enumerate(pontas):
        for j in range(1, 6):
            x, y = pts[j]
            if r(i, j) > .3:
                leaf(t, x, y, 60 + 130 * r(i, j, 2) + 8 * math.sin(s + i), 9 + 4 * r(i, j, 3))
    if o['rose'] > 0:
        for i, j, R in ((2, 3, 7.5), (4, 2, 7), (5, 4, 8), (3, 5, 6.5), (6, 3, 7), (6, 5, 5.5)):
            rose(t, *pontas[i][j], R * o['rose'])


def elmo(t, o, x, y):
    P = lambda pts: place(pts, x, y, o['tilt'])
    if o['mini']:                                                             # escudeiro: chapéu de ferro largo sobre raízes
        raiz(t, P([(-3, 14), (-1, 6), (0, -2)]), 5, 5, 2, ROOT[:4], 5)
        t.blob(spline(P([(-10, -4), (0, -7), (9, -4), (9, 12), (0, 17), (-10, 12)]), 4), ROOT[:3], 7)
        for ex in (-7, 1):
            c = P([(ex, 7)])[0]
            t.flat([(c[0] - 2, c[1] - 2), (c[0] + 2, c[1] - 2), (c[0] + 2, c[1] + 2), (c[0] - 2, c[1] + 2)], (EMBER if not o['dizzy'] else ROOT)[2 if o['lit'] > .3 else 0], INK)
        m = t.blob(spline(P([(-23, -2), (-12, -8), (-9, -18), (0, -23), (10, -18), (13, -8), (21, -3), (12, 0), (0, 2), (-13, 1)]), 5), STEEL, 9, bias=.03)
        t.line(spline(P([(-12, -7), (0, -4), (13, -7)]), 6, False), GOLD[2], m)
        if o['rose']:
            leaf(t, *P([(8, -17)])[0], o['tilt'] - 20, 11)
            rose(t, *P([(6, -20)])[0], 5.4)
        return
    raiz(t, P([(4, 20), (2, 10), (1, 2)]), 6, 6, 1, ROOT[:4], 6)
    # Penacho: três raízes que saem de trás do elmo.
    s = o['sway']
    for i, (a, L) in enumerate(((-26, 40), (-4, 44), (18, 36))):
        q = math.radians(a - 26 * o['wind'] + 5 * math.sin(s + i))
        b = P([(9, -12 + i * 4)])[0]
        p = [b, (b[0] + math.cos(q) * L * .4, b[1] + math.sin(q) * L * .4 - 5), (b[0] + math.cos(q + .4) * L * .75, b[1] + math.sin(q + .4) * L * .75), (b[0] + math.cos(q + .7) * L, b[1] + math.sin(q + .7) * L + 5)]
        raiz(t, p, 2.8, 1.2, i, ROOT[1:], 7)
        leaf(t, *p[2], 40 + i * 30, 10)
    m = t.blob(spline(P([(-15, 2), (-14, -10), (-6, -19), (5, -20), (14, -12), (15, 1), (11, 13), (0, 17), (-9, 14)]), 5), STEEL, 11, bias=.02)
    t.line(spline(P([(-6, -19), (3, -10), (5, 2), (2, 16)]), 7, False), STEEL[1], m)
    t.line(spline(P([(-5, -19), (4, -10), (6, 2), (3, 16)]), 7, False), GOLD[2], m)
    v = t.blob(P([(-16, -7), (-3, -10), (5, -5), (4, 6), (-6, 13), (-15, 9), (-25, 3)]), STEEL, 8, bias=.08)   # viseira em bico
    t.flat(P([(-20, -2), (-3, -5), (3, -3), (3, 0), (-4, 0), (-20, 2)]), INK)
    if o['dizzy']:
        for ex in (-12, -4):
            c = P([(ex, -1)])[0]
            t.dots([(c[0] - 1, c[1] - 1), (c[0] + 1, c[1] + 1), (c[0] + 1, c[1] - 1), (c[0] - 1, c[1] + 1)], EMBER[1])
    elif o['lit'] > .15:
        E = EMBER[1:] if o['fury'] else EMBER
        for ex in (-12, -11, -10, -9, -4, -3, -2, -1):
            t.dots(P([(ex, -2), (ex, -1)]), E[-1 if ex in (-11, -10, -3, -2) and o['lit'] > .7 else 2 if o['lit'] > .5 else 1])
    for ex, ey in ((-12, 5), (-8, 6), (-4, 6), (-10, 8), (-6, 9)):
        t.dots(P([(ex, ey)]), INK)
    t.line(P([(-24, 3), (-14, 4)]), STEEL[1], v)
    if o['rose']:                                                             # a rosa que saiu pela fresta da têmpora
        for a in (-150, -60, 30):
            leaf(t, *P([(9, -13)])[0], a + o['tilt'], 12)
        rose(t, *P([(9, -14)])[0], 10 * min(1, o['rose']) * (1.12 if o['fury'] else 1))


def tronco(t, o, x, y):
    P = lambda pts: place(pts, x, y, o['lean'])
    raiz(t, [o['hip'], ((o['hip'][0] + x) / 2 + 2, (o['hip'][1] + y) / 2), (x, y)], 8, 9, 4, ROOT[:4], 6)
    m = t.blob(spline(P([(-16, -17), (-5, -21), (10, -20), (18, -11), (16, 5), (9, 19), (-5, 21), (-15, 12), (-21, -3)]), 5), STEEL, 14, bias=.02)
    t.line(spline(P([(-9, -20), (-13, -4), (-6, 20)]), 8, False), STEEL[5], m)
    t.line(spline(P([(-8, -20), (-12, -4), (-5, 20)]), 8, False), STEEL[1], m)
    for k in (0, 1):
        t.line(spline(P([(-19, 6 + k), (-5, 12 + k), (15, 6 + k)]), 8, False), GOLD[2 - k], m)
    if not o['mini']:                                                         # brasão: uma rosa de ferro; a fenda mostra a raiz
        t.line(P([(4, -16), (7, -8), (4, -2), (9, 4)]), INK, m)
        t.line(P([(5, -16), (8, -8), (5, -2), (10, 4)]), ROOT[2], m)
        for q in range(5):
            t.dots(P([(-2 + 4 * math.cos(q * 1.257), -4 + 4 * math.sin(q * 1.257))]), GOLD[3])
        t.dots(P([(-2, -4), (-3, -4)]), GOLD[2])


def saiote(t, o, far=False):
    hx, hy = o['hip']
    a = o['lean'] * .5
    P = lambda pts: place(pts, hx, hy, a)
    for x0, x1, w in ((4, 20, .0), (-20, -4, .02), (-9, 9, .05)):
        m = t.blob(P([(x0 * .8, -13), (x1 * .8, -13), (x1, 6), ((x0 + x1) / 2, 13), (x0, 6)]), STEEL, 7, bias=w)
        t.line(P([(x0, 5), ((x0 + x1) / 2, 12), (x1, 5)]), GOLD[2], m)
        t.line(P([(x0 * .9, -4), (x1 * .9, -4)]), STEEL[1], m)
    t.blob(P([(-17, -17), (17, -17), (17, -11), (-17, -11)]), GOLD, 4, bias=.05)


def ombro(t, x, y, a, o, far=False):
    T = FAR if far else STEEL
    s = .8 if o['mini'] else 1
    P = lambda pts: place([(p * s, q * s) for p, q in pts], x, y, a)
    for d, r in ((9, 11), (4, 13)):
        t.blob(P([(-r, d - 3), (0, d - 8), (r, d - 3), (r - 2, d + 5), (0, d + 8), (-r + 2, d + 5)]), T, 6, bias=.02)
    m = t.blob(spline(P([(-15, 1), (-10, -11), (1, -15), (12, -10), (16, 2), (8, 6), (-7, 6)]), 5), T, 9, bias=.05)
    t.line(spline(P([(-14, 1), (0, 5), (15, 2)]), 6, False), GOLD[2 if not far else 1], m)


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    k = .8 if o['mini'] else 1.
    if o['mini']:
        for q in ('hip', 'chest', 'head', 'ff', 'fb', 'hand', 'free'):
            o[q] = (o[q][0] * k, o[q][1] * k)
    cx, cy = o['chest']
    la = math.radians(o['lean'])
    at = lambda x, y: (cx + x * math.cos(la) - y * math.sin(la), cy + x * math.sin(la) + y * math.cos(la))
    sf, sb = at(12 * k, -13 * k), at(-13 * k, -12 * k)                          # ombro de cá (à direita) e o de lá
    capa(t, o, at(12, -14))
    perna(t, (o['hip'][0] + 7 * k, o['hip'][1] + 3), o['fb'], True, o)
    braco(t, sb, o['free'] if o['open'] >= .5 else o['hand'], True, o, 1)       # o braço de lá firma a lança; aberto, solta-a
    perna(t, (o['hip'][0] - 6 * k, o['hip'][1] + 3), o['ff'], False, o)
    ombro(t, sb[0], sb[1], o['lean'] - 10, o, True)
    tronco(t, o, cx, cy)
    saiote(t, o)
    elmo(t, o, *o['head'])
    hx, hy = o['hand']
    lanca(t, hx, hy, o['lance'], o)
    alvo = (hx - math.cos(math.radians(o['lance'])) * 14, hy - math.sin(math.radians(o['lance'])) * 14) if o['open'] < .5 else (hx, hy)
    el, wr = braco(t, sf, alvo, False, o, -1)
    ombro(t, sf[0], sf[1], o['lean'] + 6, o)
    if not o['mini'] and o['rose']:
        leaf(t, sf[0] + 6, sf[1] - 8, -30, 11)
        leaf(t, sf[0] - 4, sf[1] - 10, -150, 10)
        rose(t, sf[0] + 1, sf[1] - 9, 7.5 * min(1, o['rose']))
    if o['open'] < .5:
        punho(t, hx, hy, True)
    punho(t, *wr)
    if o['open'] >= .5:
        punho(t, *o['free'], True)
    if o['dust'] > 0:                                                         # parado há anos: pó claro no alto das placas e teias
        ys, xs = np.nonzero(t.a)
        topo = {}
        for y, x in zip(ys, xs):
            topo.setdefault(x, y)
        for x, y in topo.items():
            if rnd(x // 3, 4) < .7 * o['dust']:
                for j in range(1, 3):
                    if y + j < t.h:
                        t.rgb[y + j, x] = (138, 134, 140)
    return t.image()


CUT = ('fury', 'dizzy', 'mini', 'open')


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
    o = {**REST, **o}
    return {**o, **{k: tuple(p + q for p, q in zip(o[k], v)) if isinstance(v, tuple) else o[k] + v for k, v in d.items()}}


STATUE = dict(hip=(2, -67), chest=(1, -102), head=(-3, -135), tilt=14., ff=(-11, 0), fb=(13, -2), hand=(-33, -76), lance=-90., lit=0., dust=1., rose=.0, drop=.6, sway=.6)
READY = dict(hip=(8, -52), chest=(-6, -80), head=(-18, -107), tilt=-6., lean=-14., ff=(-28, 0), fb=(32, -2), hand=(-14, -66), lance=176., grip=-8., wind=.25)
CHARGE = dict(hip=(8, -54), chest=(-14, -78), head=(-30, -100), tilt=-10., lean=-28., ff=(-32, 0), fb=(36, -6), hand=(-26, -66), lance=178., wind=1.)
THRUST = dict(hip=(-2, -48), chest=(-24, -70), head=(-42, -92), tilt=-12., lean=-32., ff=(-42, 0), fb=(38, -2), hand=(-62, -66), lance=182., wind=.7, grip=10.)
SWEEP0 = dict(hip=(2, -60), chest=(-1, -93), head=(-11, -125), tilt=4., lean=6., ff=(-26, 0), fb=(26, -2), hand=(8, -100), lance=-50., wind=.2)
SWEEP1 = dict(hip=(0, -50), chest=(-18, -76), head=(-34, -100), tilt=-14., lean=-22., ff=(-36, 0), fb=(32, -2), hand=(-50, -52), lance=150., wind=.9)
WHIP0 = dict(hip=(6, -62), chest=(9, -96), head=(6, -129), tilt=6., lean=10., ff=(-20, 0), fb=(28, -2), hand=(22, -62), lance=-62., open=1, free=(-2, -134), wind=.5)
WHIP1 = dict(hip=(0, -58), chest=(-9, -90), head=(-20, -119), tilt=-8., lean=-14., ff=(-30, 0), fb=(28, -2), hand=(20, -60), lance=-56., open=1, free=(-58, -92), wind=.9)
PLANT = dict(hip=(4, -61), chest=(0, -94), head=(-8, -125), tilt=-4., lean=-4., ff=(-22, 0), fb=(24, -2), hand=(-34, -62), lance=92., grip=-34., wind=.3)
LIFT = dict(hip=(4, -67), chest=(3, -102), head=(-3, -135), tilt=6., lean=4., ff=(-18, 0), fb=(22, -2), hand=(-32, -108), lance=94., grip=-20., wind=.2)
KNEEL = dict(hip=(10, -36), chest=(5, -69), head=(-4, -99), tilt=-14., lean=-4., ff=(-22, 0), fb=(34, -2), hand=(-33, -58), lance=-92., grip=4., wind=.0)
DIZZY = dict(hip=(8, -46), chest=(6, -74), head=(-2, -98), tilt=20., lean=12., ff=(-20, 0), fb=(30, -2), hand=(-24, -50), lance=-128., dizzy=1, lit=.5)
DEAD = dict(hip=(12, -20), chest=(6, -42), head=(-10, -58), tilt=-42., lean=-24., ff=(-24, 0), fb=(38, -2), hand=(-36, -22), lance=-168., lit=0., drop=.9, rose=.5)


def respira(n, base=None, amp=1.):
    B, out = {**REST, **(base or {})}, []
    for i in range(n):
        a = i / n * 2 * math.pi
        s, c = math.sin(a), math.cos(a)
        o = turn(B, chest=(.8 * amp * s, 1.5 * amp * c), head=(1.4 * amp * math.sin(a - .5), 1.9 * amp * math.cos(a - .4)), tilt=2. * amp * math.sin(a - .8), hip=(.3 * s, .7 * amp * c), hand=(.6 * s, 1.5 * amp * math.cos(a - .3)), free=(s, 1.5 * c), lance=1.6 * amp * math.sin(a - .7), wind=.05 * amp * s)
        o['sway'] = B['sway'] + a
        out.append(o)
    return out


def passo(n, base=None, L=17, Z=9):
    out = []
    for i in range(n):
        a = i / n * 2 * math.pi
        B = {**REST, **(base or {})}
        o = turn(B, hip=(0, 1.6 * math.cos(2 * a)), chest=(1.2 * math.sin(a), 2 * math.cos(2 * a)), head=(1.4 * math.sin(a), 2.2 * math.cos(2 * a - .5)), hand=(1.5 * math.sin(a), 2 * math.cos(2 * a - .4)))
        m = (B['ff'][0] + B['fb'][0]) / 2
        for k, ph in (('ff', 0), ('fb', math.pi)):
            q = a + ph
            o[k] = (m + L * math.cos(q) + (-2 if k == 'ff' else 2), (0 if k == 'ff' else -2) - max(0, math.sin(q)) * Z)
        o['sway'] = a
        out.append(o)
    return out


def clips():
    c = {}
    c['sleep'] = [turn(STATUE, sway=.12 * math.sin(i / 6 * 6.283)) for i in range(6)]
    tremor = [turn(STATUE, chest=(d, 0), head=(-d * 1.4, 0), dust=-.3 * i, lit=.2 * i, tilt=-2. * i) for i, d in enumerate((1.6, -1.6, 1.4))]
    c['wake'] = tremor + tween((dict(STATUE, dust=.0, lit=.6), dict(REST, rose=.5, tilt=-10., lit=1.), 3), (dict(REST, rose=.5, tilt=-10.), LIFT, 3), (LIFT, REST, 3))
    c['idle'] = respira(10)
    c['fury'] = respira(8, dict(READY, fury=1, lance=-150., hand=(-38, -66), grip=0., rose=1.15), 1.6)
    c['walk'] = passo(8)
    c['ready'] = tween((REST, READY, 4)) + [turn(READY, chest=(2, 1), head=(3, 1), hand=(4, 0))]
    c['charge'] = passo(6, CHARGE, 26, 13)
    c['thrust'] = tween((CHARGE, THRUST, 2)) + [turn(THRUST, hand=(3, 0), chest=(1, 0))]
    c['raise'] = tween((THRUST, SWEEP0, 3))
    c['sweep'] = tween((SWEEP0, SWEEP1, 3)) + [turn(SWEEP1, hand=(2, 2), lance=-6.)]
    c['back'] = tween((SWEEP1, REST, 4))
    c['whip0'] = tween((REST, WHIP0, 4))
    c['whip1'] = tween((WHIP0, WHIP1, 2)) + [turn(WHIP1, free=(2, 3), chest=(1, 1))]
    c['lift'] = tween((REST, LIFT, 4))
    c['plant'] = tween((LIFT, PLANT, 2)) + [turn(PLANT, chest=(-1, 3), head=(-1, 4), hip=(0, 2)), PLANT]
    c['casting'] = respira(8, dict(PLANT, wind=.55, rose=1.2), 1.1)
    c['kneel'] = tween((REST, KNEEL, 5))
    c['vow'] = respira(6, dict(KNEEL, rose=1.25), .7)
    c['rise'] = tween((KNEEL, LIFT, 4), (LIFT, REST, 3))
    c['stagger'] = respira(6, DIZZY, 1.5)
    c['hurt'] = [turn(REST, chest=(7, 2), head=(13, 3), hip=(3, 2), tilt=16., lean=9., hand=(8, 2), lance=12., wind=-.2)]
    c['dying'] = tween((turn(REST, chest=(7, 2), head=(13, 3), tilt=16., lean=9.), DIZZY, 3), (DIZZY, DEAD, 4)) + [turn(DEAD, head=(0, 2), chest=(0, 1))]
    return c


def mini():
    """Escudeiro Vazio: a mesma armadura, menor, sem capa, com chapéu de ferro e lança curta."""
    m = lambda L: [dict(o, mini=1) for o in L]
    R0 = dict(lance=-108., hand=(-34, -70), hip=(4, -64), chest=(3, -94), head=(-4, -126))
    W0 = dict(R0, lance=172., hand=(4, -62), chest=(8, -88), head=(5, -119), lean=8., grip=-8., ff=(-22, 0), fb=(28, -2))
    L0 = dict(R0, lance=180., hand=(-54, -60), chest=(-14, -78), head=(-27, -105), lean=-24., tilt=-8., hip=(-2, -50), ff=(-38, 0), fb=(34, -2), grip=8.)
    Z0 = dict(R0, dizzy=1, lit=.4, tilt=22., lean=12., chest=(7, -78), head=(4, -106), lance=-140., hand=(-22, -46))
    D0 = dict(Z0, lit=0., hip=(8, -18), chest=(6, -34), head=(-10, -44), tilt=-50., lance=-170., hand=(-30, -16), rose=.6)
    c = dict(idle=respira(8, R0, .9), walk=passo(8, R0, 15, 8), windup=tween((R0, W0, 6)), lunge=tween((W0, L0, 2)) + [turn(L0, hand=(2, 0)), L0], recover=tween((L0, R0, 6)), stagger=respira(6, Z0, 1.3), dying=tween((Z0, D0, 7)) + [turn(D0, head=(0, 1))])
    return {k: m(v) for k, v in c.items()}


def quadro(o):
    return kit.menor(draw(o), SCALE)


MINI = .5


def espelho(o):
    a = np.asarray(kit.menor(draw(o), MINI)).copy()             # menor e um tom abaixo do cavaleiro
    a[..., :3] = (a[..., :3] * np.array([.8, .84, .92])).astype(np.uint8)
    return Image.fromarray(a).transpose(0)


def build(path, c, fn, cols, ax):
    from concurrent.futures import ProcessPoolExecutor
    poses = [o for k in c for o in c[k]]
    with ProcessPoolExecutor(6) as ex:
        ims = list(ex.map(fn, poses, chunksize=4))
    a = np.stack([np.asarray(i)[..., 3] for i in ims]).max(0) > 0
    ys, xs = np.nonzero(a.any(1))[0], np.nonzero(a.any(0))[0]
    x0, x1, y0, y1 = xs[0], xs[-1] + 1, ys[0], ys[-1] + 1
    full = ims[0].size[0]
    ims = [i.crop((x0, y0, x1, y1)) for i in ims]
    w, h = ims[0].size
    s = Image.new('RGBA', (cols * w, -(-len(ims) // cols) * h))
    for i, im in enumerate(ims):
        s.paste(im, (i % cols * w, i // cols * h))
    q = s.convert('RGB').quantize(250, dither=0)
    out = Image.fromarray(np.where(np.asarray(s)[..., 3] > 0, np.asarray(q) + 1, 0).astype(np.uint8), 'P')
    out.putpalette([0, 0, 0] + q.getpalette()[:750])
    out.save(path, transparency=0, optimize=True)
    i, table = 0, {}
    for k in c:
        table[k] = [i, len(c[k])]
        i += len(c[k])
    k = MINI if fn is espelho else SCALE
    px = round(AX * k)
    print(os.path.basename(path), len(ims), 'quadros', os.path.getsize(path) // 1024, 'KB')
    print(dict(w=w, h=h, cols=cols, ax=(full - px if fn is espelho else px) - int(x0), ay=round(AY * k) - int(y0), clips=table))


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    if len(sys.argv) > 1:
        c, m = clips(), mini()
        L = [STATUE, {}, c['fury'][2], READY, CHARGE, THRUST, SWEEP0, SWEEP1, WHIP0, WHIP1, LIFT, PLANT, KNEEL, DIZZY, DEAD, c['walk'][2], m['idle'][0], m['windup'][5], m['lunge'][2], m['dying'][7]]
        from concurrent.futures import ProcessPoolExecutor
        with ProcessPoolExecutor(6) as ex:
            ims = list(ex.map(quadro, L))
        w, h = ims[0].size
        f = Image.new('RGBA', (w * 5, h * 4), (34, 36, 52, 255))
        for i, im in enumerate(ims):
            f.alpha_composite(im, (i % 5 * w, i // 5 * h))
        f.resize((f.width * 2, f.height * 2), 0).save(sys.argv[1])
    else:
        out = os.path.join(here, '../../dist/isometrico/assets/')
        build(out + 'cavaleiro.png', clips(), quadro, 12, AX)
        build(out + 'escudeiro.png', mini(), espelho, 8, AX)

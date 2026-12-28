# Ouriço-Folha: bicho comum da Clareira dos Carvalhos. As costas são folhas de carvalho duras como espinhos; assustado,
# fecha-se e rola. Olha para a direita, como os outros monstros comuns.
#   python ourico.py            → dist/isometrico/assets/ourico.png
#   python ourico.py prova.png  → folha de prova das poses
import math, os, sys
import numpy as np
from pintura import *
import ermitao as kit

W, H, AX, AY = 200, 150, 100, 118
SCALE = .5
FOLHA = ramp('1c1a22 36282a 5c3a2c 8a5430 b47a3c d8b064')
VERDE = ramp('16241f 26402f 41663c 6c8e48 a4b860')
PELO = ramp('2c2024 54403c 8c6c58 c09c7c e4c8a0 f8e8cc')
OLHO, NARIZ = (18, 14, 22), ramp('1c1420 3c2830 7c5458')
sin, cos, rad = math.sin, math.cos, math.radians
ell = lambda rx, ry, n=22: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * math.pi, n, endpoint=False)]
REST = dict(c=(-4, -27), sq=1., roll=0., ball=0., head=(33, -19), tilt=0., step=0., lift=0., bris=0., lid=0, dizzy=0, flat=0., mouth=0.)


def folha(t, x, y, a, L, T):
    """Folha de carvalho: lobada, com nervura."""
    f = [(0, -2), (L * .22, -L * .2), (L * .34, -L * .13), (L * .52, -L * .27), (L * .64, -L * .15), (L * .82, -L * .17), (L, 0), (L * .82, L * .15), (L * .64, L * .13), (L * .5, L * .25), (L * .34, L * .12), (L * .2, L * .18), (0, 2)]
    m = t.blob(place(f, x, y, a), T, L * .24, bias=.02)
    c, s = cos(rad(a)), sin(rad(a))
    t.line([(x + c * 2, y + s * 2), (x + c * L * .8, y + s * L * .8)], T[1], m)


def espinhos(t, cx, cy, r, sq, giro, bris, todo):
    """Quatro fileiras de folhas, de trás para a frente; em bola, dão a volta inteira."""
    for row in range(4):
        n = (15, 13, 10, 7)[row]
        rr = r * (.86 - row * .2)
        for i in range(n):
            u = (i + .5 * (row % 2)) / n
            a = u * 2 * math.pi + giro if todo else math.pi * (.98 + u * 1.0) + giro * 0
            if not todo and a > math.pi * 1.92:
                continue
            x, y = cx + cos(a) * rr * (1 if todo else 1.12), cy + sin(a) * rr * sq
            d = math.degrees(math.atan2(sin(a) * sq, cos(a))) + (0 if todo else -26 + 14 * bris) + 8 * sin(i * 2.3)
            T = VERDE if rnd(i, row, 3) > .8 else FOLHA[:5] if row < 1 else FOLHA
            folha(t, x, y, d, (18 + 5 * bris) * (1 - row * .06), T)


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    cx, cy = o['c']
    cy += o['lift']
    B = o['ball']
    if B > .6:                                                   # bola: só folhas e um focinho escondido
        r = 25
        t.blob(place(ell(r * .9, r * .9), cx, cy), FOLHA[:3], 12, bias=-.1)
        espinhos(t, cx, cy, r, 1., o['roll'], .4 + o['bris'], True)
        for i in range(5):                                       # miolo: folhas curtas que giram junto e fecham a bola
            a = o['roll'] + i * 1.257
            folha(t, cx - cos(a) * 3, cy - sin(a) * 3, math.degrees(a), 17, FOLHA[1:] if i % 2 else FOLHA)
        return t.image()
    sq = o['sq'] * (1 - o['flat'] * .45)
    for i, (x, f) in enumerate(((-20, 1), (12, 0), (-10, 0), (22, 1))):         # patas
        a = o['step'] + (0 if i in (0, 1) else math.pi)
        dx, up = 5 * cos(a) * (o['step'] != 0), max(0, sin(a)) * 5 * (o['step'] != 0)
        t.tube([(x * (1 - B), cy + 14), (x * (1 - B) + dx, -2 - up), (x * (1 - B) + dx + 6, -1 - up)], 5, 3.4, PELO[:4] if i < 2 else PELO[1:5])
    t.blob(place(spline([(-33, 12), (-30, -8), (-10, -22), (14, -20), (30, -4), (31, 12), (14, 20), (-18, 20)], 5) * (1, sq), cx, cy), PELO[1:5], 14, bias=-.08)
    espinhos(t, cx - 4, cy + 8 * sq, 29, sq * .98, 0, o['bris'], False)
    # Cabeça pontuda, orelha redonda e olho de conta.
    hx, hy = o['head'][0] * (1 - B * .5) + cx + 4 - 0, cy + o['head'][1] + 24 + 10 * B
    q = lambda u, v: tuple(place([(u, v)], hx, hy, o['tilt'])[0])
    t.blob(place(spline([(-16, -11), (-4, -14), (8, -7), (21, 1), (22, 6), (8, 9), (-8, 12), (-18, 6)], 5), hx, hy, o['tilt']), PELO[1:], 10, bias=.05)
    if o['mouth'] > 0:
        t.flat(place([(4, 7), (18, 6), (9, 8 + 7 * o['mouth'])], hx, hy, o['tilt']), (70, 20, 40), OLHO)
    t.blob(place(ell(5, 5.4, 14), *q(-11, -10)), PELO[1:5], 5)
    t.flat(place(ell(2.4, 2.8, 10), *q(-10, -9)), PELO[1])
    t.blob(place(ell(3.6, 3.2, 12), *q(22, 1)), NARIZ, 3, bias=.1)
    ex, ey = q(2, -4)
    if o['lid']:
        t.line([(ex - 3, ey), (ex, ey + 1), (ex + 3, ey)], OLHO)
    elif o['dizzy']:
        t.line([(ex - 3, ey - 3), (ex + 3, ey + 3)], OLHO)
        t.line([(ex + 3, ey - 3), (ex - 3, ey + 3)], OLHO)
    else:
        t.flat(place(ell(3.6, 4, 12), ex, ey), OLHO)
        t.dots([(ex + 1, ey - 2), (ex + 2, ey - 2)], (255, 246, 220))
    for i in range(6):                                           # franja de folhas sobre a nuca
        folha(t, *q(-14 + i * .8, -11 + i * 3.4), 205 - i * 13 + 14 * o['bris'], 15 + 3 * o['bris'], FOLHA if i % 3 else VERDE)
    t.line([q(16, 6), q(10, 7), q(6, 5)], PELO[1])
    return t.image()


def mix(a, b, k):
    A, B, out = {**REST, **a}, {**REST, **b}, {}
    for key, v in A.items():
        w = B[key]
        out[key] = tuple(p + (q - p) * k for p, q in zip(v, w)) if isinstance(v, tuple) else (w if k > .5 else v) if key in ('lid', 'dizzy') else v + (w - v) * k
    return out


tween = lambda *ks: [mix(a, b, (i + 1) / n) for a, b, n in ks for i in range(n)]
BOLA = dict(c=(0, -25), ball=1.)
ENCOLHE = dict(c=(-4, -23), sq=.95, ball=.4, head=(24, -13), bris=1., lid=1)
ALERTA = dict(c=(-5, -29), sq=1.06, head=(34, -26), tilt=-10., bris=1., mouth=.8)
TONTO = dict(c=(-5, -23), sq=.9, head=(36, -10), tilt=16., dizzy=1, bris=-.2)
MORTO = dict(c=(-5, -16), flat=.5, head=(38, -8), tilt=22., lid=1, bris=-.6)


def clips():
    c = {}
    c['idle'] = [mix(REST, dict(c=(-4, -28.4), head=(34, -21), tilt=-4., bris=.12), .5 + .5 * sin(i / 8 * 6.283)) for i in range(8)]
    c['idle'][5]['lid'] = 1
    c['walk'] = [dict(REST, step=.01 + i / 8 * 6.283, lift=-1.6 * abs(sin(i / 8 * 6.283)), tilt=4 * sin(i / 4 * 6.283), head=(33, -18 + 1.5 * sin(i / 4 * 6.283)), bris=.1 * sin(i / 4 * 6.283)) for i in range(8)]
    c['windup'] = tween((REST, ALERTA, 3), (ALERTA, ENCOLHE, 2)) + [BOLA]
    c['lunge'] = [dict(BOLA, roll=i / 10 * 6.283) for i in range(10)]
    c['recover'] = [BOLA] + tween((ENCOLHE, dict(REST, bris=.8), 3), (dict(REST, bris=.8), REST, 2))
    c['stagger'] = [dict(TONTO, tilt=16 + 7 * sin(i / 4 * 6.283), head=(36 + 2 * cos(i / 4 * 6.283), -10)) for i in range(4)]
    c['dying'] = tween((TONTO, MORTO, 5)) + [MORTO]
    return c


def quadro(o):
    return kit.menor(draw(o), SCALE)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    if len(sys.argv) > 1:
        c = clips()
        prova(sys.argv[1], [REST, c['walk'][2], ALERTA, ENCOLHE, BOLA, c['lunge'][3], c['recover'][2], TONTO, MORTO, c['walk'][5]], quadro, 5, 4)
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/ourico.png'), clips(), quadro, 12, (W, AX, AY, SCALE))

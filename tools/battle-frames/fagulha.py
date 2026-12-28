# Fagulha: bicho comum da Carvoaria Velha. Um toco de lenha que não quis virar carvão: anda aos pulos nas próprias raízes,
# com a cabeça em chamas. Olha para a direita, como os outros monstros comuns.
#   python fagulha.py            → dist/isometrico/assets/fagulha.png
#   python fagulha.py prova.png  → folha de prova das poses
import math, os, sys
import numpy as np
from pintura import *
import ermitao as kit
from carvoaria import CARVAO, BRASA, LENHA

W, H, AX, AY = 170, 190, 85, 158
SCALE = .5
FOGO = ramp('7c1a18 c43a1a f0782a ffbe4c fff0ae')
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=20: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
REST = dict(y=0., sq=1., lean=0., feet=0., perna=1., fogo=1., ph=0., olho=1., boca=.35, calor=.55, lid=0, dizzy=0, sopro=0., morto=0.)


def chama(t, x, y, h, w, lean, a):
    for k, c in ((1, FOGO[1]), (.74, FOGO[2]), (.48, FOGO[3]), (.25, FOGO[4])):
        hh, ww = h * k, w * k ** .7
        dx = (lean + 5 * sin(a)) * k
        t.flat(spline([(x - ww, y - 3), (x - ww * .95, y - hh * .34), (x - ww * .35 + dx * .4 - 3 * cos(a), y - hh * .6), (x - ww * .42 + dx * .8, y - hh * .82), (x + dx * .7, y - hh * .72), (x + dx * 1.2 + 2, y - hh), (x + ww * .42 + dx * .6, y - hh * .62), (x + ww * .72 + dx * .3 + 3 * cos(a), y - hh * .66), (x + ww, y - hh * .26), (x + ww * .9, y), (x, y + 4)], 5), c, FOGO[0] if k == 1 else None)


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    a = o['ph'] * 2 * pi
    r, h = 24 + 5 * o['sopro'], 48 * o['sq']
    y0 = -15 * o['perna'] - o['y']                               # base do corpo
    L = lambda pts: place(pts, 0, y0, o['lean'])
    if o['morto']:
        h *= 1 - .5 * o['morto']
    # Raízes que servem de pernas.
    for i, (x, f) in enumerate(((-15, 1), (16, 1), (-6, 0), (8, 0))):
        b = o['feet'] * (1 if i % 2 else -1)
        p = L([(x * .8, -5)])[0]
        fx, fy = x * 1.25 + b * 7, -o['y'] * (.55 if o['y'] > 6 else 1) - max(0, b) * 5 + (1 if not f else -3)
        t.tube([tuple(p), ((p[0] + fx) / 2 + (4 if x > 0 else -4), (p[1] + fy) / 2), (fx, fy), (fx + 7, fy + 1)], 5, 2.2, CARVAO[1:5] if f else CARVAO[1:6])
    # Bracinhos: gravetos com ponta de brasa.
    for d in (-1, 1):
        up = 8 * sin(a + d) + 16 * o['sopro']
        q = L([(d * 21, -h * .5), (d * 34, -h * .42 - up * .5), (d * 41, -h * .62 - up)])
        t.tube(q, 3.4, 1.4, CARVAO[1:6])
        t.dots([q[2], (q[2][0] + 1, q[2][1])], BRASA[3])
    f = o['fogo']
    if f > .05:
        x, y = L([(0, -h + 3)])[0]
        chama(t, x, y, 50 * f * (1 + .1 * sin(a * 2)), 19 * min(1, .55 + f * .45), -o['lean'] * .5 - 3, a)
    # Tronco com a boca lascada em cima.
    topo = [(-r * .96, -h), (-r * .62, -h - 9), (-r * .3, -h - 1), (r * .05, -h - 11), (r * .38, -h - 1), (r * .7, -h - 8), (r * .98, -h)]
    m = t.blob(L([(-r * .86, 2), (-r * (1 + .1 * o['sopro']), -h * .5)] + topo + [(r * (1 + .1 * o['sopro']), -h * .5), (r * .86, 2), (r * .4, 8), (-r * .4, 8)]), CARVAO[1:6], r * .7, bias=.0)
    for yy, xx in zip(*np.nonzero(m)):                           # casca queimada
        X, Y = xx - t.ox, yy - t.oy - y0
        c = int((X + 60 + 2 * sin(Y * .16)) // 9)
        u, v = (X + 60 + 2 * sin(Y * .16)) % 9, (Y + 200 + c * 5) % 15
        if u < 1.7 or v < 1.7:
            q = rnd(c, int((Y + 200 + c * 5) // 15), 3) < o['calor']
            t.rgb[yy, xx] = BRASA[1 + int(o['calor'] * 2.6 * rnd(c, int(Y // 5) + 40, 5))] if q else CARVAO[0]
    # Rosto: duas fendas inclinadas onde a brasa espia e uma rachadura em zigue-zague, como lanterna talhada.
    for d in (-1, 1):
        ex, ey = L([(5 + d * 9.5, -h * .62)])[0]
        fenda = lambda k: place([(-6.5 * k * d, -1 * k), (7 * k * d, -7 * k), (5.5 * k * d, 4 * k), (-4 * k * d, 5.5 * k)], ex, ey, o['lean'])
        t.flat(fenda(1.15), CARVAO[0])
        if o['lid'] or o['morto'] > .5:
            t.line([(ex - 4, ey + 1), (ex + 4, ey + 1)], BRASA[2])
        elif o['dizzy']:
            t.line([(ex - 3, ey - 3), (ex + 3, ey + 3)], BRASA[4])
            t.line([(ex + 3, ey - 3), (ex - 3, ey + 3)], BRASA[4])
        else:
            t.blob(fenda(.74 * o['olho']), BRASA[2:5], 4, ink=None, bias=.15)
    b = o['boca']
    if b > .05:
        y1, z = -h * .31, 3 + 7 * b
        q = [(-9, y1 - 3), (-4, y1 + 1), (0, y1 - 3), (5, y1 + 1), (10, y1 - 3), (15, y1 + 1), (20, y1 - 3), (17, y1 + z), (12, y1 + z - 4), (7, y1 + z + 1), (2, y1 + z - 4), (-4, y1 + z)]
        t.flat(L(q), BRASA[3], CARVAO[0])
    return t.image()


def mix(a, b, k):
    A, B = {**REST, **a}, {**REST, **b}
    return {key: (B[key] if k > .5 else v) if key in ('lid', 'dizzy') else v + (B[key] - v) * k for key, v in A.items()}


tween = lambda *ks: [mix(a, b, (i + 1) / n) for a, b, n in ks for i in range(n)]
AGACHA = dict(perna=.35, sq=.82, lean=-6, fogo=1.5, calor=.9, olho=1.15, boca=.8)
SALTO = dict(y=0, perna=1.3, sq=1.12, lean=20, fogo=1.3, calor=.9, boca=1., olho=1.15)
BATE = dict(perna=.4, sq=.8, lean=12, fogo=.6, calor=.8, boca=.1)
INCHA = dict(sopro=1., sq=1.04, perna=.8, fogo=.35, calor=1., boca=.05, lean=-5)
CUSPE = dict(sopro=.1, sq=.96, perna=.9, fogo=1.9, calor=.7, boca=1.1, lean=8, olho=1.2)
TONTO = dict(perna=.6, sq=.92, lean=10, dizzy=1, fogo=.35, calor=.25, boca=.5)
MORTO = dict(perna=.05, sq=.9, lean=-14, fogo=0., calor=0., boca=0., morto=1.)


def clips():
    P = lambda q, n, k=1.: [dict(v, ph=(i / n * k) % 1) for i, v in enumerate(q)]
    c = {}
    c['idle'] = P([mix(REST, dict(sq=1.05, perna=.92, calor=.75), .5 - .5 * cos(i / 8 * 2 * pi)) for i in range(8)], 8)
    c['idle'][6]['lid'] = 1
    c['walk'] = P([dict(REST, y=9 * abs(sin(i / 8 * 2 * pi)), feet=cos(i / 8 * 2 * pi), lean=6 + 4 * sin(i / 4 * 2 * pi), sq=1 + .07 * cos(i / 4 * 2 * pi)) for i in range(8)], 8)
    c['windup'] = P(tween((REST, AGACHA, 4)) + [AGACHA, dict(AGACHA, sq=.78)], 6)
    c['lunge'] = P([mix(AGACHA, SALTO, .7), SALTO, dict(SALTO, lean=26), dict(SALTO, lean=24, perna=1.1)], 4)
    c['recover'] = P([BATE] + tween((BATE, REST, 5)), 6)
    c['incha'] = P(tween((REST, INCHA, 6)), 6)
    c['cuspe'] = P([CUSPE] + tween((CUSPE, REST, 5)), 6)
    c['stagger'] = P([dict(TONTO, lean=10 + 7 * sin(i / 6 * 2 * pi)) for i in range(6)], 6)
    c['dying'] = P(tween((TONTO, MORTO, 5)) + [MORTO], 6)
    return c


def quadro(o):
    return kit.menor(draw(o), SCALE)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    if len(sys.argv) > 1:
        c = clips()
        prova(sys.argv[1], [REST, c['walk'][2], c['windup'][4], c['lunge'][1], c['recover'][0], INCHA, CUSPE, TONTO, MORTO, c['walk'][5]], quadro, 5, 4)
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/fagulha.png'), clips(), quadro, 12, (W, AX, AY, SCALE))

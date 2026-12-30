# Monge do Sino Mudo: mini-chefe do Campanário (Capítulo IV). O sino grande perdeu o badalo na noite em que o mosteiro se calou; ele o pôs na
# cabeça para que nenhum som saísse, e anda com o badalo arrancado como quem carrega uma culpa. Pintado olhando para a direita e espelhado
# na folha, porque os mini-chefes olham para a esquerda.
#   python monge.py            → dist/isometrico/assets/monge.png
#   python monge.py prova.png  → folha de prova das poses
import math, os, sys
import numpy as np
from pintura import *
import ermitao as kit
from cerval import ik

W, H, AX, AY = 420, 370, 200, 312
EK = .44
PANO = ramp('0e0c1a 1c1930 2e2a48 443f66 625d88 8a86b0 b6b4d2')
FUNDO = ramp('0a0914 14121f 201d32 302c48')
ESTOLA = ramp('2a0c1c 581a2e 8c3040 c0606a')
BRONZE = ramp('20140f 44291c 704a28 a0743a cc9f56 ecd08c fff4cc')
VERDE = ramp('1c4440 3c7c6c 78b49c')
FAIXA = ramp('2a2630 5c5460 948a8c c8bcb0 ece4d0')
MAD = ramp('1a1216 34242a 57403a 846450 b0906c')
CORDA = ramp('3a2a2c 6a5046 a08464 d4bc8c')
NEVE = ramp('32496b 7d9fb2 b2cfd6 e4f3f2 ffffff')
OLHO = ramp('123a68 2c80c4 80d4f8 f0fdff')
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=24: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
# m0/m1: mão de trás e da frente; cl: ângulo do badalo na mão da frente (0 para a direita, 90 para baixo); fora: badalo fincado no chão
REST = dict(lean=0., alto=1., x=0., cab=0., balanca=0., m0=(6, -78), m1=(38, -84), cl=38., fora=0., arr=0., ph=0., olho=1., fury=0., neve=0., tonto=0., dedo=0., voa=0.)


def manga(t, a, b, T, larga=1.):
    a, b = np.array(a, float), np.array(b, float)
    d = b - a
    L = np.hypot(*d) or 1
    d = d / L
    n = np.array((-d[1], d[0]))
    if n[1] < 0:
        n = -n
    q = [a - n * 13, a + d * L * .5 - n * 11, b - n * 9, b + d * 4 + n * 2, b + n * 30 * larga - d * 3, b + n * 36 * larga - d * 17, a + d * L * .4 + n * 19, a + n * 14]
    m = t.blob(spline([tuple(v) for v in q], 6), T, 14)
    for k, s in ((.25, 7), (.5, 12)):
        t.line(spline([tuple(a + d * L * k + n * 2), tuple(a + d * L * (k + .28) + n * s), tuple(b + n * (s + 10) * larga - d * 14)], 5, False), T[1], m)
    t.line(spline([tuple(a - n * 9 + d * 6), tuple(b - n * 7 - d * 5)], 5, False), T[-1], m)
    t.flat(spline([tuple(b - n * 6 + d), tuple(b + d * 5 + n * 3), tuple(b + n * 26 * larga - d * 3), tuple(b + n * 12 * larga - d * 7)], 5), FUNDO[0], T[1])


def mao(t, p, a, dedo=0.):
    """Punho enfaixado; dedo ergue o indicador."""
    P = lambda q: place(q, p[0], p[1], a)
    if dedo > .3:
        t.tube([tuple(v) for v in P([(2, -4), (4, -13), (4, -22 * dedo)])], 3.4, 2.4, FAIXA[1:])
    m = t.blob(spline(P([(-8, -7), (3, -9), (10, -3), (9, 6), (-1, 9), (-9, 5)]), 5), FAIXA, 7)
    for i in range(3):
        t.line(P([(-6 + i * 5, -7), (-4 + i * 5, 7)]), FAIXA[1], m)


def badalo(t, x, y, a):
    """O badalo arrancado do sino: haste de carvalho com argola e uma pera de bronze na ponta."""
    P = lambda q: place(q, x, y, a)
    t.tube([tuple(v) for v in P([(-46, 0), (70, 0)])], 5, 5.6, MAD, smooth=False)
    t.line(P([(-44, -3), (66, -3)]), MAD[4])
    for u in (-30, -12, 24, 44):
        t.line(P([(u, -5), (u + 3, 5)]), CORDA[2])
        t.line(P([(u + 3, -5), (u + 6, 5)]), CORDA[1])
    t.line(spline(P([(cos(e) * 9 - 54, sin(e) * 9) for e in np.linspace(0, 6.28, 12)]), 3, False), BRONZE[4])
    t.line(spline(P([(cos(e) * 7.6 - 54, sin(e) * 7.6) for e in np.linspace(0, 6.28, 12)]), 3, False), BRONZE[2])
    m = t.blob(spline(P([(62, -8), (76, -11), (92, -21), (110, -19), (120, -6), (120, 6), (110, 19), (92, 21), (76, 11), (62, 8)]), 6), BRONZE, 19)
    for u in (70, 82):
        t.line(spline(P([(u, -10 - (u - 70) * .4), (u + 3, 0), (u, 10 + (u - 70) * .4)]), 4, False), BRONZE[1], m)
    t.line(spline(P([(90, 15), (106, 13), (115, 4)]), 5, False), VERDE[1], m)
    t.dots(P([(98, 10), (101, 12), (88, 11)]), VERDE[2])
    t.blob(P([(120, -5), (127, -4), (127, 4), (120, 5)]), BRONZE[1:4], 3)


def sino(t, o, hx, hy):
    """A cabeça: um sino inteiro, com dois respiros por onde os olhos espiam."""
    a = o['cab'] + o['lean'] * 14
    P = lambda q: place(q, hx, hy, a, 1.08)
    s = o['balanca']
    t.flat(spline(P([(cos(e) * 33 + s * 2, sin(e) * 10 + 21) for e in np.linspace(0, 2 * pi, 20, endpoint=False)]), 4), FUNDO[0], BRONZE[1])
    m = t.blob(spline(P([(-34, 22), (-30, 12), (-26, -2), (-24, -20), (-19, -33), (-8, -40), (8, -40), (19, -33), (24, -20), (26, -2), (30, 12), (34, 22), (20, 28), (0, 30), (-20, 28)]), 6), BRONZE, 25, bias=-.02)
    for v, w, c in ((15, 30, 1), (13, 30, 5), (-22, 23, 1), (-24, 22.6, 5), (-34, 16, 1)):
        t.line(spline(P([(-w, v), (0, v + w * .22), (w, v)]), 7, False), BRONZE[c], m)
    for i in range(9):                                                        # letras gastas na faixa
        x = -20 + i * 5
        if rnd(i, 3) > .25:
            t.line(P([(x, -15 + .5 * (1 - (x / 24) ** 2) * 9), (x + (i % 2) * 2, -10 + .5 * (1 - (x / 24) ** 2) * 9)]), BRONZE[2 if i % 3 else 5], m)
    for i in range(12):                                                       # azinhavre que escorreu
        x, y = -26 + 48 * rnd(i, 7), -16 + 30 * rnd(i, 8)
        t.line(P([(x, y), (x + rnd(i, 2), y + 3 + 7 * rnd(i, 9))]), VERDE[i % 2], m)
    t.line(spline(P([(9, -39), (6, -27), (10, -20), (7, -9)]), 5, False), BRONZE[0], m)   # rachadura
    t.line(spline(P([(10, -38), (7.4, -27), (11.4, -20)]), 5, False), BRONZE[5], m)
    t.line(spline(P([(-19, -28), (-23, -8), (-28, 10)]), 6, False), BRONZE[6], m)
    # olhos
    for x in (3, 18):
        q = P([(x - 4.5, -4), (x + 4, -5), (x + 5, 4), (x + 3, 8), (x - 4, 8)])
        t.flat(q, FUNDO[0], BRONZE[1])
        if o['tonto']:
            t.line(P([(x - 3, -1), (x + 3, 5)]), OLHO[2])
            t.line(P([(x - 3, 5), (x + 3, -1)]), OLHO[2])
        elif o['olho'] > .15:
            h = 5 * o['olho']
            C = ramp('8c1c30 e04858 ffb0a0 fff4ec') if o['fury'] else OLHO
            t.flat(P([(x - 3, 3 - h), (x + 3, 2.4 - h), (x + 3, 3 + h * .6), (x - 3, 3 + h * .6)]), C[1])
            t.flat(P([(x - 1.4, 2.6 - h * .6), (x + 2, 2.4 - h * .6), (x + 2, 3 + h * .3), (x - 1.4, 3 + h * .3)]), C[3])
        else:
            t.line(P([(x - 3, 4), (x + 3, 4)]), OLHO[1])
    # argola do alto, por onde o sino pendia, com um resto de corda
    t.tube(P([(-7, -40), (-8, -50), (0, -55), (8, -50), (7, -40)]), 4, 4, BRONZE[1:6])
    w = o['ph'] * 2 * pi
    t.tube(P([(-1, -54), (-12, -56), (-22 - s * 5, -44 + 2 * sin(w)), (-26 - s * 9, -26 + 3 * sin(w + .7))]), 3, 2.2, CORDA)
    for i in range(3):
        c = P([(-26 - s * 9 + (i - 1) * 3, -25 + 3 * sin(w + .7))])[0]
        t.line([c, (c[0] + (i - 1) * 2, c[1] + 7)], CORDA[2])
    if o['neve'] > 0:
        r = o['neve']
        t.blob(spline(P([(-24, -26), (-18, -38 - 7 * r), (0, -46 - 9 * r), (18, -38 - 7 * r), (24, -26), (12, -31), (4, -26), (-6, -32), (-14, -26)]), 6), NEVE, 8)


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    k, w, a = o['alto'], o['ph'] * 2 * pi, o['arr']
    lar = 1 + (1 - k) * .5
    J = lambda x, y: (x * lar + o['x'] + o['lean'] * (max(0, -y) / 150) ** 1.3 * 74, y * k - o['voa'] * (y < -8))
    # badalo fincado atrás dele, quando as duas mãos estão ocupadas
    if o['fora'] > .5:
        badalo(t, -66 + o['x'], -121, 88)
    B = [J(-14, -118), J(-40 - a * .3, -80), J(-54 - a * .7, -30), J(-62 - a * 1.1, 2 + 2 * sin(w)), J(-36 - a * .5, 9), J(0, 6), J(20, -60)]
    t.blob(spline(B, 6), PANO[:5], 20)
    A0, A1 = np.array(J(-8, -116)), np.array(J(20, -114))
    m0, m1 = np.array(J(*o['m0'])), np.array(J(*o['m1']))
    # hábito
    e = [J(-12, -132), J(-33, -112), J(-38, -72), J(-46 - a * .25, -30), J(-54 - a * .5, 0), J(-38, 8 + 2 * sin(w)), J(-20, 2 + 2 * sin(w + 1)), J(0, 10 + 2 * sin(w + 2)), J(20, 2 + 2 * sin(w + 3)), J(38, 8 + 1.5 * sin(w + 4)), J(48, 2), J(40, -32), J(34, -74), J(31, -110), J(14, -132)]
    m = t.blob(spline(e, 6), PANO, 30, bias=-.02)
    for x0, x1, c in ((-25, -42, 1), (-13, -22, 1), (4, 5, 1), (16, 24, 1), (26, 38, 1), (-19, -31, 5), (-3, -8, 5), (11, 15, 4), (22, 32, 4)):
        t.line(spline([J(x0, -76), J((x0 + x1) / 2 - 1, -38), J(x1 + 2 * sin(w + x0), 2)], 7, False), PANO[c], m)
    for i in range(8):                                                        # barra puída e geada
        x = -48 + i * 13
        t.blob([J(x - 4, 7), J(x + 1, 8 + 7 * rnd(i, 5)), J(x + 5, 6), J(x, -5 - 9 * rnd(i, 6))], NEVE[:4], 4, ink=PANO[1])
    # estola vinho com letras, cai do ombro até quase o chão
    for s in (-1, 1):
        q = [J(9 * s + 2, -122), J(9 * s + 13, -122), J(11 * s + 12, -70), J(12 * s + 13 + 2 * sin(w + s), -22), J(12 * s + 7, -16), J(12 * s + 1 + 2 * sin(w + s), -22), J(10 * s, -70)]
        z = t.blob(spline(q, 5), ESTOLA, 6)
        for i in range(4):
            c = J(11 * s + 6, -98 + i * 19)
            t.line([(c[0] - 3, c[1]), (c[0] + 3, c[1])], BRONZE[4], z)
            t.line([(c[0], c[1] - 4), (c[0], c[1] + 4)], BRONZE[4], z)
    # corda grossa na cintura
    z = t.blob(spline([J(-39, -80), J(-4, -70), J(34, -80), J(33, -71), J(-4, -60), J(-39, -71)], 5), CORDA, 5)
    for i in range(10):
        t.line([J(-36 + i * 7.4, -78), J(-32 + i * 7.4, -68)], CORDA[0], z)
    t.tube([J(-14, -66), J(-18 + 3 * sin(w), -40), J(-16 + 5 * sin(w + .6), -18)], 3.4, 2.4, CORDA)
    # braço de trás
    manga(t, A0, m0, PANO[:5])
    mao(t, m0, 10)
    # ombros: capa curta, onde a cabeça de bronze descansa
    z = t.blob(spline([J(-36, -112), J(-24, -134), J(0, -142), J(24, -136), J(37, -114), J(28, -98), J(2, -90), J(-26, -98)], 6), PANO, 16, bias=.03)
    for x in (-22, -8, 10, 24):
        t.line(spline([J(x * .7, -132), J(x * 1.1, -102)], 4, False), PANO[1], z)
    if o['neve'] > 0:
        r = o['neve']
        t.blob(spline([J(-38, -112), J(-24, -136 - 6 * r), J(-6, -140), J(-14, -124), J(-24, -116)], 5), NEVE, 7)
        t.blob(spline([J(14, -138), J(28, -136 - 5 * r), J(39, -112), J(30, -120)], 5), NEVE, 7)
    hx, hy = J(6, -154)
    sino(t, o, hx, hy)
    # braço da frente e o badalo
    if o['fora'] <= .5:
        g = math.radians(o['cl'])
        badalo(t, m1[0] + cos(g) * 6, m1[1] + sin(g) * 6, o['cl'])
        if o['m0'] == 'cl':
            pass
    manga(t, A1, m1, PANO)
    mao(t, m1, (o['cl'] - 90) * .5 if o['fora'] <= .5 else -10, o['dedo'])
    if o['neve'] > .5:
        for i, (x, y, r) in enumerate(((-50, 4, 22), (-24, 11, 20), (8, 13, 24), (40, 8, 20), (60, 3, 12))):
            t.blob(place(ell(r * 1.3, r * .7 * o['neve']), x, y), NEVE, r * .6, bias=.02, ink=NEVE[0])
    return t.image()


def mixv(a, b, k):
    return tuple(x + (y - x) * k for x, y in zip(a, b)) if isinstance(a, tuple) else a + (b - a) * k


def mix(a, b, k):
    A, B = {**REST, **a}, {**REST, **b}
    return {q: (B[q] if k > .5 else v) if q in ('fury', 'tonto', 'fora') else mixv(v, B[q], k) for q, v in A.items()}


suave = lambda k: k * k * (3 - 2 * k)
tween = lambda *ks: [mix(a, b, suave((i + 1) / n)) for a, b, n in ks for i in range(n)]


def add(o, **d):
    o = {**REST, **o}
    return {**o, **{k: (tuple(x + y for x, y in zip(o[k], v)) if isinstance(v, tuple) else o[k] + v) for k, v in d.items()}}


def loop(n, amp=1., **base):
    out = []
    for i in range(n):
        a = i / n * 2 * pi
        out.append(add(base, alto=.013 * amp * sin(a), lean=.014 * amp * sin(a - .6), cab=2.2 * amp * sin(a - .9), balanca=.5 * amp * sin(a - 1.4), m0=(1.2 * amp * sin(a - .4), 1.6 * amp * sin(a - .3)), m1=(1.4 * amp * sin(a - .5), 2 * amp * sin(a - .4)), cl=2.4 * amp * sin(a - .8), arr=2 * amp * sin(a), ph=i / n))
    return out


SONO = dict(alto=.66, lean=.16, cab=18., m0=(26, -84), m1=(34, -88), fora=1., olho=0., neve=1.)
REZA = dict(m0=(27, -96), m1=(34, -98), fora=1., cab=8., lean=.04)
CALA = dict(m0=(4, -70), m1=(40, -140), fora=1., dedo=1., cab=-4., lean=.06)
ERGUE = dict(m0=(-22, -168), m1=(-6, -186), cl=-128., lean=-.2, cab=-10., arr=4.)
BATE = dict(m0=(38, -58), m1=(66, -44), cl=28., lean=.46, cab=16., arr=22., alto=.92)
LADO = dict(m0=(-20, -92), m1=(-44, -96), cl=172., lean=-.12, cab=-6., arr=-4.)
VARRE = dict(m0=(40, -84), m1=(70, -86), cl=2., lean=.26, cab=6., arr=24.)
CORDA_A = dict(m0=(26, -196), m1=(30, -218), fora=1., cab=-22., lean=-.03, alto=1.03)
CORDA_B = dict(m0=(26, -92), m1=(30, -108), fora=1., cab=14., lean=.1, alto=.84)
ABRE = dict(m0=(-66, -150), m1=(74, -158), fora=1., cab=-16., lean=-.05, alto=1.04)
TONTO = dict(lean=-.16, cab=-14., tonto=1, m0=(-18, -60), m1=(46, -56), cl=22., alto=.94)
JOELHO = dict(alto=.7, lean=.2, cab=22., tonto=1, m0=(10, -50), m1=(52, -58), cl=20.)
CAIDO = dict(alto=.4, lean=.5, cab=48., olho=0., m0=(30, -30), m1=(70, -34), cl=12., arr=10.)


def clips():
    c = {}
    S = lambda i, n, f=0: sin(i / n * 2 * pi + f)
    c['sleep'] = [add(SONO, alto=.012 * S(i, 10), cab=1.6 * S(i, 10, -.6), ph=i / 10) for i in range(10)]
    c['wake'] = tween((SONO, dict(SONO, olho=1., cab=6., neve=.7), 4), (dict(SONO, olho=1., cab=6., neve=.7), dict(REZA, neve=.25, alto=1.04, cab=-12), 5), (dict(REZA, neve=.25, alto=1.04, cab=-12), {}, 5))
    c['idle'] = loop(14)
    c['fury'] = loop(12, 1.8, fury=1., lean=.05)
    c['walk'] = [add(dict(lean=.1, arr=10), alto=.018 * S(2 * i, 12), lean=.03 * S(i, 12), balanca=.9 * S(i, 12, -.7), cab=3 * S(i, 12, -.5), m0=(4 * S(i, 12), 0), m1=(3 * S(i, 12, .5), 3 * S(2 * i, 12)), cl=6 * S(i, 12), arr=7 * S(i, 12, 1), ph=i / 12) for i in range(12)]
    c['ergue'] = tween(({}, LADO, 3), (LADO, ERGUE, 6)) + [add(ERGUE, lean=-.02, cab=-2)]
    c['bate'] = [mix(ERGUE, BATE, .4), mix(ERGUE, BATE, .85), BATE, add(BATE, alto=-.03, lean=.02), add(BATE, alto=-.02)] + tween((BATE, {}, 6))
    c['arma'] = tween(({}, LADO, 6)) + [add(LADO, lean=-.02)]
    c['varre'] = [mix(LADO, VARRE, .5), mix(LADO, VARRE, .9), VARRE, add(VARRE, cl=-24, lean=.03), add(VARRE, cl=-42, m1=(-6, -10), lean=.01)] + tween((add(VARRE, cl=-42, m1=(-6, -10)), {}, 5))
    c['puxa'] = tween((CORDA_B, CORDA_A, 6)) + [add(CORDA_A, alto=.01)] + tween((CORDA_A, CORDA_B, 5)) + [add(CORDA_B, alto=-.03), CORDA_B]
    c['pega'] = tween(({}, dict(REZA, m1=(30, -150)), 4), (dict(REZA, m1=(30, -150)), CORDA_A, 4))
    c['cala'] = tween(({}, dict(CALA, dedo=0, m1=(56, -110)), 4), (dict(CALA, dedo=0, m1=(56, -110)), CALA, 4)) + [add(CALA, cab=1.5 * S(i, 4), balanca=.4 * S(i, 4)) for i in range(4)]
    c['abre'] = tween((CALA, REZA, 3), (REZA, ABRE, 5)) + [add(ABRE, cab=-2)]
    c['casting'] = loop(12, 1.1, **ABRE)
    c['reza'] = tween(({}, REZA, 6))
    c['still'] = loop(12, .7, **REZA)
    c['stagger'] = loop(10, 2.2, **TONTO)
    c['hurt'] = [add(TONTO, tonto=0, lean=-.08, cab=-10)]
    c['dying'] = tween((TONTO, dict(JOELHO, lean=-.1, cab=-20), 4), (dict(JOELHO, lean=-.1, cab=-20), JOELHO, 4), (JOELHO, CAIDO, 5)) + [add(CAIDO, cab=3)]
    for k in c:
        for i, q in enumerate(c[k]):
            if not q.get('ph'):
                q['ph'] = (i * .13) % 1
    return c


def quadro(o):
    return kit.menor(draw(o), EK).transpose(Image.FLIP_LEFT_RIGHT)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    from PIL import Image
    if len(sys.argv) > 1:
        c = clips()
        prova(sys.argv[1], [SONO, {}, c['fury'][3], c['walk'][4], LADO, ERGUE, BATE, VARRE, CORDA_A, CORDA_B, CALA, ABRE, REZA, TONTO, JOELHO, CAIDO], quadro, 4, 2, (24, 34, 50, 255))
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/monge.png'), clips(), quadro, 12, (W, AX, AY, EK), vira=True)

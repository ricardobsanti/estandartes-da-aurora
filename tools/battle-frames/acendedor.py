# O Acendedor sem Chama: mini-chefe do Labirinto (Capítulo V). Acendia as luzes da rua onde o Orven morava. Quando mandaram apagar tudo, ele
# apagou uma por uma e, por último, a que trazia dentro da própria cabeça. Pintado olhando para a direita e espelhado na folha.
#   python acendedor.py            → dist/isometrico/assets/acendedor.png
#   python acendedor.py prova.png  → folha de prova das poses
import math, os, sys
import numpy as np
from pintura import *
import ermitao as kit
from cerval import ik

W, H, AX, AY = 620, 500, 300, 420
EK = .42
CASACO = ramp('0a1016 142229 20363d 325054 4e7470 7c9e90 b0c8b0')
FORRO = ramp('10070d 260e18 461a26 6c2c36')
FERRO = ramp('0b0c16 1a1e30 323a52 545f7c 8490aa bcc6d6 eef2f4')
LATAO = ramp('22140e 4a2c1a 7a5228 ac7f3a d8ae5c f4dc98')
VIDRO = ramp('0b0e16 18202c 2a3642 465862 768c90 b4c8c0')
LUVA = ramp('2a2630 565058 8c8484 c2b8ac ece4d4')
MAD = ramp('160f12 2e2224 4e3a36 745848 9c7c60')
CERA = ramp('4a3a3c 847064 bca88c e6d8b4 fff8e0')
FUMO = ramp('16161e 2a2a36 444452')
CHAMA = ramp('8c2c18 e0702c ffbc50 fff0b0 ffffff')
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=24: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
# m0/m1: mão de trás e da frente. cl: ângulo da vara (0 direita, -90 para cima). seg: ponto da vara que a mão da frente segura.
# luz: chama dentro da cabeça. porta: vidro aberto. arr: cauda do casaco arrastada para trás. pe: passo.
REST = dict(lean=0., alto=1., x=0., cab=0., m0=(-26, -96), m1=(50, -136), cl=-86., seg=28., vara=1., arr=0., ph=0., luz=0., porta=0., tonto=0., pe=0., pisca=0.)


def vara(t, x, y, a, o):
    """Vara de acendedor: haste comprida, gancho de abrir vidro e o sino de latão que abafa a chama."""
    P = lambda q: place([(u - o['seg'], v) for u, v in q], x, y, a)
    t.tube([tuple(v) for v in P([(-112, 0), (108, 0)])], 3.6, 3., MAD, smooth=False)
    t.line(P([(-108, -2), (104, -1.6)]), MAD[4])
    for u in (-108, -60, -4, 52, 96):
        t.blob(P([(u - 4, -5), (u + 4, -5), (u + 4, 5), (u - 4, 5)]), LATAO, 5)
    # gancho
    t.tube([tuple(v) for v in P([(92, 0), (104, 10), (116, 14), (122, 6), (117, 0)])], 2.6, 1.6, FERRO[1:])
    # sino abafador, pendurado para baixo da ponta
    m = t.blob(spline(P([(106, -7), (118, -12), (134, -21), (140, -20), (140, 14), (134, 15), (118, 7), (106, 5)]), 5), LATAO, 13)
    t.line(P([(133, -19), (133, 13)]), LATAO[1], m)
    t.line(P([(112, -8), (131, -16)]), LATAO[5], m)
    t.flat(spline(P([(cos(e) * 4.6 + 140, sin(e) * 16.5 - 3) for e in np.linspace(0, 2 * pi, 16, endpoint=False)]), 3), FORRO[0], LATAO[2])


def mao(t, p, a):
    P = lambda q: place(q, p[0], p[1], a)
    m = t.blob(spline(P([(-7, -7), (3, -9), (9, -4), (9, 5), (0, 9), (-8, 5)]), 5), LUVA, 7)
    for i in range(3):
        t.line(P([(-3 + i * 4, -7), (-2 + i * 4, 6)]), LUVA[1], m)


def braco(t, a, b, T, s, dobra=1.):
    e = ik(np.array(a, float), np.array(b, float), 44, 46, s)
    e = np.asarray(e[0] if isinstance(e, tuple) and len(np.shape(e[0])) else e, float)
    d = np.array(b, float) - e
    d = d / (np.hypot(*d) or 1)
    t.tube([tuple(a), tuple((np.array(a) + e) / 2 + (0, 1)), tuple(e), tuple(np.array(b) - d * 9)], 13, 8.5, T)
    n = np.array((-d[1], d[0]))
    q = np.array(b, float) - d * 9                                             # canhão da manga
    m = t.blob([tuple(q - n * 11 - d * 9), tuple(q - n * 12 + d * 4), tuple(q + n * 12 + d * 4), tuple(q + n * 11 - d * 9)], T, 9)
    t.line([tuple(q - n * 11 + d * 3), tuple(q + n * 11 + d * 3)], LATAO[3], m)
    t.dots([tuple(q - d * 4 + n * 5)], LATAO[5])


def cabeca(t, o, hx, hy):
    """Um lampião de rua: base de ferro, quatro vidros sujos de fuligem, telhado e pináculo."""
    a = o['cab'] + o['lean'] * 16
    P = lambda q: place(q, hx, hy, a, 1.12)
    L = o['luz']
    # pescoço de ferro
    t.tube(P([(0, 30), (0, 16)]), 7, 5, FERRO)
    t.blob(spline(P([(-13, 19), (13, 19), (16, 12), (-16, 12)]), 4), FERRO, 6)
    # corpo de vidro
    q = P([(-15, 12), (15, 12), (23, -28), (-23, -28)])
    m = t.blob(q, VIDRO[:4], 16)
    if L > .05:
        r = 6 + 12 * L
        for k, c in ((1.7, CHAMA[0]), (1.25, CHAMA[1]), (.85, CHAMA[2]), (.5, CHAMA[3])):
            z = t.mask(spline(P([(0, 8), (-r * k * .62, 0), (-r * k * .5, -8), (sin(o['ph'] * 2 * pi) * 3, -10 - r * k * .95), (r * k * .5, -8), (r * k * .62, 0)]), 6)) & m
            t.put(z, c)
    else:                                                                      # pavio frio e um risco de fumaça
        t.tube(P([(0, 11), (1, 3)]), 1.6, 1.2, FUMO)
        w = o['ph'] * 2 * pi
        t.line(spline(P([(1, 2), (4 + 2 * sin(w), -6), (-3 + 2 * sin(w + 1), -14), (3 + 2 * sin(w + 2), -24)]), 5, False), VIDRO[3], m)
    for x0, x1 in ((-6, -9), (8, 12)):                                         # caixilhos
        t.line(P([(x0, 12), (x1, -28)]), FERRO[1])
        t.line(P([(x0 + 1, 12), (x1 + 1, -28)]), FERRO[3])
    for i in range(26):                                                        # fuligem que subiu pelos vidros
        v = rnd(i, 7) ** 1.7
        x, y = -21 + 42 * rnd(i, 3), -27 + 26 * v
        z = t.mask(P([(x - 3, y - 3), (x + 3, y - 2), (x + 2, y + 3), (x - 2, y + 2)])) & m
        t.put(z, VIDRO[0] if L < .05 else CHAMA[0])
    t.line(P([(-19, -24), (-13, 8)]), VIDRO[5] if L < .05 else CHAMA[3], m)
    t.line(P([(12, -22), (9, 6)]), VIDRO[4] if L < .05 else CHAMA[2], m)
    t.line(P([(1, -24), (4, -14), (-1, -6), (3, 4)]), VIDRO[5], m)              # rachadura
    # olhos: duas brasas muito fracas atrás do vidro
    if o['tonto']:
        for x in (-3, 13):
            t.line(P([(x - 3, -13), (x + 3, -7)]), LATAO[4])
            t.line(P([(x - 3, -7), (x + 3, -13)]), LATAO[4])
    elif not o['pisca']:
        for x in (-3, 13):
            C = (LATAO[4], LATAO[5]) if L < .05 else (FORRO[0], CHAMA[0])
            t.flat(spline(P([(x - 3.6, -10), (x, -13), (x + 3.6, -10), (x, -7)]), 4), C[0])
            if L < .05:
                t.flat(P([(x - 1.4, -11.4), (x + 1.4, -11.4), (x + 1.4, -8.6), (x - 1.4, -8.6)]), C[1])
    if o['porta'] > .05:                                                       # vidro da frente aberto como uma portinhola
        k = o['porta']
        t.blob(P([(15, 12), (15 + 15 * k, 15), (23 + 17 * k, -26), (23, -28)]), VIDRO[1:5], 8)
        t.line(P([(15 + 15 * k, 15), (23 + 17 * k, -26)]), FERRO[4])
    # telhado
    t.blob(P([(-27, -27), (27, -27), (25, -33), (-25, -33)]), FERRO, 5)
    z = t.blob(spline(P([(-24, -32), (24, -32), (17, -44), (9, -52), (-9, -52), (-17, -44)]), 4), FERRO, 13)
    for x in (-9, 9):
        t.line(P([(x, -51), (x * 1.6, -33)]), FERRO[1], z)
    t.line(P([(-17, -43), (-9, -51)]), FERRO[6], z)
    t.blob(P([(-9, -51), (9, -51), (7, -58), (-7, -58)]), LATAO, 5)
    t.tube(P([(0, -57), (0, -70)]), 3, 1, LATAO)
    t.blob(spline(P(ell(4.4, 4.4, 12) + np.array((0, -64))), 3), LATAO, 4)


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    k, w, a = o['alto'], o['ph'] * 2 * pi, o['arr']
    J = lambda x, y: (x * (1 + (1 - k) * .4) + o['x'] + o['lean'] * (max(0, -y) / 150) ** 1.2 * 78, y * k)
    A0, A1 = J(-16, -136), J(18, -134)
    m0, m1 = J(*o['m0']), J(*o['m1'])
    # abas de trás
    t.blob(spline([J(-12, -120), J(-30 - a * .3, -80), J(-44 - a * .8, -34), J(-58 - a * 1.2, 0 + 3 * sin(w)), J(-46 - a, -8), J(-38 - a * .7, 6 + 2 * sin(w + 1)), J(-22 - a * .4, -4), J(6, -40)], 6), FORRO, 14)
    # botas
    for s, x in ((-1, -15 - o['pe'] * 16), (1, 13 + o['pe'] * 16)):
        y = -abs(o['pe']) * 5 if s * o['pe'] < 0 else 0
        t.tube([J(x * .6, -48), J(x, -16 + y)], 8, 6, MAD[:4], smooth=False)
        z = t.blob(spline([J(x - 8, -18 + y), J(x + 7, -18 + y), J(x + 10, -7 + y), J(x + 23, -4 + y), J(x + 25, 4 + y), J(x - 9, 5 + y)], 4), MAD, 8)
        t.line([J(x - 7, 3 + y), J(x + 23, 3 + y)], MAD[0], z)
    braco(t, A0, m0, CASACO[:5], 1)
    mao(t, m0, 20)
    # casaco comprido
    c = [J(-14, -146), J(-31, -128), J(-26, -92), J(-32 - a * .2, -50), J(-42 - a * .6, -14 + 2 * sin(w)), J(-32 - a * .3, -20), J(-24, -6 + 2 * sin(w + 1)), J(-12, -14), J(-1, -5), J(3, -30), J(8, -5 + 2 * sin(w + 2)), J(18, -14), J(28, -4 + 2 * sin(w + 3)), J(36, -16), J(33, -52), J(26, -92), J(31, -126), J(16, -146)]
    m = t.blob(spline(c, 6), CASACO, 24, bias=-.02)
    for x0, x1, q in ((-20, -34, 1), (-12, -20, 1), (16, 22, 1), (22, 30, 1), (-16, -27, 5), (12, 14, 5)):
        t.line(spline([J(x0, -88), J((x0 + x1) / 2, -50), J(x1 + 2 * sin(w + x0), -10)], 6, False), CASACO[q], m)
    t.line(spline([J(3, -140), J(4, -92), J(3, -46)], 5, False), CASACO[0], m)
    for i in range(4):                                                        # botões, dois a dois
        for x in (-4, 11):
            p = J(x, -126 + i * 14)
            t.blob(place(ell(2.8, 2.8, 8), *p), LATAO[1:], 2.4, ink=CASACO[0])
    for i in range(5):                                                        # cinzas presas na barra
        p = J(-30 + i * 15, -16 + 8 * rnd(i, 4))
        t.dots([p, (p[0] + 1, p[1])], CASACO[5])
    # cinto com tocos de vela apagados
    z = t.blob(spline([J(-28, -94), J(2, -88), J(29, -95), J(28, -86), J(2, -78), J(-28, -85)], 4), MAD, 5)
    for i, x in enumerate((-22, -13, 17, 25)):
        h = 13 + 6 * rnd(i, 2)
        p = J(x, -86)
        t.blob([(p[0] - 3.4, p[1]), (p[0] - 3.4, p[1] - h * .4), (p[0] + 3.4, p[1] - h * .4), (p[0] + 3.4, p[1] + h)], CERA, 4)
        t.line([(p[0], p[1] - h * .4 - 1), (p[0] + 1, p[1] - h * .4 - 4)], FUMO[0])
    p = J(3, -84)
    t.blob([(p[0] - 7, p[1] - 5), (p[0] + 7, p[1] - 5), (p[0] + 7, p[1] + 6), (p[0] - 7, p[1] + 6)], LATAO, 5)
    # pelerine de três golas
    for i, (y, l) in enumerate(((-106, 41), (-117, 37), (-128, 32))):
        z = t.blob(spline([J(-15, -150), J(-l + 4, -136), J(-l, y - 2), J(-l * .55, y + 5 + sin(w + i)), J(0, y + 8), J(l * .55, y + 5 + sin(w + i + 2)), J(l, y - 2), J(l - 4, -136), J(15, -150)], 6), CASACO, 13, bias=.02 * i)
        t.line(spline([J(-l + 2, y - 3), J(0, y + 6), J(l - 2, y - 3)], 6, False), CASACO[5], z)
    # gola alta
    t.blob(spline([J(-17, -140), J(-21, -160), J(-8, -154), J(3, -146), J(14, -154), J(24, -161), J(20, -140), J(2, -134)], 4), CASACO[:6], 9)
    # vara por trás da cabeça quando erguida; a mão a segura
    hx, hy = J(3, -178)
    if o['vara'] > .5 and o['cl'] > -150:
        cabeca(t, o, hx, hy)
        vara(t, m1[0], m1[1], o['cl'], o)
    else:
        if o['vara'] > .5:
            vara(t, m1[0], m1[1], o['cl'], o)
        cabeca(t, o, hx, hy)
    braco(t, A1, m1, CASACO, 1)
    mao(t, m1, o['cl'] * .3)
    return t.image()


def mixv(a, b, k):
    return tuple(x + (y - x) * k for x, y in zip(a, b)) if isinstance(a, tuple) else a + (b - a) * k


def mix(a, b, k):
    A, B = {**REST, **a}, {**REST, **b}
    return {q: (B[q] if k > .5 else v) if q in ('tonto', 'vara', 'pisca') else mixv(v, B[q], k) for q, v in A.items()}


suave = lambda k: k * k * (3 - 2 * k)
tween = lambda *ks: [mix(a, b, suave((i + 1) / n)) for a, b, n in ks for i in range(n)]


def add(o, **d):
    o = {**REST, **o}
    return {**o, **{k: (tuple(x + y for x, y in zip(o[k], v)) if isinstance(v, tuple) else o[k] + v) for k, v in d.items()}}


def loop(n, amp=1., **base):
    out = []
    for i in range(n):
        a = i / n * 2 * pi
        out.append(add(base, alto=.012 * amp * sin(a), lean=.016 * amp * sin(a - .6), cab=2.4 * amp * sin(a - .9), m0=(1.4 * amp * sin(a - .4), 1.8 * amp * sin(a - .3)), m1=(1. * amp * sin(a - .5), 1.6 * amp * sin(a - .4)), cl=1.4 * amp * sin(a - .8), arr=3 * amp * sin(a), ph=i / n))
    return out


SONO = dict(alto=.86, lean=.2, cab=26., m0=(34, -146), m1=(44, -128), cl=-88., seg=0., pisca=1.)
CURVA = dict(lean=.1, cab=10., m0=(-20, -84), m1=(54, -132), cl=-74., arr=4., seg=22.)
PRONTO = dict(lean=-.14, cab=-6., m0=(6, -104), m1=(26, -122), cl=-150., seg=-20., arr=-6.)
ESTICA = dict(lean=.5, cab=8., m0=(34, -92), m1=(84, -92), cl=-6., seg=-52., arr=26., pe=.9, alto=.94)
BAIXA = dict(ESTICA, cl=16., m1=(82, -80), lean=.56)
RODA_A = dict(lean=-.04, cab=-10., m0=(18, -192), m1=(32, -196), cl=-10., arr=4.)
RODA_B = dict(RODA_A, cl=170.)
CRAVA = dict(lean=.16, cab=16., m0=(30, -76), m1=(50, -126), cl=-90., seg=6., alto=.92, arr=8.)
ERGUE = dict(lean=-.2, cab=-12., m0=(-6, -186), m1=(12, -192), cl=-132., seg=-30., arr=-6., pe=.4)
DESCE = dict(lean=.5, cab=14., m0=(42, -66), m1=(72, -58), cl=26., seg=-40., arr=26., alto=.88, pe=.9)
ABRE = dict(lean=-.12, cab=-16., m0=(-72, -152), m1=(72, -140), cl=-92., seg=-6., porta=1., alto=1.03)
CHEIO = dict(ABRE, luz=1., porta=.4, cab=-8.)
JUNTA = dict(lean=.24, cab=20., m0=(24, -124), m1=(46, -118), cl=-82., luz=1., alto=.9)
ACESO = dict(luz=.62)
TONTO = dict(lean=-.18, cab=-18., tonto=1, m0=(-40, -72), m1=(46, -118), cl=-62., alto=.95, seg=10.)
JOELHO = dict(alto=.7, lean=.2, cab=14., m0=(34, -150), m1=(46, -128), cl=-90., seg=-20.)
PAZ = dict(JOELHO, cab=-6., lean=.06, luz=.5)


def clips():
    c = {}
    S = lambda i, n, f=0: sin(i / n * 2 * pi + f)
    c['sleep'] = [add(SONO, alto=.01 * S(i, 10), cab=1.8 * S(i, 10, -.6), ph=i / 10) for i in range(10)]
    c['wake'] = tween((SONO, dict(SONO, pisca=0., cab=10.), 3), (dict(SONO, pisca=0., cab=10.), dict(CURVA, cab=-14., alto=1.04), 6), (dict(CURVA, cab=-14., alto=1.04), {}, 5))
    c['idle'] = loop(14)
    c['fury'] = loop(12, 1.9, **ACESO, lean=.06)
    c['walk'] = [add(CURVA, alto=.02 * S(2 * i, 12), lean=.03 * S(i, 12), cab=3 * S(i, 12, -.5), pe=.95 * S(i, 12), m0=(-9 * S(i, 12), 3 * S(i, 12)), m1=(5 * S(i, 12), 0), cl=5 * S(i, 12), arr=9 * S(i, 12, 1) + 6, ph=i / 12) for i in range(12)]
    c['arma'] = tween(({}, PRONTO, 6)) + [add(PRONTO, lean=-.03)]
    c['estica'] = [mix(PRONTO, ESTICA, .45), mix(PRONTO, ESTICA, .9), ESTICA, add(ESTICA, lean=.03), BAIXA, add(BAIXA, m1=(4, 4)), BAIXA] + tween((BAIXA, {}, 5))
    c['roda'] = [dict(RODA_A, cl=-10. + i * 36, cab=-10 + 3 * S(i, 10), ph=i / 10) for i in range(10)]
    c['crava'] = tween((RODA_A, dict(ERGUE, cl=-92., seg=0.), 2)) + [CRAVA, add(CRAVA, alto=-.03), add(CRAVA, alto=-.01)] + tween((CRAVA, {}, 5))
    c['ergue'] = tween(({}, ERGUE, 7)) + [add(ERGUE, lean=-.03)]
    c['desce'] = [mix(ERGUE, DESCE, .42), mix(ERGUE, DESCE, .88), DESCE, add(DESCE, alto=-.03, lean=.03), DESCE] + tween((DESCE, {}, 6))
    c['abre'] = tween(({}, ABRE, 8))
    c['suga'] = loop(12, 1.3, **ABRE)
    c['cheio'] = loop(12, 1.5, **CHEIO)
    c['junta'] = tween((CHEIO, JUNTA, 5)) + [add(JUNTA, alto=-.02), JUNTA]
    c['estoura'] = [mix(JUNTA, CHEIO, .7), dict(CHEIO, porta=1.), dict(CHEIO, porta=1., luz=.8), dict(ABRE, luz=.45), dict(ABRE, luz=.15), ABRE] + tween((ABRE, {}, 4))
    c['stagger'] = loop(10, 2.2, **TONTO)
    c['hurt'] = [add(TONTO, tonto=0, lean=-.06, cab=-8)]
    c['dying'] = tween((TONTO, dict(JOELHO, cab=26.), 6), (dict(JOELHO, cab=26.), dict(JOELHO, cab=22., luz=.12), 3), (dict(JOELHO, cab=22., luz=.12), PAZ, 6)) + [PAZ]
    for k in c:
        for i, q in enumerate(c[k]):
            if not q.get('ph'):
                q['ph'] = (i * .13) % 1
    return c


def quadro(o):
    return kit.menor(draw(o), EK).transpose(Image.FLIP_LEFT_RIGHT)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    if len(sys.argv) > 1:
        c = clips()
        prova(sys.argv[1], [SONO, {}, c['fury'][3], c['walk'][3], c['walk'][8], PRONTO, ESTICA, BAIXA, RODA_A, RODA_B, CRAVA, ERGUE, DESCE, ABRE, CHEIO, JUNTA, TONTO, JOELHO, PAZ, c['wake'][8]], quadro, 5, 1, (24, 30, 46, 255))
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/acendedor.png'), clips(), quadro, 12, (W, AX, AY, EK), vira=True)

# As três criaturas do cume da montanha (Capítulo IV). Todas olham para a direita.
#   flamula: bandeira de oração que perdeu o mastro; cabeça de dragão pintada no pano, corpo de retalhos costurados que ondula sem parar.
#   estrela: estrela de pedra que caiu do céu e quer voltar; rachaduras em brasa, dois olhinhos zangados.
#   nevoa:   raposa feita de névoa, com três caudas e máscara de osso; as patas se desfazem antes de tocar o chão.
#   python cumeeira.py flamula|estrela|nevoa [prova.png]
import math, os, sys
import numpy as np
from pintura import *
import ermitao as kit

W, H, AX, AY = 330, 290, 175, 232
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=24: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
suave = lambda k: k * k * (3 - 2 * k)
lerp = lambda a, b, k: a + (b - a) * k

# ---------------------------------------------------------------- Flâmula
PANOS = [ramp('34101c 6c1c2c a83a3c d8684c f4a878'), ramp('141c40 28407c 3c6cac 6ca4d4 b4dcf0'), ramp('3a240c 7c5018 bc8830 e8c05c fce8a8'), ramp('0e2c2c 1c5850 348c74 6cc09c b8ecc8'), ramp('2c2434 5c5068 9890a4 d0c8cc f8f0e4')]
FIO = ramp('2a1620 54302a 8a5a3c')
R_FLA = dict(ph=0., x=0., y=-46., onda=1., tilt=0., junta=0., boca=0., chao=0., olho=1., mole=0.)


def flamula(o):
    t = Tela(W, H, AX, AY)
    w = o['ph'] * 2 * pi
    n = 15
    hx, hy = 44 + o['x'], o['y']
    c = o['chao']
    # espinha: da cabeça para a ponta
    E = []
    for i in range(n + 1):
        u = i / n
        amp = (7 + 17 * u) * o['onda']
        vx, vy = hx - 12 - 150 * u, hy + 10 * u + amp * sin(w - u * 6.6)
        if o['junta']:                                                       # mola: enrosca-se atrás da cabeça
            a = w * .3 + u * 11.5
            r = 32 - 20 * u
            vx, vy = lerp(vx, hx - 34 + cos(a) * r, o['junta']), lerp(vy, hy + 8 + sin(a) * r * .72, o['junta'])
        if c:                                                                # largada no chão, em dobras
            vx, vy = lerp(vx, 40 - 100 * u + 9 * sin(u * 15), c), lerp(vy, -4 - 9 * abs(sin(u * 8.5)) + 7 * u, c)
        E.append((vx, vy))
    E = np.array(E)
    d = np.gradient(E, axis=0)
    N = np.stack([-d[:, 1], d[:, 0]], 1) / (np.hypot(d[:, 0], d[:, 1])[:, None] + 1e-6)
    N[N[:, 1] > 0] *= -1                                                     # 'cima' é sempre cima
    L = 15.5 * (1 - .3 * c)
    # ponta em rabo de andorinha
    p, q, m = E[n], N[n], E[n] - E[n - 1]
    m = m / (np.hypot(*m) or 1)
    for s in (-1, 1):
        t.blob([tuple(p + q * L * .8 * s), tuple(p + q * L * s + m * 26), tuple(p + m * 12), tuple(p)], PANOS[0], 6)
    for i in range(n - 1, -1, -1):                                           # retalhos
        a, b = E[i], E[i + 1]
        k = L * (1 - .25 * i / n)
        T = PANOS[(i // 2) % 5]
        vira = N[i][1] * 1.0 + 1
        P = [tuple(a + N[i] * k), tuple(b + N[i + 1] * k), tuple(b - N[i + 1] * k), tuple(a - N[i] * k)]
        # a luz do pano acompanha a onda
        b_ = .16 * sin(w - i / n * 6.6 + 1.2) + .04
        mm = t.blob(P, T, 26, bias=b_, ink=None)
        t.line([P[0], P[1]], T[4], None)
        t.line([P[2], P[3]], T[0], None)
        if i % 2 == 0:                                                       # costura entre as cores
            for v in np.linspace(-.9, .9, 7):
                z = a + N[i] * k * v
                t.line([(z[0] - 2, z[1]), (z[0] + 2, z[1])], FIO[0])
        if i % 2 == 1:                                                       # sinal pintado
            z = (a + b) / 2
            for r, cc in ((6, 0), (4.4, 4), (2.4, 0)):
                t.flat(place(ell(r * .8, r), *z), T[cc])
        if i % 3 == 1:                                                       # franja
            z = a - N[i] * k
            t.line([tuple(z), (z[0] - 3 + 3 * sin(w + i), z[1] + 8)], T[3])
    im = t.a.copy()
    t.ink(im)
    # cabeça: focinho dobrado, juba de tiras e olhos pintados
    cx, cy = (hx, hy) if not c else (lerp(hx, 58, c), lerp(hy, -13, c))
    g = o['tilt'] + 24 * c
    K = lambda v: place(v, cx, cy, g)
    for i, a in enumerate((150, 172, 196, 218, 128)):                        # juba
        a = math.radians(a + 9 * sin(w * 2 + i))
        l = 30 + 6 * (i % 2)
        T = PANOS[(i + 2) % 5]
        t.tube(K([(-8, 0), (-8 + cos(a) * l * .6, sin(a) * l * .5 - 3), (-8 + cos(a) * l, sin(a) * l * .8 + 5 * sin(w + i))]), 5.4, 1.8, T)
    b = o['boca'] * 11
    t.blob(spline(K([(-10, 6), (8, 9), (26, 8 + b), (31, 12 + b), (24, 17 + b), (4, 18 + b * .4), (-9, 15)]), 5), PANOS[0][:4], 7)
    if b > 2:
        t.flat(K([(2, 9), (27, 6), (27, 8 + b), (6, 11 + b * .5)]), (30, 8, 18))
        for i in range(4):
            u, v = K([(10 + i * 5, 7)])[0]
            t.flat([(u - 2, v - 1), (u + 2, v - 1), (u, v + 5)], PANOS[4][4])
    m = t.blob(spline(K([(-16, 8), (-19, -8), (-8, -20), (8, -17), (20, -8), (35, -6), (38, 2), (30, 9), (8, 10), (-6, 14)]), 5), PANOS[0], 13, bias=.03)
    t.line(spline(K([(-10, 9), (10, 4), (34, 3)]), 5, False), PANOS[4][4], m)
    t.flat(K([(30, -5), (36, -5), (35, -1), (31, -1)]), PANOS[0][0])
    for x, y, r in ((6, -7, 7.6), (19, -8, 5)):
        ab = o['olho']
        t.flat(K([(u, v * ab) for u, v in place(ell(r, r * .92), 0, 0)] and [(x + u, y + v * ab) for u, v in ell(r, r * .92)]), PANOS[4][4], PANOS[0][0])
        if ab > .4:
            t.flat(K([(x + 1.4 + u, y + v * ab) for u, v in ell(r * .5, r * .5)]), PANOS[1][0])
            t.flat(K([(x + .4 + u, y - 1.4 + v) for u, v in ell(1.3, 1.3)]), (255, 255, 255))
    t.line(spline(K([(-4, -15), (6, -17), (14, -13)]), 4, False), PANOS[2][3])
    t.line(spline(K([(-4, -16), (6, -18), (14, -14)]), 4, False), PANOS[2][4])
    for s in (0, 1):                                                         # chifres de fita
        t.tube(K([(-6 + 9 * s, -17), (-14 + 9 * s, -29), (-25 + 9 * s, -31 + 4 * sin(w + s))]), 3.6, 1.6, PANOS[2])
    for k in (0, 1):                                                         # bigodes, presos ao focinho
        t.tube(K([(30 - 7 * k, 5), (34 - 8 * k, 13 + 2 * sin(w)), (28 - 8 * k, 21 + 3 * sin(w + 1))]), 2.6, 1.5, PANOS[2][1:])
    return t.image()


# ---------------------------------------------------------------- Estrela Caída
ROCHA = ramp('14121f 28263c 433f5c 68627e 948ca4 c8bcc8')
BRASA = ramp('6c1c2c c8402c f8903c ffd070 fff8d8')
R_EST = dict(ph=0., y=0., giro=0., brasa=.6, olho=1., amassa=0., pe=1., x=0., tonto=0., enterra=0.)


def estrela(o):
    t = Tela(W, H, AX, AY)
    w = o['ph'] * 2 * pi
    f = o['amassa']
    cx, cy = o['x'], -46 + o['y'] + f * 10
    J = lambda q: [(x * (1 + f * .3), y * (1 - f * .3)) for x, y in q]
    K = lambda q: place(J(q), cx, cy, o['giro'])
    for s in (-1, 1):                                                        # pezinhos
        if o['pe']:
            u = 5 * sin(w * 2 + (s > 0) * pi) * (o['pe'] > 1)
            t.tube([(cx + s * 13, cy + 25), (cx + s * 15 + u, cy + 39), (cx + s * 15 + u + 6, -1 + min(0, o['y']) - max(0, u) * .6)], 6, 5, ROCHA[1:])
    P = []
    for i in range(10):
        a = -pi / 2 + i * pi / 5
        r = (47 if i % 2 == 0 else 23) * (1 + .04 * sin(i * 7))
        P.append((cos(a) * r, sin(a) * r))
    lado = place(K(P), -5, 5)
    t.blob(spline(lado, 3), ROCHA[:4], 9)
    m = t.blob(spline(K(P), 3), ROCHA, 17, bias=.02)
    B = BRASA if o['brasa'] > .3 else [ROCHA[1]] * 5
    k = o['brasa']
    for i in range(5):                                                       # rachaduras acesas, do meio para as pontas
        a = -pi / 2 + i * 2 * pi / 5
        L = [(cos(a) * 8, sin(a) * 8), (cos(a + .16) * 19, sin(a + .16) * 19), (cos(a - .08) * 29, sin(a - .08) * 29), (cos(a) * 41, sin(a) * 41)]
        q = K(L)
        t.tube(q, 3.4 * (.6 + k * .7), 1.2, B[1:4] if k < .8 else B[2:], ink=B[0])
        for s in (-1, 1):
            t.line(K([L[2], (cos(a + s * .5) * 26, sin(a + s * .5) * 26)]), B[2], m)
    r = 15
    t.blob(K(ell(r + 2, r + 1)), ROCHA[1:5], 9)
    apagada = o['brasa'] <= .3
    t.flat(K(ell(r - 1.5, r - 2.5)), ROCHA[4] if apagada else B[2 if k < .8 else 3])
    t.flat(K([(x, y - 1) for x, y in ell(r - 5, r - 6)]), ROCHA[5] if apagada else B[3 if k < .8 else 4])
    for s in (-1, 1):                                                        # olhos
        x = s * 6 + 2
        if o['tonto']:
            for q in ([(x - 4, -6), (x + 4, 3)], [(x + 4, -6), (x - 4, 3)]):
                t.tube(K([q[0], (x, -1.5), q[1]]), 1.6, 1.6, [ROCHA[0]] * 3, ink=None)
        else:
            t.flat(K([(x + u, -1 + v * o['olho']) for u, v in ell(2.6, 4.2)]), ROCHA[0])
            t.line(K([(x - 4 * s, -5), (x + 3.4 * s, -8)]), ROCHA[0])
            t.line(K([(x - 4 * s, -4), (x + 3.4 * s, -7)]), ROCHA[0])
    t.line(K([(-2, 6), (2, 4.5), (6, 6)]), ROCHA[0])
    t.line(spline(K([(-3, -42), (-12, -20), (-38, -15)]), 5, False), ROCHA[5], m)
    if o['enterra']:                                                         # cratera: a parte de baixo some atrás da borda de neve
        N_ = ramp('263a5c 3e5e82 6488a4 94b6c4 c4dde0 eef8f6')
        for x, y, a, b in ((-28, -1, 24, 13), (26, 0, 23, 12), (0, 5, 30, 14)):
            t.blob(spline(place([(-a, 5), (-a * .7, -b * .6), (0, -b), (a * .7, -b * .55), (a, 5), (0, 9)], x, y), 5), N_, 9)
        for i in range(7):
            u = -40 + i * 13
            t.flat([(u - 4, 0), (u + 3, 1), (u - 3 + 8 * (i % 2), -14 - 6 * (i % 3))], N_[4], N_[0])
    return t.image()


# ---------------------------------------------------------------- Névoa de Três
NEV = ramp('1c2850 344c80 5478ac 84acd0 bcdcec f0fcff')
FRIO = ramp('162048 283c6c 44649c 7094c0 a4c4dc')
OSSO = ramp('4c4458 94889c d0c4c8 f4ece4 ffffff')
LUZ = ramp('1c5c8c 4ab4e4 c0f4ff')
R_NEV = dict(ph=0., x=0., y=0., corre=0., baixo=0., tilt=0., olho=1., boca=0., cauda=0., orelha=0., some=0.)


def pluma(P, L, n=26):
    """Contorno macio em volta de uma linha: P são os pontos do eixo, L as meias larguras (interpoladas)."""
    E = np.array(spline(P, 8, False), float)
    E = E[np.linspace(0, len(E) - 1, n).round().astype(int)]
    d = np.gradient(E, axis=0)
    N = np.stack([-d[:, 1], d[:, 0]], 1) / (np.hypot(d[:, 0], d[:, 1])[:, None] + 1e-6)
    l = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(L)), L)[:, None]
    return [tuple(q) for q in E + N * l] + [tuple(q) for q in (E - N * l)[::-1]]


def nevoa(o):
    t = Tela(W, H, AX, AY)
    w = o['ph'] * 2 * pi
    b = o['baixo']
    bx, by = o['x'], -47 + 13 * b + o['y'] + 2 * sin(w * 2) * o['corre']
    J = lambda q: place(q, bx, by, o['tilt'])
    # três caudas: uma pluma só, da raiz fina ao meio gordo e à ponta que se desfaz
    for i, s in enumerate((34, -4, 15)):
        T = FRIO if i < 2 else NEV
        a = s + 7 * sin(w + i * 2) - 26 * o['cauda']
        base = J([(-33, -7)])[0]
        P = place([(4, 0), (-20, -3 - 4 * sin(w + i)), (-44, -13 + 6 * sin(w + 1 + i)), (-68, -32 + 9 * sin(w + 2 + i)), (-80, -54 + 12 * sin(w + 2.6 + i))], *base, a)
        t.blob(pluma(P, (5, 8, 13, 17, 15, 8, .6)), T, 15, bias=.03)
        t.blob(pluma(P[2:], (2, 9, 11, 6, .4), 18), T[1:], 10, bias=.1, ink=None)
        for k in (-1, 1):                                                    # fiapos soltos
            q = place([(0, 0), (-6, -9), (-3, -17)], P[3][0], P[3][1] + 9 * k, a + 34 * k)
            t.tube(q, 3.4, .8, T[1:])
    # patas: coxa cheia, canela fina, e o pé já é só névoa
    for x, f, perto in ((-22, 0, 0), (25, .5, 0), (-29, .5, 1), (18, 0, 1)):
        T = NEV if perto else FRIO
        a = w + f * 2 * pi
        u = 19 * sin(a) * o['corre']
        l = max(0, cos(a)) * 10 * o['corre']
        tras = x < 0
        q = J([(x, 2)])[0]
        fim = -4 - l
        h = fim - q[1]
        if tras:
            P = [q, (q[0] + 6 + u * .3, q[1] + h * .36), (q[0] - 7 + u * .8, q[1] + h * .66), (q[0] - 2 + u, fim)]
        else:
            P = [q, (q[0] - 1 + u * .3, q[1] + h * .4), (q[0] + 2 + u * .75, q[1] + h * .7), (q[0] + 3 + u, fim)]
        t.blob(pluma(P, (13, 11, 6, 4.4, 4.6) if tras else (10, 8, 5.4, 4.6, 4.8), 18), T, 8)
        for j in range(3):
            t.blob(place(ell(7 - 1.6 * j, 3 - j * .5), P[3][0] - 5 + j * 6 - 5 * o['corre'] * (u < 0), fim + 2 + (j % 2) * 1.6), T[2:], 3, ink=T[1])
    # corpo e pescoço numa só silhueta: ancas redondas, cintura fina, peito fundo
    hx, hy = J([(47, -31 + 19 * b)])[0]
    C = J([(-42, -7), (-36, -18), (-22, -21), (-2, -16), (16, -19)])
    F = J([(41, 4), (31, 16), (16, 13), (2, 6), (-14, 6), (-30, 11), (-41, 4)])
    m = t.blob(spline(list(C) + [(lerp(C[4][0], hx, .5), lerp(C[4][1], hy, .62) - 5), (hx - 9, hy - 9), (hx + 6, hy + 2), (lerp(F[0][0], hx, .5) + 5, lerp(F[0][1], hy, .5))] + list(F), 6), NEV, 17)
    for x, y, l in ((-30, -10, 13), (-14, -11, 12), (4, -8, 12), (-24, -1, 10), (12, 0, 10)):   # pelo: riscos curtos no sentido do corpo
        t.line(spline(J([(x + l, y - 1), (x + l * .5, y + 1), (x, y + 3)]), 4, False), NEV[5 if y < -5 else 2], m)
    # peito felpudo em três tufos
    for i, (x, y, r) in enumerate(((31, 9, 11), (37, 1, 11), (42, -9, 10))):
        t.blob(spline(J([(x - r * .8, y - r * .8), (x + r * .6, y - r), (x + r * .7, y + 1), (x - 1, y + r * 1.25), (x - r * .7, y + 2)]), 4), NEV[2:], 8, bias=.08, ink=None if i else NEV[2])
    g = o['tilt'] + 8 * b
    K = lambda q: place(q, hx, hy, g)
    for s, T in ((7, FRIO), (-7, NEV)):                                      # orelhas grandes
        e = o['orelha'] * 14
        t.blob(K([(s - 9, -7), (s - 7 - e, -35 + e), (s + 1, -26 + e * .8), (s + 8, -10)]), T, 6)
        t.flat(K([(s - 4, -12), (s - 5 - e * .9, -27 + e), (s + 3, -13)]), T[0])
    t.blob(spline(K([(-15, 9), (-18, -4), (-9, -15), (8, -14), (17, -5), (14, 9), (0, 14)]), 5), NEV, 13, ink=None)
    t.blob(spline(K([(-6, 4), (-22, 9), (-13, 11), (-17, 19), (-4, 15), (4, 10)]), 3), NEV[2:], 7, bias=.08)   # bochecha
    # máscara de osso: focinho comprido, três riscos
    bb = o['boca'] * 8
    t.blob(spline(K([(6, 6), (20, 5 + bb), (31, 6 + bb), (27, 10 + bb), (8, 12 + bb * .4)]), 4), OSSO[:4], 5)
    m = t.blob(spline(K([(-4, -13), (9, -14), (18, -5), (36, 0), (38, 4), (30, 8), (10, 8), (-2, 3)]), 5), OSSO, 9, bias=.06)
    t.flat(K([(34, 0), (39, 1), (37, 5)]), OSSO[0])
    for i in range(3):
        t.line(K([(1 + i * 4, -13), (3 + i * 4, -8)]), LUZ[0], m)
    if o['olho'] > .2:
        t.flat(K([(6, -4), (14, -6 * o['olho'] - 1), (16, -1), (9, 1)]), LUZ[0])
        t.flat(K([(8, -3), (13, -4.6 * o['olho'] - .6), (14, -1.4), (10, 0)]), LUZ[2])
    else:
        t.line(K([(6, -3), (11, -1), (15, -3)]), OSSO[0])
    if o['some']:                                                            # vira fumaça: faixas inteiras da figura se soltam
        a, rgb = t.a.copy(), t.rgb.copy()
        t.a[:] = False
        k = o['some']
        for y in range(H):
            u = y / H
            z = sin(y * .31) * .5 + sin(y * .11 + 2) * .5
            if rnd(y // 5, 3) < k * .95 - .1:
                continue
            dx = int(round(z * 46 * k))
            t.a[y] = np.roll(a[y], dx)
            t.rgb[y] = np.roll(rgb[y], dx, 0)
    return t.image()


BASE = dict(flamula=R_FLA, estrela=R_EST, nevoa=R_NEV)
ESC = dict(flamula=.40, estrela=.40, nevoa=.40)


def mix(a, b, k):
    return {q: a[q] + (b[q] - a[q]) * k for q in a}


def clips(tipo):
    R = BASE[tipo]
    O = lambda **k: {**R, **k}
    S = lambda i, n: sin(i / n * 2 * pi)
    tw = lambda *ks: [mix(a, b, suave((i + 1) / n)) for a, b, n in ks for i in range(n)]
    P = lambda q, v=1: [dict(z, ph=(i / len(q) * v) % 1) for i, z in enumerate(q)]
    c = {}
    if tipo == 'flamula':
        c['idle'] = P([O(tilt=5 * S(i, 12), olho=.1 if i == 8 else 1) for i in range(12)])
        c['walk'] = P([O(tilt=4 * S(i, 12), onda=1.15) for i in range(12)])
        ar = O(junta=1., x=-8, tilt=-20, boca=.6, y=-50)
        c['arma'] = P(tw((O(), ar, 6)) + [dict(ar, x=-8 + 1.6 * (-1) ** i, boca=.8) for i in range(4)], 1.5)
        bo = O(onda=.28, x=22, y=-40, boca=1., tilt=6)
        c['bote'] = P(tw((ar, bo, 2)) + [dict(bo, onda=.3 + .1 * i) for i in range(5)])
        ch = O(chao=1., onda=.4, olho=.5)
        c['pano'] = P(tw((bo, ch, 5)) + [dict(ch, olho=.45 + .1 * S(i, 6)) for i in range(8)] + tw((ch, O(y=-26, onda=.7), 4)))
        c['stagger'] = P([O(onda=1.5, tilt=-18 + 12 * S(i, 6), olho=.4, x=-6) for i in range(6)], 2)
        c['dying'] = P(tw((O(onda=1.5, tilt=-20, olho=.4), O(chao=.6, onda=.6, olho=.2, y=-20), 5), (O(chao=.6, onda=.6, olho=.2, y=-20), O(chao=1., onda=.2, olho=.1), 5)))
    elif tipo == 'estrela':
        c['idle'] = P([O(amassa=.05 + .05 * S(i, 10), olho=.12 if i == 7 else 1, brasa=.6 + .12 * S(i, 10)) for i in range(10)])
        c['walk'] = P([O(pe=1.6, giro=9 * S(i, 10), y=-5 * abs(S(i, 10)), brasa=.65) for i in range(10)])
        ag = O(amassa=.75, brasa=1.)
        so = O(amassa=-.35, y=-14, pe=0., brasa=1.)
        c['sobe'] = P(tw((O(), ag, 4), (ag, so, 2)) + [dict(so, giro=0)] * 2)
        c['cai'] = P([O(amassa=-.4, pe=0., brasa=1., giro=36 + 24 * i, olho=1.2) for i in range(3)])
        cr = O(pe=0., enterra=1., giro=14, y=14, brasa=.9)
        c['cravada'] = P(tw((dict(cr, amassa=.7, y=18), cr, 4)) + [dict(cr, brasa=(1., .4)[i % 2], giro=14 + 3 * (-1) ** i, amassa=.1 * (i % 2)) for i in range(8)])
        ap = O(brasa=.1, tonto=1., amassa=.3, pe=1.)
        c['apagada'] = P([dict(ap, giro=12 * S(i, 8), amassa=.3 + .06 * S(i, 4)) for i in range(8)] + tw((ap, O(), 4)))
        c['stagger'] = P([O(giro=-18 + 10 * S(i, 6), amassa=.2, tonto=1., x=-4) for i in range(6)])
        c['dying'] = P(tw((O(giro=-18, tonto=1.), O(giro=-70, tonto=1., brasa=.4, y=10, pe=0.), 4), (O(giro=-70, tonto=1., brasa=.4, y=10, pe=0.), O(giro=-108, tonto=1., brasa=.1, y=16, pe=0., amassa=.2), 5)))
    else:
        c['idle'] = P([O(orelha=.5 if i == 7 else 0, olho=.1 if i == 4 else 1, tilt=S(i, 12)) for i in range(12)])
        c['walk'] = P([O(corre=1., tilt=3 * S(i, 12), cauda=.3) for i in range(12)])
        ar = O(baixo=1., x=-12, orelha=.8, cauda=1., tilt=-3, boca=.3)
        c['windup'] = P(tw((O(), ar, 6)) + [dict(ar, x=-12 + (-1) ** i * 1.4, cauda=1 + .1 * (-1) ** i) for i in range(3)])
        bo = O(x=20, y=-10, tilt=-8, boca=1., orelha=1., cauda=-.4, corre=.0)
        c['lunge'] = P(tw((ar, bo, 3)) + [dict(bo, x=22, tilt=2), dict(bo, x=20, y=-3, tilt=10, boca=.4)])
        po = O(x=12, baixo=.7, tilt=8, orelha=.4)
        c['recover'] = P(tw((bo, po, 3), (po, O(), 6)))
        c['parte'] = P([O(some=(i + 1) / 7, orelha=1., y=-3 * i, olho=1.) for i in range(7)])
        c['stagger'] = P([O(tilt=-9 + 6 * S(i, 6), x=-7, orelha=1., olho=.1, boca=.5) for i in range(6)])
        c['dying'] = P(tw((O(tilt=-9, x=-7, orelha=1., olho=.1), O(baixo=1., y=16, tilt=5, orelha=1., olho=.1, some=.1), 5), (O(baixo=1., y=16, tilt=5, orelha=1., olho=.1, some=.1), O(baixo=1., y=24, tilt=8, orelha=1., olho=.1, some=.8), 5)))
    for k in c:
        for z in c[k]:
            z['tipo'] = tipo
    return c


def quadro(o):
    o = dict(o)
    tp = o.pop('tipo')
    return kit.menor(globals()[tp](o), ESC[tp])


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    tp = sys.argv[1]
    c = clips(tp)
    if len(sys.argv) > 2:
        prova(sys.argv[2], [q for k in c for q in c[k][::max(1, len(c[k]) // 4)]][:32], quadro, 8)
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/' + tp + '.png'), c, quadro, 12, (W, AX, AY, ESC[tp]))

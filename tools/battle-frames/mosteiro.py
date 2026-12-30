# Peças do Mosteiro do Silêncio (Capítulo IV): pilares, estátuas de penitentes, os sinos, a mesa comprida em dois tempos e os monges da
# procissão. Pedra azul de noite; de quente, só o bronze e a madeira de antigamente. As chamas e os brilhos são vivos (abbey-art.js).
#   python mosteiro.py            → dist/isometrico/assets/mosteiro.png e dist/isometrico/abbey-atlas.js
#   python mosteiro.py prova.png  → folha de prova
import nevada as N
from nevada import *
from encosta import cristal, BRONZE

PEDRA = ramp('10142a 1e2640 303c5c 465678 627496 8898b6 b8c6d8')
MORNA = ramp('1c1420 38262e 5a4038 80604a a8845e ccac7c ecd8a8')
LENHO = ramp('140e16 2a1c22 463030 6a4a3e 906a50 b48e68 d8b888')
GRIS = ramp('0e1222 1c2438 2e3a54 465470 64748e 8a9ab0 b4c2d0')
GENTE = .74                                                                  # os monges têm o tamanho de gente ao lado da Aurora
LUME = ramp('5a3a5c 9a6470 d49a80 f4cc9c fff0cc')


def caixa(t, x0, y0, x1, y1, z0, z1, topo, frente, lado):
    """Bloco isométrico em unidades da sala; cada face recebe (u, v) em unidades dela."""
    up = lambda x, y, z: (I(x, y)[0], I(x, y)[1] - z / EK)
    dx, dy, dz = x1 - x0, y1 - y0, z1 - z0

    def f(fn, a, b, na, nb):
        a, b = np.array(a), np.array(b)
        la, lb = np.hypot(*a), np.hypot(*b)
        return lambda s, r, x, y: fn(s / la * na, r / lb * nb)
    A, B = np.subtract(up(x1, y1, z1), up(x0, y1, z1)), (0, dz / EK)
    quad(t, up(x0, y1, z1), A, B, f(frente, A, B, dx, dz))
    C = np.subtract(up(x1, y0, z1), up(x1, y1, z1))
    quad(t, up(x1, y1, z1), C, B, f(lado, C, B, dy, dz))
    E = np.subtract(up(x0, y0, z1), up(x0, y1, z1))
    quad(t, up(x0, y1, z1), A, E, f(topo, A, E, dx, dy))


def tijolo(T, base, seed, larg=11, alt=7):
    def fn(u, v):
        l = int(v // alt)
        a = (u + (l % 2) * larg / 2) % larg
        b = v % alt
        if a < 1 or b < .9:
            return T[0]
        c = base + (rnd(int((u + (l % 2) * larg / 2) // larg), l, seed) - .5) * 1.2 + (.9 if b < 2 else 0) - (.6 if b > alt - 1.4 else 0)
        return T[int(cl(c, 0, 6))]
    return fn


def pilar(k):
    """Pilar de feixe, com arco partido no alto; 1 é só o toco. 2 e 3: os mesmos em antigamente, inteiros e sem neve."""
    velho, k = k > 1, k % 2
    PEDRA = MORNA if velho else globals()['PEDRA']
    h = (238, 92)[k]
    t = Tela(170, 330, 85, 284)
    t.blob(place(ell(38, 17), 0, 4), PEDRA[:3], 8)
    for z, r in ((0, 32), (-12, 27)):
        t.blob([(-r, z - 10), (0, z - 10 - r * .5), (r, z - 10), (r, z), (0, z + r * .5), (-r, z)], PEDRA[1:6], 9)
    for x, w, c in ((-13, 8, 0), (13, 8, -1), (0, 10, 0)):
        y = -16 + (8 if x == 0 else 0)
        t.tube([(x, y), (x, -h + (0 if x == 0 else 6))], w, w, PEDRA[1 + c + (c == 0):6 + c], smooth=False)
        t.line([(x - w * .55, y - 4), (x - w * .55, -h + 8)], PEDRA[5 if c == 0 else 3])
    for z in (-h * .5,) if k == 0 else ():
        t.blob([(-23, z), (0, z + 10), (23, z), (23, z - 7), (0, z + 3), (-23, z - 7)], PEDRA[2:], 4)
    if velho:
        t.blob([(-24, -h), (0, -h + 11), (24, -h), (30, -h - 14), (0, -h - 2), (-30, -h - 14)], PEDRA[2:], 6)
        t.blob([(-30, -h - 14), (0, -h - 1), (30, -h - 14), (30, -h - 22), (0, -h - 36), (-30, -h - 22)], PEDRA[1:6], 8)
        return kit.menor(t.image(), EK)
    if k == 0:
        t.blob([(-24, -h), (0, -h + 11), (24, -h), (30, -h - 14), (0, -h - 2), (-30, -h - 14)], PEDRA[2:], 6)
        t.blob([(-30, -h - 14), (0, -h - 1), (30, -h - 14), (26, -h - 24), (8, -h - 36), (-4, -h - 26), (-14, -h - 40), (-27, -h - 27)], PEDRA[1:6], 8)
        sincelos(t, (-28, -h - 10), (26, -h - 8), 6, 4, 22)
        neve(t, [(-27, -h - 28), (-14, -h - 42), (-2, -h - 28), (9, -h - 38), (26, -h - 25)], 5, desce=5, seed=6)
    else:
        t.blob([(-20, -h + 6), (-13, -h - 8), (-4, -h + 1), (6, -h - 14), (17, -h - 2), (21, -h + 8), (0, -h + 16)], PEDRA[2:], 6)
        neve(t, [(-19, -h + 3), (-10, -h - 7), (6, -h - 13), (19, -h + 1)], 5, desce=6, seed=2)
    monte(t, -24, 9, 20, 9, k)
    monte(t, 20, 14, 18, 8, k + 3)
    return kit.menor(t.image(), EK)


def penitente(k):
    """Estátua de monge sobre um plinto que desliza: 0 de mãos postas, 1 com o rosto coberto, 2 curvado."""
    t = Tela(150, 240, 75, 194)
    caixa(t, -15, -15, 15, 15, 0, 9, lambda u, v: PEDRA[5 if min(u, v, 30 - u, 30 - v) < 1.6 else 3 + (rnd(int(u // 3), int(v // 3), k) > .7)], tijolo(PEDRA, 3.2, k, 10, 9), tijolo(PEDRA, 2, k + 1, 10, 9))
    y = -9 / EK - 2
    L = (0, 3, 11)[k]
    J = lambda a, b: (a + L * max(0, -b / 120) ** 1.4, y + b)
    m = t.blob(spline([J(-10, -98), J(-25, -78), J(-29, -40), J(-33, 0), J(-14, 9), J(14, 9), J(32, 0), J(26, -40), J(22, -80), J(10, -98)], 6), PEDRA[1:], 22)
    for x0, x1, c in ((-17, -24, 1), (-6, -9, 1), (6, 8, 1), (15, 22, 1), (-11, -15, 5), (1, 0, 4)):
        t.line(spline([J(x0, -74), J((x0 + x1) / 2, -36), J(x1, 4)], 5, False), PEDRA[c], m)
    t.line(spline([J(-27, -46), J(0, -38), J(25, -46)], 6, False), PEDRA[1], m)
    t.line(spline([J(-27, -48), J(0, -40), J(25, -48)], 6, False), PEDRA[5], m)
    hx, hy = J(3, -108)
    a = (0, 6, 24)[k]
    H = lambda q: place(q, hx, hy, a)
    t.blob(spline(H([(-19, 20), (-24, 2), (-20, -17), (-4, -27), (12, -23), (20, -8), (19, 8), (13, 21), (-2, 24)]), 6), PEDRA[1:], 15, bias=.02)
    t.flat(spline(H([(-1, 17), (-5, 1), (1, -13), (10, -14), (17, -5), (16, 7), (10, 18)]), 5), PEDRA[0], PEDRA[1])
    if k != 1:
        t.blob(spline(H([(3, 14), (1, 1), (7, -7), (14, -3), (13, 8), (8, 15)]), 5), PEDRA[2:5], 6, ink=PEDRA[0])
        t.line(H([(5, 2), (8, 3)]), PEDRA[1])
        t.line(H([(11, 2), (13, 2)]), PEDRA[1])
    if k == 1:
        for s in (0, 1):
            t.tube([J(-14 + 30 * s, -84), J(-6 + 34 * s, -66), J(6 + 9 * s, -100)], 8, 5.5, PEDRA[2:])
        for j in range(4):
            t.tube([J(3 + j * 3.6, -98), J(4 + j * 3.4, -114)], 2.2, 1.7, PEDRA[3:], smooth=False)
    else:
        for s in (0, 1):
            t.tube([J(-20 + 40 * s, -82), J(-12 + 28 * s, -56), J(5 + 2 * s, -66)], 8, 6, PEDRA[2:])
        t.blob([J(1, -64), J(4, -84), J(8, -84), J(12, -64), J(6, -58)], PEDRA[3:], 4)
    neve(t, [J(-19, -86), J(-12, -94)], 5, desce=4, seed=k)
    neve(t, [tuple(H([(-19, -15)])[0]), tuple(H([(-5, -28)])[0]), tuple(H([(12, -23)])[0])], 5, desce=4, seed=k + 5)
    for x in (-28, 26):
        monte(t, x, 2, 12, 6, k + int(x))
    return kit.menor(t.image(), EK)


def _sino(t, x, y, R, h, T):
    q = [(-R, 0), (-R * .9, -h * .14), (-R * .7, -h * .36), (-R * .6, -h * .66), (-R * .5, -h * .86), (-R * .24, -h), (R * .24, -h), (R * .5, -h * .86), (R * .6, -h * .66), (R * .7, -h * .36), (R * .9, -h * .14), (R, 0), (R * .6, R * .2), (0, R * .28), (-R * .6, R * .2)]
    m = t.blob(spline(place(q, x, y), 5), T, R * .8, bias=-.02)
    for v, w, c in ((-.84, .52, 1), (-.8, .53, 4), (-.3, .74, 1), (-.26, .76, 4), (-.1, .93, 1)):
        t.line(spline(place([(-R * w, h * v), (0, h * v + R * .24), (R * w, h * v)], x, y), 6, False), T[c], m)
    t.line(spline(place([(-R * .5, -h * .82), (-R * .56, -h * .5), (-R * .78, -h * .14)], x, y), 6, False), T[-1], m)
    for i in range(9):
        a, b = -R * .6 + R * 1.2 * rnd(i, 7), -h * (.2 + .6 * rnd(i, 8))
        if rnd(i, 9) > .5:
            t.line([(x + a, y + b), (x + a, y + b + 5)], (70, 132, 114), m)
    t.flat(place(ell(R * .13, R * .13, 10), x, y + R * .3), T[1])


def sinoirmao(k):
    """Os três irmãos: cavalete de pedra com um sino dentro. 0 o mais velho, enorme; 2 o caçula."""
    R, h, alt = ((27, 60, 176), (22, 47, 156), (16, 33, 132))[(0, 2, 1)[k]]
    t = Tela(210, 290, 105, 244)
    t.blob(place(ell(52, 22), 0, 4), PEDRA[:3], 9)
    for s in (-1, 1):                                                        # dois pés, um de cada lado (a trave desce para a direita)
        x, y = 34 * s, 17 * s
        t.blob([(x - 12, y + 4), (x, y + 10), (x + 12, y + 4), (x + 12, y - 7), (x, y - 13), (x - 12, y - 7)], PEDRA[1:6], 6)
        if s < 0:
            t.tube([(x, y - 6), (x, y - alt + 26)], 8, 7, PEDRA[1:6], smooth=False)
            t.line([(x - 4, y - 10), (x - 4, y - alt + 28)], PEDRA[5])
    ty = -alt + 14
    t.tube([(0, ty), (0, ty + 14)], 3, 3, FERRO[2:], smooth=False)
    _sino(t, 0, ty + 14 + h, R, h, BRONZE[1:])
    x, y = 34, 17
    t.tube([(x, y - 6), (x, y - alt + 26)], 8, 7, PEDRA[1:6], smooth=False)
    t.line([(x - 4, y - 10), (x - 4, y - alt + 28)], PEDRA[5])
    t.blob([(-50, -alt - 9), (50, -alt + 41), (50, -alt + 27), (0, -alt - 14), (-50, -alt - 25)], PEDRA[1:6], 9)
    t.line([(-48, -alt - 23), (0, -alt - 11), (48, -alt + 27)], PEDRA[5])
    sincelos(t, (-46, -alt - 6), (44, -alt + 38), 7, k, 12)
    neve(t, [(-50, -alt - 26), (0, -alt - 15), (50, -alt + 25)], 6, desce=5, seed=k)
    monte(t, -40, -8, 18, 8, k)
    monte(t, 42, 26, 17, 8, k + 2)
    return kit.menor(t.image(), EK)


def sinotempo(k):
    """Sino pequeno de mesa: 0 agora, rachado e coberto de gelo; 1 antigamente, polido, com fita."""
    t = Tela(120, 190, 60, 152)
    T, S_ = ((PEDRA, BRONZE[1:]), (MORNA, BRONZE[2:] + [BRONZE[-1]]))[k]
    t.blob([(-20, 4), (-15, -34), (15, -34), (20, 4), (0, 13)], T[1:6], 12)
    t.line([(-12, -30), (-16, 2)], T[5])
    t.blob([(-20, -42), (0, -51), (20, -42), (20, -34), (0, -25), (-20, -34)], T[2:], 6)
    for s in (-1, 1):
        t.tube([(17 * s, -40), (15 * s, -84), (6 * s, -98)], 3.2, 2.8, FERRO[2:] if k == 0 else BRONZE[1:6])
    t.tube([(-9, -98), (9, -98)], 3.4, 3.4, FERRO[2:] if k == 0 else BRONZE[1:6], smooth=False)
    _sino(t, 0, -56, 13, 34, S_)
    if k == 0:
        t.line([(3, -86), (-1, -76), (4, -68), (1, -58)], INK)
        neve(t, [(-19, -43), (0, -52), (19, -43)], 4, desce=4, seed=1)
        neve(t, [(-10, -101), (10, -101)], 4, desce=3, seed=4)
        monte(t, -10, 9, 22, 8, 3)
    else:
        t.tube([(9, -97), (18, -88), (15, -72), (21, -60)], 2.6, 2, ramp('5a1c2c 8c2e3a c0503f e08a5c'))
    return kit.menor(t.image(), EK)


def mesa(ax, k):
    """Mesa comprida do refeitório: agora partida e nevada, antes posta para a ceia. ax 0 segue o eixo x."""
    t = Tela(330, 250, 165, 140)
    T = (GRIS, LENHO)[k]
    a, b = (46, 9) if ax == 0 else (9, 46)
    z = 19

    def tabua(u, v):
        s, r = (u, v) if ax == 0 else (v, u)
        if r % 6 < .8:
            return T[1]
        c = 3.4 + (rnd(int(r // 6), int(s // 23), 3) - .5) * 1.3 + .5 * sin(s * .5 + sin(r) * 2)
        return T[int(cl(c + (.8 if r < 1.6 else 0), 0, 6))]
    liso = lambda q: lambda u, v: T[int(cl(q + (rnd(int(u // 4), int(v // 2), 5) - .5), 0, 6))] if v > 1 else T[int(q) + 2]
    # banco de trás, pés, tampo e banco da frente
    banco = lambda s: caixa(t, *((-a + 4, 13 * s - 2.5, a - 4, 13 * s + 2.5) if ax == 0 else (13 * s - 2.5, -b + 4, 13 * s + 2.5, b - 4)), 6, 9, tabua, liso(2.4), liso(1.4))
    banco(-1)
    for q in (-.8, .8):
        x, y = (a * q, 0) if ax == 0 else (0, b * q)
        caixa(t, x - 3, y - 6, x + 3, y + 6, 0, z - 3, tabua, liso(2), liso(1)) if ax == 0 else caixa(t, x - 6, y - 3, x + 6, y + 3, 0, z - 3, tabua, liso(2), liso(1))
    caixa(t, -a, -b, a, b, z - 3.4, z, tabua, liso(2.8), liso(1.8))
    up = lambda x, y, e=0: (I(x, y)[0], I(x, y)[1] - (z + e) / EK)
    for i in range(5):
        s = -36 + i * 18
        for r in (-4.6, 4.6):
            x, y = up(*((s, r) if ax == 0 else (r, s)))
            if k == 1 or rnd(i, int(r), 2) > .55:                            # tigelas e pães
                t.blob(place(ell(8.4, 4.8, 16), x, y - 2), T[3:] if k == 0 else MORNA[3:], 4)
                t.flat(place(ell(5.8, 2.8, 14), x, y - 3), GELO[3] if k == 0 else (176, 96, 60))
        if k == 1 and i % 2:
            x, y = up(*((s + 9, 0) if ax == 0 else (0, s + 9)))
            t.blob([(x - 3.4, y), (x - 3.4, y - 15), (x + 3.4, y - 15), (x + 3.4, y)], ramp('8c7460 c8b496 f0e4c8'), 3)
            t.blob([(x - 3, y - 15), (x, y - 26), (x + 3, y - 15)], LUZ[2:], 3, ink=None)
    if k == 0:
        L = [up(*((s, b - 2) if ax == 0 else (a - 2, -s))) for s in (-42, -20, 4, 24)]
        neve(t, L[:3], 6, desce=9, seed=4)
        p = up(*((26, -3) if ax == 0 else (-3, 26)))
        monte(t, p[0], p[1], 26, 11, 4)
        sincelos(t, up(*((-44, b) if ax == 0 else (a, 44)), -3), up(*((44, b) if ax == 0 else (a, -44)), -3), 9, 3, 13)
    banco(1)
    return kit.menor(t.image(), EK)


def entulho():
    """Viga e pedras do teto, soldadas pelo gelo."""
    t = Tela(170, 130, 85, 92)
    t.blob(place(ell(44, 18), 0, 4), PEDRA[:3], 8)
    t.tube([(-46, 4), (-6, -26), (34, -44)], 7, 6, GRIS[1:6], smooth=False)
    for x, y, r, s in ((-22, 0, 17, 1), (16, -6, 19, 2), (34, 7, 12, 3), (2, 10, 14, 4), (-40, 9, 9, 5)):
        q = [(cos(i * 1.047 + rnd(i, s)) * r * (.8 + .4 * rnd(i, s, 2)), sin(i * 1.047 + rnd(i, s)) * r * .66) for i in range(6)]
        t.blob(place(q, x, y), PEDRA[1:], r * .7)
    cristal(t, -6, 4, 7, 30, -12, 3)
    cristal(t, 26, 6, 6, 24, 16, 5)
    neve(t, [(-34, -8), (-20, -15), (-6, -8)], 5, desce=4, seed=2)
    neve(t, [(4, -16), (18, -24), (32, -12)], 5, desce=5, seed=3)
    return kit.menor(t.image(), EK)


def arvore():
    """A macieira do claustro: seca, com cordas de sinos miúdos nos galhos."""
    t = Tela(250, 300, 125, 252)
    monte(t, 0, 6, 46, 15, 3)
    G = [([(0, 4), (-3, -40), (4, -84), (-2, -120)], 13, 7), ([(2, -76), (30, -108), (62, -122), (92, -118)], 7, 2), ([(-1, -92), (-34, -126), (-66, -134), (-96, -152)], 7, 2), ([(-2, -116), (10, -156), (30, -186), (36, -214)], 6, 1.6), ([(-2, -112), (-26, -160), (-34, -196)], 5, 1.6), ([(36, -110), (52, -146), (72, -160)], 4, 1.5), ([(-40, -128), (-56, -160), (-70, -182)], 4, 1.4), ([(12, -158), (-4, -190), (-2, -218)], 3.4, 1.3)]
    for p, a, b in G:
        t.tube(spline(p, 6, False), a, b, GRIS[1:6])
    for i, (x, y) in enumerate(((60, -122), (88, -118), (-64, -134), (-92, -150), (30, -182), (-32, -190), (70, -158))):
        l = 14 + 12 * rnd(i, 2)
        t.line([(x, y), (x, y + l)], CORDA_)
        t.blob([(x - 5, y + l + 10), (x - 3, y + l), (x + 3, y + l), (x + 5, y + l + 10), (x, y + l + 13)], BRONZE[2:], 4)
    for p in (([(18, -98), (46, -120), (84, -124)]), ([(-22, -118), (-60, -138), (-92, -156)]), ([(4, -146), (20, -178), (32, -206)])):
        neve(t, p, 4, desce=3, seed=len(p))
    return kit.menor(t.image(), EK)


CORDA_ = (112, 96, 88)


def portavelha():
    """Porta oeste fechada, de antigamente: carvalho, ferragens e luz por baixo."""
    t = Tela(150, 230, 75, 176)

    def face(u, v):
        d = abs(u - 30)
        alto = 52
        arco = 13 + 39 * (1 - (d / 30) ** 2) ** .5 if d < 30 else 0
        if alto - v > arco:
            return None
        if 13 < v % 26 < 17:
            return FERRO[4 if v % 26 < 14 else 2]
        if u % 10 < 1:
            return LENHO[0]
        return LENHO[int(cl(3 + (rnd(int(u // 10), 4) - .5) * 1.6 + .5 * sin(v * .6 + u), 1, 6))]
    o = (I(0, 30)[0], I(0, 30)[1] - 52 / EK)
    A = np.subtract(I(0, -30), I(0, 30))
    la = np.hypot(*A)
    for i in range(int(la * 2)):
        for j in range(int(52 / EK * 2)):
            u, v = i / 2 / la * 60, j / 2 * EK
            c = face(u, v)
            if c is not None:
                t.set(o[0] + A[0] * i / 2 / la, o[1] + A[1] * i / 2 / la + j / 2, c)
    return kit.menor(t.image(), EK)


def lamparina(t, x, y, s=1.):
    """Lamparina de ontem: gaiola de bronze com uma ampulheta de luz dentro."""
    P = lambda q: place([(a * s, b * s) for a, b in q], x, y)
    t.line(spline(P([(-7, -29), (-8, -40), (0, -45), (8, -40), (7, -29)]), 5, False), BRONZE[3])
    t.blob(P([(-9, 0), (9, 0), (11, -5), (-11, -5)]), BRONZE[1:], 3)
    t.flat(P([(-8, -5), (8, -5), (8, -25), (-8, -25)]), LUZ[2], BRONZE[1])
    t.flat(P([(-6, -6), (6, -6), (1, -15), (6, -24), (-6, -24), (-1, -15)]), LUZ[3])
    t.flat(P([(-3, -7), (3, -7), (0, -13)]), LUZ[4])
    t.flat(P([(-4, -23), (4, -23), (0, -17)]), LUZ[4])
    for u in (-8, 8):
        t.line(P([(u, -5), (u, -25)]), BRONZE[2])
    t.blob(P([(-11, -25), (11, -25), (6, -31), (-6, -31)]), BRONZE[1:], 3)


def atril(k):
    """Atril de ferro onde a lamparina descansa: 0 vazio, 1 com ela; 2 é a lamparina sozinha, na mão ou no chão."""
    t = Tela(110, 190, 55, 158)
    if k == 2:
        lamparina(t, 0, 0, .8)
        return kit.menor(t.image(), EK)
    t.blob(place(ell(20, 9), 0, 3), PEDRA[:3], 5)
    for a in (-1, 1, 0):
        t.tube([(0, -16), (14 * a, 5 if a == 0 else 1)], 3.6, 2.6, FERRO[2:], smooth=False)
    t.tube([(0, -10), (0, -62)], 4.2, 3.6, FERRO[1:], smooth=False)
    t.line([(-2, -14), (-2, -60)], FERRO[-1])
    t.blob(place(ell(6, 5), 0, -36), BRONZE[1:], 4)
    t.blob([(-17, -60), (0, -52), (17, -60), (17, -65), (0, -57), (-17, -65)], BRONZE[1:], 3)
    t.blob([(-17, -65), (0, -57), (17, -65), (0, -73)], BRONZE[2:], 5)
    if k:
        lamparina(t, 0, -63)
    return kit.menor(t.image(), EK)


def relogio(k):
    """Relógio de pé da livraria: 0 agora, gelado nas duas horas; 1 antigamente, de madeira viva. O pêndulo e os ponteiros são desenhados ao vivo."""
    M = LENHO if k else ramp('0e1222 1a2238 2c3856 445270 62748e 8a9cb4 bccbdc')
    t = Tela(130, 330, 65, 286)
    t.blob(place(ell(38, 17), 0, 4), PEDRA[:3], 8)
    frente = lambda u, v: M[int(cl((1 if min(u, 26 - u) < 1.4 or v % 34 < 1.3 else 3.3) + (rnd(int(u // 4), 2) - .5) * 1.3 + .4 * sin(v * .4 + u), 0, 6))]
    lado = lambda u, v: M[int(cl((0 if min(u, 20 - u) < 1.4 or v % 34 < 1.3 else 1.9) + (rnd(int(u // 4), 5) - .5), 0, 6))]
    topo = lambda u, v: M[5]
    caixa(t, -15, -12, 15, 12, 0, 12, topo, frente, lado)
    caixa(t, -13, -10, 13, 10, 12, 74, topo, frente, lado)
    caixa(t, -17, -13, 17, 13, 74, 104, topo, frente, lado)
    q = lambda x, z: (I(x, 13)[0], I(x, 13)[1] - z / EK)                      # ponto na face da frente
    v = spline([q(-7, 20), q(7, 20), q(7, 66), q(-7, 66)], 3)
    t.flat(v, (12, 12, 26) if not k else (40, 22, 26), BRONZE[2 if k else 1])
    r = [q(cos(a) * 11.5, 89 + sin(a) * 11.5) for a in np.linspace(0, 2 * pi, 30, endpoint=False)]
    t.flat(r, BRONZE[3 if k else 2], M[0])
    t.flat([q(cos(a) * 9.6, 89 + sin(a) * 9.6) for a in np.linspace(0, 2 * pi, 30, endpoint=False)], LUME[4] if k else (176, 206, 222))
    for i in range(12):
        a = i / 12 * 2 * pi
        t.line([q(cos(a) * 8.8, 89 + sin(a) * 8.8), q(cos(a) * 7.4, 89 + sin(a) * 7.4)], M[0])
    c = [q(-17, 104), q(0, 118), q(17, 104)]
    t.blob([c[0], c[1], c[2]], M[1:6], 5)
    t.blob(place(ell(4, 5), *q(0, 119)), BRONZE[1:], 3)
    if not k:
        neve(t, [c[0], c[1], (I(17, -13)[0], I(17, -13)[1] - 104 / EK)], 6, desce=6, seed=3)
        sincelos(t, q(-17, 74), q(17, 74), 7, 5, 18)
        monte(t, -22, 14, 22, 10, 2)
        monte(t, 24, 12, 16, 8, 5)
    return kit.menor(t.image(), EK)


# Monge de antigamente: caminha na procissão com uma vela. Passos inteiros, sem escorregar.
def monge(i, n=12):
    t = Tela(120, 230, 58, 196)
    w = i / n * 2 * pi
    sobe = 1.6 * abs(sin(w))
    M = MORNA
    J = lambda x, y: (x + 5 * max(0, -y / 130) ** 1.4, y - sobe if y < -8 else y)
    for s in (1, -1):                                                        # pés que aparecem sob a barra
        x = 13 * sin(w) * s
        l = max(0, cos(w) * s) * 6
        t.blob([(x - 6, -l), (x + 9, -l), (x + 11, -l + 5), (x - 6, -l + 5)], M[1:4], 3)
    m = t.blob(spline([J(-9, -114), J(-22, -94), J(-25, -52), J(-27 - 3 * sin(w), -6), J(-10, 0), J(10, 0), J(26 + 3 * sin(w), -6), J(22, -52), J(20, -94), J(9, -114)], 6), M[1:], 20)
    for x0, x1, c in ((-14, -19, 1), (-4, -6, 1), (7, 9, 1), (14, 19, 1), (-9, -12, 5), (2, 1, 4)):
        t.line(spline([J(x0, -84), J((x0 + x1) / 2, -44), J(x1 + 3 * sin(w), -4)], 5, False), M[c], m)
    c = t.blob(spline([J(-24, -62), J(0, -55), J(22, -62), J(22, -56), J(0, -48), J(-24, -56)], 5), LUME, 3)
    t.line([J(6, -53), J(8 + 3 * sin(w), -30)], LUME[2])
    hx, hy = J(3, -126)
    H = lambda q: place(q, hx, hy, 6 + 2 * sin(2 * w))
    t.blob(spline(H([(-17, 20), (-22, 3), (-20, -13), (-5, -25), (11, -21), (19, -8), (18, 8), (12, 20), (-2, 23)]), 6), M[1:], 15, bias=.02)
    t.flat(spline(H([(0, 16), (-4, 1), (2, -12), (10, -13), (16, -5), (15, 7), (9, 17)]), 5), M[0], M[1])
    t.blob(spline(H([(4, 14), (2, 1), (8, -6), (14, -3), (13, 8), (8, 14)]), 5), LUME[1:4], 6, ink=M[0])
    t.line(H([(6, 3), (9, 4)]), M[1])
    for s in (0, 1):
        t.tube([J(-14 + 28 * s, -98), J(-2 + 22 * s, -74), J(20 + 3 * s, -80)], 7.5, 6, M[2:] if s else M[1:5])
    x, y = J(24, -82)
    t.blob(place(ell(5, 4.4, 12), x, y), LUME[1:], 4)
    t.blob([(x - 3, y), (x - 3, y - 19), (x + 3, y - 19), (x + 3, y)], ramp('a08c78 d8c8a8 fff4d8'), 3)
    t.blob([(x - 3, y - 19), (x + .5 * sin(3 * w), y - 32), (x + 3, y - 19)], LUZ[2:], 3, ink=None)
    return kit.menor(t.image(), EK * GENTE)


def sentado(k):
    """Monge à mesa, visto de frente ou de costas para quem olha."""
    t = Tela(110, 170, 55, 132)
    M = MORNA
    m = t.blob(spline([(-10, -78), (-24, -60), (-29, -22), (-31, 0), (-12, 8), (14, 8), (31, 0), (28, -24), (23, -62), (10, -78)], 6), M[1:], 20)
    for x0, x1, c in ((-14, -20, 1), (0, 0, 1), (14, 20, 1), (-8, -11, 5)):
        t.line(spline([(x0, -56), (x1, 2)], 4, False), M[c], m)
    H = lambda q: place(q, 2, -90, (4, -6)[k])
    t.blob(spline(H([(-17, 18), (-21, 2), (-18, -15), (-3, -25), (12, -21), (19, -7), (18, 8), (12, 19), (-2, 22)]), 6), M[1:], 15, bias=.02)
    if k == 0:
        t.flat(spline(H([(-6, 14), (-10, 0), (-4, -12), (5, -14), (13, -6), (13, 6), (6, 16)]), 5), M[0], M[1])
        t.blob(spline(H([(-3, 12), (-5, 0), (2, -7), (9, -3), (9, 7), (4, 13)]), 5), LUME[1:4], 6, ink=M[0])
        t.line(H([(-2, 2), (1, 3)]), M[1])
        t.line(H([(5, 3), (7, 3)]), M[1])
        for s in (-1, 1):
            t.tube([(20 * s, -58), (22 * s, -34), (5 * s, -36)], 7, 5, M[2:])
    else:
        t.line(spline(H([(-2, -24), (1, -4), (-1, 19)]), 5, False), M[1])
    return kit.menor(t.image(), EK * GENTE)


def sinomor(i):
    """O sino-mor do campanário: moldura de madeira velha e um sino do tamanho de uma casa pequena. i: 0 a 8, de um lado ao outro do balanço."""
    a = (i - 4) * 5.5
    t = Tela(360, 420, 180, 340)
    t.blob(place(ell(104, 44), 0, 6), PEDRA[:3], 10)
    R, h, alt = 60, 118, 262
    pe = lambda s: (74 * s, 37 * s)
    for s in (-1, 1):
        x, y = pe(s)
        t.blob([(x - 24, y + 4), (x, y + 16), (x + 24, y + 4), (x + 24, y - 12), (x, y - 24), (x - 24, y - 12)], PEDRA[1:6], 8)
        t.line([(x - 23, y - 12), (x, y - 1), (x + 23, y - 12)], PEDRA[5])

    def poste(s):
        x, y = pe(s)
        for dx, z, r in ((-13, 0, 7), (12, 0, 7), (0, 6, 9)):
            t.tube([(x + dx, y - 8 + z), (x + dx * .35, y - alt + 40)], r, r * .9, LENHO[1:6], smooth=False)
        t.line([(x - 4, y - 4), (x - 3, y - alt + 44)], LENHO[5])
        for v in (.3, .66):
            yy = y - 8 - (alt - 48) * v
            t.blob([(x - 15, yy - 4), (x + 15, yy + 5), (x + 15, yy + 12), (x - 15, yy + 3)], FERRO[2:], 4)
            t.set(x - 9, yy + 2, FERRO[5])
            t.set(x + 9, yy + 7, FERRO[5])
        monte(t, x - 16, y + 8, 20, 9, 5 + s)
    poste(-1)
    ty = -alt + 46
    G = lambda q: place(place(q, 0, 0), 0, ty, a)
    t.tube([tuple(G([(-15, 2)])[0]), tuple(G([(-9, 26)])[0])], 4, 4, FERRO[2:], smooth=False)
    t.tube([tuple(G([(15, 2)])[0]), tuple(G([(9, 26)])[0])], 4, 4, FERRO[2:], smooth=False)
    T = BRONZE[1:]
    b = -a * .5                                                               # o badalo chega atrasado
    bx = place([(0, h - 12), (0, h + 30)], 0, ty + 22, a + b)
    t.tube([tuple(bx[0]), tuple(bx[1])], 5, 6, FERRO[1:5], smooth=False)
    t.blob(place(ell(10, 12, 14), *bx[1]), FERRO[2:], 7)
    q = [(-R, h), (-R * .93, h * .87), (-R * .72, h * .62), (-R * .6, h * .3), (-R * .48, h * .12), (-R * .22, 0), (R * .22, 0), (R * .48, h * .12), (R * .6, h * .3), (R * .72, h * .62), (R * .93, h * .87), (R, h), (R * .6, h + R * .2), (0, h + R * .28), (-R * .6, h + R * .2)]
    H = lambda p: place(p, 0, ty + 22, a)
    m = t.blob(spline(H(q), 6), T, R * .8, bias=-.02)
    for v, w, c in ((.14, .52, 1), (.17, .54, 4), (.24, .59, 1), (.66, .75, 1), (.69, .77, 4), (.76, .82, 1), (.92, .97, 1)):
        t.line(spline(H([(-R * w, h * v), (0, h * v + R * .24), (R * w, h * v)]), 8, False), T[c], m)
    t.line(spline(H([(-R * .46, h * .16), (-R * .54, h * .45), (-R * .8, h * .84)]), 8, False), T[-1], m)
    t.line(spline(H([(-R * .42, h * .18), (-R * .5, h * .45), (-R * .74, h * .82)]), 8, False), T[-2], m)
    for j in range(5):                                                        # rostos de olhos fechados fundidos no bronze
        u = (-.42, -.2, .02, .24, .44)[j]
        cx, cy = R * u, h * .45 + R * .2 * (1 - (u / .5) ** 2)
        t.line(H([(cx - 5, cy + 8), (cx - 6, cy - 5), (cx, cy - 11), (cx + 6, cy - 5), (cx + 5, cy + 8)]), T[1], m)
        t.line(H([(cx - 3, cy - 1), (cx - 1, cy)]), T[0], m)
        t.line(H([(cx + 1, cy), (cx + 3, cy - 1)]), T[0], m)
        t.line(H([(cx - 1, cy + 5), (cx + 1, cy + 5)]), T[0], m)
    for j in range(14):
        p, r = -R * .7 + R * 1.4 * rnd(j, 7), h * (.2 + .7 * rnd(j, 8))
        if rnd(j, 9) > .35:
            e = H([(p, r), (p, r + 6 + 6 * rnd(j, 3))])
            t.line([tuple(e[0]), tuple(e[1])], (70, 132, 114), m)
    t.flat(spline(H([(-R * .8, h + 1), (0, h + R * .2), (R * .8, h + 1), (0, h + R * .24)]), 6), T[0])
    poste(1)
    t.blob([(-98, -alt - 12), (98, -alt + 86), (98, -alt + 66), (0, -alt - 4 + 20), (-98, -alt - 36)], LENHO[1:6], 10)
    t.line([(-96, -alt - 34), (96, -alt + 65)], LENHO[5])
    for x in (-60, -20, 26, 70):
        t.line([(x, -alt + x * .5 - 6), (x + 14, -alt + x * .5 + 3)], LENHO[1])
    sincelos(t, (-94, -alt - 10), (94, -alt + 86), 12, 3, 20)
    neve(t, [(-98, -alt - 38), (-40, -alt - 9), (30, -alt + 26), (98, -alt + 63)], 9, desce=7, seed=3)
    return kit.menor(t.image(), EK)


def sinocai(k):
    """Sino que despenca do teto: 0 inteiro; 1 a 4 amassando e rachando no chão; 5 os cacos."""
    t = Tela(150, 170, 75, 120)
    T = BRONZE[1:]
    if k == 5:
        for i in range(9):
            x, y = -44 + 88 * rnd(i, 3), -2 + 20 * (rnd(i, 4) - .4)
            w, c = 7 + 9 * rnd(i, 5), 4 + 12 * rnd(i, 6)
            t.blob([(x - w, y + 3), (x - w * .5, y - c), (x + w * .6, y - c * .6), (x + w, y + 4), (x, y + 8)], T, 6)
        return kit.menor(t.image(), EK)
    am = (0, 1, .55, .8, .7)[k]
    R, h = 31 + 8 * am * (k == 1) + 3 * (k > 1), 66 - 17 * am * (k == 1) - 4 * (k > 1)
    t.tube([(-7, -h - 2), (0, -h - 12), (7, -h - 2)], 3.6, 3.6, FERRO[2:])
    _sino(t, 0, 0, R, h, T)
    if k:
        t.line([(6, -h * .9), (0, -h * .66), (9, -h * .46), (3, -h * .2), (8, 2)], INK)
        t.line([(9, -h * .46), (18, -h * .36), (15, -h * .2)], INK)
    if k > 2:
        t.line([(-14, -h * .8), (-19, -h * .5), (-11, -h * .3), (-17, 0)], INK)
    return kit.menor(t.image(), EK)


def sinogrande(k):
    """O sino do Dobre Mudo, que cobre a Aurora inteira: 0 inteiro, 1 rachando, 2 quase partido."""
    t = Tela(210, 240, 105, 196)
    T = BRONZE[1:]
    R, h = 66, 136
    t.tube([(-13, -h - 2), (-9, -h - 19), (9, -h - 19), (13, -h - 2)], 5, 5, FERRO[2:])
    _sino(t, 0, 0, R, h, T)
    for j in range(5):
        u = (-.5, -.26, 0, .26, .5)[j]
        cx, cy = R * u, -h * .5 + R * .2 * (1 - (u / .6) ** 2)
        t.line(spline([(cx - 7, cy + 13), (cx - 8, cy - 5), (cx, cy - 15), (cx + 8, cy - 5), (cx + 7, cy + 13)], 6, False), T[1])
        t.line([(cx - 5, cy - 1), (cx - 2, cy + 1)], T[0])
        t.line([(cx + 2, cy + 1), (cx + 5, cy - 1)], T[0])
        t.line([(cx - 2, cy + 7), (cx + 2, cy + 7)], T[0])
    if k:
        L = ramp('ffe8b0')[0]
        for n, q in enumerate(([(10, -h * .93), (2, -h * .7), (15, -h * .5), (4, -h * .26), (14, -h * .1), (8, 6)], [(15, -h * .5), (32, -h * .42), (28, -h * .2)], [(-18, -h * .84), (-27, -h * .55), (-15, -h * .34), (-30, -h * .08)], [(-27, -h * .55), (-42, -h * .4)])):
            if n < (2, 4)[k - 1]:
                t.line([(x + 1, y) for x, y in q], INK)
                t.line(q, L)
    return kit.menor(t.image(), EK)


def selogelo(k):
    """Selo do portão: um disco de bronze no chão tomado por agulhas de gelo. 0 inteiro, 1 a 3 partindo-se, 4 só o disco, que volta a brilhar."""
    t = Tela(170, 150, 85, 104)
    t.blob(place(ell(46, 22, 26), 0, 4), PEDRA[:4], 6)
    t.blob(place(ell(40, 19, 26), 0, 0), PEDRA[2:], 5)
    t.blob(place(ell(32, 15, 24), 0, -1), BRONZE[1:6], 4)
    t.blob(place(ell(22, 10, 24), 0, -1), BRONZE[2:] if k == 4 else BRONZE[1:5], 3)
    for i in range(8):
        x, y = cos(i * pi / 4) * 27, sin(i * pi / 4) * 12.6 - 1
        t.set(x, y, BRONZE[-1] if k == 4 else BRONZE[4])
    t.line([(-6, 2), (-7, -3), (0, -7), (7, -3), (6, 2)], BRONZE[-1] if k == 4 else BRONZE[4])
    t.line([(-8, 3), (8, 3)], BRONZE[-1] if k == 4 else BRONZE[4])
    if k < 4:
        L = [(-22, -4, 9, 34, -16), (20, -5, 9, 38, 14), (-8, -8, 11, 60, -5), (9, -6, 11, 52, 7), (-28, 4, 8, 22, -26), (27, 5, 8, 24, 24), (-12, 8, 9, 34, -10), (12, 9, 8, 30, 12), (0, 11, 10, 42, 1)]
        f = (1, .82, .55, .3)[k]
        for i, (x, y, w, h, a) in enumerate(L):
            if k and rnd(i, k, 5) < .16 * k:
                continue
            cristal(t, x * (1 + .06 * k), y, w, h * f * (1 - .12 * k * rnd(i, 3)), a * (1 + .3 * k), i)
        if k == 0:
            monte(t, -24, 12, 14, 6, 2)
            monte(t, 26, 13, 12, 5, 6)
    return kit.menor(t.image(), EK)


def trompa(k):
    """Trompa de pedra: engole o som de um lado e o leva pelo chão. 0 a boca para a esquerda da tela, 1 para a direita."""
    t = Tela(190, 200, 95, 158)
    s = (-1, 1)[k]
    t.blob(place(ell(44, 20), 0, 4), PEDRA[:3], 8)
    t.blob([(-26, 4), (-20, -26), (20, -26), (26, 4), (0, 16)], PEDRA[1:6], 12)
    t.line([(-19, -25), (0, -18), (19, -25)], PEDRA[5])
    c = spline([(-14 * s, -14), (-30 * s, -44), (-20 * s, -84), (10 * s, -98), (34 * s, -92)], 8, False)
    t.tube([tuple(p) for p in c], 9, 21, PEDRA[1:], smooth=False)
    for u in (.24, .5, .74):
        p = c[int(u * (len(c) - 1))]
        w = 12 + 10 * u
        t.line(spline([(p[0] - w * .8, p[1] - w * .5), (p[0], p[1] + 2), (p[0] + w * .6, p[1] + w * .7)], 5, False), PEDRA[1])
        t.line(spline([(p[0] - w * .8 - 1, p[1] - w * .5 - 2), (p[0] - 1, p[1]), (p[0] + w * .6 - 1, p[1] + w * .7 - 2)], 5, False), PEDRA[5])
    m = t.blob(place(ell(17, 30, 28), 40 * s, -92, 6 * s), BRONZE[1:], 7)
    t.flat(place(ell(12, 24, 26), 43 * s, -91, 6 * s), INK, BRONZE[1])
    t.flat(place(ell(7, 16, 20), 45 * s, -88, 6 * s), (20, 40, 72))
    neve(t, [(-28 * s, -96), (-6 * s, -114), (22 * s, -118)][::s], 6, desce=5, seed=k)
    monte(t, -24, 8, 18, 8, k + 1)
    monte(t, 22, 10, 14, 6, k + 4)
    return kit.menor(t.image(), EK)


def trabalho(j):
    f, a, ax, ay = j
    e = EK * GENTE if f in ('monge', 'sentado') else EK
    return (globals()[f](*a), round(ax * e), round(ay * e))


def lista():
    n = lambda f, k, ax, ay: [(f, (i,), ax, ay) for i in range(k)]
    um = lambda f, ax, ay: [(f, (), ax, ay)]
    return dict(pilar=n('pilar', 4, 85, 284), penitente=n('penitente', 3, 75, 194), sinoirmao=n('sinoirmao', 3, 105, 244), sinotempo=n('sinotempo', 2, 60, 152),
                mesa=[('mesa', (a, k), 165, 140) for a in (0, 1) for k in (0, 1)], entulho=um('entulho', 85, 92), arvore=um('arvore', 125, 252), portavelha=um('portavelha', 75, 176), atril=n('atril', 3, 55, 158), relogio=n('relogio', 2, 65, 286),
                sinomor=n('sinomor', 9, 180, 340), sinocai=n('sinocai', 6, 75, 120), sinogrande=n('sinogrande', 3, 105, 196), selogelo=n('selogelo', 5, 85, 104), trompa=n('trompa', 2, 95, 158),
                monge=n('monge', 12, 58, 196), sentado=n('sentado', 2, 55, 132))


if __name__ == '__main__':
    A.lista, A.trabalho = lista, trabalho
    A.main('mosteiro.png', 'abbey-atlas.js', 'AuroraAbbeyAtlas', 'peças do Mosteiro do Silêncio', 'mosteiro.py')

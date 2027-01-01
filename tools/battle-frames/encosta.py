# Peças da encosta da Montanha do Silêncio (Capítulo IV): cortinas de gelo, blocos do lago, lampiões de corda, rodas d'água e vagonete.
# Mesmas rampas de nevada.py; as chamas, as cordas e as grades são desenhadas ao vivo por slope-art.js.
#   python encosta.py            → dist/isometrico/assets/encosta.png e dist/isometrico/slope-atlas.js
#   python encosta.py prova.png  → folha de prova
import nevada as N
from nevada import *

BRONZE = ramp('1c100e 40241a 6e4426 a06c36 cc9c54 f0d490')


def cristal(t, x, y, w, h, a, seed, T=None):
    """Lâmina de gelo em pé, com duas faces e brilho na quina."""
    T = T or GELO
    p = place([(-w, 0), (-w * .86, -h * .72), (-w * .2, -h), (w * .5, -h * .8), (w, 0), (0, w * .4)], x, y, a)
    m = t.blob(p, T[1:5], w * 1.1, bias=-.03, ink=GELO[0])
    q = place([(-w * .1, w * .3), (-w * .2, -h), (w * .5, -h * .8), (w, 0)], x, y, a)
    t.put(t.mask(q) & m, T[1])
    t.line(place([(-w * .1, 0), (-w * .2, -h + 3)], x, y, a), T[4], m)
    t.line(place([(-w * .66, -h * .14), (-w * .6, -h * .6)], x, y, a), T[5], m)
    for i in range(3):
        u, v = place([((rnd(i, seed) - .3) * w * .8, -h * (.2 + .5 * rnd(i, seed, 2)))], x, y, a)[0]
        t.dots([(u, v), (u + 1, v), (u, v + 1)] if m[int(v + t.oy), int(u + t.ox)] else [], T[3 + i % 2])


def cortina(k):
    """Gelo que fecha uma passagem. 0: porta norte (a linha desce para a direita); 1: portas leste e oeste."""
    t = Tela(240, 260, 120, 190)
    s = 1 if k == 0 else -1
    L = [(-50, 62, 11, -4), (-31, 86, 14, 3), (-9, 104, 17, -2), (15, 92, 15, 4), (36, 74, 13, -3), (53, 50, 10, 5)]
    for j, (x, h, w, a) in enumerate(sorted(L, key=lambda q: s * q[0])):
        cristal(t, x * 1.05, s * x * .5 - 6, w * .8, h * .8, a * 1.6 + 5, j + 9)
    for j, (x, h, w, a) in enumerate(sorted(L, key=lambda q: s * q[0])):
        cristal(t, x * .96 + 6, s * x * .48 + 5, w, h * (.62 if j % 2 else .8), a, j)
    for j, x in enumerate((-46, -16, 16, 44)):
        monte(t, x, s * x * .5 + 13, 23, 11, j + k)
    return kit.menor(t.image(), EK)


def bloco():
    """Bloco serrado do lago: cubo de gelo com neve em cima e uma luz presa dentro."""
    t = Tela(170, 190, 85, 122)
    a, z = 16, 31
    A_, B_, C_, D_ = I(-a, -a), I(a, -a), I(a, a), I(-a, a)
    up = lambda q: (q[0], q[1] - z / EK)

    def face(seed, tom):
        def fn(s, r, x, y):
            k = 2.7 + tom + 1.1 * sin(s * .13 + sin(r * .11 + seed) * 2) - r * .016
            if abs(sin((s + r * .8) * .07 + seed)) < .05:
                return GELO[5]
            if s < 2.4 or r < 2.4:
                return GELO[4]
            d = np.hypot(s - 28, r - 30)
            if d < 15:
                k = 3.6 + tom * .4 if d > 9 else 4.6 + tom * .3
            return GELO[int(cl(k, 0, 5))]
        return fn
    quad(t, up(D_), np.subtract(C_, D_), (0, z / EK), face(1, .1))
    quad(t, up(C_), np.subtract(B_, C_), (0, z / EK), face(4, -.9))
    quad(t, up(D_), np.subtract(C_, D_), np.subtract(A_, D_), lambda s, r, x, y: NEVE[4 if rnd(x // 3, y // 2) > .3 else 5] if 5 < s < 49 and 5 < r < 49 else GELO[4])
    neve(t, [tuple(up(D_)), tuple((np.add(up(D_), up(C_)) / 2)), tuple(up(C_))], 5, desce=7, seed=3)
    neve(t, [tuple(up(C_)), tuple((np.add(up(B_), up(C_)) / 2)), tuple(up(B_))], 5, desce=6, seed=5, bias=-.04)
    return kit.menor(t.image(), EK)


INCLINA = (-26, -18, -10, 0, 10, 18, 26)                       # graus do balanço, quadro a quadro


def lampiao(k, n=3):
    """Mastro com lampião de papel; a corda passa pela argola do alto. n: posição do balanço (3 é parado)."""
    t = Tela(130, 290, 56, 250)
    G = lambda pts: place([(x - 25, y + 182) for x, y in pts], 25, -182, INCLINA[n])   # o lampião gira preso ao gancho
    monte(t, 0, 6, 30, 11, 5)
    t.blob([(-13, 5), (-11, -12), (11, -12), (13, 5), (0, 12)], PEDRA[1:6], 8)
    t.tube([(0, 0), (1, -90), (0, -196)], 5, 3.8, MADEIRA[1:6], smooth=False)
    for y in (-60, -118):
        t.tube([(-5, y), (5, y + 1)], 2.4, 2.4, PANO[1:4], smooth=False)
    t.tube([(-2, -176), (14, -188), (26, -183)], 3, 2.2, MADEIRA[2:], smooth=False)
    t.line(G([(25, -182), (25, -172)]), FERRO[4])
    T = LUZ if k else ramp('16203a 24345a 3a5078 58749a 7c98b4')
    t.blob(G(spline([(12, -168), (25, -173), (38, -168), (43, -148), (38, -126), (25, -121), (12, -126), (7, -148)], 5)), T[1:] if k else T, 15, bias=.06)
    for y in (-160, -148, -136):
        r = 17 - abs(y + 148) * .28
        t.line(G([(25 - r, y - 1), (25, y + 2), (25 + r, y - 1)]), T[1])
    if k:
        t.flat(G(ell(5, 8, 14) + np.array([25, -146])), LUZ[4])
    for y in (-172, -121):
        t.blob(G([(15, y - 3), (35, y - 3), (33, y + 3), (17, y + 3)]), FERRO[1:5], 3)
    for i in range(3):                                        # a franja atrasa em relação ao papel
        t.line(G([(23 + i * 2, -118), (22 + i * 3 - INCLINA[n] * .16, -106)]), PANO[2 + i % 2])
    neve(t, [(-7, -196), (0, -202), (8, -196)], 5, desce=3, seed=1)
    if n == 3:
        neve(t, [(10, -176), (25, -181), (39, -175)], 5, desce=4, seed=k + 3)
    t.blob(place(ell(4, 4, 12), 0, -184), BRONZE[2:], 3)
    return kit.menor(t.image(), EK)


def alavanca(k):
    t = Tela(150, 150, 75, 112)
    monte(t, 0, 8, 38, 11, 2)
    t.blob([(-25, 2), (-22, -18), (0, -28), (22, -18), (25, 2), (0, 14)], PEDRA[1:6], 12)
    t.flat([(-13, -14), (0, -20), (13, -14), (0, -7)], INK, PEDRA[4])
    a = (-128, -52)[k]
    p = place([(0, 0), (52, 0)], 0, -14, a)
    t.tube([tuple(q) for q in p], 3.4, 3, FERRO[2:], smooth=False)
    t.blob(place(ell(7, 7, 14), *p[1]), BRONZE[1:], 6)
    neve(t, [(-23, -17), (-12, -23)], 5, desce=5, seed=4)
    return kit.menor(t.image(), EK)


def roda(k, i):
    """Roda d'água em pé, no sentido da calha (eixo x do mundo). k: 0 ferro, 1 bronze; i: um oitavo de passo entre pás."""
    t = Tela(210, 220, 105, 130)
    T = (FERRO[1:], BRONZE)[k]
    R_, zc = 30, 25
    prof = 7
    P = lambda a, r, y: I(cos(a) * r, y, zc + sin(a) * r)
    for x in (-9, 9):                                                 # cavalete de trás
        t.tube([I(x * 2.2, -prof - 4, 0), I(0, -prof - 4, zc + 3)], 4, 3, MADEIRA[1:5], smooth=False)
    circ = np.linspace(0, 2 * pi, 40, endpoint=False)

    def aro(y, r0, r1, tons):
        m = t.mask([P(a, r0, y) for a in circ]) & ~t.mask([P(a, r1, y) for a in circ])
        t.ink(m)
        yy, xx = np.nonzero(m)
        for q, p in zip(yy, xx):
            t.rgb[q, p] = tons[int(cl(2.6 - (q - t.oy + zc / EK) * .035 - (p - t.ox) * .012 + (rnd(p // 3, q // 3) > .8), 0, len(tons) - 1))]
        t.a |= m
    aro(-prof, R_, R_ - 6, T)
    ph = i / 8 * 2 * pi / 8
    for j in range(8):
        a = ph + j * 2 * pi / 8
        t.tube([P(a, 3, -prof), P(a, R_ - 5, -prof)], 2, 2, MADEIRA[1:5], smooth=False)
    for j in range(8):                                                # pás, com crosta de gelo
        a = ph + j * 2 * pi / 8
        t.blob([P(a, R_ - 9, -prof), P(a, R_ + 5, -prof), P(a, R_ + 5, prof), P(a, R_ - 9, prof)], MADEIRA[2:6], 6)
        t.line([P(a, R_ + 5, -prof), P(a, R_ + 5, prof)], GELO[4])
    for j in range(8):
        a = ph + j * 2 * pi / 8
        t.tube([P(a, 3, prof), P(a, R_ - 5, prof)], 2.4, 2.4, MADEIRA[2:6], smooth=False)
    aro(prof, R_, R_ - 6, T)
    t.tube([I(0, -prof - 6, zc), I(0, prof + 8, zc)], 4, 4, T[1:], smooth=False)
    for x in (-9, 9):
        t.tube([I(x * 2.2, prof + 5, 0), I(0, prof + 5, zc + 3)], 4.4, 3.4, MADEIRA[2:6], smooth=False)
    t.blob(place(ell(6, 6, 14), *I(0, prof + 8, zc)), T[1:], 5)
    for x in (-20, 20):
        monte(t, *I(x, prof + 6, 0), 15, 7, x + 30)
    return kit.menor(t.image(), EK)


def vagonete():
    """Vagonete de minério: em vez de carvão, blocos com lembranças."""
    t = Tela(200, 180, 100, 122)
    a, b, z = 21, 13, 19
    for x in (-13, 13):
        c = I(x, b + 1, 4)
        t.blob(place(ell(8, 9, 16), *c), FERRO[1:], 5)
        t.dots([c], FERRO[5])
    up = lambda q, h: (q[0], q[1] - h / EK)
    D_, C_, B_ = I(-a, b, 5), I(a, b, 5), I(a, -b, 5)
    A_ = I(-a, -b, 5)
    t.flat([up(A_, z), up(B_, z), up(C_, z), up(D_, z)], (10, 12, 22), INK)
    for j, (x, y, h) in enumerate(((-9, -3, 40), (7, -4, 46), (-1, 5, 36), (13, 5, 30))):
        cristal(t, *I(x, y, z + 2), 13, h, (j - 1.5) * 9, j + 20)
    chapa = lambda seed, tom: lambda s, r, x, y: FERRO[1] if s % 22 < 1.5 or r < 3 and tom < 0 else FERRO[int(cl(2.6 + tom + (rnd(x // 3, y // 3, seed) > .8) - (r > 24) + (r < 4) * 1.4, 0, 5))]
    quad(t, up(D_, z), np.subtract(C_, D_), (0, z / EK), chapa(1, .6))
    quad(t, up(C_, z), np.subtract(B_, C_), (0, z / EK), chapa(2, -.5))
    neve(t, [tuple(up(D_, z)), tuple(up(C_, z))], 4, desce=5, seed=6)
    neve(t, [tuple(up(C_, z)), tuple(up(B_, z))], 4, desce=4, seed=7)
    monte(t, *I(-a, b + 5, 0), 22, 9, 3)
    monte(t, *I(a + 4, 2, 0), 20, 9, 4)
    return kit.menor(t.image(), EK)


def biruta():
    """Mastro da biruta; o pano que mostra o vento é vivo."""
    t = Tela(90, 230, 45, 196)
    monte(t, 0, 7, 24, 9, 6)
    t.tube([(0, 4), (-1, -80), (1, -150)], 4.6, 3.2, MADEIRA[1:6], smooth=False)
    for i in range(3):
        t.blob([(-10 + i * 7, 3), (-13 + i * 9, -12), (-5 + i * 7, -14), (-2 + i * 6, 4)], PEDRA[2:6], 5)
    t.blob(place(ell(5, 5, 12), 1, -152), BRONZE[2:], 4)
    neve(t, [(-4, -156), (1, -160), (6, -156)], 4, desce=2, seed=2)
    return kit.menor(t.image(), EK)


def trabalho(j):
    f, a, ax, ay = j
    return (globals()[f](*a), round(ax * EK), round(ay * EK))


def lista():
    n = lambda f, k, ax, ay: [(f, (i,), ax, ay) for i in range(k)]
    um = lambda f, ax, ay: [(f, (), ax, ay)]
    return dict(cortina=n('cortina', 2, 120, 190), bloco=um('bloco', 85, 122), lampiao=[('lampiao', (k, i), 56, 250) for k in range(2) for i in range(7)], alavanca=n('alavanca', 2, 75, 112),
                roda=[('roda', (k, i), 105, 130) for k in range(2) for i in range(8)], vagonete=um('vagonete', 100, 122), biruta=um('biruta', 45, 196))


if __name__ == '__main__':
    A.lista, A.trabalho = lista, trabalho
    A.main('encosta.png', 'slope-atlas.js', 'AuroraSlopeAtlas', 'peças da encosta', 'encosta.py')

# Peças das minas da Montanha do Silêncio (Capítulo IV): estalagmites, cristais, escoras, a laje que pesa e a neve do buraco por onde a
# Aurora caiu. Mesmas rampas de nevada.py; a água, as placas de gelo e as luzes presas nas paredes são vivas (mine-art.js).
#   python mina.py            → dist/isometrico/assets/mina.png e dist/isometrico/mine-atlas.js
#   python mina.py prova.png  → folha de prova
import nevada as N
from nevada import *
from encosta import cristal, BRONZE

ROCHA = ramp('0a0d1a 141a2e 212a44 34405e 4e5e7c 7482a0 a4b0c6')
VIOLETA = ramp('1a1440 34266e 5a46a8 8c78dc c4b4fa f4eeff')


def estalagmite(k):
    """Pedra que cresceu gota a gota, com a ponta lustrada de gelo."""
    t = Tela(170, 230, 85, 184)
    base, L = [([(-20, 2, 74, 15, -5), (17, 5, 92, 18, 4), (-2, 11, 58, 13, -1)], 46), ([(-12, 2, 48, 12, -7), (9, 7, 62, 14, 4)], 32), ([(-7, 2, 24, 8, -9), (8, 5, 33, 9, 8)], 22)][k]
    t.blob(place(ell(L, L * .4), 0, 5), ROCHA[:4], 12)
    for j, (x, y, h, w, a) in enumerate(base):
        q = [(-w, 0)]
        n = 5
        for i in range(1, n):
            u = i / n
            q += [(-w * (1 - u) ** .8 - 1.5 * rnd(i, j, k), -h * u + 3), (-w * (1 - u) ** .8 + 2.5, -h * u)]
        q += [(-1.6, -h), (1.6, -h)]
        for i in range(n - 1, 0, -1):
            u = i / n
            q += [(w * (1 - u) ** .8 - 2.5, -h * u), (w * (1 - u) ** .8 + 1.5 * rnd(i, j, k, 2), -h * u + 3)]
        q += [(w, 0), (w * .4, w * .42), (-w * .4, w * .42)]
        m = t.blob(place(q, x, y, a), ROCHA[1:6], w, bias=-.04)
        t.put(t.mask(place([(0, -h), (w * .9, -h * .15), (w, 0), (w * .3, 6), (w * .16, -h * .3)], x, y, a)) & m, ROCHA[1])
        for i in range(1, n):                                   # degraus de cada gota
            u = i / n
            r = w * (1 - u) ** .8
            t.line(place([(-r, -h * u + 2), (0, -h * u + 5), (r, -h * u + 2)], x, y, a), ROCHA[0], m)
            t.line(place([(-r + 2, -h * u + 3), (-r * .3, -h * u + 5)], x, y, a), ROCHA[5], m)
        t.blob(place([(-w * .36, -h * .62), (-1, -h - 2), (1, -h - 2), (w * .36, -h * .62), (0, -h * .56)], x, y, a), GELO[1:5], 5, ink=GELO[0])
        t.line(place([(-1, -h * .68), (-1, -h)], x, y, a), GELO[5])
    for i in range(5 - k):
        x = -L * .9 + i * L * .44
        t.blob(place(ell(5 + 3 * rnd(i, k), 3.4, 12), x, 12 - abs(x) * .12), ROCHA[1:5], 4)
    return kit.menor(t.image(), EK)


def cristais(k):
    """Cristal de gelo com uma luz violeta no pé: é ali que a montanha guarda o que ouviu."""
    t = Tela(180, 200, 90, 156)
    F = [[(-24, 0, 12, 56, -24), (20, -2, 13, 66, 20), (-4, 2, 16, 88, -4), (12, 8, 10, 44, 11), (-14, 9, 9, 36, -13)], [(-13, 0, 10, 42, -20), (11, 0, 11, 54, 12), (0, 7, 8, 32, -3)], [(-7, 0, 7, 24, -18), (7, 3, 8, 30, 14)]][k]
    r = (44, 30, 20)[k]
    t.blob(place(ell(r, r * .4), 0, 5), ROCHA[:4], 10)
    for j, (x, y, w, h, a) in enumerate(F):
        cristal(t, x, y, w, h, a, j + k * 5, GELO if j % 3 else VIOLETA)
    for i in range(5):
        x = -r * .8 + i * r * .4
        t.blob(place(ell(4 + 2 * rnd(i, k), 3, 10), x, 11 - abs(x) * .14), ROCHA[1:5], 4)
    return kit.menor(t.image(), EK)


def escora():
    """Escora de mina: madeira velha, cunha e um lampião que ainda queima."""
    t = Tela(130, 250, 56, 214)
    t.blob(place(ell(24, 9), 0, 5), ROCHA[1:4], 6)
    t.tube([(0, 6), (1, -80), (0, -168)], 8, 7, MADEIRA[1:6], smooth=False)
    t.line([(-3, 0), (-2, -160)], MADEIRA[5])
    t.line([(3, 2), (4, -120)], MADEIRA[1])
    for y in (-24, -128):
        t.blob([(-10, y - 4), (10, y - 4), (10, y + 4), (-10, y + 4)], FERRO[1:5], 3)
    t.blob([(-34, -178), (34, -178), (34, -164), (-34, -164)], MADEIRA[1:6], 5)
    t.tube([(-26, -166), (-4, -132)], 4.6, 4.6, MADEIRA[1:5], smooth=False)
    t.line([(24, -164), (24, -150)], FERRO[4])
    t.flat([(15, -148), (33, -148), (35, -126), (13, -126)], LUZ[1], INK)
    t.flat([(18, -145), (30, -145), (31, -129), (17, -129)], LUZ[2])
    t.flat(place(ell(3.6, 6.2, 14), 24, -136), LUZ[4])
    t.blob([(11, -148), (24, -156), (37, -148)], FERRO[1:5], 4)
    t.blob([(12, -127), (36, -127), (33, -122), (15, -122)], FERRO[1:5], 3)
    sincelos(t, (-32, -163), (10, -163), 6, 2, 14)
    return kit.menor(t.image(), EK)


def laje(k):
    """Placa de pedra solta no chão. k: 0 no alto, 1 afundada pelo peso."""
    t = Tela(170, 130, 85, 60)
    a, z = 20, 5 - 4 * k
    A_, B_, C_, D_ = I(-a - 4, -a - 4), I(a + 4, -a - 4), I(a + 4, a + 4), I(-a - 4, a + 4)
    t.flat([A_, B_, C_, D_], ROCHA[0], ROCHA[4])
    up = lambda q: (q[0], q[1] - z / EK)
    P = [I(-a, -a), I(a, -a), I(a, a), I(-a, a)]
    lado = lambda tom: lambda s, r, x, y: ROCHA[int(cl(1.6 + tom + (rnd(x // 3, y // 2) > .8), 0, 6))]
    if z > 1:
        quad(t, up(P[3]), np.subtract(P[2], P[3]), (0, z / EK), lado(.6))
        quad(t, up(P[2]), np.subtract(P[1], P[2]), (0, z / EK), lado(-.5))

    def topo(s, r, x, y):
        s, r = s * 40 / 71, r * 40 / 71
        c = 3.2 - .5 * k + (rnd(x // 3, y // 2, 4) - .5) * .9
        b = min(s, r, 40 - s, 40 - r)
        d = math.hypot(s - 20, r - 20)
        if b < 1.4:
            return ROCHA[5 - k]
        if 4 < b < 5.4:
            return ROCHA[1]
        if abs(d - 11) < .9 or (d < 11 and min(abs(s - 20), abs(r - 20)) < .8):
            return GELO[3 + k]
        return ROCHA[int(cl(c, 0, 6))]
    quad(t, up(P[3]), np.subtract(P[2], P[3]), np.subtract(P[0], P[3]), topo)
    return kit.menor(t.image(), EK)


def nevecaida():
    """Neve e lâminas que despencaram junto com a Aurora: foi isso que amorteceu a queda."""
    t = Tela(240, 170, 120, 100)
    for i in range(6):
        a = -150 + i * 58
        x, y = 74 * cos(math.radians(a)), 30 * sin(math.radians(a))
        cristal(t, x, y + 6, 8 + 3 * rnd(i, 1), 20 + 14 * rnd(i, 2), (rnd(i, 3) - .5) * 90, i)
    for x, y, w, h in ((0, 0, 86, 24), (-28, 12, 56, 17), (34, 14, 50, 15), (4, 26, 64, 12)):
        monte(t, x, y + 6, w, h, x + 60)
    t.blob(spline([(-34, 6), (-14, -4), (16, -5), (38, 5), (18, 14), (-16, 15)], 5), NEVE[1:4], 9, ink=None)
    return kit.menor(t.image(), EK)


def carro(k):
    """Vagonetes da galeria. 0: carregado de pedra; 1 e 2: o coberto, com vidro, que leva a chama (apagado e aceso)."""
    t = Tela(200, 200, 100, 140)
    a, b, z = 21, 13, 17
    for x in (-13, 13):
        c = I(x, b + 1, 4)
        t.blob(place(ell(8, 9, 16), *c), FERRO[1:], 5)
        t.dots([c], FERRO[5])
    up = lambda q, h: (q[0], q[1] - h / EK)
    A_, B_, C_, D_ = I(-a, -b, 5), I(a, -b, 5), I(a, b, 5), I(-a, b, 5)
    t.flat([up(A_, z), up(B_, z), up(C_, z), up(D_, z)], (10, 12, 22), INK)
    if k == 0:
        for j, (x, y, r) in enumerate(((-11, -5, 13), (8, -6, 14), (-3, 0, 15), (13, 3, 11), (-13, 6, 11), (2, 8, 11), (1, -1, 9))):
            X, Y = I(x, y, z + (4 if j < 6 else 13))
            q = [(cos(u * 6.283 / 7) * r * (.8 + .4 * rnd(j, u)), sin(u * 6.283 / 7) * r * .72 * (.8 + .4 * rnd(j, u, 2))) for u in range(7)]
            m = t.blob(place(q, X, Y, j * 40), ROCHA[1:6], r * .7)
            t.line(place([(-r * .5, -r * .3), (0, -r * .55), (r * .4, -r * .35)], X, Y), ROCHA[6], m)
    chapa = lambda seed, tom: lambda s, r, x, y: FERRO[1] if s % 22 < 1.5 or r < 3 and tom < 0 else FERRO[int(cl(2.6 + tom + (rnd(x // 3, y // 3, seed) > .8) - (r > 20) + (r < 4) * 1.4, 0, 5))]
    quad(t, up(D_, z), np.subtract(C_, D_), (0, z / EK), chapa(1, .6))
    quad(t, up(C_, z), np.subtract(B_, C_), (0, z / EK), chapa(2, -.5))
    if k:                                                       # caixa de vidro com telhado de cobre
        h, i = 24, 3
        P = [I(-a + i, -b + i, 5 + z), I(a - i, -b + i, 5 + z), I(a - i, b - i, 5 + z), I(-a + i, b - i, 5 + z)]
        v = LUZ if k == 2 else GELO
        t.flat([up(P[3], h), up(P[2], h), P[2], P[3]], v[2] if k == 2 else v[0], INK)
        t.flat([up(P[2], h), up(P[1], h), P[1], P[2]], v[1] if k == 2 else v[0], INK)
        if k == 2:
            X, Y = (P[3][0] + P[2][0]) / 2, (P[3][1] + P[2][1]) / 2
            t.blob([(X - 9, Y - 4), (X - 10, Y - 16), (X - 2, Y - 36), (X + 3, Y - 24), (X + 9, Y - 14), (X + 8, Y - 4)], LUZ[2:], 6, ink=None)
            t.flat(place(ell(3.4, 7), X, Y - 11), LUZ[-1])
        for u in (0, .5, 1):
            q = P[3] + (P[2] - P[3]) * u if hasattr(P[3], 'dtype') else tuple(np.add(P[3], np.subtract(P[2], P[3]) * u))
            t.line([tuple(q), tuple(up(q, h))], BRONZE[3])
            q = tuple(np.add(P[2], np.subtract(P[1], P[2]) * u))
            t.line([q, tuple(up(q, h))], BRONZE[2])
        e = 5
        T = [I(-a - e + i, -b - e + i, 5 + z + h), I(a + e - i, -b - e + i, 5 + z + h), I(a + e - i, b + e - i, 5 + z + h), I(-a - e + i, b + e - i, 5 + z + h)]
        c = up(I(0, 0, 5 + z + h), 11)
        t.flat([T[0], T[1], c], BRONZE[1], INK)
        t.flat([T[0], T[3], c], BRONZE[4], INK)
        t.blob([T[3], T[2], c], BRONZE[2:6], 7)
        t.blob([T[2], T[1], c], BRONZE[1:4], 7)
        t.blob(place(ell(4, 4, 10), c[0], c[1] - 3), BRONZE[3:], 3)
    return kit.menor(t.image(), EK)


def sino(k):
    """Cristal que canta: cinco tamanhos, um para cada nota, com um anel de bronze no pé."""
    h, w = ((92, 17), (78, 16), (66, 15), (54, 14), (43, 13))[k]
    t = Tela(130, 190, 65, 150)
    t.blob(place(ell(24, 11, 20), 0, 4), ROCHA[1:5], 8)
    for i in range(6):
        u = i * 1.047 + .3
        t.blob(place(ell(5, 4, 10), cos(u) * 20, 5 + sin(u) * 9), ROCHA[1:6], 3)
    cristal(t, 0, 2, w, h, (-3, 4, 0, -4, 3)[k], k + 30, VIOLETA)
    t.line([(-w * .35, -h * .25), (-w * .2, -h * .75)], VIOLETA[5])
    m = t.blob(place(ell(w * .82, 6, 20), 0, -3), BRONZE[2:], 4)
    t.line([(-w * .6, -4), (0, -1), (w * .6, -4)], BRONZE[5], m)
    return kit.menor(t.image(), EK)


def ouvido():
    """A pedra do meio: redonda, furada como um búzio, de onde a montanha canta."""
    t = Tela(170, 180, 85, 140)
    t.blob(place(ell(42, 17, 24), 0, 4), ROCHA[1:4], 10)
    m = t.blob(spline([(-34, 2), (-38, -30), (-24, -66), (4, -78), (30, -62), (38, -28), (32, 4), (0, 14)], 5), ROCHA[1:6], 24)
    for j in range(5):                                          # espiral entalhada
        r = 27 - j * 5
        t.line([(cos(u * .33 + j) * r - 3, -34 + sin(u * .33 + j) * r * 1.05) for u in range(17)], ROCHA[0], m)
        t.line([(cos(u * .33 + j) * r - 2, -33 + sin(u * .33 + j) * r * 1.05) for u in range(17)], ROCHA[5], m)
    t.blob(place(ell(9, 11, 16), -3, -34), VIOLETA[:3], 5)
    t.flat(place(ell(4, 6, 12), -3, -34), VIOLETA[3])
    neve(t, [(-22, -66), (4, -78), (28, -62)], 5, desce=5, seed=3)
    return kit.menor(t.image(), EK)


def vela():
    """Vela acesa sobre uma lasca de gelo que boia: ninguém sabe quem a pôs ali."""
    t = Tela(110, 110, 55, 74)
    t.blob([(-26, 0), (-10, -10), (14, -9), (27, 1), (12, 11), (-14, 10)], GELO[1:6], 7)
    t.line([(-22, 0), (-8, -7), (12, -7)], GELO[5])
    for x, h, w in ((0, 26, 5), (-11, 13, 4), (10, 9, 4)):
        t.blob([(x - w, 1), (x - w, -h), (x + w, -h), (x + w, 1), (x, 4)], ramp('5a4438 8c7460 c8b496 f0e4c8'), 5)
    t.blob([(-4, -28), (-3, -36), (0, -46), (4, -36), (3, -28)], LUZ[2:], 4, ink=None)
    return kit.menor(t.image(), EK)


def trabalho(j):
    f, a, ax, ay = j
    return (globals()[f](*a), round(ax * EK), round(ay * EK))


def lista():
    n = lambda f, k, ax, ay: [(f, (i,), ax, ay) for i in range(k)]
    um = lambda f, ax, ay: [(f, (), ax, ay)]
    return dict(estalagmite=n('estalagmite', 3, 85, 184), cristais=n('cristais', 3, 90, 156), escora=um('escora', 56, 214), laje=n('laje', 2, 85, 60), nevecaida=um('nevecaida', 120, 100),
                carro=n('carro', 3, 100, 140), sino=n('sino', 5, 65, 150), ouvido=um('ouvido', 85, 140), vela=um('vela', 55, 74))


if __name__ == '__main__':
    A.lista, A.trabalho = lista, trabalho
    A.main('mina.png', 'mine-atlas.js', 'AuroraMineAtlas', 'peças das minas', 'mina.py')

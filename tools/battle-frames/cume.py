# Peças do cume da Montanha do Silêncio (Capítulo IV): agulhas de gelo, marcos de pedra com bandeiras, a corda e as estacas, as pedras que
# imitam o céu, os cristais que guardam passos, as estátuas sem rosto e as lanças da Guardiã. Brilhos e fios são vivos (peak-art.js).
#   python cume.py            → dist/isometrico/assets/cume.png e dist/isometrico/peak-atlas.js
#   python cume.py prova.png  → folha de prova
import nevada as N
from nevada import *
from encosta import cristal, BRONZE
from mosteiro import caixa, tijolo, GENTE

PEDRA = ramp('0e1428 1a2442 2c3c5e 425a7c 6078 98 88a0ba b8ccd8'.replace('6078 98', '607898'))
CLARO = ramp('101c3c 1c3a66 32649a 5a9cc8 96cce4 cdeef8 f6ffff')              # gelo de estátua: mais claro que o gelo do chão
CORDA = ramp('2a1620 54302a 8a5a3c bc8a58 e0bc84')
MANTA = [ramp('2a1020 5a1c30 943a44 c46a5c'), ramp('101c3c 20406c 3e74a0 7cb4d0'), ramp('2c2010 5e4420 9c7a38 d4b464'), ramp('142c2c 24544c 4a8a74 8cc4a0')]


def agulha(k):
    """Agulha de gelo do cume, afinada pelo vento: 0 alta, 1 média, 2 baixa."""
    t = Tela(170, 330, 85, 286)
    t.blob(place(ell((36, 28, 20)[k], (15, 12, 9)[k]), 0, 4), PEDRA[:3], 8)
    F = (((-19, -4, 14, 118, -9), (17, -2, 13, 96, 10), (0, 2, 23, 232, 2), (-9, 9, 13, 70, -6), (13, 10, 12, 50, 12)),
         ((-14, -3, 11, 74, -10), (12, -2, 11, 92, 7), (-1, 4, 17, 138, -3), (10, 9, 10, 42, 13)),
         ((-10, 0, 9, 46, -12), (9, 0, 9, 38, 12), (0, 5, 12, 66, 1)))[k]
    for j, (x, y, w, h, a) in enumerate(F):
        cristal(t, x, y, w, h, a, j + k * 7)
    for j, (x, y, w) in enumerate(((-24, 8, 18), (20, 12, 17), (0, 15, 14))[:3 - (k == 2)]):
        monte(t, x * (1, .8, .6)[k], y, w * (1, .85, .7)[k], 9, j + k)
    return kit.menor(t.image(), EK)


def marco():
    """Pedras empilhadas por quem passou, com uma vara e bandeirolas rasgadas."""
    t = Tela(170, 220, 85, 178)
    t.blob(place(ell(34, 15), 0, 4), PEDRA[:3], 8)
    t.tube([(6, -10), (10, -84), (7, -138)], 3.4, 2.4, MADEIRA[1:6], smooth=False)
    for j, (a, b) in enumerate((((8, -132), (-44, -96)), ((8, -128), (54, -88)))):
        L = [(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 9 * sin(pi * u)) for u in np.linspace(0, 1, 7)]
        t.line(L, CORDA[1])
        for i in range(1, 6):
            x, y = L[i]
            T = MANTA[(i + j * 2) % 4]
            h = 11 + 5 * rnd(i, j)
            m = t.blob([(x - 4, y), (x + 4, y + .5), (x + 5 - 2 * rnd(i, 3), y + h), (x + 1, y + h - 4), (x - 3, y + h + 2)], T, 3)
            t.line([(x - 2, y + 4), (x + 2, y + 4)], T[3], m)
    for j, (x, y, w, h) in enumerate(((0, 0, 27, 15), (-2, -15, 21, 12), (3, -27, 16, 10), (-1, -37, 11, 8), (1, -45, 7, 6))):
        t.blob(spline([(x - w, y - 3), (x - w * .8, y - h * .8), (x, y - h * 1.05), (x + w * .85, y - h * .75), (x + w, y - 2), (x + w * .5, y + h * .3), (x - w * .5, y + h * .35)], 5), PEDRA[1:], 8, bias=-.03 * (j % 2))
        if j != 1:
            neve(t, [(x - w * .7, y - h * .8), (x, y - h * 1.05), (x + w * .7, y - h * .78)], 3.6, desce=3, seed=j)
    monte(t, -22, 9, 17, 8, 1)
    monte(t, 21, 11, 15, 7, 4)
    return kit.menor(t.image(), EK)


def rolo(k):
    """Rolo de corda sobre um cavalete baixo: de 0 (cheio) a 4 (só o núcleo)."""
    t = Tela(150, 150, 75, 112)
    t.blob(place(ell(34, 15), 0, 4), PEDRA[:3], 8)
    for s in (-1, 1):
        t.tube([(s * 25 - 6, 6), (s * 25, -34)], 4.4, 3.4, MADEIRA[1:6], smooth=False)
        t.tube([(s * 25 + 7, 6), (s * 25, -34)], 4.4, 3.4, MADEIRA[2:], smooth=False)
    t.tube([(-30, -31), (30, -31)], 4, 4, MADEIRA[2:], smooth=False)
    r = (20, 17, 14, 10.5, 7)[k]
    for j in range(7):
        x = -18 + j * 6
        T = CORDA if j % 2 else CORDA[1:] + [CORDA[4]]
        t.blob(place(ell(4.6, r), x, -31 + (0, .8)[j % 2]), T, 4, bias=-.02)
        for i in range(4):
            a = -1.2 + i * .75
            t.line([(x - 2.4, -31 + sin(a) * r * .86), (x + 2.2, -31 + sin(a) * r * .86 - 2.6)], CORDA[1])
    for s in (-1, 1):
        t.blob(place(ell(4, 23), s * 22, -31), MADEIRA[2:], 4)
        t.blob(place(ell(2, 4), s * 22 + 1, -31), FERRO[1:], 2)
    monte(t, -26, 9, 14, 6, 2)
    monte(t, 24, 11, 13, 6, 5)
    return kit.menor(t.image(), EK)


def estaca(k):
    """Estaca de ferro cravada na rocha, com argola; 1: a corda deu a volta nela."""
    t = Tela(110, 170, 55, 138)
    t.blob(place(ell(21, 10), 0, 4), PEDRA[:3], 6)
    t.blob(spline([(-17, 3), (-12, -11), (0, -16), (13, -10), (18, 3), (0, 10)], 5), PEDRA[1:], 7)
    t.tube([(0, -6), (1, -92)], 4.2, 3.4, FERRO[1:], smooth=False)
    t.line([(-1, -14), (0, -88)], FERRO[5])
    t.blob(spline(place([(-7, 0), (-4, -9), (4, -9), (7, 0), (3, 3), (-3, 3)], 1, -90), 4), FERRO[1:], 4)
    for a in np.linspace(0, 2 * pi, 22):
        t.set(1 + cos(a) * 8, -76 + sin(a) * 8, FERRO[4 if a > pi else 2])
        t.set(1 + cos(a) * 7, -76 + sin(a) * 7, FERRO[3 if a > pi else 1])
    if k:
        for j in range(4):
            y = -36 - j * 5
            t.tube([(-6.5, y), (1, y + 3.4), (7.5, y - 1)], 2.9, 2.9, CORDA[1:])
    neve(t, [(-15, -8), (-3, -16), (12, -11)], 4, desce=4, seed=3)
    neve(t, [(-5, -96), (2, -99), (7, -95)], 3, desce=2, seed=1)
    monte(t, -14, 7, 12, 6, 2)
    monte(t, 14, 9, 11, 5, 7)
    return kit.menor(t.image(), EK)


def argola(k):
    """Argola de bronze presa a um bloco: puxada, faz descer o gelo da saída. 1: com a corda amarrada."""
    t = Tela(130, 150, 65, 116)
    t.blob(place(ell(30, 14), 0, 4), PEDRA[:3], 8)
    caixa(t, -11, -11, 11, 11, 0, 15, lambda u, v: PEDRA[5 if min(u, v, 22 - u, 22 - v) < 1.5 else 3], tijolo(PEDRA, 3.2, 1, 11, 8), tijolo(PEDRA, 2, 2, 11, 8))
    y = -15 / EK
    t.tube([(-9, y + 1), (-9, y - 10)], 3.6, 3, FERRO[1:], smooth=False)
    t.tube([(9, y + 1), (9, y - 10)], 3.6, 3, FERRO[1:], smooth=False)
    c = [(cos(a) * 17, y - 20 + sin(a) * 17) for a in np.linspace(0, 2 * pi, 25)]
    t.tube(c, 3.8, 3.8, BRONZE[1:], smooth=False)
    if k:
        for j in range(3):
            t.tube([(-20 + j * 2, y - 12 + j * 6), (-10 + j * 2, y - 8 + j * 5), (-9 + j * 3, y - 20 + j * 4)], 3, 3, CORDA[1:])
        t.tube([(-13, y - 4), (-19, y + 6), (-15, y + 15)], 2.8, 2, CORDA[1:])
    neve(t, [(-14, y + 2), (0, y - 3), (13, y + 3)], 4, desce=4, seed=2)
    monte(t, -24, 9, 14, 7, 1)
    monte(t, 23, 11, 14, 6, 3)
    return kit.menor(t.image(), EK)


def estrela(k):
    """Pedra do céu: um menir com um cristal engastado. k: 0 a 6, cada uma com o seu tamanho; +7: o cristal aceso."""
    on, k = k > 6, k % 7
    t = Tela(130, 190, 65, 156)
    h, w, a = ((86, 17, -4), (72, 19, 5), (94, 16, 3), (78, 18, -6), (90, 17, 6), (70, 20, 0), (84, 18, -3))[k]
    t.blob(place(ell(29, 13), 0, 4), PEDRA[:3], 8)
    P = place([(-w, 2), (-w * 1.05, -h * .4), (-w * .8, -h * .8), (-w * .2, -h), (w * .5, -h * .93), (w * .95, -h * .66), (w, -h * .25), (w * .95, 3), (0, 11)], 0, 0, a)
    m = t.blob(spline(P, 3), PEDRA[1:], 15)
    for j in range(5):
        u, v = place([((rnd(j, k) - .5) * w * 1.3, -h * (.15 + .7 * rnd(j, k, 3)))], 0, 0, a)[0]
        t.line([(u, v), (u + 4 - 8 * rnd(j, 2), v + 7), (u + 2, v + 12)], PEDRA[1], m)
    cx, cy = place([(1, -h * .6)], 0, 0, a)[0]
    for r, c in ((11.5, PEDRA[0]), (10, PEDRA[5 if on else 4]), (8.6, PEDRA[0])):
        t.flat(place(ell(r, r * 1.05), cx, cy), c)
    T = ramp('5a86c8 a4d8f8 e8fbff ffffff') if on else ramp('14264c 24487c 3c74a8 7cb4d4')
    for j in range(8):                                             # estrela de oito pontas
        b = j * pi / 4
        r = 8 if j % 2 == 0 else 5
        t.flat([(cx + cos(b) * r, cy + sin(b) * r), (cx + cos(b + .5) * 2.6, cy + sin(b + .5) * 2.6), (cx, cy), (cx + cos(b - .5) * 2.6, cy + sin(b - .5) * 2.6)], T[1 + (j in (5, 6, 7, 4))])
    t.flat(place(ell(2, 2), cx, cy), T[3])
    neve(t, [tuple(q) for q in place([(-w * .85, -h * .8), (-w * .2, -h), (w * .5, -h * .93), (w * .9, -h * .7)], 0, 0, a)], 5, desce=5, seed=k)
    monte(t, -20, 8, 16, 8, k)
    monte(t, 19, 11, 15, 7, k + 4)
    return kit.menor(t.image(), EK)


def cristalr(k):
    """Cristal que guarda passos: 0 e 1 (frio e âmbar), +2 aceso."""
    on, k = k > 1, k % 2
    t = Tela(140, 200, 70, 162)
    T = (ramp('0e2244 1a4474 2e70a4 58a4cc 9cd8ea e8fbff'), ramp('2c1430 5c2c4c 98525c d08c68 f4c88c fff4d0'))[k]
    if on:
        T = [T[0]] + T[2:] + [(255, 255, 255)]
    t.blob(place(ell(32, 14), 0, 4), PEDRA[:3], 8)
    t.blob(spline([(-27, 5), (-22, -13), (0, -19), (23, -12), (28, 5), (0, 15)], 5), PEDRA[1:], 9)
    for x, y, w, h, a, s in ((-14, -8, 8, 44, -20, 1), (14, -8, 8, 38, 22, 2), (0, -6, 15, 112, 0, 3), (-7, -2, 7, 30, -8, 4), (8, -1, 7, 26, 12, 5)):
        cristal(t, x, y, w, h, a, s + k * 9, T)
    # dentro do cristal grande, uma pegada
    for x, y, rx, ry in ((0, -50, 3.2, 6), (0, -62, 2.6, 2.6)):
        t.flat(place(ell(rx, ry), x, y), T[5 if on else 1])
    neve(t, [(-24, -8), (-10, -16), (8, -18), (24, -9)], 5, desce=4, seed=k)
    monte(t, -22, 10, 15, 7, k)
    monte(t, 21, 12, 14, 6, k + 3)
    return kit.menor(t.image(), EK)


# As pessoas que Orven amou, em gelo: a mãe de xale, o pai de chapéu, o irmão com um embrulho e a mulher de cabelo solto. Sem rosto nenhum.
def semrosto(n, p):
    """p: 0 parada; 1 e 2 balançando de um lado e do outro; 3 no nicho, com a mão no peito e luz por dentro."""
    t = Tela(170, 230, 85, 186)
    T = CLARO
    if p == 3:
        T = ramp('2a2440 4c4a70 7c7a98 b0a4a8 e4c8a8 fff0cc fffdf0')
    a = (0, -5, 5, 0)[p]
    L = (0, -3, 3, 0)[p]
    t.blob(place(ell(27, 12), 0, 4), PEDRA[:3], 8)
    J = lambda q: [(x + L, y) for x, y in place(q, 0, 0, a)]
    alt = (0, 8, -14, 5)[n]                                        # cada um tem a sua altura
    y0 = -104 - alt
    # base irregular, como gelo arrancado do chão
    t.blob(spline(J([(-25, 3), (-22, -9), (0, -13), (23, -8), (26, 4), (0, 13)]), 4), T[:5], 8)
    saia = (27, 19, 17, 25)[n]
    m = t.blob(spline(J([(-15, y0 + 26), (-17, y0 + 52), (-saia, -8), (-saia * .5, 3), (saia * .5, 4), (saia, -6), (18, y0 + 52), (15, y0 + 26), (0, y0 + 20)]), 6), T, 18)
    for x0, x1, c in ((-7, -saia * .6, 1), (3, 1, 2), (10, saia * .6, 1), (-3, -saia * .25, 5)):
        t.line(spline(J([(x0, y0 + 50), ((x0 + x1) / 2, y0 / 2), (x1, 1)]), 5, False), T[c], m)
    if n in (1, 2):                                                # casaco: barra e botões
        t.line(spline(J([(-18, -34), (0, -29), (18, -34)]), 5, False), T[1], m)
        t.dots(J([(1, y0 + 40), (1, y0 + 48), (1, y0 + 56)]), T[1])
    # braços
    if p == 3:
        t.tube(J([(-15, y0 + 32), (-20, y0 + 50), (-1, y0 + 44)]), 6.4, 4.6, T)
        t.tube(J([(15, y0 + 32), (19, y0 + 52), (4, y0 + 48)]), 6.4, 4.6, T)
    elif n == 2:
        t.tube(J([(-14, y0 + 32), (-17, y0 + 50), (-6, y0 + 57)]), 6, 4.6, T)
        t.tube(J([(14, y0 + 32), (18, y0 + 50), (8, y0 + 57)]), 6, 4.6, T)
        t.blob(J([(-10, y0 + 44), (11, y0 + 44), (11, y0 + 60), (-10, y0 + 60)]), T[1:], 5)
        t.line(J([(0, y0 + 44), (0, y0 + 60)]), T[6])
        t.line(J([(-10, y0 + 51), (11, y0 + 51)]), T[6])
    else:                                                          # braços que se estendem para a frente
        t.tube(J([(-15, y0 + 32), (-21, y0 + 46), (-14, y0 + 62)]), 6.4, 4.4, T)
        t.tube(J([(15, y0 + 31), (28, y0 + 38), (39, y0 + 32)]), 6.4, 4, T)
        for j in (-1, 0, 1):
            t.line(J([(39, y0 + 32), (45, y0 + 31 + j * 3)]), T[5])
    if n == 0:                                                     # xale
        t.blob(spline(J([(-15, y0 + 20), (-22, y0 + 34), (-18, y0 + 54), (0, y0 + 46), (17, y0 + 54), (21, y0 + 34), (14, y0 + 20)]), 5), T[1:], 9)
        for j in range(7):
            q = J([(-17 + j * 5.7, y0 + 52 - 5 * sin(pi * j / 6))])[0]
            t.line([q, (q[0], q[1] + 6)], T[4])
    # cabeça lisa
    hx, hy = J([(2, y0 + 6)])[0]
    if n == 3:                                                     # cabelo solto, para trás
        t.blob(spline([(hx - 14, hy - 12), (hx - 25, hy + 10), (hx - 30, hy + 38), (hx - 18, hy + 34), (hx - 8, hy + 42), (hx - 6, hy + 10), (hx + 4, hy - 17)], 6), T[:6], 9)
        for j in range(3):
            t.line(spline([(hx - 12 - j * 3, hy - 8), (hx - 19 - j * 2, hy + 12), (hx - 23 + j * 5, hy + 32)], 5, False), T[5 if j == 1 else 1])
    t.blob(spline(place([(-13, -4), (-10, -17), (2, -21), (13, -15), (15, -2), (12, 12), (3, 19), (-8, 13)], hx, hy, a), 6), T[1:], 13, bias=.05)
    t.line(spline(place([(5, -9), (9, 1), (6, 11)], hx, hy, a), 5, False), T[6])        # só o brilho de onde seria o rosto
    if n == 0:                                                     # coque
        t.blob(place(ell(8, 7), hx - 10, hy - 16), T, 6)
        t.blob(spline(place([(-15, 0), (-14, -18), (0, -25), (12, -19), (4, -14), (-7, -8)], hx, hy, a), 5), T[:5], 8)
    if n == 1:                                                     # chapéu de aba
        t.blob(place(ell(23, 6.5), hx + 1, hy - 13, a - 4), T[:5], 5)
        t.blob(spline(place([(-12, -14), (-11, -29), (0, -33), (12, -28), (13, -14), (0, -10)], hx, hy, a), 5), T[:6], 9)
        t.line(place([(-12, -17), (0, -13), (13, -17)], hx, hy, a), T[5])
    if n == 2:                                                     # gorro com pompom
        t.blob(spline(place([(-15, -6), (-13, -21), (0, -28), (13, -21), (15, -6), (0, -2)], hx, hy, a), 5), T[:6], 9)
        t.blob(place(ell(6, 6), hx, hy - 30), T[2:], 5)
        t.line(place([(-15, -8), (0, -3), (15, -8)], hx, hy, a), T[6])
    if n == 3:
        t.blob(spline(place([(-15, 2), (-15, -16), (-2, -24), (11, -19), (15, -8), (4, -13), (-8, -6)], hx, hy, a), 5), T[:6], 8)
    neve(t, [tuple(q) for q in J([(-17, y0 + 24), (-9, y0 + 19)])], 4, desce=4, seed=n)
    neve(t, [tuple(q) for q in J([(9, y0 + 19), (18, y0 + 25)])], 4, desce=4, seed=n + 3)
    if n != 1:
        neve(t, [(hx - 10, hy - 19), (hx, hy - 23), (hx + 9, hy - 18)], 3.4, desce=2, seed=n)
    if p != 3:
        for j in range(3):                                         # rachaduras que o andar abriu
            u, v = J([(-8 + j * 8, -20 - j * 16)])[0]
            t.line([(u, v), (u + 3, v - 6), (u - 1, v - 11), (u + 2, v - 16)], T[1], m)
    monte(t, -21, 8, 14, 7, n)
    monte(t, 20, 10, 14, 6, n + 5)
    return kit.menor(t.image(), EK * GENTE)


def lanca(k):
    """Lança da Guardiã cravada no chão, em três inclinações; 3 a 5: ainda caindo, de ponta para baixo."""
    cai, k = k > 2, k % 3
    t = Tela(150, 290, 75, 236)
    a = (7, -9, 2)[k]
    T = GELO
    if not cai:
        t.blob(place(ell(24, 11), 0, 3), PEDRA[:3], 6)
        for j in range(6):
            b = j * pi / 3 + k
            cristal(t, cos(b) * 15, sin(b) * 7 + 1, 6, 15 + 9 * rnd(j, k), cos(b) * 38, j + k)
    base = 0 if not cai else 26
    m = t.blob(place([(-4, base), (-9, -56), (-6, -150), (-10, -172), (0, -206), (9, -172), (6, -150), (8, -56), (3, base)], 0, 0, a), T[1:], 9, ink=T[0])
    t.put(t.mask(place([(0, base), (1, -206), (9, -172), (6, -150), (8, -56), (3, base)], 0, 0, a)) & m, T[2])
    t.line(place([(-1, 0), (-2, -60), (0, -200)], 0, 0, a), T[5], m)
    t.line(place([(-6, -40), (-4, -140)], 0, 0, a), T[4], m)
    for y in (-150, -156, -70, -76):
        t.line(place([(-9, y), (0, y + 4), (9, y)], 0, 0, a), T[5 if y % 2 == 0 else 3])
    for s in (-1, 1):                                              # guarda: duas asas de gelo
        t.blob(place([(s * 5, -150), (s * 21, -164), (s * 17, -146), (s * 7, -136)], 0, 0, a), T[1:], 4, ink=T[0])
    if not cai:
        monte(t, -11, 7, 11, 5, k)
        monte(t, 11, 8, 10, 5, k + 4)
    return kit.menor(t.image(), EK)


def trabalho(j):
    f, a, ax, ay = j
    e = EK * GENTE if f == 'semrosto' else EK
    return (globals()[f](*a), round(ax * e), round(ay * e))


def lista():
    n = lambda f, k, ax, ay: [(f, (i,), ax, ay) for i in range(k)]
    return dict(agulha=n('agulha', 3, 85, 286), marco=[('marco', (), 85, 178)], rolo=n('rolo', 5, 75, 112), estaca=n('estaca', 2, 55, 138), argola=n('argola', 2, 65, 116),
                estrela=n('estrela', 14, 65, 156), cristalr=n('cristalr', 4, 70, 162), semrosto=[('semrosto', (a, p), 85, 186) for a in range(4) for p in range(4)], lanca=n('lanca', 6, 75, 236))


if __name__ == '__main__':
    A.lista, A.trabalho = lista, trabalho
    A.main('cume.png', 'peak-atlas.js', 'AuroraPeakAtlas', 'peças do cume da montanha', 'cume.py')

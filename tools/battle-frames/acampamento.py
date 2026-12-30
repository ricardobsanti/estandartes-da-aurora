# Peças do planetinha do acampamento (Capítulos II em diante): fogueira, caldeirão, forja, lampião, a flor na redoma e a árvore;
# o fogo não está aqui, é desenhado ao vivo por camp-art.js.
#   python acampamento.py            → dist/isometrico/assets/acampamento.png e dist/isometrico/camp-atlas.js
#   python acampamento.py prova.png  → folha de prova
import sys
import aldeia as A
from aldeia import *

MADEIRA = A.MADEIRA = ramp('140f12 2a1e1e 443029 624636 836247 a5825e c8a881')
PEDRA = A.PEDRA = ramp('14161e 242833 383e4a 525a64 707a7e 929a96 b8bcae')
TIJOLO = ramp('1a1218 341e22 502c2a 6c3e34 875444 a57058')
TERRA = ramp('1a1614 2e2620 463a30 62523f 80705a')
FERRO = ramp('0e1018 1c212c 2e3642 48525e 6a7680 98a4a8 cdd4d0')
COBRE = ramp('2a1614 54281e 86442c b86e40 e0a060 f6d49a')
CORDA = A.CORDA
FOLHA = ramp('0e1a18 1a2e24 2a4a32 446a3e 668a4c 94ac60')
CARVAO = ramp('0b0c12 171a22 262a34 3c424c')
PANO = ramp('2a1420 4e2230 7a3640 a4564e c88468')
BRASA = ramp('5a1c14 a83a1a e87a2c ffc860')
sub = np.subtract


def tijolos(seed, tom=0, w=15, h=7, pal=TIJOLO, fuligem=None):
    def fn(s, r, x, y):
        j = int((r + 400) // h)
        a, b = (r + 400) % h, (s + j % 2 * w / 2 + 900) % w
        i = int((s + j % 2 * w / 2 + 900) // w)
        k = 2.7 + tom + (rnd(i, j, seed) - .5) * 1.6 + (.7 if a < 2.4 else 0) - (.7 if rnd(x // 2, y // 2, seed) > .88 else 0)
        if a < 1.3 or b < 1.3:
            k = .4
        if fuligem and fuligem(s, r) > rnd(x // 2, y // 2, 9):
            k -= 1.6
        return pal[int(cl(k, 0, len(pal) - 1))]
    return fn


def liso(pal, k, seed=1, veio=0):
    def fn(s, r, x, y):
        v = k + (rnd(int(s // 5), int(r // 3), seed) - .5) * .9 + (veio * sin(r * .9 + s * .06) if veio else 0) + (.8 if r < 2 else 0)
        return pal[int(cl(v, 0, len(pal) - 1))]
    return fn


def caixa(t, x0, y0, x1, y1, z0, z1, frente, lado, cima):
    """Caixa isométrica: face da frente (olha para y+), do lado (x+) e de cima."""
    if cima:
        quad(t, I(x0, y0, z1), sub(I(x1, y0), I(x0, y0)), sub(I(x0, y1), I(x0, y0)), cima)
    v = (0, (z1 - z0) / EK)
    if frente:
        quad(t, I(x0, y1, z1), sub(I(x1, y1), I(x0, y1)), v, frente)
    if lado:
        quad(t, I(x1, y1, z1), sub(I(x1, y0), I(x1, y1)), v, lado)


def vara(t, a, b, r=2.4, tons=None, r1=None):
    return t.tube([a, b], r, r if r1 is None else r1, tons or MADEIRA[1:6], smooth=False)






# ---------- Fogo e assentos ----------
def fogueira():
    t = Tela(190, 150, 95, 86)
    t.flat(place(ell(56, 28), 0, 0), CARVAO[0])
    for i in range(70):
        a, r = rnd(i, 1) * 2 * pi, rnd(i, 2) ** .5
        t.dots([(cos(a) * r * 52, sin(a) * r * 25), (cos(a) * r * 52 + 1, sin(a) * r * 25)], CARVAO[1 + i % 3] if i % 4 else PEDRA[3])
    n = 15
    for i in sorted(range(n), key=lambda i: sin(i / n * 2 * pi)):
        a = i / n * 2 * pi + .1
        x, y = cos(a) * 62, sin(a) * 31
        if sin(a) > .1:
            continue
        t.blob(place(ell(12 + 3 * rnd(i, 3), 8.5 + 2 * rnd(i, 4), 14), x, y - 4, 20 * (rnd(i, 5) - .5)), PEDRA[1:5], 7)
    for a, b, r in (((-38, 8), (20, -14), 6.5), ((36, 10), (-14, -16), 7), ((-8, 18), (4, -24), 6), ((-34, -8), (26, 6), 5.5)):
        t.tube([a, b], r, r * .8, MADEIRA[:4], smooth=False)
        t.blob(place(ell(r * .9, r * .8, 12), *a), CARVAO, 4)
        for i in range(9):                                       # veios de brasa na ponta queimada
            k = .55 + .45 * rnd(i, a[0])
            p = np.array(a) + (np.array(b) - a) * k
            t.dots([(p[0], p[1] - 2 + 4 * rnd(i, 7)), (p[0] + 1, p[1] - 2 + 4 * rnd(i, 7))], BRASA[i % 4])
    for i in sorted(range(n), key=lambda i: sin(i / n * 2 * pi)):
        a = i / n * 2 * pi + .1
        x, y = cos(a) * 62, sin(a) * 31
        if sin(a) <= .1:
            continue
        m = t.blob(place(ell(13 + 3 * rnd(i, 3), 9.5 + 2 * rnd(i, 4), 14), x, y - 3, 20 * (rnd(i, 5) - .5)), PEDRA[1:5], 7)
        t.line([(x - 7, y - 11), (x + 6, y - 11)], BRASA[1], m)
    return kit.menor(t.image(), EK)


def tora(k):
    """Tronco deitado que serve de banco; 0 ao longo de x, 1 ao longo de y. Um deles guarda uma manta."""
    t = Tela(200, 170, 100, 96)
    L = 30
    a, b = (I(-L, 0, 6), I(L, 0, 6)) if k == 0 else (I(0, L, 6), I(0, -L, 6))
    for q in (.2, .8):
        p = np.array(a) + (np.array(b) - a) * q
        t.blob(place(ell(12, 6, 14), p[0], p[1] + 11), MADEIRA[:4], 5)
    m = t.tube([a, b], 14, 14, MADEIRA[1:6], smooth=False)
    a, b = np.array(a), np.array(b)
    u = (b - a) / np.hypot(*(b - a))
    n = np.array([-u[1], u[0]])
    for i in range(26):
        p = a + (b - a) * rnd(i, 3) + n * (rnd(i, 5) - .5) * 22
        t.line([p, p + u * (6 + 10 * rnd(i, 7))], MADEIRA[1 + i % 2], m)
    for i in range(16):
        p = a + (b - a) * rnd(i, 13) + n * (8 + 5 * rnd(i, 15)) * (1 if k else -1)
        t.dots([p, p + (1, 0), p + (0, 1)], FOLHA[2 + i % 3])
    e = b if k == 0 else a
    t.blob(place(ell(9, 14, 20), *e, 18 if k == 0 else -18), MADEIRA[3:], 7)
    for r in (.7, .42):
        for v in np.linspace(0, 2 * pi, 40):
            q = place([(cos(v) * 9 * r, sin(v) * 14 * r)], *e, 18 if k == 0 else -18)[0]
            t.dots([q], MADEIRA[3])
    if k == 0:                                                   # manta dobrada
        o = np.array(I(-12, 0, 6))
        P = [tuple(o + u * i + (0, dy)) for i, dy in ((-13, -14), (13, -14), (15, 13), (-12, 16))]
        m = t.blob(P, PANO, 9)
        for j in (-8, -3, 8):
            t.line([tuple(o + u * -13 + (0, j)), tuple(o + u * 15 + (0, j))], PANO[4] if j != -3 else PANO[0], m)
        for i in range(-11, 15, 4):
            t.line([tuple(o + u * i + (0, 15)), tuple(o + u * i + (0, 20))], PANO[3])
    return kit.menor(t.image(), EK)


# ---------- Cozinha ----------
def caldeirao():
    """Tripé de varas com o caldeirão preso na corrente, sobre um leito de brasas."""
    t = Tela(190, 250, 95, 200)
    topo = (0, -122)
    t.flat(place(ell(42, 20), 0, 2), CARVAO[0])
    vara(t, (4, -24), topo, 3)
    for i in range(12):
        a = i / 12 * 2 * pi
        t.blob(place(ell(8 + 2 * rnd(i, 3), 6, 12), cos(a) * 42, sin(a) * 20 + 1), PEDRA[1:5], 5)
    for i in range(46):
        a, r = rnd(i, 1) * 2 * pi, rnd(i, 2) ** .5
        t.dots([(cos(a) * r * 30, 2 + sin(a) * r * 13), (cos(a) * r * 30 + 1, 2 + sin(a) * r * 13)], BRASA[i % 4])
    for x0, y0, x1, y1 in ((-22, 8, 14, -4), (22, 9, -12, -3)):
        t.tube([(x0, y0), (x1, y1)], 4, 3.4, MADEIRA[:3], smooth=False)
    for j in range(8):                                           # corrente
        t.blob(place(ell(2.6, 3.6, 10), 0, -112 + j * 6.4), FERRO[2:6], 3)
    t.line([(-24, -48), (-16, -62), (0, -66), (16, -62), (24, -48)], FERRO[4])
    t.line([(-24, -47), (-16, -61), (0, -65), (16, -61), (24, -47)], FERRO[2])
    corpo = [(cos(e) * 29, -34 + sin(e) * 26 * (1 if sin(e) > 0 else .55)) for e in np.linspace(0, 2 * pi, 34, endpoint=False)]
    m = t.blob(corpo, FERRO[:5], 15)
    for i in range(26):                                          # fuligem e o clarão por baixo
        a = rnd(i, 4) * pi
        t.dots([(cos(a) * 24 * rnd(i, 6), -34 + sin(a) * 23)], BRASA[1] if i % 3 else COBRE[2])
    t.blob(place(ell(28, 11, 30), 0, -46), FERRO[2:], 4)
    d = t.flat(place(ell(23, 8, 26), 0, -46), ramp('3a3420')[0], INK)
    t.flat(place(ell(21, 6, 24), 0, -44.5), ramp('8a6a30')[0])
    for i in range(12):
        t.dots([(-16 + 32 * rnd(i, 8), -47 + 5 * rnd(i, 9)), (-15 + 32 * rnd(i, 8), -47 + 5 * rnd(i, 9))], [ramp('c89a48 e8c878')[i % 2], FOLHA[4], PANO[3]][i % 3])
    t.tube([(10, -45), (24, -74)], 2, 2.4, MADEIRA[3:], smooth=False)   # colher de pau
    vara(t, (-46, 13), topo, 3.6)
    vara(t, (46, 12), topo, 3.6)
    for y in (-119, -115, -111):
        t.tube([(-7, y), (7, y + 1)], 2, 2, CORDA, smooth=False)
    for a, b in (((-46, 13), topo), ((46, 12), topo)):
        t.line([(a[0] - 2, a[1] - 4), (b[0] - 2, b[1] + 10)], MADEIRA[4])
    return kit.menor(t.image(), EK)






# ---------- Forja ----------
def forja():
    """Forja de campo: lareira de tijolo encostada no muro, coifa de cobre, boca acesa e o fole ao lado."""
    t = Tela(320, 380, 150, 280)
    A_, B, Z = 34, 24, 26
    # chaminé e coifa atrás
    caixa(t, -20, -20, 6, 0, 60, 106, tijolos(5, -.2, fuligem=lambda s, r: .7 - r / 60), tijolos(6, -1.2), tijolos(7, -2))
    caixa(t, -23, -23, 9, 3, 104, 109, liso(PEDRA, 3.4), liso(PEDRA, 2.2), liso(PEDRA, 1.4))
    fulg = lambda s, r: .75 - r / 30
    caixa(t, -A_, -B, A_, B, 0, Z, tijolos(1, .2), tijolos(2, -1), liso(PEDRA, 2.4, 3))
    caixa(t, -A_, -B, A_, -B + 7, Z, 64, tijolos(3, -.5, fuligem=lambda s, r: .85 if 26 < s < 84 else .2), tijolos(4, -1.4), None)
    # leito de brasas
    c = I(-4, 2, Z + 2)
    t.flat([I(-26, -14, Z + 1), I(18, -14, Z + 1), I(18, 17, Z + 1), I(-26, 17, Z + 1)], CARVAO[0], INK)
    for i in range(210):
        x, y = -25 + 42 * rnd(i, 3), -13 + 29 * rnd(i, 4)
        d = math.hypot((x + 4) / 21, (y - 2) / 14)
        q = I(x, y, Z + 2 + 5 * max(0, 1 - d))
        cor = BRASA[int(cl(3.6 - d * 3.4 + (rnd(i, 5) - .5), 0, 3))] if d < 1 else CARVAO[1 + i % 3]
        t.blob(place(ell(3.6, 2.6, 8), *q), [cor], 3, ink=CARVAO[0])
    # borda de pedra na frente e no lado
    caixa(t, -A_ - 2, B - 4, A_ + 2, B + 2, Z, Z + 5, liso(PEDRA, 4, 2), liso(PEDRA, 2.4, 2), liso(PEDRA, 5, 2))
    caixa(t, A_ - 4, -B, A_ + 2, B - 4, Z, Z + 5, None, liso(PEDRA, 2.4, 2), liso(PEDRA, 4.6, 2))
    # coifa: tronco de pirâmide em cobre batido, presa na parede do fundo
    f0, f1, f2, f3 = I(-A_ + 2, 4, 62), I(A_ - 8, 4, 62), I(6, 0, 84), I(-20, 0, 84)
    l0, l1, l2 = I(A_ - 8, -B + 2, 62), I(6, -20, 84), f2
    m = t.blob([f1, l0, l1, l2], COBRE[:3], 9)
    m2 = t.blob([f0, f1, f2, f3], COBRE[1:4], 14, bias=.05)
    for i in range(18):
        x, y = f0[0] + (f1[0] - f0[0]) * rnd(i, 3), f0[1] + (f2[1] - f0[1]) * rnd(i, 4)
        t.line([(x, y), (x + 4, y + 2)], COBRE[3 + i % 2 * -2], m2)
    for a, b, k in ((f0, f1, 4), (f1, l0, 2)):
        t.tube([a, b], 3.4, 3.4, COBRE[k - 1:k + 2], smooth=False)
        for q in np.linspace(.06, .94, 7):
            t.dots([(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q - 1)], COBRE[5])
    # boca de lenha
    o = np.array(I(-14, B + 2, 0))
    u = np.array(sub(I(1, 0), I(0, 0)))
    arco = lambda w, h: [tuple(o + u * (15 - w)), tuple(o + u * (15 + w))] + [tuple(o + u * (15 + cos(e) * w) + (0, -h - sin(e) * 13)) for e in np.linspace(0, pi, 10)]
    t.flat(arco(15, 14), PEDRA[4], INK)
    t.flat(arco(11, 12), CARVAO[0], INK)
    for i in range(20):
        p = o + u * (6 + 18 * rnd(i, 1)) + (0, -2 - 7 * rnd(i, 2))
        t.dots([p, p + (1, 0)], BRASA[i % 3])
    # tenazes e atiçador apoiados
    for x, l in ((22, 58), (27, 50)):
        a = np.array(I(x, B + 5))
        t.tube([tuple(a), tuple(a + (5, -l))], 1.9, 1.5, FERRO[2:6], smooth=False)
        t.tube([tuple(a + (5, -l)), tuple(a + (9, -l + 5))], 1.6, 1.2, FERRO[3:], smooth=False)
    return kit.menor(t.image(), EK)




def bigorna():
    t = Tela(150, 140, 75, 100)
    t.blob([(-23, 2), (-20, -26), (20, -26), (23, 2), (12, 11), (-12, 11)], MADEIRA[1:5], 12)
    for x in (-15, -7, 2, 11):
        t.line([(x, -20), (x + 1, 6)], MADEIRA[1])
    t.blob(place(ell(21, 9.6), 0, -27), MADEIRA[3:], 5)
    for r in (.6, .3):
        t.dots([(cos(e) * 21 * r, -27 + sin(e) * 9.6 * r) for e in np.linspace(0, 2 * pi, 40)], MADEIRA[3])
    t.tube([(-21, -10), (0, 0), (21, -10)], 2.2, 2.2, FERRO[2:5])
    t.blob([(-15, -26), (-10, -34), (-8, -44), (13, -40), (13, -31), (18, -22), (2, -18)], FERRO[1:5], 7)
    t.blob([(-44, -51), (-24, -58), (24, -46), (24, -34), (-10, -41), (-22, -42)], FERRO[1:6], 6)     # mesa e chifre
    m = t.blob([(-44, -52), (-20, -62), (-6, -63), (26, -50), (23, -46), (-6, -54), (-22, -53)], FERRO[3:], 5)
    t.line([(-20, -60), (-6, -61), (20, -51)], FERRO[6], m)
    t.tube([(-4, -60), (30, -68)], 2.4, 2.4, MADEIRA[3:], smooth=False)                               # martelo
    t.blob(place([(-6, -8), (6, -8), (6, 8), (-6, 8)], -6, -62, 8), FERRO[2:], 5)
    return kit.menor(t.image(), EK)







# ---------- Miudezas ----------


def lampiao():
    """Poste de vara com um lampião na ponta."""
    t = Tela(130, 220, 65, 186)
    h, s = 112, 1
    t.tube([(0, 6), (2 * s, -h * .5), (0, -h)], 4.6, 3.6, MADEIRA[1:6])
    t.tube([(-1 * s, -h + 3), (12 * s, -h - 6), (24 * s, -h - 1)], 3, 2.2, MADEIRA[2:])
    for i in range(7):
        a = i / 7 * 2 * pi
        t.blob(place(ell(5, 3.8, 10), cos(a) * 10, 5 + sin(a) * 5), PEDRA[1:5], 4)
    x, y = 24 * s, -h + 10
    t.line([(x, -h - 1), (x, y - 4)], CORDA[2])
    t.blob([(x - 8, y + 1), (x, y - 6), (x + 8, y + 1)], FERRO[1:5], 4)
    t.flat([(x - 7, y + 2), (x + 7, y + 2), (x + 8, y + 21), (x - 8, y + 21)], LUZ[1], INK)
    t.flat([(x - 4, y + 4), (x + 4, y + 4), (x + 5, y + 19), (x - 5, y + 19)], LUZ[2])
    t.flat(place(ell(2.8, 5.4, 14), x, y + 13), LUZ[4])
    t.blob([(x - 9, y + 21), (x + 9, y + 21), (x + 7, y + 25), (x - 7, y + 25)], FERRO[1:5], 4)
    return kit.menor(t.image(), EK)






def cesto():
    """Cesto de cogumelos e raízes, ao lado do caldeirão."""
    t = Tela(130, 110, 65, 74)
    m = t.blob([(-24, -20), (24, -20), (18, 5), (0, 10), (-18, 5)], CORDA, 11)
    for j in range(4):
        for i in range(-5, 6):
            x, y = i * 5 + (j % 2) * 2.5, -16 + j * 6 + 3 * (1 - (i / 5) ** 2)
            t.line([(x - 1, y), (x + 2, y)], CORDA[0] if (i + j) % 2 else CORDA[3], m)
    t.blob(place(ell(25, 9), 0, -20), CORDA[1:], 4)
    t.flat(place(ell(20, 6), 0, -20), INK)
    for i in range(20):
        a, r = rnd(i, 3) * 6.28, rnd(i, 4) ** .5
        t.blob(place([(-6, 0), (-4, -5), (0, -7), (4, -5), (6, 0)], cos(a) * r * 18, -24 + sin(a) * r * 6), COBRE[2:] if i % 3 else PANO[1:], 4)
    t.tube([(-23, -20), (-14, -44), (0, -50), (14, -44), (23, -20)], 2.2, 2.2, CORDA[1:])
    return kit.menor(t.image(), EK)


# ---------- O que faz companhia ----------
def redoma():
    """Uma flor só, da cor da alvorada, plantada num montinho e coberta por uma redoma de vidro."""
    t = Tela(130, 170, 65, 130)
    t.blob(place(ell(36, 16), 0, 0), TERRA[1:], 8)
    for i in range(34):
        a, r = rnd(i, 1) * 2 * pi, .5 + .5 * rnd(i, 2)
        x, y = cos(a) * 31 * r, sin(a) * 13 * r - 2
        t.line([(x, y), (x + 2 * sin(i), y - 4 - 5 * rnd(i, 3))], FOLHA[2 + i % 4])
    t.tube([(0, -2), (-3, -22), (2, -44)], 2.2, 1.8, FOLHA[2:])
    for s, y in ((-1, -14), (1, -24)):
        t.blob(place([(0, 0), (7, -6), (15, -5), (10, 2), (4, 4)], s * 1, y, 0, 1) if s > 0 else [(-x, yy) for x, yy in place([(0, 0), (7, -6), (15, -5), (10, 2), (4, 4)], 0, y)], FOLHA[2:], 4)
    F_ = ramp('6a1c2c a83440 dc5a48 f49a5c ffd894')
    for a in (-62, 62, -28, 28, 0):
        t.blob(place([(-5, 2), (-8, -9), (-3, -18), (3, -18), (8, -9), (5, 2)], 2, -46, a), F_[abs(a) > 40 and 0 or 1:], 6)
    t.blob(place(ell(4.4, 4, 12), 2, -50), F_[3:], 4)
    v, w = ramp('5e8a98')[0], ramp('b8e4e4')[0]
    L = [(-32, -1), (-32, -58)] + [(-cos(e) * 32, -58 - sin(e) * 34) for e in np.linspace(0, pi, 16)] + [(32, -58), (32, -1)]
    for i in range(len(L) - 1):
        t.tube([L[i], L[i + 1]], 1.3, 1.3, [v], ink=None, smooth=False)
    e = [(cos(a) * 32, -1 + sin(a) * 12) for a in np.linspace(0, pi, 14)]
    for i in range(len(e) - 1):
        t.tube([e[i], e[i + 1]], 1.6, 1.6, [w], ink=None, smooth=False)
    t.tube([(-23, -26), (-23, -56), (-17, -72)], 1.8, 1.4, [w], ink=None)
    t.tube([(-23, -14), (-23, -19)], 1.6, 1.6, [w], ink=None, smooth=False)
    t.tube([(24, -34), (24, -54)], 1.1, 1.1, [v], ink=None, smooth=False)
    t.blob(place(ell(4.6, 4.6, 12), 0, -96), [v, w, ramp('f0ffff')[0]], 4)
    return kit.menor(t.image(), EK)


def copa(im):
    """Copa pintada já no tamanho final: tufos de folha empilhados do fundo escuro à crista clara, sem facetas."""
    a = np.asarray(im).copy()
    ox, oy = 110 * EK, 230 * EK
    alto, larg = a.shape[:2]
    F_ = ramp('0a1518 122420 1e3a2a 325636 4e7842 769a50 a8bc68 d8d88c')
    NUVENS = ((2, -160, 38, 27), (-36, -132, 32, 22), (40, -129, 32, 22), (3, -124, 42, 22), (-14, -148, 34, 24), (22, -146, 34, 24))
    tufos = []
    for n, (x, y, rx, ry) in enumerate(NUVENS):
        for i in range(26):
            e, q = rnd(i, n, 1) * 2 * pi, rnd(i, n, 2) ** .5
            u, v = x + cos(e) * q * rx, y + sin(e) * q * ry
            tufos.append((u * EK + ox, v * EK + oy, 3.4 + 2.2 * rnd(i, n, 3), 4.0 - (v - y) / ry * 1.5 - (u - x) / rx * 1.0 - (v + 140) / 45, i + n * 40))
    tufos.sort(key=lambda f: f[3] + rnd(f[4], 5) * .6)
    dentro = np.zeros((alto, larg), bool)
    for u, v, r, k, s in tufos:
        for y in range(int(v - r - 1), int(v + r + 2)):
            for x in range(int(u - r - 2), int(u + r + 3)):
                if not (0 <= x < larg and 0 <= y < alto):
                    continue
                p, q = x - u, y - v
                e = p * p * .7 + q * q * 1.1 + rnd(x, y, s) * r * 1.5
                if e > r * r:
                    continue
                c = k + (1.1 if q < -r * .25 + abs(p) * .25 and e > r * r * .25 else 0) - (1.2 if q > r * .4 else 0) + (.8 if rnd(x, y // 2, s + 3) > .9 else 0)
                a[y, x] = (*F_[int(cl(c, 1, 7))][:3], 255)
                dentro[y, x] = True
    borda = dentro & ~(np.roll(dentro, 1, 0) & np.roll(dentro, -1, 0) & np.roll(dentro, 1, 1) & np.roll(dentro, -1, 1))
    fora = borda & (np.arange(alto)[:, None] > oy - 150 * EK)
    a[fora] = (*F_[0][:3], 255)
    for i in range(9):                                           # frutos claros entre as folhas
        x, y = int(ox + (-46 + 92 * rnd(i, 51)) * EK), int(oy + (-172 + 56 * rnd(i, 52)) * EK)
        if dentro[y - 2:y + 4, x - 2:x + 4].all():
            a[y:y + 3, x:x + 3] = (*COBRE[1][:3], 255)
            a[y:y + 2, x:x + 2] = (*COBRE[4][:3], 255)
            a[y, x] = (*COBRE[5][:3], 255)
    return Image.fromarray(a)


def arvorinha():
    """Arvorezinha torta: quase do tamanho do planeta, mas ainda cabe nele."""
    t = Tela(240, 270, 110, 230)
    for a, b in (((0, 0), (-30, 10)), ((0, 0), (28, 9)), ((0, 2), (4, 16))):
        t.tube([a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 3), b], 7, 1.6, MADEIRA[1:5])
    m = t.tube([(0, 6), (-9, -34), (6, -68), (0, -112)], 14, 7, MADEIRA[1:6])
    for i in range(9):
        x = -8 + 16 * rnd(i, 3)
        t.line([(x, -8 - 8 * i), (x - 2, -20 - 8 * i)], MADEIRA[1], m)
    t.tube([(2, -72), (26, -86), (56, -92)], 6, 3, MADEIRA[1:6])
    t.tube([(-2, -84), (-20, -98), (-36, -112)], 5, 3, MADEIRA[1:6])
    t.blob(place(ell(3.6, 3.2, 10), 26, 14), COBRE[3:], 3)
    x, y = 54, -91                                               # o lampião que dá nome ao lugar
    t.tube([(x, y), (x, y + 9)], 1.5, 1.5, CORDA[1:], ink=None, smooth=False)
    y += 13
    t.blob([(x - 8, y + 1), (x, y - 6), (x + 8, y + 1)], FERRO[1:5], 4)
    t.flat([(x - 7, y + 2), (x + 7, y + 2), (x + 8, y + 21), (x - 8, y + 21)], LUZ[1], INK)
    t.flat([(x - 4, y + 4), (x + 4, y + 4), (x + 5, y + 19), (x - 5, y + 19)], LUZ[2])
    t.flat(place(ell(2.8, 5.4, 14), x, y + 13), LUZ[4])
    t.blob([(x - 9, y + 21), (x + 9, y + 21), (x + 7, y + 25), (x - 7, y + 25)], FERRO[1:5], 4)
    return copa(kit.menor(t.image(), EK))


def lista():
    um = lambda f, ax, ay, *a: (f, a, ax, ay)
    return dict(fogueira=[um('fogueira', 95, 86)], tora=[um('tora', 100, 96, 0)], caldeirao=[um('caldeirao', 95, 200)], forja=[um('forja', 150, 280)], bigorna=[um('bigorna', 75, 100)],
                lampiao=[um('lampiao', 65, 186)], cesto=[um('cesto', 65, 74)], redoma=[um('redoma', 65, 130)], arvorinha=[um('arvorinha', 110, 230)])


def trabalho(j):
    f, a, ax, ay = j
    return (globals()[f](*a), round(ax * EK), round(ay * EK))


if __name__ == '__main__':
    A.lista, A.trabalho = lista, trabalho
    A.main('acampamento.png', 'camp-atlas.js', 'AuroraCampAtlas', 'peças do Acampamento', 'acampamento.py')

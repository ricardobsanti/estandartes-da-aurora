# Efeitos das mecânicas dos Capítulos IV e V, pintados quadro a quadro em poucos tons: vapor, rajada de vento, neve rasteira, redemoinho,
# leque de gelo, chama que pega e que morre, estilhaços, neve que se solta, respingo e mergulho. O gelo que derrete vem de degelo.py.
#   python mecanicas.py            → dist/isometrico/assets/mecanicas.png e dist/isometrico/mecanicas-atlas.js
#   python prova_mec.py mecanicas vapor0 prova.png 12 4
import degelo as DG
from degelo import *
import aldeia as A

VAPOR = ramp('41557e 6c84a8 9cb4cc c8dae6 f4fbff')
VENTO = ramp('40608e 6a90b8 a0c2dc d6e9f4 ffffff')
NEVOA = ramp('34507c 5878a4 86a8ca bcd6e8 eef8fe')
FOGO = ramp('5a1420 a83418 e8701c ffb03c ffe48c fffbe4')
FUMO = ramp('20243a 343a54 505872 747c94 a0a8ba')
G2 = np.mgrid


def ruido(w, h, cel, seed, fx=0., fy=0.):
    """Ruído macio (0 a 1) em células de cel pontos."""
    x = (np.arange(w) + fx) / cel
    y = (np.arange(h) + fy) / cel
    i, j = np.floor(x).astype(int), np.floor(y).astype(int)
    a, b = x - i, y - j
    a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b)
    R = lambda m, n: np.array([[rnd(int(p) + seed * 13, int(q) + seed * 7) for p in m] for q in n])
    i0, j0 = i.min(), j.min()
    g = R(range(i0, i.max() + 2), range(j0, j.max() + 2))
    I_, J_ = i - i0, j - j0
    return (g[J_][:, I_] * (1 - a) + g[J_][:, I_ + 1] * a) * (1 - b)[:, None] + (g[J_ + 1][:, I_] * (1 - a) + g[J_ + 1][:, I_ + 1] * a) * b[:, None]


def fbm(w, h, cel, seed, fx=0., fy=0.):
    return .6 * ruido(w, h, cel, seed, fx, fy) + .4 * ruido(w, h, cel / 2, seed + 5, fx * 1.3, fy * 1.3)


def grao(x, y, seed=0, py=0):
    """Ruído macio em coordenadas quaisquer; py repete o desenho na vertical (para os ciclos)."""
    i, j = np.floor(x), np.floor(y)
    a, b = x - i, y - j
    a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b)

    def h(p, q):
        v = np.sin(p * 127.1 + (q % py if py else q) * 311.7 + seed * 74.7) * 43758.5453
        return v - np.floor(v)
    return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b


def malha(t):
    ys, xs = np.indices((t.h, t.w))
    return xs - t.ox + .5, ys - t.oy + .5


def bruma(t, D, T, lim=.3, luz=(-.5, -.8), miolo=.9, min_=4):
    """Mancha mole: onde o campo D passa de lim. O tom vem da espessura e do lado que pega luz."""
    m = D > lim
    solto, q = nd.label(m)
    if q:
        tam = nd.sum(m, solto, range(1, q + 1))
        m &= np.isin(solto, 1 + np.nonzero(tam >= min_)[0])
    S = nd.gaussian_filter(D, 1.6)
    gy, gx = np.gradient(S)
    k = (D - lim) * miolo + 3.2 * (gx * -luz[0] + gy * -luz[1]) + .3
    c = np.clip((k * len(T)).astype(int), 0, len(T) - 1)
    for _ in range(3):
        nb = np.stack([np.roll(c, s, ax) for s, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1))])
        c = np.where((nb != c).sum(0) > 2, np.sort(nb, 0)[1], c)
    t.rgb[m] = np.array(T, np.uint8)[c[m]]
    t.a |= m
    return m


def nuvem(t, lobos, T, some=0., seed=0, luz=(-.5, -.75), fx=0., fy=0., tinta=True):
    """Bola de vapor feita de gomos; some (0 a 1) abre buracos nela até não restar nada."""
    ys, xs = np.indices((t.h, t.w))
    u, v = xs - t.ox + .5, ys - t.oy + .5
    z = np.full((t.h, t.w), -1.)
    nx, ny = np.zeros_like(z), np.zeros_like(z)
    for x, y, r in lobos:
        if r < .8:
            continue
        d2 = (u - x) ** 2 + (v - y) ** 2
        q = np.sqrt(np.maximum(0, r * r - d2))
        m = (d2 < r * r) & (q + r * .12 > z)
        z[m] = (q + r * .12)[m]
        nx[m], ny[m] = ((u - x) / r)[m], ((v - y) / r)[m]
    m = z > 0
    if not m.any():
        return m
    n = fbm(t.w, t.h, 9, seed, fx, fy)
    borda = nd.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1]
    fica = n * .8 + np.minimum(borda, 9) / 9 * .34 > some * 1.2
    m &= fica
    k = .5 + .5 * (nx * luz[0] + ny * luz[1]) + (n - .5) * .24 - .16 * some
    c = np.clip((k * len(T)).astype(int), 1 if tinta else 0, len(T) - 1)
    if tinta:
        c[m & ~nd.binary_erosion(m)] = 0
    for _ in range(2):
        nb = np.stack([np.roll(c, s, ax) for s, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1))])
        c = np.where((nb != c).all(0), np.sort(nb, 0)[1], c)
    solto, q = nd.label(m)
    if q:
        tam = nd.sum(m, solto, range(1, q + 1))
        m &= np.isin(solto, 1 + np.nonzero(tam > 5)[0])
    t.rgb[m] = np.array(T, np.uint8)[c[m]]
    t.a |= m
    return m


def fita(t, pts, larg, T, seco=0., seed=0, tras=None, clarear=0):
    """Pincelada de largura variável ao longo de pts; seco abre falhas no fim do traço. tras: pontos que ficam atrás (mais escuros)."""
    p, w = np.asarray(pts, float), np.maximum(np.asarray(larg, float), .01)
    ok = w > .45
    if ok.sum() < 2:
        return
    ys, xs = np.indices((t.h, t.w))
    u, v = (xs - t.ox + .5).ravel(), (ys - t.oy + .5).ravel()
    d = np.hypot(u[:, None] - p[None, ok, 0], v[:, None] - p[None, ok, 1]) / w[None, ok]
    i = d.argmin(1)
    m = d[np.arange(len(u)), i]
    dentro = m < 1
    P, idx = p[ok], np.nonzero(ok)[0][i]
    tan = np.gradient(p, axis=0)[idx]
    l = np.hypot(tan[:, 0], tan[:, 1]) + 1e-6
    lado = ((u - P[i, 0]) * -tan[:, 1] + (v - P[i, 1]) * tan[:, 0]) / l / w[idx]       # -1 a 1: de uma beira à outra
    rel = idx / max(1, len(p) - 1)
    fio = np.array([rnd(int(q), seed) for q in range(-12, 13)])[np.clip(np.floor(lado * 3.2 + .5).astype(int) + 12, 0, 24)]
    dentro &= ~((fio < seco * (1.3 * (1 - rel) ** 1.5)) & (abs(lado) > .2))
    k = (1 - m) * 1.15 + (.2 - lado * .22)
    c = np.clip((k * (len(T) - 1) + .4 + clarear).astype(int), 0, len(T) - 1)
    if tras is not None:
        c = np.where(np.asarray(tras)[idx], np.maximum(0, c - 2), c)
    M, C_ = dentro.reshape(t.h, t.w), c.reshape(t.h, t.w)
    t.rgb[M] = np.array(T, np.uint8)[C_[M]]
    t.a |= M


# ---------- Vapor, fumaça e neve no ar ----------
def vapor(v, i, n=16, T=VAPOR):
    """Sopro de vapor: rolos moles que sobem, engordam, dobram no ar e se rasgam."""
    t = Tela(64, 96, 32, 84)
    rolos = []
    for j in range(15):
        k = (i - j * .46 + .8) / (8 + 2.6 * rnd(j, v, 8))
        if 0 < k < 1:
            z = 66 * k ** .8 * (.66 + .34 * rnd(j, v, 5)) + 2
            x = (v - 1) * z * .1 + 3.4 * sin(z * .085 - i * .2 + v * 2) * (.3 + k) + (rnd(j, v, 6) - .5) * 17 * k
            rolos.append((x, -z, 2.2 + 7 * k ** .75 * (.5 + .8 * rnd(j, v, 7)), k ** 1.5 * .97))
    fumaca(t, rolos, T, v * 3 + i * .04)
    return t.image() if t.a.any() else vapor(v, i - 1, n, T)


# ---------- Vento ----------
DX, DY = -.894, .447                                          # a rajada desce a escada: para a esquerda e para baixo da tela


def caminho(v, n=420):
    """Por onde a fita passa: ondula e, na ponta, enrola para cima."""
    A_ = (7, -6, 5)[v]
    L, rc = (128, 104, 146)[v], (11, 8, 0)[v]
    out = []
    for i in range(n):
        u = i / (n - 1)
        c = .68 if rc else 1.01
        if u < c:
            p, q = u / c * L, A_ * sin(u / c * 5.2 + v) * (1 - .25 * u)
        else:
            k = (u - c) / (1 - c)
            a = k * 5.3
            r = rc * (1 - .52 * k)
            b = A_ * sin(5.2 + v) * .83
            p, q = L + sin(a) * r, b + rc - cos(a) * r - (rc - r) * 0
        out.append((DX * p, DY * p - q))
    return np.array(out)


def rajada(v, i, n=14):
    t = Tela(210, 136, 176, 40)
    g = i / (n - 1)
    P = caminho(v)
    m = len(P)
    cab, comp = g * 1.55, .62
    k = np.arange(m) / (m - 1)
    rel = (k - (cab - comp)) / comp                            # 0 na cauda, 1 na cabeça
    w = np.where((rel > 0) & (rel < 1), np.sin(np.clip(rel, 0, 1) ** 1.7 * pi) ** .75, 0) * (4.6, 3.8, 3.2)[v] * (1 - .35 * (k > .68) * (k - .68) / .32)
    fita(t, P, w, VENTO, .5, v + 1)
    for s, (off, atr, lw) in enumerate(((9, .1, .34), (-8, .2, .28))):   # dois fios que acompanham
        r2 = (k - (cab - comp - atr)) / (comp * .8)
        w2 = np.where((r2 > 0) & (r2 < 1), np.sin(np.clip(r2, 0, 1) * pi), 0) * 4.2 * lw
        w2[k > .7] = 0
        fita(t, P + [(0, off + 3 * sin(s))], w2, VENTO[:4], .2, v + 7 + s)
    for j in range(16):                                       # flocos grandes levados junto
        u = cab - comp * rnd(j, v, 1) * 1.1
        if 0 < u < 1:
            q = P[int(u * (m - 1))] + ((rnd(j, v, 2) - .5) * 12, (rnd(j, v, 3) - .5) * 26)
            r = 1 + (rnd(j, v, 4) > .55) + (rnd(j, v, 4) > .88)
            for a in range(r):
                for b in range(r):
                    t.set(q[0] + a, q[1] + b, VENTO[4 if a + b == 0 else 2])
    return t.image()


def rasteira(v, i, n=14):
    """Véu de neve que o vento arrasta rente ao chão: fiapos compridos que correm, se abrem e se desfazem."""
    t = Tela(170, 96, 128, 34)
    g = (i + .5) / n
    u, y = malha(t)
    a, o = u * DX + y * DY * 2, (u * .447 + y * .894 * 2) * .5   # ao longo do vento e de atravessado
    c = -6 + 74 * g
    comp, larg = 20 + 26 * sin(pi * min(1, g * 1.2)), 9 + 7 * g
    o2 = o - 5 * np.sin(a * .06 + v * 2 + g * 3)
    f = (a - c) / comp
    env = np.clip(1 - np.where(f > 0, f * 1.5, -f) ** 2, 0, 1) * np.clip(1 - (o2 / larg) ** 2, 0, 1)
    r = .62 * grao(a / 17 - g * 7, o2 / 3.1 + v * 5, v + 2) + .5 * grao(a / 7 - g * 12, o2 / 1.9, v + 7)
    D = env ** .6 * (r + .12)
    bruma(t, D, NEVOA[1:], .37 + .36 * max(0, g - .35) + .3 * max(0, .2 - g), miolo=1.5, min_=3)
    for j in range(13):
        q = g * (54 + 46 * rnd(j, v, 5)) - 4
        w = (rnd(j, v, 6) - .5) * 30
        if rnd(j, v, 7) > g * .8:
            x0, y0 = DX * q + w * .5, DY * q + w * .5 - 3 - 10 * rnd(j, v, 8) * sin(pi * g)
            t.set(x0, y0, NEVOA[4]); t.set(x0 + 1, y0, NEVOA[3])
    return t.image()


def torvelinho(t, alto, r0, r1, fase, T, K=3, lim=.5, torto=0., incl=2.4, fino=7.):
    """Funil de ar: a casca da frente gira por cima da casca de trás, mais escura. K fitas por volta; fase de 0 a 1 fecha o ciclo."""
    u, y = malha(t)
    for frente in (False, True):
        sinal = 1 if frente else -1
        s = -y / alto
        for _ in range(3):                                    # a altura de cada ponto da casca depende do giro
            r = r0 + (r1 - r0) * np.clip(s, 0, 1.1) ** .85
            x = u - torto * np.sin(s * 3.4 + 2 * pi * fase)
            c = np.clip(x / r, -1, 1)
            s = (-y + sinal * np.sqrt(1 - c * c) * r * .34) / alto
        a = np.arccos(c) / (2 * pi) * (1 if frente else -1)
        q = (a + fase) * K - s * incl
        n1 = grao(s * fino + 7, (a + fase) * K * 2 + 40 * K, 5, K * 2)
        fita_ = .5 + .5 * np.cos(2 * pi * q)
        D = (fita_ ** 2.6 * .78 + .62 * n1 - .06) * np.clip(np.sin(np.clip(s, 0, 1) * pi) * 2.2, 0, 1) ** .6 * (s > 0) * (s < 1) * (abs(x) < r)
        D *= .72 + .36 * np.sqrt(1 - c * c)
        bruma(t, D, T if frente else T[:2], lim, luz=(-.3, -.7), miolo=1.7, min_=5)


def rodopio(i, n=12):
    """Redemoinho de neve que avisa a rajada."""
    t = Tela(68, 74, 34, 60)
    f = i / n
    torvelinho(t, 44, 3, 17, f, NEVOA, 3, .5, 2., 5.2, 11.)
    for j in range(14):
        a = -2 * pi * f * (1 + j % 2) + j * 1.7
        z = (j / 14 + f) % 1
        r = 6 + 17 * z
        t.set(cos(a) * r, -z * 46 + sin(a) * r * .34, NEVOA[4 if sin(a) > 0 else 2])
    return t.image()


def tufao(i, n=12):
    """Redemoinho alto e firme: o vento de pé no vão da roda e nas velas."""
    t = Tela(92, 98, 46, 84)
    V = ramp('1f5a50 2f8a72 68c49c b4ecc8 f0fff0')
    f = i / n
    torvelinho(t, 66, 5, 27, f, V, 4, .52, 2.5, 7.4, 15.)
    for j in range(12):
        a = -2 * pi * f * (1 + j % 2) + j * 2.1
        z = (j / 12 + f) % 1
        r = 9 + 26 * z
        t.set(cos(a) * r, -z * 68 + sin(a) * r * .34, V[4 if sin(a) > 0 else 1])
    return t.image()


# ---------- Gelo e neve arrancados do chão ----------
def leque(v, i, n=10):
    """Neve que espirra para a direita quando algo freia ou desliza (a arte vira para o outro lado)."""
    t = Tela(76, 56, 14, 44)
    g = (i + .7) / n
    u, y = malha(t)
    y2 = y - 20 * g * g                                        # o leque sobe, pende e cai
    r, a = np.hypot(u + 3, y2 * 1.15), np.arctan2(-y2 * 1.15, u + 3)
    fora, den = 10 + 42 * (1 - (1 - g) ** 2.2), 46 * max(0, g - .2) ** 1.15
    f = (r - den) / max(4, fora - den)
    env = np.clip(np.sin(np.clip(f, 0, 1) * pi), 0, 1) ** .55 * np.clip(1.15 - (abs(a - .62 - .1 * v) / .72) ** 2.4, 0, 1)
    ris = .75 * grao(a * 6.5 + v * 3, r / 15 - g * 2.4, v + 11) + .42 * grao(a * 13, r / 6 - g * 4, v + 17)
    D = env * ris
    D[y > 2.5] = 0
    bruma(t, D, NEVOA, .31 + .4 * max(0, g - .35), luz=(-.2, -.9), miolo=1.6)
    for j in range(12):
        b = .12 + 1.1 * rnd(j, v, 4)
        s = 50 * (1 - (1 - g) ** 1.7) * (.5 + .6 * rnd(j, v, 5))
        if g < .5 + .45 * rnd(j, v, 6):
            x, q = cos(b) * s, -sin(b) * s + 26 * g * g
            if q < 2:
                t.set(x, q, NEVOA[4])
                if j % 3 == 0:
                    t.set(x + 1, q, NEVOA[3]); t.set(x, q + 1, NEVOA[2])
    return t.image()


def desaba(v, i, n=16):
    """Neve que se solta do alto em placas, se desmancha no ar e abre uma nuvem rente ao chão."""
    t = Tela(96, 124, 48, 108)
    g = (i + .5) / n
    alto, cai = 84, .5
    u, y = malha(t)
    k = g / cai
    if k < 1.12:
        c = -alto * (1 - min(1, k) ** 2) - 5
        d = y - c
        L = np.where(d > 0, 8.5, 11 + 26 * k)                 # a cauda de pó fica para trás
        e = np.clip(1 - (u / (9 + 3 * k + 3 * np.clip(-d / 20, 0, 1))) ** 2 - (d / L) ** 2, 0, 1)
        r = .7 * grao(u / 5.2 + v * 4, (y - c) / 6.5 - 3 * k, v + 31) + .45 * grao(u / 2.5, (y - c) / 3.4 - 5 * k, v + 37)
        D = e ** .5 * (r + .24 * (1 - k))
        D[y > 1] = 0
        bruma(t, D, NEVE[2:], .38, miolo=1.5)
        for j in range(10):
            z = c - (8 + 26 * k) * rnd(j, v, 2)
            if z < -3:
                t.set((rnd(j, v) - .5) * 22 + 2 * sin(k * 5 + j), z, NEVE[6 - j % 2])
    q = (g - cai * .86) / (1 - cai * .86)
    if q > 0:
        R_ = 10 + 32 * (1 - (1 - q) ** 2.2)
        z = -y
        teto = (13 + 5 * sin(q * 3)) * np.clip(1 - (abs(u) / R_) ** 2.2, 0, 1) ** .5 * (.55 + .45 * np.clip(abs(u) / R_ * 1.6, 0, 1))
        D = np.clip(1.15 - (np.maximum(z, 0) / np.maximum(teto, .5)) ** 1.6, 0, 1) * (.72 * grao((abs(u) - R_) / 8 + v * 3, z / 6 - q * 2, v + 41) + .42 * grao((abs(u) - R_) / 3.6, z / 3.4 - q * 3, v + 43) + .12)
        D[(y > 3 - (u / 30) ** 2) | (abs(u) > R_ - 1) | (teto < 1.4)] = 0
        bruma(t, D, NEVOA, .32 + .5 * q ** 1.3, luz=(-.2, -.9), miolo=1.4)
    return t.image()


CORES = dict(gelo=GELO, pedra=ramp('0f1524 2b384f 5f7286 8496a2 b0c0c4 e4eef0'))


def estilhaco(v, i, n=14, T=GELO):
    """Algo que se parte: clarão, lascas que voam girando, quicam e somem, e o pó por baixo."""
    t = Tela(132, 108, 66, 76)
    g = i / (n - 1)
    if g > .06:
        L = [(cos(j * .9) * (6 + 30 * g ** .6), sin(j * .9) * (3 + 13 * g ** .6) - 2, (3 + 4.4 * rnd(j, v, 9)) * (.7 + .6 * g)) for j in range(7)]
        nuvem(t, L, [T[1], T[2], T[3], T[4], T[5]] if T is GELO else T[1:], .2 + .85 * g, v + 2)
    F2 = []
    for j in range(15):
        a = (j + rnd(j, v)) / 15 * 2 * pi
        sp = (.45 + .65 * rnd(j, v, 2))
        r = 54 * (1 - (1 - g) ** 2.1) * sp
        salto = .5 + .22 * rnd(j, v, 3)
        k = g / salto
        z = (34 * rnd(j, v, 4) + 12) * 4 * k * (1 - k) if k < 1 else 7 * max(0, sin(pi * min(1, (k - 1) * 2.4)))
        tam = (6.4 if j % 4 == 0 else 2.2 + 2.4 * rnd(j, v, 5)) * (1 if g < .62 else max(0, 1 - (g - .62) / .38))
        F2.append((sin(a) * r, cos(a) * r, z, tam, j, a))
    for y, x, z, tam, j, a in sorted(F2):
        if tam > .7:
            lasca(t, x, y * .5 - 8 - z, tam, j * 47 + g * 420 * (1 if j % 2 else -1), j, T)
    if g < .16:
        s = 1 - g / .16
        R_ = 21 - 7 * s
        u, y = malha(t)
        an, rr = np.arctan2(y + 14, u), np.hypot(u, (y + 14) * 1.25)
        L_ = R_ * (.3 + .95 * grao(an * 3.3 + 20 + 7 * v, np.full_like(an, i * 2.5), 63 + v) ** 1.5)
        for f, c_ in ((1, T[4]), (.7, T[5])):
            t.rgb[rr < L_ * f] = c_
        t.a |= rr < L_
    return t.image()


# ---------- Água ----------
AGUA = ramp('123a5c 20688c 46a0b8 8cd6dc d4f8f4 ffffff')


def respingo(i, n=7):
    t = Tela(30, 24, 15, 17)
    g = i / (n - 1)
    ys, xs = np.indices((t.h, t.w))
    r = 2 + 10 * g
    d = np.hypot(xs - t.ox, (ys - t.oy) * 2.1)
    t.put((abs(d - r) < 1.15 - .6 * g) & ((xs * 7 + ys * 3) % 5 > g * 3), AGUA[4 if g < .5 else 3])
    for j in range(5):
        a = -pi / 2 + (j - 2) * .5
        k = g * 1.25
        if k < 1:
            x, y = cos(a) * 9 * k, sin(a) * 11 * k + 15 * k * k
            t.set(x, y - 1, AGUA[5]); t.set(x, y, AGUA[3])
    return t.image()


def mergulho(i, n=16, T=AGUA):
    """Corpo que cai na água: coroa, coluna, gotas grossas e anéis."""
    t = Tela(124, 108, 62, 82)
    g = i / (n - 1)
    ys, xs = np.indices((t.h, t.w))
    u, v = xs - t.ox, ys - t.oy
    d = np.hypot(u, v * 2.1)
    for j in range(3):
        k = g * 1.3 - j * .2
        if 0 < k < 1:
            t.put((abs(d - (8 + 46 * k)) < 2.6 - 2 * k) & (np.sin(np.arctan2(v, u) * 7 + j * 2) > -.9 + 1.5 * k), T[4 if k < .5 else 3])
    k = cl(g / .62, 0, 1)
    if k < 1:                                                 # coroa: lençol que sobe, abre e se rasga em línguas
        for tras in (True, False):
            for j in range(13):
                a = j / 13 * 2 * pi + .1
                if (sin(a) < 0) != tras:
                    continue
                r0 = 8 + 15 * k
                h = (30 + 14 * rnd(j, 3)) * sin(pi * min(1, k * 1.05)) ** .8
                x, y = cos(a) * r0, sin(a) * r0 * .48
                P = [(x - 5.4, y + 2), (x - 3.6 + cos(a) * 5, y - h * .55), (x + cos(a) * 11, y - h), (x + 3.4 + cos(a) * 6, y - h * .5), (x + 5.4, y + 2)]
                m = t.blob(spline(P, 4), T[1:4] if tras else T[2:], 5, ink=T[0] if not tras else None)
                if k > .45:
                    t.a &= ~(m & (fbm(t.w, t.h, 6, j + 1) < (k - .45) * 1.5))
    k2 = cl((g - .16) / .66, 0, 1)
    if 0 < k2 < 1:                                            # a coluna do meio sobe depois e desaba
        h = 46 * sin(pi * k2) ** .9
        t.blob(spline([(-5, 2), (-3.4, -h * .5), (-2.4, -h * .86), (0, -h), (2.6, -h * .84), (3.2, -h * .5), (5, 2)], 4), T[2:], 4, ink=T[0])
    for j in range(16):
        a = rnd(j, 1) * 2 * pi
        k = g / (.55 + .4 * rnd(j, 2))
        if 0 < k < 1:
            x, y = cos(a) * (10 + 36 * k) * (.5 + .6 * rnd(j, 3)), sin(a) * 14 * k - (34 + 26 * rnd(j, 4)) * 4 * k * (1 - k) * .8
            r = 2.1 * (1 - .5 * k) * (.6 + .7 * rnd(j, 5))
            t.blob(place(ell(r, r * 1.25, 8), x, y), T[3:], 2, ink=T[1])
    return t.image()


# ---------- Fogo ----------
def labareda(t, x, y, w, h, fase, seed, T=FOGO, lam=0., per=0):
    """Chama em camadas: o miolo claro fica embaixo, as línguas vermelhas lambem o alto e se soltam. per fecha o ciclo."""
    u, v = malha(t)
    u, v = u - x, -(v - y)
    k = v / h
    sobe = fase * (per or 5)
    cy = max(4.2, h / 4.6)
    n1 = grao(u / max(2.6, w * .5) + seed * 3.1, v / cy - sobe, seed, per)
    n2 = grao(u / max(1.8, w * .26) + seed, v / cy * 2 - sobe * 2, seed + 4, per * 2)
    q = np.clip(k, 0, 1.3)
    eixo = lam * q ** 1.5 * h + (n1 - .5) * w * 1.1 * q
    larg = w * np.where(k < .2, .8 + k, 1.) * np.maximum(.02, 1 - q / 1.12) ** .7
    f = 1 - (abs(u - eixo) / np.maximum(.4, larg)) ** 1.5 + (n2 - .5) * .9 * np.clip(q * 1.6, 0, 1) - .42 * np.clip(q - .55, 0, 1) * (n1 < .5)
    m = (k > -.06) & (k < 1.15) & (f > .02)
    m &= v > (u / w) ** 2 * w * .55 - 2.5                     # a base é redonda
    solto, qn = nd.label(m)
    if qn:
        tam = nd.sum(m, solto, range(1, qn + 1))
        m &= np.isin(solto, 1 + np.nonzero(tam > 2)[0])
    tom = f * 1.02 - q * .92 + .3
    c = np.clip((tom * (len(T) - .2)).astype(int), 0, len(T) - 1)
    t.rgb[m] = np.array(T, np.uint8)[c[m]]
    t.a |= m
    return m


def acende(i, n=12):
    """A chama pega: faísca, clarão que sobe e língua que se acomoda na bacia."""
    t = Tela(80, 92, 40, 78)
    g = i / (n - 1)
    if i < 2:                                                 # clarão: uma bola que treme, sem pontas certinhas
        u, y = malha(t)
        r, an = np.hypot(u, (y + 8) * 1.1), np.arctan2(y + 8, u)
        R_ = (7, 12)[i] * (.72 + .6 * grao(an * 2.2 + 9, np.full_like(an, i * 3.), 7))
        t.rgb[r < R_] = FOGO[3]; t.a |= r < R_
        t.rgb[r < R_ * .8] = FOGO[4]; t.rgb[r < R_ * .55] = FOGO[5]
    h = (6, 16, 34, 52, 60, 55, 48, 42, 37, 34, 32, 31)[i]
    w = (4, 8, 14, 17, 16, 14, 12.5, 11, 10, 9.5, 9, 9)[i]
    if i:
        if i > 5:
            labareda(t, -w * .5, 0, w * .62, h * .6, i * .17 + .3, 11); labareda(t, w * .52, 0, w * .56, h * .52, i * .17 + .6, 13)
        labareda(t, 0, 0, w, h, i * .19, 3, lam=.1 * sin(i * .8))
    if 1 < i < 8:                                             # roda de fogo que abre na bacia
        k = (i - 1) / 7
        for s in (-1, 1):
            P = [(s * (4 + (8 + 22 * k) * q), -2 - 10 * sin(pi * q) * (1 - k * .4)) for q in np.linspace(0, 1, 18)]
            fita(t, P, [3.6 * (1 - k) * sin(pi * (.15 + .8 * q)) for q in np.linspace(0, 1, 18)], FOGO[2:], .2, i)
    for j in range(12):
        k = (g * 1.5 - .12 * rnd(j, 1))
        if 0 < k < 1:
            x, y = (rnd(j, 2) - .5) * 46 * k ** .7 + 3 * sin(k * 9 + j), -8 - 62 * k * (.5 + .6 * rnd(j, 3))
            t.set(x, y, FOGO[5 - int(k * 3)])
            if j % 3 == 0 and k < .6:
                t.set(x + 1, y, FOGO[3]); t.set(x, y + 1, FOGO[3])
    return t.image()


def fumaca(t, rolos, T=FUMO, seed=0):
    """Rolos de fumaça mole: (x, y, raio, ralo). Ralo (0 a 1) rasga cada um por dentro até sumir; quanto mais ralo, mais escuro."""
    u, y = malha(t)
    D, K = np.zeros((t.h, t.w)), np.zeros((t.h, t.w))
    for j, (x, v, r, ralo) in enumerate(rolos):
        if r < .8 or ralo >= 1:
            continue
        d = np.hypot((u - x), (y - v) * 1.12) / r
        n = .6 * grao((u - x) / (r * .62) + j * 7 + seed, (y - v) / (r * .62) + 5, 21 + j) + .4 * grao((u - x) / (r * .3) + j * 3, (y - v) / (r * .3), 33 + j)
        q = np.clip(1.15 - d ** 2, -1, 1) * (.35 + .95 * n) * (1 - .25 * ralo) - .55 * ralo ** 1.3
        luz = (-(u - x) * .5 - (y - v) * .8) / r * .2 + .58 - .34 * ralo + (n - .5) * .35
        m = q > D
        D[m], K[m] = q[m], luz[m]
    m = D > .27
    solto, qn = nd.label(m)
    if qn:
        m &= np.isin(solto, 1 + np.nonzero(nd.sum(m, solto, range(1, qn + 1)) > 4)[0])
    c = np.clip((K * len(T)).astype(int), 0, len(T) - 1)
    for _ in range(2):
        nb = np.stack([np.roll(c, s, ax) for s, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1))])
        c = np.where((nb != c).sum(0) > 2, np.sort(nb, 0)[1], c)
    t.rgb[m] = np.array(T, np.uint8)[c[m]]
    t.a |= m


def apaga(i, n=18):
    """A chama morre: encolhe, vira brasa e solta rolinhos de fumaça que sobem, engordam e se rasgam."""
    t = Tela(64, 104, 32, 90)
    rolos = []
    for j in range(15):
        k = (i - 2.4 - j * .62) / (7.5 + 2.2 * rnd(j, 8))
        if 0 < k < 1:
            z = 64 * k ** .85 * (.7 + .3 * rnd(j, 5)) + 4
            x = 3 * sin(z * .1 - i * .22) * (.3 + k) + (rnd(j, 6) - .5) * 19 * k
            rolos.append((x, -z, 2.2 + 6.5 * k ** .8 * (.55 + .8 * rnd(j, 7)), k ** 1.7 * .95))
    fumaca(t, rolos[::-1], FUMO, i * .05)
    if i < 7:
        h, w = (31, 26, 20, 15, 10, 7, 4)[i], (9, 8, 7, 6, 5, 4, 3)[i]
        if i < 4:
            labareda(t, -w * .5, 0, w * .6, h * .55, i * .17 + .3, 11); labareda(t, w * .5, 0, w * .55, h * .5, i * .17 + .6, 13)
        labareda(t, 1.2 * sin(i * 2), 0, w, h, i * .21, 5, FOGO if i < 4 else FOGO[:4])
    for j in range(5):
        if i < 12 - j:
            t.set((rnd(j, 3) - .5) * 9, -1 - 2 * rnd(j, 4), FOGO[3 if (i + j) % 3 else 2])
    return t.image()


def fogueira(v, i, n=12):
    """Labareda em ciclo: duas línguas baixas por trás e a alta que balança na frente."""
    t = Tela(52, 62, 26, 54)
    g = i / n
    w, h = (8.6, 7.5, 11, 5.8, 4.2, 2.8)[v], (31, 25, 41, 19, 13, 8.5)[v]
    bal = sin(2 * pi * g + v)
    if v > 3:                                                 # lume de vela: uma gota só, que balança
        labareda(t, 0, 0, w, h * (1 + .12 * sin(4 * pi * g)), g, v * 4 + 2, lam=.16 * bal, per=2)
        return t.image()
    labareda(t, -w * .55, 0, w * .62, h * (.58 + .1 * sin(2 * pi * g + 2)), g + .31, v * 4 + 11, lam=-.1, per=3)
    labareda(t, w * .58, 0, w * .56, h * (.52 + .12 * sin(2 * pi * g + 4)), g + .64, v * 4 + 13, lam=.12, per=3)
    labareda(t, 0, 0, w, h * (1 + .07 * sin(4 * pi * g)), g, v * 4 + 2, lam=.11 * bal, per=3)
    return t.image()


BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.


def nevoa(v, i, n=16):
    """Névoa de esporos, em ciclo: um lençol baixo e largo que revolve sobre si mesmo, de beira pontilhada."""
    t = Tela(124, 66, 62, 50)
    g = 2 * pi * i / n
    u, y = malha(t)
    dx, dy = .55 * cos(g), .55 * sin(g)
    e = (u / 56) ** 2 + ((y + 15) / (21 + 5 * np.sin(u / 17 + v * 2 + g))) ** 2
    n1 = grao(u / 19 + dx + 9 * v, y / 9.5 + dy + 5, 71 + v)
    n2 = grao(u / 8.5 - dx * 1.6 + 30, y / 5 - dy * 1.6 + 9 * v, 77 + v)
    D = np.clip(1.1 - e, -1, 1) * (.15 + .95 * n1 + .35 * n2)
    ys, xs = np.indices(D.shape)
    B = BAYER[ys % 4, xs % 4]
    m = D > .3 + .24 * B
    S = nd.gaussian_filter(D, 1.8)
    gy, gx = np.gradient(S)
    k = (D - .3) * .85 + 4.2 * (gx * .45 + gy * .85) + .16 + (B - .5) * .1
    T = FUMO
    c = np.clip((k * len(T)).astype(int), 0, len(T) - 1)
    t.rgb[m] = np.array(T, np.uint8)[c[m]]
    t.a |= m
    return t.image()


def explosao(i, n=16):
    """Estouro de fogo: clarão, bola que ferve e se rasga, e a fumaça escura que fica."""
    t = Tela(132, 128, 66, 96)
    g = (i + .5) / n
    u, y = malha(t)
    sobe = 26 * g
    r, a = np.hypot(u, (y + 12 + sobe) * 1.12), np.arctan2(y + 12 + sobe, u)
    R_ = 44 * (1 - (1 - g) ** 3) + 6
    e = 30 / R_                                               # o desenho cresce junto com a bola, sem raiar do centro
    n1 = grao(u * e / 8.5 + 20, (y + sobe) * e / 8.5 + 20 + g * 1.5, 51)
    n2 = grao(u * e / 4.2 + 30, (y + sobe) * e / 4.2 + 30 + g * 3, 53)
    D = np.clip(1.25 - (r / R_) ** 2.2, -1, 1) * (.3 + .8 * n1 + .34 * n2)
    if g > .22:                                               # a fumaça aparece por baixo do fogo e fica
        bruma(t, D, FUMO, .3 + 1.25 * max(0, g - .4) ** 1.2, miolo=1.)
    lim = .34 + 1.3 * max(0, g - .1)
    m = D > lim
    c = np.clip(((D - lim) * 2.1 + .5 - g * .55 + (n2 - .5) * .4) * len(FOGO), 0, len(FOGO) - 1).astype(int)
    t.rgb[m] = np.array(FOGO, np.uint8)[c[m]]
    t.a |= m
    if i < 2:
        an, rr = np.arctan2(y + 13, u), np.hypot(u, (y + 13) * 1.1)
        L_ = (15 + 13 * i) * (.62 + .8 * grao(an * 3.1 + 12, np.full_like(an, i * 2.), 57) ** 1.4)
        for f, c_ in ((1, 3), (.84, 4), (.62, 5)):
            t.rgb[rr < L_ * f] = FOGO[c_]
        t.a |= rr < L_
    for j in range(16):
        q = rnd(j, 61) * 2 * pi
        k = g / (.5 + .45 * rnd(j, 62))
        if .05 < k < 1:
            d = 58 * (1 - (1 - k) ** 2) * (.6 + .5 * rnd(j, 63))
            x, v = cos(q) * d, sin(q) * d * .6 - 12 - 30 * 4 * k * (1 - k) * rnd(j, 64)
            t.set(x, v, FOGO[5 - int(k * 3)]); t.set(x + 1, v, FOGO[4 - int(k * 3)])
            if j % 3 == 0:
                t.set(x, v + 1, FOGO[2])
    return t.image()


def brota(v, i, n=12):
    """Cristais que nascem do chão: as pontas furam, crescem uma depois da outra e assentam."""
    t = Tela(64, 56, 32, 44)
    g = (i + 1) / n
    F2 = []
    for j in range(8):
        a = j / 8 * 2 * pi + v
        ini = .5 * rnd(j, v, 71)
        k = cl((g - ini) / .42, 0, 1)
        if k <= 0:
            continue
        k = 1 + 1.9 * (k - 1) ** 3 + .9 * (k - 1) ** 2         # passa um pouco do ponto e volta
        h = (11 + 15 * rnd(j, v, 72)) * k * (1.15 if sin(a) < 0 else .8)
        F2.append((sin(a) * 5, cos(a) * 14, h, 2.6 + 2.4 * rnd(j, v, 73), cos(a) * 22, j))
    for y, x, h, w, inc, j in sorted(F2):
        if h < 2:
            continue
        P = place([(-w, 1.5), (-w * .8, -h * .7), (-w * .1, -h), (w * .7, -h * .74), (w, 1.5)], x, y, inc)
        m = t.flat(P, GELO[3], GELO[0])
        t.put(t.mask(place([(w * .15, 1.5), (-w * .05, -h), (w * .7, -h * .74), (w, 1.5)], x, y, inc)) & m, GELO[2])
        t.line(place([(-w * .45, 0), (-w * .45, -h * .66)], x, y, inc), GELO[5], m)
    for j in range(7):
        k = (g - .1 * j) * 1.6
        if 0 < k < 1:
            t.set((rnd(j, v, 75) - .5) * 40, -6 - 24 * k * rnd(j, v, 76), GELO[5])
    return t.image()


def faisca(i, n=8):
    """Cintilação: uma estrelinha de quatro pontas que abre e fecha."""
    t = Tela(20, 20, 10, 10)
    r = (1, 2, 4, 6, 5, 3, 2, 1)[i]
    for q in range(-r, r + 1):
        c = AGUA[5] if abs(q) < r * .55 else AGUA[4] if abs(q) < r else AGUA[3]
        t.set(q, 0, c); t.set(0, q, c)
    if r > 3:
        for a in (-1, 1):
            for b in (-1, 1):
                t.set(a, b, AGUA[4])
    return t.image()


un = lambda f, k, ax, ay: [(f, (i,), ax, ay) for i in range(k)]
dv = lambda f, v, k, ax, ay: [(f, (v, i), ax, ay) for i in range(k)]
PECAS = {**DG.PECAS,
         **{f'vapor{v}': dv('vapor', v, 16, 32, 84) for v in range(3)}, **{f'rajada{v}': [('rajada', (v, i), 176, 40) for i in range(1, 12)] for v in range(3)}, **{f'rasteira{v}': dv('rasteira', v, 14, 128, 34) for v in range(2)},
         'rodopio': un('rodopio', 12, 34, 60), 'tufao': un('tufao', 12, 46, 84), **{f'leque{v}': dv('leque', v, 10, 14, 44) for v in range(2)}, **{f'desaba{v}': dv('desaba', v, 16, 48, 108) for v in range(2)},
         **{f'estilhaco{v}': dv('estilhaco', v, 13, 66, 76) for v in range(2)}, 'respingo': un('respingo', 7, 15, 17), 'mergulho': un('mergulho', 16, 62, 82),
         'explosao': un('explosao', 16, 66, 96), **{f'brota{v}': dv('brota', v, 12, 32, 44) for v in range(2)}, 'faisca': un('faisca', 8, 10, 10),
         'acende': un('acende', 12, 40, 78), 'apaga': un('apaga', 18, 32, 90), **{f'fogueira{v}': dv('fogueira', v, 12, 26, 54) for v in range(6)}, **{f'nevoa{v}': dv('nevoa', v, 16, 62, 50) for v in range(2)}}


def trabalho(j):
    f, a, ax, ay = j
    k = EK if f in ('cortina', 'casulo', 'seca') else 1
    return (globals()[f](*a), round(ax * k), round(ay * k))


if __name__ == '__main__':
    A.lista, A.trabalho = lambda: PECAS, trabalho
    A.main('mecanicas.png', 'mecanicas-atlas.js', 'AuroraMecanicasAtlas', 'efeitos das mecânicas dos Capítulos IV e V', 'mecanicas.py')

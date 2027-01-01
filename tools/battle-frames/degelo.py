# Gelo que derrete perto do fogo (Capítulos IV e V), pintado quadro a quadro: a ponta arredonda, a lâmina afina e racha, um pedaço
# se solta e se parte no chão, a água escorre e vira poça. De trás para a frente, é o gelo que volta a se fechar.
# Cada lâmina é redesenhada em cada quadro; nada é recortado nem achatado. mecanicas.py junta tudo numa folha só.
import encosta as E
from encosta import *

MOLHADO = ramp('101c38 1b3a60 2f6a98 62acd0 b4e2f0 f4fdff')
POCA = ramp('0c1830 16304e 24527c 4484ac 92cce0 f0fcff')
MORNO = (255, 218, 168)
suave = lambda k: (lambda v: v * v * (3 - 2 * v))(cl(k, 0, 1))
QC, QB = 30, 24                                              # quadros da cortina e do casulo
SEG = 2.6                                                    # segundos do derretimento (slope-rules.js)


def topo(w, h, m, seed, n=11):
    """Contorno da lâmina: da ponta facetada (m=0) à corcova mole (m=1)."""
    P = [(-1, 0.), (-.86, .72), (-.2, 1.), (.5, .8), (1, 0.)]
    out = []
    for i in range(n * 2 + 1):
        u = -1 + i / n
        a = next(j for j in range(4) if u <= P[j + 1][0] + 1e-6)
        k = (u - P[a][0]) / (P[a + 1][0] - P[a][0])
        reto = P[a][1] + (P[a + 1][1] - P[a][1]) * k
        mole = (1 - abs(u) ** 2.6) ** .5 * (.86 + .1 * sin(u * 5 + seed) + .06 * sin(u * 11 + seed * 2 + m * 5))
        q = suave(m * 2.4)
        out.append((u * w, -h * (reto * (1 - q) + mole * q)))
    return out + [(w * .7, w * .3), (0, w * .42), (-w * .7, w * .3)]


def lamina(t, x, y, w, h, a, seed, m, i, corte=None):
    """Lâmina de gelo com m derretido (0 a 1). corte: fração da altura que já se soltou."""
    if h < 3:
        return None
    T = [tuple(int(p + (q - p) * min(1, m * 1.8)) for p, q in zip(c, d)) for c, d in zip(GELO, MOLHADO)]
    pts = topo(w, h, m, seed)
    if corte:                                                 # quebra serrilhada, que o calor vai comendo
        H = -h * corte
        q = suave(m * 1.9)                                     # recém-quebrada é torta e aguda; logo vira um dorso liso
        pts = [(px, max(py, H + (1 - q) * (px / w * h * .07 + 3.2 * (1 if int((px + w) / w * 2.4 + seed) % 2 else -1)) + q * h * .1 * (px / w) ** 2)) for px, py in pts]
    p = place(pts, x, y, a * (1 - m * .6))
    k = t.blob(p, T[1:5], w * 1.15, bias=-.02 + .05 * m, ink=GELO[0])
    alto = h * (corte or 1)
    face = place([(-w * .1, w * .3), (-w * .18, -alto), (w * .5, -alto * .84), (w, 0)], x, y, a)
    if m < .55:                                               # o lado de sombra some quando a quina se desfaz
        t.put(t.mask(face) & k & (np.indices(k.shape).sum(0) % 2 < (2 if m < .3 else 1)), T[1])
    if m < .45:
        t.line(place([(-w * .1, 0), (-w * .2, -alto + 4)], x, y, a), T[4], k)
    t.line(place([(-w * .62, -alto * (.3 + .3 * m)), (-w * .5, -alto * (.62 + .2 * m))], x, y, a), T[5], k)
    if m > .02:                                               # fios d'água descendo e a beira quente, do lado do fogo
        for j in range(2 if w > 12 else 1):
            u = (rnd(j, seed) - .5) * 1.2 * w
            f = (i * (.075 + .04 * rnd(j, seed, 2)) + rnd(j, seed, 3)) % 1
            y0 = -alto * (1 - f) * .92
            t.line(place([(u, y0), (u + .4, min(0, y0 + 10 + 12 * f))], x, y, a), T[4], k)
            t.line(place([(u, min(0, y0 + 9 + 12 * f)), (u, min(0, y0 + 13 + 12 * f))], x, y, a), (255, 255, 255), k)
        rim = k & ~np.roll(k, 2, 1)
        ys = np.indices(k.shape)[0]
        t.put(rim & (ys - t.oy > y - alto * .8) & (ys - t.oy < y - alto * .3), MORNO)
    return k


def racha(t, x, y, w, h, alt, seed, m):
    """Trinca que atravessa a lâmina na altura em que ela vai ceder."""
    pts = [(-w + 2 * w * i / 6, -h * alt + (3.4 if i % 2 else -3.4) * (.6 + rnd(i, seed))) for i in range(int(2 + 5 * m))]
    if len(pts) > 1:
        t.line([(x + a, y + b) for a, b in pts], (255, 255, 255), t.a)
        t.line([(x + a, y + b + 1.6) for a, b in pts], GELO[0], t.a)


def lasca(t, x, y, r, a, seed, T=None):
    """Estilhaço facetado, com um lado claro e outro escuro."""
    T = T or GELO
    P = [(-r, r * .2), (-r * .3, -r * .9), (r * .8, -r * .5), (r, r * .3), (r * .1, r * .8)]
    m = t.blob(place(P, x, y, a), T[2:5], r, bias=.04, ink=T[0])
    t.put(t.mask(place([(r * .1, -r * .2), (r * .8, -r * .5), (r, r * .3), (r * .1, r * .8)], x, y, a)) & m, T[2])
    t.line(place([(-r * .5, 0), (-r * .2, -r * .7)], x, y, a), T[5], m)


def queda(t, x, y, w, h, alt, seed, s, lado):
    """O pedaço de cima depois de s segundos solto: tomba, cai e se parte no chão."""
    pe = h * alt
    cai = .38
    if s < cai:
        k = s / cai
        cx, cy = x + lado * 20 * k, y - pe - h * (1 - alt) * .45 + pe * k * k
        pts = [(px, py) for px, py in topo(w * .92, h * (1 - alt), .15, seed)]
        q = place([(a, b + h * (1 - alt) * .45) for a, b in pts], cx, cy, lado * 62 * k * k)
        m = t.blob(q, GELO[1:5], w, bias=.02, ink=GELO[0])
        t.line(place([(-w * .2, h * (1 - alt) * .3), (-w * .25, -h * (1 - alt) * .3)], cx, cy, lado * 62 * k * k), GELO[5], m)
        for j in range(5):
            t.dots([(cx + (rnd(j, seed) - .5) * 26, cy - 10 - 16 * rnd(j, seed, 2) * k)], GELO[5])
    elif s < cai + .62:
        k = (s - cai) / .62
        px, py = x + lado * 22, y + 2
        for j in range(8):
            an = (j + rnd(j, seed)) / 8 * 2 * pi
            r = 32 * (1 - (1 - k) ** 2) * (.5 + .6 * rnd(j, seed, 2))
            z = 26 * rnd(j, seed, 3) * sin(pi * min(1, k * 1.5))
            lasca(t, px + cos(an) * r, py + sin(an) * r * .5 - z, max(1.6, (5.5 - 3.6 * k) * (.6 + .6 * rnd(j, seed, 4))), j * 50 + k * 260 * (1 if j % 2 else -1), j)
        if k < .3:
            t.blob(place(spline([(-15, 0), (-7, -5), (-4, -14), (1, -6), (8, -11), (8, -3), (17, 1), (6, 4), (-6, 5)], 4), px, py, 0, .7 + k), MOLHADO[3:], 5, ink=None)


def poca(t, k, s, seed, L=58, i=0):
    """Poça que se espalha ao longo da passagem (a linha do chão sobe ou desce com s)."""
    if k <= .04:
        return
    e = suave(k)
    P = []
    for j in range(16):
        a = j / 16 * 2 * pi
        r = .78 + .3 * rnd(j, seed) * (1 if j % 2 else .5)
        u, v = cos(a) * L * e * r, sin(a) * 17 * (.35 + .65 * e) * r
        P.append((u + 2, s * u * .5 + v + 6))
    m = t.blob(spline(P, 4), POCA[1:4], 6, light=(.3, .8), bias=.05, ink=POCA[0])
    dentro = nd.binary_erosion(m, iterations=2)
    ys, xs = np.indices(m.shape)
    u, v = xs - t.ox, ys - t.oy
    d = v - s * u * .5 - 6
    t.put(dentro & (abs(d + 5 + 2.4 * np.sin(u * .12 + seed)) < .9) & (np.sin(u * .2 + i * .35) > .1), POCA[4])
    for j in range(3):                                        # onde pinga, a água abre em anéis
        f = (i * .12 + j / 3) % 1
        cx = (rnd(j, seed, 5) - .5) * L * 1.1 * e
        r = 2 + 11 * f
        q = np.hypot(u - cx, (v - s * cx * .5 - 8) * 2)
        t.put(dentro & (abs(q - r) < 1.1 - .5 * f), POCA[5 if f < .4 else 4])


LAMINAS = [(-50, 62, 11, -4), (-31, 86, 14, 3), (-9, 104, 17, -2), (15, 92, 15, 4), (36, 74, 13, -3), (53, 50, 10, 5)]


def cortina(k, i):
    """Gelo que fecha a passagem, no quadro i do derretimento. k: 0 porta norte; 1 portas leste e oeste."""
    t = Tela(240, 260, 120, 190)
    s = 1 if k == 0 else -1
    g = i / (QC - 1)
    poca(t, cl((g - .06) / .8, 0, 1), s, k + 3, i=i)
    for fila in (0, 1):
        for j, (x, h, w, a) in sorted(enumerate(LAMINAS), key=lambda q: s * q[1][0]):
            atraso = .02 + .26 * rnd(j, 7 + k, fila)
            m = cl((g - atraso) / (.97 - atraso - .1 * rnd(j, k)), 0, 1)
            some = m ** 1.35
            if fila == 0:
                X, Y, W, H, an = x * 1.05, s * x * .5 - 6, w * .8, h * .8, a * 1.6 + 5
            else:
                X, Y, W, H, an = x * .96 + 6, s * x * .48 + 5, w, h * (.62 if j % 2 else .8), a
            solta = {(0, 2): (.24, .56), (1, 1): (.38, .5), (0, 4): (.5, .5), (1, 3): (.15, .6)}.get((fila, j))   # quando e onde cede
            corte = None
            if solta:
                q, alt = solta
                if g > q:
                    corte = alt
                    H2 = H * max(alt, 1 - some)
                    lamina(t, X, Y, W * (1 - .25 * m), min(H2, H * (1 - some) / 1.) if 1 - some < alt else H, an, j + 9 * (1 - fila), m, i, corte if 1 - some > alt else None)
                    queda(t, X, Y + 6, W, H, alt, j + k * 5, (g - q) * SEG, 1 if j % 2 else -1)
                    continue
                lamina(t, X, Y, W * (1 - .25 * m), H * (1 - some), an, j + 9 * (1 - fila), m, i)
                if g > q - .12:
                    racha(t, X, Y, W, H, alt, j, (g - q + .12) / .12)
                continue
            lamina(t, X, Y, W * (1 - .25 * m + .2 * max(0, m - .6)), H * (1 - some), an, j + 9 * (1 - fila), m, i)
    for j, x in enumerate((-46, -16, 16, 44)):                # a neve do pé vai junto
        m = suave((g - .12 - .1 * rnd(j, k)) / .8)
        if m < .93:
            monte(t, x, s * x * .5 + 13 + 3 * m, 23 * (1 - .45 * m), 11 * (1 - .85 * m) + 1, j + k)
    return kit.menor(t.image(), EK)


def casulo(i):
    """O gelo em volta do baú: afina, abre uma janela e escorre. O baú de verdade aparece por dentro (a arte da sala o desenha atrás)."""
    t = Tela(190, 170, 95, 124)
    g = i / (QB - 1)
    e = suave(g)
    poca(t, cl((g - .05) / .7, 0, 1), 0, 8, 52, i)
    agua = (t.rgb.copy(), t.a.copy())
    base = [(-48, 6), (-52, -30), (-34, -66), (-8, -82), (20, -72), (46, -42), (50, 2), (30, 17), (-22, 18)]
    P = [(x * (1 + .04 * sin(g * 9 + j) * min(1, g * 4)), (y if y > 0 else y * (1 - .52 * e - .1 * rnd(j, 4) * e)) + 3 * sin(g * 7 + j * 2) * e) for j, (x, y) in enumerate(base)]
    T = [tuple(int(p + (q - p) * min(1, g * 1.8)) for p, q in zip(c, d)) for c, d in zip(GELO, MOLHADO)]
    F_ = spline(P, 6) if g > .1 else P
    m = t.blob(F_, T[1:5], 22, bias=-.06 + .05 * g, ink=GELO[0])
    S_ = lambda q, c: t.put(t.mask(q) & m, c)
    ys, xs = np.indices(m.shape)
    u, v = xs - t.ox, ys - t.oy
    S_([(-28, -4), (0, 9), (28, -5), (28, -30), (0, -18), (-28, -30)], (20, 40, 74))
    S_([(-28, -30), (0, -18), (28, -30), (24, -42), (-2, -50), (-26, -42)], (32, 60, 98))
    S_([(-3, -22), (4, -22), (4, -10), (-3, -10)], LUZ[2])
    q = 1 - e * .55
    for a, b, c in (((-44, -26), (-30, -62), 4), ((-30, -62), (-8, -78), 5), ((24, -66), (42, -38), 3), ((-34, 4), (-40, -22), 2), ((30, 8), (40, -24), 1), ((-4, -46), (8, -72), 4)):
        t.line([(a[0], a[1] * q), (b[0], b[1] * q)], T[c], m)
        t.line([(a[0] + 1, a[1] * q), (b[0] + 1, b[1] * q)], T[c], m)
    if g > .04:
        for j in range(5):
            x = (-40, -19, 6, 24, 41)[j]
            f = (i * (.06 + .03 * rnd(j, 2)) + rnd(j, 3)) % 1
            y = -74 * q * (1 - f)
            t.line([(x, y), (x + .5, y + 7 + 9 * f)], T[4], m)
            t.line([(x + .5, y + 7 + 9 * f), (x + .5, y + 11 + 9 * f)], (255, 255, 255), m)
        for x0, seed, ini in ((-20, 1, .1), (26, 4, .2)):     # trincas que descem do alto
            L = [(x0 + (rnd(n, seed) - .5) * 13 + n * (4 if seed == 1 else -3), (-72 + n * 10) * q) for n in range(int(1 + 7 * cl((g - ini) * 5, 0, 1)))]
            if len(L) > 1:
                t.line([(a + 1, b + 1) for a, b in L], GELO[1], m)
                t.line(L, (255, 255, 255), m)
        t.put(m & ~np.roll(m, 2, 1) & (v < -14) & (v > -56 * q), MORNO)
    if g > .34:                                               # o gelo fino abre na frente e a borda recua até o pé
        k = (g - .34) / .64
        furo = np.zeros(m.shape, bool)
        for j, (x, y, r, ini) in enumerate(((-8, -24, 46, 0.), (20, -34, 44, .1), (-28, -14, 40, .2), (4, -50, 46, .26), (36, -10, 40, .34), (-40, -40, 40, .3))):
            r *= suave((k - ini) * 1.02) * 1.15
            if r > 1:
                furo |= np.hypot(u - x, (v - y * (.6 + .4 * q)) * 1.15) < r + min(3, r * .2) * np.sin(np.arctan2(v - y, u - x) * 4 + j * 2)
        pe = 17 * np.sqrt(np.maximum(0, 1 - (u / 50) ** 2)) - 17 * (1 - suave(k * .98 - .12)) + 2 * np.sin(u * .22 + 1)
        furo &= v < pe
        casca = m & ~furo
        rim = casca & nd.binary_dilation(furo & m, iterations=2)
        t.put(rim & ((v > -40) | (ys % 2 > 0)), T[5] if k < .8 else T[4])
        sai = furo & (m | nd.binary_dilation(m))
        t.rgb[sai], t.a[sai] = agua[0][sai], agua[1][sai]
        solto, n = nd.label(casca)                            # farelo de gelo não fica no ar
        for j in range(1, n + 1):
            if (solto == j).sum() < 60 or v[solto == j].max() < -3:
                t.rgb[solto == j], t.a[solto == j] = agua[0][solto == j], agua[1][solto == j]
    for j, x in enumerate((-34, 0, 34)):
        q = suave((g - .15) / .8)
        if q < .9:
            monte(t, x, 17 - abs(x) * .2 + 3 * q, 24 * (1 - .4 * q), 9 * (1 - .8 * q) + 1, x + 50)
    return kit.menor(t.image(), EK)


def seca(k, i):
    """A poça que fica na passagem aberta e vai sumindo (k como na cortina; 2: a do casulo)."""
    t = Tela(240, 120, 120, 50)
    g = i / 7
    poca(t, 1 - g * .78, (1, -1, 0)[k], (3, 4, 8)[k], 58 if k < 2 else 52, i * 3)
    return kit.menor(t.image(), EK)


PECAS = dict(cortinaN=[('cortina', (0, i), 120, 190) for i in range(QC)], cortinaO=[('cortina', (1, i), 120, 190) for i in range(QC)], casulo=[('casulo', (i,), 95, 124) for i in range(QB)],
             secaN=[('seca', (0, i), 120, 50) for i in range(8)], secaO=[('seca', (1, i), 120, 50) for i in range(8)], secaB=[('seca', (2, i), 120, 50) for i in range(8)])

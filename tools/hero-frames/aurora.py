# Aurora (0.53): a heroína original — mesmo capuz baixo de friso dourado, mesmo rosto, mesmas proporções e cores —
# separada em peças (cabeça, mechas, tronco, capa, braços, pernas, lanterna, lâmina) para cada uma ter movimento próprio.
# Cabeça, tronco e pelerine são mapas de pontos; capa e mechas são pano que ondula ponto a ponto; nada estica nem gira.
# As poses de cambalhota e de joelhos partem dos quadros originais (base/actions.png).
# Uso: python aurora.py                     grava as folhas e mostra as medidas
#      python aurora.py prova.png clip:quadro,… colunas zoom
import math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, '..', 'battle-frames'))
from pintura import *

W, H, AX, AY = 112, 112, 56, 86                               # os pés ficam em (AX, AY)
FRENTE, COSTAS, LADO = 0, 1, 2
PI, C, S = math.pi, math.cos, math.sin
K = .78                                                       # as poses são descritas numa figura de 46 pontos; a original tem 36

# Cores tiradas dos quadros originais. 0–4 capa, g G Y friso, r h H O cabelo, s S T pele, p face, m l w W pano claro e lâmina,
# c b B D couro, a A L lanterna, # tinta.
COR = {k: tuple(int(v[i:i + 2], 16) for i in (0, 2, 4)) for k, v in {
    '#': '0b0a12', '0': '0c2a35', '1': '134552', '2': '1d5d69', '3': '2a727d', '4': '43929a', 'g': '94631f', 'G': 'dca23c', 'Y': 'fbd27a',
    'r': '64220f', 'h': '933a19', 'H': 'b9532a', 'O': 'd97836', 'o': 'f09a50', 's': 'd99a7c', 'S': 'f6c7a4', 'T': 'ffe0c4', 'p': 'ee9f86',
    'm': '8f7a5c', 'l': 'd6c3a0', 'w': 'f0e0c2', 'W': 'fff6e2', 'c': '2b1b18', 'b': '492e26', 'B': '6b4537', 'D': '90634a',
    'a': 'b4530f', 'A': 'f0a01c', 'L': 'ffe65a', 'e': '8fa9b0'}.items()}
TINTA = COR['#']
TEAL = [COR[k] for k in '01234']
DENTRO = [COR['#'], (9, 28, 38), COR['0'], (17, 56, 68)]
COURO = [COR[k] for k in 'cbBD']
PELE = [COR[k] for k in 'sST']

BASE = dict(v=FRENTE, up=0., cr=0., lean=0., legs=((-3, 0.), (3, 0.)), hand=(-11, -11.6), ang=122., elb=1., back=False, sword=True,
            off=(9., -12.6), offb=False, lant=True, sw=0., cape=(0., 0., 0.), wave=0., flu=0., head=(0., 0.), eye=0, mouth=0, tw=0.)


def lerp(a, b, k):
    return a + (b - a) * k


def ell(x, y, rx, ry, n=18, a0=0., a1=2 * PI):
    return [(x + C(a) * rx, y + S(a) * ry) for a in np.linspace(a0, a1, n, endpoint=a1 - a0 < 6.2)]


# ---------- Mapas de pontos ----------
def linhas(s):
    L = s.split()
    assert len({len(l) for l in L}) == 1, [(l, len(l)) for l in L]
    return L


CABECA_F = linhas("""
........33222........
......433222211......
.....43322222211.....
....43322GYG22211....
...4322GGY#YGG2211...
...322GY##h##YG211...
..322GY#hhHhh#YG211..
..32GY#hOOHhHh#YG21..
.32GY#hOoOHhhHh#YG21.
.3GY#hOOOHhsHHHh#YG1.
32GY#OOHHhSSHHHh#YG21
32G#OH##sSSTS##hHh#G1
.2#hOhW#SSSSS#WhHh#1.
..hHOhW#SSTSS#WhHhr..
..hHOhSSSSSSSSShHhr..
..rHHhpSSSSSSSprHhr..
...hHr.sSSSSSs.rhr...
""")
CABECA_C = linhas("""
........33G22........
......4332m2222......
.....43322m22221.....
....433222m222221....
...4332222m2222211...
...4322222m2222211...
..43322222m22222211..
..43222222222222221..
.4332222222222222211.
.4322222222222222211.
.G322221222212222211G
.1GG222122221222GG11.
..11GGG212221GGG111..
...1111GGGOGGG1110...
....1111111111110....
......000000000......
""")
CABECA_L = linhas("""
........3332221........
......43322222222G.....
.....432222222222GG#...
....4322222222GYY####..
....432222222GG#hHHHh..
...432222222GY#hooOHHh.
...43222222GG#hOOHhHHHr
...42222221GY#hHhhSShHr
...322221GY#hHhsS##TS..
....3221GY#rhHrsSW#TT..
....2211GY#rhHrsSW#STT.
.....21GY#rhHhsSSSSSS..
......1GG#rhHrspSSSs...
......1GG0#rhr.sSss....
......111G0............
""")
TRONCO_F = linhas("""
..0lwwwl0..
.0lwWWWwl0.
.0lwWlWwl0.
.0mlwlwlm0.
hbbBGYGBbbh
bBmbGOGbmBb
lm22bgb22ml
m.2223222.m
""")
PELERINE_F = linhas("""
....43220GYG02221....
..4332220gOg0222211..
.43222GG00000GG22211.
.322GGg.......gGG221.
.GGGg...........gGGG.
""")
TRONCO_L = linhas("""
..00lw..
.0lwwWw.
.0lwWWw.
.0mlwwl.
bbBBbGYb
.bBbbbgb
.12222lm
..1222..
""")


def peca(t, L, x, y, ink=True, troca=None):
    """Cola um mapa com o canto em (x, y), com um contorno de tinta por fora."""
    x, y = int(round(x)), int(round(y))
    if ink:
        m = np.zeros_like(t.a)
        for j, l in enumerate(L):
            for i, c in enumerate(l):
                if c != '.':
                    m[y + j + t.oy, x + i + t.ox] = True
        t.ink(m, TINTA)
    for j, l in enumerate(L):
        for i, c in enumerate(l):
            if c != '.':
                t.set(x + i, y + j, COR[c])


# ---------- Pano ----------
def pano(t, A, B, ang, comp, abre=0., fase=0., amp=.3, dobra=0., tons=TEAL, pregas=2.5, dentes=0, dente=2.2, friso=True, luz=0.):
    """Pano preso entre A e B, que sai no ângulo dado e ondula do ombro para a ponta. Devolve a mancha."""
    n = 44
    p, a = [(0., 0.)], 0.
    for i in range(n):
        v = (i + 1) / n
        a = math.radians(ang + dobra * v) + amp * v * S(fase - 4.2 * v)
        p.append((p[-1][0] + C(a) * comp / n * 1.3, p[-1][1] + S(a) * comp / n * 1.3))
    p = np.array(p)
    A, B = np.array(A, float), np.array(B, float)
    d = B - A
    L = max(.01, np.hypot(*d))
    uu, vv = {}, {}
    for u in np.linspace(0, 1, 90):
        z = 1 + (dente / comp * (abs(((u * dentes) % 1) - .5) * -2 + .5) if dentes else -.12 * (2 * u - 1) ** 2)
        for v in np.linspace(0, 1, 70):
            w = v * z
            f = w / 1.3 * n
            i = min(n - 1, int(f))
            q = A + d * u + p[i] + (p[i + 1] - p[i]) * (f - i) + d / L * (u - .5) * 2 * abre * w ** .8
            k = (int(round(q[1])) + t.oy, int(round(q[0])) + t.ox)
            if 0 <= k[0] < t.h and 0 <= k[1] < t.w:
                uu[k], vv[k] = u, (z - w) * comp
    m = np.zeros_like(t.a)
    for k in uu:
        m[k] = True
    t.ink(m, TINTA)
    t.a |= m
    for k, u in uu.items():
        r = vv[k]
        v = 1 - r / comp
        f = S(2 * PI * (pregas * u + .1 * S(fase - 3 * v)) + 1.2) * min(1, .35 + v) + luz - .25 * max(0, u - .6)
        g = 3 if f > .6 else 2 if f > -.55 else 1
        if f > .95 and v > .55 and len(tons) > 4:
            g = 4
        t.rgb[k] = tons[min(g, len(tons) - 1)]
    if friso:
        for k, u in uu.items():                                # friso: última linha antes da borda da barra
            fora = [(k[0] + 1, k[1]), (k[0], k[1] - 1), (k[0], k[1] + 1), (k[0] - 1, k[1])]
            if vv[k] < 1.7 and .02 < u < .98 and any(q not in uu for q in fora[:3]):
                f = S(2 * PI * pregas * u + 1.2)
                t.rgb[k] = COR['Y' if f > .45 else 'G' if f > -.7 else 'g']
    return m


def mecha(t, x, y, comp, ang, fase, flu, tons='rhHO', larg=2):
    """Mecha de cabelo: dois fios na raiz, um na ponta; a ponta atrasa em relação à raiz."""
    a, q = math.radians(ang), [(x, y)]
    for i in range(int(comp * 2)):
        v = i / (comp * 2)
        b = a + flu * v * S(fase - 2.6 * v)
        q.append((q[-1][0] + C(b) * .5, q[-1][1] + S(b) * .5))
    m = np.zeros_like(t.a)
    cor = {}
    for i, (u, w) in enumerate(q):
        v = i / len(q)
        for j in range(larg if v < .62 else 1):
            k = (int(round(w)) + t.oy, int(round(u)) + j + t.ox)
            m[k] = True
            cor[k] = tons[2] if j == 0 and v < .3 else tons[3] if j == 0 and v < .75 else tons[1]
    cabelo = (t.rgb[..., None, :] == np.array([COR[c] for c in 'rhHOo'], np.uint8)).all(-1).any(-1) & t.a
    t.put(nd.binary_dilation(m) & ~m & ~cabelo, TINTA)         # a raiz se funde ao cabelo; só a ponta tem contorno
    t.a |= m
    for k, c in cor.items():
        t.rgb[k] = COR[c]


# ---------- Peças articuladas ----------
def lamina(t, x, y, a):
    """Lâmina curva e curta, cor de marfim, com fio aceso e guarda dourada."""
    P = lambda q: place(q, x, y, a)
    flip = -1 if 90 < a % 360 < 270 else 1
    f = lambda q: P([(u, v * flip) for u, v in q])
    m = t.flat(f([(.6, -.9), (4.4, -.9), (7.6, -1.9), (10.2, -3.9), (9.2, -1.5), (7, .4), (3.6, 1.1), (.6, 1.)]), COR['w'], ink=TINTA)
    t.line(f([(1.4, .8), (4, .8), (7, 0), (9, -1.6)]), COR['l'], m)
    t.line(f([(5, -.7), (7.4, -1.6), (9.4, -3)]), COR['W'], m)
    t.line(f([(.4, -1.6), (.4, 1.6)]), COR['G'])
    t.dots(f([(-1.2, 0)]), COR['b'])


def lanterna(t, x, y, a):
    """Lanterna de quadril: argola, armação de bronze e a chama, que clareia do canto para o meio."""
    P = lambda u, v: tuple(place([(u, v)], x, y, a)[0])
    t.line([P(0, 0), P(0, 1)], COR['g'])
    c = P(0, 3.4)
    x, y = round(c[0]), round(c[1])
    peca(t, linhas("""
.BGB.
aALAa
aLWAa
gAAag
"""), x - 2, y - 2)


def quebra(a, b, l, s):
    """Cotovelo ou joelho entre a e b, com dois ossos de tamanho l; s escolhe o lado."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    d = max(.01, math.hypot(dx, dy))
    h = math.sqrt(max(0, l * l - min(d, 2 * l) ** 2 / 4)) * s
    return ((a[0] + b[0]) / 2 - dy / d * h, (a[1] + b[1]) / 2 + dx / d * h)


def braco(t, sh, hand, s, far=False):
    e = quebra(sh, hand, 4.2, s)
    d = 1 if far else 0
    t.tube([sh, e], 1.5, 1.4, PELE[:3 - d], ink=TINTA, smooth=False, bias=.1)
    k = (hand[0] * .72 + e[0] * .28, hand[1] * .72 + e[1] * .28)
    t.tube([e, k], 1.45, 1.35, COURO[:3 - d], ink=TINTA, smooth=False, bias=.16)
    t.set(*k, COR['g' if far else 'G'])
    x, y = round(hand[0]), round(hand[1])
    peca(t, ['Ss', 'ss'] if far else ['TS', 'Ss'], x - (1 if s > 0 else 0), y - 1)


def bota(t, x, y, a, far):
    """Bota baixa e gordinha de perfil; a gira no tornozelo (calcanhar sobe na saída do passo)."""
    q = place([(-1.6, -2.4), (1.7, -2.4), (1.8, -1.6), (2.7, -1.1), (2.9, .5), (-1.7, .5)], x, y - .5, a)
    q[:, 1] -= max(0, q[:, 1].max() - y)                        # a ponta do pé nunca entra no chão
    m = t.flat(q, COR['b' if not far else 'c'], ink=TINTA)
    ys, xs = np.nonzero(m)
    if len(ys) and not far:
        b = ys.max()
        for i, j in zip(ys, xs):
            if i > 0 and not m[i - 1, j]:
                t.rgb[i, j] = COR['B']
            elif i == b:
                t.rgb[i, j] = COR['c']
    elif len(ys):
        for i, j in zip(ys, xs):
            if not m[i - 1, j]:
                t.rgb[i, j] = COR['b']


def perna_l(t, hip, fx, fy, a, far):
    ank = (fx - .2, fy - 2.4)
    k = quebra(hip, ank, max(2.9, math.hypot(ank[0] - hip[0], ank[1] - hip[1]) / 2 + .02), -1)
    n = 1 if far else 0
    t.tube([hip, k], 1.9, 1.7, TEAL[0:2] if far else TEAL[1:4], ink=TINTA, smooth=False)
    t.tube([k, ank], 1.75, 1.6, COURO[:2] if far else COURO[1:3], ink=TINTA, smooth=False, bias=.04)
    bota(t, fx, fy, a, far)
    if not far:
        t.dots([k], COR['D'])


def perna_f(t, x, hy, fy, frente, luz):
    """Perna de frente ou de costas: calça, cano dobrado e bota de quatro pontos."""
    x, hy, fy = round(x), round(hy), round(fy)
    L = [['1222'], ['1121']][0 if luz else 1] * max(0, fy - 5 - hy)
    b = ['DBBb', 'bBbb', 'bBbc', 'bBbc', 'BBbb' if frente else 'bbbc'] if luz else ['BBbb', 'bBbc', 'bbbc', 'bbbc', 'bBbb' if frente else 'bbbc']
    n = max(3, min(5, fy - hy))
    peca(t, L + b[:1] + b[1:][-(n - 1):], x - 2, fy - n - len(L))


# ---------- Rosto: olhos e boca pela pose ----------
OLHOS = {FRENTE: ((7, 11), (13, 11)), LADO: ((18, 8),)}       # pupila: (coluna, primeira linha) no mapa


def rosto(L, v, eye, mouth):
    L = [list(l) for l in L]
    if v == COSTAS:
        return L
    for x, y in OLHOS[v]:
        d = [0] if v == LADO else [0]
        w = x - 1 if v == LADO or x < 10 else x + 1            # lado do branco do olho
        if eye == 2:                                           # fechado: só a linha dos cílios
            for q in (x, w):
                for j in range(4 if v == LADO else 3):
                    if L[y + j][q] in '#W':
                        L[y + j][q] = 'S'
                L[y + 2][q] = '#'
        elif eye == 1:                                         # meio fechado
            for q in (x, w):
                L[y][q] = 's' if v == FRENTE else 'S'
                L[y + 1][q] = '#'
        elif eye == 3:                                         # firme: sobrancelha baixa para o centro
            c = x + 1 if v == LADO or x < 10 else x - 1
            L[y][c] = 'r'
    if mouth:
        if v == FRENTE:
            L[15][10] = 'h'
            if mouth == 2:
                L[14][10] = 'r'; L[15][10] = 'p'
        else:
            L[12][20] = 'h'
            if mouth == 2:
                L[11][20] = 'r'
    return L


def cabeca(t, x, y, o):
    """(x, y) = base do pescoço; o capuz sobe daí. Mechas saem por baixo do capuz e correm no vento."""
    x, y, v, f, w = round(x), round(y), o['v'], o['flu'], o['wave']
    L = {FRENTE: CABECA_F, COSTAS: CABECA_C, LADO: CABECA_L}[v]
    if v == FRENTE:
        peca(t, rosto(L, v, o['eye'], o['mouth']), x - 10, y - 17)
        mecha(t, x - 8, y - 3, 4.6, 97 + 12 * f, w - .8, .4 + abs(f) * .4, 'rhHO')
        mecha(t, x + 7, y - 3, 4.4, 83 + 12 * f, w - .3, .4 + abs(f) * .4, 'rrhH')
    elif v == COSTAS:
        peca(t, L, x - 10, y - 16)
        peca(t, ['01111111110'], x - 5, y, False)               # nuca presa à capa, sem linha solta
        if abs(f) > .8:                                        # correndo, as pontas do cabelo escapam pelos lados
            mecha(t, x - 9, y - 4, 4, 130 + 8 * f, w, .6, 'rhhH', 1)
            mecha(t, x + 9, y - 4, 4, 50 + 8 * f, w + .6, .6, 'rhhH', 1)
    else:
        a = 106 + 19 * f                                       # f = 0 cai; f = 2 corre para trás
        peca(t, rosto(L, v, o['eye'], o['mouth']), x - 13, y - 16)
        peca(t, ['211.', '2211', '2221'], x - 6, y - 2, False)     # a nuca do capuz continua na pelerine, sem vão
        mecha(t, x, y - 3, 5 + f, a, w, .4 + .1 * f, 'rhHO')


def corpo(o):
    o = {**BASE, **o}
    if 'orig' in o:
        return original(o)
    t = Tela(W, H, AX, AY)
    v = o['v']
    dy = round((o['cr'] - o['up']) * K)                        # o tronco inteiro sobe e desce junto, em pontos inteiros
    lean = o['lean'] * K
    P = lambda x, y: (x * K + lean * max(0, -y * K - 8) / 17, y * K + dy)
    Q = lambda x, y: (x + round(lean * max(0, -y - 8) / 17), y + dy)
    flow, lift, spread = o['cape'][0] * K, o['cape'][1] * K, o['cape'][2] * K
    hand, off = P(*o['hand']), P(*o['off'])
    side = v == LADO
    hx, hy = Q(0, -17)
    head = (hx + o['head'][0], hy + round(o['head'][1]))
    f = 1 if v == FRENTE else -1
    s1, s2 = ((-2, -13), (0, -13)) if side else ((-6 * f, -12), (6 * f, -12)) if v == FRENTE else ((6.5, -14), (-6.5, -14))

    def espada():
        if o['sword']:
            lamina(t, hand[0], hand[1], o['ang'])

    def arm_r(far=False):
        braco(t, Q(*s1), hand, o['elb'], far)

    def arm_l(far=False):
        braco(t, Q(*s2), off, -o['elb'] if not side else o['elb'], far)

    def pernas():
        up = o['up'] * K if o.get('air') else 0
        for i in ((1, 0) if side else (0, 1)):
            l = o['legs'][i]
            fx, fl = l[0] * K, l[1] * K
            fy = -fl - up + (l[2] * K if len(l) > 2 else 0)
            if side:
                perna_l(t, (-.6 + 1. * i + lean * .1, -8 + dy), fx + (.6 if i else 0), fy, l[3] if len(l) > 3 else 0., i == 1)
            else:
                perna_f(t, fx, -8 + dy, fy, v == FRENTE, i == 0)

    def capa_tras(tons, dentes, luz):
        """Capa vista de costas (ou por trás do corpo, de frente)."""
        comp = (10.5 if v == FRENTE else 9.5) - lift * .2 + o.get('longa', 0.)
        w = 6.5 if v == FRENTE else 5.5
        a, b = Q(-w, -16), Q(w, -16)
        pano(t, a, b, 90 - flow * 4, comp, 4. + spread, o['wave'], .3 + .05 * abs(flow) + .03 * lift, 0, tons, 2.2, dentes, 3., True, luz)

    if v == FRENTE:
        capa_tras(DENTRO, 0, -.1)
        if o['back']:
            espada(); arm_r()
        pernas()
        x, y = Q(-5, -13)
        peca(t, TRONCO_F, x, y)
        if o['lant']:
            lanterna(t, *Q(7, -10), o['sw'])
        arm_l()
        if not o['back']:
            espada(); arm_r()
        x, y = Q(-10, -16)
        peca(t, PELERINE_F, x, y)
        cabeca(t, *head, o)
        if o['back'] == 2:
            espada(); arm_r()
    elif v == COSTAS:
        if not o['back']:
            espada()
        arm_r(); arm_l()
        pernas()
        if o['lant']:
            lanterna(t, *Q(-7, -9), o['sw'])
        capa_tras(TEAL, 4, .05)
        if o['back']:
            espada(); arm_r()
        cabeca(t, *head, o)
        if o['back'] == 2:
            espada(); arm_r()
    else:
        if o.get('aba'):                                       # vento pelas costas: a aba da capa passa à frente do peito
            pano(t, Q(1.6, -11.4), Q(2.2, -16.8), o['aba'], 12.5, 2.2, o['wave'], .5, 0, TEAL, 1.2, 2, 2., True, .1)
        if not o['offb']:
            arm_l(True)
        if o['back']:
            espada(); arm_r(True)
        pernas()
        x, y = Q(-4, -13)
        peca(t, TRONCO_L, x, y)
        # A capa sai das costas; com vento (flow negativo) deita para trás.
        ang = 128 - flow * 8.
        pano(t, Q(-3.4, -11.8), Q(-3., -16.4), ang, 11.5 + abs(flow) * .4, 1.2 + spread * .6, o['wave'], .22 + .035 * abs(flow), 0, TEAL, 1.2, 2, 2., True, .1)
        if o['lant']:
            lanterna(t, *Q(-5, -8), o['sw'])
        if o['offb']:
            arm_l()
        if not o['back']:
            espada(); arm_r()
        x, y = Q(-6, -17)
        peca(t, OMBRO_L, x, y)
        cabeca(t, *head, o)
        if o['back'] == 2:
            espada(); arm_r()
    contorno(t)
    return t.image()


OMBRO_L = linhas("""
.2222222...
.43222222GO
4322222GGg.
3222GGGg...
GGGGg......
""")


def contorno(t):
    """Tinta de um ponto em volta da figura toda, sem dobrar onde a peça já trouxe a sua."""
    m = t.a & (t.rgb != np.array(TINTA)).any(-1)
    fora = nd.binary_dilation(m) & ~t.a
    t.put(fora, TINTA)


# ---------- Quadros originais (cambalhota e joelhos) ----------
CHAVES = 'gGYrhHOosSTpmlwcbBDaAL01234#'
_folha = None


def folha_original():
    global _folha
    if _folha is None:
        _folha = np.array(Image.open(os.path.join(AQUI, 'base', 'actions.png')).convert('RGBA'))
    return _folha


def reduz(im):
    """Troca as centenas de cores do original pela paleta e tira os pontos perdidos; -1 = vazio."""
    cor = np.array([COR[k] for k in CHAVES], float)
    d = ((im[..., None, :3].astype(float) - cor) ** 2 * [.8, 1.2, .7]).sum(-1)
    q = np.where(im[..., 3] > 110, d.argmin(-1), -1)
    teal = (q >= CHAVES.index('1')) & (q <= CHAVES.index('4'))
    # A capa volta a ser lisa e ganha a luz de cima e da esquerda, como nas outras poses.
    e = lambda dy, dx: ~np.roll(teal, (dy, dx), (0, 1))
    q[teal] = CHAVES.index('2')
    q[teal & (e(0, -1) | e(-1, 0))] = CHAVES.index('1')
    q[teal & (e(1, 0) | e(0, 1) | e(2, 0))] = CHAVES.index('3')
    q[teal & e(1, 0) & e(0, 1)] = CHAVES.index('4')
    return q


def dobra2(q):
    """Amplia duas vezes respeitando as diagonais (EPX), para girar o desenho sem borrar."""
    p = np.pad(q, 1, constant_values=-1)
    a, b, c, d, e = p[:-2, 1:-1], p[1:-1, 2:], p[1:-1, :-2], p[2:, 1:-1], q
    o = np.repeat(np.repeat(q, 2, 0), 2, 1)
    o[::2, ::2] = np.where((c == a) & (c != d) & (a != b), a, e)
    o[::2, 1::2] = np.where((a == b) & (a != c) & (b != d), b, e)
    o[1::2, ::2] = np.where((d == c) & (d != b) & (c != a), c, e)
    o[1::2, 1::2] = np.where((b == d) & (b != a) & (d != c), d, e)
    return o


def original(o):
    """Pose tirada da folha original: (coluna, linha), giro em graus em volta do meio do corpo, subida e deslocamento."""
    c, r = o['orig']
    q = reduz(folha_original()[r * 64:r * 64 + 64, c * 64:c * 64 + 64])
    t = Tela(W, H, AX, AY)
    g = o.get('giro', 0.)
    if o.get('cauda'):                                         # ponta da capa que ainda corre atrás da cambalhota
        x, y, a, L = o['cauda']
        pano(t, (x, y - 3 - o['up']), (x + 1, y + 3 - o['up']), a, L, .6, o['wave'], .5, 0, TEAL, 1.2, 2, 2., True, .05)
    k = CHAVES.index('#')
    n = 1
    if g:
        n = 8
        for _ in range(3):
            q = dobra2(q)
    ys, xs = np.nonzero(q >= 0)
    cx, cy = (xs.min() + xs.max()) / 2 / n, (ys.min() + ys.max()) / 2 / n
    a = math.radians(-g)
    for y in range(-32, 32):
        for x in range(-32, 32):
            u, w = (cx + x * C(a) - y * S(a), cy + x * S(a) + y * C(a)) if g else (cx + x, cy + y)
            i, j = int((w + .5 / n) * n + (n / 2 - .5 if g else 0)), int((u + .5 / n) * n + (n / 2 - .5 if g else 0))
            if 0 <= i < q.shape[0] and 0 <= j < q.shape[1] and q[i, j] >= 0:
                X, Y = round(cx) - 32 + x + round(o.get('dx', 0)), round(cy) - 58 + y - round(o['up'])
                t.set(X, Y, COR[CHAVES[q[i, j]]] if q[i, j] != k else TINTA)
    if o.get('baixa'):                                         # respiração de joelhos: tudo acima da cintura desce um ponto
        i = AY - 11
        t.rgb[1:i], t.a[1:i] = t.rgb[:i - 1].copy(), t.a[:i - 1].copy()
    return t.image()


# ---------- Rastros da lâmina ----------
RASTRO = [ramp('9a5a16 e8a030 ffd870 fff6d0 ffffff'), ramp('8c1c14 e04a1c ff9438 ffe08a ffffff'), ramp('1c5688 3a9cd8 86dcf8 dcfaff ffffff')]


def rastro(o, T):
    """Meia-lua do golpe: cheia na ponta da lâmina, desfiada para trás; com a idade ela afina e se parte."""
    t = Tela(W, H, AX, AY)
    for e in o.get('fx', ()):
        k = e.get('k', 0.)
        e = {**e, 'x': e['x'] * K, 'y': e['y'] * K, **{q: e[q] * .84 for q in ('r', 'w') if q in e}}   # as poses usam a figura de 46 pontos
        if e['t'] == 'arco':
            a0, a1, R0, w, sq = (e[x] for x in ('a0', 'a1', 'r', 'w', 'sq'))
            a0 = lerp(a0, a1, k * .75)
            for cor, f0, f1, x0 in ((0, 1.3, 0., 0.), (1, 1., .1, .1), (2, .72, .2, .24), (3, .42, .3, .42), (4, .16, .32, .6)):
                if x0 + k * .5 >= .96:
                    continue
                u = np.linspace(min(.98, x0 + k * .3), 1 - .02 * f1, 26)
                a = np.radians(a0 + (a1 - a0) * u)
                g = np.sin(np.clip(u, 0, 1) ** 1.5 * PI * .93 + .02) * w * f0 * (1 - k * .75)
                fora = np.stack([e['x'] + np.cos(a) * (R0 + g * .3), e['y'] + np.sin(a) * (R0 + g * .3) * sq], 1)
                den = np.stack([e['x'] + np.cos(a) * (R0 - g), e['y'] + np.sin(a) * (R0 - g) * sq], 1)
                t.flat(np.concatenate([fora, den[::-1]]), T[cor])
            for i in range(9):                                 # fagulhas soltas na esteira
                u = rnd(i, a1) * .9
                a = math.radians(a0 + (a1 - a0) * u)
                q = R0 + 2 + 7 * rnd(i, 3, a1) * (1 + k)
                t.set(e['x'] + C(a) * q, e['y'] + S(a) * q * sq, T[2 + i % 3])
        elif e['t'] == 'linha':                                # estocada: agulha de luz
            P = lambda q: place(q, e['x'], e['y'], e['a'])
            L, w = e['r'], e['w'] * (1 - k)
            for cor, f, x0 in ((0, 1.25, 0), (1, 1, 2), (2, .7, 5), (3, .42, 9), (4, .2, 13)):
                if w * f > .25:
                    t.flat(P([(x0 + k * 14, 0), (L * .62, -w * f), (L, 0), (L * .62, w * f)]), T[cor])
            for i in range(8):
                u = 6 + rnd(i, 5) * L
                t.line(P([(u, (rnd(i) - .5) * w * 5), (u + 4 + 3 * rnd(i, 8), (rnd(i) - .5) * w * 5)]), T[1 + i % 3])
        elif e['t'] == 'impacto':                              # golpe pesado no chão
            for i in range(11):
                a = -PI * (.04 + .92 * i / 10)
                L = (9 + 9 * rnd(i, 9)) * (1 - k * .3)
                b = 3 + 12 * k
                p = [(e['x'] + C(a) * b, e['y'] + S(a) * b * .6), (e['x'] + C(a) * (b + L), e['y'] + S(a) * (b + L) * .75)]
                n = (-(p[1][1] - p[0][1]), p[1][0] - p[0][0])
                h = math.hypot(*n) + .01
                g = 1.7 * (1 - k)
                t.flat([(p[0][0] + n[0] / h * g, p[0][1] + n[1] / h * g), p[1], (p[0][0] - n[0] / h * g, p[0][1] - n[1] / h * g)], T[1 + (i % 2)])
                t.line(p, T[3], None)
            if k < .4:
                t.flat(ell(e['x'], e['y'] - 1, 6.5, 3.2), T[2])
                t.flat(ell(e['x'], e['y'] - 1, 4, 2), T[4])
    return t.image()


def quadro(o):
    if isinstance(o, tuple) and len(o) == 3:                   # prova: corpo e rastro juntos
        a, b = corpo(o[0]), rastro(o[0], RASTRO[o[1]])
        if o[0]['v'] == COSTAS:
            a, b = b, a
        a.alpha_composite(b)
        return a
    if isinstance(o, tuple):
        return rastro(o[0], RASTRO[o[1]])
    return corpo(o)


def mix(a, b, k):
    """Pose intermediária: números andam, o resto troca no meio do caminho."""
    out = {}
    for q in {**a, **b}:
        x, y = a.get(q, BASE.get(q)), b.get(q, BASE.get(q))
        if isinstance(x, (int, float)) and isinstance(y, (int, float)) and not isinstance(x, bool) and q not in ('v', 'eye', 'mouth', 'back'):
            out[q] = lerp(x, y, k)
        elif isinstance(x, tuple) and isinstance(y, tuple) and q == 'legs':
            out[q] = tuple(tuple(lerp(m, n, k) for m, n in zip(p, r)) for p, r in zip(x, y))
        elif isinstance(x, tuple) and isinstance(y, tuple):
            out[q] = tuple(lerp(m, n, k) for m, n in zip(x, y))
        else:
            out[q] = x if k < .5 else y
    return out


REPOUSO = {0: dict(v=0), 1: dict(v=1, hand=(12., -11.6), ang=58., off=(-9., -12.6)), 2: dict(v=2, hand=(.8, -11.4), ang=2., off=(3., -12), legs=((-3.2, 0.), (2.4, 0.)))}
N = 12                                                        # quadros por ciclo de passada


def p(v, **k):
    return {**REPOUSO[v], **k}


def ciclo(n):
    return (i / n * 2 * PI for i in range(n))


def parado(v, eye=0):
    h = REPOUSO[v].get('hand', BASE['hand'])
    return [p(v, up=.7 + .7 * S(a), head=(0., .5 if S(a - .8) < -.5 else 0.), hand=(h[0], h[1] - .5 * S(a - .5)), wave=a, sw=8 * S(a - .4),
              cape=(1.1 * S(a - .3), 0., .5 * S(a - .6)), flu=.32 * S(a - .9) + (.15 if v == LADO else 0), eye=eye) for a in ciclo(8)]


def passo(a, am, lv):
    """Um pé no ciclo: apoiado, ele fica no chão enquanto o corpo passa (vai para trás); no ar, volta para a frente."""
    a %= 2 * PI
    x = am * C(a)
    if a < PI:                                                 # apoio: o calcanhar sobe no fim
        return x, 0., 26 * max(0., a / PI - .72) / .28
    s = (a - PI) / PI
    return x, lv * S(PI * s) ** .8, lerp(40, -20, s) if s < .85 else -14.


def andar(v, corre=False):
    out = []
    for a in ciclo(N):
        am, lv = (7.4, 6.4) if corre else (5.2, 3.6)
        b = S(2 * a - .9)
        if v == LADO:
            legs = tuple((x + (.6 if corre else .2), l, 0., g) for x, l, g in (passo(a, am, lv), passo(a + PI, am, lv)))
            if corre:                                          # lâmina recolhida atrás, corpo à frente, capa e cabelo no vento
                q = dict(hand=(-7. - 1.6 * C(a), -11. + .8 * S(2 * a)), ang=166 + 7 * S(2 * a), off=(4. + 3.6 * C(a), -14.5), lean=5.,
                         cape=(-9. - .8 * b, 0., .8), flu=2. + .25 * b, eye=3, back=1)
            else:                                              # a mão vai com a perna do outro lado
                q = dict(hand=(1. - 2.8 * C(a), -11.6 - .8 * abs(C(a))), ang=-4 + 6 * S(a - .5), off=(1. + 3. * C(a), -12.), lean=1.6,
                         cape=(-3.6 - .8 * b, 0., .4), flu=.95 + .25 * b)
        else:
            f = 1 if v == FRENTE else -1
            legs = []
            for x, d in ((-2.8, 0), (2.8, PI)):
                y, l, _ = passo(a + d, 1.9 if corre else 1.5, lv * .8)
                legs.append((x * (.86 if corre else 1), l, y * f))
            h, g = (REPOUSO[v].get(k, BASE[k]) for k in ('hand', 'off'))
            q = dict(hand=(h[0] + .5 * S(a), h[1] - 1.3 * C(a) * f * (1.7 if corre else 1)), ang=REPOUSO[v].get('ang', BASE['ang']) + 7 * S(a - .5), off=(g[0], g[1] + 1.3 * C(a) * f),
                     cape=(1.6 * S(a - .6), (5. if corre else 1.4) + b, (3.4 if corre else 1.) + .5 * b), lean=.9 * S(a) * (1.3 if corre else 1), cr=1.4 if corre else 0.,
                     flu=(1.5 if corre else .7) * S(a - .7) if v == FRENTE else (1.2 if S(a) > 0 else -1.2) if corre else 0.)
        # O corpo sobe quando uma perna passa pela outra e desce quando os dois pés tocam o chão.
        out.append(p(v, up=(3. if corre else 1.7) * abs(S(a)) ** .9 - .2, legs=tuple(legs), wave=a * (2 if v == LADO else 1), sw=(16 if corre else 11) * S(a - .6),
                     head=(0., .5 if abs(S(a)) < .3 else 0.), **q))
    return out


def seq(*ks):
    """(pose, quadros até a próxima): devolve as poses intermediárias."""
    out = []
    for (a, n), (b, _) in zip(ks, ks[1:]):
        out += [mix(a, b, i / n) for i in range(n)]
    return out + [ks[-1][0]]


def arco(x, y, a0, a1, r=25, w=8, sq=.72, k=0.):
    return dict(t='arco', x=x, y=y, a0=a0, a1=a1, r=r, w=w, sq=sq, k=k)


def golpes(v):
    c = {}
    R = REPOUSO[v]
    if v == LADO:
        A = p(v, hand=(-13.5, -20.), ang=232., lean=-2.4, cr=1., legs=((-4., 0.), (3.4, 0.)), eye=3, back=1, cape=(1., 0., .3))
        A2 = p(v, hand=(-15.5, -24.), ang=250., lean=-3.4, cr=1.6, legs=((-4.4, 0.), (4., 0.)), eye=3, back=1, cape=(1.6, 0., .3))
        B1 = p(v, hand=(5., -24.), ang=-62., lean=2., cr=1.6, legs=((-5., 0.), (6., 1.)), eye=3, cape=(-3., 2., .5), fx=[arco(2, -19, -170, -55)])
        B2 = p(v, hand=(11., -16.), ang=-2., lean=5., cr=2.4, legs=((-6.4, 0.), (6.6, 0.)), eye=3, mouth=2, cape=(-6., 4., 1.), fx=[arco(2, -17, -150, 14, 27, 10)])
        B3 = p(v, hand=(9., -9.), ang=44., lean=5.4, cr=2.8, legs=((-6.6, 0.), (6.8, 0.)), eye=3, cape=(-7., 4.6, 1.), fx=[arco(2, -17, -80, 58, 27, 9, k=.3)])
        F = p(v, hand=(6., -8.4), ang=66., lean=4., cr=2.4, legs=((-6., 0.), (6.2, 0.)), eye=3, cape=(-4., 2., .6))
        c['corte'] = [A, A2, B1, B2, B3, {**F, 'fx': [arco(2, -17, 0, 62, 27, 7, k=.7)]}, mix(F, R, .45), mix(F, R, .8)]
        A = p(v, hand=(-5., -17.), ang=2., lean=-2.6, cr=2., legs=((-4.6, 0.), (3.6, 0.)), eye=3, cape=(1.4, 0., .3), off=(6., -18.), offb=True)
        B = p(v, hand=(14., -17.), ang=-3., lean=7., cr=3.4, legs=((-8., 0.), (8.2, 0.)), eye=3, mouth=2, cape=(-8., 6., .8), off=(-7., -16.))
        L = lambda k, w=3.6: [dict(t='linha', x=6, y=-17.5, a=-3, r=42, w=w, k=k)]
        c['estocada'] = [mix(R, A, .7), A, {**mix(A, B, .8), 'fx': L(0, 3.)}, {**B, 'fx': L(.12)}, {**B, 'fx': L(.5)}, {**mix(B, R, .2), 'fx': L(.8)}, mix(B, R, .55), mix(B, R, .85)]
        A = p(v, hand=(-16.5, -33.), ang=296., lean=-3., cr=.4, up=1., legs=((-4.4, 0.), (4., 0.)), eye=3, off=(7., -17.), back=1, cape=(1., 0., .4))
        B1 = p(v, hand=(9., -33.), ang=-46., lean=3., cr=1., legs=((-5.6, 0.), (6., 2.)), eye=3, mouth=2, cape=(-4., 4., .8), off=(8., -31.), fx=[arco(3, -20, -165, -48, 31, 11, .9)])
        B2 = p(v, hand=(12.5, -13.), ang=26., lean=7.4, cr=4.6, legs=((-7.4, 0.), (8., 0.)), eye=3, mouth=2, cape=(-8., 8., 1.), off=(10., -13.), fx=[arco(3, -20, -120, 36, 32, 13, .9), dict(t='impacto', x=26, y=-2, k=0)])
        F = p(v, hand=(12.5, -9.), ang=34., lean=7.6, cr=5.4, legs=((-7.6, 0.), (8., 0.)), eye=3, cape=(-6., 4., 1.), off=(9.5, -9.))
        c['pesado'] = [mix(R, A, .42), A, {**A, 'up': 0., 'cr': 1.6, 'lean': -3.8}, B1, B2, {**F, 'fx': [arco(3, -20, -40, 44, 32, 10, .9, k=.4), dict(t='impacto', x=26, y=-2, k=.35)]},
                       {**F, 'fx': [dict(t='impacto', x=26, y=-2, k=.7)]}, mix(F, R, .3), mix(F, R, .6), mix(F, R, .85)]
        c['ergue'] = [mix(R, A, .36), {**A, 'eye': 2}, {**A, 'up': 1.6, 'cape': (-2., 3., 1.4)}]
        c['giro'] = [p(v, hand=(10., -15.), ang=-2., lean=1., cr=2., legs=((-4., 0.), (4.4, 0.)), eye=3, cape=(-6., 6., 2.), off=(-8., -17.)), p(v, hand=(10., -14.), ang=4., lean=1., cr=2.6, legs=((-4.4, 0.), (4., 0.)), eye=3, cape=(-7., 7., 2.4), off=(-8., -16.))]
        X = p(v, hand=(-6., -13.), ang=150., back=1, off=(11., -19.), offb=True, lean=3., cr=2., legs=((-5.4, 0.), (5.4, 0.)), eye=3, mouth=2, cape=(-6., 5., 1.))
        c['solta'] = [X, {**X, 'lean': 2.4, 'cape': (-7., 6., 1.4), 'mouth': 0}, mix(X, R, .6)]
        c['guarda'] = [p(v, hand=(11.4, -12.), ang=-72., lean=-1., cr=1.6, legs=((-4.4, 0.), (3.6, 0.)), eye=3, off=(10., -15.), offb=True), p(v, hand=(12., -13.), ang=-80., lean=-1.6, cr=2.2, legs=((-4.8, 0.), (3.8, 0.)), eye=3, off=(10.6, -16.4), offb=True)]
        c['salto'] = [p(v, cr=3.4, lean=2., legs=((-3.4, 0.), (3., 0.)), hand=(4., -12.)), p(v, up=1., lean=2., legs=((-5., 1.), (3.6, 5.)), cape=(-3., -3., 0.), hand=(7., -19.), ang=-30.), p(v, lean=1., legs=((-3.6, 5.), (3.4, 6.)), cape=(-4., 3., 1.), hand=(8., -20.), ang=-24.),
                      p(v, legs=((-3., 1.), (4., 2.)), cape=(-3., 9., 2.), hand=(11., -18.), ang=-18., off=(-8., -21.))]
        c['dano'] = [p(v, lean=-6., head=(-1., .6), eye=2, mouth=2, hand=(3., -20.), ang=-50., legs=((-5.4, 0.), (3., 2.)), cape=(3., 1., 1.)), p(v, lean=-4., eye=1, hand=(4., -15.), ang=-14., legs=((-4.6, 0.), (3., 0.)), cape=(1.6, 0., .4))]
    else:
        f = v == FRENTE
        m = 1 if f else -1                                     # de costas, a mão da espada fica do outro lado
        X = lambda x: x * m
        G = lambda a: a if f else 180 - a
        q = dict(eye=3)
        A = p(v, hand=(X(-12.), -20.), ang=G(222.), lean=X(-2.), cr=1., legs=((-3.6, 0.), (3.6, 0.)), cape=(X(1.), 0., .6), **q)
        A2 = p(v, hand=(X(-13.), -24.), ang=G(238.), lean=X(-3.), cr=1.6, legs=((-4., 0.), (4., 0.)), cape=(X(1.6), 0., .8), **q)
        frente = dict(back=False) if not f else {}
        # De frente o arco passa diante do corpo (para baixo); de costas, passa por trás dele (para cima).
        cy, d = (-14, 1) if f else (-20, -1)
        ar = lambda u0, u1, r=26, w=9, k=0.: arco(0, cy, (180 - u0 if f else 180 + u0) if f else u0 * -1, (180 - u1) if f else u1 * -1, r, w, .66, k)
        B1 = p(v, hand=(X(-9.), -10. if f else -24.), ang=G(140. if f else 230.), lean=X(-.6), cr=2., legs=((-4.4, 0., 1. * d), (4., 0., 0.)), cape=(X(2.), 2., 1.4), fx=[ar(-40, 45)], **q)
        B2 = p(v, hand=(X(1.), -8.6 if f else -27.), ang=G(86. if f else 268.), lean=X(1.6), cr=2.8, mouth=2, legs=((-4.8, 0., 1.6 * d), (4.4, 0., 0.)), cape=(X(3.4), 3., 2.), fx=[ar(-20, 110, 27, 11)], **q)
        B3 = p(v, hand=(X(9.), -12. if f else -22.), ang=G(34. if f else 326.), lean=X(3.), cr=2.6, legs=((-4.8, 0., 1.6 * d), (4.4, 0., 0.)), cape=(X(3.6), 3., 2.), off=(X(9.4), -15.), fx=[ar(50, 165, 27, 10, .3)], **q)
        F = p(v, hand=(X(9.6), -14. if f else -19.), ang=G(18. if f else 346.), lean=X(2.4), cr=2., legs=((-4.4, 0., d), (4.2, 0., 0.)), cape=(X(2.), 1., 1.), off=(X(9.4), -15.), **q)
        c['corte'] = [A, A2, B1, B2, B3, {**F, 'fx': [ar(110, 172, 27, 7, .7)]}, mix(F, R, .5), mix(F, R, .82)]
        A = p(v, hand=(X(-9.), -21.), ang=G(100. if f else 262.), lean=X(-1.4), cr=1.4, up=.6, legs=((-3.6, 0.), (3.6, 0.)), cape=(0., 0., .6), **q)
        B = p(v, hand=(X(-3. if f else -11.), -8. if f else -29.), ang=G(90. if f else 270.), lean=X(.8), cr=3.6, mouth=2, legs=((-4.6, 0., 2.4 * d), (4.4, 0., -1. * d)), cape=(0., 5., 2.6), **q)
        L = lambda k, w=3.4: [dict(t='linha', x=X(-3 if f else -11), y=-8 if f else -30, a=90 if f else -90, r=34, w=w, k=k)]
        c['estocada'] = [mix(R, A, .7), A, {**mix(A, B, .8), 'fx': L(0, 3.)}, {**B, 'fx': L(.12)}, {**B, 'fx': L(.5)}, {**mix(B, R, .2), 'fx': L(.8)}, mix(B, R, .55), mix(B, R, .85)]
        A = p(v, hand=(X(-15.5), -32.), ang=G(290.), up=1., legs=((-3.8, 0.), (3.8, 0.)), cape=(0., 0., 1.), off=(X(9.), -14.), **q)
        yb = -7. if f else -30.
        B1 = p(v, hand=(X(-9.), -26. if f else -34.), ang=G(120. if f else 268.), cr=1., mouth=2, legs=((-4.4, 0., d), (4.2, 0., 0.)), cape=(0., 4., 2.), off=(X(9.), -14.), fx=[arco(X(-1), -20, G(255), G(120), 30, 9, .95)], **q)
        B2 = p(v, hand=(X(-3. if f else -10.), yb), ang=G(90. if f else 270.), cr=4.6, mouth=2, legs=((-5., 0., 2. * d), (5., 0., -1. * d)), cape=(0., 7., 3.), off=(X(1.6 if f else 9.), yb - 1 if f else -16.), fx=[arco(X(-1), -20, G(230 if f else 200), G(92 if f else 272), 30, 11, .95), dict(t='impacto', x=X(-1), y=12 if f else -44, k=0)], **q)
        F = p(v, hand=(X(-3. if f else -10.), yb + 1), ang=G(90. if f else 270.), cr=5.2, legs=((-5., 0., 2. * d), (5., 0., -1. * d)), cape=(0., 4., 2.4), off=(X(1.6 if f else 9.), yb if f else -16.), **q)
        im = lambda k: dict(t='impacto', x=X(-1), y=12 if f else -44, k=k)
        c['pesado'] = [mix(R, A, .42), A, {**A, 'up': 0., 'cr': 1.4}, B1, B2, {**F, 'fx': [im(.35)]}, {**F, 'fx': [im(.7)]}, mix(F, R, .3), mix(F, R, .6), mix(F, R, .85)]
        c['ergue'] = [mix(R, A, .36), {**A, 'eye': 2}, {**A, 'up': 1.8, 'cape': (0., 3., 2.6)}]
        c['giro'] = [p(v, hand=(X(-12.), -15.), ang=G(180.), cr=2., legs=((-4.2, 0.), (4.2, 0.)), cape=(X(3.), 5., 3.4), off=(X(10.), -17.), **q), p(v, hand=(X(-12.), -14.), ang=G(172.), cr=2.6, legs=((-4., 0.), (4.4, 0.)), cape=(X(4.), 6., 3.8), off=(X(10.), -16.), **q)]
        Z = p(v, hand=(X(-11.), -14.), ang=G(150.), off=(X(4.), -12. if f else -27.), cr=2., mouth=2, legs=((-4.4, 0., d), (4.4, 0., 0.)), cape=(0., 4., 2.6), **q)
        c['solta'] = [Z, {**Z, 'cape': (0., 5., 3.2), 'mouth': 0}, mix(Z, R, .6)]
        gd = [dict(hand=(-10.4, -13.6), ang=276., off=(7., -14.)), dict(hand=(-10., -15.), ang=282., off=(7., -15.))] if f else [dict(hand=(X(-9.), -17.), ang=G(222.), off=(X(8.), -17.)), dict(hand=(X(-9.6), -18.6), ang=G(226.), off=(X(8.4), -18.6))]
        c['guarda'] = [p(v, cr=1.4 + .8 * i, legs=((-4., 0.), (4., 0.)), **q, **k) for i, k in enumerate(gd)]
        c['salto'] = [p(v, cr=3.4, legs=((-3.6, 0.), (3.6, 0.))), p(v, up=1., legs=((-3., 1.), (3., 4.)), cape=(0., -2.4, -.8), hand=(X(-11.), -18.), ang=G(160.)), p(v, legs=((-3.2, 5.), (3.2, 6.)), cape=(0., 3., 2.), hand=(X(-12.), -20.), ang=G(170.), off=(X(10.4), -18.)),
                      p(v, legs=((-3., 1.), (3., 2.)), cape=(0., 8., 3.4), hand=(X(-12.), -24.), ang=G(200.), off=(X(11.), -23.))]
        c['dano'] = [p(v, lean=X(3.), head=(0., 1.), eye=2, mouth=2, cr=1.4, hand=(X(-12.), -19.), ang=G(190.), off=(X(11.), -19.), legs=((-4., 0.), (4., 1.4)), cape=(X(-1.), 1., 1.6)), p(v, lean=X(1.6), eye=1, cr=1., hand=(X(-11.), -15.), ang=G(150.), legs=((-3.6, 0.), (3.6, 0.)))]
    side = v == LADO
    X = (lambda x: x) if v != COSTAS else (lambda x: -x)
    n = 3 + v
    # Cambalhota: agacha, mergulha com as mãos no chão, rola sobre as costas (sempre para a frente do passo), apoia a mão e levanta.
    ag = p(v, cr=4.4, lean=4. if side else 0., head=(1., 1.) if side else (0., 1.), legs=((-4.6, 0.), (3.4, 0.)) if side else ((-3.8, 0.), (3.8, 0.)), eye=3, cape=(-2. if side else 0., 1., 1.), flu=.6 if side else 0.)
    if side:
        cauda = lambda x, y, a, w: dict(cauda=(x, y, a, 9.), wave=w)
        rola = [ag, dict(orig=(1, n), up=1., dx=1), dict(orig=(2, n), giro=-28., up=2., **cauda(-6, -17, 200., 0.)), dict(orig=(2, n), giro=52., up=1., **cauda(-7, -14, 188., 1.4)),
                dict(orig=(2, n), giro=132., up=0., **cauda(-7, -11, 176., 2.8)), dict(orig=(2, n), giro=205., up=0., **cauda(-6, -9, 168., 4.2)), dict(orig=(3, n)), {**ag, 'cr': 6.2, 'lean': 6., 'hand': (7., -6.), 'ang': 6., 'cape': (-4., 1., 1.), 'flu': 1.2}, mix(ag, R, .6)]
    elif v == FRENTE:                                          # vem na direção de quem olha: capuz, costas, barra da capa, botas, rosto
        rola = [ag, dict(orig=(1, n), up=1.), dict(orig=(1, n), up=2., dx=0), dict(orig=(2, 4), up=2.), dict(orig=(2, 3), up=1.), dict(orig=(2, 3), up=0.), dict(orig=(3, n)), dict(orig=(4, n)), mix(ag, R, .6)]
    else:                                                      # vai para o fundo: costas, barra, solas, botas por cima, capuz
        rola = [ag, dict(orig=(1, n), up=1.), dict(orig=(1, n), up=2., dx=0), dict(orig=(2, 3), up=2.), dict(orig=(2, 4), up=1.), dict(orig=(2, 4), up=0.), dict(orig=(3, n)), dict(orig=(4, n)), mix(ag, R, .6)]
    c['rola'] = [{**BASE, 'v': v, **q} for q in rola]
    c['queda'] = [c['dano'][0], c['dano'][1]] + [{**BASE, 'v': v, **q} for q in (dict(orig=(3, n)), dict(orig=(1, n)), dict(orig=(1, n), baixa=1))]
    return c


def elementos(v):
    """O corpo quando a montanha manda nele: vento que empurra (sempre para a esquerda da folha), gelo que escorrega e frio."""
    c = {}
    if v == LADO:
        # De cara para o vento: inclinada, braço na frente do rosto, pés que arrastam; capa e cabelo esticados para trás.
        c['venta'] = [p(v, lean=5.6 + .8 * S(a), cr=2.2 + .6 * S(a + .6), legs=((-7.2 + .9 * C(a), 0., 0., 12.), (5.4 + 1.1 * C(a + .5), .7 * max(0., S(a)), 0., -6.)), hand=(-4.6, -10.4 + .7 * S(a)), ang=158 + 5 * S(a * 2), back=1,
                          off=(8.6 + .5 * S(a * 2), -20.4 + .6 * C(a)), offb=True, cape=(-10.6 - 1.3 * S(2 * a), 0., 1.4 + .6 * C(a)), wave=a * 3, flu=2.5 + .3 * S(3 * a), eye=1 if S(a) > .1 else 3, sw=-26 + 9 * S(2 * a), head=(.6, .5 if S(a) > 0 else 0.)) for a in ciclo(8)]
        # Vento pelas costas: freia com os calcanhares, o corpo para trás e a capa passando à frente.
        c['freia'] = [p(v, lean=-4.6 + .8 * S(a), cr=2.6 + .5 * C(a), legs=((-2.6 + .8 * C(a), 0., 0., -4.), (7.6 + .9 * C(a + .7), .5 * max(0., C(a)), 0., -22.)), hand=(-9.4, -17.6 + S(a)), ang=196 + 6 * S(2 * a), back=1,
                          off=(9.4, -16.8 + 1.1 * C(a)), offb=True, cape=(.6 + .5 * S(2 * a), 0., .8), aba=14. + 9 * S(2 * a), wave=a * 3, flu=-1.3 - .3 * S(3 * a), eye=3, mouth=2 if C(a) > .5 else 0, sw=24 + 9 * S(2 * a)) for a in ciclo(8)]
        # Sem atrito: os braços procuram equilíbrio e um pé foge do outro.
        c['patina'] = [p(v, lean=3.6 * S(a), cr=2.4 + 1.2 * abs(C(a)), legs=((-5.4 - 2.2 * S(a), 2.6 * max(0., S(a)), 0., 20 * S(a)), (5.2 + 2.6 * C(a), 2.8 * max(0., -S(a)), 0., -16 * C(a))), hand=(-8.4 - 2. * C(a), -19.5 + 4.6 * S(a)), ang=200 + 26 * S(a + .6), back=1,
                           off=(10.4, -19.5 - 4.6 * S(a)), offb=True, cape=(-3.6 - 3. * S(a - .8), 1.5, 1.4), wave=a * 2, flu=1. + .8 * S(a - .8), eye=0, mouth=2 if S(a) > 0 else 1, sw=24 * S(a - .6), head=(.7 * S(a), 0.)) for a in ciclo(8)]
        c['treme'] = [p(v, lean=2.4, cr=2.4 + .5 * (i % 2), head=(1. + .5 * (i % 2), 1.), hand=(-3.4, -10.6), ang=150. + 2 * (i % 2), back=1, off=(4.6, -14.6 + .5 * (i % 2)), offb=True, legs=((-2.2, 0.), (1.8, 0.)), cape=(1.6 + .3 * (i % 2), 0., -.6), wave=i * .8, flu=.1, eye=1 if i % 4 < 2 else 2) for i in range(8)]
        return c
    f = v == FRENTE
    m = 1 if f else -1
    X = lambda x: x * m
    G = lambda a: a if f else 180 - a
    c['venta'] = [p(v, lean=3.4 + .8 * S(a), cr=1.8 + .6 * S(a + .6), legs=((-6. + .6 * C(a), .5 * max(0., S(a)), .8 * m), (5.4 + .5 * C(a), 0., -.4 * m)), cape=(-11.5 - 1.6 * S(2 * a), 3. + S(a), 3. + .9 * C(2 * a)), longa=5.5 if f else 2., wave=a * 3, flu=2.1 + .4 * S(3 * a), eye=1 if S(a) > .1 else 3, sw=34 + 9 * S(2 * a),
                      head=(.6, .5 if S(a) > 0 else 0.), **(dict(hand=(-11.2, -10.4 + .7 * S(a)), ang=196 + 6 * S(2 * a), off=(7.2, -20.6 + .6 * C(a))) if f else dict(hand=(8.8, -19.4 + .7 * S(a)), ang=-60 + 6 * S(2 * a), off=(-8.6, -12.4)))) for a in ciclo(8)]
    c['patina'] = [p(v, lean=3.2 * S(a), cr=2.2 + 1.2 * abs(C(a)), legs=((-4.8 - 1.8 * max(0., S(a)), 2.6 * max(0., S(a)), 1.2 * C(a)), (4.8 + 1.8 * max(0., -S(a)), 2.6 * max(0., -S(a)), -1.2 * C(a))), hand=(X(-13.), -18.5 + 4.6 * S(a) * m), ang=G(186 + 22 * S(a + .6)),
                       off=(X(11.4), -18.5 - 4.6 * S(a) * m), cape=(-3. * S(a - .8), 2., 2.2), wave=a * 2, flu=-1.2 * S(a - .8), eye=0, mouth=2 if S(a) > 0 else 1, sw=26 * S(a - .6), head=(.7 * S(a), 0.)) for a in ciclo(8)]
    c['treme'] = [p(v, cr=2. + .5 * (i % 2), head=(.5 * (i % 2), 1.), hand=(X(-7.4), -9.8), ang=G(104. + 2 * (i % 2)), off=(X(3.2), -14.4 + .5 * (i % 2)), legs=((-2., 0.), (2., 0.)), cape=(0., -.6, -1.2), wave=i * .8, flu=0., eye=1 if i % 4 < 2 else 2) for i in range(8)]
    return c


def clips():
    c = {}
    for v, n in ((0, 'f'), (1, 'c'), (2, 'l')):
        c['idle' + n], c['pisca' + n], c['anda' + n], c['corre' + n] = parado(v), parado(v, 2), andar(v), andar(v, True)
        for k, x in golpes(v).items():
            c[k + n] = x
    b = p(0, off=(10.4, -28.), sword=False, lant=True, head=(0., -.6))
    c['bebef'] = [mix(REPOUSO[0], b, .5), {**b, 'eye': 2}, {**b, 'eye': 2, 'head': (0., -1.2)}, {**b, 'mouth': 1}]
    for v, n in ((0, 'f'), (1, 'c'), (2, 'l')):               # no fim da folha, para não mudar o número dos outros quadros
        for k, x in elementos(v).items():
            c[k + n] = x
    return c


def grava(path, ims, cols):
    """Folha de células quadradas, com a mesma âncora em todas."""
    n = ims[0].width
    s = Image.new('RGBA', (cols * n, -(-len(ims) // cols) * n))
    for i, im in enumerate(ims):
        s.paste(im, (i % cols * n, i // cols * n))
    q = s.convert('RGB').quantize(250, dither=0)
    a = np.asarray(s)[..., 3] > 0
    out = Image.fromarray(np.where(a, np.asarray(q) + 1, 0).astype(np.uint8), 'P')
    out.putpalette([0, 0, 0] + q.getpalette()[:750])
    out.save(path, transparency=0, optimize=True)


if __name__ == '__main__':
    import vigia, ceifeira as base
    from concurrent.futures import ProcessPoolExecutor
    allc = clips()
    if len(sys.argv) > 2:
        allc.update({'m' + k: [(o, 0, 1) for o in v] for k, v in allc.items()} | {'fx' + k: [(o, i % 3) for i, o in enumerate(v)] for k, v in allc.items()})
        vigia.prova(sys.argv, allc, quadro)
    else:
        import json
        cols, saida = 16, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'dist', 'santuario', 'assets')
        poses = [o for v in allc.values() for o in v]
        com = [o for o in poses if o.get('fx')]
        with ProcessPoolExecutor(6) as ex:
            ims = list(ex.map(quadro, poses, chunksize=6))
            fx = list(ex.map(quadro, [(o, r) for r in range(3) for o in com], chunksize=6))
        grava(os.path.join(saida, 'aurora.png'), ims, cols)
        grava(os.path.join(saida, 'aurora-fx.png'), fx, cols)
        tab, rast, i, j = {}, {}, 0, 0
        for k, v in allc.items():
            tab[k] = [i, len(v)]
            if any(o.get('fx') for o in v):
                rast[k] = [-1] * len(v)
                for n, o in enumerate(v):
                    if o.get('fx'):
                        rast[k][n], j = j, j + 1
            i += len(v)
        with open(os.path.join(saida, '..', '..', 'masmorra', 'hero-atlas.js'), 'w', encoding='utf8', newline='\n') as arq:
            arq.write('/* Medidas das folhas da Aurora. Gerado por tools/hero-frames/aurora.py. */\n(function(root){root.AuroraHeroAtlas=' + json.dumps(dict(size=W, ax=AX, ay=AY, cols=cols, clips=tab, fx=rast, runes=len(com)), separators=(',', ':')) + ";})(typeof window==='undefined'?globalThis:window);\n")
        print(len(ims), 'quadros,', len(com), 'com rastro')

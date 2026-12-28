# Pátio de Kalandra (0.53): a Aurora de moletom, antes do manto, e a Iara. O desenho é o original (o mesmo da 0.52):
# as mesmas manchas, cores e medidas, numa célula de 48 pontos com a sola na linha 42. O que muda é o movimento —
# doze quadros por ciclo, passo com o pé apoiado indo para trás, mechas, trança, barra da túnica e chama com vento próprio.
# Uso: python patio.py                      grava dist/kalandra/assets/patio.png e patio-atlas.js
#      python patio.py prova.png clip:quadro,… colunas zoom
import os, sys
from aurora import *
import aurora as au

W, H, AX, AY = au.W, au.H, au.AX, au.AY
heel = 42
ink, deep = '#191825', '#252534'
gold = ['#77503c', '#ae7b4d', '#d2a25e', '#f3d38f']
skin = ['#693f48', '#aa6756', '#d8906b', '#f0ac83', '#ffcc9d']
hair = ['#3d2630', '#63343a', '#94463b', '#bc6145', '#e48657', '#f0a36b']
jade = ['#17313c', '#245269', '#357a87', '#58a2a0', '#8bcac0']
cloth = ['#2c2237', '#49344e', '#69445c', '#8e556e', '#ba7686']
silver = ['#564152', '#81707e', '#a698a5', '#cec4c0', '#efe0cc']
glow = '#b5f3db'
cor = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
rd = lambda v: math.floor(v + .5)


class Folha:
    """Tela na célula de 48 pontos do desenho original; (dx, dy) desloca a peça inteira."""

    def __init__(self):
        self.t, self.dx, self.dy = Tela(W, H, AX - 24, AY - heel), 0, 0


def dot(g, c, x, y, w=1, h=1):
    x, y = rd(x) + g.dx, rd(y) + g.dy
    for j in range(h):
        for i in range(w):
            g.t.set(x + i, y + j, cor(c))


def pixels(g, c, pts):
    for x, y in pts:
        dot(g, c, x, y)


def fill(g, c, pts):
    """Mancha preenchida linha a linha, com a mesma conta do desenho original."""
    ys = [p[1] for p in pts]
    for row in range(math.floor(min(ys)), math.ceil(max(ys))):
        y, cuts = row + .5, []
        for (a, b), (u, d) in zip(pts, pts[1:] + pts[:1]):
            if (b <= y < d) or (d <= y < b):
                cuts.append(a + (u - a) * (y - b) / (d - b))
        cuts.sort()
        for a, b in zip(cuts[::2], cuts[1::2]):
            for x in range(rd(a), rd(b)):
                g.t.set(x + g.dx, row + g.dy, cor(c))


def line(g, c, pts):
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        n = max(1, math.ceil(max(abs(bx - ax), abs(by - ay))))
        for j in range(n + 1):
            dot(g, c, ax + (bx - ax) * j / n, ay + (by - ay) * j / n)


def fio(g, x, y, comp, ang, fase, forca, tons, tinta=True):
    """Mecha solta: dois pontos na raiz, um na ponta, que atrasa em relação à raiz. A raiz se funde ao cabelo."""
    a, q = math.radians(ang), [(x + g.dx, y + g.dy)]
    for i in range(int(comp * 2)):
        v = i / (comp * 2)
        b = a + forca * v * S(fase - 2.6 * v)
        q.append((q[-1][0] + C(b) * .5, q[-1][1] + S(b) * .5))
    t, m, pt = g.t, np.zeros_like(g.t.a), {}
    for i, (u, w) in enumerate(q):
        v = i / len(q)
        for j in range(2 if v < .6 else 1):
            k = (rd(w) + t.oy, rd(u) + j + t.ox)
            m[k] = True
            pt[k] = tons[2] if j == 0 and v < .75 else tons[1] if v < .8 else tons[0]
    raiz = (t.rgb[..., None, :] == np.array([cor(c) for c in hair + silver], np.uint8)).all(-1).any(-1) & t.a
    if tinta:
        t.put(nd.binary_dilation(m) & ~m & ~raiz, cor(ink))
    t.a |= m
    for k, c in pt.items():
        t.rgb[k] = cor(c)


def perfil_solto(g, blink, sway):
    """Cabelo comprido e rosto de lado; as pontas acompanham a passada."""
    fill(g, ink, [[12+sway, 25], [14, 22], [13, 18], [14, 14], [17, 11], [16, 10], [21, 10], [22, 8], [26, 8], [28, 9], [31, 8], [31, 10], [34, 12], [34, 15], [35, 17], [33, 19],
         [34, 21], [32, 24], [30, 25], [28, 27], [26, 27], [24, 29], [20, 27], [17+sway, 30], [17+sway, 27], [13+sway, 28], [14+sway, 25]])
    fill(g, hair[1], [[14+sway, 25], [16, 21], [14, 17], [16, 13], [20, 11], [23, 9], [26, 9], [29, 10], [31, 10], [33, 13], [34, 16], [32, 18], [31, 24], [27, 26], [24, 28],
         [22, 25], [18+sway, 28], [18+sway, 25]])
    fill(g, hair[2], [[15, 19], [16, 15], [20, 12], [24, 10], [28, 10], [31, 11], [33, 14], [31, 15], [28, 13], [24, 14], [20, 20], [19+sway, 24], [16+sway, 26], [17+sway, 23], [15, 24]])
    fill(g, hair[3], [[15, 18], [17, 14], [21, 13], [25, 10], [27, 10], [29, 11], [25, 12], [22, 15], [19, 16], [17, 19]])
    line(g, hair[4], [[17, 15], [20, 14], [22, 13], [24, 11], [27, 11]])
    pixels(g, hair[5], [[24, 11], [25, 11]])
    line(g, hair[0], [[15, 20], [17, 19], [20, 17], [23, 16], [25, 13]])
    line(g, hair[3], [[17+sway, 25], [19, 22], [21, 20], [23, 17]])
    fill(g, skin[1], [[22, 19], [25, 14], [28, 13], [31, 14], [32, 17], [32, 19], [33, 20], [32, 22], [31, 23], [28, 25], [26, 26], [24, 24], [22, 23], [21, 21]])
    fill(g, skin[3], [[23, 19], [26, 15], [28, 14], [30, 15], [31, 17], [31, 19], [32, 20], [31, 22], [28, 24], [26, 24], [24, 23], [23, 21], [21, 21], [21, 20]])
    fill(g, skin[4], [[25, 19], [27, 16], [30, 16], [30, 19], [31, 20], [30, 22], [28, 23], [26, 22]])
    dot(g, skin[2], 22, 21); dot(g, skin[4], 21, 20)
    line(g, hair[2], [[24, 19], [26, 16], [27, 13], [29, 12], [31, 13]])
    line(g, hair[3], [[25, 17], [27, 14], [27, 12]])
    dot(g, hair[1], 29, 16, 2)
    if blink:
        dot(g, ink, 29, 19, 2)
    else:
        dot(g, '#fff0da', 29, 18, 2, 2); dot(g, ink, 30, 18, 1, 2)
    pixels(g, skin[2], [[26, 21], [28, 21], [29, 20], [30, 22]])
    dot(g, skin[1], 28, 23, 2)
    line(g, hair[0], [[19, 22], [20, 24], [22+sway, 26], [21+sway, 28]])
    line(g, hair[3], [[19, 22], [20, 23], [21, 24], [22+sway, 26]])


def costas_soltas(g, sway):
    """Cabelo comprido, de costas."""
    fill(g, ink, [[12+sway, 26], [14, 21], [13, 18], [14, 15], [14, 13], [18, 10], [17, 9], [22, 10], [24, 8], [28, 8], [30, 10], [32, 9], [32, 11], [35, 14], [35, 18], [34, 20],
         [35, 25], [37+sway, 28], [34+sway, 28], [32+sway, 27], [32+sway, 30], [28, 29], [25, 28], [22+sway, 31], [20+sway, 28], [17+sway, 30], [17+sway, 27], [13+sway, 29], [14+sway, 26]])
    fill(g, hair[1], [[14, 19], [15, 14], [19, 11], [23, 11], [25, 9], [29, 9], [33, 12], [34, 15], [34, 19], [33, 21], [34, 25], [35+sway, 27], [31+sway, 26], [31+sway, 29],
         [27, 28], [25, 26], [22+sway, 29], [21+sway, 27], [18+sway, 29], [19, 25], [14+sway, 27], [16, 23]])
    fill(g, hair[2], [[15, 18], [17, 14], [21, 12], [25, 11], [29, 10], [31, 12], [33, 15], [32, 19], [33, 23], [33+sway, 26], [30+sway, 25], [29, 22], [27, 26], [25, 25],
         [23+sway, 28], [23, 24], [20, 25], [17+sway, 27], [18, 23], [15, 24], [16, 21]])
    fill(g, hair[3], [[16, 18], [19, 14], [23, 12], [27, 11], [30, 12], [29, 14], [25, 15], [22, 17], [21, 21], [19, 19], [17, 22], [17, 19]])
    fill(g, hair[3], [[31, 15], [32, 16], [31, 19], [32, 22], [32+sway, 25], [30+sway, 23], [29, 19]])
    line(g, hair[4], [[18, 17], [20, 15], [23, 14], [26, 12], [28, 12]])
    line(g, hair[0], [[23, 20], [22, 23], [22+sway, 28]])
    line(g, hair[0], [[28, 19], [27, 23], [28, 26]])
    line(g, hair[3], [[25, 17], [25, 20], [24, 23], [24+sway, 25]])
    pixels(g, hair[5], [[22, 14], [26, 12]])


def frente_solta(g, blink, sway):
    """Cabelo comprido e rosto com sardas, de frente."""
    fill(g, ink, [[13+sway, 26], [14, 23], [13, 21], [13, 16], [15, 13], [16, 11], [20, 10], [22, 8], [24, 9], [27, 8], [30, 9], [31, 11], [33, 11], [35, 15], [35, 20], [34, 24],
         [36+sway, 27], [33+sway, 27], [31+sway, 30], [28, 28], [25, 27], [22, 27], [19+sway, 30], [16+sway, 29], [16+sway, 26]])
    fill(g, hair[1], [[14, 19], [15, 15], [18, 12], [21, 11], [23, 9], [25, 10], [27, 9], [30, 10], [32, 12], [34, 15], [34, 20], [33, 23], [34+sway, 26], [31+sway, 27],
         [30+sway, 29], [27, 26], [22, 26], [19+sway, 29], [17+sway, 28], [18, 25], [14+sway, 26], [16, 22]])
    fill(g, skin[1], [[18, 17], [21, 14], [27, 12], [30, 14], [32, 17], [32, 21], [30, 23], [28, 25], [25, 27], [22, 26], [20, 25], [18, 23], [16, 21], [16, 19]])
    fill(g, skin[3], [[18, 17], [21, 15], [27, 13], [30, 15], [31, 18], [31, 21], [29, 23], [27, 25], [24, 26], [22, 25], [20, 23], [18, 21]])
    fill(g, skin[4], [[20, 18], [24, 15], [27, 15], [29, 17], [30, 20], [28, 23], [25, 24], [23, 23], [21, 22]])
    fill(g, hair[2], [[14, 20], [15, 16], [17, 13], [21, 11], [23, 10], [25, 10], [27, 9], [29, 10], [31, 12], [33, 14], [34, 17], [33, 20], [33, 23], [34+sway, 25], [31+sway, 27],
         [30, 25], [31, 20], [31, 17], [29, 15], [27, 14], [26, 12], [24, 15], [21, 16], [19, 19], [19, 22], [17, 24], [17+sway, 26], [15+sway, 27], [16, 24]])
    fill(g, hair[3], [[15, 18], [17, 14], [20, 13], [23, 11], [26, 10], [25, 12], [23, 14], [20, 15], [18, 18], [16, 20]])
    line(g, hair[4], [[17, 16], [19, 15], [21, 13], [24, 11]])
    pixels(g, hair[5], [[21, 13], [23, 12]])
    line(g, hair[3], [[28, 11], [30, 13], [32, 15], [32, 19], [31, 22], [31+sway, 25]])
    line(g, hair[0], [[16, 20], [16, 22], [17, 23], [18+sway, 26]])
    line(g, hair[3], [[16, 23], [16+sway, 25], [17+sway, 27]])
    pixels(g, hair[1], [[21, 17], [22, 16], [26, 16], [27, 16]])
    for x in (21, 27):
        if blink:
            line(g, ink, [[x, 19], [x+2-(x==21), 19]])
        else:
            dot(g, '#fff0d9', x, 18, 3, 2); dot(g, ink, x+1, 18, 1, 2)
    pixels(g, skin[2], [[20, 21], [22, 21], [23, 22], [27, 21], [29, 21], [25, 21]])
    dot(g, skin[1], 24, 24, 2)
    dot(g, skin[3], 19, 20)


def tranca(g, reach, lean):
    """Trança prateada."""
    x=16+lean
    line(g, ink, [[18, 17], [x, 21], [x-2, 25], [x-1+reach, 30]])
    fill(g, silver[1], [[17, 16], [20, 18], [x+2, 23], [x+1+reach, 29], [x-1+reach, 31], [x-3, 27], [x-1, 22]])
    line(g, silver[3], [[18, 18], [x+1, 21], [x-1, 23], [x, 26], [x-1+reach, 29]])
    pixels(g, silver[4], [[x, 22], [x-2, 25], [x-1+reach, 27]])
    dot(g, gold[2], x-1+reach, 29, 2); dot(g, jade[3], x+reach, 30, 1, 2)


def cabeca_iara(g, blink, talk):
    """Turbante, rosto e brinco."""
    fill(g, ink, [[13, 15], [12, 12], [13, 8], [16, 6], [17, 4], [21, 3], [24, 5], [26, 4], [29, 6], [33, 10], [34, 15], [35, 18], [32, 19], [32, 23], [28, 26], [23, 25], [19, 22],
         [15, 20]])
    fill(g, silver[1], [[14, 14], [13, 11], [15, 8], [18, 7], [18, 5], [21, 4], [24, 6], [27, 5], [30, 7], [33, 11], [32, 17], [29, 19], [24, 20], [19, 21], [16, 19]])
    fill(g, silver[2], [[14, 12], [16, 8], [20, 7], [22, 5], [24, 7], [28, 6], [32, 10], [32, 13], [28, 12], [24, 13], [21, 16], [17, 17], [16, 15]])
    fill(g, silver[3], [[15, 11], [18, 8], [22, 7], [25, 7], [28, 7], [31, 10], [30, 11], [26, 9], [23, 11], [20, 11], [18, 14], [16, 15]])
    line(g, silver[4], [[16, 10], [19, 8], [22, 8], [25, 8], [28, 8]])
    line(g, silver[0], [[14, 12], [16, 13], [17, 16], [16, 18]])
    fill(g, skin[1], [[19, 16], [22, 12], [26, 11], [30, 12], [32, 15], [32, 17], [34, 18], [32, 20], [31, 22], [28, 25], [24, 24], [21, 22], [18, 20]])
    fill(g, skin[2], [[20, 16], [24, 13], [28, 12], [30, 13], [31, 16], [31, 18], [33, 18], [31, 20], [30, 22], [27, 24], [24, 23], [22, 21], [20, 20]])
    fill(g, skin[3], [[24, 14], [27, 13], [29, 14], [30, 16], [31, 18], [30, 20], [28, 22], [25, 22], [24, 20], [22, 19], [22, 17]])
    line(g, silver[4], [[20, 14], [22, 12], [25, 10], [28, 10], [30, 12]])
    line(g, silver[3], [[17, 17], [19, 15], [20, 13]])
    dot(g, hair[0], 25, 15, 2); dot(g, hair[0], 30, 15, 1)
    dot(g, ink, 26, 17, 1, 1 if blink else 2); dot(g, ink, 31, 17, 1, 1 if blink else 2)
    if not blink:
        dot(g, '#ffe6c8', 25, 17)
    pixels(g, skin[1], [[25, 19], [30, 20], [28, 23]]); dot(g, skin[0] if talk else skin[1], 28, 21, 2 if talk else 1)
    dot(g, gold[3], 20, 19, 2, 2); dot(g, gold[1], 21, 21, 1, 2); dot(g, jade[4], 21, 22, 1, 2)


def tunica(g, flutter, bob):
    """Túnica ameixa com barra dourada e faixa verde-água."""
    fill(g, ink, [[16, 31], [25, 31], [32, 34], [35, 39], [34+flutter, 40], [32, 42], [23, 42], [20, 41], [16, 42], [12, 42], [12, 39]])
    fill(g, deep, [[18, 33], [26, 32], [29, 35], [34, 39], [32, 40], [26, 41], [23, 39], [19, 41], [13, 41], [14, 39]])
    fill(g, '#573c3d', [[18, 36], [22, 37], [21, 40], [19, 41], [14, 41], [16, 39]])
    fill(g, '#573c3d', [[25, 37], [30, 36], [31, 39], [33, 41], [25, 41]])
    line(g, gold[1], [[16, 40], [19, 40], [21, 39]]); line(g, gold[1], [[26, 40], [29, 39], [31, 40]])
    fill(g, ink, [[15, 23+bob], [22, 21+bob], [30, 23+bob], [33, 27], [32, 31], [34, 35], [36+flutter, 39], [33+flutter, 40], [27, 38], [22, 39], [18, 40], [12-flutter, 38], [13, 34],
         [15, 29]])
    fill(g, cloth[1], [[15, 25], [22, 22+bob], [30, 24+bob], [32, 27], [31, 31], [33, 34], [35+flutter, 38], [32+flutter, 39], [26, 37], [22, 39], [17, 38], [13-flutter, 37], [14, 34]])
    fill(g, cloth[2], [[16, 26], [22, 24], [22, 29], [20, 33], [19, 37], [15-flutter, 37], [16, 33]])
    fill(g, cloth[2], [[26, 25], [30, 26], [30, 31], [33, 35], [33+flutter, 38], [29, 37], [27, 34]])
    fill(g, cloth[3], [[17, 26], [20, 25], [20, 29], [18, 32], [17, 36], [15-flutter, 37], [17, 32]])
    line(g, cloth[0], [[20, 33], [20, 37], [22, 38], [24, 35], [25, 32]])
    line(g, cloth[3], [[29, 32], [30, 35], [33+flutter, 38]])
    line(g, gold[1], [[14-flutter, 37], [18, 39], [23, 38], [26, 37], [32, 39], [35+flutter, 38]])
    pixels(g, gold[2], [[16-flutter, 36], [18, 38], [22, 37], [25, 36], [29, 37], [32+flutter, 38]])
    pixels(g, cloth[4], [[15, 35], [17, 33], [19, 30], [30, 34], [31, 35], [32+flutter, 37]])
    fill(g, jade[0], [[21, 27], [26, 27], [27, 31], [25, 37], [23, 38], [21, 35], [22, 31]])
    fill(g, jade[1], [[23, 28], [26, 28], [25, 34], [23, 37], [22, 34]])
    line(g, jade[3], [[24, 30], [23, 35], [23, 36]])
    line(g, gold[0], [[16, 31], [20, 32], [26, 31], [30, 31]])
    line(g, gold[2], [[17, 31], [20, 31], [25, 30], [29, 30]])
    dot(g, gold[3], 25, 30, 2); dot(g, jade[2], 26, 30)


def manto_dobrado(g, y):
    """O presente: a capa dobrada nos braços."""
    fill(g, ink, [[17, y+4], [22, y], [33, y-1], [40, y+2], [43, y+7], [40, y+10], [30, y+11], [18, y+9], [15, y+7]])
    fill(g, jade[0], [[16, y+6], [21, y+2], [31, y], [39, y+3], [42, y+7], [39, y+9], [30, y+10], [18, y+8]])
    fill(g, jade[1], [[18, y+5], [22, y+2], [32, y+1], [39, y+3], [39, y+5], [33, y+7], [24, y+7]])
    line(g, jade[3], [[20, y+4], [25, y+2], [30, y+2], [34, y+3], [37, y+3]])
    line(g, gold[0], [[17, y+7], [23, y+8], [30, y+8], [40, y+6]])
    line(g, gold[2], [[18, y+6], [24, y+7], [32, y+7], [40, y+5]])
    pixels(g, gold[3], [[20, y+6], [23, y+7], [28, y+7], [33, y+6], [37, y+5], [40, y+5]])
    fill(g, gold[1], [[28, y+3], [30, y+1], [33, y+3], [30, y+5]])
    pixels(g, gold[3], [[29, y+3], [30, y+2], [30, y+3]])


def perna(g, x, travel, lift, side, dark, dy=0, pe=0):
    """Calça jeans e tênis branco; pe > 0 levanta o calcanhar, pe < 0 levanta a ponta."""
    travel, boot = rd(travel), heel - rd(lift) + rd(dy)
    ang = rd(travel / 2) + (1 if side and lift > .8 else 0)
    toe, ankle = x + (3 if side else 1) + travel, x + travel
    blue = ['#222a43', '#394663', '#596681'] if dark else ['#30364f', '#4b5d79', '#7b8c9f']
    fill(g, ink, [[x - 3, 32], [x + 4, 32], [x + 3 + ang, 36], [ankle + 2, boot - 3], [toe + 3, boot - 2], [toe + 3, boot], [ankle - 3, boot], [ankle - 4, boot - 2], [x - 3 + ang, 37]])
    fill(g, blue[0], [[x - 2, 33], [x + 3, 33], [x + 2 + ang, 36], [ankle + 2, boot - 3], [ankle - 2, boot - 2], [x - 2 + ang, 37]])
    line(g, blue[1], [[x - 1, 34], [x + ang, 36], [ankle, boot - 4]])
    dot(g, blue[2], x - 1, 34)
    line(g, blue[2], [[ankle - 1, boot - 3], [ankle + 1, boot - 3]])
    u, d = (1 if pe > .5 else 0), (1 if pe < -.5 else 0)       # calcanhar ou ponta um ponto acima
    fill(g, '#858397' if dark else '#afabb6', [[ankle - 1, boot - 2 - u], [toe, boot - 3], [toe + 2, boot - 2 - d], [toe + 2, boot - 1 - d], [ankle - 2, boot - 1 - u]])
    line(g, '#b1aeb3' if dark else '#e9e1d5', [[ankle - 1, boot - 1 - u], [toe + 2, boot - 1 - d]])
    pixels(g, '#ded1bf' if dark else '#fff0d6', [[ankle + 1, boot - 2], [toe, boot - 2]])
    if not dark:
        dot(g, jade[2], ankle, boot - 2)                       # friso do tênis


def braco_solto(g, x, y, swing, near, alto=0):
    elbow, hand, b = x + rd(swing * .62), x + rd(swing), 3 if near else 1
    e, m = y + 4 - rd(alto * .5), y + 6 - rd(alto)
    fill(g, ink, [[x - 2, y - 1], [x + 2, y - 1], [elbow + 2, e], [hand + 2, m + 1], [hand, m + 2], [hand - 2, m + 1], [elbow - 2, e]])
    fill(g, skin[b], [[x - 1, y + 1], [x + 1, y], [elbow + 1, e], [hand + 1, m], [hand, m + 1], [hand - 1, m + 1], [elbow - 1, e]])
    line(g, skin[4 if near else 2], [[elbow, e], [hand, m]])
    dot(g, skin[1 if near else 0], hand + 1, m)
    fill(g, jade[2 if near else 1], [[x - 2, y - 1], [x + 2, y - 1], [elbow + 2, e - 1], [elbow - 1, e]])
    line(g, jade[3 if near else 2], [[elbow - 1, e - 1], [elbow + 1, e - 1]])


def jovem(o):
    o = {**dict(v=FRENTE, bob=0., sway=0., w=0., vento=0., legs=((0., 0., 0.), (0., 0., 0.)), arms=(0., 0.), alto=0., eye=0), **o}
    g, v = Folha(), o['v']
    side, back = v == LADO, v == COSTAS
    perto, longe = o['legs']
    if side:
        perna(g, 26, longe[0], longe[1], True, True, 0, longe[2])
        perna(g, 22, perto[0], perto[1], True, False, 0, perto[2])
    else:                                                      # de frente e de costas o passo aparece na altura do pé
        for i in sorted((0, 1), key=lambda i: o['legs'][i][0] * (1 if v == FRENTE else -1)):
            f, l, _ = o['legs'][i]
            perna(g, (21, 27)[i], 0, l * .7, False, i == 1, f * .3 * (1 if v == FRENTE else -1))
    g.dy = rd(o['bob'])
    braco_solto(g, 28 if side else 31, 26, o['arms'][1], back, o['alto'])
    fill(g, ink, [[16, 27], [19, 24], [26, 23], [31, 25], [32, 28], [30, 31], [30, 34], [28, 36], [19, 35], [17, 34], [17, 31]])
    fill(g, jade[1], [[17, 27], [20, 25], [25, 24], [30, 26], [31, 28], [29, 31], [29, 34], [27, 35], [20, 34], [18, 32]])
    fill(g, jade[2], [[18, 27], [20, 25], [25, 25], [29, 26], [29, 29], [27, 32], [23, 33], [20, 32]])
    line(g, jade[3], [[20, 26], [22, 27], [25, 26], [28, 26]])
    line(g, jade[0], [[19, 32], [22, 34], [28, 34]])
    line(g, jade[3], [[20, 30], [21, 31], [24, 32]])
    pixels(g, jade[1], [[26, 29], [26, 30], [25, 31]])
    pixels(g, jade[4], [[20, 27], [19, 28]])
    if not back:
        line(g, jade[0], [[20, 25], [23, 28], [26, 27], [28, 25]])
        line(g, jade[3], [[20, 25], [23, 27], [25, 27]])
    else:
        line(g, jade[3], [[26, 28], [26, 31], [28, 32]])
    s, w, k = o['sway'], o['w'], o['vento']
    a = 92 + 24 * k                                            # vento: as pontas deitam para trás
    if side:
        fio(g, 16 + rd(s), 24, 4.6 + k, a + 6, w, .5, [hair[1], hair[2], hair[3]])
    elif back:
        for x, y, f in ((16, 26, 0.), (20, 27, .7), (25, 27, 1.4), (31, 26, 2.1)):
            fio(g, x, y, 3.6, 90 - 9 * s, w - f, .6, [hair[1], hair[2], hair[3]])
    braco_solto(g, 19 if side else 18, 26, o['arms'][0], not back, o['alto'])
    if side:
        perfil_solto(g, o['eye'], s)
        fio(g, 20, 24, 4. + k * .6, a - 2, w - .4, .45, [hair[1], hair[3], hair[4]], False)
    elif back:
        costas_soltas(g, s)
        for x, y, f, c in ((18, 24, .3, 3), (23, 24, 1., 4), (29, 24, 1.7, 3)):
            fio(g, x, y, 4.4, 90 - 8 * s, w - f, .5, [hair[1], hair[2], hair[c]], False)
    else:
        frente_solta(g, o['eye'], s)
        fio(g, 15, 25, 3.8, 94 - 9 * s, w, .5, [hair[1], hair[2], hair[4]])
        fio(g, 32, 25, 3.8, 86 - 9 * s, w - .8, .5, [hair[1], hair[2], hair[3]])
    return g.t.image()


def manga(g, front, tuck):
    curve = 35 if front else 14
    wrist, y = (curve + tuck, 31 - tuck) if front else (curve - 1 + tuck * .4, 31 - tuck * .5)
    start, m = 30 if front else 16, 28 - tuck / 2
    if not front:
        m = 28
    fill(g, ink, [[start - 2, 25], [start + 2, 24], [curve + 2, m], [wrist + 2, y], [wrist + 1, y + 3], [wrist - 2, y + 3], [curve - 2, 30], [start - 3, 29]])
    fill(g, cloth[2], [[start - 1, 25], [start + 1, 25], [curve + 1, m], [wrist + 1, y], [wrist - 1, y + 2], [curve - 1, 29], [start - 2, 28]])
    line(g, cloth[3], [[start - 1, 26], [curve, m], [wrist, y]])
    line(g, cloth[1], [[start - 1, 28], [curve - 1, m + 1]])
    line(g, gold[2], [[wrist - 1, y], [wrist + 1, y]])
    dot(g, skin[2], wrist, y + 1, 2); dot(g, skin[3], wrist + 1, y + 1)
    return rd(wrist), rd(y) + 1


def iara(o):
    o = {**dict(pose='idle', bob=0., w=0., lift=0., eye=0, mouth=0), **o}
    g, w, bob = Folha(), o['w'], rd(o['bob'])
    dom = o['pose'] == 'gift'
    flutter = 1.2 * S(w)
    tunica(g, flutter, bob)
    for i, x in enumerate((16, 20, 25, 30)):                   # bordado miúdo que corre com a barra
        dot(g, gold[3] if i % 2 else cloth[4], x + flutter * .6, 35 + (i % 2))
    manga(g, False, 0)
    fill(g, '#8a674f', [[16, 24 + bob], [22, 21 + bob], [27, 22 + bob], [31, 24 + bob], [28, 28 + bob], [23, 29 + bob], [18, 28 + bob]])
    fill(g, '#bd9470', [[17, 24 + bob], [21, 22 + bob], [24, 24 + bob], [28, 23 + bob], [30, 24 + bob], [26, 27 + bob], [21, 27 + bob]])
    line(g, '#e7c898', [[17, 24 + bob], [21, 23 + bob], [23, 25 + bob], [27, 24 + bob], [29, 24 + bob]])
    line(g, '#a3785f', [[18, 26 + bob], [22, 27 + bob], [26, 27 + bob], [28, 25 + bob]])
    for i, x in enumerate((19, 21, 23, 25)):                   # franja do xale
        dot(g, '#8a674f', x + .5 * S(w - i * .6), 29 + bob)
    dot(g, gold[0], 24, 26 + bob, 3, 2); dot(g, gold[3], 24, 26 + bob); dot(g, jade[4], 25, 26 + bob)
    x, y = manga(g, True, o['lift'])
    if dom:
        z = rd(o['lift'])
        manto_dobrado(g, 28 - z)
        pixels(g, skin[3], [[18, 35 - z], [19, 34 - z], [39, 34 - z], [40, 33 - z]])
    else:
        tip = y - 9
        line(g, ink, [[x + 2, tip + 2], [x + 2, y + 6]]); line(g, ink, [[x, tip + 2], [x, y + 6]])
        line(g, gold[1], [[x + 1, tip + 2], [x + 1, y + 6]])
        pixels(g, gold[3], [[x + 1, tip + 3], [x + 1, y - 2]])
        f = rd(.9 * S(w * 2))                                  # a chama do cristal respira
        fill(g, jade[1], [[x + 1, tip - 4], [x + 4, tip], [x + 1, tip + 3], [x - 1, tip]])
        fill(g, jade[3], [[x + 1, tip - 3 - max(0, f)], [x + 3, tip], [x + 1, tip + 2], [x, tip]])
        pixels(g, glow, [[x + 1, tip - 1], [x + 1, tip], [x + 1 + f, tip - 2]])
        dot(g, '#fffdf0', x + 1, tip)
        pixels(g, skin[3], [[x, y], [x + 1, y]])
    g.dy = bob
    tranca(g, .9 * S(w - .8), 0)
    cabeca_iara(g, o['eye'], o['mouth'])
    pixels(g, silver[1], [[27, 8], [28, 9], [23, 9]])          # pregas e joia do turbante
    pixels(g, gold[2], [[28, 11], [30, 11]]); dot(g, jade[4], 29, 11); dot(g, gold[1], 29, 12)
    dot(g, jade[4], 21, 22 + (1 if S(w - .5) > .6 else 0))     # brinco que balança
    return g.t.image()


def quadro(o):
    return iara(o[1]) if isinstance(o, tuple) else jovem(o)


def clips():
    c = {}
    for v, n in ((0, 'f'), (1, 'c'), (2, 'l')):
        sopro = lambda a: dict(bob=.5 - .55 * C(a), sway=(.7 * S(a - .8)) - (.3 if v == LADO else 0), w=a, vento=.18 * S(a - 1) + (.12 if v == LADO else 0), arms=(.4 * S(a), .4 * S(a)))
        c['jovem' + n], c['jovemP' + n] = ([{'v': v, 'eye': e, **sopro(a)} for a in ciclo(12)] for e in (0, 1))
        c['jovemR' + n] = [{'v': v, **sopro(a), 'arms': (3.4 if v == LADO else 2.6, 1. if v == LADO else -2.6), 'alto': 3.2 + 1.3 * S(a)} for a in ciclo(8)]
        c['jovemA' + n] = [{'v': v, 'bob': 3., 'vento': -.4, 'arms': (-1.6, 1.6)}]
        L = []
        for a in ciclo(12):
            legs = []
            for d in (0, PI):
                x, l, g = passo(a + d, 4.8, 3.2)
                legs.append((x, l, g / 12))
            L.append({'v': v, 'legs': tuple(legs), 'bob': 1.15 * abs(C(a)) - .1, 'w': a * (2 if v == LADO else 1),
                      'sway': -1.6 + .7 * S(2 * a) if v == LADO else 1.4 * S(a - .7), 'vento': 1. + .2 * S(2 * a) if v == LADO else 0.,
                      'arms': (-3.6 * C(a), 3.2 * C(a)) if v == LADO else (-1.4 * C(a), 1.4 * C(a)), 'alto': abs(C(a)) * .8})
        c['andaJ' + n] = L
    I = lambda pose, lift, **k: [('i', dict(pose=pose, w=a, bob=.5 - .55 * C(a), lift=lift(a), **k)) for a in ciclo(12)]
    for nome, pose, lift in (('iara', 'idle', lambda a: 0.), ('fala', 'talk', lambda a: 1.8 - 1.8 * C(a)), ('guia', 'guide', lambda a: 5.5 - .6 * C(a)), ('dom', 'gift', lambda a: 3.5 - .6 * C(a))):
        c[nome], c[nome + 'P'] = I(pose, lift), I(pose, lift, eye=1)
        if nome != 'iara':
            c[nome + 'B'] = I(pose, lift, mouth=1)
    return c


if __name__ == '__main__':
    import vigia, json
    from concurrent.futures import ProcessPoolExecutor
    allc = clips()
    if len(sys.argv) > 2:
        vigia.prova(sys.argv, allc, quadro)
    else:
        raiz = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'dist', 'kalandra')
        with ProcessPoolExecutor(6) as ex:
            ims = list(ex.map(quadro, [o for v in allc.values() for o in v], chunksize=6))
        x0, y0, n = AX - 32, AY - 56, 64                       # células de 64 com os pés em (32, 56)
        grava(os.path.join(raiz, 'assets', 'patio.png'), [i.crop((x0, y0, x0 + n, y0 + n)) for i in ims], 16)
        tab, i = {}, 0
        for k, v in allc.items():
            tab[k], i = [i, len(v)], i + len(v)
        with open(os.path.join(raiz, 'patio-atlas.js'), 'w', encoding='utf8', newline='\n') as f:
            f.write('/* Medidas da folha do Pátio (Aurora de moletom e Iara). Gerado por tools/hero-frames/patio.py. */\n(function(root){root.KalandraPatioAtlas=' + json.dumps(dict(size=64, ax=32, ay=56, cols=16, clips=tab), separators=(',', ':')) + ";})(typeof window==='undefined'?globalThis:window);\n")
        print(len(ims), 'quadros')

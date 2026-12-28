# Efeitos dos golpes dos companheiros e dos golpes conjuntos: quadros 2D pintados com paletas curtas, um atlas por elemento.
#   python golpes.py                 → dist/isometrico/assets/golpes-{fogo,agua,vento,terra,vidro,vinho,rosa,lua,mato}.png e dist/isometrico/strike-atlas.js
#   python golpes.py prova.png fogo  → folha de prova ampliada
# Cada quadro é uma matriz de índices da paleta (0 = vazio). Nada de degradê: ruído e distância escolhem um tom inteiro.
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from concurrent.futures import ProcessPoolExecutor
import onda as mare
import tecnicas
import mato

TAU = math.pi * 2
sin, cos = math.sin, math.cos
hexa = lambda s: [tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) for c in s.split()]
# 1 é sempre a tinta do contorno.
PAL = dict(
    fogo=hexa('131828 2b1a2a 4a2430 742234 b83a2c ee6b2c ffa53c ffdf7e fffbe0 3a3848 6a6678'),
    agua=hexa('131828 12304e 1c5272 2f80a0 58b4cc 9ce2ec e2fbff ffffff 2c4676 5c86ba a4cdea'),
    vento=hexa('131828 1d4a48 2f7a6c 56b898 9be8c0 dcffe6 ffffff 4f7a34 9ac252'),
    terra=hexa('131828 2a2a36 454756 666b74 90958f c4c4ac f0e8c8 3c5a30 6f9a44 b2d066 7a4a22 d88a34 ffd274 5a4436 8a6c50 b89a74 8a3440 d0604a f6a878'),
    # Orquídea Ceifeira: pétala (2 a 7) e vidro verde-azulado (8 a 11), nos mesmos índices da lâmina e da faceta
    vidro=hexa('1a1020 4c1c48 9c4270 e07ba4 ffb8cc ffe4ea ffffff d2fff0 1c6474 3aa2aa 86dcd2'),
    # Caracol-Vitral: vinho (2 a 8), âmbar (9 a 11), lilás (12 a 14) e verde-azulado (15 e 16)
    vinho=hexa('1a1020 3c0f2e 7c264a b8455e e07a70 f8b8a0 ffe8d8 ffffff 8e4a2a e0a03c ffe08a 582a70 8c50a4 d4a8f0 1e6468 7cd4bc'),
    # Cavaleiro Roseira: rosa (2 a 8), folha (9 a 11) e raiz (12 a 15)
    rosa=hexa('1a1020 3c0a20 7c1830 b83044 e86058 ffa890 ffe4d4 ffffff 24413a 4f7a4c 9cb872 38232b 5c3d3c 8a6250 c09a78'),
    # Mãe-da-Lua: luar (2 a 7), pena e casca (8 a 11), folha (12 a 14) e eco (15 a 17)
    lua=hexa('131828 2a2240 5c4a6a a08a8c e0cc98 fff2c4 ffffff 3a2c34 6a5044 9c8064 ccb48c 4e5a2c 8a8a3c c8b45c 2c4270 5c80b4 a8cce4'))

FOGO, AGUA, VENTO, TERRA = PAL['fogo'], PAL['agua'], PAL['vento'], PAL['terra']


def rng(s):
    return np.random.default_rng(s)


_n = {}


def ruido(seed, n=64, soft=1.6):
    """Ruído suave que se repete nas bordas (0 a 1)."""
    k = (seed, n, soft)
    if k not in _n:
        a = nd.gaussian_filter(rng(seed).random((n, n)), soft, mode='wrap')
        a -= a.min()
        _n[k] = a / a.max()
    return _n[k]


def olha(seed, u, v, n=64, soft=1.6):
    a = ruido(seed, n, soft)
    return nd.map_coordinates(a, [np.mod(v, n), np.mod(u, n)], order=1, mode='grid-wrap')


def grade(w, h, cx, cy):
    y, x = np.mgrid[0:h, 0:w].astype(float)
    return x - cx + .5, y - cy + .5


def tons(v, t):
    """v → índice: t é a lista (limite, índice), do menor para o maior."""
    out = np.zeros(v.shape, np.uint8)
    for lim, i in t:
        out[v >= lim] = i
    return out


def limpa(a, k=4):
    """Tira ilhas de menos de k pixels."""
    l, n = nd.label(a > 0, np.ones((3, 3)))
    if n:
        s = nd.sum(a > 0, l, range(1, n + 1))
        for i in np.nonzero(s < k)[0]:
            a[l == i + 1] = 0
    return a


def tinta(a, i=1, diag=False):
    m = a > 0
    a[nd.binary_dilation(m, np.ones((3, 3)) if diag else None) & ~m] = i
    return a


def poli(w, h, pts, over=4):
    im = Image.new('L', (w * over, h * over))
    ImageDraw.Draw(im).polygon([(x * over, y * over) for x, y in pts], fill=255)
    return np.asarray(im).reshape(h, over, w, over).mean((1, 3)) >= 127


def curva(pts, n=8, fecha=False):
    p = np.array(pts, float)
    k, out = len(p), []
    for i in range(k if fecha else k - 1):
        a, b, c, d = (p[(i + j) % k] if fecha else p[min(max(i + j, 0), k - 1)] for j in (-1, 0, 1, 2))
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not fecha:
        out.append(p[-1])
    return np.array(out)


sai = lambda k: 1 - (1 - min(1, max(0, k))) ** 3


# ---------- Fogo ----------
def bolas(w, h, cx, cy, lista, calor, seed, corte):
    """Nuvem de fogo em rolos: cada bola tem miolo quente virado para o centro e borda escura, e cobre as de trás."""
    x, y = grade(w, h, cx, cy)
    out = np.zeros((h, w), np.uint8)
    n = olha(seed, x * .8 + 9, y * .8 + 5, soft=2.2) - .5
    for bx, by, r, q in lista:
        if r < 1:
            continue
        d = np.hypot(x - bx, y - by) + n * r * .5
        m = d < r
        L = math.hypot(bx, by) or 1
        e = np.hypot(x - bx + bx / L * r * .3 + r * .12, y - by + by / L * r * .3 + r * .16) + n * r * .55
        v = (1 - e / r) * 1.15 + (calor + q) - .72
        out[m] = tons(v, [(-9, 2), (-.42, 3), (-.16, 4), (.1, 5), (.36, 6), (.62, 7), (.88, 8), (1.16, 9)])[m]
    if corte > 0:
        out[olha(seed + 5, x * 1.1, y * 1.1 - corte * 9, soft=2.4) < corte] = 0
    return out


def explosao(w, h, R, n, seed, chao):
    """Clarão, bola de fogo em rolos que se abre e sobe, línguas soltas e fumaça que se rasga."""
    out, g = [], rng(seed)
    bs = [(i * 2.399 + g.random() * .5, .1 + .95 * (i / 26) ** .5, .2 + .2 * g.random(), g.random(), g.random()) for i in range(27)]
    ling = [(g.random() * TAU, .8 + .6 * g.random(), g.random()) for _ in range(15)]
    cx, cy = w / 2, chao - R * .62
    for i in range(n):
        t = i / (n - 1)
        x, y = grade(w, h, cx, cy)
        if i == 0:                                                              # clarão: estrela branca de pontas desiguais
            a, d = np.arctan2(y, x), np.hypot(x, y)
            r = R * (.3 + .62 * np.abs(np.cos(a * 3.5 + .4)) ** 9 + .2 * np.abs(np.cos(a * 5 + 1.3)) ** 7)
            out.append(tons(-d / r, [(-1, 7), (-.84, 8), (-.66, 9)]))
            continue
        e = sai(t * 2.3)
        lista = []
        for a, d, r, q, z in bs:
            sobe = R * (.25 + .75 * d) * max(0, t - .12) * (.6 + z)
            rr = R * r * (.7 + .75 * sai(t * 3.4)) * (1 - max(0, t - .4) * .9)
            lista.append((cos(a) * d * R * .86 * e, sin(a) * d * R * .62 * e - sobe, rr, (q - .5) * .55 - (d - .5) * .5, z))
        lista.sort(key=lambda b: b[4])
        f = bolas(w, h, cx, cy, [b[:4] for b in lista], 1.42 - t * 2.05, seed + 3, max(0, t - .36) * 1.05)
        if t < .5:                                                              # línguas atiradas para fora
            v = np.full((h, w), -9.)
            for a, L, q in ling:
                for z in np.linspace(.35, 1, 9):
                    rr = R * L * e * z
                    v = np.maximum(v, 1 - np.hypot(x - cos(a) * rr * 1.1, y - sin(a) * rr * .8 - (z * t) ** 2 * R * .5) / max(.7, R * .1 * (1.15 - z) * (1 - t * 1.6)))
            m = (v > 0) & (f == 0)
            f[m] = tons(v, [(0., 5), (.3, 6), (.6, 8)])[m]
        if .05 < t < .6:                                                        # onda de choque rente ao chão
            rr = min(w * .485, R * 1.45 * sai(t * 1.7))
            d = np.abs(np.hypot(x, (y - R * .6) * 2.5) - rr)
            m = (d < 3.2 * (1 - t * 1.4)) & (olha(seed + 9, x * 1.4, y * 1.4) > t * 1.05) & (f == 0)
            f[m] = 8 if t < .2 else 7 if t < .36 else 6
        out.append(limpa(f))
    return out


def puff(w, n, seed, k=3, tabela=None):
    """Tufo que nasce quente e vira fumaça: o rastro de tudo que queima (ou neve e poeira, com outra tabela)."""
    out = []
    for v in range(k):
        g = rng(seed + v * 17)
        bs = [(g.random() * TAU, g.random(), .5 + .4 * g.random()) for _ in range(5)]
        for i in range(n):
            t = i / (n - 1)
            x, y = grade(w, w, w / 2, w / 2 + 2 - 4 * t)
            best = np.full((w, w), -9.)
            for a, d, r in bs:
                rr = w * .29 * r * (.55 + .8 * sai(t * 1.6))
                e = np.hypot(x - cos(a) * d * w * .2 * (.4 + t), y - sin(a) * d * w * .17 * (.4 + t))
                best = np.maximum(best, 1 - e / rr)
            nn = olha(seed + v, x * 1.5 + 30 * v, y * 1.5 + t * 8) - .5
            q = best + nn * .7 - max(0, t - .35) * 1.25
            f = tons(q, tabela(t))
            f[q < .02] = 0
            out.append(limpa(f, 3))
    return out


def quente(t):
    c = [(0., 4), (.2, 5), (.42, 6), (.62, 7), (.82, 9)] if t < .22 else [(0., 3), (.2, 4), (.42, 5), (.66, 6), (.86, 8)] if t < .45 else [(0., 2), (.2, 3), (.46, 4), (.76, 5)] if t < .68 else [(0., 2), (.28, 10), (.6, 11)]
    return c


def ciclone(w, h, n, frente):
    out = []
    cx, base = w / 2, h - 14
    alto = base - 6
    x, y = grade(w, h, 0, 0)
    for i in range(n):
        t = i / n
        k = (base - y) / alto
        kk = np.clip(k, 0, 1)
        nn = olha(41, x * .62, y * .62 + t * 64, soft=2.4)
        raio = 12 + 12 * kk + 44 * kk ** 1.7 + (nn - .5) * (9 + 26 * kk)
        meio = cx + (6 * np.sin(kk * 5.2 - t * TAU) + 3 * np.sin(kk * 9 - t * TAU * 2)) * kk
        u = (x - meio) / raio
        dentro = np.abs(u) < 1
        th = np.arcsin(np.clip(u, -1, 1)) / math.pi                             # -.5 a .5 na face da frente
        s = (th if frente else 1 - th) + kk * 1.05 - t
        w1 = olha(77, s * 64, kk * 50, soft=2.6) - .5                            # línguas largas e irregulares
        w2 = olha(78, s * 128, kk * 90, soft=1.5) - .5                           # fios finos por dentro delas
        v = .5 + w1 * 1.75 + w2 * .55 + .2 * np.cos((s * 2 + w1 * .5) * TAU) + (1 - np.abs(u)) * .12 - kk * .12
        if frente:
            f = tons(v, [(.3, 3), (.4, 4), (.5, 5), (.63, 6), (.8, 7), (.98, 8), (1.16, 9)])
        else:
            f = tons(v, [(-9, 2), (.26, 3), (.52, 4), (.82, 5), (1.1, 6)])
        f[~dentro | (k < -.03) | (k > 1)] = 0
        f[(k > .74) & (nn < (k - .74) * 3.4)] = 0                               # o topo se rasga em labaredas
        out.append(limpa(f, 6))
    return out


def orbe(w, n):
    out = []
    for i in range(n):
        t = i / n
        x, y = grade(w, w, w / 2, w / 2)
        d, a = np.hypot(x, y), np.arctan2(y, x)
        nn = olha(5, a / TAU * 64 + t * 64, d * 2.2 - t * 64)
        q = 1 - d / (w * .37) + (nn - .5) * .75
        out.append(limpa(tons(q, [(0., 4), (.14, 5), (.32, 6), (.52, 7), (.7, 8), (.86, 9)])))
    return out


def giro(w, pts, cores, n=16, extra=None):
    """Objeto pequeno pintado em n direções: gira sem borrar."""
    out = []
    for i in range(n):
        a = i / n * TAU
        f = np.zeros((w, w), np.uint8)
        for p, c in zip(pts, cores):
            q = [(w / 2 + x * cos(a) - y * sin(a), w / 2 + x * sin(a) + y * cos(a)) for x, y in p]
            f[poli(w, w, q)] = c
        out.append(tinta(f))
    return out


PENA = ([[(-8, 0), (-3, -2.6), (4, -2.2), (8, 0), (4, 2.2), (-3, 2.6)], [(-2, -1.6), (4, -1.2), (8, 0), (4, 1.2), (-2, 1.6)], [(2, -.7), (8, 0), (2, .7)]], [10, 6, 8])


# ---------- Água e gelo ----------
def faceta(f, w, h, base, topo, larg, claro=(7, 7), meio=11, escuro=10, brilho=8):
    """Cristal: face clara à esquerda, escura à direita, aresta que brilha."""
    (bx, by), (tx, ty) = base, topo
    L = math.hypot(tx - bx, ty - by) or 1
    ux, uy = (tx - bx) / L, (ty - by) / L
    nx, ny = -uy, ux
    if nx > 0:
        nx, ny = -nx, -ny
    omb = (bx + ux * L * .66, by + uy * L * .66)
    esq, dir_ = (omb[0] + nx * larg, omb[1] + ny * larg), (omb[0] - nx * larg * .85, omb[1] - ny * larg * .85)
    pe, pd = (bx + nx * larg * .7, by + ny * larg * .7), (bx - nx * larg * .6, by - ny * larg * .6)
    m = poli(w, h, [pe, esq, (tx, ty), dir_, pd])
    tinta_m = nd.binary_dilation(m) & ~m
    f[tinta_m] = 1
    f[m] = meio
    f[poli(w, h, [(bx, by), (omb[0], omb[1]), (tx, ty), dir_, pd])] = escuro
    im = Image.new('L', (w, h))
    ImageDraw.Draw(im).line([dir_, pd], fill=255)
    f[(np.asarray(im) > 0) & m] = 9
    f[poli(w, h, [pe, esq, (tx, ty), (omb[0] + nx * larg * .45, omb[1] + ny * larg * .45), (bx + nx * larg * .3, by + ny * larg * .3)])] = claro[0]
    im = Image.new('L', (w, h))
    ImageDraw.Draw(im).line([(omb[0] + nx * larg * .7, omb[1] + ny * larg * .7), (tx, ty)], fill=255)
    f[(np.asarray(im) > 0) & m] = brilho


def cacos(f0, chao, n, seed, forca=1., queda=1.):
    """Quebra um quadro pronto em pedaços rígidos (células) que voam, giram pouco e caem."""
    h, w = f0.shape
    g = rng(seed)
    ys, xs = np.nonzero(f0)
    k = max(10, len(ys) // 130)
    idx = g.choice(len(ys), k, replace=False)
    c = np.stack([xs[idx], ys[idx]], 1).astype(float)
    dono = np.argmin(((xs[:, None] - c[None, :, 0]) ** 2 + (ys[:, None] - c[None, :, 1]) ** 2), 1)
    cx, cy = xs.mean(), chao
    vel = [((c[i, 0] - cx) * .095 * forca + g.normal(0, .9), (c[i, 1] - cy) * .045 * forca - 1.6 * forca - g.random() * 2.4, g.random()) for i in range(k)]
    out = []
    for q in range(1, n + 1):
        f = np.zeros_like(f0)
        for i in range(k):
            some = .35 + .65 * vel[i][2]
            if q / n > some:
                continue
            m = dono == i
            px, py = xs[m], ys[m]
            enc = max(0., 1 - max(0, q / n - some * .5) * 1.7)                  # o pedaço diminui comendo as bordas
            r = np.hypot(px - c[i, 0], py - c[i, 1])
            z = r <= (r.max() * enc * .82 + .5)
            nx = np.round(px[z] + vel[i][0] * q * 1.25).astype(int)
            ny = np.round(py[z] + vel[i][1] * q * 1.25 + .42 * queda * q * q).astype(int)
            ny = np.minimum(ny, chao + 3 + int(vel[i][2] * 6))
            ok = (nx >= 1) & (nx < w - 1) & (ny >= 1) & (ny < h - 1)
            f[ny[ok], nx[ok]] = f0[py[z][ok], px[z][ok]]
        out.append(tinta(limpa(f, 3)))
    return out


def buque(w, h, n_c, seed, fases):
    """Cristais que brotam do chão em buquê: sobem de dentro da terra, param e se estilhaçam."""
    g = rng(seed)
    cx, chao = w / 2, h - 12
    cs = []
    for i in range(n_c):
        u = (i + .5) / n_c * 2 - 1
        cs.append((u * w * .33, abs(u), (.62 + .38 * g.random()) * (1 - abs(u) * .5), u * .62 + g.normal(0, .06), i % 2, g.random()))
    cs.sort(key=lambda c: (c[4], -c[1]))
    alto = h - 18
    out = []
    for e in fases:
        f = np.zeros((h, w), np.uint8)
        for x, u, s, lean, front, q in cs:
            k = sai((e - u * .22 - q * .1) * 1.5)
            if k <= .03:
                continue
            L = alto * s
            by = chao + (3 if front else -2) - u * 3
            bx = cx + x
            tx, ty = bx + sin(lean) * L, by - cos(lean) * L
            dx, dy = (tx - bx) * (k - 1), (ty - by) * (k - 1)                    # emerge: o cristal inteiro sobe por trás do chão
            q2 = np.zeros((h, w), np.uint8)
            faceta(q2, w, h, (bx + dx, by + dy), (tx + dx, ty + dy), max(2.4, L * .105 + 1.2))
            lim = int(by) + 2
            q2[lim:] = 0
            f[q2 > 0] = q2[q2 > 0]
        out.append(f)
    return out, chao


def geada(w, h, n, seed, cor, corte):
    """Desenho do chão em perspectiva: rachaduras de células que se espalham a partir do centro."""
    g = rng(seed)
    x, y = grade(w, h, w / 2, h / 2)
    y = y * 2
    p = g.random((150, 2)) * [w * 1.1, h * 2.2] - [w * .55, h * 1.1]
    d = np.sort(np.stack([np.hypot(x + (olha(seed, x * .5, y * .5) - .5) * 18 - a, y - b) for a, b in p]), 0)
    borda, r = d[1] - d[0], np.hypot(x, y)
    out = []
    for i in range(n):
        R = w * .49 * sai((i + 1) / n)
        k = r / R + (olha(seed + 1, x * .8, y * .8) - .5) * .35
        f = np.zeros((h, w), np.uint8)
        cor(f, borda, k, d[0], x, y)
        f[k > 1] = 0
        out.append(limpa(f, corte))
    return out


def cor_gelo(f, b, k, d, x, y):
    f[((x + y / 2).astype(int) % 2 == 0) & (y.astype(int) % 4 == 0) & (k < .8)] = 4
    f[b < 2.2] = 5
    f[b < 1.2] = 7
    f[(k > .86) & (d < 4)] = 6


def cor_fissura(f, b, k, d, x, y):
    f[b < 3.4 * (1.15 - k)] = 1
    f[b < 1.9 * (1.1 - k)] = 11
    f[b < 1.1 * (1. - k)] = 12
    f[b < .7 * (.62 - k)] = 13


def congelada(f0, avanco, seed=3, ponta=118):
    """A mesma onda virando gelo da ponta para trás: facetas, fios de luz e pingentes."""
    h, w = f0.shape
    x, y = grade(w, h, 0, 0)
    g = rng(seed)
    p = np.stack([g.random(70) * w, g.random(70) * h], 1)
    dd = np.stack([np.hypot((x - a) * 1.25 + (y - b) * .5, (y - b) * .9) for a, b in p])
    o = np.sort(dd, 0)
    cel = np.argmin(dd, 0)
    tom = g.integers(0, 4, 70)[cel]
    corpo = f0 > 1
    f = f0.copy()
    luz = np.isin(f0, (6, 7, 8))
    fr = x > w * (1 - avanco) + (olha(8, x, y) - .5) * 26
    novo = np.choose(tom, [9, 10, 10, 11]).astype(np.uint8)
    novo[(x * .8 + y).astype(int) % 23 < 2] = 6
    novo[luz] = np.where(tom[luz] % 2 == 0, 8, 7)
    novo[o[1] - o[0] < 1.3] = 7
    novo[(o[1] - o[0] < 1.3) & (tom == 0)] = 4
    f[corpo & fr] = novo[corpo & fr]
    if avanco > .5:                                                             # pingentes sob a crista
        for i in range(9):
            cx = int(ponta + i * 6.4)
            col = np.nonzero(corpo[:, cx])[0]
            if not len(col):
                continue
            quebra = np.nonzero(np.diff(col) > 6)[0]
            if not len(quebra):
                continue
            y0 = col[quebra[0]]
            L = int((7 + 12 * g.random()) * (avanco - .4) * 1.6)
            for j in range(L):
                ww = max(0, int(2.4 * (1 - j / L)))
                f[y0 + j, cx - ww:cx + ww + 1] = 11
                f[y0 + j, cx - ww] = 7
    return tinta(f)


def respingo(w, h, n, seed, forca=1.):
    """Coroa d'água: línguas que abrem, afinam e caem em gotas."""
    g = rng(seed)
    ls = [(-1.15 + 2.3 * (i + .5) / 9 + g.normal(0, .06), .5 + .5 * g.random(), g.random()) for i in range(9)]
    out = []
    cx, chao = w / 2, h - 12
    for i in range(n):
        t = (i + .6) / n
        x, y = grade(w, h, cx, chao)
        v = np.full((h, w), -9.)
        for a, s, q in ls:
            L = (h * .92) * s * forca * sai(t * 2.1) * (1 - .32 * abs(a))
            corta = max(0, t - .38) * 1.45                                       # a base some primeiro
            for z in np.linspace(corta, 1, 34):
                if z > 1:
                    break
                px, py = sin(a) * L * z * 1.05, -cos(a) * L * z + (z * t) ** 2 * h * .62
                r = (8.4 * (1 - z * .8) + (2.4 if z > .9 else 0) + sin(z * 11 + s * 20) * .7) * (1 - t * .5)
                v = np.maximum(v, 1 - np.hypot(x - px, y - py) / max(.6, r))
        f = tons(v, [(0., 3), (.26, 4), (.46, 6), (.7, 8)])
        d = np.abs(np.hypot(x, y * 2.4) - w * .42 * sai(t * 1.3))
        f[(d < 2.2 * (1 - t)) & (f == 0) & (olha(seed, x * 2, y * 2) > t * .8)] = 6
        out.append(tinta(limpa(f, 3)))
    return out


def presas(w, h, n):
    """Mandíbula de gelo: duas fileiras de presas que se fecham sobre o alvo e estouram."""
    out = []
    cx, cy = w / 2, h / 2
    abre = [40, 36, 33, 14, 0]
    for i, ab in enumerate(abre):
        f = np.zeros((h, w), np.uint8)
        for lado in (-1, 1):
            y0 = cy + lado * (ab + 17)
            arco = [(cx + cos(math.pi * q) * -w * .4, y0 + lado * 9 * sin(math.pi * q)) for q in np.linspace(0, 1, 12)]
            base = arco + [(px, py - lado * 6) for px, py in arco[::-1]]
            m = poli(w, h, base)
            f[nd.binary_dilation(m)] = 1
            f[m] = 11
            f[m & (olha(4, *grade(w, h, 0, 0)) > .55)] = 6
            for j in range(6):
                q = (j + .5) / 6
                bx, by = cx - cos(math.pi * q) * w * .38, y0 + lado * 7 * sin(math.pi * q)
                L = (15 + 10 * sin(math.pi * q)) * (1.4 if j in (1, 4) else 1)
                faceta(f, w, h, (bx, by), (bx + (cx - bx) * .12, by - lado * L), 4.6)
        out.append(f)
    out.append(out[-1])
    out += cacos(out[-1], h - 6, n - len(out), 9, 1.5, .8)
    return out


# ---------- Vento ----------
def lamina(w, h, n, cortes, R, larg, seed, arco=.8):
    """Corte de vento em pincelada seca: fios que se abrem juntos, com falhas, e se desfazem da base para a ponta."""
    out = []
    x, y = grade(w, h, w / 2, h / 2)
    for i in range(n):
        t = i / (n - 1)
        f = np.zeros((h, w), np.uint8)
        for c, (ang, lado) in enumerate(cortes):
            u, v = (x * cos(ang) + y * sin(ang)) * lado, -x * sin(ang) + y * cos(ang)
            d, th = np.hypot(u + R, v), np.arctan2(v, u + R) / arco              # th: -1 a 1 ao longo do fio
            vai = -1 + 2.15 * sai((i + 1 - c * .5) / 2.2)
            some = -1.2 + 2.3 * max(0, t - .3) / .7
            perfil = np.clip(1 - th ** 2, 0, 1) ** .7 * larg * (1 if t < .3 else 1 - (t - .3) * .9)
            fios = olha(seed + c, d * 5.2, th * 5 + 8, soft=1.1)                 # quase constante ao longo do fio
            falha = olha(seed + 9 + c, th * 26 + d * .3, d * 2.4, soft=1.6)
            q = (d - (R - perfil * .75)) / np.maximum(.6, perfil)                # 0 por dentro, 1 na borda de fora
            m = (np.abs(th) < 1) & (th < vai) & (th > some) & (q > 0) & (q < 1) & (perfil > .9)
            m &= (q > .5 + (1 - th) * .1) | (fios > .34 + (.62 - q) * .3)
            m &= falha > (t - .22) * .95
            z = q + (fios - .5) * .55 + (.12 if t < .2 else -t * .3)
            cor = tons(z, [(-9, 3), (.24, 4), (.44, 5), (.62, 6), (.78, 7)])
            f[m] = cor[m]
            solto = (np.abs(th) < 1.12) & (th < vai) & (th > some) & (np.abs(d - R - perfil * .25 - 4 - 7 * fios) < .8) & (falha > .55 + t * .2) & (f == 0)
            f[solto] = 5
        out.append(limpa(f, 4))
    return out


def caracol(w, h, n, seed):
    """Vento desenhado: fio que corre e se enrola na ponta."""
    p = curva([(3, h * .62), (w * .3, h * .5), (w * .62, h * .56), (w * .86, h * .42), (w * .84, h * .2), (w * .7, h * .16), (w * .64, h * .32), (w * .74, h * .38)], 12)
    out = []
    for i in range(n):
        a, b = max(0, (i - 2.4) / (n - 2.4)), min(1, (i + 1.4) / (n * .62))
        f = np.zeros((h, w), np.uint8)
        L = len(p)
        for j in range(int(a * L), int(b * L)):
            q = (j / L - a) / max(.01, b - a)
            r = 1 if .25 < q < .9 else 0
            x, y = int(p[j][0]), int(p[j][1])
            f[y:y + 1 + r, x:x + 2] = 7 if q > .62 else 6 if q > .3 else 5
        out.append(f)
    return out


FOLHA = ([[(-5, 0), (-1, -2.6), (4, -1.4), (6, 0), (2, 2), (-2, 1.8)], [(-4, 0), (0, -1.8), (5, 0)]], [8, 9])


# ---------- Terra ----------
def rocha(f, w, h, bx, by, L, larg, lean, seed, musgo=False, brasa=False, k=1.):
    """Lasca de pedra: contorno quebrado, face clara e face escura, veios, musgo no topo. k: quanto já saiu do chão."""
    g = rng(seed)
    esq, dir_ = [], []
    for i in range(6):
        z = i / 5
        ww = larg * (1 - z ** 1.7) * (.82 + .36 * g.random())
        ox = bx + lean * L * z
        esq.append((ox - ww, by - L * z))
        dir_.append((ox + ww * .92, by - L * z + 2 * g.random()))
    topo = (bx + lean * L * 1.04, by - L * 1.03)
    s = L * (1 - k)
    d = lambda pts: [(x - lean * s, y + s) for x, y in pts]
    q = np.zeros((h, w), np.uint8)
    m = poli(w, h, d(esq + [topo] + dir_[::-1]))
    if not m.any():
        return
    fio = [((a[0] * .42 + b[0] * .58) + (i % 2) * larg * .22, a[1]) for i, (a, b) in enumerate(zip(esq, dir_))]
    q[m] = 5
    q[poli(w, h, d(fio + [topo] + dir_[::-1])) & m] = 3
    q[poli(w, h, d(esq + [topo] + [(e[0] * .55 + v[0] * .45, e[1]) for e, v in zip(esq, fio)][::-1])) & m] = 6
    x, y = grade(w, h, 0, 0)
    n = olha(seed, x * 1.2, y * .7 - s)
    q[m & (q == 5) & (n > .66)] = 4
    q[m & (q == 3) & (n < .36)] = 2
    q[m & (q == 6) & (n > .7)] = 5
    im = Image.new('L', (w, h))
    dr = ImageDraw.Draw(im)
    for i in range(2):                                                          # veios
        z = 1 + i * 2
        a, b, c = d([esq[z], fio[z], dir_[min(5, z + 1)]])
        dr.line([a, (b[0], b[1] + 3), c], fill=255)
    q[(np.asarray(im) > 0) & m] = 12 if brasa else 2
    if musgo:
        dt = y - np.where(m.any(0), m.argmax(0), 999)[None, :]
        lim = 3 + 5 * olha(seed + 2, x * 2, x * 0)
        q[m & (dt < lim) & (n > .22)] = 9
        q[m & (dt < lim * .5) & (n > .22)] = 10
        q[m & (dt >= lim) & (dt < lim + 1.5) & (n > .3)] = 8
    q[nd.binary_dilation(m) & ~m] = 1
    q[int(round(by)) + 2:] = 0
    f[q > 0] = q[q > 0]


def lascas(w, h, seed, defs, sobe, n_cai, forca=.8):
    """Um grupo de pedras que rompe o piso, para e desaba."""
    chao = h - 10
    out = []
    for e in sobe:
        f = np.zeros((h, w), np.uint8)
        for i, (x, dy, L, larg, lean, atraso, musgo) in enumerate(defs):
            k = min(1.04, sai((e - atraso) * 1.7) * (1.07 if .5 < e - atraso < .8 else 1))
            if k > .05:
                rocha(f, w, h, w / 2 + x, chao + dy, L, larg, lean, seed + i, musgo, False, k)
        out.append(f)
    return out + cacos(out[-1], chao, n_cai, seed + 90, forca, 1.15)


def montanha():
    g = rng(21)
    defs = []
    for i in range(15):
        u = -1 + 2 * ((i * 7) % 15 + .5) / 15
        fr = i // 5
        defs.append((u * 66 + g.normal(0, 2), -9 + fr * 6 - abs(u) * 3, (112 - fr * 26) * (1 - abs(u) ** 1.5 * .62) * (.8 + .25 * g.random()), 11 + 4 * g.random() - fr * 1.5, u * .34, abs(u) * .3 + fr * .05, i % 3 != 1))
    return lascas(186, 146, 300, defs, (.12, .26, .42, .6, .85, 1.3), 9, 1.)


def cogumelos():
    """A semente do Musgo desperta: pedras cobertas de musgo e chapéus que se abrem."""
    w, h, chao = 92, 88, 78
    defs = [(-24, -2, 36, 7, -.3, .1, True), (22, -3, 40, 8, .28, .05, True), (0, -5, 60, 11, -.03, 0, True), (-12, 3, 26, 7, -.16, .15, True), (13, 4, 24, 6, .2, .2, True)]
    base = lascas(w, h, 500, defs, (.15, .3, .48, .7, 1., 1.3, 1.3), 1)[:7]
    x, y = grade(w, h, 0, 0)
    for i, f in enumerate(base):
        for cx, cy, r, at in ((46, 14, 10, 2), (25, 40, 7, 3), (68, 36, 8, 3), (36, 58, 5, 4), (60, 60, 5, 4)):
            k = sai((i - at + 1) / 2.4)
            if k <= 0:
                continue
            rr = r * k
            pe = (np.abs(x - cx) < max(1, rr * .24)) & (y > cy) & (y < cy + rr * 1.3)
            cap = (((x - cx) / rr) ** 2 + ((y - cy) / (rr * .82)) ** 2 < 1) & (y < cy + rr * .24)
            m = pe | cap
            f[nd.binary_dilation(m) & ~m] = 1
            f[pe] = 7
            f[cap] = 18
            f[cap & ((x - cx + rr * .35) ** 2 + (y - cy + rr * .3) ** 2 < (rr * .62) ** 2)] = 19
            f[cap & (y > cy + rr * .02)] = 17
            for a, b in ((-.3, -.42), (.36, -.3), (.02, -.05)):
                f[cap & (np.hypot(x - cx - a * rr, y - cy - b * rr) < max(.8, rr * .15))] = 7
    return base + cacos(base[-1], chao, 7, 77, .9, 1.1)


def po(t):
    return [(0., 15), (.24, 16), (.62, 7 if t < .3 else 16)] if t < .55 else [(0., 14), (.3, 15), (.7, 16)]


def neve(t):
    return [(0., 5), (.2, 6), (.5, 7), (.78, 8)] if t < .5 else [(0., 4), (.3, 5), (.62, 6)]


def espuma(t):
    return [(0., 4), (.18, 5), (.4, 6), (.68, 8)] if t < .5 else [(0., 3), (.24, 4), (.55, 6)]


SEIXO = ([[(-5.5, -1), (-3, -5), (2.5, -5), (5.5, -1.5), (4, 4), (-2.5, 5)], [(-4, -1), (-2, -4), (2, -4), (0, 0), (-3, 2)], [(-1, -5), (3, -4.6), (2, -2.4)]], [4, 6, 9])


# ---------- Pétala e vidro (Orquídea Ceifeira) ----------
PETALA = ([[(-7.5, 0), (-4, -2.8), (1.5, -3.2), (6, -1.4), (8.5, 0), (5, 2.2), (0, 3), (-5, 2)], [(-7, 0), (-3.5, -2), (1.5, -2.4), (6, -1), (8.5, 0), (1.5, 0)], [(-4, -.4), (2, -.9), (8.5, 0), (2, .5)]], [3, 5, 6])
PETALA_R = ([[(-6.5, 0), (-4, -3.6), (1, -4.6), (6, -2.6), (7, .4), (4, 3.6), (-1, 4), (-5, 2.4)], [(-5.6, 0), (-3, -2.8), (1, -3.8), (6, -2), (6.6, 0), (0, 1)], [(-2, -2.4), (2, -3.2), (5.6, -1.4), (3, -1)]], [3, 5, 6])
CACO = ([[(-5, 1), (-1, -3.4), (5, -1), (2, 3)], [(-5, 1), (-1, -3.4), (1, 0)]], [10, 8])


def polen(t):
    return [(-9, 2), (-.5 + t * .5, 3), (-.2 + t * .5, 4), (.12 + t * .5, 5), (.42 + t * .5, 6), (.8 + t * .5, 7)]


def mosto(t):
    return [(0., 2), (.16, 3), (.38, 4), (.62, 5), (.84, 7)] if t < .45 else [(0., 2), (.24, 3), (.6, 4)]


GOTA = ([[(-10, 0), (-4, -2.2), (2, -4.6), (6.5, -3), (8, 0), (6.5, 3), (2, 4.6), (-4, 2.2)], [(-6, 0), (1, -3.2), (5.6, -2), (6.8, 0), (4, 2)], [(1, -2.6), (4.8, -1.8), (4.4, 0), (1.6, -.6)]], [3, 4, 7])


def roda(w, h, fases):
    """A espiral do vitral deitada no chão, só de luz: o chumbo fica vazio. fases: (raio de 0 a 1, giro, quanto já se desfez)."""
    out, volta, abre = [], .6, 2.58
    b = -math.log(volta) / TAU
    x, y = grade(w, h, w / 2, h / 2)
    y = y * 2.1
    R0 = w * .49
    r, th = np.hypot(x, y) + 1e-6, np.arctan2(y, x)
    for raio, gira, some in fases:
        r0 = R0 * raio
        phi = np.mod(th - gira - abre, TAU)
        n = np.floor((-np.log(r / r0) / b - phi) / TAU)
        s = phi + TAU * n
        fora = r0 * np.exp(-b * s)
        v = (fora - r) / (fora * (1 - volta))
        seg = np.choose(np.clip(n, 0, 3).astype(int), (.6, .78, 1.05, 1.57))
        i = np.floor(s / seg)
        f = s / seg - i
        ok = (n >= 0) & (r > r0 * .1) & (np.minimum(f, 1 - f) * seg * r > 1.7) & (v * fora * (1 - volta) > 1.9)
        k = np.mod(np.sin((i + n * 31) * 127.1 + 74.7) * 43758.5453, 1)
        q = np.mod(np.sin((i + n * 31) * 311.7 + 19.3) * 43758.5453, 1)
        claro = (f + v < .8).astype(int) + (r < r0 * .45)
        t = np.where(k < .42, np.choose(claro, (4, 5, 6)), np.where(k < .74, np.choose(claro, (10, 11, 7)), np.where(k < .92, np.choose(claro, (13, 14, 7)), np.choose(claro, (15, 16, 7))))).astype(np.uint8)
        t[~ok | (q < some)] = 0
        t[(r < r0 * .1)] = 8 if some < .5 else 0
        out.append(t)
    return out


def flor(w, h, n):
    """Flor de vidro que nasce em volta de quem está no centro e se fecha: pétalas em vitral, de trás para a frente."""
    out, cx, chao = [], w / 2, h - 16
    for i in range(n):
        e = (i + 1) / n
        cresce, fecha = sai(e * 1.9), max(0., e - .34) / .66
        fecha = fecha * fecha * (3 - 2 * fecha)
        f = np.zeros((h, w), np.uint8)
        for lado, frente, larg0 in ((-1.0, 0, 17), (1.0, 0, 17), (0, 0, 21), (-.62, 1, 19), (.62, 1, 19), (0, 1, 22)):
            L = 88 * cresce * (1 if not frente else .86)
            abre = lado * (1.25 - 1.02 * fecha) + (0 if lado else 0)
            bx, by = cx + lado * 13, chao + (5 if frente else -4) - abs(lado) * 3
            esq, dir_, meio = [], [], []
            for j in range(13):
                z = j / 12
                a = abre * (1 - z * (.35 + .75 * fecha))
                px, py = bx + sin(a) * L * z, by - cos(a) * L * z * (1 if lado or not frente else .55 + .45 * fecha)
                ww = larg0 * cresce * (sin(math.pi * min(1, z * .86 + .1)) ** .8) * (1 - .15 * fecha)
                nx, ny = cos(a), sin(a)
                esq.append((px - nx * ww, py - ny * ww)); dir_.append((px + nx * ww, py + ny * ww)); meio.append((px, py))
            m = poli(w, h, esq + dir_[::-1])
            if not m.any():
                continue
            x, y = grade(w, h, 0, 0)
            q = np.zeros((h, w), np.uint8)
            q[m] = 4 if frente else 3
            q[poli(w, h, esq + meio[::-1]) & m] = 5 if frente else 4
            z = np.hypot(x - bx, y - by) / max(1, L)
            canto = poli(w, h, esq + meio[::-1])
            pano = np.floor(z * 4.1).astype(int) + canto * 2 + int(lado * 3) + frente     # um vidro verde a cada cinco
            q[m & (pano % 5 == 0)] = 11 if frente else 10
            q[m & (pano % 5 == 3)] = 6 if frente else 5
            im = Image.new('L', (w, h)); dr = ImageDraw.Draw(im)
            dr.line(meio, fill=255)
            for j in (3, 6, 9):
                dr.line([esq[j], meio[j - 1], dir_[j]], fill=255)
            q[(np.asarray(im) > 0) & m] = 1
            im = Image.new('L', (w, h)); ImageDraw.Draw(im).line([(a[0] + 2, a[1] + 1) for a in esq[2:10]], fill=255)
            q[(np.asarray(im) > 0) & m] = 7
            q[nd.binary_dilation(m) & ~m] = 1
            f[q > 0] = q[q > 0]
        f[chao + 10:] = 0
        out.append(f)
    return out, chao



# ---------- Rosa e espinho (Cavaleiro Roseira) ----------
def espinho(w, h, defs, ks, seed):
    """Moita de espinhos que rompe o piso: hastes de raiz curvas, com farpas dos dois lados e a ponta rubra acesa."""
    out, chao = [], h - 8
    for k in ks:
        f = np.zeros((h, w), np.uint8)
        for i, (x, dy, L, larg, lean, atraso) in enumerate(defs):
            e = min(1.06, max(0, k - atraso) / (1 - atraso) if k <= 1 else 1)
            if e <= .04:
                continue
            n, eixo = 16, []
            for j in range(n + 1):
                z = j / n
                eixo.append((w / 2 + x + lean * L * z ** 1.7 * e, chao + dy - L * e * z))
            lado = lambda s: [(px + s * larg * (1 - (j / n) ** 1.5) * min(1, e * 1.3), py) for j, (px, py) in enumerate(eixo)]
            esq, dir_ = lado(-1), lado(1)
            q = np.zeros((h, w), np.uint8)
            for j in range(3, n - 2, 3) if e > .3 else ():                      # farpas
                s = -1 if (j // 3 + i) % 2 else 1
                a = (esq if s < 0 else dir_)[j]
                q[poli(w, h, [(a[0] - s, a[1] + 3), (a[0] + s * (3 + larg * .5), a[1] - 3), (a[0] - s, a[1] - 2)])] = 15
            m = poli(w, h, esq + dir_[::-1])
            q[m] = 13
            q[poli(w, h, esq + eixo[::-1]) & m] = 14
            q[poli(w, h, esq + [(a[0] * .7 + b[0] * .3, a[1]) for a, b in zip(esq, dir_)][::-1]) & m] = 15
            y = np.mgrid[0:h, 0:w][0]
            q[m & (np.mod(y + i * 3 - np.mgrid[0:h, 0:w][1] // 2, 7) == 0)] = 12
            topo = eixo[-1][1]
            q[m & (y < topo + L * e * .32)] = 5
            q[m & (y < topo + L * e * .2)] = 6
            q[m & (y < topo + L * e * .1)] = 7
            solido = q > 0
            q[nd.binary_dilation(solido) & ~solido] = 1
            q[int(chao + dy) + 2:] = 0
            f[q > 0] = q[q > 0]
        out.append(f)
    return out


def rosao(w, h, fases):
    """Rosa enorme deitada no chão, vista de cima: pétalas em três voltas que se abrem. fases: (abertura, giro, quanto já se desfez)."""
    out = []
    for abre, gira, some in fases:
        f = np.zeros((h, w), np.uint8)
        cx, cy, R = w / 2, h / 2, 96 * abre
        for volta, (n, r, larg) in enumerate(((7, 1., .42), (6, .74, .36), (5, .5, .27), (3, .28, .18))):
            for i in range(n):
                if some and rng(i + volta * 13).random() < some * 1.15:
                    continue
                a = (i + volta * .5) / n * TAU + gira * (1 + volta * .4)
                solta = 1 + some * .3
                pts = []
                for e in np.linspace(0, TAU, 22, endpoint=False):
                    k = 1 - some * .55
                    u, v = r * R * (.56 * solta + .44 * k * cos(e)), larg * R * k * sin(e) * (1 + .12 * cos(3 * e))
                    pts.append((cx + (cos(a) * u - sin(a) * v), cy + (sin(a) * u + cos(a) * v) * .5))
                m = poli(w, h, pts)
                if not m.any():
                    continue
                x, y = grade(w, h, cx, cy)
                y = y * 2
                d = (x * cos(a) + y * sin(a)) / max(1, r * R * solta)
                t = (-x * sin(a) + y * cos(a)) / max(1, larg * R)
                claro = d + .18 * (-cos(a) - sin(a)) + .1 * np.cos(t * 7)
                q = np.zeros((h, w), np.uint8)
                q[m] = tons(claro + volta * .05, [(-9, 2), (.4, 3), (.64, 4), (.9, 5), (1.06, 6)])[m]
                borda = m & ~nd.binary_erosion(m)
                q[borda & (d > .62)] = 7 if volta > 0 else 6
                q[nd.binary_dilation(m) & ~m] = 1 if volta == 0 else 2
                f[q > 0] = q[q > 0]
        out.append(limpa(f, 5))
    return out


# ---------- Pena e luar (Mãe-da-Lua) ----------
PENA_U = ([[(-12, 0), (-7, -3), (1, -4), (8, -2.6), (11.5, 0), (8, 2.8), (1, 4), (-7, 2.6)], [(-7, -2.4), (1, -3.2), (8, -2), (11, 0), (-7, 0)], [(-3, -2.8), (-.5, -3.2), (-.5, 3.2), (-3, 2.8)],
           [(4, -3), (6.2, -2.6), (6.2, 2.8), (4, 3)], [(-12, -.6), (9, -.6), (9, .6), (-12, .6)]], [10, 11, 8, 8, 6])
PLUMA = ([[(-6, 0), (-2, -2.8), (3, -2.6), (6, 0), (3, 2.6), (-2, 2.8)], [(-3, -1.8), (3, -1.8), (5.6, 0), (-3, .4)]], [11, 6])
LASCA = ([[(-7, 1.4), (-5, -2.4), (4, -3), (8, 0), (3, 2.6)], [(-5, -2), (4, -2.6), (7, -.4), (-4, 0)]], [9, 10])


def pluma(t):
    return [(0., 9), (.2, 10), (.45, 11), (.72, 6)] if t < .4 else [(0., 3), (.3, 4), (.66, 5)]


def garras(w, h, n, seed):
    """Três riscos de garra lado a lado, cada um um instante depois do outro."""
    out = [np.zeros((h, w), np.uint8) for _ in range(n)]
    for j, (dx, dy) in enumerate(((-15, -7), (0, 0), (15, 9))):
        for i, f in enumerate(lamina(w, h, n - 1, [(.42 + j * .05, 1)], 88, 12, seed + j * 5, .62)):
            q = out[min(n - 1, i + (j > 1))]
            g = np.roll(f, (dy, dx), (0, 1))
            q[g > 0] = g[g > 0]
    return out


def som(w, h, defs, cores, seed):
    """Onda de som em pé, vista de lado: três fios em volta do eixo do voo, com tremor. A metade direita é a da frente.
    defs: (raio, tremor, quanto já se rasgou). A sala é isométrica: o eixo deitado do anel desce para a direita."""
    out, cx, cy = [], w / 2, h / 2
    escuro, meio, claro, luz = cores
    for i, (R, tr, some) in enumerate(defs):
        f = np.zeros((h, w), np.uint8)
        for raio, larg, c, furo in ((1.3, 1.6, escuro, .3), (.6, 1.4, escuro, .3), (.8, 2.2, meio, .12), (1., 4.6, claro, 0)):
            N = int(R * 9)
            falhas = olha(seed, np.arange(N) / N * 64, np.full(N, i * 1.3 + raio * 20), soft=1.8)
            for j in range(N):
                a = j / N * TAU
                r = R * raio + tr * sin(a * 7 + i * 1.9 + raio * 4) + tr * .6 * sin(a * 13 - i * 2.7)
                if falhas[j] < furo + some * .9:
                    continue
                x, y = cx + cos(a) * r * .4, cy + cos(a) * r * .46 - sin(a) * r
                g = larg * (.62 + .5 * cos(a)) * (1 - some * .6)                 # a metade de cá é mais grossa
                s = max(1, int(round(g + .5)))
                X, Y = int(x - s / 2), int(y - s / 2)
                if 0 <= X < w - s and 0 <= Y < h - s:
                    f[Y:Y + s, X:X + s] = c
                    if raio == 1. and cos(a) > -.2 and s > 1:
                        f[Y, X:X + s] = luz
        out.append(limpa(f, 2))
    return out


def sombra(quadros, escala):
    """Vulto da ave no chão: a silhueta de urutau.png, achatada."""
    here = os.path.dirname(os.path.abspath(__file__))
    im = Image.open(os.path.join(here, '../../dist/isometrico/assets/urutau.png')).convert('RGBA').split()[3]
    out = []
    for q, e in zip(quadros, escala):
        c = im.crop((q % 12 * 174, q // 12 * 157, q % 12 * 174 + 174, q // 12 * 157 + 157))
        c = c.resize((max(1, int(174 * e)), max(1, int(157 * e * .42))), Image.BOX)
        f = np.zeros((96, 240), np.uint8)
        a = np.asarray(c)
        y, x = 48 - a.shape[0] // 2, 120 - a.shape[1] // 2
        f[y:y + a.shape[0], x:x + a.shape[1]] = a > 118
        out.append(limpa(nd.binary_closing(f, np.ones((3, 3))).astype(np.uint8), 8))
    return out


# ---------- Atlas ----------
def folhas():
    with ProcessPoolExecutor(2) as lado:                                        # as duas peças pesadas, ao mesmo tempo
        onda_, anel_ = lado.submit(mare.quadros), lado.submit(tecnicas.anel_de_fogo)
        on, (tras, frente) = onda_.result(), anel_.result()
    A = dict(fogo={}, agua={}, vento={}, terra={}, vidro={}, vinho={}, rosa={}, lua={}, mato=mato.quadros())
    a = A['fogo']
    a['tufo'] = (puff(26, 9, 60, 3, quente), 13, 13)
    a['orbe'] = (orbe(24, 6), 12, 12)
    a['pena'] = (giro(21, *PENA), 10, 10)
    a['estouro'] = (explosao(136, 122, 40, 13, 7, 104), 68, 104)
    a['estouroP'] = (explosao(98, 88, 27, 11, 11, 74), 49, 74)
    a['estouroG'] = (explosao(236, 206, 72, 15, 19, 178), 118, 178)
    a['cicloneF'] = (ciclone(150, 164, 10, True), 75, 148)
    a['cicloneT'] = (ciclone(150, 164, 10, False), 75, 148)
    a['anelT'], a['anelF'] = (tras, tecnicas.GX, tecnicas.GY), (frente, tecnicas.GX, tecnicas.GY)
    a = A['agua']
    a['tufo'] = (puff(24, 8, 160, 2, espuma), 12, 12)
    a['neve'] = (puff(28, 9, 190, 2, neve), 14, 14)
    a['respingo'] = mare.coroa()
    a['presas'] = (presas(104, 112, 13), 52, 56)
    for nome, w, h, nc, s in (('cristal', 72, 70, 7, 31), ('cristalG', 140, 116, 13, 33)):
        fr, chao = buque(w, h, nc, s, (.2, .42, .7, 1.2))
        a[nome] = (fr + cacos(fr[-1], chao, 8, s, 1.1), w // 2, chao)
    gelo = [congelada(on[-1], k, ponta=mare.CX + 30) for k in (.3, .62, 1.)]
    folga = lambda f: np.pad(f, ((60, 6), (50, 60)))                             # espaço para os estilhaços voarem
    a['onda'] = ([folga(f) for f in on + gelo] + cacos(folga(gelo[-1]), mare.CHAO + 60, 10, 71, 1.15), mare.CX + 50, mare.CHAO + 60)
    a['rastro'] = (tecnicas.rastro(), 75, 31)
    a['nevasca'] = (tecnicas.nevasca(), tecnicas.NX, tecnicas.NY)
    a['caco'] = (giro(15, CACO[0], [11, 7], n=12), 7, 7)
    a['geada'] = (geada(236, 118, 6, 14, cor_gelo, 2), 118, 59)
    a = A['vento']
    a['corte'] = (sum((lamina(136, 124, 8, [(g, 1)], 74, 17, 50 + i, .72) for i, g in enumerate((-.62, .5, -1.25, 1.1))), []), 68, 62)
    a['cruz'] = (lamina(210, 170, 11, [(-.72, 1), (.72, -1)], 128, 25, 71, .62), 105, 85)
    a['caracol'] = (caracol(38, 22, 8, 1), 19, 11)
    a['folha'] = (giro(15, *FOLHA, n=12), 7, 7)
    a = A['terra']
    a['tufo'] = (puff(30, 9, 260, 3, po), 15, 15)
    a['pedra'] = (giro(15, *SEIXO, n=12), 7, 7)
    v = []
    for i in range(3):
        g = rng(400 + i)
        v += lascas(46, 56, 410 + i * 20, [(-9 - i, -2, 24 + 6 * g.random(), 5.5, -.26, .1, i != 1), (9, -3, 27 + 6 * g.random(), 6, .22, .06, i == 1), (0, 1, 34 + 7 * g.random(), 7.5, (i - 1) * .12, 0, i != 2)], (.18, .4, .7, 1.3), 6, .9)
    a['lasca'] = (v, 23, 46)
    a['montanha'] = (montanha(), 93, 136)
    a['cogumelo'] = (cogumelos(), 46, 78)
    a['fissura'] = (geada(236, 118, 6, 44, cor_fissura, 5), 118, 59)
    a = A['vidro']
    a['tufo'] = (puff(26, 8, 330, 3, polen), 13, 13)
    a['corte'] = (sum((lamina(196, 168, 8, [(g, 1)], 104, 25, 80 + i, .74) for i, g in enumerate((-.5, .62, 1.5))), []), 98, 84)
    a['cruz'] = (lamina(210, 170, 11, [(-.66, 1), (.66, -1)], 128, 25, 91, .62), 105, 85)
    a['petala'] = (giro(21, *PETALA), 10, 10)
    a['caco'] = (giro(15, *CACO, n=12), 7, 7)
    fr, chao = flor(206, 164, 9)
    a['flor'] = (fr + cacos(fr[-1], chao, 10, 97, 1.5), 103, chao)
    a = A['vinho']
    a['tufo'] = (puff(28, 8, 530, 3, mosto), 14, 14)
    a['gota'] = (giro(23, *GOTA), 11, 11)
    a['coroa'] = ([np.array([0, 1, 2, 2, 3, 4, 4, 5, 6], np.uint8)[f] for f in respingo(84, 66, 9, 14, .9)], 42, 54)
    for nome, c in (('rubi', [3, 5]), ('ambar', [10, 11]), ('lilas', [13, 14])):
        a[nome] = (giro(15, CACO[0], c, n=12), 7, 7)
    a['corte'] = (sum((lamina(196, 168, 8, [(g, 1)], 104, 25, 180 + i, .74) for i, g in enumerate((-.3, .4))), []), 98, 84)
    n, m = 9, 12
    a['roda'] = (roda(176, 84, [(.2 + .8 * sai((i + 1) / n), -.09 * (n - i), 0) for i in range(n)] + [(1, i / m * TAU, 0) for i in range(m)]), 88, 42)
    a['rodaFim'] = (roda(224, 108, [(.8 + .2 * sai((i + 1) / 8), .12 * i, (i / 8) ** .8) for i in range(8)]), 112, 54)
    a = A['rosa']
    a['tufo'] = (puff(20, 8, 630, 3, mosto), 10, 10)
    a['petala'] = (giro(13, [[(x * .62, y * .62) for x, y in p] for p in PETALA_R[0]], PETALA_R[1]), 6, 6)
    a['folha'] = (giro(15, FOLHA[0], [10, 11], n=12), 7, 7)
    a['corte'] = (sum((lamina(220, 176, 8, [(g, 1)], 116, 27, 280 + i, .78) for i, g in enumerate((-.35, .5))), []), 110, 88)
    ks, v = (.3, .72, 1.05, 1., .98, .7, .4, .14), []
    for i in range(3):
        g = rng(700 + i)
        v += espinho(64, 78, [(-14 - i, -3, 32 + 10 * g.random(), 4.4, -.34, .16), (13, -4, 36 + 10 * g.random(), 4.6, .3, .1), (-4 + 4 * i, 0, 52 + 10 * g.random(), 5.6, (i - 1) * .16, 0), (6, 3, 26, 3.8, .12, .22)], ks, i)
    a['espinho'] = (v, 32, 70)
    a['espinhoG'] = (espinho(150, 142, [(-46, -7, 62, 6.4, -.34, .24), (44, -8, 66, 6.4, .34, .2), (-26, -3, 92, 7.6, -.2, .1), (27, -2, 96, 7.6, .2, .06), (0, -6, 122, 9, .02, 0), (-12, 4, 60, 6, -.1, .2), (16, 5, 52, 6, .16, .26)], ks, 9), 75, 134)
    a['rosao'] = (rosao(260, 140, [(sai((i + 1) / 9), -.05 * (9 - i), 0) for i in range(9)] + [(1 + .03 * i, .03 * i, (i / 7) ** 1.1) for i in range(1, 7)]), 130, 70)
    a = A['lua']
    a['tufo'] = (puff(24, 8, 830, 3, pluma), 12, 12)
    a['pena'] = (giro(21, [[(x * .74, y * .8) for x, y in p] for p in PENA_U[0]], PENA_U[1]), 10, 10)
    a['pluma'] = (giro(13, [[(x * .72, y * .72) for x, y in p] for p in PLUMA[0]], PLUMA[1], n=12), 6, 6)
    a['folha'] = (giro(15, FOLHA[0], [13, 14], n=12), 7, 7)
    a['lasca'] = (giro(19, *LASCA, n=12), 9, 9)
    a['garra'] = (garras(190, 160, 9, 880), 95, 80)
    a['asa'] = (lamina(230, 180, 8, [(-.3, 1)], 120, 30, 903, .8), 115, 90)
    fases = [(8 + 36 * sai((i + 1) / 9), .8 + .14 * i, 0) for i in range(9)]
    solto = [(46 + 4 * i, 2.4 + i * .7, .3 + .11 * i) for i in range(6)]
    a['som'] = (som(120, 150, fases + solto, (3, 4, 5, 7), 61), 60, 75)
    a['eco'] = (som(120, 150, fases + solto, (15, 15, 16, 17), 62), 60, 75)
    a['sombra'] = (sombra(list(range(38, 46)) + [46, 47, 48, 49, 46], [.8] * 8 + [.45, .65, .85, 1.05, 1.25]), 120, 48)
    return A


def pinta(f, pal):
    h, w = f.shape
    im = np.zeros((h, w, 4), np.uint8)
    m = f > 0
    im[m, :3] = np.array(pal, np.uint8)[f[m] - 1]
    im[m, 3] = 255
    return Image.fromarray(im)


if __name__ == '__main__':
    PAL['mato'] = mato.PAL
    here = os.path.dirname(os.path.abspath(__file__))
    A = folhas()
    if len(sys.argv) > 1:
        el, so = sys.argv[2], sys.argv[3].split(',') if len(sys.argv) > 3 else None
        rows, W = [], 1500
        for nome, (fr, *_r) in A[el].items():
            if so and nome not in so:
                continue
            h, w = fr[0].shape
            c = max(1, W // (w + 2))
            for i in range(0, len(fr), c):
                r = Image.new('RGB', (W, h + 2), (22, 28, 46))
                for j, f in enumerate(fr[i:i + c]):
                    p = pinta(f, PAL[el])
                    r.paste(p, (j * (w + 2), 0), p)
                rows.append(r)
        s = Image.new('RGB', (W, sum(r.height for r in rows)))
        y = 0
        for r in rows:
            s.paste(r, (0, y))
            y += r.height
        s.save(sys.argv[1])
        sys.exit()
    meta = {}
    for el, clips in A.items():                                                 # um quadro guarda só a área pintada
        W, x, y, alt, pos = 1024, 0, 0, 0, {}
        itens = []
        for nome, (fr, ax, ay) in clips.items():
            pos[nome] = []
            for f in fr:
                ys, xs = np.nonzero(f)
                if not len(ys):
                    pos[nome].append([0, 0, 0, 0, 0, 0])
                    continue
                x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
                itens.append((y1 - y0, f[y0:y1, x0:x1], nome, len(pos[nome]), int(x0) - ax, int(y0) - ay))
                pos[nome].append(None)
        itens.sort(key=lambda t: -t[0])
        put = []
        for h, f, nome, i, dx, dy in itens:
            w = f.shape[1]
            if x + w > W:
                x, y, alt = 0, y + alt + 1, 0
            put.append((x, y, f))
            pos[nome][i] = [x, y, w, h, dx, dy]
            x += w + 1
            alt = max(alt, h)
        folha = np.zeros((y + alt, W), np.uint8)
        for px, py, f in put:
            folha[py:py + f.shape[0], px:px + f.shape[1]] = f
        im = Image.fromarray(folha, 'P')
        im.putpalette([0, 0, 0] + [v for c in PAL[el] for v in c])
        p = os.path.join(here, f'../../dist/isometrico/assets/golpes-{el}.png')
        im.save(p, transparency=0, optimize=True)
        meta[el] = pos
        print(el, im.size, os.path.getsize(p) // 1024, 'KB', {k: len(v) for k, v in pos.items()})
    js = os.path.join(here, '../../dist/isometrico/strike-atlas.js')
    with open(js, 'w', encoding='utf8', newline='\n') as o:
        o.write('/* Gerado por tools/battle-frames/golpes.py: onde está cada quadro dos efeitos em assets/golpes-*.png.\n * Quadro: [x, y, largura, altura, dx, dy], com dx e dy contados a partir da âncora do efeito. */\n(function(root){\n  root.AuroraStrikeAtlas=')
        o.write(json.dumps(meta, separators=(",", ":"), default=int))
        o.write(";\n})(typeof window==='undefined'?globalThis:window);\n")

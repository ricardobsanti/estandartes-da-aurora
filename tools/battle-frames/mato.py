# Peças dos golpes dos monstros comuns (cascudo, mariposa, espinheiro, esporeira, caramujo, ouriço e escudeiro), usadas por golpes.py.
#   python mato.py prova.png   → folha de prova ampliada
# Mesmas regras de golpes.py: cada quadro é uma matriz de índices da paleta, sem degradê.
import math, sys
import numpy as np
from scipy import ndimage as nd
import golpes as G

TAU, sin, cos = math.pi * 2, math.sin, math.cos
# Outono (2 a 7), mato (8 a 10), aço (11 a 14) e pólen rosado (15 a 18)
PAL = G.hexa('140f1c 2e1a18 5c3420 94582a cc8a3a f0c468 fff0b8 2a3a20 4e6c30 8ca84a 3a4a64 7e94ac cfdde2 ffffff 6a2f52 b85a80 f0a8ac ffe0dc')
# Folha de carvalho, com os gomos da borda e a nervura.
CARVALHO = [(-9, 0), (-6, -1), (-5, -3.4), (-2.4, -2.4), (-1, -4.8), (1.6, -3), (3.4, -4.2), (4.6, -2), (7.4, 0), (4.6, 2), (3.4, 4.2), (1.6, 3), (-1, 4.8), (-2.4, 2.4), (-5, 3.4), (-6, 1)]


def folha(cores):
    borda, meio, luz = cores
    return [CARVALHO, [(x * .86, min(0, y * .8)) for x, y in CARVALHO], [(-8, -.5), (6.4, -.5), (6.4, .5), (-8, .5)]], [borda, meio, luz]


def monte(w, h, n, seed):
    """Monte de folhas que anda: a frente levanta, as folhas passam por cima e caem atrás; alguns espinhos furam o topo."""
    out, g, chao = [], G.rng(seed), h - 6
    fs = [(g.random(), g.random(), g.random(), g.integers(0, 4), g.random()) for _ in range(42)]
    for i in range(n):
        f = np.zeros((h, w), np.uint8)
        for k in range(9):                                                      # espinhos no alto do monte
            u = (k + .5) / 9 * 2 - 1
            x0, y0 = w / 2 + u * 15, chao - 15 * math.sqrt(1 - u * u * .8)
            a, L = -math.pi / 2 + u * .8 + .12 * sin(i / n * TAU + k), 8 + 4 * sin(k * 2.7 + i / n * TAU)
            f[G.poli(w, h, [(x0 - 1.6, y0 + 3), (x0 + cos(a) * L, y0 + sin(a) * L), (x0 + 1.6, y0 + 3)])] = 4 if k % 2 else 5
        lst = []
        for p, q, r, c, s in fs:
            t = (p + i / n * (1 if q > .4 else .5)) % 1                          # da frente (direita) para trás, por cima
            ang = t * math.pi
            R = .35 + .65 * q
            x, y = w / 2 + cos(ang) * 24 * R + (s - .5) * 4, chao - sin(ang) * 17 * R - 1 + (r - .5) * 4
            lst.append((y + q * 6, x, y, ang + r * 5 + i / n * TAU * (1 if r > .5 else -1) * .5, c, .72 + .3 * r))
        for _, x, y, a, c, e in sorted(lst):
            cores = ((3, 4, 5), (4, 5, 6), (3, 5, 6), (8, 9, 10))[c]
            for pts, cor in zip(folha(cores)[0], cores):
                q = [(x + (px * cos(a) - py * sin(a)) * e, y + (px * sin(a) + py * cos(a)) * e * .7) for px, py in pts]
                m = G.poli(w, h, q)
                if cor == cores[0]:
                    f[nd.binary_dilation(m) & ~m] = 2
                f[m] = cor
        f[chao + 4:] = 0
        out.append(G.tinta(G.limpa(f, 5)))
    return out


def bolha(w, fases):
    """Bolha de mosto: casca fina com reflexos, cor por dentro só pontilhada. fases: (raio, achatado, giro do reflexo)."""
    out = []
    for r, ach, gira in fases:
        x, y = G.grade(w, w, w / 2, w / 2)
        a, b = r * (1 + ach), r * (1 - ach)
        d = np.hypot(x / a, y / b)
        ang = np.arctan2(y / b, x / a)
        f = np.zeros((w, w), np.uint8)
        xi, yi = (np.floor(x)).astype(int), (np.floor(y)).astype(int)
        dentro = d < 1
        f[dentro & ((xi + yi) % 4 == 0) & (yi % 2 == 0) & (d > .3)] = 15          # vinho pontilhado, mais denso na borda
        f[dentro & ((xi + yi) % 2 == 0) & (d > .72)] = 15
        f[dentro & (d > 1 - 2.6 / r)] = 16
        faixa = np.cos(ang - gira)
        f[dentro & (d > 1 - 2.6 / r) & (faixa > .5)] = 17
        f[dentro & (d > 1 - 1.4 / r) & (faixa > .84)] = 18
        f[(np.abs(d - .74) < 1.5 / r) & (np.abs(ang + 2.2) < .5)] = 14           # reflexo alto, à esquerda
        f[(np.abs(d - .74) < 1.2 / r) & (np.abs(ang - .8) < .3)] = 17
        m = f > 0
        f[(d >= 1) & (d < 1 + 1.3 / r)] = 1
        out.append(f)
    return out


def estouro(w, r, n, seed):
    """A bolha se rasga: a casca abre em gomos que correm para fora e viram gotas."""
    out, g = [], G.rng(seed)
    cortes = np.sort(g.random(9)) * TAU
    for i in range(n):
        t = i / (n - 1)
        x, y = G.grade(w, w, w / 2, w / 2)
        d, a = np.hypot(x, y), np.arctan2(y, x) % TAU
        R = r * (1 + .62 * G.sai(t * 1.2))
        f = np.zeros((w, w), np.uint8)
        idx = np.searchsorted(cortes, a) % 9
        meio = np.array([(cortes[j] + (cortes[(j + 1) % 9] + (TAU if j == 8 else 0))) / 2 for j in range(9)])
        largura = np.array([((cortes[(j + 1) % 9] - cortes[j]) % TAU) / 2 for j in range(9)])
        j = (idx - 1) % 9
        off = np.abs((a - meio[j] + math.pi) % TAU - math.pi) / largura[j]
        esp = 3.4 * (1 - t) + 1
        casca = (np.abs(d - R - 3 * np.sin(j * 2.1)) < esp) & (off < .92 - t * .7)
        f[casca] = 16
        f[casca & (d > R)] = 17
        f[casca & (off < .2)] = 18
        out.append(G.tinta(G.limpa(f, 2)))
    return out


def raiz(w, h, fases):
    """Raiz viva que sai do piso, se ergue e chicoteia para a esquerda. fases: (altura, quanto já dobrou)."""
    out, chao, px = [], h - 8, w * .62
    for alto, dobra in fases:
        f = np.zeros((h, w), np.uint8)
        n, L = 30, 88 * alto
        ang, x, y, eixo = -math.pi / 2 + .5 * (1 - dobra), px, chao, []
        for j in range(n + 1):
            z = j / n
            eixo.append((x, y))
            ang += (-.13 * dobra * (z > .12) + .06 * sin(z * 7 + 1) * (1 - dobra)) * (1.1 if z > .4 else .8)
            x, y = x + cos(ang) * L / n, y + sin(ang) * L / n
        larg = lambda j: 6.2 * (1 - (j / n) ** 1.3) * min(1, alto * 1.6) + .7
        nor = []
        for j in range(n + 1):
            a, b = eixo[max(0, j - 1)], eixo[min(n, j + 1)]
            m = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
            nor.append((-(b[1] - a[1]) / m, (b[0] - a[0]) / m))
        lado = lambda s, k=1.: [(p[0] + v[0] * s * larg(j) * k, p[1] + v[1] * s * larg(j) * k) for j, (p, v) in enumerate(zip(eixo, nor))]
        for j in range(3, n - 1, 4) if alto > .3 else ():                       # farpas dos dois lados
            for s in (-1, 1):
                p, v = eixo[j], nor[j]
                b = (p[0] + v[0] * s * larg(j) * .7, p[1] + v[1] * s * larg(j) * .7)
                q = eixo[min(n, j + 2)]
                f[G.poli(w, h, [eixo[j - 1], (b[0] + v[0] * s * 6 + (q[0] - p[0]) * .8, b[1] + v[1] * s * 6 + (q[1] - p[1]) * .8), q])] = 5 if s > 0 else 4
        esq, dir_ = lado(1), lado(-1)
        m = G.poli(w, h, esq + dir_[::-1])
        f[m] = 3
        f[G.poli(w, h, lado(1, .5) + dir_[::-1]) & m] = 4
        f[G.poli(w, h, lado(-.2) + dir_[::-1]) & m] = 9
        f[G.poli(w, h, lado(-.6) + dir_[::-1]) & m] = 10
        for j in range(2, n - 3, 3):                                            # sulcos curtos da casca, em diagonal
            p, v, q = eixo[j], nor[j], eixo[j + 2]
            s = -.5 + (j * 7 % 5) * .22
            f[G.poli(w, h, [(p[0] + v[0] * larg(j) * s - .7, p[1] + v[1] * larg(j) * s), (q[0] + v[0] * larg(j) * (s + .3), q[1] + v[1] * larg(j) * (s + .3)), (p[0] + v[0] * larg(j) * s + .8, p[1] + v[1] * larg(j) * s)]) & m] = 2
        f = G.tinta(f)
        f[chao + 2:] = 0
        out.append(G.limpa(f, 4))
    return out


def estocada(w, h, n):
    """Risco de estocada: ponta à esquerda, corpo que afina para trás e se desfaz em fios."""
    out = []
    for i in range(n):
        t = i / (n - 1)
        f = np.zeros((h, w), np.uint8)
        ponta, cauda, g = 6 + 4 * t, 14 + (w - 24) * (min(1, .55 + t) if t < .5 else 1), 8.5 * (1 - t) ** 1.2 + .8
        ini = ponta + (cauda - ponta) * max(0, t - .3) * 1.1
        cy = h / 2
        for k, c in ((1., 11), (.74, 12), (.48, 13), (.24, 14)):
            f[G.poli(w, h, [(ponta, cy), (ini + 16, cy - g * k), (cauda, cy - .4), (cauda, cy + .4), (ini + 16, cy + g * k)])] = c
        for k in range(5):                                                      # fios soltos em volta
            yy, x0 = int(cy + (k - 2) * (3.4 + 5 * t)), int(26 + 17 * k % 40 + 22 * t)
            f[yy, x0:x0 + int(26 * (1 - t))] = 13 if k % 2 else 12
        r = 10 * (1 - t)
        for s in (-1, 1):                                                       # estrela na ponta
            f[G.poli(w, h, [(ponta + 3, cy), (ponta + 9, cy + s * r), (ponta + 14, cy)])] = 14
        out.append(G.limpa(f, 2))
    return out


def outono(t):
    return [(0., 3), (.24, 4), (.5, 5), (.8, 6)] if t < .5 else [(0., 2), (.3, 3), (.66, 4)]


def polen(t):
    return [(0., 15), (.2, 16), (.46, 17), (.78, 18)] if t < .55 else [(0., 15), (.42, 16)]


def quadros():
    a = {}
    a['tufo'] = (G.puff(26, 9, 1030, 3, outono), 13, 13)
    a['nuvem'] = (G.puff(44, 9, 1060, 3, polen), 22, 22)
    a['folha'] = (sum((G.giro(17, [[(x * .74, y * .74) for x, y in p] for p in folha(c)[0]], folha(c)[1]) for c in ((4, 5, 6), (3, 4, 5), (8, 9, 10))), []), 8, 8)
    a['monte'] = (monte(72, 48, 10, 1090), 36, 42)
    a['bolha'] = (bolha(68, [(6 + 22 * G.sai((i + 1) / 6), .1 * (-1) ** i, 2.4) for i in range(6)] + [(28, .055 * sin(i / 8 * TAU), 2.4 + i / 8 * TAU) for i in range(8)]), 34, 34)
    a['estala'] = (estouro(104, 28, 6, 1110), 52, 52)
    a['raiz'] = (raiz(120, 112, [(.16, 0), (.42, 0), (.72, .05), (.96, .12), (1.04, .3), (1.06, .78), (1.04, 1.08), (1.02, 1.12), (.8, .9), (.5, .6), (.2, .3)]), 74, 104)
    a['estocada'] = (estocada(128, 44, 7), 8, 22)
    a['pinca'] = (G.lamina(120, 104, 8, [(1.5, 1), (-1.64, 1)], 58, 17, 1140, .74), 60, 52)
    a['chifre'] = (G.lamina(150, 130, 8, [(-.8, 1)], 78, 19, 1160, .7), 75, 65)
    return a


if __name__ == '__main__':
    from PIL import Image
    rows, W = [], 1000
    for nome, (fr, *_r) in quadros().items():
        h, w = fr[0].shape
        c = max(1, W // (w + 2))
        for i in range(0, len(fr), c):
            r = Image.new('RGB', (W, h + 2), (40, 48, 66))
            for j, f in enumerate(fr[i:i + c]):
                p = G.pinta(f, PAL)
                r.paste(p, (j * (w + 2), 0), p)
            rows.append(r)
    s = Image.new('RGB', (W, sum(r.height for r in rows)))
    y = 0
    for r in rows:
        s.paste(r, (0, y))
        y += r.height
    s.resize((W * 3 // 2, s.height * 3 // 2), 0).save(sys.argv[1])

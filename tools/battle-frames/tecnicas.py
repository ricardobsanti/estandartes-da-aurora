# Efeitos das técnicas da Aurora: o anel de fogo do Giro da Brasa e as lufadas do Sopro Boreal.
# O anel sai em duas metades (atrás e na frente dela). Mesmas paletas "fogo" e "agua" de golpes.py.
#   python tecnicas.py prova.png
import math
import numpy as np
from scipy import ndimage as nd
from onda import ruido, renda, smooth

TAU = math.pi * 2
GW, GH, GX, GY = 292, 160, 146, 96                # quadro do anel e a âncora, no chão, entre os pés dela
GN = 22                                           # 24 quadros por segundo
SOLTA = 14                                        # quadro em que o anel se solta e corre para fora


def lisa(f, m):
    votos = np.stack([nd.uniform_filter((f == k).astype(float), 3) for k in range(12)])
    votos[0] = np.where(m, -1, 9)
    v = votos.argmax(0).astype(np.uint8)
    return np.where(m & (nd.uniform_filter((f == v).astype(float), 3) > .24), v, f)


def anel_de_fogo():
    """Três lâminas de fogo correm em roda, deixam cauda, erguem labaredas e no fim se abrem numa onda rasteira."""
    tras, frente = [], []
    for i in range(GN):
        t = i / 24
        solto = max(0, i - SOLTA) / (GN - 1 - SOLTA)
        raio = (18 + 38 * smooth(i / 6)) + 72 * (1 - (1 - solto) ** 2)
        alto = (9 + 25 * smooth(i / 5)) * (1 - .42 * solto)
        gira = 13.5 * t + 2.2 * smooth(i / 5)
        J, K = 1500, 72
        th = np.linspace(0, TAU, J, endpoint=False)[None]
        z = np.linspace(0, 1, K)[:, None]
        th, z = np.broadcast_arrays(th, z)
        q = np.mod(gira - th, TAU / 3) / (TAU / 3)                                   # 0 na cabeça de cada lâmina, 1 no fim da cauda
        forca = np.clip(1.12 - q * (.62 + .15 * np.sin(th * 3 + 1)), 0, 1.1) * smooth((q + (ruido(37, z * 9, th * 2 + t * 30, 1.2) - .5) * .1) / .15)
        forca = np.maximum(forca, (.2 + .3 * ruido(39, th / TAU * 64 * 2, np.full_like(th, t * 15), 1.4)) * smooth(i / 6)) * (1 - .16 * solto)
        nn = ruido(31, th / TAU * 64 * 2 + q * 2, z * 7 + t * 46, 1.5)                # línguas que sobem
        n2 = ruido(33, th / TAU * 64 * 5, z * 16 + t * 90, 1.2)
        lingua = alto * (.45 + 1.15 * forca * (.35 + 1.1 * ruido(35, th / TAU * 64 * 3 + 7, np.full_like(th, t * 22), 1.1)))
        lingua = lingua * np.where(np.sin(th) > 0, 1 - .42 * np.sin(th), 1)                # na frente, mais baixo: ela aparece
        # As labaredas inclinam para trás do giro e afinam.
        ph = th - z ** 1.4 * (.2 + .12 * nn)
        r = raio + z * (5 + 9 * solto) + (ruido(41, th / TAU * 64, np.full_like(th, t * 12), 2.2) - .5) * 9 + (nn - .5) * 9 * z
        x, y = np.cos(ph) * r, np.sin(ph) * r * .46 - z * lingua + (n2 - .5) * 3 * (1 - z)
        v = forca * 1.02 - z * (.74 + .3 * solto) + (nn - .5) * .95 + (n2 - .5) * .35 - solto * .2 - np.clip(.12 - z, 0, 1) * (3.2 + 5 * (n2 - .5))
        vivo = v > .06 + solto * .22
        cor = np.digitize(v, [.17, .32, .48, .66, .86, 1.12]) + 3                    # 3 a 9
        ordem = np.argsort(np.repeat(np.sin(ph) * r, 1), axis=None, kind='stable')
        for lado, saida in ((np.sin(ph) < 0, tras), (np.sin(ph) >= 0, frente)):
            f = np.zeros((GH, GW), np.uint8)
            ok = (vivo & lado).ravel()[ordem]
            o = ordem[ok]
            ix, iy = np.round(x + GX).astype(int).ravel()[o], np.round(y + GY).astype(int).ravel()[o]
            d = (ix > 1) & (ix < GW - 2) & (iy > 1) & (iy < GH - 2)
            f[iy[d], ix[d]] = cor.ravel()[o][d]
            m = f > 0
            cheio = nd.binary_closing(m, np.ones((3, 3)))
            if (cheio & ~m).any():
                p = nd.distance_transform_edt(~m, return_indices=True, return_distances=False)
                f = np.where(cheio, f[p[0], p[1]], 0).astype(np.uint8)
            m = f > 0
            f = lisa(f, m)
            rot, k = nd.label(f > 0, np.ones((3, 3)))                                # ilhas mínimas somem
            if k:
                tam = nd.sum(f > 0, rot, range(1, k + 1))
                f[np.isin(rot, [a + 1 for a in np.nonzero(tam < 6)[0]])] = 0
            m = f > 0
            borda = nd.binary_dilation(m) & ~m
            f[borda] = 2
            saida.append(f)
    return tras, frente


NW, NH, NX, NY = 284, 140, 8, 76                  # quadro da nevasca e a âncora, na mão
NN = 22


def nevasca():
    """A nevasca do sopro, da mão até o alvo: névoa que rola em novelos, riscada pelo vento. O jogo a estica entre os dois."""
    g = np.random.default_rng(77)
    ps = [(k / 96 * .56 + g.random() * .01, g.normal(0, .5), g.random() * TAU, .7 + .5 * g.random(), g.random()) for k in range(96)]
    y, x = np.mgrid[0:NH, 0:NW].astype(float)
    x, y, out = x - NX, y - NY, []
    for i in range(NN):
        t = (i + .7) / 22
        v, lum = np.full((NH, NW), -9.), np.zeros((NH, NW))
        for e, lado, fase, porte, cede in ps:
            idade = t - e
            if idade <= 0:
                continue
            u = 1.06 * (1 - math.exp(-idade * 4.6)) * (.86 + .16 * porte)
            gasto = max(0, idade - .26 - .24 * cede) * 3.4                           # chegou: abre, gira e se desfaz
            r = (3.4 + 12.5 * u ** .9) * porte * (1 - gasto)
            if r < 1.2:
                continue
            px = 236 * u + 3 * math.cos(fase + idade * 9)
            py = lado * (3 + 27 * u ** 1.1) + math.sin(fase + idade * 11 - u * 3) * 5 * u - 6 * math.sin(u * math.pi) - gasto * 14
            d = np.hypot((x - px) * .8, y - py) / r
            e_ = 1 - d
            lum = np.where(e_ > v, -(x - px) / r * .22 - (y - py) / r * .5 + .35 * (1 - u), lum)
            v = np.maximum(v, e_)
        fio = ruido(71, x * .075 - t * 24, y * .8 + 3 * np.sin(x * .035 - t * 8), 1.2)   # o vento risca a névoa ao comprido
        f2 = ruido(73, x * .3 - t * 44, y * .9, 1.1)
        m = np.minimum(v, .5) + (fio - .5) * 1.5 + (f2 - .5) * .5 - .1 * np.clip(x / 236, 0, 1) > .1
        c = lum * .8 + .1 + (fio - .5) * 1.25 + (f2 - .5) * .4 + np.clip(v, 0, 1) * .4 + .22 * np.exp(-np.maximum(x, 0) / 50)
        f = np.zeros((NH, NW), np.uint8)
        f[m] = (np.digitize(c, [.12, .36, .62, .86]) + 4)[m]
        f = lisa(f, m)
        rot, k = nd.label(f > 0, np.ones((3, 3)))
        if k:
            tam = nd.sum(f > 0, rot, range(1, k + 1))
            f[np.isin(rot, [a + 1 for a in np.nonzero(tam < 7)[0]])] = 0
        f[nd.binary_dilation(f > 0) & (f == 0)] = 3
        out.append(f)
    return out


def rastro(w=150, h=62, n=9):
    """Lençol raso que a onda deixa no chão: beira de espuma, renda por cima, e escorre até secar em fiapos."""
    out = []
    y, x = np.mgrid[0:h, 0:w].astype(float)
    x, y = x - w / 2, (y - h / 2) * 2.35
    d = np.hypot(x, y) / (w * .47) + (ruido(61, x * .32, y * .32, 2.2) - .5) * .55
    for i in range(n):
        t = i / (n - 1)
        malha = renda(17, x * .075 + t * .5, y * .075)
        beira = 1 - .5 * t ** 1.4
        m = d < beira
        f = np.zeros((h, w), np.uint8)
        f[m & (ruido(63, x * .5, y * .9 + t * 3) > .3 + t * .75)] = 3
        f[m & (malha < .1 * (1.1 - t)) & (ruido(64, x * .4, y * .4) > t * .8)] = 5
        f[m & (malha < .055 * (1.3 - t)) & (ruido(64, x * .4, y * .4) > .15 + t * .75)] = 6
        f[m & (d > beira - .07 * (1 - t * .6)) & (ruido(65, x * .6, y * .6) > .2 + t * .5)] = 7 if t < .45 else 6
        out.append(f)
    return out


if __name__ == '__main__':
    import sys
    from PIL import Image
    from golpes import PAL, pinta
    T, F = anel_de_fogo()
    im = Image.new('RGB', (GW * 5, GH * 5), (28, 34, 50))
    for i in range(GN):
        for f in (T[i], F[i]):
            p = pinta(f, PAL['fogo'])
            im.paste(p, (i % 5 * GW, i // 5 * GH), p)
    im.save(sys.argv[1])
    im = Image.new('RGB', (NW * 5, NH * 5), (28, 34, 50))
    for i, f in enumerate(nevasca()):
        p = pinta(f, PAL['agua'])
        im.paste(p, (i % 5 * NW, i // 5 * NH), p)
    im.save(sys.argv[1].replace('.png', '-gelo.png'))

# Kit de pintura 2D dos quadros da batalha: manchas com rampas de poucos tons, contorno de tinta,
# faces isométricas pintadas ponto a ponto e limpeza de pixels soltos. Só numpy, scipy e Pillow.
import math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

INK = (19, 24, 40)


def ramp(s):
    return [tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) for c in s.replace('#', '').split()]


def spline(pts, n=7, closed=True):
    p = np.array(pts, float)
    k = len(p)
    out = []
    for i in range(k if closed else k - 1):
        a, b, c, d = (p[(i + j) % k] if closed else p[min(max(i + j, 0), k - 1)] for j in (-1, 0, 1, 2))
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not closed:
        out.append(p[-1])
    return np.array(out)


def place(pts, x, y, deg=0., s=1., flip=False):
    p = np.array(pts, float) * s
    if flip:
        p[:, 1] *= -1
    a = math.radians(deg)
    c, d = math.cos(a), math.sin(a)
    return np.stack([x + p[:, 0] * c - p[:, 1] * d, y + p[:, 0] * d + p[:, 1] * c], 1)


def rnd(*k):
    v = math.sin(sum(a * b for a, b in zip(k, (127.1, 311.7, 74.7, 19.3)))) * 43758.5453
    return v - math.floor(v)


class Tela:
    def __init__(self, w, h, ox=0, oy=0):
        self.w, self.h, self.ox, self.oy = w, h, ox, oy
        self.rgb = np.zeros((h, w, 3), np.uint8)
        self.a = np.zeros((h, w), bool)

    def janela(self, poly, pad=0):
        """Retângulo da tela que a peça ocupa: x0, y0, x1, y1 (vazio se ficar de fora)."""
        q = np.asarray([(float(x), float(y)) for x, y in poly]) + (self.ox, self.oy)
        x0, y0 = np.floor(q.min(0)).astype(int) - pad
        x1, y1 = np.ceil(q.max(0)).astype(int) + 1 + pad
        return max(0, x0), max(0, y0), min(self.w, x1), min(self.h, y1)

    def mask(self, poly, over=4):
        out = np.zeros((self.h, self.w), bool)
        x0, y0, x1, y1 = self.janela(poly, 1)
        w, h = x1 - x0, y1 - y0
        if w <= 0 or h <= 0:
            return out
        im = Image.new('L', (w * over, h * over))
        ImageDraw.Draw(im).polygon([((float(x) + self.ox - x0) * over, (float(y) + self.oy - y0) * over) for x, y in poly], fill=255)
        out[y0:y1, x0:x1] = np.asarray(im).reshape(h, over, w, over).mean((1, 3)) >= 127
        return out

    def put(self, m, c):
        self.rgb[m] = c
        self.a |= m

    def set(self, x, y, c):
        x, y = int(round(x)) + self.ox, int(round(y)) + self.oy
        if 0 <= x < self.w and 0 <= y < self.h:
            self.rgb[y, x] = c
            self.a[y, x] = True

    def ink(self, m, c=INK):
        """Contorno de um pixel por fora da mancha (separa a peça do que está atrás)."""
        self.put(nd.binary_dilation(m) & ~m, c)

    def blob(self, poly, tones, r=7., light=(-.55, -.8), bias=0., ink=INK, tex=None):
        """Mancha arredondada: a luz escolhe um tom inteiro da rampa, em áreas limpas."""
        m = self.mask(poly)
        if not m.any():
            return m
        full = m
        x0, y0, x1, y1 = self.janela(poly, 9)                # a conta só olha para a peça e uma margem
        m = full[y0:y1, x0:x1]
        d = nd.distance_transform_edt(np.pad(m, 2))[2:-2, 2:-2]
        k = np.clip(d / r, 0, 1)
        z = nd.gaussian_filter(np.sqrt(np.maximum(0, 1 - (1 - k) ** 2)) * r, 1.1)
        gy, gx = np.gradient(z)
        n = np.sqrt(gx ** 2 + gy ** 2 + 1)
        v = (-gx * -light[0] * -1 - gy * light[1] + .62) / n
        v = (v + .12) / 1.35 + bias
        if tex is not None:
            v = v + tex[y0:y1, x0:x1]
        t = np.clip((v * len(tones)).astype(int), 0, len(tones) - 1)
        for _ in range(2):  # pixel sozinho vira o tom dos vizinhos
            nb = np.stack([np.roll(t, s, ax) for s, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1))])
            t = np.where((nb != t).all(0), np.sort(nb, 0)[1], t)
        a, rgb = self.a[y0:y1, x0:x1], self.rgb[y0:y1, x0:x1]
        if ink is not None:
            rim = nd.binary_dilation(m) & ~m
            rgb[rim] = ink
            a |= rim
        a |= m
        rgb[m] = np.array(tones, np.uint8)[t[m]]
        return full

    def flat(self, poly, c, ink=None):
        m = self.mask(poly)
        if ink is not None:
            x0, y0, x1, y1 = self.janela(poly, 3)
            j = m[y0:y1, x0:x1]
            if j.size:
                rim = nd.binary_dilation(j) & ~j
                self.rgb[y0:y1, x0:x1][rim] = ink
                self.a[y0:y1, x0:x1] |= rim
        self.put(m, c)
        return m

    def line(self, pts, c, clip=None):
        im = Image.new('L', (self.w, self.h))
        ImageDraw.Draw(im).line([(round(float(x)) + self.ox, round(float(y)) + self.oy) for x, y in pts], fill=255)
        m = np.asarray(im) > 0
        if clip is not None:
            m &= clip
        self.put(m, c)
        return m

    def dots(self, pts, c):
        for x, y in pts:
            self.set(x, y, c)

    def tube(self, pts, r0, r1, tones, ink=INK, bias=0., smooth=True):
        """Membro: tira que afina de r0 a r1 seguindo os pontos."""
        p = spline(pts, 8, False) if smooth and len(pts) > 2 else np.array(pts, float)
        d = np.gradient(p, axis=0)
        n = np.stack([-d[:, 1], d[:, 0]], 1) / (np.hypot(d[:, 0], d[:, 1])[:, None] + 1e-6)
        r = np.linspace(r0, r1, len(p))[:, None]
        return self.blob(np.concatenate([p + n * r, (p - n * r)[::-1]]), tones, max(r0, 1.6), ink=ink, bias=bias)

    def face(self, x0, y0, w, h, slope, fn):
        """Face isométrica: u anda na largura, v desce; fn(u, v) devolve a cor ou None."""
        for u in range(w):
            for v in range(h):
                c = fn(u, v)
                if c is not None:
                    self.set(x0 + u, y0 + math.floor(u * slope) + v, c)

    def image(self):
        return Image.fromarray(np.dstack([self.rgb, self.a.astype(np.uint8) * 255]))


def outline(t, c=INK):
    t.ink(t.a.copy(), c)


# ---------- Folhas ----------
def monta(path, clips, fn, cols, eixo, vira=False):
    """Pinta todos os quadros em paralelo, corta a sobra comum e grava a folha em 250 cores; mostra as medidas dela."""
    import os
    from concurrent.futures import ProcessPoolExecutor
    W, AX, AY, s = eixo
    poses = [o for k in clips for o in clips[k]]
    with ProcessPoolExecutor(6) as ex:
        ims = list(ex.map(fn, poses, chunksize=4))
    a = np.stack([np.asarray(i)[..., 3] for i in ims]).max(0) > 0
    ys, xs = np.nonzero(a.any(1))[0], np.nonzero(a.any(0))[0]
    x0, x1, y0, y1 = int(xs[0]), int(xs[-1]) + 1, int(ys[0]), int(ys[-1]) + 1
    w, h = x1 - x0, y1 - y0
    f = Image.new('RGBA', (cols * w, -(-len(ims) // cols) * h))
    for i, im in enumerate(ims):
        f.paste(im.crop((x0, y0, x1, y1)), (i % cols * w, i // cols * h))
    q = f.convert('RGB').quantize(250, dither=0)
    out = Image.fromarray(np.where(np.asarray(f)[..., 3] > 0, np.asarray(q) + 1, 0).astype(np.uint8), 'P')
    out.putpalette([0, 0, 0] + q.getpalette()[:750])
    out.save(path, transparency=0, optimize=True)
    i, table = 0, {}
    for k in clips:
        table[k] = [i, len(clips[k])]
        i += len(clips[k])
    ax = round(W * s) - round(AX * s) if vira else round(AX * s)
    print(os.path.basename(path), len(ims), 'quadros', os.path.getsize(path) // 1024, 'KB')
    print(str(dict(w=w, h=h, cols=cols, ax=ax - x0, ay=round(AY * s) - y0, clips=table)).replace("'", '').replace(' ', ''))


def prova(path, poses, fn, cols, k=2, fundo=(34, 36, 52, 255)):
    """Folha de conferência ampliada."""
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(6) as ex:
        ims = list(ex.map(fn, poses))
    w, h = ims[0].size
    f = Image.new('RGBA', (w * cols, h * -(-len(ims) // cols)), fundo)
    for i, im in enumerate(ims):
        f.alpha_composite(im, (i % cols * w, i // cols * h))
    f.resize((f.width * k, f.height * k), 0).save(path)

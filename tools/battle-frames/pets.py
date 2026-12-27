# Os oito companheiros da Aurora, dois por elemento, pintados com o mesmo kit 2D dos mini-chefes.
# Uma linha da folha por criatura, virada para a direita; os pés (ou a sombra, em quem voa) ficam na âncora.
import math, os, sys
import numpy as np
from PIL import Image
from pintura import *
import ermitao as kit

W, H, OX, OY = 150, 125, 75, 100
ESCALA = .44
# Folha dos golpes: cada companheiro tem a própria encenação, num quadro maior (saltos, giros e botes).
GW, GH, GOX, GOY = 200, 170, 100, 130
TAU = math.pi * 2
sin, cos = math.sin, math.cos


class Corpo(Tela):
    """Tela que gira e achata a figura inteira em volta do corpo antes de pintar: os pixels continuam nítidos."""
    def __init__(self, w, h, ox, oy, rot=0., sx=1., sy=1., dx=0., dy=0., pivot=(0, -22)):
        super().__init__(w, h, ox, oy)
        self.rot, self.sx, self.sy, self.dx, self.dy, self.pivot, self.eyes = rot, sx, sy, dx, dy, pivot, []

    def tf(self, pts):
        p = np.array([(float(x), float(y)) for x, y in pts])
        px, py = self.pivot
        # Achatar é a partir do chão; girar, em volta do corpo.
        p = np.stack([p[:, 0] * self.sx, p[:, 1] * self.sy], 1)
        a = math.radians(self.rot)
        u, v = p[:, 0] - px, p[:, 1] - py
        return np.stack([px + u * cos(a) - v * sin(a) + self.dx, py + u * sin(a) + v * cos(a) + self.dy], 1)

    def mask(self, poly, over=4):
        return super().mask(self.tf(poly), over)

    def line(self, pts, c, clip=None):
        return super().line(self.tf(pts), c, clip)

    def set(self, x, y, c):
        (x, y), = self.tf([(x, y)])
        super().set(x, y, c)


def ell(cx, cy, rx, ry, rot=0., n=20):
    a = math.radians(rot)
    return [(cx + cos(i / n * TAU) * rx * cos(a) - sin(i / n * TAU) * ry * sin(a), cy + cos(i / n * TAU) * rx * sin(a) + sin(i / n * TAU) * ry * cos(a)) for i in range(n)]


def sp(pts, n=6):
    return spline(pts, n)


def flame(t, x, y, h, w, sway, tones, ink=None):
    """Chama em gota torta: três camadas de cor cheia, da brasa ao miolo claro."""
    for i, (k, c) in enumerate(((1., tones[0]), (.72, tones[1]), (.42, tones[2]))):
        hh, ww = h * k, w * k
        t.flat(sp([(x - ww, y), (x - ww * .8, y - hh * .4), (x + sway * k * .4 - ww * .1, y - hh * .72), (x + sway * k, y - hh), (x + sway * k * .5 + ww * .5, y - hh * .6), (x + ww, y - hh * .2), (x + ww * .7, y + 2)], 4), c, ink if i == 0 else None)


def eye(t, x, y, c='ffe08a', kind='claro', shut=0):
    """O olho é pintado depois da redução, ponto a ponto, para não mudar de forma entre os quadros."""
    if abs(math.cos(math.radians(t.rot))) > .55 and math.cos(math.radians(t.rot)) > 0:  # de ponta-cabeça, o olho não aparece
        (x, y), = t.tf([(x, y)])
        t.eyes.append((x + t.ox, y + t.oy, ramp(c)[0], kind, shut))


EYES = dict(claro=('wkk', 'kkk', 'kcc'), brasa=('.kkk.', 'kcwk.', 'kckk.', '.kk..'), sapo=('.kkk.', 'kwcck', 'kckkk', 'kccck', '.kkk.'), grande=('.kkkk.', 'kwccck', 'kcckck', 'kcckck', 'kcccck', '.kkkk.'))
SHUT = dict(claro=('...', 'kkk', '...'), brasa=('....', 'kkkk', '....'), sapo=('.....', '.....', 'kkkkk', '.....'), grande=('......', '......', '......', 'kkkkkk', '.kkkk.'))


def paint_eyes(im, eyes):
    a = np.array(im)
    for x, y, c, kind, shut in eyes:
        rows = (SHUT if shut else EYES)[kind]
        x0, y0 = round(x * ESCALA - len(rows[0]) / 2), round(y * ESCALA - len(rows) / 2)
        for j, r in enumerate(rows):
            for i, v in enumerate(r):
                if v != '.':
                    a[y0 + j, x0 + i] = (*dict(k=INK, w=(255, 255, 255), c=c)[v], 255)
    return Image.fromarray(a)


# ---------- Quadros: cada clipe vira parâmetros simples, iguais para todos ----------
def poses():
    out = []
    for i in range(6):
        a = i / 6 * TAU
        out.append(dict(m='idle', a=a, bob=sin(a) * 1.6, step=0, lean=0, k=0, open=0, blink=i == 4, glow=.5 + .5 * sin(a)))
    for i in range(6):
        a = i / 6 * TAU
        out.append(dict(m='walk', a=a, bob=abs(sin(a)) * 3 - 1, step=1, lean=3, k=0, open=0, blink=0, glow=.5))
    return out


def legs(o, xs, amp=6, lift=5):
    """Passo de quatro patas em diagonal: (dx, dy) para cada pata."""
    r = []
    for i, x in enumerate(xs):
        a = o['a'] + (math.pi if i in (1, 2) else 0)
        e = o.get('reach', 0)                                                    # salto: frente para a frente, trás para trás
        r.append((x + sin(a) * amp * o['step'] + (e * 13 if x > 0 else -e * 13), -max(0, cos(a)) * lift * o['step'] - abs(e) * (9 if x > 0 else 5)))
    return r


# ---------- Fogo ----------
COAL = ramp('17111c 2a1d2a 40293a 5c3844 84504e b4745a')
LAVA = ramp('b8341c f2742a ffc04e fff3b0')


def fagulha(t, o):
    """Salamandra de brasa: couro de carvão rachado, crista e cauda em chamas."""
    b, l = -o['bob'] * .6, o['lean'] * .7
    w = sin(o['a'])
    tail = [(-14 + l * .2, -15 + b), (-28, -12 + b * .5), (-40, -17 - w * 2), (-44, -30 - w * 3)]
    far, near = COAL[:4], COAL
    f = legs(o, (-13, 15, -17, 11))
    for (x, y), top in ((f[0], (-10, -14)), (f[1], (14 + l * .6, -14))):
        t.tube([(top[0], top[1] + b), (x - 1, -8 + y), (x + 3, -2 + y)], 5, 4, far)
    t.tube(tail, 8, 3.4, COAL[:5])
    flame(t, -44, -28 - w * 3, 20 + 6 * o['glow'], 7, -5 + w * 4, LAVA[0:3], INK)
    back = [(-15, -21), (-5, -25), (6, -26), (16 + l * .5, -27)]
    for i, (x, y) in enumerate(back):
        flame(t, x + l * .3, y + b + 5, (15 + 3 * sin(o['a'] + i * 1.7) + 7 * o['glow']) * (1.1 - abs(i - 1.6) * .16), 6, -6 + 2 * sin(o['a'] + i), LAVA[0:3], INK)
    t.blob(sp([(-20, -15 + b), (-14, -24 + b), (2, -26 + b), (18 + l * .6, -27 + b), (24 + l * .8, -18 + b), (16 + l * .6, -9 + b), (-2, -7 + b), (-16, -8 + b)]), near, 10, bias=.04)
    for x, y in ((-10, -17), (0, -19), (10 + l * .4, -18)):                    # rachaduras acesas
        c = LAVA[1 if o['glow'] < .7 else 2]
        t.tube([(x - 5, y + b - 1), (x, y + 3 + b), (x + 3, y - 2 + b), (x + 7, y + 2 + b)], 1.3, 1., [c], ink=None, smooth=False)
        t.tube([(x, y + 3 + b), (x - 2, y + 9 + b)], 1.2, 1., [LAVA[1]], ink=None, smooth=False)
    for (x, y), top in ((f[2], (-14, -12)), (f[3], (13 + l * .6, -12))):
        t.tube([(top[0], top[1] + b), (x - 2, -7 + y), (x + 3, -2 + y)], 5.6, 4.2, near[1:])
        for d in (0, 4, 8):
            t.flat([(x + d - 1, -3 + y), (x + d + 3, -2 + y), (x + d + 2, 1 + y), (x + d - 1, 1 + y)], LAVA[2], INK)
    hx, hy = 30 + l, -28 + b - o['lean'] * .1
    j = o['open'] * 9
    if j > 1:
        t.flat(sp([(hx - 6, hy + 3), (hx + 18, hy + 3), (hx + 14, hy + 6 + j), (hx - 4, hy + 6 + j * .4)], 4), LAVA[1], INK)
        t.flat(sp([(hx - 2, hy + 4), (hx + 12, hy + 4), (hx + 9, hy + 4 + j * .7)], 4), LAVA[3])
    t.blob(sp([(hx - 10, hy + 6), (hx + 2, hy + 6 + j * .5), (hx + 14, hy + 7 + j), (hx + 10, hy + 11 + j), (hx - 4, hy + 12 + j * .4)], 5), COAL[2:], 5)
    t.blob(sp([(hx - 13, hy + 5), (hx - 12, hy - 6), (hx - 2, hy - 12), (hx + 10, hy - 8), (hx + 20, hy - 1), (hx + 20, hy + 5), (hx + 6, hy + 7)]), near, 9, bias=.08)
    flame(t, hx - 8, hy - 8, 13 + 5 * o['glow'], 5, -7, LAVA[0:3], INK)
    eye(t, hx + 4, hy - 3, 'ffd45a', 'brasa', o['blink'])
    t.flat([(hx + 16, hy - 1), (hx + 18, hy - 1), (hx + 18, hy + 1), (hx + 16, hy + 1)], INK)


SOOT = ramp('14121c 24222f 3a3848 565468 7c7a8c a8a6b0')


def fuligem(t, o):
    """Corvo de carvão: penas de fuligem com a borda em brasa. Paira batendo as asas."""
    fl = o.get('fl', sin(o['a'] * (2 if o['m'] == 'walk' else 1)))
    y0, l = -34 - o['bob'] * 1.4, o['lean'] * 1.2

    def wing(sx, sy, s, tones, far=False):
        up = fl * 30
        tip = (sx - 26 * s, sy - up - 4)
        mid = (sx - 8 * s, sy - up * .8 - 10)
        pts = [(sx + 9, sy + 1), (sx + 7, sy - 8), mid, tip]
        fe = []
        for i in range(5):
            k = i / 4
            fe += [(tip[0] + (sx - 8 - tip[0]) * k - 3, tip[1] + (sy + 8 - tip[1]) * k + 8 - 3 * k), (tip[0] + (sx - 8 - tip[0]) * (k + .1) + 2, tip[1] + (sy + 8 - tip[1]) * (k + .1) + 2)]
        t.blob(np.array(pts + fe), tones, 7, bias=.05)
        for i in range(0, 10, 2):
            x, y = fe[i]
            t.flat([(x - 1, y - 4), (x + 3, y - 3), (x + 1, y + 1), (x - 2, y + 1)], LAVA[1 if far else 2 if o['glow'] > .6 else 1])
    wing(4 + l, y0 - 3, .8, SOOT[:4], True)
    for i, d in enumerate((-5, 0, 5)):                                          # cauda em leque
        t.blob(sp([(-10 + l, y0 + 2), (-30 + l * .4, y0 + 6 + d - o['lean'] * .5), (-36 + l * .3, y0 + 11 + d), (-27 + l * .4, y0 + 12 + d), (-8 + l, y0 + 9)], 4), SOOT[:4], 5)
        t.flat([(-36 + l * .3, y0 + 9 + d), (-31 + l * .3, y0 + 9 + d), (-32 + l * .3, y0 + 13 + d), (-36 + l * .3, y0 + 12 + d)], LAVA[1])
    for dx in (0, 6):
        t.line([(1 + dx + l * .7, y0 + 11), (-1 + dx + l * .5, y0 + 17)], LAVA[0])
        t.line([(2 + dx + l * .7, y0 + 11), (0 + dx + l * .5, y0 + 17)], INK)
        t.line([(-3 + dx + l * .5, y0 + 18), (3 + dx + l * .5, y0 + 18)], INK)
    t.blob(sp([(-14 + l, y0 + 2), (-8 + l, y0 - 8), (6 + l, y0 - 12), (16 + l, y0 - 6), (14 + l, y0 + 6), (2 + l, y0 + 13), (-9 + l, y0 + 10)]), SOOT, 10, bias=.02)
    for x, y in ((-2, 6), (4, 8), (9, 5), (3, 2)):                              # peito com brasas entre as penas
        t.line([(x + l - 2, y0 + y), (x + l, y0 + y + 2), (x + l + 2, y0 + y)], LAVA[1])
    hx, hy = 16 + l * 1.15, y0 - 15
    op = o['open'] * 5
    t.flat([(hx + 7, hy - 1), (hx + 24, hy + 1 - op * .4), (hx + 25, hy + 3 - op * .3), (hx + 8, hy + 4)], ramp('5a5668')[0], INK)
    t.flat([(hx + 7, hy + 4), (hx + 20, hy + 4 + op), (hx + 7, hy + 7)], ramp('3c3a4a')[0], INK)
    if op > 2:
        t.flat([(hx + 9, hy + 4), (hx + 16, hy + 4 + op * .4), (hx + 9, hy + 6)], LAVA[2])
    t.blob(sp([(hx - 11, hy + 6), (hx - 10, hy - 6), (hx, hy - 12), (hx + 9, hy - 7), (hx + 10, hy + 3), (hx + 2, hy + 10)]), SOOT, 9, bias=.08)
    for d, h in ((-7, 9), (-2, 11), (3, 7)):                                    # topete
        t.flat([(hx + d - 3, hy - 8), (hx + d - 7, hy - 9 - h), (hx + d + 2, hy - 10)], SOOT[2], INK)
        t.dots([(hx + d - 6, hy - 8 - h), (hx + d - 6, hy - 7 - h)], LAVA[2])
    eye(t, hx + 3, hy - 2, 'ff9c3c', 'brasa', o['blink'])
    wing(1 + l, y0 - 1, 1., SOOT[1:])


# ---------- Água ----------
ICE = ramp('27365c 48689a 7aa6c8 b0d6e6 e0f4f8 ffffff')
DEEP = ramp('16283e 24486a 3a7494 66aabc a8dcdc')


def shard(t, x, y, h, w, sway, tones=ICE):
    t.flat([(x - w, y), (x - w * .5 + sway * .6, y - h * .7), (x + sway, y - h), (x + w * .8 + sway * .4, y - h * .55), (x + w, y)], tones[2], INK)
    t.flat([(x - w * .1, y), (x + sway, y - h + 2), (x + w * .6 + sway * .4, y - h * .55), (x + w * .8, y)], tones[1])
    t.line([(x - w * .6, y - 1), (x - w * .3 + sway * .6, y - h * .65)], tones[4])


def nivea(t, o):
    """Raposa de gelo: pernas finas, orelhas enormes e a cauda que termina em cristais."""
    b, l = -o['bob'], o['lean']
    w = sin(o['a'])
    f = legs(o, (-13, 13, -17, 9), 8, 7)
    for (x, y), top in ((f[0], (-10, -22)), (f[1], (12 + l * .5, -22))):
        t.tube([(top[0], top[1] + b), (x + (-3 if x < 0 else 1), -11 + y), (x + 2, -1 + y)], 4.6, 2.6, ICE[:4])
    # Cauda cheia, com pontas de cristal.
    tx, ty = -42 - l * .3, -36 + b + w * 3
    for d, h, s in ((-6, 14, -9), (0, 19, -4), (6, 14, 4)):
        shard(t, tx + d + 2, ty - 5 + abs(d) * .5, h, 4, s)
    t.blob(sp([(-14, -23 + b), (-24, -20 + b), (-36, -22 + b + w), (-48, -31 + b + w * 2), (-50, -42 + b + w * 3), (-40, -46 + b + w * 3), (-32, -37 + b + w * 2), (-22, -30 + b), (-12, -30 + b)]), ICE, 10, bias=.06)
    t.blob(sp([(-18, -20 + b), (-15, -31 + b), (0, -32 + b), (14 + l * .6, -34 + b), (20 + l * .8, -26 + b), (14 + l * .6, -17 + b), (-2, -16 + b), (-14, -15 + b)]), ICE, 10, bias=.02)
    for (x, y), top in ((f[2], (-14, -20)), (f[3], (12 + l * .5, -20))):
        t.tube([(top[0], top[1] + b), (x + (-4 if x < 0 else 1), -11 + y), (x + 2, -1 + y)], 5.4, 2.8, ICE[1:])
        t.flat([(x - 1, -4 + y), (x + 5, -4 + y), (x + 6, 0 + y), (x - 1, 0 + y)], ICE[1], INK)
    hx, hy = 24 + l * 1.1, -44 + b * 1.1 + l * .25
    for dx, far in ((-1, 1), (-9, 0)):                                          # orelhas
        e = 3 * sin(o['a'] + dx) - l * .5
        t.blob(np.array([(hx + dx - 5, hy - 6), (hx + dx - 7 + e, hy - 28), (hx + dx + 2 + e * .5, hy - 22), (hx + dx + 8, hy - 7)]), ICE[:4] if far else ICE[1:], 6)
        if not far:
            t.flat([(hx + dx - 2, hy - 8), (hx + dx - 4 + e * .9, hy - 22), (hx + dx + 4, hy - 8)], DEEP[2])
    t.blob(sp([(8 + l * .7, -26 + b), (12 + l * .8, -36 + b), (22 + l, -38 + b), (26 + l, -30 + b), (18 + l * .8, -20 + b)]), ICE[2:], 7, bias=.1)
    op = o['open'] * 6
    if op > 1:
        t.flat([(hx + 2, hy + 5), (hx + 19, hy + 5), (hx + 14, hy + 7 + op), (hx + 3, hy + 8)], DEEP[1], INK)
        t.flat([(hx + 13, hy + 5), (hx + 16, hy + 5), (hx + 14, hy + 9)], ICE[5])
    t.blob(sp([(hx - 13, hy + 2), (hx - 10, hy - 8), (hx + 1, hy - 10), (hx + 9, hy - 4), (hx + 22, hy + 3), (hx + 20, hy + 7), (hx + 6, hy + 8), (hx - 8, hy + 9)]), ICE[1:], 8, bias=.1)
    t.flat([(hx + 19, hy + 1), (hx + 23, hy + 2), (hx + 22, hy + 5), (hx + 19, hy + 4)], INK)
    t.line([(hx - 4, hy - 9), (hx + 1, hy - 7), (hx + 5, hy - 6)], DEEP[2])
    eye(t, hx + 4, hy - 1, '5adce6', 'claro', o['blink'])
    shard(t, hx - 2, hy - 8, 9 + 3 * o['glow'], 3, -2)


SHELL = ramp('2a2036 5a3c4c 94605a d09c78 f0d0a0 fff2d4')
BAND = ramp('16303e 1f5662 348890 6cc4bc')
SOFT = ramp('3c2850 6a4478 a06a9c d49cbc f8d4dc')


def espira(t, o):
    """Náutilo: concha em espiral que flutua, um olho enorme e tentáculos que sentem a correnteza."""
    y0, l = -36 - o['bob'] * 1.6, o['lean']
    r = -l * 1.1 + 4 * sin(o['a'])                                              # a concha balança
    cx, cy = -6 + l * .6, y0
    act, hide = o.get('reach', 0) > .5, o.get('hide', 0)
    r += o.get('turn', 0)
    for i in range(6):                                                          # tentáculos
        a = -.42 + i * .3
        if hide > .8:
            break
        ln = ((17 + 5 * (i % 2)) * (1.4 if act else 1) + o['open'] * 4) * (1 - hide * .7)
        wv = 4 * sin(o['a'] + i * .9) * (.3 if act else 1)
        x, y = cx + 24, cy + 4 + i * 2.4
        t.tube([(x, y), (x + ln * .5 * cos(a), y + ln * .5 * sin(a) + wv), (x + ln * cos(a), y + ln * sin(a) * .9 + wv * .4)], 3.4, 2, SOFT[1 + i % 2:])
    if hide < .8:
        t.blob(sp([(cx + 7, cy - 12), (cx + 20, cy - 11), (cx + 30 - hide * 9, cy), (cx + 30 - hide * 9, cy + 13), (cx + 20, cy + 21), (cx + 5, cy + 19)]), SOFT, 8, bias=.05)
    # Concha: disco grande com faixas que partem do miolo e a costura da espiral por cima.
    ox, oy = cx - 7, cy - 3
    m = t.blob(ell(ox, oy, 26, 25, r), SHELL, 15, bias=.06)
    ys, xs = np.nonzero(m)
    (qx, qy), = t.tf([(ox + 3, oy + 2)])
    for y, x in zip(ys, xs):
        u, v = x - t.ox - qx, y - t.oy - qy
        d, a = math.hypot(u, v), math.atan2(v, u) - math.radians(r + t.rot) + math.hypot(u, v) * .035
        lum = sum(int(c) for c in t.rgb[y, x])
        if d > 12.5 and (a * 5 / TAU) % 1 < .46 and (hide or not (u > 8 and v > 2)):
            t.rgb[y, x] = BAND[3 if lum > 640 else 2 if lum > 470 else 1 if lum > 300 else 0]
    seam = [(ox + 3 + cos(math.radians(r) + q) * d, oy + 2 + sin(math.radians(r) + q) * d) for q, d in ((v / 20 * TAU * 1.75 + .5, 3 + 13.5 * (v / 20) ** 1.15) for v in range(21))]
    t.tube(seam, 1.1, 1.3, [SHELL[1]], ink=None, smooth=False)
    t.tube([(x - 1.6, y - 1.6) for x, y in seam[8:17]], .9, .9, [SHELL[5]], ink=None, smooth=False)
    t.ink(m)
    if hide > .8:
        return
    t.blob(sp([(cx + 6, cy - 17), (cx + 18, cy - 17), (cx + 29, cy - 7), (cx + 24, cy - 2), (cx + 8, cy - 5)]), BAND, 7, bias=.1)
    eye(t, cx + 19, cy + 6, 'ffe08a', 'grande', o['blink'])
    for i in range(3):                                                          # pontinhos de luz no capuz
        t.flat(ell(cx + 11 + i * 6, cy - 12 + i * 3, 1.5, 1.5), ramp('c8fff0')[0] if o['glow'] > .45 else BAND[3])


# ---------- Vento ----------
JADE = ramp('1c3440 2c5c60 4c9486 86c8a4 c8ecc4 f6ffe4')
CLOUD = ramp('6c8c94 a4c4bc dcf0dc ffffff')


def brisa(t, o):
    """Arraia dos ventos, vista de cima e de lado: um losango que nada no ar com duas asas largas e cauda de pipa."""
    fl = o.get('fl', sin(o['a']) * (1 if o['m'] == 'walk' else .8))
    y0, l = -38 - o['bob'] * 1.4, o['lean'] * 1.1 + 4
    w = sin(o['a'] - 1)
    tail = [(-18 + l, y0 + 1), (-34 + l * .5, y0 + 5 + w * 3), (-48 + l * .2, y0 - w * 4), (-58, y0 - 7 + w * 4)]
    t.tube(tail, 4, 1.8, JADE[1:4])
    for i, (x, y) in enumerate((tail[2], tail[3])):                             # laços da pipa
        t.flat([(x + 1, y), (x - 6, y - 7), (x - 6, y + 3)], CLOUD[3 - i], INK)
    # Asa de longe sobe na tela; a de perto desce. O bater das asas muda a altura das pontas.
    far = (-8 + l, y0 - 25 - fl * 8)
    near = (-10 + l, y0 + 24 - fl * 14)
    m = t.blob(sp([(22 + l, y0 - 6), (12 + l, y0 - 15 - fl * 5), far, (far[0] - 7, far[1] + 3), (-10 + l, y0 - 10 - fl * 2), (-18 + l, y0)], 7), JADE[1:4], 8, bias=-.05)
    t.line([(16 + l, y0 - 9), (6 + l, y0 - 16 - fl * 5), (far[0], far[1] + 3)], JADE[4], m)
    m = t.blob(sp([(26 + l, y0 + 2), (15 + l, y0 + 14 - fl * 8), near, (near[0] - 8, near[1] - 2), (-13 + l, y0 + 10 - fl * 3), (-20 + l, y0 + 1), (-4 + l, y0 - 8), (14 + l, y0 - 9)], 7), JADE[1:], 11, bias=.02)
    for k, rr in ((.3, 3.4), (.55, 2.8), (.78, 2.2)):                            # manchas claras na asa de perto
        t.flat(ell(2 + l + (near[0] - 2 - l) * k, y0 + 2 + (near[1] - y0 - 4) * k, rr, rr * .75), CLOUD[3])
    t.tube([(-14 + l, y0), (0 + l, y0 - 4), (16 + l, y0 - 4)], 1.2, 1.2, [JADE[1]], ink=None)
    t.line([(18 + l, y0 + 11 - fl * 8), (near[0] + 6, near[1] - 2)], JADE[5], m)
    for d in (0, 1):                                                            # chifres da arraia
        t.tube([(23 + l, y0 - 6 + d * 7), (32 + l, y0 - 8 + d * 9), (38 + l, y0 - 4 + d * 6 + fl)], 3.2, 1.8, JADE[1 + d:5 + d])
    op = o['open'] * 4
    if op > 1:
        t.flat(ell(28 + l, y0 + 1, 3, op), INK)
    eye(t, 17 + l, y0 - 1, 'fff0a0', 'claro', o['blink'])


FUR = ramp('30283c 584a58 8c7672 c0a890 e8d8b8 fffaec')
HORN = ramp('4a3438 86604c c49a6c f0d49c')


def rajada(t, o):
    """Lebre galhada: salta com as orelhas ao vento, e o vento mora no cachecol de pelo."""
    b, l = -o['bob'], o['lean']
    hop = 0
    if o['m'] == 'walk':
        hop = -max(0, sin(o['a'])) * 11
    y = b + hop
    ext = o.get('ext', 1 if hop < -6 else 0)
    # Pata traseira grande: dobrada no chão, esticada no salto.
    def hind(dx, tones):
        if ext:
            t.tube([(-12 + dx, -14 + y), (-24 + dx, -9 + y), (-34 + dx, -4 + y)], 7, 3.2, tones)
        else:
            t.blob(sp([(-20 + dx, -10 + y * .6), (-16 + dx, -21 + y), (-3 + dx, -20 + y), (0 + dx, -9 + y * .6), (-10 + dx, -4)], 5), tones, 8)
            t.tube([(-14 + dx, -4), (-4 + dx, -2), (4 + dx, -2)], 3.6, 3., tones)
    hind(4, FUR[:4])
    fx = 14 + l * .6 + ext * 10
    t.tube([(12 + l * .5, -18 + y), (fx + 1, -9 + y), (fx + 4 + ext * 4, -2 + (y if ext else 0))], 3.8, 2.6, FUR[:4])
    t.blob(sp([(-22, -14 + y), (-18, -25 + y), (-4, -29 + y), (12 + l * .5, -28 + y), (17 + l * .6, -18 + y), (8 + l * .4, -10 + y), (-12, -8 + y)]), FUR, 11, bias=.02)
    t.blob(ell(-23, -20 + y, 6, 6), FUR[3:], 5, bias=.15)                        # rabo
    hind(-2, FUR[1:])
    t.tube([(9 + l * .5, -17 + y), (fx - 4, -9 + y), (fx + ext * 4, -2 + (y if ext else 0))], 4.2, 2.8, FUR[1:])
    t.blob(sp([(5 + l * .5, -22 + y), (7 + l * .6, -33 + y), (18 + l, -40 + y), (25 + l, -34 + y), (19 + l * .7, -20 + y)]), FUR[1:], 8, bias=.06)
    # Cachecol de vento: uma volta no pescoço e duas pontas compridas que ondulam para trás.
    for i in (1, 0):
        w = sin(o['a'] + i * 1.3) * 4
        s0 = -10 * o['step'] - l * .8
        t.blob(sp([(12 + l * .7, -35 + y + i * 3), (-4 + l * .4, -40 + y + i * 7 + w * .5), (-20 + s0 * .5, -36 + y + i * 9 - w), (-34 + s0, -42 + y + i * 11 + w), (-32 + s0, -34 + y + i * 11 + w), (-18 + s0 * .5, -29 + y + i * 9 - w), (-2 + l * .4, -32 + y + i * 7 + w * .5), (12 + l * .7, -29 + y + i * 2)], 5), JADE[2 - i:5 - i + 1], 5, bias=.06)
    t.blob(sp([(8 + l * .7, -36 + y), (18 + l * .9, -33 + y), (27 + l, -33 + y), (26 + l, -27 + y), (16 + l * .8, -26 + y), (7 + l * .7, -29 + y)], 5), JADE[2:], 5, bias=.12)
    hx, hy = 22 + l * 1.1, -42 + y + l * .15
    for dx, far in ((3, 1), (-5, 0)):                                           # orelhas para trás
        s = -14 - l * .9 - 6 * o['step'] + 3 * sin(o['a'] + dx)
        t.blob(sp([(hx + dx - 4, hy - 6), (hx + dx - 6 + s * .5, hy - 20), (hx + dx - 4 + s, hy - 32), (hx + dx + 1 + s * .8, hy - 28), (hx + dx + 3 + s * .2, hy - 16), (hx + dx + 4, hy - 6)], 5), FUR[:4] if far else FUR[1:], 5)
        if not far:
            t.line([(hx + dx - 1, hy - 9), (hx + dx - 2 + s * .5, hy - 20), (hx + dx - 2 + s * .85, hy - 28)], SOFT[2])
    for dx, s in ((6, .8), (0, 1.)):                                            # galhada
        c = HORN[1:] if s == 1 else HORN[:3]
        p = [(hx + dx, hy - 8), (hx + dx + 3, hy - 15), (hx + dx + 1, hy - 23)]
        t.tube(p, 2.2, 1.2, c)
        t.tube([p[1], (hx + dx + 8, hy - 17), (hx + dx + 11, hy - 22)], 1.8, 1.1, c)
    t.blob(sp([(hx - 11, hy + 1), (hx - 8, hy - 9), (hx + 3, hy - 11), (hx + 13, hy - 3), (hx + 14, hy + 4), (hx + 4, hy + 9), (hx - 7, hy + 8)]), FUR[1:], 9, bias=.06)
    t.blob(ell(hx + 10, hy + 3, 5, 4), FUR[3:], 4, ink=None, bias=.12)
    t.flat([(hx + 13, hy - 1), (hx + 16, hy), (hx + 14, hy + 2)], ramp('c06a72')[0], INK)
    if o['open'] > .3:
        t.flat([(hx + 8, hy + 6), (hx + 13, hy + 6), (hx + 11, hy + 9)], INK)
    eye(t, hx + 4, hy - 2, '9cf0c0', 'claro', o['blink'])


# ---------- Terra ----------
ROCK = ramp('221f2c 3c3a46 5e5c62 86847e b4b09c dcd8bc')
MOSS = ramp('1c3428 2f5a36 528646 86b454 c4de7c')
CLAY = ramp('3a2430 6a4040 a06a54 d09c74 f0cc9c')


def plate(t, cx, cy, rx, ry, a0, a1, tones, rot=0.):
    """Gomo da carapaça: fatia de casca entre dois ângulos."""
    p = [(cx + cos(math.radians(a)) * rx, cy + sin(math.radians(a)) * ry) for a in np.linspace(a0, a1, 7)]
    q = [(cx + cos(math.radians(a)) * rx * .2, cy + sin(math.radians(a)) * ry * .1 + 3) for a in np.linspace(a1, a0, 4)]
    return t.blob(np.array(p + q), tones, 8, bias=.02)


def moss(t, pts):
    for x, y, r in pts:
        t.blob(sp([(x - r, y + 1), (x - r * .5, y - r * .7), (x + r * .4, y - r * .6), (x + r, y + 1), (x + r * .4, y + r * .6), (x - r * .5, y + r * .5)], 4), MOSS[1:], 4, bias=.1)


def seixo(t, o):
    """Tatu de pedra: carapaça em gomos de rocha com musgo. No golpe, fecha-se e rola."""
    b, l = -o['bob'] * .6, o['lean']
    if 'ball' in o:                                                             # bola rolando
        r, cx, cy = 21, 0, -21
        rot = o['ball']
        m = t.blob(ell(cx, cy, r, r), ROCK, 14, bias=.05)
        for i in range(6):
            a = math.radians(rot + i * 60)
            p = [(cx + cos(a + d * .5) * r * d, cy + sin(a + d * .5) * r * d) for d in (.15, .45, .75, 1.)]
            t.line(p, ROCK[0], m)
            t.line([(x - 1, y - 1) for x, y in p], ROCK[4], m)
        for i in range(3):
            a = math.radians(rot + 30 + i * 120)
            q = t.mask(ell(cx + cos(a) * r * .66, cy + sin(a) * r * .66, 6, 4, rot + i * 120)) & m
            t.put(q, MOSS[2])
            t.put(t.mask(ell(cx + cos(a) * r * .66 - 1, cy + sin(a) * r * .66 - 1, 3, 2)) & m, MOSS[3])
        t.ink(m)
        return
    f = legs(o, (-13, 13, -17, 9), 6, 4)
    t.tube([(-20, -10 + b), (-32, -7 + b), (-42, -3 - 2 * sin(o['a']))], 5, 1.8, CLAY[:4])
    for (x, y), top in ((f[0], (-10, -10)), (f[1], (12 + l * .4, -10))):
        t.tube([(top[0], top[1] + b), (x + 1, -2 + y)], 5, 4, CLAY[:3])
    t.blob(sp([(-20, -8 + b), (-14, -16 + b), (14 + l * .5, -17 + b), (20 + l * .6, -10 + b), (10 + l * .4, -5 + b), (-12, -5 + b)]), CLAY[:4], 7)
    hx, hy = 29 + l, -15 + b - o.get('nose', 0)
    for d, c in ((5, CLAY[:4]), (0, CLAY[1:])):
        t.blob(sp([(hx + d - 5, hy - 7), (hx + d - 7, hy - 18), (hx + d - 2, hy - 21), (hx + d + 3, hy - 9)], 5), c, 4)
    op = o['open'] * 4
    if op > 1:
        t.flat([(hx + 2, hy + 4), (hx + 18, hy + 5), (hx + 12, hy + 6 + op), (hx + 2, hy + 7)], CLAY[0], INK)
    t.blob(sp([(hx - 11, hy + 4), (hx - 9, hy - 8), (hx + 2, hy - 10), (hx + 13, hy - 2), (hx + 23, hy + 3), (hx + 21, hy + 7), (hx + 4, hy + 7)]), CLAY, 8, bias=.08)
    t.flat([(hx + 20, hy + 2), (hx + 24, hy + 3), (hx + 23, hy + 6), (hx + 20, hy + 5)], INK)
    for i in range(3):
        t.line([(hx - 6 + i * 4, hy - 7 + i), (hx - 4 + i * 4, hy - 4 + i)], CLAY[1])
    eye(t, hx + 5, hy - 1, 'f0c050', 'claro', o['blink'])
    # Carapaça: da cauda para a cabeça, cada gomo cobre o anterior.
    cx, cy = -2 + l * .4, -9 + b
    for a0, a1, i in ((176, 226, 0), (212, 252, 1), (238, 276, 2), (262, 302, 3), (288, 352, 4)):
        plate(t, cx, cy, 27, 26 + o['glow'] * 1., a0, a1, ROCK if i % 2 else ROCK[:5])
    moss(t, [(cx - 17, cy - 19, 5), (cx - 2, cy - 25, 7), (cx + 12, cy - 21, 4)])
    t.blob(ell(cx + 3, cy - 31 - o['glow'], 2.6, 3.4), MOSS[2:], 3)              # broto
    t.line([(cx + 2, cy - 27), (cx + 3, cy - 30)], MOSS[1])
    for (x, y), top in ((f[2], (-14, -8)), (f[3], (12 + l * .4, -8))):
        t.tube([(top[0], top[1] + b), (x + 1, -2 + y)], 5.4, 4.6, CLAY[1:])
        for d in (-1, 3, 7):
            t.flat([(x + d - 1, -3 + y), (x + d + 2, -3 + y), (x + d + 3, 1 + y), (x + d - 1, 1 + y)], ROCK[5], INK)


TOAD = ramp('232c2a 3c4a34 627044 8e9a56 bcc478 e8e6ac')
CAP = ramp('4a1c30 8a3440 c85a4a f09c6a ffd8a0')


def musgo(t, o):
    """Sapo de musgo: um montinho de terra com cogumelos nas costas e olhos de âmbar."""
    b, l = -o['bob'] * .8, o['lean']
    hop = 0
    if o['m'] == 'walk':
        hop = -max(0, sin(o['a'])) * 10
    y = b + hop
    ext = o.get('ext', hop < -5)

    def hind(dx, tones):
        if ext:
            t.tube([(-14 + dx, -12 + y), (-26 + dx, -8 + y), (-33 + dx, 0 + y)], 7, 3.4, tones)
        else:
            t.blob(sp([(-27 + dx, -7 + y * .5), (-22 + dx, -18 + y), (-8 + dx, -18 + y), (-4 + dx, -7 + y * .5), (-14 + dx, -3)], 5), tones, 8)
            t.tube([(-20 + dx, -3), (-10 + dx, -2), (-1 + dx, -2)], 3.4, 3., tones)
    hind(6, TOAD[:4])
    t.tube([(16 + l * .5, -12 + y), (19 + l * .6 + ext * 6, -6 + y), (22 + l * .6 + ext * 8, -2 + (y if ext else 0))], 4.6, 3.2, TOAD[:4])
    puff = o.get('puff', 2 * o['glow'])
    # Cogumelos atrás do dorso.
    for x, h, r in ((-20, 13, 8), (-6, 21, 11), (8, 12, 7)):
        gx, gy = x + l * .3 + sin(o['a'] + x) * .8, -26 + y
        t.tube([(x + l * .3, gy + 5), (gx, gy - h + 4)], 3, 2.4, CLOUD[:3] if r < 8 else CLAY[2:])
        t.blob(sp([(gx - r, gy - h + 3), (gx - r * .7, gy - h - r * .5), (gx, gy - h - r * .85), (gx + r * .7, gy - h - r * .5), (gx + r, gy - h + 3), (gx, gy - h + 5)], 5), CAP, 7, bias=.05)
        for u, v in ((-.4, -.25), (.25, -.45), (.5, 0)):
            t.flat(ell(gx + u * r, gy - h + v * r, 1.7, 1.3), CAP[4])
    t.blob(sp([(-26, -11 + y), (-22, -25 + y), (-4, -32 + y), (14 + l * .6, -32 + y), (30 + l, -24 + y), (32 + l, -14 + y), (20 + l * .7, -5 + y), (-12, -5 + y)]), TOAD, 13, bias=.03)
    t.blob(sp([(8 + l * .6, -13 + y), (20 + l * .9, -15 + y), (32 + l, -13 + y), (28 + l + puff * .5, -4 + y + puff * .3), (16 + l * .8, -3 + y + puff * .3)], 5), TOAD[3:], 7, bias=.08)
    if o['open'] > .6 and o.get('spit'):                                         # boca aberta: cospe a semente
        t.flat(sp([(17 + l, -21 + y), (31 + l, -23 + y), (36 + l, -15 + y), (29 + l, -8 + y), (18 + l, -11 + y)], 4), CAP[0], INK)
        t.flat(sp([(20 + l, -12 + y), (31 + l, -14 + y), (28 + l, -9 + y)], 3), CAP[2])
    elif o['open'] > .6:
        t.flat([(18 + l, -17 + y), (33 + l, -17 + y), (31 + l, -11 + y), (20 + l, -11 + y)], CAP[0], INK)
        t.tube([(26 + l, -14 + y), (38 + l, -15 + y), (48 + l * .8, -13 + y)], 2.6, 3.6, CAP[1:4])
    else:
        t.line(sp([(12 + l * .7, -17 + y), (22 + l, -15 + y), (32 + l, -18 + y)], 6)[:13], INK)
    moss(t, [(-18, -22 + y, 6), (-7, -30 + y, 7), (5 + l * .3, -31 + y, 5), (-22, -14 + y, 4)])
    for x, yy in ((-12, -14), (-4, -20), (3, -12), (10, -22)):                  # verrugas
        t.flat(ell(x + l * .4, yy + y, 2.2, 1.8), TOAD[4])
    hind(-3, TOAD[1:])
    t.tube([(10 + l * .5, -11 + y), (13 + l * .5 + ext * 6, -6 + y), (15 + l * .5 + ext * 8, -2 + (y if ext else 0))], 5, 3.6, TOAD[1:])
    for dx, far in ((29, 1), (15, 0)):                                          # olhos saltados
        t.blob(ell(dx + l * .9, -33 + y, 8 if not far else 5, 7 if not far else 6), TOAD[1:] if not far else TOAD[:4], 6, bias=.05)
        if not far:
            eye(t, dx + 1 + l * .9, -35 + y, 'ffb83c', 'sapo', o['blink'])
        else:
            t.flat([(dx + l * .9, -36 + y), (dx + 4 + l * .9, -36 + y), (dx + 4 + l * .9, -31 + y), (dx + l * .9, -31 + y)], INK if o['blink'] else ramp('ffb83c')[0], INK)


PETS = dict(fagulha=fagulha, fuligem=fuligem, nivea=nivea, espira=espira, brisa=brisa, rajada=rajada, seixo=seixo, musgo=musgo)


VOA = ('fuligem', 'espira', 'brisa')


def gesto(**k):
    base = dict(m='act', a=0., bob=0, step=0, lean=0, k=0, open=0, blink=0, glow=.6, rot=0, sx=1., sy=1., dx=0, dy=0)
    base.update(k)
    return base


def golpe(name):
    """Dezesseis quadros do golpe: antecipação, ação e volta. Cada um conta um instante; o tempo é da batalha."""
    g, P = gesto, []
    if name == 'fagulha':                                                      # enche o peito, joga a cabeça para trás e cospe
        P = [g(lean=-3, bob=-2, sy=.95), g(lean=-7, bob=1, rot=-5, glow=.8, open=.2, a=1), g(lean=-10, bob=3, rot=-10, glow=1.2, open=.35, a=2), g(lean=-12, bob=4, rot=-15, glow=1.6, open=.45, a=3), g(lean=-13, bob=5, rot=-18, glow=2., open=.3, a=4),
             g(lean=-14, bob=5, rot=-19, glow=2.3, blink=1, a=5), g(lean=14, bob=-1, rot=5, glow=1.8, open=1.3, sx=1.05, sy=.95, a=1), g(lean=17, bob=-2, rot=7, glow=1.5, open=1.5, dx=-2, a=2), g(lean=15, bob=-2, rot=5, glow=1.3, open=1.35, dx=-5, a=3), g(lean=12, bob=-1, rot=3, glow=1.1, open=1.1, dx=-7, a=4),
             g(lean=8, rot=1, glow=.8, open=.7, dx=-7, a=5), g(lean=4, bob=-3, glow=.5, open=.4, dx=-6, sy=.95), g(lean=1, bob=-2, glow=.3, open=.2, dx=-4, blink=1), g(bob=-1, glow=.3, dx=-2, blink=1), g(bob=1, glow=.5, dx=-1), g(glow=.6)]
    if name == 'fuligem':                                                      # sobe, abre as asas num leque e varre tudo para baixo
        P = [g(bob=-6, fl=.5, sy=.93), g(bob=-3, fl=1.2, lean=-3), g(bob=2, fl=-.7, rot=-10), g(bob=6, fl=1.1, rot=-14, glow=1), g(bob=9, fl=-.8, rot=-16, glow=1), g(bob=10, fl=1.2, rot=-20, glow=1), g(bob=10, fl=.2, rot=-24, lean=-4, glow=1), g(bob=10, fl=1.35, rot=-28, lean=-5, glow=1, open=.6), g(bob=11, fl=1.45, rot=-32, lean=-6, glow=1, open=1),
             g(bob=11, fl=1.5, rot=-34, lean=-6, glow=1, open=1.2), g(bob=6, fl=-.4, rot=14, lean=6, glow=1, open=1.5), g(bob=3, fl=-1.1, rot=22, lean=9, glow=1, open=1.5), g(bob=3, fl=-1.2, rot=18, lean=8, open=1), g(bob=2, fl=-.3, rot=8, lean=4), g(bob=0, fl=.8, rot=2), g(fl=.3)]
    if name == 'nivea':                                                        # agacha, dispara, morde e volta num mortal para trás
        P = [g(lean=-4, bob=-4, sy=.93), g(lean=-8, bob=-8, sy=.87, rot=3, a=1), g(lean=-10, bob=-10, sy=.83, rot=5, a=2), g(lean=-9, bob=-9, sy=.84, rot=4, a=3, blink=1), g(lean=10, bob=2, rot=-20, reach=.8, sx=1.08), g(lean=13, bob=3, rot=-12, reach=1.1, sx=1.1, a=1), g(lean=13, bob=3, rot=2, reach=1, open=.6, a=2), g(lean=15, bob=3, rot=17, reach=.8, open=1.5, a=3),
             g(lean=17, bob=-2, rot=11, reach=.3, open=.2, sy=.94), g(lean=13, bob=-4, rot=4, reach=.1, sy=.95, blink=1), g(lean=-2, rot=-34, reach=.5, a=1), g(rot=-104, reach=.25, bob=-3, a=2), g(rot=-188, reach=.2, bob=-3, a=3), g(rot=-272, reach=.35, a=4), g(lean=-3, bob=-8, sy=.86, rot=3), g(bob=-2, lean=-1)]
    if name == 'espira':                                                       # recolhe-se, gira juntando água e dispara dois jatos
        P = [g(bob=-2, hide=.3), g(bob=-3, hide=.6, turn=-20), g(bob=0, hide=1, turn=-10), g(bob=3, hide=1, turn=50), g(bob=5, hide=1, turn=120), g(bob=6, hide=1, turn=200), g(bob=6, hide=1, turn=280), g(bob=5, hide=.4, turn=340, lean=4), g(bob=4, reach=1, open=1.4, lean=-7, turn=-14, dx=-5, glow=1), g(bob=4, reach=1, open=1.1, lean=-5, turn=-8, dx=-4, glow=1, a=1),
             g(bob=4, reach=.3, open=.3, lean=0, turn=0, a=2), g(bob=4, reach=1, open=1.6, lean=-9, turn=-20, dx=-8, glow=1, a=3), g(bob=4, reach=1, open=1.2, lean=-7, turn=-12, dx=-7, glow=1, a=4), g(bob=2, open=.3, lean=-3, dx=-4, a=5, blink=1), g(bob=0, dx=-2, a=5.6), g(bob=-1)]
    if name == 'brisa':                                                        # sobe num arco, dobra as asas e corta em rasante
        P = [g(bob=-3, fl=1.1, lean=-4), g(bob=-5, fl=1.4, lean=-8, sy=.94), g(bob=0, fl=-1.3, rot=-24), g(bob=2, fl=.6, rot=-44), g(bob=2, fl=1.3, rot=-58, a=1), g(bob=1, fl=.3, rot=-20, a=1.5), g(fl=-.5, rot=24, sx=1.08, sy=.92, a=2), g(fl=-.8, rot=30, sx=1.14, sy=.86, a=2.4), g(fl=-.3, rot=12, sx=1.16, sy=.84, a=2.8, open=1), g(fl=.2, rot=-6, sx=1.12, sy=.88, a=3.2, open=1),
             g(fl=.9, rot=-30, a=3.6), g(fl=1.3, rot=-52, a=4), g(fl=.2, rot=-16, a=4.4), g(fl=-1.1, rot=-4, a=5), g(fl=.4, a=5.5, bob=1), g(fl=.9, bob=0)]
    if name == 'rajada':                                                       # raspa o chão, dispara, vira no ar e dá o coice
        P = [g(lean=-3, bob=-4, sy=.92, ext=0), g(lean=-7, bob=-7, sy=.86, rot=4, a=1, ext=0), g(lean=-8, bob=-6, sy=.88, rot=6, a=2.4, step=.6, ext=0), g(lean=-8, bob=-8, sy=.85, rot=5, a=3.6, step=.4, ext=0), g(lean=9, bob=3, rot=-5, ext=1, step=1, sx=1.08, sy=.94, a=1), g(lean=4, bob=1, rot=9, ext=0, step=1, a=2.6), g(lean=9, bob=3, rot=-5, ext=1, step=1, sx=1.08, sy=.94, a=4),
             g(bob=4, rot=-26, ext=1, a=1), g(bob=5, rot=24, ext=0, a=2, sy=.92), g(lean=-6, bob=5, rot=16, ext=1, sx=1.14, open=1, a=3), g(lean=-5, bob=4, rot=12, ext=1, sx=1.1, open=1, a=3.6), g(rot=-80, ext=0, a=4), g(rot=-170, ext=0, a=5), g(rot=-262, ext=0, a=6), g(bob=-9, sy=.84, lean=-2, ext=0, blink=1), g(bob=-2, ext=0)]
    if name == 'seixo':                                                        # ergue-se, fecha-se numa bola, rola e se abre de novo
        P = [g(rot=-7, bob=1, nose=2), g(rot=-13, bob=3, nose=5, open=.5), g(sy=.86, bob=-5, lean=-6)] + [g(ball=i * 45) for i in range(8)] + [g(sy=.84, bob=-6, lean=-3), g(rot=-8, bob=3, nose=4, open=.4), g(rot=-3, bob=2, nose=3, lean=2), g(bob=-1, blink=1), g()]
    if name == 'musgo':                                                        # infla o papo, cospe a semente e salta para acordá-la
        P = [g(puff=5, bob=-2), g(puff=9, bob=0, rot=-3, a=1), g(puff=14, bob=2, rot=-6, lean=-3, glow=1, a=2), g(puff=18, bob=3, rot=-9, lean=-5, glow=1, a=3, blink=1), g(puff=20, bob=3, rot=-10, lean=-6, glow=1, a=4, blink=1), g(puff=2, lean=12, rot=5, open=1, spit=1, sx=1.04, a=1), g(puff=0, lean=13, rot=7, open=1, spit=1, dx=-3, a=2), g(puff=0, lean=8, rot=3, open=1, spit=1, dx=-5, a=3),
             g(lean=2, bob=-3, dx=-4, sy=.95), g(lean=-3, bob=-9, sy=.8, dx=-3), g(lean=5, bob=3, rot=-14, ext=1, dx=-2), g(lean=6, bob=2, rot=-2, ext=1), g(lean=2, bob=-10, sy=.78, sx=1.06, blink=1), g(bob=-7, sy=.86, blink=1), g(bob=-2, sy=.96), g()]
    return P


def apoio(name):
    """Dez quadros do apoio e do preparo do golpe conjunto: junta força, ergue-se (3 a 6 repetem) e assenta."""
    P, up = [], dict(fagulha=-24, fuligem=-26, nivea=-26, espira=-12, brisa=-30, rajada=-16, seixo=-20, musgo=-10)[name]
    for i, (k, sy) in enumerate(((-.12, .9), (.25, .96), (.75, 1.03), (1, 1.02), (1.04, 1.02), (1, 1.03), (.96, 1.02), (.6, 1.), (.2, .96), (0, 1.))):
        a = i / 4 * TAU
        o = gesto(m='cast', a=a, rot=up * k, sy=sy, bob=4 * max(0, k) + (sin(a) if 2 < i < 7 else 0), glow=.6 + 1.1 * max(0, k), open=.9 if 2 < i < 7 and name in ('fagulha', 'nivea', 'fuligem', 'rajada') else .0, blink=i in (4, 5) and name in ('nivea', 'musgo', 'seixo', 'espira'), nose=5 * max(0, k), puff=4 + 13 * max(0, k), lean=-4 * k)
        if name in ('fuligem', 'brisa'):
            o['fl'] = (.3, .8, 1.3, 1.4, 1.1, 1.4, 1.2, .8, .2, .4)[i]
        if name == 'rajada':
            o['ext'] = 0
        P.append(o)
    return P


def quadro(a):
    name, o, big = a
    piv = (0, -36) if name in VOA else (-12, -4) if o['m'] == 'cast' else (0, -24)      # no apoio, gira sobre as patas de trás
    w = (GW, GH, GOX, GOY) if big else (W, H, OX, OY)
    t = Corpo(*w, **{k: o.get(k, d) for k, d in (('rot', 0.), ('sx', 1.), ('sy', 1.), ('dx', 0.), ('dy', 0.))}, pivot=piv)
    PETS[name](t, o)
    return paint_eyes(kit.menor(t.image(), ESCALA), t.eyes)


def build(names, path=None, zoom=1, only=None, big=False):
    from concurrent.futures import ProcessPoolExecutor
    P = {n: golpe(n) + apoio(n) if big else poses() for n in names}
    P = {n: [v[i] for i in only] if only else v for n, v in P.items()}
    N = len(P[names[0]])
    with ProcessPoolExecutor(6) as ex:
        ims = list(ex.map(quadro, [(n, o, big) for n in names for o in P[n]], chunksize=6))
    w, h = ims[0].size
    if zoom > 1:                                                                # prova: em várias linhas, sobre o azul do salão
        cols = 9 if big else N
        rows = -(-N // cols)
        s = Image.new('RGBA', (cols * w, len(names) * rows * h), (24, 40, 54, 255))
        for i, im in enumerate(ims):
            q, c = divmod(i, N)
            s.alpha_composite(im, (c % cols * w, (q * rows + c // cols) * h))
        s.resize((s.width * zoom, s.height * zoom), 0).save(path)
        return
    s = Image.new('RGBA', (N * w, len(names) * h), (0, 0, 0, 0))
    for i, im in enumerate(ims):
        s.alpha_composite(im, (i % N * w, i // N * h))
    q = s.convert('RGB').quantize(250, dither=0)
    a = np.asarray(s)[..., 3] > 0
    out = Image.fromarray(np.where(a, np.asarray(q) + 1, 0).astype(np.uint8), 'P')
    out.putpalette([0, 0, 0] + q.getpalette()[:750])
    out.save(path, transparency=0, optimize=True)
    for r in range(len(names)):                                                 # nada pode encostar na borda do quadro
        for c in range(N):
            z = a[r * h:(r + 1) * h, c * w:(c + 1) * w]
            if z[0].any() or z[-1].any() or z[:, 0].any() or z[:, -1].any():
                print('corta', names[r], c)
    print(path[-24:], N, w, h, os.path.getsize(path) // 1024, 'KB')


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    if len(sys.argv) > 1:                                                       # prova: python pets.py saida.png nomes [golpes]
        build(sys.argv[2].split(',') if sys.argv[2] != '*' else list(PETS), sys.argv[1], int(sys.argv[4]) if len(sys.argv) > 4 else 2, None, len(sys.argv) > 3)
    else:
        build(list(PETS), os.path.join(here, '../../dist/isometrico/assets/companheiros.png'))
        build(list(PETS), os.path.join(here, '../../dist/isometrico/assets/companheiros-golpes.png'), big=True)

# Caracol-Vitral: o caracol da adega. A casca é uma espiral de vidro com chumbo, acesa por dentro; o corpo sai dela,
# recolhe-se e a casca rola. Mesmo kit de pintura 2D da Ceifeira; cada quadro é repintado.
#   python caracol.py            → dist/isometrico/assets/caracol.png e caramujo.png
#   python caracol.py pasta      → as duas folhas em outra pasta, para conferir
import math, os, sys
import numpy as np
from PIL import Image
from pintura import *
import ermitao as kit

W, H, AX, AY = 330, 250, 172, 216        # a âncora é o chão, embaixo do meio do pé
BODY = ramp('241c3a 40365a 645a7c 8e84a0 b8aeb8 dcd2cc fbf4e4')
FRILL = ramp('30102e 5c1f48 8c3a60 bc6880 e8a8a8')
LEAD = (26, 16, 34)
JEWEL = [ramp(s) for s in ('3c0f2e 74203f b23a52 ea7268 ffc0a0', '4a2220 8e4a2a d08a3c ffcc6c fff4c4', '2c1440 582a70 8c50a4 c490d8 f4e0ff', '10343c 1e6468 3ea096 94dcc4 e8fff0')]
DULL = ramp('1c1228 34203c 4c3048 6a4858 866a70')
BRASS = ramp('2c1c24 6a4630 a87840 e0b060 ffe4a0')
VINE = ramp('16282a 24483a 3c6a44 648c54 a0bc7c')
GRAPE = ramp('2a1238 56245c 8a4490 c88cc8')
R0, TURN, OPENING = 68., .60, math.radians(148)

REST = dict(shell=(20, -62), rot=0., sq=1., lit=1., crack=0, body=1., tail=84., hump=0., wave=0., neck=(-42, -26), mid=(-62, -46), head=(-72, -82), tilt=0.,
            s0=(-108., 34.), s1=(-68., 32.), feel=0., lid=0, mouth=0., fury=0, dizzy=0, lean=0., puff=0., lift=0., vine=0., door=0., mini=0)


def glass(t, cx, cy, o, R=R0):
    """Espiral de vidro: cada volta é repartida em placas que acompanham a curva; o chumbo separa tudo."""
    rot, lit, sq, lean = o['rot'], o['lit'], o['sq'], math.radians(o['lean'])
    b = -math.log(TURN) / (2 * math.pi)
    x0, x1, y0, y1 = int(cx - R - 8), int(cx + R + 8), int(cy - R - 8), int(cy + R + 8)
    inside = np.zeros_like(t.a)
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            px, py = x + t.ox, y + t.oy
            if not (0 <= px < t.w and 0 <= py < t.h):
                continue
            dx, dy = (x - cx) * sq, (y - cy) / sq
            dx, dy = dx * math.cos(-lean - rot) - dy * math.sin(-lean - rot), dx * math.sin(-lean - rot) + dy * math.cos(-lean - rot)
            r, th = math.hypot(dx, dy) + 1e-6, math.atan2(dy, dx)
            phi = (th - OPENING) % (2 * math.pi)
            if r > R * math.exp(-b * phi):
                continue
            inside[py, px] = True
            q = -math.log(r / R) / b                         # caminho andado na espiral, da boca ao centro
            n = math.floor((q - phi) / (2 * math.pi))
            s = phi + 2 * math.pi * n                        # ângulo contínuo da placa
            outer, inner = R * math.exp(-b * s), R * math.exp(-b * (s + 2 * math.pi))
            v = (outer - r) / (outer - inner)                # 0 na borda de fora, 1 na de dentro
            if r < 9:
                e = (x - cx) + (y - cy)
                c = LEAD if r > 7.6 else BRASS[4 if e < -4 else 3 if e < 3 else 2]
                t.rgb[py, px], t.a[py, px] = c, True
                continue
            mini = o['mini']
            seg = (.9, 1.26, 2.1, 3.14)[min(n, 3)] if mini else (.6, .78, 1.05, 1.57)[min(n, 3)]             # placas mais largas nas voltas de dentro
            i = math.floor(s / seg)
            f = s / seg - i
            edge = min(f, 1 - f) * seg * r
            wid = (3.2 if mini else 1.8) if n == 0 else (2.8 if mini else 1.5)
            # meia-placa: a de fora é maior, a de dentro forma uma franja de losangos
            split = .62 + .16 * (abs(f - .5) * 2)
            band = 1 if n == 0 and v >= split and not mini else 0
            lead = edge < wid or v * (outer - inner) < (4.2 if mini else 2.4) or (n == 0 and not mini and abs(v - split) * (outer - inner) < 1.4)
            sx, sy = (x - cx) / R, (y - cy) / R               # luz do alto à esquerda, na tela
            shade = .54 - .42 * sx * .8 - .62 * sy - (.55 * max(0, math.hypot(sx, sy) - .55)) + .38 * (.5 - abs(v - .42)) * (1 if n == 0 else .7)
            if lead:
                c = LEAD
            else:
                h = rnd(i, band, 5)
                pal = JEWEL[0] if h < .42 else JEWEL[1] if h < .72 else JEWEL[2] if h < .9 else JEWEL[3]
                if band:
                    pal = JEWEL[1] if h < .6 else JEWEL[0]
                if lit <= 0:
                    pal = DULL
                k = shade * 2.6 + (lit - 1) * 1.1 + (.55 if (f + v * .8) % 1 < .42 else -.1)
                if lit > 1.2:
                    k += .7 * (1 - abs(v - .4) * 1.6)
                c = pal[max(0, min(4, int(k + .35)))]
                if .16 < f < .34 and .14 < v < .4 and n == 0 and sx + sy < .1 and lit > 0:
                    c = pal[4]
            t.rgb[py, px], t.a[py, px] = c, True
    if o['crack']:
        for k in range(5):
            a = rnd(k, 3) * 6.28
            p = [(cx + math.cos(a) * 12, cy + math.sin(a) * 12)]
            for j in range(5):
                a += (rnd(k, j) - .5) * 1.4
                p.append((p[-1][0] + math.cos(a) * 9, p[-1][1] + math.sin(a) * 9))
            t.line(p, LEAD, inside)
            t.line([(u + 1, w) for u, w in p], (220, 200, 210), inside)
    t.ink(inside)
    return inside


def leaf(t, x, y, ang, s, k=0):
    """Folha de videira, de cinco pontas."""
    pts = []
    for i in range(25):
        a = i / 24 * 2 * math.pi
        r = s * (.62 + .38 * abs(math.cos(a * 2.5))) * (1 if i not in (0, 24) else .5)
        pts.append((math.cos(a) * r, math.sin(a) * r * .8))
    m = t.blob(place(pts, x, y, ang), VINE[1:], s * .7, bias=.04)
    ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    t.line([(x - ca * s * .7, y - sa * s * .7), (x + ca * s * .8, y + sa * s * .8)], VINE[1], m)


def vine(t, cx, cy, o):
    """A videira que nasceu na casca: um galho, três folhas e um cacho."""
    a0 = o['rot'] + math.radians(o['lean'])
    b = -math.log(TURN) / (2 * math.pi)

    def at(d, z):                                            # z: distância para fora da borda da casca
        r = R0 * math.exp(-b * ((math.radians(d) - OPENING) % (2 * math.pi))) + z
        return cx + math.cos(a0 + math.radians(d)) * r, cy + math.sin(a0 + math.radians(d)) * r
    sw = o['vine']
    p = [at(-118, -4), at(-100, 1), at(-78, 2), at(-52, 1), at(-30, -3)]
    t.tube(p, 2.6, 1.6, ramp('241820 4a3028 7a5236 a87c50'))
    x, y = at(-34, 0)
    for i, (dx, dy) in enumerate(((-6, 3), (1, 1), (8, 4), (-3, 9), (5, 10), (1, 16), (6, 17), (3, 23))):
        gx, gy = x + dx + sw * dy * .06, y + dy
        t.blob(place([(math.cos(e) * 4.4, math.sin(e) * 4.4) for e in np.arange(0, 6.28, .5)], gx, gy), GRAPE, 4, bias=.06)
    for d, r, an, s in ((-112, 5, -160, 11), (-90, 9, -100, 14), (-64, 8, -50, 13), (-42, 5, -10, 10)):
        lx, ly = at(d, r)
        leaf(t, lx, ly, an + sw * 4 + math.degrees(a0), s)


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    B = o['body']
    sx, sy = o['shell']
    sy += o['lift']
    ow = o['wave']
    if B > .04:
        # Pé: do rabo à frente, colado ao chão, com a borda ondulando.
        L, F0 = o['tail'] * (.3 + .7 * B), 62 * (.25 + .75 * B)
        up, dn = [], []
        for i in range(25):
            k = i / 24
            x = 14 + L - k * (L + F0 + 14)
            h = (3 + 19 * math.sin(min(1, k * 1.15 + .02) * math.pi * .62) ** 1.1) * (.55 + .45 * B) + o['hump'] * math.sin(k * math.pi)
            up.append((x, -h - 1.2 * math.sin(k * 14 - ow)))
            dn.append((x, 1.6 + 1.5 * math.sin(k * 20 - ow * 2)))
        fr = up[-1][0]
        m = t.blob(up + [(fr - 7, up[-1][1] * .8), (fr - 11, up[-1][1] * .4), (fr - 10, 0)] + dn[::-1], BODY, 13, bias=-.05)
        for i in range(2, 23):                                  # franja cor de vinho e manchas do dorso
            k = i / 24
            x, _ = up[i]
            if i % 2 == 0:
                t.line([(x, up[i][1] * .8), (x + 3, up[i][1] * .45)], BODY[3], m)
            t.line([(x - 2, -4 + 1.2 * math.sin(k * 20 - ow * 2)), (x + 2, -3)], FRILL[2 if i % 2 else 3], m)
            if i % 3 == 0:
                t.dots([(x, up[i][1] * .62), (x + 1, up[i][1] * .62), (x + 2, up[i][1] * .55)], BODY[1])
    glass(t, sx, sy, o)
    if not o['mini']:
        vine(t, sx, sy, o)
    if B > .04:
        lp = lambda p, q: tuple(a + (b - a) * B for a, b in zip(p, q))
        inn = (sx - 40, -20)
        n0, n1, hd = lp(inn, o['neck']), lp(inn, o['mid']), lp((sx - 44, -20), o['head'])
        root = (sx - 30, -19)
        # Olhos nas hastes: a de trás primeiro.
        g = max(0, B * 1.5 - .5)
        def stalk(ang, ln, far):
            if g <= 0:
                return
            a = math.radians(ang + o['tilt'])
            bx, by = hd[0] + (5 if far else -2), hd[1] - 6
            dr = (18 if o['dizzy'] else 0)
            p1 = (bx + math.cos(a) * ln * .55 * g, by + math.sin(a) * ln * .55 * g)
            p2 = (bx + math.cos(a) * ln * g + (-4 if not far else 4) * (0 if o['dizzy'] else 1), by + math.sin(a) * ln * g + dr * g)
            p1, p2 = (p1[0], min(p1[1], -6)), (p2[0], min(p2[1], -7))   # o olho pousa no chão, não passa dele
            t.tube([(bx, by), p1, p2], 4.2, 2.6, BODY[:5] if far else BODY[1:])
            big = 9 if o['mini'] else 6
            e = [(math.cos(q) * big, math.sin(q) * big) for q in np.arange(0, 6.28, .4)]
            if o['lid']:
                m = t.blob(place(e, *p2), BODY[1:6], 6)
                t.line([(p2[0] - 5, p2[1] + 1), (p2[0] + 4, p2[1] + 1)], BODY[0], m)
            else:
                hot = ramp('8a1c30 e04848 ff9c70 fff0c0') if o['fury'] else ramp('9a5a24 e8a83c ffdc7c fffbe0')
                m = t.blob(place(e, *p2), hot, 6, bias=.12)
                if o['dizzy']:
                    t.line([(p2[0] - 3, p2[1] - 3), (p2[0] + 3, p2[1] + 3)], LEAD, m)
                    t.line([(p2[0] + 3, p2[1] - 3), (p2[0] - 3, p2[1] + 3)], LEAD, m)
                else:
                    k = big / 6
                    t.flat([(p2[0] - 5 * k, p2[1] - 3 * k), (p2[0] - 2 * k, p2[1] - 3 * k), (p2[0] - 2 * k, p2[1] + 4 * k), (p2[0] - 5 * k, p2[1] + 4 * k)], LEAD)
        stalk(*o['s1'], True)
        # Pescoço grosso que sai da boca da casca e afina na cabeça.
        th = 19 * (.55 + .45 * B) + o['puff'] * 5
        t.tube([root, n0, n1, (hd[0] + 6, hd[1] + 6)], th, 11.5 + o['puff'] * 4, BODY, bias=.0)
        p = spline([root, n0, n1, (hd[0] + 6, hd[1] + 6)], 8, False)
        for i in range(5, len(p) - 4, 3):                        # sulcos do pescoço
            q = p[i]
            t.dots([(q[0] + 5, q[1] + 1), (q[0] + 6, q[1] + 2), (q[0] + 7, q[1] + 2), (q[0] - 1, q[1] - 5), (q[0], q[1] - 5)], BODY[2])
        # Manto: gola de babados cor de vinho na boca da casca.
        for i in range(8):
            a = math.radians(118 + i * 17)
            rr = 25 + 3 * math.sin(i * 2.1 + ow)
            t.blob(place([(math.cos(e) * 8, math.sin(e) * 6) for e in np.arange(0, 6.28, .4)], sx - 24 + math.cos(a) * rr * .72, -24 + math.sin(a) * rr * .8, math.degrees(a)), FRILL, 6, bias=.02)
        # Cabeça: focinho baixo, sobrancelha dura e boca com a língua de lixa.
        a = o['tilt']
        hp = [(-27, 4), (-22, -4), (-10, -10), (0, -14), (12, -9), (16, 4), (8, 13), (-8, 13), (-21, 11)]
        m = t.blob(place(spline(hp, 5), hd[0], hd[1], a), BODY, 10, bias=.05)
        c = t.blob(place(spline([(-21, -4), (-10, -10), (0, -14), (12, -9), (13, -4), (2, -7), (-9, -4)], 5), hd[0], hd[1], a), FRILL, 5, bias=.02, ink=None)
        q = lambda x, y: tuple(place([(x, y)], hd[0], hd[1], a)[0])
        op = o['mouth']
        if op > .1:
            t.flat(place(spline([(-27, 4), (-14, 1), (-3, 5), (-7, 8 + 8 * op), (-21, 7 + 8 * op)], 5), hd[0], hd[1], a), (60, 14, 40), INK)
            for i in range(4):
                x = -22 + i * 5
                t.flat([q(x - 2, 3), q(x + 2, 3), q(x, 8 + (i == 0) * 3)], (255, 240, 214))
            t.flat(place([(-18, 8 + 4 * op), (-8, 6 + 4 * op), (-9, 9 + 5 * op), (-17, 9 + 6 * op)], hd[0], hd[1], a), FRILL[3])
        else:
            t.line([q(-25, 6), q(-14, 8), q(-5, 4)], BODY[0], m)
            t.line([q(-24, 7), q(-14, 9), q(-6, 6)], BODY[2], m)
        for i, (fx, L2) in enumerate(((-20, 12), (-12, 10))):     # antenas curtas de baixo
            f = math.radians(150 - i * 24 + o['feel'] * 8 + a)
            bx, by = q(fx, 7)
            t.tube([(bx, by), (bx + math.cos(f) * L2 * .6, by + math.sin(f) * L2 * .6), (bx + math.cos(f) * L2, by + math.sin(f) * L2 + 2)], 3, 1.8, BODY[1:])
        stalk(*o['s0'], False)
    if o['door'] > 0:                                            # opérculo: tampa de latão que fecha a casca
        a = OPENING + o['rot'] + math.radians(o['lean'])
        x, y, k = sx + math.cos(a) * 50, sy + math.sin(a) * 50, o['door']
        m = t.blob(place([(math.cos(e) * 17 * k, math.sin(e) * 13 * k) for e in np.arange(0, 6.28, .3)], x, y, 58 + math.degrees(o['rot']) + o['lean']), BRASS, 8, bias=-.02)
        for r in (.68, .36):
            t.line(place([(math.cos(e) * 17 * k * r, math.sin(e) * 13 * k * r) for e in np.arange(0, 6.4, .3)], x, y, 58 + math.degrees(o['rot']) + o['lean']), BRASS[1], m)
    return t.image()


SCALE, MINI = .56, .34


def fundo(rot, lean=0.):
    """Altura do centro para a casca, girada, encostar no chão: ela não é redonda, então o centro sobe e desce."""
    b, a = -math.log(TURN) / (2 * math.pi), rot + math.radians(lean)
    return -max(R0 * math.exp(-b * f) * math.sin(OPENING + f + a) for f in np.arange(0, 6.28, .05)) - 1


def mix(a, b, k):
    A, B, out = {**REST, **a}, {**REST, **b}, {}
    for key, v in A.items():
        w = B[key]
        out[key] = tuple(p + (q - p) * k for p, q in zip(v, w)) if isinstance(v, tuple) else (w if k > .5 else v) if key in ('fury', 'dizzy', 'lid', 'crack', 'mini') else v + (w - v) * k
    return out


def tween(*ks):
    return [mix(a, b, k) for a, b, n in ks for k in ((i + 1) / n for i in range(n))]


def turn(o, **d):
    o = {**REST, **o}
    return {**o, **{k: tuple(p + q for p, q in zip(o[k], v)) if isinstance(v, tuple) else o[k] + v for k, v in d.items()}}


def casca(rot=0., lean=0., **k):
    """Só a casca, fechada, no ponto do chão em que ela se apoia."""
    return dict(body=0., door=1., rot=rot, lean=lean, shell=(4, fundo(rot, lean)), **k)


SHUT = casca()
PEEK = dict(body=.45, shell=(12, -61), lid=1)
REAR = dict(neck=(-34, -34), mid=(-40, -62), head=(-46, -96), tilt=16., puff=1., s0=(-96., 30.), s1=(-56., 28.), shell=(22, -61))
SPIT = dict(neck=(-52, -24), mid=(-80, -36), head=(-102, -56), tilt=-12., mouth=1., puff=.2, s0=(-58., 32.), s1=(-36., 30.), shell=(16, -61))
HIGH = dict(neck=(-38, -34), mid=(-52, -66), head=(-60, -106), tilt=6., lit=1.9, shell=(20, -65), hump=3., s0=(-116., 36.), s1=(-62., 36.))
DIZZY = dict(lit=.45, dizzy=1, lean=16., shell=(24, -58), neck=(-46, -14), mid=(-66, -14), head=(-90, -13), s0=(-150., 24.), s1=(-100., 24.), feel=1.)
DEAD = dict(DIZZY, lit=0., crack=1, lid=1, dizzy=0, lean=30., shell=(28, -54), body=.86, neck=(-44, -11), mid=(-62, -10), head=(-84, -9), s0=(172., 22.), s1=(196., 20.))
FURY = dict(fury=1, mouth=.55, lit=1.35, neck=(-48, -27), mid=(-68, -45), head=(-84, -76), tilt=-6.)


def sway(n, base=None, amp=1.):
    """Respiração: o pescoço balança, as hastes vêm atrás e a casca sobe e desce um nada."""
    B, out = {**REST, **(base or {})}, []
    for i in range(n):
        a = i / n * 2 * math.pi
        s, c = math.sin(a), math.cos(a)
        out.append(turn(B, neck=(1.2 * amp * s, .8 * c), mid=(2.2 * amp * math.sin(a - .3), 1.4 * c), head=(3.4 * amp * math.sin(a - .6), 2 * math.cos(a - .5)), tilt=3 * amp * math.sin(a - .9),
                        s0=(7 * amp * math.sin(a - 1.3), 1.4 * c), s1=(7 * amp * math.sin(a - 1.9), -1.4 * c), shell=(.4 * s, .8 * math.sin(a - .4)), lean=.9 * amp * math.sin(a - .4), vine=math.sin(a - 1), feel=math.sin(2 * a), lit=.12 * s, wave=a))
    return out


def clips():
    c = {}
    c['sleep'] = [casca(lit=.72 + .2 * math.sin(i / 8 * 6.283), vine=.5 * math.sin(i / 8 * 6.283)) for i in range(8)]
    c['wake'] = [casca(rot=r, lit=l) for r, l in ((.05, 1.), (-.07, 1.2), (.08, 1.4), (-.04, 1.5))] + tween((SHUT, PEEK, 2), (PEEK, dict(HIGH, mouth=1.), 3), (dict(HIGH, mouth=1.), {}, 3))
    c['idle'] = sway(10)
    c['fury'] = sway(8, FURY, 1.5)
    c['walk'] = [turn(REST, wave=2 * i / 8 * 2 * math.pi, hump=2.2 + 2.2 * math.sin(i / 8 * 6.283), neck=(-3 * math.sin(i / 8 * 6.283), 0), mid=(-4 * math.sin(i / 8 * 6.283 - .3), 1), head=(-6 * math.sin(i / 8 * 6.283 - .5), 3), s0=(6 * math.sin(i / 8 * 6.283 - 1), 0), s1=(6 * math.sin(i / 8 * 6.283 - 1.5), 0), shell=(0, 1.5 * math.sin(i / 8 * 6.283)), lean=2 * math.sin(i / 8 * 6.283)) for i in range(8)]
    c['tuck'] = tween((REST, PEEK, 2), (PEEK, SHUT, 3))
    c['roll'] = [casca(rot=-i / 12 * 2 * math.pi, lit=1.35) for i in range(12)]
    c['unroll'] = tween((SHUT, PEEK, 2), (PEEK, {}, 4))
    c['rear'] = tween((REST, REAR, 4))
    c['spit'] = tween((REAR, SPIT, 2)) + [turn(SPIT, head=(-2, 1), mouth=-.2)]
    c['back'] = tween((SPIT, REST, 4))
    c['cast'] = tween((REST, dict(neck=(-46, -20), mid=(-62, -34), head=(-74, -56), lit=.6), 2), (dict(neck=(-46, -20), mid=(-62, -34), head=(-74, -56), lit=.6), HIGH, 3))
    c['casting'] = sway(8, HIGH, 1.1)
    c['release'] = tween((HIGH, dict(HIGH, lit=2.6, mouth=1., head=(-54, -112), tilt=18.), 2), (dict(HIGH, lit=2.6, mouth=1., head=(-54, -112), tilt=18.), dict(HIGH, lit=2.3, mouth=1., head=(-70, -100), tilt=-8.), 2)) + tween((dict(HIGH, lit=2.3, mouth=1., head=(-70, -100), tilt=-8.), HIGH, 2))
    c['shut'] = [casca(rot=.02 * math.sin(i * 2.1), lit=1.1 + .5 * math.sin(i / 6 * 6.283)) for i in range(6)]
    c['open'] = tween((dict(SHUT, lit=2.4), dict(PEEK, lit=2.4, lid=0), 2), (dict(PEEK, lit=2.4, lid=0), dict(HIGH, mouth=1.), 2), (dict(HIGH, mouth=1.), REST, 2))
    c['stagger'] = [turn(d, lit=-.1 * (i % 2)) for i, d in enumerate(sway(6, DIZZY, 1.3))]
    c['hurt'] = [turn(REST, neck=(9, 3), mid=(14, 6), head=(22, 10), tilt=20., lean=5., shell=(3, 0), s0=(26., -6.), s1=(26., -6.), lit=.5) | dict(lid=1)]
    c['dying'] = tween((dict(c['hurt'][0], lid=1), DIZZY, 3), (DIZZY, DEAD, 5))
    return c


def clips_mini():
    m = lambda L: [{**o, 'mini': 1} for o in L]
    c = {}
    B = dict(neck=(-40, -26), mid=(-54, -42), head=(-62, -70))
    c['idle'] = m(sway(8, B, 1.3))
    c['walk'] = m([{**o, 'head': (o['head'][0] + 10, o['head'][1] + 12), 'mid': (o['mid'][0] + 8, o['mid'][1] + 4)} for o in clips()['walk']])
    c['windup'] = m(tween((B, PEEK, 2), (PEEK, SHUT, 3)))
    c['lunge'] = m([casca(rot=-i / 12 * 2 * math.pi, lit=1.3) for i in range(12)])
    c['recover'] = m([SHUT, SHUT] + tween((SHUT, PEEK, 2), (PEEK, B, 3)))
    c['stagger'] = m([turn(B, neck=(9, 3), mid=(12, 6), head=(18, 10), tilt=20. + d, lean=6. + d * .5) | dict(lid=1) for d in (0, 6)])
    c['dying'] = m(tween((B, DIZZY, 2), (DIZZY, DEAD, 4)))
    return c


def quadro(o):
    im = kit.menor(draw(o), MINI if o.get('mini') else SCALE)
    return im.transpose(Image.FLIP_LEFT_RIGHT) if o.get('mini') else im      # os monstros comuns olham para a direita


def folha(path, c, cols, s, vira=False):
    from concurrent.futures import ProcessPoolExecutor
    poses = [o for k in c for o in c[k]]
    with ProcessPoolExecutor(6) as ex:
        ims = list(ex.map(quadro, poses, chunksize=4))
    a = np.stack([np.asarray(i)[..., 3] for i in ims]).max(0) > 0
    ys, xs = np.nonzero(a.any(1))[0], np.nonzero(a.any(0))[0]
    x0, x1, y0, y1 = xs[0], xs[-1] + 1, ys[0], ys[-1] + 1
    w, h = int(x1 - x0), int(y1 - y0)
    S = Image.new('RGBA', (cols * w, -(-len(ims) // cols) * h))
    for i, im in enumerate(ims):
        S.paste(im.crop((x0, y0, x1, y1)), (i % cols * w, i // cols * h))
    q = S.convert('RGB').quantize(250, dither=0)
    out = Image.fromarray(np.where(np.asarray(S)[..., 3] > 0, np.asarray(q) + 1, 0).astype(np.uint8), 'P')
    out.putpalette([0, 0, 0] + q.getpalette()[:750])
    out.save(path, transparency=0, optimize=True)
    i, table = 0, {}
    for k in c:
        table[k] = [i, len(c[k])]
        i += len(c[k])
    print(len(ims), 'quadros', os.path.getsize(path) // 1024, 'KB', dict(w=w, h=h, cols=cols, ax=(round(W * s) - round(AX * s) if vira else round(AX * s)) - int(x0), ay=round(AY * s) - int(y0), clips=table))


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, '../../dist/isometrico/assets')
    folha(os.path.join(out, 'caracol.png'), clips(), 12, SCALE)
    folha(os.path.join(out, 'caramujo.png'), clips_mini(), 12, MINI, True)

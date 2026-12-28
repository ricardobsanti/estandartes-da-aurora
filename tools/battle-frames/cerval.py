# Cerval das Cachoeiras: o espírito da floresta. O mesmo cervo de madeira clara, galhada de copa e coração de água,
# repintado com o kit. Fases: copa verde, galhada de tempestade (água e gelo), última chuva (outono dourado).
# Olha para a direita; anda, empina, carrega a galhada, dispara a chuva e se deita quando é vencido.
import math, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from pintura import *
import ermitao as kit
import ceifeira as base
import regente as reg

W, H, AX, AY = 390, 372, 184, 338
SCALE = .4
FASE = [
    dict(pele=ramp('241c24 4a3c3a 7a6650 a8926e d0bc92 f2e6c2'), copa=ramp('10262a 1e4640 326a56 549270 8cc090 d4eeb4'), crina=ramp('16282a 28483a 446a48 6e9458 a8c078 e0eaaa'),
         luz=ramp('0e4a54 1c96a0 5ce0d4 c0fff0 ffffff')),
    dict(pele=ramp('1c1e2e 3a4256 5e6c80 8c9cac bccad0 eef6f4'), copa=ramp('0e1c3a 1c3a68 2e669c 54a0cc 9cd8ec eafcff'), crina=ramp('101e38 1e3c60 34648c 5c96b8 a0d0e0 ecfcff'),
         luz=ramp('0c3a7c 1e7cd0 58c4ff bceeff ffffff')),
    dict(pele=ramp('281a20 503430 80563e b0824e dcb478 fbe8b4'), copa=ramp('30141c 642420 a04628 d47c34 f4b854 ffeca4'), crina=ramp('2c161c 5a2a22 905028 c4843a eabc62 fff0b0'),
         luz=ramp('7a3410 d07c1c ffc048 fff0a0 ffffff')),
]
HORN = ramp('20181e 46342e 725642 a07e5a cca87a f0d8a8')
REST = dict(n=0, ch=(38, -88), hp=(-42, -86), pitch=0., neck=(62, -136), head=(78, -160), tilt=8., jaw=0., eye=1, lit=1., wind=0., glow=0.,
            f0=(44, 0), f1=(30, -5), b0=(-50, 0), b1=(-34, -6), tail=0., bloom=1., lie=0., horn=1., wilt=0.)


def tone(T, k):
    return [tuple(int(v * k) for v in c) for c in T]


def ik(a, b, l1, l2, s):
    dx, dy = b[0] - a[0], b[1] - a[1]
    d = min(l1 + l2 - .5, max(abs(l1 - l2) + 1, math.hypot(dx, dy)))
    g = math.atan2(dy, dx)
    q = g + s * math.acos(max(-1, min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))))
    return (a[0] + math.cos(q) * l1, a[1] + math.sin(q) * l1)


def raiz(t, pts, r0, r1, T, seed):
    """Membro de madeira: massa com veios e uma raiz enrolada por fora."""
    m = t.tube(pts, r0, r1, T, bias=.02)
    p = spline(pts, 8, False)
    d = np.gradient(p, axis=0)
    n = np.stack([-d[:, 1], d[:, 0]], 1) / (np.hypot(d[:, 0], d[:, 1])[:, None] + 1e-6)
    r = np.linspace(r0, r1, len(p))[:, None]
    for k, c in ((-.45, 4), (0., 1), (.5, 1)):
        t.line((p + n * r * k)[2:-2], T[c], m)
    j = p + n * r * np.linspace(.8, -.8, len(p))[:, None]
    t.line(j + (0, 1), T[0], m)
    t.line(j, T[-1], m)
    return m


def manto(t, x, y, w, h, a, T, seed, wind):
    """Almofada de musgo com franja em pontas largas, que balança de leve."""
    P = lambda q: place(q, x, y, a)
    pts = [(-w, 1), (-w * .6, -5), (0, -7), (w * .6, -5), (w, 1)]
    for i in range(7):
        u = 1 - i / 6
        pts.append((-w + 2 * w * u + (2.4 * math.sin(wind - seed - i) if i % 2 else 0), (h * (.65 + .5 * rnd(seed, i))) if i % 2 else 4))
    m = t.blob(P(pts), T, 6, bias=.05)
    for i in range(3):
        u = (i - 1) * w * .5
        t.line(P([(u, -2), (u + 1, h * .45)]), T[1], m)
        t.line(P([(u - 2, -4), (u - 2, h * .2)]), T[5], m)


def fore(t, a, b, T, p, o):
    """Pata da frente: ombro, joelho para a frente, canela fina e casco."""
    w = (b[0] - 1, b[1] - 9)
    k = ik(a, w, 36, 33, -1)
    raiz(t, [a, ((a[0] * .5 + k[0] * .5) + 1, a[1] * .5 + k[1] * .5), k], 15, 6.6, T, 1)
    t.tube([k, ((k[0] + w[0]) / 2 + .5, (k[1] + w[1]) / 2), w], 5.6, 4.2, T, bias=.03)
    t.line([(k[0] + 1, k[1] + 3), (w[0] + 1, w[1] - 2)], T[1])
    t.blob([(k[0] + math.cos(v) * 6.8, k[1] + math.sin(v) * 6.8) for v in np.arange(0, 6.28, .6)], T, 5, bias=.06)
    t.line([(k[0] - 3, k[1] + 2), (k[0] + 3, k[1] + 3)], T[1])
    hoof(t, w, b, T, p)


def hind(t, a, b, T, p, o):
    """Pata de trás: coxa larga, joelho para a frente, jarrete para trás."""
    w = (b[0] - 1, b[1] - 9)
    hock = (w[0] - 9 + (a[0] - w[0]) * .12, w[1] - 27)
    k = ik(a, hock, 34, 32, -1)
    t.blob(spline([(a[0] - 20, a[1] - 14), (a[0] + 8, a[1] - 17), (a[0] + 21, a[1] + 4), (k[0] + 9, k[1] - 2), (k[0], k[1] + 9), (k[0] - 11, k[1] + 1), (a[0] - 20, a[1] + 9)], 5), T, 14, bias=.02)
    for u, c in ((-.5, 4), (-.1, 1), (.35, 1), (.6, 2)):
        q = spline([(a[0] + u * 24, a[1] - 9), ((a[0] + k[0]) / 2 + u * 22, (a[1] + k[1]) / 2), (k[0] + u * 9, k[1])], 6, False)
        for d in ((0, 0), (1, 0), (0, 1)):
            t.line(q + d, T[c], t.a)
    t.tube([k, ((k[0] + hock[0]) / 2 - 1, (k[1] + hock[1]) / 2 + 1), hock], 8.4, 5.4, T, bias=.02)
    t.tube([hock, ((hock[0] + w[0]) / 2, (hock[1] + w[1]) / 2), w], 5.2, 4.2, T, bias=.03)
    t.line([(hock[0] + 1, hock[1] + 3), (w[0] + 1, w[1] - 2)], T[1])
    hoof(t, w, b, T, p)


def hoof(t, w, b, T, p):
    t.blob([(w[0] - 4, w[1] - 3), (w[0] + 4, w[1] - 3), (w[0] + 5, w[1] + 3), (w[0] - 5, w[1] + 3)], p['crina'][1:], 3)
    t.flat([(b[0] - 5, b[1] - 6), (b[0] + 4, b[1] - 6), (b[0] + 7, b[1]), (b[0] - 5, b[1])], p['pele'][1], INK)
    t.line([(b[0] - 3, b[1] - 5), (b[0] + 3, b[1] - 5)], p['pele'][3])


def tuft(t, x, y, a, L, T, seed, w, n=5, wd=5.):
    """Madeixa de musgo: mechas que afinam, penduradas."""
    for i in range(n):
        d = math.radians(a + (i - (n - 1) / 2) * 13 + 5 * math.sin(w - i * .7 - seed))
        l = L * (.7 + .45 * rnd(seed, i))
        q = [(x + (i - (n - 1) / 2) * 3.4, y), (x + (i - (n - 1) / 2) * 3.4 + math.cos(d) * l * .5, y + math.sin(d) * l * .5), (x + (i - (n - 1) / 2) * 3.4 + math.cos(d + .25) * l, y + math.sin(d + .25) * l)]
        t.tube(q, wd, 1., T, bias=.05)


def antler(t, x, y, a, far, p, o):
    n = o['n']
    T = tone(HORN if n != 1 else p['pele'], .72)[:5] if far else (HORN if n != 1 else p['pele'])
    s = o['horn']
    P = lambda q: place([(u * s, v * s) for u, v in q], x, y, a)
    w = o['wind']
    main = P([(0, 0), (-10, -20), (-14, -44), (-4, -68), (12, -86)])
    tines = [P([(-8, -16), (10, -26), (28, -28), (38, -42)]), P([(-14, -40), (4, -50), (24, -52), (36, -66)]), P([(-13, -44), (-32, -52), (-46, -68), (-46, -84)]), P([(-6, -66), (-20, -80), (-20, -98)]), P([(-32, -53), (-50, -52), (-62, -62)])]
    for q in tines[::-1]:
        t.tube(q, 4.8, 1.5, T, bias=.03)
    t.tube(main, 7.4, 2., T, bias=.03)
    ends = [(main[4], -60), (tines[0][3], -40), (tines[1][3], -50), (tines[2][3], -100), (tines[3][2], -84), (tines[4][2], -150)]
    C = p['copa'][:5] if far else p['copa']
    k = o['bloom']
    if n == 1:                                                # galhada de água: gotas e lâminas de gelo
        for i, (e, d) in enumerate(ends):
            v = math.radians(d + a)
            L = (22 if i % 2 else 17) * k
            t.flat([(e[0] - math.sin(v) * 4.4, e[1] + math.cos(v) * 4.4), (e[0] + math.cos(v) * L, e[1] + math.sin(v) * L), (e[0] + math.sin(v) * 4.4, e[1] - math.cos(v) * 4.4)], C[3], INK)
            t.line([(e[0], e[1]), (e[0] + math.cos(v) * (L - 3), e[1] + math.sin(v) * (L - 3))], C[-1])
        for i, (q, u) in enumerate(((main[2], 1), (main[3], .6), (tines[1][1], 1.1), (tines[2][1], .9), (tines[0][1], .8))):
            f = (w / 6.283 + i * .29) % 1                      # fio d'água que escorre dos galhos
            L = 22 * u
            for j in range(int(L)):
                if (j / L - f) % 1 < .62:
                    t.set(q[0] + math.sin(j * .3 + i) * 1.2, q[1] + j, C[4 if (j + i) % 5 else 5 if not far else 4])
                    t.set(q[0] + 1 + math.sin(j * .3 + i) * 1.2, q[1] + j, C[3])
        for e in (main[3], main[1], tines[2][1]):
            t.line([(e[0] - 1, e[1] - 4), (e[0] + 2, e[1]), (e[0] - 1, e[1] + 4)], p['luz'][2 if o['lit'] > .3 else 0])
        return
    for i, (e, d) in enumerate(ends):                          # tufos de folha na ponta e no meio dos galhos
        for j, u in enumerate((-46, 4, 50)):
            reg.leaf(t, e[0], e[1], d + a + u + 5 * math.sin(w - i * .8 - j) + o['wilt'] * 40, (17 if j == 1 else 13) * k, 6.2 * k, C, rib=False)
    for i, (e, d) in enumerate(((main[2], 170), (main[3], -10), (tines[0][2], -80), (tines[1][2], -100), (tines[2][1], -90), (main[1], 160), (tines[2][2], -10), (tines[1][1], 80))):
        for u in (-24, 26):
            reg.leaf(t, e[0], e[1], d + a + u + 4 * math.sin(w - i), 12 * k, 5 * k, C, rib=False)
    if not far or n == 2:
        for i, e in enumerate((main[2], tines[0][2], tines[2][1], tines[1][2])):       # cipós que pendem
            L = (24, 18, 28, 20)[i]
            for j in range(L):
                x0 = e[0] + 2.4 * math.sin(w - j * .12 - i) * j / L
                t.set(x0, e[1] + j, C[2 if j % 4 else 4])
                if j % 6 == 3:
                    t.set(x0 + 1, e[1] + j, C[4])
                    t.set(x0 - 1, e[1] + j + 1, C[3])
            if n == 2:
                t.flat([(e[0] - 3, e[1] + L), (e[0], e[1] + L - 4), (e[0] + 3, e[1] + L), (e[0], e[1] + L + 5)], p['luz'][3 if o['lit'] > .3 else 0], p['luz'][1])


def head(t, p, o):
    x, y = o['head']
    P = lambda q: place([(u * 1.14, v * 1.18) for u, v in q], x, y, o['tilt'])
    T = p['pele']
    hb = P([(-5, -11)])[0]
    antler(t, *(hb + (5, 2)), o['tilt'] * .8 + 13, True, p, o)
    t.blob(spline(P([(-8, -9), (-26, -16), (-32, -12), (-24, -5), (-10, -3)]), 4), tone(T, .75)[:5], 4)
    m = t.blob(spline(P([(-15, -6), (-6, -13), (7, -10), (20, -1), (34, 6), (36, 12), (30, 16), (14, 13), (0, 12), (-12, 8)]), 5), T, 9, bias=.04)
    if o['jaw'] > .1:
        t.blob(P([(6, 11), (28, 15), (25, 19 + 6 * o['jaw']), (8, 16 + 3 * o['jaw'])]), T[:5], 4)
        t.flat(P([(16, 13), (31, 14), (27, 17 + 3 * o['jaw'])]), (30, 14, 24))
    t.line(P([(16, 12), (26, 14), (33, 13)]), T[1], m)
    t.flat(P([(30, 5), (36, 8), (35, 12), (30, 9)]), T[0])                 # focinho
    t.line(P([(-4, -11), (8, -8), (22, 1), (32, 6)]), T[5], m)             # luz no perfil
    for q in ([(-10, 6), (0, 3), (12, 7)], [(-12, 0), (-4, 6)]):           # veios
        t.line(P(q), T[2], m)
    e = P([(6, -2)])[0]                                                    # olho amendoado e aceso
    if o['eye'] and o['lit'] > .3:
        t.flat(P([(0, -3), (6, -7), (12, -2), (7, 2)]), T[0])
        t.flat(P([(2, -3), (6, -6), (10, -2), (6, 0)]), p['luz'][2])
        t.dots([(e[0] - 1, e[1] - 1), (e[0], e[1] - 1)], p['luz'][4])
    else:
        t.line(P([(1, -3), (6, 0), (11, -2)]), T[0], m)
    for i in range(3):                                                     # marcas de luz na testa
        c = P([(-3 + i * 5, -8 + i * 1.6)])[0]
        t.set(*c, p['luz'][2 if o['lit'] > .3 else 0])
    antler(t, *hb, o['tilt'] * .8 - 7, False, p, o)
    t.blob(spline(P([(-6, -8), (-20, -20), (-29, -20), (-24, -10), (-10, -2)]), 4), T, 4, bias=.05)      # orelha
    t.line(P([(-10, -6), (-22, -15)]), T[1])
    j = P([(8, 15)])[0]
    tuft(t, j[0] - 6, j[1] - 2, 96, 17, p['crina'], 9, o['wind'], 4, 3.6)   # barbicha


def draw(o):
    o = {**REST, **o}
    n = o['n']
    p = FASE[n]
    if o['lit'] < .3:
        gris = lambda T: [tuple(int(v * .6 + sum(c) / 3 * .3) for v in c) for c in T]
        p = {**p, 'copa': gris(p['copa']), 'crina': gris(p['crina'])}
    T = p['pele']
    F = tone(T, .68)[:5]
    t = Tela(W, H, AX, AY)
    ch, hp, w = o['ch'], o['hp'], o['wind']
    # Rabo de cipó.
    b = (hp[0] - 20, hp[1] - 10)
    tuft(t, *b, 140 - 34 * o['tail'] + 6 * math.sin(w), 32, p['crina'], 4, w, 5, 4.6)
    fore(t, (ch[0] - 2, ch[1] + 14), o['f1'], F, {**p, 'crina': tone(p['crina'], .7)}, o)
    hind(t, (hp[0] + 6, hp[1] + 8), o['b1'], F, {**p, 'crina': tone(p['crina'], .7)}, o)
    # Pescoço e corpo: uma peça só, com dorso, cernelha e barriga funda.
    nk, hd = o['neck'], o['head']
    dx, dy = ch[0] - hp[0], ch[1] - hp[1]
    a = math.degrees(math.atan2(dy, dx))
    L = math.hypot(dx, dy) / 80
    B = lambda q: place([(u * L, v) for u, v in q], hp[0], hp[1], a)
    m = t.blob(spline(B([(-27, 2), (-23, -20), (0, -28), (30, -23), (58, -26), (84, -32), (106, -18), (111, 10), (97, 33), (68, 33), (38, 23), (12, 24), (-13, 23)]), 6), T, 19, bias=.0)
    # Fibras da madeira: curvas longas do ombro à garupa.
    for q, c in (([(-16, -10), (8, -16), (34, -10), (60, -14)], 4), ([(-18, 0), (6, -8), (30, -2), (54, -5)], 2), ([(-14, 9), (10, 2), (34, 6), (60, 6)], 1), ([(20, 12), (44, 12), (66, 18)], 1), ([(70, -20), (80, -4), (76, 16)], 1), ([(84, -20), (94, -4), (90, 16)], 4), ([(-4, -20), (-10, -4), (-4, 12)], 1), ([(36, -14), (42, 0), (38, 12)], 1)):
        t.line(spline(B(q), 6, False), T[c], m)
    for i, q in enumerate(([(-16, -14), (4, -4), (24, 8), (46, 20)], [(12, -20), (28, -6), (48, 2), (70, 22)], [(38, -22), (52, -8), (66, 4), (80, 26)], [(8, 18), (30, 10), (52, -6), (74, -22)])):   # raízes que cruzam o corpo
        t.tube(B(q), 4.6, 2.6, T[1:] if i % 2 else T, bias=-.02)
    neck = [(ch[0] - 27, ch[1] - 22), (nk[0] - 19, nk[1] + 2), (hd[0] - 16, hd[1] - 7), (hd[0] + 4, hd[1] + 10), (nk[0] + 17, nk[1] + 18), (ch[0] + 30, ch[1] + 2), (ch[0] + 4, ch[1] + 20)]
    m = t.blob(spline(neck, 6), T, 14, bias=.02)
    for k, c in ((.2, 4), (.45, 1), (.7, 2)):
        q = [((ch[0] - 14) * (1 - k) + (ch[0] + 20) * k, ch[1] - 6), ((nk[0] - 12) * (1 - k) + (nk[0] + 10) * k, nk[1] + 6), ((hd[0] - 12) * (1 - k) + (hd[0] + 2) * k, hd[1] + 2)]
        t.line(spline(q, 7, False), T[c], m)
        t.line(spline(q, 7, False) + (1, 0), T[c], m)
    hind(t, (hp[0] - 2, hp[1] + 6), o['b0'], T, p, o)
    fore(t, (ch[0] + 8, ch[1] + 12), o['f0'], T, p, o)
    # O coração de água entre as costelas do peito.
    c = (ch[0] + 14, ch[1] - 3)
    r = 1.22 + .28 * o['glow'] + .05 * math.sin(w)
    on = o['lit'] > .3
    U = p['luz'] if on else [T[0], T[1], T[1], T[2], T[2]]
    hole = [(c[0] - 11 * r, c[1] + 1), (c[0] - 5 * r, c[1] - 15 * r), (c[0] + 7 * r, c[1] - 14 * r), (c[0] + 12 * r, c[1]), (c[0] + 5 * r, c[1] + 16 * r), (c[0] - 5 * r, c[1] + 14 * r)]
    t.flat(hole, U[0], INK)
    for s, i in ((.78, 1), (.55, 2), (.32, 3)):
        t.flat([(c[0] + (x - c[0]) * s, c[1] + (y - c[1]) * s) for x, y in hole], U[i])
    t.flat([(c[0] - 2, c[1]), (c[0], c[1] - 4), (c[0] + 2, c[1]), (c[0], c[1] + 3)], U[4])
    for q in ([(-13, -8), (-2, -5), (3, -17)], [(-13, 6), (0, 4), (12, 9)], [(8, -15), (6, -3), (14, 4)]):   # ripas por cima
        t.tube([(c[0] + x * 1.1, c[1] + y * 1.1) for x, y in q], 2.4, 1.4, T[1:], bias=.05)
    # Manto de musgo no dorso e crina no pescoço.
    G = p['crina']
    for i, (u, v, l, wd) in enumerate(((-16, -20, 16, 15), (4, -26, 20, 16), (26, -23, 16, 16), (48, -24, 20, 16), (70, -28, 26, 17))):
        q = B([(u, v + 3)])[0]
        manto(t, *q, wd, l, a + (-14 if i == 0 else 0), G, 20 + i, w)
        if i % 2 or n:
            for d in (-34, 6, 40):
                reg.leaf(t, q[0], q[1] - 4, -92 + a + d + 4 * math.sin(w - i), 15, 5.6, p['copa'], rib=False)
    for i in range(5):                                         # crina: camadas de baixo para cima
        k = i / 4
        x = (ch[0] - 20) * (1 - k) + (hd[0] - 15) * k - 8 * math.sin(k * math.pi)
        y = (ch[1] - 26) * (1 - k) + (hd[1] - 5) * k + 2
        manto(t, x, y, 13 - 3 * k, 21 - 5 * k, -58 + 10 * k + 3 * math.sin(w - i * .6), G, 40 + i, w)
    manto(t, nk[0] + 9, nk[1] + 5, 9, 15, 6 + 3 * math.sin(w - 1), G, 62, w)
    if n == 2 and on:                                           # flores de luz no manto
        for i, u in enumerate((0, 24, 48, 70)):
            q = B([(u, -22)])[0]
            reg.blossom(t, q[0], q[1], 7.5, {**p, 'flor': p['copa'][2:], 'lit': p['luz']}, dict(bloom=o['bloom'], lit=1.), i, i * 30)
    head(t, p, o)
    return t.image()


CUT = ('eye', 'n')
mix = lambda a, b, k, ease=True: {q: ({**REST, **b}[q] if k > .5 else v) if q in CUT else reg.mixv(v, {**REST, **b}[q], k * k * (3 - 2 * k) if ease else k) for q, v in {**REST, **a}.items()}


def tween(*ks):
    return [mix(a, b, k) for a, b, n in ks for k in ((i + 1) / n for i in range(n))]


def add(o, **d):
    o = {**REST, **o}
    return {**o, **{k: reg.addv(o[k], v) for k, v in d.items()}}


AIM = dict(ch=(40, -78), hp=(-42, -84), neck=(76, -108), head=(98, -112), tilt=42., f0=(56, 0), f1=(26, -5), glow=1., tail=.6)
FIRE = dict(ch=(44, -90), hp=(-40, -84), neck=(66, -142), head=(78, -172), tilt=-20., f0=(48, 0), f1=(34, -5), glow=1.4, jaw=1., tail=1.)
CROUCH = dict(ch=(34, -76), hp=(-44, -78), neck=(58, -122), head=(74, -140), tilt=18., glow=.4, f0=(48, 0), f1=(34, -5))
REAR = dict(ch=(14, -122), hp=(-38, -78), neck=(26, -176), head=(44, -196), tilt=-12., glow=1.5, jaw=.6, tail=1., f0=(66, -92), f1=(50, -72), b0=(-44, 0), b1=(-22, -6))
STOMP = dict(ch=(42, -74), hp=(-42, -88), neck=(70, -114), head=(90, -128), tilt=26., glow=1.6, f0=(56, 0), f1=(40, -5), tail=1.)
LOW = dict(ch=(34, -52), hp=(-40, -58), neck=(62, -84), head=(84, -88), tilt=34., eye=0, glow=.2, f0=(58, 0), f1=(46, -4), b0=(-38, 0), b1=(-22, -5))
LAID = dict(ch=(30, -30), hp=(-40, -29), neck=(64, -42), head=(92, -28), tilt=24., eye=0, lit=0., glow=0., f0=(62, 2), f1=(56, -8), b0=(-10, 3), b1=(-2, -7), wilt=1., bloom=.75, tail=-.6)


def clips(n):
    at = lambda **k: {**REST, 'n': n, **k}
    c = {'idle': []}
    r = at()
    N = 10
    for i in range(N):
        a = i / N * 2 * math.pi
        s = lambda ph, k: k * math.sin(a - ph)
        o = add(r, ch=(0, s(0, 1.4)), hp=(0, s(.4, 1.)), neck=(s(.6, 1.2), s(.4, 2.)), head=(s(.9, 2.), s(.8, 2.6)), tilt=s(1.1, 2.6), tail=s(1, .3), glow=s(0, .2) + .1)
        o['wind'] = a
        c['idle'].append(o)
    c['walk'] = []
    N = 12
    for i in range(N):
        a = i / N * 2 * math.pi
        o = add(r, ch=(0, 1.8 * math.cos(2 * a)), hp=(0, 1.8 * math.cos(2 * a + 1)), neck=(3 + 1.6 * math.sin(2 * a), 5 + 2.4 * math.cos(2 * a - .5)), head=(6 + 2.4 * math.sin(2 * a), 9 + 3.4 * math.cos(2 * a - 1)), tilt=5 + 2 * math.sin(2 * a - 1), tail=.3 * math.sin(2 * a))
        for k, ph, L, up in (('f0', 0, 21, 15), ('b0', 1.6, 19, 12), ('f1', math.pi, 21, 15), ('b1', math.pi + 1.6, 19, 12)):
            q = a + ph
            o[k] = (REST[k][0] + L * math.cos(q), REST[k][1] - max(0, math.sin(q)) * up)
        o['wind'] = a
        c['walk'].append(o)
    live = lambda seq: [{**o, 'wind': i * .75, 'n': n} for i, o in enumerate(seq)]
    A, F, K, U, D = (at(**k) for k in (AIM, FIRE, CROUCH, REAR, STOMP))
    c['aim'] = live(tween((r, A, 4)) + [add(A, head=(d, 1), glow=.2 * (i % 2)) for i, d in enumerate((1.5, -1.5))])
    c['fire'] = live(tween((A, F, 2)) + [add(F, head=(-2, 2))] + tween((F, r, 4)))
    c['cast'] = live(tween((r, K, 2), (K, U, 4)) + [add(U, f0=(d * 3, d * 4), f1=(-d * 3, -d * 4), head=(d, 0)) for d in (1, -1)])
    c['slam'] = live([mix(U, D, .6), add(D, ch=(0, 5), neck=(2, 7), head=(3, 9)), D])
    c['back'] = live(tween((D, r, 4)))
    c['hurt'] = live([add(r, neck=(-8, 2), head=(-15, 3), tilt=-16., ch=(-3, 1), jaw=.6)])
    if n:
        B0 = at(**CROUCH) | dict(bloom=.2, eye=0, neck=(54, -112), head=(70, -120), tilt=40.)
        B1 = at(ch=(36, -96), neck=(54, -150), head=(64, -182), tilt=-30., bloom=1.35, horn=1.12, glow=1.8, jaw=1., tail=1.)
        c['shift'] = live([B0, add(B0, head=(0, 3))] + tween((B0, B1, 3)) + [add(B1, head=(1, -1))] + tween((B1, r, 3)))
    if n == 2:
        c['dying'] = live([at(neck=(50, -142), head=(56, -168), tilt=-28., jaw=1., glow=1.6)] + tween((r, at(**LOW), 4)) + [add(at(**LOW), head=(0, 3))] + tween((at(**LOW), at(**LAID), 4)) + [add(at(**LAID), head=(1, 2))])
    return c


def quadro(o):
    return kit.menor(draw(o), SCALE)


if __name__ == '__main__':
    base.quadro, base.AX, base.AY, base.SCALE = quadro, AX, AY, SCALE
    here = os.path.dirname(os.path.abspath(__file__))
    allc = {f'{k}{n + 1}': v for n in range(3) for k, v in clips(n).items()}
    if len(sys.argv) > 1:
        import vigia
        vigia.prova(sys.argv, allc, quadro)
    else:
        base.build(os.path.join(here, '../../dist/isometrico/assets/cerval.png'), allc, 12)

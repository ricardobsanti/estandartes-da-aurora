# Aranha-Cristal: mini-chefe do Ninho, nas minas (Capítulo IV). Comeu tanta pedra que virou geodo: a crosta do ventre abriu e lá dentro,
# entre os cristais, continua acesa a lamparina de um mineiro. Pintada de perfil, olhando para a direita, e espelhada na folha.
#   python aranha.py            → dist/isometrico/assets/aranha.png
#   python aranha.py prova.png  → folha de prova das poses
import math, os, sys
import numpy as np
from PIL import Image
from pintura import *
import ermitao as kit

W, H, AX, AY = 400, 320, 190, 262
EK = .46
CR = ramp('0c0d1c 191b34 2b2f52 444b74 676f97 949cbd')
CRF = ramp('0a0b18 13152a 20233f 32375a 494f74')
VI = ramp('1c1442 3b2a7c 6a4cbc 9e84e4 d2c2fa fbf6ff')
AZ = ramp('0e2146 1c4a80 3480b8 66b6dc b0e4f2 f4ffff')
LUZ = ramp('6a2c12 c8701e ffb648 ffe49a fffbe6')
FUR = ramp('5a1458 c02c9c ff74d0 ffe0f6')
sin, cos, pi = math.sin, math.cos, math.pi
ell = lambda rx, ry, n=22: [(cos(e) * rx, sin(e) * ry) for e in np.linspace(0, 2 * pi, n, endpoint=False)]
# corpo (peito), ventre relativo ao peito, pés: quatro de cá e quatro de lá, da frente para trás
PES = ((104, 0), (62, 6), (-34, 8), (-92, 2))
PESL = ((88, -14), (44, -12), (-18, -12), (-66, -14))
REST = dict(c=(16, -58), v=(-54, -22), va=0., tilt=0., fang=0., olho=1., fury=0, luz=1., dizzy=0, ph=0., dobra=0., abre=0., pes=PES, pesl=PESL, alto=1.)


def cristal(t, x, y, a, L, w, T, fino=False):
    """Prisma de seis lados visto de lado: face clara, face escura, quina e ponta."""
    P = lambda q: place(q, x, y, a)
    t.flat(P([(-w, 0), (-w, -L * .72), (-w * .1, -L), (w, -L * .66), (w, 0)]), T[2], T[0])
    t.flat(P([(-w, 0), (-w, -L * .72), (-w * .1, -L), (-w * .25, -L * .62), (-w * .25, 0)]), T[3])
    t.flat(P([(w * .45, 0), (w * .45, -L * .60), (w, -L * .66), (w, 0)]), T[1])
    if not fino:
        t.line(P([(-w * .25, -2), (-w * .25, -L * .62), (-w * .1, -L + 1)]), T[4])
        t.line(P([(-w + 1, -L * .15), (-w + 1, -L * .68)]), T[5])


def pata(t, q, f, T, longe, o, i):
    """Coxa curta para cima, joelho alto, canela comprida que termina em agulha de cristal."""
    q, f = np.array(q, float), np.array(f, float)
    d = f - q
    alto = (74 - 9 * abs(i - 1.5)) * o['alto'] * (1 - .55 * o['dobra'])
    k = q + d * (.52 if abs(d[0]) > 40 else .7) + (0, -alto - max(0, -d[1]) * .22)
    m = q + (k - q) * .5 + (0, -8)
    t.tube([tuple(q), tuple(m), tuple(k)], 8.5 if not longe else 6.5, 5.4 if not longe else 4.4, T)
    s = k + (f - k) * .62
    n = np.array([-(f - k)[1], (f - k)[0]]) / (np.hypot(*(f - k)) + 1e-6)
    t.tube([tuple(k), tuple((k + s) / 2 + n * (3 if d[0] > 0 else -3)), tuple(s)], 5.6 if not longe else 4.4, 3.8, T)
    t.blob(place(ell(6.4, 6, 12), *k), T, 5)                                             # joelho
    a = math.degrees(math.atan2(*(f - k))) * -1 + 180
    G = AZ if not longe else AZ[:4] + AZ[3:4] * 2
    cristal(t, *s, a, np.hypot(*(f - s)) + 3, 4.6 if not longe else 3.4, G, longe)
    if not longe:                                                                        # espinhos de cristal no joelho
        for u, L in ((-24, 13), (6, 17), (34, 10)):
            cristal(t, k[0] + u * .12, k[1] - 3, u + (d[0] > 0) * 8, L, 2.6, VI, True)


def ventre(t, o):
    c, v = np.array(o['c'], float), np.array(o['v'], float)
    x, y = c + v
    a = o['va'] + 4 * sin(o['ph'] * 2 * pi)
    s = 1 + .012 * sin(o['ph'] * 2 * pi)
    P = lambda q: place(np.array(q, float) * s, x, y, a)
    for u, w, an, L, k in ((-46, -22, -58, 34, 7), (-34, -36, -36, 50, 9), (-14, -46, -14, 62, 10), (10, -44, 10, 48, 9), (30, -34, 28, 34, 7)):   # coroa de cristais nas costas
        cristal(t, *P([(u, w + 10)])[0], an + a, L, k, VI if u % 4 else AZ)
    m = t.blob(spline(P([(48, -6), (40, -34), (12, -50), (-24, -48), (-54, -28), (-66, 2), (-52, 30), (-20, 42), (18, 36), (42, 18)]), 6), CR, 26, bias=.02)
    for i in range(16):                                                                  # crosta rachada
        q = P([((rnd(i, 1) - .55) * 104, (rnd(i, 2) - .54) * 78)])[0]
        t.line(place([(-7, 1), (0, -2), (6, 2), (9, 0)], *q, 60 * rnd(i, 3) - 30), CR[1 if i % 3 else 4], m)
    # a boca do geodo, com os cristais em roda e a lamparina no fundo
    B = spline(P([(-38, 4), (-32, -18), (-10, -28), (14, -22), (24, -2), (14, 20), (-12, 27), (-32, 20)]), 5)
    b = t.flat(B, VI[0], CR[0])
    if o['luz'] > .05:
        for r, i in ((22, 0), (15, 1), (10, 2)):
            t.put(t.mask(P(ell(r * (.7 + .3 * o['luz']), r * .82))) & b, LUZ[i] if i or not o['fury'] else FUR[0])
    ce = P([(-6, 0)])[0]
    for i in range(15):
        e = i / 15 * 2 * pi + .1
        bx, by = -6 + cos(e) * 30, 0 + sin(e) * 24
        L = 12 + 8 * rnd(i, 5)
        q = P([(bx, by), (bx + cos(e + 1.57) * 4.5, by + sin(e + 1.57) * 4.5), (bx - cos(e) * L, by - sin(e) * L), (bx - cos(e + 1.57) * 4.5, by - sin(e + 1.57) * 4.5)])
        t.flat([q[0], q[1], q[2], q[3]], (VI if i % 3 else AZ)[2 + (sin(e) > 0) + (i % 2)], VI[0])
        t.line([q[0], q[2]], VI[4 if sin(e) > -.2 else 3], b)
    if o['luz'] > .3:                                                                    # lamparina
        L = lambda q: place(q, ce[0], ce[1], a * .3)
        t.flat(L([(-5, -7), (5, -7), (6, 7), (-6, 7)]), (LUZ if not o['fury'] else FUR)[1], CR[0])
        t.flat(L([(-3, -4), (3, -4), (3, 6), (-3, 6)]), (LUZ if not o['fury'] else FUR)[2])
        t.flat(L([(-1, -2), (2, -2), (1, 5), (-1, 5)]), (LUZ if not o['fury'] else FUR)[3])
        t.line(L([(-6, -8), (6, -8)]), CR[4])
        t.line(L([(-6, 8), (6, 8)]), CR[4])
    f = P([(-66, 8)])[0]                                                                 # fiandeiras, de onde sai o fio
    t.blob(place([(6, -7), (-9, -4), (-12, 0), (-9, 5), (6, 7)], *f, a), CR[:5], 5)
    t.dots([(f[0] - 11, f[1]), (f[0] - 12, f[1] + 1)], AZ[5])


def cabeca(t, o):
    x, y = o['c']
    a = o['tilt']
    P = lambda q: place(q, x + 3, y - 2, a, 1.22)
    # presas de vidro
    g = o['fang']
    for dx, T in ((-7, AZ[:4] + AZ[3:4] * 2), (0, AZ)):
        t.tube(P([(38 + dx, 8), (48 + dx + 4 * g, 16 + 2 * g)]), 6, 5, CR[1:])
        cristal(t, *P([(47 + dx + 4 * g, 16 + 2 * g)])[0], a + 176 - 30 * g, 24, 4.2, T)
    m = t.blob(spline(P([(-30, -4), (-20, -24), (6, -30), (32, -24), (48, -8), (44, 10), (22, 20), (-8, 20), (-26, 12)]), 6), CR, 17, bias=.05)
    for q in ([(-18, -16), (2, -20), (24, -16)], [(-22, 4), (-4, 10), (18, 9)]):
        t.line(spline(P(q), 4, False), CR[1], m)
    t.line(spline(P([(-16, -22), (6, -28), (30, -22), (44, -9)]), 5, False), CR[5], m)
    for u, w, an, L, k in ((-14, -20, -26, 20, 5), (0, -25, -8, 27, 6), (14, -24, 14, 19, 5)):  # diadema
        cristal(t, *P([(u, w + 5)])[0], an + a, L, k, VI)
    # seis olhos: lamparinas pequenas, uma apagada
    T = FUR if o['fury'] else LUZ[1:]
    for i, (u, v, r) in enumerate(((33, -9, 6.8), (41, 0, 4.4), (21, -13, 4.8), (25, 2, 3.8), (11, -9, 3.2), (34, 8, 2.8))):
        q = P([(u, v)])[0]
        t.flat(place(ell(r + 1.6, r + 1.4, 12), *q), CR[0])
        if o['dizzy']:
            t.line([(q[0] - r, q[1] - r), (q[0] + r, q[1] + r)], CR[5])
            continue
        if o['olho'] < .25 or i == 4:
            t.line([(q[0] - r, q[1]), (q[0] + r, q[1] + 1)], CR[4])
            continue
        t.flat(place(ell(r, r * o['olho'], 12), *q), T[0])
        t.flat(place(ell(r * .62, r * .62 * o['olho'], 10), *q), T[1])
        if r > 3:
            t.dots([(q[0] - 1, q[1] - 1), (q[0], q[1] - 1), (q[0] - 1, q[1])], T[3])
    for i in range(2):                                                                   # palpos
        q = P([(40 - i * 10, 14)])[0]
        t.tube([tuple(q), (q[0] + 9, q[1] + 9 + 2 * sin(o['ph'] * 6.28 + i)), (q[0] + 7, q[1] + 20 + 3 * sin(o['ph'] * 6.28 + i))], 3.4, 2, CR[1:])


def draw(o):
    o = {**REST, **o}
    t = Tela(W, H, AX, AY)
    x, y = o['c']
    for i in (3, 2, 1, 0):
        pata(t, (x + 20 - i * 14, y + 6), o['pesl'][i], CRF, True, o, i)
    ventre(t, o)
    t.tube([(x - 34, y - 4), (x - 18, y)], 13, 14, CR[:5])
    for i in (0, 1, 3, 2):                                                               # as da frente nascem atrás da cara, que fica livre
        pata(t, (x + 14 - i * 14, y + 9), o['pes'][i], CR, False, o, i)
    cabeca(t, o)
    return t.image()


def mixv(a, b, k):
    return tuple(mixv(x, y, k) for x, y in zip(a, b)) if isinstance(a, tuple) else a + (b - a) * k


def mix(a, b, k, suave=True):
    k = k * k * (3 - 2 * k) if suave else k
    A, B = {**REST, **a}, {**REST, **b}
    return {q: (B[q] if k > .5 else v) if q in ('fury', 'dizzy') else mixv(v, B[q], k) for q, v in A.items()}


tween = lambda *ks: [mix(a, b, (i + 1) / n) for a, b, n in ks for i in range(n)]


def add(o, **d):
    o = {**REST, **o}
    s = lambda a, b: tuple(s(x, y) for x, y in zip(a, b)) if isinstance(a, tuple) else a + b
    return {**o, **{k: s(o[k], v) for k, v in d.items()}}


def pe(base, **d):
    """Troca pés pelo índice: p0.. de cá, l0.. de lá."""
    p, l = list(base.get('pes', PES)), list(base.get('pesl', PESL))
    for k, v in d.items():
        (p if k[0] == 'p' else l)[int(k[1])] = v
    return dict(base, pes=tuple(p), pesl=tuple(l))


def loop(n, amp=1., **base):
    out = []
    for i in range(n):
        a = i / n * 2 * pi
        out.append(add(base, c=(1.5 * amp * sin(a), 2.6 * amp * sin(a)), v=(0, 2.4 * amp * sin(a - .8)), tilt=2.2 * amp * sin(a - .6), fang=.10 * amp * (1 + sin(2 * a)), ph=i / n))
    return out


SLEEP = dict(c=(20, -26), v=(-44, -16), va=-6., tilt=20., olho=0., dobra=1., luz=.55, pes=((60, 0), (34, 6), (-12, 8), (-58, 2)), pesl=((48, -10), (22, -10), (-8, -10), (-40, -10)))
LOW = dict(c=(24, -44), v=(-56, -26), tilt=10., pes=PES)
RAISE = pe(dict(c=(4, -78), v=(-54, 6), va=-18., tilt=-24., fang=1.), p0=(96, -128), l0=(70, -138))
STAB0 = pe(dict(c=(38, -62), v=(-60, -24), tilt=16., fang=.7), p0=(136, -2), l0=(74, -112))
STAB1 = pe(dict(c=(40, -60), v=(-60, -26), tilt=18., fang=.9), p0=(92, -108), l0=(134, -10))
BOTH = pe(dict(c=(46, -54), v=(-62, -30), tilt=24., fang=1.), p0=(140, 0), l0=(126, -12))
SPIN = pe(dict(c=(30, -46), v=(-34, -62), va=74., tilt=12.), p0=(112, 0), p1=(70, 6))          # ergue o ventre por cima do corpo e aponta as fiandeiras para a frente
WEAVE = pe(dict(c=(6, -76), v=(-54, 2), va=-14., tilt=-16., fang=.4), p0=(98, -92), p1=(80, -40), l0=(82, -104), l1=(64, -60))
CURL = dict(c=(16, -60), v=(-44, -26), va=10., tilt=20., dobra=.8, fang=.3, pes=((58, -20), (36, -8), (-6, -4), (-50, -16)), pesl=((48, -34), (24, -24), (-2, -20), (-34, -30)))
DIZZY = dict(c=(24, -40), v=(-56, -14), va=8., tilt=26., dizzy=1, fang=.5, pes=((120, 0), (76, 8), (-40, 10), (-112, 2)), pesl=((104, -12), (56, -10), (-24, -10), (-84, -12)), luz=.7)
HURT = dict(c=(2, -66), v=(-58, -16), va=-14., tilt=-24., olho=.2, fang=.9, pes=((84, 0), (48, -10), (-46, 8), (-104, 0)))
FALL = dict(c=(20, -20), v=(-54, -10), va=16., tilt=34., olho=0., luz=.0, dobra=.5, pes=((132, 0), (86, 8), (-54, 10), (-124, 4)), pesl=((112, -10), (66, -8), (-30, -8), (-92, -10)))


def corre(n):
    out = []
    for i in range(n):
        a = i / n * 2 * pi
        f = lambda j, B: tuple((x + 20 * cos(a + ph), y - max(0, sin(a + ph)) * 20) for (x, y), ph in zip(B, (0 + j, pi + j, .4 + j, pi + .4 + j)))
        out.append(add(dict(LOW, c=(18, -54)), c=(0, 3 * cos(2 * a)), v=(0, 3 * sin(2 * a)), ph=i / n) | dict(pes=f(0, PES), pesl=f(pi, PESL)))
    return out


def clips():
    c = {}
    c['sleep'] = [add(SLEEP, v=(0, 1.6 * sin(i / 8 * 2 * pi)), luz=.12 * sin(i / 8 * 2 * pi), ph=i / 8) for i in range(8)]
    c['wake'] = tween((SLEEP, dict(SLEEP, olho=1., luz=.9), 3), (dict(SLEEP, olho=1., dobra=.6), RAISE, 5), (RAISE, {}, 4))
    c['idle'] = loop(12)
    c['idle'][7] = dict(c['idle'][7], olho=.1)
    c['fury'] = loop(10, 1.7, fury=1, fang=.4)
    c['run'] = corre(8)
    c['raise'] = tween(({}, LOW, 1), (LOW, RAISE, 4))
    c['stab'] = [mix(RAISE, STAB0, .6), STAB0, add(STAB0, c=(2, 1)), mix(STAB0, STAB1, .55), STAB1, add(STAB1, c=(2, 1))]
    c['both'] = [mix(RAISE, BOTH, .6), BOTH, add(BOTH, c=(2, 3))] + tween((BOTH, {}, 3))
    c['spin'] = tween(({}, SPIN, 4)) + [add(SPIN, c=(-4, 2), v=(3, 5)), add(SPIN, c=(2, 0)), SPIN]
    c['weave'] = [pe(add(WEAVE, ph=i / 8, v=(0, 2 * sin(i / 8 * 2 * pi))), p0=(98 + 12 * cos(i / 8 * 2 * pi), -92 + 16 * sin(i / 8 * 2 * pi)), l0=(82 - 12 * cos(i / 8 * 2 * pi), -104 - 14 * sin(i / 8 * 2 * pi)), p1=(80, -40 + 12 * cos(i / 8 * 2 * pi)), l1=(64, -60 - 12 * cos(i / 8 * 2 * pi))) for i in range(8)]
    c['curl'] = tween(({}, CURL, 4))
    c['hang'] = [add(CURL, c=(0, 1.5 * sin(i / 6 * 2 * pi)), v=(0, 2 * sin(i / 6 * 2 * pi - .6)), va=3 * sin(i / 6 * 2 * pi), ph=i / 6) for i in range(6)]
    c['shut'] = tween(({}, SLEEP, 4)) + [add(SLEEP, luz=.4 + .1 * sin(i / 6 * 2 * pi), ph=i / 6) for i in range(6)]
    c['stagger'] = loop(8, 1.7, **DIZZY)
    c['hurt'] = [HURT]
    c['dying'] = tween((HURT, RAISE, 2), (RAISE, dict(DIZZY, luz=.6), 3), (dict(DIZZY, luz=.6), FALL, 4)) + [add(FALL, c=(0, 1))]
    for k in c:
        for i, q in enumerate(c[k]):
            if not q.get('ph'):
                q['ph'] = (i * .17) % 1
    return c


def quadro(o):
    return kit.menor(draw(o), EK).transpose(Image.FLIP_LEFT_RIGHT)


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    if len(sys.argv) > 1:
        c = clips()
        prova(sys.argv[1], [SLEEP, {}, dict(fury=1, fang=.4), RAISE, STAB0, STAB1, BOTH, SPIN, WEAVE, CURL, c['run'][1], c['run'][4], DIZZY, HURT, FALL], quadro, 4, 2, (24, 28, 50, 255))
    else:
        monta(os.path.join(here, '../../dist/isometrico/assets/aranha.png'), clips(), quadro, 12, (W, AX, AY, EK), vira=True)

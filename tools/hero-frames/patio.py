# Pátio de Kalandra (0.63): a Aurora de moletom, antes do manto, e a Iara, redesenhadas na mesma linguagem da Aurora de manto
# (aurora.py): mapas de pontos limpos, contorno firme, olhos altos com brilho. A Aurora tem o mesmo rosto que aparece sob o capuz;
# a Iara tem o coque prateado, a faixa creme e o brinco do retrato, e a capa ameixa bordada e o cajado de cristal dos filmes.
# Uso: python patio.py                      grava dist/kalandra/assets/patio.png e patio-atlas.js
#      python patio.py prova.png clip:quadro,… colunas zoom
import os, sys
from aurora import *
import aurora as au

W, H, AX, AY = au.W, au.H, au.AX, au.AY
rd = lambda v: math.floor(v + .5)
COR.update({k: tuple(int(v[i:i + 2], 16) for i in (0, 2, 4)) for k, v in {
    'x': '5c5470', 'i': '918ba2', 'j': 'c9c4d2', 'k': 'f3eff2',                                    # prata do cabelo da Iara
    'n': '24152f', 'q': '43264f', 'u': '683b72', 'v': '8f5a96', 'V': 'b983b4',                     # ameixa da capa
    'Z': '7c4632', 'X': 'b8764f', 'U': 'dc9f72', 'R': 'f1c094',                                    # pele da Iara
    'J': '1f2740', 'K': '34456a', 'M': '54709a', 'E': 'a9a6ba', 'F': 'f4eee2',                     # jeans e tênis
    'P': '6f6f9c', 'N': 'a5a7cf', 'C': '8be9ee', 'Q': '2f9fb4'}.items()})
AMEIXA = [COR[c] for c in 'nquvV']
JEANS = [COR[c] for c in 'JKM']
MANGA = [COR[c] for c in '123']

# ---------- Aurora ----------
TEEN_F = linhas("""
.......hHHOOHh.......
.....hHOOOOOHHHh.....
....hHOOooOOHHHHh....
...hHOOooOOHHHHHHh...
..hHOOoOOOHHhHHHHHr..
..hHOoOOHHhShHHHHHr..
.hHOOOOHHhSSShHHHHhr.
.hHOOOHHhSSSSShHHHhr.
.hHOOHHhsSSSSSshHHhr.
.hHOOHs##SSS##SHhHhr.
.hHOOhsW#SSSW#ShHHhr.
.hHOHhs3#STS3#ShHHhr.
.hHOHhpsSSSSSSprHHhr.
.rHOHhspSSpSSpSrHHhr.
.rhHHr.sSSSSSs.rHHhr.
..hHHr..sSSSs..rHHr..
..rhHr..........Hhr..
""")
TEEN_C = linhas("""
.......hHHOOHh.......
.....hHOOOOOHHHh.....
....hHOOooOOOHHHh....
...hHOOooOOHHHHHHh...
..hHOOoOOHHHHHHHHHr..
..hHOOOOHHHHHHhHHHr..
.hHOOOHHHHhHHHhHHHhr.
.hHOOHHHHHhHOHhHHHhr.
.hHOOHHhHHhHOHHhHHhr.
.hHOHHHhHHHhOHHhHHhr.
.hHOHHhHHOHhHOHhHHhr.
.hHOHHhHHOHhHOHHhHhr.
.hHHHHhHOHHhHHHHhHhr.
.rHHHhHHOHHhHHHHhHhr.
.rhHHhHHHHhrHHHhHHhr.
..rHHhHHHhr.hHHhHhr..
..rhHr.hHhr.hHhrhHr..
""")
TEEN_L = linhas("""
........hHHOOHHh.......
......hHOOOOOHHHHh.....
.....hHOOooOOOHHHHh....
....hHOOooOOHHHHHHHh...
...hHOOoOOHHHHHHHHHHh..
...hHOOOOHHHHHHhHHHHHr.
..hHOOOHHHHHHHhhHHHHHr.
..hHOOHHHHHOHHhhSSHHr..
..hHOOHHHHOOHhsSS##TS..
..hHOHHHhHOHhrsSSW#TT..
..hHOHHhHOHHhrsSS3#STT.
..rHHHHhHOHhhrspSSSSS..
..rhHHhHHOHhhrsSpSSs...
..rhHHhHHHhr..ssSss....
...rHhHHHhr............
...rhHhHhr.............
....rrhrr..............
""")
MOLETOM_F = linhas("""
.012SSS210.
0312222130.
0322122122.
.322222221.
.321111121.
.322222221.
.3222222221
.0111111110
""")
MOLETOM_C = linhas("""
.033333310.
0321111231.
0322222221.
.322222221.
.322222221.
.322222221.
.3222222221
.0111111110
""")
MOLETOM_L = linhas("""
...sSS..
.033222.
03322221
03222222
.3222222
.3221112
.3222221
.3222222
.0111111
""")


def tenis(t, x, y, a, far):
    """Tênis branco de perfil; a gira no tornozelo e a ponta nunca entra no chão."""
    q = place([(-1.6, -2.2), (1.4, -2.2), (1.9, -1.4), (3., -1.), (3.2, .5), (-1.8, .5)], x, y - .5, a)
    q[:, 1] -= max(0, q[:, 1].max() - y)
    m = t.flat(q, COR['x' if far else 'E'], ink=TINTA)
    for i, j in zip(*np.nonzero(m)):
        if not m[i - 1, j] or not m[i + 1, j]:
            t.rgb[i, j] = COR['E' if far else 'F']


def perna_jl(t, hip, fx, fy, a, far):
    ank = (fx - .2, fy - 2.2)
    k = quebra(hip, ank, max(2.9, math.hypot(ank[0] - hip[0], ank[1] - hip[1]) / 2 + .02), -1)
    t.tube([hip, k], 1.9, 1.7, JEANS[:2] if far else JEANS, ink=TINTA, smooth=False)
    t.tube([k, ank], 1.7, 1.5, JEANS[:2] if far else JEANS, ink=TINTA, smooth=False, bias=.04)
    tenis(t, fx, fy, a, far)


def perna_jf(t, x, hy, fy, frente, luz):
    x, hy, fy = rd(x), rd(hy), rd(fy)
    L = [['MKKJ'], ['KKJJ']][0 if luz else 1] * max(1, fy - 3 - hy)
    p = ['EFFE', 'FFFF', 'FFEE'] if frente else ['JKKJ', 'EFFE', 'EEEE']
    peca(t, L + p, x - 2, fy - 3 - len(L) + 1)


def braco_m(t, sh, hand, s, far=False):
    """Braço de manga curta: o moletom cobre até o cotovelo."""
    e = quebra(sh, hand, 4., s)
    k = lerp(np.array(sh), np.array(e), .8)
    t.tube([e, hand], 1.3, 1.15, PELE[:2] if far else PELE, ink=TINTA, smooth=False, bias=.1)
    t.tube([sh, tuple(k), e], 1.65, 1.6, MANGA[:2] if far else MANGA, ink=TINTA, smooth=False, bias=.1)
    x, y = rd(hand[0]), rd(hand[1])
    peca(t, ['Ss', 'ss'] if far else ['TS', 'Ss'], x - (1 if s > 0 else 0), y - 1)


def olhos_teen(L, v, eye):
    L = [list(l) for l in L]
    if eye and v == FRENTE:
        for q in (7, 8, 12, 13):
            L[9][q], L[10][q], L[11][q] = 'S', 'S', '#'
    elif eye and v == LADO:
        for q in (17, 18):
            L[8][q], L[9][q], L[10][q] = 'S', 'S', '#'
    return L


def jovem(o):
    o = {**dict(v=FRENTE, bob=0., sway=0., w=0., vento=0., legs=((-3., 0., 0.), (3., 0., 0.)), arms=(0., 0.), alto=0., eye=0), **o}
    t, v = Tela(W, H, AX, AY), o['v']
    side, dy, s, w = v == LADO, rd(o['bob']) - 1, o['sway'], o['w']
    a1, a2, al = o['arms'][0], o['arms'][1], o['alto']

    def cima(n):                                               # ombro, mão e cotovelo de cada braço
        if side:
            x = -.6 if n == 0 else 1.
            return (x, -12.4 + dy), (x + .6 + (a1 if n == 0 else a2), -6.4 + dy - al), 1
        f = (-1 if n == 0 else 1)
        return (f * 4.6, -12.2 + dy), (f * 6.4 + (a1 if n == 0 else a2) * .6, -6.2 + dy - al), -f

    if side:
        braco_m(t, *cima(1), True)
        for i in (1, 0):
            x, l, g = o['legs'][i]
            perna_jl(t, (-.4 + i, -7. + dy), x + (.6 if i else 0), -l, g, i == 1)
        peca(t, MOLETOM_L, -4, -14 + dy)
    else:
        for i in sorted((0, 1), key=lambda i: o['legs'][i][1]):
            x, l, _ = o['legs'][i]
            perna_jf(t, x, -7 + dy, -l, v == FRENTE, i == 0)
        peca(t, MOLETOM_F if v == FRENTE else MOLETOM_C, -5, -13 + dy)
        if v == FRENTE:
            t.dots([(-1, -11 + dy), (1, -11 + dy), (-1, -10 + dy), (1, -10 + dy)], COR['F'])   # cordões do capuz
        for n in (0, 1):
            braco_m(t, *cima(n))
    y, k = -12 + dy, o['vento']
    if side:
        braco_m(t, *cima(0))
        a = 104 + 20 * k
        mecha(t, -9, y - 3, 5.4 + k, a + 6, w, .45, 'rhHO')
        peca(t, olhos_teen(TEEN_L, v, o['eye']), -12, y - 16)
        mecha(t, -7, y - 3, 5.6 + k, a, w - .5, .4, 'rhHO')
        mecha(t, -4, y - 3, 4.4 + k * .6, a - 6, w - 1., .4, 'rhHO')
    elif v == COSTAS:
        peca(t, TEEN_C, -10, y - 17)
        for x, f, c in ((-8, 0., 'rhHO'), (-3, .6, 'rhHO'), (2, 1.2, 'rhHO'), (7, 1.9, 'rrhH')):
            mecha(t, x, y - 2, 5.2, 90 - 9 * s, w - f, .45, c)
    else:
        for x, f, c in ((-9, .5, 'rrhH'), (8, 1.1, 'rrhH')):
            mecha(t, x, y - 3, 5.2, 90 - 9 * s, w - f, .45, c)
        peca(t, olhos_teen(TEEN_F, v, o['eye']), -10, y - 17)
        mecha(t, -8, y - 3, 5.6, 94 - 9 * s, w, .45, 'rhHO')
        mecha(t, 6, y - 3, 5.6, 86 - 9 * s, w - .8, .45, 'rhHO')
    contorno(t)
    return t.image()


# ---------- Iara ----------
IARA_H = linhas("""
...xiiix..............
..xijkjiix............
.xijkkjjiixlwwwl......
.xijkjjixlwWWWWwwl....
.xiijjixmlwWWWwwwwl...
..xiiixmlwwWwwllwwwm..
...xxxmlwwwwlljjkkjwm.
.....xmlwwwljjkkjUjkj.
.....xmllwljkkjUURUjk.
.....xxmmlijkjXURRUUj.
......xiiijjk###RR##..
......xijiijXUW#RRW#..
.......xiiRiXUW#RRR#..
.......xijXXUUURRRRU..
.......xxGYZUUURRUR...
........xGGZXUURRXX...
.........ggZZXUUUU....
""")


def olhos_iara(eye, boca):
    L = [list(l) for l in IARA_H]
    if eye:
        for q in (13, 14, 15, 18, 19):
            L[10][q], L[11][q], L[12][q] = 'U', 'U', '#'
        L[12][13] = 'X'
    if boca:
        L[15][16], L[15][17], L[14][17] = 'Z', 'Z', 'X'
    return L


def capa_iara(t, bob, w):
    """Capa ameixa: sino de pano com pregas que correm devagar, abertura à frente e friso dourado em toda a borda."""
    n, m = 16, {}
    for j in range(n):
        y = -17 + j + (bob if j < 12 else 0)
        k = j / (n - 1)
        fl = .9 * k * S(w - 1.6 * k)
        e, d = -4.6 - 5.2 * k ** .8 + fl, 4.8 + 3.6 * k ** .8 + fl
        ab = 1.8 + .6 * k + fl * .4                            # onde a capa se abre
        va = max(0., (j - 3) * .22)
        for x in range(rd(e), rd(d) + 1):
            u = (x - e) / (d - e)
            if j > 3 and abs(x - ab) < va:
                m[(x, y)] = 'P' if (x + j // 3) % 3 else 'N'   # vestido lilás
                if j in (6, 7):
                    m[(x, y)] = '3' if j == 6 else '1'         # faixa verde-água
                continue
            f = S(2 * PI * (2.1 * u + .08 * S(w - 2 * k)) + .9) * (.35 + .75 * k) - .9 * max(0, u - .55) + .3
            c = 'v' if f > .62 else 'u' if f > -.25 else 'q'
            if x == rd(e):
                c = 'v'
            if x == rd(d):
                c = 'q'
            if j > 3 and va <= abs(x - ab) < va + 1:
                c = 'G' if x < ab else 'g'
            if j == n - 2:
                c = 'G' if f > -.3 else 'g'
            m[(x, y)] = c
    a = np.zeros_like(t.a)
    for (x, y) in m:
        a[y + t.oy, x + t.ox] = True
    t.ink(a, TINTA)
    for (x, y), c in m.items():
        t.set(x, y, COR[c])
    f = lambda k: .9 * k * S(w - 1.6 * k)
    for x, y in ((-5, -6), (-6, -7), (-4, -7), (-5, -8), (-7, -5), (-3, -5), (6, -6), (7, -7), (6, -8)):   # bordado
        t.set(rd(x + f(.7)), y, COR['Y' if (x + y) % 3 == 0 else 'G'])


def manga_iara(t, sh, hand, s=1, far=False):
    e = quebra(sh, hand, 4.6, s)
    t.tube([sh, e, hand], 1.8, 2.1, AMEIXA[:3] if far else AMEIXA[1:4], ink=TINTA, smooth=False, bias=.1)
    x, y = rd(hand[0]), rd(hand[1])
    t.set(x - 1, y, COR['G']); t.set(x - 1, y + 1, COR['g'])
    peca(t, ['RU', 'UX'], x, y - 1)


def cajado(t, x, topo, base, w):
    """Haste dourada e o cristal que respira."""
    t.line([(x, topo + 3), (x, base)], COR['g']); t.line([(x + 1, topo + 3), (x + 1, base)], COR['G'])
    t.dots([(x + 1, topo + 6), (x + 1, base - 4)], COR['Y'])
    k = S(w * 2) > .2
    peca(t, linhas("""
...C..
..CWC.
C.CWCQ
QCCWCQ
.QCCQ.
.GYYG.
"""), x - 2, topo - 3)
    if k:
        t.dots([(x + 1, topo - 4)], COR['W'])


def manto_dobrado(t, y):
    """O presente: a capa verde-água dobrada nos braços."""
    peca(t, linhas("""
...22233333322....
.2233344433333221.
2233334GYG33333221
12222233G332222211
gGG2222222222GGGg.
.1gGYYGGGGYYGGg11.
..1111111111111...
"""), -2, y)


def iara(o):
    o = {**dict(pose='idle', bob=0., w=0., lift=0., eye=0, mouth=0), **o}
    t, w, bob = Tela(W, H, AX, AY), o['w'], rd(o['bob'])
    dom, z = o['pose'] == 'gift', o['lift']
    peca(t, ['BBb.', 'bbbb'], -4, -1); peca(t, ['BBb.', 'bbbb'], 2, -1)          # sapatos
    peca(t, linhas("""
.PNPNPNPNPNPNPN.
PNNPNNPNNPNNPNNP
"""), -7 + rd(.6 * S(w - 1.8)), -3)                                            # barra de renda do vestido
    sh, sl = (3.6, -14.5 + bob), (-3.6, -14.5 + bob)
    capa_iara(t, bob, w)
    if dom:
        manto_dobrado(t, -15 - rd(z - 3.5))
        for x in (-2, 14):
            peca(t, ['RU', 'UX'], x, -10 - rd(z - 3.5))
        manga = [(sl, (-1.5, -9 - (z - 3.5)))]
        for s0, h0 in manga:
            manga_iara(t, s0, h0, 1)
    else:
        tx, ty = {'idle': (12, -20), 'talk': (13, -22), 'guide': (17, -25)}[o['pose']]
        ty += rd({'idle': 0., 'talk': 1.8 - z, 'guide': 5.5 - z}[o['pose']])
        cajado(t, tx, ty, -1 if o['pose'] != 'guide' else ty + 20, w)
        manga_iara(t, sh, (tx - .4, ty + (11 if o['pose'] != 'guide' else 12)), 1)
    peca(t, linhas("""
...qquuvvuuq...
..quuvvvvuuuqq.
.quuvvuuuGYGuuq
.gGGuuuuGYQYGGg
...gGGGGGgGg...
"""), -7, -18 + bob)                                                            # gola larga com broche
    peca(t, olhos_iara(o['eye'], o['mouth']), -10, -34 + bob)
    if S(w - .5) > .5:
        t.set(-1, -18 + bob, COR['Y'])                                         # brinco que balança
    contorno(t)
    return t.image()


def quadro(o):
    return iara(o[1]) if isinstance(o, tuple) else jovem(o)


def clips():
    c = {}
    for v, n in ((0, 'f'), (1, 'c'), (2, 'l')):
        pes = ((-1.8, 0., 0.), (1.6, 0., 0.)) if v == LADO else ((-2., 0., 0.), (3., 0., 0.))
        sopro = lambda a: dict(legs=pes, bob=.5 - .55 * C(a), sway=.7 * S(a - .8), w=a, vento=.25 * S(a - 1) + .1, arms=(.4 * S(a), .4 * S(a)))
        c['jovem' + n], c['jovemP' + n] = ([{'v': v, 'eye': e, **sopro(a)} for a in ciclo(12)] for e in (0, 1))
        c['jovemR' + n] = [{'v': v, **sopro(a), 'arms': (4.6, 5.4) if v == LADO else (3.6, -3.6), 'alto': 3.2 + 1.3 * S(a)} for a in ciclo(8)]
        c['jovemA' + n] = [{'v': v, 'legs': pes, 'bob': 3., 'vento': -.4, 'arms': (-1.6, 1.6)}]
        L = []
        for a in ciclo(12):
            legs = []
            for d, x0 in ((0, -2.), (PI, 3.)):
                x, l, g = passo(a + d, 4.4, 3.)
                legs.append((x, l, g) if v == LADO else (x0, l * .8, 0.))
            L.append({'v': v, 'legs': tuple(legs), 'bob': 1.15 * abs(C(a)) - .1, 'w': a * (2 if v == LADO else 1),
                      'sway': 1.4 * S(a - .7), 'vento': 1.3 + .25 * S(2 * a) if v == LADO else 0.,
                      'arms': (-3.8 * C(a), 3.6 * C(a)) if v == LADO else (-1. * C(a), 1. * C(a)), 'alto': abs(C(a)) * .8})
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

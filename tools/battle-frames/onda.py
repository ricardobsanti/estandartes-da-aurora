# A onda do golpe conjunto da água (Maré Glacial), quadro a quadro: nasce rente ao chão, cresce, arma a crista e quebra.
# A superfície é um perfil que varre a largura da onda; a corrente, a renda de espuma e os respingos andam sobre ela.
#   python onda.py prova.png   → folha de prova ampliada
# Índices da paleta "agua" de golpes.py: 2 a 5 água, 6 a 8 espuma, 1 contorno.
import math
import numpy as np
from scipy import ndimage as nd

W, H, CX, CHAO = 300, 196, 138, 150
INICIO = .2                  # começa já marola formada: no jogo ela brota do chão (brota, em strike-fx.js)
N = 30                       # quadros da água; o tempo entre eles é fixo no jogo (24 por segundo)
TAU = math.pi * 2
# Perfis de controle: marola, crista armada e quebra. Mesmos treze pontos, da cauda ao pé da frente.
A = [(-104, 0), (-78, -5), (-50, -13), (-22, -25), (2, -35), (18, -38), (30, -36), (36, -31), (36, -25), (37, -18), (42, -10), (52, -4), (70, 0)]
B = [(-110, 0), (-84, -11), (-56, -34), (-26, -70), (4, -101), (31, -113), (58, -104), (72, -84), (60, -88), (40, -78), (29, -50), (38, -16), (74, 0)]
C = [(-112, 0), (-86, -10), (-58, -30), (-28, -62), (4, -88), (36, -97), (68, -84), (88, -48), (72, -62), (50, -62), (38, -40), (46, -13), (84, 0)]
A, B, C = (np.array(p, float) for p in (A, B, C))

_r = {}


def ruido(seed, u, v, soft=1.6, n=64):
    k = (seed, soft, n)
    if k not in _r:
        a = nd.gaussian_filter(np.random.default_rng(seed).random((n, n)), soft, mode='wrap')
        a -= a.min()
        _r[k] = a / a.max()
    return nd.map_coordinates(_r[k], [np.mod(v, n), np.mod(u, n)], order=1, mode='grid-wrap')


def renda(seed, u, v, n=9):
    """Malha de espuma: perto de 0 nos fios entre as bolhas."""
    g = np.random.default_rng(seed)
    p = g.random((n, n, 2))
    iu, iv = np.floor(u).astype(int), np.floor(v).astype(int)
    d1 = np.full(u.shape, 9.)
    d2 = np.full(u.shape, 9.)
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            q = p[(iv + b) % n, (iu + a) % n]
            d = np.hypot(iu + a + q[..., 0] - u, iv + b + q[..., 1] - v)
            d2 = np.where(d < d1, d1, np.minimum(d2, d))
            d1 = np.minimum(d1, d)
    return d2 - d1


def spline(P, m):
    """Catmull-Rom por P[i][k] (i pontos de controle, k fatias) → m amostras."""
    n = P.shape[0]
    t = np.linspace(0, n - 1.0001, m)
    i = np.floor(t).astype(int)
    f = (t - i)[:, None, None]
    q = lambda j: P[np.clip(j, 0, n - 1)]
    a, b, c, d = q(i - 1), q(i), q(i + 1), q(i + 2)
    return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3), t


smooth = lambda k: (lambda x: x * x * (3 - 2 * x))(np.clip(k, 0, 1))


def fase(t):
    """0 marola, 1 crista armada, 2 quebra; e a altura, que cresce do chão."""
    return np.interp(t, [0, .2, .56, .78, 1], [0, .22, .98, 1.1, 1.82]), .12 + .88 * smooth(t / .42)


TIP = 7.                      # ponto de controle da ponta da crista


def superficie(t, S=130, K=74, J=760):
    """Pontos da superfície, do fundo para a frente: S fatias da largura e K da lateral, que se fecha arredondada."""
    s = np.r_[np.linspace(-1, 1, S), np.ones(K)]                                     # -1 fundo, 1 lado de quem olha
    c = np.r_[np.zeros(S), np.linspace(0, 1, K) ** .8]                               # 0 na borda da lateral, 1 no miolo
    f, alto = fase(t)
    lobo = .05 * np.sin(s * 5.1 + 1 + t * 3) + .035 * np.sin(s * 9 + t * 5)
    fl = np.clip(f - .3 * np.clip(.35 - s, 0, 2) ** 1.4 + lobo * 1.5, 0, 1.95)       # o fundo quebra depois
    env = np.clip(1 - np.clip(-s - .05, 0, 1) ** 2.2, 0, 1) ** .7 * (1 + lobo * .6) * alto
    k1, k2 = np.clip(fl, 0, 1)[None, :, None], np.clip(fl - 1, 0, 1)[None, :, None]
    P = (A[:, None] * (1 - k1) + B[:, None] * k1) * (1 - k2) + C[:, None] * k2
    peso = np.array([0, .3, .6, .8, 1, 1, .8, .5, .3, .2, .2, .1, 0])
    for i in range(13):                                                              # a crista respira enquanto anda
        P[i, :, 0] += peso[i] * 2.2 * np.sin(t * 11 + i * .9 + s * 3)
        P[i, :, 1] += peso[i] * 1.7 * np.cos(t * 9 + i * 1.3 + s * 4)
    P[..., 0] = P[..., 0] * (.62 + .38 * env / max(alto, .01)) + 9 * (1 - s) ** 1.3
    P[..., 1] *= env
    Q, u = spline(P, J)
    # Lateral: cada ponto caminha para o meio do corpo d'água, entre o dorso e a frente.
    par = np.where(u < TIP, TIP + (TIP - u) * (12 - TIP) / TIP, TIP - (u - TIP) * TIP / (12 - TIP))
    j = np.clip(par / 12 * (J - 1), 0, J - 1).round().astype(int)
    M = (Q + Q[j]) / 2
    q = c * math.pi / 2
    X = Q[..., 0] + (M[..., 0] - Q[..., 0]) * (1 - np.cos(q))
    Y = Q[..., 1] + (M[..., 1] - Q[..., 1]) * (1 - np.cos(q))
    frente = np.r_[np.linspace(-1, 1, S) * 21, 21 + np.sin(q[S:]) * 7]
    bico = (1 - .85 * np.exp(-u / .7) - .85 * np.exp(-(12 - u) / 1.1))[:, None]       # cauda e pé terminam em ponta, não em laje
    Z = np.broadcast_to(frente * 2.4, X.shape)
    dxu, dyu = np.gradient(X, axis=0), np.gradient(Y, axis=0)
    dxs, dys, dzs = np.gradient(X, axis=1), np.gradient(Y, axis=1), np.gradient(Z, axis=1)
    n = np.stack([dyu * dzs, -dxu * dzs, dxu * dys - dyu * dxs], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-6
    arco = np.cumsum(np.hypot(np.gradient(Q[..., 0], axis=0), np.gradient(Q[..., 1], axis=0)), 0)
    rep = lambda v: np.repeat(v[None], J, 0)
    larg = np.r_[np.linspace(0, 1, S), 1 + .9 * np.linspace(0, 1, K)]                # largura percorrida, para a textura
    return dict(px=X + CX, py=Y + (frente - 6) * bico + CHAO - 15, u=np.repeat(u[:, None], S + K, 1), s=rep(s), c=rep(c), w=rep(larg), n=n, alt=-Y, arco=arco)


def pinta_agua(t, gotas):
    G = superficie(t)
    f, alto = fase(t)
    ordem = np.argsort(np.repeat(np.arange(G['s'].shape[1])[None], G['s'].shape[0], 0), axis=None, kind='stable')
    ix, iy = np.round(G['px']).astype(int).ravel()[ordem], np.round(G['py']).astype(int).ravel()[ordem]
    ok = (ix >= 2) & (ix < W - 2) & (iy >= 2) & (iy < H - 2)
    quem = np.full((H, W), -1)
    quem[iy[ok], ix[ok]] = ordem[ok]
    m = quem >= 0
    fecha = nd.binary_closing(m, np.ones((3, 3)))
    if (fecha & ~m).any():                                                           # furos de um ponto
        pos = nd.distance_transform_edt(~m, return_indices=True, return_distances=False)
        quem = np.where(fecha, quem[pos[0], pos[1]], -1)
        m = fecha
    pega = lambda k: G[k].reshape(-1, *G[k].shape[2:])[np.maximum(quem, 0)]
    u, s, c, w, n, alt, arco = (pega(k) for k in ('u', 's', 'c', 'w', 'n', 'alt', 'arco'))
    corre = (t - INICIO) / (1 - INICIO) * N / 24                                                               # segundos
    costas = u < TIP - .3                                                            # dorso até a crista; depois, garganta e frente
    # Luz da esquerda e do alto; a água fina da crista deixa a luz passar.
    luz = np.clip(n[..., 0] * -.45 + n[..., 1] * -.75 + np.abs(n[..., 2]) * .28, -1, 1)
    fina = np.exp(-((u - TIP + .1) / 1.2) ** 2) * min(1, f)
    fundo = np.clip(alt / 100, 0, 1)
    dentro = (~costas) & (c < .02)                                                   # o lado de dentro do tubo
    v = .26 + .3 * luz + .26 * fundo + .22 * fina - .16 * c * (1 - fundo)
    v -= np.where(dentro, .16, 0)
    # Corrente: fios compridos que sobem do pé até a crista, dobrando com a superfície.
    sobe = np.where(costas, arco * .03, arco * -.03) - corre * 2.6
    onde = w * 30 + 2.4 * ruido(8, arco * .03 - corre, w * 5)
    fio, fio2 = ruido(3, onde, sobe, 1.5), ruido(5, onde * 2.1, sobe * 1.7 + 9, 1.1)
    v += (fio - .5) * .85 + (fio2 - .5) * .34
    q = np.digitize(v, [.14, .36, .6, .86]) + 2                                      # 2 a 6
    # Espuma: cabeleira na crista, renda que escorre para trás pelo dorso, fios na garganta e fervura no pé.
    bolha = ruido(12, arco * .15 + corre * 5, w * 30 + corre * 3, 1.3)
    cabelo = np.exp(-((u - TIP) / (.5 + .42 * min(1.7, f))) ** 2) * (.3 + .62 * min(1.5, f)) * (1 - .35 * c)
    atras = np.clip((u - 2.4) / 4.4, 0, 1) ** 1.6 * costas * (.3 + .3 * f) * (c < .55)
    malha = renda(4, w * 8 + .6 * ruido(9, arco * .05, w * 9), arco * .055 + corre * 1.9)
    pe = np.exp(-np.maximum(alt, 0) / (3.2 + 2.5 * bolha)) * .78
    esp = np.maximum(cabelo, pe) + (bolha - .5) * .85
    fiapo = (malha < .03 + .2 * atras) & (atras > .14) & (bolha > .34)
    fiapo |= (fio2 > .74) & (~costas | (c > 0)) & (u > 4.5) & (u < 9.8) & (f > .4)
    q = np.where(fiapo & (esp < .5), np.where(v > .5, 7, 6), q)
    lz = esp + luz * .2
    q = np.where(esp > .46, 6, q)
    q = np.where((esp > .46) & (lz > .62), 7, q)
    q = np.where((esp > .46) & (lz > .84), 8, q)
    out = np.zeros((H, W), np.uint8)
    out[m] = q[m]
    votos = np.stack([nd.uniform_filter((out == k).astype(float), 3) for k in range(9)])
    votos[0] = np.where(m, -1, 9)                                                    # grumos inteiros, sem chuvisco
    lisa = votos.argmax(0).astype(np.uint8)
    out = np.where(m & (nd.uniform_filter((out == lisa).astype(float), 3) > .3), lisa, out)
    fervura(out, t, corre, alto)
    garras(out, G, t, f)
    m = out > 0
    borda = nd.binary_dilation(m) & ~m                                               # a água leva um fio escuro da própria cor
    vizinho = nd.maximum_filter(np.where(out >= 6, 1, 0), 3)
    out[borda] = np.where(vizinho[borda] == 1, 3, 2)
    for x, y, r, k in gotas:
        a, b = int(round(CX + x)), int(round(CHAO + y))
        if 2 < a < W - 4 and 2 < b < H - 4:
            if r >= 3:
                out[b - 1:b + 2, a] = out[b, a - 1:a + 2] = k
                out[b, a] = 8
            elif r == 2:
                out[b:b + 2, a:a + 1 + (k == 8)] = k
            else:
                out[b, a] = k
    return out


def fervura(out, t, corre, alto):
    """Espuma que rola no pé da onda: grumos que nascem na frente, passam por baixo e ficam para trás."""
    y, x = np.mgrid[0:H, 0:W]
    m = out > 0
    cols = np.nonzero(m.any(0))[0]
    a, b = cols[0], cols[-1]
    baixo = H - 1 - np.argmax(m[::-1], 0)
    esp = np.full((H, W), -9.)
    g = np.random.default_rng(14)
    for i in range(46):
        k = (g.random() - corre * (.5 + .25 * g.random())) % 1                       # 1 na frente, 0 na cauda
        cx = int(a + 2 + (b - a - 4) * k)
        r0 = (1.4 + 3.6 * g.random() ** 1.5) * (.35 + .9 * k ** 1.6) * (.5 + .5 * alto) * (.8 + .3 * math.sin(corre * 14 + i))
        cy = baixo[cx] - r0 * .5 - g.random() * 7 * k ** 3
        esp = np.maximum(esp, 1 - np.hypot(x - cx, (y - cy) * 1.25) / max(.8, r0))
    e = esp > 0
    out[e] = np.where(esp > .5, 8, np.where(esp > .2, 7, 6))[e]


def garras(out, G, t, f):
    """Dedos de espuma na ponta da crista: nascem, esticam para a frente, pendem e se soltam, cada um no seu tempo."""
    if f < .3:
        return
    y, x = np.mgrid[0:H, 0:W]
    J = G['px'].shape[0]
    esp = np.full((H, W), -9.)
    g = np.random.default_rng(6)
    for i in range(15):
        fatia = int(130 * (.42 + .56 * g.random())) if i % 3 else 129
        uu, ciclo = 5.9 + 1.5 * g.random(), (t * 1.9 + g.random()) % 1
        j = int(uu / 12 * (J - 1))
        px, py = G['px'][j, fatia], G['py'][j, fatia]
        L = (7 + 11 * g.random()) * min(1.25, f) * math.sin(math.pi * min(1, ciclo * 1.25)) ** .7
        a0, r0 = -.35 + .9 * (uu - 5.9) / 1.5 + .2 * g.normal(), 2.3 + 1.7 * g.random()
        for z in np.linspace(0, 1, 9):
            ang = a0 + z * (.7 + ciclo * .8)
            r = r0 * (1 - z * .62) * (1.1 if z > .85 else 1)
            esp = np.maximum(esp, 1 - np.hypot(x - px - math.cos(ang) * L * z, y - py - math.sin(ang) * L * z) / r)
    e = esp > 0
    out[e] = np.where(esp > .52, 8, np.where(esp > .2, 7, 6))[e]


def borrifo(n):
    """Gotas com peso que se soltam da crista; ficam para trás porque a onda anda."""
    g = np.random.default_rng(21)
    vivas, quadros = [], []
    dt = 1 / 24
    for i in range(n):
        t = INICIO + (1 - INICIO) * i / (n - 1)
        f, alto = fase(t)
        G = superficie(t, 41, 2, 13 * 6)
        for _ in range(int(3 + 15 * min(1.5, f) * alto)):
            j = int(np.clip(g.normal(6.9, .7), 5, 8.2) * 6)
            k = int(g.integers(14, 41))
            solta = f > 1.15
            vivas.append([G['px'][j, k] - CX, G['py'][j, k] - CHAO, g.normal(34 if solta else -18, 34), -30 - 74 * g.random() * (1.2 if solta else 1), g.random(), G['s'][j, k] * 21 - 21, .35 + .5 * g.random()])
        for q in vivas:
            q[0] += q[2] * dt
            q[1] += q[3] * dt
            q[3] += 250 * dt
            q[6] -= dt
        vivas = [q for q in vivas if q[6] > 0 and q[1] < q[5] + 4]
        quadros.append([(q[0], q[1], 3 if q[4] > .93 else 2 if q[4] > .6 else 1, 8 if q[4] > .7 else 7 if q[4] > .3 else 6) for q in vivas])
    return quadros


def coroa(w=140, h=124, n=13):
    """Respingo: a água sobe numa parede em roda, abre em pétalas rasgadas, solta gotas da borda e desaba."""
    g = np.random.default_rng(40)
    cx, chao, out, gotas = w / 2, h - 24, [], []
    J, K = 900, 80
    th = np.linspace(0, TAU, J, endpoint=False)[None]
    z = np.linspace(0, 1, K)[:, None]
    th, z = np.broadcast_arrays(th, z)
    volta = th / TAU * 64
    pico = ruido(46, volta * 2, np.zeros_like(th), 1.3) ** 1.6 + .35 * ruido(47, volta * 4 + 3, np.zeros_like(th), 1.1)
    for i in range(n):
        t = (i + .8) / 22
        sobe = max(0., 122 * t * 2.3 - 235 * (t * 2.3) ** 2 * .62)                     # altura da parede: dispara e cai
        raio = 9 + 30 * (1 - math.exp(-t * 5))
        alt = sobe * (.36 + 1.5 * pico)
        r = raio + z ** 1.7 * (6 + 30 * t) + (ruido(48, volta * 2 + 9, z * 4 - t * 20, 1.4) - .5) * 5 * z
        x, y = np.cos(th) * r, np.sin(th) * r * .43 - z * alt
        fio = ruido(49, volta * 5 + 2 * z, z * 9 - t * 46, 1.2)
        rasga = ruido(50, volta * 3, z * 10 - t * 26, 1.3)
        vivo = rasga > -.1 + 1.5 * max(0, t - .16) * (.45 + z)                       # a parede vai se rasgando
        vivo &= alt > 2.2
        luz = .34 + (fio - .5) * .9 - np.cos(th) * .14 + z * .22 - np.where(np.sin(th) < 0, .16, 0)
        cor = np.digitize(luz, [.16, .4, .66]) + 3
        beira = 1 - z < .1 + .12 * fio + .5 * t * (rasga < .42)
        cor = np.where(beira, np.where(fio > .4, 7, 6), cor)
        cor = np.where(beira & (fio > .62) & (np.cos(th) < .5), 8, cor)
        f = np.zeros((h, w), np.uint8)
        yy, xx = np.mgrid[0:h, 0:w].astype(float)
        poca = np.hypot(xx - cx, (yy - chao) * 2.33) - (12 + 50 * smooth(t / .55))     # a poça que se espalha embaixo
        tira = ruido(44, xx * .4, yy * .8)
        f[(poca < 0) & (poca > -12 * (1 - t / .75)) & (tira > .3 + t * .7)] = 4
        f[(np.abs(poca) < 2.6 * (1 - t / .8)) & (tira > .25 + t * .8)] = 7
        ordem = np.argsort(np.sin(th) * r, axis=None, kind='stable')
        ordem = ordem[vivo.ravel()[ordem]]
        ix, iy = np.round(x + cx).astype(int).ravel()[ordem], np.round(y + chao).astype(int).ravel()[ordem]
        d = (ix > 1) & (ix < w - 2) & (iy > 1) & (iy < h - 2)
        a = np.zeros_like(f)
        a[iy[d], ix[d]] = cor.ravel()[ordem][d]
        m = a > 0
        cheio = nd.binary_closing(m, np.ones((3, 3)))
        if (cheio & ~m).any():
            p = nd.distance_transform_edt(~m, return_indices=True, return_distances=False)
            a = np.where(cheio, a[p[0], p[1]], 0)
        votos = np.stack([nd.uniform_filter((a == k).astype(float), 3) for k in range(9)])
        votos[0] = np.where(a > 0, -1, 9)
        l = votos.argmax(0)
        a = np.where((a > 0) & (nd.uniform_filter((a == l).astype(float), 3) > .26), l, a).astype(np.uint8)
        a[nd.binary_dilation(a > 0) & (a == 0)] = 2
        f = np.where(a > 0, a, f).astype(np.uint8)
        if t < .3:                                                                   # gotas que se soltam das pontas
            for _ in range(13):
                k = int(g.integers(J))
                if pico[0, k] > .28:
                    gotas.append([x[-1, k], y[-1, k], np.cos(th[0, k]) * (30 + 60 * g.random()), -(50 + 95 * g.random()), 2 if g.random() > .6 else 1, np.sin(th[0, k]) * r[-1, k] * .43 + 6])
        for q in gotas:
            q[0] += q[2] / 22
            q[1] += q[3] / 22
            q[3] += 330 / 22
            a_, b_ = int(round(cx + q[0])), int(round(chao + q[1]))
            if q[1] < q[5] and 1 < a_ < w - 3 and 1 < b_ < h - 3:
                f[b_:b_ + q[4], a_:a_ + q[4]] = 7 if q[4] > 1 else 6
                if q[4] > 1:
                    f[b_, a_] = 8
        out.append(f)
    return out, cx, chao


def quadros():
    B_ = borrifo(N)
    return [pinta_agua(INICIO + (1 - INICIO) * i / (N - 1), B_[i]) for i in range(N)]


if __name__ == '__main__':
    import sys
    from PIL import Image
    from golpes import PAL, pinta
    fr = quadros()
    fr += [np.pad(f, ((84, 0), (0, 172))) for f in coroa()[0]]
    k, c = 1, 5
    esc = fr[::1]
    im = Image.new('RGB', (c * W, -(-len(esc) // c) * H), (28, 34, 50))
    for i, f in enumerate(esc):
        p = pinta(f, PAL['agua'])
        im.paste(p, (i % c * W, i // c * H), p)
    im.save(sys.argv[1])
    big = Image.new('RGB', (W * 4, H * 4), (28, 34, 50))
    for j, i in enumerate((10, 17, 22, 29)):
        p = pinta(fr[i], PAL['agua']).resize((W * 2, H * 2), 0)
        big.paste(p, (j % 2 * W * 2, j // 2 * H * 2), p)
    big.save(sys.argv[1].replace('.png', '-2x.png'))

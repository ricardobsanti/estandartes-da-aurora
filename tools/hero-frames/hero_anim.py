# Gerador dos quadros do combo e da corrida da Aurora (0.46). Rodar: python tools/hero-frames/build.py
# (Python 3 + Pillow). Lê warden.png / idle.png / actions.png e grava combo.png, combo-fx.png e run.png.
# Regras: nada de escala, rotação livre ou interpolação. Só deslocamento de pixel inteiro,
# recorte/colagem de partes da arte original e pixels desenhados à mão (rastros, lâminas, faíscas).
#
# Todas as coordenadas são as da célula original de 64 px (pés em y=57/58, centro x≈32).
# A tela de trabalho tem 80x80: a célula original fica em (8,6), sobrando espaço para os rastros.
import math, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'dist', 'santuario', 'assets') + os.sep
ACT = Image.open(ROOT + 'actions.png').convert('RGBA')
WALK = Image.open(ROOT + 'warden.png').convert('RGBA')
IDLE = Image.open(ROOT + 'idle.png').convert('RGBA')
DOWN, UP, SIDE = 0, 1, 2
N, OX, OY = 80, 8, 6
XR, YR = range(-OX, N - OX), range(-OY, N - OY)

def hexc(s, a=255):
    s = s.lstrip('#'); return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), a)

# Cores tiradas da própria folha (arco do quadro 3 e lâmina do quadro 4).
C = {
    'K': hexc('0c0a08'),   # contorno
    'W': hexc('fff6e2'),   # brilho quase branco
    'w': hexc('eeede7'),   # fio da lâmina
    'c': hexc('fde7bb'),   # creme do rastro
    'y': hexc('f9d888'),   # amarelo
    'g': hexc('f4ac2d'),   # dourado
    'd': hexc('e39a1c'),   # dourado escuro
    'b': hexc('b48745'),   # bronze (guarda)
    'o': hexc('f7bd68'),   # ouro claro da lâmina
    's': hexc('f8d5bc'),   # pele
    'S': hexc('d59e7a'),   # pele sombra
    'u': hexc('c9b48a'),   # poeira clara
    'U': hexc('8c7454'),   # poeira escura
    'r': hexc('3a2a22'),   # rachadura
    'T': hexc('1d5a66'),   # capa
    'D': hexc('11414c'),   # capa sombra
    'E': hexc('0b2c37'),   # capa sombra funda
    'L': hexc('2b6f7b'),   # capa luz
    'G': hexc('d8a640'),   # barra dourada da capa
}
CLEAR = (0, 0, 0, 0)

# ---------- tela ----------
def blank():
    return Image.new('RGBA', (N, N))

def inside(x, y):
    return -OX <= x < N - OX and -OY <= y < N - OY

class Px:
    """Acesso por coordenada da célula original."""
    def __init__(self, img): self.p = img.load()
    def __getitem__(self, xy):
        x, y = xy
        return self.p[x + OX, y + OY] if inside(x, y) else CLEAR
    def __setitem__(self, xy, c):
        x, y = xy
        if inside(x, y): self.p[x + OX, y + OY] = c

def act(view, col):
    out = blank(); out.alpha_composite(ACT.crop((col * 64, view * 64, col * 64 + 64, view * 64 + 64)), (OX, OY)); return out

def walk(view, i):
    """Quadro de caminhada (48 px) na mesma referência dos pés das ações."""
    out = blank(); out.alpha_composite(WALK.crop((i * 48, view * 48, i * 48 + 48, view * 48 + 48)), (OX + 8, OY + 14)); return out

def idle(view, i):
    out = blank(); out.alpha_composite(IDLE.crop((i * 48, view * 48, i * 48 + 48, view * 48 + 48)), (OX + 8, OY + 14)); return out

def shift(img, dx=0, dy=0):
    out = blank(); out.paste(img, (dx, dy), img); return out

def over(*layers):
    out = blank()
    for l in layers:
        if l is not None: out.alpha_composite(l)
    return out

def rows(img, y0, y1):
    """Só as linhas [y0, y1) (coordenadas da célula)."""
    out = blank(); a, b = max(0, y0 + OY), min(N, y1 + OY)
    if b > a: out.alpha_composite(img.crop((0, a, N, b)), (0, a))
    return out

def cols(img, x0, x1):
    out = blank(); a, b = max(0, x0 + OX), min(N, x1 + OX)
    if b > a: out.alpha_composite(img.crop((a, 0, b, N)), (a, 0))
    return out

def lean(img, dx, hip, dy=0):
    """Inclina o tronco: linhas acima do quadril andam dx (e dy) pixels; pernas ficam."""
    return over(rows(img, hip, 99), shift(rows(img, -99, hip), dx, dy))

def crouch(img, hip, n, dx=0):
    """Agacha sem esticar: o tronco desce n pixels e cobre o alto das pernas."""
    return lean(img, dx, hip, n)

def layer_from(points):
    out = blank(); px = Px(out)
    for (x, y), c in points.items(): px[x, y] = c
    return out

def patch(img, art, x, y, flipx=False):
    out = img.copy(); px = Px(out)
    for j, line in enumerate(art.strip('\n').split('\n')):
        line = line.rstrip()
        if flipx: line = line[::-1]
        for i, ch in enumerate(line):
            if ch not in ' .': px[x + i, y + j] = C[ch]
    return out

def opaque(img):
    px = Px(img)
    return {(x, y) for y in YR for x in XR if px[x, y][3]}

def outline(layer, color='K'):
    out = layer.copy(); src = Px(layer); px = Px(out); filled = opaque(layer)
    for (x, y) in filled:
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + a, y + b) not in filled: px[x + a, y + b] = C[color]
    return out

def prune(layer, need=2):
    out = layer.copy(); px = Px(out); filled = opaque(layer)
    for (x, y) in filled:
        n = sum(1 for a in (-1, 0, 1) for b in (-1, 0, 1) if (a or b) and (x + a, y + b) in filled)
        if n < need: px[x, y] = CLEAR
    return out

BAYER4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
def dith(x, y, k):
    """True se o pixel some num pontilhado ordenado de densidade k (0 = nada some, 1 = tudo)."""
    return (BAYER4[y % 4][x % 4] + .5) / 16 < k

def fade(layer, k):
    out = layer.copy(); px = Px(out)
    for (x, y) in opaque(layer):
        if dith(x, y, k): px[x, y] = CLEAR
    return out

# ---------- apagar e mover a lâmina original ----------
def is_pale(p):
    r, g, b, a = p
    return a and r > 175 and g > 130 and b > 60 and (r - b) < 160

def part_mask(img, box, pale=is_pale):
    src = Px(img); x0, y0, x1, y1 = box
    mask = {(x, y) for y in range(y0, y1) for x in range(x0, x1) if pale(src[x, y])}
    ring = set()
    for (x, y) in mask:
        for a in (-1, 0, 1):
            for b in (-1, 0, 1):
                X, Y = x + a, y + b
                if (a or b) and x0 <= X < x1 and y0 <= Y < y1 and (X, Y) not in mask:
                    q = src[X, Y]
                    if q[3] and max(q[:3]) < 60: ring.add((X, Y))
    return mask | ring

def erase_blade(img, box, pale=is_pale, fill=True, mask=None, hard=()):
    """Tira a lâmina sem deixar buraco: onde há corpo acima E abaixo (até 3 px) repete a cor vizinha;
    fora do corpo fica vazio e a borda que aparece ganha contorno. `hard` = retângulos fora do corpo
    que ficam totalmente vazios (restos de contorno da lâmina)."""
    out = img.copy(); px = Px(out); src = Px(img)
    mask = set(mask if mask is not None else part_mask(img, box, pale))
    hardset = {(x, y) for (a, b, c, d) in hard for y in range(b, d) for x in range(a, c)}
    mask |= {q for q in hardset if src[q][3]}
    for (x, y) in sorted(mask):
        if (x, y) in hardset: px[x, y] = CLEAR; continue
        up = next((y - k for k in range(1, 4) if (x, y - k) not in mask and src[x, y - k][3]), None)
        dn = next((y + k for k in range(1, 4) if (x, y + k) not in mask and src[x, y + k][3]), None)
        px[x, y] = src[x, up if (y - up) <= (dn - y) else dn] if (fill and up is not None and dn is not None) else CLEAR
    if hard:
        xs = [b[0] for b in hard] + [b[2] for b in hard] + [box[0], box[2]]
        ys = [b[1] for b in hard] + [b[3] for b in hard] + [box[1], box[3]]
        box = (min(xs), min(ys), max(xs), max(ys))
    x0, y0, x1, y1 = box
    cur = Px(out.copy())
    for y in range(y0 - 1, y1 + 1):
        for x in range(x0 - 1, x1 + 1):
            p = cur[x, y]
            if not p[3] or max(p[:3]) < 60: continue
            if any((x + a, y + b) in mask and not cur[x + a, y + b][3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                px[x, y] = C['K']
    return drop_islands(out)

def drop_islands(img, small=12):
    """Some com restinhos soltos (contorno que sobrou da lâmina apagada)."""
    out = img.copy(); px = Px(out); left = opaque(img)
    while left:
        seed = left.pop(); comp = {seed}; stack = [seed]
        while stack:
            x, y = stack.pop()
            for a in (-1, 0, 1):
                for b in (-1, 0, 1):
                    q = (x + a, y + b)
                    if q in left: left.discard(q); comp.add(q); stack.append(q)
        if len(comp) < small:
            for q in comp: px[q] = CLEAR
    return out

def take_part(img, box, pale=is_pale):
    mask = part_mask(img, box, pale); src = Px(img)
    return layer_from({p: src[p] for p in mask}), erase_blade(img, box, pale, True, mask)

def move_part(img, box, dx, dy=0, pale=is_pale):
    part, body = take_part(img, box, pale)
    return over(body, shift(part, dx, dy))

# ---------- lâminas desenhadas ----------
def blade_h(x, y, L, tipup=True, left=False):
    """Sabre horizontal; (x,y) = guarda; aponta para a direita (ou esquerda)."""
    s = -1 if left else 1
    pts = {(x, y): C['b'], (x, y + 1): C['b'], (x, y + 2): C['d'], (x, y + 3): C['b']}
    for i in range(1, L):
        lift = 1 if (tipup and i >= L - 3) else 0
        pts[(x + s * i, y + 1 - lift)] = C['w'] if i < L - 1 else C['W']
        if i < L - 1: pts[(x + s * i, y + 2 - lift)] = C['o']
    return outline(layer_from(pts))

def blade_v(x, y, L, up=False, curl=1):
    """Sabre vertical; (x,y) = guarda; curl = lado para onde a ponta curva."""
    s = -1 if up else 1
    pts = {(x - 1, y): C['b'], (x, y): C['b'], (x + 1, y): C['d'], (x + 2, y): C['b']}
    for i in range(1, L):
        bend = curl if i >= L - 3 else 0
        pts[(x + bend, y + s * i)] = C['w'] if i < L - 1 else C['W']
        if i < L - 1: pts[(x + 1 + bend, y + s * i)] = C['o']
    return outline(layer_from(pts))

def blade_diag(x, y, L, sx=1, sy=1):
    pts = {(x, y): C['b'], (x + sx, y): C['b'], (x, y + sy): C['b']}
    for i in range(1, L):
        pts[(x + sx * i, y + sy * i)] = C['w'] if i < L - 1 else C['W']
        if i < L - 1: pts[(x + sx * (i + 1), y + sy * i)] = C['o']
    return outline(layer_from(pts))

def hand(x, y):
    return outline(layer_from({(x, y): C['s'], (x + 1, y): C['s'], (x, y + 1): C['S'], (x + 1, y + 1): C['s']}))

# ---------- rastros ----------
def _u(a, a0, span):
    for k in (-360, 0, 360):
        t = (a + k - a0) / span
        if 0 <= t <= 1: return t
    return None

def crescent(cx, cy, R, thick, a0, a1, lead=1.0, tail=.35, hot=True, power=.55, ry=None):
    """Meia-lua em volta de (cx,cy): raio externo R (ry = raio vertical, para elipses), de a0 a a1
    graus (tela: 0 = direita, 90 = baixo). lead = fração já percorrida. Engrossa da cauda à ponta.
    thick é a espessura máxima em pixels medida no raio maior."""
    pts = {}; span = a1 - a0; ry = ry or R; big = max(R, ry)
    for y in YR:
        for x in XR:
            dx, dy = (x + .5 - cx) / R, (y + .5 - cy) / ry
            r = math.hypot(dx, dy)
            if r > 1.0 or r == 0: continue
            u = _u(math.degrees(math.atan2(dy, dx)), a0, span)
            if u is None or u > lead: continue
            v = u / max(lead, 1e-6)
            th = (thick / big) * (v ** power) * (1 - .5 * max(0, v - .88) / .12)
            d = 1 - r
            scale = math.hypot(R * dx / r, ry * dy / r)       # pixels por unidade nessa direção
            if d > th or th * scale < .6: continue
            if tail and v < tail and dith(x, y, 1 - v / tail): continue
            dpx, thpx = d * scale, th * scale
            if dpx < 1: col = 'g' if v < .5 else ('y' if hot else 'g')
            elif dpx < 2 and thpx > 2.5: col = 'W' if (hot and v > .55) else 'c'
            elif dpx > thpx - 1: col = 'd' if v < .4 else 'g'
            else: col = 'c'
            pts[(x, y)] = C[col]
    return prune(layer_from(pts))

def crescent_fade(cx, cy, R, a0, a1, k=.4, width=2.2, ry=None):
    """Rastro dissipando: só a borda externa, pontilhada, mais rala na cauda."""
    pts = {}; span = a1 - a0; ry = ry or R
    for y in YR:
        for x in XR:
            dx, dy = (x + .5 - cx) / R, (y + .5 - cy) / ry
            r = math.hypot(dx, dy); d = (1 - r) * R
            if d < 0 or d > width: continue
            u = _u(math.degrees(math.atan2(dy, dx)), a0, span)
            if u is None: continue
            if dith(x, y, k + (1 - k) * max(0, .5 - u) / .5 + (.2 if d > 1.2 else 0)): continue
            pts[(x, y)] = C['c' if d >= 1 else 'g']
    return prune(layer_from(pts), 1)

def needle(x0, y, L, dirn='right', stage=0, fadek=0.0):
    """Estocada: agulha de luz afilada; (x0,y) = base. Na horizontal o eixo fica entre y e y+1;
    na vertical, entre x0 e x0+1. stage 0 = forte, 1 = encolhendo."""
    pts = {}
    def put(s, n, c):
        if dirn == 'right': X, Y = x0 + s, y + n
        elif dirn == 'down': X, Y = x0 + n, y + s
        else: X, Y = x0 + n, y - s
        if not (fadek and dith(X, Y, fadek)): pts[(X, Y)] = C[c]
    if stage == 0:
        for s in range(0, L):
            u = s / L
            put(s, 0, 'W' if u > .12 else 'c'); put(s, 1, 'c' if u < .72 else 'W')
            if u < .8: put(s, -1, 'g' if u > .12 else 'd'); put(s, 2, 'g' if u > .12 else 'd')
            if .2 < u < .5: put(s, -2, 'y' if s % 3 else 'g'); put(s, 3, 'y' if s % 3 else 'g')
        put(L, 0, 'W')
        for s in range(L - 8, L - 4): put(s, -4, 'c' if s % 2 else 'g')
        for s in range(L - 6, L - 2): put(s, 5, 'c' if s % 2 else 'g')
    else:
        for s in range(2, L):
            u = s / L
            if dith(s, 0, max(0, .6 - u)): continue
            put(s, 0, 'W' if u > .6 else 'c'); put(s, 1, 'g' if u < .6 else 'c')
    return layer_from(pts)

GLINT = """
...W...
...c...
.c.W.c.
WcWWWcW
.c.W.c.
...c...
...W...
"""
GLINT_S = """
..W..
.cWc.
WWWWW
.cWc.
..W..
"""

def glint(x, y, small=False):
    return patch(blank(), GLINT_S if small else GLINT, x - (2 if small else 3), y - (2 if small else 3))

def impact(cx, gy, stage):
    """Batida da lâmina no chão. 0 = clarão e faíscas; 1 = poeira e brasas; 2 = restos."""
    pts = {}
    def put(x, y, c): pts[(x, y)] = C[c]
    if stage == 0:
        for dx in range(-3, 4):
            for dy in range(-2, 1):
                if abs(dx) + abs(dy) * 1.6 <= 3.2: put(cx + dx, gy + dy, 'W' if abs(dx) + abs(dy) <= 1.6 else 'y')
        for (ax, ay), n in zip([(-1, -1), (1, -1), (0, -1), (-2, -1), (2, -1)], (4, 4, 5, 3, 3)):
            for t in range(2, 2 + n):
                put(cx + round(ax * t * (1 if abs(ax) < 2 else .9)), gy + round(ay * t * (.9 if abs(ax) == 2 else 1)), 'W' if t < 3 + n // 2 else 'y')
        for dx in (-6, -5, 5, 6): put(cx + dx, gy, 'y')
        put(cx - 7, gy, 'g'); put(cx + 7, gy, 'g')
        for x, y in ((-5, -4), (6, -5), (-8, -2), (8, -2)): put(cx + x, gy + y, 'U')
    elif stage == 1:
        for dx in range(-11, 12):
            for dy in range(-3, 1):
                d = abs(dx) / 11
                if dy < -3 + d * 2.5 or abs(dx) < 2: continue
                if dith(cx + dx, gy + dy, .25 + .6 * d + (.25 if dy == -3 else 0)): continue
                put(cx + dx, gy + dy, 'u' if (dx + dy) % 3 else 'U')
        for x, y, c in ((-7, -6, 'y'), (-3, -9, 'W'), (2, -10, 'y'), (6, -7, 'W'), (9, -4, 'g'), (-10, -4, 'g')):
            put(cx + x, gy + y, c)
        put(cx, gy, 'y'); put(cx - 1, gy, 'g'); put(cx + 1, gy, 'g')
    else:
        for dx in range(-13, 14):
            for dy in range(-2, 1):
                d = abs(dx) / 13
                if dy < -2 + d * 2 or abs(dx) < 3: continue
                if dith(cx + dx, gy + dy, .55 + .4 * d): continue
                put(cx + dx, gy + dy, 'u')
        for x, y, c in ((-8, -9, 'g'), (-2, -12, 'y'), (5, -11, 'g'), (10, -7, 'd')): put(cx + x, gy + y, c)
    for i in range(-4, 5):
        if abs(i) in (0, 2, 3, 4): put(cx + i, gy + 1 + (1 if abs(i) == 4 else 0), 'r')
    return layer_from(pts)

def L(body, front=(), back=()):
    """Quadro em camadas: (atrás do corpo, corpo, na frente). Rastros, faíscas e poeira ficam fora do
    corpo para trocar de cor com a runa da arma sem mexer no desenho dela."""
    return (over(*back), body, over(*front))

# Runas: troca de paleta só nas cores do rastro (poeira e rachadura não mudam).
RUNES = {
    'ember': {'W': 'fff1cf', 'c': 'ffd08a', 'y': 'ffb45a', 'g': 'ff7328', 'd': 'd4501c'},
    'frost': {'W': 'f2fdff', 'c': 'c8f2ff', 'y': '8fe3ff', 'g': '4ad8ff', 'd': '2a9fd0'},
}

def recolor(img, rune):
    swap = {C[k][:3]: hexc(v) for k, v in RUNES[rune].items()}
    out = img.copy(); p = out.load()
    for y in range(out.size[1]):
        for x in range(out.size[0]):
            q = p[x, y]
            if q[3] and q[:3] in swap: p[x, y] = swap[q[:3]]
    return out

def save_sheet(frames_rows, path):
    W = max(len(r) for r in frames_rows) * N; H = len(frames_rows) * N
    out = Image.new('RGBA', (W, H))
    for j, r in enumerate(frames_rows):
        for i, f in enumerate(r): out.alpha_composite(f, (i * N, j * N))
    out.save(path)
    return out

def extend_edge(img, profile, side='left', dy=0):
    """Estica a silhueta para fora numa aba (capa ao vento) sem escalar nada: cada linha y ganha
    profile[y] pixels novos, preenchidos repetindo os 3 primeiros pixels internos da própria linha,
    e a aba recebe contorno. dy desloca a aba inteira (ondular)."""
    px = Px(img); fill = {}
    for y, w in profile.items():
        if w <= 0: continue
        xs = [x for x in XR if px[x, y][3]]
        if not xs: continue
        if side == 'left':
            e = min(xs); inner = [px[e + 1 + k, y] for k in range(3)]
            for k in range(w): fill[(e - w + k + 1, y + dy)] = inner[(w - k - 1) % 3]
        else:
            e = max(xs); inner = [px[e - 1 - k, y] for k in range(3)]
            for k in range(w): fill[(e + w - k - 1, y + dy)] = inner[(w - k - 1) % 3]
    fill = {k: v for k, v in fill.items() if v[3]}
    flap = outline(layer_from(fill))
    return over(flap, img)

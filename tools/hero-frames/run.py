# Corrida: parte dos 8 quadros da caminhada, sem redesenhar nem esticar o corpo.
#  - vista de lado: tronco inclinado para a frente (cabeça 2 px, peito 1 px);
#  - fase de voo: os dois pés saem do chão 1 px; no apoio o corpo afunda 1 px (só sobreposição);
#  - de frente e de costas: a barra da capa abre de um lado e do outro, alternando com a passada.
from hero_anim import *

HIP = 51
# apoio (afunda), neutro, voo (sobe) — casado com as passadas da caminhada (0 e 3 são os apoios largos)
BOB = {0: 1, 1: 0, 2: -1, 3: 1, 4: 0, 5: -1, 6: -1, 7: 0}
HEM = [{49: 1, 50: 1, 51: 2, 52: 2}, {50: 1, 51: 1, 52: 1}, {}, {}]

def bob(body, i):
    dy = BOB[i]
    return crouch(body, HIP, 1) if dy > 0 else shift(body, 0, dy)

def run_side(i):
    f = walk(SIDE, i)
    leaned = over(rows(f, 44, 99), shift(rows(f, 37, 44), 1, 0), shift(rows(f, -99, 37), 2, 0))
    return bob(leaned, i)

def run_fb(view, i):
    f = walk(view, i)
    body = extend_edge(extend_edge(f, HEM[i % 4], 'left'), HEM[(i + 2) % 4], 'right')
    return bob(body, i)

def run_frames():
    return [[run_fb(DOWN, i) for i in range(8)], [run_fb(UP, i) for i in range(8)], [run_side(i) for i in range(8)]]

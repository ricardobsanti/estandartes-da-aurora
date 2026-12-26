# Vistas de frente (DOWN) e de costas (UP).
from hero_anim import *

HIP = 51

# ---------- frente ----------
D_ARC = dict(cx=31, cy=48.5, R=18.5, ry=6.4)

def d_arc(lead, hot=True):
    a = D_ARC   # da esquerda (180) passando pela frente (90) até a direita (0)
    return crescent(a['cx'], a['cy'], a['R'], 8.5, 182, -4, lead=lead, tail=.42, hot=hot, power=.6, ry=a['ry'])

def d_fade():
    a = D_ARC
    return crescent_fade(a['cx'], a['cy'], a['R'], 182, -4, k=.3, width=2.4, ry=a['ry'])

def down_free():
    # lâmina baixa à esquerda some, a mão fica
    return erase_blade(act(DOWN, 0), (14, 47, 26, 56), hard=[(10, 49, 26, 58)])

def down_corte():
    b1, b4, b5 = act(DOWN, 1), act(DOWN, 4), act(DOWN, 5)
    fa = d_fade()
    return [
        L(lean(b1, -1, HIP)),                     # recolhe para a esquerda, tronco gira junto
        L(down_free(), [d_arc(.56)]),
        L(b4, [d_arc(1.0)]),
        L(b4, [rows(fa, 50, 99)], [rows(fa, -99, 50)]),
        L(b4), L(b5),
    ]

def down_estocada():
    b0, b5 = act(DOWN, 0), act(DOWN, 5)
    # estocada para a câmera: corpo avança 1 px, lâmina aponta para baixo à frente das pernas
    body = erase_blade(shift(down_free(), 0, 1), (22, 44, 30, 50))
    thrust = over(body, blade_v(27, 50, 10), hand(26, 48))
    return [
        L(b0),
        L(move_part(b0, (14, 43, 29, 56), 2, -3)),          # recolhe: mão e lâmina sobem 3 px
        L(thrust, [needle(27, 56, 13, dirn='down')]),
        L(thrust, [needle(27, 56, 11, dirn='down', stage=1), glint(28, 68, small=True)]),
        L(shift(b0, 0, 1)), L(b5),
    ]

def down_pesado():
    b1, b2, b5 = act(DOWN, 1), act(DOWN, 2), act(DOWN, 5)
    body2 = erase_blade(b2, (16, 19, 32, 31))
    low = crouch(erase_blade(down_free(), (22, 44, 30, 50)), HIP, 2)
    stab = over(blade_v(23, 50, 9), hand(22, 48))
    return [
        L(b1), L(b2),
        L(b2, [glint(29, 21)]),
        # meia-lua do alto até o chão, pelo lado da espada, sem cobrir o rosto
        L(body2, [crescent(31, 39, 20, 6, -100, -258)]),
        L(crouch(body2, HIP, 1), [crescent_fade(31, 39, 20, -100, -258, k=.25, width=2.6)]),
        L(over(low, stab), [impact(24, 59, 0)]),
        L(over(low, stab), [impact(24, 59, 1)]),
        L(crouch(act(DOWN, 0), HIP, 1), [impact(24, 59, 2)]),
        L(b5),
    ]

# ---------- costas ----------
U_ARC = dict(cx=31, cy=45, R=21, ry=11)

def u_arc(lead, hot=True):
    a = U_ARC   # da esquerda (180) por trás da cabeça (270) até a direita (360)
    return crescent(a['cx'], a['cy'], a['R'], 8, 178, 364, lead=lead, tail=.42, hot=hot, power=.75, ry=a['ry'])

def u_fade():
    a = U_ARC
    return crescent_fade(a['cx'], a['cy'], a['R'], 178, 364, k=.3, width=2.4, ry=a['ry'])

def up_free():
    return erase_blade(act(UP, 0), (36, 42, 48, 54), hard=[(39, 41, 52, 56), (37, 48, 39, 56)])

def up_corte():
    b4, b5 = act(UP, 4), act(UP, 5)
    free = up_free()
    # o rastro passa à frente dela (o lado de lá): fica atrás do corpo
    return [
        L(lean(over(blade_h(17, 44, 11, left=True), free), -1, HIP)),  # só a lâmina sai pelo lado da capa
        L(free, [], [u_arc(.56)]),
        L(b4, [], [u_arc(1.0)]),
        L(b4, [], [u_fade()]),
        L(b4), L(b5),
    ]

def up_estocada():
    b0, b5 = act(UP, 0), act(UP, 5)
    body = shift(up_free(), 0, -1)                                   # avança 1 px para longe
    thrust = over(blade_v(41, 37, 13, up=True, curl=-1), body)       # lâmina sai por trás do capuz
    return [
        L(b0),
        L(move_part(b0, (36, 42, 48, 54), -1, 2)),                   # puxa para trás (para a câmera)
        L(thrust, [needle(40, 28, 13, dirn='up')]),
        L(thrust, [needle(40, 28, 11, dirn='up', stage=1), glint(41, 16, small=True)]),
        L(shift(b0, 0, -1)), L(b5),
    ]

def up_pesado():
    b1, b2, b5 = act(UP, 1), act(UP, 2), act(UP, 5)
    body2 = erase_blade(b2, (28, 17, 40, 26))
    low = crouch(up_free(), HIP, 2)
    stab = blade_diag(40, 42, 7, 1, 1)
    return [
        L(b1), L(b2),
        L(b2, [glint(32, 19)]),
        # meia-lua do alto até o chão à frente-direita (lado da espada)
        L(body2, [crescent(33, 31, 16, 5.5, -100, 62)]),
        L(crouch(body2, HIP, 1), [crescent_fade(33, 31, 16, -100, 62, k=.25, width=2.6)]),
        L(over(low, stab), [impact(47, 49, 0)]),
        L(over(low, stab), [impact(47, 49, 1)]),
        L(crouch(act(UP, 0), HIP, 1), [impact(47, 49, 2)]),
        L(b5),
    ]

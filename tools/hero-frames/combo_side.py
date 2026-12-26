# Vista de lado (virada para a direita; a esquerda é o espelho feito no jogo).
from hero_anim import *

HIP = 51  # primeira linha das pernas na vista de lado
FLAT = dict(cx=31, cy=47.5, R=20.5, ry=6.2)

def flat_arc(lead, hot=True):
    """Rastro horizontal achatado passando pela frente das pernas, de trás (180°) até a frente (0°)."""
    return crescent(FLAT['cx'], FLAT['cy'], FLAT['R'], 9.2, 182, -4, lead=lead, tail=.42, hot=hot, power=.6, ry=FLAT['ry'])

def flat_fade():
    return crescent_fade(FLAT['cx'], FLAT['cy'], FLAT['R'], 182, -4, k=.3, width=2.4, ry=FLAT['ry'])

def side_corte():
    b0, b4, b5 = act(SIDE, 0), act(SIDE, 4), act(SIDE, 5)
    free = erase_blade(b0, (33, 44, 47, 53))            # sem a lâmina, mão na cintura
    fa = flat_fade()
    return [
        # recolhe: lâmina cruza o corpo e aparece atrás das costas; peso para trás
        L(lean(over(free, blade_h(31, 46, 17, left=True)), -1, HIP)),
        # rastro nascendo pela frente das pernas
        L(free, [flat_arc(.58)]),
        # corte completo: corpo no fim do giro, lâmina à frente
        L(b4, [flat_arc(1.0)]),
        # rastro se desfazendo (a metade de trás passa por trás do corpo)
        L(b4, [rows(fa, 50, 99)], [rows(fa, -99, 50)]),
        L(b4), L(b5),
    ]

def side_estocada():
    b0, b4, b5 = act(SIDE, 0), act(SIDE, 4), act(SIDE, 5)
    thrust = lean(b4, 2, HIP)                            # tronco avança 2 px
    return [
        L(lean(b0, -1, HIP)),
        # guarda recolhida: mão e lâmina puxadas 4 px para trás
        L(lean(move_part(b0, (29, 43, 47, 53), -4), -1, HIP)),
        # agulha de luz sai da ponta
        L(thrust, [needle(51, 49, 14)]),
        # agulha encolhe num fio e a ponta faísca
        L(thrust, [needle(51, 49, 12, stage=1), glint(63, 49, small=True)]),
        L(lean(b4, 1, HIP)), L(b5),
    ]

def side_pesado():
    b1, b2, b3, b4, b5 = (act(SIDE, i) for i in (1, 2, 3, 4, 5))
    body2 = erase_blade(b2, (19, 18, 34, 31))
    low = crouch(erase_blade(b4, (40, 44, 53, 53)), HIP, 2, 1)   # tronco abaixa 2 px
    stab = blade_diag(42, 50, 8, 1, 1)                           # lâmina crava no chão à frente
    return [
        L(b1), L(b2),
        L(b2, [glint(30, 21)]),
        # meia-lua por cima da cabeça, de trás para a frente
        L(body2, [crescent(31, 38, 17, 5, -168, -30)]),
        L(b3),
        L(over(low, stab), [impact(50, 57, 0)]),
        L(over(low, stab), [impact(50, 57, 1)]),
        L(crouch(b4, HIP, 1), [impact(50, 57, 2)]),
        L(b5),
    ]

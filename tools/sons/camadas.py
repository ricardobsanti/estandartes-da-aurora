"""Mistura em camadas dos sons de combate (ataque + corpo + subgrave + detritos).

Uso: python tools/sons/camadas.py <pasta-dos-wav> <ffmpeg> [nome...]
A pasta tem as amostras CC0 já decodificadas em WAV mono 44,1 kHz, com o nome <pacote>__<arquivo>.wav
(pacotes e autores em dist/kalandra/sons/ORIGEM.md). Os picos das camadas caem juntos no instante do golpe.
"""
import os, subprocess, sys, wave
import numpy as np

SR = 44100
SRC, FF = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'dist', 'kalandra', 'sons')
HIT = .012  # instante do golpe dentro do arquivo
rng = np.random.default_rng(20261227)


def band(a, lo=None, hi=None):
    """Passa-faixa suave no espectro."""
    n = len(a) + 2048
    f, q = np.fft.rfft(a, n), np.fft.rfftfreq(n, 1 / SR)
    if lo: f *= 1 / np.sqrt(1 + (lo / np.maximum(q, 1)) ** 6)
    if hi: f *= 1 / np.sqrt(1 + (q / hi) ** 6)
    return np.fft.irfft(f, n)[:len(a)]


def amostra(nome, rate=1., lo=None, hi=None, fim=None):
    w = wave.open(os.path.join(SRC, nome + '.wav'))
    a = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
    e = np.abs(a); a = a[max(0, np.argmax(e > .02 * e.max()) - 40):]
    if rate != 1: a = np.interp(np.arange(0, len(a) - 1, rate), np.arange(len(a)), a)
    if lo or hi: a = band(a, lo, hi)
    if fim: a = a[:int(fim * SR)].copy(); k = max(1, len(a) // 2); a[-k:] *= np.linspace(1, 0, k) ** 1.5
    return a / (np.abs(a).max() + 1e-9)


def sub(f0, f1, d, ataque=.002):
    """Corpo grave: seno que cai de altura, com o estalo do couro no começo."""
    t = np.arange(int(d * SR)) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 16)
    # A saturação cria harmônicos: o peso aparece também em caixas pequenas, que não tocam 40 Hz.
    return np.tanh(2.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2 / d)) * np.minimum(1, t / ataque) * np.exp(-t * 3 / d) * .62


def ar(d, lo, hi, curva=(0, 1, 0), pico=.4):
    t = np.linspace(0, 1, int(d * SR))
    return band(rng.standard_normal(len(t)), lo, hi) * np.interp(t, [0, pico, 1], curva) ** 1.6 * 2.2


def detritos(d, n, lo, hi, dens=2.2):
    """Cacos que caem: grãos curtos cada vez mais raros."""
    a = np.zeros(int((d + .1) * SR))
    for u in rng.random(n) ** dens:
        g = int(rng.uniform(.003, .016) * SR); i = int(u * d * SR)
        a[i:i + g] += rng.standard_normal(g) * np.exp(-np.arange(g) / g * 5) * (1 - u) * rng.uniform(.3, 1)
    a = band(a, lo, hi); return a / (np.abs(a).max() + 1e-9)


def sino(f, d, parciais=((1, 1), (2.76, .45), (5.4, .22), (8.9, .1))):
    t = np.arange(int(d * SR)) / SR
    return sum(v * np.sin(2 * np.pi * f * m * t) * np.exp(-t * 5 * m ** .5 / d) for m, v in parciais) * np.minimum(1, t / .002)


def P(sinal, ganho, t=0., pico=False):
    """Camada: `pico` alinha o ponto mais alto ao golpe; senão é o começo."""
    return sinal, ganho, t, pico


def mistura(camadas, d=None, forca=1.5, sala=.12, teto=.89):
    itens = []
    for s, g, t, p in camadas:
        at = HIT + t
        if p:  # alinha o pico; o que vinha antes é aparado, porque a resposta tem de ser imediata
            k = np.argmax(np.abs(s)); corte = max(0, k - int(at * SR)); s = s[corte:].copy(); at -= (k - corte) / SR
            r = min(len(s), 90); s[:r] *= np.linspace(0, 1, r) if corte else 1
        itens.append((s * g, max(0, at)))
    n = int((d or max(at + len(s) / SR for s, at in itens) + .02) * SR)
    m = np.zeros(n + SR)
    for s, at in itens:
        i = int(at * SR); m[i:i + len(s)] += s[:len(m) - i]
    if sala:  # paredes de pedra próximas
        seco = m.copy()
        for ms, g in ((13, .5), (23, .4), (37, .3), (58, .22), (83, .14)):
            k = int(ms * SR / 1000); m[k:] += band(seco, 200, 3600)[:-k] * g * sala * 2
    m = m[:n]; m = np.tanh(m / (np.abs(m).max() + 1e-9) * forca * 1.2)
    m[:60] *= np.linspace(0, 1, 60); k = min(n // 3, int(.12 * SR)); m[-k:] *= np.linspace(1, 0, k)
    return m / np.abs(m).max() * teto


A = amostra
S = {}
# Lâmina de luz: sopro do corpo, gume e um fio de brilho.
for i, (sw, r, sd, g) in enumerate((('swish__swish-1', .8, 'espada__sword.3', .2), ('swish__swish-4', .92, 'espada__sword.4', .22), ('swish__swish-8', .86, 'espada__sword.6', .17), ('swish__swish-6', .74, 'espada__sword.7', .2))):
    S[f'lamina-{i+1}'] = lambda sw=sw, r=r, sd=sd, g=g: mistura([P(A(sw, r), .85, .05, True), P(A(sd, 1.04, 2600), g, .055, True), P(ar(.2, 900, 5200), .3)], .42, 1.2, .08)
S['lamina-pesada'] = lambda: mistura([P(A('swish__swish-7', .55), .9, .1, True), P(A('swish__swish-5', .46), .7, .16, True), P(A('espada__sword.9', .8, 1800), .3, .13, True), P(ar(.42, 260, 2600, pico=.5), .5)], .62, 1.3, .1)

# Impacto por matéria do corpo atingido.
CARNE = (('impacto__qubodupImpactMeat01', 1.05, 'espada__sword.6', 'cem2__hit_01'), ('impacto__qubodupImpactMeat02', .95, 'espada__sword.8', 'cem__slam_04'),
         ('impacto__qubodupImpactMeat01', .84, 'espada__sword.2', 'cem2__hit_02'), ('impacto__qubodupImpactMeat02', 1.12, 'espada__sword.5', 'cem2__wood_hit_02'))
for i, (a, r, c, b) in enumerate(CARNE):
    S[f'golpe-carne-{i+1}'] = lambda a=a, r=r, c=c, b=b: mistura([P(A(a, r), .9, 0, True), P(A(c, .95, 1500, 9000, .22), .42, 0, True), P(A(b, .85, None, 1400), .7, .004, True), P(sub(150, 52, .2), .75)], .46, 1.9)
PEDRA = (('cem__slam_04', 'metal__wood_falling_03', .8), ('metal__wood_hit_09', 'metal__wood_falling_01', .66), ('cem__slam_06', 'metal__wood_falling_06', .6))
for i, (b, cai, r) in enumerate(PEDRA):
    S[f'golpe-pedra-{i+1}'] = lambda b=b, cai=cai, r=r: mistura([P(A('impacto__qubodupImpactStone', .92 + r * .1), 1, 0, True), P(A(b, .8), .7, .003, True), P(A(cai, r, 300, 4200), .3, .05), P(detritos(.42, 46, 1200, 7000), .32, .02), P(sub(130, 44, .26), .7), P(A('espada__sword.6', .8, 3000, None, .1), .25, 0, True)], .72, 1.8)
VIDRO = (('cem2__glass_01', 'cem2__glass_05', 1), ('cem2__glass_04', 'cem2__glass_03', 1.1), ('cem__glass_04', 'cem2__glass_06', .94))
for i, (a, b, r) in enumerate(VIDRO):
    S[f'golpe-vidro-{i+1}'] = lambda a=a, b=b, r=r: mistura([P(A(a, r), .75, 0, True), P(A(b, r * .9, 900), .42, .02), P(A('impacto__qubodupImpactWood', .8, None, 2200), .7, 0, True), P(sub(170, 62, .16), .6), P(detritos(.4, 30, 3500, 12000), .2, .03), P(sino(2350 * r, .5), .09, .01)], .72, 1.6)
LENHO = (('metal__wood_breaking_01', 'metal__wood_hit_08'), ('metal__wood_breaking_02', 'metal__wood_slam_01'), ('metal__wood_cracking_04', 'cem2__wood_hit_01'))
for i, (a, b) in enumerate(LENHO):
    S[f'golpe-lenho-{i+1}'] = lambda a=a, b=b: mistura([P(A(a, .86), .75, .004, True), P(A(b, .84), .85, 0, True), P(A('espada__sword.8', .9, 1800, None, .16), .3, 0, True), P(sub(140, 50, .2), .7)], .6, 1.8)
CASCA = ('metal__metal_hit_03', 'cem__metal_03')
for i, b in enumerate(CASCA):
    S[f'golpe-casca-{i+1}'] = lambda b=b: mistura([P(A('impacto__qubodupImpactMetal', .9), .7, 0, True), P(A('metal__wood_hit_04', .8), .7, 0, True), P(A(b, .82), .5, .003, True), P(sub(160, 58, .18), .6)], .55, 1.7)

# Peso extra: soma-se ao impacto no golpe final, na quebra de guarda e no golpe conjunto.
S['peso-1'] = lambda: mistura([P(A('bang__cannon_01', .72, None, 1600), .9, 0, True), P(A('cem__slam_02', .8), .8, .004, True), P(A('cem__metal_08', .62), .45, .01, True), P(sub(96, 30, .7), 1), P(detritos(.6, 50, 500, 4200), .3, .05)], 1.1, 2.1, .2)
S['peso-2'] = lambda: mistura([P(A('bang__bang_03', .62, None, 1500), .9, 0, True), P(A('criat2__stomp_01', .8), .8, 0, True), P(A('metal__metal_slam_01', .7), .5, .006, True), P(sub(84, 28, .8), 1), P(detritos(.7, 60, 400, 3600), .3, .06)], 1.2, 2.1, .2)
S['critico'] = lambda: mistura([P(A('choque__sword_clash.4', .86, 1400), .6, 0, True), P(A('cem2__glass_04', .8), .4, 0, True), P(A('bang__bang_02', .8, None, 2600), .85, 0, True), P(sub(110, 34, .5), .95), P(sino(1568, .9), .2, .012), P(sino(2349, .8), .12, .03), P(ar(.5, 2500, 11000, (1, .5, 0)), .16)], 1.05, 1.9, .2)

# Aurora ferida: pancada abafada no corpo, tecido, fivela do manto e o ar que sai.
HEROI = (('impacto__qubodupImpactMeat02', .82, 'cem__metal_02'), ('impacto__qubodupImpactMeat01', .72, 'metal__metal_hit_05'), ('cem2__hit_01', .8, 'cem2__metal_06'))
for i, (a, r, m) in enumerate(HEROI):
    S[f'ferida-{i+1}'] = lambda a=a, r=r, m=m: mistura([P(A(a, r), 1, 0, True), P(A('cem__slam_04', .72, None, 1500), .7, .003, True), P(A(m, .8, 1500), .16, .012, True), P(ar(.22, 500, 2600, (1, .4, 0)), .35, .02), P(sub(120, 40, .34), .95), P(sino(311, .5, ((1, 1), (1.06, .7))), .16)], .72, 2, .14)
S['ferida-grave'] = lambda: mistura([P(A('impacto__qubodupImpactMeat02', .66), 1, 0, True), P(A('bang__cannon_01', .66, None, 1300), .8, 0, True), P(A('metal__metal_slam_01', .8), .35, .008, True), P(sub(100, 27, .8), 1), P(sino(233, 1.1, ((1, 1), (1.06, .8), (2.02, .3))), .24, .01), P(detritos(.4, 30, 600, 3800), .22, .04)], 1.25, 2.2, .22)

# Guarda e aparada.
S['guarda-1'] = lambda: mistura([P(A('choque__sword_clash.5', .7), .55, 0, True), P(A('impacto__qubodupImpactMetal', .8), .85, 0, True), P(A('cem__slam_04', .8, None, 1400), .7, .002, True), P(sub(150, 56, .2), .6)], .7, 1.8)
S['guarda-2'] = lambda: mistura([P(A('choque__sword_clash.8', .74), .5, 0, True), P(A('metal__metal_hit_03', .78), .8, 0, True), P(A('cem2__wood_hit_01', .8), .7, 0, True), P(sub(140, 52, .2), .6)], .7, 1.8)
S['aparada'] = lambda: mistura([P(A('choque__sword_clash.1', .94), .8, 0, True), P(A('choque__sword_clash.9', .72), .5, .008, True), P(A('bang__shot_02', .8, None, 3000), .4, 0, True), P(sub(170, 60, .22), .6), P(sino(1318, 1.2), .24, .004), P(sino(1976, 1.1), .16, .02), P(ar(.4, 4000, 12000, (1, .4, 0)), .14)], 1.25, 1.6, .22)
S['quebra'] = lambda: mistura([P(A('cem__glass_04', .8), .5, 0, True), P(A('metal__wood_breaking_01', .72), .6, 0, True), P(A('bang__bang_06', .74, None, 2400), .85, 0, True), P(A('metal__metal_falling_02', .9, 900), .2, .08), P(sub(100, 32, .6), .9), P(detritos(.7, 70, 1500, 9000), .35, .04)], 1.15, 1.9, .2)

# Elementos.
S['fogo-explode'] = lambda: mistura([P(A('bang__bang_01', .74), .85, 0, True), P(A('bang__cannon_04', .7, None, 1800), .7, 0, True), P(ar(.9, 160, 1900, (1, .55, 0), .12), .55), P(detritos(.9, 90, 1800, 9000, 1.3), .28, .06), P(sub(95, 32, .6), .85)], 1.25, 1.9, .16)
S['gelo-parte'] = lambda: mistura([P(A('cem2__glass_02', .86), .6, .02, True), P(A('cem__glass_04', .7), .6, 0, True), P(A('cem2__glass_05', .66), .45, .07), P(A('cem2__glass_06', 1.2), .25, .16), P(A('bang__bang_05', .8, None, 2000), .7, 0, True), P(sub(150, 46, .3), .65), P(detritos(.9, 80, 4000, 13000, 1.6), .3, .05), P(sino(2093, 1), .1, .02)], 1.25, 1.6, .2)
S['agua-explode'] = lambda: mistura([P(A('agua__splash_07', .72), .8, 0, True), P(A('agua__splash_05', .8), .6, .02, True), P(A('agua__splash_04', .8), .5, .05, True), P(A('bang__cannon_01', .7, None, 700), .7, 0, True), P(sub(110, 36, .5), .8)], 1.2, 1.7, .16)
S['vento-corta'] = lambda: mistura([P(A('cem2__air_03', .8), .6, .04, True), P(A('swish__swish-3', .66), .7, .05, True), P(A('swish__swish-9', .8), .6, .12, True), P(ar(.55, 700, 6200, pico=.25), .5), P(A('espada__sword.10', 1.05, 3000), .24, .06, True), P(sub(120, 60, .18), .4, .05)], .8, 1.4, .14)
S['terra-parte'] = lambda: mistura([P(A('cem__slam_02', .72), .9, 0, True), P(A('bang__cannon_01', .62, None, 1100), .8, 0, True), P(A('metal__wood_falling_05', .5, 200, 3000), .5, .05), P(detritos(.9, 90, 300, 3000, 1.5), .5, .03), P(sub(80, 27, .8), 1)], 1.35, 2, .2)
S['luz-explode'] = lambda: mistura([P(A('bang__cannon_01', .7, None, 1500), .85, 0, True), P(A('choque__sword_clash.3', .6, 1800), .35, 0, True), P(ar(1.2, 2200, 12000, (1, .4, 0), .08), .3), P(sub(90, 30, .8), 1), *[P(sino(f, 1.5), .15, .01 + k * .035) for k, f in enumerate((587, 880, 1175, 1760))]], 1.7, 1.8, .24)
S['toxina'] = lambda: mistura([P(A('agua__slime_07', .8), .7, 0, True), P(A('agua__splash_11', .7), .4, .02), P(ar(.6, 300, 1700, (1, .6, 0), .15), .5), P(sub(130, 50, .25), .6)], .8, 1.5)

# Vozes de chefes: camadas de criaturas em alturas diferentes viram um só peito.
S['rugido-pedra'] = lambda: mistura([P(A('criat2__roar_05', .62), .9, .1), P(A('criat__roar_02', .7), .8, .06), P(A('monstro2__monster-1', .6), .6, .1), P(A('criat__monster_04', .8), .5), P(A('metal__wood_falling_05', .4, 150, 2200), .25, .1), P(sub(62, 36, 1.5, .2), .6)], 2.1, 2, .3)
S['rugido-fera'] = lambda: mistura([P(A('criat2__roar_06', .66), .9, .05), P(A('criat2__roar_04', .72), .7, .08), P(A('monstro2__monster-13', .62), .6, .1), P(A('criat2__monster_20', .8), .5), P(sub(70, 40, 1.2, .15), .5)], 1.8, 1.9, .28)
S['rugido-lamina'] = lambda: mistura([P(A('criat__scream_01', .6, 300), .6, .04), P(A('criat__scream_02', .5, 200), .5, .09), P(A('criat2__monster_17', .66), .5, .02), P(A('criat2__roar_04', .85), .5, .05), P(A('choque__sword_clash.7', .6, 1500), .22, .02), P(sub(75, 46, .9, .1), .4)], 1.7, 1.6, .28)
S['rugido-fundo'] = lambda: mistura([P(A('criat__monster_07', .62), .9, .04), P(A('criat2__monster_20', .66), .7, .08), P(A('agua__splash_11', .5, 150, 2400), .4, .05), P(A('criat2__roar_05', .8, None, 1800), .5, .1), P(sub(58, 34, 1.4, .2), .6)], 2, 1.9, .3)
S['queda-chefe'] = lambda: mistura([P(A('criat2__roar_05', .5), .7), P(A('criat2__die_03', .55), .6, .1), P(A('cem__slam_02', .6), .9, .78, True), P(A('bang__cannon_01', .55, None, 1100), .8, .78, True), P(sub(72, 24, 1.1), 1, .78), P(detritos(1.1, 100, 300, 5000, 1.4), .4, .82)], 2.5, 2, .3)

# Golpes de chefes.
S['tesoura-1'] = lambda: mistura([P(A('choque__sword_clash.7', .78), .6, .06, True), P(A('espada__sword.2', .74), .5, .05, True), P(A('swish__swish-7', .6), .8, .05, True), P(ar(.3, 600, 5000), .3), P(sub(130, 60, .2), .45, .05)], .85, 1.6, .18)
S['tesoura-2'] = lambda: mistura([P(A('choque__sword_clash.10', .66), .6, .06, True), P(A('espada__sword.8', .66), .6, .05, True), P(A('swish__swish-5', .5), .9, .05, True), P(ar(.34, 500, 4600), .3), P(sub(110, 48, .3), .6, .05)], 1, 1.7, .2)


def _asas():
    n = int(.8 * SR); t = np.arange(n) / SR
    return band(rng.standard_normal(n), 220, 2600) * (.35 + .65 * np.maximum(0, np.sin(2 * np.pi * 17 * t)) ** 2) * np.sin(np.pi * t / .8) ** .7


S['asas'] = lambda: mistura([P(_asas(), 1), P(A('swish__swish-9', .5), .4, .1, True)], .84, 1.1, .1, .7)
S['petalas'] = lambda: mistura([P(ar(.9, 1400, 8000, pico=.35), .7), P(detritos(.8, 60, 2500, 9000, 1), .35), P(sino(1175, .9), .08, .1), P(sino(1568, .8), .07, .25)], 1.05, 1.1, .2, .7)
S['raizes'] = lambda: mistura([P(A('metal__wood_squeak_01', .5), .4), P(A('metal__wood_cracking_01', .6), .6, .1), P(A('metal__wood_breaking_02', .6), .6, .22), P(ar(.8, 90, 700, pico=.6), .8), P(sub(70, 48, .8, .3), .7)], 1.05, 1.7, .16)
S['impulso'] = lambda: mistura([P(ar(.5, 180, 1500, pico=.7), .9), P(A('swish__swish-5', .42), .8, .3, True), P(sub(60, 95, .4, .25), .5)], .62, 1.4, .1)

# Abertura da batalha: tambor de guerra, prato raspado e a lâmina saindo da bainha.
S['chamado'] = lambda: mistura([P(A('bang__cannon_01', .6, None, 1200), .9, 0, True), P(sub(88, 34, .9), 1), P(sub(88, 34, .9), .85, .26), P(sub(96, 32, 1.4), 1.1, .52), P(A('bang__cannon_01', .56, None, 1300), .95, .52, True), P(A('cem__gong_01', .5, None, 3800), .4, .52, True), P(A('espada__sword.9', .8, 1500), .3, .42), P(ar(.55, 1500, 9000, pico=.95), .22)], 2.2, 2, .26)
S['carga'] = lambda: mistura([P(ar(1, 200, 3800, pico=.9), .6), P(sub(48, 130, 1, .7), .6), P(A('criat__monster_04', .9), .35, .1)], 1.08, 1.4, .16, .75)


def grava(nome):
    m = S[nome](); wav = os.path.join(SRC, '_' + nome + '.wav')
    with wave.open(wav, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m * 32767).astype(np.int16).tobytes())
    out = os.path.join(OUT, nome + '.mp3')
    subprocess.run([FF, '-v', 'error', '-y', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '96k', out], check=True, stdin=subprocess.DEVNULL)
    e = np.abs(m); s = np.abs(np.fft.rfft(m)) ** 2; q = np.fft.rfftfreq(len(m), 1 / SR); on = np.argmax(e > .25) / SR * 1000
    print(f'{nome:16}{len(m)/SR:5.2f}s golpe {on:4.0f} ms  rms {20*np.log10(np.sqrt((m**2).mean())):5.1f}  grave {s[q<150].sum()/s.sum():.2f} médio {s[(q>=150)&(q<2000)].sum()/s.sum():.2f} brilho {s[q>=2000].sum()/s.sum():.2f}  {os.path.getsize(out)//1024} KB')


if __name__ == '__main__':
    for nome in sys.argv[3:] or S: grava(nome)

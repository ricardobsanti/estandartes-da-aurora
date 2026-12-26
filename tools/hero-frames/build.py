# Monta as folhas da Aurora usadas pelo render.js (células de 80 px, pé em (40,64)):
#   combo.png     9 linhas (corte, estocada, pesado) x (frente, costas, lado), até 9 quadros — o corpo
#   combo-fx.png  rastros/faíscas: colunas 0–8 = na frente do corpo, 9–17 = atrás;
#                 linhas 0–8 = dourado, 9–17 = runa de brasa, 18–26 = runa de gelo
#   run.png       3 linhas (frente, costas, lado) x 8 quadros
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from hero_anim import N, ROOT, save_sheet, recolor
from combo_side import side_corte, side_estocada, side_pesado
from combo_fb import down_corte, down_estocada, down_pesado, up_corte, up_estocada, up_pesado
from run import run_frames

rows = [down_corte(), up_corte(), side_corte(),
        down_estocada(), up_estocada(), side_estocada(),
        down_pesado(), up_pesado(), side_pesado()]
save_sheet([[body for _, body, _ in r] for r in rows], ROOT + 'combo.png')

fx = Image.new('RGBA', (18 * N, 27 * N))
for j, r in enumerate(rows):
    for i, (back, _, front) in enumerate(r):
        fx.alpha_composite(front, (i * N, j * N))
        fx.alpha_composite(back, ((9 + i) * N, j * N))
plain = fx.crop((0, 0, 18 * N, 9 * N))
fx.paste(recolor(plain, 'ember'), (0, 9 * N))
fx.paste(recolor(plain, 'frost'), (0, 18 * N))
fx.save(ROOT + 'combo-fx.png', optimize=True)

save_sheet(run_frames(), ROOT + 'run.png')
print('combo.png, combo-fx.png e run.png gravados em', os.path.normpath(ROOT))
